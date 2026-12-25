// Fenster: Questbuch, Jade-Laden, Sammlung und Münzwahl für das Ritual
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as D from '../daten.js';
import * as R from './regeln.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import { S, frage, sperre, beiAenderung } from './sitzung.js';

const C = B.C, V = B.V, F = { offen: null, wahl: {}, neuAuf: false, folge: 0 };
export const hin = { leite: null }; // setzt ablauf.js: führt den Spieler zu einer Quest

// ── Rahmen für alle Fenster ── masse = { gross: [b, h], quer: [b, h], hoch: [b, h] }; bau(tafel, art) füllt es
export function zu() { const f = F.offen; if (!f) return; F.offen = null; P.tasteWeg(f.taste); P.ohneGroesse(f.groesse); P.ton('zu'); P.tween(f.sk, { Scale: f.sk.Scale * .88 }, .15, 'Quad', 'In'); if (!P.ruhig()) P.tween(f.tafel, { Position: P.ud(.5, 0, .5, 60 * f.s) }, .15, 'Quad', 'In'); P.tween(f.grund, { BackgroundTransparency: 1 }, .16); P.spaeter(.15, () => { P.weg(f.gui); }); sperre(false); if (f.ende) f.ende(); }
// Beim Öffnen springen die Teile nacheinander herein. n = Reihenfolge; sk = eigener UIScale des Teils, falls es einen hat
export const frischAuf = () => F.neuAuf;
export function einblenden(k, n, sk = null) {
  if (!F.neuAuf || P.ruhig()) return; let s = sk; if (s === null) { s = P.kind(k, 'UIScale'); if (!s) { s = B.skaliert(1); s.Parent = k; } } const ziel = s.Scale; s.Scale = ziel * .72; k.Visible = false; P.spaeter(.1 + n * .045, () => { if (P.lebt(k)) { k.Visible = true; P.tween(s, { Scale: ziel }, .32, 'Back'); } });
}
function glanz(t, b, h) { // goldener Lichtstreif wandert einmal über die Tafel
  const g = P.E('CanvasGroup', { Name: 'Glanz', Size: P.ud(1, 0, 1, 0), BackgroundTransparency: 1, BorderSizePixel: 0, ZIndex: 20, Parent: t }, [B.ecke(22)]), s = P.E('Frame', { Size: P.o(150, h * 1.7), Position: P.o(-240, h / 2), AnchorPoint: P.v2(.5, .5), Rotation: 20, BackgroundColor3: C.goldH, BorderSizePixel: 0, Parent: g }, [B.verlauf(P.verlauf([[0, '#fff3cf'], [1, '#ffd27a']]), 0, P.zfolge([[0, 1], [.5, .72], [1, 1]]))]);
  P.spaeter(.16, () => { if (P.lebt(s)) P.tween(s, { Position: P.o(b + 260, h / 2) }, .75, 'Sine'); }); P.spaeter(1, () => { P.weg(g); });
}
export function auf(titel, kanji, masse, bau, ende = null) {
  if (F.offen) zu(); sperre(true); P.ton('auf'); const g = P.gui('Fenster', 30); P.fange(g); const f = { gui: g, ende, sk: null, tafel: null, neu: null }; F.neuAuf = true;
  f.grund = P.E('TextButton', { Name: 'Grund', Text: '', Size: P.ud(1, 0, 1, 0), BackgroundColor3: C.lack0, BackgroundTransparency: 1, BorderSizePixel: 0, AutoButtonColor: false, Parent: g }); P.klick(f.grund, zu); P.tween(f.grund, { BackgroundTransparency: .3 }, .25);
  f.neu = () => { const a = P.schirm(), m = a.art === 'hoch' ? masse.hoch : a.art === 'quer' ? masse.quer : masse.gross, s = Math.min(a.b * (a.art === 'gross' ? .92 : .965) / m[0], (a.h - 14) / (m[1] + 46), 1.3); if (f.tafel) P.weg(f.tafel); f.sk = B.skaliert(s); f.s = s; const t = B.tafel(m[0], m[1], { Position: P.ud(.5, 0, .5, 14 * s), AnchorPoint: P.v2(.5, .5), Parent: g }, [f.sk]), ts = B.titelschild(titel, kanji, Math.min(m[0] - 88, 560), a.art === 'hoch' ? { Position: P.ud(.5, -18, 0, -30) } : {}); ts.Parent = t; f.m = m; f.schild = ts; P.fange(t); B.kreuz(zu, { Position: a.art === 'hoch' ? P.ud(1, -24, 0, 0) : P.ud(1, -6, 0, 4), Size: a.art === 'quer' ? P.o(58, 58) : P.o(48, 48), ZIndex: 12, Parent: t }); f.tafel = t; f.art = a.art; bau(t, a.art); };
  F.offen = f; let erst = true; f.groesse = P.beiGroesse(() => { f.neu(); if (erst) { erst = false; const z = f.s, t = f.tafel; F.neuAuf = false; f.sk.Scale = z * .8; P.tween(f.sk, { Scale: z }, .34, 'Back'); if (!P.ruhig()) { t.Position = P.ud(.5, 0, .5, 74 * z); t.Rotation = -2.5; P.tween(t, { Position: P.ud(.5, 0, .5, 14 * z), Rotation: 0 }, .38, 'Back'); const o = f.schild.Position, sk = B.skaliert(.3); sk.Parent = f.schild; f.schild.Visible = false; P.spaeter(.14, () => { if (P.lebt(f.schild)) { f.schild.Visible = true; P.tween(sk, { Scale: 1 }, .42, 'Back'); } }); glanz(t, f.m[0], f.m[1]); } } }); f.taste = P.aufTaste((n, an) => { if (!an) return; if (n === 'Weg' || (f.kuerzel && n === f.kuerzel)) zu(); }); return f;
}
export const frisch = () => { if (F.offen) F.offen.neu(); };
beiAenderung(() => { if (F.offen && F.offen.beiAenderung) frisch(); });

// ── Questbuch ──
function questKarte(g, q, b, h, art) {
  const hoch = art === 'hoch', quer = art === 'quer', st = feld(S.stand.quests, q.id), da = st !== undefined, zuK = R.gesperrt(S.stand, g, q), a = feld(K.ARTEN, q.art), lohn = R.lohnFuer(S.stand, q, S.tag), laeuft = S.quest !== null && S.quest.id === q.id;
  const x0 = hoch ? 64 : 80, rechts = zuK ? 120 : hoch ? 0 : quer ? 296 : 206, kx = quer ? 21 : 17;
  const k = B.karte(b, h, {}, [B.marke(zuK ? '封' : a.zeichen, hoch ? 42 : 54, zuK ? '#7a6a88' : a.farbe, { Position: P.o(12, 12) }), B.text(q.titel, hoch ? 24 : 27, { Size: P.ud(1, -x0 - (hoch && da ? 82 : rechts) - 8, 0, 30), Position: P.o(x0, 9), Font: 'titel', TextColor3: zuK ? C.grau : C.goldH, TextXAlignment: 'Left' }), B.text(zuK ? 'Schaff zuerst Suche und Rätsel, dann kommt die Prüfung.' : q.kurz, kx, { Size: P.ud(1, -x0 - (zuK && hoch ? 0 : rechts) - 8, 0, kx * 2.5), Position: P.o(x0, hoch ? 39 : 41), TextWrapped: true, TextXAlignment: 'Left', TextYAlignment: 'Top', TextColor3: C.grau })]);
  const p = B.preis(da && lohn === 0 ? q.lohn : lohn, hoch ? 20 : 23, { Parent: k }, da ? C.grau : C.goldH);
  if (hoch) { p.Position = P.ud(0, da ? 64 : 14, 1, -41); if (da) B.erledigt(40, { Position: P.ud(0, 14, 1, -49), Parent: k }); }
  else if (quer) { p.Position = P.ud(1, zuK ? -110 : -280, .5, -15); if (da) B.erledigt(44, { Position: P.ud(1, -206, .5, -22), Parent: k }); }
  else { p.Position = P.ud(1, zuK ? -110 : da ? -190 : -146, 0, 14); if (da) B.erledigt(46, { Position: P.ud(1, -62, 0, 8), Parent: k }); }
  if (da) B.sterne(st.st === undefined ? 1 : st.st, hoch ? 22 : 21, { Position: hoch ? P.ud(1, -84, 0, 12) : quer ? P.ud(1, -280, .5, 17) : P.o(x0, 91), Parent: k });
  if (!zuK) B.knopf(laeuft ? 'Läuft gerade' : 'Hinführen', hoch ? 160 : quer ? 144 : 176, hoch ? 46 : quer ? 58 : 46, laeuft ? 'dunkel' : da ? 'dunkel' : 'jade', () => { if (!laeuft) { zu(); if (hin.leite) hin.leite(g, q); } }, { Position: hoch ? P.ud(1, -12, 1, -10) : quer ? P.ud(1, -12, .5, 0) : P.ud(1, -12, 1, -14), AnchorPoint: quer ? P.v2(1, .5) : P.v2(1, 1), Parent: k, _gross: hoch ? 19 : 21 });
  return k;
}
const GEBIETE = { id: 'gebiete', name: 'Gebiete', titel: 'Drei Hüter in den neuen Ländern', kanji: '地', farbe: '#7dd6ff', quests: D.HUETER.map((g) => g.quests[0]) };
export function questbuch(id = null) {
  if (id) F.wahl.geber = id; if (F.wahl.geber === undefined) { const o = D.GEBER.find((g) => !R.geberFertig(S.stand, g)); F.wahl.geber = o ? o.id : 'gebiete'; }
  const f = auf('Questbuch', '巻', { gross: [980, 570], quer: [900, 440], hoch: [390, 720] }, (t, art) => {
    const hoch = art === 'hoch', quer = art === 'quer', land = F.wahl.geber === 'gebiete' || D.HUETER.some((x) => x.id === F.wahl.geber), g = land ? GEBIETE : D.GEBER.find((x) => x.id === F.wahl.geber), m = land ? null : D.MUENZEN.find((x) => x.id === g.muenze), da = m !== null && feld(S.stand.muenzen, m.id) !== undefined;
    const links = B.rahmen({ Size: hoch ? P.o(350, 74) : P.ud(0, 226, 1, -74), Position: P.o(hoch ? 20 : 26, 46), Parent: t }, [B.liste(hoch ? 5 : quer ? 5 : 7, { quer: hoch, x: hoch ? 'Center' : 'Left' })]);
    [...D.GEBER, GEBIETE].forEach((x, i) => {
      const an = x.id === g.id, sk = B.skaliert(1), d = hoch ? 44 : quer ? 44 : 54, st = x.muenze === undefined ? x.quests.every((q) => feld(S.stand.quests, q.id) !== undefined) : feld(S.stand.muenzen, x.muenze) !== undefined, h = hoch ? 74 : quer ? 56 : 71;
      const k = P.E('TextButton', { Name: x.id, Text: '', Size: P.o(hoch ? 54 : 226, h), BackgroundColor3: C.weiss, BackgroundTransparency: an ? 0 : .4, BorderSizePixel: 0, AutoButtonColor: false, LayoutOrder: i, Parent: links }, [B.ecke(14), B.verlauf(an ? P.verlauf([[0, H.mischfarbe(x.farbe, '#160e1f', .55)], [1, '#1b1127']]) : V.dunkel, 90), B.strich(an ? C.weiss : C.lack3, an ? 2.5 : 1.5, 0, an ? V.gold : null), B.stempel(x.kanji, x.farbe, d, st, { Position: hoch ? P.o(6, 5) : P.o(12, (h - d) / 2) }), sk]);
      if (!hoch) B.text(x.name, 25, { Size: P.o(130, 28), Position: P.o(d + 24, h / 2 - 25), Font: 'titel', TextColor3: an ? C.goldH : C.papier, TextXAlignment: 'Left', Parent: k }); x.quests.forEach((q, j) => { B.raute(hoch ? 7 : 10, feld(S.stand.quests, q.id) !== undefined ? P.farbe(x.farbe) : C.lack3, { Position: hoch ? P.o(15 + j * 12, 62) : P.o(d + 31 + j * 19, h / 2 + 15), Parent: k }); });
      B.gefuehl(k, sk); einblenden(k, i, sk); P.klick(k, () => { F.wahl.geber = x.id; frisch(); });
    });
    const b = hoch ? 350 : quer ? 610 : 690, x = hoch ? 20 : quer ? 266 : 264, y0 = hoch ? 132 : 40, kopf = B.rahmen({ Size: P.o(b, hoch ? 96 : quer ? 66 : 104), Position: P.o(x, y0), Parent: t });
    B.text(g.name, 34, { Size: P.o(300, 38), Position: P.o(6, quer ? 6 : 14), Font: 'titel', TextColor3: C.goldH, TextXAlignment: 'Left', Parent: kopf }); B.text(g.titel, quer ? 21 : 18, { Size: P.o(300, 24), Position: P.o(6, quer ? 40 : 52), TextColor3: C.grau, TextXAlignment: 'Left', Parent: kopf });
    const su = R.sterneSumme(S.stand), d = hoch ? 88 : quer ? 64 : 100; if (land) { const sr = B.rahmen({ Size: P.o(quer ? 250 : 170, quer ? 40 : 70), Position: P.ud(1, quer ? -256 : -174, 0, quer ? 10 : 12), Parent: kopf }); B.text(`★ ${su} / ${R.sterneMax()}`, quer ? 28 : 30, { Size: P.ud(1, 0, 0, 36), Font: 'dick', TextColor3: C.goldH, TextXAlignment: 'Right', Parent: sr }); if (!quer) B.text('Sterne gesammelt', 17, { Size: P.ud(1, 0, 0, 22), Position: P.o(0, 38), TextColor3: C.grau, TextXAlignment: 'Right', Parent: sr }); }
    else { const mb = P.E('Frame', { Size: P.o(d, d), Position: P.ud(1, -d - 4, 0, 2), BackgroundColor3: C.weiss, BorderSizePixel: 0, Parent: kopf }, [B.kreis(), B.verlauf(V.lack, 90), B.strich(da ? C.weiss : C.lack3, 2, 0, da ? V.gold : null)]); P.modellbild(mb, `muenze:${m.id}`, { weit: 11.2 * m.platz, dunkel: !da }); if (!da) B.text('?', d * .5, { Size: P.ud(1, 0, 1, 0), Font: 'dick', TextColor3: C.goldH, ZIndex: 3, Parent: mb }, [B.strich(C.lack0, 3)]);
      if (!quer) B.text(da ? m.name : 'Schaff alle drei Quests für diese Münze.', 17, { Size: P.o(hoch ? 146 : 250, hoch ? 64 : 44), Position: P.ud(1, -d - 14, 0, d / 2 + 2), AnchorPoint: P.v2(1, .5), TextWrapped: true, TextXAlignment: 'Right', TextColor3: da ? C.goldH : C.grau, Parent: kopf }); }
    const ho = hoch ? 142 : quer ? 94 : 124, l = B.rahmen({ Size: P.o(b, 3 * ho + 24), Position: P.o(x, y0 + (hoch ? 104 : quer ? 72 : 110)), Parent: t }, [B.liste(quer ? 8 : 11)]); g.quests.forEach((q, i) => { const k = questKarte(land ? D.HUETER[i] : g, q, b, ho, art); k.LayoutOrder = i; k.Parent = l; einblenden(k, 2 + i * 2); });
  }); f.beiAenderung = true; f.kuerzel = 'J';
}

const platz = (bild) => { const m = D.MUENZEN.find((x) => x.id === bild); return m ? m.platz : 1; };
// ── Raster links, große Ansicht rechts (Laden, Sammlung, Münzwahl) ──
// e = { bild, name, text, zeile, dunkel, marke, hex, chips[], knopf, art, fn, preis }
function galerie(name, titel, kanji, liste, spalten, extra = null) {
  const f = auf(titel, kanji, { gross: [1000, 580], quer: [900, 430], hoch: [390, 740] }, (t, art) => {
    const l = liste(), hoch = art === 'hoch', quer = art === 'quer'; let nr = H.oder(feld(F.wahl, name), 0); if (nr >= l.length) nr = 0; const e = l[nr];
    const sp = hoch ? 3 : spalten, lu = hoch ? 9 : 12, breite = hoch ? 350 : quer ? 520 : 600, kb = Math.floor((breite - 14 - lu * (sp - 1)) / sp), kh = hoch ? 124 : quer ? 157 : Math.min(236, l.length > sp ? 228 : 236);
    const g = P.E('ScrollingFrame', { Name: 'Raster', Size: P.o(breite, hoch ? 268 : quer ? 340 : 478), Position: hoch ? P.o(20, 452) : P.o(28, 62), BackgroundTransparency: 1, BorderSizePixel: 0, ScrollBarThickness: 6, ScrollBarImageColor3: C.gold, CanvasSize: P.o(0, 0), AutomaticCanvasSize: 'Y', ScrollingDirection: 'Y', Parent: t }, [B.raster(kb, kh, lu), B.rand(4, 4, 4, 4)]);
    l.forEach((x, i) => {
      const an = i === nr, sk = B.skaliert(1), bild = Math.min(kb - 16, kh - (hoch ? x.preis === undefined ? 50 : 36 : 58)); const k = P.E('TextButton', { Name: `Platz ${i + 1}`, Text: '', BackgroundColor3: C.weiss, BorderSizePixel: 0, AutoButtonColor: false, LayoutOrder: i, Parent: g }, [B.ecke(14), B.verlauf(P.verlauf([[0, an ? H.mischfarbe(x.hex, '#1b1127', .55) : '#37234a'], [1, '#1b1127']]), 90), B.strich(an ? C.weiss : C.gold, an ? 2.5 : 1.5, an ? 0 : .6, an ? V.gold : null), sk]);
      const m = B.rahmen({ Size: P.o(bild, bild), Position: P.ud(.5, 0, 0, 6), AnchorPoint: P.v2(.5, 0), Parent: k }); B.schein(bild * .92, P.farbe(x.hex), .045, { Position: P.ud(.5, 0, .5, 0), Parent: m }); P.modellbild(m, x.bild, { weit: x.weit, y: x.hoehe, rx: x.rx, dunkel: x.dunkel }); if (x.dunkel) B.text('?', bild * .5, { Size: P.ud(1, 0, 1, 0), Font: 'dick', TextColor3: C.goldH, ZIndex: 3, Parent: m }, [B.strich(C.lack0, 3)]);
      if (x.preis !== undefined) { B.preis(x.preis, hoch ? 17 : 21, { Position: P.ud(.5, 0, 1, hoch ? -28 : -38), AnchorPoint: P.v2(.5, 0), _mittig: true, Parent: k }); if (art === 'gross') B.text(x.name, 18, { Size: P.ud(1, -12, 0, 46), Position: P.o(6, bild + 8), TextWrapped: true, LineHeight: .95, Font: 'dick', TextColor3: an ? C.goldH : C.papier, Parent: k }); } else B.text(x.dunkel ? '???' : x.name, hoch ? 17 : quer ? 20 : 18, { Size: P.ud(1, -4, 0, 44), Position: P.ud(0, 2, 1, hoch ? -46 : -48), TextWrapped: true, LineHeight: .95, Font: 'dick', TextColor3: an ? C.goldH : C.papier, Parent: k });
      if (x.marke) B.marke(x.marke, hoch ? 26 : 32, x.hex, { Position: P.o(6, 6), ZIndex: 4, Parent: k }); B.gefuehl(k, sk); einblenden(k, i, sk); P.klick(k, () => { setzeWahl(name, i); });
    });
    // große Ansicht
    const b = hoch ? 350 : quer ? 310 : 326, r = B.karte(b, hoch ? 396 : quer ? 340 : 478, { Position: hoch ? P.o(20, 46) : P.ud(1, -b - 24, 0, 62), Parent: t }), d = hoch ? (e && e.knopf ? 184 : 210) : quer ? 116 : 232; if (!e) return;
    const m = B.rahmen({ Size: P.o(d, d), Position: P.ud(.5, 0, 0, hoch ? 6 : 8), AnchorPoint: P.v2(.5, 0), Parent: r }); B.schein(d * 1.12, P.farbe(e.hex), .06, { Position: P.ud(.5, 0, .5, 0), Parent: m }); P.modellbild(m, e.bild, { weit: e.weit * .92, y: e.hoehe, rx: e.rx, dreh: 34, dunkel: e.dunkel }); if (e.dunkel) B.text('?', d * .5, { Size: P.ud(1, 0, 1, 0), Font: 'dick', TextColor3: C.goldH, ZIndex: 3, Parent: m }, [B.strich(C.lack0, 3)]);
    const u = B.rahmen({ Size: P.ud(1, -24, 0, 0), AutomaticSize: 'Y', Position: P.o(12, d + (quer ? 10 : 14)), Parent: r }, [B.liste(quer ? 4 : 7, { x: 'Center' })]);
    B.text(e.dunkel ? 'Noch unbekannt' : e.name, quer ? 27 : 29, { Size: P.ud(1, 0, 0, 28), AutomaticSize: 'Y', TextWrapped: true, Font: 'titel', TextColor3: C.goldH, LayoutOrder: 1, Parent: u }); B.text(e.text, quer ? 21 : 18, { Size: P.ud(1, 0, 0, 20), AutomaticSize: 'Y', TextWrapped: true, TextColor3: C.grau, LayoutOrder: 2, Parent: u });
    if (e.chips) { const z = B.rahmen({ Size: P.ud(1, 0, 0, 30), LayoutOrder: 3, Parent: u }, [B.liste(7, { quer: true, x: 'Center', y: 'Center' })]); e.chips.forEach((c, i) => { P.E('Frame', { AutomaticSize: 'X', Size: P.o(0, 28), BackgroundColor3: C.lack0, BorderSizePixel: 0, LayoutOrder: i, Parent: z }, [B.ecke(14), B.strich(C.gold, 1.2, .3), B.rand(10, 0, 10, 0), B.liste(0, { quer: true, y: 'Center' }), B.text(c, quer ? 20 : 17, { AutomaticSize: 'X', Size: P.o(0, 28), Font: 'dick', TextColor3: C.goldH })]); }); }
    if (e.knopf) B.knopf(e.knopf, b - 40, 58, e.art, () => { e.fn(e); }, { Position: P.ud(.5, 0, 1, -12), AnchorPoint: P.v2(.5, 1), ZIndex: 4, Parent: r }); if (extra) extra(t, art);
  }); return f;
}
function setzeWahl(name, i) { H.setzeFeld(F.wahl, name, i); frisch(); }

// ── Jade-Laden ──
function* kaufe(e) { const r = yield* frage('kauf', { id: e.id }); if (r.ok) { P.ton('kauf'); K.hinweis(`${e.name} gekauft!`, '#38f0a8'); } else { P.ton('falsch'); K.hinweis(r.grund, '#ff6a4e'); } }
export function laden() {
  F.wahl.laden = 0; const f = galerie('laden', 'Jade-Laden', '翡', () => S.waren.map((w, i) => { const n = feld(S.stand.waren, w.id), genug = S.stand.jade >= w.preis; return { id: w.id, bild: `ware:${i + 1}`, weit: 10.8, hoehe: 1.5, rx: 12, name: w.name, text: w.text, preis: w.preis, hex: '#38c793', marke: w.zeichen, chips: n === undefined ? null : [`Schon ${n}× gekauft`], knopf: !w.offen ? 'Noch verhüllt' : genug ? `Kaufen · ${H.tausender(w.preis)}` : `Dir fehlen ${H.tausender(w.preis - S.stand.jade)}`, art: w.offen && genug ? 'jade' : 'dunkel', fn: (e) => { P.lauf(kaufe(e)); } }; }), 4, (t, art) => {
    const p = P.E('Frame', { AutomaticSize: 'X', Size: P.o(0, 42), Position: art === 'hoch' ? P.o(28, 54) : P.ud(1, -40, 0, 68), AnchorPoint: art === 'hoch' ? P.v2(0, 0) : P.v2(1, 0), BackgroundColor3: C.weiss, BorderSizePixel: 0, ZIndex: 6, Parent: t }, [B.ecke(21), B.verlauf(V.lack, 90), B.strich(C.weiss, 2, 0, V.gold), B.rand(8, 0, 16, 0), B.liste(0, { quer: true, y: 'Center' })]); B.preis(S.stand.jade, 22, { Parent: p }); }); f.beiAenderung = true;
}
// ── Sammlung der limitierten Münzen ──
export function sammlung(id = null) {
  if (id) F.wahl.sammlung = D.MUENZEN.findIndex((m) => m.id === id);
  galerie('sammlung', 'Sammlung', '貨', () => D.MUENZEN.map((m) => { const h = feld(S.stand.muenzen, m.id), da = h !== undefined, g = D.GEBER.find((x) => x.id === m.von), mu = da && h.mut === true; return { bild: mu ? `muenze:${m.id}:${D.MUTATION.id}` : `muenze:${m.id}`, weit: 11.2 * (mu ? 1.55 : m.platz), hoehe: 0, rx: 0, name: m.name, dunkel: !da, hex: m.farbe, marke: g ? g.kanji : '龍', text: da ? m.text : g ? `Schaff alle drei Quests von ${g.name}.` : 'Niemand weiß, was unter dem Tempel schläft.', chips: da ? [h.nr > 0 ? `Nr. ${H.nummer(h.nr)}` : 'Limitiert', `Wert ${H.tausender(mu ? m.wert * D.EVENT.mutationFaktor : m.wert)}`] : null }; }), 3).kuerzel = 'M';
}
// ── Welche Münze soll der Drache segnen? ── fn(eintrag) nach der Wahl, nichts() beim Schließen
export function muenzwahl(liste, fn, nichts) {
  let gewaehlt = false; F.wahl.ritual = 0;
  const f = galerie('ritual', 'Wähle eine Münze', '龍', () => liste.map((m) => ({ key: m.key, roh: m, bild: m.mutation ? `muenze:${m.bild}:${D.MUTATION.id}` : `muenze:${m.bild}`, weit: 11.2 * (m.mutation ? 1.55 : platz(m.bild)), hoehe: 0, rx: 0, name: m.name, hex: m.farbe, text: m.mutation ? 'Diese Münze trägt die Drachenseele schon.' : `Mit der Drachenseele ist sie ${D.EVENT.mutationFaktor}-mal so viel wert. Die Chance liegt bei ${Math.round(D.EVENT.mutationChance * 100)} %.`, chips: [`Wert ${H.tausender(m.wert)}`], knopf: m.mutation ? null : 'Diese Münze', art: 'jade', fn: () => { gewaehlt = true; zu(); fn(m); } })), 3); f.ende = () => { if (!gewaehlt) nichts(); };
}
