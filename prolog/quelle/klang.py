"""Klangwerkstatt für ton.py: Orchester, Chor, Trommeln und Geräusche, alles aus Formeln errechnet."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
rng = np.random.default_rng(8)
P = {'t0': 0.0, 'bus': None}  # Puffer des laufenden Abschnitts: bus = [trocken, hall]

def anfang(von, bis, seed):  # neuer Abschnitt mit eigenem Zufall; klingt bis zu 9 s nach
    global rng; rng = np.random.default_rng(seed); n = int((bis - von + 9) * SR); P['t0'] = von; P['bus'] = [np.zeros((n, 2)), np.zeros((n, 2))]
def dazu(x, t, g=1.0, pan=0.0, h=0.3):
    a, b = P['bus']; i = int(round((t - P['t0']) * SR))
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, len(a) - i)]
    if not len(x): return
    if x.ndim == 1: w = (np.clip(pan, -1, 1) + 1) * np.pi / 4; x = np.stack([x * np.cos(w), x * np.sin(w)], 1) * 1.2
    a[i:i + len(x)] += x * g; b[i:i + len(x)] += x * g * h
def zeit(d): return np.arange(int(d * SR)) / SR
def rausch(d, k=0): return rng.standard_normal((int(d * SR), k) if k else int(d * SR))
def filt(x, art, f, o=2): return sosfilt(butter(o, f, art, fs=SR, output='sos'), x, axis=0)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def huell(n, an, ab):
    e = np.ones(n); a, b = min(int(an * SR), n), min(int(ab * SR), n)
    if a: e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b: e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e
def linie(p, d): return np.interp(zeit(d), [q[0] for q in p], [q[1] for q in p])  # Stützpunkte [(t, v), …] → Verlauf
def welle(d, schritt): q = np.arange(0, d + 2 * schritt, schritt); return np.interp(zeit(d), q, rng.random(len(q)))  # langsamer Zufall 0…1
STUFEN = np.geomspace(80, 15000, 9)
def offen(x, fc):  # zeitveränderlicher Tiefpass: blendet zwischen fest gefilterten Fassungen über
    y = [filt(x, 'low', f) for f in STUFEN]; q = np.clip(np.interp(np.log(np.maximum(fc, 20)), np.log(STUFEN), np.arange(9)), 0, 7.999); i = q.astype(int); a = q - i; aus = np.zeros_like(x)
    for k in range(9): w = np.where(i == k, 1 - a, 0) + np.where(i + 1 == k, a, 0); aus += y[k] * (w if x.ndim == 1 else w[:, None])
    return aus
def schwenk(x, a, b): w = (np.linspace(a, b, len(x)) + 1) * np.pi / 4; return np.stack([x * np.cos(w), x * np.sin(w)], 1) * 1.2  # wandert von links nach rechts

# ── Stimmen ────────────────────────────────────────────────────────────────
TL = 2048
def tabelle(f, amp, hoch=11000, kmax=96):  # eine Periode aus Obertönen; amp(k, Frequenz) = Stärke
    k = np.arange(1, max(2, min(int(hoch / f), kmax) + 1)); a = amp(k, k * f); s = np.zeros(TL // 2 + 1, complex); s[k] = a * np.exp(1j * rng.random(len(k)) * 6.2832); w = np.fft.irfft(s, TL) * TL / np.sqrt((a ** 2).sum() * 2); return np.append(w, w[0])
def stimme(f, d, tab, vib=(5.6, 0.004, 0.5), drift=0.0010, zieh=0.0, blend=None, versatz=0):  # tab: eine Tabelle oder zwei (leise, laut) mit blend 0…1
    z = zeit(d); q = np.arange(0, d + 0.8, 0.4); v = 1 + vib[1] * np.clip((z - 0.12) / max(vib[2], 1e-3), 0, 1) * np.sin(6.2832 * vib[0] * z + rng.random() * 6.28) + drift * np.interp(z, q, rng.standard_normal(len(q)))
    if zieh: v -= zieh * np.exp(-z * 16)
    p = (np.cumsum(f * v) / SR + rng.random()) % 1.0 * TL; i = p.astype(np.int32); a = p - i
    if blend is None: return tab[i] * (1 - a) + tab[i + 1] * a
    l, m = tab; return (l[i] * (1 - a) + l[i + 1] * a) * (1 - blend) + (m[i] * (1 - a) + m[i + 1] * a) * blend
def gruppe(f, d, n, tab, e, sitz, breite, cent, **o):  # n Spieler mit eigener Stimmung, eigenem Vibrato und Platz
    x = np.zeros((int(d * SR), 2)); vf, vt, vw = o.pop('vib', (5.6, 0.004, 0.5)); jit = o.pop('jitter', 0.02)
    for _ in range(n):
        y = stimme(f * 2 ** (rng.normal(0, cent) / 1200), d, tab, (vf * rng.uniform(0.9, 1.1), vt * rng.uniform(0.7, 1.3), vw), **o) * e; s = int(rng.random() * jit * SR); w = (np.clip(sitz + rng.uniform(-breite, breite), -1, 1) + 1) * np.pi / 4
        if s: y = np.concatenate([np.zeros(s), y[:-s]])
        x[:, 0] += y * np.cos(w); x[:, 1] += y * np.sin(w)
    return x * 1.2 / np.sqrt(n)
def koerper(q): return 0.55 + 0.9 * np.exp(-((q - 285) / 75) ** 2) + 0.8 * np.exp(-((q - 470) / 120) ** 2) + 0.55 * np.exp(-((q - 1150) / 320) ** 2) + 0.45 * np.exp(-((q - 2800) / 900) ** 2)
def streicher(noten, t, d, g=0.03, an=0.35, ab=0.9, hell=1.0, n=5, art='', h=0.55, verl=None, sitz=None):
    """art: '' gehalten, 'trem' Tremolo, 'spic' kurz gestrichen. verl = Lautstärkeverlauf als Stützpunkte"""
    for m in noten:
        f = hz(m); tb = tabelle(f, lambda k, q: koerper(q) / k ** (1.35 - 0.3 * hell) * np.exp(-(q / (1700 + 2700 * hell)) ** 1.4)); L = d + (0 if art == 'spic' else ab * 0.6); z = zeit(L); e = huell(len(z), an, ab)
        if art == 'spic': e = np.minimum(z / 0.012, 1) * np.exp(-np.maximum(z - 0.05, 0) * 14) * huell(len(z), 0.001, 0.04)
        if verl: e = e * linie(verl, L)
        s = np.interp(m, [36, 48, 60, 72, 84], [0.5, 0.36, 0.05, -0.32, -0.48]) if sitz is None else sitz; x = gruppe(f, L, n, tb, e, s, 0.22, 6 if n > 1 else 1, vib=(5.7, 0.0040 if art != 'spic' else 0, 0.5), jitter=0.018 if art == 'spic' else 0.05)
        if art == 'trem':
            for c in (0, 1): p = np.cumsum(13.2 + 2.2 * (welle(L, 0.2)[:len(z)] - 0.5)) / SR; x[:, c] *= 0.45 + 0.75 * np.abs(np.sin(np.pi * p + c))
        b = filt(rausch(L), 'bandpass', [1800, 6200]) * e * (0.05 if art == 'spic' else 0.022); x[:, 0] += b * 0.8; x[:, 1] += b * 0.7; dazu(x, t, g, 0, h)
def solo(noten, t0, takt, g=0.06, was='cello', h=0.6, luft=0.10):  # ausdrucksvolle Einzelstimme: [(Note, Schläge), …]
    t = t0
    for m, l in noten:
        d = l * takt + luft
        if m:
            f = hz(m); z = zeit(d); e = huell(len(z), 0.09, 0.16) * (0.72 + 0.28 * np.sin(np.pi * np.clip(z / d, 0, 1)))
            if was == 'cello': tb = tabelle(f, lambda k, q: koerper(q) / k ** 1.05 * np.exp(-(q / 3600) ** 1.3)); x = stimme(f, d, tb, (5.4, 0.0062, 0.45), 0.0008, 0.012) + 0.02 * filt(rausch(d), 'bandpass', [1500, 5000]); dazu(x * e, t, g, 0.22, h)
            elif was == 'floete': tb = tabelle(f, lambda k, q: np.array([1, 0.32, 0.12, 0.05, 0.02, 0.01])[np.minimum(k - 1, 5)] * (k < 7)); x = stimme(f, d, tb, (5.0, 0.0045, 0.4), 0.0008) + 0.13 * filt(rausch(d), 'bandpass', [f * 0.9, min(f * 3.5, 9000)]); dazu(x * e, t, g, -0.2, h)
            else: tb = tabelle(f, lambda k, q: np.where(k % 2 == 1, 1.0, 0.18) / k ** 1.15 * np.exp(-(q / 2400) ** 1.4)); dazu(stimme(f, d, tb, (4.6, 0.0022, 0.6), 0.0008) * e, t, g, 0.05, h)  # Klarinette
        t += l * takt
def blech(noten, t, d, g=0.05, laut=0.6, n=4, an=0.07, ab=0.35, h=0.6, sitz=-0.15, was='horn', verl=None):
    """Hörner (warm) oder Posaunen und Trompeten (was='hell'); je lauter, desto obertonreicher"""
    ka = (420, 1500) if was == 'horn' else (650, 2900)
    for m in noten:
        f = hz(m); tb = [tabelle(f, lambda k, q, c=c: (1 + 0.6 * np.exp(-((q - 460) / 190) ** 2)) / (1 + (q / max(c, f * 1.3)) ** 2.7)) for c in ka]; L = d + ab * 0.6; z = zeit(L); e = huell(len(z), an, ab) * (1 + 0.22 * np.exp(-z * 7)) * (0.86 + 0.14 * np.exp(-z * 0.8))
        if verl: e = e * linie(verl, L)
        x = gruppe(f, L, n, tb, e, sitz, 0.2, 5, vib=(4.8, 0.0014, 0.8), zieh=0.010, blend=np.clip(laut * e, 0, 1)); dazu(x, t, g, 0, h)
FORM = {'a': ((720, 95, 1), (1160, 110, 0.62), (2700, 190, 0.26), (3500, 260, 0.17)), 'o': ((470, 80, 1), (830, 95, 0.5), (2500, 200, 0.09)), 'u': ((320, 65, 1), (760, 90, 0.30), (2300, 210, 0.04))}
def chor(noten, t, d, g=0.03, an=0.45, ab=1.2, von='o', bis='a', n=7, h=0.95, verl=None):  # Vokal wandert von `von` nach `bis`
    for m in noten:
        f = hz(m); w = 1.13 if m >= 59 else 1.0; amp = lambda v: (lambda k, q: (sum(a * np.exp(-0.5 * ((q - F * w) / (B * 1.25)) ** 2) for F, B, a in FORM[v]) + 0.012) / k ** 0.75); tb = [tabelle(f, amp(von), 8000), tabelle(f, amp(bis), 8000)]
        L = d + ab * 0.6; z = zeit(L); e = huell(len(z), an, ab)
        if verl: e = e * linie(verl, L)
        x = gruppe(f, L, n, tb, e, np.interp(m, [40, 55, 67, 80], [0.35, -0.3, 0.25, -0.3]), 0.45, 9, vib=(5.5, 0.0085, 0.7), drift=0.0022, jitter=0.09, blend=np.clip(z / max(d * 0.7, 0.1), 0, 1)); b = filt(rausch(L), 'bandpass', [900, 4200]) * e * 0.018; dazu(x + b[:, None], t, g, 0, h)
def harfe(m, t, g=0.05, pan=0.0, d=2.2, h=0.6):
    z = zeit(d); f = hz(m); k = np.arange(1, 13); x = sum(np.sin(np.pi * q * 0.23) / q ** 1.15 * np.sin(6.2832 * f * q * z) * np.exp(-z * (1.1 + 0.55 * q + f / 700)) for q in k if q * f < 12000); dazu(x * huell(len(x), 0.002, 0.2), t, g, pan, h)
def zupf(m, t, g=0.07, pan=0.0, h=0.45):  # Pizzicato
    z = zeit(0.8); f = hz(m); x = sum(np.sin(6.2832 * f * q * z + q) * np.exp(-z * (5.5 + 3.4 * q)) / q ** 1.2 for q in range(1, 10) if q * f < 12000) + 0.3 * filt(rausch(0.8), 'low', 1400) * np.exp(-z * 90); dazu(x * huell(len(x), 0.002, 0.1), t, g, pan, h)
def lauf(noten, t, d, g=0.035, was=None):  # schneller Lauf über die Harfe
    for i, m in enumerate(noten): (was or harfe)(m, t + d * i / len(noten), g * (0.7 + 0.3 * i / len(noten)), -0.5 + i / len(noten))
def glocke(m, t, g=0.08, d=3.0, pan=0.0, h=0.7):
    z = zeit(d); f = hz(m); x = sum(a * np.sin(6.2832 * f * r * z + i) * np.exp(-z * k) for i, (r, a, k) in enumerate(((1, 1, 1.3), (2.0, 0.42, 2.0), (2.76, 0.26, 3.2), (5.4, 0.10, 5.5), (8.9, 0.04, 9))) if f * r < 18000); dazu(x * huell(len(x), 0.002, 0.1), t, g, pan, h)
def klavier(m, t, g=0.08, d=4.0, pan=0.0, h=0.7):
    z = zeit(d); f = hz(m); x = 0
    for q in range(1, 15):
        fq = f * q * np.sqrt(1 + 0.0005 * q * q)
        if fq < 9000: x = x + np.exp(-q * 0.42) * (np.sin(6.2832 * fq * z) + 0.6 * np.sin(6.2832 * fq * 1.0007 * z + 1)) * (0.65 * np.exp(-z * (1.6 + 0.5 * q)) + 0.35 * np.exp(-z * (0.35 + 0.16 * q)))
    dazu((x + 0.10 * filt(rausch(d), 'low', 500) * np.exp(-z * 45)) * huell(len(x), 0.004, 0.5), t, g, pan, h)

# ── Schlagwerk ─────────────────────────────────────────────────────────────
def pauke(t, g=0.4, m=38, d=2.4, h=0.45):
    z = zeit(d); f = hz(m) * (1 + 0.03 * np.exp(-z * 22)); p = 6.2832 * np.cumsum(f) / SR; x = sum(a * np.sin(p * r) * np.exp(-z * k) for r, a, k in ((1, 0.8, 2.2), (1.5, 0.75, 2.6), (1.99, 0.5, 3.4), (2.44, 0.3, 4.6), (2.9, 0.16, 6))) + 0.8 * filt(rausch(d), 'low', 900) * np.exp(-z * 42) + 0.3 * filt(rausch(d), 'bandpass', [900, 3600]) * np.exp(-z * 95); dazu(np.tanh(x), t, g * 0.68, 0.18, h)
def wirbel(a, b, g0, g1, m=38, was=None):  # Paukenwirbel mit Anschwellen
    for t in np.arange(a, b, 0.071): (was or pauke)(t + rng.uniform(0, 0.008), np.interp(t, [a, b], [g0, g1]) * rng.uniform(0.85, 1.1), m, 0.9)
def trommel(t, g=0.5, f=58, d=1.7, h=0.42, n=3):  # große Trommeln, mehrere Spieler nicht ganz gleichzeitig
    for i in range(n):
        z = zeit(d); q = f * (1 + 0.05 * (i - 1)) * (1 + 0.55 * np.exp(-z * 30)); x = 0.85 * np.sin(6.2832 * np.cumsum(q) / SR) * np.exp(-z * 6.0) + 0.55 * np.sin(6.2832 * np.cumsum(q * 1.62) / SR) * np.exp(-z * 8.5) + 0.32 * np.sin(6.2832 * np.cumsum(q * 2.3) / SR) * np.exp(-z * 11) + 0.9 * filt(rausch(d), 'low', 1100) * np.exp(-z * 34) + 1.0 * filt(rausch(d), 'bandpass', [1300, 5600]) * np.exp(-z * 80); dazu(np.tanh(1.5 * x), t + rng.uniform(0, 0.013), 0.50 * g / n ** 0.6, (i - 1) * 0.55, h)
def rand(t, g=0.12, f=330): z = zeit(0.22); dazu((np.sin(6.2832 * f * z) * np.exp(-z * 40) + filt(rausch(0.22), 'bandpass', [900, 5200]) * np.exp(-z * 65)), t, g, rng.uniform(-0.6, 0.6), 0.4)  # Schlag auf den Rand
METALL = None
def becken(t, g=0.2, d=4.5, h=0.45):
    z = zeit(d); x = filt(rausch(d, 2), 'high', 3200) * (np.exp(-z * 1.5) * 0.75 + np.exp(-z * 14) * 0.8)[:, None]; f = rng.uniform(1900, 9500, 34); y = sum(np.sin(6.2832 * q * z + q) * np.exp(-z * rng.uniform(0.8, 3.0)) for q in f) / 9; dazu((x + y[:, None]) * huell(len(z), 0.002, 0.8)[:, None], t, g * 0.5, 0, h)
def schwall(a, b, g=0.2, hoch=1.0, h=0.4):  # Beckenwirbel, der in den nächsten Schlag hineinschwillt
    d = b - a; z = zeit(d); e = (z / d) ** 2.6; x = filt(rausch(d, 2), 'high', 2200 * hoch) * e[:, None]; f = rng.uniform(1700, 8000, 26); y = sum(np.sin(6.2832 * q * z + q) for q in f) / 9 * e; dazu((x + y[:, None]) * huell(len(z), 0.05, 0.03)[:, None], a, g * 0.5, 0, h)
def gong(t, g=0.3, d=8.5):
    z = zeit(d); x = 0
    for i, f in enumerate((58, 87, 123, 171, 209, 266, 322, 397, 481, 566, 655, 782, 931, 1130)): x = x + np.sin(6.2832 * f * (1 + 0.002 * np.sin(z * 3 + i)) * z + i * 2) * np.exp(-z * (0.35 + i * 0.07)) * (1 - np.exp(-z * (30 / (1 + i * 0.9)))) / (1 + i * 0.22)
    dazu(x * huell(len(x), 0.004, 2), t, g * 0.35, 0, 0.6)

# ── Geräusche: draußen ─────────────────────────────────────────────────────
def wind(a, b, g, fc=520, boe=1.1, pfeif=0.0):
    d = b - a; l = []
    for k in range(2):
        m = welle(d, boe); x = offen(rausch(d), 130 + fc * m ** 1.4) * (0.35 + 0.8 * m) * 3.2
        if pfeif: q = 420 + 380 * welle(d, 0.9); x = x + pfeif * np.sin(6.2832 * np.cumsum(q + 26 * filt(rausch(d), 'low', 12)) / SR) * welle(d, 0.7) ** 3 * 0.9
        l.append(x)
    dazu(filt(np.stack(l, 1), 'high', 70) * huell(int(d * SR), 1.0, 1.0)[:, None], a, g, 0, 0.12)
def rauschen(a, b, g, band=(250, 3200), an=0.8, ab=0.8): d = b - a; dazu(filt(rausch(d, 2), 'bandpass', list(band)) * (huell(int(d * SR), an, ab) * (0.85 + 0.3 * welle(d, 0.5)))[:, None], a, g, 0, 0.15)  # Wasserfall, Brandung, Strahl
def ruf(t, g=0.10, f0=190, d=2.6, pan=0.0, pan2=None, art=0):  # Himmelsrochen: langer, singender Laut mit viel Raum
    z = zeit(d); k = [(0, 1.0), (0.22, 1.52), (0.5, 1.30), (0.75, 1.62), (1, 0.82)] if art == 0 else [(0, 1.5), (0.35, 1.0), (0.6, 1.12), (1, 0.62)]; f = f0 * np.interp(z / d, [q[0] for q in k], [q[1] for q in k]) * (1 + 0.012 * np.sin(z * 34) * np.clip(z - 0.3, 0, 1)); f = np.convolve(f, np.ones(2205) / 2205, 'same') if len(f) > 5000 else f; f[:2205] = f[2205]; f[-2205:] = f[-2205]
    p = 6.2832 * np.cumsum(f) / SR; x = sum(a * np.sin(q * p + q) for q, a in ((1, 1), (2, 0.55), (3, 0.38), (4, 0.16), (5, 0.10), (0.5, 0.4))) * (0.8 + 0.2 * np.sin(z * 23)); x = filt(x, 'low', 1500) + 0.05 * filt(rausch(d), 'bandpass', [500, 2200]); dazu(schwenk(x * huell(len(x), 0.28, d * 0.45), pan, pan if pan2 is None else pan2), t, g, 0, 1.5)
def schwinge(t, d, g, a=-0.6, b=0.6, fc=900):  # Luftzug eines vorbeiziehenden Flügels
    n = int(d * SR); e = np.sin(np.linspace(0, np.pi, n)) ** 2.2; dazu(schwenk(offen(rausch(d)[:n], 90 + fc * e) * e * 2.4, a, b), t, g, 0, 0.35)
def gras(t, g):  # Schritt im trockenen Gras
    d = 0.26; z = zeit(d); x = filt(rausch(d), 'bandpass', [500, 4200]) * (np.exp(-z * 26) + 0.6 * np.exp(-((z - 0.085) / 0.028) ** 2)) * (rng.random(len(z)) ** 2.0) * 2 + 1.0 * np.sin(6.2832 * 66 * z) * np.exp(-z * 34); dazu(x, t, g * rng.uniform(0.85, 1.12), rng.uniform(-0.15, 0.15), 0.06)
def holz(t, g, f=132): z = zeit(0.4); x = 1.2 * np.sin(6.2832 * f * z) * np.exp(-z * 26) + 0.7 * np.sin(6.2832 * f * 2.7 * z) * np.exp(-z * 34) + 0.4 * np.sin(6.2832 * f * 5.1 * z) * np.exp(-z * 48) + 0.5 * filt(rausch(0.4), 'bandpass', [300, 2400]) * np.exp(-z * 60); dazu(x, t, g, rng.uniform(-0.25, 0.25), 0.5)
def stein(t, g): z = zeit(0.3); dazu(1.3 * np.sin(6.2832 * 84 * z) * np.exp(-z * 30) + filt(rausch(0.3), 'bandpass', [240, 2600]) * np.exp(-z * 38), t, g, 0.1, 0.6)
def knarz(t, d, g, f=34, reso=(310, 760, 1480), pan=0.0):  # Seil oder Holz unter Last: ruckweises Gleiten
    n = int(d * SR); z = np.arange(n) / SR; r = f * (0.7 + 0.9 * welle(d, 0.12)[:n]) * (0.8 + 0.5 * np.sin(np.pi * z / d)); p = np.cumsum(r) / SR; x = np.diff(np.floor(p), prepend=0) * (0.5 + rng.random(n)); y = sum(filt(x, 'bandpass', [q * 0.93, q * 1.07]) * a for q, a in zip(reso, (1, 0.8, 0.5))); dazu(y * np.sin(np.pi * z / d) ** 0.7 * 14, t, g, pan, 0.45)
def splitter(t, g=0.6):  # Planke bricht
    for dt, k in ((0, 1), (0.018, 0.7), (0.034, 0.9), (0.071, 0.5), (0.12, 0.35), (0.19, 0.2)): z = zeit(0.2); dazu(filt(rausch(0.2), 'bandpass', [600, 6800]) * np.exp(-z * 75) * 1.6 + np.sin(6.2832 * rng.uniform(170, 330) * z) * np.exp(-z * 34), t + dt, g * k, rng.uniform(-0.4, 0.4), 0.6)
def stoff(t, d, g, f=900, pan=0.0):
    n = int(d * SR); e = np.sin(np.linspace(0, np.pi, n)) ** 1.6 * (0.6 + 0.4 * np.interp(np.arange(n), np.linspace(0, n, 14), rng.random(14))); dazu(filt(rausch(d)[:n], 'bandpass', [f * 0.35, f * 2.4]) * e, t, g, pan, 0.25)
def atem(t, d, g, aus):  # Atem hinter der Maske
    n = int(d * SR); z = np.linspace(0, 1, n); e = (z ** 0.7 * (1 - z) ** (1.6 if aus else 0.7)) * 3.0; x = rausch(d)[:n]; x = filt(x, 'bandpass', [260, 900] if aus else [700, 2300]) + 0.35 * filt(x, 'bandpass', [2600, 4200]); dazu(x * e, t, g, 0.05, 0.35)
def regen(a, b, g, verl): d = b - a; v = linie(verl, d); x = filt(rausch(d, 2), 'bandpass', [1300, 9500]) * 0.5; tr = (rng.random((len(v), 2)) < 0.0016) * rng.random((len(v), 2)) * 26; x += filt(tr, 'bandpass', [700, 5200]) * 1.1; dazu(x * (v * huell(len(v), 0.2, 0.4))[:, None], a, g, 0, 0.12)
def donner(t, g, nah=0.5, d=6.5):
    z = zeit(d); m = np.stack([welle(d, 0.16), welle(d, 0.16)], 1) ** 1.8 * np.exp(-z * 0.62)[:, None] * 2.2; x = offen(rausch(d, 2), 90 + (500 + 4200 * nah) * np.exp(-z * (1.7 + 2 * nah))) * m * (1 - np.exp(-z * (6 + 60 * nah)))[:, None] * 3.6
    if nah > 0.6: k = np.exp(-z * 9) * (rng.random(len(z)) < 0.02) * 9; x += filt(np.stack([k, np.roll(k, 300)], 1), 'high', 600)
    s = np.sin(6.2832 * np.cumsum(30 + 34 * np.exp(-z * 3)) / SR) * np.exp(-z * 1.1) * nah; dazu(np.tanh(x + s[:, None]), t, g, 0, 0.35)

# ── Geräusche: Labor ───────────────────────────────────────────────────────
def klick(t, g=0.05, f=2400, pan=0.0, h=0.4): z = zeit(0.10); dazu(np.sin(6.2832 * f * z) * np.exp(-z * 75) + 0.6 * filt(rausch(0.10), 'high', 2200) * np.exp(-z * 130), t, g, pan, h)
def surr(t, d, g, f0=90, f1=150, pan=0.0):  # Blende der Gläser, kleine Getriebe
    n = int(d * SR); f = np.linspace(f0, f1, n); p = np.cumsum(f) / SR; x = filt(np.diff(np.floor(p), prepend=0) * 6, 'bandpass', [1500, 5200]) + 0.10 * np.sin(6.2832 * p * 6); dazu(x * huell(n, 0.03, 0.05), t, g, pan, 0.3)
def blubb(t, g, pan): z = zeit(0.09); f = rng.uniform(280, 620); dazu(np.sin(6.2832 * (f * z + 2200 * z * z)) * huell(len(z), 0.01, 0.05), t, g, pan, 0.5)
def tropf(t, g, f=900, pan=0.0): z = zeit(0.16); dazu(np.sin(6.2832 * (f * z + f * 5 * z * z)) * np.exp(-z * 26) * huell(len(z), 0.003, 0.04), t, g, pan, 0.9)
def platsch(t, g, gross=1.0):
    d = 0.9; z = zeit(d); dazu(offen(rausch(d, 2), 700 + 6500 * np.exp(-z * 9)) * (np.exp(-z * 8) * (1 - np.exp(-z * 90)))[:, None] * 1.8 + (0.8 * np.sin(6.2832 * (150 * z + 260 * z * z)) * np.exp(-z * 14))[:, None], t, g, 0, 0.5)
    for i in range(int(12 * gross)): tropf(t + 0.05 + rng.random() ** 1.6 * 0.8, g * rng.uniform(0.1, 0.4), rng.uniform(700, 1900), rng.uniform(-0.6, 0.6))
def feder(t, d, g):  # Feder kratzt übers Papier
    n = int(d * SR); v = 0.35 + 0.65 * np.abs(np.sin(np.linspace(0, np.pi * max(1, round(d * 3.2)), n))); x = filt(rausch(d)[:n], 'bandpass', [2400, 7600]) * v * (0.5 + 0.8 * (welle(d, 0.013)[:n] > 0.45)); dazu(x * huell(n, 0.03, 0.04), t, g, -0.1, 0.18)
def eule(t, g=0.05, pan=-0.45):
    for dt, d, f in ((0, 0.20, 352), (0.34, 0.62, 338)): z = zeit(d); p = 6.2832 * np.cumsum(f * (1 + 0.05 * np.sin(np.pi * z / d))) / SR; dazu((np.sin(p) + 0.18 * np.sin(2 * p) + 0.08 * filt(rausch(d), 'bandpass', [300, 900])) * huell(len(z), 0.05, d * 0.4), t + dt, g, pan, 0.8)
def flamme(a, b, g, verl, f=420):
    d = b - a; v = linie(verl, d); x = offen(rausch(d, 2), f * (0.6 + 1.6 * v)) * (0.6 + 0.8 * welle(d, 0.06))[:, None] * 2.6; dazu(x * (v * huell(len(v), 0.05, 0.2))[:, None], a, g, 0, 0.25)
    for t in np.arange(a, b, 0.05):
        if rng.random() < 0.55 * np.interp(t - a, [q[0] for q in verl], [q[1] for q in verl]): z = zeit(0.03); dazu(filt(rausch(0.03), 'high', 1800) * np.exp(-z * 220), t + rng.random() * 0.05, g * rng.uniform(0.3, 1.5), rng.uniform(-0.5, 0.5), 0.3)
def bogen(t, g, pan):  # Lichtbogen knistert
    q = rng.uniform(0.04, 0.22); z = zeit(q); x = filt(rausch(q), 'high', 1400) * (rng.random(len(z)) < 0.12) * np.exp(-z * 9) * 3; dazu(np.tanh(x), t, g, pan, 0.3)
def riss(t, g): z = zeit(0.3); dazu(filt(rausch(0.3), 'high', 2600) * np.exp(-z * 48) * 1.2 + np.sin(6.2832 * rng.uniform(2500, 4200) * z) * np.exp(-z * 26) * 0.5, t, g, rng.uniform(-0.4, 0.4), 0.7)
def schlag(t, g, f=92): z = zeit(0.45); dazu(filt(rausch(0.45), 'bandpass', [180, 2600]) * np.exp(-z * 28) + 1.1 * np.sin(6.2832 * f * z) * np.exp(-z * 18) + 0.75 * np.sin(6.2832 * 1130 * z) * np.exp(-z * 13) + 0.55 * np.sin(6.2832 * 1720 * z) * np.exp(-z * 16) + 0.35 * np.sin(6.2832 * 2890 * z) * np.exp(-z * 21) + 0.5 * filt(rausch(0.45), 'high', 3000) * np.exp(-z * 90), t, g, 0.1, 0.55)  # Eisen auf Eisen
def ton(t, d, g, f0, f1, an=0.3, ab=0.4, pan=0.0, h=0.5, krumm=1.0): z = zeit(d); f = f0 * (f1 / f0) ** ((z / d) ** krumm); dazu(np.sin(6.2832 * np.cumsum(f) / SR) * huell(len(z), an, ab), t, g, pan, h)
def sog(a, b, g, hoch=700, k=3.0): d = b - a; z = zeit(d); dazu(filt(rausch(d, 2), 'high', hoch) * ((z / d) ** k * huell(len(z), 0.02, 0.02))[:, None], a, g, 0, 0.1)
def herz(t, g):
    for dt, k in ((0, 1), (0.19, 0.7)): z = zeit(0.35); dazu(np.sin(6.2832 * (46 * z + 5 * (1 - np.exp(-z * 30)) / 30 * 6)) * np.exp(-z * 15) * (1 - np.exp(-z * 400)), t + dt, g * k, 0, 0.15)

# ── Münzen und Explosion ───────────────────────────────────────────────────
def muenze(t, g=0.05, tief=1.0, pan=0.0, h=0.45):
    f = tief * rng.uniform(2300, 5200); d = rng.uniform(0.18, 0.7) / min(1, tief + 0.2); z = zeit(d); x = sum(a * np.sin(6.2832 * f * r * z + rng.random() * 6) * np.exp(-z * k / d) for r, a, k in ((1, 1, 5), (1.51, 0.6, 6), (2.23, 0.45, 8), (2.9, 0.25, 10)) if f * r < 19000); dazu(x * huell(len(x), 0.0008, 0.02), t, g, pan, h)
def muenzen(a, b, dichte, g, tief=1.0):  # Münzregen; dichte und g als Stützpunkte oder Zahl
    w = lambda v, t: np.interp(t - a, [q[0] for q in v], [q[1] for q in v]) if isinstance(v, (list, tuple)) else v; t = a
    while t < b: t += rng.exponential(1 / max(w(dichte, t), 0.5)); muenze(t, w(g, t) * rng.uniform(0.3, 1.0), w(tief, t), rng.uniform(-0.95, 0.95))
def vorbei(t, g, pan, f=None):  # eine Münze saust vorbei
    d = 0.55; z = zeit(d); s = np.clip((z - d * 0.45) / 0.05, -4, 4); f = (f or rng.uniform(1400, 3000)) * (1 - 0.09 * np.tanh(s)); e = 1 / (1 + ((z - d * 0.45) / 0.06) ** 2) * huell(len(z), 0.08, 0.15); x = np.sin(6.2832 * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(z * 260)) * 0.7 + offen(rausch(d), 300 + 5200 * e) * 1.1; dazu(schwenk(x * e, -pan, pan), t - d * 0.45, g, 0, 0.35)
def knall(t, g=1.0, d=5.5, f0=78, hell=1.0):
    z = zeit(d); s = np.sin(6.2832 * np.cumsum(37 + f0 * np.exp(-z * 6)) / SR) * np.exp(-z * 1.5); r = offen(rausch(d, 2), 80 + 7500 * hell * np.exp(-z * 3.4)) * (np.exp(-z * 1.35) * 2.6)[:, None]; k = filt(rausch(d, 2), 'high', 1500) * np.exp(-z * 34)[:, None] * 1.4 * hell; dazu(np.tanh(s * 1.9)[:, None] * 0.8 + np.tanh(r + k) * 0.8, t, g, 0, 0.38)
def zeitlupe(t, fn, tempo, d, g=1.0, verl=((0, 1),)):  # rechnet fn() in normaler Zeit und spielt es mit wechselndem Tempo ab: tempo und verl (Lautstärke) = Stützpunkte [(t, Faktor)]
    alt = dict(P); P['t0'] = 0.0; P['bus'] = [np.zeros((int(6 * SR), 2)), np.zeros((int(6 * SR), 2))]; fn(); x = P['bus'][0]; P.update(alt); v = linie(tempo, d); s = np.clip(np.cumsum(v), 0, len(x) - 2); i = s.astype(int); a = (s - i)[:, None]; dazu((x[i] * (1 - a) + x[i + 1] * a) * (huell(len(v), 0, 0.5) * linie(verl, d))[:, None], t, g, 0, 0.4)

# ── Raum ───────────────────────────────────────────────────────────────────
def saal(x, seed=4, rt=(3.4, 2.7, 1.3), vor=0.022):  # großer Saal: Nachhall je Tonlage verschieden lang, dazu frühe Rückwürfe
    r = np.random.default_rng(seed); L = 4.2; z = zeit(L); n = len(z); aus = []
    for k in range(2):
        q = r.standard_normal(n); b = [filt(q, 'low', 350), filt(q, 'bandpass', [350, 2600]), filt(q, 'bandpass', [2600, 9000])]; imp = sum(y * np.exp(-6.9 * z / T) * a for y, T, a in zip(b, rt, (1.0, 1.0, 0.8))) * np.minimum(z / 0.03, 1); v = int(vor * SR); imp = np.concatenate([np.zeros(v), imp[:-v]])
        for i in range(14): imp[int((0.008 + 0.075 * r.random()) * SR)] += r.choice([-1, 1]) * 9 * np.exp(-i * 0.14)
        imp /= np.sqrt((imp ** 2).sum()); aus.append(fftconvolve(x[:, k], imp)[:len(x)])
    return np.stack(aus, 1)
def verdichte(x, schwelle=0.16, k=2.2, an=0.012, ab=0.25):  # sanfter Kompressor über beide Kanäle
    p = np.sqrt(np.maximum(filt((x ** 2).mean(1), 'low', 1 / (6.28 * an), 1), 1e-12)); q = np.maximum(p, np.sqrt(np.maximum(filt(p ** 2, 'low', 1 / (6.28 * ab), 1), 1e-12))); return x * np.where(q > schwelle, (q / schwelle) ** (1 / k - 1), 1.0)[:, None]
