// Macht aus den Bauplänen der Vorschau Roblox-Instanzen: Jedes Bauteil wird ein Part oder WedgePart an seinem Platz,
// Laternen bekommen ein PointLight, Funken einen ParticleEmitter, Schriftzüge ein SurfaceGui.
//
// Was sich im Spiel bewegt oder schalten lässt, trägt Attribute, die die Luau-Module lesen:
//   G = Nummer der bewegten Gruppe (ab 1) · L = Lichtgruppe (an Lampen, PointLights und ParticleEmittern) · Fest = Licht behält seine Farbe
import { cf, mul, mische, kurve, wuerfel, Bauplan, strecke } from '../bau.js';
import { MATERIAL as STOFF, TEXTUREN } from '../stoffe.js';
import { eig as e, MATERIAL, SEITE } from './rbxmx.js';
import { Physik } from '../spiel/physik.js';
import { ORTE } from '../daten.js';

const { max, min, abs, round, hypot, cos, sin, sqrt, PI } = Math;
export const WELTPLATZ = [-9000, 301.6, -9000]; // weit weg vom übrigen Spiel; die Wasserlinie liegt so auf dem Raster des Terrains
const KLEINSTES = 0.05, SCHATTEN_AB = 0.75;

// ── Aussehen ──
const leuchtet = (t) => t.mat === 'neon' || t.mat === 'papier';
export function aussehen(t) {
  const s = STOFF[t.mat] || STOFF.glatt, glut = t.glut ?? (leuchtet(t) ? 1 : 0);
  if (leuchtet(t)) {
    if (t.licht == null && glut < .35) return { farbe: t.farbe, material: t.mat === 'papier' ? 'Fabric' : 'SmoothPlastic', refl: 0, hell: false };
    return { farbe: glut > 1 ? mische(t.farbe, '#ffffff', min(.35, (glut - 1) * .5)) : mische('#000000', t.farbe, .55 + .45 * glut), material: 'Neon', refl: 0, hell: true };
  }
  if (glut >= .8) return { farbe: mische('#000000', t.farbe, .8), material: 'Neon', refl: 0, hell: true };
  return { farbe: glut ? mische(t.farbe, '#ffffff', glut * .18) : t.farbe, material: s.rbx, refl: s.refl || 0, hell: false };
}
const merkmal = new Map(); // gleiche Attribute kommen tausendfach vor
function merkmale(werte) {
  const k = JSON.stringify(werte); if (k === '{}') return '';
  if (!merkmal.has(k)) merkmal.set(k, e.attribute(werte)); return merkmal.get(k);
}
const FORM = { b: 1, k: 0, z: 2, e: 1 };

// ── Einzelne Instanzen ── s = Schreiber, basis = Verschiebung des ganzen Modells
export function schreibeTeil(s, t, basis, { welt = true, innen = null } = {}) {
  const a = aussehen(t), g = t.g.map((v) => max(KLEINSTES, abs(v))), keil = t.form === 'w', fest = !!t.koll && t.gruppe < 0, p = [];
  if (t.name) p.push(e.text('Name', t.name));
  const w = {}; if (t.gruppe >= 0) w.G = t.gruppe + 1; if (welt && t.licht != null) w.L = t.licht; p.push(merkmale(w));
  p.push(e.an('Anchored', true), e.wahl('BottomSurface', 0), e.lage('CFrame', mul(basis, t.cf)));
  if (!fest) p.push(e.an('CanCollide', false), e.an('CanQuery', false)); p.push(e.an('CanTouch', false));
  if (t.schatten === false || max(...g) <= SCHATTEN_AB || t.t || a.hell || t.mat === 'wolke') p.push(e.an('CastShadow', false));
  p.push(e.farbe8('Color3uint8', a.farbe), e.wahl('Material', MATERIAL[a.material])); if (a.refl) p.push(e.zahl('Reflectance', a.refl));
  p.push(e.wahl('TopSurface', 0)); if (t.t) p.push(e.zahl('Transparency', t.t)); if (!keil && FORM[t.form] !== 1) p.push(e.wahl('shape', FORM[t.form])); p.push(e.vektor3('size', g));
  s.ding(keil ? 'WedgePart' : 'Part', p, t.form === 'e' || innen ? () => { if (t.form === 'e') s.ding('SpecialMesh', [e.wahl('MeshType', 3)]); if (innen) innen(); } : null);
}
// Unsichtbarer Träger für Licht, Funken, Schrift und Halt
export function schreibeTraeger(s, name, c, g, innen, { G = 0, fest = false, form = 1, ref } = {}) {
  s.ding('Part', [e.text('Name', name), merkmale(G ? { G } : {}), e.an('Anchored', true), e.wahl('BottomSurface', 0), e.lage('CFrame', c), ...(fest ? [] : [e.an('CanCollide', false), e.an('CanQuery', false)]), e.an('CanTouch', false), e.an('CastShadow', false),
    e.wahl('Material', MATERIAL.SmoothPlastic), e.wahl('TopSurface', 0), e.zahl('Transparency', 1), ...(form !== 1 ? [e.wahl('shape', form)] : []), e.vektor3('size', g.map((v) => max(KLEINSTES, v)))], innen, ref);
}
function schreibeLicht(s, l, welt) {
  s.ding('PointLight', [merkmale({ ...(welt ? { L: l.gruppe } : {}), ...(l.farbe === '#ffc890' ? { Fest: true } : {}) }), e.zahl('Brightness', l.kraft * 1.25), e.farbe('Color', l.farbe), e.zahl('Range', min(60, l.weite))]);
}
const HELL = (o) => (o.LightEmission ?? 1) > .5;
export function schreibeFunken(s, o, welt) {
  const p = []; if (o.name) p.push(e.text('Name', o.name)); if (welt) p.push(merkmale({ L: o.licht ?? 0 }));
  if (o.Acceleration) p.push(e.vektor3('Acceleration', o.Acceleration));
  p.push(e.farbfolge('Color', o.Color || '#ffffff')); if (o.Drag) p.push(e.zahl('Drag', o.Drag)); if (o.EmissionDirection && o.EmissionDirection !== 'Top') p.push(e.wahl('EmissionDirection', SEITE[o.EmissionDirection])); if (o.Enabled === false) p.push(e.an('Enabled', false));
  p.push(e.bereich('Lifetime', o.Lifetime ?? 1.5), e.zahl('LightEmission', o.LightEmission ?? 1), e.zahl('LightInfluence', HELL(o) ? 0 : 1), e.zahl('Rate', o.Rate ?? 10), e.bereich('RotSpeed', o.RotSpeed ?? 0), e.bereich('Rotation', o.Rotation ?? [0, 360]));
  if (o.rund) { p.push(e.wahl('Shape', 3)); if (o.rund === 'rand') p.push(e.wahl('ShapeStyle', 1)); }
  p.push(e.folge('Size', o.Size ?? 1), e.bereich('Speed', o.Speed ?? 2), e.vektor2('SpreadAngle', o.SpreadAngle || [0, 0]), e.inhalt('Texture', (TEXTUREN[o.Texture || 'schein'] || TEXTUREN.schein)[1]), e.folge('Transparency', o.Transparency ?? 0)); if (o.ZOffset) p.push(e.zahl('ZOffset', o.ZOffset));
  s.ding('ParticleEmitter', p);
}
const FAMILIE = { kanji: ['rbxasset://fonts/families/SourceSansPro.json', 700], titel: ['rbxasset://fonts/families/Fondamento.json', 400] };
// Schriftzug auf einer Fläche. Roblox zeichnet Zeichen höchstens 100 Pixel groß, darum richtet sich die Auflösung nach der Zeichengröße.
export function schreibeSchild(s, q, basis) {
  const z = [...q.text], hoch = q.art === 'kanji' && q.h > q.b * 1.4 && z.length > 1, zeichen = hoch ? min(q.b, q.h / z.length) : q.h, dichte = round(max(10, min(120, 96 / zeichen)));
  const [familie, dicke] = FAMILIE[q.art] || FAMILIE.titel, c = mul(mul(basis, q.cf), cf(0, 0, -.015));
  schreibeTraeger(s, 'Schrift', c, [q.b, q.h, .05], () => s.ding('SurfaceGui', [e.wahl('Face', SEITE.Back), e.zahl('LightInfluence', .7), e.zahl('MaxDistance', 280), e.zahl('PixelsPerStud', dichte), e.wahl('SizingMode', 1)], () =>
    s.ding('TextLabel', [e.zahl('BackgroundTransparency', 1), e.schrift('FontFace', familie, dicke), e.udim2('Size', [1, 0, 1, 0]), e.text('Text', hoch ? z.join('\n') : q.text), e.farbe('TextColor3', q.farbe), e.an('TextScaled', true)])), { G: q.gruppe >= 0 ? q.gruppe + 1 : 0 });
}

// ── Ein ganzer Bauplan ── Teile nach Ordnern, Lichter an die Lampe, zu der sie gehören
export function schreibePlan(s, plan, basis, { welt = true } = {}) {
  const wurzel = { teile: [], extra: [], ordner: new Map() };
  const zu = (pfad) => { let k = wurzel; if (pfad) for (const n of pfad.split('/')) { if (!k.ordner.has(n)) k.ordner.set(n, { teile: [], extra: [], ordner: new Map() }); k = k.ordner.get(n); } return k; };
  // nächstes Teil derselben Gruppe in der Nähe eines Lichts
  const R = 1.5, raster = new Map(), feld = (x, y, z) => `${Math.floor(x / R)},${Math.floor(y / R)},${Math.floor(z / R)}`, an = new Map(); let lose = 0;
  if (plan.lichter.length) for (const t of plan.teile) if (!t.nurVorschau) { const k = feld(t.cf[0], t.cf[1], t.cf[2]); let l = raster.get(k); if (!l) raster.set(k, l = []); l.push(t); }
  for (const l of plan.lichter) {
    let best = null, weit = .32; const [x, y, z] = l.p;
    for (const i of [-R, 0, R]) for (const j of [-R, 0, R]) for (const k of [-R, 0, R]) for (const t of raster.get(feld(x + i, y + j, z + k)) || []) { const d = hypot(t.cf[0] - x, t.cf[1] - y, t.cf[2] - z); if (t.gruppe === l.bewegt && d < weit) { best = t; weit = d; } }
    if (best) { if (!an.has(best)) an.set(best, []); an.get(best).push(l); }
    else { lose++; zu(welt ? 'Lampen' : '').extra.push(() => schreibeTraeger(s, 'Lampe', mul(basis, cf(x, y, z)), [.2, .2, .2], () => schreibeLicht(s, l, welt), { G: l.bewegt >= 0 ? l.bewegt + 1 : 0 })); }
  }
  for (const t of plan.teile) if (!t.nurVorschau) zu(t.pfad).teile.push(t);
  for (const q of plan.schilder) zu(q.pfad).extra.push(() => schreibeSchild(s, q, basis));
  for (const o of plan.partikel) zu(o.pfad).extra.push(() => schreibeTraeger(s, 'Funken', mul(basis, o.cf), o.g, () => schreibeFunken(s, o, welt), { G: o.gruppe >= 0 ? o.gruppe + 1 : 0 }));
  const geh = (k) => {
    for (const t of k.teile) { const l = an.get(t); schreibeTeil(s, t, basis, { welt, innen: l ? () => l.forEach((x) => schreibeLicht(s, x, welt)) : null }); }
    for (const f of k.extra) f();
    for (const [n, o] of k.ordner) s.ding('Folder', [e.text('Name', n)], () => geh(o));
  };
  geh(wurzel); return { lose };
}

// ── Wasser, Wolken, Halt ── gibt es nur im Export; die Vorschau zeichnet sie mit eigenen Shadern
const WASSER = '#2f8f96', GISCHT = '#e9fbff';
function flussGlas(b, w) {
  // Fluss aus Glas: damit man ihn in Studio sieht. Im Spiel ersetzt ihn der Server durch echtes Wasser.
  const P = kurve(w.punkte, 4), ufer = P.map((p, i) => { const a = P[max(0, i - 1)], c = P[min(P.length - 1, i + 1)], dx = c[0] - a[0], dz = c[1] - a[1], l = hypot(dx, dz) || 1, h = p[2] / 2; return [[p[0] - dz / l * h, w.y, p[1] + dx / l * h], [p[0] + dz / l * h, w.y, p[1] - dx / l * h]]; });
  for (let i = 1; i < ufer.length; i++) b.viereck(ufer[i - 1][0], ufer[i - 1][1], ufer[i][1], ufer[i][0], .3, WASSER, 'wasser', { t: .35 });
}
function fall(b, w) {
  // Vorhang aus Glasstreifen entlang der Fallkurve, davor hellere Strähnen, dazu fallende Tropfen und Gischt
  const nah = hypot(w.x, w.z + 40) < 175, n = nah ? 7 : 5, weg = (t) => [w.y1 + (w.y0 - w.y1) * t ** 1.25, w.vor * (1 - (1 - t) ** 2)];
  b.an(w.x, 0, w.z, w.ry, () => {
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, [y0, v0] = weg(t0), [y1, v1] = weg(t1), q = strecke([0, y1, v1], [0, y0, v0], [0, 0, 1]), breit = w.b * (1 + (t0 + t1) / 2 * .12);
      b.teil('b', q.cf, breit, .22, q.l + .12, '#a9dfe6', 'wasser', { t: .42 });
      if (nah) for (const [x, d, f] of [[-.36, .1, 0], [-.12, .16, 1], [.17, .12, 0], [.38, .08, 1]]) if ((i + f) % 2 === 0 || i > n - 3) b.teil('b', mul(q.cf, cf(x * breit, .14, 0)), breit * d, .08, q.l + .12, GISCHT, 'glatt', { t: .35 + .1 * f });
    }
    const [yu, vu] = weg(1), hoehe = w.y1 - w.y0, dauer = min(2.2, sqrt(2 * hoehe / 40));
    b.funken(0, w.y1 - .3, .5, { Texture: 'schein', Rate: nah ? 26 : 6, Lifetime: [dauer * .8, dauer], Speed: [0, 1.5], SpreadAngle: [20, 20], Size: [[0, nah ? 1 : 2], [1, nah ? 1.9 : 3.4]], Color: GISCHT, Transparency: [[0, .55], [.8, .6], [1, 1]], LightEmission: .25, Acceleration: [w.vor * sin(w.ry * PI / 180) * .9, -40, w.vor * cos(w.ry * PI / 180) * .9], flaeche: [w.b * .9, .2, .4] });
    if (yu > -40) b.funken(0, yu + .3, vu, { Texture: 'rauch', Rate: nah ? 16 : 5, Lifetime: [1.2, 2.4], Speed: [2, 5], SpreadAngle: [55, 55], Size: [[0, 1.6], [1, 5.5]], Color: '#f2fdff', Transparency: [[0, .55], [1, 1]], LightEmission: .2, RotSpeed: [-40, 40], flaeche: [w.b, .3, 2] });
  });
}
function wolkenmeer(b) {
  const z = wuerfel(4711);
  for (const x of [-1, 1]) for (const q of [-1, 1]) b.block(x * 1000, -112, q * 1000 - 40, 2000, 6, 2000, '#e6ebf5', 'wolke');
  for (let i = 0; i < 104; i++) {
    const r = 90 + 1700 * sqrt((i + .4) / 104), a = i * 2.39996, g = 130 + r * .24 + z() * 90;
    b.oval(cos(a) * r, -90 - z() * 14 + min(8, r * .008), -40 + sin(a) * r, g * 1.5, g * (.2 + z() * .1), g * 1.12, i % 3 ? '#ffffff' : '#f1f3fb', 'wolke', { ry: z() * 180 });
  }
}
export function beiwerk(plan) {
  const b = new Bauplan('Beiwerk', 5), S = { koll: false, schatten: false };
  b.mit(S, () => {
    b.ordner('Fluss', () => plan.wasser.filter((w) => w.art === 'fluss').forEach((w) => flussGlas(b, w)));
    b.ordner('Wasser', () => plan.wasser.forEach((w) => { if (w.art === 'teich') b.zyl(w.x, w.y - .1, w.z, w.rx * 2, .2, '#3aa0a4', 'wasser', { t: .4 }); else if (w.art === 'fall') fall(b, w); }));
    b.ordner('Wolkenmeer', () => wolkenmeer(b));
  });
  return b;
}
// Oberste Ordner, die in Roblox erst laden, wenn man in die Nähe kommt
export const LAENDER = ['Bambuswald', 'Quellenberg', 'Burg'];
const landVon = (pfad) => { const n = (pfad || '').split('/')[0]; return LAENDER.includes(n) ? n : null; };
const figuren = (plan) => plan.gruppen.filter((g) => g.eltern < 0 && g.name && g.name.endsWith(':wurzel'));

// ── Festwelt ── als Modell „Welt“; der Drehpunkt ist das unsichtbare Teil „Ursprung“ (Nullpunkt der Koordinaten)
export function schreibeWelt(s, plan) {
  const basis = cf(...WELTPLATZ), ursprung = s.kennung();
  const teil = (land) => { const nur = (l) => l.filter((o) => landVon(o.pfad) === land).map((o) => land ? { ...o, pfad: o.pfad.slice(land.length + 1) } : o); return { ...plan, teile: nur(plan.teile), schilder: nur(plan.schilder), partikel: nur(plan.partikel), lichter: nur(plan.lichter) }; };
  // „Dorf“ lädt für jeden Gast ganz (PersistentPerPlayer), die großen Gebiete kommen und gehen mit der Entfernung
  s.ding('Model', [e.text('Name', 'Welt'), e.bezug('PrimaryPart', ursprung)], () => {
    s.ding('Model', [e.text('Name', 'Dorf'), e.wahl('ModelStreamingMode', 3)], () => {
      schreibeTraeger(s, 'Ursprung', basis, [1, 1, 1], null, { ref: ursprung });
      schreibePlan(s, teil(null), basis);
      schreibePlan(s, beiwerk(plan), basis);
      // Figuren bewegen sich und sind darum durchlässig; ein unsichtbarer Zylinder hält die Spieler auf Abstand
      s.ding('Folder', [e.text('Name', 'Halt')], () => { for (const g of figuren(plan)) { const d = g.name[0] === 'p' ? 3 : 2.3; schreibeTraeger(s, 'Halt', mul(basis, mul(g.cf, cf(0, 2.7, 0, 0, 0, 90))), [5.4, d, d], null, { fest: true, form: 2 }); } });
    });
    for (const land of LAENDER) s.ding('Model', [e.text('Name', land)], () => schreibePlan(s, teil(land), basis));
  });
}
// Bewegte Dinge (Fundstücke, Gegner, Münzen …) als Modelle um den Nullpunkt
export function schreibeVorlagen(s, plaene) {
  for (const [name, plan] of plaene) s.ding('Model', [e.text('Name', name)], () => schreibePlan(s, { ...plan, teile: plan.teile.map((t) => ({ ...t, pfad: '' })), partikel: plan.partikel.map((t) => ({ ...t, pfad: '' })), schilder: plan.schilder.map((t) => ({ ...t, pfad: '' })) }, cf(), { welt: false }));
}

// ── Daten für die Luau-Module ──
const rund = (v, n) => { const k = 10 ** n, x = round(v * k) / k; return x === 0 ? 0 : x; };
export const gruppenDaten = (plan) => plan.gruppen.map((g) => {
  const w = {}; for (const [k, v] of Object.entries(g.w)) if (k !== 'name' && v !== undefined && v !== null) w[k] = typeof v === 'number' ? rund(v, 4) : v;
  return { cf: g.cf.map((v, i) => rund(v, i < 3 ? 4 : 6)), art: g.art, ...(Object.keys(w).length ? { w } : {}), ...(g.eltern >= 0 ? { eltern: g.eltern + 1 } : {}), ...(g.name ? { name: g.name } : {}) };
});
export function weltDaten(plan) {
  const p = new Physik(plan), orte = {}, punkte = {}, fluss = plan.wasser.find((w) => w.art === 'fluss');
  for (const g of figuren(plan)) { const d = g.name[0] === 'p' ? 3 : 2.3; p.neu('z', mul(g.cf, cf(0, 2.7, 0, 0, 0, 90)), [5.4, d, d]); }
  // Orte der Suchen: Höhe wird wie in der Vorschau am Boden gemessen
  for (const [id, l] of Object.entries(ORTE)) orte[id] = l.map((q) => { const b = p.boden(q[0], q[1], q[3] ?? 7, -14); return [q[0], rund((b ? b.y : 0) + q[2], 3), q[1]]; });
  for (const [n, q] of Object.entries(plan.punkte)) punkte[n] = [...q.p.map((v) => rund(v, 3)), rund(q.ry, 2)];
  return { gruppen: gruppenDaten(plan), punkte, orte, wasser: { y: fluss.y, punkte: kurve(fluss.punkte, 6).map((q) => q.map((v) => rund(v, 2))) } };
}

