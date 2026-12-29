// Formen aus Abstandsfunktionen: Handschuh, Stiefel und Tasche als weich verschmolzene, glatte Netze.
// Der Handschuh bekommt ein Skelett, damit sich jeder Finger einzeln beugen lässt.
import * as THREE from 'three';
import { V, mix, weich, klemm } from './kern.js';

// Grundkörper: Abstand des Punkts (x, y, z) von der Oberfläche, innen negativ
export const kegel = (x, y, z, a, b, ra, rb) => { // runder Kegelstumpf von a nach b
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
};
export const ei = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.hypot(a, b, d), g = Math.hypot(a / r[0], b / r[1], d / r[2]); return g < 1e-9 ? -Math.min(r[0], r[1], r[2]) : k * (k - 1) / g; };
export const eins = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }; // weiche Vereinigung

const KANTEN = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
// Oberfläche f = 0 im Quader lo–hi als Netz mit Maschenweite z (Surface Nets), Normalen aus dem Gradienten
export function netzAus(f, lo, hi, z) {
  const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / z) + 1), w = new Float32Array(nx * ny * nz), at = (i, j, k) => (k * ny + j) * nx + i, G = 4, X = (i) => lo[0] + i * z, Y = (j) => lo[1] + j * z, Z = (k) => lo[2] + k * z;
  for (let k0 = 0; k0 < nz; k0 += G) for (let j0 = 0; j0 < ny; j0 += G) for (let i0 = 0; i0 < nx; i0 += G) { // weit weg von der Oberfläche genügt ein Wert je Block
    const m = f(X(i0 + 1.5), Y(j0 + 1.5), Z(k0 + 1.5)), fern = Math.abs(m) > z * G * 1.6;
    for (let k = k0; k < Math.min(k0 + G, nz); k++) for (let j = j0; j < Math.min(j0 + G, ny); j++) for (let i = i0; i < Math.min(i0 + G, nx); i++) w[at(i, j, k)] = fern ? m : f(X(i), Y(j), Z(k));
  }
  const id = new Int32Array(w.length).fill(-1), P = [], idx = [], c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let maske = 0; for (let q = 0; q < 8; q++) { c[q] = w[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (c[q] < 0) maske |= 1 << q; } if (!maske || maske === 255) continue;
    let sx = 0, sy = 0, sz = 0, m = 0; for (const [a, b] of KANTEN) { if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); sx += mix(a & 1, b & 1, t); sy += mix((a >> 1) & 1, (b >> 1) & 1, t); sz += mix(a >> 2, b >> 2, t); m++; }
    id[at(i, j, k)] = P.length / 3; P.push(X(i + sx / m), Y(j + sy / m), Z(k + sz / m));
  }
  const vier = (a, b, d, e, um) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (um) idx.push(a, d, b, a, e, d); else idx.push(a, b, d, a, d, e); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = w[at(i, j, k)] < 0;
    if (a !== w[at(i + 1, j, k)] < 0) vier(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !a);
    if (a !== w[at(i, j + 1, k)] < 0) vier(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !a);
    if (a !== w[at(i, j, k + 1)] < 0) vier(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !a);
  }
  const p = new Float32Array(P), n = new Float32Array(P.length), e = z * 0.6;
  for (let i = 0; i < p.length; i += 3) for (let s = 0; s < 3; s++) { // auf die Oberfläche ziehen
    const x = p[i], y = p[i + 1], q = p[i + 2]; let gx = f(x + e, y, q) - f(x - e, y, q), gy = f(x, y + e, q) - f(x, y - e, q), gz = f(x, y, q + e) - f(x, y, q - e); const l = Math.hypot(gx, gy, gz) + 1e-12; gx /= l; gy /= l; gz /= l;
    if (s < 2) { const d = klemm(f(x, y, q) / Math.max(l / (2 * e), 0.5), -z, z); p[i] -= gx * d; p[i + 1] -= gy * d; p[i + 2] -= gz * d; } else { n[i] = gx; n[i + 1] = gy; n[i + 2] = gz; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setIndex(idx); return g;
}

// ── Handschuh ──────────────────────────────────────────────────────────────
// Linke Hand: Finger nach +z, Handfläche nach +y, Daumen nach +x. Handgelenk im Ursprung, Länge 0,185 m.
const FINGER = [ // Grundgelenk, Glieder, Dicken, Spreizung in Ruhe
  { p: [0.0285, 0.0010, 0.0850], l: [0.0415, 0.0255, 0.0180], r: [0.0111, 0.0106, 0.0099, 0.0088], s: 0.13 },
  { p: [0.0092, -0.0030, 0.0880], l: [0.0460, 0.0290, 0.0195], r: [0.0113, 0.0108, 0.0101, 0.0090], s: 0.03 },
  { p: [-0.0110, -0.0020, 0.0830], l: [0.0420, 0.0270, 0.0190], r: [0.0110, 0.0104, 0.0098, 0.0087], s: -0.08 },
  { p: [-0.0300, 0.0020, 0.0745], l: [0.0335, 0.0205, 0.0170], r: [0.0100, 0.0094, 0.0088, 0.0079], s: -0.20 },
];
const DAUMEN = { p: [0.0205, 0.0055, 0.0200], l: [0.0430, 0.0320, 0.0215], r: [0.0140, 0.0123, 0.0114, 0.0098], gier: 0.86, nick: -0.30 };
const kette = (f, q) => { const k = [V(...f.p)]; for (const l of f.l) k.push(k[k.length - 1].clone().add(V(0, 0, l).applyQuaternion(q))); return k.map((v) => v.toArray()); };
const drehung = (gier, nick) => new THREE.Quaternion().setFromEuler(new THREE.Euler(nick, gier, 0, 'YXZ'));

let _hand; // Netz und Gewichte sind für alle Hände gleich
function handForm() {
  if (_hand) return _hand; const gl = FINGER.map((f) => ({ ...f, q: drehung(f.s, 0) })), da = { ...DAUMEN, q: drehung(DAUMEN.gier, DAUMEN.nick) }; for (const f of [...gl, da]) f.k = kette(f, f.q);
  const strang = (x, y, z, f, k) => { let d = 9; for (let i = 0; i < 3; i++) d = eins(d, kegel(x, y, z, f.k[i], f.k[i + 1], f.r[i], f.r[i + 1]), k); return d; };
  const teller = (x, y, z) => {
    let d = 9; for (const f of FINGER) d = eins(d, kegel(x, y, z, [f.p[0] * 0.45, 0.001, 0.004], [f.p[0] * 0.97, f.p[1], f.p[2] - 0.004], 0.0128, 0.0112), 0.012);
    d = eins(d, kegel(x, y, z, [0.013, 0.008, 0.012], [0.030, 0.0105, 0.048], 0.0148, 0.0118), 0.014); d = eins(d, kegel(x, y, z, [-0.017, 0.007, 0.010], [-0.025, 0.0065, 0.058], 0.0136, 0.0112), 0.012);
    return eins(d, kegel(x, y * 1.32, z, [0, 0, -0.060], [0, 0, 0.004], 0.0262, 0.0240), 0.018);
  };
  const ganz = (x, y, z) => { const t = teller(x, y, z); let d = 9; for (const f of gl) d = eins(d, strang(x, y, z, f, 0.003), 0.0016); d = eins(d, t, 0.008); return eins(d, strang(x, y, z, da, 0.004), 0.011); };
  const g = netzAus(ganz, [-0.066, -0.038, -0.064], [0.118, 0.066, 0.200], 0.0021), p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), fa = new Float32Array(n), v = V();
  // Gewichte: Handteller, dann je Finger drei Glieder; weicher Übergang an den Gelenken. fa = Nähe zum Gelenk (Knitterfalten)
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i); const x = v.x, y = v.y, z = v.z, t = teller(x, y, z), alle = [...gl, da].map((f, k) => ({ f, k, d: strang(x, y, z, f, 0.003) })).sort((a, b) => a.d - b.d), w = new Map(); let rest = 1, falte = 0;
    const s = 1 / (1 + Math.exp(-(alle[1].d - alle[0].d) / 0.0012)); [[alle[0], s], [alle[1], 1 - s]].forEach(([q, a]) => {
      if (a < 0.01) return; const dm = q.k === 4, l = v.clone().sub(V(...q.f.p)).applyQuaternion(q.f.q.clone().invert()).z, an = a * weich(dm ? -0.006 : -0.011, dm ? 0.026 : 0.010, l) * weich(-0.006, 0.003, t - q.d); if (an <= 0) return; const l1 = q.f.l[0], l2 = l1 + q.f.l[1], w2 = weich(l2 - 0.0065, l2 + 0.0065, l), w1 = weich(l1 - 0.0075, l1 + 0.0075, l) - w2;
      const b = 1 + q.k * 3; w.set(b, an * (1 - w1 - w2)); w.set(b + 1, an * w1); w.set(b + 2, an * w2); rest -= an; for (const j of [0, l1, l2]) falte = Math.max(falte, an * Math.exp(-Math.pow((l - j) / 0.0075, 2)));
    });
    w.set(0, Math.max(rest, 0)); const b = [...w].sort((a, c) => c[1] - a[1]).slice(0, 4), su = b.reduce((a, c) => a + c[1], 0); b.forEach(([k, a], j) => { si[i * 4 + j] = k; sw[i * 4 + j] = a / su; }); fa[i] = falte;
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setAttribute('aFalt', new THREE.BufferAttribute(fa, 1)); return (_hand = { g, gl, da });
}
// Haltungen: je Finger [Grundgelenk, Mitte, Spitze, Spreizung]; der Daumen legt seine Spitze neben Finger an (weg: Abstand davon)
export const HALTUNG = {
  feder: { f: [[0.84, 0.96, 0.36, -0.02], [1.00, 1.08, 0.52, 0.0], [1.14, 1.26, 0.70, 0.0], [1.20, 1.32, 0.70, -0.02]], an: 0, weg: [0.004, -0.005, -0.0170] },
  prise: { f: [[0.90, 0.88, 0.28, -0.02], [1.00, 0.94, 0.36, 0.0], [1.0, 0.95, 0.45, 0.0], [1.05, 1.05, 0.5, 0.0]], an: 0, weg: [0.002, -0.003, -0.0185] },
  zeigen: { f: [[0.10, 0.12, 0.06, 0.04], [0.98, 1.22, 0.62, 0.0], [1.16, 1.36, 0.76, 0.0], [1.22, 1.36, 0.76, 0.0]], ziel: [0.006, 0.058, 0.074] },
};
export class Hand {
  constructor(material) {
    const { g, gl, da } = handForm(), wurzel = new THREE.Bone(), alle = [wurzel]; this.f = [];
    for (const f of [...gl, da]) { const k = [new THREE.Bone(), new THREE.Bone(), new THREE.Bone()]; k[0].position.set(...f.p); k[0].quaternion.copy(f.q); k[0].rotation.order = 'YXZ'; k[1].position.z = f.l[0]; k[2].position.z = f.l[1]; k[0].add(k[1]); k[1].add(k[2]); wurzel.add(k[0]); alle.push(...k); this.f.push(k); }
    const m = this.m = new THREE.SkinnedMesh(g, material); m.add(wurzel); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(alle)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.gl = gl; this.da = da; this.greif(0.3);
  }
  // k: 0 offen – 1 Faust; form: eine HALTUNG, m: wie stark sie gilt
  greif(k, spreiz = 0.1, t = 0, s = 0, form = null, m = 1) {
    const R = [1, 0.35, -0.35, -1];
    for (let i = 0; i < 4; i++) { const e = klemm(k + 0.045 * (1 - k) * Math.sin(t * 1.3 + i * 0.9 + s) + i * 0.035 * (1 - k), 0, 1), h = [e * 1.38, e * 1.68, e * 1.02, R[i] * spreiz * (1 - k * 0.75)]; if (form) for (let j = 0; j < 4; j++) h[j] = mix(h[j], form.f[i][j], m); const b = this.f[i]; b[0].rotation.set(-h[0], h[3] + this.gl[i].s * (form ? 0 : (1 - k) * 0.35), 0); b[1].rotation.x = -h[1]; b[2].rotation.x = -h[2]; }
    const e = weich(0, 1, k), z = V(0.72 + 0.6 * spreiz * (1 - k), 0.26 + 0.05 * Math.sin(t * 1.1 + s) * (1 - k), 0.64).normalize().lerp(V(-0.127, 0.705, 0.699), e).normalize().multiplyScalar(mix(0.0955, 0.083, e * e)).add(V(...this.da.p)), p = V(1, mix(-0.2, 0.5, e), mix(-0.35, -0.5, e));
    if (form) { z.lerp(form.ziel ? V(...form.ziel) : this.spitze(form.an).add(V(...form.weg)), m); p.lerp(V(1, 0.3, -0.2), m); } this.daumen(z, p);
  }
  // Daumen: drei Glieder, Spitze nach ziel, Bogen nach pol
  daumen(ziel, pol) {
    const [a, b, c] = this.da.l, d = ziel.clone().sub(V(...this.da.p)), l = klemm(d.length(), 0.035, (a + b + c) * 0.995); d.normalize(); const p = pol.clone().addScaledVector(d, -pol.dot(d)).normalize(); let lo = 0, hi = 2.1, x = 0, y = 0, w = 0;
    for (let i = 0; i < 18; i++) { w = (lo + hi) / 2; x = a + b * Math.cos(w) + c * Math.cos(1.7 * w); y = b * Math.sin(w) + c * Math.sin(1.7 * w); if (Math.hypot(x, y) > l) lo = w; else hi = w; } const n = Math.hypot(x, y), co = x / n, si = y / n, X = d.clone().multiplyScalar(co).addScaledVector(p, si), Y = d.clone().multiplyScalar(si).addScaledVector(p, -co), k = this.f[4];
    k[0].quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(Y, X), Y, X)); k[1].rotation.set(-w, 0, 0); k[2].rotation.set(-0.7 * w, 0, 0);
  }
  // Fingerspitze (0 = Zeigefinger … 4 = Daumen) in Handkoordinaten, vor: Stück vor der Spitze
  spitze(i, vor = 0) { const f = i < 4 ? this.gl[i] : this.da, b = this.f[i], q = V(0, 0, f.l[2] + vor); for (let j = 2; j >= 0; j--) q.applyQuaternion(b[j].quaternion).add(b[j].position); return q; }
}
// Starre Kopie mit eingerechneter Haltung (für die Steinkolosse, die dieselbe Figur mehrfach zeigen)
export function starr(m) { const g = m.geometry.clone(), p = g.attributes.position, v = V(); m.updateMatrixWorld(true); m.skeleton.update(); for (let i = 0; i < p.count; i++) { m.getVertexPosition(i, v); p.setXYZ(i, v.x, v.y, v.z); } for (const a of ['skinIndex', 'skinWeight']) g.deleteAttribute(a); g.computeVertexNormals(); const q = new THREE.Mesh(g, m.material); q.position.copy(m.position); q.quaternion.copy(m.quaternion); q.scale.copy(m.scale); return q; }

// ── Stiefel ────────────────────────────────────────────────────────────────
// Knöchel im Ursprung, Sohle bei y = −0,085, Spitze nach +z
let _fuss;
export function fussForm() {
  if (_fuss) return _fuss;
  const leder = (x, y, z) => {
    let d = kegel(x, y, z, [0, 0.050, -0.010], [0, -0.022, -0.018], 0.0480, 0.0440); d = eins(d, ei(x, y, z, [0, -0.046, -0.040], [0.0360, 0.0400, 0.0400]), 0.020); d = eins(d, kegel(x, y, z, [0, -0.012, 0.006], [0.002, -0.042, 0.105], 0.0430, 0.0320), 0.030);
    d = eins(d, ei(x, y, z, [0.002, -0.058, 0.108], [0.0455, 0.0270, 0.0480]), 0.022); d = eins(d, ei(x, y, z, [0.000, -0.054, 0.152], [0.0390, 0.0270, 0.0430]), 0.020);
    const kn = 0.0026 * Math.sin((z * 0.75 + y) * 300 + 2.2 * Math.sin(x * 60)) * Math.exp(-Math.pow((z - 0.030) / 0.028, 2)) * weich(-0.045, -0.005, y), ze = 0.0020 * Math.sin(z * 520 + x * 40) * Math.exp(-Math.pow((z - 0.112) / 0.014, 2)) * weich(-0.055, -0.035, y); // Knitter am Spann und über den Zehen
    return Math.max(d + kn + ze, -(y + 0.074));
  };
  const umriss = (x, z, w) => { const k = (a, b, r) => Math.hypot(x - a, z - b) - r - w; return eins(eins(eins(k(0, -0.044, 0.0345), k(0.002, 0.030, 0.0300), 0.05), k(0.003, 0.108, 0.0440), 0.05), k(0, 0.158, 0.0340), 0.05); };
  const platte = (x, y, z, lo, hi, w) => { const a = umriss(x, z, w - 0.002), b = Math.max(lo + 0.002 - y, y - hi + 0.002); return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 0.002; };
  const sohle = (x, y, z) => { let d = platte(x, y, z, -0.0800, -0.0685, 0.0035); const h = Math.max(platte(x, y, z, -0.0880, -0.0760, 0.0020), z - 0.006); d = Math.min(d, h); return Math.min(d, Math.max(platte(x, y, z, -0.0850, -0.0770, 0.0005), 0.050 - z)); };
  const haut = (g) => { const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const w = weich(0.055, 0.112, p.getZ(i)); si[i * 4 + 1] = 1; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g; };
  return (_fuss = { f: (x, y, z) => Math.min(leder(x, y, z), sohle(x, y, z)), leder: haut(netzAus(leder, [-0.062, -0.090, -0.092], [0.062, 0.104, 0.205], 0.0030)), sohle: haut(netzAus(sohle, [-0.062, -0.098, -0.092], [0.062, -0.058, 0.205], 0.0024)) });
}
// Riemen um eine Form f: Ebene durch mitte mit den Achsen e1, e2, außen aufliegend
export function riemen(f, mitte, e1, e2, breite, dicke = 0.0028, n = 80) {
  const e3 = V().crossVectors(e1, e2).normalize(), pr = [[-0.5, -0.3], [-0.5, 0.55], [-0.42, 0.95], [0, 1.08], [0.42, 0.95], [0.5, 0.55], [0.5, -0.3]], m = pr.length, p = [], uv = [], idx = [], e = 0.0015, q = V(), N = V(), W = V();
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, d = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)); let r = 0.16; for (let k = 0; k < 40; k++) { q.copy(mitte).addScaledVector(d, r); const x = f(q.x, q.y, q.z); if (x < 0.0003) break; r -= Math.max(x * 0.8, 0.0002); }
    N.set(f(q.x + e, q.y, q.z) - f(q.x - e, q.y, q.z), f(q.x, q.y + e, q.z) - f(q.x, q.y - e, q.z), f(q.x, q.y, q.z + e) - f(q.x, q.y, q.z - e)).normalize(); W.copy(e3).addScaledVector(N, -e3.dot(N)).normalize();
    for (let j = 0; j < m; j++) { p.push(q.x + W.x * pr[j][0] * breite + N.x * pr[j][1] * dicke, q.y + W.y * pr[j][0] * breite + N.y * pr[j][1] * dicke, q.z + W.z * pr[j][0] * breite + N.z * pr[j][1] * dicke); uv.push(i / n, j / (m - 1)); if (i < n && j < m - 1) { const k = i * m + j; idx.push(k, k + m, k + 1, k + 1, k + m, k + m + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const schnalle = (b, h, d = 0.0024) => { const s = new THREE.Shape(), r = Math.min(b, h) * 0.22, rr = (q, x, y, w, k) => { q.moveTo(-x + k, -y); q.lineTo(x - k, -y); q.quadraticCurveTo(x, -y, x, -y + k); q.lineTo(x, y - k); q.quadraticCurveTo(x, y, x - k, y); q.lineTo(-x + k, y); q.quadraticCurveTo(-x, y, -x, y - k); q.lineTo(-x, -y + k); q.quadraticCurveTo(-x, -y, -x + k, -y); }; rr(s, b / 2, h / 2, 0, r); const l = new THREE.Path(); rr(l, b / 2 - 0.0034, h / 2 - 0.0034, 0, r * 0.6); s.holes.push(l); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.0009, bevelSize: 0.0009, bevelSegments: 2, curveSegments: 6 }); return g; };
export class Stiefel {
  constructor({ leder, sohle, messing, starr = false }) {
    const w = this.w = new THREE.Group(), f = fussForm(), M = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; return x; };
    if (starr) w.add(M(f.leder, leder), M(f.sohle, sohle)); else { const a = new THREE.Bone(), z = this.zehe = new THREE.Bone(); z.position.set(0, -0.062, 0.086); a.add(z); w.add(a); const k = new THREE.Skeleton([a, z]); w.updateMatrixWorld(true); k.calculateInverses(); for (const [g, m] of [[f.leder, leder], [f.sohle, sohle]]) { const x = new THREE.SkinnedMesh(g, m); x.bind(k, new THREE.Matrix4()); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; w.add(x); } }
    // Riemen über den Spann und um den Knöchel
    const s1 = M(riemen(f.f, V(0, -0.024, -0.004), V(1, 0, 0), V(0, 0.46, 0.89).normalize(), 0.016), leder); w.add(s1); const b = M(schnalle(0.021, 0.026), messing); b.position.set(0.0452, -0.012, 0.012); b.rotation.set(0, 1.50, -0.42); w.add(b);
    const S = this.schaft = new THREE.Group(); S.position.set(0, 0.006, -0.010); w.add(S); S.add(M(schaftForm(), leder)); const zyl = (x, y, z) => Math.hypot(x, z) - schaftR(y) - 0.0070 * Math.max(0, -z / Math.hypot(x, z)) * Math.exp(-Math.pow((y - 0.22) / 0.07, 2)) - 0.0012;
    for (const y of [0.150, 0.262]) { const r = schaftR(y) + 0.0024; S.add(M(riemen(zyl, V(0, y, 0), V(1, 0, 0), V(0, 0, 1), 0.018), leder)); const q = M(schnalle(0.024, 0.027), messing), a = 0.55; q.position.set(Math.sin(a) * (r + 0.0022), y, Math.cos(a) * (r + 0.0022)); q.rotation.y = a; S.add(q); const d = M(new THREE.CylinderGeometry(0.0012, 0.0012, 0.018, 6).rotateZ(Math.PI / 2), messing); d.position.set(Math.sin(a) * (r + 0.0055), y, Math.cos(a) * (r + 0.0055)); d.rotation.y = a; S.add(d); }
  }
  biege(k) { if (this.zehe) this.zehe.rotation.x = -k; }
}
// Schaft mit Knautschfalten über dem Knöchel und umgeschlagenem Rand
export const schaftR = (y) => mix(0.0500, 0.0560, weich(0, 0.10, y)) + 0.0160 * weich(0.10, 0.27, y) - 0.0030 * weich(0.30, 0.34, y);
export function schaftForm() {
  const nu = 72, nv = 90, p = [], uv = [], idx = [], H = 0.37;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = j / nv, a = i / nu * Math.PI * 2, vorn = Math.cos(a), y = v < 0.94 ? v / 0.94 * H : H - (v - 0.94) / 0.06 * 0.040; let r = schaftR(y) + 0.0070 * Math.max(0, -vorn) * Math.exp(-Math.pow((y - 0.22) / 0.07, 2));
    r += (0.0042 * Math.sin((y + 0.010 * Math.sin(a * 2 + 0.6) + 0.005 * vorn) * 290) + 0.0016 * Math.sin(y * 610 + a * 3)) * Math.exp(-Math.pow((y - 0.062) / 0.036, 2)) + 0.0014 * Math.sin(y * 95 + a * 4) * weich(0.12, 0.2, y);
    if (v >= 0.94) r += 0.0085 * weich(0.94, 0.955, v) + 0.0020; else if (y > 0.325) r += 0.0020; p.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(i / nu, v); if (i < nu && j < nv) { const k = j * (nu + 1) + i; idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Umhängetasche: weiches Leder mit Klappe
let _tasche;
export function taschenForm() {
  if (_tasche) return _tasche; const quader = (x, y, z, c, h, r) => { const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r; return Math.min(Math.max(a, b, d), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) - r; };
  const beule = (x, y, z) => 0.0022 * Math.sin(y * 90 + z * 40) * Math.sin(z * 55 + 1) + 0.0060 * weich(-0.05, -0.13, y) * Math.exp(-Math.pow(z / 0.05, 2));
  return (_tasche = { leib: netzAus((x, y, z) => quader(x, y, z, [0, -0.085, 0], [0.032, 0.072, 0.078], 0.022) - beule(x, y, z), [-0.055, -0.180, -0.100], [0.060, 0.005, 0.100], 0.0036), klappe: netzAus((x, y, z) => { const o = quader(x, y, z, [0.002, -0.050, 0], [0.038, 0.050, 0.082], 0.024) - beule(x, y, z) * 0.7; return Math.max(o, -(o + 0.006), -(y + 0.086 + 0.012 * Math.cos(z * 38)), y > -0.02 ? -1 : -(x + 0.022)); }, [-0.055, -0.115, -0.100], [0.060, 0.012, 0.100], 0.0032) });
}

// ── Kopf und Maske ─────────────────────────────────────────────────────────
// Kopfmitte im Ursprung, Blick nach +z
export const gesicht = (x, y, z) => eins(ei(x, y, z, [0, 0.012, -0.006], [0.0860, 0.1120, 0.0980]), ei(x, y, z, [0, -0.052, 0.024], [0.0600, 0.0640, 0.0620]), 0.030);
const maske = (x, y, z) => {
  const ax = Math.abs(x); let d = gesicht(x, y, z) - 0.0050; d = eins(d, ei(ax, y, z, [0.046, -0.020, 0.058], [0.030, 0.021, 0.028]), 0.014); d = eins(d, ei(x, y, z, [0, -0.066, 0.066], [0.034, 0.038, 0.034]), 0.016); d = eins(d, kegel(x, y, z, [0, 0.030, 0.090], [0, -0.040, 0.105], 0.0055, 0.0100), 0.016);
  const pl = ax - (0.031 + 0.11 * klemm(-y - 0.028, -0.02, 0.09)); d -= 0.0026 * weich(-0.0006, 0.0012, pl) * weich(0.086, 0.080, ax); // aufgesetzte Wangenplatten
  if (z > 0.03) for (let i = 0; i < 5; i++) { const b = 0.0235 - i * 0.0026, sx = Math.max(Math.abs(ax - 0.0062 - b / 2) - b / 2 + 0.0015, 0), sy = Math.abs(y + 0.0455 + i * 0.0086 + 0.10 * (ax - 0.016)); d = Math.max(d, 0.0032 - Math.hypot(sx, sy) - Math.min(0, 0) - 0.0012); }
  d = Math.max(d, y - 0.004 - 0.024 * weich(0.046, 0.086, ax) + 0.006 * Math.exp(-Math.pow((ax - 0.036) / 0.020, 2)), -z - 0.004 - 0.35 * (y + 0.02)); const kamm = z < 0.02 ? 1 : Math.max(Math.hypot(x, gesicht(x, y, z) - 0.0022) - 0.0050, 0.006 - y, y - 0.116); return eins(d, kamm, 0.004);
};
let _kopf;
export function kopfForm() {
  if (_kopf) return _kopf; const tuch = (x, y, z) => gesicht(x, y, z) - 0.0012 * Math.sin(y * 210 + 3 * Math.sin(x * 26) + z * 30) * weich(-0.02, -0.09, y + 0.4 * z) - 0.0010 * Math.sin((x * 0.7 + y) * 130 + 2 * Math.sin(z * 40)) * weich(0.02, 0.07, y);
  const vorn = (f, x, y) => { let z = 0.18; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < 2e-4) break; z -= Math.max(d * 0.7, 1e-4); } return z; }, oben = [], kante = []; for (let i = 0; i <= 60; i++) { const x = (i / 60 - 0.5) * 0.166, ax = Math.abs(x), y = 0.0015 + 0.024 * weich(0.046, 0.086, ax) - 0.006 * Math.exp(-Math.pow((ax - 0.036) / 0.020, 2)); if (ax > 0.0075) (x < 0 ? oben : kante).push(V(x, y, vorn(maske, x, y - 0.0012) + 0.0004)); }
  return (_kopf = { kopf: netzAus(tuch, [-0.100, -0.128, -0.116], [0.100, 0.136, 0.106], 0.0040), maske: netzAus(maske, [-0.106, -0.132, -0.022], [0.106, 0.126, 0.128], 0.00145), oben, kante, maskeAt: (x, y) => vorn(maske, x, y), gurt: riemen(gesicht, V(0, 0.026, -0.008), V(1, 0, 0), V(0, 0.04, 1).normalize(), 0.017, 0.0030), gurt2: riemen(gesicht, V(0, 0.02, -0.02), V(0.0, 0.94, 0.34).normalize(), V(0, -0.34, 0.94).normalize(), 0.014, 0.0026) });
}
