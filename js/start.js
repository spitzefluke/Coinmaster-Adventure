// Startseite (Claude Design „Startseite v3“): Auftritt des Kopfes, schimmernder Titel, Zahlen zählen hoch,
// schwebende Goldfunken, Suche über alle Bereiche (Taste „/“, Enter öffnet den ersten Treffer, Esc leert)
// und Kacheln mit einem Lichtfleck, der der Maus folgt. Dazu Filter nach Gruppe (gemerkt), eine Farbe je Gruppe,
// „Zuletzt geöffnet“ (die letzten drei Bereiche, die von hier aus geöffnet wurden) und Pfeiltasten zwischen den Kacheln.
// Alle Bewegungen fallen weg bei „Bewegung reduzieren“ oder der Einstellung „Animationen überspringen“.
//
// Zwei Seiten nutzen dieses Skript: die Startseite (`<body data-liste="offen">`) zeigt nur, was noch nicht in Roblox
// ist, plus Checkliste und eine Kachel „In Roblox übertragen“; `uebertragen/` (`data-liste="roblox"`) zeigt nur die
// Bereiche mit `roblox: true`.

import { BEREICHE } from './bereiche.js';
import { skipAnimations } from './settings.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches && !skipAnimations();
const run = (el, kf, opts) => (motion && el ? el.animate(kf, opts) : null);

const LOCK = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path fill="currentColor" d="M4 7V5a4 4 0 1 1 8 0v2h.5A1.5 1.5 0 0 1 14 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.5 7H4Zm2 0h4V5a2 2 0 1 0-4 0v2Z"/></svg>';

const LISTE = document.body.dataset.liste === 'roblox' ? 'roblox' : 'offen';
// Links stehen in bereiche.js relativ zur Startseite; von Unterseiten aus über diese Basis auflösen
const BASE = new URL('..', import.meta.url);
const link = (href) => new URL(href, BASE).href;
const IN_ROBLOX = BEREICHE.filter((b) => b.roblox);
const LIST = LISTE === 'roblox'
  ? IN_ROBLOX
  : [...BEREICHE.filter((b) => !b.roblox), {
    gruppe: 'Roblox', titel: 'In Roblox übertragen', href: 'uebertragen/', status: 'vorschau', alias: 'fertig erledigt roblox uebertragen',
    kurz: 'Alles, was schon in Roblox ist, an einem eigenen Ort: ' + IN_ROBLOX.map((b) => b.titel).join(', ') + '.',
    eckdaten: [`${IN_ROBLOX.length} Bereiche`, 'fertig'],
  }];

const AREAS = LIST.map((b) => ({
  ...b,
  hay: [b.gruppe, b.titel, b.kurz, b.alias || '', ...b.eckdaten].join(' ').toLowerCase(),
}));

// Farbe je Gruppe (Punkt vor der Gruppe, Rand beim Überfahren, Filter-Chip)
const TINT = {
  Spiel: '#d9b26a', Münzen: '#f0c75e', Welt: '#7fb4ff', Garten: '#8fd48a', Haustiere: '#f29ac0',
  Ausrüstung: '#b99cff', Roblox: '#ff8a7a', Export: '#6fd6d0', Admins: '#9fd0ff',
};
const tint = (g) => TINT[g] || '#d9b26a';
const GROUPS = [...new Set(AREAS.map((a) => a.gruppe))];

// Kleiner Speicher im Browser (kann fehlen, z. B. im privaten Fenster)
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const K_GROUP = LISTE === 'roblox' ? 'coinmaster.roblox.gruppe' : 'coinmaster.start.gruppe', K_RECENT = 'coinmaster.start.zuletzt';
let group = GROUPS.includes(store.get(K_GROUP, '')) ? store.get(K_GROUP, '') : '';

// ── Kacheln ──────────────────────────────────────────────────────────────────

const grid = $('area-grid');
const input = $('area-search');
function card(b) {
  const live = b.status !== 'geplant', locked = b.status === 'code' || b.status === 'admin';
  return `<${live ? `a href="${link(b.href)}" data-href="${b.href}"` : 'div'} class="area${live ? '' : ' is-planned'}" style="--tint:${tint(b.gruppe)}">
    <span class="area-group"><i aria-hidden="true"></i>${esc(b.gruppe)}</span>
    <div class="area-top"><h3>${esc(b.titel)}</h3>${live && !locked ? '<span class="area-go" aria-hidden="true">→</span>' : ''}</div>
    ${locked ? `<span class="area-lock">${LOCK}${b.status === 'admin' ? 'Für Admins' : 'Nur mit Code'}</span>` : ''}
    <p>${esc(b.kurz)}</p>
    <div class="area-facts">${b.eckdaten.map(esc).join(' · ')}</div>
  </${live ? 'a' : 'div'}>`;
}

let shown = AREAS;
function render(reveal = 0) {
  const q = $('area-search').value.trim().toLowerCase();
  const hit = (a) => !q || q.split(/\s+/).every((t) => a.hay.includes(t));
  shown = AREAS.filter((a) => hit(a) && (!group || a.gruppe === group));
  grid.innerHTML = shown.map(card).join('');
  grid.hidden = !shown.length;
  $('area-empty').hidden = shown.length > 0;
  $('area-empty-text').innerHTML = q
    ? `Kein Bereich passt zu „${esc($('area-search').value.trim())}“${group ? ` in der Gruppe ${esc(group)}` : ''}.`
    : `In der Gruppe ${esc(group)} gibt es keinen Bereich.`;
  $('area-count').textContent = q || group ? `${shown.length} von ${AREAS.length}` : String(AREAS.length);
  renderChips(q, hit);
  if (reveal !== false) revealCards(reveal, reveal ? 45 : 22);
}
function revealCards(delay, step) {
  [...grid.children].forEach((el, i) =>
    run(el, [{ opacity: 0, transform: 'translateY(16px) scale(0.97)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: delay + i * step, easing: OUT, fill: 'backwards' }));
}

// ── Filter nach Gruppe ───────────────────────────────────────────────────────

const chips = $('chips');
function renderChips(q, hit) {
  const n = (g) => AREAS.filter((a) => hit(a) && (!g || a.gruppe === g)).length;
  chips.innerHTML = ['', ...GROUPS].map((g) => {
    const c = n(g);
    return `<button type="button" class="chip${g === group ? ' is-on' : ''}" data-g="${esc(g)}" aria-pressed="${g === group}"${g ? ` style="--tint:${tint(g)}"` : ''}${c || g === group ? '' : ' disabled'}>
      ${g ? '<i aria-hidden="true"></i>' : ''}${g ? esc(g) : 'Alle'}<span>${c}</span></button>`;
  }).join('');
}
chips.addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b || b.disabled) return;
  group = b.dataset.g === group ? '' : b.dataset.g;
  store.set(K_GROUP, group);
  render(0);
  chips.querySelector(`.chip[data-g="${CSS.escape(group)}"]`)?.focus();
});

// ── Zuletzt geöffnet ─────────────────────────────────────────────────────────

function remember(href) {
  const list = [href, ...store.get(K_RECENT, []).filter((h) => h !== href)].slice(0, 3);
  store.set(K_RECENT, list);
}
function renderRecent() {
  const list = store.get(K_RECENT, []).map((h) => AREAS.find((a) => a.href === h && a.status !== 'geplant')).filter(Boolean);
  $('recent').hidden = !list.length;
  $('recent-list').innerHTML = list.map((a) =>
    `<a class="recent-item" href="${link(a.href)}" data-href="${a.href}" style="--tint:${tint(a.gruppe)}"><i aria-hidden="true"></i>${esc(a.titel)}<span aria-hidden="true">→</span></a>`).join('');
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-href], .hero-actions a');
  if (!a) return;
  const href = a.dataset.href || a.getAttribute('href');
  if (AREAS.some((x) => x.href === href)) remember(href);
});

// ── Pfeiltasten zwischen den Kacheln ─────────────────────────────────────────

grid.addEventListener('keydown', (e) => {
  const keys = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 'up', ArrowDown: 'down', Home: 'first', End: 'last' };
  const k = keys[e.key];
  const cards = [...grid.querySelectorAll('a.area')];
  const i = cards.indexOf(document.activeElement);
  if (k === undefined || i < 0) return;
  e.preventDefault();
  const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  const j = k === 'first' ? 0 : k === 'last' ? cards.length - 1 : k === 'up' ? i - cols : k === 'down' ? i + cols : i + k;
  cards[Math.max(0, Math.min(cards.length - 1, j))].focus();
});
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    grid.querySelector('a.area')?.focus();
  }
});

// Lichtfleck folgt der Maus
grid.addEventListener('pointermove', (e) => {
  const el = e.target.closest('.area');
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
});
grid.addEventListener('pointerout', (e) => {
  const el = e.target.closest('.area');
  if (el && !el.contains(e.relatedTarget)) el.style.setProperty('--my', '-300px');
});

// ── Suche ────────────────────────────────────────────────────────────────────

input.addEventListener('input', () => render(0));
input.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    input.value = '';
    render(0);
    input.blur();
  }
  if (e.key === 'Enter' && shown[0] && shown[0].status !== 'geplant') location.href = link(shown[0].href);
});
$('area-clear').addEventListener('click', () => {
  input.value = '';
  group = '';
  store.set(K_GROUP, '');
  render(0);
  input.focus();
});
addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  input.focus();
});

// ── Auftritt und Dauerschleifen ──────────────────────────────────────────────

renderRecent();
render(420);
// Zurück-Taste des Browsers: Seite kommt aus dem Cache, „Zuletzt geöffnet“ neu zeichnen
addEventListener('pageshow', (e) => e.persisted && renderRecent());
const sky = $('sky');
[...$('hero').children].forEach((el, i) =>
  run(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 80 + i * 90, easing: OUT, fill: 'backwards' }));
run(sky, [{ opacity: 0, transform: 'scale(1.08)' }, { opacity: 0.6, transform: 'none' }], { duration: 1800, easing: OUT, fill: 'backwards' });
run(sky, [{ transform: 'translate(0, 0) scale(1)' }, { transform: 'translate(-3%, 10px) scale(1.05)' }], { duration: 28000, delay: 1800, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
run($('title'), [{ backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', offset: 0.35 }, { backgroundPosition: '0% 0' }], { duration: 6500, delay: 900, iterations: Infinity, easing: 'ease-in-out' });
run($('live-dot'), [{ opacity: 1, boxShadow: '0 0 10px #d9b26a' }, { opacity: 0.35, boxShadow: '0 0 2px #d9b26a' }], { duration: 1200, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
run($('primary'), [{ boxShadow: '0 8px 24px -10px #d9b26a88' }, { boxShadow: '0 8px 30px -6px #d9b26acc' }], { duration: 1800, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });

// Goldfunken steigen langsam auf
if (motion) {
  const box = document.createElement('div');
  box.className = 'motes';
  box.setAttribute('aria-hidden', 'true');
  document.body.prepend(box);
  for (let i = 0; i < 26; i++) {
    const m = document.createElement('span'), s = 2 + Math.random() * 3;
    Object.assign(m.style, { left: `${Math.random() * 100}%`, top: `${20 + Math.random() * 85}%`, width: `${s}px`, height: `${s}px`, boxShadow: `0 0 ${s * 3}px #d9b26a` });
    box.append(m);
    const d = 7000 + Math.random() * 9000, dx = (Math.random() - 0.5) * 60;
    m.animate([{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 0.25 + Math.random() * 0.5, offset: 0.3 }, { opacity: 0, transform: `translate(${dx}px,-${140 + Math.random() * 160}px)` }], { duration: d, delay: -Math.random() * d, iterations: Infinity, easing: 'ease-in-out' });
  }
}

// Zahlen zählen hoch
if (motion && $('stats')) {
  const dds = [...$('stats').querySelectorAll('dd')];
  const t0 = performance.now();
  const tick = (now) => {
    const t = Math.max(0, Math.min(1, (now - t0 - 500) / 1200)), e = 1 - Math.pow(1 - t, 3);
    for (const d of dds) d.textContent = Math.round(Number(d.dataset.to) * e);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
