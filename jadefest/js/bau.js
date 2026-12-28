// Bauplan: Baukasten aus Roblox-Grundformen.
// Jedes Bauteil hier ist in Roblox genau ein Part (Block, Zylinder, Kugel) oder WedgePart.
// Dieselbe Liste treibt die 3D-Vorschau (three.js, Instancing) und den Export als .rbxmx an.
//
// CF = [x, y, z, r00, r01, r02, r10, r11, r12, r20, r21, r22] – dieselbe Reihenfolge wie CFrame:GetComponents().
// Achsen wie in Roblox: +X rechts (Osten), +Y oben, -Z vorne (Norden).

export const RAD = Math.PI / 180;
export const cfId = () => [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];

// CFrame.Angles(rx, ry, rz) in Grad: Drehung um X, dann Y, dann Z (R = Rx · Ry · Rz) wie in Roblox
export function cf(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const a = Math.cos(rx * RAD), b = Math.sin(rx * RAD);
  const c = Math.cos(ry * RAD), d = Math.sin(ry * RAD);
  const e = Math.cos(rz * RAD), f = Math.sin(rz * RAD);
  return [x, y, z,
    c * e, -c * f, d,
    a * f + b * e * d, a * e - b * f * d, -b * c,
    b * f - a * e * d, b * e + a * f * d, a * c];
}
export function mul(A, B) {
  return [
    A[0] + A[3] * B[0] + A[4] * B[1] + A[5] * B[2],
    A[1] + A[6] * B[0] + A[7] * B[1] + A[8] * B[2],
    A[2] + A[9] * B[0] + A[10] * B[1] + A[11] * B[2],
    A[3] * B[3] + A[4] * B[6] + A[5] * B[9], A[3] * B[4] + A[4] * B[7] + A[5] * B[10], A[3] * B[5] + A[4] * B[8] + A[5] * B[11],
    A[6] * B[3] + A[7] * B[6] + A[8] * B[9], A[6] * B[4] + A[7] * B[7] + A[8] * B[10], A[6] * B[5] + A[7] * B[8] + A[8] * B[11],
    A[9] * B[3] + A[10] * B[6] + A[11] * B[9], A[9] * B[4] + A[10] * B[7] + A[11] * B[10], A[9] * B[5] + A[10] * B[8] + A[11] * B[11],
  ];
}
// Kehrwert (Drehung ist orthonormal)
export function inv(A) {
  const [x, y, z] = A;
  return [
    -(A[3] * x + A[6] * y + A[9] * z), -(A[4] * x + A[7] * y + A[10] * z), -(A[5] * x + A[8] * y + A[11] * z),
    A[3], A[6], A[9], A[4], A[7], A[10], A[5], A[8], A[11]];
}
export const punkt = (A, x, y, z) => [
  A[0] + A[3] * x + A[4] * y + A[5] * z,
  A[1] + A[6] * x + A[7] * y + A[8] * z,
  A[2] + A[9] * x + A[10] * y + A[11] * z];
export const richt = (A, x, y, z) => [A[3] * x + A[4] * y + A[5] * z, A[6] * x + A[7] * y + A[8] * z, A[9] * x + A[10] * y + A[11] * z];
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mitte: (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
};
export { V };
const ausAchsen = (p, r, u, b) => [p[0], p[1], p[2], r[0], u[0], b[0], r[1], u[1], b[1], r[2], u[2], b[2]];

// Block von Punkt a nach b: lokale Z-Achse zeigt entlang der Strecke
export function strecke(a, b, oben = [0, 1, 0]) {
  const d = V.sub(b, a), l = V.len(d) || 1e-6, back = V.norm(d);
  let right = V.cross(oben, back);
  if (V.len(right) < 1e-4) right = [1, 0, 0]; else right = V.norm(right);
  const up = V.cross(back, right);
  return { cf: ausAchsen(V.mitte(a, b), right, up, back), l };
}

// Weiche Kurve (Catmull-Rom) durch [x, z, breite]
export function kurve(P, n) {
  const r = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; r.push([0, 1, 2].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
  }
  r.push(P[P.length - 1].slice()); return r;
}

// Zufall mit Startwert: gleicher Aufbau bei jedem Laden und im Export
export function wuerfel(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const hex = (c) => typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c;
export function mische(a, b, t) {
  const p = (h) => { const n = parseInt(hex(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// ── Bauplan ──────────────────────────────────────────────────────────────────
// form: 'b' Block · 'w' Keil (WedgePart) · 'z' Zylinder (Achse X wie in Roblox) · 'k' Kugel · 'e' Ellipsoid (Block + SpecialMesh Kugel)
export class Bauplan {
  constructor(name = 'Welt', seed = 1) {
    this.name = name;
    this.teile = [];      // Bauteile
    this.gruppen = [];    // bewegte Gruppen
    this.lichter = [];    // Laternenlicht
    this.partikel = [];   // ParticleEmitter
    this.schilder = [];   // Text auf Flächen (SurfaceGui)
    this.punkte = {};     // benannte Orte (Quests, Figuren …)
    this.wasser = [];     // Fluss, Teiche, Wasserfälle
    this.ordnerPfad = [];
    this.cf = cfId();
    this.zufall = wuerfel(seed);
    this.gruppe = -1;
    this.std = {};
  }
  // Teilbau an einer Stelle: verschiebt und dreht alles darin
  an(x, y, z, ry, fn, rx = 0, rz = 0) {
    const alt = this.cf;
    this.cf = mul(alt, rx || rz ? mul(cf(x, y, z, 0, ry, 0), cf(0, 0, 0, rx, 0, rz)) : cf(x, y, z, 0, ry, 0));
    const r = fn(this);
    this.cf = alt;
    return r;
  }
  ordner(name, fn) { this.ordnerPfad.push(name); const r = fn(this); this.ordnerPfad.pop(); return r; }
  // Standard-Eigenschaften für alles darin, z. B. deko: { koll: false }
  mit(std, fn) { const alt = this.std; this.std = { ...alt, ...std }; const r = fn(this); this.std = alt; return r; }
  deko(fn) { return this.mit({ koll: false }, fn); }

  teil(form, c, sx, sy, sz, farbe, mat, o) {
    const p = { ...this.std, ...o };
    const t = {
      form, cf: mul(this.cf, c), g: [sx, sy, sz], farbe: hex(farbe), mat: mat || 'glatt',
      koll: p.koll !== false, gruppe: this.gruppe, pfad: this.ordnerPfad.join('/'),
    };
    if (p.t) t.t = p.t;                    // Transparenz
    if (p.licht != null) t.licht = p.licht; // Lichtgruppe: leuchtet, wenn die Gruppe an ist
    if (p.glut) t.glut = p.glut;           // Leuchtstärke für 'neon' und 'papier'
    if (p.schatten === false) t.schatten = false;
    if (p.name) t.name = p.name;
    if (p.boden) t.boden = true;             // zählt als Boden (Karte für Verdeckung und Ufer)
    if (p.fein) t.fein = 1;                  // runder dargestellt (Münzen, Köpfe)
    if (p.nurVorschau) t.nurVorschau = true;
    this.teile.push(t);
    return t;
  }
  block(x, y, z, sx, sy, sz, farbe, mat, o = {}) { return this.teil('b', cf(x, y, z, o.rx, o.ry, o.rz), sx, sy, sz, farbe, mat, o); }
  keil(x, y, z, sx, sy, sz, farbe, mat, o = {}) { return this.teil('w', cf(x, y, z, o.rx, o.ry, o.rz), sx, sy, sz, farbe, mat, o); }
  kugel(x, y, z, d, farbe, mat, o = {}) { return this.teil('k', cf(x, y, z, o.rx, o.ry, o.rz), d, d, d, farbe, mat, o); }
  oval(x, y, z, sx, sy, sz, farbe, mat, o = {}) { return this.teil('e', cf(x, y, z, o.rx, o.ry, o.rz), sx, sy, sz, farbe, mat, o); }
  // Zylinder: stehend (Achse Y); achse 'x' oder 'z' für liegende. d = Durchmesser, h = Länge
  zyl(x, y, z, d, h, farbe, mat, o = {}) {
    const a = o.achse || 'y';
    const c = mul(cf(x, y, z, o.rx, o.ry, o.rz), a === 'y' ? cf(0, 0, 0, 0, 0, 90) : a === 'z' ? cf(0, 0, 0, 0, 90, 0) : cfId());
    return this.teil('z', c, h, d, d, farbe, mat, o);
  }
  // Stab von a nach b (rund oder eckig)
  stab(a, b, d, farbe, mat, o = {}) {
    const s = strecke(a, b);
    if (o.eckig) return this.teil('b', s.cf, o.breit || d, d, s.l + (o.plus || 0), farbe, mat, o);
    return this.teil('z', mul(s.cf, cf(0, 0, 0, 0, 90, 0)), s.l + (o.plus || 0), d, d, farbe, mat, o);
  }
  // Durchhängendes Seil; liefert die Punkte zurück (für Laternen)
  seil(a, b, haengen, n, d, farbe, mat, o = {}) {
    const p = [];
    for (let i = 0; i <= n; i++) { const t = i / n; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - haengen * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
    for (let i = 0; i < n; i++) this.stab(p[i], p[i + 1], d, farbe, mat, { koll: false, schatten: false, plus: d * 0.4, ...o });
    return p;
  }
  // Beliebiges Dreieck aus zwei Keilen (Dicke nach unten, Oberseite liegt in der Ebene)
  dreieck(a, b, c, dicke, farbe, mat, o = {}) {
    let ab = V.sub(b, a), ac = V.sub(c, a), bc = V.sub(c, b);
    const A = V.dot(ab, ab), B = V.dot(ac, ac), C = V.dot(bc, bc);
    if (A > B && A > C) { const t = c; c = a; a = t; } else if (B > C && B > A) { const t = a; a = b; b = t; }
    ab = V.sub(b, a); ac = V.sub(c, a); bc = V.sub(c, b);
    const n0 = V.cross(ac, ab);
    if (V.len(n0) < 1e-5) return;
    const right = V.norm(n0), up = V.norm(V.cross(bc, right)), back = V.norm(bc);
    const h = Math.abs(V.dot(ab, up)), l1 = Math.abs(V.dot(ab, back)), l2 = Math.abs(V.dot(ac, back));
    // Dicke auf die Unterseite schieben
    const s = right[1] > 0 ? -1 : right[1] < 0 ? 1 : 0;
    const off = [right[0] * s * dicke / 2, right[1] * s * dicke / 2, right[2] * s * dicke / 2];
    if (l1 > 0.02) this.teil('w', ausAchsen(V.add(V.mitte(a, b), off), right, up, back), dicke, h, l1, farbe, mat, o);
    if (l2 > 0.02) this.teil('w', ausAchsen(V.add(V.mitte(a, c), off), right.map((v) => -v), up, back.map((v) => -v)), dicke, h, l2, farbe, mat, o);
  }
  viereck(a, b, c, d, dicke, farbe, mat, o) { this.dreieck(a, b, c, dicke, farbe, mat, o); this.dreieck(a, c, d, dicke, farbe, mat, o); }

  // Licht einer Laterne. gruppe: 0 immer an, 1–5 ab so vielen fertigen Ständen, 6 Tempel, 7 Torii-Weg, ab 8 einzeln schaltbar
  licht(x, y, z, farbe, weite = 14, kraft = 1, gruppe = 0) {
    const p = punkt(this.cf, x, y, z);
    this.lichter.push({ p, farbe: hex(farbe), weite, kraft, gruppe, bewegt: this.gruppe, pfad: this.ordnerPfad.join('/') });
  }
  // Partikel mit Eigenschaften wie beim Roblox-ParticleEmitter
  funken(x, y, z, o) {
    this.partikel.push({ cf: mul(this.cf, cf(x, y, z, o.rx, o.ry, o.rz)), g: o.flaeche || [1, 1, 1], pfad: this.ordnerPfad.join('/'), gruppe: this.gruppe, licht: o.licht, ...o });
  }
  // Schrift auf einer Fläche, Vorderseite zeigt nach +Z (lokal)
  schrift(x, y, z, b, h, text, o = {}) {
    this.schilder.push({ cf: mul(this.cf, cf(x, y, z, o.rx, o.ry, o.rz)), b, h, text, farbe: '#ffffff', gruppe: this.gruppe, pfad: this.ordnerPfad.join('/'), ...o });
  }
  punkt(name, x, y, z, ry = 0, extra) {
    const c = mul(this.cf, cf(x, y, z, 0, ry, 0));
    this.punkte[name] = { p: [c[0], c[1], c[2]], ry: Math.atan2(c[5], c[11]) / RAD, ...extra };
  }
  // Bewegte Gruppe: Drehpunkt an (x, y, z); art + Werte stehen in bewegung.js und im Luau-Zwilling
  bewegt(x, y, z, ry, art, werte, fn) {
    const altCf = this.cf, altG = this.gruppe;
    const c = mul(altCf, cf(x, y, z, 0, ry, 0));
    const id = this.gruppen.length;
    this.gruppen.push({ id, art, w: { ...werte }, cf: c, eltern: altG, pfad: this.ordnerPfad.join('/'), name: werte.name });
    this.cf = c; this.gruppe = id;
    fn(this);
    this.cf = altCf; this.gruppe = altG;
    return id;
  }
}
