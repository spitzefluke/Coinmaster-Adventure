// Berg der heißen Quellen: Terrassen mit dampfenden Becken, Badehaus, Ahorn, Wasserfälle, Geysire und oben der Blick über das ganze Dorf
import { mische } from '../bau.js';
import { F, torii, steinLaterne, andon, baum, kiefer, fels, busch, bank, pendelLaterne, papierZick, zaun, noren, fass, kette } from './bausteine.js';
import { haus } from './haeuser.js';
import { insel, terrasse, nadel, weg, steg, stufen, dampf, nebel, richtung } from './neuland.js';
import { hueter } from './hueter.js';
import { GEYSIRE } from '../daten.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, hypot, abs, round } = Math, S = { schatten: false };
export const BERG = [[225, 265, 118], [176, 204, 50], [290, 330, 70]];
const T1 = [[232, 268, 90]], T2 = [[240, 278, 64]], T3 = [[246, 286, 42]], T4 = [[250, 290, 22]];
const HERBST = ['#e0532a', '#f07a2e', '#c9361f', '#f2a23a'];

export function berg(b) {
  b.ordner('Quellenberg', () => {
    b.ordner('Gelände', () => {
      insel(b, BERG, { gras: '#8a9a55', offen: [[160, 174, 14]] });
      terrasse(b, T1, 0, 14, { gras: '#93a058', offen: [[179, 198, 13], [274, 190, 13]] }); terrasse(b, T2, 14, 30, { gras: '#a3a262', offen: [[271, 224, 12], [201, 227, 9]] }); terrasse(b, T3, 30, 48, { gras: '#b9b288', offen: [[206, 290, 12], [240, 246, 7]] }); terrasse(b, T4, 48, 60, { gras: '#eef3fb', offen: [[250, 270, 10]] });
      weg(b, [[158, 176], [164, 178]], 7); weg(b, [[180, 200], [206, 208], [240, 209], [270, 197], [281, 206]], 5, 14, '#a8946e'); weg(b, [[180, 200], [170, 222], [164, 262], [170, 300]], 4.4, 14, '#a8946e'); weg(b, [[271, 224], [244, 240], [212, 262], [184, 290]], 4.4, 30, '#a8946e'); weg(b, [[208, 290], [222, 262], [250, 254]], 4, 48, '#b7aa94');
      // Felsnadeln und Schneegipfel im Rücken
      nadel(b, 282, 44, 322, 15, 62); nadel(b, 262, 40, 336, 11, 40); nadel(b, 304, 24, 306, 12, 52); nadel(b, 318, 8, 326, 12, 44); nadel(b, 290, 6, 350, 13, 42); nadel(b, 330, -2, 300, 9, 30);
      b.deko(() => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 6 + (i % 5) * 3; b.oval(250 + cos(a) * r, 60, 290 + sin(a) * r, 5 + i % 3, 1, 4 + i % 4, '#ffffff', 'schnee', S); } });
    });
    b.ordner('Aufstieg', () => {
      steg(b, [147, 0, 143], [160, 0, 172], { w: 8, bogen: 4 });
      stufen(b, [164, 0, 178], [178.4, 14, 197], 9); stufen(b, [284, 14, 201.6], [272.6, 30, 221.4], 7); stufen(b, [181, 30, 292], [203, 48, 290], 7); stufen(b, [250, 48, 251], [250, 60, 269], 7);
      steg(b, [314, 0, 141], [275, 14, 189], { w: 6, bogen: -2.4, stil: 'seil' }); b.an(160, 0, 174, richtung([160, 174], [178, 198]), () => torii(b, { w: 13, h: 12, d: 1.3, tafel: '湯', seil: true }));
    });
    b.ordner('Becken', () => { becken(b, 158, 14, 286, 11); becken(b, 186, 14, 216, 7.6); becken(b, 212, 30, 243, 9.6); becken(b, 250, 30, 226, 9.6); becken(b, 265, 48, 264, 7.4); becken(b, 216, 48, 306, 7);
      b.wasser.push({ art: 'fall', x: 200.4, z: 226.6, y1: 30.4, y0: 14.6, b: 6, ry: richtung([240, 278], [201, 227]), vor: 3 }, { art: 'fall', x: 236, z: 245, y1: 48.4, y0: 30.6, b: 5, ry: richtung([246, 286], [236, 245]), vor: 2.4 }); });
    badehaus(b); gipfel(b); geysire(b);
    b.ordner('Pflanzen', () => {
      for (const [x, y, z, s] of [[166, 0, 212, 1], [140, 0, 206, 1.2], [152, 0, 190, .8], [146, 14, 262, 1.1], [172, 14, 310, 1.3], [196, 14, 336, 1.1], [290, 14, 216, 1], [308, 14, 262, 1.1], [198, 14, 206, .9], [232, 30, 236, 1.1], [186, 30, 268, 1], [286, 30, 240, 1.1], [224, 48, 274, .9], [240, 48, 322, 1], [262, 60, 286, .7]]) b.an(x, y, z, 0, () => baum(b, { s, farben: HERBST, dichte: .75, stamm: '#3f2c28' }));
      for (const [x, y, z, s] of [[148, 14, 236, 1.2], [152, 14, 312, 1], [224, 14, 346, 1.3], [320, 14, 268, 1.1], [300, 30, 284, 1], [190, 30, 300, 1.1], [214, 30, 326, 1.2], [276, 48, 286, 1], [236, 60, 300, 1], [130, 0, 250, 1.4], [126, 0, 290, 1.2], [150, 0, 340, 1.3], [200, 0, 366, 1.4], [244, 0, 374, 1.2], [300, 0, 186, 1.2], [340, 0, 250, 1.3]]) b.an(x, y, z, 0, () => kiefer(b, { s: s * 1.25, h: 10 }));
      for (let i = 0; i < 60; i++) { const a = i * 2.4 + .3, [k, y] = [[T1[0], 14], [T2[0], 30], [T3[0], 48]][i % 3], r = k[2] - 6 - b.zufall() * 8, x = k[0] + cos(a) * r, z = k[1] + sin(a) * r; if ([[179, 198], [274, 190], [158, 286], [186, 216], [212, 243], [250, 226], [265, 264], [216, 306], [222, 192], [271, 223], [206, 290], [250, 251], [180, 292], [284, 202]].some(([p, q]) => hypot(x - p, z - q) < 14) || GEYSIRE.some((g) => hypot(x - g[0], z - g[1]) < 9 || hypot(x - g[2], z - g[3]) < 8)) continue; if (i % 2) busch(b, x, y, z, 2 + b.zufall() * 2, ['#c9552a', '#8f8a3e', '#b8762f']); else fels(b, x, y, z, 1.6 + b.zufall() * 2.6, { farbe: '#827d8a' }); }
    });
    b.ordner('Dunst', () => { for (const [x, y, z, w] of [[180, 1, 236, 90], [230, 15, 214, 80], [168, 15, 280, 50], [220, 31, 240, 60], [240, 49, 280, 50]]) nebel(b, x, y, z, w, w * .7, { rate: 3, d: 13, farbe: '#fff0e6', dicht: .86 }); });
  });
}
// Heißes Becken: Steinrand, helles Wasser, Dampf, Laterne
function becken(b, x, y, z, r) {
  b.an(x, y, z, 0, () => {
    b.zyl(0, .12, 0, r * 2 + 3, .5, '#8f8578', 'fels', { boden: true }); b.zyl(0, .3, 0, r * 2 - 1, .5, '#3fa7a6', 'fels'); const n = round(r * 2.5); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; b.block(cos(a) * r, .66, sin(a) * r, 2 * PI * r / n * 1.12, 1.3 + b.zufall() * .7, 1.7 + b.zufall(), ['#6e6975', '#857f8c', '#77727e'][i % 3], 'fels', { ry: 90 - a * G + b.zufall() * 14 }); }
    b.an(cos(2.4) * (r + 1.8), 0, sin(2.4) * (r + 1.8), 0, () => steinLaterne(b, { s: .95, glut: '#ffd9a0' })); b.deko(() => { b.zyl(cos(.6) * (r + 2), .9, sin(.6) * (r + 2), 1.6, 1.4, F.holzH, 'bretter'); b.stab([cos(.6) * (r + 2) - .8, 1.6, sin(.6) * (r + 2)], [cos(.6) * (r + 2) + 1, 2, sin(.6) * (r + 2)], .16, F.holzD, 'holz'); for (let i = 0; i < 3; i++) b.block(cos(1.2) * (r + 2.2), .7 + i * .26, sin(1.2) * (r + 2.2), 1.5, .24, 1, ['#fff4df', '#f0a08a', '#8fc0c8'][i], 'stoff', S); });
    b.wasser.push({ art: 'teich', x, y: y + 1.06, z, rx: r - .7, rz: r - .7, tiefe: .5 }); dampf(b, 0, 1.4, 0, r); b.licht(0, 2.4, 0, '#8ff0ff', r * 2, .7, 0);
  });
}
function badehaus(b) {
  b.ordner('Badehaus', () => b.an(222, 14, 192, 0, () => {
    haus(b, { w: 26, t: 14, h: 9, stock: 2, dach: '#6a3a2c', stoff: '#b8412f', kanji: ' 湯', gruppe: 0, laterne: F.papierR }); b.deko(() => { b.zyl(9, 21, -3, 2.4, 9, '#77727e', 'mauer'); b.zyl(9, 25.6, -3, 3, .6, '#5a5560', 'fels'); }); b.funken(9, 26.4, -3, { Rate: 7, Lifetime: [3, 6], Speed: [2, 4], SpreadAngle: [9, 9], Size: [[0, 2], [1, 7]], Color: '#ffffff', Transparency: [[0, .6], [1, 1]], LightEmission: .2, Texture: 'rauch', RotSpeed: [-20, 20], flaeche: [1, .2, 1], weit: 260 });
    hueter(b, 'haruko', 5.4, 0, 13.4, 10, 7); b.an(-9, 0, 13, 0, () => bank(b, 6)); fass(b, 11.6, 0, 11, { kanji: '湯' }); fass(b, 13.4, 0, 12.4, { kanji: '湯', d: 1.7 }); kette(b, [-14, 9, 12], [14, 9, 12], { n: 7, farben: [F.papierR, F.papier] }); for (const s of [-1, 1]) b.stab([s * 14, 0, 12], [s * 14, 9.4, 12], .5, F.holzD, 'holz'); b.punkt('reise:berg', -2, .3, 21, 0);
  }));
}
function gipfel(b) {
  b.ordner('Gipfel', () => b.an(250, 60, 290, 0, () => {
    b.an(-10, 0, -10, -135, () => { b.block(0, .1, 0, 15, .5, 11, F.holzH, 'bretter', { boden: true }); b.an(0, .3, 1, 0, () => torii(b, { w: 11, h: 12.6, d: 1.2, tafel: '絶景', seil: true })); for (const s of [-1, 1]) { b.an(s * 7, .3, 4, 0, () => andon(b, { h: 3, farbe: F.papierR })); } b.deko(() => { b.block(0, 1.9, 5.3, 15, .24, .24, F.zinnober, 'lack'); for (let i = 0; i < 6; i++) b.block(-7.2 + i * 2.88, 1, 5.3, .26, 2.2, .26, F.zinnober, 'lack'); }); b.block(0, 1.6, 5.3, 15, 3, .3, F.zinnober, 'glatt', { t: 1, ...S, name: 'Wand' }); b.punkt('gipfel', 0, .5, 1, 0); });
    b.an(-1, 0, 8, 180, () => { b.block(0, .6, 0, 8, 1.2, 6, '#77727e', 'mauer'); for (const [x, z] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) b.block(x, 3.4, z, .5, 5, .5, F.zinnober, 'lack'); b.deko(() => { b.block(0, 6.2, 0, 9, .5, 7, F.zinnoberD, 'lack'); for (const s of [-1, 1]) b.keil(0, 7.4, s * 2.2, 10, 2, 4.4, F.dach || '#3b4a63', 'ziegel', { ry: s > 0 ? 180 : 0 }); b.oval(0, 8.2, 0, 9, 1, 5, '#ffffff', 'schnee'); b.zyl(0, 4, 0, 2.6, 2.8, '#8a6a3a', 'metall'); b.zyl(0, 2.7, 0, 2.9, .3, '#a5834a', 'metall'); }); });
  }));
}
// Geysir mit Kalkrand und daneben eine Felssäule für die Dampflilie
function geysire(b) {
  b.ordner('Geysire', () => GEYSIRE.forEach(([x, z, px, pz, y], i) => {
    b.an(x, y, z, 0, () => { b.zyl(0, .1, 0, 8.4, .5, '#e8d6b8', 'fels', { boden: true }); b.zyl(0, .16, 0, 6.2, .5, '#ffb36a', 'fels', { boden: true }); b.zyl(0, .22, 0, 4.4, .5, '#8ff0ff', 'neon', { boden: true, licht: 0, glut: .5 }); for (let k = 0; k < 9; k++) { const a = k * .7; b.oval(cos(a) * 3.9, .3, sin(a) * 3.9, 1.7, 1 + b.zufall() * .5, 1.3, k % 2 ? '#f4e6cc' : '#dcc8a4', 'fels', { koll: false, ry: -a * G }); } dampf(b, 0, .8, 0, 2.6, 9); b.punkt(`geysir:${i + 1}`, 0, .5, 0); });
    b.an(px, y, pz, 0, () => { const f = ['#77727e', '#827d8a', '#6e6975'][i % 3]; b.zyl(0, 8, 0, 5.6, 16.4, f, 'fels'); b.zyl(0, 16.4, 0, 7, .8, mische(f, '#ffffff', .1), 'fels', { boden: true }); b.zyl(0, 16.84, 0, 6.4, .14, '#93a058', 'gras', { boden: true }); b.deko(() => { for (let k = 0; k < 7; k++) { const a = k * .9 + i, h = 5 + b.zufall() * 9; b.block(cos(a) * 2.4, h / 2 - .4, sin(a) * 2.4, 2.4, h, 1.8, k % 2 ? f : mische(f, '#000000', .12), 'fels', { ry: 90 - a * G + 12, rz: b.zufall() * 8 - 4 }); } for (let k = 0; k < 3; k++) { const a = k * 2.1 + i; b.oval(cos(a) * 3, 16.2, sin(a) * 3, 1.6, 1, 1.6, '#6f8f47', 'laub', S); } }); });
  }));
}
export { pendelLaterne, papierZick, zaun, noren, abs, T1 };
