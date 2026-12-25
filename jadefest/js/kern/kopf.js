// Anzeige im Spiel: Jademünzen, fünf Siegel, laufende Quest, Hinweise, große Schriftzüge, Schiebetüren
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as D from '../daten.js';
import * as R from './regeln.js';
import * as B from './teile.js';
import { S, beiAenderung, frei } from './sitzung.js';

const C = B.C, V = B.V, E = P.E;
export const ARTEN = { suche: { zeichen: '探', name: 'Suche', farbe: '#4ad0dc' }, raetsel: { zeichen: '謎', name: 'Rätsel', farbe: '#b07cff' }, pruefung: { zeichen: '試', name: 'Prüfung', farbe: '#ff8a3a' } };
export const U = { gui: null, oben: null, jade: null, zahl: 0, quest: null, siegel: {}, art: '', knoepfe: {}, hinweise: [], ansage: null, sicht: true };
export const oeffne = { buch: null, sammlung: null, karte: null, heim: null }; // setzt ablauf.js

// ── Aufbau ──
export function bau() {
  U.gui = P.gui('Anzeige', 5); U.oben = P.gui('Hinweise', 40);
  P.beiGroesse(() => { const a = P.schirm(); const k = `${a.art}${Math.floor(a.b / 40)}x${Math.floor(a.h / 40)}`; if (k !== U.art) { U.art = k; zeichne(); } });
  beiAenderung(frisch); let t = 0; P.jedesBild((dt) => { t -= dt; if (t <= 0) { t = .25; sterneUhr(); } });
}
function knopf(zeichen, name, d, fn, eig) {
  const sk = B.skaliert(1), k = E('TextButton', { Name: name, Text: '', Size: P.o(d, d), BackgroundColor3: C.weiss, BorderSizePixel: 0, AutoButtonColor: false, ...eig }, [B.ecke(d * .28), B.verlauf(V.lack, 90), B.strich(C.weiss, 2, 0, V.gold, 60), B.text(zeichen, d * .62, { Size: P.ud(1, 0, 1, -4), Font: 'kanji', TextColor3: C.goldH }), sk]);
  E('Frame', { Name: 'Punkt', Size: P.o(14, 14), Position: P.ud(1, -2, 0, 2), AnchorPoint: P.v2(.5, .5), BackgroundColor3: C.rot, BorderSizePixel: 0, Visible: false, ZIndex: 4, Parent: k }, [B.kreis(), B.strich(C.goldH, 2)]);
  B.gefuehl(k, sk); P.klick(k, fn); return k;
}
function zeichne() {
  P.leere(U.gui); const a = P.schirm(), hoch = a.art === 'hoch', s = hoch ? H.klemme(a.b / 400, .8, 1.1) : H.klemme(Math.min(a.h / 760, a.b / 1080), .62, 1.15);
  const rand = hoch ? 10 : 16;
  // Jademünzen
  const links = B.rahmen({ Name: 'Links', Size: P.o(260, 140), Position: P.o(rand, rand + a.oben), Parent: U.gui }, [B.skaliert(s)]);
  const pille = E('Frame', { Name: 'Jade', Size: P.o(170, 50), BackgroundColor3: C.weiss, BorderSizePixel: 0, Parent: links }, [B.ecke(25), B.verlauf(V.lack, 90), B.strich(C.weiss, 2.5, 0, V.gold, 20), B.jade(42, { Position: P.o(4, 4) })]);
  U.jade = B.text(H.tausender(U.zahl), 28, { Name: 'Zahl', Size: P.ud(1, -66, 1, 0), Position: P.o(54, 0), Font: 'dick', TextColor3: C.goldH, TextXAlignment: 'Left', Parent: pille }); U.pille = pille;
  const d = hoch ? 50 : a.touch ? Math.max(50, Math.ceil(44 / s)) : 50; U.knoepfe.buch = knopf('巻', 'Questbuch', d, () => { if (oeffne.buch) oeffne.buch(); }, { Position: hoch ? P.o(a.b / s - rand * 2 / s - d * 2 - 10, 0) : P.o(0, 62), Parent: links });
  U.knoepfe.sammlung = knopf('貨', 'Sammlung', d, () => { if (oeffne.sammlung) oeffne.sammlung(); }, { Position: hoch ? P.o(a.b / s - rand * 2 / s - d, 0) : P.o(d + 10, 62), Parent: links });
  U.knoepfe.karte = knopf('図', 'Weltkarte', d, () => { if (oeffne.karte) oeffne.karte(); }, { Position: hoch ? P.o(0, 60) : P.o(d * 2 + 20, 62), Parent: links });
  if (oeffne.heim) U.knoepfe.heim = knopf('帰', 'Heimweg', d, () => { if (oeffne.heim) oeffne.heim(); }, { Position: hoch ? P.o(a.b / s - rand * 2 / s - d * 3 - 20, 0) : P.o(d * 3 + 30, 62), Parent: links });
  if (!a.touch && !hoch) { B.text('K', 17, { Size: P.o(50, 18), Position: P.o(120, 114), Font: 'dick', TextColor3: C.goldH, Parent: links }, [B.strich(C.lack0, 2)]); if (oeffne.heim) B.text('H', 17, { Size: P.o(50, 18), Position: P.o(180, 114), Font: 'dick', TextColor3: C.goldH, Parent: links }, [B.strich(C.lack0, 2)]); B.text('J', 17, { Size: P.o(50, 18), Position: P.o(0, 114), Font: 'dick', TextColor3: C.goldH, Parent: links }, [B.strich(C.lack0, 2)]); B.text('M', 17, { Size: P.o(50, 18), Position: P.o(60, 114), Font: 'dick', TextColor3: C.goldH, Parent: links }, [B.strich(C.lack0, 2)]); }
  // Fünf Siegel
  const w = 46, b = 5 * w + 4 * 8 + 28, mitte = E('Frame', { Name: 'Siegel', Size: P.o(b, 64), Position: hoch ? P.ud(.5, 0, 0, rand + a.oben + 58 * s) : P.ud(.5, 0, 0, rand), AnchorPoint: P.v2(.5, 0), BackgroundColor3: C.weiss, BackgroundTransparency: .12, BorderSizePixel: 0, Parent: U.gui }, [B.ecke(18), B.verlauf(V.lack, 90), B.strich(C.gold, 1.5, .45), B.skaliert(hoch ? s * .86 : s)]);
  U.siegel = {}; U.siegelBox = mitte; D.GEBER.forEach((g, i) => { const f = B.rahmen({ Name: g.id, Size: P.o(w, 60), Position: P.o(14 + i * (w + 8), 5), Parent: mitte }); H.setzeFeld(U.siegel, g.id, f); });
  if (U.kompass) U.kompass(U.gui, { Position: P.ud(.5, 0, 0, hoch ? rand + a.oben + 118 * s : rand + (a.art === 'quer' ? 74 : 70) * s) }, a.art === 'quer' ? s * 1.28 : s);
  // Laufende Quest
  U.quest = B.rahmen({ Name: 'Quest', Size: P.o(300, 120), Position: hoch ? P.ud(.5, 0, 0, rand + a.oben + 158 * s) : P.ud(1, -rand, 0, rand), AnchorPoint: hoch ? P.v2(.5, 0) : P.v2(1, 0), Parent: U.gui }, [B.skaliert(s)]);
  // Ansprechen
  U.ansage = B.rahmen({ Name: 'Ansage', Size: P.o(420, 62), Position: P.ud(.5, 0, 1, hoch ? -190 * s : -34 * s), AnchorPoint: P.v2(.5, 1), Visible: false, Parent: U.gui }, [B.skaliert(hoch ? s : Math.max(s, .8))]); U.ansageText = '';
  U.s = s; U.hoch = hoch; frisch(); questAnzeige();
}
// Siegel, Zahl und Sichtbarkeit nach jeder Änderung
export function frisch() {
  if (!U.gui) return; U.gui.Visible = U.sicht && frei();
  for (const g of D.GEBER) { const k = feld(U.siegel, g.id); if (k) { P.leere(k); const an = feld(S.stand.muenzen, g.muenze) !== undefined; B.stempel(g.kanji, g.farbe, 42, an, { Position: P.o(2, 0), Parent: k }); g.quests.forEach((q, i) => { const da = feld(S.stand.quests, q.id) !== undefined; B.raute(8, da ? P.farbe(g.farbe) : C.lack3, { Position: P.o(9 + i * 14, 51), Parent: k }); }); } }
  if (S.stand.jade !== U.zahl) zaehlHoch(S.stand.jade);
}
function zaehlHoch(ziel) {
  const von = U.zahl, d = Math.min(1.4, .4 + Math.abs(ziel - von) / 160); U.zahl = ziel; let t = 0; if (U.lauf) P.trenne(U.lauf);
  U.lauf = P.jedesBild((dt) => { t += dt; const k = H.glatt(t / d); if (P.lebt(U.jade)) U.jade.Text = H.tausender(H.zwischen(von, ziel, k) + .001); if (t >= d) { P.trenne(U.lauf); U.lauf = null; } });
  if (ziel > von && P.lebt(U.pille)) { const p = U.pille; P.tween(p, { Size: P.o(182, 54) }, .12); P.spaeter(.14, () => { if (P.lebt(p)) P.tween(p, { Size: P.o(170, 50) }, .5, 'Elastic'); }); }
}
export function zeige(an) { U.sicht = an; frisch(); }

// ── Laufende Quest ── k = { g, q, zahl, ziel, zeit, dauer, leben, abbruch() }
let gezeigt = null;
const uhrlauf = (k) => k.q.sterne !== undefined && k.saat !== 0;
function sterneUhr() { // Zeit bis zum nächsten verlorenen Stern
  const z = gezeigt; if (!z || !z.sterne) return; const q = z.k.q, t = P.jetzt() - z.k.seit, n = t <= q.sterne[0] ? 3 : t <= q.sterne[1] ? 2 : 1; if (n !== z.sternzahl) { const alt = z.sternzahl; z.sternzahl = n; P.leere(z.sterne); B.sterne(n, 23, { Parent: z.sterne }); if (alt > n) P.ton('hauch'); } z.sternuhr.Text = n > 1 ? `noch ${H.uhr(q.sterne[3 - n] - t)}` : 'Lass dir Zeit';
}
export function questAnzeige() {
  if (!P.lebt(U.quest)) return; P.leere(U.quest); gezeigt = null; const k = S.quest; if (!k) return;
  const g = k.g, q = k.q, a = feld(ARTEN, q.art), f = P.farbe(g.farbe);
  const p = E('Frame', { Name: 'Karte', Size: P.o(300, 0), AutomaticSize: 'Y', BackgroundColor3: C.weiss, BackgroundTransparency: .06, BorderSizePixel: 0, Parent: U.quest }, [B.ecke(16), B.verlauf(V.lack, 90), B.strich(f, 2, .2), B.rand(14, 10, 14, 12), B.liste(6)]);
  B.rahmen({ Size: P.ud(1, 0, 0, 34), LayoutOrder: 1, Parent: p }, [B.marke(a.zeichen, 32, a.farbe, { Position: P.o(0, 1) }), B.text(q.titel, 24, { Size: P.ud(1, -80, 1, 0), Position: P.o(42, 0), Font: 'titel', TextColor3: C.goldH, TextXAlignment: 'Left' }), k.abbruch ? B.kreuz(() => { if (S.quest === k) k.abbruch(); }, { Size: P.o(34, 34), Position: P.ud(1, -14, .5, 0), AnchorPoint: P.v2(.5, .5) }) : false]);
  gezeigt = { k }; if (k.text) gezeigt.text = B.text(k.text, 17, { Size: P.ud(1, 0, 0, 20), AutomaticSize: 'Y', TextWrapped: true, TextXAlignment: 'Left', TextColor3: C.grau, LayoutOrder: 2, Parent: p });
  if (k.ziel !== undefined) { const z = B.rahmen({ Size: P.ud(1, 0, 0, 26), LayoutOrder: 3, Parent: p }); gezeigt.zahl = B.text('', 20, { Size: P.ud(1, 0, 1, 0), Font: 'dick', TextXAlignment: 'Right', Parent: z }); const b = B.balken(190, 14, P.verlauf([[0, H.mischfarbe(g.farbe, '#ffffff', .45)], [1, g.farbe]]), { Position: P.o(2, 6) }); b.rahmen.Parent = z; gezeigt.balken = b; }
  if (k.zeit !== undefined) { const z = B.rahmen({ Size: P.ud(1, 0, 0, 34), LayoutOrder: 4, Parent: p }); gezeigt.uhr = B.text('', 30, { Size: P.o(90, 34), Font: 'dick', TextXAlignment: 'Left', TextColor3: C.goldH, Parent: z }); const b = B.balken(170, 12, V.goldRuhig, { Position: P.o(98, 11) }); b.rahmen.Parent = z; gezeigt.zeit = b; }
  if (k.leben !== undefined) { const z = B.rahmen({ Size: P.ud(1, 0, 0, 24), LayoutOrder: 5, Parent: p }, [B.liste(8, { quer: true, y: 'Center' })]); gezeigt.leben = z; gezeigt.lebenZahl = -1; }
  if (uhrlauf(k)) { const z = B.rahmen({ Size: P.ud(1, 0, 0, 28), LayoutOrder: 6, Parent: p }); gezeigt.sterne = B.rahmen({ Size: P.o(80, 28), Parent: z }); gezeigt.sternzahl = 0; gezeigt.sternuhr = B.text('', 18, { Size: P.ud(1, -84, 1, 0), Position: P.o(82, 0), TextXAlignment: 'Left', TextColor3: C.goldH, Parent: z }); sterneUhr(); }
  questWerte(true);
}
export function questWerte(sofort = false) {
  const z = gezeigt; if (!z || z.k !== S.quest) return; const k = z.k, d = sofort ? 0 : .3;
  if (z.zahl) { z.zahl.Text = `${k.zahl} / ${k.ziel}`; z.balken.setze(k.zahl / k.ziel, d); } if (z.uhr) { z.uhr.Text = H.uhr(k.zeit); z.uhr.TextColor3 = k.zeit < 8 ? C.rot : C.goldH; z.zeit.setze(k.zeit / k.dauer, .1); }
  if (z.leben && z.lebenZahl !== k.leben) { z.lebenZahl = k.leben; P.leere(z.leben); for (let i = 0; i < k.lebenMax; i++) B.rahmen({ Size: P.o(22, 22), LayoutOrder: i, Parent: z.leben }, [B.raute(15, i < k.leben ? C.weiss : C.lack3, { Position: P.o(11, 11) }, i < k.leben ? V.rot : null)]); }
  if (z.text && k.text) z.text.Text = k.text;
}

// ── Ansprechen ── zeigt „E  Mit Akari sprechen“; auf dem Handy ein großer Knopf
export function ansage(text, fn) {
  const a = U.ansage; if (!P.lebt(a)) return; if (text === null) { if (U.ansageText !== '') { U.ansageText = ''; a.Visible = false; } return; } if (U.ansageText === text) return; U.ansageText = text; P.leere(a); a.Visible = true;
  const t = P.schirm().touch, sk = B.skaliert(.7), k = E('TextButton', { Name: 'Knopf', Text: '', AutomaticSize: 'X', Size: P.o(0, 58), Position: P.ud(.5, 0, .5, 0), AnchorPoint: P.v2(.5, .5), BackgroundColor3: C.weiss, BorderSizePixel: 0, AutoButtonColor: false, Parent: a }, [B.ecke(29), B.verlauf(t ? V.jadeTief : V.lack, 90), B.strich(C.weiss, 2.5, 0, V.gold, 20), B.rand(9, 0, 26, 0), B.liste(12, { quer: true, y: 'Center' }), sk]);
  B.marke(t ? '話' : 'E', 42, B.HEX.jade, { LayoutOrder: 1, Parent: k }, t ? 'kanji' : 'dick'); B.text(text, 23, { AutomaticSize: 'X', Size: P.o(0, 58), LayoutOrder: 2, Font: 'dick', Parent: k });
  P.tween(sk, { Scale: 1 }, .28, 'Back'); B.gefuehl(k, sk); P.klick(k, fn);
}

// ── Hinweise ──
export function hinweis(text, hex = null) {
  const a = P.schirm(), s = U.s ?? 1, n = U.hinweise.length, sk = B.skaliert(.8), y = (a.art === 'hoch' ? (S.quest ? 366 : 206) : a.art === 'quer' ? 158 : 134) * s + (a.art === 'hoch' ? a.oben : 0), l = B.rahmen({ Size: P.ud(1, 0, 0, 50), Position: P.o(0, y + n * 50 * s), Parent: U.oben });
  const p = E('CanvasGroup', { AutomaticSize: 'X', Size: P.o(0, 44), Position: P.ud(.5, 0, 0, 3), AnchorPoint: P.v2(.5, 0), BackgroundColor3: C.weiss, BorderSizePixel: 0, GroupTransparency: 1, Parent: l }, [B.ecke(22), B.verlauf(V.lack, 90), B.rand(20, 0, 20, 0), B.liste(10, { quer: true, y: 'Center' }), sk]);
  B.rahmen({ Size: P.o(14, 14), LayoutOrder: 1, Parent: p }, [B.raute(11, hex ? P.farbe(hex) : C.gold, { Position: P.o(7, 7) })]); B.text(text, a.art === 'hoch' ? 17 : a.art === 'quer' ? 26 : 21, { AutomaticSize: 'X', Size: P.o(0, 44), LayoutOrder: 2, Parent: p });
  U.hinweise.push(l); P.tween(p, { GroupTransparency: 0 }, .2); P.tween(sk, { Scale: s }, .35, 'Back');
  P.spaeter(2.6 + text.length * .02, () => { P.tween(p, { GroupTransparency: 1 }, .35); P.spaeter(.36, () => { P.weg(l); U.hinweise = U.hinweise.filter((x) => x !== l); U.hinweise.forEach((x, i) => { P.tween(x, { Position: P.o(0, y + i * 50 * s) }, .25); }); }); });
}
// Vor großen Momenten räumen Hinweise den Platz
export function hinweiseWeg() { for (const l of U.hinweise) P.weg(l); U.hinweise = []; }
// ── Großer Schriftzug mit Pinselstrich ──
export function* banner(titel, unter = '', kanji = '', hex = '#d8352a', dauer = 1.9) {
  const a = P.schirm(), hoch = a.art === 'hoch', s = hoch ? a.b / 460 : H.klemme(Math.min(a.h / 640, a.b / 900), .55, 1.3), l = B.rahmen({ Size: P.o(1000, 260), Position: P.ud(.5, 0, .42, 0), AnchorPoint: P.v2(.5, .5), Parent: U.oben }, [B.skaliert(s)]);
  const b = hoch ? 440 : 900, w = B.rahmen({ Size: P.o(0, 170), Position: P.ud(.5, -b / 2, .5, -85), ClipsDescendants: true, Parent: l }, [B.pinsel(b, 170, C.lack0, {}, 19)]), t = B.goldtext(titel, hoch ? 54 : 84, { Size: P.o(b, 110), Position: P.ud(.5, 0, .5, unter === '' ? 0 : -18), AnchorPoint: P.v2(.5, .5), TextTransparency: 1, ZIndex: 3, Parent: l });
  const u = B.text(unter, hoch ? 20 : 27, { Size: P.o(b, 40), Position: P.ud(.5, 0, .5, 46), AnchorPoint: P.v2(.5, .5), TextTransparency: 1, ZIndex: 3, Parent: l }); let k = null;
  P.tween(w, { Size: P.o(b, 170) }, .34, 'Quart'); P.ton('pinsel'); yield .14; P.tween(t, { TextTransparency: 0 }, .25); P.tween(u, { TextTransparency: 0 }, .5);
  if (kanji !== '') { const sk = B.skaliert(2.4); k = B.rahmen({ Size: P.o(92, 92), Position: P.ud(.5, hoch ? 156 : 372, .5, hoch ? 106 : 40), AnchorPoint: P.v2(.5, .5), Rotation: -9, ZIndex: 6, Parent: l }, [E('Frame', { Size: P.ud(1, 0, 1, 0), BackgroundColor3: P.farbe(hex), BorderSizePixel: 0 }, [B.ecke(14), B.strich(C.goldH, 3, .2)]), B.text(kanji, 74, { Size: P.ud(1, 0, 1, 0), Font: 'kanji', TextColor3: C.papier, ZIndex: 2 }), sk]); yield .16; P.tween(sk, { Scale: 1 }, .16, 'Quad', 'In'); yield .15; P.ton('stempel'); P.wackel(.18, .2); }
  yield dauer; P.tween(t, { TextTransparency: 1 }, .2); P.tween(u, { TextTransparency: 1 }, .2); if (k) P.weg(k); P.tween(w, { Size: P.o(0, 170), Position: P.ud(.5, b / 2, .5, -85) }, .3, 'Quart', 'In'); yield .32; P.weg(l);
}
// Drei, zwei, eins
export function* zaehle(farbe = '#ffd27a') {
  for (const [z, t] of [['参', '3'], ['弐', '2'], ['壱', '1'], ['始', 'Los!']]) { const sk = B.skaliert(1.9), k = B.rahmen({ Size: P.o(260, 260), Position: P.ud(.5, 0, .44, 0), AnchorPoint: P.v2(.5, .5), Parent: U.oben }, [B.schein(250, P.farbe(farbe), .05, { Position: P.ud(.5, 0, .5, 0) }), B.text(z, 190, { Size: P.ud(1, 0, 1, -30), Font: 'kanji', TextColor3: C.papier, ZIndex: 2 }, [B.strich(C.lack0, 5)]), B.text(t, 40, { Size: P.ud(1, 0, 0, 44), Position: P.ud(0, 0, 1, -48), Font: 'dick', TextColor3: P.farbe(farbe), ZIndex: 3 }, [B.strich(C.lack0, 3)]), sk]); P.tween(sk, { Scale: .92 }, .3, 'Quart'); P.ton(t === 'Los!' ? 'gong' : 'don'); yield t === 'Los!' ? .5 : .62; P.weg(k); }
}
// Farbblitz über den ganzen Schirm
export function blitz(hex = '#ffffff', staerke = .8, dauer = .5) { const k = E('Frame', { Size: P.ud(1, 0, 1, 0), BackgroundColor3: P.farbe(hex), BackgroundTransparency: 1 - (P.ruhig() ? staerke * .3 : staerke), BorderSizePixel: 0, ZIndex: 0, Parent: U.oben }); P.tween(k, { BackgroundTransparency: 1 }, dauer); P.spaeter(dauer, () => { P.weg(k); }); }

// ── Schiebetüren aus Papier (Wechsel zwischen Orten) ──
let tuer = null;
function fluegel(seite, a) {
  const b = a.b / 2 + 2, k = [], sp = Math.max(3, Math.floor(b / 110)), ze = Math.max(4, Math.floor(a.h / 130)); for (let i = 1; i < sp; i++) k.push(E('Frame', { Size: P.ud(0, 5, 1, 0), Position: P.ud(i / sp, -2, 0, 0), BackgroundColor3: C.lack1, BorderSizePixel: 0, ZIndex: 2 })); for (let i = 1; i < ze; i++) k.push(E('Frame', { Size: P.ud(1, 0, 0, 5), Position: P.ud(0, 0, i / ze, -2), BackgroundColor3: C.lack1, BorderSizePixel: 0, ZIndex: 2 }));
  return E('Frame', { Size: P.ud(.5, 2, 1, 0), Position: P.ud(seite < 0 ? -.5 : 1, 0, 0, 0), BackgroundColor3: C.weiss, BorderSizePixel: 0, ClipsDescendants: true }, [B.verlauf(P.verlauf([[0, '#fff6e2'], [.5, '#ffe2b0'], [1, '#e7a86a']]), 90), ...k, E('Frame', { Size: P.ud(0, 16, 1, 0), Position: seite < 0 ? P.ud(1, -16, 0, 0) : P.ud(0, 0, 0, 0), BackgroundColor3: C.weiss, BorderSizePixel: 0, ZIndex: 3 }, [B.verlauf(V.lackRot, 0)])]);
}
export function* tueren(zu, kanji = '翡翠祭') {
  const d = .62; if (zu) {
    if (tuer) return; const a = P.schirm(), g = P.gui('Tueren', 60); P.fange(g); const l = fluegel(-1, a), r = fluegel(1, a); l.Parent = g; r.Parent = g; const gr = Math.min(a.b * .28, a.h * .34), w = E('CanvasGroup', { Size: P.o(gr * 3.4, gr * 1.6), Position: P.ud(.5, 0, .5, 0), AnchorPoint: P.v2(.5, .5), BackgroundTransparency: 1, BorderSizePixel: 0, GroupTransparency: 1, ZIndex: 6, Parent: g }, [B.schein(gr * 1.6, C.rot, .1, { Position: P.ud(.5, 0, .5, 0) }), B.text(kanji, gr * .9, { Size: P.ud(1, 0, 1, 0), Font: 'kanji', TextColor3: C.rotD, ZIndex: 3 })]);
    tuer = { g, l, r, w, gr, tafel: null, text: null }; P.ton('tuer'); P.tween(l, { Position: P.ud(0, 0, 0, 0) }, d, 'Quart', 'In'); P.tween(r, { Position: P.ud(.5, 0, 0, 0) }, d, 'Quart', 'In'); yield d; P.ton('klack'); P.tween(w, { GroupTransparency: 0 }, .25); yield .35;
  } else { const t = tuer; if (!t) return; tuer = null; if (t.text) P.weg(t.tafel); P.tween(t.w, { GroupTransparency: 1 }, .2); yield .15; P.ton('tuer'); P.tween(t.l, { Position: P.ud(-.5, -10, 0, 0) }, d, 'Quart', 'InOut'); P.tween(t.r, { Position: P.ud(1, 10, 0, 0) }, d, 'Quart', 'InOut'); yield d; P.weg(t.g); }
}
// Zeile unter dem Zeichen, solange die Türen zu sind (Laden der Festwelt, Meldungen)
export function tuerText(text) {
  const t = tuer; if (!t) return; if (!t.text) {
    const hoch = P.schirm().art === 'hoch'; t.tafel = E('Frame', { AutomaticSize: 'X', Size: P.o(0, 46), Position: P.ud(.5, 0, .5, t.gr * .72), AnchorPoint: P.v2(.5, 0), BackgroundColor3: C.weiss, BorderSizePixel: 0, ZIndex: 7, Parent: t.g }, [B.ecke(23), B.verlauf(V.lack, 90), B.strich(C.weiss, 2, 0, V.gold, 20), B.rand(22, 0, 22, 0), B.liste(0, { quer: true, y: 'Center' })]);
    t.text = B.text('', hoch ? 17 : 21, { AutomaticSize: 'X', Size: P.o(0, 46), Font: 'dick', TextColor3: C.papier, Parent: t.tafel });
  }
  t.text.Text = text;
}
export { R };
