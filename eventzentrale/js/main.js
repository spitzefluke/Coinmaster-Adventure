// Spawn-Event-Zentrale: Live-Events im Spawn, für alle sichtbar, steuern nur Admins.
//
// Der Spawn ist 1:1 die Roblox-Welt (welten/js/robloxWorld.js) mit dem echten Wetter aus WeatherFx. Was gerade läuft
// (Ansagen, Abfragen, erzwungenes Wetter, Uhrzeit, Server-Boosts, Geschenke, Event-Shop, seltene Münze, Countdown,
// Feuerwerk), liegt in Supabase (eventzentrale/supabase.sql) und wird alle paar Sekunden neu geladen. Admins melden
// sich mit ihrem Code aus der Checkliste an. Ohne eingerichtete Supabase-Funktionen läuft die Seite als Vorschau nur
// in diesem Browser. Was das Panel anbietet, steht in js/katalog.js und lässt sich unter „Einstellungen“ anpassen.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ISLAND_RADIUS } from '../../welten/js/worldFactory.js';
import { buildRobloxWorld, showWeather, showWorldFx, worldLua } from '../../welten/js/robloxWorld.js';
import { worldById } from '../../welten/js/worlds.js';
import { weatherAt, weatherById } from '../../muenzen/js/mutations.js';
import { pixelRatio, loadSettings, skipAnimations } from '../../js/settings.js';
import { WEATHER, BOOSTS, KATEGORIEN, ALLE_GESCHENKE, SELTENE_MUENZEN, STANDARD, STILE, BEFEHLE, einstellungen, geschenkById, geschenkName } from './katalog.js';

// ── Kleine Helfer ─────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}
const rnd = (a, b) => a + Math.random() * (b - a);
const uid = () => (Math.random().toString(36).slice(2, 10) + Date.now().toString(36)).replace(/[^a-z0-9]/g, '');
let zeitVersatz = 0; // Serverzeit minus Browserzeit
const jetzt = () => Date.now() + zeitVersatz;
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };
const vor = (t) => { const s = Math.max(0, (jetzt() - t) / 1000); return s < 45 ? 'gerade eben' : s < 3600 ? `vor ${Math.round(s / 60)} min` : new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
const lese = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const schreibe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let toastT;
function toast(text) { const t = $('toast'); t.textContent = text; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3400); }

// ── Supabase (dieselbe Verbindung wie Checkliste und Event-Läden) ─────────────
let cfgP = null;
const cfg = () => (cfgP ??= import(`../../checkliste/js/config.js?v=${Date.now()}`).then((m) => ({ url: (m.SUPABASE_URL || '').replace(/\/+$/, ''), key: m.SUPABASE_KEY || '' }), () => { cfgP = null; return { url: '', key: '' }; }));
async function rpc(name, args) {
  const c = await cfg();
  if (!c.url || !c.key) { const e = new Error('Supabase ist noch nicht eingerichtet (checkliste/js/config.js).'); e.fehlt = true; throw e; }
  const headers = { apikey: c.key, 'Content-Type': 'application/json', Accept: 'application/json' };
  if (c.key.startsWith('eyJ')) headers.Authorization = `Bearer ${c.key}`;
  let r;
  try { r = await fetch(`${c.url}/rest/v1/rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(args || {}), cache: 'no-store' }); }
  catch { throw new Error('Keine Verbindung zu Supabase.'); }
  let j = null; try { j = await r.json(); } catch {}
  if (!r.ok) {
    if (r.status === 404 || j?.code === 'PGRST202') { const e = new Error('Die Event-Zentrale ist in Supabase noch nicht eingerichtet: einmalig eventzentrale/supabase.sql im SQL Editor ausführen.'); e.fehlt = true; throw e; }
    throw new Error(j?.message || `Supabase-Fehler ${r.status}`);
  }
  if (j?.fehler) throw new Error(j.fehler);
  return j;
}

// ── Zustand ───────────────────────────────────────────────────────────────────
// modus: 'verbinde' | 'live' (Supabase) | 'lokal' (Vorschau nur in diesem Browser) | 'fehler'
let modus = 'verbinde';
let live = {}, eins = einstellungen({}), stimmen = {};
let admin = null; // { code, name } oder { name, lokal: true }
const LOGIN_KEY = 'coinmaster.checkliste';
const RUCKSACK_KEY = 'coinmaster.eventzentrale.rucksack';
const GERAET_KEY = 'coinmaster.eventzentrale.geraet';
const meinGeraet = lese(GERAET_KEY, null) || (() => { const g = `g-${uid()}`.slice(0, 40); schreibe(GERAET_KEY, g); return g; })();
let rucksack = lese(RUCKSACK_KEY, { items: {}, muenzen: [], abgeholt: [], stimmen: {}, name: '' });
rucksack.stimmen ||= {};
const speichereRucksack = () => schreibe(RUCKSACK_KEY, rucksack);

function nimm(daten) {
  if (!daten) return;
  if (typeof daten.jetzt === 'number') zeitVersatz = daten.jetzt - Date.now();
  live = daten.live || {};
  eins = einstellungen(daten.einstellungen || {});
  stimmen = daten.stimmen || {};
  alles();
}
// Schreibstand: Ein Laden, das vor einer Admin-Änderung losgeschickt wurde, darf sie nicht wieder überschreiben.
let schreibStand = 0, schreibKette = Promise.resolve(), offen = 0;
async function laden() {
  if (modus === 'lokal') return;
  const stand = schreibStand;
  try {
    const daten = await rpc('eventzentrale_laden', {});
    if (stand !== schreibStand) return;
    nimm(daten);
    if (modus !== 'live') { modus = 'live'; zeigeModus(); }
  } catch (e) {
    if (modus === 'verbinde') { modus = e.fehlt ? 'fehlt' : 'fehler'; zeigeModus(e.message); }
  }
}
function zeigeModus(info) {
  const dot = $('live-dot'), m = $('modus');
  dot.className = 'live-dot' + (modus === 'live' ? ' an' : modus === 'lokal' ? ' lokal' : '');
  m.textContent = modus === 'live' ? 'Spawn · Live' : modus === 'lokal' ? 'Vorschau ohne Server' : modus === 'verbinde' ? 'Verbinde …' : 'Nicht verbunden';
  if (info && modus !== 'live') m.title = info;
  $('login-lokal').hidden = modus === 'live';
}
setInterval(() => { if (!document.hidden) laden(); }, 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) laden(); });

// Admin-Änderung: sofort anzeigen, dann an Supabase (nur die geänderten Felder)
async function setze(schluessel, patch, protokoll) {
  if (!admin) { toast('Dafür musst du als Admin angemeldet sein.'); return false; }
  if (schluessel === 'live' && protokoll) patch.protokoll = [{ t: jetzt(), von: admin.name, text: protokoll }, ...(live.protokoll || [])].slice(0, 40);
  if (schluessel === 'live') live = { ...live, ...patch };
  else eins = einstellungen({ ...roheEinstellungen(), ...patch });
  alles();
  if (modus !== 'live' || admin.lokal) return true;
  schreibStand++; offen++;
  // Änderungen nacheinander schicken, damit jede auf der vorigen aufbaut; die Antwort erst nach der letzten übernehmen
  const lauf = schreibKette.then(async () => {
    try { const j = await rpc('eventzentrale_setzen', { p_code: admin.code, p_schluessel: schluessel, p_wert: patch }); schreibStand++; if (--offen === 0) nimm(j.daten); return true; }
    catch (e) { toast(e.message); schreibStand++; if (--offen === 0) laden(); return false; }
  });
  schreibKette = lauf;
  return lauf;
}
const roheEinstellungen = () => Object.fromEntries(Object.keys(STANDARD).map((k) => [k, eins[k]]));
const setzeLive = (patch, text) => setze('live', patch, text);

// ── 3D: der Spawn 1:1 wie in Roblox ──────────────────────────────────────────
const canvas = $('welt');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = loadSettings().quality !== 'niedrig';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(pixelRatio());
const CS = (ISLAND_RADIUS / 10) * 8;
const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 6000);
const HOME = { p: new THREE.Vector3(19 * CS, 12 * CS, 22 * CS), t: new THREE.Vector3(0, 0.6 * 8, 0) };
camera.position.copy(HOME.p);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: 3 * CS, maxDistance: 50 * CS, maxPolarAngle: Math.PI * 0.62, autoRotate: !skipAnimations(), autoRotateSpeed: 0.35 });
controls.target.copy(HOME.t);
$('b-rot').setAttribute('aria-pressed', String(controls.autoRotate));

const welt = buildRobloxWorld(worldById.spawn, { shadows: renderer.shadowMap.enabled });
const rw = welt.rw, szene = rw.scene;
const BEREICHE = (welt.data.meta?.areas || []).map((a) => ({ id: a.id, name: a.name, x: a.pos[0], y: a.pos[1], z: a.pos[2] }));
const markt = BEREICHE.find((a) => a.id === 'spawn' || a.name === 'Marktplatz') || { x: 0, y: 4, z: 0 };
const grundUhrzeit = rw.lighting.props.ClockTime;
let lua = null;
worldLua().then((l) => { lua = l; syncWetter(); }).catch((e) => console.error('Luau konnte nicht starten', e));
showWorldFx(rw, 'spawn').catch((e) => console.warn('Weltumgebung nicht verfügbar', e));
$('laden').remove();

// Kamera-Flug zu einem Punkt
let flug = null;
function fliegeZu(x, y, z, abstand = 90) {
  controls.autoRotate = false; $('b-rot').setAttribute('aria-pressed', 'false');
  const raus = new THREE.Vector3(x, 0, z); if (raus.lengthSq() < 1) raus.set(0, 0, 1); raus.normalize();
  flug = { k: 0, ft: controls.target.clone(), tt: new THREE.Vector3(x, y + 8, z), fp: camera.position.clone(), tp: new THREE.Vector3(x, y, z).addScaledVector(raus, abstand).add(new THREE.Vector3(-raus.z * 24, abstand * 0.55, raus.x * 24)) };
}
$('b-home').onclick = () => { flug = { k: 0, ft: controls.target.clone(), tt: HOME.t.clone(), fp: camera.position.clone(), tp: HOME.p.clone() }; };
$('b-rot').onclick = () => { controls.autoRotate = !controls.autoRotate; $('b-rot').setAttribute('aria-pressed', String(controls.autoRotate)); };

// Bodenhöhe an einer Stelle (Strahl von oben auf die sichtbaren Teile)
const strahl = new THREE.Raycaster();
function boden(x, z) {
  strahl.set(new THREE.Vector3(x, 600, z), new THREE.Vector3(0, -1, 0));
  for (const hit of strahl.intersectObjects(szene.children, true)) {
    const m = hit.object.material, mat = Array.isArray(m) ? m[0] : m;
    if (!hit.object.visible || hit.object.userData.ezEigen || (mat?.transparent && mat.opacity < 0.5) || hit.object.isSprite || hit.object.isPoints) continue;
    if (hit.point.y < 260) return hit.point.y;
  }
  return null;
}

// Schild über einem Objekt
function schild(text, farbe, hoehe = 5) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 60;
  x.font = `700 ${fs}px Barlow, system-ui, sans-serif`;
  const w = Math.ceil(x.measureText(text).width) + 56; c.width = w; c.height = fs + 40;
  x.font = `700 ${fs}px Barlow, system-ui, sans-serif`;
  x.fillStyle = 'rgba(15,13,20,.85)'; x.beginPath(); x.roundRect(0, 0, w, c.height, 24); x.fill();
  x.strokeStyle = farbe; x.lineWidth = 5; x.stroke(); x.fillStyle = farbe; x.textBaseline = 'middle'; x.fillText(text, 28, c.height / 2 + 3);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, fog: false }));
  s.scale.set((hoehe * w) / c.height, hoehe, 1); s.renderOrder = 10; s.userData.ezEigen = true;
  return s;
}
const weg = (o) => { if (!o) return; o.parent?.remove(o); o.traverse((n) => { n.geometry?.dispose(); if (n.material) { n.material.map?.dispose(); n.material.dispose(); } }); };

// Seltene Münze (anklickbar)
let muenzObj = null;
function syncMuenze() {
  const m = live.muenze, soll = m && !m.finder ? m.id : null;
  if (muenzObj && muenzObj.userData.id !== soll) { weg(muenzObj); muenzObj = null; }
  if (!soll || muenzObj) return;
  const farbe = new THREE.Color(m.farbe || '#d9b26a');
  const g = new THREE.Group(); g.userData = { id: soll, ezEigen: true };
  const dreh = new THREE.Group(); dreh.position.y = 5;
  const mat = new THREE.MeshStandardMaterial({ color: farbe, metalness: 0.85, roughness: 0.25, emissive: farbe, emissiveIntensity: 0.45 });
  dreh.add(new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.7, 48).rotateX(Math.PI / 2), mat), new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.32, 12, 48), mat));
  const saeule = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.6, 420, 20, 1, true), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  saeule.position.y = 210;
  const treffer = new THREE.Mesh(new THREE.SphereGeometry(9, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); treffer.position.y = 5; treffer.name = 'ez-muenze';
  const tag = schild(m.name || 'Seltene Münze', '#' + farbe.getHexString(), 4.5); tag.position.y = 13;
  g.add(dreh, saeule, treffer, tag); g.position.set(m.x, m.y, m.z); g.userData.dreh = dreh;
  g.traverse((n) => (n.userData.ezEigen = true));
  szene.add(g); muenzObj = g;
}
// Ring über dem Marktplatz, solange ein Server-Boost läuft
let boostRing = null;
function syncBoostRing() {
  const an = BOOSTS.some((b) => (live.boosts?.[b.id] || 0) > jetzt());
  if (an && !boostRing) {
    const g = new THREE.Group(); g.userData.ezEigen = true;
    const mat = new THREE.MeshBasicMaterial({ color: '#5fd38d', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(26, 0.9, 10, 96).rotateX(Math.PI / 2), mat), r2 = r1.clone(); r2.scale.setScalar(0.7);
    g.add(r1, r2); g.position.set(markt.x, markt.y + 3, markt.z); g.userData.r = [r1, r2];
    g.traverse((n) => (n.userData.ezEigen = true));
    szene.add(g); boostRing = g;
  } else if (!an && boostRing) { weg(boostRing); boostRing = null; }
}
// Feuerwerk über dem Marktplatz
const funken = [];
let fwBis = 0, fwNaechst = 0, fwGesehen = 0;
function rakete() {
  const n = 160, p = new Float32Array(n * 3), v = [];
  const o = new THREE.Vector3(markt.x + rnd(-70, 70), markt.y + rnd(90, 150), markt.z + rnd(-70, 70));
  for (let i = 0; i < n; i++) { v.push(new THREE.Vector3().randomDirection().multiplyScalar(rnd(28, 44))); p.set([o.x, o.y, o.z], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color().setHSL(Math.random(), 0.9, 0.62), size: 3.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pts.frustumCulled = false; pts.userData.ezEigen = true; szene.add(pts); funken.push({ pts, v, alter: 0 });
  if (Math.random() < 0.6) ton.knall();
}
function schrittFeuerwerk(dt) {
  const t = jetzt();
  if (t < fwBis && t > fwNaechst) { rakete(); if (Math.random() < 0.5) rakete(); fwNaechst = t + rnd(250, 700); }
  for (let i = funken.length - 1; i >= 0; i--) {
    const f = funken[i]; f.alter += dt; const a = f.pts.geometry.attributes.position.array;
    f.v.forEach((v, j) => { v.y -= 22 * dt; v.multiplyScalar(1 - dt * 1.2); a[j * 3] += v.x * dt; a[j * 3 + 1] += v.y * dt; a[j * 3 + 2] += v.z * dt; });
    f.pts.geometry.attributes.position.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.alter / 2.2);
    if (f.alter > 2.2) { weg(f.pts); funken.splice(i, 1); }
  }
}
// Wetter: erzwungen (Admin) oder der echte Zeitplan des Spiels
let wetterAngezeigt = null;
function wetterJetzt() {
  const w = live.wetter;
  if (w && w.bis > jetzt() && weatherById[w.id]) return { id: w.id, erzwungen: true, bis: w.bis };
  const plan = weatherAt(jetzt());
  return { id: plan.w.id, erzwungen: false, bis: plan.ends };
}
function syncWetter() {
  if (!lua) return; // erst wenn Luau bereit ist, wie auf der Wetter-Seite
  const w = wetterJetzt();
  if (w.id !== wetterAngezeigt) { wetterAngezeigt = w.id; showWeather(rw, w.id).catch(() => {}); }
}

// Klick auf die Münze
let druck = null;
canvas.addEventListener('pointerdown', (e) => (druck = [e.clientX, e.clientY]));
canvas.addEventListener('pointerup', (e) => {
  if (!druck || Math.hypot(e.clientX - druck[0], e.clientY - druck[1]) > 6 || !muenzObj) return;
  const r = canvas.getBoundingClientRect();
  strahl.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  if (strahl.intersectObject(muenzObj, true).some((x) => x.object.name === 'ez-muenze')) muenzeFinden();
});

const uhr = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(uhr.getDelta(), 0.1), t = uhr.elapsedTime;
  const w = canvas.clientWidth, hh = canvas.clientHeight;
  if (w && hh && (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(hh * renderer.getPixelRatio()))) {
    renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
  }
  if (flug) {
    flug.k = Math.min(1, flug.k + dt / 1.2); const k = flug.k < 0.5 ? 2 * flug.k * flug.k : 1 - Math.pow(-2 * flug.k + 2, 2) / 2;
    controls.target.lerpVectors(flug.ft, flug.tt, k); camera.position.lerpVectors(flug.fp, flug.tp, k); if (flug.k >= 1) flug = null;
  }
  controls.update(); camera.updateMatrixWorld();
  const u = live.uhrzeit; if (u && typeof u.stunde === 'number') rw.lighting.props.ClockTime = u.stunde;
  if (lua) { lua.setCamera(camera); lua.frame(dt); }
  if (muenzObj) { muenzObj.userData.dreh.rotation.y = t * 2.2; muenzObj.userData.dreh.position.y = 5 + Math.sin(t * 2) * 0.8; }
  if (boostRing) { boostRing.userData.r[0].rotation.y = t * 0.6; boostRing.userData.r[1].rotation.y = -t * 0.9; }
  schrittFeuerwerk(dt);
  rw.update(dt); rw.render(renderer, camera);
});

// ── Töne je Ansage-Stil (im Browser erzeugt, Lautstärke aus den Einstellungen) ─
let actx = null, tonAn = lese('coinmaster.eventzentrale.ton', true);
const tonBtn = $('b-ton');
const tonKnopf = () => { tonBtn.setAttribute('aria-pressed', String(tonAn)); tonBtn.textContent = tonAn ? 'Ton an' : 'Ton aus'; };
tonKnopf();
tonBtn.onclick = () => { tonAn = !tonAn; schreibe('coinmaster.eventzentrale.ton', tonAn); tonKnopf(); if (tonAn) ton.spiel('info'); };
const wecke = () => { try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch {} };
addEventListener('pointerdown', wecke, { passive: true }); addEventListener('keydown', wecke);
function klang(f, start, dauer, typ = 'sine', laut = 0.16) {
  const v = (loadSettings().sfx ?? 80) / 100; if (!actx || !tonAn || v <= 0) return;
  const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + start;
  o.type = typ; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(laut * v, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dauer + 0.05);
}
const ton = {
  spiel(stil) {
    if (stil === 'event') { [523, 659, 784].forEach((f, i) => klang(f, i * 0.11, 0.16, 'triangle')); klang(1047, 0.33, 0.45, 'triangle', 0.18); }
    else if (stil === 'gold') { klang(1976, 0, 0.09, 'square', 0.06); klang(2637, 0.08, 0.5, 'square', 0.07); klang(2637, 0.08, 0.5, 'sine', 0.12); }
    else if (stil === 'warn') { klang(233, 0, 0.22, 'sawtooth', 0.09); klang(233, 0.3, 0.22, 'sawtooth', 0.09); klang(175, 0.3, 0.3, 'sine', 0.14); }
    else { klang(784, 0, 0.18); klang(1175, 0.12, 0.35, 'sine', 0.12); }
  },
  glanz() { [1568, 1976, 2349, 2637].forEach((f, i) => klang(f, i * 0.07, 0.3, 'sine', 0.06)); },
  knall() { klang(rnd(90, 140), 0, 0.4, 'sine', 0.2); },
};

// ── Bereiche des Spawns: Farbe, Icon, Vorlagen für Ansagen ──────────────────
const ICONS = {
  megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16.5 9a3.5 3.5 0 0 1 0 6"/><path d="M19 6a7 7 0 0 1 0 12"/>',
  market: '<path d="M3 10h18"/><path d="M4 10l1.5-5h13L20 10"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  egg: '<path d="M12 3c3.6 0 6.5 5.6 6.5 10.2a6.5 6.5 0 0 1-13 0C5.5 8.6 8.4 3 12 3z"/><path d="M9 14l1.5 1.5L12 14l1.5 1.5L15 14"/>',
  flask: '<path d="M9 3h6"/><path d="M10 3v6l-5.2 8.8A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-3.2L14 9V3"/><path d="M7.5 15h9"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
  paw: '<circle cx="6.5" cy="10" r="1.8"/><circle cx="10" cy="6.2" r="1.8"/><circle cx="14" cy="6.2" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><path d="M8 15.5c1-2.5 2.5-3.5 4-3.5s3 1 4 3.5c.8 2-.5 3.5-2 3.2-1-.2-1.4-.7-2-.7s-1 .5-2 .7c-1.5.3-2.8-1.2-2-3.2z"/>',
  coins: '<ellipse cx="9" cy="7" rx="5" ry="2.5"/><path d="M4 7v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7"/><ellipse cx="15" cy="14" rx="5" ry="2.5"/><path d="M10 14v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-4"/>',
  bag: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4"/><path d="M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4"/><path d="M8 20h8"/><path d="M9.5 17h5"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><circle cx="12" cy="10" r="3"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8"/><path d="M12 8v12"/><path d="M12 8C10 4 6.5 4 6.5 6.2S10 8 12 8c2 0 5.5.4 5.5-1.8S14 4 12 8z"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="2 2.5"/>',
  group: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M14.5 15.5A5 5 0 0 1 21 20"/>',
  scroll: '<path d="M8 4h10a2 2 0 0 1 2 2v1h-4"/><path d="M8 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7"/><path d="M9.5 9h5"/><path d="M9.5 13h5"/><path d="M9.5 17h3"/>',
  gate: '<path d="M4 21V10a8 8 0 0 1 16 0v11"/><path d="M8 21v-9a4 4 0 0 1 8 0v9"/><path d="M2 21h20"/>',
  rocket: '<path d="M12 2.5c3 2 5 6 4 11l-2 2.5h-4l-2-2.5c-1-5 1-9 4-11z"/><circle cx="12" cy="9" r="1.8"/><path d="M8 13l-3 3 1 3 3-2"/><path d="M16 13l3 3-1 3-3-2"/>',
  wave: '<path d="M2 8c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
  hatch: '<path d="M6 13c0-5 2.7-10 6-10s6 5 6 10a6 6 0 0 1-12 0z"/><path d="M6.3 11.5l2.6 2 2-2.5 2.3 2.5 2.3-2.5 2.2 2"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/><path d="M9 3l3 6 3-6"/><path d="M12 9v12"/>',
  tower: '<path d="M7 21V9h10v12"/><path d="M5 21h14"/><path d="M6 9V4h2.5v2h2V4h3v2h2V4H18v5"/><path d="M11 21v-4h2v4"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M12 9v6"/>',
};
const ALLE_META = { i: 'megaphone', c: '', t: ['Willkommen im Spawn! Viel Spaß beim Münzensammeln.', 'Danke fürs Spielen! Gleich gibt es ein Geschenk für alle.', 'Server-Neustart in 5 Minuten. Bitte Fortschritt sichern.', 'Neues Update ist live! Schaut euch im Spawn um.'] };
const BEREICH_META = {
  'Marktplatz': { c: '#d9b26a', i: 'market', t: ['Alle zum Marktplatz: Gleich gibt es eine Überraschung!', 'Feuerwerk in 5 Minuten über dem Marktplatz.'] },
  'Eier-Laden': { c: '#7cc4ff', i: 'egg', t: ['Neue Eier sind da!', 'Galaxie Eggs heute im Event-Shop!'] },
  'Boost-Labor': { c: '#5fd38d', i: 'flask', t: ['Glückstränke im Event-Shop aufgefüllt!', 'Wetterglocken nur für kurze Zeit!'] },
  'Robux-Palast': { c: '#ffb44a', i: 'crown', t: ['Neue Angebote im Robux-Palast!', 'Release Egg nur noch kurze Zeit.'] },
  'Haustier-Hof': { c: '#ff9ab0', i: 'paw', t: ['Neue Haustiere warten auf dem Haustier-Hof.', 'Doppelte Haustier-EP für 15 Minuten!'] },
  'Verkaufs-Kontor': { c: '#e3b46f', i: 'coins', t: ['Verkaufspreise +50 % für kurze Zeit!', 'Der Händler kauft seltene Münzen heute doppelt an.'] },
  'Taschen-Laden': { c: '#c49cff', i: 'bag', t: ['Größere Taschen wieder auf Lager!'] },
  'Event-Podest': { c: '#ff6bb5', i: 'star', t: ['Gleich startet ein Event am Podest!', 'Siegerehrung am Event-Podest in 5 Minuten.'] },
  'Ranglisten': { c: '#d9b26a', i: 'trophy', t: ['Die Ranglisten werden gleich zurückgesetzt!', 'Glückwunsch an die Top 3 dieser Woche!'] },
  'Münzindex': { c: '#ffd76a', i: 'book', t: ['Neue Münzen im Münzindex!', 'Wer den Münzindex vervollständigt, bekommt eine Belohnung.'] },
  'Tägliche Belohnung': { c: '#5fd38d', i: 'gift', t: ['Vergesst eure tägliche Belohnung nicht!', 'Heute gibt es die doppelte Tagesbelohnung!'] },
  'Codes': { c: '#7cc4ff', i: 'ticket', t: ['Ein neuer Code ist online!', 'Code-Einlösung ist wieder geöffnet.'] },
  'Gruppen-Belohnung': { c: '#9fb4ff', i: 'group', t: ['Tretet der Gruppe bei und holt euch die Belohnung!'] },
  'Quest-Brett': { c: '#e3b46f', i: 'scroll', t: ['Neue Quests am Quest-Brett!', 'Die Wochen-Quest endet in 1 Stunde.'] },
  'Heimat-Tor (Planet 1)': { c: '#5fd38d', i: 'gate', t: ['Planet 1: doppelte Münzen hinter dem Heimat-Tor!'] },
  'Raketenstartplatz (Planet 2)': { c: '#ff8a5c', i: 'rocket', t: ['Die Rakete zu Planet 2 startet gleich!', 'Auf Planet 2 wurden seltene Münzen gesichtet!'] },
  'Tiefsee-Strudel und Himmelsleiter (Planet 3 und 4)': { c: '#5ad1e6', i: 'wave', t: ['Der Tiefsee-Strudel ist geöffnet!'] },
  'Ei-Schlüpfplatz': { c: '#ffb44a', i: 'hatch', t: ['Glücks-Schlüpfen: doppelte Chance auf seltene Haustiere!'] },
  'Glücksrad': { c: '#ff6bb5', i: 'wheel', t: ['Freie Drehung am Glücksrad für alle!'] },
  'VIP-Lounge': { c: '#c49cff', i: 'gem', t: ['VIP-Lounge: exklusives Geschenk für alle VIPs!'] },
  'Obby-Turm': { c: '#ff6b6b', i: 'tower', t: ['Obby-Turm: Wer zuerst oben ist, gewinnt 1.000 Moneten!'] },
};
const metaVon = (name) => (name && BEREICH_META[name]) || (name ? { i: 'star', c: '#d9b26a', t: [] } : ALLE_META);
const kurz = (n) => n.replace(/ \(.*\)$/, '').replace(' und Himmelsleiter', ' & Himmelsleiter');
function icon(name) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONS[name] || ICONS.star; return s; }

// ── Ansagen als Spiel-Benachrichtigungen ────────────────────────────────────
const feedEls = new Map();
let feedBereit = false;
const nachrichtenAktiv = () => (live.nachrichten || []).filter((m) => !m.bis || m.bis > jetzt());
const umfrageZu = (m) => !!m.umfrage && (!!m.umfrage.beendet || (m.umfrage.ende || 0) <= jetzt());
const zaehle = (id) => { const c = stimmen[id] || [0, 0, 0, 0]; return { c, n: c.reduce((a, b) => a + b, 0) }; };
function baueNachricht(m) {
  const meta = metaVon(m.bereich), acc = meta.c || STILE[m.stil]?.farbe || STILE.info.farbe;
  const el = h('article', { class: 'msg', style: `--acc:${acc};--sty:${STILE[m.stil]?.farbe || acc}` });
  const ico = h('span', { class: 'ico' }, icon(meta.i), h('span', { class: 'ini', 'aria-hidden': 'true' }, (m.von || 'A').trim()[0].toUpperCase()));
  const zeit = h('span', { class: 'm-zeit' });
  const body = h('div', { class: 'm-body' },
    h('div', { class: 'm-head' }, h('span', { class: 'm-titel' }, m.bereich ? kurz(m.bereich) : 'An alle Spieler'), h('span', { class: 'm-stil' }, STILE[m.stil]?.name || 'Info'), zeit),
    h('p', { class: 'm-text' }, m.text));
  if (m.umfrage) {
    const poll = h('div', { class: 'poll' }, h('div', { class: 'p-zeit' }, h('span', { class: 'spur' }, h('i')), h('span', { class: 'rest' })));
    m.umfrage.antworten.forEach((a, i) => poll.append(h('button', { type: 'button', class: 'opt', on: { click: () => abstimmen(m.id, i) } }, h('span', { class: 'fill' }), h('span', { class: 'lbl' }, a), h('span', { class: 'pct' }))));
    poll.append(h('div', { class: 'p-fuss' }));
    body.append(poll);
  }
  const ziel = m.bereich && BEREICHE.find((b) => b.name === m.bereich);
  body.append(h('div', { class: 'm-fuss' }, h('span', {}, 'von ', h('b', {}, m.von || 'Admin'), ' · Admin'),
    ziel ? h('button', { type: 'button', class: 'm-hin', on: { click: () => fliegeZu(ziel.x, ziel.y, ziel.z) } }, 'Hinfliegen') : null));
  el.append(ico, body); el._zeit = zeit;
  return el;
}
function aktualisiereNachricht(el, m) {
  el._zeit.textContent = vor(m.at);
  if (!m.umfrage) return;
  const { c, n } = zaehle(m.id), mein = rucksack.stimmen[m.id], zu = umfrageZu(m), gewaehlt = Number.isInteger(mein), t = jetzt();
  const best = Math.max(...c), sieger = zu && n ? c.map((x, i) => x === best && i < m.umfrage.antworten.length) : [];
  const pz = el.querySelector('.p-zeit'); pz.hidden = zu;
  if (!zu) { const rest = Math.max(0, m.umfrage.ende - t), span = Math.max(1, m.umfrage.ende - (m.umfrage.start || m.at)); pz.querySelector('i').style.width = `${(rest / span) * 100}%`; pz.querySelector('.rest').textContent = `noch ${mmss(rest)}`; pz.classList.toggle('knapp', rest <= 10000); }
  el.querySelectorAll('.opt').forEach((b, i) => {
    const zeig = gewaehlt || zu;
    b.querySelector('.fill').style.width = zeig && n ? `${(c[i] / n) * 100}%` : '0';
    b.querySelector('.pct').textContent = zeig ? `${n ? Math.round((c[i] / n) * 100) : 0} %` : '';
    b.setAttribute('aria-pressed', String(mein === i)); b.disabled = zu;
    b.classList.toggle('sieg', !!sieger[i]); b.classList.toggle('verloren', zu && !!n && !sieger[i]);
    const lbl = b.querySelector('.lbl'); let tag = lbl.querySelector('.stag');
    if (sieger[i] && !tag) lbl.append(h('span', { class: 'stag' }, 'Gewinner')); else if (!sieger[i] && tag) tag.remove();
  });
  const fuss = el.querySelector('.p-fuss'), z = `${n} ${n === 1 ? 'Stimme' : 'Stimmen'}`;
  if (zu) {
    const namen = sieger.map((s, i) => (s ? m.umfrage.antworten[i] : null)).filter(Boolean);
    fuss.replaceChildren(`${z} · Abfrage beendet`, ...(namen.length ? [namen.length === 1 ? ' · Gewinner: ' : ' · Gleichstand: ', h('b', {}, namen.join(' und '))] : []));
    if (!el._ende && t - (m.umfrage.ende || t) < 15000 && namen.length) { el._ende = true; ton.glanz(); toast(namen.length === 1 ? `Abfrage beendet: „${namen[0]}“ gewinnt!` : 'Abfrage beendet: Gleichstand'); }
  } else fuss.textContent = `${z} · ${gewaehlt ? 'Du kannst deine Wahl noch ändern' : 'Tippe auf eine Antwort'}`;
}
function zeigeFeed() {
  const box = $('feed'), schmal = matchMedia('(max-width: 760px)').matches, liste = nachrichtenAktiv().slice(schmal ? -2 : -3);
  const soll = new Set(liste.map((m) => m.id));
  for (const [id, el] of feedEls) if (!soll.has(id)) { feedEls.delete(id); el.classList.add('raus'); setTimeout(() => el.remove(), 320); }
  for (const m of liste) {
    let el = feedEls.get(m.id);
    if (!el) { el = baueNachricht(m); feedEls.set(m.id, el); box.append(el); if (feedBereit && m.at > jetzt() - 20000) ton.spiel(m.stil); }
    aktualisiereNachricht(el, m);
  }
  feedBereit = true;
}
async function abstimmen(id, wahl) {
  const m = nachrichtenAktiv().find((x) => x.id === id); if (!m || umfrageZu(m)) return;
  const vorher = rucksack.stimmen[id];
  { const c = [...(stimmen[id] || [0, 0, 0, 0])]; if (Number.isInteger(vorher) && c[vorher] > 0) c[vorher]--; c[wahl]++; stimmen = { ...stimmen, [id]: c }; }
  rucksack.stimmen[id] = wahl; speichereRucksack(); zeigeFeed();
  schreibStand++;
  if (modus === 'live') try { const j = await rpc('eventzentrale_stimme', { p_umfrage: id, p_wahl: wahl, p_geraet: meinGeraet }); stimmen = j.stimmen || stimmen; zeigeFeed(); } catch (e) { toast(e.message); }
}

// ── Leiste oben links: Wetter, Boosts, Münze, Countdown ──────────────────────
function zeigeChips() {
  const t = jetzt(), box = $('chips'); box.replaceChildren();
  const w = wetterJetzt(), wd = weatherById[w.id];
  const zeile = $('wetter-zeile'); zeile.style.setProperty('--wx', wd.color);
  zeile.replaceChildren('Wetter: ', h('b', {}, wd.name), w.erzwungen ? ` · vom Admin, noch ${mmss(w.bis - t)}` : w.id === 'klar' ? ' · nach Zeitplan' : ` · nach Zeitplan, noch ${mmss(w.bis - t)}`);
  for (const b of BOOSTS) { const bis = live.boosts?.[b.id] || 0; if (bis > t) box.append(h('span', { class: 'chip', style: '--c:#5fd38d' }, `★ ${b.name} für alle`, h('span', { class: 't' }, mmss(bis - t)))); }
  if (live.uhrzeit) box.append(h('span', { class: 'chip', style: '--c:#9fb4ff' }, `Uhrzeit: ${live.uhrzeit.name}`));
  const m = live.muenze;
  if (m && !m.finder) box.append(h('button', { type: 'button', class: 'chip', style: `--c:${m.farbe}`, on: { click: () => fliegeZu(m.x, m.y, m.z, 60) } }, `${m.name} versteckt bei ${kurz(m.bereich || 'Spawn')}`));
  else if (m?.finder && t - (m.gefunden || 0) < 90000) box.append(h('span', { class: 'chip', style: `--c:${m.farbe}` }, `${m.name} gefunden von ${m.finder}`));
  const cd = live.countdown, an = cd && cd.bis > t - 4000;
  $('countdown').hidden = !an;
  if (an) { $('cd-lbl').textContent = cd.text; $('cd-num').textContent = cd.bis > t ? mmss(cd.bis - t) : 'Jetzt!'; if (matchMedia('(max-width: 760px)').matches) box.append(h('span', { class: 'chip', style: '--c:#ff6b6b' }, cd.text, h('span', { class: 't' }, cd.bis > t ? mmss(cd.bis - t) : 'Jetzt!'))); }
  box.hidden = !box.childElementCount;
}

// ── Geschenke, Rucksack, Event-Shop, Münze finden ───────────────────────────
let geschenkOffen = null;
function pruefeGeschenke() {
  if (geschenkOffen) return;
  const g = (live.geschenke || []).find((x) => !rucksack.abgeholt.includes(x.id) && jetzt() - x.at < 24 * 3600e3);
  if (!g) return;
  geschenkOffen = g;
  $('g-von').textContent = `Geschenk von ${g.von || 'dem Admin-Team'}`;
  $('g-was').textContent = `${g.anzahl}× ${geschenkName(g.item, eins)}`;
  $('g-text').textContent = g.text || '';
  $('geschenk').hidden = false; $('g-nehmen').focus();
}
$('g-nehmen').onclick = () => {
  const g = geschenkOffen; if (!g) return;
  rucksack.items[g.item] = (rucksack.items[g.item] || 0) + g.anzahl;
  rucksack.abgeholt = [...rucksack.abgeholt, g.id].slice(-80); speichereRucksack();
  $('geschenk').hidden = true; geschenkOffen = null; ton.glanz();
  toast(`${g.anzahl}× ${geschenkName(g.item, eins)} im Rucksack`); zeigeRucksack();
  setTimeout(pruefeGeschenke, 400);
};
function zeigeRucksack() {
  const box = $('rucksack'); box.replaceChildren();
  const zeilen = Object.entries(rucksack.items).filter(([, n]) => n > 0).map(([id, n]) => [geschenkName(id, eins), n, geschenkById(id, eins)?.farbe]);
  for (const m of rucksack.muenzen) zeilen.push([`${m.name} (selten)`, 1, m.farbe]);
  if (!zeilen.length) { box.append(h('p', { class: 'leer' }, 'Noch leer. Geschenke vom Admin-Team, Käufe im Event-Shop und gefundene Münzen landen hier.')); return; }
  for (const [name, n, farbe] of zeilen) box.append(h('span', {}, h('span', { class: 'dot', style: `--c:${farbe || '#d9b26a'}` }), name), h('span', { class: 'n' }, `×${n}`), h('span'));
}
function zeigeShop() {
  const box = $('shop'); box.replaceChildren();
  const best = live.shop?.bestand || {}, auf = live.shop?.aufgefuellt;
  $('shop-info').textContent = auf ? `Zuletzt aufgefüllt ${vor(auf.at)} von ${auf.von || 'einem Admin'}. Solange der Vorrat reicht.` : 'Der Event-Shop wartet auf den ersten Restock durch ein Admin.';
  const waren = eins.shop.filter((w) => geschenkById(w.id, eins));
  if (!waren.length) { box.append(h('p', { class: 'leer' }, 'Im Event-Shop steht gerade nichts.')); return; }
  for (const w of waren) {
    const n = best[w.id] || 0, g = geschenkById(w.id, eins);
    box.append(h('span', {}, h('span', { class: 'dot', style: `--c:${g.farbe}` }), g.name), h('span', { class: 'n' }, n ? `${n} übrig` : 'ausverkauft'),
      h('button', { type: 'button', class: 'kn', disabled: !n, on: { click: () => kaufen(w.id) } }, 'Holen'));
  }
}
async function kaufen(id) {
  schreibStand++;
  if (modus === 'live') {
    try { const j = await rpc('eventzentrale_kaufen', { p_ware: id }); if (!j.ok) { toast('Leider schon ausverkauft.'); laden(); return; } live = { ...live, shop: { ...live.shop, bestand: { ...live.shop.bestand, [id]: j.bestand } } }; }
    catch (e) { toast(e.message); return; }
  } else {
    const n = live.shop?.bestand?.[id] || 0; if (!n) return;
    live = { ...live, shop: { ...live.shop, bestand: { ...live.shop.bestand, [id]: n - 1 } } };
  }
  rucksack.items[id] = (rucksack.items[id] || 0) + 1; speichereRucksack();
  toast(`${geschenkName(id, eins)} geholt`); ton.glanz(); zeigeShop(); zeigeRucksack();
}
async function muenzeFinden() {
  const m = live.muenze; if (!m || m.finder) return;
  if (!rucksack.name) { $('pop-name').hidden = false; $('spieler-name').focus(); return; }
  let ok = false, finder = rucksack.name;
  schreibStand++;
  if (modus === 'live') {
    try { const j = await rpc('eventzentrale_muenze', { p_id: m.id, p_name: rucksack.name }); ok = j.ok; finder = j.finder || finder; if (!ok) toast(j.grund === 'schneller' ? `${j.finder} war schneller!` : 'Die Münze ist schon weg.'); }
    catch (e) { toast(e.message); return; }
  } else ok = true;
  if (!ok) { laden(); return; }
  live = { ...live, muenze: { ...m, finder, gefunden: jetzt() } };
  rucksack.muenzen = [...rucksack.muenzen, { name: m.name, farbe: m.farbe, at: jetzt() }].slice(-100); speichereRucksack();
  ton.glanz(); rakete(); rakete(); toast(`Du hast die ${m.name} gefunden!`); alles();
}
$('name-form').addEventListener('submit', (e) => { e.preventDefault(); rucksack.name = $('spieler-name').value.trim().slice(0, 20); speichereRucksack(); $('pop-name').hidden = true; muenzeFinden(); });
const fenster = ['pop-rucksack', 'pop-shop', 'pop-login', 'pop-name'];
function oeffne(id) { const war = $(id).hidden; fenster.forEach((f) => ($(f).hidden = true)); $(id).hidden = !war; if (war) { zeigeRucksack(); zeigeShop(); } }
$('b-rucksack').onclick = () => oeffne('pop-rucksack');
$('b-shop').onclick = () => oeffne('pop-shop');
$('b-login').onclick = () => (admin ? abmelden() : oeffne('pop-login'));
document.querySelectorAll('[data-zu]').forEach((b) => (b.onclick = () => ($(b.dataset.zu).hidden = true)));

// ── Anmelden (Code aus der Checkliste) ────────────────────────────────────────
async function anmelden(code, still) {
  try {
    const j = await rpc('eventzentrale_pruefen', { p_code: code });
    admin = { code, name: j.ich };
    try { localStorage.setItem(LOGIN_KEY, JSON.stringify({ code, name: j.ich })); } catch {}
    $('login-fehler').hidden = true; $('pop-login').hidden = true;
    zeigeAdmin(); if (!still) { toast(`Angemeldet als ${j.ich}`); panelAuf(true); }
  } catch (e) {
    if (!still) { $('login-fehler').textContent = e.message; $('login-fehler').hidden = false; }
  }
}
function abmelden() { admin = null; panelAuf(false); zeigeAdmin(); toast('Abgemeldet'); }
$('login-form').addEventListener('submit', (e) => { e.preventDefault(); anmelden($('login-code').value); });
$('b-lokal').onclick = () => { modus = 'lokal'; zeigeModus(); admin = { name: 'Admin (Vorschau)', lokal: true }; $('pop-login').hidden = true; zeigeAdmin(); panelAuf(true); };
function zeigeAdmin() {
  $('b-admin').hidden = !admin;
  $('b-login').textContent = admin ? 'Abmelden' : 'Admin-Anmeldung';
  $('p-wer').textContent = admin ? (admin.lokal ? 'Vorschau ohne Server: Änderungen siehst nur du in diesem Browser.' : `Angemeldet als ${admin.name}. Änderungen sehen alle sofort, die den Spawn offen haben.`) : '';
}
{ const s = lese(LOGIN_KEY, null); if (s?.code) cfg().then(() => anmelden(s.code, true)); }

// ── Admin-Panel ───────────────────────────────────────────────────────────────
const TABS = [['ansagen', 'Ansagen'], ['server', 'Server'], ['geschenke', 'Geschenke & Shop'], ['spektakel', 'Spektakel'], ['befehle', 'Befehle'], ['einstellungen', 'Einstellungen'], ['protokoll', 'Protokoll']];
let tab = lese('coinmaster.eventzentrale.tab', 'ansagen'), tabUpdate = null;
function panelAuf(auf) {
  const p = $('panel');
  if (auf && !admin) return;
  document.body.classList.toggle('panel-auf', !!auf);
  if (auf) { p.hidden = false; requestAnimationFrame(() => p.classList.add('auf')); zeigeTab(); }
  else { p.classList.remove('auf'); setTimeout(() => { if (!p.classList.contains('auf')) p.hidden = true; }, 320); }
}
$('b-admin').onclick = () => panelAuf(!$('panel').classList.contains('auf'));
$('p-zu').onclick = () => panelAuf(false);
addEventListener('keydown', (e) => {
  if (e.key === 'F2' && admin) { e.preventDefault(); panelAuf(!$('panel').classList.contains('auf')); }
  if (e.key === 'Escape') { panelAuf(false); fenster.forEach((f) => ($(f).hidden = true)); }
});
function zeigeTab() {
  const tabs = $('tabs'); tabs.replaceChildren();
  for (const [id, name] of TABS) tabs.append(h('button', { type: 'button', role: 'tab', 'aria-selected': String(id === tab), on: { click: () => { tab = id; schreibe('coinmaster.eventzentrale.tab', id); zeigeTab(); } } }, name));
  const inhalt = $('p-inhalt'); inhalt.replaceChildren();
  const r = (BAUER[tab] || BAUER.ansagen)(); inhalt.append(...r.els); tabUpdate = r.update || null; tabUpdate?.();
}
// Auswahlknöpfe (eine Gruppe, gibt den gewählten Wert zurück)
function seg(werte, start, beschrift = (v) => v) {
  let wert = start;
  const el = h('div', { class: 'seg' });
  for (const v of werte) el.append(h('button', { type: 'button', 'aria-pressed': String(v === start), on: { click: (e) => { wert = v; el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } } }, beschrift(v)));
  return { el, wert: () => wert };
}
const minText = (m) => (m ? `${m} min` : 'bis entfernt');
const sec = (titel, st, ...kids) => h('section', { class: 'sec' }, h('h3', {}, titel, st || null), ...kids);
const status = () => h('span', { class: 'st' });
const setSt = (el, text, an) => { el.textContent = text; el.classList.toggle('an', !!an); };

// Aktionen (vom Panel und von der Befehlszeile)
const A = {
  ansage({ text, stil = 'info', bereich = '', minuten = 5, antworten = null, sekunden = 60 }) {
    text = String(text || '').trim().slice(0, eins.ansageMax); if (!text) return 'Schreib zuerst eine Nachricht.';
    const t = jetzt(); let bis = minuten ? t + minuten * 60000 : 0, umfrage = null;
    if (antworten) { antworten = antworten.map((a) => String(a).trim().slice(0, 40)).filter(Boolean).slice(0, 4); if (antworten.length < 2) return 'Eine Abfrage braucht mindestens zwei Antworten.'; umfrage = { antworten, start: t, ende: t + sekunden * 1000 }; if (bis) bis = Math.max(bis, umfrage.ende + 60000); }
    const m = { id: uid().slice(0, 16), text, stil, bereich, von: admin.name, at: t, bis, ...(umfrage ? { umfrage } : {}) };
    const alt = (live.nachrichten || []).filter((x) => !x.bis || x.bis > t).slice(-7);
    setzeLive({ nachrichten: [...alt, m] }, `${umfrage ? 'Abfrage' : 'Ansage'}${bereich ? ` (${kurz(bereich)})` : ''}: „${text}“`);
    return null;
  },
  nachricht(id, fn, text) { setzeLive({ nachrichten: (live.nachrichten || []).map((m) => (m.id === id ? fn(m) : m)).filter(Boolean) }, text); },
  wetter(id, minuten) { const w = weatherById[id]; if (!w) return 'Dieses Wetter gibt es nicht.'; if (id === 'klar') { setzeLive({ wetter: null }, 'Wetter: zurück zum Zeitplan'); return null; } setzeLive({ wetter: { id, bis: jetzt() + minuten * 60000 } }, `Wetter: ${w.name} für ${minuten} min`); return null; },
  uhrzeit(id) { if (!id) { setzeLive({ uhrzeit: null }, 'Uhrzeit: wieder normal'); rw.lighting.props.ClockTime = grundUhrzeit; return null; } const u = eins.uhrzeiten.find((x) => x.id === id); if (!u) return 'Diese Uhrzeit gibt es nicht.'; setzeLive({ uhrzeit: { id: u.id, name: u.name, stunde: u.hour } }, `Uhrzeit für alle: ${u.name}`); return null; },
  boost(id, minuten) { const b = BOOSTS.find((x) => x.id === id); if (!b) return 'Diesen Boost gibt es nicht.'; const t = jetzt(), alt = Math.max(t, live.boosts?.[id] || 0); setzeLive({ boosts: { ...(live.boosts || {}), [id]: (minuten ? alt : t) + minuten * 60000 } }, minuten ? `Server-Boost ${b.name}: +${minuten} min` : `Server-Boost ${b.name} beendet`); return null; },
  geschenk(item, anzahl = 1, text = '') { if (!geschenkById(item, eins)) return 'Dieses Item gibt es nicht.'; anzahl = Math.max(1, Math.min(999, anzahl | 0)); const g = { id: uid().slice(0, 16), item, anzahl, text: String(text).slice(0, 80), von: admin.name, at: jetzt() }; setzeLive({ geschenke: [g, ...(live.geschenke || [])].slice(0, 12) }, `Geschenk an alle: ${anzahl}× ${geschenkName(item, eins)}`); return null; },
  restock(ids) { const waren = eins.shop.filter((w) => !ids || ids.includes(w.id)); if (!waren.length) return 'Diese Ware steht nicht im Event-Shop.'; const best = { ...(live.shop?.bestand || {}) }; for (const w of waren) best[w.id] = w.max; setzeLive({ shop: { bestand: best, aufgefuellt: { at: jetzt(), von: admin.name, waren: waren.map((w) => w.id) } } }, waren.length === eins.shop.length ? 'Event-Shop komplett aufgefüllt' : `Restock: ${waren.map((w) => geschenkName(w.id, eins)).join(', ')}`); return null; },
  muenze(bereichName, muenzId) {
    const c = SELTENE_MUENZEN.find((x) => x.id === muenzId) || SELTENE_MUENZEN[(Math.random() * SELTENE_MUENZEN.length) | 0];
    let pos = null, bereich = null;
    for (let i = 0; i < 40 && !pos; i++) {
      bereich = bereichName && bereichName !== '*' ? BEREICHE.find((b) => b.name === bereichName) : BEREICHE[(Math.random() * BEREICHE.length) | 0];
      if (!bereich) return 'Diesen Bereich gibt es nicht.';
      const r = rnd(6, 22), a = rnd(0, Math.PI * 2), x = bereich.x + Math.cos(a) * r, z = bereich.z + Math.sin(a) * r, y = boden(x, z);
      if (y !== null) pos = { x: +x.toFixed(1), y: +y.toFixed(1), z: +z.toFixed(1) };
    }
    pos ||= { x: bereich.x, y: bereich.y, z: bereich.z };
    setzeLive({ muenze: { id: uid().slice(0, 16), coin: c.id, name: c.name, stufe: c.stufeName, farbe: c.farbe, bereich: bereich.name, ...pos, at: jetzt(), finder: '', gefunden: 0 } }, `Seltene Münze ${c.name} versteckt bei ${kurz(bereich.name)}`);
    return null;
  },
  muenzeWeg() { setzeLive({ muenze: null }, 'Seltene Münze entfernt'); },
  countdown(minuten, text) { if (!minuten) { setzeLive({ countdown: null }, 'Countdown gestoppt'); return null; } text = (text || 'Event startet in').slice(0, 40); setzeLive({ countdown: { text, bis: jetzt() + minuten * 60000 } }, `Countdown: ${text} ${minuten} min`); return null; },
  feuerwerk() { setzeLive({ feuerwerk: jetzt() }, 'Feuerwerk gezündet'); },
  reset() { setzeLive({ nachrichten: [], wetter: null, uhrzeit: null, boosts: {}, countdown: null, muenze: null }, 'Alle Events beendet'); rw.lighting.props.ClockTime = grundUhrzeit; },
};
const meld = (fehler) => { if (fehler) toast(fehler); };

const BAUER = {
  ansagen() {
    const st = status(), bereich = h('select', { id: 'a-bereich', 'aria-label': 'Bereich' }, h('option', { value: '' }, 'Alle Spieler'), BEREICHE.map((b) => h('option', { value: b.name }, kurz(b.name))));
    const bIco = h('span', { class: 'ico', 'aria-hidden': 'true' }), tpl = h('div', { class: 'tpl' });
    const text = h('textarea', { id: 'a-text', maxLength: eins.ansageMax, placeholder: `Nachricht an alle Spieler … (Enter sendet, Umschalt+Enter neue Zeile, höchstens ${eins.ansageMax} Zeichen)` });
    const stil = seg(Object.keys(STILE), 'info', (v) => STILE[v].name), dauer = seg(eins.ansageMinuten, eins.ansageMinuten[1] ?? 5, minText);
    const mitUmfrage = h('input', { type: 'checkbox', id: 'a-umfrage' }), antw = [0, 1, 2, 3].map((i) => h('input', { type: 'text', maxLength: 40, id: `a-ant-${i}`, placeholder: i < 2 ? `Antwort ${i + 1}` : `Antwort ${i + 1} (optional)`, value: ['Ja', 'Nein', '', ''][i] }));
    const laufzeit = seg(eins.umfrageSekunden, eins.umfrageSekunden[1] ?? 60, (s) => (s < 60 ? `${s} s` : `${s / 60} min`));
    const antwBox = h('div', { class: 'antworten', hidden: true }, antw, h('div', { class: 'reihe' }, h('label', {}, 'Laufzeit'), laufzeit.el));
    mitUmfrage.onchange = () => (antwBox.hidden = !mitUmfrage.checked);
    const zeigeBereich = () => { const meta = metaVon(bereich.value); bIco.replaceChildren(icon(meta.i)); bIco.style.setProperty('--acc', meta.c || STILE[stil.wert()].farbe); tpl.replaceChildren(...meta.t.map((v) => h('button', { type: 'button', title: 'Vorlage einsetzen', on: { click: () => { text.value = v; text.focus(); } } }, v))); };
    bereich.onchange = zeigeBereich; stil.el.addEventListener('click', () => setTimeout(zeigeBereich)); zeigeBereich();
    const senden = () => { const f = A.ansage({ text: text.value, stil: stil.wert(), bereich: bereich.value, minuten: dauer.wert(), antworten: mitUmfrage.checked ? antw.map((a) => a.value) : null, sekunden: laufzeit.wert() }); if (f) return toast(f); text.value = ''; mitUmfrage.checked = false; antwBox.hidden = true; };
    text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); senden(); } });
    const liste = h('div', { class: 'zeilen' });
    return {
      els: [sec('Ansage an alle', st, h('div', { class: 'bereich' }, bIco, bereich), tpl, text, h('div', { class: 'reihe' }, h('label', {}, 'Stil'), stil.el), h('div', { class: 'reihe' }, h('label', {}, 'Dauer'), dauer.el),
        h('label', { class: 'chk' }, mitUmfrage, 'Abfrage anhängen (Spieler stimmen ab)'), antwBox, h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: senden } }, 'Senden')), liste)],
      update() {
        const akt = nachrichtenAktiv(), t = jetzt(); setSt(st, akt.length ? `${akt.length} aktiv` : 'keine', akt.length);
        const key = JSON.stringify(akt.map((m) => [m.id, umfrageZu(m), zaehle(m.id).n, Math.ceil(((m.bis || t) - t) / 10000)]));
        if (liste.dataset.k === key) return; liste.dataset.k = key; liste.replaceChildren();
        for (const m of akt.slice().reverse()) {
          let info = m.bis ? `noch ${mmss(m.bis - t)}` : 'bis entfernt';
          if (m.umfrage) { const { c, n } = zaehle(m.id); info += `${umfrageZu(m) ? ' · Abfrage beendet' : ` · Abfrage noch ${mmss(m.umfrage.ende - t)}`} · ${n} Stimmen: ${m.umfrage.antworten.map((a, i) => `${a} ${c[i]}`).join(', ')}`; }
          liste.append(h('div', { class: 'zeile' }, h('span', { class: 'q' }, m.text), h('span', { class: 'acts' },
            m.umfrage && !umfrageZu(m) ? h('button', { type: 'button', class: 'kn', on: { click: () => A.nachricht(m.id, (x) => ({ ...x, umfrage: { ...x.umfrage, beendet: true, ende: Math.min(x.umfrage.ende, jetzt()) } }), `Abfrage beendet: „${m.text}“`) } }, 'Abfrage beenden') : null,
            h('button', { type: 'button', class: 'kn stop', on: { click: () => A.nachricht(m.id, () => null, `Ansage entfernt: „${m.text}“`) } }, 'Entfernen')), h('span', { class: 's' }, info)));
        }
      },
    };
  },
  server() {
    const stW = status(), stU = status(), stB = status();
    const wMin = seg(eins.wetterMinuten, eins.wetterMinuten[1] ?? eins.wetterMinuten[0], minText);
    const wx = h('div', { class: 'wx seg' }, WEATHER.map((w) => h('button', { type: 'button', style: `--c:${w.color}`, 'data-id': w.id, on: { click: () => meld(A.wetter(w.id, wMin.wert())) } }, w.id === 'klar' ? 'Zeitplan' : w.name)));
    const uhr = h('div', { class: 'seg' }, eins.uhrzeiten.map((u) => h('button', { type: 'button', 'data-id': u.id, on: { click: () => meld(A.uhrzeit(u.id)) } }, u.name)), h('button', { type: 'button', 'data-id': '', on: { click: () => meld(A.uhrzeit(null)) } }, 'Licht der Welt'));
    const bMin = seg(eins.boostMinuten, eins.boostMinuten[0], minText);
    const boosts = h('div', { class: 'bestand' });
    return {
      els: [sec('Wetter erzwingen', stW, h('p', { class: 'muted' }, 'Danach geht der Zeitplan des Spiels weiter. Das Wetter wirkt wie im Spiel mit seinen Mutationen.'), wx, h('div', { class: 'reihe' }, h('label', {}, 'Dauer'), wMin.el)),
        sec('Uhrzeit für alle', stU, uhr),
        sec('Server-Boosts für alle', stB, h('p', { class: 'muted' }, 'Wie im Admin Panel des Spiels: verlängern oder beenden.'), h('div', { class: 'reihe' }, h('label', {}, 'Dauer'), bMin.el), boosts)],
      update() {
        const w = wetterJetzt(), t = jetzt(); setSt(stW, w.erzwungen ? `${weatherById[w.id].name} · ${mmss(w.bis - t)}` : 'Zeitplan', w.erzwungen);
        wx.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(w.erzwungen ? b.dataset.id === w.id : b.dataset.id === 'klar')));
        setSt(stU, live.uhrzeit ? live.uhrzeit.name : 'Licht der Welt', !!live.uhrzeit);
        uhr.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((live.uhrzeit?.id || '') === b.dataset.id)));
        const an = BOOSTS.filter((b) => (live.boosts?.[b.id] || 0) > t); setSt(stB, an.length ? `${an.length} aktiv` : 'keine', an.length);
        const key = BOOSTS.map((b) => Math.ceil(((live.boosts?.[b.id] || 0) - t) / 1000)).join();
        if (boosts.dataset.k === key) return; boosts.dataset.k = key; boosts.replaceChildren();
        for (const b of BOOSTS) { const rest = (live.boosts?.[b.id] || 0) - t; boosts.append(h('span', {}, b.name), h('span', { class: 'n' }, rest > 0 ? mmss(rest) : 'aus'), h('span', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: () => meld(A.boost(b.id, bMin.wert())) } }, rest > 0 ? 'Verlängern' : 'Starten'), rest > 0 ? h('button', { type: 'button', class: 'kn stop', on: { click: () => meld(A.boost(b.id, 0)) } }, 'Beenden') : null)); }
      },
    };
  },
  geschenke() {
    const angebot = eins.geschenke.map((id) => geschenkById(id, eins)).filter(Boolean).concat((eins.eigene || []).map((g) => ({ ...g, kat: 'eigen' })));
    const item = h('select', { id: 'g-item', 'aria-label': 'Item' }, KATEGORIEN.map((k) => { const l = angebot.filter((g) => g.kat === k.id); return l.length ? h('optgroup', { label: k.name }, l.map((g) => h('option', { value: g.id }, g.name + (g.info ? ` · ${g.info}` : '')))) : null; }));
    const anzahl = h('input', { type: 'number', min: 1, max: 999, value: 1, style: 'width:80px', 'aria-label': 'Anzahl' }), text = h('input', { type: 'text', maxLength: 80, placeholder: 'Nachricht (optional), z. B. Danke fürs Spielen!', 'aria-label': 'Nachricht' });
    const stS = status(), bestand = h('div', { class: 'bestand' });
    return {
      els: [sec('Items verschenken', null, h('p', { class: 'muted' }, 'Alle Spieler bekommen ein Geschenk-Fenster. Welche Items hier stehen, stellst du unter „Einstellungen“ ein.'), item, h('div', { class: 'reihe' }, h('label', {}, 'Anzahl'), anzahl), text,
        h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: () => { const f = A.geschenk(item.value, +anzahl.value, text.value); if (f) return toast(f); text.value = ''; toast('Geschenk verschickt'); } } }, 'An alle verschenken'))),
        sec('Event-Shop', stS, bestand, h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: () => meld(A.restock(null)) } }, 'Alles auffüllen')))],
      update() {
        const best = live.shop?.bestand || {}, key = JSON.stringify([best, eins.shop]); setSt(stS, live.shop?.aufgefuellt ? `aufgefüllt ${vor(live.shop.aufgefuellt.at)}` : 'noch leer', false);
        if (bestand.dataset.k === key) return; bestand.dataset.k = key; bestand.replaceChildren();
        for (const w of eins.shop) { const g = geschenkById(w.id, eins); if (!g) continue; const n = best[w.id] || 0; bestand.append(h('span', {}, g.name), h('span', { class: 'n' + (n < w.max * 0.25 ? ' knapp' : '') }, `${n}/${w.max}`), h('button', { type: 'button', class: 'kn', disabled: n >= w.max, on: { click: () => meld(A.restock([w.id])) } }, 'Auffüllen')); }
      },
    };
  },
  spektakel() {
    const stM = status(), stC = status(), info = h('p', { class: 'muted' });
    const wo = h('select', { 'aria-label': 'Ort' }, h('option', { value: '*' }, 'Zufällig im Spawn'), BEREICHE.map((b) => h('option', { value: b.name }, kurz(b.name))));
    const welche = h('select', { 'aria-label': 'Münze' }, h('option', { value: '' }, 'Zufällige seltene Münze'), SELTENE_MUENZEN.map((c) => h('option', { value: c.id }, `${c.name} · ${c.stufeName}`)));
    const cdText = h('input', { type: 'text', maxLength: 40, value: 'Münzregen startet in', style: 'flex:1', 'aria-label': 'Text' }), cdMin = h('input', { type: 'number', min: 1, max: 180, value: 5, style: 'width:70px', 'aria-label': 'Minuten' });
    const reset = h('button', { type: 'button', class: 'kn stop', on: { click: (e) => { const b = e.currentTarget; if (b.dataset.scharf) { delete b.dataset.scharf; b.textContent = 'Alle Events beenden'; A.reset(); return; } b.dataset.scharf = '1'; b.textContent = 'Wirklich alles beenden?'; setTimeout(() => { delete b.dataset.scharf; b.textContent = 'Alle Events beenden'; }, 3500); } } }, 'Alle Events beenden');
    return {
      els: [sec('Seltene Münze verstecken', stM, h('p', { class: 'muted' }, 'Eine echte Münze aus den oberen Stufen. Wer sie zuerst anklickt, bekommt sie.'), welche, wo, info,
        h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: () => meld(A.muenze(wo.value, welche.value === '' ? null : +welche.value)) } }, 'Münze verstecken'), h('button', { type: 'button', class: 'kn', on: { click: () => { const m = live.muenze; if (m) fliegeZu(m.x, m.y, m.z, 60); } } }, 'Hinfliegen'), h('button', { type: 'button', class: 'kn stop', on: { click: () => A.muenzeWeg() } }, 'Entfernen'))),
        sec('Countdown', stC, h('div', { class: 'reihe' }, cdText, cdMin, h('span', { class: 'muted' }, 'min')), h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: () => meld(A.countdown(+cdMin.value || 5, cdText.value)) } }, 'Starten'), h('button', { type: 'button', class: 'kn stop', on: { click: () => A.countdown(0) } }, 'Stoppen'))),
        sec('Spektakel', null, h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: () => A.feuerwerk() } }, 'Feuerwerk zünden'), reset))],
      update() {
        const m = live.muenze, t = jetzt();
        if (m && !m.finder) { setSt(stM, 'versteckt', true); info.textContent = `${m.name} (${m.stufe}) bei ${kurz(m.bereich)}`; }
        else if (m?.finder) { setSt(stM, 'gefunden', false); info.textContent = `${m.name} gefunden von ${m.finder} ${vor(m.gefunden)}`; }
        else { setSt(stM, 'keine', false); info.textContent = 'Keine Münze im Spawn.'; }
        const cd = live.countdown; setSt(stC, cd && cd.bis > t ? mmss(cd.bis - t) : 'aus', cd && cd.bis > t);
      },
    };
  },
  befehle() {
    const ein = h('input', { type: 'text', placeholder: '/ansage event Doppelte Moneten ab jetzt!', 'aria-label': 'Befehl', autocomplete: 'off', spellcheck: false });
    const aus = h('p', { class: 'cmd-out' }), hilfe = h('div', { class: 'cmd-hilfe' });
    const los = () => { const r = befehl(ein.value); aus.textContent = r.text; aus.className = 'cmd-out ' + (r.ok ? 'ok' : 'err'); if (r.ok) ein.value = ''; };
    ein.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); los(); } });
    return {
      els: [sec('Befehlszeile', null, h('p', { class: 'muted' }, 'Schneller als Klicken. Welche Befehle gelten, stellst du unter „Einstellungen“ ein.'), h('div', { class: 'cmd' }, ein, h('button', { type: 'button', class: 'kn go', on: { click: los } }, 'Ausführen')), aus),
        sec('Alle Befehle', null, hilfe, h('p', { class: 'muted' }, `Wetter: ${WEATHER.map((w) => w.id).join(', ')} · Uhrzeiten: ${eins.uhrzeiten.map((u) => u.id).join(', ')} · Boosts: ${BOOSTS.map((b) => b.id).join(', ')} · Items wie ei:admin, boost:glueck, moneten:5000`))],
      update() {
        const key = eins.befehleAus.join(); if (hilfe.dataset.k === key) return; hilfe.dataset.k = key;
        hilfe.replaceChildren(...BEFEHLE.map((b) => h('div', { class: eins.befehleAus.includes(b.id) ? 'aus' : '' }, h('code', {}, b.syntax), ' ', b.text)));
      },
    };
  },
  einstellungen() {
    const aktiv = new Set(eins.geschenke), haken = h('div', { class: 'haken' });
    const katFilter = seg(KATEGORIEN.filter((k) => k.id !== 'eigen').map((k) => k.id), 'ei', (id) => KATEGORIEN.find((k) => k.id === id).name);
    const zeigeHaken = () => { haken.replaceChildren(...ALLE_GESCHENKE.filter((g) => g.kat === katFilter.wert()).map((g) => { const c = h('input', { type: 'checkbox', checked: aktiv.has(g.id), on: { change: () => (c.checked ? aktiv.add(g.id) : aktiv.delete(g.id)) } }); return h('label', { title: g.info || '' }, c, h('span', {}, g.name)); })); };
    katFilter.el.addEventListener('click', () => setTimeout(zeigeHaken)); zeigeHaken();
    const eigene = [...(eins.eigene || [])], eigenListe = h('div', { class: 'zeilen' }), eName = h('input', { type: 'text', maxLength: 40, placeholder: 'Name, z. B. Event-Pokal', style: 'flex:1', 'aria-label': 'Name des eigenen Items' }), eFarbe = h('input', { type: 'color', value: '#d9b26a', 'aria-label': 'Farbe' });
    const zeigeEigene = () => eigenListe.replaceChildren(...eigene.map((g, i) => h('div', { class: 'zeile' }, h('span', { class: 'q' }, h('span', { class: 'dot', style: `--c:${g.farbe}` }), g.name), h('span', { class: 'acts' }, h('button', { type: 'button', class: 'kn stop', on: { click: () => { eigene.splice(i, 1); zeigeEigene(); } } }, 'Entfernen')))));
    zeigeEigene();
    const shop = eins.shop.map((w) => ({ ...w })), shopListe = h('div', { class: 'bestand' }), shopNeu = h('select', { 'aria-label': 'Ware hinzufügen' });
    const zeigeShopEdit = () => {
      shopListe.replaceChildren(...shop.flatMap((w, i) => { const max = h('input', { type: 'number', min: 1, max: 9999, value: w.max, style: 'width:80px', 'aria-label': 'Höchstbestand', on: { change: () => (w.max = Math.max(1, +max.value | 0)) } }); return [h('span', {}, geschenkName(w.id, { eigene })), max, h('button', { type: 'button', class: 'kn stop', on: { click: () => { shop.splice(i, 1); zeigeShopEdit(); } } }, '×')]; }));
      shopNeu.replaceChildren(h('option', { value: '' }, 'Ware hinzufügen …'), ...KATEGORIEN.map((k) => { const l = [...ALLE_GESCHENKE, ...eigene.map((g) => ({ ...g, kat: 'eigen' }))].filter((g) => g.kat === k.id && !shop.some((w) => w.id === g.id)); return l.length ? h('optgroup', { label: k.name }, l.map((g) => h('option', { value: g.id }, g.name))) : null; }));
    };
    shopNeu.onchange = () => { if (shopNeu.value) { shop.push({ id: shopNeu.value, max: 20 }); zeigeShopEdit(); } };
    zeigeShopEdit();
    const zahlen = (v) => String(v).split(/[\s,;]+/).map((x) => parseInt(x, 10)).filter((x) => Number.isFinite(x) && x >= 0 && x <= 1440).slice(0, 8);
    const wMin = h('input', { type: 'text', value: eins.wetterMinuten.join(', '), 'aria-label': 'Wetter-Minuten' }), bMin = h('input', { type: 'text', value: eins.boostMinuten.join(', '), 'aria-label': 'Boost-Minuten' }), aMin = h('input', { type: 'text', value: eins.ansageMinuten.join(', '), 'aria-label': 'Ansage-Minuten' });
    const befAus = new Set(eins.befehleAus), befs = h('div', { class: 'haken' }, BEFEHLE.map((b) => { const c = h('input', { type: 'checkbox', checked: !befAus.has(b.id), on: { change: () => (c.checked ? befAus.delete(b.id) : befAus.add(b.id)) } }); return h('label', { title: b.text }, c, h('span', {}, `/${b.id}`)); }));
    const speichern = async () => {
      const w = zahlen(wMin.value), b = zahlen(bMin.value).filter((x) => x > 0), a = zahlen(aMin.value);
      if (!w.length || !b.length || !a.length) return toast('Bitte bei den Zeiten mindestens eine Zahl angeben.');
      const ok = await setze('einstellungen', { geschenke: [...aktiv], eigene, shop, wetterMinuten: w.filter((x) => x > 0), boostMinuten: b, ansageMinuten: a, befehleAus: [...befAus] });
      if (ok) toast('Einstellungen gespeichert');
    };
    return {
      els: [
        sec('Geschenke im Menü', null, h('p', { class: 'muted' }, 'Alle Items kommen aus dem Spiel. Haken setzen, was im Geschenk-Menü stehen soll.'), katFilter.el, haken),
        sec('Eigene Items', null, h('p', { class: 'muted' }, 'Für Events, die es nur im Spawn gibt, z. B. einen Event-Pokal.'), h('div', { class: 'reihe' }, eName, eFarbe, h('button', { type: 'button', class: 'kn', on: { click: () => { const n = eName.value.trim(); if (!n) return; eigene.push({ id: `eigen:${uid().slice(0, 8)}`, name: n, farbe: eFarbe.value }); eName.value = ''; zeigeEigene(); zeigeShopEdit(); } } }, 'Hinzufügen')), eigenListe),
        sec('Event-Shop: Waren und Höchstbestand', null, shopListe, shopNeu),
        sec('Zeiten', null, h('div', { class: 'reihe' }, h('label', {}, 'Wetter'), wMin, h('span', { class: 'muted' }, 'min')), h('div', { class: 'reihe' }, h('label', {}, 'Boosts'), bMin, h('span', { class: 'muted' }, 'min')), h('div', { class: 'reihe' }, h('label', {}, 'Ansagen'), aMin, h('span', { class: 'muted' }, 'min, 0 = bis entfernt'))),
        sec('Befehle', null, h('p', { class: 'muted' }, 'Abgehakte Befehle gelten in der Befehlszeile.'), befs),
        sec('Speichern', null, h('p', { class: 'muted' }, 'Gilt für alle Admins. „Zurücksetzen“ stellt die Vorgaben aus dem Spiel wieder her.'), h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'kn go', on: { click: speichern } }, 'Einstellungen speichern'), h('button', { type: 'button', class: 'kn', on: { click: async () => { if (await setze('einstellungen', Object.fromEntries(Object.keys(STANDARD).map((k) => [k, null])))) { toast('Vorgaben wiederhergestellt'); zeigeTab(); } } } }, 'Zurücksetzen'))),
      ],
    };
  },
  protokoll() {
    const log = h('div', { class: 'log' });
    return {
      els: [sec('Protokoll', null, h('p', { class: 'muted' }, 'Die letzten 40 Aktionen aller Admins.'), log)],
      update() {
        const p = live.protokoll || [], key = p.map((e) => e.t).join(); if (log.dataset.k === key) return; log.dataset.k = key;
        log.replaceChildren(...(p.length ? p.map((e) => h('div', {}, h('b', {}, new Date(e.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })), ` ${e.von}: ${e.text}`)) : [h('div', {}, 'Noch keine Aktionen.')]));
      },
    };
  },
};

// ── Befehlszeile ──────────────────────────────────────────────────────────────
function befehl(zeile) {
  zeile = String(zeile || '').trim();
  if (!zeile) return { ok: false, text: 'Gib einen Befehl ein, z. B. /hilfe.' };
  const roh = zeile.replace(/^\//, ''), teile = roh.split(/\s+/), name = (teile.shift() || '').toLowerCase(), rest = roh.slice(name.length).trim();
  if (name === 'hilfe' || name === 'help') return { ok: true, text: BEFEHLE.filter((b) => !eins.befehleAus.includes(b.id)).map((b) => b.syntax).join('  ·  ') };
  const b = BEFEHLE.find((x) => x.id === name);
  if (!b) return { ok: false, text: `Unbekannter Befehl „/${name}“. /hilfe zeigt alle.` };
  if (eins.befehleAus.includes(name)) return { ok: false, text: `/${name} ist in den Einstellungen abgeschaltet.` };
  const zahl = (s, d) => (Number.isFinite(parseInt(s, 10)) ? parseInt(s, 10) : d);
  let fehler = null;
  switch (name) {
    case 'ansage': { let stil = 'info', text = rest; if (STILE[teile[0]]) { stil = teile[0]; text = rest.slice(stil.length).trim(); } fehler = A.ansage({ text, stil, minuten: eins.ansageMinuten[1] ?? 5 }); break; }
    case 'umfrage': { const p = rest.split('|').map((x) => x.trim()); fehler = A.ansage({ text: p[0], stil: 'event', minuten: eins.ansageMinuten[1] ?? 5, antworten: p.slice(1), sekunden: 60 }); break; }
    case 'wetter': { const q = (teile[0] || '').toLowerCase(); if (q === 'aus' || q === 'zeitplan') { fehler = A.wetter('klar'); break; } const w = WEATHER.find((x) => x.id === q || x.name.toLowerCase() === q); fehler = w ? A.wetter(w.id, zahl(teile[1], eins.wetterMinuten[0])) : `Unbekanntes Wetter. Möglich: ${WEATHER.map((x) => x.id).join(', ')}`; break; }
    case 'uhrzeit': { const q = (teile[0] || '').toLowerCase(); fehler = q === 'aus' || q === 'normal' ? A.uhrzeit(null) : A.uhrzeit(q); break; }
    case 'boost': { const q = (teile[0] || '').toLowerCase(), ids = q === 'alle' ? BOOSTS.map((x) => x.id) : [q]; const aus = (teile[1] || '').toLowerCase() === 'aus'; for (const id of ids) { fehler = A.boost(id, aus ? 0 : zahl(teile[1], eins.boostMinuten[0])); if (fehler) break; } break; }
    case 'geschenk': { const q = (teile[0] || '').toLowerCase(); const g = geschenkById(q, eins) || [...ALLE_GESCHENKE, ...(eins.eigene || [])].find((x) => x.name.toLowerCase().replace(/\s+/g, '') === q.replace(/\s+/g, '')); if (!g) { fehler = 'Unbekanntes Item. Beispiele: ei:admin, boost:glueck, moneten:5000'; break; } const n = zahl(teile[1], 1); fehler = A.geschenk(g.id, n, teile.slice(Number.isFinite(parseInt(teile[1], 10)) ? 2 : 1).join(' ')); break; }
    case 'restock': { const q = (teile[0] || 'alle').toLowerCase(); fehler = A.restock(q === 'alle' ? null : [q]); break; }
    case 'muenze': { if ((teile[0] || '').toLowerCase() === 'weg') { A.muenzeWeg(); break; } const q = rest.toLowerCase(); const ber = q ? BEREICHE.find((x) => x.name.toLowerCase().startsWith(q) || x.id === q) : null; if (q && !ber) { fehler = 'Unbekannter Bereich.'; break; } fehler = A.muenze(ber ? ber.name : '*', null); break; }
    case 'countdown': { if ((teile[0] || '').toLowerCase() === 'aus') { A.countdown(0); break; } fehler = A.countdown(zahl(teile[0], 5), teile.slice(1).join(' ')); break; }
    case 'feuerwerk': A.feuerwerk(); break;
    case 'reset': A.reset(); break;
  }
  return fehler ? { ok: false, text: fehler } : { ok: true, text: `Ausgeführt: /${name}` };
}

// ── Alles neu zeichnen (nach Laden, nach Änderungen und jede Sekunde) ────────
let uhrVorher = false;
function alles() {
  if (live.feuerwerk && live.feuerwerk !== fwGesehen) { fwGesehen = live.feuerwerk; if (jetzt() - live.feuerwerk < 15000) fwBis = live.feuerwerk + 12000; }
  if (uhrVorher && !live.uhrzeit) rw.lighting.props.ClockTime = grundUhrzeit; // Admin hat die Uhrzeit zurückgesetzt
  uhrVorher = !!live.uhrzeit;
  syncWetter(); syncMuenze(); syncBoostRing(); zeigeChips(); zeigeFeed(); pruefeGeschenke();
  if (!$('pop-shop').hidden) zeigeShop();
  if (!$('panel').hidden) tabUpdate?.();
}
setInterval(alles, 1000);
new ResizeObserver(([e]) => document.documentElement.style.setProperty('--bar-h', `${Math.ceil(e.target.getBoundingClientRect().height)}px`)).observe($('bar'));
zeigeModus(); zeigeAdmin(); alles(); laden();
