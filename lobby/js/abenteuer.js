// Abenteuer: verbindet alle Bereiche des Projekts (Events, Filme, Haustiere, Läden, Garten …) mit dem Hauptspiel.
//
//   Fenster „Abenteuer“   alle Bereiche aus `js/bereiche.js`; ein neuer Eintrag dort erscheint hier von selbst
//   Rahmen                ein Bereich öffnet sich über dem Spiel (iframe), „Zurück ins Spiel“ schließt ihn.
//                         Solange er offen ist, ruhen 3D-Welt, Tasten und Lobby-Musik.
//   Portal im Spawn       steht auf der Event-Baufläche und öffnet das Fenster
//   Belohnungen           Fortschritt aus den Events landet im Spielstand (S.ab), jede Belohnung genau einmal:
//                         Jadefest     `jadefest-stand-1`      limitierte Münzen und Drachenseele
//                         Portal-Event `portalevent-stand-1`   Sieg und gewählte Säule
//                         Münzlabor    `oster-titles`, `oster-title-info`, `muenzlabor-pets-1`
//
// Events öffnen nur in ihrem Zeitraum (`js/eventzeiten.js`, Admins setzen ihn auf der Seite „Event-Läden“). Belohnungen
// zählen, wenn das Event gerade läuft oder wenn sie in seinem Zeitraum verdient wurden.
//
// lobby/index.html ruft `starte(spiel)` auf und gibt dabei seine Funktionen weiter (siehe Aufruf dort).

import { BEREICHE } from '../../js/bereiche.js';
import * as EZ from '../../js/eventzeiten.js';
import { MUENZEN, MUTATION } from '../../jadefest/js/daten.js';

const WURZEL = new URL('../../', import.meta.url);
const SCHLUESSEL = ['jadefest-stand-1', 'portalevent-stand-1', 'oster-titles', 'oster-title-info', 'muenzlabor-pets-1'];
// Nicht im Spiel: das Spiel selbst, der Export nach Roblox und die Werkzeuge der Admins
const OHNE = new Set(['lobby/', 'roblox/', 'checkliste/', 'eventzentrale/']);
// Große Karten oben: Bild und was man dafür im Spiel bekommt
const HELDEN = [
  ['jadefest/', 'jadefest', 'Limitierte Münzen für deine Sammlung', 'Spielen'],
  ['portalevent/', 'portalevent', '5M Moneten und 100 Essenz beim ersten Sieg', 'Spielen'],
  ['muenzlabor/', 'muenzlabor', 'Event-Haustiere und Titel', 'Spielen'],
  ['prolog/', 'prolog', 'Die Vorgeschichte als Film', 'Ansehen'],
  ['adminevent/', 'adminevent', 'Anime-Kampf um die Insel Normal', 'Ansehen'],
  ['eventlaeden/', 'eventlaeden', 'Ein Laden für jedes Fest', 'Besuchen'],
];
const FARBE = { Spiel: '#ffb02e', Münzen: '#ffd23f', Welt: '#5cb8f0', Garten: '#6fd36a', Haustiere: '#ff8fc0', Ausrüstung: '#b77bff', Roblox: '#ff8a7a' };
// Seltenheit im Münzlabor → Stufe der Haustiere in der Lobby (PET_R)
const STUFE = { normal: 0, selten: 1, sehrselten: 2, episch: 3, legendaer: 4, mystisch: 5 };

const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k)) ?? sonst; } catch { return sonst; } };
const imSpiel = BEREICHE.filter((b) => b.status !== 'geplant' && !OHNE.has(b.href));

// Events mit Zeitraum: Adresse → Kennungen in eventzeiten.js. Das Münzlabor ist offen, solange eines seiner Feste läuft.
const ZEITRAUM = {
  'jadefest/': ['jadefest'], 'portalevent/': ['portalevent'], 'portalevent/waffe.html': ['portalevent'], 'adminevent/': ['adminevent'],
  'muenzlabor/': ['ostern', 'silvester', 'valentin', 'halloween', 'thanksgiving', 'weihnachten', 'cny', 'oktoberfest', 'geburtstag'],
};

let spiel, rahmen = null, zeiten = EZ.gemerkteZeiten();

const laeuft = (id) => EZ.imZeitraum(id, Date.now(), zeiten);
const zaehlt = (id, ms) => laeuft(id) || (ms > 0 && EZ.imZeitraum(id, ms, zeiten));
const offeneFeste = (href) => (ZEITRAUM[href] || []).filter(laeuft);
const istOffen = (href) => !ZEITRAUM[href] || offeneFeste(href).length > 0;
/** „ab 31.12.2026“ für das nächste Mal oder „Termin folgt“ */
function wann(href) {
  const r = ZEITRAUM[href].map((id) => EZ.nextOcc(id, zeiten)).filter(Boolean).sort((a, b) => a[0] - b[0])[0];
  return r ? `ab ${EZ.fmt(r[0])}` : 'Termin folgt';
}

const stand = () => {
  const S = spiel.stand();
  S.ab = Object.assign({ muenzen: {}, portal: null, titel: {}, pets: {} }, S.ab);
  return S.ab;
};

// ── Belohnungen ──────────────────────────────────────────────────────────────

/** Übernimmt neuen Fortschritt aus den Events. Gibt die Zeilen für die Meldung zurück. */
export function abgleich() {
  const S = spiel.stand(), ab = stand(), neu = [], { big } = spiel;

  const jade = lies('jadefest-stand-1', {})?.muenzen || {};
  for (const m of MUENZEN) {
    const h = jade[m.id];
    if (!h || !(ab.muenzen[m.id] || zaehlt('jadefest', h.am * 1000))) continue;
    if (!ab.muenzen[m.id]) {
      const mon = m.wert * 10, ess = m.geheim ? 100 : 20;
      ab.muenzen[m.id] = { nr: h.nr, mut: false };
      S.mon += mon; S.ess += ess;
      neu.push(`${m.name}: +${big(mon)} Moneten, +${ess} Essenz`);
    }
    if (h.mut && !ab.muenzen[m.id].mut) {
      ab.muenzen[m.id].mut = true; S.ess += 100;
      neu.push(`${m.name} trägt jetzt ${MUTATION.name}: +100 Essenz`);
    }
  }

  const portal = lies('portalevent-stand-1', null);
  if (portal?.siege > 0 && (ab.portal || zaehlt('portalevent', portal.am))) {
    if (!ab.portal) { S.mon += 5e6; S.ess += 100; neu.push(`Portal-Event gewonnen: +${big(5e6)} Moneten, +100 Essenz`); }
    ab.portal = { siege: portal.siege, wahl: String(portal.wahl || '') };
  }

  const info = lies('oster-title-info', {}) || {}, frei = lies('oster-titles', []);
  for (const id of Array.isArray(frei) ? frei : []) {
    if (ab.titel[id] || !info[id] || !zaehlt(info[id].fest, info[id].am)) continue;
    ab.titel[id] = { n: String(info[id].n), c: farbe(info[id].c) };
    S.ess += 10;
    neu.push(`Titel „${ab.titel[id].n}“ freigeschaltet: +10 Essenz`);
  }

  const pets = lies('muenzlabor-pets-1', {}) || {};
  for (const [id, p] of Object.entries(pets)) {
    if (ab.pets[id] || !p?.n || !zaehlt(p.fest, p.am)) continue;
    const bild = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(p.bild || '') ? p.bild : '';
    ab.pets[id] = { n: String(p.n), bild };
    S.pets.push({ n: String(p.n), r: STUFE[p.stufe] ?? 0, ab: id });
    neu.push(`Neues Haustier: ${p.n}`);
  }

  if (neu.length) { spiel.sichern(); spiel.zeichnen(); }
  return neu;
}
const farbe = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ffc83d');

function melden(neu) {
  if (!neu.length) return;
  const mehr = neu.length - 5;
  spiel.preis('Aus deinen Abenteuern', mehr > 0 ? [...neu.slice(0, 5), `und ${mehr} weitere`] : neu);
}

/** Beim Zurücksetzen des Spielstands auch den Fortschritt der Events löschen, sonst käme alles sofort wieder. */
export function vergessen() { try { SCHLUESSEL.forEach((k) => localStorage.removeItem(k)); } catch { /* privater Modus */ } }

/** Bild eines Event-Haustiers aus dem Münzlabor */
export const petBild = (id) => stand().pets[id]?.bild || '';

/** Angelegter Event-Titel in der Form von RANKS, oder null */
export function titel() {
  const t = stand().titel[spiel.stand().abTitel];
  return t ? [0, 'Event', t.c, t.c, t.n, 'Event-Titel', 0, 0] : null;
}
export function titelKnoepfe() {
  const an = spiel.stand().abTitel, l = Object.entries(stand().titel), { esc } = spiel;
  if (!l.length) return '';
  return `<p class="note">Titel aus Events</p><div class="tlist">${l.map(([id, t]) =>
    `<button class="tbtn${an === id ? ' eq' : ''}" data-abtitel="${esc(id)}" type="button" style="--rc:${t.c}"><b>${esc(t.n)}</b><small>${an === id ? 'Ausgerüstet' : 'Event-Titel'}</small></button>`).join('')}</div>`;
}

// ── Fenster ──────────────────────────────────────────────────────────────────

const muenzBild = (m, da) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="27" fill="#0d0a1a"/><circle cx="32" cy="31" r="27" fill="${da ? m.farbe : '#3a3456'}" stroke="#0d0a1a" stroke-width="3"/><circle cx="32" cy="31" r="20" fill="none" stroke="${da ? m.farbe2 : '#524a78'}" stroke-width="3" stroke-dasharray="2 4"/><text x="32" y="40" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="24" fill="${da ? '#0d0a1a' : '#8a82b0'}">${da ? m.name[0] : '?'}</text></svg>`;

function fenster() {
  const { esc } = spiel, ab = stand();
  const helden = HELDEN.map(([href, bild, lohn, tun], i) => {
    const b = imSpiel.find((x) => x.href === href);
    const auf = istOffen(href);
    return b ? `<button class="ab-held${auf ? '' : ' zu'}" data-ab="${href}" type="button" ${auf ? '' : 'disabled'} style="--img:url('bilder/${bild}.jpg');--n:${i}"><span class="ab-txt"><b>${esc(b.titel)}</b><small>${esc(lohn)}</small></span><span class="ab-los">${auf ? tun : wann(href)}</span></button>` : '';
  }).join('');
  const rest = imSpiel.filter((b) => !HELDEN.some((h) => h[0] === b.href));
  const gruppen = [...new Set(rest.map((b) => b.gruppe))].map((g) =>
    `<h3 class="opt-h">${esc(g === 'Spiel' ? 'Mehr Events und Spiel' : g === 'Roblox' ? 'Galerie' : g)}</h3><div class="ab-liste">${rest.filter((b) => b.gruppe === g).map((b) =>
      `<button class="ab-karte" data-ab="${esc(b.href)}" type="button" ${istOffen(b.href) ? '' : 'disabled'} style="--c:${FARBE[g] || '#ffb02e'}"><b>${esc(b.titel)}</b><small>${esc(istOffen(b.href) ? b.eckdaten.slice(0, 2).join(' · ') : `Geschlossen, ${wann(b.href)}`)}</small></button>`).join('')}</div>`).join('');
  const da = MUENZEN.filter((m) => ab.muenzen[m.id]).length;
  const sammlung = `<h3 class="opt-h">Limitierte Münzen<small> ${da} von ${MUENZEN.length}</small></h3><div class="grid">${MUENZEN.map((m) => {
    const h = ab.muenzen[m.id];
    return `<div class="slot${h ? '' : ' unknown'}">${h?.nr ? `<span class="n">Nr. ${h.nr}</span>` : ''}${muenzBild(m, !!h)}<b>${h ? esc(m.name) : '???'}</b>${h?.mut ? `<span class="mt">${esc(MUTATION.name)}</span>` : ''}<small>Jadefest</small></div>`;
  }).join('')}</div>`;
  const sieg = ab.portal ? `<p class="note">Portal-Event: ${ab.portal.siege} ${ab.portal.siege === 1 ? 'Sieg' : 'Siege'}${ab.portal.wahl ? `, zuletzt gewählt: ${esc(ab.portal.wahl)}` : ''}</p>` : '';
  return `<div class="ab-helden">${helden}</div>${sammlung}${sieg}${gruppen}<p class="note">Was du in den Events schaffst, landet in deinem Spielstand. Jede Belohnung gibt es einmal. Events öffnen nur in ihrem Zeitraum.</p>`;
}

// ── Rahmen über dem Spiel ────────────────────────────────────────────────────

/** Öffnet einen Bereich (Adresse wie in `js/bereiche.js`) über dem Spiel. */
export function oeffne(href) {
  const b = imSpiel.find((x) => x.href === href);
  if (!b || rahmen) return;
  if (!istOffen(href)) { spiel.hinweis(`${b.titel} ist gerade geschlossen (${wann(href)})`, '#ffd23f'); return; }
  spiel.schliessen();
  spiel.pause(true);
  const el = document.createElement('section');
  el.className = 'ab-rahmen';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', b.titel);
  el.innerHTML = `<header><button class="btn red" type="button">Zurück ins Spiel</button><b>${spiel.esc(b.titel)}</b></header><div class="ab-laedt" role="status">${spiel.esc(b.titel)} lädt …</div>`;
  const f = document.createElement('iframe');
  f.title = b.titel;
  f.allow = 'autoplay; fullscreen; gamepad; clipboard-write';
  f.addEventListener('load', () => geladen(f, el));
  const url = new URL(href, WURZEL);
  if (href === 'muenzlabor/') url.searchParams.set('fest', offeneFeste(href).join(','));
  f.src = url.href;
  el.append(f);
  el.querySelector('button').onclick = zurueck;
  document.body.append(el);
  rahmen = { el, vorher: document.activeElement };
  el.querySelector('button').focus();
}

function geladen(f, el) {
  if (rahmen?.el !== el) return;
  let ort, doc;
  try { ort = f.contentWindow.location; doc = f.contentDocument; } catch { return; }
  // „Zur Startseite“ und Links in die Lobby führen zurück ins Spiel statt in ein zweites Spiel im Rahmen
  const pfad = ort.pathname.replace(/index\.html$/, '');
  if (pfad === WURZEL.pathname || pfad === new URL('lobby/', WURZEL).pathname) { zurueck(); return; }
  const stil = doc.createElement('style');
  stil.textContent = '.site-nav{display:none!important}';
  doc.head.append(stil);
  el.classList.add('da');
  f.focus();
}

export function zurueck() {
  if (!rahmen) return;
  const { el, vorher } = rahmen;
  rahmen = null;
  // Erst leeren: beendet Ton und 3D des Bereichs sofort
  el.querySelector('iframe').remove();
  el.remove();
  spiel.pause(false);
  if (vorher?.isConnected) vorher.focus();
  melden(abgleich());
}
export const offen = () => !!rahmen;

// ── Portal im Spawn ──────────────────────────────────────────────────────────

/** Sucht die Event-Baufläche: die flache Bodenplatte hinter dem Bereichs-Anker „event“ (wie im Spawn-Test der Event-Shops). */
function bauflaeche(parts) {
  const anker = parts.find((p) => p.name === 'Bereich_event');
  if (!anker) return null;
  const [ax, , az] = anker.pos, l = Math.hypot(ax, az), ux = ax / l, uz = az / l;
  let best = null, bd = 1e9;
  for (const p of parts) {
    if ((p.shape && p.shape !== 'Block') || p.size[1] > 0.6 || p.size[0] < 12 || p.size[2] < 12) continue;
    const dx = p.pos[0] - ax, dz = p.pos[2] - az, vor = dx * ux + dz * uz, seit = Math.abs(dz * ux - dx * uz);
    if (vor < 0 || vor > 45 || seit > 8) continue;
    const d = seit + Math.abs(vor - 22);
    if (d < bd) { bd = d; best = p; }
  }
  return best && { x: best.pos[0], y: best.pos[1] + best.size[1] / 2, z: best.pos[2], ux, uz };
}

/** Blendet das Schild „Hier kommt der nächste Event-Shop hin“ aus, dort steht jetzt das Portal. */
export function platzRaeumen(parts, hide) {
  const o = bauflaeche(parts);
  if (!o) return;
  parts.forEach((p, i) => { if (Math.hypot(p.pos[0] - o.x, p.pos[2] - o.z) < 14 && p.pos[1] > o.y + 0.5 && p.pos[1] < o.y + 9) hide[i] = 1; });
}

const WIRBEL = `uniform float t;varying vec2 v;void main(){vec2 p=v*2.-1.;float r=length(p),a=atan(p.y,p.x);
float s=.5+.5*sin(a*3.+r*9.-t*2.4),q=.5+.5*sin(a*5.-r*14.+t*1.7);
vec3 c=mix(vec3(.16,.05,.42),vec3(.62,.3,1.),s);c=mix(c,vec3(1.,.72,.2),q*q*.75*(1.-r*.5));c+=vec3(1.,.92,.7)*smoothstep(.45,0.,r)*.8;
gl_FragColor=vec4(c,smoothstep(1.,.9,r)*.96);}`;

/** Baut das Portal in die Spawn-Welt `w` und meldet es bei den übrigen Portalen an. */
export function portalBauen(w, parts) {
  const o = bauflaeche(parts), T = window.THREE;
  if (!o || !T) return;
  const g = new T.Group(), H = 8.6, R = 6.4;
  g.position.set(o.x, o.y, o.z);
  g.rotation.y = Math.atan2(-o.ux, -o.uz); // Vorderseite zur Mitte des Spawns
  const gold = new T.MeshStandardMaterial({ color: 0xffb82e, roughness: 0.35, metalness: 0.25 });
  const dunkel = new T.MeshStandardMaterial({ color: 0x35206b, roughness: 0.6 });
  const teil = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  teil(new T.TorusGeometry(R + 0.5, 0.95, 14, 48), dunkel, 0, H, 0);
  teil(new T.TorusGeometry(R + 0.5, 0.4, 10, 48), gold, 0, H, 0.75);
  teil(new T.TorusGeometry(R + 0.5, 0.4, 10, 48), gold, 0, H, -0.75);
  for (const s of [-1, 1]) teil(new T.BoxGeometry(2.6, 3.4, 3), dunkel, s * (R - 1), 1.7, 0);
  // Zwölf kleine Münzen wandern um den Ring
  const muenzen = new T.Group();
  muenzen.position.y = H;
  const mg = new T.CylinderGeometry(0.85, 0.85, 0.26, 24).rotateX(Math.PI / 2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, m = new T.Mesh(mg, gold); m.position.set(Math.cos(a) * (R + 2.3), Math.sin(a) * (R + 2.3), 0); muenzen.add(m); }
  g.add(muenzen);
  const mat = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: WIRBEL });
  teil(new T.CircleGeometry(R, 48), mat, 0, H, 0).castShadow = false;
  // Schild
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 200;
  const tafel = new T.CanvasTexture(cv);
  const malen = () => { const c = cv.getContext('2d'); c.clearRect(0, 0, 1024, 200); c.font = '700 150px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 34; c.strokeStyle = '#0d0a1a'; c.strokeText('Abenteuer', 512, 104); c.fillStyle = '#ffd23f'; c.fillText('Abenteuer', 512, 104); tafel.needsUpdate = true; };
  malen(); document.fonts?.ready.then(malen);
  const schild = new T.Sprite(new T.SpriteMaterial({ map: tafel, transparent: true, depthWrite: false }));
  schild.scale.set(17, 3.3, 1); schild.position.y = H + R + 5; g.add(schild);
  w.g.add(g);
  w.portals.push({ id: 'abenteuer', x: o.x, y: o.y + H, z: o.z, nx: -o.ux, nz: -o.uz, hh: R, nova: false });
  spiel.jedesBild((dt) => { if (g.parent?.parent && !spiel.ruhig()) { mat.uniforms.t.value += dt; muenzen.rotation.z += dt * 0.35; } });
}

// ── Start ────────────────────────────────────────────────────────────────────

export function starte(s) {
  spiel = s;
  // Ohne Verbindung gelten die zuletzt bekannten Zeiträume
  EZ.ladeZeiten().then((z) => { zeiten = z; if (s.stand()) nachladen(); }).catch(() => {});
  s.fenster.abenteuer = ['Abenteuer', fenster];
  document.addEventListener('click', (e) => {
    const k = e.target.closest('[data-ab],[data-abtitel]');
    if (!k) return;
    if (k.dataset.ab) { oeffne(k.dataset.ab); return; }
    const S = s.stand(), id = k.dataset.abtitel;
    S.abTitel = S.abTitel === id ? null : id;
    s.schilder(); s.neu();
  });
}
/** Nach dem Laden des Spielstands: was außerhalb der Lobby geschafft wurde, still übernehmen und kurz melden. */
export function nachladen() { const n = abgleich(); if (n.length) spiel.hinweis(`${n.length} ${n.length === 1 ? 'Belohnung' : 'Belohnungen'} aus Abenteuern gutgeschrieben`, '#ffd23f'); }
/** Für die News: Knopf nur, solange das Event läuft, sonst der Termin */
export const newsKnopf = (href, art = '') => (istOffen(href) ? `<button class="btn ${art} ab-los" data-ab="${href}" type="button">Jetzt spielen</button>` : `<p>Geschlossen, ${wann(href)}.</p>`);
