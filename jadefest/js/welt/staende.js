// Fünf Stände der Questgeber und der Jade-Laden. Front zeigt nach +Z (zum Festplatz), Mitte bei (0,0,0)
import { mische } from '../bau.js';
import { F, rundLaterne, pendelLaterne, kette, noren, schild, walmDach, sattelDach, schirm, taiko, mitsudomoe, koi, fuchs, torii, andon, kiste, fass, bank } from './bausteine.js';
import { figur, LEUTE, tanuki, katana } from './figuren.js';
const S = { schatten: false }, PI = Math.PI;
// Theke mit Stoff
const theke = (b, w, farbe, saum, z = 2.4, h = 2.5) => { b.block(0, h / 2, z, w, h, 1.7, F.holz, 'bretter'); b.block(0, h + .1, z, w + .6, .24, 2.2, F.holzH, 'bretter'); b.deko(() => { b.block(0, h * .56, z + .92, w - .2, h * .86, .08, farbe, 'stoff', S); b.block(0, h * .16, z + .95, w - .2, .3, .08, saum, 'stoff', S); }); };
// Marke über dem Kopf des Questgebers wird im Spiel gesetzt; hier nur die Orte
const orte = (b, id, npc = [0, .5, -.4], vor = 6) => { b.punkt(id, ...npc); b.punkt(id + ':vor', 0, 0, vor, 180); };

export function standAkari(b) {
  b.zyl(0, .25, 0, 15, .5, F.holzH, 'bretter'); b.zyl(0, .1, 0, 16.4, .3, F.stein, 'fels'); theke(b, 7, '#e8722a', '#fff0cf');
  b.an(0, 0, -1.6, 0, () => { // großer Papierschirm als Dach
    b.zyl(0, 5.4, -1.5, .42, 10.8, F.holzD, 'holz'); b.deko(() => { const n = 18, r = 8.4, y = 9.6; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, c = (i + 1) / n * 2 * PI, p = [Math.cos(a) * r, y, Math.sin(a) * r - 1.5], q = [Math.cos(c) * r, y, Math.sin(c) * r - 1.5]; b.dreieck([0, y + 2.7, -1.5], p, q, .1, i % 3 ? '#f58a34' : '#fff0cf', 'papier', { licht: 1, glut: .24, schatten: true }); b.stab([0, y + 2.74, -1.5], [p[0], y + .05, p[2]], .1, F.lack, 'lack', S); b.block(...[(p[0] + q[0]) / 2, y - .24, (p[2] + q[2]) / 2], .1, .5, 2.9, '#c4501e', 'stoff', { ry: -(a + c) / 2 * 180 / PI, ...S }); } b.zyl(0, y + 2.9, -1.5, .7, .6, F.lack, 'lack'); b.kugel(0, y + 3.4, -1.5, .5, F.gold, 'gold'); });
    b.licht(0, 8, 1, '#ffa04a', 20, 1.1, 1);
  });
  // Laternen am Schirmrand
  b.deko(() => { for (let i = 0; i < 7; i++) { const a = (20 + i * 23.3) / 180 * PI, x = Math.cos(a) * 7.9, z = Math.sin(a) * 7.9 - 3.1; pendelLaterne(b, x, 9.4, z, 1.35, [F.papier, F.papierR, F.papierH][i % 3], 1, { schein: i % 2 === 0, weite: 12 }); }
    // Riesenlaterne mit Zeichen
    b.stab([-6.6, 0, -4.4], [-6.6, 9.6, -4.4], .4, F.holzD, 'holz'); b.stab([-6.6, 9.4, -4.4], [-6.6, 9.4, -1], .3, F.holzD, 'holz'); b.bewegt(-6.6, 9.3, -1.6, 24, 'schwingen', { ax: 1.6, az: 2, v: .8 }, () => rundLaterne(b, 3.6, '#ff6a36', 1, { lang: true, kanji: '灯', weite: 18, kraft: 1.1 }));
    // Werkbank: Gestelle, Papierrollen, kleine Laternen auf der Theke
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.zyl(5.6, .9 + j * .55 + 0, -3.4 + i * .0, 1.5 - Math.abs(j - 1.5) * .3, .07, F.holzH, 'holz', S); for (let i = 0; i < 6; i++) b.stab([5.6 + Math.cos(i) * .7, .6, -3.4 + Math.sin(i) * .7], [5.6 + Math.cos(i) * .7, 2.7, -3.4 + Math.sin(i) * .7], .06, F.holzH, 'holz', S);
    for (let i = 0; i < 3; i++) b.zyl(4.6, .85 + i * .02, -5 + i * .62, .5, 2.4, ['#fff0cf', '#ffb45e', '#ff7a4a'][i], 'stoff', { achse: 'x' });
    for (const [x, f, d] of [[-2.7, F.papier, .9], [-1.5, F.papierR, .7], [2.6, F.papierH, .95]]) { b.oval(x, 2.72 + d * .56, 2.5, d, d * 1.12, d, f, 'papier', { licht: 1, glut: 1 }); b.zyl(x, 2.8, 2.5, d * .6, .12, F.lack, 'lack'); b.zyl(x, 2.7 + d * 1.1, 2.5, d * .6, .12, F.lack, 'lack'); }
  });
  schild(b, 0, 11.4, 4.2, 6.6, 2.2, '灯', 'Akari · Laternen', { grund: '#7a2a16' });
  figur(b, 'akari', LEUTE.akari(), 0, .5, -.4, 0); orte(b, 'akari');
}

export function standHayato(b) {
  b.block(0, .25, -.6, 16, .5, 13, F.steinD, 'pflaster'); for (const [x, z] of [[-7, 4.6], [7, 4.6], [-7, -6], [7, -6]]) b.block(x, 4.8, z, .85, 8.8, .85, F.holzD, 'holz');
  b.an(0, 9, -.7, 0, () => sattelDach(b, { l: 17.5, t: 15, h: 4.6, farbe: '#33343c', giebel: null, wand: 1.4 }));
  b.block(0, 4.4, -6, 13.4, 8, .8, '#4a3a38', 'mauer');
  // Esse mit Glut
  b.block(-3.4, 2.1, -4, 5, 3.4, 3.4, '#5a4a48', 'mauer'); b.block(-3.4, 8.6, -4.9, 3, 12, 2.4, '#5a4a48', 'mauer'); b.deko(() => {
    b.block(-3.4, 2.4, -2.24, 2.8, 1.9, .3, '#ff6a1e', 'neon', { glut: 1.3 }); b.block(-3.4, 2.1, -2.16, 1.8, .9, .3, '#ffc24a', 'neon', { glut: 1.5 }); b.block(-3.4, 3.62, -2.2, 3.4, .5, .5, '#6b5a58', 'fels'); for (let i = 0; i < 9; i++) b.block(-4.6 + i * .3, 1.5 + (i % 3) * .1, -2.05, .42, .32, .4, i % 2 ? '#2a1c1a' : '#ff5a1a', i % 2 ? 'fels' : 'neon', { ry: i * 40, glut: .9, ...S }); b.zyl(-3.4, 14.8, -4.9, 2.2, .5, '#4a3c3a', 'fels');
    b.funken(-3.4, 2.4, -2, { Rate: 26, Lifetime: [.5, 1.1], Speed: [1.6, 3.4], SpreadAngle: [16, 16], Size: [[0, .9], [.4, .8], [1, 0]], Color: [[0, '#ffd070'], [.4, '#ff7a24'], [1, '#c41e10']], Transparency: [[0, .3], [1, 1]], Texture: 'feuer', RotSpeed: [-80, 80], flaeche: [2.4, .4, .4], weit: 110 });
    b.funken(-3.4, 2.6, -1.8, { Rate: 7, Lifetime: [.8, 1.8], Speed: [3, 6], SpreadAngle: [40, 40], Size: [[0, .14], [1, 0]], Color: [[0, '#ffe08a'], [1, '#ff5a1a']], Acceleration: [0, 2, 0], wirbel: 6, Texture: 'schein', flaeche: [2, .3, .3], weit: 90 });
    b.funken(-3.4, 15.2, -4.9, { Rate: 5, Lifetime: [4, 7], Speed: [2, 3], SpreadAngle: [8, 8], Size: [[0, 1.6], [1, 7]], Color: [[0, '#6a6470'], [1, '#a59cae']], Transparency: [[0, .55], [1, 1]], LightEmission: 0, Acceleration: [.9, .1, .3], Texture: 'rauch', RotSpeed: [-14, 14], weit: 220 });
    b.licht(-3.4, 2.6, -.8, '#ff7a2a', 19, 1.5, 0); });
  // Amboss mit glühender Klinge
  b.zyl(1.6, .95, .9, 1.7, .9, F.holzD, 'holz'); b.deko(() => { b.block(1.6, 1.6, .9, .9, .5, .7, '#3c404b', 'metall'); b.block(1.6, 2.02, .9, 2.4, .5, .95, '#4a4f5c', 'metall'); b.keil(3.1, 2.02, .9, .7, .44, .9, '#4a4f5c', 'metall', { ry: -90, rx: 0 }); b.block(1.3, 2.32, .9, 2.6, .09, .28, '#ffa04a', 'neon', { glut: 1.4 }); b.funken(1.5, 2.4, .9, { Rate: 10, Lifetime: [.25, .55], Speed: [5, 10], SpreadAngle: [70, 70], Size: [[0, .13], [1, 0]], Color: [[0, '#fff0b0'], [1, '#ff7a1a']], Acceleration: [0, -26, 0], Texture: 'schein', weit: 70 }); });
  b.block(5.3, .95, -1.4, 2, 1.1, 3.8, F.holz, 'bretter'); b.block(5.3, 1.42, -1.4, 1.6, .2, 3.4, '#3f8fa8', 'glas', { t: .25, koll: false });
  // Schwertständer und gekreuzte Klingen
  b.deko(() => { for (const x of [3.4, 6.2]) b.block(x, 4.7, -5.4, .3, 3, .4, F.holzD, 'holz'); for (let i = 0; i < 4; i++) { b.zyl(4.8, 3.6 + i * .72, -5.15, .18, 4.4, ['#1c2030', '#6a1a1a', '#1a3a2c', '#2a1a40'][i], 'lack', { achse: 'x' }); b.zyl(3.05, 3.6 + i * .72, -5.15, .46, .1, F.gold, 'gold', { achse: 'x' }); }
    b.an(0, 12.4, 6.9, 0, () => { b.zyl(0, .3, -.1, 3.6, .3, '#1d2130', 'lack', { achse: 'z' }); b.zyl(0, .3, .08, 3.2, .1, '#c9d2df', 'metall', { achse: 'z' }); katana(b, -2.5, -2, .3, 4.4, 0, -46); katana(b, 2.5, -2, .42, 4.4, 0, 46); }); });
  schild(b, 0, 8.3, 5.6, 6.6, 2, '刀', 'Hayato · Klingen', { grund: '#23252e' }); pendelLaterne(b, -7, 8.6, 5.4, 1.5, F.papierR, 0); pendelLaterne(b, 7, 8.6, 5.4, 1.5, F.papierR, 0);
  figur(b, 'hayato', LEUTE.hayato(), 1.6, .5, -1, 0); orte(b, 'hayato', [1.6, .5, -1], 7);
}

export function standNami(b) {
  b.block(0, .25, 0, 16, .5, 12, F.holzH, 'bretter'); for (const [x, z, h] of [[-7.4, 4.2, 7.2], [7.4, 4.2, 7.2], [-7.4, -5, 9.8], [7.4, -5, 9.8]]) b.block(x, h / 2, z, .5, h, .5, F.holz, 'holz');
  b.deko(() => { // gestreiftes Sonnendach, Wellenkante
    for (let i = 0; i < 10; i++) { const x = -7.2 + i * 1.6, f = i % 2 ? '#f4fbff' : '#2f8fc4'; b.stab([x, 9.9, -5.4], [x, 7.2, 5.6], .16, f, 'stoff', { eckig: true, breit: 1.62, schatten: true }); b.zyl(x, 7.0, 5.7, 1.6, .14, f, 'stoff', { achse: 'z' }); }
    b.block(0, 5.2, -5.2, 14.6, 7, .16, '#1b5f88', 'stoff'); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = -6 + i * 2 + (r % 2), y = 3 + r * 1.2; if (x > 7) continue; for (const [d, f, z] of [[2, '#bfeaf5', 0], [1.5, '#1b6f9c', .02], [1, '#bfeaf5', .04], [.5, '#1b6f9c', .06]]) b.zyl(x, y, -5.06 + z + r * -.03, d, .06, f, 'stoff', { achse: 'z', ...S }); } });
  theke(b, 6, '#2f8fc4', '#f4fbff', 1.6, 2.2);
  // Becken mit Goldfischen
  for (const [x, z, d, k] of [[-5.2, 3.4, 4, 4], [5.2, 3.4, 4, 4], [0, 5.6, 3.4, 3]]) { b.zyl(x, .95, z, d, 1.1, '#2c7fb0', 'lack'); b.deko(() => { b.zyl(x, 1.5, z, d + .3, .22, F.holzH, 'holz'); b.zyl(x, 1.56, z, d - .3, .14, '#5fd0e0', 'glas', { t: .2, ...S }); for (let i = 0; i < k; i++) b.bewegt(x, 1.62, z, 0, 'kreis', { rx: d * (.18 + i * .055), rz: d * (.16 + i * .06), v: (i % 2 ? -1 : 1) * (.7 + i * .16), ph: i * 1.9 }, () => { const f = ['#ff6a2a', '#ffb03a', '#ffffff', '#ff4a3a'][i % 4]; b.oval(0, 0, 0, .3, .24, .62, f, 'glatt', S); b.keil(0, 0, .42, .05, .3, .3, f, 'glatt', S); }); }); }
  b.deko(() => { // Karpfenfahnen am Mast
    b.stab([8.6, 0, -4.4], [8.6, 19, -4.4], .42, F.holzD, 'holz'); b.kugel(8.6, 19.3, -4.4, .9, F.gold, 'gold'); for (let i = 0; i < 6; i++) b.stab([8.6, 18.6, -4.4], [8.6 + Math.cos(i) * .9, 18.6 + Math.sin(i) * .9, -4.4], .12, F.gold, 'gold', S); koi(b, 8.9, 17, -4.4, { l: 8, d: 1.8, farbe: '#22262e', ry: -14, ph: 0 }); koi(b, 8.9, 14.4, -4.4, { l: 7, d: 1.6, farbe: '#d8342c', ry: -10, ph: .9 }); koi(b, 8.9, 12.1, -4.4, { l: 5.6, d: 1.3, farbe: '#2f8fc4', ry: -17, ph: 1.7 });
    // Kescher und Muscheln auf der Theke
    for (let i = 0; i < 3; i++) { b.zyl(-2 + i * .9, 2.5, 1.5, .75, .06, '#fbfdff', 'stoff', S); b.zyl(-2 + i * .9, 2.47, 1.5, .88, .06, ['#ff7aa2', '#5fd0e0', '#ffd36a'][i], 'glatt', S); b.stab([-2 + i * .9, 2.47, 1.9], [-2 + i * .9, 2.47, 2.5], .1, F.holzH, 'holz', S); } b.oval(2.1, 2.6, 1.6, .8, .4, .7, '#ffd9e6', 'marmor'); b.kugel(2.1, 2.85, 1.7, .34, '#ffffff', 'neon', { glut: .5 }); });
  for (const x of [-7.4, 7.4]) pendelLaterne(b, x, 7, 4.6, 1.35, '#8fe6ff', 2, { weite: 13 }); b.licht(0, 5, 0, '#9fe8ff', 15, .7, 2);
  schild(b, 0, 9.6, 3.6, 6.6, 2, '鯉', 'Nami · Koi und Wasser', { grund: '#12435f', rand: '#bfeaf5', farbe: '#eafaff' });
  figur(b, 'nami', LEUTE.nami(), 0, .5, -1.2, 0); orte(b, 'nami', [0, .5, -1.2], 8.4);
}

export function standGenji(b) {
  // Bühne mit rot-weißem Festvorhang
  b.block(0, 1, -.8, 17, 2, 11.6, F.holzH, 'bretter'); b.block(0, .5, 5.6, 6, 1, 1.4, F.holz, 'bretter'); b.deko(() => { for (let i = 0; i < 17; i++) b.block(-8 + i, 1, 5.06, .98, 1.9, .1, i % 2 ? F.rot : F.weiss, 'stoff', S); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) b.block(s * 8.56, 1, -6 + i * 1.02, .1, 1.9, 1, i % 2 ? F.rot : F.weiss, 'stoff', S);
    // goldener Wandschirm mit aufgehender Sonne
    for (let i = 0; i < 6; i++) b.block(-7 + i * 2.8, 6, -5.9 + (i % 2 ? .35 : 0), 2.9, 8, .2, '#e2b24a', 'gold', { ry: i % 2 ? 9 : -9 }); b.zyl(0, 6.8, -5.45, 5.6, .18, '#d8301e', 'lack', { achse: 'z' }); for (let i = 0; i < 9; i++) b.oval(-7.4 + i * 1.85, 2.9 + (i % 3) * .5, -5.3, 3.2, 1.1, .3, '#fff4da', 'stoff', S); });
  b.an(0, 2, -2.9, 0, () => taiko(b, { d: 6.4, l: 4.6, y: 5.2 })); b.an(-5.6, 2, .8, 28, () => taiko(b, { d: 2.8, l: 2.6, y: 2.2, farbe: '#7a1f18' })); b.an(5.6, 2, .8, -28, () => taiko(b, { d: 2.8, l: 2.6, y: 2.2, farbe: '#7a1f18' }));
  for (const x of [-8, 8]) { b.stab([x, 0, 4.6], [x, 11.4, 4.6], .6, F.zinnober, 'lack'); b.deko(() => { b.kugel(x, 11.7, 4.6, 1, F.gold, 'gold'); // Fackelkorb
      b.zyl(x * 1.22, 2.6, 5.4, .3, 5.2, F.lack, 'metall'); b.zyl(x * 1.22, 5.4, 5.4, 1.5, .8, '#2a2428', 'metall'); b.kugel(x * 1.22, 5.9, 5.4, 1, '#ff8a2a', 'neon', { licht: 3, glut: 1.2 }); b.funken(x * 1.22, 5.9, 5.4, { licht: 3, Rate: 24, Lifetime: [.5, 1], Speed: [3, 5], SpreadAngle: [12, 12], Size: [[0, 1.3], [1, 0]], Color: [[0, '#ffd070'], [.5, '#ff7a24'], [1, '#c41e10']], Transparency: [[0, .3], [1, 1]], Texture: 'feuer', RotSpeed: [-80, 80], weit: 110 }); b.licht(x * 1.22, 6.4, 5.4, '#ff8a3a', 19, 1.2, 3); }); }
  kette(b, [-8, 11.2, 4.6], [8, 11.2, 4.6], { n: 7, haengen: 1.4, d: 1.25, farben: [F.papierR, F.papierH], gruppe: 3 });
  schild(b, 0, 13, 4.6, 7, 2.2, '太鼓', 'Genji · Donnertrommel', { grund: '#5e1712' }); b.deko(() => { b.block(0, 11.7, 4.6, 16.6, .4, .4, F.zinnober, 'lack'); });
  figur(b, 'genji', LEUTE.genji(), 0, 2, .9, 0); orte(b, 'genji', [0, 2, .9], 8.6);
}

// Masken für die Wand: 0 Kitsune, 1 Oni, 2 Hyottoko, 3 Tengu
export function maske(b, x, y, z, art, s = 1) {
  b.an(x, y, z, 0, () => b.deko(() => { const k = (v) => v * s, f = ['#ffffff', '#c4261d', '#f4d9b8', '#d8402a'][art];
    b.oval(0, 0, 0, k(1.2), k(1.35), k(.42), f, 'lack', S); if (art === 0) { for (const q of [-1, 1]) { b.keil(q * k(.38), k(.78), 0, k(.34), k(.6), k(.24), f, 'lack', { rz: -q * 12, ...S }); b.block(q * k(.27), k(.08), k(.2), k(.34), k(.09), k(.08), F.rot, 'glatt', { rz: q * 20, ...S }); } b.oval(0, -k(.26), k(.2), k(.44), k(.44), k(.42), f, 'lack', S); b.kugel(0, -k(.24), k(.42), k(.13), '#1a1016', 'glatt', S); b.zyl(0, k(.4), k(.2), k(.22), k(.06), F.gold, 'gold', { achse: 'z', ...S }); }
    if (art === 1 || art === 3) for (const q of [-1, 1]) { b.block(q * k(.27), k(.1), k(.2), k(.3), k(.12), k(.08), F.goldH, 'gold', { rz: q * 24, ...S }); if (art === 1) { b.stab([q * k(.34), k(.55), 0], [q * k(.5), k(1.05), k(.05)], k(.17), F.goldH, 'gold', S); b.keil(q * k(.2), -k(.34), k(.24), k(.1), k(.24), k(.08), '#ffffff', 'glatt', S); } } if (art === 3) b.stab([0, -k(.05), k(.15)], [0, k(.02), k(1.05)], k(.22), f, 'lack', S); if (art === 1) b.block(0, -k(.38), k(.2), k(.62), k(.14), k(.08), '#2a0c0c', 'glatt', S);
    if (art === 2) { for (const q of [-1, 1]) b.kugel(q * k(.26), k(.1), k(.2), k(.2), '#1a1016', 'glatt', S); b.zyl(k(.08), -k(.32), k(.26), k(.26), k(.2), '#e06a5a', 'glatt', { achse: 'z', ...S }); b.block(0, k(.42), k(.16), k(1), k(.2), k(.1), '#2f8fc4', 'stoff', S); } }));
}
export function standYumi(b) {
  b.zyl(0, .25, 0, 16, .5, '#3a2a4a', 'bretter'); b.zyl(0, .1, 0, 17.4, .3, F.steinD, 'fels'); const v = '#4a2a78', vh = '#7a4cc0';
  b.deko(() => { // Zelt aus violettem Tuch mit Zacken
    const n = 8, r = 8.2, y = 8.4; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI, c = (i + 1.5) / n * 2 * PI, p = [Math.cos(a) * r, y, Math.sin(a) * r], q = [Math.cos(c) * r, y, Math.sin(c) * r], m = [Math.cos(a) * r * .5, y + 2.4, Math.sin(a) * r * .5], o = [Math.cos(c) * r * .5, y + 2.4, Math.sin(c) * r * .5]; b.dreieck([0, y + 6, 0], m, o, .12, i % 2 ? v : vh, 'stoff'); b.viereck(m, p, q, o, .12, i % 2 ? v : vh, 'stoff'); b.stab([p[0], y - .2, p[2]], [q[0], y - .2, q[2]], .5, F.gold, 'gold', { eckig: true, breit: .16, ...S }); const k = [(p[0] + q[0]) / 2, y - .9, (p[2] + q[2]) / 2]; b.an(k[0], k[1], k[2], 90 - (a + c) / 2 * 180 / PI, () => { for (const s of [-1, 0, 1]) b.keil(s * 1.9, 0, 0, .1, 1.1, 1.8, i % 2 ? vh : v, 'stoff', { ry: 90, rx: 0, rz: 180, ...S }); }); }
    b.kugel(0, y + 6.2, 0, 1, '#c79bff', 'neon', { licht: 4, glut: 1 }); });
  for (let i = 0; i < 6; i++) { const a = [-150, -110, -70, -30, 30, 150][i] / 180 * PI; b.stab([Math.cos(a) * 7.4, 0, Math.sin(a) * 7.4], [Math.cos(a) * 7.4, 8.4, Math.sin(a) * 7.4], .5, '#2a1a3a', 'lack'); }
  // Maskenwand
  b.block(0, 4.4, -5.6, 10.6, 7, .4, '#2a1c38', 'bretter'); let i = 0; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { if (r === 0 && c === 2) continue; maske(b, -4 + c * 2, 2.4 + r * 2, -5.2, [0, 1, 0, 2, 3, 0, 0, 3, 1, 0, 1, 0, 2, 0][i++ % 14], 1.05); }
  theke(b, 6.4, '#5a2f96', '#ffd6ec', 2.6); b.deko(() => { for (const x of [-2.4, 2.4]) { b.zyl(x, 2.95, 2.6, .5, .5, F.lack, 'lack'); b.kugel(x, 3.6, 2.6, .7, '#b07cff', 'neon', { licht: 4, glut: 1.3 }); b.funken(x, 3.5, 2.6, { licht: 4, Rate: 14, Lifetime: [.5, 1], Speed: [1.4, 2.6], SpreadAngle: [10, 10], Size: [[0, .9], [1, 0]], Color: [[0, '#e0c4ff'], [.5, '#9a5cff'], [1, '#4a1ea8']], Transparency: [[0, .25], [1, 1]], Texture: 'feuer', RotSpeed: [-60, 60], weit: 90 }); } maske(b, 0, 3.5, 2.7, 0, 1.2); });
  b.licht(0, 5, 2, '#a66cff', 19, 1.15, 4); b.an(-6.6, 0, 5.4, 18, () => fuchs(b, { s: 1.25, licht: 4 })); b.an(6.6, 0, 5.4, -18, () => fuchs(b, { s: 1.25, licht: 4 }));
  // Geisterfeuer kreisen um das Zelt
  b.deko(() => { for (let k = 0; k < 5; k++) b.bewegt(0, 6.8, 0, 0, 'kreis', { rx: 9.6, rz: 9.6, h: .8, v: .22, ph: k * 1.257 }, () => { b.kugel(0, 0, 0, .62, '#c79bff', 'neon', { licht: 4, glut: 1.4 }); b.funken(0, .1, 0, { licht: 4, Rate: 11, Lifetime: [.6, 1.1], Speed: [.4, 1.2], SpreadAngle: [20, 20], Size: [[0, .9], [1, 0]], Color: [[0, '#e0c4ff'], [1, '#5a24c8']], Transparency: [[0, .3], [1, 1]], Texture: 'feuer', RotSpeed: [-60, 60], weit: 90 }); }); });
  schild(b, 0, 7.4, 8.2, 6.6, 2, '狐', 'Yumi · Masken', { grund: '#2a1640', rand: '#c79bff', farbe: '#f0e2ff' }); b.deko(() => { for (const x of [-3.6, 3.6]) b.stab([x, 0, 8.1], [x, 8.6, 8.1], .3, '#2a1a3a', 'lack'); });
  figur(b, 'yumi', LEUTE.yumi(), 0, .5, -.3, 0); orte(b, 'yumi', [0, .5, -.3], 8.4);
}

// In Tuch gehüllte Ware (Furoshiki) mit Knoten; Ware bleibt geheim, bis der Name eingetragen ist
export const TUCH = [['#b8322a', '#ffd9a0'], ['#2a5a9a', '#dfefff'], ['#2f7d55', '#e8f7c8'], ['#6d3fae', '#ffd6ec'], ['#d08a24', '#fff3d0'], ['#1c2436', '#e8b64a'], ['#b8486e', '#ffe4ee'], ['#0f7a66', '#a4ffd8']];
export function buendel(b, i, s = 1) {
  const [f, m] = TUCH[i % TUCH.length], k = (v) => v * s, form = i % 4; b.deko(() => {
    if (form === 0) b.block(0, k(.55), 0, k(1.3), k(1.05), k(1.3), f, 'stoff'); else if (form === 1) b.oval(0, k(.62), 0, k(1.45), k(1.3), k(1.45), f, 'stoff'); else if (form === 2) { b.zyl(0, k(.8), 0, k(.86), k(1.6), f, 'stoff'); b.kugel(0, k(1.5), 0, k(.88), f, 'stoff'); } else b.oval(0, k(.48), 0, k(1.9), k(.95), k(1.1), f, 'stoff');
    const y = k([1.1, 1.3, 1.9, .98][form]), r = k([.66, .72, .44, .56][form]); // Muster: Punkte rundum, Knoten mit zwei Zipfeln
    for (let j = 0; j < 6; j++) { const a = j / 6 * 2 * PI; b.kugel(Math.cos(a) * r * (form === 0 ? 1 : .96), k(.5) + (j % 2) * k(.26), Math.sin(a) * r * (form === 0 ? 1 : .96), k(.2), m, 'stoff', S); }
    b.kugel(0, y + k(.06), 0, k(.42), f, 'stoff'); for (const q of [-1, 1]) { b.oval(q * k(.36), y + k(.26), 0, k(.62), k(.3), k(.26), f, 'stoff', { rz: q * 32 }); b.oval(q * k(.62), y + k(.42), 0, k(.3), k(.17), k(.2), m, 'stoff', { rz: q * 32, ...S }); } });
}
export function jadeLaden(b, waren = 8) {
  b.block(0, .3, -.6, 18, .6, 13, F.lack, 'lack'); b.block(0, .2, 6.6, 8, .4, 1.6, F.steinH, 'marmor'); for (const [x, z] of [[-8, 5], [8, 5], [-8, -6], [8, -6], [-3.4, 5], [3.4, 5]]) { b.stab([x, .5, z], [x, 9.4, z], .7, F.jadeD, 'lack'); b.deko(() => { b.zyl(x, .8, z, 1, .5, F.gold, 'gold'); b.zyl(x, 9, z, 1, .4, F.gold, 'gold'); }); }
  b.block(0, 5, -6, 16, 9, .5, '#12322a', 'lack'); b.an(0, 9.6, -.5, 0, () => walmDach(b, { bx: 11, bz: 8.6, tx: 5.4, tz: 3, h: 3.2, hub: 1.3, farbe: '#1f7a5c', saum: F.gold, koll: true })); b.block(0, 14, -.5, 9.6, 3, 5, '#12322a', 'lack'); b.an(0, 15.2, -.5, 0, () => walmDach(b, { bx: 7.6, bz: 5.4, tx: 1.6, tz: .3, h: 3.4, hub: 1.2, farbe: '#1f7a5c', saum: F.gold }));
  b.deko(() => { b.block(0, 18.9, -.5, 4, .6, .8, F.gold, 'gold'); for (const s of [-1, 1]) b.stab([s * 1.8, 19, -.5], [s * 2.6, 20.2, -.5], .5, F.gold, 'gold');
    // große Jademünze dreht sich über dem Eingang
    b.bewegt(0, 13.4, 6.4, 0, 'drehen', { v: 34 }, () => jadeMuenze(b, 4.2)); b.licht(0, 12, 7, F.jade, 17, 1, 0);
    // Rückwand: Fächer mit Kram, Jadegitter
    for (let i = 0; i < 5; i++) { b.block(-6.4 + i * 3.2, 5.6, -5.7, .2, 7.6, .2, F.gold, 'gold', S); } for (const y of [3.6, 5.8, 8]) b.block(0, y, -5.6, 15, .2, .8, F.gold, 'gold', S); for (let i = 0; i < 12; i++) { const x = -6.8 + (i % 6) * 2.7, y = i < 6 ? 4.2 : 6.4; if (i % 3 === 0) b.kugel(x, y, -5.4, .8, F.jade, 'jade', { glut: .5 }); else if (i % 3 === 1) { b.zyl(x, y - .1, -5.4, .7, .9, F.weiss, 'marmor'); b.zyl(x, y + .45, -5.4, .4, .3, '#2f6fb5', 'marmor'); } else b.oval(x, y - .1, -5.4, 1, .8, .8, ['#c4261d', '#2a5a9a', F.gold][i % 3], 'lack'); } });
  // Auslage: acht Podeste mit verhüllten Waren
  for (let i = 0; i < waren; i++) { const links = i < waren / 2, j = links ? i : i - waren / 2, x = (links ? -1 : 1) * (6.4 - (j % 2) * 2.5), z = 3.6 - Math.floor(j / 2) * 3.1, h = 1.5 + Math.floor(j / 2) * .8; b.block(x, .5 + h / 2, z, 1.9, h, 1.9, F.lack, 'lack'); b.deko(() => { b.block(x, .5 + h, z, 2.1, .16, 2.1, F.gold, 'gold'); b.bewegt(x, .6 + h, z, (links ? 1 : -1) * 24, 'schweben', { h: .06, v: 1.1, ph: i }, () => buendel(b, i, 1.05)); b.licht(x, 2.2 + h, z + .6, '#9affd4', 6, .5, 0); }); b.punkt('ware' + (i + 1), x, .6 + h, z); }
  b.block(0, 1.6, .6, 4.6, 2.2, 1.6, F.lack, 'lack'); b.block(0, 2.8, .6, 5, .24, 2, F.gold, 'gold'); b.deko(() => { for (let i = 0; i < 9; i++) b.zyl(-1.7 + (i % 3) * .12, 3 + i * .1 - (i > 4 ? .5 : 0) + 0, .5 + (i > 4 ? .6 : 0), .62, .09, F.jade, 'jade', { glut: .4, ...S }); });
  for (const [x, z] of [[-8, 5.8], [8, 5.8], [-3.4, 5.8], [3.4, 5.8]]) pendelLaterne(b, x, 9, z, 1.5, '#8dffcb', 0, { weite: 13, kraft: .8 });
  schild(b, 0, 7.9, 6.1, 5.8, 1.9, '翡翠', 'Jade-Laden', { grund: '#0f2f26', farbe: '#c9ffe9' }); b.licht(0, 6, 1, '#7dffca', 17, .9, 0);
  tanuki(b, 0, .6, -1.6, 0); orte(b, 'laden', [0, .6, -1.6], 8.6);
}
// Jademünze: Ring aus Jade mit eckigem Loch und Goldrand (Währung des Events)
export function jadeMuenze(b, d = 2, o = {}) {
  const k = (v) => v * d, dick = k(.12), g = { glut: o.glut ?? .55, ...S }; b.deko(() => {
    b.zyl(0, 0, 0, d, dick, F.gold, 'gold', { achse: 'z' }); b.zyl(0, 0, 0, k(.9), dick * 1.18, F.jade, 'jade', { achse: 'z', ...g }); b.zyl(0, 0, 0, k(.44), dick * 1.34, F.gold, 'gold', { achse: 'z' }); b.block(0, 0, 0, k(.24), k(.24), dick * 1.5, F.lack, 'glatt', { rz: 45 });
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; for (const s of [-1, 1]) { b.oval(Math.cos(a) * k(.335), Math.sin(a) * k(.335), s * dick * .6, k(.13), k(.13), k(.05), F.jadeH, 'jade', { glut: .9, ...S }); } } });
}
export const STAENDE = { akari: standAkari, hayato: standHayato, nami: standNami, genji: standGenji, yumi: standYumi, laden: jadeLaden };
export { mische, bank, fass, kiste, noren, torii, andon, mitsudomoe };
