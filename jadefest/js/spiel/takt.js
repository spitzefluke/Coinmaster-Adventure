// Takt der Vorschau: Koroutinen (wie task.spawn/task.wait), Bild-Funktionen und Tweens (wie TweenService)
const lauft = new Set(), bilder = new Set(), tweens = new Set();
export const zeit = { t: 0, tempo: 1 };

// Koroutine starten; `yield sek` wartet, `yield` wartet ein Bild
export function lauf(gen) { const h = { gen, bis: zeit.t, an: true, vor: zeit.t }; lauft.add(h); schritt(h); return h; }
function schritt(h) {
  if (!h.an) return;
  try { const r = h.gen.next(zeit.t - h.vor); h.vor = zeit.t; if (r.done) { h.an = false; lauft.delete(h); } else h.bis = zeit.t + (r.value > 0 ? r.value : 0); } catch (e) { h.an = false; lauft.delete(h); console.error('Ablauf:', e); }
}
export function stopp(h) { if (!h) return; h.an = false; lauft.delete(h); }
export function jedesBild(fn) { const h = { fn }; bilder.add(h); return h; }
export function trenne(h) { if (h) bilder.delete(h); }
export function spaeter(s, fn) { return lauf((function* () { yield s; fn(); })()); }

// ── Tweens ── Stile und Richtungen heißen wie in Roblox
const E = {
  Linear: (t) => t, Sine: (t) => 1 - Math.cos(t * Math.PI / 2), Quad: (t) => t * t, Cubic: (t) => t ** 3, Quart: (t) => t ** 4, Quint: (t) => t ** 5,
  Exponential: (t) => t <= 0 ? 0 : 2 ** (10 * (t - 1)), Back: (t) => t * t * (2.70158 * t - 1.70158),
  Bounce: (t) => 1 - ((x) => x < 1 / 2.75 ? 7.5625 * x * x : x < 2 / 2.75 ? 7.5625 * (x -= 1.5 / 2.75) * x + .75 : x < 2.5 / 2.75 ? 7.5625 * (x -= 2.25 / 2.75) * x + .9375 : 7.5625 * (x -= 2.625 / 2.75) * x + .984375)(1 - t),
  Elastic: (t) => t === 0 || t === 1 ? t : -(2 ** (10 * t - 10)) * Math.sin((t * 10 - 10.75) * 2 * Math.PI / 3),
};
export function kurve(t, stil = 'Quad', richtung = 'Out') { const f = E[stil] || E.Quad; t = Math.max(0, Math.min(1, t)); return richtung === 'In' ? f(t) : richtung === 'InOut' ? (t < .5 ? f(t * 2) / 2 : 1 - f(2 - t * 2) / 2) : 1 - f(1 - t); }
const farbteile = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export function zwischen(a, b, k) {
  if (typeof b === 'number') return a + (b - a) * k;
  if (typeof b === 'string') { const A = farbteile(a), B = farbteile(b); return '#' + A.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (B[i] - v) * k))).toString(16).padStart(2, '0')).join(''); }
  if (Array.isArray(b)) return b.map((v, i) => a[i] + (v - a[i]) * k);
  return k < 1 ? a : b;
}
export function tween(ziel, werte, dauer = .3, stil = 'Quad', richtung = 'Out', warte = 0) {
  // neuer Tween auf dieselbe Eigenschaft ersetzt den alten
  for (const t of tweens) if (t.ziel === ziel) { for (const k in werte) delete t.werte[k]; if (!Object.keys(t.werte).length) tweens.delete(t); }
  const h = { ziel, werte: { ...werte }, dauer, stil, richtung, t: -warte, von: null }; tweens.add(h); if (dauer <= 0 && warte <= 0) { for (const k in werte) ziel[k] = werte[k]; tweens.delete(h); } return h;
}
export function tweenEnde(ziel) { for (const t of tweens) if (t.ziel === ziel) tweens.delete(t); }

export function takt(dt) {
  dt *= zeit.tempo; zeit.t += dt;
  for (const h of [...bilder]) if (bilder.has(h)) { try { h.fn(dt); } catch (e) { console.error('Bild:', e); bilder.delete(h); } }
  for (const h of [...lauft]) if (h.an && h.bis <= zeit.t + 1e-6 && h.vor < zeit.t) schritt(h);
  for (const h of [...tweens]) {
    h.t += dt; if (h.t < 0) continue; if (h.ziel.weg) { tweens.delete(h); continue; }
    if (!h.von) { h.von = {}; for (const k in h.werte) h.von[k] = h.ziel[k]; }
    const k = h.dauer > 0 ? Math.min(1, h.t / h.dauer) : 1, e = kurve(k, h.stil, h.richtung);
    for (const n in h.werte) if (h.von[n] !== undefined) h.ziel[n] = k >= 1 ? h.werte[n] : zwischen(h.von[n], h.werte[n], e);
    if (k >= 1) tweens.delete(h);
  }
}
export const stand = () => ({ lauft: lauft.size, bilder: bilder.size, tweens: tweens.size });
export const allesAus = () => { lauft.clear(); bilder.clear(); tweens.clear(); };
