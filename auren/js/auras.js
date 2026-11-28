// 100 Auras, die um den Spieler leuchten. Man kauft sie im Shop mit Moneten; die angelegte Aura gibt
// ein bis drei Boosts. Seltenere Auras kosten mehr, geben mehr und zeigen mehr Effekte.
//
// look beschreibt den Effekt (auren/js/main.js baut daraus die 3D-Vorschau, roblox/js/auraLuau.js die Roblox-Partikel):
//   cols   Farben
//   rise   Teilchen steigen auf      fall  Teilchen fallen von oben     swirl Spirale um den Körper
//   orbit  Dinge kreisen ({ kind, n })   ring  Kreis am Boden (ring, rune, hex, flame)
//   halo, wings, crown, pillar, bolts, shell, beams, glitch, burst: Zusatzteile
//   tex    Teilchenform: dot, square, star, heart, flake, leaf, coin, note, glyph, bubble
// Dazu kommen je Aura drei Zusatzeffekte (sig) und ab Legendär Teile nach Seltenheit (extras).
// Werte sind Vorschläge und hier anpassbar.

// price und bonus: Spanne je Seltenheit; priceMult und boostMult heben sie mit der Seltenheit an
export const RARITIES = [
  { id: 'gewoehnlich', name: 'Gewöhnlich', color: '#b8b0a0', price: [1000, 5000], bonus: [1, 3], priceMult: 1.5, boostMult: 1, boosts: 1 },
  { id: 'selten', name: 'Selten', color: '#5fd38d', price: [20000, 80000], bonus: [3, 5], priceMult: 1.75, boostMult: 1.2, boosts: 1 },
  { id: 'episch', name: 'Episch', color: '#b07bff', price: [250000, 800000], bonus: [5, 8], priceMult: 2, boostMult: 1.4, boosts: 2 },
  { id: 'legendaer', name: 'Legendär', color: '#ffb02e', price: [2e6, 8e6], bonus: [8, 12], priceMult: 2.25, boostMult: 1.6, boosts: 2 },
  { id: 'mythisch', name: 'Mythisch', color: '#ff5f8a', price: [25e6, 80e6], bonus: [12, 18], priceMult: 2.5, boostMult: 1.8, boosts: 3 },
  { id: 'goettlich', name: 'Göttlich', color: '#fff2a0', price: [250e6, 1e9], bonus: [18, 25], priceMult: 3, boostMult: 2, boosts: 3 },
];
export const rarityById = Object.fromEntries(RARITIES.map((r) => [r.id, r]));

export const THEMES = [
  { id: 'elemente', name: 'Elemente', color: '#ff7a3a' },
  { id: 'schaetze', name: 'Münzen & Schätze', color: '#ffd23a' },
  { id: 'kosmos', name: 'Weltraum & Magie', color: '#9a7bff' },
  { id: 'spass', name: 'Lustig & Glitch', color: '#ff5fd2' },
  { id: 'natur', name: 'Natur & Tiere', color: '#6fd36a' },
  { id: 'spuk', name: 'Schatten & Spuk', color: '#8a6aff' },
  { id: 'tech', name: 'Technik & Zukunft', color: '#3de8ff' },
];
export const themeById = Object.fromEntries(THEMES.map((t) => [t.id, t]));

// Boostarten: wirken im Spiel, solange die Aura angelegt ist
export const BONUSES = {
  glueck: { name: 'Glück', text: (v) => `+${v} % Glück` },
  wert: { name: 'Münzwert', text: (v) => `+${v} % Münzwert` },
  ep: { name: 'Erfahrung', text: (v) => `+${v} % EP` },
  tempo: { name: 'Tempo', text: (v) => `+${v} % Tempo` },
  ei: { name: 'Ei-Glück', text: (v) => `+${v} % Ei-Glück` },
  edel: { name: 'Edelstein-Chance', text: (v) => `+${v} % Edelstein-Chance` },
};
// Zusatz-Boosts je Thema (ab Episch einer, ab Mythisch zwei)
const EXTRA = { elemente: ['tempo', 'ep', 'glueck'], schaetze: ['wert', 'edel', 'glueck'], kosmos: ['ep', 'ei', 'glueck'], spass: ['glueck', 'ei', 'tempo'], natur: ['ep', 'glueck', 'ei'], spuk: ['glueck', 'tempo', 'wert'], tech: ['tempo', 'wert', 'ep'] };

// Eigene Fähigkeit je Thema, als dritter Verbesserungspfad (je 5 Stufen)
export const PERK = {
  elemente: { name: 'Elementarwelle', text: (l) => `Alle 30 s sammelt eine Welle Münzen im Umkreis von ${2 + 2 * l} Studs` },
  schaetze: { name: 'Münzmagnet', text: (l) => `+${l} Studs Sammelradius` },
  kosmos: { name: 'Sternenzeit', text: (l) => `+${5 * l} % Moneten, während du offline bist` },
  spass: { name: 'Glückstreffer', text: (l) => `${2 * l} % Chance auf doppelte Münzen` },
  natur: { name: 'Brutnest', text: (l) => `Eier schlüpfen ${6 * l} % schneller` },
  spuk: { name: 'Schattensprung', text: (l) => `Alle ${32 - 4 * l} s ein kurzer Sprint mit +50 % Tempo` },
  tech: { name: 'Auto-Sammler', text: (l) => `Sammelt alle ${12 - 2 * l} s die nächste Münze von selbst ein` },
};

// [id, Name, Thema, Seltenheit, Haupt-Boost, Beschreibung, look]
const LIST = [
  // ── Elemente ──
  ['funken', 'Funkenflug', 'elemente', 'gewoehnlich', 'tempo', 'Ein paar Funken springen bei jedem Schritt.', { cols: ['#ffb02e', '#ff6a1a'], rise: { n: 40, speed: 0.8 }, tex: 'dot' }],
  ['tropfen', 'Tautropfen', 'elemente', 'gewoehnlich', 'glueck', 'Kühle Tropfen perlen um dich herum.', { cols: ['#7ad0ff', '#bff0ff'], fall: { n: 40 }, tex: 'bubble' }],
  ['laub', 'Herbstlaub', 'elemente', 'gewoehnlich', 'ep', 'Bunte Blätter wirbeln um deine Beine.', { cols: ['#e8752a', '#ffb02e', '#c8402e'], swirl: { n: 30, low: true }, tex: 'leaf' }],
  ['flamme', 'Flammenmantel', 'elemente', 'selten', 'wert', 'Flammen züngeln an dir hoch, ohne zu brennen.', { cols: ['#ff6a1a', '#ffb02e', '#ff3a10'], rise: { n: 90, speed: 1.4 }, ring: 'flame', tex: 'dot' }],
  ['frost', 'Frosthauch', 'elemente', 'selten', 'glueck', 'Eiskristalle schweben, der Boden friert.', { cols: ['#bff4ff', '#7ad0ff', '#ffffff'], orbit: { kind: 'crystal', n: 6 }, ring: 'hex', tex: 'flake' }],
  ['wirbelwind', 'Wirbelwind', 'elemente', 'selten', 'tempo', 'Ein kleiner Tornado trägt dich voran.', { cols: ['#dfe8f0', '#a8c0d0'], swirl: { n: 120 }, tex: 'dot' }],
  ['erdbrocken', 'Erdbrocken', 'elemente', 'selten', 'wert', 'Felsen kreisen schwer um dich.', { cols: ['#8a7060', '#b59b7a'], orbit: { kind: 'rock', n: 5 }, ring: 'ring', tex: 'square' }],
  ['gift', 'Giftnebel', 'elemente', 'episch', 'glueck', 'Grüner Dunst und blubbernde Blasen.', { cols: ['#7aff5a', '#3aa84a', '#c6ff4a'], rise: { n: 70, speed: 0.5 }, shell: true, tex: 'bubble' }],
  ['blitz', 'Kugelblitz', 'elemente', 'episch', 'tempo', 'Blitze knistern zwischen deinen Händen.', { cols: ['#fff7b0', '#ffe94a', '#7ad0ff'], bolts: true, orbit: { kind: 'orb', n: 3 }, tex: 'dot' }],
  ['lava', 'Lavastrom', 'elemente', 'episch', 'wert', 'Glühende Lava fließt im Kreis um dich.', { cols: ['#ff4a00', '#ffb02e', '#3a1a10'], ring: 'flame', rise: { n: 60, speed: 0.6 }, pillar: true, tex: 'dot' }],
  ['tsunami', 'Flutwelle', 'elemente', 'legendaer', 'ep', 'Eine Welle aus Wasser umkreist dich.', { cols: ['#3ab0e8', '#bff0ff', '#1a6ab8'], swirl: { n: 160 }, ring: 'ring', fall: { n: 30 }, tex: 'bubble' }],
  ['phoenix', 'Phönixfeuer', 'elemente', 'mythisch', 'wert', 'Flammenflügel breiten sich hinter dir aus.', { cols: ['#ff6a1a', '#ffd23a', '#ff3a10'], wings: true, rise: { n: 120, speed: 1.6 }, ring: 'flame', tex: 'dot' }],
  ['elementar', 'Elementarherr', 'elemente', 'goettlich', 'glueck', 'Feuer, Eis, Blitz und Erde gehorchen dir.', { cols: ['#ff6a1a', '#7ad0ff', '#ffe94a', '#7aff5a'], orbit: { kind: 'orb', n: 4 }, bolts: true, pillar: true, ring: 'rune', tex: 'star' }],

  // ── Münzen & Schätze ──
  ['taler', 'Monetenregen', 'schaetze', 'gewoehnlich', 'wert', 'Ab und zu fällt ein Moneten vom Himmel.', { cols: ['#ffcf4a', '#ffe08a'], fall: { n: 24 }, tex: 'coin' }],
  ['silber', 'Silberstaub', 'schaetze', 'selten', 'glueck', 'Feiner Silberstaub glitzert um dich.', { cols: ['#dfe4ee', '#ffffff'], swirl: { n: 80 }, tex: 'star' }],
  ['muenzwirbel', 'Münzwirbel', 'schaetze', 'selten', 'wert', 'Goldmünzen drehen sich im Kreis.', { cols: ['#ffcf4a'], orbit: { kind: 'coin', n: 8 }, tex: 'coin' }],
  ['edelstein', 'Edelsteinkranz', 'schaetze', 'selten', 'glueck', 'Rubine, Saphire und Smaragde kreisen.', { cols: ['#e3263f', '#2a7de1', '#2aa860'], orbit: { kind: 'gem', n: 6 }, tex: 'star' }],
  ['schatzkarte', 'Schatzsucher', 'schaetze', 'episch', 'ep', 'Ein goldenes X leuchtet unter dir.', { cols: ['#ffd23a', '#a07a50'], ring: 'rune', fall: { n: 30 }, tex: 'coin' }],
  ['krone', 'Königskrone', 'schaetze', 'episch', 'wert', 'Eine schwebende Krone über deinem Kopf.', { cols: ['#ffd23a', '#e3263f'], crown: true, rise: { n: 40, speed: 0.6 }, tex: 'star' }],
  ['diamant', 'Diamantenschauer', 'schaetze', 'episch', 'glueck', 'Diamanten funkeln und fallen.', { cols: ['#bff4ff', '#ffffff', '#9ad8ff'], orbit: { kind: 'diamond', n: 4 }, fall: { n: 40 }, tex: 'star' }],
  ['goldrausch', 'Goldrausch', 'schaetze', 'legendaer', 'wert', 'Ein Strudel aus Gold umhüllt dich.', { cols: ['#ffcf4a', '#fff2a0', '#ffb020'], swirl: { n: 140 }, orbit: { kind: 'coin', n: 10 }, pillar: true, tex: 'coin' }],
  ['tresor', 'Tresorwächter', 'schaetze', 'legendaer', 'glueck', 'Ein goldener Schild schützt deinen Schatz.', { cols: ['#ffd23a', '#c8a040'], shell: true, ring: 'hex', orbit: { kind: 'gem', n: 4 }, tex: 'star' }],
  ['midas', 'Midas-Berührung', 'schaetze', 'mythisch', 'wert', 'Was du anfasst, wird zu Gold.', { cols: ['#ffd23a', '#fff6c0'], beams: true, rise: { n: 100, speed: 1 }, ring: 'rune', tex: 'coin' }],
  ['muenzmeister', 'Münzmeister', 'schaetze', 'goettlich', 'wert', 'Die Aura des größten Sammlers aller Zeiten.', { cols: ['#ffd23a', '#ffffff', '#ffb020'], halo: true, crown: true, orbit: { kind: 'coin', n: 12 }, pillar: true, beams: true, tex: 'coin' }],

  // ── Weltraum & Magie ──
  ['sternenstaub', 'Sternenstaub', 'kosmos', 'gewoehnlich', 'ep', 'Winzige Sterne funkeln um dich.', { cols: ['#ffffff', '#cfe0ff'], swirl: { n: 50 }, tex: 'star' }],
  ['mondschein', 'Mondschein', 'kosmos', 'gewoehnlich', 'glueck', 'Ein kleiner Mond begleitet dich.', { cols: ['#e8ecf5', '#9ab0d0'], orbit: { kind: 'moon', n: 1 }, tex: 'dot' }],
  ['runen', 'Runenkreis', 'kosmos', 'selten', 'ep', 'Leuchtende Runen drehen sich am Boden.', { cols: ['#7ad0ff', '#b07bff'], ring: 'rune', rise: { n: 30, speed: 0.4 }, tex: 'glyph' }],
  ['nordlicht', 'Nordlicht', 'kosmos', 'selten', 'glueck', 'Grün-blaue Lichtbänder wehen über dir.', { cols: ['#5affd8', '#7aff5a', '#7ad0ff'], beams: true, tex: 'dot' }],
  ['planeten', 'Planetenbahn', 'kosmos', 'episch', 'ep', 'Kleine Planeten kreisen wie um eine Sonne.', { cols: ['#ff9b3d', '#7ad0ff', '#b07bff', '#ffd23a'], orbit: { kind: 'planet', n: 4 }, tex: 'star' }],
  ['portal', 'Portalträger', 'kosmos', 'episch', 'tempo', 'Ein Portal öffnet sich hinter dir.', { cols: ['#b07bff', '#5ad1ff'], ring: 'ring', swirl: { n: 100, low: true }, shell: true, tex: 'dot' }],
  ['engel', 'Engelslicht', 'kosmos', 'episch', 'glueck', 'Heiligenschein und sanfte Federn.', { cols: ['#fff4cf', '#ffffff', '#ffe08a'], halo: true, fall: { n: 30 }, tex: 'flake' }],
  ['daemon', 'Dämonenglut', 'kosmos', 'legendaer', 'wert', 'Rote Hörner aus Licht und Höllenglut.', { cols: ['#ff2a2a', '#5a0a0a', '#ff6a1a'], rise: { n: 110, speed: 1.1 }, ring: 'rune', wings: true, tex: 'dot' }],
  ['sternbild', 'Sternbild', 'kosmos', 'legendaer', 'ep', 'Du bist mit Sternen nachgezeichnet.', { cols: ['#ffffff', '#aee0ff'], orbit: { kind: 'star', n: 7 }, swirl: { n: 80 }, pillar: true, tex: 'star' }],
  ['nebel', 'Sternennebel', 'kosmos', 'legendaer', 'glueck', 'Ein bunter Nebel aus fernen Galaxien.', { cols: ['#ff6ad5', '#3ad0ff', '#b07bff'], swirl: { n: 180 }, shell: true, tex: 'dot' }],
  ['schwarzesloch', 'Schwarzes Loch', 'kosmos', 'mythisch', 'glueck', 'Licht wird in einen Strudel über dir gezogen.', { cols: ['#ffb060', '#b49cff', '#000000'], orbit: { kind: 'hole', n: 1 }, swirl: { n: 160 }, tex: 'dot' }],
  ['erzmagier', 'Erzmagier', 'kosmos', 'mythisch', 'ep', 'Zauberbücher und Runen schweben um dich.', { cols: ['#9a7bff', '#5ad1ff', '#ffd23a'], ring: 'rune', orbit: { kind: 'book', n: 3 }, rise: { n: 80, speed: 0.6 }, tex: 'glyph' }],
  ['galaxie', 'Galaxienherz', 'kosmos', 'goettlich', 'glueck', 'Eine ganze Galaxie dreht sich um dich.', { cols: ['#ff6ad5', '#3ad0ff', '#ffffff', '#b07bff'], swirl: { n: 260 }, orbit: { kind: 'planet', n: 5 }, halo: true, pillar: true, tex: 'star' }],

  // ── Lustig & Glitch ──
  ['seifenblasen', 'Seifenblasen', 'spass', 'gewoehnlich', 'tempo', 'Blubb. Blubb. Blubb.', { cols: ['#bff0ff', '#ffd0f4', '#e8ffd0'], rise: { n: 30, speed: 0.4 }, tex: 'bubble' }],
  ['herzen', 'Herzchen', 'spass', 'gewoehnlich', 'glueck', 'Kleine Herzen steigen auf.', { cols: ['#ff5f8a', '#ff9ad5'], rise: { n: 30, speed: 0.5 }, tex: 'heart' }],
  ['noten', 'Ohrwurm', 'spass', 'selten', 'ep', 'Musiknoten tanzen um dich herum.', { cols: ['#ffffff', '#ffe25f', '#5ad1ff'], swirl: { n: 40 }, tex: 'note' }],
  ['konfetti', 'Konfettiparty', 'spass', 'selten', 'glueck', 'Bunte Schnipsel regnen auf dich.', { cols: ['#ff5aa5', '#ffe07a', '#5ad1ff', '#8cff7a', '#c48bff'], fall: { n: 90 }, tex: 'square' }],
  ['regenbogen', 'Regenbogen', 'spass', 'selten', 'wert', 'Ein Regenbogen spannt sich über dir.', { cols: ['#ff5a5a', '#ffb02e', '#ffe94a', '#5fd38d', '#5ad1ff', '#9a7bff'], beams: true, rise: { n: 40, speed: 0.6 }, tex: 'star' }],
  ['pixel', 'Pixelwolke', 'spass', 'episch', 'tempo', 'Du bestehst halb aus Pixeln.', { cols: ['#3dff7a', '#5ad1ff', '#ff5aa5'], swirl: { n: 90 }, orbit: { kind: 'cube', n: 6 }, tex: 'square' }],
  ['disco', 'Discofieber', 'spass', 'episch', 'ep', 'Eine Discokugel schwebt über dir.', { cols: ['#ff3df2', '#3de8ff', '#ffe23d', '#7a5cff'], orbit: { kind: 'disco', n: 1 }, beams: true, ring: 'ring', tex: 'dot' }],
  ['katzen', 'Katzenparade', 'spass', 'episch', 'glueck', 'Kleine Blockkatzen laufen um dich herum.', { cols: ['#a3a3ad', '#e8752a', '#ffffff'], orbit: { kind: 'cat', n: 3 }, rise: { n: 20, speed: 0.4 }, tex: 'heart' }],
  ['glitch', 'Glitch', 'spass', 'legendaer', 'tempo', 'Fehler im System. Du flackerst ein bisschen.', { cols: ['#ff2040', '#20f0ff', '#ffffff'], glitch: true, orbit: { kind: 'cube', n: 8 }, tex: 'square' }],
  ['hacker', 'Hackerwolke', 'spass', 'legendaer', 'ep', 'Grüner Code läuft an dir herunter.', { cols: ['#3dff7a', '#bfffd0'], fall: { n: 160 }, pillar: true, tex: 'glyph' }],
  ['admin', 'Admin-Fehler', 'spass', 'mythisch', 'wert', 'ERROR 404: Aura zu stark.', { cols: ['#ff4058', '#ff00dc', '#000000'], glitch: true, bolts: true, ring: 'hex', rise: { n: 90, speed: 1 }, tex: 'square' }],
  ['feuerwerk', 'Feuerwerk', 'spass', 'mythisch', 'glueck', 'Raketen explodieren in allen Farben über dir.', { cols: ['#ff5aa5', '#ffe07a', '#5ad1ff', '#8cff7a'], burst: true, rise: { n: 60, speed: 1.4 }, tex: 'star' }],
  ['chaos', 'Reines Chaos', 'spass', 'goettlich', 'glueck', 'Alles auf einmal. Niemand weiß warum.', { cols: ['#ff5aa5', '#ffe07a', '#5ad1ff', '#8cff7a', '#c48bff'], glitch: true, burst: true, orbit: { kind: 'cube', n: 8 }, swirl: { n: 200 }, halo: true, tex: 'square' }],
];

const NEW_LIST = [
  // ── Natur & Tiere ──
  ['gluehwuermchen', 'Glühwürmchen', 'natur', 'gewoehnlich', 'glueck', 'Kleine Lichter tanzen in der Dämmerung.', { cols: ['#d8ff6a', '#ffe94a'], swirl: { n: 40 }, tex: 'dot' }],
  ['pollen', 'Blütenstaub', 'natur', 'gewoehnlich', 'ep', 'Gelber Pollen weht um dich.', { cols: ['#ffe25f', '#fff2a0'], rise: { n: 35, speed: 0.4 }, tex: 'dot' }],
  ['kirschbluete', 'Kirschblüte', 'natur', 'selten', 'glueck', 'Rosa Blüten segeln zu Boden.', { cols: ['#ffb3d1', '#ff8ac0', '#ffffff'], fall: { n: 60 }, tex: 'leaf' }],
  ['schmetterling', 'Schmetterlinge', 'natur', 'selten', 'tempo', 'Bunte Falter flattern um dich.', { cols: ['#5ad1ff', '#ff9b3d', '#c48bff'], orbit: { kind: 'butterfly', n: 5 }, tex: 'dot' }],
  ['ranken', 'Rankenkreis', 'natur', 'selten', 'wert', 'Grüne Ranken wachsen im Kreis.', { cols: ['#5fd38d', '#2aa860'], ring: 'rune', rise: { n: 30, speed: 0.5 }, tex: 'leaf' }],
  ['pilz', 'Pilzzauber', 'natur', 'episch', 'ep', 'Leuchtende Pilzsporen steigen auf.', { cols: ['#7af0ff', '#c48bff'], rise: { n: 80, speed: 0.5 }, ring: 'ring', tex: 'bubble' }],
  ['dschungel', 'Dschungelgeist', 'natur', 'episch', 'glueck', 'Blätter wirbeln, Lianen leuchten.', { cols: ['#3ad06a', '#a8ff5a', '#1a7a3a'], swirl: { n: 120 }, beams: true, tex: 'leaf' }],
  ['fisch', 'Fischschwarm', 'natur', 'episch', 'wert', 'Ein Schwarm bunter Fische schwimmt um dich.', { cols: ['#ff9b3d', '#5ad1ff', '#ffe25f'], orbit: { kind: 'fish', n: 6 }, fall: { n: 30 }, tex: 'bubble' }],
  ['loewe', 'Löwenmähne', 'natur', 'legendaer', 'wert', 'Eine goldene Mähne aus Licht.', { cols: ['#ffb02e', '#ff6a1a'], halo: true, rise: { n: 100, speed: 1 }, ring: 'flame', tex: 'dot' }],
  ['weltenbaum', 'Weltenbaum', 'natur', 'legendaer', 'ep', 'Ein Baum aus Licht wächst durch dich hindurch.', { cols: ['#5fd38d', '#ffe94a', '#8a6040'], pillar: true, fall: { n: 70 }, ring: 'rune', tex: 'leaf' }],
  ['einhorn', 'Einhornglanz', 'natur', 'mythisch', 'glueck', 'Regenbogenfunken und schimmernde Flügel.', { cols: ['#ff9ad5', '#9a7bff', '#5ad1ff', '#ffffff'], wings: true, swirl: { n: 160 }, halo: true, tex: 'star' }],
  ['gaia', 'Gaias Herz', 'natur', 'goettlich', 'glueck', 'Die ganze Natur blüht um dich auf.', { cols: ['#5fd38d', '#ff9ad5', '#ffe94a', '#5ad1ff'], orbit: { kind: 'butterfly', n: 8 }, swirl: { n: 220 }, pillar: true, crown: true, ring: 'rune', tex: 'leaf' }],

  // ── Schatten & Spuk ──
  ['nebelschwaden', 'Nebelschwaden', 'spuk', 'gewoehnlich', 'tempo', 'Grauer Nebel kriecht über den Boden.', { cols: ['#9aa0b0', '#cfd4e0'], swirl: { n: 40, low: true }, tex: 'dot' }],
  ['kerzen', 'Kerzenlicht', 'spuk', 'gewoehnlich', 'ep', 'Kleine Flammen schweben um dich.', { cols: ['#ffcf6a', '#ff8a2a'], orbit: { kind: 'orb', n: 3 }, tex: 'dot' }],
  ['geist', 'Kleiner Geist', 'spuk', 'selten', 'glueck', 'Ein freundlicher Geist folgt dir.', { cols: ['#e8f0ff', '#9ab8ff'], orbit: { kind: 'ghost', n: 1 }, rise: { n: 25, speed: 0.4 }, tex: 'dot' }],
  ['fledermaus', 'Fledermausschwarm', 'spuk', 'selten', 'tempo', 'Ein Schwarm Fledermäuse umkreist dich.', { cols: ['#4a3a5a', '#ff4a6a'], orbit: { kind: 'bat', n: 6 }, tex: 'dot' }],
  ['kuerbis', 'Kürbisglut', 'spuk', 'selten', 'wert', 'Orange Glut und flackernde Lichter.', { cols: ['#ff8a1a', '#ffcf4a', '#5a2a00'], rise: { n: 60, speed: 0.8 }, ring: 'flame', tex: 'dot' }],
  ['schatten', 'Schattenmantel', 'spuk', 'episch', 'tempo', 'Dunkle Schwaden hüllen dich ein.', { cols: ['#5a3a8a', '#2a1a3a', '#b07bff'], shell: true, swirl: { n: 110 }, tex: 'dot' }],
  ['geisterreigen', 'Geisterreigen', 'spuk', 'episch', 'glueck', 'Mehrere Geister tanzen im Kreis.', { cols: ['#d8e8ff', '#7ad0ff'], orbit: { kind: 'ghost', n: 4 }, fall: { n: 30 }, tex: 'flake' }],
  ['hexe', 'Hexenkessel', 'spuk', 'episch', 'ep', 'Grüne Blasen und Zauberrunen.', { cols: ['#7aff5a', '#b07bff'], ring: 'rune', rise: { n: 90, speed: 0.6 }, tex: 'bubble' }],
  ['vampir', 'Vampirmantel', 'spuk', 'legendaer', 'wert', 'Rote Flügel und ein Schwarm Fledermäuse.', { cols: ['#c81a3a', '#3a0a1a'], wings: true, orbit: { kind: 'bat', n: 5 }, rise: { n: 70, speed: 0.7 }, tex: 'dot' }],
  ['seelen', 'Seelenernte', 'spuk', 'legendaer', 'glueck', 'Blaue Seelenflammen kreisen um dich.', { cols: ['#5ad1ff', '#2a4aff', '#ffffff'], orbit: { kind: 'orb', n: 6 }, ring: 'hex', rise: { n: 80, speed: 1 }, tex: 'dot' }],
  ['leere', 'Die Leere', 'spuk', 'mythisch', 'ep', 'Ein Riss in der Wirklichkeit folgt dir.', { cols: ['#9a5aff', '#000000', '#ff5ad8'], orbit: { kind: 'hole', n: 1 }, glitch: true, swirl: { n: 150 }, tex: 'square' }],
  ['schattenkoenig', 'Schattenkönig', 'spuk', 'goettlich', 'wert', 'Herrscher über alle Schatten.', { cols: ['#7a4aff', '#1a0a2a', '#ff3a6a'], crown: true, wings: true, shell: true, orbit: { kind: 'bat', n: 6 }, pillar: true, tex: 'dot' }],

  // ── Technik & Zukunft ──
  ['led', 'LED-Streifen', 'tech', 'gewoehnlich', 'tempo', 'Bunte LEDs blinken um dich.', { cols: ['#ff3df2', '#3de8ff', '#3dff7a'], ring: 'ring', rise: { n: 20, speed: 0.6 }, tex: 'square' }],
  ['zahnrad', 'Zahnräder', 'tech', 'gewoehnlich', 'wert', 'Kleine Zahnräder drehen sich.', { cols: ['#c0c8d0', '#ffb02e'], orbit: { kind: 'gear', n: 4 }, tex: 'dot' }],
  ['drohne', 'Drohnenbegleiter', 'tech', 'selten', 'ep', 'Eine kleine Drohne surrt um dich.', { cols: ['#3de8ff', '#ff4058'], orbit: { kind: 'drone', n: 1 }, tex: 'dot' }],
  ['scanner', 'Scannerstrahl', 'tech', 'selten', 'glueck', 'Rote Laser tasten dich ab.', { cols: ['#ff2040', '#ff8a8a'], beams: true, ring: 'hex', tex: 'dot' }],
  ['hologramm', 'Hologramm', 'tech', 'selten', 'tempo', 'Du flimmerst blau wie ein Hologramm.', { cols: ['#3de8ff', '#7af0ff'], glitch: true, fall: { n: 40 }, tex: 'square' }],
  ['neon', 'Neonstadt', 'tech', 'episch', 'wert', 'Pinke und blaue Neonlichter pulsieren.', { cols: ['#ff3df2', '#3de8ff'], ring: 'ring', beams: true, rise: { n: 60, speed: 1 }, tex: 'square' }],
  ['roboter', 'Roboterwerkstatt', 'tech', 'episch', 'ep', 'Zahnräder schweben, Funken springen.', { cols: ['#c0c8d0', '#3de8ff', '#ffe23d'], orbit: { kind: 'gear', n: 6 }, bolts: true, tex: 'square' }],
  ['satellit', 'Satellitenbahn', 'tech', 'episch', 'glueck', 'Satelliten umkreisen dich mit Signal.', { cols: ['#e8ecf5', '#3de8ff'], orbit: { kind: 'drone', n: 3 }, ring: 'ring', swirl: { n: 60 }, tex: 'star' }],
  ['cyber', 'Cyberflügel', 'tech', 'legendaer', 'tempo', 'Flügel aus Lichtlinien.', { cols: ['#3de8ff', '#ff3df2'], wings: true, glitch: true, rise: { n: 80, speed: 1.2 }, tex: 'square' }],
  ['reaktor', 'Reaktorkern', 'tech', 'legendaer', 'wert', 'Ein Energiekern pulsiert um dich.', { cols: ['#3dff7a', '#bfffd0', '#1a8a3a'], pillar: true, shell: true, bolts: true, tex: 'dot' }],
  ['mech', 'Mech-Rüstung', 'tech', 'mythisch', 'tempo', 'Schwebende Panzerplatten schützen dich.', { cols: ['#9aa8b8', '#ff6a1a', '#3de8ff'], orbit: { kind: 'cube', n: 8 }, ring: 'hex', beams: true, bolts: true, tex: 'square' }],
  ['ki', 'Allwissende KI', 'tech', 'goettlich', 'ep', 'Ein Netz aus Daten umgibt dich.', { cols: ['#3de8ff', '#ffffff', '#7a5cff'], halo: true, shell: true, orbit: { kind: 'drone', n: 4 }, fall: { n: 180 }, pillar: true, tex: 'glyph' }],

  // ── Ergänzungen in den bisherigen Themen ──
  ['regen', 'Sommerregen', 'elemente', 'gewoehnlich', 'ep', 'Leichter Regen fällt auf dich.', { cols: ['#7ad0ff', '#bff0ff'], fall: { n: 60 }, tex: 'dot' }],
  ['sandsturm', 'Sandsturm', 'elemente', 'selten', 'tempo', 'Feiner Sand wirbelt um dich.', { cols: ['#e8c890', '#c8a060'], swirl: { n: 130 }, tex: 'dot' }],
  ['gletscher', 'Gletscherkrone', 'elemente', 'legendaer', 'glueck', 'Eiszacken bilden eine Krone.', { cols: ['#bff4ff', '#7ad0ff'], crown: true, orbit: { kind: 'crystal', n: 8 }, fall: { n: 60 }, ring: 'hex', tex: 'flake' }],
  ['donner', 'Donnergott', 'elemente', 'mythisch', 'tempo', 'Blitze schlagen um dich herum ein.', { cols: ['#fff7b0', '#7ad0ff', '#5a6aff'], bolts: true, pillar: true, beams: true, orbit: { kind: 'orb', n: 5 }, tex: 'star' }],
  ['kupfer', 'Kupferglanz', 'schaetze', 'gewoehnlich', 'wert', 'Kupfermünzen steigen glänzend auf.', { cols: ['#d88a4a', '#ffb080'], rise: { n: 25, speed: 0.4 }, tex: 'coin' }],
  ['perlen', 'Perlenkette', 'schaetze', 'selten', 'glueck', 'Weiße Perlen kreisen sanft.', { cols: ['#fff6f0', '#ffd8e8'], orbit: { kind: 'orb', n: 8 }, tex: 'bubble' }],
  ['goldbarren', 'Goldbarren', 'schaetze', 'episch', 'wert', 'Goldbarren schweben um dich.', { cols: ['#ffcf4a', '#fff2a0'], orbit: { kind: 'bar', n: 5 }, rise: { n: 40, speed: 0.6 }, tex: 'coin' }],
  ['jackpot', 'Jackpot', 'schaetze', 'legendaer', 'glueck', 'Münzen schießen wie aus einem Automaten.', { cols: ['#ffcf4a', '#ff3a5a', '#ffffff'], burst: true, fall: { n: 80 }, ring: 'ring', tex: 'coin' }],
  ['kometenschweif', 'Kometenschweif', 'kosmos', 'selten', 'tempo', 'Sternschnuppen regnen um dich.', { cols: ['#aee0ff', '#ffffff'], fall: { n: 30 }, tex: 'star' }],
  ['zeitreisender', 'Zeitreisender', 'kosmos', 'legendaer', 'ep', 'Zahnräder und Runen drehen sich in der Zeit.', { cols: ['#ffd23a', '#7ad0ff'], orbit: { kind: 'gear', n: 5 }, ring: 'rune', swirl: { n: 90 }, tex: 'glyph' }],
  ['supernova', 'Supernova', 'kosmos', 'mythisch', 'glueck', 'Ein Stern explodiert über dir.', { cols: ['#ffb060', '#ff5ad8', '#ffffff'], burst: true, shell: true, pillar: true, tex: 'star' }],
  ['kaugummi', 'Kaugummiblasen', 'spass', 'gewoehnlich', 'glueck', 'Rosa Blasen machen plopp.', { cols: ['#ff9ad5', '#ffc0e8'], rise: { n: 35, speed: 0.5 }, tex: 'bubble' }],
  ['pizza', 'Pizzaregen', 'spass', 'selten', 'ep', 'Es regnet Pizzastücke. Warum auch nicht.', { cols: ['#ffcf4a', '#ff5a3a'], fall: { n: 50 }, tex: 'square' }],
  ['enten', 'Entenparade', 'spass', 'episch', 'tempo', 'Quietscheentchen watscheln um dich herum.', { cols: ['#ffe23d', '#ff9b3d'], orbit: { kind: 'duck', n: 5 }, ring: 'ring', tex: 'bubble' }],
];


// Zusatzeffekte: jede Aura bekommt zwei, die zu ihr passen, und einen dritten nach Thema
export const SIG_NAMES = {
  embers: 'Glutfunken am Boden', bodyglow: 'Leuchtender Körper', smoke: 'Rauchschwaden', ripple: 'Wellenringe am Boden',
  sparkle: 'Funkelsterne am Körper', comet: 'Komet mit Schweif', aurora: 'Lichtband über dem Kopf', motes: 'Schwebende Lichtkugeln',
  scatter: 'Glitzerteile am Boden', shards: 'Aufsteigende Splitter', eyes: 'Leuchtende Augen',
};
const SIG = {
  funken: 'embers bodyglow', tropfen: 'ripple sparkle', laub: 'scatter motes', flamme: 'bodyglow smoke', frost: 'scatter sparkle',
  wirbelwind: 'embers motes', erdbrocken: 'shards smoke', gift: 'smoke ripple', blitz: 'eyes comet', lava: 'embers smoke',
  tsunami: 'ripple comet', phoenix: 'comet bodyglow', elementar: 'aurora comet',
  taler: 'scatter sparkle', silber: 'sparkle motes', muenzwirbel: 'comet scatter', edelstein: 'sparkle shards', schatzkarte: 'scatter motes',
  krone: 'sparkle bodyglow', diamant: 'shards sparkle', goldrausch: 'scatter aurora', tresor: 'bodyglow sparkle', midas: 'bodyglow scatter',
  muenzmeister: 'aurora comet',
  sternenstaub: 'comet sparkle', mondschein: 'motes aurora', runen: 'eyes motes', nordlicht: 'aurora sparkle', planeten: 'comet motes',
  portal: 'ripple eyes', engel: 'motes sparkle', daemon: 'eyes smoke', sternbild: 'sparkle comet', nebel: 'motes aurora',
  schwarzesloch: 'comet smoke', erzmagier: 'eyes sparkle', galaxie: 'comet aurora',
  seifenblasen: 'motes ripple', herzen: 'sparkle bodyglow', noten: 'ripple motes', konfetti: 'scatter sparkle', regenbogen: 'aurora sparkle',
  pixel: 'shards eyes', disco: 'ripple sparkle', katzen: 'scatter motes', glitch: 'eyes shards', hacker: 'eyes smoke',
  admin: 'eyes smoke', feuerwerk: 'comet sparkle', chaos: 'comet aurora',
  gluehwuermchen: 'motes sparkle', pollen: 'embers motes', kirschbluete: 'scatter motes', schmetterling: 'sparkle ripple', ranken: 'scatter bodyglow',
  pilz: 'motes ripple', dschungel: 'scatter eyes', fisch: 'ripple motes', loewe: 'bodyglow embers', weltenbaum: 'aurora motes', einhorn: 'aurora sparkle', gaia: 'aurora comet',
  nebelschwaden: 'smoke motes', kerzen: 'embers sparkle', geist: 'motes eyes', fledermaus: 'eyes smoke', kuerbis: 'eyes embers', schatten: 'smoke eyes',
  geisterreigen: 'motes ripple', hexe: 'smoke sparkle', vampir: 'eyes bodyglow', seelen: 'smoke comet', leere: 'shards eyes', schattenkoenig: 'smoke aurora',
  led: 'ripple sparkle', zahnrad: 'embers shards', drohne: 'comet ripple', scanner: 'eyes ripple', hologramm: 'bodyglow shards', neon: 'ripple bodyglow',
  roboter: 'eyes shards', satellit: 'comet sparkle', cyber: 'shards comet', reaktor: 'bodyglow ripple', mech: 'eyes shards', ki: 'eyes aurora',
  regen: 'ripple motes', sandsturm: 'embers smoke', gletscher: 'shards sparkle', donner: 'eyes comet', kupfer: 'scatter sparkle', perlen: 'sparkle ripple',
  goldbarren: 'scatter sparkle', jackpot: 'scatter comet', kometenschweif: 'comet sparkle', zeitreisender: 'comet motes', supernova: 'comet aurora',
  kaugummi: 'ripple sparkle', pizza: 'scatter motes', enten: 'ripple sparkle',
};
const THIRD = {
  elemente: ['embers', 'ripple', 'smoke', 'comet', 'shards'], schaetze: ['scatter', 'sparkle', 'comet', 'bodyglow', 'aurora'],
  kosmos: ['aurora', 'comet', 'sparkle', 'motes', 'eyes'], spass: ['sparkle', 'ripple', 'shards', 'comet', 'motes'],
  natur: ['motes', 'scatter', 'ripple', 'sparkle', 'aurora'], spuk: ['smoke', 'eyes', 'motes', 'shards', 'comet'],
  tech: ['shards', 'ripple', 'eyes', 'comet', 'bodyglow'],
};
// Seltene Auras bekommen sichtbar mehr Teile: Legendär eins, Mythisch zwei, Göttlich drei, die noch fehlen
const RARITY_EXTRA = [[], [], [], ['halo', 'pillar'], ['pillar', 'wings', 'halo'], ['wings', 'crown', 'halo', 'pillar']];

// Preis und Boosts innerhalb der Spanne der Seltenheit, nach Position in der Liste gestaffelt
// (die ersten 50 und die neuen 50 jeweils für sich, damit sich die alten Preise nicht verschieben)
const roundPrice = (n) => {
  const p = Math.pow(10, Math.floor(Math.log10(n)) - 1);
  return Math.round(n / p) * p;
};
function build(list, batch) {
  const count = {}, rank = {};
  for (const [id, , , rar] of list) rank[id] = count[rar] = (count[rar] ?? -1) + 1;
  return list.map(([id, name, theme, rarity, bonus, text, look]) => {
    const t = RARITIES.findIndex((r) => r.id === rarity);
    const r = RARITIES[t];
    const n = count[rarity] + 1;
    const k = n > 1 ? rank[id] / (n - 1) : 0;
    const value = Math.round((r.bonus[0] + (r.bonus[1] - r.bonus[0]) * k) * r.boostMult);
    const boosts = [{ type: bonus, value }];
    const more = EXTRA[theme].filter((b) => b !== bonus);
    for (let i = 1; i < r.boosts; i++) boosts.push({ type: more[i - 1], value: Math.max(1, Math.round(value * (i === 1 ? 0.6 : 0.4))) });
    const two = (SIG[id] || '').split(' ').filter(Boolean);
    const sig = [...two, THIRD[theme].find((x) => !two.includes(x))].filter(Boolean);
    const extras = RARITY_EXTRA[t].filter((x) => !look[x]).slice(0, [0, 0, 0, 1, 2, 3][t]);
    return {
      id, name, theme, rarity, text, look, batch, sig, extras,
      price: roundPrice(r.price[0] * Math.pow(r.price[1] / r.price[0], k) * r.priceMult),
      bonus: boosts[0],
      boosts,
      color: look.cols[0],
    };
  });
}

export const AURAS = [...build(LIST, 1), ...build(NEW_LIST, 2)].sort((a, b) => a.price - b.price || a.batch - b.batch);

export const auraById = Object.fromEntries(AURAS.map((a) => [a.id, a]));
export const bonusText = (a) => a.boosts.map((b) => BONUSES[b.type].text(b.value)).join(', ');
// Summe der Boosts einer Aura für eine Art, sonst 0
export const auraBoost = (a, type) => (a ? a.boosts.reduce((s, b) => s + (b.type === type ? b.value : 0), 0) : 0);
export function fmtPrice(n) {
  for (const [v, u] of [[1e9, ' Mrd.'], [1e6, ' Mio.'], [1e3, 'K']]) if (n >= v) return (n / v).toLocaleString('de-DE', { maximumFractionDigits: 2 }) + u;
  return n.toLocaleString('de-DE');
}

// Grundpaket je Seltenheit: Jede Stufe bringt diese Effekte mit, sie addieren sich nach oben.
// Gebaut wird es in Roblox von AuraFx (roblox/js/auraLuau.js); rbx sagt, womit.
export const TIER_FX = [
  { add: 'Bodenleuchten und Licht in Aura-Farbe', rbx: 'Neon-Scheibe, PointLight' },
  { add: 'Leuchtender Umriss in Seltenheitsfarbe', rbx: 'Highlight (Outline)' },
  { add: 'Pulswellen am Boden, Glimmer', rbx: 'Neon-Ring, ParticleEmitter' },
  { add: 'Lichtstrahlen, Funkelsterne am Kopf', rbx: 'Beams, ParticleEmitter' },
  { add: 'Zwei Energieringe mit Lichtläufern', rbx: 'Neon-Ring, Trails' },
  { add: 'Strahlenkranz, Schockwelle, Leuchtkörper', rbx: 'BillboardGui, Neon-Ring, Highlight-Füllung' },
];
export const tierOf = (aura) => Math.max(0, RARITIES.findIndex((r) => r.id === aura.rarity));
