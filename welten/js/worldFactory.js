// Baut eine Welt als schwebende 3D-Insel: Boden mit Hügeln, Felsunterseite, Gegenstände je
// Thema, Himmel, Licht und Partikel. Alles aus einfachen Formen (Low-Poly), damit es später in
// Roblox Studio genauso nachgebaut werden kann.
//
//   const w = buildWorld(WORLD, { particles: 1, shadows: true });
//   scene = w.scene; jedes Bild: w.update(t, dt); am Ende: w.dispose();

import * as THREE from 'three';
import { WORLDS, planetById } from './worlds.js';
import { buildSpawnTown } from './spawnTown.js';
import { planet1Before, planet1After } from './planet1.js';
import { planet2Before, planet2After } from './planet2.js';
import { planet3Before, planet3After } from './planet3.js';
import { MODEL_WORLDS } from './modelWorlds.js';
import { SKYBOXES } from './skyboxes.js';
import { NEW_WORLDS, planet4Before, planet4After } from './planet4.js';
import { GEM_WORLDS, galaxy2After } from './galaxie2.js';
import { ribbon } from './detail.js';

const R = 16; // Radius der Insel
export const ISLAND_RADIUS = R;
// Der Spawn ist größer: dort treffen sich alle Spieler und brauchen Platz (Fläche gut doppelt so groß)
export const SPAWN_RADIUS = 40; // Werkstatt-Wunsch „Insel größer“: Platz für Ringstraße und Hallen ohne Überschneidung
export const islandRadius = (world) => (world?.hub ? SPAWN_RADIUS : R);
const K = R / 6; // Vergrößerung gegenüber der ersten Fassung (Radius 6)
const AREA = K * K; // so viel mehr Fläche: Streu-Gegenstände, Münzen und Partikel wachsen mit
const DEPTH = 5.5 * K; // Tiefe der Felsunterseite: für alle Inseln gleich (das Wolkenmeer liegt darunter)

// ── Zufall mit festem Startwert, damit jede Welt immer gleich aussieht ──
function seeded(str) {
  let a = 2166136261;
  for (const ch of str) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Texturen ──
function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}
const dotTex = () =>
  canvasTex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#fff');
    r.addColorStop(0.35, '#ffffffcc');
    r.addColorStop(1, '#fff0');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  });
const squareTex = () =>
  canvasTex(32, 32, (g) => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.roundRect(4, 12, 24, 8, 4);
    g.fill();
  });
const bubbleTex = () =>
  canvasTex(64, 64, (g) => {
    g.strokeStyle = '#ffffffd0';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(32, 32, 26, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#ffffff30';
    g.fill();
    g.fillStyle = '#ffffffe0';
    g.beginPath();
    g.arc(23, 22, 6, 0, Math.PI * 2);
    g.fill();
  });
const skyTex = ([top, bottom]) =>
  canvasTex(4, 256, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, top);
    l.addColorStop(1, bottom);
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
  });

// ── Materialien ──
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...o });
const E = (color, intensity = 1.6, o = {}) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, flatShading: true, roughness: 0.5, ...o });

function jitter(geo, rand, amount, keep = () => false) {
  const p = geo.attributes.position;
  const seen = new Map(); // gleiche Ecken gleich verschieben, sonst reißen Kanten auf
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (keep(x, y, z)) continue;
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    if (!seen.has(key)) seen.set(key, [(rand() - 0.5) * amount, (rand() - 0.5) * amount, (rand() - 0.5) * amount]);
    const [dx, dy, dz] = seen.get(key);
    p.setXYZ(i, x + dx, y + dy, z + dz);
  }
  geo.computeVertexNormals();
  return geo;
}

// ── Partikel ────────────────────────────────────────────────────────────────
// mode: fall, rise, drift, wander, swirl
function particles({ count, colors, size, mode, speed = 1, area = R + 1, y0 = 0, y1 = 7, additive = true, blink = 0, tex = 'dot', opacity = 1 }, rand) {
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), base = new Float32Array(count * 3);
  const phase = new Float32Array(count), spd = new Float32Array(count);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * area;
    pos.set([Math.cos(a) * r, y0 + rand() * (y1 - y0), Math.sin(a) * r], i * 3);
    c.set(colors[i % colors.length]);
    base.set([c.r, c.g, c.b], i * 3);
    col.set([c.r, c.g, c.b], i * 3);
    phase[i] = rand() * 100;
    spd[i] = 0.6 + rand() * 0.8;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const map = tex === 'square' ? squareTex() : tex === 'bubble' ? bubbleTex() : dotTex();
  const mat = new THREE.PointsMaterial({
    size, map, vertexColors: true, transparent: true, opacity, depthWrite: false, sizeAttenuation: true,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  const update = (t, dt) => {
    for (let i = 0; i < count; i++) {
      const k = i * 3, s = spd[i] * speed, ph = phase[i];
      let x = pos[k], y = pos[k + 1], z = pos[k + 2];
      if (mode === 'fall') {
        y -= s * dt;
        x += Math.sin(t * 1.3 + ph) * 0.4 * dt;
        z += Math.cos(t * 1.1 + ph) * 0.4 * dt;
      } else if (mode === 'rise') {
        y += s * dt;
        x += Math.sin(t * 2 + ph) * 0.35 * dt;
        z += Math.cos(t * 1.7 + ph) * 0.35 * dt;
      } else if (mode === 'drift') {
        x += s * 0.6 * dt;
        y += Math.sin(t + ph) * 0.15 * dt;
      } else if (mode === 'wander') {
        x += Math.sin(t * 0.7 + ph) * 0.5 * dt;
        y += Math.cos(t * 0.9 + ph * 2) * 0.3 * dt;
        z += Math.sin(t * 0.8 + ph * 3) * 0.5 * dt;
      } else if (mode === 'swirl') {
        const a = Math.atan2(z, x) + s * 0.5 * dt, r = Math.hypot(x, z);
        x = Math.cos(a) * r;
        z = Math.sin(a) * r;
        y += Math.sin(t * 2 + ph) * 0.2 * dt;
      }
      // am Rand des Bereichs auf der anderen Seite wieder einsetzen
      if (y < y0) y = y1;
      if (y > y1) y = y0;
      const r = Math.hypot(x, z);
      if (r > area) {
        x = -x * 0.98;
        z = -z * 0.98;
      }
      pos[k] = x;
      pos[k + 1] = y;
      pos[k + 2] = z;
      if (blink) {
        const b = 1 - blink + blink * (0.5 + 0.5 * Math.sin(t * 3 * spd[i] + ph));
        col[k] = base[k] * b;
        col[k + 1] = base[k + 1] * b;
        col[k + 2] = base[k + 2] * b;
      }
    }
    geo.attributes.position.needsUpdate = true;
    if (blink) geo.attributes.color.needsUpdate = true;
  };
  return { object: pts, update };
}

export const FX = {
  pollen: { count: 70, colors: ['#fff6c0', '#ffffff', '#ffe28a'], size: 0.12, mode: 'wander', blink: 0.4 },
  fireflies: { count: 60, colors: ['#d9ff7a', '#fff27a'], size: 0.22, mode: 'wander', blink: 0.9, y0: 0.3, y1: 4 },
  dust: { count: 60, colors: ['#ffe6c0'], size: 0.1, mode: 'drift', additive: false, opacity: 0.6 },
  snow: { count: 260, colors: ['#ffffff', '#eaf6ff'], size: 0.16, mode: 'fall', speed: 0.9, additive: false, y1: 10 },
  embers: { count: 140, colors: ['#ff6a1a', '#ffb02e', '#ff3a0a'], size: 0.16, mode: 'rise', speed: 1.4, blink: 0.6, y1: 9 },
  spores: { count: 100, colors: ['#b07bff', '#6ae8ff', '#ff7ae0'], size: 0.16, mode: 'rise', speed: 0.35, blink: 0.8, y1: 6 },
  sprinkles: { count: 220, colors: ['#ff5fb0', '#5fd3ff', '#ffe25f', '#7aff8a', '#ffffff', '#b07bff'], size: 0.2, mode: 'fall', speed: 1.2, additive: false, tex: 'square', y1: 10 },
  stars: { count: 70, colors: ['#ffffff', '#cfe0ff'], size: 0.14, mode: 'wander', blink: 0.9 },
  storm: { count: 220, colors: ['#9fd8ff', '#ffffff', '#5aa8ff'], size: 0.12, mode: 'swirl', speed: 2.4, area: R + 3, y1: 6, blink: 0.4 },
  reddust: { count: 140, colors: ['#ff9b6a', '#d8653a'], size: 0.13, mode: 'drift', speed: 2, additive: false, opacity: 0.75, y1: 4 },
  alien: { count: 110, colors: ['#7aff5a', '#5affd8', '#d97aff'], size: 0.17, mode: 'rise', speed: 0.5, blink: 0.9, y1: 7 },
  flares: { count: 160, colors: ['#fff2a0', '#ffb02e', '#ff6a1a'], size: 0.24, mode: 'rise', speed: 2, blink: 0.5, y1: 10 },
  bubbles: { count: 110, colors: ['#e8fbff', '#bff0ff'], size: 0.3, mode: 'rise', speed: 0.9, additive: false, tex: 'bubble', y0: -3, y1: 11 },
};

// ── Welt bauen ──────────────────────────────────────────────────────────────

// Lavafluss vom Fuß des Vulkans bis über die Inselkante (dort stürzt er als Lavafall hinab, worldParts.js):
// dunkle, erkaltete Kruste am Rand, darin die glühende Lava mit hellem Kern und treibenden Krustenschollen.
// In Roblox zeigen Partikel, dass die Lava fließt: glühende Tropfen treiben mit der Strömung, Funken steigen auf.
function lavaRiver(ctx, [x0, z0]) {
  const { height, shared, reserve, rand, rr } = ctx;
  const a = Math.atan2(z0, x0), r0 = Math.hypot(x0, z0), r1 = R + 0.2;
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8, r = r0 + (r1 - r0) * k, w = Math.sin(k * Math.PI * 1.6) * 0.18 * (1 - k * 0.5);
    pts.push(new THREE.Vector3(Math.cos(a + w) * r, 0, Math.sin(a + w) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  ribbon(ctx, curve, { width: 1.35, thick: 0.1, lift: 0.03, segs: 40, material: M('#2a1e1a', { roughness: 1 }), name: 'Lavakruste' });
  ribbon(ctx, curve, { width: 0.85, thick: 0.08, lift: 0.055, segs: 40, material: E('#ff4a00', 1.1), name: 'Lava' });
  ribbon(ctx, curve, { width: 0.26, thick: 0.04, lift: 0.07, segs: 40, material: E('#ffc04a', 1.3), name: 'Lava' });
  for (let i = 0; i <= 30; i++) {
    const p = curve.getPoint(i / 30);
    reserve(p.x, p.z, 0.8);
  }
  // treibende Krustenschollen auf der Lava
  for (let i = 0; i < 9; i++) {
    const k = 0.06 + (i / 9) * 0.86 + rr(-0.03, 0.03), p = curve.getPoint(k), t = curve.getTangent(k);
    const off = rr(-0.22, 0.22);
    const x = p.x - t.z * off, z = p.z + t.x * off;
    const m = new THREE.Mesh(new THREE.BoxGeometry(rr(0.14, 0.26), 0.04, rr(0.18, 0.34)), M('#3a2a24', { roughness: 1 }));
    m.position.set(x, height(x, z) + 0.085, z);
    m.rotation.y = rand() * Math.PI;
    m.userData.rbx = { name: 'Lavakruste' };
    ctx.root.add(m);
  }
  // Partikel: Glut treibt mit der Strömung (Richtung „Back“ = +Z des gedrehten Halters), Funken steigen auf
  const em = (shared.emitters = shared.emitters || []);
  for (let i = 0; i < 4; i++) {
    const k = 0.1 + i * 0.22, p = curve.getPoint(k), t = curve.getTangent(k).setY(0).normalize();
    const X = new THREE.Vector3(t.z, 0, -t.x); // quer, so dass X × Y = Z (Strömung)
    const rot = [X.x, 0, t.x, 0, 1, 0, X.z, 0, t.z];
    em.push({ name: 'Lavafluss', pos: [p.x, height(p.x, p.z) + 0.1, p.z], size: [0.6, 0.05, 0.4], rot, direction: 'Back', colors: ['#ffd27a', '#ff5a12'], particleSize: 0.16, sizeEnd: 0.1, rate: 6, speed: [0.35, 0.5], lifetime: [2.2, 3], spread: [6, 6], lightEmission: 1, transparency: [[0, 1], [0.15, 0], [0.8, 0.2], [1, 1]] });
    em.push({ name: 'Lavafunken', pos: [p.x, height(p.x, p.z) + 0.15, p.z], size: [0.6, 0.05, 1.2], rot, direction: 'Top', colors: ['#ffd27a', '#ff6a1a'], particleSize: 0.07, sizeEnd: 0.03, rate: 2, speed: [0.6, 1.1], lifetime: [0.8, 1.4], spread: [25, 25], lightEmission: 1, acceleration: [0, -0.4, 0] });
  }
  shared.fallAngle = a; // der erste Lavafall liegt am Ende dieses Flusses
}


export function buildWorld(world, { particles: pScale = 1, shadows = false } = {}) {
  // Inselradius dieser Welt (der Spawn ist größer); die Bausteine außerhalb rechnen weiter mit 16
  const R = islandRadius(world), K = R / 6, AREA = K * K;
  const rand = seeded(world.id);
  const rr = (a, b) => a + rand() * (b - a);
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const anims = []; // (t, dt) => void

  scene.background = skyTex(world.sky);
  scene.fog = new THREE.Fog(world.sky[1], (world.water ? 16 : 26) * K, (world.water ? 46 : 70) * K);

  // Licht
  const space = world.planet === 'p2';
  const hemi = new THREE.HemisphereLight(world.sky[1], world.ground, space ? 1.0 : 1.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(world.water ? '#d8f6ff' : '#fff4e0', world.water ? 1.6 : 2.0);
  sun.position.set(7, 14, 6);
  if (shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -R * 1.4, right: R * 1.4, top: R * 1.4, bottom: -R * 1.4, near: 1, far: 70 });
    sun.shadow.bias = -0.0015;
    sun.shadow.normalBias = 0.03;
  }
  scene.add(sun);

  // ── Insel ──
  const flat = world.id === 'stadt' || world.hub ? 0 : world.id === 'atlantis' ? 0.25 : 1; // Stadt eben, Atlantis fast eben
  const s1 = rr(0, 6), s2 = rr(0, 6), s3 = rr(0, 6);
  const height = (x, z) => {
    const r = Math.hypot(x, z) / R;
    const fall = r > 0.8 ? Math.max(0, 1 - (r - 0.8) / 0.2) : 1;
    // weite, sanfte Hügel plus kleine Unebenheiten
    const wide = Math.sin(x * 0.2 + s2) * Math.cos(z * 0.17 + s1) * 0.55 + Math.sin((x + z) * 0.11 + s3) * 0.3;
    return ((wide + Math.sin(x * 0.7 + s1) * Math.cos(z * 0.6 + s2) * 0.14 + Math.sin(x * 1.3 + z * 0.9 + s3) * 0.05) * flat + 0.3) * fall;
  };

  // Oberfläche als Ringgitter
  {
    const rings = 10, segs = 56, verts = [], idx = [];
    verts.push(0, height(0, 0), 0);
    for (let i = 1; i <= rings; i++) {
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2, r = (i / rings) * R * (1 + (i === rings ? 0 : (rand() - 0.5) * 0.04));
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        verts.push(x, height(x, z), z);
      }
    }
    for (let j = 0; j < segs; j++) idx.push(0, 1 + ((j + 1) % segs), 1 + j);
    for (let i = 1; i < rings; i++) {
      const a0 = 1 + (i - 1) * segs, a1 = 1 + i * segs;
      for (let j = 0; j < segs; j++) {
        const j1 = (j + 1) % segs;
        idx.push(a0 + j, a0 + j1, a1 + j, a0 + j1, a1 + j1, a1 + j);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    // Texturkoordinaten von oben (für die Lichtmuster unter Wasser)
    const uv = [];
    for (let i = 0; i < verts.length; i += 3) uv.push(verts[i] / (2 * R) + 0.5, verts[i + 2] / (2 * R) + 0.5);
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const top = new THREE.Mesh(g.toNonIndexed(), M(world.ground, { roughness: world.id === 'eis' ? 0.4 : 0.9 }));
    top.userData.rbx = { kind: 'ground' };
    if (world.water) {
      // tanzende Lichtmuster der Wasseroberfläche auf dem Meeresboden
      const ca = causticsTex();
      top.material.emissive = new THREE.Color('#bff6ff');
      top.material.emissiveMap = ca;
      top.material.emissiveIntensity = 0.8;
      anims.push((t) => ca.offset.set(Math.sin(t * 0.15) * 0.2 + t * 0.012, Math.cos(t * 0.12) * 0.2));
    }
    top.geometry.computeVertexNormals();
    top.receiveShadow = true;
    root.add(top);
  }
  // Rand und Unterseite
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.96, 1, 56, 1, true), M(world.side, { side: THREE.DoubleSide }));
  skirt.position.y = -0.5 + 0.0;
  root.add(skirt);
  const depth = DEPTH;
  const under = jitter(new THREE.ConeGeometry(R * 0.96, depth, 24, 5), rand, 0.9, (x, y) => y > depth / 2 - 0.05);
  under.rotateX(Math.PI);
  const rock = new THREE.Mesh(under, M(world.rock));
  rock.userData.rbx = { kind: 'underside' };
  skirt.userData.rbx = { name: 'Rand' };
  rock.position.y = -1 - depth / 2;
  root.add(rock);
  // kleine schwebende Brocken (bei Welten mit Himmelsbild kommen Grasbrocken aus Modellen, modelWorlds.js)
  for (let i = 0; i < (SKYBOXES[world.id] ? 0 : 7); i++) {
    const s = rr(0.3, 0.9);
    const b = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(s, 0), rand, s * 0.4), M(world.rock));
    const a = rr(0, Math.PI * 2), r = rr(R + 0.8, R + 2.2);
    b.position.set(Math.cos(a) * r, rr(-4, -0.5), Math.sin(a) * r);
    root.add(b);
    const y0 = b.position.y, ph = rr(0, 6);
    anims.push((t) => {
      b.position.y = y0 + Math.sin(t * 0.8 + ph) * 0.25;
      b.rotation.y = t * 0.2 + ph;
    });
  }

  // ── Platzieren ──
  const taken = [];
  const free = (x, z, d) => taken.every(([tx, tz, td]) => Math.hypot(tx - x, tz - z) > d + td);
  const spot = (d = 0.6, rMin = 0, rMax = R - 0.8) => {
    for (let tries = 0; tries < 60; tries++) {
      const a = rand() * Math.PI * 2, r = rMin + Math.sqrt(rand()) * (rMax - rMin);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (free(x, z, d)) {
        taken.push([x, z, d]);
        return [x, z];
      }
    }
    return null;
  };
  const reserve = (x, z, d) => taken.push([x, z, d]);
  const placed = []; // alles, was per put() auf der Insel steht (für die Lichtung um die Figur)
  // Auf Hängen steht ein Gegenstand auf dem tiefsten Punkt unter seiner Grundfläche: so schwebt keine Ecke
  // über dem Boden (bergauf sitzt er etwas tiefer im Hang, höchstens 0,35). exact: genau auf der Mitte.
  const fbox = new THREE.Box3(), fsize = new THREE.Vector3();
  const groundUnder = (obj, x, z, exact) => {
    const h0 = height(x, z);
    if (exact) return h0;
    obj.updateMatrixWorld(true);
    fbox.setFromObject(obj).getSize(fsize);
    const r = Math.min(2.5, Math.max(fsize.x, fsize.z) * 0.35);
    if (!(r > 0.2)) return h0;
    let low = h0;
    for (let i = 0; i < 8; i++) {
      const b = (i / 8) * Math.PI * 2;
      low = Math.min(low, height(x + Math.cos(b) * r, z + Math.sin(b) * r));
    }
    return Math.max(low, h0 - 0.35);
  };
  // lay: flaches Teil (See, Lavapfütze, Krater) an den Hang anlegen statt waagerecht hinlegen
  const UPV = new THREE.Vector3(0, 1, 0);
  const put = (obj, x, z, { sink = 0.05, rot = true, exact = false, lay = false } = {}) => {
    placed.push([obj, x, z]);
    if (rot) obj.rotation.y = rand() * Math.PI * 2;
    if (lay) {
      const e = 0.15, n = new THREE.Vector3(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize();
      obj.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(UPV, n));
      obj.position.set(x, height(x, z) - sink, z);
    } else obj.position.set(x, groundUnder(obj, x, z, exact) - sink, z);
    obj.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    root.add(obj);
    return obj;
  };
  const scatter = (n, make, d, rMin, rMax, opts) => {
    // Streut über die ganze (größere) Insel: Anzahl mit der Fläche wachsen lassen
    if ((rMax ?? R) >= R - 2.5) n = Math.round(n * AREA);
    for (let i = 0; i < n; i++) {
      const p = spot(d, rMin, rMax);
      if (p) put(make(i), p[0], p[1], opts).userData.deko = true; // Streu-Deko: in der Vorschau eigene Ebene
    }
  };

  const shared = {};
  // Boden bemalen (Webseite: flache Scheibe; Roblox: die Bodendreiecke darunter bekommen Farbe und Material)
  // für ausgetretene Pfade, Dorfplätze, Felder. material: Roblox-Material, sonst das des Bodens.
  shared.paint = [];
  const paint = (x, z, r, color, material = null) => shared.paint.push({ x, z, r, color, material });
  const ctx = { world, rand, rr, root, scene, anims, put, spot, reserve, free, scatter, height, M, E, shared, paint, lights: { hemi, sun }, R };
  // Spawn: ein Portal pro Welt, Farbe des Planeten
  if (world.hub) ctx.portals = WORLDS.filter((w) => !w.hub).map((w) => ({ world: w, color: planetById[w.planet].color }));
  ctx.modelWorld = MODEL_WORLDS[world.id] || NEW_WORLDS[world.id] || GEM_WORLDS[world.id] || null;
  const kit = { M, E, at, group, signBoard, trunk, pine, roundTree, bush, rockMesh, mushroom, flower, flowerPatch, fern, mossMound, fallenLog, fountain, snowPine, snowDrift, coneFacets, gummyBear, gumdrop, lollipop, crater, moonRock, strataRock, emberRock, rockArch, butte, brainCoral, seaweed, crystal, coral, scallop, conch, starfish, column };
  LANDMARKS[world.id]?.(ctx); // große Wahrzeichen zuerst, solange Platz ist
  planet1Before(ctx, kit); // Planet 1: Wahrzeichen und Wege mit Münz-Lichtungen
  planet2Before(ctx, kit); // Planet 2 ebenso
  planet3Before(ctx, kit); // Planet 3 ebenso
  planet4Before(ctx, kit); // neue Welten (Tiefseegraben, Planet 4)
  // Welten aus Modellen der CC0-Pakete ersetzen den alten Grundbau (modelWorlds.js)
  // keepBase: das Typische der Welt (Vulkan, Felsbogen, Iglu, Süßigkeiten) bleibt, die Modelle kommen dazu
  // Die Modelle kommen zuerst (große Gebäude brauchen Platz); feste Plätze des Grundbaus sind vorher belegt
  // after: der Grundbau steht fest (Spawn), die Modelle füllen danach nur freie Plätze
  const mw = ctx.modelWorld;
  if (mw && !mw.after) {
    for (const [x, z, d] of mw.baseSpots || []) reserve(x, z, d);
    mw.build(ctx, kit);
  }
  if (!mw || mw.keepBase) {
    (BUILDERS[world.id] || BUILDERS.normal)(ctx);
    EXTRAS[world.id]?.(ctx);
  }
  if (mw?.after) mw.build(ctx, kit);
  planet1After(ctx, kit); // Planet 1: Kulisse, Bodendetails, Leben, Klänge
  planet2After(ctx, kit);
  planet3After(ctx, kit);
  planet4After(ctx, kit);
  galaxy2After(ctx, kit); // Juwelnebel: Funkeln und Klänge

  // Teleport-Plattform am Rand: Ankunftsort und Rückweg zum Hub.
  // Daneben bleibt ein freier Platz für den Größenvergleich mit einer Roblox-Figur.
  let figureSpot = shared.figureSpot ?? null;
  if (!world.hub) {
    // im dichten Wald gibt es keinen freien Platz mehr: dann wird am Rand eine Lichtung geschlagen
    const p = spot(0.9, R - 2.4, R - 1.1) ?? [Math.cos(0.7) * (R - 1.6), Math.sin(0.7) * (R - 1.6)];
    if (p) {
      for (const [obj, x, z] of placed)
        if (Math.hypot(x - p[0], z - p[1]) < 1.3) {
          root.remove(obj);
          obj.traverse((o) => o.geometry?.dispose());
        }
      const pad = teleportPad(world.accent || '#ffd76a', anims);
      put(pad, p[0], p[1], { rot: false });
      pad.lookAt(0, pad.position.y, 0);
      const a0 = Math.atan2(p[1], p[0]), r0 = Math.hypot(p[0], p[1]);
      for (const da of [0.13, -0.13, 0.2, -0.2, 0.28, -0.28, 0.36, -0.36, 0.45, -0.45]) {
        const r = Math.min(r0, R - 0.9), x = Math.cos(a0 + da) * r, z = Math.sin(a0 + da) * r;
        // auch nach außen (Richtung Kamera beim Vergleich) muss frei sein
        const ox = Math.cos(a0 + da), oz = Math.sin(a0 + da);
        if (free(x, z, 0.5) && free(x + ox * 0.7, z + oz * 0.7, 0.35)) {
          reserve(x, z, 0.5);
          figureSpot = new THREE.Vector3(x, height(x, z), z);
          break;
        }
      }
      // Lichtung: Bäume und Deko direkt um die Figur weglassen, damit man sie sieht
      if (!figureSpot) {
        const r = Math.min(r0, R - 0.9);
        figureSpot = new THREE.Vector3(Math.cos(a0 + 0.2) * r, 0, Math.sin(a0 + 0.2) * r);
        figureSpot.y = height(figureSpot.x, figureSpot.z);
        reserve(figureSpot.x, figureSpot.z, 0.5);
      }
      for (const [obj, x, z] of placed)
        if (obj !== pad && Math.hypot(x - figureSpot.x, z - figureSpot.z) < 1.6) {
          root.remove(obj);
          obj.traverse((o) => o.geometry?.dispose());
        }
    }
  }

  // ── Münzen: in jeder Welt liegen ein paar herum ──
  const coinGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.07, 28);
  const coinMat = new THREE.MeshStandardMaterial({ color: '#ffcf4a', metalness: 0.7, roughness: 0.28, emissive: '#b8860b', emissiveIntensity: 0.55 });
  const glowMat = new THREE.SpriteMaterial({ map: dotTex(), color: world.accent || '#ffd76a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < (world.hub ? 0 : Math.round(5 * AREA)); i++) {
    // zuerst die Lichtungen an den Wegen (dort sucht man), dann irgendwo auf der Insel
    const p = shared.coinSpots?.[i] ?? spot(0.5, 0.5, R - 0.7);
    if (!p) continue;
    const g = new THREE.Group();
    const spin = new THREE.Group();
    const c = new THREE.Mesh(coinGeo, coinMat);
    c.rotation.x = Math.PI / 2;
    c.castShadow = true;
    c.userData.rbx = { name: 'CoinSpawn' };
    spin.add(c);
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(1.3);
    g.add(glow, spin);
    const y0 = height(p[0], p[1]) + 0.55, ph = rand() * 6;
    g.position.set(p[0], y0, p[1]);
    root.add(g);
    anims.push((t) => {
      spin.rotation.y = t * 2 + ph;
      g.position.y = y0 + Math.sin(t * 2 + ph) * 0.08;
    });
  }

  // ── Partikel ──
  const fxs = [];
  if (pScale > 0 && FX[world.fx]) {
    const cfg = { area: R + 1, ...FX[world.fx] };
    cfg.count = Math.max(8, Math.round(cfg.count * pScale * AREA));
    const p = particles(cfg, rand);
    scene.add(p.object);
    fxs.push(p);
  }
  // Sternenhimmel für Weltraumwelten
  if (space) {
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rand() * 2 - 1, a = rand() * Math.PI * 2, r = 80 * K;
      const s = Math.sqrt(1 - u * u);
      pos.set([Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.9, map: dotTex(), color: '#ffffff', transparent: true, depthWrite: false, fog: false }));
    scene.add(stars);
    anims.push((t) => (stars.rotation.y = t * 0.004));
  }

  return {
    scene,
    target: new THREE.Vector3(0, 0.6, 0),
    height,
    radius: R,
    world,
    root,
    lights: { hemi, sun },
    figureSpot,
    areas: shared.areas || [], // Bereiche zum Anfliegen (Spawn)
    emitters: shared.emitters || [], // zusätzliche Partikel (Leben, Himmelseffekte), Webseiten-Einheiten
    fallAngle: shared.fallAngle, // Winkel des ersten Wasser-/Lavafalls, wenn ein Fluss dorthin führt
    paint: shared.paint || [], // bemalter Boden (Pfade, Plätze): in Roblox färbt terrainSurface die Dreiecke
    sounds: shared.sounds || [], // Plätze für Klänge mit Vorschlag (SoundId setzt man in Roblox)
    update(t, dt) {
      for (const a of anims) a(t, dt);
      for (const f of fxs) f.update(t, Math.min(dt, 0.05));
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        for (const m of mats) {
          for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
          m.dispose();
        }
      });
      scene.background?.dispose?.();
    },
  };
}

// ── Bausteine ───────────────────────────────────────────────────────────────

const group = (...children) => {
  const g = new THREE.Group();
  g.add(...children);
  return g;
};
const at = (mesh, x, y, z) => {
  mesh.position.set(x, y, z);
  return mesh;
};

function trunk(h, c = '#6b4a2e', r = 0.12) {
  return at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 6), M(c)), 0, h / 2, 0);
}
function pine(h, c, rand) {
  const g = group(trunk(h * 0.3));
  for (let i = 0; i < 3; i++) {
    const r = (0.75 - i * 0.18) * h * 0.45;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.42, 7), M(c));
    cone.position.y = h * (0.35 + i * 0.2);
    cone.rotation.y = rand() * 3;
    g.add(cone);
  }
  return g;
}
function roundTree(h, c, rand) {
  const g = group(trunk(h * 0.5));
  const n = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < n; i++) {
    const s = h * (0.32 - i * 0.05);
    const tone = i % 2 ? '#' + new THREE.Color(c).offsetHSL(0, 0.02, 0.05).getHexString() : c;
    const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(s, 0), rand, s * 0.25), M(tone));
    b.userData.rbx = { facets: true, facetThick: 0.06, name: 'Krone' }; // kantige Krone statt Kugel
    b.position.set((rand() - 0.5) * h * 0.25, h * (0.6 + i * 0.18), (rand() - 0.5) * h * 0.25);
    g.add(b);
  }
  return g;
}
// Busch: zwei bis drei kantige Blattballen in zwei Tönen (in Roblox Fläche für Fläche aus Keilen, keine Kugel)
function bush(s, c, rand) {
  const dark = '#' + new THREE.Color(c).offsetHSL(0.01, 0, -0.07).getHexString();
  const g = new THREE.Group();
  const n = rand() < 0.5 ? 1 : 2;
  for (let i = 0; i < n; i++) {
    const r = s * (i ? 0.62 + rand() * 0.2 : 1);
    const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(r, 0), rand, r * 0.3), M(i % 2 ? dark : c));
    m.userData.rbx = { facets: true, facetThick: 0.05, name: 'Busch' };
    const a = rand() * Math.PI * 2, d = i ? s * 0.7 : 0;
    m.position.set(Math.cos(a) * d, r * 0.62, Math.sin(a) * d);
    m.scale.y = 0.8;
    g.add(m);
  }
  return g;
}
function rockMesh(s, c, rand, mat) {
  const m = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(s, 0), rand, s * 0.45), mat || M(c));
  // größere Felsen in Roblox mit echten Bruchkanten (Keile), kleine bleiben runde Kiesel
  if (s >= 0.45) m.userData.rbx = { facets: true };
  m.scale.y = 0.7;
  m.position.y = s * 0.35;
  return group(m);
}
function mushroom(h, cap, rand, glow) {
  const stem = at(new THREE.Mesh(new THREE.CylinderGeometry(h * 0.09, h * 0.13, h, 8), M('#f2e6d0')), 0, h / 2, 0);
  const r = h * 0.42;
  const top = at(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), glow ? E(cap, 0.8) : M(cap)), 0, h * 0.95, 0);
  top.scale.y = 0.75;
  const g = group(stem, top);
  for (let i = 0; i < 5; i++) {
    const a = rand() * Math.PI * 2, e = 0.3 + rand() * 0.8;
    const d = at(new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 6, 4), M('#ffffff')), Math.cos(a) * Math.sin(e) * r, h * 0.95 + Math.cos(e) * r * 0.75, Math.sin(a) * Math.sin(e) * r);
    g.add(d);
  }
  return g;
}
// Blume: Stiel mit Blatt, fünf spitze Blütenblätter (leicht nach oben gewölbt) um eine Mitte
// (in Roblox je Blatt zwei Keile)
function flower(c, h = 0.35) {
  const stem = at(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, h, 4), M('#3f8a46')), 0, h / 2, 0);
  const pts = [], k = h / 0.35;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, w = 0.62;
    pts.push(Math.cos(a - w) * 0.03 * k, h + 0.01 * k, Math.sin(a - w) * 0.03 * k, Math.cos(a) * 0.13 * k, h + 0.08 * k, Math.sin(a) * 0.13 * k, Math.cos(a + w) * 0.03 * k, h + 0.01 * k, Math.sin(a + w) * 0.03 * k);
  }
  // Blatt am Stiel
  pts.push(0, h * 0.3, 0, 0.11 * k, h * 0.45, 0.03 * k, 0.04 * k, h * 0.52, 0);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.addGroup(0, 15, 0);
  geo.addGroup(15, 3, 1);
  geo.computeVertexNormals();
  const petals = new THREE.Mesh(geo, [M(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.12 }), M('#4f9a3f', { side: THREE.DoubleSide })]);
  petals.userData.rbx = { facets: true, facetsAll: true, facetThick: 0.012, name: 'Blume' };
  const mid = at(new THREE.Mesh(new THREE.SphereGeometry(0.04 * k, 6, 4), M('#ffd23f')), 0, h + 0.03 * k, 0);
  return group(stem, petals, mid);
}
// Farn: sieben bis neun Wedel, die vom Fuß aus bogenförmig nach außen hängen (je Wedel zwei Dreiecke)
function fern(s, c, rand) {
  const pts = [], n = 7 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.4, len = s * (0.8 + rand() * 0.4), w = s * 0.13;
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa * w, pz = ca * w;
    const mid = [ca * len * 0.5, s * (0.55 + rand() * 0.2), sa * len * 0.5], tip = [ca * len, s * 0.2, sa * len];
    pts.push(0, 0.02, 0, mid[0] + px, mid[1], mid[2] + pz, mid[0] - px, mid[1], mid[2] - pz);
    pts.push(mid[0] + px, mid[1], mid[2] + pz, ...tip, mid[0] - px, mid[1], mid[2] - pz);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, M(c, { side: THREE.DoubleSide }));
  m.userData.rbx = { facets: true, facetsAll: true, facetThick: 0.02, name: 'Farn' };
  return group(m);
}
// Moospolster: flacher, kantiger Hügel in zwei Grüntönen
function mossMound(s, c, rand) {
  const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(s, 0), rand, s * 0.25), M(c));
  m.userData.rbx = { facets: true, facetThick: 0.05, name: 'Moos' };
  m.scale.y = 0.38;
  m.position.y = s * 0.1;
  return group(m);
}
// umgestürzter Stamm mit Moos obendrauf und einer Bruchstelle
function fallenLog(len, r, c, rand, moss = '#5fae3a') {
  const g = new THREE.Group();
  const log = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, len, 8), M(c));
  log.rotation.z = Math.PI / 2;
  log.position.y = r * 0.8;
  g.add(log);
  const cut = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.04, 8), M('#c8a070'));
  cut.rotation.z = Math.PI / 2;
  cut.position.set(len / 2 + 0.01, r * 0.8, 0);
  g.add(cut);
  for (let i = 0; i < 2; i++) {
    const mm = mossMound(r * (0.9 + rand() * 0.4), moss, rand);
    mm.position.set((rand() - 0.5) * len * 0.6, r * 1.45, 0);
    g.add(mm);
  }
  return g;
}
// Felsbogen aus kantigen Blöcken entlang eines Halbkreises (in Roblox Flächen aus Keilen statt einer glatten
// Röhre), an den Füßen dicker, oben schmaler, in mehreren Steintönen. span: Radius, w: Blockgröße
function rockArch(span, w, tones, rand) {
  const g = new THREE.Group();
  const n = Math.max(8, Math.round(span * 3.5));
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (i / n), foot = Math.abs(Math.cos(a));
    const r = w * (1 + foot * 0.55 + rand() * 0.25);
    const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(r, 0), rand, r * 0.35), M(tones[i % tones.length]));
    b.userData.rbx = { facets: true, facetThick: Math.min(0.18, r * 0.2), name: 'Felsbogen' };
    b.position.set(Math.cos(a) * span, Math.sin(a) * span - w * 0.15, (rand() - 0.5) * w * 0.35);
    b.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    b.castShadow = true;
    g.add(b);
  }
  return g;
}
// geschichteter Tafelfelsen (Hoodoo, Butte): Scheiben in Bänderfarben, nach oben schmaler, mit Deckplatte
function butte(h, w, bands, rand) {
  const g = new THREE.Group();
  const n = 4 + Math.floor(rand() * 3);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const th = (h / n) * (0.8 + rand() * 0.4), k = 1 - (i / n) * 0.35;
    const seg = new THREE.Mesh(jitter(new THREE.CylinderGeometry(w * k * 0.92, w * k, th, 8), rand, w * 0.08), M(bands[i % bands.length]));
    seg.position.y = y + th / 2;
    seg.rotation.y = rand() * 3;
    g.add(seg);
    y += th;
  }
  const cap = new THREE.Mesh(jitter(new THREE.CylinderGeometry(w * 0.78, w * 0.7, h * 0.08, 8), rand, w * 0.06), M(bands[0]));
  cap.position.y = y + h * 0.04;
  g.add(cap);
  return g;
}
// Blumengruppe: mehrere Blumen einer Farbe dicht beieinander (so wachsen sie auf Wiesen)
function flowerPatch(colors, rand, n = 4 + Math.floor(rand() * 4)) {
  const c = colors[Math.floor(rand() * colors.length)];
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const f = flower(c, 0.26 + rand() * 0.14);
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 0.42;
    f.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    f.rotation.y = rand() * 6;
    g.add(f);
  }
  return g;
}
function crystal(h, c, rand, intensity = 1.2) {
  const g = new THREE.Group();
  const mat = E(c, intensity * 0.45, { transparent: true, opacity: 0.92, roughness: 0.2 });
  const n = 3 + Math.floor(rand() * 2);
  for (let i = 0; i < n; i++) {
    const s = h * (i === 0 ? 1 : 0.45 + rand() * 0.35);
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mat);
    m.userData.rbx = { facets: true }; // in Roblox Fläche für Fläche aus Keilen: echte Kristallkanten
    m.scale.set(0.7, s * 1.6, 0.7);
    m.position.set(i ? (rand() - 0.5) * 0.5 : 0, s * 0.35, i ? (rand() - 0.5) * 0.5 : 0);
    m.rotation.set(i ? (rand() - 0.5) * 0.8 : 0, rand() * 3, i ? (rand() - 0.5) * 0.8 : 0);
    g.add(m);
  }
  return g;
}

let windowsTexCache;
function windowsTex() {
  return (windowsTexCache ||= canvasTex(64, 128, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 128; y += 16)
      for (let x = 6; x < 64; x += 16) {
        g.fillStyle = Math.random() < 0.55 ? '#ffd98a' : '#1a1a24';
        g.fillRect(x, y, 9, 10);
      }
  }));
}
function building(w, h, d, c) {
  const tex = windowsTex().clone();
  tex.needsUpdate = true;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1, Math.round(w * 1.2)), Math.max(1, Math.round(h * 0.6)));
  const body = at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, emissive: '#ffd98a', emissiveMap: tex, emissiveIntensity: 0.9, roughness: 0.7 })), 0, h / 2, 0);
  const roof = at(new THREE.Mesh(new THREE.BoxGeometry(w * 0.4, 0.3, d * 0.4), M('#4a4652')), 0, h + 0.15, 0);
  return group(body, roof);
}
function lamp() {
  const pole = at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.4, 6), M('#2a2830')), 0, 0.7, 0);
  const light = at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), E('#ffe2a0', 2.5)), 0, 1.45, 0);
  return group(pole, light);
}
function car(c) {
  const body = at(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.42), M(c, { roughness: 0.4 })), 0, 0.2, 0);
  const cab = at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.38), M('#cfe8ff', { roughness: 0.2 })), -0.05, 0.42, 0);
  const g = group(body, cab);
  for (const [x, z] of [[0.25, 0.21], [-0.25, 0.21], [0.25, -0.21], [-0.25, -0.21]]) {
    const w = at(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 10), M('#1a1a1a')), x, 0.09, z);
    w.rotation.x = Math.PI / 2;
    g.add(w);
  }
  return g;
}
function stripeTex(a, b, n = 6, vertical = false) {
  return canvasTex(64, 64, (g) => {
    g.fillStyle = a;
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = b;
    for (let i = 0; i < n; i++) {
      g.beginPath();
      if (vertical) g.rect((i * 64) / n, 0, 32 / n, 64);
      else {
        // schräge Streifen
        const y = (i * 64) / n;
        g.moveTo(0, y);
        g.lineTo(64, y + 20);
        g.lineTo(64, y + 20 + 32 / n);
        g.lineTo(0, y + 32 / n);
      }
      g.fill();
    }
  }, { repeat: [1, 1] });
}
function lollipop(c, rand) {
  const stick = at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), M('#ffffff')), 0, 0.8, 0);
  const tex = canvasTex(128, 128, (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = c;
    g.lineWidth = 12;
    g.beginPath();
    for (let a = 0; a < 26; a += 0.1) {
      const r = a * 2.3;
      g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    g.stroke();
  });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.16, 28), [M(c), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 })]);
  disc.rotation.x = Math.PI / 2;
  disc.position.y = 2;
  disc.userData.rbx = { color: c };
  const g = group(stick, disc);
  // in Roblox gibt es die Spiral-Textur nicht: dort zeigen Ringe in Weiß und Farbe die Spirale
  // (auf der Webseite unsichtbar, die Textur malt sie schon)
  const ringW = M('#ffffff'), ringC = M(c);
  ringW.visible = ringC.visible = false;
  [[0.47, ringW], [0.34, ringC], [0.21, ringW], [0.1, ringC]].forEach(([r, m], i) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.17 + i * 0.006, 20), m);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 2;
    g.add(ring);
  });
  g.rotation.z = (rand() - 0.5) * 0.2;
  return g;
}
// Gummibär: durchscheinend, Kopf mit Ohren und Schnauze, Arme und Beine
function gummyBear(h, c) {
  const m = M(c, { transparent: true, opacity: 0.78, roughness: 0.15, emissive: c, emissiveIntensity: 0.12 });
  const g = new THREE.Group();
  const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const b = at(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m), x, y, z);
    b.scale.set(sx, sy, sz);
    g.add(b);
  };
  ball(0.32, 0, 0.42, 0, 1, 1.25, 0.9); // Bauch
  ball(0.26, 0, 0.92, 0); // Kopf
  ball(0.09, -0.18, 1.12, 0); // Ohren
  ball(0.09, 0.18, 1.12, 0);
  ball(0.1, 0, 0.88, 0.22, 1.2, 0.9, 1); // Schnauze
  ball(0.11, -0.3, 0.6, 0.06, 1, 1.5, 1); // Arme
  ball(0.11, 0.3, 0.6, 0.06, 1, 1.5, 1);
  ball(0.13, -0.16, 0.1, 0.08, 1, 1, 1.4); // Füße
  ball(0.13, 0.16, 0.1, 0.08, 1, 1, 1.4);
  g.scale.setScalar(h);
  return g;
}
function candyCane() {
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.8, 0)));
  path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 1.8, 0), new THREE.Vector3(0, 2.5, 0), new THREE.Vector3(0.45, 2.5, 0)));
  path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.45, 2.5, 0), new THREE.Vector3(0.8, 2.5, 0), new THREE.Vector3(0.8, 2.1, 0)));
  const tex = stripeTex('#ffffff', '#ff3a5a', 5, true);
  tex.repeat.set(2.5, 1);
  tex.rotation = 0.5;
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 40, 0.13, 10), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }));
  tube.userData.rbx = { color: '#ff5a70' };
  return group(tube);
}
function donut(icing) {
  const base = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.22, 10, 22), M('#d89a5a'));
  base.rotation.x = Math.PI / 2;
  base.position.y = 0.2;
  const top = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 10, 22, Math.PI * 2), M(icing, { roughness: 0.4 }));
  top.rotation.x = Math.PI / 2;
  top.position.y = 0.27;
  top.scale.z = 0.7;
  return group(base, top);
}
function gumdrop(c) {
  const m = at(new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(c, { roughness: 0.25, emissive: c, emissiveIntensity: 0.15 })), 0, 0, 0);
  m.scale.y = 1.3;
  return group(m);
}
// Krater (Werkstatt-Wunsch „Krater schöner“): unregelmäßiger Wall (außen flach, innen steil), dunklerer Boden,
// bei großen ein Zentralberg, hellere Auswurf-Strahlen sternförmig nach außen und Brocken auf dem Wall.
// In Roblox Flächen aus Keilen
function crater(r, c, rand) {
  const col = new THREE.Color(c), tone = (l) => '#' + col.clone().offsetHSL(0, 0, l).getHexString();
  const wall = M(c), inner = M(tone(-0.07));
  const out = new THREE.Mesh(jitter(new THREE.CylinderGeometry(r * 0.95, r * 1.5, r * 0.2, 16, 1, true), rand, r * 0.08), wall);
  out.position.y = r * 0.1;
  const ins = new THREE.Mesh(jitter(new THREE.CylinderGeometry(r * 0.95, r * 0.55, r * 0.22, 16, 1, true), rand, r * 0.06), inner);
  ins.position.y = r * 0.09;
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.03, 16), M(tone(-0.12)));
  floor.position.y = 0.01;
  const g = group(out, ins, floor);
  if (r > 1.4) {
    const peak = new THREE.Mesh(jitter(new THREE.ConeGeometry(r * 0.2, r * 0.22, 7), rand, r * 0.05), M(tone(-0.04)));
    peak.position.y = r * 0.1;
    peak.userData.rbx = { facets: true };
    g.add(peak);
  }
  const rays = 6 + Math.floor(rand() * 3), rayM = M(tone(0.1));
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + rand() * 0.4, len = r * (0.8 + rand() * 1.0);
    const ray = new THREE.Mesh(new THREE.BoxGeometry(len, 0.02, r * (0.1 + rand() * 0.08)), rayM);
    const d = r * 1.45 + len / 2;
    ray.position.set(Math.cos(a) * d, 0.012, Math.sin(a) * d);
    ray.rotation.y = -a;
    g.add(ray);
  }
  for (let i = 0; i < 4; i++) {
    const a = rand() * Math.PI * 2, s = r * (0.08 + rand() * 0.06);
    const rock = rockMesh(s, tone(-0.02 + rand() * 0.06), rand);
    rock.position.set(Math.cos(a) * r * 1.15, r * 0.12, Math.sin(a) * r * 1.15);
    g.add(rock);
  }
  return g;
}
// Mondfelsen (Werkstatt-Wunsch „Felsen schöner“): kantiger, halb eingesunkener Brocken mit kleinen Einschlagkratern,
// hellem Staub obendrauf und einem Staubring am Fuß
function moonRock(s, rand, c = ['#8a8d96', '#9a9da6', '#7f828b'][Math.floor(rand() * 3)], { dust = '#c4c6ce', apron = '#a9abb3', pit = '#5a5d66' } = {}) {
  const body = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(s, 1), rand, s * 0.32), M(c));
  body.scale.set(1, 0.62, 1);
  body.position.y = s * 0.22;
  if (s >= 0.4) body.userData.rbx = { facets: true };
  const cap = new THREE.Mesh(new THREE.SphereGeometry(s * 0.72, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), M(dust));
  cap.scale.y = 0.35;
  cap.position.y = s * 0.5;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(s * 1.35, s * 1.45, 0.02, 12), M(apron));
  ring.position.y = 0.01;
  const g = group(ring, body, cap);
  const pits = s >= 0.3 ? 2 + Math.floor(rand() * 2) : 0;
  for (let i = 0; i < pits; i++) {
    const a = rand() * Math.PI * 2, e = 0.6 + rand() * 0.5;
    const pm = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.13, s * 0.09, 0.03, 8), M(pit));
    pm.position.set(Math.cos(a) * Math.sin(e) * s * 0.92, s * 0.22 + Math.cos(e) * s * 0.6, Math.sin(a) * Math.sin(e) * s * 0.92);
    pm.lookAt(pm.position.x * 2, pm.position.y * 2 - s * 0.22, pm.position.z * 2);
    pm.rotateX(Math.PI / 2);
    g.add(pm);
  }
  return g;
}
// geschichteter Fels (Werkstatt-Wunsch „Deko verbessern“, Mars und Saturn): drei bis vier gegeneinander verschobene
// Gesteinsschichten in wechselnden Tönen, oben die hellste, dazu ein paar Bruchstücke am Fuß
function strataRock(s, colors, rand) {
  const g = new THREE.Group();
  const n = 3 + Math.floor(rand() * 2);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const w = s * (1 - i * 0.16) * (0.9 + rand() * 0.2), h = s * (0.28 + rand() * 0.14);
    const m = new THREE.Mesh(jitter(new THREE.CylinderGeometry(w * 0.92, w, h, 7), rand, s * 0.12), M(colors[i % colors.length]));
    m.position.set((rand() - 0.5) * s * 0.18, y + h / 2, (rand() - 0.5) * s * 0.18);
    m.rotation.y = rand() * Math.PI;
    if (s >= 0.4) m.userData.rbx = { facets: true };
    g.add(m);
    y += h * 0.92;
  }
  for (let k = 0; k < 3; k++) {
    const a = rand() * Math.PI * 2, f = rockMesh(s * (0.14 + rand() * 0.12), colors[k % colors.length], rand);
    f.position.set(Math.cos(a) * s * 1.15, 0, Math.sin(a) * s * 1.15);
    g.add(f);
  }
  return g;
}
// Glutbrocken (Sonne): dunkler Fels mit glühenden Rissen und Glut am Fuß
function emberRock(s, rand) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(s, 1), rand, s * 0.3), M(['#2a0e06', '#3a1408', '#1e0a04'][Math.floor(rand() * 3)]));
  body.scale.y = 0.7;
  body.position.y = s * 0.45;
  if (s >= 0.4) body.userData.rbx = { facets: true };
  g.add(body);
  const glowM = E('#ff8a1a', 1.6);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + rand() * 0.6;
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.04, s * 0.9, 0.04), glowM);
    crack.position.set(Math.cos(a) * s * 0.9, s * 0.45, Math.sin(a) * s * 0.9);
    crack.rotation.set((rand() - 0.5) * 0.6, 0, (rand() - 0.5) * 0.6);
    g.add(crack);
  }
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(s * 1.3, s * 1.4, 0.02, 14), E('#ff5a0a', 0.7));
  pool.position.y = 0.01;
  g.add(pool);
  return g;
}
function flag(c) {
  const pole = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), M('#dddddd', { metalness: 0.6 })), 0, 0.9, 0);
  const cloth = at(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5, 6, 2), M(c, { side: THREE.DoubleSide, flatShading: false })), 0.42, 1.5, 0);
  return group(pole, cloth);
}
function planetBackdrop(scene, { color, bands, ring, size = 9, pos = [-22, 10, -34], glow, emissive }) {
  const tex = canvasTex(256, 128, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 256, 128);
    if (bands)
      bands.forEach((b, i) => {
        g.fillStyle = b;
        g.fillRect(0, 10 + i * 22 + Math.sin(i) * 6, 256, 8 + (i % 3) * 5);
      });
  });
  const mat = emissive ? new THREE.MeshBasicMaterial({ map: tex, fog: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 1, fog: false });
  const p = new THREE.Mesh(new THREE.SphereGeometry(size, 40, 24), mat);
  p.userData.rbx = { color, name: 'Himmelskoerper', sky: true, celestial: true, neon: !!emissive };
  p.position.set(pos[0] * K, pos[1] * K, pos[2] * K);
  p.scale.setScalar(K);
  p.rotation.z = 0.3;
  scene.add(p);
  if (ring) {
    const rt = canvasTex(256, 256, (g) => {
      for (let r = 128; r > 70; r -= 4) {
        g.strokeStyle = `rgba(${ring}, ${0.25 + ((r * 7) % 10) / 20})`;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(128, 128, r, 0, Math.PI * 2);
        g.stroke();
      }
    });
    const rm = new THREE.Mesh(new THREE.RingGeometry(size * 1.3, size * 2.1, 64), new THREE.MeshBasicMaterial({ map: rt, transparent: true, side: THREE.DoubleSide, fog: false, depthWrite: false }));
    rm.userData.rbx = { color: `rgb(${ring})`, transparency: 0.4, sky: true, celestial: true };
    rm.position.copy(p.position);
    rm.scale.setScalar(K);
    rm.rotation.set(1.2, 0.2, 0.3);
    scene.add(rm);
  }
  if (glow) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex(), color: glow, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.scale.setScalar(size * 4.5 * K);
    s.position.copy(p.position);
    scene.add(s);
  }
  return p;
}
function rover() {
  const body = at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.6), M('#e8e8e8', { roughness: 0.5 })), 0, 0.42, 0);
  const panel = at(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.75), M('#1a2a5a', { roughness: 0.2, metalness: 0.4 })), 0, 0.6, 0);
  const mast = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), M('#cccccc')), 0.32, 0.85, 0.15);
  const cam = at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.12), M('#444444')), 0.32, 1.1, 0.15);
  const g = group(body, panel, mast, cam);
  for (const x of [-0.35, 0, 0.35])
    for (const z of [-0.35, 0.35]) {
      const w = at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 10), M('#2a2a2a')), x, 0.13, z);
      w.rotation.x = Math.PI / 2;
      g.add(w);
    }
  return g;
}
function dome(r, glass, base) {
  const d = at(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: glass, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false })), 0, 0, 0);
  const ring = at(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.06, 0.18, 24), M(base)), 0, 0.09, 0);
  return group(d, ring);
}
function alienPlant(stalk, bulb, rand) {
  const h = 1 + rand() * 1.4;
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3((rand() - 0.5) * 0.8, h * 0.6, (rand() - 0.5) * 0.8), new THREE.Vector3((rand() - 0.5) * 0.6, h, (rand() - 0.5) * 0.6));
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.06, 6), M(stalk));
  const end = curve.getPoint(1);
  const head = at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + rand() * 0.12, 1), E(bulb, 2)), end.x, end.y, end.z);
  const g = group(stem, head);
  for (let i = 0; i < 2; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 4), M(stalk));
    leaf.scale.set(1, 0.15, 0.45);
    leaf.position.set((i ? 1 : -1) * 0.2, 0.15, 0);
    leaf.rotation.z = (i ? -1 : 1) * 0.5;
    g.add(leaf);
  }
  return g;
}
function coral(c, rand) {
  const g = new THREE.Group();
  const mat = M(c, { emissive: c, emissiveIntensity: 0.12 });
  const branch = (len, r, depth, parent) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 6), mat);
    m.position.y = len / 2;
    const pivot = new THREE.Group();
    pivot.add(m);
    parent.add(pivot);
    if (depth > 0) {
      const tip = new THREE.Group();
      tip.position.y = len;
      pivot.add(tip);
      const n = 2 + Math.floor(rand() * 2);
      for (let i = 0; i < n; i++) {
        const sub = new THREE.Group();
        sub.rotation.set((rand() - 0.5) * 1.3, rand() * 6, (rand() - 0.5) * 1.3);
        tip.add(sub);
        branch(len * 0.7, r * 0.7, depth - 1, sub);
      }
    } else {
      const ball = at(new THREE.Mesh(new THREE.SphereGeometry(r * 1.4, 6, 5), mat), 0, len, 0);
      pivot.add(ball);
    }
    return pivot;
  };
  branch(0.5 + rand() * 0.3, 0.09, 2, g);
  return g;
}
function brainCoral(c, rand) {
  const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(0.45, 1), rand, 0.12), M(c));
  m.scale.y = 0.7;
  m.position.y = 0.25;
  return group(m);
}
function seaweed(c, rand, anims) {
  const g = new THREE.Group();
  const segs = 6 + Math.floor(rand() * 4), mat = M(c, { side: THREE.DoubleSide });
  let parent = g;
  const joints = [];
  for (let i = 0; i < segs; i++) {
    const j = new THREE.Group();
    j.position.y = i ? 0.32 : 0;
    const leaf = at(new THREE.Mesh(new THREE.BoxGeometry(0.16 - i * 0.008, 0.34, 0.04), mat), 0, 0.17, 0);
    j.add(leaf);
    parent.add(j);
    parent = j;
    joints.push(j);
  }
  const ph = rand() * 6;
  anims.push((t) => joints.forEach((j, i) => (j.rotation.z = Math.sin(t * 1.4 + ph + i * 0.5) * 0.12)));
  return g;
}
function fishSchool(root, anims, rand, colors, n = 7) {
  for (let i = 0; i < n; i++) {
    const c = colors[i % colors.length];
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), M(c, { emissive: c, emissiveIntensity: 0.2 }));
    body.scale.set(1.6, 0.9, 0.6);
    const tail = at(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), M(c)), -0.3, 0, 0);
    tail.rotation.z = Math.PI / 2;
    const f = group(body, tail);
    root.add(f);
    const r = (3 + rand() * 4) * K, y = 1 + rand() * 3, sp = (0.25 + rand() * 0.25) * (rand() < 0.5 ? 1 : -1), ph = rand() * 6;
    anims.push((t) => {
      const a = t * sp + ph;
      f.position.set(Math.cos(a) * r, y + Math.sin(t * 1.5 + ph) * 0.2, Math.sin(a) * r);
      f.rotation.y = -a - (sp > 0 ? Math.PI / 2 : -Math.PI / 2);
      tail.rotation.y = Math.sin(t * 10 + ph) * 0.5;
    });
  }
}
function lightRays(scene, anims, color, rand) {
  // weich auslaufender Strahl statt harter Platte
  const map = canvasTex(64, 256, (g, w, h) => {
    const x = g.createLinearGradient(0, 0, w, 0);
    x.addColorStop(0, '#fff0');
    x.addColorStop(0.5, '#ffff');
    x.addColorStop(1, '#fff0');
    g.fillStyle = x;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const y = g.createLinearGradient(0, 0, 0, h);
    y.addColorStop(0, '#ffff');
    y.addColorStop(1, '#fff0');
    g.fillStyle = y;
    g.fillRect(0, 0, w, h);
  });
  const mat = new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let i = 0; i < Math.round(6 * K); i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 22), mat);
    m.position.set((rand() - 0.5) * 2 * R, 8, (rand() - 0.5) * 2 * R);
    m.rotation.set(0, rand() * 3, 0.25);
    scene.add(m);
    const ph = rand() * 6, x0 = m.position.x;
    anims.push((t) => (m.position.x = x0 + Math.sin(t * 0.3 + ph) * 0.8));
  }
}
function scallop(c, r) {
  const g = new THREE.Group();
  const mat = M(c, { side: THREE.DoubleSide, roughness: 0.5 });
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat);
  bottom.scale.y = 0.35;
  bottom.position.y = r * 0.35;
  const top = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  top.scale.y = 0.35;
  const hinge = new THREE.Group();
  hinge.position.set(-r, r * 0.35, 0);
  top.position.set(r, 0, 0);
  hinge.add(top);
  hinge.rotation.z = 0.75;
  const pearl = at(new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff8f0', roughness: 0.15, metalness: 0.3, emissive: '#ffe8f0', emissiveIntensity: 0.35 })), 0, r * 0.5, 0);
  g.add(bottom, hinge, pearl);
  return g;
}
function conch(c, rand) {
  const geo = new THREE.ConeGeometry(0.35, 1.1, 10, 8);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = (y + 0.55) * 4, x = p.getX(i), z = p.getZ(i);
    p.setX(i, x * Math.cos(a) - z * Math.sin(a));
    p.setZ(i, x * Math.sin(a) + z * Math.cos(a));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, M(c, { roughness: 0.45 }));
  m.rotation.z = 1.2;
  m.position.y = 0.3;
  m.rotation.y = rand() * 6;
  return group(m);
}
function starfish(c) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.14 : 0.38;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }), M(c));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.04;
  return group(m);
}
// griechische Säule: gestufter Fuß, Schaft mit Kanneluren (schmale Rillen ringsum), Kapitell mit Wulst und
// Deckplatte. broken: oben abgebrochen (schräge Bruchkante, kein Kapitell)
function column(h, c, broken) {
  const g = new THREE.Group();
  const mat = M(c), shade = M('#' + new THREE.Color(c).offsetHSL(0, 0, -0.1).getHexString());
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 0.74), mat), 0, 0.06, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.1, 12), mat), 0, 0.17, 0));
  const sh = broken ? h * 0.92 : h;
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, sh, 12), mat), 0, sh / 2 + 0.22, 0));
  // Kanneluren: dunkle, schmale Leisten knapp vor dem Schaft
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const f = at(new THREE.Mesh(new THREE.BoxGeometry(0.035, sh * 0.94, 0.03), shade), Math.cos(a) * 0.253, sh / 2 + 0.22, Math.sin(a) * 0.253);
    f.rotation.y = -a;
    g.add(f);
  }
  if (broken) {
    const cut = at(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.12, 8), shade), 0, sh + 0.24, 0);
    cut.rotation.z = 0.35;
    g.add(cut);
  } else {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.25, 0.14, 12), mat), 0, h + 0.29, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.72), mat), 0, h + 0.43, 0));
  }
  return g;
}


// ── Weitere Bausteine (Details) ─────────────────────────────────────────────

function teleportPad(color, anims) {
  const base = at(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.18, 24), M('#4a4458', { roughness: 0.6 })), 0, 0.09, 0);
  const plate = at(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 24), E(color, 0.9)), 0, 0.2, 0);
  plate.userData.rbx = { name: 'TeleportPad' };
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 6, 24), E(color, 1.4));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.6;
  const g = group(base, plate, ring);
  // zwei Pfosten mit Leuchtkugeln
  for (const x of [-0.7, 0.7]) {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1, 6), M('#4a4458')), x, 0.6, 0));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), E(color, 1.6)), x, 1.15, 0));
  }
  anims.push((t) => {
    ring.position.y = 0.35 + ((t * 0.5) % 1) * 0.9;
    ring.material.opacity = 1;
    ring.scale.setScalar(1 - ((t * 0.5) % 1) * 0.3);
  });
  return g;
}
function fence(len, c = '#8a6a44') {
  const g = new THREE.Group();
  const n = Math.max(2, Math.round(len / 0.6) + 1);
  for (let i = 0; i < n; i++) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), M(c)), -len / 2 + (i / (n - 1)) * len, 0.25, 0));
  for (const y of [0.2, 0.4]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.04), M(c)), 0, y, 0));
  return g;
}
function bridge(len, w = 0.9) {
  const g = new THREE.Group();
  const n = Math.round(len / 0.22);
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + (i + 0.5) * (len / n);
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(len / n - 0.03, 0.06, w), M(i % 2 ? '#a07a50' : '#8a6a44')), x, 0.12 + Math.sin((i / (n - 1)) * Math.PI) * 0.12, 0));
  }
  for (const z of [-w / 2, w / 2]) {
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.05), M('#6b4a2e')), 0, 0.45, z));
    for (const x of [-len / 2, 0, len / 2]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.4, 0.07), M('#6b4a2e')), x, 0.28, z));
  }
  return g;
}
function cottage(wall, roof) {
  const body = at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1), M(wall)), 0, 0.45, 0);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 3), M(roof));
  top.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  top.scale.set(1, 1, 0.85);
  top.position.y = 1.15;
  const door = at(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.05), M('#6b4a2e')), 0, 0.25, 0.51);
  const win = at(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 0.05), E('#ffd98a', 0.6)), 0.35, 0.55, 0.51);
  const chimney = at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.18), M('#8a5a4a')), -0.35, 1.35, -0.2);
  return group(body, top, door, win, chimney);
}
function signpost() {
  const pole = at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1, 6), M('#6b4a2e')), 0, 0.5, 0);
  const board = at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.05), M('#a07a50')), 0.15, 0.85, 0);
  const coin = at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 14), M('#ffcf4a', { metalness: 0.6 })), 0.15, 0.85, 0.035);
  coin.rotation.x = Math.PI / 2;
  return group(pole, board, coin);
}
function stump(r = 0.25) {
  const s = at(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, 0.3, 9), M('#6b4a2e')), 0, 0.15, 0);
  const top = at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.02, 9), M('#c8a070')), 0, 0.31, 0);
  return group(s, top);
}
function log(len = 1.4, r = 0.17) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), M('#6b4a2e'));
  m.rotation.z = Math.PI / 2;
  m.position.y = r;
  const moss = at(new THREE.Mesh(new THREE.SphereGeometry(r * 0.9, 6, 4), M('#4f9a3f')), len * 0.2, r * 1.8, 0);
  moss.scale.set(1.6, 0.4, 1);
  return group(m, moss);
}
function fountain(anims) {
  const bowl = at(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.3, 20), M('#c9c4d6')), 0, 0.15, 0);
  const water = at(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.04, 20), M('#4ab0e8', { roughness: 0.1, emissive: '#2a7ab8', emissiveIntensity: 0.3 })), 0, 0.29, 0);
  const pillar = at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.8, 10), M('#c9c4d6')), 0, 0.6, 0);
  const top = at(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.2, 0.12, 14), M('#c9c4d6')), 0, 1.02, 0);
  const coin = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20), M('#ffcf4a', { metalness: 0.7, roughness: 0.3, emissive: '#b8860b', emissiveIntensity: 0.4 })), 0, 1.32, 0);
  coin.rotation.x = Math.PI / 2;
  anims.push((t) => (coin.rotation.z = t * 1.5));
  return group(bowl, water, pillar, top, coin);
}
function bench() {
  const seat = at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.3), M('#a07a50')), 0, 0.3, 0);
  const back = at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.05), M('#a07a50')), 0, 0.5, -0.14);
  const g = group(seat, back);
  for (const x of [-0.38, 0.38]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.28), M('#2a2830')), x, 0.15, 0));
  return g;
}
// Kegel aus n Dreiecken (ohne Boden), Fuß bei y = 0: in Roblox Fläche für Fläche aus Keilen statt gestufter
// Zylinder. tw: Drehung, wob: Unruhe im Fußring
function coneFacets(r, h, n, mat, rand = null, { wob = 0, tw = 0, name = null } = {}) {
  const pts = [];
  const ring = Array.from({ length: n }, (_, i) => {
    const a = tw + (i / n) * Math.PI * 2, rr = r * (1 + (rand ? (rand() - 0.5) * wob : 0));
    return [Math.cos(a) * rr, 0, Math.sin(a) * rr];
  });
  for (let i = 0; i < n; i++) pts.push(...ring[i], 0, h, 0, ...ring[(i + 1) % n]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.userData.rbx = { facets: true, facetThick: Math.min(0.08, r * 0.3), ...(name ? { name } : {}) };
  return m;
}
function iceSpike(h, rand) {
  const m = coneFacets(0.22, h, 6, E('#bfe8ff', 0.25, { transparent: true, opacity: 0.85, roughness: 0.1 }), rand, { wob: 0.3, tw: rand() * 3, name: 'Eisspitze' });
  m.rotation.set((rand() - 0.5) * 0.3, 0, (rand() - 0.5) * 0.3);
  return group(m);
}
// verschneite Tanne: dunkelgrüne Kegel-Etagen, auf jeder liegt oben eine Schneehaube
function snowPine(h, c, rand) {
  const g = group(trunk(h * 0.22, '#5a3e28', h * 0.05));
  const green = M(c), snow = M('#f4f9ff');
  for (let i = 0; i < 3; i++) {
    const r = (0.78 - i * 0.2) * h * 0.36, th = h * 0.4, y = h * (0.18 + i * 0.22), tw = rand() * 3;
    const tier = coneFacets(r, th, 7, green, rand, { wob: 0.25, tw, name: 'Tanne' });
    tier.position.y = y;
    const cap = coneFacets(r * 0.62, th * 0.62, 7, snow, rand, { wob: 0.2, tw, name: 'Schnee' });
    cap.position.y = y + th * 0.4;
    cap.scale.setScalar(1.04);
    g.add(tier, cap);
  }
  return g;
}
// Schneewehe: flacher, langgezogener Hügel
function snowDrift(s, rand) {
  const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(s, 0), rand, s * 0.2), M('#f6faff'));
  m.userData.rbx = { facets: true, facetThick: 0.05, name: 'Schneewehe' };
  m.scale.set(1.6, 0.32, 0.9);
  m.rotation.y = rand() * 3;
  m.position.y = s * 0.05;
  return group(m);
}
function sled() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.45), M('#c8403a')), 0, 0.2, 0));
  for (const z of [-0.2, 0.2]) {
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.04), M('#cfd8e8', { metalness: 0.6 })), 0.05, 0.04, z));
    for (const x of [-0.3, 0.3]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), M('#cfd8e8')), x, 0.12, z));
  }
  return g;
}
function rails(len, anims) {
  const g = new THREE.Group();
  for (const z of [-0.22, 0.22]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.05), M('#8a8d96', { metalness: 0.7, roughness: 0.4 })), 0, 0.07, z));
  for (let i = 0; i < Math.round(len / 0.35); i++) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.65), M('#5e4430')), -len / 2 + 0.18 + i * 0.35, 0.02, 0));
  const cart = new THREE.Group();
  cart.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.5), M('#6a6470', { metalness: 0.5, roughness: 0.5 })), 0, 0.32, 0));
  cart.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.4), E('#b07bff', 1)), 0, 0.5, 0)); // Kristallladung
  for (const x of [-0.2, 0.2])
    for (const z of [-0.22, 0.22]) {
      const w = at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10), M('#2a2830')), x, 0.12, z);
      w.rotation.x = Math.PI / 2;
      cart.add(w);
    }
  g.add(cart);
  anims.push((t) => (cart.position.x = Math.sin(t * 0.4) * (len / 2 - 0.4)));
  return g;
}
function cupcake(c) {
  const base = at(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.3, 10), M('#d89a5a')), 0, 0.15, 0);
  const cream = at(new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 8), M(c, { roughness: 0.4 })), 0, 0.38, 0);
  cream.scale.y = 0.75;
  const cherry = at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M('#e0233a', { roughness: 0.2 })), 0, 0.66, 0);
  return group(base, cream, cherry);
}
function iceCream(c) {
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 10), M('#e0a860'));
  cone.rotation.x = Math.PI;
  cone.position.y = 0.35;
  const ball = at(new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), M(c, { roughness: 0.4 })), 0, 0.82, 0);
  return group(cone, ball);
}
function dish() {
  const pole = at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.8, 8), M('#cfcfd8', { metalness: 0.5 })), 0, 0.4, 0);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 6, 0, Math.PI * 2, 0, Math.PI / 3), M('#e8e8ee', { side: THREE.DoubleSide, metalness: 0.3 }));
  bowl.rotation.x = Math.PI * 0.75;
  bowl.position.y = 1;
  const tip = at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), E('#ff4058', 1.5)), 0, 1.15, 0.25);
  return group(pole, bowl, tip);
}
function geyser(anims, rand) {
  const cone = at(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.45, 0.4, 10), M('#2a4fa0')), 0, 0.2, 0);
  const jet = at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 1.6, 8), E('#9fd8ff', 0.8, { transparent: true, opacity: 0.55 })), 0, 1.2, 0);
  const ph = rand() * 6;
  anims.push((t) => {
    const s = Math.max(0.05, Math.sin(t * 1.2 + ph));
    jet.scale.y = s;
    jet.position.y = 0.4 + 0.8 * s;
  });
  return group(cone, jet);
}
function solarPanel() {
  const pole = at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), M('#cccccc')), 0, 0.25, 0);
  const panel = at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.55), M('#1a2a5a', { metalness: 0.5, roughness: 0.2 })), 0, 0.55, 0);
  panel.rotation.x = -0.5;
  return group(pole, panel);
}
function pod(c) {
  const m = at(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), E(c, 0.6, { transparent: true, opacity: 0.85 })), 0, 0.35, 0);
  m.scale.y = 1.35;
  const cup = at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.2, 10), M('#3a1a60')), 0, 0.1, 0);
  return group(m, cup);
}
function chest(anims) {
  const body = at(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.5), M('#8a5a2e')), 0, 0.22, 0);
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.45, -0.25);
  const lid = at(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.5), M('#8a5a2e')), 0, 0.06, 0.25);
  lidPivot.add(lid);
  lidPivot.rotation.x = -0.9;
  const gold = at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.4), E('#ffcf4a', 0.6, { metalness: 0.7 })), 0, 0.44, 0);
  const g = group(body, lidPivot, gold);
  for (const x of [-0.3, 0.3]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.47, 0.52), M('#c8a040', { metalness: 0.7 })), x, 0.23, 0));
  anims.push((t) => (lidPivot.rotation.x = -0.8 - Math.sin(t * 0.8) * 0.15));
  return g;
}
function sandcastle() {
  const c = '#e8c890';
  const g = group(at(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.1), M(c)), 0, 0.22, 0));
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.75, 8), M(c)), x, 0.37, z));
    const roof = at(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 8), M('#d8a870')), x, 0.9, z);
    g.add(roof);
  }
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.6, 10), M(c)), 0, 0.75, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.4, 0.02), M('#6b4a2e')), 0, 1.25, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.02), M('#ff5f8a')), 0.13, 1.37, 0));
  return g;
}
function statue(c) {
  const ped = at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.6), M('#d8e4ea')), 0, 0.2, 0);
  const body = at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.8, 10), M(c)), 0, 0.8, 0);
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), M(c)), 0, 1.33, 0);
  const staff = at(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), M('#ffd76a', { metalness: 0.8, roughness: 0.3 })), 0.28, 0.95, 0);
  const g = group(ped, body, head, staff);
  for (const dx of [-0.08, 0, 0.08]) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.18, 5), M('#ffd76a', { metalness: 0.8 })), 0.28 + dx, 1.78, 0));
  return g;
}
function obsidian(h, rand) {
  return crystal(h, '#4a2a6a', rand, 0.3);
}
function steam(anims, rand) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#ffd0b0', transparent: true, opacity: 0.25, depthWrite: false });
  const puffs = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat);
    g.add(p);
    puffs.push(p);
  }
  const ph = rand() * 6;
  anims.push((t) =>
    puffs.forEach((p, i) => {
      const k = (t * 0.4 + i / puffs.length + ph) % 1;
      p.position.set(Math.sin(k * 6 + i) * 0.1, 0.2 + k * 2.2, 0);
      p.scale.setScalar(0.6 + k * 1.6);
    }),
  );
  g.userData.rbx = { skip: true };
  return g;
}


// ── Tiefsee (Planet 3) ──────────────────────────────────────────────────────

function causticsTex() {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff';
    g.lineCap = 'round';
    // Netz aus geschwungenen Lichtlinien, nahtlos kachelbar
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w, y = rnd() * h, r = 14 + rnd() * 26;
      g.lineWidth = 1.5 + rnd() * 2.5;
      g.globalAlpha = 0.35 + rnd() * 0.5;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        g.beginPath();
        g.ellipse(x + dx, y + dy, r, r * (0.6 + rnd() * 0.5), rnd() * 3, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }, { repeat: [10, 10] });
  return t;
}

function jellyfish(c, rand, anims, R0) {
  const g = new THREE.Group();
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), E(c, 0.6, { transparent: true, opacity: 0.6, side: THREE.DoubleSide, roughness: 0.2 }));
  bell.scale.y = 0.8;
  g.add(bell);
  const tents = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const t = at(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.008, 0.7, 4), E(c, 0.4, { transparent: true, opacity: 0.55 })), Math.cos(a) * 0.18, -0.35, Math.sin(a) * 0.18);
    g.add(t);
    tents.push(t);
  }
  const r = (3 + rand() * (R0 - 4)), a0 = rand() * 6, y0 = 2.2 + rand() * 3, sp = 0.04 + rand() * 0.05, ph = rand() * 6;
  anims.push((t) => {
    const p = Math.sin(t * 2.2 + ph);
    bell.scale.set(1 + p * 0.12, 0.8 - p * 0.12, 1 + p * 0.12);
    g.position.set(Math.cos(a0 + t * sp) * r, y0 + Math.sin(t * 0.6 + ph) * 0.5, Math.sin(a0 + t * sp) * r);
    tents.forEach((m, i) => (m.rotation.x = Math.sin(t * 2.2 + ph + i) * 0.25));
  });
  return g;
}

function turtle(rand, anims, R0) {
  const g = new THREE.Group();
  const shell = at(new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 8), M('#4f8a4a', { roughness: 0.6 })), 0, 0, 0);
  shell.scale.set(1, 0.42, 1.25);
  const belly = at(new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 6), M('#e8d8a0')), 0, -0.08, 0);
  belly.scale.set(1, 0.25, 1.2);
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), M('#8ab86a')), 0, 0.02, 0.78);
  g.add(shell, belly, head);
  for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M('#141018')), sx * 0.09, 0.08, 0.9));
  const fl = [];
  for (const [x, z, s] of [[0.55, 0.35, 1], [-0.55, 0.35, 1], [0.45, -0.5, 0.7], [-0.45, -0.5, 0.7]]) {
    const f = new THREE.Group();
    f.position.set(x, -0.04, z);
    const m = at(new THREE.Mesh(new THREE.BoxGeometry(0.55 * s, 0.05, 0.22 * s), M('#8ab86a')), Math.sign(x) * 0.25 * s, 0, 0);
    f.add(m);
    g.add(f);
    fl.push([f, Math.sign(x)]);
  }
  const r = 5 + rand() * (R0 - 6), y = 2.5 + rand() * 2, sp = (0.05 + rand() * 0.04) * (rand() < 0.5 ? 1 : -1), ph = rand() * 6;
  anims.push((t) => {
    const a = t * sp + ph;
    g.position.set(Math.cos(a) * r, y + Math.sin(t * 0.5 + ph) * 0.3, Math.sin(a) * r);
    g.rotation.y = -a + (sp > 0 ? Math.PI : 0);
    fl.forEach(([f, sx], i) => (f.rotation.z = sx * Math.sin(t * 2 + i * 0.5) * 0.45));
  });
  return g;
}

function manta(rand, anims, R0) {
  const g = new THREE.Group();
  const body = at(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), M('#2a4a6a', { roughness: 0.5 })), 0, 0, 0);
  body.scale.set(1.5, 0.12, 0.9);
  const bellyM = at(new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 6), M('#e8f0f4')), 0, -0.04, 0);
  bellyM.scale.set(1.3, 0.08, 0.8);
  const tail = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.01, 1.4, 5), M('#2a4a6a')), 0, 0, -1.4);
  tail.rotation.x = Math.PI / 2;
  g.add(body, bellyM, tail);
  const r = R0 * 0.55, y = 5.5, sp = 0.06, ph = rand() * 6;
  anims.push((t) => {
    const a = t * sp + ph;
    g.position.set(Math.cos(a) * r, y + Math.sin(t * 0.4) * 0.4, Math.sin(a) * r);
    g.rotation.y = -a;
    body.scale.y = 0.12 + Math.sin(t * 1.6) * 0.03;
    g.rotation.z = Math.sin(t * 1.6) * 0.12;
  });
  return g;
}

function anemone(c, rand, anims) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.25, 10), M(darkenHex(c, 0.35))), 0, 0.12, 0));
  const ts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, r = 0.08 + (i % 2) * 0.08;
    const p = new THREE.Group();
    p.position.set(Math.cos(a) * r, 0.24, Math.sin(a) * r);
    p.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.45, 5), E(c, 0.35)), 0, 0.22, 0));
    p.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), E(c, 0.9)), 0, 0.46, 0));
    g.add(p);
    ts.push([p, a]);
  }
  const ph = rand() * 6;
  anims.push((t) => ts.forEach(([p, a], i) => {
    p.rotation.x = Math.cos(a) * 0.3 + Math.sin(t * 1.6 + ph + i * 0.4) * 0.15;
    p.rotation.z = -Math.sin(a) * 0.3;
  }));
  return g;
}
const darkenHex = (c, k) => '#' + new THREE.Color(c).multiplyScalar(1 - k).getHexString();

function clownfish(anims, rand, center) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M('#ff7a1a', { emissive: '#ff5a00', emissiveIntensity: 0.2 }));
  body.scale.set(1.6, 1, 0.6);
  g.add(body);
  for (const x of [-0.06, 0.08]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.13), M('#ffffff')), x, 0, 0));
  const ph = rand() * 6;
  anims.push((t) => {
    const a = t * 0.9 + ph;
    g.position.set(center[0] + Math.cos(a) * 0.45, center[1] + 0.7 + Math.sin(t * 2 + ph) * 0.08, center[2] + Math.sin(a) * 0.45);
    g.rotation.y = -a - Math.PI / 2;
  });
  return g;
}

function urchin(rand) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), M('#3a1a4a')), 0, 0.15, 0));
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2, e = 0.3 + rand() * 1.2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.32, 4), M('#5a2a6a'));
    const d = new THREE.Vector3(Math.cos(a) * Math.sin(e), Math.cos(e), Math.sin(a) * Math.sin(e));
    sp.position.copy(d.clone().multiplyScalar(0.3)).add(new THREE.Vector3(0, 0.15, 0));
    sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    g.add(sp);
  }
  return g;
}

function kelp(c, rand, anims) {
  const g = new THREE.Group();
  const n = 10 + Math.floor(rand() * 6), mat = M(c, { side: THREE.DoubleSide });
  let parent = g;
  const js = [];
  for (let i = 0; i < n; i++) {
    const j = new THREE.Group();
    j.position.y = i ? 0.42 : 0;
    j.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.06), mat), 0, 0.21, 0));
    if (i % 2) j.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), mat), 0.12, 0.25, 0)).children.at(-1).scale.set(1, 0.25, 0.5);
    parent.add(j);
    parent = j;
    js.push(j);
  }
  const ph = rand() * 6;
  anims.push((t) => js.forEach((j, i) => (j.rotation.z = Math.sin(t * 0.9 + ph + i * 0.35) * 0.07)));
  return g;
}

function shipwreck(anims) {
  const g = new THREE.Group();
  const wood = M('#6b4a2e'), dark = M('#4a3220'), sail = M('#d8ccb0', { side: THREE.DoubleSide });
  const hull = at(new THREE.Mesh(new THREE.BoxGeometry(5, 1.4, 1.8), wood), 0, 0.5, 0);
  g.add(hull);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 1.9), dark), 0, 1.2, 0));
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.6, 4), wood);
  bow.rotation.set(0, Math.PI / 4, -Math.PI / 2);
  bow.scale.set(1, 1, 0.8);
  bow.position.set(3.2, 0.55, 0);
  g.add(bow);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.6), dark), -1.9, 1.6, 0)); // Achterdeck
  for (let i = 0; i < 4; i++) {
    const ph = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12), M('#c8a040', { metalness: 0.7 }));
    ph.position.set(-1.2 + i * 0.9, 0.6, 0.91);
    g.add(ph);
  }
  const mast = at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), dark), 0.3, 2.9, 0);
  mast.rotation.z = 0.25;
  g.add(mast);
  const yard = at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), dark), -0.3, 4.2, 0);
  yard.rotation.set(0, 0, Math.PI / 2 + 0.25);
  g.add(yard);
  const s = at(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4, 4, 3), sail), -0.05, 3.4, 0.05);
  s.rotation.z = 0.25;
  g.add(s);
  anims.push((t) => (s.rotation.y = Math.sin(t * 0.8) * 0.15));
  // Flagge mit Totenkopf-Münze
  const flag = at(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), M('#1a1a22', { side: THREE.DoubleSide })), 0.95, 4.7, 0);
  flag.rotation.z = 0.25;
  g.add(flag);
  g.rotation.set(0.12, 0, -0.18); // liegt schief im Sand
  return g;
}

function coralArch(cols) {
  const g = new THREE.Group();
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.45, 8, 18, Math.PI), M(cols[0], { emissive: cols[0], emissiveIntensity: 0.12 }));
  g.add(arch);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI;
    const b = at(new THREE.Mesh(new THREE.SphereGeometry(0.32 + (i % 3) * 0.1, 8, 6), M(cols[(i % (cols.length - 1)) + 1])), Math.cos(a) * 2.4, Math.sin(a) * 2.4 + 0.3, (i % 2 ? 0.35 : -0.35));
    g.add(b);
  }
  return g;
}

function crab(rand, anims) {
  const g = new THREE.Group();
  const shell = at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6), M('#e0402e')), 0, 0.16, 0);
  shell.scale.set(1.4, 0.55, 1);
  g.add(shell);
  for (const sx of [-1, 1]) {
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), M('#141018')), sx * 0.08, 0.3, 0.12));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), M('#ff5a3a')), sx * 0.32, 0.2, 0.18));
    for (let i = 0; i < 3; i++) {
      const l = at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.03), M('#c8302a')), sx * 0.28, 0.1, -0.08 + i * 0.08);
      l.rotation.z = sx * 0.6;
      g.add(l);
    }
  }
  const ph = rand() * 6;
  const base = new THREE.Group();
  base.add(g);
  anims.push((t) => (g.position.x = Math.sin(t * 0.7 + ph) * 0.6));
  return base;
}

function seahorse(c, rand, anims) {
  const g = new THREE.Group();
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.12, 0.35, 0), new THREE.Vector3(0, 0.7, 0), new THREE.Vector3(-0.08, 0.95, 0)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 10, 0.08, 6), M(c, { emissive: c, emissiveIntensity: 0.15 })));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), M(c)), -0.06, 1.0, 0);
  const snout = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.18, 6), M(c)), 0.05, 0.98, 0);
  snout.rotation.z = Math.PI / 2;
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.03, 5, 10, Math.PI * 1.5), M(c));
  tail.position.set(-0.05, -0.04, 0);
  g.add(head, snout, tail);
  const ph = rand() * 6, base = new THREE.Group();
  base.add(g);
  g.position.y = 0.6;
  anims.push((t) => (g.position.y = 0.6 + Math.sin(t * 1.2 + ph) * 0.15));
  return base;
}

function pearlFountain(anims) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.35, 20), M('#f2d8c8')), 0, 0.17, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.05, 20), M('#7ae0ff', { roughness: 0.1, emissive: '#3ab0d8', emissiveIntensity: 0.4 })), 0, 0.33, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.1, 10), M('#f2d8c8')), 0, 0.85, 0));
  const pearl = at(new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), new THREE.MeshStandardMaterial({ color: '#fff8f0', roughness: 0.12, metalness: 0.3, emissive: '#ffe0f0', emissiveIntensity: 0.55 })), 0, 1.7, 0);
  g.add(pearl);
  anims.push((t) => (pearl.position.y = 1.7 + Math.sin(t * 1.4) * 0.12));
  return g;
}

function atlantisPalace(anims) {
  const g = new THREE.Group();
  const marble = M('#e8eef2'), marble2 = M('#d8e4ea'), gold = M('#e8c060', { metalness: 0.7, roughness: 0.3 });
  // Stufen
  for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(3.6 - i * 0.45, 3.7 - i * 0.45, 0.25, 32), i % 2 ? marble2 : marble), 0, 0.12 + i * 0.25, 0));
  // Säulenring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.add(at(column(2.2, '#f2f6f8'), Math.cos(a) * 2.5, 0.75, Math.sin(a) * 2.5));
  }
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.16, 6, 36), marble2), 0, 3.25, 0)).children.at(-1).rotation.x = Math.PI / 2;
  // Hauptkuppel
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 1.6, 24), marble), 0, 1.55, 0));
  const dm = new THREE.Mesh(new THREE.SphereGeometry(1.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#9ff3f0', { transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#2ab8c8', emissiveIntensity: 0.35 }));
  dm.position.y = 2.35;
  g.add(dm);
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.1, 6, 32), gold), 0, 2.35, 0)).children.at(-1).rotation.x = Math.PI / 2;
  // Kristall in der Kuppel
  const cr = at(new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), E('#7affee', 1.2, { transparent: true, opacity: 0.9 })), 0, 3.0, 0);
  cr.scale.set(0.7, 1.4, 0.7);
  g.add(cr);
  // Türme mit Leuchtspitzen
  const tops = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(a) * 3.3, z = Math.sin(a) * 3.3;
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 4.2, 12), marble), x, 2.1 + 0.6, z));
    g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 12), M('#3ab0c8')), x, 5.4, z));
    const t = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), E('#ffd76a', 1.4)), x, 6.15, z);
    g.add(t);
    tops.push(t);
  }
  // Dreizack über der Kuppel
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), gold), 0, 5.0, 0));
  for (const dx of [-0.3, 0, 0.3]) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 6), gold), dx, 6.3, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.08), gold), 0, 6.05, 0));
  anims.push((t) => {
    cr.rotation.y = t * 0.6;
    cr.material.emissiveIntensity = 1 + Math.sin(t * 2) * 0.4;
    tops.forEach((m, i) => (m.material.emissiveIntensity = 1.1 + Math.sin(t * 2 + i) * 0.5));
  });
  return g;
}

function archway() {
  const g = new THREE.Group();
  g.add(at(column(1.8, '#e8eef2'), -0.9, 0, 0), at(column(1.8, '#e8eef2'), 0.9, 0, 0));
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.16, 6, 14, Math.PI), M('#dfe7ec'));
  arc.position.y = 2.06;
  g.add(arc);
  return g;
}

function runeCircle(anims, r = 2.2) {
  const g = new THREE.Group();
  const mat = E('#7affee', 0.9);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const b = at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.08 + (i % 3) * 0.06), mat), Math.cos(a) * r, 0.04, Math.sin(a) * r);
    b.rotation.y = -a;
    g.add(b);
  }
  anims.push((t) => {
    g.rotation.y = t * 0.15;
    mat.emissiveIntensity = 0.7 + Math.sin(t * 1.8) * 0.4;
  });
  return g;
}

// Gemeinsames Leben für alle Tiefsee-Welten
function underwaterLife({ scatter, rand, root, anims }, cols) {
  // feste Anzahlen (vorher mit der Inselfläche etwa siebenfach: rund 50 Anemonen, Seetang und Seeigel)
  scatter(6, (i) => anemone(cols[i % cols.length], rand, anims), 0.45, 2, R - 2.6);
  scatter(5, () => kelp(rand() < 0.5 ? '#2f7a4a' : '#3f9a5a', rand, anims), 0.35, 2, R - 2.6);
  scatter(4, () => urchin(rand), 0.35, 2, R - 2.6);
  const n = Math.round(4 * K);
  for (let i = 0; i < n; i++) root.add(jellyfish(['#ff9ad5', '#b07bff', '#7ae0ff'][i % 3], rand, anims, R));
  for (let i = 0; i < 2; i++) root.add(turtle(rand, anims, R));
  root.add(manta(rand, anims, R));
}

// Große Wahrzeichen, vor allem anderen gesetzt
const LANDMARKS = {
  korallenriff({ put, spot, anims }) {
    const w = spot(3.4, 4, 8);
    if (w) {
      put(shipwreck(anims), w[0], w[1]);
      // am Wrack (Werkstatt-Wunsch): offene Schatztruhe mit Goldglanz, Laterne, Anker im Sand
      const t = new THREE.Group();
      t.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.4), M('#6b4a2e')), 0, 0.18, 0));
      t.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.42), M('#ffcf4a', { metalness: 0.7 })), 0, 0.38, 0));
      for (let k = 0; k < 6; k++) t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), E('#ffcf4a', 0.8)), -0.2 + k * 0.08, 0.42 + (k % 2) * 0.03, 0));
      t.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), E('#ffd98a', 1.4)), 0.6, 0.2, 0.3));
      const anchor = at(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 12, Math.PI), M('#4a4f58', { metalness: 0.5 })), -0.8, 0.3, 0.2);
      anchor.rotation.z = Math.PI;
      t.add(anchor, at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), M('#4a4f58', { metalness: 0.5 })), -0.8, 0.5, 0.2));
      put(t, w[0] + 2.4, w[1] + 0.6);
      // mehr Details am Wrack: Kanonen im Sand, ein zweiter, gebrochener Mast mit zerrissenem Segel, Seepocken
      const extra = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const cn = at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 10), M('#3a3f46', { metalness: 0.5 })), -1.2 + k * 0.5, 0.15, -1.5);
        cn.rotation.z = Math.PI / 2 + (k - 1) * 0.2;
        extra.add(cn);
      }
      const mast = at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8), M('#5a4030')), 1.6, 1.0, -1.0);
      mast.rotation.z = 0.5;
      extra.add(mast);
      const sail = at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 1.1), M('#d8ccb0', { transparent: true, opacity: 0.85 })), 1.95, 1.4, -1.0);
      sail.rotation.z = 0.5;
      extra.add(sail);
      for (let k = 0; k < 10; k++) extra.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), M('#d8d0c0')), -1 + (k % 5) * 0.4, 0.3 + Math.floor(k / 5) * 0.25, 1.2));
      put(extra, w[0], w[1], { rot: false });
    }
    const c = spot(2.8, 5, 11);
    if (c) {
      const arch = coralArch(['#ff7a8a', '#ffb05a', '#b07bff', '#ffe25f']);
      // leuchtende Anemonen und Röhrenschwämme am Bogen
      for (let k = 0; k < 8; k++) arch.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), E(['#5affd8', '#ff7ae0', '#ffe25f'][k % 3], 1.5)), Math.cos(k * 0.8) * 1.6, 0.2 + (k % 3) * 0.3, Math.sin(k * 0.8) * 0.4));
      for (let k = 0; k < 4; k++) arch.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.6 + k * 0.15, 8, 1, true), M(['#ff9a5a', '#b07bff'][k % 2], { side: THREE.DoubleSide })), -1.4 + k * 0.25, 0.3, 0.5));
      put(arch, c[0], c[1]);
    }
  },
  muschelland({ put, spot, anims, rand, root, height }) {
    const h = spot(2.4, 4, 9);
    if (h) {
      // Muschelhaus (Werkstatt-Wunsch „alles deutlich verbessern“): Tür mit Rundbogen, leuchtende Rundfenster,
      // Perlen-Schornstein, Vorgarten mit Perlenzaun und Seesternen
      const house = conch('#ffc8a0', rand);
      house.scale.setScalar(4);
      house.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.04), M('#8a5a3a')), 0.25, 0.12, 0.25));
      house.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 4, 12, Math.PI), M('#ffe8f0')), 0.25, 0.21, 0.25));
      for (const [x, y, z] of [[0.05, 0.3, 0.3], [0.38, 0.38, 0.12], [0.2, 0.55, 0.18]]) house.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), E('#ffd6ec', 1.2)), x, y, z)).children.at(-1).rotation.x = Math.PI / 2;
      house.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M('#fff6fa', { roughness: 0.2 })), 0.1, 0.8, 0));
      put(house, h[0], h[1]);
      // mehr Details (Werkstatt-Wunsch „Gebäude deutlich verbessern“): Trittsteine aus Perlmutt, Korallen in
      // Muschelkübeln, zwei Muschellaternen und ein Briefkasten aus einer Schnecke
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.2, x = h[0] + Math.cos(a) * 1.75, z = h[1] + Math.sin(a) * 1.75;
        const st = at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 10), M('#f6eef6', { roughness: 0.25, metalness: 0.2 })), x, height(x, z) + 0.03, z);
        root.add(st);
        if (k % 2 === 0) {
          const pot = scallop(['#ffd8b0', '#e8d0ff'][(k / 2) % 2], 0.4);
          pot.position.set(x * 0.15 + h[0] * 0.85 + Math.cos(a) * 0.55, height(x, z), z * 0.15 + h[1] * 0.85 + Math.sin(a) * 0.55);
          const c = coral(['#ff7a8a', '#b07bff', '#ffb05a', '#5fd3ff'][k / 2], rand);
          c.scale.setScalar(0.5);
          c.position.copy(pot.position);
          c.position.y += 0.1;
          root.add(pot, c);
        }
        if (k === 1 || k === 5) {
          root.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.0, 6), M('#e8d8c8')), x * 1.2 - h[0] * 0.2, height(x, z) + 0.5, z * 1.2 - h[1] * 0.2));
          root.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), E('#fff2fa', 1.5)), x * 1.2 - h[0] * 0.2, height(x, z) + 1.08, z * 1.2 - h[1] * 0.2));
        }
      }
      const mx = h[0] + 1.3, mz = h[1] - 1.3, mail = conch('#ffd8b0', rand);
      mail.scale.setScalar(0.6);
      mail.position.set(mx, height(mx, mz) + 0.7, mz);
      root.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6), M('#8a5a3a')), mx, height(mx, mz) + 0.35, mz), mail);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, x = h[0] + Math.cos(a) * 2.2, z = h[1] + Math.sin(a) * 2.2;
        if (k % 4 === 0) continue;
        root.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#fff6fa', { roughness: 0.2, metalness: 0.2 })), x, height(x, z) + 0.12, z));
      }
    }
    const f = spot(1.6, 5, 11);
    if (f) {
      put(pearlFountain(anims), f[0], f[1]);
      // Perlenlaternen im Kreis um den Brunnen und ein Tor aus zwei Muscheln (Werkstatt-Wunsch)
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2, x = f[0] + Math.cos(a) * 2.0, z = f[1] + Math.sin(a) * 2.0;
        root.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 6), M('#e8d8c8')), x, height(x, z) + 0.55, z));
        root.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), E('#fff2fa', 1.5)), x, height(x, z) + 1.2, z));
      }
    }
  },
  atlantis({ put, spot, anims, reserve }) {
    // Palast mit Kristallkuppel, Säulenring und vier Türmen
    const pal = spot(4.4, 6, 9);
    if (!pal) return;
    put(atlantisPalace(anims), pal[0], pal[1], { rot: false });
    put(runeCircle(anims, 4.6), pal[0], pal[1], { rot: false, sink: -0.02, lay: true });
    // Palastplatz (Werkstatt-Wunsch „detaillierter und schöner“): Leuchtlaternen aus Muscheln auf Säulen im Kreis,
    // vier Wächterstatuen mit Dreizack, Banner aus Seetang an goldenen Stangen
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.15, x = pal[0] + Math.cos(a) * 5.1, z = pal[1] + Math.sin(a) * 5.1;
      const lamp = new THREE.Group();
      lamp.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.6, 8), M('#e8eef2')), 0, 0.8, 0));
      lamp.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffcf4a', { metalness: 0.6 })), 0, 1.6, 0));
      lamp.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), E('#5affd8', 1.6)), 0, 1.72, 0));
      put(lamp, x, z, { rot: false });
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.78, x = pal[0] + Math.cos(a) * 4.0, z = pal[1] + Math.sin(a) * 4.0;
      const st = new THREE.Group();
      st.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), M('#e8eef2')), 0, 0.25, 0));
      st.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.0, 10), M('#dfe7ec')), 0, 1.0, 0));
      st.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), M('#dfe7ec')), 0, 1.65, 0));
      st.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 6), M('#ffcf4a', { metalness: 0.7 })), 0.3, 1.3, 0));
      for (const dx of [-0.1, 0, 0.1]) st.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 5), M('#ffcf4a', { metalness: 0.7 })), 0.3 + dx, 2.35, 0));
      put(st, x, z, { rot: false });
      st.lookAt(pal[0], st.position.y, pal[1]);
    }
    // mehr Details (Werkstatt-Wunsch „Gebäude deutlich verbessern“): Seetang-Banner an goldenen Stangen zwischen
    // den Laternen, Perlmutt-Fliesen im Muster auf dem Palastplatz
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.5, x = pal[0] + Math.cos(a) * 5.6, z = pal[1] + Math.sin(a) * 5.6;
      const ban = new THREE.Group();
      ban.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 8), M('#ffcf4a', { metalness: 0.7, roughness: 0.3 })), 0, 1.3, 0));
      ban.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), E('#5affd8', 1.4)), 0, 2.65, 0));
      ban.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.03), M('#2f8a6a', { emissive: '#1a6a5a', emissiveIntensity: 0.3 })), 0.27, 1.85, 0));
      ban.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.035), M('#ffcf4a', { metalness: 0.6 })), 0.27, 2.42, 0));
      put(ban, x, z, { rot: false });
      ban.lookAt(pal[0], ban.position.y, pal[1]);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, x = pal[0] + Math.cos(a) * 4.5, z = pal[1] + Math.sin(a) * 4.5;
      const tile = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.3), i % 2 ? M('#e8f8ff', { roughness: 0.2, metalness: 0.2 }) : E('#5affd8', 0.35));
      put(group(tile), x, z, { rot: false, sink: -0.01 }).rotation.y = -a;
    }
    // Säulenallee Richtung Inselmitte
    const dir = new THREE.Vector2(-pal[0], -pal[1]).normalize();
    for (let i = 1; i <= 4; i++)
      for (const side of [-1, 1]) {
        const x = pal[0] + dir.x * (4.5 + i * 1.1) - dir.y * side * 1.1, z = pal[1] + dir.y * (4.5 + i * 1.1) + dir.x * side * 1.1;
        reserve(x, z, 0.4);
        put(column(1.6, '#f2f6f8'), x, z, { rot: false });
      }
  },
};

// Zusätzliche Details je Welt (nach dem Grundbau)
const EXTRAS = {
  normal({ put, scatter, rand, rr, shared, spot, reserve, height }) {
    // Brücke über den Bach
    if (shared.stream) {
      const t = 0.45, p = shared.stream.getPoint(t), d = shared.stream.getTangent(t);
      const b = bridge(1.5);
      reserve(p.x, p.z, 0.9);
      put(b, p.x, p.z, { rot: false, sink: 0 });
      b.rotation.y = Math.atan2(d.x, d.z);
    }
    const h = spot(1.1, 2, R - 1.4);
    if (h) {
      const house = put(cottage('#f2e6d0', '#c8503a'), h[0], h[1], { rot: false });
      house.lookAt(0, house.position.y, 0);
      const f = put(fence(1.8), h[0] * 0.75, h[1] * 0.75 + 0.9, { rot: false });
      f.rotation.y = Math.atan2(h[0], h[1]) + Math.PI / 2;
    }
    scatter(1, () => signpost(), 0.3, 0.5, 2.5);
    scatter(2, () => stump(0.2), 0.3);
    scatter(4, () => bush(rr(0.2, 0.3), '#3f8a3a', rand), 0.3);
  },
  wald({ scatter, rand, rr }) {
    scatter(3, () => log(rr(1, 1.6)), 0.8);
    scatter(4, () => stump(rr(0.18, 0.3)), 0.35);
    scatter(10, () => fern(0.4 + rand() * 0.2, rand() < 0.5 ? '#3f8a46' : '#5aa850', rand), 0.25);
  },
  stadt({ put, rand, anims, reserve }) {
    // Kreisverkehr mit Brunnen in der Mitte
    reserve(0, 0, 1.1);
    put(fountain(anims), 0, 0, { rot: false });
    for (const [x, z, r] of [[1.4, 2.6, 0], [-2.6, -1.4, Math.PI / 2], [2.6, -1.5, -Math.PI / 2]]) {
      const b = put(bench(), x, z, { rot: false });
      b.rotation.y = r;
    }
  },
  eis({ scatter, rand, rr, put, spot }) {
    scatter(7, () => iceSpike(rr(0.6, 1.4), rand), 0.35);
    const s = spot(0.7);
    if (s) put(sled(), s[0], s[1]);
    scatter(4, () => rockMesh(rr(0.2, 0.4), '#cfe4f5', rand), 0.3);
  },
  lava({ scatter, rand, rr, anims }) {
    scatter(5, () => obsidian(rr(0.8, 1.4), rand), 0.45);
    scatter(3, () => steam(anims, rand), 0.3);
  },
  hoehle({ put, spot, anims }) {
    const p = spot(1.6, 1, 3);
    if (p) put(rails(3, anims), p[0], p[1]);
  },
  candy({ scatter, rand }) {
    const cols = ['#ff9ad5', '#bfe8ff', '#fff2a0', '#c8a2ff', '#a8ffb8'];
    scatter(3, (i) => cupcake(cols[i % cols.length]), 0.45, 1, R - 2.6); // feste Anzahl
    scatter(2, (i) => iceCream(cols[(i + 2) % cols.length]), 0.35, 1, R - 2.6);
  },
  mond({ put, spot, scatter, rand, rr, modelWorld }) {
    const p = spot(0.6);
    if (p) put(dish(), p[0], p[1]);
    if (!modelWorld) scatter(5, () => rockMesh(rr(0.15, 0.3), '#8a8d96', rand), 0.25);
  },
  neptun({ scatter, rand, anims }) {
    scatter(3, () => geyser(anims, rand), 0.5, 2, R - 2.6); // feste Anzahl (vorher mit der Inselfläche etwa 28)
  },
  mars({ scatter }) {
    scatter(4, () => solarPanel(), 0.6, 2, R - 2.6); // feste Anzahl (vorher mit der Inselfläche vervielfacht: 28 Paneele)
  },
  saturn({ scatter, rand, rr }) {
    scatter(4, () => obsidian(rr(0.6, 1), rand), 0.4, 2, R - 2.6); // feste Anzahl (vorher 28)
  },
  alien({ scatter }) {
    const cols = ['#7aff5a', '#5affd8', '#ff7ae0'];
    scatter(9, (i) => pod(cols[i % 3]), 0.4, 2, R - 2.6);
  },
  sonne({ scatter, rand, anims }) {
    scatter(3, () => steam(anims, rand), 0.3, 2, R - 2.6); // feste Anzahl
  },
  korallenriff(ctx) {
    const { put, spot, anims, root, rand } = ctx;
    const p = spot(0.8, 0.5, 3.5);
    if (p) put(chest(anims), p[0], p[1]);
    // Anemonen mit Clownfischen
    for (let i = 0; i < 3; i++) {
      const s = spot(0.5);
      if (!s) continue;
      const an = put(anemone('#ff5fb0', rand, anims), s[0], s[1]);
      root.add(clownfish(anims, rand, [s[0], an.position.y, s[1]]));
    }
    underwaterLife(ctx, ['#ff5fb0', '#ffb05a', '#7ae0ff']);
  },
  muschelland(ctx) {
    const { anims, scatter, rand } = ctx;
    // die Sandburg ist weg (Werkstatt-Wunsch „ein kleines Gebäude weniger“); feste Anzahlen statt etwa siebenfach
    void sandcastle;
    scatter(4, () => crab(rand, anims), 0.5, 2, R - 2.6);
    scatter(3, (i) => seahorse(['#ffb02e', '#ff8ac8', '#7ae0ff'][i % 3], rand, anims), 0.35, 2, R - 2.6);
    scatter(4, () => {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16), M('#f2e0c0'));
      d.position.y = 0.02;
      return group(d);
    }, 0.25, 2, R - 2.6);
    underwaterLife(ctx, ['#ff8ac8', '#ffd0e8', '#bff0ff']);
  },
  atlantis(ctx) {
    const { scatter, put, spot, anims, reserve, rand } = ctx;
    scatter(2, () => archway(), 1.1, 2, R - 2.6); // feste Anzahl (vorher etwa 20 Bögen)
    underwaterLife(ctx, ['#7affee', '#ffd76a', '#9ff3f0']);
    for (let i = 0; i < 2; i++) {
      const p = spot(0.6, 2, R - 1.2);
      if (p) {
        const st = put(statue('#e8eef2'), p[0], p[1], { rot: false });
        st.lookAt(0, st.position.y, 0);
      }
    }
  },
};

// ── Welten ──────────────────────────────────────────────────────────────────


// ── Spawn: Treffpunkt mit Shops, Portalen und Ranglisten ────────────────────

// Schild mit Text auf der Vorderseite (+z). Im Roblox-Export wird daraus ein Teil mit SurfaceGui.
function signBoard(text, { w = 2, h = 0.6, bg = '#2a2232', fg = '#ffe7a8', sub = '', font = 'Grenze Gotisch, Georgia, serif' } = {}) {
  const px = 128;
  const tex = canvasTex(Math.round(w * px), Math.round(h * px), (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = fg;
    g.globalAlpha = 0.5;
    g.lineWidth = 6;
    g.strokeRect(8, 8, W - 16, H - 16);
    g.globalAlpha = 1;
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const main = sub ? H * 0.42 : H * 0.55;
    g.font = `700 ${Math.round(main)}px ${font}`;
    g.fillText(text, W / 2, sub ? H * 0.4 : H / 2 + 2, W - 30);
    if (sub) {
      g.font = `600 ${Math.round(H * 0.24)}px Barlow, system-ui, sans-serif`;
      g.globalAlpha = 0.85;
      g.fillText(sub, W / 2, H * 0.76, W - 30);
    }
  });
  const side = M(bg);
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), [side, side, side, side, front, side]);
  m.userData.rbx = { text: sub ? `${text}\n${sub}` : text, textColor: fg, color: bg };
  return m;
}

function shopStall(name, sub, wall, awning, icon) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 1.8), M(wall)), 0, 0.85, -0.2));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 2.0), M('#4a3a30')), 0, 1.76, -0.2));
  // Theke
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 0.45), M('#a07a50')), 0, 0.35, 0.95));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 0.55), M('#c8a070')), 0, 0.73, 0.95));
  // gestreiftes Vordach
  for (let i = 0; i < 6; i++) {
    const st = at(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 1.0), M(i % 2 ? '#fff6e8' : awning)), -1.15 + i * 0.46, 1.62, 1.05);
    st.rotation.x = 0.35;
    g.add(st);
  }
  for (const x of [-1.25, 1.25]) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8), M('#6b4a2e')), x, 0.75, 1.45));
  const sign = signBoard(name, { w: 2.4, h: 0.7, bg: awning, fg: '#ffffff', sub });
  sign.position.set(0, 2.25, 0.62);
  g.add(sign);
  if (icon) {
    icon.position.y += 2.0;
    icon.position.z -= 0.3;
    g.add(icon);
  }
  return g;
}

function eggIcon(c) {
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), M(c, { roughness: 0.35, emissive: c, emissiveIntensity: 0.15 }));
  e.scale.set(0.85, 1.12, 0.85);
  e.position.y = 0.45;
  return group(e);
}
function potionIcon(c) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), E(c, 0.6, { transparent: true, opacity: 0.85 })), 0, 0.38, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.3, 10), M('#cfe8ff', { transparent: true, opacity: 0.7 })), 0, 0.8, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 10), M('#8a5a3a')), 0, 0.98, 0));
  return g;
}
function coinIcon(label = '') {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 28), M('#ffcf4a', { metalness: 0.7, roughness: 0.3, emissive: '#b8860b', emissiveIntensity: 0.4 }));
  c.rotation.x = Math.PI / 2;
  c.position.y = 0.5;
  return group(c);
}
function pawIcon() {
  const g = new THREE.Group();
  const m = M('#ff8ac8');
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), m), 0, 0.35, 0));
  for (const [x, y] of [[-0.3, 0.68], [-0.1, 0.8], [0.1, 0.8], [0.3, 0.68]]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), m), x, y, 0));
  return g;
}

function portalArch(world, planetColor, anims, rand) {
  const g = new THREE.Group();
  const stone = M('#4a4458'), trim = M(planetColor, { metalness: 0.4, roughness: 0.4 });
  for (const x of [-1.15, 1.15]) {
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.4, 0.5), stone), x, 1.2, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.6), trim), x, 0.1, 0));
  }
  const arc = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.22, 6, 18, Math.PI), trim);
  arc.position.y = 2.4;
  g.add(arc);
  const soon = !!world.soon;
  const col = soon ? '#6b6478' : world.accent;
  const disc = at(new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), E(col, soon ? 0.2 : 0.9, { transparent: true, opacity: soon ? 0.5 : 0.75, side: THREE.DoubleSide })), 0, 1.55, 0);
  disc.scale.y = 1.45;
  disc.userData.rbx = { name: soon ? 'PortalGesperrt' : `Portal_${world.id}` };
  g.add(disc);
  const swirl = at(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.05, 6, 24), E('#ffffff', soon ? 0.1 : 0.8, { transparent: true, opacity: 0.6 })), 0, 1.55, 0.02);
  swirl.scale.y = 1.45;
  swirl.userData.rbx = { skip: true };
  g.add(swirl);
  const price = soon ? 'Bald' : world.price ? `${fmtShort(world.price)} Moneten` : 'Gratis';
  const sign = signBoard(soon ? 'Coming soon' : world.name, { w: 2.2, h: 0.62, bg: '#1e1a26', fg: col, sub: price });
  sign.position.set(0, 4.25, 0);
  g.add(sign);
  const ph = rand() * 6;
  anims.push((t) => {
    swirl.rotation.z = t * (soon ? 0.3 : 1.6) + ph;
    disc.material.emissiveIntensity = soon ? 0.2 : 0.75 + Math.sin(t * 2 + ph) * 0.25;
  });
  return g;
}
const fmtShort = (n) => {
  for (const [v, u] of [[1e9, ' Mrd.'], [1e6, ' Mio.'], [1e3, 'K']]) if (n >= v) return (n / v).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + u;
  return String(n);
};

// Rangliste mit Beispiel-Spielern; „Du“ kommt aus dem Spielstand dieses Browsers
function leaderboard(title, color, rows) {
  const g = new THREE.Group();
  const W = 3.2, H = 2.6;
  const tex = canvasTex(640, 520, (c, w, h) => {
    c.fillStyle = '#16121e';
    c.fillRect(0, 0, w, h);
    c.fillStyle = color;
    c.fillRect(0, 0, w, 86);
    c.fillStyle = '#16121e';
    c.font = '700 54px Grenze Gotisch, Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(title, w / 2, 46);
    c.font = '600 30px Barlow, system-ui, sans-serif';
    rows.slice(0, 10).forEach(([name, val, me], i) => {
      const y = 116 + i * 40;
      if (me) {
        c.fillStyle = '#ffffff22';
        c.fillRect(14, y - 19, w - 28, 38);
      }
      c.textAlign = 'left';
      c.fillStyle = i < 3 ? ['#ffd76a', '#d8dde6', '#e0a070'][i] : '#a39cad';
      c.fillText(`${i + 1}.`, 26, y);
      c.fillStyle = me ? '#ffffff' : '#efe8db';
      c.fillText(name, 84, y);
      c.textAlign = 'right';
      c.fillStyle = color;
      c.fillText(val, w - 26, y);
    });
  });
  const side = M('#2a2232');
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35 });
  const board = at(new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.12), [side, side, side, side, front, side]), 0, 0.6 + H / 2, 0);
  board.userData.rbx = { text: title, textColor: color, color: '#16121e', name: 'Rangliste' };
  g.add(board);
  for (const x of [-W / 2 + 0.15, W / 2 - 0.15]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), M('#4a4458')), x, 0.35, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.14, 0.3), M(color, { metalness: 0.5 })), 0, 0.6 + H + 0.07, 0));
  return g;
}

function playerStats() {
  try {
    const s = JSON.parse(localStorage.getItem('coinmaster.spiel.v1'));
    if (s) return { taler: s.taler | 0, coins: (s.inventory || []).length, rebirths: s.rebirths | 0, level: s.level | 0 };
  } catch {}
  return null;
}
const RIVALS = ['MünzMax', 'GlitzerGrete', 'TalerTom', 'Schatzsucherin', 'KometenKai', 'PerlenPia', 'GoldGustav', 'DrachenDana', 'NebelNico', 'LavaLuis', 'EisElla', 'PixelPaul'];
function rankRows(kind, rand) {
  const me = playerStats();
  const base = { taler: [9.8e9, 0.62], coins: [4800, 0.82], rebirths: [42, 0.86] }[kind];
  const rows = RIVALS.slice(0, 10).map((n, i) => [n, Math.round(base[0] * Math.pow(base[1], i) * (0.9 + rand() * 0.2))]);
  if (me) rows.push(['Du', kind === 'taler' ? me.taler : kind === 'coins' ? me.coins : me.rebirths, true]);
  rows.sort((a, b) => b[1] - a[1]);
  if (me && !rows.slice(0, 10).some((r) => r[2])) rows[9] = rows.find((r) => r[2]);
  return rows.slice(0, 10).map(([n, v, m]) => [n, kind === 'taler' ? fmtShort(v) : v.toLocaleString('de-DE'), m]);
}

function coinStatue(anims) {
  const g = new THREE.Group();
  const marble = M('#e8e2d6');
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.6, 8), marble), 0, 0.3, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 1.6, 8), M('#d8d0c0')), 0, 1.4, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 0.3, 8), marble), 0, 2.35, 0));
  const spin = new THREE.Group();
  spin.position.y = 4.0;
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.28, 40), M('#ffcf4a', { metalness: 0.75, roughness: 0.25, emissive: '#b8860b', emissiveIntensity: 0.45 }));
  coin.rotation.x = Math.PI / 2;
  spin.add(coin);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.1, 8, 40), M('#ffe08a', { metalness: 0.8, roughness: 0.2 }));
  spin.add(rim);
  g.add(spin);
  anims.push((t) => {
    spin.rotation.y = t * 0.6;
    spin.position.y = 4.0 + Math.sin(t * 1.2) * 0.12;
  });
  return g;
}

function rebirthAltar(anims) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 0.35, 8), M('#2a2232')), 0, 0.18, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.3, 8), M('#3a3046')), 0, 0.5, 0));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 8, 32), E('#ffd76a', 1.2));
  ring.position.y = 1.7;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.05, 8, 32), E('#ffb0ff', 1.1));
  ring2.position.y = 1.7;
  const cr = at(new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), E('#ffe7a8', 1.3, { transparent: true, opacity: 0.9 })), 0, 1.7, 0);
  cr.scale.y = 1.5;
  g.add(ring, ring2, cr);
  anims.push((t) => {
    ring.rotation.set(t * 0.8, t * 0.5, 0);
    ring2.rotation.set(-t * 0.6, 0, t * 0.9);
    cr.rotation.y = t;
  });
  const sign = signBoard('Wiedergeburt', { w: 2.4, h: 0.6, bg: '#2a2232', fg: '#ffd76a', sub: 'Münzen für immer mehr wert' });
  sign.position.set(0, 2.9, 0);
  g.add(sign);
  return g;
}

function indexBook() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.2), M('#4a3a30')), 0, 0.4, 0));
  for (const sx of [-1, 1]) {
    const page = at(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 1.1), M('#f6efe0')), sx * 0.42, 0.95, 0);
    page.rotation.z = -sx * 0.18;
    g.add(page);
    const cover = at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 1.15), M('#8a1f2a')), sx * 0.44, 0.9, 0);
    cover.rotation.z = -sx * 0.18;
    g.add(cover);
  }
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), M('#ffcf4a', { metalness: 0.7 })), 0.45, 1.04, 0));
  const sign = signBoard('Münzindex', { w: 2, h: 0.55, bg: '#8a1f2a', fg: '#ffe7a8', sub: 'Alle 60 Münzen sammeln' });
  sign.position.set(0, 1.9, -0.3);
  g.add(sign);
  return g;
}

function codesTerminal(anims) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.6), M('#3a3f4a', { metalness: 0.4 })), 0, 0.55, 0));
  const scr = signBoard('CODES', { w: 0.9, h: 0.65, bg: '#06121a', fg: '#38f0ff', sub: 'Code eingeben', font: 'JetBrains Mono, monospace' });
  scr.position.set(0, 1.5, 0.05);
  scr.rotation.x = -0.25;
  g.add(scr);
  const keys = at(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.3), M('#1e2230')), 0, 1.13, 0.25);
  keys.rotation.x = 0.3;
  g.add(keys);
  return g;
}

function tradePlaza() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.06, 28), M('#cfc6b4')), 0, 0.03, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.7), M('#a07a50')), 0, 0.35, 0));
  for (const z of [-1.0, 1.0]) {
    const b = bench();
    b.position.z = z;
    b.rotation.y = z > 0 ? Math.PI : 0;
    g.add(b);
  }
  const sign = signBoard('Handel', { w: 1.6, h: 0.5, bg: '#2a6a5a', fg: '#ffffff', sub: 'Haustiere tauschen' });
  sign.position.set(0, 1.5, 0);
  g.add(sign);
  return g;
}

const BUILDERS = {
  spawn(ctx) {
    buildSpawnTown(ctx, KIT); // die Münzstadt steht in spawnTown.js
  },

  normal({ scatter, rand, rr, root, height, reserve, shared }) {
    // Bach quer über die Insel
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const x = -R + (i / 16) * 2 * R, z = Math.sin(i * 0.45) * 1.2 + 1.5;
      if (Math.hypot(x, z) < R - 0.35) pts.push(new THREE.Vector3(x, height(x, z) + 0.03, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    shared.stream = curve;
    const water = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.35, 6), M('#4ab0e8', { roughness: 0.1, emissive: '#2a7ab8', emissiveIntensity: 0.25 }));
    water.scale.y = 0.25;
    root.add(water);
    // Bach freihalten
    for (let i = 0; i <= 24; i++) {
      const p = curve.getPoint(i / 24);
      reserve(p.x, p.z, 0.3);
    }
    scatter(6, () => roundTree(rr(1.6, 2.4), ['#4f9a3f', '#5fae4f', '#3f8a3a'][Math.floor(rand() * 3)], rand), 0.9, 1, R - 1);
    scatter(5, () => bush(rr(0.3, 0.45), '#4a9a44', rand), 0.4);
    scatter(4, () => rockMesh(rr(0.25, 0.45), '#8a8794', rand), 0.4);
    scatter(16, () => flower(['#ff7a9a', '#ffe25f', '#ffffff', '#b07bff'][Math.floor(rand() * 4)]), 0.2);
  },

  wald({ put, scatter, rand, rr }) {
    scatter(3, () => mushroom(rr(1, 1.5), '#e0433a', rand), 0.8, 0.5, 3.5);
    scatter(16, () => pine(rr(2, 3.4), ['#2f6b3a', '#24583a', '#3a7a40'][Math.floor(rand() * 3)], rand), 0.75);
    scatter(6, () => mushroom(rr(0.3, 0.5), rand() < 0.5 ? '#e0433a' : '#c8a2ff', rand, true), 0.3);
    scatter(4, () => rockMesh(rr(0.3, 0.5), '#5a6458', rand), 0.4);
    scatter(6, () => bush(rr(0.25, 0.4), '#2f7a3a', rand), 0.3);
  },

  stadt({ put, root, scatter, rand, rr, reserve, free }) {
    // Straßenkreuz
    const road = M('#3a3842', { roughness: 0.95 });
    for (const rot of [0, Math.PI / 2]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(R * 2 - 0.4, 0.05, 1.1), road);
      r.rotation.y = rot;
      r.position.y = 0.32; // ebener Stadtboden liegt bei 0,3
      root.add(r);
      for (let i = -(R - 1); i <= R - 1; i++) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.06), M('#ffe25f'));
        line.position.set(rot ? 0 : i, 0.33, rot ? i : 0);
        line.rotation.y = rot;
        root.add(line);
      }
    }
    for (let i = -2 * R; i <= 2 * R; i++) {
      reserve(i * 0.5, 0, 0.6);
      reserve(0, i * 0.5, 0.6);
    }
    const colors = ['#c9c4d6', '#8fa8c8', '#d6b89a', '#a8b8a0', '#e0d4c0', '#7a8aa8'];
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const n = 2 + Math.floor(rand() * 2);
      for (let i = 0; i < n + Math.round(1.5 * AREA); i++) {
        // innen Hochhäuser, außen niedrigere
        const outer = i >= n, lo = outer ? 4.4 : 1.4, hi = outer ? R - 1.6 : 3.8;
        const x = sx * rr(lo, hi), z = sz * rr(lo, hi);
        if (Math.hypot(x, z) > R - 1.2) continue;
        if (!free(x, z, 0.9)) continue;
        const b = building(rr(0.9, 1.4), outer ? rr(1, 2.4) : rr(1.4, 4.2), rr(0.9, 1.3), colors[Math.floor(rand() * colors.length)]);
        reserve(x, z, 0.9);
        put(b, x, z, { rot: false });
      }
    }
    for (let d = 2.4; d < R - 0.8; d += 1.8)
      for (const [x, z] of [[0.8, d], [-0.8, -d], [d, -0.8], [-d, 0.8]]) put(lamp(), x, z, { rot: false });
    const c1 = put(car('#e0433a'), 2, -0.25, { rot: false });
    const c2 = put(car('#3a8fd1'), -0.25, -2.5, { rot: false });
    c2.rotation.y = Math.PI / 2;
    scatter(5, () => roundTree(rr(1, 1.4), '#4f9a3f', rand), 0.5, 4.2, R - 0.6);
    return [c1, c2];
  },

  eis({ put, scatter, rand, rr, root, modelWorld, spot, shared }) {
    // Iglus aus sichtbaren Schneeblöcken mit Eingangstunnel und Laterne (Werkstatt-Wunsch)
    const igloo = (s) => {
      const ig = new THREE.Group(), R0 = 1.15, snowA = M('#ffffff', { roughness: 0.55 }), snowB = M('#eef6ff', { roughness: 0.6 });
      const rings = 5;
      for (let i = 0; i < rings; i++) {
        const ph0 = (i / rings) * (Math.PI / 2), ph1 = ((i + 1) / rings) * (Math.PI / 2), ph = (ph0 + ph1) / 2;
        const r = R0 * Math.cos(ph), y = R0 * Math.sin(ph), n = Math.max(4, Math.round((Math.PI * 2 * r) / 0.42));
        for (let k = 0; k < n; k++) {
          const a = ((k + (i % 2) * 0.5) / n) * Math.PI * 2;
          if (i < 2 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.32) continue; // Eingang frei
          const b = new THREE.Mesh(new THREE.BoxGeometry(((Math.PI * 2 * r) / n) * 0.94, R0 * (ph1 - ph0) * 0.94, 0.26), k % 2 ? snowA : snowB);
          b.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          b.rotation.order = 'YXZ';
          b.rotation.y = -a + Math.PI / 2;
          b.rotation.x = -ph;
          ig.add(b);
        }
      }
      ig.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), snowA), 0, R0 - 0.05, 0));
      // Tunnel aus drei Bögen und dunkler Eingang
      for (let k = 0; k < 3; k++) {
        const x = R0 - 0.1 + k * 0.28;
        for (const [dy, dz, w, h] of [[0.3, 0.42, 0.26, 0.6], [0.3, -0.42, 0.26, 0.6], [0.66, 0, 0.26, 0.16]]) ig.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, h, dz ? 0.18 : 1.0), k % 2 ? snowB : snowA), x, dy, dz));
      }
      ig.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.66), M('#22324a')), R0 - 0.2, 0.28, 0));
      // Laterne vor dem Eingang
      ig.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), M('#4a3a2a')), R0 + 0.95, 0.45, 0.55));
      ig.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), E('#ffcf6a', 1.6)), R0 + 0.95, 0.98, 0.55));
      ig.scale.setScalar(s);
      return ig;
    };
    // keine Iglus mehr (Werkstatt-Wunsch „entferne das Iglu“); igloo() bleibt für später
    void igloo;
    scatter(9, () => crystal(rr(0.9, 1.6), rand() < 0.5 ? '#8ae6ff' : '#bfe8ff', rand, 0.7), 0.6);
    if (!modelWorld) scatter(7, () => pine(rr(1.6, 2.4), '#e8f4ff', rand), 0.7); // sonst verschneite Modell-Tannen
    // Schneemann
    const sm = new THREE.Group();
    [[0.42, 0.38], [0.3, 0.95], [0.22, 1.35]].forEach(([r, y]) => sm.add(at(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M('#ffffff')), 0, y, 0)));
    const nose = at(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 6), M('#ff8a2a')), 0.25, 1.36, 0);
    nose.rotation.z = -Math.PI / 2;
    sm.add(nose);
    put(sm, 1.8, 1.4);
    // gefrorener See
    const lake = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), M('#a8dcff', { roughness: 0.05, metalness: 0.3 }));
    lake.rotation.x = -Math.PI / 2;
    put(lake, 1.6, -2, { sink: -0.04, rot: false, lay: true });
  },

  lava({ put, scatter, rand, rr, root, anims, world, modelWorld, height, shared, reserve }) {
    // Vulkan (Werkstatt-Wunsch): groß und zerklüftet, Krater mit glühendem Rand und Lavasee, Lavarinnen und
    // erkaltete Lavaströme an den Flanken, aktiv mit Rauchsäule, Glut und herausfliegenden Lavabrocken
    const VR = 4.6, VT = 0.95, VH = 7.6, CX = -0.8, CZ = -0.6;
    const vol = new THREE.Group();
    const cone = new THREE.Mesh(jitter(new THREE.CylinderGeometry(VT, VR, VH, 16, 6, true), rand, 0.5, (x, y) => y > VH / 2 - 0.05), M('#2a201c'));
    cone.position.y = VH / 2;
    cone.userData.rbx = { facets: true, facetThick: 0.3, name: 'Vulkan' }; // in Roblox Fläche für Fläche (echte Kegelform)
    const crater = at(new THREE.Mesh(new THREE.CircleGeometry(VT * 0.98, 16), M('#140e0c')), 0, VH - 0.02, 0);
    crater.rotation.x = -Math.PI / 2;
    const lavaTop = at(new THREE.Mesh(new THREE.CircleGeometry(VT * 0.62, 16), E('#ff4a00', 1.3)), 0, VH + 0.01, 0);
    lavaTop.rotation.x = -Math.PI / 2;
    const rim = at(new THREE.Mesh(new THREE.TorusGeometry(VT * 0.95, 0.09, 6, 28), E('#ff7a1a', 1.4)), 0, VH, 0);
    rim.rotation.x = Math.PI / 2;
    vol.add(cone, crater, lavaTop, rim);
    // Streifen auf der Flanke vom Kraterrand zum Fuß (Stücke als flache Quader, die dem Kegel folgen)
    const flank = (a, w, mat, t0, t1, lift) => {
      const pt = (t) => {
        const r = VT + (VR - VT) * t + lift, y = VH * (1 - t) + 0.02;
        return new THREE.Vector3(Math.cos(a + Math.sin(t * 5 + a) * 0.06) * r, y, Math.sin(a + Math.sin(t * 5 + a) * 0.06) * r);
      };
      for (let k = 0; k < 4; k++) {
        const p0 = pt(t0 + ((t1 - t0) * k) / 4), p1 = pt(t0 + ((t1 - t0) * (k + 1)) / 4);
        const m = new THREE.Mesh(new THREE.BoxGeometry(w * (1 + k * 0.15), 0.07, p0.distanceTo(p1) + 0.05), mat);
        m.position.copy(p0).add(p1).multiplyScalar(0.5);
        m.lookAt(p1);
        vol.add(m);
      }
    };
    for (let i = 0; i < 6; i++) flank((i / 6) * Math.PI * 2 + rand() * 0.4, rr(0.12, 0.2), E(i % 2 ? '#ff5a10' : '#ff3a00', 1.1), 0, rr(0.55, 0.95), 0.06);
    for (let i = 0; i < 5; i++) flank((i / 5) * Math.PI * 2 + 0.6 + rand() * 0.3, rr(0.35, 0.55), M('#161010', { roughness: 0.6 }), rr(0.2, 0.4), 1, 0.04);
    put(vol, CX, CZ, { rot: false });
    reserve(CX, CZ, VR + 0.3);
    lavaRiver({ root, height, shared, reserve, rand, rr }, [CX + VR + 0.2, CZ - 0.6]);
    const glow = new THREE.PointLight('#ff6a1a', 30, 11 * K, 2);
    glow.position.set(CX, VH + 0.8, CZ);
    root.add(glow);
    // aktiv: Rauchsäule, Glut über dem Krater und herausfliegende Lavabrocken (keep: nicht beruhigen)
    const top = height(CX, CZ) + VH;
    (shared.emitters = shared.emitters || []).push(
      // Rauchsäule (Werkstatt-Wunsch „Rauch vom Vulkan verbessern“): weiche Rauchwolken statt Funkeln, unten dicht
      // und dunkel mit Glutschein, nach oben heller, breiter und langsam vom Wind verweht
      { name: 'Vulkanrauch', keep: true, texture: 'smoke', pos: [CX, top + 0.3, CZ], size: [1.2, 0.2, 1.2], colors: ['#2a2220', '#4a403c', '#8a827e'], particleSize: 1.6, sizeEnd: 6.5, rate: 9, speed: [0.9, 1.4], lifetime: [7, 10], spread: [8, 8], direction: 'Top', lightEmission: 0, drag: 0.12, rotSpeed: [-25, 25], acceleration: [0.12, 0.05, 0.05], transparency: [[0, 1], [0.08, 0.25], [0.6, 0.55], [1, 1]] },
      { name: 'Rauchglut', keep: true, texture: 'smoke', pos: [CX, top + 0.2, CZ], size: [1.0, 0.1, 1.0], colors: ['#ff7a2a', '#a8381a'], particleSize: 1.2, sizeEnd: 2.4, rate: 5, speed: [0.6, 1], lifetime: [1.4, 2.2], spread: [6, 6], direction: 'Top', lightEmission: 0.7, rotSpeed: [-30, 30], transparency: [[0, 1], [0.15, 0.45], [1, 1]] },
      { name: 'Kraterglut', keep: true, pos: [CX, top + 0.2, CZ], size: [1.6, 0.1, 1.6], colors: ['#ffd27a', '#ff5a12'], particleSize: 0.12, sizeEnd: 0.04, rate: 10, speed: [0.8, 1.8], lifetime: [0.8, 1.6], spread: [20, 20], direction: 'Top', lightEmission: 1 },
      { name: 'Lavabrocken', keep: true, pos: [CX, top + 0.2, CZ], size: [0.8, 0.1, 0.8], colors: ['#ffb02e', '#ff4a00'], particleSize: 0.26, sizeEnd: 0.2, rate: 1.5, speed: [3.4, 5], lifetime: [1.8, 2.6], spread: [28, 28], direction: 'Top', lightEmission: 1, acceleration: [0, -3.6, 0] },
    );
    const pools = [];
    for (let i = 0; i < 4; i++) {
      const pool = new THREE.Mesh(new THREE.CircleGeometry(rr(0.4, 0.8), 14), E('#ff3a00', 1));
      pool.rotation.x = -Math.PI / 2;
      const p = [[4.8, 3.4], [-4.4, 4.2], [1.4, -6], [-6.4, -3.4]][i]; // außerhalb des größeren Vulkans
      put(pool, p[0], p[1], { sink: -0.03, rot: false, lay: true });
      pools.push(pool);
    }
    anims.push((t) => {
      pools.forEach((p, i) => (p.material.emissiveIntensity = 0.9 + Math.sin(t * 2 + i) * 0.3));
      lavaTop.material.emissiveIntensity = 1.1 + Math.sin(t * 3) * 0.35;
      glow.intensity = 22 + Math.sin(t * 3) * 6;
    });
    if (modelWorld) return; // Felsen und tote Bäume kommen als Modelle (modelWorlds.js)
    scatter(10, () => rockMesh(rr(0.25, 0.6), '#1a1614', rand, rand() < 0.3 ? E('#ff3a0a', 0.6) : null), 0.45);
    scatter(5, () => {
      const t = group(trunk(rr(0.8, 1.3), '#1a1412', 0.08));
      return t;
    }, 0.3);
  },

  hoehle({ put, scatter, rand, rr, root, anims, world }) {
    const archG = rockArch(4.6, 0.82, ['#3a3446', '#443c52', '#322c3e'], rand);
    archG.position.z = -0.6;
    root.add(archG);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + (i / 6) * 0.76);
      const st = new THREE.Mesh(new THREE.ConeGeometry(rr(0.12, 0.25), rr(0.5, 1.1), 6), M('#2e2838'));
      st.rotation.x = Math.PI;
      st.position.set(Math.cos(a) * 3.8, Math.sin(a) * 3.8 - 0.4, -0.6);
      root.add(st);
    }
    const colors = ['#b07bff', '#6ae8ff', '#ff7ae0'];
    const cr = [];
    scatter(7, (i) => {
      const c = crystal(rr(0.9, 1.8), colors[i % 3], rand, 1.6);
      cr.push(c);
      return c;
    }, 0.55);
    scatter(5, () => {
      const s = new THREE.Mesh(new THREE.ConeGeometry(rr(0.15, 0.3), rr(0.6, 1.4), 6), M('#4a4458'));
      s.position.y = 0.3;
      return group(s);
    }, 0.35);
    scatter(4, () => mushroom(rr(0.35, 0.6), '#6ae8ff', rand, true), 0.3);
    // Sinterstufen: flache, übereinanderliegende Kalkpolster (wie in Tropfsteinhöhlen)
    scatter(3, () => {
      const g = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const s = rr(0.55, 0.85) * (1 - i * 0.25);
        const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(s, 0), rand, s * 0.25), M(['#5a4e6a', '#6a5e7c', '#4e4460'][i]));
        m.userData.rbx = { facets: true, facetThick: 0.06, name: 'Sinter' };
        m.scale.y = 0.35;
        m.position.set(rr(-0.15, 0.15), 0.08 + i * 0.2, rr(-0.15, 0.15));
        g.add(m);
      }
      return g;
    }, 0.8);
    // Wasserlachen auf dem Höhlenboden, in denen das Kristalllicht schimmert
    scatter(4, () => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(rr(0.5, 0.9), rr(0.5, 0.9), 0.03, 14), M('#26304e', { roughness: 0.05, metalness: 0.4, emissive: '#3a2a7a', emissiveIntensity: 0.25 }));
      w.position.y = 0.02;
      w.scale.z = rr(0.6, 1);
      return group(w);
    }, 0.9);
    const light = new THREE.PointLight('#b07bff', 20, 12 * K, 2);
    light.position.set(0, 2.5, 0);
    root.add(light);
    anims.push((t) => (light.intensity = 18 + Math.sin(t * 1.5) * 5));
  },

  candy({ put, scatter, rand, rr, modelWorld }) {
    const cols = ['#ff5fb0', '#5fd3ff', '#ffe25f', '#7aff8a', '#b07bff', '#ff8a3d'];
    // deutlich weniger Süßigkeiten verstreut (Werkstatt-Wunsch „Deko verringern“)
    // feste Anzahl (rMax unter R - 2.5: nicht mit der Inselfläche vervielfachen, sonst etwa das Siebenfache)
    const rm = R - 2.6;
    scatter(3, (i) => lollipop(cols[i % cols.length], rand), 0.8, 1, rm);
    scatter(2, () => candyCane(), 0.7, 1, rm);
    scatter(2, () => donut(['#ff9ad5', '#7a4a2a', '#bfe8ff'][Math.floor(rand() * 3)]), 0.6, 1, rm);
    scatter(4, (i) => gumdrop(cols[i % cols.length]), 0.3, 1, rm);
    if (!modelWorld) scatter(5, () => {
      // Zuckerwatte-Baum (sonst Bäume als Modelle in Zuckerfarben)
      return roundTree(rr(1.4, 2), ['#ffc2e2', '#c2e8ff', '#e2c2ff'][Math.floor(rand() * 3)], rand);
    }, 0.8);
  },

  mond({ put, scatter, spot, rand, rr, scene, modelWorld }) {
    planetBackdrop(scene, { color: '#2a6ad1', bands: ['#3fae5a', '#ffffff55', '#2f8a4a', '#ffffff40'], size: 6, pos: [-20, 5, -32], glow: '#4a8aff' });
    // wenige, dafür große Krater (feste Anzahl: nicht mit der Inselfläche vervielfachen)
    for (let i = 0; i < 7; i++) {
      const r = rr(1.0, 2.2), p = spot(r * 1.5, 2, R - 2.8);
      if (p) put(crater(r, '#a0a3ac', rand), p[0], p[1], { lay: true, sink: 0.02 });
    }
    put(flag('#ffd76a'), 0.6, 0.4);
    if (!modelWorld) scatter(8, () => moonRock(rr(0.2, 0.45), rand), 0.35);
    // Mondlandefähre
    const lander = new THREE.Group();
    lander.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.6, 8), M('#e8c86a', { metalness: 0.5, roughness: 0.4 })), 0, 0.8, 0));
    lander.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.6), M('#d8d8d8')), 0, 1.3, 0));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.78;
      const leg = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), M('#bbbbbb')), Math.cos(a) * 0.55, 0.4, Math.sin(a) * 0.55);
      leg.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
      lander.add(leg);
    }
    put(lander, -2, -1.6);
  },

  neptun({ scatter, rand, rr, scene, anims, put, modelWorld }) {
    planetBackdrop(scene, { color: '#2a5ad8', bands: ['#4a8aff', '#1a3a9a', '#6aa8ff', '#2a4ab8', '#8ac8ff'], size: 10, pos: [24, 8, -38], glow: '#3a7aff' });
    // Eiskristall-Gruppen (Werkstatt-Wunsch „Deko verbessern und etwas verringern“): feste Anzahl statt etwa 70
    // einzelner Kristalle; je Gruppe ein Reifhügel, ein großer Kristall mit kleineren drumherum und Eissplitter
    scatter(7, () => {
      const g = new THREE.Group();
      const mound = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(0.75, 1), rand, 0.18), M('#dcefff', { roughness: 0.6 }));
      mound.scale.set(1, 0.3, 1);
      mound.position.y = 0.05;
      mound.userData.rbx = { facets: true };
      g.add(mound);
      const c = rand() < 0.5 ? '#3a9aff' : '#6ac8ff';
      const big = crystal(rr(1.6, 2.6), c, rand, 1.3);
      big.position.y = 0.12;
      g.add(big);
      // Runde 2 (Werkstatt-Wunsch „Kristalle schöner“): leuchtender Kern im Fuß und Eiszapfen am Reifhügel
      g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), E('#e8f8ff', 2.2)), 0, 0.35, 0));
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rand(), ic = new THREE.Mesh(new THREE.ConeGeometry(0.06, rr(0.25, 0.45), 5), M('#e8f6ff', { transparent: true, opacity: 0.85, roughness: 0.1 }));
        ic.position.set(Math.cos(a) * 0.72, 0.16, Math.sin(a) * 0.72);
        ic.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
        g.add(ic);
      }
      for (let k = 0; k < 3; k++) {
        const a = rand() * Math.PI * 2, sm = crystal(rr(0.5, 0.9), k % 2 ? '#9fd8ff' : c, rand, 0.9);
        sm.position.set(Math.cos(a) * 0.65, 0.05, Math.sin(a) * 0.65);
        sm.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
        g.add(sm);
      }
      return g;
    }, 1.1, 2, R - 2.6);
    if (!modelWorld) scatter(8, () => rockMesh(rr(0.3, 0.6), '#2a4fa0', rand), 0.45);
    // (Sturmwirbel in der Mitte entfernt, Werkstatt-Wunsch)
  },

  mars({ put, scatter, rand, rr, scene, modelWorld }) {
    planetBackdrop(scene, { color: '#d8743a', bands: ['#b0502a', '#e8a070'], size: 4, pos: [20, 16, -40], glow: '#ff9a5a' }); // Phobos-ähnlicher Mond
    put(rover(), 1.6, 1.2);
    // Forschungsstation mit Glaskuppeln (Werkstatt-Wunsch „Glasgebäude verbessern“): drei Kuppeln mit Glas,
    // Rahmenrippen und Sockelring, innen Pflanzenbeete unter warmem Licht, verbunden durch Röhrengänge mit
    // Fensterreihe, Luftschleuse mit Warnlicht, Antenne und Wassertank
    const base = new THREE.Group();
    const frame = M('#d8dce4', { metalness: 0.5, roughness: 0.35 }), glassM = M('#cfe8ff', { roughness: 0.05, transparent: true, opacity: 0.45, metalness: 0.1 });
    const glassDome = (r, x, z) => {
      base.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r + 0.08, r + 0.12, 0.22, 24), frame), x, 0.11, z));
      base.add(at(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glassM), x, 0.2, z));
      for (let i = 0; i < 6; i++) {
        const rib = at(new THREE.Mesh(new THREE.TorusGeometry(r + 0.01, 0.035, 4, 24, Math.PI), frame), x, 0.2, z);
        rib.rotation.y = (i / 6) * Math.PI;
        base.add(rib);
      }
      const ringH = at(new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.03, 4, 28), frame), x, 0.2 + r * 0.69, z);
      ringH.rotation.x = Math.PI / 2;
      base.add(ringH);
      base.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.12, 16), M('#6a4a2a')), x, 0.28, z));
      for (let k = 0; k < 5; k++) base.add(at(new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 8, 6), M(['#4f9a3f', '#6fbf4f', '#3f8a46'][k % 3])), x + Math.cos(k * 1.3) * r * 0.4, 0.4, z + Math.sin(k * 1.3) * r * 0.4));
      base.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), E('#ffe2a0', 1.6)), x, 0.2 + r * 0.85, z));
    };
    glassDome(1.25, 0, 0);
    glassDome(0.8, 2.6, 0.2);
    glassDome(0.7, -0.4, 2.3);
    const tube = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0), t = at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, len, 12), frame), (x0 + x1) / 2, 0.36, (z0 + z1) / 2);
      t.rotation.set(0, -Math.atan2(z1 - z0, x1 - x0), Math.PI / 2);
      base.add(t);
      for (let k = 1; k < 4; k++) base.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.05), E('#9fd8ff', 1)), x0 + ((x1 - x0) * k) / 4, 0.44, z0 + ((z1 - z0) * k) / 4 + 0.27));
    };
    tube(1.2, 0.05, 1.85, 0.15);
    tube(-0.1, 1.2, -0.3, 1.65);
    // Luftschleuse mit Warnlicht
    base.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.6), frame), -1.5, 0.35, -0.3));
    base.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.04), M('#4a4f58')), -1.81, 0.3, -0.3));
    base.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), E('#ffb02e', 2)), -1.5, 0.78, -0.3));
    // Antenne und Wassertank
    base.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), frame), 2.6, 1.6, 0.2));
    base.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), E('#ff3a4a', 2)), 2.6, 2.42, 0.2));
    base.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 12), M('#c8c8cc', { metalness: 0.5 })), 1.4, 0.45, -1.4));
    put(base, -2.6, -1);
    if (!modelWorld) scatter(12, () => rockMesh(rr(0.25, 0.7), ['#8a3a1e', '#a0482a', '#6a2a16'][Math.floor(rand() * 3)], rand), 0.5);
    put(flag('#ffd76a'), 0.4, -2.8);
  },

  saturn({ root, scatter, rand, rr, anims, scene, modelWorld }) {
    planetBackdrop(scene, { color: '#d8b880', bands: ['#c8a060', '#e8d0a0', '#b08850', '#f0dcb0'], size: 6, pos: [-30, 3, -44], ring: '220, 190, 140', glow: '#ffd8a0' });
    // Ring um die Insel (Werkstatt-Wunsch „prächtiger“): mehrere Bänder in Ocker- und Goldtönen mit einer dunklen
    // Lücke (wie die Cassini-Teilung), darin viele Brocken und glitzernde Eisstückchen, leicht geneigt
    const ring = new THREE.Group();
    const bands = [[R + 1.0, R + 1.7, '#c8a060', 0.25], [R + 1.75, R + 2.6, '#e8d0a0', 0.2], [R + 2.6, R + 2.85, '#5a4a32', 0.6], [R + 2.85, R + 3.9, '#d8b880', 0.25], [R + 3.95, R + 4.6, '#b08850', 0.45]];
    for (const [r0, r1, c, tr] of bands) {
      const b = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 1 - tr, side: THREE.DoubleSide, depthWrite: false }));
      b.userData.rbx = { color: c, transparency: tr };
      b.rotation.x = -Math.PI / 2;
      ring.add(b);
    }
    ring.rotation.x = 0.25;
    ring.position.y = 0.4;
    root.add(ring);
    const chunks = new THREE.Group();
    for (let i = 0; i < 70; i++) {
      const ice = i % 5 === 0, s = ice ? rr(0.06, 0.14) : rr(0.08, 0.32);
      const c = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(s, 0), rand, s * 0.4), ice ? E('#fff2c8', 0.9) : M(['#c8a870', '#a88a5a', '#e0c890'][i % 3]));
      const a = (i / 70) * Math.PI * 2 + rand() * 0.2, r = rr(R + 1.1, R + 4.5);
      c.position.set(Math.cos(a) * r, rr(-0.15, 0.15), Math.sin(a) * r);
      chunks.add(c);
    }
    chunks.rotation.x = 0.25;
    chunks.position.y = 0.4;
    root.add(chunks);
    anims.push((t) => {
      chunks.rotation.y = t * 0.1;
      ring.rotation.y = t * 0.05;
    });
    if (!modelWorld) scatter(9, () => rockMesh(rr(0.3, 0.7), '#b0905a', rand), 0.5);
    // goldene Kristallgruppen auf Sandhügeln (Werkstatt-Wunsch „Deko verbessern“): feste Anzahl statt etwa 40 Einzelkristalle
    scatter(5, () => {
      const g = new THREE.Group();
      const mound = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(0.6, 1), rand, 0.14), M('#d8b070'));
      mound.scale.set(1, 0.28, 1);
      g.add(mound);
      g.add(at(crystal(rr(0.9, 1.4), '#ffe2a0', rand, 0.9), 0, 0.08, 0));
      for (let k = 0; k < 2; k++) g.add(at(crystal(rr(0.4, 0.6), '#ffc86a', rand, 0.8), Math.cos(k * 3) * 0.5, 0.04, Math.sin(k * 3) * 0.5));
      return g;
    }, 0.8, 2, R - 2.6);
  },

  alien({ put, scatter, rand, rr, root, anims, scene, modelWorld }) {
    planetBackdrop(scene, { color: '#5a1a8a', bands: ['#7a2ab0', '#3a0a60', '#9a4ad0'], size: 7, pos: [22, 12, -36], glow: '#b07bff' });
    // feste Anzahl (vorher mit der Inselfläche vervielfacht: rund 100 Pflanzen, die Insel war zugewachsen)
    // Leuchtpflanzen in Gruppen um einen leuchtenden Tümpel (Werkstatt-Wunsch „Deko deutlich verbessern“):
    // 9 Gruppen statt 36 einzelner Pflanzen, Pilze zu dritt
    scatter(9, (i) => {
      const g = new THREE.Group(), glow = ['#7aff5a', '#5affd8', '#ff7ae0'][i % 3];
      g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.02, 16), E(glow, 0.5, { transparent: true, opacity: 0.75 })), 0, 0.01, 0));
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + rand(), p = alienPlant(['#3a8a4a', '#2a6a7a'][k % 2], glow, rand);
        p.position.set(Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45);
        p.scale.setScalar(k ? 0.75 : 1.1);
        g.add(p);
      }
      return g;
    }, 0.9, 2, R - 2.6);
    scatter(4, () => {
      const g = new THREE.Group();
      for (let k = 0; k < 3; k++) g.add(at(mushroom(rr(0.4, 0.9) * (k ? 0.7 : 1), ['#5affd8', '#d97aff', '#7aff5a'][k], rand, true), Math.cos(k * 2.1) * 0.3, 0, Math.sin(k * 2.1) * 0.3));
      return g;
    }, 0.6, 2, R - 2.6);
    if (!modelWorld) scatter(5, () => rockMesh(rr(0.3, 0.6), '#3a1a60', rand), 0.4);
    // UFO
    const ufo = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), M('#b8c0cc', { metalness: 0.8, roughness: 0.3, flatShading: false }));
    disk.scale.set(1.3, 0.28, 1.3);
    const cab = at(new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7affd8', transparent: true, opacity: 0.6, roughness: 0.05, emissive: '#2a8a6a', emissiveIntensity: 0.6 })), 0, 0.15, 0);
    ufo.add(disk, cab);
    const lights = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const l = at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), E('#7aff5a', 2.5)), Math.cos(a) * 1.25, -0.02, Math.sin(a) * 1.25);
      ufo.add(l);
      lights.push(l);
    }
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1, 3.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#7aff5a', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.y = -1.75;
    ufo.add(beam);
    ufo.position.set(1.2, 4, -0.8);
    root.add(ufo);
    anims.push((t) => {
      ufo.rotation.y = t * 0.8;
      ufo.position.y = 4 + Math.sin(t * 1.2) * 0.25;
      lights.forEach((l, i) => (l.material.emissiveIntensity = ((i + Math.floor(t * 6)) % 3 === 0 ? 3 : 0.6)));
    });
  },

  sonne({ put, scatter, rand, rr, root, anims, scene, modelWorld }) {
    const sunBall = planetBackdrop(scene, { color: '#ffd84a', bands: ['#ffb02e', '#fff2a0', '#ff8a1a'], size: 12, pos: [0, 4, -45], glow: '#ff9a2a', emissive: true });
    // Sonnenbögen
    const arcs = [];
    for (let i = 0; i < 4; i++) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(rr(0.8, 1.5), 0.13, 8, 24, Math.PI), E(i % 2 ? '#ff8a1a' : '#ff4a00', 1.1));
      const g = group(arc);
      put(g, ...[[2.4, 1.6], [-2.6, 1.2], [1, -3], [-1.6, -2.8]][i]);
      arcs.push(arc);
    }
    anims.push((t) => {
      arcs.forEach((a, i) => (a.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.08)));
      sunBall.rotation.y = t * 0.03;
    });
    if (!modelWorld) scatter(10, () => rockMesh(rr(0.25, 0.6), '#a02a08', rand, E('#c83a08', 0.6)), 0.45);
    scatter(4, () => crystal(rr(0.9, 1.5), '#ffc83a', rand, 1.4), 0.5, 2, R - 2.6); // feste Anzahl (vorher etwa 40)
    const glow = new THREE.PointLight('#ffb02e', 30, 14 * K, 2);
    glow.position.set(0, 3, 0);
    root.add(glow);
  },

  korallenriff({ scatter, rand, rr, root, anims, scene }) {
    lightRays(scene, anims, '#bff8ff', rand);
    const cols = ['#ff7a8a', '#ffb05a', '#ff5fb0', '#b07bff', '#ffe25f'];
    // feste Anzahl: die Korallen wachsen vor allem auf den Riffstöcken (modelWorlds.js), nicht gleichmäßig verstreut
    // weniger, dafür in Korallengärten (Werkstatt-Wunsch „Deko deutlich verbessern, etwas weniger“):
    // je Garten eine große Koralle, eine Hirnkoralle, eine Anemone mit Leuchtspitzen und ein paar Seegräser
    scatter(5, (i) => {
      const g = new THREE.Group();
      g.add(coral(cols[i % cols.length], rand));
      g.add(at(brainCoral(['#ff9a7a', '#d87aff', '#7ad8a0'][i % 3], rand), 0.7, 0, 0.2));
      const fan = at(new THREE.Mesh(new THREE.CircleGeometry(0.55, 10, 0, Math.PI), M(cols[(i + 2) % cols.length], { side: THREE.DoubleSide })), -0.55, 0.02, -0.2);
      fan.rotation.y = rand() * Math.PI;
      g.add(fan);
      for (let k = 0; k < 4; k++) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), E(['#5affd8', '#ff7ae0', '#ffe25f'][k % 3], 1.5)), Math.cos(k * 1.6) * 0.45, 0.08, Math.sin(k * 1.6) * 0.45 + 0.4));
      return g;
    }, 1.0, 2, R - 2.6);
    scatter(4, (i) => coral(cols[(i + 3) % cols.length], rand), 0.6, 2, R - 2.6);
    scatter(4, () => seaweed(rand() < 0.5 ? '#2f8a5a' : '#4aa86a', rand, anims), 0.3, 2, R - 2.6);
    // Riesenmuscheln mit leuchtender Perle
    scatter(3, () => {
      const g = new THREE.Group();
      g.add(scallop(['#c8e8ff', '#ffd8e8', '#e8d0ff'][Math.floor(rand() * 3)], 0.8));
      g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), E('#fff6fa', 1.6)), 0, 0.22, 0));
      return g;
    }, 0.6, 2, R - 2.6);
    fishSchool(root, anims, rand, ['#ffb02e', '#5fd3ff', '#ff5fb0', '#ffe25f'], 9);
  },

  muschelland({ scatter, rand, rr, root, anims, scene, put }) {
    lightRays(scene, anims, '#e0fbff', rand);
    put(scallop('#ffc8d8', 1.2), -1.2, -0.6);
    // feste Anzahl (vorher mit der Inselfläche vervielfacht: über 120 Muscheln und Seesterne)
    // weniger, dafür in kleinen Gruppen (Werkstatt-Wunsch „Deko deutlich verbessern“): je eine Muschel, eine
    // Schnecke und zwei Seesterne auf einem hellen Sandfleck
    scatter(7, (i) => {
      const g = new THREE.Group();
      g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 0.02, 16), M('#fbeedc')), 0, 0.01, 0));
      g.add(at(scallop(['#ffd8b0', '#ffe8f0', '#e8d0ff'][i % 3], rr(0.5, 0.7)), 0, 0, 0));
      g.add(at(conch(['#ffb08a', '#f2d0b0', '#ffc8e0'][i % 3], rand), 0.5, 0, 0.3));
      for (let k = 0; k < 2; k++) g.add(at(starfish(['#ff7a4a', '#ff5f8a', '#ffb02e'][(i + k) % 3]), -0.45 + k * 0.2, 0.02, -0.35 + k * 0.6));
      return g;
    }, 1.0, 2, R - 2.6);
    scatter(4, () => seaweed('#3a9a6a', rand, anims), 0.3, 2, R - 2.6);
    fishSchool(root, anims, rand, ['#ffd0e8', '#bff0ff', '#ffe25f'], 6);
  },

  atlantis({ put, scatter, rand, rr, root, anims, scene, reserve }) {
    lightRays(scene, anims, '#9ff3f0', rand);
    // Tempel
    const temple = new THREE.Group();
    temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 2.2), M('#e8eef2')), 0, 0.12, 0));
    temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.2, 1.9), M('#dfe7ec')), 0, 0.35, 0));
    for (const x of [-1.1, -0.37, 0.37, 1.1])
      for (const z of [-0.75, 0.75]) temple.add(at(column(1.6, '#f2f6f8'), x, 0.45, z));
    temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.22, 2.1), M('#e8eef2')), 0, 2.45, 0));
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.9, 3), M('#d8e4ea'));
    roof.rotation.set(0, 0, Math.PI / 2);
    roof.scale.set(1, 1, 0.5);
    roof.position.y = 2.9;
    temple.add(roof);
    // Schmuck (Werkstatt-Wunsch „alles verbessern“): goldene Dachkante, Statuen an den Ecken, leuchtende Stufen
    temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 2.2), M('#ffcf4a', { metalness: 0.7, roughness: 0.3 })), 0, 2.58, 0));
    // mehr Details (Werkstatt-Wunsch): Cella mit leuchtender Tür zwischen den Säulen, drei Stufen davor,
    // goldene Spitzen auf den Giebeln, Fries mit leuchtenden Runen
    temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.6, 0.9), M('#e2eaee')), 0, 1.25, 0));
    temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.04), E('#5affd8', 1.0)), 0, 0.95, 0.47));
    for (let k = 0; k < 3; k++) temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.6 - k * 0.3, 0.12, 0.3), M('#f2f6f8')), 0, 0.06 + k * 0.12, 1.25 - k * 0.15));
    for (const x of [-1.45, 0, 1.45]) temple.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 6), M('#ffcf4a', { metalness: 0.7 })), x, x ? 2.75 : 3.55, 0));
    for (let k = 0; k < 9; k++) temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), E('#7affee', 0.9)), -1.2 + k * 0.3, 2.45, 1.06));
    for (const [x, z] of [[-1.35, 1.0], [1.35, 1.0]]) {
      temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.35), M('#e8eef2')), x, 0.6, z + 0.3));
      temple.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.6, 8), M('#f2f6f8')), x, 1.05, z + 0.3));
      temple.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#f2f6f8')), x, 1.45, z + 0.3));
    }
    temple.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.04, 0.06), E('#5affd8', 1.2)), 0, 0.46, 0.96));
    reserve(-1.4, -1.6, 1.9);
    put(temple, -1.4, -1.6, { rot: false });
    temple.rotation.y = 0.5;
    // goldene Kuppel
    const d = dome(1.1, '#9ff3f0', '#c8a040');
    const spire = at(new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.3, 8), E('#ffd76a', 1.2, { metalness: 0.8 })), 0, 0.65, 0);
    d.add(spire);
    reserve(2.2, 1.4, 1.6);
    // Säulentrommel unter der Kuppel
    const drum = new THREE.Group();
    drum.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.25, 20), M('#e8eef2')), 0, 0.12, 0));
    for (let k = 0; k < 8; k++) drum.add(at(column(1.1, '#f2f6f8'), Math.cos((k / 8) * Math.PI * 2) * 1.15, 0.25, Math.sin((k / 8) * Math.PI * 2) * 1.15));
    drum.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 20), M('#e8eef2')), 0, 1.45, 0));
    put(drum, 2.2, 1.4, { rot: false });
    put(d, 2.2, 1.4, { rot: false, sink: -1.55 });
    anims.push((t) => (spire.material.emissiveIntensity = 1 + Math.sin(t * 2) * 0.5));
    // feste Anzahl (vorher mit der Inselfläche vervielfacht: ein Wald aus Säulenstümpfen)
    scatter(5, () => {
      const c = column(rr(0.5, 1.3), '#e8eef2', true);
      c.rotation.z = (rand() - 0.5) * 0.3;
      return c;
    }, 0.5, 2, R - 2.6);
    scatter(5, () => seaweed('#2f8a6a', rand, anims), 0.3, 2, R - 2.6);
    scatter(5, (i) => coral(['#ff7a8a', '#ffb05a'][i % 2], rand), 0.5, 2, R - 2.6);
    fishSchool(root, anims, rand, ['#ffd76a', '#9ff3f0'], 6);
  },
};

// Bausteine für spawnTown.js
const KIT = {
  M, E, at, group, canvasTex, dotTex, signBoard, column, lamp, chest, bench, roundTree, bush, flower, flowerPatch, crystal,
  portalArch, leaderboard, rankRows, coinStatue, indexBook, codesTerminal, eggIcon, potionIcon, dome,
};
