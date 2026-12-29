// Stadthäuser (Machiya), Teehaus, Schmiedehof, Wachturm, Pavillon
import { mische } from '../bau.js';
import { F, sattelDach, walmDach, noren, schild, andon, pendelLaterne, fass, kiste, steinLaterne, wahl } from './bausteine.js';

// Papierfenster mit Gitter, Fläche zeigt nach +Z
export function shoji(b, x, y, z, w, h, { sp = 3, zl = 2, gruppe = 1, farbe = '#ffdf9e', rahmen = F.holzD, glut = .62 } = {}) {
  const S = { schatten: false };
  b.block(x, y, z, w, h, .16, farbe, 'papier', { licht: gruppe, glut, ...S });
  for (const s of [-1, 1]) { b.block(x + s * w / 2, y, z + .06, .22, h + .22, .26, rahmen, 'holz'); b.block(x, y + s * h / 2, z + .06, w + .22, .22, .26, rahmen, 'holz'); }
  for (let i = 1; i < sp; i++) b.block(x - w / 2 + i * w / sp, y, z + .1, .09, h, .1, rahmen, 'holz', S);
  for (let i = 1; i < zl; i++) b.block(x, y - h / 2 + i * h / zl, z + .1, w, .09, .1, rahmen, 'holz', S);
}
// Haus mit Front nach +Z. stock 1 oder 2
export function haus(b, { w = 14, t = 11, h = 8, stock = 1, dach = F.dach, putz = F.putz, balken = F.holzD, gruppe = 1, stoff = '#2f4b7c', kanji = '', veranda = true, seite = true, geländer = true, laterne = F.papier } = {}) {
  const S = { schatten: false }, z = t / 2, y0 = 1;
  b.block(0, .5, 0, w + 1.2, 1, t + 1.2, F.steinD, 'mauer');
  b.block(0, y0 + h / 2, 0, w, h, t, putz, 'putz');
  b.deko(() => {
    const n = Math.max(2, Math.round(w / 4.4)), m = Math.max(1, Math.round(t / 5));
    for (const s of [1, -1]) for (let i = 0; i <= n; i++) b.block(-w / 2 + i * w / n, y0 + h / 2, s * z, .5, h, .4, balken, 'holz', S);
    for (const s of [1, -1]) for (let i = 1; i < m; i++) b.block(s * w / 2, y0 + h / 2, -z + i * t / m, .4, h, .5, balken, 'holz', S);
    for (const y of [.25, h * .52, h - .25]) { for (const s of [1, -1]) { b.block(0, y0 + y, s * z, w + .5, .42, .46, balken, 'holz', S); b.block(s * w / 2, y0 + y, 0, .46, .42, t + .4, balken, 'holz', S); } }
    // Holzverkleidung unten
    for (const s of [1, -1]) b.block(s * (w / 2 + .06), y0 + h * .26, 0, .12, h * .46, t - .3, F.holz, 'bretter', S);
    // Tür mit Stofftüchern, Fenster links und rechts
    const e = w / n, mitte = n % 2 ? 0 : -e / 2;
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * e; if (Math.abs(x - mitte) < .1) { for (const s of [-1, 1]) shoji(b, x + s * e * .225, y0 + 3.05, z + .08, e * .43, 5.6, { sp: 2, zl: 4, gruppe }); } else { shoji(b, x, y0 + h * .27, z + .06, e * .76, h * .3, { sp: 3, zl: 2, gruppe, glut: .5 }); shoji(b, x, y0 + h * .73, z + .06, e * .76, h * .24, { sp: 4, zl: 1, gruppe }); } }
    noren(b, mitte, y0 + h * .86 - .5, z + 1.0, e * 1.05, 2.5, 3, stoff, kanji.padStart(2, ' ').slice(0, 3), { saum: F.weiss, ph: b.zufall() * 6 });
    if (seite) for (const s of [1, -1]) b.an(s * (w / 2 + .02), 0, 0, s * 90, () => { shoji(b, t * .2, y0 + h * .74, .06, t * .26, h * .26, { sp: 3, zl: 2, gruppe }); shoji(b, -t * .22, y0 + h * .74, .06, t * .26, h * .26, { sp: 3, zl: 2, gruppe }); });
    if (laterne) pendelLaterne(b, w * .36, y0 + h - .2, z + 1.35, 1.35, laterne, gruppe, { weite: 13 });
  });
  if (veranda) { b.block(0, 1.1, z + 1.25, w * .96, .3, 2.3, F.holzH, 'bretter'); b.block(mitteT(w), .45, z + 3, 3.4, .5, 1.3, F.stein, 'fels'); }
  let oben = y0 + h;
  if (stock > 1) {
    // Vordach zwischen den Stockwerken, zweites Stockwerk mit Balkon
    const h2 = h * .74, w2 = w - 2, t2 = t - 2.4; b.an(0, oben - .1, 0, 0, () => walmDach(b, { bx: w / 2 + 1.7, bz: z + 1.9, tx: w2 / 2, tz: t2 / 2, h: 1.7, hub: .5, n: 1, farbe: dach, saum: balken, schmuck: null, koll: true }));
    oben += 1.2; b.block(0, oben + h2 / 2, 0, w2, h2, t2, putz, 'putz');
    b.deko(() => { for (const s of [1, -1]) { for (let i = 0; i <= 3; i++) b.block(-w2 / 2 + i * w2 / 3, oben + h2 / 2, s * t2 / 2, .45, h2, .36, balken, 'holz', S); b.block(0, oben + h2 - .2, s * t2 / 2, w2 + .4, .4, .42, balken, 'holz', S); b.block(s * w2 / 2, oben + h2 - .2, 0, .42, .4, t2 + .3, balken, 'holz', S); }
      for (let i = 0; i < 3; i++) shoji(b, -w2 / 2 + (i + .5) * w2 / 3, oben + h2 * .52, t2 / 2 + .06, w2 / 3 * .74, h2 * .56, { sp: 3, zl: 3, gruppe });
      if (geländer) { const zz = t2 / 2 + 1.0; b.block(0, oben + .5, zz, w2 + .8, .16, .2, F.zinnoberD, 'lack'); b.block(0, oben + 1.5, zz, w2 + .8, .18, .24, F.zinnoberD, 'lack'); for (let i = 0; i <= 6; i++) b.block(-w2 / 2 - .3 + i * (w2 + .6) / 6, oben + .9, zz, .18, 1.5, .18, F.zinnoberD, 'lack', S); } });
    oben += h2; b.an(0, oben, 0, 0, () => sattelDach(b, { l: w2 + 2.8, t: t2 + 4, h: 4, farbe: dach, giebel: putz, wand: 1.4 }));
    return oben;
  }
  b.an(0, oben, 0, 0, () => sattelDach(b, { l: w + 2.6, t: t + 4.4, h: 4.4, farbe: dach, giebel: putz, wand: 1.3 }));
  return oben;
}
const mitteT = (w) => { const n = Math.max(2, Math.round(w / 4.4)); return n % 2 ? 0 : -w / n / 2; };

// Feuerwachturm mit Glocke
export function wachturm(b, { h = 24, gruppe = 2 } = {}) {
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.stab([x * 3.4, 0, z * 3.4], [x * 1.9, h, z * 1.9], .62, F.holzD, 'holz', { eckig: true });
  b.deko(() => { for (let i = 0; i < 4; i++) { const y0 = i * h / 4, y1 = (i + 1) * h / 4, r = (y) => 3.4 - 1.5 * y / h; for (let q = 0; q < 4; q++) b.an(0, 0, 0, q * 90, () => { b.block(0, y1, r(y1), r(y1) * 2, .34, .34, F.holz, 'holz'); b.stab([-r(y0), y0, r(y0)], [r(y1), y1, r(y1)], .26, F.holz, 'holz', { eckig: true }); }); } });
  b.block(0, h + .2, 0, 6.4, .4, 6.4, F.holzH, 'bretter'); b.deko(() => { for (let q = 0; q < 4; q++) b.an(0, h, 0, q * 90, () => { b.block(0, 1.7, 3, 6.2, .24, .24, F.zinnoberD, 'lack'); b.block(0, 1, 3, 6.2, .16, .16, F.zinnoberD, 'lack'); b.block(3, 2.6, 3, .4, 5, .4, F.zinnoberD, 'lack'); });
    b.an(0, h + 5, 0, 0, () => walmDach(b, { bx: 4.6, bz: 4.6, tx: .4, tz: .4, h: 3, hub: 1, n: 2, farbe: F.dach })); b.bewegt(0, h + 4.9, 0, 0, 'schwingen', { ax: 3, az: 2, v: 1.1 }, () => { b.zyl(0, -1.2, 0, 1.6, 1.6, '#8a6a3a', 'metall'); b.zyl(0, -.3, 0, 1.1, .5, '#8a6a3a', 'metall'); b.zyl(0, -2, 0, 1.75, .2, '#a5834a', 'metall'); });
    for (const x of [-1, 1]) pendelLaterne(b, x * 3.6, h + 4.7, 3.6, 1.3, F.papierR, gruppe); });
}
// Teehaus mit offener Terrasse
export function teehaus(b, { gruppe = 2 } = {}) {
  haus(b, { w: 18, t: 11, h: 7.6, dach: '#4a3d36', stoff: '#3f7a4c', kanji: ' 茶', gruppe, veranda: false });
  b.block(0, .55, 11, 20, .7, 11, F.holzH, 'bretter'); b.block(0, .2, 17.2, 6, .4, 1.6, F.stein, 'fels');
  b.deko(() => { for (const x of [-9.4, 9.4]) for (const z of [6.6, 16]) b.block(x, 4, z, .44, 7, .44, F.holzD, 'holz'); for (const z of [6.6, 16]) b.block(0, 7.3, z, 19.6, .34, .34, F.holzD, 'holz'); for (let i = 0; i < 11; i++) b.block(-9 + i * 1.8, 7.6, 11.3, .2, .24, 10.6, F.holzH, 'holz', { schatten: i % 2 === 0 }); for (let i = 0; i < 9; i++) b.oval(-8 + i * 2 + b.zufall(), 7.7 - b.zufall() * .5, 8 + b.zufall() * 8, 2.4, 1, 2, ['#b59be8', '#cbb4f2', '#9f83dd'][i % 3], 'laub'); });
  b.deko(() => { for (let i = 0; i < 14; i++) { const x = -8.6 + b.zufall() * 17.2, z = 7 + b.zufall() * 8.6; for (let j = 0; j < 3; j++) b.kugel(x, 7.1 - j * .5, z, .6 - j * .14, ['#b59be8', '#cbb4f2', '#e0d0ff'][j], 'laub', { schatten: false }); } });
}
export { sattelDach, walmDach, schild, andon, fass, kiste, steinLaterne, wahl, mische };
