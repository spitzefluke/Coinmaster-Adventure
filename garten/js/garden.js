// Münzbaumgarten: Bäume, Gartenwerkzeug und die Regeln des Gartens.
//
// Den Garten kauft man mit Moneten. Bäume und Werkzeug gibt es nur aus Münzrollen (rollen/).
// Ein Baum wächst in fünf Phasen (Keimling, Schössling, Jungbaum, Knospen, ausgewachsen). Ausgewachsen
// trägt er alle `cycle` Sekunden eine Frucht, höchstens GARDEN.maxRipe auf Vorrat. Geerntet wird keine
// Moneten, sondern Früchte: Sie landen im Inventar, sind Futter für die Haustiere (Pet-EP) und lassen sich
// gegen Samen desselben Baums tauschen. Verkaufen geht nicht.
// Mit GARDEN.goldenChance wächst ein Baum golden und trägt doppelt.
// Gießkannen lassen ihn schneller wachsen, Dünger vervielfacht die Ernte eine Zeit lang.
//
// Dieselben Regeln stehen in Luau in GardenData (roblox/js/gardenLuau.js).

export const RARITIES = [
  { id: 'gewoehnlich', name: 'Gewöhnlich', color: '#c9c0ae', chance: 55 },
  { id: 'selten', name: 'Selten', color: '#5fd38d', chance: 27 },
  { id: 'episch', name: 'Episch', color: '#b07bff', chance: 11 },
  { id: 'legendaer', name: 'Legendär', color: '#ffb02e', chance: 5 },
  { id: 'mythisch', name: 'Mythisch', color: '#ff5f8a', chance: 1.6 },
  { id: 'goettlich', name: 'Göttlich', color: '#fff2a0', chance: 0.4 },
  { id: 'kosmisch', name: 'Kosmisch', color: '#7c86ff', chance: 0.15 },
  { id: 'himmlisch', name: 'Himmlisch', color: '#9ff4ff', chance: 0.06 },
  // ???: die geheime Seltenheit. Nur die seltensten Schätze, alles in Regenbogenfarben (rainbow)
  { id: 'geheim', name: '???', color: '#ff4fd8', chance: 0.02, rainbow: true },
];
export const rarityById = Object.fromEntries(RARITIES.map((r, i) => [r.id, { ...r, index: i }]));

// grow: Sekunden bis ausgewachsen · cycle: Sekunden je Ernte · yield: Grundpreis einer Frucht in Moneten
// harvests: so oft lässt sich der Baum abernten, dann ist er abgeerntet und verschwindet
// fruitName/fruitPlural: die Frucht, die er bei jeder Ernte gibt · fruitShape: ihre Form am Baum
// crown: Form des Baums (jede Form gibt es nur einmal) · trunk/leaf/fruit: Farben · look: Material der Krone
export const TREES = [
  { id: 'pfennigbusch', name: 'Pfennigbusch', rarity: 'gewoehnlich', grow: 60, cycle: 30, yield: 40, harvests: 6, fruitName: 'Pfennigbeere', fruitPlural: 'Pfennigbeeren', fruitShape: 'berry', crown: 'bush', trunk: '#7a5230', leaf: '#5fae4a', fruit: '#c8743a', look: 'Grass', text: 'Klein, rund und genügsam. Wächst überall, wo man ihn lässt.' },
  { id: 'kupferbaum', name: 'Kupferbaum', rarity: 'gewoehnlich', grow: 120, cycle: 45, yield: 90, harvests: 6, fruitName: 'Kupferapfel', fruitPlural: 'Kupferäpfel', fruitShape: 'apple', crown: 'round', trunk: '#6b4428', leaf: '#4f9a3c', fruit: '#d4834a', look: 'Grass', text: 'Der Klassiker. Zwischen den Blättern klimpern Kupfermünzen.' },
  { id: 'silberbirke', name: 'Silberbirke', rarity: 'selten', grow: 240, cycle: 60, yield: 300, harvests: 8, fruitName: 'Silberbirne', fruitPlural: 'Silberbirnen', fruitShape: 'pear', crown: 'oval', trunk: '#e8e4dc', leaf: '#9fd06a', fruit: '#d6dde8', look: 'Grass', text: 'Weiße Rinde, helles Laub und Silberlinge, die im Wind glitzern.' },
  { id: 'talertanne', name: 'Talertanne', rarity: 'selten', grow: 300, cycle: 75, yield: 420, harvests: 8, fruitName: 'Talerzapfen', fruitPlural: 'Talerzapfen', fruitShape: 'cone', crown: 'cone', trunk: '#5a3a22', leaf: '#2f7a4a', fruit: '#ffd45a', look: 'Grass', text: 'Das ganze Jahr grün und behängt mit goldenen Moneten wie mit Kugeln.' },
  { id: 'goldeiche', name: 'Goldeiche', rarity: 'episch', grow: 600, cycle: 90, yield: 1500, harvests: 10, fruitName: 'Goldeichel', fruitPlural: 'Goldeicheln', fruitShape: 'acorn', crown: 'oak', trunk: '#5b3b1f', leaf: '#e8b830', fruit: '#fff0a0', look: 'Foil', big: true, text: 'Uralt und mächtig. Ihre Blätter sind aus Blattgold.' },
  { id: 'dukatenkirsche', name: 'Dukatenkirsche', rarity: 'episch', grow: 540, cycle: 80, yield: 1300, harvests: 10, fruitName: 'Dukatenkirsche', fruitPlural: 'Dukatenkirschen', fruitShape: 'cherry', crown: 'blossom', trunk: '#4a2c22', leaf: '#ff9ec8', fruit: '#ffcf4a', look: 'SmoothPlastic', text: 'Blüht rosa und trägt statt Kirschen kleine Golddukaten.' },
  { id: 'kristallweide', name: 'Kristallweide', rarity: 'legendaer', grow: 1200, cycle: 120, yield: 6000, harvests: 12, fruitName: 'Kristalltropfen', fruitPlural: 'Kristalltropfen', fruitShape: 'drop', crown: 'weeping', trunk: '#6a7f96', leaf: '#8fe8ff', fruit: '#e6fbff', look: 'Glass', text: 'Ihre Zweige hängen wie Eiszapfen herab und klingen beim Ernten.' },
  { id: 'drachenpalme', name: 'Drachenpalme', rarity: 'mythisch', grow: 2400, cycle: 150, yield: 25000, harvests: 15, fruitName: 'Drachenfrucht', fruitPlural: 'Drachenfrüchte', fruitShape: 'dragon', crown: 'palm', trunk: '#5a2a1a', leaf: '#ff5a2a', fruit: '#ffb02e', look: 'Neon', text: 'Wächst nur, wo es heiß ist. Ihre Früchte glühen wie Drachenschuppen.' },
  { id: 'glueckspilz', name: 'Glückspilz', rarity: 'gewoehnlich', grow: 90, cycle: 40, yield: 60, harvests: 6, fruitName: 'Glückssporling', fruitPlural: 'Glückssporlinge', fruitShape: 'berry', crown: 'mushroom', trunk: '#efe6d2', leaf: '#e0453a', fruit: '#ffd45a', look: 'SmoothPlastic', text: 'Ein riesiger Pilz mit Tupfen. Unter dem Hut wachsen Groschen.' },
  { id: 'ahorngroschen', name: 'Ahorngroschen', rarity: 'selten', grow: 270, cycle: 70, yield: 380, harvests: 8, fruitName: 'Groschennuss', fruitPlural: 'Groschennüsse', fruitShape: 'acorn', crown: 'maple', trunk: '#5a3a22', leaf: '#e8742a', fruit: '#ffcf4a', look: 'Grass', text: 'Immer im Herbst: orangerotes Laub und goldene Groschen.' },
  { id: 'frosttanne', name: 'Frosttanne', rarity: 'episch', grow: 660, cycle: 95, yield: 1650, harvests: 10, fruitName: 'Frostzapfen', fruitPlural: 'Frostzapfen', fruitShape: 'cone', crown: 'spruce', trunk: '#6a5a50', leaf: '#bfefff', fruit: '#e8f6ff', look: 'Ice', text: 'Mit Raureif überzogen. Ihre Moneten sind kalt wie Eis.' },
  { id: 'wolkenbaum', name: 'Wolkenbaum', rarity: 'legendaer', grow: 1300, cycle: 125, yield: 6500, harvests: 12, fruitName: 'Wolkenpflaume', fruitPlural: 'Wolkenpflaumen', fruitShape: 'apple', crown: 'cloud', trunk: '#c9c2d6', leaf: '#ffffff', fruit: '#ffe9a0', look: 'SmoothPlastic', text: 'Seine Krone ist eine weiche Wolke, aus der es Moneten regnet.' },
  { id: 'kristallbaum', name: 'Kristallbaum', rarity: 'mythisch', grow: 2600, cycle: 155, yield: 27000, harvests: 15, fruitName: 'Kristallfrucht', fruitPlural: 'Kristallfrüchte', fruitShape: 'drop', crown: 'crystal', trunk: '#4a3a6a', leaf: '#d27bff', fruit: '#ffd6ff', look: 'Glass', text: 'Statt Blättern wachsen leuchtende Kristalle aus den Ästen.' },
  { id: 'sternenbaum', name: 'Sternenbaum', rarity: 'goettlich', grow: 3600, cycle: 180, yield: 120000, harvests: 20, fruitName: 'Sternfrucht', fruitPlural: 'Sternfrüchte', fruitShape: 'star', crown: 'star', trunk: '#2a1f4a', leaf: '#3b2a8a', fruit: '#fff2a0', look: 'Glass', text: 'Seine Krone ist ein Stück Nachthimmel. Jede Frucht ist ein kleiner Stern.' },
  { id: 'planetenbaum', name: 'Planetenbaum', rarity: 'kosmisch', grow: 5400, cycle: 200, yield: 400000, harvests: 25, fruitName: 'Mondfrucht', fruitPlural: 'Mondfrüchte', fruitShape: 'moon', crown: 'planet', trunk: '#1b1640', leaf: '#ff9a3c', fruit: '#9ad8ff', look: 'SmoothPlastic', text: 'Trägt einen ganzen Planeten mit Ring. Monde kreisen als Moneten.' },
  { id: 'engelsbaum', name: 'Engelsbaum', rarity: 'himmlisch', grow: 7200, cycle: 220, yield: 1200000, harvests: 30, fruitName: 'Engelsfeige', fruitPlural: 'Engelsfeigen', fruitShape: 'pear', crown: 'angel', trunk: '#f4ecd8', leaf: '#fff6e0', fruit: '#ffe680', look: 'SmoothPlastic', text: 'Weiße Krone mit Heiligenschein und Flügeln. Er summt leise.' },
  { id: 'regenbogenbaum', name: 'Regenbogenbaum', rarity: 'geheim', grow: 10800, cycle: 240, yield: 5000000, harvests: 40, fruitName: 'Regenbogenfrucht', fruitPlural: 'Regenbogenfrüchte', fruitShape: 'star', crown: 'rainbow', trunk: '#ffffff', leaf: '#ff5fd2', fruit: '#ffffff', look: 'Neon', text: 'Niemand weiß, woher er kommt. Er leuchtet in allen Farben.' },
  // Bäume aus der Vorschau-Galerie (gallery: true). Seltenheit aus der Galerie übertragen
  // (Common → Gewöhnlich … Secret → ???), Werte wie die übrigen Bäume derselben Stufe.
  { id: 'eiskirschbaum', gallery: true, name: 'Eis-Kirschbaum', rarity: 'gewoehnlich', grow: 80, cycle: 35, yield: 55, harvests: 6, fruitName: 'Eis-Kirsche', fruitPlural: 'Eis-Kirschen', fruitShape: 'cherry', crown: 'icecherry', trunk: '#9fd8ff', leaf: '#bdf2ff', fruit: '#7fd8ff', look: 'Ice', text: 'Hellblaue Rinde, verschneite Krone und Eiszapfen. Seine Kirschen sind gefroren.' },
  { id: 'feuerapfelbaum', gallery: true, name: 'Feuer-Apfelbaum', rarity: 'selten', grow: 260, cycle: 68, yield: 360, harvests: 8, fruitName: 'Feuer-Apfel', fruitPlural: 'Feuer-Äpfel', fruitShape: 'apple', crown: 'fireapple', trunk: '#3a1a10', leaf: '#ff5a1a', fruit: '#ff3a10', look: 'Neon', text: 'Seine Krone brennt, ohne zu verbrennen. Die Äpfel sind heiß wie Glut.' },
  { id: 'candybaum', gallery: true, name: 'Candy-Baum', rarity: 'selten', grow: 250, cycle: 65, yield: 340, harvests: 8, fruitName: 'Zucker-Erdbeere', fruitPlural: 'Zucker-Erdbeeren', fruitShape: 'strawberry', crown: 'candy', trunk: '#ff6ea8', leaf: '#ff9ad0', fruit: '#ff3b6b', look: 'SmoothPlastic', text: 'Zuckerwatte statt Laub, obendrauf ein Lolli. Riecht nach Jahrmarkt.' },
  { id: 'goldpalme', gallery: true, name: 'Gold-Palme', rarity: 'episch', grow: 620, cycle: 90, yield: 1450, harvests: 10, fruitName: 'Gold-Kokosnuss', fruitPlural: 'Gold-Kokosnüsse', fruitShape: 'coconut', crown: 'goldpalm', trunk: '#e6b422', leaf: '#2dd16a', fruit: '#ffd23f', look: 'Grass', text: 'Goldener Stamm, Wedel mit goldenen Spitzen und schwere Gold-Kokosnüsse.' },
  { id: 'korallenbaum', gallery: true, name: 'Atlantis-Korallenbaum', rarity: 'episch', grow: 580, cycle: 88, yield: 1400, harvests: 10, fruitName: 'Atlantis-Perle', fruitPlural: 'Atlantis-Perlen', fruitShape: 'pearl', crown: 'coral', trunk: '#ff7a9a', leaf: '#2dd1c0', fruit: '#eefcff', look: 'SmoothPlastic', text: 'Aus der versunkenen Stadt. Korallenäste, aufsteigende Blasen und Perlen in Muscheln.' },
  { id: 'drachenbaum', gallery: true, name: 'Drachenbaum', rarity: 'legendaer', grow: 1250, cycle: 122, yield: 6200, harvests: 12, fruitName: 'Drachenherz', fruitPlural: 'Drachenherzen', fruitShape: 'dragon', crown: 'dragon', trunk: '#2a7a3a', leaf: '#2dd16a', fruit: '#ff3b8a', look: 'Grass', text: 'Mit Stacheln, Schwingen und einem Flämmchen in der Krone. Bewacht seine Früchte.' },
  { id: 'galaxieorangenbaum', gallery: true, name: 'Galaxie-Orangenbaum', rarity: 'mythisch', grow: 2500, cycle: 150, yield: 26000, harvests: 15, fruitName: 'Galaxie-Orange', fruitPlural: 'Galaxie-Orangen', fruitShape: 'orange', crown: 'galaxy', trunk: '#2a1466', leaf: '#4a2aa8', fruit: '#ff8a1a', look: 'Glass', text: 'Eine Krone voller Sterne mit Ring und Mond. Die Orangen leuchten wie kleine Sonnen.' },
  { id: 'blitzeiche', gallery: true, name: 'Blitz-Eiche', rarity: 'mythisch', grow: 2450, cycle: 148, yield: 25000, harvests: 15, fruitName: 'Blitz-Banane', fruitPlural: 'Blitz-Bananen', fruitShape: 'banana', crown: 'storm', trunk: '#2b2b38', leaf: '#3a3f5a', fruit: '#fff27a', look: 'Slate', text: 'Über der dunklen Krone hängt eine Gewitterwolke. Es blitzt, und die Bananen knistern.' },
  { id: 'kristallbirnbaum', gallery: true, name: 'Kristall-Birnbaum', rarity: 'goettlich', grow: 3600, cycle: 180, yield: 118000, harvests: 20, fruitName: 'Kristall-Birne', fruitPlural: 'Kristall-Birnen', fruitShape: 'pear', crown: 'crystalpear', trunk: '#ff9ae6', leaf: '#ff5ac8', fruit: '#ffc8f2', look: 'Glass', text: 'Rosa Kristalle wachsen aus einem leuchtenden Herz. Die Birnen sind aus Glas.' },
  { id: 'regenbogenprisma', gallery: true, name: 'Prismenbaum', rarity: 'kosmisch', grow: 5400, cycle: 200, yield: 400000, harvests: 25, fruitName: 'Regenbogen-Kristall', fruitPlural: 'Regenbogen-Kristalle', fruitShape: 'gem', crown: 'prism', trunk: '#ffffff', leaf: '#ff4d6d', fruit: '#ffffff', look: 'Neon', text: 'Sechs Farben in der Krone, darüber ein Regenbogen.' },
  { id: 'engelsbaumgalerie', gallery: true, name: 'Seraphenbaum', rarity: 'himmlisch', grow: 7200, cycle: 220, yield: 1200000, harvests: 30, fruitName: 'Engels-Zitrone', fruitPlural: 'Engels-Zitronen', fruitShape: 'lemon', crown: 'seraph', trunk: '#ffffff', leaf: '#ffffff', fruit: '#fff27a', look: 'SmoothPlastic', text: 'Hoch gewachsen mit vier Flügeln und goldenem Heiligenschein. Leuchtet von innen.' },
  { id: 'voidbaum', gallery: true, name: 'Void-Baum', rarity: 'geheim', grow: 10800, cycle: 240, yield: 5000000, harvests: 40, fruitName: 'Void-Melone', fruitPlural: 'Void-Melonen', fruitShape: 'melon', crown: 'void', trunk: '#1a1020', leaf: '#3a1860', fruit: '#b04dff', look: 'Glass', text: 'In seiner Krone dreht sich ein schwarzes Loch. Splitter kreisen darum.' },
];

// kind: water (seconds schneller wachsen, Infinity = sofort fertig) · boost (mult × Ernte für seconds)
//       taler (amount Moneten sofort) · bed (+1 Beet)
export const TOOLS = [
  { id: 'talerbeutel', name: 'Monetenbeutel', rarity: 'gewoehnlich', kind: 'taler', amount: 750, model: 'bag', color: '#c9a46a', text: 'Ein Säckchen voller Moneten. Sofort in die Kasse.' },
  { id: 'blechkanne', name: 'Blechkanne', rarity: 'gewoehnlich', kind: 'water', seconds: 60, model: 'can', color: '#9aa3ad', text: 'Einmal gießen: Der Baum wächst 1 Minute schneller.' },
  { id: 'kupferkanne', name: 'Kupferkanne', rarity: 'selten', kind: 'water', seconds: 300, model: 'can', color: '#d4834a', text: 'Einmal gießen: Der Baum wächst 5 Minuten schneller.' },
  { id: 'duenger', name: 'Dünger', rarity: 'selten', kind: 'boost', mult: 2, seconds: 600, model: 'sack', color: '#6f8f3a', text: 'Doppelte Ernte an einem Baum, 10 Minuten lang.' },
  { id: 'goldkanne', name: 'Goldkanne', rarity: 'episch', kind: 'water', seconds: 1800, model: 'can', color: '#ffd45a', text: 'Einmal gießen: Der Baum wächst 30 Minuten schneller.' },
  { id: 'goldspaten', name: 'Goldener Spaten', rarity: 'legendaer', kind: 'bed', model: 'spade', color: '#ffd45a', text: 'Gräbt ein neues Beet in deinen Garten, ganz ohne Moneten.' },
  { id: 'regenbogenkanne', name: 'Regenbogenkanne', rarity: 'legendaer', kind: 'water', seconds: Infinity, model: 'can', color: '#ff7ad9', rainbow: true, text: 'Einmal gießen: Der Baum ist sofort ausgewachsen.' },
  { id: 'zauberduenger', name: 'Zauberdünger', rarity: 'mythisch', kind: 'boost', mult: 3, seconds: 1800, model: 'sack', color: '#8a4bd8', text: 'Dreifache Ernte an einem Baum, 30 Minuten lang.' },
  { id: 'talertruhe', name: 'Monetentruhe', rarity: 'goettlich', kind: 'taler', amount: 250000, model: 'chest', color: '#ffd45a', text: 'Eine ganze Truhe Moneten. Selten wie ein Sternenbaum.' },
  { id: 'kometenduenger', name: 'Kometendünger', rarity: 'kosmisch', kind: 'boost', mult: 5, seconds: 3600, model: 'sack', color: '#3a2a8a', text: 'Fünffache Ernte an einem Baum, eine ganze Stunde lang.' },
  { id: 'himmelstruhe', name: 'Himmelstruhe', rarity: 'himmlisch', kind: 'taler', amount: 3000000, model: 'chest', color: '#fff6c8', text: 'Eine Truhe aus den Wolken, randvoll mit Moneten.' },
];

// Zäune zum Personalisieren: aus den Rollen, bleiben im Inventar und lassen sich jederzeit anbringen.
// Der Holzzaun ist immer da (Standard) und kommt nicht aus Rollen. color: Farbe für Symbole in der Oberfläche.
export const FENCES = [
  { id: 'holzzaun', name: 'Holzzaun', rarity: 'gewoehnlich', standard: true, color: '#96683e', text: 'Der gute alte Holzzaun, jetzt mit hellen Latten wie in der Galerie. Gehört zu jedem Garten.' },
  { id: 'lattenzaun', name: 'Weißer Lattenzaun', rarity: 'gewoehnlich', color: '#f2efe6', text: 'Spitze weiße Latten wie vor einem Landhaus.' },
  { id: 'steinmauer', name: 'Steinmauer', rarity: 'selten', color: '#8a8f99', text: 'Mauer aus versetzten Feldsteinen mit Deckstein und Moos. Das Tor gleitet zur Seite.' },
  { id: 'bambuszaun', name: 'Bambuszaun', rarity: 'selten', color: '#8db84a', text: 'Dicht an dicht gestellte Bambusrohre mit Knoten.' },
  { id: 'eisengitter', name: 'Eisengitter', rarity: 'episch', color: '#2b2b33', text: 'Schwarzes Gitter mit goldenen Spitzen und goldenen Kugeln auf den Pfosten.' },
  { id: 'kristallzaun', name: 'Kristallzaun', rarity: 'legendaer', color: '#8fe8ff', text: 'Kristalle in Rosa und Violett auf einem Sockel. Funkelt, das Tor versinkt.' },
  { id: 'lavazaun', name: 'Lavazaun', rarity: 'mythisch', color: '#ff6a2a', text: 'Glühende Lavastäbe zwischen Basaltpfosten, auf denen Feuer brennt.' },
  { id: 'sternenzaun', name: 'Sternenzaun', rarity: 'goettlich', color: '#b49cff', text: 'Nachtblaue Pfosten mit leuchtenden Sternen, dazwischen Bänder aus Licht.' },
  { id: 'wolkenzaun', name: 'Wolkenzaun', rarity: 'himmlisch', color: '#f4f8ff', text: 'Wolkentürme, darüber spannen sich Regenbögen. Das Tor schwebt davon.' },
  // Zäune aus der Vorschau-Galerie
  { id: 'baumstammzaun', gallery: true, name: 'Baumstamm-Zaun', rarity: 'gewoehnlich', color: '#80552e', text: 'Dicke Stämme als Pfosten, dazwischen liegen Rundhölzer. Man sieht die Jahresringe.' },
  { id: 'hecke', gallery: true, name: 'Hecke', rarity: 'gewoehnlich', color: '#2f8f3a', text: 'Dichte, geschnittene Hecke auf einem Holzbeet, mit bunten Blüten.' },
  { id: 'neonzaun', gallery: true, name: 'Neon-Zaun', rarity: 'selten', color: '#00e5ff', text: 'Drei leuchtende Röhren in Cyan, Pink und Grün. Das Tor verblasst einfach.' },
  { id: 'candyzaun', gallery: true, name: 'Candy-Zaun', rarity: 'selten', color: '#ff3b5c', text: 'Zuckerstangen dicht an dicht, auf den Pfosten drehen sich Lollis.' },
  { id: 'eiszaun', gallery: true, name: 'Eis-Zaun', rarity: 'selten', color: '#8fe6ff', text: 'Eiszapfen wachsen aus dem Schnee. Das Tor versinkt im Boden.' },
  { id: 'atlantiszaun', gallery: true, name: 'Atlantis-Zaun', rarity: 'episch', color: '#2a8a8a', text: 'Säulen aus der versunkenen Stadt mit Korallen, dazwischen wiegt sich Seetang.' },
  { id: 'roboterzaun', gallery: true, name: 'Roboter-Zaun', rarity: 'episch', color: '#8a95a5', text: 'Metallschienen, leuchtende Platten und ein Zahnrad. Die Pfosten schauen dich an.' },
  { id: 'blitzzaun', gallery: true, name: 'Blitz-Zaun', rarity: 'legendaer', color: '#fff27a', text: 'Zwischen den Pfosten zucken Blitze in Gelb und Blau.' },
  { id: 'geisterzaun', gallery: true, name: 'Geister-Zaun', rarity: 'mythisch', color: '#7dff9a', text: 'Knochen als Latten, grüne Geisterflammen und ein Schädel, der leuchtet.' },
  { id: 'galaxiezaun', gallery: true, name: 'Galaxie-Zaun', rarity: 'kosmisch', color: '#9d6bff', text: 'Über jedem Pfosten kreist ein kleiner Planet, dazwischen funkeln Sterne.' },
  { id: 'schatzzaun', gallery: true, name: 'Schatz-Zaun', rarity: 'goettlich', color: '#ffd23f', text: 'Gestapelte Goldmünzen statt Latten, auf jedem Pfosten ein Edelstein.' },
  { id: 'engelzaun', gallery: true, name: 'Engel-Zaun', rarity: 'himmlisch', color: '#ffe27a', text: 'Federn auf Wolken, über den Pfosten schweben goldene Heiligenscheine.' },
  { id: 'regenbogenzaun', name: 'Regenbogenzaun', rarity: 'geheim', color: '#ff4fd8', text: 'Bögen in allen Farben des Regenbogens. Gibt es nur bei ???.' },
];
export const fenceById = Object.fromEntries(FENCES.map((f) => [f.id, f]));

// Aus den Rollen kommen von Bäumen nur die Samen (seed); gesät wachsen sie mit Timer zum Baum
export const LOOT = [
  ...TREES.map((t) => ({ ...t, type: 'tree', seed: `${t.name}-Samen` })),
  ...TOOLS.map((t) => ({ ...t, type: 'tool' })),
  ...FENCES.filter((f) => !f.standard).map((f) => ({ ...f, type: 'fence' })),
];
// Name, wie er im Inventar und beim Öffnen steht: Samen für Bäume, sonst der Name
export const lootName = (item) => item.seed || item.name;
export const lootById = Object.fromEntries(LOOT.map((l) => [l.id, l]));

export const GARDEN = {
  price: 25000, // Garten kaufen
  startBeds: 4,
  maxBeds: 12,
  bedPrice: (beds) => 15000 * 2 ** (beds - 4), // nächstes Beet
  maxRipe: 3, // so viele Ernten wartet ein Baum, dann hört er auf zu tragen
  goldenChance: 0.05, // so oft wächst ein gesäter Baum golden (doppelte Früchte)
  marketSlot: 600, // so viele Sekunden gilt ein Marktpreis
};

// Phase fürs Aussehen (1 Keimling, 2 Schössling, 3 Jungbaum, 4 Knospen, 5 ausgewachsen) aus dem Wachstum 0–1
export const phaseOf = (progress) => (progress >= 1 ? 5 : progress >= 0.8 ? 4 : progress >= 0.34 ? 3 : progress >= 0.15 ? 2 : 1);
export const PHASE_NAME = ['Leer', 'Keimling', 'Schössling', 'Jungbaum', 'Knospen', 'Ausgewachsen'];

// Marktpreis: Faktor 0,6–1,8 auf den Grundpreis, je Baum und je 10 Minuten anders, für alle gleich
// (reine Ganzzahl-Rechnung, damit Luau genau dasselbe ergibt)
export function marketMult(treeId, t) {
  const i = TREES.findIndex((x) => x.id === treeId) + 1;
  const slot = Math.floor(t / GARDEN.marketSlot);
  const h1 = ((slot % 10007) * 7919 + i * 104729) % 10007;
  const h2 = (h1 * h1 + 12345) % 10007;
  return (6 + Math.floor((h2 * 13) / 10007)) / 10;
}
export const fruitPrice = (treeId, t) => Math.round(lootById[treeId].yield * marketMult(treeId, t));
// Sekunden bis zum nächsten Marktpreis
export const marketLeft = (t) => GARDEN.marketSlot - (t % GARDEN.marketSlot);
// So viele Früchte kostet ein Samen desselben Baums
export const seedCost = (tree) => tree.harvests;
// Name einer Frucht mit Anzahl: 1 Kupferapfel, 3 Kupferäpfel
export const fruitLabel = (tree, n) => `${fmtN(n)} ${n === 1 ? tree.fruitName : tree.fruitPlural}`;
const fmtN = (n) => Math.round(n).toLocaleString('de-DE');
// Name eines (goldenen) Baums; ??? schillert statt golden
export const treeName = (tree, golden) => (golden ? `${rarityById[tree.rarity].rainbow ? 'Schillernder' : 'Goldener'} ${tree.name}` : tree.name);

// ── Regeln (wie GardenData) ──────────────────────────────────────────────────

// Stufe eines Beets: 0 leer, 1 Setzling, 2 Jungbaum, 3 ausgewachsen
export function stage(plot, now) {
  if (!plot) return 0;
  const tree = lootById[plot.tree];
  const p = (now - plot.planted + plot.bonus) / tree.grow;
  return p >= 1 ? 3 : p >= 0.34 ? 2 : 1;
}
export const grownAt = (plot) => plot.planted - plot.bonus + lootById[plot.tree].grow;
// Ernten, die ein Baum noch hergibt (danach ist er abgeerntet)
// Baum-Stufen 1–3: aufgewertete Bäume tragen mehr, lassen sich öfter ernten und werden größer
export const LEVELS = [
  null,
  { name: 'Stufe 1', fruits: 1, harvests: 1 },
  { name: 'Stufe 2', fruits: 1.5, harvests: 1.25 },
  { name: 'Stufe 3', fruits: 2, harvests: 1.5 },
];
export const MAX_LEVEL = 3;
export const levelOf = (plot) => plot.level || 1;
export const maxHarvests = (plot) => Math.round(lootById[plot.tree].harvests * LEVELS[levelOf(plot)].harvests);
// Kosten für die nächste Stufe: Früchte desselben Baums und Moneten
export function upgradeCost(plot) {
  const lv = levelOf(plot);
  if (lv >= MAX_LEVEL) return null;
  const tree = lootById[plot.tree];
  return lv === 1 ? { fruits: 3, taler: Math.max(1000, tree.yield * 2) } : { fruits: 6, taler: Math.max(5000, tree.yield * 5) };
}
export const harvestsLeft = (plot) => Math.max(0, maxHarvests(plot) - (plot.count || 0));
export function ripe(plot, now) {
  if (stage(plot, now) < 3) return 0;
  const tree = lootById[plot.tree];
  return Math.min(GARDEN.maxRipe, harvestsLeft(plot), Math.floor((now - Math.max(grownAt(plot), plot.harvested)) / tree.cycle));
}
export const boostMult = (plot, now) => (plot.boostEnd > now ? plot.boost : 1);
// Früchte, die eine Ernte jetzt bringt (Dünger und goldene Bäume vervielfachen)
export const harvestFruits = (plot, now) => Math.ceil(ripe(plot, now) * boostMult(plot, now) * (plot.golden ? 2 : 1) * (plot.level ? LEVELS[plot.level].fruits : 1));
export const progressOf = (plot, now) => Math.max(0, Math.min(1, (now - plot.planted + plot.bonus) / lootById[plot.tree].grow));

// ── Spielstand der Vorschau (geteilt mit der Rollen-Seite) ───────────────────

const KEY = 'coinmaster.garten';
export const START_TALER = 50000;

export function freshState() {
  return { taler: START_TALER, owned: false, beds: GARDEN.startBeds, fence: 'holzzaun', plots: [], inv: {}, fruits: {}, clock: { vt: 0, real: Date.now(), speed: 1 } };
}
export function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s.taler === 'number') return { ...freshState(), ...s };
  } catch {}
  return freshState();
}
export function saveState(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}
// Gartenzeit in Sekunden (die Vorschau kann vorspulen)
export function now(s) {
  return s.clock.vt + ((Date.now() - s.clock.real) / 1000) * s.clock.speed;
}
export function setSpeed(s, speed) {
  s.clock = { vt: now(s), real: Date.now(), speed };
}
export function addLoot(s, items) {
  for (const it of items) s.inv[it.id] = (s.inv[it.id] || 0) + 1;
}

export const fmt = (n) => Math.round(n).toLocaleString('de-DE');
export function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const join = (a, ua, b, ub) => (b ? `${a} ${ua} ${b} ${ub}` : `${a} ${ua}`);
  if (sec >= 3600) return join(Math.floor(sec / 3600), 'h', Math.floor((sec % 3600) / 60), 'min');
  if (sec >= 60) return join(Math.floor(sec / 60), 'min', sec % 60, 's');
  return `${sec} s`;
}

// ── Spielstand wie im Spiel (Attribut Garden, siehe GardenData in Luau) ──────
// { Owned, Beds, Fence, Plots: { "1": { Tree, Planted, Bonus, Harvested, Boost, BoostEnd, Count, Golden } }, Inv: { id: n }, Fruits: { baumId: n } }
// Zeiten in Sekunden (os.time()). gardenAct ist dieselbe Regel wie GardenData.Act.

export const newGarden = () => ({ Owned: false, Beds: GARDEN.startBeds, Fence: 'holzzaun', Plots: {}, Inv: {}, Fruits: {}, Receipts: [] });
const asPlot = (p) => ({ tree: p.Tree, planted: p.Planted, bonus: p.Bonus, harvested: p.Harvested, boost: p.Boost, boostEnd: p.BoostEnd, count: p.Count || 0, golden: !!p.Golden, level: p.Level || undefined });
const kindName = { water: 'Water', boost: 'Boost', taler: 'Moneten', bed: 'Bed' };

// → [ok, text, Moneten-Änderung]. rnd: Zufall 0–1 (goldener Baum beim Säen)
export function gardenAct(g, action, a, b, t, taler, rnd = Math.random) {
  g.Fruits ||= {};
  const bed = Number(a);
  const take = (id) => {
    g.Inv[id] = (g.Inv[id] || 0) - 1;
    if (g.Inv[id] <= 0) delete g.Inv[id];
  };
  if (action === 'buyGarden') {
    if (g.Owned) return [false, 'Du hast schon einen Garten', 0];
    if (taler < GARDEN.price) return [false, 'Zu wenig Moneten', 0];
    g.Owned = true;
    g.Beds = Math.max(g.Beds, GARDEN.startBeds);
    return [true, 'Der Münzbaumgarten gehört dir!', -GARDEN.price];
  }
  if (!g.Owned) return [false, 'Kauf zuerst den Garten', 0];
  if (action === 'buyBed') {
    if (g.Beds >= GARDEN.maxBeds) return [false, 'Mehr Beete gehen nicht', 0];
    const price = GARDEN.bedPrice(g.Beds);
    if (taler < price) return [false, 'Zu wenig Moneten', 0];
    g.Beds++;
    return [true, `Beet ${g.Beds} ist umgegraben`, -price];
  }
  if (action === 'plant') {
    const tree = lootById[b];
    if (!Number.isInteger(bed) || bed < 1 || bed > g.Beds) return [false, 'Dieses Beet gibt es nicht', 0];
    if (g.Plots[bed]) return [false, 'Das Beet ist schon belegt', 0];
    if (!tree || tree.type !== 'tree' || !(g.Inv[b] > 0)) return [false, 'Diese Samen hast du nicht', 0];
    take(b);
    const golden = rnd() < GARDEN.goldenChance;
    g.Plots[bed] = { Tree: b, Planted: t, Bonus: 0, Harvested: 0, Boost: 1, BoostEnd: 0 };
    if (golden) g.Plots[bed].Golden = true;
    return [true, golden ? `✨ ${tree.seed} in Beet ${bed} gesät: Es wächst ein ${treeName(tree, true)}!` : `${tree.seed} in Beet ${bed} gesät`, 0];
  }
  if (action === 'use') {
    const tool = lootById[a];
    if (!tool || tool.type !== 'tool' || !(g.Inv[a] > 0)) return [false, 'Das hast du nicht', 0];
    const kind = kindName[tool.kind];
    if (kind === 'Moneten') {
      take(a);
      return [true, `+${fmt(tool.amount)} Moneten aus ${tool.name}`, tool.amount];
    }
    if (kind === 'Bed') {
      if (g.Beds >= GARDEN.maxBeds) return [false, 'Mehr Beete gehen nicht', 0];
      take(a);
      g.Beds++;
      return [true, `${tool.name}: Beet ${g.Beds} ist umgegraben`, 0];
    }
    const i = Number(b);
    const plot = g.Plots[i];
    if (!plot) return [false, 'Auf dem Beet wächst nichts', 0];
    if (kind === 'Water') {
      const left = grownAt(asPlot(plot)) - t;
      if (left <= 0) return [false, 'Der Baum ist schon ausgewachsen', 0];
      plot.Bonus += Math.min(tool.seconds, left);
      take(a);
      return [true, `Beet ${i} gegossen${tool.seconds >= left ? ': ausgewachsen!' : ` (${fmtTime(tool.seconds)} schneller)`}`, 0];
    }
    plot.Boost = tool.mult;
    plot.BoostEnd = t + tool.seconds;
    take(a);
    return [true, `Beet ${i} gedüngt: ×${tool.mult} Ernte für ${fmtTime(tool.seconds)}`, 0];
  }
  if (action === 'harvest') {
    const got = {};
    const gone = [];
    for (const [key, plot] of Object.entries(g.Plots)) {
      if (a !== 'all' && Number(key) !== bed) continue;
      const pl = asPlot(plot);
      const n = ripe(pl, t);
      if (n > 0) {
        got[plot.Tree] = (got[plot.Tree] || 0) + harvestFruits(pl, t);
        plot.Harvested = t;
        plot.Count = (plot.Count || 0) + n;
        // Grenze erreicht: der Baum ist abgeerntet und verschwindet
        if (plot.Count >= maxHarvests(pl)) {
          gone.push(lootById[plot.Tree].name);
          delete g.Plots[key];
        }
      }
    }
    const ids = Object.keys(got);
    if (!ids.length) return [false, 'Noch nichts reif', 0];
    for (const id of ids) g.Fruits[id] = (g.Fruits[id] || 0) + got[id];
    const list = ids.map((id) => '+' + fruitLabel(lootById[id], got[id])).join(', ');
    return [true, `${list} ins Inventar${gone.length ? ` · ${gone.join(', ')} abgeerntet, das Beet ist frei` : ''}`, 0];
  }
  if (action === 'upgrade') {
    const plot = g.Plots[bed];
    if (!plot) return [false, 'Auf dem Beet wächst nichts', 0];
    const pl = asPlot(plot);
    const tree = lootById[plot.Tree];
    if (stage(pl, t) < 3) return [false, 'Erst wenn der Baum ausgewachsen ist', 0];
    if (harvestsLeft(pl) <= 0) return [false, 'Der Baum ist abgeerntet', 0];
    const cost = upgradeCost(pl);
    if (!cost) return [false, 'Höchste Stufe erreicht', 0];
    if ((g.Fruits[plot.Tree] || 0) < cost.fruits) return [false, `Dafür brauchst du ${fruitLabel(tree, cost.fruits)}`, 0];
    if (taler < cost.taler) return [false, 'Zu wenig Moneten', 0];
    g.Fruits[plot.Tree] -= cost.fruits;
    if (g.Fruits[plot.Tree] <= 0) delete g.Fruits[plot.Tree];
    plot.Level = levelOf(pl) + 1;
    return [true, `${tree.name} ist jetzt auf ${LEVELS[plot.Level].name}`, -cost.taler];
  }
  if (action === 'dig') {
    const plot = g.Plots[bed];
    if (!plot) return [false, 'Auf dem Beet wächst nichts', 0];
    const pl = asPlot(plot);
    const fruits = harvestFruits(pl, t);
    const tree = lootById[plot.Tree];
    delete g.Plots[bed];
    if (fruits > 0) g.Fruits[plot.Tree] = (g.Fruits[plot.Tree] || 0) + fruits;
    const extra = fruits > 0 ? ` · +${fruitLabel(tree, fruits)} ins Inventar` : '';
    // nur ein noch nicht ausgewachsener Baum gibt seine Samen zurück
    if (stage(pl, t) < 3) {
      g.Inv[plot.Tree] = (g.Inv[plot.Tree] || 0) + 1;
      return [true, `${tree.name} ausgegraben, die ${tree.seed} liegen wieder im Inventar${extra}`, 0];
    }
    return [true, `${tree.name} ausgerissen, das Beet ist frei${extra}`, 0];
  }
  // Früchte kann man nicht verkaufen: Sie liegen im Inventar und sind Futter für die Haustiere (Pet-EP)
  if (action === 'sell') return [false, 'Früchte kann man nicht verkaufen. Füttere damit deine Haustiere (Inventar › Haustiere).', 0];
  // Samen ziehen: seedCost Früchte eines Baums → ein Samen desselben Baums
  if (action === 'seed') {
    const tree = lootById[a];
    if (!tree || tree.type !== 'tree') return [false, 'Diesen Baum gibt es nicht', 0];
    const cost = seedCost(tree);
    if ((g.Fruits[a] || 0) < cost) return [false, `Dafür brauchst du ${fruitLabel(tree, cost)}`, 0];
    g.Fruits[a] -= cost;
    if (g.Fruits[a] <= 0) delete g.Fruits[a];
    g.Inv[a] = (g.Inv[a] || 0) + 1;
    return [true, `${fruitLabel(tree, cost)} eingetauscht: 1 ${tree.seed}`, 0];
  }
  if (action === 'fence') {
    const fence = fenceById[a];
    if (!fence) return [false, 'Diesen Zaun gibt es nicht', 0];
    if (!fence.standard && !(g.Inv[a] > 0)) return [false, 'Diesen Zaun hast du nicht', 0];
    g.Fence = a;
    return [true, `${fence.name} angebracht`, 0];
  }
  return [false, 'Ungültig', 0];
}
