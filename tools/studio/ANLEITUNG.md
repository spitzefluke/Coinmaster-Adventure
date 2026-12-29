# Übertragung in dein bestehendes Roblox-Spiel

Paket vom 28.12.2026 mit Haustieren, neuen Welten, Animationen und den neuen Icons (Änderungen 124 bis 127).
**In Roblox Studio ist noch nichts davon getestet.** Deshalb zuerst sichern und erst veröffentlichen, wenn alles läuft.

## Vorher: Sicherung

1. Dein Spiel in Roblox Studio öffnen. Play muss gestoppt sein.
2. **Datei > In Datei speichern unter** (File > Save to File As) und die Datei zum Beispiel `Sicherung-29-12.rbxl` nennen.
   Damit kommst du immer zum alten Stand zurück.
3. Bis zum Schluss nicht auf „Veröffentlichen“ (Publish) klicken.

## Was der Installer ersetzt

| Wird ersetzt | Bleibt |
|---|---|
| der ganze Ordner `ReplicatedStorage > CoinmasterAdventure` | deine Welten, auch die Gartenwelt |
| `ServerScriptService > CoinmasterServer` | Skripte mit anderen Namen, zum Beispiel `GartenShop` oder `CoinmasterGartenBereiche` |
| alle Skripte, die der Installer schon früher angelegt hat (`CoinmasterShop`, `CoinmasterUI`, `CoinmasterData` und so weiter) | die gespeicherten Spielstände der Spieler |

**Eigene Änderungen in ersetzten Skripten gehen dabei verloren.** Damit du sie wiederfindest, kopiert der Installer vorher
alles nach `ServerStorage > CoinmasterSicherung_<Datum>`. Diese Dinge holt er danach von selbst zurück:

- die Garten-Skripte, falls du sie im Insel-Editor angepasst hast
- Bild-IDs für Icons, Skill-Icons, Münz-Motive und Auras
- Robux-Produkte, Gruppen-Id und Admins
- eigene Module in den beiden Ordnern

Alles andere, was du in diesen Skripten selbst geändert hast, müssen wir aus der Sicherung von Hand übernehmen.

## Schritt für Schritt

Zuerst `Studio-Paket.zip` entpacken. Die Dateien sind nummeriert.

**1. Installer**
- Ansicht > Befehlsleiste (View > Command Bar) und Ansicht > Ausgabe (View > Output) einschalten.
- `1-Installer.lua` mit einem Texteditor öffnen, alles kopieren, in die Befehlsleiste einfügen, Enter.
- In der Ausgabe steht am Ende „Schritt 1 fertig“. Orange Zeilen mit `[Coinmaster]` bitte an mich schicken.

**2. Modelle**
- „Import 3D“ öffnen, `2-bibliothek.glb` wählen, nichts zusammenfassen, importieren.

**3. Haustiere**
- Genauso mit `3-haustiere.glb`. Umbenennen und verschieben musst du nichts, das macht Schritt 5.

**4. Neue Welten**
- Im Explorer Rechtsklick auf Workspace > „Insert from File“, `4-NeueWelten.rbxmx` wählen.
- Die Datei ist über 100 MB groß, Studio braucht dafür einen Moment.
- Drin sind nur die neun Welten im Juwelnebel, weil sich nur diese geändert haben.

**5. Einräumen**
- `5-Einraeumen.lua` genauso wie den Installer in die Befehlsleiste kopieren, Enter.
- Das Skript legt Modelle und Haustiere an ihren Platz und tauscht die neun Welten aus. Die alten liegen danach in
  `ServerStorage > CoinmasterAlteWelten`.
- Am Ende steht „Alles eingeräumt“. Fehlt etwas, steht dort, welche Datei. Das Skript darf mehrmals laufen.

**6. Testen (Play)**
- [ ] Das Spiel startet, in der Ausgabe stehen keine roten Fehler.
- [ ] Moneten, Münzen und Eier sind noch da.
- [ ] Ein Ei aus dem Inventar schlüpfen lassen: Das Ei steht vor dir, danach springt ein echtes Tier heraus.
- [ ] Tiere im Eier-Laden und im Inventar schauen nach vorn, sind bunt und nicht zu groß.
- [ ] In eine Welt im Juwelnebel reisen, zum Beispiel ins Quarzfeld: Das Lager steht dort, du landest auf der Plattform.
- [ ] Kristalle in der Amethystgrotte, Torii und Pagoden im Jadetempel sind da.
- [ ] Einstellungen > Mitwirkende zeigt die Namen der Modell-Urheber (wegen der Lizenz Pflicht).
- [ ] Garten und Gartenwelt funktionieren wie vorher.

**7. Ladebildschirm mit den neuen Icons (wenn sie dir gefallen)**
- Im Ordner `6-ladebildschirm` liegen sechs Bilder und `Lademuenze.client.lua`.
- Ansicht > Asset-Manager > Bilder importieren: die sechs Bilder hochladen. Danach bei jedem Rechtsklick > ID kopieren.
- Unter `ReplicatedFirst` ein **LocalScript** anlegen und den Text aus `Lademuenze.client.lua` hineinkopieren.
- Oben im Skript jede `0` in `rbxassetid://0` durch die passende ID ersetzen: zuerst `0-muenze.png`, dann `1-spawn.png` bis
  `5-spielstand.png` in dieser Reihenfolge.
- Play drücken. Der Ladebildschirm läuft gut 9 Sekunden. Wenn Bilder fehlen, stimmt eine ID nicht oder Roblox prüft das Bild noch.

**8. Spiel-Icon**
- Das Bild `spiel-icon.png` aus dem Ordner `7-spiel-icons` lädst du auf create.roblox.com bei deinem Spiel als Icon hoch.
- Dort liegen auch die Versionen für Silvester und die anderen Feste. Alle Icons mit Countdown sind in `alle-icons.zip` im Projekt.

**9. Fertig**
- Erst wenn alles passt: Datei > Auf Roblox veröffentlichen.
- Später kannst du `CoinmasterAlteWelten` und `CoinmasterSicherung_…` löschen, sie machen die Datei groß.

**Wenn etwas schiefgeht:** nicht veröffentlichen und die gesicherte `.rbxl` öffnen.

## Was davon nach Roblox gehört

| Kommt morgen in dein Spiel | Gibt es nur in der Browser-Lobby |
|---|---|
| neun Lager im Juwelnebel, Kristalle, Torii, Pagoden | Abenteuer-Portal mit den 25 Bereichen |
| 3D-Modelle für alle 99 Haustiere | Event-Termine und das Öffnen und Schließen der Events |
| Schlüpf-Animation vor der Figur | die Szenen für Münzfunde, Wiedergeburt und Supernova |
| günstigere Wiedergeburten ab der achten, damit die Supernova erreichbar ist | Portal-Event und Admin gegen Admin |
| besserer Schutz der Server-Skripte gegen Schummeln und Überlastung | Belohnungen aus den Events, Film, Münzlabor, Voxel-Pets, Generator für Update-Icons |

Portal-Event und Admin gegen Admin gibt es bisher nur als Browser-Vorschau. Für Roblox müssten sie erst gebaut werden.

## Ordner „spaeter“ (morgen nicht nötig)

- **Jadefest-Roblox.zip:** eigenes Paket mit Anleitung, über 44.000 Teile. Das Event ist darin ausgeschaltet und endet am
  14.02.2027. Am 05.02. in `ReplicatedStorage > Jadefest > Einstellungen` `Offen = true` setzen und veröffentlichen.
  Von allein öffnet es nicht.
- **bilder:** Icons, Skill-Icons und Münz-Motive, nur falls du sie noch nie hochgeladen hast.

Nicht im Paket: die 99 Blender-Pets (die Haustiere aus Schritt 3 ersetzen sie) und die
neue Seite für Update-Icons, die läuft nur im Browser.
