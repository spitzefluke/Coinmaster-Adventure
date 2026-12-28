// Darstellung: feste Welt in Blöcken, bewegte Modelle aus einem gemeinsamen Vorrat, Laternenlicht, Schatten, Nachbearbeitung
import * as THREE from 'three';
import { cfId, mul, inv } from '../bau.js';
import { bewege } from '../bewegung.js';
import { formen, formSchluessel, matForm, schreibeMatrix } from './formen.js';
import { MATERIAL, rauschbild, uniforms, bauteilMaterial, tiefenMaterial } from './material.js';
import { stimmung } from './stimmung.js';
import { himmel } from './himmel.js';
import { Post } from './post.js';

const ZELLE = 72;
const NEUTRAL = new THREE.Color();
const GEIST = ['#1a0d3a', '#3a1f6e', '#6a3fb0', '#3b2272'].map((c) => new THREE.Color(c));
const istDurchsichtig = (t) => t.mat === 'glas' || t.mat === 'geist' || t.mat === 'wasser' || t.t > 0;
const wirft = (t) => t.schatten !== false && Math.max(...t.g) > .75 && !istDurchsichtig(t) && t.mat !== 'neon' && t.mat !== 'papier' && t.mat !== 'wolke';
const setzeA = (a, o, t, seed) => { a[o] = (MATERIAL[t.mat] || MATERIAL.glatt).id + 64 * (t.licht != null ? t.licht + 1 : 0); a[o + 1] = t.glut ?? (t.mat === 'neon' || t.mat === 'papier' ? 1 : 0); a[o + 2] = t.t || 0; a[o + 3] = seed; };

function instanzen(form, mat, n, dyn) {
  const g0 = formen()[form], g = new THREE.BufferGeometry();
  g.index = g0.index; g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal);
  const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); if (dyn) a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iA', a);
  const m = new THREE.InstancedMesh(g, mat, n);
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  if (dyn) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
  m.matrixAutoUpdate = false;
  return m;
}

export class Bild {
  constructor(canvas, stufe = 2) {
    this.stufe = stufe;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.info.autoReset = false;
    this.szene = new THREE.Scene(); this.szene.matrixAutoUpdate = false;
    this.kamera = new THREE.PerspectiveCamera(62, 1, 0.3, 5200);
    uniforms.uRauschen.value = rauschbild();
    this.himmel = himmel(); this.szene.add(this.himmel);
    this.post = new Post(r);
    this.mats = {}; this.pools = {}; this.modelle = new Set(); this.statisch = [];
    this.zeit = 0; this.st = {}; this.nacht = 0;
    this.gruppen = uniforms.uGruppen.value; this.lichter = []; this.extraLichter = [];
    this.grund = new THREE.Color(0x000000); this.weltAn = true;
    this.luft = { k: 0, farbe: new THREE.Color('#ffffff'), dicht: 0 }; // Nebel des Gebiets, in dem man steht
    this.fokus = new THREE.Vector3(); this.wackeln = 0; this.dunkel = 0; this.blitz = 0;
    this._licht(); this._schatten();
  }
  mat(form, trans) { const k = matForm(form) + (trans ? 't' : ''); return this.mats[k] || (this.mats[k] = bauteilMaterial({ form: matForm(form), durchsichtig: trans, stufe: this.stufe })); }

  // ── feste Welt ──
  ladeWelt(plan) {
    this.plan = plan;
    const eimer = new Map(), c = new THREE.Color();
    const fest = plan.teile.filter((t) => t.gruppe < 0 && t.mat !== 'wasser');
    fest.forEach((t) => {
      const f = formSchluessel(t), tr = istDurchsichtig(t), g = t.g.slice().sort((a, b) => a - b), klein = g[2] < 1.4 || g[1] < .5 ? 0 : g[2] < 6 ? 1 : 2; // Größenklasse: Kleines verschwindet in der Ferne
      const k = [Math.floor(t.cf[0] / ZELLE), Math.floor(t.cf[2] / ZELLE), f, tr ? 1 : 0, wirft(t) ? 1 : 0, klein].join('|');
      if (!eimer.has(k)) eimer.set(k, { f, tr, w: wirft(t), klein, l: [] });
      eimer.get(k).l.push(t);
    });
    for (const e of eimer.values()) {
      const m = instanzen(e.f, this.mat(e.f, e.tr), e.l.length), A = m.instanceMatrix.array, C = m.instanceColor.array, I = m.geometry.attributes.iA.array;
      e.l.forEach((t, i) => { schreibeMatrix(A, i * 16, t.cf, t.g); c.set(t.farbe).toArray(C, i * 3); setzeA(I, i * 4, t, ((i * 0.618) % 1) * 0.98 + 0.01); t._m = m; t._i = i; });
      m.computeBoundingSphere(); m.boundingSphere.radius += 1; m.userData.klein = e.klein;
      if (e.w) m.layers.enable(1);
      if (e.tr) m.renderOrder = 5;
      this.szene.add(m); this.statisch.push(m);
    }
    this.lichter = plan.lichter;
    this._ao(plan);
    const bew = plan.teile.some((t) => t.gruppe >= 0);
    if (bew) { this.weltModell = new Modell(this, plan, { nurBewegt: true, fern: 170 }); }
  }
  // Farbe/Leuchten eines festen Bauteils ändern
  aendere(t, o) {
    Object.assign(t, o); if (!t._m) return;
    if (o.farbe) { NEUTRAL.set(o.farbe).toArray(t._m.instanceColor.array, t._i * 3); t._m.instanceColor.needsUpdate = true; }
    const a = t._m.geometry.attributes.iA; setzeA(a.array, t._i * 4, t, a.array[t._i * 4 + 3]); a.needsUpdate = true;
  }

  // ── gemeinsamer Vorrat für bewegte Teile ──
  pool(f, tr, w) {
    const k = f + (tr ? 't' : '') + (w ? 's' : '');
    let p = this.pools[k];
    if (!p) { p = this.pools[k] = { f, tr, w, kap: 0, hoch: 0, frei: [], m: null, eigner: [] }; this._wachse(p, 256); }
    return p;
  }
  _wachse(p, n) {
    const alt = p.m, m = instanzen(p.f, this.mat(p.f, p.tr), n, true);
    m.frustumCulled = false; m.count = p.hoch;
    if (alt) { m.instanceMatrix.array.set(alt.instanceMatrix.array); m.instanceColor.array.set(alt.instanceColor.array); m.geometry.attributes.iA.array.set(alt.geometry.attributes.iA.array); this.szene.remove(alt); alt.dispose(); }
    if (p.w) m.layers.enable(1); if (p.tr) m.renderOrder = 6;
    p.m = m; p.kap = n; this.szene.add(m);
  }
  platz(p) { if (p.frei.length) return p.frei.pop(); if (p.hoch >= p.kap) this._wachse(p, p.kap * 2); const i = p.hoch++; p.m.count = p.hoch; return i; }
  modell(plan, opt) { return new Modell(this, plan, opt); }

  // ── Laternenlicht: alle Lichtpunkte werden von oben in eine kleine Karte gemalt ──
  _licht() {
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.la = new THREE.WebGLRenderTarget(400, 400, o); this.lb = new THREE.WebGLRenderTarget(400, 400, o);
    uniforms.uLichtA.value = this.la.texture; uniforms.uLichtB.value = this.lb.texture;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    const N = 700; this.lN = N; this.lp = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); this.lf = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('lp', this.lp); g.setAttribute('lf', this.lf); g.instanceCount = 0; this.lg = g;
    const mk = (aus) => new THREE.ShaderMaterial({
      uniforms: { uLichtRaum: uniforms.uLichtRaum }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `attribute vec4 lp; attribute vec3 lf; uniform vec4 uLichtRaum; varying vec2 q; varying vec3 vP, vF; void main() { q = position.xy; vP = lp.xyz; vF = lf; vec2 p = lp.xz + position.xy * lp.w; vec2 u = (p - uLichtRaum.xy) / uLichtRaum.zw; gl_Position = vec4(u * 2. - 1., 0., 1.); }`,
      fragmentShader: `varying vec2 q; varying vec3 vP, vF; void main() { float d = dot(q, q); if (d > 1.) discard; float w = (1. - d) * (1. - d) / (1. + d * 7.); float h = max(vF.r, max(vF.g, vF.b)); ${aus} }`,
    });
    this.lm = [new THREE.Mesh(g, mk('gl_FragColor = vec4(vF * w, w * h);')), new THREE.Mesh(g, mk('gl_FragColor = vec4(vP * w * h, w * h);'))];
    this.ls = this.lm.map((m) => { m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return s; });
    this.lk = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  _maleLicht() {
    const c = NEUTRAL, P = this.lp.array, F = this.lf.array; let n = 0;
    const R = uniforms.uLichtRaum.value, k = this.kamera.position, v = this.kamera.getWorldDirection(this._v3 || (this._v3 = new THREE.Vector3())); R.set(Math.round(k.x + v.x * 90) - 200, Math.round(k.z + v.z * 90) - 200, 400, 400); // ganze Studs: nichts flimmert
    const basis = this.st.laternen, t = this.zeit;
    const setze = (l, k) => {
      if (n >= this.lN || k <= 0.003) return; const w = l.weite * 1.25; if (l.p[0] + w < R.x || l.p[0] - w > R.x + R.z || l.p[2] + w < R.y || l.p[2] - w > R.y + R.w) return;
      P[n * 4] = l.p[0]; P[n * 4 + 1] = l.p[1]; P[n * 4 + 2] = l.p[2]; P[n * 4 + 3] = l.weite * 1.25;
      c.set(l.farbe); F[n * 3] = c.r * k; F[n * 3 + 1] = c.g * k; F[n * 3 + 2] = c.b * k; n++;
    };
    if (this.weltAn) this.lichter.forEach((l, i) => setze(l, l.kraft * basis * this.gruppen[l.gruppe] * (0.93 + 0.07 * Math.sin(t * (3 + (i % 5)) + i * 1.7)) * 1.6));
    this.extraLichter.forEach((l) => setze(l, l.kraft * 1.6));
    this.lp.needsUpdate = this.lf.needsUpdate = true; this.lg.instanceCount = n;
    const r = this.r; r.setClearColor(0, 0);
    [this.la, this.lb].forEach((z, i) => { r.setRenderTarget(z); r.clear(true, false, false); r.render(this.ls[i], this.lk); });
  }

  // Verdeckung am Boden: dunkler unter Dächern und an Wänden
  _ao(plan) {
    const [x0, z0, bw, bh] = uniforms.uAoRaum.value.toArray(), W = bw, H = bh;
    const boden = new Float32Array(W * H).fill(-16), last = new Float32Array(W * H), weit = new Float32Array(W * H);
    const male = (t, rand, fn) => {
      const c = t.cf, g = t.g, hx = (Math.abs(c[3]) * g[0] + Math.abs(c[4]) * g[1] + Math.abs(c[5]) * g[2]) / 2, hz = (Math.abs(c[9]) * g[0] + Math.abs(c[10]) * g[1] + Math.abs(c[11]) * g[2]) / 2, hy = (Math.abs(c[6]) * g[0] + Math.abs(c[7]) * g[1] + Math.abs(c[8]) * g[2]) / 2;
      const rund = t.form === 'k' || t.form === 'e' || (t.form === 'z' && Math.abs(c[6]) > .7), I = inv(c);
      for (let z = Math.max(0, Math.floor(c[2] - hz - z0)); z <= Math.min(H - 1, Math.ceil(c[2] + hz - z0)); z++) for (let x = Math.max(0, Math.floor(c[0] - hx - x0)); x <= Math.min(W - 1, Math.ceil(c[0] + hx - x0)); x++) {
        const dx = x + x0 + .5 - c[0], dz = z + z0 + .5 - c[2];
        if (rund) { if ((dx * dx) / (hx * hx + .01) + (dz * dz) / (hz * hz + .01) > 1) continue; }
        else if (t.form === 'b') { // Grundriss des gedrehten Blocks (nur um Y gedreht genau, sonst Hülle)
          if (Math.abs(c[7]) > .98 || Math.abs(c[6]) > .98 || Math.abs(c[8]) > .98) { const lx = I[3] * dx + I[5] * dz, ly = I[6] * dx + I[8] * dz, lz = I[9] * dx + I[11] * dz; if (Math.abs(lx) > g[0] / 2 + .3 && Math.abs(c[6]) < .5) continue; if (Math.abs(ly) > g[1] / 2 + .3 && Math.abs(c[7]) < .5) continue; if (Math.abs(lz) > g[2] / 2 + .3 && Math.abs(c[8]) < .5) continue; }
        }
        fn(z * W + x, c[1] - hy, c[1] + hy);
      }
    };
    plan.teile.forEach((t) => { if (t.boden) male(t, 0, (i, u, o) => { if (o > boden[i] && o < 63) boden[i] = o; }); });
    plan.teile.forEach((t) => {
      if (t.boden || istDurchsichtig(t) || t.mat === 'neon' || t.gruppe >= 0) return;
      male(t, 0, (i, u, o) => { const b = boden[i]; if (o < b + .35) return; if (u < b + 1.6) last[i] = Math.max(last[i], Math.min(1, (o - b) / 2.4)); else if (u < b + 15) weit[i] = Math.max(weit[i], .62 * (1 - (u - b) / 17)); });
    });
    // Abstand zum Ufer (für Schaum und flaches Wasser): zwei Durchgänge über die Karte
    const ufer = new Float32Array(W * H); for (let i = 0; i < W * H; i++) ufer[i] = boden[i] < -1.2 ? 99 : 0;
    const senke = (i, j, k) => { const v = ufer[j] + k; if (v < ufer[i]) ufer[i] = v; };
    for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; senke(i, i - 1, 1); senke(i, i - W, 1); senke(i, i - W - 1, 1.41); senke(i, i - W + 1, 1.41); }
    for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; senke(i, i + 1, 1); senke(i, i + W, 1); senke(i, i + W + 1, 1.41); senke(i, i + W - 1, 1.41); }
    const wisch = (a, r, n) => { let q = a, z = new Float32Array(a.length); for (let k = 0; k < n; k++) { for (const [dx, dz] of [[1, 0], [0, 1]]) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let j = -r; j <= r; j++) { const X = Math.min(W - 1, Math.max(0, x + j * dx)), Y = Math.min(H - 1, Math.max(0, y + j * dz)); s += q[Y * W + X]; } z[y * W + x] = s / (2 * r + 1); } const t = q; q = z; z = t; } } return q; };
    const L = wisch(last, 1, 2), G = wisch(weit, 3, 2), d = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) { d[i * 4] = Math.min(255, (Math.max(L[i], last[i] * .4) + G[i] * .75) * 235); d[i * 4 + 1] = Math.max(0, Math.min(255, (boden[i] + 16) / 80 * 255)); d[i * 4 + 2] = Math.min(255, ufer[i] / 12 * 255); d[i * 4 + 3] = 255; }
    const tx = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true;
    uniforms.uAo.value = tx; this.bodenkarte = { x0, z0, W, H, boden };
  }

  // ── Sonnenschatten ──
  _schatten() {
    const n = this.stufe >= 2 ? 2048 : 1024;
    if (this.sRT) this.sRT.dispose();
    this.sRT = new THREE.WebGLRenderTarget(n, n, { depthBuffer: true });
    const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.sRT.depthTexture = d;
    this.sk = new THREE.OrthographicCamera(-80, 80, 80, -80, 1, 420); this.sk.layers.set(1); this.sk.matrixAutoUpdate = false;
    this.sMat = tiefenMaterial(); this.sWeite = 78;
    uniforms.uSchatten.value = d; uniforms.uSchattenTexel.value = 1 / n; this._sBias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  }
  _maleSchatten() {
    if (this.stufe < 1) { // ohne Schatten; die Karte muss trotzdem einmal angelegt sein, sonst zeichnet WebGL die Bauteile nicht
      uniforms.uSchattenAn.value = 0; if (!this.sLeer) { this.sLeer = true; this.r.setRenderTarget(this.sRT); this.r.clear(true, true, false); } return;
    }
    uniforms.uSchattenAn.value = 1;
    const k = this.sk, s = this.st.sonne, W = this.sWeite, n = this.sRT.width;
    k.left = -W; k.right = W; k.top = W; k.bottom = -W; k.updateProjectionMatrix();
    const f = this.fokus, up = Math.abs(s.y) > .98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    k.matrixWorld.lookAt(s, new THREE.Vector3(), up);
    // auf ganze Schattenpunkte einrasten, damit Kanten beim Laufen nicht flimmern
    const e = k.matrixWorld.elements, X = new THREE.Vector3(e[0], e[1], e[2]), Y = new THREE.Vector3(e[4], e[5], e[6]), te = 2 * W / n;
    const px = Math.round(f.dot(X) / te) * te, py = Math.round(f.dot(Y) / te) * te, pz = f.dot(s) + 210;
    const pos = X.multiplyScalar(px).addScaledVector(Y, py).addScaledVector(s, pz);
    k.matrixWorld.setPosition(pos); k.matrixWorldInverse.copy(k.matrixWorld).invert();
    uniforms.uSchattenM.value.copy(this._sBias).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse);
    const r = this.r; this.szene.overrideMaterial = this.sMat;
    r.setRenderTarget(this.sRT); r.clear(true, true, false); k.matrixWorldAutoUpdate = false; r.render(this.szene, k);
    this.szene.overrideMaterial = null;
  }

  groesse(w, h, dpr) {
    this.r.setPixelRatio(1); const W = Math.max(8, Math.round(w * dpr)), H = Math.max(8, Math.round(h * dpr));
    this.r.setSize(W, H, false); this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix();
    this.post.groesse(W, H, this.stufe >= 1 ? 4 : 0, this.stufe >= 2 ? 2 : 3); this.W = W; this.H = H;
  }
  setzeStimmung(s) {
    const st = stimmung(s, this.st); const u = uniforms;
    u.uSonne.value.copy(st.sonne); u.uLicht.value.copy(st.licht).multiplyScalar(st.kraft); u.uOben.value.copy(st.oben).multiplyScalar(st.amb * 1.7); u.uUnten.value.copy(st.unten).multiplyScalar(st.amb * 1.15);
    u.uZenit.value.copy(st.zenit); u.uMitte.value.copy(st.mitte); u.uHorizont.value.copy(st.horizont); u.uGlut.value.copy(st.glut); u.uNebel.value.copy(st.nebel); u.uDichte.value = st.dichte;
    const L = this.luft; if (L.k > 0) { const hell = (this._lf ||= new THREE.Color()).copy(L.farbe).multiplyScalar(Math.min(1, .16 + (st.nebel.r + st.nebel.g + st.nebel.b) / 2.1)); u.uNebel.value.lerp(hell, L.k * .62); u.uHorizont.value.lerp(hell, L.k * .22); u.uDichte.value *= 1 + L.k * L.dicht * 2.6; }
    const q = u.uGeist.value; if (q > 0) { u.uZenit.value.lerp(GEIST[0], q); u.uMitte.value.lerp(GEIST[1], q); u.uHorizont.value.lerp(GEIST[2], q); u.uNebel.value.lerp(GEIST[3], q); u.uGlut.value.multiplyScalar(1 - q * .9); } // Geisterblick färbt auch Himmel und Ferne
    const h = this.himmel.userData.u; h.uSterne.value = st.sterne; h.uMond.value = st.mond;
    this.post.ende.uniforms.bel.value = st.belichtung;
  }
  male(dt) {
    this.zeit += dt; uniforms.uZeit.value = this.zeit;
    const r = this.r, k = this.kamera; r.info.reset();
    const weit = [this.stufe >= 2 ? 120 : 75, this.stufe >= 2 ? 300 : 170, 1e9]; for (const m of this.statisch) m.visible = this.weltAn && m.boundingSphere.center.distanceTo(k.position) - m.boundingSphere.radius < weit[m.userData.klein];
    if (this.weltModell && this.weltAn) this.weltModell.schreibe(this.zeit, k.position);
    for (const m of this.modelle) if (m !== this.weltModell && !m.selbst) m.schreibe(this.zeit);
    this._maleLicht();
    this._maleSchatten();
    k.updateMatrixWorld();
    r.setRenderTarget(this.post.hdr); r.setClearColor(this.grund, 1); r.clear(true, true, false); r.render(this.szene, k);
    if (this.nachher) this.nachher(r, k);
    // Sonne am Bildschirm für die Lichtstrahlen
    const w = uniforms.uSonneWest.value, v = this._v || (this._v = new THREE.Vector3()); v.copy(w).multiplyScalar(1000).add(k.position).project(k);
    const vorne = w.dot(k.getWorldDirection(this._v2 || (this._v2 = new THREE.Vector3())));
    const tag = Math.max(0, 1 - this.st.sterne * 1.6);
    const e = this.post.ende.uniforms; e.dunkel.value = this.dunkel; e.blitz.value = this.blitz; e.geist.value = uniforms.uGeist.value;
    const uv = this._uv || (this._uv = new THREE.Vector2()); uv.set(v.x * .5 + .5, v.y * .5 + .5); // Sonnenstrahlen nur am Abend und nur auf starken Geräten
    this.post.zeige(this.zeit, uv, this.stufe >= 2 && this.weltAn ? .3 * tag * Math.max(0, vorne) ** 2 : 0);
    this.stat = { rufe: r.info.render.calls, drei: r.info.render.triangles };
  }
}

// Modell aus einem Bauplan: im Vorrat angelegt, frei beweglich, mit bewegten Gruppen
export class Modell {
  constructor(bild, plan, o = {}) {
    this.b = bild; this.plan = plan; this.wurzel = o.cf || cfId(); this.skala = o.skala || 1; this.fern = o.fern || 0; this.sichtbar = o.sichtbar !== false; this.selbst = !!o.selbst; this.phase = o.phase || 0;
    this.eigene = {}; // gesetzte Lagen einzelner Gruppen: id → CF
    const G = plan.gruppen;
    this.gr = G.map((g) => ({ g, rel: g.eltern >= 0 ? mul(inv(G[g.eltern].cf), g.cf) : g.cf, welt: cfId(), t: [] }));
    this.kinder = [];
    const c = NEUTRAL;
    this.teile = plan.teile.filter((t) => !o.nurBewegt || t.gruppe >= 0).filter((t) => t.mat !== 'wasser').map((t, n) => {
      const f = formSchluessel(t), p = bild.pool(f, istDurchsichtig(t), wirft(t) && !o.ohneSchatten), i = bild.platz(p);
      const q = { t, p, i, lok: t.gruppe >= 0 ? mul(inv(G[t.gruppe].cf), t.cf) : t.cf, gr: t.gruppe, g: t.g };
      c.set(t.farbe).toArray(p.m.instanceColor.array, i * 3); setzeA(p.m.geometry.attributes.iA.array, i * 4, t, (n * 0.618) % 1 * 0.98 + 0.01);
      p.m.instanceColor.needsUpdate = true; p.m.geometry.attributes.iA.needsUpdate = true;
      return q;
    });
    // Gruppen der obersten Ebene mit allen Teilen darin (für das Aussparen in der Ferne)
    const oben = (g) => { while (G[g].eltern >= 0) g = G[g].eltern; return g; };
    const wurzeln = new Map();
    this.teile.forEach((q) => { const k = q.gr >= 0 ? oben(q.gr) : -1; if (!wurzeln.has(k)) wurzeln.set(k, { k, teile: [], gr: [] }); wurzeln.get(k).teile.push(q); });
    this.gr.forEach((g, i) => { const w = wurzeln.get(oben(i)); if (w) w.gr.push(i); });
    this.wurzeln = [...wurzeln.values()]; this.takt = 0; this._neu = true;
    bild.modelle.add(this);
  }
  setze(c) { this.wurzel = c; }
  schreibe(zeit, kam) {
    if (!this.sichtbar) { if (!this._weg) { this._weg = true; this._neu = true; this._null(); } return; }
    this._weg = false; this.takt++;
    const s = this.skala, t = zeit + this.phase;
    for (const w of this.wurzeln) {
      if (kam && w.k >= 0 && !this._neu) { const c = this.gr[w.k].g.cf, dx = c[0] - kam.x, dz = c[2] - kam.z, d = Math.sqrt(dx * dx + dz * dz); const g = this.gr[w.k].g; if (!g.w.fern && d > this.fern && (this.takt + w.k) % 24) continue; if (d > 95 && (this.takt + w.k) % 3) continue; }
      // Gruppen mit eigener Lichtgruppe (Himmelslaternen) erscheinen erst, wenn sie leuchten
      const lg = w.k >= 0 ? this.gr[w.k].g.w.licht : undefined;
      if (lg != null && this.b.gruppen[lg] < .03) { if (!w.aus) { w.aus = true; for (const q of w.teile) { q.p.m.instanceMatrix.array.fill(0, q.i * 16, q.i * 16 + 16); q.p.m.instanceMatrix.needsUpdate = true; } } continue; } w.aus = false;
      for (const i of w.gr) {
        const G = this.gr[i], e = this.eigene[i], b = e || bewege(G.g, t); let r = G.rel;
        if (s !== 1) { r = r.slice(); r[0] *= s; r[1] *= s; r[2] *= s; }
        G.welt = mul(mul(G.g.eltern >= 0 ? this.gr[G.g.eltern].welt : this.wurzel, r), s !== 1 ? [b[0] * s, b[1] * s, b[2] * s, b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11]] : b);
      }
      for (const q of w.teile) {
        const A = q.p.m.instanceMatrix, W = q.gr >= 0 ? this.gr[q.gr].welt : this.wurzel;
        if (q.weg) { A.array.fill(0, q.i * 16, q.i * 16 + 16); A.needsUpdate = true; continue; }
        if (s !== 1) { const l = q.lok; schreibeMatrix(A.array, q.i * 16, mul(W, [l[0] * s, l[1] * s, l[2] * s, l[3], l[4], l[5], l[6], l[7], l[8], l[9], l[10], l[11]]), [q.g[0] * s, q.g[1] * s, q.g[2] * s]); }
        else schreibeMatrix(A.array, q.i * 16, mul(W, q.lok), q.g);
        A.needsUpdate = true;
      }
    }
    this._neu = false;
  }
  _null() { for (const q of this.teile) { q.p.m.instanceMatrix.array.fill(0, q.i * 16, q.i * 16 + 16); q.p.m.instanceMatrix.needsUpdate = true; } }
  // Aussehen einzelner Teile ändern (q aus this.teile)
  aussehen(q, o) {
    q.t = { ...q.t, ...o };
    if (o.farbe) { NEUTRAL.set(o.farbe).toArray(q.p.m.instanceColor.array, q.i * 3); q.p.m.instanceColor.needsUpdate = true; }
    const a = q.p.m.geometry.attributes.iA; setzeA(a.array, q.i * 4, q.t, a.array[q.i * 4 + 3]); a.needsUpdate = true;
  }
  entferne() { this._null(); for (const q of this.teile) q.p.frei.push(q.i); this.teile = []; this.wurzeln = []; this.b.modelle.delete(this); }
}
