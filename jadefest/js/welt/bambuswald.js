// Bambuswald der Füchse: Insel im Westen mit Senbon-Torii, Spiegelteich, Moosgarten und dem Schrein des neunschwänzigen Fuchses
import { F, torii, steinLaterne, andon, bambusHalm, fels, busch, grasbueschel, fuchs, kiefer, pendelLaterne, papierZick, bank, walmDach, sattelDach, zaun, wahl, zw } from './bausteine.js';
import { shoji } from './haeuser.js';
import { insel, weg, steg, stufen, nebel, drin, abstandZug, richtung } from './neuland.js';
import { hueter } from './hueter.js';
import { WALDPFAD } from '../daten.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, hypot, abs, round } = Math, S = { schatten: false };
export const WALD = [[-325, 0, 96], [-262, -10, 66], [-390, -10, 62], [-320, 72, 62], [-310, -72, 62], [-372, 56, 46], [-375, -62, 46], [-255, 40, 44]];
const HAUPT = [[-198, -26], [-232, -30], [-256, -8], [-252, 24], [-280, 44], [-312, 34], [-326, 6], [-356, -6], [-384, 2]];
const NORD = [[-326, 6], [-318, -36], [-338, -72], [-300, -96], [-262, -70], [-240, -34]], SUED = [[-280, 44], [-290, 82], [-328, 104], [-366, 78], [-364, 38], [-352, -4]];
const TEICH = [-300, -58, 17], LICHTUNG = [-326, 6, 17], SCHREIN = [-398, 2];

export function bambuswald(b) {
  b.ordner('Bambuswald', () => {
    b.ordner('Boden', () => {
      insel(b, WALD, { gras: '#5f8f4a', offen: [[-198, -26, 12]] });
      weg(b, HAUPT, 6, 0, '#a89a78'); weg(b, NORD, 4.4, 0, '#94906c'); weg(b, SUED, 4.4, 0, '#94906c');
      b.zyl(LICHTUNG[0], .1, LICHTUNG[1], 30, .3, '#8f9a80', 'fels', { boden: true }); b.zyl(LICHTUNG[0], .14, LICHTUNG[1], 28, .3, '#b9b79c', 'platten', { boden: true }); b.zyl(LICHTUNG[0], .18, LICHTUNG[1], 12, .3, F.jadeD, 'fels', { boden: true }); b.zyl(LICHTUNG[0], .21, LICHTUNG[1], 10.8, .3, '#c8c6ac', 'platten', { boden: true });
      b.deko(() => { for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; b.zyl(LICHTUNG[0] + cos(a) * 11.6, .34, LICHTUNG[1] + sin(a) * 11.6, .9, .1, '#7dffd0', 'neon', { licht: 0, glut: .45, ...S }); } });
    });
    b.ordner('Fuchsbrücke', () => { steg(b, [-150, 0, -26], [-198, 0, -26], { w: 8, bogen: 6 }); b.an(-212, 0, -28, 90, () => { torii(b, { w: 13, h: 14, d: 1.4, tafel: '狐', seil: true }); b.an(-9, 0, 2, 0, () => fuchs(b, { s: 2.1 })); b.an(9, 0, 2, 0, () => fuchs(b, { s: 2.1 })); }); });
    // Tausend Tore: dicht an dicht entlang des Hauptwegs, mit Laternen
    b.ordner('Tausend Tore', () => {
      let rest = 3, nr = 0; for (let k = 1; k < HAUPT.length - 1; k++) { const p = HAUPT[k], q = HAUPT[k + 1], L = hypot(q[0] - p[0], q[1] - p[1]), r = richtung(p, q); for (let s = rest; s < L; s += 4.6) { const t = s / L, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; if (hypot(x - LICHTUNG[0], z - LICHTUNG[1]) < 18 || hypot(x - SCHREIN[0], z - SCHREIN[1]) < 26) continue; b.an(x, 0, z, r, () => { torii(b, { w: 8.4, h: 8.8 + (nr % 2) * .3, d: .78, farbe: nr % 3 ? F.zinnober : '#bd3219' }); if (nr % 4 === 0) pendelLaterne(b, nr % 8 ? 2.9 : -2.9, 6.7, 0, 1, nr % 8 ? '#8dffcb' : F.papier, 0, { weite: 14 }); }); nr++; } rest = 3; }
    });
    // Bambus: am Weg hoch und dicht, dazwischen Lichtungen
    b.ordner('Bambus', () => {
      let n = 0; for (let i = 0; i < 5200 && n < 430; i++) {
        const x = -452 + b.zufall() * 258, z = -136 + b.zufall() * 272, d = Math.min(abstandZug(HAUPT, x, z) - 1.4, abstandZug(NORD, x, z), abstandZug(SUED, x, z), abstandZug(WALDPFAD, x, z) + .4);
        if (!drin(WALD, x, z, 4) || d < 4.6 || (d > 15 && b.zufall() < .55) || hypot(x - TEICH[0], z - TEICH[1]) < 23 || hypot(x - LICHTUNG[0], z - LICHTUNG[1]) < 19 || hypot(x - SCHREIN[0], z - SCHREIN[1]) < 33 || hypot(x + 328, z - 92) < 17 || (x > -222 && abs(z + 26) < 12)) continue;
        bambusHalm(b, x, z, 24 + b.zufall() * 13, { laub: d < 10 ? 2 : 1, koll: d < 16 }); { const f = wahl(b, ['#5f9a3c', '#74ad46', '#4c8438', '#86bb52']), k = 6 + b.zufall() * 5, y = 22 + b.zufall() * 10; b.deko(() => { const w = b.zufall() * 360; b.an(x, y - 3, z, w, () => { b.oval(.6, k * .5, 0, k * .52, k * 1.25, k * .46, f, 'laub', { rz: -14 }); b.oval(-1.4, k * .1, 1, k * .4, k * .8, k * .36, f, 'laub', { rz: 26, ...S }); }); }); } n++;
      }
    });
    b.ordner('Unterholz', () => {
      let n = 0; for (let i = 0; i < 1600 && n < 120; i++) { const x = -448 + b.zufall() * 250, z = -130 + b.zufall() * 260, d = Math.min(abstandZug(HAUPT, x, z), abstandZug(NORD, x, z), abstandZug(SUED, x, z)); if (!drin(WALD, x, z, 5) || d < 4.6 || hypot(x - TEICH[0], z - TEICH[1]) < 20 || hypot(x - LICHTUNG[0], z - LICHTUNG[1]) < 17 || hypot(x - SCHREIN[0], z - SCHREIN[1]) < 30) continue; if (n % 5 === 0) fels(b, x, 0, z, 1.6 + b.zufall() * 2.4, { moos: true, farbe: '#77806f' }); else if (n % 5 < 3) busch(b, x, 0, z, 2 + b.zufall() * 1.8, ['#3f7440', '#548a46', '#2f6a4a']); else for (let k = 0; k < 2; k++) grasbueschel(b, x + b.zufall() * 3, 0, z + b.zufall() * 3, 1.6 + b.zufall(), '#6fa652'); n++; }
      // leuchtende Pilze in kleinen Gruppen
      b.deko(() => { for (const [x, z] of [[-240, -40], [-262, 8], [-268, 48], [-300, 46], [-332, -20], [-312, -24], [-346, -58], [-318, -92], [-280, -90], [-296, 70], [-306, 100], [-352, 96], [-372, 60], [-356, 18], [-250, -56], [-342, 20]]) for (let k = 0; k < 4; k++) { const a = k * 1.7 + x, r = 1 + k * .7, h = .7 + b.zufall() * .9, px = x + cos(a) * r, pz = z + sin(a) * r; b.zyl(px, h / 2, pz, .26, h, '#e8f6ea', 'glatt', S); b.oval(px, h, pz, 1.1 + b.zufall() * .5, .6, 1.1 + b.zufall() * .5, k % 2 ? '#7dffd0' : '#9ad8ff', 'neon', { licht: 0, glut: .7, ...S }); if (k === 0) b.licht(px, h + .4, pz, '#7dffd0', 10, .7, 0); } });
    });
    // Spiegelteich mit Mondsteg
    b.ordner('Spiegelteich', () => b.an(TEICH[0], 0, TEICH[1], 0, () => {
      const r = TEICH[2]; b.zyl(0, .2, 0, r * 2 + 3, .7, '#8a8f78', 'sand', { boden: true }); b.zyl(0, .45, 0, r * 2 - 1, .4, '#2c5a5c', 'sand'); for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI; b.block(cos(a) * r, .7, sin(a) * r, 3.7, 1.3 + b.zufall() * .6, 2.3 + b.zufall(), i % 3 ? '#77806f' : '#8f9585', 'fels', { ry: 90 - a * G + b.zufall() * 10 }); }
      b.wasser.push({ art: 'teich', x: TEICH[0], y: 1.12, z: TEICH[1], rx: r - .8, rz: r - .8, tiefe: .6 });
      steg(b, [0, .6, r + 2], [0, .6, -r - 2], { w: 4.4, bogen: 3.4, laternen: false });
      b.deko(() => { for (let i = 0; i < 12; i++) { const a = b.zufall() * 6.283, q = 5 + b.zufall() * 9; if (abs(cos(a) * q) < 4) continue; b.zyl(cos(a) * q, 1.2, sin(a) * q, 2 + b.zufall(), .1, wahl(b, ['#3f8a4c', '#4f9c55']), 'glatt', S); if (i % 2) { for (let j = 0; j < 6; j++) b.oval(cos(a) * q + cos(j * 1.05) * .4, 1.6, sin(a) * q + sin(j * 1.05) * .4, .7, .22, .36, '#d8fff0', 'neon', { ry: -j * 60, rz: 34, licht: 0, glut: .4, ...S }); } } });
      for (const [x, z] of [[-6, 9], [7, -8]]) b.licht(x, 2.4, z, '#9ad8ff', 18, .8, 0); nebel(b, 0, 1.6, 0, 26, 26, { rate: 4, d: 8 });
    }));
    // Moosgarten: viele kleine Fuchssteine mit Lätzchen im Halbkreis
    b.ordner('Moosgarten', () => b.an(-328, 0, 92, 0, () => {
      b.zyl(0, .14, 0, 26, .3, '#6f9a4c', 'gras', { boden: true }); for (let i = 0; i < 13; i++) { const a = (200 + i * 11.6) / G; b.an(cos(a) * (10 + (i % 2) * 2.4), .3, sin(a) * (9 + (i % 2) * 2.4), 90 - a * G + 180, () => fuchs(b, { s: .8 + (i % 3) * .24 })); }
      fels(b, 0, 0, -3, 4.4, { moos: true }); b.an(0, 0, 4, 0, () => bank(b, 5, '#2f6b5c')); for (const x of [-7, 7]) b.an(x, 0, 4, 0, () => steinLaterne(b, { glut: '#8dffcb' })); b.an(-9, 0, 5, 0, () => kiefer(b, { s: 1 }));
    }));
    b.ordner('Laternen', () => { for (const [x, z] of [[-226, -24], [-262, -14], [-246, 14], [-272, 32], [-320, 44], [-336, -4], [-368, 6], [-314, -30], [-328, -56], [-318, -86], [-280, -80], [-250, -58], [-294, 64], [-308, 92], [-350, 92], [-372, 56], [-356, 24]]) b.an(x, 0, z, b.zufall() * 90, () => andon(b, { gruppe: 0, farbe: n3(x) ? '#b8ffe0' : '#ffd9a0', h: 2.8 })); });
    schrein(b); irrlichter(b);
    b.ordner('Nebel', () => { for (const [x, z, bx, bz] of [[-250, -20, 60, 50], [-300, 20, 70, 50], [-350, -30, 70, 60], [-330, 70, 80, 50], [-290, -70, 80, 50], [-390, 20, 60, 70], [-260, 40, 50, 40]]) nebel(b, x, .8, z, bx, bz, { rate: 5, d: 15, farbe: '#d8f2e6', dicht: .84 }); });
  });
}
const n3 = (x) => round(abs(x)) % 3 !== 0;

function schrein(b) {
  b.ordner('Fuchsschrein', () => b.an(SCHREIN[0], 0, SCHREIN[1], 90, () => { // +Z zeigt nach Osten zum Weg
    b.block(0, 1.4, -6, 40, 2.8, 30, '#77806f', 'mauer'); b.block(0, 2.9, -6, 41, .3, 31, '#9a9f8c', 'platten', { boden: true }); stufen(b, [0, 0, 15], [0, 3, 9], 13, { wange: false, lampe: null, farbe: '#9a9f8c' });
    for (const s of [-1, 1]) { b.an(s * 11, 0, 14, 0, () => { b.block(0, .8, 0, 6, 1.6, 6, '#6b7466', 'mauer'); b.an(0, 1.6, 0, s * -12, () => fuchs(b, { s: 2.9 })); b.licht(0, 9, 4, '#8dffcb', 22, 1, 0); }); b.an(s * 17, 3, 6, 0, () => steinLaterne(b, { s: 1.4, glut: '#8dffcb' })); }
    b.an(0, 3, 6, 0, () => torii(b, { w: 15, h: 14, d: 1.5, tafel: '稲荷', seil: true }));
    // Halle
    for (const x of [-9, -3.4, 3.4, 9]) for (const z of [-3, -13]) b.zyl(x, 8, z, 1.1, 10, F.zinnober, 'lack'); b.block(0, 8, -14, 18, 10, .6, F.putz, 'putz'); for (const s of [-1, 1]) b.block(s * 9, 8, -8, .6, 10, 10, F.putz, 'putz'); b.block(0, 13.2, -8, 21, .8, 13, F.zinnoberD, 'lack');
    b.deko(() => { for (const s of [-1, 1]) shoji(b, s * 6.2, 7.4, -13.6, 4.4, 7.4, { gruppe: 0, farbe: '#c8ffe6', sp: 3, zl: 5 }); b.block(0, 6, -12.6, 5, 6, .3, F.gold, 'gold'); b.block(0, 6, -12.4, 4.4, 5.4, .3, '#0f3b30', 'lack'); b.kugel(0, 6.4, -12, 2, '#7dffd0', 'neon', { licht: 0, glut: 1 }); b.block(0, 3.6, -11, 6, 1.2, 2, F.zinnober, 'lack'); for (const s of [-1, 1]) b.an(s * 2.2, 4.2, -11, 0, () => fuchs(b, { s: .5 })); const p = b.seil([-8.6, 11.8, -2.4], [8.6, 11.8, -2.4], 1.2, 8, .7, '#e5d3a1', 'stoff', { schatten: true }); for (let i = 1; i < 8; i++) papierZick(b, p[i][0], p[i][1] - .4, p[i][2], .8); for (const s of [-1, 1]) pendelLaterne(b, s * 6, 11.6, -1.4, 2.2, '#8dffcb', 0, { kanji: '狐', weite: 18, kraft: 1 }); }); b.licht(0, 7, -9, '#7dffd0', 24, 1.2, 0);
    b.an(0, 13.8, -8, 0, () => { walmDach(b, { bx: 15, bz: 11, tx: 8.4, tz: 4, h: 3.4, hub: 2.2, farbe: '#2f5b50', saum: F.gold }); b.an(0, 3, 0, 0, () => sattelDach(b, { l: 18, t: 9, h: 5, farbe: '#2f5b50', giebel: F.zinnoberD, wand: .9 })); });
    neunschwanz(b); hueter(b, 'kohaku', -5.6, 3.05, .5, 18, 7);
    b.an(9, 3, 4, 0, () => { zaun(b, [-3, 0, 0], [5, 0, 0], { farbe: '#8a5a34' }); b.deko(() => { for (let i = 0; i < 9; i++) b.block(-2.6 + i * .86, 1.6 + (i % 2) * .5, .3, .7, .9, .1, i % 3 ? F.holzH : '#e8d2a0', 'holz', { rz: b.zufall() * 14 - 7, ...S }); }); }); // Wunschtafeln
    b.punkt('reise:wald', 0, .3, 24, 0);
  }));
}
// Riesige Geisterfigur des neunschwänzigen Fuchses hinter der Halle, die Schweife wiegen sich
function neunschwanz(b) {
  b.an(0, 0, -27, 0, () => {
    b.zyl(0, 3, 0, 26, 6, '#6b7466', 'mauer'); b.zyl(0, 6.1, 0, 25, .4, '#6f9a4c', 'gras');
    b.an(0, 6, 1, 0, () => fuchs(b, { s: 5.4 }));
    b.deko(() => { for (let i = 0; i < 9; i++) { const w = (i - 4) * 19; b.bewegt((i - 4) * .7, 11, -5.5, 0, 'schwingen', { ax: 3, az: 3.4, v: .7, ph: i * .8, fern: 1 }, () => b.an(0, 0, 0, 0, () => { let y = 0; for (let k = 0; k < 5; k++) { const d = [3, 4.2, 4.8, 4.2, 2.6][k], h = 5.4; b.oval(sin(k * .5) * (i - 4) * .35, y + h / 2, -k * .5, d, h * 1.5, d, k < 3 ? '#f4f1fa' : ['', '', '', '#b8ffe6', '#7dffd0'][k], k < 3 ? 'glatt' : 'neon', { glut: k < 3 ? 0 : k * .22, licht: k < 3 ? undefined : 0 }); y += h * .86; } }, 0, -w)); } });
    b.licht(0, 24, -2, '#7dffd0', 40, 1.2, 0); b.funken(0, 24, -4, { Rate: 16, Lifetime: [2, 4], Speed: [1, 3], SpreadAngle: [180, 180], Size: [[0, 0], [.2, .6], [1, 0]], Color: [[0, '#ffffff'], [1, '#7dffd0']], Texture: 'schein', flaeche: [30, 16, 10], weit: 260 });
  });
}
// Ruhige Lichter, die zwischen den Halmen treiben
function irrlichter(b) {
  b.ordner('Irrlichter', () => b.deko(() => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 24 + (i * 37) % 80; b.bewegt(-325 + cos(a) * r, 3.4 + (i % 4) * 1.3, sin(a) * r * .9, 0, 'kreis', { rx: 5 + (i % 3) * 3, rz: 4 + (i % 4) * 2, h: 1.2, v: (i % 2 ? 1 : -1) * (.24 + (i % 3) * .08), ph: i }, () => { b.kugel(0, 0, 0, .5, '#eafff6', 'neon', { licht: 0, glut: 1.6, ...S }); b.kugel(0, 0, 0, 1.1, i % 3 ? '#7dffd0' : '#b9a0ff', 'neon', { licht: 0, glut: .8, t: .7, ...S }); if (i % 3 === 0) b.licht(0, 0, 0, '#7dffd0', 11, .7, 0); }); } }));
}
export { zw };
