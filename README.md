# Coinmaster Adventure

Vorschau-Seite mit allem, was wir für das Spiel bauen. Die Startseite (`index.html`) zeigt jeden
Bereich als Kachel, jeder Bereich liegt in einem eigenen Ordner.

## Roblox-Vorschau (1:1)

Die Vorschauen sollen genau zeigen, wie es in Roblox aussieht. Dafür hat die Seite eine kleine
Roblox-Engine (`js/rbx/`):

- `engine.js` zeichnet Roblox-Klassen nach Roblox-Regeln: Teile (Block, Ball, Cylinder, Wedge,
  SpecialMesh Sphere/Head), Materialien (`materials.js`, Struktur in Weltkoordinaten), Decals, Licht
  (Lighting mit Uhrzeit, Atmosphere, Nebel, PointLights, Schatten), ParticleEmitter (Rate, Lifetime,
  Speed, SpreadAngle, Drag, Acceleration, Size/Transparency/Color-Sequenzen, LightEmission), Beams,
  Trails, Highlight (Umriss um die ganze Figur), BillboardGui und SurfaceGui (`gui.js`) und den
  Roblox-Standardhimmel. Alles in Studs.
- `lua.js` und `runtime.lua.js` führen den Luau-Code aus dem Installer im Browser aus (fengari, Lua 5.3)
  mit Roblox-API: Vector3, CFrame, Color3, Sequenzen, Enum, Instance.new, Signale, TweenService,
  task.wait/delay, RunService, workspace:BulkMoveTo. Die Vorschau führt also dieselben Skripte aus wie
  Roblox, nicht eine Nachbildung.
- Grenzen: Die Teilchenbilder (`rbxasset://…`) sind nachgezeichnet, weil die Originale nur in Studio
  liegen. Neon leuchtet ohne Bloom. Die Vorschau rechnet mit 8 Punktlichtern gleichzeitig.

Umgestellt sind bisher Welten, das Wetter in den Welten, der Spiel-Hintergrund, Münzrollen, der Münzbaumgarten und alle Münzen
(Münzindex mit Entdeckungs-Animation, Wetter-Seite), Eier mit Schlüpfen
und die ganze Spiel-Oberfläche: HUD, Menü und alle Fenster. Haustiere sind eine Liste mit 3D-Bildern. Die Taschen haben eine
eigene 3D-Vorschau mit Three.js (noch nicht mit der Roblox-Engine), ebenso der Aura-Shop. Die Auras selbst zeigt
das Spiel weiter mit der Roblox-Engine.

| Bereich | Ordner | Status |
|---|---|---|
| Münzkabinett | `muenzen/` | Liste |
| Münzindex | `muenzindex/` | Spielvorschau |
| Eierhalle | `eier/` | Vorschau |
| Münzrollen | `rollen/` | Vorschau |
| Münzbaumgarten | `garten/` | Vorschau |
| Gartenwelt | `gartenwelt/` | Vorschau, 3D-Editor (aus dem Artifact) |
| Haustiere | `haustiere/` | Liste mit 3D-Bildern, weitere Modelle in `Blender/` |
| Pet-Werkstatt | `haustiere/werkstatt/` | Vorschau (aus dem Artifact), Modelle und Bilder der 99 Pets |
| Voxel-Pets | `haustiere/voxel/` | Vorschau (aus dem Artifact) |
| Taschen | `taschen/` | Vorschau |
| Edelsteine | `edelsteine/` | Vorschau |
| Edelstein-Schleiferei | `schleiferei/` | Vorschau |
| Auras | `auren/` | Vorschau |
| Welten | `welten/` | Vorschau |
| Wetter | `wetter/` | Vorschau |
| Lobby & Spiel | `lobby/` | Vorschau (aus dem Artifact) |
| Spiel-Oberfläche | `spiel/` | Vorschau |
| Event-Läden | `eventlaeden/` | Vorschau, Zeiträume in Supabase (`eventlaeden/supabase.sql`) |
| Event-Shops | `eventshops/` | Vorschau (aus dem Artifact), Spawn-Test auf der Event-Baufläche |
| Update-Icons | `updateicons/` | Vorschau, Spiel-Icons mit Sanduhr und Countdown zum Herunterladen |
| Spawn-Event-Zentrale | `eventzentrale/` | Live für alle, steuern nur Admins, Daten in Supabase (`eventzentrale/supabase.sql`) |
| Portal-Event | `portalevent/` | Vorschau, spielbar (Teil 1 und 2, Bosskampf Stufe 1–3 mit Zwischensequenzen, Finale mit der Wächterin, Das Nichts mit Abstimmung über vier Säulen, Münzfalter und Rückkehr auf die Insel), Waffen-Vorschau `portalevent/waffe.html` |
| Jadefest | `jadefest/` | Vorschau (auch als Artifact), Roblox-Paket direkt auf der Seite |
| Münzlabor der Feste | `muenzlabor/` | Vorschau, spielbar (aus dem Artifact) |
| Der Ursprung (Film) | `prolog/` | Vorschau |
| Nach Roblox Studio übertragen | `roblox/` | nur mit Code |

**Startseite und „In Roblox übertragen“:** Auf der Startseite stehen nur die Bereiche, die noch nach Roblox
müssen, dazu die Checkliste. Alles, was schon in Roblox ist, steht unter `uebertragen/`. Ist ein Bereich fertig
übertragen, in `js/bereiche.js` bei ihm `roblox: true` ergänzen; er wandert dann von selbst dorthin. Zurzeit:
Spiel-Oberfläche, Welten, Wetter, Edelsteine, Edelstein-Schleiferei, Münzrollen, Münzbaumgarten, Eierhalle,
Taschen, Auras, Event-Läden und Event-Shops.

## Online stellen (GitHub Pages)

Einmalig im Repo einrichten: **Settings → Pages → Build and deployment → Source: „Deploy from a branch“**,
Branch `main`, Ordner `/ (root)`. Danach ist die Seite unter
<https://spitzefluke.github.io/Coinmaster-Adventure/> erreichbar und aktualisiert sich bei jedem Merge in `main`.

GitHub Pages braucht ein öffentliches Repo oder GitHub Pro. Die Seite selbst ist immer öffentlich.

## Neuen Bereich hinzufügen

1. Ordner anlegen, z. B. `karte/index.html`. Gemeinsame Farben und Schriften kommen aus `../css/theme.css`.
2. In `js/bereiche.js` einen Eintrag mit `gruppe`, `titel`, `href`, `status: 'vorschau'`, `kurz`, `eckdaten` (und optional `alias` für die Suche) ergänzen.

## Abenteuer: alles im Hauptspiel

Jeder Bereich aus `js/bereiche.js` ist in der Lobby erreichbar: über das Portal „Abenteuer“ auf der Event-Baufläche im
Spawn, den Menüknopf „Abenteuer“ (Taste G) und die News. Der Bereich öffnet sich über dem Spiel, „Zurück ins Spiel“
schließt ihn. Der Code steht in `lobby/js/abenteuer.js`, ein neuer Eintrag in `js/bereiche.js` erscheint dort von selbst.

Events öffnen in der Lobby nur in ihrem Zeitraum (`js/eventzeiten.js`, gemeinsam mit den Event-Läden). Das Münzlabor folgt
den Festen. Das Jadefest läuft vom 5. bis 14. Februar 2027, Admin gegen Admin am 10. April 2027 und das
Portal-Event vom 2. bis 4. Juli 2027 (deutsche Zeit). Admins können alle Zeiträume auf der Seite „Event-Läden“ unter „Wann kommt welcher Laden?“ ändern. Auf der Webseite bleiben alle Seiten zum Testen offen.

Fortschritt aus den Events kommt in den Spielstand, jede Belohnung einmal:

| Event | Schlüssel im Browser | Im Hauptspiel |
| --- | --- | --- |
| Jadefest | `jadefest-stand-1` | limitierte Münzen in der Sammlung, Moneten (Wert ×10) und Essenz |
| Portal-Event | `portalevent-stand-1` | 5M Moneten und 100 Essenz beim ersten Sieg, gewählte Säule |
| Münzlabor | `muenzlabor-pets-1`, `oster-titles`, `oster-title-info` | Event-Haustiere und Titel zum Anlegen |

## Münzkabinett

`muenzen/` zeigt alle 60 Münzen mit Namen, nach Stufen gruppiert, mit Drop-Tabelle, Stufen-Filter und Suche:
50 Münzen in den zehn Seltenheitsstufen (alle neu, mit neuen Namen, Beschreibungen und Motiven) und zehn
Premium-Münzen aus dem Münzlabor in einer eigenen Stufe. Die 3D-Vorschau gibt es dort nicht mehr; in 3D erscheinen
die Münzen im Münzindex, auf der Wetter-Seite und in der Spiel-Oberfläche. Alle Motive auf einen Blick:
`muenzen/praegungen.html`.

| Stufe | Münzen | Drop-Chance | Münzen (Auswahl) |
|---|---|---|---|
| Normal | 9 | 35 % | Glutfunke, Rostanker, Hufeisen-Heller, Laternentaler, Pfeilschuss, Keimling, Würfelglück, Federkiel, Pilzprinz |
| Selten | 8 | 25 % | Sturmfalke, Frostzahn, Nachtschwinge, Schattenfuchs, Silberkompass, Runenschild, Mondsplitter, Wellenbrecher |
| Sehr selten | 7 | 15 % | Kronjuwel, Schwertkreuz, Schatzkarte, Bienenkönigin, Vierblatt, Goldskarabäus, Schatztruhe |
| Episch | 6 | 9 % | Ouroboros, Kristallherz, Tornadotaler, Sternenhut, Skorpionstachel, Netz der Weberin |
| Legendär | 5 | 5 % | Drachenatem, Titanenhammer, Feuervogel, Meteoritenkern, Löwenherz |
| Mystisch | 4 | 3 % | Geisterflamme, Zeitriss, Runenportal, Schattenkrähe |
| Engelsgleich | 4 | 1,5 % | Himmelsharfe, Lichtfeder, Wolkenschloss, Engelsglocke |
| Göttlich | 3 | 0,9 % | Donnerkeil, Auge des Ra, Weltenbaum |
| Galaktisch | 2 | 0,5 % | Schwarzes Loch, Komet Aurora |
| Unerreichbar | 2 | 0,1 % | Das Unendliche, Das Goldene Huhn |
| Premium | 10 | 5 % | siehe unten |

Normal hat 35 % statt früher 40 %, die 5 % gehen an Premium. Rand, Gravur, Zierband und Effekte je Stufe kommen
weiter aus `TIERS` (Premium: Guilloche-Rosette, Rauten, Glühen, Glanz und Funkeln).

**Premium-Münzen** (aus dem Münzlabor-Artefakt): eigene Stufe mit 5 % Drop-Chance. Jede Münze hat ihren eigenen
Wert (`value`) und ihr eigenes Gewicht innerhalb der Stufe (`weight`). Für Effekte, Ansage und Erfahrung zählt
Premium wie Legendär (`rank`); „Goldene Hand“ hebt nie zu Premium an.

| Münze | Wert | Gewicht | Chance | Besonderheit |
|---|---|---|---|---|
| Pixel-Münze | 40 | 3 | 1,63 % | 8-Bit-Herz aus Würfeln |
| Magma-Kern | 75 | 1,5 | 0,81 % | Lava-Adern im Vulkangestein |
| Jade-Lotus | 120 | 1,2 | 0,65 % | Lotusblüte |
| Uhrwerk | 150 | 0,8 | 0,43 % | Zahnräder im Sichtfenster |
| Galaxie | 300 | 0,5 | 0,27 % | Spiralnebel mit Saturn-Ring |
| Kristall-Prisma | 400 | 0,3 | 0,16 % | Kristall mit Edelstein-Herz |
| Drachenauge | 600 | 0,2 | 0,11 % | Schuppen und Schlitzauge |
| Glitch | 1–999 | 0,15 | 0,08 % | Wert wird beim Finden gewürfelt (`glitchValue`, `Gacha.GlitchValue`) |
| Engelsmünze | 1.000 | 0,08 | 0,04 % | Flügel und Heiligenschein |
| Mystery-Münze | – | 1,5 | 0,81 % | verwandelt sich beim Ziehen in eine zufällige andere Münze (`rollCoin`, `Gacha.RollCoin`) |

**Die Münzen in Roblox:** Jede Münze ist genau die, die `CoinBuilder` und `MutationFx` in Roblox bauen
(`muenzen/js/coinRoblox.js`): gestufte Prägung aus Randscheibe, Münzkörper und Motivplatte, ein Perlkreis und das
Motiv als Decal auf beiden Seiten (nach dem Hochladen der Motive und dem Eintragen der `DecalId`). `CoinData` hat
dafür je Münze `Value`, `Weight` und `Special` und je Stufe `Rank`; `CoinData.BaseValue(coin)` liefert den Nennwert.
Die Motive sind als Relief gezeichnet (`muenzen/js/emblems.js`): erhabene Flächen, Rillen und Vertiefungen, gefärbt
in den Metallfarben der Münze.

## Münzindex

Sammelbuch mit einem Fach je Münze (60). „Münze ziehen“ zieht nach Drop-Chance. Neue Münzen werden mit einer
Entdeckungs-Animation enthüllt, doppelte erhöhen nur den Zähler. Die Mystery-Münze zählt im Index und verwandelt
sich dann in eine zufällige andere Münze. Der Fortschritt liegt im `localStorage` des Browsers.

Die Animation (`muenzindex/js/discovery.js`) lädt eine „?“-Münze Stufe für Stufe bis zur echten
Seltenheit auf. Je seltener, desto mehr Stufen, desto länger: etwa 2,5 s bei Normal bis 10 s bei
Unerreichbar (Premium wie Legendär). Ab einer Stufe kommen Effekte dazu und bleiben für alle höheren:

| ab Stufe | Effekt |
|---|---|
| Selten | Schockwelle |
| Sehr selten | Strahlenkranz |
| Episch | Bildschirmbeben |
| Legendär | Funkenfontäne, großes Stufen-Banner |
| Mystisch | Runenkreis, Buchstaben fallen einzeln ein |
| Engelsgleich | Himmelslicht und Lichtpartikel |
| Göttlich | Mehrfach-Blitze |
| Galaktisch | Sternen-Warp |
| Unerreichbar | Regenbogen-Glitch |

Tippen überspringt bis zur Enthüllung. Unter „Animationen testen“ lässt sich jede einzelne Münze abspielen,
auch mit einer Mutation oder einer Kombination (z. B. GIGANT + Sturzflut).

## Wetter & Mutationen

Während eines Wetters kann jede gezogene Münze mutieren (`muenzen/js/mutations.js`). Die Chance gilt nur, solange
das passende Wetter läuft. Die Mutation bleibt dauerhaft an der Münze sichtbar und multipliziert ihren Wert.

| Wetter | Mutation | Chance | Wert | Effekt |
|---|---|---|---|---|
| Regen | Sturzflut | 3 % | ×1,1 | Wasserfilm, rinnende Tropfen, Pfütze mit Ringen |
| Erdbeben | Felsenhaut | 2,5 % | ×1,25 | Risse und Felsbrocken, Staub bei jedem Beben |
| Schneesturm | Permafrost | 2,5 % | ×1,3 | Eisblumen, tropfende Eiszapfen, kalter Nebel |
| Disconacht | Discofieber | 2 % | ×1,5 | Spiegelkacheln im Takt, Discokugel, Tanzfläche |
| Gewitter | Hochspannung | 2 % | ×1,75 | Blitzeinschläge, kriechende Ladungen |
| Blutmond | Höllenglut | 1,5 % | ×2 | Lavarisse, Hörner, Beschwörungskreis |
| Neonsturm | Neonrausch | 1,2 % | ×2,5 | Op-Art, Neon-Formen, laufende Farben |
| Datensturm | Systemfehler | 1 % | ×3 | Code-Spalten, Scanlinien, Pixelzerfall |
| Goldregen | Midas-Gold | 1 % | ×4 | massives Gold, Goldtropfen, Münzregen |
| Sternschnuppen | Sternenstaub | 0,6 % | ×5 | Sternenmetall, Spiralgalaxie, Planeten |
| Riesenmond (neu) | GIGANT | 3 % | ×10 | die Münze wächst auf das 3,5-Fache, samt allen anderen Mutationen |

Die Ids der Mutationen (`nass`, `gestein` … `kosmisch`, neu `big`) sind gleich geblieben, nur Namen und Texte sind
neu. Die Chancen stammen aus dem Münzlabor.

**Mehrere Wetter gleichzeitig:** Neben dem Hauptwetter gibt es eine zweite, seltenere Spur im Zeitplan, das
**Nebenwetter** (`sideWeatherAt`, `weathersAt` in JS; `Gacha.SideWeatherAt`, `Gacha.WeathersAt` in Luau; Gewicht von
„klar“ dort `SIDE_CLEAR = 100`). Es ist nie dasselbe Wetter wie das Hauptwetter. Rechnerisch läuft an einem Tag etwa
3 Stunden ein Nebenwetter und rund 20 Minuten laufen zwei Wetter gleichzeitig. Dann würfelt jedes Wetter seine
Mutation, und eine Münze kann beide bekommen: Sie stehen dann zusammen an der Münze, die Multiplikatoren werden
multipliziert (GIGANT + Sturzflut = ×11).

- **Spielstand:** Mutationen als Text, mehrere mit Komma in fester Reihenfolge (`"nass,big"`): `mutationKey`,
  `parseMutations`, `mutationsMultiplier`, `mutationsName` (stärkste zuerst: „GIGANT + Sturzflut“); in Luau
  `MutationData.Parse`, `Key`, `Multiplier`, `Name`, `Combo` und `Gacha.RollMutations(weatherIds)`.
- **Roblox:** Der Wetter-Server setzt zusätzlich `Weather2` und `Weather2Ends` an ReplicatedStorage. Der Client
  zeigt beide Wetter übereinander (`WeatherFx.Apply("regen,riesenmond")`, das seltenste bestimmt Licht und Nebel)
  und kündigt ein neues Nebenwetter an. Das HUD zeigt „Regen + Riesenmond · Sturzflut 3 % · GIGANT 3 %“.
- **GIGANT:** `MutationFx.Apply(model, "nass,big")` bringt erst alle anderen Effekte an und vergrößert dann die ganze
  Münze samt Partikeln, Lichtern und Bändern (`MutationFx.ScaleModel`); Animationen rechnen mit dem Maßstab
  (`FxScale`) weiter.
- **Riesenmond:** riesiger, warm leuchtender Mond mit Kratern und Hof, schwebende Staubflocken, Nachtlicht.

Gefundene Mutationen erscheinen als Punkte an jedem Fach im Münzindex, insgesamt 60 × 11 = 660. Auf der
Wetter-Seite lässt sich jede Mutation an einer Münze ansehen; läuft ein Nebenwetter, steht es dort unter dem
aktuellen Wetter.

## Eierhalle

Elf Eier (`eier/js/eggs.js`, Reihenfolge wie im Design „Tier-Eier“), 1:1 wie in Roblox: Jedes Ei baut das Modul `EggBuilder` aus dem
Installer, die Seite führt es aus (`eier/js/eggRoblox.js`). Der Luau-Code steht in `roblox/js/eggLuau.js`.
Die Eier stammen aus Claude Design („Tier-Eier“): eine facettierte Schale aus 70 Stücken in zehn verdrehten
Streifen, darin ein leuchtender Kern, der durch die Fugen scheint. Das Ei steckt in einem Käfig mit Sockel,
Goldring, zwölf Gitterstäben, Mittel- und Kopfring, Kuppel mit Spitze, zwei umwickelten Ketten und einem
Vorhängeschloss. In Ruhe atmet das Ei, schwebt, dreht sich langsam und der Kern pocht. Alles aus Parts
(Block, Kugel/SpecialMesh, Zylinder, Keile für Kegel), Farben und Welt je Ei in `EGG_THEMES`
(`roblox/js/eggLuau.js`).

| Ei | Stufe | Preis (Vorschlag) | Deko und Welt |
|---|---|---|---|
| Normal Egg | Normal | 250 Münzen | Staub |
| Wald Egg | Selten | 2.500 Münzen | Moos, Fliegenpilze, fallende Blätter |
| Eis Egg | Episch | 15.000 Münzen | Eiskristalle, Schneefall |
| Engels Egg | Engelsgleich | 75.000 Münzen | Heiligenschein, Lichtfunken |
| Galaxie Egg | Galaktisch | 400.000 Münzen | Umlaufbahn mit Mond, Sternenstaub |
| Candy Egg | Süß | 5.000 Münzen | Streusel, Streuselregen |
| Admin Egg | Admin | nicht kaufbar | Glitch-Würfel, Code-Regen |
| Release Egg (Robux Egg) | Limitiert | R$ 199 | Partyhut, Konfetti |
| Atlantis Egg | Versunken | 150.000 Münzen | Korallen, Perle, Luftblasen |
| Lava Egg | Glühend | 1.000.000 Münzen | zuckende Flammen, Glut |
| Cartoon Egg | Gezeichnet | 30.000 Münzen | Partyhut, Streusel, Konfetti |

**Bühne und Umgebung:** `EggBuilder.BuildStage(egg)` baut den neuneckigen Sockel mit Platte, Leuchtkante und
Felsbrocken, den Boden, Haupt-, Kanten- und Sockellicht und die Partikel der Ei-Welt.
`EggBuilder.ApplyEnvironment(egg)` setzt Nebel und Umgebungslicht (gibt eine Funktion zum Zurücksetzen
zurück). Die Detailansicht und das Schlüpfen auf der Seite zeigen das Ei auf dieser Bühne, der Hintergrund
leuchtet in den Farben der Ei-Welt.

**Schlüpfen** zeigt das Roblox-Modul `HatchFx` wie im Design (3,4 s bis zum Platzen): das Schloss zittert und
springt ab, die Ketten fallen, die Gitterstäbe klappen auf und die Kuppel hebt sich; dann glüht der Kern,
das Ei bebt immer stärker, Funken sprühen aus den Fugen und es staucht sich. Beim Platzen fliegen alle
Schalenstücke davon und hüpfen über den Sockel, Blitz, Druckwelle und Funkenregen (ab Stufe 3 Lichtstrahlen),
der Käfig versinkt. Das Tier springt heraus, landet mit Staubring und federt nach. Seltene Tiere bekommen ihren
Auftritt: Leuchten, ab Stufe 4 ein Ring am Boden, ab Stufe 5 Lichtsäule mit Splittern, Stufe 6 zwei Bahnen
(Stufe = Platz im Ei, 0 = häufigstes). Die Seite zeigt den Abschnitt als Text, blitzt beim Platzen und lässt
die Kamera wackeln; Tippen spult vor, „Nochmal“ lässt dasselbe Ei noch einmal schlüpfen.
In Roblox: `HatchFx.Play(eggId, petId, { CFrame = …, Parent = …, Lighting = true, OnPhase = function(abschnitt) … end })`
(Abschnitte `unlock`, `charge`, `burst`, `reveal`, `done`), am besten auf dem Client; das Tier zieht
`PetData.Roll(eggId)`.

Die vier Eier Candy, Atlantis, Lava und Cartoon haben Käfig-Deko und Ei-Welt aus „Tier-Eier“; ihre Pets stehen in
der Pet-Liste (`haustiere/js/pets.js`).

## Münzrollen

Das Glücks-Item zum Aufreißen (`rollen/`): Papierrollen mit einem Schatz für den Münzbaumgarten.

- **Zerreißen:** Die Rolle wackelt, hebt ab und dreht sich immer schneller. Dann teilt sie sich in zwei Hälften
  mit Papierzacken, der Riss glüht, reißt in zwei Rucken auf (Konfetti, Licht), und die Hälften fliegen
  auseinander. In der Rissfläche glänzen die Münzen, eine Lichtsäule schießt nach oben.
- **Rollband:** Farbige Karten (Farbe der Seltenheit, seltene mit Ecken-Steinen) laufen von rechts nach links,
  Lauflichter in Regenbogenfarben, Fahrtwind-Streifen. Rahmen, Markierung und Licht leuchten in der Farbe der
  Karte unter der Markierung. Am Ende pocht das Licht, das Band kriecht, bleibt knapp neben der Mitte stehen
  (oft neben etwas Seltenem) und rastet ein.
- **Gewinn:** springt nach vorne, mit Strahlenkranz (ab Selten), Konfetti und Druckwellen, die mit der Seltenheit
  wachsen; Göttlich mit Regenbogen-Strahlen und drei Wellen.
- **Samen statt Bäume:** Aus der Rolle kommen Samentüten (`LootBuilder.Seed`): bauchige Tüte mit Rand in der Farbe
  der Seltenheit, Baum-Bild, Glanzstreifen, eingerissener Ecke und Samen davor. Gesät wachsen sie im Garten mit
  sichtbarem Timer (Keimling, Schössling, Jungbaum, Knospen, ausgewachsen) zum Münzbaum.
- **Werkzeug-Design:** Gießkannen mit Schulter, Zierband, Nieten, Bügel, Brause mit Löchern und Tropfen; Dünger als
  gebundener Sack mit Etikett und Körnern; Monetenbeutel mit Rüschen, Schleife und Moneten; Spaten mit T-Griff,
  Edelstein-Manschette und runder Spitze; Truhe mit gewölbtem Deckel und Schatzberg. Akzente in der Farbe der
  Seltenheit, ab Episch Licht, ab Legendär Funkeln.
- **Animiertes Wachsen:** `GardenBuilder.Animate(model, zeit, dt)` jedes Bild: Bäume wachsen stufenlos mit dem
  Fortschritt, wiegen sich im Wind, wachsende atmen leicht und lassen Blättchen aufsteigen; eine neue Stufe ploppt
  mit Funken auf (`Plot.Fresh`). Der Timer schwebt über der Baumspitze mit. Den Garten an seinen Platz setzt
  `GardenBuilder.Move`.

| Rolle | Stufe | Inhalt | Glück | Mindestens | Preis (Vorschlag) |
|---|---|---|---|---|---|
| Kupferrolle | Normal | 1 | ×1,5 | Gewöhnlich | 300 Moneten |
| Silberrolle | Selten | 1 | ×2,2 | Selten | 3.000 Moneten |
| Goldrolle | Episch | 1 | ×3,5 | Episch | 20.000 Moneten |
| Juwelenrolle | Mystisch | 1 | ×6 | Legendär | 120.000 Moneten |
| Sternenrolle (Robux-Rolle) | Limitiert | 1 | ×10 | Mythisch | R$ 99 |
| Wunschrolle | Wunsch | 1 aus selbst gewählten | ×3 | Gewöhnlich | 20.000 Moneten |

- **Aufgewertet:** Jede Rolle hat ein eigenes Gartenmotiv (`RollBuilder.Build`): Kupfer mit Bindfaden und Keimling,
  Silber mit blauer Schleife und Raureif, Gold mit Kranz aus Goldlaub, Juwelen mit kreisenden Blütenblättern,
  Sterne mit Komet.
- **Wunschrolle:** Glaspapier mit schwebenden Samen. „Inhalt wählen“ öffnet das Wunsch-Inventar mit allen Schätzen
  (Filter Aus der Galerie, Samen, Werkzeug, Zäune; Zahl = schon im Garten). Mindestens 3 Schätze, der Preis bleibt
  immer 20.000 Moneten. Gewürfelt wird nur unter den Seltenheiten, die im Inhalt vorkommen. Ohne Wahl: die 12
  Galerie-Bäume. Die Wahl liegt im Browser (`coinmaster.wunschpool`), in Roblox im Garten (`Garden.WishPool`,
  Server-Aktion `setWishPool` mit einer Liste von Ids). Das Rollband zeigt nur Sachen aus dem Inhalt
  (`RollFx.Play(…, { Pool = … })`).

- **Was in den Rollen steckt:** Unter den Rollen zeigt die Seite alle 61 Schätze (29 Münzbäume, 11 Werkzeuge, 21 Zäune) als
  drehbare 3D-Vorschau aus `LootBuilder`, mit Seltenheit, Ertrag oder Wirkung. Ein Filter je Rolle zeigt die Chance
  jedes Schatzes (Chance der Seltenheit geteilt durch die Anzahl Schätze dieser Seltenheit) und graut aus, was in
  der Rolle nicht vorkommt.
- **Chancen:** Grundchance je Seltenheit Gewöhnlich 55 %, Selten 27 %, Episch 11 %, Legendär 5 %, Mythisch 1,6 %,
  Göttlich 0,4 %, Kosmisch 0,15 %, Himmlisch 0,06 % und **???** 0,02 % (die geheime Seltenheit: nur Regenbogenbaum
  und Regenbogenzaun, alles in Regenbogenfarben; in der Sternenrolle 0,75 %). Gewicht = Chance × Glück ^ (Stufe / 5), Seltenheiten unter „Mindestens“ fallen weg. Beispiel
  Sternenrolle: Legendär 61,7 %, Mythisch 28,2 %, Göttlich 10,1 %. Innerhalb einer Seltenheit ist jede Sache
  gleich wahrscheinlich (Samen, Werkzeug und Zäune zusammen). Rechnung: `rollen/js/rolls.js`.
- **Roblox:** `RollData` (`TierChances`, `MinIndex`, `Pick`, `Open`), `RollBuilder.Build(roll)` (Rolle auf
  Sockel) und `RollFx.Play(rollId, itemId, { CFrame = …, Parent = …, Window = … })` (`roblox/js/rollLuau.js`).
  Auf dem Server `RollData.Open(rollId)` würfeln, auf dem Client mit der Id `RollFx.Play` zeigen. Die übrigen
  Felder im Band würfelt der Client nur zur Show nach denselben Chancen. Einstellbar: `RollFx.SpinTime`
  (5 Sekunden), `RollFx.Window` (halbe Bandbreite), `RollFx.Spacing`, `RollFx.Slots`.

## Münzbaumgarten

`garten/`: Ein kleiner Garten, den man für **25.000 Moneten** kauft (4 Beete, erweiterbar bis 12; jedes weitere Beet
kostet 15.000 Moneten, danach jeweils das Doppelte). Bäume pflanzt man in Beete. Sie wachsen in fünf Phasen
(Keimling, Schössling, Jungbaum, Knospen mit Blüten, ausgewachsen) und tragen dann Früchte. Jede Ernte bringt
**Früchte statt Moneten**, höchstens 3 warten am Baum. Die Vorschau hat einen Zeitraffer (×1, ×10, ×60) und speichert
im Browser.

- **Früchte:** Geerntete Früchte landen im Inventar (Reiter „Früchte“, gespeichert in `Garden.Fruits`). Verkaufen
  kann man sie nicht mehr: Sie sind Futter für die Haustiere (siehe Haustiere). Oder man zieht aus so vielen
  Früchten, wie der Baum Ernten hat, einen neuen Samen desselben Baums (`seed`-Aktion).
- **Goldene Bäume:** Mit 5 % Chance wächst ein gesäter Baum golden (`Plot.Golden`): goldenes Laub, Funkeln, etwas
  größer und doppelte Früchte. Bei ??? heißt er „schillernd“ und sein Laub läuft durch alle Farben.
- **Jeder Baum hat seine eigene Form** (Spalte „Form“), seltene Bäume sind größer (bis ×1,48 bei ???).
- **Detailreich:** Stamm aus vier geschwungenen Stücken mit Knoten, breitem Fuß, Rindenrippen, Astloch und Moos;
  sieben Wurzeln, die sich in die Erde krümmen; Hauptäste mit Seitenzweigen und Laubbüscheln. Die Krone hat
  vier Lagen: dunkler Kern, facettierte Büschel (sonnig oben, schattig unten), helle Spitzen und einzelne Blätter
  am Rand. Seltenere Bäume bekommen mehr Laub. Früchte mit Glanzpunkt, Stiel und Blättchen; reife pulsieren.
- **Tag und Nacht:** `GardenBuilder.Animate` liest `Lighting.ClockTime`. Nachts leuchten die Früchte (ab Legendär
  auch die Laubspitzen), ein Licht in der Krone geht an und Glühwürmchen kommen heraus. Auf der Gartenseite
  schaltet man zwischen Tag, Nacht und echter Uhrzeit um.
- **Lebendig:** Bäume wiegen sich, Windböen ziehen über den Garten, Blätter fallen und treiben davon (beim Ahorn
  mehr), ab Selten schwirren Glühwürmchen um den Baum. Früchte schaukeln an ihren Stielen.

| Münzbaum | Seltenheit | Form | Wachsen | Frucht | Grundpreis | Ernten |
|---|---|---|---|---|---|---|
| Pfennigbusch | Gewöhnlich | Busch | 1 min | Pfennigbeere (alle 30 s) | 40 | 6× |
| Kupferbaum | Gewöhnlich | runde Krone | 2 min | Kupferapfel (alle 45 s) | 90 | 6× |
| Silberbirke | Selten | schlanke Birke | 4 min | Silberbirne (alle 1 min) | 300 | 8× |
| Talertanne | Selten | Tanne | 5 min | Talerzapfen (alle 1 min 15 s) | 420 | 8× |
| Goldeiche | Episch | breite Eiche | 10 min | Goldeichel (alle 1 min 30 s) | 1.500 | 10× |
| Dukatenkirsche | Episch | Blütenkrone | 9 min | Dukatenkirsche (alle 1 min 20 s) | 1.300 | 10× |
| Kristallweide | Legendär | Hängeweide | 20 min | Kristalltropfen (alle 2 min) | 6.000 | 12× |
| Drachenpalme | Mythisch | Palme | 40 min | Drachenfrucht (alle 2 min 30 s) | 25.000 | 15× |
| Glückspilz | Gewöhnlich | Pilz | 1 min 30 s | Glückssporling (alle 40 s) | 60 | 6× |
| Ahorngroschen | Selten | gezackter Ahorn | 4 min 30 s | Groschennuss (alle 1 min 10 s) | 380 | 8× |
| Frosttanne | Episch | Fichte mit Schnee | 11 min | Frostzapfen (alle 1 min 35 s) | 1.650 | 10× |
| Wolkenbaum | Legendär | Wolke | 21 min 40 s | Wolkenpflaume (alle 2 min 5 s) | 6.500 | 12× |
| Kristallbaum | Mythisch | Kristalle | 43 min 20 s | Kristallfrucht (alle 2 min 35 s) | 27.000 | 15× |
| Sternenbaum | Göttlich | Sternenkugel | 1 h | Sternfrucht (alle 3 min) | 120.000 | 20× |
| Planetenbaum | Kosmisch | Planet mit Ring | 1 h 30 min | Mondfrucht (alle 3 min 20 s) | 400.000 | 25× |
| Engelsbaum | Himmlisch | Flügel | 2 h | Engelsfeige (alle 3 min 40 s) | 1.200.000 | 30× |
| Regenbogenbaum | ??? | Regenbogen-Etagen | 3 h | Regenbogenfrucht (alle 4 min) | 5.000.000 | 40× |

**Bäume aus der Vorschau-Galerie** (`gallery: true`): Seltenheit aus der Galerie übertragen (Common → Gewöhnlich …
Secret → ???), Werte wie die anderen Bäume derselben Stufe. Jeder hat eine eigene Krone und Frucht in `LootBuilder`.

| Münzbaum | Seltenheit | Form | Wachsen | Frucht | Grundpreis | Ernten |
|---|---|---|---|---|---|---|
| Eis-Kirschbaum | Gewöhnlich | Schneekappe, Eiszapfen | 1 min 20 s | Eis-Kirsche | 55 | 6× |
| Feuer-Apfelbaum | Selten | brennende Krone | 4 min 20 s | Feuer-Apfel | 360 | 8× |
| Candy-Baum | Selten | Zuckerwatte, Lolli, Streusel | 4 min 10 s | Zucker-Erdbeere | 340 | 8× |
| Gold-Palme | Episch | goldene Palme | 10 min 20 s | Gold-Kokosnuss | 1.450 | 10× |
| Atlantis-Korallenbaum | Episch | Korallen, Blasen | 9 min 40 s | Atlantis-Perle | 1.400 | 10× |
| Drachenbaum | Legendär | Stacheln, Schwingen, Flamme | 20 min 50 s | Drachenherz | 6.200 | 12× |
| Galaxie-Orangenbaum | Mythisch | Sterne, Ring, Mond | 41 min 40 s | Galaxie-Orange | 26.000 | 15× |
| Blitz-Eiche | Mythisch | Gewitterwolke mit Blitzen | 40 min 50 s | Blitz-Banane | 25.000 | 15× |
| Kristall-Birnbaum | Göttlich | rosa Kristalle | 1 h | Kristall-Birne | 118.000 | 20× |
| Prismenbaum | Kosmisch | sechs Farben, Regenbogen | 1 h 30 min | Regenbogen-Kristall | 400.000 | 25× |
| Seraphenbaum | Himmlisch | vier Flügel, Heiligenschein | 2 h | Engels-Zitrone | 1.200.000 | 30× |
| Void-Baum | ??? | schwarzes Loch | 3 h | Void-Melone | 5.000.000 | 40× |

**Baum-Stufen 1–3:** Ein ausgewachsener Baum lässt sich aufwerten (`upgrade`-Aktion, `Plot.Level`).

| Stufe | Kosten | Wirkung |
|---|---|---|
| Stufe 2 | 3 Früchte des Baums + Grundpreis × 2 Moneten (mind. 1.000) | ×1,5 Früchte je Ernte, 25 % mehr Ernten, 10 % größer, goldener Ring am Stamm |
| Stufe 3 | 6 Früchte + Grundpreis × 5 Moneten (mind. 5.000) | ×2 Früchte, 50 % mehr Ernten, 20 % größer, Lichtkranz über der Krone |

Alle Bäume haben dichteres Laub, Grasbüschel, kleine Blumen und (bei Laubbäumen) Laub am Boden um den Stamm.

| Werkzeug & mehr | Seltenheit | Wirkung |
|---|---|---|
| Monetenbeutel | Gewöhnlich | +750 Moneten |
| Blechkanne | Gewöhnlich | Baum wächst 1 min schneller |
| Kupferkanne | Selten | 5 min schneller |
| Dünger | Selten | ×2 Ernte für 10 min |
| Goldkanne | Episch | 30 min schneller |
| Goldener Spaten | Legendär | +1 Beet |
| Regenbogenkanne | Legendär | Baum sofort ausgewachsen |
| Zauberdünger | Mythisch | ×3 Ernte für 30 min |
| Monetentruhe | Göttlich | +250.000 Moneten |

**Begrenztes Ernten:** Jeder Baum lässt sich nur so oft abernten, wie die Spalte „Ernten“ sagt (geerntet werden
höchstens die Ernten, die er noch hergibt). Dann ist er abgeerntet und verschwindet, das Beet ist frei für neue
Samen. Ausgraben gibt die Samen nur zurück, solange der Baum noch nicht ausgewachsen ist; danach wird er
ausgerissen (sonst ließe sich die Grenze umgehen). Im Spielstand zählt `Plot.Count` die Ernten.

**Zäune zum Personalisieren:** kommen aus den Münzrollen, bleiben im Inventar und lassen sich jederzeit anbringen
(`fence`-Aktion, `Garden.Fence`). Der Holzzaun ist immer da.

| Zaun | Seltenheit | Aussehen | Tor |
|---|---|---|---|
| Holzzaun | Standard | Galerie-Look: helle spitze Latten vor zwei Querlatten | schwingt auf |
| Weißer Lattenzaun | Gewöhnlich | spitze weiße Latten, Kugeln auf den Pfosten | schwingt auf |
| Baumstamm-Zaun | Gewöhnlich | Stämme mit Jahresringen, Rundhölzer | schwingt auf |
| Hecke | Gewöhnlich | geschnittene Hecke mit Blüten | gleitet zur Seite |
| Steinmauer | Selten | Galerie-Look: vier Reihen versetzter Steine, Deckstein, Moos | gleitet zur Seite |
| Bambuszaun | Selten | Bambusrohre mit Knoten, Schnur | gleitet zur Seite |
| Neon-Zaun | Selten | Neonröhren in Cyan, Pink, Grün | verblasst |
| Candy-Zaun | Selten | Zuckerstangen, Lollis | schwingt auf |
| Eis-Zaun | Selten | Eiszapfen im Schnee | versinkt |
| Eisengitter | Episch | Galerie-Look: Stäbe mit goldenen Spitzen, goldene Kugeln | schwingt auf |
| Atlantis-Zaun | Episch | Säulen mit Korallen, Seetang, Blasen | versinkt |
| Roboter-Zaun | Episch | Metallschienen, Leuchtplatten, Zahnrad, Augen | gleitet zur Seite |
| Kristallzaun | Legendär | Galerie-Look: rosa und violette Kristalle | versinkt |
| Blitz-Zaun | Legendär | Blitze zwischen den Pfosten | verblasst |
| Lavazaun | Mythisch | Galerie-Look: glühende Lavastäbe, Feuer | versinkt |
| Geister-Zaun | Mythisch | Knochen, Geisterflammen, Schädel | verblasst |
| Sternenzaun | Göttlich | nachtblaue Pfosten mit Sternen, farbige Lichtbänder | verblasst |
| Schatz-Zaun | Göttlich | Münzstapel, Edelsteine | schwingt auf |
| Galaxie-Zaun | Kosmisch | kreisende Planeten, Sterne | schwebt hoch |
| Wolkenzaun | Himmlisch | Galerie-Look: Wolkentürme mit Regenbögen | schwebt hoch |
| Engel-Zaun | Himmlisch | Federn auf Wolken, Heiligenscheine | schwebt hoch |
| Regenbogenzaun | ??? | Glaspfosten, sechs Bänder in Regenbogenfarben | verblasst |

**Tor:** Vorne am Weg hat jeder Zaun zwei Torflügel in seinem Stil (`LootBuilder.GateLeaf`, Art aus
`LootBuilder.GateStyle`). Es geht auf, solange das Attribut `TorOffen` am Garten gesetzt ist oder ein Spieler näher
als 10 Studs am Eingang steht (`GardenBuilder.Animate`). Auf der Gartenseite öffnet es sich, wenn die Maus über dem
Garten ist (am Handy nach Antippen für 4 Sekunden).

**Baum-Design (Low-Poly):** Stamm in zwei Stücken mit Rindenstreifen, Wurzeln, die schräg aus der Erde ragen,
Äste in die Krone, facettierte Laubbüschel in mehreren Farbtönen (oben heller, unten dunkler). Früchte hängen an
kleinen Stielen, jede Baumart mit eigener Form (Apfel, Birne, Beeren, Zapfen, Eichel, Kirschen, Tropfen,
Drachenfrucht, Stern, Mond); reife Früchte leuchten. Ist ein Baum reif, rieselt Funkeln aus der Krone und ein
paar Früchte liegen schon im Beet. Effekte je Seltenheit: ab Episch Lichtpunkte, ab Legendär
Aura und Licht, ab Göttlich ein Leuchtring im Beet; bei ??? schillert alles in Regenbogenfarben.

**Zaunwechsel animiert:** Der alte Zaun versinkt und verblasst, der neue wächst in einer Welle vom Tor aus rund um
den Garten aus dem Boden (mit Überschwingen und Funken); Feuer und Funkeln gehen erst an, wenn ihr Teil steht
(`garden.FenceFrom` in `GardenBuilder.Build`, abgespielt in `GardenBuilder.Animate`).

**Neu im Werkzeug:** Kometendünger (Kosmisch, ×5 Ernte für 1 Stunde), Himmelstruhe (Himmlisch, +3.000.000 Moneten).

In Roblox baut `LootBuilder.FenceRun` den Zaun im gewählten Stil (Pfosten und Füllung je Stil),
`LootBuilder.Fence` das Zaunstück, das aus der Rolle kommt.

- **Roblox** (`roblox/js/gardenLuau.js`): `GardenData` (Bäume, Werkzeug, `Stage`, `PhaseOf`, `Ripe`,
  `HarvestFruits`, `MarketMult`, `FruitPrice`, `SeedCost`, `BedPrice`), `LootBuilder` (`Tree(tree, stage, ripe,
  full, { Phase, Golden })`, `Seed(tree)`, `Tool(tool)`, `Build(item)`) und
  `GardenBuilder.Build({ Beds, Plots })` (Wiese, Zaun mit Tor und Schild, Beete mit Nummern, Bäume, Timer über
  wachsenden Bäumen; `GardenBuilder.SetTimer` zählt sie weiter).
  Der Installer baut `Workspace > CoinmasterGarden` mit allen Bäumen.

### Im Spiel (Roblox)

- **Spiel-Oberfläche:** Menüknopf **🌱 Garten** öffnet das Fenster mit vier Reitern: *Beete* (Phase, Countdown,
  Ernten, Ausgraben, „Alles ernten“, Beet kaufen), *Früchte* (wie viel Pet-EP jede Frucht gibt, Samen ziehen,
  „Haustiere füttern“), *Sachen* (Inventar aus den Rollen: Bäume und Kannen auswählen
  und dann ein Beet antippen, Monetenbeutel und Spaten direkt benutzen) und *Rollen* (kaufen und öffnen). Nach dem
  Öffnen spielt `GameUI.PlayRoll` die Animation `RollFx` vor dem Spieler. „🚪 Zum Garten“ teleportiert zum Garten.
- **Server** (`ServerScriptService > CoinmasterGarden`): RemoteFunction `GardenRemote` mit `openRoll` und den
  Garten-Aktionen aus `GardenData.Act` (buyGarden, buyBed, plant, use, harvest, dig, fence, sell, seed, upgrade) sowie
  `setWishPool` (Inhalt der Wunschrolle). Der Server würfelt, prüft
  Moneten, Beete und Inventar und schreibt den Stand als JSON ins Attribut `Garden`. Mindestens 0,2 s zwischen
  zwei Aufrufen.
- **Speichern:** mit dem ganzen Spielstand über `PlayerData` (Attribut `Garden`, siehe „Speichern in Roblox“).
  Garten-Aufträge gibt es erst, wenn der Spielstand geladen ist. Robux-Rollen werden erst bestätigt, wenn der
  Kauf gespeichert ist.
- **Robux-Rolle:** Developer Product anlegen und die Id oben im Skript in `ROLL_PRODUCTS` eintragen
  (`[ProductId] = "stern"`). Jeder Kauf wird mit seiner `PurchaseId` gemerkt und zählt nur einmal. Achtung:
  `ProcessReceipt` darf im Spiel nur ein Skript setzen.
- **Garten in der Welt** (`StarterPlayerScripts > CoinmasterGardenClient`): baut den eigenen Garten mit
  `GardenBuilder` (nur für den Spieler sichtbar) auf einem Part **`GartenPlatz`** im Workspace, sonst bei
  (0, 0, −160). Neu gebaut wird, wenn ein Baum wächst oder reift.
- **Vorschau:** Die Spiel-Oberfläche (`spiel/`) zeigt dasselbe Fenster. Käufe rechnet dort `gardenAct` in
  `garten/js/garden.js`, die JS-Fassung von `GardenData.Act`.

## Haustiere

**Schlüpfen und Füttern (Spiel):** Im Inventar hat jedes Ei den Knopf „🐣 Schlüpfen“: Das Haustier wird nach den
Chancen gezogen, mit großer Ansage je nach Seltenheit (`GameUI.PetReveal`), und steht dann unter „Haustiere“.
Dort füttert man es mit Früchten aus dem Münzbaumgarten (einzeln oder ×10, Futter oben auswählen). Jede Frucht
gibt ein paar EP, je seltener der Baum, desto mehr (`FRUIT_XP`: Gewöhnlich 1 bis ??? 40); ein Haustier steigt so
langsam bis Level 50 (`petXpFor(n) = 10 · n^1,5`). In Roblox steht die Liste im Attribut `Pets` (JSON, wird
gespeichert); `ShopRemote` kennt `hatch` und `feedPet`, die Regeln stehen in `PetData` (`FruitXp`, `XpFor`, `AddXp`).

In Roblox schlüpft das Ei dabei vor dem Spieler (`GameUI.PlayHatch` mit `HatchFx`), die Ansage kommt, wenn die Schale platzt.
Mit „Animationen überspringen“ kommt nur die Ansage.

`haustiere/` zeigt alle 99 Pets: 11 Eier mit je 9 Pets, eins pro Seltenheit. Als Karten je Ei mit Seltenheit,
Drop-Chance und kurzer Beschreibung, oben eine Übersicht der Seltenheiten und Filter nach Ei. Die früheren
49 Voxel-Tiere mit 3D-Modellen, Blender-Export und `Haustiere.rbxmx` sind entfernt.

**3D-Modelle:** Alle 99 Tiere haben ein Modell. Sie erscheinen auf den Karten, beim Schlüpfen und in den Fenstern des
Spiels. Die meisten sind aus Modellen von Sketchfab (CC BY 4.0) gebaut, umgefärbt oder mit Zubehör ergänzt; einige
(Engelchen, Pixel-Hase, Goldenes Ticket …) bestehen aus einfachen eigenen Formen.
- `tools/modelle/haustiere.json` ist die Liste. Die Angaben (Drehung, Farben, Verlauf, Zubehör) stehen oben in
  `aufbereiten.mjs`. `npm run haustiere -- <id> …` holt und bereitet einzelne Tiere neu auf (Token wie bei
  `npm run sketchfab`), `npm run haustiere` legt alle zu `assets/modelle/haustiere.glb` zusammen und schreibt
  `haustiere/js/petModels.js`, `haustierQuellen.json` und den Abschnitt in `LIZENZ.txt`. Lobby-Credits und
  „Mitwirkende“ in Roblox lesen die Urheber aus `petModels.js`.
- In Roblox: `haustiere.glb` (liegt im Welten-ZIP) mit **Import 3D** einfügen, das Model in `CoinmasterHaustiere`
  umbenennen und nach **ReplicatedStorage** legen.

| Seltenheit | Drop-Chance |
|---|---|
| Common | 40 % |
| Uncommon | 25 % |
| Rare | 15 % |
| Epic | 10 % |
| Legendary | 5 % |
| Mythic | 3 % |
| Divine | 1,5 % |
| Celestial | 0,49 % |
| Secret | 0,01 % (1 zu 10.000) |

Die Chancen gelten in jedem Ei gleich. Eier (Reihenfolge wie im Design „Tier-Eier“): Normal, Wald, Eis, Engel,
Galaxie, Candy, Admin, Release, Atlantis, Lava und Cartoon; alle elf stehen in der Eierhalle.

- **Daten:** `haustiere/js/pets.js` (`PET_RARITIES`, `EGGS`, `PETS`, `rollPet(eggId)`). Die Beschreibungen sind
  Vorschläge.
- **Schlüpfen:** Die Eierhalle zieht das Pet nach den Chancen. Das Tier springt aus dem Ei; ohne Modell ist es eine
  leuchtende Kugel in der Farbe der Seltenheit; die Ansage zeigt Name, Seltenheit und Chance. Seltenere Pets
  schlüpfen größer.
- **Roblox:** `PetData` (Pets mit `Rarity`, `Chance`, `Roll`), `PetBuilder.Build(petId)` nimmt ein Modell aus dem
  Ordner `Haustiere`, sonst aus `CoinmasterHaustiere`, sonst die Kugel. `PetBuilder.Has(petId)` sagt, ob es ein Modell gibt.

## Taschen

`taschen/` zeigt alle 99 Rücken-Items aus `muenz-ruecken-items.xlsx` in 9 Stufen, als Karten mit Nummer, Name,
Beschreibung, Preis und Kapazität (wie viele Münzen man gleichzeitig tragen kann). Filter nach Stufe.

| Stufe | Nr. | Preis (Münzen) | Kapazität (Münzen) |
|---|---|---|---|
| Einfach | 1–11 | gratis bis 13.000 | 100 bis 4.500 |
| Bronze | 12–22 | 20.000 bis 210.000 | 6.000 bis 33.000 |
| Silber | 23–33 | 280.000 bis 2,2 Mio. | 40.000 bis 260.000 |
| Gold | 34–44 | 3 Mio. bis 26 Mio. | 320.000 bis 2,2 Mio. |
| Edel | 45–55 | 33 Mio. bis 280 Mio. | 2,7 Mio. bis 14 Mio. |
| Magisch | 56–66 | 350 Mio. bis 3,1 Mrd. | 17 Mio. bis 115 Mio. |
| Legendär | 67–77 | 4 Mrd. bis 38 Mrd. | 140 Mio. bis 880 Mio. |
| Kosmisch | 78–88 | 50 Mrd. bis 650 Mrd. | 1,1 Mrd. bis 11 Mrd. |
| Göttlich | 89–99 | 850 Mrd. bis 100 Bio. | 14 Mrd. bis unbegrenzt |

Die Preise verdoppeln sich etwa alle 4 bis 6 Taschen, die Kapazität wächst etwas langsamer. Ab Gold sind es nicht
mehr nur Taschen, sondern auch Rüstungen, Flügel, Türme und Kreaturen. Daten: `taschen/js/bags.js`
(`BAG_TIERS`, `BAGS`, `fmtCoins`).

**3D-Vorschau:** Oben auf der Seite steht jede Tasche als 3D-Modell auf dem Rücken einer Spielfigur; auf jeder Karte
öffnet „3D ansehen“ die Tasche dort (Adresse `taschen/#t07` für Nr. 7). Die Modelle stammen aus der Taschen-Werkstatt,
in der die Admins jede Tasche einzeln überarbeitet haben.

- **Bauen:** Die Tasche entsteht Teil für Teil, rechts oben steht die Zahl der Bauteile. „Alle nacheinander bauen“
  geht alle 99 durch. Ziehen dreht die Ansicht, das Mausrad zoomt.
- **Geradeaus laufen:** Die Figur läuft (Arme, Beine, Wippen), der Boden zieht nach hinten weg, die Tasche schwingt
  nach. Manche Taschen reagieren darauf: Münzen in den Gläsern wackeln, der Umhang weht, der Kometenschweif wächst.
- **Füllstand:** Regler, „Münzen sammeln“ (Münzen fliegen hinein), „Voll machen“ und „Leeren“. Ist die Tasche voll,
  erscheint „VOLL!“, Münzen quellen heraus, und jede Tasche hat einen eigenen Text, was passiert, wenn sie voll ist.
  Nr. 99 wird nie voll.
- **Dateien:** `taschen/js/3d/` sind klassische Skripte und werden der Reihe nach vor `js/vorschau.js` geladen:
  `01-core.js` (Baukasten: Materialien mit Strukturen, abgerundete Blöcke, Münzen, Edelsteine, Nähte, Schnallen,
  Federn, Leuchten, `makeBuilder`, `buildItem`, `WALK`), `02` bis `12` die Grundformen (Beutel, Rucksack, Truhe,
  Flügel, Kreaturen, Rüstungen, Kanonen …; spätere Dateien ersetzen oder erweitern frühere), `13-recipes.js`
  (`RECIPES`: Grundform und Einstellungen je Tasche) und `14-fulltext.js` (`FULL_TEXT`: Text bei voller Tasche).
  `js/vorschau.js` baut Bühne, Figur, Laufen und Füllstand; Three.js r128 kommt von cdnjs. Gestaltung:
  `taschen/css/vorschau.css`.
- Noch nicht im Spiel: Die Modelle gibt es nur in der Vorschau (Three.js), noch nicht in Roblox, und die Taschen sind
  noch nicht mit dem Inventar verbunden.

## Edelsteine

`edelsteine/` zeigt die Edelsteine aus dem Juwelnebel (Galaxie 2, nach der Supernova) in 3D: die 20 Steine aus dem
Spiel, die 23 neuen Vorschlag-Steine und den ?-Stein, dazu die Mutationen und die Edelstein-Taschen. Im Juwelnebel findet man
Edelsteine statt Münzen. Sie haben dieselben 10 Seltenheitsstufen und Drop-Chancen wie die Münzen, je zwei
Steine pro Stufe. Edelsteine bringen eine eigene Währung, **Diamantstaub** (zehnmal so viel, wie eine Münze derselben
Stufe an Moneten bringt, `GEM_FACTOR`). Mit Diamantstaub kauft man die Welten des Juwelnebels und die Edelstein-Taschen.
Im HUD steht er unter den Moneten, sobald man eine Supernova hatte (Attribut `Diamantstaub`, wird gespeichert).

| Stufe | Steine | Grundwert (Diamantstaub) |
|---|---|---|
| Normal | Quarz, Rosenquarz | 10 |
| Selten | Achat, Jaspis | 50 |
| Sehr selten | Amethyst, Topas | 100 |
| Episch | Aquamarin, Peridot | 250 |
| Legendär | Smaragd, Saphir | 500 |
| Mystisch | Rubin, Mondstein | 1.000 |
| Engelsgleich | Opal, Alexandrit | 2.500 |
| Göttlich | Diamant, Feueropal | 5.000 |
| Galaktisch | Sternsaphir, Nebelkristall | 10.000 |
| Unerreichbar | Supernova-Diamant, Herz der Galaxie | 10 Mio. |

- **Daten:** `edelsteine/js/gems.js` (`GEMS` mit Stufe, Schliff, drei Farben und Text, `gemBaseValue`).
- **Fund:** Beim Fund zählen wie bei Münzen Welt-Faktor, Wiedergeburten, Supernova, „Wertvoller Fund“,
  Glück, „Goldene Hand“ und „Doppelfund“. Mutationen gibt es bei Edelsteinen (noch) nicht.
- **Inventar:** eigener Reiter „Edelsteine“. Sie liegen in einem eigenen Beutel und belegen keine Inventarplätze;
  verkaufen geht einzeln, je Stein alle oder alles auf einmal. In der Vorschau zeigt „Münze suchen“ im
  Juwelnebel „Edelstein suchen“ (lila Knopf), der Fund kommt mit Edelstein-Karte und Effekten je nach Stufe
  (`GameUI.FoundGem`).
- **Edelstein-Taschen:** 50 eigene Taschen in 5 Stufen (Splitter, Kristall, Juwel, Prisma, Supernova), vom
  Quarzsäckchen (25 Plätze, gratis) bis zum Herz des Juwelnebels (100.000 Plätze, 5 Mrd. Diamantstaub). Man kauft sie
  der Reihe nach im Shop (Reiter „Taschen“); ist die Tasche voll, findet man keine Edelsteine mehr. Daten:
  `GEM_BAGS` in `edelsteine/js/gems.js`, in Roblox `GemData.Bags` und das Attribut `GemBag`, Kauf über `buyGemBag`.
- **Roblox:** Modul `GemData`. Am Spieler `Gem_<id>` (Anzahl) und `GemValue_<id>` (Gesamtwert), beide werden
  gespeichert. Ein Fund-Skript auf dem Server schreibt sie über das BindableEvent `GemFound`
  (`GemFound:Fire(player, gemId, anzahl, wertProStein)`), verkauft wird über `ShopRemote` (`sellGem`, `sellGems`).

## Edelsteine in 3D und Edelstein-Schleiferei

Vorschau für eine neue Edelstein-Mechanik im Juwelnebel, verteilt auf zwei Seiten. Sie nutzt eigene Daten und ändert
`edelsteine/js/gems.js` und den Roblox-Export (noch) nicht.

- **`edelsteine/`:** Schleiftisch mit 3D-Bühne (antippen zum Polieren), Steckbrief mit Gewichtstabelle und
  Mutationsvorschau, Werkbank für eigene Steine (gibt einen Eintrag für `gems.js` aus), Vitrine aller 43 Steine nach
  Stufe und die Liste der Mutationen mit 3D-Vorschaubild. Ein Stein lässt sich direkt verlinken (`edelsteine/#rubin`).
- **`schleiferei/`:** nur das Öffnen der ?-Steine, ohne Insel und Einsammeln, beliebig viele hintereinander. Erst 6 bis 9
  Mal klicken (oder Leertaste) zum Zerbrechen, dann durch Reiben polieren. Bis 85 % reibt man an einem Rohklumpen, der
  bei jedem Stein gleich aussieht; erst dann zeigt sich der Kristall. Die Polierzeit ist für jeden Stein ungefähr gleich
  und verrät nichts. „Im Steckbrief ansehen“ springt zum Fund auf der Edelsteine-Seite.
- **Code:** `edelsteine/js/kristalle.js` ist der gemeinsame Kern (Daten, Schliffe, Materialien, Mutationen,
  Einschlüsse, Klänge, Fundliste), `edelsteine/js/vitrine3d.js` die Edelsteine-Seite, `schleiferei/js/main.js` der
  Schleiftisch. Gestaltung in `edelsteine/css/kristalle.css`. Mutationen wirken über `mutHooks` live auf dem Schleiftisch.
- **42 Kristalle:** die 20 bekannten, 20 neue und 2 Premium-Kristalle (Prismaherz, Mondtränen-Perle in einer
  Perlmuttmuschel). Jeder hat einen eigenen Schliff, ein eigenes Material und oft einen eigenen Effekt, eine eigene Chance
  im ?-Stein (Summe 100 %) und einen eigenen Gewichtsbereich in Gramm.
- **Gewicht:** erst die Klasse (Splitter 50 %, Klein 28 %, Mittel 13 %, Groß 6 %, Riesig 2,5 %, Gigantisch 0,5 %), dann
  ein Wert im Bereich des Kristalls. Diamantstaub = Grundwert × Klassen-Multiplikator (×1 bis ×100).
- **12 Mutationen:** beim Öffnen viermal verdeckt gewürfelt, höchstens 2 pro Kristall, sichtbar erst nach dem Polieren:
  Rissig, Glänzend, Einschluss (eigener Wurf für den Inhalt vom Erdklumpen bis zum Dino-Ei, ×1 bis ×20), Magmakern,
  Giftkristall, Eisherz, Blitzkristall, Blütenkristall, Regenbogen, Riesenkristall und die Premium-Mutationen Phoenix
  und Dimensionsriss. Jede hat eigene 3D-Effekte, einen eigenen Auftritt und Klang. Im Steckbrief lässt sich jede
  Mutation live in 3D auf jeden Kristall setzen.
- Funde und Diamantstaub merkt sich der Browser (`localStorage`), beide Seiten teilen sie. Läuft mit three.js 0.170 (Dispersion).

## Welten

**Galaxien und Supernova (Prestige):** Die Planeten 1 bis 4 liegen in der **Milchstraße**. Mit 100
Wiedergeburten kann man einmal zur **Supernova** werden (Welten > Reiter „Supernova“, zweimal klicken):

- Moneten und Wiedergeburten gehen auf 0, Welten, Portale, Münzen, Edelsteine, Eier, Level und Skills bleiben.
- Alles ist danach für immer fünfmal so viel wert (`SUPERNOVA.bonus`, zusätzlich zu den Wiedergeburten).
- Die zweite Galaxie **Juwelnebel** öffnet sich. Dort findet man Edelsteine statt Münzen.

| Planet | Portal | Braucht | Welten (Preis in Diamantstaub) |
|---|---|---|---|
| Planet 5 · Kristallplanet | Sternentor | Supernova | Quarzfeld (gratis), Amethystgrotte (25K), Topasdünen (100K) |
| Planet 6 · Smaragdplanet | Kristallbrücke | Topasdünen, 2 Wiedergeburten | Smaragdwald (400K), Jadetempel (1,5 Mio.), Saphirsee (6 Mio.) |
| Planet 7 · Diamantplanet | Diamantaufzug | Saphirsee, 5 Wiedergeburten | Rubinvulkan (25 Mio.), Opalwolken (100 Mio.), Diamantkern (400 Mio.) |

Glück steigt von +1.300 % (Quarzfeld) bis +3.200 % (Diamantkern), der Edelstein-Wert von ×1 bis ×14.

- **Daten:** `welten/js/worlds.js`: `GALAXIES` (mit `find: 'coins' | 'gems'`), Planeten mit `galaxy`, Portale
  mit `supernovas`, `SUPERNOVA` (`rebirths: 100`, `bonus: 5`, eine Supernova pro weiterer Galaxie). Das Portal zum
  ersten Planeten einer neuen Galaxie braucht nur die Supernova, nicht die letzte Welt des vorigen Planeten.
- **Welten-Fenster:** Die Reiter zeigen die Planeten der gewählten Galaxie; der Galaxie-Reiter wechselt zur
  anderen. Der Reiter „Supernova“ zeigt Fortschritt (Wiedergeburten von 100), Wert-Faktor vorher und nachher,
  was bleibt und was weg ist, und leuchtet lila, sobald die Supernova bereit ist. Danach springt das Fenster
  zum Kristallplaneten. Nur in der Vorschau: „+10 Test-Wiedergeb.“.
- **3D-Inseln** (`welten/js/galaxie2.js`): jede Welt mit schwebendem Edelstein-Wahrzeichen auf einem Sockel
  (dreht sich, kleine Steine kreisen), Kristallgruppen und funkelnden Steinen am Boden, dazu je Welt Quarzsäulen,
  Amethyst-Drusen, Topas-Obelisk und Dünen, Bäume mit Smaragdlaub, Jadetempel, Saphirsee, Rubinvulkan,
  Opalwolken oder Diamantbögen. Ein eigenes Himmelsbild haben sie noch nicht.
- **Roblox:** `WorldData.Galaxies`, `PlanetsOf`, `GalaxyOfWorld`, `FindsGems`, `Supernova`, `SupernovaMultiplier`,
  `CanSupernova`, `NextGalaxy`; das Attribut `Supernovas` wird gespeichert. `ShopRemote` kennt die Aktion
  `supernova` (prüft der Server mit `WorldData.CanSupernova`).
- **Expeditionslager** (`welten/js/juwelLager.js`): In jeder der neun Welten steht ein kleiner Ort aus Modellen, der
  erzählt, wer schon hier war: Landeplatz mit Fähre (Quarzfeld), Stollen (Amethystgrotte), Karawane an einer Ruine
  (Topasdünen), Waldlager (Smaragdwald), Schrein (Jadetempel), Anglerplatz (Saphirsee), Bohrturm (Rubinvulkan),
  Steinbogen (Opalwolken) und Schatzkammer (Diamantkern).
- **Modelle von Sketchfab:** große Kristallgruppen in der Amethystgrotte, Torii-Tor und kleine Pagoden im Jadetempel. Liste in
  `tools/modelle/sketchfab.json`; `npm run sketchfab` lädt sie (nur CC0 und CC BY, braucht ein API-Token in
  `SKETCHFAB_TOKEN`) und legt sie aufbereitet in `tools/modelle/sketchfab/` ab, `npm run build` nimmt sie in die
  Bibliothek auf. CC BY verlangt die Nennung der Urheber: Sie stehen in `assets/modelle/LIZENZ.txt`, in den Credits der
  Lobby und in den Einstellungen des Roblox-Spiels unter „Mitwirkende“. **Nach einem Neubau `bibliothek.glb` in Studio neu importieren.**
- **Balance:** Die ersten sieben Wiedergeburten kosten wie bisher 1 Mio. Moneten × 4ⁿ (1 Mio. bis 4,1 Mrd.). Danach
  steigt der Preis nur noch um 5 % je Wiedergeburt (`REBIRTH.lateFrom`, `lateFactor` in `welten/js/worlds.js`), die
  100. kostet rund 383 Mrd. Mit × 4 bis zum Ende wären es rund 4 × 10⁶⁵ gewesen, die Supernova also unerreichbar.
  Überschlag für Wiedergeburt 7 bis 100: rund 180 Stunden im Götterthron ohne Skills und Boosts, bei einem Fund alle
  1,4 Sekunden; Skills verkürzen das deutlich.

**Feinschliff aller Welten (Profi-Überarbeitung):** Nichts Neues gebaut, nur das Bestehende sauberer:
- **Boden:** statt eines Säulenrasters eine glatte Geländefläche aus Dreiecken (in Roblox je zwei Keile, `triangleWedges`
  in `roblox/js/worldParts.js`), 11 Ringe × 56 Stücke. Weiche Flecken in fünf Tönen, Hänge erdiger, eine helle
  Sonnenkante am Rand; darunter eine geschlossene Erdkante. Die Erdschicht sitzt unter dem tiefsten Tal, nichts schaut durch.
- **Auf dem Boden:** Gegenstände stehen auf dem tiefsten Punkt ihrer Grundfläche (keine schwebenden Ecken am Hang);
  Wegplatten, Seen, Lavapfützen, Krater und der Runenkreis liegen an den Hang geneigt (`layOnGround`, `lay`).
- **Bach (Normal):** flaches Bachbett mit dunklem Ufer und hellem Strömungsstreifen statt einer Röhre (`welten/js/detail.js`).
- **Rand:** Graspolster in wechselnder Größe und drei Tönen, dazwischen Felsnasen aus der Kante.
- **Kristalle, Edelsteine, große Felsen:** in Roblox Fläche für Fläche aus Keilen (`facets`), mit scharfen Kanten statt
  Kugeln; das Wahrzeichen im Juwelnebel ist ein echter Brillant mit Krone und Pavillon.
- **Bögen und Stangen** (Zuckerstangen, Felsbogen der Höhle, Ringe): Kugelgelenke an jedem Knick, keine Lücken mehr.
- **Umgebung:** die grauen Wolkenklumpen direkt an Inseln ohne Himmelsbild sind weg, das Nebelmeer im All ist
  nicht mehr durchscheinend (keine Blasen am Horizont), die neun Welten des Juwelnebels haben einen eigenen
  Sternenhimmel mit Nebeln in Edelsteinfarben (WorldFx `gemSky`).

**Umgebung je Welt:** alle 17 Welten (Spawn und Planet 1 bis 3) haben ein eigenes Himmelsbild, eine modellierte Inselhülle (siehe unten), schwebende Inseln oder Brocken und Details am Rand.

| Welt | Himmelsbild | Umgebung |
| --- | --- | --- |
| Spawn | warmer, goldener Nachmittag: blau oben, Pfirsich und Gold am Horizont, golden angestrahlte Haufenwolken | schwebende Inseln mit Bäumen, Felsunterseite, Ranken, helles Wolkenmeer (die Münzstadt bleibt) |
| Normal | Sommerhimmel mit Haufen- und Schleierwolken | schwebende Grasinseln mit Bäumen, Grasbrocken am Rand, Felsunterseite, weiße Wolkenwand |
| Wald | Morgenhimmel, grünlich-golden, Nebelbänder über den Wipfeln | schwebende Waldinseln mit Tannengruppen, Felsunterseite mit hängenden Wurzeln, hellgrünes Nebelmeer |
| Stadt | Sonnenuntergang (Gelb, Orange, Rosa, oben Violett), angestrahlte Wolken, erste Sterne | schwebende Häuserinseln, Skyline in der Ferne, Felsunterseite mit Rohren und Lampen, pfirsichfarbenes Wolkenmeer |
| Eis | Winterhimmel zur blauen Stunde mit grünem und violettem Polarlicht, Schneedunst, erste Sterne | schwebende Eisschollen mit verschneiten Tannen, bläuliche Felsunterseite, Eiszapfen am Rand, weißes Schneenebelmeer |
| Lava | Glutnacht: dunkle Aschewolken, von unten rot angestrahlt, Funken | schwebende Vulkanbrocken, Basaltunterseite mit leuchtenden Lavatropfen, Glutmeer aus dunkler Kruste mit Lavabecken (Neon) |
| Höhle | Höhlendecke statt Himmel: dunkler Fels mit Tropfsteinen und vereinzelten Kristalladern, violetter Leuchtnebel, Glimmer | schwebende Felsbrocken, violette Felsunterseite, leuchtende Kristallspitzen am Rand, violettes Nebelmeer mit Leuchtbecken |
| Candy | Zuckerwattehimmel in Pastell, Regenbogenband rundherum, Wolken in Rosa und Hellblau | schwebende Pastellinseln mit Bäumen, Pastell-Felsunterseite, Zuckergusstropfen am Rand, Zuckerwattemeer |
| Mond | schwarzer Weltraum, Milchstraße als Band über dem Horizont, viele helle Sterne (die Erde bleibt als Himmelskörper) | schwebende Mondbrocken, Unterseite aus grauem Mondgestein, dunkles Nebelmeer |
| Neptun | tiefblauer Sturmhimmel mit Wolkenbändern in Blau und Türkis, Sterne | schwebende Eisbrocken, Unterseite aus blauem Eisgestein mit Eiszapfen, blaues Sturmnebelmeer |
| Mars | rostroter Staubhimmel mit Staubschleiern, oben dunkel mit Sternen | schwebende rote Felsbrocken, Unterseite aus rotem Gestein, Staubdünen (Sand, nicht durchscheinend) |
| Saturn | warm-goldener Weltraum, die Saturnringe als fein gestreiftes Band mit Lücken, goldener Dunst, Sterne | schwebende goldene Felsbrocken, Unterseite aus Sandstein, goldenes Ringstaubmeer |
| Alien | violetter Fremdhimmel, Nebelschwaden in Giftgrün und Pink, türkises Sternenband | schwebende violette Felsbrocken, Felsunterseite, leuchtende Alien-Ranken am Rand, violettes Nebelmeer mit grünen Leuchtstellen |
| Sonne | glühender Himmel von Gelb-Weiß bis Tiefrot, Flammenschleier, Sonnenwind-Vorhänge | schwebende glühende Felsbrocken, Felsunterseite mit Glut-Tropfen, Plasmameer aus Glutkruste mit leuchtenden Feldern |
| Korallenriff | unter Wasser: oben die helle Oberfläche mit Lichtnetz, schräge Lichtstrahlen, zum Horizont Tiefblau | schwebende Riff-Felsen, Felsunterseite in Meeresfarben, Seetang hängt vom Rand; keine Wand (der Wassernebel verdeckt die Nachbarn), die Glas-Wasseroberfläche entfällt |
| Muschelland | perlmuttfarbenes Wasser: oben Rosa mit Lichtnetz, Lichtstrahlen, zum Horizont Türkis und Blau | schwebende Muschelfelsen, Felsunterseite in Meeresfarben, Perlenschnüre am Rand |
| Atlantis | tiefes, geheimnisvolles Wasser: oben schwach türkis leuchtende Oberfläche, wenige kräftige Lichtstrahlen, Leuchtplankton | schwebende Ruinenfelsen mit Säulen, Felsunterseite, Runensteine (ᛉ) und Leuchttropfen am Rand |

- **Himmelsbild:** `tools/himmel/himmel.py` malt je Welt drei Bilder (`assets/himmel/<welt>/seite.jpg`,
  `oben.jpg`, `unten.jpg`, je 1024 × 1024). Die Seiten wiederholen sich alle 90 Grad, darum passt ein Bild für alle
  vier Seiten ohne Naht. Welche Welten eines haben, steht in `welten/js/skyboxes.js`.
- **Roblox:** Im Ordner `Licht` der Welt liegt `Himmelsbild` mit den NumberValues `Seite`, `Oben`, `Unten` (Bild-IDs,
  anfangs 0) und `Sonne`. Bilder aus dem Welten-ZIP (`welten/himmel/<welt>/`) im Asset Manager hochladen und die
  IDs eintragen; `CoinmasterWorldLighting` baut daraus ein `Sky` und blendet die Himmelskuppel aus.
- **Wolkenwand:** Statt der einfarbigen Kuppel verdecken Haufenwolken am Horizont (600–630 Studs) die
  Nachbarinseln: ein flacher, breiter Sockel mit seitlich versetzten Bäuschen darauf, oben heller als unten. Im All
  und in der Höhle bleibt es eine ruhige Nebelwand (Bäusche wirkten dort wie Blasen). Der Wolkenring direkt an der
  Insel fällt weg, die Wolken malt das Himmelsbild.
- **Inselhülle** (`roblox/js/islandShell.js`, Vorbild: schwebende Inseln mit überhängender Grasnarbe): eine
  durchgehende, modellierte Fläche aus Dreiecken (in Roblox je zwei Keile, wie der Boden) statt Felsen aus Modellen.
  Oben hängt die Narbe über die Kante (Gras, Schnee, Zuckerguss oder eine schmale Kante im Bodenton), darunter eine
  fast senkrechte Erdwand mit zackiger Grenze zum Fels. Die Felszunge läuft nach unten spitz zu, hängt leicht
  schief, hat scharfe senkrechte Rippen, schwache Schichtbänder, weiche senkrechte Farbstreifen mit einzelnen
  dunklen Rissen und acht Nebenspitzen. Stil je Welt (`STYLE`): Gestein und Tönung (warmes Grau bei Normal und
  Spawn, Gletscher bei Eis, Basalt bei Lava …), Tortenschichten bei Candy und Anhängsel: Grashalme, Wurzeln, Ranken,
  Moos, Eiszapfen, Zuckerguss mit Streuseln, verzweigte Glutrisse und Glut-Tropfen, Kristalle (in der Höhle
  leuchtend in drei Farben direkt unter dem Rand), Leuchtranken, Seetang, Korallenstöcke und Schwämme, Perlen,
  Rohre mit Lampen, Wolkenbäusche.
- **Wolkenmeer:** Unter der Insel hat das Meer eine Mulde, die Spitze der Felszunge schwebt frei darüber. Der
  durchscheinende Horizont-Ring liegt unter der Inselspitze (vorher schnitt er als heller Streifen durch die Insel).
  Wasserfälle stürzen frei an der Felszunge vorbei bis ins Meer, unten breiter und durchscheinender, mit Gischt.
- **Schwebende Inseln:** dieselbe Hülle im Kleinen (Kuppel, Narbe, Erde, Felszunge; kleine Brocken gröber, große
  feiner), obendrauf Bäume oder Modelle; statt der sechseckigen Hügel- und Bergplatten des Pakets stehen dort
  Bäume oder ein Berg aus der Hülle (Fuß in der Wiese, Fels, zackige Schneegrenze).
- **Nachbarinseln:** In Normal, Wald und Eis stehen in der Ferne (50–63 Einheiten) große schwebende Inseln mit Berg
  und Baumgruppen statt der Sechseck-Berge; im Juwelnebel wachsen auf Nachbar- und Schwebeinseln Kristallgruppen.
- **Boden:** Grasbüschel aus fünf spitzen, schräg stehenden Halmen (je Halm zwei Keile) statt zweier Plättchen;
  Sechseck-Sockel (Weizenfeld) sind im Boden versenkt, Sechseck-Bergplatten auf Lava, Höhle und Meeresgrund durch
  große Felsbrocken ersetzt.
- **Bodenbemalung** (`ctx.paint(x, z, r, Farbe, Material)` in `welten/js/worldFactory.js`): Die Bodendreiecke unter
  einer Stelle bekommen Farbe und Roblox-Material, mit leicht ausgefranstem Rand. So entstehen Trampelpfade unter
  den Wegplatten, Dorfplätze, Ackerboden, Pflaster (Wolkenburg), Kies (Engelsgarten), Asche (Lava), Regolith
  (Mond), Staub (Mars), Granulation (Sonne) und Flecken im Ton der Welt (Juwelnebel). Farbtöne dunkler Böden
  werden anteilig verdunkelt; vorher wurden Boden, Rand und Erde sehr dunkler Welten zu reinem Schwarz.
- **Bausteine aus Keilen:** Kegel mit wenigen Ecken (Tannen, Dächer, Spitzen) und stark verjüngte Zylinder
  (Vulkankegel, Schalen) werden in Roblox Fläche für Fläche aus Keilen gebaut statt aus gestuften Zylindern
  („Torte“). Büsche, Laubbaumkronen, Moospolster, Blumen (fünf Blütenblätter und Blatt), Farne und Kristalle
  ebenso. Gestreute Deko wird nicht mehr mit der Inselfläche vervielfacht, wenn die Anzahl fest gewählt ist.

**Deko je Welt (nach Vorbildern aus 4K-Fotos von Wikimedia Commons):**

| Welt | Deko |
| --- | --- |
| Spawn | Brunnen mit sichtbarem Wasser, oberer Schale, Wasservorhang und Fontäne (Partikel mit Schwerkraft), Blumengruppen |
| Normal | Dorfplatz und Trampelpfade aus Erde, Ackerboden, Laubbäume, Buschgruppen, Steingruppen, Blumen am Haus |
| Wald | Nadelstreu- und Moosflecken, Farne, Moospolster, umgestürzte Stämme mit Moos, junge Tannen |
| Stadt | Stadtpark mit Brunnen, Bäumen, Bänken und Blumen; Uferpromenade mit Geländer, Bäumen in Kübeln, Laternen |
| Eis | dunkle Tannen mit Schneehauben, Felsen mit Schneekappe, Schneewehen; Gletscher aus Eistürmen in der Ferne |
| Lava | Asche- und Krustenflecken, Geröllfelder, verzweigte Glutrisse, Schlackenkegel, Sträucher; Vulkan in 3D |
| Höhle | Felsbogen aus Blöcken, Sinterstufen, Wasserlachen, Geröll, nasser Boden |
| Candy | Gummibären, Gummidrops, Marshmallow-Türme, Lakritzschnecken, Zuckergussflecken; Lolli-Spiralen als Ringe |
| Mond | große Krater mit Wall, Findlinge, Regolith-Flecken, Reifenspuren |
| Neptun | Tiefeneis, Reif und Schotter, sturmgeschliffene Eisrippen, leuchtende Eisblöcke |
| Mars | Staubflecken, Steinfelder, Sandrippeln, Reifenspuren |
| Saturn | Sandsteinwüste: Felsbogen, geschichtete Tafelfelsen, Slickrock, Sandrippeln, Wüstensträucher |
| Alien | Leuchtmoos, umgestürzte Stämme mit Leuchtpilzen, Rankenbäume mit leuchtenden Fäden |
| Sonne | Granulation, Sonnenflecken, leuchtende Plasmaadern, Spikulen |
| Korallenriff | Riffstöcke mit Tisch-, Hirn-, Geweih- und Fächerkorallen, Sandflecken |
| Muschelland | Sandrippeln, Felsgruppen mit Seepocken, Sandflecken |
| Atlantis | Mauerreste aus Quadern mit Algen, herabgestürzte Blöcke, Pflasterflächen |
| Tiefseegraben | Röhrenwürmer an den Schloten, Bakterienmatten, Kissenlava |
| Wolkenburg | gepflasterter Burgplatz, Pflasterwege, Beete mit Hecken und Blumen, Fahnen |
| Engelsgarten | Kieswege, Brunnenrondell, grüne Hecken, Lavendel, Blumenbeete, kantige goldene Kronen |
| Götterthron | Säulenhof mit Gebälk, umgestürzte Säulentrommeln, Marmorplatz; Säulen mit Kanneluren und Kapitell |
| Juwelnebel | Drusen (Kristallfächer auf dunklem Muttergestein), Bodenflecken, je Welt Sandrippeln, Farne, Glutrisse, Kiesufer |
- Vorschau: Die Engine zeigt das `Sky` mit den Bildern; Keile (WedgePart) werden jetzt von außen gezeichnet (vorher
  sah man nur ihre Innenseite, z. B. bei den Bergen der Fernkulisse). Teile ohne Schatten (Himmel, Kulisse) bekommen
  auch keine Schatten mehr ab.

**Modelle aus kostenlosen Grafikpaketen (CC0):** Alle Welten und der Spawn sind mit Modellen der KayKit-Pakete
von Kay Lousberg gebaut (Medieval Hexagon, City Builder, Dungeon, Halloween, Space Base; CC0, auch für Roblox
frei).

| Welt | Modelle |
| --- | --- |
| Normal | Startdorf: Windmühle, Häuser um einen Brunnen, Feld, Steinbrücke, Bäume, Felsen |
| Wald | Nadelwald, Sägemühle mit Holzlager, Zeltlager (Riesenbaum bleibt) |
| Stadt | Straßenkreuz aus Straßenplatten, Häuserzeilen, Autos, Laternen, Ampeln, Hydranten, Bänke, Wasserturm |
| Eis | verschneite Tannen und Felsen (@eis), Wachturm, Zeltlager mit Laterne; Iglu, See, Kristalle bleiben |
| Lava | Schmiede mit Fackeln und Fässern, Ruine mit Schatztruhe, tote und verkohlte Bäume, Basaltfelsen (@lava) |
| Höhle | Mine mit Lager, Säulenhalle mit Schatztruhe und Kerzen, violette Felsen (@hoehle), Fackeln, Laternen |
| Candy | Lebkuchendorf mit Windmühle und Brunnen, Pastellbäume und -felsen (@candy); Süßigkeiten bleiben |
| Mond | Mondbasis aus Modulen und Röhren, Landeplatz mit Landefähre, Solarpaneele, Fracht, Rover, graue Felsen und Abbaukrater (@mond) |
| Neptun | Forschungsstation mit Kuppelmodul, Windräder im Sturm, Stützmasten, eisblaue Felsen und Klippen (@neptun) |
| Mars | Bohrturm über einer Abbaugrube mit Lastwagen, Station, Landefähre, Solardächer, orange Felsen und Tafelberge |
| Saturn | Handelsposten: drei Frachtlager um einen Landeplatz, goldene Felsen und Klippen (@saturn) |
| Alien | Forschungslager der Menschen, Landefähre, violette Felsen und Klippen (@alien) |
| Sonne | Sonnenkraftwerk aus Solarpaneel-Reihen mit Masten, glühende Felsen (@sonne) |
| Korallenriff | Schatzplatz mit Truhe, Fässern und Kisten, Seetangfelder, Felsen in Meeresfarben (@meer) |
| Muschelland | Felsentor mit Laternen und Truhe, Seetangfelder, Meeresfelsen |
| Atlantis | Ruinenfeld aus Säulen und Trümmern, Gittertor, Schrein mit Laternen und Truhe, Seetang |
| Tiefseegraben (neu) | Anglerfisch mit Leuchtköder, Schlote mit Glut (Black Smoker), Felsen mit Leuchtadern, Leuchtquallen, Truhe (`welten/js/planet4.js`) |
| Wolkenburg (neu) | Marmorburg mit vier Ecktürmen und Wehrgang, goldene Brücken zu Wolkeninseln mit Pavillon, Wolkenbäusche, Brunnen, Laternen |
| Engelsgarten (neu) | Lichtbaum mit Heiligenschein, weiße Bäume mit Goldlaub, Lichtbrunnen, Treppen ins Nichts |
| Götterthron (neu) | Stufengipfel mit goldenem Thron, Sonnenscheibe und Feuerschalen, Ring aus Goldsäulen, Schatztruhen |
| Spawn | Münzstadt bleibt; Bäume und Felsen vor der Stadtmauer, Fässer, Kisten und Säcke zwischen den Läden; Platz und Straßen bleiben frei (`after`) |

Farbvarianten: `tools/modelle/atlanten.py` färbt den Farbatlas des Medieval-Pakets um (Schnee, Asche und Glut,
Höhlenviolett, Zuckerguss und Schokolade) und beim Space-Paket die Felsen je Planet (grau, eisblau, golden,
violett, glühend) und für den Meeresgrund (`@meer`). Die Modelle liegen dann ein zweites Mal als `name@variante` in der
Bibliothek. Bei Eis, Lava, Höhle und Candy bleibt das Typische der Welt stehen (`keepBase`), die Modelle kommen
dazu und werden zuerst gesetzt.

- `tools/modelle/build.mjs` holt die Pakete (git) und legt die Auswahl (`auswahl.json`) in **eine** Datei
  `assets/modelle/bibliothek.glb` (291 Modelle, 6,5 MB) und schreibt `welten/js/modelCatalog.js`
  mit Größe und Mitte jedes Modells. Neu bauen: `cd tools/modelle && npm install && npm run build`.
- `welten/js/modelWorlds.js` baut die Welten: Normal ist ein Startdorf (Windmühle, fünf Häuser um einen
  Brunnen, Kisten und Fässer, Weizenfeld mit Zaun, Steinbrücke und Wasserpflanzen am Bach, Bäume, Felsen),
  Wald ein Nadelwald mit Sägemühle und Holzlager, Zeltlager und Baumgruppen. In der Ferne schweben
  Nachbarinseln mit Berg und Baumgruppen.
- Ein Modell ist im Export ein unsichtbares Teil **`ModellPlatz`** (Ordner `Modelle`) in Lage und Größe des
  Modells, mit `StringValue` „Modell“ (Name) und `BoolValue` „Fest“ (kollidiert, z. B. Häuser und Bäume).
- In Roblox: `bibliothek.glb` (liegt im Welten-ZIP) einmal mit **Import 3D** einfügen, das Model in
  `CoinmasterModelle` umbenennen und nach ServerStorage legen. Das Skript `ServerScriptService >
  CoinmasterModelle` (vom Installer) setzt beim Spielstart an jeden Platz eine Kopie, auf die Größe des Platzes
  gestreckt. Fest in Studio einsetzen: in der Befehlsleiste
  `require(game.ServerScriptService.CoinmasterModelle.Einsetzen)()`.
- Die Vorschau (`js/rbx/models.js`) lädt dieselbe `bibliothek.glb` und setzt die Modelle genauso in die Plätze.

**Jede Insel eine eigene Welt:** Eine Himmelskuppel (Kugel mit 640 Studs Radius, in Roblox ein
SpecialMesh mit negativer Skalierung, darum von innen sichtbar) in der Himmelsfarbe, ein weicher Ring in
Horizontfarbe und eine dichtere Atmosphäre verdecken die Nachbarinseln (1500 Studs entfernt). Unter der
Insel liegt ein Wolkenmeer (Planet 1 und Spawn, nachts dunkel), im Weltraum ein durchscheinendes
Nebelmeer, in der Tiefsee Sanddünen und darüber eine Wasseroberfläche. Kuppel und Meer ignorieren Klicks
(`CanQuery` aus). Die Kamera der Weltkarte bleibt innerhalb der Kuppel.

**Planet 1 (`welten/js/planet1.js`):** Jede Welt hat ein Wahrzeichen, eine Kulisse in der Ferne, Wege mit
Münz-Lichtungen, mehr Bodendetails, eigene Partikel und Plätze für Klänge.

| Welt | Wahrzeichen | Kulisse (Ordner „Himmel“) | Leben und Himmel |
| --- | --- | --- | --- |
| Normal | Windmühle (Flügel drehen sich) | grüne Hügel, Berge mit Schneekappe | Schmetterlinge, Vögel |
| Wald | Riesenbaum mit Baumhaus und Laternen | Tannenberge | fallende Blätter, Vögel |
| Stadt | Wolkenkratzer mit Leuchtbändern und Antenne | Skyline mit Warnlichtern | Vögel, schwebende Lichter |
| Eis | Eispalast mit vier Türmen | Schneegipfel, Polarlicht-Bänder | Polarlicht-Schimmer |
| Lava | Lavatempel mit Feuerschale | Vulkane mit glühenden Kratern | Asche, Rauchfahne |
| Höhle | Riesenkristall | Felssäulen, Tropfsteine, Leuchtsteine | Leuchtfalter |
| Candy | Zuckerschloss mit Lolli-Türmen | Eisberge (Waffel und Kugeln) | Zuckerfunkeln |

Drei geschwungene Wege führen von der Mitte zum Rand (Steinplatten, Holzplanken, Eis, Lavafliesen mit
Glutfugen, Höhlensteine mit Leuchtpilzen, Schokolade mit Zuckerrand). An jedem Weg liegen zwei Lichtungen
mit Steinkreis; dort kommen die ersten Münzplätze (`CoinSpawn`) hin. Die Kulisse steht 350–550 Studs
entfernt innerhalb der Kuppel und ragt aus dem Wolkenmeer.

**Planet 2 (`welten/js/planet2.js`):** dasselbe Muster im All.

| Welt | Wahrzeichen | Kulisse (Ordner „Himmel“) | Leben und Himmel |
| --- | --- | --- | --- |
| Mond | Rakete auf der Startrampe | Kraterränder, schwebende Brocken | Sternschnuppen, Mondstaub |
| Neptun | Eisturm mit drei kreisenden Ringen | Eisspitzen mit Leuchtkristallen | Sturmböen, Sternschnuppen |
| Mars | Radarschüssel mit Solarfeld | Tafelberge in Schichten | Staubteufel, Sternschnuppen |
| Saturn | Sternwarte mit Teleskop | Asteroidengürtel rund um die Insel | Goldstaub, Sternschnuppen |
| Alien | Alien-Tor mit Ring und schwebender Kugel | Riesenpilze mit Leuchthüten, zwei UFOs | Leuchtsporen, Sternschnuppen |
| Sonne | Sonnentempel mit schwebender Sonnenscheibe | Sonnenbögen aus dem Glutmeer | Funkenflug |

Wege: Mondgestein, Eisglas, Metallplatten mit Glutfugen, Sandstein, Alien-Fliesen und Basalt mit
Leuchtfugen. Die Himmelskörper (Erde, Neptun, Saturn, Sonne …) zieht der Export gemeinsam in die
Himmelskuppel und verkleinert sie im selben Maß, so sehen sie gleich groß aus und bleiben sichtbar.

**Planet 3 (`welten/js/planet3.js`):** unter Wasser. Zu den großen Wahrzeichen (Wrack, Korallenbogen,
Muschelhaus, Perlenbrunnen, Palast) kommt je eines dazu. Weil der Nebel unter Wasser dichter ist, steht die
Kulisse näher (220–340 Studs).

| Welt | neues Wahrzeichen | Kulisse (Ordner „Himmel“) | Leben |
| --- | --- | --- | --- |
| Korallenriff | Korallenturm mit Leuchtspitzen | bunte Korallentürme, Seetang | Luftblasen, Plankton |
| Muschelland | Riesen-Perlmuschel, öffnet sich langsam | aufgestellte Riesenmuscheln, Felsbögen, Seetang | Luftblasen, Perlenglitzern |
| Atlantis | Dreizack-Denkmal | versunkene Säulen (teils umgestürzt), Runensteine, Seetang | Luftblasen, Quallen |

Wege: Sandsteine, Muschelsteine mit Perlenrand, Marmorfliesen mit Leuchtfugen (in Atlantis um den Palast
herum). Klänge: Unterwasser-Rauschen und Blubbern, Wellen und Walgesang, Harfe oder Chor und ferne Glocken.

**Klänge:** Jede Welt hat im Ordner `Klaenge` eine unsichtbare `Klangquelle` über der Inselmitte mit einem
`Sound` je Platz (`Looped`, `Playing`, `RollOffMaxDistance` 700 Studs, also nur nahe der Insel hörbar).
Die `SoundId` ist noch leer: in Roblox Studio eine Sound-ID aus der Toolbox eintragen, der `StringValue`
„Vorschlag“ unter jedem Sound sagt, was passt (z. B. Normal: Vogelgezwitscher, Bach, Wind; Höhle: tropfendes
Wasser mit Hall, Kristallklingen; Candy: Spieluhr-Musik; Mond: Weltraum-Summen und Funkpiepen; Alien: Zirpen und UFO-Brummen). Die Vorschau spielt keine Klänge.

**Simulator-Stil (alle Inseln und der Spawn, `roblox/js/worldParts.js`):** Der Boden hat eine Grasdecke
über einer Erdschicht (an Hängen sieht man die Schichten), das Gras liegt in Flecken aus drei Tönen statt
im Schachbrett. Rand und Unterseite modelliert die Inselhülle (siehe „Umgebung je Welt“). Wasserfälle stürzen über den Rand (Wasser in Normal und Wald,
Eis, leuchtende Lava in Lava und Sonne, Sirup in Candy, leuchtend in Höhle und Alien) und zerstäuben mit
Gischt-Partikeln. Inseln mit Tageshimmel haben Wolken. Alle Farben sind kräftiger, und in Roblox lässt
ein `BloomEffect` Neon und Lava weich nachleuchten (die Vorschau zeigt kein Bloom). Am Spawn leuchtet ein
Goldrand um den Platz, zehn goldene Münzen schweben um den Brunnen, dazu Blumenbeete.

**Spawn (Münzstadt, `welten/js/spawnTown.js`):** Hier starten neue Spieler. Die Spawn-Insel ist größer als die
anderen Welten (Radius 32 statt 16, also 512 statt 256 Studs breit, viermal so viel Fläche), damit viele Spieler Platz haben. Läden und Spielbereiche sind teils zusammengelegt (Markthalle, Belohnungs-Haus); 18 Bereiche.
Die Maße unten gelten für Radius 24; bei größerer Insel rücken Platz, Läden, Ringstraße und äußerer Ring mit
`S = R / 24` nach außen, die Gebäude behalten ihre Größe (mehr Freiraum dazwischen).
Die Inseltiefe und das Wolkenmeer darunter sind gleich wie bei den anderen Inseln. Aufbau von innen nach außen:
- **Marktplatz** (Radius 8,5) als freie Fläche: Springbrunnen mit Fontänen und Münzstatue, **vier Spawn-Pads** rund um den Brunnen (neue Spieler verteilen sich), acht Doppelbänke am Rand. Auf dem Platz steht sonst nichts.
- **Vier Boulevards** (3 Einheiten breit) mit Laternen und Lichterketten zu den drei Portal-Hallen und zum Obby-Turm
- **Läden-Ring** mit breiten Gassen: Eier-Laden, Boost-Labor, Robux-Palast (goldene Kuppel), Haustier-Hof, Verkaufs-Kontor (etwas größer, mit Schaufenstern, Leuchtschrift, Theke, Regalen und Verkäufer), Münzindex-Rotunde und drei Ranglisten
- **Ringstraße** (1,6 Einheiten breit) um die Innenstadt
- **Äußerer Ring:** Portal-Hallen (Heimat-Tor für Planet 1, Raketenstartplatz für Planet 2, Tiefsee-Strudel und Himmelsleiter für Planet 3 und 4), Obby-Turm, Ei-Schlüpfplatz mit allen 11 Eiern, tägliche Belohnung, Gruppen-Belohnung, Glücksrad, VIP-Lounge, Code-Terminal, Quest-Brett und ein Pavillon mit Bänken
- **Stadtmauer** ringsum mit acht Türmen und Fahnen, davor ein Gürtel aus Bäumen und Felsen
- **Leben:** Spaziergänger mit Haustieren am Platzrand und auf der Ringstraße, Münzregen, Feuerwerk, ein Tag-Nacht-Wechsel (90 Sekunden), bei dem nachts die Laternen heller leuchten

In der Weltkarte lassen sich alle Bereiche anklicken. In der Spiel-Oberfläche kann man sie im 3D-Hintergrund
antippen, und die Spawn-Leiste öffnet **Belohnungen** (sieben Tage Serie, Glücksrad einmal am Tag, Gruppe),
**Ranglisten** (Moneten, Münzen, Wiedergeburten, Level, mit deinem Platz) und **Codes** (`spiel/js/rewards.js`;
Vorschau-Codes: COINMASTER, SPAWN, GLUECK, RELEASE, DANKE). Im Roblox-Export ist `00-Spawn.rbxmx` dabei,
mit `SpawnLocation`, Teilen `Portal_<WeltId>` und Schildern mit SurfaceGui-Text.

`welten/` zeigt die Weltkarte (Design aus Claude Design „Weltkarte“): Spawn und vier Planeten mit zwanzig Welten, jede als drehbare 3D-Insel mit
eigener Landschaft, Himmel und Partikeln (Pollen, Glühwürmchen, Schnee, Glut, Streusel, Sterne,
Sturm, Blasen …).

| Planet | Welten | Weg dorthin |
|---|---|---|
| Planet 1 · Heimatplanet | Normal, Wald, Stadt, Eis, Lava, Höhle, Candy | Startplanet |
| Planet 2 · Weltraum | Mond, Neptun, Mars, Saturn, Alien, Sonne | Rakete: Candy + 1 Wiedergeburt |
| Planet 3 · Tiefsee | Korallenriff, Muschelland, Atlantis, Tiefseegraben (neu) | Tiefsee-Portal: Sonne + 3 Wiedergeburten |
| Planet 4 · Himmelreich (neu) | Wolkenburg, Engelsgarten, Götterthron | Himmelsleiter: Tiefseegraben + 6 Wiedergeburten |

- In jeder Welt findet man **alle Münzen**. Spätere Welten erhöhen die Chance auf seltene Stufen
  (`luck`) und den Münzwert (`value`).
- Welten kauft man pro Planet der Reihe nach mit **Moneten**.
- **Wiedergeburt:** kostet Moneten (1 Mio., danach jeweils ×4, ab der 8. nur noch +5 %), setzt die Moneten auf 0 und macht
  jede Münze dauerhaft 50 % mehr wert. Welten, Münzen, Level und Skills bleiben.
- **Planet 3 (Tiefsee)** hat Lichtmuster auf dem Meeresboden, Quallen, Schildkröten, einen Mantarochen,
  Anemonen mit Clownfischen, Kelp und Seeigel. Wahrzeichen: Schiffswrack und Korallenbogen
  (Korallenriff), Muschelhaus, Perlenbrunnen, Krabben und Seepferdchen (Muschelland), Palast mit
  Kristallkuppel, vier Türmen, Runenkreis und Säulenallee (Atlantis).
- Jede Insel hat eine Teleport-Plattform (Ankunftsort) und Details wie Brücke, Häuschen, Brunnen,
  Lore auf Schienen, Cupcakes, Geysire, Schatztruhe, Sandburg oder Statuen.
- **Roblox-Vorschau:** Die 3D-Ansicht zeigt die Insel so, wie sie nach dem Import in Roblox aussieht:
  dieselben Teile wie die `.rbxmx`-Datei, Roblox-Licht und -Himmel und das Wetter aus dem Modul
  `WeatherFx` (`welten/js/robloxWorld.js`). Die Insel selbst steht still; bewegt ist die Umgebung (`WorldFx`).
- **Licht je Welt:** Jede Welt bringt im Ordner `Licht` eine Atmosphere (Himmelsfarben) und
  Lighting-Werte mit (`worldLighting` in `roblox/js/worldParts.js`). Das Skript
  `CoinmasterWorldLighting` setzt sie im Spiel für die Welt, in der man ist; die Vorschau nutzt dieselben Werte.
- **Umgebung je Welt (`WorldFx`, `roblox/js/worldFxLuau.js`):** rund um jede Insel baut das Luau-Modul
  `WorldFx` eine eigene Umgebung aus Parts, ruhig animiert. Das LocalScript `CoinmasterWorldFx` baut sie im
  Spiel für die Welt, in der die Kamera ist; die Vorschau führt dasselbe Modul aus.
  - *Himmel & Licht:* Sonne mit Schein, Mond, funkelnde Sterne, wogendes Polarlicht (Eis, Neptun),
    Nebelschleier und Kometen im All, Lichtstrahlen von der Wasseroberfläche, eine sanfte Farbstimmung
    (ColorCorrection) je Welt. Der Nebel reicht weiter als vorher, damit die Ferne zu sehen ist.
  - *Fernkulisse* nach dem Kulissen-Konzept aus Claude Design: drei Tiefen statt eines Rings – **Nah**
    380–460 Studs (niedrig, satt), **Mitte** 480–560, **Fern** 600–630 (stark in die Horizontfarbe getönt) –,
    in drei bis vier Gruppen mit Tälern dazwischen, dazu ein flaches **Horizontband** in Horizontfarbe knapp über
    dem Meer. Berge, Kämme, Eisspitzen, Vulkane (mit offenem Krater) und Stalagmiten sind aus Dreiecken gebaut
    (je zwei Keile): Fußring, zwei verdrehte Ringe und Spitze, Flächen abwechselnd hell und dunkel, Schnee über
    einer zackigen Grenze; gebaut wird nur die Seite zur Insel. Gegenüber der Startkamera steht je Welt ein
    riesiges **Wahrzeichen** mit einer ruhigen Bewegung:
    Münzberg mit Münzfall (Spawn), Wasserfallberg (Normal), Weltenbaum (Wald), Fernsehturm mit drehendem Licht
    (Stadt), Gletscherwand (Eis), Vulkan mit Ausbruch alle 40 s (Lava), Riesenkristall in der Decke (Höhle),
    Tortenberg (Candy), die Erde (Mond), Sturmauge mit Blitzen (Neptun), Olympus Mons (Mars), Saturn mit
    drehendem Ring, Mutterschiff (Alien), Protuberanz (Sonne), Riffwand mit Höhle (Korallenriff), sich öffnende
    Riesenmuschel (Muschelland), Tempelberg mit Goldkuppel (Atlantis), Anglerfisch mit Leuchtköder
    (Tiefseegraben), Burg auf einer Wolkensäule (Wolkenburg), Lichtbaum (Engelsgarten) und der Thron auf dem
    höchsten Gipfel (Götterthron). Die Texte je Welt stehen in `KULISSE` (`welten/js/worlds.js`) und in der
    Weltkarte unter „Fernkulisse“.
  - *Atmosphäre-Partikel:* Lichtstaub, fallende Blätter, Schneeflocken, Asche, Leuchtsporen, Sternenstaub,
    Staubwind, Funken, Meeresschnee.
  - *Leben:* kreisende Vogelschwärme, Fledermäuse, Schmetterlinge, Heißluftballons, ein Luftschiff,
    Satelliten, schwebende Inselchen, Himmelsquallen, Fischschwärme, Quallen und ein Wal.
- **Größenvergleich** (Knopf in der 3D-Ansicht): stellt eine normal große Roblox-Figur (gut
  5 Studs, klassische Block-Proportionen) neben die Teleport-Plattform und fährt die Kamera hin.
  Eine Insel ist rund 256 Studs breit, also etwa 64 Figuren nebeneinander
  (`welten/js/character.js`).
- `welten/js/worlds.js` – Daten (Preise, Boni, Portale, Wiedergeburt), `js/worldFactory.js` –
  entwirft die Inseln (daraus macht `roblox/js/worldParts.js` die Roblox-Teile), `js/robloxWorld.js` –
  Roblox-Vorschau, `js/thumbs.js` – Vorschaubilder.

In der Spiel-Oberfläche gibt es dazu das Fenster **Welten** (Taste W) zum Kaufen, Teleportieren,
Öffnen von Portalen und für die Wiedergeburt. Die aktuelle Welt läuft dort als 3D-Hintergrund.
Der Knopf „+ Test-Moneten“ gibt es nur in der Vorschau, damit man spätere Welten ausprobieren kann.

## Wetter

`wetter/` zeigt alle Wetter: was gerade herrscht, jedes Wetter in 3D auf einer wählbaren Welt, eine Münze
mit der passenden Mutation, eine Vorhersage und eine Übersicht.

**Zeitplan:** Meist ist es klar. Die Zeit ist in Blöcke von 15 Minuten geteilt; pro Block wird gewürfelt, ob er
klar bleibt (50 %) oder ein Wetter kommt. Das Wetter hält je nach Art 2 bis 6 Minuten an einer gewürfelten Stelle
im Block. So ist es etwa 85 % der Zeit klar, oft eine Stunde und länger. Alles ergibt sich aus der Uhrzeit (für
alle Spieler gleich), mit derselben Ganzzahl-Rechnung in JS (`weatherAt`, `nextWeather` in
`muenzen/js/mutations.js`) und Luau (`Gacha.WeatherAt`, `Gacha.NextWeather`, `Gacha.Forecast`).

| Wetter | Seltenheit | Anteil | Dauer | Mutation | Chance | Wert |
|---|---|---|---|---|---|---|
| Klar | – | 85 % | – | – | – | – |
| Regen | Gewöhnlich | 6,4 % | 6 min | Nass | 25 % | ×1,1 |
| Gewitter | Ungewöhnlich | 2,9 % | 5 min | Elektrisch | 10 % | ×1,75 |
| Erdbeben | Ungewöhnlich | 1,2 % | 3 min | Gestein | 18 % | ×1,25 |
| Schneesturm | Ungewöhnlich | 2,3 % | 5 min | Gefroren | 20 % | ×1,3 |
| Disconacht | Selten | 1,1 % | 4 min | Disco | 12 % | ×1,5 |
| Blutmond | Selten | 0,86 % | 4 min | Dämonisch | 8 % | ×2 |
| Neonsturm | Episch | 0,32 % | 3 min | Augenkrebs | 5 % | ×2,5 |
| Goldregen | Episch | 0,22 % | 3 min | Golden | 4 % | ×4 |
| Datensturm | Legendär | 0,11 % | 3 min | Hacked | 3 % | ×3 |
| Sternschnuppen | Mythisch | 0,04 % | 2 min | Kosmisch | 2 % | ×5 |

- **Seltenheiten:** Gewöhnlich, Ungewöhnlich, Selten, Episch, Legendär, Mythisch. Je seltener, desto stärker
  die Effekte (`intensity`: Regen 35 % … Sternschnuppen 120 %) und desto größer die Ansage: farbiges
  Seltenheits-Schild, ab Episch ein Blitz über den ganzen Bildschirm, ab Legendär ein pulsierender Rahmen.
- **Vorwarnung:** Eine Minute vorher kündigt sich das Wetter an („⚠ Gewitter zieht auf · 0:42“) als Leiste oben
  und in der Wetter-Anzeige. Der Server setzt dafür `WeatherNext` und `WeatherNextAt` an ReplicatedStorage.
- **Sanfte Übergänge:** `WeatherFx` blendet Licht, Nebel, Wolkendecke und Partikel über 8 Sekunden ein, das
  alte Wetter klingt über 6 Sekunden aus.
- **Effekte:** Regen mit Schlieren, Spritzern am Boden und Dunst; Gewitter mit verästelten Blitzen und
  Lichtblitz; Erdbeben in Wellen mit fallenden Brocken und Staubwolken; Schneesturm mit großen und kleinen
  Flocken in Böen; Disconacht mit Konfetti und schwenkenden Lichtkegeln; Blutmond mit riesigem rotem Mond,
  Glut und Bodennebel; Neonsturm mit Neonschlieren; Goldregen mit taumelnden Goldmünzen und Glitzern;
  Datensturm mit Code-Regen und Störflackern; Sternschnuppen mit langen Schweifen, Sternenhimmel und Polarlicht.
- **3D-Wetter:** Die Weltkarte (Auswahl „Wetter“), die Wetter-Seite und der Spiel-Hintergrund führen
  das Roblox-Modul `WeatherFx` aus, genau wie im Spiel.
- **Spiel:** Ansage beim Wetterwechsel, Fenster „Wetter“ (Taste V oder Wetter-Anzeige antippen) mit
  Vorhersage und allen Wettern (Seltenheit, Anteil, Dauer).
- **Roblox:** Modul `WeatherFx` und zwei Skripte, die der Installer anlegt: `CoinmasterWeather` (Server) und
  `CoinmasterWeatherClient` (Effekte, Vorwarnung, Ansage).

## Auras

`auren/` ist der Aura-Shop: 100 Auras an einer Roblox-Figur in 3D, mit Filtern nach Thema, Seltenheit und
Sammlung (erste 50, neue 50) und einer drehbaren Detailansicht (`auren/js/auras.js` für die Daten,
`auren/js/main.js` für Galerie und 3D-Vorschau mit three.js). Die Vorschau zeigt die Auras mit allen
Verbesserungen; in Roblox baut `AuraFx` sie aus demselben `look`, aber ohne die Zusatzeffekte (siehe unten).

- **Themen:** Elemente, Münzen & Schätze, Weltraum & Magie, Lustig & Glitch, Natur & Tiere, Schatten & Spuk,
  Technik & Zukunft.
- **Seltenheit, Preis und Boosts:** Gewöhnlich (ab 1.500 Moneten, ein Boost) bis Göttlich (bis 3 Mrd. Moneten,
  drei Boosts bis +50 %). Preise steigen mit der Seltenheit um ×1,5 bis ×3, Boosts um ×1 bis ×2 (`priceMult`,
  `boostMult` in `RARITIES`). Ab Episch gibt es einen Zusatz-Boost je Thema, ab Mythisch zwei. Boostarten:
  Glück, Münzwert, Erfahrung, Tempo, Ei-Glück, Edelstein-Chance.
- **Verbesserungen (Vorschau):** drei Pfade mit je fünf Stufen: Stärke (+20 % Boosts je Stufe), Glanz (mehr
  Teilchen, Stufe 5 goldener Umriss) und eine Fähigkeit je Thema (`PERK`, z. B. Münzmagnet, Brutnest,
  Auto-Sammler). Kosten richten sich nach dem Preis. Im Spiel sind sie noch nicht eingebaut.
- **Zusatzeffekte (nur Vorschau):** jede Aura hat drei (`sig`), z. B. Komet mit Schweif, Lichtband über dem
  Kopf, leuchtende Augen, Rauch, Wellenringe; ab Legendär kommen Teile nach Seltenheit dazu (`extras`:
  Heiligenschein, Lichtsäule, Flügel, Krone). Die Optik ist nach Seltenheit gestaffelt (mehr Teilchen, mehr
  Leuchtkraft, größere Begleiter).
- **Abfrage und Feinschliff:** in jeder Detailansicht Bewertung, Wünsche, Notiz, eigener Preis und Regler für
  Teilchenmenge, Leuchtkraft, Größe, Tempo und Farbton sowie Effekte zum An- und Abschalten. Gespeichert im
  Browser; „Preise exportieren“ gibt die Preise als JSON aus.
- **Grundpaket je Seltenheit** (addiert sich nach oben, so erkennt man die Stufe sofort): Gewöhnlich
  Bodenleuchten und Licht · Selten leuchtender Umriss · Episch Pulswellen und Glimmer · Legendär
  Lichtstrahlen und Funkelsterne · Mythisch zwei Energieringe mit Lichtläufern · Göttlich Strahlenkranz,
  Schockwelle und Leuchtkörper.
- **Effekte:** aufsteigende und fallende Teilchen, Wirbel, Feuerwerk, kreisende Dinge (Münzen, Edelsteine,
  Planeten, Katzen …), Bodenkreise mit Runen, Heiligenschein, Krone, Flügel, Lichtsäule, Hülle,
  Lichtbänder, Blitze und Glitch-Flackern. Was eine Aura zeigt, steht in ihrem `look`; gebaut wird sie von
  `AuraFx` in `roblox/js/auraLuau.js`.
- **Spiel:** Shop-Reiter „Auras“ mit 3D-Vorschau. Kaufen legt die Aura gleich an; man trägt immer eine.
  Glück, Münzwert und Erfahrung wirken schon beim simulierten Fund (alle Boosts einer Art zusammen), Tempo
  erst im Roblox-Spiel; Ei-Glück und Edelstein-Chance sind noch ohne Wirkung.
- **Roblox:** Module `AuraData` (mit `Boosts` je Aura; `AuraData.Bonus` zählt alle Boosts einer Art
  zusammen) und `AuraFx`. Neue Begleiter (Schmetterling, Fledermaus, Fisch, Geist, Drohne, Zahnrad,
  Goldbarren, Ente) zeichnet `AuraFx` noch als einfache Kugel. Dazu das Skript `CoinmasterAuras` (Server, prüft Kaufen und
  Anlegen über die RemoteFunction `AuraRemote`, Moneten aus `leaderstats.Moneten`) und `CoinmasterAuraClient`
  (zeichnet die Aura jedes Spielers aus ParticleEmittern, Beams, Trails, Neon-Teilen, Highlight und Licht,
  samt Grundpaket je Seltenheit). Roblox zeigt höchstens 31 Highlights gleichzeitig; im Showcase fehlen
  Umriss und Glitch-Flackern deshalb. Dazu
  `Workspace › CoinmasterAuraShowcase` mit allen 100 Auras an Figuren. Zum Testen in Studio Play drücken
  und im Chat `/aura krone` schreiben. Gekaufte Auras werden noch nicht gespeichert (DataStore fehlt).
  Eigene Teilchenbilder (Münze, Herz, Note …) als Decal-IDs in `AuraData.Textures` eintragen.

## Spiel-Oberfläche

`spiel/` zeigt die UIs des Spiels als bedienbare Vorschau. **Die ganze Oberfläche ist die echte
Roblox-Oberfläche**: HUD, Menü, Hinweise, Wetter-Ansage und alle Fenster (Shop, Inventar, Welten,
Skilltree, Einstellungen, Wetter, Belohnungen, Codes, Ranglisten). Das Modul `GameUI` aus dem Installer
baut sie als ScreenGui, die Seite führt es aus und zeichnet die ScreenGuis über der Welt
(`js/rbx/screen.js`, mit Roblox-Layout: UDim2, AnchorPoint, UIListLayout, UIGridLayout, UIPadding,
UIScale, UIAspectRatioConstraint, ScrollingFrame, TextBox zum Tippen). Die Seite spielt dabei den Server:
Spielstand als Attribute, Aktionen und Daten über Rückrufe.

- **HUD:** Level-Abzeichen, EP-Balken, Skillpunkte, Welt, Moneten, Wetter mit Countdown, aktive Boosts,
  Menü (Welten, Skills, Inventar, Shop, Index, Optionen) und „Münze suchen“, das einen Fund simuliert.
  Funde und Käufe erscheinen als Hinweise (`GameUI.Toast`).
- **In Roblox:** `GameUI.Start()` läuft im LocalScript `CoinmasterUI`. Den Spielstand liest es aus
  Attributen am Spieler (`Moneten` oder `leaderstats.Moneten`, `Level`, `XP`, `XPMax`, `Points`, `WorldName`,
  `Aura`, `OwnedAuras`, `Egg_<id>`, `Boost_<id>`, dazu `Coins`, `Slots`, `World`, `Worlds`, `Portals`,
  `Rebirths`), das Wetter aus `ReplicatedStorage`. Käufe und Aktionen gehen an die RemoteFunctions
  `ShopRemote` (Server-Skript `CoinmasterShop`: Eier, Boosts, Münzen verkaufen, Welten kaufen,
  Teleport, Portale, Wiedergeburt), `PlayerRemote` (Server-Skript `CoinmasterPlayer`: Skills,
  Belohnungen, Codes, Einstellungen, Ranglisten) und `AuraRemote`. Weitere Attribute: `Skills`
  (`"kern:1,beutel:2"`), `DailyDay`, `DailyStreak`, `WheelDay`, `Group`, `Codes` und `Set_<Einstellung>`.
  Die Codes stehen nur im Server-Skript, nicht im Spiel. Die Wettervorhersage rechnet der Client aus
  der Uhrzeit (`Gacha.CurrentWeather`), die Ranglisten zeigen in Roblox die Spieler auf dem Server.
- **Inventar** (Taste I): Münzen sortieren (neu, Wert, selten, Name), nach Stufe filtern, nur Mutationen.
  Gleiche Münzen mit gleicher Mutation liegen als Stapel (×3); man verkauft eine, den ganzen Stapel oder
  alle normalen auf einmal. Eier mit Anzahl. In Roblox hält der Server die Stapel im Spielstand und schickt
  sie über das RemoteEvent `InventoryEvent`: beim Start alles, danach nur geänderte Stapel.
- **Welten** (Taste W): Teleport-Menü je Planet mit Welt-Karten (kaufen, teleportieren), Portal-Banner
  mit Bedingungen und Wiedergeburt (siehe oben). Die Regeln stehen einmal in `WorldData` (`CanBuy`,
  `PortalChecks`, `CanOpenPortal`) und gelten für Server und Oberfläche. Der Teleport setzt in Roblox
  das Attribut `World` und stellt die Figur an den Spawn des Modells `Welt_<Name>`. „+ Test-Moneten“ gibt
  es nur in der Vorschau.
- **Skilltree** (Taste K, Daten in `spiel/js/skills.js`, in Roblox `SkillData`): Kern plus vier Äste
  mit je fünf Skills (Erkundung, Münzen & Glück, Eier & Haustiere, Komfort). Skillpunkte kommen aus
  Leveln (jedes Level 1, jedes fünfte 2). Glück, Wert, Doppelfund, Wettergespür, Goldene Hand,
  Feilscher und Großer Beutel wirken in der Vorschau schon; die Erkundungs-Skills gelten später in den
  Welten. Sichtbar sind nur Skills, deren Vorgänger man gelernt hat. Der Baum besteht aus Frames
  (Linien sind gedrehte Frames); „+“ zoomt um den gewählten Skill.
- **Shop** (Taste B): Eier, Boosts und Auras für Moneten, Robux-Angebote nur angedeutet.
- **Wetter** (Taste V): Vorhersage der nächsten Phasen und alle Wetter mit ihrer Mutation.
- **Belohnungen** (`spiel/js/rewards.js`, in Roblox `RewardData`): tägliches Geschenk mit Serie,
  Glücksrad (aus gedrehten Frames, dreht per TweenService) und Gruppen-Bonus.
- **Codes:** Eingabe im TextBox, Enter oder „Einlösen“.
- **Ranglisten:** Moneten, Münzen, Wiedergeburten, Level, mit deinem Platz (in der Vorschau mit
  Beispiel-Spielern).
- **Einstellungen** (Taste O, `js/settings.js`): gelten für alle Seiten, z. B. Grafikqualität der
  3D-Ansichten und „Animationen überspringen“. In Roblox stehen sie als Attribute `Set_…` am Spieler.

**Design-System** (Modul `UITheme`): alle Farben, Schriften, Textgrößen (Tiny 12 bis Hero 34), Ecken,
Abstände und Bewegungen der Oberfläche an einer Stelle. Bewegungsregeln: `Fast` 0,12 s (Maus drüber),
`Normal` 0,22 s (Fenster, Balken), `Pop` 0,22 s mit Überschwingen (Öffnen, Drücken, Hinweise), `Slow`
0,4 s (Belohnungen), `Exit` 0,16 s (Schließen, schneller als Öffnen). Fenster öffnen und schließen animiert.

**Neu füllen nur wenn nötig:** Jedes Fenster kennt seine Daten (`deps`, z. B. der Shop: Moneten, Eier,
Boosts, Auras). Ändert sich etwas anderes, bleibt es stehen; mehrere Änderungen im selben Bild ergeben einen
Neuaufbau. Countdowns (Wetter, Belohnungen, Boosts im HUD) ändern jede Sekunde nur ihren Text.

**Spielgefühl:** Moneten zählen hoch statt zu springen, ein grünes „+500“ steigt neben dem Moneten-Feld auf
und das Feld wippt; der EP-Balken gleitet (bei einem neuen Level erst voll, dann von vorn). Beim Verkaufen
fliegen Münzen vom Knopf zum Moneten-Feld (`GameUI.FlyCoins`). Funde zeigt `GameUI.Found` je nach Seltenheit:

| Stufe | Seltenheit | Effekt |
| --- | --- | --- |
| 1 | Normal, Selten | Hinweis, „+Moneten“ steigt auf, Münzen fliegen zum Moneten-Feld, der Knopf springt |
| 2 | Sehr selten, Episch | dazu Fundkarte mit Glanz und leichtes Wackeln |
| 3 | Legendär, Mystisch, Engelsgleich | dazu Bildschirm-Blitz, Funken, Strahlenkranz, große Ansage, kräftiges Wackeln |
| 4 | Göttlich, Galaktisch, Unerreichbar | dazu kurze Zeitlupe (Bild wird dunkel, Kamera zoomt) und Münzregen |

Eine Mutation hebt um eine Stufe. „Animationen überspringen“ zeigt nur den Hinweis, „Weniger Partikel“
halbiert Funken, Konfetti und Münzregen.

**Mehr Juice** (alles aus Frames und Tweens, abschaltbar über „Animationen überspringen“):
- *Glanz*: Aktionsknöpfe haben einen Verlauf, einen dunklen Rand und Text mit Kontur (Simulator-Stil); ein
  Lichtstreifen läuft alle paar Sekunden schräg darüber, ebenso über Moneten, Diamantstaub, Level-Abzeichen und
  Fenster-Icon, und beim Drüberfahren über jeden Knopf und Reiter (`shine`, `glossy`).
- *Icons wackeln*, wenn die Maus über einen Knopf fährt; der gewählte Reiter glänzt golden und springt beim Wechsel auf.
- *„Münze suchen“* pulsiert mit seinem Rand und glänzt regelmäßig; im Juwelnebel wird er lila.
- *Fenster* sind oben warm angeleuchtet, haben eine goldene Zierlinie und funkelnde Sterne im Kopf; Karten sind
  oben in ihrer Randfarbe getönt.
- *Knöpfe* drücken sich ein und federn beim Loslassen nach (Elastic), dazu ein kleiner Funkenkranz.
- *Fenster* springen aus der Mitte auf, federn nach und kippen dabei kurz.
- *Käufe* lassen Konfetti regnen und das Moneten-Feld wippen; große Momente (neue Welt, Portal, Wiedergeburt)
  bekommen Blitz, Wackeln, Strahlenkranz und Ansage. Geht ein Kauf nicht, schüttelt das Moneten-Feld den Kopf.
- *Moneten* leuchten beim Gewinn weiß auf, das Feld wippt stärker, je mehr es ist.
- *Level-Aufstieg*: das Abzeichen springt, Goldkonfetti, Strahlen und (im Spiel) die Ansage „LEVEL X!“.
- *Münzrollen* enden mit Wackeln und Konfetti.
- *Bewegung und Kamera* (LocalScript `CoinmasterJuice`, `roblox/js/juiceLuau.js`, nur im Spiel): Staub beim
  Springen und Landen, harte Landungen lassen die Kamera wackeln und stauchen das Sichtfeld, schnelles Laufen
  weitet es, ein Teleport blitzt auf und lässt Funken sprühen.

**Icons:** Alle Icons der Oberfläche liegen auf einem Bild (`roblox/js/iconSheet.js`, 47 Icons in Gold,
1024 × 768). Auf der Roblox-Seite gibt es `Icons.png` zum Herunterladen (Schritt 5); nach dem Hochladen die
Asset-ID in `UITheme.IconSheet` eintragen. `GameUI.Icon(name)` schneidet das Icon mit `ImageRectOffset`
aus; ohne Bild-ID zeigt es das passende Emoji. Die Vorschau zeigt die Icons schon.

**Handy zuerst:** Bei weniger als 900 × 560 Punkten (`Camera.ViewportSize`) ordnet sich die Oberfläche
fürs Handy an: Menü als Leiste unten links, „Münze suchen“ groß unten rechts (Daumen), Fenster fast
vollflächig und etwas kleiner skaliert, schmalere Kopfzeile. Hochkant rückt „Münze suchen“ über das Menü.
Der HUD-ScreenGui nutzt `ScreenInsets = CoreUISafeInsets` (Notch). In der Vorschau zeigt der Knopf
„Handy-Ansicht“ die Spielansicht in iPhone-Größe quer (844 × 390).

**3D-Vorschauen** (`GameUI.ModelView`, ViewportFrame): Die gewählte Münze im Inventar und die Münze auf
der Fundkarte drehen sich als echtes Modell aus `CoinBuilder` (mit Mutation), Eier im Shop und im Inventar
kommen aus `EggBuilder`, die Welt-Karten zeigen eine kleine Insel in den Farben der Welt. Die Kamera rahmt
jedes Modell nach seiner Größe ein; gedreht wird nur, wo es etwas bringt (Handy). Das Münz-Raster bleibt
flach, damit es auch mit vielen Münzen flüssig bleibt. Die Mitte einer Münze zeigt ihr Motiv erst, wenn
die Motive hochgeladen und in `CoinData` eingetragen sind (Schritt 3). Haustiere bekommen ihre Vorschau,
sobald das Spiel geschlüpfte Tiere speichert. In der Vorschau hat jedes ViewportFrame eine eigene kleine
Welt (`js/rbx/screen.js`), die nur neu gezeichnet wird, wenn sich darin etwas bewegt.

Test-Knöpfe nur in der Vorschau: „+ Test-Moneten“, „Test: Wetter“, „Test: nächster Tag“, „Test:
Spielstand neu beginnen“.

Tastenkürzel: W Welten, K Skills, I Inventar, B Shop, V Wetter, O Einstellungen, F Münze suchen,
F2 Admin Panel (nur Admins), Esc schließt.

## Admin Panel

Ein Fenster nur für Admins: Menüknopf **Admin** (Schild, roter Rand) und Taste **F2**. Normale Spieler sehen
weder Knopf noch Fenster. Jede Aktion prüft der Server; das Panel schickt nur Wünsche.

**Wer ist Admin?** Das entscheidet allein das Server-Skript `CoinmasterAdmin` und setzt dann das Attribut
`Admin` am Spieler (wird nicht gespeichert):

- der Besitzer des Spiels (bei Gruppenspielen der Gruppen-Besitzer, Rang 255),
- die UserIds in `ADMIN_IDS` in `spiel/js/admin.js` (danach neu übertragen),
- ohne neuen Import: in Studio unter `ServerStorage` einen Ordner `CoinmasterAdmins` mit IntValues anlegen
  (Value = UserId). Den Ordner lässt der Installer stehen,
- in Studio beim Testen alle (`STUDIO_ADMINS` oben im Skript).

| Reiter | Was geht |
|---|---|
| Wetter & Welt | jedes Wetter für 5, 10, 15 oder 30 Minuten erzwingen (danach geht der Zeitplan weiter), „Zurück zum Zeitplan“; Uhrzeit für alle (Morgen, Mittag, Abend, Nacht oder Licht der Welt); Teleport in jede Welt; alle Welten und Portale für sich freischalten |
| Spieler | alle Spieler auf dem Server mit Spielstand (Level, Moneten, Welt, Welten, Wiedergeburten, Münzen, Funde, Eier, Auras, Online-Zeit); Hinreisen, Kicken und Bannen (1 Stunde, 1 Tag, 7 Tage, für immer) mit Grund; Spielstand zurücksetzen (zweimal tippen) |
| Server-Events | Ansage an alle (höchstens 160 Zeichen, von Roblox gefiltert); Boosts für alle (Glückstrank, Weisheitsrolle, Wetterglocke) für 10, 30 oder 60 Minuten, verlängern oder beenden; Admin Egg an alle verteilen; Protokoll aller Admin-Aktionen auf dem Server |
| Banns | per UserId bannen, auch wer gerade nicht da ist; Liste aller Banns mit Dauer, Grund und Admin; Aufheben |

- **Schutz:** Admins kann man nicht kicken oder bannen, sich selbst auch nicht. Bannen und Zurücksetzen
  brauchen einen zweiten Klick. Mindestens 0,2 s zwischen zwei Aufrufen, alle Werte werden geprüft (nur die
  angebotenen Zeiten, Wetter, Welten und Boosts).
- **Wetter:** `ReplicatedStorage` bekommt `AdminWeather` und `AdminWeatherEnds`. `CoinmasterWeather` prüft jetzt
  jede Sekunde und nimmt das erzwungene Wetter, danach wieder den Zeitplan; die Vorwarnung zeigt, was danach
  kommt. `Gacha.Forecast` setzt es in der Vorhersage an die erste Stelle.
- **Uhrzeit:** `AdminClock` an `ReplicatedStorage`; jeder Client hält `Lighting.ClockTime` darauf, auch gegen
  Weltlicht und Wetter.
- **Boosts für alle:** `ServerBoost_<id>` an `ReplicatedStorage` (Ende als `os.time()`). Im HUD stehen sie mit ★
  und goldenem Rand unter den eigenen Boosts. Wer würfelt, fragt `AdminData.BoostActive(player, "glueck")`:
  das ist wahr bei eigenem Boost oder Server-Boost. In der Vorschau wirken sie schon beim Suchen.
- **Banns:** im DataStore `CoinmasterBans` (ein Schlüssel `Liste`), gelten auf allen Servern: beim Beitreten
  geprüft, jeder Server liest die Liste alle 60 Sekunden neu und wirft Gebannte hinaus. Ohne DataStore (Studio
  ohne API-Zugriff) gelten sie nur auf diesem Server.
- **Zurücksetzen:** `PlayerData.Reset(player)` setzt Moneten, Fortschritt, Münzen und Garten auf Anfang
  (Einstellungen bleiben) und meldet das über `PlayerData.Resetted`.
- **Ansagen:** RemoteEvent `AdminEvent` an alle (`"announce"` oder `"event"`), groß unter der Wetter-Ansage
  (`GameUI.AdminAnnounce`), am Handy oben.
- **Roblox:** Modul `AdminData` (Zeiten, Uhrzeiten, Bann-Dauern, `BoostActive`), das Fenster in GameUI
  (`roblox/js/adminLuau.js`, `GAME_UI_ADMIN`) und das Skript `ServerScriptService > CoinmasterAdmin` mit der
  RemoteFunction `AdminRemote`. Zeiten und Taste stehen in `spiel/js/admin.js`.
- **Vorschau:** In `spiel/` bist du Admin. Die anderen Spieler sind Beispiele, Banns bleiben im Browser.
- **Icon:** neues Icon `shield`. Wer das Icon-Bild schon hochgeladen hat, lädt es neu hoch (sonst bleibt der
  Admin-Knopf ohne Bild).

## Münze suchen in Roblox

„Münze suchen“ (Knopf im HUD, Taste **F**) fragt den Server über `ShopRemote` mit der Aktion `"find"`. Der Server
würfelt den Fund selbst, mit denselben Regeln wie die Vorschau (`findCoin` und `findGem` in `spiel/js/state.js`):
Stufe mit Glück (Skills, Aura, Glückstrank auch als Server-Boost, Welt), Münze nach Gewicht, Mystery- und
Glitch-Münze, Mutationen aus Haupt- und Nebenwetter (auch erzwungenes Wetter vom Admin Panel), Doppelfund, EP,
Federn und Wert (Skills, Aura, Welt, Wiedergeburten, Supernovas). Im Juwelnebel kommen Edelsteine in die Tasche.
Gutgeschrieben wird über `PlayerData.AddCoins` und die EP als `XP` (den Level-Aufstieg rechnet `PlayerData`).

- Höchstens ein Fund alle 0,5 Sekunden, im Spawn keine Münzen, bei vollem Inventar oder voller Tasche keiner.
- Es zählt nur eine Welt, die der Spieler besitzt; das Attribut `World` setzt nur der Server beim Teleport.
- Der Client zeigt nur das Ergebnis (`GameUI.Found`, `GameUI.FoundGem`) und schickt keine zweite Anfrage,
  solange eine läuft.

## Sicherheit der Server-Skripte

Jede RemoteFunction prüft auf dem Server: Spielstand geladen, Aufruf-Limit pro Spieler, Typ und Länge jeder
Eingabe, Preise und Bestände nur aus den Server-Daten. Zahlen vom Client gehen durch `wholeCount` (ganze Zahl ab 1),
damit `NaN`, unendlich oder Text wie `"nan"` keinen Spielstand kaputt machen. `InventoryEvent` beantwortet
„ganzes Inventar“ höchstens alle 2 Sekunden, `QuestRemote` antwortet erst nach dem Laden des Spielstands (sonst
würden die Tagesquests bei 0 starten und gälten sofort als geschafft).

**Tests:** `tools/servertests` übersetzt alle Module und Skripte des Exports als Lua und lässt die Server-Skripte
mit nachgebauten Roblox-Objekten laufen: Funde, Wartezeit, volles Inventar, fremde Welten, Edelsteine, Tagesgeschenk,
Quests, Garten, Auras, Admin-Rechte und hunderte böswillige Eingaben (NaN, unendlich, Tabellen, sehr lange Texte).

```bash
cd tools/servertests && npm install && npm test
```

Die Nachbildung ist Lua 5.3 (fengari), nicht Luau, und ersetzt keinen Test in Roblox Studio.

## Speichern in Roblox

Das Modul `PlayerData` (ServerScriptService > CoinmasterServer, gestartet vom Skript `CoinmasterData`)
lädt und speichert den Spielstand im DataStore `CoinmasterAdventure` (ein Profil pro Spieler):

- **Session-Lock:** Nur ein Server hält ein Profil. Ein zweiter wartet, bis der erste freigibt; ein
  Lock von einem abgestürzten Server gilt nach 15 Minuten als frei.
- **Sicher speichern:** jeder Zugriff mit bis zu drei Wiederholungen, Autosave alle 2 Minuten, beim
  Verlassen und beim Herunterfahren (`BindToClose`).
- **Versionsnummer:** `PlayerData.Migrate` bringt ältere Profile auf den neuesten Stand.
- **Was gespeichert wird:** `leaderstats.Moneten`, die Münz-Stapel und die Attribute (Level, EP, Welten,
  Portale, Wiedergeburten, Supernovas, Edelsteine (`Gem_`, `GemValue_`), Auras, Skills, Belohnungen, Codes, Eier, Boosts, Einstellungen, Münzbaumgarten).
- Level-Aufstieg, Skillpunkte, Inventarplätze und Eier-Rabatt rechnet der Server daraus.

In Studio speichert es nur mit „Enable Studio Access to API Services“ (Game Settings > Security);
ohne läuft das Spiel normal, nur ohne Speichern. Getestet ist die Speicher-Logik mit einem Ersatz-DataStore
(Laden, Lock, zweiter Server, alter Lock, Fehler mit Wiederholung, Migration, Stapel).

## Nach Roblox Studio übertragen

`roblox/` erzeugt aus den Daten der Webseite ein Paket für Roblox Studio. Die Seite ist mit
einem Code gesperrt. Der Code steht nur als SHA-256-Hash in `roblox/js/main.js`. Das hält
Neugierige ab, ist aber kein echter Zugriffsschutz, weil die Seite komplett im Browser läuft.

- **Installer** (`roblox/js/luau.js`): ein Skript für die Befehlsleiste von Studio. Es legt
  `ReplicatedStorage › CoinmasterAdventure` mit 11 ModuleScripts an (CoinData, MutationData,
  EggData, WorldData, Gacha, CoinBuilder, MutationFx, WeatherFx, EggBuilder, AuraData, AuraFx), fertige
  Modelle in `Coins` und `Eggs`, einen Showcase im Workspace mit allen Münzen und Eiern und einen mit allen Auras.
- **Motive als ZIP**: die 50 Prägemotive als PNG zum Hochladen als Decal. Die Asset-IDs
  kommen in `CoinData` bei `DecalId`.

`WorldData` enthält Planeten, Welten (Preis, Glück, Münzwert), Portale und die Wiedergeburt.

- **Welten als Modelle** (`roblox/js/worldParts.js`, `roblox/js/rbxmx.js`): Schritt 4 auf der
  Seite lädt ein ZIP mit allen 16 Inseln als `.rbxmx`-Dateien (in Studio: Rechtsklick auf
  Workspace → *Insert from File…*). Jede Form wird auf Roblox-Grundformen zurückgeführt (Block,
  Zylinder, Kugel per SpecialMesh), der Boden wird zu Säulen aus Gras und Erde entlang der Hügel. Pro Welt ein
  Model mit den Ordnern `Insel`, `Deko`, `Muenzen` (Teile „CoinSpawn“), `Teleport`
  („TeleportPad“), `Himmel`, `Effekte` (PointLights, ParticleEmitter) und `Einstellungen`.
  Maßstab: 1 Einheit = 8 Studs, eine Insel ist rund 256 Studs breit. Dazu der Ordner `Licht` (Atmosphere,
  BloomEffect und Lighting-Werte). Animationen fehlen in Studio noch.

Ändern sich Münzen, Mutationen, Eier oder Welten auf der Webseite, einfach neu exportieren.

## Spawn-Event-Zentrale

`eventzentrale/` zeigt den Spawn 1:1 wie in Roblox (`welten/js/robloxWorld.js`, Wetter aus `WeatherFx`) und darin, was
gerade im Spawn läuft. Alle sehen dasselbe: Die Seite lädt den Stand alle 4 Sekunden aus Supabase. Steuern dürfen nur
Admins; sie melden sich mit ihrem Code aus der Checkliste an (Knopf **Admin-Anmeldung**, danach **Admin-Panel** oder **F2**).

**Für Spieler:** Ansagen als Spiel-Benachrichtigung (Bereich mit Icon, Stil, Admin, Zeit, Knopf „Hinfliegen“, Ton je
Stil), Abfragen mit Laufzeit, Live-Ergebnis und Gewinner, Geschenk-Fenster mit „Abholen“, Event-Shop mit Bestand,
seltene Münze im Spawn (wer sie zuerst anklickt, bekommt sie), Countdown, Feuerwerk, Hinweise auf Wetter und
Server-Boosts. Rucksack und Name liegen nur im Browser (wie in der Spiel-Vorschau).

| Reiter | Was geht |
|---|---|
| Ansagen | Bereich des Spawns mit Vorlagen, Stil (Info, Event, Gold, Warnung), Dauer, Abfrage mit 2 bis 4 Antworten und Laufzeit; laufende Ansagen entfernen, Abfragen früher beenden |
| Server | jedes Wetter aus `muenzen/js/mutations.js` erzwingen (danach Zeitplan), Uhrzeit für alle (aus `spiel/js/admin.js`), Server-Boosts aus `spiel/js/state.js` starten, verlängern, beenden |
| Geschenke & Shop | Items an alle verschenken (Moneten, Boosts, Eier, Auras, Edelsteine, Münzen, eigene Items), Event-Shop einzeln oder ganz auffüllen |
| Spektakel | seltene Münze (echte Münzen ab Legendär) zufällig oder bei einem Bereich verstecken, Countdown, Feuerwerk, alle Events beenden (zweimal tippen) |
| Befehle | Befehlszeile, z. B. `/ansage gold Text`, `/umfrage Frage \| A \| B`, `/wetter goldregen 10`, `/uhrzeit nacht`, `/boost glueck 30`, `/geschenk ei:admin 1 Danke!`, `/restock`, `/muenze marktplatz`, `/countdown 5 Text`, `/feuerwerk`, `/reset`, `/hilfe` |
| Einstellungen | welche Geschenke im Menü stehen, eigene Items, Waren und Höchstbestand des Event-Shops, angebotene Zeiten, welche Befehle gelten; „Zurücksetzen“ holt die Vorgaben aus dem Spiel zurück |
| Protokoll | die letzten 40 Aktionen aller Admins |

- **Daten:** Was das Panel anbietet, kommt aus `eventzentrale/js/katalog.js`, und das liest die Daten des Spiels. Neue
  Eier, Auras, Wetter oder Boosts erscheinen also von selbst. Die Einstellungen der Admins liegen in Supabase und gelten
  für alle Admins.
- **Einrichten (einmalig):** In Supabase → SQL Editor → `eventzentrale/supabase.sql` einfügen → Run (nach
  `checkliste/supabase.sql`). Mehrfach ausführen ist ungefährlich. Ohne diesen Schritt läuft die Seite als Vorschau nur im
  eigenen Browser („Vorschau ohne Server als Admin öffnen“ im Anmeldefenster).
- **Sicherheit:** Die Tabellen haben Row Level Security ohne Regeln. `eventzentrale_setzen` prüft den Admin-Code
  (`checkliste_admin`, mit Sperre nach zu vielen falschen Codes) und nimmt nur die Bereiche `live` und `einstellungen` mit
  begrenzter Größe an; es ersetzt nur die geschickten Felder. Spieler können nur abstimmen (eine Stimme je Gerät und
  Abfrage, nur solange sie läuft, nur gültige Antworten), die Münze finden (nur der Erste, Name bereinigt, höchstens
  20 Zeichen) und im Event-Shop holen (nur solange Bestand da ist).
- **Roblox:** Die Zentrale ist eine Vorschau auf der Webseite. Im Spiel laufen Ansagen, Wetter, Uhrzeit und Boosts über
  das Admin Panel (`CoinmasterAdmin`); die Werte und Namen sind dieselben.
- Getestet ist das SQL in Postgres 16 mit nachgebauten Supabase-Rollen, die Seite mit einem Admin- und einem
  Spieler-Browser gegen diese Datenbank.

## Checkliste (für Admins)

`checkliste/` ist eine gemeinsame Arbeitsliste für die beiden Admins (spitzefluke und Axseleins): was schon
überarbeitet ist, was noch überarbeitet werden muss und wer was macht. Sie liegt in Supabase, jeder Admin meldet
sich mit seinem eigenen Code an.

- **Punkte:** 105 vorausgefüllte Punkte in elf Gruppen: Bereiche der Webseite, alle Welten nach Planeten, die
  Mutationen (allgemein und alle elf einzeln mit ihrem Wetter), Admin Events (darunter Admin gegen Admin Fight), jährliche Events (Weihnachten und weitere internationale und nationale Feiertage), die Systeme des Roblox-Spiels und Handgriffe in Roblox Studio (Installer, Welten einfügen, Modelle importieren,
  Decal-, Bild- und SoundIds eintragen, Admins, API-Zugriff, Veröffentlichen). Eigene Punkte lassen sich in jeder
  Gruppe anlegen, umbenennen und entfernen.
- **Je Punkt:** Status in drei Stufen (muss überarbeitet werden, in Arbeit, überarbeitet), wer zuständig ist
  (spitzefluke, Axseleins, beide oder niemand), eine Notiz und wer ihn zuletzt wann geändert hat.
- **Übersicht und Filter:** Fortschritt gesamt, je Admin und je Gruppe; Filter nach Status, „Meine Aufgaben“,
  Admin oder „niemand zuständig“, dazu eine Suche.
- **Anmelden:** nur mit Code. Den Code legt jeder Admin beim ersten Besuch selbst fest (Anmeldefenster →
  „Zum ersten Mal hier?“, Name wählen, Code zweimal eingeben, mindestens 8 Zeichen). Das geht je Name nur einmal,
  zwei gleiche Codes gehen nicht. Am Code erkennt die Liste, wer man ist; er bleibt im Browser gespeichert, bis man
  sich abmeldet. Unter „Konto“ lässt er sich ändern. Ohne Code zeigt die Seite nichts von der Liste.
- **Speichern:** Jede Änderung ist ein einzelnes Feld eines Punkts und geht sofort an Supabase; beide Admins können
  gleichzeitig arbeiten, ohne sich etwas zu überschreiben. Alle 20 Sekunden (und beim Zurückkehren auf den Tab)
  lädt die Seite Änderungen des anderen nach.

**Einrichten (einmalig):**

1. In Supabase: SQL Editor → New query → den ganzen Inhalt von `checkliste/supabase.sql` einfügen → Run. Das legt
   die Tabellen, die Funktionen, die beiden Admins (noch ohne Code) und die 105 Startpunkte an. Im SQL steht kein
   Code. Mehrfach ausführen ist ungefährlich; festgelegte Codes und Häkchen bleiben.
2. Unter Project Settings → API die „Project URL“ und den „Publishable key“ (oder den alten „anon public“-Key) in
   `checkliste/js/config.js` eintragen. Nie den Secret- bzw. service_role-Key. Die Seite holt diese Datei bei jedem
   Aufruf frisch vom Server, eine Änderung gilt also gleich nach dem Neuladen.
3. Beide Admins öffnen die Checkliste und legen gleich ihren Code fest. Bis dahin könnte jemand, der die Seite
   findet, einen noch freien Namen belegen.

**Code vergessen** (oder ein Name von jemand Fremdem belegt): im SQL Editor
`update public.checkliste_admins set code_hash = null where name = 'Axseleins';` ausführen, dann legt der Admin
auf der Seite einen neuen Code fest. Weiterer Admin: in der letzten Anweisung der SQL-Datei eine Zeile ergänzen
und erneut ausführen.

**Neue Startpunkte** (wie die Gruppe Mutationen) kommen in eine schon eingerichtete Liste, wenn man
`checkliste/supabase.sql` erneut ausführt: Es legt nur an, was fehlt, Codes, Häkchen und eigene Punkte bleiben.
Auf der Seite entfernte Startpunkte kommen dabei allerdings wieder.

**Sicherheit:** Die Tabellen haben Row Level Security ohne Regeln; mit dem öffentlichen Schlüssel kann niemand
direkt lesen oder schreiben. Die Seite ruft nur Funktionen auf: `checkliste_laden`, `checkliste_setzen`,
`checkliste_neu`, `checkliste_loeschen` und `checkliste_code_aendern` prüfen zuerst den Code (in der Datenbank nur
als bcrypt-Hash); `checkliste_festlegen` nimmt einen Code nur für einen Namen ohne Code an, `checkliste_status`
sagt nur, wer schon einen hat. Nach 30 falschen Codes in 15 Minuten nehmen die Funktionen für 15 Minuten gar
keinen Code an.
Getestet ist das SQL in Postgres 16 mit nachgebauten Supabase-Rollen (`anon`, `authenticated`).

## Lokal starten

ES-Module brauchen einen lokalen Server:

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen.

## Aufbau

- `index.html`, `css/start.css`, `js/start.js` – Startseite (aus Claude Design „Startseite v3“: Himmelsbild hinter dem Kopf, schimmernder Titel, hochzählende Zahlen, Goldfunken, Suche über alle Bereiche mit Taste „/“, Kacheln mit Lichtfleck; Filter-Chips je Gruppe mit eigener Farbe (Auswahl wird gemerkt), „Zuletzt geöffnet“ mit den letzten drei Bereichen, Pfeiltasten zwischen den Kacheln, auf dem Handy kompaktere Kacheln)
- `js/settings.js` – gemeinsame Einstellungen (Ton, Grafik, Animationen, Zahlenformat)
- `haustiere/` – Haustiere: `js/pets.js` (Seltenheiten, Eier, 99 Pets, `rollPet`), `js/main.js` (Liste)
- `taschen/` – Taschen: `js/bags.js` (Stufen, 99 Rücken-Items), `js/main.js` (Liste), `js/vorschau.js` (3D-Vorschau),
  `js/3d/` (Modelle, Rezepte, Voll-Texte), `css/vorschau.css`
- `edelsteine/` – Edelsteine: `js/gems.js` (20 Steine, Werte, Taschen fürs Spiel), `js/kristalle.js` (gemeinsamer 3D-Kern),
  `js/vitrine3d.js` (Schleiftisch, Vitrine, Mutationen), `js/main.js` (Edelstein-Taschen), `css/kristalle.css`
- `schleiferei/` – Edelstein-Schleiferei: ?-Steine aufbrechen und polieren, `js/main.js`
- `css/liste.css` – gemeinsame Gestaltung der Listen-Seiten (Haustiere, Taschen)
- `auren/` – Auras: `js/auras.js` (Daten, Preise, Boosts, Zusatzeffekte, Grundpaket), `js/main.js` (Aura-Shop mit 3D-Vorschau, Abfrage und Feinschliff)
- `js/rbx/` – Roblox-Engine und Luau im Browser für die 1:1-Vorschau
- `welten/` – Weltkarte: `js/worlds.js` (Galaxien, Planeten, Welten, Wiedergeburt, Supernova), `js/worldFactory.js` (3D-Inseln), `js/galaxie2.js` (Welten des Juwelnebels), `js/thumbs.js` (Vorschaubilder)
- `spiel/` – Spiel-Oberfläche: `js/skills.js` (Skilltree-Daten), `js/state.js` (Spielstand, Level, Effekte), `js/rewards.js` (Belohnungen, Codes, Ranglisten), `js/admin.js` (Admins und Zeiten fürs Admin Panel), `js/robloxUi.js` (Roblox-Oberfläche GameUI); Luau des Admin Panels in `roblox/js/adminLuau.js`
- `js/nav.js` – gemeinsame Kopfleiste (Münz-Logo und „Zur Startseite“, ohne Liste der Bereiche) und „Nach oben“-Knopf für alle Seiten
- `roblox/` – Export nach Roblox Studio: `js/luau.js` (Luau-Code), `js/auraLuau.js` (Auras), `js/zip.js` (ZIP), `js/main.js` (Sperre, Downloads)
- `eventshops/` – Event-Shops: `index.html` (ganze Seite aus dem Artifact, Spawn-Test mit `roblox/js/worldParts.js`)
- `eventzentrale/` – Spawn-Event-Zentrale: `js/katalog.js` (Angebot des Admin-Panels aus den Spieldaten, Befehle, Vorgaben), `js/main.js` (Spawn in 3D, Ansagen, Abfragen, Geschenke, Shop, Münze, Admin-Panel), `supabase.sql`
- `galerie/` – Roblox Vorschau-Galerie: `js/galerie.js` (Zäune, Tore, Bäume, Früchte, Pet-Labor, Spieler-Hand, Ernte-Simulator als 3D-Kacheln auf einem gemeinsamen Canvas; Früchte mit echten Formen in `FR`, Effekte in `FX2`)
- `js/bereiche.js` – Liste der Bereiche; `roblox: true` heißt schon in Roblox übertragen
- `uebertragen/` – „In Roblox übertragen“: alle Bereiche mit `roblox: true` (gleiches Skript wie die Startseite, `js/start.js`)
- `js/shader.js` – WebGL-Ebene über allen Seiten: Lichtstrahlen, Schimmer, Goldstaub, Lichtschein an der Maus, Vignette und Filmkorn (halbe Auflösung, 30 Bilder/s; Grafik „niedrig“ = nur Vignette, „Weniger Partikel“ = ohne Staub, „Animationen überspringen“ = stilles Bild)
- `css/theme.css` – gemeinsame Farben, Schriften und Grundlayout
- `eier/` – Eierhalle: `js/eggs.js` (Daten, Preise), `js/eggRoblox.js` (Eier und Schlüpfen über Luau), `js/hatch.js` (Schlüpf-Ansicht); Luau in `roblox/js/eggLuau.js`
- `muenzindex/` – Münzindex: `js/main.js` (Fächer, Ziehen, Spielstand), `js/discovery.js` (Animation)
- `muenzen/` – Münzkabinett:
  - `js/coins.js` – Stufen (mit Premium) und alle 60 Münzen (Name, Motiv-Schlüssel, Metallfarben, Text, Wert, Gewicht), `rollCoin`, `coinChance`, `coinBaseValue`
  - `js/emblems.js` – die 60 Prägemotive als Relief-Zeichnungen
  - `js/mutations.js` – Wetter, Mutationen, Chancen, Multiplikatoren und ihre Effekte
  - `js/coinFactory.js` – baut aus einem Datensatz die 3D-Münze (Prägung, Gravurmuster, Effekte)
  - `js/main.js` – Namen nach Stufe, Drop-Tabelle, Filter, Suche
  - `css/style.css` – Gestaltung

Neue Münze: einen Eintrag in `COINS` ergänzen. Gravur, Zierband und Effekte kommen automatisch aus der Stufe.

## Welten-Werkstatt (Artifact)

`tools/werkstatt/` baut eine Seite, auf der man alle 30 Welten der Reihe nach in der Roblox-Vorschau absegnet:
erst wenn eine Welt gefällt, wird die nächste freigeschaltet. Je Welt kann man Änderungswünsche notieren; sie liegen
in der Datenbank des Artifacts (Sammlung `welten`, ein Dokument je Welt und Ablauf mit `status`, `wish`, `reply`; Ids: `<welt>` für die Insel, `gebaeude-<welt>`, `deko-<welt>`, `umgebung-<welt>`, `portal-<welt>`). Die Vorschau trennt dafür vier Ebenen: Insel (Boden, flache Wege und Plätze), Gebäude, Deko (alles Gestreute) und Umgebung (Kulisse).

Himmel (Werkstatt-Wunsch „Himmel bei jeder Welt sehr stark verbessern“, bunt und verspielt): alle 30 Welten haben ein
gemaltes Himmelsbild (`tools/himmel/himmel.py`, dazu Nebel, Leuchtbänder, Glitzersterne, Lichtstrahlen), eine
Farbstimmung (ColorCorrection, Uhrzeit je Welt) und in `WorldFx` Sonnen mit drehendem Strahlenkranz, Planeten mit
Streifen und Ringen, Sternschnuppen und Kometen. **Tag-Nacht-Wechsel** auf Spawn, Normal, Wald, Stadt, Eis, Candy,
Wolkenburg, Engelsgarten und Götterthron: ein Tag dauert 12 Minuten (Tag in der Stimmung der Welt, Abenddämmerung,
Nacht, Morgendämmerung; `dayNightAt` in `welten/js/skyboxes.js`, im Spiel das Skript CoinmasterWorldLighting mit dem
Ordner „Licht > Nacht“), nachts ein eigenes Nachtbild (`assets/himmel/<welt>/nacht/`), Mond, Sterne und
Sternschnuppen. In der Werkstatt spielt der Knopf „Tag-Nacht“ einen Tag in 40 Sekunden ab.

Es gibt keine Umgebung mehr (Werkstatt-Wunsch): keine Nachbar- und Schwebeinseln, keine Berge, Felsen und
Wahrzeichen am Horizont, kein Meer und keine Wolkenwand. Jede Welt hat nur ihren eigenen Himmel. Was direkt unter
der Insel hängt, bleibt.

**Der Himmel ist nur ein Bild** (Werkstatt-Wunsch „Objekte bei jedem Himmel entfernen“): Himmelsbild (Skybox, nachts
das Nachtbild) mit Licht, Nebel und Farbstimmung. Keine Himmelskörper mehr (`userData.rbx.celestial` wird beim Export
verworfen) und `WorldFx.Apply` baut keine Teile mehr (Sonnen, Monde, Planeten, Sterne, Polarlicht, Wolken, Vögel,
Fische, Teilchen); es bleibt nur seine Farbstimmung. Kuppel und Horizont-Ring blendet das Licht-Skript aus, sobald die
Bild-IDs eingetragen sind. Die Absätze oben zu Sonnen, Planeten und Sternschnuppen gelten damit nicht mehr.

**Tiefsee** (Planet 3): Das Wasser wird von Welt zu Welt dunkler, von Korallenriff (hell, sonnig) über Muschelland und
Atlantis bis zum fast schwarzen Tiefseegraben: Himmelsbilder (Maler `undersea` in `tools/himmel/himmel.py` mit
Korallenhügeln, Riesenmuscheln, Tang, versunkenen Säulen und Tempeln, Schluchtwänden mit glühenden Schloten,
Fischschwärmen, Quallen und Leuchtplankton) und Licht (`LOOK[...].light` in `roblox/js/worldParts.js`: Helligkeit,
Umgebungslicht, Nebelfarbe und -weite, Atmosphäre). Die Höhle hat den Maler `cavern` (Kristallhöhle). Der Werkstatt-Ablauf dazu heißt **Himmel**
(Doc-Ids weiter `umgebung-<welt>`).

**Abgeschlossene Abläufe** (Werkstatt-Wunsch): Insel, Gebäude, Deko, Himmel und Portale sind mit einem Schloss gesichert
(`LOCKED` in `tools/werkstatt/index.html`). Man kann sie weiter ansehen, aber keine Wünsche mehr schicken oder absegnen.
Die Werkstatt startet im Ablauf Spawn, nur dort wird noch überarbeitet.

**Spawn-Umbau** (Werkstatt-Wünsche im Ablauf Spawn): eigenständige Läden in `welten/js/spawnShops.js` – Eier-Laden als
großes Ei (obere Schale „EiDeckel“ hebt sich im Spiel), Boost-Labor als Zaubertrank mit Dampf, Robux-Shop mit drehendem
Robux-Sechseck, Taschen-Laden als große Tasche mit Rucksäcken im Schaufenster, Verkaufen als Schatztruhe mit Händler
(„HaendlerNPC“), Quest-Tafel mit Quest-Geber („QuestNPC“), vier Ranglisten-Tafeln („Rangliste_<art>“), Event-Baufläche.
Entfernt: Markthalle, Haustier-Hof, Belohnungs-Haus, Münzindex-Bibliothek, Ei-Schlüpfplatz, VIP-Lounge, Obby-Turm und die
Tore der Portal-Hallen. Das Sternentor steht am Ende des vierten Boulevards, in der Tiefsee-Halle steht eine
Unterwasser-Kuppel mit Wolkentreppe, der Brunnen ist ausgebaut (Mosaik, Löwenköpfe, Lichtringe, Laternen).

**Spawn-Systeme** (`roblox/js/spawnLuau.js`: ModuleScript `SpawnData`, Script `CoinmasterSpawn`, LocalScript
`CoinmasterSpawnClient`):

- **Jeder Laden ist ein eigenes Fenster** ohne Reiter zu anderen Läden, mit eigenem Titel, Symbol, Farben und Schmuck
  am Rand (`SHOP_LOOK` und `shopDeco` in `roblox/js/uiLuau.js`). Geöffnet wird er am Gebäude; der Menü-Knopf „Shop“
  öffnet den Robux-Shop.
- **Eier-Laden**: jede Stunde eine neue Auswahl von 4 Eiern (aus der Uhrzeit, auf allen Servern gleich). Karussell mit
  drehendem 3D-Ei auf Lichtkranz, rechts die Chancen aller Haustiere des Eis als farbige Balken (logarithmisch, seltene
  Tiere leuchten). Ein Tier antippen zeigt es als 3D-Modell (echtes Modell aus „Haustiere“, sonst ein Block-Tier in
  seiner Farbe, seltene mit Krone und Lichtring). Kaufen 1×/3×/10× und der Schalter „Sofort schlüpfen“: das Ei wackelt
  im Fenster, bekommt Risse, ein Lichtblitz, das seltenste Tier springt heraus. Rahmen wie eine aufgebrochene
  Eierschale. Der Server verkauft nur Eier aus der Auswahl. Beim Benutzen hebt sich die obere Schale („EiDeckel“ um
  „EiScharnier“) langsam.
- **Boost-Labor**: alle 10 Minuten 3 Boosts im Angebot, von jedem höchstens 3 Stück pro Spieler (Attribut `BoostStock`
  = `"<fenster>|id:n,…"`). Labor-Look: Kolben mit aufsteigenden Blasen, Wirkung vorher → nachher (`effect` in
  `spiel/js/state.js`), Vorrat als Punkte, Labortisch am Rand. Leiste oben: alle laufenden Boosts (auch Server-Boosts)
  mit Restzeit-Balken und ein Balken bis zum neuen Vorrat; leere Angebote tragen den Stempel „Ausverkauft“.
- **Aura-Tempel** (eigenes Gebäude, eigener Laden): links eine Figur, die die gewählte Aura trägt (AuraFx im
  ViewportFrame, dreht sich; Funken zeigt ein ViewportFrame nicht), rechts alle Auras zum Antippen; kaufen, anlegen,
  ablegen.
- **Robux-Shop**: großes Top-Angebot (`top` in `ROBUX`) mit Countdown bis `ends`, Bereiche Alle/Währung/Eier/Pässe &
  Pakete (`kind`), jede Karte mit 3D-Bild (`model`: Münzbeutel, Truhe, Goldberg, Kristalle, Eier, goldener Pass,
  Tränke; beim Release-Ei das echte Ei), „≈ X pro R$“ und Schild „Bester Wert“ (`amount`, `currency`). Antippen zeigt,
  was man genau bekommt (`content`). Neue Angebote: Schatzkammer, Diamantstaub-Säckchen, Eier-Paket, Boost-Paket – sie
  brauchen im Spiel noch eigene Developer Products, wie die anderen Robux-Angebote. Goldener Doppelrahmen mit Glitzer.
- **Taschen-Laden**: größeres Fenster, großes Karussell mit eigenem 3D-Modell je Stufe (Leinensäckchen, Rucksack,
  Umhängetasche, Schatzkoffer, Sternenbeutel) vor einem 3D-Ladeninneren (Holzwand, Regale mit Taschen, Fenster,
  Hängelampen, Teppich) und Vergleich mit der eigenen Tasche (Plätze). Beim Kauf fliegt die neue Tasche groß ins Bild,
  mit Strahlen und Funken. `GameUI.ShopFx.EggOpen(petId)` und `GameUI.ShopFx.BagParty(nr)` spielen die Effekte ab.
- **Verkaufen**: Dialog mit dem Händler (`GameUI.Dialog`): alle normalen Münzen verkaufen, bestimmte Münzen auswählen
  (Inventar) oder den Wert erfahren (`GameUI.InventoryWorth`). Beim Verkaufen fliegen Münzen in die Truhe („TruhenZiel“).
- **Quests**: Quest-Geberin mit Dialog, dann das Quest-Fenster (`GameUI.Quests`): eine Story-Reihe (10 Quests) und 3
  Tagesquests (jeden Tag neu, Fortschritt ab Tagesbeginn). Offene Quests stehen rechts im Bild (`GameUI.QuestTracker`).
  Fortschritt aus `CoinsFound`, `EggsOpened`, `SoldTaler`, `Playtime`, `Level`, `Worlds`, `Portals`, `Rebirths`,
  `Supernovas`; Spielstand im Attribut `Quests` (JSON).
- **Ranglisten**: vier Tafeln (Spielzeit, Moneten, Robux ausgegeben, Wiedergeburten + Supernovas) ohne Fenster; der Server
  schreibt alle 30 Minuten die Top 10 aus OrderedDataStores als SurfaceGui auf die Teile „Rangliste_<art>“. „Robux
  ausgegeben“ zählt `ProcessReceipt` mit (`RobuxSpent`).
- **Portale**: Portalscheibe berühren – eigene Welt teleportiert, sonst fragt `GameUI.Confirm`, ob man sie kaufen will.
- **Eingänge, Wege, Gassen**: der Eingang liegt direkt vor der Vorderkante jedes Ladens (aus seiner echten Größe
  berechnet, `frontOf`), mit Fußmatte und zwei Laternen in der Ladenfarbe (`SHOP_TINT`). Von jedem Laden, der
  Event-Fläche und den Ranglisten führt ein gepflasterter Weg mit Randsteinen und farbigem Band zum Platz (Medaillon am
  Platzrand). Gassen zwischen den Gebäuden verbinden Platz und Ringstraße (Trittsteine, Laternen, Wimpelketten,
  Blumenkästen); sie suchen sich selbst die freien Lücken (derzeit bei 45° und 135°).
- **Lageplan und strenge Ringe**: Insel des Spawns Radius 40 (vorher 32), die Stadt behält ihren Maßstab (S = 4/3).
  Platz bis 11,3 · Läden-Ring mit acht gleichmäßigen Plätzen (30°/60° nach jedem Boulevard: Eier, Boosts, Robux, Taschen,
  Verkaufen, Auras, Quests, Event) um 17,3 · Ringstraße 20,8–22,7 · Außenring mit Portal-Hallen (Mitte 30,4) und
  Ranglisten (315°) · Mauer. Nichts ragt mehr in einen anderen Ring; Event-Fläche ladengroß; Bäume auch im Außenring.
- **Läden kleiner** (Maßstab 0,95 statt 1,15), Wege und Eingänge passen sich an. Eier-Laden mit aufgebrochener Öffnung
  vorne (die Eier auf dem Podest sind zu sehen), gezackten Kanten, leuchtendem Riss, mehr Sprenkeln, Schalenstücken am
  Boden, Licht von innen und aufsteigenden Funken („Eifunken“). Schatztruhe mit gewölbtem Deckel aus Brettern,
  Goldbändern, roter Samt-Innenseite, Seitenteilen und Scharnieren; Nieten, Füße, großes Schloss, Edelsteine und Licht
  im Münzberg. Beim Verkaufen klappt der Deckel kurz zu und wieder auf („TruhenDeckel“ um „TruhenScharnier“).
- **Portal-Hallen**: keine Schilder mehr, bei Planet 1 auch keine Fahnen und Feuerschalen am Eingang (wirkten wie ein
  Tor); Planet 2 mit kleinerer, detaillierterer Rakete (Streifen, Bullaugen, Booster, Stützbeine). Ranglisten-Tafeln
  kleiner im Außenring hinter der Ringstraße (315°), mit eigenem Weg.
- **Aura-Tempel als Galaxie**: dunkle Sternenkuppel, darüber eine drehende Spiralgalaxie mit hellem Kern, kreisende
  Planeten, Sternenbogen am Eingang; das Fenster mit Nebelwolken, Sternen und einer Spirale hinter der Figur.
- **Betreten ohne Taste**: am Eingang jedes Ladens liegt eine leuchtende Fläche mit Pfeil („Eingang_<id>“). Wer daraufläuft,
  betritt den Laden; wer weggeht (4 Studs Spielraum), schließt Fenster und Dialog. Eier-Laden: die Kamera fliegt vor das
  Ei, die Schale geht auf, dann kommt das Fenster. Boost-Labor: die Kamera fährt ins Labor, Dampfstoß. Robux-Shop: die
  Händlerin („RobuxNPC“) begrüßt dich und nennt das Top-Angebot. Geht das Fenster zu, fliegt die Kamera zurück.
- **Kaufen und Öffnen**: Eier 3×/10× öffnen sich nacheinander (schneller) mit Zähler und „Überspringen“, danach eine
  Ergebnis-Karte mit allen Tieren (seltene zuerst, „NEU“ für neue). Boost-Kauf: die Flasche fliegt zum Mund, Trinken,
  Funkenstoß, danach Licht und Funken an der Figur, solange der Boost läuft. Aura: „Anprobieren“ zeigt die Aura 10 s
  an der eigenen Figur in der Welt; beim Kauf steigt eine Lichtsäule auf, Lichtkugeln legen sich um die Figur
  (`GameUI.TryAura`, `GameUI.AuraCeremony`). Taschen: „Anprobieren“ zeigt die Tasche an einer Figur; die gekaufte Tasche
  hängt der Server verkleinert an den Rücken („TaschenRuecken“, `SpawnData.BagModel`), beim Kauf mit Funken.
- **Robux-Käufe**: `productId` je Angebot in `spiel/js/state.js` (Developer Product aus dem Creator Dashboard). Mit Id
  öffnet „Kaufen“ den Roblox-Kaufdialog. Das Modul `Receipts` (CoinmasterServer) setzt als einziges Skript
  `ProcessReceipt`, verbucht jede PurchaseId nur einmal (Attribut `Receipts`), zählt `RobuxSpent` und bestätigt erst
  nach dem Speichern; der Spawn gibt die Belohnung (Moneten, Diamantstaub, Ei, 3 Eier, VIP, alle Boosts 30 Min.), die
  Garten-Rollen melden sich dort ebenfalls an. Danach feiert `GameUI.RobuxParty` (Bild fliegt ein, Münzregen, Menge
  zählt hoch). VIP-Pass (Attribut `VIP`): doppelte Moneten aus jedem Verkauf.
- Läden öffnen sich zusätzlich über die unsichtbaren Anker „Bereich_<id>“ (Werkstatt-Vorschau). Belohnung, Codes, Gruppe und
  Münzindex gibt es nur noch über die Menü-Knöpfe. Neue gespeicherte Attribute: `Quests`, `Playtime`, `RobuxSpent`,
  `BoostStock`, `EggsOpened`, `SoldTaler`.

Der Ablauf **Spawn** hat einen Punkt je Gebäude oder Platz im Spawn (Ids `spawn-<bereich>`: Shops, Plätze und Anzeigen,
Portal-Hallen). Beim Händler und bei der Quest-Geberin läuft in der Vorschau ihr Dialog. Die Kamera fliegt zum Gebäude, darunter läuft die echte
Spiel-UI (`spiel/js/uiDemo.js`: dieselbe Roblox-ScreenGui wie auf der Seite „Spiel“, mit Beispiel-Spielstand) und öffnet
das Fenster, das im Spiel an diesem Gebäude aufgeht; Käufe sind dort aus.

**Portale im Spawn** (Werkstatt-Wunsch „jedes Portal verbessern, eigenes Design mit Portalanimation“): jede Welt hat
ihr eigenes Tor (`welten/js/portalDesigns.js`), etwa 1,3-mal so groß wie vorher, mit drehendem Strudel, pulsierendem
Leuchtrand, eigener Animation und eigenen Partikeln (z. B. Holztor mit Windmühle bei Normal, U-Bahn-Eingang bei Stadt,
Minenschacht bei Höhle, Krakententakel beim Tiefseegraben, Pagoden-Tor beim Jadetempel). Die neun Edelstein-Welten haben
eine eigene Halle **Sternentor** (Bereich `portale-p5`). Bewegte Teile heißen „PFX:<welt>:<art>:…“ (`worldParts.js`);
das Luau-Modul `PortalFx` (`roblox/js/portalFxLuau.js`, im Spiel das LocalScript CoinmasterPortalFx, in der Werkstatt
`showPortalFx`) bewegt sie. Gesperrte Welten (nicht im Spieler-Attribut „Worlds“) zeigen das Tor grau mit stillem Strudel
und Kette mit Schloss.
Feinschliff (Werkstatt-Wunsch „Details deutlich verbessern“, nur die vorhandenen Teile): echte Roblox-Materialien über
`material.userData.rbxMaterial` (Holz, Marmor, Metall, Riffelblech, Eis, Glas, Basalt, Sand …; `look()` in
`worldParts.js` übernimmt sie), Säulen mit Sockel und Kapitell (`pillar`), Strudel aus Lichtbögen mit dickem Kopf und
dünnem Schweif, heller Kern und gefasster Leuchtrand, weiches An- und Ausblenden (`seq`) und ruhigere Tempi.
Zweite Runde (Werkstatt-Wunsch „Schild mit Preis anpassen, jedes Portal nochmal verbessern“): jedes Schild im Stil der
Welt (`sign(y, bg, fg, st)`: Rahmen, Halterung wie Pfosten, Ketten oder Hologramm-Projektor, Verzierungen wie Moos,
Eiszapfen, Zuckerguss, Runen, Perlen, Lorbeer, Schriftrolle, Warnstreifen), Lauflichter rund um jeden Portalrand
(`chase`) und je Portal weitere Ausbauten am Tor mit eigener Bewegung.
Die Schilder hängen auf Spielerhöhe rechts am Rahmen (vom Spieler aus gesehen), auf etwa 55 % verkleinert, mit Haken-Arm
und Ketten, Pfosten bis zum Boden oder Hologramm-Projektor am Boden (`st.x`, `st.z`, `st.hy`, `st.scale`).
Saubere Übergänge (Werkstatt-Wunsch „Blockübergänge besser und cleaner“): Ringstücke greifen in Roblox ineinander
(keine Lücken und Knicke in Bögen), dicke Bögen mit mehr Stücken, verjüngte Teile mit sechs überlappenden Stufen
(`rbx.smooth`), Tentakel als durchgehende Kette aus Kugeln mit Zwischenstücken (`capsule`), Zuckerstangen als Stange mit
Bändern, gerade Balken ohne Versatz, Jade-Dach als stetige Kurve, Strudelbögen mit drei Stärken.

Der Ablauf **Portale** hat einen Punkt je Welt (ohne Spawn): Die Ansicht baut den Spawn und fliegt zum Portal der Welt
(Kamera mit freier Sicht, Hallenteile werden umgangen). „Teleport abspielen“ zeigt die Teleport-Animation aus dem
Luau-Modul `TeleportFx` (`roblox/js/teleportLuau.js`): Abflug mit Lichtstrudel, eingesaugten Funken, kreisenden
Strahlen und Lichtblitz am Portal, dann Ankunft auf der Zielinsel mit Lichtsäule, Druckwelle, Funken und aufsteigenden
Lichtkugeln. Im Spiel spielt `CoinmasterJuice` dieselbe Animation beim Teleport (alter und neuer Ort).

```
npm i three@0.160.0   # irgendwo, nur für OrbitControls und GLTFLoader
node tools/werkstatt/build.mjs <zielordner> <pfad-zu-node_modules/three>
```

Das Skript kopiert die Engine-Module, die Himmelsbilder und die Modell-Bibliothek (als Base64-Text, weil Artifacts
keine .glb ausliefern) und schreibt `files.json` mit allen Dateien für den Upload.

## Event-Shops (`eventshops/`)

Vorschau aus dem Artifact „Event-Shops“: zehn Event-Shops auf vier Inseln (Blüten-, Herbst-, Schnee- und Party-Insel), jede
Szene in 3D mit Stand, NPC, Dialog, Wetter und dem Schild „Shop verschwindet in“ (Restlaufzeit des Shops). Der NPC öffnet
den Shop: alle 20 Minuten ein Restock mit 4 zufälligen Items, jedes mit eigenem Vorrat; was gerade nicht im Angebot ist,
zeigt der Shop nicht. Dazu Ankauf, Item-Vorschauen und der Luau-Export für Roblox.

**Im Spawn testen:** Der Knopf oben links in der 3D-Ansicht stellt den gewählten Stand auf die **Event-Baufläche** im Spawn
(das Schild „Hier kommt der nächste Event-Shop hin“, `eventSpot` in `welten/js/spawnShops.js`).

- Der Spawn kommt live aus `roblox/js/worldParts.js` (`worldToParts(worldById.spawn)`), also immer im aktuellen Stand.
  Dafür hat die Seite eine Importmap für three.js 0.160; der Rest der Seite läuft mit three.js r128.
- Die Baufläche findet die Seite selbst: die flache Bodenplatte hinter dem Bereichs-Anker `event` (25,8 × 20,8 Studs).
  Schild und Pfosten der Fläche blendet der Test aus, Boden und Rahmen bleiben.
- „Drehen“ dreht den Stand in 90°-Schritten. Die Anzeige vergleicht, was unten auf der Fläche steht, mit Breite und
  Tiefe der Fläche: „Passt drauf“ (grüner Rand) oder „Ragt … Studs über den Rand“ (oranger Rand), mit Hinweis, wenn er
  gedreht passt. Dach und Deko weiter oben stehen als eigener Hinweis dabei.


## Admin gegen Admin (`adminevent/`)

Anime-Event als 3D-Zwischensequenz (3:04 min): **spitze_fluke** gegen **axseleins** rund um die Insel „Normal“, die dabei
unberührt bleibt. Kaltstart mit Gewitter und Titel, Auftritte, Streitgespräch, drei Kampfrunden, Strahlenduell, Comeback in
Gold-Form, Weltraum-Finale mit explodierendem Ringplaneten und Siegerfeier mit der limitierten **Admin-Abuse-Münze**.

- Die Insel kommt aus `adminevent/insel.json` (alle sichtbaren Teile aus `Insel_Normal.rbxmx`), die Musik „Knight vs“ aus
  `adminevent/musik.mp3` (setzt bei 1:03 ein, unter dem Film auch als eingebauter Synth). three.js r128 per CDN.
- Unter dem Film: Gewinner wählbar, Drehbuch mit Sprungmarken, Dialog, Kampfstile, Admin-Befehle.
- **Die Skins** in einer drehbaren 3D-Vorschau (Posen, Waffen, Gold-Form), darunter die Vorlagen `fluke.png` und `axsel.png`.
- Die Bildqualität passt sich automatisch an die Leistung des Geräts an.

## Portal-Event (`portalevent/`)

Live-Event, Teil 1 und 2, auf der Insel „Normal“ in Originalgröße (dieselben Teile und Modelle wie in der Lobby). Über der Insel
läuft ein Countdown (20 s, 1 Min., 3 Min. oder „3 Tage“ im Zeitraffer: 45 s, die letzten 20 in Echtzeit) in einem Banner oben in der Mitte des Bildschirms: ein dunkles, gerissenes Band mit violettem Nebel, „Unbekanntes Signal“ mit pulsierendem Punkt, „Etwas will herein“, ein Hinweis zum Stand, eine zackige Fortschrittslinie und rechts die Restzeit als Tage : Stunden : Minuten : Sekunden („Es kommt in“). Glitch-Schrift flackert gelegentlich. In den letzten 10 Sekunden glüht das Banner rot; bei null steht dort „Es ist hier.“, dann verschwindet es (in Roblox eine `ScreenGui`). Über dem Portal schwebt nur noch ein schwacher Ring mit Kristallsplittern, keine Tafel mehr. Je weniger Zeit übrig ist, desto weiter baut sich
am Himmel ein großes Portal auf: erst feine Risse, dann brechen 75 Scherben einzeln heraus, zuletzt schließt sich ein
Energiering, Blitze zucken am Rand und Licht wird ins Zentrum gesogen. Zwei Runenringe drehen sich gegenläufig um das Portal, und durch die Öffnung sieht man einen spiralförmigen Tunnel in die Tiefe (nur durch das Loch sichtbar, von der Seite bleibt das Portal flach). Kurz vor null wird es still, das Portal zieht sich
zusammen und springt mit grellem Kern, Lichtstrahlen, vier Druckwellen und Blitzen auf die Insel auf. Bei null:

| ab | Was passiert |
|---|---|
| 0 s | Öffnung, Botschaft einer unbekannten Gestalt: „Hahaha … endlich hab ich die Münzenwelt erreicht!“ |
| 5,5 s | Sog: Münzen, Fässer, Kisten, Steine, Pflanzen, Bäume und Erdbrocken fliegen ins Portal, Wind zieht am Spieler |
| 14 s | Kinobalken, Kamera verfolgt den Spieler, er wird vom Boden gerissen und ins Portal gezogen |
| 21 s | Portalflug, 12 s, ganz im offenen Raum zwischen den Welten (keine Tunnelwände mehr): eine riesige Spiralgalaxie, Nebel, Sterne, 13 große schwebende Inselbrocken und ein riesiger Münzplanet mit Münzring ziehen vorbei, Geschwindigkeitslinien am Bildrand, dort die Fassrolle an einer Riesenmünze vorbei. Ab 6,5 s färbt sich der Nebel blutrot, die verhüllte Gestalt starrt und lacht, ihre Schattenhand greift nach dem Spieler, der mit einem Salto entkommt. Griff nach einer Münze, Superman-Pose ins Licht |
| 33 s | Schwarze Plattform im Nichts: Heldenlandung, drei andere Spieler landen daneben, einer stolpert und fällt hin |
| 40,6 s | Steuerung zurück, dann 10 s Stille (nur leiser Wind), die Plattform hat eine unsichtbare Rand-Sperre |
| 50,6 s | Das Beben: die Plattform rüttelt, tiefes Grollen, die Spieler taumeln. Acht Obsidian-Platten steigen nacheinander aus der Tiefe und erweitern die Plattform (Radius 30 → 60), mit großer Rune in der Mitte |
| 53,5 s | Der Drache: in der Ferne zieht ein riesiger Drache (Körper und Schwanz folgen der Flugbahn, Flügelschlag mit kräftigem Abschlag, Gleiten, Schräglage) als schwarze Silhouette vor dem Nebelleuchten vorbei, Brüllen, Blitze; sein Schatten wandert über die Plattform und das Licht wird dunkler. Die Kamera hilft kurz beim Hinsehen. Danach bleibt er: er kreist weit draußen um die Plattform, gleitet, steigt mit Flügelschlägen und kommt immer näher, bis er in Stufe 2 stirbt (in Zwischensequenz 1 → 2 fliegt er direkt aus seiner Kreisbahn an) |
| 62,5 s | Die Waffe: über jedem Spieler fällt eine Lichtsäule herab, der *Siegelbrecher* setzt sich aus seinen Teilen zusammen und landet in der Hand (Meldung „Neue Waffe“) |
| 65 s | Die Stimme: „Ihr seid mir tatsächlich gefolgt … wie niedlich. Dann seht mir ins Gesicht!“ |
| 68,2 s | Kampfmusik (146 BPM, d-Moll, mit Web Audio erzeugt) |
| 69 s | Das Gesicht: ein Portal reißt in der Ferne auf, das riesige verhüllte Gesicht schiebt sich heraus (Kapuze mit Falten und Goldsaum, Schlitzpupillen, die den Spielern folgen, Brauen, Zähne, Runenring) und zwei Hände mit Ärmeln greifen den Portalrand, Augen zünden, das Grinsen öffnet sich |
| 74,5 s | Bosskampf, Stufe 1: Lebensbalken oben, Fadenkreuz, eigene Lebensanzeige |

**Bosskampf, Stufe 1:**

- Lebensbalken „Der Unbekannte · Das Gesicht aus dem Riss“: goldener Rahmen, violette Füllung mit laufenden Streifen,
  goldene Nachlaufspur bei Schaden, Edelsteine bei den Stufengrenzen (III/II/I), zittert bei Treffern. 3000 Leben, Stufe 1 endet bei 2000.
- Laser: das Gesicht zielt auf einen Spieler, ein roter Kreis am Boden warnt 1 s vorher, dann schlägt der Strahl ein
  (22 Schaden, Rückstoß, Brandfleck). Wer bei 0 Leben ist, ist 3 s k. o. und erscheint in der Mitte neu.
- Alle 7–9 s zieht sich das Gesicht rückwärts in ein Portal hinter sich zurück und taucht an einer anderen Stelle durch
  ein neues Portal wieder auf (Schnitt an der Portalebene).
- Schießen: Klick, F oder E (Handy: Feuer-Knopf). Antippen: ein Münzschuss, 4 Schaden. Halten: Dauerfeuer ohne Aufladen – die
  Trommel dreht hoch und die Schussrate steigt in 1,1 s von 6 auf 13 Schuss pro Sekunde, die Streuung wächst etwas. Mit der Maus
  fällt der erste Schuss nach 0,12 s, wer vorher zieht, sieht sich nur um. Das Fadenkreuz zeigt, wie schnell die Trommel läuft.
  Leichte Zielhilfe auf das Gesicht, Schadenszahlen. Die drei anderen Spieler weichen Lasern aus und schießen mit.
- Hände: beim Reden gestikuliert die rechte Hand, vor dem Laser zeigt eine Hand auf das Ziel, beim Wanken zittern beide, beim Rückzug greifen sie den Portalrand.
- Bei 2000 Leben bricht das Gesicht ein (Risse, Wanken), der Balken springt auf Stufe II.
- Das Gesicht bewegt sich mit Federphysik (Überschwingen beim Auftauchen): beim Reden nickt und neigt es den Kopf,
  vor dem Laser holt es Schwung nach hinten und stößt beim Schuss vor, bei Treffern zuckt es zurück. Trifft ein Laser,
  lacht es manchmal mit zurückgeworfenem Kopf. Rauchschwaden lösen sich von der Kapuze, der Umhang schwingt nach.

**Zwischensequenz Stufe 1 → 2** (11,6 s, Steuerung gesperrt): Das Gesicht schreit, die Kamera fährt zurück, es zieht sich
in sein Portal zurück, das zuschnappt. Am Himmel öffnen sich zwei Augen: „Ihr glaubt, ihr habt gewonnen? Nachtschwinge … KOMM!“
Die Kamera folgt dem Drachen im Anflug, er bäumt sich brüllend mit Feuer auf, überfliegt die Plattform und sein Lebensbalken
erscheint („Darf ich vorstellen …“). Danach gleitet die Kamera zurück zum Spieler.

**Bosskampf, Stufe 2 – Nachtschwinge** (Sprungmarke „Bosskampf · Stufe 2“):

- Das Gesicht flieht durch sein Portal und bleibt weg, sein Balken wird blasser („Er hat seinen Drachen geschickt“).
  Die Stimme bleibt: der Unbekannte redet die ganze Stufe über, und wenn er spricht, leuchten zwei Augen am Himmel auf.
- Aus der Ferne kommt der Drache, zieht brüllend tief über die Plattform und bekommt einen eigenen, kleineren und kürzeren
  Lebensbalken unter dem des Unbekannten („Nachtschwinge · Der Drache des Unbekannten“, 1500 Leben, feuriger Verlauf, Flügelenden).
- Er kreist um die Insel und spuckt Feuerbälle (roter Warnkreis am Boden, Explosion, 14 Schaden).
- Immer wieder setzt er zum Feuerflug an: ein glühender Streifen mit laufenden Pfeilen zeigt die Bahn, dann fliegt er tief
  darüber und speit Feuer, auf der Bahn lodern einige Sekunden Flammen (9 Schaden pro Treffer). Die anderen Spieler weichen aus.
- Unter 30 % wird er rasend: schneller, mehr Feuerbälle, rote Füllung. Bei 0 stürzt er brennend ab, der Unbekannte schreit
  „NEIN! Nachtschwinge!“, „Stufe II gebrochen“, sein Balken springt auf Stufe III (1000 Leben).
- Der Drache hat leuchtende Adern in den Flügelhäuten, Kammflossen am Kopf, die sich bei Wut aufstellen, Glut aus den Nüstern,
  Funkenspuren an den Flügelspitzen, und vor jedem Feuer glüht sein Hals von innen. Sein Feuer ist ein durchgehender, flackernder
  Flammenstrahl mit Glut und Funken (statt einzelner Partikel), durch den Bauch schimmert ein pochendes Feuerherz, und die
  Schwanzklinge glüht violett (rasend rot) und zieht eine Funkenspur.

**Zwischensequenz Stufe 2 → 3** (12,6 s): Über der Plattform reißt ein Portal auf („Genug! Wenn man etwas richtig machen
will …“), der Unbekannte fällt heraus und landet mit Blitz, Druckwelle und Beben, die Spieler werden weggeschleudert. Er kniet,
steht langsam auf („… muss man es eben selbst tun.“), hinter ihm lodert der Nullpunkt auf: „Willkommen am Nullpunkt.
Hier endet eure Münzenwelt!“

**Bosskampf, Stufe 3 – der Unbekannte** (Sprungmarke „Bosskampf · Stufe 3“): eine Roblox-Figur, doppelt so groß wie die
Spieler, mit Kapuze und Leerengesicht, Plattenrüstung (Brustplatte mit ∞-Zeichen, mehrlagige Schulterstücke, Armschienen, Knieschützer,
Stiefel, Beintaschen, Halsberge), sechs kreisenden Kristallen und einem zerrissenen Umhang, der bei Drehungen nachschwingt.
Er hat echte Knie und Ellbogen: die Füße bleiben beim Laufen auf dem Boden (Bein-IK), die Schrittfrequenz folgt der
Geschwindigkeit, jeder Schritt wirbelt Staub auf und lässt den Boden beben. Er beschleunigt und bremst weich, dreht sich
mit Schwung und zuckt bei Treffern. **Sein Gesicht lebt**: Er blinzelt, die leuchtenden Augen folgen dir, wenn sein Kopf nicht
weiter drehen kann, sie verengen sich zornig beim Angriff und in der Wut-Phase (dann rötlich), kneifen sich bei harten Treffern
zu Schlitzen zusammen; der Kiefer bewegt sich mit jedem Satz (untere Zahnreihe, glühender Rachen), dazu nickt er beim Reden.
Nach dem Stampfer brüllt er, beim Münzregen grinst er mit offenem Maul, beim letzten Schrei reißt er Augen und Maul auf.
Er läuft auf sein Ziel zu und wechselt zwischen vier Moves:

- *Stampfer*: geht in die Hocke, springt hoch (Zielkreis am Boden) und landet mit 24 Schaden; eine Druckwelle läuft nach
  außen, über die man springen muss (14 Schaden).
- *Schattensprint*: eine violette Warnbahn mit laufenden Pfeilen, dann rast er sie entlang (22 Schaden).
- *Münzregen*: reißt die Arme hoch, der Nullpunkt flammt auf und 9 Münzen (rasend 12) stürzen auf markierte Stellen (16 Schaden).
- *Wirbelschlag*: verschwindet, taucht neben einem Spieler auf (Ring am Boden) und dreht sich mit ausgestreckten Armen (18 Schaden).
- Unter 35 % wird er rasend („Ihr wagt es?! Ich bin der UNBEKANNTE!“): kürzere Warnzeiten, mehr Münzen. Bei 0 stirbt er: er
  taumelt zurück, bricht mit einem Aufprall in die Knie, schreit „Nein … nein … NEEEIN!“, während Licht und weiße Adern aus ihm
  brechen, und zerspringt in einem Blitz zu Scherben mit einem Ring aus Licht; Asche steigt auf. (Er wird nicht mehr in den Nullpunkt gezogen.)
- Die anderen Spieler weichen Zielkreis, Warnbahn, Ring und Münzen aus und springen über die Druckwelle.
- Hände: Panzerhandschuhe mit Handfläche, vier Fingern mit je zwei Gelenken und goldenen Krallen und einem Daumen. Beim Gehen
  und Spotten macht er Gesten (zeigt auf einen Spieler, winkt heran „Kommt her. Alle.“, öffnet die Hand, ballt die Faust), rasend
  ballt er beide Fäuste, jeder Angriff hat eigene Handhaltungen. In der Zwischensequenz hebt er die rechte Hand neben das Gesicht,
  öffnet sie und ballt sie mit einem Lichtblitz zur Faust. Er atmet sichtbar (Oberkörper hebt und senkt sich).
- Epischere Attacken: glühende Adern an Armen, Beinen und Brust, ein Runenkreis unter seinen Füßen, Funken von den Schultern.
  Vor dem Stampfer saugt er Energie an, im Sprung zieht er eine Spur, die Landung reißt Risse in den Boden, schleudert
  Felsbrocken hoch und lässt eine Lichtsäule aufsteigen (starkes Beben). Beim Sprint hinterlässt er Nachbilder und eine
  Bodenspur, am Ende ein Einschlag. Der Wirbelschlag erzeugt einen violetten Tornado, beim Münzregen fallen goldene Lichtstrahlen
  vom Himmel und jede Münze hinterlässt einen Riss.

**Finale – die Wächterin** (Sprungmarke „Finale · Die Wächterin“, 35 s, Steuerung gesperrt): gut 4 s nach dem Sieg schießt
aus dem Nullpunkt ein Licht heran: eine Ritterin in weiß-goldener Rüstung (nur etwas größer als die Spieler) mit geschlossenem
Topfhelm – ihr Gesicht sieht man nie, nur einen leuchtenden Sehschlitz, der beim Sprechen pulsiert –, Helmbusch und Flügeln,
Halsberge, doppelten Schulterstücken, Panzerhandschuhen, Beinschienen, Schwert an der Hüfte, Umhang, Schlüssel-Emblem auf der Brust und eigenem Jetpack. Sie bremst ab, landet in
Heldenpose und richtet sich auf. Ihre Sätze stehen in einer eigenen, blau-goldenen Sprechblase mit Porträt („Wächterin ·
Hüterin des Nullpunkts“): „Ihr habt es geschafft. Der Unbekannte ist fort – für immer.“, „Ich bin die Wächterin des Nullpunkts.
Er hält alle Realitäten der Münzen zusammen – jede Münzenwelt, die es gibt.“, „Doch seine Macht ist zu groß. Der Unbekannte
hat sie gespürt … und andere werden kommen.“, „Wir müssen den Nullpunkt verschließen, damit ihn niemand mehr missbrauchen kann!“,
„Nehmt diese Jetpacks. Wir fliegen hinein – gemeinsam!“ Dabei gestikuliert sie: breitet die Arme aus, legt die Hand auf die Brust,
wendet sich mit erhobenen Armen dem Nullpunkt zu, ballt die Faust und zeigt hinein. Über jedem Spieler
fällt eine Lichtsäule, ein Jetpack setzt sich auf den Rücken. Dann heben alle ab, und eine
Kamerafahrt begleitet die Formation an der Wächterin vorbei bis in den Nullpunkt, der immer heller aufflammt. Im Inneren wird
das Bild weiß – und geht nahtlos ins Nichts über.

**Das Nichts** (Sprungmarke „Das Nichts · Hinter dem Nullpunkt“): Aus dem Weiß öffnet sich ein Riss im Himmel, alle sinken
nacheinander mit den Jetpacks herab und landen in eigenen Posen (Knie am Boden, Hand aufgestützt), die Wächterin zuletzt in einer
Heldenlandung; danach dreht sie sich um und zeigt den Weg. Die Kamera fährt von oben herab, geht auf Bodenhöhe und steigt als Kran
über Weg, Säulen und Thron. Wächterin: „Wir sind durch … Das hier liegt hinter dem Nullpunkt.“ Der Ort ist dunkler und filmischer als vorher: Himmelskuppel, zwei riesige Ringe in der Ferne, ferne Lichtschächte,
schwebende Felsen, drei Nebelschichten, Staub in der Luft. Der Weg besteht aus schwach sichtbaren Steinplatten mit goldenen
Kanten, über die in Abständen eine Lichtwelle läuft.

- **Im Entstehen**: Das Nichts ist nie still. Schwebende Inseln zeichnen sich aus goldenen Lichtlinien, Funken ziehen sich
  zusammen, die Insel wird mit einem Aufblitzen fest (mit Kristallen, einem Bäumchen oder Münzen obendrauf) und zerfällt nach
  einer Weile wieder in Licht. Münzen verdichten sich aus Funken und treiben langsam zum Thron. Am Horizont drehen sich vier
  Wolkenwirbel mit warmem Kern, aus dem Funken steigen. Alle Partikel und Leuchteffekte sind weiß und gold, nichts Buntes.
- **Freie Zeit**: Nach der Landung kann man sich frei umsehen, so lange man will. Die Wächterin wartet auf dem Weg; erst
  wenn man zu ihr geht (oder nach zwei Minuten), beginnt ihre Rede.

- **Säulen** (vier, riesig): Schaft mit wandernden Runenbändern, Fresnel-Leuchten und einer goldenen Rinne zur Wegseite; Sockel
  aus Steinstufen mit leuchtendem Runenband und Goldrändern, oben eine Kristallkrone mit Lichtstrahl in den Himmel, zwei Runenringe
  kreisen. Die Kammer mit dem eingeschlossenen Inhalt sitzt jetzt tiefer (Höhe 17–53 statt hoch oben) und ist aus zehn Lamellen
  gebaut, dahinter ein Kern. Der Inhalt steckt in einem rauen, sechseckigen **Eisblock** (Raureif, feine Risse, Fresnel-Glanz).
- **Grau, bis abgestimmt wird**: Inhalt, Thema, Kern, Leuchten und Strahl jeder Säule sind grau. Je mehr Stimmen eine Säule hat,
  desto mehr Farbe kehrt zurück (Sättigung folgt dem Füllstand); die Gewinner-Säule leuchtet am Ende in voller Farbe.
- **Eigenes Thema je Säule**, das beim Reveal aus dem Nichts wächst: I · Neue Welt – drei kleine Planeten (einer mit Ring, einer
  mit Mond) kreisen auf leuchtenden Bahnen; II · Uraltes Ei – ein Brustkorb aus Knochenrippen und eine Wirbelsäule umklammern den
  Schaft und glühen im Herzschlag des Eis, Eierschalen-Splitter schweben herum; III · Die Klinge – sieben Schwerter stecken in
  den Stufen, ein Ring aus Klingen dreht sich um den Schaft, Eiskristalle kreisen; IV · Die Krone – ein Kronenreif mit Zacken
  und Edelsteinen sitzt über der Kammer, drei Goldringe drehen sich darüber, Edelsteinfunken kreisen. Auf dem Sockel jeder Säule
  sitzt zur Wegseite eine runde Symbolplatte (Weltkugel, Ei, Schwert, Krone).
- **Thron** (größer, 1,3-fach): Stufen aus Münzen mit violettem Teppich, Goldborte an jeder Stufenkante. Abgerundeter Goldsitz mit
  gepolstertem Samtkissen und acht Polsterknöpfen, eine Münzreihe an der Sitzfront. Armlehnen mit Goldwange, Münzstapel-Auflage und
  einer Schnecke (Volute) mit Münze vorne, oben ein heller Kristall. Gewölbte Goldlehne mit eingelassenem Samtfeld, eingefasst von
  Goldperlen, darin eine kleine Münze; zwei Säulen mit leuchtenden Kugeln, obendrauf die Zackenkrone, darüber die ∞-Münze.
  Hinter dem Thron zwei **Flügel aus großen Münzen** in Federreihen, die langsam atmen und sich beim Aufflammen weiter öffnen.
  Dazu Münzhaufen, kreisende Münzen, vier Münzkaskaden, zwei Feuerschalen und eine Lichtsäule auf dem Sitz.
- **Secret – der Funkspruch**: Es gibt keine Sprechblase und keine Szene mehr. Wer selbst zum Thron läuft, hört im Hintergrund
  immer deutlicher eine leise, verrauschte Stimme (Platzhalter aus Synthesizer-Formanten und Rauschen); im Takt der Silben flackert
  die ∞-Münze. Wer nicht hingeht, bekommt ihn nicht mit.
- **Die Wächterin** (27 s, Steuerung gesperrt): Die Wächterin führt die Gruppe den Weg entlang; sobald man weit genug gegangen ist,
  erklärt sie den Ort mit Gesten und eigenen Kameraeinstellungen (Nahaufnahme, Thron, Schwenk über die Säulen): „Seht euch um. Kein Wind,
  kein Laut … nur Licht.“, „Das hier ist das Nichts …“, „Es ist das Nichts … und die Entstehung …“, „Diese vier Säulen …“, „Ihr entscheidet …“.
- **Reveal** (30 s): Für jede Säule steigt ein Lichtband den Schaft hoch, dann fahren die Lamellen auseinander, abwechselnd in den Boden
  und in den oberen Ring (Lichtblitz, Schockwelle über den Boden, Funken, Beben, Akkord, die Spieler schirmen die Augen ab). Dahinter
  steht der Eisblock; er **taut von oben nach unten** auf (nasse, glänzende Schmelzkante, Tropfen fallen, Dampf steigt), ein Rest
  Eis bleibt unten liegen. Der Inhalt wird sichtbar, bleibt aber grau und bewegt sich erst, wenn er frei ist: I · Neue Welt,
  II · Uraltes Ei, III · Die Klinge, IV · Die Krone (Platzhalter). Die Kamera beginnt tief unten
  und kreist dann auf Kammerhöhe; die Wächterin hebt die Hand zur jeweiligen Säule. Zum Schluss steigt ein Kran über alles.
- **Erkundung vor der Abstimmung** (40 s): Man kann frei zu den Säulen laufen und sich die Inhalte ansehen. Die anderen
  Spieler wandern von Säule zu Säule. Dann öffnet die Abstimmung – Gong, ein Lichtband läuft alle Säulen hoch, der Thron
  flammt auf, Wächterin: „Jetzt! Legt die Hand an eure Säule.“
- **Abstimmung** (Sprungmarke „Abstimmung · Die vier Säulen“): zu einer Säule laufen, E drücken oder den Hand-Knopf antippen (nach der Stimme wird er zum Haken).
  Die Figur läuft die Stufen hoch und legt die Hand auf die Symbolplatte: Die Platte und die Runen leuchten auf, Funken sprühen,
  ein tiefer Ton. Goldene Energie windet sich in einer Spirale um die Kammer bis in die goldene Rinne, der Inhalt in der Kammer
  pulsiert. Danach tritt die Figur die Stufen wieder herunter. Die anderen Spieler machen es genauso an ihren
  Säulen. Keine Schilder und kein Panel: Den Stand zeigen nur die goldenen Rinnen an den Säulen. Die Stimmen der anderen Server sind in der Vorschau simuliert, die Gewichte der Säulen sind in jedem Durchlauf
  zufällig, damit mal die eine, mal die andere gewinnt.
- **Balken und Ströme**: In der goldenen Rinne steigen ständig Goldperlen zum Füllstand hoch – je mehr Stimmen gerade aus allen
  Servern kommen, desto dichter. Bei 25, 50 und 75 % läuft ein Goldring um die Säule und es klingt ein Ton. Auf den goldenen
  Strömen treiben Münzen zum Thron; erreicht ein Strom den Thron, flammt er mit Funken und einem Akkord auf.
- **Entscheidung** (Sprungmarke „Entscheidung · Der Münzfalter“): Es gewinnt die Säule, die zuerst **5.000 Stimmen** hat
  (Rinne voll); ist nach **45 Sekunden** keine so weit, gewinnt die höchste. Läuft gerade noch deine eigene Berührung, wartet die
  Entscheidung, bis deine Stimme gezählt ist. Die Gewinner-Säule flammt auf und bekommt ihre volle Farbe zurück. Die anderen drei **zerfallen nacheinander
  von oben nach unten**: Der Schaft löst sich in kleine Würfel mit glühender Kante auf, Stein- und Goldwürfel brechen ab, wirbeln
  nach außen und treiben nach oben weg, dazu Lichtstaub; Strahl, Leuchten und Ströme verblassen.
- **Der Münzfalter**: Farbige Lichtfunken strömen aus der Kammer der Gewinner-Säule und formen davor eine **Kristallpuppe** –
  ein facettierter Eistropfen mit einem Band aus Goldpunkten an einem goldenen Faden. Sie pulsiert dreimal wie ein Herzschlag,
  immer schneller und heller, zittert und **zerspringt in Zeitlupe** (Splitter, Münzen, Glitzer, Lichtstrahlen, Schockring). Der
  Falter hängt zuerst mit zusammengeklappten Flügeln da und **entfaltet sie langsam**, während ein Lichtimpuls von der Wurzel bis
  in die Spitzen durch die Adern läuft; die Kamera fährt dabei von der Seite um ihn herum auf seinen Rücken und zieht sich zurück.
  Mit ein paar kräftigen Schlägen hebt er ab. Vorder- und Hinterflügel sind gemalt: weiß-eisblau an der Wurzel, nach außen
  Kobaltblau und Violett, kristallene Facetten zwischen weißen Adern mit Goldkern, ein dunkler Rand mit weißen Punkten, je Flügel
  eine Goldmünze als Augenfleck, am Rand Kristallsplitter. Die Flügel schimmern je nach Blickwinkel in Regenbogenfarben, ein
  Lichtschein wandert über sie, einzelne Funkeln blitzen auf, die Spitzen biegen sich beim Schlag, Vorder- und Hinterflügel
  schlagen leicht versetzt. Der Körper: Brust aus facettiertem Kristall, Kopf mit dunkel glänzenden Augen, ein Hinterleib aus
  Münzen und Lichtperlen, der im Flügelschlag mitschwingt, ein goldener Rollrüssel, sechs Beine (im Flug angelegt, beim Schlüpfen
  und Landen ausgestreckt) und geschwungene goldene Fühler mit Münzspitzen, die mitwippen. Er wechselt zwischen Flatterschlägen und
  kurzen Gleitphasen mit ruhig gehaltenen Flügeln und fliegt in einer **Spirale** zu dir, legt sich in die
  Kurven (die Kamera neigt sich mit), hinter den Flügelspitzen ziehen **Lichtschweife**, er schüttelt blauen, violetten und goldenen
  Glitzer ab und verliert eine Spur kleiner Goldmünzen. Die Kamera bleibt erst bei der Säule, folgt ihm dann und schwenkt in einem
  Bogen über deine Schulter, zuletzt seitlich auf die Hand. Die anderen Spieler treten zurück und schauen zu, die Wächterin kniet
  schweigend. Er setzt sich auf deinen erhobenen Finger und öffnet und schließt langsam die Flügel. Die Kamera zoomt heran, die
  Zeit wird langsam, dein Finger berührt ihn, er klappt die Flügel zu und zerspringt in Kristallsplitter, Münzen und Glitzer, ein
  Schockring läuft über den Boden – Lichtblitz, Klang, und alles wird **weiß**. Während Entscheidung und Münzfalter sagt die
  Wächterin nichts.
- **Rückkehr** (Sprungmarke „Rückkehr · Zurück auf der Insel“): Aus dem Weiß tauchen alle hoch über dem Startpunkt der Insel auf
  und sinken an ihren Jetpacks langsam herunter (Gleitpose mit ausgebreiteten Armen, man kann schon lenken). Wer landet, wirbelt
  Staub auf und jubelt kurz, dann verschwinden die Jetpacks.
  Danach läuft man frei auf der Insel herum.
- Die filmischen Kamerafahrten sieht man in der Kamera „Fokus“ (Taste C); in „Frei“ bleibt die Kamera bei der Figur.

**Der Nullpunkt** (ab der Plattform weit entfernt im Hintergrund): eine riesige Kugel aus wirbelndem Plasma mit Strahlenkranz, Halo,
pulsierendem Herzschlag-Ring und Staubscheibe. 190 Münzen kreisen auf einer leuchtenden Bahn in Form einer liegenden Acht
(Lemniskate) um ihn, dazu 360 Funken. Beim Münzregen und in den Zwischensequenzen flammt er auf.

**Waffen-Vorschau** (`waffe.html`, Modell und Effekte in `waffe.js`, Klänge in `klang.js`, von beiden Seiten genutzt): der
*Siegelbrecher* auf einem Drehsockel mit Explosionsansicht und beschrifteten Teilen, „In der Hand“ an einer Figur, eine
Projektil-Teststrecke mit Zeitlupe und ein Bereich „Klang“ zum Anhören der einzelnen Töne.
- Modell: geschwungener Griff mit Rippen und beweglichem Abzug, Obsidian-Gehäuse mit gravierten Goldplatten, durch deren Runen Licht
  zur Mündung läuft, Kristallkern im runden Fenster, offene Trommel mit sechs Münzen, Lichtrohr im Goldkäfig, drei gravierte
  Runenringe, drei gebogene Klauen mit Kristallspitzen und Blitzen dazwischen, Energiezelle am Vordergriff.
- Schuss: Lauf gleitet zurück, Waffe kippt über eine Feder, Mündungsfeuer aus Stern, drei Flammen und Ring, Münze fliegt heraus.
  Dauerfeuer steigert die Rate von 6 auf 13 Schuss pro Sekunde; bei Hitze öffnen sich Kühlklappen, danach steigt Rauch auf.
  Bei voller Drehzahl ist jede achte Münze größer, heller und tiefer im Klang (gleicher Schaden).
- Treffer: Blitz, zwei Ringe, Funken zurück zum Schützen, die Münze zerspringt in goldene Splitter.
- Feste Teile gleichen Materials werden zu einem Netz verschmolzen (90 Zeichenaufrufe statt 93, bei 2,5-mal so vielen Dreiecken).

**Klang** (`klang.js`): alle Töne werden berechnet, es gibt keine Audiodateien. Rezepte (`KLANG.make`) mit mehreren Varianten je
Klang, dazu ein Mischpult (`KLANG.create`) mit Gruppen für Effekte, Waffe, Umgebung und Musik, eigenem Hall je Welt, Kompressor
und Begrenzer. Drache, Riese, Einschläge und Schüsse der anderen kommen aus ihrer Richtung und werden mit der Entfernung leiser
und dumpfer. Dazu Schritte, Sprung, Landung, Vögel (verstummen, wenn das Portal wächst), Herzschlag bei wenig Leben, Jetpack,
Flügelschläge und Silben unter den Dialogen. Die Kampfmusik (146 BPM, d-Moll, 16 Takte) hat vier Stufen: Zwischensequenz, Gesicht,
Drache, Riese; bei großen Explosionen tritt sie kurz zurück.

- **Nur Dialoge als Text**: Im Bild stehen keine großen Titel-Einblendungen mehr, kein Ladetext (nur ein Kreisel), keine
  Schilder an Säulen und Thron und keine Tafel über dem Portal. Geblieben sind die Dialoge, der Countdown-Banner, die Namen von
  Boss und Drache an ihren Lebensbalken, Steuerungs-Hinweise, Schadenszahlen, kleine Meldungen und die Namensschilder über den
  Spielern. Alle Knöpfe sind nur noch Symbole: Kamera, Ton, Vollbild, Springen, Feuer, Hand anlegen, Start (Play) und Neu
  starten; die Kapitel unter dem Bild sind Punkte (die Namen stehen im Ablauf darunter). Das Start-Panel hat keinen Text und
  keine Timer-Auswahl mehr.
- Laufen mit WASD, Maus ziehen zum Umsehen, Leertaste springen; auf dem Handy Joystick links und Umsehen rechts.
- Kamera im ganzen Event: standardmäßig frei (auch in Zwischensequenzen und Kamerafahrten: Maus ziehen kreist um die eigene Figur,
  Mausrad zoomt; wer nichts tut, wird langsam in Blickrichtung der Szene gedreht). Mit Taste C oder dem Kamera-Knopf oben rechts
  wechselt man auf Fokus, die Kinokamera; im Kampf richtet Fokus den Blick weich auf den Boss. Ein Hinweis „C Fokus: Kinokamera“
  erscheint zu Beginn jeder Sequenz.
- Die Figur bewegt sich mit: sie beschleunigt und bremst weich, beim Anlaufen lehnt sie sich nach vorn, beim Abbremsen kurz zurück und
  fängt sich mit den Armen, die Schrittweite wächst mit dem Tempo, in Kurven legt sie sich schräg,
  beim Sprung zieht sie im Steigen die Beine an und rudert im Fallen, bei der Landung federt sie in die Knie. Wippen und Vorlehnen beim Laufen, Arme hoch beim Sprung, Atmen im Stand, der Kopf folgt dem
  Portal. Bei der Öffnung schützt sie das Gesicht, im Sog stemmt sie sich dagegen und rudert mit den Armen.
- Die anderen Spieler beschleunigen und bremsen ebenfalls weich und laufen mit Schrittanimation zu ihren Plätzen, statt zu gleiten.
- Alle Bewegungen in den Zwischensequenzen sind langsam und schwer: Drehungen beschleunigen und bremsen weich, Arme und Beine
  folgen der Pose mit Verzögerung und flattern im Wind.
- Unter der Vorschau Sprungmarken zu jedem Abschnitt. Alle Töne sind mit Web Audio erzeugt (keine Dateien).
- Die Insel lädt `normal-teile.txt`, `normal-modelle.txt` und `sky/normal/` aus `lobby/` (im Artifact liegen sie unter `insel/`).

### Bildqualität

- **Bildkette (`POST`)**: Jede Szene wird mit Kantenglättung in ein HDR-Bild gerendert, danach folgen Umgebungsverdeckung, Leuchten in 6 Stufen, Lichtstrahlen, Tiefenunschärfe (nur in Sequenzen, nur der Hintergrund), Farbstimmung, Vignette und feines Korn. Die Werte je Welt stehen in `LOOK`.
- **Qualitätsstufen**: 2 (voll), 1 (Startwert auf dem Handy), 0 (sparsam). Läuft es zu langsam, geht die Stufe von selbst herunter, zuletzt sinkt die Auflösung auf 0,8. Ein auf 30 Bilder begrenztes Display zählt nicht als langsam. `window.__q` (0–2, vor dem Laden gesetzt) legt die Stufe zum Testen fest. Ohne Halbfloat-Unterstützung wird direkt gerendert, wie früher.
- **Umgebungslicht**: `envFor(welt)` malt je Welt einen kleinen Himmel und beleuchtet damit alle Materialien (Spiegelungen auf Münzen, Gold und Rüstung).
- **Himmel**: Die Nebel von Weltraum und Tunnel werden einmal in eine Würfeltextur gemalt (`bakeSky`), nur die Sterne laufen live. Neue Rauschhimmel ebenso einbacken, sonst kosten sie jedes Bild.
- **Figuren und Kulisse**: Figuren mit Haaren (`HAIR`), Gesicht, Ärmeln, Gürtel und Schuhen, Kanten über `rbox` gerundet. Geprägte Münzen, Felsen mit glühenden Adern (auch bei den Brocken des Riesen), schwebende Inselstücke mit Tannen im Tunnel, Marmorweg mit Goldadern im Nichts.
- **Zufall**: `rnd()` ist gemeinsam und gesetzt. Zusätzliche Aufrufe müssen `seed` sichern und zurücksetzen, sonst verschiebt sich die ganze Kulisse.

## Jadefest (`jadefest/`)

Event in einer eigenen Welt: Ein Torii-Portal führt in ein japanisches Dorf über den Wolken. Fünf Stände geben je drei
Quests (Suche, Rätsel, Prüfung), drei Hüter in Bambuswald, Quellenberg und Shogunburg je eine weitere (freiwillig, für
den Tempel nicht nötig). Jede Quest bringt Jademünzen für den Jade-Laden, jeder fertige Stand eine limitierte
Münze. Sind alle fünf Stände fertig, öffnet sich der Tempel: fünf Gaben finden, das Drachenritual rufen, die geheime
Münze „drache“ bekommen und eine eigene Münze wählen, die vielleicht die Mutation Drachenseele erhält.

| Regel | Wert | Wo ändern |
|---|---|---|
| Chance auf Drachenseele | 3 % je Ritual | `MutationsChance` in `Einstellungen` |
| Wert mit Drachenseele | ×25 | `MutationsFaktor` in `Einstellungen` |
| Rituale | 1 am Tag | `RitualeProTag` in `Einstellungen` |
| Geheime Münze | sicher beim ersten Ritual | `js/kern/regeln.js` |
| Neuer Ort entdeckt | 25 Jademünzen, einmal je Ort | `EVENT.entdeckerLohn` in `js/daten.js` |
| Sterne je Quest | 1 bis 3, nur Zierde | `sterne` in `js/daten.js` |

**Welt:** rund 44.000 Teile. In Roblox lädt das Modell „Dorf“ für jeden Gast ganz (`PersistentPerPlayer`), die Modelle
„Bambuswald“, „Quellenberg“ und „Burg“ kommen und gehen mit der Entfernung. Dafür muss `StreamingEnabled` an sein.
Tasten: K Weltkarte mit Schnellreise, Umschalt sprinten, J Questbuch, M Sammlung.

Die **Werkstatt** (Knopf mit den Reglern, nur in der Vorschau) springt zu Stand, Tempel und Laden, nimmt Name, Preis und
Text der acht Waren auf und lädt das Paket. Waren ohne Namen bleiben verhüllt und sind nicht zu kaufen.

**Nach Roblox:** Paket laden, entpacken, `Jadefest.rbxmx` im Workspace einfügen und in der Command Bar
`require(workspace.Jadefest.Installieren)()` ausführen. Die Schritte stehen auch in `LIES MICH.txt` im Paket.

| Ordner | Inhalt |
|---|---|
| `js/welt/`, `js/bau.js` | Welt als eine Liste von Roblox-Bauteilen, für Vorschau und Paket dieselbe |
| `js/kern/` | Spiellogik und Oberfläche, einmal geschrieben und nach Luau übersetzt |
| `js/spiel/`, `js/rendern/` | Nur Vorschau: Figur, Kamera, Klang, Zeichnen |
| `luau/` | Handgeschriebene Luau-Teile: Server, Speichern, Plattform |
| `js/export/` | Baut `.rbxmx` und `.zip` im Browser. `skripte.js` ist erzeugt, nicht von Hand ändern |
| `werkzeug/` | `baue-skripte.mjs` (nach jeder Änderung an `js/kern/`, `js/daten.js`, `js/effekte.js`, `js/klang.js`, `js/stoffe.js` oder `luau/`) und `baue-artifact.mjs` (eine Datei für das Artifact) |

## Der Ursprung (`prolog/`)

Film zur Vorgeschichte (2:41 min, 1600 × 680, 24 Bilder/s, 29 Einstellungen, ohne Text bis auf den Titel am Ende): Ein
vermummter Wanderer mit Maske und leuchtenden Gläsern zieht durch eine riesige Welt, über eine alte Hängebrücke und durch
einen Sturm, bis er eine Münze in Form einer Unendlichkeit findet. In seinem Turmlabor untersucht er sie mit Lupe, Feder,
Feuer, Wasser und Strahlen. Ein Versuch gerät außer Kontrolle, die Münze zerspringt in Millionen kleiner Münzen und fliegt
ins All.

- `ursprung.mp4` ist der fertige Film (`bilder/` = Szenenbilder, benannt nach der Startsekunde), `index.html` zeigt ihn mit
  Sprungmarken zu den Szenen.
- `quelle/` enthält alles, woraus der Film entsteht (three.js 0.170). Drehbuch, Schnitt und Kamera stehen in `film.js`.
  - Der Mann: `figur.js` (Körper, Gang, Nachbewegungen), `gewand.js` (Ärmel, Hose, Kapuze, Schal), `form.js` (Handschuhe mit
    beweglichen Fingern, Stiefel, Tasche), `stoff.js` (Stoffsimulation für Umhang, Mantel und Schal).
  - Die Reise: `welt.js`, `schlucht.js` (Hängebrücke), `wetter.js` (Nebelmeer, Wolken, Regen, Blitze), `wesen.js` (Himmelsrochen
    und die mechanische Eule).
  - Das Labor: `labor.js` (Maschine), `einrichtung.js` (Raum), `tisch.js` (Arbeitstisch mit Zeichnung, Brenner und Wasserglas).
  - Die Unendlichkeitsmünze: `muenze.js`. `lebe()` steuert das Licht, das durch die Schleife läuft (`strom`, `lauf`), die Welle im
    Band, die Lichtfäden und die Funken; `schwung()` ist eine Drehung, die leicht überschwingt und auspendelt.
  - Das Finale: `muenze.js`, `knall.js`, `all.js`. Himmel, Materialien und Nachbearbeitung: `kern.js`.
  - Jedes Bild hängt nur von der Filmzeit ab, auch der Stoff rechnet in festen Schritten. Die Bewegungsunschärfe entsteht aus 2
    bis 16 Zwischenbildern (`UNSCHARF` in `film.js`), am meisten beim Zerspringen und beim Flug durchs All.
  - `quelle/film.html?live` spielt den Film direkt im Browser (braucht eine starke Grafikkarte), `film.html?t=42` zeigt ein
    einzelnes Bild.
  - Ton: `ton.py` (Partitur, Geräusche, Mischung) mit den Klängen aus `klang.py` (Orchester, Chor, Trommeln). Alles ist
    errechnet (numpy, scipy), ohne fremde Aufnahmen.
- Neu rendern (Node mit Playwright, `THREE_DIR` = entpacktes npm-Paket `three@0.170.0`), aus `prolog/quelle/`:

  ```bash
  for i in 1 2 3 4; do node render.mjs bilder 0 3870 1 1600 & done; wait   # die Prozesse teilen sich die Einstellungen auf
  node render.mjs . --marken
  python3 ton.py marken.json ton.wav
  V="-c:v libx264 -preset veryslow -b:v 1466k -maxrate 6500k -bufsize 13000k -aq-mode 3 -level:v 4.0 -vf hqdn3d=2.5:2:5:4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709"
  ffmpeg -framerate 24 -i bilder/%05d.jpg $V -pass 1 -an -f null -
  ffmpeg -framerate 24 -i bilder/%05d.jpg -i ton.wav $V -pass 2 -af "volume=-1.5dB,aresample=192000,alimiter=limit=0.74:attack=3:release=60:level=false,aresample=44100" -c:a aac -b:a 160k -movflags +faststart ../ursprung.mp4
  ```

  Schnelle Vorschau ohne Bewegungsunschärfe: `RUHIG=1 node render.mjs vorschau 0 3870 3 480` rechnet jedes dritte Bild in klein.

## Lobby & Spiel (`lobby/`)

Spielbare Vorschau, die als Artifact entstanden ist; „Spiel öffnen“ auf der Startseite führt hierher. Ablauf: Ladebildschirm
in der Mystery-Galaxie (Münzen füllen den Balken, Geheimtipps mit Codes), dann der Startbildschirm mit Münz-Logo und
Startmusik „Coinmaster Adventure“ (ohne Event-Shops; im Hintergrund laufen alle 30 Welten nacheinander in echtem 3D,
zuerst der Spawn, mit kreisender Kamera und Überblendung alle 8 Sekunden), dann die Spawn-Animation (Lichtsäule, Fall, Landung mit Staubring,
Kameraflug in die Ego-Perspektive) direkt in den 3D-Spawn.

- **Spawn in 3D:** kommt live aus `roblox/js/worldParts.js` (`worldToParts(worldById.spawn)`), mit Portalhallen, Shops und
  Deko. Im Spawn erscheinen keine Münzen. Der Ladebalken bleibt bei 99 %, bis der Spawn gebaut ist.
- **Portale:** Jedes Portal, das man nicht besitzt, ist ausgegraut und mit Kette und Schloss verschlossen. Läuft man
  hindurch, öffnet sich das Kaufen-Fenster (Preis und Währung aus `welten/js/worlds.js`); gekaufte Portale werden farbig
  und bringen einen per Laufen oder „Hinreisen“ in die Welt. „Zum Spawn“ oben bringt einen zurück.
- **Welten:** Normal ist die echte Roblox-Insel (`normal-teile.txt`), alle anderen Welten kommen aus `welten/js/worlds.js`.
  Feste Münzen und Teleport-Flächen der Inseln sind ausgeblendet; die Spawn-Flächen sind unsichtbar und ohne Kollision.
  Auf der Insel erscheinen zufällig verteilte Münzen auf freiem, trockenem Boden rund um den Spieler.
- **Skilltree** (Knopf „Skills“, Taste K): der große Zauberwald mit allen fünf Bäumen aus `spiel/js/skills.js` im Vollbild
  (Ziehen, Mausrad oder + / − zum Zoomen, Karte mit Preis und „Lernen“). Alte Lobby-Skills wurden beim ersten Start mit
  dem neuen Spielstand erstattet.
- **Wiedergeburt** (Knopf „Rebirth“, Taste B): möglich ab 1 Mio. Moneten × 4ⁿ, ab der 8. Wiedergeburt nur noch + 5 % (wie `REBIRTH` in `welten/js/worlds.js`) **und**
  mindestens min(10 + 5n, alle) Münzen im Index. Das Fenster zeigt beide Balken. Ab 100 Wiedergeburten gibt es die Supernova.
- **Nach der ersten Supernova:** erst dann erscheinen die Sternentor-Halle (Planet 5), die Edelstein-Taschen im Spawn,
  Diamantstaub und Essenz oben im HUD und der Edelstein-Reiter in der Tasche.
- **Animationen** (`js/effekte.js`, `css/effekte.css`, eigene Bühne mit three.js über dem Spiel): Beim Münzfund lädt sich eine
  „?“-Münze Stufe für Stufe auf und platzt zur echten Münze mit ihrem Motiv aus `muenzen/js/emblems.js` auf, je seltener, desto
  länger (etwa 1 bis 4 s) und mit mehr Effekten; Mutationen bringen eigene Funken mit. Eier fallen herein, reißen in drei Schlägen
  auf (das Licht verrät die Seltenheit) und platzen, das Tier springt heraus. Dazu eigene Szenen für Wiedergeburt und Supernova,
  Einsammeln mit Flug zur Figur und zur Tasche, Levelaufstieg, zerspringende Ketten beim Portalkauf, Sterntunnel beim Reisen
  und weiche Bewegungen der Figur. Tippen, Enter oder Esc überspringt. „Animationen sparen“ lässt den Aufbau weg, „Effekte“
  aus oder Grafik „Niedrig“ zeigt weniger Funken; bei reduzierter Bewegung im System erscheint gleich das Ergebnis.
  `Effekte.schluepfen({ …, modell: url })` zeigt statt der Blockfigur ein GLB-Modell.
- Dazu HUD mit Menü, Wetter und Mutationen, Index, Tasche, Robux-Shop, 13 Ränge mit Titeln, Event-Pass (Schalter „Event
  läuft“ in Optionen → Spiel), tägliche Belohnung, News, Codes und frei belegbare Tasten für Tastatur, Maus und Controller.
  Der Spielstand liegt nur im Browser.

Das Seitenmenü lässt sich mit der Lasche rechts daneben oder mit Taste M einklappen; der Zustand bleibt gespeichert.

- `index.html`: die ganze Seite. `ladebildschirm.html`: der Ladebildschirm allein, in Schleife.
- `js/ladeicons.js` zeigt im Ladebildschirm zu jedem Schritt ein animiertes Icon und neben dem Text eine drehende
  Münze, für beide Seiten. Die Bilder in `ladeicons/` sind Tafeln mit je 16 Bildern (4 × 4). Läuft ein Event
  (`js/eventzeiten.js`), dreht sich dessen Münze aus `ladeicons/muenzen/`.
- `normal-teile.txt`: alle sichtbaren Teile aus `Insel_Normal.rbxmx` als Base64-Binärdaten (Lage, Größe, Drehung, Farbe,
  Form). `normal-modelle.txt`: die 26 Modelle der Insel aus `assets/modelle/bibliothek.glb` (gekürzt, Base64).
- `sky/`: zugeschnittene Himmelsbilder aus `assets/himmel/`. `startmusik.mp3`: Startmusik (128 kbit/s).
