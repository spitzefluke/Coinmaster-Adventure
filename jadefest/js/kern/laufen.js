// Tempo der Figur: Grundtempo der Quests und Sprinten (Umschalt halten, auf dem Handy ein Knopf zum Umschalten)
import * as P from '../spiel/plattform.js';
import * as B from './teile.js';
import { S, frei, beiAenderung } from './sitzung.js';

const L = { grund: 18, will: false, verbot: 0, an: false, gui: null, sk: null, knopf: null, art: '' };
export const SPRINT = 30;
const darf = () => L.grund === 18 && L.verbot === 0;
function setze() {
  const an = L.will && darf(); if (an !== L.an) { L.an = an; P.tempoblick(an); knopfFarbe(); } P.gehen(an ? SPRINT : L.grund);
}
export function tempo(n) { L.grund = n; setze(); zeige(); }
export function verbiete(an) { L.verbot = Math.max(0, L.verbot + (an ? 1 : -1)); setze(); zeige(); }
export const sprintet = () => L.an;

function zeige() { if (L.gui) L.gui.Visible = P.schirm().touch && frei() && darf(); }
function knopfFarbe() { if (P.lebt(L.knopf)) { const v = P.kind(L.knopf, 'Farbe'); v.BackgroundTransparency = L.an ? 0 : 1; } }
function zeichne() {
  P.leere(L.gui); const a = P.schirm(), sk = B.skaliert(1), d = 66;
  const k = P.E('TextButton', { Name: 'Sprinten', Text: '', Size: P.o(d, d), Position: P.ud(1, a.art === 'gross' ? -194 : -114, 1, -30), AnchorPoint: P.v2(1, 1), BackgroundColor3: B.C.weiss, BorderSizePixel: 0, AutoButtonColor: false, Parent: L.gui }, [B.kreis(), B.verlauf(B.V.lack, 90), B.strich(B.C.weiss, 2.5, 0, B.V.gold), P.E('Frame', { Name: 'Farbe', Size: P.ud(1, 0, 1, 0), BackgroundColor3: B.C.weiss, BackgroundTransparency: 1, BorderSizePixel: 0 }, [B.kreis(), B.verlauf(B.V.jade, 90)]), B.text('走', 38, { Size: P.ud(1, 0, 1, -4), Font: 'kanji', TextColor3: B.C.goldH, ZIndex: 3 }), sk]);
  B.gefuehl(k, sk); P.klick(k, () => { L.will = !L.will; P.ton('klick'); setze(); }); L.knopf = k; knopfFarbe(); zeige();
}
export function bau() {
  L.gui = P.gui('Laufen', 6); P.beiGroesse(() => { const a = P.schirm(), k = `${a.art}${a.touch ? 't' : 'm'}`; if (k !== L.art) { L.art = k; zeichne(); } }); beiAenderung(zeige);
  P.aufTaste((n, an) => { if (n === 'Umschalt') { L.will = an; setze(); } });
  // Staub unter den Füßen
  let t = 0; P.jedesBild((dt) => { t -= dt; if (L.an && t <= 0) { t = .16; if (P.tempo() > 22 && P.amBoden() && S.zu === 0) { const i = P.ich(); P.puff([i[0], i[1] + .3, i[2]], 'staub', 2); } } });
}
