// Szenen mit Startzeit in Sekunden (passend zum Schnitt in quelle/film.js). Das Bild heißt bilder/<Zeit>.jpg.
const KAPITEL = [
  ['Die Reise', [
    [0, 'Die weite Welt'], [11, 'Der Wanderer'], [20.5, 'Die Schlucht'], [26.5, 'Über dem Abgrund'],
    [32, 'Der Sturm'], [38.5, 'Das Tor'], [44.5, 'Der Fund'], [54.5, 'Hinter der Maske'],
  ]],
  ['Das Labor', [
    [60, 'Der Turm'], [65, 'Die Werkstatt'], [71, 'Unter der Lupe'], [76, 'Die Skizze'],
    [81.5, 'Die Feuerprobe'], [87, 'Die Wasserprobe'], [93, 'In den Ringen'], [101.5, 'Der Hebel'],
  ]],
  ['Das Finale', [
    [109.5, 'Außer Kontrolle'], [113.5, 'Der erste Riss'], [118, 'Zersprungen'], [122, 'Stille'],
    [126.75, 'Aus dem Turm'], [136.75, 'Ins All'], [141.25, 'Millionen Münzen'], [149.25, 'Die neue Galaxie'],
  ]],
];
const SZENEN = KAPITEL.flatMap(([, szenen]) => szenen);

const film = document.getElementById('film'), liste = document.getElementById('szenen');
const uhr = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const spiele = () => film.play().catch(() => {});

const karte = ([t, name]) =>
  `<li><button type="button" data-t="${t}"><img src="bilder/${t}.jpg" alt="" loading="lazy" width="640" height="272"><span>${name}<time>${uhr(t)}</time></span></button></li>`;
liste.innerHTML = KAPITEL.map(([titel, szenen], i) =>
  `<section aria-labelledby="kapitel-${i}"><h2 id="kapitel-${i}">${titel}</h2><ol>${szenen.map(karte).join('')}</ol></section>`).join('');
const knoepfe = [...liste.querySelectorAll('button')];

liste.addEventListener('click', (e) => {
  const k = e.target.closest('button');
  if (!k) return;
  film.currentTime = +k.dataset.t + 0.02;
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
