// Münzrollen: Papierrollen mit einem Gartenschatz für den Münzbaumgarten. Aufreißen, ein Band mit
// Münzbäumen, Gießkannen, Dünger und mehr rollt durch und bleibt auf genau einer Sache stehen.
//
// luck      Glück: hebt seltene Stufen an. Gewicht einer Stufe = Chance × luck ^ (Stufe / 5),
//           die seltenste Stufe (Göttlich) bekommt also den vollen Faktor, Gewöhnlich keinen.
// guarantee Mindest-Seltenheit der Sache (null = alles möglich)
// rank      0–4 bestimmt, wie lang und groß das Aufreißen ist
// Preise sind Vorschläge. price: null = nicht kaufbar.
//
// Was drin sein kann, steht in garten/js/garden.js (Bäume und Werkzeug). Dieselbe Rechnung steht
// in Luau in RollData (roblox/js/rollLuau.js). Im Spiel würfelt der Server.

import { RARITIES, LOOT, rarityById } from '../../garten/js/garden.js';

export const ROLLS = [
  {
    id: 'kupfer',
    name: 'Kupferrolle',
    rank: 0,
    rankName: 'Normal',
    luck: 1.5,
    guarantee: null,
    paper: '#b9773f',
    band: '#6e3518',
    metal: '#d4834a',
    glow: '#ffb070',
    price: { amount: 300, currency: 'taler' },
    availability: 'Immer im Shop',
    text: 'Braunes Packpapier mit Bindfaden, oben sprießt ein Keimling. Jetzt mit den Bäumen aus der Galerie und 50 % mehr Glück.',
  },
  {
    id: 'silber',
    name: 'Silberrolle',
    rank: 1,
    rankName: 'Selten',
    luck: 2.2,
    guarantee: 'selten',
    paper: '#d6dbe4',
    band: '#3f5b8c',
    metal: '#c9d2de',
    glow: '#bcd8ff',
    price: { amount: 3000, currency: 'taler' },
    availability: 'Immer im Shop',
    text: 'Wie frisch von der Bank, mit blauer Schleife und Raureif-Glitzer. Mindestens selten, mehr Glück als vorher.',
  },
  {
    id: 'gold',
    name: 'Goldrolle',
    rank: 2,
    rankName: 'Episch',
    luck: 3.5,
    guarantee: 'episch',
    paper: '#f2c443',
    band: '#b0241c',
    metal: '#ffd45a',
    glow: '#ffe07a',
    price: { amount: 20000, currency: 'taler' },
    availability: 'Immer im Shop',
    text: 'Goldpapier mit rotem Siegel und einem Kranz aus Goldlaub. Mindestens episch, mit deutlich mehr Glück.',
  },
  {
    id: 'juwel',
    name: 'Juwelenrolle',
    rank: 3,
    rankName: 'Mystisch',
    luck: 6,
    guarantee: 'legendaer',
    paper: '#5b2aa6',
    band: '#ff5fd2',
    metal: '#ffd27a',
    glow: '#e59bff',
    price: { amount: 120000, currency: 'taler' },
    availability: 'Immer im Shop',
    text: 'Samtiges Violett mit Edelsteinen, um die Blütenblätter kreisen. Mindestens legendär, mit viel mehr Glück.',
  },
  {
    id: 'stern',
    name: 'Sternenrolle',
    alias: 'Robux-Rolle',
    rank: 4,
    rankName: 'Limitiert',
    luck: 10,
    guarantee: 'mythisch',
    paper: '#1d1747',
    band: '#ffc93c',
    metal: '#ffe9a0',
    glow: '#ffe07a',
    price: { amount: 99, currency: 'robux' },
    availability: 'Nur für Robux',
    text: 'Eingewickelt in den Nachthimmel, von Sternen und einem Kometen umkreist. Jetzt mindestens mythisch.',
  },
  {
    id: 'wunsch',
    name: 'Wunschrolle',
    rank: 3,
    rankName: 'Wunsch',
    luck: 3,
    guarantee: null,
    custom: true, // Inhalt wählt man selbst (pool); fester Preis
    paper: '#dff3ff',
    band: '#7a5cff',
    metal: '#ffe08a',
    glow: '#b9a6ff',
    price: { amount: 20000, currency: 'taler' },
    availability: 'Immer im Shop · Inhalt selbst wählen',
    text: 'Durchsichtiges Seidenpapier, in dem kleine Samen schweben. Du bestimmst den Inhalt: Wähle im Wunsch-Inventar, welche Schätze hineinkommen. Kostet immer 20.000 Moneten.',
  },
];

export const rollById = Object.fromEntries(ROLLS.map((r) => [r.id, r]));

export const fmtPrice = (p) =>
  !p ? 'Nicht kaufbar' : p.currency === 'robux' ? `R$ ${p.amount.toLocaleString('de-DE')}` : `${p.amount.toLocaleString('de-DE')} Moneten`;

// Chance je Seltenheit (in %) für eine Sache aus dieser Rolle; minIndex schneidet darunter ab
export function tierChances(roll, minIndex = 0) {
  const n = RARITIES.length - 1;
  const w = RARITIES.map((t, i) => (i < minIndex ? 0 : t.chance * roll.luck ** (i / n)));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => (x / sum) * 100);
}

function pickTier(chances, random) {
  let r = random() * 100;
  for (let i = 0; i < chances.length; i++) {
    r -= chances[i];
    if (r <= 0 && chances[i] > 0) return i;
  }
  return chances.findLastIndex((c) => c > 0);
}

// Mindest-Seltenheit als Index (0 = Gewöhnlich)
export const minIndex = (roll) => (roll.guarantee ? rarityById[roll.guarantee].index : 0);

// Chancen einer Rolle, wie sie wirklich gelten (mit Mindest-Seltenheit)
export function rollChances(roll) {
  const ch = tierChances(roll, minIndex(roll));
  if (!roll.pool) return ch;
  // Wunschrolle: nur Seltenheiten, die im gewählten Inhalt vorkommen
  const masked = ch.map((c, i) => (LOOT.some((l) => l.rarity === RARITIES[i].id && roll.pool.has(l.id)) ? c : 0));
  const sum = masked.reduce((a, b) => a + b, 0) || 1;
  return masked.map((c) => (c / sum) * 100);
}

// Wunschrolle: mindestens so viele Schätze müssen drin sein
export const WISH_MIN = 3;
const WISH_KEY = 'coinmaster.wunschpool';
// Ohne gespeicherte Wahl: die 12 Bäume aus der Vorschau-Galerie
export const defaultWishPool = () => LOOT.filter((l) => l.gallery && l.type === 'tree').map((l) => l.id);
export function loadWishPool() {
  try {
    const ids = JSON.parse(localStorage.getItem(WISH_KEY));
    if (Array.isArray(ids)) {
      const ok = ids.filter((id) => LOOT.some((l) => l.id === id));
      if (ok.length >= WISH_MIN) return ok;
    }
  } catch {}
  return defaultWishPool();
}
export function saveWishPool(ids) {
  try { localStorage.setItem(WISH_KEY, JSON.stringify(ids)); } catch {}
}
// Fester Preis der Wunschrolle, egal was drin ist
export const WISH_PRICE = 20000;
// Inhalt der Wunschrolle setzen (Preis passt sich an)
export function applyWishPool(roll, ids) {
  roll.pool = new Set(ids);
  roll.price = { amount: WISH_PRICE, currency: 'taler' };
}
for (const r of ROLLS) if (r.custom) applyWishPool(r, loadWishPool());

// Eine Sache nach den Chancen der Rolle würfeln (Eintrag aus LOOT)
export function pickItem(roll, random = Math.random) {
  const tier = RARITIES[pickTier(rollChances(roll), random)];
  const pool = LOOT.filter((c) => c.rarity === tier.id && (!roll.pool || roll.pool.has(c.id)));
  return pool[Math.floor(random() * pool.length)];
}

// Öffnet eine Rolle: genau eine Sache
export const openRoll = (roll, random = Math.random) => pickItem(roll, random);
