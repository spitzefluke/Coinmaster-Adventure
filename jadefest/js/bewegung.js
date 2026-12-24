// Bewegungen für Gruppen: liefert die Lage relativ zum Drehpunkt.
// Der Luau-Zwilling (Bewegung.lua im Roblox-Paket) rechnet dieselben Formeln.
import { cf, mul, cfId } from './bau.js';
const { sin, cos, PI, max, min } = Math;
const glatt = (t) => t * t * (3 - 2 * t);

export const BEWEGUNG = {
  // Pendeln um X und Z (Laternen, Tücher, Glocken)
  schwingen: (w, t) => cf(0, 0, 0,
    (w.x0 || 0) + (w.ax || 0) * sin(t * (w.v || 1) + (w.ph || 0)) + (w.ax || 0) * 0.35 * sin(t * (w.v || 1) * 2.3 + (w.ph || 0) * 1.7),
    (w.y0 || 0) + (w.ay || 0) * sin(t * (w.v || 1) * 0.8 + (w.ph || 0) * 2.1),
    (w.z0 || 0) + (w.az || 0) * sin(t * (w.v || 1) * 0.87 + (w.ph || 0) * 1.3)),
  // Drehen um eine Achse, Grad je Sekunde
  drehen: (w, t) => { const g = (t * (w.v || 30) + (w.ph || 0)) % 360; return w.achse === 'x' ? cf(0, 0, 0, g) : w.achse === 'z' ? cf(0, 0, 0, 0, 0, g) : cf(0, 0, 0, 0, g); },
  // Schweben mit langsamer Drehung
  schweben: (w, t) => cf(0, (w.h || 0.3) * sin(t * (w.v || 1.4) + (w.ph || 0)), 0, 0, w.dreh ? t * w.dreh + (w.ph || 0) * 57 : 0, (w.kipp || 0) * sin(t * (w.v || 1.4) * 0.7 + (w.ph || 0))),
  // Kreisbahn: rx/rz Halbachsen, Blick in Fahrtrichtung (-Z vorne); steil kippt die Bahn (vorne tief, hinten hoch bei negativem Wert)
  kreis: (w, t) => {
    const a = (w.ph || 0) + t * (w.v || 0.3), s = (w.v || 0.3) < 0 ? -1 : 1, k = w.steil || 0;
    const dx = -(w.rx || 5) * sin(a) * s, dz = (w.rz || w.rx || 5) * cos(a) * s, y = (w.h || 0) * sin(a * 2 + 1) + k * sin(a), gier = Math.atan2(-dx, -dz) * 180 / PI;
    const c = cf((w.rx || 5) * cos(a), y, (w.rz || w.rx || 5) * sin(a), 0, gier, k ? 0 : (w.neig || 0) * s); if (!k) return c;
    const dy = (2 * (w.h || 0) * cos(a * 2 + 1) + k * cos(a)) * s; return mul(c, cf(0, 0, 0, Math.atan2(dy, Math.sqrt(dx * dx + dz * dz)) * 180 / PI, 0, (w.neig || 0) * s));
  },
  // Wasserwippe (Shishi-odoshi): füllt sich langsam, kippt schnell
  wippe: (w, t) => {
    const p = ((t + (w.ph || 0)) % (w.dauer || 7)) / (w.dauer || 7);
    const k = p < 0.78 ? 0 : p < 0.83 ? glatt((p - 0.78) / 0.05) : p < 0.9 ? 1 : 1 - glatt((p - 0.9) / 0.1);
    return cf(0, 0, 0, (w.von || -14) + ((w.bis || 26) - (w.von || -14)) * k);
  },
  // Glied einer wehenden Fahne: Welle läuft durch
  fahne: (w, t) => cf(0, 0, 0, (w.ax || 6) * sin(t * (w.v || 3) * 0.7 - (w.i || 0) * 0.8 + (w.ph || 0)), (w.ay || 14) * sin(t * (w.v || 3) - (w.i || 0) * 0.95 + (w.ph || 0)), 0),
  // Hammerschlag / Trommelschlag: holt aus und schlägt
  schlag: (w, t) => {
    const p = ((t * (w.v || 1) + (w.ph || 0)) % 1 + 1) % 1;
    const k = p < 0.55 ? glatt(p / 0.55) : p < 0.68 ? 1 - glatt((p - 0.55) / 0.13) : 0;
    return cf(0, 0, 0, (w.von || 0) + ((w.bis || 90) - (w.von || 0)) * k, 0, w.z0 || 0);
  },
  // Aufsteigen und wieder von unten beginnen (Himmelslaternen, Blasen)
  steigen: (w, t) => {
    const p = (((t * (w.v || 1)) / (w.h || 60) + (w.ph || 0)) % 1 + 1) % 1;
    return cf((w.dx || 3) * sin(p * 9 + (w.ph || 0) * 20), p * (w.h || 60), (w.dz || 3) * cos(p * 7 + (w.ph || 0) * 31), 0, p * 140, 4 * sin(t + (w.ph || 0) * 9));
  },
  // Vor und zurück auf einer Strecke (Boote, Händler): dreht am Ende um
  pendeln: (w, t) => {
    const T = w.dauer || 12, p = (((t / T + (w.ph || 0)) % 1) + 1) % 1, q = p < 0.5 ? p * 2 : p * 2 - 1;
    const weg = glatt(min(1, q / 0.92)), u = p < 0.5 ? weg : 1 - weg, k = glatt(max(0, (q - 0.92) / 0.08));
    return cf((w.x || 0) * u, 0, (w.z || 0) * u, 0, ((p < 0.5 ? 0 : 180) + 180 * k) % 360);
  },
  // steht still, wird vom Spiel gesetzt (Tore, Siegel, Mond …)
  frei: () => cfId(),
};
export const bewege = (g, t) => (BEWEGUNG[g.art] || BEWEGUNG.frei)(g.w, t);
export { mul };
