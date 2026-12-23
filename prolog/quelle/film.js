// Drehbuch: 19 Einstellungen. zeige(T) malt das Bild zur Sekunde T, unabhängig von allen anderen Bildern.
import * as THREE from 'three';
import * as K from './kern.js';
import { gehen, aufsetzer, SCHRITT } from './figur.js';
import { Draussen, hoehe, wegX, TURM } from './welt.js';
import { Labor, MITTE } from './labor.js';
import { All } from './all.js';
import { Unendlich, schwarm, staub } from './muenze.js';
const { U, V, C, mix, weich, sanft, klemm, wackel, rausch } = K;

export const SCHNITT = [['weite', 0, 10], ['seite', 10, 15.5], ['fuesse', 15.5, 18.5], ['tor', 18.5, 25], ['glanz', 25, 30], ['hand', 30, 34.5], ['gesicht', 34.5, 40], ['turm', 40, 45], ['lupe', 45, 50], ['labor', 50, 56], ['makro', 56, 60.5], ['hebel', 60.5, 63.5], ['strahl', 63.5, 68], ['alarm', 68, 72], ['riss', 72, 76], ['knall', 76, 82], ['fontaene', 82, 88], ['strom', 88, 95], ['galaxie', 95, 106]];
export const DAUER = 106;
const TEMPO = 1.28, ZM = -122; // Schrittgeschwindigkeit, Fundort der Münze
const weg = (s) => { const z = -s, e = 0.05; return { p: V(wegX(z), 0, z), r: Math.atan2(wegX(z - e) - wegX(z + e), -2 * e) }; };
const S0 = { weite: 0, seite: 31, fuesse: 44, tor: 88 }; // Wegstrecke am Anfang der Einstellung
const sGlanz = (t) => { const e = -ZM - 0.62, v = 1.12, h = 2.9; return t < h ? e - (h - t) * v - 0.28 : e - 0.28 * Math.pow(1 - klemm((t - h) / 0.5), 2); };

// Zeitmarken für den Ton
export function marken() {
  const m = { schritte: [], schnitt: SCHNITT.map((q) => q[1]) }; const T = (n) => SCHNITT.find((q) => q[0] === n);
  for (const n of ['weite', 'seite', 'fuesse', 'tor']) { const [, a, b] = T(n); for (const s of aufsetzer(S0[n], S0[n] + (b - a) * TEMPO)) m.schritte.push([a + (s - S0[n]) / TEMPO, n === 'fuesse' ? 1 : n === 'seite' ? 0.6 : n === 'tor' ? 0.5 : 0.16]); }
  { const [, a] = T('glanz'); let v = sGlanz(0); for (let t = 0; t < 4; t += 0.01) { const s = sGlanz(t); for (const _ of aufsetzer(v, s)) m.schritte.push([a + t, 0.7]); v = s; } } return m;
}

export class Prolog {
  constructor(canvas, o = {}) { this.f = new K.Film(canvas, o.b, o.h); this.env = {}; }
  umg(name, szene) { if (!this.env[name]) { const q = new THREE.Scene(); q.add(K.himmel()); for (const [f, i, x, y, z, r] of szene || []) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: C(f).multiplyScalar(i) })); m.position.set(x, y, z); q.add(m); } if (name === 'labor') q.add(new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16, 0, 7, 1.0, 2.2), new THREE.MeshBasicMaterial({ color: '#33231b', side: 2 }))); if (name === 'abend') q.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16, 0, 7, 1.62, 2), new THREE.MeshBasicMaterial({ color: '#2a1d10', side: 2 }))); this.env[name] = K.umgebung(this.f.r, q); } return this.env[name]; }
  draussen(n, o) { const w = (this.w ||= new Draussen(this.f.r)); w.zeit(n, o); w.f.uGlas.uG.value.set('#4fe6d8'); w.f.uGlas.uGl.value = 1; if (!this.mz) { this.mz = new Unendlich(); this.mz.w.scale.setScalar(0.12); this.mzL = new THREE.PointLight('#ffb84a', 0, 4, 2); w.s.add(this.mz.w, this.mzL); this.fo = schwarm('fontaene', 16000, 0.42, { seed: 4, seg: 14, dreh: 3, glut: 0.5 }); this.foS = staub('fontaene', 260000, 0.16, 0.55, 6); const y = TURM.y + 26; for (const q of [this.fo, this.foS]) { q.position.set(TURM.x, y, TURM.z); w.s.add(q); } this.sockel = new THREE.Mesh(new THREE.PlaneGeometry(70, 150), K.glut('float x=abs(vUv.x-.5)*2.;float y=vUv.y;c=vec4(vec3(1.,.62,.22)*(exp(-x*x*(60.-40.*y))*1.1+exp(-x*x*9.)*.22)*smoothstep(0.,.03,y)*pow(1.-y,1.3),uHe);', { uHe: { value: 0 } })); w.s.add(this.sockel); }
    w.s.environment = this.umg(n > 0.5 ? 'nacht' : 'abend', n > 0.5 ? [] : [['#ffb060', 60, -10, 4.5, -24, 1.6]]); this.mz.w.visible = false; this.mzL.intensity = 0; this.fo.visible = this.foS.visible = this.sockel.visible = false; w.f.w.visible = true; w.pollen.visible = n < 0.5; w.turm.w.visible = n > 0.5; w.tor.visible = true; return w; }
  raum() { const l = (this.l ||= new Labor()); l.nacht(); if (!this.kn) { this.kn = schwarm('knall', 12000, 0.044, { seed: 12, seg: 18, dreh: 2.2, glut: 0.35, nah: 1 }); this.kn.scale.setScalar(0.42); this.kn.position.copy(MITTE); l.s.add(this.kn); this.welle = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), K.glut('float k=1.-abs(dot(vN,normalize(cameraPosition-vW)));c=vec4(vec3(1.,.72,.36)*pow(k,4.),uHe);', { uHe: { value: 0 } })); this.welle.position.copy(MITTE); l.s.add(this.welle); } l.s.environment = this.umg('labor', [['#ff9040', 6, -4, 3, 2, 1], ['#ff9040', 6, 4, 3, -2, 1], ['#ffe0b0', 6, 1, 7, 1, 1.6], ['#5078c0', 3, 0, 3, -7, 2]]); this.kn.visible = this.welle.visible = false; l.cyan.position.set(0, 0.75, 0.9); l.lupe.visible = false; return l; }
  kam(k, p, z, fov, roll = 0) { k.fov = fov; k.updateProjectionMatrix(); k.position.copy(p); k.up.set(Math.sin(roll), Math.cos(roll), 0); k.lookAt(z); k.updateMatrixWorld(true); }
  schreibe(f) { const c = this.f.text, x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(c.width / 1920, 0, 0, c.height / 816, 0, 0); f(x); }
  zeile(text, y = 408, g = 46, dunkel = false) { this.schreibe((x) => { x.font = `400 ${g}px "Marcellus SC", Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '3px'; x.save(); x.translate(960, y); x.scale(9, 1); const v = x.createRadialGradient(0, 0, 0, 0, 0, 86); v.addColorStop(0, 'rgba(6,8,16,.62)'); v.addColorStop(0.5, 'rgba(6,8,16,.38)'); v.addColorStop(1, 'rgba(6,8,16,0)'); x.fillStyle = v; if (dunkel) x.fillRect(-100, -90, 200, 180); x.restore(); x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 16; x.fillStyle = '#fbeed2'; x.fillText(text, 960, y); }); }

  zeige(T) {
    T = klemm(T, 0, DAUER - 1e-4); const s = SCHNITT.find((q) => T >= q[1] && T < q[2]); const t = T - s[1], p = t / (s[2] - s[1]); U.uT.value = T; const r = this[s[0]](t, p, T); const o = { ...r.o };
    if (T < 4.2) o.schw = 1 - weich(1.4, 4.2, T); if (T > DAUER - 1.6) o.schw = weich(DAUER - 1.6, DAUER - 0.2, T);
    this.f.bild(r.s, r.k, o, T); return s[0];
  }
  // Fuß am Boden, Blick auf den Weg
  geher(w, s, o) { const a = weg(s).p; a.y = hoehe(a.x, a.z); gehen(w.f, weg, hoehe, s, { wind: V(0.22, 0.02, -0.28), flatter: 0.6, t: U.uT.value, ...o }); return a; }

  weite(t, p) {
    const w = this.draussen(0), a = this.geher(w, S0.weite + t * TEMPO, { hell: 14 }); w.ort('a', wegX(0), 0, { r: 60, n: 90000, h: 0.55 }); const e = sanft(p * 0.92 + 0.04);
    const o = V(wegX(-6), hoehe(wegX(-6), -6), -6), k = o.clone().add(V(mix(21, 11, e), mix(17, 6.2, e), mix(62, 34, e))), z = o.clone().add(V(mix(8, 3, e), mix(17, 9.5, e), -60)); this.kam(w.kam, k, z, mix(42, 36, e)); w.lebe(U.uT.value, k, V(0.8, 0, 0.35)); w.schatten(o, 42);
    let txt = 0; if (t < 6.4) { txt = weich(0.6, 1.8, t) * (1 - weich(5.0, 6.2, t)); this.zeile('Vor langer Zeit gab es nur eine einzige Münze.'); }
    return { s: w.s, k: w.kam, o: { ...ABEND, str: 0.75, txt } };
  }
  seite(t, p) {
    const w = this.draussen(0, { planet: [1.25, 0.34, -0.42], pr: 0.24 }), a = this.geher(w, S0.seite + t * TEMPO); w.ort('b', wegX(-35), -35, { r: 22, n: 90000, h: 0.5, seed: 2 }); const k = a.clone().add(V(mix(-5.4, -4.9, p), 0, mix(2.6, -0.6, p))); k.y = Math.max(hoehe(k.x, k.z) + 0.75, a.y + 0.62) + 0.05 * wackel(t * 0.9, 1);
    this.kam(w.kam, k, a.clone().add(V(0.3, 1.32 + 0.04 * wackel(t * 0.8, 2), mix(-0.75, -0.55, p))), 34, 0.006 * wackel(t * 0.6, 3)); w.lebe(U.uT.value, a, V(0.8, 0, 0.35)); w.schatten(a, 6);
    return { s: w.s, k: w.kam, o: { ...ABEND, str: 0.5, dof: 0.016, fok: k.distanceTo(a) } };
  }
  fuesse(t, p) {
    const w = this.draussen(0), a = this.geher(w, S0.fuesse + t * TEMPO); const s = S0.fuesse + 4.6 + 0.2 * t, q = weg(s).p; w.ort('b2', wegX(-46), -46, { r: 12, n: 70000, h: 0.42, seed: 5, frei: 0.45 }); q.y = hoehe(q.x, q.z); const k = q.clone().add(V(0.7, 0, 0)); k.y = hoehe(k.x, k.z) + 0.26;
    this.kam(w.kam, k, a.clone().add(V(0.02, 0.42, 0)), 34, 0.02); w.lebe(U.uT.value, a, V(0.8, 0, 0.35)); w.schatten(a, 4); return { s: w.s, k: w.kam, o: { ...ABEND, str: 0, dof: 0.03, fok: k.distanceTo(a) + 0.1 } };
  }
  tor(t, p) {
    const w = this.draussen(0), a = this.geher(w, S0.tor + t * TEMPO, { kopf: [0.1 * Math.sin(t * 0.7), -0.12 - 0.06 * p] }); w.ort('c', wegX(-90), -90, { r: 26, n: 100000, h: 0.55, seed: 3 }); const k = a.clone().add(V(mix(2.2, 1.3, p), 0, mix(4.6, 7.2, sanft(p)))); k.y = hoehe(k.x, k.z) + mix(0.42, 1.0, p);
    this.kam(w.kam, k, a.clone().add(V(mix(0.4, 0.6, p), mix(2.3, 5.4, sanft(p)), -14)), mix(38, 46, sanft(p))); w.lebe(U.uT.value, a, V(0.8, 0, 0.35)); w.schatten(a.clone().add(V(0, 8, -30)), 55, 120); return { s: w.s, k: w.kam, o: { ...ABEND, str: 0.75 } };
  }
  fund(w, heb = 0) { const x = wegX(ZM), y = hoehe(x, ZM), g = V(x, y + 0.045, ZM); this.mz.w.visible = true; this.mz.w.position.copy(g); this.mz.w.rotation.set(-0.35, -0.38, 0.22); return g; }
  glanz(t, p) {
    const w = this.draussen(0), T = U.uT.value, s = sGlanz(t), a = this.geher(w, s, { steh: weich(2.9, 3.6, t), kopf: [0, 0.35 * weich(2.8, 3.6, t)] }); w.ort('d', wegX(ZM), ZM, { r: 14, n: 90000, h: 0.34, seed: 7, frei: 0.4 }); const g = this.fund(w); this.mz.u.uGluh.value = 0.6 + 0.35 * Math.sin(T * 2.2); this.mz.u.uRiss.value = 0; this.mz.u.uScan.value = -9; this.mzL.position.copy(g).add(V(0, 0.18, 0.12)); this.mzL.intensity = 0.5 + 0.18 * Math.sin(T * 2.2);
    const e = sanft(p), k = g.clone().add(V(mix(-0.80, -0.60, e), mix(0.27, 0.18, e), mix(1.40, 0.72, e))); this.kam(w.kam, k, g.clone().add(V(mix(0.08, 0.12, e), mix(0.15, 0.12, e), 0)), 33); w.lebe(T, g, V(0.8, 0, 0.35)); w.schatten(g, 3.5); return { s: w.s, k: w.kam, o: { ...ABEND, str: 0.35, blu: 0.75, dof: 0.028, fok: k.distanceTo(g), aoR: 0.2 } };
  }
  hand(t, p) {
    const w = this.draussen(0), T = U.uT.value, s = -ZM - 0.62; w.ort('d', wegX(ZM), ZM, { r: 14, n: 90000, h: 0.34, seed: 7, frei: 0.4 }); const g = this.fund(w), f = w.f, q = weg(s); f.w.position.set(q.p.x, hoehe(q.p.x, q.p.z), q.p.z); f.w.rotation.set(0, q.r, 0); f.w.updateMatrixWorld(true);
    const auf = sanft((t - 1.9) / 2.3), tief = 1 - auf, gr = sanft(t / 1.35), lg = f.w.worldToLocal(g.clone()); const ziel = lg.clone().add(V(0.02, 0.10, -0.075)), oben = V(0.1, 1.2, 0.40); let h = V(0.28, 0.62, 0.38).lerp(ziel, gr); if (t > 1.9) h = ziel.clone().lerp(oben, auf);
    const dir = V(-0.08, mix(-0.75, 0.12, auf), 0.75), auf2 = V(-0.35, mix(0.35, 1, auf), mix(-0.6, 0.0, auf)); const mz = h.clone().add(V(-0.02, mix(-0.10, 0.10, auf), mix(0.075, 0.09, auf)));
    f.pose({ t: T, hock: 0.47 * tief, neig: mix(0.10, 0.62, tief), wind: V(0.12, 0.01, -0.12), flatter: 0.35, boden: 0.02, kopf: [0, mix(0.22, 0.12, tief)], fuesse: [{ p: V(0.13, 0.09, mix(0.03, 0.17, tief)), k: 0 }, { p: V(-0.12, 0.09 + 0.05 * tief, mix(-0.03, -0.24, tief)), k: 0.65 * tief }], haende: [{ p: h, dir, auf: auf2, greif: mix(0.12, 0.42, weich(1.3, 1.75, t)) * (1 - 0.5 * auf), spreiz: 0.16 }, { p: V(-0.38, 0.98 - 0.12 * tief, 0.30), dir: V(0.25, 0.1, 1), auf: V(1, 0, -0.2), greif: 0.92, pol: V(-0.8, -0.6, -0.5) }], stab: { p: V(-0.42, 0.0, 0.26), r: [0.02, 0, 0.03] } });
    if (t > 1.75) { this.mz.w.position.copy(f.w.localToWorld(t > 1.9 ? mz : lg.clone().lerp(mz, 0))); this.mz.w.rotation.set(mix(-0.35, 0.05, auf), q.r + mix(-0.38 - q.r, 0.4 + t * 0.25, auf), 0.22 * tief); } const mw = this.mz.w.position; this.mz.u.uGluh.value = 0.6 + 0.3 * auf; this.mzL.position.copy(mw).add(V(0, 0.12, 0.10)); this.mzL.intensity = 0.5 + 0.35 * auf;
    const e = sanft((t - 1.7) / 2.5), k = g.clone().add(V(mix(1.0, 0.78, e), mix(0.40, 1.22, e), mix(-1.55, -1.35, e))); this.kam(w.kam, k, V().copy(g).add(V(-0.02, 0.40, 0.25)).lerp(f.w.localToWorld(V(0.02, 1.36, 0.2)), e), mix(48, 38, e)); w.lebe(T, g, V(0.8, 0, 0.35)); w.schatten(g, 3.5); return { s: w.s, k: w.kam, o: { ...ABEND, dof: 0.02, fok: k.distanceTo(mw), aoR: 0.25, bel: 1.12 } };
  }
  gesicht(t, p) {
    const w = this.draussen(0), T = U.uT.value, s = -ZM - 0.62; w.ort('d', wegX(ZM), ZM, { r: 14, n: 90000, h: 0.34, seed: 7, frei: 0.4 }); const f = w.f, q = weg(s); f.w.position.set(q.p.x, hoehe(q.p.x, q.p.z), q.p.z); f.w.rotation.set(0, q.r, 0); f.w.updateMatrixWorld(true); const sw = sanft(t / 3.2), hy = 1.27 + 0.01 * Math.sin(T * 1.7);
    f.pose({ t: T, neig: 0.06, wind: V(0.14, 0.02, -0.12), flatter: 0.4, kopf: [0.05 * Math.sin(t * 0.8), 0.17 - 0.05 * p, 0.05 * Math.sin(t * 0.5)], haende: [{ p: V(0.09, hy, 0.37), dir: V(-0.25, 0.1, 1), auf: V(0, 1, 0), greif: 0.16, spreiz: 0.2 }, { p: V(-0.38, 0.98, 0.30), dir: V(0.25, 0.1, 1), auf: V(1, 0, -0.2), greif: 0.92, pol: V(-0.8, -0.6, -0.5) }], stab: { p: V(-0.42, 0, 0.26), r: [0.02, 0, 0.03] } });
    const m = this.mz; m.w.visible = true; m.w.position.copy(f.w.localToWorld(V(0.09, hy + 0.10 + 0.10 * sw + 0.012 * Math.sin(T * 2), 0.50))); m.w.rotation.set(0.05, q.r + 0.2 + t * 0.85, 0.05 * Math.sin(T)); m.u.uGluh.value = 0.7 + 0.3 * Math.sin(T * 2.4); m.u.uRiss.value = 0; m.u.uScan.value = -9; this.mzL.position.copy(m.w.position).lerp(f.w.localToWorld(V(0, 1.7, 0.2)), 0.42); this.mzL.intensity = 0.25 + 0.42 * sw; f.uGlas.uG.value.set('#4fe6d8').lerp(C('#ffb640'), sw); f.uGlas.uGl.value = 1 + 0.4 * sw;
    const kopf = f.w.localToWorld(V(0, 1.68, 0.12)), k = f.w.localToWorld(V(mix(1.12, 0.96, sanft(p)), mix(1.44, 1.50, p), mix(1.40, 1.18, sanft(p)))); this.kam(w.kam, k, f.w.localToWorld(V(0.03, mix(1.53, 1.56, p), 0.18)), 30, -0.02); w.lebe(T, k, V(0.8, 0, 0.35)); w.schatten(f.w.position, 3.5); const ra = sanft((t - 2.3) / 1.4); const r = { s: w.s, k: w.kam, o: { ...ABEND, dof: 0.016, fok: mix(k.distanceTo(m.w.position), k.distanceTo(kopf) - 0.02, ra), aoR: 0.2, bel: 1.15, blu: 0.8 } };
    return r;
  }
  turm(t, p) {
    const w = this.draussen(1, { planet: [0.13, 0.42, -1], pr: 0.25 }), T = U.uT.value; w.ort('t', TURM.x, TURM.z + 14, { r: 60, n: 60000, h: 0.7, seed: 8, fein: 0.3 }); const c = V(TURM.x, TURM.y, TURM.z); this.ganz(w); w.f.uGlas.uG.value.set('#4fe6d8'); w.f.uGlas.uGl.value = 1;
    const wp = (s) => ({ p: V(TURM.x - 15.5 + s * 0.42, 0, TURM.z + 27 - s * 0.9), r: Math.atan2(0.42, -0.9) }); gehen(w.f, wp, hoehe, 6 + t * TEMPO, { t: T, wind: V(0.2, 0.02, -0.25), flatter: 0.5, hell: 22 });
    const an = t < 1.5 ? 0 : t < 1.62 ? 1.4 : t < 1.75 ? 0.15 : 1; this.w.uFenster.uFe.value = 0.12 + 0.95 * an; this.w.uFenster.uFa.value.set('#ff9d45'); this.w.turmLicht.intensity = 20 + 260 * an; this.w.turmLicht.color.set('#ff9d45');
    const e = sanft(p), k = c.clone().add(V(mix(-25, -20, e), mix(1.6, 6.5, e), mix(52, 45, e))); k.y = Math.max(k.y, hoehe(k.x, k.z) + 1.2); this.kam(w.kam, k, c.clone().add(V(-1, mix(13.5, 16, e), 0)), 41); w.lebe(T, k, V(0.6, 0, 0.3)); w.schatten(c.clone().add(V(0, 8, 10)), 36, 120); return { s: w.s, k: w.kam, o: { ...NACHT, blu: 0.8 } };
  }
  ganz(w) { for (const q of w.kuppel.children) { q.position.set(0, q.userData.spitze ? 6 : 0, 0); q.rotation.set(0, q.userData.rippe ? q.rotation.y : 0, 0); q.visible = true; } }
  // Person steht im Labor: x, z, Blick nach −z
  steht(l, x, z, o) { const f = l.f; f.w.position.set(x, 0, z); f.w.rotation.set(0, Math.PI + (o.gier || 0), 0); f.w.updateMatrixWorld(true); const L = (v) => f.w.worldToLocal(v.clone()); f.pose({ t: U.uT.value, wind: V(0, 0, 0), flatter: 0.05, boden: 0, neig: 0.08, ...o, haende: o.haende(L) }); return f; }
  amPult(l, extra = {}) { const T = U.uT.value; return this.steht(l, 0, 3.02, { neig: 0.16, kopf: [0.05 * Math.sin(T * 0.6), 0.02], haende: () => [{ p: V(0.30, 1.06, 0.40), dir: V(-0.15, -0.12, 1), auf: V(0, -1, 0), greif: 0.25 }, { p: V(-0.24, 1.06, 0.40), dir: V(0.15, -0.12, 1), auf: V(0, -1, 0), greif: 0.25 }], ...extra }); }
  labor(t, p) { const l = this.raum(), T = U.uT.value; l.f.w.visible = true; l.f.uGlas.uG.value.set('#4fe6d8'); l.f.uGlas.uGl.value = 1; l.zustand({ t: T, holo: weich(0.6, 1.6, t), frei: 1, drehung: 0.5 - t * 0.2 }); this.amPult(l); const e = sanft(p * 0.94 + 0.03); this.kam(l.kam, V(mix(-3.7, -1.9, e), mix(1.25, 2.25, e), mix(5.0, 5.35, e)), V(mix(0.5, 0.25, e), mix(1.75, 1.95, e), -0.6), mix(50, 44, e)); return { s: l.s, k: l.kam, o: { ...LABOR } }; }
  makro(t, p) { const l = this.raum(), T = U.uT.value; l.zustand({ t: T, holo: 0, frei: 1, drehung: mix(-0.75, 0.55, sanft(p)), scan: mix(-1.15, 1.15, klemm((t - 0.7) / 2.8)), }); this.steht(l, 0, 3.02, { haende: () => [{}, {}] }); l.f.w.visible = false; const k = V(mix(0.18, -0.12, p), mix(2.10, 1.99, p), mix(1.02, 0.80, sanft(p))); this.kam(l.kam, k, V(0, 1.98, 0), 40); return { s: l.s, k: l.kam, o: { ...LABOR, dof: 0.022, fok: k.distanceTo(MITTE) - 0.03, aoR: 0.12, blu: 0.7 } }; }
  lupe(t, p) { // Untersuchung am Pult: Münze schwebt, die Lupe wandert darüber
    const l = this.raum(), T = U.uT.value; l.f.w.visible = true; const ort = V(-0.03, 1.36 + 0.012 * Math.sin(T * 1.8), 2.40); l.zustand({ t: T, holo: 0, frei: 1, ort, gross: 0.13, drehung: Math.PI - 0.5 + t * 0.32, gluh: 0.6 });
    const lp = V(0.05 * Math.sin(t * 0.9) - 0.01, 1.43 + 0.025 * Math.sin(t * 1.3), 2.585); const f = this.steht(l, 0, 3.0, { neig: 0.30 + 0.05 * sanft(p), kopf: [0.06 * Math.sin(t * 0.9), 0.04 + 0.05 * Math.sin(t * 1.1), 0.12 * Math.sin(t * 0.8)], haende: (L) => [{ p: V(0.30, 1.06, 0.40), dir: V(-0.2, -0.1, 1), auf: V(0, -1, 0), greif: 0.25 }, { p: L(lp).add(V(-0.05, -0.23, -0.06)), dir: V(0.5, 0.25, 0.8), auf: V(0.7, 0.1, -0.6), greif: 0.9, pol: V(-0.8, -0.6, -0.2) }] });
    l.lupe.visible = true; l.lupe.position.copy(lp); l.lupe.rotation.set(-0.15, 0.0, -0.12); f.uGlas.uG.value.set('#ffc060'); f.uGlas.uGl.value = 1.2; const e = sanft(p), k = V(mix(-1.05, -0.62, e), mix(1.50, 1.42, e), mix(1.55, 1.38, e)); this.kam(l.kam, k, V(mix(-0.02, 0.0, e), mix(1.46, 1.47, e), 2.6), 38, 0.015); return { s: l.s, k: l.kam, o: { ...LABOR, dof: 0.016, fok: mix(k.distanceTo(ort), k.distanceTo(V(0, 1.6, 2.75)), sanft((t - 2.2) / 1.2)), aoR: 0.2, bel: 1.3 } };
  }
  hebel(t, p) {
    const l = this.raum(), T = U.uT.value; l.f.w.visible = true; const zug = sanft((t - 1.15) / 0.55); l.zustand({ t: T, holo: 0.6, hebel: zug, ladung: 0.75 * weich(1.6, 2.7, t), tempo: T * 0.45 + 2 * Math.pow(Math.max(0, t - 1.6), 2) }); const h = l.hebelPunkt(), g = sanft(t / 0.8); { const q = weich(1.6, 2.2, t); l.cyan.position.set(0.2, 1.9, 1.1); l.cyan.intensity = 3 + q * (22 + 18 * rausch(T * 26, 4)); }
    const f = this.steht(l, 0, 3.02, { neig: mix(0.13, 0.05, zug), dreh: mix(0.12, -0.12, zug), kopf: [-0.1, 0.08], haende: (L) => [{ p: V(0.30, 1.06, 0.40), dir: V(-0.15, -0.12, 1), auf: V(0, -1, 0), greif: 0.25 }, { p: V(-0.32, 1.16, 0.3).lerp(L(h).add(V(0, 0.02, -0.085)), g), dir: V(0.05, -0.05, 1), auf: V(0, -1, -0.15), greif: mix(0.2, 0.85, weich(0.7, 0.95, t)) }] }); f.uGlas.uG.value.set('#4fe6d8').lerp(C('#8fd8ff'), 0.5); f.uGlas.uGl.value = 1.2;
    const bb = weich(1.6, 2.2, t) * 0.012; const k = V(mix(1.35, 1.15, sanft(p)) + bb * wackel(T * 9, 1), mix(1.12, 1.2, p) + bb * wackel(T * 9, 2), 1.62); this.kam(l.kam, k, V(mix(0.3, 0.12, p), mix(1.24, 1.42, sanft(p)), 2.9), 44, -0.03); return { s: l.s, k: l.kam, o: { ...LABOR, dof: 0.012, fok: k.distanceTo(h), bel: 1.3 } };
  }
  strahl(t, p) {
    const l = this.raum(), T = U.uT.value; l.f.w.visible = true; const a = weich(3.1, 3.7, t); l.zustand({ t: T, holo: 0.8, hebel: 1, ladung: mix(0.7, 1, weich(0, 2, t)), alarm: a, riss: 0.10 * weich(2.9, 3.4, t), tempo: 28 + t * 3 + t * t * 1.1, drehung: t * (2 + t * 1.6) }); this.amPult(l, { neig: 0.08, kopf: [0, -0.12], flatter: 0.25, wind: V(0, 0.02, -0.10 - 0.1 * p) }); const b = 0.010 + 0.05 * a; this.kam(l.kam, V(mix(-1.75, -1.25, sanft(p)) + b * wackel(T * 11, 1), mix(1.95, 2.15, p) + b * wackel(T * 11, 2), mix(5.4, 4.6, sanft(p))), V(0.25, 1.85, 0), mix(46, 42, p), b * 0.4 * wackel(T * 8, 3)); return { s: l.s, k: l.kam, o: { ...LABOR, blu: 0.85, ab: 0.02 + 0.05 * a } };
  }
  alarm(t, p) {
    const l = this.raum(), T = U.uT.value; l.f.w.visible = true; l.zustand({ t: T, hebel: 1, holo: 0.6, ladung: 1, alarm: 1, riss: mix(0.12, 0.3, p), tempo: 60 + t * 5, drehung: 0.6 + t * 4, leise: 0.8 }); const z = 3.02 + 0.62 * sanft((t - 1.9) / 1.0), sch = sanft((t - 1.95) / 0.45), reiss = Math.sin(t * 14) * 0.03 * (1 - sch);
    const f = this.steht(l, 0, z, { neig: mix(0.14, -0.16, sch), hock: 0.05 * sch, flatter: 0.9, wind: V(0.05, 0.05, -0.20 - 0.35 * sch), kopf: [0.1 * sch + 0.15 * Math.sin(t * 5) * (1 - sch), mix(0.1, -0.02, sch), 0], fuesse: [{ p: V(0.13, 0.09, mix(0.02, 0.20, sch)), k: -0.1 * sch }, { p: V(-0.13, 0.09, mix(-0.03, -0.24, sch)), k: 0.25 * sch }], haende: (L) => [{ p: V(0.30, 1.08 + reiss, 0.40).lerp(V(0.10, 1.66, 0.42), sch), dir: V(-0.15, -0.1, 1).lerp(V(-0.8, 0.55, 0.1), sch), auf: V(0, -1, 0).lerp(V(0, 0.1, 1), sch), greif: 0.15, spreiz: 0.2 }, { p: L(l.hebelPunkt()).add(V(0, 0.02 + reiss, -0.085)).lerp(V(-0.34, 1.42, 0.48), sch), dir: V(0, 0, 1).lerp(V(0.1, 0.9, 0.35), sch), auf: V(0, -1, 0).lerp(V(0, -0.3, 1), sch), greif: mix(0.85, 0.05, sch), spreiz: 0.3 }] }); f.uGlas.uG.value.set('#ff5a30'); f.uGlas.uGl.value = 1.6;
    const b = 0.05; if (t >= 1.6) { l.gold.intensity = 40 + 18 * Math.sin(T * 37); l.rot.position.set(1.7, 3.0, 1.5); l.rot.intensity *= 0.5; this.kam(l.kam, V(-0.85 + b * wackel(T * 12, 1), 1.42 + b * wackel(T * 12, 2), mix(1.05, 0.95, p)), V(0.0, mix(1.50, 1.54, p), z), mix(44, 38, p), 0.05 + b * 0.5 * wackel(T * 9, 3)); return { s: l.s, k: l.kam, o: { ...LABOR, blu: 0.65, ab: 0.035, bel: 1.2 } }; }
    this.kam(l.kam, V(-0.92 + b * wackel(T * 12, 1), 1.80 + b * wackel(T * 12, 2), mix(-2.05, -1.75, p)), V(0.02 + 0.3 * b * wackel(T * 12, 6), 1.72, 1.4), mix(38, 36, p), 0.04 + b * 0.4 * wackel(T * 9, 3)); return { s: l.s, k: l.kam, o: { ...LABOR, blu: 0.6, ab: 0.035, bel: 1.15 } };
  }
  riss(t, p) {
    const l = this.raum(), T = U.uT.value; l.f.w.visible = false; const st = weich(2.75, 3.15, t); l.zustand({ t: T, holo: 0, frei: 1, ladung: 1, alarm: 1 - st, hebel: 1, riss: mix(0.2, 1, Math.pow(klemm(t / 2.9), 1.6)), drehung: 0.25 * Math.sin(t * 3) * (1 - st), sog: weich(0.8, 2.6, t), dimm: st * 0.96, leise: 0.35 }); l.gold.intensity *= 0.35; if (st > 0) l.rot.intensity *= 1 - st;
    const b = 0.018 * (1 - st) * (0.4 + p), e = sanft(p), k = V(0.05 + b * wackel(T * 14, 1), 2.02 + b * wackel(T * 14, 2), mix(1.12, 0.70, e)); this.kam(l.kam, k, V(b * wackel(T * 12, 5), 1.98, 0), 42, 0.12 * e); return { s: l.s, k: l.kam, o: { ...LABOR, dof: 0.006, fok: k.z - 0.03, aoR: 0.12, blu: mix(0.45, 0.7, p), bel: mix(1.0, 0.8, p), ab: 0.08 * (1 - st), weiss: weich(3.86, 3.98, t), zoomb: 0.10 * weich(1.6, 2.8, t) * (1 - st) } };
  }
  knall(t, p) {
    const l = this.raum(), T = U.uT.value; l.f.w.visible = true; const x = 0.20 * t + 0.10 * t * t + 0.55 * Math.pow(Math.max(0, t - 4.2), 2.2); l.zustand({ t: T, ladung: 0.0, hebel: 1, weg: true, frei: 1, dimm: 0.5 }); this.kn.visible = true; this.kn.userData.u.uF.value = x; this.kn.userData.u.uGl.value = mix(0.6, 0.12, weich(0, 1.2, t)); this.kn.rotation.set(0, 0.55 - t * 0.05, 0.05);
    l.gold.intensity = mix(40, 13, weich(0, 1.6, t)); l.gold.color.set('#ffc46a'); l.rot.intensity = 0; l.cyan.color.set('#ff9a40'); l.cyan.position.set(-1.5, 2.0, 1.6); l.cyan.intensity = mix(16, 7, weich(0, 2.5, t)); this.welle.visible = t < 3; this.welle.scale.setScalar(0.3 + t * 1.35); this.welle.material.uniforms.uHe.value = 0.9 * Math.exp(-t * 1.5); const fl = sanft(t / 4.5);
    const f = this.steht(l, mix(-1.55, -2.0, fl), mix(2.8, 3.5, fl), { neig: mix(-0.12, -0.42, fl), hock: mix(0.05, 0.14, fl), flatter: 0.8, wind: V(0.1, 0.12, -0.75), kopf: [0.15, -0.1], fuesse: [{ p: V(0.14, 0.09 + 0.10 * fl, 0.34), k: -0.35 * fl }, { p: V(-0.13, 0.09, -0.12), k: 0.1 }], haende: () => [{ p: V(0.12, 1.62, 0.36).add(V(0, 0, 0.0)), dir: V(-0.8, 0.55, 0.1), auf: V(0, 0.1, 1), greif: 0.15, spreiz: 0.25 }, { p: V(-0.52, 1.35 + 0.1 * fl, 0.12), dir: V(-0.6, 0.6, 0.4), auf: V(0, -0.3, 1), greif: 0.05, spreiz: 0.3 }] }); f.w.position.y = 0.0; f.uGlas.uG.value.set('#ffb640'); f.uGlas.uGl.value = 1.4;
    const e = sanft(p), k = V(mix(-0.95, -0.78, e), mix(1.86, 1.72, e), mix(-1.65, -2.6, e)); this.kam(l.kam, k, V(mix(0.02, 0.0, e), mix(1.90, 1.82, e), 0.9), 42, mix(-0.04, 0.03, p)); return { s: l.s, k: l.kam, o: { ...LABOR, blu: 0.6, bel: 1.1, ab: 0.03, dof: 0.006, fok: k.distanceTo(MITTE), weiss: Math.max(Math.exp(-t * 3.2), weich(5.75, 5.98, t)) } };
  }
  fontaene(t, p) {
    const w = this.draussen(1, { planet: [0.16, 0.62, -1], pr: 0.25 }), T = U.uT.value; w.f.w.visible = false; w.ort('t', TURM.x, TURM.z + 14, { r: 60, n: 60000, h: 0.7, seed: 8, fein: 0.3 }); const c = V(TURM.x, TURM.y - 1.2, TURM.z); this.ganz(w);
    for (const q of w.kuppel.children) { const d = q.userData.d, z = q.userData.z; if (d) { const v = 9 + 17 * z, e = Math.max(0, t + 0.12); q.position.set(d.x * v * e * 1.1, Math.max(d.y * v * e * 1.35 + 9 * e - 6.5 * e * e, -40), d.z * v * e * 1.1); q.rotation.set(e * (z - 0.5) * 3, e * (z - 0.3) * 1.2, e * (0.5 - z) * 2.4); } else if (q.userData.spitze) { q.position.set(3 * t, 6 + 26 * t - 7 * t * t, 2 * t); q.rotation.set(t * 2, 0, t * 1.4); } else q.visible = t < 0.05; }
    this.fo.visible = this.foS.visible = this.sockel.visible = true; const x = 0.45 + t * 0.92; this.fo.userData.u.uF.value = this.foS.userData.u.uF.value = x; w.uFenster.uFe.value = 2.6 + 0.8 * Math.sin(T * 23); w.uFenster.uFa.value.set('#ffb04a'); w.turmLicht.color.set('#ffb04a'); w.turmLicht.intensity = 2600 * (0.6 + 0.5 * Math.exp(-t * 1.5)); this.sockel.position.set(c.x, c.y + 24 + 75, c.z); this.sockel.material.uniforms.uHe.value = 0.42 + 0.5 * Math.exp(-t * 2);
    const e = sanft(p), b = 0.5 * Math.exp(-t * 0.8) + 0.05, k = c.clone().add(V(mix(-17, -21, e), 3 + mix(0, 4, e), mix(50, 60, e))); k.y = Math.max(k.y, hoehe(k.x, k.z) + 1.4); this.sockel.lookAt(k.x, this.sockel.position.y, k.z); k.add(V(b * wackel(T * 10, 1), b * wackel(T * 10, 2), 0)); this.kam(w.kam, k, c.clone().add(V(0, mix(24, 58, sanft((t - 0.6) / 4.6)), 0)), mix(50, 60, e), 0.02 * wackel(T * 2, 3)); w.lebe(T, k, V(0.6, 0, 0.3)); w.schatten(c.clone().add(V(0, 8, 10)), 36, 120);
    return { s: w.s, k: w.kam, o: { ...NACHT, blu: 0.8, ab: 0.04, weiss: Math.max(Math.exp(-t * 6), weich(5.7, 6, t) * 0.0) } };
  }
  all(gal) { const a = (this.a ||= new All()); a.licht(); a.s.environment = this.umg('all', [['#ffe0b0', 34, -15, 8, 7, 4], ['#3a70b0', 1.3, 0, -18, 0, 9], ['#ff8a40', 5, 12, 3, -10, 2.5]]); for (const m of [a.strom, a.stromS]) m.visible = !gal; a.erde.visible = !gal; a.g.visible = gal; return a; }
  strom(t, p) {
    const a = this.all(false), T = U.uT.value; for (const m of [a.strom, a.stromS]) m.userData.u.uF.value = 4 + t * 1.35; const e = sanft(p * 0.96 + 0.02); a.erde.rotation.set(0.5, 1.1 + t * 0.006, 0.2);
    const k = V(mix(64, 118, e), mix(-268, 40, e), mix(116, 210, e)), z = V(mix(2, 10, e), mix(-430, 170, sanft(p * 1.05 - 0.02)), mix(-30, -190, e)); this.kam(a.kam, k, z, mix(52, 58, e), mix(0.22, -0.06, e)); a.welten.forEach((q, i) => { q.rotation.y = T * 0.02 * (i + 1); }); return { s: a.s, k: a.kam, o: { ...WELTALL } };
  }
  galaxie(t, p) {
    const a = this.all(true), T = U.uT.value; for (const m of [a.gal, a.galS]) m.userData.u.uF.value = 10 + t; a.g.rotation.set(0.16, t * 0.012, -0.12); a.g.updateMatrixWorld(true); const e = sanft(p * 0.8 + 0.12); const k = V(mix(-70, 20, e), mix(84, 255, e), mix(215, 455, e)); this.kam(a.kam, k, V(mix(-10, 0, e), mix(4, 34, e), 0), 46, mix(-0.1, 0, e)); a.kern.quaternion.copy(a.g.quaternion).invert().multiply(a.kam.quaternion); a.welten.forEach((q, i) => { q.rotation.y = T * 0.02 * (i + 1); });
    let txt = 0; if (t < 5) { txt = weich(1.0, 1.9, t) * (1 - weich(3.9, 4.7, t)); this.zeile('Seitdem liegen sie auf allen Welten verstreut.', 700, 46, true); }
    else { const n = weich(5.1, 6.6, t); txt = 1; this.schreibe((x) => { x.globalAlpha = n; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.save(); x.translate(960, 420); const z = mix(1.05, 1.0, sanft((t - 5) / 5)); x.scale(z, z); x.font = '700 168px "Grenze Gotisch", Georgia, serif'; const gr = x.createLinearGradient(0, -120, 0, 40); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(0.45, '#ffcf62'); gr.addColorStop(0.55, '#c9812a'); gr.addColorStop(1, '#ffd98a'); x.shadowColor = 'rgba(8,4,0,.95)'; x.shadowBlur = 46; x.fillStyle = gr; x.fillText('Coinmaster Adventure', 0, 0); x.shadowBlur = 12; x.fillText('Coinmaster Adventure', 0, 0); x.restore(); x.globalAlpha = weich(6.4, 7.6, t); x.font = '400 40px "Marcellus SC", Georgia, serif'; x.letterSpacing = '6px'; x.shadowColor = 'rgba(0,0,0,1)'; x.shadowBlur = 26; x.fillStyle = '#fff3da'; for (let i = 0; i < 3; i++) x.fillText('Finde sie alle.', 960, 506); }); }
    return { s: a.s, k: a.kam, o: { ...WELTALL, txt, bel: mix(1.1, 0.72, weich(5, 6.6, t)) } };
  }
}
// Farbstimmung
const ABEND = { sat: 1.12, warm: [1.0, 0.985, 0.98], sch: [0.0, 0.012, 0.030], vig: 0.9, bel: 0.92, blu: 0.55 };
const NACHT = { sat: 1.08, sch: [0.0, 0.006, 0.016], vig: 0.9, bel: 1.25, blu: 0.6 };
const LABOR = { sat: 1.08, sch: [0.0, 0.006, 0.014], vig: 0.95, bel: 1.18, blu: 0.65, aoR: 0.45 };
const WELTALL = { sat: 1.1, sch: [0, 0.004, 0.012], vig: 0.8, bel: 1.15, blu: 0.7, ao: 0 };
