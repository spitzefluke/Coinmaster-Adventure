// Kleine Helfer für die gemeinsame Spiellogik. In Roblox gibt es dieselben Funktionen im Modul „Hilfen“ (von Hand geschrieben).
export const klemme = (x, a, b) => x < a ? a : x > b ? b : x;
export const zwischen = (a, b, t) => a + (b - a) * t;
export const glatt = (t) => { const x = klemme(t, 0, 1); return x * x * (3 - 2 * x); };
export const hypot = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z);
export const abstand = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const flach = (a, b) => hypot(a[0] - b[0], a[2] - b[2]);
export const rest = (a, b) => ((a % b) + b) % b;
// Zufall: ganze Zahl a … b (beide dabei), Listenplatz, gemischte Kopie
export const wuerfel = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const einer = (l) => l[Math.floor(Math.random() * l.length)];
export function gemischt(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
export const reihe = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const kopie = (o) => ({ ...o });
export const zaehle = (o) => Object.keys(o).length;
export const oder = (a, b) => a ?? b;
export const feld = (o, k) => o[k];
export const setzeFeld = (o, k, v) => { if (v === undefined || v === null) delete o[k]; else o[k] = v; };
export const txt = (x) => String(x);
// 12345 → „12.345“
export function tausender(n) { const s = String(Math.floor(n)); let r = ''; for (let i = 0; i < s.length; i++) { if (i > 0 && (s.length - i) % 3 === 0) r += '.'; r += s[i]; } return r; }
export const nummer = (n, stellen = 4) => String(n).padStart(stellen, '0');
export const uhr = (s) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
// Anteil a von Farbe b: Mischung zweier Hex-Farben
export function mischfarbe(a, b, t) { const p = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }; const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
export const zeichen = (s) => [...s];
