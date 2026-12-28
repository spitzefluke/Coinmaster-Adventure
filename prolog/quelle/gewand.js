// Gewand: Ärmel und Hosenbeine mit Knitterfalten, Kapuze mit Saum und Futter, gewickelter Schal, Kordeln.
import * as THREE from 'three';
import { V, mix, weich, klemm, rausch, fbm } from './kern.js';

export const Netz = { aus: false }; // Vorlauf und Rechenschritte brauchen nur das Skelett
export const wulst = (x) => Math.pow(Math.abs(Math.sin(x)), 0.75); // runder Faltenrücken, scharfes Tal
const netz = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; return x; };

export class Schlauch { // Schlauch entlang einer Kurve (Beine, Ärmel, Riemen, Kordeln)
  constructor(material, ringe = 18, seg = 14, seed = 1) {
    this.n = ringe; this.s = seg; this.seed = seed; const g = this.g = new THREE.BufferGeometry(), idx = [], uv = new Float32Array(ringe * (seg + 1) * 2); this.p = new Float32Array(ringe * (seg + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    for (let i = 0; i < ringe; i++) for (let j = 0; j <= seg; j++) { uv[(i * (seg + 1) + j) * 2] = j / seg; uv[(i * (seg + 1) + j) * 2 + 1] = i / (ringe - 1); if (i < ringe - 1 && j < seg) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); this.m = netz(g, material);
  }
  // o: innen (Richtung zur Innenseite des Gelenks), beuge (0–1), ort (Lage des Gelenks auf der Kurve), falte (Grundknitter)
  setze(punkte, radius, { innen = null, beuge = 0, ort = 0.5, falte = 0 } = {}) {
    if (Netz.aus) return; const k = new THREE.CatmullRomCurve3(punkte, false, 'centripetal'), p = V(), t = V(), a = V(), b = V(), S = this.seed; let o = 0; k.getTangent(0, t); a.crossVectors(t, innen || V(0.3, 0.2, 1)); if (a.lengthSq() < 1e-6) a.crossVectors(t, V(1, 0.1, 0)); a.normalize();
    for (let i = 0; i < this.n; i++) {
      const f = i / (this.n - 1); k.getPoint(f, p); k.getTangent(f, t); a.addScaledVector(t, -a.dot(t)).normalize(); b.crossVectors(t, a); const r = radius(f), g = beuge * Math.exp(-Math.pow((f - ort) / 0.17, 2)), ia = innen ? a.dot(innen) : 0, ib = innen ? b.dot(innen) : 0;
      for (let j = 0; j <= this.s; j++) {
        const w = j / this.s * Math.PI * 2, c = Math.cos(w), s = Math.sin(w); let q = r;
        if (falte) q += r * falte * ((rausch(c * 1.4 + 5 + S, s * 1.4 + f * 9) - 0.5) * 1.1 + 0.55 * (wulst(f * 23 + 2.2 * c + 1.4 * s + 3 * rausch(f * 6 + S, c + 3)) - 0.6));
        if (g > 0.01) { const nach = ia * c + ib * s; q += r * g * (weich(-0.1, 1, nach) * (0.26 * wulst(f * 62 + 1.1 * s) - 0.10) - 0.05 * weich(0, 1, -nach) + 0.13 * (1 - Math.abs(nach)) * (wulst((f - ort) * 30 + (s > 0 ? 1.9 : -1.9) * nach + 0.6) - 0.5)); }
        this.p[o++] = p.x + (a.x * c + b.x * s) * q; this.p[o++] = p.y + (a.y * c + b.y * s) * q; this.p[o++] = p.z + (a.z * c + b.z * s) * q;
      }
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); const n = this.g.attributes.normal, l = this.s; for (let i = 0; i < this.n; i++) { const x = i * (l + 1), y = x + l; for (const q of ['X', 'Y', 'Z']) { const m = (n['get' + q](x) + n['get' + q](y)) / 2; n['set' + q](x, m); n['set' + q](y, m); } }
  }
}
export class Tuch { // Fläche f(u,v) → Punkt
  constructor(material, nu, nv) {
    this.nu = nu; this.nv = nv; const g = this.g = new THREE.BufferGeometry(), n = (nu + 1) * (nv + 1), idx = [], uv = new Float32Array(n * 2); this.p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; if (i < nu && j < nv) idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); this.m = netz(g, material);
  }
  setze(f) { if (Netz.aus) return; let o = 0; const q = V(); for (let j = 0; j <= this.nv; j++) for (let i = 0; i <= this.nu; i++) { f(i / this.nu, j / this.nv, q); this.p[o++] = q.x; this.p[o++] = q.y; this.p[o++] = q.z; } this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); }
}

// ── Kapuze ─────────────────────────────────────────────────────────────────
// Rippen von der Öffnung (v = 0) bis zur Naht am Hinterkopf (v = 1), je halber Bogen: Fuß, Wange, Schläfe, Scheitel (Kopfkoordinaten)
const RIPPEN = [
  [[0.046, -0.176, 0.090], [0.166, -0.120, 0.070], [0.122, 0.158, 0.122], [0, 0.104, 0.170]],
  [[0.076, -0.176, 0.054], [0.156, -0.092, 0.040], [0.122, 0.196, 0.076], [0, 0.166, 0.098]],
  [[0.088, -0.176, 0.004], [0.154, -0.080, -0.002], [0.116, 0.214, 0.000], [0, 0.186, 0.004]],
  [[0.080, -0.176, -0.042], [0.150, -0.092, -0.060], [0.110, 0.158, -0.108], [0, 0.146, -0.108]],
  [[0.050, -0.174, -0.078], [0.132, -0.120, -0.120], [0.086, 0.046, -0.186], [0, 0.036, -0.190]],
  [[0.000, -0.170, -0.090], [0.000, -0.140, -0.134], [0.000, -0.100, -0.176], [0, -0.062, -0.186]],
];
const rippe = (v, k, c) => { const n = RIPPEN.length - 1, x = klemm(v, 0, 1) * n, i = Math.min(Math.floor(x), n - 1), f = x - i, P = (j) => (j < 0 ? 2 * RIPPEN[0][k][c] - RIPPEN[1][k][c] : j > n ? 2 * RIPPEN[n][k][c] - RIPPEN[n - 1][k][c] : RIPPEN[j][k][c]), a = P(i - 1), b = P(i), d = P(i + 1), e = P(i + 2); return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - 3 * d + e - a) * f * f * f); };
export class Kapuze {
  constructor(material, nu = 132, nv = 60) {
    const grund = (u, v, q) => { const s = klemm(1 - Math.abs(2 * u - 1)), t = 1 - s, w = [t * t * t, 3 * t * t * s, 3 * t * s * s, s * s * s], e = [0, 0, 0]; for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) e[c] += w[k] * rippe(v, k, c); return q.set(u < 0.5 ? -e[0] : e[0], e[1], e[2]); };
    // Falten: Bögen hinter dem Kiefer, Zug vom Scheitel nach hinten unten, Stauchung im Nacken
    const falte = (u, v) => { const s = 1 - Math.abs(2 * u - 1), sg = u < 0.5 ? -1 : 1, r = rausch(v * 5 + 3 + sg, s * 4 + 7), r2 = rausch(v * 3 + 11, s * 3 + 2 + sg * 2); return weich(0.05, 0.34, s) * (0.0140 * weich(0.66, 0.12, s) * weich(0.10, 0.42, v) * (wulst(v * 17 + s * 4.2 + 2.4 * r + sg * 0.5) - 0.62) + 0.0105 * weich(0.30, 0.75, s) * weich(0.34, 0.66, v) * (wulst(v * 10 - s * 5.5 + 2.6 * r2 + sg * 0.8) - 0.62) + 0.0100 * weich(0.50, 0.10, s) * weich(0.55, 0.9, v) * (wulst(s * 21 + 1.8 * r) - 0.6) + 0.012 * weich(0.05, 0.3, v) * (fbm(u * 7 + 3, v * 5 + 9, 3) - 0.45)); };
    const rows = []; for (let j = 0; j <= nv; j++) rows.push([Math.pow(1 - j / nv, 1.35), 1, 0]); for (let k = 1; k < 6; k++) rows.push([0, Math.cos(k / 6 * Math.PI), Math.sin(k / 6 * Math.PI)]); for (let j = 0; j <= nv; j++) rows.push([Math.pow(j / nv, 1.35), -1, 0]);
    const B = nu + 1, n = B * rows.length, H = this.H = new Float32Array(n * 3), N = this.N = new Float32Array(n * 3), K = this.K = new Float32Array(n * 3), uv = new Float32Array(n * 2), la = new Float32Array(n), idx = [], a = V(), b = V(), c = V(), d = V(), nn = V(), e = 0.004; this.n = n;
    rows.forEach(([v, off, vor], j) => { for (let i = 0; i <= nu; i++) {
      const u = i / nu, k = j * B + i, v0 = Math.min(Math.max(v, 0.002), 0.985), u0 = klemm(u, 0.012, 0.988); grund(u, v, a); grund(u0 + e, v0, b); grund(u0 - e, v0, c); b.sub(c); grund(u0, v0 + e, c); grund(u0, v0 - e, d); c.sub(d); nn.crossVectors(b, c).normalize(); if (nn.dot(V(a.x, a.y - 0.02, a.z + 0.02)) < 0) nn.negate();
      const h = 0.0017 + 0.0034 * Math.exp(-Math.pow(v / 0.034, 2)), rand = c.normalize().negate(); a.addScaledVector(nn, falte(u, v) + off * h).addScaledVector(rand, vor * h); const s = 1 - Math.abs(2 * u - 1);
      H.set([a.x, a.y, a.z], k * 3); N.set([nn.x, nn.y, nn.z], k * 3); K.set([weich(-0.030, -0.160, a.y), Math.pow(v, 1.3) * (0.35 + 0.65 * weich(0.1, 0.8, s)), Math.exp(-Math.pow(v / 0.16, 2)) * weich(0.05, 0.5, s)], k * 3); uv.set([u, v], k * 2); la[k] = off < 0 ? 1 : 0;
      if (i < nu && j < rows.length - 1) idx.push(k, k + 1, k + B, k + 1, k + B + 1, k + B); } });
    const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aLage', new THREE.BufferAttribute(la, 1)); g.setIndex(idx); this.m = netz(g, material);
  }
  // M: Kopf, T: Hals und Schultern (Matrizen); der untere Rand bleibt auf den Schultern liegen, der obere dreht mit
  setze(M, T, { nachG = 0, nachN = 0, wind = V(), flatter = 0, t = 0 } = {}) {
    if (Netz.aus) return; const { H, N, K, p } = this, m = M.elements, q = T.elements;
    for (let i = 0; i < this.n; i++) {
      const o = i * 3, w = K[o], kn = K[o + 1], ra = K[o + 2]; let x = H[o], y = H[o + 1], z = H[o + 2]; const f = ra * flatter * (0.0055 * Math.sin(t * 9.3 + x * 26) + 0.0035 * Math.sin(t * 15.1 - x * 41 + 2)) + kn * flatter * 0.004 * Math.sin(t * 6.7 + y * 24 + x * 12);
      x += N[o] * f + kn * (-nachG * 0.11 + wind.x * 0.10); y += N[o + 1] * f + kn * (nachN * 0.07 - 0.02 * Math.abs(nachG)); z += N[o + 2] * f + kn * wind.z * 0.05 + ra * (wind.z * 0.02 - nachN * 0.03); const tx = x, ty = y + 0.155, tz = z + 0.030, r = 1 - w;
      p[o] = r * (m[0] * x + m[4] * y + m[8] * z + m[12]) + w * (q[0] * tx + q[4] * ty + q[8] * tz + q[12]); p[o + 1] = r * (m[1] * x + m[5] * y + m[9] * z + m[13]) + w * (q[1] * tx + q[5] * ty + q[9] * tz + q[13]); p[o + 2] = r * (m[2] * x + m[6] * y + m[10] * z + m[14]) + w * (q[2] * tx + q[6] * ty + q[10] * tz + q[14]);
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
}

// ── Schal, mehrfach um den Hals gewickelt ──────────────────────────────────
// lose: [{ rx, rz, y, vorn, kipp, dreh, cr, cy, s }]; Falten laufen entlang der Schlinge. Halskoordinaten.
export function schalForm(lose, nu = 170, nv = 44) {
  const p = [], uv = [], idx = []; for (const l of lose) {
    const o = p.length / 3; for (let i = 0; i <= nu; i++) {
      const a = i / nu * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a), vo = Math.pow(Math.max(0, ca), 1.4), eng = 1 + 0.13 * Math.sin(a * 2 + l.s) + 0.08 * Math.sin(a * 5 + l.s * 3); const cx = sa * l.rx, cy = l.y + l.kipp * Math.sin(a + l.dreh) - l.vorn * vo, cz = ca * l.rz + 0.014 * vo;
      for (let j = 0; j <= nv; j++) { const b = j / nv * Math.PI * 2, n1 = rausch(sa * 1.8 + l.s * 7 + 9, ca * 1.8 + 4), n2 = rausch(sa * 4 + Math.cos(b) + 20, ca * 4 + Math.sin(b) + l.s * 5), k = (1 + 0.30 * (wulst(b * 2.5 + a * l.s + 2.6 * n1) - 0.62) * (0.6 + 0.8 * n1) + 0.20 * (n2 - 0.5)) * eng, r = Math.cos(b) * l.cr * k; p.push(cx + sa * r, cy + Math.sin(b) * l.cy * k - 0.10 * Math.max(0, r) * vo, cz + ca * r); uv.push(j / nv, i / nu * 6); if (i < nu && j < nv) { const q = o + i * (nv + 1) + j; idx.push(q, q + nv + 1, q + 1, q + 1, q + nv + 1, q + nv + 2); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aLage', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3), 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ── Kordel: hängende Kette aus Punkten in Weltkoordinaten ──────────────────
export class Schnur {
  constructor(material, metall, laenge, n = 8, r = 0.0032) { this.n = n; this.l = laenge / (n - 1); this.r = r; this.w = new THREE.Group(); this.s = new Schlauch(material, 30, 8); this.w.add(this.s.m); this.e = netz(new THREE.LatheGeometry([[0, 0], [0.0036, 0], [0.0052, -0.004], [0.0046, -0.010], [0.0062, -0.024], [0.0028, -0.031], [0, -0.032]].map((q) => new THREE.Vector2(...q)), 14), metall); this.w.add(this.e); this.p = null; }
  neu() { this.p = null; }
  schritt(dt, a, wind, kap, unruhe, t) { // a: Aufhängung
    if (!this.p) { this.p = []; for (let i = 0; i < this.n; i++) this.p.push({ x: a.clone().add(V(0, -i * this.l, 0)), q: a.clone().add(V(0, -i * this.l, 0)) }); } const N = 3, h = dt / N, d = V(), b = V(), c = V();
    for (let s = 0; s < N; s++) {
      for (let i = 1; i < this.n; i++) { const e = this.p[i], v = d.copy(e.x).sub(e.q).multiplyScalar(1 - 2.2 * h); e.q.copy(e.x); const g = 1 + unruhe * (rausch(t * 2.6 + i * 0.2, 7 + a.x) * 2 - 1); e.x.add(v).add(b.set(wind.x * 2.4 * g, -9.81, wind.z * 2.4 * g).multiplyScalar(h * h)); }
      this.p[0].x.copy(a); for (let k = 0; k < 4; k++) for (let i = 1; i < this.n; i++) { const A = this.p[i - 1].x, B = this.p[i].x; d.copy(B).sub(A); const l = d.length() || 1e-6, e = (l - this.l) / l; if (i === 1) B.addScaledVector(d, -e); else { B.addScaledVector(d, -e / 2); A.addScaledVector(d, e / 2); } }
      for (let i = 1; i < this.n; i++) { const x = this.p[i].x; for (const w of kap) { b.set(w[9] - w[6], w[10] - w[7], w[11] - w[8]); c.set(x.x - w[6], x.y - w[7], x.z - w[8]); const u = klemm(c.dot(b) / (b.lengthSq() + 1e-9)); c.addScaledVector(b, -u); const l = c.length(), r = w[12] + 0.030; if (l < r) x.addScaledVector(c, (r - l) / (l + 1e-9)); } }
    }
  }
  male(inv) { if (!this.p) return; const q = this.p.map((e) => e.x.clone().applyMatrix4(inv)); this.s.setze(q, () => this.r); const a = q[this.n - 1], b = q[this.n - 2]; this.e.position.copy(a); this.e.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }
}
