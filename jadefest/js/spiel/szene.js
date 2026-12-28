// Die Welt der Vorschau: Renderer, Spielfigur, Kamera, bewegliche Dinge, Partikel.
// Liefert die Welt-Funktionen für die Plattform. In Roblox übernimmt das die Engine selbst.
import * as THREE from 'three';
import { cf, cfId, mul, inv, punkt, Bauplan, RAD } from '../bau.js';
import { baueWelt } from '../welt/index.js';
import { spielfigur } from '../welt/figuren.js';
import { Bild } from '../rendern/bild.js';
import { Partikel, blueten } from '../rendern/partikel.js';
import { Schriften } from '../rendern/schrift.js';
import { wasserNetze } from '../rendern/wasser.js';
import { uniforms } from '../rendern/material.js';
import { Post } from '../rendern/post.js';
import { vorlage } from '../vorlagen.js';
import { EFFEKTE } from '../effekte.js';
import { Physik, Figur } from './physik.js';
import { kurve } from './takt.js';
import { klang } from './ton.js';

const { sin, cos, max, min, abs, hypot, atan2, PI } = Math, G = 180 / PI;
const dreh = (a, b, k) => a + ((((b - a) % 360) + 540) % 360 - 180) * k;
export const BUEHNE = [0, 900, 0];

export class Szene {
  constructor(canvas, stufe = 2) {
    this.c = canvas; this.stufe = stufe; this.dinge = new Set(); this.strahlen = new Set(); this.sperren = {};
    this.an = false; this.tempoMax = 18; this.sprungkraft = 50; this.cam = { yaw: 0, pitch: 14, dist: 15, d: 15, ziel: [0, 0, 0] }; this.cine = null; this.wack = 0; this.wackT = 0; this.eile = false; this.eileK = 0; this.geb = null; this.geistZ = 0; this.aufBuehne = false; this.stufeS = 0;
    this.eingabe = { x: 0, z: 0, sprung: false }; this.zeigeIch = true; this.lauf = { ph: 0, s: 0, staub: 0, hocke: 0 }; this.b = 1280; this.h = 720; this.geste = null;
  }
  async lade(melde) {
    const pause = () => new Promise((r) => setTimeout(r, 0));
    melde(.08, 'Das Dorf wird aufgebaut'); await pause(); const w = this.w = baueWelt();
    melde(.34, 'Laternen werden aufgehängt'); await pause();
    try { await Promise.race([Promise.all([document.fonts.load('900 40px "Yuji Boku"', w.schilder.map((s) => s.text).join('')), document.fonts.load('40px Fondamento')]), new Promise((r) => setTimeout(r, 4000))]); } catch { /* Ersatzschrift */ }
    const bild = this.bild = new Bild(this.c, this.stufe); this.kamera = bild.kamera; bild.ladeWelt(w); melde(.62, 'Der Fluss wird gefüllt'); await pause();
    this.wasser = wasserNetze(w); bild.szene.add(this.wasser); this.pa = new Partikel(bild, this.stufe >= 2 ? 2600 : 1500); this.pa.dichte = this.stufe >= 1 ? 1 : .55; this.pa.ausPlan(w); this.pa.em.forEach((e) => { if (e.e.gruppe >= 0) e.modell = bild.weltModell; }); this.weltEm = this.pa.em.length;
    this.bl = blueten(this.stufe >= 2 ? 900 : 420); bild.szene.add(this.bl); this.sch = new Schriften(bild, w, bild.weltModell);
    melde(.8, 'Die Gäste kommen an'); await pause();
    this.phys = new Physik(w); this.fig = new Figur(this.phys); this.gr = new Map(); w.gruppen.forEach((g) => { if (g.name && !this.gr.has(g.name)) this.gr.set(g.name, g.id); });
    for (const g of w.gruppen) if (g.name && g.name.endsWith(':wurzel') && g.eltern < 0) this.phys.neu('z', mul(g.cf, cf(0, 2.7, 0, 0, 0, 90)), [5.4, g.name[0] === 'p' ? 3 : 2.3, g.name[0] === 'p' ? 3 : 2.3]);
    this.sperren.tor = this.phys.neu('b', cf(0, 6.5, -56.4), [15, 11, 1.4]);
    const p = new Bauplan('Ich', 5); spielfigur(p); this.ich = bild.modell(p); this.ig = {}; p.gruppen.forEach((g) => { if (g.name) this.ig[g.name.split(':')[1]] = g.id; });
    bild.gruppen.fill(0); bild.gruppen[0] = 1; bild.gruppen[30] = .25; this.stimmung(0); const s = w.punkte.start.p; this.versetze([s[0], s[1], s[2]], 180);
    melde(.92, 'Gleich geht es los'); await pause();
  }
  groesse(b, h, dpr) { this.b = b; this.h = h; this.bild.groesse(b, h, dpr); }

  // ── Spielfigur ──
  versetze(p, ry = 0) { const b = this.phys.boden(p[0], p[2], p[1] + 3, p[1] - 12); this.fig.setze([p[0], b ? b.y : p[1], p[2]], ry); this.cam.yaw = ry + 180; this.cam.neu = true; }
  _spieler(dt) {
    const f = this.fig, e = this.eingabe, a = this.cam.yaw * RAD; let wx = 0, wz = 0;
    if (this.an && !this.cine) { const l = hypot(e.x, e.z), k = l > 1 ? 1 / l : 1, v = this.tempoMax; const x = e.x * k, z = e.z * k; wx = (cos(a) * x + sin(a) * z) * v; wz = (-sin(a) * x + cos(a) * z) * v; }
    f.schritt(dt, wx, wz, this.an && !this.cine && e.sprung, this.sprungkraft);
    if (hypot(wx, wz) > .8) f.blick = dreh(f.blick, atan2(wx, wz) * G, 1 - Math.exp(-dt * 13));
    if (f.p[1] < -26) { const s = f.sicher; f.setze([...s], f.blick); this.cam.neu = true; this.gestuerzt?.(); }
    const L = this.lauf, v = hypot(f.v[0], f.v[2]); L.s += (v - L.s) * (1 - Math.exp(-dt * 12)); const alt = L.ph; L.ph += L.s * dt * .62;
    if (f.boden && !f.nass && v > 5 && Math.floor(alt / PI) !== Math.floor(L.ph / PI)) { klang.ton(v < 11 ? 'schrittleise' : 'schritt'); if (v > 12 && f.p[1] < 1.2) this.puff([f.p[0], f.p[1] + .2, f.p[2]], 'staub', 2); }
    if (f.gesprungen) klang.ton(f.nass ? 'platsch' : 'sprung'); if (f.gelandet) { klang.ton('landung'); L.hocke = 1; this.puff([f.p[0], f.p[1] + .1, f.p[2]], 'staub', 7); }
    if (f.nass && !this._nass) { klang.ton('platsch'); this.puff([f.p[0], -1.4, f.p[2]], 'wasser', 26); } this._nass = f.nass; if (f.nass && v > 3 && Math.random() < dt * 9) this.puff([f.p[0], -1.5, f.p[2]], 'wasser', 2);
    L.hocke = max(0, L.hocke - dt * 5);
    // Haltung
    const m = this.ich, E = m.eigene, I = this.ig, k = min(1, L.s / 15), q = sin(L.ph), S = f.sy; m.sichtbar = this.zeigeIch && !this.aufBuehne && !this.camNah; m.setze(cf(f.p[0], S - L.hocke * .35, f.p[2], 0, f.blick, 0));
    if (this.geste) { this.geste.t += dt; if (this.geste.t > this.geste.d) this.geste = null; }
    const g = this.geste, w = g ? sin(min(1, g.t / g.d) * PI) : 0;
    if (f.nass) { const t = this.bild.zeit * 5; E[I.beinL] = cf(0, 0, 0, sin(t) * 24); E[I.beinR] = cf(0, 0, 0, -sin(t) * 24); E[I.armL] = cf(0, 0, 0, -80 + sin(t * .7) * 30, 0, -24); E[I.armR] = cf(0, 0, 0, -80 - sin(t * .7) * 30, 0, 24); E[I.rumpf] = cf(0, 0, 0, 10); }
    else if (!f.boden && f.luft > .08) { const u = max(-1, min(1, f.v[1] / 40)); E[I.beinL] = cf(0, 0, 0, -28 - u * 14); E[I.beinR] = cf(0, 0, 0, 18 + u * 12); E[I.armL] = cf(0, 0, 0, -120 - u * 34, 0, -14); E[I.armR] = cf(0, 0, 0, -120 - u * 34, 0, 14); E[I.rumpf] = cf(0, 0, 0, 4); }
    else { const A = 46 * k, tr = this.traegt ? 1 : 0; E[I.beinL] = cf(0, 0, 0, q * A); E[I.beinR] = cf(0, 0, 0, -q * A); E[I.armL] = cf(0, 0, 0, tr ? -72 : -q * A * .92 + (1 - k) * sin(this.bild.zeit * 1.9) * 2, 0, tr ? 12 : -3); E[I.armR] = cf(0, 0, 0, tr ? -72 : q * A * .92 - (1 - k) * sin(this.bild.zeit * 1.9) * 2, 0, tr ? -12 : 3); E[I.rumpf] = cf(0, abs(cos(L.ph)) * .16 * k + (1 - k) * .04 * sin(this.bild.zeit * 1.9), 0, k * 7); }
    if (g && g.art === 'winken') E[I.armR] = cf(0, 0, 0, -160 * w, 0, 12 + sin(g.t * 13) * 18 * w); if (g && g.art === 'jubel') { E[I.armL] = cf(0, 0, 0, -165 * w, 0, -14 - sin(g.t * 11) * 8); E[I.armR] = cf(0, 0, 0, -165 * w, 0, 14 + sin(g.t * 11) * 8); } if (g && g.art === 'verbeugen') E[I.rumpf] = cf(0, 0, 0, 44 * w); if (this.hand && !(g && g.art === 'schlag')) { E[I.armR] = cf(0, 0, 0, -58, 0, -10); E[I.armL] = cf(0, 0, 0, -52, 0, 16); }
    if (g && g.art === 'schlag') { const t = g.t / g.d, a = t < .5 ? -172 + min(1, t * 6) * 158 : -14 - (t - .5) * 2 * 44; E[I.armR] = cf(0, 0, 0, a, 0, -8); E[I.armL] = cf(0, 0, 0, a + 6, 0, 14); E[I.rumpf] = cf(0, 0, 0, 14 * w); }
    if (this.hand) { const G2 = m.gr[I.armR].welt; if (G2) this.hand.m.wurzel = mul(G2, cf(0, -1.95, .1, 0, 0, 0)); this.hand.m.sichtbar = m.sichtbar; }
  }
  // Gegenstand in der rechten Hand (Vorlage) oder null
  halte(name) { if (this.hand) { this.dingWeg(this.hand); this.hand = null; } if (name) this.hand = this.ding(name, [0, -400, 0]); }
  // ── Kamera ──
  _kamera(dt) {
    const k = this.kamera, C = this.cam, f = this.fig, z = [f.p[0], f.sy + 4.1, f.p[2]]; C.pitch = max(-18, min(72, C.pitch)); C.dist = max(5, min(30, C.dist));
    const folge = C.neu ? 1 : 1 - Math.exp(-dt * 16); for (let i = 0; i < 3; i++) C.ziel[i] += (z[i] - C.ziel[i]) * folge; const a = C.yaw * RAD, b = C.pitch * RAD, d = [sin(a) * cos(b), sin(b), cos(a) * cos(b)];
    let l = C.dist; if (!this.aufBuehne) { l = this.phys.strahl(C.ziel, d, C.dist + .8, (o) => !o.duenn) - .8; l = max(1.2, min(C.dist, l)); } C.d = C.neu || l < C.d ? C.d + (l - C.d) * (C.neu ? 1 : 1 - Math.exp(-dt * 30)) : C.d + (l - C.d) * (1 - Math.exp(-dt * 4)); C.neu = false; this.camNah = !this.cine && C.d < 2.6;
    this.eileK += ((this.eile && !this.cine ? 1 : 0) - this.eileK) * (1 - Math.exp(-dt * 6)); const hoch = this.h > this.b, fov = (hoch ? 74 : 62) + this.eileK * 9; let P = [C.ziel[0] + d[0] * C.d, C.ziel[1] + d[1] * C.d, C.ziel[2] + d[2] * C.d], Z = C.ziel, F = fov;
    const n = this.cine; if (n) { n.t += dt; const t = n.dauer > 0 ? min(1, n.t / n.dauer) : 1, e = kurve(t, n.stil, n.richtung), mi = (u, v) => u.map((q, i) => q + (v[i] - q) * e);
      if (n.zurueck) { P = mi(n.von.p, P); Z = mi(n.von.z, Z); F = n.von.f + (F - n.von.f) * e; if (t >= 1) this.cine = null; } else { P = mi(n.von.p, n.p); Z = mi(n.von.z, n.z); F = n.von.f + ((n.f || fov) * (hoch && n.f ? 1.25 : 1) - n.von.f) * e; } }
    this.camP = P; this.camZ = Z; this.camF = F; k.position.set(...P);
    if (this.wackT > 0) { this.wackT -= dt; const s = this.wack * min(1, this.wackT * 2.4), t = this.bild.zeit * 34; k.position.x += sin(t) * s; k.position.y += sin(t * 1.31 + 2) * s; k.position.z += sin(t * .83 + 4) * s; }
    k.up.set(0, 1, 0); if (abs(P[0] - Z[0]) + abs(P[2] - Z[2]) < .01) k.up.set(0, 0, -1); k.lookAt(...Z); if (abs(k.fov - F) > .01) { k.fov = F; k.updateProjectionMatrix(); } k.updateMatrixWorld();
    const v = this._v || (this._v = new THREE.Vector3()); k.getWorldDirection(v); if (this.cine && !this.aufBuehne) { const L = min(60, hypot(P[0] - Z[0], P[1] - Z[1], P[2] - Z[2])); this.bild.fokus.set(P[0] + v.x * L, max(0, P[1] + v.y * L), P[2] + v.z * L); } else if (this.aufBuehne) this.bild.fokus.set(Z[0], Z[1], Z[2]); else this.bild.fokus.set(C.ziel[0] + v.x * 22, C.ziel[1], C.ziel[2] + v.z * 22); this.bild.sWeite = this.aufBuehne ? 26 : 78;
  }
  kameraFahrt(p, z, dauer = 1, stil = 'Sine', f = 0, richtung = 'InOut') { this.cine = { von: { p: this.camP || p, z: this.camZ || z, f: this.camF || 62 }, p: [...p], z: [...z], f, t: 0, dauer, stil, richtung }; }
  kameraFrei(dauer = 0) { if (!this.cine) return; if (dauer <= 0) { this.cine = null; this.cam.neu = true; } else this.cine = { von: { p: this.camP, z: this.camZ, f: this.camF }, zurueck: true, t: 0, dauer, stil: 'Sine', richtung: 'InOut' }; }

  // ── Dinge ──
  ding(name, p, ry = 0, skala = 1) {
    const plan = vorlage(name), m = this.bild.modell(plan, { cf: cf(p[0], p[1], p[2], 0, ry, 0), skala, phase: Math.random() * 10 }), em = this.pa.ausPlan(plan, m);
    const d = { name, m, em, li: plan.lichter.map((l) => ({ l, x: { p: [0, 0, 0], farbe: l.farbe, weite: l.weite * skala, kraft: l.kraft } })), p: [...p], r: [0, ry, 0], s: skala, an: true, fu: true, gr: {} }; plan.gruppen.forEach((g) => { if (g.name) d.gr[g.name] = g.id; }); d.li.forEach((q) => this.bild.extraLichter.push(q.x)); this.dinge.add(d); this._lage(d); return d;
  }
  _lage(d) { d.m.wurzel = cf(d.p[0], d.p[1], d.p[2], d.r[0], d.r[1], d.r[2]); }
  dingSetze(d, p, rx = 0, ry = 0, rz = 0) { d.p = [p[0], p[1], p[2]]; d.r = [rx, ry, rz]; this._lage(d); }
  // Blick (-Z) auf einen Punkt, roll in Grad
  dingBlick(d, p, z, roll = 0) { const x = z[0] - p[0], y = z[1] - p[1], w = z[2] - p[2]; d.p = [p[0], p[1], p[2]]; d.m.wurzel = mul(cf(p[0], p[1], p[2], 0, atan2(-x, -w) * G, 0), cf(0, 0, 0, atan2(y, hypot(x, w)) * G, 0, roll)); }
  dingSkala(d, s) { d.s = s; d.m.skala = max(.0001, s); this._sicht(d); }
  dingZeige(d, an) { d.an = an; this._sicht(d); }
  _sicht(d) { d.m.sichtbar = d.an && d.s > .002; }
  dingGruppe(d, name, lage) { const i = d.gr[name]; if (i == null) return; if (lage) d.m.eigene[i] = cf(...lage); else delete d.m.eigene[i]; }
  dingTeile(d, name, an) { const i = d.gr[name]; if (i == null) return; const G = d.m.plan.gruppen, drin = (g) => { while (g >= 0) { if (g === i) return true; g = G[g].eltern; } return false; }; for (const q of d.m.teile) if (drin(q.gr)) q.weg = !an; for (const e of d.em) if (drin(e.e.gruppe)) e.an = an; for (const q of d.li) if (drin(q.l.bewegt)) q.weg = !an; }
  dingFarbe(d, hex) { for (const q of d.m.teile) if (q.t.name === 'Farbe') d.m.aussehen(q, { farbe: hex }); const c = new THREE.Color(hex); for (const e of d.em) if (e.e.name === 'Farbe') e.farben = [[0, min(1, c.r + .5), min(1, c.g + .5), min(1, c.b + .5)], [1, c.r, c.g, c.b]]; for (const q of d.li) if (q.l.farbe !== '#ffc890') q.x.farbe = hex; }
  dingFunken(d, an) { d.fu = an; for (const e of d.em) e.an = an; }
  dingLicht(d, k) { d.lk = k; }
  dingWeg(d) { if (!d || !this.dinge.has(d)) return; this.dinge.delete(d); this.pa.weg(d.em); const s = new Set(d.li.map((q) => q.x)); this.bild.extraLichter = this.bild.extraLichter.filter((l) => !s.has(l)); d.m.entferne(); }
  _dinge() { for (const d of this.dinge) for (const q of d.li) { const G = q.l.bewegt >= 0 ? d.m.gr[q.l.bewegt] : null; const c = G ? mul(G.welt, inv(d.m.plan.gruppen[q.l.bewegt].cf)) : d.m.wurzel; q.x.p = punkt(c, q.l.p[0] * d.s, q.l.p[1] * d.s, q.l.p[2] * d.s); q.x.weite = q.l.weite * min(3, max(.4, d.s)); q.x.kraft = d.m.sichtbar && !q.weg ? q.l.kraft * (d.lk ?? 1) : 0; } }
  // ── Lichtstrahl zwischen zwei Punkten ──
  strahl(farbe, dicke = .3) { const b = new Bauplan('strahl', 3); b.zyl(0, 0, 0, dicke, 1, farbe, 'neon', { achse: 'x', glut: 1.6, schatten: false, koll: false }); b.zyl(0, 0, 0, dicke * 2.8, 1, farbe, 'neon', { achse: 'x', glut: .8, t: .74, schatten: false, koll: false }); const m = this.bild.modell(b, { ohneSchatten: true }); m.sichtbar = false; const s = { m, x: { p: [0, 0, 0], farbe, weite: 9, kraft: 0 } }; this.bild.extraLichter.push(s.x); this.strahlen.add(s); return s; }
  strahlSetze(s, a, b) { if (!a) { s.m.sichtbar = false; s.x.kraft = 0; return; } const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = hypot(x, y, z); s.m.sichtbar = l > .01; s.m.wurzel = mul(cf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0, atan2(-z, x) * G, 0), cf(0, 0, 0, 0, 0, atan2(y, hypot(x, z)) * G)); for (const q of s.m.teile) q.g = [l, q.g[1], q.g[2]]; s.x.p = [...b]; s.x.kraft = .8; }
  strahlWeg(s) { if (!s || !this.strahlen.has(s)) return; this.strahlen.delete(s); s.m.entferne(); this.bild.extraLichter = this.bild.extraLichter.filter((l) => l !== s.x); }
  puff(p, art, n = 12, hex = null) { const e = EFFEKTE[art]; if (!e) throw new Error('Effekt fehlt: ' + art); this.pa.puff(p, hex ? { ...e, Color: hex } : e, Math.ceil(n * (this.stufe >= 1 ? 1 : .6))); }

  // ── Zustand der Welt ──
  punkt(name) { const q = this.w.punkte[name]; if (!q) throw new Error('Punkt fehlt: ' + name); return [q.p[0], q.p[1], q.p[2], q.ry]; }
  boden(x, z, von = 60) { const b = this.phys.boden(x, z, von, -14); return b ? b.y : null; }
  sicht(a, b) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = hypot(x, y, z); return this.phys.strahl(a, [x / l, y / l, z / l], l, (o) => !o.duenn) >= l - .3; }
  gruppe(name, lage) { const i = this.gr.get(name); if (i == null) throw new Error('Gruppe fehlt: ' + name); if (lage) this.bild.weltModell.eigene[i] = cf(...lage); else delete this.bild.weltModell.eigene[i]; }
  licht(nr, w) { this.bild.gruppen[nr] = w; }
  sperre(name, an) { this.sperren[name].an = an; }
  stimmung(s) { this.stufeS = s; if (this.aufBuehne) return; this.bild.setzeStimmung(s); const i = this.gr.get('mond'); this.bild.weltModell.eigene[i] = cf(0, (this.bild.st.mondhoehe - 1) * 330, 0); }
  buehne(an) { if (an === this.aufBuehne) return; this.aufBuehne = an; const b = this.bild; b.weltAn = !an; if (b.weltModell) { b.weltModell.sichtbar = !an; b.weltModell.schreibe(b.zeit); } b.himmel.visible = !an; this.wasser.visible = !an; this.bl.visible = !an; if (this.sch.netz) this.sch.netz.visible = !an; if (an) { b.setzeStimmung('buehne'); b.grund.set('#0c0514'); } else { b.grund.set('#000000'); this.stimmung(this.stufeS); } this.cam.neu = true; }
  geist(w) { this.geistZ = w; }
  stoss(v) { const f = this.fig; f.v = [v[0], v[1], v[2]]; f.boden = false; f.luft = 1; }
  gebiet(g) { this.geb = g; if (g) { this.gebF = [new THREE.Color(g.luft), new THREE.Color(g.blatt[0]).lerp(new THREE.Color(g.blatt[1]), .45)]; this.gebD = g.dicht; } }
  _gebiet(dt) { // blendet Nebel und Blätter weich zum Gebiet hinüber
    const q = this.bild.luft, u = this.bl.userData.u, k = this.geb ? 1 : 0, e = 1 - Math.exp(-dt * 1.1); if (!this.gebF || (abs(q.k - k) < .004 && q.farbe.equals(this.gebF[0]))) return; if (q.k < .02) q.farbe.copy(this.gebF[0]); else q.farbe.lerp(this.gebF[0], e);
    q.k += (k - q.k) * e; q.dicht += (this.gebD - q.dicht) * e; if (abs(q.k - k) < .004) { q.k = k; q.farbe.copy(this.gebF[0]); q.dicht = this.gebD; } u.uFb.value.set('#ffc4dc').lerp(this.gebF[1], q.k); if (!this.aufBuehne) this.bild.setzeStimmung(this.stufeS);
  }
  wackel(k, d) { this.wack = k; this.wackT = d; }
  geben(art, d = 1.4) { this.geste = { art, d, t: 0 }; }
  aufSchirm(p) { const v = this._w || (this._w = new THREE.Vector3()); v.set(p[0], p[1], p[2]); const k = this.kamera, m = k.matrixWorldInverse.elements, t = -(m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]); v.project(k); return [(v.x * .5 + .5) * this.b, (.5 - v.y * .5) * this.h, t]; }
  // Bildschirmpunkt (Anteile 0–1) auf eine waagrechte Ebene
  ebene(fx, fy, y) { const v = new THREE.Vector3(fx * 2 - 1, 1 - fy * 2, .5).unproject(this.kamera), p = this.kamera.position; v.sub(p); if (abs(v.y) < 1e-5) return null; const t = (y - p.y) / v.y; return t < 0 ? null : [p.x + v.x * t, y, p.z + v.z * t]; }

  // ── Bilder von Modellen für die Oberfläche ──
  _studio() { if (this.st) return this.st; const r = this.bild.r, post = new Post(r), k = new THREE.PerspectiveCamera(30, 1, .5, 200); return (this.st = { post, k, g: 0, cv: new Map() }); }
  foto(m, g, o = {}) { // rendert ein Modell auf durchsichtigem Grund, liefert ein Canvas
    const b = this.bild, s = this._studio(), r = b.r; if (s.g !== g) { s.g = g; s.post.groesse(g, g, 4, 1); s.rt?.dispose(); s.rt = new THREE.WebGLRenderTarget(g, g, { depthBuffer: false }); s.px = new Uint8Array(g * g * 4); }
    const altSt = this.aufBuehne ? 'buehne' : this.stufeS, sicht = b.szene.children.map((c) => c.visible); b.szene.children.forEach((c) => { c.visible = false; }); for (const n in b.pools) b.pools[n].m.visible = true; b.setzeStimmung('buehne');
    const O = [2600, 0, 2600]; m.sichtbar = true; m._weg = false; m.wurzel = mul(cf(O[0], O[1], O[2], o.rx || 0, 0, 0), cf(0, 0, 0, 0, o.ry || 0, 0)); m.schreibe(o.zeit ?? 2.4); const k = s.k; k.fov = o.fov || 26; k.position.set(O[0], O[1] + (o.y || 0) + (o.hoch || 0), O[2] + (o.weit || 14)); k.lookAt(O[0], O[1] + (o.y || 0), O[2]); k.updateProjectionMatrix(); k.updateMatrixWorld();
    const an = uniforms.uSchattenAn.value; uniforms.uSchattenAn.value = 0; for (const n in b.pools) { const q = b.pools[n].m; q.instanceMatrix.needsUpdate = true; }
    r.setRenderTarget(s.post.hdr); r.setClearColor(0, 0); r.clear(true, true, false); r.render(b.szene, k); const gl = s.post.leuchten(), f = s.post.frei.uniforms; f.t.value = s.post.hdr.texture; f.b.value = gl; f.bel.value = b.st.belichtung; s.post.pass(s.post.frei, s.rt); r.readRenderTargetPixels(s.rt, 0, 0, g, g, s.px);
    m.sichtbar = false; m.schreibe(0); uniforms.uSchattenAn.value = an; b.szene.children.forEach((c, i) => { if (sicht[i] !== undefined) c.visible = sicht[i]; }); b.setzeStimmung(altSt); return s.px;
  }
  // Bild in einen Knoten der Oberfläche; werte: { ry, rx, weit, y, dreh } – dreh = Grad je Sekunde (lebendes Bild)
  modellbild(k, name, o = {}) {
    const el = k.el, cv = document.createElement('canvas'); cv.className = 'mb'; cv.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;${o.dunkel ? 'filter:brightness(0) opacity(.8)' : ''}`; el.append(cv); const g = o.dreh ? 300 : 220; cv.width = cv.height = g; const x = cv.getContext('2d');
    const male = (px) => { const im = x.createImageData(g, g), D = im.data, z = g * 4; for (let y = 0; y < g; y++) D.set(px.subarray((g - 1 - y) * z, (g - y) * z), y * z); x.putImageData(im, 0, 0); };
    const plan = vorlage(name), key = name + JSON.stringify(o); const h = { k, name, o, male, g, t: 0, plan, n: 0 };
    if (!o.dreh) { const da = this._studio().cv.get(key); if (da) { x.drawImage(da, 0, 0); return h; } h.key = key; h.cv = cv; } (this.fotos ||= []).push(h); return h;
  }
  _fotos(dt) { // höchstens ein Bild je Durchlauf, damit nichts ruckelt
    if (!this.fotos || !this.fotos.length) return; this.fotos = this.fotos.filter((h) => { if (h.k.weg) { h.m?.entferne(); return false; } return true; }); this.fotoT = (this.fotoT || 0) + 1;
    const einmal = this.fotos.find((h) => !h.o.dreh); if (einmal) { const h = einmal; h.m = this.bild.modell(h.plan, { ohneSchatten: true }); h.male(this.foto(h.m, h.g, h.o)); h.m.entferne(); this.st.cv.set(h.key, h.cv); this.fotos.splice(this.fotos.indexOf(h), 1); return; }
    for (const h of this.fotos) { h.t += dt; if (this.fotoT % 2 === 0) { h.m ||= this.bild.modell(h.plan, { ohneSchatten: true }); h.male(this.foto(h.m, h.g, { ...h.o, ry: (h.o.ry || 0) + (h.o.pendel ? sin(h.t * h.o.dreh * RAD) * h.o.pendel : h.t * h.o.dreh), zeit: h.t })); } }
  }

  // malen = false rechnet nur (für Tests ohne Bildausgabe)
  schritt(dt, malen = true) {
    if (!this.bild) return; if (malen) this._fotos(dt); this._spieler(dt); this._kamera(dt); this._gebiet(dt); this._dinge(); const k = this.kamera, u = this.bl.userData.u; u.uMitteP.value.copy(k.position);
    const g = uniforms.uGeist; const ga = g.value; g.value += (this.geistZ - g.value) * (1 - Math.exp(-dt * 7)); if (g.value < .003) g.value = 0; if (abs(ga - g.value) > .0005 && !this.aufBuehne) this.bild.setzeStimmung(this.stufeS);
    this.pa.schritt(dt, k.position); if (!malen) { this.bild.zeit += dt; return; } this.bild.male(dt); if (!this.aufBuehne) this.sch.schritt();
  }
}
export { cfId };
