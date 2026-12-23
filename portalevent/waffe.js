/* Siegelbrecher: the weapon of the Portal-Event, part 2.
   Model, shot animation and projectiles live here (the sounds are in klang.js) so that the weapon preview (waffe.html) and the event (index.html) show exactly the same thing.
   Units are studs at avatar scale (the blocky avatar is 6 studs tall); the barrel points along +z, the grip (hand) sits at the origin. */
(function () {
'use strict';
const S = {};
let TX = null;

function canvasTex(THREE, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
const rep = (t) => { t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return t; };
// one sign of the seal, always the same for the same number
function rune(x, cx, cy, r, n) {
  const p = [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]], q = (i) => p[(n * (i + 3) + i * i * 5) % 9];
  x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); for (let i = 0; i < 3; i++) { const a = q(i), b = q(i + 4); if (a === b) continue; x.moveTo(cx + a[0] * r * .62, cy + a[1] * r); x.lineTo(cx + b[0] * r * .62, cy + b[1] * r); } x.stroke();
}
function inlay(x, c, glow) {
  x.strokeStyle = x.fillStyle = c; x.lineCap = x.lineJoin = 'round';
  if (glow) { x.lineWidth = 7; for (let i = 0; i < 11; i++) rune(x, 470 + i * 47, 312, 19, i * 5 + 2); x.lineWidth = 5; x.beginPath(); x.moveTo(400, 190); x.lineTo(560, 190); x.lineTo(610, 140); x.lineTo(980, 140); x.moveTo(400, 215); x.lineTo(700, 215); x.lineTo(735, 180); x.lineTo(980, 180); x.stroke(); for (const [a, b] of [[610, 140], [735, 180], [980, 140], [980, 180]]) { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); } return; }
  x.lineWidth = 8; x.beginPath(); x.moveTo(20, 60); x.lineTo(20, 330); x.lineTo(60, 366); x.lineTo(960, 366); x.lineTo(1004, 320); x.lineTo(1004, 80); x.lineTo(960, 36); x.lineTo(60, 26); x.closePath(); x.stroke();
  x.lineWidth = 3; x.beginPath(); x.moveTo(440, 272); x.lineTo(985, 272); x.moveTo(440, 350); x.lineTo(975, 350); x.stroke();
  // scrolls that grow out of the crystal window
  const curl = (cx, cy, r, d, a0) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40, a = a0 + d * k * 8.4, q = r * (1 - k * .86); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.stroke(); };
  x.lineWidth = 6; curl(92, 96, 44, 1, 2.6); curl(92, 296, 44, -1, -2.6); curl(440, 92, 40, -1, .4); x.lineWidth = 5; curl(520, 82, 26, 1, 3.4); curl(600, 78, 20, -1, .2);
  for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(660 + i * 36, 78 + Math.sin(i * 1.4) * 9, 13, 5.5, Math.sin(i * 1.4) * .8, 0, 7); x.fill(); }
  x.lineWidth = 9; x.beginPath(); x.arc(262, 190, 128, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(262, 190, 142, 0, 7); x.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; x.beginPath(); x.arc(262 + Math.cos(a) * 153, 190 + Math.sin(a) * 153, i % 6 ? 3.5 : 8, 0, 7); x.fill(); }
}
function textures(THREE) {
  if (TX) return TX;
  TX = {
    glow: canvasTex(THREE, 128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.22, 'rgba(255,255,255,.6)'); g.addColorStop(.55, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
    star: canvasTex(THREE, 256, 256, (x) => {
      x.translate(128, 128); x.globalCompositeOperation = 'lighter';
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 120); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,236,170,.75)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 120, 0, 7); x.fill();
      for (let i = 0; i < 8; i++) { x.save(); x.rotate(i / 8 * Math.PI * 2); const L = i % 2 ? 80 : 126, W = i % 2 ? 7 : 12; const r = x.createLinearGradient(0, 0, L, 0); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,210,110,0)'); x.fillStyle = r; x.beginPath(); x.moveTo(0, -W); x.lineTo(L, 0); x.lineTo(0, W); x.fill(); x.restore(); }
    }),
    ring: canvasTex(THREE, 256, 256, (x) => { const g = x.createRadialGradient(128, 128, 70, 128, 128, 126); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.72, 'rgba(255,255,255,.9)'); g.addColorStop(.8, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }),
    coin: canvasTex(THREE, 128, 128, (x) => {
      const g = x.createRadialGradient(54, 50, 6, 64, 64, 64); g.addColorStop(0, '#fff3b8'); g.addColorStop(.55, '#ffcf45'); g.addColorStop(1, '#b97a12'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 64, 0, 7); x.fill();
      x.strokeStyle = '#8a5408'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.stroke(); x.lineWidth = 3; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.2832; x.beginPath(); x.moveTo(64 + Math.cos(a) * 57, 64 + Math.sin(a) * 57); x.lineTo(64 + Math.cos(a) * 64, 64 + Math.sin(a) * 64); x.stroke(); }
      x.strokeStyle = 'rgba(255,246,200,.8)'; x.lineWidth = 2.5; x.beginPath(); x.arc(64, 64, 46.5, 2.6, 5.2); x.stroke();
      x.strokeStyle = '#7b2fd0'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 28); x.lineTo(64, 100); x.moveTo(44, 46); x.lineTo(64, 64); x.lineTo(84, 46); x.moveTo(46, 86); x.lineTo(64, 72); x.lineTo(82, 86); x.stroke();
    }),
    // brushed metal: fine scratches and stains, used for colour and roughness
    metal: rep(canvasTex(THREE, 256, 256, (x) => { x.fillStyle = '#d2d2d2'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { const v = 150 + Math.random() * 105 | 0; x.strokeStyle = `rgba(${v},${v},${v},.22)`; x.lineWidth = .5 + Math.random(); const y = Math.random() * 256, a = Math.random() * 256; x.beginPath(); x.moveTo(a, y); x.lineTo(a + 20 + Math.random() * 90, y + (Math.random() - .5) * 3); x.stroke(); } for (let i = 0; i < 26; i++) { const a = Math.random() * 256, b = Math.random() * 256, r = 10 + Math.random() * 34, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(90,90,90,.22)'); g.addColorStop(1, 'rgba(90,90,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } })),
    // volcanic glass: dark, with cloudy violet veins
    stone: rep(canvasTex(THREE, 256, 256, (x) => { x.fillStyle = '#b9b2c8'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { const a = Math.random() * 256, b = Math.random() * 256, r = 14 + Math.random() * 46, g = x.createRadialGradient(a, b, 0, a, b, r), d = Math.random() < .5; g.addColorStop(0, d ? 'rgba(70,56,100,.35)' : 'rgba(255,250,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } for (let i = 0; i < 16; i++) { x.strokeStyle = Math.random() < .5 ? 'rgba(255,240,255,.55)' : 'rgba(60,40,90,.5)'; x.lineWidth = .6 + Math.random() * 1.4; let a = Math.random() * 256, b = Math.random() * 256, q = Math.random() * 6.3; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 9; k++) { q += (Math.random() - .5) * 1.1; a += Math.cos(q) * 13; b += Math.sin(q) * 13; x.lineTo(a, b); } x.stroke(); } })),
    // gold inlay for the side plates: scrolls, a frame, a row of runes (white = gold, transparent = nothing)
    inlay: canvasTex(THREE, 1024, 384, (x) => { inlay(x, '#ffffff', false); }),
    runes: canvasTex(THREE, 1024, 384, (x) => { inlay(x, '#ffffff', true); }),
    band: rep(canvasTex(THREE, 512, 32, (x) => { x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineCap = 'round'; for (let i = 0; i < 20; i++) rune(x, 13 + i * 25.6, 16, 9, i * 7 + 3); })),
    // muzzle flame, points to the right
    flame: canvasTex(THREE, 256, 128, (x) => { x.globalCompositeOperation = 'lighter'; const lick = (len, w, y, c) => { const g = x.createLinearGradient(0, 0, len, 0); g.addColorStop(0, c); g.addColorStop(.35, c); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 64 - w * .35); x.bezierCurveTo(len * .25, 64 - w + y, len * .55, 64 - w * .5 + y, len, 64 + y * 1.6); x.bezierCurveTo(len * .55, 64 + w * .5 + y, len * .25, 64 + w + y, 0, 64 + w * .35); x.fill(); }; lick(250, 26, 0, 'rgba(255,190,90,.75)'); lick(170, 34, -16, 'rgba(255,150,60,.5)'); lick(180, 32, 17, 'rgba(255,150,60,.5)'); lick(120, 40, 0, 'rgba(210,140,255,.45)'); lick(150, 13, 0, 'rgba(255,255,255,1)'); }),
    arc: canvasTex(THREE, 128, 128, (x) => { x.translate(64, 64); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + Math.random(); let r = 8, q = a; for (const [w, c] of [[7, 'rgba(180,110,255,.35)'], [2, '#fff']]) { let rr = r, qq = q; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(Math.cos(qq) * rr, Math.sin(qq) * rr); const s0 = i * 31; for (let k = 0; k < 7; k++) { rr += 7; qq = a + Math.sin(s0 + k * 2.3) * .32; x.lineTo(Math.cos(qq) * rr, Math.sin(qq) * rr); } x.stroke(); } } }),
    streak: canvasTex(THREE, 64, 256, (x) => { for (const [w, c] of [[30, 'rgba(255,170,60,'], [12, 'rgba(255,225,150,'], [5, 'rgba(255,255,255,']]) for (let y = 0; y < 256; y++) { const k = 1 - y / 256, a = Math.pow(k, 1.6) * (y < 10 ? y / 10 : 1), g = x.createLinearGradient(32 - w, 0, 32 + w, 0); g.addColorStop(0, c + '0)'); g.addColorStop(.5, c + (a * .7).toFixed(3) + ')'); g.addColorStop(1, c + '0)'); x.fillStyle = g; x.fillRect(0, y, 64, 1); } }),
    smoke: canvasTex(THREE, 128, 128, (x) => { for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r = Math.random() * 30, R = 14 + Math.random() * 20, cx = 64 + Math.cos(a) * r, cy = 64 + Math.sin(a) * r, g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } }),
  };
  return TX;
}

/* a small environment so the gold and obsidian have something to reflect */
S.envTexture = function (THREE, renderer) {
  const t = canvasTex(THREE, 512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1846'); g.addColorStop(.45, '#7b4ab8'); g.addColorStop(.52, '#ffe2a0'); g.addColorStop(.6, '#3a1d5c'); g.addColorStop(1, '#07030d'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const spot = (cx, cy, r, c) => { const s = x.createRadialGradient(cx, cy, 0, cx, cy, r); s.addColorStop(0, c); s.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); };
    spot(110, 70, 90, 'rgba(255,255,255,.95)'); spot(360, 90, 70, 'rgba(255,214,140,.9)'); spot(250, 40, 60, 'rgba(200,150,255,.8)');
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromEquirectangular(t); pm.dispose(); return rt.texture;
};

/* ---------------- the weapon ---------------- */
S.build = function (THREE, o = {}) {
  const X = textures(THREE), env = o.env || null, V2 = THREE.Vector2, V3 = THREE.Vector3, PI = Math.PI;
  const lin = (c) => new THREE.Color(c).convertSRGBToLinear();
  const M = (c, m, r, e, map) => new THREE.MeshStandardMaterial({ color: lin(c), metalness: m, roughness: r, envMap: env, envMapIntensity: 1.25, emissive: e ? lin(e) : new THREE.Color(0), map: map === X.stone ? map : null, roughnessMap: map || null });
  const gold = M(0xffc640, .95, .27, 0x3a2200, X.metal), goldD = M(0xb87a22, .92, .38, 0x1a0e00, X.metal), obs = M(0x2a1a4a, .5, .26, 0x07020f, X.stone), obs2 = M(0x3a2560, .3, .55, 0x0a0418, X.stone), dark = M(0x120a1e, .3, .7);
  const coinM = new THREE.MeshStandardMaterial({ map: X.coin, metalness: .65, roughness: .3, envMap: env, emissive: lin(0x2a1600) });
  const crys = new THREE.MeshStandardMaterial({ color: lin(0xa050ff), emissive: lin(0x8a2cff), emissiveIntensity: 1, metalness: .1, roughness: .08, flatShading: true, envMap: env });
  const ADD = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false };
  // light that runs through the lines towards the muzzle; uK is the drive, uH the heat
  const flowU = { uT: { value: 0 }, uK: { value: 0 }, uH: { value: 0 } };
  const flow = (map, axis, f) => new THREE.ShaderMaterial(Object.assign({ side: THREE.DoubleSide, uniforms: Object.assign({ tM: { value: map } }, flowU),
    vertexShader: 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tM;uniform float uT,uK,uH;varying vec2 vU;varying vec3 vP;void main(){float s=fract(${axis}*${f}-uT);float w=.45+.35*uK+(1.1+1.9*uK)*pow(s,5.);vec3 c=mix(vec3(.62,.28,1.),vec3(1.,.74,.3),clamp(uK*.75+uH*.25,0.,1.));float a=${map ? 'texture2D(tM,vU).a' : '1.'};gl_FragColor=vec4(c*w+vec3(1.)*pow(s,14.)*.7,a);}` }, ADD));
  const spr = (c, s, op = 1, map = X.glow) => { const m = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map, color: c, opacity: op }, ADD))); m.scale.setScalar(s); return m; };
  const mesh = (g, m, par, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.castShadow = !m.transparent; par.add(me); return me; };

  /* shapes: side profiles are drawn as [z, y] and get their thickness along x; turned parts are [radius, z] around the barrel axis */
  const poly = (p, hole) => { const sh = new THREE.Shape(p.map((q) => new V2(q[0], q[1]))); if (hole) sh.holes.push(hole.getPoints ? hole : new THREE.Path(hole.map((q) => new V2(q[0], q[1])))); return sh; };
  const slab = (sh, w, b = .03, seg = 3) => { const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.001, w - b * 2), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * .8, bevelSegments: seg, curveSegments: 14 }); g.translate(0, 0, -Math.max(.001, w - b * 2) / 2); g.rotateY(-PI / 2); return g; };
  const turn = (p, n = 28) => { const g = new THREE.LatheGeometry(p.map((q) => new V2(q[0], q[1])), n); g.rotateX(PI / 2); return g; };
  const inset = (p, d) => { const n = p.length; let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }); const s = area > 0 ? 1 : -1; return p.map((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), n1 = [-(b[1] - a[1]) / u * s, (b[0] - a[0]) / u * s], n2 = [-(c[1] - b[1]) / v * s, (c[0] - b[0]) / v * s], k = d / Math.max(.4, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k]; }); };
  const tube = (p, r, n = 24, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new V3(...q))), n, r, rs);
  // all still pieces of a part with the same material become one mesh: more detail, fewer draw calls
  const weld = (g) => {
    g.children.slice().forEach((c) => { if (!c.isMesh || !Array.isArray(c.material)) return; g.remove(c); const q = c.geometry.toNonIndexed(); c.geometry.groups.forEach((r) => { const B = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) { const a = q.attributes[n]; B.setAttribute(n, new THREE.BufferAttribute(a.array.slice(r.start * a.itemSize, (r.start + r.count) * a.itemSize), a.itemSize)); } const m = mesh(B, c.material[r.materialIndex], g); m.position.copy(c.position); m.quaternion.copy(c.quaternion); }); });
    const by = new Map(); g.children.slice().forEach((c) => { if (!c.isMesh || Array.isArray(c.material) || c.material.transparent || c.userData.live) return; if (!by.has(c.material)) by.set(c.material, []); by.get(c.material).push(c); });
    by.forEach((L, mat) => { if (L.length < 2) return; const P = [], N = [], U = []; L.forEach((c) => { c.updateMatrix(); const q = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); q.applyMatrix4(c.matrix); P.push(q.attributes.position.array); N.push(q.attributes.normal.array); U.push(q.attributes.uv.array); g.remove(c); });
      const join = (A, k) => { const t = new Float32Array(A.reduce((a, b) => a + b.length, 0)); let i = 0; A.forEach((a) => { t.set(a, i); i += a.length; }); return new THREE.BufferAttribute(t, k); }, B = new THREE.BufferGeometry(); B.setAttribute('position', join(P, 3)); B.setAttribute('normal', join(N, 3)); B.setAttribute('uv', join(U, 2)); mesh(B, mat, g); });
  };

  const root = new THREE.Group(), kick = new THREE.Group(); root.add(kick);
  const parts = [];
  const part = (name, info, ex, anchor) => { const g = new THREE.Group(); kick.add(g); g.userData = { name, info, ex: new V3(...ex), anchor: new V3(...anchor) }; parts.push(g); return g; };

  // grip: a swept handle with ribs, a guard and a trigger that is really pulled
  const grip = part('Griff', 'Geschwungen, mit Rippen für den Halt; der Abzug wird bei jedem Schuss wirklich gezogen', [0, -.95, -.25], [0, -.75, -.15]);
  const gp = [[-.2, .06], [.16, .06], [.1, -.2], [.02, -.5], [-.04, -.86], [-.4, -.86], [-.38, -.6], [-.3, -.3], [-.32, -.06]];
  mesh(slab(poly(gp), .34, .07), obs2, grip);
  for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(.37, .035, .34), dark, grip, 0, -.2 - i * .12, -.1 - i * .035).rotation.x = .2;
  mesh(slab(poly([[-.44, -.86], [.0, -.86], [-.02, -.99], [-.2, -1.05], [-.42, -.99]]), .4, .04), gold, grip); mesh(new THREE.OctahedronGeometry(.075), crys, grip, 0, -1.08, -.2);
  mesh(tube([[0, -.02, .16], [0, -.26, .17], [0, -.31, .3], [0, -.24, .46], [0, -.03, .5]], .032), gold, grip);
  const trig = new THREE.Group(); trig.position.set(0, 0, .3); grip.add(trig); mesh(slab(poly([[-.03, .02], [.05, .02], [.03, -.1], [.07, -.2], [.02, -.21], [-.035, -.1]]), .08, .015), gold, trig);
  weld(grip);

  // body: obsidian core, raised side plates in golden frames, engraved inlay with light running through it, a fin at the back
  const body = part('Gehäuse', 'Obsidian mit gravierten Goldplatten; durch die Runen läuft Licht zur Mündung', [0, 0, 0], [0, .78, .75]);
  const bp = [[-.46, .02], [-.5, .4], [-.34, .62], [-.08, .7], [.94, .7], [1.2, .6], [1.36, .46], [1.36, .12], [1.12, 0], [.52, -.06], [.12, -.03]];
  const win = () => { const h = new THREE.Path(); h.absellipse(.12, .335, .185, .185, 0, PI * 2, true); return h; };
  mesh(slab(poly(bp), .46, .06), obs, body);
  const pp = inset(bp, .075), sh = poly(pp, win()); mesh(slab(sh, .6, .025), obs2, body);
  mesh(slab(poly(inset(bp, .045), inset(bp, .1)), .63, .018), gold, body);
  mesh(slab(poly([[-.3, .69], [-.24, .78], [.0, .78], [.02, .72], [.38, .72], [.42, .8], [.86, .8], [1.08, .72], [1.24, .6], [1.1, .62], [.9, .68]]), .2, .02), gold, body); // top rail
  mesh(slab(poly([[-.42, .5], [-.66, .74], [-.98, .8], [-.8, .62], [-.72, .44], [-.86, .34], [-.62, .26], [-.44, .1]]), .13, .03), gold, body); // fin
  mesh(slab(poly([[-.44, .46], [-.62, .62], [-.78, .68], [-.68, .52], [-.62, .4], [-.5, .3]]), .2, .03), obs, body);
  for (const s of [-1, 1]) {
    mesh(turn([[.17, 0], [.215, .0], [.225, .025], [.2, .05], [.17, .045]], 30), gold, body, s * .295, .335, .12).rotation.y = s * PI / 2;
    for (let k = 0; k < 4; k++) { const a = k / 4 * PI * 2 + PI / 4, c = mesh(new THREE.ConeGeometry(.028, .13, 6), gold, body, s * .335, .335 + Math.sin(a) * .15, .12 + Math.cos(a) * .15); c.rotation.x = -a - PI / 2; }
    // [z from -.32 to 1.28] engraved plate and its glowing runes; the window of the drawing sits on the window of the plate
    const pl = new THREE.PlaneGeometry(1.52, .57), ig = mesh(pl, new THREE.MeshStandardMaterial({ map: X.inlay, alphaTest: .45, color: lin(0xffc93c), metalness: .9, roughness: .3, envMap: env, envMapIntensity: 1.3, emissive: lin(0x3a2200), side: THREE.DoubleSide }), body, s * .305, .332, .492); ig.rotation.y = s * PI / 2; ig.scale.x = -s; ig.castShadow = false; ig.userData.live = 1;
    const rn = mesh(pl, flow(X.runes, 'vU.x', '1.'), body, s * .309, .332, .492); rn.rotation.y = s * PI / 2; rn.scale.x = -s; rn.renderOrder = 3;
    for (const [z, y] of [[-.28, .12], [-.24, .52], [1.2, .2], [1.12, .55]]) mesh(turn([[0, .03], [.022, .024], [.03, 0]], 8), gold, body, s * .305, y, z).rotation.y = s * PI / 2;
  }
  mesh(turn([[0, .0], [.235, 0], [.255, .03], [.235, .06], [.19, .07], [.18, .05]], 36), gold, body, 0, .335, -.5).rotation.y = PI; const em = mesh(new THREE.CylinderGeometry(.18, .18, .05, 32), [goldD, coinM, coinM], body, 0, .335, -.55); em.rotation.x = PI / 2;
  // sight: two posts, a ring and a sign of light
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.03, .14, .07), goldD, body, s * .06, .84, 1.0); mesh(new THREE.TorusGeometry(.105, .02, 8, 26), gold, body, 0, .98, 1.0); mesh(new THREE.OctahedronGeometry(.035), crys, body, 0, .98, 1.0);
  weld(body);
  // cooling flaps: they open while the barrel is hot, the metal behind them glows
  const vents = [], flaps = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const m = new THREE.MeshBasicMaterial({ color: 0x1c0d08 }); vents.push(m); const z = .74 + i * .17; mesh(new THREE.BoxGeometry(.03, .13, .1), m, body, s * .3, .53, z).castShadow = false; const f = new THREE.Group(); f.position.set(s * .318, .595, z); body.add(f); mesh(new THREE.BoxGeometry(.02, .15, .125), goldD, f, 0, -.065, 0); flaps.push([f, s]); }

  // crystal core behind the round window
  const core = part('Kristallkern', 'Der Splitter eines Portals; er pulsiert im Takt der Schüsse', [0, .15, 0], [.42, .34, .12]);
  const crystal = new THREE.Group(); crystal.position.set(0, .335, .12); core.add(crystal); const cg = new THREE.OctahedronGeometry(.13, 0); mesh(cg, crys, crystal).scale.set(2.3, 1.15, .9); mesh(cg, crys, crystal, .1, .02, .05).scale.set(1.5, .7, .6); mesh(cg, crys, crystal, -.1, -.03, -.05).scale.set(1.5, .8, .6);
  const coreGlow = [spr(0xb45cff, .9, .7), spr(0xb45cff, .9, .7)]; coreGlow[0].position.set(.4, .335, .12); coreGlow[1].position.set(-.4, .335, .12); core.add(...coreGlow);
  // two veins carry the light from the core to the barrel
  const vein = flow(null, 'vU.x', '2.'); for (const s of [-1, 1]) mesh(tube([[s * .26, .2, .1], [s * .4, .06, .5], [s * .36, .02, .95], [s * .24, .16, 1.42], [s * .12, .27, 1.58]], .024, 30, 6), vein, core);

  // coin drum on top: six coins stand around it with their faces out
  const drumP = part('Münztrommel', 'Sechs Münzen als Munition, offen zu sehen; dreht pro Schuss ein Fach weiter', [0, .9, -.15], [0, 1.4, .2]);
  drumP.position.set(0, 1.08, .2);
  mesh(slab(poly([[-.24, -.42], [.24, -.42], [.16, -.2], [.1, 0], [-.1, 0], [-.16, -.2]]), .14, .02), goldD, drumP); for (const z of [-.33, .33]) mesh(slab(poly([[-.03, -.4], [.03, -.4], [.02, .035], [-.02, .035]]), .09, .012), gold, drumP, 0, 0, z); weld(drumP);
  const drum = new THREE.Group(); drumP.add(drum);
  mesh(turn([[0, -.25], [.2, -.25], [.23, -.2], [.23, .2], [.2, .25], [0, .25]], 6), obs, drum);
  for (const z of [-.24, .24]) { const g = new THREE.Shape(); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, r = i % 4 < 2 ? .345 : .3; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const e = new THREE.ExtrudeGeometry(g, { depth: .04, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2 }); mesh(e, gold, drum, 0, 0, z - .02); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + PI / 6, b = a + PI / 6; mesh(new THREE.BoxGeometry(.05, .05, .5), goldD, drum, Math.cos(b) * .275, Math.sin(b) * .275, 0).rotation.z = b; const c = mesh(new THREE.CylinderGeometry(.135, .135, .05, 22), [goldD, coinM, coinM], drum, Math.cos(a) * .245, Math.sin(a) * .245, 0); c.rotation.set(0, 0, a - PI / 2); }
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.21, .21, .03, 30).rotateX(PI / 2), [goldD, coinM, coinM], drum, 0, 0, s * .282); mesh(turn([[.2, -.02], [.235, -.02], [.24, .012], [.215, .03], [.2, .02]], 30), goldD, drum, 0, 0, s * .28); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; mesh(new THREE.OctahedronGeometry(.03), crys, drum, Math.cos(a) * .285, Math.sin(a) * .285, s * .275); } } weld(drum);
  const drumGlow = spr(0xffc45a, 1.3, 0); drumP.add(drumGlow);

  // barrel: a tube of light in a cage of gold; the whole barrel slides back with every shot
  const barrel = part('Lauf', 'Ein Lichtrohr im Goldkäfig; gleitet beim Schuss zurück und glüht bei Dauerfeuer', [0, 0, .55], [0, .62, 1.75]);
  const barM = obs.clone(), finM = goldD.clone(), slide = new THREE.Group(); slide.position.set(0, .36, 0); barrel.add(slide);
  mesh(turn([[.24, 1.28], [.26, 1.32], [.26, 1.42], [.2, 1.5], [.155, 1.52]]), gold, slide); mesh(turn([[.155, 1.36], [.155, 1.56], [.11, 1.58]]), barM, slide);
  const tubeL = mesh(new THREE.CylinderGeometry(.092, .092, .84, 20, 1, true).rotateX(PI / 2), flow(null, 'vP.z', '1.4'), slide, 0, 0, 1.96); tubeL.material.blending = THREE.NormalBlending;
  for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4, b = mesh(slab(poly([[1.46, -.03], [1.5, .035], [1.7, .02], [2.24, .02], [2.4, .035], [2.42, -.03]]), .06, .012), gold, slide, Math.cos(a) * .15, Math.sin(a) * .15, 0); b.rotation.z = a - PI / 2; }
  for (const z of [1.66, 1.94, 2.22]) mesh(turn([[.115, -.03], [.185, -.03], [.2, -.012], [.2, .012], [.185, .03], [.115, .03]], 24), finM, slide, 0, 0, z);
  mesh(turn([[.1, 2.34], [.2, 2.34], [.235, 2.38], [.235, 2.46], [.19, 2.5], [.12, 2.5], [.1, 2.44]]), gold, slide); weld(slide);
  // foregrip with an energy cell, that is where the left hand holds on
  mesh(slab(poly([[1.0, .06], [1.42, .1], [1.5, -.02], [1.42, -.17], [1.06, -.17], [.98, -.06]]), .3, .05), obs2, barrel); mesh(slab(poly([[1.04, -.15], [1.44, -.15], [1.4, -.23], [1.08, -.23]]), .2, .02), gold, barrel);
  for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(.032, .032, .3, 10), vein, barrel, s * .165, -.04, 1.24); c.rotation.x = PI / 2; }
  // the rail from the drum down to the barrel: coins visibly slide along it while firing
  mesh(tube([[-.075, .98, .52], [-.075, .9, .8], [-.075, .78, 1.12], [-.075, .62, 1.38]], .02, 16, 6), gold, barrel); mesh(tube([[.075, .98, .52], [.075, .9, .8], [.075, .78, 1.12], [.075, .62, 1.38]], .02, 16, 6), gold, barrel); weld(barrel);
  const feed = [], fG = new THREE.CylinderGeometry(.075, .075, .035, 16), fS = fG.groups[0].count; fG.clearGroups(); fG.addGroup(0, fS, 0); fG.addGroup(fS, fG.index.count - fS, 1); for (let i = 0; i < 4; i++) { const c = mesh(fG, [goldD, coinM], barrel); feed.push(c); }
  const haze = spr(0xff9a4a, 1.2, 0); haze.position.set(0, .36, 1.95); barrel.add(haze);

  // three rune rings that spin around the barrel
  const ringP = part('Runenringe', 'Drei gravierte Ringe; je schneller die Trommel, desto heller die Schrift', [0, 0, 1.0], [0, .85, 1.8]);
  const rings = [], bandM = new THREE.MeshBasicMaterial(Object.assign({ map: X.band, color: 0xc98cff, side: THREE.DoubleSide }, ADD));
  [[1.66, .33], [1.94, .385], [2.22, .33]].forEach(([z, r], i) => {
    const g = new THREE.Group(); g.position.set(0, .36, z); ringP.add(g); rings.push(g);
    mesh(turn([[r - .035, -.055], [r + .012, -.055], [r + .02, -.04], [r - .004, -.03], [r - .004, .03], [r + .02, .04], [r + .012, .055], [r - .035, .055], [r - .035, -.055]], 48), i === 1 ? gold : goldD, g);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r + .004, r + .004, .055, 48, 1, true).rotateX(PI / 2), bandM); g.add(b);
    for (let k = 0; k < 4; k++) { const a = k / 4 * PI * 2 + i * .4, n = mesh(k % 2 ? new THREE.OctahedronGeometry(.055) : new THREE.BoxGeometry(.075, .075, .12), k % 2 ? crys : gold, g, Math.cos(a) * (r + .015), Math.sin(a) * (r + .015), 0); n.rotation.z = a; }
    weld(g);
  });

  // three claws at the muzzle that snap open on every shot, lightning jumps between them
  const clawP = part('Klauen', 'Gebogene Krallen mit Kristallspitzen; zwischen ihnen springen Blitze', [0, 0, 1.55], [0, .7, 2.7]);
  clawP.position.set(0, .36, 2.46);
  const claws = [], cs = new THREE.Shape(); cs.moveTo(-.04, -.05); cs.lineTo(-.02, .06); cs.quadraticCurveTo(.2, .15, .38, .09); cs.quadraticCurveTo(.55, .02, .62, -.12); cs.quadraticCurveTo(.5, -.02, .37, .015); cs.quadraticCurveTo(.2, .045, .08, -.05);
  const clawG = slab(cs, .085, .022); { const q = clawG.attributes.position; for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) * (1.15 - .85 * Math.max(0, Math.min(1, q.getZ(i) / .6)))); clawG.computeVertexNormals(); }
  for (let i = 0; i < 3; i++) {
    const a = PI / 2 + i / 3 * PI * 2, o1 = new THREE.Group(); o1.position.set(Math.cos(a) * .18, Math.sin(a) * .18, 0); o1.rotation.z = a - PI / 2; clawP.add(o1);
    const inner = new THREE.Group(); o1.add(inner); claws.push(inner); mesh(clawG, gold, inner);
    const tip = mesh(new THREE.ConeGeometry(.04, .24, 5), crys, inner, 0, -.16, .64); tip.rotation.x = 2.5; mesh(new THREE.SphereGeometry(.055, 10, 8), goldD, inner, 0, .02, 0); mesh(new THREE.OctahedronGeometry(.045), crys, inner, 0, .13, .22);
  }
  const ball = spr(0xd7a2ff, .34, .8), ballCore = spr(0xffffff, .16, .95); ball.position.set(0, 0, .3); ballCore.position.copy(ball.position); clawP.add(ball, ballCore);
  const arcs = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial(Object.assign({ map: X.arc, color: 0xd9b0ff, side: THREE.DoubleSide }, ADD))); m.position.z = .22 + i * .16; clawP.add(m); return m; });
  // muzzle flash: a star that faces you, a burst of flames along the barrel, a ring, and smoke that stays
  const flashS = spr(0xfff0c0, 1.5, 1, X.star); flashS.position.set(0, 0, .5); flashS.visible = false; clawP.add(flashS);
  const flameG = new THREE.Group(); flameG.position.z = .28; clawP.add(flameG); const flameM = new THREE.MeshBasicMaterial(Object.assign({ map: X.flame, side: THREE.DoubleSide }, ADD)); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .75).translate(.75, 0, 0).rotateX(i / 3 * PI).rotateY(-PI / 2), flameM); flameG.add(m); }
  const ringS = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial(Object.assign({ map: X.ring, color: 0xffd98a, side: THREE.DoubleSide }, ADD))); ringS.position.z = .55; clawP.add(ringS);
  const smoke = [0, 1, 2, 3].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: X.smoke, color: 0xb9a6d8, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; clawP.add(m); return { m, t: 9 }; }); let smokeN = 0, smokeT = 0;
  const light = o.light ? new THREE.PointLight(0xffc870, 0, 16, 2) : null; if (light) { light.position.set(0, 0, .6); clawP.add(light); }

  parts.forEach((p) => p.userData.home = p.position.clone());

  const st = { rx: 0, rv: 0, drum: 0, drumT: 0, dv: 0, imp: 0, claw: 0, cv: 0, heat: 0, charge: 0, flash: 0, big: false, fr: 0, t: 0, ex: 0, spin: 0, feed: 0, sl: 0, trig: 0, ring: 1, flap: 0, side: 0, sv: 0, n: 0, acc: false, fl: 0, ph: 0, arc: 0 };
  const tmpQ = new THREE.Quaternion();
  const ventC = new THREE.Color(), cold = new THREE.Color(0x1c0d08), hot = new THREE.Color(0xff8a2a), white = new THREE.Color(0xfff2c8), heatC = new THREE.Color(), bandC = [new THREE.Color(0xa060ff), new THREE.Color(0xffd070)];
  const railP = new THREE.CatmullRomCurve3([[0, 1.0, .5], [0, .93, .8], [0, .82, 1.12], [0, .66, 1.38]].map((q) => new V3(...q)));

  const gun = {
    root, parts, st,
    update(dt) {
      st.t += dt; const drive = Math.max(st.spin, st.charge);
      // recoil in three layers: the whole weapon jumps, the barrel slides, the trigger snaps back
      const a = -260 * st.rx - 21 * st.rv; st.rv += a * dt; st.rx += st.rv * dt; st.sv += (-st.side * 300 - st.sv * 17) * dt; st.side += st.sv * dt; st.sl *= Math.exp(-dt * 17); st.trig = Math.max(st.spin > .05 ? .55 : 0, st.trig - dt * 9);
      const shk = drive > .05 ? (Math.random() - .5) * .013 * drive : 0;
      kick.position.set(shk, st.rx * .05 + shk, -st.rx * .3); kick.rotation.set(-st.rx * .4, st.side * .05, st.side * .12); slide.position.z = -st.sl * .16; trig.rotation.x = st.trig * .45;
      if (st.spin > .02) { st.drumT += dt * st.spin * 26; st.drum += (st.drumT - st.drum) * Math.min(1, dt * 30); st.dv = 0; } else { st.dv += (-(st.drum - st.drumT) * 340 - st.dv * 24) * dt; st.drum += st.dv * dt; }
      drum.rotation.z = st.drum; drumGlow.material.opacity = st.spin * .32 + st.flash * .12;
      st.feed = (st.feed + dt * st.spin * 9) % 1; feed.forEach((c, i) => { const u = (i / 4 + st.feed) % 1; railP.getPoint(u, c.position); c.rotation.x = .28 + u * .5; c.scale.setScalar(u > .92 ? (1 - u) / .08 : u < .06 ? u / .06 : 1); });
      st.imp *= Math.exp(-dt * 2.6);
      rings.forEach((r, i) => { r.rotation.z += dt * (i % 2 ? -1 : 1) * (1 + st.charge * 15 + st.imp * 20 + st.spin * 24) * (1 + i * .18); r.position.z = [1.66, 1.94, 2.22][i] - st.sl * .1 * (1 - i * .2); });
      const ct = st.charge * .5 + st.spin * .28; st.cv += (-(st.claw - ct) * 420 - st.cv * 19) * dt; st.claw += st.cv * dt;
      claws.forEach((c) => c.rotation.x = -Math.max(-.08, st.claw)); clawP.rotation.z = st.spin > .02 ? clawP.rotation.z + dt * st.spin * 5 : clawP.rotation.z + (Math.round(clawP.rotation.z / (PI * 2 / 3)) * (PI * 2 / 3) - clawP.rotation.z) * Math.min(1, dt * 9);
      st.heat = Math.max(0, st.heat - dt * (st.spin > .05 ? .12 : .4));
      const hk = Math.min(1, st.heat); st.flap += ((hk > .3 ? Math.min(1, hk * 1.2) : 0) - st.flap) * Math.min(1, dt * 7); flaps.forEach(([f, s], i) => { f.rotation.z = s * st.flap * (.75 + .06 * Math.sin(st.t * 40 + i * 2) * st.spin); });
      ventC.copy(cold).lerp(hot, Math.min(1, st.heat * 1.4)); if (st.heat > .7) ventC.lerp(white, (st.heat - .7) * 2); vents.forEach((m) => m.color.copy(ventC));
      heatC.copy(cold).lerp(hot, hk); if (st.heat > .8) heatC.lerp(white, Math.min(1, (st.heat - .8) * 2.5)); barM.emissive.copy(heatC).multiplyScalar(.08 + hk * .5); finM.emissive.copy(heatC).multiplyScalar(.1 + hk * 1.1);
      haze.material.opacity = Math.max(0, hk - .35) * .5 * (.8 + .2 * Math.sin(st.t * 23)); haze.scale.set(1.1 + hk * .5, .7 + hk * .3, 1);
      st.ph = (st.ph + dt * (.35 + drive * 3.2 + st.flash * 2)) % 100; flowU.uT.value = st.ph; flowU.uK.value = Math.min(1, drive + st.flash * .35); flowU.uH.value = hk; bandM.color.copy(bandC[0]).lerp(bandC[1], drive * .8).multiplyScalar(.8 + drive * .9 + st.imp * .6);
      // flash
      st.flash = Math.max(0, st.flash - dt * 13); st.fl = Math.max(0, st.fl - dt * (st.acc ? 13 : 19)); const jt = st.spin > .3 ? .8 + Math.random() * .4 : 1, bg = st.big ? 1.8 : st.acc ? 1.45 : 1;
      flashS.visible = st.flash > 0; flashS.material.opacity = st.flash; flashS.material.rotation = st.fr; flashS.scale.setScalar(1.6 * bg * (1.25 - st.flash * .25) * jt);
      flameG.visible = st.fl > 0; flameM.opacity = Math.min(1, st.fl * 1.3); flameG.rotation.z = st.fr; flameG.scale.set(bg * (1.1 - st.fl * .25), bg * (1.1 - st.fl * .25), bg * (.55 + st.fl * .75) * jt);
      st.ring = Math.min(1, st.ring + dt * 6.5); ringS.visible = st.ring < 1; ringS.material.opacity = (1 - st.ring) * (1 - st.ring) * .9; ringS.scale.setScalar(.4 + st.ring * 1.9 * bg); ringS.position.z = .4 + st.ring * .5;
      smokeT -= dt; if (hk > .3 && smokeT <= 0 && st.spin < .95) { smokeT = .16 + Math.random() * .14; const s = smoke[smokeN = (smokeN + 1) % 4]; s.t = 0; s.m.position.set((Math.random() - .5) * .15, .1, .1 + Math.random() * .3); s.m.material.rotation = Math.random() * 6; }
      smoke.forEach((s) => { s.t += dt / .9; s.m.visible = s.t < 1; if (s.t < 1) { s.m.position.y += dt * 1.1; s.m.scale.setScalar(.35 + s.t * 1.1); s.m.material.opacity = Math.sin(PI * Math.sqrt(s.t)) * .5 * hk; } });
      st.arc -= dt; const am = Math.min(1, drive * 1.1 + st.imp * .7); if (st.arc <= 0) { st.arc = .03 + Math.random() * .04; arcs.forEach((m) => { m.rotation.z = Math.random() * 6.283; m.visible = Math.random() < .25 + am * .6; m.material.opacity = am * (.5 + Math.random() * .5); m.scale.setScalar(.7 + Math.random() * .5 + st.claw * .5); }); }
      const pulse = .5 + .5 * Math.sin(st.t * (6.5 + st.spin * 20)), jit = drive > .05 ? Math.random() * .09 * drive : 0;
      ball.scale.setScalar(.36 + .06 * pulse + st.charge * .9 + st.spin * .3 + st.flash * .7 + jit); ball.material.opacity = Math.min(1, .5 + .25 * pulse + st.charge * .5); ball.material.color.copy(bandC[0]).lerp(bandC[1], drive * .85);
      ballCore.scale.setScalar(.15 + st.charge * .4 + st.spin * .1 + st.flash * .4);
      crys.emissiveIntensity = .6 + .3 * pulse + st.charge * 3 + st.spin * 1.1 + st.flash * 1.5; crystal.rotation.x += dt * (.5 + drive * 9);
      coreGlow.forEach((g) => { g.material.opacity = .4 + .22 * pulse + drive * .3; g.scale.setScalar(.8 + drive * .35 + st.flash * .5); });
      if (light) light.intensity = st.flash * 7 * bg + st.charge * 2.5 + st.heat * 1.2;
      parts.forEach((p) => p.position.copy(p.userData.home).addScaledVector(p.userData.ex, st.ex));
    },
    setCharge(k) { st.charge = Math.max(0, Math.min(1, k)); },
    // automatic fire: 0 = idle, 1 = full rate (drum spins, rings blur, barrel heats up)
    setSpin(k) { st.spin = Math.max(0, Math.min(1, k)); },
    explode(k) { st.ex = k; },
    // accent: every eighth coin of a salvo kicks harder and flashes wider
    fire(big, accent = false) {
      const au = st.spin > .05 && !big, kk = (au ? 1 - st.spin * .45 : 1) * (accent ? 1.7 : 1); st.n++; st.acc = accent;
      st.rv += (big ? 14 : 7.5) * kk; st.sv += (st.n % 2 ? 1 : -1) * (3 + Math.random() * 3) * kk; st.sl = 1; st.trig = 1; st.imp += (big ? 1.6 : .75) * kk; if (!au) st.drumT += PI / 3; st.cv += (big ? 17 : 10) * kk;
      st.heat = Math.min(1.2, st.heat + (big ? .6 : au ? .045 : .2)); st.flash = 1; st.fl = 1; st.ring = accent || big || !au ? 0 : st.n % 3 ? st.ring : 0; st.big = !!big; st.fr = Math.random() * 6.28; st.charge = 0;
      if (o.onEject) { root.updateMatrixWorld(true); const p = new V3(.36, .9, .2).applyMatrix4(kick.matrixWorld); kick.getWorldQuaternion(tmpQ); o.onEject(p, new V3(1, 1.1, -.4).normalize().applyQuaternion(tmpQ)); }
    },
    muzzle(v = new V3()) { root.updateMatrixWorld(true); return v.set(0, 0, .5).applyMatrix4(clawP.matrixWorld); },
    dir(v = new V3()) { root.getWorldQuaternion(tmpQ); return v.set(0, 0, 1).applyQuaternion(tmpQ); },
    anchor(p, v = new V3()) { root.updateMatrixWorld(true); return v.copy(p.userData.anchor).applyMatrix4(kick.matrixWorld); },
  };
  return gun;
};

/* ---------------- projectiles, impacts, sparks and spent coins ---------------- */
S.fx = function (THREE, scene, o = {}) {
  const X = textures(THREE), N = o.max || 1600;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), siz = new Float32Array(N), alp = new Float32Array(N);
  const PD = []; for (let i = 0; i < N; i++) PD.push({ l: 0, m: 1, vx: 0, vy: 0, vz: 0, d: 0, g: 0, s0: 1, s1: 1, r: 1, gr: 1, b: 1 });
  const geo = new THREE.BufferGeometry();
  const aP = new THREE.BufferAttribute(pos, 3), aC = new THREE.BufferAttribute(col, 3), aS = new THREE.BufferAttribute(siz, 1), aA = new THREE.BufferAttribute(alp, 1);
  [aP, aC, aS, aA].forEach((a) => a.setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('position', aP); geo.setAttribute('aCol', aC); geo.setAttribute('aSize', aS); geo.setAttribute('aAlpha', aA);
  const U = { uScale: { value: 400 } };
  const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: 'attribute vec3 aCol;attribute float aSize,aAlpha;uniform float uScale;varying vec3 vC;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aAlpha>0.?aSize*uScale/max(-mv.z,.5):0.;vC=aCol;vA=aAlpha;gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);a*=a;gl_FragColor=vec4(vC*(1.+a*a*1.5),a*vA);}' }));
  pts.frustumCulled = false; pts.renderOrder = 30; scene.add(pts);
  let cur = 0;
  const tc = new THREE.Color();
  function emit(x, y, z, vx, vy, vz, c, s, life, drag = 0, g = 0, s1 = null) {
    const i = cur; cur = (cur + 1) % N; const p = PD[i];
    p.l = life; p.m = life; p.vx = vx; p.vy = vy; p.vz = vz; p.d = drag; p.g = g; p.s0 = s; p.s1 = s1 === null ? s * .2 : s1;
    tc.set(c); p.r = tc.r; p.gr = tc.g; p.b = tc.b; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
  }

  const sprites = [];
  function flashAt(p, c, s, life, map = X.glow) {
    let f = sprites.find((q) => q.l <= 0);
    if (!f) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.renderOrder = 31; scene.add(sp); f = { sp, l: 0 }; sprites.push(f); }
    f.sp.material.map = map; f.sp.material.color.set(c); f.sp.position.copy(p); f.l = life; f.m = life; f.s = s; f.sp.visible = true; f.sp.material.rotation = Math.random() * 6.28;
  }

  /* projectiles */
  const coinGeo = new THREE.CylinderGeometry(.3, .3, .07, 22);
  const coinMats = [new THREE.MeshBasicMaterial({ color: 0xd9a032, fog: false }), new THREE.MeshBasicMaterial({ map: X.coin, fog: false }), new THREE.MeshBasicMaterial({ map: X.coin, fog: false })];
  const shots = [], streakG = [0, Math.PI / 2].map((a) => new THREE.PlaneGeometry(1, 1).translate(0, -.5, 0).rotateY(a));
  function makeShot(big) {
    const g = new THREE.Group(), coins = [], tail = new THREE.Group();
    // a solid tail of light behind the coin, it grows out of the muzzle
    streakG.forEach((q) => tail.add(new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: X.streak, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })))); g.add(tail);
    const glowS = (c, s, op) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: X.glow, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); g.add(m); return m; };
    if (big) {
      glowS(0xffc860, 7, .35); glowS(0xb45cff, 4.2, .9); glowS(0xffffff, 1.8, 1);
      for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(coinGeo, coinMats); c.scale.setScalar(.9); g.add(c); coins.push(c); }
    } else { glowS(0xffc24a, 2.4, .85); glowS(0xffffff, .8, .9); const c = new THREE.Mesh(coinGeo, coinMats); g.add(c); coins.push(c); }
    g.traverse((m) => { m.renderOrder = 32; }); scene.add(g);
    return { g, coins, big, tail, on: false };
  }
  const tv = new THREE.Vector3(), tv2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(), side2 = new THREE.Vector3();
  function shoot(from, opt) {
    const big = !!opt.big; let s = shots.find((q) => !q.on && q.big === big); if (!s) { s = makeShot(big); shots.push(s); }
    s.on = true; s.g.visible = true; s.p = from.clone(); s.age = 0; s.big = big; s.target = opt.target || null; s.to = opt.to ? opt.to.clone() : null; s.hitTo = !!opt.hitTo;
    s.speed = opt.speed || (big ? 150 : 210); s.max = opt.range || 420; s.dist = 0; s.onHit = opt.onHit || null; s.acc = !!opt.accent; s.scale = (opt.scale || 1) * (s.acc ? 1.55 : 1); s.g.scale.setScalar(s.scale); s.tail.scale.set(0, 0, 0); s.g.position.copy(from);
    const aim = s.target ? s.target.pos(tv) : s.to; s.v = aim.clone().sub(from).normalize().multiplyScalar(s.speed);
    for (let i = 0; i < (big ? 14 : 6); i++) emit(from.x, from.y, from.z, s.v.x * .05 + (Math.random() - .5) * 6, s.v.y * .05 + (Math.random() - .5) * 6, s.v.z * .05 + (Math.random() - .5) * 6, i % 2 ? 0xffe08a : 0xc58cff, (big ? .9 : .5) * s.scale, .25, 6);
    return s;
  }

  const back = new THREE.Vector3();
  function impact(p, big, sc = 1, dir = null) {
    flashAt(p, 0xffffff, (big ? 7 : 2.8) * sc, big ? .16 : .09);
    flashAt(p, big ? 0xfff0c8 : 0xffe6a8, (big ? 13 : 6.4) * sc, big ? .26 : .15, X.star);
    flashAt(p, big ? 0xc58cff : 0xffcf6a, (big ? 20 : 7.5) * sc, big ? .5 : .28, X.ring); flashAt(p, 0xa45cff, (big ? 26 : 11) * sc, big ? .7 : .42, X.ring);
    if (dir) back.copy(dir).multiplyScalar(-1); else back.set(0, .4, 0);
    const n = big ? 70 : 24;
    for (let i = 0; i < n; i++) {
      const th = Math.random() * 6.283, ph = Math.acos(Math.random() * 2 - 1), sp = (big ? 14 + Math.random() * 32 : 7 + Math.random() * 22) * sc, fw = sp * (.25 + Math.random() * .7);
      const c = i % 5 === 0 ? 0xffffff : i % 3 === 0 ? 0xc07bff : 0xffc84a;
      emit(p.x, p.y, p.z, Math.sin(ph) * Math.cos(th) * sp + back.x * fw, Math.cos(ph) * sp + back.y * fw, Math.sin(ph) * Math.sin(th) * sp + back.z * fw, c, (big ? .7 : .42) * sc * (.5 + Math.random() * .9), .3 + Math.random() * .55, 2.2, (o.gravity || -40) * .5);
    }
    for (let i = 0; i < (big ? 12 : 5); i++) emit(p.x, p.y, p.z, (Math.random() - .5) * 6 * sc, (Math.random() - .3) * 5 * sc, (Math.random() - .5) * 6 * sc, 0x7a35c8, (big ? 4.5 : 2.4) * sc, .7 + Math.random() * .5, 1.5, 0, (big ? 7 : 4) * sc);
    // the coin breaks: golden splinters tumble back towards the shooter
    for (let i = 0; i < (big ? 6 : 2); i++) { const s = shell(chips); s.m.position.copy(p); s.sz = sc * (.7 + Math.random() * .8); s.m.scale.setScalar(s.sz); s.l = .9 + Math.random() * .4; s.v = back.clone().multiplyScalar(6 + Math.random() * 9).add(tvR(9)); s.v.y += 5; s.w = tvR(50); s.b = 0; }
    if (o.onImpact) o.onImpact(p, big, sc);
  }

  /* spent coins that fly out of the side of the weapon */
  const shells = [], shellGeo = new THREE.CylinderGeometry(.13, .13, .035, 18);
  const shellMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xffc93c).convertSRGBToLinear(), metalness: .85, roughness: .3, envMap: o.env || null, emissive: new THREE.Color(0x3a2200) });
  const chips = [], chipGeo = (() => { const g = new THREE.CylinderGeometry(.2, .2, .05, 5, 1, false, 0, 2.1); g.translate(-.08, 0, -.08); return g; })(), shellFace = new THREE.MeshStandardMaterial({ map: X.coin, metalness: .6, roughness: .32, envMap: o.env || null, emissive: new THREE.Color(0x2a1600) });
  const tvR = (k) => new THREE.Vector3((Math.random() - .5) * k, (Math.random() - .5) * k, (Math.random() - .5) * k);
  // reuse a dead piece; when a long salvo has everything in the air, the oldest one gives way
  function shell(list) {
    let s = list.find((q) => q.l <= 0); if (!s && list.length >= 40) s = list.reduce((a, b) => b.l < a.l ? b : a);
    if (!s) { const m = new THREE.Mesh(list === chips ? chipGeo : shellGeo, list === chips ? shellMat : [shellMat, shellFace, shellFace]); m.castShadow = list !== chips; scene.add(m); s = { m, l: 0 }; list.push(s); } s.m.visible = true; return s;
  }
  function eject(p, d) {
    const s = shell(shells); s.m.position.copy(p); s.sz = 1; s.m.scale.setScalar(1); s.l = 1.6; s.v = d.clone().multiplyScalar(5 + Math.random() * 2.5).add(new THREE.Vector3((Math.random() - .5) * 1.5, Math.random() * 2, (Math.random() - .5) * 1.5));
    s.w = new THREE.Vector3((Math.random() - .5) * 30, (Math.random() - .5) * 30, (Math.random() - .5) * 30); s.b = 0;
    if (o.onEject) o.onEject(p);
  }

  const fx = {
    emit, impact, shoot, eject, flashAt, shots,
    clear() { PD.forEach((p, i) => { p.l = 0; alp[i] = 0; }); aA.needsUpdate = true; shots.forEach((s) => { s.on = false; s.g.visible = false; }); sprites.forEach((f) => { f.l = 0; f.sp.visible = false; }); [...shells, ...chips].forEach((s) => { s.l = 0; s.m.visible = false; }); },
    update(dt, cam, viewH) {
      U.uScale.value = viewH * .5 / Math.tan(cam.fov * Math.PI / 360);
      const g0 = o.gravity || -40, sg = o.shellGravity || g0, gnd = o.ground || null;
      /* projectiles */
      for (const s of shots) {
        if (!s.on) continue; s.age += dt;
        let alive = s.target && s.target.alive();
        if (alive) { s.target.pos(tv); tv.sub(s.p); const d = tv.length(); tv.normalize().multiplyScalar(s.speed); s.v.lerp(tv, Math.min(1, dt * (4 + s.age * 8))); if (d < s.target.r + s.speed * dt) { s.p.add(tv.normalize().multiplyScalar(Math.max(0, d - s.target.r))); end(s, true); continue; } }
        const step = s.v.length() * dt;
        if (!alive && s.to && s.hitTo) { tv.copy(s.to).sub(s.p); if (tv.length() <= step) { s.p.copy(s.to); end(s, true); continue; } }
        const p0 = tv2.copy(s.p); s.p.addScaledVector(s.v, dt); s.dist += step;
        if (s.dist > s.max) { s.on = false; s.g.visible = false; for (let i = 0; i < 8; i++) emit(s.p.x, s.p.y, s.p.z, (Math.random() - .5) * 8, (Math.random() - .5) * 8, (Math.random() - .5) * 8, 0xffd27a, .5 * s.scale, .4, 3); continue; }
        s.g.position.copy(s.p); tv.copy(s.v).normalize(); s.g.quaternion.setFromUnitVectors(up, tv);
        side.crossVectors(tv, Math.abs(tv.y) > .9 ? new THREE.Vector3(1, 0, 0) : up).normalize(); side2.crossVectors(tv, side);
        if (s.big) s.coins.forEach((c, i) => { const a = s.age * 14 + i * 2.094; c.position.set(Math.cos(a) * 1, 0, Math.sin(a) * 1); c.rotation.set(s.age * 20 + i, 0, a); });
        else s.coins[0].rotation.set(s.age * 32, 0, 0);
        const tl = Math.min(s.big ? 9 : s.acc ? 8.5 : 6.5, s.dist * .9) / s.scale; s.tail.scale.set(s.big ? 2.4 : 1.25, tl, s.big ? 2.4 : 1.25);
        const n = Math.max(1, Math.ceil(step / (s.big ? .28 : .44)));
        for (let k = 0; k < n; k++) {
          const f = k / n, x = p0.x + (s.p.x - p0.x) * f, y = p0.y + (s.p.y - p0.y) * f, z = p0.z + (s.p.z - p0.z) * f, a = (s.age + f * dt) * (s.big ? 26 : 34), r = (s.big ? .8 : .28) * s.scale;
          const ox = (side.x * Math.cos(a) + side2.x * Math.sin(a)) * r, oy = (side.y * Math.cos(a) + side2.y * Math.sin(a)) * r, oz = (side.z * Math.cos(a) + side2.z * Math.sin(a)) * r;
          if (s.big) { emit(x + ox, y + oy, z + oz, ox * 2, oy * 2, oz * 2, 0xffc24a, .75 * s.scale, .5, 2); emit(x - ox, y - oy, z - oz, -ox * 2, -oy * 2, -oz * 2, 0xb45cff, .8 * s.scale, .55, 2); }
          // loose sparks fall out of the tail: gold inside, violet outside, all sizes, never in step
          else { const q = Math.random(), w = (q < .55 ? .5 : 1.3) * (.5 + Math.random()), j = Math.random() < .5 ? 1 : -1; if (Math.random() < .8) emit(x + ox * w * j, y + oy * w * j, z + oz * w * j, ox * j * 6 + (Math.random() - .5) * 3, oy * j * 6 + (Math.random() - .5) * 3, oz * j * 6 + (Math.random() - .5) * 3, q < .55 ? 0xffc24a : q < .92 ? 0xb868ff : 0xffffff, (.12 + Math.random() * Math.random() * .5) * s.scale, .2 + Math.random() * .4, 2.5, -6, .01); }
          if (s.big && k % 2 === 0) emit(x, y, z, 0, 0, 0, 0xfff2d0, 1.4 * s.scale, .18, 0);
        }
      }
      function end(s, hit) { s.on = false; s.g.visible = false; tv.copy(s.v).normalize(); impact(s.p, s.big, s.scale * (s.target && s.target.fxScale ? s.target.fxScale : 1), tv); if (s.onHit) s.onHit(s.p.clone(), s.big, s.target && s.target.alive()); }
      /* particles */
      for (let i = 0; i < N; i++) {
        const p = PD[i]; if (p.l <= 0) { if (alp[i] !== 0) alp[i] = 0; continue; }
        p.l -= dt; const k = Math.max(0, p.l / p.m), dr = Math.exp(-p.d * dt);
        p.vx *= dr; p.vy = p.vy * dr + p.g * dt; p.vz *= dr;
        pos[i * 3] += p.vx * dt; pos[i * 3 + 1] += p.vy * dt; pos[i * 3 + 2] += p.vz * dt;
        col[i * 3] = p.r; col[i * 3 + 1] = p.gr; col[i * 3 + 2] = p.b; siz[i] = p.s1 + (p.s0 - p.s1) * k; alp[i] = p.l > 0 ? Math.min(1, k * 1.6) : 0;
      }
      aP.needsUpdate = aC.needsUpdate = aS.needsUpdate = aA.needsUpdate = true;
      /* flashes and rings */
      for (const f of sprites) { if (f.l <= 0) continue; f.l -= dt; const k = 1 - Math.max(0, f.l) / f.m; f.sp.scale.setScalar(f.s * (.25 + k * .9)); f.sp.material.opacity = (1 - k) * (1 - k); if (f.l <= 0) f.sp.visible = false; }
      /* spent coins */
      for (const s of shells.concat(chips)) {
        if (s.l <= 0) continue; s.l -= dt; s.v.y += sg * dt; s.m.position.addScaledVector(s.v, dt);
        s.m.rotation.x += s.w.x * dt; s.m.rotation.y += s.w.y * dt; s.m.rotation.z += s.w.z * dt;
        const gy = gnd ? gnd(s.m.position.x, s.m.position.z) : -1e9;
        if (s.m.position.y < gy + .04 && s.v.y < 0) { s.m.position.y = gy + .04; s.v.y *= -.38; s.v.x *= .6; s.v.z *= .6; s.w.multiplyScalar(.5); if (s.b++ < 1 && s.sz === 1 && o.onBounce) o.onBounce(s.m.position, 1); }
        if (s.l < .4) s.m.scale.setScalar(Math.max(.01, s.l / .4) * s.sz);
        if (s.l <= 0) s.m.visible = false;
      }
    },
  };
  return fx;
};

window.SIEGEL = S;
})();
