// Die Hüter der drei neuen Gebiete: Fuchspriester Kohaku, Wirtin Haruko und Shogun Takemori mit seiner Geisterrüstung
import { mische } from '../bau.js';
import { F } from './bausteine.js';
import { figur, katana } from './figuren.js';
const S = { schatten: false };

export const HUETERLEUTE = {
  kohaku: () => ({
    haut: '#f7dcc0', haar: '#e9e4f2', braue: '#c9bfe0', oben: '#f7f3ea', rock: '#2f6b5c', aermel: '#fbf8f0', saum: '#ff7a4a', kragen: '#2f6b5c', guertel: '#ff7a4a', obi: F.gold,
    armR: ['schwingen', { x0: -52, ax: 4, v: 1.1 }],
    art: {
      kopf: (b) => {
        for (const s of [-1, 1]) { b.keil(s * .42, 1.84, -.05, .44, .86, .34, '#e9e4f2', 'glatt', { rz: -s * 12 }); b.keil(s * .42, 1.78, .06, .24, .5, .2, '#ff9a6a', 'glatt', { rz: -s * 12 }); b.block(s * .34, .62, .62, .3, .05, .04, F.rot, 'glatt', { rz: s * 12, ...S }); }
        b.block(0, .2, -.6, 1.2, 2, .3, '#e9e4f2', 'glatt'); b.zyl(0, 1.36, 0, 1.4, .14, F.rot, 'stoff');
      },
      rumpf: (b) => { for (let i = 0; i < 5; i++) b.bewegt((i - 2) * .26, .2, -.7, (i - 2) * 24, 'schwingen', { x0: 40, ax: 6, ay: 8, v: 1.1, ph: i * 1.1 }, () => { b.oval(0, .1, -.6, .56, .56, 1.6, '#f4f1fa', 'glatt'); b.oval(0, .2, -1.4, .5, .5, .8, '#7dffd0', 'neon', { glut: .6 }); }); for (let i = 0; i < 7; i++) b.kugel(-.6 + i * .2, 1.7 - Math.abs(3 - i) * -.1 - .5, .58, .2, i % 2 ? F.jade : F.rot, 'lack', S); },
      armR: (b) => { b.stab([0, -1.75, -1.4], [0, -1.75, 2.4], .15, F.holzD, 'holz'); b.zyl(0, -1.75, 2.6, 1, .12, F.gold, 'gold', { achse: 'x' }); for (const s of [-1, 1]) b.kugel(s * .1, -2.2, 2.7, .3, F.gold, 'gold', S); b.kugel(0, -1.75, 2.6, .42, '#7dffd0', 'neon', { glut: 1.1 }); },
    },
  }),
  haruko: () => ({
    haut: '#f6cfa9', haar: '#5a2f22', oben: '#b8412f', rock: '#b8412f', aermel: '#c9543c', saum: '#ffe6c4', kragen: '#ffe6c4', guertel: '#f0c25a', obi: '#7a2430', lachen: true,
    armR: ['schwingen', { x0: -66, ax: 4, v: 1.3 }],
    art: {
      kopf: (b) => { b.kugel(0, 1.86, -.2, 1, '#5a2f22', 'glatt'); b.stab([-.7, 1.9, -.2], [.7, 2.1, -.2], .08, F.gold, 'gold'); for (let i = 0; i < 5; i++) b.oval(.62, 1.6 + Math.sin(i * 1.26) * .16, .1 + Math.cos(i * 1.26) * .16, .2, .24, .24, '#ff8a4a', 'glatt', S); },
      rumpf: (b) => { b.block(0, .2, .6, 1.3, 1.7, .08, '#fff4df', 'stoff'); b.schrift(0, .3, .65, .9, .9, '湯', { farbe: '#b8412f', art: 'kanji' }); for (const [x, y] of [[-.7, 1.4], [.7, .9], [-.75, .75]]) for (let i = 0; i < 5; i++) b.oval(x + Math.cos(i * 1.26) * .12, y + Math.sin(i * 1.26) * .12, .53, .14, .14, .04, '#ffb36a', 'stoff', S); },
      armR: (b) => { b.zyl(0, -1.85, .9, 1.5, .5, F.holzH, 'bretter'); b.zyl(0, -1.62, .9, 1.3, .08, '#8fe6ff', 'glas', S); b.funken(0, -1.4, .9, { Rate: 5, Lifetime: [.9, 1.6], Speed: [.8, 1.6], SpreadAngle: [14, 14], Size: [[0, .3], [1, 1.1]], Color: '#ffffff', Transparency: [[0, .6], [1, 1]], LightEmission: .3, Texture: 'rauch', weit: 60 }); },
    },
  }),
  shogun: (geist = false) => {
    const P = geist ? '#1d2a4a' : '#7a1620', P2 = geist ? '#2b4a86' : '#a3222a', g = geist ? { glut: .7 } : {};
    return {
      haut: geist ? '#5ab8ff' : '#d9a072', haar: '#17141a', braue: '#17141a', streng: true, oben: P, hose: '#1d1b22', schuh: '#15131a', guertel: F.gold, band: P2, maske: geist,
      armR: ['schwingen', { x0: geist ? -40 : -20, ax: 2, v: 1 }], armL: ['schwingen', { x0: geist ? -30 : -14, ax: 2, v: 1 }],
      bein: (b, s) => { b.block(0, -1.2, .1, 1.05, 1.1, 1.1, P2, 'lack'); b.block(s * .1, -.3, .2, 1.1, .9, .9, P, 'lack', { rz: s * 4 }); },
      art: {
        kopf: (b) => {
          b.oval(0, 1.3, -.05, 1.8, 1.3, 1.8, P, 'lack'); b.zyl(0, .98, -.05, 2.1, .16, F.gold, 'gold'); for (let i = 0; i < 3; i++) b.block(0, .8 - i * .24, -.62 - i * .1, 1.7 + i * .2, .26, .5, i % 2 ? P2 : P, 'lack'); for (const s of [-1, 1]) { b.block(s * .82, .7, -.1, .2, .7, .9, P2, 'lack', { rz: s * 16 }); b.stab([s * .16, 1.4, .8], [s * .74, 2.2, .86], .16, F.goldH, 'gold'); b.stab([s * .74, 2.2, .86], [s * .82, 2.9, .74], .11, F.goldH, 'gold'); }
          b.zyl(0, 1.5, .82, .5, .12, geist ? '#7de0ff' : F.rot, geist ? 'neon' : 'gold', { achse: 'z', glut: 1 });
          if (geist) { b.block(0, .42, .56, 1.1, .7, .3, '#0f1424', 'lack'); for (const s of [-1, 1]) { b.block(s * .28, .84, .62, .3, .12, .06, '#c8f4ff', 'neon', { rz: s * 14, glut: 2 }); b.keil(s * .3, .3, .74, .12, .26, .1, '#ffffff', 'glatt'); } } else b.block(0, .26, .6, .7, .3, .14, '#17141a', 'glatt');
        },
        rumpf: (b) => {
          b.block(0, 1.2, 0, 2.3, 1.5, 1.3, P, 'lack', g); for (let i = 0; i < 3; i++) { b.block(0, .7 + i * .46, .67, 2.1, .1, .06, F.gold, 'gold', S); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.block(s * (1.5 + i * .12), 2 - i * .34, 0, 1.1, .3, 1.5, i % 2 ? P2 : P, 'lack', { rz: -s * (14 + i * 8) });
          b.zyl(0, 1.3, .7, .8, .1, F.gold, 'gold', { achse: 'z' }); if (geist) { b.kugel(0, 1.3, .7, .5, '#a8ecff', 'neon', { glut: 1.8 }); b.funken(0, 1, 0, { Rate: 26, Lifetime: [.6, 1.3], Speed: [1, 3], SpreadAngle: [40, 40], Size: [[0, 1.3], [1, 0]], Color: [[0, '#d8f6ff'], [.4, '#4aa8ff'], [1, '#1a2a8a']], Transparency: [[0, .4], [1, 1]], Texture: 'feuer', RotSpeed: [-60, 60], flaeche: [2, 2, 1.4], weit: 120 }); }
          b.block(0, 1, -.9, 1.9, 2.6, .12, geist ? '#1a2a6a' : F.rot, 'stoff', { rx: 6 });
        },
        armR: (b) => { if (geist) katana(b, 0, -1.8, .2, 4.6, 78, 0, 0); },
        armL: (b) => { if (!geist) { b.stab([0, -1.75, .1], [0, -1.55, 1.1], .1, F.holzD, 'holz'); b.dreieck([0, -1.55, 1], [-.9, -1.1, 1.7], [.9, -1.1, 1.7], .06, F.gold, 'gold'); } },
      },
    };
  },
};
// Die Geisterrüstung, gegen die man im Burghof kämpft (doppelt so groß wie ein Spieler)
export function geisterRuestung(b) { figur(b, 'geist', HUETERLEUTE.shogun(true)); }
export function hueter(b, id, x, y, z, ry, vor = 7) { b.an(x, y, z, ry, () => { figur(b, id, HUETERLEUTE[id](), 0, 0, 0, 0); b.punkt(id, 0, 0, 0); b.punkt(`${id}:vor`, 0, 0, vor, 180); }); }
export { mische };
