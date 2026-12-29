// Ansprechbare Dinge in der Welt. Das nächste in Reichweite bekommt den Knopf „E“ (auf dem Handy zum Antippen).
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import * as K from './kopf.js';
import { frei } from './sitzung.js';

const Z = { liste: [], jetzt: null };
// wann() entscheidet, ob das Ziel gerade benutzbar ist
export function ziel(p, r, text, fn, wann = null) { const z = { p, r, text, fn, wann }; Z.liste.push(z); return z; }
export function zielWeg(z) { Z.liste = Z.liste.filter((x) => x !== z); }
function nutze() { const z = Z.jetzt; if (z && frei()) { P.ton('klick'); z.fn(); } }
function suche() {
  let b = null, m = 1; if (frei()) { const i = P.ich(); for (const z of Z.liste) { const d = H.abstand(i, z.p) / z.r; if (d < m && (!z.wann || z.wann())) { m = d; b = z; } } }
  Z.jetzt = b; K.ansage(b ? b.text : null, nutze);
}
export function start() { let t = 0; P.jedesBild((dt) => { t -= dt; if (t <= 0) { t = .1; suche(); } }); P.aufTaste((n, an) => { if (an && n === 'E') nutze(); }); }
