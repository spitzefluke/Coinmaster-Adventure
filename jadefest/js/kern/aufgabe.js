// Gerüst für eine laufende Quest: merkt sich alles, was am Ende wieder verschwinden muss
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import * as Laufen from './laufen.js';
import { frage } from './sitzung.js';

export function neu(g, q, saat) { const k = { g, q, id: q.id, saat, ende: false, ok: false, grund: '', werte: null, reste: [], text: q.kurz, zahl: 0, seit: P.jetzt() }; k.abbruch = () => { beende(k, false, 'Quest abgebrochen.'); }; return k; }
export function beende(k, ok, grund = '') { if (k.ende) return; k.ende = true; k.ok = ok; k.grund = grund; }
export function rest(k, fn) { k.reste.push(fn); }
export function raeume(k) { const l = k.reste; k.reste = []; for (const f of l) f(); }
export function ding(k, name, p, ry = 0, s = 1) { const d = P.ding(name, p, ry, s); k.reste.push(() => { P.dingWeg(d); }); return d; }
export function bild(k, fn) { const h = P.jedesBild((dt) => { if (!k.ende) fn(dt); }); k.reste.push(() => { P.trenne(h); }); }
export function taste(k, fn) { const h = P.aufTaste((n, an) => { if (!k.ende) fn(n, an); }); k.reste.push(() => { P.tasteWeg(h); }); }
export function gui(k, name, ebene = 8) { const g = P.gui(name, ebene); k.reste.push(() => { P.weg(g); }); return g; }
export function* warte(k, s) { const t = P.jetzt(); while (!k.ende && P.jetzt() - t < s) yield 0; }

// Fund beim Server melden; zählt erst, wenn er ihn bestätigt
export function fund(k, nr, p, hex) {
  P.puff(p, 'gold', 22, null); P.puff(p, 'ring', 1, hex); P.puff(p, 'stern', 6); P.ton('fund', { stufe: k.zahl }); k.zahl += 1; k.letzter = P.jetzt(); K.questWerte();
  P.lauf(melde(k, nr));
}
function* melde(k, nr) { const r = yield* frage('fund', { id: k.id, nr }); if (!r.ok) { k.zahl -= 1; K.questWerte(); K.hinweis(r.grund, '#ff6a4e'); } }

// Runder Knopf unten rechts (Schleichen, Geisterblick …). an(true/false) schaltet um; liefert { setze }
export function schalter(k, zeichen, name, taste_, hex, fn) {
  const g = gui(k, 'Schalter', 9), z = { an: false }; let bau = null;
  const zeichne = () => {
    P.leere(g); const a = P.schirm(), s = a.art === 'gross' ? 1 : .86, sk = B.skaliert(s), d = 84, f = P.farbe(hex);
    const t = P.E('TextButton', { Name: name, Text: '', Size: P.o(d, d), Position: a.touch ? P.ud(1, -24, 1, -142 * s) : P.ud(1, -52, 1, -58), AnchorPoint: P.v2(1, 1), BackgroundColor3: B.C.weiss, BorderSizePixel: 0, AutoButtonColor: false, Parent: g }, [B.kreis(), B.verlauf(z.an ? P.verlauf([[0, H.mischfarbe(hex, '#ffffff', .3)], [1, H.mischfarbe(hex, '#0b0710', .45)]]) : B.V.lack, 90), B.strich(z.an ? B.C.weiss : f, 3, 0, z.an ? B.V.gold : null), B.text(zeichen, 50, { Size: P.ud(1, 0, 1, -4), Font: 'kanji', TextColor3: z.an ? B.C.weiss : f }), sk]);
    B.text(a.touch ? name : `${name} [${taste_}]`, a.touch ? 20 : 17, { Size: P.o(170, 22), Position: P.ud(.5, 0, 1, 5), AnchorPoint: P.v2(.5, 0), Font: 'dick', Parent: t }, [B.strich(B.C.lack0, 2)]); P.klick(t, () => { z.um(); });
  };
  z.setze = (an) => { if (z.an !== an) { z.an = an; fn(an); zeichne(); } }; z.um = () => { if (!k.ende) z.setze(!z.an); };
  bau = P.beiGroesse(zeichne); rest(k, () => { P.ohneGroesse(bau); }); taste(k, (n, an) => { if (an && n === taste_) z.um(); }); return z;
}
// Bei manchen Quests zählt das gewohnte Tempo
export function ohneSprint(k) { Laufen.verbiete(true); rest(k, () => { Laufen.verbiete(false); }); }
// Drei Sterne nach verlorenen Leben: keins, eins, mehr
export function guete(k) { if (k.guete !== undefined) return k.guete; if (k.leben === undefined) return 1; const weg = k.lebenMax - k.leben; return weg <= 0 ? 3 : weg === 1 ? 2 : 1; }
// Leises Gehen für Glühwürmchen und Oni
export function schleichen(k) { ohneSprint(k); rest(k, () => { Laufen.tempo(18); }); return schalter(k, '忍', 'Schleichen', 'Umschalt', '#8dffcb', (an) => { Laufen.tempo(an ? 8 : 18); P.ton(an ? 'leise' : 'klick'); }); }
// Lichtsäule als Hilfe, wenn lange nichts gefunden wurde
export function hilfe(k, orte, da) {
  let s = null, bis = 0; k.letzter = P.jetzt(); bild(k, () => { const t = P.jetzt(); if (s && t > bis) { P.dingWeg(s); s = null; k.letzter = t; } if (!s && t - k.letzter > 45) { const i = P.ich(); let b = null, m = 1e9; orte.forEach((o, n) => { const d = H.flach(i, o); if (!da[n] && d < m) { m = d; b = o; } }); if (b) { s = P.ding('lichtsaeule', [b[0], b[1] - 2, b[2]], 0, 1); bis = t + 7; K.hinweis('Ein Lichtstrahl zeigt dir den Weg.', '#ffd27a'); P.ton('glitzer'); } } });
  rest(k, () => { P.dingWeg(s); });
}
// Kopfzeile für Prüfungen mit fester Kamera: Zähler, Zeit, Leben, Schließkreuz
export function leiste(k, g) {
  const z = { an: null }; const bau = () => {
    if (z.an) P.weg(z.an); const a = P.schirm(), s = a.art === 'hoch' ? .82 : a.art === 'quer' ? .8 : 1, C = B.C; const l = B.rahmen({ Name: 'Leiste', Size: P.ud(1, 0, 0, 70), Position: P.ud(0, 0, 0, a.art === 'hoch' ? 12 + a.oben : 12), Parent: g }); z.an = l;
    const m = P.E('Frame', { AutomaticSize: 'X', Size: P.o(0, 56), Position: P.ud(.5, a.art === 'hoch' ? -26 : 0, 0, 0), AnchorPoint: P.v2(.5, 0), BackgroundColor3: C.weiss, BorderSizePixel: 0, Parent: l }, [B.ecke(28), B.verlauf(B.V.lack, 90), B.strich(C.weiss, 2.5, 0, B.V.gold), B.rand(20, 0, 20, 0), B.liste(18, { quer: true, y: 'Center' }), B.skaliert(s)]);
    B.stempel(k.g.kanji, k.g.farbe, 40, true, { LayoutOrder: 1, Parent: m }); z.zahl = k.ziel === undefined ? null : B.text('', 28, { AutomaticSize: 'X', Size: P.o(0, 56), Font: 'dick', TextColor3: C.goldH, LayoutOrder: 2, Parent: m }); z.uhr = k.zeit === undefined ? null : B.text('', 28, { Size: P.o(70, 56), Font: 'dick', LayoutOrder: 3, Parent: m });
    z.leben = k.leben === undefined ? null : B.rahmen({ AutomaticSize: 'X', Size: P.o(0, 30), LayoutOrder: 4, Parent: m }, [B.liste(7, { quer: true, y: 'Center' })]); z.lz = -1; B.kreuz(k.abbruch, { Position: P.ud(1, -40, 0, 28), Parent: l }); z.neu();
  };
  z.neu = () => { if (z.zahl) z.zahl.Text = `${k.zahl} / ${k.ziel}`; if (z.uhr) { z.uhr.Text = H.uhr(k.zeit); z.uhr.TextColor3 = k.zeit < 8 ? B.C.rot : B.C.papier; } if (z.leben && z.lz !== k.leben) { z.lz = k.leben; P.leere(z.leben); for (let i = 0; i < k.lebenMax; i++) B.rahmen({ Size: P.o(22, 22), LayoutOrder: i, Parent: z.leben }, [B.raute(14, i < k.leben ? B.C.weiss : B.C.lack3, { Position: P.o(11, 11) }, i < k.leben ? B.V.rot : null)]); } };
  const h = P.beiGroesse(bau); rest(k, () => { P.ohneGroesse(h); }); return z;
}
