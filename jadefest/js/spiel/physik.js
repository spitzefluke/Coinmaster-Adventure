// Kollision und Bewegung der Spielfigur (nur für die Vorschau; in Roblox macht das der eigene Avatar).
// Maße wie in Roblox: Figur rund 5 Studs, WalkSpeed 16, JumpPower 50, Schwerkraft 196,2.
import { punkt } from '../bau.js';
const Z = 8, { abs, min, max, sqrt, hypot, floor } = Math;
const klemm = (v, h) => v < -h ? -h : v > h ? h : v;

export class Physik {
  constructor(plan) {
    this.k = []; this.raster = new Map(); this.stempel = 1;
    for (const t of plan.teile) if (t.koll && t.gruppe < 0) this.neu(t.form, t.cf, t.g, t);
  }
  neu(form, c, g, teil = null) {
    const f = form === 'e' ? 'k' : form, h = [g[0] / 2, g[1] / 2, g[2] / 2];
    const e = [0, 1, 2].map((i) => f === 'k' ? min(...h) : abs(c[3 + i * 3]) * h[0] + abs(c[4 + i * 3]) * h[1] + abs(c[5 + i * 3]) * h[2]);
    const o = { f, c, h, r: min(...h), an: true, t: teil, s: 0, y0: c[1] - e[1], y1: c[1] + e[1], x0: c[0] - e[0], x1: c[0] + e[0], z0: c[2] - e[2], z1: c[2] + e[2], duenn: [...g].sort((a, b) => a - b)[1] < 1.7 };
    this.k.push(o);
    for (let x = floor(o.x0 / Z); x <= floor(o.x1 / Z); x++) for (let z = floor(o.z0 / Z); z <= floor(o.z1 / Z); z++) { const s = x * 4096 + z; let l = this.raster.get(s); if (!l) this.raster.set(s, l = []); l.push(o); }
    return o;
  }
  // alle Körper im Kasten
  nahe(x0, z0, x1, z1, y0, y1, fn) {
    const s = ++this.stempel;
    for (let x = floor(x0 / Z); x <= floor(x1 / Z); x++) for (let z = floor(z0 / Z); z <= floor(z1 / Z); z++) { const l = this.raster.get(x * 4096 + z); if (l) for (const o of l) if (o.s !== s && o.an) { o.s = s; if (o.y1 >= y0 && o.y0 <= y1 && o.x1 >= x0 && o.x0 <= x1 && o.z1 >= z0 && o.z0 <= z1) fn(o); } }
  }
  // Kugel gegen Körper: liefert Schubrichtung und Tiefe
  kugel(o, x, y, z, r, aus) {
    const c = o.c, h = o.h, dx = x - c[0], dy = y - c[1], dz = z - c[2];
    const a = c[3] * dx + c[6] * dy + c[9] * dz, b = c[4] * dx + c[7] * dy + c[10] * dz, d = c[5] * dx + c[8] * dy + c[11] * dz;
    let p, q, s, innen = false;
    if (o.f === 'k') { const l = hypot(a, b, d) || 1e-6; if (l >= o.r + r) return false; p = a / l; q = b / l; s = d / l; aus[3] = o.r + r - l; aus[0] = c[3] * p + c[4] * q + c[5] * s; aus[1] = c[6] * p + c[7] * q + c[8] * s; aus[2] = c[9] * p + c[10] * q + c[11] * s; return true; }
    if (o.f === 'z') { const l = hypot(b, d), R = h[1]; p = klemm(a, h[0]); if (l > R) { q = b / l * R; s = d / l * R; } else { q = b; s = d; } innen = p === a && l <= R; if (innen) { const u = R - l, v = h[0] - abs(a); if (u < v) { aus[3] = u + r; p = 0; q = b / (l || 1e-6); s = d / (l || 1e-6); } else { aus[3] = v + r; p = a < 0 ? -1 : 1; q = s = 0; } } }
    else {
      p = klemm(a, h[0]); q = klemm(b, h[1]); s = klemm(d, h[2]); innen = p === a && q === b && s === d;
      let ny = 0, nz = 0, w = -1;
      if (o.f === 'w') { const l = hypot(h[1], h[2]); ny = h[2] / l; nz = -h[1] / l; w = b * ny + d * nz; if (q * ny + s * nz > 0) { innen = false; const e = b * ny + d * nz; q = klemm(b - e * ny, h[1]); s = klemm(d - e * nz, h[2]); } }
      if (innen) {
        const u = [h[0] - abs(a), h[1] - abs(b), h[2] - abs(d), o.f === 'w' ? -w : 1e9]; const i = u.indexOf(min(...u)); aus[3] = u[i] + r;
        if (i === 3) { p = 0; q = ny; s = nz; } else { p = i === 0 ? (a < 0 ? -1 : 1) : 0; q = i === 1 ? (b < 0 ? -1 : 1) : 0; s = i === 2 ? (d < 0 ? -1 : 1) : 0; }
      }
    }
    if (!innen) { const u = a - p, v = b - q, w = d - s, l = u * u + v * v + w * w; if (l >= r * r) return false; const e = sqrt(l) || 1e-6; aus[3] = r - e; p = u / e; q = v / e; s = w / e; }
    aus[0] = c[3] * p + c[4] * q + c[5] * s; aus[1] = c[6] * p + c[7] * q + c[8] * s; aus[2] = c[9] * p + c[10] * q + c[11] * s; return true;
  }
  // Strahl gegen einen Körper: Entfernung oder -1; Normale in this.n
  _strahl(o, ox, oy, oz, dx, dy, dz, L) {
    const c = o.c, h = o.h, X = ox - c[0], Y = oy - c[1], W = oz - c[2], n = this.n || (this.n = [0, 1, 0]);
    const a = [c[3] * X + c[6] * Y + c[9] * W, c[4] * X + c[7] * Y + c[10] * W, c[5] * X + c[8] * Y + c[11] * W], d = [c[3] * dx + c[6] * dy + c[9] * dz, c[4] * dx + c[7] * dy + c[10] * dz, c[5] * dx + c[8] * dy + c[11] * dz];
    let t0 = -1e9, t1 = 1e9, N = [0, 0, 0];
    if (o.f === 'k') { const b = a[0] * d[0] + a[1] * d[1] + a[2] * d[2], q = a[0] * a[0] + a[1] * a[1] + a[2] * a[2] - o.r * o.r, e = b * b - q; if (e < 0) return -1; t0 = -b - sqrt(e); if (t0 < 0 || t0 > L) return -1; N = [a[0] + d[0] * t0, a[1] + d[1] * t0, a[2] + d[2] * t0]; }
    else {
      const eben = (p, q, H, i, s) => { if (abs(q) < 1e-9) return abs(p) <= H; let u = (-H - p) / q, v = (H - p) / q, g = -1; if (u > v) { const w = u; u = v; v = w; g = 1; } if (u > t0) { t0 = u; N = [0, 0, 0]; N[i] = g * s; } if (v < t1) t1 = v; return t0 <= t1; };
      if (!eben(a[0], d[0], h[0], 0, 1)) return -1;
      if (o.f === 'z') { const R = h[1], A = d[1] * d[1] + d[2] * d[2], B = a[1] * d[1] + a[2] * d[2], C = a[1] * a[1] + a[2] * a[2] - R * R; if (A < 1e-9) { if (C > 0) return -1; } else { const e = B * B - A * C; if (e < 0) return -1; const u = (-B - sqrt(e)) / A, v = (-B + sqrt(e)) / A; if (u > t0) { t0 = u; N = [0, (a[1] + d[1] * u) / R, (a[2] + d[2] * u) / R]; } if (v < t1) t1 = v; if (t0 > t1) return -1; } }
      else { if (!eben(a[1], d[1], h[1], 1, 1) || !eben(a[2], d[2], h[2], 2, 1)) return -1; if (o.f === 'w') { const l = hypot(h[1], h[2]), ny = h[2] / l, nz = -h[1] / l, u = a[1] * ny + a[2] * nz, v = d[1] * ny + d[2] * nz; if (abs(v) < 1e-9) { if (u > 0) return -1; } else { const t = -u / v; if (v < 0) { if (t > t0) { t0 = t; N = [0, ny, nz]; } } else if (t < t1) t1 = t; if (t0 > t1) return -1; } } }
      if (t0 < 0 || t0 > L) return -1;
    }
    n[0] = c[3] * N[0] + c[4] * N[1] + c[5] * N[2]; n[1] = c[6] * N[0] + c[7] * N[1] + c[8] * N[2]; n[2] = c[9] * N[0] + c[10] * N[1] + c[11] * N[2]; const l = hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l; return t0;
  }
  // Boden unter einem Punkt: { y, n } oder null
  boden(x, z, von, bis, steil = .5) {
    let b = null; const l = this.raster.get(floor(x / Z) * 4096 + floor(z / Z)); if (!l) return null;
    for (const o of l) { if (!o.an || o.y0 > von || o.y1 < bis || o.x0 > x || o.x1 < x || o.z0 > z || o.z1 < z) continue; const t = this._strahl(o, x, von, z, 0, -1, 0, von - bis); if (t < 0) continue; const y = von - t; if (this.n[1] > steil && (!b || y > b.y)) b = { y, n: [...this.n], o }; }
    return b;
  }
  // Sichtstrahl (Kamera, Oni): Entfernung bis zum ersten Körper
  strahl(o, d, L, filter) {
    const s = ++this.stempel; let r = L; const n = Math.ceil(L / 4);
    for (let i = 0; i <= n; i++) { const x = o[0] + d[0] * L * i / n, z = o[2] + d[2] * L * i / n; if (i * L / n - 5 > r) break; for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) { const l = this.raster.get(floor((x + a * 2) / Z) * 4096 + floor((z + b * 2) / Z)); if (l) for (const k of l) if (k.s !== s && k.an) { k.s = s; if (filter && !filter(k)) continue; const t = this._strahl(k, o[0], o[1], o[2], d[0], d[1], d[2], r); if (t >= 0 && t < r) r = t; } } }
    return r;
  }
}

const RAND = [[0, 0], [.75, 0], [-.75, 0], [0, .75], [0, -.75]], STUFE = 1.75, aus = [0, 0, 0, 0];
export class Figur {
  constructor(phys) { this.ph = phys; this.p = [0, 0, 0]; this.v = [0, 0, 0]; this.boden = false; this.nass = false; this.sicher = [0, 0, 0]; this.sy = 0; this.blick = 0; this.luft = 0; this.wasserY = -1.6; this.seit = 0; }
  setze(p, ry = 0) { this.p = [...p]; this.v = [0, 0, 0]; this.sy = p[1]; this.blick = ry; this.sicher = [...p]; this.boden = false; this.luft = 0; }
  // wx, wz: gewünschte Geschwindigkeit in Studs/s; sprung: Taste gedrückt
  schritt(dt, wx, wz, sprung, kraft = 50) {
    const weg = hypot(this.v[0], this.v[1], this.v[2]) * dt, n = max(1, min(12, Math.ceil(max(weg / .45, dt / .012)))), h = dt / n; this.gelandet = false; this.gesprungen = false;
    for (let i = 0; i < n; i++) this._teil(h, wx, wz, sprung && i === 0, kraft);
    this.sy += (this.p[1] - this.sy) * (this.boden ? 1 - Math.exp(-dt * 18) : 1); if (abs(this.sy - this.p[1]) > 2.4) this.sy = this.p[1];
    if (this.boden && !this.nass && (this.seit += dt) > .25) { this.seit = 0; if (this.fest) this.sicher = [this.p[0], this.p[1], this.p[2]]; }
  }
  _teil(h, wx, wz, sprung, kraft) {
    const p = this.p, v = this.v, a = 1 - Math.exp(-h * (this.boden ? 13 : 5)); v[0] += (wx - v[0]) * a; v[2] += (wz - v[2]) * a;
    this.nass = p[1] < this.wasserY - 2.6 && p[1] > -9 && abs(p[0]) < 175 && p[2] > 30 && p[2] < 135;
    if (this.nass) { v[1] += (((this.wasserY - 3.4) - p[1]) * 26 - v[1] * 5) * h; v[0] *= 1 - 1.6 * h; v[2] *= 1 - 1.6 * h; if (sprung) { v[1] = 44; this.gesprungen = true; } }
    else if (this.boden || this.luft < .09) { if (sprung) { v[1] = kraft; this.boden = false; this.luft = 1; this.gesprungen = true; } }
    if (!this.boden && !this.nass) v[1] -= 196.2 * h; if (v[1] < -140) v[1] = -140; if (!this.boden) this.luft += h;
    p[0] += v[0] * h; p[2] += v[2] * h; if (!this.boden || v[1] > 0) p[1] += v[1] * h;
    // Wände: zwei Kugeln über der Schritthöhe
    for (let r = 0; r < 2; r++) {
      let hit = false;
      for (const hy of [STUFE + 1, 4.05]) this.ph.nahe(p[0] - 1, p[2] - 1, p[0] + 1, p[2] + 1, p[1] + hy - 1, p[1] + hy + 1, (o) => {
        if (!this.ph.kugel(o, p[0], p[1] + hy, p[2], 1, aus)) return; hit = true; let [x, y, z, t] = aus;
        if (y > .5 && !this.boden) { p[0] += x * t; p[1] += y * t; p[2] += z * t; if (v[1] < 0) v[1] *= .3; return; }
        if (y < -.5) { if (!this.boden) { p[1] += y * t; if (v[1] > 0) v[1] = 0; } else { const l = hypot(x, z) || 1; p[0] += x / l * t * .6; p[2] += z / l * t * .6; } return; }
        const l = hypot(x, z) || 1e-6; x /= l; z /= l; p[0] += x * t; p[2] += z * t; const s = v[0] * x + v[2] * z; if (s < 0) { v[0] -= s * x; v[2] -= s * z; }
      });
      if (!hit) break;
    }
    // Boden unter den Füßen
    if (v[1] <= .01 || this.boden) {
      let b = null, fest = 0; for (const [x, z] of RAND) { const t = this.ph.boden(p[0] + x, p[2] + z, p[1] + STUFE + .1, p[1] - (this.boden ? .9 : .08) - max(0, -v[1] * h)); if (t) { fest++; if (!b || t.y > b.y) b = t; } }
      this.fest = fest === 5 && b.n[1] > .97;
      if (b) { if (!this.boden) { this.gelandet = v[1] < -12; this.fall = v[1]; } p[1] = b.y; v[1] = 0; this.boden = true; this.luft = 0; this.auf = b.o; } else if (this.boden) { this.boden = false; this.luft = 0; }
    }
  }
}
export { punkt };
