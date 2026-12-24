// Stoffsimulation (XPBD): Umhang, Schulterkragen, Rock, Schal. Alles in Weltkoordinaten mit festem Zeitschritt.
// Jede Einstellung startet mit demselben Vorlauf, darum ergibt dieselbe Filmzeit immer dasselbe Bild.
import * as THREE from 'three';
import { rausch, klemm } from './kern.js';

export class Bahn {
  // nu × nv Felder; breite(v) = Stoffbreite in Metern, lang(u) = Länge der Spalte; Reihe 0 ist festgenäht.
  // stark = Dicke des gezeichneten Stoffs, zier(u, v) = feste Falten und Raffungen in Metern, feiner als die Simulation
  constructor({ nu, nv, breite, lang, fein = 2, steif = 1, wind = 1, dick = 0.012, last = 1, stark = 0.0036, zier = null }) {
    Object.assign(this, { nu, nv, sp: nu + 1, wind, dick, last }); const n = this.n = (nu + 1) * (nv + 1);
    this.p = new Float64Array(n * 3); this.q = new Float64Array(n * 3); this.a = new Float64Array(n * 3); this.anker0 = new Float64Array((nu + 1) * 3); this.anker = new Float64Array((nu + 1) * 3); this.nah = new Float64Array(n);
    // Verbindungen: [i, j, Ruhelänge, Nachgiebigkeit]
    const I = [], J = [], L = [], K = []; const id = (i, j) => j * (nu + 1) + i, lu = (j) => breite(j / nv) / nu, lv = (i) => lang(i / nu) / nv; const zu = (a, b, l, k) => { I.push(a); J.push(b); L.push(l); K.push(k); };
    for (let j = 1; j <= nv; j++) for (let i = 0; i <= nu; i++) zu(id(i, j - 1), id(i, j), Math.hypot(lv(i), (lu(j) - lu(j - 1)) * (i - nu / 2) * 0), 0);
    for (let j = 1; j <= nv; j++) for (let i = 0; i < nu; i++) zu(id(i, j), id(i + 1, j), lu(j), 2e-6);
    for (let j = 1; j <= nv; j++) for (let i = 0; i < nu; i++) { const d = Math.hypot(lv(i), (lu(j) + lu(j - 1)) / 2); zu(id(i, j - 1), id(i + 1, j), d, 4e-5); zu(id(i + 1, j - 1), id(i, j), d, 4e-5); }
    for (let j = 1; j <= nv; j++) for (let i = 0; i < nu - 1; i++) zu(id(i, j), id(i + 2, j), lu(j) * 2, 6e-4 / steif);
    for (let j = 2; j <= nv; j++) for (let i = 0; i <= nu; i++) zu(id(i, j - 2), id(i, j), lv(i) * 2, 3e-4 / steif);
    this.I = Int32Array.from(I); this.J = Int32Array.from(J); this.L = Float64Array.from(L); this.K = Float64Array.from(K); this.lv = lv;
    // Zeichennetz: feiner als die Simulation, per Catmull-Rom geglättet; außen und innen je eine Lage, am Rand verbunden
    const mu = this.mu = nu * fein, mv = this.mv = nv * fein, m = this.m2 = (mu + 1) * (mv + 1), g = this.g = new THREE.BufferGeometry(), uv = new Float32Array(m * 4), la = new Float32Array(m * 2), idx = [], B = mu + 1; this.fein = fein; this.stark = stark; this.z = new Float64Array(m * 3); this.zw = new Float64Array(B * (nv + 1) * 3); this.aus = new Float32Array(m * 6); this.zi = zier && new Float32Array(m);
    for (let j = 0; j <= mv; j++) for (let i = 0; i <= mu; i++) { const k = j * B + i; uv[k * 2] = uv[(k + m) * 2] = i / mu; uv[k * 2 + 1] = uv[(k + m) * 2 + 1] = j / mv; la[k + m] = 1; if (zier) this.zi[k] = zier(i / mu, j / mv); if (i < mu && j < mv) idx.push(k, k + B, k + 1, k + 1, k + B, k + B + 1, k + m, k + m + 1, k + m + B, k + m + 1, k + m + B + 1, k + m + B); }
    const kante = (a, b) => idx.push(a, b, a + m, b, b + m, a + m); for (let i = 0; i < mu; i++) { kante(i, i + 1); kante(mv * B + i + 1, mv * B + i); } for (let j = 0; j < mv; j++) { kante((j + 1) * B, j * B); kante(j * B + mu, (j + 1) * B + mu); }
    g.setAttribute('position', new THREE.BufferAttribute(this.aus, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aLage', new THREE.BufferAttribute(la, 1)); g.setIndex(idx);
    this.gew = []; for (let f = 0; f < fein; f++) { const t = f / fein, t2 = t * t, t3 = t2 * t; this.gew.push([-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2]); }
  }
  netz(material) { const m = this.m = new THREE.Mesh(this.g, material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
  start(f) { const o = [0, 0, 0]; for (let j = 0; j <= this.nv; j++) for (let i = 0; i <= this.nu; i++) { f(i / this.nu, j / this.nv, o); const k = (j * this.sp + i) * 3; for (let c = 0; c < 3; c++) this.p[k + c] = this.q[k + c] = o[c]; } for (let i = 0; i < this.anker.length; i++) this.anker0[i] = this.anker[i]; this.ruhe = 90; }
  // kap: Kapseln [ax,ay,az,bx,by,bz (vorher), ax…bz (jetzt), r, Zugabe für äußere Lagen (weit)]; wind: Vektor in m/s; boden(x,z)
  schritt(dt, sub, kap, wind, boe, t, boden) {
    const { p, q, a, n, sp, nu, nv, I, J, L, K } = this, h = dt / sub; if (this.hAlt && this.hAlt !== h) { const r = h / this.hAlt; for (let i = 0; i < n * 3; i++) q[i] = p[i] - (p[i] - q[i]) * r; } this.hAlt = h; const wx0 = wind.x, wy0 = wind.y, wz0 = wind.z, wl = Math.hypot(wx0, wy0, wz0);
    // Kräfte: Schwerkraft und Winddruck auf die Fläche
    for (let j = 1; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = (j * sp + i) * 3, l = i ? k - 3 : k, r = i < nu ? k + 3 : k, o = k - sp * 3, u = j < nv ? k + sp * 3 : k;
      const ex = p[r] - p[l], ey = p[r + 1] - p[l + 1], ez = p[r + 2] - p[l + 2], fx = p[u] - p[o], fy = p[u + 1] - p[o + 1], fz = p[u + 2] - p[o + 2];
      let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const nl = Math.hypot(nx, ny, nz) + 1e-9; nx /= nl; ny /= nl; nz /= nl;
      const X = p[k], Y = p[k + 1], Z = p[k + 2], g1 = rausch(t * 1.7 - X * 0.9 + 40, Y * 1.1 + Z * 0.9 + 60) * 2 - 1, g2 = rausch(t * 3.1 + Z * 1.7 + 90, Y * 2.1 - X * 1.3 + 20) * 2 - 1, g3 = rausch(t * 2.3 + X * 1.9 + 10, Z * 2 + Y + 130) * 2 - 1;
      const s = 1 + boe * (0.55 * g1 + 0.35 * g2), q2 = boe * wl * 0.45; const vx = wx0 * s + q2 * g2 - (X - q[k]) / h, vy = wy0 * s + q2 * 0.5 * g3 - (Y - q[k + 1]) / h, vz = wz0 * s + q2 * g3 - (Z - q[k + 2]) / h;
      const vn = nx * vx + ny * vy + nz * vz, vl = Math.min(Math.hypot(vx, vy, vz), 14), d = klemm(vn * (0.7 + 0.75 * vl) * this.wind, -120, 120); a[k] = nx * d + vx * 0.25; a[k + 1] = ny * d + vy * 0.25 - 9.81 * this.last; a[k + 2] = nz * d + vz * 0.25;
    }
    const still = this.ruhe-- > 0, h2 = h * h, dm = still ? 0.95 : Math.exp(-1.8 * h), mx = (still ? 1.1 : 5.5) * h, // die ersten Schritte legen den Stoff gedämpft an den Körper
       nk = kap.length, kp = this.kp ||= new Float64Array(64 * 9), dick = this.dick;
    for (let s = 1; s <= sub; s++) {
      const f = s / sub;
      for (let i = sp * 3; i < n * 3; i++) { const v = (p[i] - q[i]) * dm; q[i] = p[i]; p[i] += (v > mx ? mx : v < -mx ? -mx : v) + a[i] * h2; }
      for (let i = 0; i < sp * 3; i++) { q[i] = p[i]; p[i] = this.anker0[i] + (this.anker[i] - this.anker0[i]) * f; }
      for (let c = 0; c < I.length; c++) { const i = I[c] * 3, j = J[c] * 3, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12, wi = i < sp * 3 ? 0 : 1, wj = j < sp * 3 ? 0 : 1; if (!(wi + wj)) continue; const e = (l - L[c]) / (l * (wi + wj + K[c] / h2)); if (wi) { p[i] += dx * e; p[i + 1] += dy * e; p[i + 2] += dz * e; } if (wj) { p[j] -= dx * e; p[j + 1] -= dy * e; p[j + 2] -= dz * e; } }
      // Kein Punkt weiter von seiner Naht weg, als der Stoff lang ist
      for (let i = 0; i < sp; i++) { const lv = this.lv(i / nu) * 1.015, A = i * 3; for (let j = 3; j <= nv; j++) { const k = (j * sp + i) * 3, dx = p[k] - p[A], dy = p[k + 1] - p[A + 1], dz = p[k + 2] - p[A + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz), m = lv * j; if (l > m) { const e = 1 - m / l; p[k] -= dx * e; p[k + 1] -= dy * e; p[k + 2] -= dz * e; } } }
      // Körper
      for (let c = 0; c < nk; c++) { const w = kap[c], o = c * 9; for (let i = 0; i < 6; i++) kp[o + i] = w[i] + (w[i + 6] - w[i]) * f; for (let i = 0; i < 3; i++) kp[o + 3 + i] -= kp[o + i]; kp[o + 6] = w[12] + dick + (this.weit ? w[13] || 0 : 0); kp[o + 7] = 1 / (kp[o + 3] ** 2 + kp[o + 4] ** 2 + kp[o + 5] ** 2 + 1e-9); }
      for (let k = sp * 3; k < n * 3; k += 3) {
        for (let c = 0; c < nk; c++) {
          const o = c * 9; let dx = p[k] - kp[o], dy = p[k + 1] - kp[o + 1], dz = p[k + 2] - kp[o + 2]; const bx = kp[o + 3], by = kp[o + 4], bz = kp[o + 5]; let u = (dx * bx + dy * by + dz * bz) * kp[o + 7]; u = u < 0 ? 0 : u > 1 ? 1 : u; dx -= bx * u; dy -= by * u; dz -= bz * u;
          const r = kp[o + 6], d2 = dx * dx + dy * dy + dz * dz; if (d2 < r * r) { const d = Math.sqrt(d2) + 1e-9, e = (r - d) / d, w = kap[c]; p[k] += dx * e; p[k + 1] += dy * e; p[k + 2] += dz * e;
            // Reibung gegen die Bewegung des Körpers
            const nx = dx / d, ny = dy / d, nz = dz / d; let vx = p[k] - q[k] - ((w[6] - w[0]) * (1 - u) + (w[9] - w[3]) * u) / sub, vy = p[k + 1] - q[k + 1] - ((w[7] - w[1]) * (1 - u) + (w[10] - w[4]) * u) / sub, vz = p[k + 2] - q[k + 2] - ((w[8] - w[2]) * (1 - u) + (w[11] - w[5]) * u) / sub; const vn = vx * nx + vy * ny + vz * nz; q[k] += (vx - nx * vn) * 0.22; q[k + 1] += (vy - ny * vn) * 0.22; q[k + 2] += (vz - nz * vn) * 0.22; }
        }
      }
      for (let k = sp * 3; k < n * 3; k += 3) { const b = this.nah[k / 3] + 0.012; if (p[k + 1] < b) { p[k + 1] = b; q[k] += (p[k] - q[k]) * 0.35; q[k + 2] += (p[k + 2] - q[k + 2]) * 0.35; q[k + 1] = Math.max(q[k + 1], b - 0.002); } }
    }
    for (let i = 0; i < sp * 3; i++) this.anker0[i] = this.anker[i];
    for (let k = 0; k < n; k++) this.nah[k] = boden ? (p[k * 3 + 1] - this.tief < 0.9 ? boden(p[k * 3], p[k * 3 + 2]) : -1e9) : -1e9;
  }
  male(inv) { // Welt → lokal, glätten, Normalen
    const { nu, nv, sp, mu, mv, fein, p, z, zw, gew } = this, e = inv.elements; const kl = (i, m) => (i < 0 ? 0 : i > m ? m : i);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= mu; i++) { const b = Math.min(Math.floor(i / fein), nu), f = i - b * fein, g = gew[f], o = (j * (mu + 1) + i) * 3, A = (j * sp + kl(b - 1, nu)) * 3, B = (j * sp + b) * 3, C = (j * sp + kl(b + 1, nu)) * 3, D = (j * sp + kl(b + 2, nu)) * 3; for (let c = 0; c < 3; c++) zw[o + c] = p[A + c] * g[0] + p[B + c] * g[1] + p[C + c] * g[2] + p[D + c] * g[3]; }
    const w = (mu + 1) * 3;
    for (let j = 0; j <= mv; j++) { const b = Math.min(Math.floor(j / fein), nv), g = gew[j - b * fein], A = kl(b - 1, nv) * w, B = b * w, C = kl(b + 1, nv) * w, D = kl(b + 2, nv) * w; for (let i = 0; i <= mu; i++) { const o = i * 3, k = j * w + o; const X = zw[A + o] * g[0] + zw[B + o] * g[1] + zw[C + o] * g[2] + zw[D + o] * g[3], Y = zw[A + o + 1] * g[0] + zw[B + o + 1] * g[1] + zw[C + o + 1] * g[2] + zw[D + o + 1] * g[3], Z = zw[A + o + 2] * g[0] + zw[B + o + 2] * g[1] + zw[C + o + 2] * g[2] + zw[D + o + 2] * g[3]; z[k] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; z[k + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; z[k + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14]; } }
    const B = mu + 1, A = this.aus, M = this.m2, h = this.stark / 2; for (let j = 0; j <= mv; j++) for (let i = 0; i <= mu; i++) {
      const k = j * B + i, l = (i ? k - 1 : k) * 3, r = (i < mu ? k + 1 : k) * 3, o = (j ? k - B : k) * 3, u = (j < mv ? k + B : k) * 3, ex = z[u] - z[o], ey = z[u + 1] - z[o + 1], ez = z[u + 2] - z[o + 2], fx = z[r] - z[l], fy = z[r + 1] - z[l + 1], fz = z[r + 2] - z[l + 2]; let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const n = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-12); nx *= n; ny *= n; nz *= n;
      const x = this.zi ? this.zi[k] : 0, a = k * 3, b = (k + M) * 3; A[a] = z[a] + nx * (x + h); A[a + 1] = z[a + 1] + ny * (x + h); A[a + 2] = z[a + 2] + nz * (x + h); A[b] = z[a] + nx * (x - h); A[b + 1] = z[a + 1] + ny * (x - h); A[b + 2] = z[a + 2] + nz * (x - h);
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
}

// Lagen trennen: Punkte von a bleiben außerhalb (h > 0) oder innerhalb (h < 0) der Fläche b. ort(u, v) → ungefähre Stelle [u, v] auf b
export function lage(a, b, h, ort, ru = 4, rv = 3, welt = null) { // welt: Matrix der Figur, ihre Mitte sagt, wo außen ist
  const mx = welt.elements[12], mz = welt.elements[14], A = a.p, Q = a.q, B = b.p, sp = b.sp, nu = b.nu, nv = b.nv;
  for (let j = 1; j <= a.nv; j++) for (let i = 0; i <= a.nu; i++) {
    const k = (j * a.sp + i) * 3, x = A[k], y = A[k + 1], z = A[k + 2], [u, v] = ort(i / a.nu, j / a.nv), ci = Math.round(u * nu), cj = Math.round(v * nv); let m = 0.02, bi = -1, bj = 0;
    for (let d = Math.max(0, cj - rv); d <= Math.min(nv, cj + rv); d++) for (let e = Math.max(0, ci - ru); e <= Math.min(nu, ci + ru); e++) { const o = (d * sp + e) * 3, dx = x - B[o], dy = y - B[o + 1], dz = z - B[o + 2], l = dx * dx + dy * dy + dz * dz; if (l < m) { m = l; bi = e; bj = d; } }
    if (bi < 1 || bi >= nu) continue; const o = (bj * sp + bi) * 3, l = o - 3, r = o + 3, q = bj ? o - sp * 3 : o, w = bj < nv ? o + sp * 3 : o, ex = B[w] - B[q], ey = B[w + 1] - B[q + 1], ez = B[w + 2] - B[q + 2], fx = B[r] - B[l], fy = B[r + 1] - B[l + 1], fz = B[r + 2] - B[l + 2];
    let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const n = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-12); nx *= n; ny *= n; nz *= n; if ((B[o] - mx) * nx + (B[o + 2] - mz) * nz < 0) continue; const s = (x - B[o]) * nx + (y - B[o + 1]) * ny + (z - B[o + 2]) * nz, d = h > 0 ? klemm(h - s, 0, 0.006) : klemm(h - s, -0.006, 0); if (!d) continue;
    A[k] += nx * d; A[k + 1] += ny * d; A[k + 2] += nz * d; Q[k] += nx * d * 0.9; Q[k + 1] += ny * d * 0.9; Q[k + 2] += nz * d * 0.9;
  }
}
