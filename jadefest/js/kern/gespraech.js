// Gespräch: Kamera auf die Figur, der Text läuft Buchstabe für Buchstabe, Antworten sind Knöpfe
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import { feld } from './hilfen.js';
import * as R from './regeln.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import { S, sperre } from './sitzung.js';

const C = B.C, V = B.V, G = { gui: null, person: null, satz: '', gezeigt: 0, wahl: null, antworten: null, karten: false, taste: null, groesse: null, text: null };
const STIMME = { akari: 1.25, hayato: .7, nami: 1.4, genji: .55, yumi: 1.1, laden: .85, miko: 1.2, kohaku: 1.05, haruko: 1.15, shogun: .5 };

function kamera(p, dauer) {
  const q = P.punkt(p.id), a = q[3] * .0174533, vx = Math.sin(a), vz = Math.cos(a), rx = vz, rz = -vx, art = P.schirm().art, w = art === 'hoch' ? 11.5 : 9.4, s = art === 'hoch' ? 0 : art === 'quer' ? 2.4 : 2.1, h = art === 'hoch' ? 1.5 : 3.5;
  P.kameraFahrt([q[0] + vx * w + rx * s * 1.4, q[1] + 5.1, q[2] + vz * w + rz * s * 1.4], [q[0] + rx * s, q[1] + h, q[2] + rz * s], dauer, 'Quad', art === 'hoch' ? 50 : 44);
}
// Zeichnet das ganze Gespräch neu (auch nach dem Drehen des Handys)
function zeichne() {
  P.leere(G.gui); const p = G.person, a = P.schirm(), hoch = a.art === 'hoch', quer = a.art === 'quer', s = hoch ? H.klemme(a.b / 390, .8, 1.35) : quer ? H.klemme(Math.min(a.h / 400, a.b / 820), .7, 1.15) : H.klemme(Math.min(a.h / 720, a.b / 1080), .7, 1.3), b = hoch ? 374 : quer ? 780 : 940, seit = quer && G.karten, h = hoch ? 226 : seit ? 190 : quer ? 160 : 178, tb = seit ? 366 : b; // Handy quer mit Quests: links der Text, rechts die Karten
  const l = B.rahmen({ Size: P.o(b, 640), Position: P.ud(.5, 0, 1, hoch ? -10 * s : -18 * s), AnchorPoint: P.v2(.5, 1), Parent: G.gui }, [B.skaliert(s)]);
  const t = P.E('TextButton', { Name: 'Sprechblase', Text: '', Size: P.o(tb, h), Position: P.ud(0, 0, 1, -h), BackgroundColor3: C.weiss, BorderSizePixel: 0, AutoButtonColor: false, Parent: l }, [B.ecke(20), B.verlauf(V.lack, 90), B.strich(C.weiss, 3, 0, V.gold, 30), P.E('CanvasGroup', { Name: 'Muster', Size: P.ud(1, 0, 1, 0), BackgroundTransparency: 1, BorderSizePixel: 0, ZIndex: 0 }, [B.ecke(20), B.wellen(tb, 60, 60, C.gold, .9, { Position: P.ud(0, 0, 1, -56) })])]); P.klick(t, ganz);
  const nb = hoch ? 262 : 300; P.E('Frame', { Name: 'Name', Size: P.o(nb, 48), Position: P.o(26, -28), BackgroundColor3: C.weiss, BorderSizePixel: 0, ZIndex: 4, Parent: t }, [B.ecke(12), B.verlauf(V.lackRot, 90), B.strich(C.weiss, 2.5, 0, V.gold), B.stempel(p.kanji, p.farbe, 54, true, { Position: P.o(-14, -3) }), B.text(p.name, 29, { Size: P.o(120, 48), Position: P.o(50, -1), Font: 'titel', TextColor3: C.goldH, TextXAlignment: 'Left' }), B.text(p.titel, 16, { Size: P.ud(1, -16, 1, 0), Position: P.o(0, 1), TextColor3: P.farbe('#ffd9c4'), TextXAlignment: 'Right' })]);
  G.text = B.text(G.satz, hoch ? 21 : quer ? 22 : 27, { Name: 'Text', Size: P.ud(1, -52, 1, hoch ? -84 : quer ? -40 : -46), Position: P.o(26, hoch ? 28 : 30), TextWrapped: true, TextXAlignment: 'Left', TextYAlignment: 'Top', LineHeight: 1.12, MaxVisibleGraphemes: G.gezeigt, ZIndex: 3, Parent: t });
  if (G.antworten) antwortenZeichnen(l, t, b, h, hoch, seit); else { const w = B.text('▼', 18, { Size: P.o(30, 24), Position: P.ud(1, -46, 1, -30), TextColor3: C.gold, ZIndex: 4, Parent: t }); G.pfeil = w; w.Visible = G.gezeigt < 0; }
  if (G.karten) kartenZeichnen(l, b, h, hoch, quer);
}
function antwortenZeichnen(l, t, b, h, hoch, seit) {
  const n = G.antworten.length, bb = hoch ? Math.min(170, (b - 34 - (n - 1) * 8) / n) : 190, r = B.rahmen({ Size: P.o(seit ? 400 : b - 34, 54), Position: seit ? P.ud(1, -406, 1, -55) : hoch ? P.ud(0, 17, 1, -64) : P.ud(0, 17, 0, -60), ZIndex: 5, Parent: seit ? l : t }, [B.liste(10, { quer: true, x: hoch || seit ? 'Center' : 'Right', y: 'Center' })]);
  G.antworten.forEach((x, i) => { const k = B.knopf(x.text, bb, 52, x.art, () => { G.wahl = 10 + i; }, { LayoutOrder: i, Parent: r, _gross: hoch ? 19 : 22 }); k.ZIndex = 6; });
}
function kartenZeichnen(l, b, h, hoch, quer) {
  const kb = hoch ? 350 : 400, kh = hoch ? 78 : quer ? 72 : 92, r = B.rahmen({ Size: P.o(kb, kh * 3 + 24), Position: hoch ? P.ud(.5, 0, 1, -h - 46) : P.ud(1, -6, 1, quer ? -66 : -h - 84), AnchorPoint: hoch ? P.v2(.5, 1) : P.v2(1, 1), Parent: l }, [B.liste(12, { y: 'Bottom' })]), g = G.person;
  g.quests.forEach((q, i) => {
    const da = feld(S.stand.quests, q.id) !== undefined, zuK = R.gesperrt(S.stand, g, q), a = feld(K.ARTEN, q.art), lohn = R.lohnFuer(S.stand, q, S.tag), sk = B.skaliert(.6), d = kh - 26;
    const k = P.E('TextButton', { Name: q.id, Text: '', Size: P.o(kb, kh), BackgroundColor3: C.weiss, BorderSizePixel: 0, AutoButtonColor: false, LayoutOrder: i, Parent: r }, [B.ecke(16), B.verlauf(P.verlauf([[0, '#3d2852'], [1, '#1b1127']]), 90), B.strich(zuK ? C.lack3 : C.weiss, 2.2, 0, zuK ? null : V.gold), B.marke(zuK ? '封' : a.zeichen, d, zuK ? '#7a6a88' : a.farbe, { Position: P.o(13, 13) }), B.text(q.titel, 25, { Size: P.ud(1, -d - 100, 0, 30), Position: P.o(d + 28, kh / 2 - 31), Font: 'titel', TextColor3: zuK ? C.grau : C.goldH, TextXAlignment: 'Left' }), B.text(zuK ? 'Erst Suche und Rätsel schaffen' : a.name, 17, { Size: P.ud(1, -d - 100, 0, 22), Position: P.o(d + 28, kh / 2 + 4), TextColor3: zuK ? C.grau : P.farbe(H.mischfarbe(a.farbe, '#ffffff', .35)), TextXAlignment: 'Left' }), da ? B.sterne(R.sterneVon(S.stand, q), 17, { Position: P.o(d + 28 + 96, kh / 2 + 5) }) : false, da ? B.erledigt(d - 6, { Position: P.ud(1, -d - 6, .5, -(d - 6) / 2) }) : B.preis(lohn, 21, { Position: P.ud(1, -14, .5, -14), AnchorPoint: P.v2(1, 0) }), sk]);
    P.tween(sk, { Scale: 1 }, .3 + i * .08, 'Back'); B.gefuehl(k, sk); P.klick(k, () => { if (zuK) { P.ton('falsch'); K.hinweis('Schaff zuerst die Suche und das Rätsel.', '#ff6a4e'); } else G.wahl = i; });
  });
}
// Tippen zeigt den ganzen Satz sofort
function ganz() { if (G.gezeigt >= 0) { G.gezeigt = -1; if (P.lebt(G.text)) G.text.MaxVisibleGraphemes = -1; } else if (!G.antworten && !G.karten) G.wahl = 0; }

export function* auf(person) {
  G.person = person; G.satz = ''; G.gezeigt = 0; G.antworten = null; G.karten = false; G.wahl = null; sperre(true); P.zeigeIch(false); P.namenAn(false); kamera(person, .7); G.gui = P.gui('Gespraech', 20); G.groesse = P.beiGroesse(() => { zeichne(); kamera(person, .3); });
  G.taste = P.aufTaste((n, an) => { if (!an) return; if (n === 'E' || n === 'Leer' || n === 'Ja') { if (G.gezeigt >= 0 || (!G.antworten && !G.karten)) ganz(); else if (G.antworten && !G.karten) G.wahl = 10; } else if (n === 'Weg' && G.antworten) G.wahl = 9 + G.antworten.length; }); yield .35;
}
export function* zu() { P.tasteWeg(G.taste); P.ohneGroesse(G.groesse); P.weg(G.gui); G.gui = null; P.zeigeIch(true); P.namenAn(true); P.kameraFrei(.6); yield .3; sperre(false); }
// Satz tippen; warte = danach auf ein Antippen warten
export function* sage(satz, warten = false) {
  G.satz = satz; G.gezeigt = 0; G.antworten = null; G.karten = false; G.wahl = null; zeichne(); const z = H.zeichen(satz), n = z.length; let t = 0, letzter = 0; const hoehe = H.oder(feld(STIMME, G.person.id), 1);
  while (G.gezeigt >= 0) { t += yield 0; const i = Math.floor(t * 46); if (i >= n) { G.gezeigt = -1; break; } if (i !== G.gezeigt && G.gezeigt >= 0) { G.gezeigt = i; G.text.MaxVisibleGraphemes = i; if (i - letzter >= 3 && z[i] !== ' ') { letzter = i; P.ton('rede', { hoehe }); } } }
  G.text.MaxVisibleGraphemes = -1; if (G.pfeil && P.lebt(G.pfeil)) G.pfeil.Visible = true; if (warten) { G.wahl = null; while (G.wahl === null) yield 0; P.ton('klick'); }
}
// antworten = [{ text, art }]; mitKarten zeigt die drei Quests des Gebers. Ergebnis: Quests zählen ab 0, Antworten ab 10
export function* waehle(antworten, mitKarten = false) {
  G.wahl = null; G.antworten = antworten; G.karten = mitKarten; zeichne(); while (G.wahl === null) yield 0; const w = G.wahl; G.wahl = null; G.antworten = null; G.karten = false; return w;
}
