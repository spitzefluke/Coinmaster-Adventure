// Die riesige Welt: Gelände, Gras, Ruinen, Kolosse, schwebende Inseln und der Sternwarten-Turm.
import * as THREE from 'three';
import { V, C, U, mat, mix, weich, klemm, fbm, fbm3, rausch, zufall, himmel } from './kern.js';
import { Rochen, fliege } from './wesen.js';
import { Nebelmeer, wasserfall, Regen, Himmelsblitz, Fetzen } from './wetter.js';
import { Figur, Netz } from './figur.js';
import { starr, netzAus, eins } from './form.js';
import { acht } from './muenze.js';
import { Schlucht, SCHL } from './schlucht.js';

export const wegX = (z) => 7 * Math.sin(z * 0.017) + 2.2 * Math.sin(z * 0.047 + 1);
const wegY = (z) => 26 + 3 * Math.sin(z * 0.021 + 0.6) + 1.2 * Math.sin(z * 0.06);
export const TURM = { x: 900, z: 200, y: 74 };
export function hoehe(x, z) {
  const wx = wegX(z), d = x - wx; const fern = Math.hypot(x, z + 40);
  let h = (fbm(x * 0.011 + 5, z * 0.011 + 9, 4) - 0.5) * 42; // Hügelland
  const kamm = Math.exp(-Math.pow(d / 34, 2)); h = mix(h - 4, wegY(z), kamm);
  h += (fbm(x * 0.09, z * 0.09, 3) - 0.5) * 2.6 * weich(1.2, 9, Math.abs(d)); // kleine Buckel neben dem Weg
  h += (fbm(x * 0.7, z * 0.7, 2) - 0.4) * 0.12;
  const b = weich(420, 2300, fern); if (b > 0) { let r = 0, a = 1, f = 0.00115; for (let i = 0; i < 5; i++) { const n = 1 - Math.abs(rausch(x * f + i * 7.1, z * f + 3.3) * 2 - 1); r += n * n * a; a *= 0.46; f *= 2.15; } h += b * (r - 0.62) * 620; }
  const t = Math.hypot(x - TURM.x, z - TURM.z); if (t < 420) { const k = weich(150, 24, t), g = weich(420, 150, t); h = mix(h, TURM.y - 74 + 8 * fbm(x * 0.03, z * 0.03, 3), g); h += k * (74 + 10 * (fbm(x * 0.06 + 4, z * 0.06, 4) - 0.5) * weich(8, 40, t)) - (k > 0 && k < 1 ? 7 * Math.abs(fbm(x * 0.12, z * 0.12, 3) - 0.5) * k * 4 * (1 - k) : 0); }
  const q = Math.hypot(x - SCHL.x, z - SCHL.z); if (q < 1000) h = mix(h, SCHL.y - 170, weich(1000, 520, q)); // rund um die Schlucht nur Nebel
  return h;
}
const erde = () => mat({ color: '#ffffff', roughness: 0.97, envMapIntensity: 0.55 }, {
  farbe: `float gn=fbm2(vWP.xz*.05),gk=fbm2(vWP.xz*1.7);vec3 nw=normalize(cross(dFdx(vWP),dFdy(vWP)));float st=smoothstep(.80,.60,abs(nw.y));
    vec3 gr=mix(vec3(.105,.092,.030),vec3(.250,.165,.050),smoothstep(.3,.7,gn));gr*=.55+.9*gk;vec3 fe=mix(vec3(.13,.095,.08),vec3(.26,.19,.15),fbm2(vec2(vWP.y*.35+gk,vWP.x*.02+vWP.z*.02)));
    float wx=7.*sin(vWP.z*.017)+2.2*sin(vWP.z*.047+1.);float pf=smoothstep(1.25,.35,abs(vWP.x-wx)+.7*(gk-.5))*step(length(vWP.xz),400.);
    float hal=smoothstep(.18,.82,korn(vWP.xz,.42)*.6+korn(vWP.xz+40.,.22)*.4);gr*=.30+1.40*hal;vec3 bo=mix(gr,vec3(.30,.205,.125)*(.6+.8*gk),pf);float schn=smoothstep(270.,430.,vWP.y+90.*(gn-.5));bo=mix(bo,vec3(.62,.66,.74),schn);fe=mix(fe,vec3(.55,.58,.66),schn*.45);
    diffuseColor.rgb=mix(bo,fe,st);`,
  hoehe: '.10*fbm2(vWP.xz*2.6)+.018*n2(vWP.xz*19.)+(length(vWP-cameraPosition)>260.?4.5*fbm2(vWP.xz*.05+vWP.y*.03):0.)',
});
let _erde; export function gelaende(cx, cz, n = 420, weite = 5200, fein = 0.12) {
  const k = n + 1, p = new Float32Array(k * k * 3), idx = new Uint32Array(n * n * 6); const w = (i) => { const u = (i / n) * 2 - 1, a = Math.abs(u); return Math.sign(u) * (a * fein * n * 0.5 * 0.9 + Math.pow(a, 4.2) * weite); };
  let o = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const x = cx + w(i), z = cz + w(j); p[o++] = x; p[o++] = hoehe(x, z); p[o++] = z; }
  o = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * k + i; idx[o++] = a; idx[o++] = a + k; idx[o++] = a + 1; idx[o++] = a + 1; idx[o++] = a + k; idx[o++] = a + k + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, _erde ||= erde()); m.receiveShadow = true; m.castShadow = true; m.frustumCulled = false; return m;
}
export function gras(cx, cz, radius, n, hoch = 0.42, seed = 1, frei = 0.7, loch = null, breit = 1) { // breit: breitere Halme für Flächen in der Ferne
  const seg = 4, pos = [], idx = []; for (let i = 0; i <= seg; i++) { const v = i / seg, b = 0.5 * (1 - v * v * 0.95); pos.push(-b, v, 0, b, v, 0); if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx);
  const R = zufall(seed), a = [], b = []; let vs = 0; while (a.length < n * 4 && vs++ < n * 6) { const r = Math.pow(R(), 0.62) * radius, w = R() * 6.2832, x = cx + Math.cos(w) * r, z = cz + Math.sin(w) * r, d = Math.abs(x - wegX(z)); const dich = fbm(x * 0.35, z * 0.35, 3); if (R() > weich(0.28, 0.55, dich) * 0.95 + 0.05) continue; if (R() > weich(frei * 0.4, frei * 1.7, d)) continue; if (loch && Math.hypot(x - loch[0], z - loch[1]) < loch[2]) continue; a.push(x, hoehe(x, z) - 0.02, z, R() * 6.2832); b.push((0.45 + R() * 0.9) * (0.6 + 0.7 * dich) * (0.55 + 0.45 * weich(frei, frei * 4, d)), R(), R()); }
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(b), 3)); g.instanceCount = a.length / 4;
  const m = mat({ color: '#fff', roughness: 0.8, side: THREE.DoubleSide, envMapIntensity: 0.6 }, {
    vkopf: 'attribute vec4 aP;attribute vec3 aQ;varying vec3 vG;', kopf: 'varying vec3 vG;',
    vert: `float hh=aQ.x*${hoch.toFixed(3)};float y=position.y;float c=cos(aP.w),s=sin(aP.w);float br=(.012+.007*aQ.y)*${breit.toFixed(2)};vec2 q=vec2(c,s)*position.x*br*(1.+hh);
      float bo=n2(aP.xz*.16-uWind.xz*uT*1.1);vec2 bi=uWind.xz*(.25+1.1*bo)*.75+vec2(-s,c)*(.2+.5*aQ.z)+.06*vec2(sin(uT*6.+aP.x*7.),cos(uT*5.+aP.z*7.));
      transformed=aP.xyz+vec3(q.x,0.,q.y)+vec3(bi.x*y*y*hh,hh*y*(1.-.18*dot(bi,bi)*y),bi.y*y*y*hh);vG=vec3(y,aQ.yz);`,
    farbe: 'diffuseColor.rgb=mix(vec3(.075,.070,.022),mix(vec3(.38,.25,.075),vec3(.24,.235,.075),vG.y),vG.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.18),smoothstep(.75,1.,vG.x)*step(.55,vG.z));',
    licht: 'vec3 vb=normalize(vWP-cameraPosition);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*.55*pow(max(dot(vb,uSun),0.),4.)*vG.x;',
  });
  const w = new THREE.Mesh(g, m); w.frustumCulled = false; w.receiveShadow = true; return w;
}
export const steinMat = (f = '#8a7a6c', moos = 0.5) => mat({ color: f, roughness: 0.95, envMapIntensity: 0.6 }, {
  farbe: `float s1=fbm3(vWP*.35),s2=fbm3(vWP*2.4);diffuseColor.rgb*=.45+.8*s1+.35*(s2-.4);vec3 nn=normalize(cross(dFdx(vWP),dFdy(vWP)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.13,.045),${moos.toFixed(2)}*smoothstep(.35,.9,nn.y)*smoothstep(.35,.6,s1));`,
  hoehe: '.22*fbm3(vWP*1.1)+.03*fbm3(vWP*7.)',
});
const setz = (m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s); m.castShadow = m.receiveShadow = true; return m; };
export function fels(seed, m, streck = 1) { const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), n = fbm(v.x * 1.4 + seed * 3.1 + v.z, v.y * 1.4 + seed * 7.7 - v.z * 0.6, 4); const e = 0.62 + 0.75 * n; v.multiplyScalar(e); v.y *= streck; for (const a of ['x', 'z']) v[a] = mix(v[a], Math.round(v[a] * 3.2) / 3.2, 0.35); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return new THREE.Mesh(g, m); }

// Torbogen aus Steinblöcken, zum Teil zerbrochen
export function bogen(R, breite, tiefe, m, seed = 1, fehlt = []) {
  const g = new THREE.Group(), n = 17, z = zufall(seed); const kl = (b, h, t) => { const q = new THREE.BoxGeometry(b, h, t, 3, 3, 3), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), e = [Math.abs(v.x) > b * 0.49, Math.abs(v.y) > h * 0.49, Math.abs(v.z) > t * 0.49].filter(Boolean).length; if (e > 1) v.multiplyScalar(0.965); p.setXYZ(i, v.x, v.y, v.z); } q.computeVertexNormals(); return new THREE.Mesh(q, m); };
  for (let i = 0; i < n; i++) { if (fehlt.includes(i)) continue; const a = (i + 0.5) / n * Math.PI, l = Math.PI * R / n * 1.0; g.add(setz(kl(breite * (1 + 0.06 * z()), l * 1.03, tiefe * (1 + 0.08 * z())), Math.cos(a) * R + (z() - 0.5) * 0.3, Math.sin(a) * R, 0, 0, (z() - 0.5) * 0.03, a, 1)); }
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) g.add(setz(kl(breite * 1.05, 5.2, tiefe * 1.06), s * R + (z() - 0.5) * 0.4, -2.6 - k * 5.15, 0, 0, (z() - 0.5) * 0.05, 0));
  for (const s of [-1, 1]) g.add(setz(kl(breite * 1.35, 1.6, tiefe * 1.3), s * R, 0.1, 0));
  return g;
}
// Windschiefe Bäume mit goldenem Laub: L = Liste aus [x, y, z, Höhe], dicht = Blattbüschel je Baum
let _baum; export function wald(L, seed = 1, dicht = 70) {
  if (!_baum) { const Z = zufall(5), P = [], N = [], I = []; for (let k = 0; k < 9; k++) { const a = Z() * 6.283, h = 0.15 + 0.85 * Z(), d = V(Math.cos(a), h, Math.sin(a)).normalize(), q = V(0, 1, 0).cross(d).normalize().applyAxisAngle(d, (Z() - 0.5) * 2), l = 0.65 + 0.5 * Z(), b = 0.15 + 0.10 * Z(), o = P.length / 3, m = d.clone().multiplyScalar(l * 0.5), e = d.clone().multiplyScalar(l); e.y -= 0.16 * l; for (const v of [V(), m.clone().addScaledVector(q, b), m.clone().addScaledVector(q, -b), e]) { P.push(v.x, v.y, v.z); const n = v.clone().add(V(0, 0.45, 0)).normalize(); N.push(n.x, n.y, n.z); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); const ast = new THREE.CylinderGeometry(0.62, 1, 1, 6); ast.translate(0, 0.5, 0);
    _baum = { g, ast, stamm: mat({ color: '#3a2a20', roughness: 1 }, { farbe: 'diffuseColor.rgb*=.5+.9*fbm3(vWP*vec3(6.,1.5,6.));' }), laub: mat({ color: '#fff', roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.5 }, { vert: 'float wi=n2(instanceMatrix[3].xz*.11+uT*.55);transformed.xz+=uWind.xz*(.10+.22*wi)*(.4+position.y)+.03*sin(uT*4.+instanceMatrix[3].x*9.);', farbe: 'float hb=h31(floor(vIn*.145+.5)),hz=h31(vIn*7.7);vec3 lf=hb<.40?vec3(.36,.205,.045):hb<.72?vec3(.30,.105,.032):vec3(.155,.150,.042);diffuseColor.rgb=lf*(.45+.85*hz)*(.62+.55*vO.y);', licht: 'vec3 vb=normalize(vWP-cameraPosition);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*(.10+.60*pow(max(dot(vb,uSun),0.),4.));' }) }; }
  const Z = zufall(seed * 17 + 3), n = L.length, B = new THREE.InstancedMesh(_baum.g, _baum.laub, n * dicht), S = new THREE.InstancedMesh(_baum.ast, _baum.stamm, n * 9), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), D = new THREE.Quaternion(), g = new THREE.Group(), hoch = V(0, 1, 0); let o = 0, u = 0; const holz = (a, b, r) => { const d = b.clone().sub(a), l = d.length(); S.setMatrixAt(u++, M.compose(a, Q.setFromUnitVectors(hoch, d.divideScalar(l)), V(r, l * 1.04, r))); };
  for (const [x, y, z, h] of L) { const f = V(x, y, z), a = f.clone().add(V((0.02 + 0.10 * Z()) * h, 0.24 * h, (Z() - 0.5) * 0.10 * h)), b = a.clone().add(V((0.03 + 0.10 * Z()) * h, 0.22 * h, (Z() - 0.5) * 0.14 * h)), c = b.clone().add(V((Z() - 0.3) * 0.16 * h, 0.17 * h, (Z() - 0.5) * 0.16 * h)); holz(f, a, 0.036 * h); holz(a, b, 0.026 * h); holz(b, c, 0.017 * h); const K = [];
    for (let i = 0; i < 6; i++) { const w = i * 2.4 + Z() * 0.8, r = (0.20 + 0.20 * Z()) * h, von = i < 2 ? a : i < 5 ? b : c, e = V(b.x + Math.cos(w) * r, y + (0.56 + 0.12 * (i % 3) + 0.12 * Z()) * h, b.z + Math.sin(w) * r); holz(von.clone().lerp(b, i < 2 ? 0.5 * Z() : 0), e, 0.010 * h); K.push([e, (0.15 + 0.09 * Z()) * h]); }
    for (let i = 0; i < dicht; i++) { const [e, r] = K[i % 6], w = Z() * 6.283, c0 = -0.25 + 1.25 * Z(), s0 = Math.sqrt(Math.max(0, 1 - c0 * c0)), d = V(Math.cos(w) * s0, c0, Math.sin(w) * s0), t = 0.55 + 0.5 * Z(), s = h * (0.085 + 0.05 * Z()) * Math.sqrt(70 / dicht) ** 0.7; B.setMatrixAt(o++, M.compose(V(e.x + d.x * r * t, e.y + d.y * r * 0.50 * t, e.z + d.z * r * t), Q.setFromUnitVectors(hoch, d.lerp(hoch, 0.35).normalize()).multiply(D.setFromAxisAngle(hoch, Z() * 6.283)), V(s, s, s))); } }
  B.frustumCulled = S.frustumCulled = false; g.add(B, S); return g;
}
// Schwebende Insel: Felskeile, unten zerklüftet, oben Wiese mit Bäumen und Ruinen. Drei Grundformen, je Insel gedreht und gestreckt.
const _insel = {}; export function insel(seed, r, mFels) {
  const art = seed % 3, top = (x, z) => 0.045 + 0.16 * (fbm(x * 2.1 + art * 9, z * 2.1 + 4, 4) - 0.42) - 0.10 * weich(0.55, 1.15, Math.hypot(x, z));
  if (!_insel[art]) { const R = zufall(art * 31 + 7), K = [[0, 0, 0.86, 1.25]]; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + R() * 0.7, d = 0.42 + 0.38 * R(); K.push([Math.cos(a) * d, Math.sin(a) * d, 0.26 + 0.24 * R(), 0.35 + 0.75 * R()]); }
    const f = (x, y, z) => { let d = 9; for (const [cx, cz, kr, kh] of K) { const ra = Math.hypot(x - cx - y * cx * 0.35, z - cz - y * cz * 0.35), q = Math.max(0, 1 + y / kh), e = Math.max((ra - kr * Math.pow(q, 0.62)) * 0.72, -y - kh); d = eins(d, e, 0.16); } const n = fbm3(x * 2.3 + art * 5, y * 1.5 + 3, z * 2.3 + 8, 4), st = Math.abs((((y * 9 + n * 2.4) % 1) + 1) % 1 - 0.5); return Math.max(d - 0.34 * (n - 0.44) + 0.030 * st, y - top(x, z)); };
    _insel[art] = netzAus(f, [-1.5, -1.6, -1.5], [1.5, 0.3, 1.5], 0.040); }
  const g = new THREE.Group(), q = new THREE.Mesh(_insel[art], mFels); g.add(q); g.scale.setScalar(r); const Z = zufall(seed * 13), L = [];
  for (let i = 0; i < 60; i++) { const a = Z() * 6.283, d = Math.sqrt(Z()) * 0.82, x = Math.cos(a) * d, z = Math.sin(a) * d, h = (5 + 6 * Z()) / r; if (fbm(x * 3 + seed, z * 3, 2) >= 0.33) L.push([x, top(x, z) - 0.01, z, h]); } g.add(wald(L, seed, 42)); if (seed % 2) for (let i = 0; i < 5; i++) { const b = 7 / r, w = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * b, 0.16 * b, b * (0.7 + Z()), 9), mFels); const a = i * 0.5, x = 0.25 + Math.cos(a) * 0.12, z = 0.1 + Math.sin(a) * 0.12; w.position.set(x, top(x, z) + b * 0.4, z); g.add(w); }
  g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; }); return g;
}

export class Draussen {
  constructor(r) {
    const s = this.s = new THREE.Scene(); s.add(himmel()); this.kam = new THREE.PerspectiveCamera(35, 1920 / 816, 0.1, 20000);
    this.sonne = new THREE.DirectionalLight('#fff', 1); this.sonne.castShadow = true; this.sonne.shadow.mapSize.set(2048, 2048); this.sonne.shadow.bias = -0.0004; this.sonne.shadow.normalBias = 0.03; this.sonne.shadow.radius = 2.5; s.add(this.sonne, this.sonne.target);
    this.fuell = new THREE.HemisphereLight('#fff', '#000', 1); s.add(this.fuell);
    this.f = new Figur(); s.add(this.f.w); this.boden = {}; this.gr = {};
    const st = this.st = steinMat('#94826f', 0.6), st2 = steinMat('#7e7068', 0.3), fg = this.fg = mat({ color: '#fff', roughness: 1, envMapIntensity: 0.6 }, { farbe: 'vec3 nn=normalize(cross(dFdx(vWP),dFdy(vWP)));float sc=fbm3(vec3(vWP.x*.02,vWP.y*.12,vWP.z*.02));diffuseColor.rgb=mix(mix(vec3(.10,.07,.06),vec3(.27,.19,.15),sc),mix(vec3(.12,.12,.035),vec3(.25,.19,.06),fbm3(vWP*.05)),smoothstep(.45,.75,nn.y));', hoehe: '1.6*fbm3(vWP*.12)' });
    // Zwei Kolosse mit Kapuze: Wächter einer alten Zeit
    this.koloss = []; const aus = Netz.aus; Netz.aus = false; const k0 = new Figur({ stein: st2, laterne: false }); k0.pose({ t: 3, flatter: 0, offen: 0.45, wind: V(0, 0, 0), neig: 0.12, kopf: [0, 0.28], haende: [{ p: V(0.09, 1.16, 0.36), dir: V(-0.8, 0.1, 0.4), auf: V(0, 1, 0.1), greif: 0.2 }, { p: V(-0.09, 1.13, 0.36), dir: V(0.8, 0.1, 0.4), auf: V(0, 1, 0.1), greif: 0.2 }] });
    for (let i = 0; i < 380; i++) k0.schritt(1 / 192); k0.male(); for (const h of k0.hand) { k0.w.add(starr(h.m)); k0.w.remove(h.m); } Netz.aus = aus; // geklonte Kolosse brauchen starre Hände
    const zeichen = []; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832, q = acht(a, 0.27); zeichen.push(V(q[0], q[1], 0.03 * Math.sin(a) * Math.exp(-Math.pow(q[0] / 0.07, 2)))); } const ring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zeichen, true), 140, 0.036, 12, true), st2); ring.position.set(0, 1.34, 0.40); k0.w.add(ring); k0.w.traverse((o) => { o.castShadow = true; });
    for (const [x, z, h, ry, ne] of [[-150, -420, 118, 0.45, 0.02], [190, -560, 128, -0.42, -0.05]]) { const k = k0.w.clone(); k.scale.setScalar(h / 1.85); k.position.set(x, hoehe(x, z) - h * 0.1, z); k.rotation.set(0, ry, ne); s.add(k); this.koloss.push(k); }
    { const z = -222, x = wegX(-70) + 40, k = this.riese = k0.w.clone(); k.scale.setScalar(128 / 1.85); k.position.set(x, 4, z); k.rotation.set(0.04, -0.24, -0.02); s.add(k); }
    // Riesiges Tor über dem Weg
    const bz = -150, bx = wegX(bz), t = this.tor = bogen(23, 6, 7, st, 4, [10, 11]); t.position.set(bx, hoehe(bx, bz) + 17, bz); t.rotation.y = 0.12; s.add(t);
    this.beiwerk = []; const bei = (q) => { s.add(q); this.beiwerk.push(q); };
    const R = zufall(31); for (let i = 0; i < 34; i++) { const z = 30 - R() * 260, sg = R() < 0.5 ? -1 : 1, x = wegX(z) + sg * (4.5 + R() * 34), g = 0.4 + R() * R() * 3.4; const q = fels(i, i % 3 ? st : st2, 0.8); bei(setz(q, x, hoehe(x, z) + g * 0.08, z, R(), R() * 6, 0, g)); }
    for (let i = 0; i < 9; i++) { const z = -12 - i * 31 - R() * 9, sg = i % 2 ? -1 : 1, x = wegX(z) + sg * (8 + R() * 5), h = 5 + R() * 8; const q = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, h, 9, 6), st); bei(setz(q, x, hoehe(x, z) + h * 0.42, z, (R() - 0.5) * 0.25, R(), (R() - 0.5) * 0.3)); bei(setz(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.8, 2.3, 2, 2, 2), st), x, hoehe(x, z) + 0.2, z, 0, R(), 0)); }
    this.inseln = []; for (const [x, y, z, g, se] of [[-520, 250, -1150, 120, 1], [330, 330, -1500, 170, 2], [-190, 420, -2100, 190, 3], [760, 260, -900, 95, 4], [-980, 330, -1750, 210, 5], [120, 205, -820, 46, 6], [-330, 170, -640, 34, 7], [1250, 420, -1900, 240, 8]]) { const q = insel(se, g, fg); q.position.set(x, y, z); q.rotation.y = se * 1.9; s.add(q); const e = [q, y, se]; this.inseln.push(e); if (se < 6 || se === 8) { const w = wasserfall(g * 0.12, g * 2.1, { seed: se }); w.position.set(x + g * 0.25, y - g * 1.05, z + g * 0.72); w.rotation.y = 0.25; s.add(w); e.push(w, y - g * 1.05); } }
    // Vögel und schwebende Pollen
    this.voegel = []; const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.35, 0, 0, -0.35, 1.3, 0, -0.1, 0, 0, -0.35, 0, 0, 0.35, -1.3, 0, -0.1], 3)); vg.computeVertexNormals(); const vm = mat({ color: '#15131a', side: THREE.DoubleSide }); for (let i = 0; i < 26; i++) { const q = new THREE.Mesh(vg.clone(), vm); this.voegel.push([q, R(), R(), R()]); s.add(q); }
    const n = 1500, pg = new THREE.BufferGeometry(), pp = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pp[i] = R(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); this.uP = { uMi: { value: V() }, uHe: { value: 1 } };
    this.pollen = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: { ...U, ...this.uP }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `uniform float uT,uHe,uPx;uniform vec3 uMi,uWind,uSunC;varying vec3 vC;void main(){vec3 k=vec3(26.,9.,26.);vec3 p=position*k+uWind*uT*vec3(1.6,.4,1.6)+vec3(sin(uT*.7+position.x*50.),sin(uT*.9+position.z*70.),cos(uT*.6+position.y*60.))*.35;p=mod(p-uMi,k)-k*.5+uMi;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float s=.022*uPx/-m.z*1.6;gl_PointSize=clamp(s,1.,uPx*.032);vC=(uSunC*.35+vec3(.02))*uHe*min(s*s*.5,1.)*smoothstep(.6,1.6,-m.z)*(.5+.5*sin(uT*3.+position.x*90.));}`, fragmentShader: 'varying vec3 vC;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*smoothstep(.5,.0,r),1.);}' })); this.pollen.frustumCulled = false; s.add(this.pollen);
    this.turm = this.baueTurm(); s.add(this.turm.w);
    // Nebelmeer im Tal und am Turm, Himmelsrochen, Regen und Blitz
    this.nebel = new Nebelmeer(hoehe, { x: 0, z: -500, weite: 1500, y: 3, dy: 2.4, n: 7 }); s.add(this.nebel.w); this.nebelT = new Nebelmeer(hoehe, { x: TURM.x, z: TURM.z, weite: 1100, y: 14, dy: 2.4, n: 7, koern: 0.0056 }); s.add(this.nebelT.w);
    this.rochen = [0, 1, 2, 3].map(() => { const r = new Rochen(); s.add(r.w); return r; }); this.regen = new Regen(); s.add(this.regen.w); this.blitz = new Himmelsblitz(); s.add(this.blitz.w); this.blitzL = new THREE.DirectionalLight('#b9c6ff', 0); s.add(this.blitzL, this.blitzL.target);
    { const Z = zufall(8), L = []; for (let i = 0; i < 15; i++) { const f = i / 14, sg = i % 2 ? 1 : -1; L.push([mix(50, 6, f) + sg * (20 + 34 * Z()), mix(80, 34, f) + (Z() - 0.6) * 26, mix(96, -60, f) + (Z() - 0.5) * 30, 20 + 26 * Z()]); } this.fetzen = new Fetzen(L); s.add(this.fetzen.w); }
  }
  ort(name, x, z, g) { // Gelände und Gras je Einstellung, erst bei Bedarf gebaut
    if (!this.boden[name]) { this.boden[name] = gelaende(x, z, 420, 5200, g?.fein ?? 0.12); this.s.add(this.boden[name]); if (g?.n) { const G = this.gr[name] = new THREE.Group(); G.add(gras(x, z, g.r, g.n, g.h, g.seed || 1, g.frei, g.loch)); for (const q of g.fern || []) G.add(gras(wegX(q.z), q.z, q.r, q.n, q.h, q.seed || 21, q.frei ?? 1.1, null, q.breit)); this.s.add(G); } }
    for (const k in this.boden) { this.boden[k].visible = k === name; if (this.gr[k]) this.gr[k].visible = k === name; }
  }
  // Schlucht mit Hängebrücke: wird erst gebaut, wenn eine Einstellung sie braucht
  baueSchlucht() { if (!this.schlucht) { this.schlucht = new Schlucht(this.fg, this.st, wald, insel); this.s.add(this.schlucht.w); } return this.schlucht; }
  // Welcher Schauplatz ist zu sehen? 'tal' | 'turm' | 'schlucht'
  platz(n) { const t = n === 'tal', S = n === 'schlucht'; for (const k of [...this.koloss, this.tor]) k.visible = t; for (const [q, , , w] of this.inseln) { q.visible = !S; if (w) w.visible = !S; } for (const q of this.beiwerk) q.visible = t; for (const [q] of this.voegel) q.visible = t; this.nebel.w.visible = t; this.nebelT.w.visible = n === 'turm'; this.turm.w.visible = n === 'turm'; if (this.schlucht) this.schlucht.w.visible = S; for (const r of this.rochen) r.w.visible = false; this.regen.w.visible = this.blitz.w.visible = this.riese.visible = this.fetzen.w.visible = false; this.blitzL.intensity = 0; U.uSturm.value = 0; U.uBlz.value.w = 0; U.uNass.value = 0; }
  baueTurm() {
    const w = new THREE.Group(), st = mat({ color: '#6f6a70', roughness: 0.9, envMapIntensity: 0.7 }, { kopf: 'float zg(vec2 p){p.y*=1.;float r=floor(p.y);p.x+=.5*mod(r,2.);vec2 f=abs(fract(p)-.5);return smoothstep(.5,.44,f.x)*smoothstep(.5,.40,f.y);}', farbe: 'vec2 zp=vec2(atan(vO.x,vO.z)*7.,vWP.y*1.25);float zz=zg(zp);diffuseColor.rgb*=(.55+.6*h21(floor(vec2(zp.x+.5*mod(floor(zp.y),2.),zp.y))))*mix(.45,1.,zz)*(.7+.6*fbm3(vWP*.7));', hoehe: '.07*zz+.05*fbm3(vWP*3.)' }), me = mat({ color: '#6d8f86', metalness: 0.75, roughness: 0.42 }, { farbe: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.24,.12),smoothstep(.5,.75,fbm3(vWP*.8)));', hoehe: '.05*fbm3(vWP*2.)' }), br = mat({ color: '#b98a3c', metalness: 1, roughness: 0.4 });
    const L = new THREE.LatheGeometry([[7.6, -8], [6.9, 0], [6.0, 5], [5.5, 12], [5.4, 20], [6.3, 21.6], [6.6, 21.8], [6.6, 23], [6.0, 23.1], [5.9, 26]].map((q) => new THREE.Vector2(...q)), 64); w.add(new THREE.Mesh(L, st));
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; w.add(setz(new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 1.1), st), Math.sin(a) * 6.1, 20.6, Math.cos(a) * 6.1, 0, a, 0)); }
    const kuppel = this.kuppel = new THREE.Group(); kuppel.position.y = 26; const teile = []; const n = 14; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const q = new THREE.Mesh(new THREE.SphereGeometry(6.05, 6, 6, i / n * 6.283, 6.283 / n - 0.004, j * 0.5236, 0.5236), me); q.castShadow = q.receiveShadow = true; q.material.side = THREE.DoubleSide; const a = (i + 0.5) / n * 6.283, h = (j + 0.5) * 0.5236; q.userData = { d: V(-Math.cos(a) * Math.sin(h), Math.cos(h), Math.sin(a) * Math.sin(h)), z: zufall(i * 7 + j)() }; kuppel.add(q); teile.push(q); }
    for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(6.12, 0.09, 6, 24, 1.5708), br); t.rotation.y = i / n * 6.283; kuppel.add(t); t.userData.rippe = 1; } w.add(kuppel); w.add(setz(new THREE.Mesh(new THREE.TorusGeometry(6.1, 0.28, 10, 64), br), 0, 26, 0, 1.5708));
    const spitze = new THREE.Group(); spitze.add(setz(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 3, 10), br), 0, 1.4, 0), setz(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 32), br), 0, 3.3, 0), setz(new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), br), 0, 3.3, 0)); spitze.position.y = 6; kuppel.add(spitze); spitze.userData.spitze = 1;
    this.uFenster = { uFe: { value: 1 }, uFa: { value: C('#ff9d45') } }; const fe = mat({ color: '#0a0806', roughness: 0.4 }, { u: this.uFenster, kopf: 'uniform float uFe;uniform vec3 uFa;', licht: 'totalEmissiveRadiance+=uFa*uFe*(1.6+1.6*n2(vO.xy*3.+uT*.7));' });
    const fg = new THREE.Shape(); fg.moveTo(-0.55, -1); fg.lineTo(0.55, -1); fg.lineTo(0.55, 0.5); fg.absarc(0, 0.5, 0.55, 0, Math.PI); fg.lineTo(-0.55, -1); const fgeo = new THREE.ShapeGeometry(fg, 16);
    const fenster = (a, y, r, s = 1) => { const q = new THREE.Group(); const f = new THREE.Mesh(fgeo, fe); q.add(f); for (const [b, h, x, yy] of [[0.07, 2.1, 0, 0.05], [1.1, 0.07, 0, 0.4], [1.1, 0.07, 0, -0.35]]) q.add(setz(new THREE.Mesh(new THREE.BoxGeometry(b, h, 0.08), br), x, yy, 0.05)); q.add(setz(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 6, 20, Math.PI), st), 0, 0.5, 0.05), setz(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.4), st), 0, -1.08, 0.1)); for (const x of [-0.62, 0.62]) q.add(setz(new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.6, 0.22), st), x, -0.25, 0.05)); q.position.set(Math.sin(a) * r, y, Math.cos(a) * r); q.rotation.y = a; q.scale.setScalar(s); w.add(q); };
    for (let i = 0; i < 9; i++) fenster(i * 0.7 + 0.1, 24.6, 6.0, 1.0); fenster(0.5, 6.4, 6.0, 0.9); fenster(-0.35, 11.5, 5.62, 0.9); fenster(0.95, 16, 5.55, 0.9); fenster(-1.2, 17.5, 5.55, 0.8);
    // Anbau mit Tür, Treppe, Rohre
    const an = new THREE.Group(); an.add(setz(new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, 9, 32), st), 0, 2.5, 0), setz(new THREE.Mesh(new THREE.ConeGeometry(3.4, 4.6, 32), me), 0, 9.3, 0)); an.position.set(-7.2, 0, 2.5); w.add(an); { const q = new THREE.Mesh(fgeo, fe); q.position.set(-7.2, 0.6, 5.5); q.scale.set(1.5, 1.5, 1); q.position.z = 5.55; w.add(q); }
    for (const [a, r0] of [[1.7, 5.9], [1.86, 5.9]]) { const x = Math.sin(a), z = Math.cos(a); w.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x * 7.2, -2, z * 7.2), V(x * 6.5, 8, z * 6.5), V(x * 6.1, 18, z * 6.1), V(x * 7.2, 21, z * 7.2), V(x * 7.1, 24, z * 7.1), V(x * 5.8, 25, z * 5.8)]), 50, 0.2, 10), br)); }
    this.turmLicht = new THREE.PointLight('#ff9d45', 260, 60, 2); this.turmLicht.position.set(4, 25, 12); w.add(this.turmLicht);
    w.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); w.position.set(TURM.x, TURM.y - 1.2, TURM.z); this.teile = teile; this.spitze = spitze; return { w };
  }
  // Tageszeit: 0 = goldener Abend, 1 = Nacht
  zeit(n, o = {}) {
    const m = (a, b) => C(0).setRGB(...a).lerp(C(0).setRGB(...b), n), v = (a, b) => V(...a).lerp(V(...b), n).normalize();
    U.uHor.value.copy(m([0.60, 0.33, 0.215], [0.030, 0.062, 0.105])); U.uZen.value.copy(m([0.030, 0.095, 0.255], [0.003, 0.008, 0.022])); U.uSunC.value.copy(m([3.0, 1.55, 0.62], [0.10, 0.16, 0.26])); U.uSun.value.copy(o.sonne ? V(...o.sonne).normalize() : v([-0.42, 0.115, -1], [-0.42, 0.3, -1]));
    U.uFogD.value = mix(0.00125, 0.0011, n) * (o.nebel ?? 1); U.uFogH.value = 0.0075; U.uFogB.value = 0; U.uStar.value = mix(0.45, 1.25, n); U.uCloud.value = mix(0.85, 0.55, n); U.uNeb.value = 0; U.uPl.value.set(...(o.planet || [0.40, 0.33, -1])).normalize(); U.uPlR.value = o.pr ?? 0.235; U.uPlL.value.set(-0.85, 0.35, 0.45).normalize().applyAxisAngle(V(0, 1, 0), Math.atan2(0.4, 1) - Math.atan2(U.uPl.value.x, -U.uPl.value.z)); U.uPlA.value = 1;
    this.sonne.color.copy(m([1, 0.56, 0.27], [0.45, 0.66, 1])); this.sonne.intensity = mix(6.2, 1.5, n); this.fuell.color.copy(m([0.42, 0.55, 0.95], [0.22, 0.36, 0.62])); this.fuell.groundColor.copy(m([0.42, 0.26, 0.15], [0.03, 0.04, 0.06])); this.fuell.intensity = mix(1.35, 0.8, n); this.s.environmentIntensity = mix(0.9, 0.8, n);
  }
  // Unwetter: s = 0 (klar) … 1 (Sturm), b = Blitz [Richtung, Stärke]
  sturm(s, b, nass = s) {
    const L = (c, f, k) => c.value.lerp(C(0).setRGB(...f), k * s); L(U.uHor, [0.060, 0.060, 0.076], 0.88); L(U.uZen, [0.013, 0.019, 0.032], 0.92); U.uSunC.value.multiplyScalar(1 - 0.84 * s); U.uFogD.value *= 1 + 1.5 * s; U.uStar.value *= 1 - s; U.uPlA.value *= 1 - weich(0.15, 0.75, s); U.uCloud.value *= 1 - 0.6 * s; U.uSturm.value = s; U.uNass.value = nass;
    this.sonne.intensity *= 1 - 0.80 * s; this.fuell.intensity *= 1 - 0.38 * s; this.fuell.color.lerp(C('#7f93b8'), 0.6 * s); this.s.environmentIntensity *= 1 - 0.55 * s; const h = b ? b[1] : 0; U.uBlz.value.w = h; if (b) { const d = b[0].clone().normalize(); U.uBlz.value.set(d.x, d.y, d.z, h); this.blitzL.position.set(-70, 62, 48).add(b[2] || V()); this.blitzL.target.position.copy(b[2] || V()); this.blitzL.intensity = 5 * h; this.fuell.intensity += 1.3 * h; }
  }
  schatten(ziel, g, hoch = 60) { const s = this.sonne, d = U.uSun.value.clone(); d.y = Math.max(d.y, 0.17); d.normalize(); s.target.position.copy(ziel); s.position.copy(ziel).addScaledVector(d, hoch); Object.assign(s.shadow.camera, { left: -g, right: g, top: g, bottom: -g, near: 0.5, far: hoch * 2.5 }); s.shadow.camera.updateProjectionMatrix(); s.shadow.normalBias = g * 0.0025; }
  lebe(t, mitte, wind) {
    U.uWind.value.copy(wind); this.uP.uMi.value.copy(mitte); for (const [q, y, k, w, yw] of this.inseln) { const d = 3 * Math.sin(t * 0.25 + k * 2); q.position.y = y + d; if (w) w.position.y = yw + d; }
    this.voegel.forEach(([q, a, b, c], i) => { const w = t * (0.05 + 0.02 * a) + (i < 17 ? 0.4 : 3) + a * 0.55, r = 170 + 60 * b; q.position.set(-40 + Math.sin(w) * r, 92 + 24 * c + 3 * Math.sin(t + a * 9), -330 + Math.cos(w) * r); q.rotation.set(0, w + 1.57, -0.2); q.scale.setScalar(1.5); const p = q.geometry.attributes.position, f = Math.sin(t * (7 + 2 * a) + b * 9) * 0.6; p.setY(2, f); p.setY(5, f); p.needsUpdate = true; });
  }
}
