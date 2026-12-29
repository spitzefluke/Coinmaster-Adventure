"""Tonspur des Prologs „Der Ursprung“: Musik für großes Orchester mit Chor und alle Geräusche, vollständig errechnet (Klänge in klang.py).
Aufruf: python3 ton.py marken.json ton.wav   (marken.json = Ausgabe von marken() aus film.js)
Das Thema ist eine liegende Acht in Tönen: Quinte hinauf, zurück zum Grundton, Quarte hinab und wieder zurück."""
import json, sys
from multiprocessing import Pool
import numpy as np
from scipy.io import wavfile
import klang as K
from klang import *

M = json.load(open(sys.argv[1])); S = {k: v[0] for k, v in M['szenen'].items()}; ENDE = M['szenen']['galaxie'][1]; N = int(ENDE * SR)
MOLL = [(62, 1), (69, 2), (65, 0.5), (64, 0.5), (62, 1), (57, 1), (60, 1), (62, 1)]

# ── Satztechnik ────────────────────────────────────────────────────────────
def horn(noten, t, takt, g=0.06, laut=0.5, n=4, was='horn', okt=0, sitz=-0.2):
    for m, l in noten:
        if m: blech([m + okt], t, l * takt + 0.03, g, laut, n, 0.06 if was == 'horn' else 0.035, 0.22, was=was, sitz=sitz)
        t += l * takt
def geigen(noten, t, takt, g=0.03, hell=1.2, okt=(0,), n=7):
    for m, l in noten:
        if m: streicher([m + o for o in okt], t, l * takt + 0.05, g, 0.10, 0.28, hell, n, sitz=-0.3)
        t += l * takt
def harfen(noten, t, bis, schritt, g=0.03):  # gebrochene Akkorde
    i = 0
    while t < bis - 0.01: harfe(noten[i % len(noten)], t, g * K.rng.uniform(0.8, 1.1), 0.45 * np.sin(i * 0.8)); t += schritt; i += 1
def spiel(muster, t, bis, schritt, g0, g1, betont=4, okt=None):  # kurz gestrichene Figur, schwillt von g0 nach g1
    a = t; i = 0
    while t < bis - 0.01:
        g = np.interp(t, [a, bis], [g0, g1]) * (1.35 if i % betont == 0 else 0.9); m = muster[i % len(muster)]; streicher([m] if okt is None or i % betont else [m, m + okt], t, 0.26, g, art='spic', n=4, hell=1.2, h=0.4); t += schritt; i += 1
def tutti(noten, t, d, g=1.0, ab=0.8, chorg=1.0, blechg=1.0, an=0.10, hell=1.35, verl=None, oben=99):  # alle zusammen; oben = höchste Note, damit die Melodie darüber frei bleibt
    noten = [m for m in noten if m <= oben]
    streicher(noten, t, d, 0.034 * g, an, ab, hell, 6, verl=verl); chor([m for m in noten if 56 <= m <= 76][-4:], t, d, 0.038 * g * chorg, max(an, 0.14), ab + 0.3, 'a', 'a', verl=verl); blech([m for m in noten if 45 <= m <= 66], t, d, 0.026 * g * blechg, 0.65, 3, 0.07, 0.4, verl=verl)
    if noten[0] < 36: blech([noten[0] + 12], t, d, 0.055 * g * blechg, 0.75, 3, 0.06, 0.4, was='hell', sitz=0.35, verl=verl)
def summen(a, b, g):  # das leise Singen der Münze
    d = b - a; z = zeit(d); x = sum(np.sin(6.2832 * hz(m) * z * (1 + 0.0004 * np.sin(z * 3 + m))) * (0.5 + 0.5 * np.sin(z * s + m)) for m, s in ((86, 1.9), (93, 2.6), (90, 1.3), (98, 3.3))); dazu(x * huell(len(z), 1.2, 1.0), a, g, 0, 0.9)
def steigen(t, d, m0, m1, g, n=10):  # Streichergruppe gleitet auseinander und nach oben
    z = zeit(d); tb = tabelle(hz((m0 + m1) / 2), lambda k, q: koerper(q) / k ** 1.05 * np.exp(-(q / 4200) ** 1.4), 14000)
    for i in range(n): a, b = m0 + K.rng.uniform(-3, 3), m1 + K.rng.uniform(-5, 5); f = hz(a + (b - a) * (z / d) ** 1.4) * (1 + 0.004 * np.sin(z * 36 + i)); p = np.cumsum(f) / SR % 1 * TL; dazu(tb[p.astype(int)] * huell(len(z), 0.3, 0.02) * (0.35 + 0.65 * z / d), t, g, K.rng.uniform(-0.7, 0.7), 0.4)
def schnitt(t, rest=0.0, d=0.05):  # alles bisher Gesetzte bricht hier ab
    for x in K.P['bus']: i = int((t - K.P['t0']) * SR); n = int(d * SR); x[i:i + n] *= np.linspace(1, rest, n)[:, None]; x[i + n:] *= rest

# ── Musik ──────────────────────────────────────────────────────────────────
def welt1():
    # Weite: Grundton in der Dunkelheit, dann das Thema im Horn
    streicher([26, 38], 0.0, 10.9, 0.040, 3.0, 0.9, 0.35, 4); streicher([45, 50], 1.2, 2.4, 0.020, 2.0, 1.2, 0.5); streicher([81, 86], 0.8, 9.8, 0.0075, 3.0, 1.4, 0.3, 4); b, t = 0.92, 2.6
    for i, l, n, g in ((0, 4, [45, 50, 53, 57], 0.6), (4, 2, [34, 46, 53, 62, 65], 0.8), (6, 1, [36, 48, 55, 60, 64], 0.95), (7, 2.1, [34, 46, 53, 58, 62, 65, 72], 1.15)): streicher(n, t + i * b, l * b, 0.026 * g, 0.7, 0.8, 0.5 + 0.4 * g); i >= 4 and chor(n[-3:], t + i * b, l * b, 0.026 * g, 0.7, 0.9, 'u', 'o' if i < 7 else 'a')
    horn(MOLL[:-1] + [(62, 1.9)], t, b, 0.076, 0.45, 3); harfen([46, 53, 62, 65, 74, 65, 62, 53], t + 4 * b, t + 6 * b, b / 4, 0.026); harfen([48, 55, 60, 64], t + 6 * b, t + 7 * b, b / 4, 0.030); harfen([46, 53, 58, 65, 70, 74, 77, 74, 70, 65], t + 7 * b, 11, b / 4, 0.036); schwall(8.7, 11, 0.16); wirbel(9.5, 10.95, 0.02, 0.12, 41)
    # Seite: Gehen in F; wenn er stehen bleibt, steht auch die Musik, dann öffnet sich der Himmel (Des-Dur)
    pauke(11, 0.30, 41); streicher([29, 41, 48, 53, 57, 60, 65], 11, 1.85, 0.025, 0.15, 0.5, 0.9); geigen([(72, 1), (77, 1.5), (76, 0.7)], 11.09, 0.57, 0.040)
    for i, m in enumerate([41, 53, 57, 60, 57, 53, 48]): zupf(m, 11.09 + i * 0.285, 0.075, 0.2)
    streicher([25, 37, 44, 49, 56, 61, 65, 68], 12.88, 2.35, 0.027, 0.45, 0.8, 1.0, verl=[(0, 0.5), (0.6, 1.2), (1.6, 0.85), (3.2, 0.6)]); chor([61, 65, 68, 73], 12.88, 2.4, 0.036, 0.45, 1.0, 'u', 'a'); schwall(12.2, 13.05, 0.10); lauf([49, 53, 56, 61, 63, 65, 68, 73, 75, 77, 80, 85, 87, 89, 92, 97], 12.95, 1.05, 0.036); solo([(77, 0.65), (80, 0.6), (84, 0.95)], 13.1, 1.0, 0.044, 'floete'); horn([(56, 1.1), (61, 1.1)], 12.95, 1, 0.060, 0.45)
    streicher([27, 39, 46, 51, 58, 63, 67], 15.2, 1.2, 0.028, 0.3, 0.6, 0.9); streicher([24, 36, 43, 48, 55, 60, 64, 70], 16.4, 1.05, 0.030, 0.25, 0.4, 1.0, verl=[(0, 0.8), (1.1, 1.3)]); horn([(63, 1.2), (67, 0.6), (64, 0.55)], 15.2, 1, 0.066, 0.5); harfen([51, 58, 63, 67, 70, 67, 63, 58], 15.2, 16.4, 0.15, 0.028); harfen([48, 55, 60, 64, 70, 72], 16.4, 17.5, 0.1425, 0.030)
    # Stiefel: jeder Schritt ein Schlag
    streicher([26, 38], 17.5, 2.9, 0.036, 0.1, 0.4, 0.6); streicher([57, 62, 65], 17.6, 2.8, 0.016, 0.8, 0.3, 0.9, verl=[(0, 0.5), (2.9, 1.5)]); spiel([50, 57, 53, 57, 50, 57, 55, 57], 17.635, 20.45, 0.285, 0.055, 0.085, 2)
    for i, (t, _) in enumerate([q for q in M['schritte'] if 17.5 < q[0] < 20.5]): trommel(t, 0.15 + 0.04 * i, 60)
    schwall(18.9, 20.5, 0.22); lauf([57, 60, 62, 65, 67, 69, 72, 74, 77, 81], 19.85, 0.62, 0.036); wirbel(19.6, 20.45, 0.03, 0.16, 41)

def welt2():
    # Schlucht: F-Dur, breit und offen
    b = 0.75; A = [([29, 41, 48, 53, 57, 60, 65, 69], 41), ([28, 40, 48, 55, 60, 64, 67], 40), ([34, 41, 46, 53, 58, 62, 65, 70], 46), ([24, 36, 43, 48, 55, 60, 64, 67, 72], 36)]; becken(20.5, 0.22)
    for i, (n, p) in enumerate(A): t = 20.5 + i * 2 * b; streicher(n, t, 2 * b, 0.034, 0.16, 0.6, 1.1); chor(n[-3:], t, 2 * b, 0.018, 0.3, 0.8, 'o', 'a'); pauke(t, 0.34, p); trommel(t, 0.34); trommel(t + b, 0.20, 66); trommel(t + 1.5 * b, 0.16, 70); harfen(n[2:] + n[-2:2:-1], t, t + 2 * b, b / 4, 0.026)
    T = [(65, 1), (72, 1.5), (69, 0.75), (67, 0.75), (65, 1), (60, 1), (64, 1), (67, 1)]; horn(T, 20.5, b, 0.094, 0.8, 5); horn(T, 20.5, b, 0.045, 0.6, okt=-12); geigen([(77, 2), (76, 2), (74, 2), (79, 1), (76, 1)], 20.5, b, 0.026)
    # Tiefe: Zittern, der Bruch, Halt
    streicher([38, 45, 51], 26.5, 1.4, 0.024, 0.3, 0.08, 0.8, art='trem', verl=[(0, 0.6), (1.4, 1.5)]); streicher([81, 82], 26.6, 1.3, 0.012, 0.4, 0.05, 1.2, art='trem', verl=[(0, 0.4), (1.3, 1.6)]); t = M['bruch']; streicher([26, 38, 44, 50, 56, 62, 68, 74], t, 0.45, 0.050, 0.01, 0.5, 1.6); blech([38, 44, 50], t, 0.7, 0.075, 1, 4, 0.02, was='hell'); trommel(t, 0.62); pauke(t, 0.5, 38)
    for i, m in enumerate(range(86, 60, -2)): streicher([m], t + 0.10 + i * 0.062, 0.2, 0.030, art='spic', n=4, hell=1.3)
    streicher([43, 49, 52], t + 0.4, 1.2, 0.020, 0.2, 0.5, 0.6, art='trem', verl=[(0, 1.2), (1.3, 0.4)]); herz(28.75, 0.30); herz(29.35, 0.24)
    streicher([31, 43, 50, 55, 58, 62], 29.6, 1.35, 0.024, 0.35, 0.5, 0.8); streicher([33, 45, 52, 57, 61, 64], 30.95, 1.0, 0.027, 0.25, 0.3, 1.0, verl=[(0, 0.6), (1.1, 1.5)]); solo([(62, 0.45), (67, 0.6), (65, 0.3), (64, 0.35), (69, 0.7)], 29.62, 1.0, 0.080); schwall(31.0, 32, 0.20); wirbel(31.1, 31.95, 0.04, 0.24, 45)
    # Sturm: treibende Bässe, große Trommeln; bei jedem nahen Blitz ein Schlag des ganzen Orchesters, beim zweiten rückt alles einen Halbton höher
    spiel([38, 38, 50, 38, 41, 38, 50, 38, 43, 38, 50, 38, 41, 38, 40, 38], 32.0, 36.5, 0.125, 0.062, 0.073, 4, -12); spiel([39, 39, 51, 39, 43, 39, 51, 39], 36.5, 37.5, 0.125, 0.073, 0.075, 4, -12); spiel([41, 41, 53, 45], 37.5, 38.0, 0.125, 0.075, 0.075, 4, -12)
    streicher([26, 38], 32, 4.4, 0.030, 0.1, 0.25, 0.6); streicher([27, 39], 36.45, 1.0, 0.030, 0.04, 0.2, 0.6); streicher([29, 41], 37.45, 1.0, 0.030, 0.1, 0.3, 0.7)
    for i in range(26): t = 32 + i * 0.25; k = i % 8; (trommel(t, {0: 0.48, 3: 0.34, 6: 0.38}[k], 56 if k == 0 else 64) if k in (0, 3, 6) else rand(t, 0.07, 280 + 30 * k)) if t < 38 else None
    T = [(50, 1), (57, 2), (53, 0.5), (52, 0.5)]; horn(T, 32.5, 0.5, 0.110, 0.95, was='hell', sitz=0.3); horn(T, 32.5, 0.5, 0.080, 0.85, okt=12); wirbel(34.35, 34.9, 0.10, 0.38)
    for t, d, ab, n in ((34.92, 1.45, 0.4, [22, 34, 41, 46, 53, 58, 62, 65, 70]), (36.45, 0.98, 0.35, [27, 39, 46, 51, 55, 58, 63, 67, 70])): tutti(n, t, d, 1.15, ab, 1.4, 1.5, 0.02); trommel(t, 0.80, 52); pauke(t, 0.55, 46 if t < 36 else 39); becken(t, 0.30)
    streicher([57, 60, 63, 65], 37.45, 1.0, 0.026, 0.2, 0.1, 1.2, art='trem', verl=[(0, 0.5), (1.1, 1.5)]); schwall(37.0, 38.5, 0.26); lauf([53, 57, 60, 63, 65, 69, 72, 75, 77, 81, 84], 37.9, 0.6, 0.036)
    # Tor: B, C, D-Dur – die Sonne bricht durch
    b = 0.75; becken(38.5, 0.26); becken(41.5, 0.20)
    for t, l, n, p in ((38.5, 2, [34, 41, 46, 53, 58, 62, 65, 70], 46), (40.0, 2, [36, 43, 48, 55, 60, 64, 67, 72], 36), (41.5, 4, [26, 38, 45, 50, 57, 62, 66, 69, 74], 38)): tutti(n, t, l * b, 0.82 if l == 2 else 0.74, 0.9, 1.1, 0.8); pauke(t, 0.42, p); trommel(t, 0.36); harfen(n[2:] + n[-2:2:-1], t, t + l * b - 0.15, b / 4, 0.030)
    T = [(65, 1), (62, 1), (67, 1), (64, 1), (69, 2), (66, 1), (62, 1)]; horn(T, 38.5, b, 0.092, 0.75, 5); geigen(T, 38.5, b, 0.044, okt=(12,))

def welt3():
    # Glanz, Hand, Gesicht: fast nichts, nur die Münze singt
    summen(44.8, 60.6, 0.0105); streicher([81, 88], 44.5, 5.0, 0.0085, 0.9, 1.0, 0.4, 4); streicher([38, 50, 57], 44.6, 4.9, 0.016, 1.2, 1.0, 0.5)
    for t, m, g in ((45.6, 86, 0.055), (46.1, 93, 0.045), (48.1, 90, 0.050), (48.55, 88, 0.040), (49.0, 86, 0.035)): glocke(m, t, g, 3.2, 0.4 * np.sin(m), 1.0)
    for t, m in ((44.9, 50), (45.15, 57), (45.4, 62), (47.4, 50), (47.65, 57), (47.9, 66)): harfe(m, t, 0.030)
    streicher([34, 46, 53, 57, 62], 49.5, 2.95, 0.021, 0.8, 0.25, 0.6, verl=[(0, 0.6), (1.6, 1.0), (1.95, 0.5), (3, 1.4)]); glocke(87, 51.33, 0.022, 1.6, 0.2, 1.0); streicher([38, 45, 54, 57, 62, 66, 69], 52.55, 1.95, 0.026, 0.35, 0.8, 0.9); chor([57, 62, 66, 69], 52.55, 2.0, 0.028, 0.5, 0.9, 'u', 'a'); lauf([62, 66, 69, 74, 76, 78, 81, 86, 90, 93], 52.5, 0.75, 0.034); schwall(51.7, 52.55, 0.07)
    for i, (dt, m) in enumerate([(0, 86), (0.42, 93), (0.95, 90), (1.2, 88), (1.45, 86), (1.87, 81)]): glocke(m, 52.65 + dt, 0.050, 3.0, 0.5 * (-1) ** i, 1.0)
    for t, d, n, k in ((54.5, 1.6, [38, 45, 54, 57, 62, 66], ''), (56.1, 1.55, [31, 43, 50, 59, 62, 66, 69], ''), (57.65, 1.2, [34, 46, 55, 58, 62, 64], 'trem'), (58.85, 1.15, [33, 45, 52, 57, 61, 67], '')): streicher(n, t, d, 0.025 if not k else 0.020, 0.4, 0.7, 0.85, art=k)
    solo([(57, 0.5), (66, 1.1), (71, 0.8), (69, 0.75), (70, 1.15), (69, 1.15)], 54.5, 1.0, 0.060); chor([62, 66, 69], 54.6, 3.0, 0.016, 0.9, 1.0, 'u', 'o'); harfen([50, 57, 62, 66, 69, 66, 62, 57], 54.5, 56.1, 0.2, 0.020); harfen([43, 50, 59, 62, 66, 69, 66, 62], 56.1, 57.6, 0.1875, 0.020)
    # Turm: Nacht in d-Moll, dann das Licht (B-Dur)
    pauke(60, 0.34, 38); gong(60, 0.10); streicher([26, 38, 45, 50, 53, 57], 60, 2.2, 0.030, 0.4, 0.7, 0.55); chor([50, 57, 62], 60.1, 2.1, 0.024, 0.9, 0.4, 'u', 'o'); chor([53, 58, 62], 62.25, 1.6, 0.024, 0.3, 0.5, 'o', 'o'); chor([52, 57, 64], 63.85, 1.1, 0.022, 0.3, 0.7, 'o', 'u'); horn([(62, 0.8), (69, 1.4)], 60.6, 1, 0.050, 0.3, 3); streicher([34, 41, 46, 53, 58, 62, 65], 62.25, 1.6, 0.027, 0.3, 0.7, 0.8); streicher([33, 45, 52, 57, 62, 64], 63.85, 1.1, 0.024, 0.3, 0.5, 0.8)
    for i, (t, m) in enumerate(((62.25, 89), (62.5, 86), (62.75, 94), (63.2, 98), (63.85, 88), (64.3, 93))): glocke(m, t, 0.036, 2.6, 0.5 * (-1) ** i, 0.9)

def labor1():
    # Werkstatt: ein kleines Uhrwerk aus Harfe, Pizzicato und Klarinette
    H = [(65, 2, [50, 57, 62, 64, 65, 69]), (67, 2, [43, 55, 58, 62, 65, 69]), (69, 2, [46, 53, 58, 62, 65, 69]), (71, 1.5, [48, 55, 60, 64, 67, 72]), (72.5, 1.5, [41, 53, 57, 60, 65, 69]), (74.05, 1.0, [43, 55, 58, 62, 67, 70]), (75.05, 0.95, [45, 57, 61, 64, 67, 69]), (76, 2, [50, 57, 62, 65, 69, 72]), (78, 2.0, [46, 53, 62, 65, 69, 74])]
    for a, d, n in H:
        streicher([n[0] - 12] + n[:4], a, d, 0.0135, 0.35, 0.7, 0.7)
        for k, t in enumerate(np.arange(a, a + d - 0.02, 0.25)): harfe(n[[0, 2, 4, 3, 5, 3, 4, 2][k % 8]], t, 0.034, 0.5 * np.sin(k * 0.9)); k % 2 == 0 and zupf(n[0] - (12 if n[0] > 47 else 0) if k % 4 == 0 else n[1], t, 0.080 if k % 4 == 0 else 0.045, 0.3)
    solo([(70, 1), (74, 1.5), (72, 0.5), (70, 1), (69, 1), (65, 1), (62, 1), (65, 1), (67, 1), (72, 1), (76, 1), (77, 1), (72, 1), (69, 1), (0, 0.5), (70, 1), (67, 1), (64, 1), (69, 0.9)], 67, 0.5, 0.030, 'klarinette'); lauf([74, 77, 81, 86, 89, 93, 98], 74.05, 0.45, 0.026, glocke)
    for i, m in enumerate([86, 93, 89, 88, 86, 81, 84, 86]): glocke(m, 76.12 + i * 0.18, 0.026, 1.8, 0.4 * np.sin(i), 0.8)  # die Celesta zeichnet mit
    solo([(62, 0.55), (69, 0.5), (65, 0.3), (64, 0.3), (62, 0.45), (57, 0.45)], 77.7, 1.0, 0.060); harfe(49, 80.05, 0.05); streicher([37, 49, 56, 65, 68, 72], 80.05, 0.62, 0.026, 0.35, 0.3, 0.7); chor([56, 65, 68], 80.1, 0.6, 0.026, 0.35, 0.35, 'u', 'o'); lauf([61, 65, 68, 72, 75, 77, 80, 84, 87, 89], 80.08, 0.62, 0.032); glocke(92, 80.70, 0.034, 1.2)
    # Feuer: die Bässe gehen abwärts, die Hörner aufwärts
    for i, n in enumerate(([38, 45, 50, 53, 57, 62], [36, 45, 50, 53, 57, 62], [34, 41, 46, 53, 62, 65], [33, 45, 52, 57, 61, 64])): t = 81.5 + i; streicher(n, t, 1.0 if i < 3 else 1.35, 0.017 + 0.005 * i, 0.2, 0.4, 0.8 + 0.12 * i); trommel(t, 0.12 + 0.07 * i, 58); trommel(t + 0.75, 0.08 + 0.05 * i, 68); spiel([n[1], n[2], n[3], n[2]], t, t + 1.0 if i < 3 else 85.82, 0.25, 0.040 + 0.012 * i, 0.050 + 0.012 * i, 2)
    horn([(50, 1), (57, 2), (53, 0.5), (52, 0.5), (57, 0.9), (61, 0.9), (64, 0.9)], 82.5, 0.5, 0.080, 0.65); schwall(84.8, 85.87, 0.26); tutti([26, 38, 50, 57, 62, 66, 69, 74], 85.87, 0.75, 0.85, 0.9, 0.9, 1.1, 0.03); becken(85.87, 0.24); pauke(85.87, 0.45); trommel(85.87, 0.5)

def labor2():
    # Wasser: schwerelos
    streicher([81, 88], 87.0, 1.1, 0.009, 0.4, 0.4, 0.4, 4); streicher([34, 46, 53, 57, 62, 65], 88.0, 2.6, 0.019, 0.9, 0.9, 0.55); streicher([31, 43, 50, 58, 62, 65, 69], 90.6, 1.1, 0.019, 0.5, 0.3, 0.6); chor([65, 69, 72], 88.3, 3.0, 0.014, 0.9, 0.6, 'u', 'u'); harfen([53, 62, 65, 69, 72, 74, 81, 74, 72, 69, 65, 62], 88.1, 90.6, 0.185, 0.030); harfen([55, 58, 62, 65, 69, 74, 81, 74, 69, 65], 90.6, 91.7, 0.185, 0.030); solo([(74, 0.62), (81, 1.24), (77, 0.31), (76, 0.31), (74, 0.55)], 88.45, 1.0, 0.036, 'floete')
    for i, t in enumerate(np.arange(88.3, 91.6, 0.37)): glocke([93, 98, 89, 96, 101, 93][i % 6], t + K.rng.uniform(-0.03, 0.03), 0.014, 2.2, 0.7 * np.sin(i * 1.7), 1.1)
    glocke(98, 91.8, 0.050, 2.5); schnitt(91.95, 0.35, 0.3); zupf(45, 92.52, 0.08); zupf(38, 92.76, 0.10)
    # Ringe: die Maschine erwacht
    streicher([26, 38], 93, 4.5, 0.030, 0.6, 0.4, 0.6, verl=[(0, 0.6), (2.0, 0.9), (4.5, 1.2)]); spiel([50, 57, 62, 57, 53, 57, 62, 57], 93.05, 95.0, 0.125, 0.018, 0.040); geigen([(74, 0.45), (76, 0.35), (77, 0.35), (79, 0.3), (81, 0.3)], 93.3, 1.0, 0.018); schwall(94.2, 95.05, 0.10); pauke(95.05, 0.42); trommel(95.05, 0.42); blech([50, 57, 62], 95.05, 0.9, 0.050, 0.6)
    for t, d, n in ((95.05, 1.0, [38, 50, 57, 62, 65]), (96.05, 0.8, [34, 46, 53, 58, 65]), (96.85, 0.65, [36, 48, 55, 60, 67])): streicher(n, t, d, 0.022, 0.1, 0.4, 1.0); spiel([n[1], n[2], n[3], n[2]], t, t + d, 0.125, 0.045, 0.050)
    horn([(62, 0.5), (69, 0.5), (65, 0.4), (67, 0.4), (72, 0.6)], 95.05, 1.0, 0.064, 0.6)
    # Makro: angehaltener Atem, das Thema aus der Ferne
    streicher([26, 38], 97.5, 4.0, 0.024, 0.3, 0.5, 0.4); streicher([74, 75, 81], 97.7, 3.8, 0.0085, 1.0, 0.3, 1.0, art='trem', verl=[(0, 0.6), (2.5, 0.9), (4, 1.8)])
    for i, t in enumerate(np.arange(97.5, 101.4, 0.5)): zupf(38 if i % 4 == 0 else 50, t, 0.050, 0.3)
    for i, (t, m) in enumerate(((98.0, 86), (98.6, 93), (99.6, 89), (99.9, 88), (100.2, 86), (100.7, 81), (101.1, 84))): glocke(m, t, 0.040, 3.0, 0.5 * (-1) ** i, 1.0)
    # Hebel: Zögern, Stille, der Schlag
    streicher([33, 45, 52, 58, 61], 101.5, 1.15, 0.024, 0.2, 0.2, 0.9, art='trem'); herz(101.75, 0.30); herz(102.4, 0.36); schnitt(102.68, 0.25, 0.08); t = 103.27; trommel(t, 0.75, 52); pauke(t, 0.55, 38); blech([26, 38, 45, 50], t, 1.4, 0.075, 0.9, 4, 0.03, 0.5, was='hell'); streicher([26, 38, 45, 50, 57, 62], t, 1.75, 0.032, 0.03, 0.3, 1.2)
    b = 1.73 / 4; spiel([38, 50, 45, 50, 41, 50, 45, 50], t + b, 105.0, b / 4, 0.040, 0.070); [trommel(t + i * b, 0.28 + 0.05 * i) for i in (1, 2, 3)]; schwall(104.1, 105, 0.22)

def labor3():
    # Strahl: volle Fahrt
    b = 0.45; becken(105, 0.22); spiel([38, 50, 45, 50, 41, 50, 45, 50], 105, 109.45, b / 4, 0.066, 0.090, 4, -12)
    for t, l, n in ((105, 4, [38, 45, 50, 57, 62, 65, 69]), (106.8, 2, [34, 46, 53, 58, 62, 65, 70]), (107.7, 2, [36, 48, 55, 60, 64, 67, 72]), (108.6, 2, [39, 46, 51, 55, 58, 63, 67, 75])): streicher(n, t, l * b, 0.028, 0.06, 0.3, 1.25); blech(n[1:4], t, l * b, 0.034, 0.7)
    horn([(62, 1), (69, 2), (65, 0.5), (64, 0.5), (65, 1), (70, 1), (67, 1), (72, 1), (75, 2)], 105, b, 0.072, 0.85); geigen([(74, 1), (81, 2), (77, 0.5), (76, 0.5), (77, 1), (82, 1), (79, 1), (84, 1), (87, 2)], 105, b, 0.026, 1.4)
    for i in range(20): t = 105 + i * b / 2; trommel(t, (0.46 if i % 4 == 0 else 0.34) if i % 2 == 0 else 0.18, 56 if i % 4 == 0 else 66)
    schwall(108.3, 109.5, 0.32); wirbel(108.7, 109.45, 0.10, 0.35)
    # Alarm: Reibung in Blech und Streichern
    b = 4 / 9
    for t, n in ((109.5, [26, 38, 39, 45, 51]), (109.5 + 4 * b, [27, 39, 40, 46, 52]), (109.5 + 7 * b, [28, 40, 41, 47, 53])): blech(n, t, 1.35 if t < 112 else 0.9, 0.080, 1.0, 4, 0.03, 0.4, was='hell', sitz=0.2); becken(t, 0.22); pauke(t, 0.5, n[0] + 12); trommel(t, 0.72, 50)
    streicher([62, 63, 68, 69, 74, 75, 80], 109.5, 3.9, 0.017, 0.05, 0.1, 1.5, art='trem', verl=[(0, 0.8), (4, 1.4)]); spiel([38, 39, 50, 39, 41, 39, 50, 39], 109.5, 113.45, b / 4, 0.075, 0.095, 4, -12)
    for i in range(18): t = 109.5 + i * b / 2; i % 8 and trommel(t, 0.42 if i % 2 == 0 else 0.24, 60)
    # Riss: alles steigt, dann bricht der Strom ab
    t, i = 113.5, 0
    while t < 116.3: q = (t - 113.5) / 2.8; trommel(t, 0.40 + 0.25 * q, 54 + 12 * (i % 2)); t += 0.43 * (1 - q) + 0.115; i += 1
    steigen(113.5, 2.88, 57, 88, 0.024, 12); blech([26, 38, 44], 113.5, 2.9, 0.070, 1.0, 4, 0.05, 0.05, was='hell', verl=[(0, 0.6), (2.9, 1.5)]); chor([57, 62, 63, 68], 113.5, 2.9, 0.040, 0.5, 0.05, 'o', 'a', verl=[(0, 0.6), (2.9, 1.7)]); spiel([38, 44, 50, 44], 113.5, 116.3, 0.105, 0.075, 0.110); schwall(114.2, 116.36, 0.42); schnitt(116.36, 0.0, 0.09)
    streicher([93, 98], 116.55, 1.3, 0.010, 0.6, 0.05, 0.3, 4); herz(116.77, 0.50); herz(117.47, 0.55); schnitt(117.95, 0.0, 0.03)
    # Knall und Zeitlupe: erst nichts, dann tiefe Stimmen wie aus der Ferne
    streicher([26, 38, 45], 119.1, 3.0, 0.024, 1.6, 0.9, 0.35); chor([50, 57, 62], 119.3, 2.7, 0.024, 1.5, 0.9, 'u', 'u'); glocke(62, 119.6, 0.050, 5, -0.3, 1.1); glocke(69, 120.45, 0.045, 5, 0.3, 1.1); glocke(65, 121.3, 0.040, 5, -0.1, 1.1)
    # Stille: das Thema am Klavier, jetzt in Dur; die Berührung öffnet den Klang
    for t, m, g in ((122.5, 50, 0.055), (122.5, 74, 0.075), (123.12, 81, 0.075), (123.74, 57, 0.040), (123.74, 78, 0.070), (124.2, 76, 0.060)): klavier(m, t, g, 4.5, (m - 68) / 60)
    tp = M['tipp']; streicher([50, 57, 62, 66], 123.4, 1.5, 0.012, 0.8, 0.8, 0.5); glocke(98, tp, 0.075, 4, 0.1, 1.1); klavier(86, tp, 0.060, 4); lauf([74, 78, 81, 86, 90, 93, 98, 102], tp + 0.05, 0.85, 0.030, glocke); streicher([38, 50, 57, 62, 66, 69, 74], tp + 0.05, 1.7, 0.026, 0.5, 0.3, 0.8, verl=[(0, 0.7), (1.8, 1.4)]); chor([62, 66, 69, 74], tp + 0.1, 1.65, 0.026, 0.5, 0.3, 'u', 'o', verl=[(0, 0.7), (1.8, 1.4)]); streicher([57, 62, 64, 69], 125.75, 1.0, 0.018, 0.3, 0.1, 1.1, art='trem', verl=[(0, 0.4), (1, 1.6)]); schwall(125.5, 126.75, 0.14)
    # Aufstieg: Orgelpunkt auf A, alles dreht sich nach oben
    b = 0.4375; streicher([33, 45], 126.75, 3.4, 0.040, 0.1, 0.05, 1.0, verl=[(0, 0.6), (3.5, 1.5)]); chor([57, 61, 64, 69], 126.9, 3.25, 0.040, 0.7, 0.05, 'u', 'a', verl=[(0, 0.5), (3.3, 1.8)]); horn([(57, 2), (61, 2), (64, 2), (67, 1), (69, 0.9)], 126.75, b, 0.070, 0.8); horn([(45, 2), (49, 2), (52, 2), (55, 1), (57, 0.9)], 126.75, b, 0.060, 0.9, was='hell', sitz=0.3)
    for i in range(32): t = 126.75 + i * b / 4; streicher([[57, 61, 64, 69][i % 4] + [0, 1, 3, 5, 7, 8, 10, 12][i // 4]], t, 0.2, 0.040 + 0.0014 * i, art='spic', n=5, hell=1.4); (i % 4 == 0 or (i >= 16 and i % 2 == 0) or i >= 24) and trommel(t, 0.22 + 0.013 * i, 56 if i % 4 == 0 else 66)
    schwall(127.9, 130.2, 0.42); wirbel(128.4, 130.15, 0.05, 0.34, 45); steigen(128.6, 1.6, 69, 93, 0.018); schnitt(130.19, 0.0, 0.03)

D, AC, HM, FA, G, A_, EM, AS = [26, 38, 45, 50, 57, 62, 66, 69, 74], [25, 37, 45, 49, 57, 61, 64, 69, 73], [23, 35, 42, 47, 54, 59, 62, 66, 71], [21, 33, 42, 45, 54, 57, 61, 66, 69], [31, 43, 50, 55, 59, 62, 67, 71], [33, 45, 52, 57, 61, 64, 69, 73], [28, 40, 47, 52, 59, 62, 67, 71], [33, 45, 52, 57, 62, 64, 69, 74]
def melodie(noten, t, b, g=1.0, sing=1.0):  # Geigen in Oktaven, Hörner, Trompeten, dazu singt der Chor das Thema
    geigen(noten, t, b, 0.050 * g, 1.5, (0, -12), 7); horn(noten, t, b, 0.084 * g, 0.85, 5, okt=-12); horn([(m if m <= 82 else m - 12, l) for m, l in noten], t, b, 0.040 * g, 0.75, 3, 'hell', 0, 0.25)
    for m, l in noten: chor([m if m <= 81 else m - 12], t, l * b + 0.04, 0.052 * g * sing, 0.10, 0.45, 'a', 'a', 8); t += l * b
def schlaege(t0, b, n, g=1.0, dicht=True):  # große Trommeln: schwer auf eins und drei, Auftakte dazwischen
    for i in range(n):
        t = t0 + i * b; trommel(t, (0.80 if i % 4 == 0 else 0.62 if i % 2 == 0 else 0.42) * g, 50 if i % 2 == 0 else 60); i % 2 == 0 and pauke(t, 0.42 * g, 38 if i % 4 == 0 else 45); dicht and (trommel(t + b / 2, 0.24 * g, 66), trommel(t + b * 0.75, (0.30 if i % 2 else 0.16) * g, 70))
def finale():
    # Fontäne: D-Dur, das Thema in ganzer Größe
    t = 130.25; b = 6.5 / 8; becken(t, 0.40); becken(t + 4 * b, 0.24); gong(t, 0.16)
    for i, l, n in ((0, 2, D), (2, 2, AC), (4, 2, HM), (6, 1, G), (7, 1, A_)): tutti(n, t + i * b, l * b, 0.92, 0.45, 0.9, oben=69); harfen(n[3:] + n[-2:3:-1], t + i * b, t + (i + l) * b, b / 6, 0.030)
    melodie([(74, 1), (81, 2), (78, 0.5), (76, 0.5), (74, 1), (78, 1), (83, 1), (85, 0.9)], t, b, 1.05); schlaege(t, b, 8)
    # Über den Wolken: ein Atemzug, dann der Durchbruch (B, C)
    streicher([81, 88], 136.7, 1.0, 0.016, 0.2, 0.1, 0.6); chor([69, 76], 136.7, 1.0, 0.022, 0.25, 0.1, 'u', 'o'); schwall(136.8, 137.7, 0.34); wirbel(136.85, 137.65, 0.05, 0.42, 46); t = 137.7; b = 3.55 / 4; becken(t, 0.42); gong(t, 0.18)
    for i, n in ((0, [22, 34, 41, 46, 53, 58, 62, 65, 70, 74]), (2, [24, 36, 43, 48, 55, 60, 64, 67, 72, 76])): tutti(n, t + i * b, 2 * b, 0.96, 0.45, 0.9, oben=69); harfen(n[3:] + n[-2:3:-1], t + i * b, t + (i + 2) * b, b / 6, 0.032)
    melodie([(74, 0.5), (77, 0.5), (82, 1), (84, 1), (82, 0.5), (79, 0.5)], t, b, 1.1); schlaege(t, b, 4, 1.05)
    # Strom: schneller, die Geigen laufen
    t = 141.25; b = 2 / 3; becken(t, 0.36); becken(t + 8 * b, 0.26)
    for i, n in enumerate((D, AC, HM, FA, G, A_)): a = t + 2 * i * b; tutti(n, a, 2 * b, 0.86, 0.4, 0.9, oben=69); q = [m for m in n if 57 <= m <= 74]; spiel([q[0] + 12, q[1] + 12, q[2] + 12, q[-1] + 12, q[2] + 12, q[1] + 12, q[-1], q[1] + 12], a, a + 2 * b, b / 4, 0.030, 0.034); harfen(n[3:] + n[-2:3:-1], a, a + 2 * b, b / 4, 0.028)
    melodie([(74, 1), (81, 2), (78, 0.5), (76, 0.5), (74, 1), (78, 1), (81, 1), (85, 1), (86, 1.5), (83, 0.5), (85, 1), (88, 1)], t, b, 1.05); schlaege(t, b, 12, 0.92)
    # Galaxie: breit, dann der Titel
    t = 149.25; b = 0.775; becken(t, 0.34)
    for i, l, n in ((0, 2, G), (2, 2, [30, 42, 50, 57, 62, 66, 69, 74]), (4, 2, EM), (6, 1, AS), (7, 1, A_)): tutti(n, t + i * b, l * b, 0.80 + 0.03 * i, 0.55, 1.0, 0.85, oben=69); harfen(n[3:] + n[-2:3:-1], t + i * b, t + (i + l) * b, b / 4, 0.030)
    melodie([(86, 1.5), (83, 0.5), (81, 1), (78, 1), (79, 1), (83, 1), (86, 1), (85, 1)], t, b, 0.98); schlaege(t, b, 8, 0.62, False); schwall(153.6, 155.45, 0.38); wirbel(153.9, 155.4, 0.04, 0.40, 45)
    t = 155.45; tutti([26, 38, 45, 50, 57, 62, 66, 69, 74, 78, 81], t, 2.9, 1.12, 2.9, 1.25, 1.0, verl=[(0, 1.1), (1.2, 0.95), (3.2, 0.8), (6, 0.5)]); melodie([(86, 3.0)], t, 1.0, 0.7); gong(t, 0.34); becken(t, 0.42); trommel(t, 0.95, 46, 2.4); pauke(t, 0.62, 38, 3.2); pauke(t + 0.62, 0.30, 45); trommel(t + 0.93, 0.30, 60)
    for i, (dt, m) in enumerate([(1.0, 86), (1.42, 93), (2.1, 90), (2.35, 88), (2.6, 86), (3.1, 81), (3.5, 85), (3.95, 86), (4.0, 98)]): glocke(m, t + dt, 0.062 if i < 7 else 0.075, 3.6, 0.45 * (-1) ** i, 1.0)

# ── Geräusche ──────────────────────────────────────────────────────────────
def draussen():
    wind(0.0, 20.8, 0.085, 520); wind(0.3, 9.0, 0.050, 1100, 0.8, 0.10); wind(20.0, 32.4, 0.085, 760, 0.9, 0.22); wind(31.6, 40.0, 0.24, 1500, 0.6, 0.30); wind(39.0, 60.4, 0.055, 480); wind(59.6, 65.2, 0.070, 380, 1.3, 0.08); rauschen(20.4, 32.1, 0.088, (220, 3400)); regen(32.0, 43.0, 0.135, [(0, 0.8), (0.5, 1), (6.5, 1), (8.0, 0.55), (10.6, 0)])
    # Himmelsrochen: Rufe und Flügelschläge
    for t, g, f, d, a, b, k in ((1.4, 0.050, 176, 2.8, -0.6, -0.2, 0), (4.6, 0.070, 208, 2.6, -0.4, 0.5, 1), (12.15, 0.100, 196, 2.6, -0.8, 0.7, 0), (15.4, 0.035, 233, 2.4, 0.6, 0.9, 1), (22.6, 0.030, 175, 2.8, 0.5, 0.2, 0), (30.2, 0.030, 220, 2.2, -0.6, -0.4, 1), (39.6, 0.045, 196, 2.8, -0.7, -0.2, 0), (42.4, 0.035, 262, 2.4, 0.5, 0.8, 1), (61.0, 0.050, 165, 3.0, -0.6, 0.4, 0)): ruf(t, g, f, d, a, b, k)
    for i in range(6): schwinge(1.1 + i * 1.35, 1.1, 0.055 if i < 4 else 0.035, -0.5 + 0.1 * i, 0.1 + 0.1 * i, 520)
    schwinge(12.1, 1.9, 0.26, -0.9, 0.9, 1500); stoff(12.7, 0.9, 0.10, 520); schwinge(60.6, 2.4, 0.05, -0.4, 0.5, 500)
    for t, g in M['schritte']:
        gras(t, 0.17 * g)
        if g > 0.4: stoff(t + 0.12, 0.42, 0.030 * g, K.rng.uniform(600, 1000), K.rng.uniform(-0.2, 0.2)); K.rng.random() < 0.6 and klick(t + 0.1, 0.012, K.rng.uniform(1900, 2500), 0.3)  # Laterne klirrt
    for t, d, g in ((13.3, 0.7, 0.03), (49.7, 0.9, 0.045), (51.2, 0.4, 0.03), (52.6, 1.5, 0.045), (55.4, 0.8, 0.02), (58.9, 0.8, 0.03)): stoff(t, d, g)
    # Hängebrücke: Seile, Bretter, der Bruch
    for t, g in M['bretter']: holz(t, (0.48 if t < 26 else 0.34) * g, K.rng.uniform(118, 150)); knarz(t + 0.05, 0.45, 0.32 * g, 30, pan=K.rng.uniform(-0.3, 0.3))
    for t in np.arange(20.6, 31.6, 0.9): knarz(t + K.rng.uniform(0, 0.3), K.rng.uniform(0.5, 1.0), 0.13, K.rng.uniform(20, 32), (240, 610, 1240), K.rng.uniform(-0.7, 0.7))
    t = M['bruch']; splitter(t, 0.34); holz(t + 0.02, 0.5, 96); stoff(t + 0.05, 0.6, 0.10, 700); atem(t + 0.08, 0.35, 0.11, False); knarz(t + 0.15, 1.3, 1.15, 46); schlag(t + 0.16, 0.05, 150); schwinge(t + 0.1, 1.2, 0.05, -0.1, 0.1, 700)
    for i, dt in enumerate((0.75, 1.02, 1.36, 1.9, 2.4)): holz(t + dt, 0.12 * 0.62 ** i, 210 + 40 * i)
    for u in np.arange(28.6, 31.8, 0.95): atem(u, 0.36, 0.055, False); atem(u + 0.45, 0.45, 0.065, True)
    knarz(30.3, 1.2, 0.35, 38); stoff(30.35, 1.0, 0.055, 800); holz(31.35, 0.18, 125)
    # Sturm
    for t, k in M['blitze']: donner(t + (0.02 if k > 1.1 else 0.16 if k > 0.9 else 0.75), 0.36 * k, 0.95 if k > 1.1 else 0.8 if k > 0.9 else 0.25)
    donner(40.2, 0.10, 0.1); donner(42.6, 0.06, 0.05)
    for t in np.arange(32.0, 38.4, 0.21): stoff(t + K.rng.uniform(0, 0.1), 0.22, K.rng.uniform(0.02, 0.075), K.rng.uniform(350, 750), K.rng.uniform(-0.3, 0.3))  # Umhang schlägt im Wind
    # Fund
    for t, g in ((45.6, 0.030), (48.1, 0.026)): muenze(t, g, 0.9, 0.2, 1.0); muenze(t + 0.05, g * 0.6, 1.3, 0.2, 1.0)
    klick(51.33, 0.018, 3900, 0.1, 0.9); muenze(52.55, 0.13, 0.6, 0.1, 0.9); muenze(52.60, 0.075, 0.85, 0.1, 0.9); surr(55.0, 0.32, 0.035); surr(57.62, 0.22, 0.030, 150, 100); surr(58.6, 0.2, 0.025, 110, 140)
    for a, b, tk, g in ((49.6, 54.3, 2.2, 0.040), (54.7, 59.8, 2.6, 0.045)):
        for u in np.arange(a, b, tk): atem(u, tk * 0.36, g, False); atem(u + tk * 0.46, tk * 0.48, g * 1.2, True)
    for t, g in ((62.0, 0.12), (62.25, 0.20)): z = zeit(0.35); dazu(filt(rausch(0.35), 'bandpass', [120, 1600]) * np.exp(-z * 16) + 0.4 * filt(rausch(0.35), 'high', 2400) * np.exp(-z * 90), t, g, 0.1, 0.5)

def drinnen():
    # Raum: Summen, Blubbern, Uhr, Kamin
    z = zeit(53); brumm = sum(np.sin(6.2832 * 55 * k * z + k) / k ** 1.2 for k in (1, 2, 3, 4, 6)) * np.interp(z, [0, 1, 28, 30, 38, 40, 44.5, 51.3, 51.45, 53], [0, 0.35, 0.35, 0.8, 0.9, 1.5, 2.2, 3.0, 0, 0]); dazu(filt(brumm, 'low', 600), 65, 0.030, 0, 0.2); flamme(65, 93, 0.018, [(0, 0.8), (28, 0.8)], 300)
    for t in np.arange(65.2, 101, 0.33): K.rng.random() < 0.5 and blubb(t + K.rng.random() * 0.2, 0.016, K.rng.uniform(-0.9, 0.9))
    for i, t in enumerate(np.arange(65, 87, 0.5)): klick(t, 0.020 if i % 2 else 0.028, 1750 if i % 2 else 2150, -0.55, 0.7)  # Uhr schlägt im Takt der Musik
    for i in range(9): klick(65.4 + i * 0.31, 0.010, 900 + 60 * i, 0.6, 0.8); surr(65.6 + i * 0.6, 0.18, 0.008, 40, 44, 0.6)
    # Lupe
    klick(71.76, 0.045, 1500); surr(71.8, 0.26, 0.030); klick(72.06, 0.060, 3100); surr(72.1, 0.4, 0.028, 140, 90); klick(74.02, 0.040, 2600); ton(74.05, 1.1, 0.020, 620, 1500, 0.05, 0.5, 0.1, 0.8); schwinge(74.02, 0.9, 0.040, -0.1, 0.3, 2600); surr(74.0, 0.25, 0.028, 90, 150)
    # Skizze: Feder im Takt der Striche, die Tinte erwacht, die Eule staunt
    for a, b in ((0.10, 1.55), (1.72, 3.02), (3.14, 3.74), (3.80, 3.92), (4.00, 4.40)): feder(76 + a, b - a, 0.055)
    stoff(76.1, 1.2, 0.018); ton(80.05, 1.5, 0.022, 831, 1661, 0.6, 0.6, 0, 1.0); [glocke(m, 80.1 + i * 0.09, 0.018, 1.4, 0.3, 1.0) for i, m in enumerate((97, 101, 104, 109))]; stoff(80.42, 0.5, 0.06, 1100); atem(80.45, 0.4, 0.07, False); stoff(80.62, 0.28, 0.035, 1500, -0.4); eule(80.88, 0.095)
    # Feuer
    klick(81.72, 0.05, 1300); z = zeit(0.8); dazu(offen(rausch(0.8), 200 + 2600 * np.exp(-z * 5)) * (1 - np.exp(-z * 30)) * np.exp(-z * 4) * 2.2, 81.75, 0.13, 0, 0.4); flamme(81.75, 87.0, 0.085, [(0, 0.3), (0.9, 0.9), (2.2, 0.7), (4.0, 1.1), (4.15, 2.0), (4.9, 0.9), (5.25, 0.5)], 620); u = 0.72
    for t in np.arange(82.8, 87.0, 0.02):  # die Flamme kreist: bei jedem Umlauf ein Fauchen
        v = 0.72 + 0.62 * (t - 82.7) ** 1.7
        if int(v) > int(u): schwinge(t - 0.15, 0.42, 0.075, -0.7, 0.7, 1500)
        u = v
    z = zeit(1.4); dazu(offen(rausch(1.4, 2), 300 + 5200 * np.exp(-z * 3.4)) * ((1 - np.exp(-z * 14)) * np.exp(-z * 2.6))[:, None] * 2.8, 85.84, 0.20, 0, 0.45); stoff(85.9, 0.5, 0.08, 900); ton(82.7, 3.4, 0.010, 330, 990, 1.2, 0.4)
    # Wasser
    ton(87.60, 0.36, 0.010, 1900, 900, 0.02, 0.05); z = zeit(0.5); dazu(np.sin(6.2832 * (190 * z + 420 * z * z)) * np.exp(-z * 11) * huell(len(z), 0.004, 0.1), 87.96, 0.16, 0, 0.7); platsch(87.96, 0.05, 0.6); [blubb(88.05 + 0.07 * i, 0.045 * 0.9 ** i, K.rng.uniform(-0.2, 0.2)) for i in range(16)]
    z = zeit(3.6); f = 520 + 900 * (z / 3.6) ** 1.3; dazu(filt(rausch(3.6), 'bandpass', [700, 3600]) * huell(len(z), 0.8, 0.3) * (0.5 + 0.5 * np.sin(z * 21)) * 0.25 + np.sin(6.2832 * np.cumsum(f * (1 + 0.012 * np.sin(z * 26))) / SR) * huell(len(z), 1.0, 0.2) * 0.35, 88.6, 0.068, 0.1, 0.9)
    for i in range(22): tropf(88.7 + i * 0.145 + K.rng.uniform(0, 0.06), 0.014, K.rng.uniform(900, 2200), K.rng.uniform(-0.6, 0.6))
    tropf(91.80, 0.09, 1500, 0.1); ton(91.82, 0.5, 0.018, 2600, 2700, 0.01, 0.35, 0.1, 1.0); platsch(92.28, 0.12, 1.6); atem(92.32, 0.3, 0.06, False)
    # Maschine: Einschweben, Einrasten, Ringe, Abtasten
    schwinge(93.25, 1.9, 0.060, 0.3, -0.1, 1700); ton(93.3, 1.78, 0.020, 240, 720, 0.4, 0.05, 0.1, 0.6); schlag(95.05, 0.46, 118); klick(95.12, 0.14, 1900); [klick(95.15 + i * 0.075, 0.016, 2800 + 500 * (i % 3), 0.5) for i in range(12)]; ton(95.1, 2.4, 0.030, 60, 175, 0.2, 0.4); surr(95.2, 2.2, 0.050, 60, 210, -0.2); [klick(95.3 + 0.55 * i, 0.012, 3300, 0.6, 0.8) for i in range(4)]
    ton(97.5, 4.0, 0.016, 110, 116, 0.5, 0.5); z = zeit(2.75); dazu(np.sin(6.2832 * np.cumsum(700 + 1500 * z / 2.75 + 40 * np.sin(z * 60)) / SR) * (0.6 + 0.4 * np.sign(np.sin(z * 75))) * huell(len(z), 0.3, 0.4), 97.95, 0.020, 0, 0.6); [klick(98.4 + 0.55 * i, 0.022, 2400, 0.5, 0.6) for i in range(4)]
    # Hebel und Aufladen
    atem(101.7, 0.6, 0.07, False); atem(102.45, 0.6, 0.06, True); stoff(101.6, 0.5, 0.03); knarz(102.06, 0.22, 0.12, 60); [klick(102.80 + i * 0.045, 0.08, 1100 + 90 * i) for i in range(8)]; schlag(103.17, 0.62, 84); schlag(103.21, 0.34, 132); d = 13.1; z = zeit(d); f = 58 * 2 ** (z / d * 4.5); dazu((np.sin(6.2832 * np.cumsum(f) / SR + 1.5 * np.sin(6.2832 * np.cumsum(f * 1.5) / SR)) + 0.35 * np.sin(6.2832 * np.cumsum(f * 4.02) / SR + 0.8 * np.sin(z * 31))) * np.interp(z, [0, 1.2, 6, 12.4, 13.05, 13.1], [0, 0.95, 0.9, 1.0, 1.0, 0]), 103.2, 0.085, 0, 0.35)
    for t in np.concatenate([np.arange(103.5, 109, 0.13), np.arange(109, 116.3, 0.06)]): K.rng.random() < 0.7 and bogen(t, K.rng.uniform(0.05, 0.21), K.rng.uniform(-0.9, 0.9))
    rauschen(104.8, 116.4, 0.030, (900, 5200), 0.6, 0.05); [riss(t, g) for t, g in ((107.95, 0.08), (108.35, 0.09))]; atem(108.0, 0.35, 0.07, False)
    # Alarm: Sirene, schlagender Hebel, stolpernde Schritte
    d = 8.3; z = zeit(d); s = np.where((z * 1.19) % 1 < 0.5, 620, 465); x = np.tanh(2.2 * np.sin(6.2832 * np.cumsum(s) / SR)); dazu(filt(x, 'bandpass', [350, 2300]) * np.interp(z, [0, 0.4, 4, 7.9, 8.15, 8.3], [0, 1, 0.9, 0.6, 0.4, 0]), 108.1, 0.072, -0.3, 0.6); [schlag(109.73 + 0.588 * i, 0.16, 120) for i in range(3)]; schlag(111.45, 0.22, 100); [stein(t, 0.55 * g) for t, g in M['stein']]; stoff(111.4, 0.6, 0.10, 800); stoff(112.0, 0.8, 0.08); atem(111.5, 0.3, 0.09, False)
    for t in np.arange(109.6, 116.2, 0.19): K.rng.random() < 0.5 and holz(t, 0.035, K.rng.uniform(260, 620)); K.rng.random() < 0.4 and klick(t + 0.07, 0.030, K.rng.uniform(1500, 4200), K.rng.uniform(-0.8, 0.8))  # alles im Raum klappert
    # Risse, Stromausfall, der Atem davor
    t = 113.7
    while t < 116.3: riss(t, 0.09 + 0.05 * (t - 113.7)); t += max(0.05, 0.42 * (1 - (t - 113.7) / 2.75)) * K.rng.uniform(0.7, 1.3)
    sog(114.2, 116.38, 0.25, 500, 2.0); z = zeit(1.1); schnitt(116.36, 0.0, 0.05); dazu(np.sin(6.2832 * np.cumsum(30 + 190 * np.exp(-z * 4.2)) / SR) * np.exp(-z * 2.6) + 0.3 * filt(rausch(1.1), 'low', 600) * np.exp(-z * 6), 116.36, 0.36, 0, 0.4)
    ton(116.5, 1.42, 0.022, 1180, 4700, 0.5, 0.01, 0, 0.3, 2.2); sog(116.9, 117.95, 0.26, 900, 3.4); [riss(t, 0.05) for t in (116.75, 117.2, 117.5, 117.65, 117.76, 117.84, 117.9)]; schnitt(117.955, 0.0, 0.02)

def danach():
    # Knall: in normaler Zeit gerechnet, dann mit dem Tempo des Bildes abgespielt – aus dem Bersten wird ein tiefes Rollen
    def bersten(): knall(0.0, 1.0, 4.0, 92, 1.2); [muenze(0.02 + K.rng.random() ** 1.4 * 1.3, 0.11, K.rng.uniform(0.8, 1.5), K.rng.uniform(-0.9, 0.9)) for _ in range(240)]; [riss(K.rng.random() ** 2 * 0.5, 0.30) for _ in range(14)]; [splitter(K.rng.random() * 0.4, 0.2) for _ in range(5)]
    zeitlupe(118.0, bersten, [(0, 1.0), (0.05, 1.0), (0.32, 0.16), (4.0, 0.13)], 4.1, 1.05, [(0, 1), (0.22, 1), (0.55, 0.42), (1.2, 0.17), (4, 0.09)]); z = zeit(3.4); dazu(np.sin(6.2832 * np.cumsum(27 + 16 * np.exp(-z * 1.2)) / SR) * huell(len(z), 0.02, 1.5) * np.exp(-z * 0.9), 118.02, 0.50, 0, 0.1); ton(118.3, 3.6, 0.011, 5150, 5080, 0.4, 1.6, 0, 0.0); [herz(t, 0.26) for t in (119.7, 120.9)]; stoff(118.5, 2.4, 0.05, 260); schwinge(118.4, 2.6, 0.12, 0.6, -0.6, 300)
    # Stille: schwebende Münzen, sein Atem, die Berührung, das Zittern
    muenzen(122.0, 124.9, 5, 0.016, 1.0); [atem(t, d, g, a) for t, d, g, a in ((122.35, 0.7, 0.075, False), (123.2, 0.9, 0.080, True), (124.35, 0.5, 0.050, False), (125.2, 0.8, 0.055, True))]; stoff(122.6, 1.0, 0.035); stoff(123.75, 1.0, 0.028); [knarz(t, 0.7, 0.10, 24, (190, 520, 1100), p) for t, p in ((122.5, 0.6), (123.9, -0.6))]; wind(122.0, 127.2, 0.030, 300)
    t = M['tipp']; muenze(t, 0.14, 0.55, 0.05, 1.1); muenze(t + 0.01, 0.08, 1.1, 0.05, 1.1); [muenze(t + 0.04 + 0.95 * (i / 46) ** 0.8, 0.050 * (1 - i / 60), 0.7 + i / 60, 0.9 * np.sin(i * 2.1), 0.9) for i in range(46)]; muenzen(125.7, 126.9, [(0, 10), (1.1, 130)], [(0, 0.016), (1.1, 0.046)], 1.1)
    # Aufstieg: der Wirbel
    d = 3.45; z = zeit(d); q = z / d; dazu(offen(rausch(d, 2), 160 + 5200 * q ** 2) * ((0.12 + q ** 1.7) * (0.75 + 0.25 * np.sin(6.2832 * np.cumsum(1.2 + 5 * q) / SR)) * huell(len(z), 0.3, 0.02))[:, None] * 2.4, 126.78, 0.24, 0, 0.3); ton(126.8, 3.4, 0.045, 38, 92, 0.6, 0.02, 0, 0.1, 1.6); muenzen(126.8, 130.18, [(0, 40), (3.3, 170)], [(0, 0.024), (3.3, 0.046)], [(0, 0.8), (3.3, 1.35)]); [stoff(127 + 0.23 * i, 0.3, 0.02 + 0.004 * i, 600) for i in range(13)]; [stein(129.5 + 0.11 * i, 0.05 + 0.03 * i) for i in range(6)]; [splitter(129.95 + 0.05 * i, 0.16) for i in range(4)]; schnitt(130.19, 0.0, 0.03)
    # Fontäne: Kuppel fliegt davon, der Strahl steht
    knall(130.25, 0.80, 6.0, 96, 1.1); rauschen(130.3, 136.9, 0.125, (120, 2600), 0.05, 0.6); muenzen(130.3, 136.8, [(0, 150), (6.5, 95)], [(0, 0.040), (6.5, 0.028)]); [holz(130.4 + K.rng.random() ** 1.5 * 2.4, 0.09, K.rng.uniform(150, 420)) for _ in range(16)]; [stein(130.5 + K.rng.random() * 2.6, 0.10) for _ in range(9)]; ruf(131.7, 0.080, 196, 2.6, -0.6, 0.4, 1); ruf(134.3, 0.080, 247, 2.4, 0.6, -0.2, 0)
    # Durchbruch
    wind(136.6, 141.4, 0.11, 700, 0.8, 0.12); rauschen(136.75, 137.75, 0.10, (50, 260), 0.3, 0.05); schwinge(136.9, 1.3, 0.09, -0.7, -0.1, 700); ruf(136.85, 0.050, 208, 2.2, -0.5, -0.2, 0); knall(137.7, 0.72, 5.0, 84, 0.9); sog(137.0, 137.7, 0.14, 300, 2.4); rauschen(137.7, 141.4, 0.10, (110, 1900), 0.03, 0.4); muenzen(137.75, 141.3, 105, 0.024); [vorbei(138.7 + 0.21 * i + K.rng.uniform(0, 0.12), K.rng.uniform(0.04, 0.09), K.rng.choice([-0.9, 0.9])) for i in range(12)]; ruf(139.6, 0.040, 262, 2.0, 0.5, 0.8, 1)
    # Strom, Galaxie, letzte Münze
    rauschen(141.2, 149.6, 0.070, (160, 2600), 0.3, 1.2); muenzen(141.25, 149.25, [(0, 120), (4, 90), (8, 60)], [(0, 0.024), (8, 0.017)]); [vorbei(t + K.rng.uniform(0, 0.15), K.rng.uniform(0.04, 0.11), K.rng.choice([-0.95, 0.95])) for t in np.arange(141.4, 147.2, 0.17)]; schwinge(143.0, 2.4, 0.14, -0.5, 0.5, 1700)
    muenzen(149.2, 159.5, [(0, 50), (6, 22), (10, 6)], [(0, 0.016), (6, 0.010), (10, 0.006)], 1.1); d = 2.6; z = zeit(d); e = np.exp(-((z - 1.75) / 0.55) ** 2); dazu(schwenk((np.sin(6.2832 * np.cumsum(1480 * (1 - 0.05 * np.tanh((z - 1.75) * 4))) / SR) * (0.55 + 0.45 * np.sin(z * 24)) * 0.5 + offen(rausch(d), 200 + 2600 * e) * 0.8) * e, -0.8, 0.9), 149.9, 0.24, 0, 0.6)
    for k in range(3): muenze(159.35 + k * 0.045, 0.095 - 0.02 * k, 0.8, 0.0, 1.0)

def zauber():  # die Münze regt sich: Glöckchen steigen auf, wenn Licht durch die Schleife schießt, Luftzug bei jeder Drehung mit Schwung
    def glitzer(t, noten, g, schritt=0.075, pan=0.0): [glocke(m, t + i * schritt, g * (1 - 0.05 * i), 1.6, pan + 0.12 * (-1) ** i, 1.0) for i, m in enumerate(noten)]
    glitzer(47.85, (86, 93, 98), 0.016, 0.10, 0.1); ton(47.85, 1.0, 0.007, 587, 880, 0.3, 0.5, 0.1, 1.0)  # hebt sich vor seinen Stiefeln
    glitzer(50.05, (93, 98, 101), 0.014, 0.12, 0.1); schwinge(50.05, 1.0, 0.022, 0.0, 0.2, 2400); glitzer(51.32, (105, 101, 98), 0.013, 0.06, 0.1)  # steigt der Hand entgegen, erschrickt
    schwinge(55.45, 1.1, 0.045, -0.4, 0.2, 2600); schwinge(56.05, 1.0, 0.028, 0.2, -0.3, 2200); glitzer(55.45, (86, 93, 98, 101, 105, 110), 0.017, 0.085, -0.1)  # wirbelt vor seinem Gesicht
    schwinge(74.45, 0.9, 0.030, 0.2, -0.2, 2400); glitzer(74.06, (93, 98, 101, 105), 0.015, 0.08, 0.0); schwinge(93.9, 1.0, 0.030, 0.1, -0.1, 2100); glitzer(95.12, (98, 105, 110), 0.015, 0.07, 0.0)  # Fingerzeig, Schraubenflug in die Maschine
    glitzer(99.2, (86, 93, 98, 101), 0.012, 0.22, -0.2); glitzer(100.35, (93, 98, 105, 110), 0.012, 0.13, 0.2)  # das Licht in der Schleife wird schneller

TEILE = [(welt1, 0, 20.5, 'm'), (welt2, 20.5, 44.5, 'm'), (welt3, 44.5, 65, 'm'), (labor1, 65, 87, 'm'), (labor2, 87, 105, 'm'), (labor3, 105, 130.25, 'm'), (finale, 130.25, ENDE, 'm'), (draussen, 0, 65, 'g'), (drinnen, 65, 118, 'g'), (danach, 118, ENDE, 'g'), (zauber, 44.5, 110, 'g')]
def rechne(i): f, a, b, art = TEILE[i]; K.anfang(a, b, 100 + i); f(); return i, [x.astype(np.float32) for x in K.P['bus']]
if __name__ == '__main__':
    bus = {k: [np.zeros((N, 2)), np.zeros((N, 2))] for k in 'mg'}
    with Pool(4) as p:
        for i, x in p.imap_unordered(rechne, [6, 7, 8, 9, 5, 1, 0, 2, 3, 4, 10]):
            a = int(TEILE[i][1] * SR); n = min(len(x[0]), N - a)
            for ziel, y in zip(bus[TEILE[i][3]], x): ziel[a:a + n] += y[:n]
    z = np.arange(N) / SR; verl = lambda *p: np.interp(z, [q[0] for q in p], [q[1] for q in p])[:, None]
    musik = bus['m'][0] + 0.62 * filt(saal(bus['m'][1]), 'high', 90); ger = bus['g'][0] + 0.50 * filt(saal(bus['g'][1], 9), 'high', 90)
    musik *= verl((0, 1.25), (20, 1.2), (31, 1.1), (33, 0.92), (38, 1.0), (44, 1.15), (45, 1.45), (60, 1.4), (65, 1.45), (93, 1.4), (103, 1.1), (109, 0.95), (118, 1.1), (122, 1.35), (126, 1.3), (130, 1.12), (137.7, 1.2), (149, 1.2), (155.4, 1.3), (ENDE, 1.2)); ger *= verl((0, 1.1), (31, 1.0), (33, 0.78), (38, 0.85), (45, 1.2), (65, 1.2), (102, 1.0), (118, 0.95), (122, 1.2), (127, 1.0), (130, 0.9), (149, 0.85), (150, 1.3), (ENDE, 1.3))
    pg = (filt(ger, 'bandpass', [180, 6000]) ** 2).mean(1); laut = lambda f: 10 * np.log10(np.maximum(filt(pg, 'low', f, 1), 1e-7)); kurz, lang = np.maximum(laut(8), laut(0.8)), np.maximum(laut(0.12), -36)
    musik *= 10 ** (-0.24 * np.clip((kurz - lang - 1.5) / 9, 0, 1))[:, None]  # die Musik macht einzelnen lauten Geräuschen bis zu 4,8 dB Platz, nicht aber Regen oder Wind
    if len(sys.argv) > 3: np.save(sys.argv[3], np.stack([musik, ger]).astype(np.float32))  # Spuren einzeln, zum Prüfen
    aus = verdichte(filt(musik + ger, 'high', 28), 0.15, 2.0) * verl((0, 1), (30, 1), (33, 0.95), (44, 1), (108, 0.95), (117.9, 0.95), (118, 1.1), (122, 1.05), (129, 1.0), (130.2, 1.12), (137.7, 1.18), (155.4, 1.25), (ENDE, 1.2)); aus = np.tanh(aus * 1.15) / 1.15; aus /= np.abs(aus).max() / 0.93; aus *= huell(N, 0.05, 0.9)[:, None]
    wavfile.write(sys.argv[2], SR, (aus * 32767).astype(np.int16)); print('fertig, Effektivwert', round(float(np.sqrt((aus ** 2).mean())), 4))
    dB = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6), 1)
    for n, (a, b) in M['szenen'].items(): s = slice(int(a * SR), int(b * SR)); print(f'{n:11s} {a:7.2f}  Musik {dB(musik[s]):6.1f}  Geräusche {dB(ger[s]):6.1f}  Mischung {dB(aus[s]):6.1f}  Spitze {np.abs(aus[s]).max():.2f}')
