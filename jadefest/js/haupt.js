// Start der Vorschau: lädt die Welt, verbindet Spiellogik, Oberfläche, Eingabe und Klang und zeichnet jedes Bild
import { Szene } from './spiel/szene.js';
import { Eingabe } from './spiel/eingabe.js';
import { Netz } from './spiel/netz.js';
import { klang } from './spiel/ton.js';
import * as P from './spiel/plattform.js';
import { takt, zeit } from './spiel/takt.js';
import { zeichneAlles, schriftenNeu, CSS } from './ui/dom.js';
import * as Fenster from './kern/fenster.js';
import * as Enthuellung from './kern/enthuellung.js';
import * as K from './kern/kopf.js';
import * as Ablauf from './kern/ablauf.js';
import { S, frage } from './kern/sitzung.js';
import * as D from './daten.js';
import { werkstatt } from './werkstatt.js';

const $ = (s) => document.querySelector(s), feld = $('#spiel'), lade = $('#lade'), stil = document.createElement('style'); stil.textContent = CSS; document.head.append(stil);
const merke = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* privater Modus */ } return null; };
const finger = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches), test = location.hash === '#test';
const wahl = merke('jadefest-grafik') || 'auto', szene = new Szene($('#welt'), wahl === 'schoen' ? 2 : wahl === 'fluessig' ? 0 : finger ? 1 : 2), netz = new Netz(!test), sitz = P.sitz;
const G = { q: 1, summe: 0, n: 0, ruhe: 2, wahl, fertig: false, halt: test };
sitz.welt = szene; sitz.server = netz; sitz.wurzel = P.wurzel($('#ui')); sitz.touch = finger; sitz.ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; klang.an = merke('jadefest-ton') !== 'aus';
netz.ort = () => szene.fig.p; netz.punkt = (n) => P.punkt(n);

// ── Größe und Bildqualität ──
function groesse() {
  const u = $('#ui'), b = Math.max(280, u.clientWidth), h = Math.max(280, u.clientHeight); sitz.breite = b; sitz.hoehe = h; if (szene.bild) szene.groesse(b, h, Math.min(devicePixelRatio || 1, szene.stufe >= 2 ? 1.75 : 1.4) * G.q); for (const f of [...sitz.groesseGeaendert]) f();
}
function stufe(n) { szene.stufe = szene.bild.stufe = n; szene.pa.dichte = n >= 1 ? 1 : .55; groesse(); }
function messen(dt) { // läuft es ruckelig, sinkt erst die Auflösung, dann der Aufwand
  if (G.wahl !== 'auto' || document.hidden || test) return; G.ruhe -= dt; if (G.ruhe > 0) return; G.summe += dt; G.n++; if (G.n < 50) return; const m = G.summe / G.n; G.summe = G.n = 0;
  if (m > .027) { if (G.q > .62) { G.q *= .86; groesse(); } else if (szene.stufe > 0) stufe(szene.stufe - 1); G.ruhe = 1.2; } else if (m < .0145 && G.q < 1) { G.q = Math.min(1, G.q * 1.08); groesse(); G.ruhe = 5; }
}
export function grafik(w) { G.wahl = w; merke('jadefest-grafik', w); G.q = 1; stufe(w === 'schoen' ? 2 : w === 'fluessig' ? 0 : finger ? 1 : 2); }
export function tonAn(an) { klang.schalte(an); merke('jadefest-ton', an ? 'an' : 'aus'); if (an) klang.start(); }

// ── Bildschleife ──
let alt = 0, eingabe = null;
let zuAlt = null; function rechne(dt, malen = true) { takt(dt); eingabe.schritt(dt); szene.schritt(dt, malen); P.schilderSchritt(dt); const zu = S.zu > 0; if (zu !== zuAlt) { zuAlt = zu; feld.classList.toggle('zu', zu); } }
function bild(t) { requestAnimationFrame(bild); const dt = Math.min(.05, Math.max(.001, (t - alt) / 1000)); alt = t; if (document.hidden || !G.fertig || G.halt) return; rechne(dt); zeichneAlles(); klang.schritt(); messen(dt); }

// ── Laden ──
const lauf = (a, text) => { lade.querySelector('.balken i').style.width = `${a * 100}%`; lade.querySelector('.balken').setAttribute('aria-valuenow', Math.round(a * 100)); lade.querySelector('.status').textContent = text; };
async function start() {
  lade.querySelector('.hilfe').innerHTML = finger ? '<span><b>Links</b> laufen</span> <span><b>Rechts</b> umsehen</span> <span><b>Zwei Finger</b> zoomen</span>' : '<span><b>WASD</b> laufen</span> <span><b>Leertaste</b> springen</span> <span><b>Maus ziehen</b> umsehen</span> <span><b>E</b> ansprechen</span> <span><b>J</b> Questbuch</span> <span><b>M</b> Sammlung</span> <span><b>K</b> Karte</span> <span><b>Umschalt</b> sprinten</span>';
  try { await szene.lade(lauf); } catch (e) { console.error(e); lade.querySelector('.balken').hidden = true; lade.querySelector('.status').textContent = 'Die 3D-Welt konnte nicht starten. Dafür braucht der Browser WebGL 2 und die Bibliothek three.js.'; return; }
  schriftenNeu(); eingabe = sitz.eingabe = new Eingabe($('#welt'), szene, sitz); eingabe.beiTouch = () => { sitz.touch = true; eingabe.touchBau($('#touch')); eingabe.touchZeige(szene.an); groesse(); }; if (finger) eingabe.touchBau($('#touch')); eingabe.touchZeige(false); groesse(); new ResizeObserver(groesse).observe($('#ui')); G.fertig = true; zeichneAlles(); szene.schritt(.016); lauf(1, ''); lade.querySelector('.balken').hidden = true; lade.querySelector('.start').hidden = false;
  const weiter = Object.keys(netz.stand.quests).length > 0 || !!netz.stand.gesehen.intro; if (weiter) { $('#los').textContent = 'Weiterspielen'; $('#neu').hidden = false; } $('#los').focus({ preventScroll: true }); $('#los').onclick = () => los(weiter); $('#neu').onclick = () => { netz.neu(); los(false); }; requestAnimationFrame(bild); document.title = test ? 'fertig' : document.title;
}
let ging = false; function los(kurz) {
  if (ging) return; ging = true; klang.start(); P.lauf((function* () { yield* K.tueren(true); lade.classList.add('weg'); yield .3; lade.remove(); $('#wknopf').hidden = false; $('#welt').focus({ preventScroll: true }); yield* Ablauf.start(kurz); })());
}
addEventListener('pointerdown', () => { if (ging) klang.start(); }); document.addEventListener('visibilitychange', () => { alt = performance.now(); });
werkstatt({ netz, szene, grafik, tonAn, wahl: () => G.wahl, klang });
if (test) netz.uhr = () => 1.77e9 + zeit.t;
if (test) window.JF = { P, S, D, F: Fenster, E: Enthuellung, Kern: { frage }, netz, szene, zeit, takt, klang, Ablauf, K, sitz, los, G, zeichneAlles, vor(sek, dt = 1 / 30) { for (let t = 0; t < sek - 1e-6; t += dt) rechne(dt, false); zeichneAlles(); }, male() { rechne(1 / 60, true); zeichneAlles(); rechne(1 / 60, true); zeichneAlles(); } };
start();
