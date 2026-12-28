import { zeichne, STANDARD } from './zeichnen.js';

const ICONS = [
  ['spiel-icon', 'Normal'], ['silvester', 'Silvester'], ['valentinstag', 'Valentinstag'], ['jadefest', 'Jadefest'],
  ['ostern', 'Ostern'], ['geburtstag', 'Geburtstag'], ['sommer', 'Sommer'], ['halloween', 'Halloween'], ['weihnachten', 'Weihnachten'],
  ['portal-event', 'Portal-Event'], ['admin-gegen-admin', 'Admin gegen Admin'],
];
const REGLER = [
  ['dunkel', 'Hintergrund abdunkeln', 0, 85], ['uhrGroesse', 'Größe der Sanduhr', 50, 130], ['uhrHoehe', 'Höhe der Sanduhr', -20, 20],
  ['textGroesse', 'Größe des Textes', 50, 130], ['textHoehe', 'Höhe des Textes', -40, 8],
];
const $ = (id) => document.getElementById(id);
const stil = { ...STANDARD };
let texte = ['NOW', '15 MINS', '30 MINS', '1 HOUR', '1 DAY', 'SOON'];
let wahl = ICONS[0][0], icon = null, sanduhr = null;

const lade = (src) => new Promise((ja, nein) => {
  const b = new Image();
  b.onload = () => ja(b);
  b.onerror = () => nein(new Error('Das Bild lässt sich nicht öffnen. Nimm eine PNG-, JPG- oder WebP-Datei.'));
  b.src = src;
});
const melde = (t) => { $('meldung').textContent = t; };
const maleKarte = (karte, i) => { if (icon && sanduhr) zeichne(karte.querySelector('canvas'), { icon, sanduhr, text: texte[i], stil }); };
const maleAlle = () => [...$('karten').children].forEach(maleKarte);
let geplant = 0;
const maleBald = () => { cancelAnimationFrame(geplant); geplant = requestAnimationFrame(maleAlle); };

const dateiname = (text) => `${wahl}-${text.trim().toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-').replace(/^-|-$/g, '') || 'sanduhr'}.png`;
async function sichere(i) {
  const blob = await new Promise((ja) => $('karten').children[i].querySelector('canvas').toBlob(ja, 'image/png'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = dateiname(texte[i]);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

function karten() {
  $('karten').replaceChildren(...texte.map((text, i) => {
    const k = document.createElement('div');
    k.className = 'karte';
    k.innerHTML = '<canvas role="img"></canvas><input type="text" maxlength="16" aria-label="Text auf dem Icon"><div><button class="knopf laden" type="button">Herunterladen</button><button class="knopf weg" type="button" aria-label="Entfernen">✕</button></div>';
    const feld = k.querySelector('input'), bild = k.querySelector('canvas');
    const beschrifte = () => bild.setAttribute('aria-label', `Update-Icon mit Text ${texte[i] || 'ohne Text'}`);
    feld.value = text;
    feld.placeholder = 'Ohne Text';
    beschrifte();
    feld.oninput = () => { texte[i] = feld.value; beschrifte(); maleKarte(k, i); };
    k.querySelector('.laden').onclick = () => sichere(i);
    k.querySelector('.weg').onclick = () => { texte.splice(i, 1); karten(); };
    return k;
  }));
  maleAlle();
}

function regler() {
  $('regler').replaceChildren(...REGLER.map(([id, name, min, max]) => {
    const l = document.createElement('label');
    l.className = 'zug';
    l.innerHTML = `<span>${name}</span><output>${stil[id]} %</output><input type="range" min="${min}" max="${max}" value="${stil[id]}">`;
    l.querySelector('input').oninput = (e) => { stil[id] = +e.target.value; l.querySelector('output').textContent = `${stil[id]} %`; maleBald(); };
    return l;
  }));
  document.querySelector(`[name=uhr][value=${stil.uhr}]`).checked = true;
  $('kontur').checked = stil.kontur;
}

async function waehle(id, src) {
  try {
    const neu = await lade(src);
    icon = neu;
    wahl = id;
    melde('');
    document.querySelectorAll('#wahl button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    maleAlle();
  } catch (e) { melde(e.message); }
}

for (const [id, name] of ICONS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.id = id;
  b.setAttribute('aria-pressed', id === wahl);
  b.innerHTML = `<img src="bilder/${id}.webp" alt="" loading="lazy">${name}`;
  b.onclick = () => waehle(id, `bilder/${id}.webp`);
  $('wahl').append(b);
}
const eigenes = document.createElement('label');
eigenes.innerHTML = '<input type="file" accept="image/png,image/jpeg,image/webp"><span class="eigenes" aria-hidden="true">+</span>Eigenes Bild';
eigenes.querySelector('input').onchange = (e) => { const d = e.target.files[0]; if (d) waehle('eigenes', URL.createObjectURL(d)); e.target.value = ''; };
$('wahl').append(eigenes);

document.querySelectorAll('[name=uhr]').forEach((r) => (r.onchange = () => { stil.uhr = r.value; maleAlle(); }));
$('kontur').onchange = (e) => { stil.kontur = e.target.checked; maleAlle(); };
$('zurueck').onclick = () => { Object.assign(stil, STANDARD); regler(); maleAlle(); };
$('neu').onclick = () => { texte.push(''); karten(); $('karten').lastElementChild.querySelector('input').focus(); };
$('alle').onclick = async () => {
  for (let i = 0; i < texte.length; i++) {
    await sichere(i);
    await new Promise((r) => setTimeout(r, 350)); // Browser verschlucken sonst gleichzeitige Downloads
  }
  melde(`${texte.length} Icons heruntergeladen.`);
};

regler();
karten();
// Ohne Fredoka (offline) zeichnet der Ersatz, deshalb nicht am Laden der Schrift hängen bleiben
const schrift = document.fonts.load('700 40px Fredoka').catch(() => {});
sanduhr = await lade('bilder/sanduhr.webp').catch(() => null);
await Promise.race([schrift, new Promise((r) => setTimeout(r, 3000))]);
if (sanduhr) await waehle(wahl, `bilder/${wahl}.webp`);
else melde('Die Sanduhr konnte nicht geladen werden. Lade die Seite neu.');
document.documentElement.dataset.bereit = '1';
