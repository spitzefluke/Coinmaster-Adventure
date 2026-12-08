// Läden im Spawn als eigenständige Gebäude (Werkstatt-Wünsche im Ablauf „Spawn“):
//   Eier-Laden      großes Ei mit Riss; die obere Schale („EiDeckel“) hebt sich im Spiel langsam, wenn man den Laden
//                   benutzt, innen stehen die aktuellen Eier und eine Timer-Tafel
//   Boost-Labor     riesiger Zaubertrank: Glaskolben mit Flüssigkeit, Korken, innen ein Labor, oben steigt Dampf auf
//   Robux-Shop      Pavillon mit Schaufenstern und Bannern, darüber dreht sich ein großes Robux-Sechseck
//   Taschen-Laden   große, detaillierte Tasche (Rucksack) mit Schaufenster, darin hängen Rucksäcke
//   Verkaufen       Schatztruhe mit offenem Deckel voller Münzen, davor der Händler („HaendlerNPC“)
//   Quests          Quest-Tafel mit dem Quest-Geber daneben („QuestNPC“), über ihm schwebt ein Ausrufezeichen
//   Ranglisten      vier Tafeln (Spielzeit, Moneten, Robux ausgegeben, Wiedergeburten + Supernovas); die Zeilen
//                   schreibt im Spiel ein Server-Skript alle 30 Minuten auf die Tafeln (Teile „Rangliste_<art>“)
//   Event-Baufläche leere Fläche mit Schild
// Jede Funktion gibt eine Gruppe zurück, Vorderseite +z (zur Platzmitte). Bewegte Teile werden wie bei den Portalen
// gekennzeichnet (userData.pfx, Luau-Modul PortalFx bewegt sie in Roblox und in der Werkstatt).

import * as THREE from 'three';

const TAU = Math.PI * 2;

export function shopKit(K, anims, rand, extra = {}) {
  const { M, E, at, signBoard } = K;
  const add = (parent, mesh, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  };
  const box = (p, w, h, d, m, x, y, z, rx, ry, rz) => add(p, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, rx, ry, rz);
  const cyl = (p, rt, rb, h, m, x, y, z, seg = 16, rx, ry, rz) => add(p, new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z, rx, ry, rz);
  const sph = (p, r, m, x, y, z, seg = 14) => add(p, new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, (seg * 0.6) | 0)), m), x, y, z);
  const tor = (p, R, r, m, x, y, z, arc = TAU, seg = 18, rx = 0, ry = 0, rz = 0) => {
    const t = add(p, new THREE.Mesh(new THREE.TorusGeometry(R, r, 6, seg, arc), m), x, y, z, rx, ry, rz);
    t.userData.rbx = { segs: Math.min(24, seg) };
    return t;
  };
  const grp = (p, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  };
  // Halbkugel aus Dreiecken (in Roblox Fläche für Fläche aus Keilen, echte Kuppelform); up: obere oder untere Hälfte
  const half = (p, r, m, x, y, z, up = true, sy = 1, seg = 12) => {
    const geo = new THREE.SphereGeometry(r, seg, 6, 0, TAU, up ? 0 : Math.PI / 2, Math.PI / 2);
    const h = add(p, new THREE.Mesh(geo, m), x, y, z);
    h.scale.y = sy;
    h.userData.rbx = { facets: true, facetsAll: true };
    return h;
  };
  const anim = (obj, type, { speed = 1, amp = 0, axis = [0, 1, 0] } = {}) => {
    obj.userData.pfx = { id: 'spawn', type, speed, amp, axis };
    const q0 = obj.quaternion.clone(), p0 = obj.position.clone(), ax = new THREE.Vector3(...axis).normalize(), q = new THREE.Quaternion();
    const mats = [];
    if (type === 'pulse')
      obj.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();
        o.material.transparent = true;
        mats.push([o.material, o.material.opacity]);
      });
    const ph = rand() * TAU;
    anims.push((t) => {
      if (type === 'spin') obj.quaternion.copy(q0).multiply(q.setFromAxisAngle(ax, t * speed));
      else if (type === 'sway') obj.quaternion.copy(q0).multiply(q.setFromAxisAngle(ax, Math.sin(t * speed + ph) * amp));
      else if (type === 'bob') obj.position.y = p0.y + Math.sin(t * speed + ph) * amp;
      else if (type === 'pulse') for (const [m, o0] of mats) m.opacity = o0 * (1 - amp * (0.5 + 0.5 * Math.sin(t * speed + ph)));
    });
    return obj;
  };
  const glass = (c, op = 0.45, glow = 0.25) => E(c, glow, { transparent: true, opacity: op, roughness: 0.05 });
  const gold = () => M('#ffcf4a', { metalness: 0.75, roughness: 0.28, emissive: '#b8860b', emissiveIntensity: 0.25 });
  const wood = (c = '#8a5a32') => M(c, { roughness: 0.9 });
  const sign = (p, text, sub, { w = 2.6, h = 0.62, bg, fg, y, z }) => {
    const s = signBoard(text, { w, h, bg, fg, sub });
    s.position.set(0, y, z);
    p.add(s);
    return s;
  };
  return { M, E, at, add, box, cyl, sph, tor, grp, half, anim, glass, gold, wood, sign, rand, ...extra };
}

// ── Eier-Laden: großes Ei ──
// unsichtbarer Hilfspunkt mit Namen (für Skripte im Spiel)
const HIDDEN = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
function marker(parent, name, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), HIDDEN);
  m.position.set(x, y, z);
  m.userData.rbx = { name, transparency: 1, noCollide: true };
  parent.add(m);
  return m;
}

export function eggShop(k) {
  const { M, E, add, box, cyl, sph, tor, grp, half, anim, sign, gold, rand, eggIcon } = k;
  const g = new THREE.Group();
  const shell = M('#ffe6bc', { roughness: 0.55 }), spot = M('#f4c88a', { roughness: 0.6 }), straw = M('#d8b05a', { roughness: 1 });
  const R = 2.0, SY = 1.3, Y = 0.5; // Ei: Radius, Streckung nach oben, Höhe der Mitte über dem Nest
  // Nest aus Stroh
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    cyl(g, 0.07, 0.07, 1.4, straw, Math.cos(a) * 2.15, 0.28, Math.sin(a) * 2.15, 6, Math.PI / 2, 0, -a + (i % 2 ? 0.35 : -0.35)).rotation.order = 'YXZ';
  }
  cyl(g, 2.3, 2.45, 0.32, M('#c89a4a', { roughness: 1 }), 0, 0.16, 0, 24);
  // untere Schale (bleibt stehen), Rand mit Zacken wie aufgebrochen
  half(g, R, shell, 0, Y + 0.02, 0, false, 0.6);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU, tip = i % 2 ? 0.32 : 0.18;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, tip * 2, 4), shell);
    c.position.set(Math.cos(a) * (R - 0.08), Y + tip * 0.5, Math.sin(a) * (R - 0.08));
    c.rotation.y = -a;
    g.add(c);
  }
  // leuchtender Riss rundherum (Zickzack)
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU, y = Y + 0.12 + (i % 2 ? 0.14 : -0.02);
    const c = box(g, 0.48, 0.05, 0.05, E('#ffcf4a', 1.4), Math.cos(a) * (R + 0.01), y, Math.sin(a) * (R + 0.01), 0, -a + Math.PI / 2, i % 2 ? 0.5 : -0.5);
    if (i % 4 === 0) anim(c, 'pulse', { speed: 1.6, amp: 0.4 });
  }
  // obere Schale: Deckel mit Scharnier hinten; im Spiel hebt ihn ein Skript beim Benutzen langsam an
  const lid = grp(g, 0, Y + 0.12, -R);
  lid.name = 'EiDeckel';
  // obere Schale mit aufgebrochener Öffnung vorne (Werkstatt-Wunsch „Inneres sichtbar“): Kappe ganz, darunter ein
  // Ring mit Lücke vorne, durch die man die Eier auf dem Podest sieht; die Kanten der Öffnung sind gezackt
  const TH = 0.95, GAP = 0.6;
  const shellPart = (geo) => {
    const m = add(lid, new THREE.Mesh(geo, shell), 0, 0, R);
    m.scale.y = SY;
    m.userData.rbx = { facets: true, facetsAll: true };
    return m;
  };
  shellPart(new THREE.SphereGeometry(R, 12, 4, 0, TAU, 0, TH));
  shellPart(new THREE.SphereGeometry(R, 12, 3, Math.PI / 2 + GAP, TAU - 2 * GAP, TH, Math.PI / 2 - TH));
  const onShell = (phi, th, out = 1) => new THREE.Vector3(-Math.cos(phi) * Math.sin(th) * R * out, Math.cos(th) * R * SY * out, R + Math.sin(phi) * Math.sin(th) * R * out);
  // Zacken an den Kanten der Öffnung
  for (let i = 0; i <= 5; i++) {
    const th = TH + (i / 5) * (Math.PI / 2 - TH);
    for (const sg of [-1, 1]) {
      const v = onShell(Math.PI / 2 + sg * GAP, th, 1.0);
      const c = add(lid, new THREE.Mesh(new THREE.ConeGeometry(0.14, i % 2 ? 0.34 : 0.22, 4), shell), v.x - sg * 0.06, v.y, v.z);
      c.rotation.z = sg * Math.PI / 2;
    }
  }
  for (let i = 0; i <= 6; i++) {
    const v = onShell(Math.PI / 2 - GAP + (i / 6) * 2 * GAP, TH, 1.0);
    add(lid, new THREE.Mesh(new THREE.ConeGeometry(0.14, i % 2 ? 0.34 : 0.2, 4), shell), v.x, v.y - 0.08, v.z).rotation.x = Math.PI;
  }
  // leuchtender Riss rund um die Öffnung
  for (let i = 0; i <= 8; i++) {
    const v = onShell(Math.PI / 2 - GAP - 0.06 + (i / 8) * (2 * GAP + 0.12), TH - 0.05, 1.01);
    const c = add(lid, new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.04), E('#ffcf4a', 1.6)), v.x, v.y, v.z);
    c.rotation.z = i % 2 ? 0.4 : -0.4;
    if (i % 3 === 0) anim(c, 'pulse', { speed: 2.2, amp: 0.45 });
  }
  for (const [a, h, s] of [[0.6, 1.4, 0.32], [2.2, 1.9, 0.26], [3.7, 1.2, 0.36], [5.1, 2.1, 0.22], [1.4, 2.4, 0.2], [2.9, 0.9, 0.24], [4.4, 1.7, 0.3], [5.8, 0.8, 0.2], [0.1, 2.3, 0.18], [3.3, 2.2, 0.22], [4.9, 1.1, 0.16], [2.5, 0.7, 0.18]]) {
    if (Math.abs(((a - Math.PI / 2 + Math.PI * 3) % TAU) - Math.PI) < 0.75 && h < 1.6) continue; // nicht in der Öffnung
    const r = R * Math.sqrt(1 - (h / (R * SY)) ** 2);
    const d = sph(lid, s, spot, Math.cos(a) * r * 0.98, h, R + Math.sin(a) * r * 0.98, 10);
    d.scale.set(1, 1, 0.35);
    d.lookAt(lid.localToWorld(new THREE.Vector3(Math.cos(a) * r * 3, h, R + Math.sin(a) * r * 3)));
  }
  // Innenwand (Werkstatt-Wunsch „Ladeninneres verbessern“): warm leuchtende Innenseite der Schale und eine Lichterkette
  // an der Rückwand; beides gehört zur Schale und hebt sich mit ihr
  const warm = E('#ffd890', 0.45, { roughness: 0.8 });
  const inner = (geo) => {
    const m = add(lid, new THREE.Mesh(geo, warm), 0, 0, R);
    m.scale.y = SY;
    m.userData.rbx = { facets: true, facetsAll: true };
  };
  inner(new THREE.SphereGeometry(R * 0.93, 12, 4, 0, TAU, 0, TH));
  inner(new THREE.SphereGeometry(R * 0.93, 12, 3, Math.PI / 2 + GAP, TAU - 2 * GAP, TH, Math.PI / 2 - TH));
  const bulbCols = ['#ff5f8f', '#ffd23f', '#5ad1ff', '#8cff7a', '#ffffff'];
  for (let i = 0; i < 13; i++) {
    const phi = Math.PI / 2 + GAP + 0.25 + (i / 12) * (TAU - 2 * GAP - 0.5);
    const v = onShell(phi, 1.05 + Math.sin(i * 1.3) * 0.06, 0.88);
    const b = sph(lid, 0.055, E(bulbCols[i % 5], 2), v.x, v.y, v.z, 6);
    if (i % 3 === 0) anim(b, 'pulse', { speed: 2.5, amp: 0.6 });
  }
  // alle Teile der Schale heißen „EiDeckel“, der unsichtbare Drehpunkt „EiScharnier“ sitzt hinten am Riss
  lid.traverse((o) => o.isMesh && (o.userData.rbx = { ...(o.userData.rbx || {}), name: 'EiDeckel' }));
  marker(lid, 'EiScharnier', 0, 0, 0);
  // Innen (Werkstatt-Wunsch „Ladeninneres verbessern“): Stroh-Polster am Boden, Prunk-Podest in zwei Stufen mit
  // drehendem Teller, darauf die vier Eier der Auswahl auf kleinen Säulen unter Lichtkegeln, goldene Timer-Tafel mit Uhr,
  // Küken-Händler am Podest
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    cyl(g, 0.09, 0.09, 0.6, straw, Math.cos(a) * 1.62, Y + 0.08, -0.15 + Math.sin(a) * 1.5, 6, Math.PI / 2, -a + (i % 2 ? 0.4 : -0.4), 0);
  }
  cyl(g, 1.25, 1.32, 0.16, M('#f4ead8', { roughness: 0.5 }), 0, Y + 0.08, -0.2, 24);
  cyl(g, 1.0, 1.05, 0.16, gold(), 0, Y + 0.24, -0.2, 24);
  tor(g, 1.28, 0.035, E('#ffcf4a', 1.2), 0, Y + 0.17, -0.2, TAU, 24, Math.PI / 2, 0, 0);
  const plate = grp(g, 0, Y + 0.32, -0.2);
  cyl(plate, 0.9, 0.9, 0.05, M('#c8302a', { roughness: 0.7 }), 0, 0, 0, 24);
  ['#ffd89a', '#9ff0ff', '#b49cff', '#ff4058'].forEach((c, i) => {
    const a = (i / 4) * TAU + 0.4, x = Math.cos(a) * 0.58, z = Math.sin(a) * 0.58;
    cyl(plate, 0.07, 0.09, 0.32, gold(), x, 0.18, z, 10);
    cyl(plate, 0.13, 0.13, 0.04, gold(), x, 0.35, z, 10);
    const e = eggIcon(c);
    e.scale.setScalar(0.42);
    e.position.set(x, 0.38, z);
    plate.add(e);
    const beam = add(plate, new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.0, 12, 1, true), E(c, 0.9, { transparent: true, opacity: 0.18 })), x, 0.95, z);
    beam.userData.rbx = { noCollide: true };
  });
  anim(plate, 'spin', { speed: 0.35, axis: [0, 1, 0] });
  // Timer-Tafel: goldener Rahmen mit Krone, dunkle Anzeige („EierTimer“, im Spiel steht dort der Countdown), Uhr darüber
  box(g, 1.5, 0.72, 0.08, gold(), 0, Y + 1.3, -1.25);
  const timer = box(g, 1.32, 0.56, 0.06, E('#1a1420', 0.25), 0, Y + 1.3, -1.2);
  timer.userData.rbx = { name: 'EierTimer' };
  cyl(g, 0.26, 0.26, 0.06, gold(), 0, Y + 1.85, -1.24, 16, Math.PI / 2, 0, 0);
  cyl(g, 0.21, 0.21, 0.065, M('#fff8e8'), 0, Y + 1.85, -1.22, 16, Math.PI / 2, 0, 0);
  const hand = grp(g, 0, Y + 1.85, -1.18);
  box(hand, 0.03, 0.16, 0.02, M('#1a1410'), 0, 0.07, 0);
  anim(hand, 'spin', { speed: 1.2, axis: [0, 0, 1] });
  box(g, 0.025, 0.11, 0.02, M('#1a1410'), 0, Y + 1.89, -1.185);
  for (let i = 0; i < 5; i++) cyl(g, 0.04, 0.06, 0.14, gold(), -0.2 + i * 0.1, Y + 1.72, -1.25, 6);
  // Küken-Händler mit Schürze
  const chick = grp(g, 1.15, Y + 0.08, 0.55);
  chick.rotation.y = -0.9;
  const yellow = M('#ffd23f', { roughness: 0.7 });
  sph(chick, 0.3, yellow, 0, 0.3, 0, 12);
  sph(chick, 0.22, yellow, 0, 0.7, 0.04, 12);
  cyl(chick, 0.01, 0.07, 0.14, M('#ff8a2a'), 0, 0.68, 0.26, 6, Math.PI / 2, 0, 0);
  for (const sx of [-1, 1]) {
    sph(chick, 0.035, M('#141018'), sx * 0.08, 0.76, 0.19, 6);
    sph(chick, 0.1, yellow, sx * 0.28, 0.33, 0, 8).scale.set(0.5, 1, 1.2);
    cyl(chick, 0.02, 0.02, 0.14, M('#ff8a2a'), sx * 0.1, 0.02, 0.02, 6);
  }
  box(chick, 0.34, 0.26, 0.04, M('#ffffff'), 0, 0.26, 0.27);
  sph(chick, 0.06, yellow, 0, 0.94, -0.02, 6).scale.set(0.6, 1.4, 0.6);
  anim(chick, 'bob', { speed: 2, amp: 0.03 });
  // Leuchten aus dem Inneren (Werkstatt-Wunsch „Leuchten und Effekte“): warmes Licht hinter der Öffnung, darüber steigen
  // im Spiel Funken auf (Teilchen „Eifunken“)
  const glow = sph(g, 1.25, E('#ffcf6a', 1.0, { transparent: true, opacity: 0.22 }), 0, Y + 0.9, -0.15, 14);
  anim(glow, 'pulse', { speed: 1.3, amp: 0.5 });
  box(g, 1.6, 0.04, 1.2, E('#ffe08a', 1.4), 0, Y + 0.31, 0.3);
  // Schalenstücke rund ums Nest
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.3, r = 2.65 + (i % 3) * 0.25;
    const pc = add(g, new THREE.Mesh(new THREE.SphereGeometry(0.28 + (i % 2) * 0.1, 6, 3, 0, TAU * 0.6, 0, Math.PI / 2), shell), Math.cos(a) * r, 0.06, Math.sin(a) * r, Math.PI, a, 0.3);
    pc.scale.y = 0.5;
    pc.userData.rbx = { facets: true, facetsAll: true };
  }
  g.userData.sparks = [0, Y + 1.4, 0.6];
  // Glanz und Sterne um das Ei
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, st = sph(g, 0.06, E('#fff6c0', 2), Math.cos(a) * 2.5, 1.2 + (i % 3) * 0.7, Math.sin(a) * 2.5, 6);
    anim(st, 'pulse', { speed: 2 + rand(), amp: 0.7 });
  }
  sign(g, 'Eier-Laden', 'Neue Eier jede Stunde', { bg: '#c8801a', fg: '#ffffff', y: 0.75, z: 2.55 });
  g.userData.shop = 'eier';
  return g;
}

// ── Boost-Labor: Zaubertrank ──
export function potionShop(k) {
  const { M, E, box, cyl, sph, tor, grp, half, anim, glass, sign, gold, rand, potionIcon } = k;
  const g = new THREE.Group();
  const R = 2.0;
  cyl(g, 2.3, 2.5, 0.3, M('#6a5a8a'), 0, 0.15, 0, 24);
  tor(g, 2.32, 0.06, gold(), 0, 0.31, 0, TAU, 24, Math.PI / 2, 0, 0);
  // Kolben aus Glas: untere und obere Hälfte, Flüssigkeit innen (untere Hälfte), Blasen
  half(g, R, glass('#d8c8ff', 0.35), 0, 0.3 + R * 0.75, 0, false, 0.75);
  half(g, R, glass('#d8c8ff', 0.32), 0, 0.3 + R * 0.75, 0, true, 0.95);
  half(g, R * 0.94, E('#b04aff', 0.45, { transparent: true, opacity: 0.72 }), 0, 0.3 + R * 0.75, 0, false, 0.7);
  const surf = cyl(g, R * 0.93, R * 0.93, 0.04, E('#d07aff', 0.8, { transparent: true, opacity: 0.8 }), 0, 0.3 + R * 0.75, 0, 24);
  anim(surf, 'pulse', { speed: 1.4, amp: 0.25 });
  for (let i = 0; i < 6; i++) {
    const b = sph(g, 0.08 + rand() * 0.06, glass('#ffffff', 0.5, 0.6), (rand() - 0.5) * 2, 0.7 + rand() * 0.6, (rand() - 0.5) * 1.6, 8);
    anim(b, 'bob', { speed: 1 + rand(), amp: 0.15 });
  }
  // Hals, Ring, Korken
  const topY = 0.3 + R * 0.75 + R * 0.95;
  cyl(g, 0.55, 0.75, 0.9, glass('#d8c8ff', 0.4), 0, topY + 0.3, 0, 18);
  tor(g, 0.62, 0.08, gold(), 0, topY + 0.72, 0, TAU, 18, Math.PI / 2, 0, 0);
  cyl(g, 0.5, 0.45, 0.55, M('#a8784a', { roughness: 1 }), 0, topY + 1.0, 0, 14);
  // Etikett vorne auf dem Kolben
  box(g, 1.6, 0.9, 0.04, M('#fff4dc'), 0, 0.3 + R * 0.75 + 0.6, R * 0.93, -0.25, 0, 0);
  box(g, 1.7, 1.0, 0.03, gold(), 0, 0.3 + R * 0.75 + 0.6, R * 0.92, -0.25, 0, 0);
  // Labor innen: Tisch mit Kolben, Röhren, Brenner
  box(g, 2.2, 0.08, 0.8, M('#5a3a2a'), 0, 0.95, -0.4);
  for (const x of [-0.95, 0.95]) box(g, 0.08, 0.6, 0.08, M('#5a3a2a'), x, 0.62, -0.4);
  ['#b07bff', '#7ad0ff', '#7aff8a', '#ffd76a', '#ff8ac8'].forEach((c, i) => {
    const p = potionIcon(c);
    p.scale.setScalar(0.32);
    p.position.set(-0.8 + i * 0.4, 1.0, -0.4);
    g.add(p);
  });
  for (let i = 0; i < 3; i++) cyl(g, 0.06, 0.06, 0.9, glass('#bff6ff', 0.5), -0.6 + i * 0.6, 1.45, -0.75, 10);
  const flame = cyl(g, 0.01, 0.12, 0.25, E('#7ad0ff', 1.8), 0, 1.13, 0.0, 8);
  anim(flame, 'pulse', { speed: 6, amp: 0.4 });
  // Eingang: Bogen vorne
  tor(g, 0.9, 0.1, gold(), 0, 0.3, R * 0.8, Math.PI, 14);
  sign(g, 'Boost-Labor', 'Neue Boosts alle 10 Minuten', { bg: '#5a3ab0', fg: '#ffffff', y: 0.62, z: 2.6 });
  g.userData.shop = 'boosts';
  g.userData.steam = [0, topY + 1.35, 0];
  return g;
}

// ── Aura-Tempel als Galaxie (Werkstatt-Wunsch): dunkle Sternenkuppel auf einem Sockel, darüber eine Spiralgalaxie mit
// leuchtendem Kern, die sich dreht, Planeten mit Ringen kreisen; innen die Aura-Kugel; eigener Aura-Shop ──
export function auraShop(k) {
  const { M, E, box, cyl, sph, tor, grp, half, anim, glass, sign, gold, rand } = k;
  const g = new THREE.Group();
  const night = M('#1a1440', { roughness: 0.6 }), rim = M('#2a2060', { roughness: 0.5 });
  const R = 2.1;
  // Sockel in Stufen mit Sternbild-Linien
  cyl(g, R + 0.55, R + 0.65, 0.2, night, 0, 0.1, 0, 28);
  cyl(g, R + 0.3, R + 0.4, 0.18, rim, 0, 0.29, 0, 28);
  tor(g, R + 0.35, 0.05, E('#9ad8ff', 1.2), 0, 0.39, 0, TAU, 28, Math.PI / 2, 0, 0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    sph(g, 0.05, E('#ffffff', 1.8), Math.cos(a) * (R + 0.48), 0.2, Math.sin(a) * (R + 0.48), 6);
  }
  // Sternenkuppel: dunkles Glas mit Sternen darin, Goldrand
  half(g, R, glass('#2a1a6a', 0.62, 0.35), 0, 0.4, 0, true, 0.95);
  tor(g, R, 0.08, gold(), 0, 0.42, 0, TAU, 28, Math.PI / 2, 0, 0);
  for (let i = 0; i < 26; i++) {
    const a = rand() * TAU, v = 0.15 + rand() * 0.75, rr = R * 0.92 * Math.sqrt(1 - v * v);
    const st = sph(g, 0.03 + rand() * 0.04, E(['#ffffff', '#cfe8ff', '#ffd8f0'][i % 3], 2), Math.cos(a) * rr, 0.4 + v * R * 0.9, Math.sin(a) * rr, 6);
    if (i % 4 === 0) anim(st, 'pulse', { speed: 1.5 + rand() * 2, amp: 0.7 });
  }
  // Eingang vorne: Bogen aus Sternen
  tor(g, 0.95, 0.09, E('#c98bff', 1.3), 0, 0.4, R * 0.95, Math.PI, 16);
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI;
    sph(g, 0.07, E('#ffffff', 2), Math.cos(a) * 0.95, 0.4 + Math.sin(a) * 0.95, R * 0.95 + 0.06, 6);
  }
  // innen: leuchtender Galaxienkern auf einem Sockel mit Aura-Kugel
  cyl(g, 0.45, 0.6, 0.6, rim, 0, 0.7, 0, 16);
  const orb = sph(g, 0.45, E('#e0b8ff', 1.5, { transparent: true, opacity: 0.85 }), 0, 1.45, 0, 16);
  anim(orb, 'bob', { speed: 1.2, amp: 0.1 });
  const inner = grp(g, 0, 1.45, 0);
  tor(inner, 0.8, 0.035, E('#5ad1ff', 1.3), 0, 0, 0, TAU, 20, Math.PI / 2, 0, 0);
  inner.rotation.x = 0.4;
  anim(inner, 'spin', { speed: 0.8, axis: [0, 1, 0] });
  // Spiralgalaxie über der Kuppel: zwei Arme aus Lichtpunkten, heller Kern, dreht sich langsam
  const top = 0.4 + R * 0.95;
  cyl(g, 0.06, 0.12, 0.7, gold(), 0, top + 0.3, 0, 8);
  const gal = grp(g, 0, top + 0.95, 0);
  gal.rotation.x = 0.35;
  const spin = grp(gal, 0, 0, 0);
  sph(spin, 0.32, E('#fff2c8', 2.2), 0, 0, 0, 12);
  sph(spin, 0.55, E('#ffb0e8', 0.9, { transparent: true, opacity: 0.45 }), 0, 0, 0, 12).scale.set(1, 0.35, 1);
  const armCols = ['#c98bff', '#7ad0ff', '#ff8ad8', '#ffffff'];
  for (let arm = 0; arm < 2; arm++)
    for (let i = 0; i < 16; i++) {
      const t = i / 16, a = arm * Math.PI + t * 4.2, r = 0.35 + t * 1.6;
      sph(spin, 0.09 - t * 0.04, E(armCols[(i + arm) % armCols.length], 1.8), Math.cos(a) * r, (rand() - 0.5) * 0.08, Math.sin(a) * r, 6);
    }
  anim(spin, 'spin', { speed: 0.35, axis: [0, 1, 0] });
  // Planeten auf Bahnen um die Kuppel
  const planets = [['#ff9a5a', 0.22, R + 0.9, 1.6, true], ['#5ad1ff', 0.16, R + 1.2, 2.6, false], ['#8cff7a', 0.13, R + 0.7, 3.3, false]];
  planets.forEach(([c, size, rad, h, ringed], i) => {
    const orbit = grp(g, 0, 0, 0);
    const p = sph(orbit, size, M(c, { roughness: 0.5, emissive: c, emissiveIntensity: 0.3 }), rad, h, 0, 12);
    if (ringed) tor(orbit, size * 1.7, 0.025, E('#ffe7a8', 1), rad, h, 0, TAU, 16, Math.PI / 2 + 0.4, 0, 0);
    void p;
    orbit.rotation.y = i * 2.1;
    anim(orbit, 'spin', { speed: 0.25 + i * 0.12, axis: [0, 1, 0] });
  });
  sign(g, 'Aura-Tempel', 'Auras an deiner Figur ansehen', { bg: '#1a1440', fg: '#e0b8ff', y: 0.62, z: R + 0.9 });
  g.userData.shop = 'auras';
  return g;
}

// ── Robux-Shop ──
export function robuxShop(k) {
  const { M, E, box, cyl, tor, grp, anim, sign, gold, glass } = k;
  const g = new THREE.Group();
  const green = M('#1e9a52', { roughness: 0.5 }), dark = M('#14341f'), white = M('#f4fff6');
  const W = 4.2, D = 3.4, H = 2.8;
  box(g, W + 0.4, 0.25, D + 0.4, M('#2a2a32'), 0, 0.12, 0);
  box(g, W, 0.06, D, gold(), 0, 0.27, 0);
  // Pavillon: Rückwand, Seiten aus Glas mit grünen Rahmen, Dach mit Goldkante
  box(g, W, H, 0.2, white, 0, 0.3 + H / 2, -D / 2);
  for (const s of [-1, 1]) {
    box(g, 0.2, H, D, white, s * W / 2, 0.3 + H / 2, 0);
    box(g, 0.24, H, 0.24, green, s * W / 2, 0.3 + H / 2, D / 2);
    // Schaufenster mit Bannern
    box(g, 1.3, 1.5, 0.05, glass('#c8fff0', 0.35), s * 1.35, 1.35, D / 2);
    const banner = box(g, 1.1, 1.3, 0.03, E(s < 0 ? '#ffcf4a' : '#5ad1ff', 0.6), s * 1.35, 1.35, D / 2 - 0.08);
    banner.userData.rbx = { name: s < 0 ? 'RobuxBannerLinks' : 'RobuxBannerRechts' };
  }
  box(g, W + 0.5, 0.35, D + 0.5, green, 0, 0.3 + H + 0.17, 0);
  box(g, W + 0.6, 0.06, D + 0.6, gold(), 0, 0.3 + H + 0.37, 0);
  // Robux-Sechseck über dem Shop, dreht sich
  const rbx = grp(g, 0, 0.3 + H + 1.6, 0);
  cyl(rbx, 0.95, 0.95, 0.22, E('#2ad86a', 0.8), 0, 0, 0, 6, Math.PI / 2, 0, 0).rotation.z = Math.PI / 6;
  cyl(rbx, 0.62, 0.62, 0.26, M('#0f4a24'), 0, 0, 0, 6, Math.PI / 2, 0, 0).rotation.z = Math.PI / 6;
  box(rbx, 0.36, 0.36, 0.3, E('#2ad86a', 1), 0, 0, 0, 0, 0, Math.PI / 4);
  tor(rbx, 1.02, 0.05, gold(), 0, 0, 0, TAU, 6, 0, 0, Math.PI / 6);
  anim(rbx, 'spin', { speed: 0.9, axis: [0, 1, 0] });
  cyl(g, 0.06, 0.06, 0.9, gold(), 0, 0.3 + H + 0.8, 0, 8);
  // Theke und Lichtleiste
  box(g, 2.2, 0.85, 0.6, dark, 0, 0.72, -0.6);
  box(g, 2.3, 0.06, 0.7, gold(), 0, 1.17, -0.6);
  const strip = box(g, W, 0.06, 0.06, E('#2ad86a', 1.6), 0, 0.3 + H - 0.1, D / 2 + 0.05);
  anim(strip, 'pulse', { speed: 2.2, amp: 0.4 });
  sign(g, 'Robux-Shop', 'Angebote & VIP-Pass', { bg: '#14341f', fg: '#7aff9a', y: 0.3 + H - 0.45, z: D / 2 + 0.14 });
  // Händlerin vor dem Eingang (begrüßt im Spiel, „RobuxNPC“)
  if (k.npc) {
    const n = k.npc('#1e9a52');
    n.position.set(-1.2, 0.27, D / 2 + 0.6);
    n.name = 'RobuxNPC';
    n.traverse((o) => o.isMesh && (o.userData.rbx = { ...(o.userData.rbx || {}), name: 'RobuxNPC' }));
    g.add(n);
  }
  g.userData.shop = 'robux';
  return g;
}

// ── Taschen-Laden: große Tasche ──
export function bagShop(k) {
  const { M, E, box, cyl, sph, tor, grp, glass, sign, gold, gemBag, anim } = k;
  const g = new THREE.Group();
  const cloth = M('#3a6ad8', { roughness: 0.9 }), cloth2 = M('#2a50b0', { roughness: 0.9 }), leather = M('#8a5a32', { roughness: 0.8 }), metal = M('#c8ccd4', { metalness: 0.6, roughness: 0.35 });
  const W = 4.0, D = 3.0, H = 3.6;
  // Körper: Kasten mit abgerundeten Kanten (Zylinder an den senkrechten Kanten, Kuppel oben)
  box(g, W - 0.6, H, D, cloth, 0, H / 2 + 0.1, 0);
  box(g, W, H, D - 0.6, cloth, 0, H / 2 + 0.1, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.3, 0.3, H, cloth, sx * (W / 2 - 0.3), H / 2 + 0.1, sz * (D / 2 - 0.3), 14);
  cyl(g, D / 2, D / 2, W - 0.6, cloth, 0, H + 0.1, 0, 20, 0, 0, Math.PI / 2).scale.set(1, 1, 0.55);
  // Reißverschluss oben (Nahtlinie) mit Zipper
  for (let i = 0; i < 9; i++) box(g, 0.08, 0.04, 0.12, metal, -1.6 + i * 0.4, H + 0.1 + D * 0.27, 0);
  box(g, 0.2, 0.08, 0.3, gold(), 1.2, H + 0.12 + D * 0.27, 0.12);
  // Tragegriff
  tor(g, 0.7, 0.1, leather, 0, H + 0.1 + D * 0.27, 0, Math.PI, 14);
  // Vordertasche mit Schaufenster, Klappe und Schnallen
  box(g, W - 0.8, 1.9, 0.5, cloth2, 0, 1.25, D / 2 + 0.2);
  box(g, 2.4, 1.3, 0.05, glass('#dff4ff', 0.35), 0, 1.25, D / 2 + 0.47);
  for (const [w, h, dx, dy] of [[2.5, 0.07, 0, 0.68], [2.5, 0.07, 0, -0.68], [0.07, 1.4, -1.24, 0], [0.07, 1.4, 1.24, 0]]) box(g, w, h, 0.06, leather, dx, 1.25 + dy, D / 2 + 0.47);
  box(g, W - 0.7, 0.5, 0.56, cloth, 0, 2.4, D / 2 + 0.22, -0.15, 0, 0); // Klappe
  for (const sx of [-0.9, 0.9]) {
    box(g, 0.14, 0.8, 0.05, leather, sx, 2.15, D / 2 + 0.52);
    box(g, 0.22, 0.18, 0.06, gold(), sx, 1.85, D / 2 + 0.53);
  }
  // Rucksäcke hängen im Schaufenster
  ['#c98a4b', '#8a9aa8', '#e8c060', '#5ad1ff', '#b07bff'].forEach((c, i) => {
    const b = gemBag(c, 0.16 + i * 0.012);
    b.position.set(-0.9 + i * 0.45, 0.85, D / 2 + 0.3);
    g.add(b);
    const hook = cyl(g, 0.01, 0.01, 0.35, metal, -0.9 + i * 0.45, 1.55, D / 2 + 0.3, 4);
    void hook;
    anim(b, 'sway', { speed: 1 + i * 0.15, amp: 0.06, axis: [0, 0, 1] });
    // eigene Kennung „edelsteintasche“ (Teilename PFX:edelsteintasche:…): die Lobby (lobby/) zeigt die Taschen erst
    // nach der ersten Supernova; PortalFx bewegt sie wie alle anderen Teile
    b.userData.pfx.id = 'edelsteintasche';
  });
  // Seitentaschen und Träger hinten
  for (const sx of [-1, 1]) {
    box(g, 0.4, 1.4, 1.6, cloth2, sx * (W / 2 + 0.15), 1.1, 0);
    box(g, 0.3, 3.0, 0.12, leather, sx * 0.9, 1.9, -D / 2 - 0.05);
  }
  // Eingang seitlich der Vordertasche
  const gem = sph(g, 0.22, E('#9ff0ff', 1.2), 0, 2.85, D / 2 + 0.55, 10);
  anim(gem, 'pulse', { speed: 1.8, amp: 0.4 });
  sign(g, 'Taschen-Laden', 'Edelstein-Taschen', { bg: '#2a5ab0', fg: '#ffffff', y: 0.35, z: D / 2 + 0.6 });
  g.userData.shop = 'taschen';
  return g;
}

// ── Verkaufen: Schatztruhe mit Händler ──
// Händler „Goldbart“ vor der Schatztruhe (Werkstatt-Wunsch „Verkaufen-NPC verbessern“): Figur im Roblox-Stil, aber mit
// eigenem Gesicht (Augen, Brauen, Nase, grauer Vollbart und Schnurrbart, goldenes Monokel), Dreispitz mit Feder,
// weißes Hemd, rote Weste mit Goldknöpfen, Gürtel mit Münzbeutel, Stiefel; eine Hand hält eine Goldmünze hoch, die
// andere winkt. Davor ein kleiner Verkaufsstand mit Goldwaage, Münzstapeln und Rechnungsbuch.
function traderNpc(k) {
  const { M, E, add, box, cyl, sph, grp, anim, gold } = k;
  const g = new THREE.Group();
  const skin = M('#f2c8a0'), shirt = M('#f4f0e6'), vest = M('#a8242a', { roughness: 0.7 }), pants = M('#2a2f40'), boot = M('#3a2416', { roughness: 0.6 });
  const beard = M('#c8c4bc', { roughness: 1 }), hat = M('#2a1e18', { roughness: 0.8 });
  // Beine und Stiefel
  for (const x of [-0.13, 0.13]) {
    box(g, 0.24, 0.42, 0.24, pants, x, 0.43, 0);
    box(g, 0.27, 0.2, 0.32, boot, x, 0.1, 0.03);
    box(g, 0.29, 0.06, 0.3, boot, x, 0.22, 0);
  }
  // Rumpf: Hemd, Weste, Knöpfe, Gürtel mit Schnalle und Münzbeutel
  box(g, 0.52, 0.56, 0.27, shirt, 0, 0.92, 0);
  for (const sx of [-1, 1]) box(g, 0.2, 0.54, 0.29, vest, sx * 0.16, 0.93, 0);
  for (let i = 0; i < 3; i++) sph(g, 0.022, gold(), 0.07, 1.08 - i * 0.12, 0.15, 6);
  box(g, 0.54, 0.08, 0.3, M('#3a2416'), 0, 0.68, 0);
  box(g, 0.1, 0.09, 0.02, gold(), 0, 0.68, 0.16);
  const pouch = sph(g, 0.1, M('#8a5a32', { roughness: 0.9 }), 0.2, 0.6, 0.14, 8);
  pouch.scale.set(1, 1.2, 0.8);
  cyl(g, 0.035, 0.05, 0.05, gold(), 0.2, 0.73, 0.14, 6);
  // Arme: links winkt (schwingt), rechts hält eine Goldmünze hoch
  const armL = grp(g, -0.38, 1.17, 0);
  box(armL, 0.22, 0.4, 0.22, shirt, 0, -0.17, 0);
  box(armL, 0.2, 0.14, 0.2, skin, 0, -0.42, 0);
  armL.rotation.z = -2.5;
  anim(armL, 'sway', { speed: 3, amp: 0.35, axis: [0, 0, 1] });
  const armR = grp(g, 0.38, 1.17, 0);
  box(armR, 0.22, 0.4, 0.22, shirt, 0, -0.17, 0);
  box(armR, 0.2, 0.14, 0.2, skin, 0, -0.42, 0);
  armR.rotation.x = -1.1;
  const coin = cyl(armR, 0.11, 0.11, 0.025, gold(), 0, -0.55, 0.02, 14, Math.PI / 2, 0, 0);
  anim(coin, 'spin', { speed: 2, axis: [0, 1, 0] });
  // Kopf mit Gesicht, Bart und Monokel
  const head = grp(g, 0, 1.38, 0);
  box(head, 0.38, 0.36, 0.34, skin, 0, 0, 0);
  box(head, 0.08, 0.1, 0.08, M('#e8b088'), 0, -0.01, 0.2);
  for (const sx of [-1, 1]) {
    box(head, 0.06, 0.07, 0.02, M('#141018'), sx * 0.09, 0.06, 0.175);
    box(head, 0.11, 0.025, 0.02, beard, sx * 0.09, 0.12, 0.175, 0, 0, -sx * 0.15);
    box(head, 0.12, 0.04, 0.03, beard, sx * 0.06, -0.08, 0.185, 0, 0, sx * 0.25); // Schnurrbart
  }
  box(head, 0.4, 0.2, 0.12, beard, 0, -0.2, 0.14);
  box(head, 0.28, 0.14, 0.1, beard, 0, -0.33, 0.13);
  box(head, 0.14, 0.08, 0.08, beard, 0, -0.42, 0.12);
  const mono = add(head, new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 14), gold()), 0.09, 0.06, 0.19);
  mono.userData.rbx = { segs: 12 };
  box(head, 0.006, 0.18, 0.006, gold(), 0.14, -0.05, 0.19);
  // Dreispitz mit Goldrand und Feder
  cyl(head, 0.3, 0.32, 0.06, hat, 0, 0.21, 0, 3);
  cyl(head, 0.32, 0.33, 0.02, gold(), 0, 0.185, 0, 3);
  cyl(head, 0.17, 0.2, 0.2, hat, 0, 0.32, 0, 12);
  const feather = grp(head, -0.12, 0.38, -0.05);
  const fe = box(feather, 0.05, 0.32, 0.02, M('#ff4058'), 0, 0.16, 0);
  fe.rotation.z = 0.5;
  anim(feather, 'sway', { speed: 1.6, amp: 0.2, axis: [0, 0, 1] });
  anim(head, 'sway', { speed: 0.9, amp: 0.08, axis: [0, 1, 0] });
  g.scale.setScalar(1.25);
  return g;
}

// Verkaufsstand vor dem Händler: Tisch, Goldwaage mit zwei Schalen, Münzstapel, aufgeschlagenes Rechnungsbuch
function traderStand(k) {
  const { M, box, cyl, sph, gold } = k;
  const g = new THREE.Group();
  const wood = M('#7a4a26', { roughness: 0.9 });
  box(g, 1.3, 0.06, 0.55, wood, 0, 0.7, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.06, 0.7, 0.06, wood, sx * 0.58, 0.35, sz * 0.22);
  box(g, 1.32, 0.18, 0.04, M('#a8302a'), 0, 0.6, 0.27);
  // Goldwaage
  cyl(g, 0.12, 0.15, 0.04, gold(), -0.3, 0.75, 0, 12);
  cyl(g, 0.02, 0.02, 0.38, gold(), -0.3, 0.94, 0, 6);
  box(g, 0.5, 0.025, 0.025, gold(), -0.3, 1.12, 0, 0, 0, 0.12);
  for (const [x, y] of [[-0.54, 1.06], [-0.06, 1.15]]) {
    cyl(g, 0.006, 0.006, 0.12, gold(), x, y - 0.06, 0, 4);
    cyl(g, 0.1, 0.07, 0.03, gold(), x, y - 0.13, 0, 12);
  }
  sph(g, 0.04, gold(), -0.54, 0.95, 0, 6);
  // Münzstapel
  [[0.1, 4], [0.24, 6], [0.38, 3]].forEach(([x, n]) => {
    for (let i = 0; i < n; i++) cyl(g, 0.06, 0.06, 0.02, gold(), x, 0.745 + i * 0.022, 0.08, 10);
  });
  // Rechnungsbuch mit Feder
  box(g, 0.3, 0.03, 0.22, M('#5a2a1a'), 0.3, 0.75, -0.1, 0, 0.2, 0);
  box(g, 0.27, 0.01, 0.2, M('#f4ead0'), 0.3, 0.77, -0.1, 0, 0.2, 0);
  box(g, 0.012, 0.012, 0.22, M('#ffffff'), 0.38, 0.8, -0.12, 0.5, 0.6, 0);
  return g;
}

export function chestShop(k) {
  const { M, E, add, box, cyl, sph, tor, grp, anim, sign, gold, npc, rand } = k;
  const g = new THREE.Group();
  const wood = M('#8a5a32', { roughness: 0.9 }), woodD = M('#6a4220', { roughness: 0.9 }), iron = M('#4a4a52', { metalness: 0.6, roughness: 0.4 });
  const W = 4.4, D = 2.8, H = 1.9;
  // Kasten aus Brettern mit Goldbeschlägen
  box(g, W, H, D, wood, 0, H / 2, 0);
  for (let i = 1; i < 5; i++) box(g, W + 0.02, 0.04, D + 0.02, woodD, 0, (H / 5) * i, 0);
  for (const x of [-W / 2 + 0.35, 0, W / 2 - 0.35]) box(g, 0.24, H + 0.04, D + 0.06, gold(), x, H / 2, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.3, H + 0.06, 0.3, iron, sx * W / 2, H / 2, sz * D / 2);
  // Nieten an den Eisenecken, Füße, großes Schloss mit Schlüsselloch und Überfalle (Werkstatt-Wunsch: mehr Details)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    for (let y = 0.25; y < H; y += 0.42) sph(g, 0.045, M('#c8ccd4', { metalness: 0.8, roughness: 0.3 }), sx * (W / 2 + 0.16), y, sz * (D / 2 - 0.05), 6);
    cyl(g, 0.2, 0.26, 0.22, iron, sx * (W / 2 - 0.2), -0.02, sz * (D / 2 - 0.2), 10);
  }
  box(g, 0.7, 0.75, 0.14, gold(), 0, H - 0.45, D / 2 + 0.07);
  box(g, 0.78, 0.83, 0.1, M('#8a6a1a', { metalness: 0.7, roughness: 0.4 }), 0, H - 0.45, D / 2 + 0.03);
  cyl(g, 0.08, 0.08, 0.05, M('#1a1410'), 0, H - 0.38, D / 2 + 0.15, 8, Math.PI / 2, 0, 0);
  box(g, 0.05, 0.16, 0.05, M('#1a1410'), 0, H - 0.5, D / 2 + 0.15);
  box(g, 0.24, 0.5, 0.08, gold(), 0, H - 0.05, D / 2 + 0.12);
  // Münzberg innen mit Edelsteinen und Licht von innen
  for (let i = 0; i < 30; i++) {
    cyl(g, 0.2, 0.2, 0.05, gold(), (rand() - 0.5) * (W - 0.8), H + 0.05 + rand() * 0.45, (rand() - 0.5) * (D - 0.8), 12, (rand() - 0.5) * 1.2, 0, (rand() - 0.5) * 1.2);
  }
  const pile = sph(g, 1.6, gold(), 0, H - 0.5, 0, 16);
  pile.scale.set(1.25, 0.45, 0.75);
  ['#ff4058', '#3ee08a', '#5ad1ff', '#c98bff', '#ffd23f'].forEach((c, i) => {
    const gem = add(g, new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), E(c, 0.9)), -1.4 + i * 0.7, H + 0.32 + (i % 2) * 0.12, (i % 2 ? 0.25 : -0.2));
    gem.scale.set(0.8, 1.2, 0.8);
    gem.userData.rbx = { facets: true };
  });
  const shine = sph(g, 1.4, E('#ffe08a', 1.0, { transparent: true, opacity: 0.18 }), 0, H + 0.4, 0, 12);
  shine.scale.set(1.3, 0.6, 0.8);
  anim(shine, 'pulse', { speed: 1.4, amp: 0.5 });
  // gewölbter Deckel (Werkstatt-Wunsch „echter Deckel“): Bogen aus Brettern über die ganze Breite, drei Goldbänder,
  // Seitenteile, rote Samt-Innenseite, Scharniere hinten; weit nach hinten geklappt. Im Spiel bewegt er sich beim
  // Verkaufen („TruhenDeckel“ um „TruhenScharnier“).
  const lid = grp(g, 0, H, -D / 2);
  const OPEN = 1.75; // gut 100° offen, schräg nach hinten (Werkstatt-Wunsch „weniger weit offen“)
  lid.rotation.x = -OPEN;
  const r = D / 2, N = 14; // mehr, schmalere Bretter: runder Bogen ohne Lücken
  const chord = 2 * r * Math.sin(Math.PI / (2 * N)) + 0.05;
  for (let i = 0; i < N; i++) {
    const th = ((i + 0.5) / N) * Math.PI;
    const y = Math.sin(th) * r, z = r + Math.cos(th) * r;
    box(lid, W, 0.12, chord, i % 2 ? wood : woodD, 0, y, z, th + Math.PI / 2, 0, 0);
    // Samt innen
    box(lid, W - 0.2, 0.04, chord - 0.02, M('#8a1a2a', { roughness: 1 }), 0, Math.sin(th) * (r - 0.09), r + Math.cos(th) * (r - 0.09), th + Math.PI / 2, 0, 0);
    for (const x of [-W / 2 + 0.35, 0, W / 2 - 0.35]) box(lid, 0.26, 0.05, chord + 0.01, gold(), x, Math.sin(th) * (r + 0.08), r + Math.cos(th) * (r + 0.08), th + Math.PI / 2, 0, 0);
  }
  for (const sx of [-1, 1]) {
    // Seitenteil als Halbkreis aus senkrechten Brettern (ein Roblox-Zylinder lässt sich nicht halbieren)
    for (let j = 0; j < 7; j++) {
      const zc = ((j + 0.5) / 7) * 2 * r, h = Math.sqrt(Math.max(0.01, r * r - (zc - r) * (zc - r)));
      box(lid, 0.12, h, (2 * r) / 7 + 0.01, j % 2 ? wood : woodD, sx * (W / 2 - 0.06), h / 2, zc);
    }
    // Scharniere
    cyl(g, 0.08, 0.08, 0.4, iron, sx * 1.4, H, -D / 2 - 0.02, 8, 0, 0, Math.PI / 2);
  }
  // Griff vorne am Deckel
  tor(lid, 0.18, 0.035, gold(), 0, 0.05, 2 * r + 0.08, Math.PI, 10, 0, 0, Math.PI);
  // goldene Verzierung: Eckbeschläge an der Vorderkante, Ornament mit Edelstein oben in der Mitte des Bogens
  for (const sx of [-1, 1]) {
    box(lid, 0.34, 0.16, 0.34, gold(), sx * (W / 2 - 0.12), 0.06, 2 * r - 0.1);
    box(lid, 0.34, 0.16, 0.34, gold(), sx * (W / 2 - 0.12), 0.06, 0.1);
    box(lid, 0.3, 0.3, 0.06, gold(), sx * (W / 2 - 0.12), r * 0.75, r, 0, 0, 0).rotation.y = Math.PI / 2;
  }
  cyl(lid, 0.32, 0.32, 0.06, gold(), 0, r + 0.12, r, 16);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    box(lid, 0.12, 0.05, 0.12, gold(), Math.cos(a) * 0.4, r + 0.11, r + Math.sin(a) * 0.4, 0, a + Math.PI / 4, 0);
  }
  const jewel = add(lid, new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), E('#ff4058', 1.1)), 0, r + 0.24, r);
  jewel.scale.set(1, 0.7, 1);
  jewel.userData.rbx = { facets: true };
  lid.traverse((o) => o.isMesh && (o.userData.rbx = { ...(o.userData.rbx || {}), name: 'TruhenDeckel' }));
  marker(lid, 'TruhenScharnier', 0, 0, 0);
  // Ketten halten den offenen Deckel: von der Vorderkante des Deckels zur Seitenwand der Truhe
  for (const sx of [-1, 1]) {
    const x = sx * (W / 2 - 0.05);
    const P = new THREE.Vector3(x, H + 2 * r * Math.sin(OPEN), -D / 2 + 2 * r * Math.cos(OPEN));
    const A = new THREE.Vector3(sx * (W / 2 + 0.04), H - 0.15, -D / 2 + 0.75);
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const q = A.clone().lerp(P, i / n);
      q.y -= Math.sin((i / n) * Math.PI) * 0.12; // leicht durchhängend
      const link = add(g, new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 4, 8), iron), q.x, q.y, q.z);
      link.lookAt(g.localToWorld(P.clone()));
      if (i % 2) link.rotateZ(Math.PI / 2);
      link.userData.rbx = { segs: 8 };
    }
    sph(g, 0.06, iron, A.x, A.y, A.z, 6);
  }
  // Glitzern über den Münzen
  for (let i = 0; i < 5; i++) {
    const s = sph(g, 0.06, E('#fff6c0', 2), -1.5 + i * 0.75, H + 0.75, (i % 2) * 0.4 - 0.2, 6);
    anim(s, 'pulse', { speed: 2.2 + i * 0.3, amp: 0.7 });
  }
  // Händler „Goldbart“ vor der Truhe, auf einem Teppich mit Goldrand, davor sein Verkaufsstand (etwas seitlich, damit
  // der Weg zur Truhe frei bleibt)
  box(g, 2.0, 0.03, 1.3, M('#a8302a'), 0.3, 0.02, D / 2 + 1.0);
  box(g, 2.1, 0.02, 1.4, gold(), 0.3, 0.01, D / 2 + 1.0);
  const n = traderNpc(k);
  n.position.set(-0.55, 0, D / 2 + 0.75);
  n.rotation.y = 0.25;
  const stand = traderStand(k);
  stand.position.set(0.75, 0, D / 2 + 1.05);
  stand.rotation.y = -0.15;
  g.add(stand);
  n.name = 'HaendlerNPC';
  n.traverse((o) => o.isMesh && (o.userData.rbx = { ...(o.userData.rbx || {}), name: 'HaendlerNPC' }));
  g.add(n);
  // Ziel der fliegenden Münzen beim Verkaufen (unsichtbar, über dem Münzberg)
  marker(g, 'TruhenZiel', 0, H + 0.6, 0);
  sign(g, 'Verkaufen', 'Sprich mit dem Händler', { w: 2.4, bg: '#6a4220', fg: '#ffcf4a', y: H + 2.9, z: -D / 2 - 0.5 });
  for (const sx of [-1, 1]) cyl(g, 0.05, 0.05, 2.9, M('#5a3a20'), sx * 1.0, H + 1.45, -D / 2 - 0.55, 8);
  g.userData.shop = 'verkaufen';
  return g;
}

// ── Quests: Tafel mit Quest-Geber ──
export function questSpot(k) {
  const { M, E, box, cyl, grp, anim, sign, npc } = k;
  const g = new THREE.Group();
  const wood = M('#6b4a2e', { roughness: 0.9 });
  box(g, 3.2, 0.12, 2.0, M('#b8ae9c'), 0, 0.06, 0);
  for (const sx of [-1, 1]) box(g, 0.16, 2.6, 0.16, wood, sx * 1.15, 1.3, -0.4);
  box(g, 2.5, 1.5, 0.12, M('#8a5a3a'), 0, 1.75, -0.4);
  box(g, 2.7, 0.18, 0.4, M('#5a3a20'), 0, 2.6, -0.4);
  ['#fff6d0', '#d0f0ff', '#ffd0e0', '#e0ffd0', '#fff6d0', '#ffe0b0'].forEach((c, i) => {
    const n = box(g, 0.5, 0.55, 0.02, M(c), -0.85 + (i % 3) * 0.85, 1.95 - Math.floor(i / 3) * 0.6, -0.33, 0, 0, (i % 2 ? 0.08 : -0.06));
    n.userData.rbx = { name: 'QuestZettel' };
  });
  const n = npc('#5aa84a');
  n.position.set(1.7, 0, 0.2);
  n.rotation.y = -0.4;
  n.name = 'QuestNPC';
  n.traverse((o) => o.isMesh && (o.userData.rbx = { ...(o.userData.rbx || {}), name: 'QuestNPC' }));
  g.add(n);
  // Ausrufezeichen über dem Quest-Geber
  const ex = grp(g, 1.7, 3.0, 0.2);
  box(ex, 0.14, 0.42, 0.14, E('#ffd23a', 1.6), 0, 0.15, 0);
  cyl(ex, 0.08, 0.08, 0.14, E('#ffd23a', 1.6), 0, -0.2, 0, 10);
  anim(ex, 'bob', { speed: 1.6, amp: 0.1 });
  sign(g, 'Quests', 'Tages- und Story-Aufgaben', { w: 2.2, h: 0.5, bg: '#3a5a2a', fg: '#ffe7a8', y: 2.95, z: -0.38 });
  g.userData.shop = 'quests';
  return g;
}

// ── Ranglisten: vier Tafeln ──
export const BOARDS = [
  ['spielzeit', 'Spielzeit', '#7ad0ff'],
  ['moneten', 'Meiste Moneten', '#ffd76a'],
  ['robux', 'Robux ausgegeben', '#5aff8a'],
  ['wiedergeburten', 'Wiedergeburten', '#ff8ac8'],
];
export function boardsSpot(k, leaderboard, rankRows) {
  const { M, E, box, anim, sign, gold, rand } = k;
  const g = new THREE.Group();
  const stone = M('#d8d0c0'), stoneD = M('#a89e8c');
  for (let i = 0; i < 2; i++) box(g, 16 - i, 0.22, 3.4 - i * 0.4, i ? stoneD : stone, 0, 0.11 + i * 0.22, -i * 0.15);
  BOARDS.forEach(([key, title, c], i) => {
    // nebeneinander, leicht zur Mitte gedreht (vorher überlappten sich die Tafeln)
    const a = (i - 1.5) * 0.12, x = (i - 1.5) * 3.75, z = -Math.abs(i - 1.5) * 0.25;
    const st = new THREE.Group();
    st.position.set(x, 0.44, z);
    st.rotation.y = -a;
    g.add(st);
    box(st, 3.3, 3.6, 0.4, stoneD, 0, 1.8, -0.2);
    for (const [w, h, dx, dy] of [[3.45, 0.14, 0, 3.6], [3.45, 0.14, 0, 0], [0.14, 3.6, -1.7, 1.8], [0.14, 3.6, 1.7, 1.8]]) box(st, w, h, 0.12, gold(), dx, dy, 0.02);
    const lb = leaderboard(title, c, rankRows(key === 'moneten' ? 'taler' : key === 'wiedergeburten' ? 'rebirths' : 'coins', rand));
    lb.position.set(0, -0.35, 0.05);
    lb.traverse((o) => o.isMesh && o.userData.rbx?.text && (o.userData.rbx = { ...o.userData.rbx, name: `Rangliste_${key}` }));
    st.add(lb);
    const lamp = box(st, 0.9, 0.18, 0.06, E(c, 1.2), 0, 3.85, 0.05);
    anim(lamp, 'pulse', { speed: 1.4 + i * 0.2, amp: 0.3 });
  });
  sign(g, 'Ruhmeshalle', 'Neu geladen alle 30 Minuten', { w: 3.2, h: 0.6, bg: '#3a2a12', fg: '#ffd76a', y: 0.62, z: 1.3 });
  g.userData.shop = 'ranglisten';
  return g;
}

// ── Event-Baufläche: leere Fläche mit Schild ──
export function eventSpot(k) {
  const { M, box, cyl, sign } = k;
  const g = new THREE.Group();
  box(g, 5.2, 0.05, 4.2, M('#c8b890', { roughness: 1 }), 0, 0.03, 0);
  for (const [w, d, x, z] of [[5.4, 0.12, 0, 2.15], [5.4, 0.12, 0, -2.15], [0.12, 4.3, 2.7, 0], [0.12, 4.3, -2.7, 0]]) box(g, w, 0.08, d, M('#8a7a5a'), x, 0.05, z);
  cyl(g, 0.05, 0.05, 1.3, M('#6b4a2e'), 0, 0.65, 2.3, 8);
  sign(g, 'Event-Baufläche', 'Hier kommt der nächste Event-Shop hin', { w: 2.6, h: 0.6, bg: '#3a2a4a', fg: '#ffd0f4', y: 1.35, z: 2.33 });
  g.userData.shop = 'event';
  return g;
}
