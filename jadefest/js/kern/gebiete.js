// Gebiete der Welt: Nebel und Blätter wechseln, der Name erscheint, und besondere Orte lassen sich entdecken
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as D from '../daten.js';
import * as E from './enthuellung.js';
import * as K from './kopf.js';
import { S, frage, frei } from './sitzung.js';

const G = { jetzt: null, gezeigt: null, seit: 0, ruhe: 0, fragt: false };
// Wie tief steckt man im Gebiet? Ab 0 ist man drin
function tiefe(g, x, z) { let m = -1e9; for (const k of g.kreise) m = Math.max(m, k[2] - H.hypot(x - k[0], z - k[1])); return m; }
export function gebietBei(p) { let b = null, m = 0; for (const g of D.GEBIETE) { const t = tiefe(g, p[0], p[2]) + (G.jetzt === g ? 12 : 0); if (t > m) { m = t; b = g; } } return b; }

function* entdeckt(o) {
  const r = yield* frage('entdecke', { id: o.id }); G.fragt = false; if (!r.ok || r.lohn === 0) return; P.ton('fanfare'); const i = P.ich(); P.puff([i[0], i[1] + 3, i[2]], 'gold', 40); P.puff([i[0], i[1] + 1, i[2]], 'ring', 1, o.farbe); P.spaeter(.6, () => { E.jadeRegen(r.lohn); });
  yield* K.banner(o.name, 'Neuer Ort entdeckt! Du kannst jetzt über die Karte hierher reisen.', o.kanji, o.farbe, 1.7);
}
function schritt() {
  const p = P.ich(), g = gebietBei(p); if (g !== G.jetzt) { G.jetzt = g; G.seit = P.jetzt(); P.gebiet(g); }
  if (S.quest || !frei()) G.ruhe = P.jetzt() + 3.4; if (G.fragt || P.jetzt() < G.ruhe) return; // Quest und Fenster gehen vor
  if (!S.quest) for (const o of D.REISE) if (!o.immer && !o.tor && feld(S.stand.orte, o.id) !== true) { const q = P.punkt(o.punkt); if (H.flach(p, q) < 24 && Math.abs(p[1] - q[1]) < 9) { G.fragt = true; G.gezeigt = G.jetzt; P.lauf(entdeckt(o)); return; } }
  if (G.jetzt !== G.gezeigt && P.jetzt() - G.seit > 1.2) { G.gezeigt = G.jetzt; if (G.jetzt && !S.quest) { P.ton('hauch'); P.lauf(K.banner(G.jetzt.name, G.jetzt.unter, G.jetzt.kanji, G.jetzt.farbe, 1.4)); } }
}
export function bau() { let t = 0; P.jedesBild((dt) => { t -= dt; if (t <= 0) { t = .25; schritt(); } }); }
