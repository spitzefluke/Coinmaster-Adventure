// Das Portal neben dem Spawn: ein Torii auf zwei runden Steinstufen, darin ein Jadewirbel, daneben eine Tafel.
// Vorderseite im Plan nach +Z; beim Schreiben wird alles gedreht, damit in Roblox die Vorderseite (−Z) zum Spawn zeigt.
import { cf, mul, Bauplan } from '../bau.js';
import { F, torii, steinLaterne, fuchs } from '../welt/bausteine.js';
import { eig as e } from './rbxmx.js';
import { schreibePlan, schreibeTraeger } from './welt.js';

const { cos, sin, PI } = Math, G = 180 / PI, S = { schatten: false };
const WIRBEL = [38, 58, 82]; // Grad je Sekunde; den Dreh übernimmt der Client

function gestell() {
  const b = new Bauplan('Portal', 21);
  b.zyl(0, .25, 0, 15.5, .5, F.steinD, 'fels'); b.zyl(0, .72, 0, 12.6, .5, F.steinH, 'platten');
  b.deko(() => { for (let i = 0; i < 16; i++) { const a = i * PI / 8; b.block(cos(a) * 6.95, .53, sin(a) * 6.95, .5, .1, .9, i % 4 ? F.gold : F.jade, i % 4 ? 'gold' : 'neon', { ry: -a * G, glut: .8, ...S }); } });
  b.an(0, .95, 0, 0, () => {
    torii(b, { w: 10.4, h: 11.6, d: 1.2, tafel: '翡翠', seil: true });
    b.deko(() => {
      // Weltentor: durchsichtige Scheibe, davor und dahinter drehen sich die Arme (siehe schreibePortal)
      b.zyl(0, 4.7, 0, 7.6, .08, F.jade, 'glas', { achse: 'z', t: .45, ...S }); b.zyl(0, 4.7, 0, 8.1, .06, F.jadeH, 'neon', { achse: 'z', t: .72, glut: .7, ...S });
      b.licht(0, 4.7, 1.4, F.jade, 22, 1.6, 0); b.licht(0, 4.7, -1.4, F.jade, 18, 1.2, 0);
      b.funken(0, 4.7, 0, { Texture: 'funke', Rate: 22, Lifetime: [.9, 2], Speed: [.6, 2.6], SpreadAngle: [180, 180], Size: [[0, 0], [.3, .5], [1, 0]], Color: [[0, '#eafff6'], [1, F.jade]], flaeche: [6.4, 6.4, .5] });
      b.funken(0, .2, 0, { Texture: 'schein', Rate: 9, Lifetime: [2.2, 3.6], Speed: [1.2, 2.6], SpreadAngle: [10, 10], Size: [[0, 0], [.2, .34], [1, 0]], Color: [[0, '#ffe9b0'], [1, '#ffb45e']], flaeche: [11, .2, 5] });
      b.funken(0, 4.7, .1, { Texture: 'ring', Rate: .7, Lifetime: [2.4, 2.4], Speed: 0, Size: [[0, 1.5], [1, 9.5]], Color: F.jadeH, Transparency: [[0, 1], [.25, .55], [1, 1]], flaeche: [.1, .1, .1] });
    });
    for (const s of [-1, 1]) { b.an(s * 7.4, -.95, 2.6, 0, () => steinLaterne(b, { s: .92, glut: F.jadeH })); }
  });
  b.an(-4.3, .95, 3.7, 14, () => fuchs(b, { s: .72 })); b.an(4.3, .95, 3.7, -14, () => fuchs(b, { s: .72 }));
  // Tafel mit dem Namen des Festes
  b.an(9.1, 0, 3.9, -16, () => {
    for (const x of [-1.5, 1.5]) b.block(x, 2.2, 0, .26, 4.4, .26, F.holzD, 'holz');
    b.deko(() => { b.block(0, 3, 0, 3.5, 2.3, .2, F.holz, 'bretter'); b.block(0, 4.28, 0, 4, .24, .7, F.dachG, 'ziegel'); for (const y of [1.86, 4.12]) b.block(0, y, .06, 3.5, .1, .16, F.gold, 'gold', S);
      b.schrift(0, 3.38, .13, 3.1, 1, 'Jadefest', { farbe: F.goldH, art: 'titel' }); b.schrift(0, 2.5, .13, 3.1, .46, 'Das Dorf über den Wolken', { farbe: F.weiss, art: 'titel' }); });
  });
  // Das Portal steht still: Nur der Wirbel dreht sich, die Füchse gehören hier zu keiner bewegten Gruppe
  for (const l of [b.teile, b.partikel, b.schilder]) for (const x of l) x.gruppe = -1;
  for (const l of b.lichter) l.bewegt = -1;
  return b;
}
function arm(i) {
  const b = new Bauplan('Arm', 3), farbe = ['#d8fff0', F.jadeH, F.jade][i];
  b.deko(() => { for (const v of [0, PI]) for (let k = 0; k < 9; k++) { const a = k * .36 + i * 2.1 + v, r = 3.7 - k * .36; b.block(cos(a) * r, sin(a) * r, 0, 1.36 - k * .09, .2 - k * .012, .06, farbe, 'neon', { rz: a * G + 78, glut: .85, ...S }); } });
  return b;
}
export function schreibePortal(s) {
  const dreh = cf(0, 0, 0, 0, 180, 0), mitte = s.kennung();
  s.ding('Model', [e.text('Name', 'Portal'), e.bezug('PrimaryPart', mitte)], () => {
    schreibeTraeger(s, 'Mitte', cf(), [1, .2, 1], null, { ref: mitte }); // Drehpunkt: Boden in der Mitte, Vorderseite −Z
    schreibePlan(s, gestell(), dreh, { welt: false });
    schreibeTraeger(s, 'Eintritt', mul(dreh, cf(0, 4.2, 0)), [6, 6, 2], () => s.ding('ProximityPrompt', [e.text('Name', 'JadefestEintritt'), e.text('ActionText', 'Das Fest betreten'), e.text('ObjectText', 'Jadefest'), e.zahl('MaxActivationDistance', 13), e.an('RequiresLineOfSight', false)]));
    s.ding('Folder', [e.text('Name', 'Wirbel')], () => WIRBEL.forEach((v, i) => s.ding('Model', [e.text('Name', `Arm${i + 1}`), e.attribute({ Tempo: v })], () => schreibePlan(s, arm(i), mul(dreh, cf(0, 5.65, .12 + i * .07)), { welt: false }))));
  });
}
