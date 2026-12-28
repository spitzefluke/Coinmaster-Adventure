# Pet-Modelle: Blender → Roblox Studio

Alle 99 Haustiere als echte 3D-Modelle. Grundlage sind die Designs aus der Pet-Werkstatt: Stil wie Studded Pets,
runde Formen, große Glanzaugen und Details je nach Seltenheit. Namen, Eier und Seltenheiten sind dieselben wie in
`haustiere/js/pets.js`.

## Inhalt

```
Blender/
  Coinmaster_Pets.blend        Gesamt-Projekt: Collection Pets > <Ei>Egg > <Name>, Raster (Zeile = Ei, Spalte = Seltenheit)
  Pets/<Ei>Egg/<Name>.blend     ein Pet pro Datei, eigene Collection, Textur gepackt
  Materials/Pet_Materialien.blend   Material-Vorlagen: Palette, Palette Metall, Leuchten (Neon), Glas
  Textures/<Ei>Egg/<Name>.png   Farbpalette je Pet (jede Fläche zeigt auf ein Farbfeld)
  Renders/<Ei>Egg/<Name>.png    Render-Vorschau je Pet (Cycles), Renders/Alle_Pets.png = alle auf einem Bild
  Export/<Ei>Egg/<Name>.fbx     für Roblox Studio, Textur eingebettet
  Export/Uebersicht.md / .csv   Pet, Ei, Seltenheit, Blender-Datei, FBX-Datei, Dreiecke, Meshes, Größe
  Export/PetRigData.lua         Größe und Gelenke je Pet (Studs)
  Roblox/PetImport.lua          Befehlsleisten-Skript: richtet die importierten Pets in ReplicatedStorage ein
  Roblox/PetTest.lua            Befehlsleisten-Skript: prüft alle Pets und baut einen Schaukasten
  Roblox/PetTestClient.lua      LocalScript: Pets folgen dir im Spieltest (P/O)
  Quelle/pet-werkstatt.html     Pet-Werkstatt: Bauplan-Code (Quelle der Modelle), zeigt auch die Blender-Modelle und Renders
  Scripts/                      die Pipeline (siehe unten)
```

Eier: NormalEgg, WaldEgg, EisEgg, EngelEgg, GalaxieEgg, CandyEgg, AdminEgg, ReleaseEgg, AtlantisEgg, LavaEgg,
CartoonEgg. In Dateinamen fehlen Zeichen, die Windows nicht erlaubt („Error 404: Pet nicht gefunden“ heißt als Datei
„Error 404 Pet nicht gefunden“). In Roblox heißt das Modell wieder genau wie im Katalog.

## Technische Daten

- **Maßstab:** 1 Blender-Einheit = 1 Stud. Der Common-Hund ist gut 3 Studs hoch, die Titanen gut 7 Studs (ein Spieler ist 5).
- **Ausrichtung:** Im FBX ist Y oben und das Pet schaut nach −Z, wie die Vorderseite in Roblox (LookVector).
- **Root:** Ein unsichtbarer Quader in Größe des Pets. Seine Unterseite steht auf dem Boden, seine Mitte ist der Drehpunkt.
  Das ist dieselbe Regel, die PetBuilder und HatchFx schon voraussetzen.
- **Meshes je Pet** (im Schnitt 6), getrennt nach beweglichem Teil (Body, Head, WingL, WingR, Tail, ArmL, ArmR,
  Tentacle1…8) und Material:
  - `<Teil>_Solid`: Palettentextur
  - `<Teil>_Metal`: Palettentextur, spiegelt in Roblox
  - `<Teil>_Glow_<rrggbb>`: wird in Roblox Neon in dieser Farbe
  - `<Teil>_Glass_<rrggbb>_<nn>`: Glas, nn = Deckkraft in Prozent
- **Polygone:** zusammen 581.504 Dreiecke, im Schnitt 5.873 pro Pet, höchstens 9.970. Große, runde Teile sind
  vereinfacht (Blender Decimate), kleine Details wie Augen und Schmuck nicht. Damit liegen alle Pets deutlich unter der
  Roblox-Grenze von 20.000 Dreiecken pro Mesh.
- **Texturen:** eine kleine Palette pro Pet (64 × 64 px, Pixel-genau). Sie ist im FBX eingebettet, in die .blend-Dateien
  gepackt und liegt zusätzlich unter `Textures/`. Es fehlen also keine Dateien.

## In Roblox Studio einrichten

1. **Importieren:** Datei > 3D importieren (File > Import 3D). Die FBX-Dateien aus `Export/<Ei>Egg/` auswählen (mehrere
   oder alle auf einmal) und importieren. „Texturen importieren“ angeschaltet lassen. Die Modelle landen im Workspace.
2. **Einrichten:** Den Inhalt von `Roblox/PetImport.lua` komplett in die Befehlsleiste kopieren (Ansicht > Befehlsleiste)
   und Enter drücken. Das Skript macht für jedes Pet Folgendes:
   - Es legt das Modell nach `ReplicatedStorage > Pets > <Ei>Egg > <Name>`.
   - Es bringt das Pet auf die richtige Größe, egal mit welcher Einheit importiert wurde.
   - Root wird PrimaryPart, der Pivot liegt im Ursprung.
   - Es setzt Neon und Glas, legt Motor6D an die Gelenke und fügt einen AnimationController mit Animator hinzu.
   - Es setzt die Attribute PetId, Egg, Rarity und Float.
   - Es fügt Effekte nach Seltenheit hinzu: ab Epic Licht, ab Legendary Funkeln, ab Divine Lichtkugeln, Celestial Sterne,
     Secret Regenbogen. Cartoon-Pets bekommen eine schwarze Kontur (Highlight).

   Das Skript darf mehrmals laufen. Was noch fehlt, steht am Ende in der Ausgabe.
3. **Fertig:** `PetBuilder` sucht Modelle jetzt zuerst im bisherigen Ordner „Haustiere“ und dann in `ReplicatedStorage > Pets`.
   Schlüpf-Animation und Inventar-Vorschau zeigen damit automatisch die neuen Modelle. Die Neon-Kugel erscheint nur
   noch für Pets, die noch nicht importiert sind.

## In Studio testen

1. **Prüfen** (nach dem Import, Befehlsleiste): `Roblox/PetTest.lua` einfügen, Enter. Das Skript prüft jedes Pet:
   - Root, Höhe, Boden, Texturen, Motor6D, Kollision
   - ob `PetBuilder` die Modelle findet

   Danach baut es vor der Kamera einen Schaukasten mit allen Pets: eine Zeile pro Ei, eine Spalte pro Seltenheit,
   Namen darüber. Mit F springt die Kamera hin. Die Ausgabe nennt fehlende Pets und Probleme, auffällige Pets haben ein ⚠.
   Zum Aufräumen `Workspace > PetTestShowcase` löschen.
2. **Im Spiel** (Folgen und Animation): `Roblox/PetTestClient.lua` als LocalScript nach
   `StarterPlayer > StarterPlayerScripts` legen und Play drücken. Drei Pets folgen dir, P zeigt die nächsten drei,
   O entfernt sie. Danach das LocalScript wieder löschen.

Beide Skripte brauchen den aktuellen Installer von der Roblox-Seite. Er bringt PetBuilder, PetFollow und PetAnimate mit.

**Animation:** `PetAnimate.Play(model)` lässt Flügel schlagen, den Schweif wedeln, den Kopf nicken und Tentakel schwingen.
Es nutzt die Motor6D, ein Heartbeat reicht für alle Pets. Eigene Animationen laufen über den Animator.

**Folgen:** `PetFollow.Add(player, model)` lässt ein Pet dem Spieler folgen:
- weich gedämpft, unabhängig von der Bildrate
- per Raycast auf dem Boden, schwebende Pets etwas darüber
- Blick in Laufrichtung, kleiner Hüpfer beim Laufen

Das Spiel hat noch kein Ausrüsten von Pets. Deshalb ist PetFollow fertig, aber noch nirgends aufgerufen.

## Pipeline neu laufen lassen

Braucht Node mit Playwright, three.js r128 als npm-Paket und Blender 5 (oder `pip install bpy` mit Python 3.11).

```bash
node Blender/Scripts/export_from_werkstatt.js Blender/Quelle/pet-werkstatt.html <three-paket> <glb-ordner>
python Blender/Scripts/build_pets.py <glb-ordner> Blender        # .blend, Texturen, FBX, Übersicht
python Blender/Scripts/assemble_project.py Blender               # Coinmaster_Pets.blend, Materialbibliothek
python Blender/Scripts/check_fbx.py Blender                      # prüft alle FBX
python Blender/Scripts/render_pets.py Blender                    # Renders und Gesamtbild
python Blender/Scripts/make_roblox_import.py Blender             # Roblox/PetImport.lua, PetTest.lua, PetTestClient.lua
python Blender/Scripts/export_web.py Blender <ordner>           # GLB, Renders und blender.json für die Pet-Werkstatt
```

`build_pets.py` und `render_pets.py` nehmen auch einzelne Pet-Ids (z. B. `normal-hund,eis-eisdrache`), um nur diese neu zu bauen.

## Grenzen

- Die Modelle werden aus den Bauplänen der Pet-Werkstatt erzeugt (abgerundete Grundformen, Kugeln, Kegel, Flügel aus
  Knochen und Flughaut). Sie sind nicht von Hand gesculptet.
- Die Felloptik kommt aus Form und Farbe, nicht aus Haar-Geometrie.
- Partikel und Licht entstehen in Roblox durch das Import-Skript, sie stecken nicht im FBX. In ViewportFrames (Inventar)
  zeigt Roblox keine Partikel und kein Licht.
- Der Import in Roblox Studio konnte hier nicht ausprobiert werden, weil Studio nur unter Windows und macOS läuft.
  Geprüft ist: Jede FBX-Datei wurde wieder eingelesen und kontrolliert (Root auf dem Boden, Maße, Blickrichtung,
  Meshes, Dreiecke, eingebettete Textur), und alle Luau-Skripte kompilieren fehlerfrei.
