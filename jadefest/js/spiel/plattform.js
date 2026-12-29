// Plattform der Vorschau: alles, was die gemeinsame Spiellogik (js/kern) von ihrer Umgebung braucht.
// In Roblox gibt es dieselben Funktionen im Modul „Plattform“ (luau/Plattform.luau), dort mit echten Instanzen.
import { E as baue, wurzel, Knoten } from '../ui/dom.js';
import * as T from './takt.js';
import { klang } from './ton.js';
import { ORTE } from '../daten.js';

export const sitz = { welt: null, server: null, wurzel: null, breite: 1280, hoehe: 720, touch: false, ruhig: false, tasten: new Set(), groesseGeaendert: new Set(), schilder: new Set(), tafel: null };

// ── Werte (in Roblox: UDim2, Vector2, UDim, Color3, ColorSequence, NumberSequence) ──
export const ud = (xs, xo, ys, yo) => [xs, xo, ys, yo];
export const o = (x, y) => [0, x, 0, y];
export const v2 = (x, y) => [x, y];
export const udim = (s, v) => [s, v];
export const farbe = (hex) => hex;
export const verlauf = (l) => l;
export const zfolge = (l) => l;

// ── Oberfläche ──
export const E = baue;
export function gui(name, ebene = 1) { const k = baue('Frame', { Name: name, Size: ud(1, 0, 1, 0), BackgroundTransparency: 1, ZIndex: ebene }); k.Parent = sitz.wurzel; return k; }
export const tween = T.tween, lauf = T.lauf, stopp = T.stopp, jedesBild = T.jedesBild, trenne = T.trenne, spaeter = T.spaeter;
// fn(t) jedes Bild mit t = 0 … dauer, danach ende()
export function animiere(dauer, fn, ende = null) { let t = 0; const h = T.jedesBild((dt) => { t += dt; fn(Math.min(t, dauer)); if (t >= dauer) { T.trenne(h); if (ende) ende(); } }); return h; }
export const jetzt = () => T.zeit.t;
export const datum = () => Math.floor(Date.now() / 1000);
export const weg = (k) => { if (k) k.vernichte(); };
export const leere = (k) => { for (const c of [...k.kinder]) if (c.el) c.vernichte(); };
export const lebt = (k) => !!k && !k.weg;
export const kind = (k, name) => k.kinder.find((c) => c.Name === name) || null;
export const eltern = (k, p) => { k.Parent = p; };
export function klick(k, fn) { k.el.addEventListener('click', (e) => { e.stopPropagation(); k.el.blur(); if (!k.weg) fn(); }); }
export function ueber(k, rein, raus) { k.el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') rein(); }); k.el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') raus(); }); }
export function gedrueckt(k, runter, hoch) { k.el.addEventListener('pointerdown', () => { k._dr = true; runter(); }); const h = () => { if (k._dr) { k._dr = false; hoch(); } }; k.el.addEventListener('pointerup', h); k.el.addEventListener('pointercancel', h); k.el.addEventListener('pointerleave', h); }
// Ziehen auf einer Fläche: fn(art, x, y) mit art 'an' | 'zieh' | 'aus', x/y als Anteil 0 … 1
export function ziehen(k, fn) {
  k.el.classList.add('fang'); k.el.style.touchAction = 'none'; const r = (e) => { const q = k.el.getBoundingClientRect(); return [(e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height]; };
  let an = false; k.el.addEventListener('pointerdown', (e) => { an = true; try { k.el.setPointerCapture(e.pointerId); } catch { /* egal */ } fn('an', ...r(e)); e.preventDefault(); }); k.el.addEventListener('pointermove', (e) => { fn(an ? 'zieh' : 'schweb', ...r(e)); }); const h = (e) => { if (an) { an = false; fn('aus', ...r(e)); } }; k.el.addEventListener('pointerup', h); k.el.addEventListener('pointercancel', h);
}
// Fläche fängt Klicks ab (Fenster über der Welt)
export const fange = (k) => { k.el.classList.add('fang'); };
// Bildschirm: Größe in Bildpunkten und Bauart ('gross' PC/Tablet, 'quer' Handy quer, 'hoch' Handy hochkant);
// oben = Platz für die Roblox-Leiste am oberen Rand (gibt es im Browser nicht)
export const schirm = () => ({ b: sitz.breite, h: sitz.hoehe, oben: 0, touch: sitz.touch, art: sitz.breite < 700 && sitz.hoehe > sitz.breite ? 'hoch' : sitz.hoehe < 520 ? 'quer' : 'gross' });
export function beiGroesse(fn) { sitz.groesseGeaendert.add(fn); fn(); return { fn }; }
export const ohneGroesse = (h) => { if (h) sitz.groesseGeaendert.delete(h.fn); };
export const ton = (name, werte) => klang.ton(name, werte);
export const musik = (stufe) => klang.musik(stufe);
export const ruhig = () => sitz.ruhig;

// ── Bilder von Modellen (in Roblox: ViewportFrame) ── werte: { ry, rx, weit, y, dreh, pendel }
export const modellbild = (k, vorlage, werte = {}) => sitz.welt ? sitz.welt.modellbild(k, vorlage, werte) : null;

// ── Schilder über der Welt (in Roblox: BillboardGui) ── Rahmen mit fester Größe, Unterkante mittig über p
export function schwebe(p, b, h, weite = 60) {
  sitz.tafel ||= gui('Schilder', 0); const k = baue('Frame', { Name: 'Schild', Size: o(b, h), AnchorPoint: [.5, 1], BackgroundTransparency: 1, Visible: false }); k.Parent = sitz.tafel; k.el.style.transformOrigin = '50% 100%'; const q = { k, p: [...p], weite, t: Math.random() * .2, frei: false }; sitz.schilder.add(q); k.aus = () => sitz.schilder.delete(q); return k;
}
export const namenAn = (an) => { sitz.tafel ||= gui('Schilder', 0); sitz.tafel.Visible = an; };
export function schilderSchritt(dt) {
  if (!sitz.tafel || !sitz.tafel.Visible) return; const w = sitz.welt, c = w.camP; for (const q of sitz.schilder) {
    const d = Math.hypot(c[0] - q.p[0], c[1] - q.p[1], c[2] - q.p[2]); if (d > q.weite) { q.k.Visible = false; continue; } q.t -= dt; if (q.t <= 0) { q.t = .2; q.frei = w.sicht(c, q.p); } const [x, y, t] = w.aufSchirm(q.p); q.k.Visible = q.frei && t > 1; if (q.k.Visible) q.k.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${Math.max(.55, Math.min(1.1, 26 / d)).toFixed(3)})`;
  }
}

// ── Welt ── alle Orte sind Koordinaten des Jadefests [x, y, z], Winkel in Grad
const W = () => sitz.welt;
export const BUEHNE = [0, 900, 0];
export const ich = () => { const p = W().fig.p; return [p[0], p[1], p[2]]; };
export const blick = () => W().fig.blick;
export const kamera = () => ({ p: [...W().camP], z: [...W().camZ] });
export const tempo = () => Math.hypot(W().fig.v[0], W().fig.v[2]);
export const amBoden = () => W().fig.boden || W().fig.nass;
export const versetze = (p, ry = 0) => W().versetze(p, ry);
export const steuerung = (an) => { W().an = an; if (sitz.eingabe) sitz.eingabe.touchZeige(an && sitz.touch); };
export const gehen = (tempoMax, sprung = 50) => { W().tempoMax = tempoMax; W().sprungkraft = sprung; };
// Stoß durch die Luft (Geysir, Treffer): Geschwindigkeit [x, y, z] in Studs je Sekunde
export const stoss = (v) => W().stoss(v);
// Weiter Blick beim Sprinten
export const tempoblick = (an) => { W().eile = an && !sitz.ruhig; };
export const geste = (art) => W().geben(art);
export const halte = (name) => W().halte(name);
export const zeigeIch = (an) => { W().zeigeIch = an; };
export const traegt = (an) => { W().traegt = an; };
export const beiSturz = (fn) => { W().gestuerzt = fn; };
export const punkt = (name) => W().punkt(name);
const orte = new Map(); // fester Ort aus daten.js, Höhe wird einmal gemessen
export function ort(id, i) { const n = `${id}:${i}`; if (!orte.has(n)) { const q = ORTE[id][i]; orte.set(n, [q[0], (W().boden(q[0], q[1], q[3] ?? 7) ?? 0) + q[2], q[1]]); } return [...orte.get(n)]; }
export const boden = (x, z, von = 60) => W().boden(x, z, von);
export const sicht = (a, b) => W().sicht(a, b);
export const gruppe = (name, lage = null) => W().gruppe(name, lage);
export const licht = (nr, wert) => W().licht(nr, wert);
export const stimmung = (s) => W().stimmung(s);
export const sperre = (name, an) => W().sperre(name, an);
// Nebel und fallende Blätter des Gebiets, in dem man steht (Eintrag aus GEBIETE oder null)
export const gebiet = (g) => W().gebiet(g);
export const buehne = (an) => W().buehne(an);
export const geist = (wert) => W().geist(wert);
export const wackel = (kraft, dauer = .4) => { if (!sitz.ruhig) W().wackel(kraft, dauer); };
export const ding = (name, p, ry = 0, skala = 1) => W().ding(name, p, ry, skala);
export const dingSetze = (d, p, rx = 0, ry = 0, rz = 0) => W().dingSetze(d, p, rx, ry, rz);
export const dingBlick = (d, p, ziel, roll = 0) => W().dingBlick(d, p, ziel, roll);
export const dingSkala = (d, s) => W().dingSkala(d, s);
export const dingZeige = (d, an) => W().dingZeige(d, an);
export const dingGruppe = (d, name, lage = null) => W().dingGruppe(d, name, lage);
export const dingTeile = (d, name, an) => W().dingTeile(d, name, an);
export const dingFarbe = (d, hex) => W().dingFarbe(d, hex);
export const dingFunken = (d, an) => W().dingFunken(d, an);
export const dingLicht = (d, k) => W().dingLicht(d, k);
export const dingWeg = (d) => W().dingWeg(d);
export const strahl = (hex, dicke = .3) => W().strahl(hex, dicke);
export const strahlSetze = (s, a = null, b = null) => W().strahlSetze(s, a, b);
export const strahlWeg = (s) => W().strahlWeg(s);
export const puff = (p, art, n = 12, hex = null) => W().puff(p, art, n, hex);
export const kameraFahrt = (p, ziel, dauer = 1, stil = 'Sine', fov = 0, richtung = 'InOut') => W().kameraFahrt(p, ziel, dauer, stil, fov, richtung);
export const kameraFrei = (dauer = 0) => W().kameraFrei(dauer);
export const kameraHinter = (ry) => { W().cam.yaw = ry + 180; W().cam.pitch = 14; };
export const aufSchirm = (p) => W().aufSchirm(p);
export const ebene = (fx, fy, y) => W().ebene(fx, fy, y);

// ── Server ── (hier lokal, in Roblox eine RemoteFunction)
export function* frage(aktion, daten = {}) { return yield* sitz.server.frage(aktion, daten); }
// Heimweg zum Portal: den gibt es nur in Roblox (die Vorschau hat keinen Ort, an den man zurückkehrt)
export const heimweg = () => sitz.heim || null;

// ── Tasten ── fn(name, runter); Namen: 'E', 'Q', 'Leer', '1' …
export function aufTaste(fn) { const h = { taste: fn }; sitz.tasten.add(h); return h; }
export const tasteWeg = (h) => { if (h) sitz.tasten.delete(h); };
export { wurzel, Knoten };
