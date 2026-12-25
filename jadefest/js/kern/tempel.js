// Der Jadetempel: Siegeltor, fünf Gaben, Drachenritual
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as D from '../daten.js';
import * as R from './regeln.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import * as A from './aufgabe.js';
import * as F from './fenster.js';
import * as E from './enthuellung.js';
import * as Laufen from './laufen.js';
import { ziel } from './ziele.js';
import { S, frage, sperre, frei, beiAenderung } from './sitzung.js';

const C = B.C, V = B.V, RAD = .0174533, T = { sockel: {}, spiegel: [...D.SPIEGEL.start], strahlen: [], waechter: [...D.WAECHTERSTART], laeuft: false, gui: null, kristall: false, perle: false, rauch: false, quelle: null };
const hat = (id) => feld(S.stand.gaben, id) === true;
const oben = () => { const p = P.ich(); return p[2] < -100 && p[1] > 30; };

// ── Siegeltor ──
function torStellen(w) { P.gruppe('torL', [0, 0, 0, 0, w, 0]); P.gruppe('torR', [0, 0, 0, 0, -w, 0]); }
function siegelWeg() { for (let i = 0; i < 5; i++) P.gruppe(`siegel:${i + 1}`, [0, -60, 0, 0, 0, 0]); }
export function torOffen() { torStellen(104); siegelWeg(); P.gruppe('ketten', [0, -60, 0, 0, 0, 0]); P.sperre('tor', false); for (let i = 0; i < 5; i++) P.licht(24 + i, 1); P.licht(6, 1); P.licht(7, 1); }
export function* torZeremonie(danach) {
  const r = yield* frage('tor'); if (!r.ok) { P.ton('falsch'); K.hinweis(r.grund, '#ff6a4e'); return; } sperre(true); P.namenAn(false); const hoch = P.schirm().art === 'hoch'; P.kameraFahrt([0, 5.4, hoch ? -22 : -31], [0, 7.4, -56], 1.4, 'Sine', 56); P.versetze([0, 1, -44], 180); yield 1.5; const ich = P.ich();
  for (let i = 0; i < 5; i++) {
    const g = D.GEBER[i], z = P.punkt(`siegel${i + 1}`), d = P.ding('siegelscheibe', [ich[0], ich[1] + 4, ich[2]], 0, .3), s = i % 2 === 0 ? 1 : -1; P.dingFarbe(d, g.farbe); P.ton('hauch');
    P.animiere(.85, (t) => { const e = H.glatt(t / .85); P.dingSkala(d, .3 + e * .9); P.dingSetze(d, [H.zwischen(ich[0], z[0], e) + Math.sin(e * 3.14) * 6 * s, H.zwischen(ich[1] + 4, z[1], e) + Math.sin(e * 3.14) * 3.4, H.zwischen(ich[2], z[2] + .5, e)], 0, 0, (1 - e) * 360); }); yield .86;
    P.licht(24 + i, 1.6); P.puff([z[0], z[1], z[2] + .6], 'ring', 1, g.farbe); P.puff([z[0], z[1], z[2] + .6], 'gold', 24, g.farbe); P.puff([z[0], z[1], z[2] + .6], 'strich', 12, g.farbe); P.ton('siegel', { stufe: i }); P.wackel(.18 + i * .05, .3); P.dingWeg(d); yield .22;
  }
  // Die fünf Siegel wirbeln zusammen, die Ketten springen, das Tor geht auf
  yield .4; P.ton('wirbel'); P.animiere(1.15, (t) => { const e = H.glatt(t / 1.15), w = e * e * 9; for (let i = 0; i < 5; i++) { const z = P.punkt(`siegel${i + 1}`), a = (90 + i * 72) * RAD + w, r = 3.6 * (1 - e); P.gruppe(`siegel:${i + 1}`, [Math.cos(a) * r - z[0], 6.6 + Math.sin(a) * r - z[1], e * 1.2, 0, 0, w * 40]); } }, siegelWeg); yield 1.12;
  P.puff([0, 6.6, -53.6], 'welle', 1, '#ffd27a'); P.puff([0, 6.6, -53.6], 'strich', 30, '#8dffcb'); K.blitz('#fff0c0', .5, .5); P.ton('kette'); P.wackel(.4, .6); P.puff([0, 7, -54], 'gold', 60); P.animiere(1.1, (t) => { P.gruppe('ketten', [0, -t * t * 14, t * 1.6, t * 34, 0, 0]); }, () => { P.gruppe('ketten', [0, -60, 0, 0, 0, 0]); }); yield .7; P.ton('beben'); P.wackel(.5, 2.6); P.licht(7, 1); P.licht(6, 1); P.sperre('tor', false);
  P.animiere(3, (t) => { const e = H.glatt(t / 3); torStellen(104 * e); if (Math.random() < .3) P.puff([Math.random() * 12 - 6, 1.6, -56], 'staub', 3); }); yield 1.5;
  // Kamera fliegt durchs Tor und zwischen den roten Toren die Treppe hinauf
  P.zeigeIch(false); P.kameraFahrt([0, 6.4, -61], [0, 32, -118], 1.5, 'Quad', 62, 'In'); yield 1.5; P.kameraFahrt([0, 46.6, -138], [0, 50, -210], 4.2, 'Quad', 62, 'Out'); yield 1; P.ton('gong'); yield 2.3;
  yield* K.banner('Der Jadetempel', 'Finde fünf Gaben und wecke den Drachen', '龍', '#17a877', 2); P.zeigeIch(true); P.kameraFrei(1.2); yield 1; P.namenAn(true); sperre(false); if (danach) danach();
}

// ── Gaben ── eine Gabe erscheint, fliegt beim Berühren zu ihrem Sockel am Ritualkreis
function sockelStellen() { D.GABEN.forEach((g, i) => { const d = feld(T.sockel, g.id), an = hat(g.id); if (an && !d) { const p = P.punkt(`sockel${i + 1}`); H.setzeFeld(T.sockel, g.id, P.ding(`gabe:${g.id}`, p, 0, 1.1)); } else if (!an && d) { P.dingWeg(d); H.setzeFeld(T.sockel, g.id, null); } }); P.licht(23, R.gabenZahl(S.stand) >= 5 ? 1.1 : .15 + R.gabenZahl(S.stand) * .12); }
function* nimm(g, p, menge) {
  const r = yield* frage('gabe', { id: g.id, menge }); if (!r.ok) { K.hinweis(r.grund, '#ff6a4e'); P.ton('falsch'); return false; } P.ton('fanfare'); P.puff(p, 'gold', 40); P.puff(p, 'ring', 1, g.farbe); P.puff(p, 'jade', 30, g.farbe); E.jadeRegen(r.lohn); yield .3; yield* K.banner(g.name, `${r.anzahl} von 5 Gaben gefunden`, g.kanji, '#17a877', 1.1); if (r.anzahl >= 5) K.hinweis('Alle fünf Gaben liegen bereit. Geh zum Ritualkreis!', '#38f0a8'); return true;
}
// Gabe liegt an einem Ort, bis der Spieler sie berührt
function auslegen(g, p, solange = null, weg = null) {
  const d = P.ding(`gabe:${g.id}`, p, 0, 1.25), h = { an: true, bild: null }; P.puff([p[0], p[1] + 1.5, p[2]], 'jade', 30, g.farbe);
  h.bild = P.jedesBild(() => { const i = P.ich(); if (hat(g.id) || (solange && !solange())) { h.ende(); if (weg) weg(); } else if (frei() && H.abstand([i[0], i[1] + 2, i[2]], [p[0], p[1] + 1.5, p[2]]) < 5) { h.ende(); P.lauf(nimm(g, p, undefined)); } }); h.ende = () => { P.trenne(h.bild); P.dingWeg(d); }; return h;
}

// Mondspiegel: Strahl über vier drehbare Spiegel in den Kristall lenken
const spiegelOrt = (q, y = 0) => [D.SPIEGEL.mitte[0] + q[0], D.SPIEGEL.mitte[1] + D.SPIEGEL.hoehe + y, D.SPIEGEL.mitte[2] + q[1]];
function treffer(x, z, dx, dz) { // nächster Körper auf dem Strahl
  let b = null, m = 26; const pruefe = (q, r, art, nr) => { const ox = q[0] - x, oz = q[1] - z, l = ox * dx + oz * dz; if (l < .8 || l >= m) return; const a = Math.abs(ox * dz - oz * dx); if (a < r) { m = art === 'stein' ? l - r : l; b = { art, nr, p: q }; } };
  D.SPIEGEL.spiegel.forEach((q, i) => { pruefe(q, .9, 'spiegel', i); }); pruefe(D.SPIEGEL.ziel, D.SPIEGEL.kristall, 'ziel', 0); for (const s of D.SPIEGEL.stein) pruefe(s, s[2], 'stein', 0); return { b, m };
}
export function strahlWeg() { // Punkte des Mondstrahls; trifft = Kristall erreicht
  const l = [D.SPIEGEL.quelle]; let x = D.SPIEGEL.quelle[0], z = D.SPIEGEL.quelle[1], dx = 1, dz = 0;
  for (let n = 0; n < 7; n++) { const t = treffer(x, z, dx, dz), b = t.b; if (!b) { l.push([x + dx * t.m, z + dz * t.m]); return { l, trifft: false }; } if (b.art === 'stein') { l.push([x + dx * t.m, z + dz * t.m]); return { l, trifft: false }; } l.push(b.p); if (b.art === 'ziel') return { l, trifft: true }; const a = T.spiegel[b.nr] * 45 * RAD, nx = Math.sin(a), nz = Math.cos(a), s = dx * nx + dz * nz; if (s > -.1) return { l, trifft: false }; x = b.p[0]; z = b.p[1]; const rx = dx - 2 * s * nx, rz = dz - 2 * s * nz; dx = Math.abs(rx) < .01 ? 0 : rx; dz = Math.abs(rz) < .01 ? 0 : rz; }
  return { l, trifft: false };
}
function strahlZeichnen() {
  const w = strahlWeg(); for (let i = 0; i < 7; i++) { if (i < w.l.length - 1 && !hat('spiegel')) P.strahlSetze(T.strahlen[i], spiegelOrt(w.l[i]), spiegelOrt(w.l[i + 1])); else P.strahlSetze(T.strahlen[i], null, null); }
  P.licht(14, w.trifft || hat('spiegel') ? 1.6 : .2); if (w.trifft && !hat('spiegel') && !T.kristall) { T.kristall = true; const p = P.punkt('kristall'); P.ton('fanfare'); K.blitz('#cfe8ff', .4, .6); P.puff([p[0], p[1] + 2.4, p[2]], 'gold', 40, '#cfe8ff'); P.puff([p[0], p[1] + 2.4, p[2]], 'welle', 1, '#cfe8ff'); auslegen(D.GABEN[0], [p[0] - 3.4, p[1] - .8, p[2] + 2.6], null, () => { T.kristall = false; strahlZeichnen(); }); }
}
function spiegelBauen() {
  for (let i = 0; i < 7; i++) T.strahlen.push(P.strahl('#dcefff', .24)); D.SPIEGEL.spiegel.forEach((q, i) => { const n = `spiegel:${i + 1}`; P.gruppe(n, [0, 0, 0, 0, T.spiegel[i] * 45, 0]); const p = P.punkt(`spiegel${i + 1}`); let dreht = false; ziel([p[0], p[1] + 1, p[2]], 5.4, 'Spiegel drehen', () => { if (dreht) return; dreht = true; const von = T.spiegel[i]; T.spiegel[i] = von + 1; P.ton('ring', { stufe: i }); P.animiere(.3, (t) => { P.gruppe(n, [0, 0, 0, 0, (von + H.glatt(t / .3)) * 45, 0]); }, () => { dreht = false; strahlZeichnen(); }); }, () => !hat('spiegel') && !T.kristall); }); strahlZeichnen();
}
// Ewiger Weihrauch: Glocke schlagen, dem Rauch folgen, solange sie klingt
function* rauchlauf() {
  T.rauch = true; Laufen.verbiete(true); const w = H.einer(D.RAUCHWEGE), p = P.punkt('tempelglocke'), g = D.GABEN[2], pkt = w.map((q) => [q[0], H.oder(P.boden(q[0], q[1], 60), 40.2) + 1.2, q[1]]); P.ton('grossglocke'); P.wackel(.25, .5); P.puff([p[0], p[1] + 6, p[2]], 'welle', 1, '#ffd27a'); P.animiere(6, (t) => { P.gruppe('tempelglocke', [0, 0, 0, Math.sin(t * 3) * 11 * (1 - t / 6), 0, 0]); }, () => { P.gruppe('tempelglocke', null); });
  let l = 0; const laenge = [0]; for (let i = 1; i < pkt.length; i++) { l += H.abstand(pkt[i], pkt[i - 1]); laenge.push(l); } const dauer = l / 15 + 9, ort = (s) => { let i = 1; while (i < pkt.length - 1 && laenge[i] < s) i += 1; const e = H.klemme((s - laenge[i - 1]) / (laenge[i] - laenge[i - 1]), 0, 1), a = pkt[i - 1], b = pkt[i]; return [H.zwischen(a[0], b[0], e), H.zwischen(a[1], b[1], e) + Math.sin(s * .4) * .5, H.zwischen(a[2], b[2], e)]; };
  K.hinweis('Folge dem Rauch, solange die Glocke klingt!', g.farbe); let t = 0, n = 0, gong = 0, klar = false; const zuende = pkt[pkt.length - 1], h = auslegen(g, [zuende[0], zuende[1] - 1, zuende[2]], () => !klar); const gu = P.gui('Rauch', 8), art = P.schirm().art, unten = art === 'hoch' ? -290 : art === 'quer' ? -118 : -170, bal = B.balken(260, 14, V.goldRuhig, { Position: P.ud(.5, -130, 1, unten), Parent: gu }); B.text('Die Glocke klingt', 18, { Size: P.o(260, 22), Position: P.ud(.5, -130, 1, unten - 26), Font: 'dick', Parent: gu }, [B.strich(C.lack0, 2)]);
  while (t < dauer && !hat('rauch')) { const dt = yield 0; t += dt; n -= dt; gong -= dt; bal.setze(1 - t / dauer, .1); if (n <= 0) { n = .09; const kopf = Math.min(l, t * 26); P.puff(ort(kopf), 'weihrauch', 3); P.puff(ort(Math.random() * kopf), 'weihrauch', 2); if (kopf < l) P.puff(ort(kopf), 'gold', 2, '#ffd9a0'); } if (gong <= 0) { gong = 3; P.ton('grossglocke', { laut: .5 * (1 - t / dauer) + .1 }); } }
  P.weg(gu); klar = true; if (!hat('rauch')) { h.ende(); yield .1; if (!hat('rauch')) { K.hinweis('Der Rauch ist verweht. Schlag die Glocke noch einmal!', '#ff6a4e'); P.ton('hauch'); } } T.rauch = false; Laufen.verbiete(false);
}
// Mondwasser: Schale zum Kreis tragen, ohne zu verschütten
function* wasserTragen() {
  const g = D.GABEN[3], q = P.punkt('quelle'), m = P.punkt('kreis'), k = A.neu({ farbe: g.farbe, kanji: g.kanji }, { id: 'quelle', art: 'suche', titel: 'Mondwasser', kurz: 'Trag die Schale zum Ritualkreis. Renn nicht und spring nicht!' }, 0); T.quelle = k; k.zahl = 100; k.ziel = 100; S.quest = k; K.questAnzeige(); P.ton('platsch'); P.puff([q[0], q[1] + 2, q[2]], 'wasser', 20); P.traegt(true); A.rest(k, () => { P.traegt(false); }); const s = A.ding(k, 'gabe:quelle', q, 0, .8); A.schleichen(k); let voll = 100, alt = P.blick(), sprung = false, warnung = 0;
  A.bild(k, (dt) => { const p = P.ich(), a = P.blick() * RAD, v = P.tempo(); P.dingSetze(s, [p[0] + Math.sin(a) * 1.7, p[1] + 2.5, p[2] + Math.cos(a) * 1.7], Math.min(12, v * .5), P.blick(), Math.sin(P.jetzt() * 6) * v * .3); let weg = .35 + Math.max(0, v - 9.5) * 1.7; const dw = Math.abs(H.rest(P.blick() - alt + 180, 360) - 180) / Math.max(dt, .001); alt = P.blick(); if (dw > 260) weg += 6; if (!P.amBoden()) { if (!sprung) { sprung = true; voll -= 9; P.ton('platsch', { leise: true }); P.puff([p[0], p[1] + 3, p[2]], 'wasser', 14); } } else sprung = false; if (weg > 5) { warnung -= dt; if (warnung <= 0) { warnung = .5; P.puff([p[0] + Math.sin(a) * 1.7, p[1] + 3, p[2] + Math.cos(a) * 1.7], 'wasser', 6); P.ton('tropfen'); } }
    voll = Math.max(0, voll - weg * dt); k.zahl = Math.floor(voll); K.questWerte(); if (voll < g.mindest) A.beende(k, false, 'Zu viel verschüttet. Füll die Schale noch einmal!'); else if (H.flach(p, m) < 15.5) A.beende(k, true); });
  P.dingSkala(s, .8); K.hinweis('Der Lichtstrahl zeigt dir den Kreis. Geh langsam!', g.farbe); const licht = A.ding(k, 'lichtsaeule', m); P.dingFarbe(licht, g.farbe); while (!k.ende) yield 0; const p = P.ich(); A.raeume(k); S.quest = null; K.questAnzeige(); T.quelle = null; if (k.ok) yield* nimm(g, [p[0], p[1] + 2, p[2]], Math.floor(voll)); else { P.ton('falsch'); K.hinweis(k.grund, '#ff6a4e'); }
}
// Vier Wächter drehen
function waechterBauen() {
  const g = D.GABEN[4], NAMEN = ['Drache', 'Tiger', 'Phönix', 'Schildkröte']; for (let i = 0; i < 4; i++) { const n = `waechter:${i + 1}`, p = P.punkt(`waechter${i + 1}`); let dreht = false; P.gruppe(n, [0, 0, 0, 0, T.waechter[i] * 90, 0]); ziel([p[0], p[1] + 1, p[2]], 5.6, `${NAMEN[i]} drehen`, () => { if (dreht) return; dreht = true; const von = T.waechter[i]; T.waechter[i] = von + 1; P.ton('stein'); P.animiere(.7, (t) => { P.gruppe(n, [0, 0, 0, 0, (von + H.glatt(t / .7)) * 90, 0]); if (Math.random() < .2) P.puff([p[0], p[1] + 1, p[2] - 3], 'staub', 2); }, () => { dreht = false; waechterPruefen(); }); }, () => !hat('perle') && !T.perle); }
  const st = P.punkt('stele'); ziel([st[0], st[1] + 1, st[2]], 5, 'Inschrift lesen', () => { inschrift(g); });
}
function waechterPruefen() { if (T.perle || hat('perle') || !D.WAECHTERLOESUNG.every((x, i) => H.rest(T.waechter[i], 4) === x)) return; T.perle = true; P.licht(13, 1.6); P.ton('beben'); P.wackel(.4, 1); const p = P.punkt('stele'); for (let i = 0; i < 4; i++) { const q = P.punkt(`waechter${i + 1}`); P.puff([q[0], q[1] + 5, q[2] - 4], 'jade', 40); P.puff([q[0], q[1] + 5, q[2] - 4], 'ring', 1, '#38f0a8'); } P.spaeter(.8, () => { P.ton('fanfare'); auslegen(D.GABEN[4], [p[0], p[1], p[2] + 1.5], null, () => { T.perle = false; }); }); }
function inschrift(g) {
  F.auf('Inschrift der vier Wächter', '四', { gross: [720, 400], quer: [720, 350], hoch: [384, 460] }, (t, art) => { const hoch = art === 'hoch'; P.E('Frame', { Size: P.ud(1, -56, 1, -84), Position: P.o(28, 52), BackgroundColor3: C.weiss, BorderSizePixel: 0, Parent: t }, [B.ecke(12), B.verlauf(V.papier, 90), B.strich(C.goldD, 2), B.text(g.text, hoch ? 21 : 27, { Size: P.ud(1, -40, 1, -20), Position: P.o(20, 10), TextWrapped: true, LineHeight: 1.35, TextColor3: P.farbe('#2a1c30') })]); });
}

// Fünf Marken oben rechts: antippen zeigt den Hinweis zur Gabe
function anzeige() {
  P.leere(T.gui); const a = P.schirm(), an = S.stand.tor && oben() && !S.quest && frei(); T.gui.Visible = an; if (!an) return; const s = a.art === 'hoch' ? .82 : a.art === 'quer' ? .8 : 1; const kopf = H.klemme(Math.min(a.h / 760, a.b / 1080), .62, 1.15), tief = a.b / 2 - 16 - 352 * s < 150 * kopf ? 24 + 64 * kopf : 16; const l = P.E('Frame', { Size: P.o(352, 92), Position: a.art === 'hoch' ? P.ud(.5, 0, 0, 122 + a.oben) : P.ud(1, -16, 0, tief), AnchorPoint: a.art === 'hoch' ? P.v2(.5, 0) : P.v2(1, 0), BackgroundColor3: C.weiss, BackgroundTransparency: .06, BorderSizePixel: 0, Parent: T.gui }, [B.ecke(18), B.verlauf(V.lack, 90), B.strich(P.farbe('#38f0a8'), 2, .2), B.skaliert(s), B.text('Fünf Gaben', 22, { Size: P.ud(1, 0, 0, 24), Position: P.o(0, 4), Font: 'titel', TextColor3: C.goldH })]);
  D.GABEN.forEach((g, i) => { const da = hat(g.id), sk = B.skaliert(1), k = P.E('TextButton', { Name: g.id, Text: '', Size: P.o(56, 56), Position: P.o(16 + i * 66, 29), BackgroundTransparency: 1, BorderSizePixel: 0, AutoButtonColor: false, Parent: l }, [B.stempel(g.kanji, g.farbe, 52, da, { Position: P.o(2, 2) }), sk]); B.gefuehl(k, sk); P.klick(k, () => { K.hinweis(da ? `${g.name} liegt schon am Kreis.` : `${g.name}: ${g.kurz}`, g.farbe); if (!da) zeige(g); }); });
}
let saeule = null;
export function zeige(g) { const p = P.punkt(g.ort); if (saeule) P.dingWeg(saeule); const d = P.ding('lichtsaeule', [p[0], p[1], p[2]]); P.dingFarbe(d, g.farbe); saeule = d; P.ton('glitzer'); P.spaeter(12, () => { P.dingWeg(d); if (saeule === d) saeule = null; }); }

// ── Ritual ──
// Drachenruf: fünf Lichtringe ziehen sich zusammen. Wer im richtigen Moment tippt, ruft einen größeren Drachen.
function* drachenruf(m) {
  const g = P.gui('Drachenruf', 24), z = { tipp: false }, a = P.schirm(), gr = Math.min(a.b * .5, a.h * .42, 300), ort = P.ud(.5, 0, a.art === 'hoch' ? .455 : .415, 0), mitte = P.v2(.5, .5); let n = 0; const f = P.E('TextButton', { Name: 'Rufen', Text: '', Size: P.ud(1, 0, 1, 0), BackgroundTransparency: 1, BorderSizePixel: 0, AutoButtonColor: false, Parent: g }); P.klick(f, () => { z.tipp = true; }); const ta = P.aufTaste((t, an) => { if (an && (t === 'E' || t === 'Leer' || t === 'Ja')) z.tipp = true; });
  const sagt = B.text('Tippe, wenn sich die Ringe berühren!', a.art === 'gross' ? 30 : 22, { Size: P.ud(1, 0, 0, 40), Position: P.ud(0, 0, 1, a.art === 'hoch' ? -190 : -70), Font: 'dick', TextColor3: C.goldH, Parent: g }, [B.strich(C.lack0, 3)]); const fest = P.E('Frame', { Size: P.o(gr * .5, gr * .5), Position: ort, AnchorPoint: mitte, BackgroundTransparency: 1, BorderSizePixel: 0, Parent: g }, [B.kreis(), B.strich(C.goldH, 5, .1)]); yield 1;
  for (let i = 0; i < 5; i++) {
    const hex = D.GABEN[i].farbe, dauer = 1.15 - i * .11, r = P.E('Frame', { Size: P.o(gr * 1.7, gr * 1.7), Position: ort, AnchorPoint: mitte, BackgroundTransparency: 1, BorderSizePixel: 0, Parent: g }, [B.kreis(), B.strich(P.farbe(hex), 9, .05)]); P.ton('don'); z.tipp = false; let t = 0, wie = 0;
    while (t < dauer * 1.22 && wie === 0) { t += yield 0; const e = 1.7 - 1.2 * t / dauer; r.Size = P.o(gr * e, gr * e); if (z.tipp) wie = Math.abs(e - .5) < .13 ? 1 : -1; } P.weg(r);
    if (wie === 1) { n += 1; sagt.Text = i === 4 && n === 5 ? 'Perfekt! Der Drache hört dich.' : 'Getroffen!'; P.ton('siegel', { stufe: i }); K.blitz(hex, .22, .3); P.puff([m[0], m[1] + 8.4, m[2]], 'jade', 34, hex); P.puff([m[0], m[1] + 8.4, m[2]], 'ring', 1, hex); P.wackel(.15, .2); fest.BackgroundColor3 = P.farbe(hex); fest.BackgroundTransparency = .5; P.tween(fest, { BackgroundTransparency: 1 }, .35); } else { sagt.Text = wie === -1 ? 'Knapp daneben' : 'Zu spät'; P.ton('leise'); } yield .42;
  }
  yield .3; P.tasteWeg(ta); P.weg(g); return n;
}
const GLIEDER = 26;
function drachenbahn(t, m) { // Weg des Drachen: aus dem Boden, in Spiralen hinauf, Schleife, Sturz in die Münze
  const a = t * 1.75 + .6, r = 3 + 9.5 * H.glatt(t / 2.4) + 5 * H.glatt((t - 4) / 2.6), y = -12 + 26 * H.glatt(t / 3.6) + 13 * H.glatt((t - 2.6) / 3.4) - 6 * H.glatt((t - 6) / 1.6), p = [m[0] + Math.cos(a) * r, m[1] + y + Math.sin(t * 2.3) * 1.2, m[2] + Math.sin(a) * r], e = H.glatt((t - 7.4) / 2.2); return [H.zwischen(p[0], m[0], e), H.zwischen(p[1], m[1] + 8.4, e * e), H.zwischen(p[2], m[2], e)];
}
function* zeremonie(w) {
  const m = P.punkt('kreis'), hoch = P.schirm().art === 'hoch'; sperre(true); P.namenAn(false); P.versetze([m[0], m[1], m[2] + 12.5], 180); P.kameraFahrt([m[0] - 4, m[1] + 6.4, m[2] + (hoch ? 27 : 24)], [m[0], m[1] + 6, m[2]], 1.6, 'Sine', hoch ? 70 : 58); P.musik(4); P.licht(23, 1.4); P.ton('gong'); yield 1.2;
  const coin = P.ding(`muenze:${w.bild}`, [m[0], m[1] + 2, m[2]], 0, .1), farben = D.GABEN.map((g) => g.farbe), linien = farben.map((f) => P.strahl(f, .3)), mitte = [m[0], m[1] + 8.4, m[2]]; let z = 0; const dreh = P.jedesBild((dt) => { z += dt; const e = H.glatt(z / 1.8); P.dingSkala(coin, .1 + e * 1.15); P.dingSetze(coin, [m[0], m[1] + 2 + e * 6.4 + Math.sin(z * 1.6) * .2, m[2]], 0, z * 90, 0); }); yield 1.2;
  for (let i = 0; i < 5; i++) { const p = P.punkt(`sockel${i + 1}`), g = D.GABEN[i]; P.strahlSetze(linien[i], [p[0], p[1] + 1.8, p[2]], mitte); P.ton('siegel', { stufe: i }); P.puff([p[0], p[1] + 1.6, p[2]], 'jade', 24, g.farbe); P.puff([p[0], p[1] + 1.6, p[2]], 'ring', 1, g.farbe); P.wackel(.1 + i * .05, .3); yield .42; }
  const ruf = yield* drachenruf(m); K.hinweis(ruf >= 5 ? 'Alle fünf Rufe! Der große Drache erwacht.' : ruf >= 3 ? 'Der Drache hat dich gehört.' : 'Der Drache blinzelt verschlafen.', '#8dffcb');
  P.ton('beben'); P.wackel(.55, 2.4); K.blitz('#38f0a8', .3, .8); for (let i = 0; i < 5; i++) { P.puff([m[0], m[1] + .4, m[2]], 'welle', 1, '#8dffcb'); P.puff([m[0], m[1] + .4, m[2]], 'aufstieg', 26); yield .2; }
  const teile = []; for (let i = 0; i < GLIEDER; i++) { const art = i === 0 ? 'drachenkopf' : i === GLIEDER - 1 ? 'drachenschweif' : i === 4 || i === 15 ? 'drachenbein' : i % 2 === 0 ? 'drachenglied' : 'drachenglied2', gr = i === 0 ? .92 : 1.12 * (1 - Math.max(0, i - 10) / GLIEDER * .85); teile.push({ d: P.ding(art, [m[0], m[1] - 30, m[2]], 0, gr * (.92 + ruf * .045)), ab: i * .088 + (i > 0 ? .06 : 0), weg: false }); } let t = 0; P.ton('bruell');
  P.kameraFahrt([m[0] - 5, m[1] + 5, m[2] + 30], [m[0], m[1] + (hoch ? 12 : 13), m[2]], 4.2, 'Sine', hoch ? 86 : 66); const flug = P.jedesBild((dt) => { t += dt; for (const x of teile) { const u = t - x.ab; if (x.weg) continue; if (u >= 9.6) { x.weg = true; P.dingZeige(x.d, false); P.puff(mitte, 'jade', 10); continue; } if (u > 0) P.dingBlick(x.d, drachenbahn(u, m), drachenbahn(u + .05, m), Math.sin(u * 2) * 14); } if (t > .2 && t < 9 && Math.random() < dt * 20) P.puff(drachenbahn(t, m), 'jade', 4); });
  yield 4.3; P.ton('bruell', { hoehe: 1.15 }); P.wackel(.4, .8); P.kameraFahrt([m[0] + 1, m[1] + 7, m[2] + (hoch ? 29 : 24)], [m[0], m[1] + 10.5, m[2]], 3.2, 'Sine', hoch ? 80 : 62); yield 3.1; P.kameraFahrt([m[0], m[1] + 8.4, m[2] + (hoch ? 17 : 12)], mitte, 1.9, 'Quad', 54, 'In'); yield 1.8; P.ton('donner'); P.wackel(.8, 1.6); K.blitz('#eafff6', 1, 1); for (let i = 0; i < 9; i++) { P.puff(mitte, 'jade', 30); P.puff(mitte, 'strich', 10, '#8dffcb'); yield .26; }
  P.trenne(flug); P.trenne(dreh); for (const x of teile) P.dingWeg(x.d); for (const l of linien) P.strahlWeg(l); P.puff(mitte, 'gold', 90); P.puff(mitte, 'welle', 1, '#ffd27a'); K.blitz('#ffffff', 1, 1.2); yield .3; P.lauf(aufraeumen(coin));
}
function* aufraeumen(coin) { yield 1; P.dingWeg(coin); }
export function* ritual() {
  if (T.laeuft) return; if (!R.ritualFrei(S.stand, S.tag)) { K.hinweis('Der Drache schläft. Morgen kannst du ihn wieder rufen.', '#8dffcb'); P.ton('hauch'); return; } if (R.gabenZahl(S.stand) < 5) { const f = D.GABEN.find((g) => !hat(g.id)); K.hinweis(f ? `Es fehlt noch: ${f.name}. ${f.kurz}` : 'Es fehlen noch Gaben.', '#ffd27a'); P.ton('falsch'); return; }
  T.laeuft = true; const r = yield* frage('liste'); let w = null, aus = false; if (!r.ok || r.liste.length === 0) { K.hinweis('Du hast noch keine Münze für das Ritual.', '#ff6a4e'); T.laeuft = false; return; } F.muenzwahl(r.liste, (m) => { w = m; }, () => { aus = true; }); while (!w && !aus) yield 0; if (!w) { T.laeuft = false; return; }
  yield .2; const e = yield* frage('ritual', { muenze: w.key }); if (!e.ok) { K.hinweis(e.grund, '#ff6a4e'); T.laeuft = false; return; }
  yield* zeremonie(w); yield* E.mutationZeigen(w, e.mutiert); if (e.geheim) yield* E.neueMuenze(e.geheim, true); P.kameraFrei(0); P.namenAn(true); P.musik(3); sperre(false); T.spiegel = [...D.SPIEGEL.start]; T.waechter = [...D.WAECHTERSTART]; P.licht(13, .4); for (let i = 0; i < 4; i++) { P.gruppe(`spiegel:${i + 1}`, [0, 0, 0, 0, T.spiegel[i] * 45, 0]); P.gruppe(`waechter:${i + 1}`, [0, 0, 0, 0, T.waechter[i] * 90, 0]); } T.kristall = false; T.perle = false; strahlZeichnen(); schuppeLegen(); yield .5; if (e.lohn > 0) E.jadeRegen(e.lohn); yield* K.banner('Das Ritual ist vollbracht', 'Der Drache schläft wieder. Morgen darfst du ihn erneut rufen.', '龍', '#17a877', 2.2); T.laeuft = false;
}
let schuppe = null;
function schuppeLegen() { if (hat('schuppe') || schuppe) return; const p = P.punkt('nest'); schuppe = auslegen(D.GABEN[1], [p[0], p[1] - .2, p[2]], null, () => { schuppe = null; }); }

// Alles im Tempel vorbereiten (einmal beim Start)
export function bau() {
  T.gui = P.gui('Gaben', 6); let t = 0; P.jedesBild((dt) => { t -= dt; if (t <= 0) { t = .5; const an = S.stand.tor && oben() && !S.quest && frei(); if (T.gui.Visible !== an || T.neu) { T.neu = false; anzeige(); } } }); P.beiGroesse(() => { T.neu = true; }); beiAenderung(() => { T.neu = true; sockelStellen(); if (hat('spiegel')) strahlZeichnen(); schuppeLegen(); }); P.licht(13, .4); P.licht(14, .2); spiegelBauen(); waechterBauen(); schuppeLegen(); sockelStellen();
  const g = P.punkt('tempelglocke'); ziel([g[0], g[1] + 1, g[2] + 3], 9, 'Tempelglocke schlagen', () => { P.lauf(rauchlauf()); }, () => !T.rauch && !hat('rauch') && !S.quest); const q = P.punkt('quelle'); ziel([q[0], q[1] + 1, q[2]], 7, 'Schale füllen', () => { P.lauf(wasserTragen()); }, () => !T.quelle && !hat('quelle') && !S.quest); const m = P.punkt('kreis:vor'); ziel([m[0], m[1] + 1, m[2]], 9, 'Ritual beginnen', () => { P.lauf(ritual()); }, () => S.stand.tor && !T.laeuft && !S.quest);
}
