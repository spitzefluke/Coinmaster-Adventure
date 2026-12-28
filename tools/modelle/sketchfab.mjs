// Coinmaster Adventure · Modelle von Sketchfab holen
//
// Lädt die Modelle aus sketchfab.json, prüft die Lizenz und legt sie aufbereitet als sketchfab/<id>.glb ab:
// ein Mesh mit einem Farbbild (wie die KayKit-Modelle), Mitte auf 0, Unterseite auf 0, längste Seite 1 lang.
// Danach nimmt build.mjs die Dateien ohne Netz und ohne Token in die Bibliothek auf.
// Genauso die Haustiere aus haustiere.json (nach haustiere/<id>.glb, für haustiere.mjs). Dort dreht „drehen“ (Grad um
// die Hochachse) das Tier mit dem Gesicht nach −Z, „breite“ macht zu schmale Tiere breiter und „farben“ ersetzt die Farbe
// einfarbiger Materialien.
//
//   cd tools/modelle && npm install && SKETCHFAB_TOKEN=… npm run sketchfab
//   … npm run sketchfab -- normal-hund wald-reh   (nur diese)
//
// Das Token steht in den Sketchfab-Einstellungen (nicht ins Repo legen). Ist es im Netzwerk hinterlegt, geht es
// auch ohne die Variable.

import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const API = 'https://api.sketchfab.com/v3/models/';
const ERLAUBT = ['cc0', 'by']; // alles andere (NC, ND, SA, Editorial) passt nicht zu einem Roblox-Spiel
const lies = (name) => JSON.parse(fs.readFileSync(path.join(HERE, name + '.json'), 'utf8')).map((m) => ({ ...m, ordner: path.join(HERE, name) }));
const nur = process.argv.slice(2);
const liste = [...lies('sketchfab'), ...lies('haustiere')].filter((m) => !nur.length || nur.includes(m.id));
const headers = process.env.SKETCHFAB_TOKEN ? { Authorization: `Token ${process.env.SKETCHFAB_TOKEN}` } : {};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

const warte = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
async function json(url) {
  let r = await fetch(url, { headers });
  // zu viele Anfragen: Sketchfab bremst nach etwa 15 Modellen
  for (let i = 1; r.status === 429 && i <= 5; i++) {
    await warte(i * 20);
    r = await fetch(url, { headers });
  }
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Matrix je Ecke: bei Modellen mit Skelett die Ruhehaltung aus Gelenken und Gewichten, sonst die Lage des Knotens
function eckMatrix(node, prim) {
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
    const j = J.getElement(i, []), w = W.getElement(i, []), sum = w[0] + w[1] + w[2] + w[3] || 1, m = new Array(16).fill(0);
    for (let k = 0; k < 4; k++) if (w[k]) for (let e = 0; e < 16; e++) m[e] += (gelenke[j[k]][e] * w[k]) / sum;
    return m;
  };
}
const srgb = (v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));

// Farbbild eines Materials; Leuchten wird eingerechnet, weil ein MeshPart in Roblox kein Leuchtbild hat
async function farbbild(mat, groesse) {
  const raw = (t) => sharp(t.getImage()).resize(groesse, groesse).removeAlpha().raw().toBuffer();
  const px = await raw(mat.getBaseColorTexture());
  const glow = mat.getEmissiveTexture();
  if (glow) {
    const e = await raw(glow), f = mat.getEmissiveFactor();
    for (let i = 0; i < px.length; i++) px[i] = Math.min(255, px[i] + e[i] * f[i % 3]);
  }
  return sharp(px, { raw: { width: groesse, height: groesse, channels: 3 } }).png({ palette: true }).toBuffer();
}

for (const m of liste) {
  const OUT = m.ordner;
  fs.mkdirSync(OUT, { recursive: true });
  const info = await json(API + m.uid);
  if (!ERLAUBT.includes(info.license?.slug)) throw new Error(`${m.id}: Lizenz ${info.license?.label} geht nicht`);
  const { glb } = await json(`${API}${m.uid}/download`);
  const src = await io.readBinary(new Uint8Array(await (await fetch(glb.url)).arrayBuffer()));

  const pos = [], nor = [], uv = [], farben = [];
  let textur = null;
  for (const node of src.getRoot().listNodes()) {
    for (const prim of node.getMesh()?.listPrimitives() || []) {
      const mat = prim.getMaterial(), P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), T = prim.getAttribute('TEXCOORD_0');
      const matrix = eckMatrix(node, prim);
      const idx = prim.getIndices()?.getArray() ?? Array.from({ length: P.getCount() }, (_, i) => i);
      if (mat.getBaseColorTexture()) textur = mat;
      else farben.push(m.farben?.[mat.getName()] ? hex(m.farben[mat.getName()]) : mat.getBaseColorFactor().slice(0, 3).map(srgb));
      const feld = farben.length - 1;
      for (const i of idx) {
        const w = matrix(i), p = P.getElement(i, []), n = N.getElement(i, []);
        for (let r = 0; r < 3; r++) pos.push(w[r] * p[0] + w[4 + r] * p[1] + w[8 + r] * p[2] + w[12 + r]);
        const nn = [0, 1, 2].map((r) => w[r] * n[0] + w[4 + r] * n[1] + w[8 + r] * n[2]), l = Math.hypot(...nn) || 1;
        nor.push(...nn.map((v) => v / l));
        uv.push(...(mat.getBaseColorTexture() ? T.getElement(i, []) : [feld, 0.5]));
      }
    }
  }
  if (textur && farben.length) throw new Error(`${m.id}: Farbbild und einfarbige Teile gemischt, das kann das Skript nicht`);
  let bild;
  if (textur) bild = await farbbild(textur, m.bild || 512);
  else {
    // einfarbige Materialien: je Farbe ein Feld von 8 × 8 Pixeln in einem kleinen Farbbild
    const n = farben.length;
    for (let i = 0; i < uv.length; i += 2) uv[i] = (uv[i] + 0.5) / n;
    const px = Buffer.alloc(n * 8 * 8 * 3);
    for (let y = 0; y < 8; y++) for (let x = 0; x < n * 8; x++) px.set(farben[x >> 3], (y * n * 8 + x) * 3);
    bild = await sharp(px, { raw: { width: n * 8, height: 8, channels: 3 } }).png().toBuffer();
  }
  if (m.drehen) {
    const a = (m.drehen * Math.PI) / 180, c = Math.cos(a), si = Math.sin(a);
    for (const v of [pos, nor]) for (let i = 0; i < v.length; i += 3) [v[i], v[i + 2]] = [c * v[i] + si * v[i + 2], c * v[i + 2] - si * v[i]];
  }
  if (m.breite) {
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] *= m.breite;
      nor[i] /= m.breite;
      const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1;
      for (let r = 0; r < 3; r++) nor[i + r] /= l;
    }
  }
  // Mitte und Größe
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  pos.forEach((v, i) => ((min[i % 3] = Math.min(min[i % 3], v)), (max[i % 3] = Math.max(max[i % 3], v))));
  const s = 1 / Math.max(...max.map((v, i) => v - min[i]));
  const off = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
  for (let i = 0; i < pos.length; i++) pos[i] = (pos[i] - off[i % 3]) * s;

  // gleiche Ecken zusammenlegen
  const ecken = new Map(), index = [], a = { p: [], n: [], t: [] };
  for (let i = 0; i < pos.length / 3; i++) {
    const e = [...pos.slice(i * 3, i * 3 + 3), ...nor.slice(i * 3, i * 3 + 3), ...uv.slice(i * 2, i * 2 + 2)], k = e.map((v) => v.toFixed(4)).join();
    if (!ecken.has(k)) {
      ecken.set(k, ecken.size);
      a.p.push(...e.slice(0, 3)), a.n.push(...e.slice(3, 6)), a.t.push(...e.slice(6));
    }
    index.push(ecken.get(k));
  }
  const doc = new Document(), buf = doc.createBuffer();
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const mat = doc.createMaterial(m.id).setRoughnessFactor(1).setMetallicFactor(0).setBaseColorTexture(doc.createTexture(m.id).setImage(new Uint8Array(bild)).setMimeType('image/png'));
  const prim = doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(index)));
  prim.setAttribute('POSITION', acc('VEC3', new Float32Array(a.p))).setAttribute('NORMAL', acc('VEC3', new Float32Array(a.n))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(a.t)));
  doc.createScene().addChild(doc.createNode(m.id).setMesh(doc.createMesh(m.id).addPrimitive(prim)));
  await io.write(path.join(OUT, m.id + '.glb'), doc);
  console.log(`${m.id}: „${info.name}“ von ${info.user.displayName}, ${info.license.label}, ${index.length / 3} Dreiecke, ${Math.round(fs.statSync(path.join(OUT, m.id + '.glb')).size / 1024)} KB`);
}
