// Coinmaster Adventure · Haustier-Modelle aufbereiten
//
// Macht aus einem oder mehreren Sketchfab-Modellen EIN Mesh mit EINEM Farbbild (so braucht es ein MeshPart):
// Ruhehaltung ohne Skelett, Gesicht nach −Z, Mitte auf 0, Unterseite auf 0, längste Seite 1.
// Die Angaben stehen in haustiere.json:
//   drehen, kippen, rollen   Grad um Hoch-, Quer- und Längsachse; breite streckt schmale Tiere
//   ohne                     Teile weglassen (Namen von Knoten oder Materialien, als Regex)
//   farben                   { Material: Farbe } für einfarbige Materialien
//   ton                      Farben von dunkel nach hell; färbt alles nach seiner Helligkeit um (Augen bleiben dunkel),
//                            die mittlere Farbe bekommt der Großteil des Tiers
//   verlauf                  { achse: 'x'|'y'|'z', farben: […], ab: 0.15 }; Farbverlauf über das Tier, dunkle Stellen bleiben
//   schneiden                { z: [von, bis] }; behält nur diesen Bereich (für Mischwesen)
//   beidseitig               dünne Flächen von beiden Seiten zeigen (ein MeshPart zeigt sonst nur die Vorderseite)
//   kantig                   flache Flächen statt weicher Rundungen
//   teile                    Zubehör: weiteres Modell (uid) oder einfache Form (form, farbe), dazu an [x, y, z] und gross.
//                            Maße im fertigen Haupttier: längste Seite 1, Boden y = 0, Gesicht bei z < 0;
//                            mit oben: true zählt y ab der höchsten Stelle

import { Document } from '@gltf-transform/core';
import sharp from 'sharp';

export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const srgb = (v) => Math.max(0, Math.min(255, Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))));
const hell = (r, g, b) => (0.3 * r + 0.59 * g + 0.11 * b) / 255;
// Farbe an der Stelle t (0 … 1) einer Farbreihe
function reihe(farben, t) {
  const f = farben.map(hex), x = Math.max(0, Math.min(1, t)) * (f.length - 1), i = Math.min(f.length - 2, Math.floor(x));
  return f[i].map((v, k) => Math.round(v + (f[i + 1][k] - v) * (x - i)));
}

// Matrix je Ecke: bei Modellen mit Skelett die Ruhehaltung aus Gelenken und Gewichten, sonst die Lage des Knotens
export function eckMatrix(node, prim) {
  const skin = node.getSkin(), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0');
  const welt = node.getWorldMatrix();
  if (!skin || !J) return () => welt;
  const ibm = skin.getInverseBindMatrices();
  const gelenke = skin.listJoints().map((g, i) => {
    const a = g.getWorldMatrix(), b = ibm.getElement(i, []), m = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) m[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return m;
  });
  return (i) => {
    const j = J.getElement(i, []), w = W.getElement(i, []), m = new Array(16).fill(0);
    if (!w.some(Boolean)) w[0] = 1; // Ecke ohne Gewicht hängt am ersten Gelenk
    const sum = w[0] + w[1] + w[2] + w[3];
    for (let k = 0; k < 4; k++) if (w[k]) for (let e = 0; e < 16; e++) m[e] += (gelenke[j[k]][e] * w[k]) / sum;
    return m;
  };
}

// ── Farbfelder: jedes ist ein kleines Bild { w, h, px }, am Ende liegen alle in einem Farbbild ──
const feldFarbe = (c) => ({ w: 1, h: 1, px: Buffer.from(c) });
async function feldBild(mat, groesse) {
  const lade = async (t, w, h) => sharp(Buffer.from(t.getImage())).resize(w, h, { fit: 'fill' }).flatten({ background: '#ffffff' }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const [bw, bh] = mat.getBaseColorTexture().getSize();
  const s = Math.min(1, groesse / Math.max(bw, bh)), w = Math.max(1, Math.round(bw * s)), h = Math.max(1, Math.round(bh * s));
  const { data, info } = await lade(mat.getBaseColorTexture(), w, h);
  const f = mat.getBaseColorFactor(), px = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = data[i * info.channels + (info.channels < 3 ? 0 : k)] * f[k] ** (1 / 2.2);
  if (mat.getEmissiveTexture()) {
    const e = await lade(mat.getEmissiveTexture(), w, h), ef = mat.getEmissiveFactor();
    for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = Math.min(255, px[i * 3 + k] + e.data[i * e.info.channels + (e.info.channels < 3 ? 0 : k)] * ef[k]);
  }
  return { w, h, px };
}

// Dreiecke eines Modells: [{ pos: 9 Zahlen, nor: 9, uv: 6, feld }]
async function ausModell(src, m) {
  const tris = [], felder = new Map();
  const ohne = m.ohne && new RegExp(m.ohne, 'i');
  for (const node of src.getRoot().listNodes()) {
    for (const prim of node.getMesh()?.listPrimitives() || []) {
      const mat = prim.getMaterial(), name = mat?.getName() || '';
      if (prim.getMode() !== 4 || ohne?.test(node.getName()) || ohne?.test(name) || mat?.getBaseColorFactor()[3] < 0.05) continue;
      const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), C = prim.getAttribute('COLOR_0');
      const bild = mat?.getBaseColorTexture(), T = prim.getAttribute('TEXCOORD_' + (mat?.getBaseColorTextureInfo()?.getTexCoord() || 0));
      const eigen = m.farben?.[name];
      let feld = felder.get(mat);
      if (!feld) {
        if (eigen) feld = feldFarbe(hex(eigen));
        else if (bild && T) feld = await feldBild(mat, m.bild || 256);
        else {
          const f = mat?.getBaseColorFactor() || [0.8, 0.8, 0.8], e = mat?.getEmissiveFactor() || [0, 0, 0];
          feld = feldFarbe([0, 1, 2].map((k) => srgb(f[k] + e[k])));
        }
        felder.set(mat, feld);
      }
      const matrix = eckMatrix(node, prim);
      const idx = prim.getIndices()?.getArray() ?? Array.from({ length: P.getCount() }, (_, i) => i);
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const tri = { pos: [], nor: [], uv: [], feld };
        for (let e = 0; e < 3; e++) {
          const i = idx[t + e], w = matrix(i), p = P.getElement(i, []), n = N?.getElement(i, []) || [0, 0, 0];
          for (let r = 0; r < 3; r++) tri.pos.push(w[r] * p[0] + w[4 + r] * p[1] + w[8 + r] * p[2] + w[12 + r]);
          const nn = [0, 1, 2].map((r) => w[r] * n[0] + w[4 + r] * n[1] + w[8 + r] * n[2]), l = Math.hypot(...nn) || 1;
          tri.nor.push(...nn.map((v) => v / l));
          tri.uv.push(...(feld.w > 1 || feld.h > 1 ? T.getElement(i, []).slice(0, 2) : [0.5, 0.5]));
        }
        // Eckfarben (ohne Farbbild): je Dreieck eine Farbe
        if (C && !bild && !eigen) {
          const c = [0, 1, 2].map((k) => srgb([0, 1, 2].reduce((s, e) => s + C.getElement(idx[t + e], [])[k], 0) / 3) & ~7);
          const key = c.join();
          if (!felder.has(key)) felder.set(key, feldFarbe(c));
          tri.feld = felder.get(key);
        }
        // Farbbild wiederholt sich: Dreieck in den Bereich 0 … 1 holen
        for (const a of [0, 1]) {
          const v = [tri.uv[a], tri.uv[2 + a], tri.uv[4 + a]], f = Math.floor(Math.min(...v) + 1e-3);
          for (let e = 0; e < 3; e++) tri.uv[e * 2 + a] = Math.max(0, Math.min(1, v[e] - f));
        }
        // gespiegelter Knoten: Ecken andersherum, sonst zeigt die Fläche nach innen
        const w = node.getWorldMatrix();
        if (!node.getSkin() && w[0] * (w[5] * w[10] - w[6] * w[9]) - w[4] * (w[1] * w[10] - w[2] * w[9]) + w[8] * (w[1] * w[6] - w[2] * w[5]) < 0)
          for (const [k, n] of [['pos', 3], ['nor', 3], ['uv', 2]]) tri[k] = [...tri[k].slice(0, n), ...tri[k].slice(2 * n), ...tri[k].slice(n, 2 * n)];
        if (!N || m.kantig) flach(tri);
        tris.push(tri);
        if (m.beidseitig) {
          const um = (a, n) => [...a.slice(0, n), ...a.slice(2 * n), ...a.slice(n, 2 * n)];
          tris.push({ ...tri, pos: um(tri.pos, 3), nor: um(tri.nor, 3).map((v) => -v), uv: um(tri.uv, 2) });
        }
      }
    }
  }
  return tris;
}
function flach(tri) {
  const [a, b, c] = [0, 3, 6].map((o) => tri.pos.slice(o, o + 3)), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
  tri.nor = [...n, ...n, ...n].map((v) => v / l);
}

// Einfache Formen fürs Zubehör, alle etwa 1 groß um die Mitte
function form(art, farbe) {
  const tris = [], feld = feldFarbe(hex(farbe));
  const dreh = (profil, n) => {
    // Drehkörper aus [Radius, Höhe]
    for (let s = 0; s < n; s++) for (let i = 0; i + 1 < profil.length; i++) {
      const p = (k, j) => [Math.cos((k / n) * 2 * Math.PI) * profil[j][0], profil[j][1], Math.sin((k / n) * 2 * Math.PI) * profil[j][0]];
      flaeche(p(s, i), p(s, i + 1), p(s + 1, i + 1), p(s + 1, i));
    }
  };
  const flaeche = (a, b, c, d) => {
    for (const t of [[a, b, c], [a, c, d]]) {
      const tri = { pos: t.flat(), uv: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5], feld };
      flach(tri);
      if (Math.hypot(...tri.nor) > 0.5) tris.push(tri);
    }
  };
  const platte = (umriss, d) => {
    // Umriss (gegen den Uhrzeigersinn, von vorn gesehen +z) mit Dicke d
    const n = umriss.length;
    for (let i = 0; i < n; i++) {
      const [a, b] = [umriss[i], umriss[(i + 1) % n]];
      flaeche([...a, d / 2], [...a, -d / 2], [...b, -d / 2], [...b, d / 2]);
      flaeche([0, 0, d / 2], [...a, d / 2], [...b, d / 2], [0, 0, d / 2]);
      flaeche([0, 0, -d / 2], [...b, -d / 2], [...a, -d / 2], [0, 0, -d / 2]);
    }
  };
  if (art === 'kugel') dreh(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 7) * Math.PI) / 2, -Math.cos((i / 7) * Math.PI) / 2]), 12);
  else if (art === 'kegel') dreh([[0, -0.5], [0.5, -0.5], [0, 0.5]], 10);
  else if (art === 'zylinder') dreh([[0, -0.5], [0.5, -0.5], [0.5, 0.5], [0, 0.5]], 12);
  else if (art === 'ring') dreh(Array.from({ length: 7 }, (_, i) => [0.46 + 0.04 * Math.cos((i / 6) * 2 * Math.PI), 0.04 * Math.sin((i / 6) * 2 * Math.PI)]), 20);
  else if (art === 'quader') platte([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], 1);
  else if (art === 'stern') platte(Array.from({ length: 10 }, (_, i) => [Math.sin((-i / 5) * Math.PI) * (i % 2 ? 0.22 : 0.5), Math.cos((i / 5) * Math.PI) * (i % 2 ? 0.22 : 0.5)]), 0.2);
  else if (art === 'zacken') for (let i = 0; i < 7; i++) {
    const w = (i / 7) * 2 * Math.PI, p = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r], h = Math.PI / 7;
    flaeche(p(w - h, 0.5, -0.3), p(w - h, 0.5, 0), p(w + h, 0.5, 0), p(w + h, 0.5, -0.3));
    flaeche(p(w - h, 0.42, 0), p(w - h, 0.42, -0.3), p(w + h, 0.42, -0.3), p(w + h, 0.42, 0));
    flaeche(p(w - h, 0.5, 0), p(w, 0.55, 0.35), p(w + h, 0.5, 0), p(w - h, 0.5, 0));
    flaeche(p(w + h, 0.42, 0), p(w, 0.53, 0.34), p(w - h, 0.42, 0), p(w + h, 0.42, 0));
  }
  else if (art === 'fluegel') for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    // Flügelpaar in der xy-Ebene: sieben Federn je Seite, oben die längsten
    const w = ((65 - i * 17) * Math.PI) / 180, l = 0.5 - i * 0.035, d = [Math.cos(w) * s, Math.sin(w)], q = [-d[1], d[0]], z = i * 0.012;
    const p = (r, b, t) => [s * 0.03 + d[0] * l * r + q[0] * b, d[1] * l * r + q[1] * b, z + t];
    for (const t of [-0.02, 0.02]) {
      const e = [p(0, 0, t), p(0.65, 0.075, t), p(1, 0, t), p(0.65, -0.075, t)];
      flaeche(...(t * s > 0 ? e.reverse() : e));
    }
    for (const [a, b] of [[p(0, 0, 0), p(0.65, 0.075, 0)], [p(0.65, 0.075, 0), p(1, 0, 0)], [p(1, 0, 0), p(0.65, -0.075, 0)], [p(0.65, -0.075, 0), p(0, 0, 0)]])
      for (const k of [1, -1]) flaeche(...(k > 0 ? [a, b] : [b, a]).flatMap((c, j) => (j ? [[c[0], c[1], c[2] + 0.02 * k], [c[0], c[1], c[2] - 0.02 * k]] : [[c[0], c[1], c[2] - 0.02 * k], [c[0], c[1], c[2] + 0.02 * k]])));
  }
  else throw new Error(`Form ${art} gibt es nicht`);
  return tris;
}

// ── Lage ──
function abbilden(tris, fp, fn = fp) {
  for (const t of tris) for (let e = 0; e < 9; e += 3) {
    t.pos.splice(e, 3, ...fp(t.pos.slice(e, e + 3)));
    const n = fn(t.nor.slice(e, e + 3)), l = Math.hypot(...n) || 1;
    t.nor.splice(e, 3, ...n.map((v) => v / l));
  }
}
function lage(tris, m) {
  for (const [grad, a, b] of [[m.kippen, 1, 2], [m.rollen, 0, 1], [m.drehen, 2, 0]]) {
    if (!grad) continue;
    const c = Math.cos((grad * Math.PI) / 180), s = Math.sin((grad * Math.PI) / 180);
    abbilden(tris, (p) => {
      const q = [...p];
      q[a] = c * p[a] - s * p[b];
      q[b] = s * p[a] + c * p[b];
      return q;
    });
  }
  const st = m.strecken || [m.breite || 1, 1, 1];
  if (st.some((v) => v !== 1)) abbilden(tris, (p) => p.map((v, i) => v * st[i]), (n) => n.map((v, i) => v / st[i]));
}
function kasten(tris) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const t of tris) t.pos.forEach((v, i) => ((min[i % 3] = Math.min(min[i % 3], v)), (max[i % 3] = Math.max(max[i % 3], v))));
  return { min, max };
}
function normieren(tris) {
  const { min, max } = kasten(tris), s = 1 / Math.max(...max.map((v, i) => v - min[i])), o = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
  abbilden(tris, (p) => p.map((v, i) => (v - o[i]) * s), (n) => n);
}

// ── Farbe ──
const mittelFarbe = (t) => {
  const u = (t.uv[0] + t.uv[2] + t.uv[4]) / 3, v = (t.uv[1] + t.uv[3] + t.uv[5]) / 3, f = t.feld;
  const o = (Math.min(f.h - 1, Math.floor(v * f.h)) * f.w + Math.min(f.w - 1, Math.floor(u * f.w))) * 3;
  return [f.px[o], f.px[o + 1], f.px[o + 2]];
};
function faerben(tris, m) {
  if (m.ton) {
    // die mittlere Helligkeit des Tiers bekommt die mittlere Farbe, Augen und Krallen die dunkelste
    const felder = new Set(tris.map((t) => t.feld)), werte = tris.map((t) => hell(...mittelFarbe(t))).sort((a, b) => a - b);
    const bei = (q) => werte[Math.min(werte.length - 1, Math.floor(werte.length * q))], mitte = bei(0.5);
    const auf = Math.max(0.2, bei(0.95) - mitte), ab = Math.max(0.2, mitte - bei(0.05));
    for (const f of felder) for (let i = 0; i < f.px.length; i += 3) {
      const d = hell(f.px[i], f.px[i + 1], f.px[i + 2]) - mitte;
      f.px.set(reihe(m.ton, 0.5 + (d / (d > 0 ? auf : ab)) * 0.5), i);
    }
  }
  if (m.verlauf) {
    const a = 'xyz'.indexOf(m.verlauf.achse), { min, max } = kasten(tris), n = 64;
    const px = Buffer.alloc(n * 3);
    for (let i = 0; i < n; i++) px.set(reihe(m.verlauf.farben, i / (n - 1)), i * 3);
    const feld = { w: n, h: 1, px };
    for (const t of tris) {
      if (hell(...mittelFarbe(t)) < (m.verlauf.ab ?? 0.12)) continue;
      const mitte = (t.pos[a] + t.pos[a + 3] + t.pos[a + 6]) / 3, u = (mitte - min[a]) / (max[a] - min[a]);
      t.feld = feld;
      t.uv = [u, 0.5, u, 0.5, u, 0.5];
    }
  }
}

async function bauteil(m, lade) {
  const tris = m.form ? form(m.form, m.farbe) : await ausModell(await lade(m.uid), m);
  lage(tris, m);
  if (!m.form) normieren(tris);
  faerben(tris, m);
  for (const [achse, [von, bis]] of Object.entries(m.schneiden || {})) {
    const a = 'xyz'.indexOf(achse);
    return tris.filter((t) => [0, 3, 6].every((e) => t.pos[a + e] >= von && t.pos[a + e] <= bis));
  }
  return tris;
}

// Fertiges Modell als Document; lade(uid) liefert das Quellmodell
export async function aufbereiten(m, lade) {
  const tris = await bauteil(m, lade);
  if (m.form) {
    const y = kasten(tris).min[1];
    abbilden(tris, (p) => [p[0], p[1] - y, p[2]], (n) => n);
  }
  const hoehe = kasten(tris).max[1];
  for (const t of m.teile || []) {
    const zub = await bauteil(t, lade), g = Array.isArray(t.gross) ? t.gross : [t.gross, t.gross, t.gross];
    abbilden(zub, (p) => p.map((v, i) => v * g[i] + t.an[i] + (i === 1 && t.oben ? hoehe : 0)), (n) => n.map((v, i) => v / g[i]));
    tris.push(...zub);
  }
  normieren(tris);

  // Farbbild: große Felder nebeneinander, darunter die einfarbigen und Verläufe je 8 Pixel hoch
  const felder = [...new Set(tris.map((t) => t.feld))], gross = felder.filter((f) => f.h > 1), klein = felder.filter((f) => f.h === 1);
  const breite = Math.max(64, gross.reduce((s, f) => s + f.w, 0)), hoch = Math.max(0, ...gross.map((f) => f.h));
  const platz = new Map();
  let x = 0, y = hoch;
  for (const f of gross) platz.set(f, [x, 0, f.w, f.h]), (x += f.w);
  x = 0;
  for (const f of klein) {
    const w = f.w === 1 ? 8 : 64;
    if (x + w > breite) (x = 0), (y += 8);
    platz.set(f, [x, y, w, 8]);
    x += w;
  }
  const H = klein.length ? y + 8 : hoch, px = Buffer.alloc(breite * H * 3, 128);
  for (const [f, [fx, fy, w, h]] of platz)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = (Math.min(f.h - 1, j) * f.w + Math.min(f.w - 1, f.w === 1 ? 0 : i)) * 3;
      f.px.copy(px, ((fy + j) * breite + fx + i) * 3, o, o + 3);
    }
  const bild = await sharp(px, { raw: { width: breite, height: H, channels: 3 } }).png({ palette: true, effort: 8 }).toBuffer();

  const ecken = new Map(), index = [], a = { p: [], n: [], t: [] };
  for (const t of tris) {
    const [fx, fy, w, h] = platz.get(t.feld), rand = 0.5;
    for (let e = 0; e < 3; e++) {
      const u = (fx + rand + t.uv[e * 2] * (w - 2 * rand)) / breite, v = (fy + (t.feld.h === 1 ? 4 : rand + t.uv[e * 2 + 1] * (h - 2 * rand))) / H;
      const z = [...t.pos.slice(e * 3, e * 3 + 3), ...t.nor.slice(e * 3, e * 3 + 3), u, v], k = z.map((q) => q.toFixed(4)).join();
      if (!ecken.has(k)) {
        ecken.set(k, ecken.size);
        a.p.push(...z.slice(0, 3)), a.n.push(...z.slice(3, 6)), a.t.push(u, v);
      }
      index.push(ecken.get(k));
    }
  }
  if (ecken.size > 65535) throw new Error(`${m.id}: zu viele Ecken`);
  const doc = new Document(), buf = doc.createBuffer();
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const mat = doc.createMaterial(m.id).setRoughnessFactor(1).setMetallicFactor(0).setBaseColorTexture(doc.createTexture(m.id).setImage(new Uint8Array(bild)).setMimeType('image/png'));
  const prim = doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(index)));
  prim.setAttribute('POSITION', acc('VEC3', new Float32Array(a.p))).setAttribute('NORMAL', acc('VEC3', new Float32Array(a.n))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(a.t)));
  doc.createScene().addChild(doc.createNode(m.id).setMesh(doc.createMesh(m.id).addPrimitive(prim)));
  return { doc, dreiecke: tris.length };
}
