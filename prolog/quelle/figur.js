// Der mysteriöse Mann: tiefe Kapuze, Maske aus dunklem Stahl, leuchtende Gläser, Umhang, Wanderstab mit Laterne.
// Körper: Formeln und inverse Kinematik, dazu gefederte Nachbewegungen. Stoff: Simulation aus stoff.js.
// Lokal: y oben, Blick nach +z. pose() setzt die Haltung, schritt(dt) rechnet Stoff und Federn weiter, male() füllt die Netze.
import * as THREE from 'three';
import { V, C, mat, mix, weich, klemm, rausch } from './kern.js';
import { Bahn } from './stoff.js';

export const Netz = { aus: false }; // Vorlauf und Rechenschritte brauchen nur das Skelett
export class Schlauch { // Schlauch entlang einer Kurve (Beine, Ärmel)
  constructor(material, ringe = 18, seg = 14) {
    this.n = ringe; this.s = seg; const g = this.g = new THREE.BufferGeometry(); const idx = [];
    this.p = new Float32Array(ringe * (seg + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); const uv = new Float32Array(ringe * (seg + 1) * 2);
    for (let i = 0; i < ringe; i++) for (let j = 0; j <= seg; j++) { uv[(i * (seg + 1) + j) * 2] = j / seg; uv[(i * (seg + 1) + j) * 2 + 1] = i / (ringe - 1); if (i < ringe - 1 && j < seg) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, material); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false;
  }
  setze(punkte, radius, falte = 0) {
    if (Netz.aus) return;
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
  setze(f) { if (Netz.aus) return; let o = 0; const q = V(); for (let j = 0; j <= this.nv; j++) for (let i = 0; i <= this.nu; i++) { f(i / this.nu, j / this.nv, q); this.p[o++] = q.x; this.p[o++] = q.y; this.p[o++] = q.z; } this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); }
}

// Stoffmaterial: Webstruktur, Staub am Saum, feine Goldstickerei. muster: 0 ohne, sonst Anzahl der Rauten am Saum; rand: Kante entlang u
const stoff = (farbe, { innen = '#120d10', muster = 0, rand = 0, saum = 0.95, staub = 0.0, tausch = false, falten = 1, naht = 0 } = {}) => mat({ color: farbe, roughness: 0.94, side: THREE.DoubleSide, envMapIntensity: 0.55 }, {
  vkopf: 'varying vec2 vUu;', vert: 'vUu=uv;', kopf: `varying vec2 vUu;uniform vec3 uIn;`, u: { uIn: { value: C(innen) } },
  farbe: `float nah=exp(-length(vViewPosition)*.45);float gw=n2(vUu*vec2(900.,700.));float fl=fbm2(vUu*vec2(11.,17.)+3.);diffuseColor.rgb*=.72+.56*fl;diffuseColor.rgb*=1.+.5*(gw-.5)*nah;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.085,.06),${staub.toFixed(2)}*smoothstep(.70,1.02,vUu.y+.22*(fl-.5)));
   float gold=0.;${muster ? `{float y=(vUu.y-${saum.toFixed(3)})/${(1 - saum).toFixed(3)};gold=max(smoothstep(.07,.04,abs(y-.10)),smoothstep(.07,.04,abs(y-.86)));vec2 z=vec2(abs(fract(vUu.x*${muster.toFixed(1)})-.5)*2.,abs(y-.48)*3.1);float ra=z.x+z.y;gold=max(gold,smoothstep(.10,.05,abs(ra-.72)));gold=max(gold,smoothstep(.26,.2,ra));gold=max(gold,smoothstep(.10,.06,length(vec2((1.-z.x)*.8,z.y))));gold*=step(.0,y);}` : ''}
   ${rand ? `{float x=min(vUu.x,1.-vUu.x)/${rand.toFixed(4)};float k=max(smoothstep(.13,.08,abs(x-.25)),smoothstep(.13,.08,abs(x-.85)));gold=max(gold*step(1.,x),k*step(x,1.1));}` : ''}
   ${naht ? '{float x=abs(vUu.x-.5);float k=smoothstep(.0035,.002,abs(x-.030));gold=max(gold,k*.8);vec2 q=vec2(x*60.,vUu.y*22.);float st=min(abs(fract(q.x+q.y)-.5),abs(fract(q.x-q.y)-.5));diffuseColor.rgb*=mix(1.,.62,smoothstep(.07,.0,st)*step(.04,x));float kn=length(vec2((vUu.x-.5)*.9,(fract(vUu.y*11.)-.5)*.05));gold=max(gold,smoothstep(.0095,.0075,kn));}' : ''}
   gold*=.75+.5*gw*nah;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.255,.085),clamp(gold,0.,1.)*.92);
   if(${tausch ? '' : '!'}gl_FrontFacing)diffuseColor.rgb=uIn*(.7+.6*fl)+vec3(.20,.12,.04)*gold*.35;`,
  glanz: 'roughnessFactor=mix(roughnessFactor,.46,clamp(gold,0.,1.));', hoehe: `(.0011*n2(vUu*vec2(520.,420.))+.0014*gold)*exp(-length(vViewPosition)*.5)+${(0.0045 * falten).toFixed(5)}*fbm2(vUu*vec2(24.,20.))*exp(-length(vViewPosition)*.12)`,
});
const quer = (g, m, p, r, s) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); if (r) x.rotation.set(...r); if (s) x.scale.set(...s); x.castShadow = true; x.receiveShadow = true; return x; };
const dreher = (punkte, seg = 28) => new THREE.LatheGeometry(punkte.map((q) => new THREE.Vector2(...q)), seg);

function hand(leder, metall) { // Handschuh: Finger nach +z, Handfläche nach +y
  const g = new THREE.Group(); g.add(quer(new THREE.SphereGeometry(0.05, 18, 14), leder, [0, 0, 0.032], null, [0.80, 0.42, 1.05]));
  const f = []; const kap = (l, r) => { const k = new THREE.CapsuleGeometry(r, l, 5, 12); k.rotateX(Math.PI / 2); k.translate(0, 0, l / 2); return k; };
  for (let i = 0; i < 4; i++) {
    const a = new THREE.Group(), x = (i - 1.5) * 0.0195, lg = 1 - Math.abs(i - 1.3) * 0.09; a.position.set(x, 0, 0.074 - Math.abs(i - 1.4) * 0.005); a.add(quer(kap(0.031 * lg, 0.0100), leder));
    const b = new THREE.Group(); b.position.z = 0.034 * lg; b.add(quer(kap(0.021 * lg, 0.0092), leder)); const c = new THREE.Group(); c.position.z = 0.024 * lg; c.add(quer(kap(0.015 * lg, 0.0082), leder)); b.add(c); a.add(b); g.add(a); f.push([a, b, c, i - 1.5]);
    if (metall) g.add(quer(new THREE.SphereGeometry(0.0092, 10, 8), metall, [x, -0.013, 0.069], null, [1, 0.6, 1.1]));
  }
  const d = new THREE.Group(); d.position.set(0.034, 0.004, 0.02); d.add(quer(kap(0.034, 0.0118), leder)); const d2 = new THREE.Group(); d2.position.z = 0.036; d2.add(quer(kap(0.022, 0.0102), leder)); d.add(d2); g.add(d);
  g.userData.greif = (k, spreiz = 0.1, t = 0, s = 0) => { for (const [a, b, c, i] of f) { const e = klemm(k + 0.045 * (1 - k) * Math.sin(t * 1.3 + i * 0.9 + s) + (i + 1.5) * 0.035 * (1 - k), 0, 1); a.rotation.set(-e * 1.25, i * spreiz * (1 - k * 0.7), 0); b.rotation.x = -e * 1.45; c.rotation.x = -e * 0.95; } d.rotation.set(-0.25 - k * 0.5, 0.85 - k * 0.75, 0); d2.rotation.set(-k * 0.6, -k * 0.7, 0); };
  g.userData.greif(0.3); return g;
}

const am2 = V();
export class Figur {
  static akt = null; // zuletzt gestellte Figur, der Film rechnet ihren Stoff weiter
  constructor({ stein = null, laterne = true } = {}) {
    const w = this.w = new THREE.Group(); this.stein = stein; const F = (f, o) => stein || stoff(f, o);
    const leder = stein || mat({ color: '#3d2416', roughness: 0.58 }, { hoehe: '.0022*fbm2(vO.xy*70.+vO.z*50.)*exp(-length(vViewPosition)*.3)', farbe: 'diffuseColor.rgb*=.6+.8*fbm2(vO.xy*34.+vO.z*22.);' }), handschuh = stein || mat({ color: '#1b1b21', roughness: 0.55 }, { hoehe: '.0010*fbm2(vO.xy*140.+vO.z*110.)*exp(-length(vViewPosition)*.5)', farbe: 'diffuseColor.rgb*=.7+.6*fbm2(vO.xy*60.+vO.z*40.);' });
    const hose = stein || mat({ color: '#1c1d25', roughness: 0.95 }, { hoehe: '.003*fbm2(vO.xy*70.)*exp(-length(vViewPosition)*.3)' }), aermel = stein || mat({ color: '#1c2433', roughness: 0.93 }, { hoehe: '(.0012*n2(vO.xy*420.+vO.z*300.)+.003*fbm2(vO.xy*45.+vO.z*30.))*exp(-length(vViewPosition)*.4)', farbe: 'diffuseColor.rgb*=.65+.7*fbm2(vO.xy*26.+vO.z*20.);' });
    const messing = this.messing = stein || mat({ color: '#a97c38', metalness: 1, roughness: 0.36 }, { hoehe: '.0005*fbm2(vO.xy*110.+vO.z*70.)*exp(-length(vViewPosition)*.5)', glanz: 'roughnessFactor*=.8+.7*fbm2(vO.xy*70.+vO.z*50.);' });
    const stahl = stein || mat({ color: '#23262d', metalness: 0.85, roughness: 0.42, envMapIntensity: 1.1 }, { farbe: 'diffuseColor.rgb*=.6+.8*fbm2(vO.xy*45.+vO.z*30.);', glanz: 'roughnessFactor*=.75+.7*fbm2(vO.xy*60.+9.);' }), dunkel = stein || mat({ color: '#010101', roughness: 1, envMapIntensity: 0 }, { farbe: 'diffuseColor.rgb*=.3;' });
    // Simulierte Stoffe
    this.umhang = new Bahn({ nu: 60, nv: 38, breite: (v) => 0.55 + 2.35 * v, lang: (u) => 1.27 + 0.08 * Math.pow(Math.sin(u * Math.PI), 2), wind: 0.62, dick: 0.012 });
    this.kragen = new Bahn({ nu: 48, nv: 12, breite: (v) => 0.60 + 1.02 * Math.pow(v, 0.8), lang: (u) => 0.33 - 0.05 * Math.cos(u * Math.PI * 2), wind: 0.32, dick: 0.027, steif: 2 });
    this.rock = new Bahn({ nu: 44, nv: 16, breite: (v) => 0.86 + 0.95 * v, lang: () => 0.56, wind: 0.7, dick: 0.006 });
    this.schuerze = new Bahn({ nu: 6, nv: 16, breite: (v) => 0.17 + 0.03 * v, lang: () => 0.62, wind: 0.8, dick: 0.022, fein: 3, steif: 3 });
    this.bahnen = [this.umhang, this.kragen, this.rock, this.schuerze];
    w.add(this.umhang.netz(F('#17293a', { innen: '#2a1410', muster: 44, rand: 0.016, saum: 0.952, staub: 0.75 })), this.kragen.netz(F('#1f3f4b', { innen: '#140d10', muster: 30, rand: 0.022, saum: 0.86, staub: 0 })), this.rock.netz(F('#1b2130', { innen: '#0c0c10', muster: 0, rand: 0.012, staub: 0.5 })), this.schuerze.netz(F('#3a2018', { innen: '#140a08', muster: 5, rand: 0.09, saum: 0.86, staub: 0.35 })));
    if (!stein) { this.schals = [0.98, 0.72].map((l) => new Bahn({ nu: 4, nv: 26, breite: (v) => 0.13 + 0.03 * v, lang: () => l, wind: 1.7, dick: 0.042, fein: 3, last: 0.8 })); for (const s of this.schals) { w.add(s.netz(F('#7c3d1c', { innen: '#5e2c14', muster: 4, rand: 0.10, saum: 0.93 }))); this.bahnen.push(s); } } else this.schals = [];
    this.leib = new Tuch(F('#1a2231', { innen: '#0c0c10', muster: 0, falten: 1.3, naht: 1 }), 56, 26, 0, () => 0); this.kapuze = new Tuch(F('#1f3f4b', { innen: '#040506', tausch: true, rand: 0, muster: 0 }), 72, 40, 0, () => 0); this.tuch = new Tuch(F('#0f1c28', { innen: '#0a1014', falten: 1.6 }), 72, 18, 0, () => 0); w.add(this.leib.m, this.tuch.m);
    // Kopf: Maske und Gläser
    const kopf = this.kopf = new THREE.Group(); w.add(kopf, this.kapuze.m);
    kopf.add(quer(new THREE.SphereGeometry(0.098, 28, 20), dunkel, [0, 0.01, -0.008], null, [0.92, 1.12, 1]));
    this.uGlas = { uG: { value: C('#4fe6d8') }, uGl: { value: 1 }, uIr: { value: 0.72 } };
    if (!stein) {
      const mg = new THREE.SphereGeometry(1, 64, 48, 0, Math.PI, Math.PI * 0.40, Math.PI * 0.5), q = mg.attributes.position; // Halbmaske: Nasenrücken, Wangen, spitzes Kinn
      for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); const m = Math.exp(-x * x * 9), u = weich(0.3, -0.95, y); x *= mix(1, 0.62, u); z = z * mix(1, 0.93, u) + m * (0.11 * weich(-0.9, -0.1, y) + 0.10 * Math.exp(-Math.pow((y + 0.05) * 3.2, 2))) - 0.05 * Math.exp(-Math.pow((Math.abs(x) - 0.42) * 6, 2) - Math.pow((y + 0.28) * 4, 2)); q.setXYZ(i, x * 0.090, y * 0.128 + 0.006, z * 0.096); } mg.computeVertexNormals();
      kopf.add(quer(mg, mat({ color: '#2a2e36', metalness: 0.9, roughness: 0.40, side: THREE.DoubleSide }, { u: this.uGlas, kopf: 'uniform vec3 uG;uniform float uGl;', farbe: 'float sl=smoothstep(.0016,.0009,abs(abs(mod(vO.y+.074,.0092)-.0046)))*step(abs(vO.y+.060),.0185)*step(abs(abs(vO.x)-.021),.0125);float na=smoothstep(.0012,.0006,abs(vO.x))*step(vO.y,-.004);diffuseColor.rgb*=(.55+.9*fbm2(vO.xy*52.))*(1.-.93*sl)*(1.-.6*na);', glanz: 'roughnessFactor*=.7+.8*fbm2(vO.xy*80.+4.);', licht: 'totalEmissiveRadiance+=uG*uGl*sl*.16;' })));
      for (const [x, y] of [[0.066, -0.02], [0.054, -0.062], [0.03, -0.095]]) for (const s of [-1, 1]) kopf.add(quer(new THREE.SphereGeometry(0.0042, 10, 8), messing, [x * s, y, Math.sqrt(Math.max(0, 1 - (x / 0.088) ** 2 - ((y - 0.006) / 0.128) ** 2)) * 0.096 - 0.002]));
    }
    const glas = stein || mat({ color: '#03100e', roughness: 0.06, metalness: 0.2, envMapIntensity: 1.7 }, { kopf: 'uniform vec3 uG;uniform float uGl,uIr;', u: this.uGlas, licht: 'float gr=length(vO.xy)/.027,ga=atan(vO.y,vO.x);float bl=.5+.5*cos(ga*7.+gr*4.),inn=smoothstep(uIr+.03,uIr-.10,gr);totalEmissiveRadiance+=uG*uGl*(inn*(.22+1.25*exp(-gr*gr*5.))+.95*smoothstep(.07,.0,abs(gr-uIr))+.07*bl*(1.-inn)*step(gr,.97));' });
    this.klapp = null;
    if (!stein) for (const s of [-1, 1]) {
      const b = new THREE.Group(); b.position.set(s * 0.037, 0.024, 0.089); b.rotation.y = s * 0.26; b.scale.setScalar(s < 0 ? 1.06 : 0.90);
      b.add(quer(new THREE.TorusGeometry(0.0285, 0.0042, 12, 40), messing, [0, 0, 0.010]), quer(new THREE.CylinderGeometry(0.0285, 0.033, 0.024, 32, 1, true), stahl, [0, 0, -0.002], [Math.PI / 2, 0, 0]), quer(new THREE.TorusGeometry(0.033, 0.003, 8, 36), messing, [0, 0, -0.012]), quer(new THREE.SphereGeometry(0.0275, 28, 14, 0, 6.3, 0, 1.57).rotateX(Math.PI / 2).scale(1, 1, 0.32), glas, [0, 0, 0.003]));
      for (let i = 0; i < 6; i++) b.add(quer(new THREE.SphereGeometry(0.0022, 6, 5), messing, [Math.cos(i * 1.047 + 0.5) * 0.0315, Math.sin(i * 1.047 + 0.5) * 0.0315, 0.007])); kopf.add(b);
      if (s < 0) { const k = this.klapp = new THREE.Group(); k.position.set(0, 0.036, 0.012); k.add(quer(new THREE.CylinderGeometry(0.004, 0.004, 0.026, 10), messing, null, [0, 0, 1.57]), quer(new THREE.BoxGeometry(0.004, 0.02, 0.003), messing, [0, -0.008, 0.012]), quer(new THREE.TorusGeometry(0.022, 0.0032, 10, 32), messing, [0, -0.037, 0.013])); const l = new THREE.Mesh(new THREE.CircleGeometry(0.021, 28), new THREE.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.16, depthWrite: false })); l.position.set(0, -0.037, 0.013); k.add(l); b.add(k); }
    }
    if (!stein) kopf.add(quer(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 10), messing, [0, 0.026, 0.102], [0, 0, 1.57]), quer(new THREE.TorusGeometry(0.099, 0.007, 8, 48), leder, [0, 0.026, -0.008], [Math.PI / 2, 0, 0], [0.94, 1, 1.4]));
    // Beine und Stiefel
    this.bein = [new Schlauch(hose), new Schlauch(hose)]; this.stiefel = [];
    const stf = dreher([[0.0, -0.02], [0.056, -0.02], [0.052, 0.05], [0.055, 0.14], [0.066, 0.26], [0.072, 0.33], [0.080, 0.34], [0.077, 0.365], [0.06, 0.365]]);
    const fuss = new THREE.SphereGeometry(1, 24, 18); { const p = fuss.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i); if (y < -0.35) y = -0.35; p.setY(i, y * (1 - 0.18 * Math.max(0, p.getZ(i)))); } fuss.computeVertexNormals(); }
    const sohle = new THREE.CapsuleGeometry(0.052, 0.165, 6, 18); sohle.rotateX(Math.PI / 2); sohle.scale(1, 0.26, 1);
    for (let i = 0; i < 2; i++) { const s = new THREE.Group(), sch = new THREE.Group(); s.add(sch); sch.add(quer(stf, leder)); for (const y of [0.08, 0.17, 0.27]) sch.add(quer(new THREE.TorusGeometry(0.058 + y * 0.03, 0.0065, 8, 28), leder, [0, y, 0], [1.57, 0, 0]), quer(new THREE.BoxGeometry(0.026, 0.02, 0.008), messing, [0, y, 0.064 + y * 0.03])); s.add(quer(fuss, leder, [0, -0.028, 0.066], null, [0.051, 0.072, 0.138]), quer(sohle, dunkel, [0, -0.066, 0.052])); w.add(s); this.stiefel.push(s); w.add(this.bein[i].m); }
    // Arme, Armschienen, Hände
    this.arm = [new Schlauch(aermel, 26, 18), new Schlauch(aermel, 26, 18)]; this.hand = [hand(handschuh, messing), hand(handschuh, messing)]; this.hand[1].scale.x = -1; this.schiene = [];
    for (let i = 0; i < 2; i++) { const s = new THREE.Group(); s.add(quer(dreher([[0.036, 0.0], [0.040, 0.004], [0.043, 0.07], [0.050, 0.155], [0.053, 0.16], [0.050, 0.168]]), leder)); for (const [y, r] of [[0.004, 0.040], [0.082, 0.0445], [0.158, 0.0525]]) s.add(quer(new THREE.TorusGeometry(r, 0.0032, 8, 32), messing, [0, y, 0], [1.57, 0, 0])); if (!stein && !i) { s.add(quer(new THREE.CylinderGeometry(0.021, 0.024, 0.014, 24), messing, [0, 0.118, -0.050], [1.57, 0, 0]), quer(new THREE.SphereGeometry(0.0165, 18, 10), glas, [0, 0.118, -0.054], null, [1, 1, 0.5])); } w.add(s); this.schiene.push(s); w.add(this.arm[i].m, this.hand[i]); }
    // Gürtel, Brustriemen mit Phiolen, Tasche, Spange
    this.guertel = new THREE.Group(); { const p = dreher([[0.146, -0.022], [0.150, -0.022], [0.152, 0.0], [0.150, 0.022], [0.146, 0.022]], 48); this.guertel.add(quer(p, leder, null, null, [1.08, 1, 0.84]), quer(new THREE.TorusGeometry(0.026, 0.0062, 10, 30), messing, [0, 0, 0.133]), quer(new THREE.BoxGeometry(0.008, 0.052, 0.006), messing, [0, 0, 0.134])); } w.add(this.guertel);
    this.riemen = new Schlauch(leder, 40, 8); w.add(this.riemen.m); this.phiolen = [];
    if (!stein) for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.add(quer(new THREE.CapsuleGeometry(0.0095, 0.03, 6, 14), mat({ color: '#06201d', roughness: 0.08, envMapIntensity: 1.5 }, { licht: `totalEmissiveRadiance+=vec3(${['.10,.75,.66', '.80,.42,.08', '.35,.25,.9'][i]})*.5*smoothstep(.012,-.012,vO.y);` })), quer(new THREE.CylinderGeometry(0.0085, 0.0085, 0.010, 12), messing, [0, 0.027, 0]), quer(new THREE.TorusGeometry(0.0105, 0.003, 6, 16), leder, [0, 0.0, 0], [1.57, 0, 0])); w.add(g); this.phiolen.push(g); }
    this.tasche = new THREE.Group(); if (!stein) { const k = new THREE.SphereGeometry(1, 26, 18), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.45); p.setXYZ(i, e(x), e(y), e(z)); } k.computeVertexNormals(); this.tasche.add(quer(k, leder, [0, -0.085, 0], null, [0.034, 0.072, 0.075]), quer(k, leder, [0.006, -0.045, 0], null, [0.036, 0.036, 0.080]), quer(new THREE.BoxGeometry(0.008, 0.026, 0.022), messing, [0.042, -0.082, 0])); } w.add(this.tasche);
    this.spange = new THREE.Group(); this.spange.add(quer(new THREE.CylinderGeometry(0.024, 0.027, 0.010, 30), messing, null, [1.57, 0, 0]), quer(new THREE.TorusGeometry(0.0235, 0.0035, 8, 30), messing, [0, 0, 0.005])); if (!stein) this.spange.add(quer(new THREE.SphereGeometry(0.014, 18, 12), glas, [0, 0, 0.003], null, [1, 1, 0.5])); w.add(this.spange);
    if (laterne) {
      const s = this.stab = new THREE.Group(); const holz = mat({ color: '#4a2f1d', roughness: 0.82 }, { hoehe: '.0045*fbm2(vec2(atan(vO.x,vO.z)*3.,vO.y*9.))*exp(-length(vViewPosition)*.25)', farbe: 'diffuseColor.rgb*=.55+.9*fbm2(vec2(atan(vO.x,vO.z)*4.,vO.y*6.));' });
      const k = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.014, 0.5, 0.004), V(-0.012, 1.0, -0.006), V(0.006, 1.5, 0), V(0, 1.95, -0.01), V(0, 2.14, 0.03), V(0, 2.23, 0.14), V(0, 2.18, 0.25), V(0, 2.07, 0.25), V(0, 2.04, 0.19)]); s.add(quer(new THREE.TubeGeometry(k, 90, 0.0165, 12), holz));
      for (const y of [0.02, 0.06]) s.add(quer(new THREE.CylinderGeometry(0.021, 0.019, 0.025, 16), messing, [0, y, 0])); for (let i = 0; i < 9; i++) s.add(quer(new THREE.TorusGeometry(0.0185, 0.0042, 6, 18), leder, [-0.008, 1.0 + i * 0.022, -0.004], [1.57, 0.12, 0])); s.add(quer(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 16), messing, [0, 1.88, -0.008]), quer(new THREE.TorusGeometry(0.014, 0.003, 6, 16), messing, [0, 2.165, 0.255]));
      const l = this.laterne = new THREE.Group(); l.position.set(0, 2.155, 0.255); for (let i = 0; i < 3; i++) l.add(quer(new THREE.TorusGeometry(0.010, 0.0024, 6, 14), messing, [0, -0.012 - i * 0.015, 0], [0, i * 1.57, 0], [0.8, 1.25, 1]));
      l.add(quer(dreher([[0.0, -0.058], [0.012, -0.060], [0.020, -0.075], [0.058, -0.098], [0.066, -0.104], [0.056, -0.108]], 6), messing), quer(dreher([[0.054, -0.236], [0.064, -0.240], [0.066, -0.252], [0.03, -0.262], [0.0, -0.274]], 6), messing));
      for (let i = 0; i < 6; i++) l.add(quer(new THREE.CylinderGeometry(0.0032, 0.0032, 0.135, 6), messing, [Math.sin(i * 1.047 + 0.52) * 0.056, -0.172, Math.cos(i * 1.047 + 0.52) * 0.056]));
      const fl = this.flamme = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 14), new THREE.MeshBasicMaterial({ color: C('#ff9a3a').multiplyScalar(9) })); fl.position.y = -0.19; l.add(fl); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.050, 0.13, 6, 1, true), new THREE.MeshBasicMaterial({ color: C('#ff9a40').multiplyScalar(0.55), transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); gl.position.y = -0.172; l.add(gl);
      this.licht = new THREE.PointLight('#ff9b45', 5, 9, 2); this.licht.position.y = -0.17; l.add(this.licht); s.add(l); w.add(s);
    }
    w.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); this.neu();
  }
  neu() { this.fe = {}; this.dt = 0; this.frisch = true; this.kapsel = null; this.pendel = null; }
  feder(name, ziel, hz, d) { // gefederter Wert: folgt dem Ziel mit Nachschwingen
    let e = this.fe[name]; if (!e || !this.dt) return (this.fe[name] = { x: ziel, v: 0, z: ziel }).x; const w = 6.2832 * hz, n = 4, h = this.dt / n; for (let i = 0; i < n; i++) { const z = e.z + (ziel - e.z) * (i + 1) / n; e.v += (w * w * (z - e.x) - 2 * d * w * e.v) * h; e.x += e.v * h; } e.z = ziel; return e.x;
  }
  // o: t, tempo (0–1), fuesse [L,R] = {p: Knöchel, k: Kippwinkel}, neig (Vorbeugung), hock (tiefer), dreh (Brustkorb), huefte [gier, kipp], lehn (seitlich), kopf [gier, nick, roll],
  //    blick (Punkt, dem Kopf und Schultern folgen), folgt (0–1), haende [L,R] = {p, dir, auf, greif}, stab {p, r}, wind (lokal), boe (Unruhe), klapp (Lupe 0–1), iris, boden (lokal) oder grund(x,z) (Welt)
  pose(o) {
    const { t = 0, hock = 0, wind = V(0, 0, -0.1), flatter = 0.3, wipp = 0, seit = 0, huefte = [0, 0], tempo = 0 } = o; const F = (n, z, hz = 2.6, d = 0.6) => this.feder(n, z, hz, d); Figur.akt = this; this.o = o; this.wind = wind; this.flatter = flatter;
    const atem = Math.sin(t * (o.puls || 1.75)) * (o.atem ?? 1), neig = F('neig', o.neig ?? 0.05) + 0.006 * atem, lehn = F('lehn', o.lehn || 0), hy = 0.95 - hock + wipp;
    let gier = o.kopf?.[0] || 0, nick = o.kopf?.[1] || 0; const roll = o.kopf?.[2] || 0; let dreh = o.dreh || 0;
    if (o.blick) { const f = o.folgt ?? 1, a = V(seit, hy + 0.70, 0.05 + 0.6 * Math.sin(neig)), d = o.blick.clone().sub(a); const g = klemm(Math.atan2(d.x, d.z), -1.5, 1.5), n = klemm(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.7, 0.85); dreh += g * 0.25 * f; gier = mix(gier, g * 0.75, f) + (o.kopf?.[0] || 0) * f; nick = mix(nick, n - neig * 0.4, f) + (o.kopf?.[1] || 0) * f; }
    dreh = F('dreh', dreh, 2.4, 0.7); gier = F('gier', gier, 2.2, 0.72); nick = F('nick', nick, 2.4, 0.68);
    const becken = V(seit, hy, -hock * 0.25), achse = V(Math.sin(lehn), Math.cos(neig) * Math.cos(lehn), Math.sin(neig)).normalize(), hals = becken.clone().addScaledVector(achse, 0.578 + 0.003 * atem).add(V(0, 0, 0.008)), vorn = V(Math.sin(dreh), 0, Math.cos(dreh)); vorn.addScaledVector(achse, -vorn.dot(achse)).normalize(); const re = V().crossVectors(achse, vorn).normalize(); const K = this.kn = { hals, becken, achse, vorn, re };
    // Beine: Hüfte dreht und kippt mit dem Schritt
    const fuesse = o.fuesse || [{ p: V(0.115, 0.09, 0.035), k: 0 }, { p: V(-0.10, 0.09, -0.045), k: 0 }]; K.bein = [];
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, h = becken.clone().add(V(s * 0.088 * Math.cos(huefte[0]), -0.03 + s * huefte[1], -s * 0.088 * Math.sin(huefte[0]))), f = fuesse[i].p.clone(), kn = this.knick(h, f, 0.445, 0.445, V(s * (0.14 + hock * 0.5), 0, 1));
      this.bein[i].setze([h, h.clone().lerp(kn, 0.5).add(V(0, 0, 0.014)), kn, kn.clone().lerp(f, 0.5).add(V(0, 0, -0.016)), f], (q) => mix(0.084, 0.044, q) + 0.010 * Math.exp(-Math.pow((q - 0.5) * 9, 2)), 0.05); K.bein.push([h, kn, f]);
      const b = this.stiefel[i], sch = kn.clone().sub(f).normalize(); b.position.copy(f); b.rotation.order = 'YXZ'; const dy = fuesse[i].dreh ?? s * 0.15; b.rotation.set(fuesse[i].k, dy, 0); const l = sch.applyAxisAngle(V(0, 1, 0), -dy); b.children[0].rotation.set(Math.atan2(l.z, l.y) - fuesse[i].k, 0, -Math.asin(klemm(l.x, -1, 1)) * 0.9);
    }
    const P = (a, rx, rz, q) => q.set(0, 0, 0).addScaledVector(re, Math.sin(a) * rx).addScaledVector(vorn, Math.cos(a) * rz);
    const am = (k) => becken.clone().lerp(hals, k); // Punkt auf der Wirbelsäule
    // Oberkörper: Wams mit Zugfalten
    const br = 1 + 0.012 * atem; this.leib.setze((u, v, q) => { const a = (u - 0.5) * Math.PI * 2, k = 1 - v * 1.06; const rx = v < 0.16 ? mix(0.058, 0.150, weich(0, 0.16, v)) : mix(0.150, 0.140, weich(0.16, 0.75, v)) + 0.014 * weich(0.75, 1, v), rz = (v < 0.16 ? mix(0.058, 0.104, weich(0, 0.16, v)) : mix(0.104, 0.112, weich(0.16, 0.95, v)) + 0.012 * Math.exp(-Math.pow((v - 0.3) * 5, 2))) * br; const f = 1 + 0.014 * Math.sin(a * 9 + v * 14 + dreh * 6) * weich(0.2, 0.9, v) + 0.012 * Math.sin(v * 38 + a * 3) * weich(0.5, 0.95, v); P(a, rx * f, rz * f, q); q.add(am(k)); });
    const g0 = am(0.05); this.guertel.position.copy(g0); this.guertel.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(re, achse, vorn));
    const rk = []; for (let i = 0; i <= 10; i++) { const u = i / 10, a = mix(-0.75, 1.15, u), k = mix(0.93, 0.07, u); rk.push(P(a, 0.158, 0.128 + 0.006 * Math.sin(u * 3.1), V()).add(am(k))); } this.riemen.setze(rk, () => 0.0115); this.phiolen.forEach((g, i) => { const j = 3 + i * 1.6, a = Math.floor(j), q = rk[a].clone().lerp(rk[a + 1], j - a), n = q.clone().sub(am(0.93 - 0.086 * j)).normalize(); g.position.copy(q).addScaledVector(n, 0.014); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(achse, n).normalize(), achse, n)); });
    const ts = F('tasche', huefte[0] * 1.4 + (wipp || 0) * 3, 1.5, 0.25); this.tasche.position.copy(g0).addScaledVector(re, 0.175).addScaledVector(vorn, 0.0); this.tasche.quaternion.copy(this.guertel.quaternion); this.tasche.rotateX(ts); this.tasche.rotateZ(0.10 + Math.abs(ts) * 0.3);
    // Arme: Schultern gehen mit der Hand mit
    const hs = o.haende || [{}, {}]; K.arm = [];
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, hd = hs[i] || {}, sw = i ? 0 : (o.schwung || 0), z = hd.p ? hd.p.clone() : V(s * 0.235, hy - 0.10 + Math.max(0, sw) * 0.35, 0.05 + sw), sl = hals.clone().addScaledVector(achse, -0.088 + 0.004 * atem).addScaledVector(re, s * 0.162); const zu = z.clone().sub(sl); sl.addScaledVector(vorn, klemm(zu.dot(vorn) * 0.11, -0.03, 0.055)).addScaledVector(achse, klemm((zu.dot(achse) + 0.35) * 0.10, 0, 0.06)).addScaledVector(re, klemm(zu.dot(re) * 0.05, -0.02, 0.02));
      const el = this.knick(sl, z, 0.295, 0.275, hd.pol || V(s * 0.45, -0.75, -0.75)), ri = z.clone().sub(el), l = ri.length(); ri.normalize(); const hg = el.clone().addScaledVector(ri, Math.min(l, 0.275)), dir = (hd.dir || ri.clone().add(V(-s * 0.1, 0, 0.12))).clone().normalize();
      this.arm[i].setze([sl.clone().addScaledVector(re, -s * 0.06).addScaledVector(achse, 0.015), sl, sl.clone().lerp(el, 0.5), el, el.clone().lerp(hg, 0.5), hg], (q) => mix(0.069, 0.043, weich(0.05, 0.75, q)) + 0.007 * Math.exp(-Math.pow((q - 0.55) * 9, 2)), 0.07);
      const c = this.schiene[i], ya = ri.clone().negate(), xa = V().crossVectors(ya, V(0, 0.2, 1).addScaledVector(vorn, 0.3)).normalize(); c.position.copy(hg).addScaledVector(ri, -0.004); c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa, ya, V().crossVectors(xa, ya)));
      const g = this.hand[i], y = (hd.auf || V(-s, 0.15, 0)).clone(); y.addScaledVector(dir, -y.dot(dir)).normalize(); const x = V().crossVectors(y, dir); g.position.copy(hg).addScaledVector(dir, 0.010); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, dir)); g.userData.greif(hd.greif ?? 0.32, hd.spreiz ?? 0.1, t, i * 2); K.arm.push([sl, el, hg, hg.clone().addScaledVector(dir, 0.10)]);
    }
    // Kopf
    const k = this.kopf; k.position.copy(hals).addScaledVector(achse, 0.155).add(V(0, 0, 0.030)); k.rotation.order = 'YXZ'; k.rotation.set(nick + neig * 0.45, gier + dreh, roll - lehn * 0.4); k.updateMatrix(); if (this.klapp) this.klapp.visible = o.klapp != null; if (this.klapp) this.klapp.rotation.x = -2.35 * (1 - (o.klapp || 0)); this.uGlas.uIr.value = F('iris', o.iris ?? 0.72, 3.2, 0.5);
    const nachG = klemm((gier + dreh) - F('kgier', gier + dreh, 1.7, 0.55), -0.4, 0.4), nachN = klemm(nick - F('knick', nick, 1.7, 0.5), -0.4, 0.4), wl = V(wind.x, wind.y, wind.z);
    // Kapuze: Bogen über dem Kopf, hinten geschlossen, unten auf die Schultern fallend
    const M = k.matrix, unten = hals.clone().addScaledVector(achse, 0.012); this.kapuze.setze((u, v, q) => {
      const a = (u - 0.5) * 2, A = Math.abs(a), R = Math.pow(Math.max(0, 1 - Math.pow(v, 2.1)), 0.55), ob = klemm(1 - A / 0.62), w = Math.min(A / 0.62, 1) * Math.PI / 2, tr = weich(0.60, 1, A); const W = 0.122 + 0.016 * Math.sin(Math.min(v * 1.7, 1) * Math.PI), H = 0.134 + 0.046 * Math.sin(Math.min(v * 1.45 + 0.02, 1) * Math.PI);
      const sp = Math.pow(ob, 2.2) * Math.pow(1 - v, 3), fa = 0.0055 * Math.sin(v * 17 + A * 5) * weich(0.12, 0.5, v) * R + 0.004 * Math.sin(v * 31 - A * 9) * weich(0.3, 0.9, A) * R;
      let x = Math.sign(a) * (Math.sin(w) * W * (0.94 + 0.06 * Math.cos(w * 4)) + fa) * R, y = 0.020 + (Math.cos(w) * H + fa) * R - 0.026 * sp, z = 0.166 - 0.331 * Math.pow(v, 0.9) + 0.034 * sp - 0.040 * Math.pow(1 - ob, 1.5) * (1 - v) * (1 - tr);
      const tip = Math.exp(-Math.pow((v - 0.86) * 5, 2)) * weich(0.3, 1, ob); z -= 0.040 * tip; y -= 0.030 * tip; // Zipfel hinten
      const kn = Math.pow(v, 1.4) * (0.4 + 0.6 * ob); x += -nachG * 0.10 * kn + (wl.x * 0.10 + 0.010 * flatter * Math.sin(t * 7.1 + v * 5)) * kn; y += nachN * 0.06 * kn + 0.006 * flatter * Math.sin(t * 8.3 + v * 6 + a) * kn; z += wl.z * 0.05 * kn;
      q.set(x, y, z).applyMatrix4(M); if (tr > 0) { const an = Math.sign(a) * mix(0.42, Math.PI, Math.pow(v, 0.85)), z2 = P(an, 0.128 + 0.006 * Math.sin(an * 9), 0.112 + 0.006 * Math.sin(an * 7), am2).add(unten); z2.y -= 0.0; q.lerp(z2, tr * tr * (3 - 2 * tr)); }
    });
    // Halstuch
    this.tuch.setze((u, v, q) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, r = 0.030 + 0.008 * Math.sin(b * 3 + a * 1.0) + 0.004 * Math.sin(a * 5 + b), vo = Math.max(0, Math.cos(a)); P(a, 0.092 + Math.cos(b) * r, 0.090 + Math.cos(b) * r + 0.012 * vo, q); q.add(hals).addScaledVector(achse, 0.052 + Math.sin(b) * r * 1.5 - 0.030 * vo); });
    this.spange.position.copy(hals).addScaledVector(achse, -0.045).addScaledVector(vorn, 0.128); this.spange.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(re, achse, vorn)); this.spange.rotateX(-0.35);
    if (this.stab) { this.stab.visible = !!o.stab; if (o.stab) { this.stab.position.copy(o.stab.p); this.stab.rotation.set(...o.stab.r); const f = 0.85 + 0.25 * rausch(t * 9, 3); this.licht.intensity = (o.stab.hell ?? 5) * f; this.flamme.scale.set(0.9 + 0.1 * f, 1.35 + 0.5 * f, 0.9 + 0.1 * f); } }
  }
  // Nahtlinien und Körperkapseln in Weltkoordinaten
  naht() {
    const { hals, becken, achse, vorn, re, bein, arm } = this.kn, m = this.w.matrixWorld, q = V(), S = (b, f) => { for (let i = 0; i <= b.nu; i++) { f(i / b.nu, q); q.applyMatrix4(m); b.anker[i * 3] = q.x; b.anker[i * 3 + 1] = q.y; b.anker[i * 3 + 2] = q.z; } }; const E = (a, rx, rz, mitte, h, z) => z.copy(mitte).addScaledVector(achse, h).addScaledVector(re, Math.sin(a) * rx).addScaledVector(vorn, Math.cos(a) * rz), gu = becken.clone().lerp(hals, 0.05);
    S(this.umhang, (u, z) => E(Math.PI + (u - 0.5) * 2 * (Math.PI - 0.30), 0.098, 0.090, hals, 0.004, z)); S(this.kragen, (u, z) => E(Math.PI + (u - 0.5) * 2 * (Math.PI - 0.10), 0.108, 0.104, hals, 0.022, z)); S(this.rock, (u, z) => E(Math.PI + (u - 0.5) * 2 * (Math.PI - 0.05), 0.160, 0.128, gu, -0.004, z)); S(this.schuerze, (u, z) => E((u - 0.5) * 1.15, 0.166, 0.138, gu, -0.012, z));
    this.schals.forEach((b, i) => S(b, (u, z) => E(Math.PI - 0.55 + i * 0.42 + (u - 0.5) * 0.7, 0.128, 0.126, hals, 0.058 - i * 0.012 + (u - 0.5) * 0.03, z)));
    const c = [], K = (a, b, r) => { const x = a.clone().applyMatrix4(m), y = b.clone().applyMatrix4(m); c.push([x.x, x.y, x.z, y.x, y.y, y.z, r]); }, X = (p, x, y, z) => p.clone().addScaledVector(re, x).addScaledVector(achse, y).addScaledVector(vorn, z);
    for (const s of [-1, 1]) K(X(becken, s * 0.062, -0.02, 0), X(hals, s * 0.055, -0.13, 0), 0.108); K(X(hals, -0.15, -0.085, 0), X(hals, 0.15, -0.085, 0), 0.066); K(X(hals, 0, -0.06, 0), X(hals, 0, 0.12, 0.02), 0.070); K(this.kopf.position.clone().add(V(0, -0.02, -0.03)), this.kopf.position.clone().add(V(0, 0.05, -0.05)), 0.125); if (!this.stein) K(X(gu, 0.185, -0.04, 0), X(gu, 0.195, -0.12, 0), 0.062);
    for (const [h, k, f] of bein) { K(h, k, 0.090); K(k, f, 0.074); K(f.clone().add(V(0, -0.03, -0.02)), f.clone().add(V(0, -0.045, 0.14)), 0.052); } for (const [s, e, h, f] of arm) { K(s, e, 0.066); K(e, h, 0.057); K(h, f, 0.040); }
    return c;
  }
  schritt(dt) {
    this.w.updateMatrixWorld(true); const c = this.naht(), alt = this.kapsel, kap = c.map((k, i) => { const v = alt ? alt[i] : k; return [v[0], v[1], v[2], v[3], v[4], v[5], k[0], k[1], k[2], k[3], k[4], k[5], k[6]]; }); this.kapsel = c; const o = this.o, m = this.w.matrixWorld, t = o.t || 0;
    const ty = this.w.position.y, grund = o.grund || (o.boden != null ? () => ty + o.boden : null); for (const b of this.bahnen) b.tief = ty;
    const wi = this.wind.clone().transformDirection(m).multiplyScalar(this.wind.length() * 7);
    if (this.frisch) { // Ausgangslage: Kegel um den Körper, den Rest erledigt der Vorlauf
      const { hals, becken } = this.kn, q = V(), L = (b, f) => b.start((u, v, z) => { f(u, v, q); q.applyMatrix4(m); if (v === 0) { const i = Math.round(u * b.nu) * 3; q.set(b.anker[i], b.anker[i + 1], b.anker[i + 2]); } z[0] = q.x; z[1] = q.y; z[2] = q.z; });
      const kegel = (mitte, r0, r1, l, offen0, offen1, rz) => (u, v, z) => { const a = Math.PI + (u - 0.5) * 2 * (Math.PI - mix(offen0, offen1, v)), r = mix(r0, r1, weich(0, 0.28, v)) * (1 + 0.12 * v * Math.sin(a * 9)); z.copy(mitte).add(V(Math.sin(a) * r, -Math.pow(v, 1.25) * l + 0.02 * v, Math.cos(a) * r * rz)); };
      L(this.umhang, kegel(hals, 0.10, 0.42, 1.15 - (o.hock || 0) * 0.8, 0.30, o.offen ?? 1.15, 0.8)); L(this.kragen, kegel(hals, 0.11, 0.36, 0.22, 0.10, 0.35, 0.85)); L(this.rock, kegel(becken, 0.16, 0.30, 0.50 - (o.hock || 0) * 0.5, 0.05, 0.12, 1.1)); L(this.schuerze, (u, v, z) => z.copy(becken).add(V((u - 0.5) * 0.18, -v * (0.55 - (o.hock || 0)), 0.16 + v * 0.22 + (o.hock || 0) * 0.4))); this.schals.forEach((b, i) => L(b, (u, v, z) => z.copy(hals).add(V(0.05 - i * 0.05 + (u - 0.5) * 0.1, 0.03 - v * 0.6 * b.lv(0) * b.nv, -0.13 - v * 0.75 * b.lv(0) * b.nv - Math.min(1, v * 6) * 0.10)))); for (const b of this.bahnen) b.nah.fill(-1e9); this.frisch = false; this.pendel = null;
    }
    const ohne = kap.slice(0, -6); for (const b of this.bahnen) b.schritt(dt, 3, o.armFrei && b === this.umhang ? ohne : kap, wi, this.flatter, t, grund);
    // Laterne pendelt am Haken
    if (this.stab && o.stab) { this.stab.updateMatrixWorld(true); const h = this.laterne.getWorldPosition(V()), P = this.pendel; if (!P) this.pendel = { p: h.clone().add(V(0, -0.2, 0)), v: V(), h }; else { const n = 6, d = dt / n; for (let i = 1; i <= n; i++) { const a = P.h.clone().lerp(h, i / n); P.v.addScaledVector(V(wi.x * 0.35, -9.81, wi.z * 0.35), d).multiplyScalar(1 - 0.9 * d); const q = P.p.clone().addScaledVector(P.v, d), r = q.clone().sub(a).normalize().multiplyScalar(0.2).add(a); P.v.copy(r).sub(P.p).divideScalar(d); P.p.copy(r); } P.h = h; }
      const r = this.pendel.p.clone().sub(h).normalize().transformDirection(this.stab.matrixWorld.clone().invert()); this.laterne.quaternion.setFromUnitVectors(V(0, -1, 0), r); }
    this.dt = dt;
  }
  male() { const inv = this.w.matrixWorld.clone().invert(); for (const b of this.bahnen) b.male(inv); }
  knick(a, b, l1, l2, pol) { // Zwei-Knochen-IK
    const d = b.clone().sub(a); let l = Math.min(d.length(), (l1 + l2) * 0.999); d.normalize(); const c = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), s = Math.sqrt(Math.max(0, 1 - c * c)); const p = pol.clone().addScaledVector(d, -pol.dot(d)).normalize(); return a.clone().addScaledVector(d, c * l1).addScaledVector(p, s * l1);
  }
}

// Gehen: Füße bleiben am Boden stehen, solange sie Gewicht tragen. weg(s) → {p, r (Gierwinkel)}, boden(x,z) → y
export const SCHRITT = 1.46;
const plant = (weg, s, seite, boden) => { const w = weg(s), q = w.p.clone().add(V(Math.cos(w.r) * seite, 0, -Math.sin(w.r) * seite)); q.y = boden(q.x, q.z); return q; };
export function gehen(f, weg, boden, s, o = {}) {
  const w = weg(s), st = o.steh || 0; const fw = [];
  for (let i = 0; i < 2; i++) {
    const sg = i ? -1 : 1, off = i ? 0.5 : 0, ph = s / SCHRITT + off, n = Math.floor(ph), p = ph - n, S = 0.6;
    const a = (m, x = sg * 0.085) => plant(weg, (m + S / 2 - off) * SCHRITT, x, boden); let q, k;
    if (p < S) { q = a(n); k = p < 0.12 ? -0.35 * (1 - p / 0.12) : p > 0.42 ? 0.75 * Math.pow((p - 0.42) / 0.18, 1.6) : 0; q.y += Math.max(0, k) * 0.11; }
    else { const e = (p - S) / (1 - S), u = e * e * (3 - 2 * e); q = a(n).lerp(a(n + 1), u); q.y = Math.max(q.y, boden(q.x, q.z)) + 0.055 * Math.sin(Math.PI * Math.pow(e, 0.8)) + 0.083 * (1 - e) * (1 - e); k = mix(0.75, -0.35, weich(0, 0.85, e)); }
    const ruh = plant(weg, s + sg * 0.05, sg * 0.11, boden); q.lerp(ruh, st); q.y += 0.085; fw.push({ q, k: k * (1 - st) });
  }
  const gy = Math.min(boden(w.p.x, w.p.z) + 0.03, Math.min(fw[0].q.y, fw[1].q.y) + 0.08); const ph = s / SCHRITT * Math.PI * 2; f.w.position.set(w.p.x, gy, w.p.z); f.w.rotation.set(0, w.r, 0); f.w.updateMatrixWorld(true);
  const lok = (q) => f.w.worldToLocal(q.clone()); const fuesse = fw.map((e) => ({ p: lok(e.q), k: e.k }));
  let stab = null, haende = o.haende || [null, null]; const g = 1 - st;
  if (o.stab !== false && f.stab) { // Stab in der rechten Hand (−x): setzt mit dem linken Fuß auf, der Körper zieht daran vorbei
    const p0 = s / SCHRITT + 0.04, n = Math.floor(p0), p = p0 - n, S = 0.52, a = (m) => plant(weg, (m - 0.04 + 0.33) * SCHRITT, -0.36, boden); let q = a(n), heb = 0; if (p >= S) { const e = (p - S) / (1 - S), u = weich(0, 1, e); q = q.lerp(a(n + 1), u); q.y = Math.max(q.y, boden(q.x, q.z)); heb = 0.12 * Math.sin(Math.PI * Math.pow(e, 0.85)); } q.y += heb; q.lerp(plant(weg, s + 0.26, -0.37, boden), st);
    const l = lok(q), griff = V(-0.31, 1.13 + heb * 0.8, klemm(0.30 + 0.34 * l.z, 0.12, 0.47)), d = griff.clone().sub(l); stab = { p: l, r: [Math.atan2(d.z, d.y), 0, -Math.atan2(d.x, Math.hypot(d.y, d.z))], hell: o.hell }; haende = [haende[0], { p: griff, dir: V(0.25, 0.15, 1), auf: V(1, 0, -0.2), greif: 0.92, pol: V(-0.55, -0.7, -0.6) }];
  }
  // Schwerpunkt: tief beim Aufsetzen, hoch über dem Standbein; Becken und Brustkorb drehen gegeneinander
  const va = 1 + 0.12 * (rausch(s * 0.4, 7) - 0.5), st1 = Math.sin(ph - 0.31);
  f.pose({ ...o, grund: boden, tempo: g, fuesse, stab, haende, neig: (o.neig ?? 0.075) + g * 0.018 * Math.cos(ph * 2 - 0.2), wipp: -g * 0.023 * va * Math.cos(ph * 2 - 0.63) - 0.016, seit: g * 0.021 * st1, lehn: g * 0.022 * st1, huefte: [-g * 0.13 * Math.cos(ph), g * 0.013 * st1], dreh: (o.dreh || 0) + g * 0.085 * va * Math.cos(ph - 0.25), schwung: -g * 0.185 * va * Math.cos(ph - 0.35) + g * 0.03, kopf: [(o.kopf?.[0] || 0) - g * 0.05 * Math.cos(ph - 0.25), (o.kopf?.[1] || 0) - g * 0.012 * Math.cos(ph * 2 - 0.9), o.kopf?.[2] || 0] });
  return w;
}
export const aufsetzer = (s0, s1) => { const r = []; for (let n = Math.floor(s0 / SCHRITT * 2); n <= s1 / SCHRITT * 2; n++) { const s = n / 2 * SCHRITT; if (s > s0 && s <= s1) r.push(s); } return r; };
