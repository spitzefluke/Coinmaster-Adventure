// Weltkarte: Planeten wählen, Welten als Karten mit Vorschaubild, große drehbare 3D-Ansicht.
// Die 3D-Ansicht zeigt die Welt 1:1 wie in Roblox: dieselben Teile wie der Export, Roblox-Licht,
// Roblox-Himmel und das Wetter aus dem Roblox-Modul WeatherFx (robloxWorld.js). Alles in Studs.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { HUB, PLANETS, WORLDS, planetById, worldById, worldsOf, REBIRTH, rebirthMultiplier, fmtLuck, fmtValue, fmtPrice, KULISSE, SUPERNOVA, GALAXIES, galaxyById } from './worlds.js';
import { ISLAND_RADIUS, islandRadius } from './worldFactory.js';
import { worldThumb } from './thumbs.js';
import { pixelRatio, loadSettings, skipAnimations } from '../../js/settings.js';
import { STUDS, FIGURE_STUDS } from './character.js';
import { buildRobloxWorld, showWeather, showWorldFx, showPortalFx, worldLua, addFigure } from './robloxWorld.js';
import { WEATHER, weatherAt, mutationForWeather, fmtMultiplier } from '../../muenzen/js/mutations.js';

// Kameraabstände wachsen mit der Inselgröße (Werte unten gelten für Radius 10, mal 8 für Studs)
const CS = (ISLAND_RADIUS / 10) * STUDS;
// der Spawn ist größer als die anderen Inseln: Kamera entsprechend weiter weg (höchstens bis zur Himmelskuppel)
const sizeOf = (w) => islandRadius(w) / ISLAND_RADIUS;
let lastSize = null;

const $ = (id) => document.getElementById(id);
let planet = 'hub'; // Start im Spawn
let current = WORLDS[0];

// ── 3D-Ansicht ──────────────────────────────────────────────────────────────

const canvas = $('viewer');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = loadSettings().quality !== 'niedrig';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(pixelRatio());

const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 6000);
camera.position.set(19 * CS, 12 * CS, 22 * CS);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 12 * CS;
controls.maxDistance = 44 * CS; // innerhalb der Himmelskuppel (640 Studs)
controls.maxPolarAngle = Math.PI * 0.62;
controls.target.set(0, 0.6 * STUDS, 0);
controls.autoRotate = !skipAnimations();
controls.autoRotateSpeed = 0.6;
// Für Tests: ?debug gibt Kamera und Steuerung frei (Ansicht von der Insel aus)
if (new URLSearchParams(location.search).has('debug')) window.__welt = { camera, controls, built: () => built };
let idleTimer;
controls.addEventListener('start', () => {
  controls.autoRotate = false;
  fly = null; // Ziehen unterbricht die Kamerafahrt
  clearTimeout(idleTimer);
});
controls.addEventListener('end', () => {
  idleTimer = setTimeout(() => (controls.autoRotate = !skipAnimations()), 4000);
});

let built = null; // { rw, data, model }
let lua = null;
worldLua().then((l) => (lua = l)).catch((e) => console.error('Luau konnte nicht starten', e));

// ── Größenvergleich mit einer normal großen Roblox-Figur ──
let compare = false, figure = null, fly = null;
const HOME = { target: new THREE.Vector3(0, 0.6 * STUDS, 0), dist: 30 * CS };

// Kamerarichtung mit freier Sicht: zuerst von außen, dann seitlich und von oben
function clearView(b, look, skip, prefer = null, dist = 4.6 * STUDS, ups = [0.42, 0.75, 1.3, 2.2]) {
  const out = (prefer ? prefer.clone().setY(0) : new THREE.Vector3(look.x, 0, look.z)).normalize();
  const ray = new THREE.Raycaster();
  const meshes = [];
  b.rw.scene.traverse((o) => {
    if (!o.isMesh || !o.visible || o.material.transparent || o.material.blending === THREE.AdditiveBlending || !o.geometry.attributes.normal) return;
    if (skip && o.userData.inst && skip.descendants().includes(o.userData.inst)) return;
    meshes.push(o);
  });
  b.rw.scene.updateMatrixWorld(true);
  for (const up of ups)
    for (const yaw of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) {
      const dir = out.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(new THREE.Vector3(0, up, 0)).normalize();
      const cam = look.clone().addScaledVector(dir, dist);
      const blocked = [-3, -0.8, 1.6].some((dy) => {
        const from = look.clone().add(new THREE.Vector3(0, dy, 0)), to = cam.clone().sub(from);
        ray.set(from, to.clone().normalize());
        ray.far = to.length();
        return ray.intersectObjects(meshes, false).length > 0;
      });
      if (!blocked) return dir;
    }
  return new THREE.Vector3(0, 1, 0.3);
}

function flyTo(target, dist, minDist, from) {
  controls.autoRotate = false;
  controls.minDistance = minDist;
  const off = (from ? from.clone() : camera.position.clone().sub(controls.target)).setLength(dist);
  fly = { t: 0, fromT: controls.target.clone(), toT: target.clone(), fromP: camera.position.clone(), toP: target.clone().add(off) };
}

let focused = false; // Kamera steht gerade bei einem Spawn-Bereich

function showWorld(w) {
  if (focused && w !== current) {
    focused = false;
    if (!compare) flyTo(HOME.target, HOME.dist * sizeOf(w), 12 * CS);
  }
  current = w;
  $('soon-cover').hidden = !w.soon;
  if (built) {
    lua?.call('__weatherReset');
    lua?.call('__worldFxReset');
    lua?.call('__portalFxReset');
    built.rw.dispose();
    built = null;
  }
  figure = null;
  if (!w.soon) {
    const s = sizeOf(w);
    controls.maxDistance = Math.min(48, 44 * s) * CS;
    if (lastSize === null) camera.position.sub(controls.target).multiplyScalar(s).add(controls.target);
    else if (s !== lastSize && !compare && !focused) flyTo(HOME.target, HOME.dist * s, 12 * CS);
    lastSize = s;
    built = buildRobloxWorld(w, { shadows: renderer.shadowMap.enabled });
    const count = built.data.parts.length + built.data.sky.length;
    $('rbx-count').textContent = `${count.toLocaleString('de-DE')} Roblox-Teile`;
    showWorldFx(built.rw, w.id);
    if (w.hub) showPortalFx(built);
    applyWeather();
    if (compare) {
      const spot = built.data.meta.spot;
      figure = addFigure(built.rw, spot, [spot[0] * 2, spot[1], spot[2] * 2]);
      const wide = Math.round(built.data.meta.radius * 2);
      $('size-info').innerHTML = `<strong>Figur</strong> ${FIGURE_STUDS.toLocaleString('de-DE')} Studs hoch · <strong>Insel</strong> ${wide} Studs breit ≈ ${Math.round(wide / 4)} Figuren nebeneinander`;
      const look = new THREE.Vector3(spot[0], spot[1] + 3.6, spot[2]);
      flyTo(look, 4.6 * STUDS, 1.6 * STUDS, clearView(built, look, figure));
    }
  }
  $('size-info').hidden = !compare || w.soon;
  $('rbx-count').hidden = w.soon;
  canvas.classList.remove('is-in');
  void canvas.offsetWidth;
  canvas.classList.add('is-in');
  renderInfo();
  renderStrip();
  history.replaceState(null, '', `#${w.id}`);
}

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Abstand so wählen, dass die ganze Insel auch in schmale Ansichten passt
    const fit = (12.4 * CS) / (Math.tan(THREE.MathUtils.degToRad(19)) * Math.min(camera.aspect, 1.6));
    const off = camera.position.clone().sub(controls.target);
    const s = sizeOf(current);
    off.setLength(Math.min(48 * CS, Math.max(27 * CS * s, fit * s)));
    camera.position.copy(controls.target).add(off);
  }
}

// nur zeichnen, wenn die Ansicht zu sehen ist
let visible = true;
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (!visible || !built) return;
  resize();
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / 1.4);
    const k = fly.t < 0.5 ? 2 * fly.t * fly.t : 1 - Math.pow(-2 * fly.t + 2, 2) / 2;
    controls.target.lerpVectors(fly.fromT, fly.toT, k);
    camera.position.lerpVectors(fly.fromP, fly.toP, k);
    if (fly.t >= 1) fly = null;
  }
  controls.update();
  camera.updateMatrixWorld();
  if (lua) {
    lua.setCamera(camera);
    lua.frame(dt);
  }
  built.rw.update(dt);
  built.rw.render(renderer, camera);
});

// ── Wetter ──
// 'live' = das Wetter, das gerade im Spiel herrscht; sonst eine feste Auswahl
let weatherMode = new URLSearchParams(location.search).get('wetter') || 'live', wfxId = null;
const pick = $('weather-pick');
pick.innerHTML = `<option value="live">Wetter: wie im Spiel</option>` + WEATHER.map((w) => `<option value="${w.id}">${w.name}</option>`).join('');
pick.value = WEATHER.some((w) => w.id === weatherMode) ? weatherMode : 'live';
weatherMode = pick.value;
const wantedWeather = () => (weatherMode === 'live' ? weatherAt().w.id : weatherMode);
function applyWeather() {
  if (!built) return;
  wfxId = wantedWeather();
  const mine = built;
  showWeather(built.rw, wfxId).then(() => {
    if (built !== mine) return;
  });
  const w = WEATHER.find((x) => x.id === wfxId);
  // Mutation des Wetters und die Chance, dass eine gefundene Münze sie bekommt
  const m = mutationForWeather(wfxId);
  const mut = m ? `${m.name} ${fmtMultiplier(m)} · ${m.chance.toLocaleString('de-DE')} % Chance pro Münze` : '';
  const text = weatherMode === 'live' ? `Gerade: ${w.name}${mut ? ` · ${mut}` : ' · keine Mutation'}` : mut;
  $('weather-live').hidden = !text;
  $('weather-live').textContent = text;
}
pick.addEventListener('change', () => {
  weatherMode = pick.value;
  applyWeather();
});
// Live-Wetter wechselt: neu anwenden
setInterval(() => weatherMode === 'live' && built && wantedWeather() !== wfxId && applyWeather(), 2000);

$('size-toggle').addEventListener('click', (e) => {
  compare = !compare;
  e.currentTarget.setAttribute('aria-pressed', String(compare));
  if (!compare) flyTo(HOME.target, HOME.dist * sizeOf(current), 12 * CS);
  showWorld(current);
});

// ── Planeten ────────────────────────────────────────────────────────────────

function renderPlanets() {
  $('planets').innerHTML = [HUB, ...PLANETS].map((p, i) => {
    const n = worldsOf(p.id).filter((w) => !w.soon).length;
    const sub = p.id === 'hub' ? 'Shops · Portale · Ranglisten' : p.soon ? 'Coming soon' : `${n} Welt${n === 1 ? '' : 'en'}${p.portal ? ` · ${p.portal.name}` : ''}`;
    // Übergang in die nächste Galaxie: Supernova-Tor statt Umlaufbahn
    const prev = [HUB, ...PLANETS][i - 1];
    const gate = i && p.galaxy && prev?.galaxy && p.galaxy !== prev.galaxy;
    const g = gate && galaxyById[p.galaxy];
    return `${!i ? '' : gate ? `<span class="galaxy-gate" style="--c:${g.color}" title="Ab ${SUPERNOVA.rebirths} Wiedergeburten: Supernova"><b>✦ Supernova</b><span>${g.name}</span></span>` : '<span class="orbit" aria-hidden="true"></span>'}
      <button type="button" class="planet${p.soon ? ' is-soon' : ''}" data-planet="${p.id}" aria-pressed="${p.id === planet}"
        style="--c:${p.color};--g:${p.glow};--s1:${p.surface[0]};--s2:${p.surface[1]};--s3:${p.surface[2]}">
        <span class="planet-ball" aria-hidden="true"></span>
        <span class="planet-name">${p.name}</span>
        <span class="planet-title">${p.title}</span>
        <span class="planet-sub">${sub}</span>
        ${p.neu ? '<span class="new-badge">Neu</span>' : ''}
      </button>`;
  }).join('');
  // gewählten Planeten in der (auf dem Handy scrollbaren) Leiste sichtbar machen
  const bar = $('planets'), sel = bar.querySelector('[aria-pressed="true"]');
  if (sel && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = sel.offsetLeft - (bar.clientWidth - sel.offsetWidth) / 2;
  $('planets').querySelectorAll('[data-planet]').forEach((b) =>
    b.addEventListener('click', () => {
      planet = b.dataset.planet;
      renderPlanets();
      showWorld(worldsOf(planet)[0]);
    }),
  );
}

// ── Info ────────────────────────────────────────────────────────────────────

function unlockText(w) {
  const p = planetById[w.planet];
  const list = worldsOf(w.planet);
  const i = list.indexOf(w);
  if (w.soon) return 'Kommt mit einem späteren Update';
  const parts = [];
  if (i === 0 && p.portal) parts.push(`${p.portal.name}: ${portalNeeds(p)}`);
  if (i > 0) parts.push(`nach „${list[i - 1].name}“`);
  if (w.price) parts.push(`${fmtPrice(w.price)} Moneten`);
  return parts.length ? parts.join(' · ') : 'Startwelt, von Anfang an offen';
}

// Fernkulisse: Wahrzeichen und drei Tiefen, die Farbstreifen gehen vom Boden der Welt zur Horizontfarbe
function kulisseHtml(w) {
  const k = KULISSE[w.id];
  if (!k) return '';
  const sw = (a, b) => `color-mix(in srgb, ${w.ground} ${a}%, ${b})`;
  const layer = (name, text, swatch) => `<div class="kulisse-layer"><span>${name}<i style="--sw:${swatch}"></i></span><span>${text}</span></div>`;
  return `<div class="kulisse">
      <p class="kulisse-title">Fernkulisse</p>
      <div class="kulisse-held"><span>Wahrzeichen am Horizont</span><span>${k.held}</span></div>
      ${layer('Nah', k.nah, sw(85, '#000'))}
      ${layer('Mitte', k.mitte, sw(55, k.horizont))}
      ${layer('Fern', k.fern, sw(25, k.horizont))}
    </div>`;
}

function renderInfo() {
  const w = current, p = planetById[w.planet];
  const info = $('info');
  info.style.setProperty('--c', w.soon ? p.color : w.accent);
  if (w.hub) {
    // Spawn: Bereiche zum Anfliegen
    const areas = built?.data.meta.areas ?? [];
    const portals = WORLDS.filter((x) => !x.hub).length;
    info.innerHTML = `
      <p class="info-eyebrow">Treffpunkt</p>
      <h2>${w.name}</h2>
      <p class="info-text">${HUB.text}</p>
      <dl class="facts">
        <div><dt>Portale</dt><dd>${portals}, eins pro Welt</dd></div>
        <div><dt>Münzen</dt><dd>keine, nur in den Welten</dd></div>
      </dl>
      <p class="area-title">Bereiche ansehen</p>
      <div class="area-list">${areas.map((a, i) => `<button type="button" class="area-btn" data-area="${i}">${a.name}</button>`).join('')}</div>
      ${kulisseHtml(w)}
      <div class="info-nav">
        <button type="button" class="btn" data-step="-1" aria-label="Vorige Welt">← Vorige</button>
        <button type="button" class="btn" data-step="1" aria-label="Nächste Welt">Nächste →</button>
      </div>`;
    info.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step)));
    info.querySelectorAll('[data-area]').forEach((b) =>
      b.addEventListener('click', () => {
        const a = areas[+b.dataset.area];
        info.querySelectorAll('[data-area]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        // von der Inselmitte her auf den Bereich schauen (alle Bauten schauen zur Mitte)
        // bevorzugt von der Stadtmitte her (alle Bauten schauen dorthin), Sicht frei prüfen
        const pos = new THREE.Vector3(...a.pos);
        const inward = new THREE.Vector3(-pos.x, 0, -pos.z);
        if (inward.lengthSq() < 0.01) inward.set(0, 0, 1);
        const look = pos.clone().add(new THREE.Vector3(0, 1.3 * STUDS, 0));
        const dist = (a.id.startsWith('portale') ? 8 : 6.5) * STUDS;
        focused = true;
        // äußerer Ring: über die Läden hinweg schauen
        const ups = pos.length() > 10 * STUDS ? [0.95, 1.4, 2.2] : [0.42, 0.75, 1.3, 2.2];
        flyTo(look, dist, 3 * STUDS, clearView(built, look, null, inward, dist, ups));
      }),
    );
    return;
  }
  if (w.soon) {
    info.innerHTML = `
      <p class="info-eyebrow">${p.name} · ${p.title}</p>
      <h2>Coming soon</h2>
      <p class="info-text">Hier entsteht eine neue Welt. Was sie bringt, bleibt noch ein Geheimnis.</p>
      <dl class="facts"><div><dt>Freischalten</dt><dd>${unlockText(w)}</dd></div></dl>`;
    return;
  }
  const n = worldsOf(w.planet).indexOf(w) + 1;
  info.innerHTML = `
    <p class="info-eyebrow">${p.name} · Welt ${n}</p>
    <h2>${w.name}</h2>
    <p class="info-text">${w.text}</p>
    <dl class="facts">
      <div><dt>Preis</dt><dd>${w.price ? `${fmtPrice(w.price)} Moneten` : 'Gratis'}</dd></div>
      <div><dt>Glück</dt><dd>${fmtLuck(w)}</dd></div>
      <div><dt>Münzwert</dt><dd>${fmtValue(w)}</dd></div>
      <div><dt>Münzen</dt><dd>alle 60</dd></div>
      <div class="wide"><dt>Freischalten</dt><dd>${unlockText(w)}</dd></div>
    </dl>
    ${kulisseHtml(w)}
    <div class="info-nav">
      <button type="button" class="btn" data-step="-1" aria-label="Vorige Welt">← Vorige</button>
      <button type="button" class="btn" data-step="1" aria-label="Nächste Welt">Nächste →</button>
    </div>`;
  info.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step)));
}

function step(d) {
  const all = WORLDS;
  const i = (all.indexOf(current) + d + all.length) % all.length;
  const w = all[i];
  if (w.planet !== planet) {
    planet = w.planet;
    renderPlanets();
  }
  showWorld(w);
}

// ── Kartenleiste ────────────────────────────────────────────────────────────

function renderStrip() {
  const p = planetById[planet];
  $('strip-title').innerHTML = `${p.name} <span>· ${p.title}</span>`;
  const list = worldsOf(planet);
  const strip = $('strip');
  strip.style.setProperty('--c', p.color);
  strip.innerHTML = list
    .map((w, i) => `
      <li>
        <button type="button" class="card${w.soon ? ' is-soon' : ''}" data-world="${w.id}" aria-pressed="${w === current}" style="--c:${w.accent || p.color}">
          <span class="card-img">${w.soon ? '<span class="card-q">?</span>' : `<img alt="" data-thumb="${w.id}">`}</span>
          <span class="card-num">${w.soon ? '···' : `Welt ${i + 1}`}${w.neu ? '<span class="new-badge">Neu</span>' : ''}</span>
          <span class="card-name">${w.name}</span>
          <span class="card-price">${w.soon ? 'Bald' : w.price ? `${fmtPrice(w.price)} Moneten` : 'Startwelt'}</span>
        </button>
      </li>`)
    .join('');
  strip.querySelectorAll('[data-world]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.world;
      showWorld(worldById[id]);
      strip.querySelector(`[data-world="${id}"]`)?.focus({ preventScroll: true });
      // 3D-Ansicht ins Bild holen, falls sie weggescrollt ist
      const r = canvas.getBoundingClientRect();
      if (r.top < 0) canvas.closest('.stage').scrollIntoView({ behavior: skipAnimations() ? 'auto' : 'smooth', block: 'start' });
    }),
  );
  strip.querySelectorAll('img[data-thumb]').forEach(async (img) => {
    const url = await worldThumb(worldById[img.dataset.thumb]);
    if (url) img.src = url;
  });
}

// ── Erklärungen ─────────────────────────────────────────────────────────────

function portalNeeds(p) {
  const n = p.portal.rebirths || 0, sn = p.portal.supernovas || 0;
  return [sn ? (sn > 1 ? `${sn} Supernovas` : 'Supernova') : '', n ? `${n} Wiedergeburt${n > 1 ? 'en' : ''}` : ''].filter(Boolean).join(' und ');
}

$('rebirth-text').textContent = `Für ${fmtPrice(REBIRTH.cost(0))} Moneten (danach jeweils viermal so viel, nach ${REBIRTH.lateFrom} Wiedergeburten nur noch ${Math.round((REBIRTH.lateFactor - 1) * 100)} % mehr) wirst du wiedergeboren: Deine Moneten sind weg, aber jede Münze ist für immer ${Math.round(REBIRTH.bonus * 100)} % mehr wert. Welten, Münzen, Level und Skills bleiben.`;
$('portal-text').textContent = PLANETS.filter((p) => p.portal && !p.soon)
  .map((p) => {
    const prev = PLANETS[PLANETS.indexOf(p) - 1];
    const same = prev && prev.galaxy === p.galaxy;
    return `${p.name} (${p.title}): ${p.portal.name}, braucht ${same ? 'die letzte Welt des vorigen Planeten und ' : ''}${portalNeeds(p)}.`;
  })
  .join(' ');
{
  const g = GALAXIES.find((x) => x.supernovas === 1);
  $('supernova-text').textContent = `Ab ${SUPERNOVA.rebirths} Wiedergeburten wirst du zur Supernova: Moneten und Wiedergeburten gehen auf 0, dafür ist alles für immer ${SUPERNOVA.bonus}-mal so viel wert und ${g.name} öffnet sich, eine neue Galaxie mit ${PLANETS.filter((p) => p.galaxy === g.id).length} Planeten. Dort findest du Edelsteine statt Münzen. Welten, Münzen, Level und Skills bleiben.`;
}
$('rebirth-table').innerHTML = `
  <caption>Wiedergeburten</caption>
  <thead><tr><th scope="col">Nr.</th><th scope="col">Kosten</th><th scope="col">Münzwert danach</th><th scope="col">Öffnet</th></tr></thead>
  <tbody>${[0, 1, 2, 3, 4, 5]
    .map((n) => {
      const opens = PLANETS.filter((p) => p.portal?.rebirths === n + 1).map((p) => `${p.portal.name} → ${p.name}`).join(', ');
      return `<tr><td>${n + 1}</td><td>${fmtPrice(REBIRTH.cost(n))} Moneten</td><td>×${rebirthMultiplier(n + 1).toLocaleString('de-DE')}</td><td>${opens || '–'}</td></tr>`;
    })
    .join('')}</tbody>`;

// ── Start ───────────────────────────────────────────────────────────────────

const fromHash = worldById[location.hash.slice(1)];
if (fromHash) {
  current = fromHash;
  planet = fromHash.planet;
}
renderPlanets();
showWorld(current);
addEventListener('hashchange', () => {
  const w = worldById[location.hash.slice(1)];
  if (!w || w === current) return;
  planet = w.planet;
  renderPlanets();
  showWorld(w);
});
addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});
// Vorschaubilder der anderen Planeten nach und nach im Hintergrund vorbereiten (eins pro Pause)
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 400));
const pending = WORLDS.filter((w) => !w.soon);
const prefetch = () => {
  const w = pending.shift();
  if (w) worldThumb(w).then(() => setTimeout(() => idle(prefetch), 1200));
};
setTimeout(() => idle(prefetch), 4000);
