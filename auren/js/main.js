// Aura-Galerie: 100 Auras an einer Roblox-Figur, mit Preis, Boosts, drei Verbesserungspfaden, Abfrage und
// Feinschliff. Ein WebGL-Canvas zeichnet alle sichtbaren Karten per Scissor-Test; die Detailansicht hat einen
// eigenen Renderer zum Drehen und Zoomen. THREE kommt als globales Skript (three@0.128) aus index.html.
// Antworten und eigene Preise bleiben im Browser (localStorage); im Claude-Artifact zusätzlich im gemeinsamen Speicher.

import { AURAS as DATA, RARITIES, THEMES, BONUSES, PERK, SIG_NAMES } from './auras.js';

const THREE = window.THREE;
// ───────── Daten ─────────
// Daten aus auras.js, in der Form, die diese Seite braucht
const RAR = Object.fromEntries(RARITIES.map((r, i) => [r.id, { ...r, tier: i }]));
const BOOSTS = Object.fromEntries(Object.entries(BONUSES).map(([k, b]) => [k, b.name]));
const AURAS = DATA.map((a) => ({ ...a, tier: RAR[a.rarity].tier, suggested: a.price, boosts: a.boosts.map((b) => ({ type: b.type, v: b.value })) }));
const BY_ID = Object.fromEntries(AURAS.map((a) => [a.id, a]));
const sigOf = (a) => a.sig;
const rarityExtras = (a) => a.extras;
// Optik nach Seltenheit gestaffelt: Teilchen, Leuchtkraft, Größe, Begleitergröße
const TIER_LOOK = {
  menge: [1, 1.15, 1.35, 1.6, 1.9, 2.3],
  glanz: [1, 1.06, 1.14, 1.24, 1.36, 1.5],
  groesse: [1, 1.02, 1.05, 1.09, 1.14, 1.2],
  begleiter: [1.25, 1.3, 1.38, 1.48, 1.6, 1.75],
};
const MOTION = 1.3; // mehr Bewegung für alle
// Verbesserungen: drei Pfade mit je fünf Stufen; Kosten = Preis × Faktor × 2^(Stufe-1)
const TRACKS = [
  { id: 'staerke', name: 'Stärke', mult: 0.3, desc: 'Jede Stufe macht alle Boosts um 20 % stärker.', now: (l) => `Boosts ×${(1 + 0.2 * l).toLocaleString('de-DE')}` },
  { id: 'glanz', name: 'Glanz', mult: 0.15, desc: 'Mehr Teilchen und hellere Effekte, in der Vorschau zu sehen. Stufe 5 gibt einen goldenen Umriss.', now: (l) => `${Math.round(dens(l) * 100)} % Teilchen${l === 5 ? ', goldener Umriss' : ''}` },
  { id: 'perk', name: null, mult: 0.25, desc: null, now: null },
];

function baseLook(a) { const L = { ...a.look }; for (const k of rarityExtras(a)) L[k] = LOOK_FX_DEFAULT[k]; return L; }
const LOOK_FX_DEFAULT = { halo: true, pillar: true, wings: true, crown: true };

// Feinschliff: wie und wie stark jede Aura verbessert wird
const TUNE = [
  { id: 'menge', name: 'Teilchenmenge', min: 25, max: 250, step: 5, def: 100, unit: ' %' },
  { id: 'glanz', name: 'Leuchtkraft', min: 25, max: 200, step: 5, def: 100, unit: ' %' },
  { id: 'groesse', name: 'Größe', min: 60, max: 160, step: 5, def: 100, unit: ' %' },
  { id: 'tempo', name: 'Tempo', min: 25, max: 250, step: 5, def: 100, unit: ' %' },
  { id: 'farbton', name: 'Farbton', min: -180, max: 180, step: 5, def: 0, unit: '°' },
];
const PRESETS = [
  { id: 'original', name: 'Original', v: { menge: 100, glanz: 100, groesse: 100 } },
  { id: 'leicht', name: 'Leicht', v: { menge: 125, glanz: 115, groesse: 105 } },
  { id: 'mittel', name: 'Mittel', v: { menge: 155, glanz: 135, groesse: 115 } },
  { id: 'stark', name: 'Stark', v: { menge: 195, glanz: 160, groesse: 130 } },
  { id: 'extrem', name: 'Extrem', v: { menge: 250, glanz: 200, groesse: 150 } },
];
const LOOK_FX = {
  rise: ['Aufsteigende Teilchen', { n: 50, speed: 0.8 }], fall: ['Regen von oben', { n: 45 }], swirl: ['Wirbel', { n: 90 }],
  burst: ['Feuerwerk', true], orbit: ['Kreisende Dinge', null], ring: ['Bodenkreis', 'ring'], halo: ['Heiligenschein', true],
  crown: ['Krone', true], wings: ['Flügel', true], pillar: ['Lichtsäule', true], shell: ['Hülle', true], beams: ['Lichtbänder', true],
  bolts: ['Blitze', true], glitch: ['Glitch', true],
};
function tuneOf(id) {
  const t = store[id]?.feinschliff || {};
  const o = { plus: [], minus: [], ...t };
  for (const d of TUNE) if (typeof o[d.id] !== 'number') o[d.id] = d.def;
  return o;
}
function isTuned(id) { const t = store[id]?.feinschliff; return !!t && Object.keys(t).length > 0; }
function cleanTune(t) {
  const o = {};
  for (const d of TUNE) if (t[d.id] !== d.def) o[d.id] = t[d.id];
  if (t.plus.length) o.plus = [...t.plus];
  if (t.minus.length) o.minus = [...t.minus];
  return Object.keys(o).length ? o : null;
}
// Effektive Zusammensetzung einer Aura mit Feinschliff
function effectiveOf(a, T) {
  const L = baseLook(a);
  for (const k of T.minus) if (k in LOOK_FX) delete L[k];
  for (const k of T.plus) if (k in LOOK_FX && LOOK_FX[k][1] != null && !L[k]) L[k] = LOOK_FX[k][1];
  const sig = sigOf(a).filter((k) => !T.minus.includes(k));
  for (const k of T.plus) if (SIG_NAMES[k] && !sig.includes(k)) sig.push(k);
  return { L, sig };
}

// Abfrage
const VERDICTS = [
  { id: 'passt', name: 'Passt so', c: '#7ddc9a' },
  { id: 'fast', name: 'Fast gut', c: '#ffd27a' },
  { id: 'ueberarbeiten', name: 'Überarbeiten', c: '#ff8a8a' },
];
const VERDICT_NAME = Object.fromEntries(VERDICTS.map((v) => [v.id, v.name]));
const WISHES = ['Effekte stärker', 'Weniger Effekte', 'Andere Farben', 'Mehr Bewegung', 'Neuer Spezialeffekt', 'Größer / auffälliger',
  'Preis höher', 'Preis niedriger', 'Andere Boosts', 'Stärkere Boosts', 'Andere Verbesserung', 'Anderer Name'];

const roundPrice = (n) => { const p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
// ───────── Eigene Preise ─────────
// Ein Eintrag je Aura: { price, urteil, wuensche, notiz }. Gespeichert im gemeinsamen Speicher (db),
// sonst nur in diesem Browser.
const KEY = 'aura-shop-v2';
let store = {};
try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
try { const old = JSON.parse(localStorage.getItem('aura-shop-preise-v1') || '{}') || {}; for (const [id, p] of Object.entries(old)) if (store[id]?.price == null) store[id] = { ...(store[id] || {}), price: p }; } catch (e) {}
const persistLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const priceOf = (a) => store[a.id]?.price ?? a.suggested;
const hasOwnPrice = (id) => store[id]?.price != null;
let dbCol = null;
const queue = {};
function saveEntry(id) {
  persistLocal();
  if (!dbCol) { setSaveState('In diesem Browser gespeichert'); return; }
  const body = JSON.parse(JSON.stringify({ ...store[id], aura: BY_ID[id].name, geaendert: new Date().toISOString() }));
  setSaveState('Speichert …');
  queue[id] = (queue[id] || Promise.resolve()).then(() => dbCol.doc(id).set(body)).then(
    () => setSaveState('Gespeichert'),
    (e) => setSaveState('Nicht gespeichert: ' + (e && (e.message || e.code) || 'Fehler')),
  );
}
function setEntry(id, patch) {
  const next = { ...(store[id] || {}), ...patch };
  for (const k of Object.keys(next)) if (next[k] == null || (Array.isArray(next[k]) && !next[k].length) || next[k] === '') delete next[k];
  store[id] = next;
  saveEntry(id);
}
function setSaveState(t) { const el = document.getElementById('d-save'); if (el) el.textContent = t; }

function fmt(n) {
  for (const [v, u] of [[1e9, ' Mrd.'], [1e6, ' Mio.'], [1e3, 'K']]) if (n >= v) return (n / v).toLocaleString('de-DE', { maximumFractionDigits: 2 }) + u;
  return Math.round(n).toLocaleString('de-DE');
}
function parsePrice(s) {
  s = String(s).trim().toLowerCase().replace(/\s+/g, '');
  const m = s.match(/^([\d.,]+)(k|tsd|mio|m|mrd|b)?\.?$/);
  if (!m) return null;
  let num = m[1];
  if (m[2]) num = num.replace(/\./g, '').replace(',', '.');
  else num = num.replace(/[.,]/g, '');
  let v = parseFloat(num);
  if (!isFinite(v)) return null;
  v *= { k: 1e3, tsd: 1e3, m: 1e6, mio: 1e6, mrd: 1e9, b: 1e9 }[m[2]] || 1;
  return v >= 1 ? Math.round(v) : null;
}
const costOf = (P, track, lvl) => roundPrice(P * track.mult * Math.pow(2, lvl - 1));
const fmtPct = (v) => v.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const boostText = (b, m = 1) => `+${fmtPct(Math.round(b.v * m * 10) / 10)} %`;

// ───────── Karten ─────────
const $ = (id) => document.getElementById(id);
const filter = { theme: 'alle', rar: 'alle', batch: 'alle' };
function renderFilters() {
  const chip = (kind, id, name, c) => `<button type="button" class="chip" data-k="${kind}" data-v="${id}" style="--c:${c}" aria-pressed="${filter[kind] === id}"><span></span>${name}</button>`;
  $('f-theme').innerHTML = chip('theme', 'alle', 'Alle Themen', '#d9b26a') + THEMES.map((t) => chip('theme', t.id, t.name, t.color)).join('');
  $('f-rar').innerHTML = chip('rar', 'alle', 'Alle Seltenheiten', '#d9b26a') + RARITIES.map((r) => chip('rar', r.id, r.name, r.color)).join('');
  $('f-batch').innerHTML = chip('batch', 'alle', 'Alle 100', '#d9b26a') + chip('batch', '1', 'Erste 50', '#a39cad') + chip('batch', '2', 'Neue 50', '#d9b26a');
}
document.addEventListener('click', (e) => {
  const c = e.target.closest('.chip');
  if (!c) return;
  filter[c.dataset.k] = c.dataset.v;
  renderFilters();
  applyFilter();
});
function cardHTML(a) {
  const r = RAR[a.rarity];
  return `<article class="card" tabindex="0" role="button" data-id="${a.id}" style="--r:${r.color}" aria-label="${a.name} öffnen">
    <div class="view" data-view="${a.id}"></div>
    <div class="card-info">
      <div class="card-top"><p class="pill">${r.name}</p><span class="badges">${isTuned(a.id) ? '<span class="tuned">Angepasst</span>' : ''}${a.batch === 2 ? '<span class="newtag">Neu</span>' : ''}${hasOwnPrice(a.id) ? '<span class="own">Dein Preis</span>' : ''}<span class="status ${store[a.id]?.urteil || 'offen'}">${VERDICT_NAME[store[a.id]?.urteil] || 'Offen'}</span></span></div>
      <h2>${a.name}</h2>
      <span class="price"><span class="coin"></span>${fmt(priceOf(a))}</span>
      <ul class="boosts">${a.boosts.map((b) => `<li><b>${boostText(b)}</b> ${BOOSTS[b.type]}</li>`).join('')}</ul>
      <p class="upg-line">Neu: ${[...sigOf(a).map((k) => SIG_NAMES[k]), ...rarityExtras(a).map((k) => LOOK_FX[k][0])].join(', ')}</p>
    </div>
  </article>`;
}
function renderGrid() {
  $('grid').innerHTML = AURAS.map(cardHTML).join('');
  cards = [...$('grid').querySelectorAll('.card')].map((el) => ({ el, view: el.querySelector('.view'), a: BY_ID[el.dataset.id] }));
  applyFilter();
}
function updateCard(a) {
  const el = $('grid').querySelector(`[data-id="${a.id}"] .card-info`);
  if (!el) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = cardHTML(a);
  el.replaceWith(tmp.querySelector('.card-info'));
}
function applyFilter() {
  let n = 0;
  for (const c of cards) {
    const show = (filter.theme === 'alle' || c.a.theme === filter.theme) && (filter.rar === 'alle' || c.a.rarity === filter.rar) && (filter.batch === 'alle' || String(c.a.batch) === filter.batch);
    c.el.hidden = !show;
    if (show) n++;
  }
  $('count').textContent = `${n} von ${AURAS.length} Auras · sortiert nach vorgeschlagenem Preis`;
  updateProgress();
}
function updateProgress() {
  const done = AURAS.filter((a) => store[a.id]?.urteil).length;
  $('p-count').textContent = `${done} von ${AURAS.length}`;
  $('p-bar').style.width = (done / AURAS.length) * 100 + '%';
  $('b-ask').textContent = done === 0 ? 'Abfrage starten' : done === AURAS.length ? 'Antworten ansehen' : 'Abfrage fortsetzen';
}
function visibleList() { return cards.filter((c) => !c.el.hidden).map((c) => c.a); }
$('b-ask').addEventListener('click', () => {
  const list = visibleList().length ? visibleList() : AURAS;
  openDetail(list.find((a) => !store[a.id]?.urteil) || list[0]);
});
$('grid').addEventListener('click', (e) => { const c = e.target.closest('.card'); if (c) openDetail(BY_ID[c.dataset.id]); });
$('grid').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); openDetail(BY_ID[e.target.dataset.id]); } });

// Export
$('b-export').addEventListener('click', () => {
  const out = Object.fromEntries(AURAS.map((a) => [a.id, priceOf(a)]));
  const txt = JSON.stringify(out, null, 2);
  $('export').hidden = false;
  $('export-text').value = txt;
  const msg = $('export-msg');
  const fallback = () => { $('export-text').focus(); $('export-text').select(); msg.textContent = 'Text ist markiert – mit Strg+C (bzw. ⌘+C) kopieren.'; };
  try {
    navigator.clipboard.writeText(txt).then(() => { const n = AURAS.filter((a) => hasOwnPrice(a.id)).length; msg.textContent = `In die Zwischenablage kopiert: ${n} eigene und ${AURAS.length - n} vorgeschlagene Preise.`; }, fallback);
  } catch (e) { fallback(); }
});
let resetArmed = false;
$('b-reset').addEventListener('click', (e) => {
  if (!resetArmed) { resetArmed = true; e.target.textContent = 'Wirklich alle zurücksetzen?'; setTimeout(() => { resetArmed = false; e.target.textContent = 'Vorschläge wiederherstellen'; }, 3000); return; }
  resetArmed = false; e.target.textContent = 'Vorschläge wiederherstellen';
  for (const a of AURAS) if (hasOwnPrice(a.id)) setEntry(a.id, { price: null });
  AURAS.forEach(updateCard);
});

// ───────── 3D: Texturen ─────────
const texCache = {};
function canvasTex(key, size, draw) {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c);
  return (texCache[key] = t);
}
function spriteTex(kind) {
  return canvasTex('p-' + kind, 64, (g) => {
    g.translate(32, 32); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round';
    const star = (o, i, n) => { g.beginPath(); for (let k = 0; k < n * 2; k++) { const r = k % 2 ? i : o, a = (k / (n * 2)) * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    switch (kind) {
      case 'square': g.fillRect(-15, -15, 30, 30); break;
      case 'star': star(28, 11, 5); break;
      case 'heart': g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-34, -2, -18, -30, 0, -12); g.bezierCurveTo(18, -30, 34, -2, 0, 22); g.fill(); break;
      case 'flake': g.lineWidth = 4; for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -26); g.moveTo(0, -16); g.lineTo(-7, -22); g.moveTo(0, -16); g.lineTo(7, -22); g.stroke(); } break;
      case 'leaf': g.rotate(0.6); g.beginPath(); g.ellipse(0, 0, 12, 26, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#888'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 24); g.stroke(); break;
      case 'coin': g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#999'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.stroke(); break;
      case 'note': g.beginPath(); g.ellipse(-6, 16, 11, 8, -0.4, 0, Math.PI * 2); g.fill(); g.fillRect(3, -24, 5, 40); g.beginPath(); g.moveTo(8, -24); g.quadraticCurveTo(26, -16, 20, 0); g.quadraticCurveTo(20, -12, 8, -12); g.fill(); break;
      case 'glyph': g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -24); g.lineTo(-10, 24); g.moveTo(-10, -18); g.lineTo(12, -4); g.lineTo(-10, 8); g.moveTo(-10, 8); g.lineTo(14, 24); g.stroke(); break;
      case 'bubble': g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(-9, -9, 6, 0, Math.PI * 2); g.fill(); break;
      default: { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-32, -32, 64, 64); }
    }
  });
}
const glowTex = () => canvasTex('glow', 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const vfadeTex = () => canvasTex('vfade', 64, (g) => { const gr = g.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const runeTex = () => canvasTex('rune', 256, (g) => {
  g.translate(128, 128); g.strokeStyle = '#fff'; g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.stroke();
  g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.lineTo(Math.cos(a) * 86, Math.sin(a) * 86); } g.closePath(); g.stroke();
  g.lineWidth = 4; let s = 7;
  for (let k = 0; k < 12; k++) { g.save(); g.rotate((k / 12) * Math.PI * 2); g.translate(0, -102); g.beginPath();
    for (let j = 0; j < 3; j++) { s = (s * 9301 + 49297) % 233280; const r = s / 233280; g.moveTo(-7 + r * 14, -8); g.lineTo(7 - r * 14, 8); } g.stroke(); g.restore(); }
});
const burstTex = () => canvasTex('burst', 256, (g) => {
  g.translate(128, 128);
  for (let k = 0; k < 18; k++) { g.rotate(Math.PI / 9); const gr = g.createLinearGradient(0, 0, 0, -128); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-14, -128); g.lineTo(14, -128); g.lineTo(4, 0); g.fill(); }
});
const faceTex = () => canvasTex('face', 128, (g) => {
  g.fillStyle = '#f5cd30'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#111';
  g.beginPath(); g.ellipse(44, 52, 7, 12, 0, 0, Math.PI * 2); g.ellipse(84, 52, 7, 12, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(64, 70, 26, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();
});

// ───────── 3D: Figur ─────────
const BOX = new THREE.BoxGeometry(1, 1, 1);
const MAT = {
  yellow: new THREE.MeshLambertMaterial({ color: '#f5cd30' }),
  blue: new THREE.MeshLambertMaterial({ color: '#0d69ac' }),
  green: new THREE.MeshLambertMaterial({ color: '#a4bd47' }),
  base: new THREE.MeshLambertMaterial({ color: '#5b5d69' }),
};
const HEAD_MATS = [MAT.yellow, MAT.yellow, MAT.yellow, MAT.yellow, null, MAT.yellow];
function makeCharacter() {
  if (!HEAD_MATS[4]) HEAD_MATS[4] = new THREE.MeshLambertMaterial({ map: faceTex() });
  const g = new THREE.Group();
  const parts = [];
  const part = (mat, size, pos, pivotY) => {
    const m = new THREE.Mesh(BOX, mat); m.scale.set(...size);
    if (pivotY != null) { const p = new THREE.Group(); p.position.set(pos[0], pivotY, pos[2]); m.position.y = pos[1] - pivotY; p.add(m); g.add(p); parts.push(m); return p; }
    m.position.set(...pos); g.add(m); parts.push(m); return m;
  };
  const legL = part(MAT.green, [0.98, 2, 1], [-0.5, 1, 0], 2);
  const legR = part(MAT.green, [0.98, 2, 1], [0.5, 1, 0], 2);
  part(MAT.blue, [2, 2, 1], [0, 3, 0]);
  const armL = part(MAT.yellow, [1, 2, 1], [-1.5, 3, 0], 3.9);
  const armR = part(MAT.yellow, [1, 2, 1], [1.5, 3, 0], 3.9);
  part(HEAD_MATS, [1.25, 1.2, 1.2], [0, 4.62, 0]);
  return { group: g, parts, animate(t) {
    const s = Math.sin(t * 2.2) * 0.12;
    armL.rotation.x = s; armR.rotation.x = -s; legL.rotation.x = -s * 0.4; legR.rotation.x = s * 0.4;
    g.position.y = Math.abs(Math.sin(t * 2.2)) * 0.04;
  } };
}

// ───────── 3D: Aura-Szene ─────────
const additive = (o = {}) => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...o });
const dens = (glanz) => 0.75 + 0.12 * glanz;
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function buildScene(a, glanz = 0, tuneIn) {
  const T = tuneIn || tuneOf(a.id);
  const { L, sig } = effectiveOf(a, T);
  const rar = RAR[a.rarity], tier = a.tier;
  const cols = L.cols.map((c) => { const k = new THREE.Color(c); if (T.farbton) k.offsetHSL(T.farbton / 360, 0, 0); return k; });
  const col = (i) => cols[i % cols.length];
  const rarCol = new THREE.Color(rar.color);
  const D = dens(glanz) * T.menge / 100 * TIER_LOOK.menge[tier], bright = (0.85 + 0.06 * glanz) * T.glanz / 100 * TIER_LOOK.glanz[tier], G = T.groesse / 100 * TIER_LOOK.groesse[tier], SPD = T.tempo / 100 * MOTION;
  const BG = TIER_LOOK.begleiter[tier];
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3444, 0.85));
  const sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(4, 9, 7); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const fx = [], pointMats = [];

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.3, 40), MAT.base); plate.position.y = -0.15; root.add(plate);
  const ch = makeCharacter(); root.add(ch.group); fx.push((t) => ch.animate(t));

  // Grundpaket je Seltenheit
  const light = new THREE.PointLight(col(0), 0.9 * bright, 9); light.position.set(0, 2.5, 1.5); root.add(light);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5), new THREE.MeshBasicMaterial(additive({ map: glowTex(), color: col(0), opacity: 0.55 * bright })));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.02; root.add(glow);
  if (tier >= 1 || glanz === 5) {
    const om = new THREE.MeshBasicMaterial({ color: glanz === 5 ? '#ffd23a' : rar.color, side: THREE.BackSide });
    for (const p of ch.parts) { const o = new THREE.Mesh(BOX, om); o.scale.set(1 + 0.16 / p.scale.x, 1 + 0.16 / p.scale.y, 1 + 0.16 / p.scale.z); p.add(o); }
  }
  if (tier >= 2) {
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial(additive({ color: rarCol })));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.04; root.add(m);
      fx.push((t) => { const l = (t * 0.5 + k * 0.5) % 1; m.scale.setScalar(1 + l * 3.4); m.material.opacity = (1 - l) * 0.8; });
    }
  }
  if (tier >= 3) {
    for (let k = 0; k < 5; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('star'), color: rarCol, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      const ang = (k / 5) * Math.PI * 2; s.position.set(Math.cos(ang) * 1.1, 5.2 + rnd(k) * 0.8, Math.sin(ang) * 1.1); root.add(s);
      fx.push((t) => { const v = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.7); s.scale.setScalar(0.15 + v * 0.35); s.material.opacity = v; });
    }
  }
  if (tier >= 4) {
    for (let k = 0; k < 2; k++) {
      const g = new THREE.Group(); g.position.y = 2.7; root.add(g);
      const m = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.035, 6, 72), new THREE.MeshBasicMaterial(additive({ color: rarCol, opacity: 0.85 })));
      m.rotation.x = Math.PI / 2 + (k ? 0.45 : -0.45); g.add(m);
      const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: rarCol, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      head.scale.setScalar(0.7); m.add(head);
      fx.push((t) => { g.rotation.y = t * (k ? -0.8 : 0.6); const an = t * 2.2 + k * Math.PI; head.position.set(Math.cos(an) * 2.5, Math.sin(an) * 2.5, 0); });
    }
  }
  if (tier >= 5) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: burstTex(), color: rarCol, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.45 }));
    s.scale.setScalar(10); s.position.set(0, 3, -1.5); root.add(s);
    fx.push((t) => { s.material.rotation = t * 0.15; s.material.opacity = 0.35 + 0.12 * Math.sin(t * 1.5); });
  }

  // Teilchen
  const ptex = spriteTex(L.tex || 'dot');
  const psize = { dot: 0.42, square: 0.26, star: 0.36, heart: 0.36, flake: 0.38, leaf: 0.38, coin: 0.34, note: 0.4, glyph: 0.34, bubble: 0.38 }[L.tex || 'dot'];
  function particles(mode, cfg) {
    const myTex = cfg.tex ? spriteTex(cfg.tex) : ptex, mySize = cfg.size || psize;
    const n = Math.max(6, Math.round((cfg.n || 40) * D));
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3), colr = new Float32Array(n * 3), base = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const c = cfg.mono ? col(0) : col(i); base.set([c.r * bright, c.g * bright, c.b * bright], i * 3); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colr, 3));
    const mat = new THREE.PointsMaterial({ size: mySize, map: myTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    pointMats.push([mat, mySize]);
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; root.add(pts);
    const sp = cfg.speed || 1;
    fx.push((t) => {
      for (let i = 0; i < n; i++) {
        const s0 = rnd(i + 1), s1 = rnd(i * 3.1 + 7), s2 = rnd(i * 5.7 + 13);
        let x, y, z, f = 1;
        if (mode === 'rise') {
          const l = (t * sp * 0.35 + s0) % 1; const r = 0.9 + s1 * 1.5, an = s2 * 6.283 + l * 0.8;
          x = Math.cos(an) * r; z = Math.sin(an) * r; y = l * 6.2; f = Math.sin(l * Math.PI);
        } else if (mode === 'fall') {
          const l = (t * 0.3 + s0) % 1; const r = 0.4 + s1 * 3, an = s2 * 6.283 + t * 0.2;
          x = Math.cos(an) * r; z = Math.sin(an) * r; y = 8 - l * 8; f = Math.min(1, (1 - l) * 4, l * 6);
        } else if (mode === 'swirl') {
          const H = cfg.low ? 2.2 : 5.8; const l = (t * 0.22 + s0) % 1; const an = s2 * 6.283 + t * (1.6 + s1) + l * 6;
          const r = 1.5 + s1 * 0.8 + Math.sin(t + i) * 0.1; x = Math.cos(an) * r; z = Math.sin(an) * r; y = 0.2 + l * H; f = Math.sin(l * Math.PI);
        } else if (mode === 'embers') {
          const l = (t * 0.25 + s0) % 1; const an = s2 * 6.283 + t * 0.3; const r = 0.8 + l * 3.2;
          x = Math.cos(an) * r; z = Math.sin(an) * r; y = 0.08 + Math.sin(l * Math.PI) * (0.2 + 0.7 * s1); f = Math.sin(l * Math.PI);
        } else if (mode === 'comet') {
          const p = cometPath(t - (i / n) * 0.55); x = p[0]; y = p[1]; z = p[2]; f = 1 - i / n;
        } else { // burst
          const grp = i % 4, l = (t / 1.8 + grp * 0.25) % 1, cyc = Math.floor(t / 1.8 + grp * 0.25);
          const cx = (rnd(grp * 11 + cyc) - 0.5) * 3, cy = 6.2 + rnd(grp * 17 + cyc) * 1.4, cz = (rnd(grp * 23 + cyc) - 0.5) * 1.5;
          const th = s1 * 6.283, ph = Math.acos(2 * s2 - 1), sp2 = 1.6 + s0 * 0.8;
          x = cx + Math.sin(ph) * Math.cos(th) * l * sp2; y = cy + Math.cos(ph) * l * sp2 - l * l * 1.2; z = cz + Math.sin(ph) * Math.sin(th) * l * sp2; f = 1 - l;
        }
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        f = Math.max(0, f);
        colr[i * 3] = base[i * 3] * f; colr[i * 3 + 1] = base[i * 3 + 1] * f; colr[i * 3 + 2] = base[i * 3 + 2] * f;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    });
  }
  if (L.rise) particles('rise', L.rise);
  if (L.fall) particles('fall', L.fall);
  if (L.swirl) particles('swirl', L.swirl);
  if (L.burst) particles('burst', { n: 140 });

  const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const sprite = (map, c, o = 1, blending = THREE.AdditiveBlending) => new THREE.Sprite(new THREE.SpriteMaterial({ map, color: c, blending, depthWrite: false, transparent: true, opacity: o }));
  function cometPath(u) { const an = u * 1.7; return [Math.cos(an) * 3.1, 3.2 + Math.sin(an * 1.5) * 1.9, Math.sin(an) * 3.1]; }
  const colorAt = (u) => { const k = u * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(k)); return cols.length < 2 ? cols[0].clone() : cols[i].clone().lerp(cols[i + 1], k - i); };
  for (const kind of sig) {
    if (kind === 'embers') particles('embers', { n: 45, tex: 'dot', size: 0.3 });
    else if (kind === 'comet') {
      particles('comet', { n: 34, tex: 'dot', size: 0.5, mono: true });
      const h = sprite(glowTex(), col(0)); h.scale.setScalar(1.3); root.add(h);
      const core = sprite(glowTex(), new THREE.Color('#ffffff'), 0.9); core.scale.setScalar(0.45); root.add(core);
      fx.push((t) => { const p = cometPath(t); h.position.set(...p); core.position.set(...p); });
    } else if (kind === 'bodyglow') {
      const gm = new THREE.MeshBasicMaterial(additive({ color: col(0), opacity: 0.2, side: THREE.FrontSide }));
      for (const p of ch.parts) { const m = new THREE.Mesh(BOX, gm); m.scale.setScalar(1.03); p.add(m); }
      fx.push((t) => { gm.opacity = (0.12 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2.4))) * bright; });
    } else if (kind === 'smoke') {
      const sc = col(0).clone().lerp(new THREE.Color('#2a2530'), 0.55);
      for (let k = 0; k < 10; k++) {
        const s = sprite(glowTex(), sc, 0.4, THREE.NormalBlending); root.add(s);
        fx.push((t) => { const l = (t * 0.16 + k / 10) % 1; const an = k * 2.4 + t * 0.2; const r = 1.1 + l * 1.6;
          s.position.set(Math.cos(an) * r, 0.4 + l * 6, Math.sin(an) * r); s.scale.setScalar(1.3 + l * 2.4); s.material.opacity = Math.sin(l * Math.PI) * 0.5; });
      }
    } else if (kind === 'ripple') {
      for (let k = 0; k < 3; k++) {
        const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 64), new THREE.MeshBasicMaterial(additive({ color: col(k) })));
        m.rotation.x = -Math.PI / 2; m.position.y = 0.05; root.add(m);
        fx.push((t) => { const l = (t * 0.38 + k / 3) % 1; m.scale.setScalar(0.6 + l * 3.7); m.material.opacity = (1 - l) * 0.75 * bright; });
      }
    } else if (kind === 'sparkle') {
      for (let k = 0; k < 11; k++) {
        const s = sprite(spriteTex('star'), col(k)); const an = rnd(k + 40) * 6.283, r = 0.7 + rnd(k + 50) * 1.1;
        s.position.set(Math.cos(an) * r, 0.5 + rnd(k + 60) * 5.2, Math.sin(an) * r); root.add(s);
        fx.push((t) => { const v = Math.max(0, Math.sin(t * 2.6 + k * 1.9)); s.scale.setScalar(0.08 + v * 0.5); s.material.opacity = v; });
      }
    } else if (kind === 'motes') {
      for (let k = 0; k < 8; k++) {
        const s = sprite(glowTex(), col(k), 0.6); s.scale.setScalar(0.6 + rnd(k + 70) * 0.5); root.add(s);
        fx.push((t) => { const l = (t * 0.09 + k / 8) % 1; const an = k * 0.8 + t * 0.25;
          s.position.set(Math.cos(an) * (2.2 + Math.sin(t + k) * 0.5), 0.6 + l * 6.4, Math.sin(an) * (2.2 + Math.sin(t + k) * 0.5)); s.material.opacity = Math.sin(l * Math.PI) * 0.65 * bright; });
      }
    } else if (kind === 'scatter') {
      const g = new THREE.PlaneGeometry(0.5, 0.5);
      for (let k = 0; k < 14; k++) {
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial(additive({ map: spriteTex(L.tex === 'dot' ? 'star' : L.tex || 'star'), color: col(k), opacity: 0.6 })));
        const an = rnd(k + 80) * 6.283, r = 1.5 + rnd(k + 90) * 2.6;
        m.rotation.x = -Math.PI / 2; m.rotation.z = rnd(k + 95) * 6.283; m.position.set(Math.cos(an) * r, 0.03, Math.sin(an) * r); root.add(m);
        fx.push((t) => { m.material.opacity = (0.35 + 0.55 * Math.max(0, Math.sin(t * 2.2 + k * 2.1))) * bright; });
      }
    } else if (kind === 'shards') {
      const g = new THREE.OctahedronGeometry(0.13);
      for (let k = 0; k < 9; k++) {
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial(additive({ color: col(k), opacity: 0.9 }))); root.add(m);
        fx.push((t) => { const l = (t * 0.22 + k / 9) % 1; const an = k * 0.7 + t * 0.6; const r = 1.8 + 0.5 * Math.sin(k);
          m.position.set(Math.cos(an) * r, 0.2 + l * 6, Math.sin(an) * r); m.rotation.set(t * 2 + k, t * 3, 0); const sc = Math.sin(l * Math.PI); m.scale.set(sc, sc * 2.2, sc); });
      }
    } else if (kind === 'eyes') {
      for (const sx of [-0.195, 0.195]) {
        const s = sprite(glowTex(), col(0)); s.position.set(sx, 4.73, 0.66); s.scale.setScalar(0.5); ch.group.add(s);
        const c2 = sprite(glowTex(), new THREE.Color('#ffffff'), 0.9); c2.position.set(sx, 4.73, 0.67); c2.scale.setScalar(0.16); ch.group.add(c2);
        fx.push((t) => { s.material.opacity = 0.65 + 0.35 * Math.sin(t * 5); s.scale.setScalar(0.42 + 0.12 * Math.sin(t * 5)); });
      }
    } else if (kind === 'aurora') {
      const seg = 40;
      for (let rb = 0; rb < 2; rb++) {
        const geo = new THREE.PlaneGeometry(1, 1, seg, 1); const P = geo.attributes.position;
        const cc = new Float32Array(P.count * 3);
        for (let i = 0; i < P.count; i++) { const u = (i % (seg + 1)) / seg; const c = colorAt((u + rb * 0.3) % 1); cc.set([c.r, c.g, c.b], i * 3); }
        geo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(additive({ map: vfadeTex(), vertexColors: true, opacity: 0.6 * bright })));
        m.frustumCulled = false; root.add(m);
        fx.push((t) => {
          for (let i = 0; i < P.count; i++) {
            const u = (i % (seg + 1)) / seg, top = i <= seg; const an = -1.4 + u * 2.8 + rb * 0.25 + Math.sin(t * 0.3) * 0.2; const R = 3.1 + rb * 0.45;
            const y = 5.7 + rb * 0.45 + Math.sin(u * 7 + t * 1.6 + rb) * 0.35 + (top ? 1.7 : 0);
            P.setXYZ(i, Math.sin(an) * R, y, -Math.cos(an) * R);
          }
          P.needsUpdate = true;
        });
      }
    }
  }
  const lit = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.3, ...o });

  // Kreisende Dinge
  if (L.orbit) {
    const { kind, n } = L.orbit;
    const ring = new THREE.Group(); root.add(ring);
    for (let i = 0; i < n; i++) {
      const c = col(i); let m;
      switch (kind) {
        case 'crystal': m = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), lit(c, { transparent: true, opacity: 0.85 })); m.scale.y = 1.7; break;
        case 'rock': m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42), new THREE.MeshLambertMaterial({ color: c, flatShading: true })); break;
        case 'orb': m = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), basic(c)); { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g.scale.setScalar(1.3); m.add(g); } break;
        case 'coin': m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24), lit('#ffcf4a', { metalness: 0.8, roughness: 0.25 })); m.rotation.x = Math.PI / 2; break;
        case 'gem': m = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), lit(c, { flatShading: true })); break;
        case 'diamond': m = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), lit(c, { flatShading: true, transparent: true, opacity: 0.9 })); m.scale.y = 1.3; break;
        case 'moon': m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), lit('#d8dde8', { emissiveIntensity: 0.25, metalness: 0 })); break;
        case 'planet': m = new THREE.Mesh(new THREE.SphereGeometry(0.28 + 0.06 * (i % 2), 18, 14), lit(c, { metalness: 0 })); if (i % 2 === 0) { const rr = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.55, 32), basic(c, { side: THREE.DoubleSide, transparent: true, opacity: 0.7 })); rr.rotation.x = 1.2; m.add(rr); } break;
        case 'star': m = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('star'), color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); m.scale.setScalar(0.6); break;
        case 'book': m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.16), new THREE.MeshLambertMaterial({ color: c }))); { const pg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.64, 0.17), new THREE.MeshLambertMaterial({ color: '#f4ecd8' })); pg.position.x = 0.04; m.add(pg); } break;
        case 'cube': m = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), basic(c)); break;
        case 'cat': {
          m = new THREE.Group(); const cm = new THREE.MeshLambertMaterial({ color: c });
          const body = new THREE.Mesh(BOX, cm); body.scale.set(0.4, 0.32, 0.7); body.position.y = 0.3; m.add(body);
          const head = new THREE.Mesh(BOX, cm); head.scale.set(0.36, 0.34, 0.34); head.position.set(0, 0.55, 0.4); m.add(head);
          for (const sx of [-0.12, 0.12]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), cm); e.position.set(sx, 0.78, 0.4); m.add(e); }
          const tail = new THREE.Mesh(BOX, cm); tail.scale.set(0.08, 0.4, 0.08); tail.position.set(0, 0.55, -0.4); tail.rotation.x = -0.5; m.add(tail);
          break;
        }
        case 'disco': m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 1), new THREE.MeshStandardMaterial({ color: '#e8e8f0', metalness: 0.9, roughness: 0.15, flatShading: true, emissive: '#555', emissiveIntensity: 0.4 })); break;
        case 'butterfly': case 'bat': {
          m = new THREE.Group();
          const isBat = kind === 'bat';
          const wc = isBat ? cols[0] : c;
          const body = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: isBat ? '#2a2030' : '#3a2a1a' })); body.scale.set(0.08, 0.08, isBat ? 0.26 : 0.32); m.add(body);
          let wg;
          if (isBat) { const sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.lineTo(0.42, 0.16); sh.lineTo(0.32, 0.02); sh.lineTo(0.24, -0.1); sh.lineTo(0.12, -0.02); sh.lineTo(0, -0.12); wg = new THREE.ShapeGeometry(sh); }
          else { wg = new THREE.CircleGeometry(0.2, 12); wg.translate(0.2, 0.04, 0); }
          wg.rotateX(-Math.PI / 2);
          const wm = new THREE.MeshBasicMaterial({ color: wc, side: THREE.DoubleSide, transparent: true, opacity: isBat ? 1 : 0.9 });
          const wr = new THREE.Mesh(wg, wm), wl = new THREE.Mesh(wg, wm); wl.scale.x = -1; m.add(wr, wl);
          if (isBat) for (const sx of [-0.03, 0.03]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), basic(cols[1] || '#ff4a6a')); e.position.set(sx, 0.03, 0.13); m.add(e); }
          m.userData.anim = (t) => { const f = (isBat ? 0.9 : 1.1) * Math.sin(t * (isBat ? 16 : 11) + i * 2); wr.rotation.z = f; wl.rotation.z = -f; };
          break;
        }
        case 'fish': {
          m = new THREE.Group(); const fm = new THREE.MeshLambertMaterial({ color: c });
          const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), fm); body.scale.set(0.55, 0.85, 1.4); m.add(body);
          const tail = new THREE.Group(); tail.position.z = -0.26; m.add(tail);
          const tm = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.25, 4), fm); tm.rotation.x = Math.PI / 2; tm.position.z = -0.1; tm.scale.x = 0.3; tail.add(tm);
          for (const sx of [-0.09, 0.09]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), basic('#111')); e.position.set(sx, 0.05, 0.18); m.add(e); }
          m.userData.anim = (t) => { tail.rotation.y = Math.sin(t * 9 + i) * 0.6; };
          break;
        }
        case 'ghost': {
          m = new THREE.Group(); const gm = new THREE.MeshLambertMaterial({ color: '#f4f8ff', emissive: c, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), gm); m.add(head);
          const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.45, 18, 1, true), gm); skirt.position.y = -0.22; m.add(skirt);
          for (const sx of [-0.11, 0.11]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), basic('#151020')); e.position.set(sx, 0.04, 0.3); e.scale.y = 1.4; m.add(e); }
          const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basic('#151020')); mouth.position.set(0, -0.11, 0.31); m.add(mouth);
          m.userData.anim = (t) => { skirt.scale.x = 1 + Math.sin(t * 6 + i) * 0.06; };
          break;
        }
        case 'drone': {
          m = new THREE.Group();
          const hull = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: '#d8dde6', metalness: 0.5, roughness: 0.35 })); hull.scale.set(0.5, 0.12, 0.5); m.add(hull);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(cols[0])); eye.position.set(0, -0.04, 0.26); m.add(eye);
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), basic(cols[1] || '#ff4058')); led.position.set(0, 0.08, -0.2); m.add(led);
          const rotors = [];
          for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) {
            const r = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 14), new THREE.MeshBasicMaterial({ color: '#9aa8b8', transparent: true, opacity: 0.55 }));
            r.position.set(x, 0.09, z); m.add(r); rotors.push(r);
            const arm = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: '#555c66' })); arm.scale.set(0.05, 0.05, 0.05); arm.position.set(x, 0.06, z); m.add(arm);
          }
          m.userData.anim = (t) => { led.visible = Math.sin(t * 8) > 0; rotors.forEach((r, k) => { r.scale.x = 0.8 + 0.2 * Math.sin(t * 40 + k); }); };
          break;
        }
        case 'gear': {
          m = new THREE.Group(); const inner = new THREE.Group(); inner.rotation.x = Math.PI / 2; m.add(inner);
          const gmat = lit(c, { metalness: 0.75, roughness: 0.3, emissiveIntensity: 0.15 });
          inner.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 18), gmat));
          for (let k = 0; k < 8; k++) { const tooth = new THREE.Mesh(BOX, gmat); tooth.scale.set(0.12, 0.1, 0.12); const an = (k / 8) * 6.283; tooth.position.set(Math.cos(an) * 0.34, 0, Math.sin(an) * 0.34); tooth.rotation.y = -an; inner.add(tooth); }
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), basic('#2a2a30')); inner.add(hub);
          m.userData.anim = (t) => { inner.rotation.y = t * (i % 2 ? -2 : 2); };
          break;
        }
        case 'bar': m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.3), lit('#ffcf4a', { metalness: 0.85, roughness: 0.2, emissiveIntensity: 0.3 })); break;
        case 'duck': {
          m = new THREE.Group(); const ym = new THREE.MeshLambertMaterial({ color: '#ffe23d' });
          const body = new THREE.Mesh(BOX, ym); body.scale.set(0.42, 0.3, 0.56); body.position.y = 0.15; m.add(body);
          const head = new THREE.Mesh(BOX, ym); head.scale.set(0.28, 0.28, 0.28); head.position.set(0, 0.42, 0.18); m.add(head);
          const beak = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: '#ff9b3d' })); beak.scale.set(0.16, 0.07, 0.14); beak.position.set(0, 0.38, 0.38); m.add(beak);
          for (const sx of [-0.08, 0.08]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), basic('#111')); e.position.set(sx, 0.47, 0.33); m.add(e); }
          m.userData.anim = (t) => { m.rotation.z = Math.sin(t * 7 + i) * 0.12; };
          break;
        }
        case 'hole': {
          m = new THREE.Group();
          m.add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18), basic('#000')));
          const disk = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.6, 48), new THREE.MeshBasicMaterial(additive({ map: glowTex(), color: cols[0] })));
          disk.rotation.x = 1.25; m.add(disk);
          const halo2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: cols[1], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 })); halo2.scale.setScalar(3.4); m.add(halo2);
          fx.push((t) => { disk.rotation.z = t * 1.5; });
          break;
        }
      }
      if (kind !== 'hole' && kind !== 'disco') m.scale.multiplyScalar(BG);
      ring.add(m);
      const single = n === 1;
      const CREATURE = ['butterfly', 'bat', 'fish', 'ghost', 'drone'].includes(kind);
      fx.push((t) => {
        if (m.userData.anim) m.userData.anim(t);
        if (kind === 'cat' || kind === 'duck') { const an = t * 0.6 + (i / n) * 6.283; m.position.set(Math.cos(an) * 2.7, 0, Math.sin(an) * 2.7); m.rotation.y = -an; return; }
        if (single && (kind === 'hole' || kind === 'disco')) { m.position.set(0, kind === 'hole' ? 7.4 : 6.9, 0); m.rotation.y = t * 0.8; return; }
        const r = single ? 2.5 : 2.55, an = t * (single ? 0.7 : 1.1) + (i / n) * 6.283;
        m.position.set(Math.cos(an) * r, (single ? 4.8 : 3.1) + Math.sin(t * 1.6 + i) * 0.55, Math.sin(an) * r);
        if (CREATURE) { m.rotation.y = -an; if (kind === 'butterfly' || kind === 'bat') m.position.y += Math.sin(t * 5 + i) * 0.15; }
        else if (kind !== 'star') { m.rotation.y = t * 1.8 + i; if (kind !== 'coin' && kind !== 'gear' && kind !== 'bar') m.rotation.x = Math.sin(t + i) * 0.3; }
      });
    }
    if (L.orbit.kind === 'disco') {
      for (let k = 0; k < 6; k++) {
        const sp = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), new THREE.MeshBasicMaterial(additive({ color: col(k), opacity: 0.8 })));
        sp.rotation.x = -Math.PI / 2; sp.position.y = 0.05; root.add(sp);
        fx.push((t) => { const an = t * 0.9 + k; const r = 1.4 + 1.6 * rnd(k); sp.position.x = Math.cos(an) * r; sp.position.z = Math.sin(an) * r; });
      }
    }
  }

  // Bodenkreis
  if (L.ring) {
    const g = new THREE.Group(); g.position.y = 0.06; root.add(g);
    const flat = (geo, c, o) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(additive({ color: c, opacity: o }))); m.rotation.x = -Math.PI / 2; g.add(m); return m; };
    if (L.ring === 'rune') {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), new THREE.MeshBasicMaterial(additive({ map: runeTex(), color: col(0), opacity: 0.95 }))); m.rotation.x = -Math.PI / 2; g.add(m);
      fx.push((t) => { m.rotation.z = t * 0.35; });
    } else if (L.ring === 'hex') {
      const a1 = flat(new THREE.RingGeometry(2.05, 2.25, 6), col(0), 0.9), a2 = flat(new THREE.RingGeometry(1.35, 1.48, 6), col(1), 0.8);
      fx.push((t) => { a1.rotation.z = t * 0.3; a2.rotation.z = -t * 0.5; });
    } else {
      flat(new THREE.RingGeometry(1.9, 2.12, 56), col(0), 0.9); flat(new THREE.RingGeometry(2.45, 2.52, 56), col(1), 0.6);
      if (L.ring === 'flame') {
        for (let k = 0; k < 16; k++) {
          const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.8, 6), new THREE.MeshBasicMaterial(additive({ color: col(k), opacity: 0.85 })));
          const an = (k / 16) * 6.283; f.position.set(Math.cos(an) * 2, 0.4, Math.sin(an) * 2); g.add(f);
          fx.push((t) => { const s = 0.7 + 0.5 * Math.abs(Math.sin(t * 6 + k * 1.3)); f.scale.set(1, s, 1); f.position.y = 0.4 * s; });
        }
      }
    }
  }
  if (L.halo) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 8, 40), basic(col(0))); m.rotation.x = Math.PI / 2; root.add(m);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: col(0), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.7 })); gl.scale.setScalar(2.2); root.add(gl);
    m.userData.noScale = gl.userData.noScale = true;
    fx.push((t) => { const y = 5.75 + Math.sin(t * 2) * 0.06 + (L.crown ? 0.55 : 0); m.position.y = y; gl.position.y = y; });
  }
  if (L.crown) {
    const g = new THREE.Group(); g.userData.noScale = true; root.add(g);
    const gold = lit(cols[0], { metalness: 0.8, roughness: 0.25 });
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.28, 20, 1, true), gold));
    for (let k = 0; k < 6; k++) {
      const an = (k / 6) * 6.283; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 6), gold); sp.position.set(Math.cos(an) * 0.52, 0.28, Math.sin(an) * 0.52); g.add(sp);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), basic(col(1))); gem.position.set(Math.cos(an) * 0.56, 0, Math.sin(an) * 0.56); g.add(gem);
    }
    fx.push((t) => { g.position.y = 5.65 + Math.sin(t * 2) * 0.05; g.rotation.y = t * 0.5; });
  }
  if (L.wings) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(1.2, 1.6, 2.6, 2.4, 3.1, 2.1); sh.bezierCurveTo(2.6, 1.2, 2.2, 0.2, 2.6, -0.9); sh.bezierCurveTo(1.6, -0.6, 0.8, -1.2, 0.2, -1.5); sh.lineTo(0, 0);
    const geo = new THREE.ShapeGeometry(sh);
    for (const side of [-1, 1]) {
      const p = new THREE.Group(); p.userData.noScale = true; p.position.set(0.2 * side, 3.5, -0.55); root.add(p);
      const w = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(additive({ color: col(0), opacity: 0.6 * bright }))); w.scale.x = side; p.add(w);
      const w2 = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(additive({ color: col(1), opacity: 0.45 }))); w2.scale.set(side * 0.65, 0.65, 1); w2.position.z = 0.02; p.add(w2);
      fx.push((t) => { p.rotation.y = side * (0.35 + 0.3 * Math.sin(t * 3)); });
    }
  }
  if (L.pillar) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 12, 32, 1, true), new THREE.MeshBasicMaterial(additive({ map: vfadeTex(), color: col(0), opacity: 0.32 * bright })));
    m.position.y = 6; root.add(m);
    fx.push((t) => { m.material.opacity = (0.26 + 0.08 * Math.sin(t * 2.5)) * bright; });
  }
  if (L.shell) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(2.9, 28, 18), new THREE.MeshBasicMaterial(additive({ color: col(0), opacity: 0.09 }))); s.position.y = 2.7; root.add(s);
    const w = new THREE.Mesh(new THREE.IcosahedronGeometry(3, 1), new THREE.MeshBasicMaterial(additive({ color: col(1), wireframe: true, opacity: 0.25 }))); w.position.y = 2.7; root.add(w);
    fx.push((t) => { w.rotation.y = t * 0.3; s.scale.setScalar(1 + Math.sin(t * 2) * 0.03); });
  }
  if (L.beams) {
    const g = new THREE.Group(); root.add(g);
    const nb = 6;
    for (let k = 0; k < nb; k++) {
      const geo = new THREE.PlaneGeometry(0.55, 9); geo.translate(0, 4.5, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(additive({ map: vfadeTex(), color: col(k), opacity: 0.45 })));
      const an = (k / nb) * 6.283; m.position.set(Math.cos(an) * 1.9, 0, Math.sin(an) * 1.9); m.rotation.y = -an + Math.PI / 2; m.rotation.z = 0.12; g.add(m);
      fx.push((t) => { m.material.opacity = (0.3 + 0.2 * Math.sin(t * 2 + k)) * bright; });
    }
    fx.push((t) => { g.rotation.y = t * 0.4; });
  }
  if (L.bolts) {
    const seg = 7, nb = 5;
    const geo = new THREE.BufferGeometry(); const pos = new Float32Array(nb * seg * 2 * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: col(0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    lines.frustumCulled = false; root.add(lines);
    const flash = new THREE.PointLight(col(0), 0, 7); flash.position.set(0, 3.2, 1); root.add(flash);
    let last = -1;
    fx.push((t) => {
      const tick = Math.floor(t * 12); if (tick === last) return; last = tick;
      let o = 0;
      for (let b = 0; b < nb; b++) {
        const a0 = rnd(tick * 7 + b) * 6.283, a1 = a0 + 1 + rnd(tick * 3 + b);
        let x = Math.cos(a0) * 1.3, y = 1.5 + rnd(tick + b * 9) * 3.5, z = Math.sin(a0) * 1.3;
        const tx = Math.cos(a1) * 2.2, ty = 1 + rnd(tick * 5 + b) * 5, tz = Math.sin(a1) * 2.2;
        for (let s = 1; s <= seg; s++) {
          const f = s / seg; const nx = x + (tx - x) / (seg - s + 1) + (rnd(tick + s + b * 31) - 0.5) * 0.5, ny = y + (ty - y) / (seg - s + 1) + (rnd(tick * 2 + s + b) - 0.5) * 0.5, nz = z + (tz - z) / (seg - s + 1) + (rnd(tick * 4 + s * b) - 0.5) * 0.5;
          pos.set([x, y, z, nx, ny, nz], o); o += 6; x = nx; y = ny; z = nz; void f;
        }
      }
      geo.attributes.position.needsUpdate = true;
      const on = rnd(tick * 13) > 0.35; lines.visible = on; flash.intensity = on ? 1.2 : 0;
    });
  }
  if (L.glitch) {
    const ghosts = [['#ff2040', 0.18], ['#20f0ff', -0.18]].map(([c, dx]) => {
      const gm = new THREE.MeshBasicMaterial(additive({ color: c, opacity: 0.55, side: THREE.FrontSide }));
      const g = new THREE.Group(); g.userData.noScale = true; root.add(g);
      for (const p of ch.parts) { const m = new THREE.Mesh(BOX, gm); m.scale.copy(p.scale); p.updateWorldMatrix(true, false); m.position.setFromMatrixPosition(p.matrixWorld); g.add(m); }
      return [g, dx];
    });
    fx.push((t) => {
      const k = Math.floor(t * 10); const on = rnd(k * 1.37) > 0.62;
      ch.group.position.x = on ? (rnd(k * 2.1) - 0.5) * 0.35 : 0;
      for (const [g, dx] of ghosts) { g.visible = on; g.position.x = dx * (0.6 + rnd(k)); g.position.y = (rnd(k * 3) - 0.5) * 0.15; }
    });
  }

  const fxg = new THREE.Group(); fxg.scale.setScalar(G);
  for (const c of [...root.children]) if (c !== plate && c !== ch.group && !c.userData.noScale && !c.isLight) fxg.add(c);
  root.add(fxg);
  let last = null, lt = rnd(a.suggested % 997) * 20;
  return {
    scene, root, pointMats,
    update(t) { const dt = last == null ? 0 : Math.max(0, Math.min(0.1, t - last)); last = t; lt += dt * SPD; for (const f of fx) f(lt); },
    pointScale(f) { for (const [m, s] of pointMats) m.size = s * f * G; },
    dispose() { scene.traverse((o) => { if (o.geometry && o.geometry !== BOX) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { if (m && !Object.values(MAT).includes(m) && !HEAD_MATS.includes(m)) m.dispose(); }); }); },
  };
}

// ───────── Galerie-Renderer ─────────
let cards = [];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('stage');
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas: stage, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
} catch (e) { renderer = null; }
const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
function placeCam(c, yaw, dist) {
  c.position.set(Math.sin(yaw) * dist, 4.6, Math.cos(yaw) * dist);
  c.lookAt(0, 3.4, 0);
}
function sizeStage() { if (renderer) renderer.setSize(document.documentElement.clientWidth, innerHeight, false); }
addEventListener('resize', sizeStage);

const built = new Map();
function renderGridFrame(t) {
  if (!renderer) return;
  const W = document.documentElement.clientWidth, H = innerHeight;
  const sz = renderer.getSize(new THREE.Vector2());
  if (sz.x !== W || sz.y !== H) renderer.setSize(W, H, false);
  renderer.setScissorTest(false); renderer.clear();
  renderer.setScissorTest(true);
  let builds = 0;
  for (const c of cards) {
    if (c.el.hidden) continue;
    const r = c.view.getBoundingClientRect();
    if (r.width < 2 || r.bottom < 0 || r.top > H) continue;
    let s = built.get(c.a.id);
    if (!s) { if (builds++ > 2) continue; s = buildScene(c.a); built.set(c.a.id, s); }
    const y = H - r.bottom;
    renderer.setViewport(r.left, y, r.width, r.height);
    const top = Math.max(r.top, 0), bot = Math.min(r.bottom, H);
    renderer.setScissor(r.left, H - bot, r.width, bot - top);
    cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
    placeCam(cam, 0, 13.5);
    s.root.rotation.y = t * 0.45;
    s.update(t);
    s.pointScale(r.height / H);
    renderer.render(s.scene, cam);
  }
}

// ───────── Detail ─────────
const dCanvas = $('d-canvas');
let dRenderer = null, dScene = null, dAura = null, levels = null;
const dCam = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
let yaw = 0.35, dist = 14, dragging = null;
dCanvas.addEventListener('pointerdown', (e) => { dragging = e.clientX; dCanvas.setPointerCapture(e.pointerId); dCanvas.style.cursor = 'grabbing'; });
dCanvas.addEventListener('pointermove', (e) => { if (dragging == null) return; yaw -= (e.clientX - dragging) * 0.01; dragging = e.clientX; });
const endDrag = () => { dragging = null; dCanvas.style.cursor = ''; };
dCanvas.addEventListener('pointerup', endDrag); dCanvas.addEventListener('pointercancel', endDrag);
dCanvas.addEventListener('wheel', (e) => { e.preventDefault(); dist = Math.min(22, Math.max(8, dist + e.deltaY * 0.01)); }, { passive: false });

function openDetail(a) {
  dAura = a; levels = { staerke: 0, glanz: 0, perk: 0 }; draftTune = tuneOf(a.id);
  const r = RAR[a.rarity];
  $('detail').style.setProperty('--r', r.color);
  document.querySelector('.panel').style.setProperty('--r', r.color);
  $('d-rar').textContent = r.name;
  $('d-name').textContent = a.name;
  $('d-text').textContent = a.text + ' · ' + THEMES.find((t) => t.id === a.theme).name;
  $('detail').hidden = false;
  stage.style.visibility = 'hidden';
  document.body.style.overflow = 'hidden';
  if (!dRenderer) {
    try { dRenderer = new THREE.WebGLRenderer({ canvas: dCanvas, antialias: true, alpha: true }); dRenderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); dRenderer.setClearColor(0, 0); } catch (e) { dRenderer = null; }
  }
  yaw = 0.35; dist = 14;
  rebuildDetailScene();
  fillPrice(); renderInfo(); renderAsk(); setSaveState('');
  $('d-news').innerHTML = sigOf(a).map((k) => `<li>${SIG_NAMES[k]}</li>`).join('') + rarityExtras(a).map((k) => `<li>${LOOK_FX[k][0]} (Seltenheit)</li>`).join('');
  document.querySelector('.panel').scrollTop = 0;
  $('d-next').focus({ preventScroll: true });
}
function renderAsk() {
  const e = store[dAura.id] || {};
  $('d-verdict').innerHTML = VERDICTS.map((v) => `<button type="button" class="opt" data-verdict="${v.id}" style="--c:${v.c}" aria-pressed="${e.urteil === v.id}">${v.name}</button>`).join('');
  $('d-wishes').innerHTML = WISHES.map((w, i) => `<button type="button" class="opt" data-wish="${i}" aria-pressed="${(e.wuensche || []).includes(w)}">${w}</button>`).join('');
  $('d-note').value = e.notiz || '';
  renderTune();
  const list = navList(); const i = list.indexOf(dAura);
  $('d-prev').disabled = i <= 0;
  $('d-next').textContent = i >= list.length - 1 ? 'Speichern & schließen' : 'Speichern & nächste →';
}
function renderTune() {
  const T = draftTune;
  const cur = PRESETS.find((p) => Object.entries(p.v).every(([k, v]) => T[k] === v));
  $('d-preset').innerHTML = PRESETS.map((p) => `<button type="button" class="opt" data-preset="${p.id}" aria-pressed="${cur === p}">${p.name}</button>`).join('');
  $('d-tune').innerHTML = TUNE.map((d) => `<div class="tune-row"><label for="t-${d.id}">${d.name}</label><input type="range" id="t-${d.id}" data-tune="${d.id}" min="${d.min}" max="${d.max}" step="${d.step}" value="${T[d.id]}"><output for="t-${d.id}" class="${T[d.id] !== d.def ? 'changed' : ''}">${d.id === 'farbton' && T[d.id] > 0 ? '+' : ''}${T[d.id]}${d.unit}</output></div>`).join('');
  const base = baseLook(dAura); const baseSig = sigOf(dAura);
  const { L, sig } = effectiveOf(dAura, T);
  const keys = Object.keys(LOOK_FX).filter((k) => k !== 'orbit' || base.orbit);
  $('d-fx').innerHTML = keys.map((k) => `<button type="button" class="opt" data-fx="${k}" aria-pressed="${!!L[k]}">${LOOK_FX[k][0]}</button>`).join('')
    + Object.keys(SIG_NAMES).map((k) => `<button type="button" class="opt" data-fx="${k}" aria-pressed="${sig.includes(k)}">${SIG_NAMES[k]}</button>`).join('');
  void baseSig;
}
let tuneRaf = 0;
function previewTune() { if (tuneRaf) return; tuneRaf = requestAnimationFrame(() => { tuneRaf = 0; rebuildDetailScene(); }); }
function commitTune() {
  setEntry(dAura.id, { feinschliff: cleanTune(draftTune) });
  const s = built.get(dAura.id); if (s) { s.dispose(); built.delete(dAura.id); }
  updateCard(dAura);
}
$('d-tune').addEventListener('input', (e) => {
  const el = e.target.closest('[data-tune]'); if (!el) return;
  const d = TUNE.find((x) => x.id === el.dataset.tune);
  draftTune = { ...draftTune, [d.id]: +el.value };
  const out = el.parentElement.querySelector('output');
  out.textContent = `${d.id === 'farbton' && +el.value > 0 ? '+' : ''}${el.value}${d.unit}`; out.classList.toggle('changed', +el.value !== d.def);
  previewTune();
});
$('d-tune').addEventListener('change', (e) => { if (e.target.closest('[data-tune]')) { commitTune(); renderTune(); } });
$('d-preset').addEventListener('click', (e) => {
  const b = e.target.closest('[data-preset]'); if (!b) return;
  draftTune = { ...draftTune, ...PRESETS.find((p) => p.id === b.dataset.preset).v };
  rebuildDetailScene(); commitTune(); renderTune();
});
$('d-fx').addEventListener('click', (e) => {
  const b = e.target.closest('[data-fx]'); if (!b) return;
  const k = b.dataset.fx;
  const inBase = k in LOOK_FX ? !!baseLook(dAura)[k] : sigOf(dAura).includes(k);
  const T = { ...draftTune, plus: [...draftTune.plus], minus: [...draftTune.minus] };
  if (inBase) T.minus = T.minus.includes(k) ? T.minus.filter((x) => x !== k) : [...T.minus, k];
  else T.plus = T.plus.includes(k) ? T.plus.filter((x) => x !== k) : [...T.plus, k];
  draftTune = T; rebuildDetailScene(); commitTune(); renderTune();
});
$('d-tune-reset').addEventListener('click', () => { draftTune = tuneOf('__none__'); rebuildDetailScene(); commitTune(); renderTune(); });
function navList() { const l = visibleList(); return l.includes(dAura) ? l : AURAS; }
$('d-verdict').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-verdict]'); if (!b) return;
  const cur = store[dAura.id]?.urteil;
  setEntry(dAura.id, { urteil: cur === b.dataset.verdict ? null : b.dataset.verdict });
  renderAsk(); updateCard(dAura); updateProgress();
});
$('d-wishes').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-wish]'); if (!b) return;
  const w = WISHES[+b.dataset.wish]; const cur = store[dAura.id]?.wuensche || [];
  setEntry(dAura.id, { wuensche: cur.includes(w) ? cur.filter((x) => x !== w) : [...cur, w] });
  b.setAttribute('aria-pressed', String(!cur.includes(w)));
});
function saveNote() { const v = $('d-note').value.trim(); if (v !== (store[dAura.id]?.notiz || '')) setEntry(dAura.id, { notiz: v }); }
$('d-note').addEventListener('change', saveNote);
$('d-prev').addEventListener('click', () => { saveNote(); const l = navList(); const i = l.indexOf(dAura); if (i > 0) openDetail(l[i - 1]); });
$('d-next').addEventListener('click', () => {
  saveNote(); commitPriceIfChanged();
  const l = navList(); const i = l.indexOf(dAura);
  if (i < l.length - 1) openDetail(l[i + 1]); else closeDetail();
});
function commitPriceIfChanged() { const v = parsePrice($('d-price').value); if (v != null && v !== priceOf(dAura)) commitPrice(); }
let draftTune = null;
function rebuildDetailScene() { if (dScene) dScene.dispose(); dScene = dRenderer ? buildScene(dAura, levels.glanz, draftTune) : null; }
function closeDetail() {
  if (!$('detail').hidden && dAura) saveNote();
  $('detail').hidden = true; stage.style.visibility = ''; document.body.style.overflow = '';
  if (dScene) { dScene.dispose(); dScene = null; }
  const c = $('grid').querySelector(`[data-id="${dAura.id}"]`); if (c) c.focus({ preventScroll: true });
}
$('detail').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDetail(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('detail').hidden) closeDetail(); });

function fillPrice() {
  $('d-price').value = priceOf(dAura).toLocaleString('de-DE');
  const isOwn = hasOwnPrice(dAura.id);
  $('d-price-note').textContent = isOwn ? `Vorschlag war ${fmt(dAura.suggested)} · ` : `≈ ${fmt(priceOf(dAura))} · Vorschlag nach Seltenheit`;
  if (isOwn) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Vorschlag nehmen'; b.style.padding = '2px 8px';
    b.addEventListener('click', () => { setEntry(dAura.id, { price: null }); fillPrice(); renderInfo(); updateCard(dAura); });
    $('d-price-note').append(b);
  }
}
function commitPrice() {
  const v = parsePrice($('d-price').value);
  if (v == null) { fillPrice(); return; }
  if (v !== priceOf(dAura)) setEntry(dAura.id, { price: v === dAura.suggested ? null : v });
  fillPrice(); renderInfo(); updateCard(dAura);
}
$('d-price').addEventListener('change', commitPrice);
$('d-price').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commitPrice(); $('d-price').blur(); } });
$('d-price').addEventListener('input', () => {
  const v = parsePrice($('d-price').value);
  if (v != null) renderInfo(v);
});

function renderInfo(previewPrice) {
  const a = dAura;
  const P = previewPrice ?? priceOf(a);
  const m = 1 + 0.2 * levels.staerke;
  $('d-boosts').innerHTML = a.boosts.map((b, i) => `<li><span>${i === 0 ? 'Haupt-Boost' : 'Zusatz-Boost'}</span>${BOOSTS[b.type]} <b>${boostText(b, m)}</b></li>`).join('')
    + (levels.perk ? `<li><span>${PERK[a.theme].name}</span><b>${PERK[a.theme].text(levels.perk)}</b></li>` : '');
  let total = P;
  $('d-tracks').innerHTML = TRACKS.map((tr) => {
    const name = tr.name || PERK[a.theme].name;
    const desc = tr.desc || `Eigene Fähigkeit dieser Themenwelt. Stufe 5: ${PERK[a.theme].text(5)}.`;
    const l = levels[tr.id];
    for (let k = 1; k <= l; k++) total += costOf(P, tr, k);
    const now = l ? (tr.now ? tr.now(l) : PERK[a.theme].text(l)) : 'noch nicht verbessert';
    const pips = [1, 2, 3, 4, 5].map((k) => `<button type="button" class="pip${k <= l ? ' on' : ''}" data-track="${tr.id}" data-lvl="${k}" aria-pressed="${k <= l}" aria-label="${name} Stufe ${k}, ${fmt(costOf(P, tr, k))} Moneten">${fmt(costOf(P, tr, k))}</button>`).join('');
    return `<div class="track"><div class="track-head"><b>${name}</b><span>Stufe ${l}/5</span></div><p>${desc}</p><div class="pips">${pips}</div><p class="now">${now}</p></div>`;
  }).join('');
  $('d-total').textContent = `${fmt(total)} Moneten`;
}
$('d-tracks').addEventListener('click', (e) => {
  const p = e.target.closest('.pip'); if (!p) return;
  const tr = p.dataset.track, k = +p.dataset.lvl;
  levels[tr] = levels[tr] === k ? k - 1 : k;
  if (tr === 'glanz') rebuildDetailScene();
  renderInfo(parsePrice($('d-price').value) ?? undefined);
});

function renderDetailFrame(t) {
  if (!dRenderer || !dScene) return;
  const w = dCanvas.clientWidth, h = dCanvas.clientHeight;
  if (!w || !h) return;
  const s = dRenderer.getSize(new THREE.Vector2());
  if (s.x !== w || s.y !== h) dRenderer.setSize(w, h, false);
  dCam.aspect = w / h; dCam.updateProjectionMatrix();
  placeCam(dCam, yaw, dist);
  dScene.update(t);
  dRenderer.render(dScene.scene, dCam);
}

// ───────── Gemeinsamer Speicher ─────────
function refreshFromStore() {
  AURAS.forEach(updateCard); updateProgress();
  if (!$('detail').hidden && dAura && document.activeElement !== $('d-note') && document.activeElement !== $('d-price') && !document.activeElement?.matches?.('[data-tune]')) {
    const nt = tuneOf(dAura.id); if (JSON.stringify(nt) !== JSON.stringify(draftTune)) { draftTune = nt; rebuildDetailScene(); }
    renderAsk(); fillPrice(); renderInfo();
  }
}
async function connectDb() {
  const note = (t) => { $('store-note').textContent = t; };
  if (!window.claude || typeof window.claude.use !== 'function') { note('Antworten werden nur in diesem Browser gespeichert.'); return; }
  let db = null;
  try { db = await window.claude.use('db'); } catch (e) { db = null; }
  if (!db) { note('Antworten werden nur in diesem Browser gespeichert (gemeinsamer Speicher hier nicht verfügbar).'); return; }
  const col = db.collection('auren');
  let first = true;
  const timer = setTimeout(() => { if (first) note('Der Speicher antwortet nicht. Antworten bleiben vorerst in diesem Browser.'); }, 10000);
  col.onSnapshot((snap) => {
    clearTimeout(timer);
    const remote = {};
    for (const d of snap.docs) if (d.exists) { const { aura, geaendert, ...rest } = d.data(); remote[d.id] = JSON.parse(JSON.stringify(rest)); }
    if (first) {
      first = false; dbCol = col;
      for (const id of Object.keys(store)) if (BY_ID[id] && !remote[id] && Object.keys(store[id] || {}).length) { remote[id] = store[id]; store[id] = remote[id]; saveEntry(id); }
      note('Antworten werden gespeichert. Claude kann sie lesen und die Auras danach überarbeiten.');
    }
    const before = Object.fromEntries(Object.keys({ ...store, ...remote }).map((id) => [id, JSON.stringify(store[id]?.feinschliff || null)]));
    store = remote; persistLocal();
    for (const [id, b] of Object.entries(before)) if (b !== JSON.stringify(store[id]?.feinschliff || null)) { const sc = built.get(id); if (sc) { sc.dispose(); built.delete(id); } }
    refreshFromStore();
  }, (e) => { clearTimeout(timer); note('Speicher nicht erreichbar (' + (e && e.code) + '). Antworten bleiben in diesem Browser.'); });
}

// ───────── Start ─────────
renderFilters();
renderGrid();
sizeStage();
let t = 0, lastNow = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
  t += dt * (reduced ? 0.35 : 1);
  if ($('detail').hidden) renderGridFrame(t); else renderDetailFrame(t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
connectDb();
