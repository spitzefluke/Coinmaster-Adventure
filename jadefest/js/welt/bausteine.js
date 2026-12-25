// Bausteine des Dorfs: Dächer, Laternen, Torii, Bäume, Felsen, Kleinteile. Alles nur aus Roblox-Grundformen.
import { V, mische } from '../bau.js';

export const F = {
  holzD: '#3f2a20', holz: '#664230', holzH: '#9a6a43', holzR: '#7a3a26', lack: '#1c1517', zinnober: '#d23a20', zinnoberD: '#a42616',
  putz: '#f2e4cb', stein: '#8f8c93', steinD: '#6b6a74', steinH: '#b3aeb0', weg: '#c4b49a', gras: '#6d9a48', grasD: '#547f3c',
  dach: '#3e4b63', dachD: '#2c364a', dachR: '#6b3b3a', dachG: '#2f6b5c', gold: '#e8b64a', goldH: '#ffdc84', papier: '#ffb45e', papierR: '#ff5a36', papierH: '#ffe2ae',
  jade: '#38c793', jadeD: '#14805c', jadeH: '#a4ffd8', rot: '#c4261d', weiss: '#fbf3e4', violett: '#6d3fae',
  bluete: ['#ffb7d2', '#ff9cc2', '#ffd0e2', '#f987b2', '#ffc6da'], ahorn: ['#e8542a', '#d23b26', '#f07b32', '#c22a24'],
  kiefer: ['#2f6a4a', '#397a52', '#275a42'], bambus: ['#7fae4c', '#93bd58', '#6b9c44'],
};
const { sin, cos, PI, sqrt, atan2, hypot, max, min, abs, round, floor } = Math;
const G = 180 / PI;
const wahl = (b, l) => l[floor(b.zufall() * l.length) % l.length];
const zw = (b, a, c) => a + (c - a) * b.zufall();
export { wahl, zw };

// ── Dächer ───────────────────────────────────────────────────────────────────
// Satteldach mit Schwung: First entlang X, Traufen bei ±t/2, Unterkante der Traufe bei y = 0
export function sattelDach(b, { l, t, h, farbe = F.dach, dick = .45, rippen = 2.5, giebel = null, wand = 0, schmuck = F.gold, first = null }) {
  const D = t / 2, P = [[0, h], [.32 * D, h * .56], [.68 * D, h * .19], [D, h * .045]], dk = mische(farbe, '#000000', .28);
  b.deko(() => {
    for (const s of [0, 180]) b.an(0, 0, 0, s, () => {
      for (let i = 0; i < 3; i++) {
        const [z0, y0] = P[i], [z1, y1] = P[i + 1], L = hypot(z1 - z0, y1 - y0), w = atan2(y0 - y1, z1 - z0) * G;
        b.block(0, (y0 + y1) / 2, (z0 + z1) / 2, l, dick, L + .22, farbe, 'ziegel', { rx: w, koll: true });
        for (const x of [-l / 2 + .16, l / 2 - .16]) b.block(x, (y0 + y1) / 2 - .16, (z0 + z1) / 2, .36, dick + .5, L + .16, F.holzD, 'holz', { rx: w });
      }
      if (rippen) { const n = round(l / rippen); for (let k = 0; k <= n; k++) { const x = -l / 2 + .25 + k * (l - .5) / n; for (let i = 0; i < 3; i++) b.stab([x, P[i][1] + dick * .5, P[i][0]], [x, P[i + 1][1] + dick * .5, P[i + 1][0]], .42, dk, 'ziegel', { schatten: false }); b.zyl(x, P[3][1] + .16, D + .06, .56, .2, mische(farbe, '#ffffff', .16), 'ziegel', { achse: 'z', schatten: false }); } }
      b.block(0, P[3][1] - .12, D - .1, l, .3, .34, F.holzD, 'holz');
      if (giebel) for (const x of [-1, 1]) b.keil(x * (l / 2 - (wand || .9)), h * .46, .5 * D * .8, .3, h * .92, D * .8, giebel, 'putz', { ry: 180 });
    });
    // First mit geschwungenen Enden
    const fc = first || dk; b.block(0, h + .3, 0, l + .3, .8, .85, fc, 'ziegel'); b.zyl(0, h + .74, 0, .62, l + .5, mische(fc, '#ffffff', .1), 'ziegel', { achse: 'x' });
    for (const x of [-1, 1]) { b.block(x * (l / 2 + .2), h + .55, 0, .5, 1.5, 1.2, fc, 'ziegel'); b.block(x * (l / 2 + .34), h + 1.35, 0, .42, .9, .7, fc, 'ziegel', { rz: -x * 24 }); if (schmuck) b.zyl(x * (l / 2 + .5), h + .45, 0, .62, .12, schmuck, 'gold', { achse: 'x' }); }
  });
}

// Walmdach mit hochgezogenen Ecken (Pagode, Tempel, Tore). bx/bz halbe Maße an der Traufe, tx/tz oben. Traufe bei y = 0
export function walmDach(b, { bx, bz, tx, tz, h, hub = 1.4, n = 3, farbe = F.dach, dick = .42, rippen = 2.4, saum = F.zinnober, schmuck = F.gold, koll = false, fein = false }) {
  const dk = mische(farbe, '#000000', .28), R = [];
  for (let i = 0; i <= n; i++) { const s = i / n; R.push({ s, y: h * Math.pow(1 - s, 1.6), u: hub * Math.pow(s, 2.4) }); }
  b.deko(() => {
    for (let q = 0; q < 4; q++) b.an(0, 0, 0, q * 90, () => {
      const [B, T, O, o] = q % 2 ? [bz, tz, bx, tx] : [bx, tx, bz, tz]; // Breite unten/oben, Tiefe unten/oben
      const c = T * .94, W = (s) => T + (B - T) * s, A = (s) => o + (O - o) * s;
      const hoch = (x, s, u) => { const w = W(s), k = max(0, (abs(x) - c) / max(.01, w - c)); return u * (fein ? k * k : k); };
      for (let i = 0; i < n; i++) {
        const r0 = R[i], r1 = R[i + 1], a0 = A(r0.s), a1 = A(r1.s), L = hypot(a1 - a0, r1.y - r0.y), w = atan2(r0.y - r1.y, a1 - a0) * G;
        b.block(0, (r0.y + r1.y) / 2 - dick / 2, (a0 + a1) / 2, 2 * c + .1, dick, L + .1, farbe, 'ziegel', { rx: w, koll });
        for (const s of [-1, 1]) {
          const p0 = [s * c, r0.y, a0], p1 = [s * W(r0.s), r0.y + r0.u, a0], q1 = [s * W(r1.s), r1.y + r1.u, a1], q0 = [s * c, r1.y, a1];
          const m0 = [s * (c + (W(r0.s) - c) * .6), r0.y + r0.u * .3, a0], m1 = [s * (c + (W(r1.s) - c) * .6), r1.y + r1.u * .3, a1];
          const spitz = W(r0.s) - c <= .4;
          if (fein && !spitz) { b.viereck(p0, m0, m1, q0, dick, farbe, 'ziegel', { koll }); b.viereck(m0, p1, q1, m1, dick, farbe, 'ziegel', { koll }); }
          else if (!spitz) b.viereck(p0, p1, q1, q0, dick, farbe, 'ziegel', { koll }); else b.dreieck(p0, q1, q0, dick, farbe, 'ziegel', { koll });
        }
      }
      // Rippen vom First bzw. Grat bis zur Traufe
      if (rippen) { const m = max(2, round(B * 2 / rippen)); for (let k = 1; k < m; k++) { const x = -B + k * 2 * B / m; for (let i = 0; i < n; i++) { const w0 = W(R[i].s), w1 = W(R[i + 1].s); if (abs(x) > w1 - .1) continue; let s0 = R[i].s; if (abs(x) > w0) s0 = (abs(x) - T) / max(.01, B - T); const y = (s) => { const f = (s - R[i].s) * n; return R[i].y + (R[i + 1].y - R[i].y) * f; }, s1 = R[i + 1].s, u = (s) => hoch(x, s, R[i].u + (R[i + 1].u - R[i].u) * ((s - R[i].s) * n)); b.stab([x, y(s0) + u(s0) + .1, A(s0)], [x, y(s1) + u(s1) + .1, A(s1)], .4, dk, 'ziegel', { schatten: false }); } } }
      // Traufe: Saum aus Balken, an den Ecken hochgezogen
      const e = R[n], z = O - .12, w1 = c + (B - c) * .6;
      b.block(0, -dick - .12, z, 2 * c, .34, .34, saum, 'lack'); for (const s of [-1, 1]) { if (fein) { b.stab([s * c, -dick - .12, z], [s * w1, e.u * .3 - dick - .12, z], .34, saum, 'lack', { eckig: true }); b.stab([s * w1, e.u * .3 - dick - .12, z], [s * B, e.u - dick - .12, z], .34, saum, 'lack', { eckig: true }); } else b.stab([s * c, -dick - .12, z], [s * B, e.u - dick - .12, z], .34, saum, 'lack', { eckig: true }); }
      // Grat mit Spitze
      const gp = R.map((r) => [W(r.s), r.y + r.u + .18, A(r.s)]); for (let i = 0; i < n; i++) b.stab(gp[i], gp[i + 1], .62, dk, 'ziegel', { eckig: true, plus: .15 });
      const E = gp[n], d = [B - T, 0, O - o], l = hypot(d[0], d[2]); b.stab(E, [E[0] + d[0] / l * 1.1, E[1] + .95, E[2] + d[2] / l * 1.1], .46, dk, 'ziegel', { eckig: true }); if (schmuck) b.kugel(E[0] + d[0] / l * 1.15, E[1] + 1.1, E[2] + d[2] / l * 1.15, .5, schmuck, 'gold');
    });
  });
}

// ── Laternen ─────────────────────────────────────────────────────────────────
// Runde Papierlaterne, hängt am Punkt (0,0,0)
export function rundLaterne(b, d = 1.7, farbe = F.papier, gruppe = 0, o = {}) {
  b.deko(() => {
    const h = d * (o.lang ? 1.55 : 1.12), y = -.35 - h / 2;
    b.stab([0, 0, 0], [0, -.4, 0], .08, F.lack, 'glatt', { schatten: false });
    b.zyl(0, y + h * .47, 0, d * .56, d * .13, F.lack, 'lack'); b.zyl(0, y - h * .47, 0, d * .56, d * .13, F.lack, 'lack');
    b.oval(0, y, 0, d, h, d, farbe, 'papier', { licht: gruppe, glut: 1 });
    if (o.streifen) b.zyl(0, y, 0, d * 1.012, h * .1, o.streifen, 'glatt', { schatten: false });
    b.zyl(0, y - h * .47 - d * .34, 0, d * .07, d * .5, o.quaste || F.rot, 'stoff', { schatten: false }); b.zyl(0, y - h * .47 - d * .62, 0, d * .15, d * .24, o.quaste || F.rot, 'stoff', { schatten: false });
    if (o.kanji) for (const r of [0, 180]) b.an(0, y, 0, r, () => b.schrift(0, 0, d * .505, d * .62, d * .62, o.kanji, { farbe: o.kanjiFarbe || '#2a120c', art: 'kanji', biege: d / 2 }));
    if (o.schein !== false) b.licht(0, y, 0, farbe, o.weite || 13, o.kraft || .8, gruppe);
  });
}
// pendelnde Laterne
export const pendelLaterne = (b, x, y, z, d, farbe, gruppe, o = {}) => b.bewegt(x, y, z, o.ry || 0, 'schwingen', { ax: 3.5, az: 5, v: zw(b, 1, 1.5), ph: b.zufall() * 6 }, () => rundLaterne(b, d, farbe, gruppe, o));

// Lichterkette mit Laternen von a nach b
export function kette(b, a, c, { n = 6, haengen = 3, d = 1.5, farben = [F.papier], gruppe = 0, schein = 2 } = {}) {
  const seg = max(4, n), p = b.seil(a, c, haengen, seg, .12, '#2a1a16', 'stoff');
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, k = min(seg - 1, floor(t * seg)), f = t * seg - k, q = [0, 1, 2].map((j) => p[k][j] + (p[k + 1][j] - p[k][j]) * f); pendelLaterne(b, q[0], q[1], q[2], d, farben[i % farben.length], gruppe, { schein: i % schein === 0, weite: 14, kraft: .7 }); }
}
export function steinLaterne(b, { s = 1, gruppe = 0, farbe = F.stein, glut = F.papier } = {}) {
  const k = (v) => v * s;
  b.zyl(0, k(.2), 0, k(2.4), k(.4), farbe, 'fels'); b.zyl(0, k(.55), 0, k(1.7), k(.35), farbe, 'fels'); b.zyl(0, k(1.7), 0, k(.85), k(2.1), farbe, 'fels');
  b.zyl(0, k(2.85), 0, k(1.95), k(.36), farbe, 'fels'); b.deko(() => {
    b.block(0, k(3.55), 0, k(.78), k(.95), k(.78), glut, 'neon', { licht: gruppe, glut: .9 });
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.block(x * k(.5), k(3.55), z * k(.5), k(.26), k(1.06), k(.26), farbe, 'fels');
    for (let q = 0; q < 4; q++) b.an(0, k(4.06), 0, q * 90, () => { b.keil(0, k(.28), k(.68), k(1.5), k(.56), k(1.02), farbe, 'fels', { ry: 180 }); b.block(k(1.05), k(.16), k(1.05), k(.42), k(.3), k(.42), farbe, 'fels', { ry: 45, rx: -16 }); });
    b.block(0, k(4.12), 0, k(2.3), k(.16), k(2.3), farbe, 'fels'); b.zyl(0, k(4.66), 0, k(.55), k(.3), farbe, 'fels'); b.kugel(0, k(4.98), 0, k(.52), farbe, 'fels');
  });
  b.licht(0, k(3.5), 0, glut, 13 * sqrt(s), .75, gruppe);
}
// Bodenlaterne aus Holz und Papier
export function andon(b, { h = 2.4, farbe = F.papierH, gruppe = 0, w = 1.15 } = {}) {
  b.block(0, .14, 0, w + .25, .28, w + .25, F.lack, 'lack'); b.deko(() => {
    b.block(0, h / 2 + .1, 0, w - .12, h - .4, w - .12, farbe, 'papier', { licht: gruppe, glut: .85 });
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.block(x * w / 2, h / 2 + .15, z * w / 2, .15, h, .15, F.lack, 'lack');
    for (const y of [.36, h * .5, h + .05]) for (const q of [0, 1]) { b.block(0, y, w / 2, w, .12, .1, F.lack, 'lack', { ry: 0 }); b.block(0, y, -w / 2, w, .12, .1, F.lack, 'lack'); b.block(w / 2, y, 0, .1, .12, w, F.lack, 'lack'); b.block(-w / 2, y, 0, .1, .12, w, F.lack, 'lack'); if (q === 0) break; }
  });
  b.licht(0, h * .6, 0, farbe, 11, .7, gruppe);
}

// ── Torii ────────────────────────────────────────────────────────────────────
export function torii(b, { w = 10, h = 11, d = 1, farbe = F.zinnober, schwarz = F.lack, tafel = null, seil = false } = {}) {
  for (const s of [-1, 1]) { b.an(s * w / 2, 0, 0, 0, () => { b.zyl(0, .45, 0, d * 1.6, .9, schwarz, 'fels'); b.stab([0, .8, 0], [-s * d * .32, h, 0], d, farbe, 'lack'); }); }
  b.deko(() => {
    b.block(0, h * .78, 0, w + d * 2.4, d * .8, d * .62, farbe, 'lack'); for (const s of [-1, 1]) b.block(s * (w / 2 - d * .9), h * .78, 0, .3, d * 1.0, d * .8, schwarz, 'lack');
    // Oberbalken mit Schwung: Mitte gerade, Enden hochgezogen
    const L = w + d * 4.4; b.block(0, h + d * .2, 0, L * .56, d * .8, d * .95, farbe, 'lack'); b.block(0, h + d * .84, 0, L * .57, d * .5, d * 1.25, schwarz, 'lack');
    for (const s of [-1, 1]) { const a = [s * L * .27, h + d * .2, 0], c = [s * L * .5, h + d * .86, 0]; b.stab(a, c, d * .8, farbe, 'lack', { eckig: true, breit: d * .95 }); b.stab([a[0], a[1] + d * .64, 0], [c[0] + s * d * .3, c[1] + d * .7, 0], d * .5, schwarz, 'lack', { eckig: true, breit: d * 1.25, plus: .1 }); }
    if (tafel) { b.block(0, h * .885, d * .1, d * 1.9, d * 2.1, d * .5, schwarz, 'lack'); b.block(0, h * .885, d * .36, d * 1.55, d * 1.75, .08, F.gold, 'gold'); b.schrift(0, h * .885, d * .42, d * 1.5, d * 1.7, tafel, { farbe: '#3a1208', art: 'kanji' }); }
    if (seil) { const p = b.seil([-w / 2 + d * .4, h * .72, d * .55], [w / 2 - d * .4, h * .72, d * .55], h * .05, 6, d * .55, '#e5d3a1', 'stoff', { schatten: true }); for (let i = 1; i < 6; i++) papierZick(b, p[i][0], p[i][1] - d * .3, p[i][2], d * .5); }
  });
}
// gefaltete Papierstreifen am heiligen Seil (Shide)
export function papierZick(b, x, y, z, s) { b.deko(() => { for (let i = 0; i < 3; i++) b.block(x + (i % 2 ? .28 : -.08) * s, y - s * (.35 + i * .62), z, s * .62, s * .7, .06, F.weiss, 'stoff', { rz: i % 2 ? -16 : 14, schatten: false }); }); }

// ── Pflanzen und Felsen ──────────────────────────────────────────────────────
export function baum(b, { s = 1, farben = F.bluete, dichte = 1, stamm = '#4b332b', neigung = 0, krone = 1 } = {}) {
  const R = b.zufall, dreh = R() * 360;
  b.an(0, 0, 0, dreh, () => {
    // geschwungener Stamm
    const P = [[0, -.4, 0]]; let x = 0, z = 0; for (let i = 1; i <= 4; i++) { x += (R() - .5 + neigung) * 1.1 * s; z += (R() - .5) * 1.1 * s; P.push([x, i * 1.75 * s, z]); }
    for (let i = 0; i < 4; i++) { b.stab(P[i], P[i + 1], (1.45 - i * .22) * s, stamm, 'holz', { plus: .2 * s, koll: i < 2 }); b.kugel(P[i + 1][0], P[i + 1][1], P[i + 1][2], (1.38 - i * .22) * s, stamm, 'holz', { koll: false, schatten: false }); }
    for (let i = 0; i < 4; i++) { const a = i * 90 + R() * 50, r = 1.5 * s; b.stab([cos(a / G) * .3 * s, .25 * s, sin(a / G) * .3 * s], [cos(a / G) * r, -.25, sin(a / G) * r], .55 * s, stamm, 'holz', { koll: false }); }
    const O = P[4]; b.deko(() => {
      const n = round(5 * krone), dkl = farben.map((f) => mische(f, '#a83a74', .22)), hell = farben.map((f) => mische(f, '#ffffff', .18));
      const rx = 5.3 * s, ry = 3.3 * s, M = [O[0], O[1] + 1.5 * s, O[2]];
      for (let i = 0; i < n; i++) { const a = (i / n + R() * .1) * 2 * PI, r = 3.9 * s; b.stab([P[3][0], P[3][1] + .5 * s, P[3][2]], [O[0] + cos(a) * r, O[1] + (.1 + R()) * s, O[2] + sin(a) * r], .55 * s, stamm, 'holz'); }
      b.oval(M[0], M[1] + .1 * s, M[2], rx * 1.62, ry * 1.5, rx * 1.62, dkl[0], 'laub');
      // Hülle: gleichmäßig verteilte Ballen (Goldener Winkel), unten dunkler, oben heller
      const m = round(26 * dichte); for (let i = 0; i < m; i++) { const u = 1 - (i + .5) / m * 1.42, q = sqrt(max(0, 1 - u * u)), a = i * 2.39996 + R() * .35, k = .86 + R() * .2, d = (3.1 + R() * 1.5) * s * (dichte < .8 ? 1.28 : 1), c = u < -.12 ? dkl : u > .55 ? hell : farben; b.oval(M[0] + cos(a) * q * rx * k, M[1] + u * ry * k, M[2] + sin(a) * q * rx * k, d, d * .84, d, c[floor(R() * c.length)], 'laub', { schatten: i % 2 === 0 }); }
    });
  });
}
export function kiefer(b, { s = 1, h = 9 } = {}) {
  const R = b.zufall; const P = [[0, -.4, 0]]; let x = 0, z = 0; for (let i = 1; i <= 5; i++) { x += (R() - .45) * 1.5 * s; z += (R() - .5) * 1.3 * s; P.push([x, i * h / 5 * s, z]); }
  for (let i = 0; i < 5; i++) b.stab(P[i], P[i + 1], (1.15 - i * .17) * s, '#5a3a2e', 'holz', { plus: .25, koll: i < 2 });
  b.deko(() => { for (let i = 2; i <= 5; i++) { const n = i === 5 ? 1 : 2; for (let k = 0; k < n; k++) { const a = i * 2.1 + k * 3.1 + R(), r = i === 5 ? 0 : (2 + R() * 1.4) * s, q = [P[i][0] + cos(a) * r, P[i][1] + .3 * s, P[i][2] + sin(a) * r]; if (r) b.stab(P[i], q, .36 * s, '#5a3a2e', 'holz'); const d = (4.6 - i * .42 + R()) * s; b.oval(q[0], q[1] + .45 * s, q[2], d, d * .42, d * .9, wahl(b, F.kiefer), 'laub'); b.oval(q[0] + .5 * s, q[1] + .95 * s, q[2] - .3 * s, d * .6, d * .34, d * .56, wahl(b, F.kiefer), 'laub'); } } });
}
export function bambusHalm(b, x, z, h, o = {}) {
  const R = b.zufall, d = .5 + R() * .4, nx = (R() - .5) * 3, nz = (R() - .5) * 3, f = wahl(b, F.bambus), a = [x, 0, z], c = [x + nx * .35, h * .55, z + nz * .35], e = [x + nx, h, z + nz];
  b.stab(a, c, d, f, 'glatt', { koll: o.koll !== false }); b.stab(c, e, d * .78, f, 'glatt', { koll: false });
  b.deko(() => {
    for (const t of [.24]) b.zyl(x + nx * .35 * t / .55, h * t, z + nz * .35 * t / .55, d * 1.16, .14, mische(f, '#ffffff', .3), 'glatt', { schatten: false });
    const n = o.laub ?? 3; for (let i = 0; i < n; i++) { const t = .6 + i * .39 / Math.max(1, n - 1), k = [x + nx * t, h * t, z + nz * t], w0 = R() * 360; for (let j = 0; j < 3; j++) { const w = w0 + j * 120 + R() * 50, L = 3.2 + R() * 1.8; b.an(k[0], k[1], k[2], w, () => b.oval(L * .52, .15 - L * .12, 0, L, .14, .9, wahl(b, ['#93c45a', '#a9d46c', '#7fb04c']), 'glatt', { rz: -18 - R() * 26, schatten: j === 0 })); } }
  });
}
export function fels(b, x, y, z, s, o = {}) {
  const R = b.zufall, f = o.farbe || F.stein, ko = o.koll !== false;
  b.an(x, y, z, R() * 360, () => {
    const h = s * (.82 + R() * .3), w = s * (.72 + R() * .2), t = s * (.62 + R() * .2);
    b.block(0, h * .42, 0, w, h * .98, t, f, 'fels', { ry: R() * 14, rz: R() * 10 - 5, koll: ko });
    // schräge Flanken ringsum, jede anders hoch
    for (let q = 0; q < 4; q++) { const l = (q % 2 ? w : t) / 2, br = (q % 2 ? t : w) * (.86 + R() * .3), hh = h * (.5 + R() * .42), v = s * (.34 + R() * .26); b.an(0, 0, 0, q * 90 + R() * 16 - 8, () => b.keil(0, hh / 2 - s * .08, l + v / 2 - s * .06, br, hh, v, mische(f, q % 2 ? '#000000' : '#ffffff', .05 + R() * .07), 'fels', { ry: 180, rz: R() * 10 - 5, koll: false })); }
    b.keil(-w * .08, h * .98, 0, w * .74, h * .26, t * .84, mische(f, '#ffffff', .1), 'fels', { ry: R() * 40 + 160, koll: false });
    if (o.moos) b.block(w * .02, h * .93, -t * .06, w * .8, s * .1, t * .72, '#6f8f47', 'gras', { rx: 3, rz: -4, koll: false, schatten: false });
  });
}
export function busch(b, x, y, z, s, farben = ['#4c8447', '#5c9650', '#3f7440']) { b.deko(() => { for (let i = 0; i < 3; i++) { const a = i * 2.1 + b.zufall(); b.oval(x + cos(a) * s * .42, y + s * .3, z + sin(a) * s * .42, s * (1 + b.zufall() * .3), s * .85, s, farben[i % farben.length], 'laub'); } }); }
export function grasbueschel(b, x, y, z, s = 1, f = '#7fae52') { b.deko(() => { for (let i = 0; i < 3; i++) b.keil(x + (i - 1) * .22 * s, y + .42 * s, z + (i % 2) * .16 * s, .07, (.7 + b.zufall() * .5) * s, .24 * s, i % 2 ? f : mische(f, '#2c5a2c', .3), 'glatt', { ry: i * 70 + b.zufall() * 60, schatten: false }); }); }

// ── Kleinteile ───────────────────────────────────────────────────────────────
export function fass(b, x, y, z, { d = 2, h = 2.1, farbe = F.weiss, kanji = null, band = F.rot } = {}) { b.an(x, y, z, 0, () => { b.zyl(0, h / 2, 0, d, h, farbe, 'stoff'); b.deko(() => { for (const t of [.12, .88]) b.zyl(0, h * t, 0, d * 1.05, h * .1, '#b5843f', 'stoff', { schatten: false }); b.zyl(0, h * .5, 0, d * 1.03, h * .42, band, 'stoff', { schatten: false }); b.zyl(0, h + .03, 0, d * .86, .08, F.holzH, 'holz'); if (kanji) b.schrift(0, h * .5, d * .525, d * .6, h * .42, kanji, { farbe: F.goldH, art: 'kanji' }); }); }); }
export function kiste(b, x, y, z, s = 1.8, o = {}) { b.an(x, y, z, o.ry || 0, () => { b.block(0, s * .35, 0, s, s * .7, s * (o.lang || 1), o.farbe || F.holzH, 'bretter'); b.deko(() => { for (const t of [-1, 1]) b.block(t * s * .46, s * .35, 0, s * .1, s * .74, s * (o.lang || 1) + .08, F.holz, 'holz'); if (o.obst) for (let i = 0; i < 7; i++) b.kugel((b.zufall() - .5) * s * .66, s * .72, (b.zufall() - .5) * s * .66 * (o.lang || 1), s * .27, wahl(b, o.obst), 'glatt', { schatten: false }); }); }); }
export function schirm(b, { d = 8, h = 7, farbe = F.rot, farbe2 = null, offen = .22 } = {}) {
  b.zyl(0, h / 2, 0, .24, h, F.holzD, 'holz'); b.deko(() => {
    const n = 12, r = d / 2, hh = r * offen * 1.6; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, c = (i + 1) / n * 2 * PI; b.dreieck([0, h + hh * .5, 0], [cos(a) * r, h - hh * .5, sin(a) * r], [cos(c) * r, h - hh * .5, sin(c) * r], .1, farbe2 && i % 2 ? farbe2 : farbe, 'stoff'); b.stab([0, h + hh * .52, 0], [cos(a) * r, h - hh * .47, sin(a) * r], .09, F.lack, 'lack', { schatten: false }); }
    b.zyl(0, h + hh * .5 + .12, 0, .5, .4, F.lack, 'lack'); });
}
export function bank(b, l = 5, stoff = F.rot) { b.block(0, 1.25, 0, l, .22, 1.9, F.holz, 'bretter'); b.block(0, 1.4, 0, l * .86, .1, 1.98, stoff, 'stoff', { koll: false }); for (const x of [-1, 1]) for (const z of [-1, 1]) b.block(x * (l / 2 - .4), .6, z * .7, .26, 1.2, .26, F.holzD, 'holz', { koll: false }); }
export function zaun(b, a, c, { h = 3, farbe = '#a58b52' } = {}) {
  const d = V.sub(c, a), L = V.len(d), n = max(1, round(L / 4)), g = atan2(-d[2], d[0]) * G;
  b.an(a[0], a[1], a[2], g, () => { b.block(L / 2, h * .5, 0, L, h, .3, farbe, 'glatt', { t: 1, schatten: false, name: 'Wand' }); b.deko(() => { for (let i = 0; i <= n; i++) b.zyl(i * L / n, h / 2, 0, .42, h, mische(farbe, '#000000', .12), 'glatt'); for (const y of [.28, .58, .88]) b.zyl(L / 2, h * y, 0, .24, L, farbe, 'glatt', { achse: 'x' }); for (let i = 0; i < n * 3; i++) b.zyl((i + .5) * L / n / 3, h * .47, .16, .2, h * .92, mische(farbe, '#ffffff', (i % 3) * .07), 'glatt', { schatten: false }); }); });
}
// Stoffbahnen am Eingang (Noren): jede Bahn pendelt
export function noren(b, x, y, z, w, h, n, farbe, text = '', o = {}) {
  b.deko(() => { b.zyl(x, y, z, .16, w + .8, F.holzD, 'holz', { achse: 'x' }); const e = w / n; for (let i = 0; i < n; i++) b.bewegt(x - w / 2 + e * (i + .5), y, z, 0, 'schwingen', { ax: 5, az: .6, v: 1.6, ph: i * .7 + (o.ph || 0) }, () => { b.block(0, -h / 2, 0, e - .08, h, .09, i % 2 && o.farbe2 ? o.farbe2 : farbe, 'stoff'); if (o.saum) b.block(0, -h + .16, 0, e - .06, .22, .11, o.saum, 'stoff', { schatten: false }); if (text[i]) b.schrift(0, -h * .48, .055, e * .82, e * .82, text[i], { farbe: o.schrift || F.weiss, art: 'kanji' }); }); });
}
// Holzschild mit Schrift, optional mit deutschem Namen darunter
export function schild(b, x, y, z, w, h, kanji, name, { grund = F.holzD, rand = F.gold, farbe = F.goldH, ry = 0, ph = 0 } = {}) {
  b.an(x, y, z, ry, () => b.deko(() => { b.block(0, 0, 0, w, h, .35, grund, 'holz'); for (const s of [-1, 1]) { b.block(0, s * h / 2, .02, w + .3, .22, .45, rand, 'gold'); b.block(s * w / 2, 0, .02, .22, h + .3, .45, rand, 'gold'); } if (name) { b.schrift(0, h * .16, .2, w * .94, h * .56, kanji, { farbe, art: 'kanji' }); b.schrift(0, -h * .3, .2, w * .94, h * .3, name, { farbe, art: 'titel' }); } else b.schrift(0, 0, .2, w * .94, h * .84, kanji, { farbe, art: 'kanji' }); }));
}
export function komainu(b, { s = 1, farbe = F.stein, maul = true, augen = F.jade, licht = 6 } = {}) {
  const k = (v) => v * s; b.block(0, k(1), 0, k(3), k(2), k(4), F.steinD, 'fels'); b.block(0, k(2.12), 0, k(3.4), k(.3), k(4.4), farbe, 'fels'); b.deko(() => {
    b.oval(0, k(3.7), k(-.5), k(2), k(2.6), k(2.5), farbe, 'marmor', { rx: 24 }); b.oval(0, k(3), k(-1.2), k(2.3), k(1.8), k(1.8), farbe, 'marmor'); for (const x of [-1, 1]) { b.stab([x * k(.7), k(2.3), k(1)], [x * k(.62), k(4), k(.3)], k(.72), farbe, 'marmor'); b.oval(x * k(.72), k(2.45), k(1.25), k(.8), k(.5), k(1), farbe, 'marmor'); b.oval(x * k(1), k(2.6), k(-1), k(.9), k(1), k(1.7), farbe, 'marmor'); }
    const hell = mische(farbe, '#ffffff', .13), dk = mische(farbe, '#000000', .22);
    b.block(0, k(5.3), k(.5), k(1.9), k(1.7), k(1.7), farbe, 'marmor'); b.oval(0, k(6), k(.35), k(2), k(1), k(1.8), farbe, 'marmor');
    for (let i = 0; i < 11; i++) { const a = -62 + i * 30.4; b.kugel(sin(a / G) * k(1.32), k(5.25) + cos(a / G) * k(1.22), k(-.1 + (i % 2) * .22), k(i % 2 ? .82 : .98), i % 2 ? hell : farbe, 'marmor', { schatten: i % 2 === 0 }); } for (let i = 0; i < 6; i++) { const a = -75 + i * 30; b.kugel(sin(a / G) * k(1.05), k(4.4) - cos(a / G) * k(.2), k(.5) + cos(a / G) * k(.5), k(.8), i % 2 ? hell : farbe, 'marmor'); }
    // Schnauze: breiter Kasten, Nase, Kiefer mit Zähnen
    b.block(0, k(5.12), k(1.55), k(1.5), k(.7), k(.9), hell, 'marmor'); b.oval(0, k(5.44), k(2), k(.86), k(.44), k(.4), dk, 'marmor'); b.block(0, k(maul ? 4.42 : 4.62), k(1.4), k(1.32), k(.34), k(.9), farbe, 'marmor', { rx: maul ? 12 : 0 }); if (maul) b.block(0, k(4.72), k(1.3), k(1.2), k(.4), k(.7), '#5a1f1c', 'glatt'); for (const x of [-1, 1]) { b.keil(x * k(.52), k(4.72), k(1.92), k(.2), k(.34), k(.16), '#fbf3e4', 'glatt'); b.block(x * k(.5), k(5.98), k(1.36), k(.86), k(.26), k(.42), hell, 'marmor', { rz: x * 20 }); b.oval(x * k(.48), k(5.7), k(1.36), k(.42), k(.34), k(.24), augen, 'neon', { licht, glut: .8 }); b.kugel(x * k(.48), k(5.7), k(1.47), k(.14), '#0c1c18', 'glatt'); b.keil(x * k(1.12), k(6.15), k(.5), k(.34), k(.5), k(.8), farbe, 'marmor', { ry: x * 24, rz: -x * 34 }); b.kugel(x * k(.8), k(2.6), k(1.7), k(.2), farbe, 'marmor'); }
    b.oval(0, k(4.4), k(-2), k(1.1), k(2.2), k(.9), mische(farbe, '#ffffff', .12), 'marmor', { rx: -18 });
  });
}
export function fuchs(b, { s = 1, farbe = F.weiss, licht = 0 } = {}) {
  const k = (v) => v * s; b.block(0, k(.6), 0, k(1.9), k(1.2), k(2.3), F.steinD, 'fels'); b.deko(() => {
    b.oval(0, k(2.1), k(-.3), k(1.15), k(1.8), k(1.35), farbe, 'marmor', { rx: 16 }); for (const x of [-1, 1]) { b.stab([x * k(.34), k(1.2), k(.62)], [x * k(.3), k(2.5), k(.18)], k(.36), farbe, 'marmor'); b.dreieck([x * k(.12), k(3.74), k(.14)], [x * k(.56), k(3.58), k(.1)], [x * k(.46), k(4.42), k(.06)], k(.26), farbe, 'marmor'); b.dreieck([x * k(.2), k(3.78), k(.26)], [x * k(.48), k(3.66), k(.24)], [x * k(.42), k(4.2), k(.2)], k(.06), '#e88a7a', 'marmor', { schatten: false }); b.block(x * k(.24), k(3.5), k(.72), k(.24), k(.07), k(.07), F.rot, 'neon', { rz: x * 18, glut: .5 }); }
    b.oval(0, k(3.4), k(.22), k(1.05), k(.95), k(1), farbe, 'marmor'); b.oval(0, k(3.2), k(.88), k(.4), k(.34), k(1), farbe, 'marmor'); b.kugel(0, k(3.26), k(1.38), k(.15), '#2a1c20', 'glatt'); b.zyl(0, k(2.75), k(.24), k(.95), k(.24), F.rot, 'stoff'); b.block(0, k(2.42), k(.66), k(.62), k(.6), k(.08), F.rot, 'stoff', { rx: -10 });
    b.stab([0, k(1.5), k(-.9)], [0, k(2.7), k(-1.55)], k(.62), farbe, 'marmor'); b.oval(0, k(3.15), k(-1.5), k(.85), k(1.5), k(.8), farbe, 'marmor', { rx: 12 }); b.kugel(0, k(3.85), k(-1.36), k(.42), F.papierR, 'marmor');
  });
}
// Taiko: Trommel liegt auf Gestell, Fell zeigt nach ±Z
export function taiko(b, { d = 5, l = 5, y = 4.4, farbe = F.zinnoberD, zeichen = true } = {}) {
  b.zyl(0, y, 0, d, l, farbe, 'lack', { achse: 'z' }); b.deko(() => {
    b.zyl(0, y, 0, d * 1.1, l * .5, farbe, 'lack', { achse: 'z' }); for (const s of [-1, 1]) { b.zyl(0, y, s * l * .505, d * .97, .16, '#f4e3c2', 'stoff', { achse: 'z' }); b.zyl(0, y, s * l * .47, d * 1.05, l * .06, F.lack, 'lack', { achse: 'z' }); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; b.kugel(cos(a) * d * .52, y + sin(a) * d * .52, s * l * .42, d * .05, F.gold, 'gold', { schatten: false }); } if (zeichen) mitsudomoe(b, 0, y, s * (l * .505 + .1), d * .33, s < 0); }
    for (const x of [-1, 1]) { b.zyl(x * d * .56, y, 0, .7, .2, F.gold, 'gold', { achse: 'x' }); } });
  for (const x of [-1, 1]) { b.block(x * d * .44, y * .36, 0, .5, y * .72, l * .55, F.holzD, 'holz'); b.stab([x * d * .62, 0, l * .4], [x * d * .36, y * .7, 0], .45, F.holzD, 'holz', { eckig: true }); b.stab([x * d * .62, 0, -l * .4], [x * d * .36, y * .7, 0], .45, F.holzD, 'holz', { eckig: true }); } b.block(0, .7, 0, d * .9, .45, .6, F.holzD, 'holz');
}
// Dreifach-Wirbel (Mitsudomoe) als flaches Relief in der XY-Ebene
export function mitsudomoe(b, x, y, z, r, rueck = false, farbe = F.lack, mat = 'glatt', dick = .1) {
  // drei Tropfen: runder Kopf, der Schweif läuft außen herum und wird dünner
  b.deko(() => { for (let i = 0; i < 3; i++) { const a = (i * 120 + 90) / G; b.zyl(x + cos(a) * r * .44, y + sin(a) * r * .44, z, r * .66, dick, farbe, mat, { achse: 'z', schatten: false }); for (let k = 1; k < 10; k++) { const w = a + (rueck ? 1 : -1) * k * .21, q = r * (.5 + .4 * sqrt(k / 9)), g = r * .6 * Math.pow(1 - k / 10.5, .8); b.zyl(x + cos(w) * q, y + sin(w) * q, z, g, dick * (1 - k * .01), farbe, mat, { achse: 'z', schatten: false }); } } });
}
// Karpfenfahne: Glieder wehen nacheinander, Öffnung zeigt nach -X
export function koi(b, x, y, z, { l = 7, d = 1.5, farbe = F.rot, ry = 0, ph = 0 } = {}) {
  const n = 5, e = l / n; const glied = (i) => { const g = d * [1, 1.02, .86, .66, .5][i]; b.deko(() => { b.zyl(e / 2, 0, 0, g, e * 1.08, i % 2 ? mische(farbe, '#ffffff', .22) : farbe, 'stoff', { achse: 'x' }); if (i === 0) { b.zyl(.02, 0, 0, g * 1.1, .22, F.weiss, 'stoff', { achse: 'x' }); for (const s of [-1, 1]) { b.zyl(e * .5, g * .18, s * g * .48, g * .42, .1, F.weiss, 'glatt', { achse: 'z', schatten: false }); b.zyl(e * .5, g * .18, s * g * .52, g * .2, .1, '#1a1420', 'glatt', { achse: 'z', schatten: false }); } } if (i === 1 || i === 2) for (const s of [-1, 1]) b.block(e * .5, -g * .3, s * g * .55, e * .7, .08, g * .5, F.weiss, 'stoff', { rx: s * 30, schatten: false }); if (i === n - 1) { b.keil(e + d * .42, d * .3, 0, .1, d * .55, d * .85, farbe, 'stoff', { ry: 90, rx: 0 }); b.keil(e + d * .42, -d * .3, 0, .1, d * .55, d * .85, farbe, 'stoff', { ry: 90, rz: 180, rx: 0 }); } }); if (i < n - 1) b.bewegt(e, 0, 0, 0, 'fahne', { i: i + 1, ax: 4, ay: 13, v: 3.2, ph }, () => glied(i + 1)); };
  b.bewegt(x, y, z, ry, 'fahne', { i: 0, ax: 3, ay: 8, v: 3.2, ph }, () => glied(0));
}
