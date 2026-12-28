// Weltkarte: alle Gebiete auf einen Blick, Wegweiser und Schnellreise zu entdeckten Orten
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as D from '../daten.js';
import * as R from './regeln.js';
import * as B from './teile.js';
import * as F from './fenster.js';
import { S } from './sitzung.js';

const C = B.C, V = B.V, W = D.KARTE, MITTE = P.v2(.5, .5), Z = { wahl: 'dorf', pfeil: null };
export const los = { reise: null, leite: null }; // setzt ablauf.js
const VERSATZ = { gipfel: [34, 26], berg: [-30, -14], ausblick: [14, -16], burg: [-14, 10] }; // damit sich die Knöpfe nicht berühren

const offen = (o) => R.erreichbar(S.stand, o);
export function entdeckte() { let n = 0; for (const o of D.REISE) if (offen(o)) n++; return n; }

function zeichneLand(k, m) {
  const x = (v) => (v - W.x) * m, y = (v) => (v - W.z) * m, flaeche = (f, dy, hex, z) => { P.E('Frame', { Size: P.o(f[2] * m, f[3] * m), Position: P.o(x(f[0]), y(f[1]) + dy), AnchorPoint: MITTE, BackgroundColor3: P.farbe(hex), BorderSizePixel: 0, ZIndex: z, Parent: k }, [B.ecke(f[4] * Math.min(f[2], f[3]) * m / 2)]); };
  const linie = (a, b, breit, hex, z) => { const dx = x(b[0]) - x(a[0]), dy = y(b[1]) - y(a[1]), l = H.hypot(dx, dy); P.E('Frame', { Size: P.o(l + breit * m, breit * m), Position: P.o((x(a[0]) + x(b[0])) / 2, (y(a[1]) + y(b[1])) / 2), AnchorPoint: MITTE, Rotation: Math.atan2(dy, dx) * 57.29578, BackgroundColor3: P.farbe(hex), BorderSizePixel: 0, ZIndex: z, Parent: k }, [B.kreis()]); };
  // Wolkenmeer, Inselränder, Land, Fluss, Wege
  [[40, 30, 190, 60], [470, 26, 230, 64], [150, 640, 260, 70], [820, 520, 220, 60], [860, 90, 200, 54], [60, 500, 200, 60], [430, 690, 300, 60], [270, 120, 120, 40], [660, 160, 130, 40]].forEach((w) => { P.E('Frame', { Size: P.o(w[2] * m, w[3] * m), Position: P.o(w[0] * m, w[1] * m), AnchorPoint: MITTE, BackgroundColor3: P.farbe('#dfe6ff'), BackgroundTransparency: .82, BorderSizePixel: 0, Parent: k }, [B.kreis()]); });
  for (const f of W.flaechen) flaeche(f, 11 * m, '#1c1a30', 2); for (const f of W.flaechen) flaeche(f, 5 * m, H.mischfarbe(f[5], '#2a1c30', .55), 3); for (const f of W.flaechen) flaeche(f, 0, f[5], 4);
  for (let i = 1; i < W.fluss.length; i++) linie(W.fluss[i - 1], W.fluss[i], 17, '#4ab0d8', 5); for (const w of W.wege) linie([w[0], w[1]], [w[2], w[3]], w[4], w[5], 6);
}
function nebel(k, m, g) { // noch unentdecktes Gebiet liegt unter Wolken
  g.kreise.forEach((q, i) => { P.E('Frame', { Size: P.o(q[2] * 2.1 * m, q[2] * 1.75 * m), Position: P.o((q[0] - W.x) * m, (q[1] - W.z) * m), AnchorPoint: MITTE, BackgroundColor3: P.farbe(i % 2 === 0 ? '#c9d2ee' : '#dfe6fa'), BackgroundTransparency: .1, BorderSizePixel: 0, ZIndex: 7, Parent: k }, [B.kreis()]); });
  g.kreise.forEach((q, i) => { P.E('Frame', { Size: P.o(q[2] * 1.3 * m, q[2] * .8 * m), Position: P.o((q[0] - W.x + (i % 2 === 0 ? -14 : 12)) * m, (q[1] - W.z - 12) * m), AnchorPoint: MITTE, BackgroundColor3: P.farbe('#f4f7ff'), BackgroundTransparency: .25, BorderSizePixel: 0, ZIndex: 8, Parent: k }, [B.kreis()]); });
}
function pin(k, m, o, d, neu) {
  const v = H.oder(feld(VERSATZ, o.id), [0, 0]), p = P.punkt(o.punkt), an = offen(o), wahl = Z.wahl === o.id, sk = B.skaliert(1), x = (p[0] - W.x + v[0]) * m, y = (p[2] - W.z + v[1]) * m;
  const b = P.E('TextButton', { Name: o.id, Text: '', Size: P.o(d, d), Position: P.o(x, y), AnchorPoint: MITTE, BackgroundTransparency: 1, BorderSizePixel: 0, AutoButtonColor: false, ZIndex: wahl ? 14 : 12, Parent: k }, [sk]);
  if (wahl) { const r = P.E('Frame', { Size: P.ud(1, 12, 1, 12), Position: P.ud(.5, 0, .5, 0), AnchorPoint: MITTE, BackgroundColor3: P.farbe(o.farbe), BackgroundTransparency: .55, BorderSizePixel: 0, Parent: b }, [B.kreis(), B.strich(C.goldH, 2)]); P.tween(r, { Size: P.ud(1, 20, 1, 20), BackgroundTransparency: .8 }, .5, 'Quad'); }
  if (an) B.stempel(o.kanji, o.farbe, d, true, { Parent: b }); else P.E('Frame', { Size: P.ud(1, -6, 1, -6), Position: P.o(3, 3), BackgroundColor3: C.weiss, BorderSizePixel: 0, Parent: b }, [B.kreis(), B.verlauf(V.lack, 90), B.strich(P.farbe('#aab4d8'), 2), B.text('?', d * .55, { Size: P.ud(1, 0, 1, -2), Font: 'dick', TextColor3: P.farbe('#dfe6fa') })]);
  B.gefuehl(b, sk); P.klick(b, () => { if (Z.wahl !== o.id) { Z.wahl = o.id; neu(); } }); if (F.frischAuf()) { sk.Scale = .01; P.spaeter(.3 + Math.random() * .25, () => { if (P.lebt(b)) P.tween(sk, { Scale: 1 }, .4, 'Back'); }); }
}
function ortstext(o) {
  if (offen(o)) return o.text; if (o.tor === true) return 'Das Siegeltor ist noch zu. Hilf den fünf Meistern im Dorf, dann öffnet es sich.'; return `Hier warst du noch nicht. Geh zu Fuß hin, dann kannst du jederzeit herreisen. Für die Entdeckung gibt es ${D.EVENT.entdeckerLohn} Jademünzen.`;
}
function blatt(t, art, neu) {
  const hoch = art === 'hoch', quer = art === 'quer', b = hoch ? 350 : quer ? 372 : 296, h = hoch ? 300 : quer ? 354 : 492, o = D.REISE.find((x) => x.id === Z.wahl), an = offen(o), g = D.HUETER.find((x) => x.gebiet === o.id);
  const r = B.karte(b, h, { Position: hoch ? P.o(20, 328) : P.ud(1, -b - 24, 0, quer ? 56 : 70), Parent: t }), d = hoch ? 70 : quer ? 62 : 104;
  if (art === 'gross') { B.schein(150, P.farbe(o.farbe), .07, { Position: P.ud(.5, 0, 0, 74), Parent: r }); B.stempel(an ? o.kanji : '？', an ? o.farbe : '#6a7090', d, true, { Position: P.ud(.5, -d / 2, 0, 20), Parent: r }); } else B.stempel(an ? o.kanji : '？', an ? o.farbe : '#6a7090', d, true, { Position: P.o(16, 14), Parent: r });
  const name = an || o.tor === true ? o.name : 'Unbekannter Ort'; if (art === 'gross') B.text(name, 32, { Size: P.ud(1, -20, 0, 38), Position: P.o(10, 134), Font: 'titel', TextColor3: C.goldH, Parent: r }); else B.text(name, 32, { Size: P.ud(1, -d - 44, 0, 38), Position: P.o(d + 30, 16), Font: 'titel', TextColor3: C.goldH, TextXAlignment: 'Left', Parent: r });
  const zeile = an ? 'Entdeckt' : o.tor === true ? 'Verschlossen' : 'Noch nicht entdeckt'; B.text(zeile, quer ? 20 : 17, { Size: art === 'gross' ? P.ud(1, -20, 0, 22) : P.ud(1, -d - 44, 0, 22), Position: art === 'gross' ? P.o(10, 172) : P.o(d + 30, 54), TextColor3: an ? C.jade : C.grau, TextXAlignment: art === 'gross' ? 'Center' : 'Left', Parent: r });
  B.text(ortstext(o), quer ? 21 : 19, { Size: P.ud(1, -36, 0, 110), Position: P.o(18, art === 'gross' ? 208 : quer ? 88 : 98), TextWrapped: true, TextYAlignment: 'Top', TextXAlignment: art === 'gross' ? 'Center' : 'Left', Parent: r });
  if (g && an) { const q = g.quests[0], z = B.rahmen({ Size: P.ud(1, -28, 0, 50), Position: P.o(14, art === 'gross' ? 296 : quer ? 200 : 158), BackgroundColor3: C.lack0, BackgroundTransparency: .35, Parent: r }, [B.ecke(12), B.strich(P.farbe(g.farbe), 1.2, .4), B.stempel(g.kanji, g.farbe, 36, R.geberFertig(S.stand, g), { Position: P.o(7, 7) }), B.text(q.titel, quer ? 22 : 18, { Size: P.ud(1, -54, 0, 24), Position: P.o(50, 3), Font: 'titel', TextColor3: C.goldH, TextXAlignment: 'Left' })]); B.sterne(R.sterneVon(S.stand, q), 17, { Position: P.o(50, 27), Parent: z }); }
  const zwei = quer || hoch, kb = zwei ? (b - 42) / 2 : b - 32, reise = B.knopf('Reisen', kb, 58, an ? 'jade' : 'dunkel', () => { if (!an) return; F.zu(); if (los.reise) los.reise(o); }, { Position: zwei ? P.ud(0, 14, 1, -14) : P.ud(.5, 0, 1, -76), AnchorPoint: zwei ? P.v2(0, 1) : P.v2(.5, 1), Visible: an, Parent: r });
  B.knopf('Hinführen', an || !zwei ? kb : b - 28, 54, an ? 'dunkel' : 'gold', () => { F.zu(); if (los.leite) los.leite(o); }, { Position: zwei ? P.ud(1, -14, 1, -14) : P.ud(.5, 0, 1, -14), AnchorPoint: zwei ? P.v2(1, 1) : P.v2(.5, 1), Parent: r }); F.einblenden(reise, 6);
}
export function auf() {
  const f = F.auf('Weltkarte', '図', { gross: [1000, 590], quer: [900, 426], hoch: [390, 644] }, (t, art) => {
    const hoch = art === 'hoch', quer = art === 'quer', b = hoch ? 350 : quer ? 460 : 640, m = b / W.b, h = W.t * m, neu = F.frisch;
    const k = P.E('Frame', { Name: 'Karte', Size: P.o(b, h), Position: P.o(hoch ? 20 : 26, hoch ? 46 : quer ? 56 : 70), BackgroundColor3: C.weiss, BorderSizePixel: 0, ClipsDescendants: true, Parent: t }, [B.ecke(12), B.verlauf(P.verlauf([[0, '#3a4a86'], [.55, '#4a4a8e'], [1, '#7a5a94']]), 90), B.strich(C.weiss, 2.5, 0, V.gold, 30)]);
    zeichneLand(k, m); for (const g of D.GEBIETE) if (!D.REISE.some((o) => offen(o) && (o.id === g.id || o.land === g.id))) nebel(k, m, g);
    for (const g of D.GEBER) { const p = P.punkt(g.id); B.raute(hoch ? 7 : 10, P.farbe(g.farbe), { Position: P.o((p[0] - W.x) * m, (p[2] - W.z) * m), ZIndex: 10, Parent: k }); }
    for (const o of D.REISE) pin(k, m, o, hoch ? 45 : quer ? 54 : 46, neu);
    B.text('N', hoch ? 15 : 20, { Size: P.o(24, 24), Position: P.o(b - 32, 22), Font: 'dick', TextColor3: C.goldH, ZIndex: 9, Parent: k }, [B.strich(C.lack0, 2)]); B.text('▲', hoch ? 12 : 15, { Size: P.o(24, 16), Position: P.o(b - 32, 8), TextColor3: C.rot, ZIndex: 9, Parent: k });
    // Du bist hier
    const pf = B.rahmen({ Name: 'Ich', Size: P.o(26, 26), AnchorPoint: MITTE, ZIndex: 20, Parent: k }, [B.text('▲', 24, { Size: P.ud(1, 0, 1, 0), TextColor3: C.weiss, ZIndex: 20 }, [B.strich(C.rotD, 3)])]), i = P.ich(); pf.Position = P.o((i[0] - W.x) * m, (i[2] - W.z) * m); pf.Rotation = 180 - P.blick();
    if (!hoch) B.text(`${entdeckte()} von ${D.REISE.length} Orten entdeckt`, quer ? 19 : 16, { Size: P.o(260, 22), Position: P.o(12, h - 28), Font: 'dick', TextXAlignment: 'Left', ZIndex: 15, Parent: k }, [B.strich(C.lack0, 2)]);
    blatt(t, art, neu);
  }); f.beiAenderung = true; f.kuerzel = 'K';
}
