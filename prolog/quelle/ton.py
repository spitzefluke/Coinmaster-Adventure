"""Tonspur des Prologs, komplett errechnet: Musik, Schritte, Wind, Labor, Alarm, Explosion, Münzregen.
Aufruf: python3 ton.py marken.json ton.wav   (marken.json = Ausgabe von marken() aus film.js)"""
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR, D = 44100, 106.0
N = int(SR * D); rng = np.random.default_rng(8)
trocken, hall = np.zeros((N, 2)), np.zeros((N, 2))
M = json.load(open(sys.argv[1]))

def dazu(x, t, g=1.0, pan=0.0, h=0.3):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]
    if not len(x): return
    if x.ndim == 1: a = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
    trocken[i:i + len(x)] += x * g; hall[i:i + len(x)] += x * g * h
def zeit(d): return np.arange(int(d * SR)) / SR
def rausch(d): return rng.standard_normal(int(d * SR))
def filt(x, art, f, o=2): return sosfilt(butter(o, f, art, fs=SR, output='sos'), x, axis=0)
def huell(n, an, ab):
    e = np.ones(n); a, b = min(int(an * SR), n), min(int(ab * SR), n)
    if a: e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b: e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e
def linie(p, d):  # Stützpunkte [(t, v), …] → Verlauf
    return np.interp(zeit(d), [q[0] for q in p], [q[1] for q in p])
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def wandern(x, fc):  # zeitveränderlicher Tiefpass (einpolig, doppelt)
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s1 = s2 = 0.0
    for i in range(len(x)): s1 += a[i] * (x[i] - s1); s2 += a[i] * (s1 - s2); y[i] = s2
    return y

# ── Instrumente ────────────────────────────────────────────────────────────
def saege(f, d, n=14):
    t = zeit(d); ph = rng.random() * 6.28; vib = 1 + 0.0022 * np.sin(2 * np.pi * (4.7 + rng.random()) * t + ph); p = 2 * np.pi * np.cumsum(f * vib) / SR + ph
    return sum(np.sin(k * p) / k for k in range(1, n + 1) if k * f < 15000)
def streicher(noten, t, d, g=0.05, an=1.2, ab=1.6, hell=1400, h=0.6):
    for m in noten:
        for v in (-0.07, 0.06):
            x = filt(saege(hz(m + v), d), 'low', hell) * huell(int(d * SR), an, ab); dazu(x, t, g, (rng.random() - 0.5) * 1.3, h)
def chor(noten, t, d, g=0.05, an=1.0, ab=2.0):
    for m in noten:
        for v in (-0.09, 0.02, 0.1):
            x = saege(hz(m + v), d, 20); y = sum(a * filt(x, 'bandpass', [f * 0.88, f * 1.12]) for f, a in ((650, 1.0), (1080, 0.55), (2600, 0.18))); dazu(y * huell(len(y), an, ab), t, g * 2.2, (rng.random() - 0.5) * 1.6, 0.9)
def blech(noten, t, d, g=0.06):
    for m in noten:
        x = saege(hz(m), d, 18); e = huell(len(x), 0.09, 0.5); fc = 260 + 1500 * e * np.exp(-zeit(d) * 0.35); x = np.tanh(1.4 * filt(x, 'low', 1900) * e) * (0.55 + 0.45 * e); dazu(filt(x, 'low', float(fc.max())), t, g, (rng.random() - 0.5) * 0.9, 0.5)
def glocke(m, t, g=0.08, d=3.0, pan=0.0, h=0.7):
    z = zeit(d); f = hz(m); x = sum(a * np.sin(2 * np.pi * f * r * z + i) * np.exp(-z * k) for i, (r, a, k) in enumerate(((1, 1, 1.3), (2.0, 0.5, 2.0), (2.76, 0.32, 3.2), (5.4, 0.14, 5.5), (8.9, 0.06, 9)))); dazu(x * huell(len(x), 0.002, 0.1), t, g, pan, h)
def zupf(m, t, g=0.07, pan=0.0):
    z = zeit(1.4); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * z) * np.exp(-z * (3 + 2.6 * k)) / k for k in range(1, 9)); dazu(x * huell(len(x), 0.003, 0.05), t, g, pan, 0.45)
def pauke(t, g=0.5, f=52, d=1.8):
    z = zeit(d); x = np.sin(2 * np.pi * (f * z + 26 * (1 - np.exp(-z * 26)) / 26 * 1.6)) * np.exp(-z * 3.0) + 0.35 * filt(rausch(d), 'low', 420) * np.exp(-z * 24); dazu(np.tanh(x * 1.6), t, g, 0, 0.35)
def muenze(t, g=0.05, tief=1.0, pan=0.0):
    f = tief * rng.uniform(2300, 5200); d = rng.uniform(0.18, 0.7); z = zeit(d); x = sum(a * np.sin(2 * np.pi * f * r * z + rng.random() * 6) * np.exp(-z * k / d) for r, a, k in ((1, 1, 5), (1.51, 0.6, 6), (2.23, 0.45, 8), (2.9, 0.25, 10)) if f * r < 19000); dazu(x * huell(len(x), 0.0008, 0.02), t, g, pan, 0.45)
def knall(t, g=1.0, d=5.0, f0=74):
    z = zeit(d); s = np.sin(2 * np.pi * np.cumsum(24 + f0 * np.exp(-z * 5.5)) / SR) * np.exp(-z * 0.95); r = np.stack([wandern(rausch(d), 90 + 6200 * np.exp(-z * 3.2)) for _ in range(2)], 1) * (np.exp(-z * 1.3) * 3.2)[:, None]; dazu(np.tanh(s * 1.8)[:, None] * 0.75 + np.tanh(r) * 0.75, t, g, 0, 0.35)

# ── Umgebung ───────────────────────────────────────────────────────────────
def wind(a, b, g, fc=520):
    d = b - a; z = zeit(d); l = []
    for k in range(2):
        m = np.interp(z, np.arange(0, d + 1.2, 1.1), rng.random(len(np.arange(0, d + 1.2, 1.1)))); l.append(wandern(rausch(d), 140 + fc * m ** 1.4) * (0.35 + 0.8 * m))
    x = np.stack(l, 1) * 5; dazu(filt(x, 'high', 90) * huell(len(z), 1.2, 1.0)[:, None], a, g, 0, 0.1)
wind(0.2, 41, 0.10); wind(39.5, 45.6, 0.085, 380); wind(82, 89, 0.12, 900)
for t, g in M['schritte']:  # Schritte im trockenen Gras
    d = 0.24; z = zeit(d); x = filt(rausch(d), 'bandpass', [500, 4200]) * (np.exp(-z * 26) + 0.6 * np.exp(-((z - 0.085) / 0.028) ** 2)) * (rng.random(len(z)) ** 2.0) * 2 + 0.9 * np.sin(2 * np.pi * 68 * z) * np.exp(-z * 34); dazu(x, t, 0.17 * g * rng.uniform(0.8, 1.15), rng.uniform(-0.15, 0.15), 0.06)
    if g > 0.45 and rng.random() < 0.6: z = zeit(0.12); dazu(np.sin(2 * np.pi * rng.uniform(1900, 2500) * z) * np.exp(-z * 45), t + 0.1, 0.012, 0.3, 0.4)  # Laterne klirrt

# ── Der Mann: Stoff, Atem hinter der Maske, Sohlen auf Stein, Klapplupe ─────
def stoffe(t, d, g, f=900, pan=0.0):
    n = int(d * SR); e = np.sin(np.linspace(0, np.pi, n)) ** 1.6 * (0.6 + 0.4 * np.interp(np.arange(n), np.linspace(0, n, 14), rng.random(14))); dazu(filt(rausch(d)[:n], 'bandpass', [f * 0.35, f * 2.4]) * e, t, g, pan, 0.25)
for t, g in M['schritte']:
    if g > 0.45: stoffe(t + 0.12, 0.42, 0.030 * g, rng.uniform(600, 1000), rng.uniform(-0.2, 0.2))
for t, d, g in ((30.1, 0.9, 0.035), (31.9, 1.5, 0.045), (35.2, 1.0, 0.025), (45.3, 0.8, 0.025), (48.2, 0.9, 0.022), (60.6, 0.6, 0.040), (61.75, 0.5, 0.075), (62.3, 1.1, 0.060), (66.4, 0.6, 0.07), (69.95, 0.7, 0.12), (70.7, 1.2, 0.08), (77.2, 1.3, 0.10), (79.1, 1.4, 0.07)): stoffe(t, d, g)
def atem(t, d, g, aus):
    n = int(d * SR); z = np.linspace(0, 1, n); e = (z ** 0.7 * (1 - z) ** (1.6 if aus else 0.7)) * 3.0; x = rausch(d)[:n]; x = filt(x, 'bandpass', [260, 900] if aus else [700, 2300]) + 0.35 * filt(x, 'bandpass', [2600, 4200]); dazu(x * e, t, g, 0.05, 0.35)
for a, b, takt, g in ((34.9, 39.6, 3.3, 0.040), (45.3, 49.8, 3.3, 0.045), (60.6, 61.7, 2.2, 0.045), (79.2, 81.7, 1.5, 0.060)):
    for t in np.arange(a, b, takt): atem(t, takt * 0.36, g, False); atem(t + takt * 0.46, takt * 0.48, g * 1.2, True)
for t, g in M['stein']: z = zeit(0.3); dazu(1.3 * np.sin(2 * np.pi * 84 * z) * np.exp(-z * 30) + filt(rausch(0.3), 'bandpass', [240, 2600]) * np.exp(-z * 38), t, 0.34 * g, 0.1, 0.6)
for t, f in ((45.76, 3100), (46.05, 4200), (46.12, 2700)): z = zeit(0.10); dazu(np.sin(2 * np.pi * f * z) * np.exp(-z * 70) + 0.5 * filt(rausch(0.10), 'high', 2500) * np.exp(-z * 120), t, 0.035, 0.1, 0.5)

# ── Teil 1: die Welt ───────────────────────────────────────────────────────
streicher([26, 38, 45], 0.0, 11, 0.055, 3.5, 1.5, 700); streicher([57, 62, 65], 2.2, 8.4, 0.030, 3, 1.4, 1500); streicher([34, 46, 53, 58, 62, 65], 9.8, 6.4, 0.036, 1.0, 1.2, 1500)
streicher([31, 43, 50, 58, 62, 67], 15.4, 3.7, 0.036, 0.7, 0.9, 1500); streicher([29, 41, 48, 57, 60, 65, 69], 18.4, 3.8, 0.040, 0.8, 1.0, 1900); streicher([36, 43, 55, 60, 64, 67, 72], 21.7, 3.9, 0.042, 0.8, 1.2, 2200)
chor([57, 62, 65, 69], 2.8, 7.6, 0.020, 2.5, 1.6); chor([60, 65, 69], 18.5, 7, 0.030, 1.2, 1.6)
THEMA = [(0, 74), (0.75, 81), (1.5, 77), (2.25, 76), (3.0, 74), (3.75, 69), (4.5, 72), (5.25, 74)]
for a, g in ((4.6, 0.035), (18.7, 0.05)):
    for dt, m in THEMA: glocke(m, a + dt * 0.72, g, 2.6, rng.uniform(-0.4, 0.4))
for i, t in enumerate(np.arange(10, 24.9, 0.4616)): zupf([50, 57, 62, 65, 69, 65, 62, 57][i % 8] + (0 if t < 18.4 else 3 if t < 21.7 else -2), t, 0.045, 0.4 * np.sin(i))
for t in (10.0, 15.5, 18.5, 21.75): pauke(t, 0.22, 46)
# Fund: es wird still, die Münze klingt
streicher([38, 57, 64], 25, 5.4, 0.022, 1.2, 1.2, 1100)
for t0, d, g in ((25, 15.4, 0.030),):
    z = zeit(d); x = sum(np.sin(2 * np.pi * hz(m) * z * (1 + 0.0004 * np.sin(z * 3 + m))) * (0.5 + 0.5 * np.sin(z * s + m)) for m, s in ((86, 1.9), (93, 2.6), (89, 1.3), (98, 3.3))); dazu(x * huell(len(z), 1.5, 1.2) * linie([(0, 0.5), (8, 1), (11, 1.5), (15, 0.8)], d), t0, g * 0.5, 0, 0.9)
for i, (dt, m) in enumerate([(0.3, 86), (1.0, 93), (1.7, 89), (2.4, 88), (6.6, 86), (7.1, 93), (7.6, 89), (8.1, 88), (8.6, 86), (9.1, 81), (9.6, 84), (10.1, 86)]): glocke(m, 25 + dt, 0.045, 3.2, 0.5 * (-1) ** i, 1.0)
streicher([34, 46, 58, 62, 65], 30, 4.9, 0.032, 1.2, 1.0, 1500); streicher([29, 41, 53, 57, 60, 65, 69], 34.4, 3.0, 0.042, 1.0, 0.8, 2000); streicher([33, 45, 57, 62, 64, 69, 74], 37.2, 3.2, 0.046, 0.8, 1.0, 2500); chor([65, 69, 74], 34.6, 5.6, 0.040, 1.5, 1.2); muenze(31.75, 0.09, 0.7); muenze(31.79, 0.05, 1.0)

# ── Teil 2: Turm und Labor ─────────────────────────────────────────────────
streicher([26, 38, 50, 53, 57], 40, 5.6, 0.046, 0.8, 1.2, 1000); pauke(40, 0.34, 42); chor([50, 57, 62], 40.2, 5.2, 0.030, 1.2, 1.4)
for t, g in ((41.5, 0.1), (41.75, 0.14)): z = zeit(0.09); dazu(filt(rausch(0.09), 'high', 1500) * np.exp(-z * 60), t, g, 0.2, 0.6)
z = zeit(31); brumm = sum(np.sin(2 * np.pi * 55 * k * z + k) / k ** 1.2 for k in (1, 2, 3, 4, 6)) * linie([(0, 0), (1, 0.5), (15, 0.6), (17.5, 1.6), (23, 2.4), (30, 3.2), (30.2, 0)], 31); dazu(filt(brumm, 'low', 600), 45, 0.030, 0, 0.2)
for t in np.arange(45.3, 62, 0.33):  # Blubbern
    if rng.random() < 0.55: z = zeit(0.09); f = rng.uniform(280, 620); dazu(np.sin(2 * np.pi * (f * z + 2200 * z * z)) * huell(len(z), 0.01, 0.05), t + rng.random() * 0.2, 0.020, rng.uniform(-0.9, 0.9), 0.5)
LAB = [(45, [50, 57, 62, 65, 69, 74]), (47.5, [43, 55, 58, 62, 67, 70]), (50, [46, 53, 58, 62, 65, 70]), (53, [48, 55, 60, 64, 67, 72]), (56, [43, 55, 58, 62, 67, 74]), (58.3, [45, 57, 61, 64, 69, 73])]
for i, (a, n) in enumerate(LAB):
    b = LAB[i + 1][0] if i < 5 else 60.6; streicher([n[0] - 12] + n[:4], a, b - a + 0.7, 0.026, 0.6, 0.9, 1300)
    for k, t in enumerate(np.arange(a, b - 0.02, 0.25)): zupf(n[[0, 2, 4, 3, 5, 3, 4, 2][k % 8]] + (12 if k % 8 == 4 else 0), t, 0.050, 0.5 * np.sin(k * 0.9))
for i, (dt, m) in enumerate([(0.5, 86), (1.0, 93), (1.5, 89), (2, 88), (2.5, 86), (3, 81)]): glocke(m, 50 + dt, 0.034, 2.4, 0.5 * (-1) ** i)
z = zeit(2.9); dazu(np.sin(2 * np.pi * np.cumsum(700 + 1500 * z / 2.9 + 40 * np.sin(z * 60)) / SR) * (0.6 + 0.4 * np.sign(np.sin(z * 75))) * huell(len(z), 0.3, 0.4), 56.7, 0.022, 0, 0.6)
for t in (57.2, 57.9, 58.6, 59.3): z = zeit(0.05); dazu(np.sin(2 * np.pi * 2400 * z) * huell(len(z), 0.004, 0.02), t, 0.03, 0.5, 0.5)
# Hebel, Aufladen
streicher([33, 45, 52, 58, 61], 60.4, 3.5, 0.040, 0.5, 0.5, 1300)
for t, g in ((61.72, 0.25), (62.18, 0.6)): z = zeit(0.35); dazu(filt(rausch(0.35), 'bandpass', [180, 2600]) * np.exp(-z * 28) + 1.2 * np.sin(2 * np.pi * 92 * z) * np.exp(-z * 20) + 0.4 * np.sin(2 * np.pi * 1130 * z) * np.exp(-z * 18), t, g, 0.25, 0.5)
d = 13.0; z = zeit(d); f = 60 * 2 ** (z / d * 4.6); x = np.sin(2 * np.pi * np.cumsum(f) / SR + 1.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)); dazu(x * linie([(0, 0), (1.5, 0.3), (6, 0.55), (12.4, 1), (12.95, 0)], d), 62.15, 0.075, 0, 0.35)
for t in np.concatenate([np.arange(63.3, 68, 0.17), np.arange(68, 75.1, 0.075)]):  # Knistern der Lichtbögen
    if rng.random() < 0.7: q = rng.uniform(0.04, 0.22); z = zeit(q); x = filt(rausch(q), 'high', 1400) * (rng.random(len(z)) < 0.12) * np.exp(-z * 9) * 3; dazu(np.tanh(x), t, rng.uniform(0.04, 0.17), rng.uniform(-0.9, 0.9), 0.3)
for k, t in enumerate(np.arange(63.5, 75.0, 0.25)):  # treibender Puls
    g = np.interp(t, [63.5, 68, 75], [0.05, 0.10, 0.17]); zupf(38 + (12 if k % 4 == 2 else 0) + (1 if t > 68 and k % 8 > 5 else 0), t, g); zupf(26, t, g * 1.2)
    if k % 4 == 0: pauke(t, np.interp(t, [63.5, 68, 75], [0.18, 0.34, 0.55]), 48, 1.0)
    elif t > 68 and k % 2 == 0: pauke(t, 0.24, 62, 0.6)
streicher([38, 50, 57, 62, 65], 63.4, 4.9, 0.040, 0.6, 0.4, 1700); blech([38, 45, 50], 65.6, 2.5, 0.05); streicher([38, 50, 51, 57, 63, 69, 75], 68, 4.2, 0.042, 0.1, 0.4, 2600); streicher([39, 51, 57, 63, 68, 74, 80], 72, 3.2, 0.050, 0.4, 0.05, 3400); blech([26, 38, 39], 68, 1.8, 0.10); blech([26, 38, 44], 70, 1.8, 0.10); blech([27, 39, 45], 72, 2.6, 0.10)
d = 8.0; z = zeit(d); s = np.where((z * 1.19) % 1 < 0.5, 620, 465); x = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(s) / SR)); dazu(filt(x, 'bandpass', [350, 2300]) * linie([(0, 0), (0.4, 1), (5, 0.9), (7.4, 0.45), (7.65, 0)], d), 67.5, 0.050, -0.3, 0.6)
for t, g in ((66.6, 0.08), (69.3, 0.09), (72.25, 0.16), (72.9, 0.13), (73.35, 0.18), (73.8, 0.17), (74.1, 0.2), (74.35, 0.2), (74.55, 0.22), (74.7, 0.22), (74.85, 0.25)):  # Risse
    z = zeit(0.3); dazu(filt(rausch(0.3), 'high', 2600) * np.exp(-z * 48) * 1.2 + np.sin(2 * np.pi * rng.uniform(2500, 4200) * z) * np.exp(-z * 26) * 0.5, t, g, rng.uniform(-0.4, 0.4), 0.7)
d = 2.9; z = zeit(d); x = np.stack([filt(rausch(d), 'high', 700) for _ in range(2)], 1) * ((z / d) ** 3.2)[:, None]; dazu(x, 72.3, 0.30, 0, 0.1)

# ── Teil 3: Zerspringen ────────────────────────────────────────────────────
trocken[int(75.18 * SR):int(75.93 * SR)] *= 0.02; hall[int(75.0 * SR):int(75.93 * SR)] *= 0.05  # der Atem davor
z = zeit(0.75); dazu(np.sin(2 * np.pi * hz(98) * z) * huell(len(z), 0.2, 0.05), 75.2, 0.018, 0, 0.0)
knall(75.95, 1.0, 5.5); z = zeit(4.5); dazu(np.sin(2 * np.pi * 5100 * z) * np.exp(-z * 0.9) * huell(len(z), 0.05, 0.5), 76.1, 0.012)
chor([50, 57, 62, 65, 69, 74], 76.5, 6.0, 0.050, 1.4, 0.7); streicher([34, 46, 58, 62, 65, 69], 76.8, 5.6, 0.040, 1.6, 0.5, 1700)
for i, (dt, m) in enumerate([(0.9, 86), (1.65, 93), (2.4, 89), (3.15, 88), (3.9, 86)]): glocke(m, 76.2 + dt, 0.06, 3.6, 0.5 * (-1) ** i, 1.0)
def regen(a, b, dichte, g, tief=1.0):
    n = int((b - a) * dichte)
    for t in np.sort(rng.random(n)) * (b - a) + a: muenze(t, g * rng.uniform(0.3, 1.0), tief, rng.uniform(-0.95, 0.95))
regen(76.05, 78, 26, 0.030, 0.8); regen(78, 82, 60, 0.026, 0.9)
d = 1.5; z = zeit(d); dazu(np.stack([filt(rausch(d), 'bandpass', [300, 6000]) for _ in range(2)], 1) * ((z / d) ** 3)[:, None], 80.5, 0.30, 0, 0.1)
knall(82.0, 1.0, 6.0, 96); regen(82.0, 88, 95, 0.024); regen(88, 95, 70, 0.018); regen(95, 104, 26, 0.013, 1.1)
z = zeit(6.4); dazu(np.stack([filt(rausch(6.4), 'bandpass', [90, 900]) for _ in range(2)], 1) * linie([(0, 1), (3, 0.6), (6.4, 0)], 6.4)[:, None], 82, 0.16, 0, 0.2)
EPOS = [(82, 3, [34, 41, 46, 53, 58, 62, 65, 70]), (85, 3, [36, 43, 48, 55, 60, 64, 67, 72]), (88, 2.4, [38, 45, 50, 57, 62, 66, 69, 74]), (90.4, 2.3, [37, 45, 49, 57, 61, 64, 69, 73]), (92.7, 2.3, [35, 42, 47, 54, 59, 62, 66, 74]), (95, 2.6, [31, 43, 50, 55, 59, 62, 67, 71]), (97.6, 2.6, [33, 45, 52, 57, 61, 64, 69, 73])]
for a, d, n in EPOS:
    laut = 1.0 if a < 95 else 0.7; streicher(n[1:], a, d + 0.7, 0.046 * laut, 0.25, 0.8, 3000); chor(n[4:], a, d + 0.8, 0.050 * laut, 0.3, 0.9)
    if a < 95: blech(n[:5], a, d, 0.060)
    dazu(filt(saege(hz(n[0]), d + 0.3), 'low', 220) * huell(int((d + 0.3) * SR), 0.05, 0.3), a, 0.13 * laut, 0, 0.1)
for a, m, d in ((82, 74, 1.5), (83.5, 77, 1.5), (85, 76, 1.5), (86.5, 79, 1.5), (88, 81, 2.4), (90.4, 76, 1.15), (91.55, 81, 1.15), (92.7, 78, 1.2), (93.9, 74, 1.1), (95, 74, 2.6), (97.6, 73, 2.6)):  # Melodie
    blech([m - 12], a, d + 0.2, 0.060 if a < 95 else 0.03); streicher([m, m - 12], a, d + 0.4, 0.042, 0.12, 0.4, 3600)
for t in np.concatenate([np.arange(82, 94.9, 1.5)]): pauke(t, 0.62, 46); pauke(t + 0.75, 0.34, 58, 0.9); pauke(t + 1.125, 0.3, 64, 0.7)
# Titel
pauke(100.2, 0.75, 40, 3.0); streicher([26, 38, 45, 50, 57, 62, 66, 69, 74], 100.2, 5.8, 0.046, 0.25, 3.4, 2600); chor([62, 66, 69, 74], 100.2, 5.8, 0.050, 0.4, 3.4); blech([38, 45, 50, 57], 100.2, 3.2, 0.045)
for i, (dt, m) in enumerate([(0, 86), (0.42, 93), (0.84, 90), (1.26, 88), (1.68, 86), (2.4, 98)]): glocke(m, 100.25 + dt, 0.07, 3.6, 0.45 * (-1) ** i, 1.0)
for k in range(3): muenze(102.65 + k * 0.045, 0.07 - 0.015 * k, 0.8)

# ── Mischung ───────────────────────────────────────────────────────────────
L = 3.4; z = zeit(L); imp = np.stack([filt(rng.standard_normal(len(z)), 'low', 6500) * np.exp(-z * 2.0) * np.minimum(z / 0.018, 1) for _ in range(2)], 1); imp /= np.sqrt((imp ** 2).sum(0))
nass = np.stack([fftconvolve(filt(hall[:, k], 'high', 160), imp[:, k])[:N] for k in range(2)], 1)
aus = filt(trocken + 0.75 * nass, 'high', 24)
verl = linie([(0, 1.45), (24, 1.35), (40, 1.35), (45, 1.25), (62, 1.15), (68, 0.85), (75.9, 0.85), (76, 1.0), (106, 1.0)], D)[:, None]; aus *= verl
aus = np.tanh(aus * 0.72); aus /= np.abs(aus).max() / 0.93; aus *= huell(N, 0.05, 1.2)[:, None]
wavfile.write(sys.argv[2], SR, (aus * 32767).astype(np.int16)); print('fertig', np.sqrt((aus ** 2).mean()))
for a in range(0, 106, 8): print(a, round(20 * np.log10(np.sqrt((aus[a * SR:(a + 8) * SR] ** 2).mean()) + 1e-9), 1), end=' | ')
