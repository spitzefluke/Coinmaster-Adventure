// Burg des Shoguns: Insel im Osten mit Mauern, Torhaus, Innenhof, Kampfplatz, Thronhalle und einem Bergfried zum Hinaufklettern
import { mische } from '../bau.js';
import { F, sattelDach, walmDach, pendelLaterne, kette, steinLaterne, baum, kiefer, fels, busch, grasbueschel, fass, kiste, taiko, mitsudomoe, komainu, papierZick, zaun } from './bausteine.js';
import { shoji, wachturm } from './haeuser.js';
import { katana } from './figuren.js';
import { insel, weg, steg, stufen, drin } from './neuland.js';
import { hueter } from './hueter.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, hypot, abs, round } = Math, S = { schatten: false };
export const BURG = [[325, -5, 116], [226, 0, 40], [318, 104, 42], [400, -40, 60], [380, 60, 50]];
const X0 = 325, Z0 = -5, DACH = '#34405a', WAND = '#f4efe4', BALK = '#3a2a24', FAHNE = '#8a1f2a';
export const KAMPF = [-24, 3, 21]; // Mitte des Kampfplatzes (in Burgkoordinaten) und Radius

export function burg(b) {
  b.ordner('Burg', () => {
    b.ordner('Boden', () => { insel(b, BURG, { gras: '#7aa354', offen: [[186, 2, 14], [314, 146, 14]] }); weg(b, [[186, 2], [222, 0], [244, 0]], 9, 0, '#b3a58c'); weg(b, [[232, 0], [236, 60], [262, 84], [312, 96], [316, 142]], 6, 0, '#b3a58c'); });
    b.ordner('Burgbrücke', () => steg(b, [155.5, 0, 2], [188, 0, 2], { w: 11, bogen: 4 }));
    b.an(X0, 0, Z0, 0, () => { mauern(b); tor(b); hof(b); kampfplatz(b); bergfried(b); thronhalle(b); gaerten(b); });
    draussen(b);
  });
}
// Mauerstück entlang X (Länge l), Mitte bei 0
function mauerstueck(b, l) {
  b.block(0, 2.4, 0, l, 4.8, 5, '#7d7a80', 'mauer'); for (const s of [-1, 1]) b.keil(0, 2, s * 3.1, l, 4.4, 1.4, '#75727a', 'mauer', { ry: s > 0 ? 180 : 0, koll: false });
  b.block(0, 8, 0, l, 6.6, 2.6, WAND, 'putz'); b.deko(() => { for (const y of [5.1, 10.9]) b.block(0, y, 0, l, .5, 2.9, BALK, 'holz', S); const n = round(l / 7); for (let i = 0; i < n; i++) { const x = -l / 2 + (i + .5) * l / n; for (const s of [-1, 1]) if (i % 2) b.block(x, 8, s * 1.32, .8, 1.5, .1, '#2a2428', 'glatt', S); else b.zyl(x, 8, s * 1.32, 1, .1, '#2a2428', 'glatt', { achse: 'z', ...S }); } });
  b.an(0, 11.2, 0, 0, () => sattelDach(b, { l, t: 6, h: 2.4, farbe: DACH, rippen: 4.6, giebel: null, dick: .4 }));
}
function mauern(b) {
  b.ordner('Mauern', () => {
    for (const [x, z, l, r] of [[0, -66, 142, 0], [0, 66, 54, 0], [-52, 66, 38, 0], [52, 66, 38, 0], [78, 0, 118, 90], [-78, -38, 42, 90], [-78, 38, 42, 90]]) { if (z === 66) continue; b.an(x, 0, z, r, () => mauerstueck(b, l)); }
    b.an(-41, 0, 66, 0, () => mauerstueck(b, 60)); b.an(41, 0, 66, 0, () => mauerstueck(b, 60)); // Südtor frei
    b.an(0, 0, 66, 0, () => { for (const s of [-1, 1]) b.block(s * 8.8, 6, 0, 3, 12, 6, WAND, 'putz'); b.block(0, 12.4, 0, 21, 1.2, 6.4, BALK, 'holz'); b.an(0, 13, 0, 0, () => sattelDach(b, { l: 24, t: 11, h: 4.4, farbe: DACH, rippen: 3 })); for (const s of [-1, 1]) pendelLaterne(b, s * 5, 11.7, 4, 1.7, F.papierR, 0, { weite: 16 }); });
    for (const [x, z] of [[-78, -66], [78, -66], [-78, 66], [78, 66]]) b.an(x, 0, z, 0, () => eckturm(b));
  });
}
function eckturm(b) {
  for (let i = 0; i < 3; i++) b.block(0, 1.6 + i * 2.6, 0, 17 - i * 1.1, 3.2, 17 - i * 1.1, i % 2 ? '#7d7a80' : '#716e76', 'mauer');
  let y = 8.4; for (const [w, h, u] of [[12, 7, 9.4], [8.6, 5.6, 7.2]]) {
    b.block(0, y + h / 2, 0, w, h, w, WAND, 'putz'); b.deko(() => { for (let q = 0; q < 4; q++) b.an(0, y, 0, q * 90, () => { for (const e of [.3, h - .3]) b.block(0, e, w / 2, w + .4, .5, .4, BALK, 'holz', S); for (const s of [-1, 1]) { b.block(s * w / 2, h / 2, w / 2, .6, h, .6, BALK, 'holz', S); } shoji(b, 0, h * .55, w / 2 + .06, w * .42, h * .36, { sp: 5, zl: 1, gruppe: 0 }); }); });
    y += h; b.an(0, y, 0, 0, () => walmDach(b, { bx: u, bz: u, tx: w * .28, tz: w * .28, h: 3, hub: 1.3, n: 2, farbe: DACH, saum: BALK, rippen: 3 })); y += 1.6;
  }
}
function tor(b) {
  b.ordner('Haupttor', () => b.an(-78, 0, 0, -90, () => { // +Z zeigt nach draußen (Westen)
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) b.block(s * 12.6, 1.8 + i * 3, 0, 9.4 - i * .8, 3.6, 13 - i * .8, i % 2 ? '#7d7a80' : '#716e76', 'mauer'); b.block(s * 6.6, 5, 3.6, 1.8, 10, 1.8, BALK, 'holz'); b.block(s * 6.6, 5, -3.6, 1.8, 10, 1.8, BALK, 'holz'); b.an(s * 6, 0, 3.4, s * -74, () => { b.block(s * -2.9, 4.8, 0, 5.8, 9.2, .5, '#5a2a20', 'bretter'); b.deko(() => { for (const y of [1.6, 4.8, 8]) b.block(s * -2.9, y, 0, 5.9, .6, .7, '#2a2428', 'metall', S); for (let i = 0; i < 9; i++) b.kugel(s * (-1.2 - (i % 3) * 1.7), 1.6 + Math.floor(i / 3) * 3.2, .4, .42, F.gold, 'gold', S); }); }); }
    b.block(0, 10.6, 0, 34, 1.4, 12, BALK, 'holz'); b.block(0, 14.6, 0, 30, 7, 9.4, WAND, 'putz');
    b.deko(() => { for (const s of [-1, 1]) { b.block(0, 11.8, s * 4.8, 30.6, .5, .4, BALK, 'holz', S); b.block(0, 17.9, s * 4.8, 30.6, .5, .4, BALK, 'holz', S); for (let i = 0; i <= 6; i++) b.block(-15 + i * 5, 14.6, s * 4.8, .6, 7, .4, BALK, 'holz', S); } for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) shoji(b, -12.5 + i * 5, 14.6, 4.86, 3.6, 3.4, { sp: 5, zl: 1, gruppe: 0 }); b.zyl(0, 14.8, 5, 5.4, .3, F.gold, 'gold', { achse: 'z', ...S }); b.zyl(0, 14.8, 5.06, 4.8, .3, FAHNE, 'lack', { achse: 'z', ...S }); mitsudomoe(b, 0, 14.8, 5.24, 2, false, F.gold, 'gold');
      for (const s of [-1, 1]) { pendelLaterne(b, s * 10, 9.8, 7, 2.6, F.papierR, 0, { kanji: '城', weite: 20, kraft: 1 }); banner(b, s * 19, 0, 9, 15, FAHNE); } });
    b.an(0, 18, 0, 0, () => { walmDach(b, { bx: 20, bz: 9.6, tx: 12, tz: 3.4, h: 2.6, hub: 1.8, farbe: DACH, saum: BALK }); b.an(0, 2.3, 0, 0, () => sattelDach(b, { l: 26, t: 8, h: 4.6, farbe: DACH, giebel: WAND })); });
    for (const s of [-1, 1]) b.an(s * 13, 0, 15, 0, () => komainu(b, { s: 1.5, maul: s < 0, licht: 0, augen: '#ff5a3a' }));
    b.punkt('reise:burg', 0, .3, 24, 180);
  }));
}
// Stehendes Banner mit Wappen
function banner(b, x, y, z, h, f, ry = 0) { b.an(x, y, z, ry, () => { b.zyl(0, h / 2, 0, .4, h, BALK, 'holz'); b.deko(() => { b.block(1.6, h - .5, 0, 3.6, .24, .24, BALK, 'holz', S); b.bewegt(1.7, h - .7, 0, 0, 'schwingen', { ax: 2, ay: 7, v: 1.5, ph: b.zufall() * 6 }, () => { b.block(0, -h * .32, 0, 3, h * .64, .12, f, 'stoff'); b.zyl(0, -h * .2, .08, 2, .06, WAND, 'stoff', { achse: 'z', ...S }); b.zyl(0, -h * .2, -.08, 2, .06, WAND, 'stoff', { achse: 'z', ...S }); b.block(0, -h * .5, 0, 3.04, .5, .16, F.gold, 'gold', S); }); b.kugel(0, h + .2, 0, .8, F.gold, 'gold'); }); }); }
function hof(b) {
  b.ordner('Innenhof', () => {
    b.block(0, .04, 0, 150, .2, 126, '#cdbf9f', 'sand', { boden: true }); b.block(-57, .1, 3, 40, .24, 10, '#b7b0a8', 'platten', { boden: true }); b.block(8, .1, 3, 26, .24, 10, '#b7b0a8', 'platten', { boden: true }); b.block(0, .09, 44, 10, .24, 44, '#b7b0a8', 'platten', { boden: true });
    for (const [x, z] of [[-60, -5], [-60, 11], [-7, 26], [7, 26], [-7, 52], [7, 52], [-60, 28], [-60, -24]]) b.an(x, 0, z, 0, () => steinLaterne(b, { s: 1.3 }));
    // Übungsplatz: Strohpuppen, Waffenständer, Trommeln
    b.an(-52, 0, 42, 0, () => { b.block(0, .12, 0, 26, .24, 20, '#b99a6a', 'sand', { boden: true }); for (let i = 0; i < 4; i++) b.an(-9 + i * 6, .2, -4, b.zufall() * 20 - 10, () => { b.zyl(0, 2, 0, .4, 4, F.holzD, 'holz'); b.deko(() => { b.zyl(0, 3.4, 0, 1.9, 2.6, '#d8be7a', 'stoff'); b.block(0, 3.9, 0, 4.4, .5, .5, F.holzD, 'holz'); b.kugel(0, 5.4, 0, 1.4, '#d8be7a', 'stoff'); b.block(0, 3.2, 0, 2, .3, 2, F.rot, 'stoff', S); }); });
      b.an(9, .2, 6, 180, () => { b.block(0, 1.6, 0, 8, .3, .6, F.lack, 'lack'); b.block(0, 3.2, 0, 8, .3, .6, F.lack, 'lack'); for (const s of [-1, 1]) b.block(s * 3.8, 2, 0, .4, 4, 1.4, F.lack, 'lack'); b.deko(() => { for (let i = 0; i < 5; i++) katana(b, -3 + i * 1.5, .3, .5, 3.8, -8); }); }); for (const x of [-8, -2]) b.an(x, .2, 6, 180, () => taiko(b, { d: 3.6, l: 3.4, y: 3.2 })); });
    // Lager an der Nordmauer
    b.an(-20, 0, -52, 0, () => { b.block(0, .6, 0, 34, 1.2, 14, '#7d7a80', 'mauer'); b.block(0, 5.4, 0, 32, 8.6, 12, WAND, 'putz'); b.deko(() => { for (let i = 0; i < 24; i++) b.block(-15.4 + i * 1.34, 3, 6.06, .9, 3.6, .16, i % 2 ? '#4a4650' : '#5a5560', 'platten', S); for (const x of [-9, 9]) { b.block(x, 4.4, 6.1, 5, 6.4, .3, BALK, 'bretter'); b.block(x, 7.8, 6.3, 6, .5, .6, BALK, 'holz'); } }); b.an(0, 9.7, 0, 0, () => sattelDach(b, { l: 36, t: 17, h: 6, farbe: DACH, giebel: WAND, wand: 2 })); for (const [x, z] of [[-13, 10], [-10, 11], [14, 10]]) fass(b, x, 0, z, { kanji: '酒' }); for (const [x, z] of [[4, 10], [6.4, 10.4]]) kiste(b, x, 0, z, 2); });
  });
}
function kampfplatz(b) {
  const [x, z, r] = KAMPF; b.ordner('Kampfplatz', () => b.an(x, 0, z, 0, () => {
    b.zyl(0, .1, 0, r * 2 + 5, .5, '#5a5560', 'mauer', { boden: true }); b.zyl(0, .2, 0, r * 2 + 1, .5, '#3a3440', 'platten', { boden: true }); b.zyl(0, .26, 0, r * 2 - 2, .5, '#8f867e', 'platten', { boden: true }); b.deko(() => { for (const [q, n, w] of [[r - .4, 60, .5], [r * .55, 36, .24]]) for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI; b.block(cos(a) * q, .5, sin(a) * q, 2 * PI * q / n * 1.03, .1, w, '#ff6a3a', 'neon', { licht: 15, glut: .7, ry: -a * G - 90, ...S }); } mitsudomoeFlach(b, 7); });
    for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * 2 * PI; if (abs(sin(a)) < .35) continue; b.an(cos(a) * (r + 5), 0, sin(a) * (r + 5), 90 - a * G + 180, () => i % 2 || i % 5 === 2 ? feuerschale(b, 15) : banner(b, 0, 0, 0, 13, i % 4 ? FAHNE : '#24304e')); }
    b.punkt('arena', 0, .55, 0, 0);
  }));
}
function mitsudomoeFlach(b, r) { for (let i = 0; i < 3; i++) { const a = i * 2.094; b.zyl(cos(a) * r * .44, .5, sin(a) * r * .44, r * .62, .08, '#4a4048', 'platten', { boden: true, ...S }); for (let k = 1; k < 10; k++) { const w = a + k * .21, q = r * (.5 + .4 * Math.sqrt(k / 9)); b.zyl(cos(w) * q, .5 - k * .003, sin(w) * q, r * .56 * Math.pow(1 - k / 10.5, .8), .08, '#4a4048', 'platten', { boden: true, ...S }); } } }
function feuerschale(b, gruppe = 0, s = 1) {
  for (let i = 0; i < 3; i++) { const a = i * 2.094; b.stab([cos(a) * 1.5 * s, 0, sin(a) * 1.5 * s], [-cos(a) * .7 * s, 4.4 * s, -sin(a) * .7 * s], .28 * s, '#2a2428', 'metall', { koll: false }); } b.zyl(0, 4.2 * s, 0, 2.6 * s, .9 * s, '#2a2428', 'metall'); b.kugel(0, 4.5 * s, 0, 1.7 * s, '#ff8a3a', 'neon', { licht: gruppe, glut: 1.4, koll: false, ...S });
  b.funken(0, 4.8 * s, 0, { Rate: 18, Lifetime: [.5, 1.1], Speed: [3, 6], SpreadAngle: [12, 12], Size: [[0, 2 * s], [1, 0]], Color: [[0, '#fff0b0'], [.4, '#ff8a2a'], [1, '#c41e10']], Transparency: [[0, .25], [1, 1]], Texture: 'feuer', RotSpeed: [-60, 60], flaeche: [1.4, .2, 1.4], weit: 130, licht: gruppe }); b.licht(0, 6.4 * s, 0, '#ff9a4a', 24, 1.3, gruppe);
}
// Bergfried: vier Stufen, außen führen Treppen von Dach zu Dach bis zur Aussicht
export const TURM = { x: 42, z: -26, y0: 14, stufen: [[17, 10], [13, 9], [9, 8]] };
function bergfried(b) {
  b.ordner('Bergfried', () => b.an(TURM.x, 0, TURM.z, 0, () => {
    for (let i = 0; i < 5; i++) b.block(0, 1.6 + i * 2.8, 0, 58 - i * 1.6, 2.86, 58 - i * 1.6 - 4, i % 2 ? '#827e86' : '#716e76', 'mauer', { boden: i === 4 }); b.block(0, 13.8, 0, 50.6, .5, 46.6, '#a59e98', 'platten', { boden: true });
    b.deko(() => { for (let q = 0; q < 4; q++) b.an(0, 0, 0, q * 90, () => { for (let i = 0; i < 16; i++) { const k = Math.floor(i / 4), l = (q % 2 ? 54 : 58) - 6; b.block(-l / 2 + (i % 4 + .2 + b.zufall() * .6) * l / 4, 1.6 + k * 2.8, (q % 2 ? 29 : 27) - k * .8 + .1, 4 + b.zufall() * 5, 2, .5, i % 2 ? '#8f8b93' : '#68656d', 'fels', S); } }); });
    // Treppe von Westen
    b.an(-54.6, 0, 0, 0, () => stufen(b, [0, 0, 0], [27, 14, 0], 11, { farbe: '#a59e98' }));
    let y = 14; TURM.stufen.forEach(([w, h], i) => {
      b.block(0, y + h / 2, 0, w * 2, h, w * 2, WAND, 'putz'); b.deko(() => { for (let q = 0; q < 4; q++) b.an(0, y, 0, q * 90, () => {
        b.block(0, 1.4, w + .06, w * 2 + .3, 2.8, .2, '#2a2830', 'bretter', S); for (const e of [2.9, h - .3]) b.block(0, e, w, w * 2 + .5, .5, .5, BALK, 'holz', S); const n = 4 - i; for (let k = 0; k <= n; k++) b.block(-w + k * 2 * w / n, h / 2, w, .7, h, .5, BALK, 'holz', S); for (let k = 0; k < n; k++) shoji(b, -w + (k + .5) * 2 * w / n, h * .6, w + .06, 2 * w / n * .56, h * .34, { sp: 5, zl: 1, gruppe: 0 });
      }); });
      b.an(0, y + h, 0, 0, () => { walmDach(b, { bx: w + 5, bz: w + 5, tx: w - 4.2, tz: w - 4.2, h: 3.4, hub: 1.7, farbe: DACH, saum: BALK, koll: true }); // Ziergiebel
        b.deko(() => { for (let q = 0; q < 4; q++) if (q % 2 === i % 2) b.an(0, .3, 0, q * 90, () => { b.dreieck([-w * .55, 0, w + 3.4], [w * .55, 0, w + 3.4], [0, w * .4, w + 1.4], .4, WAND, 'putz'); for (const s of [-1, 1]) b.stab([s * w * .66, -.2, w + 3.8], [0, w * .44 + .5, w + 1.6], .9, mische(DACH, '#000000', .2), 'ziegel', { eckig: true, breit: 1.8 }); b.zyl(0, w * .15, w + 3.1, w * .16, .2, F.gold, 'gold', { achse: 'z', ...S }); }); }); });
      // Außentreppe zur nächsten Ebene, jede auf einer anderen Seite
      b.an(0, 0, 0, i * 90, () => { const o = w + 7.1, l = h + 3.4, n = Math.ceil(l / .95), d = 1.45, x0 = -n * d / 2 - 2; for (let k = 0; k < n; k++) b.block(x0 + (k + .5) * d, y + (k + 1) * (h + .9) / n - .3, o, d + .16, .5, 3.8, F.holzH, 'bretter'); const x1 = x0 + n * d; b.block(x1 + 2.2, y + h + .7, o - .6, 4.6, .5, 5.2, F.holzH, 'bretter'); b.stab([x0, y + .2, o + 1.8], [x1, y + h + .9, o + 1.8], .5, F.zinnoberD, 'lack', { eckig: true }); b.stab([x0, y + .2, o - 1.8], [x1, y + h + .9, o - 1.8], .5, F.zinnoberD, 'lack', { eckig: true });
        b.deko(() => { b.stab([x0, y + 3.4, o + 1.8], [x1, y + h + 4, o + 1.8], .3, F.zinnober, 'lack', { eckig: true }); for (let k = 0; k <= 4; k++) { const t = k / 4, yy = y + .2 + t * (h + .7); b.block(x0 + t * n * d, yy + 1.6, o + 1.8, .3, 3.2, .3, F.zinnober, 'lack'); b.block(x0 + t * n * d, (y + yy) / 2 - .4, o + 1.6, .4, yy - y + .6, .4, BALK, 'holz'); } }); pendelLaterne(b, x1 + 4.4, y + h + 5.4, o + 1.4, 1.1, F.papier, 0, { weite: 13 }); b.block(x1 + 4.4, y + h + 3.2, o + 1.4, .3, 5, .3, F.zinnober, 'lack', { koll: false }); });
      y += h + 1.5;
    });
    // Oberste Halle: offen, mit Aussicht über das ganze Land
    b.block(0, y - .3, 0, 15, 1.2, 15, F.holzH, 'bretter'); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.block(x * 5.2, y + 4, z * 5.2, .9, 8, .9, F.zinnober, 'lack'); b.deko(() => { for (let q = 0; q < 4; q++) b.an(0, y, 0, q * 90, () => { for (const s of [-1, 1]) { b.block(s * 5, 2.3, 7.1, 4.6, .3, .3, F.zinnober, 'lack'); b.block(s * 5, 1.4, 7.1, 4.6, .2, .2, F.zinnober, 'lack'); for (const k of [2.8, 7]) b.block(s * k, 1.2, 7.1, .3, 2.6, .3, F.zinnober, 'lack'); } pendelLaterne(b, 0, 7.5, 5.4, 1.5, F.papierR, 0, { weite: 16 }); }); b.block(0, y + 7.8, 0, 12, .7, 12, BALK, 'holz'); });
    b.an(0, y + 8.2, 0, 0, () => { walmDach(b, { bx: 11, bz: 11, tx: 5, tz: 4, h: 2.8, hub: 1.8, farbe: DACH, saum: F.gold }); b.an(0, 2.4, 0, 90, () => { sattelDach(b, { l: 13, t: 10, h: 5.6, farbe: DACH, giebel: WAND }); for (const s of [-1, 1]) b.an(s * 5.6, 6.6, 0, s * 90, () => goldfisch(b)); }); });
    b.an(0, y + .3, 0, 0, () => { b.zyl(0, .5, 0, 3, 1, F.lack, 'lack'); b.deko(() => { b.kugel(0, 2.2, 0, 2, F.gold, 'gold', { glut: .3 }); b.zyl(0, 1.1, 0, 2.2, .3, F.gold, 'gold'); }); }); b.licht(0, y + 5, 0, '#ffd08a', 30, 1.3, 0); b.punkt('ausblick', 0, y + .4, 4, 0);
  }));
}
// Shachihoko: goldener Tigerfisch auf dem First
function goldfisch(b) { b.deko(() => { b.oval(0, 1, 0, 1.4, 1.7, 1.8, F.gold, 'gold'); b.oval(0, .7, .9, 1.1, 1, 1, F.goldH, 'gold'); b.stab([0, 1.6, -.3], [0, 3.4, -.5], .9, F.gold, 'gold'); for (const s of [-1, 1]) { b.keil(s * .5, 4.2, -.4, .3, 1.8, 1.2, F.goldH, 'gold', { rz: -s * 24 }); b.keil(s * .9, 1.2, .1, .2, 1, 1.1, F.goldH, 'gold', { rz: -s * 50 }); b.kugel(s * .4, 1.1, 1.2, .26, '#1a1014', 'glatt', S); } }); }
function thronhalle(b) {
  b.ordner('Thronhalle', () => b.an(43, 0, 34, -90, () => { // Front +Z zeigt nach Westen in den Hof
    const W = 21, T = 19, H = 13, S6 = [-14, -7, 7, 14]; b.block(0, 1, 0, 48, 2, 44, '#7d7a80', 'mauer'); b.block(0, 2.1, 0, 47, .3, 43, F.holzH, 'bretter', { boden: true }); stufen(b, [0, 0, 26.6], [0, 2.2, 22], 16, { wange: false, lampe: null });
    // Wände, vorne offen zwischen den Säulen
    b.block(0, 2 + H / 2, -T, W * 2, H, .8, WAND, 'putz'); for (const s of [-1, 1]) { b.block(s * W, 2 + H / 2, 0, .8, H, T * 2, WAND, 'putz'); b.block(s * 15.4, 2 + H / 2, T, 11.2, H, .8, WAND, 'putz'); } b.block(0, H - .4, T, 20, 4, .8, WAND, 'putz');
    for (const x of S6) for (const z of [-11, 0, 11]) { b.zyl(x, 2 + H / 2, z, 1.6, H, F.zinnober, 'lack'); b.deko(() => { b.zyl(x, 2.6, z, 2.1, .9, F.gold, 'gold'); b.zyl(x, 14, z, 2.1, .7, F.gold, 'gold'); }); }
    b.block(0, H + 2.3, 0, W * 2 + 2, .7, T * 2 + 2, BALK, 'holz'); b.deko(() => {
      for (let i = 0; i < 9; i++) b.block(0, H + 1.7, -16 + i * 4, W * 2, .5, .6, F.zinnoberD, 'lack', S); for (const s of [-1, 1]) for (const z of [-11, 0, 11]) { b.an(s * (W - .3), 0, z, s * -90, () => shoji(b, 0, 8.6, .2, 8, 7.4, { sp: 5, zl: 4, gruppe: 0 })); b.an(s * (W + .3), 0, z, s * 90, () => shoji(b, 0, 8.6, .2, 8, 7.4, { sp: 5, zl: 4, gruppe: 0 })); }
      for (const s of [-1, 1]) shoji(b, s * 15.4, 8, T + .5, 8, 8, { sp: 5, zl: 4, gruppe: 0 });
      // Teppich, Goldkante
      b.block(0, 2.3, 3, 7, .1, 34, '#9a1f26', 'stoff', S); for (const s of [-1, 1]) b.block(s * 3.3, 2.34, 3, .4, .1, 34, F.gold, 'gold', S);
      for (const x of [-7, 7]) for (const z of [-5, 6]) pendelLaterne(b, x * .62, H + 1.2, z, 2.6, F.papierR, 0, { kanji: '将', weite: 22, kraft: 1 });
    });
    // Thronpodest mit goldenem Wandschirm und Drachenbild
    b.block(0, 3, -13.6, 24, 1.6, 10, F.lack, 'lack'); b.block(0, 3.4, -13.6, 24.6, .3, 10.6, F.gold, 'gold', { koll: false }); b.block(0, 4.4, -14.6, 13, 1.4, 7, F.lack, 'lack'); b.block(0, 5.2, -14.6, 13.4, .24, 7.4, '#8a1f26', 'stoff', { koll: false });
    b.deko(() => {
      for (let i = 0; i < 6; i++) b.an(-7.5 + i * 3, 9.6, -17.6 + (i % 2) * .5, i % 2 ? 9 : -9, () => { b.block(0, 0, 0, 3.1, 9.6, .3, '#e9bd4c', 'gold'); b.block(0, 0, .02, 2.8, 9.2, .32, '#f0cb62', 'gold', S); });
      const D = [[-6.6, 6.8], [-5, 8.6], [-3, 9], [-1.4, 7.6], [.4, 7], [2.2, 8], [3, 10], [1.8, 11.8], [-.4, 12.2]]; for (let i = 0; i < D.length - 1; i++) b.stab([D[i][0], D[i][1], -16.6], [D[i + 1][0], D[i + 1][1], -16.6], .6 + i * .07, F.jadeD, 'jade', { plus: .4, ...S }); for (let i = 1; i < 8; i++) b.keil(D[i][0], D[i][1] + .7, -16.6, .1, .7, .7, F.jadeH, 'jade', { ry: 90, ...S }); b.oval(-1.4, 12.2, -16.5, 2, 1.3, .7, F.jadeD, 'jade'); b.kugel(-1.8, 12.4, -16.1, .3, '#ffd27a', 'neon', { licht: 0, glut: 1.2, ...S }); for (const s of [0, 1]) b.stab([-1 + s * .4, 12.7, -16.5], [.4 + s * .6, 13.8, -16.5], .16, F.gold, 'gold', S); b.kugel(-4, 11.6, -16.4, 1.3, '#ff6a3a', 'neon', { licht: 0, glut: .9, ...S });
      // Thronsessel
      b.block(0, 6.2, -15.6, 4.6, 1.8, 3.6, '#7a1620', 'lack'); b.block(0, 8.6, -17, 4.8, 5, .6, F.gold, 'gold'); b.zyl(0, 9.4, -16.7, 3, .3, '#7a1620', 'lack', { achse: 'z' }); mitsudomoe(b, 0, 9.4, -16.5, 1.1, false, F.gold, 'gold'); for (const s of [-1, 1]) { b.block(s * 2.5, 7.4, -15.6, .6, 2.6, 3.8, F.gold, 'gold'); b.kugel(s * 2.5, 8.9, -13.9, .9, F.jade, 'jade', { glut: .5 }); b.kugel(s * 2.2, 11.4, -17, 1, F.goldH, 'gold'); }
      for (const s of [-1, 1]) { b.an(s * 10, 3.8, -11, 0, () => feuerschale(b, 0, .8)); ruestung(b, s * 18, 2.2, -9, -s * 90); ruestung(b, s * 18, 2.2, 2, -s * 90); banner(b, s * 17.6, 2, 13, 11, s < 0 ? FAHNE : '#24304e'); }
    }); hueter(b, 'shogun', 0, 3.85, -9.6, 0, 7);
    b.an(0, H + 2.6, 0, 0, () => { walmDach(b, { bx: 28, bz: 26, tx: 15, tz: 9, h: 5, hub: 2.6, farbe: DACH, saum: F.gold }); b.an(0, 4.6, 0, 0, () => { sattelDach(b, { l: 32, t: 20, h: 8.4, farbe: DACH, giebel: WAND, wand: 2 }); for (const s of [-1, 1]) b.an(s * 15.4, 9.6, 0, s * 90, () => goldfisch(b)); }); });
    for (const s of [-1, 1]) pendelLaterne(b, s * 9, H + 1.6, T + 5, 2.4, F.papier, 0, { kanji: '将', weite: 20 }); b.licht(0, 12, -10, '#ffb870', 34, 1.4, 0); b.licht(0, 11, 8, '#ffb870', 30, 1.1, 0);
  }));
}
// Leere Samurairüstung auf einem Ständer
function ruestung(b, x, y, z, ry) { b.an(x, y, z, ry, () => b.deko(() => { b.block(0, .7, 0, 2.6, 1.4, 2.2, F.lack, 'lack'); b.block(0, 3.4, 0, 2.3, 2.4, 1.4, '#24304e', 'lack'); for (let i = 0; i < 3; i++) { b.block(0, 2.6 + i * .8, .74, 2.2, .14, .06, F.gold, 'gold', S); for (const s of [-1, 1]) b.block(s * (1.6 + i * .1), 4.4 - i * .5, 0, 1, .4, 1.4, i % 2 ? '#8a1f26' : '#24304e', 'lack', { rz: -s * 16 }); } b.block(0, 1.9, 0, 2.5, 1, 1.6, '#8a1f26', 'lack'); b.oval(0, 5.5, 0, 1.7, 1.4, 1.7, '#24304e', 'lack'); b.block(0, 4.9, .6, 1, .7, .2, '#17141a', 'glatt'); b.zyl(0, 5.2, 0, 2, .16, F.gold, 'gold'); for (const s of [-1, 1]) b.stab([s * .1, 5.8, .8], [s * .8, 7, .7], .14, F.goldH, 'gold'); })); }
function gaerten(b) {
  b.ordner('Burggarten', () => {
    b.an(-54, 0, -42, 0, () => { b.zyl(0, .1, 0, 34, .3, '#7aa354', 'gras', { boden: true }); b.zyl(3, .22, 4, 18, .4, '#e6dcc6', 'sand', { boden: true }); b.deko(() => { for (const r of [3, 5, 7]) for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; b.block(3 + cos(a) * r, .45, 4 + sin(a) * r, 2 * PI * r / 24 * 1.04, .08, .24, '#cdbf9f', 'sand', { ry: -a * G - 90, ...S }); } }); fels(b, 3, .3, 4, 3, { moos: true }); fels(b, 5, .3, 2.6, 1.6); b.an(-8, 0, -5, 0, () => baum(b, { s: 1.35, dichte: .7 })); b.an(12, 0, -8, 0, () => kiefer(b, { s: 1.3, h: 11 })); });
    for (const [x, z, s] of [[-66, 22, 1.1], [-12, 58, 1.1], [14, 58, 1.2], [68, 58, .9]]) b.an(x, 0, z, 0, () => baum(b, { s, dichte: .7 })); for (const [x, z] of [[-34, -34], [4, -42], [70, 4], [-30, 58], [10, -56]]) b.an(x, 0, z, 0, () => kiefer(b, { s: 1.1, h: 10 }));
    kette(b, [-60, 11, 14], [-44, 9, 22], { n: 4, farben: [F.papierR, F.papier] });
  });
}
function draussen(b) {
  b.ordner('Vorland', () => {
    // Karpfenteiche links und rechts vom Tor
    for (const s of [-1, 1]) b.an(226, 0, s * 23, 0, () => { b.zyl(0, .2, 0, 22, .6, '#8f8b80', 'sand', { boden: true }); b.zyl(0, .4, 0, 19, .4, '#24606e', 'sand'); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; b.block(cos(a) * 10, .6, sin(a) * 10, 3.3, 1.2 + b.zufall() * .5, 2, i % 3 ? '#8f8b93' : '#75727a', 'fels', { ry: 90 - a * G }); } b.wasser.push({ art: 'teich', x: 226, y: 1, z: s * 23, rx: 9.4, rz: 9.4, tiefe: .6 }); });
    let n = 0; for (let i = 0; i < 900 && n < 44; i++) { const x = 190 + b.zufall() * 270, z = -124 + b.zufall() * 268; if (!drin(BURG, x, z, 7) || (abs(x - X0) < 92 && abs(z - Z0) < 80) || abs(z) < 12 && x < 250 || hypot(x - 226, abs(z) - 23) < 14 || (hypot(x - 236, z - 50) < 20) || (z > 74 && abs(x - 290) < 34 && z < 104) || (z > 92 && abs(x - 316) < 12)) continue; if (n % 4 === 0) b.an(x, 0, z, 0, () => baum(b, { s: .9 + b.zufall() * .4, dichte: .6 })); else if (n % 4 === 1) b.an(x, 0, z, 0, () => kiefer(b, { s: 1 + b.zufall() * .5, h: 10 })); else if (n % 4 === 2) busch(b, x, 0, z, 2.6); else for (let k = 0; k < 3; k++) grasbueschel(b, x + b.zufall() * 4, 0, z + b.zufall() * 4, 1.6); n++; }
    for (const z of [-9, 9]) for (const x of [198, 212]) banner(b, x, 0, z, 12, x < 200 ? '#24304e' : FAHNE, 90);
    b.an(246, 0, 74, 40, () => wachturm(b, { h: 22, gruppe: 0 }));
  });
}
export { papierZick, zaun };
