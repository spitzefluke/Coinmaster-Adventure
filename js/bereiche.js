// Alle Bereiche, die auf der Startseite als Kachel erscheinen (Reihenfolge wie auf der Seite).
// Neuer Bereich: Ordner anlegen (z. B. `karte/index.html`) und hier einen Eintrag ergänzen.
//
// gruppe: kleine Überschrift auf der Kachel · kurz: ein Satz für die Kachel · alias: weitere Suchwörter
// status: 'vorschau' = anklickbar, 'code' = anklickbar, aber nur mit Code nutzbar, 'admin' = anklickbar, bearbeiten nur
// für Admins (Checkliste), 'geplant' = Platzhalter ohne Link
// roblox: true = schon in Roblox übertragen. Solche Bereiche stehen nicht mehr auf der Startseite, sondern unter
// „In Roblox übertragen“ (`uebertragen/`). Auf der Startseite bleibt nur, was noch fehlt, dazu die Checkliste.

export const BEREICHE = [
  { gruppe: 'Spiel', titel: 'Lobby & Spiel', href: 'lobby/', status: 'vorschau', alias: 'lobby start ladebildschirm spawn musik robux shop pass event raenge titel level 3d insel normal laufen ego portal welten skilltree zauberwald rebirth supernova edelsteine',
    kurz: 'Ladebildschirm, Startbildschirm, Spawn-Animation in den 3D-Spawn, Portale zu allen Welten, Münzen auf den Inseln, Zauberwald-Skilltree und Wiedergeburt.', eckdaten: ['3D-Spawn', '29 Welten', 'Zauberwald'] },
  { gruppe: 'Spiel', titel: 'Spiel-Oberfläche', href: 'spiel/', status: 'vorschau', roblox: true, alias: 'spiel hud skilltree inventar shop teleport',
    kurz: 'HUD, Teleport, Skilltree, Inventar und Shop mit simulierten Funden.', eckdaten: ['21 Skills', '5 Fenster'] },
  { gruppe: 'Münzen', titel: 'Münzindex', href: 'muenzindex/', status: 'vorschau', alias: 'sammelbuch ziehen',
    kurz: 'Das Sammelbuch: Münzen ziehen, Index füllen, Enthüllung je nach Seltenheit.', eckdaten: ['60 Fächer', '10 Animationsstufen'] },
  { gruppe: 'Münzen', titel: 'Münzkabinett', href: 'muenzen/', status: 'vorschau', alias: 'muenzen drop',
    kurz: 'Alle 60 Münzen in elf Stufen, mit Drop-Tabelle, Filter und Suche.', eckdaten: ['60 Münzen', '11 Stufen'] },
  { gruppe: 'Welt', titel: 'Welten', href: 'welten/', status: 'vorschau', roblox: true, alias: 'planeten galaxie spawn supernova',
    kurz: 'Spawn und zwei Galaxien mit sieben Planeten als drehbare 3D-Inseln.', eckdaten: ['2 Galaxien', '29 Welten'] },
  { gruppe: 'Welt', titel: 'Wetter', href: 'wetter/', status: 'vorschau', roblox: true, alias: 'mutationen',
    kurz: 'Elf Wetter mit Mutationen, in 3D auf jeder Welt.', eckdaten: ['11 Wetter', '11 Mutationen'] },
  { gruppe: 'Welt', titel: 'Edelsteine', href: 'edelsteine/', status: 'vorschau', roblox: true, alias: 'juwelnebel diamantstaub taschen kristalle mutationen einschluss perle 3d werkbank',
    kurz: 'Alle Edelsteine des Juwelnebels in 3D mit Steckbrief, die 12 Mutationen und 50 Edelstein-Taschen.', eckdaten: ['43 Steine in 3D', '12 Mutationen', '50 Taschen'] },
  { gruppe: 'Welt', titel: 'Edelstein-Schleiferei', href: 'schleiferei/', status: 'vorschau', roblox: true, alias: 'fragezeichen kristalle polieren zerbrechen aufbrechen mutationen',
    kurz: '?-Steine aufbrechen und polieren. Erst am Ende zeigt sich, welcher Kristall darin steckt.', eckdaten: ['42 Kristalle', 'Gewicht und Mutationen'] },
  { gruppe: 'Garten', titel: 'Münzrollen', href: 'rollen/', status: 'vorschau', roblox: true, alias: 'rollen schaetze',
    kurz: 'Papierrollen aufreißen und Schätze für den Münzbaumgarten gewinnen.', eckdaten: ['6 Rollen', '61 Schätze'] },
  { gruppe: 'Garten', titel: 'Münzbaumgarten', href: 'garten/', status: 'vorschau', roblox: true, alias: 'garten baeume fruechte futter',
    kurz: 'Münzbäume pflanzen und ernten. Die Früchte sind Futter für die Haustiere.', eckdaten: ['29 Münzbäume', 'bis 12 Beete'] },
  { gruppe: 'Haustiere', titel: 'Eierhalle', href: 'eier/', status: 'vorschau', roblox: true, alias: 'eier schluepfen',
    kurz: 'Elf Eier vom Normal bis zum Cartoon Egg, jedes mit eigener Schlüpf-Animation.', eckdaten: ['11 Eier', '3D'] },
  { gruppe: 'Haustiere', titel: 'Haustiere', href: 'haustiere/', status: 'vorschau', alias: 'pets',
    kurz: '99 Pets aus elf Eiern, mit Seltenheit und Drop-Chance.', eckdaten: ['99 Pets', '9 Seltenheiten'] },
  { gruppe: 'Ausrüstung', titel: 'Taschen', href: 'taschen/', status: 'vorschau', roblox: true, alias: 'rucksack kapazitaet',
    kurz: '99 Rücken-Items in 3D, vom Kupferbeutel bis zum Unendlichen Münzthron.', eckdaten: ['99 Taschen', '9 Stufen', '3D-Vorschau'] },
  { gruppe: 'Ausrüstung', titel: 'Auras', href: 'auren/', status: 'vorschau', roblox: true, alias: 'auren bonus',
    kurz: '100 Auras an einer Roblox-Figur, mit Boosts, Verbesserungen und Feinschliff.', eckdaten: ['100 Auras', '7 Themen', '6 Seltenheiten'] },
  { gruppe: 'Spiel', titel: 'Event-Läden', href: 'eventlaeden/', status: 'vorschau', roblox: true, alias: 'events shop laden geburtstag silvester ostern halloween weihnachten advent adventskalender feste kaufen',
    kurz: 'Ein eigener Laden für jedes Fest im Jahr: 3D-Stand, Shopbesitzer, wechselndes Angebot und Adventskalender.', eckdaten: ['15 Events', 'Zeiträume für Admins'] },
  { gruppe: 'Spiel', titel: 'Event-Shops', href: 'eventshops/', status: 'vorschau', roblox: true, alias: 'events shop restock npc inseln spawn baufläche bauflaeche test luau neujahr valentinstag ostern oktoberfest halloween thanksgiving advent weihnachten silvester geburtstag',
    kurz: 'Zehn Event-Shops auf vier Inseln mit Restock alle 20 Minuten. Jeder Stand lässt sich testweise auf die Event-Baufläche im Spawn stellen.', eckdaten: ['10 Shops', 'Restock alle 20 Min.', 'Spawn-Test'] },
  { gruppe: 'Spiel', titel: 'Spawn-Event-Zentrale', href: 'eventzentrale/', status: 'admin', alias: 'events admin ansage umfrage abfrage wetter boost geschenk shop restock muenze countdown feuerwerk befehle live spawn',
    kurz: 'Live-Events im Spawn: Ansagen mit Abfrage, Wetter, Boosts, Geschenke, Event-Shop, seltene Münze. Steuern nur für Admins.', eckdaten: ['11 Befehle', 'Live für alle'] },
  { gruppe: 'Spiel', titel: 'Admin gegen Admin', href: 'adminevent/', status: 'vorschau', alias: 'event anime kampf film zwischensequenz cutscene spitze_fluke axseleins admin abuse skins münze muenze limitiert planet',
    kurz: 'Anime-Event als 3D-Zwischensequenz: spitze_fluke gegen axseleins rund um die Insel Normal, mit Drehbuch, Skins in 3D und limitierter Münze.', eckdaten: ['3:04 min', '2 Skins in 3D', 'Limitierte Münze'] },
  { gruppe: 'Spiel', titel: 'Portal-Event', href: 'portalevent/', status: 'vorschau', alias: 'event portal riss himmel timer countdown zwischensequenz cutscene tunnel plattform sog münzenwelt muenzenwelt teil 1 teil 2 drache nachtschwinge feuer boss gesicht laser lebensbalken stufe 2 stufe 3 nullpunkt riese roblox figur unendlichkeit finale wächterin waechterin jetpack galaxie nichts himmel säulen saeulen thron münzthron muenzthron funkspruch secret geheimnis entstehung inseln wirbel kristalle hand anlegen abstimmung stimmen voting dauerfeuer automatik eisblock auftauen münzfalter muenzfalter puppe kristallpuppe zeitlupe schmetterling entscheidung gewinner rückkehr rueckkehr',
    kurz: 'Über der Insel Normal bricht der Himmel auf: Timer, Riss-Portal, Münztunnel, schwarze Plattform. Teil 2: Beben, Drachenschatten, neue Waffe und Bosskampf in drei Stufen: das Gesicht, sein Drache Nachtschwinge und der Unbekannte selbst als riesige Roblox-Figur, verbunden durch Zwischensequenzen, vor dem Nullpunkt. Der Drache kreist ab seinem Auftauchen ständig um die Plattform, der Unbekannte stirbt mit Schrei und zerspringt. Im Finale erklärt eine Wächterin mit geschlossenem Helm, dass der Nullpunkt alle Realitäten der Münzen zusammenhält, bringt allen Jetpacks, und alle fliegen hinein. Kamera frei oder Fokus (Taste C).', eckdaten: ['Teil 1 und 2', 'Bosskampf Stufe 1–3', 'Finale mit Jetpacks', 'Kamera frei/Fokus'] },
  { gruppe: 'Spiel', titel: 'Siegelbrecher (Waffe)', href: 'portalevent/waffe.html', status: 'vorschau', alias: 'waffe pistole gewehr schuss projektil munition münze muenze portal event boss dauerfeuer automatik minigun',
    kurz: 'Die Waffe aus dem Portal-Event in 3D: Design mit Explosionsansicht, Schussanimation und Projektile auf einer Teststrecke.', eckdaten: ['7 Bauteile', '2 Schussarten', 'Zeitlupe'] },
  { gruppe: 'Spiel', titel: 'Jadefest', href: 'jadefest/', status: 'vorschau', alias: 'event japan japanisch dorf tempel bambuswald vulkan quellen burg shogun samurai weltkarte quest quests jade jademuenzen ritual drache drachenseele mutation muenze limitiert laden portal',
    kurz: 'Spielbares Event in 3D: ein japanisches Dorf über den Wolken mit Bambuswald, Quellenberg und Shogunburg, 18 Quests, Weltkarte, Jade-Laden, Tempelritual und limitierten Münzen. Mit Paket für Roblox Studio.', eckdaten: ['18 Quests', '4 Gebiete', '6 limitierte Münzen', 'Roblox-Paket'] },
  { gruppe: 'Roblox', titel: 'Vorschau-Galerie', href: 'galerie/', status: 'vorschau', alias: 'roblox galerie zaeune tore baeume fruechte pet hand ernte 3d',
    kurz: 'Zäune, Tore, Bäume und Früchte in 3D, dazu Pet-Labor, Spieler-Hand und Ernte-Simulator.', eckdaten: ['11 Früchte', '15 Zäune', '12 Bäume'] },
  { gruppe: 'Export', titel: 'Roblox Studio', href: 'roblox/', status: 'code', alias: 'export luau installer',
    kurz: 'Alles als Paket für Roblox Studio: Daten, Logik, Modelle und Motive.', eckdaten: ['Installer-Skript', 'ModuleScripts'] },
  { gruppe: 'Admins', titel: 'Checkliste', href: 'checkliste/', status: 'admin', alias: 'aufgaben todo ueberarbeiten zustaendig axseleins',
    kurz: 'Was überarbeitet ist, was noch fehlt und wer was macht. Anmelden mit dem eigenen Code.', eckdaten: ['105 Punkte', 'Zuständigkeit'] },
];
