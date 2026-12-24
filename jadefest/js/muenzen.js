// Die sechs limitierten Münzen und die Mutation „Drachenseele", gebaut aus Roblox-Grundformen.
// Maße wie der CoinBuilder im Spiel: Radius 2, Dicke 0,3. Hier zeigt die Vorderseite nach +Z, der Export dreht sie auf die X-Achse.
import { Bauplan, mische, strecke, V } from './bau.js';
import { F, mitsudomoe } from './welt/bausteine.js';
import { koiFisch } from './welt/landschaft.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, abs, max, min, sqrt } = Math, S = { schatten: false };
const pol = (r, a) => [cos(a) * r, sin(a) * r];

// Rohling: gestufte Scheiben, Perlen am Rand
function rohling(b, { rand, stufe, grund, d = .3, mat = 'gold', matG = 'lack', perlen = 28, perle = null, r = 2, innen = 1.62 }) {
  b.zyl(0, 0, 0, r * 2, d, rand, mat, { achse: 'z' }); b.zyl(0, 0, 0, r * 2 - .34, d + .05, stufe, 'lack', { achse: 'z' }); b.zyl(0, 0, 0, innen * 2 + .12, d + .09, rand, mat, { achse: 'z' }); b.zyl(0, 0, 0, innen * 2, d + .12, grund, matG, { achse: 'z' });
  for (let i = 0; i < perlen; i++) { const [x, y] = pol((r + innen) / 2 + .02, i / perlen * 2 * PI); b.kugel(x, y, 0, d + .12, perle || rand, mat, S); }
}
const beide = (b, fn) => { for (const q of [0, 180]) b.an(0, 0, 0, q, () => fn(q ? -1 : 1)); };
const bluete = (b, x, y, z, s, f = '#ffc9de') => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 + PI / 2; b.oval(x + cos(a) * s * .3, y + sin(a) * s * .3, z, s * .5, s * .34, s * .14, f, 'glatt', { rz: a * G, ...S }); } b.kugel(x, y, z + s * .04, s * .2, '#ffd76a', 'gold', S); };
// Strähne: langes Ellipsoid von a nach e
const straehne = (b, a, e, d, f, mat = 'neon', o = {}) => { const s = strecke(a, e); b.teil('e', s.cf, d, o.flach || d, s.l * 1.12, f, mat, { glut: .5, ...S, ...o }); };
const achsen = (p, r, u, z) => [p[0], p[1], p[2], r[0], u[0], z[0], r[1], u[1], z[1], r[2], u[2], z[2]];
// Wolkenband: runde Balken als Relief
const wolke = (b, x, y, z, s, f, mat = 'glatt') => { for (const [dx, dy, l] of [[0, 0, 1.5], [.28, .16, .9], [-.3, -.16, .8]]) { b.block(x + dx * s, y + dy * s, z, l * s, .15 * s, .05, f, mat, S); for (const q of [-1, 1]) b.zyl(x + (dx + q * l / 2) * s, y + dy * s, z, .15 * s, .05, f, mat, { achse: 'z', ...S }); } };

// Drachenkopf aus Grundformen, blickt nach -Z (Roblox-Vorne). k = Größe
export function drachenKopf(b, k = 1, { f = F.jade, f2 = '#1f9a70', hell = '#8df5cd', horn = F.goldH, maul = 20, glut = .22, mat = 'jade', maehne = '#eafff6', auge = '#ffd24a', leucht = .5 } = {}) {
  const P = (v) => [v[0] * k, v[1] * k, v[2] * k];
  const o = (x, y, z, sx, sy, sz, c, m = mat, e = {}) => b.oval(x * k, y * k, z * k, sx * k, sy * k, sz * k, c, m, m === 'jade' ? { glut, ...e } : e);
  const st = (a, e, d, c, m = 'gold', q = {}) => b.stab(P(a), P(e), d * k, c, m, { plus: d * k * .3, ...q });
  const zahn = (x, y, z, h, unten) => b.keil(x * k, y * k, z * k, .07 * k, h * k, .13 * k, '#fffdf2', 'glatt', { rx: unten ? 0 : 180, ...S });
  o(0, .04, .06, .94, .8, 1.04, f); o(0, -.03, -.68, .6, .42, 1.08, f, mat, { rx: -4 }); o(0, .15, -.52, .26, .22, .96, hell, mat, { rx: -7 }); o(0, .05, -1.13, .54, .32, .36, f);
  o(0, -.2, -.42, .46, .3, .94, '#7a1626', 'glatt'); b.kugel(0, -.16 * k, -.08 * k, .36 * k, hell, 'neon', { glut: .9, ...S });
  for (const s of [-1, 1]) {
    o(s * .35, -.1, -.06, .42, .54, .66, f2); o(s * .23, -.17, -.72, .2, .17, .98, hell); o(s * .16, .09, -1.22, .2, .16, .2, f); o(s * .17, .08, -1.31, .09, .06, .05, '#07352a', 'glatt', { rz: s * 24, ...S });
    // Auge mit Schlitz, darüber die strenge Braue
    o(s * .33, .19, -.4, .22, .17, .28, auge, 'neon', { rz: s * 20, glut: 1.5, ...S }); o(s * .4, .18, -.47, .05, .17, .1, '#160d04', 'glatt', { rz: s * 12, ...S }); b.keil(s * .34 * k, .35 * k, -.4 * k, .3 * k, .17 * k, .56 * k, f2, mat, { rz: s * 26, rx: -8, glut }); b.block(s * .35 * k, .36 * k, -.62 * k, .28 * k, .05 * k, .2 * k, horn, 'gold', { rz: s * 26, rx: 14, ...S });
    // Hörner
    st([s * .24, .34, .12], [s * .4, .84, .5], .2, horn); st([s * .4, .84, .5], [s * .34, 1.32, 1], .14, horn); st([s * .34, 1.32, 1], [s * .5, 1.62, 1.2], .08, horn); st([s * .39, .92, .56], [s * .78, 1.2, .5], .1, horn); st([s * .35, 1.24, .92], [s * .66, 1.56, .86], .08, horn, 'gold', S);
    for (const t of [.3, .55, .8]) b.zyl((s * (.24 + .16 * t)) * k, (.34 + .5 * t) * k, (.12 + .38 * t) * k, .23 * k, .04 * k, '#b8862e', 'gold', { rx: 37, ...S });
    // Ohrflossen und Zähne
    b.keil(s * .66 * k, .16 * k, .4 * k, .07 * k, .46 * k, .66 * k, hell, mat, { ry: s * 34, rx: -10, glut: .5, ...S }); zahn(s * .21, -.34, -1.06, .32); zahn(s * .24, -.3, -.84, .18); zahn(s * .25, -.29, -.64, .15);
    // Barthaare wehen
    b.bewegt(s * .24 * k, -.02 * k, -1.14 * k, 0, 'schwingen', { ay: 9, ax: 9, v: 1.6, ph: s }, () => { st([0, 0, 0], [s * .4, .12, -.24], .08, horn, 'gold', S); st([s * .4, .12, -.24], [s * .82, .02, -.1], .065, horn, 'gold', S); b.bewegt(s * .82 * k, .02 * k, -.1 * k, 0, 'schwingen', { ay: 12, ax: 12, v: 1.6, ph: s - .7 }, () => { st([0, 0, 0], [s * .3, .2, .26], .05, horn, 'gold', S); st([s * .3, .2, .26], [s * .5, .56, .36], .035, horn, 'gold', S); }); });
    straehne(b, P([s * .4, -.24, .05]), P([s * .82, -.46, .5]), .2 * k, maehne, 'neon', { glut: leucht }); straehne(b, P([s * .4, -.06, .2]), P([s * 1, -.14, .82]), .22 * k, hell, 'neon', { glut: leucht });
  }
  // Unterkiefer, offen
  b.an(0, -.2 * k, -.04 * k, 0, () => { o(0, -.14, -.56, .5, .22, 1.04, f2); o(0, -.05, -.56, .52, .1, 1, hell); o(0, .02, -.58, .2, .07, .84, '#ff5a4a', 'neon', { glut: .35, ...S }); for (const s of [-1, 1]) { zahn(s * .19, .08, -.98, .24, true); zahn(s * .21, .05, -.78, .14, true); } for (const [x, l] of [[0, .62], [-.14, .44], [.14, .44]]) straehne(b, P([x, -.2, -.82]), P([x * 1.6, -.2 - l, -.6]), .15 * k, maehne, 'neon', { glut: leucht }); }, -maul);
  // Mähne: Flammenkranz hinter dem Kopf
  for (let i = 0; i < 9; i++) { const a = (-8 + i * 24.5) / G, c = cos(a), q = sin(a), l = i % 2 ? 1.22 : .94; straehne(b, P([c * .34, q * .34 + .05, .34]), P([c * l * .86, q * l * .86 + .1, .98 + (i % 2) * .26]), .27 * k, i % 2 ? maehne : hell, 'neon', { glut: leucht * (i % 2 ? 1 : .8) }); }
}
// Drachenkörper entlang von Punkten; N(i) = Richtung des Rückenkamms
export function drachenKoerper(b, K, N, dick, { f = F.jade, f2 = '#1f9a70', hell = '#8df5cd', kamm = F.goldH, mat = 'jade', glut = .2, kammH = .62 } = {}) {
  for (let i = 1; i < K.length; i++) {
    const p = K[i - 1], q = K[i], d = dick(i / (K.length - 1)), n = N(i - .5), v = V.norm(V.sub(q, p)), m = V.mitte(p, q), r = V.norm(V.cross(n, v)), u = V.cross(v, r), l = V.len(V.sub(q, p));
    b.stab(p, q, d, i % 2 ? f : f2, mat, { plus: d * .28, glut }); b.stab(V.sub(p, u.map((e) => e * d * .2)), V.sub(q, u.map((e) => e * d * .2)), d * .76, hell, mat, { plus: d * .2, glut: glut * .6, ...S });
    if (i > 1 && i < K.length - 1) b.teil('w', achsen(V.add(m, u.map((e) => e * d * (.42 + kammH / 2))), r, u, v), d * .16, d * kammH, l * 1.05, kamm, 'gold', S);
  }
}
const flamme = (b, x, y, z, s, f1, f2) => { b.oval(x, y, z, s * .5, s * .8, s * .3, f1, 'neon', { glut: .8, ...S }); b.oval(x + s * .04, y + s * .34, z, s * .26, s * .6, s * .2, f1, 'neon', { glut: .8, rz: -12, ...S }); b.oval(x, y - s * .1, z + s * .06, s * .26, s * .42, s * .26, f2, 'neon', { glut: 1.3, ...S }); };

export const BAU = {
  // ── Ewiges Licht: Papierlaterne im Strahlenkranz, Glühwürmchen kreisen ──
  licht(b) {
    rohling(b, { rand: F.gold, stufe: '#5a1f1a', grund: '#7a2a1a', perlen: 30, perle: F.goldH });
    beide(b, () => {
      for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, l = i % 2 ? .52 : .78, r = .72 + l / 2; b.block(...pol(r, a), .215, i % 2 ? .07 : .12, l, .06, i % 2 ? '#ff9a3a' : F.goldH, i % 2 ? 'neon' : 'gold', { rz: a * G - 90, glut: .55, ...S }); }
      for (let i = 0; i < 6; i++) { const [x, y] = pol(1.42, (30 + i * 60) / G); bluete(b, x, y, .24, .34, i % 2 ? '#ffc9de' : '#ffe6f0'); }
      b.oval(0, .02, .2, 1.32, 1.5, .84, F.papier, 'papier', { glut: 1.35 }); for (const y of [-.44, -.22, 0, .22, .44]) { const w = 1.32 * sqrt(1 - (y / .75) ** 2); b.oval(0, y + .02, .2, w * 1.02, .05, .86 * w / 1.32, '#c8641e', 'glatt', S); }
      b.zyl(0, .78, .2, .62, .16, F.lack, 'lack'); b.zyl(0, -.74, .2, .62, .16, F.lack, 'lack'); b.zyl(0, .89, .2, .46, .08, F.gold, 'gold'); b.zyl(0, -.85, .2, .46, .08, F.gold, 'gold'); b.zyl(0, -1.06, .2, .1, .34, F.rot, 'stoff', S); b.zyl(0, -1.26, .2, .2, .2, F.rot, 'stoff', S);
      flamme(b, 0, -.06, .56, .62, '#ffc04a', '#fff6d0');
    });
    b.bewegt(0, 0, 0, 0, 'drehen', { achse: 'z', v: 22 }, () => { for (let i = 0; i < 6; i++) { const [x, y] = pol(2.36, i * PI / 3); b.kugel(x, y, (i % 2 ? .2 : -.2), .2, '#ffe9a0', 'neon', { glut: 1.8, ...S }); for (const s of [-1, 1]) b.oval(x + s * .12, y + .08, (i % 2 ? .2 : -.2), .2, .06, .12, '#fff3c8', 'glas', { t: .45, rz: s * 24, ...S }); } });
    b.bewegt(0, 0, 0, 0, 'drehen', { achse: 'z', v: -14 }, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; b.block(...pol(2.16, a), 0, .05, .62, .05, '#ffb45e', 'neon', { rz: a * G, glut: .8, ...S }); } });
    b.funken(0, 0, 0, { Rate: 9, Lifetime: [.9, 1.8], Speed: [.4, 1.2], SpreadAngle: [30, 30], Size: [[0, .16], [1, 0]], Color: [[0, '#fff0b8'], [1, '#ff8a2a']], Texture: 'schein', flaeche: [3.6, 3.2, .8], weit: 60 }); b.licht(0, 0, 1, '#ffb45e', 9, 1.2, 0);
  },
  // ── Klinge im Mondlicht: Stichblatt mit acht Bögen, Mondsichel, Katana davor ──
  klinge(b) {
    for (let i = 0; i < 8; i++) { const [x, y] = pol(1.42, (i + .5) * PI / 4); b.zyl(x, y, 0, 1.36, .28, '#c9d6e8', 'metall', { achse: 'z' }); b.zyl(x, y, 0, 1.18, .34, '#2b3350', 'lack', { achse: 'z' }); }
    b.zyl(0, 0, 0, 3.3, .36, '#c9d6e8', 'metall', { achse: 'z' }); b.zyl(0, 0, 0, 3.12, .4, '#16203f', 'lack', { achse: 'z' });
    for (let i = 0; i < 8; i++) { const [x, y] = pol(1.76, (i + .5) * PI / 4); b.kugel(x, y, 0, .4, '#eef5ff', 'metall', S); }
    beide(b, (s) => {
      b.zyl(.18, .2, .2, 2.2, .06, '#eaf2ff', 'neon', { achse: 'z', glut: .7, ...S }); b.zyl(.52, .38, .225, 1.86, .06, '#16203f', 'lack', { achse: 'z', ...S });
      for (const [x, y, d] of [[.72, .62, .1], [1.05, -.1, .07], [.2, .98, .06], [1.12, .5, .06], [-1.1, -.62, .07], [-.62, -1.1, .06]]) b.kugel(x, y, .24, d, '#ffffff', 'neon', { glut: 1.4, ...S });
      // Wolkenbänder vor dem Mond
      wolke(b, -.72, -.72, .245, .84, '#6f8fd0'); wolke(b, .62, -1.12, .25, .7, '#8fb0ea'); wolke(b, -.95, .72, .245, .5, '#5c78b8');
      if (s > 0) for (const [x, y] of [[-.3, 1.14], [-1.22, .3], [.95, -.72]]) bluete(b, x, y, .26, .3, '#ffd6e6');
    });
    // Katana schräg durch die Münze, vorne; leicht gebogen
    b.bewegt(0, 0, .34, 0, 'schweben', { h: .05, v: 1.5 }, () => b.an(0, 0, 0, 0, () => {
      let p = [0, -.72, 0]; for (let i = 0; i < 6; i++) { const t = (i + 1) / 6, q = [-.26 * t * t, -.72 + t * 3.1, 0]; b.stab(p, q, .07, '#dfe9f6', 'metall', { eckig: true, breit: .26, plus: .03 }); b.stab([p[0] + .1, p[1], .01], [q[0] + .1, q[1], .01], .075, '#ffffff', 'neon', { eckig: true, breit: .05, plus: .03, glut: .55, ...S }); p = q; }
      b.keil(-.3, 2.5, 0, .07, .3, .26, '#f4f9ff', 'metall', { ry: 90, rz: 0 }); b.zyl(0, -.76, 0, .72, .1, F.gold, 'gold'); b.zyl(0, -.7, 0, .4, .12, F.goldH, 'gold'); b.stab([0, -.8, 0], [.06, -2.2, 0], .2, '#1c2238', 'stoff', { eckig: true, breit: .26 }); for (let i = 0; i < 5; i++) b.block(.01 + i * .012, -1 - i * .25, 0, .29, .1, .23, i % 2 ? '#f4f1ea' : F.gold, 'stoff', { rz: 45, ...S }); b.zyl(.065, -2.24, 0, .32, .14, F.gold, 'gold');
    }, 0, -42));
    b.bewegt(0, 0, .42, 0, 'pendeln', { x: 1.9, z: 0, dauer: 4.4 }, () => {}); // Zeitgeber für das Aufblitzen
    b.funken(.9, 1.1, .5, { Rate: 1.6, Lifetime: [.35, .6], Speed: 0, SpreadAngle: [0, 0], Size: [[0, 0], [.4, 1.1], [1, 0]], Color: '#ffffff', Texture: 'funke', flaeche: [1.6, 1.6, .1], weit: 60, Rotation: 0, RotSpeed: 60 });
    b.funken(0, 0, 0, { Rate: 4, Lifetime: [1.6, 2.6], Speed: [.2, .5], SpreadAngle: [180, 180], Size: [[0, .12], [1, 0]], Color: [[0, '#ffffff'], [1, '#8fb4ff']], Texture: 'schein', flaeche: [4.4, 4.4, .6], weit: 60 }); b.licht(0, 0, 1, '#a9c4ff', 9, 1.1, 0);
  },
  // ── Koi des Himmelstors: zwei Kois kreisen um ein goldenes Torii, Wellen am Rand ──
  koi(b) {
    b.zyl(0, 0, 0, 4, .3, '#1f8f9c', 'jade', { achse: 'z' }); b.zyl(0, 0, 0, 3.3, .36, F.gold, 'gold', { achse: 'z' }); b.zyl(0, 0, 0, 3.18, .4, '#0f5a72', 'lack', { achse: 'z' });
    beide(b, () => {
      for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, [x, y] = pol(1.8, a), [u, v] = pol(1.94, a); b.zyl(x, y, .13, .84, .1, '#e8fbff', 'glatt', { achse: 'z', ...S }); b.zyl(x, y, .15, .68, .1, '#2aa7b6', 'glatt', { achse: 'z', ...S }); b.zyl(x, y, .17, .46, .1, '#e8fbff', 'glatt', { achse: 'z', ...S }); b.zyl(x, y, .19, .3, .1, '#176f86', 'glatt', { achse: 'z', ...S }); if (i % 2 === 0) b.kugel(u, v, .2, .16, '#ffffff', 'neon', { glut: .5, ...S }); }
      b.zyl(0, 0, .2, 2.6, .06, '#1a7f95', 'glas', { achse: 'z', t: .1, ...S }); b.zyl(0, 0, .21, 1.1, .06, '#5fe3ea', 'neon', { achse: 'z', glut: .28, ...S });
      // Himmelstor
      for (const x of [-.34, .34]) b.stab([x, -.42, .34], [x * .92, .3, .34], .1, F.gold, 'gold'); b.block(0, .14, .34, .86, .08, .08, F.gold, 'gold'); b.block(0, .34, .34, .72, .09, .12, F.gold, 'gold'); for (const s of [-1, 1]) b.stab([s * .34, .34, .34], [s * .6, .43, .34], .09, F.gold, 'gold', { eckig: true, breit: .12 });
    });
    for (const s of [1, -1]) b.an(0, 0, s > 0 ? .42 : -.42, 0, () => b.bewegt(0, 0, 0, 0, 'drehen', { achse: 'z', v: -38 * s, ph: s * 40 }, () => { for (let i = 0; i < 2; i++) b.an(0, 0, 0, 0, () => b.an(1.06, 0, 0, 0, () => b.an(0, 0, 0, 0, () => koiFisch(b, i ? 4 : 0, .62), -90 * s, 0)), 0, i * 180); }));
    b.bewegt(0, 0, 0, 0, 'drehen', { achse: 'z', v: 16 }, () => { for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, [x, y] = pol(2.4 + (i % 3) * .1, a); b.kugel(x, y, (i % 2 ? .16 : -.16), .12 + (i % 3) * .06, '#bff6ff', 'glas', { t: .2, ...S }); } });
    b.funken(0, -.4, 0, { Rate: 8, Lifetime: [1, 2], Speed: [.6, 1.4], SpreadAngle: [24, 24], Size: [[0, .06], [.7, .15], [1, 0]], Color: '#d6fbff', Transparency: .25, Texture: 'schein', flaeche: [3.8, 2.4, .9], weit: 60 }); b.licht(0, 0, 1, '#5fe3ea', 9, 1.1, 0);
  },
  // ── Donnertrommel: Taiko mit Raijins Trommelkranz und Blitzen ──
  trommel(b) {
    b.zyl(0, 0, 0, 4, .34, '#a3201a', 'lack', { achse: 'z' }); b.zyl(0, 0, 0, 3.5, .42, F.lack, 'lack', { achse: 'z' }); b.zyl(0, 0, 0, 3.24, .46, '#f4e3c2', 'stoff', { achse: 'z' });
    for (let i = 0; i < 24; i++) { const [x, y] = pol(1.86, i / 24 * 2 * PI); b.kugel(x, y, 0, .5, F.gold, 'gold', S); }
    beide(b, () => {
      for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; b.block(...pol(1.46, a), .235, .05, .16, .04, F.gold, 'gold', { rz: a * G - 90, ...S }); }
      b.bewegt(0, 0, .25, 0, 'drehen', { achse: 'z', v: 30 }, () => { mitsudomoe(b, 0, 0, 0, 1.24, false, '#1c1517', 'lack', .08); mitsudomoe(b, 0, 0, .05, 1.06, false, F.gold, 'gold', .08); });
      b.kugel(0, 0, .26, .3, '#ffe27a', 'neon', { glut: 1.4, ...S });
    });
    // Kranz aus acht kleinen Trommeln und gezackten Blitzen
    b.bewegt(0, 0, -.05, 0, 'drehen', { achse: 'z', v: -12 }, () => {
      for (let i = 0; i < 8; i++) { const a = i * PI / 4, [x, y] = pol(2.62, a); b.an(x, y, 0, 0, () => { b.zyl(0, 0, 0, .74, .44, '#c4261d', 'lack', { achse: 'z' }); b.zyl(0, 0, 0, .62, .5, '#f4e3c2', 'stoff', { achse: 'z' }); b.zyl(0, 0, 0, .26, .54, F.gold, 'gold', { achse: 'z' }); }, 0, a * G); const e = a + PI / 8, [p, q] = pol(2.5, e), [u, v] = pol(2.5, e + .3); void u; void v; b.an(p, q, 0, 0, () => b.zyl(0, 0, 0, .16, 1.3, F.gold, 'gold', { ...S }), 0, e * G); }
      for (let i = 0; i < 8; i++) { const e = (i + .5) * PI / 4; b.an(0, 0, 0, 0, () => { const f = i % 2 ? '#ffe27a' : '#fff6cf'; b.block(.08, 2.86, 0, .16, .52, .1, f, 'neon', { rz: -24, glut: 1.2, ...S }); b.block(-.02, 3.08, 0, .34, .1, .1, f, 'neon', { rz: 12, glut: 1.2, ...S }); b.keil(-.08, 3.36, 0, .1, .56, .2, f, 'neon', { ry: 90, rz: 0, glut: 1.2, ...S }); }, 0, e * G - 90); }
    });
    b.funken(0, 0, 0, { Rate: 10, Lifetime: [.2, .45], Speed: [2, 5], SpreadAngle: [180, 180], Size: [[0, .3], [1, 0]], Color: [[0, '#ffffff'], [1, '#ffd24a']], Texture: 'strich', flaeche: [5, 5, .3], weit: 60 }); b.licht(0, 0, 1, '#ffb03a', 9, 1.2, 0);
  },
  // ── Die Neunschwänzige: Fuchsmaske, neun wehende Schweife, Fuchsfeuer ──
  fuchs(b) {
    rohling(b, { rand: '#e7c2ff', stufe: '#3a1a66', grund: '#4a2388', perlen: 0, mat: 'metall' });
    for (let i = 0; i < 18; i++) { const [x, y] = pol(1.83, i / 18 * 2 * PI); b.kugel(x, y, 0, i % 3 ? .4 : .46, i % 3 ? '#ffd6ec' : '#c79bff', i % 3 ? 'metall' : 'neon', { glut: .7, ...S }); }
    // Schweife: Fächer hinter der Münze, jeder schwingt in drei Gliedern nach außen
    const glied = [[.3, .8], [.46, .9], [.62, 1], [.72, 1.04], [.68, 1.04], [.54, 1.02], [.36, .98], [.18, .8]], farbe = ['#e9dcff', '#f6efff', '#ffffff', '#ffffff', '#f3e2ff', '#dcb4ff', '#b87cff', '#9648ff'];
    for (let i = 0; i < 9; i++) { const w = (i - 4) * 23.5, c = (i - 4) / 4, ph = i * .7; b.an(0, -.3, -.34 - (i % 2) * .2, 0, () => {
      const teil = (n, z) => { for (let k = n; k < n + z; k++) { const y = (k - n) * .34 + .24; b.oval(c * .02 * (k - n), y, 0, glied[k][0], glied[k][1], glied[k][0] * .74, farbe[k], k > 4 ? 'neon' : 'glatt', { glut: [0, 0, 0, 0, 0, .34, .6, 1][k], rz: -c * 5 * (k - n) }); } };
      b.bewegt(0, 0, 0, 0, 'schwingen', { z0: -w, az: 3.5, ax: 4, v: 1.4, ph }, () => { b.an(0, 1.1, 0, 0, () => { teil(0, 3); b.bewegt(0, 1.02, 0, 0, 'schwingen', { z0: -c * 13, az: 6, ax: 5, v: 1.4, ph: ph - .7 }, () => { teil(3, 2); b.bewegt(0, .68, 0, 0, 'schwingen', { z0: -c * 18, az: 9, ax: 6, v: 1.4, ph: ph - 1.4 }, () => teil(5, 3)); }); }); });
    }); }
    beide(b, () => {
      for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; b.block(...pol(1.36, a), .22, .1, .34, .05, i % 2 ? '#7a45d0' : '#ffb7e2', 'glatt', { rz: a * G - 90, ...S }); }
      b.an(0, -.06, .3, 0, () => { b.oval(0, .06, 0, 1.7, 1.56, .5, '#ffffff', 'lack'); b.oval(0, -.44, .16, .72, .74, .56, '#ffffff', 'lack'); b.oval(0, -.42, .42, .2, .14, .14, '#20141e', 'glatt', S);
        for (const s of [-1, 1]) { b.keil(s * .56, .86, -.02, .24, .84, .54, '#ffffff', 'lack', { ry: s * 90, rz: -s * 4 }); b.keil(s * .55, .8, .1, .1, .54, .34, F.rot, 'glatt', { ry: s * 90, ...S }); b.block(s * .4, .12, .24, .46, .13, .08, '#20141e', 'glatt', { rz: s * 22, ...S }); b.block(s * .4, .125, .27, .3, .07, .08, '#c79bff', 'neon', { rz: s * 22, glut: 1.5, ...S }); b.block(s * .42, .34, .2, .4, .07, .06, F.rot, 'neon', { rz: s * 26, glut: .4, ...S }); for (let k = 0; k < 3; k++) b.block(s * (.56 - k * .02), -.24 - k * .12, .14 + k * .015, .34, .035, .06, F.rot, 'glatt', { rz: -s * (4 + k * 9), ...S }); }
        b.oval(0, .48, .2, .16, .4, .12, F.rot, 'neon', { glut: .4, ...S }); for (const s of [-1, 1]) b.oval(s * .15, .4, .19, .1, .26, .1, F.rot, 'neon', { glut: .4, rz: -s * 24, ...S }); });
      b.kugel(0, -1.16, .3, .36, F.gold, 'gold'); b.block(0, -1.2, .46, .24, .05, .06, F.lack, 'glatt', S);
    });
    b.bewegt(0, 0, 0, 0, 'drehen', { v: 50 }, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094; b.an(cos(a) * 2.5, -.9 + i * .3, sin(a) * 2.5, 0, () => flamme(b, 0, 0, 0, .56, '#a35cff', '#f3dcff')); } });
    b.funken(0, -1, 0, { Rate: 10, Lifetime: [.8, 1.6], Speed: [.8, 1.8], SpreadAngle: [24, 24], Size: [[0, .3], [1, 0]], Color: [[0, '#f0d6ff'], [1, '#7a3cff']], Transparency: [[0, .25], [1, 1]], Texture: 'feuer', flaeche: [4, 1, 1.4], weit: 60 }); b.licht(0, 0, 1, '#b07cff', 9, 1.2, 0);
  },
  // ── Ryūjin: Jadedrache windet sich um die Münze und hält das leuchtende Herz ──
  drache(b) {
    b.zyl(0, 0, 0, 4, .32, F.gold, 'gold', { achse: 'z' }); b.zyl(0, 0, 0, 3.66, .4, '#0d4a38', 'jade', { achse: 'z' }); b.zyl(0, 0, 0, 3, .44, F.gold, 'gold', { achse: 'z' }); b.zyl(0, 0, 0, 2.86, .48, '#0a2f28', 'lack', { achse: 'z' });
    beide(b, () => { for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; b.block(...pol(1.66, a), .21, i % 3 ? .06 : .16, .18, .05, i % 3 ? F.goldH : F.jadeH, i % 3 ? 'gold' : 'neon', { rz: a * G - 90, glut: .7, ...S }); } for (let i = 0; i < 8; i++) { const [x, y] = pol(1.12, i * PI / 4 + .39); b.zyl(x, y, .24, .42, .05, '#145a48', 'jade', { achse: 'z', ...S }); b.zyl(x, y, .26, .24, .05, F.gold, 'gold', { achse: 'z', ...S }); } });
    // das Herz: pulsierende Jadeperle in der Mitte, beidseitig
    b.kugel(0, 0, 0, 1.24, '#7dffd0', 'neon', { glut: 1.1 }); b.bewegt(0, 0, 0, 0, 'drehen', { achse: 'z', v: 40 }, () => { for (let i = 0; i < 6; i++) { const a = i * PI / 3; for (const s of [-1, 1]) b.block(...pol(.78, a), s * .3, .1, .34, .08, F.goldH, 'gold', { rz: a * G - 60, ...S }); } });
    // Körper: Schraube um den Münzrand, vorne und hinten sichtbar
    const n = 50, wk = (t) => (112 - t * 560) / G, wq = (t) => t * PI * 7.2 + .7, K = (t) => { const a = wk(t), q = wq(t), r = 2.04 + cos(q) * .54; return [cos(a) * r, sin(a) * r, sin(q) * .6]; };
    const pkt = Array.from({ length: n + 1 }, (_, i) => K(i / n)), dick = (t) => .6 * (t < .08 ? .86 + t * 1.8 : 1 - max(0, t - .42) * 1.5);
    drachenKoerper(b, pkt, (i) => { const a = wk(i / n), q = wq(i / n); return [cos(a) * cos(q), sin(a) * cos(q), sin(q)]; }, dick);
    // Schweifquaste
    { const p = pkt[n], v = V.norm(V.sub(pkt[n], pkt[n - 2])); for (const [x, l] of [[-.26, .5], [0, .8], [.26, .5]]) straehne(b, p, [p[0] + v[0] * l + v[1] * x, p[1] + v[1] * l - v[0] * x, p[2] + v[2] * l], .16, F.jadeH, 'neon', { glut: .8 }); }
    // Pranken greifen um den Rand
    for (const w of [36, 204, 322]) { const [x, y] = pol(2, w / G); b.oval(x, y, .3, .56, .44, .34, '#1f9a70', 'jade', { rz: w, glut: .22 }); for (let k = -1.5; k <= 1.5; k++) { const [u, v] = pol(1.72, (w + k * 7) / G), [u2, v2] = pol(1.5, (w + k * 8.5) / G); b.stab([x + (u - x) * .3, y + (v - y) * .3, .42], [u, v, .44], .15, '#1f9a70', 'jade', S); b.stab([u, v, .44], [u2, v2, .3], .09, F.goldH, 'gold', S); } }
    // Kopf oben links, blickt nach vorn aus der Münze heraus
    { const h = pkt[0]; b.bewegt(h[0], h[1], h[2] + .1, 0, 'schwingen', { ax: 3, ay: 7, az: 3, v: 1.2 }, () => b.an(-.02, .22, .34, 196, () => drachenKopf(b, .98, {}), -4)); }
    // äußerer Runenring
    b.bewegt(0, 0, -.16, 0, 'drehen', { achse: 'z', v: -10 }, () => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.block(...pol(3.16, a), 0, .4, .4, .1, '#0d4a38', 'jade', { rz: a * G + 45, glut: .3 }); b.block(...pol(3.16, a), 0, .22, .22, .14, F.jadeH, 'neon', { rz: a * G + 45, glut: .9, ...S }); for (let j = 1; j < 6; j++) { const e = a + .13 + j * .088; b.block(...pol(3.16, e), 0, .055, .29, .06, F.goldH, 'gold', { rz: e * G, ...S }); } const g = a + PI / 8; b.block(...pol(3.32, g), 0, .13, .13, .06, F.jadeH, 'neon', { rz: g * G + 45, glut: .7, ...S }); } });
    b.funken(0, 0, 0, { Rate: 14, Lifetime: [1, 2], Speed: [.4, 1.2], SpreadAngle: [180, 180], Size: [[0, .2], [1, 0]], Color: [[0, '#eafff6'], [1, F.jade]], Texture: 'schein', flaeche: [5, 5, 1], wirbel: 2, weit: 60 }); b.funken(0, 0, .4, { Rate: 1.4, Lifetime: [.4, .7], Speed: 0, SpreadAngle: [0, 0], Size: [[0, 0], [.5, 1.4], [1, 0]], Color: '#ffffff', Texture: 'funke', flaeche: [3, 3, .1], weit: 60, RotSpeed: 60 }); b.licht(0, 0, 1.4, F.jade, 11, 1.5, 0);
  },
};

// ── Mutation Drachenseele: Geisterdrache umkreist jede beliebige Münze, dahinter ein Runenkranz ──
export function drachenseele(b, { n = 24, r = 3.05 } = {}) {
  b.ordner('Drachenseele', () => {
    // Runenkranz hinter der Münze
    b.bewegt(0, 0, -.5, 0, 'drehen', { achse: 'z', v: 18 }, () => { for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.block(...pol(2.72, a), 0, i % 3 ? .1 : .36, i % 3 ? .42 : .36, .06, i % 3 ? F.jade : F.goldH, 'neon', { rz: a * G - 90 + (i % 3 ? 0 : 45), glut: i % 3 ? .7 : .5, ...S }); } });
    b.bewegt(0, 0, -.56, 0, 'drehen', { achse: 'z', v: -11 }, () => { for (let i = 0; i < 24; i++) { const a = i * PI / 12; b.block(...pol(3.1, a), 0, .05, .62, .05, i % 2 ? F.jadeH : F.jade, 'neon', { rz: a * G, glut: .6, ...S }); if (i % 6 === 0) b.kugel(...pol(3.1, a), 0, .28, F.goldH, 'gold', S); } });
    // Drache aus Gliedern: jedes läuft auf derselben schrägen Bahn, etwas später. Vorne zieht er unter der Münze durch, hinten über sie hinweg.
    for (let i = 0; i < n; i++) { const t = i / (n - 1), d = .84 * (i === 0 ? 1 : i < 4 ? .84 + i * .05 : 1 - (t - .12) * .86), kopf = i === 0; b.bewegt(0, 0, 0, 0, 'kreis', { rx: r, rz: 2.15, steil: -2.3, h: .12, v: .95, ph: -i * .176 - (i ? .1 : 0), neig: 10, fern: 1 }, () => {
      if (!kopf) { const f = i % 2 ? '#2fd49a' : '#17956a'; b.oval(0, 0, 0, d, d, .78, f, 'jade', { glut: .36 }); b.oval(0, -d * .2, 0, d * .62, d * .7, .74, '#b9ffe2', 'jade', { glut: .3, ...S }); b.keil(0, d * .6, .06, .09, d * .62, d * .66, F.goldH, 'gold', { ry: 180, ...S }); if (i === 5 || i === 13) for (const s of [-1, 1]) { b.stab([s * d * .4, -.1, 0], [s * d * 1.15, -.42, -.24], .2, '#17956a', 'jade', S); b.stab([s * d * 1.15, -.42, -.24], [s * d * 1.2, -.62, -.62], .15, '#2fd49a', 'jade', S); for (const q of [-1, 0, 1]) b.stab([s * d * 1.2, -.62, -.62], [s * d * 1.2 + q * .14, -.72, -.88], .07, F.goldH, 'gold', S); } if (i === n - 1) for (const s of [-1, 0, 1]) b.stab([0, 0, .1], [s * .3, .16, .86], .12, F.jadeH, 'neon', { glut: .9, ...S }); }
      else drachenKopf(b, .98, { glut: .42, leucht: .3 });
    }); }
    for (let i = 0; i < 4; i++) b.bewegt(0, 0, 0, 0, 'kreis', { rx: 2.6, rz: 2.4, h: .5, v: -.6, ph: i * 1.57, fern: 1 }, () => { b.block(0, -1.5 + i * .3, 0, .22, .22, .22, F.jadeH, 'neon', { glut: 1.1, rx: 45, rz: 45, ...S }); });
    b.funken(0, -1.9, 0, { Rate: 16, Lifetime: [.7, 1.3], Speed: [1.6, 3], SpreadAngle: [14, 14], Size: [[0, .8], [1, 0]], Color: [[0, '#d8fff0'], [.4, F.jade], [1, '#0d6a4a']], Transparency: [[0, .35], [1, 1]], Texture: 'feuer', flaeche: [3.6, .3, 1], RotSpeed: [-40, 40], weit: 70 });
    b.funken(0, 0, 0, { Rate: 7, Lifetime: [.5, 1], Speed: [.3, .9], SpreadAngle: [180, 180], Size: [[0, 0], [.4, .5], [1, 0]], Color: [[0, '#ffffff'], [1, '#ffd27a']], Texture: 'funke', flaeche: [5, 5, 2], weit: 70 }); b.licht(0, 0, 1, F.jade, 12, 1.6, 0);
  });
}
const merk = new Map();
// Bauplan einer Münze; mutation: 'drachenseele' legt den Drachen darum
export function muenzPlan(id, mutation = null) {
  const k = id + '|' + (mutation || ''); if (merk.has(k)) return merk.get(k);
  const b = new Bauplan('Muenze_' + id, 77 + id.length); b.mit({ koll: false, fein: true }, () => { (BAU[id] || SPIELBAU[id] || SPIELBAU.stern)(b); if (mutation) drachenseele(b); }); merk.set(k, b); return b;
}
// Einfache Beispielmünzen aus dem normalen Spiel (nur Vorschau): zeigen, wie die Mutation auf anderen Münzen aussieht
const einfach = (rand, grund, fn) => (b) => { rohling(b, { rand, stufe: mische(rand, '#000000', .4), grund, perlen: 24 }); beide(b, () => fn(b)); b.licht(0, 0, 1, rand, 7, .6, 0); };
export const SPIELBAU = {
  stern: einfach('#e8b64a', '#c98a2a', (b) => { for (let i = 0; i < 5; i++) { const a = (90 + i * 72) / G; b.an(0, 0, .22, 0, () => { b.dreieck([0, 0, .1], [cos(a - .628) * .56, sin(a - .628) * .56, 0], [cos(a) * 1.3, sin(a) * 1.3, 0], .08, '#ffe08a', 'gold'); b.dreieck([0, 0, .1], [cos(a) * 1.3, sin(a) * 1.3, 0], [cos(a + .628) * .56, sin(a + .628) * .56, 0], .08, '#ffd05a', 'gold'); }); } }),
  krone: einfach('#e8b64a', '#6a2a8a', (b) => { b.block(0, -.5, .26, 1.7, .4, .14, F.gold, 'gold'); for (let i = 0; i < 5; i++) { const x = (i - 2) * .4, h = i % 2 ? .7 : 1.05; b.block(x, -.3 + h / 2, .26, .2, h, .12, F.goldH, 'gold'); b.kugel(x, -.22 + h, .28, .26, ['#ff5a6a', '#5ad0ff', '#7dffb0', '#5ad0ff', '#ff5a6a'][i], 'neon', { glut: .6, ...S }); } }),
  eis: einfach('#cfeeff', '#4a9ad8', (b) => { for (let i = 0; i < 6; i++) b.an(0, 0, .24, 0, () => { b.block(0, .66, 0, .13, 1.2, .1, '#f4fdff', 'glatt', S); for (const s of [-1, 1]) for (const y of [.62, .92]) b.block(s * .14, y + .08, 0, .09, .36, .1, '#f4fdff', 'glatt', { rz: -s * 48, ...S }); }, 0, i * 60); b.zyl(0, 0, .26, .4, .1, '#bfe9ff', 'neon', { achse: 'z', glut: .6, ...S }); }),
};
export { min };
