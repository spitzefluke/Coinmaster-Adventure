// Kompass unter den Siegeln: Himmelsrichtungen, Stände, Hüter, Tempel und das Ziel der laufenden Reise
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import * as D from '../daten.js';
import * as R from './regeln.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import { S, frei, beiAenderung } from './sitzung.js';

const C = B.C, GRAD = 57.29578, WEIT = 78, X = { rahmen: null, breite: 0, marken: [], winkel: 999, ort: [0, 0, 0], ziel: null, neu: true };
// Ziel des Wegweisers: { p, hex } oder null
export function ziel(p, hex = '#ffd27a') { X.ziel = p === null ? null : { p, hex }; X.neu = true; }

function marke(p, fest, kind, vorn, ziel = false) { kind.AnchorPoint = P.v2(.5, .5); kind.ZIndex = vorn ? 4 : 2; kind.Parent = X.rahmen; X.marken.push({ p, fest, kind, vorn, an: true, d: 999, nah: 0, ziel }); }
function zeichen(p, kanji, hex) { marke(p, 0, B.marke(kanji, 25, hex), true); }
function zeichne() {
  X.neu = false; X.winkel = 999; P.leere(X.rahmen); X.marken = [];
  for (let i = 0; i < 24; i++) { if (i % 6 === 0) marke(null, i * 15, B.text(['N', 'O', 'S', 'W'][i / 6], 20, { Size: P.o(26, 26), Font: 'dick', TextColor3: i === 0 ? C.rot : C.goldH }, [B.strich(C.lack0, 2)]), false); else marke(null, i * 15, B.rahmen({ Size: P.o(2, i % 3 === 0 ? 12 : 7), BackgroundColor3: C.gold, BackgroundTransparency: .35 }), false); }
  for (const g of D.GEBER) if (!R.geberFertig(S.stand, g)) zeichen(P.punkt(g.id), g.kanji, g.farbe);
  for (const g of D.HUETER) if (!R.geberFertig(S.stand, g)) zeichen(P.punkt(g.id), g.kanji, g.farbe);
  if (S.stand.tor || R.fertigeGeber(S.stand) >= 5) zeichen(P.punkt(S.stand.tor ? 'kreis' : 'siegeltor'), '龍', '#38f0a8');
  if (X.ziel) marke(X.ziel.p, 0, B.raute(15, P.farbe(X.ziel.hex)), true, true);
}
function schritt() {
  if (!P.lebt(X.rahmen) || !frei()) return; if (X.neu) zeichne(); const k = P.kamera(), w = Math.atan2(k.z[0] - k.p[0], -(k.z[2] - k.p[2])) * GRAD, i = P.ich(); if (Math.abs(w - X.winkel) < .35 && H.flach(i, X.ort) < .6) return; X.winkel = w; X.ort = i;
  for (const m of X.marken) { if (m.p) m.nah = m.ziel ? -1 : H.flach(m.p, i); const r = m.p ? Math.atan2(m.p[0] - i[0], -(m.p[2] - i[2])) * GRAD : m.fest, d = H.rest(r - w + 180, 360) - 180, an = Math.abs(d) < WEIT; if (an !== m.an) { m.an = an; m.kind.Visible = an; } m.d = an ? d : 999; if (an) m.kind.Position = P.ud(.5 + d / WEIT * .5, 0, .5, 0); }
  // Liegen Zeichen übereinander, zeigt sich nur das nächste
  for (const m of X.marken) if (m.vorn && m.an) { let frei = true; for (const n of X.marken) if (n.vorn && n.an && n !== m && Math.abs(n.d - m.d) < 11 && n.nah < m.nah) frei = false; m.kind.Visible = frei; }
}
// Hängt in der Anzeige und wird mit ihr neu gebaut
function bauRahmen(eltern, eig, s) {
  const f = P.E('Frame', { Name: 'Kompass', Size: P.o(340, 34), AnchorPoint: P.v2(.5, 0), BackgroundColor3: C.weiss, BackgroundTransparency: .12, BorderSizePixel: 0, Parent: eltern, ...eig }, [B.ecke(17), B.verlauf(B.V.lack, 90), B.strich(C.gold, 1.5, .45), B.skaliert(s), P.E('Frame', { Size: P.o(2, 34), Position: P.ud(.5, -1, 0, 0), BackgroundColor3: C.goldH, BackgroundTransparency: .55, BorderSizePixel: 0 })]);
  X.rahmen = B.rahmen({ Size: P.ud(1, -14, 1, 0), Position: P.o(7, 0), ClipsDescendants: true, ZIndex: 2, Parent: f }); X.neu = true;
}
export function bau() {
  K.U.kompass = bauRahmen; beiAenderung(() => { X.neu = true; }); let t = 0; P.jedesBild((dt) => { t -= dt; if (t <= 0) { t = .03; schritt(); } });
}
