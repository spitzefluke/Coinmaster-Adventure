// Große Momente: Quest geschafft, neue limitierte Münze, Mutation
import * as P from '../spiel/plattform.js';
import * as H from './hilfen.js';
import * as D from '../daten.js';
import * as B from './teile.js';
import * as K from './kopf.js';
import { muenze as muenzDaten, sperre } from './sitzung.js';

const C = B.C, V = B.V, M = P.BUEHNE;
export const ort = (x, y, z) => [M[0] + x, M[1] + y, M[2] + z];

// Jademünzen fliegen von der Mitte zur Anzeige oben links
export function jadeRegen(n) {
  const a = P.schirm(), g = P.gui('Jaderegen', 45), z = Math.min(18, 5 + Math.floor(n / 12)); const s = K.U.s, zx = 30 * s, zy = 36 * s;
  for (let i = 0; i < z; i++) { const w = Math.random() * 6.28, r = 60 + Math.random() * 120, d = 26 + Math.random() * 16, x = a.b / 2 + Math.cos(w) * r, y = a.h * .46 + Math.sin(w) * r * .6; const j = B.jade(d, { Position: P.o(a.b / 2, a.h * .46), AnchorPoint: P.v2(.5, .5), Parent: g }); P.tween(j, { Position: P.o(x, y), Rotation: Math.random() * 90 - 45 }, .38, 'Quart'); P.spaeter(.42 + i * .045, () => { P.tween(j, { Position: P.o(zx, zy), Size: P.o(d * .7, d * .7) }, .46, 'Quad', 'In'); P.spaeter(.46, () => { P.weg(j); P.ton('jade', { stufe: i }); }); }); }
  const t = B.goldtext(`+${n}`, 54, { Size: P.o(300, 60), Position: P.ud(.5, 0, .68, 0), AnchorPoint: P.v2(.5, .5), ZIndex: 4, Parent: g }); P.tween(t, { Position: P.ud(.5, 0, .68, -46) }, 1.1, 'Quart'); P.spaeter(.8, () => { P.tween(t, { TextTransparency: 1 }, .4); }); P.spaeter(1.6 + z * .05, () => { P.weg(g); });
}
// Drei Sterne schlagen nacheinander ein
export function* sterneZeigen(n, rekord) {
  const a = P.schirm(), hoch = a.art === 'hoch', s = hoch ? a.b / 420 : H.klemme(Math.min(a.h / 640, a.b / 900), .55, 1.3), g = P.gui('Sterne', 46), l = B.rahmen({ Size: P.o(330, 130), Position: P.ud(.5, 0, .42, -(hoch ? 150 : 158) * s), AnchorPoint: P.v2(.5, .5), Parent: g }, [B.skaliert(s)]);
  for (let i = 0; i < 3; i++) B.text('★', 84, { Size: P.o(100, 100), Position: P.o(15 + i * 100, i === 1 ? 0 : 16), TextColor3: C.lack3, TextTransparency: .25, Font: 'dick', Parent: l }, [B.strich(C.lack0, 3)]); yield .45;
  for (let i = 0; i < n; i++) { const sk = B.skaliert(2.6); B.text('★', 88, { Size: P.o(100, 100), Position: P.o(15 + i * 100, i === 1 ? 0 : 16), TextColor3: P.farbe('#ffd24a'), Font: 'dick', ZIndex: 3, Parent: l }, [B.strich(C.goldD, 4), sk]); P.tween(sk, { Scale: 1 }, .17, 'Quad', 'In'); yield .16; P.ton('siegel', { stufe: i + 1 }); P.wackel(.12 + i * .06, .2); const sch = B.schein(150, C.gold, .12, { Position: P.o(65 + i * 100, i === 1 ? 50 : 66), ZIndex: 2, Parent: l }); P.spaeter(.25, () => { P.weg(sch); }); yield .16; }
  if (rekord && n === 3) { P.ton('glitzer'); K.blitz('#ffe9ae', .25, .4); } yield 1.5; const w = P.kind(l, 'UIScale'); P.tween(w, { Scale: .01 }, .25, 'Back', 'In'); yield .26; P.weg(g);
}
export function* questFertig(g, q, r) {
  P.ton('sieg'); P.geste('jubel'); K.hinweiseWeg(); const i = P.ich(); P.puff([i[0], i[1] + 3, i[2]], 'gold', 46); P.puff([i[0], i[1] + 3, i[2]], 'bluete', 26); P.puff([i[0], i[1] + 1, i[2]], 'ring', 1, g.farbe);
  if (r.lohn > 0) P.spaeter(.7, () => { jadeRegen(r.lohn); }); P.lauf(sterneZeigen(r.sterne, r.rekord)); yield* K.banner('Quest geschafft!', r.lohn > 0 ? q.titel : `${q.titel} · heute schon belohnt`, '達', g.farbe, 2);
}

// Bildausschnitt der Bühne je nach Bildschirm: Kamera, Ziel, Öffnung
export function sicht(art, nah) { if (art === 'hoch') return [ort(0, .6, 25 - nah), ort(0, -2.3, 0), 44]; if (art === 'quer') return [ort(3.9, .9, 15.5 - nah), ort(3.9, .1, 0), 42]; return [ort(0, .7, 18.6 - nah), ort(0, -2.05, 0), 42]; }
function kamera(nah, dauer, stil = 'Sine') { const k = sicht(P.schirm().art, nah); P.kameraFahrt(k[0], k[1], dauer, stil, k[2]); }
function schrift(g, titel, name, text, chips, hex) {
  const a = P.schirm(), hoch = a.art === 'hoch', quer = a.art === 'quer', s = hoch ? H.klemme(a.b / 390, .8, 1.25) : quer ? H.klemme(a.h / 400, .7, 1.1) : H.klemme(Math.min(a.h / 720, a.b / 1100), .7, 1.2), b = hoch ? 372 : quer ? 430 : 900;
  const l = P.E('CanvasGroup', { Size: P.o(b, hoch ? 330 : 280), AnchorPoint: hoch || !quer ? P.v2(.5, 1) : P.v2(1, .5), Position: hoch ? P.ud(.5, 0, 1, -104 * s) : quer ? P.ud(1, -14, .5, -34 * s) : P.ud(.5, 0, 1, -92 * s), BackgroundTransparency: 1, BorderSizePixel: 0, GroupTransparency: 1, Parent: g }, [B.liste(hoch ? 7 : 6, { x: 'Center', y: quer ? 'Center' : 'Bottom' }), B.skaliert(s)]);
  B.text(titel, 21, { Size: P.ud(1, 0, 0, 26), LayoutOrder: 1, Font: 'dick', TextColor3: P.farbe(H.mischfarbe(hex, '#ffffff', .4)), Parent: l }, [B.strich(C.lack0, 2)]);
  B.goldtext(name, hoch ? 42 : quer ? 40 : 64, { Size: P.ud(1, 0, 0, hoch ? 48 : quer ? 46 : 74), AutomaticSize: 'Y', TextWrapped: true, LayoutOrder: 2, Parent: l }); B.trenner(Math.min(b, 420), { LayoutOrder: 3, Parent: l });
  B.text(text, hoch || quer ? 18 : 22, { Size: P.o(Math.min(b - 10, 640), 26), AutomaticSize: 'Y', TextWrapped: true, LayoutOrder: 4, Parent: l }, [B.strich(C.lack0, 2)]);
  const r = B.rahmen({ Size: P.ud(1, 0, 0, 40), LayoutOrder: 5, Parent: l }, [B.liste(10, { quer: true, x: 'Center', y: 'Center' })]);
  chips.forEach((c, i) => { P.E('Frame', { AutomaticSize: 'X', Size: P.o(0, 34), BackgroundColor3: C.weiss, BorderSizePixel: 0, LayoutOrder: i, Parent: r }, [B.ecke(17), B.verlauf(V.lack, 90), B.strich(C.weiss, 1.5, 0, V.gold), B.rand(14, 0, 14, 0), B.liste(0, { quer: true, y: 'Center' }), B.text(c, 17, { AutomaticSize: 'X', Size: P.o(0, 34), Font: 'dick', TextColor3: C.goldH })]); });
  P.tween(l, { GroupTransparency: 0 }, .5); return l;
}
function* knopfWarten(g, text) { let klar = false; const a = P.schirm(), s = a.art === 'gross' ? 1 : .86, k = B.knopf(text, 260, 62, 'gold', () => { klar = true; }, { Position: a.art === 'quer' ? P.ud(1, -229 * H.klemme(a.h / 400, .7, 1.1), 1, -14) : P.ud(.5, 0, 1, -20), AnchorPoint: P.v2(.5, 1), Parent: B.rahmen({ Size: P.ud(1, 0, 1, 0), Parent: g }) }); if (s < 1) k.Size = P.o(220, 54); const h = P.aufTaste((n, an) => { if (an && (n === 'E' || n === 'Ja' || n === 'Leer')) klar = true; }); while (!klar) yield 0; P.tasteWeg(h); P.ton('klick'); }

// Bühne betreten und verlassen (hinter den Schiebetüren)
export function* buehneAuf(hex) { sperre(true); yield* K.tueren(true); P.zeigeIch(false); P.buehne(true); const b = P.ding('buehnenbild', M, 0, 1); P.dingFarbe(b, hex); return b; }
export function* buehneZu(b) { yield* K.tueren(true); P.dingWeg(b); P.buehne(false); P.zeigeIch(true); P.kameraFrei(0); yield .15; yield* K.tueren(false); sperre(false); }

// Münze steigt aus dem Licht, dreht sich aus und bleibt pendelnd stehen
function auftritt(name, platz = 1) {
  const d = P.ding(name, ort(0, 0, 0), 0, .01), z = { t: 0, s: .01, weg: false }; const h = P.jedesBild((dt) => { z.t += dt; const e = Math.min(1, z.t / 1.5), q = 1 - (1 - e) ** 4, s = 1.7 / Math.min(platz, 1.48) * (e < 1 ? q * (1 + .16 * Math.sin(e * 3.1416)) : 1); P.dingSkala(d, s); P.dingSetze(d, ort(0, Math.sin(z.t * 1.3) * .16 - (1 - q) * 3.4, 0), 0, (1 - q) * 1260 + Math.sin(z.t * .8) * 26 * Math.min(1, z.t / 3), 0); });
  z.d = d; z.ende = () => { P.trenne(h); P.dingWeg(d); }; return z;
}
function feuerwerk(hex) { P.puff(ort(0, 0, .5), 'strich', 40, hex); P.puff(ort(0, 0, 0), 'gold', 80); P.puff(ort(0, 0, 0), 'welle', 1, hex); P.puff(ort(0, 0, .8), 'stern', 16); P.puff(ort(0, -4, 0), 'aufstieg', 60, hex); K.blitz('#fff6da', .85, .7); P.wackel(.35, .5); }
const dreiNullen = (n) => n > 0 ? `Nr. ${H.nummer(n)}` : 'Limitiert';

// Neue limitierte Münze { id, nr }; bleibt auf der Bühne, wenn weiter = true
export function* neueMuenze(m, geheim = false) {
  const d = muenzDaten(m.id), b = yield* buehneAuf(d.farbe); kamera(-3, 0); yield .1; yield* K.tueren(false); kamera(0, 2.6);
  P.ton('wirbel'); for (let i = 0; i < 6; i++) { P.puff(ort(0, -4, 0), 'aufstieg', 14 + i * 6, d.farbe); if (geheim) P.wackel(.08 + i * .05, .3); yield .24; }
  const z = auftritt(`muenze:${m.id}`, d.platz); feuerwerk(d.farbe); P.ton(geheim ? 'bruell' : 'gong'); yield .25; P.ton('fanfare'); yield 1; const g = P.gui('Enthuellung', 50);
  schrift(g, geheim ? 'Geheime limitierte Münze' : 'Limitierte Münze', d.name, d.text, [dreiNullen(m.nr), `Wert ${H.tausender(d.wert)}`, geheim ? 'Nur im Ritual' : 'Nur beim Jadefest'], d.farbe); const f = P.jedesBild((dt) => { if (Math.random() < dt * 3) P.puff(ort(Math.random() * 6 - 3, Math.random() * 5 - 2.5, 1), 'stern', 1); });
  yield .5; yield* knopfWarten(g, 'In die Sammlung'); P.trenne(f); P.weg(g); P.puff(ort(0, 0, 0), 'gold', 40); yield* buehneZu(b); z.ende();
}
// Ergebnis des Rituals für die gewählte Münze. w = { bild, name, wert, farbe }
export function* mutationZeigen(w, mutiert) {
  const mu = D.MUTATION, b = yield* buehneAuf(mu.farbe); kamera(-2, 0); const md = D.MUENZEN.find((x) => x.id === w.bild), pl = md ? md.platz : 1; let z = auftritt(`muenze:${w.bild}`, pl); yield .1; yield* K.tueren(false); kamera(1, 3); yield 1.1; P.ton('wirbel');
  // Spannung: Herzschlag wird schneller, Licht bricht aus der Münze, dann ein Moment Stille
  for (let i = 0; i < 12; i++) { P.ton(i % 2 === 0 ? 'don' : 'klack'); P.puff(ort(0, -3.6, 0), 'aufstieg', 10 + i * 5, mu.farbe); P.puff(ort(0, 0, .6), 'jade', 6 + i * 3); if (i > 3) P.puff(ort(0, 0, .8), 'strich', i, i % 2 === 0 ? '#ffffff' : mu.farbe); if (i % 4 === 3) { K.blitz(mu.farbe, .12 + i * .02, .3); P.puff(ort(0, 0, 0), 'ring', 1, mu.farbe); } P.wackel(.04 + i * .03, .25); if (i === 4) kamera(3.4, 2.2); yield Math.max(.13, .42 - i * .028); }
  P.ton('hauch'); kamera(5, .8, 'Quad'); yield .95;
  const g = P.gui('Enthuellung', 50);
  if (mutiert) {
    kamera(1, .5, 'Quad'); P.ton('donner'); K.blitz('#8dffcb', 1, .9); yield .08; z.ende(); z = auftritt(`muenze:${w.bild}:${mu.id}`, 1.48); feuerwerk(mu.farbe); P.ton('bruell'); yield .3; P.ton('fanfare'); yield 1.1;
    schrift(g, `${mu.name} · Mutation`, w.name, mu.text, [`×${D.EVENT.mutationFaktor}`, `Wert ${H.tausender(w.wert * D.EVENT.mutationFaktor)}`, 'Mythisch'], mu.farbe);
  } else {
    kamera(1, 1.4); P.puff(ort(0, 0, .6), 'jade', 40); P.puff(ort(0, 0, 0), 'welle', 1, mu.farbe); K.blitz('#8dffcb', .4, .8); yield .5;
    schrift(g, 'Der Drache hat deine Münze berührt', w.name, 'Diesmal ist seine Seele weitergezogen. Beim nächsten Ritual kann sie bleiben.', [`Chance ${H.txt(Math.round(D.EVENT.mutationChance * 100))} %`, `Wert ${H.tausender(w.wert)}`], mu.farbe);
  }
  yield .5; yield* knopfWarten(g, 'Weiter'); P.weg(g); yield* buehneZu(b); z.ende();
}
