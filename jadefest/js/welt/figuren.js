// Figuren im Roblox-Maß (rund 5,3 Studs): Spielfigur, fünf Questgeber, Händler, Festgäste, Oni-Wachen, Miko.
// Jede Figur hat bewegte Gruppen (Rumpf, Kopf, Arme, Beine); im Roblox-Paket sind das Modelle mit denselben Bewegungen.
import { mische } from '../bau.js';
import { F } from './bausteine.js';
const ruhig = (b) => b.zufall() * 6;

// Grundkörper. k: Farben und Formen; bau: Funktionen für Extras je Glied
export function figur(b, name, k, x = 0, y = 0, z = 0, ry = 0) {
  const ph = ruhig(b), n = (g) => `${name}:${g}`, H = k.haut || '#f2c49b', A = k.art || {};
  const S = { schatten: false };
  b.deko(() => b.bewegt(x, y, z, ry, 'schweben', { name: n('wurzel'), h: 0, v: 1 }, () => {
    // Beine oder Gewand
    if (k.rock) {
      b.block(0, 1.25, 0, 1.9, 2.3, 1.2, k.rock, 'stoff'); b.keil(0, 1.1, .82, 1.9, 2.1, .45, k.rock, 'stoff', { ry: 180 }); b.keil(0, 1.1, -.82, 1.9, 2.1, .45, k.rock, 'stoff');
      if (k.saum) b.block(0, .28, 0, 1.96, .34, 1.98, k.saum, 'stoff', S); b.block(.18, 1.25, .66, .16, 2.2, .1, mische(k.rock, '#000000', .22), 'stoff', S);
      for (const s of [-1, 1]) b.block(s * .45, .14, .3, .6, .28, 1.2, k.schuh || F.holzD, 'holz');
    } else for (const s of [-1, 1]) b.bewegt(s * .5, 2, 0, 0, 'schwingen', { name: n(s < 0 ? 'beinL' : 'beinR'), ax: 0 }, () => { b.block(0, -.95, 0, .94, 1.9, .96, k.hose || '#2a4f8a', 'stoff'); b.block(0, -1.82, .08, .98, .4, 1.16, k.schuh || '#33241c', 'glatt'); if (k.bein) k.bein(b, s); });
    b.bewegt(0, 2, 0, 0, 'schweben', { name: n('rumpf'), h: .045, v: 1.9, ph }, () => {
      b.block(0, 1, 0, 2, 2, 1.02, k.oben || F.rot, 'stoff');
      if (k.kragen) { for (const s of [-1, 1]) b.block(s * .34, 1.45, .53, .24, 1.25, .08, k.kragen, 'stoff', { rz: s * -26, ...S }); }
      if (k.guertel) { b.block(0, .34, 0, 2.08, k.obi ? .85 : .34, 1.12, k.guertel, 'stoff'); if (k.obi) { b.block(0, .34, .58, 2.0, .18, .06, k.obi, 'stoff', S); b.block(0, .5, -.75, 1.3, .9, .4, k.guertel, 'stoff'); } }
      if (A.rumpf) A.rumpf(b);
      for (const s of [-1, 1]) b.bewegt(s * 1.48, 1.78, 0, 0, ...(s < 0 ? k.armL || ['schwingen', { ax: 2.5, v: 1.9, ph }] : k.armR || ['schwingen', { ax: 2.5, v: 1.9, ph: ph + 1 }]).map((v, i) => i ? { ...v, name: n(s < 0 ? 'armL' : 'armR') } : v), () => {
        if (k.aermel) { b.block(0, -.62, 0, .96, 1.5, 1, k.aermel, 'stoff'); b.block(0, -1.05, -.16, 1.04, 1.1, 1.5, k.aermel, 'stoff'); if (k.saum) b.block(0, -1.56, -.16, 1.08, .16, 1.54, k.saum, 'stoff', S); b.block(0, -1.7, .12, .6, .5, .62, H, 'glatt'); }
        else { b.block(0, -.32, 0, .98, 1.1, 1, k.oben || F.rot, 'stoff'); b.block(0, -1.25, 0, .9, 1.2, .92, H, 'glatt'); if (k.band) b.block(0, -1.35, 0, .96, .36, .98, k.band, 'stoff', S); }
        const f = s < 0 ? A.armL : A.armR; if (f) f(b);
      });
      b.bewegt(0, 2, 0, 0, 'schwingen', { name: n('kopf'), ax: 1.2, ay: 5, v: .7, ph }, () => {
        b.zyl(0, .06, 0, .7, .3, H, 'glatt'); b.block(0, .74, 0, 1.24, 1.2, 1.2, H, 'glatt');
        if (!k.maske) { for (const s of [-1, 1]) { b.block(s * .27, .8, .61, .15, .26, .05, '#221a22', 'glatt', S); b.block(s * .3, .86, .635, .05, .07, .03, '#ffffff', 'glatt', S); if (k.braue !== null) b.block(s * .28, 1.03, .615, .28, .07, .05, k.braue || k.haar || '#3a2620', 'glatt', { rz: s * (k.streng ? 13 : -9), ...S }); b.block(s * .44, .56, .605, .18, .1, .03, '#f09a8c', 'glatt', S); } if (k.lachen) { b.block(0, .43, .61, .3, .1, .05, '#7a2a2a', 'glatt', S); b.block(0, .465, .625, .24, .04, .04, '#fff6ec', 'glatt', S); for (const s of [-1, 1]) b.block(s * .185, .475, .61, .11, .06, .05, '#7a2a2a', 'glatt', { rz: s * 38, ...S }); } else b.block(0, .47, .61, .24, .06, .05, '#8a4a40', 'glatt', S); }
        if (k.haar) { b.block(0, 1.32, -.04, 1.34, .34, 1.34, k.haar, 'glatt'); b.block(0, .92, -.56, 1.34, .9, .32, k.haar, 'glatt'); for (const s of [-1, 1]) b.block(s * .62, 1.02, -.12, .16, .62, 1.05, k.haar, 'glatt', S); b.block(-.2, 1.2, .6, .8, .2, .18, k.haar, 'glatt', { rz: 7, ...S }); b.block(.38, 1.17, .6, .5, .2, .18, k.haar, 'glatt', { rz: -14, ...S }); }
        if (A.kopf) A.kopf(b);
      });
    });
  }));
}

const katana = (b, x, y, z, l, rx = 0, rz = 0, glut = 0) => b.an(x, y, z, 0, () => { b.stab([0, 0, 0], [0, .9, 0], .17, '#20242e', 'stoff', { eckig: true, breit: .2 }); b.zyl(0, .95, 0, .5, .1, F.gold, 'gold'); b.block(0, 1 + l / 2, 0, .1, l, .26, glut ? '#ff9a4a' : '#dfe8f4', glut ? 'neon' : 'metall', { glut }); b.keil(0, 1 + l + .16, 0, .1, .34, .26, glut ? '#ffd08a' : '#f4f9ff', glut ? 'neon' : 'metall', { glut }); }, rx, rz);
export { katana };

export const LEUTE = {
  akari: () => ({
    haut: '#f6cfa9', haar: '#3a2230', oben: '#f07a2a', rock: '#f07a2a', aermel: '#f6923f', saum: '#fff0cf', kragen: '#fff0cf', guertel: '#7a2430', obi: F.gold, lachen: true,
    armR: ['schwingen', { x0: -62, ax: 4, v: 1.4 }],
    art: {
      kopf: (b) => { b.kugel(-.42, 1.72, -.2, .72, '#3a2230', 'glatt'); b.kugel(.42, 1.72, -.2, .72, '#3a2230', 'glatt'); for (const s of [-1, 1]) { b.stab([s * .3, 1.8, -.1], [s * .98, 2.12, .1], .07, F.gold, 'gold'); b.kugel(s * 1, 2.14, .1, .24, F.papierR, 'neon', { glut: .7 }); } b.oval(.6, 1.5, .5, .34, .34, .16, '#ffd36a', 'glatt'); },
      rumpf: (b) => { for (const [x, y] of [[-.6, .95], [.65, 1.5], [.55, .85]]) b.zyl(x, y, .53, .36, .06, '#ffd98a', 'stoff', { achse: 'z', schatten: false }); },
      armR: (b) => { b.stab([0, -1.75, .1], [0, -1.6, 2.1], .12, F.holzD, 'holz'); b.bewegt(0, -1.6, 2.05, 0, 'schwingen', { x0: 62, ax: 4, az: 6, v: 1.8 }, () => { b.stab([0, 0, 0], [0, -.35, 0], .05, F.lack, 'glatt'); b.oval(0, -.85, 0, .9, 1.05, .9, F.papier, 'papier', { glut: 1.25 }); b.zyl(0, -.38, 0, .5, .12, F.lack, 'lack'); b.zyl(0, -1.34, 0, .5, .12, F.lack, 'lack'); }); },
    },
  }),
  hayato: () => ({
    haut: '#c98e63', haar: null, braue: '#d9d4ce', oben: '#39404f', hose: '#2b2f3a', schuh: '#1d1a1c', guertel: '#7a4a2a', band: '#7a4a2a', streng: true,
    armR: ['schlag', { von: -30, bis: -150, v: .55 }], armL: ['schwingen', { x0: -58, ax: 2, v: 1.1 }],
    art: {
      kopf: (b) => { b.block(0, 1.2, 0, 1.32, .3, 1.28, F.weiss, 'stoff'); b.zyl(0, 1.2, .66, .26, .06, F.rot, 'stoff', { achse: 'z' }); b.stab([.1, 1.2, -.66], [.5, .8, -1], .16, F.weiss, 'stoff'); b.stab([-.1, 1.2, -.66], [-.3, .72, -1], .16, F.weiss, 'stoff'); b.block(0, 1.42, -.08, 1.2, .26, 1.1, '#d9d4ce', 'glatt'); b.block(0, .24, .5, 1.1, .5, .36, '#d9d4ce', 'glatt'); b.keil(0, -.24, .5, .9, .5, .34, '#d9d4ce', 'glatt', { rx: 180 }); b.kugel(0, 1.74, -.3, .5, '#d9d4ce', 'glatt'); },
      rumpf: (b) => { b.block(0, .55, .56, 1.7, 2.3, .14, '#6b4326', 'stoff'); b.block(-.6, 1.72, .54, .24, .7, .1, '#6b4326', 'stoff'); b.block(.6, 1.72, .54, .24, .7, .1, '#6b4326', 'stoff'); b.block(0, .62, .65, .9, .5, .06, '#54331d', 'stoff'); },
      armR: (b) => { b.stab([0, -1.75, -.5], [0, -1.75, 1.5], .2, F.holzH, 'holz'); b.block(0, -1.75, 1.6, .72, 1.25, .7, '#5b616e', 'metall'); b.block(0, -2.36, 1.6, .8, .12, .78, '#c9d2df', 'metall'); },
      armL: (b) => { b.stab([0, -1.7, .2], [0, -1.7, 1.4], .14, '#50545f', 'metall'); },
    },
  }),
  nami: () => ({
    haut: '#f4cda6', haar: '#1e3350', oben: '#1f9aa5', rock: '#1f9aa5', aermel: '#35b6bd', saum: '#e8fbff', kragen: '#e8fbff', guertel: '#0f4f6b', obi: '#ffc3d6', lachen: true,
    armR: ['schwingen', { x0: -48, ax: 7, v: 1.1 }],
    art: {
      kopf: (b) => { b.block(0, .2, -.62, 1.2, 2.3, .3, '#1e3350', 'glatt'); b.zyl(0, 1.56, -.05, 2.9, .12, '#e2c587', 'stoff'); b.zyl(0, 1.74, -.05, 2, .26, '#e2c587', 'stoff'); b.zyl(0, 1.95, -.05, 1.05, .24, '#d3b06c', 'stoff'); b.zyl(0, 1.68, -.05, 2.06, .12, '#1f9aa5', 'stoff'); for (const s of [-1, 1]) b.stab([s * .7, 1.5, 0], [s * .3, .1, .45], .06, F.rot, 'stoff'); },
      rumpf: (b) => { for (let i = 0; i < 3; i++) for (const s of [0, 1]) b.zyl(-.55 + i * .55 + s * .27, .98 + s * .22, .52, .5, .05, s ? '#8fe0e4' : '#e8fbff', 'stoff', { achse: 'z', schatten: false }); },
      armR: (b) => { b.stab([0, -1.8, .1], [0, -1.7, 1.3], .12, '#c99a5c', 'holz'); b.zyl(0, -1.65, 1.95, 1.2, .1, '#3aa0c8', 'glatt', { rx: 4 }); b.zyl(0, -1.64, 1.95, 1, .12, '#fbfdff', 'stoff', { rx: 4 }); },
    },
  }),
  genji: () => ({
    haut: '#d99e70', haar: '#17141a', oben: '#c4261d', hose: '#1d1b22', schuh: '#efe4cf', guertel: F.weiss, streng: true, lachen: true,
    armR: ['schlag', { von: -46, bis: -158, v: .8 }], armL: ['schlag', { von: -46, bis: -158, v: .8, ph: .5 }],
    art: {
      kopf: (b) => { b.block(0, 1.14, 0, 1.32, .24, 1.28, F.rot, 'stoff'); b.stab([0, 1.14, -.66], [.55, .9, -1.1], .18, F.rot, 'stoff'); b.stab([0, 1.14, -.66], [-.5, .8, -1.1], .18, F.rot, 'stoff'); for (let i = 0; i < 5; i++) b.keil(-.48 + i * .24, 1.7, -.1 - (i % 2) * .2, .26, .6, .5, '#17141a', 'glatt', { rx: -20, rz: (2 - i) * 12 }); },
      rumpf: (b) => { b.zyl(0, 1.2, -.54, 1.35, .06, F.weiss, 'stoff', { achse: 'z' }); b.block(0, 1, .53, .5, 1.9, .06, '#e3ab7c', 'glatt'); for (const s of [-1, 1]) b.block(s * .32, 1, .55, .16, 1.9, .08, F.weiss, 'stoff'); },
      armR: (b) => { b.stab([0, -1.75, -.3], [0, -1.75, 1.7], .26, '#e9cf9f', 'holz'); b.kugel(0, -1.75, 1.7, .32, '#e9cf9f', 'holz'); },
      armL: (b) => { b.stab([0, -1.75, -.3], [0, -1.75, 1.7], .26, '#e9cf9f', 'holz'); b.kugel(0, -1.75, 1.7, .32, '#e9cf9f', 'holz'); },
    },
  }),
  yumi: () => ({
    haut: '#fbe1cd', haar: '#f4f1fa', braue: null, oben: '#5a2f96', rock: '#5a2f96', aermel: '#6d3fae', saum: '#ffd6ec', kragen: '#ffd6ec', guertel: '#1f1530', obi: '#c9a2ff',
    armL: ['schwingen', { x0: -70, ax: 3, v: 1.2 }],
    art: {
      kopf: (b) => {
        for (const s of [-1, 1]) { b.keil(s * .42, 1.86, -.05, .42, .82, .34, '#f4f1fa', 'glatt', { rz: -s * 10 }); b.keil(s * .42, 1.8, .06, .24, .5, .2, '#ffb7cf', 'glatt', { rz: -s * 10 }); }
        b.block(0, .1, -.6, 1.3, 2.2, .3, '#f4f1fa', 'glatt'); for (const s of [-1, 1]) b.block(s * .66, .3, .2, .16, 1.5, .5, '#f4f1fa', 'glatt');
        // Fuchsmaske schräg am Kopf
        b.an(.62, 1.25, .35, 48, () => { b.oval(0, 0, 0, 1, 1.05, .3, '#ffffff', 'lack'); b.oval(0, -.2, .16, .42, .42, .36, '#ffffff', 'lack'); b.kugel(0, -.2, .34, .12, '#20141e', 'glatt'); for (const s of [-1, 1]) { b.keil(s * .32, .58, 0, .24, .44, .2, '#ffffff', 'lack', { rz: -s * 12 }); b.block(s * .24, .06, .16, .3, .08, .06, F.rot, 'neon', { rz: s * 20, glut: .6 }); b.block(s * .3, -.24, .13, .22, .05, .06, F.rot, 'glatt', { rz: -s * 14 }); } b.block(0, .28, .14, .1, .24, .05, F.rot, 'glatt'); }, -8, 0);
      },
      rumpf: (b) => { for (let i = 0; i < 3; i++) b.bewegt((i - 1) * .3, .2, -.7, (i - 1) * 26, 'schwingen', { x0: 34, ax: 7, ay: 9, v: 1.3, ph: i * 1.4 }, () => { b.oval(0, .1, -.5, .6, .6, 1.4, '#f4f1fa', 'glatt'); b.bewegt(0, .15, -1.05, 0, 'schwingen', { x0: 24, ax: 10, ay: 10, v: 1.3, ph: i * 1.4 - .8 }, () => { b.oval(0, 0, -.55, .76, .76, 1.5, '#ffffff', 'glatt'); b.oval(0, 0, -1.2, .5, .5, .8, '#c79bff', 'neon', { glut: .55 }); }); }); },
      armL: (b) => { b.kugel(0, -1.9, .75, .46, '#b07cff', 'neon', { glut: 1.3 }); b.funken(0, -1.8, .75, { Rate: 9, Lifetime: [.5, 1], Speed: [.6, 1.4], SpreadAngle: [14, 14], Size: [[0, .5], [1, 0]], Color: [[0, '#d9b5ff'], [1, '#7a3cff']], Transparency: [[0, .2], [1, 1]], Texture: 'feuer', RotSpeed: [-60, 60], weit: 60 }); },
    },
  }),
  miko: () => ({
    haut: '#fbe1cd', haar: '#15151f', oben: '#fdfaf2', rock: '#c4261d', aermel: '#fdfaf2', saum: '#c4261d', kragen: '#c4261d', guertel: '#c4261d',
    armR: ['schwingen', { x0: -55, ax: 5, az: 4, v: 1 }],
    art: {
      kopf: (b) => { b.block(0, -.2, -.62, 1.15, 3, .3, '#15151f', 'glatt'); b.block(0, -.6, -.62, .5, .4, .42, F.weiss, 'stoff'); b.zyl(0, 1.5, 0, 1.36, .2, F.gold, 'gold'); for (let i = 0; i < 5; i++) b.block(-.48 + i * .24, 1.78 - Math.abs(i - 2) * .1, .58, .09, .5, .07, F.gold, 'gold', { rz: (2 - i) * 11 }); b.kugel(0, 1.52, .66, .26, F.jade, 'neon', { glut: 1.1 }); for (const s of [-1, 1]) b.stab([s * .72, 1.4, .1], [s * .78, .5, .16], .07, F.gold, 'gold'); },
      armR: (b) => { b.stab([0, -1.75, 0], [0, -1.6, 1.2], .13, F.gold, 'gold'); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const a = j * 1.57 + i * .5, r = .34 - i * .07; b.kugel(Math.cos(a) * r, -1.6 + Math.sin(a) * r, .85 + i * .3, .22, F.goldH, 'gold', { schatten: false }); } },
    },
  }),
};
// Tanuki Ponta, Händler im Jade-Laden (kein Mensch: eigener Bau)
export function tanuki(b, x, y, z, ry) {
  const f = '#8a6242', h = '#e8cfa6', d = '#3f2c22', ph = 1.3, n = (g) => 'ponta:' + g, S = { schatten: false };
  b.deko(() => b.bewegt(x, y, z, ry, 'schweben', { name: n('wurzel'), h: 0 }, () => {
    for (const s of [-1, 1]) { b.oval(s * .62, .35, .3, .95, .7, 1.4, d, 'glatt'); }
    b.bewegt(0, .4, 0, 0, 'schweben', { name: n('rumpf'), h: .06, v: 1.6, ph }, () => {
      b.oval(0, 1.35, 0, 2.9, 3, 2.5, f, 'stoff'); b.oval(0, 1.25, .42, 2.3, 2.45, 2, h, 'stoff'); b.block(0, 1.75, 1.32, .16, .16, .1, d, 'glatt', S); b.zyl(0, 2.35, .05, 2.3, .42, F.jadeD, 'stoff', { rx: 6 }); b.kugel(0, 2.15, 1.2, .5, F.goldH, 'gold');
      b.bewegt(0, .7, -1.1, 0, 'schwingen', { ay: 14, v: 1.6, ph }, () => { b.oval(0, .5, -.7, .95, .95, 1.7, f, 'stoff', { rx: 38 }); b.oval(0, 1.05, -1.3, .8, .8, .8, d, 'stoff', { rx: 38 }); });
      for (const s of [-1, 1]) b.bewegt(s * 1.25, 1.95, 0, 0, 'schwingen', { name: n(s < 0 ? 'armL' : 'armR'), x0: s < 0 ? -40 : -95, ax: s < 0 ? 5 : 9, v: s < 0 ? 1.4 : 2.2, z0: s * 16, ph }, () => { b.oval(0, -.75, 0, .72, 1.75, .74, f, 'stoff'); b.kugel(0, -1.55, 0, .66, d, 'glatt'); if (s > 0) { b.zyl(0, -1.8, .28, .95, .16, F.jadeH, 'jade', { achse: 'z', glut: .7 }); b.block(0, -1.8, .37, .3, .3, .05, F.jadeD, 'glatt'); } });
      b.bewegt(0, 2.65, .05, 0, 'schwingen', { name: n('kopf'), ax: 2, ay: 7, az: 3, v: .9, ph }, () => {
        b.oval(0, .75, 0, 2.15, 1.85, 1.8, f, 'stoff'); b.oval(0, .45, .5, 1.45, 1.15, 1.15, h, 'stoff'); for (const s of [-1, 1]) { b.oval(s * .55, .82, .72, .8, .56, .45, d, 'stoff', { rz: s * -24, ry: s * 22 }); b.kugel(s * .5, .86, .92, .26, '#ffffff', 'glatt'); b.kugel(s * .49, .86, 1.0, .18, '#1a1418', 'glatt'); b.kugel(s * .82, 1.62, -.05, .72, d, 'stoff'); b.kugel(s * .82, 1.6, .14, .42, '#c79a7a', 'stoff'); }
        b.oval(0, .6, 1.02, .4, .28, .26, '#1a1418', 'lack'); b.block(0, .28, 1.0, .5, .08, .08, '#5a3020', 'glatt');
        // Strohhut und das berühmte Blatt
        b.zyl(0, 1.72, -.1, 2.7, .12, '#dcbc78', 'stoff', { rx: -8 }); b.zyl(0, 1.92, -.12, 1.8, .3, '#dcbc78', 'stoff', { rx: -8 }); b.zyl(0, 2.16, -.16, 1, .28, '#cfa961', 'stoff', { rx: -8 }); b.oval(.1, 2.42, .0, .95, .1, .6, '#58a04a', 'glatt', { rz: 14, ry: 24 }); b.stab([.45, 2.5, .15], [.72, 2.72, .28], .07, '#3f7a38', 'glatt');
      });
    });
  }));
}
// Festgast im Yukata
export function gast(b, i, x, y, z, ry) {
  const T = [['#33558f', '#dfe9ff', F.rot], ['#b84a5e', '#ffe0d6', '#2a3a6a'], ['#3d7a5a', '#e4f7dc', '#c98a2a'], ['#7a4a94', '#f3dcff', '#e0b04a'], ['#c9803a', '#fff0d0', '#5a2430'], ['#2f3f5a', '#c8d6ea', '#b8412f'], ['#d8d0c0', '#8a2c34', '#8a2c34'], ['#5a8aa8', '#f0faff', '#e87a94']][i % 8], H = ['#f2c49b', '#d9a072', '#a8714a', '#f7d9b8'][i % 4], P = ['#1c1a22', '#4a2f22', '#6a3a26', '#2a2430', '#8a5a34'][i % 5];
  figur(b, 'gast' + i, { haut: H, haar: P, oben: T[0], rock: T[0], aermel: T[0], saum: T[1], kragen: T[1], guertel: T[2], lachen: i % 2 === 0, armR: i % 3 === 0 ? ['schwingen', { x0: -78, ax: 6, v: 1.3, ph: i }] : ['schwingen', { x0: i % 3 === 1 ? -36 : 0, ax: 4, v: 1.6, ph: i }],
    art: { kopf: i % 4 === 1 ? (q) => { q.kugel(0, 1.75, -.3, .8, P, 'glatt'); q.stab([-.5, 1.7, -.3], [.6, 1.9, -.3], .07, F.gold, 'gold'); } : i % 4 === 2 ? (q) => { q.an(.4, 1.4, .3, 30, () => { q.oval(0, 0, .1, .8, .85, .22, '#ffffff', 'lack'); for (const s of [-1, 1]) q.block(s * .2, .05, .22, .22, .06, .04, F.rot, 'glatt', { rz: s * 18 }); }, -24); } : null,
      armR: i % 3 === 0 ? (q) => { q.stab([0, -1.75, 0], [0, -1.6, .9], .07, F.holzH, 'holz'); if (i % 2) for (let j = 0; j < 3; j++) q.kugel(0, -1.62 + .01 * j, .55 + j * .28, .32, ['#ffc9d9', '#fff6e8', '#a9cf86'][j], 'glatt'); else q.oval(0, -1.6, 1.15, .5, .5, .5, '#d62a20', 'lack'); } : i % 3 === 1 ? (q) => { q.zyl(0, -1.9, .35, .9, .06, T[1], 'stoff', { achse: 'x' }); q.stab([0, -1.5, .1], [0, -1.9, .35], .08, F.holzH, 'holz'); } : null } }, x, y, z, ry);
}
// Oni-Wache für den Schattenpfad
export function oni(b, name, farbe = '#b8322a') {
  figur(b, name, { haut: farbe, haar: '#17121c', braue: '#17121c', streng: true, oben: '#2a2230', hose: '#e0b34a', schuh: '#1a151c', guertel: F.gold, band: F.lack,
    armR: ['schwingen', { x0: -64, ax: 2, v: 1.5 }], armL: ['schwingen', { x0: -18, ax: 6, v: 2.4 }],
    bein: (b) => { for (const y of [-.5, -1.1]) b.block(0, y, 0, .97, .2, .99, '#2a2018', 'stoff', { schatten: false }); },
    art: {
      kopf: (b) => { for (const s of [-1, 1]) { b.stab([s * .4, 1.3, .2], [s * .62, 1.85, .28], .3, '#f3e3b8', 'glatt'); b.stab([s * .62, 1.85, .28], [s * .56, 2.3, .34], .18, '#f3e3b8', 'glatt'); b.keil(s * .24, .4, .66, .12, .26, .1, '#ffffff', 'glatt'); b.block(s * .27, .8, .64, .2, .16, .05, '#ffd34a', 'neon', { glut: 1 }); } },
      rumpf: (b) => { b.block(0, 1.35, 0, 2.3, 1, 1.24, '#4a3a52', 'lack'); for (const s of [-1, 1]) b.block(s * 1.5, 1.95, 0, 1.2, .3, 1.35, '#4a3a52', 'lack', { rz: -s * 14 }); b.zyl(0, 1.3, .64, .7, .08, F.gold, 'gold', { achse: 'z' }); },
      armR: (b) => { b.stab([0, -1.75, -.6], [0, -1.75, 2.3], .15, F.lack, 'holz'); b.bewegt(0, -1.75, 2.25, 0, 'schwingen', { x0: 64, ax: 3, az: 4, v: 2 }, () => { b.oval(0, -.75, 0, .95, 1.1, .95, '#ff8a3a', 'papier', { glut: 1.4 }); b.zyl(0, -.2, 0, .5, .12, F.lack, 'lack'); b.zyl(0, -1.3, 0, .5, .12, F.lack, 'lack'); }); },
    } });
}
// Spielfigur der Vorschau (in Roblox ist es der eigene Avatar)
export function spielfigur(b) {
  const S = { schatten: false };
  figur(b, 'ich', { haut: '#f5c79a', haar: '#5a3218', oben: '#ffc83d', hose: '#2a5bd7', schuh: '#f4f1ea', lachen: true,
    armL: ['schwingen', { ax: 0 }], armR: ['schwingen', { ax: 0 }],
    art: { rumpf: (b) => { b.zyl(0, 1.12, .52, 1.05, .08, '#38c793', 'glatt', { achse: 'z', ...S }); b.zyl(0, 1.12, .55, .8, .08, '#0f6f50', 'glatt', { achse: 'z', ...S }); b.block(0, 1.12, .6, .3, .3, .05, '#a4ffd8', 'neon', { rz: 45, glut: .5, ...S }); },
      kopf: (b) => { b.block(0, 1.42, 0, 1.42, .42, 1.4, '#2a5bd7', 'stoff'); b.zyl(0, 1.58, 0, 1.3, .4, '#2a5bd7', 'stoff'); b.block(0, 1.3, .88, 1.2, .12, .7, '#1f46ab', 'stoff', { rx: 8 }); b.kugel(0, 1.82, 0, .22, '#ffc83d', 'glatt'); } } });
}
