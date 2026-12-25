// Drei Quests der Hüter: Irrlichtjagd im Bambuswald, Geysire am Quellenberg, Duell im Burghof
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import * as D from '../daten.js';
import * as K from './kopf.js';
import * as A from './aufgabe.js';
import * as Z from './ziele.js';
import * as Laufen from './laufen.js';
import * as R from './regeln.js';
import { S, sperre } from './sitzung.js';

const RAD = .0174533;

// ── Kohaku: Irrlichtjagd ── hinterher sprinten; teilt sich das Licht, ist nur das mit dem Goldstaub echt
export function* jagd(k) {
  const n = D.WALDPFAD.length, o = H.reihe(n, (i) => { const p = P.ort('jagd', i); return [p[0], p[1] + 3.2, p[2]]; }), start = [o[0][0], o[0][1] - 3.2, o[0][2]], TEIL = [5, 10, n - 1];
  sperre(true); yield* K.tueren(true, '竹'); P.versetze(start, 168); P.kameraHinter(168); A.rest(k, () => { P.musik(R.lied(S.stand)); }); const w = A.ding(k, 'irrlicht', o[1]); yield .2; yield* K.tueren(false);
  k.ziel = 3; k.zeit = k.q.zeit; k.dauer = k.q.zeit; K.questAnzeige(); yield* K.zaehle('#7dffb0'); sperre(false); P.ton('wirbel'); P.musik(4);
  // Das Irrlicht läuft s Studs die Strecke entlang und wartet, wenn der Spieler zu weit weg ist
  const lang = [0]; for (let i = 1; i < n; i++) lang.push(lang[i - 1] + H.abstand(o[i], o[i - 1]));
  const ort = (s) => { let i = 1; while (i < n - 1 && lang[i] < s) i += 1; const e = H.klemme((s - lang[i - 1]) / (lang[i] - lang[i - 1]), 0, 1); return [H.zwischen(o[i - 1][0], o[i][0], e), H.zwischen(o[i - 1][1], o[i][1], e), H.zwischen(o[i - 1][2], o[i][2], e)]; };
  let s = lang[1] * .5, naechster = 1, staub = 0, sek = 0, t = 0, anzeige = 0;
  const uhr = (dt) => { k.zeit -= dt; anzeige -= dt; if (anzeige <= 0) { anzeige = .1; K.questWerte(); } if (k.zeit < 6 && Math.ceil(k.zeit) !== sek) { sek = Math.ceil(k.zeit); P.ton('uhrtick'); } if (k.zeit <= 0) A.beende(k, false, `Das Irrlicht ist im Nebel verschwunden. Du hast es ${k.zahl}-mal gefangen.`); };
  for (let runde = 0; runde < 3; runde++) {
    const halt = lang[TEIL[runde]]; let p = ort(s);
    while (!k.ende) { // laufen
      const dt = yield 0; t += dt; uhr(dt); const ich = P.ich(); p = ort(s); const ab = H.flach(ich, p), v = ab > 52 ? 6 : ab > 30 ? 20 : ab < 12 ? 44 : 31; s = Math.min(halt, s + v * dt); p = ort(s); P.dingSetze(w, [p[0] + Math.sin(t * 5) * .8, p[1] + Math.sin(t * 7) * .7, p[2] + Math.cos(t * 4.3) * .8], 0, t * 90, 0); staub -= dt; if (staub <= 0) { staub = .06; P.puff(p, 'jade', 2, '#7dffb0'); if (Math.random() < .25) P.puff(p, 'gold', 1); }
      if (naechster < n && H.flach(ich, o[naechster]) < 17) { naechster += 1; k.zeit = Math.min(k.q.zeit + 6, k.zeit + k.q.plus); k.dauer = Math.max(k.dauer, k.zeit); P.ton('glitzer'); P.puff([ich[0], ich[1] + 2, ich[2]], 'jade', 10); }
      if (s >= halt && ab < 21) break;
    }
    if (k.ende) return; naechster = Math.max(naechster, TEIL[runde] + 1);
    // teilen: drei Lichter kreisen, eins ist echt
    const m = o[TEIL[runde]], echt = Math.floor(Math.random() * 3), l = []; P.dingZeige(w, false); P.ton('entdeckt'); P.puff(m, 'welle', 1, '#7dffb0'); P.puff(m, 'jade', 40); K.hinweis('Es teilt sich! Fang das Licht mit dem Goldstaub.', '#ffd27a'); for (let i = 0; i < 3; i++) l.push({ d: A.ding(k, 'irrlicht', m), an: true, p: m, a: i * 2.0944 }); let auf = 0, dreh = 1, wechsel = 1.4, gefangen = false, starr = 0;
    while (!k.ende && !gefangen) {
      const dt = yield 0; t += dt; auf = Math.min(1, auf + dt * 1.4); starr -= dt; uhr(dt); wechsel -= dt; if (wechsel <= 0) { wechsel = 1.1 + Math.random() * 1.3; dreh = -dreh; } staub -= dt; const puffen = staub <= 0; if (puffen) staub = .11; const ich = P.ich();
      l.forEach((x, i) => {
        if (!x.an) return; x.a += dt * dreh * (1.7 + runde * .45 + i * .13); const r = (6.6 + Math.sin(t * 1.7 + i * 2) * 2.2) * auf; x.p = [m[0] + Math.cos(x.a) * r, m[1] + Math.sin(t * 4 + i) * .5 - .4, m[2] + Math.sin(x.a) * r]; P.dingSetze(x.d, x.p, 0, t * 120, 0); if (puffen) P.puff(x.p, i === echt ? 'gold' : 'jade', i === echt ? 3 : 2, i === echt ? null : '#7dffb0');
        if (auf >= 1 && starr <= 0 && !gefangen && !k.ende && H.abstand([ich[0], ich[1] + 2.6, ich[2]], x.p) < 3.6) {
          if (i === echt) { gefangen = true; k.zahl += 1; k.zeit = Math.min(k.q.zeit + 8, k.zeit + 5); P.ton('fund', { stufe: k.zahl * 2 }); P.puff(x.p, 'gold', 50); P.puff(x.p, 'stern', 10); P.puff(x.p, 'ring', 1, '#7dffb0'); K.blitz('#7dffb0', .2, .3); K.questWerte(); }
          else { x.an = false; starr = .7; P.dingZeige(x.d, false); k.zeit -= k.q.strafe; P.ton('falsch'); P.puff(x.p, 'rauch', 18); K.blitz('#6a7090', .3, .4); P.wackel(.25, .25); K.hinweis(`Nur ein Trugbild! ${k.q.strafe} Sekunden weg.`, '#ff6a4e'); K.questWerte(); }
        }
      });
    }
    for (const x of l) P.dingZeige(x.d, false); if (k.ende) return;
    if (runde < 2) { K.hinweis(runde === 0 ? 'Gefangen! Es rutscht dir durch die Finger, hinterher!' : 'Noch ein letztes Mal!', '#7dffb0'); P.dingZeige(w, true); s = Math.min(lang[n - 1], halt + 16); }
  }
  yield* A.warte(k, .4); A.beende(k, true);
}

// ── Haruko: Tanz der Geysire ── auf dem Ring stehen, hochfliegen, in der Luft zur Felssäule lenken
export function* lilien(k) {
  const n = k.q.ziel, o = H.reihe(n, (i) => P.ort('lilien', i)), q = H.reihe(n, (i) => P.punkt(`geysir:${i + 1}`)), da = H.reihe(n, () => false), d = o.map((p) => A.ding(k, 'dampflilie', p, 0, 1.15)), ring = q.map((p) => A.ding(k, 'geysirring', [p[0], p[1] + .25, p[2]])), G = H.reihe(n, (i) => ({ t: i * .8, stufe: 0, saeule: null, flog: false }));
  K.hinweis('Stell dich auf einen leuchtenden Ring und warte auf den Ausbruch.', '#ffb07a'); A.hilfe(k, o, da); let tipp = false;
  A.bild(k, (dt) => {
    const ich = P.ich(); for (let i = 0; i < n; i++) {
      const g = G[i], p = q[i], ab = H.flach(ich, p); g.t += dt; if (da[i]) { if (g.stufe !== 9) { g.stufe = 9; P.dingFarbe(ring[i], '#6a7a8a'); P.dingWeg(g.saeule); g.saeule = null; } continue; }
      // Ablauf: ruhig, brodelt, Ausbruch
      if (g.stufe === 0 && g.t > 2.2) { g.stufe = 1; P.dingFarbe(ring[i], '#ffb04a'); if (ab < 40) P.ton('beben', { leise: true }); }
      else if (g.stufe === 1) { if (ab < 70 && Math.random() < dt * 14) P.puff([p[0], p[1] + .4, p[2]], 'blasen', 3); if (ab < 5 && Math.random() < dt * 10) P.wackel(.06, .1); if (g.t > 4) { g.stufe = 2; g.flog = false; P.dingFarbe(ring[i], '#ff5a3a'); if (ab < 160) { g.saeule = P.ding('dampfsaeule', p); P.puff([p[0], p[1] + 1, p[2]], 'wasser', 40); P.puff([p[0], p[1] + .4, p[2]], 'ring', 1, '#dff8ff'); if (ab < 60) P.ton('platsch'); } } }
      else if (g.stufe === 2) { if (!g.flog && ab < 3.9 && ich[1] < p[1] + 6) { g.flog = true; const hoehe = Math.max(16, o[i][1] - ich[1] + 5.5 + Math.max(0, H.flach(p, o[i]) - 9) * 1.6); P.stoss([0, Math.sqrt(2 * 196.2 * hoehe), 0]); P.ton('wirbel'); P.wackel(.3, .4); P.puff([ich[0], ich[1] + 1, ich[2]], 'strich', 14); if (!tipp) { tipp = true; K.hinweis('Lenk in der Luft zur Felssäule!', '#ffd27a'); } } if (g.t > 5.1) { g.t = 0; g.stufe = 0; P.dingFarbe(ring[i], '#9fe8ff'); P.dingWeg(g.saeule); g.saeule = null; } }
      if (H.abstand([ich[0], ich[1] + 2.4, ich[2]], o[i]) < 4.4) { da[i] = true; P.dingWeg(d[i]); A.fund(k, i, [o[i][0], o[i][1] + 1, o[i][2]], '#ffb07a'); if (k.zahl === n - 1) K.hinweis('Nur noch eine Lilie!', '#ffd27a'); }
    }
  });
  A.rest(k, () => { for (const g of G) P.dingWeg(g.saeule); }); while (!k.ende) { if (k.zahl >= n) { yield .35; if (k.zahl >= n) A.beende(k, true); } yield 0; }
}

// ── Takemori: Duell mit der Geisterrüstung ── ausweichen, springen, zuschlagen, wenn sie kniet
export function* duell(k) {
  const M = P.punkt('arena'), WEIT = 21, b = { p: [M[0], M[1], M[2] - 9], ry: 0, hoehe: 0, arm: -40, neig: 0, schlaf: false, hell: 0 }, z = { schutz: 0, schlag: 0, ziel: null, stufe: 0 }; const GR = 1.55;
  sperre(true); yield* K.tueren(true, '将'); P.versetze([M[0], M[1], M[2] + 13], 180); P.kameraHinter(180); A.ohneSprint(k); Laufen.tempo(22); P.halte('katana'); const boss = A.ding(k, 'geisterruestung', b.p, 0, GR); P.licht(15, 1.1); P.musik(4);
  A.rest(k, () => { Laufen.tempo(18); P.halte(null); P.licht(15, .75); P.musik(R.lied(S.stand)); if (z.ziel) Z.zielWeg(z.ziel); }); yield .2; yield* K.tueren(false);
  k.leben = k.q.leben; k.lebenMax = k.q.leben; k.ziel = k.q.treffer; K.questAnzeige(); P.ton('bruell', { hoehe: .7 }); P.wackel(.4, .8); P.puff([b.p[0], b.p[1] + 4, b.p[2]], 'welle', 1, '#5ab8ff'); yield* K.zaehle('#ff5a4a'); sperre(false);
  const drauf = () => { const i = P.ich(); return [i[0], i[1], i[2]]; }, phase = () => k.zahl >= 6 ? 2 : k.zahl >= 3 ? 1 : 0;
  // Figur bewegen: schweben, zum Spieler drehen, Arm und Oberkörper
  A.bild(k, (dt) => {
    const i = P.ich(); z.schutz -= dt; z.schlag -= dt; b.hell = Math.max(0, b.hell - dt * 3); if (!b.schlaf) { const w = Math.atan2(i[0] - b.p[0], i[2] - b.p[2]) / RAD, d = H.rest(w - b.ry + 180, 360) - 180; b.ry += d * Math.min(1, dt * 5); } const schweb = b.schlaf ? 0 : .5 + Math.sin(P.jetzt() * 2.2) * .3; P.dingSetze(boss, [b.p[0], b.p[1] + schweb + b.hoehe - b.neig * .02, b.p[2]], b.neig, b.ry, 0); P.dingGruppe(boss, 'geist:armR', [0, 0, 0, b.arm + 40, 0, 0]); P.dingSkala(boss, GR * (1 + b.hell * .08));
    if (H.flach(i, M) > WEIT + 5) { const a = Math.atan2(M[0] - i[0], M[2] - i[2]); P.versetze([M[0] - Math.sin(a) * (WEIT - 3), M[1] + .4, M[2] - Math.cos(a) * (WEIT - 3)], a / RAD); K.hinweis('Der Kreis hält dich fest.', '#5ab8ff'); P.ton('hauch'); }
  });
  const getroffen = (von) => { // Treffer am Spieler
    if (z.schutz > 0 || k.ende) return; z.schutz = 1.3; k.leben -= 1; K.questWerte(); P.ton('falsch'); P.wackel(.5, .4); K.blitz('#d8352a', .45, .5); const i = P.ich(), a = Math.atan2(i[0] - von[0], i[2] - von[2]); P.puff([i[0], i[1] + 2.5, i[2]], 'feuer', 16); P.stoss([Math.sin(a) * 26, 34, Math.cos(a) * 26]); if (k.leben <= 0) A.beende(k, false, 'Die Rüstung hat dich bezwungen. Achte auf das rote Licht!');
  };
  const arm = (nach, dauer) => { const von = b.arm; P.animiere(dauer, (t) => { b.arm = H.zwischen(von, nach, H.glatt(t / dauer)); }); };
  const einschlag = (p, r) => { P.puff([p[0], p[1] + .6, p[2]], 'feuer', 16); P.puff([p[0], p[1] + .4, p[2]], 'staub', 14); P.puff([p[0], p[1] + .5, p[2]], 'ring', 1, '#ff6a4a'); P.ton('don'); P.wackel(.2, .2); const i = P.ich(); if (H.flach(i, p) < r && i[1] < p[1] + 5) getroffen(p); };
  // Rote Kreise: erst wachsen sie, dann schlägt es ein
  const kreis = (p, r, dauer) => { const w = P.ding('warnkreis', [p[0], M[1] + .2, p[2]], 0, .1), f = P.ding('warnkreis', [p[0], M[1] + .14, p[2]], 0, r), c = [p[0], M[1], p[2]]; let da = true; const weg = () => { if (!da) return; da = false; P.dingWeg(w); P.dingWeg(f); }; A.rest(k, weg); P.animiere(dauer, (t) => { if (da) P.dingSkala(w, Math.max(.1, r * t / dauer)); }, () => { if (!da) return; weg(); if (!k.ende) einschlag(c, r); }); };
  const drin = (x, y) => { const l = H.hypot(x - M[0], y - M[2]), f = l > WEIT - 2 ? (WEIT - 2) / l : 1; return [M[0] + (x - M[0]) * f, M[1], M[2] + (y - M[2]) * f]; };
  const ringwelle = (tempo) => { // läuft nach außen; wer nicht springt, wird getroffen
    const c = [b.p[0], M[1] + .3, b.p[2]], w = P.ding('stosswelle', c, 0, 1); let r = 1, traf = false, weg = false; A.rest(k, () => { if (!weg) P.dingWeg(w); }); const dauer = 40 / tempo; P.ton('beben'); P.wackel(.45, .4); P.puff([c[0], c[1] + .4, c[2]], 'staub', 24); P.puff([c[0], c[1] + 1, c[2]], 'strich', 20, '#8fd8ff');
    P.animiere(dauer, (t) => { if (weg) return; r = 1 + t * tempo; P.dingSkala(w, r); const i = P.ich(), ab = H.flach(i, c); if (!traf && !k.ende && Math.abs(ab - r) < 1.3 && i[1] < M[1] + 1.7) { traf = true; getroffen(c); } }, () => { weg = true; P.dingWeg(w); });
  };
  const flug = function* (nach, dauer, hoch) { const von = b.p; let t = 0; while (t < dauer && !k.ende) { t += yield 0; const e = Math.min(1, t / dauer), g = H.glatt(e); b.p = [H.zwischen(von[0], nach[0], g), M[1], H.zwischen(von[2], nach[2], g)]; b.hoehe = Math.sin(e * 3.1416) * hoch; } b.hoehe = 0; };
  const T = [1.05, .88, .74];
  const hieb = function* () { arm(-150, .3); const i = drauf(); kreis(drin(i[0], i[2]), 5.4, T[phase()]); yield* A.warte(k, T[phase()] - .16); arm(10, .14); P.ton('schwert'); yield* A.warte(k, .55); arm(-40, .3); };
  const welle = function* () { const i = drauf(), a = Math.atan2(b.p[0] - i[0], b.p[2] - i[2]), nach = drin(i[0] + Math.sin(a) * 7, i[2] + Math.cos(a) * 7); arm(-160, .4); P.ton('hauch'); yield* flug(nach, .85, 9); arm(20, .1); const mal = phase() + 1; for (let j = 0; j < mal; j++) { if (k.ende) return; ringwelle(19 + phase() * 2); yield* A.warte(k, .78); } arm(-40, .3); yield* A.warte(k, .5); };
  const regen = function* () { arm(-170, .4); P.ton('wirbel'); P.puff([b.p[0], b.p[1] + 8, b.p[2]], 'strich', 24, '#ff6a4a'); const mal = 5 + phase() * 2; for (let j = 0; j < mal; j++) { if (k.ende) return; const i = drauf(), nah = j % 2 === 0, w = Math.random() * 6.2832, r = nah ? 0 : 4 + Math.random() * 8; kreis(drin(i[0] + Math.cos(w) * r, i[2] + Math.sin(w) * r), 4.1, T[phase()] + .1); yield* A.warte(k, .36 - phase() * .04); } yield* A.warte(k, T[phase()] + .2); arm(-40, .3); };
  const sturm = function* () { // rast in gerader Linie durch den Kreis
    const i = drauf(), a = Math.atan2(i[0] - b.p[0], i[2] - b.p[2]), sx = Math.sin(a), sz = Math.cos(a), von = b.p, nach = drin(von[0] + sx * 40, von[2] + sz * 40), w = P.ding('warnbahn', [von[0] + sx * 21, M[1] + .1, von[2] + sz * 21], a / RAD); let da = true; A.rest(k, () => { if (da) P.dingWeg(w); }); b.schlaf = true; b.ry = a / RAD; arm(-120, .3); P.ton('hauch'); yield* A.warte(k, T[phase()] - .05); da = false; P.dingWeg(w); if (k.ende) return; P.ton('schwert'); arm(0, .1); let t = 0, traf = false;
    while (t < .34 && !k.ende) { t += yield 0; const e = Math.min(1, t / .34); b.p = [H.zwischen(von[0], nach[0], e), M[1], H.zwischen(von[2], nach[2], e)]; P.puff([b.p[0], b.p[1] + 3, b.p[2]], 'strich', 4, '#5ab8ff'); const p = P.ich(), dx = p[0] - von[0], dz = p[2] - von[2], quer = Math.abs(dx * sz - dz * sx); if (!traf && quer < 3.4 && H.flach(p, b.p) < 6 && p[1] < M[1] + 6) { traf = true; getroffen([b.p[0] - sx * 3, b.p[1], b.p[2] - sz * 3]); } } b.schlaf = false; arm(-40, .3); yield* A.warte(k, .55);
  };
  const knien = function* () {
    b.schlaf = true; const dauer = [4.2, 3.7, 3.3][phase()]; let t = 0, mal = 0; P.ton('klack'); P.dingFarbe(boss, '#ffe08a'); P.puff([b.p[0], b.p[1] + 5, b.p[2]], 'rauch', 16); const r = A.ding(k, 'zielkreis', [b.p[0], M[1] + .15, b.p[2]], 0, 1.5); P.dingFarbe(r, '#8dffcb'); K.hinweis('Sie kniet! Lauf hin und schlag zu!', '#8dffcb');
    z.ziel = Z.ziel([b.p[0], b.p[1] + 1, b.p[2]], 9, 'Zuschlagen', () => { if (z.schlag > 0 || k.ende || mal >= 2) return; z.schlag = .55; mal += 1; k.zahl += 1; b.hell = 1; P.geste('schlag'); P.ton('schwert'); P.puff([b.p[0], b.p[1] + 4, b.p[2]], 'strich', 26); P.puff([b.p[0], b.p[1] + 4, b.p[2]], 'gold', 30); P.puff([b.p[0], b.p[1] + 4, b.p[2]], 'ring', 1, '#8dffcb'); P.wackel(.35, .3); K.blitz('#ffffff', .25, .2); K.questWerte(); if (k.zahl === k.ziel - 1) K.hinweis('Nur noch ein Treffer!', '#ffd27a'); });
    while (t < dauer && !k.ende && mal < 2 && k.zahl < k.ziel) { t += yield 0; b.neig = 26 * Math.min(1, t * 5); b.hoehe = -1.5 * Math.min(1, t * 5); } if (z.ziel) Z.zielWeg(z.ziel); z.ziel = null; P.dingWeg(r); yield* A.warte(k, .3); b.neig = 0; b.hoehe = 0; b.schlaf = false; P.dingFarbe(boss, '#5ab8ff');
    if (k.zahl < k.ziel && !k.ende) { P.ton('bruell', { hoehe: .8 }); P.licht(15, 1.1 + phase() * .4); const c = b.p, i = P.ich(); if (H.flach(i, c) < 9) { const a = Math.atan2(i[0] - c[0], i[2] - c[2]); P.stoss([Math.sin(a) * 34, 30, Math.cos(a) * 34]); } P.puff([c[0], c[1] + 3, c[2]], 'welle', 1, '#5ab8ff'); yield* A.warte(k, .8); }
  };
  const folge = [hieb, welle, sturm, regen]; let nr = 0; yield* A.warte(k, .5);
  while (!k.ende && k.zahl < k.ziel) { const mal = 2 + phase(); for (let j = 0; j < mal; j++) { if (k.ende) break; const f = folge[nr % 4]; nr += 1; yield* f(); yield* A.warte(k, .35 - phase() * .1); } if (!k.ende) yield* knien(); }
  if (k.ende) return; // Sieg: Die Rüstung verneigt sich und löst sich auf
  b.schlaf = true; P.ton('gong'); P.animiere(.8, (t) => { b.neig = 34 * H.glatt(t / .8); }); yield* A.warte(k, 1.1); for (let i = 0; i < 6; i++) { P.puff([b.p[0], b.p[1] + 1 + i, b.p[2]], 'jade', 16, '#8fd8ff'); P.puff([b.p[0], b.p[1] + 1 + i, b.p[2]], 'gold', 10); yield .1; } P.dingZeige(boss, false); P.puff([b.p[0], b.p[1] + 4, b.p[2]], 'welle', 1, '#8fd8ff'); A.beende(k, true);
}
