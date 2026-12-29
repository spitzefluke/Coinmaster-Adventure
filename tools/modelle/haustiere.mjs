// Coinmaster Adventure · Haustier-Modelle bauen
//
// Liste: haustiere.json (Pet-Id aus haustiere/js/pets.js, Sketchfab-Modell uid, Angaben siehe aufbereiten.mjs).
//   1. genannte Tiere holen und aufbereiten nach haustiere/<id>.glb (braucht Netz und Token wie sketchfab.mjs);
//      die Originale liegen danach in .cache/sketchfab, Name, Urheber und Lizenz in haustierQuellen.json
//   2. alle zusammen in EINE Datei assets/modelle/haustiere.glb legen (ein Mesh je Tier) und
//      haustiere/js/petModels.js mit Größe und Urhebern schreiben. Webseite und Studio nutzen dieselbe Datei.
//
//   npm run haustiere                              nur Schritt 2
//   npm run haustiere -- wald-igel eis-eisdrache   diese Tiere neu, dann Schritt 2 (-- alle für alle)

import { NodeIO, Document, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { mergeDocuments, dedup, prune } from '@gltf-transform/functions';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PETS } from '../../haustiere/js/pets.js';
import { aufbereiten } from './aufbereiten.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const CACHE = path.join(HERE, '.cache/sketchfab');
const ORDNER = path.join(HERE, 'haustiere');
const QUELLEN = path.join(HERE, 'haustierQuellen.json');
const API = 'https://api.sketchfab.com/v3/models/';
const LIZENZ = { cc0: 'CC0', by: 'CC BY 4.0' }; // alles andere (NC, ND, SA, Editorial) passt nicht zu einem Roblox-Spiel

const liste = JSON.parse(fs.readFileSync(path.join(HERE, 'haustiere.json'), 'utf8'));
const quellen = fs.existsSync(QUELLEN) ? JSON.parse(fs.readFileSync(QUELLEN, 'utf8')) : {};
const uidsVon = (m) => [...new Set([m.uid, ...(m.teile || []).map((t) => t.uid)].filter(Boolean))];
for (const m of liste) if (!PETS.some((p) => p.id === m.id)) throw new Error(`${m.id}: kein Haustier mit dieser Id`);
if (new Set(liste.map((m) => m.id)).size !== liste.length) throw new Error('doppelte Id in haustiere.json');

// ── 1. Holen und aufbereiten ──
const headers = process.env.SKETCHFAB_TOKEN ? { Authorization: `Token ${process.env.SKETCHFAB_TOKEN}` } : {};
const warte = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
async function json(url) {
  let r = await fetch(url, { headers });
  // zu viele Anfragen: Sketchfab bremst nach etwa 15 Modellen
  for (let i = 1; r.status === 429 && i <= 6; i++) {
    await warte(i * 15);
    r = await fetch(url, { headers });
  }
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
async function lade(uid) {
  if (!quellen[uid]) {
    const info = await json(API + uid);
    if (!LIZENZ[info.license?.slug]) throw new Error(`„${info.name}“: Lizenz ${info.license?.label} geht nicht`);
    quellen[uid] = { name: info.name.trim(), von: info.user.displayName.trim(), lizenz: LIZENZ[info.license.slug] };
    fs.writeFileSync(QUELLEN, JSON.stringify(quellen, null, 2) + '\n');
  }
  const datei = path.join(CACHE, uid + '.glb');
  if (!fs.existsSync(datei)) {
    const { glb } = await json(`${API}${uid}/download`);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(datei, new Uint8Array(await (await fetch(glb.url)).arrayBuffer()));
  }
  return io.read(datei);
}
const nur = process.argv.slice(2);
fs.mkdirSync(ORDNER, { recursive: true });
for (const m of liste) {
  if (!nur.includes('alle') && !nur.includes(m.id)) continue;
  const { doc, dreiecke } = await aufbereiten(m, lade);
  const ziel = path.join(ORDNER, m.id + '.glb');
  await io.write(ziel, doc);
  console.log(`${m.id}: ${dreiecke} Dreiecke, ${Math.round(fs.statSync(ziel).size / 1024)} KB`);
}

// ── 2. Zusammenlegen ──
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('CoinmasterHaustiere');
const wurzel = doc.createNode('CoinmasterHaustiere');
scene.addChild(wurzel);
const katalog = {};
for (const m of liste) {
  const src = await io.read(path.join(ORDNER, m.id + '.glb'));
  const map = mergeDocuments(doc, src);
  const node = map.get(src.getRoot().listScenes()[0].listChildren()[0]);
  for (const s of doc.getRoot().listScenes()) if (s !== scene) s.dispose();
  wurzel.addChild(node.setName(m.id));
  const b = getBounds(node);
  katalog[m.id] = { size: b.max.map((v, i) => +(v - b.min[i]).toFixed(4)), von: uidsVon(m) };
}
for (const a of doc.getRoot().listAccessors()) a.setBuffer(buffer);
for (const b of doc.getRoot().listBuffers()) if (b !== buffer) b.dispose();
await doc.transform(dedup(), prune());
const glb = path.join(ROOT, 'assets/modelle/haustiere.glb');
await io.write(glb, doc);

const genutzt = [...new Set(liste.flatMap(uidsVon))];
fs.writeFileSync(QUELLEN, JSON.stringify(Object.fromEntries(genutzt.map((u) => [u, quellen[u]])), null, 2) + '\n');
fs.writeFileSync(
  path.join(ROOT, 'haustiere/js/petModels.js'),
  `// Automatisch erzeugt von tools/modelle/haustiere.mjs, nicht von Hand ändern.
// Urheber der Sketchfab-Modelle in assets/modelle/haustiere.glb (Schlüssel: Sketchfab-Id). CC BY 4.0 verlangt die
// Nennung im Spiel: Die Credits der Lobby und „Mitwirkende“ in Roblox lesen diese Liste.
export const PET_SOURCES = {
${genutzt.map((u) => `  '${u}': ${JSON.stringify(quellen[u])},`).join('\n')}
};

// Haustiere mit eigenem 3D-Modell: Größe (längste Seite 1) und genutzte Sketchfab-Modelle
export const PET_MODELS = {
${Object.entries(katalog).map(([id, k]) => `  '${id}': ${JSON.stringify(k)},`).join('\n')}
};

export const sketchfabUrl = (id) => 'https://sketchfab.com/3d-models/' + id;
export const petCredits = () => Object.values(PET_SOURCES).map((q) => \`„\${q.name}“ von \${q.von}\`).join(', ');
`,
);
// Lizenzdatei: der Abschnitt zu haustiere.glb wird neu geschrieben
const lizenz = path.join(ROOT, 'assets/modelle/LIZENZ.txt');
const text = fs.readFileSync(lizenz, 'utf8').split('\nModelle in haustiere.glb\n')[0];
fs.writeFileSync(
  lizenz,
  `${text}
Modelle in haustiere.glb

Die meisten Haustiere sind aus diesen Modellen von Sketchfab gebaut, der Rest aus einfachen eigenen Formen. CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/) verlangt, dass die Urheber im Spiel genannt werden:
${genutzt.map((u) => `  "${quellen[u].name}" von ${quellen[u].von}, ${quellen[u].lizenz}\n    https://sketchfab.com/3d-models/${u}`).join('\n')}
Geändert: ein Mesh in Ruhehaltung ohne Skelett, Größe und Blickrichtung angepasst, Bilder verkleinert; viele Tiere sind
umgefärbt, gestreckt oder mit Zubehör ergänzt.
Gebaut mit tools/modelle/haustiere.mjs (Auswahl: tools/modelle/haustiere.json).
`,
);
console.log(`${liste.length} Haustiere, haustiere.glb ${Math.round(fs.statSync(glb).size / 1024)} KB, ${genutzt.length} Sketchfab-Modelle`);
