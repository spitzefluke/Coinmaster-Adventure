// Spielstand der UI-Vorschau: Moneten, Level, Skills, Inventar, Eier, Boosts, Einstellungen.
// Liegt im localStorage dieses Browsers. Ein neuer Spielstand startet mit einem Beispiel,
// damit alle Oberflächen gleich etwas zeigen.

import { COINS, TIERS, tierById, nextTier, coinWeight, coinBaseValue, rollCoin, glitchValue } from '../../muenzen/js/coins.js';
import { rollMutations, mutationsMultiplier, weathersAt } from '../../muenzen/js/mutations.js';
import { skillById, effect as skillEffect, canLearn as skillCanLearn, parseLevels, formatLevels, afterRebirth, afterSupernova, REWARDS, CURRENCIES } from './skills.js';
import { auraById, auraBoost } from '../../auren/js/auras.js';
import { PLANETS, planetById, worldById, playable, REBIRTH, rebirthMultiplier, SUPERNOVA, supernovaMultiplier, galaxyById, galaxyOfWorld, currencyOfWorld } from '../../welten/js/worlds.js';
import { GEMS, gemById, gemBaseValue, GEM_BAGS, gemBagByNr, TIERS as GEM_TIERS, tierById as gemTierById } from '../../edelsteine/js/gems.js';

export { loadSettings, saveSettings, DEFAULT_SETTINGS } from '../../js/settings.js';

const KEY = 'coinmaster.spiel.v1';

export const BASE_SLOTS = 30;

// ── Level ────────────────────────────────────────────────────────────────────

// Erfahrung, die man von Level n auf n+1 braucht
export const xpForLevel = (n) => Math.round(40 * Math.pow(n, 1.45));
// Skillpunkte gibt es nicht mehr: Skills kosten Moneten und die Währungen der Skilltrees (skills.js).
// pointsForLevel bleibt für ältere Aufrufer und liefert 0.
export const pointsForLevel = () => 0;

// ── Spielstand ───────────────────────────────────────────────────────────────

function sampleState() {
  const pick = (name, mutation = null) => {
    const id = COINS.findIndex((c) => c.name === name);
    return { id, mutation, at: Date.now() - Math.random() * 3600e3 };
  };
  return {
    taler: 1250,
    level: 4,
    xp: 60,
    skills: { kern: 1 },
    skillsV: 2, // Skilltree-Version: 2 = Zauberwald mit vier Portal-Bäumen
    // Währungen der Skilltrees (Moneten = taler)
    essenz: 0, tokens: 0, sporen: 0, schuppen: 0, federn: 0, sternenstaub: 0,
    inventory: [
      pick('Glutfunke'), pick('Glutfunke', 'nass'), pick('Rostanker'), pick('Würfelglück'),
      pick('Laternentaler'), pick('Sturmfalke'), pick('Mondsplitter', 'disco'), pick('Silberkompass'),
      pick('Kronjuwel'), pick('Ouroboros', 'gestein'),
    ],
    eggs: { normal: 2, wald: 1 },
    boosts: {},
    autoSell: [],
    world: 'spawn', // neue Spieler starten im Spawn
    worlds: ['normal', 'wald'],
    portals: ['p1'],
    rebirths: 0,
    supernovas: 0, // Supernova (Prestige): öffnet die nächste Galaxie
    staub: 0, // Diamantstaub: Währung aus Edelsteinen (Juwelnebel)
    pets: [], // geschlüpfte Haustiere: { u: Nummer, id: petId, lvl, xp }
    gemBag: 1, // Nr. der Edelstein-Tasche (Kapazität)
    gems: {}, // Edelsteine: { id: { n: Anzahl, v: Gesamtwert in Diamantstaub } }
    auras: [],
    aura: null, // angelegte Aura
    sample: true,
  };
}

export function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s.taler === 'number') {
      const st = { ...sampleState(), ...s };
      // alter Skilltree (Skillpunkte): neu anfangen
      st.skills = st.skillsV === 2 ? parseLevels(formatLevels(st.skills || {})) : { kern: 1 };
      st.skillsV = 2;
      return st;
    }
  } catch {}
  return sampleState();
}
export function saveState(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}
export const freshState = sampleState;

// ── Skills ───────────────────────────────────────────────────────────────────

export const skillLevel = (s, id) => s.skills[id] | 0;
// Wirkung eines Effekt-Schlüssels aus allen Skilltrees (z. B. 'coin' = +Anteil Moneten, siehe skills.js)
export const effect = (s, key) => skillEffect(s.skills, key);
// Kontostand einer Skill-Währung
export const skillWallet = (s, cur) => (cur === 'moneten' ? s.taler : s[cur] || 0);
export function paySkill(s, cur, n) {
  if (cur === 'moneten') s.taler = Math.round((s.taler - n) * 100) / 100;
  else s[cur] = Math.round(((s[cur] || 0) - n) * 100) / 100;
}
// Kann diese Stufe gelernt werden? Gibt einen Grund zurück, wenn nicht.
export const canLearn = (s, id) => skillCanLearn(s.skills, s.rebirths, (cur) => skillWallet(s, cur), id);
export { CURRENCIES as SKILL_CURRENCIES };

// Inventarplätze: Grundplätze × Taschen-Skills; die Unendliche Tasche hebt die Grenze auf
export const slots = (s) => (effect(s, 'bag') > 5 ? 999999 : Math.round(BASE_SLOTS * (1 + effect(s, 'bag'))));
export const eggPrice = (s, base) => Math.round(base);
// Shop-Rabatt: Chance auf 20 % Rabatt beim Eierkauf
export const rollEggDiscount = (s, random = Math.random) => random() < effect(s, 'rabatt');

// ── Welten, Portale, Wiedergeburt ────────────────────────────────────────────

export const currentWorld = (s) => worldById[s.world] || worldById.normal;
export const ownsWorld = (s, id) => id === 'spawn' || s.worlds.includes(id); // der Spawn ist immer offen
export const portalOpen = (s, planetId) => s.portals.includes(planetId);

// Gibt einen Grund zurück, wenn die Welt (noch) nicht gekauft werden kann
export function canBuyWorld(s, id) {
  const w = worldById[id];
  if (w.soon) return 'Coming soon';
  if (w.hub) return 'Immer offen';
  if (ownsWorld(s, id)) return 'Schon gekauft';
  if (!portalOpen(s, w.planet)) return `Erst das Portal öffnen`;
  const list = playable(w.planet), i = list.indexOf(w);
  if (i > 0 && !ownsWorld(s, list[i - 1].id)) return `Erst „${list[i - 1].name}“ kaufen`;
  if (wallet(s, currencyOfWorld(w).id) < w.price) return `Zu wenig ${currencyOfWorld(w).name}`;
  return null;
}
// Kontostand einer Währung ('moneten' oder 'staub')
export const wallet = (s, cur) => (cur === 'staub' ? s.staub || 0 : s.taler);
export function spend(s, cur, n) {
  if (cur === 'staub') s.staub = Math.round(((s.staub || 0) - n) * 100) / 100;
  else s.taler = Math.round((s.taler - n) * 100) / 100;
}

// Bedingungen für ein Portal: [Text, erfüllt?]
// Der vorige Planet zählt nur in derselben Galaxie; das erste Portal einer neuen Galaxie braucht die Supernova.
export function portalChecks(s, planetId) {
  const p = planetById[planetId];
  if (!p.portal) return [];
  const prev = PLANETS[PLANETS.indexOf(p) - 1];
  const checks = [];
  if (prev && prev.galaxy === p.galaxy) {
    const last = playable(prev.id).at(-1);
    checks.push([`„${last.name}“ auf ${prev.name} gekauft`, ownsWorld(s, last.id)]);
  }
  const sn = p.portal.supernovas || 0;
  if (sn) checks.push([`${sn > 1 ? sn + ' Supernovas' : 'Supernova'} (du hast ${s.supernovas | 0})`, (s.supernovas | 0) >= sn]);
  const n = p.portal.rebirths;
  if (n) checks.push([`${n} Wiedergeburt${n > 1 ? 'en' : ''} (du hast ${s.rebirths})`, s.rebirths >= n]);
  return checks;
}
export function canOpenPortal(s, planetId) {
  const p = planetById[planetId];
  if (p.soon) return 'Kommt mit einem späteren Update';
  if (portalOpen(s, planetId)) return 'Schon offen';
  const miss = portalChecks(s, planetId).find(([, ok]) => !ok);
  return miss ? `Fehlt: ${miss[0]}` : null;
}

export const rebirthCost = (s) => Math.round(REBIRTH.cost(s.rebirths) * (1 - Math.min(0.6, effect(s, 'rbreq'))));
export const canRebirth = (s) => (s.taler >= rebirthCost(s) ? null : 'Zu wenig Moneten');
// Wiedergeburt: Tokens für den Rebirth-Zweig; der Zauberwald setzt sich zurück (Rebirth-Zweig und Portale bleiben)
export function rebirth(s) {
  const tokens = REWARDS.rebirthTokens(s.rebirths, s.skills);
  const start = Math.round(effect(s, 'start') + s.taler * Math.min(0.5, effect(s, 'keepcoin')));
  s.tokens = (s.tokens || 0) + tokens;
  s.skills = afterRebirth(s.skills);
  s.taler = start;
  s.rebirths++;
  return tokens;
}
// Rebirth-Multiplikator mit Skills (+x % auf den Wiedergeburts-Bonus)
const skillRebirthMultiplier = (s) => 1 + (rebirthMultiplier(s.rebirths) - 1) * (1 + effect(s, 'rbmul'));
export { rebirthMultiplier, supernovaMultiplier };

// Supernova: ab 100 Wiedergeburten, einmal pro weiterer Galaxie. Moneten und Wiedergeburten gehen auf 0.
export function canSupernova(s) {
  if ((s.supernovas | 0) >= SUPERNOVA.max) return 'Alle Galaxien sind schon offen';
  if (s.rebirths < SUPERNOVA.rebirths) return `Erst ${SUPERNOVA.rebirths} Wiedergeburten (du hast ${s.rebirths})`;
  return null;
}
export function supernova(s) {
  const dust = REWARDS.supernovaDust(s.rebirths, s.skills);
  const keep = Math.min(s.rebirths, Math.round(effect(s, 'keeprb')));
  s.sternenstaub = (s.sternenstaub || 0) + dust;
  s.skills = afterSupernova(s.skills);
  for (const k of ['essenz', 'tokens', 'sporen', 'schuppen', 'federn']) s[k] = 0;
  s.taler = 0;
  s.rebirths = keep;
  s.supernovas = (s.supernovas | 0) + 1;
  return dust;
}
// Galaxie, die die nächste Supernova öffnet
export const nextGalaxy = (s) => Object.values(galaxyById).find((g) => g.supernovas === (s.supernovas | 0) + 1) || null;
// Wert-Faktor aus Wiedergeburten und Supernovas zusammen
export const prestigeMultiplier = (s) => skillRebirthMultiplier(s) * supernovaMultiplier(s.supernovas | 0);

// ── Boosts ───────────────────────────────────────────────────────────────────

export const BOOSTS = [
  { id: 'glueck', name: 'Glückstrank', minutes: 5, price: 600, text: 'Seltene Münzen werden doppelt so wahrscheinlich.', icon: 'clover', effect: ['Glück', '1×', '2×'] },
  { id: 'xp', name: 'Weisheitsrolle', minutes: 10, price: 350, text: 'Doppelte Erfahrung für jeden Fund.', icon: 'star', effect: ['Erfahrung', '1×', '2×'] },
  { id: 'wetter', name: 'Wetterglocke', minutes: 5, price: 1200, text: 'Doppelte Mutationschance während des Wetters.', icon: 'cloud', effect: ['Mutationen', '1×', '2×'] },
];
// Robux-Angebote im Shop (im Spiel über Developer Products); kind: Bereich im Robux-Shop (moneten = Währung, eier,
// paesse), top: großes Banner oben, ends: Ende des Angebots (Countdown), amount/currency: für „Bester Wert“,
// model: Bild im Shop und Belohnung (beutel/truhe/schatz = Moneten, staub = Diamantstaub, ei = dieses Ei, eier = 3 Eier
// aus der aktuellen Auswahl, pass = VIP, boosts = alle Boosts 30 Minuten). productId: Developer Product aus dem
// Creator Dashboard (0 = noch keins, dann ist der Kauf aus)
export const ROBUX = [
  { id: 'taler-s', productId: 0, name: 'Beutel Moneten', text: '5.000 Moneten', robux: 49, kind: 'moneten', amount: 5000, currency: 'Moneten', model: 'beutel', content: 'Ein Beutel mit 5.000 Moneten, sofort auf deinem Konto.' },
  { id: 'taler-m', productId: 0, name: 'Truhe Moneten', text: '30.000 Moneten', robux: 249, badge: 'Beliebt', kind: 'moneten', amount: 30000, currency: 'Moneten', model: 'truhe', content: 'Eine ganze Truhe: 30.000 Moneten, sofort auf deinem Konto.' },
  { id: 'taler-l', productId: 0, name: 'Schatzkammer', text: '100.000 Moneten', robux: 699, kind: 'moneten', amount: 100000, currency: 'Moneten', model: 'schatz', content: 'Ein Berg aus Gold: 100.000 Moneten, sofort auf deinem Konto.' },
  { id: 'staub-s', productId: 0, name: 'Diamantstaub-Säckchen', text: '1.000 Diamantstaub', robux: 149, kind: 'moneten', amount: 1000, currency: 'Diamantstaub', model: 'staub', content: '1.000 Diamantstaub für Taschen und Welten im Juwelnebel.' },
  { id: 'release', productId: 0, name: 'Release Egg', text: 'Nur zum Release des Spiels', robux: 199, badge: 'Limitiert', kind: 'eier', top: true, ends: '2027-01-31T23:59:59Z', model: 'ei', content: 'Ein Release Egg für dein Inventar. Gibt es nur zum Start des Spiels.' },
  { id: 'eier-paket', productId: 0, name: 'Eier-Paket', text: '3 Eier aus der aktuellen Auswahl', robux: 299, kind: 'eier', model: 'eier', content: 'Drei zufällige Eier aus der aktuellen Auswahl im Eier-Laden.' },
  { id: 'vip', productId: 0, name: 'VIP-Pass', text: 'Doppelte Moneten aus Verkäufen, für immer', robux: 499, kind: 'paesse', model: 'pass', content: 'Für immer: doppelte Moneten aus jedem Verkauf und ein goldener Name.' },
  { id: 'boost-paket', productId: 0, name: 'Boost-Paket', text: 'Alle Boosts für je 30 Minuten', robux: 149, kind: 'paesse', model: 'boosts', content: 'Glückstrank, Weisheitsrolle und Wetterglocke laufen je 30 Minuten.' },
];

// Server-Boosts für alle (Admin Panel, in Roblox ServerBoost_<id> an ReplicatedStorage): Ende in ms
export const serverBoosts = {};
export const boostActive = (s, id) => (s.boosts[id] || 0) > Date.now() || (serverBoosts[id] || 0) > Date.now();

// ── Auras ────────────────────────────────────────────────────────────────────
// Die angelegte Aura gibt ein bis drei Boosts (Prozent), je seltener, desto mehr.

export const equippedAura = (s) => (s.aura && s.auras.includes(s.aura) ? auraById[s.aura] : null);
export function auraBonus(s, type) {
  return auraBoost(equippedAura(s), type);
}

// ── Münze finden ─────────────────────────────────────────────────────────────
// Simuliert einen Fund in der Welt, mit allen Skill- und Boost-Effekten.

// Wert einer Münze im Inventar: Nennwert (Premium: eigener Wert, Glitch: gewürfelt) × Mutationen × Fundbonus
export function coinValue(entry) {
  const coin = COINS[entry.id];
  const n = entry.glitch ?? coinBaseValue(coin);
  return Math.round(n * mutationsMultiplier(entry.mutation) * (entry.bonus || 1) * 100) / 100;
}

// tiers: Münzen (mit Premium) oder Edelsteine (gems.js, ohne Premium); index/rank kommen aus tierById
function rollTier(s, random, tiers = TIERS, byId = tierById, skillLuck = effect(s, 'rare')) {
  // Glück verschiebt Chance von „Normal“ zu den seltenen Stufen
  const luck = skillLuck + auraBonus(s, 'glueck') / 100 + (boostActive(s, 'glueck') ? 1 : 0) + currentWorld(s).luck;
  const weights = tiers.map((t, i) => (i === 0 ? t.chance : t.chance * (1 + luck)));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = random() * total;
  return byId[(tiers[weights.findIndex((w) => (r -= w) <= 0)] || tiers[0]).id];
}

// weatherIds: alle laufenden Wetter (Haupt- und Nebenwetter), je eins kann seine Mutation geben
export function findCoin(s, random = Math.random, weatherIds = weathersAt().map((e) => e.w.id)) {
  let tier = rollTier(s, random);
  const upgraded = false;
  // innerhalb der Stufe nach Gewicht (Premium-Münzen sind unterschiedlich häufig)
  const pool = COINS.map((c, i) => [c, i]).filter(([c]) => c.tier === tier.id);
  let w = random() * pool.reduce((a, [c]) => a + coinWeight(c), 0);
  let [coin, id] = pool.find(([c]) => (w -= coinWeight(c)) <= 0) || pool[0];
  // Mystery-Münze: verwandelt sich in eine zufällige andere Münze
  let mystery = false;
  if (coin.special === 'mystery') {
    mystery = true;
    coin = rollCoin(random, { keepMystery: false });
    id = COINS.indexOf(coin);
    tier = tierById[coin.tier];
  }
  const glitch = coin.special === 'glitch' ? glitchValue(random) : undefined;
  // Mutationschance: Skills (Prozentpunkte), Wetterglocke verdoppelt
  const bonus = (effect(s, 'mutch') + effect(s, 'weather')) * 100 * (boostActive(s, 'wetter') ? 2 : 1);
  const mutation = rollMutations([].concat(weatherIds), random, bonus);
  const count = random() < effect(s, 'crit') ? 2 : 1;
  // Federn (Himmelstempel): selten zusätzlich zur Münze
  const feathers = random() < REWARDS.featherChance ? REWARDS.feathersPerFind(s.skills) : 0;
  const xp = Math.round((5 + tier.rank * tier.rank * 4) * count * (boostActive(s, 'xp') ? 2 : 1) * (1 + auraBonus(s, 'ep') / 100));
  // Wert: Skills (Moneten, auf alles, mutierte Münzen) × Aura × Welt × Wiedergeburten × Supernova
  const value = findBonus(s) * (mutation ? (1 + effect(s, 'mutmul')) * (1 + effect(s, 'mutval')) : 1);
  return { id, mutation: mutation || null, count, xp, upgraded, mystery, glitch, feathers, bonus: Math.round(value * 1000) / 1000 };
}
const findBonus = (s) => (1 + effect(s, 'coin')) * (1 + effect(s, 'all')) * (1 + auraBonus(s, 'wert') / 100) * currentWorld(s).value * prestigeMultiplier(s);

// Findet man hier Edelsteine statt Münzen? (Juwelnebel)
export const findsGems = (s) => galaxyOfWorld(currentWorld(s)).find === 'gems';

// Edelstein finden: dieselben Stufen, dasselbe Glück und dieselben Skills wie bei Münzen (ohne Mutation)
export function findGem(s, random = Math.random) {
  let tier = rollTier(s, random, GEM_TIERS, gemTierById, effect(s, 'gem') + effect(s, 'stone'));
  let upgraded = false;
  // Gramm-Chance: der Stein ist eine Stufe größer
  if (random() < effect(s, 'gramm') && tier.index < GEM_TIERS.length - 1) {
    tier = gemTierById[GEM_TIERS[tier.index + 1].id];
    upgraded = true;
  }
  const pool = GEMS.filter((g) => g.tier === tier.id);
  const gem = pool[Math.floor(random() * pool.length)];
  const count = (random() < effect(s, 'crit') ? 2 : 1) + Math.round(effect(s, 'gemn'));
  const xp = Math.round((5 + tier.index * tier.index * 4) * count * (boostActive(s, 'xp') ? 2 : 1) * (1 + auraBonus(s, 'ep') / 100));
  const value = Math.round(gemBaseValue(gem) * findBonus(s) * 100) / 100;
  return { gem: gem.id, count, xp, upgraded, value };
}
export function addGems(s, id, count, value) {
  s.gems ||= {};
  const g = (s.gems[id] ||= { n: 0, v: 0 });
  g.n += count;
  g.v = Math.round((g.v + value * count) * 100) / 100;
}
// Edelsteine verkaufen: count Stück (Durchschnittswert) oder alle; gibt [Anzahl, Diamantstaub] zurück
export function takeGems(s, id, count) {
  const g = s.gems?.[id];
  if (!g || !gemById[id] || g.n <= 0) return [0, 0];
  const n = Math.min(g.n, Math.max(1, Math.floor(count)));
  const value = n === g.n ? g.v : Math.round((g.v / g.n) * n * 100) / 100;
  g.n -= n;
  g.v = Math.round((g.v - value) * 100) / 100;
  if (g.n <= 0) delete s.gems[id];
  return [n, value];
}
export const gemCount = (s) => Object.values(s.gems || {}).reduce((a, g) => a + g.n, 0);
export const gemCapacity = (s) => gemBagByNr(s.gemBag || 1).capacity;
// Nächste Edelstein-Tasche kaufen (der Reihe nach, mit Diamantstaub)
export function canBuyGemBag(s, nr) {
  const bag = GEM_BAGS[nr - 1];
  if (!bag || nr !== (s.gemBag || 1) + 1) return 'Der Reihe nach kaufen';
  if ((s.staub || 0) < bag.price) return 'Zu wenig Diamantstaub';
  return null;
}

// Erfahrung gutschreiben; gibt die Zahl der neuen Level zurück
export function addXp(s, xp) {
  s.xp += xp;
  let ups = 0;
  while (s.xp >= xpForLevel(s.level)) {
    s.xp -= xpForLevel(s.level);
    s.level++;
    ups++;
  }
  return ups;
}

// ── Zahlen ───────────────────────────────────────────────────────────────────

export function fmtNumber(n, short) {
  if (!short || Math.abs(n) < 10000) return n.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  const units = [[1e15, ' Brd.'], [1e12, ' Bio.'], [1e9, ' Mrd.'], [1e6, ' Mio.'], [1e3, 'K']];
  for (const [v, u] of units) if (Math.abs(n) >= v) return (n / v).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + u;
  return String(n);
}
