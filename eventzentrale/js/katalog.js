// Spawn-Event-Zentrale: was das Admin-Panel anbietet.
//
// Alles kommt aus den Daten des Spiels: Wetter (muenzen/js/mutations.js), Boosts (spiel/js/state.js), Zeiten und
// Uhrzeiten des Admin Panels (spiel/js/admin.js), Eier, Auras, Edelsteine und Münzen. Ändert sich dort etwas,
// zieht die Event-Zentrale automatisch mit.
//
// Admins können im Reiter „Einstellungen“ anpassen, was davon im Panel erscheint (gespeichert in Supabase unter
// 'einstellungen'): Geschenke abschalten oder eigene hinzufügen, Shop-Waren und Höchstbestand, Zeiten, Befehle
// abschalten. Ohne eigene Einstellungen gelten die Vorgaben unten.

import { WEATHER } from '../../muenzen/js/mutations.js';
import { BOOSTS } from '../../spiel/js/state.js';
import { ADMIN } from '../../spiel/js/admin.js';
import { EGGS } from '../../eier/js/eggs.js';
import { AURAS, rarityById as auraRarity } from '../../auren/js/auras.js';
import { GEMS, tierById as gemTier } from '../../edelsteine/js/gems.js';
import { COINS, tierById as coinTier } from '../../muenzen/js/coins.js';

export { WEATHER, BOOSTS };

// ── Geschenke: jede Kategorie mit allen Items aus dem Spiel ──
const MONETEN = [1000, 5000, 25000, 100000, 1000000];
const de = (n) => n.toLocaleString('de-DE');
export const KATEGORIEN = [
  { id: 'moneten', name: 'Moneten', icon: 'coins' },
  { id: 'boost', name: 'Boosts', icon: 'flask' },
  { id: 'ei', name: 'Eier', icon: 'egg' },
  { id: 'aura', name: 'Auras', icon: 'star' },
  { id: 'edelstein', name: 'Edelsteine', icon: 'gem' },
  { id: 'muenze', name: 'Münzen', icon: 'coin' },
  { id: 'eigen', name: 'Eigene Items', icon: 'gift' },
];
export const ALLE_GESCHENKE = [
  ...MONETEN.map((n) => ({ id: `moneten:${n}`, kat: 'moneten', name: `${de(n)} Moneten`, farbe: '#d9b26a' })),
  ...BOOSTS.map((b) => ({ id: `boost:${b.id}`, kat: 'boost', name: b.name, info: `${b.minutes} min · ${b.text}`, farbe: '#5fd38d' })),
  ...EGGS.map((e) => ({ id: `ei:${e.id}`, kat: 'ei', name: e.name, info: e.availability || '', farbe: e.color })),
  ...AURAS.map((a) => ({ id: `aura:${a.id}`, kat: 'aura', name: a.name, info: auraRarity[a.rarity]?.name || '', farbe: auraRarity[a.rarity]?.color || a.color })),
  ...GEMS.map((g) => ({ id: `edelstein:${g.id}`, kat: 'edelstein', name: g.name, info: gemTier[g.tier]?.name || '', farbe: g.colors?.[1] || '#ffffff' })),
  ...COINS.map((c, i) => ({ id: `muenze:${i}`, kat: 'muenze', name: c.name, info: coinTier[c.tier]?.name || '', farbe: coinTier[c.tier]?.color || '#d9b26a', stufe: c.tier })),
];
// Vorgabe: was im Geschenk-Menü steht, solange niemand etwas umstellt (Auras, Edelsteine und Münzen sind viele,
// darum stehen dort nur die besonderen; alle anderen lassen sich in den Einstellungen dazuschalten)
const BESONDERE_STUFEN = ['legendaer', 'mystisch', 'engelsgleich', 'goettlich', 'galaktisch', 'unerreichbar', 'premium'];
export const STANDARD_GESCHENKE = ALLE_GESCHENKE.filter((g) =>
  g.kat === 'moneten' || g.kat === 'boost' || g.kat === 'ei' ||
  (g.kat === 'aura' && ['legendaer', 'mythisch', 'goettlich'].includes(AURAS.find((a) => `aura:${a.id}` === g.id)?.rarity)) ||
  (g.kat === 'edelstein' && ['legendaer', 'mystisch', 'goettlich'].includes(GEMS.find((x) => `edelstein:${x.id}` === g.id)?.tier)) ||
  (g.kat === 'muenze' && BESONDERE_STUFEN.includes(g.stufe))).map((g) => g.id);

// ── Seltene Münze: echte Münzen aus den oberen Stufen ──
export const SELTENE_MUENZEN = COINS.map((c, i) => ({ id: i, name: c.name, stufe: c.tier, stufeName: coinTier[c.tier]?.name, farbe: coinTier[c.tier]?.color || '#d9b26a' }))
  .filter((c) => BESONDERE_STUFEN.includes(c.stufe));

// ── Vorgaben fürs Panel (aus spiel/js/admin.js) ──
export const STANDARD = {
  wetterMinuten: ADMIN.weatherMinutes,         // [5, 10, 15, 30]
  boostMinuten: ADMIN.eventMinutes,            // [10, 30, 60]
  uhrzeiten: ADMIN.clocks,                     // Morgen, Mittag, Abend, Nacht
  ansageMax: ADMIN.announceMax,                // 160 Zeichen wie im Spiel
  ansageMinuten: [1, 5, 15, 0],                // 0 = bis entfernt
  umfrageSekunden: [30, 60, 120, 300],
  shop: [ // Ware und Höchstbestand beim Auffüllen
    ...BOOSTS.map((b) => ({ id: `boost:${b.id}`, max: 50 })),
    { id: 'ei:galaxie', max: 20 }, { id: 'ei:engel', max: 25 }, { id: 'ei:admin', max: 5 },
  ],
  geschenke: STANDARD_GESCHENKE,
  eigene: [],                                   // eigene Geschenke: { id: 'eigen:xyz', name, farbe }
  befehleAus: [],                               // abgeschaltete Befehle
};

// Einstellungen aus Supabase mit den Vorgaben zusammenführen (fehlende Felder → Vorgabe)
export function einstellungen(gespeichert = {}) {
  const e = { ...STANDARD };
  for (const k of Object.keys(STANDARD)) if (gespeichert[k] !== undefined && gespeichert[k] !== null) e[k] = gespeichert[k];
  return e;
}
export function geschenkById(id, eig) {
  return ALLE_GESCHENKE.find((g) => g.id === id) || (eig?.eigene || []).map((g) => ({ ...g, kat: 'eigen' })).find((g) => g.id === id) || null;
}
export const geschenkName = (id, eig) => geschenkById(id, eig)?.name || id;

// ── Ansage-Stile ──
export const STILE = {
  info: { name: 'Info', farbe: '#7cc4ff' },
  event: { name: 'Event', farbe: '#ff6bb5' },
  gold: { name: 'Server', farbe: '#d9b26a' },
  warn: { name: 'Achtung', farbe: '#ffb44a' },
};

// ── Befehle (Befehlszeile im Admin-Panel). Jeder lässt sich in den Einstellungen abschalten. ──
export const BEFEHLE = [
  { id: 'ansage', syntax: '/ansage [info|event|gold|warn] Text', text: 'Nachricht an alle, im gewählten Stil.' },
  { id: 'umfrage', syntax: '/umfrage Frage | Antwort 1 | Antwort 2 [| 3 | 4]', text: 'Ansage mit Abfrage, läuft 1 Minute.' },
  { id: 'wetter', syntax: '/wetter <wetter> [Minuten] · /wetter aus', text: 'Wetter erzwingen oder zurück zum Zeitplan.' },
  { id: 'uhrzeit', syntax: '/uhrzeit <morgen|mittag|abend|nacht|aus>', text: 'Uhrzeit für alle festlegen.' },
  { id: 'boost', syntax: '/boost <glueck|xp|wetter> [Minuten] · /boost <id> aus', text: 'Server-Boost für alle.' },
  { id: 'geschenk', syntax: '/geschenk <item> [Anzahl] [Nachricht]', text: 'Ein Geschenk an alle, z. B. /geschenk ei:admin 1.' },
  { id: 'restock', syntax: '/restock [ware|alle]', text: 'Event-Shop auffüllen.' },
  { id: 'muenze', syntax: '/muenze [Bereich] · /muenze weg', text: 'Seltene Münze im Spawn verstecken.' },
  { id: 'countdown', syntax: '/countdown <Minuten> [Text] · /countdown aus', text: 'Countdown für alle.' },
  { id: 'feuerwerk', syntax: '/feuerwerk', text: 'Feuerwerk über dem Marktplatz.' },
  { id: 'reset', syntax: '/reset', text: 'Alle laufenden Events beenden.' },
];
