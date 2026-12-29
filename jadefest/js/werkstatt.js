// Werkstatt der Vorschau (Schublade rechts): zum Testen springen, Waren eintragen, Roblox-Paket laden.
// Im Spiel selbst gibt es sie nicht.
import * as D from './daten.js';
import * as P from './spiel/plattform.js';
import * as R from './kern/regeln.js';
import * as A from './kern/aufgabe.js';
import * as K from './kern/kopf.js';
import * as E from './kern/enthuellung.js';
import * as Ablauf from './kern/ablauf.js';
import { S, frage, frei } from './kern/sitzung.js';
import { warenLaden } from './waren.js';
import { speichere } from './speichern.js';

// Kleiner Baukasten für HTML: h('button.kn', { onclick }, 'Text')
function h(art, eig = {}, ...kinder) {
  const [tag, ...klassen] = art.split('.'), e = document.createElement(tag); if (klassen.length) e.className = klassen.join(' ');
  for (const [k, v] of Object.entries(eig)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...kinder.flat().filter((x) => x !== null && x !== undefined)); return e;
}

export function werkstatt({ netz, grafik, tonAn, wahl, klang }) {
  const w = document.querySelector('#werk'), auf = document.querySelector('#wknopf'), laden = warenLaden(netz, () => P.lauf(frage('stand')));
  const melde = h('p.merk', { role: 'status' }), sag = (t) => { melde.textContent = t; clearTimeout(sag.t); if (t) sag.t = setTimeout(() => { melde.textContent = ''; }, 5000); };
  const schmal = () => innerWidth < 700 || innerHeight < 520;
  const spiel = document.querySelector('#spiel');
  function zu() { w.hidden = true; spiel.classList.remove('schub'); auf.hidden = false; auf.focus({ preventScroll: true }); }
  function oeffne() { w.hidden = false; spiel.classList.add('schub'); auf.hidden = true; zeige(jetzt); w.querySelector('nav button[aria-selected=true]').focus({ preventScroll: true }); }
  auf.onclick = oeffne; w.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); zu(); } });

  // ── Springen und ansehen ──
  // Läuft auf der Spieluhr; vorher endet eine laufende Quest. Offene Fenster und Gespräche schließt man selbst.
  function tu(fn) { sag(''); if (!frei()) { sag('Schließ zuerst das offene Fenster im Spiel.'); return; } if (schmal()) zu(); P.lauf((function* () { if (S.quest) { S.quest.abbruch(); while (S.quest) yield 0; } Ablauf.wegEnde(); yield* fn(); })()); }
  function* neuerStand() { netz.sichern(); yield* frage('stand'); Ablauf.angleichen(); }
  const gebeAlles = () => { const s = netz.stand, tag = Math.floor(netz.uhr() / 86400); for (const g of D.GEBER) for (const q of g.quests) s.quests[q.id] ||= { mal: 1, tag }; for (const m of D.MUENZEN) if (!m.geheim) s.muenzen[m.id] ||= { nr: 1 + Math.floor(Math.random() * 240), am: netz.uhr() }; s.tor = true; };
  function* hin(name) { const p = P.punkt(name); yield* K.tueren(true); P.versetze(p, p[3]); P.kameraHinter(p[3]); yield .2; yield* K.tueren(false); }
  const naechster = () => D.GEBER.find((g) => !R.geberFertig(netz.stand, g));
  function* stand() {
    const g = naechster(); if (!g) { K.hinweis('Alle fünf Stände sind fertig.'); return; } const q = g.quests[2]; for (const x of g.quests.slice(0, 2)) netz.stand.quests[x.id] ||= { mal: 1, tag: Math.floor(netz.uhr() / 86400) };
    yield* frage('starte', { id: q.id }); netz.schummel = true; const r = yield* frage('fertig', { id: q.id, werte: {} }); if (r.ok) yield* Ablauf.geschafft(g, q, r);
  }
  function questFertig() { const k = S.quest; if (!k || !k.q || k.q.art === undefined || !D.quest(k.q.id)) { sag('Gerade läuft keine Quest.'); return; }
    if (k.saat === 0 && k.q.ort) { const p = P.punkt(k.q.ort); P.versetze(p, p[3]); sag('Du stehst jetzt am Ort der Quest. Drück noch einmal, um sie zu schaffen.'); return; } if (schmal()) zu(); netz.schummel = true; A.beende(k, true, ''); }
  const wahlMuenze = h('select', { 'aria-label': 'Münze' }, D.MUENZEN.map((m) => h('option', { value: m.id }, m.name))), mitSeele = h('input', { type: 'checkbox' });
  const muenzeZeigen = () => tu(function* () { const m = D.MUENZEN.find((x) => x.id === wahlMuenze.value); if (mitSeele.checked) yield* E.mutationZeigen({ bild: m.id, name: m.name, wert: m.wert, farbe: m.farbe }, true); else yield* E.neueMuenze({ id: m.id, nr: 1 }, !!m.geheim); });
  let sicher = 0; const loesche = h('button.kn.rot.breit', { type: 'button', onclick() { if (Date.now() - sicher > 4000) { sicher = Date.now(); loesche.textContent = 'Wirklich? Noch einmal drücken'; setTimeout(() => { loesche.textContent = 'Spielstand löschen'; }, 4000); return; } sicher = 0; netz.neu(); location.reload(); } }, 'Spielstand löschen');
  const kn = (text, fn, art = '') => h(`button.kn${art}`, { type: 'button', onclick: fn }, text);
  function vorschau() {
    return [h('h3', {}, 'Springen'), h('p', {}, 'Abkürzungen zum Testen. Im Roblox-Spiel gibt es sie nicht.'),
      h('div.reihe', {}, kn('Laufende Quest schaffen', questFertig), kn('Nächsten Stand abschließen', () => tu(stand)), kn('Zum Tempel', () => tu(function* () { gebeAlles(); yield* neuerStand(); yield* hin('miko:vor'); })), kn('Ritual vorbereiten', () => tu(function* () { gebeAlles(); for (const g of D.GABEN) netz.stand.gaben[g.id] = true; netz.stand.ritual.tag = 0; yield* neuerStand(); yield* hin('kreis:vor'); })), kn('1.000 Jademünzen', () => { netz.stand.jade += 1000; P.lauf(frage('stand')); }), kn('Zum Jade-Laden', () => tu(function* () { yield* hin('laden:vor'); }))),
      h('h3', {}, 'Neue Gebiete'), h('div.reihe', {}, D.HUETER.map((g) => kn(D.GEBIETE.find((x) => x.id === g.gebiet).name, () => tu(function* () { yield* hin(`${g.id}:vor`); }))), kn('Alle Orte auf der Karte', () => tu(function* () { for (const o of D.REISE) if (!o.tor) netz.stand.orte[o.id] = true; yield* neuerStand(); K.hinweis('Alle Orte sind aufgedeckt. Drück auf 図.', '#8dffcb'); }))),
      h('h3', {}, 'Münzen ansehen'), h('label.wahl', {}, 'Münze', wahlMuenze), h('label.wahl', {}, 'Mit Mutation Drachenseele', mitSeele), h('div.reihe', { style: 'margin-top:10px' }, kn('Enthüllung zeigen', muenzeZeigen, '.breit')),
      h('h3', {}, 'Einstellungen'), h('label.wahl', {}, 'Klang', h('input', { type: 'checkbox', checked: klang.an, onchange: (e) => tonAn(e.target.checked) })),
      h('label.wahl', {}, 'Grafik', h('select', { onchange: (e) => grafik(e.target.value) }, [['auto', 'Automatisch'], ['schoen', 'Schön'], ['fluessig', 'Flüssig']].map(([v, t]) => h('option', { value: v, selected: wahl() === v }, t)))),
      h('div.reihe', { style: 'margin-top:18px' }, loesche)];
  }

  // ── Jade-Laden ──
  function ware(i) {
    const d = laden.hole(i), v = D.WAREN[i], name = h('span.n', {}), preis = h('span.p', {}), kopf = () => { const x = laden.hole(i); name.textContent = x.name || v.name; preis.textContent = x.preis.toLocaleString('de-DE'); };
    const setze = (k, x) => { laden.setze(i, { [k]: x }); kopf(); }, f = (k, text, eig, breit = '') => h(`label${breit}`, {}, text, h(eig.zeilen ? 'textarea' : 'input', { id: `w${i}${k}`, value: d[k] === undefined || d[k] === null ? '' : String(d[k]), autocomplete: 'off', oninput: (e) => setze(k, eig.zahl ? Math.max(1, Math.min(1e6, Math.round(Number(e.target.value)) || v.preis)) : e.target.value), ...(eig.zeilen ? { rows: eig.zeilen } : {}), ...eig.eig }));
    kopf(); return h('details.ware', {}, h('summary', {}, h('span.z', { lang: 'ja' }, v.zeichen), name, preis), h('div.felder', {},
      f('name', 'Name', { eig: { maxLength: 32, placeholder: v.name } }), f('preis', 'Preis in Jade', { zahl: true, eig: { type: 'number', min: 1, max: 1000000, inputMode: 'numeric' } }),
      f('text', 'Beschreibung', { zeilen: 2, eig: { maxLength: 140, placeholder: 'Was kann der Gegenstand?' } }, '.breit'), f('gegenstand', 'Name des Tools in Roblox (ServerStorage)', { eig: { maxLength: 60, placeholder: 'zum Beispiel JadeSchwert' } }, '.breit')));
  }
  const ladenMerk = h('p.merk', { role: 'status' }); laden.beiMeldung = (t) => { ladenMerk.textContent = t; };
  function ladenBlatt() { return [h('p', {}, 'Trag hier ein, was es im Laden zu kaufen gibt. Name, Preis und Text stehen sofort im Spiel und landen im Roblox-Paket. Leere Plätze bleiben verhüllt.'), ladenMerk, h('div', {}, D.WAREN.map((_, i) => ware(i)))]; }
  laden.beiNeu = () => { if (!w.hidden && jetzt === 1 && !blatt.contains(document.activeElement?.closest?.('input,textarea') || null)) zeige(1); };

  // ── Roblox ──
  let baut = false; const stand2 = h('p.merk', { role: 'status' });
  async function hole(art, e) {
    if (baut) return; baut = true; const k = e.currentTarget; k.disabled = true; stand2.textContent = 'Das Paket wird gebaut. Das dauert ein paar Sekunden.'; await new Promise((r) => setTimeout(r, 60));
    try { const { baue } = await import('./export/paket.js'); const d = await baue(netz.waren, art); stand2.textContent = await speichere(d.name, d.blob); } catch (x) { console.error(x); stand2.textContent = `Das Paket konnte nicht gebaut werden: ${x.message}`; } finally { baut = false; k.disabled = false; }
  }
  const befehl = 'require(workspace.Jadefest.Installieren)()';
  function roblox() {
    return [h('p', {}, 'Alles, was du hier siehst, gibt es auch als Paket für Roblox Studio: Welt, Figuren, Effekte, Oberfläche, Quests, Laden, Tempel und Münzen.'),
      h('div.reihe', {}, h('button.kn.jade.breit', { type: 'button', onclick: (e) => hole('paket', e) }, 'Paket für Roblox Studio laden')), stand2,
      h('h3', {}, 'So kommt es ins Spiel'), h('ol', {}, h('li', {}, 'Entpack die ZIP-Datei. Darin liegt ', h('b', {}, 'Jadefest.rbxmx'), '.'), h('li', {}, 'Klick in Roblox Studio im Explorer mit rechts auf ', h('b', {}, 'Workspace'), ' und wähle ', h('b', {}, 'Insert from File'), '. Nimm die Datei Jadefest.rbxmx.'), h('li', {}, 'Öffne unten die ', h('b', {}, 'Command Bar'), ' (Menü View) und führe diesen Befehl aus:', h('pre', {}, h('code', {}, befehl)), kn('Befehl kopieren', (e) => { const b = e.currentTarget; navigator.clipboard?.writeText(befehl).then(() => { b.textContent = 'Kopiert'; setTimeout(() => { b.textContent = 'Befehl kopieren'; }, 1600); }, () => { b.textContent = 'Bitte von Hand markieren'; }); })), h('li', {}, 'Drück ', h('b', {}, 'Play'), '. Neben deinem Spawn steht jetzt ein Torii-Portal. Es bringt dich ins Jadefest.')),
      h('h3', {}, 'Gut zu wissen'), h('p', {}, 'Das Portal heißt ', h('b', {}, 'JadefestPortal'), ' und steht im Workspace. Du kannst es hinschieben, wohin du willst.'), h('p', {}, 'Chance, Lohn und Klang stehen im Modul ', h('b', {}, 'ReplicatedStorage › Jadefest › Einstellungen'), '. Dort schaltest du das Event auch ein und aus und stellst zum Testen einen fertigen Spielstand ein. Die Waren mit ihren Preisen stehen daneben im Modul ', h('b', {}, 'Waren'), '.'), h('p', {}, 'Damit Spielstände bleiben, muss in den Game Settings unter Security der Zugriff auf ', h('b', {}, 'API Services'), ' an sein.')];
  }

  // ── Aufbau ──
  const blaetter = [['Vorschau', vorschau], ['Jade-Laden', ladenBlatt], ['Roblox', roblox]]; let jetzt = 0; const blatt = h('div.blatt', { id: 'wblatt', role: 'tabpanel', tabIndex: -1 });
  const nav = h('nav', { role: 'tablist', 'aria-label': 'Bereiche' }, blaetter.map(([t], i) => h('button', { type: 'button', role: 'tab', id: `wt${i}`, 'aria-controls': 'wblatt', onclick: () => zeige(i), onkeydown: (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.stopPropagation(); zeige((i + d + 3) % 3); nav.children[jetzt].focus(); } } }, t)));
  function zeige(i) { jetzt = i; [...nav.children].forEach((k, n) => { k.setAttribute('aria-selected', n === i); k.tabIndex = n === i ? 0 : -1; }); blatt.setAttribute('aria-labelledby', `wt${i}`); blatt.replaceChildren(...(i === 0 ? [melde] : []), ...blaetter[i][1]()); blatt.scrollTop = 0; }
  w.append(h('header', {}, h('h2', {}, 'Werkstatt'), h('button.zu', { type: 'button', 'aria-label': 'Werkstatt schließen', onclick: zu }, '×')), nav, blatt);
}
