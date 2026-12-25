// Alle Inhalte des Jadefests an einer Stelle: Texte, Belohnungen, Orte, Rätsel, Münzen, Laden.
// Die Vorschau liest diese Datei direkt, das Roblox-Paket bekommt daraus das Modul "Daten".

export const EVENT = {
  name: 'Jadefest', untertitel: 'Das Dorf über den Wolken', kanji: '翡翠祭',
  tagesfaktor: 0.25,        // Lohn beim Wiederholen einer fertigen Quest (einmal am Tag)
  mutationChance: 0.03,     // Chance auf die Mutation beim Ritual
  mutationFaktor: 25,       // Wert-Faktor der Mutation Drachenseele
  ritualProTag: 1,          // so oft darf man das Ritual am Tag machen
  ritualLohn: 200,          // Jademünzen für jedes Ritual
  itemLohn: 50,             // Jademünzen für jede gefundene Gabe
};

// Reihenfolge = Reihenfolge der Siegel am Tor
export const GEBER = [
  { id: 'akari', name: 'Akari', titel: 'Laternenmeisterin', kanji: '灯', farbe: '#ff8a3a', muenze: 'licht',
    gruss: 'Da bist du ja! Das Jadefest beginnt, aber meine Laternen wollen heute nicht brennen. Hilfst du mir?',
    wieder: 'Hörst du, wie die Laternen summen? Es gibt noch etwas zu tun.',
    fertig: 'So hell war das Dorf noch nie! Hier, das Ewige Licht. Diese Münze gibt es nur auf diesem Fest.',
    ende: 'Deinetwegen leuchtet heute Nacht jede Gasse. Danke!',
    quests: [
      { id: 'lichter', art: 'suche', titel: 'Verirrte Lichter', lohn: 40, ziel: 8, einheit: 'Glühwürmchen',
        text: 'Acht Glühwürmchen sind aus meiner großen Laterne entwischt. Geh langsam auf sie zu. Wer rennt, verscheucht sie!', kurz: 'Fang acht Glühwürmchen. Renne nicht, sonst fliehen sie.' },
      { id: 'lied', art: 'raetsel', titel: 'Das Lied der Laternen', lohn: 60, ort: 'lied', runden: 5, start: 3, leben: 3,
        text: 'Im Laternengarten singen fünf Steinlaternen. Hör genau hin und spiel ihr Lied nach. Jede Runde wird es länger.', kurz: 'Geh in den Laternengarten und spiel das Lied nach.' },
      { id: 'daecher', art: 'pruefung', titel: 'Lauf über die Dächer', lohn: 100, ziel: 10, einheit: 'Dachlaternen', zeit: 24, plus: 6,
        text: 'Zehn Dachlaternen müssen brennen, bevor deine Glut verlischt. Jede Laterne schenkt dir neue Zeit. Die schwebenden Laternen tragen dich!', kurz: 'Entzünde alle Dachlaternen, bevor die Glut verlischt.' }] },
  { id: 'hayato', name: 'Hayato', titel: 'Klingenschmied', kanji: '刀', farbe: '#c9d8ea', muenze: 'klinge',
    gruss: 'Hm. Du hast ruhige Hände. Genau die brauche ich heute.',
    wieder: 'Stahl wartet nicht. Bist du bereit?',
    fertig: 'Ein sauberer Schnitt. Die Klinge im Mondlicht gehört jetzt dir.',
    ende: 'Meine Schmiede steht dir immer offen.',
    quests: [
      { id: 'scherben', art: 'suche', titel: 'Die zerbrochene Klinge', lohn: 40, ziel: 6, einheit: 'Splitter',
        text: 'Meine beste Klinge ist zerbrochen. Sechs Splitter liegen im Dorf verstreut. Sie blitzen nur alle paar Sekunden auf. Augen auf!', kurz: 'Finde sechs Splitter. Achte auf das kurze Blitzen.' },
      { id: 'siegel', art: 'raetsel', titel: 'Siegel der Klans', lohn: 60, ort: 'hayato:vor', ringe: 4, stufen: 8, mischen: 11, zuege: 30,
        text: 'Die Truhe des Klans hat vier Ringe. Drehst du einen, dreht sich der nächste mit. Bring alle Goldmarken nach oben.', kurz: 'Öffne die Klantruhe an Hayatos Stand.' },
      { id: 'iaido', art: 'pruefung', titel: 'Iaidō: ein Schlag', lohn: 100, ort: 'hof', leben: 3, fenster: [620, 580, 540, 500, 460, 420, 390, 360], finten: [0, 0, 1, 1, 2, 1, 2, 3],
        text: 'Ein Schlag, kein zweiter. Zieh erst, wenn das Zeichen 斬 erscheint. Lass dich von falschen Zeichen nicht täuschen.', kurz: 'Geh auf den Übungshof und zieh im richtigen Augenblick.' }] },
  { id: 'nami', name: 'Nami', titel: 'Koi-Hüterin', kanji: '鯉', farbe: '#4ad0dc', muenze: 'koi',
    gruss: 'Psst, die Kois schlafen noch. Der Fluss hat mir schon von dir erzählt.',
    wieder: 'Das Wasser ist heute unruhig. Magst du mir helfen?',
    fertig: 'Ein Koi ist das Himmelstor hinaufgeschwommen. Er lebt jetzt in deiner Münze.',
    ende: 'Der Fluss kennt deinen Namen. Komm bald wieder!',
    quests: [
      { id: 'perlen', art: 'suche', titel: 'Perlen der Flussgeister', lohn: 40, ziel: 7, einheit: 'Perlen',
        text: 'Die Flussgeister haben sieben Perlen verloren. Sieh im Fluss, an den Ufern und in den Teichen nach. Blasen verraten sie.', kurz: 'Suche sieben Perlen im Wasser. Folge den Blasen.' },
      { id: 'wasser', art: 'raetsel', titel: 'Der Lauf des Wassers', lohn: 60, ort: 'nami:vor', feld: 5, zeit: 100,
        text: 'Der Drachenbrunnen ist trocken. Dreh die Bambusrohre, bis das Wasser von der Quelle bis zum Brunnen fließt.', kurz: 'Leite das Wasser an Namis Stand zum Brunnen.' },
      { id: 'fische', art: 'pruefung', titel: 'Goldfische schöpfen', lohn: 100, ort: 'nami:vor', ziel: 10, einheit: 'Goldfische', zeit: 45, schoepfer: 3,
        text: 'Halte den Papierschöpfer nur kurz ins Wasser, sonst reißt er. Und Finger weg von den schwarzen Kois!', kurz: 'Schöpfe an Namis Stand zehn Goldfische in 45 Sekunden.' }] },
  { id: 'genji', name: 'Genji', titel: 'Taiko-Meister', kanji: '鼓', farbe: '#ff4a34', muenze: 'trommel',
    gruss: 'HA! Spürst du das? Das ist das Herz des Festes. Bum. Bum. Bum!',
    wieder: 'Na los, das Fell ist noch warm!',
    fertig: 'Das war echter Donner! Die Donnertrommel schlägt ab heute für dich.',
    ende: 'Wenn du trommelst, tanzt sogar der Berg.',
    quests: [
      { id: 'glocken', art: 'suche', titel: 'Geisterglocken', lohn: 40, ziel: 6, einheit: 'Glocken',
        text: 'Sechs Geisterglocken hängen im Dorf. Du kannst sie erst sehen, wenn du davorstehst. Hör hin: Je näher du bist, desto schneller klingen sie.', kurz: 'Finde sechs Glocken nur mit dem Gehör. Kalt, warm, heiß!' },
      { id: 'gedicht', art: 'raetsel', titel: 'Fünf Glocken', lohn: 60, ort: 'glocken', versuche: 3,
        text: 'Im Glockenhof hängen fünf Glocken. Das alte Gedicht verrät, in welcher Reihenfolge sie läuten wollen.', kurz: 'Läute im Glockenhof die Glocken in der richtigen Reihenfolge.' },
      { id: 'trommel', art: 'pruefung', titel: 'Herzschlag der Trommel', lohn: 100, ort: 'genji:vor', bpm: 116, punkte: 80,
        text: 'Jetzt du! Rot ist Don, die Mitte. Blau ist Ka, der Rand. Bleib im Takt, dann bebt der ganze Platz.', kurz: 'Spiel an Genjis Bühne das Festlied. Du brauchst 80 von 100.' }] },
  { id: 'yumi', name: 'Yumi', titel: 'Maskenmacherin', kanji: '狐', farbe: '#b07cff', muenze: 'fuchs',
    gruss: 'Hihi. Bist du sicher, dass ich ein Mensch bin? Such dir ruhig eine Maske aus.',
    wieder: 'Manche Wege sieht man erst, wenn man die Augen schließt.',
    fertig: 'Du siehst, was andere übersehen. Dafür bekommst du die Neunschwänzige.',
    ende: 'Verrat niemandem, was du heute gesehen hast. Hihi!',
    quests: [
      { id: 'schwaenze', art: 'suche', titel: 'Neun Schweife', lohn: 40, ziel: 9, einheit: 'Fuchsfeuer', energie: 100, verbrauch: 11, erholung: 9,
        text: 'Meine neun Schweife haben sich als Fuchsfeuer versteckt. Nur im Geisterblick kannst du sie sehen. Er hält aber nicht ewig.', kurz: 'Finde neun Fuchsfeuer im Geisterblick.' },
      { id: 'masken', art: 'raetsel', titel: 'Wer lügt?', lohn: 60, ort: 'yumi:vor', runden: 4, leben: 2,
        text: 'Eine meiner Masken versteckt den Fuchsstein. Aber Vorsicht, manche Masken lügen. Hör zu und denk nach!', kurz: 'Finde an Yumis Stand heraus, welche Maske den Fuchsstein hat.' },
      { id: 'schatten', art: 'pruefung', titel: 'Schattenpfad', lohn: 100, ort: 'hain:start', leben: 3,
        text: 'Fünf Oni bewachen den Weg zum Fuchsschrein. Schleich durch den Bambushain. Ihr Licht darf dich nicht treffen. In Büschen bist du sicher.', kurz: 'Schleich durch den Bambushain bis zum Fuchsschrein.' }] },
];

export const HAENDLER = { id: 'laden', name: 'Ponta', titel: 'Jade-Laden', kanji: '翡', farbe: '#38c793',
  gruss: 'Willkommen im Jade-Laden! Noch ist alles gut verpackt. Aber deine Jademünzen nehme ich schon gern. Hehe!' };
export const MIKO = { id: 'miko', name: 'Sayo', titel: 'Tempelpriesterin', kanji: '巫', farbe: '#8dffcb',
  gruss: 'Du trägst alle fünf Siegel. Der Drache unter dem Tempel wird wach. Bring fünf Gaben in den Kreis, dann zeigt er sich dir.',
  wieder: 'Der Kreis wartet. Fehlt dir noch eine Gabe?', bereit: 'Alle fünf Gaben sind da. Tritt in den Kreis und beginne das Ritual.', ende: 'Der Drache schläft wieder. Morgen darfst du ihn erneut rufen.' };

// ── Tempel: fünf Gaben für das Ritual ──
export const GABEN = [
  { id: 'spiegel', name: 'Mondspiegel', kanji: '鏡', farbe: '#cfe8ff', ort: 'spiegelhof', kurz: 'Lenke im Spiegelhof den Mondstrahl auf den Kristall.', text: 'Dreh die vier Spiegel, bis der Mondstrahl den Kristall trifft.' },
  { id: 'schuppe', name: 'Drachenschuppe', kanji: '鱗', farbe: '#38c793', ort: 'nest', kurz: 'Klettere über die Laternen bis ins Nest über dem großen Kirschbaum.', text: 'Ganz oben im Nest liegt eine Schuppe des Drachen.' },
  { id: 'rauch', name: 'Ewiger Weihrauch', kanji: '香', farbe: '#e0a868', ort: 'tempelglocke', kurz: 'Schlag die Tempelglocke und folge dem Rauch, solange sie klingt.', text: 'Der Rauch zeigt den Weg nur, solange die Glocke klingt. Lauf!' },
  { id: 'quelle', name: 'Mondwasser', kanji: '水', farbe: '#4fd0c0', ort: 'quelle', kurz: 'Trag Wasser von der Mondquelle zum Kreis. Renn nicht, spring nicht.', text: 'Bring die Schale mindestens halb voll zum Ritualkreis.', mindest: 50 },
  { id: 'perle', name: 'Jadeperle', kanji: '珠', farbe: '#a4ffd8', ort: 'stele', kurz: 'Dreh die vier Wächter in ihre Himmelsrichtung.', text: 'Der Drache grüßt die Sonne, wenn sie aufgeht.\nDer Tiger schaut ihr nach, wenn sie versinkt.\nDer Phönix sucht die Wärme des Mittags.\nDie Schildkröte bewacht den Berg im Norden.' }];
// Lösung der Wächter in Vierteldrehungen: 0 Süden (+Z), 1 Osten (+X), 2 Norden (-Z), 3 Westen (-X)
export const WAECHTERLOESUNG = [1, 3, 0, 2];
export const WAECHTERSTART = [3, 2, 1, 0];

// Spiegelhof: Mitte [x, y, z], alles andere als Abstand davon [x, z]. Der Mondstrahl startet an der Quelle nach Osten.
export const SPIEGEL = { mitte: [48, 40.35, -168], hoehe: 3.2, quelle: [-11, -9], richtung: [1, 0], ziel: [11, 9.4], kristall: 1.5, spiegel: [[-1, -9], [-1, 1], [-9.4, 1], [-9.4, 9.4]], stein: [[4.6, -4.4, 2.3], [5.6, 3.2, 2]], start: [3, 6, 0, 5] };

// ── Limitierte Münzen ── (nr = CoinId in Roblox; hoch genug, damit nichts mit den normalen Münzen zusammenstößt)
// platz: so viel Raum braucht die Münze mit ihrem Schmuck (1 = ohne)
export const MUENZEN = [
  { id: 'licht', nr: 9001, name: 'Ewiges Licht', von: 'akari', platz: 1.08, wert: 25000, farbe: '#ff9a3a', farbe2: '#ffe2ae', text: 'Eine Flamme, die seit dem ersten Jadefest nie erloschen ist.' },
  { id: 'klinge', nr: 9002, name: 'Klinge im Mondlicht', von: 'hayato', platz: 1.0, wert: 25000, farbe: '#9fc4ff', farbe2: '#eef5ff', text: 'Sieben Nächte gefaltet, eine Nacht im Mondlicht gekühlt.' },
  { id: 'koi', nr: 9003, name: 'Koi des Himmelstors', von: 'nami', platz: 1.05, wert: 25000, farbe: '#3fd6e0', farbe2: '#ffb59a', text: 'Wer den Wasserfall bezwingt, wird zum Drachen.' },
  { id: 'trommel', nr: 9004, name: 'Donnertrommel', von: 'genji', platz: 1.32, wert: 25000, farbe: '#ff4a34', farbe2: '#ffd27a', text: 'Halt sie ans Ohr, dann hörst du das Gewitter.' },
  { id: 'fuchs', nr: 9005, name: 'Die Neunschwänzige', von: 'yumi', platz: 1.34, wert: 25000, farbe: '#b07cff', farbe2: '#ffd6ec', text: 'Für jedes Geheimnis, das du bewahrst, wächst ihr ein Schweif.' },
  { id: 'drache', nr: 9006, name: 'Ryūjin, Herz des Jadedrachen', von: 'tempel', platz: 1.42, geheim: true, wert: 250000, farbe: '#38f0a8', farbe2: '#ffd27a', text: 'Nur wer alle fünf Meister überzeugt, darf dem Drachen in die Augen sehen.' }];
export const MUTATION = { id: 'drachenseele', name: 'Drachenseele', kanji: '龍', farbe: '#38f0a8', farbe2: '#ffd27a', text: 'Ein Jadedrache kreist um die Münze und bewacht sie für immer.' };

// ── Jade-Laden: Waren sind noch verhüllt. Name, Preis und Text trägst du hier (oder auf der Seite) ein ──
export const WAREN = [
  { id: 'ware1', zeichen: '壱', name: 'Verhüllte Ware 1', preis: 150, text: 'Wird noch enthüllt.', offen: false },
  { id: 'ware2', zeichen: '弐', name: 'Verhüllte Ware 2', preis: 250, text: 'Wird noch enthüllt.', offen: false },
  { id: 'ware3', zeichen: '参', name: 'Verhüllte Ware 3', preis: 350, text: 'Wird noch enthüllt.', offen: false },
  { id: 'ware4', zeichen: '四', name: 'Verhüllte Ware 4', preis: 500, text: 'Wird noch enthüllt.', offen: false },
  { id: 'ware5', zeichen: '五', name: 'Verhüllte Ware 5', preis: 700, text: 'Wird noch enthüllt.', offen: false },
  { id: 'ware6', zeichen: '六', name: 'Verhüllte Ware 6', preis: 900, text: 'Wird noch enthüllt.', offen: false },
  { id: 'ware7', zeichen: '七', name: 'Verhüllte Ware 7', preis: 1200, text: 'Wird noch enthüllt.', offen: false },
  { id: 'ware8', zeichen: '八', name: 'Verhüllte Ware 8', preis: 2000, text: 'Wird noch enthüllt.', offen: false }];

// ── Orte ── [x, z, Höhe über dem Boden, optional: Suche von dieser Höhe abwärts]. y wird beim Bauen gemessen.
export const ORTE = {
  lichter: [[-26, 148, 3], [20, 84, 3], [-58, -38, 3], [24, -54, 3], [49, -41, 3], [116, 44, 3], [-82, 50, 3], [9, 6, 3]],
  scherben: [[-47, -16, .9], [-12, 87, .9], [98, 27, .9], [-116, -22, .9], [-22, 73, 1, 20], [-12, 184, .9, 12]],
  perlen: [[-112, 78, .8], [4, 103, .8, 0], [118, 97, .8], [109, 34, .8], [-58, -79, .7], [-103, 112, .9], [62, 101, .8]],
  glocken: [[86, 68, 5], [-92, 70, 5], [30, -55, 5], [-34, 79, 5], [30, 160, 5], [58, -33, 5]],
  schwaenze: [[23, 73, 2.4, 20], [12, 180, 2.4, 12], [72, -8, 2.4], [96, 53, 2.4], [-107, 15, 2.4], [-37, -48, 2.4], [-72, 74, 2.4], [60, 126, 2.4], [-40, 42, 2.4]],
  daecherstart: [[-43.2, 21.4, 0]],
  daecher: [[-66, 27, 0, 20], [-55, 49.4, 0, 14], [-43, 63, 0, 20], [-22, 73, 0, 20], [0, 71.4, 0, 14], [23, 73, 0, 20], [43, 63, 0, 26], [63, 46, 0, 20], [75.2, 57.6, 0, 23], [80, 62, 0, 27]],
};

// ── Oni-Wachen im Bambushain: Weg hin und zurück, Tempo in Studs/s, Pause am Ende; blick = nur drehen ──
export const ONI = { weite: 17, winkel: 27, tempo: 5, wachen: [
  { weg: [[-97, 11], [-103, 31]], tempo: 5.5, pause: 1.6 },
  { weg: [[-107, 34], [-121, 37]], tempo: 5, pause: 1.4 },
  { weg: [[-134, 20]], blick: [70, 170, 250, 350], pause: 1.7 },
  { weg: [[-119, 8], [-114, -12]], tempo: 6, pause: 1.2 },
  { weg: [[-117, -13], [-132, -18]], tempo: 6.5, pause: 1.2 }],
  verstecke: [[-99.4, 23.2], [-110.4, 33.2], [-128.4, 30.2], [-124.4, 16.2], [-111.4, -.8], [-122.4, -11.8]],
  rast: [[-80, 6], [-105, 32.5], [-134, 24], [-116, -8]] };

// ── Fünf Glocken: Kranich, Tiger, Drache, Schildkröte, Fuchs ── loesung = Reihenfolge der Glocken (1–5)
export const GLOCKEN = [{ name: 'Kranich', kanji: '鶴', ton: 587.33 }, { name: 'Tiger', kanji: '虎', ton: 440 }, { name: 'Drache', kanji: '龍', ton: 293.66 }, { name: 'Schildkröte', kanji: '亀', ton: 493.88 }, { name: 'Fuchs', kanji: '狐', ton: 659.25 }];
export const GEDICHTE = [
  { zeilen: ['Der Drache schweigt, bis alle anderen klangen.', 'Gleich nach dem Kranich spricht die Schildkröte.', 'Der Fuchs ruft früher als der Tiger,', 'doch niemals als der Erste.'], loesung: [1, 4, 5, 2, 3] },
  { zeilen: ['Genau in der Mitte steht der Kranich.', 'Gleich nach ihm brüllt der Tiger.', 'Drache und Schildkröte fangen niemals an,', 'doch der Drache ist früher da als sie.'], loesung: [5, 3, 1, 2, 4] },
  { zeilen: ['Als Letzter fliegt der Kranich davon.', 'Der Fuchs schleicht direkt zwischen Tiger und Drache.', 'Die Schildkröte hat den Drachen längst gehört,', 'und der Tiger war noch vor dem Drachen wach.'], loesung: [2, 5, 3, 4, 1] },
  { zeilen: ['Die Schildkröte ist weder Erste noch Letzte.', 'Direkt vor ihr ruft der Fuchs, direkt nach ihr der Drache.', 'Der Tiger will nicht neben dem Drachen stehen.', 'Der Kranich lässt allen den Vortritt.'], loesung: [2, 5, 4, 3, 1] }];

// ── Siegel der Klans: Knopf k dreht Ring k um +1 und den gekoppelten Ring um den zweiten Wert ──
export const KLANRINGE = { kopplung: [[1, -1], [2, 1], [3, -1], [0, 1]], zeichen: ['龍', '虎', '鶴', '亀'] };

// ── Wer lügt? ── Masken und Satzbausteine; {a}/{b} = andere Masken. Rätsel werden gewürfelt und auf genau eine Lösung geprüft.
export const MASKEN = { namen: ['Rot', 'Weiß', 'Schwarz', 'Gold', 'Blau'], farben: ['#c4261d', '#f6f0e6', '#2a2630', '#e8b64a', '#3f7fd0'],
  saetze: { ich: 'Ich habe den Fuchsstein.', ichnicht: 'Ich habe den Fuchsstein nicht.', er: '{a} hat den Fuchsstein.', ernicht: '{a} hat den Fuchsstein nicht.', oder: '{a} oder {b} hat den Fuchsstein.', luegt: '{a} lügt.', wahr: '{a} sagt die Wahrheit.' },
  runden: [{ masken: 3, wahr: 1, arten: ['ich', 'ichnicht', 'er', 'ernicht'] }, { masken: 3, wahr: 2, arten: ['ichnicht', 'er', 'luegt', 'ernicht'] }, { masken: 4, wahr: 1, arten: ['ichnicht', 'er', 'oder', 'ernicht', 'luegt'] }, { masken: 4, wahr: 2, arten: ['er', 'oder', 'luegt', 'wahr', 'ernicht'] }] };

// ── Festlied: jede Zeile ein Takt aus 16 Schritten. D = Don (Mitte), K = Ka (Rand) ──
export const FESTLIED = [
  'D.......D.......', 'D.......D...D...', 'D...K...D...K...', 'D...K...D.D.K...',
  'D...K...D.D.K...', 'D.D.K...D.D.K...', 'D...D.D.K...K...', 'D.D.D.D.K...D...',
  'K...D...K...D.D.', 'K.K.D...K.K.D...', 'D..D..D.K...K...', 'D..D..D.K.K.D...',
  'D.K.D.K.D...K...', 'D.K.D.K.D.D.K...', 'D..D..D.K.K.K...', 'D.D.D.D.D...K...',
  'D.D.K.D.D.D.K...', 'K.D.K.D.K.K.D...', 'D..D..D.D..D..K.', 'D...K...D.D.D...'];
export const TOENE = [293.66, 349.23, 392, 440, 523.25]; // Klanglaternen (Moll-Pentatonik)
export const LATERNENFARBEN = ['#ff5a4a', '#ffb03a', '#5fe08a', '#4ab8ff', '#c07cff'];
export const RAUCHWEGE = [ // Tempelglocke → Versteck
  [[-50, -154], [-33, -172], [-40, -186], [-34, -204], [-36, -236], [-22, -256], [28, -262]],
  [[-50, -154], [-64, -170], [-64, -192], [-73, -214], [-66, -246]],
  [[-50, -154], [-30, -168], [-22, -186], [20, -186], [34, -178], [54, -190], [68, -208]]];
export const quest = (id) => { for (const g of GEBER) for (const q of g.quests) if (q.id === id) return { g, q }; return null; };

// ── Neue Gebiete ─────────────────────────────────────────────────────────────
// Jagdstrecke durch den Bambuswald (vom Schrein über die Lichtung, durch den Norden und den Süden zurück)
export const WALDPFAD = [[-326, 6], [-318, -36], [-338, -72], [-300, -96], [-262, -70], [-240, -34], [-256, -8], [-252, 24], [-280, 44], [-290, 82], [-328, 104], [-366, 78], [-364, 38], [-352, -4], [-376, 1]];
// Geysire am Quellenberg: [x, z, Säule x, Säule z, Höhe des Bodens]
export const GEYSIRE = [[166, 247, 157, 240, 14], [180, 320, 187, 329, 14], [256, 208, 258, 193, 14], [311, 281, 314, 292, 14], [292, 257, 297, 267, 30], [206, 314, 199, 322, 30], [254, 331, 264, 335, 30], [276, 292, 283, 300, 48]];
