// Export nach Roblox Studio, hinter einem Freischalt-Code.
//
// Der Code steht nicht im Klartext hier, nur sein SHA-256-Hash (mit Präfix). Das hält
// Neugierige ab, ist aber kein echter Schutz: Die Seite läuft komplett im Browser, und
// alles, was sie anzeigt, steckt auch in ihren Dateien. Für echten Schutz bräuchte es einen Server.

import { TIERS, COINS } from '../../muenzen/js/coins.js';
import { MUTATIONS, WEATHER, WEATHER_RARITIES, WEATHER_BLOCK, WEATHER_WARN } from '../../muenzen/js/mutations.js';
import { renderEmblem } from '../../muenzen/js/emblems.js';
import { EGGS } from '../../eier/js/eggs.js';
import { ROLLS } from '../../rollen/js/rolls.js';
import { RARITIES as GARDEN_RARITIES, TREES, TOOLS, FENCES, GARDEN } from '../../garten/js/garden.js';
import { PLANETS, WORLDS, REBIRTH } from '../../welten/js/worlds.js';
import { AURAS, RARITIES, THEMES, BONUSES } from '../../auren/js/auras.js';
import { PETS } from '../../haustiere/js/pets.js';
import { PET_MODELS, PET_SOURCES } from '../../haustiere/js/petModels.js';
import { BOOSTS, ROBUX } from '../../spiel/js/state.js';
import { TREES as SKILL_TREES, BRANCHES, SKILLS, CURRENCIES as SKILL_CURRENCIES } from '../../spiel/js/skills.js';
import { DAILY, WHEEL, GROUP_BONUS, BOARDS, CODES } from '../../spiel/js/rewards.js';
import { moduleSources, installerSource } from './luau.js';
import { makeZip } from './zip.js';
import { buildIconSheet, ICON_NAMES } from './iconSheet.js';
import { buildSkillIconSheet, skillIconsOf, SKILL_SHEETS } from './skillIcons.js';

const CODE_HASH = 'c3b410ec23ada5956961769cb9d1ff25d6b73d2842551e78da41bf602425868b';
const UNLOCK_KEY = 'coinmaster.roblox.unlocked';

const gate = document.getElementById('gate');
const exportEl = document.getElementById('export');
const form = document.getElementById('gate-form');
const input = document.getElementById('code');
const msg = document.getElementById('gate-msg');

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const session = {
  get: () => {
    try {
      return sessionStorage.getItem(UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  },
  set: (on) => {
    try {
      on ? sessionStorage.setItem(UNLOCK_KEY, '1') : sessionStorage.removeItem(UNLOCK_KEY);
    } catch {}
  },
};

// Nach mehreren Fehlversuchen kurz warten lassen
let fails = 0, blockedUntil = 0;
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (Date.now() < blockedUntil) {
    msg.textContent = `Zu viele Versuche. Bitte ${Math.ceil((blockedUntil - Date.now()) / 1000)} Sekunden warten.`;
    return;
  }
  const code = input.value.trim();
  if ((await sha256('coinmaster:' + code)) === CODE_HASH) {
    fails = 0;
    session.set(true);
    unlock();
    return;
  }
  fails++;
  if (fails >= 5) {
    blockedUntil = Date.now() + 30000;
    fails = 0;
  }
  msg.textContent = 'Der Code stimmt nicht.';
  input.select();
  gate.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 });
});

document.getElementById('lock-btn').addEventListener('click', () => {
  session.set(false);
  exportEl.hidden = true;
  gate.hidden = false;
  input.value = '';
  msg.textContent = '';
  input.focus();
});

// ── Export ───────────────────────────────────────────────────────────────────

const data = { TIERS, COINS, MUTATIONS, WEATHER, WEATHER_RARITIES, WEATHER_BLOCK, WEATHER_WARN, EGGS, ROLLS, GARDEN_RARITIES, TREES, TOOLS, FENCES, GARDEN, PLANETS, WORLDS, REBIRTH, AURAS, RARITIES, THEMES, BONUSES, PETS, BOOSTS, ROBUX, SKILL_TREES, BRANCHES, SKILLS, SKILL_CURRENCIES, DAILY, WHEEL, GROUP_BONUS, BOARDS, CODES };
let built = null;

function unlock() {
  gate.hidden = true;
  exportEl.hidden = false;
  if (!built) build();
}

function build() {
  const modules = moduleSources(data);
  const installer = installerSource(data);
  built = { modules, installer };

  document.getElementById('summary').innerHTML = [
    ['Münzen', COINS.length],
    ['Stufen', TIERS.length],
    ['Mutationen', MUTATIONS.length],
    ['Wetter', WEATHER.length],
    ['Eier', EGGS.length],
    ['Münzrollen', ROLLS.length],
    ['Münzbäume', TREES.length],
    ['Auras', AURAS.length],
    ['Haustiere', PETS.length],
    ['Welten', WORLDS.filter((w) => !w.soon && !w.hub).length],
    ['Module', modules.length],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('');
  document.getElementById('installer-size').textContent = `${installer.split('\n').length.toLocaleString('de-DE')} Zeilen · ${(new Blob([installer]).size / 1024).toFixed(0)} KB`;

  const tabs = document.getElementById('module-tabs');
  const code = document.getElementById('module-code');
  let current = 0;
  const show = (i) => {
    current = i;
    code.textContent = modules[i].source;
    [...tabs.children].forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
  };
  modules.forEach((m, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.textContent = m.name;
    b.addEventListener('click', () => show(i));
    tabs.append(b);
  });
  show(0);
  document.getElementById('copy-module').addEventListener('click', () => copy(modules[current].source, `${modules[current].name} kopiert`));
}

document.getElementById('copy-installer').addEventListener('click', () => copy(built.installer, 'Installer kopiert. Jetzt in die Befehlsleiste von Roblox Studio einfügen.'));
document.getElementById('download-installer').addEventListener('click', () =>
  download(new Blob([built.installer], { type: 'text/plain;charset=utf-8' }), 'CoinmasterAdventure-Installer.lua'),
);

// Motive als PNG-Dateien in einem ZIP
document.getElementById('download-emblems').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const status = document.getElementById('emblem-status');
  btn.disabled = true;
  const files = [];
  for (const [i, c] of COINS.entries()) {
    status.textContent = `Male Motiv ${i + 1} von ${COINS.length} …`;
    // kurz Luft lassen, damit die Seite reagiert (setTimeout läuft auch in Hintergrund-Tabs weiter)
    await new Promise((r) => setTimeout(r, 0));
    const { colorCv } = renderEmblem(c.emblem, 512, c.metal);
    const blob = await new Promise((r) => colorCv.toBlob(r, 'image/png'));
    files.push({ name: `motive/${String(i + 1).padStart(2, '0')}-${c.emblem}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  const readme = `Coinmaster Adventure · Motive für Roblox

1. In Roblox Studio: Ansicht > Asset-Manager > Bilder importieren (oder im Creator Hub als Decal hochladen).
2. Die Asset-ID jedes Bilds kopieren (Rechtsklick > Asset-ID kopieren).
3. In ReplicatedStorage > CoinmasterAdventure > CoinData bei der passenden Münze DecalId = <ID> eintragen.
   Die Nummer vorne im Dateinamen ist die Münz-ID (Id in CoinData).
4. Installer neu ausführen oder CoinBuilder.Build(coin) neu aufrufen.

${COINS.map((c, i) => `${String(i + 1).padStart(2, '0')}  ${c.name}`).join('\n')}
`;
  files.push({ name: 'motive/LIESMICH.txt', data: new TextEncoder().encode(readme) });
  download(makeZip(files), 'CoinmasterAdventure-Motive.zip');
  status.textContent = `${COINS.length} Motive im ZIP`;
  btn.disabled = false;
});

// Icon-Bild für UITheme.IconSheet
document.getElementById('download-icons').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  const canvas = await buildIconSheet();
  download(await new Promise((r) => canvas.toBlob(r, 'image/png')), 'Icons.png');
  document.getElementById('icon-status').textContent = `${ICON_NAMES.length} Icons, ${canvas.width} × ${canvas.height}`;
  btn.disabled = false;
});

// Skill-Icons: ein Bild pro Baum für UITheme.SkillIconSheets
document.querySelectorAll('[data-skill-sheet]').forEach((btn) =>
  btn.addEventListener('click', async () => {
    const tree = btn.dataset.skillSheet;
    btn.disabled = true;
    const canvas = await buildSkillIconSheet(tree);
    download(await new Promise((r) => canvas.toBlob(r, 'image/png')), SKILL_SHEETS[tree].file);
    document.getElementById('skill-icon-status').textContent = `${SKILL_SHEETS[tree].name}: ${skillIconsOf(tree).length} Icons, ${canvas.width} × ${canvas.height}`;
    btn.disabled = false;
  }),
);

// Welten als Roblox-Modelle (.rbxmx) in einem ZIP
document.getElementById('download-worlds').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const status = document.getElementById('world-status');
  btn.disabled = true;
  try {
    status.textContent = 'Lade 3D-Bausteine …';
    const [{ worldToParts }, { worldModel, rbxmxFile }] = await Promise.all([import('./worldParts.js'), import('./rbxmx.js')]);
    const list = WORLDS.filter((w) => !w.soon);
    const files = [], all = [];
    let total = 0;
    for (const [i, w] of list.entries()) {
      status.textContent = `Baue ${w.name} (${i + 1} von ${list.length}) …`;
      await new Promise((r) => setTimeout(r, 0));
      const parts = worldToParts(w);
      total += parts.parts.length;
      const nr = String(list[0].hub ? i : i + 1).padStart(2, '0'); // Spawn = 00
      files.push({ name: `welten/${nr}-${w.name.replace(/\s+/g, '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')}.rbxmx`, data: new TextEncoder().encode(rbxmxFile([worldModel(parts)])) });
      all.push(worldModel(parts, [i * 1500, 0, 0]));
    }
    files.push({ name: 'welten/AlleWelten.rbxmx', data: new TextEncoder().encode(rbxmxFile(all)) });
    // Modellbibliothek (CC0-Pakete) für den 3D-Importer
    status.textContent = 'Lade Modellbibliothek …';
    const glb = await fetch(new URL('../../assets/modelle/bibliothek.glb', import.meta.url)).then((r) => r.arrayBuffer());
    files.push({ name: 'welten/bibliothek.glb', data: new Uint8Array(glb) });
    const tiere = await fetch(new URL('../../assets/modelle/haustiere.glb', import.meta.url)).then((r) => r.arrayBuffer());
    files.push({ name: 'welten/haustiere.glb', data: new Uint8Array(tiere) });
    // Himmelsbilder (Skybox) der Welten, die schon eines haben
    const { SKYBOXES, NIGHT_SKY, skyboxFiles } = await import('../../welten/js/skyboxes.js');
    for (const id of Object.keys(SKYBOXES))
      for (const night of NIGHT_SKY[id] ? [false, true] : [false])
        for (const [part, file] of Object.entries(skyboxFiles(id, night))) {
          const img = await fetch(new URL('../../' + file, import.meta.url)).then((r) => r.arrayBuffer());
          files.push({ name: `welten/himmel/${id}/${night ? 'nacht/' : ''}${part}.jpg`, data: new Uint8Array(img) });
        }
    files.push({
      name: 'welten/LIESMICH.txt',
      data: new TextEncoder().encode(`Coinmaster Adventure · Welten für Roblox Studio

Einfügen: Im Explorer Rechtsklick auf Workspace > Insert from File... und eine .rbxmx-Datei wählen.
Oder die Datei direkt in das 3D-Fenster ziehen.

00-Spawn ist der Treffpunkt: SpawnLocation, ein Portal pro Welt (Teile „Portal_<WeltId>“ im Ordner
Portale), Ranglisten-Tafeln, Shops, Belohnungstruhe, Wiedergeburts-Altar und Code-Terminal. Die Schilder
haben echten Text (SurfaceGui). Ranglisten und Portale verbindet das Spielskript mit Leben.

Jede Welt ist ein Model (alle Teile verankert) mit diesen Ordnern:
  Insel        Boden als Säulen, Erdschicht und Felsen darunter
  Deko         Bäume, Gebäude, Kristalle, Pflanzen ...
  Modelle      unsichtbare Teile "ModellPlatz": hier kommen Häuser, Bäume, Felsen ... aus bibliothek.glb hin
  Muenzen      Teile namens "CoinSpawn": hier setzt das Spiel echte Münzen ein
  Teleport     Teil "TeleportPad": Ankunftsort in dieser Welt
  Himmel       Planeten und Sonne im Hintergrund (nur Weltraum-Welten)
  Effekte      Lichter und ein ParticleEmitter mit den Partikeln der Welt
  Einstellungen  WeltId, Planet, Preis, Glueck, Muenzwert, HimmelOben, HimmelUnten, Akzent

MODELLE (Häuser, Bäume, Felsen, Berge in der Ferne) – einmalig:
  1. In Studio oben „Avatar“ (oder „Home“) > „Import 3D“ und welten/bibliothek.glb wählen. Im Importer
     nichts zusammenführen; „Import“ drücken. Es entsteht ein Model mit einem MeshPart je Modell.
  2. Dieses Model in „CoinmasterModelle“ umbenennen und in ServerStorage ziehen.
  3. Den Installer der Webseite ausführen (er legt ServerScriptService > CoinmasterModelle an).
     Im Spiel setzt das Skript die Modelle beim Start an alle Plätze „ModellPlatz“.
  4. Damit die Modelle schon in Studio stehen und mitgespeichert werden, nach dem Einfügen der Welten
     einmal in die Befehlsleiste (Ansicht > Befehlsleiste) schreiben und Enter drücken:
       require(game.ServerScriptService.CoinmasterModelle.Einsetzen)()
  Die Modelle stammen aus den kostenlosen KayKit-Paketen von Kay Lousberg (CC0, www.kaylousberg.com).
  Vier Modelle sind von Sketchfab (CC BY 4.0), diese Urheber müssen im Spiel genannt werden (steht schon in den
  Einstellungen unter „Mitwirkende“): Magic crystals von Enn Shtyka, Stylized Crystal von LowlyPoly, Torii Japanese Gate Low Poly
  von konomori, Pagoda Small von BenjiToddArtist.

HAUSTIERE (${Object.keys(PET_MODELS).length} Tiere mit eigenem 3D-Modell) – einmalig:
  1. Wie oben mit „Import 3D“ welten/haustiere.glb einfügen, nichts zusammenführen.
  2. Das Model in „CoinmasterHaustiere“ umbenennen und in ReplicatedStorage ziehen (nicht ServerStorage, die
     Spieler müssen es sehen). Schlüpfen, Inventar und Eier-Laden zeigen dann diese Tiere.
     Solange das Model fehlt, erscheinen Kugeln und Block-Tiere als Ersatz.
  Die meisten Tiere sind aus Modellen von Sketchfab gebaut (CC BY 4.0, angepasst), auch diese Urheber stehen unter „Mitwirkende“:
${Object.values(PET_SOURCES).map((m) => `  ${m.name} von ${m.von}`).join('\n')}

HIMMELSBILDER (gemalter Himmel mit Wolken) – je Welt einmal:
  Im Ordner welten/himmel/<welt>/ liegen seite.jpg, oben.jpg und unten.jpg.
  1. In Studio „Home“ > „Asset Manager“ (oder „Bulk Import“) die drei Bilder hochladen.
  2. Rechtsklick auf jedes Bild > „Copy ID“ und die Zahl im Explorer eintragen:
     Welt_<Name> > Licht > Himmelsbild > Seite, Oben, Unten (NumberValue).
  Das Skript CoinmasterWorldLighting zeigt dann in dieser Welt das Himmelsbild und blendet die
  einfarbige Himmelskuppel aus. Solange die IDs 0 sind, bleibt die Kuppel.

TAG-NACHT-WECHSEL (Spawn, Normal, Wald, Stadt, Eis, Candy, Wolkenburg, Engelsgarten, Götterthron):
  Diese Welten haben zusätzlich welten/himmel/<welt>/nacht/ mit seite.jpg, oben.jpg und unten.jpg.
  Die drei Nachtbilder genauso hochladen und eintragen bei Licht > Himmelsbild > NachtSeite, NachtOben,
  NachtUnten. Ein ganzer Tag dauert 12 Minuten (Licht > Nacht > Dauer, in Sekunden); das Licht wird
  dabei weich zum Nachtlicht und zurück überblendet, nachts erscheint der Nachthimmel.

Maßstab: 1 Einheit der Webseite = 8 Studs, eine Insel ist rund 256 Studs breit.
Animationen (UFO, Fische, Wasser) sind in Studio noch nicht dabei, die Teile stehen in ihrer Grundhaltung.

${list.map((w, i) => `${String(i + 1).padStart(2, '0')}  ${w.name}`).join('\n')}
`),
    });
    download(makeZip(files), 'CoinmasterAdventure-Welten.zip');
    status.textContent = `${list.length} Welten, ${total.toLocaleString('de-DE')} Teile`;
  } catch (err) {
    console.error(err);
    status.textContent = 'Export fehlgeschlagen';
  }
  btn.disabled = false;
});

// ── Helfer ───────────────────────────────────────────────────────────────────

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast(`${name} wird heruntergeladen`);
}

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    // Fallback: Text in ein Feld legen und markieren
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;inset:0;opacity:0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    toast(ok ? done : 'Kopieren hat nicht geklappt. Bitte die .lua-Datei herunterladen.');
  }
}

const toastEl = document.getElementById('toast');
let toastTimer;
function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastEl.hidden = true), 3200);
}

if (session.get()) unlock();
else input.focus();
