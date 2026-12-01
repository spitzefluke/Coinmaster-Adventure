// Skill-Icons für Roblox: ein Bild pro Skilltree (z. B. SkillIcons-Zauberwald.png), 8 pro Zeile,
// je 128 × 128 Pixel, höchstens 1024 × 1024 (größere Bilder verkleinert Roblox). In Roblox schneidet
// ImageRectOffset/ImageRectSize ein Icon heraus. Solange ein Bild nicht hochgeladen ist
// (Eintrag in UITheme.SkillIconSheets leer), zeigt GameUI.SkillIcon ein Emoji.
//
// Aufbau eines Icons: ein Haupt-Symbol (Linien im 24er-Raster wie spiel/js/icons.js), optional ein
// kleines Abzeichen unten rechts (Kleeblatt = Luck, Plus = mehr, Pfeil = Steigerung …). Die Farbe kommt
// vom Zweig, Portale tragen einen gestrichelten Ring, geheime Skills einen violetten Geheim-Rahmen.

import { ICON_PATHS as P } from '../../spiel/js/icons.js';

export const SKILL_ICON_CELL = 128;
export const SKILL_ICON_COLS = 8;

// Ein Bild pro Baum: Datei und Name in UITheme.SkillIconSheets
export const SKILL_SHEETS = {
  main: { file: 'SkillIcons-Zauberwald.png', lua: 'Zauberwald', name: '🌳 Zauberwald' },
  pilz: { file: 'SkillIcons-Pilzhain.png', lua: 'Pilzhain', name: '🍄 Pilzhain' },
  drache: { file: 'SkillIcons-Drachenhort.png', lua: 'Drachenhort', name: '🐉 Drachenhort' },
  himmel: { file: 'SkillIcons-Himmelstempel.png', lua: 'Himmelstempel', name: '⛩️ Himmelstempel' },
  nova: { file: 'SkillIcons-Supernova.png', lua: 'Supernova', name: '🌌 Supernova' },
};

// Farben je Zweig: hell, mittel, dunkel
const TINT = {
  kern: ['#fff3c4', '#f3d77a', '#b8862b'],
  coins: ['#fff0b0', '#f2c14e', '#b07a1c'],
  taschen: ['#ffe0c2', '#e09a5a', '#9a5a24'],
  garten: ['#e2ffc4', '#8fd65a', '#3f8f2a'],
  mut: ['#f3dcff', '#c98aff', '#7a3fb8'],
  pets: ['#d4fff0', '#4fd6a6', '#1f8a64'],
  edel: ['#e0f7ff', '#7fd8ff', '#2a86b8'],
  welten: ['#e4e8ff', '#8f9cff', '#4250c0'],
  rb: ['#d8ffff', '#46d6d6', '#147f86'],
  pilz: ['#fff0d6', '#f0c27a', '#a8742a'],
  wurzel: ['#e6ffc8', '#9fe36b', '#4a8f2a'],
  gift: ['#f6e0ff', '#d79bff', '#8a46c0'],
  sporen: ['#dcfff6', '#7ef0d0', '#21957a'],
  myzel: ['#fff4d0', '#d8c27a', '#8f7428'],
  drache: ['#ffe2c8', '#ff9a5c', '#b8481a'],
  brut: ['#d8fff0', '#4fd6a6', '#1f8a64'],
  schatz: ['#e4f8ff', '#7fd8ff', '#2a86b8'],
  feuer: ['#ffe0c8', '#ff7a45', '#b0301a'],
  schwingen: ['#ffe4ec', '#ff9fb0', '#b8466a'],
  himmel: ['#e6f4ff', '#9fd3ff', '#3f7ab8'],
  pilger: ['#e4e8ff', '#8f9cff', '#4250c0'],
  gebet: ['#fff6d6', '#ffe08a', '#b8862b'],
  opfer: ['#ffe8d0', '#e0a060', '#9a5a24'],
  bluete: ['#ffe8f2', '#ffb3d1', '#c0507e'],
  nova: ['#fffbe0', '#fff2a8', '#c0a040'],
  kometen: ['#e0f6ff', '#7fd8ff', '#2a86b8'],
  gravitation: ['#fff0dc', '#ffb35c', '#b8641a'],
  loch: ['#f0e0ff', '#c77dff', '#6a2ab0'],
  nebel: ['#ffe4f0', '#ff7eb6', '#b02a6a'],
  kristall: ['#dcfff8', '#6ff2e0', '#1f9a8a'],
  sternbild: ['#fffbe0', '#ffe680', '#b8962a'],
  secret: ['#ffffff', '#e0c8ff', '#9a6af0'],
};

// Eigene Symbole (24er-Raster)
const G = {
  seed: '<path d="M12 6.5c3 2.8 3.6 7 0 12.5-3.6-5.5-3-9.7 0-12.5Z"/><path d="M12 10v6"/><path d="M12 2v2M5 4.5l1.3 1.3M19 4.5l-1.3 1.3M2.5 11.5h2M19.5 11.5h2"/>',
  coinSearch: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><circle cx="10.5" cy="10.5" r="3"/><path d="M10.5 9.2v2.6"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.6"/><path d="M12 10.6v2.8"/>',
  coinRain: '<circle cx="8" cy="16.5" r="4"/><circle cx="16.5" cy="13.5" r="4"/><path d="M8 15v3M16.5 12v3M5.5 3v4M11.5 2v5M18 3.5v4"/>',
  moneyBag: '<path d="M9 6h6l-1.5-2.5h-3L9 6Z"/><path d="M9 6c-4 2.5-5.5 6.5-5 9.5.4 3 3 5 8 5s7.6-2 8-5c.5-3-1-7-5-9.5"/><path d="M12 9.5v8M14 11.5c-.5-.8-1.2-1.1-2-1.1-1.2 0-2 .6-2 1.6 0 2.2 4 1.2 4 3.4 0 1-.9 1.6-2 1.6-.9 0-1.7-.4-2.2-1.2"/>',
  mushroom: '<path d="M3.5 12a8.5 7.5 0 0 1 17 0Z"/><path d="M9.5 12v6a2.5 2.5 0 0 0 5 0v-6"/><circle cx="9" cy="8.5" r="1.2"/><circle cx="14.8" cy="7.6" r="1"/>',
  backpack: '<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/><path d="M8 13.5h8v4H8z"/><path d="M12 13.5v1.5"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/><path d="M9.5 18.5h5"/>',
  balance: '<path d="M12 4v15M8 20h8M4.5 7h15"/><path d="M4.5 7 2 13a2.5 2.5 0 0 0 5 0L4.5 7ZM19.5 7 17 13a2.5 2.5 0 0 0 5 0l-2.5-6Z"/><circle cx="12" cy="4" r="1"/>',
  weight: '<path d="M7.5 9h9l3 11h-15l3-11Z"/><circle cx="12" cy="6" r="2.6"/><path d="M10 15.5h4"/>',
  leaf: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14Z"/><path d="M5 19l8-8"/>',
  plantFast: '<path d="M14 21v-9"/><path d="M14 12c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5Z"/><path d="M14 14c0-3.5 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6Z"/><path d="M9 21h10"/><path d="M1.5 12h3M2 15.5h3M1.5 19h3"/>',
  wateringCan: '<path d="M5 9h9v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9Z"/><path d="M14 11.5l5-4.5 1.5 1.5M5 11H3.5a1.5 1.5 0 0 0 0 3H5"/><path d="M7 9V7.5a2.5 2.5 0 0 1 5 0V9"/><path d="M20.5 10.5v1.2M19 12.5v1.2"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  flask: '<path d="M9.5 3h5M10.5 3v6L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L13.5 9V3"/><path d="M7.5 15h9"/><circle cx="11" cy="17.8" r=".7" fill="currentColor"/><circle cx="14" cy="18.6" r=".7" fill="currentColor"/>',
  flasks: '<path d="M4.5 3.5h5M5.5 3.5v12a1.5 1.5 0 0 0 3 0v-12M14.5 3.5h5M15.5 3.5v12a1.5 1.5 0 0 0 3 0v-12"/><path d="M5.5 10h3M15.5 8h3"/><path d="M3 20.5h18"/>',
  dna: '<path d="M7 3c0 5 10 4 10 9s-10 4-10 9M17 3c0 5-10 4-10 9s10 4 10 9"/><path d="M8.6 6.5h6.8M8.6 17.5h6.8"/>',
  cloudBolt: '<path d="M7 14h10a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 6.6 5.2 4.4 4.4 0 0 0 7 14Z"/><path d="m13 14-3 4h3l-2 3.5"/>',
  collar: '<ellipse cx="12" cy="9.5" rx="8" ry="3.5"/><path d="M4 9.5v2c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-2"/><path d="M12 15v2"/><circle cx="12" cy="19.2" r="2.2"/>',
  apple: '<path d="M12 7.5c-1.5-1-5-1.5-6.5 1.5S5 17 8 19.5c1.5 1.2 2.8.8 4 .3 1.2.5 2.5.9 4-.3 3-2.5 4-7.5 2.5-10.5S13.5 6.5 12 7.5Z"/><path d="M12 7.5c0-2 1-3.5 3-4.5"/>',
  wolf: '<path d="M5 3l3 5h8l3-5 1 9-3 4-5 5-5-5-3-4 1-9Z"/><path d="M9.3 12.2h.01M14.7 12.2h.01"/><path d="M11 16h2l-1 1.5-1-1.5Z"/>',
  owl: '<path d="M6 4l2 2.5h8L18 4v10a6 6 0 0 1-12 0V4Z"/><circle cx="9.5" cy="10.5" r="2"/><circle cx="14.5" cy="10.5" r="2"/><path d="M11.3 13.5 12 15l.7-1.5"/><path d="M9 21l1-2M15 21l-1-2"/>',
  dragon: '<path d="M4 18c0-6 3-11 9-11l3-3 1 3.5L20 9l-2 2 2 3-4-.5c-1 3-3.5 4.5-7 4.5"/><path d="M4 18h5"/><circle cx="14" cy="10.5" r=".8" fill="currentColor"/><path d="M8 7 6 4M11 6.5 10 3.5"/>',
  wingedBoot: '<path d="M4 4h4.5v7l5.5 3a2.2 2.2 0 0 1 1.2 2V17H4V4Z"/><path d="M4 17v2.5h12V17"/><path d="M11 6c2-2 5-3 9-2.5-1 2-3 3.3-5 3.8 1.5.2 3 .8 4 1.8-2 .8-4 .8-6 .2"/>',
  sneaker: '<path d="M4 16.5c0-2 .5-6 2-8l3 2c1.5 1 3 1 4 0l1.5 2.5L19.5 14c1.3.5 1.8 1.5 1.8 2.5v1H4v-1Z"/><path d="M4 19.5h17.3"/><path d="M9.5 11.5l1.2 1.5M12 12.5l1 1.5"/><path d="M.8 10h2.4M.5 13h2.2"/>',
  island: '<path d="M3.5 12h17l-3 4.5-5.5 5-5.5-5-3-4.5Z"/><path d="M8 16.5h8M10 19h4"/><path d="M12 12V7.5M12 7.5c-1.5-2-4-2.2-5.8-1.2M12 7.5c1.5-2 4-2.2 5.8-1.2M12 7.5c0-1.8 1-3.3 2.8-3.8"/><path d="M1.5 20h3M19.5 20h3"/>',
  torii: '<path d="M2.5 5c3 1 16 1 19 0M4 9h16M7 6v15M17 6v15M12 9V6"/>',
  ember: '<path d="M5 18c0-3 3-5 7-5s7 2 7 5-3 3-7 3-7 0-7-3Z"/><path d="m9 17 2 1.5 2-2 2 1.5"/><path d="M8 10l1-2M12 9.5V6M16 10l-1-2"/>',
  seedSprout: '<path d="M12 21c-3 0-5-1.5-5-3.5S9 14 12 14s5 1.5 5 3.5-2 3.5-5 3.5Z"/><path d="M12 14V9.5"/><path d="M12 9.5c0-3-2-5-5-5 0 3 2 5 5 5ZM12 10.5c0-2.5 2-4.5 5-4.5 0 2.5-2 4.5-5 4.5Z"/>',
  chest: '<path d="M3 10.5a4.5 4.5 0 0 1 4.5-4.5h9a4.5 4.5 0 0 1 4.5 4.5v.5H3v-.5Z"/><rect x="3" y="11" width="18" height="9" rx="1"/><path d="M10.5 11v3h3v-3"/>',
  phoenix: '<path d="M12 21c-1-3-1-5 0-7"/><path d="M12 14c-3 0-6-2-8.5-6 2 0 4 .5 5.5 1.5C8.5 7 8 5 8.5 3c2 1.5 3 3.5 3.5 6 .5-2.5 1.5-4.5 3.5-6 .5 2-.5 4-1 6.5 1.5-1 3.5-1.5 5.5-1.5-2.5 4-5.5 6-8.5 6Z"/><path d="M9 21c1-1.5 2-2 3-2s2 .5 3 2"/>',
  torch: '<path d="M10 12h4l-1 9h-2l-1-9Z"/><path d="M8.5 12h7"/><path d="M12 11c2 0 3-1.5 3-3.5 0-2-1.5-3-2-5-1 1-1 2-1.5 2.5C11 4 10.5 3.5 10 3c-1 1.5-1 3-1 4.5C9 9.5 10 11 12 11Z"/>',
  clock: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l3 2"/><path d="M5 4.5 7.5 6M19 4.5 16.5 6"/>',
  nova: '<path d="m12 2.5 1.8 5.7 5.7-1.8-3.4 4.9 4.9 2.2-5.8.8.8 5.9-4-4.4-4 4.4.8-5.9-5.8-.8 4.9-2.2-3.4-4.9 5.7 1.8L12 2.5Z"/><circle cx="12" cy="12" r="2.2"/>',
  ring: '<circle cx="12" cy="12" r="10.6" stroke-dasharray="2.6 2.2"/>',
  // Pilzhain
  fairyRing: '<path d="M6 11.5a6 5.5 0 0 1 12 0Z"/><path d="M10 11.5v4a2 2 0 0 0 4 0v-4"/><circle cx="10" cy="8.7" r=".9" fill="currentColor"/><circle cx="14" cy="8.2" r=".8" fill="currentColor"/><ellipse cx="12" cy="18.5" rx="9.5" ry="3" stroke-dasharray="0.8 2.4"/>',
  roots: '<path d="M8 3h8M12 3v7M12 10c-1 3-4 4-7 5M12 10c1 3 4 4 7 5M12 10v5c0 2-1 4-3 6M12 15c0 2 1 4 3 6M5 15l-2 3M19 15l2 3"/>',
  dewLeaf: '<path d="M3 21C3 13 7.5 8.5 15.5 8.5c0 8-4.5 12.5-12.5 12.5Z"/><path d="M3 21l7-7"/><path d="M18.5 2.5c-1.5 2-2.5 3.2-2.5 4.5a2.5 2.5 0 0 0 5 0c0-1.3-1-2.5-2.5-4.5Z"/>',
  flower: '<circle cx="12" cy="5.2" r="2.6"/><circle cx="15.6" cy="8.2" r="2.6"/><circle cx="14.2" cy="12.4" r="2.6"/><circle cx="9.8" cy="12.4" r="2.6"/><circle cx="8.4" cy="8.2" r="2.6"/><circle cx="12" cy="9.4" r="1.4" fill="currentColor"/><path d="M12 15.5V21M12 18.5c1.8-1.8 3.6-2 5-1.2"/>',
  oldTree: '<path d="M12 21v-6M12 15c-3 0-7-1.5-7-5 0-2.5 2-3.5 3-3.5C8 4 10 2.5 12 2.5S16 4 16 6.5c1 0 3 1 3 3.5 0 3.5-4 5-7 5Z"/><path d="M12 18l-3.5 3M12 18l3.5 3M12 12.5l-2-2M12 13.5l2-2"/>',
  honey: '<path d="M6 9h12v8a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9Z"/><path d="M5 9h14M8 9V6.5h8V9"/><path d="M14 12v3a1.5 1.5 0 0 0 3 0v-3"/><path d="M11 2.5v2"/>',
  poison: '<path d="M12 3c-3 4.5-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-3-6.5-6-11Z"/><path d="M9.6 14.6h.01M14.4 14.6h.01M10.4 17.8h3.2"/>',
  cauldron: '<path d="M3.5 10h17M5 10c0 6 3 10 7 10s7-4 7-10"/><path d="M7.5 19.5 6 22M16.5 19.5 18 22"/><circle cx="9.5" cy="6.5" r="1.6"/><circle cx="14.5" cy="4.2" r="1.2"/><circle cx="13" cy="7.5" r="1"/>',
  skullBottle: '<path d="M10 3h4M10.5 3v4L7 10v9.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5V10l-3.5-3V3"/><circle cx="12" cy="13.8" r="2.6"/><path d="M11 17.6h2M11.1 13.6h.01M12.9 13.6h.01"/>',
  sporeCloud: '<path d="M7 14.5h10a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 6.6 5.7 4.4 4.4 0 0 0 7 14.5Z"/><circle cx="7.5" cy="18.3" r=".9" fill="currentColor"/><circle cx="12" cy="20.3" r=".9" fill="currentColor"/><circle cx="16.5" cy="18.3" r=".9" fill="currentColor"/><circle cx="9.8" cy="22" r=".7" fill="currentColor"/><circle cx="14.2" cy="22" r=".7" fill="currentColor"/>',
  network: '<circle cx="12" cy="12" r="2.2"/><circle cx="5" cy="5.5" r="1.7"/><circle cx="19" cy="5.5" r="1.7"/><circle cx="5" cy="18.5" r="1.7"/><circle cx="19" cy="18.5" r="1.7"/><path d="M10.4 10.5 6.3 6.8M13.6 10.5l4.1-3.7M10.4 13.5l-4.1 3.7M13.6 13.5l4.1 3.7M5 7.2v9.6M19 7.2v9.6"/>',
  humus: '<path d="M3 20.5c1-4 4.5-6 9-6s8 2 9 6Z"/><path d="M12 14.5V9.5M12 9.5c0-2.5-2-4-4.5-4 0 2.5 2 4 4.5 4ZM12 10.5c0-2 1.8-3.5 4-3.5 0 2-1.8 3.5-4 3.5Z"/><circle cx="8" cy="18.3" r=".7" fill="currentColor"/><circle cx="15.5" cy="17.8" r=".7" fill="currentColor"/>',
  spirit: '<path d="M5.5 20.5V11a6.5 6.5 0 0 1 13 0v9.5l-2.2-1.6-2.1 1.6-2.2-1.6-2.2 1.6-2.1-1.6-2.2 1.6Z"/><circle cx="9.8" cy="11.5" r="1" fill="currentColor"/><circle cx="14.2" cy="11.5" r="1" fill="currentColor"/><path d="M15 4.5c1-2 3-2.6 5.2-2.2-.5 2-2 3.5-4.6 3.6"/>',
  // Drachenhort
  dragonEgg: '<path d="M12 3c3.8 0 7 6 7 10.5A7 7 0 0 1 5 13.5C5 9 8.2 3 12 3Z"/><path d="M8.5 10.5c1 1 2.5 1 3.5 0 1 1 2.5 1 3.5 0M7.3 14.5c1.2 1.2 3.2 1.2 4.7 0 1.5 1.2 3.5 1.2 4.7 0M9 18c1 .8 2 .8 3 0 1 .8 2 .8 3 0"/>',
  hatchling: '<path d="M4 15h16l-2 4.5a2 2 0 0 1-1.8 1.5H7.8A2 2 0 0 1 6 19.5L4 15Z"/><path d="m4 15 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2"/><path d="M8.5 13V9a3.5 3.5 0 0 1 7 0v4"/><path d="M10 5.7 9 3M14 5.7l1-2.7"/><circle cx="10.6" cy="9" r=".8" fill="currentColor"/><circle cx="13.4" cy="9" r=".8" fill="currentColor"/>',
  drumstick: '<path d="M14.5 3.5a5.5 5.5 0 0 1 4 9.5c-1.5 1.5-4 2-6 1l-3.5 3.5a2 2 0 1 1-2.5 2.5 2 2 0 1 1-2.5-2.5L8 14c-1-2-.5-4.5 1-6a5.5 5.5 0 0 1 5.5-4.5Z"/>',
  hoard: '<path d="M3 20.5c1.5-4 4-6.5 9-6.5s7.5 2.5 9 6.5Z"/><circle cx="8.8" cy="11.2" r="2.4"/><circle cx="15" cy="10" r="2.4"/><circle cx="12" cy="5.6" r="2"/><path d="M7 18h.01M12 17h.01M16.8 18.3h.01"/>',
  gemBed: '<path d="M3 17c0-2 4-3 9-3s9 1 9 3-4 3.5-9 3.5S3 19 3 17Z"/><path d="M8.5 4.5h7L18 8.5l-6 6-6-6 2.5-4Z"/><path d="M6 8.5h12M10.5 4.5 12 14.5l1.5-10"/>',
  anvil: '<path d="M3.5 9.5h12c0 3-2 4.5-4 5V17h3v3.5H5.5V17h3v-2.5c-3-.5-5-2-5-5Z"/><path d="M15.5 9.5h4"/><path d="m15 2.5 4 4M17 4.5 12.5 9"/>',
  crownBig: '<path d="M3 17.5h18l1.5-11-6 4.5L12 3.5l-4.5 7.5-6-4.5L3 17.5Z"/><path d="M3 21h18"/><circle cx="12" cy="13.3" r="1.5"/>',
  volcano: '<path d="M2.5 20.5 8.5 9h7l6 11.5Z"/><path d="M8.5 9c1 2 2.2 1.5 3.5 0 1.3 1.5 2.5 2 3.5 0"/><path d="M10.5 6c0-2 .8-3 1.8-3.5M14 5.8c.5-1.5 1.5-2.1 2.6-2.1"/>',
  wing: '<path d="M3 20.5c0-9 5-15 18-16-1.5 3-3.5 5-6 6 2 0 3.5.5 4.5 1.5-2 1.5-4.5 2-7 2 1.5.5 2.5 1.5 3 2.5-4 1-8 .5-12.5 4Z"/><path d="M8 15.5c2-3 4.5-5 8-6.5"/>',
  dragonBlood: '<path d="M12 2.5c-3.5 5-7 8.5-7 12.5a7 7 0 0 0 14 0c0-4-3.5-7.5-7-12.5Z"/><path d="M8.5 13.5c1 1 2.5 1 3.5 0 1 1 2.5 1 3.5 0M9.5 17.3c.8.8 1.8.8 2.5 0 .7.8 1.7.8 2.5 0"/>',
  // Himmelstempel
  route: '<path d="M4 20c4 0 6-3 6-6s3-4.5 6.5-4.5" stroke-dasharray="2 2.6"/><path d="M17 2.5c2.2 0 4 1.8 4 4 0 3-4 6.5-4 6.5s-4-3.5-4-6.5c0-2.2 1.8-4 4-4Z"/><circle cx="17" cy="6.5" r="1.2"/><circle cx="4" cy="20" r="1.4"/>',
  starMap: '<path d="m3 6 6-2.5L15 6l6-2.5V18L15 20.5 9 18l-6 2.5Z"/><path d="M9 3.5V18M15 6v14.5"/>',
  prayer: '<path d="M12 21V9c0-2-1-4-2.5-5.5L8 5c-1 1-1.5 2.5-1.5 4v5l-2 3 3.5 4H12Z"/><path d="M12 21V9c0-2 1-4 2.5-5.5L16 5c1 1 1.5 2.5 1.5 4v5l2 3-3.5 4H12Z"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15L6 17Z"/><path d="M10 21a2 2 0 0 0 4 0"/><path d="M12 3v2"/>',
  lotus: '<path d="M12 18c-2-2-3-5-3-8 0-2 1.2-4 3-6 1.8 2 3 4 3 6 0 3-1 6-3 8Z"/><path d="M12 18c-3 0-6.5-1.5-8-5 2-.7 4.2-.6 6 .3M12 18c3 0 6.5-1.5 8-5-2-.7-4.2-.6-6 .3"/><path d="M4 21h16"/>',
  candle: '<rect x="9" y="10" width="6" height="11" rx="1"/><path d="M12 10V8.2"/><path d="M12 7.6c1.5 0 2.3-1 2.3-2.4 0-1.3-1-2.1-2.3-3.6-1.3 1.5-2.3 2.3-2.3 3.6 0 1.4.8 2.4 2.3 2.4Z"/><path d="M6.5 21h11"/>',
  offering: '<path d="M3 13h18c0 4-4 7.5-9 7.5S3 17 3 13Z"/><circle cx="12" cy="7.8" r="4"/><path d="M12 6.3v3"/>',
  blossom: [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 12 11)" d="M12 11c-2-1.6-2.4-4.6-1-6.8l1 1 1-1c1.4 2.2 1 5.2-1 6.8Z"/>`).join('') + '<circle cx="12" cy="11" r="1.3" fill="currentColor"/><path d="M5 19.5l1 1M18 18.5l1 1M11.5 21.5l1 .5"/>',
  ladder: '<path d="M8 21V8M16 21V8M8 18h8M8 14.5h8M8 11h8"/><path d="M5 8.5h14a3 3 0 0 0 .3-6A4 4 0 0 0 12 3 3.5 3.5 0 0 0 5 8.5Z"/>',
  // Supernova
  starHeart: '<path d="M12 19s-6.5-3.9-6.5-8.6A3.6 3.6 0 0 1 12 8.4a3.6 3.6 0 0 1 6.5 2c0 4.7-6.5 8.6-6.5 8.6Z"/><path d="M12 2.5V5M3.5 6l1.8 1.5M20.5 6l-1.8 1.5M2.5 13.5h2M19.5 13.5h2"/>',
  comet: '<circle cx="16.5" cy="7.5" r="3.8"/><path d="M13.6 10.4 3.5 20.5M12.8 7.6 4.5 11.5M16.4 11.4 12.5 19.5"/>',
  impact: '<path d="M2.5 19.5c1.5-3 5-4.5 9.5-4.5s8 1.5 9.5 4.5"/><path d="M7 19.5c1-1.5 2.8-2.3 5-2.3s4 .8 5 2.3"/><path d="M12 12V7.5M8 12.5 5.5 9M16 12.5 18.5 9"/><path d="m12 2.5 1.2 2.5h-2.4Z"/>',
  comets: '<circle cx="18" cy="5.5" r="2.6"/><path d="M16.2 7.4 11 12.6M15.5 5.2 11 7.2M18.2 8.1 16 12.3"/><circle cx="9" cy="14.5" r="2.6"/><path d="M7.2 16.4 2.5 21M6.5 14.2 2.5 16M9.2 17.1 7.5 21"/>',
  planet: '<circle cx="12" cy="12" r="5.5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.4" transform="rotate(-20 12 12)"/>',
  orbit: '<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="12" rx="9.5" ry="4"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><circle cx="21.3" cy="12" r="1.2" fill="currentColor"/>',
  gasGiant: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9.5h16.8M3.3 13.5h17.4M5.2 17h13.6M8 6h8"/>',
  core: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5" stroke-dasharray="1.5 2"/><circle cx="12" cy="12" r="10" stroke-dasharray="1 3"/>',
  blackHole: '<circle cx="12" cy="12" r="3.5" fill="currentColor"/><path d="M12 5.5a6.5 6.5 0 0 1 6.5 6.5M12 18.5A6.5 6.5 0 0 1 5.5 12M19.8 8a9 9 0 0 1-3.8 11M4.2 16a9 9 0 0 1 3.8-11"/>',
  spaghetti: '<path d="M3 5c3 0 4 3 7 3s4-2 6-2M3 12c3 0 4 2 7 2s4-2 6-2M3 19c3 0 4-3 7-3s4 2 6 2"/><circle cx="19.5" cy="12" r="2" fill="currentColor"/>',
  wormhole: '<ellipse cx="12" cy="12" rx="9.5" ry="4.5"/><ellipse cx="12" cy="12" rx="6" ry="2.8"/><ellipse cx="12" cy="12" rx="2.8" ry="1.3"/><path d="M2.5 12c0 5 4 8.5 9.5 8.5M21.5 12c0-5-4-8.5-9.5-8.5"/>',
  infinityBig: '<path d="M12 12c-2.5-3.8-9-3.8-9 0s6.5 3.8 9 0 9-3.8 9 0-6.5 3.8-9 0Z"/>',
  singularity: '<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M5.3 5.3l3.5 3.5M15.2 15.2l3.5 3.5M5.3 18.7l3.5-3.5M15.2 8.8l3.5-3.5"/>',
  nebula: '<path d="M4 14c0-4 3.5-7 8-7 3.5 0 6 2 6 4.5S15.5 15 13 15s-3.5-1.5-3.5-3"/><path d="M20 10c0 4-3.5 7.5-8 7.5"/><circle cx="6" cy="6" r=".9" fill="currentColor"/><circle cx="19" cy="18.5" r=".9" fill="currentColor"/><circle cx="17.5" cy="4.5" r=".7" fill="currentColor"/>',
  protostar: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2"/><path d="M5 8.5a8 8 0 0 1 3.5-3.5M19 15.5a8 8 0 0 1-3.5 3.5"/>',
  stardust: '<path d="m8 3 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/><path d="m16.5 10 1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2Z"/><circle cx="6" cy="17" r="1" fill="currentColor"/><circle cx="18.5" cy="5" r="1" fill="currentColor"/>',
  magnetar: '<circle cx="12" cy="12" r="3"/><path d="M12 9C7 3 3 7 5 12s7 3 7 0M12 15c5 6 9 2 7-3s-7-3-7 0"/>',
  cradle: '<path d="M3 11.5c0 5 4 9 9 9s9-4 9-9Z"/><path d="m12 2.5 1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 8.7l-2.5 1.4.6-2.8L8 5.4l2.8-.3Z"/>',
  prism: '<path d="M12 3.5 20.5 19h-17Z"/><path d="M1 12.5h7.5M14 13l8.5-3M14.5 15l8 1"/>',
  facetPlanet: '<path d="M12 2.5 19.5 7v10L12 21.5 4.5 17V7Z"/><path d="M4.5 7 12 11.5 19.5 7M12 11.5v10"/>',
  neutronStar: '<circle cx="12" cy="12" r="3"/><path d="m6 3 4.5 6.5M18 21l-4.5-6.5"/><path d="M4.5 12H6M18 12h1.5M12 4.5V6M12 18v1.5"/>',
  lattice: '<path d="M12 2.5 20 7v10l-8 4.5L4 17V7Z"/><path d="m4 7 8 4.5L20 7M12 11.5v10"/><circle cx="12" cy="11.5" r="1.2" fill="currentColor"/>',
  constellation: '<circle cx="4" cy="17" r="1.4"/><circle cx="9" cy="9" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="20" cy="5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/><path d="M4.8 15.8 8.2 10.2M10.3 9.6l3.4 1.8M15.8 10.8l3.4-4.6M15.4 13.4l1.2 4.7"/>',
  dipper: '<path d="m3 7.5 4 1.5 4 .5 3.5 2.5M14.5 12l1 6 6 .8.5-5.8-6.5-1"/><circle cx="3" cy="7.5" r="1" fill="currentColor"/><circle cx="7" cy="9" r="1" fill="currentColor"/><circle cx="11" cy="9.5" r="1" fill="currentColor"/><circle cx="14.5" cy="12" r="1" fill="currentColor"/><circle cx="15.5" cy="18" r="1" fill="currentColor"/><circle cx="21.5" cy="18.8" r="1" fill="currentColor"/><circle cx="22" cy="13" r="1" fill="currentColor"/>',
  polaris: '<path d="m12 2 1.6 8.4L22 12l-8.4 1.6L12 22l-1.6-8.4L2 12l8.4-1.6Z"/>',
  starRain: '<path d="m8 3 .8 1.8 2 .2-1.5 1.3.4 2L8 7.3 6.3 8.3l.4-2L5.2 5l2-.2Z"/><path d="m16 9 .8 1.8 2 .2-1.5 1.3.4 2-1.7-1-1.7 1 .4-2-1.5-1.3 2-.2Z"/><path d="m9 15 .8 1.8 2 .2-1.5 1.3.4 2-1.7-1-1.7 1 .4-2-1.5-1.3 2-.2Z"/><path d="M4 11.5 2 13.5M13 17.5l-2 2M21.5 4l-2 2"/>',
  bigBang: '<path d="m12 5 1.4 4.2 4.4-1-2.8 3.4 3.4 2.8-4.4.4.4 4.4L12 16.8l-2.4 2.4.4-4.4-4.4-.4L9 11.6 6.2 8.2l4.4 1Z"/><path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.5 4.5 6 6M18 18l1.5 1.5M4.5 19.5 6 18M18 6l1.5-1.5"/>',
  magicCircle: [0, 72, 144, 216, 288].map((a) => {
    const x = (12 + 7.6 * Math.sin((a * Math.PI) / 180)).toFixed(1);
    const y = (12.5 - 7.6 * Math.cos((a * Math.PI) / 180)).toFixed(1);
    return `<path d="M${(x - 2.6).toFixed(1)} ${y}a2.6 2.3 0 0 1 5.2 0Z"/><path d="M${x} ${y}v2"/>`;
  }).join('') + '<path d="M12 9.8v5.4M9.3 12.5h5.4"/>',
};

// Abzeichen unten rechts
const B = {
  clover: '<g fill="currentColor"><path d="M12 11c-3.2-1.3-4.6-6.8-1.6-7.3 1-.2 1.4.4 1.6 1 .2-.6.6-1.2 1.6-1 3 .5 1.6 6-1.6 7.3Z"/><path d="M13 12c1.3-3.2 6.8-4.6 7.3-1.6.2 1-.4 1.4-1 1.6.6.2 1.2.6 1 1.6-.5 3-6 1.6-7.3-1.6Z"/><path d="M12 13c3.2 1.3 4.6 6.8 1.6 7.3-1 .2-1.4-.4-1.6-1-.2.6-.6 1.2-1.6 1-3-.5-1.6-6 1.6-7.3Z"/><path d="M11 12c-1.3 3.2-6.8 4.6-7.3 1.6-.2-1 .4-1.4 1-1.6-.6-.2-1.2-.6-1-1.6.5-3 6-1.6 7.3 1.6Z"/></g>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  up: '<path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/>',
  times: '<path d="M6 6l12 12M18 6 6 18"/>',
  star: P.star,
  bolt: P.bolt,
  sparkle: P.sparkle,
  coin: P.coin,
  infinity: '<path d="M12 12c-2.2-3.2-8-3.2-8 0s5.8 3.2 8 0 8-3.2 8 0-5.8 3.2-8 0Z"/>',
  percent: '<circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/><path d="M18.5 5.5 5.5 18.5"/>',
  crown: '<path d="M3.5 18h17l1-11-5.5 4.5L12 4.5 8 11.5 2.5 7l1 11Z"/>',
  loop: P.auto,
  rainbow: '<path d="M2.5 18a9.5 9.5 0 0 1 19 0M6.5 18a5.5 5.5 0 0 1 11 0"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.4C19.5 15.5 12 20 12 20Z"/>',
  gem: P.gem,
  double: P.double,
  wind: P.wind,
};

// Alle Skills des Zauberwalds in Baum-Reihenfolge.
// id = Skill-ID im Spiel, br = Zweig (Farbe), g = Haupt-Symbol, b = Abzeichen, portal / secret = Sonderrahmen
export const SKILL_ICONS = [
  { id: 'kern', name: 'Kern', br: 'kern', g: G.seed, emoji: '✨' },
  // Coins
  { id: 'coins', name: 'Coins', br: 'coins', g: P.coins, emoji: '🪙' },
  { id: 'coin-luck', name: 'Coin-Luck', br: 'coins', g: P.coin, b: 'clover', emoji: '🍀' },
  { id: 'muenzfund', name: 'Münzfund', br: 'coins', g: G.coinSearch, emoji: '🔍' },
  { id: 'muenzsicht', name: 'Münzsicht', br: 'coins', g: G.eye, emoji: '👀' },
  { id: 'mehr-coins', name: 'Mehr Coins', br: 'coins', g: G.coinRain, emoji: '🌧️' },
  { id: 'magnet', name: 'Magnet', br: 'coins', g: P.magnet, emoji: '🧲' },
  { id: 'gier', name: 'Gier', br: 'coins', g: G.moneyBag, emoji: '💰' },
  { id: 'glueckspilz', name: 'Glückspilz', br: 'coins', g: G.mushroom, b: 'clover', emoji: '🍄' },
  // Taschen
  { id: 'taschen', name: 'Taschen', br: 'taschen', g: G.backpack, emoji: '🎒' },
  { id: 'platz', name: 'Platz', br: 'taschen', g: P.bag, b: 'plus', emoji: '📦' },
  { id: 'unendliche-tasche', name: 'Unendliche Tasche', br: 'taschen', g: P.bag, b: 'infinity', secret: true, emoji: '♾️' },
  { id: 'shop', name: 'Shop', br: 'taschen', g: P.shop, emoji: '🛒' },
  { id: 'rabatt', name: 'Rabatt', br: 'taschen', g: P.tag, b: 'percent', emoji: '🏷️' },
  { id: 'autosell', name: 'Autosell', br: 'taschen', g: G.hourglass, b: 'coin', emoji: '⏳' },
  { id: 'haendler', name: 'Händler', br: 'taschen', g: G.balance, b: 'coin', emoji: '⚖️' },
  // Garten
  { id: 'garten', name: 'Garten', br: 'garten', g: P.sprout, emoji: '🌱' },
  { id: 'wachstum', name: 'Wachstum', br: 'garten', g: G.leaf, b: 'up', emoji: '🌿' },
  { id: 'schnellwuchs', name: 'Schnellwuchs', br: 'garten', g: G.plantFast, emoji: '⏩' },
  { id: 'garten-luck', name: 'Garten-Luck', br: 'garten', g: G.wateringCan, b: 'clover', emoji: '🍀' },
  { id: 'sonnenpfad', name: 'Sonnenpfad', br: 'garten', g: G.sun, emoji: '🌞' },
  { id: 'mondpfad', name: 'Mondpfad', br: 'garten', g: P.moon, b: 'sparkle', emoji: '🌙' },
  // Mutationen
  { id: 'mutationen', name: 'Mutationen', br: 'mut', g: G.flask, emoji: '🧪' },
  { id: 'mut-luck', name: 'Mut-Luck', br: 'mut', g: G.flask, b: 'clover', emoji: '🍀' },
  { id: 'mut-multi', name: 'Mut-Multi', br: 'mut', g: G.flask, b: 'times', emoji: '✖️' },
  { id: 'stapeln', name: 'Stapeln', br: 'mut', g: G.flasks, emoji: '📚' },
  { id: 'stapel', name: 'Stapel', br: 'mut', g: G.dna, emoji: '🧬' },
  { id: 'wetterfuehler', name: 'Wetterfühler', br: 'mut', g: G.cloudBolt, emoji: '🌦️' },
  { id: 'pilzhain', name: 'Portal Pilzhain', br: 'mut', g: G.mushroom, portal: true, emoji: '🍄' },
  // Pets
  { id: 'pets', name: 'Pets', br: 'pets', g: P.paw, emoji: '🐾' },
  { id: 'ausruestung', name: 'Ausrüstung', br: 'pets', g: G.collar, emoji: '🎽' },
  { id: 'pet-slots', name: 'Pet-Slots', br: 'pets', g: P.paw, b: 'plus', emoji: '🐾' },
  { id: 'frucht-xp', name: 'Frucht-XP', br: 'pets', g: G.apple, b: 'star', emoji: '🍎' },
  { id: 'eier', name: 'Eier', br: 'pets', g: P.egg, emoji: '🥚' },
  { id: 'egg-luck', name: 'Egg-Luck', br: 'pets', g: P.egg, b: 'clover', emoji: '🍀' },
  { id: 'doppel-egg', name: 'Doppel-Egg', br: 'pets', g: P.eggs, emoji: '👯' },
  { id: 'rudel', name: 'Rudel', br: 'pets', g: G.wolf, emoji: '🐺' },
  { id: 'weisheit', name: 'Weisheit', br: 'pets', g: G.owl, emoji: '🦉' },
  // Edelsteine
  { id: 'edelsteine', name: 'Edelsteine', br: 'edel', g: P.gem, emoji: '💎' },
  { id: 'polieren', name: 'Polieren', br: 'edel', g: P.gem, b: 'sparkle', emoji: '✨' },
  { id: 'poliertempo', name: 'Poliertempo', br: 'edel', g: P.gem, b: 'bolt', emoji: '⚡' },
  { id: 'stein-luck', name: 'Stein-Luck', br: 'edel', g: P.gem, b: 'clover', emoji: '🍀' },
  { id: 'gramm', name: 'Gramm', br: 'edel', g: G.weight, emoji: '⚖️' },
  { id: 'gramm-chance', name: 'Gramm-Chance', br: 'edel', g: G.weight, b: 'up', emoji: '📈' },
  { id: 'drachenhort', name: 'Portal Drachenhort', br: 'edel', g: G.dragon, portal: true, emoji: '🐉' },
  // Welten
  { id: 'welten', name: 'Welten', br: 'welten', g: P.globe, emoji: '🌍' },
  { id: 'springen', name: 'Springen', br: 'welten', g: P.jump, emoji: '🦘' },
  { id: 'sprungkraft', name: 'Sprungkraft', br: 'welten', g: G.wingedBoot, emoji: '🪽' },
  { id: 'reisen', name: 'Reisen', br: 'welten', g: P.compass, emoji: '🧭' },
  { id: 'fast-travel', name: 'Fast Travel', br: 'welten', g: P.pin, b: 'bolt', emoji: '📍' },
  { id: 'tempo', name: 'Tempo', br: 'welten', g: G.sneaker, emoji: '👟' },
  { id: 'fliegende-inseln', name: 'Fliegende Inseln', br: 'welten', g: G.island, secret: true, emoji: '🏝️' },
  { id: 'himmelstempel', name: 'Portal Himmelstempel', br: 'welten', g: G.torii, portal: true, emoji: '⛩️' },
  // Rebirth
  { id: 'wiedergeburt', name: 'Wiedergeburt', br: 'rb', g: P.rebirth, emoji: '🔄' },
  { id: 'ur-kraft', name: 'Ur-Kraft', br: 'rb', g: P.flame, emoji: '🔥' },
  { id: 'urfeuer', name: 'Urfeuer', br: 'rb', g: P.flame, b: 'crown', emoji: '🔥' },
  { id: 'glut', name: 'Glut', br: 'rb', g: G.ember, emoji: '🔥' },
  { id: 'saat', name: 'Saat', br: 'rb', g: G.seedSprout, emoji: '🌱' },
  { id: 'erbe', name: 'Erbe', br: 'rb', g: G.chest, emoji: '🎁' },
  { id: 'startkapital', name: 'Startkapital', br: 'rb', g: G.chest, b: 'coin', emoji: '💵' },
  { id: 'phoenix', name: 'Phoenix', br: 'rb', g: G.phoenix, emoji: '🦅' },
  { id: 'ew-flamme', name: 'Ew. Flamme', br: 'rb', g: G.torch, emoji: '♾️' },
  { id: 'zeitschleife', name: 'Zeitschleife', br: 'rb', g: G.clock, b: 'loop', emoji: '⏳' },
  { id: 'supernova', name: 'Portal Supernova', br: 'rb', g: G.nova, portal: true, emoji: '🌌' },
  // ── 🍄 Pilzhain (eigenes Bild) ──
  { tree: 'pilz', id: 'pilzring', name: 'Pilzring', br: 'pilz', g: G.fairyRing, emoji: '🍄' },
  { tree: 'pilz', id: 'wurzelgeflecht', name: 'Wurzelgeflecht', br: 'wurzel', g: G.roots, emoji: '🌱' },
  { tree: 'pilz', id: 'morgentau', name: 'Morgentau', br: 'wurzel', g: G.dewLeaf, emoji: '💧' },
  { tree: 'pilz', id: 'bluetezeit', name: 'Blütezeit', br: 'wurzel', g: G.flower, b: 'percent', emoji: '🌻' },
  { tree: 'pilz', id: 'uralter-baum', name: 'Uralter Baum', br: 'wurzel', g: G.oldTree, emoji: '🌳' },
  { tree: 'pilz', id: 'nektar', name: 'Nektar', br: 'wurzel', g: G.honey, emoji: '🍯' },
  { tree: 'pilz', id: 'giftdruese', name: 'Giftdrüse', br: 'gift', g: G.poison, emoji: '🧪' },
  { tree: 'pilz', id: 'mutagen-quelle', name: 'Mutagen-Quelle', br: 'gift', g: G.cauldron, emoji: '🧬' },
  { tree: 'pilz', id: 'toxin', name: 'Toxin', br: 'gift', g: G.skullBottle, b: 'percent', emoji: '☠️' },
  { tree: 'pilz', id: 'mutantenkoenig', name: 'Mutantenkönig', br: 'gift', g: G.mushroom, b: 'crown', emoji: '🦠' },
  { tree: 'pilz', id: 'sporenwolke', name: 'Sporenwolke', br: 'sporen', g: G.sporeCloud, emoji: '🌫️' },
  { tree: 'pilz', id: 'riesenpilz', name: 'Riesenpilz', br: 'sporen', g: G.mushroom, b: 'coin', emoji: '🍄' },
  { tree: 'pilz', id: 'regenbogenpilz', name: 'Regenbogenpilz', br: 'sporen', g: G.mushroom, b: 'rainbow', emoji: '🌈' },
  { tree: 'pilz', id: 'myzelnetz', name: 'Myzelnetz', br: 'myzel', g: G.network, emoji: '🕸️' },
  { tree: 'pilz', id: 'humus', name: 'Humus', br: 'myzel', g: G.humus, emoji: '🍂' },
  { tree: 'pilz', id: 'waldgeist', name: 'Waldgeist', br: 'myzel', g: G.spirit, emoji: '👻' },
  { tree: 'pilz', id: 'zauberpilz-kreis', name: 'Zauberpilz-Kreis', br: 'pilz', g: G.magicCircle, secret: true, emoji: '✨' },
  // ── 🐉 Drachenhort (eigenes Bild) ──
  { tree: 'drache', id: 'drachenei', name: 'Drachenei', br: 'drache', g: G.dragonEgg, emoji: '🥚' },
  { tree: 'drache', id: 'drachenjunges', name: 'Drachenjunges', br: 'brut', g: G.hatchling, emoji: '🐲' },
  { tree: 'drache', id: 'fuetterung', name: 'Fütterung', br: 'brut', g: G.drumstick, emoji: '🍖' },
  { tree: 'drache', id: 'brutstaette', name: 'Brutstätte', br: 'brut', g: P.nest, b: 'percent', emoji: '🪺' },
  { tree: 'drache', id: 'drachenmutter', name: 'Drachenmutter', br: 'brut', g: G.dragon, b: 'heart', emoji: '🐉' },
  { tree: 'drache', id: 'hort', name: 'Hort', br: 'schatz', g: G.hoard, emoji: '💰' },
  { tree: 'drache', id: 'juwelenbett', name: 'Juwelenbett', br: 'schatz', g: G.gemBed, emoji: '💎' },
  { tree: 'drache', id: 'drachenschmiede', name: 'Drachenschmiede', br: 'schatz', g: G.anvil, b: 'percent', emoji: '⚒️' },
  { tree: 'drache', id: 'krone', name: 'Krone', br: 'schatz', g: G.crownBig, b: 'gem', emoji: '👑' },
  { tree: 'drache', id: 'feueratem', name: 'Feueratem', br: 'feuer', g: P.flame, b: 'coin', emoji: '🔥' },
  { tree: 'drache', id: 'lava', name: 'Lava', br: 'feuer', g: G.volcano, b: 'bolt', emoji: '🌋' },
  { tree: 'drache', id: 'inferno', name: 'Inferno', br: 'feuer', g: P.flame, b: 'double', emoji: '☄️' },
  { tree: 'drache', id: 'fluegelschlag', name: 'Flügelschlag', br: 'schwingen', g: G.wing, emoji: '🪽' },
  { tree: 'drache', id: 'sturmflug', name: 'Sturmflug', br: 'schwingen', g: G.wing, b: 'wind', emoji: '🌪️' },
  { tree: 'drache', id: 'drachenkoenig', name: 'Drachenkönig', br: 'schwingen', g: G.dragon, b: 'crown', emoji: '🐲' },
  { tree: 'drache', id: 'drachenpanzer', name: 'Drachenpanzer', br: 'schwingen', g: P.shield, b: 'coin', emoji: '🛡️' },
  { tree: 'drache', id: 'drachenblut', name: 'Drachenblut', br: 'drache', g: G.dragonBlood, secret: true, emoji: '🩸' },
  // ── ⛩️ Himmelstempel (eigenes Bild) ──
  { tree: 'himmel', id: 'tempeltor', name: 'Tempeltor', br: 'himmel', g: G.torii, emoji: '⛩️' },
  { tree: 'himmel', id: 'pilgerpfad', name: 'Pilgerpfad', br: 'pilger', g: G.route, emoji: '🧭' },
  { tree: 'himmel', id: 'himmelsinsel', name: 'Himmelsinsel', br: 'pilger', g: G.island, b: 'gem', emoji: '🏝️' },
  { tree: 'himmel', id: 'sternenkarte', name: 'Sternenkarte', br: 'pilger', g: G.starMap, b: 'percent', emoji: '🗺️' },
  { tree: 'himmel', id: 'wolkensprung', name: 'Wolkensprung', br: 'pilger', g: P.cloud, b: 'up', emoji: '☁️' },
  { tree: 'himmel', id: 'andacht', name: 'Andacht', br: 'gebet', g: G.prayer, emoji: '🙏' },
  { tree: 'himmel', id: 'tempelglocke', name: 'Tempelglocke', br: 'gebet', g: G.bell, emoji: '🔔' },
  { tree: 'himmel', id: 'erleuchtung', name: 'Erleuchtung', br: 'gebet', g: G.lotus, emoji: '🪷' },
  { tree: 'himmel', id: 'ewiges-licht', name: 'Ewiges Licht', br: 'gebet', g: G.candle, emoji: '🕯️' },
  { tree: 'himmel', id: 'opfermuenze', name: 'Opfermünze', br: 'opfer', g: G.offering, emoji: '🪙' },
  { tree: 'himmel', id: 'pilgertasche', name: 'Pilgertasche', br: 'opfer', g: P.bag, b: 'up', emoji: '🎒' },
  { tree: 'himmel', id: 'tempelmarkt', name: 'Tempelmarkt', br: 'opfer', g: P.shop, b: 'percent', emoji: '🏷️' },
  { tree: 'himmel', id: 'bluetenregen', name: 'Blütenregen', br: 'bluete', g: G.blossom, emoji: '🌸' },
  { tree: 'himmel', id: 'sanduhr', name: 'Sanduhr', br: 'bluete', g: G.hourglass, emoji: '⏳' },
  { tree: 'himmel', id: 'zeitfluss', name: 'Zeitfluss', br: 'bluete', g: P.auto, b: 'up', emoji: '🌀' },
  { tree: 'himmel', id: 'donnerschlag', name: 'Donnerschlag', br: 'bluete', g: P.bolt, b: 'double', emoji: '⚡' },
  { tree: 'himmel', id: 'himmelsleiter', name: 'Himmelsleiter', br: 'himmel', g: G.ladder, secret: true, emoji: '🪜' },
  // ── 🌌 Supernova (eigenes Bild) ──
  { tree: 'nova', id: 'nova-herz', name: 'Nova-Herz', br: 'nova', g: G.starHeart, emoji: '🌟' },
  { tree: 'nova', id: 'kometen', name: 'Kometen', br: 'kometen', g: G.comet, emoji: '☄️' },
  { tree: 'nova', id: 'schweif', name: 'Schweif', br: 'kometen', g: G.comet, b: 'wind', emoji: '💨' },
  { tree: 'nova', id: 'einschlag', name: 'Einschlag', br: 'kometen', g: G.impact, emoji: '💥' },
  { tree: 'nova', id: 'kometensturm', name: 'Kometensturm', br: 'kometen', g: G.comets, b: 'up', emoji: '🌪️' },
  { tree: 'nova', id: 'halleys-rueckkehr', name: 'Halleys Rückkehr', br: 'kometen', g: G.comet, b: 'loop', emoji: '🌠' },
  { tree: 'nova', id: 'gravitation', name: 'Gravitation', br: 'gravitation', g: G.planet, emoji: '🪐' },
  { tree: 'nova', id: 'anziehung', name: 'Anziehung', br: 'gravitation', g: P.magnet, b: 'coin', emoji: '🧲' },
  { tree: 'nova', id: 'orbit', name: 'Orbit', br: 'gravitation', g: G.orbit, emoji: '🌀' },
  { tree: 'nova', id: 'gasriese', name: 'Gasriese', br: 'gravitation', g: G.gasGiant, b: 'coin', emoji: '🟠' },
  { tree: 'nova', id: 'neutronenkern', name: 'Neutronenkern', br: 'gravitation', g: G.core, b: 'up', emoji: '🌑' },
  { tree: 'nova', id: 'schwarzes-loch', name: 'Schwarzes Loch', br: 'loch', g: G.blackHole, b: 'percent', emoji: '⚫' },
  { tree: 'nova', id: 'spaghettisierung', name: 'Spaghettisierung', br: 'loch', g: G.spaghetti, b: 'plus', emoji: '🍝' },
  { tree: 'nova', id: 'wurmloch', name: 'Wurmloch', br: 'loch', g: G.wormhole, b: 'plus', emoji: '🌀' },
  { tree: 'nova', id: 'ewigkeit', name: 'Ewigkeit', br: 'loch', g: G.infinityBig, b: 'loop', emoji: '♾️' },
  { tree: 'nova', id: 'singularitaet', name: 'Singularität', br: 'loch', g: G.singularity, b: 'percent', emoji: '🕳️' },
  { tree: 'nova', id: 'nebel', name: 'Nebel', br: 'nebel', g: G.nebula, emoji: '🌫️' },
  { tree: 'nova', id: 'protostern', name: 'Protostern', br: 'nebel', g: G.protostar, b: 'plus', emoji: '🌟' },
  { tree: 'nova', id: 'sternenstaub', name: 'Sternenstaub', br: 'nebel', g: G.stardust, b: 'up', emoji: '✨' },
  { tree: 'nova', id: 'magnetar', name: 'Magnetar', br: 'nebel', g: G.magnetar, emoji: '🧲' },
  { tree: 'nova', id: 'sternwiege', name: 'Sternwiege', br: 'nebel', g: G.cradle, emoji: '🌌' },
  { tree: 'nova', id: 'kristallsterne', name: 'Kristallsterne', br: 'kristall', g: P.gem, b: 'star', emoji: '💠' },
  { tree: 'nova', id: 'prisma', name: 'Prisma', br: 'kristall', g: G.prism, emoji: '🔺' },
  { tree: 'nova', id: 'diamantplanet', name: 'Diamantplanet', br: 'kristall', g: G.facetPlanet, b: 'plus', emoji: '💎' },
  { tree: 'nova', id: 'neutronenstern', name: 'Neutronenstern', br: 'kristall', g: G.neutronStar, b: 'gem', emoji: '⚪' },
  { tree: 'nova', id: 'kristallgitter', name: 'Kristallgitter', br: 'kristall', g: G.lattice, b: 'up', emoji: '💠' },
  { tree: 'nova', id: 'sternbilder', name: 'Sternbilder', br: 'sternbild', g: G.constellation, emoji: '🔭' },
  { tree: 'nova', id: 'grosser-wagen', name: 'Großer Wagen', br: 'sternbild', g: G.dipper, emoji: '🐻' },
  { tree: 'nova', id: 'navigator', name: 'Navigator', br: 'sternbild', g: P.compass, b: 'loop', emoji: '🧭' },
  { tree: 'nova', id: 'polarstern', name: 'Polarstern', br: 'sternbild', g: G.polaris, emoji: '⭐' },
  { tree: 'nova', id: 'sternenregen', name: 'Sternenregen', br: 'sternbild', g: G.starRain, emoji: '🌠' },
  { tree: 'nova', id: 'urknall', name: 'Urknall', br: 'nova', g: G.bigBang, secret: true, emoji: '💥' },
].map((s) => ({ tree: 'main', ...s }));

export const skillIconsOf = (tree) => SKILL_ICONS.filter((s) => s.tree === tree);

// Position im Bild des eigenen Baums
export const skillIconOffset = (id) => {
  const s = SKILL_ICONS.find((x) => x.id === id);
  if (!s) return null;
  const i = skillIconsOf(s.tree).indexOf(s);
  return [(i % SKILL_ICON_COLS) * SKILL_ICON_CELL, Math.floor(i / SKILL_ICON_COLS) * SKILL_ICON_CELL];
};

// Lua-Tabellen für UITheme
export function skillIconLua() {
  const sheets = Object.values(SKILL_SHEETS).map((t) => `${t.lua} = ""`);
  const cells = SKILL_ICONS.map((s) => {
    const [x, y] = skillIconOffset(s.id);
    return `["${s.id}"] = { "${SKILL_SHEETS[s.tree].lua}", Vector2.new(${x}, ${y}) }`;
  });
  const emoji = SKILL_ICONS.map((s) => `["${s.id}"] = ${JSON.stringify(s.emoji)}`);
  return { sheets: sheets.join(', '), cells: cells.join(', '), emoji: emoji.join(', ') };
}

// Zwei Strichlagen: dunkler Rand unter farbigem Strich, damit das Icon auf jedem Grund lesbar ist
const layers = (path, grad, w = 1) =>
  `<g stroke="#20160a" stroke-width="${3.6 * w}">${path}</g><g stroke="url(#${grad})" stroke-width="${1.9 * w}">${path.replace(/fill="currentColor"/g, `fill="url(#${grad})"`)}</g>`;

// Ein Icon als SVG (128 × 128)
export function skillIconSvg(s) {
  const [hi, mid, lo] = TINT[s.secret ? 'secret' : s.br];
  const grad = (id, a, b, c) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="22"><stop offset="0" stop-color="${a}"/><stop offset="0.55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  let back = '';
  let scale = 1;
  if (s.portal) {
    // Ring außen, Symbol kleiner in der Mitte
    back = `<circle cx="12" cy="12" r="10.6" fill="${lo}" fill-opacity="0.28"/>`;
  }
  if (s.secret) {
    // Geheim-Rahmen: violetter Grund, goldener Punktring, vier Funken
    back = `<circle cx="12" cy="12" r="11.2" fill="#2b1658"/><circle cx="12" cy="12" r="10.4" fill="none" stroke="#f3d77a" stroke-width="0.7" stroke-dasharray="0.6 1.4" stroke-linecap="round"/>${[[3, 3], [21, 3], [3, 21], [21, 21]]
      .map(([x, y]) => `<path d="M${x} ${y - 1.6}L${x + 0.45} ${y - 0.45}L${x + 1.6} ${y}L${x + 0.45} ${y + 0.45}L${x} ${y + 1.6}L${x - 0.45} ${y + 0.45}L${x - 1.6} ${y}L${x - 0.45} ${y - 0.45}Z" fill="#f3d77a"/>`)
      .join('')}`;
    scale = 0.8;
  }
  const inner = s.portal
    ? `<g transform="translate(5.4 5.4) scale(0.55)">${layers(s.g, 'g', 1 / 0.55)}</g>${layers(G.ring, 'g')}`
    : layers(s.g, 'g');
  let badge = '';
  if (s.b) {
    const k = 0.42;
    badge = `<circle cx="18.4" cy="18.4" r="5.4" fill="#20160a"/><circle cx="18.4" cy="18.4" r="4.7" fill="${lo}" fill-opacity="0.55"/><g transform="translate(${18.4 - 12 * k} ${18.4 - 12 * k}) scale(${k})">${layers(B[s.b], 'gb', 0.8 / k)}</g>`;
  }
  const off = (24 - 24 * scale * 0.9) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${SKILL_ICON_CELL}" height="${SKILL_ICON_CELL}">
  <defs>${grad('g', hi, mid, lo)}${grad('gb', '#fff6d6', '#f3d77a', '#b8862b')}</defs>
  ${back}
  <g transform="translate(${off} ${off}) scale(${scale * 0.9})" fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</g>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${badge}</g>
</svg>`;
}

// Das Bild eines Baums im Browser zeichnen (Canvas)
export async function buildSkillIconSheet(tree = 'main') {
  const list = skillIconsOf(tree);
  const rows = Math.ceil(list.length / SKILL_ICON_COLS);
  const canvas = document.createElement('canvas');
  canvas.width = SKILL_ICON_COLS * SKILL_ICON_CELL;
  canvas.height = rows * SKILL_ICON_CELL;
  const g = canvas.getContext('2d');
  await Promise.all(
    list.map(
      (s) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            const [x, y] = skillIconOffset(s.id);
            g.drawImage(img, x, y, SKILL_ICON_CELL, SKILL_ICON_CELL);
            resolve();
          };
          img.onerror = resolve;
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(skillIconSvg(s));
        }),
    ),
  );
  return canvas;
}
