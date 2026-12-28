/* Animationen der Lobby (three.js r128, klassisches Skript, wird vor dem Spiel geladen).
   Große Szenen laufen auf einer eigenen Bühne über dem Spiel: Münzfund (fund), Ei schlüpft (schluepfen),
   Wiedergeburt (wiedergeburt), Supernova (supernova). Dazu Effekte in der 3D-Welt (sammeln, stufe, portalAuf, figur)
   und auf der Oberfläche (knall, fliegZu, warp). Das Spiel verbindet sich mit Effekte.init({…}).
   Ohne WebGL geben die Szenen false zurück, dann zeigt das Spiel seine einfache Ansage. */
(() => {
'use strict';
const TAU = Math.PI * 2;
const HIER = document.currentScript.src;
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const teil = (t, a, b) => klemm((t - a) / (b - a)); // Fortschritt 0–1 zwischen zwei Zeitpunkten
const raus = (k) => 1 - Math.pow(1 - k, 3);
const rein = (k) => k * k * k;
const weich = (k) => k * k * (3 - 2 * k);
const ueber = (k) => 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2); // schwingt über
const zuf = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

let X = null; // Anbindung an das Spiel: S(), stage, ISL, W, TIERS, kurz
let muenzen = null; // { coins, renderEmblem } aus muenzen/js
const reduziert = matchMedia('(prefers-reduced-motion: reduce)');
const einst = () => (X && X.S()) || {};
const ruhig = () => reduziert.matches;
const sparsam = () => { const g = einst().gfx || {}; return g.fx === false || g.q === 'niedrig'; };
const knapp = () => !!(einst().gfx || {}).calm; // „Animationen sparen“: ohne Spannungsaufbau

// ── Klang ────────────────────────────────────────────────────
let ac = null, rauschen = null;
function ton(f, dauer, { typ = 'triangle', laut = 0.1, ab = 0, ziel = 0, ein = 0.005 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + ab;
  o.type = typ;
  o.frequency.setValueAtTime(f, t);
  if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, t + dauer);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + ein);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dauer + 0.02);
}
function zisch(dauer, { laut = 0.12, von = 2000, bis = 200, ab = 0, ein = 0.005 } = {}) {
  if (!rauschen) {
    rauschen = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = rauschen.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + ab;
  q.buffer = rauschen;
  q.loop = true;
  f.type = 'lowpass';
  f.frequency.setValueAtTime(von, t);
  f.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + ein);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  q.connect(f).connect(g).connect(ac.destination);
  q.start(t);
  q.stop(t + dauer + 0.02);
}
const DUR = [0, 4, 7, 12, 16, 19, 24];
const KLANG = {
  pling: (n = 0) => { ton(660 * 2 ** (DUR[n % 7] / 12) * (n > 6 ? 2 : 1), 0.22, { laut: 0.09 }); ton(1320 * 2 ** (DUR[n % 7] / 12), 0.14, { laut: 0.03, typ: 'sine' }); },
  lade: (d = 1) => { ton(110, d, { ziel: 520, laut: 0.05, typ: 'sawtooth', ein: d * 0.8 }); zisch(d, { von: 200, bis: 3200, laut: 0.05, ein: d * 0.85 }); },
  knall: (n = 0) => { ton(150, 0.5, { ziel: 38, laut: 0.22, typ: 'sine' }); zisch(0.35 + n * 0.05, { laut: 0.14, von: 5200, bis: 160 }); for (let i = 0; i < 4 + Math.min(3, n >> 1); i++) ton(523 * 2 ** (DUR[i] / 12), 0.7, { ab: 0.05 + i * 0.06, laut: 0.07 }); },
  klopf: () => { ton(210, 0.09, { ziel: 90, laut: 0.14, typ: 'sine' }); zisch(0.05, { laut: 0.05, von: 3000, bis: 900 }); },
  riss: () => { zisch(0.12, { laut: 0.12, von: 6500, bis: 1500 }); ton(900, 0.06, { ziel: 300, laut: 0.05, typ: 'square' }); },
  hopp: () => ton(280, 0.22, { ziel: 720, laut: 0.1, typ: 'sine' }),
  schloss: () => { ton(1400, 0.08, { ziel: 500, laut: 0.08, typ: 'square' }); zisch(0.25, { laut: 0.1, von: 7000, bis: 700, ab: 0.02 }); },
  tief: () => { ton(70, 2.2, { ziel: 26, laut: 0.3, typ: 'sine' }); zisch(2.4, { laut: 0.2, von: 3800, bis: 60 }); },
};
function klang(name, ...a) {
  if (!einst().sound || document.hidden) return;
  try { ac = ac || new AudioContext(); KLANG[name](...a); } catch (e) { /* ohne Ton weiter */ }
}

// ── Texturen und Bausteine ───────────────────────────────────
const lager = {};
function malTextur(name, g, zeichne) {
  if (lager[name]) return lager[name];
  const c = document.createElement('canvas');
  c.width = c.height = g;
  zeichne(c.getContext('2d'), g);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.userData = { bleibt: true };
  return (lager[name] = t);
}
const texSchein = () => malTextur('schein', 128, (x, g) => {
  const v = x.createRadialGradient(g / 2, g / 2, 0, g / 2, g / 2, g / 2);
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.25, 'rgba(255,255,255,.55)'); v.addColorStop(0.6, 'rgba(255,255,255,.12)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = v; x.fillRect(0, 0, g, g);
});
const texRing = () => malTextur('ring', 256, (x, g) => {
  const v = x.createRadialGradient(g / 2, g / 2, g * 0.3, g / 2, g / 2, g / 2);
  v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.72, 'rgba(255,255,255,.3)'); v.addColorStop(0.86, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = v; x.fillRect(0, 0, g, g);
});
const texStrahlen = () => malTextur('strahlen', 512, (x, g) => {
  x.translate(g / 2, g / 2);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + Math.sin(i * 7.3) * 0.1, b = 0.045 + 0.05 * Math.abs(Math.sin(i * 3.1)), l = (g / 2) * (0.7 + 0.3 * Math.abs(Math.sin(i * 5.7)));
    const v = x.createRadialGradient(0, 0, g * 0.06, 0, 0, l);
    v.addColorStop(0, 'rgba(255,255,255,.75)'); v.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = v; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, l, a - b, a + b); x.fill();
  }
});
const texSaeule = () => malTextur('saeule', 128, (x, g) => {
  const v = x.createLinearGradient(0, 0, g, 0);
  v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.5, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = v; x.fillRect(0, 0, g, g);
  const h = x.createLinearGradient(0, 0, 0, g);
  h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.35, 'rgba(0,0,0,0)'); h.addColorStop(0.9, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = h; x.fillRect(0, 0, g, g);
});
const texRunen = () => malTextur('runen', 512, (x, g) => {
  x.translate(g / 2, g / 2); x.strokeStyle = '#fff'; x.lineCap = 'round';
  x.lineWidth = 4; for (const r of [0.48, 0.37]) { x.beginPath(); x.arc(0, 0, g * r, 0, TAU); x.stroke(); }
  x.lineWidth = 6;
  for (let i = 0; i < 18; i++) {
    x.save(); x.rotate((i / 18) * TAU); x.translate(0, -g * 0.425);
    x.beginPath(); x.moveTo(0, -15); x.lineTo(0, 15);
    const s = i % 6, d = i % 2 ? 11 : -11;
    if (s !== 2) { x.moveTo(0, -13 + s * 2); x.lineTo(d, -4 + s * 2); }
    if (s > 1) { x.moveTo(0, 2); x.lineTo(d, 11); }
    if (s === 4) { x.moveTo(d, -6); x.lineTo(0, 4); }
    x.stroke(); x.restore();
  }
});
const farbe = (c) => new THREE.Color(c).convertSRGBToLinear();
const texFeder = () => malTextur('feder', 256, (x, g) => {
  x.translate(g / 2, g);
  const v = x.createLinearGradient(0, 0, 0, -g);
  v.addColorStop(0, 'rgba(255,255,255,.95)'); v.addColorStop(0.6, 'rgba(255,255,255,.6)'); v.addColorStop(1, 'rgba(255,255,255,.15)');
  x.fillStyle = v; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(g * 0.3, -g * 0.3, g * 0.3, -g * 0.8, 0, -g); x.bezierCurveTo(-g * 0.2, -g * 0.8, -g * 0.24, -g * 0.3, 0, 0); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 3;
  for (let i = 1; i < 13; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, -g * i / 14); x.quadraticCurveTo(s * g * 0.1, -g * (i / 14 + 0.03), s * g * 0.3, -g * (i / 14 + 0.13)); x.stroke(); }
  x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -g * 0.9); x.stroke();
});
/* leuchtende Fläche (additiv) */
function schein(tex, c, groesse, deck = 1) {
  const m = new THREE.Mesh(lager.flaeche || (lager.flaeche = new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: tex, color: farbe(c), transparent: true, opacity: deck, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.scale.set(groesse, groesse, 1);
  return m;
}

/* Funken: ein Punkt-Vorrat, jeder Funke mit Größe, Farbe, Schwerkraft, Bremse und Lebenszeit */
class Funken {
  constructor(n, faktor) {
    this.n = n; this.i = 0; this.faktor = faktor;
    this.p = new Float32Array(n * 3).fill(-1e4); this.c = new Float32Array(n * 3); this.g = new Float32Array(n); this.a = new Float32Array(n);
    this.d = Array.from({ length: n }, () => ({ t: 1, l: 0 }));
    const geo = (this.geo = new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    geo.setAttribute('farbe', new THREE.BufferAttribute(this.c, 3));
    geo.setAttribute('groesse', new THREE.BufferAttribute(this.g, 1));
    geo.setAttribute('deck', new THREE.BufferAttribute(this.a, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { h: { value: 600 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 farbe;attribute float groesse,deck;uniform float h;varying vec3 vf;varying float vd;void main(){vf=farbe;vd=deck;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(160.,1.5*groesse*h*projectionMatrix[1][1]/max(.1,-m.z));}',
      fragmentShader: 'varying vec3 vf;varying float vd;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float k=smoothstep(1.,.0,r);float s=max(0.,1.-abs(q.x)*7.)*(1.-abs(q.y))+max(0.,1.-abs(q.y)*7.)*(1.-abs(q.x));float f=k*k*k*1.5+s*.5*k;gl_FragColor=vec4(mix(vf,vec3(1.),clamp(k*k*k*.55,0.,1.)),f*vd);}',
    });
    this.obj = new THREE.Points(geo, this.mat);
    this.obj.frustumCulled = false;
  }
  neu(x, y, z, vx, vy, vz, c, { leben = 1, g = 0.08, fall = 0, brems = 0, ziel = null, flacker = 0 } = {}) {
    const i = this.i++ % this.n, d = this.d[i];
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z;
    this.c[i * 3] = c.r; this.c[i * 3 + 1] = c.g; this.c[i * 3 + 2] = c.b;
    Object.assign(d, { vx, vy, vz, t: 0, l: leben, g, fall, brems, ziel, flacker });
  }
  /* n Funken in alle Richtungen */
  stoss(n, [x, y, z], tempo, farben, o = {}) {
    n = Math.round(n * this.faktor);
    for (let i = 0; i < n; i++) {
      const a = zuf(TAU), h = zuf(-1, 1), q = Math.sqrt(1 - h * h), s = tempo * zuf(0.25, 1);
      this.neu(x, y, z, Math.cos(a) * q * s, h * s * (o.flach ?? 1) + (o.auf || 0), Math.sin(a) * q * s, farben[i % farben.length], { ...o, leben: (o.leben || 1) * zuf(0.5, 1.2), g: (o.g || 0.08) * zuf(0.5, 1.4) });
    }
  }
  schritt(dt) {
    for (let i = 0; i < this.n; i++) {
      const d = this.d[i];
      if (d.t >= d.l) continue;
      d.t += dt;
      const j = i * 3;
      if (d.t >= d.l) { this.p[j + 1] = -1e4; this.a[i] = 0; continue; }
      d.vy -= d.fall * dt;
      if (d.brems) { const k = Math.max(0, 1 - d.brems * dt); d.vx *= k; d.vy *= k; d.vz *= k; }
      if (d.ziel) { const k = rein(d.t / d.l) * dt * 16; this.p[j] += (d.ziel[0] - this.p[j]) * Math.min(1, k); this.p[j + 1] += (d.ziel[1] - this.p[j + 1]) * Math.min(1, k); this.p[j + 2] += (d.ziel[2] - this.p[j + 2]) * Math.min(1, k); }
      this.p[j] += d.vx * dt; this.p[j + 1] += d.vy * dt; this.p[j + 2] += d.vz * dt;
      const k = d.t / d.l;
      this.g[i] = d.g * (1 - k * 0.6);
      this.a[i] = Math.min(1, k * 8) * (1 - k * k) * (d.flacker ? 0.65 + 0.35 * Math.sin(d.t * 30 + i) : 1);
    }
    for (const n of ['position', 'farbe', 'groesse', 'deck']) this.geo.attributes[n].needsUpdate = true;
  }
}

// ── Bühne: eigenes Fenster über dem Spiel mit eigener Kamera ─
let R = null, umwelt = null, kaputt = false;
function renderer() {
  if (R || kaputt) return R;
  try {
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!R.getContext()) throw new Error('kein WebGL');
    R.outputEncoding = THREE.sRGBEncoding;
    R.setClearColor(0, 0);
    R.domElement.addEventListener('webglcontextlost', () => { kaputt = true; if (akt) akt.ende(); });
    /* Spiegelung für Metall: dunkler Raum mit hellen Flächen */
    const sc = new THREE.Scene(), licht = (c, k, x, y, z, b, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.MeshBasicMaterial({ color: 0x4a4360, side: THREE.BackSide })));
    licht(0xfff4dd, 7, -6, 9, 7, 9, 4); licht(0xffffff, 3.5, 9, 3, 6, 3, 10); licht(0x9ab4ff, 3, -10, -2, 3, 3, 9); licht(0xffc98a, 2.5, 0, -9, 5, 12, 3);
    const pm = new THREE.PMREMGenerator(R);
    umwelt = pm.fromScene(sc, 0.03).texture;
    pm.dispose();
  } catch (e) { console.warn('Effekte ohne 3D:', e); kaputt = true; R = null; }
  return R;
}
let akt = null;
const schlange = [];
class Buehne {
  /* o: t = Farbe, da = Sekunde der Enthüllung, dauer = von selbst zu, knopf, text (HTML), schritt(t, dt, buehne) */
  constructor(o) {
    this.o = o; this.t = 0; this.zeit = null; this.fertig = false;
    this.dom = el('div', 'kino' + (o.klasse ? ' ' + o.klasse : ''));
    this.dom.setAttribute('role', 'dialog');
    this.dom.setAttribute('aria-modal', 'true');
    this.dom.setAttribute('aria-label', o.name);
    this.dom.style.setProperty('--t', o.t);
    this.blitz = el('div', 'kino-blitz');
    this.text = el('div', 'kino-text', o.text + (o.knopf ? `<button class="btn gold" type="button">${esc(o.knopf)}</button>` : ''));
    this.tipp = el('span', 'kino-tipp', 'Tippen überspringt');
    this.dom.append(R.domElement, this.blitz, this.text, this.tipp);
    this.sc = new THREE.Scene();
    this.sc.environment = umwelt;
    this.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
    this.welt = new THREE.Group();
    this.sc.add(this.welt);
    const sonne = new THREE.DirectionalLight(0xfff2dc, 0.95);
    sonne.position.set(-3, 5, 6);
    this.sc.add(sonne, new THREE.HemisphereLight(0xdfe6ff, 0x3a2c4c, 0.28));
    this.funken = new Funken(sparsam() ? 420 : 1100, sparsam() ? 0.4 : 1);
    this.sc.add(this.funken.obj);
    this.beben = 0; this.wellen = [];
    this.dom.addEventListener('click', () => this.weiter());
    this.taste = (e) => {
      if (['Tab', 'F5', 'F11', 'F12'].includes(e.key)) return;
      e.stopPropagation();
      if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); if (!e.repeat) this.weiter(); }
    };
    addEventListener('keydown', this.taste, true);
    this.vorher = document.activeElement;
    if (o.bau) o.bau(this);
    X.stage.append(this.dom);
    if (ruhig() || (knapp() && o.da)) { this.t = o.da; }
    let last = performance.now();
    const lauf = (now) => { this.raf = requestAnimationFrame(lauf); this.bild(klemm((now - last) / 1000, 0, 0.1)); last = now; };
    this.raf = requestAnimationFrame(lauf);
  }
  welle(c, pos, bis, dauer, { flach = true, deck = 0.9 } = {}) {
    const m = schein(texRing(), c, 0.01, deck);
    m.position.set(...pos);
    if (flach) m.rotation.x = -Math.PI / 2;
    this.welt.add(m);
    this.wellen.push({ m, bis, dauer, deck, t: 0 });
  }
  wackel(k) { if (einst().shake && !ruhig()) this.beben = Math.max(this.beben, k); }
  hell(k = 0.8, c = '#fff') { if (!ruhig()) this.blitz.animate([{ opacity: k, background: c }, { opacity: 0, background: c }], { duration: 520, easing: 'ease-out' }); }
  bild(dt) {
    const c = R.domElement, w = this.dom.clientWidth, h = this.dom.clientHeight;
    if (!w || !h) return;
    const pr = Math.min(devicePixelRatio || 1, sparsam() ? 1 : 1.75);
    if (c.width !== Math.round(w * pr) || c.height !== Math.round(h * pr)) { R.setPixelRatio(pr); R.setSize(w, h, false); }
    const cam = this.cam;
    cam.aspect = w / h;
    this.t += dt;
    cam.position.set(0, 0.2, 9 * Math.max(1, 0.72 / cam.aspect));
    cam.lookAt(0, 0, 0);
    this.o.schritt(this.t, dt, this);
    if (!this.da && this.t >= this.o.da) this.enthuellt();
    for (let i = this.wellen.length - 1; i >= 0; i--) {
      const q = this.wellen[i], k = Math.min(1, (q.t += dt) / q.dauer);
      q.m.scale.setScalar(0.01 + raus(k) * q.bis);
      q.m.material.opacity = q.deck * (1 - k) * (1 - k * 0.4);
      if (k >= 1) { this.welt.remove(q.m); q.m.material.dispose(); this.wellen.splice(i, 1); }
    }
    this.funken.mat.uniforms.h.value = c.height / 2;
    this.funken.schritt(dt);
    this.beben = Math.max(0, this.beben - dt * 0.9);
    if (this.beben) { const b = this.beben * this.beben * 0.9; cam.position.x += zuf(-b, b); cam.position.y += zuf(-b, b); cam.rotation.z += zuf(-b, b) * 0.12; }
    /* Szene etwas nach oben: unten steht der Text */
    cam.setViewOffset(w, h, 0, h * (this.o.hoch ?? 0.13), w, h);
    cam.updateProjectionMatrix();
    R.render(this.sc, cam);
    if (this.o.dauer && this.t > this.o.dauer) this.ende();
  }
  enthuellt() {
    this.da = true;
    this.dom.classList.add('da');
    if (this.o.knopf) { this.tipp.remove(); const b = this.text.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
    if (this.o.beiDa) this.o.beiDa(this);
  }
  weiter() {
    if (!this.da) { this.t = Math.max(this.t, this.o.da - 0.001); return; } // vorspulen bis zur Enthüllung
    if (this.t - this.o.da > 0.25) this.ende();
  }
  ende() {
    if (this.fertig) return;
    this.fertig = true;
    cancelAnimationFrame(this.raf);
    removeEventListener('keydown', this.taste, true);
    this.sc.traverse((o) => {
      if (o.geometry && o.geometry !== lager.flaeche && !o.geometry.bleibt) o.geometry.dispose();
      for (const m of [].concat(o.material || [])) { for (const k of ['map', 'bumpMap']) if (m[k] && !m[k].userData?.bleibt) m[k].dispose(); m.dispose(); }
    });
    const d = this.dom;
    d.classList.add('weg');
    setTimeout(() => d.remove(), 240);
    akt = null;
    if (this.vorher && this.vorher.isConnected && this.vorher !== document.body) this.vorher.focus({ preventScroll: true });
    if (this.o.danach) this.o.danach();
    if (schlange.length) schlange.shift()();
  }
}
function zeige(o) {
  if (!window.THREE || !X || !renderer()) return false;
  const los = () => { if (kaputt) return; if (document.pointerLockElement) document.exitPointerLock(); document.querySelectorAll('.fx-flug').forEach((e) => e.remove()); akt = new Buehne(o); };
  if (akt || schlange.length) schlange.push(los); else los();
  return true;
}
const buchstaben = (s) => [...s].map((c, i) => `<i style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('');
/* Namen in Wörter teilen, damit lange Namen am Handy umbrechen */
const titel = (s, cls = '') => { let n = 0; return `<p class="kino-name ${cls}" aria-label="${esc(s)}">${s.split(' ').map((w) => `<span aria-hidden="true">${[...w].map((c) => `<i style="--i:${n++}">${esc(c)}</i>`).join('')}</span>`).join(' ')}</p>`; };

// ── Münze ────────────────────────────────────────────────────
function muenzTextur(name, c, S = 512) {
  const daten = muenzen && muenzen.coins[name], pal = daten ? daten.metal : ['#fff1b0', c, '#4a3410'];
  const cv = document.createElement('canvas'), hv = document.createElement('canvas');
  cv.width = cv.height = hv.width = hv.height = S;
  const x = cv.getContext('2d'), y = hv.getContext('2d'), m = S / 2;
  const v = x.createRadialGradient(m * 0.7, m * 0.6, 0, m, m, m);
  v.addColorStop(0, pal[0]); v.addColorStop(0.45, pal[1]); v.addColorStop(1, pal[2]);
  x.fillStyle = v; x.fillRect(0, 0, S, S);
  y.fillStyle = '#666'; y.fillRect(0, 0, S, S);
  for (const [q, hell, dunkel] of [[x, pal[0], pal[2]], [y, '#fff', '#222']]) {
    q.lineWidth = S * 0.045; q.strokeStyle = hell; q.beginPath(); q.arc(m, m, m * 0.95, 0, TAU); q.stroke();
    q.lineWidth = S * 0.012; q.strokeStyle = dunkel; q.beginPath(); q.arc(m, m, m * 0.88, 0, TAU); q.stroke();
    q.fillStyle = hell;
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; q.beginPath(); q.arc(m + Math.cos(a) * m * 0.81, m + Math.sin(a) * m * 0.81, S * 0.011, 0, TAU); q.fill(); }
  }
  if (daten) {
    const g = Math.round(S * 0.7), { colorCv, heightCv } = muenzen.renderEmblem(daten.emblem, g, daten.metal), o = (S - g) / 2;
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = S * 0.02; x.shadowOffsetY = S * 0.006;
    x.drawImage(colorCv, o, o); y.drawImage(heightCv, o, o);
  } else {
    const z = name === '?' ? '?' : name.replace(/^(Das|Der|Die) /, '')[0];
    for (const [q, f, d] of [[x, pal[2], 0], [y, '#fff', 0], [x, pal[0], -S * 0.008]]) { q.font = `700 ${S * 0.56}px Fredoka, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = f; q.fillText(z, m + d, m + S * 0.03 + d); }
  }
  const t = new THREE.CanvasTexture(cv), b = new THREE.CanvasTexture(hv);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = b.anisotropy = 4;
  return { t, b, pal };
}
function muenze3D(name, c) {
  const { t, b, pal } = muenzTextur(name, c), g = new THREE.Group();
  const metall = (o) => new THREE.MeshStandardMaterial({ metalness: 0.72, roughness: 0.3, envMapIntensity: 1.1, ...o });
  /* Rand mit Rillen */
  const rand = new THREE.CylinderGeometry(1, 1, 0.17, 120, 1, true), p = rand.attributes.position;
  for (let i = 0; i < p.count; i++) if (i % 2) { p.setX(i, p.getX(i) * 0.975); p.setZ(i, p.getZ(i) * 0.975); }
  rand.rotateX(Math.PI / 2); rand.computeVertexNormals();
  g.add(new THREE.Mesh(rand, metall({ color: farbe(pal[1]), flatShading: true })));
  const wulst = new THREE.TorusGeometry(0.965, 0.04, 10, 80), seite = new THREE.CircleGeometry(0.97, 80);
  for (const s of [1, -1]) {
    const r = new THREE.Mesh(wulst, metall({ color: farbe(pal[0]).lerp(farbe(pal[1]), 0.5) }));
    r.position.z = 0.085 * s;
    const f = new THREE.Mesh(seite, metall({ map: t, bumpMap: b, bumpScale: 0.025, roughness: 0.36 }));
    f.position.z = 0.08 * s;
    if (s < 0) f.rotation.y = Math.PI;
    g.add(r, f);
  }
  return g;
}

/* Bewegung der Mutations-Funken je Wetter: um die Münze kreisen, fallen, aufsteigen, zucken */
const MUT = {
  regen: { art: 'fall', tempo: 5 }, schnee: { art: 'fall', tempo: 0.9 }, gold: { art: 'fall', tempo: 2.4, c: ['#ffc83d', '#fff1b0'] },
  erdbeben: { art: 'stein' }, gewitter: { art: 'blitz' }, blutmond: { art: 'auf', c: ['#ff3b3b', '#ff9a3d'] },
  disco: { art: 'kreis', c: ['#ff5fd2', '#5ff3ff', '#ffe14a', '#c98bff'] }, neon: { art: 'kreis', c: ['#c6ff00', '#ff2fd0', '#00f0ff'] },
  daten: { art: 'raster', c: ['#3dff7a', '#b8ffcf'] }, stern: { art: 'kreis', c: ['#ffffff', '#b49cff', '#7ad8ff'] }, riese: { art: 'kreis', c: ['#ffb02e', '#fff1b0'] },
};
function blitz3D(welt, c, von, bis) {
  const p = [], n = 9;
  for (let i = 0; i <= n; i++) { const k = i / n, s = i && i < n ? 0.22 : 0; p.push(new THREE.Vector3(von[0] + (bis[0] - von[0]) * k + zuf(-s, s), von[1] + (bis[1] - von[1]) * k + zuf(-s, s), von[2] + (bis[2] - von[2]) * k)); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'catmullrom', 0.01), 30, 0.022, 4), new THREE.MeshBasicMaterial({ color: farbe(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  welt.add(m);
  return m;
}

/* Münzfund: Die „?“-Münze steigt Stufe für Stufe auf, platzt auf und zeigt die echte Münze mit ihrem Motiv.
   o: name, stufe (0–10), farben (je Stufe), text, mut (Wetter-Id) und mutFarbe, neu, wert (Zahl) und wertText */
function fund(o) {
  const rang = o.stufe === 10 ? 4 : o.stufe, c = o.mutFarbe || o.farben[o.stufe];
  const schritte = Math.max(1, o.neu ? rang : Math.min(rang, 3)), takt = o.neu ? 0.34 + rang * 0.012 : 0.24;
  const da = 0.35 + schritte * takt + 0.3, mut = o.mut && MUT[o.mut], cl = farbe(c), weiss = new THREE.Color(1, 1, 1);
  const mc = mut ? (mut.c || [o.mutFarbe]).map(farbe) : null, regen = rang >= 9;
  let raetsel, echt, halo, strahl, runen, saeulen = [], blitze = [], stufe = -1, bum = false, naechster = 0, ladeTon = false;
  return zeige({
    name: 'Fund: ' + o.name, t: c, da, knopf: 'Weiter', klasse: rang >= 8 ? 'all' : '',
    text: `<span class="kino-stufe">${esc(o.zeile)}</span>${titel(o.name + (o.anzahl > 1 ? ' ×' + o.anzahl : ''), regen ? 'regenbogen' : '')}<span class="kino-wert">Wert <b>${esc(o.wertText(o.wert))}</b> Moneten</span>`,
    bau(b) {
      strahl = schein(texStrahlen(), c, 9, 0); strahl.position.z = -1.6;
      halo = schein(texSchein(), o.farben[0], 5, 0.5); halo.position.z = -1.2;
      raetsel = muenze3D('?', '#8f7a5a'); echt = muenze3D(o.name, c); echt.visible = false;
      b.welt.add(strahl, halo, raetsel, echt);
      if (rang >= 5) { runen = [0, 1].map((i) => { const r = schein(texRunen(), c, 4.4 + i * 1.7, 0); r.position.z = -0.7 - i * 0.3; b.welt.add(r); return r; }); }
      if (rang >= 6) for (let i = 0; i < 5; i++) { const s = schein(texSaeule(), i % 2 ? '#fff' : c, 1, 0); s.scale.set(0.7 + (i % 3) * 0.4, 13, 1); s.position.set((i - 2) * 1.15, 2, -1.9); s.rotation.z = (i - 2) * 0.13; b.welt.add(s); saeulen.push(s); }
    },
    beiDa(b) {
      const w = b.text.querySelector('.kino-wert b'), t0 = performance.now(), d = ruhig() ? 0 : 650;
      const zaehl = () => { const k = d ? klemm((performance.now() - t0) / d) : 1; w.textContent = o.wertText(o.wert * raus(k)); if (k < 1 && w.isConnected) requestAnimationFrame(zaehl); };
      zaehl();
    },
    schritt(t, dt, b) {
      const f = b.funken, z = Math.sin(t * 2) * 0.05;
      if (t < da) {
        /* Aufladen: jede Stufe ein Puls in ihrer Farbe */
        const s = klemm(Math.floor((t - 0.35) / takt), -1, schritte - 1);
        if (s > stufe && s >= 0) {
          stufe = s;
          const fc = o.farben[Math.round(((s + 1) / schritte) * rang)] || c;
          halo.material.color.copy(farbe(fc)); klang('pling', s);
          b.welle(fc, [0, 0, -0.2], 4.4 + s * 0.3, 0.55, { flach: false });
          f.stoss(16 + s * 5, [0, 0, 0], 3 + s * 0.3, [farbe(fc), weiss], { leben: 0.6, g: 0.12, brems: 2.5 });
          b.wackel(0.12 + s * 0.045);
        }
        const p = teil(t, 0.35, da), puls = Math.max(0, 1 - ((t - 0.35 - Math.max(0, stufe) * takt) / 0.22)), zieh = teil(t, da - 0.28, da);
        if (zieh > 0 && !ladeTon) { ladeTon = true; klang('lade', 0.28); }
        raetsel.rotation.y += dt * (4 + p * 26);
        raetsel.scale.setScalar(ueber(teil(t, 0, 0.35)) * (0.82 + puls * 0.1 * (stufe >= 0 ? 1 : 0)) * (1 - 0.45 * rein(zieh)));
        const zitt = p * p * 0.05; raetsel.position.set(zuf(-zitt, zitt), z + zuf(-zitt, zitt), 0);
        halo.scale.setScalar(4 + p * 2.6 + puls); halo.material.opacity = 0.35 + p * 0.45;
        for (let i = Math.round(3 * p + zieh * 6); i > 0; i--) { const a = zuf(TAU), r = zuf(2, 3.4); f.neu(Math.cos(a) * r, Math.sin(a) * r, zuf(-1, 1), -Math.sin(a) * 1.6, Math.cos(a) * 1.6, 0, halo.material.color, { leben: 0.55, g: 0.09, ziel: [0, 0, 0] }); }
        return;
      }
      const q = t - da;
      if (!bum) {
        bum = true; raetsel.visible = false; echt.visible = true;
        klang('knall', rang); b.wackel(0.28 + rang * 0.05); b.hell(0.25 + rang * 0.03, '#fff');
        halo.material.color.copy(cl);
        const fs = regen ? ['#ff5f7a', '#ffd23f', '#3ee08a', '#5ff3ff', '#b46bff'].map(farbe) : [cl, weiss, farbe('#ffe08a')];
        f.stoss(90 + rang * 26, [0, 0, 0], 6 + rang * 0.5, fs, { leben: 1.3, g: 0.13, brems: 1.7, fall: 2.2 });
        for (let i = 0; i < 1 + Math.min(3, rang >> 1); i++) setTimeout(() => { if (!b.fertig) b.welle(i % 2 ? '#ffffff' : c, [0, 0, -0.3], 8 + i * 2, 0.9, { flach: false }); }, i * 130);
      }
      /* Enthüllung: springt mit schneller Drehung nach vorn und pendelt aus */
      const k = teil(q, 0, 0.95), riese = o.mut === 'riese' ? 1 + 0.32 * ueber(teil(q, 0.7, 1.15)) : 1;
      echt.scale.setScalar((0.35 + 0.8 * ueber(teil(q, 0, 0.5))) * riese);
      echt.rotation.y = (1 - raus(k)) * -TAU * 2.5 + Math.sin(q * 1.3) * 0.36 * k;
      echt.rotation.x = Math.sin(q * 0.9) * 0.1; echt.position.y = z * 1.6;
      halo.scale.setScalar(6.4 + Math.sin(q * 2.4) * 0.35); halo.material.opacity = 0.5;
      strahl.material.opacity = teil(q, 0, 0.4) * (0.2 + rang * 0.045); strahl.rotation.z = q * 0.22; strahl.scale.setScalar(6 + rang * 0.5 + raus(teil(q, 0, 0.6)) * 2);
      if (regen) { const h = (q * 0.16) % 1; strahl.material.color.setHSL(h, 1, 0.6); halo.material.color.setHSL((h + 0.35) % 1, 1, 0.55); }
      if (rang >= 4) for (let i = 0; i < 2; i++) f.neu(zuf(-1.6, 1.6), -1.7, zuf(-1, 0.4), zuf(-0.3, 0.3), zuf(1.2, 2.8), 0, i ? cl : farbe('#ffd98a'), { leben: 1.5, g: 0.08, flacker: 1 });
      if (runen) runen.forEach((r, i) => { r.material.opacity = teil(q, 0.15, 0.7) * 0.6; r.rotation.z = q * (i ? -0.3 : 0.42); r.scale.setScalar((4.4 + i * 1.7) * (0.7 + 0.3 * ueber(teil(q, 0.1, 0.8)))); });
      saeulen.forEach((s, i) => { s.material.opacity = teil(q, 0.1 + i * 0.07, 0.9) * (0.2 + 0.07 * Math.sin(q * 1.4 + i * 2)); });
      if (rang >= 8) for (let i = 0; i < 3; i++) { const a = zuf(TAU); f.neu(Math.cos(a) * 0.9, Math.sin(a) * 0.9, -14, Math.cos(a) * 1.7, Math.sin(a) * 1.7, 17, i ? weiss : cl, { leben: 1.2, g: 0.1 }); }
      const zuck = rang === 7 || (mut && mut.art === 'blitz');
      if (zuck && q > naechster && !ruhig()) { naechster = q + zuf(0.7, 1.5); const a = zuf(TAU); blitze.push({ m: blitz3D(b.welt, mut ? mc[0].getStyle() : '#fff3b0', [Math.cos(a) * 3.4, 3.2, -0.3], [Math.cos(a) * 0.9, Math.sin(a) * 0.5, 0.2]), t: q }); }
      blitze = blitze.filter((x) => { x.m.material.opacity = 1 - (q - x.t) / 0.28; if (x.m.material.opacity > 0) return true; b.welt.remove(x.m); x.m.geometry.dispose(); x.m.material.dispose(); return false; });
      if (mut && !ruhig()) {
        const m = mc[Math.floor(zuf(mc.length))];
        if (mut.art === 'fall') for (let i = 0; i < (mut.tempo > 4 ? 3 : 1); i++) f.neu(zuf(-2.4, 2.4), 2.8, zuf(-0.8, 1), 0, -mut.tempo, 0, m, { leben: 5 / mut.tempo * 0.9, g: mut.tempo > 4 ? 0.06 : 0.11 });
        else if (mut.art === 'auf') f.neu(zuf(-1, 1), zuf(-1, 0), 0.3, zuf(-0.2, 0.2), zuf(1, 2.2), 0, m, { leben: 0.9, g: 0.13, flacker: 1 });
        else if (mut.art === 'kreis') { const a = q * 2.4 + Math.floor(zuf(3)) * (TAU / 3); f.neu(Math.cos(a) * 1.6, Math.sin(a) * 0.45, Math.sin(a) * 1.2, 0, 0, 0, m, { leben: 0.8, g: 0.13 }); }
        else if (mut.art === 'raster') f.neu(Math.round(zuf(-6, 6)) * 0.3, 2.2, zuf(-0.6, 0.6), 0, -3.2, 0, m, { leben: 1.2, g: 0.07, flacker: 1 });
        else if (mut.art === 'stein' && Math.random() < 0.4) f.neu(zuf(-1.2, 1.2), zuf(-0.9, 0.9), 0.4, zuf(-0.6, 0.6), zuf(0.4, 1.2), 0, m, { leben: 1, g: 0.09, fall: 3 });
      }
    },
  });
}

// ── Haustier und Ei ──────────────────────────────────────────
/* Merkmale je Tier: ohren (spitz, lang, rund, tropf), dazu Horn, Hörner, Geweih, Flügel, Stacheln, Blätter, Schnabel */
const TIER = {
  Hund: { ohren: 'tropf' }, Hase: { ohren: 'lang' }, Fuchs: { ohren: 'spitz', schwanz: 1 }, Panda: { ohren: 'rund', dunkel: 1 }, Einhorn: { ohren: 'spitz', horn: 1 },
  'Goldener Drache': { hoerner: 1, fluegel: 1, schwanz: 1 }, 'Regenbogen-Phönix': { fluegel: 1, schnabel: 1, kamm: 1 }, 'Ewiger Weltendrache': { hoerner: 1, fluegel: 1, schwanz: 1 }, 'Der Urhund': { ohren: 'tropf', kamm: 1 },
  Igel: { ohren: 'rund', stacheln: 1 }, Reh: { ohren: 'spitz', geweih: 1 }, Wolf: { ohren: 'spitz', schwanz: 1 }, Eule: { ohren: 'spitz', schnabel: 1, fluegel: 1 }, 'Bär': { ohren: 'rund' },
  Waldgeist: { blatt: 1 }, 'Uralter Baumwächter': { geweih: 1, blatt: 1 }, 'Naturgott Sylvanus': { geweih: 1, fluegel: 1, blatt: 1 }, 'Das Herz des Waldes': { blatt: 1, kamm: 1 },
};
function block(b, h, t, r = 0.16) {
  const s = new THREE.Shape(), x = b / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -y - r); s.lineTo(x, -y - r); s.quadraticCurveTo(x + r, -y - r, x + r, -y); s.lineTo(x + r, y); s.quadraticCurveTo(x + r, y + r, x, y + r); s.lineTo(-x, y + r); s.quadraticCurveTo(-x - r, y + r, -x - r, y); s.lineTo(-x - r, -y); s.quadraticCurveTo(-x - r, -y - r, -x, -y - r);
  const f = Math.min(r * 0.6, t * 0.3), g = new THREE.ExtrudeGeometry(s, { depth: t - f * 2, bevelEnabled: true, bevelSize: f * 0.6, bevelThickness: f, bevelSegments: 3, curveSegments: 5 });
  g.translate(0, 0, -(t - f * 2) / 2);
  return g;
}
function haustier(name, c, seltenheit) {
  const M = TIER[name] || { ohren: 'spitz' }, g = new THREE.Group(), leib = new THREE.Group();
  const mat = (f, o) => new THREE.MeshStandardMaterial({ color: farbe(f), roughness: 0.62, metalness: 0.05, envMapIntensity: 0.38, ...o });
  const fell = mat(c), hell = mat(c), dunkel = mat('#1b1626', { roughness: 0.25 }), akz = mat('#ffd23f', { metalness: 0.5, roughness: 0.3 });
  hell.color.lerp(new THREE.Color(1, 1, 1), 0.55);
  const zweit = M.dunkel ? dunkel : hell;
  const dazu = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, wo = leib) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); wo.add(q); return q; };
  dazu(block(1.15, 0.86, 0.95, 0.24), fell, 0, 0.62, 0);
  dazu(block(0.72, 0.5, 0.1, 0.2), hell, 0, 0.55, 0.46);
  const kopf = new THREE.Group(); kopf.position.set(0, 1.18, 0.12); leib.add(kopf);
  dazu(block(1.36, 1.06, 1.1, 0.3), fell, 0, 0.35, 0, 0, 0, 0, kopf);
  const augen = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(s * 0.33, 0.38, 0.54); kopf.add(a);
    if (M.dunkel) dazu(new THREE.CircleGeometry(0.22, 20), dunkel, 0, 0, 0.01, 0, 0, 0, a);
    dazu(new THREE.SphereGeometry(0.135, 16, 12), dunkel, 0, 0, 0.02, 0, 0, 0, a).scale.z = 0.5;
    dazu(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.045, 0.055, 0.085, 0, 0, 0, a);
    return a;
  });
  for (const s of [-1, 1]) dazu(new THREE.CircleGeometry(0.1, 16), new THREE.MeshBasicMaterial({ color: farbe('#ff8aa0'), transparent: true, opacity: 0.55 }), s * 0.52, 0.17, 0.556, 0, 0, 0, kopf);
  if (M.schnabel) dazu(new THREE.ConeGeometry(0.13, 0.26, 4), akz, 0, 0.2, 0.66, Math.PI / 2, 0, 0, kopf);
  else { dazu(block(0.5, 0.3, 0.16, 0.13), hell, 0, 0.13, 0.55, 0, 0, 0, kopf); dazu(new THREE.SphereGeometry(0.07, 10, 8), dunkel, 0, 0.22, 0.65, 0, 0, 0, kopf); }
  const ohren = [];
  for (const s of [-1, 1]) {
    const o = new THREE.Group(); kopf.add(o); ohren.push(o);
    if (M.ohren === 'spitz') { o.position.set(s * 0.42, 0.82, 0); dazu(new THREE.ConeGeometry(0.26, 0.5, 4), fell, 0, 0.18, 0, 0, Math.PI / 4, 0, o); dazu(new THREE.ConeGeometry(0.15, 0.32, 4), hell, 0, 0.14, 0.09, 0, Math.PI / 4, 0, o); }
    else if (M.ohren === 'lang') { o.position.set(s * 0.32, 0.8, 0); dazu(block(0.28, 0.95, 0.2, 0.13), fell, 0, 0.42, 0, 0, 0, 0, o); dazu(block(0.13, 0.65, 0.05, 0.06), hell, 0, 0.4, 0.11, 0, 0, 0, o); }
    else if (M.ohren === 'rund') { o.position.set(s * 0.5, 0.86, 0); dazu(new THREE.SphereGeometry(0.24, 16, 12), zweit === dunkel ? dunkel : fell, 0, 0, 0, 0, 0, 0, o).scale.z = 0.6; }
    else if (M.ohren === 'tropf') { o.position.set(s * 0.68, 0.72, 0); dazu(block(0.24, 0.62, 0.4, 0.11), hell, s * 0.06, -0.26, 0, 0, 0, 0, o); }
    dazu(block(0.34, 0.3, 0.42, 0.11), zweit, s * 0.32, 0.14, 0.3);
    dazu(block(0.3, 0.26, 0.4, 0.1), zweit, s * 0.32, 0.13, -0.26);
    if (M.hoerner) dazu(new THREE.ConeGeometry(0.11, 0.55, 8), akz, s * 0.36, 1.02, -0.15, -0.5, 0, -s * 0.3, kopf);
    if (M.geweih) { const h = new THREE.CylinderGeometry(0.04, 0.06, 0.62, 6), z = mat('#8a6a48'); dazu(h, z, s * 0.34, 1.14, -0.05, 0, 0, -s * 0.35, kopf); dazu(h, z, s * 0.56, 1.26, -0.05, 0, 0, -s * 1.05, kopf).scale.setScalar(0.6); }
    if (M.blatt) for (let i = 0; i < 2; i++) dazu(new THREE.SphereGeometry(0.2, 10, 6), mat(i ? '#6fd36a' : '#3f9a4e'), s * (0.16 + i * 0.26), 0.95 + (1 - i) * 0.08, 0.1, 0, 0, -s * (0.4 + i * 0.5), kopf).scale.set(0.55, 1.2, 0.35);
  }
  if (M.horn) dazu(new THREE.ConeGeometry(0.12, 0.62, 8), akz, 0, 1.12, 0.3, 0.3, 0, 0, kopf);
  if (M.kamm) for (let i = 0; i < 4; i++) dazu(new THREE.ConeGeometry(0.13, 0.42 - i * 0.05, 5), akz, 0, 0.98 - i * 0.1, 0.18 - i * 0.24, -0.35 * i, 0, 0, kopf);
  if (M.stacheln) for (let i = 0; i < 22; i++) { const a = -0.4 + (i % 6) * 0.78, r = Math.floor(i / 6); dazu(new THREE.ConeGeometry(0.09, 0.4, 5), mat(i % 2 ? '#5a4632' : '#7a6248'), Math.cos(a) * 0.5, 0.75 + r * 0.24 + Math.max(0, Math.sin(a)) * 0.2, -0.42 - Math.sin(a) * 0.1, -1.3, 0, -Math.cos(a) * 0.7); }
  const fluegel = [];
  if (M.fluegel) for (const s of [-1, 1]) {
    const f = new THREE.Group(); f.position.set(s * 0.52, 0.9, -0.3); leib.add(f); fluegel.push(f);
    for (let i = 0; i < 4; i++) dazu(block(0.26, 0.95 - i * 0.16, 0.07, 0.11), i ? hell : akz, s * (0.3 + i * 0.17), 0.3 - i * 0.12, -0.02 * i, 0, 0, -s * (0.75 + i * 0.27), f);
  }
  const schwanz = new THREE.Group(); schwanz.position.set(0, 0.55, -0.5); leib.add(schwanz);
  dazu(new THREE.SphereGeometry(M.schwanz ? 0.24 : 0.17, 12, 10), M.schwanz ? hell : fell, 0, M.schwanz ? 0.22 : 0.05, -0.2, 0.7, 0, 0, schwanz).scale.set(1, M.schwanz ? 1.9 : 1, 1);
  if (seltenheit >= 6) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 10, 40), new THREE.MeshBasicMaterial({ color: farbe('#fff1a8') })); r.rotation.x = Math.PI / 2; r.position.y = 1.28; kopf.add(r); }
  g.add(leib);
  g.userData = { leib, kopf, ohren, augen, fluegel, schwanz, fell };
  return g;
}
/* fertiges Modell (GLB) statt der Blockfigur, auf gleiche Größe gebracht; fehlt es, bleibt die Blockfigur */
function ladeModell(g, url) {
  if (!url || !THREE.GLTFLoader) return;
  new THREE.GLTFLoader().load(url, ({ scene }) => {
    const k = new THREE.Box3().setFromObject(scene), h = k.getSize(new THREE.Vector3()), m = k.getCenter(new THREE.Vector3()), f = 2.1 / Math.max(h.x * 0.8, h.y, 0.01), u = g.userData;
    scene.scale.multiplyScalar(f); scene.position.set(-m.x * f, -k.min.y * f, -m.z * f);
    u.leib.clear(); u.leib.add(scene); u.ohren = []; u.augen = []; u.fluegel = []; u.modell = true;
  }, undefined, () => {});
}
/* Lebendig: atmen, blinzeln, Ohren zucken, Schwanz wedeln, ab und zu ein Freudensprung */
function haustierLebt(g, t) {
  const u = g.userData, z = t % 3.4, h = t > 1.2 ? teil(z, 0.4, 1) : 0, sprung = Math.sin(Math.PI * h);
  u.leib.position.y = sprung * 0.55;
  u.leib.rotation.y = h > 0 && h < 1 ? weich(h) * TAU : 0;
  const druck = Math.sin(Math.PI * teil(z, 1, 1.25)) * (t > 1.2 ? 0.14 : 0) - sprung * 0.06, atem = Math.sin(t * 3) * 0.018;
  u.leib.scale.set(1 + druck - atem, 1 - druck + atem, 1 + druck - atem);
  u.kopf.rotation.z = Math.sin(t * 1.2) * 0.07; u.kopf.rotation.x = Math.sin(t * 1.7) * 0.03;
  const lid = Math.abs((t % 2.7) - 1.5) < 0.07 ? 0.1 : 1;
  u.augen.forEach((a) => (a.scale.y = lid));
  u.ohren.forEach((o, i) => (o.rotation.z = (i ? -1 : 1) * (sprung * 0.35 + Math.max(0, Math.sin(t * 5.3 + i)) * 0.07)));
  u.fluegel.forEach((f, i) => (f.rotation.y = (i ? 1 : -1) * (0.25 + Math.sin(t * (sprung > 0.05 ? 22 : 4)) * 0.35)));
  u.schwanz.rotation.y = Math.sin(t * 9) * 0.4;
}
/* Eierschale aus Stücken: jedes Stück ist ein eigenes Mesh, damit es reißen und fliegen kann */
const eiR = (v) => Math.sin(Math.PI * v) * (0.86 - 0.13 * Math.cos(Math.PI * v) * -1) * 0.98; // unten bauchiger
const eiPunkt = (u, v, k = 1) => { const r = eiR(v) * k, a = u * TAU; return new THREE.Vector3(Math.cos(a) * r, (-Math.cos(Math.PI * v) * 1.2) * k, Math.sin(a) * r); };
function schale(c) {
  const Z = 9, S = 12, stuecke = [], g = new THREE.Group(), grund = farbe('#f6ead2'), zier = farbe(c);
  const mats = [0, 0.1, 0.2].map((k) => new THREE.MeshStandardMaterial({ color: grund.clone().multiplyScalar(1 - k), roughness: 0.42, flatShading: true, side: THREE.DoubleSide, envMapIntensity: 0.4 }));
  const bunt = [0, 0.18].map((k) => new THREE.MeshStandardMaterial({ color: zier.clone().multiplyScalar(1 - k), roughness: 0.35, flatShading: true, side: THREE.DoubleSide, envMapIntensity: 0.4 }));
  for (let z = 0; z < Z; z++) for (let s = 0; s < S; s++) {
    const o = (z % 2) * 0.5, v0 = z / Z, v1 = (z + 1) / Z, e = [eiPunkt((s + o) / S, v0), eiPunkt((s + o + 1) / S, v0), eiPunkt((s + o + 1) / S, v1), eiPunkt((s + o) / S, v1)];
    const m = new THREE.Vector3().add(e[0]).add(e[1]).add(e[2]).add(e[3]).multiplyScalar(0.25), n = m.clone().normalize();
    const p = [], ecke = (q) => p.push(q.x - m.x, q.y - m.y, q.z - m.z), innen = e.map((q) => q.clone().multiplyScalar(0.9));
    for (const i of [0, 2, 1, 0, 3, 2]) ecke(e[i]);
    for (const i of [0, 1, 2, 0, 2, 3]) ecke(innen[i]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; ecke(e[i]); ecke(e[j]); ecke(innen[j]); ecke(e[i]); ecke(innen[j]); ecke(innen[i]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.computeVertexNormals();
    const fleck = z === 3 || z === 5 ? (s + (z >> 1)) % 2 : (z * 7 + s * 5) % 13 === 0;
    const mesh = new THREE.Mesh(geo, fleck ? bunt[s % 2] : mats[(z * 5 + s * 3) % 3]);
    mesh.position.copy(m); g.add(mesh);
    stuecke.push({ mesh, m, n, riss: Math.abs(m.y - 0.15) + zuf(0.35), v: null });
  }
  return { g, stuecke };
}

/* Ei schlüpft: fällt herein, klopft dreimal, reißt auf (das Licht verrät die Seltenheit), platzt, das Tier springt heraus.
   o: name, seltenheit (0–8), farben (je Seltenheit), stufeName, chance, zweites (Name des zweiten Tiers beim Doppel-Egg), modell (Adresse einer GLB-Datei, wenn es eine gibt) */
function schluepfen(o) {
  const r = o.seltenheit, c = o.farben[r], cl = farbe(c), weiss = new THREE.Color(1, 1, 1), gross = r >= 4;
  const T = [0.95, 1.6, 2.25], da = 2.95 + (gross ? 0.35 : 0) + (r >= 7 ? 0.5 : 0), boden = -1.25;
  let ei, kern, halo, strahl, tier, saeule, runen, fleck, offen = 0, klopf = 0, gelandet = false, bum = false, da2 = false, lade = false;
  return zeige({
    name: 'Ei schlüpft: ' + o.name, t: c, da, knopf: 'Super!', hoch: 0.1,
    text: `<span class="kino-stufe">${esc(o.stufeName)}</span>${titel(o.name, r === 8 ? 'regenbogen' : '')}<span class="kino-wert">Chance ${esc(o.chance)} %${o.zweites ? ' · Doppel-Egg: auch ' + esc(o.zweites) : ''}</span>`,
    bau(b) {
      ei = schale(['#6fd36a', '#5cb8f0', '#ff9ad5', '#ffc83d'][Math.floor(zuf(4))]);
      const hof = new THREE.SphereGeometry(0.72, 20, 16); hof.scale(0.98, 1.38, 0.98);
      kern = new THREE.Mesh(hof, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
      ei.g.add(kern);
      halo = schein(texSchein(), '#fff1c9', 6, 0); halo.position.set(0, 0, -1.6);
      strahl = schein(texStrahlen(), c, 9, 0); strahl.position.set(0, 0.1, -2);
      fleck = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texSchein(), color: 0, transparent: true, opacity: 0.55, depthWrite: false })); fleck.rotation.x = -Math.PI / 2; fleck.position.y = boden + 0.01;
      tier = haustier(o.name, c, r); ladeModell(tier, o.modell); tier.visible = false; tier.position.y = boden;
      b.welt.add(strahl, halo, fleck, ei.g, tier); b.welt.rotation.x = 0.1;
      if (r >= 5) { saeule = schein(texSaeule(), c, 1, 0); saeule.scale.set(4.4, 13, 1); saeule.position.set(0, 3, -1.2); b.welt.add(saeule); }
      if (r >= 4) { runen = schein(texRunen(), c, 0.01, 0); runen.rotation.x = -Math.PI / 2; runen.position.y = boden + 0.03; b.welt.add(runen); }
    },
    schritt(t, dt, b) {
      const f = b.funken, unten = boden + 1.2;
      if (t < da) {
        const fall = teil(t, 0, 0.42), nach = teil(t, 0.42, 0.75);
        if (fall >= 1 && !gelandet) { gelandet = true; klang('klopf'); b.wackel(0.2); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; f.neu(Math.cos(a) * 0.5, boden + 0.1, Math.sin(a) * 0.5, Math.cos(a) * 2.4, 0.5, Math.sin(a) * 2.4, farbe('#b8a890'), { leben: 0.5, g: 0.2, brems: 3 }); } }
        /* drei Klopfer: kippen, Risse gehen weiter auf, Splitter fliegen */
        let kipp = 0, hoch = 0;
        T.forEach((z, i) => {
          const k = teil(t, z, z + 0.5);
          if (k > 0 && k < 1) { kipp += Math.sin(k * Math.PI * 4) * (1 - k) * (0.13 + i * 0.06) * (i % 2 ? -1 : 1); hoch += Math.sin(Math.PI * klemm(k * 2.2)) * (0.05 + i * 0.07); }
          if (t >= z && klopf === i) {
            klopf++; offen = (i + 1) / 3; klang(i ? 'riss' : 'klopf'); b.wackel(0.16 + i * 0.1);
            const p = [zuf(-0.5, 0.5), zuf(-0.2, 0.6), 0.85];
            f.stoss(18 + i * 14, p, 3, [weiss, farbe('#ffe9b8'), i === 2 ? cl : weiss], { leben: 0.6, g: 0.09, fall: 6 });
            ei.stuecke.filter((s) => !s.v && s.riss < 0.16 + i * 0.12 && s.m.z > 0.2).slice(0, 2 + i).forEach((s) => (s.v = s.n.clone().multiplyScalar(2.4).add(new THREE.Vector3(0, 2, 0))));
          }
        });
        const glut = teil(t, T[2] + 0.3, da), enge = teil(t, da - 0.2, da);
        if (glut > 0 && !lade) { lade = true; klang('lade', da - t); }
        const quetsch = Math.sin(nach * Math.PI) * 0.2 * (nach < 1 ? 1 : 0) + enge * 0.16;
        ei.g.scale.set(1 + quetsch * 0.7, 1 - quetsch, 1 + quetsch * 0.7);
        const zitt = glut * glut * 0.06;
        ei.g.position.set(zuf(-zitt, zitt), unten + (1 - rein(fall) ** 0.6) * 5 + hoch - quetsch * 1.1, 0);
        ei.g.rotation.z = kipp + zuf(-zitt, zitt); ei.g.rotation.y = 0.3 + Math.sin(t) * 0.12;
        const spalt = offen * 0.03 + glut * 0.09;
        for (const s of ei.stuecke) {
          if (s.v) { s.v.y -= 9 * dt; s.mesh.position.addScaledVector(s.v, dt); s.mesh.rotation.x += dt * 7; s.mesh.rotation.z += dt * 5; if (s.mesh.position.y < -6) s.mesh.visible = false; continue; }
          const k = s.riss < offen * 0.75 + glut ? 1 : 0.15;
          s.mesh.position.copy(s.m).addScaledVector(s.n, spalt * k * (1 + 0.5 * Math.sin(t * 34 + s.m.x * 9) * glut)); s.mesh.scale.setScalar(1 - spalt * k * 1.4);
        }
        /* das Licht im Ei nimmt beim dritten Klopfer die Farbe der Seltenheit an */
        const verrat = teil(t, T[2], T[2] + 0.4);
        kern.material.color.copy(farbe('#fff1c9')).lerp(cl, verrat * 0.75);
        halo.material.color.copy(kern.material.color); halo.material.opacity = offen * 0.3 + glut * 0.5; halo.scale.setScalar(4.5 + glut * 3); halo.position.y = ei.g.position.y;
        fleck.scale.setScalar(2.6 * fall + 0.01); fleck.material.opacity = 0.55 * fall;
        if (glut > 0) for (let i = 0; i < 3; i++) { const a = zuf(TAU), w = zuf(2.2, 3.4); f.neu(Math.cos(a) * w, unten + Math.sin(a) * w, zuf(-0.6, 0.6), 0, 0, 0, i ? cl : weiss, { leben: 0.5, g: 0.09, ziel: [0, unten, 0] }); }
        return;
      }
      const q = t - da;
      if (!bum) {
        bum = true; kern.visible = false; tier.visible = true; klang('knall', r); b.hell(0.28 + r * 0.03, '#fff'); b.wackel(0.4 + r * 0.04);
        ei.g.position.set(0, unten, 0); ei.g.scale.setScalar(1); ei.g.rotation.set(0, 0, 0);
        for (const s of ei.stuecke) { if (!s.mesh.visible) continue; s.v = s.n.clone().multiplyScalar(zuf(3.4, 7)).add(new THREE.Vector3(0, zuf(1.5, 4.5), 0)); s.d = zuf(-9, 9); s.e = zuf(-9, 9); s.auf = zuf(1, 1.9); }
        const fs = r === 8 ? ['#ff5f7a', '#ffd23f', '#3ee08a', '#5ff3ff', '#b46bff'].map(farbe) : [cl, weiss, farbe('#ffe08a')];
        f.stoss(110 + r * 24, [0, unten, 0], 7 + r * 0.4, fs, { leben: 1.3, g: 0.13, brems: 1.5, fall: 4 });
        b.welle(c, [0, boden + 0.05, 0], 7 + r * 0.5, 0.9); b.welle('#ffffff', [0, unten, -0.4], 8, 0.6, { flach: false });
        halo.material.color.copy(cl);
      }
      for (const s of ei.stuecke) {
        if (!s.v || !s.mesh.visible) continue;
        s.v.y -= 14 * dt; s.mesh.position.addScaledVector(s.v, dt); s.mesh.rotation.x += (s.d || 5) * dt; s.mesh.rotation.z += (s.e || 5) * dt;
        if (s.mesh.position.y < boden - unten + 0.05 && s.v.y < 0) { s.mesh.position.y = boden - unten + 0.05; s.v.y *= -0.38; s.v.x *= 0.6; s.v.z *= 0.6; s.d *= 0.5; s.e *= 0.5; }
        const k = 1 - teil(q, s.auf || 1, (s.auf || 1) + 0.45); s.mesh.scale.setScalar(Math.max(0.001, k)); if (k <= 0) s.mesh.visible = false;
      }
      /* Sprung heraus, Landung mit Stauchen, dann lebt es */
      const sp = teil(q, 0.02, 0.72), ld = teil(q, 0.72, 1.12);
      tier.position.y = boden + Math.sin(Math.PI * sp) * 0.95;
      const gk = (0.25 + 0.75 * raus(teil(q, 0, 0.45))) * 0.92, fed = ld > 0 && ld < 1 ? Math.sin(ld * Math.PI * 2.5) * (1 - ld) * 0.26 : 0, streck = sp < 1 ? Math.sin(sp * Math.PI) * 0.14 : 0;
      tier.scale.set(gk * (1 + fed - streck * 0.5), gk * (1 - fed + streck), gk * (1 + fed - streck * 0.5));
      tier.rotation.y = (1 - raus(sp)) * -TAU + Math.sin(q * 0.8) * 0.22 * ld;
      if (sp >= 1 && !da2) { da2 = true; klang('hopp'); b.wackel(0.2); b.welle(c, [0, boden + 0.04, 0], 5, 0.6); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; f.neu(Math.cos(a) * 0.6, boden + 0.1, Math.sin(a) * 0.6, Math.cos(a) * 2.8, zuf(0.3, 1), Math.sin(a) * 2.8, farbe('#c8b8a0'), { leben: 0.6, g: 0.2, brems: 3 }); } }
      if (sp >= 1 && !ruhig()) haustierLebt(tier, q - 0.72);
      fleck.scale.setScalar(2.6 - Math.sin(Math.PI * sp) * 0.8);
      halo.material.opacity = 0.42 + 0.05 * Math.sin(q * 2.5); halo.scale.setScalar(6.5); halo.position.y = 0;
      strahl.material.opacity = teil(q, 0, 0.5) * (0.14 + r * 0.05); strahl.rotation.z = q * 0.2; strahl.scale.setScalar(7 + r * 0.4);
      if (r === 8) { const h = (q * 0.18) % 1; strahl.material.color.setHSL(h, 1, 0.6); tier.userData.fell.color.setHSL(h, 0.8, 0.5); }
      if (runen) { runen.scale.setScalar(4.6 * ueber(teil(q, 0.5, 1.1)) + 0.01); runen.material.opacity = teil(q, 0.5, 1) * 0.75; runen.rotation.z = q * 0.4; }
      if (saeule) saeule.material.opacity = teil(q, 0.3, 0.9) * (0.26 + 0.05 * Math.sin(q * 2));
      if (gross && q > 0.7) { const a = zuf(TAU); f.neu(Math.cos(a) * 2, boden, Math.sin(a) * 2 - 0.4, 0, zuf(0.8, 2), 0, cl, { leben: 1.6, g: 0.09, flacker: 1 }); }
    },
  });
}

// ── Wiedergeburt ─────────────────────────────────────────────
/* Münzen ziehen in einer Spirale in den Kern, alles wird still, dann breiten sich Flügel aus Licht aus */
function wiedergeburt(o) {
  const da = 3.1, N = 54, gold = farbe('#ffd84a'), rosa = farbe('#ff7aa8'), weiss = new THREE.Color(1, 1, 1), bahn = [];
  let kern, halo, strahl, ringe, federn = [], bum = false, stille = false, lade = false, M, dreh = new THREE.Object3D();
  return zeige({
    name: 'Wiedergeburt ' + o.nr, t: '#ff7aa8', da, dauer: da + 4.2, klasse: 'rb',
    text: `${titel('Wiedergeburt ' + o.nr + '!')}<span class="kino-mult"><s>×${esc(o.vorher)}</s><b>×${esc(o.jetzt)}</b><small>Münzwert</small></span><span class="kino-wert">${esc(o.zusatz)}</span>`,
    bau(b) {
      const geo = new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20); geo.rotateX(Math.PI / 2);
      M = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: farbe('#ffc83d'), metalness: 0.75, roughness: 0.25, emissive: farbe('#5a3400') }), N);
      for (let i = 0; i < N; i++) bahn.push({ a: zuf(TAU), r: zuf(2.6, 5.4), h: zuf(-1.6, 1.6), ab: zuf(0, 0.9), s: zuf(0.8, 1.5), v: null });
      kern = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 3), new THREE.MeshBasicMaterial({ color: rosa }));
      halo = schein(texSchein(), '#ff7aa8', 4, 0.6); halo.position.z = -0.6;
      strahl = schein(texStrahlen(), '#ffd84a', 10, 0); strahl.position.z = -2;
      ringe = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1 + i * 0.28, 0.025, 8, 72), new THREE.MeshBasicMaterial({ color: i % 2 ? rosa : gold, transparent: true })); b.welt.add(m); return m; });
      for (const s of [-1, 1]) for (let i = 0; i < 14; i++) {
        const lage = i < 8 ? 0 : 1, k = lage ? (i - 8) / 5 : i / 7, m = schein(texFeder(), lage ? '#fff0c0' : i % 2 ? '#ffb84a' : '#ff8a6a', 1, 0), g = new THREE.Group();
        const lang = (lage ? 1.15 : 2.1) - k * (lage ? 0.35 : 0.95); // Federn sitzen am Flügelarm, außen die längsten
        m.scale.set(lang * 0.4, lang, 1); m.position.y = lang / 2;
        g.position.z = -0.5 + lage * 0.06 - k * 0.03; g.userData = { s, k, lage }; g.add(m); b.welt.add(g); federn.push({ g, m });
      }
      b.welt.add(strahl, halo, kern, M);
    },
    schritt(t, dt, b) {
      const f = b.funken, zu = teil(t, 0, 2.5), still = teil(t, 2.55, 2.75);
      if (t < da) {
        if (!lade) { lade = true; klang('lade', 2.4); }
        for (let i = 0; i < N; i++) {
          const m = bahn[i], k = teil(t, m.ab, m.ab + 1.55), r = m.r * (1 - rein(k)), a = m.a + t * 1.2 + rein(k) * 9;
          dreh.position.set(Math.cos(a) * r, m.h * (1 - k) + Math.sin(a) * r * 0.25, Math.sin(a) * r); dreh.rotation.set(a, a * 2, 0); dreh.scale.setScalar(m.s * raus(teil(t, 0, 0.3)) * (k < 1 ? 1 : 0.001)); dreh.updateMatrix(); M.setMatrixAt(i, dreh.matrix);
          if (k > 0.96 && !m.weg) { m.weg = true; f.stoss(4, [0, 0, 0], 2.6, [gold], { leben: 0.4, g: 0.12 }); if (i % 6 === 0) klang('pling', Math.min(13, i >> 2)); }
          else if (k > 0.3 && Math.random() < 0.25) f.neu(dreh.position.x, dreh.position.y, dreh.position.z, 0, 0, 0, gold, { leben: 0.35, g: 0.1 });
        }
        M.instanceMatrix.needsUpdate = true;
        const puls = 1 + Math.sin(t * (6 + zu * 16)) * 0.05 * (1 + zu), k = (0.35 + zu * 0.95) * puls * (1 - 0.9 * rein(still));
        kern.scale.setScalar(k); kern.material.color.copy(rosa).lerp(gold, zu * 0.6).lerp(weiss, still);
        halo.scale.setScalar(k * 5.5); halo.material.opacity = 0.35 + zu * 0.45;
        ringe.forEach((m, i) => { m.rotation.set(t * (1 + i * 0.4) + i, t * (1.4 - i * 0.3), 0); m.scale.setScalar((1.5 - zu * 0.5) * (1 - 0.95 * still)); m.material.opacity = 0.9 * raus(teil(t, 0.1, 0.6)); });
        if (still > 0 && !stille) { stille = true; b.dom.classList.add('dunkel'); }
        if (zu > 0.5 && !stille) b.beben = Math.max(b.beben, einst().shake ? zu * 0.18 : 0);
        return;
      }
      const q = t - da;
      if (!bum) {
        bum = true; b.dom.classList.remove('dunkel'); klang('knall', 7); klang('tief'); b.hell(0.65, '#fff6da'); b.wackel(0.75);
        kern.visible = false; ringe.forEach((m) => (m.visible = false));
        f.stoss(260, [0, 0, 0], 9, [gold, rosa, weiss], { leben: 1.6, g: 0.15, brems: 1.4 });
        for (let i = 0; i < 3; i++) b.welle(['#ffffff', '#ffd84a', '#ff7aa8'][i], [0, 0, -0.4], 9 + i * 3, 0.8 + i * 0.3, { flach: false });
        for (const m of bahn) { const a = zuf(TAU); m.v = new THREE.Vector3(Math.cos(a) * zuf(1, 6), zuf(3, 9), Math.sin(a) * zuf(0, 4)); m.p = new THREE.Vector3(); }
      }
      bahn.forEach((m, i) => { m.v.y -= 9 * dt; m.p.addScaledVector(m.v, dt); dreh.position.copy(m.p); dreh.rotation.set(q * 6 + i, q * 8 + i, 0); dreh.scale.setScalar(m.s * 1.2); dreh.updateMatrix(); M.setMatrixAt(i, dreh.matrix); });
      M.instanceMatrix.needsUpdate = true;
      /* Flügel: Funken entlang geschwungener Federn, sie schlagen langsam */
      const auf = ueber(teil(q, 0.05, 0.9)), schlag = Math.sin(q * 2.6) * 0.16, weg = 1 - teil(q, 3.3, 4.2);
      if (!ruhig()) for (let i = 0; i < (sparsam() ? 5 : 15) * weg; i++) {
        const s = i % 2 ? 1 : -1, fd = Math.floor(zuf(6)), k = Math.sqrt(Math.random()), w = 0.85 - fd * 0.24 + schlag, l = (3.3 - fd * 0.35) * auf * k;
        f.neu(s * (0.25 + Math.cos(w) * l), 0.1 + Math.sin(w) * l - k * k * 0.75, -0.3, s * 0.25, -0.3, 0, k > 0.75 ? rosa : k > 0.35 ? gold : weiss, { leben: 0.42, g: 0.19 - k * 0.07 });
      }
      for (const { g, m } of federn) { const { s, k, lage } = g.userData, o = ueber(teil(q, 0.05 + k * 0.25, 0.8 + k * 0.3)); g.position.x = s * (0.14 + (1 - k) * 1.25 * o); g.position.y = -0.25 + (1 - k) * (0.95 + schlag * 1.6) * o; g.rotation.z = -s * ((0.62 + k * 1.5 + lage * 0.1) * o - schlag * 0.9); g.scale.setScalar(Math.max(0.01, o)); m.material.opacity = teil(q, 0.05, 0.5) * (lage ? 0.5 : 0.62) * weg; }
      halo.scale.setScalar(4 + Math.sin(q * 3) * 0.3); halo.material.color.copy(gold); halo.material.opacity = 0.7 * weg;
      strahl.material.opacity = teil(q, 0, 0.4) * 0.5 * weg; strahl.rotation.z = q * 0.25;
    },
  });
}

// ── Supernova ────────────────────────────────────────────────
/* Der Stern bläht sich auf, stürzt in sich zusammen, einen Augenblick ist alles dunkel, dann zerreißt es ihn:
   Schockschalen, Nebel und Edelsteine füllen das All */
function supernova(o) {
  const da = 4.5, F = ['#ff5fd2', '#5ff3ff', '#8a5cf0', '#ffd23f'], fl = F.map(farbe), weiss = new THREE.Color(1, 1, 1);
  let stern, halo, strahl, linse, nebel = [], steine = [], huellen = [], bum = false, dunkel = false, lade = false;
  return zeige({
    name: 'Supernova', t: '#ff5fd2', da, dauer: da + 5.4, klasse: 'all nova', hoch: 0.08,
    text: `${titel('Supernova!', 'regenbogen')}<span class="kino-stufe">Der Juwelnebel ist offen</span><span class="kino-wert">${esc(o.zusatz)}</span>`,
    bau(b) {
      const n = 700, p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const a = zuf(TAU), h = zuf(-1, 1), q = Math.sqrt(1 - h * h), r = zuf(18, 60); p.set([Math.cos(a) * q * r, h * r, -Math.abs(Math.sin(a) * q * r) - 4], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      b.sc.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.8 })));
      /* brodelnde Oberfläche */
      stern = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
        uniforms: { t: { value: 0 }, heiss: { value: 0 } },
        vertexShader: 'varying vec3 p,n,s;void main(){p=position;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);s=-m.xyz;gl_Position=projectionMatrix*m;}',
        fragmentShader: 'uniform float t,heiss;varying vec3 p,n,s;float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}float N(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float a=N(p*4.6+t*.35)*.45+N(p*9.-t*.5)*.33+N(p*19.+t)*.22;float r=pow(1.-max(0.,dot(normalize(n),normalize(s))),2.2);vec3 c=mix(vec3(.42,.03,.02),vec3(1.,.36,.05),smoothstep(.28,.55,a));c=mix(c,vec3(1.,.9,.5),smoothstep(.55,.78,a));c+=vec3(1.,.42,.16)*r*.9;gl_FragColor=vec4(mix(c,vec3(1.),heiss),1.);}',
      }));
      halo = schein(texSchein(), '#ff7a2f', 5, 0.7); halo.position.z = -0.5;
      strahl = schein(texStrahlen(), '#ffffff', 16, 0); strahl.position.z = -3;
      linse = schein(texSaeule(), '#cfe9ff', 1, 0); linse.rotation.z = Math.PI / 2; linse.position.z = 0.6;
      b.welt.add(strahl, halo, stern, linse);
      for (let i = 0; i < 9; i++) { const m = schein(texSchein(), F[i % 4], 0.01, 0); const a = (i / 9) * TAU; m.position.z = -2.5 - (i % 3) * 0.4; m.userData = { x: Math.cos(a) * zuf(1.6, 3.6), y: Math.sin(a) * zuf(0.8, 2), g: zuf(5, 8.5) }; b.welt.add(m); nebel.push(m); }
      const kr = new THREE.OctahedronGeometry(0.24, 0); kr.scale(1, 1.45, 1);
      for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(kr, new THREE.MeshStandardMaterial({ color: fl[i % 4], emissive: fl[i % 4].clone().multiplyScalar(0.4), metalness: 0.2, roughness: 0.08, flatShading: true })); m.visible = false; m.userData = { a: (i / 16) * TAU, r: 1.9 + (i % 3) * 0.6, s: zuf(0.7, 1.4), n: zuf(-0.3, 0.3) }; b.welt.add(m); steine.push(m); }
    },
    schritt(t, dt, b) {
      const f = b.funken, gr = teil(t, 0, 3.1), sturz = teil(t, 3.1, 3.75), still = t > 3.75 && t < da;
      stern.material.uniforms.t.value += dt * (1 + gr * 3);
      if (t < da) {
        if (!lade) { lade = true; klang('lade', 3.1); }
        const k = still ? 0.05 : (0.55 + weich(gr) * 1.15 + Math.sin(t * (4 + gr * 14)) * 0.03 * (1 + gr * 2)) * (1 - 0.96 * rein(sturz));
        stern.scale.setScalar(k); stern.rotation.y += dt * (0.3 + sturz * 9); stern.material.uniforms.heiss.value = sturz;
        halo.scale.setScalar(k * 4.6 + (still ? 0.7 : 0)); halo.material.color.copy(farbe('#ff7a2f')).lerp(weiss, sturz); halo.material.opacity = still ? 0.9 : 0.5 + gr * 0.3;
        if (gr > 0.4 && !sturz) { b.beben = Math.max(b.beben, einst().shake ? gr * 0.22 : 0); const a = zuf(TAU); f.neu(Math.cos(a) * k, Math.sin(a) * k, 0, Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0, farbe('#ff9a3d'), { leben: 0.9, g: 0.16, brems: 1 }); }
        if (sturz > 0 && !still) for (let i = 0; i < 9; i++) { const a = zuf(TAU), r = zuf(3, 6); f.neu(Math.cos(a) * r, Math.sin(a) * r, 0, -Math.sin(a) * 5, Math.cos(a) * 5, 0, i % 2 ? weiss : fl[1], { leben: 0.45, g: 0.11, ziel: [0, 0, 0] }); }
        if (still && !dunkel) { dunkel = true; b.dom.classList.add('dunkel'); }
        linse.scale.set(0.08, still ? teil(t, 3.8, da) * 9 : 0.01, 1); linse.material.opacity = still ? 0.8 : 0;
        return;
      }
      const q = t - da;
      if (!bum) {
        bum = true; b.dom.classList.remove('dunkel'); stern.visible = false; klang('tief'); klang('knall', 9); b.hell(1, '#fff'); b.wackel(1);
        f.stoss(480, [0, 0, 0], 15, [weiss, ...fl], { leben: 2.4, g: 0.17, brems: 1.1 });
        for (let i = 0; i < 4; i++) b.welle(i ? F[i - 1] : '#ffffff', [0, 0, -0.5 - i * 0.2], 13 + i * 4, 1 + i * 0.45, { flach: false });
        for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ uniforms: { c: { value: fl[i] }, d: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 n,s;void main(){n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);s=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 c;uniform float d;varying vec3 n,s;void main(){float r=pow(1.-abs(dot(normalize(n),normalize(s))),3.);gl_FragColor=vec4(c,r*d);}' })); b.welt.add(m); huellen.push(m); }
      }
      huellen.forEach((m, i) => { const k = teil(q, i * 0.2, 2.6 + i * 0.4); m.scale.setScalar(0.1 + raus(k) * (4.6 + i * 2)); m.material.uniforms.d.value = (1 - k) * 0.9; });
      const weg = 1 - teil(q, 4.6, 5.4);
      nebel.forEach((m, i) => { const u = m.userData, k = raus(teil(q, 0, 1.8)); m.position.x = u.x * k; m.position.y = u.y * k; m.scale.setScalar(u.g * k + 0.01); m.material.opacity = 0.26 * teil(q, 0, 0.5) * weg * (0.85 + 0.15 * Math.sin(q + i)); });
      steine.forEach((m) => { const u = m.userData, k = raus(teil(q, 0.1, 1.5)), a = u.a + q * 0.35 + (1 - k) * 3; m.visible = true; m.position.set(Math.cos(a) * u.r * 1.35 * k, Math.sin(a) * u.r * 0.42 * k + u.n, Math.sin(a) * u.r * 0.8 * k); m.rotation.set(q * u.s, q * 1.4 * u.s + u.a, 0); m.scale.setScalar(u.s * k * weg + 0.001); });
      halo.scale.setScalar(5 + Math.sin(q * 2) * 0.4); halo.material.color.copy(weiss); halo.material.opacity = 0.75 * weg;
      strahl.material.opacity = (0.75 - teil(q, 0, 2) * 0.45) * weg; strahl.rotation.z = q * 0.12; strahl.scale.setScalar(10 + raus(teil(q, 0, 1.2)) * 8);
      linse.scale.set(0.16 * (1 - teil(q, 0, 1.4)) + 0.001, 18, 1); linse.material.opacity = 1 - teil(q, 0, 1.4);
      if (q > 0.8 && Math.random() < 0.5) { const s = steine[Math.floor(zuf(16))].position; f.neu(s.x, s.y, s.z, 0, 0, 0, weiss, { leben: 0.5, g: 0.22, flacker: 1 }); }
    },
  });
}

// ── Effekte in der 3D-Welt ───────────────────────────────────
let weltFunken = null;
function wf() {
  const I = X.ISL;
  if (!weltFunken) {
    weltFunken = new Funken(sparsam() ? 260 : 700, sparsam() ? 0.4 : 1);
    I.sc.add(weltFunken.obj);
  }
  return weltFunken;
}
/* jedes Bild aus der Spielschleife */
function weltBild(dt) {
  if (!weltFunken) return;
  weltFunken.mat.uniforms.h.value = X.ISL.R.domElement.height / 2;
  weltFunken.schritt(dt);
}
function weltDing(m, dauer, tu) {
  const I = X.ISL;
  I.sc.add(m);
  let t = 0;
  I.fxs.push((dt) => {
    const k = Math.min(1, (t += dt) / dauer);
    tu(k, dt, t);
    if (k < 1) return true;
    I.sc.remove(m);
    m.traverse((o) => { if (o.geometry && o.geometry !== lager.flaeche && !o.userData.fremd) o.geometry.dispose(); if (o.material && !o.userData.fremd) o.material.dispose(); });
    return false;
  });
}
function bodenWelle(p, c, bis, dauer) {
  const m = schein(texRing(), c, 0.01, 0.9);
  m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.y + 0.25, p.z);
  weltDing(m, dauer, (k) => { m.scale.setScalar(0.01 + raus(k) * bis); m.material.opacity = 0.9 * (1 - k); });
}
/* Münze oder Edelstein eingesammelt: hüpft hoch, dreht sich schnell und saust in die Figur; seltene mit Lichtsäule */
function sammeln(m, c, stufe) {
  const I = X.ISL, W = X.W;
  if (ruhig() || !W.pos) { if (m.parent) m.parent.remove(m); return; }
  const f = wf(), von = m.position.clone(), cl = farbe(c), weiss = new THREE.Color(1, 1, 1), ziel = new THREE.Vector3(), gr = m.scale.x;
  f.stoss(18 + stufe * 7, [von.x, von.y, von.z], 9 + stufe, [cl, weiss], { leben: 0.6, g: 0.55, brems: 2, fall: 14, auf: 4 });
  bodenWelle({ x: von.x, y: von.y - 2, z: von.z }, c, 9 + stufe * 1.5, 0.5);
  if (stufe >= 3) { const s = schein(texSaeule(), c, 1, 0); s.position.set(von.x, von.y + 16, von.z); s.rotation.y = W.yaw; weltDing(s, 0.9, (k) => { s.scale.set(4.5 * (1 - k * 0.6), 44, 1); s.material.opacity = Math.sin(Math.PI * Math.sqrt(k)) * 0.75; }); }
  let t = 0;
  I.fxs.push((dt) => {
    t += dt;
    const k = Math.min(1, t / 0.46), h = Math.sin(Math.PI * Math.min(1, k * 1.25)) * 3.2;
    ziel.set(W.pos.x - Math.sin(W.yaw) * 1.4, W.pos.y + 2.6, W.pos.z - Math.cos(W.yaw) * 1.4);
    m.position.lerpVectors(von, ziel, rein(k)); m.position.y += h;
    m.rotation.y += dt * (10 + k * 26); m.scale.setScalar(gr * (1 + Math.sin(Math.PI * Math.min(1, k * 2)) * 0.25) * (1 - 0.85 * rein(k)));
    if (k > 0.3) f.neu(m.position.x, m.position.y, m.position.z, zuf(-1, 1), zuf(-1, 1), zuf(-1, 1), cl, { leben: 0.3, g: 0.5 });
    if (k < 1) return true;
    if (m.parent) m.parent.remove(m);
    f.stoss(8, [ziel.x, ziel.y, ziel.z], 5, [cl, weiss], { leben: 0.35, g: 0.35 });
    return false;
  });
}
/* Levelaufstieg um die Figur: Ringe steigen auf, Funkenspirale */
function stufe(c) {
  const W = X.W;
  if (ruhig() || !X.ISL.ready || !W.on || !W.pos) return;
  const f = wf(), p = W.pos, cl = farbe(c), g = new THREE.Group(), ringe = [0, 1, 2].map(() => { const r = schein(texRing(), c, 6, 0); r.rotation.x = -Math.PI / 2; g.add(r); return r; });
  bodenWelle(p, c, 18, 0.8);
  weltDing(g, 1.5, (k, dt, t) => {
    g.position.copy(p);
    ringe.forEach((r, i) => { const q = klemm(k * 1.5 - i * 0.2); r.position.y = 0.3 + q * 7; r.material.opacity = Math.sin(Math.PI * q) * 0.9; r.scale.setScalar(6.5 - q * 2.2); });
    for (let i = 0; i < 3; i++) { const a = t * 9 + (i / 3) * TAU; f.neu(p.x + Math.cos(a) * 2.4, p.y + k * 7.5, p.z + Math.sin(a) * 2.4, 0, 1.5, 0, cl, { leben: 0.7, g: 0.6 }); }
  });
}
/* Portal gekauft: Die Kamera zeigt das Portal, das Schloss zittert, Ketten zerspringen, Farbe flutet zurück.
   auf() macht das Portal im Spiel farbig, danach() läuft am Schluss. */
function portalAuf(p, c, auf, danach) {
  const I = X.ISL, W = X.W;
  if (ruhig() || knapp() || !I.ready || !W.on || !W.pos || I.anim) return false;
  const n = new THREE.Vector3(p.nx, 0, p.nz), mitte = new THREE.Vector3(p.x, p.y, p.z), f = wf(), cl = farbe(c), gold = farbe('#ffd23f'), weiss = new THREE.Color(1, 1, 1);
  if (new THREE.Vector3().subVectors(W.pos, mitte).dot(n) < 0) n.negate();
  const seite = new THREE.Vector3(-n.z, 0, n.x), g = new THREE.Group(), vor = mitte.clone().addScaledVector(n, 1.6);
  const metall = new THREE.MeshStandardMaterial({ color: farbe('#c4ccd8'), metalness: 0.5, roughness: 0.35 }), messing = new THREE.MeshStandardMaterial({ color: gold, metalness: 0.45, roughness: 0.3, emissive: farbe('#4a3000') });
  const teile = [], glied = new THREE.TorusGeometry(0.62, 0.17, 8, 16);
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) {
    const k = (i / 12 - 0.5) * 2, m = new THREE.Mesh(glied, metall);
    m.position.copy(vor).addScaledVector(seite, k * p.hh * 0.86); m.position.y += k * s * p.hh * 0.6; m.rotation.set(i % 2 ? 1.2 : 0, Math.atan2(n.x, n.z), s * 0.6); m.scale.set(1.25, 0.85, 1);
    teile.push({ m }); g.add(m);
  }
  const schloss = new THREE.Group(); schloss.position.copy(vor).addScaledVector(n, 0.8); schloss.rotation.y = Math.atan2(n.x, n.z);
  const korpus = new THREE.Mesh(block(2.7, 2.2, 0.9, 0.3), messing), buegel = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.22, 10, 24, Math.PI), metall), loch = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ color: 0x1b1626 }));
  buegel.position.y = 1.1; loch.position.z = 0.5; schloss.add(korpus, buegel, loch); g.add(schloss);
  const halo = schein(texSchein(), c, p.hh * 3.4, 0); halo.position.copy(mitte).addScaledVector(n, 0.8); halo.rotation.y = schloss.rotation.y; g.add(halo);
  const t0 = { p: I.cam.position.clone(), l: (I.lastLook || mitte).clone() }, kam = mitte.clone().addScaledVector(n, 19).addScaledVector(seite, 5); kam.y += 2;
  let t = 0, bum = false, klack = false;
  I.anim = true; I.blend = null;
  if (document.pointerLockElement) document.exitPointerLock();
  I.camF = (P, L) => {
    const e = weich(klemm(t / 0.7)), nah = weich(teil(t, 0.7, 1.3)) * 3 - raus(teil(t, 1.3, 1.9)) * 4;
    P.lerpVectors(t0.p, kam, e).addScaledVector(n, -nah * e); L.lerpVectors(t0.l, mitte, e);
    const w = einst().shake ? (t > 1.3 ? Math.max(0, 0.5 - (t - 1.3)) : teil(t, 0.7, 1.3) * 0.1) : 0;
    P.x += zuf(-w, w); P.y += zuf(-w, w);
  };
  weltDing(g, 2.7, (k, dt) => {
    t += dt;
    if (t < 1.3) {
      const z = teil(t, 0.7, 1.3); schloss.rotation.z = Math.sin(t * 48) * 0.14 * z; schloss.scale.setScalar(1 + z * 0.18); buegel.position.y = 1.1 + raus(teil(t, 1.12, 1.24)) * 0.55;
      if (t > 1.12 && !klack) { klack = true; klang('schloss'); }
      if (z > 0) { const a = zuf(TAU); f.neu(mitte.x + seite.x * Math.cos(a) * p.hh, mitte.y + Math.sin(a) * p.hh, mitte.z + seite.z * Math.cos(a) * p.hh, 0, 0, 0, cl, { leben: 0.6, g: 0.7, ziel: [vor.x, vor.y, vor.z] }); }
    } else {
      if (!bum) {
        bum = true; auf(); klang('knall', 5);
        for (const q of [...teile, { m: schloss }]) { q.v = new THREE.Vector3().subVectors(q.m.position, mitte).multiplyScalar(zuf(1, 2.2)).addScaledVector(n, zuf(4, 13)); q.v.y += zuf(4, 12); q.d = zuf(-9, 9); if (q.m === schloss) teile.push(q); }
        f.stoss(150, [vor.x, vor.y, vor.z], 24, [cl, gold, weiss], { leben: 1.1, g: 0.8, brems: 1.4, fall: 12 });
        const w = schein(texRing(), c, 0.01, 1); w.position.copy(vor); w.rotation.y = schloss.rotation.y; weltDing(w, 0.8, (e) => { w.scale.setScalar(raus(e) * p.hh * 6 + 0.01); w.material.opacity = 1 - e; });
      }
      for (const q of teile) if (q.v) { q.v.y -= 34 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.d * dt; q.m.rotation.z += q.d * dt; q.m.scale.multiplyScalar(1 - dt * 0.9); }
      const q = t - 1.3; halo.material.opacity = Math.max(0, 0.95 - q * 0.75);
      const a = q * 7; for (let i = 0; i < 2; i++) f.neu(mitte.x + seite.x * Math.cos(a + i * Math.PI) * p.hh * 0.9, mitte.y + Math.sin(a + i * Math.PI) * p.hh * 0.9, mitte.z + seite.z * Math.cos(a + i * Math.PI) * p.hh * 0.9, n.x * 2, 0, n.z * 2, i ? cl : weiss, { leben: 0.8, g: 0.8 });
    }
    if (k >= 1) { I.camF = null; I.anim = false; if (W.on) I.blend = { p: I.cam.position.clone(), l: mitte.clone(), t0: performance.now(), dur: 600 }; danach(); }
  });
  return true;
}
/* Figur: weiche Übergänge zwischen Stehen, Laufen, Springen und Landen. lauf = 0–1, tempo = Studs je Sekunde */
const fig = { lauf: 0, phase: 0, luft: 0, land: 0, war: true, vy: 0, salto: 0, air: 0, neig: 0, seite: 0, staub: 0 };
function figur(av, dt, { lauf, tempo, boden, vy, air, dreh }) {
  const u = av.userData, z = (a, b, s) => a + (b - a) * Math.min(1, dt * s), I = X.ISL, p = av.position, zeigt = av.visible && !sparsam() && !ruhig();
  fig.lauf = z(fig.lauf, lauf > 0.05 ? 1 : 0, 11); fig.luft = z(fig.luft, boden ? 0 : 1, 16);
  const vor = Math.floor(fig.phase / Math.PI); fig.phase += dt * Math.max(0, tempo) * 0.62 * (lauf > 0.05 ? 1 : 0);
  if (boden && !fig.war) { fig.land = Math.min(1, Math.abs(fig.vy) / 55); if (zeigt && fig.land > 0.3) staub(p, 12, 6); }
  if (air > fig.air) { fig.salto = 1; if (zeigt) bodenWelle({ x: p.x, y: p.y - 0.3, z: p.z }, '#cfe9ff', 6, 0.4); }
  fig.air = air; fig.war = boden; fig.vy = vy;
  fig.land = Math.max(0, fig.land - dt * 4.5); fig.salto = Math.max(0, fig.salto - dt * 2.4);
  if (zeigt && boden && lauf > 0.05 && Math.floor(fig.phase / Math.PI) !== vor) staub(p, tempo > 20 ? 4 : 2, 2);
  const s = Math.sin(fig.phase), am = fig.lauf * (1 - fig.luft) * Math.min(1.05, 0.55 + tempo * 0.018), t = I.t, still = 1 - fig.lauf, L = fig.luft;
  const steigt = klemm(vy / 45, -1, 1), hocke = Math.sin(fig.land * Math.PI) * 0.22;
  u.legL.rotation.x = s * am + L * (0.55 + steigt * 0.35); u.legR.rotation.x = -s * am + L * (-0.35 + steigt * 0.2);
  u.armL.rotation.x = -s * am * 0.95 + L * (-1.1 - steigt * 1.3) + still * Math.sin(t * 1.6) * 0.04; u.armR.rotation.x = s * am * 0.95 + L * (-1.1 - steigt * 1.3) - still * Math.sin(t * 1.6) * 0.04;
  u.armL.rotation.z = -0.05 - still * (0.03 + Math.sin(t * 1.9) * 0.025) - L * 0.35; u.armR.rotation.z = -u.armL.rotation.z;
  fig.neig = z(fig.neig, lauf > 0.05 ? -Math.min(0.2, tempo * 0.007) : 0, 8); fig.seite = z(fig.seite, klemm(dreh * 0.5, -0.16, 0.16) * fig.lauf, 8);
  av.rotation.order = 'YXZ'; av.rotation.x = fig.neig + (fig.salto ? -weich(1 - fig.salto) * TAU : 0); av.rotation.z = fig.seite;
  p.y += Math.abs(Math.cos(fig.phase)) * 0.16 * am;
  if (fig.salto) { const w = av.rotation.x, h = 2.5 * Math.sin(w); p.y += 2.5 - 2.5 * Math.cos(w); p.x -= Math.sin(av.rotation.y) * h; p.z -= Math.cos(av.rotation.y) * h; } // Salto um die Körpermitte
  av.scale.set(1 + hocke * 0.7, 1 - hocke + Math.max(0, steigt) * L * 0.07 + still * Math.sin(t * 1.9) * 0.006, 1 + hocke * 0.7);
  u.head.rotation.x = still * Math.sin(t * 0.9) * 0.05 - fig.neig * 0.7; u.head.rotation.y = still * Math.sin(t * 0.55) * 0.18;
}
function staub(p, n, tempo) {
  const f = wf(), c = farbe('#8a7c68');
  for (let i = 0; i < n; i++) { const a = zuf(TAU); f.neu(p.x + Math.cos(a) * 0.4, p.y + 0.3, p.z + Math.sin(a) * 0.4, Math.cos(a) * tempo, zuf(0.5, 2.5), Math.sin(a) * tempo, c, { leben: 0.45, g: zuf(0.7, 1.3), brems: 3 }); }
}

// ── Effekte auf der Oberfläche ───────────────────────────────
/* Funken und Ring aus der Mitte eines Elements */
function knall(ziel, c, n = 14, weit = 90) {
  if (!ziel || ruhig()) return;
  const r = ziel.getBoundingClientRect();
  if (!r.width) return;
  const h = el('div', 'fx-knall'); h.style.left = r.left + r.width / 2 + 'px'; h.style.top = r.top + r.height / 2 + 'px'; h.style.setProperty('--t', c);
  document.body.append(h);
  const ring = el('b'); h.append(ring);
  ring.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${weit / 26})`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
  for (let i = 0; i < (sparsam() ? n / 2 : n); i++) {
    const s = el('i'), a = (i / n) * TAU + zuf(-0.2, 0.2), w = weit * zuf(0.6, 1.25), g = zuf(0.6, 1.4);
    h.append(s);
    s.animate([{ transform: `translate(-50%,-50%) scale(${g})`, opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * w}px),calc(-50% + ${Math.sin(a) * w}px)) scale(${g * 0.8}) rotate(180deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * w * 1.15}px),calc(-50% + ${Math.sin(a) * w * 1.15 + 26}px)) scale(0) rotate(300deg)`, opacity: 0 }], { duration: zuf(520, 820), easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => h.remove(), 900);
}
/* Bild fliegt im Bogen von der Bildmitte zu einem Knopf, der Knopf federt */
function fliegZu(ziel, bild, c) {
  if (!ziel || ruhig()) return;
  const r = ziel.getBoundingClientRect();
  if (!r.width || r.right < 4) return;
  const s = X.stage.getBoundingClientRect(), x = s.left + s.width / 2, y = s.top + s.height * 0.6, dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y;
  const m = el('div', 'fx-flug', bild); m.style.left = x + 'px'; m.style.top = y + 'px'; document.body.append(m);
  const q = (k, g) => `translate(-50%,-50%) translate(${dx * k}px,${dy * k - Math.sin(Math.PI * k) * 110}px) scale(${g}) rotate(${k * 360}deg)`;
  m.animate([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => ({ transform: q(k, k === 0 ? 0.3 : 1.05 - k * 0.6), opacity: k === 1 ? 0.6 : 1 })), { duration: 560, delay: 330, easing: 'cubic-bezier(.45,.05,.7,.6)', fill: 'both' }).onfinish = () => {
    m.remove(); ziel.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16,.9)' }, { transform: 'scale(.95,1.08)' }, { transform: 'scale(1)' }], { duration: 320 }); knall(ziel, c, 8, 46);
  };
}
/* Reise: Sterntunnel hinter dem Weltnamen, läuft, bis das Element verschwindet */
function warp(ov, farben) {
  if (ruhig()) return;
  let cv = ov.querySelector('canvas');
  if (!cv) { cv = el('canvas', 'tpov-cv'); ov.prepend(cv); }
  const x = cv.getContext('2d'), n = sparsam() ? 90 : 240, st = Array.from({ length: n }, () => ({ a: zuf(TAU), r: zuf(0.08, 1), z: zuf(0.05, 1), c: farben[Math.floor(zuf(farben.length))] }));
  let last = performance.now(), t = 0;
  const marke = (ov.fxLauf = {});
  const lauf = (now) => {
    if (ov.hidden || ov.fxLauf !== marke) return;
    requestAnimationFrame(lauf);
    const dt = Math.min(0.05, (now - last) / 1000), w = (cv.width = ov.clientWidth), h = (cv.height = ov.clientHeight), m = Math.hypot(w, h) * 0.5;
    last = now; t += dt;
    const v = 0.35 + weich(klemm(t / 0.6)) * 1.5 + (ov.classList.contains('out') ? 3 : 0);
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (const s of st) {
      const alt = s.z; s.z -= dt * v * 0.55; s.a += dt * 0.35;
      if (s.z < 0.04) { s.z = 1; s.a = zuf(TAU); continue; }
      const r0 = (s.r * m * 0.16) / alt, r1 = (s.r * m * 0.16) / s.z, l = Math.max(r1 - r0, 1.5) * 2.4;
      x.globalAlpha = Math.min(1, (1 - s.z) * 1.4); x.strokeStyle = s.c; x.lineWidth = 0.8 + (1 - s.z) * 3.4;
      x.beginPath(); x.moveTo(w / 2 + Math.cos(s.a) * r1, h / 2 + Math.sin(s.a) * r1); x.lineTo(w / 2 + Math.cos(s.a - 0.03) * (r1 - l), h / 2 + Math.sin(s.a - 0.03) * (r1 - l)); x.stroke();
    }
    x.globalAlpha = 1;
  };
  requestAnimationFrame(lauf);
}

window.Effekte = {
  init(o) {
    X = o;
    Promise.all([import(new URL('../../muenzen/js/coins.js', HIER).href), import(new URL('../../muenzen/js/emblems.js', HIER).href)])
      .then(([a, b]) => { muenzen = { coins: Object.fromEntries(a.COINS.map((c) => [c.name, c])), renderEmblem: b.renderEmblem }; })
      .catch((e) => console.warn('Münzmotive fehlen:', e));
  },
  get offen() { return !!akt || schlange.length > 0; },
  get akt() { return akt; },
  weiter() { if (akt) akt.weiter(); },
  /* alles schließen (Zurück zum Startbildschirm) */
  leeren() { schlange.length = 0; if (akt) akt.ende(); },
  fund, schluepfen, wiedergeburt, supernova, sammeln, stufe, portalAuf, figur, weltBild, knall, fliegZu, warp, klang, buchstaben,
};
})();
