// Lager der Expedition aus der Milchstraße: In jeder Welt des Juwelnebels steht ein kleiner Ort aus Modellen
// (assets/modelle/bibliothek.glb), der erzählt, wer schon vor dem Spieler hier war. Ein Lager pro Welt, nach
// Wahrzeichen und Bauten, aber vor der Streu-Deko: So bleibt der Platz frei und nichts steckt ineinander.
// Einheiten der Webseite (1 Einheit = 8 Studs).

import * as THREE from 'three';
import { MODELS } from './modelCatalog.js';
import { model, stand, scatterModels } from './modelWorlds.js';

// teile: [Modell, Maßstab, x, z, Drehung?] relativ zur Mitte des Lagers. Ohne Drehung schaut das Modell zur Mitte.
// platz: Radius, der frei sein muss; boden: Farbe des festgetretenen Bodens; feuer: Lagerfeuer in der Mitte;
// streuen: [Modell, Anzahl, Maßstab von, bis] auf freie Plätze der Insel
const LAGER = {
  // Landeplatz: Hier ist die Expedition nach der Supernova angekommen
  quarzfeld: {
    platz: 3.2, boden: '#b8b0cc',
    teile: [['landingpad_small', 1.7, 0, 0, 0], ['spacetruck', 2.4, 2.5, 0.6, 0.5], ['solarpanel', 2.4, -2.5, 1.3], ['solarpanel', 2.4, -2.5, -1.3], ['cargo_A', 2, 1, -2.4], ['space_lights', 2.2, -0.8, 2.4]],
    auf: ['lander_A', 1.9],
  },
  // Stollen: Hier wird Amethyst abgebaut
  amethystgrotte: {
    platz: 3.1, boden: '#3c2a58',
    teile: [['building_mine_blue@hoehle', 2.3, 0, -1.3, 0], ['wheelbarrow', 3, 1, 1.5, 0.6], ['crates_stacked', 0.4, -2.2, 0.4], ['torch_lit', 1.5, 1.8, 0.2], ['lantern_standing', 0.9, -1.2, 1.7]],
    streuen: [['kristall_magisch', 4, 2, 3.2], ['kristall_stil', 3, 1.8, 2.6]],
  },
  // Karawane an einer versunkenen Ruine
  topasduenen: {
    platz: 2.8, boden: '#d8a452', feuer: true,
    teile: [['tent', 3, -1.7, -0.9], ['tent', 2.7, 0.4, -2], ['column', 0.85, 2, -0.8], ['rubble_half', 0.4, 2.1, 0.8], ['barrel', 3, -1.6, 1.2], ['crate_long_A', 2.8, 0.3, 2]],
  },
  // Holzfäller und Kräutersammler
  smaragdwald: {
    platz: 2.6, boden: '#4a6a3a', feuer: true,
    teile: [['tent', 3, -1.6, -0.9], ['resource_lumber', 2.6, 1.7, -0.8], ['crate_A_big', 3, 0.4, 1.9], ['target', 3.2, 1.9, 0.9], ['lantern_standing', 0.9, -1.4, 1.4]],
  },
  // Schrein am Weg zum Tempel, davor ein rotes Tor; kleine Pagoden auf der Insel verteilt
  jadetempel: {
    platz: 2.6, boden: '#a8b89a',
    teile: [['shrine', 0.9, 0, -0.9, 0], ['candle_triple', 1.2, -0.8, 0.2], ['candle_triple', 1.2, 0.8, 0.2], ['chest_gold', 0.45, 0, 0.5, 0], ['torii', 3.2, 0, 2.1, 0]],
    streuen: [['pagode_klein', 3, 2, 2.6]],
  },
  // Anglerplatz
  saphirsee: {
    platz: 2.5, boden: '#a8b4cc', feuer: true,
    teile: [['tent', 3, -1.5, -0.9], ['bucket_water', 3.2, 0.9, 1.1], ['barrel', 3, 1.7, -0.4], ['sack', 3.4, 1.3, -1.3], ['crate_open', 2.8, -0.8, 1.6]],
  },
  // Bohrturm für Rubine
  rubinvulkan: {
    platz: 3.2, boden: '#4a262e',
    teile: [['drill_structure', 1.9, 0, -0.4, 0], ['spacetruck', 2.4, 2.3, 1, -0.7], ['cargo_B', 2, -2.2, 0.4], ['containers_A', 2, -1, 2.1], ['space_lights', 2.2, 2.2, -1.4]],
  },
  // Aussichtspunkt; wenig Deko, wie für diese Welt gewünscht
  opalwolken: {
    platz: 1.9, boden: '#e8dcf6',
    teile: [['arch', 0.5, 0, -0.8, 0], ['chest_gold', 0.45, 0, 0.4, 0]],
  },
  // Schatzkammer unter freiem Himmel; wenig Deko, wie für diese Welt gewünscht
  diamantkern: {
    platz: 2.3, boden: '#b8dcea',
    teile: [['pillar_decorated', 0.6, -1.3, -1.1], ['pillar_decorated', 0.6, 1.3, -1.1], ['chest_gold', 0.8, 0, -0.4, 0]],
  },
};
export const LAGER_WELTEN = Object.keys(LAGER);

// Freien Platz suchen: zuerst weiter außen, der Weg vom Teleport zum Wahrzeichen bleibt frei
function platzSuchen(ctx, d) {
  for (const eng of [1, 0.9, 0.8]) {
    const p = ctx.spot(d * eng, 5, ctx.R - d - 0.8);
    if (p) return p;
  }
  return null;
}

// Baut das Lager der Welt. Gibt die Mitte zurück oder null, wenn die Welt keins hat oder kein Platz frei ist
export function lager(ctx, kit) {
  const def = LAGER[ctx.world.id];
  if (!def) return null;
  const c = platzSuchen(ctx, def.platz);
  for (const [id, n, von, bis] of def.streuen || []) scatterModels(ctx, n, [id], von, bis, { rMin: 4, rMax: ctx.R - 2.6 });
  if (!c) return null;
  // Der Eingang (+z im Lager) zeigt zur Inselmitte
  const w = Math.atan2(-c[0], -c[1]), sin = Math.sin(w), cos = Math.cos(w);
  const ort = (x, z) => [c[0] + x * cos + z * sin, c[1] - x * sin + z * cos];
  ctx.paint(c[0], c[1], def.platz * 0.85, def.boden, 'Ground');
  const steht = def.teile.map(([id, s, x, z, rot]) => {
    const [px, pz] = ort(x, z);
    return stand(ctx, model(id, s), px, pz, rot === undefined ? { face: c } : { rot: w + rot });
  });
  if (def.auf) {
    // Modell oben auf dem ersten Teil (Landefähre auf dem Landeplatz)
    const g = stand(ctx, model(...def.auf), c[0], c[1], { rot: w });
    const [pad, s] = [def.teile[0][0], def.teile[0][1]];
    g.position.y = steht[0].position.y + steht[0].userData.base + MODELS[pad].size[1] * s - g.userData.base;
  }
  if (def.feuer) feuer(ctx, kit, c);
  return c;
}

// Lagerfeuer: Steinring, gekreuzte Scheite, Flamme, Rauch
function feuer(ctx, kit, c) {
  const teile = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, stein = kit.rockMesh(0.13, '#8a8690', ctx.rand);
    stein.position.set(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4);
    teile.push(stein);
  }
  for (let i = 0; i < 3; i++) {
    const scheit = kit.at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), kit.M('#5a3a24')), 0, 0.12, 0);
    scheit.rotation.set(Math.PI / 2, 0, (i / 3) * Math.PI);
    teile.push(scheit);
  }
  const flamme = kit.at(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.5, 6), kit.E('#ffa03a', 1.8)), 0, 0.38, 0);
  teile.push(flamme);
  ctx.put(kit.group(...teile), c[0], c[1], { rot: false });
  ctx.anims.push((t) => flamme.scale.set(1, 1 + Math.sin(t * 9) * 0.15, 1));
  const y = ctx.height(c[0], c[1]);
  (ctx.shared.emitters = ctx.shared.emitters || []).push({ name: 'Lagerfeuer', keep: true, pos: [c[0], y + 0.6, c[1]], size: [0.2, 0.1, 0.2], colors: ['#ffd08a', '#ff7a2a'], particleSize: 0.09, sizeEnd: 0.02, rate: 7, speed: [0.5, 1], lifetime: [1, 2], spread: [14, 14], direction: 'Top', lightEmission: 1 });
}
