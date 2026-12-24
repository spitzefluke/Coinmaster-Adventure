// Bauten für die Quests: Laternenstufen über den Dächern, Spirale am großen Kirschbaum, Spiegelhof, vier Wächter, Quelle, Wegweiser
import { mische } from '../bau.js';
import { F, fels, busch, fass, kiste, papierZick, andon, steinLaterne } from './bausteine.js';
import { H } from './tempel.js';
import { SPIEGEL } from '../daten.js';
const PI = Math.PI, G = 180 / PI, { cos, sin, abs, max, min, round } = Math, S = { schatten: false };

// Trittstufe: große Himmelslaterne mit Holzteller. Sie zeigt überall: hier kann man hochspringen
export function laternenStufe(b, x, y, z, { d = 5.4, farbe = F.papier, gruppe = 0, steg = false } = {}) {
  b.an(x, y, z, b.zufall() * 40, () => {
    b.zyl(0, -.2, 0, d, .4, F.holzH, 'bretter', { name: 'Stufe' }); b.deko(() => {
      b.zyl(0, -.36, 0, d + .35, .3, F.lack, 'lack'); b.zyl(0, -.1, 0, d + .16, .12, F.gold, 'gold', S);
      b.oval(0, -1.5, 0, d * .86, 2.5, d * .86, farbe, 'papier', { licht: gruppe, glut: 1.05 }); b.zyl(0, -2.62, 0, d * .42, .3, F.lack, 'lack'); b.zyl(0, -3.2, 0, .16, 1.1, F.rot, 'stoff', S); b.zyl(0, -3.7, 0, .36, .6, F.rot, 'stoff', S);
      for (let i = 0; i < 4; i++) { const a = i * PI / 2; b.kugel(cos(a) * d * .47, .12, sin(a) * d * .47, .3, F.gold, 'gold', S); }
      if (!steg) b.funken(0, -2.8, 0, { Rate: 2.2, Lifetime: [1, 1.8], Speed: [.6, 1.4], SpreadAngle: [40, 40], Size: [[0, .3], [1, 0]], Color: [[0, '#fff0c0'], [1, farbe]], EmissionDirection: 'Bottom', Texture: 'schein', flaeche: [d * .5, .2, d * .5], weit: 70 });
    });
    b.licht(0, -1.5, 0, farbe, 15, .8, gruppe);
  });
}
// Dachstrecke: [x, y, z, Farbe, Lichtgruppe]
export const DACHSTUFEN = [
  [-50, 3.1, 22, F.papierH, 0], [-53.2, 6.3, 27.4, F.papierH, 0],
  [-8.6, 10.8, 71.4, F.papierR, 0], [0, 11.4, 71.4, F.papierH, 0], [8.6, 10.8, 71.4, F.papierR, 0],
  [33.4, 13.4, 70.4, F.papier, 1], [70, 16.6, 53.4, F.papier, 4], [75.2, 20.6, 57.6, F.papierH, 4],
  [-32.4, 3.1, 58.6, F.papierH, 1], [-32.8, 6.3, 64, F.papierH, 1], [33, 3.1, 58.6, F.papierH, 4], [33.4, 6.4, 64.2, F.papierH, 4], [55, 3.1, 58.4, F.papierH, 4], [54.6, 6.4, 53, F.papierH, 4]];
// Spirale um den Riesenkirschbaum bis zum Drachennest über der Krone
export const BAUM = [-50, H, -212];
export const SPIRALE = Array.from({ length: 15 }, (_, i) => { const a = (72 + i * 20.5) / G, r = 21.5 - max(0, i - 10) * 2.4; return [BAUM[0] + cos(a) * r, H + 3 + i * 3.2, BAUM[2] + sin(a) * r]; });

// ── Vier Wächter der Himmelsrichtungen ──
// Blick jeweils nach +Z (lokal); das Spiel dreht die Gruppe "waechter:i" in Vierteldrehungen
const auge = (b, x, y, z, d) => b.kugel(x, y, z, d, F.jade, 'neon', { licht: 13, glut: 1, ...S });
export const WAECHTER = {
  drache: (b) => { // Seiryū: aufgerichteter Drache auf seinen Windungen
    const f = '#4f8f86', d = '#356a63'; for (let i = 0; i < 9; i++) { const a = i * .78, r = 1.5 - i * .05; b.kugel(cos(a) * r, .7 + i * .17, sin(a) * r, 1.45 - i * .05, i % 2 ? f : d, 'marmor'); } let p = [0, 2.2, -.4]; const Q = [[.3, 3.1, -.7], [.1, 4, -.5], [0, 4.7, 0], [0, 5.1, .7]]; Q.forEach((q, i) => { b.stab(p, q, 1.25 - i * .12, i % 2 ? d : f, 'marmor', { plus: .3 }); b.keil(q[0], q[1] + .1, q[2] - .62, .16, .6, .5, F.gold, 'gold', { ry: 180 }); p = q; });
    b.oval(0, 5.3, 1.1, 1.2, 1, 1.6, f, 'marmor'); b.oval(0, 5.1, 1.9, .84, .6, 1, f, 'marmor'); for (const s of [-1, 1]) { b.stab([s * .3, 5.7, .8], [s * .7, 6.7, .1], .2, F.goldH, 'gold'); b.stab([s * .55, 6.3, .4], [s * 1, 6.5, .5], .14, F.goldH, 'gold'); auge(b, s * .42, 5.5, 1.62, .26); b.stab([s * .3, 5.1, 2.2], [s * 1.2, 4.6, 2.7], .08, F.goldH, 'gold'); b.stab([s * .7, 3.6, -.3], [s * 1.5, 3.1, .6], .4, f, 'marmor'); } b.kugel(1.6, 3.3, .8, .7, F.jadeH, 'neon', { licht: 13, glut: .7 }); },
  tiger: (b) => { // Byakko: sitzender Tiger
    const f = '#e9e6ee', d = '#3a3a48'; b.oval(0, 2, -.5, 2.1, 2.9, 2.2, f, 'marmor', { rx: 18 }); for (const s of [-1, 1]) { b.stab([s * .6, 0, 1], [s * .6, 2.6, .3], .7, f, 'marmor'); b.oval(s * .6, .28, 1.3, .8, .5, 1, f, 'marmor'); b.oval(s * .95, .7, -.6, 1, 1.4, 1.9, f, 'marmor'); b.keil(s * .62, 5.2, .1, .5, .6, .34, f, 'marmor', { rz: -s * 14 }); b.oval(s * .7, 4.1, .75, .6, .7, .5, f, 'marmor'); auge(b, s * .4, 4.45, 1.12, .28); for (let i = 0; i < 3; i++) b.block(s * .86, 3 - i * .55, -.35 - i * .2, .5, .14, .9, d, 'marmor', { rz: s * 30, ...S }); b.block(s * .3, 5.02, .7, .12, .1, .7, d, 'marmor', { ry: s * 12, ...S }); }
    b.oval(0, 4.2, .4, 1.9, 1.7, 1.7, f, 'marmor'); b.oval(0, 3.9, 1.15, .95, .7, .8, f, 'marmor'); b.oval(0, 4.05, 1.55, .36, .24, .2, d, 'marmor'); b.stab([0, .6, -1.5], [1.3, .7, -2], .4, f, 'marmor'); b.stab([1.3, .7, -2], [1.7, 1.9, -1.8], .36, d, 'marmor'); },
  phoenix: (b) => { // Suzaku: Vogel mit erhobenen Schwingen
    const f = '#e0573a', d = '#b03424'; b.oval(0, 2.7, 0, 1.5, 2, 2, f, 'marmor', { rx: -24 }); b.stab([0, 3.4, .4], [0, 4.6, .8], .6, f, 'marmor'); b.kugel(0, 4.9, .9, .95, f, 'marmor'); b.keil(0, 4.85, 1.6, .26, .3, .7, F.goldH, 'gold', { ry: 180 }); for (const s of [-1, 1]) { auge(b, s * .36, 5.05, 1.2, .24); b.stab([s * .35, 1.8, .1], [s * .4, .1, .3], .24, F.gold, 'gold'); for (let i = 0; i < 5; i++) { const a = (24 + i * 17) / G, l = 3.3 - i * .3; b.stab([s * .6, 3, -.1], [s * (.6 + cos(a) * l), 3 + sin(a) * l, -.4 - i * .1], .5 - i * .04, i % 2 ? F.papier : f, 'marmor'); } b.stab([s * .1, 5.3, .8], [s * .3, 6, .5], .12, F.goldH, 'gold'); }
    for (let i = 0; i < 5; i++) { const x = (i - 2) * .5; b.stab([x * .3, 2.2, -.8], [x * 1.6, 1.4 + abs(i - 2) * -.2, -2.7], .38, i % 2 ? F.papier : d, 'marmor'); b.kugel(x * 1.6, 1.4 - abs(i - 2) * .2, -2.8, .5, F.goldH, 'gold'); } },
  schildkroete: (b) => { // Genbu: Schildkröte mit Schlange
    const f = '#5a6a5e', d = '#3f4d48'; b.oval(0, 1.7, -.2, 3.6, 2.7, 4, d, 'marmor'); b.zyl(0, 1.2, -.2, 4, .5, f, 'marmor'); for (let i = 0; i < 6; i++) { const a = i * PI / 3; b.zyl(cos(a) * 1.05, 2.72 - .3, -.2 + sin(a) * 1.15, 1, .3, f, 'marmor', { rx: sin(a) * 34, rz: -cos(a) * 34, ...S }); } b.zyl(0, 3.02, -.2, 1.1, .2, F.jadeD, 'jade', S);
    for (const s of [-1, 1]) for (const z of [1.2, -1.6]) b.oval(s * 1.5, .5, z, 1, 1, 1.3, f, 'marmor'); b.stab([0, 1.6, 1.5], [0, 2.4, 2.5], .8, f, 'marmor'); b.oval(0, 2.7, 2.8, 1, .9, 1.2, f, 'marmor'); for (const s of [-1, 1]) auge(b, s * .36, 2.9, 3.16, .24);
    let p = [-1.7, 1, -1.8]; const Q = [[-2, 2.2, 0], [-.6, 3.5, .6], [1, 3.4, -.6], [.8, 4.2, -1.4], [0, 5.1, -.7], [0, 5.3, .2]]; Q.forEach((q, i) => { b.stab(p, q, .5 - i * .02, i % 2 ? '#7fae8a' : '#5f8f72', 'marmor', { plus: .2 }); p = q; }); b.oval(0, 5.35, .6, .6, .44, .9, '#7fae8a', 'marmor'); },
};
export const WACHTPLAETZE = [['drache', -40, -193, '龍'], ['tiger', -29, -193, '虎'], ['phoenix', 29, -193, '雀'], ['schildkroete', 40, -193, '亀']];
// ── Spiegelhof: Strahl, drehbare Spiegel, Kristall ── (Mitte 48, -168; x/z lokal)
export { SPIEGEL };

export function questbau(b) {
  b.ordner('Dachstufen', () => DACHSTUFEN.forEach(([x, y, z, f, g]) => laternenStufe(b, x, y, z, { farbe: f, gruppe: g })));
  b.ordner('Baumspirale', () => { SPIRALE.forEach(([x, y, z], i) => laternenStufe(b, x, y, z, { d: 5.6 - i * .08, farbe: i % 2 ? F.papierH : '#8dffcb', gruppe: 6 }));
    // Nest über der Krone
    b.an(BAUM[0], H + 50, BAUM[2], 0, () => { b.zyl(0, -.3, 0, 11, .6, F.holzH, 'bretter', { name: 'Nest' }); b.deko(() => { b.zyl(0, -.5, 0, 11.6, .4, F.lack, 'lack'); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; b.stab([cos(a) * 4.9, .2, sin(a) * 4.9], [cos(a + .7) * 5.2, .9 + (i % 3) * .3, sin(a + .7) * 5.2], .42, i % 2 ? F.holz : '#7a5638', 'holz'); } b.zyl(0, .3, 0, 2.4, .7, F.steinD, 'marmor'); b.zyl(0, .7, 0, 2.8, .2, F.gold, 'gold'); b.oval(0, -3, 0, 8, 5, 8, F.papierH, 'papier', { licht: 6, glut: .9 }); }); b.licht(0, 1, 0, F.jade, 24, 1, 6); b.punkt('nest', 0, 1, 0); }); });
  b.ordner('Vier Wächter', () => { WACHTPLAETZE.forEach(([id, x, z, k], i) => b.an(x, H + .15, z, 0, () => {
    b.zyl(0, .5, 0, 7, 1, F.steinD, 'fels'); b.zyl(0, 1.1, 0, 6.2, .3, F.steinH, 'platten'); b.deko(() => { for (let q = 0; q < 4; q++) b.block(sin(q * PI / 2) * 2.75, 1.3, -cos(q * PI / 2) * 2.75, .5, .12, .5, F.gold, 'gold', { ry: 45, ...S }); });
    b.bewegt(0, 1.25, 0, 0, 'frei', { name: 'waechter:' + (i + 1) }, () => { b.deko(() => { b.zyl(0, .2, 0, 4.9, .4, F.stein, 'marmor'); b.keil(0, .24, 2.5, .9, .3, .8, F.gold, 'gold'); b.an(0, .4, 0, 0, () => WAECHTER[id](b)); }); });
    b.schrift(0, .55, 3.52, 1, .9, k, { farbe: F.goldH, art: 'kanji' }); b.punkt('waechter' + (i + 1), 0, 0, 4.6); b.licht(0, 4, 2, F.jade, 13, .9, 13);
  }));
  // Stele mit dem Rätsel
  b.an(-34.5, H + .15, -186.5, 0, () => { b.block(0, .4, 0, 4, .8, 2, F.steinD, 'fels'); b.block(0, 3, 0, 3, 4.8, .8, F.stein, 'marmor'); b.deko(() => { b.block(0, 5.6, 0, 3.6, .5, 1.3, F.lack, 'lack'); b.schrift(0, 3.2, .42, 2.4, 3.8, '四神', { farbe: '#1f4a3c', art: 'kanji' }); }); b.punkt('stele', 0, .2, 2.6); }); });
  // Himmelsrichtungen am Ritualkreis
  b.ordner('Windrose', () => b.deko(() => { for (const [k, x, z] of [['北', 0, -1], ['東', 1, 0], ['南', 0, 1], ['西', -1, 0]]) { b.zyl(x * 19.6, H + .3, -172 + z * 19.6, 3, .5, F.steinD, 'fels'); b.schrift(x * 19.6, H + .57, -172 + z * 19.6, 2, 2, k, { farbe: F.goldH, art: 'kanji', rx: -90 }); } }));
  b.ordner('Spiegelhof', () => b.an(SPIEGEL.mitte[0], SPIEGEL.mitte[1], SPIEGEL.mitte[2], 0, () => {
    const q = SPIEGEL.quelle, z = SPIEGEL.ziel; b.an(q[0], 0, q[1], 0, () => { b.zyl(0, .3, 0, 2.6, .6, F.steinD, 'fels'); b.zyl(0, 1.4, 0, 1.4, 2, F.stein, 'marmor'); b.deko(() => { b.zyl(0, 3.2, 0, 2.4, .5, F.gold, 'gold', { achse: 'x' }); b.zyl(.1, 3.2, 0, 1.9, .5, '#dff2ff', 'neon', { achse: 'x', licht: 6, glut: 1.1 }); }); b.licht(0, 3, 0, '#cfe8ff', 13, .9, 6); });
    b.an(z[0], 0, z[1], 0, () => { b.zyl(0, .3, 0, 3, .6, F.steinD, 'fels'); b.zyl(0, 1.2, 0, 1.6, 1.4, F.stein, 'marmor'); b.zyl(0, 2, 0, 2.2, .3, F.gold, 'gold'); b.deko(() => { b.bewegt(0, 3.3, 0, 0, 'schweben', { name: 'kristall', h: .14, v: 1.4, dreh: 24 }, () => { for (const s of [0, 180]) for (let i = 0; i < 4; i++) b.an(0, 0, 0, i * 90, () => b.keil(0, .7, .32, .9, 1.3, .62, i % 2 ? '#bfe9ff' : '#e6f7ff', 'glas', { ry: 180, t: .1 }), s, 0); b.oval(0, 0, 0, .7, 1.6, .7, '#dff6ff', 'neon', { licht: 14, glut: 1.2 }); }); }); b.punkt('kristall', 0, 1, 0); b.licht(0, 3, 0, '#bfe9ff', 20, 1.3, 14); });
    SPIEGEL.spiegel.forEach(([x, zz], i) => b.an(x, 0, zz, 0, () => { b.zyl(0, .3, 0, 2.4, .6, F.steinD, 'fels'); b.zyl(0, 1.1, 0, 1, 1.2, F.stein, 'marmor'); b.bewegt(0, 1.7, 0, 0, 'frei', { name: 'spiegel:' + (i + 1) }, () => b.deko(() => { b.zyl(0, .1, 0, 1.5, .3, F.gold, 'gold'); for (const s of [-1, 1]) b.stab([s * .9, .1, 0], [s * 1.4, 1.5, 0], .22, F.gold, 'gold'); b.zyl(0, 1.5, 0, 2.9, .34, F.gold, 'gold', { achse: 'z' }); b.zyl(0, 1.5, .08, 2.5, .34, '#dcefff', 'metall', { achse: 'z' }); b.zyl(0, 1.5, -.1, 2.4, .34, F.jadeD, 'lack', { achse: 'z' }); })); b.punkt('spiegel' + (i + 1), 0, 0, 0); }));
    for (const [x, zz, s] of SPIEGEL.stein) fels(b, x, -.3, zz, s, { moos: true });
  }));
  // Quelle im Nordosten hinter der Pagode
  b.ordner('Mondquelle', () => b.an(66, H, -258, -36, () => {
    for (const [x, y, z, s] of [[-3.4, 0, -3, 4], [3, 0, -3.4, 4.6], [0, 1, -5.4, 5.4], [-4.6, 0, 1, 2.2], [4.8, 0, .6, 2.4]]) fels(b, x, y, z, s, { moos: true }); b.zyl(0, .45, 1, 7.6, .9, F.stein, 'fels'); b.deko(() => { b.zyl(0, .86, 1, 6.6, .16, '#4fd0c0', 'neon', { licht: 6, glut: .32 }); b.stab([0, 4.2, -3.6], [0, 3.4, -.4], .6, '#8fb35a', 'glatt'); b.stab([0, 3.3, -.3], [0, 1, .5], .34, '#d8fff6', 'glas', { t: .25 }); b.funken(0, 1.1, .6, { Rate: 9, Lifetime: [.5, 1], Speed: [1.5, 3], SpreadAngle: [40, 40], Size: [[0, .3], [1, 0]], Color: '#d8fff6', Texture: 'schein', Acceleration: [0, -9, 0], weit: 70 }); }); b.licht(0, 2, 2, F.jade, 20, 1, 6); b.punkt('quelle', 0, 0, 6); b.an(6.4, 0, 4, 0, () => steinLaterne(b, { gruppe: 6, glut: '#8dffcb' }));
  }));
  // Wegweiser am Platzrand
  b.ordner('Wegweiser', () => { const weg = (x, z, ry, l) => b.an(x, 0, z, ry, () => { b.zyl(0, 2.9, 0, .42, 5.8, F.holzD, 'holz'); b.deko(() => { b.kugel(0, 5.95, 0, .6, F.gold, 'gold'); l.forEach(([t, k, s], i) => b.an(0, 5 - i * 1.25, .3, 0, () => { b.block(s * .5, 0, 0, 5, 1, .22, i % 2 ? F.holz : F.holzH, 'bretter'); b.block(s * 3, 0, 0, .71, .71, .21, i % 2 ? F.holz : F.holzH, 'bretter', { rz: 45 }); b.schrift(s * .5 - s * 1.95, 0, .12, .86, .86, k, { farbe: F.goldH, art: 'kanji' }); b.schrift(s * .5 + s * .5, 0, .12, 3.6, .76, t, { farbe: F.weiss, art: 'titel' }); })); }); });
    weg(-37.5, -10, 58, [['Bambushain', '竹', -1], ['Laternengarten', '灯', -1]]); weg(38.5, 21, -66, [['Koi-Teich', '鯉', 1], ['Wachturm', '塔', 1]]); weg(8.4, -31, 0, [['Großer Tempel', '龍', 1], ['Glockenhof', '鐘', -1]]); weg(8.6, 60, 180, [['Ankunftstor', '門', 1], ['Flussufer', '川', -1]]); });
  // Wege vom Platz zu den Ausgängen
  b.ordner('Querwege', () => { for (const [x0, z0, x1, z1] of [[-31, -8, -48, 3], [-48, 3, -82, 6], [36, 20, 48, 27]]) { const l = Math.hypot(x1 - x0, z1 - z0); b.an((x0 + x1) / 2, .012, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0) * G, () => b.block(0, .02, 0, 6, .16, l + 3, F.weg, 'sand', { boden: true, ...S })); } });
}
export { mische, busch, fass, kiste, papierZick, andon, min, round };
