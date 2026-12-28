// Coinmaster Adventure · Haustier-Modelle bauen
//
// Legt die aufbereiteten Tiere aus haustiere/ (siehe haustiere.json und sketchfab.mjs) in EINE Datei
// assets/modelle/haustiere.glb: ein Mesh je Tier, benannt nach der Pet-Id (haustiere/js/pets.js), Gesicht nach −Z,
// Unterseite auf 0. Dazu haustiere/js/petModels.js mit Größe und Urheber. Dieselbe Datei nutzen Webseite und Studio.
//
//   cd tools/modelle && npm install && npm run haustiere

import { NodeIO, Document, getBounds } from '@gltf-transform/core';
import { mergeDocuments, dedup, prune } from '@gltf-transform/functions';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PETS } from '../../haustiere/js/pets.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const liste = JSON.parse(fs.readFileSync(path.join(HERE, 'haustiere.json'), 'utf8'));

const io = new NodeIO();
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('CoinmasterHaustiere');
const wurzel = doc.createNode('CoinmasterHaustiere');
scene.addChild(wurzel);

const katalog = {};
for (const m of liste) {
  if (!PETS.some((p) => p.id === m.id)) throw new Error(`${m.id}: kein Haustier mit dieser Id`);
  if (katalog[m.id]) throw new Error(`doppelte Id ${m.id}`);
  const src = await io.read(path.join(HERE, 'haustiere', m.id + '.glb'));
  const map = mergeDocuments(doc, src);
  const node = map.get(src.getRoot().listScenes()[0].listChildren()[0]);
  for (const s of doc.getRoot().listScenes()) if (s !== scene) s.dispose();
  wurzel.addChild(node.setName(m.id));
  const b = getBounds(node);
  katalog[m.id] = { size: b.max.map((v, i) => +(v - b.min[i]).toFixed(4)), name: m.name, von: m.von, lizenz: m.lizenz, url: `https://sketchfab.com/3d-models/${m.uid}` };
}
for (const a of doc.getRoot().listAccessors()) a.setBuffer(buffer);
for (const b of doc.getRoot().listBuffers()) if (b !== buffer) b.dispose();
await doc.transform(dedup(), prune());

const glb = path.join(ROOT, 'assets/modelle/haustiere.glb');
await io.write(glb, doc);
fs.writeFileSync(
  path.join(ROOT, 'haustiere/js/petModels.js'),
  `// Automatisch erzeugt von tools/modelle/haustiere.mjs, nicht von Hand ändern.
// Haustiere mit eigenem 3D-Modell in assets/modelle/haustiere.glb: Größe (längste Seite 1) und Urheber.
export const PET_MODELS = {
${Object.entries(katalog).map(([id, k]) => `  '${id}': ${JSON.stringify(k)},`).join('\n')}
};
`,
);
console.log(`${liste.length} Haustiere, haustiere.glb ${Math.round(fs.statSync(glb).size / 1024)} KB`);
