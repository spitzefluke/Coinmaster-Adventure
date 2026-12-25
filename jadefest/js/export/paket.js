// Baut das Paket für Roblox Studio im Browser: Welt, Vorlagen, Portal und alle Skripte in einer .rbxmx, dazu eine Anleitung.
import { baueWelt } from '../welt/index.js';
import { VORLAGEN, vorlage } from '../vorlagen.js';
import { drachenseele } from '../muenzen.js';
import { MUENZEN } from '../daten.js';
import { Bauplan } from '../bau.js';
import { eig as e, Schreiber } from './rbxmx.js';
import { gruppenDaten, schreibeVorlagen, schreibeWelt, weltDaten } from './welt.js';
import { schreibePortal } from './portal.js';
import { luauWert } from './luauwert.js';
import { packe } from './zip.js';
import { SKRIPTE } from './skripte.js';

const HOECHSTENS = 199000; // so viele Zeichen fasst ein Skript in Roblox

// Vorlagen mit allen Münzen und dem Jadedrachen der Mutation
export function vorlagenPlaene() {
  const seele = new Bauplan('Drachenseele', 53); seele.mit({ koll: false, fein: true }, () => drachenseele(seele));
  return [...Object.keys(VORLAGEN), ...MUENZEN.map((m) => `muenze:${m.id}`)].map((n) => [n, vorlage(n)]).concat([['drachenseele', seele]]);
}
const datenModul = (kopf, wert, o) => `${kopf.map((z) => `-- ${z}\n`).join('')}return ${luauWert(wert, o)}\n`;
export const warenModul = (waren) => datenModul(['Jade-Laden: was es zu kaufen gibt. Diese Liste kommt von der Webseite, du darfst sie hier ändern.',
  'name, preis (in Jademünzen), text · offen = false heißt: noch verhüllt, nicht zu kaufen', 'gegenstand = Name eines Tools in ServerStorage. Käufer bekommen es in den Rucksack.', 'Ohne Tool meldet ServerScriptService.JadefestServer.Gekauft den Kauf: Gekauft.Event:Connect(function(spieler, wareId, name) … end)'],
waren.map((w) => ({ id: w.id, zeichen: w.zeichen, name: w.name, preis: w.preis, text: w.text, offen: w.offen, gegenstand: w.gegenstand || '' })), { breit: 60 });

// Alle Skripte des Pakets: Pfad im Paket → { art, quelle }
export function skripte(waren, plan, vorlagen) {
  const l = { ...SKRIPTE };
  l['Gemeinsam/Waren'] = warenModul(waren);
  l['Gemeinsam/WeltDaten'] = datenModul(['Automatisch erzeugt: bewegte Gruppen, benannte Orte und der Lauf des Flusses. Nicht von Hand ändern.'], weltDaten(plan), { stellen: 6 });
  l['Gemeinsam/VorlagenDaten'] = datenModul(['Automatisch erzeugt: bewegte Gruppen der Vorlagen. Nicht von Hand ändern.'], Object.fromEntries(vorlagen.map(([n, p]) => [n, { gruppen: gruppenDaten(p) }])), { stellen: 6 });
  for (const [n, q] of Object.entries(l)) if (q.length > HOECHSTENS) throw new Error(`Das Skript ${n} ist zu lang (${q.length} Zeichen).`);
  return l;
}
const SKRIPTART = { 'Autostart': ['Script', []], 'Gemeinsam/Client': ['Script', [e.an('Disabled', true), e.wahl('RunContext', 2)]], 'Server/Server': ['Script', [e.an('Disabled', true)]] };

export function rbxmx(waren) {
  const plan = baueWelt(), vorlagen = vorlagenPlaene(), quellen = skripte(waren, plan, vorlagen), s = new Schreiber();
  const skript = (pfad) => { const [klasse, mehr] = SKRIPTART[pfad] || ['ModuleScript', []]; s.ding(klasse, [e.text('Name', pfad.split('/').pop()), ...mehr, e.quelle(quellen[pfad])]); };
  const ordner = (name, innen) => s.ding('Folder', [e.text('Name', name)], innen);
  const inhalt = (anfang) => Object.keys(quellen).filter((p) => p.startsWith(anfang) && !p.slice(anfang.length).includes('/')).forEach(skript);
  const stuecke = s.datei(() => ordner('Jadefest', () => {
    skript('Installieren'); skript('Autostart');
    ordner('Gemeinsam', () => { inhalt('Gemeinsam/'); ordner('Kern', () => inhalt('Gemeinsam/Kern/')); ordner('Vorlagen', () => schreibeVorlagen(s, vorlagen)); });
    ordner('Server', () => inhalt('Server/'));
    schreibeWelt(s, plan); schreibePortal(s);
  }));
  return { stuecke, quellen, groesse: s.groesse };
}

const ANLEITUNG = `JADEFEST FÜR ROBLOX STUDIO
==========================

EINBAUEN
1. Mach zuerst eine Kopie deines Spiels (File > Save to File As).
2. Rechtsklick auf Workspace im Explorer > Insert from File > Jadefest.rbxmx
   Das dauert einen Moment, die Festwelt hat über 44.000 Teile.
3. Öffne die Command Bar (Menü View) und führe diesen Befehl aus:

   require(workspace.Jadefest.Installieren)()

4. Drück Play. Neben deinem Spawn steht das Torii-Portal. Geh hin und drück E.

NEUE VERSION
Füge die neue Jadefest.rbxmx genauso ein und führe den Befehl noch einmal aus.
Deine Einstellungen, der Platz des Portals und der Platz der Festwelt bleiben erhalten.
Die Waren kommen immer neu von der Webseite.

WO LIEGT WAS
Workspace > JadefestPortal                    das Portal, verschieb es, wohin du willst
Workspace > JadefestWelt                      die Festwelt, weit weg vom übrigen Spiel
ReplicatedStorage > Jadefest > Einstellungen  Event an/aus, letzter Tag, Chance und Faktor der Mutation, Lohn, Klang
ReplicatedStorage > Jadefest > Waren          Gegenstände im Jade-Laden mit Preis und Text
ServerScriptService > JadefestServer          Server-Skripte und das Ereignis „Gekauft“

GEGENSTÄNDE IM LADEN
Trag auf der Webseite (oder im Modul Waren) den Namen eines Tools ein, das in ServerStorage liegt.
Wer die Ware kauft, bekommt das Tool in den Rucksack, auch nach dem nächsten Beitritt.
Für alles andere gibt es ein Ereignis. Beispiel für ein eigenes Server-Skript:

   local gekauft = game.ServerScriptService:WaitForChild("JadefestServer"):WaitForChild("Gekauft")
   gekauft.Event:Connect(function(spieler, wareId, name)
       print(spieler.Name .. " hat " .. name .. " gekauft")
   end)

MÜNZEN
Liegt „Coinmaster Adventure“ im Spiel, kommen die sechs limitierten Münzen (Nummern 9001 bis 9006)
ins normale Inventar, und das Ritual kann jede Münze daraus mit der Drachenseele belegen.
Ohne das Spiel führt das Jadefest seine eigene Sammlung.

NEU IN DIESER VERSION
Drei Gebiete mit je einer Quest: Irrlichtjagd (Bambuswald), Tanz der Geysire (Quellenberg), Die Geisterrüstung (Burg).
Sie sind freiwillig und für den Tempel nicht nötig. Für schnelle und fehlerfreie Quests gibt es bis zu drei Sterne.
Tasten: K = Weltkarte mit Schnellreise, Umschalt = sprinten (auf dem Handy der Knopf 走).

SPEICHERN
Schalte in den Game Settings unter Security „Enable Studio Access to API Services“ ein, damit Spielstände
auch in Studio gespeichert werden. Im veröffentlichten Spiel geht es von allein.

TESTEN
In den Einstellungen gibt es StudioTest: 1 bis 5 = so viele Stände sind fertig, 6 = Tempeltor offen,
7 = alle Gaben gefunden. Das wirkt nur in Studio und speichert nichts.

STREAMING (wichtig)
Schalte im Workspace „StreamingEnabled“ ein. Dann laden nur die Besucher des Fests die Festwelt:
das Dorf mit dem Tempel sofort, der Bambuswald, der Quellenberg und die Burg erst, wenn jemand in die Nähe kommt.
Ohne Streaming lädt jeder die ganze Welt, das ist für schwache Handys zu viel.

Der Ordner „Skripte“ in dieser ZIP-Datei ist nur zum Nachlesen, du musst daraus nichts einfügen.
`;

// Der Knopf auf der Seite: fertige ZIP-Datei
export async function baue(waren) {
  const { stuecke, quellen } = rbxmx(waren);
  const endung = (p) => p === 'Autostart' || p === 'Server/Server' ? '.server.luau' : p === 'Gemeinsam/Client' ? '.client.luau' : '.luau';
  const blob = await packe([{ name: 'Jadefest.rbxmx', inhalt: stuecke }, { name: 'LIES MICH.txt', inhalt: '\ufeff' + ANLEITUNG.replace(/\n/g, '\r\n') }, ...Object.entries(quellen).map(([p, q]) => ({ name: `Skripte/${p}${endung(p)}`, inhalt: q }))]);
  return { name: 'Jadefest-Roblox.zip', blob };
}
