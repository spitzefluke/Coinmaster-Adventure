// Gemeinsamer Zustand der laufenden Sitzung auf dem Gerät des Spielers
import * as P from '../spiel/plattform.js';
import * as D from '../daten.js';
import * as R from './regeln.js';

export const S = { stand: R.neuerStand(), tag: 0, waren: D.WAREN, quest: null, fenster: null, zu: 0, hoerer: [], aus: false };
export const beiAenderung = (fn) => { S.hoerer.push(fn); };
export function melde() { for (const fn of S.hoerer) fn(); }
// Frage an den Server; der neue Stand kommt mit der Antwort zurück
export function* frage(aktion, daten = {}) {
  const r = yield* P.frage(aktion, daten); if (r.stand) { S.stand = r.stand; S.tag = r.tag; S.waren = r.waren; melde(); } return r;
}
// Steuerung und HUD sperren, solange ein Fenster oder eine Szene läuft (zählt mit, darf verschachtelt sein)
export function sperre(an) { S.zu = Math.max(0, S.zu + (an ? 1 : -1)); P.steuerung(S.zu === 0); melde(); }
export const frei = () => S.zu === 0;
export const geber = (id) => D.GEBER.find((g) => g.id === id);
export const muenze = (id) => D.MUENZEN.find((m) => m.id === id);
