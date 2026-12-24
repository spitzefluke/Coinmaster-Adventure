// Fünf Suchen: Glühwürmchen, Klingensplitter, Flussperlen, Geisterglocken, Fuchsfeuer
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import * as A from './aufgabe.js';

const orte = (id, n) => H.reihe(n, (i) => P.ort(id, i));

// ── Akari: Glühwürmchen ── wer rennt, verscheucht sie
export function* lichter(k) {
  const o = orte('lichter', k.q.ziel), da = H.reihe(k.q.ziel, () => false); k.ziel = k.q.ziel; A.schleichen(k); A.hilfe(k, o, da);
  const w = o.map((p, i) => ({ d: A.ding(k, 'gluehwurm', p), p: [...p], z: [...p], f: 0, w: i * 1.7 })); let hinweisAb = 0;
  A.bild(k, (dt) => {
    const ich = P.ich(), t = P.jetzt(), schnell = P.tempo() > 11; const mich = [ich[0], ich[1] + 3, ich[2]];
    w.forEach((x, i) => {
      if (da[i]) return; const q = o[i], ab = H.abstand(mich, x.p); x.w += dt; if (x.f > 0) x.f -= dt;
      if (x.f <= 0 && ab < 13 && schnell) { x.f = 4.2; const a = Math.atan2(q[0] - ich[0], q[2] - ich[2]); x.z = [q[0] + Math.sin(a) * 9, q[1] + 9, q[2] + Math.cos(a) * 9]; P.ton('flucht'); P.puff(x.p, 'stern', 5, '#ffd75a'); if (t > hinweisAb) { hinweisAb = t + 6; K.hinweis('Es ist geflohen! Geh langsam mit „Schleichen“.', '#ff8a3a'); } }
      const ziel = x.f > .8 ? x.z : [q[0] + Math.sin(x.w * .7) * 2.2, q[1] + Math.sin(x.w * 1.3) * .6, q[2] + Math.cos(x.w * .9) * 2.2], s = Math.min(1, dt * (x.f > .8 ? 3.2 : 1.6)); const alt = x.p; x.p = [alt[0] + (ziel[0] - alt[0]) * s, alt[1] + (ziel[1] - alt[1]) * s, alt[2] + (ziel[2] - alt[2]) * s];
      P.dingSetze(x.d, x.p, 0, Math.atan2(x.p[0] - alt[0], x.p[2] - alt[2]) * 57.3, 0); if (x.f <= 0 && ab < 3.9) { da[i] = true; P.dingZeige(x.d, false); P.dingFunken(x.d, false); A.fund(k, i, x.p, k.g.farbe); }
    });
  });
  while (!k.ende) { if (k.zahl >= k.ziel) A.beende(k, true); yield 0; }
}
// ── Hayato: Splitter ── blitzen alle paar Sekunden kurz auf
export function* scherben(k) {
  const o = orte('scherben', k.q.ziel), da = H.reihe(k.q.ziel, () => false); k.ziel = k.q.ziel; A.hilfe(k, o, da); const w = o.map((p, i) => ({ d: A.ding(k, 'splitter', p, i * 67), p, t: 1 + i * .7 }));
  A.bild(k, (dt) => { const ich = P.ich(); w.forEach((x, i) => { if (da[i]) return; x.t -= dt; const ab = H.abstand(ich, x.p); if (x.t <= 0) { x.t = 4; P.puff([x.p[0], x.p[1] + .8, x.p[2]], 'glanz', 1); if (ab < 70) P.ton('glitzer', { laut: 1 - ab / 75 }); } if (ab < 4.6) { da[i] = true; P.dingZeige(x.d, false); A.fund(k, i, x.p, k.g.farbe); } }); });
  while (!k.ende) { if (k.zahl >= k.ziel) A.beende(k, true); yield 0; }
}
// ── Nami: Perlen ── Blasen steigen über ihnen auf
export function* perlen(k) {
  const o = orte('perlen', k.q.ziel), da = H.reihe(k.q.ziel, () => false); k.ziel = k.q.ziel; A.hilfe(k, o, da); const w = o.map((p, i) => ({ d: A.ding(k, 'perle', p, i * 51), p, t: i * .3 }));
  A.bild(k, (dt) => { const ich = P.ich(); w.forEach((x, i) => { if (da[i]) return; x.t -= dt; if (x.t <= 0) { x.t = 1.1; P.puff([x.p[0], x.p[1] + 1.2, x.p[2]], 'blasen', 5); } if (H.flach(ich, x.p) < 4.4 && Math.abs(ich[1] - x.p[1]) < 7) { da[i] = true; P.dingZeige(x.d, false); P.puff(x.p, 'wasser', 14); A.fund(k, i, x.p, k.g.farbe); } }); });
  while (!k.ende) { if (k.zahl >= k.ziel) A.beende(k, true); yield 0; }
}
// ── Genji: Geisterglocken ── unsichtbar, bis man davorsteht; der Klang wird schneller, je näher man ist
export function* glocken(k) {
  const o = orte('glocken', k.q.ziel), da = H.reihe(k.q.ziel, () => false); k.ziel = k.q.ziel; A.hilfe(k, o, da); const w = o.map((p) => { const d = A.ding(k, 'geisterglocke', p, 0, .01); return { d, p, s: 0 }; }); let t = 0;
  A.bild(k, (dt) => {
    const ich = P.ich(); let m = 1e9; w.forEach((x, i) => { if (da[i]) return; const ab = H.abstand([ich[0], ich[1] + 3, ich[2]], x.p); if (ab < m) m = ab; const z = ab < 10 ? 1 : 0; x.s += (z - x.s) * Math.min(1, dt * 7); P.dingSkala(x.d, x.s * 1.25); P.dingFunken(x.d, x.s > .3); if (ab < 5) { da[i] = true; P.dingZeige(x.d, false); P.dingFunken(x.d, false); P.ton('glocke', { hz: 880 }); A.fund(k, i, x.p, k.g.farbe); } });
    t -= dt; if (t <= 0 && m < 1e8) { const n = H.klemme(m / 70, 0, 1); t = .16 + n * 2.1; P.ton('geisterglocke', { laut: 1 - n * .78, hoehe: 1.5 - n * .7 }); k.text = m < 12 ? 'Heiß! Sie ist direkt vor dir.' : m < 26 ? 'Sehr warm …' : m < 45 ? 'Warm. Der Klang wird schneller.' : m < 75 ? 'Kühl. Du hörst sie nur leise.' : 'Kalt. Lauf ein Stück weiter.'; K.questWerte(); }
  });
  while (!k.ende) { if (k.zahl >= k.ziel) A.beende(k, true); yield 0; }
}
// ── Yumi: neun Fuchsfeuer ── nur im Geisterblick zu sehen, der Kraft kostet
export function* schwaenze(k) {
  const o = orte('schwaenze', k.q.ziel), da = H.reihe(k.q.ziel, () => false); k.ziel = k.q.ziel; A.hilfe(k, o, da); let kraft = 100, balken = null; const w = o.map((p) => { const d = A.ding(k, 'fuchsfeuer', p); P.dingZeige(d, false); P.dingFunken(d, false); return { d, p }; });
  const an = { an: false, schalter: null }; an.schalter = A.schalter(k, '眼', 'Geisterblick', 'Q', '#b07cff', (x) => { if (x && kraft < 12) { P.spaeter(0, () => { an.schalter.setze(false); }); K.hinweis('Dein Geisterblick muss sich erst erholen.', '#b07cff'); return; } an.an = x; P.geist(x ? 1 : 0); P.ton(x ? 'geist' : 'geistaus'); w.forEach((q, i) => { P.dingZeige(q.d, x && !da[i]); P.dingFunken(q.d, x && !da[i]); }); });
  A.rest(k, () => { P.geist(0); }); const g = A.gui(k, 'Kraft', 8), s = P.schirm(), sk = s.art === 'hoch' ? .9 : 1; balken = B.balken(260 * sk, 18, P.verlauf([[0, '#e6d0ff'], [1, '#8a4ae0']]), { Position: P.ud(.5, -130 * sk, 1, -124), Parent: g }); B.text('Geisterblick', 17, { Size: P.o(260 * sk, 20), Position: P.ud(.5, -130 * sk, 1, -148), Font: 'dick', TextColor3: P.farbe('#e6d0ff'), Parent: g }, [B.strich(B.C.lack0, 2)]);
  A.bild(k, (dt) => {
    kraft = H.klemme(kraft + (an.an ? -k.q.verbrauch : k.q.erholung) * dt, 0, 100); balken.setze(kraft / 100, .1); if (an.an && kraft <= 0) { an.schalter.setze(false); K.hinweis('Der Geisterblick ist erschöpft.', '#b07cff'); }
    if (an.an) { const ich = P.ich(); w.forEach((x, i) => { if (!da[i] && H.abstand([ich[0], ich[1] + 2, ich[2]], x.p) < 5) { da[i] = true; P.dingZeige(x.d, false); P.dingFunken(x.d, false); P.puff(x.p, 'fuchs', 26); A.fund(k, i, x.p, k.g.farbe); } }); }
  });
  yield .6; if (!k.ende) K.hinweis(P.schirm().touch ? 'Tippe auf „Geisterblick“ und schau dich um.' : 'Drück Q für den Geisterblick und schau dich um.', '#b07cff'); while (!k.ende) { if (k.zahl >= k.ziel) A.beende(k, true); yield 0; }
}
