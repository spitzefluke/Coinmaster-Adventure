// Waren im Jade-Laden, die du auf der Seite einträgst. Gespeichert wird im Artefakt (db), sonst nur in diesem Browser.
import * as D from './daten.js';
const KEY = 'jadefest-waren-1', FELDER = ['name', 'preis', 'text', 'gegenstand'];

// Aus den eingetragenen Feldern wird die Ware, wie Spiel und Roblox-Paket sie brauchen
export function fertigeWare(i, e) {
  const v = D.WAREN[i], name = (e.name || '').trim(), text = (e.text || '').trim(), offen = name !== '';
  return { id: v.id, zeichen: v.zeichen, name: offen ? name : v.name, preis: e.preis || v.preis, text: text || (offen ? 'Nur beim Jadefest.' : v.text), offen, gegenstand: (e.gegenstand || '').trim() };
}
export function warenLaden(netz, beiAenderung) {
  const L = { beiMeldung: () => {}, beiNeu: () => {} }, eintrag = D.WAREN.map(() => ({})); let db = null, uhr = null; const schmutzig = new Set();
  const lokal = () => { try { localStorage.setItem(KEY, JSON.stringify(eintrag)); return true; } catch { return false; } };
  const uebernimm = () => { netz.waren.splice(0, netz.waren.length, ...eintrag.map((e, i) => fertigeWare(i, e))); beiAenderung(); };
  const rein = (o) => { const e = {}; for (const f of FELDER) if (o && (typeof o[f] === 'string' || typeof o[f] === 'number')) e[f] = f === 'preis' ? Math.max(1, Math.min(1e6, Math.round(Number(o[f])) || 1)) : String(o[f]).slice(0, 140); return e; };
  try { const l = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(l)) l.slice(0, eintrag.length).forEach((o, i) => { eintrag[i] = rein(o); }); } catch { /* privater Modus */ }
  netz.waren.splice(0, netz.waren.length, ...eintrag.map((e, i) => fertigeWare(i, e)));
  async function sichere() {
    uhr = null; const da = lokal(); if (!db) { L.beiMeldung(da ? 'In diesem Browser gespeichert.' : 'Speichern ist hier nicht möglich. Lade das Paket, bevor du die Seite schließt.'); return; }
    const dran = [...schmutzig]; schmutzig.clear(); L.beiMeldung('Speichert …');
    try { for (const i of dran) await db.doc(`laden/${D.WAREN[i].id}`).set({ ...eintrag[i] }); L.beiMeldung('Gespeichert.'); } catch (x) { for (const i of dran) schmutzig.add(i); console.warn(x); L.beiMeldung('Nur in diesem Browser gespeichert. Im Artefakt ging es gerade nicht.'); }
  }
  L.hole = (i) => ({ preis: D.WAREN[i].preis, ...eintrag[i] });
  L.setze = (i, neu) => { Object.assign(eintrag[i], rein({ ...eintrag[i], ...neu })); for (const f of FELDER) if (neu[f] === '') delete eintrag[i][f]; schmutzig.add(i); uebernimm(); L.beiMeldung('Speichert …'); clearTimeout(uhr); uhr = setTimeout(sichere, 700); };
  if (window.claude?.use) window.claude.use('db').then((d) => { // Stand aus dem Artefakt holen und Änderungen von anderen Geräten übernehmen
    if (!d) return; db = d; d.collection('laden').onSnapshot((s) => { let neu = false; for (const q of s.docs) { const i = D.WAREN.findIndex((w) => w.id === q.id); if (i < 0 || schmutzig.has(i)) continue; const e = rein(q.data()); if (JSON.stringify(e) !== JSON.stringify(rein(eintrag[i]))) { eintrag[i] = e; neu = true; } } if (neu) { lokal(); uebernimm(); L.beiNeu(); } if (schmutzig.size && !uhr) uhr = setTimeout(sichere, 200); }, (x) => { console.warn(x); });
  }).catch(() => {});
  return L;
}
