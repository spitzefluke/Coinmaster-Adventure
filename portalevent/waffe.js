/* Siegelbrecher: the weapon of the Portal-Event, part 2.
   Model, shot animation and projectiles live here so that the weapon preview (waffe.html) and the event (index.html) show exactly the same thing.
   Units are studs at avatar scale (the blocky avatar is 6 studs tall); the barrel points along +z, the grip (hand) sits at the origin. */
(function () {
'use strict';
const S = {};
let TX = null;

function canvasTex(THREE, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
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
      x.strokeStyle = '#8a5408'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.stroke();
      x.strokeStyle = '#7b2fd0'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 28); x.lineTo(64, 100); x.moveTo(44, 46); x.lineTo(64, 64); x.lineTo(84, 46); x.moveTo(46, 86); x.lineTo(64, 72); x.lineTo(82, 86); x.stroke();
    }),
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
  const X = textures(THREE), env = o.env || null;
  const lin = (c) => new THREE.Color(c).convertSRGBToLinear();
  const M = (c, m, r, e) => new THREE.MeshStandardMaterial({ color: lin(c), metalness: m, roughness: r, envMap: env, envMapIntensity: 1.25, emissive: e ? lin(e) : new THREE.Color(0) });
  const gold = M(0xffc93c, .9, .28, 0x3a2200), goldD = M(0xc98d22, .85, .4, 0x1a0e00), obs = M(0x1e1236, .55, .3, 0x07020f), obs2 = M(0x2d1b4f, .45, .42, 0x0a0418);
  const coinM = new THREE.MeshStandardMaterial({ map: X.coin, metalness: .65, roughness: .32, envMap: env, emissive: lin(0x2a1600) });
  const crys = new THREE.MeshStandardMaterial({ color: lin(0xc27bff), emissive: lin(0x9b3dff), emissiveIntensity: 1.3, metalness: .1, roughness: .12, flatShading: true, envMap: env });
  const runeM = new THREE.MeshBasicMaterial({ color: 0xc07bff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const spr = (c, s, op = 1, map = X.glow) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); return m; };
  const mesh = (g, m, par, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.castShadow = true; par.add(me); return me; };

  const root = new THREE.Group(), kick = new THREE.Group(); root.add(kick);
  const parts = [];
  const part = (name, info, ex, anchor) => { const g = new THREE.Group(); kick.add(g); g.userData = { name, info, ex: new THREE.Vector3(...ex), anchor: new THREE.Vector3(...anchor) }; parts.push(g); return g; };

  // grip and trigger
  const grip = part('Griff', 'Obsidian mit Goldkappe, schräg wie bei einem Blaster', [0, -.9, -.25], [0, -.75, -.15]);
  mesh(new THREE.BoxGeometry(.34, 1, .46), obs2, grip, 0, -.4, -.06).rotation.x = .22;
  mesh(new THREE.BoxGeometry(.4, .13, .52), gold, grip, 0, -.92, -.18).rotation.x = .22;
  mesh(new THREE.BoxGeometry(.08, .24, .08), gold, grip, 0, -.13, .27).rotation.x = -.3;
  mesh(new THREE.TorusGeometry(.19, .025, 6, 16, Math.PI), goldD, grip, 0, -.08, .26).rotation.set(0, Math.PI / 2, Math.PI);

  // body: a chamfered side profile, gold trims, cooling slits and a coin emblem at the back
  const body = part('Gehäuse', 'Abgeschrägtes Obsidian-Gehäuse mit Goldleisten', [0, 0, 0], [0, .72, .2]);
  {
    const sh = new THREE.Shape(); [[-.45, 0], [-.45, .52], [-.22, .66], [1.1, .66], [1.32, .48], [1.32, .06], [.92, -.04], [.18, -.04]].forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
    const g = new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 2 }); g.translate(0, 0, -.25); g.rotateY(-Math.PI / 2);
    mesh(g, obs, body);
    mesh(new THREE.BoxGeometry(.18, .06, 1.25), gold, body, 0, .74, .48);
    for (const s of [-1, 1]) {
      mesh(new THREE.BoxGeometry(.03, .06, 1.55), gold, body, s * .32, .08, .45);
      mesh(new THREE.BoxGeometry(.03, .05, 1.1), gold, body, s * .32, .6, .36);
      mesh(new THREE.TorusGeometry(.2, .03, 8, 24), gold, body, s * .315, .34, .3).rotation.y = Math.PI / 2;
    }
    const em = mesh(new THREE.CylinderGeometry(.27, .27, .06, 28), [goldD, coinM, coinM], body, 0, .32, -.53); em.rotation.x = Math.PI / 2;
    mesh(new THREE.OctahedronGeometry(.085), crys, body, 0, .9, 1.05);
    mesh(new THREE.BoxGeometry(.06, .12, .06), goldD, body, 0, .79, 1.05);
  }
  const vents = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const m = new THREE.MeshBasicMaterial({ color: 0x1c0d08 }); vents.push(m); mesh(new THREE.BoxGeometry(.03, .05, .34), m, body, s * .335, .16 + i * .085, .95); }

  // crystal core, poking out of both sides
  const core = part('Kristallkern', 'Speichert die Münzenergie und leuchtet beim Aufladen', [0, .15, 0], [.42, .34, .3]);
  const crystal = mesh(new THREE.OctahedronGeometry(.22, 0), crys, core, 0, .34, .3); crystal.scale.set(2, 1, 1.5);
  const coreGlow = [spr(0xb45cff, .9, .7), spr(0xb45cff, .9, .7)]; coreGlow[0].position.set(.46, .34, .3); coreGlow[1].position.set(-.46, .34, .3); core.add(...coreGlow);

  // coin drum on top, turns one slot per shot
  const drumP = part('Münztrommel', 'Sechs Münzen als Munition, dreht pro Schuss weiter', [0, .85, -.15], [0, 1.25, .2]);
  drumP.position.set(0, .99, .2);
  mesh(new THREE.BoxGeometry(.14, .26, .3), goldD, drumP, 0, -.22, 0);
  const drum = new THREE.Group(); drumP.add(drum);
  mesh(new THREE.CylinderGeometry(.3, .3, .48, 6), obs2, drum).rotation.x = Math.PI / 2;
  for (const z of [-.23, .23]) mesh(new THREE.CylinderGeometry(.32, .32, .05, 6), gold, drum, 0, 0, z).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; const c = mesh(new THREE.CylinderGeometry(.085, .085, .05, 16), [goldD, coinM, coinM], drum, Math.cos(a) * .17, Math.sin(a) * .17, .27); c.rotation.x = Math.PI / 2; }

  // barrel
  const barrel = part('Lauf', 'Kurzer Lauf mit Goldkragen', [0, 0, .55], [0, .55, 1.9]);
  const barM = obs.clone(), finM = goldD.clone(); barM.emissive = lin(0x07020f); finM.emissive = lin(0x1a0e00);
  mesh(new THREE.CylinderGeometry(.13, .15, 1.15, 18), barM, barrel, 0, .36, 1.88).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.19, .19, .12, 18), gold, barrel, 0, .36, 2.42).rotation.x = Math.PI / 2;
  // cooling fins between the rune rings: they glow orange, then white when the gun runs hot
  for (const z of [1.38, 1.66, 1.94, 2.22]) mesh(new THREE.CylinderGeometry(.2, .2, .035, 18), finM, barrel, 0, .36, z).rotation.x = Math.PI / 2;
  // a gold feed rail from the drum down to the barrel: coins visibly slide along it while firing
  mesh(new THREE.BoxGeometry(.1, .05, .7), goldD, barrel, 0, .72, 1.25);
  const feed = []; for (let i = 0; i < 3; i++) { const c = mesh(new THREE.CylinderGeometry(.07, .07, .035, 14), [goldD, coinM, coinM], barrel, 0, .78, 1 + i * .25); feed.push(c); }
  const haze = spr(0xff9a4a, 1.2, 0); haze.position.set(0, .36, 1.9); barrel.add(haze);

  // three rune rings that spin around the barrel
  const ringP = part('Runenringe', 'Drei Ringe, die sich beim Aufladen immer schneller drehen', [0, 0, 1.0], [0, .72, 1.8]);
  const rings = [];
  [[1.52, .29], [1.8, .335], [2.08, .29]].forEach(([z, r], i) => {
    const g = new THREE.Group(); g.position.set(0, .36, z); ringP.add(g); rings.push(g);
    mesh(new THREE.TorusGeometry(r, .036, 8, 44), gold, g);
    const glow = new THREE.Mesh(new THREE.TorusGeometry(r - .035, .012, 6, 44), runeM); g.add(glow);
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + i * .4; const n = mesh(new THREE.BoxGeometry(.07, .07, .07), k % 2 ? crys : goldD, g, Math.cos(a) * r, Math.sin(a) * r, 0); n.rotation.z = a; }
  });

  // three claws at the muzzle that snap open on every shot
  const clawP = part('Klauen', 'Öffnen sich beim Schuss und halten die Energiekugel', [0, 0, 1.55], [0, .7, 2.6]);
  clawP.position.set(0, .36, 2.44);
  const claws = [];
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + i / 3 * Math.PI * 2, o1 = new THREE.Group(); o1.position.set(Math.cos(a) * .16, Math.sin(a) * .16, 0); o1.rotation.z = a - Math.PI / 2; clawP.add(o1);
    const inner = new THREE.Group(); o1.add(inner); claws.push(inner);
    mesh(new THREE.BoxGeometry(.09, .09, .34), gold, inner, 0, 0, .15);
    mesh(new THREE.BoxGeometry(.075, .075, .26), goldD, inner, 0, -.06, .41).rotation.x = .55;
  }
  const ball = spr(0xd7a2ff, .34, .8), ballCore = spr(0xffffff, .16, .95); ball.position.set(0, 0, .2); ballCore.position.copy(ball.position); clawP.add(ball, ballCore);
  const flashS = spr(0xfff0c0, 1.5, 1, X.star); flashS.position.set(0, 0, .55); flashS.visible = false; clawP.add(flashS);
  const streak = spr(0xffe2a0, 1, 1); streak.position.set(0, 0, .9); streak.visible = false; clawP.add(streak);
  const light = o.light ? new THREE.PointLight(0xffc870, 0, 14, 2) : null; if (light) { light.position.set(0, 0, .5); clawP.add(light); }

  parts.forEach((p) => p.userData.home = p.position.clone());

  const st = { rx: 0, rv: 0, drum: 0, drumT: 0, dv: 0, imp: 0, claw: 0, cv: 0, heat: 0, charge: 0, flash: 0, big: false, fr: 0, t: 0, ex: 0, spin: 0, feed: 0 };
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
  const ventC = new THREE.Color(), cold = new THREE.Color(0x1c0d08), hot = new THREE.Color(0xff8a2a), white = new THREE.Color(0xfff2c8), heatC = new THREE.Color();

  const gun = {
    root, parts, st,
    update(dt) {
      st.t += dt;
      const a = -260 * st.rx - 21 * st.rv; st.rv += a * dt; st.rx += st.rv * dt;
      const sh = st.charge > .05 ? (Math.random() - .5) * .025 * st.charge : st.spin > .05 ? (Math.random() - .5) * .012 * st.spin : 0;
      kick.position.set(sh, st.rx * .05 + sh, -st.rx * .3); kick.rotation.x = -st.rx * .4;
      if (st.spin > .02) { st.drumT += dt * st.spin * 26; st.drum += (st.drumT - st.drum) * Math.min(1, dt * 30); st.dv = 0; } else { st.dv += (-(st.drum - st.drumT) * 340 - st.dv * 24) * dt; st.drum += st.dv * dt; }
      drum.rotation.z = st.drum;
      st.feed = (st.feed + dt * st.spin * 9) % 1; feed.forEach((c, i) => { const u = (i / 3 + st.feed) % 1; c.position.z = 1 + u * .7; c.position.y = .78 - u * .06; c.visible = st.spin > .05 || i === 1; });
      st.imp *= Math.exp(-dt * 2.6);
      rings.forEach((r, i) => { r.rotation.z += dt * (i % 2 ? -1 : 1) * (1 + st.charge * 15 + st.imp * 20 + st.spin * 24) * (1 + i * .18); });
      const ct = st.charge * .5 + st.spin * .28; st.cv += (-(st.claw - ct) * 420 - st.cv * 19) * dt; st.claw += st.cv * dt;
      claws.forEach((c) => c.rotation.x = -Math.max(-.08, st.claw));
      st.heat = Math.max(0, st.heat - dt * (st.spin > .05 ? .12 : .4));
      ventC.copy(cold).lerp(hot, Math.min(1, st.heat * 1.4)); if (st.heat > .7) ventC.lerp(white, (st.heat - .7) * 2); vents.forEach((m) => m.color.copy(ventC));
      const hk = Math.min(1, st.heat); heatC.copy(cold).lerp(hot, hk); if (st.heat > .8) heatC.lerp(white, Math.min(1, (st.heat - .8) * 2.5)); barM.emissive.copy(heatC).multiplyScalar(.08 + hk * .5); finM.emissive.copy(heatC).multiplyScalar(.1 + hk * 1.1);
      haze.material.opacity = Math.max(0, hk - .35) * .5 * (.8 + .2 * Math.sin(st.t * 23)); haze.scale.set(1.1 + hk * .5, .7 + hk * .3, 1);
      st.flash = Math.max(0, st.flash - dt * 13);
      flashS.visible = st.flash > 0; flashS.material.opacity = st.flash; flashS.material.rotation = st.fr; flashS.scale.setScalar((st.big ? 2.8 : 1.5) * (1.25 - st.flash * .25) * (st.spin > .3 ? .8 + Math.random() * .4 : 1));
      streak.visible = st.flash > .25 && st.spin > .2; streak.material.opacity = st.flash * .8; streak.scale.set(.5, 1.6 + st.spin * 1.4, 1); streak.material.rotation = st.fr * .2;
      const pulse = .5 + .5 * Math.sin(st.t * (6.5 + st.spin * 20)), jit = st.charge > .05 ? Math.random() * .12 * st.charge : st.spin > .05 ? Math.random() * .08 * st.spin : 0;
      ball.scale.setScalar(.3 + .06 * pulse + st.charge * .9 + st.spin * .25 + st.flash * .9 + jit); ball.material.opacity = Math.min(1, .5 + .25 * pulse + st.charge * .5);
      ball.material.color.setHex(st.charge >= 1 ? 0xffd27a : 0xd7a2ff);
      ballCore.scale.setScalar(.14 + st.charge * .4 + st.flash * .4);
      crys.emissiveIntensity = 1 + .45 * pulse + st.charge * 3 + st.spin * 1.6 + st.flash * 2;
      coreGlow.forEach((g) => { g.material.opacity = .45 + .25 * pulse + st.charge * .5; g.scale.setScalar(.8 + st.charge * .9 + st.flash * .6); });
      if (light) light.intensity = st.flash * 7 + st.charge * 2.5 + st.heat * 1.2;
      parts.forEach((p) => p.position.copy(p.userData.home).addScaledVector(p.userData.ex, st.ex));
    },
    setCharge(k) { st.charge = Math.max(0, Math.min(1, k)); },
    // automatic fire: 0 = idle, 1 = full rate (drum spins, rings blur, barrel heats up)
    setSpin(k) { st.spin = Math.max(0, Math.min(1, k)); },
    explode(k) { st.ex = k; },
    fire(big) {
      const a = st.spin > .05 && !big, kk = a ? 1 - st.spin * .45 : 1;
      st.rv += (big ? 14 : 7.5) * kk; st.imp += (big ? 1.6 : .75) * kk; if (!a) st.drumT += Math.PI / 3; st.cv += (big ? 17 : 10) * kk;
      st.heat = Math.min(1.2, st.heat + (big ? .6 : a ? .045 : .2)); st.flash = 1; st.big = !!big; st.fr = Math.random() * 6.28; st.charge = 0;
      if (o.onEject) { root.updateMatrixWorld(true); const p = new THREE.Vector3(.36, .55, .5).applyMatrix4(kick.matrixWorld); kick.getWorldQuaternion(tmpQ); o.onEject(p, new THREE.Vector3(1, 1.1, -.4).normalize().applyQuaternion(tmpQ)); }
    },
    muzzle(v = new THREE.Vector3()) { root.updateMatrixWorld(true); return v.set(0, 0, .45).applyMatrix4(clawP.matrixWorld); },
    dir(v = new THREE.Vector3()) { root.getWorldQuaternion(tmpQ); return v.set(0, 0, 1).applyQuaternion(tmpQ); },
    anchor(p, v = new THREE.Vector3()) { root.updateMatrixWorld(true); return v.copy(p.userData.anchor).applyMatrix4(kick.matrixWorld); },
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
  const shots = [];
  function makeShot(big) {
    const g = new THREE.Group(), coins = [];
    const glowS = (c, s, op) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: X.glow, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); g.add(m); return m; };
    if (big) {
      glowS(0xffc860, 7, .35); glowS(0xb45cff, 4.2, .9); glowS(0xffffff, 1.8, 1);
      for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(coinGeo, coinMats); c.scale.setScalar(.9); g.add(c); coins.push(c); }
    } else { glowS(0xffc24a, 2.4, .85); glowS(0xffffff, .8, .9); const c = new THREE.Mesh(coinGeo, coinMats); g.add(c); coins.push(c); }
    g.traverse((m) => { m.renderOrder = 32; }); scene.add(g);
    return { g, coins, big, on: false };
  }
  const tv = new THREE.Vector3(), tv2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(), side2 = new THREE.Vector3();
  function shoot(from, opt) {
    const big = !!opt.big; let s = shots.find((q) => !q.on && q.big === big); if (!s) { s = makeShot(big); shots.push(s); }
    s.on = true; s.g.visible = true; s.p = from.clone(); s.age = 0; s.big = big; s.target = opt.target || null; s.to = opt.to ? opt.to.clone() : null; s.hitTo = !!opt.hitTo;
    s.speed = opt.speed || (big ? 150 : 210); s.max = opt.range || 420; s.dist = 0; s.onHit = opt.onHit || null; s.scale = opt.scale || 1; s.g.scale.setScalar(s.scale);
    const aim = s.target ? s.target.pos(tv) : s.to; s.v = aim.clone().sub(from).normalize().multiplyScalar(s.speed);
    for (let i = 0; i < (big ? 14 : 6); i++) emit(from.x, from.y, from.z, s.v.x * .05 + (Math.random() - .5) * 6, s.v.y * .05 + (Math.random() - .5) * 6, s.v.z * .05 + (Math.random() - .5) * 6, i % 2 ? 0xffe08a : 0xc58cff, (big ? .9 : .5) * s.scale, .25, 6);
    return s;
  }

  function impact(p, big, sc = 1) {
    flashAt(p, big ? 0xfff0c8 : 0xffe6a8, (big ? 13 : 5.5) * sc, big ? .26 : .16, X.star);
    flashAt(p, big ? 0xc58cff : 0xffcf6a, (big ? 20 : 8) * sc, big ? .5 : .32, X.ring);
    const n = big ? 70 : 26;
    for (let i = 0; i < n; i++) {
      const th = Math.random() * 6.283, ph = Math.acos(Math.random() * 2 - 1), sp = (big ? 14 + Math.random() * 32 : 8 + Math.random() * 20) * sc;
      const c = i % 5 === 0 ? 0xffffff : i % 3 === 0 ? 0xc07bff : 0xffc84a;
      emit(p.x, p.y, p.z, Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp, Math.sin(ph) * Math.sin(th) * sp, c, (big ? .7 : .45) * sc * (.6 + Math.random() * .8), .35 + Math.random() * .5, 2.2, (o.gravity || -40) * .5);
    }
    for (let i = 0; i < (big ? 12 : 5); i++) emit(p.x, p.y, p.z, (Math.random() - .5) * 6 * sc, (Math.random() - .3) * 5 * sc, (Math.random() - .5) * 6 * sc, 0x7a35c8, (big ? 4.5 : 2.4) * sc, .7 + Math.random() * .5, 1.5, 0, (big ? 7 : 4) * sc);
    if (o.onImpact) o.onImpact(p, big, sc);
  }

  /* spent coins that fly out of the side of the weapon */
  const shells = [], shellGeo = new THREE.CylinderGeometry(.11, .11, .035, 14);
  const shellMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xffc93c).convertSRGBToLinear(), metalness: .85, roughness: .3, envMap: o.env || null, emissive: new THREE.Color(0x3a2200) });
  function eject(p, d) {
    let s = shells.find((q) => q.l <= 0); if (!s) { const m = new THREE.Mesh(shellGeo, shellMat); m.castShadow = true; scene.add(m); s = { m, l: 0 }; shells.push(s); }
    s.m.visible = true; s.m.position.copy(p); s.m.scale.setScalar(1); s.l = 1.6; s.v = d.clone().multiplyScalar(5 + Math.random() * 2.5).add(new THREE.Vector3((Math.random() - .5) * 1.5, Math.random() * 2, (Math.random() - .5) * 1.5));
    s.w = new THREE.Vector3((Math.random() - .5) * 30, (Math.random() - .5) * 30, (Math.random() - .5) * 30); s.b = 0;
    if (o.onEject) o.onEject(p);
  }

  const fx = {
    emit, impact, shoot, eject, flashAt, shots,
    clear() { PD.forEach((p, i) => { p.l = 0; alp[i] = 0; }); aA.needsUpdate = true; shots.forEach((s) => { s.on = false; s.g.visible = false; }); sprites.forEach((f) => { f.l = 0; f.sp.visible = false; }); shells.forEach((s) => { s.l = 0; s.m.visible = false; }); },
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
        const n = Math.max(1, Math.ceil(step / (s.big ? .28 : .38)));
        for (let k = 0; k < n; k++) {
          const f = k / n, x = p0.x + (s.p.x - p0.x) * f, y = p0.y + (s.p.y - p0.y) * f, z = p0.z + (s.p.z - p0.z) * f, a = (s.age + f * dt) * (s.big ? 26 : 34), r = (s.big ? .8 : .28) * s.scale;
          const ox = (side.x * Math.cos(a) + side2.x * Math.sin(a)) * r, oy = (side.y * Math.cos(a) + side2.y * Math.sin(a)) * r, oz = (side.z * Math.cos(a) + side2.z * Math.sin(a)) * r;
          emit(x + ox, y + oy, z + oz, ox * 2, oy * 2, oz * 2, 0xffc24a, (s.big ? .75 : .42) * s.scale, s.big ? .5 : .32, 2);
          emit(x - ox, y - oy, z - oz, -ox * 2, -oy * 2, -oz * 2, s.big ? 0xb45cff : 0xc98cff, (s.big ? .8 : .36) * s.scale, s.big ? .55 : .26, 2);
          if (s.big && k % 2 === 0) emit(x, y, z, 0, 0, 0, 0xfff2d0, 1.4 * s.scale, .18, 0);
        }
      }
      function end(s, hit) { s.on = false; s.g.visible = false; impact(s.p, s.big, s.scale * (s.target && s.target.fxScale ? s.target.fxScale : 1)); if (s.onHit) s.onHit(s.p.clone(), s.big, s.target && s.target.alive()); }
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
      for (const s of shells) {
        if (s.l <= 0) continue; s.l -= dt; s.v.y += sg * dt; s.m.position.addScaledVector(s.v, dt);
        s.m.rotation.x += s.w.x * dt; s.m.rotation.y += s.w.y * dt; s.m.rotation.z += s.w.z * dt;
        const gy = gnd ? gnd(s.m.position.x, s.m.position.z) : -1e9;
        if (s.m.position.y < gy + .04 && s.v.y < 0) { s.m.position.y = gy + .04; s.v.y *= -.38; s.v.x *= .6; s.v.z *= .6; s.w.multiplyScalar(.5); if (s.b++ < 2 && o.onBounce) o.onBounce(s.m.position, s.b); }
        if (s.l < .4) s.m.scale.setScalar(Math.max(.01, s.l / .4));
        if (s.l <= 0) s.m.visible = false;
      }
    },
  };
  return fx;
};

/* ---------------- sounds (WebAudio, synthesized) ---------------- */
S.sounds = function (ctx, out, noise) {
  const now = () => ctx.currentTime;
  function tone(t, f, f2, dur, type, vol) { const t0 = now() + t, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur); const g = ctx.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + .05); }
  function nz(t, dur, type, f, f2, q, vol) { const t0 = now() + t, s = ctx.createBufferSource(); s.buffer = noise; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); fl.Q.value = q; const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t0, Math.random()); s.stop(t0 + dur + .05); }
  let chg = null, spn = null;
  return {
    shot(big, v = 1, p = 1) {
      if (!big && p !== 1) { tone(0, 980 * p, 230 * p, .1, 'square', .055 * v); tone(0, 2450 * p, 0, .12, 'triangle', .05 * v); nz(0, .06, 'highpass', 3500 * p, null, .7, .15 * v); tone(.005, 150, 60, .09, 'sine', .28 * v); return; }
      if (big) { tone(0, 520, 70, .55, 'sawtooth', .22 * v); tone(0, 1800, 300, .3, 'square', .05 * v); nz(0, .5, 'lowpass', 2400, 120, .8, .5 * v); tone(.02, 2600, 0, .5, 'triangle', .06 * v); tone(.05, 3900, 0, .4, 'triangle', .04 * v); }
      else { tone(0, 980, 230, .13, 'square', .07 * v); tone(0, 2450, 0, .16, 'triangle', .06 * v); nz(0, .07, 'highpass', 3500, null, .7, .16 * v); tone(.01, 160, 70, .1, 'sine', .25 * v); }
    },
    impact(big, v = 1) { nz(0, big ? .7 : .25, 'bandpass', big ? 900 : 1600, big ? 90 : 300, .9, (big ? .55 : .25) * v); tone(0, big ? 240 : 420, big ? 40 : 120, big ? .6 : .18, 'sine', (big ? .4 : .16) * v); tone(.01, 3200, 0, .2, 'triangle', .035 * v); },
    clink(v = 1) { tone(0, 3100 + Math.random() * 800, 0, .09, 'triangle', .05 * v); tone(.004, 5200 + Math.random() * 900, 0, .06, 'sine', .025 * v); },
    chargeStart() { if (chg) return; const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = 120; o2.frequency.value = 480; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(out); o.start(); o2.start(); g.gain.setTargetAtTime(.07, now(), .05); chg = { o, o2, g, f }; },
    charge(k) { if (!chg) return; chg.o.frequency.setTargetAtTime(120 + k * 360, now(), .03); chg.o2.frequency.setTargetAtTime(480 + k * 1400, now(), .03); chg.f.frequency.setTargetAtTime(900 + k * 3000, now(), .05); chg.g.gain.setTargetAtTime(.05 + k * .06 + (k >= 1 ? .02 * Math.sin(now() * 40) : 0), now(), .03); },
    chargeStop() { if (!chg) return; const c = chg; chg = null; c.g.gain.setTargetAtTime(0, now(), .03); c.o.stop(now() + .2); c.o2.stop(now() + .2); },
    spinStart() { if (spn) return; const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 70; o2.frequency.value = 35; f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 2; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(out); o.start(); o2.start(); spn = { o, o2, g, f }; },
    spin(k) { if (!spn) return; spn.o.frequency.setTargetAtTime(70 + k * 260, now(), .05); spn.o2.frequency.setTargetAtTime(35 + k * 130, now(), .05); spn.f.frequency.setTargetAtTime(600 + k * 1800, now(), .08); spn.g.gain.setTargetAtTime(k * .035, now(), .05); },
    spinStop() { if (!spn) return; const c = spn; spn = null; c.g.gain.setTargetAtTime(0, now(), .12); c.o.frequency.setTargetAtTime(40, now(), .25); c.o.stop(now() + .7); c.o2.stop(now() + .7); tone(0, 520, 180, .5, 'triangle', .025); },
    ready() { tone(0, 1320, 0, .25, 'triangle', .06); tone(.07, 1980, 0, .3, 'triangle', .05); },
    tone, nz,
  };
};

window.SIEGEL = S;
})();
