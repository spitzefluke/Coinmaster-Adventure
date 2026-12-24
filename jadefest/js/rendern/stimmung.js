// Stimmung der Welt: goldener Abend → Mondnacht. Stufe 0–5 = fertige Stände, 6 = Tempel.
// Dieselben Stufen stehen als Lighting-Werte im Roblox-Paket (export/licht.js).
import * as THREE from 'three';

const c = (h) => new THREE.Color(h); // sRGB-Hex → linear
const S = (o) => {
  const r = {};
  for (const k in o) r[k] = typeof o[k] === 'string' ? c(o[k]) : Array.isArray(o[k]) ? new THREE.Vector3(...o[k]) : o[k];
  return r;
};

// sonne: Richtung zur Lichtquelle · kraft: Helligkeit · oben/unten: Umgebungslicht · zenit/mitte/horizont: Himmel
// nebel: Farbe der Ferne · laternen: Grundhelligkeit aller Laternen · sterne/mond: Sichtbarkeit
export const STUFEN = [
  S({ sonne: [-0.86, 0.36, -0.36], licht: '#ffc27a', kraft: 3.3, oben: '#8fa4e0', unten: '#c98a6a', amb: 0.92, zenit: '#4a6fc4', mitte: '#e79bb0', horizont: '#ffc978', glut: '#ffb45a', nebel: '#f3b39a', dichte: 0.00115, laternen: 0.55, sterne: 0, mond: 0.12, mondhoehe: 0, belichtung: 0.96 }),
  S({ sonne: [-0.89, 0.27, -0.36], licht: '#ffab63', kraft: 3.0, oben: '#8590d8', unten: '#c47a68', amb: 0.86, zenit: '#3f5cb4', mitte: '#e4859f', horizont: '#ffb365', glut: '#ff9a48', nebel: '#eda08f', dichte: 0.0012, laternen: 0.75, sterne: 0.05, mond: 0.25, mondhoehe: 0.18, belichtung: 0.98 }),
  S({ sonne: [-0.91, 0.18, -0.37], licht: '#ff8f5a', kraft: 2.35, oben: '#7a7ccc', unten: '#a8627a', amb: 0.8, zenit: '#34469c', mitte: '#c96c9c', horizont: '#ff9460', glut: '#ff7a44', nebel: '#cf8094', dichte: 0.0013, laternen: 0.95, sterne: 0.2, mond: 0.45, mondhoehe: 0.38, belichtung: 1.02 }),
  S({ sonne: [-0.9, 0.12, -0.42], licht: '#ee7a7c', kraft: 1.35, oben: '#6a70c4', unten: '#704f86', amb: 0.76, zenit: '#253378', mitte: '#8a5aa0', horizont: '#e87a72', glut: '#e8645a', nebel: '#94648f', dichte: 0.0014, laternen: 1.15, sterne: 0.5, mond: 0.7, mondhoehe: 0.6, belichtung: 1.08 }),
  S({ sonne: [0.42, 0.62, -0.66], licht: '#9db4ff', kraft: 0.85, oben: '#5a6cc6', unten: '#4a4680', amb: 0.72, zenit: '#17225c', mitte: '#4c4a92', horizont: '#a0689a', glut: '#7a5a9c', nebel: '#54508c', dichte: 0.0014, laternen: 1.3, sterne: 0.85, mond: 0.9, mondhoehe: 0.8, belichtung: 1.14 }),
  S({ sonne: [0.36, 0.66, -0.66], licht: '#a9c4ff', kraft: 1.15, oben: '#4f6cc8', unten: '#363c78', amb: 0.7, zenit: '#0f1a4c', mitte: '#2e3f86', horizont: '#6a64a4', glut: '#4e6ab0', nebel: '#3a4680', dichte: 0.0014, laternen: 1.4, sterne: 1, mond: 1, mondhoehe: 0.92, belichtung: 1.18 }),
  S({ sonne: [0.3, 0.68, -0.67], licht: '#bcdcff', kraft: 1.3, oben: '#4d7cc4', unten: '#304868', amb: 0.72, zenit: '#0a1a48', mitte: '#1f4a78', horizont: '#4c8ea2', glut: '#4ab4a6', nebel: '#2c5676', dichte: 0.0013, laternen: 1.45, sterne: 1, mond: 1, mondhoehe: 1, belichtung: 1.2 }),
];

// Bühnenlicht für Münzen (Enthüllung, Sammlung, Ritual): helles Studiolicht von vorn, damit Gold und Jade glänzen
export const BUEHNE = S({ sonne: [0.38, 0.5, 0.78], licht: '#fff0da', kraft: 3.1, oben: '#aebcff', unten: '#c79f94', amb: 1.0, zenit: '#6a70b4', mitte: '#dcbccb', horizont: '#ffe6bc', glut: '#000000', nebel: '#100818', dichte: 0, laternen: 1, sterne: 0, mond: 0, mondhoehe: 1, belichtung: 0.98 });

// Mischt zwei Stufen; s darf gebrochen sein (weicher Übergang)
export function stimmung(s, ziel = {}) {
  if (s === 'buehne') { for (const k in BUEHNE) { const a = BUEHNE[k]; ziel[k] = a.isColor || a.isVector3 ? (ziel[k] || a.clone()).copy(a) : a; } ziel.sonne.normalize(); return ziel; }
  const i = Math.max(0, Math.min(STUFEN.length - 1, Math.floor(s))), j = Math.min(STUFEN.length - 1, i + 1), t = Math.max(0, Math.min(1, s - i));
  const A = STUFEN[i], B = STUFEN[j];
  for (const k in A) {
    const a = A[k], b = B[k];
    if (a.isColor) ziel[k] = (ziel[k] || new THREE.Color()).copy(a).lerp(b, t);
    else if (a.isVector3) {
      // Sonne geht unter, Mond geht auf: beim Wechsel der Lichtquelle nicht durch den Boden drehen, sondern dimmen
      ziel[k] = ziel[k] || new THREE.Vector3();
      if (a.dot(b) < 0.3) ziel[k].copy(t < 0.5 ? a : b); else ziel[k].copy(a).lerp(b, t);
      ziel[k].normalize();
    } else ziel[k] = a + (b - a) * t;
  }
  if (A.sonne.dot(B.sonne) < 0.3) ziel.kraft *= 1 - 0.92 * (1 - Math.min(1, Math.abs(t - 0.5) * 2.6));
  return ziel;
}
