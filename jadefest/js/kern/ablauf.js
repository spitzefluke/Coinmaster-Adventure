// Der rote Faden: Ankunft, Gespräche, Quests, Fortschritt, Licht, Tor
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as D from '../daten.js';
import * as R from './regeln.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import * as Z from './ziele.js';
import * as A from './aufgabe.js';
import * as F from './fenster.js';
import * as E from './enthuellung.js';
import * as G from './gespraech.js';
import * as T from './tempel.js';
import * as Suchen from './suchen.js';
import * as Raetsel from './raetsel.js';
import * as Proben from './proben.js';
import * as Abenteuer from './abenteuer.js';
import * as Laufen from './laufen.js';
import * as Kompass from './kompass.js';
import * as Gebiete from './gebiete.js';
import * as Karte from './karte.js';
import { S, frage, sperre, frei, beiAenderung } from './sitzung.js';

const C = B.C, V = B.V, RAD = .0174533, L = { stufe: 0, koepfe: [], schilder: {}, weg: null, heim: false };
const SPIELE = { lichter: Suchen.lichter, scherben: Suchen.scherben, perlen: Suchen.perlen, glocken: Suchen.glocken, schwaenze: Suchen.schwaenze, lied: Raetsel.lied, siegel: Raetsel.siegel, wasser: Raetsel.wasser, gedicht: Raetsel.gedicht, masken: Raetsel.masken, daecher: Proben.daecher, iaido: Proben.iaido, fische: Proben.fische, trommel: Proben.trommel, schatten: Proben.schatten, jagd: Abenteuer.jagd, lilien: Abenteuer.lilien, duell: Abenteuer.duell };
const FERN = { lied: 'lied', iaido: 'hof', gedicht: 'glocken' }; // Quests, die nicht am Stand stattfinden

// ── Licht und Stimmung folgen den fertigen Ständen ──
const zielstufe = () => S.stand.tor ? 6 : R.fertigeGeber(S.stand);
function lichter() { D.GEBER.forEach((g, i) => { const an = R.geberFertig(S.stand, g); P.licht(i + 1, an ? 1 : .22); P.licht(24 + i, S.stand.tor ? 1 : an ? .8 : .1); }); P.licht(30, .25 + .75 * Math.min(1, zielstufe() / 5)); for (let i = 0; i < 5; i++) P.licht(8 + i, .5); P.licht(15, .75); }
function stimmungWechseln(dauer) { const von = L.stufe, z = zielstufe(); if (z === von) return; L.stufe = z; P.musik(z >= 6 ? 3 : z >= 3 ? 2 : 1); P.animiere(dauer, (t) => { P.stimmung(H.zwischen(von, z, H.glatt(t / dauer))); }); }

// ── Namensschilder und Blicke ──
function schild(p, i) {
  const q = P.punkt(p.id), k = P.schwebe([q[0], q[1] + (p.id === 'laden' ? 7.4 : 7.2), q[2]], 220, 104, 62); H.setzeFeld(L.schilder, p.id, k);
  const kopf = p.id === 'laden' ? 'ponta:kopf' : `${p.id}:kopf`; L.koepfe.push({ p: q, name: kopf, arm: p.id === 'laden' ? 'ponta:armR' : `${p.id}:armR`, ry: 0, rx: 0, wink: 0, nah: false, n: i });
}
function schilderZeichnen() {
  const zeichne = (p, marke, hex, voll) => { const k = feld(L.schilder, p.id); if (!k) return; P.leere(k); B.text(p.name, 27, { Size: P.ud(1, 0, 0, 30), Position: P.ud(0, 0, 1, -50), Font: 'titel', TextColor3: C.goldH, Parent: k }, [B.strich(C.lack0, 3)]); B.text(p.titel, 15, { Size: P.ud(1, 0, 0, 18), Position: P.ud(0, 0, 1, -20), Font: 'dick', Parent: k }, [B.strich(C.lack0, 2)]); if (marke !== '') { const m = B.rahmen({ Size: P.o(44, 44), Position: P.ud(.5, 0, 0, 24), AnchorPoint: P.v2(.5, .5), Parent: k }, [P.E('Frame', { Size: P.o(34, 34), Position: P.ud(.5, 0, .5, 0), AnchorPoint: P.v2(.5, .5), Rotation: 45, BackgroundColor3: C.weiss, BorderSizePixel: 0 }, [B.ecke(7), B.verlauf(voll ? V.jade : V.goldRuhig, 45), B.strich(C.lack0, 2.5)]), B.text(marke, 27, { Size: P.ud(1, 0, 1, -2), Font: marke === '!' ? 'dick' : 'kanji', TextColor3: C.lack0, ZIndex: 3 })]); if (hex === '') P.weg(m); } };
  for (const g of D.ALLE) zeichne(g, R.geberFertig(S.stand, g) ? '達' : '!', g.farbe, R.geberFertig(S.stand, g)); zeichne(D.HAENDLER, '翡', '#38c793', true); zeichne(D.MIKO, S.stand.tor ? '龍' : '', '#38f0a8', true);
}
// Figuren schauen den Spieler an und winken zur Begrüßung
function blicke() {
  P.jedesBild((dt) => { const ich = P.ich(), f = Math.min(1, dt * 5); for (const k of L.koepfe) { const dx = ich[0] - k.p[0], dz = ich[2] - k.p[2], ab = H.hypot(dx, dz); if (ab > 60) continue; let ry = 0, rx = 0; if (ab < 17) { ry = H.klemme(H.rest(Math.atan2(dx, dz) / RAD - k.p[3] + 180, 360) - 180, -62, 62); rx = H.klemme(-(ich[1] - k.p[1]) * 3, -16, 12); if (!k.nah) { k.nah = true; k.wink = 1.7; } } else if (ab > 30) k.nah = false; k.ry += (ry - k.ry) * f; k.rx += (rx - k.rx) * f; P.gruppe(k.name, [0, 0, 0, k.rx, k.ry, 0]); if (k.wink > 0) { k.wink -= dt; const e = Math.sin(Math.min(1, k.wink / 1.7) * 3.14); if (k.wink <= 0) P.gruppe(k.arm, null); else P.gruppe(k.arm, [0, 0, 0, -140 * e, 0, -14 + Math.sin(k.wink * 13) * 20 * e]); } } });
}

// ── Wegweiser ── Lichtsäule am Ziel und Entfernung am unteren Rand
export function leite(p, text, hex = '#ffd27a') {
  wegEnde(); Kompass.ziel(p, hex); const d = P.ding('lichtsaeule', [p[0], p[1], p[2]]); P.dingFarbe(d, hex); const g = P.gui('Weg', 7), t = P.E('Frame', { AutomaticSize: 'X', Size: P.o(0, 40), Position: P.ud(.5, 0, 1, P.schirm().art === 'hoch' ? -250 : -112), AnchorPoint: P.v2(.5, 1), BackgroundColor3: C.weiss, BorderSizePixel: 0, Parent: g }, [B.ecke(20), B.verlauf(V.lack, 90), B.strich(P.farbe(hex), 1.5, .3), B.rand(16, 0, 16, 0), B.liste(8, { quer: true, y: 'Center' })]); B.raute(11, P.farbe(hex), { LayoutOrder: 1, Parent: t }); const s = B.text(text, 19, { AutomaticSize: 'X', Size: P.o(0, 40), Font: 'dick', LayoutOrder: 2, Parent: t }); const w = { d, g, bild: null }; let n = 0;
  w.bild = P.jedesBild((dt) => { n -= dt; if (n > 0) return; n = .2; const ab = H.flach(P.ich(), p); s.Text = `${text} · ${Math.floor(ab)} Studs`; g.Visible = frei(); if (ab < 9) wegEnde(); }); L.weg = w;
}
export function wegEnde() { const w = L.weg; if (!w) return; L.weg = null; Kompass.ziel(null); P.trenne(w.bild); P.dingWeg(w.d); P.weg(w.g); }

// ── Quest spielen ──
// Tafel mit zwei Knöpfen; liefert true, wenn der erste gedrückt wurde
function* entscheide(titel, kanji, text, ja, nein) {
  let w = -1; const g = P.gui('Ergebnis', 32); P.fange(g); sperre(true); const a = P.schirm(), hoch = a.art === 'hoch', b = hoch ? 372 : 600, h = hoch ? 300 : 280, s = Math.min(a.b * .95 / b, a.h * .8 / h, 1.15), sk = B.skaliert(s * .8);
  const t = B.tafel(b, h, { Position: P.ud(.5, 0, .5, 0), AnchorPoint: P.v2(.5, .5), Parent: g }, [sk, B.titelschild(titel, kanji, Math.min(b - 30, 520)), B.text(text, hoch ? 21 : 24, { Size: P.ud(1, -60, 0, 110), Position: P.o(30, 54), TextWrapped: true })]); const r = B.rahmen({ Size: P.ud(1, 0, 0, 62), Position: P.ud(0, 0, 1, -92), Parent: t }, [B.liste(14, { quer: true, x: 'Center' })]); B.knopf(ja, hoch ? 180 : 220, 60, 'jade', () => { w = 1; }, { LayoutOrder: 1, Parent: r }); B.knopf(nein, hoch ? 150 : 190, 60, 'dunkel', () => { w = 0; }, { LayoutOrder: 2, Parent: r }); P.tween(sk, { Scale: s }, .3, 'Back'); const ta = P.aufTaste((n, an) => { if (an && (n === 'E' || n === 'Ja')) w = 1; if (an && n === 'Weg') w = 0; }); while (w < 0) yield 0; P.tasteWeg(ta); P.weg(g); sperre(false); return w === 1;
}
export function* spiele(g, q) {
  if (S.quest) { S.quest.abbruch(); while (S.quest) yield 0; } wegEnde();
  const fern = feld(FERN, q.id); if (fern) { const p = P.punkt(fern), k = A.neu(g, q, 0); S.quest = k; K.questAnzeige(); const z = A.ding(k, 'zielkreis', p), l = A.ding(k, 'lichtsaeule', p); P.dingFarbe(z, g.farbe); P.dingFarbe(l, g.farbe); while (!k.ende && !(frei() && H.flach(P.ich(), p) < 4.4)) yield 0; A.raeume(k); S.quest = null; K.questAnzeige(); if (k.ende) return; }
  let nochmal = true; while (nochmal) {
    nochmal = false; const r = yield* frage('starte', { id: q.id }); if (!r.ok) { K.hinweis(r.grund, '#ff6a4e'); P.ton('falsch'); return; } const k = A.neu(g, q, r.saat); if (q.art === 'suche') k.ziel = q.ziel; S.quest = k; K.questAnzeige(); if (q.art === 'suche') P.lauf(K.banner(q.titel, q.kurz, feld(K.ARTEN, q.art).zeichen, feld(K.ARTEN, q.art).farbe, 1.3));
    const spiel = feld(SPIELE, q.id); yield* spiel(k); if (!k.ende) A.beende(k, false, 'Abgebrochen.'); A.raeume(k); S.quest = null; K.questAnzeige();
    if (k.ok) { const e = yield* frage('fertig', { id: q.id, werte: k.werte, guete: A.guete(k) }); if (!e.ok) { K.hinweis(e.grund, '#ff6a4e'); P.ton('falsch'); } else yield* geschafft(g, q, e); } else { yield* frage('abbruch'); if (k.grund === 'Quest abgebrochen.') { K.hinweis(k.grund); P.ton('zu'); } else { P.ton('falsch'); nochmal = yield* entscheide('Noch nicht geschafft', '試', k.grund, 'Noch einmal', 'Später'); } }
  }
}
export function* geschafft(g, q, r) {
  yield* E.questFertig(g, q, r); if (!r.muenze) { schilderZeichnen(); if (g.muenze === undefined && r.erst) { yield* G.auf(g); yield* G.sage(g.fertig, true); yield* G.zu(); } return; }
  const vor = P.punkt(`${g.id}:vor`); if (H.flach(P.ich(), vor) > 14) { sperre(true); yield* K.tueren(true, g.kanji); P.versetze(vor, vor[3]); yield .2; yield* K.tueren(false); sperre(false); } // zurück an den Stand
  yield* G.auf(g); yield* G.sage(g.fertig, true); yield* G.zu(); yield* E.neueMuenze(r.muenze); schilderZeichnen(); const n = R.fertigeGeber(S.stand); lichter(); stimmungWechseln(4); P.ton('laternen'); yield* K.banner(`Siegel ${n} von 5`, n < 5 ? 'Es wird dunkler. Am Tor leuchtet ein neues Siegel.' : 'Alle Siegel leuchten. Das Tor zum Tempel wartet auf dich!', g.kanji, g.farbe, 1.9); if (n >= 5) leite(P.punkt('siegeltor'), 'Zum Siegeltor', '#38f0a8');
}

// ── Gespräche ──
const erst = (id) => feld(S.stand.gesehen, id) === undefined;
export function* sprich(g) {
  yield* G.auf(g); const da = R.geberFertig(S.stand, g), neu = erst(g.id); if (neu) P.lauf(merke(g.id)); yield* G.sage(da ? g.ende : neu ? g.gruss : g.wieder); let start = null;
  while (!start) { const w = yield* G.waehle([{ text: 'Tschüss', art: 'dunkel' }], true); if (w >= 10) break; const q = g.quests[w]; yield* G.sage(q.text); const a = yield* G.waehle([{ text: 'Annehmen', art: 'jade' }, { text: 'Zurück', art: 'dunkel' }]); if (a === 10) start = q; else yield* G.sage('Kein Problem. Such dir etwas anderes aus.'); }
  yield* G.zu(); if (start) yield* spiele(g, start);
}
function* merke(id) { yield* frage('gesehen', { id }); }
function* handel() { const h = D.HAENDLER; if (erst('laden')) { P.lauf(merke('laden')); yield* G.auf(h); yield* G.sage(h.gruss); yield* G.waehle([{ text: 'Zeig her!', art: 'jade' }]); yield* G.zu(); } F.laden(); }
function* priesterin() {
  const m = D.MIKO, voll = R.gabenZahl(S.stand) >= 5, frei1 = R.ritualFrei(S.stand, S.tag), neu = erst('miko'); yield* G.auf(m); if (neu) P.lauf(merke('miko')); yield* G.sage(!frei1 ? m.ende : voll ? m.bereit : neu ? m.gruss : m.wieder); let w = 0; if (voll && frei1) w = yield* G.waehle([{ text: 'Zum Ritual', art: 'jade' }, { text: 'Später', art: 'dunkel' }]);
  else { const f = D.GABEN.filter((g) => feld(S.stand.gaben, g.id) === undefined); w = yield* G.waehle(f.length > 0 ? [{ text: 'Gib mir einen Tipp', art: 'gold' }, { text: 'Danke', art: 'dunkel' }] : [{ text: 'Danke', art: 'dunkel' }]); if (w === 10 && f.length > 0) { const g = f[0]; yield* G.sage(`${g.name}: ${g.kurz}`, true); T.zeige(g); } w = 0; } yield* G.zu(); if (w === 10 && voll) yield* T.ritual();
}

// ── Ankunft ── Flug durch das Dorf, danach steht der Spieler am Tor
function* ankunft() {
  sperre(true); P.namenAn(false); P.zeigeIch(false); const hoch = P.schirm().art === 'hoch', z = { weg: false }, g = P.gui('Titel', 44); P.fange(g); const kn = P.E('TextButton', { Name: 'Weiter', Text: '', Size: P.ud(1, 0, 1, 0), BackgroundTransparency: 1, BorderSizePixel: 0, AutoButtonColor: false, Parent: g }); P.klick(kn, () => { z.weg = true; }); const ta = P.aufTaste((n, an) => { if (an && (n === 'E' || n === 'Leer' || n === 'Ja' || n === 'Weg')) z.weg = true; });
  const warte = function* (s) { const t = P.jetzt(); while (!z.weg && P.jetzt() - t < s) yield 0; }; P.kameraFahrt([0, 34, 214], [0, 14, 90], 0, 'Linear', 58); yield .2; P.musik(1); yield* K.tueren(false); P.kameraFahrt([0, 17, 118], [0, 15, 10], 4.6, 'Sine', 60); yield* warte(1.1); const a = P.schirm(), s = hoch ? a.b / 400 : H.klemme(Math.min(a.h / 700, a.b / 1100), .55, 1.35);
  const l = P.E('CanvasGroup', { Size: P.o(hoch ? 390 : 1000, 470), Position: P.ud(.5, 0, .42, 0), AnchorPoint: P.v2(.5, .5), BackgroundTransparency: 1, BorderSizePixel: 0, GroupTransparency: 1, Parent: g }, [B.skaliert(s), B.schein(hoch ? 330 : 420, C.rot, .1, { Position: P.ud(.5, 0, 0, 210) }), B.text(D.EVENT.kanji, hoch ? 104 : 150, { Size: P.ud(1, 0, 0, 170), Position: P.o(0, 120), Font: 'kanji', TextColor3: C.papier }, [B.strich(C.rotD, 4)]), B.goldtext(D.EVENT.name, hoch ? 76 : 116, { Size: P.ud(1, 0, 0, 120), Position: P.o(0, 282) }), B.trenner(hoch ? 300 : 460, { Position: P.ud(.5, 0, 0, 402), AnchorPoint: P.v2(.5, 0) }), B.text(D.EVENT.untertitel, hoch ? 23 : 31, { Size: P.ud(1, 0, 0, 36), Position: P.o(0, 418) }, [B.strich(C.lack0, 2.5)])]);
  P.tween(l, { GroupTransparency: 0 }, .9); P.ton('gong'); yield* warte(3.3); P.tween(l, { GroupTransparency: 1 }, .5); if (!z.weg) { P.kameraFahrt([-22, 30, 34], [0, 26, -80], 3.6, 'Sine', 60); yield* warte(2.9); } if (!z.weg) { P.kameraFahrt([0, 40, -20], [0, 56, -200], 3.6, 'Sine', 56); yield* warte(3.5); }
  P.tasteWeg(ta); P.weg(g); const st = P.punkt('start'); P.versetze(st, st[3]); P.zeigeIch(true); P.kameraHinter(st[3]); P.kameraFrei(z.weg ? .5 : 1.6); yield z.weg ? .5 : 1.5; P.namenAn(true); sperre(false); if (erst('intro')) P.lauf(merke('intro'));
}
function tippZeigen() { if (S.stand.tor || S.quest) return; const o = D.GEBER.find((g) => !R.geberFertig(S.stand, g)); if (R.fertigeGeber(S.stand) >= 5) leite(P.punkt('siegeltor'), 'Zum Siegeltor', '#38f0a8'); else if (o) leite(P.punkt(`${o.id}:vor`), `Zu ${o.name}`, o.farbe); }

// ── Schnellreise ── hinter den Türen; der Server prüft, ob der Ort schon entdeckt ist
function* reise(o) {
  if (S.quest) { K.hinweis('Beende zuerst deine Quest.', '#ff6a4e'); P.ton('falsch'); return; } if (!frei()) return; sperre(true); wegEnde(); yield* K.tueren(true, o.kanji); const r = yield* frage('reise', { id: o.id });
  if (r.ok) { const p = P.punkt(o.punkt); P.versetze(p, p[3]); P.kameraHinter(p[3]); yield .35; } yield* K.tueren(false); sperre(false); if (r.ok) { const i = P.ich(); P.puff([i[0], i[1] + 1, i[2]], 'ring', 1, o.farbe); P.puff([i[0], i[1] + 2, i[2]], 'gold', 24, o.farbe); K.hinweis(`Willkommen: ${o.name}`, o.farbe); } else { K.hinweis(r.grund, '#ff6a4e'); P.ton('falsch'); }
}
// Heimweg: nur in Roblox, dort bringt er zurück zum Portal
function* heimfrage() {
  if (L.heim || !frei()) return; L.heim = true; const ja = yield* entscheide('Zurück nach Hause?', '帰', 'Alles, was du geschafft hast, bleibt gespeichert. Eine laufende Quest bricht ab.', 'Nach Hause', 'Hierbleiben'); L.heim = false; const weg = P.heimweg(); if (ja && weg) weg();
}
export function* start(kurz = false) {
  if (P.heimweg()) K.oeffne.heim = () => { P.lauf(heimfrage()); };
  yield* frage('stand'); Kompass.bau(); K.oeffne.karte = () => { Karte.auf(); }; K.bau(); Laufen.bau(); Karte.los.reise = (o) => { P.lauf(reise(o)); }; Karte.los.leite = (o) => { if (o.tor === true && !S.stand.tor) leite(P.punkt('siegeltor'), 'Zum Siegeltor', o.farbe); else leite(P.punkt(o.punkt), R.erreichbar(S.stand, o) ? `Weg: ${o.name}` : 'Zum unbekannten Ort', o.farbe); }; K.U.zahl = S.stand.jade; K.frisch(); if (P.lebt(K.U.jade)) K.U.jade.Text = H.tausender(S.stand.jade); Z.start(); K.oeffne.buch = () => { F.questbuch(); }; K.oeffne.sammlung = () => { F.sammlung(); };
  F.hin.leite = (g, q) => { if (S.quest) S.quest.abbruch(); leite(P.punkt(`${g.id}:vor`), `Zu ${g.name}: ${q.titel}`, g.farbe); }; P.aufTaste((n, an) => { if (an && frei()) { if (n === 'J') F.questbuch(); else if (n === 'M') F.sammlung(); else if (n === 'K') Karte.auf(); else if (n === 'H' && K.oeffne.heim) K.oeffne.heim(); } });
  D.ALLE.forEach((g, i) => { schild(g, i < 5 ? i : i + 2); const p = P.punkt(`${g.id}:vor`); Z.ziel([p[0], p[1] + 1, p[2]], 9, `Mit ${g.name} sprechen`, () => { P.lauf(sprich(g)); }); }); schild(D.HAENDLER, 5); schild(D.MIKO, 6); const la = P.punkt('laden:vor'); Z.ziel([la[0], la[1] + 1, la[2]], 9, 'Jade-Laden öffnen', () => { P.lauf(handel()); }); const mi = P.punkt('miko:vor'); Z.ziel([mi[0], mi[1] + 1, mi[2]], 8, 'Mit Sayo sprechen', () => { P.lauf(priesterin()); });
  if (K.oeffne.heim) { const t = P.punkt('tor'); Z.ziel([t[0], t[1] + 1, t[2]], 11, 'Zurück nach Hause', () => { P.lauf(heimfrage()); }); }
  const to = P.punkt('siegeltor'); Z.ziel([to[0], to[1], to[2]], 13, 'Siegel einsetzen', () => { if (R.fertigeGeber(S.stand) < 5) { K.hinweis(`Dir fehlen noch ${5 - R.fertigeGeber(S.stand)} Siegel. Hilf den Meistern an den Ständen!`, '#ffd27a'); P.ton('falsch'); } else { wegEnde(); P.lauf(T.torZeremonie(() => { schilderZeichnen(); stimmungWechseln(3); leite(P.punkt('miko:vor'), 'Zu Sayo, der Priesterin', '#8dffcb'); })); } }, () => !S.stand.tor);
  L.stufe = zielstufe(); P.stimmung(L.stufe); lichter(); if (S.stand.tor) T.torOffen(); T.bau(); Gebiete.bau(); schilderZeichnen(); blicke(); P.beiSturz(() => { K.hinweis('Die Wolken haben dich zurückgetragen.', '#cfe8ff'); P.ton('hauch'); });
  if (kurz) { const st = P.punkt('start'); P.versetze(st, st[3]); P.kameraFrei(0); P.musik(L.stufe >= 6 ? 3 : L.stufe >= 3 ? 2 : 1); yield* K.tueren(false); sperre(true); sperre(false); } else yield* ankunft(); if (!S.quest) tippZeigen();
}
// Nach einem Sprung im Vorschau-Menü alles an den neuen Stand anpassen
export function angleichen() { L.stufe = zielstufe(); P.stimmung(L.stufe); lichter(); schilderZeichnen(); K.frisch(); P.musik(L.stufe >= 6 ? 3 : L.stufe >= 3 ? 2 : 1); if (S.stand.tor) T.torOffen(); wegEnde(); }
