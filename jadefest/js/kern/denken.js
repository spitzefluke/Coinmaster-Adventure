// Rechenkern der Rätsel. Aus einer Zahl (Saat) entsteht auf dem Server und auf dem Gerät dasselbe Rätsel.
// So kann der Server jede Lösung nachrechnen, statt dem Gerät zu glauben.
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as D from '../daten.js';

// Zufallsreihe mit festem Start: rechnet in JavaScript und Luau gleich
export function zufallsreihe(saat) { let s = (saat % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

// ── Das Lied der Laternen ── Töne 0–4, nie drei gleiche hintereinander
export function liedFolge(saat, n) { const z = zufallsreihe(saat), r = []; for (let i = 0; i < n; i++) { let t = Math.floor(z() * 5); if (i > 1 && r[i - 1] === t && r[i - 2] === t) t = (t + 1 + Math.floor(z() * 4)) % 5; r.push(t); } return r; }

// ── Siegel der Klans ── vier Ringe mit acht Stellungen, 0 = Goldmarke oben
export const STUFEN = 8;
export function siegelZug(ringe, k) { const q = D.KLANRINGE.kopplung[k], r = [...ringe]; r[k] = H.rest(r[k] + 1, STUFEN); r[q[0]] = H.rest(r[q[0]] + q[1], STUFEN); return r; }
export function siegelStart(saat) {
  const z = zufallsreihe(saat); let r = [0, 0, 0, 0];
  for (let k = 0; k < 4; k++) { const n = 2 + Math.floor(z() * 3), q = D.KLANRINGE.kopplung[k]; for (let i = 0; i < n; i++) { r = [...r]; r[k] = H.rest(r[k] - 1, STUFEN); r[q[0]] = H.rest(r[q[0]] - q[1], STUFEN); } }
  return r.every((x) => x === 0) ? [7, 6, 0, 0] : r;
}
export const siegelOffen = (r) => r.every((x) => x === 0);

// ── Der Lauf des Wassers ── Rohre mit Öffnungen oben, rechts, unten, links
export const ROHR = { I: [true, false, true, false], L: [true, true, false, false], T: [true, true, true, false] };
export const N = 5;
const RX = [0, 1, 0, -1], RY = [-1, 0, 1, 0];
export const offen = (z, richtung) => feld(ROHR, z.art)[H.rest(richtung - z.dreh, 4)];
export function wasserFeld(saat) {
  const z = zufallsreihe(saat), besucht = H.reihe(N * N, () => false); let weg = null;
  // Weg von der Quelle (oben links) zum Brunnen (unten rechts), mindestens 13 Felder lang
  const suche = (x, y, pfad) => {
    if (weg) return; const i = y * N + x; besucht[i] = true; pfad.push(i);
    if (x === N - 1 && y === N - 1) { if (pfad.length >= 13) weg = [...pfad]; } else { const o = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const j = Math.floor(z() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } for (const r of o) { const a = x + RX[r], b = y + RY[r]; if (a >= 0 && b >= 0 && a < N && b < N && !besucht[b * N + a]) suche(a, b, pfad); } }
    pfad.pop(); besucht[i] = false;
  };
  suche(0, 0, []);
  const arten = H.reihe(N * N, () => { const w = z(); return w < .4 ? 'L' : w < .75 ? 'I' : 'T'; });
  weg.forEach((i, n) => { const x = i % N, y = Math.floor(i / N); let rein = 3, raus = 1; for (let r = 0; r < 4; r++) { const j = (y + RY[r]) * N + x + RX[r]; if (n > 0 && weg[n - 1] === j) rein = r; if (n < weg.length - 1 && weg[n + 1] === j) raus = r; } arten[i] = H.rest(rein - raus, 4) === 2 ? 'I' : 'L'; });
  const zellen = arten.map((art) => ({ art, dreh: Math.floor(z() * 4) }));
  if (wasserLauf(zellen).ziel) zellen[0].dreh = H.rest(zellen[0].dreh + 1, 4); // nie schon gelöst
  return zellen;
}
// Wohin fließt das Wasser? voll[i] = Schritt ab der Quelle (oder -1)
export function wasserLauf(zellen) {
  const voll = H.reihe(N * N, () => -1); let ziel = false; if (!offen(zellen[0], 3)) return { voll, ziel }; voll[0] = 0; const l = [0]; let k = 0;
  while (k < l.length) { const i = l[k], x = i % N, y = Math.floor(i / N); k++; for (let r = 0; r < 4; r++) if (offen(zellen[i], r)) { const a = x + RX[r], b = y + RY[r]; if (i === N * N - 1 && r === 1) ziel = true; if (a >= 0 && b >= 0 && a < N && b < N) { const j = b * N + a; if (voll[j] < 0 && offen(zellen[j], H.rest(r + 2, 4))) { voll[j] = voll[i] + 1; l.push(j); } } } }
  return { voll, ziel };
}

// ── Wer lügt? ── satz = { art, a, b }; genau „wahr“ Masken sagen die Wahrheit
function stimmt(satz, i, p, t) {
  if (satz.art === 'ich') return p === i; if (satz.art === 'ichnicht') return p !== i; if (satz.art === 'er') return p === satz.a; if (satz.art === 'ernicht') return p !== satz.a;
  if (satz.art === 'oder') return p === satz.a || p === satz.b; if (satz.art === 'luegt') return !t[satz.a]; return t[satz.a];
}
function moeglich(saetze, wahr, p) {
  const n = saetze.length;
  for (let m = 0; m < 2 ** n; m++) { const t = H.reihe(n, (i) => Math.floor(m / 2 ** i) % 2 === 1); let zahl = 0; for (const x of t) if (x) zahl++; if (zahl === wahr && saetze.every((s, i) => stimmt(s, i, p, t) === t[i])) return true; }
  return false;
}
export function maskenRaetsel(saat, runde) {
  const z = zufallsreihe(saat * 7 + runde * 131 + 5), R = D.MASKEN.runden[runde], n = R.masken;
  for (let v = 0; v < 900; v++) {
    const saetze = H.reihe(n, (i) => { const art = R.arten[Math.floor(z() * R.arten.length)]; let a = Math.floor(z() * (n - 1)); if (a >= i) a++; let b = Math.floor(z() * n); while (b === a || b === i) b = (b + 1) % n; return { art, a, b }; });
    let doppelt = false; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const x = saetze[i], y = saetze[j]; if (x.art === y.art && (x.a === y.a || x.art === 'ich' || x.art === 'ichnicht')) doppelt = true; }
    if (!doppelt) { const l = []; for (let p = 0; p < n; p++) if (moeglich(saetze, R.wahr, p)) l.push(p); if (l.length === 1) return { saetze, wahr: R.wahr, loesung: l[0] }; }
  }
  return { saetze: H.reihe(n, (i) => ({ art: i === 0 ? 'ich' : 'er', a: i === 0 ? 1 : 0, b: 2 })), wahr: n, loesung: 0 };
}
export function maskenSatz(s) { const N1 = D.MASKEN.namen[s.a], N2 = D.MASKEN.namen[s.b]; if (s.art === 'ich') return 'Ich habe den Fuchsstein.'; if (s.art === 'ichnicht') return 'Ich habe den Fuchsstein nicht.'; if (s.art === 'er') return `${N1} hat den Fuchsstein.`; if (s.art === 'ernicht') return `${N1} hat den Fuchsstein nicht.`; if (s.art === 'oder') return `${N1} oder ${N2} hat den Fuchsstein.`; if (s.art === 'luegt') return `${N1} lügt.`; return `${N1} sagt die Wahrheit.`; }

// ── Fünf Glocken ──
export const gedicht = (saat) => D.GEDICHTE[Math.floor(zufallsreihe(saat)() * D.GEDICHTE.length)];
