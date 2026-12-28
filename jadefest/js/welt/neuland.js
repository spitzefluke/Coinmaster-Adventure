// Werkzeuge für die neuen Gebiete: Inseln, Treppen, Brücken, Wege, Dampf und Quellen
import { mische } from '../bau.js';
import { F, fels, steinLaterne } from './bausteine.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, hypot, abs, max, atan2, round, ceil } = Math, S = { schatten: false };
export const drin = (K, x, z, r = 0) => K.some(([a, c, R]) => hypot(x - a, z - c) < R - r);
// Richtung für b.an, damit +Z von a nach c zeigt
export const richtung = (a, c) => atan2(c[0] - a[0], c[1] - a[1]) * G;
export function abstandZug(P, x, z) { let d = 1e9; for (let i = 0; i < P.length - 1; i++) { const [a, c] = P[i], [e, f] = P[i + 1], ux = e - a, uz = f - c, t = Math.max(0, Math.min(1, ((x - a) * ux + (z - c) * uz) / (ux * ux + uz * uz))); d = Math.min(d, hypot(x - a - ux * t, z - c - uz * t)); } return d; }

// Insel aus runden Flächen. offen = Stellen ohne Randfelsen (Brücken)
export function insel(b, K, { gras = F.gras, offen = [], stein = F.steinD, rand = 1 } = {}) {
  K.forEach(([x, z, r], i) => {
    const e = i * .012; b.zyl(x, -1 - e, z, r * 2, 2, gras, 'gras', { boden: true }); b.zyl(x, -4.5 - e, z, r * 2 - 1.2, 5, '#7a5a40', 'erde');
    let y = -7; for (const [k, h, f] of [[.95, 9, stein], [.8, 14, '#5c5a66'], [.56, 18, '#524f5e'], [.3, 18, '#474453']]) { b.zyl(x + (y < -20 ? 2 : -2), y - h / 2 - e, z + (y < -20 ? -2 : 2), r * 2 * k, h, f, 'fels', { koll: false }); y -= h - .5; }
    const n = round(r * 2 * PI / 17); for (let k = 0; k < n; k++) { const a = k / n * 2 * PI + i, px = x + cos(a) * r, pz = z + sin(a) * r; if (K.some(([c, d, R], j) => j !== i && hypot(px - c, pz - d) < R - 1) || offen.some(([ox, oz, or]) => hypot(px - ox, pz - oz) < (or || 11))) continue; fels(b, px, -4.6 - b.zufall() * 2, pz, (5.6 + b.zufall() * 4.4) * rand, { koll: false, farbe: k % 2 ? stein : '#7b7884', moos: true }); }
  });
}
// Runde Terrasse eines Bergs mit Felsen an der Kante. offen = [x, z, r]
export function terrasse(b, K, y0, y1, { gras = F.gras, offen = [], stein = F.steinD } = {}) {
  K.forEach(([x, z, r], i) => {
    const e = i * .013, h = y1 - y0 + 2; b.zyl(x, y1 - .5 - e, z, r * 2, 1, gras, 'gras', { boden: true }); b.zyl(x, y1 - 1 - h / 2 - e, z, r * 2 - .8, h, mische(stein, '#000000', i * .04), 'fels');
    // Steilwand aus schrägen Felssäulen, vorne kleinere Brocken
    const n = round(r * 2 * PI / 6.4), H = y1 - y0; for (let k = 0; k < n; k++) {
      const a = k / n * 2 * PI + i * .4, px = x + cos(a) * r, pz = z + sin(a) * r; if (K.some(([c, d, R], j) => j !== i && hypot(px - c, pz - d) < R - 1) || offen.some(([ox, oz, or]) => hypot(px - ox, pz - oz) < or)) continue;
      const f = mische(stein, ['#ffffff', '#000000', '#a0705a'][k % 3], .05 + b.zufall() * .14), hh = H * (.82 + b.zufall() * .24), w = 7 + b.zufall() * 3; b.an(px, y0, pz, 90 - a * G + b.zufall() * 26 - 13, () => { b.block(0, hh / 2 - 1, -.8, w, hh + 1, 4.4, f, 'fels', { rx: -4 - b.zufall() * 5, koll: false }); b.block(0, hh - .55, -.9, w * .92, .5, 3.8, k % 3 ? gras : '#7c9450', 'gras', { rx: -5, koll: false, ...S });
        if (k % 2) { const h2 = H * (.3 + b.zufall() * .34); b.block(w * .3, h2 / 2 - .6, 1.7, w * .62, h2, 3.6, mische(f, '#000000', .1), 'fels', { rx: -7, ry: b.zufall() * 20 - 10, koll: false }); b.block(w * .3, h2 - .6, 1.5, w * .56, .4, 3, '#7c9450', 'gras', { rx: -7, koll: false, ...S }); } });
      if (k % 3 === 0) fels(b, px + cos(a) * 3, y0 - .6, pz + sin(a) * 3, 2.4 + b.zufall() * 2.4, { koll: false, farbe: stein, moos: true });
    }
  });
}
// Felsnadel mit Schneekappen: Säulen, die zur Mitte hin höher werden
export function nadel(b, x, y, z, r, h, { farbe = '#77727e', schnee = 1 } = {}) {
  [[1, 0, 1, 1.1], [5, .52, .74, .8], [8, 1, .42, .7]].forEach(([n, q, hoehe, dick], ring) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + ring * .7 + b.zufall() * .4, hh = h * hoehe * (.8 + b.zufall() * .4), w = r * dick * (.8 + b.zufall() * .4), px = x + cos(a) * r * q, pz = z + sin(a) * r * q, f = mische(farbe, b.zufall() < .5 ? '#ffffff' : '#000000', b.zufall() * .14);
    b.an(px, y, pz, 90 - a * G, () => { b.block(0, hh / 2, 0, w, hh, w * .9, f, 'fels', { rx: ring ? -6 - ring * 2 : 0, rz: b.zufall() * 6 - 3 }); b.deko(() => { b.keil(0, hh * 1.04, 0, w * .94, w * .42, w * .86, mische(f, '#ffffff', .1), 'fels', { ry: 180, rx: ring ? -6 - ring * 2 : 0 }); if (hh * 1 + y > 62 * (2 - schnee)) { b.keil(0, hh * 1.04 + .5, .1, w, w * .44, w * .92, '#f4f8ff', 'schnee', { ry: 180, rx: ring ? -6 - ring * 2 : 0 }); b.block(0, hh * .97, w * .43, w * .9, w * .3, .5, '#e6eefb', 'schnee', { rx: ring ? -6 - ring * 2 : 0, ...S }); } }); }); } });
}
// Weg aus Steinplatten durch Punkte [x, z] auf Höhe y
export function weg(b, P, br, y = 0, farbe = F.weg) {
  P.slice(1).forEach(([x1, z1], k) => {
    const [x0, z0] = P[k], L = hypot(x1 - x0, z1 - z0), n = round(L / 3.2);
    b.an((x0 + x1) / 2, y, (z0 + z1) / 2, richtung([x0, z0], [x1, z1]), () => { b.block(0, .02 + (k % 3) * .006, 0, br + 1.4, .14, L + 1.4, farbe, 'sand', { boden: true, ...S }); for (let i = 0; i < n; i++) { const q = i % 2 ? [-.26, .27] : [0]; q.forEach((m, j) => b.block(m * br + b.zufall() * .4 - .2, .07 + ((i + j) % 4) * .012, -L / 2 + (i + .5) / n * L, br * (i % 2 ? .44 : .66), .26, 2.5, mische('#a59a92', '#c9b8a4', b.zufall()), 'fels', { ry: b.zufall() * 9 - 4.5, boden: true, ...S })); } });
  });
}
// Steintreppe von a = [x, y, z] nach c, mit Wangen und Laternen
export function stufen(b, a, c, w = 7, { farbe = '#a19b9d', wange = true, lampe = 0, glut = F.papier } = {}) {
  const L = hypot(c[0] - a[0], c[2] - a[2]), H = c[1] - a[1], n = ceil(H / .84), d = L / n;
  b.an(a[0], a[1], a[2], richtung([a[0], a[2]], [c[0], c[2]]), () => {
    for (let i = 0; i < n; i++) b.block(0, (i + 1) * H / n - 1.2, (i + .5) * d + .1, w, 2.4, d + .4, i % 2 ? farbe : mische(farbe, '#000000', .09), 'fels', { boden: true });
    b.block(0, H - .55, L + 1.6, w + .6, 1.1, 4, mische(farbe, '#ffffff', .1), 'platten', { boden: true });
    if (H > 6) { b.keil(0, H / 2 - 2.4, L / 2, w - .5, H - 2, L - 1, F.steinD, 'mauer', { ry: 180, koll: false }); }
    if (wange) for (const s of [-1, 1]) { b.stab([s * (w / 2 + .5), .3, 0], [s * (w / 2 + .5), H + .3, L], 2.2, F.stein, 'mauer', { eckig: true, breit: 1 }); if (lampe !== null) for (const [z, y] of [[-1.4, 0], [L + 1.8, H]]) b.an(s * (w / 2 + 1.4), y, z, 0, () => steinLaterne(b, { s: .95, gruppe: lampe, glut })); }
  });
}
// Geschwungene Holzbrücke von a nach c, mit Geländer. stil: 'rot' | 'seil'
export function steg(b, a, c, { w = 8, bogen = 5, stil = 'rot', laternen = true } = {}) {
  const L = hypot(c[0] - a[0], c[2] - a[2]), n = round(L / 2.7), rot = stil === 'rot', f = rot ? F.zinnober : F.holzD, y = (t) => (c[1] - a[1]) * t + bogen * 4 * t * (1 - t);
  b.an(a[0], a[1], a[2], richtung([a[0], a[2]], [c[0], c[2]]), () => {
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, z0 = t0 * L, z1 = t1 * L, y0 = y(t0), y1 = y(t1); b.stab([0, y0 - .1, z0], [0, y1 - .1, z1], .5, i % 2 ? '#8a4a30' : '#7c4029', 'bretter', { eckig: true, breit: w, plus: .12, boden: true });
      for (const s of [-1, 1]) { b.block(s * w / 2, (y0 + y1) / 2 + 1.8, (z0 + z1) / 2, .3, 3.6, L / n + .1, f, 'glatt', { t: 1, ...S, name: 'Wand' }); b.deko(() => { b.stab([s * w / 2, y0 + 3, z0], [s * w / 2, y1 + 3, z1], rot ? .36 : .2, f, rot ? 'lack' : 'stoff', { eckig: rot, plus: .1 }); b.stab([s * w / 2, y0 + 1.6, z0], [s * w / 2, y1 + 1.6, z1], .2, f, rot ? 'lack' : 'stoff', { eckig: rot, plus: .1 }); b.stab([s * w / 2, y0 - .4, z0], [s * w / 2, y1 - .4, z1], .8, f, rot ? 'lack' : 'holz', { eckig: true, breit: .5, plus: .1 }); if (i % 3 === 0) { b.block(s * w / 2, y0 + 1.6, z0, .5, 3.4, .5, i % 6 ? f : F.lack, rot ? 'lack' : 'holz'); if (i % 6 === 0) b.kugel(s * w / 2, y0 + 3.6, z0, .7, F.gold, 'gold'); } }); }
    }
    for (const [z, h] of [[-1.8, 0], [L + 1.8, c[1] - a[1]]]) for (const s of [-1, 1]) if (laternen) b.an(s * (w / 2 + 1.2), h, z, 0, () => steinLaterne(b, { s: 1.15 }));
  });
}
// Wallender Dunst über dem Boden
export const nebel = (b, x, y, z, bx, bz, { farbe = '#e6f2ff', rate = 3, d = 9, licht = 0, dicht = .8 } = {}) => b.funken(x, y, z, { Rate: rate, Lifetime: [5, 9], Speed: [.3, 1.1], SpreadAngle: [70, 70], Size: [[0, d * .5], [.5, d], [1, d * 1.25]], Color: farbe, Transparency: [[0, 1], [.25, dicht], [.7, dicht + .04], [1, 1]], LightEmission: .25, Texture: 'rauch', RotSpeed: [-9, 9], flaeche: [bx, .6, bz], weit: 190, licht });
// Dampf über heißem Wasser
export const dampf = (b, x, y, z, r, rate = 7) => b.funken(x, y, z, { Rate: rate, Lifetime: [2.4, 4.6], Speed: [1.4, 3.2], SpreadAngle: [20, 20], Size: [[0, r * .18], [1, r * .75]], Color: '#ffffff', Transparency: [[0, 1], [.2, .72], [1, 1]], LightEmission: .3, Texture: 'rauch', RotSpeed: [-24, 24], flaeche: [r * 1.4, .3, r * 1.4], weit: 170 });
export { abs, mische };
