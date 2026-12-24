// Partikel wie der Roblox-ParticleEmitter (gleiche Eigenschaften) und Kirschblüten im Wind
import * as THREE from 'three';
import { mul, richt, punkt } from '../bau.js';
import { bewege } from '../bewegung.js';
import { uniforms, GEMEINSAM } from './material.js';

// Texturname → Feld im Bildatlas · eingebaute Roblox-Textur (ohne Hochladen)
export const TEXTUREN = {
  schein: [0, 'rbxasset://textures/particles/forcefield_glow_main.dds'],
  funke: [1, 'rbxasset://textures/particles/sparkles_main.dds'],
  rauch: [2, 'rbxasset://textures/particles/smoke_main.dds'],
  feuer: [3, 'rbxasset://textures/particles/fire_main.dds'],
  bluete: [4, 'rbxasset://textures/particles/sparkles_main.dds'],
  ring: [5, 'rbxasset://textures/particles/explosion01_shockwave_main.dds'],
  strich: [6, 'rbxasset://textures/particles/fire_sparks_main.dds'],
  flocke: [7, 'rbxasset://textures/particles/explosion01_core_main.dds'],
};
function atlas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const feld = (i, fn) => { x.save(); x.translate((i % 4) * 128 + 64, (i >> 2) * 128 + 64); x.beginPath(); x.rect(-63, -63, 126, 126); x.clip(); fn(); x.restore(); };
  const rad = (r, s) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); s.forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); return g; };
  feld(0, () => { x.fillStyle = rad(62, [[0, 1], [.25, .55], [.6, .12], [1, 0]]); x.fillRect(-64, -64, 128, 128); });
  feld(1, () => { x.fillStyle = rad(26, [[0, 1], [.4, .4], [1, 0]]); x.fillRect(-64, -64, 128, 128); x.fillStyle = '#fff'; for (const a of [0, Math.PI / 2]) { x.save(); x.rotate(a); x.beginPath(); x.moveTo(-60, 0); x.quadraticCurveTo(0, -5, 60, 0); x.quadraticCurveTo(0, 5, -60, 0); x.fill(); x.restore(); } });
  feld(2, () => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 5 + (i * 7) % 30; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); x.fillStyle = rad(26, [[0, .17], [1, 0]]); x.fillRect(-30, -30, 60, 60); x.restore(); } });
  feld(3, () => { x.scale(.8, 1.05); x.fillStyle = rad(56, [[0, 1], [.3, .8], [.65, .22], [1, 0]]); x.beginPath(); x.moveTo(0, -58); x.bezierCurveTo(16, -26, 44, 0, 32, 32); x.bezierCurveTo(24, 56, -24, 56, -32, 32); x.bezierCurveTo(-44, 0, -12, -24, 0, -58); x.fill(); });
  feld(4, () => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, 46); x.bezierCurveTo(-42, 18, -34, -34, -9, -44); x.lineTo(0, -32); x.lineTo(9, -44); x.bezierCurveTo(34, -34, 42, 18, 0, 46); x.fill(); });
  feld(5, () => { x.strokeStyle = rad(62, [[0, 0], [.6, 0], [.8, 1], [.95, .2], [1, 0]]); x.lineWidth = 40; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.stroke(); });
  feld(6, () => { x.scale(.16, 1); x.fillStyle = rad(60, [[0, 1], [.5, .6], [1, 0]]); x.fillRect(-400, -64, 800, 128); });
  feld(7, () => { x.fillStyle = rad(60, [[0, 1], [.35, .9], [.5, .25], [1, 0]]); x.fillRect(-64, -64, 128, 128); });
  const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = false; return t;
}
const folge = (s, t) => { if (typeof s === 'number') return s; for (let i = 1; i < s.length; i++) if (t <= s[i][0]) { const a = s[i - 1], b = s[i], k = (t - a[0]) / Math.max(1e-5, b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return s[s.length - 1][1]; };
const zw = (a) => Array.isArray(a) ? a[0] + (a[1] - a[0]) * Math.random() : a;

export class Partikel {
  constructor(bild, max = 2600) {
    this.b = bild; this.max = max; this.p = []; this.em = []; this.dichte = 1; this.frei = [];
    const tex = atlas(), quad = new THREE.PlaneGeometry(1, 1);
    this.netz = [0, 1].map((add) => {
      const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv);
      const a = (n) => new THREE.InstancedBufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('pp', a(4)); g.setAttribute('pc', a(4)); g.setAttribute('pr', a(4)); g.instanceCount = 0;
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: { ...uniforms, tex: { value: tex } }, transparent: true, depthWrite: false, blending: add ? THREE.CustomBlending : THREE.NormalBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
        vertexShader: `attribute vec4 pp, pc, pr; varying vec4 vC; varying vec2 vU; varying vec3 vW;
          void main() { vC = pc; float f = pr.y; vU = (uv + vec2(mod(f, 4.), 1. - floor(f / 4.))) / vec2(4., 2.); float c = cos(pr.x), s = sin(pr.x);
          vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec2 q = mat2(c, s, -s, c) * position.xy; vec3 w = pp.xyz + (R * q.x + U * q.y) * pp.w; vW = w; vec4 v = viewMatrix * vec4(w, 1.); v.z += pr.z; gl_Position = projectionMatrix * v; }`,
        fragmentShader: `varying vec4 vC; varying vec2 vU; varying vec3 vW; uniform sampler2D tex; ${GEMEINSAM}
          void main() { vec4 t = texture2D(tex, vU); float a = t.a * vC.a; if (a < .004) discard; vec3 c = vC.rgb; ${add ? 'c *= 2.4;' : 'c *= (uOben * .7 + uLicht * .32 + .08); c = mitNebel(c, vW);'} gl_FragColor = vec4(c, a); }`,
      }));
      m.frustumCulled = false; m.renderOrder = 8 + add; bild.szene.add(m); return m;
    });
    for (let i = 0; i < max; i++) this.p.push({ an: false });
    this.n = 0;
  }
  // Strahler aus einem Bauplan übernehmen; modell = bewegtes Modell (oder null für die feste Welt)
  ausPlan(plan, modell = null) { return plan.partikel.map((e) => this.neu(e, modell)); }
  neu(e, modell = null) {
    const farben = (typeof e.Color === 'string' ? [[0, e.Color], [1, e.Color]] : e.Color || [[0, '#ffffff'], [1, '#ffffff']]).map(([t, h]) => { const c = new THREE.Color(h); return [t, c.r, c.g, c.b]; });
    const s = { e, modell, farben, rest: Math.random(), an: e.Enabled !== false, tex: (TEXTUREN[e.Texture || 'schein'] || TEXTUREN.schein)[0], add: (e.LightEmission ?? 1) > .5 ? 1 : 0 };
    this.em.push(s); return s;
  }
  weg(liste) { const s = new Set([].concat(liste)); this.em = this.em.filter((e) => !s.has(e)); }
  lage(s) {
    const e = s.e; let c = e.cf;
    if (s.modell) { const m = s.modell; if (!m.sichtbar) return null; const k = m.skala; if (e.gruppe >= 0) { const G = m.gr[e.gruppe]; if (!G) return null; if (!s.lok) { const g = m.plan.gruppen[e.gruppe].cf; s.lok = mul(invS(g), e.cf); } c = mul(G.welt, k !== 1 ? sk(s.lok, k) : s.lok); } else c = mul(m.wurzel, k !== 1 ? sk(e.cf, k) : e.cf); }
    return c;
  }
  // Emit(n) wie in Roblox
  stoss(s, n) { const c = this.lage(s); if (c) for (let i = 0; i < n; i++) this._ein(s, c); }
  // freier Stoß an einem Ort
  puff(p, e, n) { const s = { e: { ...e, g: e.flaeche || [.5, .5, .5] }, farben: (typeof e.Color === 'string' ? [[0, e.Color], [1, e.Color]] : e.Color).map(([t, h]) => { const c = new THREE.Color(h); return [t, c.r, c.g, c.b]; }), tex: (TEXTUREN[e.Texture || 'schein'])[0], add: (e.LightEmission ?? 1) > .5 ? 1 : 0 }; const c = [p[0], p[1], p[2], 1, 0, 0, 0, 1, 0, 0, 0, 1]; for (let i = 0; i < n; i++) this._ein(s, c); }
  _ein(s, c) {
    const e = s.e; let q = null; for (let i = 0; i < this.max; i++) { this.n = (this.n + 1) % this.max; if (!this.p[this.n].an) { q = this.p[this.n]; break; } if (i > 40) break; } if (!q) return;
    const g = e.g, r = () => Math.random() - .5, k = s.modell ? s.modell.skala : 1;
    let lx = r() * g[0], ly = r() * g[1], lz = r() * g[2]; if (e.rund) { const a = Math.random() * 6.283, R = g[0] / 2 * (e.rund === 'rand' ? 1 : Math.sqrt(Math.random())); lx = Math.cos(a) * R; lz = Math.sin(a) * R; }
    const P = punkt(c, lx * k, ly * k, lz * k), sp = e.SpreadAngle || [0, 0], a = (r() * 2 * sp[0]) * Math.PI / 180, b = (r() * 2 * sp[1]) * Math.PI / 180;
    let d = [Math.sin(a), Math.cos(a) * Math.cos(b), Math.sin(b)]; if (e.EmissionDirection === 'Front') d = [d[0], d[2], -d[1]]; else if (e.EmissionDirection === 'Back') d = [d[0], d[2], d[1]]; else if (e.EmissionDirection === 'Bottom') d = [d[0], -d[1], d[2]]; else if (e.EmissionDirection === 'Right') d = [d[1], d[0], d[2]]; else if (e.EmissionDirection === 'Left') d = [-d[1], d[0], d[2]];
    const D = richt(c, d[0], d[1], d[2]), v = zw(e.Speed ?? 2) * k;
    q.an = true; q.s = s; q.x = P[0]; q.y = P[1]; q.z = P[2]; q.vx = D[0] * v; q.vy = D[1] * v; q.vz = D[2] * v; q.t = 0; q.l = zw(e.Lifetime ?? 1.5); q.r = zw(e.Rotation ?? [0, 360]) * Math.PI / 180; q.vr = zw(e.RotSpeed ?? 0) * Math.PI / 180; q.k = k * (.8 + Math.random() * .4);
  }
  schritt(dt, kam) {
    for (const s of this.em) {
      if (!s.an || !s.e.Rate) continue; const e = s.e; const c = this.lage(s); if (!c) continue;
      const dx = c[0] - kam.x, dy = c[1] - kam.y, dz = c[2] - kam.z, w = e.weit || 130; if (dx * dx + dy * dy + dz * dz > w * w) continue;
      const li = e.licht != null ? this.b.gruppen[e.licht] : 1; if (li < .05) continue;
      s.rest += e.Rate * dt * this.dichte * li; while (s.rest >= 1) { s.rest--; this._ein(s, c); }
    }
    const n = [0, 0], A = this.netz.map((m) => m.geometry.attributes);
    for (const q of this.p) {
      if (!q.an) continue; q.t += dt; const u = q.t / q.l; if (u >= 1) { q.an = false; continue; }
      const e = q.s.e, a = e.Acceleration; if (a) { q.vx += a[0] * dt; q.vy += a[1] * dt; q.vz += a[2] * dt; } if (e.Drag) { const f = Math.exp(-e.Drag * dt); q.vx *= f; q.vy *= f; q.vz *= f; }
      if (e.wirbel) { q.vx += Math.sin(q.t * 3 + q.r * 9) * e.wirbel * dt; q.vz += Math.cos(q.t * 2.6 + q.r * 7) * e.wirbel * dt; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.vr * dt;
      const m = q.s.add, i = n[m]++, B = A[m], F = q.s.farben; let j = 1; while (j < F.length - 1 && u > F[j][0]) j++; const f0 = F[j - 1], f1 = F[j], k = Math.max(0, Math.min(1, (u - f0[0]) / Math.max(1e-5, f1[0] - f0[0])));
      B.pp.setXYZW(i, q.x, q.y, q.z, folge(e.Size ?? 1, u) * q.k); B.pc.setXYZW(i, f0[1] + (f1[1] - f0[1]) * k, f0[2] + (f1[2] - f0[2]) * k, f0[3] + (f1[3] - f0[3]) * k, 1 - folge(e.Transparency ?? 0, u)); B.pr.setXYZW(i, q.r, q.s.tex, e.ZOffset || 0, 0);
    }
    this.netz.forEach((m, i) => { m.geometry.instanceCount = n[i]; m.visible = n[i] > 0; for (const k of ['pp', 'pc', 'pr']) { const a = A[i][k]; a.clearUpdateRanges(); a.addUpdateRange(0, n[i] * 4); a.needsUpdate = true; } });
  }
}
const invS = (A) => { const x = A[0], y = A[1], z = A[2]; return [-(A[3] * x + A[6] * y + A[9] * z), -(A[4] * x + A[7] * y + A[10] * z), -(A[5] * x + A[8] * y + A[11] * z), A[3], A[6], A[9], A[4], A[7], A[10], A[5], A[8], A[11]]; };
const sk = (c, k) => [c[0] * k, c[1] * k, c[2] * k, ...c.slice(3)];
export { bewege };

// Kirschblüten: fallen rund um die Kamera, Wind und Trudeln laufen im Shader
export function blueten(n, radius = 60) {
  const g = new THREE.InstancedBufferGeometry(); const p = [], ix = [0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5];
  p.push(-.5, .1, -.5, .5, .1, -.5, .42, 0, 0, -.42, 0, 0, .16, .12, .5, -.16, .12, .5); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = Math.random(); g.setAttribute('sa', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const u = { ...uniforms, uMitteP: { value: new THREE.Vector3() }, uR: { value: radius }, uStark: { value: 1 }, uFb: { value: new THREE.Color('#ffc4dc') } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 sa; uniform float uZeit, uR, uStark; uniform vec3 uMitteP; varying vec3 vW; varying float vH, vS;
      void main() { float t = uZeit * (.7 + sa.w * .5); vec3 b = vec3(sa.x, sa.y, sa.z) * 2. * uR + vec3(t * 2.3, -t * 1.9, t * .7) + vec3(sin(t * .9 + sa.x * 40.), 0., cos(t * .7 + sa.z * 40.)) * 2.2;
      vec3 c = mod(b - uMitteP + uR, 2. * uR) - uR; float r = length(c) / uR; c += uMitteP; float g = (sa.w < uStark ? 1. : 0.) * (1. - smoothstep(.75, 1., r)) * smoothstep(.02, .1, r) * (.24 + .2 * sa.y);
      float a = t * 2.2 + sa.x * 50., d = t * 1.6 + sa.y * 50.; mat3 X = mat3(1., 0., 0., 0., cos(a), sin(a), 0., -sin(a), cos(a)), Y = mat3(cos(d), 0., -sin(d), 0., 1., 0., sin(d), 0., cos(d)); vec3 q = Y * X * (position * vec3(.72, 1., 1.)) * g; vec3 N = Y * X * vec3(0., 1., 0.);
      vH = .55 + .45 * abs(N.y); vS = sa.x; vec4 w = vec4(c + q, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; varying float vH, vS; uniform vec3 uFb; ${GEMEINSAM} void main() { vec3 c = mix(uFb, vec3(1., .93, .96), vS * .6) * (uOben * .55 + uLicht * .36 * vH + uHorizont * .1); vec3 d = normalize(vW - cameraPosition); c += uFb * uGlut * pow(max(dot(d, uSonneWest), 0.), 6.) * .5; if (uGeist > 0.) c = mix(c, vec3(.7, .4, 1.) * .5, uGeist); gl_FragColor = vec4(mitNebel(c, vW), 1.); }`,
  }));
  m.frustumCulled = false; m.userData.u = u; return m;
}
