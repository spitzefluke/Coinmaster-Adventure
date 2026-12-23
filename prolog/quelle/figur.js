// Die mysteriöse Person: Kapuze, Umhang, leuchtende Gläser, Wanderstab mit Laterne.
// Alles wird pro Bild aus Formeln berechnet, damit jedes Bild wiederholbar ist. Lokal: y oben, Blick nach +z.
import * as THREE from 'three';
import { V, C, mat, mix, weich, klemm, rausch, U } from './kern.js';

export class Schlauch { // Schlauch entlang einer Kurve (Beine, Ärmel)
  constructor(material, ringe = 18, seg = 14) {
    this.n = ringe; this.s = seg; const g = this.g = new THREE.BufferGeometry(); const idx = [];
    this.p = new Float32Array(ringe * (seg + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); const uv = new Float32Array(ringe * (seg + 1) * 2);
    for (let i = 0; i < ringe; i++) for (let j = 0; j <= seg; j++) { uv[(i * (seg + 1) + j) * 2] = j / seg; uv[(i * (seg + 1) + j) * 2 + 1] = i / (ringe - 1); if (i < ringe - 1 && j < seg) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, material); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false;
  }
  setze(punkte, radius, falte = 0) {
    const k = new THREE.CatmullRomCurve3(punkte, false, 'centripetal'), p = V(), t = V(), a = V(), b = V(), auf = V(0.3, 0.2, 1).normalize(); let o = 0;
    for (let i = 0; i < this.n; i++) {
      const f = i / (this.n - 1); k.getPoint(f, p); k.getTangent(f, t); a.crossVectors(t, auf).normalize(); b.crossVectors(a, t); const r = radius(f);
      for (let j = 0; j <= this.s; j++) { const w = j / this.s * Math.PI * 2, q = r * (1 + falte * (Math.sin(w * 3 + f * 19) * 0.5 + Math.sin(f * 34 + w) * 0.6)); this.p[o++] = p.x + (a.x * Math.cos(w) + b.x * Math.sin(w)) * q; this.p[o++] = p.y + (a.y * Math.cos(w) + b.y * Math.sin(w)) * q; this.p[o++] = p.z + (a.z * Math.cos(w) + b.z * Math.sin(w)) * q; }
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
}
class Tuch { // Fläche f(u,v) → Punkt; der Saum bekommt eine goldene Borte
  constructor(material, nu, nv, farbe, saum) {
    this.nu = nu; this.nv = nv; const g = this.g = new THREE.BufferGeometry(), n = (nu + 1) * (nv + 1), idx = [], c = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    this.p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i, f = saum(i / nu, j / nv) ? 1 : 0; c[k * 3] = f; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; if (i < nu && j < nv) idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
    g.setAttribute('borte', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, material); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false;
  }
  setze(f) { let o = 0; const q = V(); for (let j = 0; j <= this.nv; j++) for (let i = 0; i <= this.nu; i++) { f(i / this.nu, j / this.nv, q); this.p[o++] = q.x; this.p[o++] = q.y; this.p[o++] = q.z; } this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); }
}
const stoff = (farbe, borte, rand, innen) => mat({ color: farbe, roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.5 }, {
  vkopf: 'attribute vec3 borte;varying float vB;varying vec2 vUu;', vert: 'vB=borte.x;vUu=uv;', kopf: 'varying float vB;varying vec2 vUu;', rand,
  farbe: `float gw=n2(vO.xy*vec2(420.,420.)+vO.z*300.);diffuseColor.rgb*=.94+.45*(gw-.5)*exp(-length(vViewPosition)*.4);diffuseColor.rgb*=.75+.5*fbm2(vUu*vec2(9.,14.));
   float bo=smoothstep(.45,.55,vB)*${borte.toFixed(1)};float mu=step(.35,abs(fract(vUu.x*46.)-.5)+abs(fract(vUu.y*0.+.5)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.17,.04),vec3(.66,.41,.11),mu),bo);${innen ? `if(${innen}gl_FrontFacing)diffuseColor.rgb*=.05;` : ''}`,
  glanz: 'roughnessFactor=mix(roughnessFactor,.42,smoothstep(.45,.55,vB));', hoehe: '.0016*n2(vO.xy*vec2(260.,300.)+vO.z*210.)*exp(-length(vViewPosition)*.55)+.004*fbm2(vUu*vec2(30.,22.))*exp(-length(vViewPosition)*.12)',
});
const quer = (g, m, p, r, s) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); if (r) x.rotation.set(...r); if (s) x.scale.set(...s); x.castShadow = true; x.receiveShadow = true; return x; };

function hand(material) { // Finger nach +z, Handfläche nach +y
  const g = new THREE.Group(); g.add(quer(new THREE.SphereGeometry(0.05, 14, 10), material, [0, 0, 0.03], null, [0.86, 0.46, 1.05]));
  const f = []; const kap = (l, r) => { const k = new THREE.CapsuleGeometry(r, l, 4, 8); k.rotateX(Math.PI / 2); k.translate(0, 0, l / 2); return k; };
  for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.position.set((i - 1.5) * 0.0215, 0, 0.072 - Math.abs(i - 1.4) * 0.006); a.add(quer(kap(0.03, 0.0112), material)); const b = new THREE.Group(); b.position.z = 0.033; b.add(quer(kap(0.036 - Math.abs(i - 1.3) * 0.005, 0.0098), material)); a.add(b); g.add(a); f.push([a, b, (i - 1.5)]); }
  const d = new THREE.Group(); d.position.set(0.04, 0.004, 0.022); d.add(quer(kap(0.034, 0.0125), material)); const d2 = new THREE.Group(); d2.position.z = 0.036; d2.add(quer(kap(0.024, 0.011), material)); d.add(d2); g.add(d);
  g.userData.greif = (k, spreiz = 0.1) => { for (const [a, b, i] of f) { a.rotation.set(-k * 1.35, i * spreiz * (1 - k * 0.7), 0); b.rotation.x = -k * 1.5; } d.rotation.set(-0.25 - k * 0.5, 0.85 - k * 0.75, 0); d2.rotation.set(-k * 0.6, -k * 0.7, 0); };
  g.userData.greif(0.3); return g;
}

export class Figur {
  constructor({ stein = null, laterne = true, gepaeck = true } = {}) {
    const w = this.w = new THREE.Group();
    const F = (f, b = 1, r = '0.02,0.02,0.025') => stein || stoff(f, b, r);
    const umh = F('#1f3a44'), mantel = F('#2a1d22'), kap = F('#234552'), leder = stein || mat({ color: '#4a2c1a', roughness: 0.62 }, { hoehe: '.003*fbm2(vO.xy*60.+vO.z*50.)', farbe: 'diffuseColor.rgb*=.65+.7*fbm2(vO.xy*30.+vO.z*20.);' }), hose = stein || mat({ color: '#2b2a30', roughness: 0.95 }, { hoehe: '.003*fbm2(vO.xy*70.)' });
    const messing = stein || mat({ color: '#b98a3c', metalness: 1, roughness: 0.34 }, { hoehe: '.0006*fbm2(vO.xy*90.)' });
    this.umhang = new Tuch(umh, 96, 44, 0, (u, v) => v > 0.93 || u < 0.022 || u > 0.978); this.mantel = new Tuch(mantel, 64, 26, 0, (u, v) => v > 0.93); this.kragen = new Tuch(kap, 80, 18, 0, (u, v) => v > 0.86);
    this.kapuze = new Tuch(stein || stoff('#234552', 1, '0.02,0.02,0.025', '!'), 48, 26, 0, (u, v) => v < 0.05);
    w.add(this.umhang.m, this.mantel.m, this.kragen.m);
    // Kopf
    const kopf = this.kopf = new THREE.Group(); w.add(kopf); kopf.add(this.kapuze.m);
    const dunkel = stein || mat({ color: '#010101', roughness: 1, envMapIntensity: 0 }, { farbe: 'diffuseColor.rgb*=.3;' });
    kopf.add(quer(new THREE.SphereGeometry(0.105, 24, 18), dunkel, [0, 0, 0.0], null, [0.92, 1.12, 1]));
    this.uGlas = { uG: { value: C('#4fe6d8') }, uGl: { value: 1 } };
    const glas = stein || mat({ color: '#04110f', roughness: 0.08, metalness: 0.2, envMapIntensity: 1.6 }, { kopf: 'uniform vec3 uG;uniform float uGl;', u: this.uGlas, licht: 'float gr=length(vO.xy)/.03;totalEmissiveRadiance+=uG*uGl*(.10+1.1*smoothstep(.95,.1,gr)+.9*smoothstep(.16,.0,abs(gr-.78)));' });
    if (!stein) for (const s of [-1, 1]) {
      const b = new THREE.Group(); b.position.set(s * 0.043, 0.018, 0.094); b.rotation.y = s * 0.24; const r = s < 0 ? 1.14 : 0.92; b.scale.setScalar(r);
      b.add(quer(new THREE.TorusGeometry(0.031, 0.0065, 10, 32), messing, [0, 0, 0.008]), quer(new THREE.CylinderGeometry(0.031, 0.034, 0.022, 28, 1, true), messing, [0, 0, -0.003], [Math.PI / 2, 0, 0]), quer(new THREE.SphereGeometry(0.03, 24, 12, 0, 6.3, 0, 1.57).rotateX(Math.PI / 2).scale(1, 1, 0.35), glas, [0, 0, 0.002])); kopf.add(b);
    }
    if (!stein) kopf.add(quer(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), messing, [0, 0.02, 0.1], [0, 0, 1.57]));
    // Schal vor dem Mund
    const schal = quer(new THREE.TorusGeometry(0.098, 0.036, 12, 40), F('#1b2430', 0), [0, -0.105, 0.005], [Math.PI / 2 - 0.16, 0, 0], [1, 1.02, 1.15]); if (!stein) kopf.add(schal);
    // Beine und Stiefel
    this.bein = [new Schlauch(hose), new Schlauch(hose)]; this.stiefel = [];
    const stf = new THREE.LatheGeometry([[0.0, -0.02], [0.062, -0.02], [0.058, 0.05], [0.062, 0.16], [0.078, 0.27], [0.084, 0.275], [0.08, 0.29], [0.06, 0.29]].map((q) => new THREE.Vector2(...q)), 20);
    const fuss = new THREE.SphereGeometry(1, 20, 14); { const p = fuss.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i); if (y < -0.35) y = -0.35; p.setY(i, y); } fuss.computeVertexNormals(); }
    const sohle = new THREE.CapsuleGeometry(0.056, 0.17, 6, 16); sohle.rotateX(Math.PI / 2); sohle.scale(1, 0.28, 1);
    for (let i = 0; i < 2; i++) { const s = new THREE.Group(); s.add(quer(stf, leder, [0, 0.0, 0]), quer(fuss, leder, [0, -0.028, 0.07], null, [0.057, 0.075, 0.14]), quer(sohle, dunkel, [0, -0.066, 0.055])); for (const y of [0.09, 0.2]) s.add(quer(new THREE.TorusGeometry(0.066, 0.009, 8, 24), leder, [0, y, 0], [1.57, 0, 0]), quer(new THREE.BoxGeometry(0.03, 0.026, 0.012), messing, [0, y, 0.071])); w.add(s); this.stiefel.push(s); this.bein[i].m && w.add(this.bein[i].m); }
    // Arme
    this.arm = [new Schlauch(mantel, 22, 16), new Schlauch(mantel, 22, 16)]; this.hand = [hand(leder), hand(leder)]; this.hand[1].scale.x = -1; for (let i = 0; i < 2; i++) w.add(this.arm[i].m, this.hand[i]);
    for (const a of this.arm) if (!stein) a.g.setAttribute('borte', new THREE.BufferAttribute(new Float32Array(a.p.length).map((_, k) => (Math.floor(k / 3 / (a.s + 1)) > a.n - 3 ? 1 : 0)), 3));
    if (!stein) schal.geometry.setAttribute('borte', new THREE.BufferAttribute(new Float32Array(schal.geometry.attributes.position.count * 3), 3));
    // Gürtel
    this.guertel = new THREE.Group(); this.guertel.add(quer(new THREE.TorusGeometry(0.178, 0.021, 10, 40), leder, null, [1.57, 0, 0], [1, 0.8, 1.3]), quer(new THREE.TorusGeometry(0.032, 0.009, 8, 24), messing, [0, 0, 0.158])); w.add(this.guertel);
    this.guertel.add(quer(new THREE.SphereGeometry(0.06, 16, 12), leder, [0.15, -0.07, 0.09], null, [0.9, 1.1, 0.6]));
    if (gepaeck) { const p = this.pack = new THREE.Group(); p.add(quer(new THREE.CapsuleGeometry(0.075, 0.36, 6, 16), F('#6b4a2c', 0), [0, 0.2, 0], [0, 0, 1.57]), quer(new THREE.SphereGeometry(0.19, 20, 14), leder, [0, -0.02, 0.01], null, [0.92, 1.05, 0.62])); for (const x of [-0.12, 0.12]) p.add(quer(new THREE.TorusGeometry(0.08, 0.012, 8, 20), leder, [x, 0.2, 0], [0, 1.57, 0]), quer(new THREE.BoxGeometry(0.035, 0.28, 0.02), leder, [x * 0.7, 0.02, -0.115])); p.add(quer(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 12), mat({ color: '#c9b083', roughness: 0.9 }), [0.17, 0.12, 0], [0.1, 0, -0.25])); p.traverse((o) => { if (o.geometry && !o.geometry.attributes.borte) o.geometry.setAttribute('borte', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count * 3), 3)); }); w.add(p); }
    if (laterne) {
      const s = this.stab = new THREE.Group(); const holz = mat({ color: '#5a3a22', roughness: 0.85 }, { hoehe: '.004*fbm2(vec2(atan(vO.x,vO.z)*3.,vO.y*9.))', farbe: 'diffuseColor.rgb*=.6+.8*fbm2(vec2(atan(vO.x,vO.z)*4.,vO.y*6.));' });
      const k = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.012, 0.6, 0), V(-0.01, 1.3, 0), V(0, 2.0, 0), V(0.0, 2.2, 0.05), V(0, 2.27, 0.18), V(0, 2.2, 0.28), V(0, 2.12, 0.26)]); s.add(quer(new THREE.TubeGeometry(k, 60, 0.019, 10), holz)); for (const y of [0.03, 1.1, 1.32, 2.0]) s.add(quer(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 14), messing, [0, y, 0]));
      const l = this.laterne = new THREE.Group(); l.position.set(0, 2.12, 0.26); l.add(quer(new THREE.TorusGeometry(0.025, 0.004, 6, 16), messing, [0, -0.02, 0]), quer(new THREE.ConeGeometry(0.075, 0.06, 6), messing, [0, -0.075, 0]), quer(new THREE.CylinderGeometry(0.07, 0.075, 0.02, 6), messing, [0, -0.245, 0]));
      for (let i = 0; i < 6; i++) l.add(quer(new THREE.CylinderGeometry(0.005, 0.005, 0.15, 6), messing, [Math.sin(i * 1.047) * 0.062, -0.172, Math.cos(i * 1.047) * 0.062]));
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), new THREE.MeshBasicMaterial({ color: C('#ff9a3a').multiplyScalar(9) })); fl.position.y = -0.17; fl.scale.y = 1.5; l.add(fl); this.licht = new THREE.PointLight('#ff9b45', 5, 9, 2); this.licht.position.y = -0.17; l.add(this.licht); s.add(l); w.add(s);
    }
    w.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  }
  // o: t, tempo (0–1), fuesse [L,R] = {p:Vector3 (Knöchel, lokal), k: Kippwinkel}, neig (Vorbeugung), hock (tiefer), dreh (Oberkörper), kopf [gier, nick],
  //    haende [L,R] = {p, dir, auf, greif}, stab {p, r}, wind Vector3 (lokal), flatter (0–1)
  pose(o) {
    const { t = 0, neig = 0.05, hock = 0, dreh = 0, kopf = [0, 0], wind = V(0, 0, -0.1), flatter = 0.3, wipp = 0, seit = 0 } = o;
    const hy = 0.95 - hock + wipp, becken = V(seit, hy, -hock * 0.25), ruecken = V(seit, hy + 0.47 * Math.cos(neig), becken.z + 0.47 * Math.sin(neig) * 1.0);
    const hals = ruecken.clone().add(V(0, 0.10 * Math.cos(neig), 0.10 * Math.sin(neig) + 0.01)); const achse = hals.clone().sub(becken).normalize(), vorn = V(Math.sin(dreh), 0, Math.cos(dreh)); vorn.addScaledVector(achse, -vorn.dot(achse)).normalize(); const re = V().crossVectors(achse, vorn).normalize();
    this.info = { hals, becken, ruecken, achse, vorn, re };
    // Beine
    const fuesse = o.fuesse || [{ p: V(0.11, 0.09, 0.02), k: 0 }, { p: V(-0.11, 0.09, -0.03), k: 0 }];
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, h = becken.clone().add(V(s * 0.095, -0.03, 0)), f = fuesse[i].p.clone(), kn = this.knick(h, f, 0.45, 0.45, V(s * 0.12, 0, 1));
      this.bein[i].setze([h, h.clone().lerp(kn, 0.5).add(V(0, 0, 0.012)), kn, kn.clone().lerp(f, 0.5).add(V(0, 0, -0.014)), f], (q) => mix(0.095, 0.052, q) + 0.012 * Math.exp(-Math.pow((q - 0.5) * 9, 2)), 0.05);
      const b = this.stiefel[i]; b.position.copy(f); const sch = kn.clone().sub(f).normalize(); b.rotation.set(0, 0, 0); b.rotation.order = 'YXZ'; b.rotation.y = (fuesse[i].dreh ?? s * 0.16); b.rotation.x = fuesse[i].k; b.children[0].rotation.x = Math.atan2(sch.z, sch.y) - fuesse[i].k; b.children[0].rotation.z = 0;
    }
    // Oberkörper-Koordinaten → Punkt
    const P = (a, rx, rz, h, q) => { const c = Math.cos(a), s = Math.sin(a); q.set(0, 0, 0).addScaledVector(re, s * rx).addScaledVector(vorn, c * rz); return q; };
    const fz = (fuesse[0].p.z + fuesse[1].p.z) / 2 - becken.z, spreiz = Math.abs(fuesse[0].p.z - fuesse[1].p.z);
    const W = (v, a, amp, q) => { // Wind: Auslenkung wächst mit v²
      const k = v * v, fl = flatter * k; q.addScaledVector(wind, k * (0.8 + 0.35 * Math.sin(t * 2.1 + a * 0.7)) * amp); q.x += fl * 0.055 * Math.sin(v * 7 - t * 7.5 + a * 2) * amp; q.z += fl * 0.065 * Math.sin(v * 6 - t * 6.3 + a * 1.4 + 1) * amp; q.y += fl * 0.035 * Math.sin(v * 8 - t * 8 + a * 3) * amp + k * wind.length() * 0.22 * amp; };
    const am = V(), bt = V();
    const saeule = (h) => (h >= hy ? am.copy(becken).lerp(hals, (h - hy) / Math.max(hals.y - hy, 0.01)) : am.copy(becken).add(bt.set(0, h - hy, fz * (hy - h) * 0.55)));
    // Mantel (unter dem Umhang)
    const saumM = 0.52 - hock * 0.55;
    this.mantel.setze((u, v, q) => { const a = (u - 0.5) * Math.PI * 2, h = mix(hals.y - 0.02, saumM, v), sch = weich(0, 0.22, v), ta = Math.exp(-Math.pow((h - hy - 0.06) * 6, 2)); let rx = mix(0.07, 0.205, sch) - 0.032 * ta, rz = mix(0.07, 0.135, sch) - 0.008 * ta; const u2 = weich(0.5, 1, v); rx += u2 * 0.07; rz += u2 * (0.08 + spreiz * 0.17); const f = 1 + u2 * 0.09 * Math.sin(a * 11 + 1) + 0.02 * Math.sin(a * 5 + v * 20); P(a, rx * f, rz * f, h, q); q.add(saeule(h)); if (u2) { const x = V(0, 0, 0); W(u2 * 0.7, a, 0.5, x); q.add(x); } });
    this.guertel.position.copy(saeule(hy + 0.06)); this.guertel.rotation.set(neig, dreh * 0.6, 0);
    // Umhang
    const saum = Math.max(0.2, 0.26 - hock * 0.15), offen = 0.34;
    this.umhang.setze((u, v, q) => {
      const s = (u - 0.5) * 2, a = Math.PI + s * (Math.PI - offen - v * 0.42), h = mix(hals.y + 0.005, saum, Math.pow(v, 0.94)), sch = weich(0, 0.17, v), un = weich(0.12, 1, v);
      const fa = un * (0.055 * Math.sin(a * 8 + 0.6 * Math.sin(v * 3)) + 0.028 * Math.sin(a * 17 + 2 + v * 2) + 0.02 * Math.sin(a * 3 + t * 0.6));
      const rx = mix(0.075, 0.262, sch) + un * 0.17 + fa, rz = mix(0.075, 0.178, sch) + un * (0.2 + spreiz * 0.12) + fa; P(a, rx, rz, h, q); q.add(saeule(Math.max(h, saum)));
      const vh = Math.max(0, Math.cos(a)); for (let i = 0; i < 2; i++) { const f = fuesse[i].p, d = Math.sin(a) * (i ? -1 : 1); if (d > 0) q.z += un * un * 0.42 * d * (f.z - becken.z) * 0.6; }
      const x = V(); W(v, a, 1 - vh * 0.35, x); q.add(x); if (o.boden != null) q.y = Math.max(q.y, o.boden + 0.015 + 0.02 * Math.sin(a * 9));
    });
    // Schulterkragen
    this.kragen.setze((u, v, q) => { const s = (u - 0.5) * 2, a = Math.PI + s * (Math.PI - 0.02 - v * 0.30), sch = Math.pow(weich(0, 0.75, v), 0.75), f = 1 + v * v * (0.05 * Math.sin(a * 7 + 1) + 0.03 * Math.sin(a * 13)); P(a, mix(0.085, 0.305, sch) * f, mix(0.09, 0.222, sch) * f, 0, q); q.add(hals).addScaledVector(achse, 0.035 - 0.31 * v * v - 0.04 * v + (Math.abs(Math.sin(a)) ** 3) * 0.02); const x = V(); W(v * 0.55, a, 0.5, x); q.add(x); });
    if (this.pack) { this.pack.position.copy(hals).addScaledVector(achse, -0.27).addScaledVector(vorn, -0.29); this.pack.rotation.set(neig + 0.05, dreh, 0); }
    // Kopf und Kapuze
    const k = this.kopf; k.position.copy(hals).addScaledVector(achse, 0.165).addScaledVector(vorn, 0.022); k.rotation.order = 'YXZ'; k.rotation.set(kopf[1] + neig * 0.4, kopf[0] + dreh, kopf[2] || 0);
    const wl = wind.clone().applyAxisAngle(V(0, 1, 0), -(kopf[0] + dreh));
    this.kapuze.setze((u, v, q) => { // v: Öffnung → Hinterkopf
      const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), ob = Math.max(0, c); // a=0 oben
      const r = Math.pow(Math.max(1 - Math.pow(v, 2.3), 0), 0.62), sp = Math.pow(ob, 5);
      const bau = 1 + 0.17 * Math.sin(Math.min(v * 1.9, 1) * Math.PI); const rx = 0.127 * r * bau, ry = (0.158 + 0.02 * sp) * r * bau;
      q.set(s * rx * (1 - 0.1 * ob), c * ry + 0.012 - 0.03 * v, 0.142 - 0.315 * v + 0.052 * ob * (1 - v) - 0.055 * Math.max(0, -c) * (1 - v));
      const e = Math.pow(v, 5); q.y -= e * 0.035; q.z -= e * 0.05; const fl = 0.007 * Math.sin(a * 6 + v * 11) * weich(0.05, 0.4, v) * (1 - e); q.x += s * fl; q.y += c * fl; q.addScaledVector(wl, 0.06 * v * v); if (c < -0.6) q.y += (-c - 0.6) * 0.03; q.x += flatter * 0.004 * Math.sin(t * 9 + v * 6) * v;
    });
    // Arme
    const hs = o.haende || [{}, {}];
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, sl = hals.clone().addScaledVector(achse, -0.085).addScaledVector(re, s * 0.185), hd = hs[i] || {}, z = hd.p || V(s * 0.3, hy - 0.06, 0.06).add(V(0, 0, (o.schwung || 0) * s));
      const el = this.knick(sl, z, 0.31, 0.29, hd.pol || V(s * 0.7, -0.7, -0.5)); const ri = z.clone().sub(el); const l = ri.length(); ri.normalize(); const hg = el.clone().addScaledVector(ri, Math.min(l, 0.3));
      const dir = (hd.dir || ri).clone().normalize(), mt = hg.clone().addScaledVector(dir, -0.02);
      this.arm[i].setze([sl.clone().addScaledVector(re, -s * 0.05), sl, sl.clone().lerp(el, 0.55), el, el.clone().lerp(mt, 0.55), mt.clone().addScaledVector(ri, 0.012)], (q) => mix(0.088, 0.055, weich(0, 0.65, q)) + 0.035 * weich(0.74, 1, q), 0.045);
      const g = this.hand[i], y = (hd.auf || V(-s, 0.15, 0)).clone(); y.addScaledVector(dir, -y.dot(dir)).normalize(); const x = V().crossVectors(y, dir); g.position.copy(hg).addScaledVector(dir, 0.012); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, dir)); g.userData.greif(hd.greif ?? 0.35, hd.spreiz ?? 0.1);
    }
    if (this.stab) { this.stab.visible = !!o.stab; if (o.stab) { this.stab.position.copy(o.stab.p); this.stab.rotation.set(...o.stab.r); this.laterne.rotation.set(-o.stab.r[0] + 0.12 * Math.sin(t * 5.4) * (0.4 + (o.tempo || 0)), 0, 0.1 * Math.sin(t * 2.7 + 1) - o.stab.r[2]); this.licht.intensity = (o.stab.hell ?? 5) * (0.85 + 0.25 * rausch(t * 9, 3)); } }
  }
  knick(a, b, l1, l2, pol) { // Zwei-Knochen-IK
    const d = b.clone().sub(a); let l = Math.min(d.length(), (l1 + l2) * 0.999); d.normalize(); const c = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), s = Math.sqrt(Math.max(0, 1 - c * c)); const p = pol.clone().addScaledVector(d, -pol.dot(d)).normalize(); return a.clone().addScaledVector(d, c * l1).addScaledVector(p, s * l1);
  }
}

// Gehen: Füße bleiben am Boden stehen, solange sie Gewicht tragen. weg(s) → {p, r (Gierwinkel)}, boden(x,z) → y
export const SCHRITT = 1.42;
const plant = (weg, s, seite, boden) => { const w = weg(s), q = w.p.clone().add(V(Math.cos(w.r) * seite, 0, -Math.sin(w.r) * seite)); q.y = boden(q.x, q.z); return q; };
export function gehen(f, weg, boden, s, o = {}) {
  const w = weg(s), st = o.steh || 0; const fw = [];
  for (let i = 0; i < 2; i++) {
    const sg = i ? -1 : 1, off = i ? 0.5 : 0, ph = s / SCHRITT + off, n = Math.floor(ph), p = ph - n, S = 0.6;
    const a = (m, x = sg * 0.085) => plant(weg, (m + S / 2 - off) * SCHRITT, x, boden); let q, k;
    if (p < S) { q = a(n); k = p < 0.12 ? -0.35 * (1 - p / 0.12) : p > 0.42 ? 0.75 * Math.pow((p - 0.42) / 0.18, 1.6) : 0; q.y += Math.max(0, k) * 0.11; }
    else { const e = (p - S) / (1 - S), u = e * e * (3 - 2 * e); q = a(n).lerp(a(n + 1), u); q.y = Math.max(q.y, boden(q.x, q.z)) + 0.13 * Math.sin(Math.PI * Math.pow(e, 0.8)) + 0.08 * (1 - e) * (1 - e); k = mix(0.75, -0.35, weich(0, 0.85, e)); }
    const ruh = plant(weg, s + sg * 0.05, sg * 0.11, boden); q.lerp(ruh, st); q.y += 0.085; fw.push({ q, k: k * (1 - st) });
  }
  const gy = Math.min(boden(w.p.x, w.p.z) + 0.03, Math.min(fw[0].q.y, fw[1].q.y) + 0.02 + 0.06); const ph = s / SCHRITT * Math.PI * 2; f.w.position.set(w.p.x, gy, w.p.z); f.w.rotation.set(0, w.r, 0); f.w.updateMatrixWorld(true);
  const lok = (q) => f.w.worldToLocal(q.clone()); const fuesse = fw.map((e) => ({ p: lok(e.q), k: e.k }));
  let stab = null, haende = o.haende || [null, null];
  if (o.stab !== false && f.stab) { // Stab in der rechten Hand (−x), setzt zusammen mit dem linken Fuß auf
    const p0 = s / SCHRITT, n = Math.floor(p0), p = p0 - n, S = 0.62, a = (m) => plant(weg, (m + S / 2 + 0.12) * SCHRITT, -0.4, boden); let q = a(n), heb = 0; if (p >= S) { const e = (p - S) / (1 - S); q = q.lerp(a(n + 1), e * e * (3 - 2 * e)); q.y = Math.max(q.y, boden(q.x, q.z)); heb = 0.09 * Math.sin(Math.PI * e); } q.y += heb; q.lerp(plant(weg, s + 0.22, -0.42, boden), st);
    const l = lok(q), griff = V(-0.33, 1.12, 0.26 + 0.05 * Math.sin(ph)), d = griff.clone().sub(l); const rx = Math.atan2(d.z, d.y), rz = -Math.atan2(d.x, Math.hypot(d.y, d.z)); stab = { p: l, r: [rx, 0, rz], hell: o.hell }; const len = d.length(); haende = [haende[0], { p: griff, dir: V(0.25, 0.15, 1), auf: V(1, 0, -0.2), greif: 0.92, pol: V(-0.8, -0.6, -0.5) }];
  }
  const g = 1 - st; f.pose({ ...o, tempo: g, fuesse, stab, haende, neig: (o.neig ?? 0.09), wipp: g * 0.022 * Math.cos(ph * 2 + 0.6) - 0.012, seit: g * 0.018 * Math.sin(ph + 0.4), dreh: (o.dreh || 0) + g * 0.07 * Math.sin(ph), schwung: g * -0.17 * Math.sin(ph + 0.5), kopf: o.kopf || [0, 0.02 * Math.sin(ph * 2)] });
  return w;
}
export const aufsetzer = (s0, s1) => { const r = []; for (let n = Math.floor(s0 / SCHRITT * 2); n <= s1 / SCHRITT * 2; n++) { const s = n / 2 * SCHRITT; if (s > s0 && s <= s1) r.push(s); } return r; };
