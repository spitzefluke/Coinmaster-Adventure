// Gemeinsame Kopfleiste für alle Seiten.
//
// Schlank: links das Münz-Logo mit „Coinmaster Adventure“ (führt zur Startseite), rechts auf Unterseiten
// „Zur Startseite“. Die Bereiche selbst stehen nur noch auf der Startseite (was noch fehlt, plus Checkliste)
// und unter „In Roblox übertragen“ (`uebertragen/`), nicht mehr in der Leiste. Das Logo dreht sich beim
// Darüberfahren und Klicken, ein Klick klingt wie eine Münze. Dazu ein „Nach oben“-Knopf.
//
// Jede Seite bindet nur dieses Skript ein; Links werden relativ zu seinem Speicherort gebaut.

import './shader.js';

const root = new URL('..', import.meta.url);
const here = location.pathname.replace(/index\.html$/, '');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStart = root.pathname === here;

// ── Klang ────────────────────────────────────────────────────────────────────
// Kurzer Münz-Klang aus drei Obertönen, nur nach einem Klick (Browser erlauben Ton erst dann).

let audio;
function clink(pitch = 1) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    for (const [f, g, d] of [[2637, 0.16, 0.38], [3951, 0.08, 0.26], [5274, 0.04, 0.16]]) {
      const o = audio.createOscillator(), gain = audio.createGain();
      o.type = 'sine';
      o.frequency.value = f * pitch;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(g, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(gain).connect(audio.destination);
      o.start(t);
      o.stop(t + d + 0.02);
    }
  } catch {}
}

// ── Aufbau ───────────────────────────────────────────────────────────────────

const nav = document.createElement('nav');
nav.className = 'site-nav';
nav.setAttribute('aria-label', 'Startseite');
nav.innerHTML = `
  <div class="site-nav-inner">
    <a class="site-brand" href="${root.href}"${isStart ? ' aria-current="page"' : ''}>
      <span class="site-brand-coin" aria-hidden="true"></span>Coinmaster Adventure
    </a>
    ${isStart ? '' : `<a class="nav-home" href="${root.href}"><span aria-hidden="true">←</span> Zur Startseite</a>`}
  </div>
  <div class="nav-line" aria-hidden="true"></div>`;
document.body.prepend(nav);

// Münz-Logo dreht sich: halbe Drehung beim Darüberfahren, ganze beim Klicken
const coin = nav.querySelector('.site-brand-coin');
let flips = 0;
const flip = (amount) => {
  flips += amount;
  coin.style.transform = `rotateY(${flips * 360}deg)`;
};
const brand = nav.querySelector('.site-brand');
brand.addEventListener('mouseenter', () => flip(0.5));

// Klick: Klang und Drehung, dann geht es zur Startseite.
// Mit Strg/Cmd/Umschalt oder mittlerer Maustaste öffnet der Browser wie gewohnt.
nav.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    clink();
    flip(1);
    if (isStart) {
      e.preventDefault();
      return;
    }
    if (reducedMotion) return;
    e.preventDefault();
    setTimeout(() => (location.href = a.href), 220);
  }),
);

// ── „Nach oben“ ──
const up = document.createElement('button');
up.type = 'button';
up.className = 'to-top';
up.setAttribute('aria-label', 'Nach oben');
up.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 10l5-5 5 5"/></svg>';
up.hidden = true;
up.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
document.body.append(up);
addEventListener('scroll', () => (up.hidden = scrollY < 600), { passive: true });
