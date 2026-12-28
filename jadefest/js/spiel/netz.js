// „Server“ der Vorschau: rechnet mit denselben Regeln wie das Spiel und merkt sich den Stand im Browser
import * as R from '../kern/regeln.js';
import * as D from '../daten.js';
const KEY = 'jadefest-stand-1';
export const BEISPIELE = [{ id: 'stern', name: 'Goldstern', wert: 1200, farbe: '#e8b64a' }, { id: 'krone', name: 'Königskrone', wert: 4800, farbe: '#c79bff' }, { id: 'eis', name: 'Eisblume', wert: 9500, farbe: '#9adfff' }];

export class Netz {
  constructor(gedaechtnis = true) { this.g = gedaechtnis; this.stand = R.neuerStand(); this.waren = D.WAREN.map((w) => ({ ...w })); this.erzwinge = false; this.schummel = false; this.uhr = () => Date.now() / 1000; if (gedaechtnis) try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.version === 1) this.stand = { ...R.neuerStand(), ...s, aktiv: undefined }; } catch { /* privater Modus */ } }
  sichern() { if (this.g) try { localStorage.setItem(KEY, JSON.stringify({ ...this.stand, aktiv: undefined })); } catch { /* egal */ } }
  umgebung() {
    const s = this, jetzt = this.uhr(); return { jetzt, tag: Math.floor(jetzt / 86400), zufall: Math.random, ort: this.ort ? this.ort() : null, waren: this.waren,
      punkt: (n) => (s.punkt ? s.punkt(n) : [0, 0, 0]), reise() {}, nummer: () => 1 + Math.floor(Math.random() * 240), muenze() {}, ware() {},
      besitzt: (st, k) => !!st.muenzen[k] || BEISPIELE.some((b) => b.id === k), mutiere(st, k) { if (st.muenzen[k]) st.muenzen[k].mut = true; else (st.extra ||= {})[k] = true; },
      liste: (st) => s.liste(st) };
  }
  liste(st) {
    const l = []; for (const m of D.MUENZEN) { const h = st.muenzen[m.id]; if (h) l.push({ key: m.id, bild: m.id, name: m.name, wert: m.wert, farbe: m.farbe, mutation: !!h.mut, nr: h.nr }); }
    for (const b of BEISPIELE) l.push({ key: b.id, bild: b.id, name: b.name, wert: b.wert, farbe: b.farbe, mutation: !!(st.extra && st.extra[b.id]), nr: 0 }); return l;
  }
  // Abkürzung aus der Werkstatt: die Quest gilt als geschafft. Das gibt es nur in der Vorschau, nicht im Roblox-Paket.
  _geschenkt(id, um) { const q = D.quest(id).q, art = q.art; this.stand.aktiv = { id, seit: um.jetzt - 40, saat: 1, funde: Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`n${i}`, true])) }; q.art = 'suche'; try { return R.bearbeite(this.stand, 'fertig', { id }, um); } finally { q.art = art; } }
  *frage(aktion, daten) { yield .08; const um = this.umgebung(); if (this.erzwinge) um.zufall = () => 0; const r = aktion === 'fertig' && this.schummel ? this._geschenkt(daten.id, um) : R.bearbeite(this.stand, aktion, daten, um); if (aktion === 'fertig') this.schummel = false; this.sichern(); return { ...r, stand: structuredClone(this.stand), tag: um.tag, waren: this.waren }; }
  neu() { this.stand = R.neuerStand(); this.sichern(); }
}
