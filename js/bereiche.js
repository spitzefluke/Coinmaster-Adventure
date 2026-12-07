// Alle Bereiche, die auf der Startseite als Kachel erscheinen (Reihenfolge wie auf der Seite).
// Neuer Bereich: Ordner anlegen (z. B. `karte/index.html`) und hier einen Eintrag ergänzen.
//
// gruppe: kleine Überschrift auf der Kachel · kurz: ein Satz für die Kachel · alias: weitere Suchwörter
// nav: kürzerer Name für die Navigation (sonst titel) · teile: mehrere Seiten unter einer Kachel (die erste ist href);
// in der Navigation steht der Bereich nur einmal, auf jeder Teilseite schaltet eine Leiste zwischen den Teilen um
// status: 'vorschau' = anklickbar, 'code' = anklickbar, aber nur mit Code nutzbar, 'admin' = anklickbar, bearbeiten nur
// für Admins (Checkliste), 'geplant' = Platzhalter ohne Link

export const BEREICHE = [
  { gruppe: 'Spiel', titel: 'Lobby & Spiel', nav: 'Lobby', href: 'lobby/', status: 'vorschau', alias: 'lobby start ladebildschirm spawn musik robux shop pass event raenge titel level 3d insel normal laufen ego',
    kurz: 'Ladebildschirm, Lobby mit Musik, Spawn-Animation und Laufen auf der 3D-Insel Normal, mit Rängen, Event-Pass und Robux-Shop.', eckdaten: ['13 Ränge', 'Event-Pass', '3D-Insel'] },
  { gruppe: 'Spiel', titel: 'Spiel-Oberfläche', nav: 'Spiel', href: 'spiel/', status: 'vorschau', alias: 'spiel hud skilltree inventar shop teleport',
    kurz: 'HUD, Teleport, Skilltree, Inventar und Shop mit simulierten Funden.', eckdaten: ['21 Skills', '5 Fenster'] },
  { gruppe: 'Münzen', titel: 'Münzindex', href: 'muenzindex/', status: 'vorschau', alias: 'sammelbuch ziehen',
    kurz: 'Das Sammelbuch: Münzen ziehen, Index füllen, Enthüllung je nach Seltenheit.', eckdaten: ['60 Fächer', '10 Animationsstufen'] },
  { gruppe: 'Münzen', titel: 'Münzkabinett', href: 'muenzen/', status: 'vorschau', alias: 'muenzen drop',
    kurz: 'Alle 60 Münzen in elf Stufen, mit Drop-Tabelle, Filter und Suche.', eckdaten: ['60 Münzen', '11 Stufen'] },
  { gruppe: 'Welt', titel: 'Welten', href: 'welten/', status: 'vorschau', alias: 'planeten galaxie spawn supernova',
    kurz: 'Spawn und zwei Galaxien mit sieben Planeten als drehbare 3D-Inseln.', eckdaten: ['2 Galaxien', '29 Welten'] },
  { gruppe: 'Welt', titel: 'Wetter', href: 'wetter/', status: 'vorschau', alias: 'mutationen',
    kurz: 'Elf Wetter mit Mutationen, in 3D auf jeder Welt.', eckdaten: ['11 Wetter', '11 Mutationen'] },
  { gruppe: 'Welt', titel: 'Edelsteine', href: 'edelsteine/', status: 'vorschau', alias: 'juwelnebel diamantstaub taschen kristalle mutationen einschluss perle 3d werkbank',
    kurz: 'Alle Edelsteine des Juwelnebels in 3D mit Steckbrief, die 12 Mutationen und 50 Edelstein-Taschen.', eckdaten: ['43 Steine in 3D', '12 Mutationen', '50 Taschen'] },
  { gruppe: 'Welt', titel: 'Edelstein-Schleiferei', nav: 'Schleiferei', href: 'schleiferei/', status: 'vorschau', alias: 'fragezeichen kristalle polieren zerbrechen aufbrechen mutationen',
    kurz: '?-Steine aufbrechen und polieren. Erst am Ende zeigt sich, welcher Kristall darin steckt.', eckdaten: ['42 Kristalle', 'Gewicht und Mutationen'] },
  { gruppe: 'Garten', titel: 'Münzrollen', href: 'rollen/', status: 'vorschau', alias: 'rollen schaetze',
    kurz: 'Papierrollen aufreißen und Schätze für den Münzbaumgarten gewinnen.', eckdaten: ['6 Rollen', '61 Schätze'] },
  { gruppe: 'Garten', titel: 'Münzbaumgarten', nav: 'Garten', href: 'garten/', status: 'vorschau', alias: 'garten baeume fruechte futter',
    kurz: 'Münzbäume pflanzen und ernten. Die Früchte sind Futter für die Haustiere.', eckdaten: ['29 Münzbäume', 'bis 12 Beete'] },
  { gruppe: 'Haustiere', titel: 'Eierhalle', href: 'eier/', status: 'vorschau', alias: 'eier schluepfen',
    kurz: 'Elf Eier vom Normal bis zum Cartoon Egg, jedes mit eigener Schlüpf-Animation.', eckdaten: ['11 Eier', '3D'] },
  { gruppe: 'Haustiere', titel: 'Haustiere', href: 'haustiere/', status: 'vorschau', alias: 'pets',
    kurz: '99 Pets aus elf Eiern, mit Seltenheit und Drop-Chance.', eckdaten: ['99 Pets', '9 Seltenheiten'] },
  { gruppe: 'Ausrüstung', titel: 'Taschen', href: 'taschen/', status: 'vorschau', alias: 'rucksack kapazitaet',
    kurz: '99 Rücken-Items in 3D, vom Kupferbeutel bis zum Unendlichen Münzthron.', eckdaten: ['99 Taschen', '9 Stufen', '3D-Vorschau'] },
  { gruppe: 'Ausrüstung', titel: 'Auras', href: 'auren/', status: 'vorschau', alias: 'auren bonus',
    kurz: '100 Auras an einer Roblox-Figur, mit Boosts, Verbesserungen und Feinschliff.', eckdaten: ['100 Auras', '7 Themen', '6 Seltenheiten'] },
  { gruppe: 'Spiel', titel: 'Event-Shops', href: 'eventlaeden/', status: 'vorschau',
    teile: [{ titel: 'Läden & Adventskalender', href: 'eventlaeden/' }, { titel: 'Inseln & Spawn-Test', href: 'eventshops/' }],
    alias: 'events shop laden restock npc inseln spawn baufläche bauflaeche test luau neujahr valentinstag geburtstag silvester ostern oktoberfest halloween thanksgiving weihnachten advent adventskalender feste kaufen',
    kurz: 'Ein Laden für jedes Fest mit 3D-Stand, Shopbesitzer und Adventskalender, dazu die Inseln mit Restock alle 20 Minuten und Spawn-Test.', eckdaten: ['15 Events', '4 Inseln', 'Restock alle 20 Min.'] },
  { gruppe: 'Spiel', titel: 'Spawn-Event-Zentrale', nav: 'Event-Zentrale', href: 'eventzentrale/', status: 'admin', alias: 'events admin ansage umfrage abfrage wetter boost geschenk shop restock muenze countdown feuerwerk befehle live spawn',
    kurz: 'Live-Events im Spawn: Ansagen mit Abfrage, Wetter, Boosts, Geschenke, Event-Shop, seltene Münze. Steuern nur für Admins.', eckdaten: ['11 Befehle', 'Live für alle'] },
  { gruppe: 'Spiel', titel: 'Admin gegen Admin', nav: 'Admin-Event', href: 'adminevent/', status: 'vorschau', alias: 'event anime kampf film zwischensequenz cutscene spitze_fluke axseleins admin abuse skins münze muenze limitiert planet',
    kurz: 'Anime-Event als 3D-Zwischensequenz: spitze_fluke gegen axseleins rund um die Insel Normal, mit Drehbuch, Skins in 3D und limitierter Münze.', eckdaten: ['3:04 min', '2 Skins in 3D', 'Limitierte Münze'] },
  { gruppe: 'Roblox', titel: 'Vorschau-Galerie', nav: 'Galerie', href: 'galerie/', status: 'vorschau', alias: 'roblox galerie zaeune tore baeume fruechte pet hand ernte 3d',
    kurz: 'Zäune, Tore, Bäume und Früchte in 3D, dazu Pet-Labor, Spieler-Hand und Ernte-Simulator.', eckdaten: ['11 Früchte', '15 Zäune', '12 Bäume'] },
  { gruppe: 'Export', titel: 'Roblox Studio', href: 'roblox/', status: 'code', alias: 'export luau installer',
    kurz: 'Alles als Paket für Roblox Studio: Daten, Logik, Modelle und Motive.', eckdaten: ['Installer-Skript', 'ModuleScripts'] },
  { gruppe: 'Admins', titel: 'Checkliste', nav: false, href: 'checkliste/', status: 'admin', alias: 'aufgaben todo ueberarbeiten zustaendig axseleins',
    kurz: 'Was überarbeitet ist, was noch fehlt und wer was macht. Anmelden mit dem eigenen Code.', eckdaten: ['105 Punkte', 'Zuständigkeit'] },
];
