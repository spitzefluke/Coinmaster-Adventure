// Der Spawn als große Münzstadt mit viel Platz für die Spieler.
//
// Aufbau von innen nach außen (Einheiten, 1 Einheit = 8 Studs; Maße für Radius 24, bei größerer Insel rückt alles mit S = R / 24
// nach außen):
//   Marktplatz (bis 8,5)   weite, freie Fläche: Brunnen in der Mitte, vier Spawn-Pads, Bänke am Rand
//   Läden-Ring (um 12)     Läden, Münzindex und Ranglisten mit breiten Gassen dazwischen
//   Ringstraße (14,8–16,4) breiter Rundweg um die Innenstadt
//   Äußerer Ring (um 19)   Portal-Hallen, Obby-Turm, Spielbereiche und ein Pavillon
//   Stadtmauer (23,1)      mit acht Türmen
// Vier Boulevards (3 Einheiten breit) führen vom Platz zu den Portal-Hallen und zum Obby-Turm.
//
// Wird von worldFactory.js aufgerufen; die Bausteine (Materialien, Schilder, Portale …) kommen
// über K herein, damit es keine Kreis-Importe gibt. Alles, was man im Spiel antippen kann, trägt
// userData.area (siehe AREA_ACTIONS in spiel/js/main.js).

import { portalDesign } from './portalDesigns.js';
import { shopKit, eggShop, potionShop, robuxShop, bagShop, chestShop, auraShop, questSpot, boardsSpot, eventSpot } from './spawnShops.js';
import * as THREE from 'three';

const TAU = Math.PI * 2;
const deg = (d) => (d * Math.PI) / 180;
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];

// Maße der Stadt bei Inselradius 24; buildSpawnTown rückt sie mit der Insel nach außen (S = R / 24),
// die Gebäude selbst behalten ihre Größe: eine größere Insel gibt mehr Freiraum dazwischen
// Strenge Ringe (Werkstatt-Wunsch, Lageplan): Platz bis 11,3 · Läden-Ring 12,3–19,7 (Mitte 17,3, mittig zwischen Platz
// und Ringstraße) · Ringstraße 20,8–22,7 ·
// Außenring ab 23,5 mit Portal-Hallen (Mitte 30,4) und Ranglisten · Mauer bei R − 0,9 (Werte × S = 4/3)
const BASE = { PLAZA: 8.5, SHOP_R: 13, RING_IN: 15.6, RING_OUT: 17.0, OUTER_R: 23.0, HALL_R: 23.25, WALK_PLAZA: 7.1 };
const ROAD_W = 3.0; // Breite der Boulevards

export function buildSpawnTown(ctx, K) {
  const { put, reserve, free, root, anims, rand, rr, scatter, height, shared, scene, lights, R } = ctx;
  const { M, E, at, signBoard, column, lamp, chest, bench, roundTree, bush, flowerPatch, crystal, portalArch, leaderboard, rankRows, coinStatue, indexBook, codesTerminal, eggIcon, potionIcon, canvasTex, dotTex } = K;
  const y0 = height(0, 0);
  // Maßstab der Stadt bleibt bei Radius 32 (S = 4/3): die größere Insel (40) gibt dem Außenring mehr Platz
  const S = Math.min(R / 24, 4 / 3);
  const PLAZA = BASE.PLAZA * S; // Radius des Marktplatzes
  const SHOP_R = BASE.SHOP_R * S; // Mitte der Läden
  const RING_IN = BASE.RING_IN * S, RING_OUT = RING_IN + (BASE.RING_OUT - BASE.RING_IN) * Math.min(S, 1.25), RING_MID = (RING_IN + RING_OUT) / 2; // Ringstraße
  const OUTER_R = BASE.OUTER_R * S; // Spielbereiche im äußeren Ring
  const HALL_R = BASE.HALL_R * S; // Portal-Hallen
  const WALK_PLAZA = BASE.WALK_PLAZA * S; // Rundweg der Spaziergänger am Platzrand
  const WR = R - 0.9; // Stadtmauer
  const areas = (shared.areas = []);
  const lampMats = []; // leuchten nachts heller
  const addArea = (id, name, x, z) => areas.push({ id, name, pos: new THREE.Vector3(x, y0, z) });
  // Objekt bei Winkel/Radius aufstellen, Vorderseite (+z) zur Stadtmitte
  const placeAt = (obj, a, r, d = 1.6, face = true) => {
    const [x, z] = polar(a, r);
    reserve(x, z, d);
    const o = put(obj, x, z, { rot: false });
    if (face) o.lookAt(0, o.position.y, 0);
    return o;
  };

  // ── Pflaster ──
  const cobble = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b8ad98';
    g.fillRect(0, 0, w, h);
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const off = y % 2 ? 16 : 0;
        const v = 200 + Math.floor(rnd() * 40);
        g.fillStyle = `rgb(${v},${v - 10},${v - 28})`;
        g.beginPath();
        g.roundRect(x * 32 + off - 14 + 2, y * 32 + 2, 28, 28, 7);
        g.fill();
      }
  }, { repeat: [22, 22] });
  const cobbleM = new THREE.MeshStandardMaterial({ map: cobble, color: '#ffffff', roughness: 0.85 });
  const plaza = at(new THREE.Mesh(new THREE.CylinderGeometry(PLAZA, PLAZA, 0.08, 72), cobbleM), 0, y0 + 0.04, 0);
  plaza.userData.rbx = { color: '#d2c8b4' };
  plaza.receiveShadow = true;
  root.add(plaza);
  reserve(0, 0, PLAZA + 0.3); // der Platz bleibt frei: keine Streu-Deko, keine Modelle
  // Schmuckringe im Pflaster: innen um den Brunnen und außen vor den Bänken
  for (const [r0, r1, c] of [[3.1 * S, 3.1 * S + 0.25, '#c8a86a'], [6.3 * S, 6.3 * S + 0.3, '#b89a5e']]) {
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96), M(c, { roughness: 0.6 }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y0 + 0.085;
    m.userData.rbx = { color: c };
    root.add(m);
  }
  const streetM = new THREE.MeshStandardMaterial({ map: cobble, color: '#e8e0d0', roughness: 0.85 });
  // Wege (Werkstatt-Wunsch): Randsteine, Querbänder und Rauten im Pflaster, zu den Portal-Hallen zwei leuchtende
  // Linien in der Farbe des Planeten, am Platzrand ein Wegweiser je Boulevard
  const planetColor = {};
  for (const p of ctx.portals || []) planetColor[p.world.planet] ??= p.color;
  const BLVD = [
    { name: 'Sternentor', sub: 'Planet 5–7 · nach der Supernova', glow: planetColor.p5 || '#c98bff', planet: 'gem' },
    { name: 'Heimatplanet', sub: 'Planet 1 · 7 Welten · mit Moneten', glow: planetColor.p1 || '#5fd38d', planet: 'earth' },
    { name: 'Raketenstart', sub: 'Planet 2 · ab 1 Wiedergeburt', glow: planetColor.p2 || '#8a9cff', planet: 'ringed' },
    { name: 'Tiefsee & Himmel', sub: 'Planet 3 ab 3 · Planet 4 ab 6 Wiedergeburten', glow: planetColor.p3 || '#5ad1ff', planet: 'water' },
  ];
  function roadDecor(a, r0, len, mid, k) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const at2 = (d, o) => [ca * d - sa * o, sa * d + ca * o];
    const flat = (w, h, dd, mat, d, o, y, rot = 0) => {
      const [x, z] = at2(d, o);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mat);
      m.position.set(x, y0 + y, z);
      m.rotation.y = -a + rot;
      root.add(m);
      return m;
    };
    const curb = M('#a89e8c'), band = M('#c8b48a'), inlay = M('#c8a040', { metalness: 0.4, roughness: 0.5 });
    for (const sg of [-1, 1]) flat(len, 0.12, 0.2, curb, mid, sg * (ROAD_W / 2 + 0.08), 0.06);
    for (let d = r0 + 0.9; d < r0 + len - 0.4; d += 1.8) flat(0.22, 0.08, ROAD_W - 0.3, band, d, 0, 0.04);
    for (let d = r0 + 1.8; d < r0 + len - 0.8; d += 3.6) flat(0.55, 0.085, 0.55, inlay, d, 0, 0.045, Math.PI / 4);
    const b = BLVD[k];
    if (b.glow) {
      const g = E(b.glow, 1.2);
      lampMats.push(g);
      for (const sg of [-1, 1]) flat(len - 0.6, 0.09, 0.1, g, mid, sg * 0.75, 0.045);
    }
    // Großer Wegweiser am Platzrand (Werkstatt-Wunsch: statt der Schilder an den Hallen): Steinsockel, zwei Pfosten, große
    // Tafel in der Planetenfarbe mit Name und Bedingung, darüber der Planet als Kugel, Pfeil zur Halle
    const [px, pz] = at2(PLAZA + 0.7, ROAD_W / 2 + 1.0);
    const post = new THREE.Group();
    const glowC = b.glow || '#ffe7a8';
    post.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 0.7), M('#a89e8c')), 0, 0.15, 0));
    post.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.5), M('#c8bca4')), 0, 0.36, 0));
    for (const sxp of [-1, 1]) post.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), M('#5a3a22')), sxp * 0.95, 1.4, 0));
    const frame = at(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 0.1), M(glowC, { roughness: 0.5 })), 0, 1.85, 0);
    post.add(frame);
    const sign = signBoard(b.name, { w: 2.1, h: 0.75, bg: '#221a2c', fg: glowC, sub: b.sub });
    sign.position.set(0, 1.85, 0.07);
    post.add(sign);
    const back = signBoard(b.name, { w: 2.1, h: 0.75, bg: '#221a2c', fg: glowC, sub: b.sub });
    back.position.set(0, 1.85, -0.07);
    back.rotation.y = Math.PI;
    post.add(back);
    // Planet obendrauf
    const pm = M(glowC, { roughness: 0.4, emissive: glowC, emissiveIntensity: 0.35 });
    const planet = at(new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), pm), 0, 2.72, 0);
    post.add(planet);
    if (b.planet === 'ringed') post.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 6, 20), M('#ffe7a8')), 0, 2.72, 0)).children.at(-1).rotation.x = 1.2;
    if (b.planet === 'earth') post.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), M('#3a8fd1')), 0.12, 2.8, 0.18));
    if (b.planet === 'water') post.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), M('#ffffff', { roughness: 1 })), -0.16, 2.86, 0.16));
    if (b.planet === 'gem') {
      planet.geometry = new THREE.OctahedronGeometry(0.36, 0);
      planet.userData.rbx = { facets: true };
    }
    post.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 6), M('#5a3a22')), 0, 2.4, 0));
    // Pfeil zur Halle (seitlich, zeigt den Boulevard entlang)
    const arrow = at(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 4), E(glowC, 1.1)), 1.35, 1.85, 0);
    arrow.rotation.z = -Math.PI / 2;
    post.add(arrow);
    const sl = E(glowC, 1.2);
    lampMats.push(sl);
    for (const sxp of [-1, 1]) post.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), sl), sxp * 0.95, 2.58, 0));
    post.position.set(px, y0, pz);
    post.rotation.y = Math.atan2(-ca, -sa); // Tafel zum Platz, Pfeil zeigt nach außen
    root.add(post);
    reserve(px, pz, 1.2);
  }

  // vier Boulevards: zu den vier Portal-Hallen (Sternentor statt Obby-Turm)
  const roadEnd = HALL_R - 2.2;
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU, r0 = PLAZA - 0.3, len = roadEnd - r0, mid = r0 + len / 2;
    const road = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, ROAD_W), streetM);
    road.position.set(Math.cos(a) * mid, y0 + 0.035, Math.sin(a) * mid);
    road.rotation.y = -a;
    road.userData.rbx = { color: '#d8cfbc' };
    root.add(road);
    for (let d = PLAZA; d < roadEnd; d += 0.7) reserve(Math.cos(a) * d, Math.sin(a) * d, ROAD_W / 2 + 0.2);
    roadDecor(a, r0, len, mid, k);
    // Laternen am Rand mit Lichterketten
    let prev = null;
    for (let d = PLAZA + 1.0; d < roadEnd - 0.5; d += 2.6)
      for (const side of [-1, 1]) {
        const off = ROAD_W / 2 + 0.35;
        const x = Math.cos(a) * d - Math.sin(a) * side * off, z = Math.sin(a) * d + Math.cos(a) * side * off;
        const l = put(lamp(), x, z, { rot: false });
        l.traverse((o) => o.isMesh && o.material.emissiveIntensity > 1 && lampMats.push(o.material));
        if (side === 1) {
          if (prev) stringLights(prev, l.position.clone().add(new THREE.Vector3(0, 1.4, 0)));
          prev = l.position.clone().add(new THREE.Vector3(0, 1.4, 0));
        }
      }
  }
  // Ringstraße
  const ring = new THREE.Mesh(new THREE.RingGeometry(RING_IN, RING_OUT, 128), streetM);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = y0 + 0.03;
  ring.userData.rbx = { color: '#d8cfbc' };
  root.add(ring);
  for (let i = 0; i < 180; i++) reserve(...polar((i / 180) * TAU, RING_MID), (RING_OUT - RING_IN) / 2 + 0.15);
  // Randsteine an der Ringstraße und ein Mosaikstern auf dem Platz (Werkstatt-Wunsch: Wege mit Mustern)
  for (const [r0, r1] of [[RING_IN - 0.18, RING_IN], [RING_OUT, RING_OUT + 0.18]]) {
    const c = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160), M('#a89e8c'));
    c.rotation.x = -Math.PI / 2;
    c.position.y = y0 + 0.07;
    c.userData.rbx = { color: '#a89e8c' };
    root.add(c);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU, long = i % 2 === 0, r0 = 3.4 * (PLAZA / 8.5), r1 = (long ? 5.6 : 4.6) * (PLAZA / 8.5);
    const m = new THREE.Mesh(new THREE.BoxGeometry(r1 - r0, 0.02, long ? 0.34 : 0.22), M(long ? '#c8a040' : '#5aa8b8', { roughness: 0.5 }));
    m.position.set(Math.cos(a) * (r0 + r1) / 2, y0 + 0.09, Math.sin(a) * (r0 + r1) / 2);
    m.rotation.y = -a;
    root.add(m);
  }

  function stringLights(a, b) {
    const n = 9, cols = ['#ffd76a', '#ff8ac8', '#7ad0ff', '#8cff7a'];
    for (let i = 1; i < n; i++) {
      const k = i / n, p = a.clone().lerp(b, k);
      p.y -= Math.sin(k * Math.PI) * 0.35;
      const m = E(cols[i % cols.length], 1.4);
      lampMats.push(m);
      root.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), m), p.x, p.y, p.z));
    }
  }

  // ── Springbrunnen mit Münzstatue ──
  {
    const g = new THREE.Group();
    const stone = M('#d8d0c0'), trim = M('#c8a040', { metalness: 0.6, roughness: 0.35 });
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.55, 40), stone), 0, 0.27, 0));
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.12, 8, 48), trim), 0, 0.56, 0)).children.at(-1).rotation.x = Math.PI / 2;
    // Wasser knapp über dem Steinbecken (vorher steckte es im massiven Becken und war in Roblox unsichtbar)
    const waterM = M('#4ab0e8', { roughness: 0.1, emissive: '#2a7ab8', emissiveIntensity: 0.35 });
    const water = at(new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.06, 40), waterM), 0, 0.58, 0);
    g.add(water);
    const statue = coinStatue(anims);
    statue.scale.setScalar(0.85);
    statue.position.y = 0.45;
    g.add(statue);
    // obere Schale um die Säule; aus ihr fällt ein Wasservorhang ringsum ins Becken (wie eine Wasserglocke)
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.35, 0.8, 0.3, 24), stone), 0, 1.7, 0));
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.06, 6, 32), trim), 0, 1.86, 0)).children.at(-1).rotation.x = Math.PI / 2;
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.05, 32), waterM), 0, 1.84, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.62, 1.18, 32), M('#aee4ff', { roughness: 0.1, transparent: true, opacity: 0.45, emissive: '#7ad0ff', emissiveIntensity: 0.25 })), 0, 1.15, 0));
    // Fontänen: Tropfen fliegen im Bogen ins Becken
    const drops = [], dropM = M('#bfeaff', { roughness: 0.1, emissive: '#7ad0ff', emissiveIntensity: 0.4, transparent: true, opacity: 0.85 });
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 6; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), dropM);
        d.userData.rbx = { skip: true };
        g.add(d);
        drops.push([d, (j / 8) * TAU, i / 6]);
      }
    anims.push((t) =>
      drops.forEach(([d, a, ph]) => {
        const k = (t * 0.6 + ph) % 1, r = 0.9 + k * 1.2;
        d.position.set(Math.cos(a) * r, 1.4 + Math.sin(k * Math.PI) * 1.3 - k * 0.9, Math.sin(a) * r);
      }),
    );
    // prächtiger (Werkstatt-Wunsch „Platz und Brunnen“): äußeres Becken mit Goldrand, Stufe rundherum, vier
    // Figuren auf dem Rand, die eine Münze hochhalten, acht Wasserstrahlen vom Rand zur Mitte
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.75, 0.18, 48), M('#c8bfa8')), 0, 0.09, 0));
    for (const [r0, r1, h, c] of [[3.35, 3.45, 0.42, '#d8d0c0'], [3.45, 3.5, 0.08, '#c8a040']]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1, h, 48, 1, true), M(c, c === '#c8a040' ? { metalness: 0.6, side: THREE.DoubleSide } : { side: THREE.DoubleSide }));
      ring.position.y = c === '#c8a040' ? 0.46 : 0.21;
      g.add(ring);
      void r0;
    }
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.08, 6, 48), M('#c8a040', { metalness: 0.6 })), 0, 0.44, 0)).children.at(-1).rotation.x = Math.PI / 2;
    g.add(at(new THREE.Mesh(new THREE.RingGeometry(2.62, 3.32, 48), M('#3a8ac8', { roughness: 0.1, emissive: '#1a5a98', emissiveIntensity: 0.3, side: THREE.DoubleSide })), 0, 0.36, 0)).children.at(-1).rotation.x = -Math.PI / 2;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + Math.PI / 4, fig = new THREE.Group();
      fig.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.3, 10), M('#d8d0c0')), 0, 0.15, 0));
      fig.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.75, 10), M('#e8e0d0')), 0, 0.68, 0));
      fig.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M('#e8e0d0')), 0, 1.15, 0));
      fig.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), M('#e8e0d0')), 0.12, 1.3, 0));
      fig.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), M('#ffcf4a', { metalness: 0.7, emissive: '#b8860b', emissiveIntensity: 0.4 })), 0.12, 1.55, 0)).children.at(-1).rotation.x = Math.PI / 2;
      fig.position.set(Math.cos(a) * 3.4, 0.42, Math.sin(a) * 3.4);
      fig.lookAt(0, 0.42, 0);
      g.add(fig);
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + Math.PI / 8;
      g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#c8a040', { metalness: 0.6 })), Math.cos(a) * 3.38, 0.5, Math.sin(a) * 3.38));
    }
    // Brunnen deutlich verbessert (Werkstatt-Wunsch): Mosaik aus blauen und goldenen Fliesen im Becken, Münzen im
    // Wasser, acht Löwenköpfe als Wasserspeier am Rand, Reliefband mit Goldrauten am Becken, Lichtringe auf dem
    // Wasser, vier Laternen auf Sockeln, kleine obere Schale mit Wasserkrone und Goldkugel
    const SKf = shopKit(K, anims, rand);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TAU;
      SKf.box(g, 0.5, 0.02, 0.22, M(k % 2 ? '#2a7ac8' : '#e8c060', k % 2 ? {} : { metalness: 0.5 }), Math.cos(a) * 1.75, 0.6, Math.sin(a) * 1.75, 0, -a, 0);
    }
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4, r = 0.9 + ((k * 37) % 10) / 10 * 1.2;
      SKf.cyl(g, 0.08, 0.08, 0.02, M('#ffcf4a', { metalness: 0.7, roughness: 0.3 }), Math.cos(a) * r, 0.62, Math.sin(a) * r, 10, 0.2 * ((k % 3) - 1), 0, 0.15);
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU, x = Math.cos(a) * 2.55, z = Math.sin(a) * 2.55;
      const lion = SKf.grp(g, x, 0.62, z);
      lion.lookAt(0, 0.62, 0);
      SKf.sph(lion, 0.16, M('#e8c060', { metalness: 0.6, roughness: 0.35 }), 0, 0.05, 0, 10);
      SKf.sph(lion, 0.1, M('#d8b050', { metalness: 0.6 }), 0, 0.02, 0.12, 8);
      SKf.cyl(lion, 0.03, 0.03, 0.08, M('#1a1410'), 0, 0.0, 0.2, 6, Math.PI / 2, 0, 0);
    }
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      SKf.box(g, 0.18, 0.18, 0.04, M(k % 2 ? '#c8a040' : '#3a8ac8', { metalness: k % 2 ? 0.6 : 0 }), Math.cos(a) * 2.62, 0.3, Math.sin(a) * 2.62, 0, -a + Math.PI / 2, Math.PI / 4);
    }
    for (const r of [1.0, 1.7]) {
      const ring = SKf.tor(g, r, 0.025, E('#bff6ff', 0.9, { transparent: true, opacity: 0.6 }), 0, 0.62, 0, TAU, 20, Math.PI / 2, 0, 0);
      SKf.anim(ring, 'pulse', { speed: 1.2 + r * 0.3, amp: 0.6 });
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU, x = Math.cos(a) * 3.95, z = Math.sin(a) * 3.95;
      SKf.box(g, 0.32, 0.5, 0.32, M('#c8bfa8'), x, 0.25, z);
      SKf.cyl(g, 0.04, 0.05, 1.1, M('#3a3440'), x, 1.05, z, 8);
      SKf.box(g, 0.26, 0.32, 0.26, E('#ffe7a8', 1.4), x, 1.7, z);
      SKf.cyl(g, 0.02, 0.2, 0.14, M('#3a3440'), x, 1.93, z, 4, 0, Math.PI / 4, 0);
    }
    SKf.cyl(g, 0.5, 0.25, 0.18, stone, 0, 2.95, 0, 16);
    SKf.tor(g, 0.5, 0.04, trim, 0, 3.04, 0, TAU, 16, Math.PI / 2, 0, 0);
    const crownW = SKf.cyl(g, 0.45, 0.48, 0.05, M('#bfeaff', { transparent: true, opacity: 0.7, emissive: '#7ad0ff', emissiveIntensity: 0.4 }), 0, 3.04, 0, 16);
    SKf.anim(crownW, 'pulse', { speed: 2, amp: 0.3 });
    put(g, 0, 0, { rot: false, sink: -0.08 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + Math.PI / 8, x = Math.cos(a) * 3.3, z = Math.sin(a) * 3.3;
      (shared.emitters = shared.emitters || []).push({ name: 'Wasserstrahl', pos: [x, y0 + 0.6, z], size: [0.1, 0.1, 0.1], colors: ['#d8f4ff', '#9fdcff'], particleSize: 0.12, rate: 18, speed: [2.0, 2.3], lifetime: [0.7, 0.8], spread: [6, 6], direction: 'Top', lightEmission: 0.3, acceleration: [-x * 0.9, -6, -z * 0.9] });
    }
    // in Roblox: Fontäne aus Wasserpartikeln (die Tropfen oben gibt es nur auf der Webseite), dazu Gischt im Becken
    const em = (shared.emitters = shared.emitters || []);
    em.push({ name: 'Fontaene', pos: [0, y0 + 2.75, 0], size: [0.6, 0.2, 0.6], colors: ['#d8f4ff', '#9fdcff'], particleSize: 0.22, rate: 60, speed: [2.2, 2.8], lifetime: [0.9, 1.2], spread: [28, 28], direction: 'Top', lightEmission: 0.3, acceleration: [0, -6, 0] });
    em.push({ name: 'Gischt', pos: [0, y0 + 0.7, 0], size: [3.2, 0.1, 3.2], colors: ['#ffffff', '#d8f4ff'], particleSize: 0.3, rate: 14, speed: [0.2, 0.5], lifetime: [0.6, 1], spread: [60, 60], direction: 'Top', lightEmission: 0.2 });
  }
  // ── Vier Spawn-Pads rund um den Brunnen: neue Spieler verteilen sich auf den ganzen Platz ──
  {
    const padM = M('#3a3046'), ringM = E('#ffd76a', 1.3);
    lampMats.push(ringM);
    for (const d of [45, 135, 225, 315]) {
      const [x, z] = polar(deg(d), 4.8 * S);
      const pad = at(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.14, 32), padM), x, y0 + 0.11, z);
      pad.userData.rbx = { name: 'SpawnLocation', className: 'SpawnLocation' };
      root.add(pad);
      const pr = at(new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 6, 32), ringM), x, y0 + 0.19, z);
      pr.rotation.x = Math.PI / 2;
      root.add(pr);
    }
    // Platz für die Vergleichsfigur neben dem vorderen Pad
    const [fx, fz] = polar(deg(64), 5.0 * S);
    shared.figureSpot = new THREE.Vector3(fx, y0 + 0.08, fz);
    addArea('spawn', 'Marktplatz', 0, 4);
    addArea('wege', 'Wege', ...polar(deg(45), RING_MID)); // Werkstatt-Punkt „Wege“: Blick auf Ringstraße und Boulevard
  }
  // Bänke am Platzrand zum Ausruhen und Treffen
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group();
    for (const x of [-0.55, 0.55]) g.add(at(bench(), x, 0, 0));
    placeAt(g, deg(22.5 + i * 45), 7.75 * S, 0.8);
  }

  // ── Stadtmauer (Werkstatt-Wunsch: echte Burgmauer) ──
  // Mauer aus Steinquadern (drei Töne, Fugen), außen Brustwehr mit Zinnen und Schießscharten, innen ein
  // Wehrgang aus Bohlen; acht hohe Türme mit Zinnenkranz, Spitzdach, Fahne und leuchtenden Fenstern
  {
    const tones = [M('#bdb3a0'), M('#aea490'), M('#c8bfad')], joint = M('#8f8676'), plank = M('#7a5a3a'), slit = M('#2a2420');
    const roofM = M('#b0402e'), warm = E('#ffd98a', 0.9);
    lampMats.push(warm);
    const segs = 96, WH = 2.2, WT = 0.9;
    for (let i = 0; i < segs; i++) {
      const am = ((i + 0.5) / segs) * TAU;
      const len = 2 * WR * Math.sin(Math.PI / segs) + 0.04;
      const [x, z] = polar(am, WR);
      const seg = new THREE.Group();
      seg.add(at(new THREE.Mesh(new THREE.BoxGeometry(len, WH, WT), tones[i % 3]), 0, WH / 2, 0));
      for (const y of [0.55, 1.1, 1.65]) seg.add(at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, 0.02), joint), 0, y, WT / 2 + 0.005));
      seg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.03, WH * 0.9, 0.02), joint), (i % 2 ? 0.25 : -0.25) * len, WH / 2, WT / 2 + 0.005));
      seg.add(at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.4, 0.26), tones[(i + 1) % 3]), 0, WH + 0.2, WT / 2 - 0.13)); // Brustwehr
      seg.add(at(new THREE.Mesh(new THREE.BoxGeometry(len * 0.46, 0.42, 0.28), tones[(i + 2) % 3]), 0, WH + 0.61, WT / 2 - 0.13)); // Zinne
      seg.add(at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, WT - 0.3), plank), 0, WH + 0.04, -0.13)); // Wehrgang
      if (i % 2 === 0) seg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.03), slit), 0, 1.3, WT / 2 + 0.01));
      seg.position.set(x, height(x, z), z);
      seg.rotation.y = -am + Math.PI / 2;
      root.add(seg);
    }
    for (let i = 0; i < 8; i++) {
      const a = deg(i * 45), [x, z] = polar(a, WR);
      const t = new THREE.Group();
      const TH = 4.8;
      t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, TH, 16), tones[i % 3]), 0, TH / 2, 0));
      for (const y of [0.9, 2.2, 3.5]) t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.2 - y * 0.02, 1.2 - y * 0.02, 0.08, 16), joint), 0, y, 0));
      t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.3, 0.3, 16), tones[(i + 1) % 3]), 0, TH + 0.1, 0));
      for (let k = 0; k < 10; k++) {
        const b = (k / 10) * TAU;
        t.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.26), tones[(i + 2) % 3]), Math.cos(b) * 1.3, TH + 0.45, Math.sin(b) * 1.3)).children.at(-1).rotation.y = -b;
      }
      t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.9, 16), tones[i % 3]), 0, TH + 0.7, 0));
      t.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.4, 16), roofM), 0, TH + 2.35, 0));
      t.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), M('#ffd76a', { metalness: 0.7 })), 0, TH + 3.6, 0));
      // leuchtende Fenster auf zwei Etagen (innen und außen), Tür zur Stadt
      for (const [y, side] of [[1.8, 1], [3.2, 1], [1.8, -1], [3.2, -1]]) t.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.06), warm), 0, y, side * 1.3));
      t.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 0.06), M('#5a3a22')), 0, 0.55, 1.33));
      t.add(flag(i % 2 ? '#d9b26a' : '#b0402e', TH + 3.6));
      reserve(x, z, 1.5);
      const o = put(t, x, z, { rot: false });
      o.lookAt(0, o.position.y, 0);
    }
  }
  function flag(c, h) {
    const g = new THREE.Group();
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), M('#6b6478')), 0, h, 0));
    const pivot = new THREE.Group();
    pivot.position.set(0, h + 0.45, 0);
    pivot.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.03), M(c, { side: THREE.DoubleSide })), 0.45, 0, 0));
    g.add(pivot);
    const ph = rand() * 6;
    anims.push((t) => (pivot.rotation.y = Math.sin(t * 2 + ph) * 0.35));
    return g;
  }
  // Dachfläche mit Ziegelreihen (Werkstatt-Wunsch „jedes Gebäude genauer“): die Fläche selbst plus Reihen aus
  // dunkleren Ziegelleisten, parallel zum First, und ein Firstbalken
  function tiledRoof(g, w, d, h, color, { slope = 0.6, rows = 5 } = {}) {
    const dark = M('#' + new THREE.Color(color).offsetHSL(0, 0, -0.08).getHexString()), base = M(color);
    for (const sz of [-1, 1]) {
      const sl = new THREE.Group();
      sl.position.set(0, h + 0.45, sz * d * 0.26);
      sl.rotation.x = sz * slope;
      sl.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.14, d * 0.62), base));
      for (let k = 0; k < rows; k++) sl.add(at(new THREE.Mesh(new THREE.BoxGeometry(w + 0.52, 0.05, 0.06), dark), 0, 0.09, -d * 0.29 + ((k + 0.5) * d * 0.58) / rows));
      g.add(sl);
    }
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.12, 0.16), dark), 0, h + 0.78, 0));
  }
  // Fenster mit Rahmen und Fensterbank an den Seitenwänden (x = ±w/2), warm beleuchtet
  function sideWindows(g, w, d, h, { n = 2, y = 0.55 } = {}) {
    const frame = M('#f4ecdc'), glass = E('#ffe2a0', 0.9);
    lampMats.push(glass);
    for (const sx of [-1, 1])
      for (let k = 0; k < n; k++) {
        const z = -d / 2 + ((k + 0.5) * d) / n, x = sx * (w / 2 + 0.06);
        g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.04, h * 0.32, 0.5), glass), x, h * y, z));
        g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.62), frame), x, h * y + h * 0.17, z));
        g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.66), frame), x + sx * 0.02, h * y - h * 0.17, z));
        g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.32, 0.04), frame), x, h * y, z));
      }
  }
  // Details am Gebäude (Werkstatt-Wunsch „mehr Details überall“): Laternen an der Vorderseite, Blumenkübel,
  // optional ein Steinsockel; w und d in lokalen Einheiten der Gruppe, Vorderseite +z
  function dress(g, w, d, { plinth = false, lanterns = true, planters = true } = {}) {
    if (plinth) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.16, d + 0.4), M('#b8ae9c')), 0, 0.08, 0));
    if (lanterns)
      for (const sx of [-1, 1]) {
        g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 8), M('#3a3446')), sx * (w / 2 + 0.35), 0.8, d / 2 + 0.35));
        const l = E('#ffd98a', 1.2);
        lampMats.push(l);
        g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), l), sx * (w / 2 + 0.35), 1.72, d / 2 + 0.35));
        g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 4), M('#3a3446')), sx * (w / 2 + 0.35), 1.96, d / 2 + 0.35)).children.at(-1).rotation.y = Math.PI / 4;
      }
    if (planters)
      for (const sx of [-1, 1]) {
        const px = sx * (w / 2 + 0.35), pz = d / 2 - 0.4;
        g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.5), M('#9a6a4a')), px, 0.18, pz));
        const f = flowerPatch(['#ff7a9a', '#ffe25f', '#ffffff', '#b07bff'], rand);
        f.position.set(px, 0.36, pz);
        f.scale.setScalar(0.6);
        g.add(f);
      }
  }
  // ── Große Läden (Läden-Ring) ──
  function shopHouse({ name, sub, wall, roof, accent, items, keeper }) {
    const g = new THREE.Group();
    const W = 3.6, D = 3.0, H = 2.6, wallM = M(wall), roofM = M(roof), trimM = M(accent, { metalness: 0.4, roughness: 0.4 });
    // Rück- und Seitenwände, Boden
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, D), M('#a07a50')), 0, 0.06, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.2), wallM), 0, H / 2, -D / 2));
    for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.2, H, D), wallM), (s * W) / 2, H / 2, 0));
    // Vorderseite: großer Eingangsbogen, Schaufenster links und rechts
    for (const s of [-1, 1]) {
      g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, H, 0.2), wallM), s * (W / 2 - 0.25), H / 2, D / 2));
      g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.06), E('#bff6ff', 0.25, { transparent: true, opacity: 0.45, roughness: 0.05 })), s * 1.0, 1.2, D / 2 + 0.02));
      g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.25), trimM), s * 1.0, 0.65, D / 2 + 0.05));
    }
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(W, 0.6, 0.2), wallM), 0, H - 0.3, D / 2));
    // Satteldach mit Ziegelreihen, Fenster an den Seiten, Eckquader aus Stein
    tiledRoof(g, W, D, H, roof);
    void roofM;
    sideWindows(g, W, D, H);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 4; k++) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.26), M(k % 2 ? '#c8bca4' : '#b0a48c')), sx * (W / 2), 0.2 + k * 0.62, sz * (D / 2)));
    // Giebeldreiecke als Stufen
    for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, D * (0.8 - i * 0.26)), wallM), sx * (W / 2), H + 0.14 + i * 0.28, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.0, 0.35), M('#8a5a4a')), W * 0.3, H + 0.8, -0.4));
    // Firstbalken, Fensterrahmen, Blumenkästen unter den Schaufenstern
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.14, 0.18), trimM), 0, H + 0.82, 0));
    for (const s of [-1, 1]) {
      for (const [w, h, dx, dy] of [[0.85, 0.06, 0, 0.53], [0.85, 0.06, 0, -0.53], [0.06, 1.1, -0.42, 0], [0.06, 1.1, 0.42, 0]]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), trimM), s * 1.0 + dx, 1.2 + dy, D / 2 + 0.05));
      for (let k = 0; k < 4; k++) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), M(['#ff7a9a', '#ffe25f', '#ffffff', '#b07bff'][k])), s * 1.0 - 0.3 + k * 0.2, 0.76, D / 2 + 0.08));
    }
    dress(g, W, D, { plinth: true });
    // Leuchtschrift über dem Eingang
    const sign = signBoard(name, { w: 3.0, h: 0.75, bg: accent, fg: '#ffffff', sub });
    sign.material[4].emissiveIntensity = 0.6;
    sign.position.set(0, H + 0.15, D / 2 + 0.16);
    g.add(sign);
    // Innen: Theke, Regale, Verkäufer
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 0.5), M('#8a5a3a')), 0, 0.4, -0.3));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.6), trimM), 0, 0.82, -0.3));
    for (const y of [0.9, 1.6]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 0.4), M('#6b4a2e')), 0, y, -D / 2 + 0.32));
    g.add(at(npc(keeper ?? accent), 0, 0, -0.85));
    if (items) items(g, D);
    return g;
  }

  // Blockfigur (R6-Proportionen, 1 Einheit = 8 Studs)
  function npc(shirt, pants = '#2f3a52', skin = '#f2c8a0') {
    const u = (s) => s / 8, g = new THREE.Group();
    const legs = [-0.5, 0.5].map((x) => {
      const p = new THREE.Group();
      p.position.set(u(x), u(2), 0);
      p.add(at(new THREE.Mesh(new THREE.BoxGeometry(u(1), u(2), u(1)), M(pants)), 0, -u(1), 0));
      g.add(p);
      return p;
    });
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(u(2), u(2), u(1)), M(shirt)), 0, u(3), 0));
    const arms = [-1.5, 1.5].map((x) => {
      const p = new THREE.Group();
      p.position.set(u(x), u(4), 0);
      p.add(at(new THREE.Mesh(new THREE.BoxGeometry(u(1), u(2), u(1)), M(skin)), 0, -u(1), 0));
      g.add(p);
      return p;
    });
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(u(0.62), u(0.62), u(1.2), 14), M(skin)), 0, u(4.6), 0));
    for (const x of [-0.2, 0.2]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(u(0.12), u(0.22), u(0.04)), M('#141018')), u(x), u(4.72), u(0.62)));
    g.userData.legs = legs;
    g.userData.arms = arms;
    return g;
  }

  const shops = [
    { a: 30, id: 'eier', name: 'Eier-Laden', sub: 'Eier für Haustiere', wall: '#fbf3e4', roof: '#e0a030', accent: '#c8801a',
      items: (g, D) => ['#ffd89a', '#b6ff6a', '#9ff0ff', '#fff4cf', '#b49cff', '#ff4058', '#ffe07a'].forEach((c, i) => {
        const e = eggIcon(c);
        e.scale.setScalar(0.42);
        e.position.set(-1.2 + (i % 4) * 0.8, i < 4 ? 0.95 : 1.65, -D / 2 + 0.32);
        g.add(e);
      }) },
    { a: 60, id: 'boosts', name: 'Boost-Labor', sub: 'Glück, EP, Wetter', wall: '#eef0ff', roof: '#5a3ab0', accent: '#7a5ad8',
      items: (g, D) => ['#b07bff', '#7ad0ff', '#7aff8a', '#ffd76a', '#ff8ac8'].forEach((c, i) => {
        const p = potionIcon(c);
        p.scale.setScalar(0.38);
        p.position.set(-1.2 + i * 0.6, 0.94, -D / 2 + 0.32);
        g.add(p);
      }) },
    { a: 120, id: 'robux', name: 'Robux-Palast', sub: 'Angebote & VIP-Pass', wall: '#f2fff6', roof: '#e8c060', accent: '#2aa860', palace: true },
    { a: 150, id: 'haustiere', name: 'Haustier-Hof', sub: 'Ausrüsten & pflegen', wall: '#fff0f6', roof: '#d84a8a', accent: '#d84a8a' },
    { a: 210, id: 'verkaufen', name: 'Verkaufs-Kontor', sub: 'Münzen gegen Moneten', wall: '#fff4e0', roof: '#8a5a3a', accent: '#c8701a',
      items: (g, D) => [[-1, 0.95], [0, 0.95], [1, 0.95], [-0.5, 1.65], [0.5, 1.65]].forEach(([x, y]) => {
        for (let k = 0; k < 4; k++) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), M('#ffcf4a', { metalness: 0.7, roughness: 0.3 })), x, y + k * 0.055, -D / 2 + 0.32));
      }) },
    // Taschen-Laden (Werkstatt-Wunsch „Taschenshop“): Edelstein-Taschen in wachsender Größe im Regal,
    // eine große Tasche mit Diamant vor der Tür
    { a: 150, id: 'taschen', name: 'Taschen-Laden', sub: 'Edelstein-Taschen', wall: '#eaf4ff', roof: '#2a5ab0', accent: '#3a8ae8',
      items: (g, D) => ['#c98a4b', '#8a9aa8', '#e8c060', '#5ad1ff', '#b07bff'].forEach((c, i) => {
        const b = gemBag(c, 0.18 + i * 0.03);
        b.position.set(-1.25 + i * 0.62, i < 5 ? 0.86 : 1.6, -D / 2 + 0.34);
        g.add(b);
      }) },
  ];
  // Edelstein-Tasche: Beutel mit Zugband und Knoten, vorne ein leuchtender Edelstein
  function gemBag(c, s) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(s, 14, 10), M(c, { roughness: 0.8 }));
    body.scale.set(1, 0.9, 0.85);
    body.position.y = s * 0.9;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.32, s * 0.5, s * 0.4, 10), M(c, { roughness: 0.8 }));
    neck.position.y = s * 1.75;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.36, s * 0.36, s * 0.1, 10), M('#e8c060', { metalness: 0.6 }));
    band.position.y = s * 1.62;
    const top = new THREE.Mesh(new THREE.ConeGeometry(s * 0.45, s * 0.4, 8), M(c, { roughness: 0.8 }));
    top.position.y = s * 2.1;
    top.rotation.x = Math.PI;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(s * 0.3, 0), E('#7ae8ff', 0.9));
    gem.position.set(0, s * 0.95, s * 0.82);
    gem.scale.z = 0.5;
    g.add(body, neck, band, top, gem);
    return g;
  }
  // Markthalle (Werkstatt-Wunsch „weniger Gebäude“): Eier-Laden, Boost-Labor, Robux-Palast und Haustier-Hof
  // als vier Theken unter einem Dach; die Bereiche (userData.area) bleiben je Theke erhalten
  // eigenständige Läden (Werkstatt-Wünsche): Ei, Zaubertrank, Robux-Pavillon, Tasche, Schatztruhe; der Haustier-Hof
  // und die Markthalle sind entfernt
  const SK = shopKit(K, anims, rand, { npc, gemBag, eggIcon, potionIcon });
  // Farbe je Laden (Eingang, Weg, Fußmatte)
  const SHOP_TINT = { eier: '#ffcf4a', boosts: '#b07bff', robux: '#3ee08a', taschen: '#5aa8ff', verkaufen: '#e0a040', auras: '#c98bff', quests: '#ff9a5a', event: '#ff8ad8', ranglisten: '#ffd76a' };
  // Vorderkante eines Ladens (Abstand von der Mitte), aus seiner echten Größe: der Laden schaut mit +z zur Stadtmitte
  const frontOf = (house, r) => {
    house.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(house);
    return r - box.max.z;
  };
  // Eingang ohne Taste (Werkstatt-Wunsch: im oder kurz vor dem Laden): leuchtende Fläche direkt an der Tür
  // („Eingang_<id>“), Fußmatte in der Ladenfarbe, zwei Laternen links und rechts; wer draufläuft, betritt den Laden
  const entrance = (id, a, r) => {
    const tint = SHOP_TINT[id] || '#ffcf4a';
    const [x, z] = polar(a, r);
    const g = new THREE.Group();
    g.position.set(x, y0 + 0.03, z);
    g.rotation.y = -a + Math.PI / 2; // lokale +z zeigt nach außen zum Laden
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 1.5), M(tint, { roughness: 0.9 }));
    mat.position.y = 0.0;
    mat.userData.rbx = { noCollide: true };
    g.add(mat);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.04, 24), SK.glass('#fff6d0', 0.5, 0.9));
    disc.position.y = 0.02;
    disc.userData.rbx = { name: 'Eingang_' + id, noCollide: true };
    g.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 6, 24), E(tint, 1.4));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;
    ring.userData.rbx = { segs: 24, noCollide: true };
    g.add(ring);
    SK.anim(ring, 'pulse', { speed: 2, amp: 0.5 });
    // Pfeil zur Tür
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 4), E('#fff3c4', 1.1));
    arrow.position.set(0, 0.07, 0.1);
    arrow.rotation.x = Math.PI / 2;
    arrow.userData.rbx = { noCollide: true };
    g.add(arrow);
    // Laternen links und rechts der Tür
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.5, 8), M('#3a3446'));
      post.position.set(sx * 1.15, 0.75, 0.35);
      g.add(post);
      const lampM = E(tint, 1.3);
      lampMats.push(lampM);
      const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.24), lampM);
      lampBox.position.set(sx * 1.15, 1.6, 0.35);
      g.add(lampBox);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 4), M('#3a3446'));
      cap.position.set(sx * 1.15, 1.84, 0.35);
      cap.rotation.y = Math.PI / 4;
      g.add(cap);
    }
    root.add(g);
    reserve(x, z, 1.2);
  };
  // Weg vom Platz bis zur Tür (Werkstatt-Wunsch: Wege mit den Läden verbinden): Pflaster mit Randsteinen, ein Band in
  // der Ladenfarbe in der Mitte und ein Medaillon am Platzrand
  const shopPaths = [];
  const shopPath = (id, a, rDoor, rFrom) => {
    const tint = SHOP_TINT[id] || '#c8a040';
    const r0 = rFrom ?? PLAZA - 0.25, len = rDoor - r0;
    if (len < 0.4) return;
    const mid = r0 + len / 2, W = 1.7;
    const ca = Math.cos(a), sa = Math.sin(a);
    const flat = (w, h, d, mat, along, off, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(ca * along - sa * off, y0 + y, sa * along + ca * off);
      m.rotation.y = -a;
      m.userData.rbx = { noCollide: true };
      root.add(m);
      return m;
    };
    const p = flat(len, 0.06, W, streetM, mid, 0, 0.035);
    p.userData.rbx = { color: '#d8cfbc', noCollide: true };
    for (const sg of [-1, 1]) flat(len, 0.1, 0.14, M('#a89e8c'), mid, sg * (W / 2 + 0.06), 0.05);
    flat(len, 0.07, 0.22, M(tint, { roughness: 0.6 }), mid, 0, 0.04);
    for (let d = r0 + 0.6; d < rDoor - 0.3; d += 1.1) flat(0.34, 0.075, 0.34, M('#e8dcc0', { roughness: 0.5 }), d, 0, 0.045).rotation.y = -a + Math.PI / 4;
    // Medaillon am Platzrand
    const med = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 20), M(tint, { roughness: 0.5, metalness: 0.3 }));
    med.position.set(ca * (r0 - 0.35), y0 + 0.09, sa * (r0 - 0.35));
    if (rFrom == null) root.add(med);
    for (let d = r0; d <= rDoor; d += 0.6) reserve(ca * d, sa * d, W / 2 + 0.2);
    shopPaths.push(a);
  };
  const SHOPS = [[eggShop, 30, 'eier', 'Eier-Laden'], [potionShop, 60, 'boosts', 'Boost-Labor'], [robuxShop, 120, 'robux', 'Robux-Shop'], [bagShop, 150, 'taschen', 'Taschen-Laden'], [chestShop, 210, 'verkaufen', 'Verkaufen'], [auraShop, 240, 'auras', 'Aura-Tempel']]; // gleichmäßige Plätze: je zwei Bereiche pro Viertel bei 30°/60° nach jedem Boulevard
  for (const [make, d, id, name] of SHOPS) {
    const house = make(SK);
    house.scale.setScalar(0.95); // Werkstatt-Wunsch „alle Läden kleiner“ (vorher 1,15)
    const front = frontOf(house, SHOP_R);
    const o = placeAt(house, deg(d), SHOP_R, 2.9);
    o.userData.area = id;
    addArea(id, name, ...polar(deg(d), SHOP_R - 2.8));
    // Eingang direkt vor der Vorderkante, Weg vom Platz bis dorthin
    entrance(id, deg(d), front - 0.75);
    shopPath(id, deg(d), front - 0.75);
    // Funken aus dem Eier-Laden
    if (house.userData.sparks) {
      o.updateMatrixWorld(true);
      const w = o.localToWorld(new THREE.Vector3(...house.userData.sparks));
      (shared.emitters ||= []).push({ name: 'Eifunken', keep: true, pos: [w.x, w.y, w.z], size: [1.2, 0.2, 1.2], colors: ['#fff3b0', '#ffcf4a'], particleSize: 0.12, sizeEnd: 0.02, rate: 6, speed: [0.6, 1.2], lifetime: [1.6, 2.6], spread: [25, 25], direction: 'Top', lightEmission: 1, acceleration: [0, 0.4, 0] });
    }
    // Dampf aus dem Zaubertrank
    if (house.userData.steam) {
      o.updateMatrixWorld(true);
      const w = o.localToWorld(new THREE.Vector3(...house.userData.steam));
      (shared.emitters ||= []).push({ name: 'Trankdampf', keep: true, texture: 'smoke', pos: [w.x, w.y, w.z], size: [0.5, 0.1, 0.5], colors: ['#e8d8ff', '#b07bff'], particleSize: 0.5, sizeEnd: 1.6, rate: 4, speed: [0.5, 0.9], lifetime: [2.5, 4], spread: [12, 12], direction: 'Top', lightEmission: 0.4, transparency: [[0, 1], [0.15, 0.35], [1, 1]] });
    }
  }
  // Event-Baufläche (Werkstatt-Wunsch „einfach nur ein leerer Baubereich mit dem Schild“)
  {
    const ev = eventSpot(SK);
    ev.scale.setScalar(0.62); // so groß wie ein Laden (Werkstatt-Wunsch „Event kleiner im Läden-Ring“)
    shopPath('event', deg(330), frontOf(ev, SHOP_R));
    const o = placeAt(ev, deg(330), SHOP_R, 2.8);
    o.userData.area = 'event';
    addArea('event', 'Event-Baufläche', ...polar(deg(330), SHOP_R - 2.8));
  }
  function marketHall(list) {
    const g = new THREE.Group();
    const HW = 10.4, HD = 5.0, HH = 3.4;
    const stone = M('#e8dfcc'), stoneD = M('#c8bca4'), roofM = M('#b0402e'), gold = M('#e8c060', { metalness: 0.6, roughness: 0.35 });
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(HW, 0.18, HD), M('#cfc4ae')), 0, 0.09, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(HW, HH, 0.3), stone), 0, HH / 2, -HD / 2));
    for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.3, HH, HD), stone), (sx * HW) / 2, HH / 2, 0));
    // Arkaden vorne: Säulen mit Bögen
    for (let i = 0; i <= 4; i++) {
      const x = -HW / 2 + 0.3 + (i * (HW - 0.6)) / 4;
      g.add(at(column(HH - 0.4, '#efe8db'), x, 0.18, HD / 2 - 0.1));
    }
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(HW + 0.2, 0.5, 0.35), stoneD), 0, HH - 0.05, HD / 2 - 0.1));
    // Satteldach mit Ziegelreihen, Gesims und Laterne obenauf; Fenster in den Seitenwänden, Stufen vorne,
    // Schachbrettboden aus hellen und dunklen Platten
    const roofG = new THREE.Group();
    roofG.position.y = 0.3;
    tiledRoof(roofG, HW + 0.1, HD, HH, '#b0402e', { slope: 0.55, rows: 6 });
    g.add(roofG);
    void roofM;
    sideWindows(g, HW, HD, HH, { n: 2 });
    for (let k = 0; k < 3; k++) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(HW * 0.6, 0.1, 0.35), M('#d8cfbc')), 0, 0.05 + k * 0.06, HD / 2 + 0.55 - k * 0.15));
    for (let ix = 0; ix < 10; ix++) for (let iz = 0; iz < 4; iz++) if ((ix + iz) % 2) g.add(at(new THREE.Mesh(new THREE.BoxGeometry((HW - 0.6) / 10, 0.02, (HD - 0.6) / 4), M('#9a8a72')), -HW / 2 + 0.3 + ((ix + 0.5) * (HW - 0.6)) / 10, 0.19, -HD / 2 + 0.3 + ((iz + 0.5) * (HD - 0.6)) / 4));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.2), stone), 0, HH + 1.75, 0));
    g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.9, 4), roofM), 0, HH + 2.6, 0)).children.at(-1).rotation.y = Math.PI / 4;
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), gold), 0, HH + 3.15, 0));
    const big = signBoard('Markthalle', { w: 4.2, h: 0.8, bg: '#7a2a1e', fg: '#ffe7a8', sub: 'Eier · Boosts · Robux · Haustiere' });
    big.position.set(0, HH + 0.55, HD / 2 + 0.12);
    g.add(big);
    // Theken
    const stalls = [];
    list.forEach((sh, i) => {
      const st = new THREE.Group();
      const x = -HW / 2 + 1.3 + (i * (HW - 2.6)) / (list.length - 1 || 1);
      st.position.set(x, 0.18, -0.6);
      const acc = M(sh.accent, { metalness: 0.3, roughness: 0.5 });
      st.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 0.6), M('#8a5a3a')), 0, 0.4, 0.5));
      st.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.7), acc), 0, 0.84, 0.5));
      for (const y of [0.9, 1.6]) st.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.4), M('#6b4a2e')), 0, y, -0.6));
      // gestreifte Markise in der Ladenfarbe
      for (let k = 0; k < 5; k++) {
        const aw = at(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 1.0), k % 2 ? acc : M('#ffffff')), -0.88 + k * 0.44, 1.95, 0.75);
        aw.rotation.x = 0.35;
        st.add(aw);
      }
      const sg = signBoard(sh.name, { w: 2.0, h: 0.5, bg: sh.accent, fg: '#ffffff', sub: sh.sub });
      sg.position.set(0, 2.45, 0.3); // unter dem Arkadenbalken, von vorne zu lesen
      st.add(sg);
      st.add(at(npc(sh.keeper ?? sh.accent), 0, 0, -0.15));
      if (sh.items) {
        const it = new THREE.Group();
        sh.items(it, 1.84);
        it.scale.setScalar(0.78);
        it.position.z = -0.25;
        st.add(it);
      }
      if (sh.palace) {
        const d = K.dome(0.75, '#ffe7a0', '#c8a040');
        d.position.set(0, 3.3, -0.3);
        st.add(d);
      }
      if (sh.id === 'haustiere')
        for (let k = 0; k < 3; k++) {
          const pp = pet(['#c98a4b', '#a3a3ad', '#ffd23f'][k]);
          pp.position.set(-0.6 + k * 0.6, 0, 1.4);
          st.add(pp);
        }
      // Warenkisten und Körbe neben der Theke
      for (const sx of [-1, 1]) {
        st.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.4), M('#8a6440')), sx * 1.15, 0.15, 0.9));
        for (let k = 0; k < 3; k++) st.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), M([sh.accent, '#ffd76a', '#ffffff'][k])), sx * 1.15 + (k - 1) * 0.12, 0.36, 0.9));
      }
      st.userData.area = sh.id;
      g.add(st);
      stalls.push([st, sh]);
    });
    dress(g, HW, HD, { plinth: true });
    // Laternen zwischen den Arkadensäulen
    for (let i = 0; i < 4; i++) {
      const lx = -HW / 2 + 0.3 + ((i + 0.5) * (HW - 0.6)) / 4, l = E('#ffd98a', 1.2);
      lampMats.push(l);
      g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5), M('#3a3446')), lx, HH - 0.5, HD / 2 - 0.1));
      g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), l), lx, HH - 0.82, HD / 2 - 0.1));
    }
    const o = placeAt(g, deg(45), SHOP_R, 5.4);
    o.updateMatrixWorld(true);
    for (const [st, sh] of stalls) {
      const w = st.localToWorld(new THREE.Vector3(0, 0, 2.2));
      addArea(sh.id, sh.name, w.x, w.z);
    }
  }
  // Kleines Block-Haustier, hüpft
  function pet(c) {
    const g = new THREE.Group();
    const b = at(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.42), M(c)), 0, 0.2, 0);
    const h = at(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.26), M(c)), 0, 0.42, 0.2);
    for (const x of [-0.09, 0.09]) h.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.02), M('#141018')), x, 0.02, 0.135));
    for (const x of [-0.1, 0.1]) h.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.05), M(c)), x, 0.18, -0.03));
    g.add(b, h);
    const ph = rand() * 6;
    anims.push((t) => (g.children.forEach((m) => (m.position.y = (m === h ? 0.42 : 0.2) + Math.abs(Math.sin(t * 4 + ph)) * 0.08))));
    return g;
  }

  // ── Ranglisten: vier Tafeln (Münzindex-Bibliothek entfernt, der Index geht über den Menü-Knopf) ──
  {
    // Werkstatt-Wunsch „etwas kleiner und im Außenring“: hinter der Ringstraße zwischen Sternentor und Tiefsee-Halle,
    // mit eigenem Weg von der Ringstraße
    const bs = boardsSpot(SK, leaderboard, rankRows);
    bs.scale.setScalar(0.8);
    const BR = OUTER_R + 0.4;
    shopPath('ranglisten', deg(315), frontOf(bs, BR), RING_OUT - 0.1);
    const o = placeAt(bs, deg(315), BR, 5.0);
    o.userData.area = 'ranglisten';
    addArea('ranglisten', 'Ranglisten', ...polar(deg(315), BR - 2.4));
  }

  // ── Quests: Quest-Tafel mit Quest-Geber (Belohnungs-Haus entfernt; tägliche Belohnung, Codes und Gruppen-Belohnung
  // gibt es nur noch über die Menü-Knöpfe) ──
  {
    const qs = questSpot(SK);
    const qFront = frontOf(qs, SHOP_R);
    const o = placeAt(qs, deg(300), SHOP_R, 3.0);
    entrance('quests', deg(300), qFront - 0.75);
    shopPath('quests', deg(300), qFront - 0.75);
    o.userData.area = 'quests';
    addArea('quests', 'Quests', ...polar(deg(300), SHOP_R - 2.4));
  }

  // ── Gassen (Werkstatt-Wunsch „Wege verbessern, Gassen hinzufügen“): schmale Pflastergassen zwischen den Gebäuden vom
  // Platz bis zur Ringstraße. Sie suchen sich selbst die freien Lücken (keine Läden, Boulevards oder Shop-Wege im Weg).
  {
    const alleyM = new THREE.MeshStandardMaterial({ map: cobble, color: '#c8bca4', roughness: 0.9 });
    const W = 1.15, r0 = PLAZA - 0.1, r1 = RING_IN + 0.05;
    const used = [0, 90, 180, 270].map(deg).concat(shopPaths);
    const angDist = (a, b) => Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI);
    const alleys = [];
    for (let d = 0; d < 360; d += 3) {
      const a = deg(d);
      if (used.some((u) => angDist(u, a) < deg(14)) || alleys.some((u) => angDist(u, a) < deg(30))) continue;
      let ok = true;
      // bis kurz vor die Ringstraße prüfen (die Straße selbst gilt als belegt)
      // ab dem Platzrand (der Platz selbst gilt als belegt) bis kurz vor die Ringstraße prüfen
      for (let r = PLAZA + 1.0; r <= RING_IN - 1.3 && ok; r += 0.4) ok = free(Math.cos(a) * r, Math.sin(a) * r, W / 2 + 0.05);
      if (ok) alleys.push(a);
    }
    const flagCols = ['#ff5f8f', '#ffd23f', '#5ad1ff', '#8cff7a', '#c98bff'];
    for (const a of alleys) {
      const ca = Math.cos(a), sa = Math.sin(a), len = r1 - r0, mid = r0 + len / 2;
      const flat = (w, h, dd, mat, along, off, y, rot = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mat);
        m.position.set(ca * along - sa * off, y0 + y, sa * along + ca * off);
        m.rotation.y = -a + rot;
        m.userData.rbx = { noCollide: true };
        root.add(m);
        return m;
      };
      const p = flat(len, 0.05, W, alleyM, mid, 0, 0.03);
      p.userData.rbx = { color: '#c8bca4', noCollide: true };
      // Trittsteine in der Mitte, dunkle Randsteine
      for (let r = r0 + 0.4; r < r1 - 0.2; r += 0.75) flat(0.42, 0.065, 0.5, M('#9a8e78', { roughness: 0.8 }), r, (Math.round(r * 3) % 2 ? 0.08 : -0.08), 0.035, 0.2);
      for (const sg of [-1, 1]) flat(len, 0.08, 0.1, M('#8a806e'), mid, sg * (W / 2 + 0.04), 0.04);
      // kleine Wandlaternen an Pfosten, abwechselnd links und rechts, dazwischen eine Wimpelkette
      let n = 0;
      const posts = [];
      for (let r = r0 + 0.7; r < r1 - 0.4; r += 1.9, n++) {
        const side = n % 2 ? 1 : -1, off = side * (W / 2 + 0.2);
        const x = ca * r - sa * off, z = sa * r + ca * off;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.7, 6), M('#3a3446'));
        post.position.set(x, y0 + 0.85, z);
        root.add(post);
        const lm = E('#ffd98a', 1.2);
        lampMats.push(lm);
        root.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), lm), x, y0 + 1.72, z));
        posts.push(new THREE.Vector3(x, y0 + 1.6, z));
        reserve(x, z, 0.2);
      }
      for (let i = 1; i < posts.length; i++) {
        const A = posts[i - 1], B = posts[i];
        for (let f = 1; f < 6; f++) {
          const k = f / 6, q = A.clone().lerp(B, k);
          q.y -= Math.sin(k * Math.PI) * 0.25;
          const fl = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 3), M(flagCols[(f + i) % flagCols.length]));
          fl.position.copy(q).add(new THREE.Vector3(0, -0.1, 0));
          fl.rotation.x = Math.PI;
          fl.userData.rbx = { noCollide: true };
          root.add(fl);
        }
      }
      // Blumenkästen am Gasseneingang
      for (const sg of [-1, 1]) {
        const [bx, bz] = [ca * (r0 + 0.25) - sa * sg * (W / 2 + 0.35), sa * (r0 + 0.25) + ca * sg * (W / 2 + 0.35)];
        const box = new THREE.Group();
        box.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.5), M('#8a5a32')), 0, 0.15, 0));
        const fp = flowerPatch(['#ff5f8f', '#ffd23f', '#ffffff'], rand, 4);
        fp.position.y = 0.3;
        fp.scale.setScalar(0.5);
        box.add(fp);
        put(box, bx, bz, { rot: false });
      }
      for (let r = r0; r <= r1; r += 0.5) reserve(ca * r, sa * r, W / 2 + 0.1);
    }
    shared.alleys = alleys.length;
  }

  // ── Portal-Hallen je Planet (äußerer Ring, am Ende der Boulevards) ──
  const byPlanet = {};
  for (const p of ctx.portals || []) (byPlanet[p.world.planet] ??= []).push(p);
  const hall = (planetId, d, build, opts = {}) => {
    const a = deg(d), [cx, cz] = polar(a, HALL_R - 0.6); // etwas nach innen: die Portale stehen fast rundum
    const g = new THREE.Group();
    build(g);
    // Portale im Halbkreis hinter der Mitte, Blick zur Hallenmitte
    const list = [...(byPlanet[planetId] || [])];
    if (planetId === 'p3') list.push(...(byPlanet.p4 || []));
    if (planetId === 'p5') list.push(...(byPlanet.p6 || []), ...(byPlanet.p7 || []));
    // Werkstatt-Wunsch „jedes Portal mit eigenem Design und Animation“ (portalDesigns.js), etwas größer als vorher
    // (0,94 statt 0,72); in der Sternentor-Halle stehen neun Portale, dort etwas kleiner und weiter gefächert
    const many = list.length > 7;
    const ring = many ? 4.6 : 4.0, scale = many ? 0.8 : 0.94, spreadMax = deg(many ? 280 : 260);
    list.forEach(({ world, color }, i) => {
      const spread = Math.min(spreadMax, deg(43) * (list.length - 1)); // fast rundum, vorne bleibt der Eingang frei
      const t = list.length > 1 ? -spread / 2 + (i / (list.length - 1)) * spread : 0;
      const pa = portalDesign(world, color, anims, rand, K);
      pa.scale.setScalar(scale);
      const px = Math.sin(t) * ring, pz = -Math.cos(t) * ring + 0.3;
      pa.position.set(px, 0.2, pz);
      pa.lookAt(0, 0.2, 0.6);
      g.add(pa);
      portalsOut.push(pa);
    });
    // prächtiger (Werkstatt-Wunsch): Podest mit Leuchtring in Planetenfarbe unter den Portalen, zwei Obelisken
    // mit leuchtenden Kristallen am Eingang, Feuerschalen und Banner
    const pc = list[0]?.color || '#ffd76a', glowM = E(pc, 1.3);
    lampMats.push(glowM);
    const podR = many ? 5.3 : 4.7;
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(podR - 0.2, podR, 0.22, 40), M('#d8d0c0')), 0, 0.11, 0.2));
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(podR - 0.45, 0.06, 6, 60), glowM), 0, 0.23, 0.2)).children.at(-1).rotation.x = Math.PI / 2;
    for (const sx of opts.noGate ? [] : [-1, 1]) {
      // (Obelisken-Tor entfernt: Werkstatt-Wunsch „Tor entfernen“)
      g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.24, 0.32, 12), M('#c8a040', { metalness: 0.6 })), sx * 1.7, 0.95, 4.5));
      g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.8, 8), M('#4a4458')), sx * 1.7, 0.4, 4.5));
      const fl = at(new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.65, 8), E('#ffb02e', 1.8)), sx * 1.7, 1.42, 4.5);
      g.add(fl);
      anims.push((tt) => fl.scale.set(1, 0.85 + Math.sin(tt * 8 + sx * 2) * 0.15, 1));
    }
    g.scale.setScalar(many ? 1.2 : 1.3);
    reserve(cx, cz, many ? 6.6 : 6.0);
    const o = put(g, cx, cz, { rot: false });
    o.lookAt(0, o.position.y, 0);
    o.userData.area = `portale-${planetId}`;
    // Partikel der Portale (Blüten, Schnee, Funken …) an ihren Platz in der Welt rechnen
    o.updateMatrixWorld(true);
    for (const pa of portalsOut.splice(0)) {
      const k = pa.getWorldScale(new THREE.Vector3()).x;
      for (const { marker, spec } of pa.userData.emit || []) {
        const w = marker.getWorldPosition(new THREE.Vector3());
        (shared.emitters ||= []).push({ ...spec, pos: [w.x, w.y, w.z], size: spec.size.map((v) => v * k), particleSize: spec.particleSize * k, sizeEnd: (spec.sizeEnd ?? spec.particleSize) * k, speed: spec.speed.map((v) => v * k), ...(spec.acceleration ? { acceleration: spec.acceleration.map((v) => v * k) } : {}) });
      }
    }
    return o;
  };
  const portalsOut = [];  // Heimat-Tor (Planet 1)
  hall('p1', 90, (g) => {
    // (Steintor und Schild entfernt: Werkstatt-Wünsche; Name und Bedingung stehen auf dem Wegweiser am Platz)
    // (Fahnenmasten und Feuerschalen am Eingang entfernt: Werkstatt-Wunsch „Tor entfernen“, sie wirkten wie ein Tor)
    for (const [x, z] of [[-6.2, 2.2], [6.2, 2.2]]) g.add(at(roundTree(1.6, '#4f9a3f', rand), x, 0, z));
  }, { noGate: true });
  addArea('portale-p1', 'Heimat-Tor (Planet 1)', ...polar(deg(90), HALL_R - 3.4));
  // Raketenstartplatz (Planet 2)
  hall('p2', 180, (g) => {
    // Rakete (Werkstatt-Wunsch „Rakete verbessern und kleiner machen“, Schild entfernt): Startplatz mit Stützbeinen
    // und Leuchtring, schlanke Rakete mit roten Streifen, zwei Bullaugen, Nase mit Spitze, vier Flossen, zwei
    // Seitenbooster und flackernde Flamme
    const metal = M('#8a8f9a', { metalness: 0.6, roughness: 0.35 }), white = M('#f4f4f8', { roughness: 0.4 }), red = M('#e0433a', { roughness: 0.45 });
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 0.26, 24), metal), 0, 0.13, -0.6));
    const padRing = E('#7ad0ff', 1.2);
    lampMats.push(padRing);
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 6, 24), padRing), 0, 0.27, -0.6)).children.at(-1).rotation.x = Math.PI / 2;
    const rocket = new THREE.Group();
    const body = at(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 2.3, 20), white), 0, 1.45, 0);
    body.userData.rbx = { smooth: true };
    rocket.add(body);
    for (const y of [0.75, 1.9]) rocket.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.41, 0.16, 20), red), 0, y, 0));
    const nose = at(new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 20), red), 0, 3.07, 0);
    nose.userData.rbx = { smooth: true };
    rocket.add(nose);
    rocket.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.35, 6), metal), 0, 3.7, 0));
    for (const [y, r] of [[2.35, 0.13], [1.4, 0.1]]) {
      const win = at(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 16), E('#7ad0ff', 0.9)), 0, y, 0.39);
      win.rotation.x = Math.PI / 2;
      rocket.add(win);
      const rim = at(new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.02, 6, 16), metal), 0, y, 0.405);
      rocket.add(rim);
    }
    for (let i = 0; i < 4; i++) {
      const piv = new THREE.Group();
      piv.rotation.y = (i / 4) * TAU + Math.PI / 4;
      const f = at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.45), red), 0, 0.55, 0.55);
      f.rotation.x = -0.25;
      piv.add(f);
      rocket.add(piv);
    }
    for (const sx of [-1, 1]) {
      const bo = at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.1, 12), white), sx * 0.52, 0.85, 0);
      rocket.add(bo);
      rocket.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 12), red), sx * 0.52, 1.55, 0));
    }
    rocket.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.25, 14), metal), 0, 0.2, 0));
    const flame = at(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.7, 12), E('#ffb020', 2, { transparent: true, opacity: 0.85 })), 0, -0.2, 0);
    flame.rotation.x = Math.PI;
    flame.userData.rbx = { skip: true };
    rocket.add(flame);
    rocket.position.set(0, 0.26, -0.6);
    g.add(rocket);
    // drei Stützbeine
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      const leg = at(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), metal), Math.cos(a) * 0.62, 0.65, -0.6 + Math.sin(a) * 0.62);
      leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
      g.add(leg);
    }
    anims.push((t) => {
      flame.scale.set(1, 0.7 + Math.random() * 0.5, 1);
      rocket.position.y = 0.26 + Math.max(0, Math.sin(t * 0.3)) * 0.05;
    });
    const blink = E('#ff4058', 2);
    for (const x of [-1.3, 1.3]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), blink), x, 0.32, 0.6));
    anims.push((t) => (blink.emissiveIntensity = Math.sin(t * 5) > 0 ? 2.4 : 0.2));
  });
  addArea('portale-p2', 'Raketenstartplatz (Planet 2)', ...polar(deg(180), HALL_R - 3.4));
  // Tiefsee-Strudel (Planet 3)
  hall('p3', 270, (g) => {
    // Mitte neu (Werkstatt-Wunsch „Bereich in der Mitte neu bauen“): gläserne Unterwasser-Kuppel mit Korallen und
    // kreisenden Fischen, obendrauf eine goldene Wolkentreppe (Tiefsee und Himmel)
    SK.cyl(g, 2.05, 2.2, 0.3, M('#8aa4b0'), 0, 0.15, -0.3, 28);
    SK.tor(g, 2.0, 0.07, M('#ffcf4a', { metalness: 0.7, roughness: 0.3 }), 0, 0.32, -0.3, TAU, 24, Math.PI / 2, 0, 0);
    SK.cyl(g, 1.85, 1.85, 0.04, M('#e8d4a0'), 0, 0.32, -0.3, 24);
    ['#ff7a8a', '#ffb05a', '#c87aff', '#5ad8a0', '#ffd84a'].forEach((c, i) => {
      const a = (i / 5) * TAU, x = Math.cos(a) * 1.0, z = -0.3 + Math.sin(a) * 1.0;
      SK.sph(g, 0.28, M(c), x, 0.5, z, 10);
      for (let k = 0; k < 3; k++) SK.cyl(g, 0.04, 0.07, 0.45, M(c), x + (k - 1) * 0.12, 0.8, z, 6, 0, 0, (k - 1) * 0.4);
    });
    const kelp = SK.grp(g, 0, 0.34, -0.3);
    for (let k = 0; k < 3; k++) SK.cyl(kelp, 0.03, 0.06, 1.4, M('#3a9a6a'), (k - 1) * 0.25, 0.7, 0, 6, 0, 0, (k - 1) * 0.12);
    SK.anim(kelp, 'sway', { speed: 1.1, amp: 0.12, axis: [0, 0, 1] });
    const fish = SK.grp(g, 0, 1.2, -0.3);
    ['#ffd76a', '#ff8a3d', '#5fd3ff', '#ff7ae0'].forEach((c, i) => {
      const a = (i / 4) * TAU, f = SK.grp(fish, Math.cos(a) * 1.25, (i % 2) * 0.4 - 0.2, Math.sin(a) * 1.25);
      f.rotation.y = -a;
      SK.sph(f, 0.12, M(c), 0, 0, 0, 10).scale.set(0.6, 0.8, 1.6);
    });
    SK.anim(fish, 'spin', { speed: 0.7, axis: [0, 1, 0] });
    SK.half(g, 2.0, E('#bff6ff', 0.2, { transparent: true, opacity: 0.3, roughness: 0.05 }), 0, 0.32, -0.3, true, 1.0, 14);
    // Planet 4 teilt sich die Halle: goldene Wolkentreppe auf der Kuppel
    const sky = (byPlanet.p4 || []).length > 0;
    if (sky) {
      const goldM = M('#ffcf4a', { metalness: 0.7, roughness: 0.3, emissive: '#b8860b', emissiveIntensity: 0.35 });
      for (let k = 0; k < 9; k++) {
        const a = k * 0.6, r = 0.75;
        SK.box(g, 0.55, 0.08, 0.28, goldM, Math.cos(a) * r, 2.45 + k * 0.32, -0.3 + Math.sin(a) * r, 0, -a, 0);
      }
      SK.cyl(g, 0.06, 0.06, 3.2, goldM, 0, 3.7, -0.3, 8);
      for (const [x, y, r] of [[0, 5.5, 0.6], [0.5, 5.4, 0.45], [-0.5, 5.4, 0.45]]) SK.sph(g, r, M('#ffffff', { roughness: 1 }), x, y, -0.3, 12);
    }
    // (Schild entfernt: Werkstatt-Wunsch)
  });
  addArea('portale-p3', (byPlanet.p4 || []).length ? 'Tiefsee-Strudel und Himmelsleiter (Planet 3 und 4)' : 'Tiefsee-Strudel (Planet 3)', ...polar(deg(270), HALL_R - 3.4));
  // Sternentor (Juwelnebel, Planeten 5 bis 7; Werkstatt-Wunsch „eigene Halle für die Edelstein-Portale“): neun Portale im
  // weiten Halbkreis, dahinter ein schwebender Sternenring aus Kristallen, der sich dreht
  if ((byPlanet.p5 || []).length) {
    hall('p5', 0, (g) => {
      const ringG = new THREE.Group();
      ringG.position.set(0, 7.0, 0);
      const cols = ['#c98bff', '#3ee08a', '#8af0ff', '#ff5fd2'];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        const c = at(new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), E(cols[i % 4], 1.1)), Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0);
        c.scale.set(0.7, 1.4, 0.7);
        c.rotation.z = a + Math.PI / 2;
        c.userData.rbx = { facets: true };
        ringG.add(c);
      }
      ringG.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 6, 24), E('#ffffff', 1.2)), 0, 0, 0));
      ringG.children.at(-1).userData.rbx = { segs: 12 };
      ringG.userData.pfx = { id: 'sternentor', type: 'spin', speed: 0.4, amp: 0, axis: [0, 0, 1] };
      g.add(ringG);
      anims.push((t) => (ringG.rotation.z = t * 0.4));
      g.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), E('#ffffff', 1.6)), 0, 7.0, 0)).children.at(-1).scale.set(0.8, 1.4, 0.8);
      for (const s of [-1, 1]) g.add(at(crystal(1.4, s < 0 ? '#c98bff' : '#8af0ff', rand, 0.9), s * 6.6, 0, 2.4));
      // (Schild entfernt: Werkstatt-Wunsch)
    });
    addArea('portale-p5', 'Sternentor (Juwelnebel)', ...polar(deg(0), HALL_R - 3.4));
  }

  // (Ei-Schlüpfplatz, VIP-Lounge und Obby-Turm entfernt: Werkstatt-Wünsche im Ablauf „Spawn“)
  // (Pavillon entfernt, Werkstatt-Wunsch „weniger Gebäude“)
  // ── Leben: Spaziergänger mit Haustieren, Münzregen, Feuerwerk ──
  const walkers = [];
  for (let i = 0; i < 12; i++) {
    const n = npc(['#e0433a', '#3a8fd1', '#5fd38d', '#ffb02e', '#b07bff', '#ff8ac8', '#2aa860', '#7a5ad8', '#ff5aa5', '#5ad1ff', '#c8801a', '#8cff7a'][i]);
    n.userData.rbx = { skip: true };
    const pt = pet(['#c98a4b', '#f7f9fc', '#e8752a', '#9a4e22'][i % 4]);
    pt.userData.rbx = { skip: true };
    root.add(n, pt);
    walkers.push({ n, pt, r: i % 2 ? WALK_PLAZA : RING_MID, sp: (0.07 + rand() * 0.05) * (i % 3 ? 1 : -1), ph: rand() * TAU });
  }
  anims.push((t) =>
    walkers.forEach(({ n, pt, r, sp, ph }) => {
      const a = ph + t * sp, x = Math.cos(a) * r, z = Math.sin(a) * r;
      n.position.set(x, height(x, z) + 0.04, z);
      n.rotation.y = -a + (sp > 0 ? Math.PI : 0);
      const sw = Math.sin(t * 7 + ph) * 0.6;
      n.userData.legs.forEach((l, k) => (l.rotation.x = k ? sw : -sw));
      n.userData.arms.forEach((l, k) => (l.rotation.x = k ? -sw : sw));
      const b = a - Math.sign(sp) * 0.08, px = Math.cos(b) * (r + 0.3), pz = Math.sin(b) * (r + 0.3);
      pt.position.set(px, height(px, pz), pz);
      pt.rotation.y = n.rotation.y;
    }),
  );
  // Münzregen über dem Marktplatz
  const rain = [], coinM = M('#ffcf4a', { metalness: 0.7, roughness: 0.3, emissive: '#b8860b', emissiveIntensity: 0.4 });
  for (let i = 0; i < 40; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 14), coinM);
    c.userData.rbx = { skip: true };
    root.add(c);
    rain.push([c, rand() * TAU, 1 + rand() * (PLAZA - 2), rand(), 0.5 + rand() * 0.5]);
  }
  anims.push((t) =>
    rain.forEach(([c, a, r, ph, sp]) => {
      const k = (t * 0.12 * sp + ph) % 1;
      c.position.set(Math.cos(a) * r, y0 + 9 - k * 9, Math.sin(a) * r);
      c.rotation.set(t * 3 + ph * 9, t * 2, 0);
      c.visible = k < 0.97;
    }),
  );
  // Feuerwerk (nachts häufiger)
  const fw = [], FWN = 7, FWP = 60;
  for (let f = 0; f < FWN; f++) {
    const pos = new Float32Array(FWP * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: 0.35, map: dotTex(), color: ['#ff5aa5', '#ffe07a', '#5ad1ff', '#8cff7a', '#c48bff', '#ff8a3d', '#ffffff'][f], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    scene.add(pts);
    const dirs = Array.from({ length: FWP }, () => new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(2 + rand()));
    fw.push({ pts, pos, mat, dirs, at: new THREE.Vector3(), t0: -99, ph: f * 1.7 });
  }

  // ── Tag und Nacht ──
  const day = new THREE.Color('#7ec8f0'), dusk = new THREE.Color('#f29f6b'), night = new THREE.Color('#141a3a');
  const bg = new THREE.Color();
  scene.background = bg;
  const fog = scene.fog;
  const CYCLE = 90; // Sekunden für einen ganzen Tag
  anims.push((t) => {
    const k = (t / CYCLE) % 1; // 0 = Mittag
    const n = Math.max(0, Math.min(1, (Math.cos(k * TAU) * -1 + 0.2) * 1.4)); // 0 Tag … 1 Nacht
    bg.copy(day).lerp(dusk, Math.min(1, n * 2)).lerp(night, Math.max(0, n * 2 - 1));
    fog?.color.copy(bg);
    if (lights) {
      lights.hemi.intensity = 1.25 - n * 0.75;
      lights.sun.intensity = 2.0 - n * 1.6;
    }
    lampMats.forEach((m) => (m.emissiveIntensity = 1.2 + n * 2.2));
    // Feuerwerk
    fw.forEach((f) => {
      const every = n > 0.5 ? 2.6 : 7;
      const cyc = Math.floor((t + f.ph) / every);
      if (cyc !== f.cyc) {
        f.cyc = cyc;
        f.t0 = t;
        const a = rand() * TAU, r = 2 + rand() * 14;
        f.at.set(Math.cos(a) * r, y0 + 7 + rand() * 4, Math.sin(a) * r);
      }
      const e = t - f.t0;
      for (let i = 0; i < FWP; i++) {
        const d = f.dirs[i];
        f.pos[i * 3] = f.at.x + d.x * e * 1.6;
        f.pos[i * 3 + 1] = f.at.y + d.y * e * 1.6 - e * e * 0.9;
        f.pos[i * 3 + 2] = f.at.z + d.z * e * 1.6;
      }
      f.pts.geometry.attributes.position.needsUpdate = true;
      f.mat.opacity = Math.max(0, 1 - e / 1.8) * (0.4 + n * 0.6);
    });
  });

  // ── Simulator-Glanz ──
  // leuchtender Goldrand um den Platz
  {
    const glow = E('#ffd76a', 1.4);
    lampMats.push(glow);
    const rim = at(new THREE.Mesh(new THREE.TorusGeometry(PLAZA + 0.04, 0.07, 6, 96), glow), 0, y0 + 0.1, 0);
    rim.rotation.x = Math.PI / 2;
    root.add(rim);
  }
  // goldene Münzen schweben im Kreis um den Brunnen
  {
    const gold = M('#f2c14e', { metalness: 0.7, roughness: 0.3 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU, r = 3.5, y = y0 + 2.3 + (i % 2) * 0.6;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24), gold);
      c.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      c.rotation.set(0, -a, Math.PI / 2);
      root.add(c);
      anims.push((t) => {
        c.position.y = y + Math.sin(t * 1.2 + i) * 0.15;
        c.rotation.set(0, -a + t * 0.8, Math.PI / 2);
      });
    }
  }

  // ── Platz und Straßen genauer (Werkstatt-Wunsch „Platz und Brunnen“, „Straßen und Leben“) ──
  {
    // Ringe im Pflaster um das Brunnenbecken und am Platzrand
    for (const [r0, r1, c] of [[3.85 * 1, 4.05, '#b89a5e'], [PLAZA - 1.1, PLAZA - 0.95, '#c8a86a']]) {
      const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96), M(c, { roughness: 0.6 }));
      m.rotation.x = -Math.PI / 2;
      m.position.y = y0 + 0.086;
      m.userData.rbx = { color: c };
      root.add(m);
    }
    // Bäume hinter den Bänken, Blumenbeete zwischen den Bänken
    for (let i = 0; i < 8; i++) {
      const a = deg(22.5 + i * 45), [x, z] = polar(a, 7.75 * S + 0.95);
      root.add(at(roundTree(1.5, ['#4f9a3f', '#5fae4f'][i % 2], rand), x, height(x, z), z));
      reserve(x, z, 0.7);
    }
    for (let i = 0; i < 4; i++) {
      const a = deg(45 + i * 90), [x, z] = polar(a, 7.75 * S + 0.2);
      const bed = new THREE.Group();
      bed.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.3, 20), M('#c8bca4')), 0, 0.15, 0));
      bed.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.06, 20), M('#5a3a22')), 0, 0.3, 0));
      const fp = flowerPatch(['#ff5f8f', '#ffd23f', '#ffffff', '#a86bff'], rand, 8);
      fp.position.y = 0.32;
      bed.add(fp);
      bed.add(at(bush(0.35, '#4fb04a', rand), 0, 0.32, 0));
      put(bed, x, z, { rot: false });
      reserve(x, z, 1.0);
    }
    // Tauben in kleinen Gruppen auf dem Platz (picken auf der Webseite)
    for (let gI = 0; gI < 4; gI++) {
      const a = deg(70 + gI * 90), [cx, cz] = polar(a, 8.4 * S);
      for (let k = 0; k < 4; k++) {
        const bird = new THREE.Group();
        bird.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M('#8a8f9a')), 0, 0.1, 0));
        bird.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M('#5a6070')), 0, 0.18, 0.08));
        bird.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 4), M('#e0a030')), 0, 0.18, 0.15)).children.at(-1).rotation.x = Math.PI / 2;
        const x = cx + Math.cos(k * 1.7) * 0.5, z = cz + Math.sin(k * 1.7) * 0.5;
        bird.position.set(x, y0 + 0.08, z);
        bird.rotation.y = k * 1.3;
        root.add(bird);
        const ph = gI * 3 + k;
        anims.push((tt) => (bird.children[1].position.y = 0.18 - Math.max(0, Math.sin(tt * 4 + ph)) * 0.06));
      }
    }
    // Boulevards: Bäume und Blumenkübel zwischen den Laternen, Wimpelketten quer über die Straße
    const roadEnd2 = HALL_R - 2.2;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU, ca = Math.cos(a), sa = Math.sin(a);
      for (let d = PLAZA + 2.3, n = 0; d < roadEnd2 - 1; d += 2.6, n++) {
        for (const side of [-1, 1]) {
          const off = ROAD_W / 2 + 1.0, x = ca * d - sa * side * off, z = sa * d + ca * side * off;
          if (!free(x, z, 0.55)) continue;
          if (n % 2) {
            const pl = new THREE.Group();
            pl.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.55), M('#9a6a4a')), 0, 0.2, 0));
            pl.add(at(bush(0.3, '#4fb04a', rand), 0, 0.4, 0));
            root.add(at(pl, x, height(x, z), z));
          } else root.add(at(roundTree(1.4, '#4f9a3f', rand), x, height(x, z), z));
          reserve(x, z, 0.55);
        }
        if (n % 2 === 0) {
          const cols = ['#ff5aa5', '#ffd76a', '#5ad1ff', '#8cff7a', '#c48bff'];
          for (let f = 0; f <= 8; f++) {
            const o = -ROAD_W / 2 - 0.35 + (f * (ROAD_W + 0.7)) / 8, sag = Math.sin((f / 8) * Math.PI) * 0.4;
            const fl = at(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 3), M(cols[f % cols.length])), ca * (d - 1.3) - sa * o, y0 + 1.45 - sag, sa * (d - 1.3) + ca * o);
            fl.rotation.x = Math.PI;
            root.add(fl);
          }
        }
      }
    }
    // Marktstände mit Händlern an den Boulevards zur Raketen- und Tiefsee-Halle
    const goods = [['#ff5a3a', '#ffd23f', '#8cff7a'], ['#c8302a', '#ffe7a8', '#ffb05a'], ['#5ad1ff', '#ffffff', '#b07bff'], ['#ffcf4a', '#f2c14e', '#e0a030']];
    let gi = 0;
    for (const k of [2, 3])
      for (const side of [-1, 1]) {
        const a = (k / 4) * TAU, ca = Math.cos(a), sa = Math.sin(a), d = PLAZA + 3.6, off = ROAD_W / 2 + 1.9;
        const x = ca * d - sa * side * off, z = sa * d + ca * side * off;
        if (!free(x, z, 1.0)) continue;
        reserve(x, z, 1.1);
        const st = new THREE.Group(), cl = goods[gi++ % goods.length];
        st.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.6), M('#8a5a3a')), 0, 0.35, 0.2));
        for (const sx of [-0.65, 0.65]) st.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), M('#6b4a2e')), sx, 0.9, 0.45));
        for (let f = 0; f < 4; f++) { const aw = at(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.9), M(f % 2 ? cl[0] : '#ffffff')), -0.57 + f * 0.38, 1.82, 0.2); aw.rotation.x = 0.25; st.add(aw); }
        for (let f = 0; f < 9; f++) st.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), M(cl[f % 3])), -0.5 + (f % 5) * 0.25, 0.78, 0.1 + Math.floor(f / 5) * 0.18));
        st.add(at(npc(cl[0]), 0, 0, -0.35));
        const o = put(st, x, z, { rot: false });
        o.lookAt(ca * d, o.position.y, sa * d);
      }
  }

  // ── Grün ──
  // Blumenbeete und Büsche zwischen den Läden (der Platz und die Straßen sind reserviert und bleiben frei)
  scatter(Math.round(16 * S), () => flowerPatch(['#ff5f8f', '#ffd23f', '#ffffff', '#a86bff', '#ff8a3d'], rand), 0.45, PLAZA + 0.6, RING_IN - 0.3);
  scatter(Math.round(18 * S), () => bush(rr(0.22, 0.34), ['#4fb04a', '#3f9a44'][Math.floor(rand() * 2)], rand), 0.3, PLAZA + 0.6, RING_IN - 0.3);
  // äußerer Ring: zwischen den Spielbereichen (rMax unter R - 2,5, sonst vervielfacht scatter die Anzahl)
  scatter(Math.round(22 * S * S), () => bush(rr(0.25, 0.4), '#4a9a44', rand), 0.35, RING_OUT + 0.4, R - 2.6);
  scatter(Math.round(14 * S * S), () => flowerPatch(['#ff7a9a', '#ffe25f', '#ffffff', '#b07bff'], rand), 0.45, RING_OUT + 0.4, R - 2.6);
  if (!ctx.modelWorld) scatter(Math.round(18 * S * S), () => roundTree(rr(1.3, 2.0), ['#4f9a3f', '#5fae4f'][Math.floor(rand() * 2)], rand), 0.9, RING_OUT + 1.2, R - 2.6); // sonst Bäume als Modelle
}
