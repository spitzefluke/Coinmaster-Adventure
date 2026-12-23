// Szenen mit Startzeit in Sekunden (passend zum Schnitt in quelle/film.js). Das Bild heißt bilder/<Zeit>.jpg.
const SZENEN = [
  [0, 'Die weite Welt'],
  [10, 'Der Wanderer'],
  [18.5, 'Das Tor'],
  [25, 'Der Fund'],
  [34.5, 'Das Gesicht im Schatten'],
  [40, 'Der Turm'],
  [45, 'Unter der Lupe'],
  [50, 'Das Labor'],
  [60.5, 'Der Hebel'],
  [68, 'Außer Kontrolle'],
  [72, 'Der erste Riss'],
  [76, 'Zersprungen'],
  [82, 'Aus dem Turm'],
  [88, 'Ins All'],
  [95, 'Millionen Münzen'],
  [101, 'Der Titel'],
];

const film = document.getElementById('film'), liste = document.getElementById('szenen');
const uhr = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const spiele = () => film.play().catch(() => {});

liste.innerHTML = SZENEN.map(([t, name], i) =>
  `<li><button type="button" data-i="${i}"><img src="bilder/${t}.jpg" alt="" loading="lazy" width="640" height="272"><span>${name}<time>${uhr(t)}</time></span></button></li>`).join('');
const knoepfe = [...liste.querySelectorAll('button')];

liste.addEventListener('click', (e) => {
  const k = e.target.closest('button');
  if (!k) return;
  film.currentTime = SZENEN[k.dataset.i][0] + 0.02;
  spiele();
  film.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

// Knopf unter dem Film: Abspielen, Anhalten oder noch einmal von vorn
const start = document.getElementById('start');
start.addEventListener('click', () => (film.paused ? spiele() : film.pause()));
const knopf = () => { start.textContent = !film.paused ? 'Anhalten' : film.ended ? 'Noch einmal ansehen' : film.currentTime > 0 ? 'Weiter ansehen' : 'Film abspielen'; };
for (const ev of ['play', 'pause', 'ended', 'seeked']) film.addEventListener(ev, knopf);

// Laufende Szene markieren
film.addEventListener('timeupdate', () => {
  const an = film.currentTime > 0 ? SZENEN.findLastIndex(([t]) => film.currentTime >= t) : -1;
  knoepfe.forEach((k, i) => (i === an ? k.setAttribute('aria-current', 'true') : k.removeAttribute('aria-current')));
});
