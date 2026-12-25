// Insel über den Wolken: Boden, Fluss, Brücke, Wege, Festplatz, Häuser, Hain, Teich, Ferne
import { mische } from '../bau.js';
import { F, torii, steinLaterne, andon, baum, kiefer, bambusHalm, fels, busch, grasbueschel, fass, kiste, schirm, bank, zaun, kette, pendelLaterne, koi, schild, taiko, walmDach, sattelDach, fuchs, wahl, zw, papierZick } from './bausteine.js';
import { haus, wachturm, teehaus } from './haeuser.js';
import { STAENDE, jadeMuenze } from './staende.js';
import { gast, katana } from './figuren.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, hypot, abs, max, min, sqrt, atan2, round } = Math, S = { schatten: false };

export const LAND = [ // [x, z, Radius] – Oberseite bei y = 0
  [0, 6, 86], [-72, 20, 60], [72, 22, 60], [-118, 8, 48], [120, 26, 46], [-64, -46, 52], [64, -46, 52], [150, 60, 24],
  [0, 160, 50], [-46, 150, 36], [48, 152, 36], [-120, 110, 26], [104, 130, 28], [140, 128, 20], [-88, 128, 24]];
export const FLUSS = [[-172, 56, 50], [-146, 65, 54], [-118, 76, 48], [-80, 91, 46], [-40, 100, 44], [0, 102, 44], [40, 101, 44], [85, 93, 46], [125, 93, 46], [170, 100, 44]];
export const WASSER_Y = -1.6, PLATZ = [0, 14, 42];
const anLand = (x, z, r = 0) => LAND.some(([a, c, R]) => hypot(x - a, z - c) < R - r);

function boden(b) {
  b.ordner('Boden', () => {
    LAND.forEach(([x, z, r], i) => {
      const e = i * .012; // winziger Versatz: Flächen liegen nie genau übereinander
      b.zyl(x, -1 - e, z, r * 2, 2, F.gras, 'gras', { boden: true }); b.zyl(x, -4.5 - e, z, r * 2 - 1.2, 5, '#7a5a40', 'erde');
      const st = r > 40 ? [[.95, 9], [.8, 13], [.58, 16], [.32, 17]] : [[.9, 8], [.62, 12], [.3, 14]]; let y = -7; st.forEach(([k, h], j) => { b.zyl(x + (j % 2 ? 2 : -2), y - h / 2 - e, z + (j % 2 ? -2 : 2), r * 2 * k, h, [F.steinD, '#5c5a66', '#524f5e', '#474453'][j], 'fels', { koll: false }); y -= h - .5; });
    });
    // Flussbett folgt dem Lauf
    for (let i = 0; i < FLUSS.length - 1; i++) { const [x0, z0, w0] = FLUSS[i], [x1, z1, w1] = FLUSS[i + 1], L = hypot(x1 - x0, z1 - z0); b.an((x0 + x1) / 2, 0, (z0 + z1) / 2, atan2(x1 - x0, z1 - z0) * G, () => b.block(0, -7.5 - (i % 2) * .02, 0, (w0 + w1) / 2 - 3, 3, L + 5, '#5f6a5c', 'sand', { boden: true })); }
    // Felsen am Rand
    LAND.forEach(([x, z, r], i) => { const n = round(r * 2 * PI / 15); for (let k = 0; k < n; k++) { const a = k / n * 2 * PI + i, px = x + cos(a) * r, pz = z + sin(a) * r; if (LAND.some(([c, d, R], j) => j !== i && hypot(px - c, pz - d) < R - 1)) continue; const amFluss = pz > 66 && pz < 122 && abs(px) < 150; if (amFluss) { if (k % 2 && abs(px) > 17) fels(b, px + cos(a) * .6, -2.6, pz + sin(a) * .6, 1.7 + b.zufall() * 1.6, { koll: false, moos: k % 3 === 0 }); } else if (pz > -84) fels(b, px, -4.6 - b.zufall() * 2, pz, 5.4 + b.zufall() * 4, { koll: false, farbe: k % 2 ? F.steinD : '#7b7884', moos: true }); } });
  });
  b.wasser.push({ art: 'fluss', y: WASSER_Y, tempo: 1.1, punkte: FLUSS, tiefe: 4.4 });
  // Quelle im Westen: Felsen mit Wasserfall, Ende im Osten: Sturz in die Wolken
  b.ordner('Quelle', () => { b.an(-157, 0, 65, 0, () => { for (const [x, y, z, s] of [[-3, 4, -14, 15], [-3, 4, 14, 14], [-10, 8, 0, 18], [-6, 14, -8, 9], [-6, 13, 9, 9]]) fels(b, x, y - 6, z, s, { moos: true, koll: false }); b.block(-6, 6, 0, 16, 20, 20, F.steinD, 'fels', { rz: 3 }); b.an(-2, 16, -11, 0, () => kiefer(b, { s: .9 })); b.funken(9, -.6, 0, { Rate: 12, Lifetime: [1.4, 2.6], Speed: [2, 4], SpreadAngle: [50, 50], Size: [[0, 2], [1, 7]], Color: '#e8f4ff', Transparency: [[0, .7], [1, 1]], LightEmission: .2, Texture: 'rauch', flaeche: [3, .5, 16], weit: 190 }); }); });
  b.wasser.push({ art: 'fall', x: -148.6, z: 65, y1: 15.4, y0: WASSER_Y, b: 17, ry: 90, vor: 4 }, { art: 'fall', x: 169.6, z: 100, y1: WASSER_Y, y0: -60, b: 40, ry: 90, vor: 9 });
}

function bruecke(b) {
  b.ordner('Brücke', () => b.an(0, 0, 102, 0, () => {
    const n = 12, L = 15.6, y = (z) => 5.6 * (1 - (z / L) * (z / L)), w = 9.4;
    for (let i = 0; i < n; i++) { const z0 = -L + i * 2 * L / n, z1 = z0 + 2 * L / n; b.stab([0, y(z0) - .1, z0], [0, y(z1) - .1, z1], .5, i % 2 ? '#8a4a30' : '#7c4029', 'bretter', { eckig: true, breit: w, plus: .12 }); b.deko(() => { for (const s of [-1, 1]) { b.stab([s * w / 2, y(z0) - .4, z0], [s * w / 2, y(z1) - .4, z1], .9, F.zinnober, 'lack', { eckig: true, breit: .5, plus: .1 }); b.stab([s * w / 2, y(z0) + 3, z0], [s * w / 2, y(z1) + 3, z1], .34, F.zinnober, 'lack', { eckig: true, plus: .1 }); b.stab([s * w / 2, y(z0) + 1.7, z0], [s * w / 2, y(z1) + 1.7, z1], .22, F.zinnober, 'lack', { eckig: true, plus: .1 }); } }); }
    for (const s of [-1, 1]) { for (let i = 0; i < n; i += 1) { const z0 = -L + i * 2 * L / n, z1 = z0 + 2 * L / n; b.block(s * w / 2, (y(z0) + y(z1)) / 2 + 1.7, (z0 + z1) / 2, .3, 3, 2.7, F.zinnober, 'glatt', { t: 1, ...S, name: 'Wand' }); }
      b.deko(() => { for (let i = 0; i <= 6; i++) { const z = -L + i * 2 * L / 6, h = i % 6 === 0 ? 4 : 3.5; b.block(s * w / 2, y(z) + h / 2 - .4, z, .62, h, .62, i % 6 === 0 ? F.lack : F.zinnober, 'lack'); if (i % 3 === 0) { b.zyl(s * w / 2, y(z) + h - .3, z, .8, .24, F.gold, 'gold'); b.kugel(s * w / 2, y(z) + h + .15, z, .74, F.gold, 'gold'); } } for (const z of [-7.6, 7.6]) b.zyl(s * 3.4, -2.4, z, 1, 9, F.zinnoberD, 'lack'); }); }
    for (const z of [-L - 1.6, L + 1.6]) for (const s of [-1, 1]) b.an(s * 7, 0, z, 0, () => steinLaterne(b, { s: 1.15, gruppe: 0 }));
  }));
}

function wege(b) {
  b.ordner('Wege', () => {
    const platte = (x, z, sx, sz, i) => b.block(x, .06 + (i % 5) * .012, z, sx, .28, sz, mische('#a59a92', '#c9b8a4', b.zufall()), 'fels', { ry: b.zufall() * 9 - 4.5, boden: true, ...S });
    const weg = (P, br) => { for (let k = 0; k < P.length - 1; k++) { const [x0, z0] = P[k], [x1, z1] = P[k + 1], L = hypot(x1 - x0, z1 - z0), n = round(L / 3.1), nx = -(z1 - z0) / L, nz = (x1 - x0) / L; b.an((x0 + x1) / 2, 0, (z0 + z1) / 2, atan2(x1 - x0, z1 - z0) * G, () => b.block(0, .02, 0, br + 1.6, .14, L + 1, F.weg, 'sand', { boden: true, ...S })); for (let i = 0; i < n; i++) { const t = (i + .5) / n, m = i % 2 ? [-.25, .27] : [-.3, 0, .3]; m.forEach((q, j) => platte(x0 + (x1 - x0) * t + nx * q * br, z0 + (z1 - z0) * t + nz * q * br, br / m.length * .84, 2.5, i * 3 + j)); } } };
    weg([[0, 160], [0, 118]], 8); weg([[0, 87], [0, 55]], 9); weg([[0, -26], [0, -54]], 9);
    weg([[-41, 6], [-82, 6]], 5); weg([[41, 27], [76, 27]], 5);
    // Festplatz mit Ringen und Jade-Einlage
    const [x, z, r] = PLATZ; b.zyl(x, .04, z, r * 2 + 3, .3, F.steinD, 'fels', { boden: true }); b.zyl(x, .12, z, r * 2, .3, '#c2b3a2', 'platten', { boden: true });
    b.zyl(x, .15, z, 47, .3, '#8a7a78', 'fels', { boden: true }); b.zyl(x, .18, z, 45, .3, '#cdbda9', 'platten', { boden: true }); b.zyl(x, .21, z, 23, .3, '#8a7a78', 'fels', { boden: true }); b.zyl(x, .24, z, 21.4, .3, '#d6c8b2', 'platten', { boden: true });
    b.deko(() => { for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; b.block(x + cos(a) * 33.2, .3, z + sin(a) * 33.2, .5, .12, 8, i % 2 ? F.jadeD : '#8a7a78', 'fels', { ry: 90 - a * G, ...S }); if (i % 2 === 0) b.zyl(x + cos(a) * 23, .33, z + sin(a) * 23, 1.1, .14, F.jade, 'neon', { licht: 0, glut: .35, ...S }); } });
  });
}

// Trommelturm in der Platzmitte
function yagura(b) {
  b.ordner('Yagura', () => b.an(PLATZ[0], 0, PLATZ[1], 0, () => {
    b.block(0, 1.9, 0, 11, 3.2, 11, F.holz, 'bretter'); b.block(0, 3.6, 0, 11.8, .4, 11.8, F.holzH, 'bretter'); b.deko(() => { for (let q = 0; q < 4; q++) b.an(0, 0, 0, q * 90, () => { for (let i = 0; i < 11; i++) b.block(-5 + i, 1.9, 5.56, .98, 3.1, .1, i % 2 ? F.rot : F.weiss, 'stoff', S); }); });
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.block(x * 4.3, 11.6, z * 4.3, .85, 16, .85, F.zinnober, 'lack');
    b.block(0, 12.2, 0, 11, .5, 11, F.holzH, 'bretter'); b.deko(() => {
      for (let q = 0; q < 4; q++) b.an(0, 0, 0, q * 90, () => { b.stab([-4.3, 4, 4.3], [4.3, 11.8, 4.3], .3, F.holz, 'holz', { eckig: true }); b.stab([4.3, 4, 4.3], [-4.3, 11.8, 4.3], .3, F.holz, 'holz', { eckig: true }); b.block(0, 14.8, 5.3, 11, .28, .28, F.zinnober, 'lack'); b.block(0, 13.6, 5.3, 11, .2, .2, F.zinnober, 'lack'); for (let i = 0; i <= 5; i++) b.block(-5.3 + i * 2.12, 13.6, 5.3, .22, 2.5, .22, F.zinnober, 'lack', S); for (let i = 0; i < 6; i++) b.block(-4.6 + i * 1.84, 11.4, 5.55, 1.8, 1.3, .1, i % 2 ? F.rot : F.weiss, 'stoff', S); pendelLaterne(b, 0, 18.8, 6.2, 2, F.papierR, 0, { kanji: '祭', kanjiFarbe: '#fff3d8', weite: 18, kraft: 1 }); });
      b.an(0, 12.4, 0, 45, () => taiko(b, { d: 3.6, l: 3.4, y: 2.8 }));
      b.an(0, 19.6, 0, 0, () => walmDach(b, { bx: 7.4, bz: 7.4, tx: .7, tz: .7, h: 4.6, hub: 1.5, farbe: F.dach })); b.kugel(0, 24.8, 0, 1.5, F.gold, 'gold'); b.zyl(0, 25.8, 0, .3, 1.4, F.gold, 'gold'); });
    b.punkt('yagura', 0, 0, 0);
  }));
  // Lichterketten strahlenförmig zu Masten; jeder Stand bekommt seine Ketten, sie gehen mit der Stufe an
  b.ordner('Lichterketten', () => { const n = 12; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI, x = PLATZ[0] + cos(a) * 41.5, z = PLATZ[1] + sin(a) * 41.5, g = i % 6; b.zyl(x, 6.6, z, .5, 13.2, F.holzD, 'holz'); b.deko(() => { b.kugel(x, 13.4, z, .8, F.gold, 'gold'); kette(b, [PLATZ[0] + cos(a) * 6.6, 18.4, PLATZ[1] + sin(a) * 6.6], [x, 12.8, z], { n: 7, haengen: 2.6, d: 1.5, farben: [[F.papier, F.papierR, F.papierH], [F.papierR, F.papier], [F.papierH, F.papier], ['#ff8a9e', F.papierH], [F.papier, F.papierH], [F.papierR, F.papierH]][g], gruppe: g, schein: 2 }); }); } });
}

const HAEUSER = [ // x, z, Drehung, Werte
  [-67, -21, 90, { stock: 2, w: 13, t: 11, kanji: ' 宿', stoff: '#7a2430', gruppe: 2, dach: F.dachR }],
  [-66, 27, 90, { w: 15, t: 11, kanji: ' 酒', stoff: '#2f4b7c', gruppe: 1 }],
  [-61, 47, 68, { stock: 2, w: 13, t: 11, kanji: ' 米', stoff: '#3f6b46', gruppe: 1 }],
  [-43, 63, 146, { w: 14, t: 10, kanji: ' 花', stoff: '#8a3a5a', gruppe: 1, dach: '#4a3d50' }],
  [-22, 73, 166, { w: 12, t: 9.4, kanji: ' 傘', stoff: '#7a2430', gruppe: 0 }],
  [23, 73, -166, { w: 12.4, t: 9.4, kanji: ' 飴', stoff: '#2f4b7c', gruppe: 0, dach: '#4a3d50' }],
  [43, 63, -146, { stock: 2, w: 13, t: 11, kanji: ' 湯', stoff: '#1f6f86', gruppe: 5 }],
  [63, 46, -108, { w: 14, t: 11, kanji: ' 麺', stoff: '#7a2430', gruppe: 4, dach: F.dachR }],
  [67, 2, -90, { stock: 2, w: 13, t: 11, kanji: ' 絹', stoff: '#5a3a86', gruppe: 4 }],
  [64, -20, -76, { w: 13, t: 10.4, kanji: ' 茶', stoff: '#3f6b46', gruppe: 4 }],
];
export function haeuser(b) {
  b.ordner('Häuser', () => { HAEUSER.forEach(([x, z, r, o], i) => b.ordner('Haus ' + (i + 1), () => b.an(x, 0, z, r, () => { haus(b, o);
    // Kleinkram vor der Tür
    const w = o.w || 14, t = (o.t || 11) / 2 + 3.6; if (i % 3 === 0) { fass(b, w * .36, 0, t - 1, { kanji: '酒' }); fass(b, w * .36 - 2.1, 0, t - 1, { kanji: '福', band: F.jadeD }); fass(b, w * .36 - 1, 2.1, t - 1, { kanji: '祭' }); } else if (i % 3 === 1) { kiste(b, -w * .38, 0, t - 1, 2, { obst: ['#ff8a2a', '#ff6a1a', '#ffb03a'] }); kiste(b, -w * .38 + 2.3, 0, t - 1, 1.8, { obst: ['#7fbf4c', '#5fa63a'], ry: 14 }); } else { b.an(-w * .4, 0, t, 0, () => andon(b, { gruppe: o.gruppe })); b.an(w * .4, 0, t, 0, () => andon(b, { gruppe: o.gruppe })); } })));
  });
  b.ordner('Teehaus', () => b.an(47, 0, -47, -42, () => teehaus(b, { gruppe: 5 })));
  b.ordner('Wachturm', () => b.an(80, 0, 62, 20, () => wachturm(b, { gruppe: 5 })));
}

export const PFAD = [[-84, 6], [-99, 13], [-103, 32], [-121, 37], [-134, 20], [-118, 7], [-114, -12], [-133, -18], [-126, -37]]; // Schattenpfad im Bambushain
const abstandPfad = (x, z) => { let d = 1e9; for (let i = 0; i < PFAD.length - 1; i++) { const [a, c] = PFAD[i], [e, f] = PFAD[i + 1], ux = e - a, uz = f - c, t = max(0, min(1, ((x - a) * ux + (z - c) * uz) / (ux * ux + uz * uz))); d = min(d, hypot(x - a - ux * t, z - c - uz * t)); } return d; };
function hain(b) {
  b.ordner('Bambushain', () => {
    let n = 0; for (let i = 0; i < 1500 && n < 130; i++) { const x = -164 + b.zufall() * 84, z = -52 + b.zufall() * 108, d = abstandPfad(x, z); if (hypot(x + 118, z - 4) > 50 || d < 5.4 || (d > 13 && b.zufall() < .6) || (abs(z - 6) < 6 && x > -92) || z > 58 || hypot(x + 87, z - 42) < 14.5 || (x > -100 && z > 28 && z < 58 && x > -78)) continue; const t0 = b.teile.length; bambusHalm(b, x, z, 20 + b.zufall() * 9, { laub: d < 9 ? 3 : 2 }); if (x < -131 && z < -8 && z > -36) b.teile.length = t0; n++; }
    // unsichtbare Wände entlang des Pfads (Rechteckzug mit Lücken an den Ecken vermeidet Abkürzungen)
    for (let i = 0; i < PFAD.length - 1; i++) { const [x0, z0] = PFAD[i], [x1, z1] = PFAD[i + 1], L = hypot(x1 - x0, z1 - z0); b.an((x0 + x1) / 2, 0, (z0 + z1) / 2, atan2(x1 - x0, z1 - z0) * G, () => { b.block(0, .02 + i * .004, 0, 8.4, .12, L + 6, '#a8926a', 'sand', { boden: true, ...S }); }); }
    for (const [x, z] of [[-93, 14], [-108, 24], [-112, 42], [-128, 29], [-125, 9], [-109, 0], [-123, -10], [-137, -27]]) { b.an(x, 0, z, 0, () => andon(b, { gruppe: 4, farbe: '#d9b8ff' })); }
    // Verstecke: große Felsen und Büsche am Wegrand
    for (const [x, z, s] of [[-101, 22, 2.6], [-112, 32, 2.6], [-130, 29, 2.6], [-126, 15, 2.4], [-113, -2, 2.6], [-124, -13, 2.4]]) { fels(b, x, 0, z, s, { moos: true }); busch(b, x + 1.6, 0, z + 1.2, 2.2); }
    // Eingang mit kleinem Torii, am Ende der Fuchsschrein
    b.an(-83, 0, 6, 90, () => torii(b, { w: 8, h: 8.6, d: .8 })); b.punkt('hain:start', -80, 0, 6, 90);
    b.an(-126, 0, -40, 0, () => { b.block(0, .5, -4, 9, 1, 8, F.steinD, 'mauer'); b.block(0, 3.2, -5, 5, 4.4, 4, F.zinnober, 'lack'); b.an(0, 5.4, -5, 0, () => sattelDach(b, { l: 7.6, t: 7, h: 3, farbe: F.dach, rippen: 1.6 })); b.deko(() => { b.block(0, 3, -2.95, 2.4, 3, .1, '#d9b8ff', 'papier', { licht: 0, glut: .8 }); b.licht(0, 3, -1.4, '#c79bff', 17, 1, 0); }); b.an(-3.4, 0, .6, 0, () => fuchs(b, { s: 1.1 })); b.an(3.4, 0, .6, 0, () => fuchs(b, { s: 1.1 })); b.punkt('hain:ziel', 0, 0, 1.6); });
  });
}

function teich(b) {
  b.ordner('Koi-Teich', () => b.an(98, 0, 27, 0, () => {
    const r = 18; b.zyl(0, .2, 0, r * 2 + 3, .7, F.weg, 'sand', { boden: true }); for (let i = 0; i < 34; i++) { const a = i / 34 * 2 * PI; if (abs(((a * G + 180) % 360) - 0) < 0) continue; const s = 2.4 + b.zufall() * 1.2; b.block(cos(a) * r, .75, sin(a) * r, 3.6, 1.5 + b.zufall() * .5, s, i % 3 ? F.stein : F.steinH, 'fels', { ry: 90 - a * G + b.zufall() * 10 - 5 }); }
    b.zyl(0, .45, 0, r * 2 - 1, .4, '#3b6a66', 'sand', { koll: true });
    b.wasser.push({ art: 'teich', x: 98, y: 1.12, z: 27, rx: r - .8, rz: r - .8, tiefe: .6 });
    // Insel mit Pavillon
    b.zyl(0, .9, 0, 13, 1.4, F.stein, 'fels'); b.zyl(0, 1.7, 0, 11.6, .3, F.holzH, 'bretter'); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .52; b.zyl(cos(a) * 4.8, 5, sin(a) * 4.8, .6, 6.6, F.zinnober, 'lack'); } b.an(0, 8.2, 0, 0, () => walmDach(b, { bx: 7.6, bz: 7.6, tx: .6, tz: .6, h: 4.4, hub: 1.5, farbe: F.dachG })); b.deko(() => { b.kugel(0, 13, 0, 1.1, F.gold, 'gold'); pendelLaterne(b, 0, 8, 0, 1.9, '#8fe6ff', 2, { weite: 19, kraft: 1 }); });
    // Trittsteine und Steg vom Westufer
    for (let i = 0; i < 3; i++) b.zyl(-16.2 + i * 4.2, 1, .4 + (i % 2 ? 1 : -1) * .9, 3, 1.1, F.steinH, 'fels'); b.block(-20, .7, 0, 3.4, 1.2, 4, F.stein, 'fels');
    b.deko(() => { // Seerosen, Schilf, Kois
      for (let i = 0; i < 13; i++) { const a = b.zufall() * 6.283, q = 8.6 + b.zufall() * 7, x = cos(a) * q, z = sin(a) * q; if (abs(z) < 3 && x < 0) continue; b.zyl(x, 1.2, z, 1.9 + b.zufall(), .1, wahl(b, ['#3f8a4c', '#4f9c55', '#357a48']), 'glatt', S); if (i % 2) { for (let j = 0; j < 5; j++) b.oval(x + cos(j * 1.257) * .32, 1.48, z + sin(j * 1.257) * .32, .52, .2, .3, i % 4 === 1 ? '#ffd0e2' : '#fff2f8', 'glatt', { ry: -j * 72, rz: 34, ...S }); b.kugel(x, 1.5, z, .32, '#ffd76a', 'glatt', S); } }
      for (let i = 0; i < 9; i++) { const q = 9 + (i % 4) * 1.9; b.bewegt(0, 1.02, 0, 0, 'kreis', { rx: q, rz: q * .96, v: (i % 2 ? -1 : 1) * (.1 + (i % 3) * .035), ph: i * 1.31, fern: 0 }, () => koiFisch(b, i)); }
      for (let i = 0; i < 16; i++) { const a = -1.1 + i * .13 + (i > 8 ? 2.6 : 0); b.stab([cos(a) * 17, .9, sin(a) * 17], [cos(a) * 17.2 + .2, 3.8 + b.zufall() * 1.6, sin(a) * 17.2], .12, '#6f9a48', 'glatt', S); if (i % 3 === 0) b.zyl(cos(a) * 17.15 + .15, 4, sin(a) * 17.15, .34, 1, '#6a4228', 'stoff', S); } });
    for (const a of [40, 140, 250, 320]) b.an(cos(a / G) * 22, 0, sin(a / G) * 22, 0, () => steinLaterne(b, { gruppe: 2 }));
    b.an(9, 0, -24, 0, () => baum(b, { s: 1.35 })); b.an(24, 0, 9, 0, () => baum(b, { s: 1.2 })); b.an(-6, 0, 24, 0, () => kiefer(b, { s: 1.15 })); b.an(20, 0, -16, 0, () => kiefer(b, { s: 1 }));
    // Bambuswippe (Shishi-odoshi)
    b.an(-18, 0, -13, 40, () => { for (const x of [-.8, .8]) b.zyl(x, 1.6, 0, .36, 3.2, F.holz, 'holz'); fels(b, 0, 0, -3, 1.4); b.zyl(0, .5, 2.6, 3, 1, F.stein, 'fels'); b.deko(() => { b.zyl(0, 1.02, 2.6, 2.4, .1, '#5fc6d6', 'glas', { t: .2 }); b.bewegt(0, 2.7, 0, 0, 'wippe', { von: -14, bis: 30, dauer: 7 }, () => { b.zyl(0, 0, .4, .62, 4.4, '#8fb35a', 'glatt', { achse: 'z' }); for (const z of [-1.4, .4, 2.2]) b.zyl(0, 0, z, .72, .14, '#b9d088', 'glatt', { achse: 'z', ...S }); }); b.stab([2, 4.4, -1.4], [.2, 3.7, 1.8], .4, '#8fb35a', 'glatt'); b.zyl(2, 2.2, -1.4, .5, 4.6, '#7fa34c', 'glatt'); }); b.punkt('wippe', 0, 1, 0); });
    b.punkt('teich', 0, 1.8, 0);
  }));
}
export function koiFisch(b, i, s = 1) {
  const k = (v) => v * s, f = [['#ff6a2a', '#ffffff'], ['#ffffff', '#e8402a'], ['#f4b13a', '#ffe6a0'], ['#22262e', '#ffffff'], ['#ffffff', '#ff8a3a']][i % 5]; b.deko(() => { b.oval(0, 0, 0, k(.72), k(.6), k(2.1), f[0], 'glatt', S); b.oval(0, k(.12), k(-.35), k(.6), k(.42), k(.9), f[1], 'glatt', S); b.oval(0, k(.1), k(.6), k(.44), k(.4), k(.6), f[1], 'glatt', S); b.bewegt(0, 0, k(.85), 0, 'schwingen', { ay: 22, v: 6, ph: i }, () => { b.oval(0, 0, k(.4), k(.14), k(.6), k(.9), f[0], 'glatt', S); }); for (const q of [-1, 1]) b.oval(q * k(.45), k(-.08), k(-.3), k(.6), k(.08), k(.34), f[1], 'glatt', { ry: q * 30, ...S }); });
}

// Übungsplätze der Quests
function plaetze(b) {
  b.ordner('Questplätze', () => {
    // Laternengarten (Lied der Laternen): fünf farbige Steinlaternen im Bogen
    b.an(-87, 0, 42, 62, () => { b.zyl(0, .12, 0, 22, .24, '#ddd2bd', 'sand', { boden: true, glut: 1 }); const f = ['#ff5a4a', '#ffb03a', '#5fe08a', '#4ab8ff', '#c07cff']; for (let i = 0; i < 5; i++) { const a = (-150 + i * 30) / G, x = cos(a) * 7.6, z = sin(a) * 7.6; b.ordner('Klanglaterne ' + (i + 1), () => b.an(x, .2, z, 0, () => steinLaterne(b, { s: 1.35, gruppe: 8 + i, glut: f[i] }))); b.punkt('lied' + (i + 1), x, .2, z); } b.punkt('lied', 0, .2, 1.4); fels(b, -9, 0, 6, 2); fels(b, 8.6, 0, 5, 1.6, { moos: true }); busch(b, 9, 0, 1, 2.4); });
    // Übungshof (Iaido): Strohrollen vor weißem Tuch
    b.an(-47, 0, -33, 48, () => { b.block(0, .14, 0, 20, .28, 13, F.holzH, 'bretter', { boden: true }); b.deko(() => { for (let i = 0; i < 9; i++) b.block(-8.8 + i * 2.2, 3.6, -6.2, 2.16, 6.4, .12, i % 2 ? '#20263a' : F.weiss, 'stoff'); b.zyl(0, 6.9, -6.2, .3, 20, F.holzD, 'holz', { achse: 'x' }); b.schrift(0, 3.8, -6.1, 5, 5, '斬', { farbe: '#c4261d', art: 'kanji' }); }); for (let i = 0; i < 5; i++) { const x = -7 + i * 3.5, z = -2.4 - (i % 2) * .8; b.zyl(x, .5, z, 1.6, .5, F.holzD, 'holz'); b.zyl(x, 2.9, z, .95, 4.4, '#d6bd7c', 'stoff'); b.deko(() => { for (const y of [1.4, 2.9, 4.4]) b.zyl(x, y, z, 1.02, .14, '#8a6a34', 'stoff', S); }); } for (const x of [-10.4, 10.4]) b.an(x, 0, 5.6, 0, () => andon(b, { gruppe: 2, farbe: F.papierR })); b.punkt('hof', 0, .3, 2.6, 180); });
    // Glockenhof (Fünf Glocken)
    b.an(-23, 0, -45, 18, () => { b.block(0, .12, 0, 25, .24, 9, F.steinH, 'platten', { boden: true }); for (const x of [-11.6, 11.6]) b.block(x, 5, 0, .9, 10, .9, F.zinnober, 'lack'); b.deko(() => { b.block(0, 9.8, 0, 26.4, .9, 1, F.zinnober, 'lack'); b.block(0, 10.6, 0, 27.6, .6, 1.5, F.lack, 'lack'); }); const t = ['鶴', '虎', '龍', '亀', '狐']; for (let i = 0; i < 5; i++) { const s = [1.1, 1.55, 2, 1.35, .9][i], x = -9 + i * 4.5; b.deko(() => { b.stab([x, 9.4, 0], [x, 8, 0], .12, F.lack, 'stoff'); b.bewegt(x, 8, 0, 0, 'schwingen', { name: 'glocke:' + (i + 1), ax: .8, v: .8, ph: i }, () => glocke(b, s, t[i])); }); b.punkt('glocke' + (i + 1), x, 4, 0); } b.punkt('glocken', 0, .3, 4); });
  });
}
export function glocke(b, s, kanji) { const k = (v) => v * s, f = '#8f7a42'; b.deko(() => { b.zyl(0, k(-.3), 0, k(.5), k(.6), f, 'metall'); b.zyl(0, k(-.75), 0, k(1.5), k(.4), f, 'metall'); b.zyl(0, k(-1.7), 0, k(1.8), k(1.7), f, 'metall'); b.zyl(0, k(-2.62), 0, k(2.02), k(.3), '#a8904f', 'metall'); for (const y of [-1.05, -2.3]) b.zyl(0, k(y), 0, k(1.88), k(.1), '#bfa55e', 'metall', S); b.kugel(0, k(-1.7), k(.92), k(.3), '#bfa55e', 'metall'); if (kanji) b.schrift(0, k(-1.6), k(.95), k(1), k(1), kanji, { farbe: '#3a2a10', art: 'kanji' }); }); }

function gruen(b) {
  b.ordner('Bäume', () => {
    const B = [ // Kirschbäume an Allee, Platz und Ufer
      [-12, 142, 1.25], [13, 134, 1.2], [-15, 124, 1.05], [17, 150, 1.35], [-26, 160, 1.3], [30, 166, 1.2], [-36, 138, 1], [38, 134, 1.15], [-12, 80, 1.2], [13, 81, 1.15],
      [-48, 82, 1.1], [54, 80, 1.1], [-86, 66, 1.2], [90, 74, 1.2], [-92, -12, 1.2], [-84, -34, 1.1], [90, -10, 1.15], [84, -36, 1.2], [-39, -52, .95], [21, -45, 1.05], [118, 58, 1], [134, 38, 1.2], [-40, -66, 1], [36, -66, 1], [-112, 112, 1], [104, 130, 1.1]];
    for (const [x, z, s] of B) b.an(x, 0, z, 0, () => baum(b, { s, dichte: hypot(x, z - 40) < 70 ? 1 : .7 }));
    for (const [x, z, s] of [[-104, 58, 1], [108, -8, 1], [140, 58, 1.1]]) b.an(x, 0, z, 0, () => baum(b, { s, farben: F.ahorn, dichte: .7 }));
    for (const [x, z, s] of [[-40, 156, 1.2], [44, 150, 1.1], [-78, -58, 1.3], [76, -60, 1.3], [-100, -46, 1.1], [102, -42, 1.2], [130, 124, 1], [-34, 88, 1], [36, 89, .9], [128, 6, 1.1]]) b.an(x, 0, z, 0, () => kiefer(b, { s }));
  });
  b.ordner('Büsche', () => { let n = 0; for (let i = 0; i < 1200 && n < 62; i++) { const x = -130 + b.zufall() * 270, z = -70 + b.zufall() * 250; if (!anLand(x, z, 5) || hypot(x - PLATZ[0], z - PLATZ[1]) < 48 || abs(x) < 11 || (z > 84 && z < 112) || hypot(x - 98, z - 27) < 25 || (x < -76 && x > -168 && z > -54 && z < 60) || HAEUSER.some(([a, c]) => hypot(x - a, z - c) < 12) || hypot(x - 47, z + 47) < 20 || hypot(x + 47, z + 33) < 14 || hypot(x + 23, z + 45) < 15 || (abs(z - 27) < 5 && x > 40) || (abs(z - 6) < 5 && x < -38)) continue; if (n % 3 === 0) busch(b, x, 0, z, 2 + b.zufall() * 1.6, n % 2 ? undefined : ['#d85a86', '#e87aa0', '#5c9650']); else for (let k = 0; k < 2; k++) grasbueschel(b, x + b.zufall() * 3, 0, z + b.zufall() * 3, 1.2 + b.zufall() * .6); n++; } });
  // Steinlaternen an der Allee
  b.ordner('Alleelaternen', () => { for (const z of [152, 140, 128]) for (const s of [-1, 1]) b.an(s * 7, 0, z, 0, () => steinLaterne(b, { gruppe: 0 })); for (const z of [84, 68]) for (const s of [-1, 1]) b.an(s * 7.6, 0, z, 0, () => steinLaterne(b, { gruppe: 0 })); for (const z of [-32, -42]) for (const s of [-1, 1]) b.an(s * 7.4, 0, z, 0, () => steinLaterne(b, { gruppe: 3 })); for (const x of [-52, -64, -76]) b.an(x, 0, 1.4, 0, () => steinLaterne(b, { gruppe: 4, s: .9 })); for (const x of [50, 62, 74]) b.an(x, 0, 31.4, 0, () => steinLaterne(b, { gruppe: 2, s: .9 })); });
}

function ankunft(b) {
  b.ordner('Ankunft', () => b.an(0, 0, 176, 0, () => {
    b.block(0, 2.5, 3, 30, 5, 20, F.steinD, 'mauer'); b.block(0, 5.1, 3, 31, .3, 21, F.steinH, 'platten', { boden: true }); for (let i = 0; i < 5; i++) b.block(0, 4 - i + .1, -8 - i * 1.7, 14, 1.8, 1.9, i % 2 ? F.stein : F.steinH, 'fels', { boden: true });
    for (const s of [-1, 1]) { b.block(s * 8, 2.6, -11, 1.8, 5.2, 9, F.stein, 'mauer'); b.an(s * 11.6, 5.2, -4.6, 0, () => steinLaterne(b, { s: 1.2, glut: F.jade })); b.an(s * 13, 5.2, 9, 0, () => steinLaterne(b, { s: 1.2, glut: F.jade })); b.block(s * 14.6, 6.2, 3, .8, 2, 20, F.stein, 'mauer'); }
    b.block(0, 6.2, 12.6, 30, 2, .8, F.stein, 'mauer');
    b.an(0, 5.2, 4, 0, () => { torii(b, { w: 15, h: 16, d: 1.6, tafel: '翡翠', seil: true });
      b.deko(() => { // Weltentor: Jade-Wirbel zwischen den Pfosten
        b.zyl(0, 6.2, 0, 11, .1, F.jade, 'geist', { achse: 'z', t: .1, glut: .6, ...S }); for (let i = 0; i < 3; i++) b.bewegt(0, 6.2, .1 + i * .06, 0, 'drehen', { achse: 'z', v: 26 + i * 18, ph: i * 40 }, () => { for (let k = 0; k < 14; k++) { const a = k * .34 + i * 2.1, r = 5.2 - k * .34; b.block(cos(a) * r, sin(a) * r, 0, 1.5 - k * .07, .2 - k * .008, .06, [F.jadeH, F.jade, '#e6fff5'][i], 'neon', { rz: a * G + 78, glut: .8, ...S }); } });
        b.funken(0, 6.2, 0, { Rate: 26, Lifetime: [1, 2.2], Speed: [1, 4], SpreadAngle: [180, 180], Size: [[0, .4], [1, 0]], Color: [[0, '#d8fff0'], [1, F.jade]], Texture: 'funke', flaeche: [8, 8, .4], weit: 120 }); b.licht(0, 6, -1, F.jade, 26, 1.5, 0); }); });
    b.punkt('start', 0, .4, -27, 180); b.punkt('tor', 0, 5.4, 4, 180);
    b.an(-10, 5.2, 1, 0, () => fuchs(b, { s: 1.2 })); b.an(10, 5.2, 1, 0, () => fuchs(b, { s: 1.2 }));
  }));
  b.ordner('Haupttor', () => b.an(0, 0, 76, 0, () => { torii(b, { w: 19, h: 20, d: 1.9, tafel: '祭', seil: true }); for (const s of [-1, 1]) { b.deko(() => { b.stab([s * 14, 0, 0], [s * 14, 14, 0], .5, F.lack, 'lack'); for (let i = 0; i < 1; i++) b.bewegt(s * 14, 13.4, 0, 0, 'schwingen', { ax: 1, az: 3, v: 1.4, ph: s }, () => { b.block(0, -4.6, .05, 2.6, 8.4, .1, s < 0 ? F.rot : F.jadeD, 'stoff'); b.zyl(0, -.3, 0, .2, 3, F.holzD, 'holz', { achse: 'x' }); b.schrift(0, -4.6, .13, 2, 7, s < 0 ? '翡翠祭' : '龍神様', { farbe: F.weiss, art: 'kanji' }); b.schrift(0, -4.6, -.03, 2, 7, s < 0 ? '翡翠祭' : '龍神様', { farbe: F.weiss, art: 'kanji', ry: 180 }); }); }); } }));
}

function leben(b) {
  b.ordner('Festgäste', () => { const P = [[-9, 40, 150], [-6.4, 41, -120], [16, 30, -60], [20, 26, 130], [-20, 14, 100], [12, -8, 40], [27, -4, 120], [-24, -12, -30], [6, 52, 10], [-14, 57, 60], [54, 24, 90], [44, -34, 130], [52, -36, -100]]; P.forEach(([x, z, r], i) => gast(b, i, x, .3, z, r)); });
  b.ordner('Teeterrasse', () => { b.an(47, 0, -47, -42, () => { for (const [x, z] of [[-5, 9], [5, 9], [0, 14]]) b.an(x, .9, z, 0, () => bank(b, 4.6)); b.an(8.5, .9, 14, 0, () => schirm(b, { d: 7, h: 6.6, farbe2: null })); }); });
  b.ordner('Platzrand', () => { for (const [x, z, r] of [[13, 48, 12], [-13, 48, -12]]) b.an(x, .3, z, r, () => { bank(b, 5); b.an(0, 0, -1.8, 0, () => schirm(b, { d: 8, h: 7.4 })); }); b.an(-19, .3, 47, 0, () => { // Omikuji-Ständer
      for (const x of [-2.6, 2.6]) b.zyl(x, 2.4, 0, .3, 4.8, F.holz, 'holz'); b.deko(() => { for (const y of [1.6, 2.7, 3.8]) { b.zyl(0, y, 0, .07, 5.2, F.holzH, 'stoff', { achse: 'x' }); for (let i = 0; i < 11; i++) b.block(-2.3 + i * .46, y - .22, 0, .16, .5, .1, i % 4 === 1 ? '#ffd0e2' : F.weiss, 'stoff', { rz: b.zufall() * 20 - 10, ...S }); } b.an(0, 4.9, 0, 0, () => sattelDach(b, { l: 6.4, t: 2.4, h: 1, farbe: F.dach, rippen: 0, dick: .24, schmuck: null })); }); });
    b.an(20, .3, 46, -30, () => { for (let i = 0; i < 3; i++) for (let j = 0; j <= 2 - i; j++) fass(b, (j - (2 - i) / 2) * 2.1, i * 2.1, 0, { kanji: ['祭', '福', '寿', '翡', '翠', '酒'][i * 2 + j], band: [F.rot, F.jadeD, '#2f4b7c'][(i + j) % 3] }); }); });
  b.ordner('Kraniche', () => { for (let i = 0; i < 5; i++) b.bewegt(-10, 62 + i * 3, -40, 0, 'kreis', { rx: 90 + i * 7, rz: 70 + i * 6, h: 5, v: .075, ph: -i * .09 - (i > 2 ? 2.2 : 0), neig: -10, fern: 1 }, () => kranich(b, i)); });
}
function kranich(b, i) { b.deko(() => { b.oval(0, 0, 0, .9, .8, 2.6, '#fdfdff', 'glatt', S); b.stab([0, .1, -1.1], [0, .5, -2.7], .22, '#fdfdff', 'glatt', S); b.kugel(0, .55, -2.8, .42, '#c4261d', 'glatt', S); b.stab([0, .5, -2.9], [0, .4, -3.7], .12, '#d8b04a', 'glatt', S); b.stab([0, -.1, 1.1], [0, -.2, 2.8], .1, '#1c1c24', 'glatt', S); for (const s of [-1, 1]) b.bewegt(s * .3, .1, -.2, 0, 'schwingen', { az: 24 * s, v: 3.4, ph: i }, () => { b.block(s * 1.5, 0, 0, 3, .1, 1.2, '#fdfdff', 'glatt', S); b.bewegt(s * 3, 0, 0, 0, 'schwingen', { az: 22 * s, v: 3.4, ph: i - .7 }, () => { b.block(s * 1.1, 0, .1, 2.2, .08, .9, '#1c1c24', 'glatt', S); }); }); }); }

// Ferne: heiliger Berg, Mond, schwebende Inseln, Wolkenballen
function ferne(b) {
  b.ordner('Ferne', () => b.deko(() => b.mit(S, () => {
    // Berg aus Dreiecken: 16 Seiten, 5 Ringe, unregelmäßige Schneegrenze
    const n = 16, R = [[0, 1], [.07, .93], [.24, .64], [.52, .3], [1, 0]], bx = -420, by = -120, bz = -1450, r0 = 760, h0 = 640, P = R.map(([r, h], i) => Array.from({ length: n }, (_, k) => { const a = (k + (i % 2) * .5) / n * 2 * PI, w = i > 0 && i < 4 ? 1 + (b.zufall() - .5) * .14 : 1; return [bx + cos(a) * r0 * max(r, .035) * w, by + h0 * (h + (i === 2 ? (b.zufall() - .5) * .05 : 0)), bz + sin(a) * r0 * max(r, .035) * w]; }));
    for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const a = P[i][k], c = P[i][(k + 1) % n], d = P[i + 1][k], e = P[i + 1][(k + 1) % n], schnee = i < 1 || (i === 1 && k % 3 !== 1), f = schnee ? '#f3f0ff' : ['#7d7fb4', '#6c6fa6', '#5f649a'][min(2, i - 1)], m = schnee ? 'schnee' : 'fels'; if (d[2] < bz - 60 && e[2] < bz - 60) continue; if (i % 2) { b.dreieck(a, d, e, 4, f, m); b.dreieck(a, e, c, 4, f, m); } else { b.dreieck(a, d, c, 4, f, m); b.dreieck(c, d, e, 4, f, m); } }
    // Mond: Scheibe mit Meeren, steigt mit jeder Stufe (bewegte Gruppe, Lage setzt das Spiel)
    b.bewegt(150, 330, -1500, 0, 'frei', { name: 'mond', fern: 1 }, () => { b.an(0, 0, 0, 0, () => { b.zyl(0, 0, 0, 330, 6, '#fff3d2', 'neon', { achse: 'z', glut: .5, licht: 30 }); for (const [x, y, d] of [[-60, 50, 90], [30, 70, 54], [-20, -20, 70], [70, -10, 80], [40, -80, 60], [-80, -50, 46], [-96, 14, 30], [96, 60, 32], [0, 116, 30], [-30, -110, 34]]) b.zyl(x, y, 3.4, d, 1, '#e6d3b4', 'neon', { achse: 'z', glut: .42, licht: 30 }); }); });
    // Schwebende Inseln
    [[-330, 58, -270, 30, 0], [330, 74, -290, 34, 1], [-250, 12, 235, 24, 2], [500, 26, 190, 26, 0], [190, 70, -300, 22, 2], [-210, 64, -290, 26, 1], [30, -6, 340, 18, 2], [-120, 14, 290, 22, 0]].forEach(([x, y, z, r, art], i) => b.an(x, y, z, i * 50, () => { b.zyl(0, -1, 0, r * 2, 2, F.gras, 'gras'); let q = r * 1.8, yy = -2; for (let k = 0; k < 4; k++) { const h = r * .32; b.zyl((k % 2 ? 1 : -1) * r * .05, yy - h / 2, 0, q, h, ['#7a5a40', F.steinD, '#5c5a66', '#4a4756'][k], 'fels'); yy -= h; q *= .66; }
      if (art === 0) { b.an(0, 0, 0, 0, () => torii(b, { w: r * .5, h: r * .55, d: r * .05 })); b.an(-r * .5, 0, -r * .3, 0, () => baum(b, { s: r * .055, dichte: .5 })); } else if (art === 1) { for (let k = 0; k < 3; k++) { const s = r * (.42 - k * .08), h = r * .3; b.block(0, h * (k * 1.15 + .5), 0, s, h, s, F.zinnober, 'lack'); b.an(0, h * (k * 1.15 + 1), 0, 0, () => walmDach(b, { bx: s * .95, bz: s * .95, tx: s * .4, tz: s * .4, h: h * .4, hub: h * .14, n: 2, rippen: 0, farbe: F.dachG, dick: .8 })); } b.an(r * .55, 0, r * .3, 0, () => baum(b, { s: r * .05, dichte: .5 })); } else { b.an(0, 0, 0, 0, () => baum(b, { s: r * .085, dichte: .6 })); b.an(r * .5, 0, 0, 0, () => kiefer(b, { s: r * .05 })); }
      b.wasser.push({ art: 'fall', x: x + cos(i * 2.2) * r * .96, z: z + sin(i * 2.2) * r * .96, y1: y - .2, y0: y - 60, b: r * .3, ry: 90 - i * 2.2 * G, vor: r * .1 }); }));
    // Wolkenballen rings um die Insel
    for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * PI + b.zufall() * .1, q = 1 + (i % 3) * .24, x = cos(a) * 520 * q, z = 20 + sin(a) * 440 * q, s = 78 + b.zufall() * 90, y = -34 - b.zufall() * 20 - (i % 3) * 3; b.bewegt(x, y, z, a * G, 'schweben', { h: 1.6, v: .16, ph: i, fern: 1 }, () => { b.oval(0, 0, 0, s * 1.5, s * .5, s, '#ffffff', 'wolke'); b.oval(s * .5, s * .12, s * .1, s * .9, s * .46, s * .7, '#ffffff', 'wolke'); b.oval(-s * .46, s * .08, -s * .12, s * .8, s * .4, s * .66, '#ffffff', 'wolke'); }); }
  })));
}
// Himmelslaternen steigen ab Stufe 3 auf
function himmelslaternen(b) { b.ordner('Himmelslaternen', () => b.deko(() => { for (let i = 0; i < 46; i++) { const a = b.zufall() * 6.283, r = 40 + b.zufall() * 150, g = i % 2 ? 5 : 3; b.bewegt(cos(a) * r, 6 + b.zufall() * 10, 10 + sin(a) * r - 20, b.zufall() * 360, 'steigen', { h: 150, v: 3 + b.zufall() * 2, ph: b.zufall(), dx: 6, dz: 6, fern: 1, licht: g }, () => { const f = wahl(b, ['#ffb45e', '#ff8a4a', '#ffd08a']); b.zyl(0, 0, 0, 1.7, 2.3, f, 'papier', { licht: g, glut: 1.25, ...S, laterne: g }); b.zyl(0, -1.2, 0, 1.3, .12, F.lack, 'lack', S); }); } })); }

export function dorf(b) {
  boden(b); wege(b); bruecke(b); ankunft(b); yagura(b); haeuser(b);
  b.ordner('Stände', () => { const R = 36.5, W = { akari: -125, hayato: -79, genji: -34, yumi: 34, nami: 79, laden: 125 }; for (const k in W) { const a = W[k] / G, x = PLATZ[0] + sin(a) * R, z = PLATZ[1] - cos(a) * R; b.ordner(k, () => b.an(x, .27, z, atan2(PLATZ[0] - x, PLATZ[1] - z) * G, () => STAENDE[k](b))); } });
  hain(b); teich(b); plaetze(b); gruen(b); leben(b); ferne(b); himmelslaternen(b);
}
export { anLand, HAEUSER, jadeMuenze, katana, koi, schild, zaun, papierZick, zw, sqrt };
