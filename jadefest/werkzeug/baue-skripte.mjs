// Baut js/export/skripte.js: alle Luau-Skripte des Roblox-Pakets, die nicht von der Webseite abhängen.
//   node jadefest/werkzeug/baue-skripte.mjs
// Danach muss die Datei mit ins Repo, denn die Seite baut das Paket im Browser und hat keinen Übersetzer.
// Neu bauen nach jeder Änderung an js/kern/*.js, js/daten.js, js/effekte.js, js/klang.js, js/stoffe.js oder luau/*.luau.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { uebersetze } from './uebersetze.mjs';
import { EFFEKTE } from '../js/effekte.js';
import { MUSIK } from '../js/klang.js';
import { TEXTUREN } from '../js/stoffe.js';
import { luauWert } from '../js/export/luauwert.js';

const hier = (p) => new URL(p, import.meta.url), lies = (p) => readFileSync(hier(p), 'utf8');
let acorn;
try { const a = process.env.ACORN; acorn = await import(a ? (a.startsWith('/') ? pathToFileURL(a).href : a) : 'acorn'); } catch {
  console.error('Der Übersetzer braucht den JavaScript-Parser „acorn“ (npm install acorn). Liegt er woanders, gib den Pfad an:\n  ACORN=/pfad/zu/acorn.mjs node jadefest/werkzeug/baue-skripte.mjs'); process.exit(1);
}

// ── Von Hand geschrieben ── wohin die Dateien aus luau/ im Paket kommen
const ORT = {
  '': ['Installieren', 'Autostart'],
  'Gemeinsam/': ['Einstellungen', 'Weltliste', 'Muenzhaken', 'Stufen', 'Client'],
  'Gemeinsam/Kern/': ['Abgleich', 'Bewegung', 'Eingabe', 'Figur', 'Fremdes', 'Funken', 'Hilfen', 'Kamera', 'Klang', 'Modell', 'Oberflaeche', 'Plattform', 'Stimmung', 'Takt', 'Welt'],
  'Server/': ['Server', 'Speicher', 'Anbindung', 'Wasser'],
};
const S = {}, dateien = new Map(readdirSync(hier('../luau/')).filter((n) => n.endsWith('.luau')).map((n) => [n.split('.')[0], n]));
for (const [ordner, namen] of Object.entries(ORT)) for (const n of namen) { if (!dateien.has(n)) throw new Error(`luau/${n} fehlt`); S[ordner + n] = lies(`../luau/${dateien.get(n)}`).trimEnd() + '\n'; dateien.delete(n); }
if (dateien.size) throw new Error(`Ohne Platz im Paket: ${[...dateien.values()].join(', ')}`);

// ── Aus JavaScript übersetzt ── dieselbe Spiellogik wie in der Vorschau
const KERN = readdirSync(hier('../js/kern/')).filter((n) => n.endsWith('.js') && n !== 'hilfen.js').map((n) => [n.slice(0, -3), `../js/kern/${n}`]);
const gross = (n) => n[0].toUpperCase() + n.slice(1), meldungen = [];
for (const [n, pfad] of [...KERN, ['daten', '../js/daten.js']]) {
  const r = uebersetze(acorn, lies(pfad), { name: n, modul: (p) => gross(p.replace(/^.*\//, '').replace(/\.js$/, '')) }); meldungen.push(...r.meldungen);
  let code = r.code.trimEnd() + '\n';
  if (n === 'daten') { // Einstellungen und Waren einrechnen
    const i = code.lastIndexOf('\nreturn {'); if (i < 0 || !code.endsWith('}\n')) throw new Error('Daten: das Ende sieht anders aus als erwartet');
    code = `${code.slice(0, i)}\nreturn require(script.Parent.Abgleich)(${code.slice(i + 8, -1)})\n`;
  }
  S[`Gemeinsam/Kern/${gross(n)}`] = code;
}
if (meldungen.length) { console.error(`Nicht übersetzbar:\n  ${meldungen.join('\n  ')}`); process.exit(1); }

// ── Tabellen ──
S['Gemeinsam/Effekte'] = `-- Partikel-Stöße mit den Eigenschaften des ParticleEmitters und die Bilder dazu (liegen Roblox bei).\nreturn ${luauWert({ EFFEKTE, TEXTUREN: Object.fromEntries(Object.entries(TEXTUREN).map(([k, v]) => [k, v[1]])) }, { breit: 400 })}\n`;
S['Gemeinsam/Musik'] = `-- Musik als Noten. Ein Zeichen = ein Sechzehntel, 0–9 und a–d sind Stufen der Tonleiter, „.“ ist Pause, „-“ hält den Ton.\nreturn ${luauWert({ MUSIK: MUSIK.slice(1) }, { breit: 200 })}\n`;

const roh = (s) => '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`', namen = Object.keys(S).sort((a, b) => a.localeCompare(b, 'de'));
writeFileSync(hier('../js/export/skripte.js'), `// Automatisch erzeugt von werkzeug/baue-skripte.mjs. Nicht von Hand ändern.\nexport const SKRIPTE = {\n${namen.map((n) => `\n'${n}': ${roh(S[n])},\n`).join('')}};\n`);
const zeilen = Object.values(S).reduce((s, q) => s + q.split('\n').length - 1, 0);
console.log(`${namen.length} Skripte, ${zeilen.toLocaleString('de-DE')} Zeilen → js/export/skripte.js`);
