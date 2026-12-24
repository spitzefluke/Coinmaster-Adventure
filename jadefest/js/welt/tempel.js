// Siegeltor, Torii-Treppe, Tempelberg mit Halle, Pagode, Ritualkreis und Verstecken
import { mische } from '../bau.js';
import { F, torii, steinLaterne, baum, kiefer, fels, busch, walmDach, sattelDach, komainu, pendelLaterne, rundLaterne, mitsudomoe, zw, grasbueschel, papierZick } from './bausteine.js';
import { shoji } from './haeuser.js';
import { figur, LEUTE } from './figuren.js';
import { glocke } from './landschaft.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, hypot, abs, max, min, round } = Math, S = { schatten: false };
export const H = 40, TREPPE = { z0: -63, z1: -139, n: 40, b: 14 }, TOR_Z = -57;
export const SIEGEL = [['akari', '灯', '#ff8a3a'], ['hayato', '刀', '#c9d8ea'], ['nami', '鯉', '#4ad0dc'], ['genji', '太', '#ff4a34'], ['yumi', '狐', '#b07cff']];

function berg(b) {
  b.ordner('Tempelberg', () => {
    // drei Terrassen: gerundete Blöcke mit Bruchsteinmauer und Graskante
    const terr = (y0, y1, zs, zn, bx, r, f) => {
      const h = y1 - y0, zm = (zs + zn) / 2, t = zs - zn;
      b.block(0, y0 + h / 2 - 1, zm, bx * 2 - r * 2, h, t, f, 'mauer'); b.block(0, y0 + h / 2 - 1.02, zm, bx * 2, h, t - r * 2, f, 'mauer');
      for (const sx of [-1, 1]) for (const [z, q] of [[zs - r, 1], [zn + r, -1]]) { b.zyl(sx * (bx - r), y0 + h / 2 - 1.01, z, r * 2, h, f, 'mauer'); b.zyl(sx * (bx - r), y1 - .55, z, r * 2 + 1, 1.12, F.gras, 'gras', { boden: true }); }
      b.block(0, y1 - .5, zm, bx * 2 - r * 2, 1, t + 1, F.gras, 'gras', { boden: true }); b.block(0, y1 - .52, zm, bx * 2 + 1, 1, t - r * 2, F.gras, 'gras', { boden: true });
    };
    terr(0, 13.3, -88, -300, 92, 26, F.steinD); terr(13.3, 26.7, -113, -296, 84, 28, '#777480'); terr(26.7, H, -139, -290, 76, 34, F.steinD);
    // Unterbau, der in den Wolken verschwindet
    let y = -1; for (const [k, h] of [[.95, 12], [.84, 16], [.6, 18], [.34, 18]]) { b.zyl(0, y - h / 2, -196, 190 * k, h, F.steinD, 'fels', { koll: false }); b.zyl(-40 * k, y - h / 2 - .1, -250, 130 * k, h, '#5c5a66', 'fels', { koll: false }); b.zyl(42 * k, y - h / 2 - .2, -246, 130 * k, h, '#5c5a66', 'fels', { koll: false }); y -= h - .5; }
    // Bäume auf den Terrassen
    for (const [x, z, y, s] of [[-24, -98, 13.3, 1.2], [26, -99, 13.3, 1.3], [-46, -100, 13.3, 1.1], [50, -101, 13.3, 1.2], [-70, -104, 13.3, 1.1], [72, -106, 13.3, 1.1], [-25, -125, 26.7, 1.2], [27, -126, 26.7, 1.1], [-50, -127, 26.7, 1.2], [52, -127, 26.7, 1.3]]) b.an(x, y, z, 0, () => baum(b, { s, dichte: .7 }));
    for (const [x, z, y, s] of [[-36, -101, 13.3, 1], [38, -102, 13.3, 1], [-60, -122, 26.7, 1.1], [62, -122, 26.7, 1.1], [-38, -128, 26.7, .9], [40, -128, 26.7, .9]]) b.an(x, y, z, 0, () => kiefer(b, { s }));
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, o = i % 4 < 2; busch(b, s * (14 + b.zufall() * 56), o ? 13.3 : 26.7, (o ? -93 : -117) - b.zufall() * 8, 2.2 + b.zufall() * 1.6, i % 3 ? undefined : ['#d85a86', '#e87aa0', '#5c9650']); }
    // Wasserfall neben der Treppe
    b.an(-58, 0, -88, 0, () => { for (const [x, y, z, s] of [[-7, 6, 1, 6], [7, 5, 1, 5.4], [-5, 13, -2, 4], [6, 13, -2, 4.6], [-4, 1, 5, 3], [5, 1, 5, 2.6]]) fels(b, x, y - 1, z, s, { koll: false, moos: true }); b.zyl(0, .5, 8, 19, 1.6, F.stein, 'fels'); b.zyl(0, .6, 8, 16.6, 1.6, '#3b6a66', 'sand'); b.funken(0, 1.6, 4, { Rate: 10, Lifetime: [1.2, 2.4], Speed: [1.6, 3], SpreadAngle: [50, 50], Size: [[0, 1.4], [1, 5]], Color: '#eaf6ff', Transparency: [[0, .72], [1, 1]], LightEmission: .2, Texture: 'rauch', flaeche: [9, .4, 2], weit: 150 }); });
    b.wasser.push({ art: 'fall', x: -58, z: -87.4, y1: 13.6, y0: 1.5, b: 9, ry: 0, vor: 3 }, { art: 'teich', x: -58, y: 1.5, z: -80, rx: 8.2, rz: 8.2, tiefe: 1 });
  });
}

function treppe(b) {
  b.ordner('Torii-Treppe', () => {
    const { z0, z1, n, b: w } = TREPPE, d = (z0 - z1) / n;
    for (let i = 0; i < n; i++) b.block(0, (i + 1) * H / n - 1.6, z0 - d * (i + .5) - .1, w, 3.2, d + .5, i % 2 ? '#a19b9d' : '#928d92', 'fels', { boden: true });
    b.keil(0, H / 2 - 3.4, (z0 + z1) / 2 - 2, w - .4, H - 3, z0 - z1 - 2, F.steinD, 'mauer', { ry: 180, koll: false });
    b.block(0, H - .9, z1 - 3, w, 1.8, 7, F.steinH, 'platten', { boden: true });
    // Geländermauern; unten höher, damit niemand am Tor vorbeikommt
    for (const s of [-1, 1]) { b.stab([s * (w / 2 + .7), 1.4, z0], [s * (w / 2 + .7), H + 1.4, z1], 3.2, F.stein, 'mauer', { eckig: true, breit: 1.2 }); b.block(s * (w / 2 + .8), 7, z0 - 11.4, 1, 14, 26, F.putz, 'putz'); b.an(s * (w / 2 + .8), 14, z0 - 11.4, 90, () => sattelDach(b, { l: 27, t: 3.4, h: 1.3, rippen: 2.4, dick: .3, schmuck: null })); }
    // Senbon-Torii: Tore dicht hintereinander, jedes mit eigener Laterne, sie gehen nacheinander an
    for (let i = 0; i < 19; i++) { const t = (i + .5) / 19, z = z0 - 2 - t * (z0 - z1 - 6), y = (z0 - z) / (z0 - z1) * H; b.an(0, y, z, 0, () => torii(b, { w: 12, h: 11.6 + (i % 2) * .3, d: 1.05, farbe: i % 3 ? F.zinnober : '#c2341d' })); if (i % 2 === 0) for (const s of [-1, 1]) pendelLaterne(b, s * 4.6, y + 8.7, z, 1.2, i % 4 ? '#8dffcb' : F.papier, 7, { schein: true, weite: 13, kraft: .9 }); }
  });
}

function siegeltor(b) {
  b.ordner('Siegeltor', () => b.an(0, 0, TOR_Z, 0, () => {
    b.block(0, .5, 0, 27, 1, 11, F.steinH, 'platten', { boden: true }); b.block(0, .25, 6, 14, .5, 1.6, F.stein, 'fels', { boden: true });
    for (const x of [-12, -7.6, 7.6, 12]) for (const z of [-3.6, 3.6]) { b.zyl(x, 8, z, 1.7, 15, F.zinnober, 'lack'); b.deko(() => { b.zyl(x, 1.4, z, 2.2, .9, F.gold, 'gold'); b.zyl(x, 14.6, z, 2.1, .7, F.gold, 'gold'); }); }
    for (const s of [-1, 1]) { b.block(s * 9.8, 7.6, 0, 3, 13.4, 5.4, F.putz, 'putz'); b.deko(() => { b.block(s * 9.8, 7.4, 2.8, 2.7, 10, .3, F.zinnoberD, 'lack'); for (let i = 0; i < 5; i++) b.block(s * 9.8 - 1.1 + i * .55, 7.4, 3.0, .16, 9.6, .16, F.lack, 'lack', S); }); b.an(s * 9.8, 1, 5.9, 0, () => komainu(b, { s: .92, maul: s > 0 })); }
    b.block(0, 15.6, 0, 28, 1.6, 9, F.zinnoberD, 'lack'); b.deko(() => { b.block(0, 15.6, 4.7, 27, .9, .3, F.gold, 'gold'); for (let i = 0; i < 12; i++) for (const y of [16.8]) b.block(-12.4 + i * 2.25, y, 0, 1, .9, 10.4, i % 2 ? '#1f7a5c' : '#2b5fa0', 'lack', S); });
    b.an(0, 17.4, 0, 0, () => walmDach(b, { bx: 18.6, bz: 9.6, tx: 9.6, tz: 3.4, h: 3.4, hub: 1.8, farbe: F.dachG, saum: F.gold })); b.block(0, 21.6, 0, 18, 3.6, 6, F.putz, 'putz', { koll: false }); b.deko(() => { for (let i = 0; i < 6; i++) shoji(b, -7.4 + i * 2.96, 21.7, 3.06, 2.3, 2.4, { sp: 3, zl: 3, gruppe: 5 }); });
    b.an(0, 23.4, 0, 0, () => { walmDach(b, { bx: 14.6, bz: 8.4, tx: 8.6, tz: 3.2, h: 3, hub: 2, farbe: F.dachG, saum: F.gold }); b.an(0, 2.6, 0, 0, () => sattelDach(b, { l: 18.4, t: 7.4, h: 3.6, farbe: F.dachG, giebel: F.zinnoberD, wand: .8, first: '#1d4a40' })); });
    b.deko(() => { b.stab([-1.4, 30.4, 0], [-2.4, 32.4, 0], .5, F.gold, 'gold'); b.stab([1.4, 30.4, 0], [2.4, 32.4, 0], .5, F.gold, 'gold'); b.kugel(0, 31, 0, 1.4, F.jade, 'jade', { glut: 1 }); });
    b.block(0, 13.2, 3.4, 13.4, 3.2, .8, F.lack, 'lack', { koll: false }); b.deko(() => { b.block(0, 13.2, 3.86, 12.8, 2.7, .1, F.gold, 'gold'); b.block(0, 13.2, 3.92, 12.3, 2.2, .1, F.lack, 'lack'); b.schrift(0, 13.2, 4.0, 11.6, 2, '龍神神社', { farbe: F.goldH, art: 'kanji' }); });
    // Torflügel: drehen beim Öffnen; Siegel und Ketten verschwinden
    for (const s of [-1, 1]) b.bewegt(s * 6.7, 1, .6, 0, 'frei', { name: s < 0 ? 'torL' : 'torR' }, () => { b.block(-s * 3.32, 5.4, 0, 6.6, 10.8, .8, '#7a1f16', 'bretter'); b.deko(() => { for (const y of [.8, 5.4, 10]) b.block(-s * 3.32, y, .44, 6.6, .7, .14, F.gold, 'gold'); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) b.kugel(-s * (1 + c * 1.55), 2 + r * 2.3 + (r > 1 ? .5 : 0), .5, .44, F.gold, 'gold', S); b.zyl(-s * 5.8, 5.4, .6, 1.3, .16, F.gold, 'gold', { achse: 'z' }); }); });
    b.bewegt(0, 1, 1.4, 0, 'frei', { name: 'ketten' }, () => b.deko(() => { for (const q of [-1, 1]) { const n = 13; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = -6.2 + t * 12.4, y = 5.6 + q * (5 - t * 10); b.block(x, y, 0, 1.25, i % 2 ? .24 : .56, i % 2 ? .56 : .24, '#3a3640', 'metall', { rz: -q * 38.8 }); } } }));
    SIEGEL.forEach(([id, k, f], i) => { const a = (90 + i * 72) / G, x = cos(a) * 3.6, y = 6.6 + sin(a) * 3.6; b.bewegt(x, y, 1.9, 0, 'schweben', { name: 'siegel:' + (i + 1), h: .1, v: 1.2, ph: i * 1.3 }, () => { b.deko(() => { b.zyl(0, 0, 0, 2.5, .3, '#2a2630', 'lack', { achse: 'z' }); b.zyl(0, 0, .06, 2.2, .3, f, 'neon', { achse: 'z', licht: 24 + i, glut: .5 }); b.zyl(0, 0, .1, 1.85, .3, '#1c1822', 'lack', { achse: 'z' }); b.schrift(0, 0, .28, 1.5, 1.5, k, { farbe: f, art: 'kanji' }); }); }); b.punkt('siegel' + (i + 1), x, y, 2); });
    for (const x of [-9.8, 9.8]) pendelLaterne(b, x, 15, 5, 2.2, F.papierR, 5, { kanji: '龍', kanjiFarbe: '#fff3d8', weite: 18 }); b.licht(0, 7, 5, F.jade, 20, .9, 5); b.punkt('siegeltor', 0, 1, 9);
    // Mauern links und rechts bis an den Berg
    for (const s of [-1, 1]) b.an(s * 21, 0, 0, 0, () => { b.block(0, 4.5, 0, 16, 9, 1.6, F.putz, 'putz'); b.block(0, .7, 0, 16.4, 1.4, 2.2, F.steinD, 'mauer'); b.an(0, 9, 0, 0, () => sattelDach(b, { l: 17, t: 4.4, h: 1.7, dick: .34, schmuck: null })); });
  }));
}

function halle(b) {
  b.ordner('Haupthalle', () => b.an(0, H, -226, 0, () => {
    b.block(0, 1.6, 0, 58, 3.2, 38, F.steinH, 'mauer', { boden: true }); b.block(0, 3.3, 0, 59, .4, 39, F.steinH, 'platten', { boden: true }); for (let i = 0; i < 4; i++) b.block(0, 2.9 - i * .8, 20 + i * 1.5, 20, .9, 1.7, i % 2 ? F.stein : F.steinH, 'fels', { boden: true });
    b.block(0, 10.6, -4, 42, 14.4, 22, F.zinnoberD, 'lack'); b.deko(() => { for (let i = 0; i <= 8; i++) for (const s of [1]) b.zyl(-21 + i * 5.25, 10.6, -4 + s * 11.1, 1.3, 14.4, F.zinnober, 'lack'); for (const y of [4.6, 11.6, 17]) b.block(0, y, 7.3, 43, .8, .5, F.gold, 'gold', S);
      for (const i of [0, 1, 2, 5, 6, 7]) { const x = -18.4 + i * 5.25; shoji(b, x, 8, 7.2, 3.9, 6, { sp: 4, zl: 5, gruppe: 6, farbe: '#ffe2a6' }); shoji(b, x, 14.2, 7.2, 3.9, 4, { sp: 6, zl: 3, gruppe: 6, farbe: '#a9ffd9', glut: .8 }); }
      // offener Altarraum mit Drachenauge
      b.block(0, 9.6, 7.3, 10.2, 12, .5, F.lack, 'lack'); b.block(0, 9.4, 7.5, 9.2, 11, .2, '#0c2a22', 'glatt'); b.zyl(0, 10.4, 7.8, 5.6, .2, F.jade, 'neon', { achse: 'z', licht: 6, glut: .7 }); b.zyl(0, 10.4, 7.9, 4.7, .2, '#0c2a22', 'glatt', { achse: 'z' }); mitsudomoe(b, 0, 10.4, 8.05, 1.9, false, F.jadeH, 'neon', .1); for (const s of [-1, 1]) { b.stab([s * 4.2, 4, 8], [s * 4.2, 15, 8], .5, F.gold, 'gold'); } });
    for (let i = 0; i < 8; i++) { const x = -24.5 + i * 7; if (abs(x) < 3) continue; b.zyl(x, 10.4, 15.6, 1.5, 14, F.zinnober, 'lack'); b.deko(() => { b.zyl(x, 4, 15.6, 2, .9, F.gold, 'gold'); b.zyl(x, 16.8, 15.6, 2, .7, F.gold, 'gold'); for (const [y, s] of [[17.6, 2.6], [18.3, 3.6]]) b.block(x, y, 15.6, s, .5, s, y < 18 ? '#1f7a5c' : '#2b5fa0', 'lack', S); }); }
    b.block(0, 18.4, 0, 54, 1.1, 34, F.zinnoberD, 'lack', { koll: false }); b.an(0, 18.8, 0, 0, () => walmDach(b, { bx: 34, bz: 23, tx: 17, tz: 9, h: 7.4, hub: 3.2, n: 4, farbe: F.dachG, saum: F.gold, rippen: 2.6, dick: .6, fein: true }));
    b.block(0, 27.4, 0, 32, 5, 15, F.putz, 'putz', { koll: false }); b.deko(() => { for (let i = 0; i < 8; i++) shoji(b, -14 + i * 4, 27.4, 7.6, 3, 3, { sp: 3, zl: 3, gruppe: 6 }); b.block(0, 29.8, 0, 34, .7, 17, F.gold, 'gold', S); });
    b.an(0, 30, 0, 0, () => { walmDach(b, { bx: 24, bz: 14.6, tx: 14, tz: 6, h: 5, hub: 2.8, n: 3, farbe: F.dachG, saum: F.gold, rippen: 2.8, dick: .55 }); b.an(0, 4.4, 0, 0, () => sattelDach(b, { l: 29, t: 13.4, h: 6.6, farbe: F.dachG, giebel: F.zinnoberD, wand: 1.2, first: '#1d4a40', dick: .6, rippen: 2.8 })); });
    b.deko(() => { for (const s of [-1, 1]) { b.stab([s * 12.5, 41.6, 0], [s * 15.2, 45.4, 0], .8, F.gold, 'gold'); b.stab([s * 12.5, 41.8, 0], [s * 10.6, 44.6, 0], .7, F.gold, 'gold'); } // Jadedrache auf dem First
      let p = [-9, 42.2, 0]; for (let i = 1; i <= 22; i++) { const t = i / 22, q = [-9 + t * 18, 42.4 + sin(t * PI * 3) * 1.1 + t * .8, sin(t * PI * 4) * .7], d = 1.35 * (1 - abs(t - .55) * .9); b.stab(p, q, d, i % 2 ? F.jade : F.jadeD, 'jade', { plus: .3, glut: .25 }); if (i % 2) b.keil(q[0], q[1] + d * .62, q[2], .2, .8, .8, F.gold, 'gold', { ry: 90 }); p = q; } b.oval(10.2, 43.8, 0, 2.6, 1.7, 1.7, F.jade, 'jade', { glut: .3 }); b.oval(11.6, 43.4, 0, 1.6, .9, 1.1, F.jade, 'jade', { glut: .3 }); for (const s of [-1, 1]) { b.kugel(10.8, 44.3, s * .64, .46, '#ffe27a', 'neon', { glut: 1.4 }); b.stab([9.8, 44.6, s * .5], [8.2, 46.4, s * 1], .3, F.gold, 'gold'); b.stab([12, 43.6, s * .4], [13.4, 45, s * 1.4], .14, F.gold, 'gold'); } });
    for (let i = 0; i < 6; i++) pendelLaterne(b, [-21, -14, -7, 7, 14, 21][i], 17.8, 16.4, 2.1, i % 2 ? '#8dffcb' : F.papier, 6, { weite: 19, kraft: 1 }); b.licht(0, 8, 14, F.jade, 26, 1.1, 6);
    // Opferkiste und Glockenseil
    b.block(0, 4.6, 11.4, 6, 2.2, 2.4, F.holz, 'bretter'); b.deko(() => { for (let i = 0; i < 7; i++) b.block(-2.5 + i * .84, 5.76, 11.4, .3, .16, 2.4, F.holzD, 'holz', S); b.kugel(0, 16, 12.6, 1.4, F.gold, 'gold'); b.bewegt(0, 15.6, 12.6, 0, 'schwingen', { ax: 2, az: 3, v: .9 }, () => { for (let i = 0; i < 7; i++) b.zyl(0, -.8 - i * 1.1, 0, .5, 1.15, i % 2 ? F.weiss : F.rot, 'stoff'); }); });
  }));
}

export function pagode(b, st = 5) {
  b.ordner('Pagode', () => b.an(50, H, -232, 0, () => {
    b.block(0, 1, 0, 25, 2, 25, F.steinH, 'mauer', { boden: true }); let y = 2; const w0 = 15.4;
    for (let i = 0; i < st; i++) { const w = w0 - i * 1.7, h = 8.4 - i * .55; b.block(0, y + h / 2, 0, w, h, w, F.putz, 'putz', { koll: i === 0 }); b.deko(() => { for (let q = 0; q < 4; q++) b.an(0, y, 0, q * 90, () => { for (const k of [-.5, -.17, .17, .5]) b.block(w * k, h / 2, w / 2, .8, h, .8, F.zinnober, 'lack', S); b.block(0, h - .4, w / 2 + .1, w + 1, .7, .7, F.zinnober, 'lack', S); b.block(0, h * .5, w / 2 + .1, w * .3, h * .78, .2, F.zinnoberD, 'lack', S); for (const s of [-1, 1]) shoji(b, s * w * .335, h * .52, w / 2 + .08, w * .22, h * .5, { sp: 3, zl: 4, gruppe: 6 }); if (i) { b.block(0, .9, w / 2 + 1.5, w + 3.4, .2, .24, F.zinnober, 'lack', S); b.block(0, 1.7, w / 2 + 1.5, w + 3.4, .2, .24, F.zinnober, 'lack', S); b.block(0, .1, w / 2 + .9, w + 3.4, .3, 1.8, F.holz, 'bretter', S); } }); });
      const nw = w - 1.7; b.an(0, y + h, 0, 0, () => walmDach(b, { bx: w / 2 + 5.4, bz: w / 2 + 5.4, tx: i === st - 1 ? .8 : nw / 2 + .2, tz: i === st - 1 ? .8 : nw / 2 + .2, h: i === st - 1 ? 5.6 : 2.7, hub: 2, n: i === st - 1 ? 3 : 2, farbe: F.dachG, saum: F.gold, rippen: 3 })); for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { b.deko(() => pendelLaterne(b, sx * (w / 2 + 5), y + h + .4, sz * (w / 2 + 5), 1.15, i % 2 ? '#8dffcb' : F.papier, 6, { schein: i === 0, weite: 15 })); }
      y += h + (i === st - 1 ? 5.4 : 2.6); }
    b.deko(() => { b.zyl(0, y + 5, 0, .5, 11, F.gold, 'gold'); for (let i = 0; i < 7; i++) b.zyl(0, y + 1.6 + i * 1.05, 0, 3 - i * .3, .22, F.gold, 'gold'); b.kugel(0, y + 10.8, 0, 1.5, F.jade, 'neon', { licht: 6, glut: 1 }); });
  }));
}

// Ritualkreis: Bodenmandala mit fünf Sockeln
export const KREIS = [0, H, -172];
export const SOCKEL = [0, 1, 2, 3, 4].map((i) => { const a = (-90 + i * 72) / G; return [cos(a) * 12.4, sin(a) * 12.4, a]; });
function ritualkreis(b) {
  b.ordner('Ritualkreis', () => b.an(...KREIS, 0, () => {
    b.zyl(0, .16, 0, 36, .5, F.steinD, 'fels', { boden: true }); b.zyl(0, .24, 0, 34, .5, '#a9a2a8', 'platten', { boden: true }); b.zyl(0, .3, 0, 29.6, .5, '#4a4754', 'fels', { boden: true }); b.zyl(0, .34, 0, 28.6, .5, '#8f8993', 'platten', { boden: true }); b.zyl(0, .4, 0, 12, .5, '#2a3a38', 'marmor', { boden: true });
    b.deko(() => { for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI; b.block(cos(a) * 14.1, .58, sin(a) * 14.1, i % 5 ? .3 : .8, .1, i % 5 ? 1 : 1.6, F.jade, 'neon', { ry: 90 - a * G, licht: 23, glut: .8, ...S }); } // Stern zwischen den Sockeln
      for (let i = 0; i < 5; i++) { const p = SOCKEL[i], q = SOCKEL[(i + 2) % 5]; b.stab([p[0] * .86, .6, p[1] * .86], [q[0] * .86, .6, q[1] * .86], .1, F.jade, 'neon', { eckig: true, breit: .3, licht: 23, glut: .7, ...S }); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; b.block(cos(a) * 5.4, .68, sin(a) * 5.4, .24, .1, .9, F.jadeH, 'neon', { ry: 90 - a * G, licht: 23, glut: .8, ...S }); } b.zyl(0, .62, 0, 9.4, .12, F.gold, 'gold', S); b.zyl(0, .66, 0, 8.9, .12, '#1b2f2b', 'marmor', S); b.an(0, .74, 0, 0, () => mitsudomoe(b, 0, 0, 0, 3.1, false, F.jade, 'neon', .08), -90); });
    SOCKEL.forEach(([x, z, a], i) => b.an(x, .5, z, 90 - a * G, () => { b.zyl(0, .3, 0, 3, .6, F.steinD, 'fels'); b.zyl(0, 1.5, 0, 1.7, 2, F.stein, 'marmor'); b.zyl(0, 2.6, 0, 2.5, .4, F.gold, 'gold'); b.deko(() => { b.zyl(0, 2.84, 0, 1.9, .1, F.jade, 'neon', { licht: 23, glut: .9, ...S }); }); b.punkt('sockel' + (i + 1), 0, 2.9, 0); }));
    b.licht(0, 2, 0, F.jade, 24, 1.2, 23); b.punkt('kreis', 0, .7, 0); b.punkt('kreis:vor', 0, .7, 8, 180);
    for (let i = 0; i < 4; i++) { const a = (45 + i * 90) / G; b.an(cos(a) * 21, 0, sin(a) * 21, 0, () => { torii(b, { w: 6, h: 7, d: .7 }); }); }
  }));
}
function hof(b) {
  b.ordner('Tempelhof', () => {
    b.block(0, H + .08, -152, 14, .4, 24, '#b8aea6', 'platten', { boden: true }); b.block(0, H + .09, -198, 14, .4, 20, '#b8aea6', 'platten', { boden: true }); b.block(0, H, -186, 96, .3, 30, F.weg, 'sand', { boden: true });
    for (const s of [-1, 1]) { b.an(s * 11, H, -146, -s * 10, () => komainu(b, { s: 1.3, maul: s > 0 })); for (const z of [-150, -162, -186, -198]) b.an(s * 24, H, z, 0, () => steinLaterne(b, { s: 1.3, gruppe: 6, glut: '#8dffcb' })); b.an(s * 10.4, H, -200, 0, () => steinLaterne(b, { s: 1.6, gruppe: 6 })); }
    // Riesenkirschbaum
    b.an(-50, H, -212, 0, () => { b.zyl(0, .3, 0, 26, .8, F.steinD, 'mauer'); b.zyl(0, .5, 0, 24.6, .7, F.gras, 'gras', { boden: true }); baum(b, { s: 3.4, dichte: 1.9, krone: 1.6 }); const n = 10; b.deko(() => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; b.block(cos(a) * 3.1, 4.2, sin(a) * 3.1, 2.2, .7, .4, '#e5d3a1', 'stoff', { ry: 90 - a * G }); if (i % 2) papierZick(b, cos(a) * 3.3, 4, sin(a) * 3.3, .7); } }); b.punkt('grossbaum', 0, .9, 8); });
    // Glockenturm (Westen) und Mondspiegel-Hof (Osten)
    b.an(-50, H, -160, 0, () => { b.block(0, .6, 0, 13, 1.2, 13, F.stein, 'mauer', { boden: true }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.stab([x * 4.6, 1, z * 4.6], [x * 3.8, 11.4, z * 3.8], .9, F.zinnober, 'lack'); b.an(0, 11.6, 0, 0, () => walmDach(b, { bx: 7.6, bz: 7.6, tx: 1.4, tz: 1.4, h: 4.6, hub: 1.7, farbe: F.dachG, saum: F.gold })); b.deko(() => { b.block(0, 11.2, 0, 9, .7, .7, F.zinnober, 'lack'); b.bewegt(0, 11, 0, 0, 'schwingen', { name: 'tempelglocke', ax: .5, v: .7 }, () => glocke(b, 2.6, '龍')); b.stab([5.4, 5.6, 0], [2.7, 5.6, 0], .8, F.holz, 'holz'); }); b.punkt('tempelglocke', 0, 1.2, 5); });
    b.an(48, H, -168, 0, () => { b.zyl(0, .15, 0, 30, .4, '#e6dfd0', 'sand', { boden: true, glut: 1 }); b.punkt('spiegelhof', 0, .4, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257 + .4; fels(b, cos(a) * 14.4, 0, sin(a) * 14.4, 1.6 + (i % 2), { moos: i % 2 === 0 }); } });
    for (const [x, z, s] of [[64, -186, 1.3], [-68, -186, 1.2], [70, -262, 1.4], [-66, -262, 1.4], [26, -268, 1.3], [-28, -270, 1.2], [68, -152, 1.2], [-64, -146, 1.1]]) b.an(x, H, z, 0, () => baum(b, { s, dichte: .7 }));
    for (const [x, z, s] of [[-72, -228, 1.3], [74, -214, 1.2], [-20, -252, 1], [22, -256, 1.1], [58, -148, 1]]) b.an(x, H, z, 0, () => kiefer(b, { s }));
    for (let i = 0; i < 30; i++) { const a = b.zufall() * 6.283, x = cos(a) * (58 + b.zufall() * 12), z = -214 + sin(a) * 66; if (z > -146 || abs(x) < 16 || hypot(x - 48, z + 168) < 21 || hypot(x - 66, z + 258) < 12 || (z > -204 && z < -184 && abs(x) < 48)) continue; if (i % 2) busch(b, x, H, z, 2 + b.zufall() * 1.4, i % 4 === 1 ? ['#d85a86', '#e87aa0', '#5c9650'] : undefined); else grasbueschel(b, x, H, z, 1.4); }
    // niedrige Brüstung am Rand
    for (const [x0, z0, x1, z1] of [[-41, -139.6, -9, -139.6], [9, -139.6, 41, -139.6], [-75.4, -256, -75.4, -174], [75.4, -256, 75.4, -174]]) { const L = hypot(x1 - x0, z1 - z0), r = Math.atan2(-(z1 - z0), x1 - x0) * G; b.an((x0 + x1) / 2, H, (z0 + z1) / 2, r, () => { b.block(0, 1.3, 0, L, .4, .6, F.zinnober, 'lack', { koll: false }); b.block(0, 2.4, 0, L, .34, .5, F.zinnober, 'lack', { koll: false }); b.block(0, 1.6, 0, L, 3.4, .5, F.zinnober, 'glatt', { t: 1, name: 'Wand', ...S }); b.deko(() => { const n = max(2, round(L / 6)); for (let i = 0; i <= n; i++) { b.block(-L / 2 + i * L / n, 1.5, 0, .6, 3, .6, F.zinnober, 'lack'); b.kugel(-L / 2 + i * L / n, 3.3, 0, .6, F.gold, 'gold', S); } }); }); }
    // Miko erklärt das Ritual
    b.an(5.6, H + .2, -152, -18, () => { figur(b, 'miko', LEUTE.miko(), 0, 0, 0, 0); b.punkt('miko', 0, 0, 0); b.punkt('miko:vor', 0, 0, 6, 180); });
    b.deko(() => { for (const [x, z] of [[-26, -172], [26, -172], [0, -196]]) b.funken(x, H + 1, z, { Rate: 5, Lifetime: [3, 6], Speed: [.5, 1.6], SpreadAngle: [60, 60], Size: [[0, 0], [.3, .34], [1, 0]], Color: [[0, '#d8fff0'], [1, F.jade]], Texture: 'schein', wirbel: 1.4, flaeche: [34, 2, 26], licht: 6, weit: 140 }); });
    // Weihrauchkessel
    b.an(0, H + .1, -203.5, 0, () => { b.zyl(0, 1.4, 0, 1.2, 2.4, F.stein, 'fels'); b.zyl(0, 3.1, 0, 4, 1.6, '#6a5a3a', 'metall'); b.deko(() => { b.zyl(0, 3.95, 0, 4.3, .3, '#8a7448', 'metall'); for (let i = 0; i < 7; i++) { b.zyl(cos(i * .9) * 1.1, 4.5, sin(i * .9) * 1.1, .1, 1.3, '#7a4a2a', 'stoff', S); b.kugel(cos(i * .9) * 1.1, 5.2, sin(i * .9) * 1.1, .16, '#ff8a3a', 'neon', S); } b.funken(0, 5, 0, { Rate: 5, Lifetime: [3, 5], Speed: [1.4, 2.2], SpreadAngle: [6, 6], Size: [[0, .5], [1, 3.6]], Color: '#d8d4e4', Transparency: [[0, .66], [1, 1]], LightEmission: 0, Texture: 'rauch', wirbel: .8, weit: 130 }); }); });
  });
}
export function tempel(b) { berg(b); treppe(b); siegeltor(b); halle(b); pagode(b); ritualkreis(b); hof(b); }
export { mische, min, zw, rundLaterne };
