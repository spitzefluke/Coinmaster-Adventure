// Baut das Paket für die Übertragung nach Roblox Studio.
//   THREE=/pfad/zu/node_modules/three ICONS=/mnt/project-files/icons node tools/studio/paket.mjs <ausgabe-ordner>
// Braucht Playwright (die Welten entstehen im Browser) und three@0.160.0. Vorher tools/servertests laufen lassen
// (erzeugt out/installer.lua) und danach node tools/studio/test.mjs.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { studioInstaller } from './installer.mjs';
import { rbxmxFile } from '../../roblox/js/rbxmx.js';

const root = new URL('../../', import.meta.url).pathname;
const out = process.argv[2], three = process.env.THREE;
if (!out || !three) { console.error('Aufruf: THREE=…/node_modules/three node tools/studio/paket.mjs <ausgabe-ordner>'); process.exit(1); }
let playwright;
try { playwright = createRequire(import.meta.url)('playwright'); } catch { playwright = createRequire(process.execPath + '/../../lib/node_modules/')('playwright'); }

const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (url === '/leer') { res.setHeader('content-type', 'text/html'); res.end('<script type="importmap">{"imports":{"three":"/__three/build/three.module.js","three/addons/":"/__three/examples/jsm/"}}</script>'); return; }
  const file = url.startsWith('/__three/') ? path.join(three, url.slice(9)) : path.join(root, url);
  fs.readFile(file, (err, data) => { if (err) { res.statusCode = 404; res.end(); return; } res.setHeader('content-type', TYPES[path.extname(file)] || 'application/octet-stream'); res.end(data); });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await playwright.chromium.launch();
const open = async () => { const p = await browser.newPage(); p.on('pageerror', (e) => { throw e; }); await p.goto(base + '/leer'); return p; };
const write = (name, data) => { const f = path.join(out, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); console.log(name, (fs.statSync(f).size / 1e6).toFixed(1), 'MB'); };

// 1. Skripte
write('1-Installer.lua', studioInstaller(fs.readFileSync(new URL('../servertests/out/installer.lua', import.meta.url), 'utf8')));
write('5-Einraeumen.lua', fs.readFileSync(new URL('einraeumen.lua', import.meta.url), 'utf8'));

// 2. Modelle
write('2-bibliothek.glb', fs.readFileSync(root + 'assets/modelle/bibliothek.glb'));
write('3-haustiere.glb', fs.readFileSync(root + 'assets/modelle/haustiere.glb'));

// 3. Neue Welten (Juwelnebel, Planeten p5 bis p7) in einem Ordner, den einraeumen.lua auspackt. Lage wie in AlleWelten.rbxmx
async function worlds() {
  const page = await open();
  const count = await page.evaluate(async () => {
    window.LIST = (await import('/welten/js/worlds.js')).WORLDS.filter((w) => !w.soon).map((w, i) => [w, i]).filter(([w]) => ['p5', 'p6', 'p7'].includes(w.planet));
    window.PARTS = await import('/roblox/js/worldParts.js');
    window.XML = await import('/roblox/js/rbxmx.js');
    return LIST.length;
  });
  const models = [];
  for (let k = 0; k < count; k++) models.push(await page.evaluate((k) => { const [w, i] = LIST[k]; return XML.worldModel(PARTS.worldToParts(w), [i * 1500, 0, 0]); }, k));
  const folder = `<Item class="Folder" referent="RBXNEUEWELTEN"><Properties><string name="Name">CoinmasterNeueWelten</string></Properties>${models.join('\n')}</Item>`;
  write('4-NeueWelten.rbxmx', rbxmxFile([folder]));
}

// 4. Jadefest: Event aus, bis es losgeht; Ende steht schon drin
async function jadefest() {
  const page = await open();
  const zip = await page.evaluate(async () => {
    const { SKRIPTE } = await import('/jadefest/js/export/skripte.js');
    const { WAREN } = await import('/jadefest/js/daten.js');
    const key = 'Gemeinsam/Einstellungen', before = SKRIPTE[key];
    SKRIPTE[key] = before.replace('Offen = true', 'Offen = false').replace('Ende = ""', 'Ende = "2027-02-14"');
    if (!SKRIPTE[key].includes('Offen = false') || !SKRIPTE[key].includes('"2027-02-14"')) throw new Error('Einstellungen des Jadefests nicht gefunden');
    const { blob } = await (await import('/jadefest/js/export/paket.js')).baue(WAREN);
    return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
  });
  write('spaeter/Jadefest-Roblox.zip', Buffer.from(zip, 'base64'));
}

// 5. Bilder für die Oberfläche und die Münzen (nur nötig, wenn sie noch nicht hochgeladen sind)
async function images() {
  const page = await open();
  const files = await page.evaluate(async () => {
    const png = (c) => c.toDataURL('image/png').split(',')[1], list = [];
    list.push(['Icons.png', png(await (await import('/roblox/js/iconSheet.js')).buildIconSheet())]);
    const { buildSkillIconSheet, SKILL_SHEETS } = await import('/roblox/js/skillIcons.js');
    for (const [tree, sheet] of Object.entries(SKILL_SHEETS)) list.push([sheet.file, png(await buildSkillIconSheet(tree))]);
    const { COINS } = await import('/muenzen/js/coins.js'), { renderEmblem } = await import('/muenzen/js/emblems.js');
    COINS.forEach((c, i) => list.push([`motive/${String(i + 1).padStart(2, '0')}-${c.emblem}.png`, png(renderEmblem(c.emblem, 512, c.metal).colorCv)]));
    return list;
  });
  for (const [name, data] of files) write('spaeter/bilder/' + name, Buffer.from(data, 'base64'));
}

// 6. Icons aus dem Projektordner (nicht im Repo): ICONS=/pfad/zu/icons
function icons(dir) {
  const copy = (from, to) => write(to, fs.readFileSync(path.join(dir, from)));
  copy('Lademuenze.client.lua', '6-ladebildschirm/Lademuenze.client.lua');
  copy('lademuenzen/normal.png', '6-ladebildschirm/0-muenze.png');
  for (const n of ['1-spawn', '2-muenzen-praegen', '3-haustiere', '4-wetter', '5-spielstand']) copy(`ladeicons-animiert/${n}.png`, `6-ladebildschirm/${n}.png`);
  for (const n of fs.readdirSync(path.join(dir, 'spiel-icons'))) copy('spiel-icons/' + n, '7-spiel-icons/' + n);
}

write('ANLEITUNG.md', fs.readFileSync(new URL('ANLEITUNG.md', import.meta.url), 'utf8'));
if (process.env.ICONS) icons(process.env.ICONS);
await Promise.all([worlds(), jadefest(), images()]);
await browser.close();
server.close();
