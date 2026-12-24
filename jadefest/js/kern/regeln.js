// Spielregeln: wer was bekommt. In Roblox laufen sie nur auf dem Server, in der Vorschau auf der Seite.
// stand = gespeicherter Stand eines Spielers, um = Umgebung (Uhr, Tag, Ort des Spielers, Haken ins übrige Spiel)
import * as H from './hilfen.js';
import { feld, setzeFeld } from './hilfen.js';
import * as D from '../daten.js';
import * as R from './denken.js';

export const neuerStand = () => ({ version: 1, jade: 0, quests: {}, muenzen: {}, waren: {}, tor: false, gaben: {}, ritual: { tag: 0, mal: 0, gesamt: 0 }, gesehen: {} });
const nein = (grund) => ({ ok: false, grund });

// So lange dauert eine Quest mindestens (Sekunden). Schneller geht es nur mit Schummeln.
const MINDEST = { lichter: 14, lied: 16, daecher: 14, scherben: 14, siegel: 3, iaido: 12, perlen: 14, wasser: 3, fische: 6, glocken: 14, gedicht: 3, trommel: 38, schwaenze: 14, masken: 5, schatten: 12 };

export const geberFertig = (stand, g) => g.quests.every((q) => feld(stand.quests, q.id) !== undefined);
export function fertigeGeber(stand) { let n = 0; for (const g of D.GEBER) if (geberFertig(stand, g)) n++; return n; }
// Die Prüfung (dritte Quest) gibt es erst, wenn Suche und Rätsel geschafft sind
export function gesperrt(stand, g, q) { if (q.art !== 'pruefung' || feld(stand.quests, q.id) !== undefined) return false; return !g.quests.every((x) => x.art === 'pruefung' || feld(stand.quests, x.id) !== undefined); }
export function lohnFuer(stand, q, tag) { const alt = feld(stand.quests, q.id); if (alt === undefined) return q.lohn; return alt.tag === tag ? 0 : Math.floor(q.lohn * D.EVENT.tagesfaktor + .5); }
export function gabenZahl(stand) { let n = 0; for (const g of D.GABEN) if (feld(stand.gaben, g.id)) n++; return n; }
export const ritualFrei = (stand, tag) => stand.ritual.tag !== tag || stand.ritual.mal < D.EVENT.ritualProTag;

function starte(stand, d, um) {
  const f = D.quest(d.id); if (!f) return nein('Diese Quest gibt es nicht.'); if (gesperrt(stand, f.g, f.q)) return nein('Schaff zuerst die Suche und das Rätsel.');
  stand.aktiv = { id: d.id, seit: um.jetzt, saat: 1 + Math.floor(um.zufall() * 900000000), funde: {} }; return { ok: true, saat: stand.aktiv.saat };
}
function fund(stand, d, um) {
  const a = stand.aktiv; if (!a || a.id !== d.id) return nein('Diese Suche läuft nicht.'); const l = feld(D.ORTE, d.id); if (!l || typeof d.nr !== 'number' || d.nr < 0 || d.nr >= l.length || d.nr % 1 !== 0) return nein('Hier ist nichts.');
  const s = `n${d.nr}`; if (feld(a.funde, s)) return nein('Schon gefunden.'); const o = l[d.nr]; if (um.ort && H.hypot(um.ort[0] - o[0], um.ort[2] - o[1]) > 26) return nein('Du bist zu weit weg.');
  setzeFeld(a.funde, s, true); return { ok: true, anzahl: H.zaehle(a.funde) };
}
// Rätsel rechnet der Server nach, bei Prüfungen zählt die Mindestzeit
function geloest(id, saat, w) {
  if (id === 'siegel') { if (!w || !w.zuege || w.zuege.length > 40) return false; let r = R.siegelStart(saat); for (const k of w.zuege) { if (k !== 0 && k !== 1 && k !== 2 && k !== 3) return false; r = R.siegelZug(r, k); } return R.siegelOffen(r); }
  if (id === 'wasser') { if (!w || !w.dreh || w.dreh.length !== R.N * R.N) return false; const z = R.wasserFeld(saat); z.forEach((c, i) => { c.dreh = H.rest(w.dreh[i], 4); }); return R.wasserLauf(z).ziel; }
  if (id === 'gedicht') { if (!w || !w.folge) return false; const l = R.gedicht(saat).loesung; return w.folge.length === l.length && l.every((x, i) => x === w.folge[i]); }
  if (id === 'masken') { if (!w || !w.wahl) return false; return D.MASKEN.runden.every((_, i) => R.maskenRaetsel(saat, i).loesung === w.wahl[i]); }
  return true;
}
function gibMuenze(stand, id, um) { const nr = um.nummer(id); setzeFeld(stand.muenzen, id, { nr, am: um.jetzt }); um.muenze(id, nr); return { id, nr }; }
function fertig(stand, d, um) {
  const a = stand.aktiv, f = D.quest(d.id); if (!f || !a || a.id !== d.id) return nein('Diese Quest läuft nicht.');
  if (um.jetzt - a.seit < feld(MINDEST, d.id)) return nein('Das ging zu schnell.');
  if (f.q.art === 'suche') { if (H.zaehle(a.funde) < f.q.ziel) return nein('Es fehlt noch etwas.'); } else if (!geloest(d.id, a.saat, d.werte)) return nein('Das stimmt noch nicht.');
  const lohn = lohnFuer(stand, f.q, um.tag), alt = feld(stand.quests, d.id); stand.jade += lohn; stand.aktiv = null; setzeFeld(stand.quests, d.id, { mal: alt ? alt.mal + 1 : 1, tag: um.tag });
  let muenze = null; if (geberFertig(stand, f.g) && feld(stand.muenzen, f.g.muenze) === undefined) muenze = gibMuenze(stand, f.g.muenze, um);
  return { ok: true, lohn, erst: alt === undefined, muenze };
}
function gabe(stand, d, um) {
  if (!stand.tor) return nein('Das Tor ist noch zu.'); const g = D.GABEN.find((x) => x.id === d.id); if (!g) return nein('Diese Gabe gibt es nicht.'); if (feld(stand.gaben, g.id)) return nein('Diese Gabe hast du schon.');
  if (um.ort && (um.ort[2] > -120 || um.ort[1] < 30)) return nein('Du bist nicht im Tempel.'); if (g.mindest !== undefined && !(typeof d.menge === 'number' && d.menge >= g.mindest)) return nein('Es ist zu wenig Wasser übrig.');
  setzeFeld(stand.gaben, g.id, true); stand.jade += D.EVENT.itemLohn; return { ok: true, lohn: D.EVENT.itemLohn, anzahl: gabenZahl(stand) };
}
function ritual(stand, d, um) {
  if (gabenZahl(stand) < D.GABEN.length) return nein('Es fehlen noch Gaben.'); if (!ritualFrei(stand, um.tag)) return nein('Der Drache schläft. Morgen kannst du ihn wieder rufen.'); if (um.ort && (um.ort[2] > -120 || um.ort[1] < 30)) return nein('Du bist nicht im Tempel.');
  if (!um.besitzt(stand, d.muenze)) return nein('Diese Münze hast du nicht.');
  stand.gaben = {}; if (stand.ritual.tag !== um.tag) { stand.ritual.tag = um.tag; stand.ritual.mal = 0; } stand.ritual.mal += 1; stand.ritual.gesamt += 1; stand.jade += D.EVENT.ritualLohn;
  const mutiert = um.zufall() < D.EVENT.mutationChance; if (mutiert) um.mutiere(stand, d.muenze);
  let geheim = null; if (feld(stand.muenzen, 'drache') === undefined) geheim = gibMuenze(stand, 'drache', um);
  return { ok: true, lohn: D.EVENT.ritualLohn, mutiert, geheim };
}
function kauf(stand, d, um) {
  const w = um.waren.find((x) => x.id === d.id); if (!w) return nein('Diese Ware gibt es nicht.'); if (!w.offen) return nein('Diese Ware ist noch verhüllt. Komm bald wieder!'); if (stand.jade < w.preis) return nein('Dir fehlen noch Jademünzen.');
  stand.jade -= w.preis; const n = feld(stand.waren, w.id); setzeFeld(stand.waren, w.id, n === undefined ? 1 : n + 1); um.ware(w); return { ok: true, ware: w.id };
}
export function bearbeite(stand, aktion, d, um) {
  if (aktion === 'stand') return { ok: true };
  if (aktion === 'starte') return starte(stand, d, um);
  if (aktion === 'fund') return fund(stand, d, um);
  if (aktion === 'fertig') return fertig(stand, d, um);
  if (aktion === 'abbruch') { stand.aktiv = null; return { ok: true }; }
  if (aktion === 'tor') { if (fertigeGeber(stand) < D.GEBER.length) return nein('Dir fehlen noch Siegel.'); stand.tor = true; return { ok: true }; }
  if (aktion === 'gabe') return gabe(stand, d, um);
  if (aktion === 'ritual') return ritual(stand, d, um);
  if (aktion === 'kauf') return kauf(stand, d, um);
  if (aktion === 'gesehen') { if (typeof d.id === 'string' && (d.id === 'intro' || d.id === 'miko' || d.id === 'laden' || D.GEBER.some((g) => g.id === d.id))) setzeFeld(stand.gesehen, d.id, true); return { ok: true }; }
  if (aktion === 'liste') return { ok: true, liste: um.liste(stand) };
  return nein('Unbekannt.');
}
