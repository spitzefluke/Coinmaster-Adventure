// Bausteine der Oberfläche „Hisui“: schwarzer Lack, Blattgold, Zinnober und Jade.
// Alles entsteht aus Frames, Verläufen, Strichen und Text. Es braucht keine hochgeladenen Bilder.
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';

const f = P.farbe, E = P.E;
export const HEX = { lack0: '#0b0710', lack1: '#160e1f', lack2: '#251733', lack3: '#3a2547', gold: '#e8b64a', goldH: '#ffe9ae', goldD: '#8a5a1c', rot: '#d8352a', rotD: '#7a1620', jade: '#38f0a8', jadeM: '#17a877', jadeD: '#0b4637', papier: '#fff4df', grau: '#c3b2cf', blau: '#5aa2ff' };
export const C = { lack0: f(HEX.lack0), lack1: f(HEX.lack1), lack2: f(HEX.lack2), lack3: f(HEX.lack3), gold: f(HEX.gold), goldH: f(HEX.goldH), goldD: f(HEX.goldD), rot: f(HEX.rot), rotD: f(HEX.rotD), jade: f(HEX.jade), jadeM: f(HEX.jadeM), jadeD: f(HEX.jadeD), papier: f(HEX.papier), grau: f(HEX.grau), blau: f(HEX.blau), weiss: f('#ffffff'), schwarz: f('#000000') };
export const V = {
  gold: P.verlauf([[0, '#fff3c4'], [.28, '#eebf55'], [.55, '#a06c1f'], [.78, '#f2cb69'], [1, '#fff0b8']]), goldRuhig: P.verlauf([[0, '#ffe9ae'], [1, '#b67f28']]),
  lack: P.verlauf([[0, '#2c1b3b'], [.45, '#1a1026'], [1, '#0b0710']]), lackRot: P.verlauf([[0, '#a3222a'], [.5, '#7a1620'], [1, '#430b14']]), jade: P.verlauf([[0, '#58f7bb'], [.5, '#1fbf87'], [1, '#0d6e51']]), jadeTief: P.verlauf([[0, '#14694f'], [1, '#07291f']]),
  rot: P.verlauf([[0, '#ff6a4e'], [.5, '#d8352a'], [1, '#8d1a1e']]), dunkel: P.verlauf([[0, '#4a3159'], [1, '#22142f']]), papier: P.verlauf([[0, '#fffaf0'], [1, '#f0dcb8']]) };
const aus = P.v2(.5, .5);
export const ecke = (r) => E('UICorner', { CornerRadius: P.udim(0, r) });
export const kreis = () => E('UICorner', { CornerRadius: P.udim(1, 0) });
export const verlauf = (v, dreh = 90, t = 0) => E('UIGradient', { Color: v, Rotation: dreh, Transparency: t });
export const strich = (farbe, dicke, t = 0, v = null, dreh = 45) => E('UIStroke', { Color: farbe, Thickness: dicke, Transparency: t }, v ? [verlauf(v, dreh)] : []);
export const rand = (l, o, r, u) => E('UIPadding', { PaddingLeft: P.udim(0, l), PaddingTop: P.udim(0, o), PaddingRight: P.udim(0, r ?? l), PaddingBottom: P.udim(0, u ?? o) });
export const liste = (abst, o = {}) => E('UIListLayout', { FillDirection: o.quer ? 'Horizontal' : 'Vertical', Padding: P.udim(0, abst), HorizontalAlignment: o.x ?? 'Left', VerticalAlignment: o.y ?? 'Top', SortOrder: 'LayoutOrder' });
export const raster = (b, h, ab, o = {}) => E('UIGridLayout', { CellSize: P.o(b, h), CellPadding: P.o(ab, ab), HorizontalAlignment: o.x ?? 'Left', VerticalAlignment: o.y ?? 'Top', SortOrder: 'LayoutOrder' });

// Rahmen: unsichtbar, wenn keine Farbe angegeben ist
export function rahmen(eig, kinder = []) { return E('Frame', { BackgroundTransparency: eig.BackgroundColor3 ? 0 : 1, BorderSizePixel: 0, ...eig }, kinder); }
export function text(inhalt, groesse, eig = {}, kinder = []) { return E('TextLabel', { Text: inhalt, TextSize: groesse, TextColor3: C.papier, Font: 'text', BackgroundTransparency: 1, BorderSizePixel: 0, ...eig }, kinder); }
// Dunkler Verlauf am oberen Rand, damit Titel über der hellen Welt lesbar bleiben
export const schleier = (h, eig = {}) => E('Frame', { Name: 'Schleier', Size: P.ud(1, 0, 0, h), BackgroundColor3: C.lack0, BorderSizePixel: 0, ZIndex: 0, ...eig }, [verlauf(P.verlauf([[0, '#ffffff'], [1, '#ffffff']]), 90, P.zfolge([[0, .12], [.55, .45], [1, 1]]))]);
export const goldtext = (inhalt, groesse, eig = {}) => text(inhalt, groesse, { Font: 'titel', TextColor3: C.weiss, ...eig }, [verlauf(V.gold, 90), strich(C.lack0, 2)]);
export const skaliert = (s = 1) => E('UIScale', { Name: 'UIScale', Scale: s });

// Runder Lichtschein aus durchsichtigen Scheiben
export function schein(d, farbe, staerke = .07, eig = {}) {
  const k = []; for (let i = 0; i < 7; i++) { const r = d * (1 - i * .125); k.push(E('Frame', { Size: P.o(r, r), Position: P.ud(.5, 0, .5, 0), AnchorPoint: aus, BackgroundColor3: farbe, BackgroundTransparency: 1 - staerke, BorderSizePixel: 0 }, [kreis()])); }
  return rahmen({ Size: P.o(d, d), AnchorPoint: aus, ZIndex: 0, ...eig }, k);
}
// Kleine Raute
export const raute = (d, farbe, eig = {}, v = null) => E('Frame', { Size: P.o(d, d), Rotation: 45, AnchorPoint: aus, BackgroundColor3: farbe, BorderSizePixel: 0, ...eig }, v ? [verlauf(v, 45)] : []);

// Pinselstrich: viele dünne Balken mit ausgefransten Enden
export function pinsel(b, h, farbe, eig = {}, n = 13) {
  const k = []; for (let i = 0; i < n; i++) { const q = (i + .5) / n, z = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5) % 1, z2 = Math.abs(Math.sin(i * 78.233 + 1.7) * 12543.3) % 1, bauch = 1 - Math.abs(q - .5) * .34; const w = b * bauch * (.84 + z * .16), x = b * (1 - bauch) * .5 + b * (.05 * z2 - .01); k.push(E('Frame', { Size: P.o(w, h / n + 1.6), Position: P.o(x, q * h - h / n / 2), BackgroundColor3: farbe, BackgroundTransparency: (i === 0 || i === n - 1) ? .45 : (z > .86 ? .28 : .02), BorderSizePixel: 0 }, [ecke(3)])); }
  return E('Frame', { Size: P.o(b, h), BackgroundTransparency: 1, BorderSizePixel: 0, ClipsDescendants: true, ...eig }, k);
}
// Wellenmuster (Seigaiha) als ruhiger Hintergrund
export function wellen(b, h, d, farbe, t, eig = {}) {
  const k = [], zeilen = Math.ceil(h / (d * .25)) + 1, sp = Math.ceil(b / d) + 1;
  for (let z = 0; z < zeilen; z++) for (let s = 0; s < sp; s++) { const x = s * d - (z % 2) * d / 2, y = z * d * .25; k.push(E('Frame', { Size: P.o(d, d), Position: P.o(x, y), BackgroundColor3: C.lack1, BackgroundTransparency: 0, BorderSizePixel: 0, ZIndex: z + 1 }, [kreis(), strich(farbe, 1.5, t), E('Frame', { Size: P.o(d * .56, d * .56), Position: P.ud(.5, 0, .5, 0), AnchorPoint: aus, BackgroundTransparency: 1 }, [kreis(), strich(farbe, 1.5, t)])])); }
  return E('CanvasGroup', { Size: P.o(b, h), BackgroundTransparency: 1, BorderSizePixel: 0, ...eig }, k);
}
// Goldene Eckzier
function eckzier(ax, ay, l) {
  const sx = ax < .5 ? 1 : -1, sy = ay < .5 ? 1 : -1, g = (b, h, x, y) => E('Frame', { Size: P.o(b, h), Position: P.ud(ax, x * sx, ay, y * sy), AnchorPoint: P.v2(ax, ay), BackgroundColor3: C.gold, BorderSizePixel: 0 });
  return [g(l, 2, 12, 12), g(2, l, 12, 12), g(l * .42, 2, 18, 18), g(2, l * .42, 18, 18), raute(9, C.goldH, { Position: P.ud(ax, 13 * sx, ay, 13 * sy) }, V.gold)];
}

// ── Tafel: das große Fenster ──
export function tafel(b, h, eig = {}, kinder = []) {
  const zier = []; for (const x of [0, 1]) for (const y of [0, 1]) for (const e of eckzier(x, y, 46)) zier.push(e);
  return E('Frame', { Name: 'Tafel', Size: P.o(b, h), BackgroundColor3: C.weiss, BorderSizePixel: 0, ...eig }, [ecke(20), verlauf(V.lack, 90), strich(C.weiss, 3, 0, V.gold, 35),
    E('CanvasGroup', { Name: 'Muster', Size: P.ud(1, 0, 1, 0), BackgroundTransparency: 1, BorderSizePixel: 0, ZIndex: 0 }, [ecke(20), wellen(b, 96, 64, C.gold, .9, { Position: P.ud(0, 0, 1, -84) }),
      E('Frame', { Size: P.ud(1, 0, 0, 120), Position: P.ud(0, 0, 1, -120), BackgroundColor3: C.lack1, BorderSizePixel: 0, ZIndex: 30 }, [verlauf(P.verlauf([[0, '#ffffff'], [1, '#ffffff']]), 90, P.zfolge([[0, 0], [1, .85]]))]),
      E('Frame', { Size: P.ud(1, 0, 0, 90), BackgroundColor3: C.weiss, BorderSizePixel: 0 }, [verlauf(P.verlauf([[0, '#d8352a'], [1, '#d8352a']]), 90, P.zfolge([[0, .72], [1, 1]]))])]),
    E('Frame', { Name: 'Innenlinie', Size: P.ud(1, -16, 1, -16), Position: P.o(8, 8), BackgroundTransparency: 1, BorderSizePixel: 0 }, [ecke(14), strich(C.gold, 1, .6)]), ...zier, ...kinder]);
}
// Schild mit Titel, sitzt oben auf der Tafelkante
export function titelschild(titel, kanji, b, eig = {}) {
  const eng = b < 400, lang = eng && H.zeichen(titel).length > 11, gr = lang ? (H.zeichen(titel).length > 22 ? 25 : 29) : eng ? 35 : 42, kx = eng ? 26 : 44, rand = lang ? 34 : eng ? 64 : 90;
  return rahmen({ Name: 'Titel', Size: P.o(b, 62), Position: P.ud(.5, 0, 0, -30), AnchorPoint: P.v2(.5, 0), ZIndex: 5, ...eig }, [
    E('Frame', { Size: P.ud(1, -40, 0, 50), Position: P.o(20, 6), BackgroundColor3: C.weiss, BorderSizePixel: 0 }, [ecke(12), verlauf(V.lackRot, 90), strich(C.weiss, 2.5, 0, V.gold, 0)]),
    raute(26, C.weiss, { Position: P.ud(0, 20, 0, 31) }, V.gold), raute(26, C.weiss, { Position: P.ud(1, -20, 0, 31) }, V.gold), raute(14, C.rotD, { Position: P.ud(0, 20, 0, 31) }), raute(14, C.rotD, { Position: P.ud(1, -20, 0, 31) }),
    lang ? false : text(kanji, eng ? 32 : 40, { Size: P.o(46, 50), Position: P.o(kx, 6), Font: 'kanji', TextColor3: C.goldH }), lang ? false : text(kanji, eng ? 32 : 40, { Size: P.o(46, 50), Position: P.ud(1, -kx - 46, 0, 6), Font: 'kanji', TextColor3: C.goldH }), goldtext(titel, gr, { Size: P.ud(1, -2 * rand, 0, 50), Position: P.o(rand, 5) })]);
}
// ── Knöpfe ── art: jade, gold, rot, dunkel
const KNOPF = { jade: [V.jade, '#eafff5', '#07382b'], gold: [V.goldRuhig, '#3a2206', '#fff3c4'], rot: [V.rot, '#fff1e6', '#5c0f14'], dunkel: [V.dunkel, '#fff4df', '#150c1e'] };
export function knopf(inhalt, b, h, art, fn, eig = {}, kinder = []) {
  const s = feldKnopf(art), gr = eig._gross ?? Math.min(28, h * .48), sk = skaliert(1);
  const flaeche = E('Frame', { Name: 'Flaeche', Size: P.ud(1, 0, 1, -5), BackgroundColor3: C.weiss, BorderSizePixel: 0, ZIndex: 2 }, [ecke(Math.min(16, h * .3)), verlauf(s[0], 90), strich(art === 'dunkel' ? C.gold : C.weiss, 2, art === 'dunkel' ? .35 : 0, art === 'dunkel' ? null : V.goldRuhig, 90),
    E('Frame', { Size: P.ud(1, -12, 0, h * .3), Position: P.o(6, 4), BackgroundColor3: C.weiss, BorderSizePixel: 0 }, [ecke(Math.min(12, h * .2)), verlauf(P.verlauf([[0, '#ffffff'], [1, '#ffffff']]), 90, P.zfolge([[0, .68], [1, 1]]))]),
    text(inhalt, gr, { Name: 'Text', Size: P.ud(1, 0, 1, 0), Font: 'dick', TextColor3: f(s[1]), ZIndex: 3 }, art === 'gold' ? [] : [strich(f(s[2]), 1.5, .15)]), ...kinder]);
  const k = E('TextButton', { Name: `Knopf ${inhalt}`, Text: '', Size: P.o(b, h), BackgroundTransparency: 1, BorderSizePixel: 0, AutoButtonColor: false, ...eig }, [E('Frame', { Name: 'Schatten', Size: P.ud(1, 0, 1, -4), Position: P.o(0, 5), BackgroundColor3: f(s[2]), BorderSizePixel: 0 }, [ecke(Math.min(16, h * .3)), strich(C.lack0, 2, .2)]), flaeche, sk]);
  gefuehl(k, sk, flaeche); if (fn) P.klick(k, fn); return k;
}
function feldKnopf(art) { return art === 'jade' ? KNOPF.jade : art === 'gold' ? KNOPF.gold : art === 'rot' ? KNOPF.rot : KNOPF.dunkel; }
// Reaktion auf Finger und Maus: wächst, drückt sich ein, klackt
export function gefuehl(k, sk, flaeche = null) {
  P.ueber(k, () => { P.tween(sk, { Scale: 1.045 }, .16, 'Back'); P.ton('schweb'); }, () => { P.tween(sk, { Scale: 1 }, .16); if (flaeche) P.tween(flaeche, { Position: P.o(0, 0) }, .1); });
  P.gedrueckt(k, () => { if (flaeche) P.tween(flaeche, { Position: P.o(0, 4) }, .05); else P.tween(sk, { Scale: .94 }, .06); P.ton('klick'); }, () => { if (flaeche) P.tween(flaeche, { Position: P.o(0, 0) }, .18, 'Back'); else P.tween(sk, { Scale: 1.045 }, .16, 'Back'); });
}
export function knopfText(k, t) { P.kind(P.kind(k, 'Flaeche'), 'Text').Text = t; }
// Rundes Schließkreuz
export function kreuz(fn, eig = {}) {
  const sk = skaliert(1), b = (r) => E('Frame', { Size: P.o(20, 3.5), Position: P.ud(.5, 0, .5, 0), AnchorPoint: aus, Rotation: r, BackgroundColor3: C.papier, BorderSizePixel: 0 }, [ecke(2)]);
  const k = E('TextButton', { Name: 'Schliessen', Text: '', Size: P.o(48, 48), AnchorPoint: aus, Position: P.ud(1, -10, 0, 10), BackgroundColor3: C.weiss, BorderSizePixel: 0, AutoButtonColor: false, ZIndex: 9, ...eig }, [kreis(), verlauf(V.rot, 90), strich(C.weiss, 2.5, 0, V.gold, 90), b(45), b(-45), sk]);
  gefuehl(k, sk); P.klick(k, fn); return k;
}
// ── Siegelstempel ── fertig = leuchtet in seiner Farbe
export function stempel(kanji, hex, d, an, eig = {}) {
  const fa = f(hex); return rahmen({ Name: 'Stempel', Size: P.o(d, d), ...eig }, [an ? schein(d * 1.7, fa, .06, { Position: P.ud(.5, 0, .5, 0) }) : false,
    E('Frame', { Name: 'Scheibe', Size: P.ud(1, 0, 1, 0), BackgroundColor3: an ? f(H.mischfarbe(hex, '#0b0710', .55)) : C.lack1, BorderSizePixel: 0 }, [kreis(), strich(an ? C.weiss : C.lack3, d * .055, 0, an ? V.gold : null, 60),
      E('Frame', { Size: P.ud(1, -d * .2, 1, -d * .2), Position: P.ud(.5, 0, .5, 0), AnchorPoint: aus, BackgroundTransparency: 1 }, [kreis(), strich(an ? fa : C.lack3, d * .025, .1)]),
      text(kanji, d * .74, { Name: 'Zeichen', Size: P.ud(1, 0, 1, 0), Font: 'kanji', TextColor3: an ? f(H.mischfarbe(hex, '#ffffff', .72)) : f('#6a5578') })])]);
}
// Ein bis drei Sterne; leere Plätze bleiben dunkel
export function sterne(n, gr, eig = {}) { return rahmen({ Name: 'Sterne', Size: P.o(gr * 3.3, gr * 1.15), ...eig }, [0, 1, 2].map((i) => text('★', gr, { Name: `Stern ${i + 1}`, Size: P.o(gr * 1.1, gr * 1.15), Position: P.o(i * gr * 1.1, 0), TextColor3: i < n ? C.gold : C.lack3, Font: 'dick' }, [strich(i < n ? C.goldD : C.lack0, Math.max(1, gr * .07))]))); }
// Jademünze als Symbol
export function jade(d, eig = {}) {
  return E('Frame', { Name: 'Jade', Size: P.o(d, d), BackgroundColor3: C.weiss, BorderSizePixel: 0, ...eig }, [kreis(), verlauf(V.jade, 60), strich(f('#c9ffe9'), Math.max(1, d * .05), .05), E('Frame', { Size: P.ud(1, -d * .24, 1, -d * .24), Position: P.ud(.5, 0, .5, 0), AnchorPoint: aus, BackgroundTransparency: 1 }, [kreis(), strich(C.jadeD, Math.max(1, d * .045), .3)]),
    E('Frame', { Size: P.o(d * .3, d * .3), Position: P.ud(.5, 0, .5, 0), AnchorPoint: aus, BackgroundColor3: C.lack0, BorderSizePixel: 0 }, [ecke(d * .05), strich(f('#c9ffe9'), Math.max(1, d * .045), .1)])]);
}
// Preis: Symbol und Zahl nebeneinander
export function preis(n, gr, eig = {}, farbe = C.goldH) { return rahmen({ Name: 'Preis', AutomaticSize: 'X', Size: P.o(0, gr * 1.3), ...eig }, [liste(gr * .26, { quer: true, y: 'Center', x: eig._mittig ? 'Center' : 'Left' }), jade(gr * 1.02), text(H.tausender(n), gr * 1.12, { Name: 'Zahl', Font: 'dick', TextColor3: farbe, AutomaticSize: 'X', Size: P.o(0, gr * 1.3), LayoutOrder: 2 })]); }
// Fortschrittsbalken; liefert { rahmen, setze(anteil) }
export function balken(b, h, v, eig = {}) {
  const fuell = E('Frame', { Name: 'Fuellung', Size: P.ud(0, 0, 1, 0), BackgroundColor3: C.weiss, BorderSizePixel: 0 }, [kreis(), verlauf(v ?? V.jade, 90)]);
  const r = E('Frame', { Name: 'Balken', Size: P.o(b, h), BackgroundColor3: C.lack0, BorderSizePixel: 0, ...eig }, [kreis(), strich(C.gold, 1.5, .35), rahmen({ Size: P.ud(1, -4, 1, -4), Position: P.o(2, 2) }, [fuell])]);
  return { rahmen: r, fuell, setze: (a, dauer = .3) => { P.tween(fuell, { Size: P.ud(H.klemme(a, 0, 1), 0, 1, 0) }, dauer, 'Quad'); } };
}
// Schriftzeichen im Kästchen (Art der Quest, Tasten)
export function marke(zeichen, d, hex, eig = {}, font = 'kanji') { return E('Frame', { Name: 'Marke', Size: P.o(d, d), BackgroundColor3: f(H.mischfarbe(hex, '#0b0710', .62)), BorderSizePixel: 0, ...eig }, [ecke(d * .24), strich(f(hex), Math.max(1.5, d * .045), .15), text(zeichen, d * (font === 'kanji' ? .74 : .62), { Size: P.ud(1, 0, 1, 0), Font: font, TextColor3: f(H.mischfarbe(hex, '#ffffff', .7)) })]); }
// Trennlinie mit Raute
export const trenner = (b, eig = {}) => rahmen({ Size: P.o(b, 14), ...eig }, [E('Frame', { Size: P.ud(1, 0, 0, 1.5), Position: P.ud(0, 0, .5, 0), BackgroundColor3: C.gold, BorderSizePixel: 0 }, [verlauf(P.verlauf([[0, '#ffffff'], [1, '#ffffff']]), 0, P.zfolge([[0, 1], [.5, .2], [1, 1]]))]), raute(9, C.weiss, { Position: P.ud(.5, 0, .5, 0) }, V.gold)]);
// Dunkle Karte für Listen
export function karte(b, h, eig = {}, kinder = []) { return E('Frame', { Size: P.o(b, h), BackgroundColor3: C.weiss, BorderSizePixel: 0, ...eig }, [ecke(14), verlauf(P.verlauf([[0, '#37234a'], [1, '#1b1127']]), 90), strich(C.gold, 1.5, .6), ...kinder]); }
// Erledigt-Stempel 達 schräg über einer Karte
export const erledigt = (d, eig = {}) => rahmen({ Size: P.o(d, d), Rotation: -14, ...eig }, [E('Frame', { Size: P.ud(1, 0, 1, 0), BackgroundTransparency: 1 }, [ecke(d * .2), strich(C.rot, d * .06)]), text('達', d * .84, { Size: P.ud(1, 0, 1, 0), Font: 'kanji', TextColor3: C.rot })]);
