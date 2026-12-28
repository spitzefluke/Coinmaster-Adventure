/* Klang: every sound of the Portal-Event, shared by index.html and waffe.html.
   Nothing is downloaded: each sound is computed once into a buffer (DSP on plain arrays, works without an AudioContext)
   and then only played back, which is cheap even at 13 shots per second.
   K.make   the recipes, K.create(ctx) the mixing desk (buses, hall per world, panning, limiter), K.music the battle music. */
(function () {
'use strict';
const K = {}, TAU = Math.PI * 2, { sin, exp, tanh, pow, random, max, min, floor, abs, cos, tan, PI } = Math;
const rng = (s) => { s = (s * 7919 + 17) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ---------- tools ---------- */
// state variable filter (topology preserving): set(f,q), then run(x) leaves lp/bp/hp
class Svf {
  constructor(sr) { this.sr = sr; this.a = 0; this.b = 0; this.lp = this.bp = this.hp = 0; this.set(1000, .7); }
  set(f, q) { const g = tan(PI * min(.46, f / this.sr)); this.k = 1 / q; this.g = g; this.h = 1 / (1 + g * (g + this.k)); return this; }
  run(x) { const v3 = x - this.b, v1 = this.h * (this.a + this.g * v3), v2 = this.b + this.g * v1; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; this.bp = v1 * this.k; this.lp = v2; this.hp = x - this.k * v1 - v2; return this; }
}
const st = (sec, sr) => { const n = floor(sec * sr); return [new Float32Array(n), new Float32Array(n)]; };
// struck objects: a sum of decaying partials [frequency, level, decay seconds], as cheap two-tap resonators
function modal(o, sr, t0, parts, vol = 1, pan = 0, att = 0) {
  const n0 = floor(t0 * sr), l = vol * (1 - max(0, pan)), r = vol * (1 + min(0, pan)), L = o[0], R = o[1], N = L.length;
  for (const [f, a, d] of parts) {
    if (f > sr * .46 || a < 1e-4) continue;
    const w = TAU * f / sr, dec = exp(-1 / (d * sr)), c = 2 * cos(w) * dec, d2 = dec * dec; let y1 = 0, y2 = 0, e = a * sin(w);
    const end = min(N, n0 + floor(d * 7 * sr));
    for (let i = max(0, n0); i < end; i++) { const y = c * y1 - d2 * y2 + e; e = 0; y2 = y1; y1 = y; const k = att ? min(1, (i - n0) / (att * sr)) : 1; L[i] += y * l * k; R[i] += y * r * k; }
  }
}
// free vibration ratios of a small metal disc, a slab of glass and a bar
const DISC = [1, 1.73, 2.33, 3.91, 4.11, 6.3], BAR = [1, 2.76, 5.4, 8.93];
const coinHit = (o, sr, t, f, vol, dec, r, pan = 0) => modal(o, sr, t, DISC.map((q, i) => [f * q * (1 + (r() - .5) * .012), [1, .62, .7, .4, .3, .16][i], dec / (1 + i * .45)]), vol, pan);
function finish(o, sr, peak = .9, fade = .02) {
  let m = 1e-6; for (const c of o) for (let i = 0; i < c.length; i++) { const a = abs(c[i]); if (a > m) m = a; }
  const g = peak / m, n = floor(fade * sr); for (const c of o) { const N = c.length; for (let i = 0; i < N; i++) c[i] *= g * (N - i < n ? (N - i) / n : 1); } return o;
}
// make a buffer loop without a seam: the tail is blended into the start
function seam(o, sr, x) { const n = floor(x * sr); return o.map((c) => { const N = c.length - n, d = new Float32Array(N); for (let i = 0; i < N; i++) { const k = i < n ? i / n : 1; d[i] = i < n ? c[i] * Math.sqrt(k) + c[N + i] * Math.sqrt(1 - k) : c[i]; } return d; }); }
// a throat: rough glottal pulses plus breath through three moving formants. g(t) gives {f, a, br, rough, F:[..], q}
function throat(o, sr, voices, g, r, drive = 2.2) {
  const N = o[0].length, F = voices.map(() => [0, 1, 2].map(() => new Svf(sr))), ph = voices.map(() => r()), jit = voices.map(() => 0); let G = g(0), am = 0, nlp = 0;
  for (let i = 0; i < N; i++) {
    if (i % 32 === 0) { G = g(i / sr); voices.forEach((v, k) => { jit[k] = jit[k] * .9 + (r() - .5) * .1 * G.rough; G.F.forEach((f, j) => F[k][j].set(f * (v.fs || 1), G.q || 5)); }); }
    am += TAU * (G.am || 31) / sr; const noise = r() * 2 - 1; nlp += (noise - nlp) * .55;
    for (let k = 0; k < voices.length; k++) {
      const v = voices[k]; ph[k] += G.f * v.p * (1 + jit[k]) / sr; if (ph[k] >= 1) ph[k] -= 1;
      const p = ph[k], pulse = p < .42 ? pow(sin(PI * p / .42), 2) * 1.5 - .45 : -.45 + .12 * sin(p * TAU * 3);
      const x = (pulse * (1 + G.rough * .7 * sin(am + k)) + nlp * G.br) * G.a, f = F[k];
      let y = f[0].run(x).bp * 1.2 + f[1].run(x).bp * .8 + f[2].run(x).bp * .45 + f[0].lp * .35;
      y = tanh(y * drive) * v.v; o[0][i] += y * (1 - max(0, v.pan)); o[1][i] += y * (1 + min(0, v.pan));
    }
  }
  for (const c of o) { let x1 = 0, y1 = 0; const R = exp(-TAU * 28 / sr); for (let i = 0; i < N; i++) { const x = c[i]; y1 = x - x1 + R * y1; x1 = x; c[i] = y1; } } // no offset
}

/* ---------- recipes: name -> [sample rate, number of variants, function(sr, variant) => [left, right]] ---------- */
const M = K.make = {
  /* --- the weapon --- */
  // a coin leaves the barrel: click, hard thump, a falling crystal zap, the ring of the coin, the ratchet of the drum
  shot: [44100, 6, (sr, v) => {
    const r = rng(11 + v), o = st(.42, sr), p = 1 + (v - 2.5) * .016, bp = new Svf(sr), lp = new Svf(sr), hp = new Svf(sr).set(4200, .7); let a = 0, b = 0;
    for (let i = 0; i < o[0].length; i++) {
      const t = i / sr, n = r() * 2 - 1, n2 = r() * 2 - 1; if (i % 16 === 0) { bp.set((650 + 3400 * exp(-t / .02)) * p, 1.1); lp.set(180 + 1500 * exp(-t / .05), .7); }
      a += TAU * (50 + 210 * exp(-t / .016)) * p / sr; b += TAU * (210 + 2300 * exp(-t / .02)) * p / sr;
      const thump = tanh(sin(a) * 2.4) * exp(-t / .062) * .95, zap = sin(b + 2.4 * exp(-t / .03) * sin(b * 1.507)) * exp(-t / .036) * .42;
      const crack = bp.run(n).bp * exp(-t / .024) * 1.25, click = hp.run(n2).hp * exp(-t / .0016) * .9, tail = lp.run(n2).lp * exp(-t / .1) * .5;
      const m = tanh((thump + zap + crack + click) * 1.25); o[0][i] = m + tail * .8 + n * exp(-t / .03) * .05; o[1][i] = m + tail * .8 + n2 * exp(-t / .03) * .05;
    }
    coinHit(o, sr, .002, 2850 * p, .1, .16, r, .15); coinHit(o, sr, .052, 1750 * p, .045, .03, r, -.25); return finish(o, sr);
  }],
  // the accent of a salvo (every eighth coin): deeper, wider, with a golden ring
  shotX: [44100, 2, (sr, v) => {
    const r = rng(31 + v), o = st(.8, sr), bp = new Svf(sr), lp = new Svf(sr); let a = 0, b = 0;
    for (let i = 0; i < o[0].length; i++) {
      const t = i / sr, n = r() * 2 - 1, n2 = r() * 2 - 1; if (i % 16 === 0) { bp.set(400 + 3600 * exp(-t / .03), .9); lp.set(120 + 1400 * exp(-t / .08), .7); }
      a += TAU * (38 + 190 * exp(-t / .024)) / sr; b += TAU * (150 + 1900 * exp(-t / .035)) / sr;
      const m = tanh((tanh(sin(a) * 2.8) * exp(-t / .13) + sin(b + 3 * exp(-t / .05) * sin(b * 1.41)) * exp(-t / .07) * .45 + bp.run(n).bp * exp(-t / .045) * 1.3) * 1.3), tail = lp.run(n2).lp * exp(-t / .2) * .6;
      o[0][i] = m + tail; o[1][i] = m + tail * .9 + n * exp(-t / .06) * .06;
    }
    for (const [f, a2] of [[1046, .12], [1568, .1], [2093, .07]]) coinHit(o, sr, .004, f, a2, .4, r, (r() - .5) * .6); return finish(o, sr);
  }],
  // a coin hits: a dry smack and splinters of crystal
  impact: [44100, 5, (sr, v) => {
    const r = rng(51 + v), o = st(.5, sr), bp = new Svf(sr); let a = 0;
    for (let i = 0; i < o[0].length; i++) { const t = i / sr, n = r() * 2 - 1; if (i % 16 === 0) bp.set(500 + 2600 * exp(-t / .02), .9); a += TAU * (62 + 230 * exp(-t / .014)) / sr; const m = tanh((sin(a) * exp(-t / .055) + bp.run(n).bp * exp(-t / .03) * 1.5) * 1.5); o[0][i] = m; o[1][i] = m; }
    for (let i = 0; i < 9; i++) modal(o, sr, pow(r(), 1.6) * .07, [[1900 + r() * 5200, .13, .04 + r() * .14]], 1, r() * 1.6 - .8); coinHit(o, sr, .003, 2300 + r() * 900, .1, .12, r); return finish(o, sr);
  }],
  // a spent coin dances on the floor
  clink: [44100, 5, (sr, v) => { const r = rng(71 + v), o = st(.75, sr), f = 3300 + r() * 1700; let t = 0, g = .055 + r() * .03, a = 1; while (t < .5 && a > .05) { coinHit(o, sr, t, f * (1 + (r() - .5) * .01), a * .5, .06 + .16 * a, r, (r() - .5) * .3); t += g; g *= .74; a *= .6; } return finish(o, sr, .8); }],
  // the drum: ratchet teeth and a motor, one second, seamless; the playback rate follows the speed
  spin: [32000, 1, (sr) => {
    const r = rng(90), o = st(1.12, sr), bp = new Svf(sr).set(1500, 1.4);
    for (let i = 0; i < o[0].length; i++) { const t = i / sr, tooth = (t * 40) % 1, h = exp(-tooth * 7); let y = 0; for (const [f, a] of [[120, .3], [240, .26], [360, .1], [481, .16], [960, .06], [1441, .05]]) y += sin(TAU * f * t) * a; const n = bp.run(r() * 2 - 1).bp; const m = tanh(y * (.55 + .45 * h) * 1.3) * .6 + n * h * .75; o[0][i] = m + n * .05; o[1][i] = m - n * .05; }
    return finish(seam(o, sr, .12), sr, .8, 0);
  }],
  // the parts of the weapon fly together and lock
  build: [44100, 1, (sr) => {
    const r = rng(101), o = st(2, sr), bp = new Svf(sr); let a = 0;
    for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 32 === 0) bp.set(300 + 2600 * pow(min(1, t / 1.15), 2), 2.2); const k = pow(min(1, t / 1.15), 2) * (t < 1.15 ? 1 : exp(-(t - 1.15) / .05)); a += TAU * (90 + 330 * min(1, t / 1.15)) / sr; const y = bp.run(r() * 2 - 1).bp * k * .32 + sin(a + sin(a * 2.01)) * k * .1; o[0][i] = y; o[1][i] = y; }
    const clack = (t, f, vol, pan) => { modal(o, sr, t, BAR.map((q, i) => [f * q, [1, .6, .4, .2][i], .05 / (1 + i * .5)]), vol, pan); modal(o, sr, t, [[f * .31, 1, .04]], vol, pan); for (let i = floor(t * sr), e = i + floor(.02 * sr); i < e; i++) { const n = (r() * 2 - 1) * exp(-(i - t * sr) / (.003 * sr)) * vol; o[0][i] += n * (1 - max(0, pan)); o[1][i] += n * (1 + min(0, pan)); } };
    [.12, .34, .52, .67, .79, .89, .97].forEach((t, i) => clack(t, 620 + i * 95, .3 + i * .03, i % 2 ? .6 : -.6)); clack(1.13, 420, .85, 0); clack(1.17, 780, .6, 0);
    for (const f of [587, 880, 1174]) coinHit(o, sr, 1.18, f, .12, .6, r, r() - .5); return finish(o, sr);
  }],
  // slide back, slide forward, crystal awake
  ready: [44100, 1, (sr) => {
    const r = rng(111), o = st(1.4, sr); const cl2 = (t, f, v) => { modal(o, sr, t, BAR.map((q, i) => [f * q, [1, .7, .5, .3][i], .045 / (1 + i * .4)]), v); modal(o, sr, t, [[150, 1, .05]], v * .8); for (let i = floor(t * sr), e = i + floor(.03 * sr); i < e; i++) { const n = (r() * 2 - 1) * exp(-(i - t * sr) / (.004 * sr)) * v; o[0][i] += n; o[1][i] += n; } };
    cl2(0, 640, .6); cl2(.12, 430, .9); [[.2, 587], [.27, 880], [.34, 1174], [.41, 1760]].forEach(([t, f], i) => modal(o, sr, t, [[f, 1, .5], [f * 2.003, .4, .3], [f * 3.01, .15, .15]], .22, i % 2 ? .4 : -.4, .004)); return finish(o, sr);
  }],
  // the small confirmation of a hit, close to the ear
  hit: [44100, 3, (sr, v) => { const r = rng(121 + v), o = st(.12, sr); modal(o, sr, 0, [[1850 + v * 60, 1, .018], [3700, .5, .01], [920, .6, .014]], 1); return finish(o, sr, .8); }],

  /* --- explosions, cracks, glass --- */
  boom: [32000, 3, (sr, v) => {
    const r = rng(201 + v), o = st(3.2, sr), l = new Svf(sr), l2 = new Svf(sr), s = new Svf(sr).set(40, .7); let a = 0, deb = 0;
    for (let i = 0; i < o[0].length; i++) {
      const t = i / sr; if (i % 16 === 0) { const f = 45 + 1900 * exp(-t / .07) + 320 * exp(-t / .5); l.set(f, .8); l2.set(f * 1.1, .8); }
      a += TAU * (27 + 95 * exp(-t / .075) + 14 * exp(-t / .5)) / sr; if (r() < 60 * exp(-t / .45) / sr) deb = (r() * .5 + .2) * exp(-t / .8); deb *= .985;
      const body = tanh(sin(a) * 2.6) * exp(-t / .62) * .8, n1 = r() * 2 - 1, n2 = r() * 2 - 1, e = exp(-t / .4) + .6 * exp(-t / .05);
      const mid = s.run(tanh((l.run(n1 + deb * n2).lp) * e * 3.4)).hp * .8, sd = l2.run(n2 + deb * n1).lp * e * 1.1; o[0][i] = tanh(body + mid + sd * .45); o[1][i] = tanh(body + mid - sd * .45);
    } return finish(o, sr, .95, .3);
  }],
  thunder: [32000, 3, (sr, v) => {
    const r = rng(221 + v), o = st(3.8, sr), l = new Svf(sr), l2 = new Svf(sr), h = new Svf(sr).set(1500, .7), pk = []; for (let i = 0, t = .01; i < 9; i++) { pk.push([t, i ? .9 * exp(-t / 1.2) * (.4 + r() * .6) : 1, .05 + r() * .22]); t += .03 + r() * .42; } let e = 0;
    for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 32 === 0) { e = 0; for (const [p, g, d] of pk) if (t >= p) e += g * exp(-(t - p) / d) * min(1, (t - p) / .004); const f = 60 + 2300 * exp(-t / .09) + 420 * exp(-t / 1.1); l.set(f, .7); l2.set(f * .85, .7); } const a = r() * 2 - 1, b = r() * 2 - 1, cr = h.run(a).hp * exp(-t / .035) * .8 * (r() < .5 ? 1.6 : .2); o[0][i] = tanh((l.run(a).lp * 2.6 + l.b * .3) * e + cr); o[1][i] = tanh(l2.run(b * .7 + a * .3).lp * 2.8 * e + cr * .8); }
    return finish(o, sr, .9, .5);
  }],
  // the sky splits: a cluster of dry snaps and a groan in the glass
  crack: [44100, 5, (sr, v) => { const r = rng(241 + v), o = st(.6, sr); let t = 0; for (let i = 0, n = 5 + floor(r() * 5); i < n; i++) { const a = (i ? .35 + r() * .5 : 1), pan = r() * 1.4 - .7, f = 900 + r() * 1800; modal(o, sr, t, [[f, a, .012], [f * 2.31, a * .8, .009], [f * 4.2, a * .6, .006]], .7, pan); for (let j = floor(t * sr), e = min(o[0].length, j + floor(.014 * sr)); j < e; j++) { const x = (r() * 2 - 1) * exp(-(j - t * sr) / (.0022 * sr)) * a; o[0][j] += x * (1 - max(0, pan)); o[1][j] += x * (1 + min(0, pan)); } t += .006 + r() * r() * .09; } modal(o, sr, .005, [[310 + r() * 160, .3, .09], [730 + r() * 200, .2, .07], [2650 + r() * 600, .1, .16]], 1); return finish(o, sr); }],
  shatter: [44100, 3, (sr, v) => { const r = rng(261 + v), o = st(1.8, sr), h = new Svf(sr).set(2600, .6); for (let i = 0; i < .25 * sr; i++) { const t = i / sr, n = r() * 2 - 1; const y = h.run(n).hp * exp(-t / .045) * .8; o[0][i] += y; o[1][i] += y * .8 + (r() - .5) * exp(-t / .04) * .3; } for (let i = 0; i < 46; i++) { const t = -Math.log(1 - r() * .97) * .24, f = 1700 + r() * r() * 7500; modal(o, sr, t, [[f, 1, .05 + r() * .2], [f * 2.41, .4, .06], [f * 1.52, .35, .09]], .16 * exp(-t * .9) * (.4 + r()), r() * 1.8 - .9); } return finish(o, sr); }],
  // stone on stone, for platform slabs and the pillars
  stone: [32000, 3, (sr, v) => { const r = rng(281 + v), o = st(1.1, sr), l = new Svf(sr); let a = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 16 === 0) l.set(160 + 1500 * exp(-t / .04), .8); a += TAU * (44 + 70 * exp(-t / .03)) / sr; const g = r() < .02 * exp(-t / .25) ? r() * 2 : 0, y = tanh((sin(a) * exp(-t / .16) + l.run((r() * 2 - 1) * (exp(-t / .07) + .25 * exp(-t / .35)) + g).lp * 1.8) * 1.4); o[0][i] = y; o[1][i] = y; } modal(o, sr, 0, [[212 + r() * 40, .3, .07], [477, .2, .05], [905, .12, .03]], 1); return finish(o, sr, .9, .1); }],

  /* --- the unknown, his dragon --- */
  laugh: [24000, 3, (sr, v) => {
    const r = rng(301 + v), hs = v === 1 ? [0, .21, .4, .58] : [0, .25, .48, .69, .89, 1.1, 1.38], o = st(v === 1 ? 1.2 : 2.3, sr), last = hs.length - 1;
    throat(o, sr, [{ p: 1, v: .8, pan: -.12 }, { p: .5, v: .75, pan: .15, fs: .86 }, { p: 1.012, v: .35, pan: .7, fs: .95 }], (t) => {
      let k = 0; while (k < last && t >= hs[k + 1]) k++; const u = t - hs[k], len = k === last ? .62 : .15, e = min(1, u / .035) * (u > len ? exp(-(u - len) / .035) : 1), h = exp(-pow((u - .02) / .03, 2));
      return { f: (106 - k * 4 - v * 5) * (1.22 - .26 * min(1, u / .16)), a: e * (1 - k * .05), br: .35 + h * 2.2, rough: .45 + .5 * (k === last ? sm(.1, .6, u) : 0), am: 27, F: [lerp(500, 700, min(1, u / .05)), 1080 - 130 * min(1, u / len), 2350], q: 6 };
    }, r, 2.4); return finish(o, sr, .9, .1);
  }],
  scream: [24000, 2, (sr, v) => {
    const r = rng(321 + v), D = 2.9, o = st(D, sr);
    throat(o, sr, [{ p: 1, v: .7, pan: -.3 }, { p: 1.035, v: .55, pan: .35, fs: 1.06 }, { p: .5, v: .8, pan: 0, fs: .8 }], (t) => { const k = t / D; return { f: (v ? 250 : 300) * (1 + .35 * sm(0, .12, k)) * exp(-k * 1.25) * (1 + .035 * sin(t * 41)), a: min(1, t / .05) * (1 - sm(.7, 1, k)), br: .8 + k * .9, rough: .8 + k * .7, am: 34 + 12 * sin(t * 5), F: [lerp(950, 420, sm(.15, 1, k)), lerp(1700, 850, sm(.1, 1, k)), lerp(3100, 2100, k)], q: 4 }; }, r, 3); return finish(o, sr, .9, .15);
  }],
  roar: [24000, 3, (sr, v) => {
    const r = rng(341 + v), D = [3.3, 2.5, 3.7][v], o = st(D, sr);
    throat(o, sr, [{ p: 1, v: .8, pan: -.25 }, { p: .5, v: .9, pan: .2, fs: .78 }, { p: 1.49, v: .4, pan: .5, fs: 1.1 }, { p: .253, v: .5, pan: -.5, fs: .7 }], (t) => { const k = t / D, op = sm(0, .22, k) * (1 - sm(.55, 1, k)); return { f: (58 + v * 5) * (1 + .75 * op) * (1 + .05 * sin(t * 23)), a: sm(0, .13, k) * (1 - sm(.72, 1, k)), br: .9 + .9 * (1 - op), rough: 1.05 - .35 * op, am: 22 + 17 * op, F: [250 + 520 * op, 720 + 780 * op, 2000 + 700 * op], q: 3.4 }; }, r, 3.2);
    const l = new Svf(sr).set(90, .8); for (let i = 0; i < o[0].length; i++) { const y = l.run((o[0][i] + o[1][i]) * .5).lp * .9; o[0][i] += y; o[1][i] += y; } return finish(o, sr, .95, .2);
  }],
  wing: [24000, 3, (sr, v) => { const r = rng(361 + v), o = st(.8, sr), l = new Svf(sr), l2 = new Svf(sr); for (let i = 0; i < o[0].length; i++) { const t = i / sr, e = sm(0, .16, t) * exp(-max(0, t - .16) / .13); if (i % 32 === 0) { l.set(120 + 520 * e, 1.1); l2.set(150 + 620 * e, 1.1); } const fl = 1 + .4 * sin(t * TAU * (26 - t * 14)); o[0][i] = l.run(r() * 2 - 1).lp * e * fl; o[1][i] = l2.run(r() * 2 - 1).lp * e * fl; } return finish(o, sr); }],
  fire: [32000, 3, (sr, v) => { const r = rng(381 + v), o = st(1.3, sr), l = new Svf(sr), l2 = new Svf(sr), c = new Svf(sr).set(2400, 1.2); let w = 0, pop = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr, e = sm(0, .12, t) * (1 - sm(.6, 1.3, t)); w += ((r() * 2 - 1) - w) * .003; if (i % 32 === 0) { l.set(420 + 500 * e + w * 4000, .8); l2.set(380 + 560 * e - w * 4000, .8); } if (r() < 45 / sr) pop = .6 + r(); pop *= .994; const a = r() * 2 - 1, b = r() * 2 - 1, ck = c.run(a * pop).bp * .5; o[0][i] = tanh((l.run(a).lp * 1.9 + ck) * e); o[1][i] = tanh((l2.run(b).lp * 1.9 + ck * .7) * e); } return finish(o, sr); }],
  // the laser takes aim, then burns
  aim: [32000, 1, (sr) => { const o = st(1.12, sr); let a = 0, b = 0, tr = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr, k = t / 1.05, e = pow(min(1, k), 1.6) * (t > 1.05 ? exp(-(t - 1.05) / .01) : 1); a += TAU * (150 * pow(7, k)) / sr; b += TAU * (151.5 * pow(7.1, k)) / sr; tr += TAU * (7 + 34 * k * k) / sr; const y = (sin(a + 1.6 * sin(a * .5)) + .5 * sin(a * 2.01)) * (.6 + .4 * sin(tr)); o[0][i] = y * e; o[1][i] = (sin(b + 1.6 * sin(b * .5)) + .5 * sin(b * 2.01)) * (.6 + .4 * sin(tr + .6)) * e; } return finish(o, sr); }],
  laser: [44100, 2, (sr, v) => { const r = rng(411 + v), o = st(1.1, sr), bp = new Svf(sr); let a = 0, b = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr, n = r() * 2 - 1; if (i % 16 === 0) bp.set(700 + 4200 * exp(-t / .12), .8); a += TAU * (95 + 1500 * exp(-t / .07)) / sr; b += TAU * (96.5 + 1530 * exp(-t / .07)) / sr; const e = exp(-t / .24), cr = bp.run(n).bp * (exp(-t / .16) + (r() < .3 ? .5 : 0) * e) * 1.3; o[0][i] = tanh((sin(a + 3.5 * e * sin(a * .503)) * e + cr) * 1.7); o[1][i] = tanh((sin(b + 3.5 * e * sin(b * .497)) * e + cr) * 1.7); } return finish(o, sr); }],
  hurt: [44100, 2, (sr, v) => { const r = rng(421 + v), o = st(.4, sr), bp = new Svf(sr); let a = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 16 === 0) bp.set(400 + 1500 * exp(-t / .03), 1); a += TAU * (70 + 190 * exp(-t / .05)) / sr; const y = tanh((tanh(sin(a) * 3) * exp(-t / .08) + bp.run(r() * 2 - 1).bp * exp(-t / .05) * 1.3) * 1.4); o[0][i] = y; o[1][i] = y; } return finish(o, sr); }],

  /* --- figures --- */
  step: [32000, 6, (sr, v) => { const r = rng(501 + v), o = st(.2, sr), hard = v > 2, l = new Svf(sr); let a = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr, n = r() * 2 - 1; if (i % 16 === 0) l.set(hard ? 500 + 2200 * exp(-t / .006) : 900 + 2600 * exp(-t / .02), .8); a += TAU * (hard ? 95 + 90 * exp(-t / .01) : 70) / sr; const y = hard ? sin(a) * exp(-t / .022) * .7 + l.run(n).lp * exp(-t / .014) * 1.3 : sin(a) * exp(-t / .02) * .25 + l.run(n).bp * (exp(-t / .03) + .5 * exp(-pow((t - .05) / .02, 2))) * (.6 + .4 * r()); o[0][i] = y; o[1][i] = y; } if (hard) modal(o, sr, 0, [[640 + r() * 200, .14, .012], [1500 + r() * 300, .08, .008]], 1); return finish(o, sr, .8); }],
  jump: [32000, 1, (sr) => { const r = rng(520), o = st(.3, sr), l = new Svf(sr); for (let i = 0; i < o[0].length; i++) { const t = i / sr, e = sm(0, .06, t) * exp(-max(0, t - .06) / .06); if (i % 16 === 0) l.set(500 + 1500 * t / .3, 1.3); o[0][i] = l.run(r() * 2 - 1).bp * e; o[1][i] = l.bp * .9; } return finish(o, sr, .8); }],
  jet: [32000, 1, (sr) => { const r = rng(530), o = st(2.3, sr), l = new Svf(sr).set(620, .8), l2 = new Svf(sr).set(660, .8), h = new Svf(sr).set(3800, 1); let w = 0; for (let i = 0; i < o[0].length; i++) { const a = r() * 2 - 1, b = r() * 2 - 1; w += ((r() * 2 - 1) - w) * .004; const m = 1 + w * 5; o[0][i] = tanh((l.run(a).lp * 1.7 + h.run(a).bp * .2) * m); o[1][i] = tanh((l2.run(b).lp * 1.7 + h.bp * .16) * m); } return finish(seam(o, sr, .3), sr, .8, 0); }],
  // half a syllable, played while a dialogue is typed: 0-4 the unknown (deep, torn), 5-9 the guardian (inside a helmet)
  talk: [24000, 10, (sr, v) => {
    const r = rng(541 + v), g = v > 4, F = [[720, 1100, 2400], [430, 1850, 2500], [320, 820, 2300], [560, 1000, 2350], [400, 1500, 2450]][v % 5], o = st(g ? .24 : .26, sr), f0 = (g ? 196 : 74) * (1 + (r() - .5) * .16);
    throat(o, sr, g ? [{ p: 1, v: .8, pan: -.1 }, { p: 1.006, v: .4, pan: .3 }] : [{ p: 1, v: .8, pan: -.1, fs: .86 }, { p: .5, v: .7, pan: .1, fs: .75 }, { p: 1.02, v: .3, pan: .6 }], (t) => ({ f: f0 * (1.06 - t * .5), a: sm(0, .03, t) * (1 - sm(.1, .23, t)), br: g ? .25 : .7, rough: g ? .05 : .8, am: 29, F, q: 6 }), r, g ? 1.2 : 2.6);
    if (g) { const d = floor(.0043 * sr); for (const c of o) for (let i = d; i < c.length; i++) c[i] += c[i - d] * .45; } return finish(o, sr, .8, .02);
  }],

  /* --- the world --- */
  bird: [32000, 6, (sr, v) => { const r = rng(601 + v), o = st(1.1, sr), n = 2 + floor(r() * 5), base = 2700 + r() * 1700; let t = .02; for (let k = 0; k < n; k++) { const len = .05 + r() * .1, f1 = base * (.85 + r() * .4), f2 = base * (.85 + r() * .5), tr = r() < .3 ? 60 : 0; let a = 0; for (let i = floor(t * sr), e = min(o[0].length, i + floor(len * sr)), i0 = i; i < e; i++) { const u = (i - i0) / (len * sr); a += TAU * lerp(f1, f2, u * u) * (1 + (tr ? .06 * sin((i - i0) / sr * TAU * tr) : 0)) / sr; const y = (sin(a) + .12 * sin(a * 2)) * sin(PI * u); o[0][i] += y; o[1][i] += y; } t += len + .02 + r() * .08; } return finish(o, sr, .7); }],
  // eight seconds of deep space: every partial fits the loop exactly
  space: [16000, 1, (sr) => { const r = rng(620), D = 8, o = st(D, sr), q = (f) => Math.round(f * D) / D; const P = [[36.7, .55], [55, .5], [73.4, .45], [73.9, .4], [110, .22], [110.5, .2], [146.8, .13], [164.8, .06], [220, .05], [293.7, .03]]; for (const [f, a] of P) { const w = TAU * q(f) / sr, k = 1 + floor(r() * 3), p = r() * TAU, pn = r() * 1.2 - .6; for (let i = 0; i < o[0].length; i++) { const y = sin(w * i + p) * a * (.62 + .38 * sin(TAU * k * i / (D * sr) + p * 2)); o[0][i] += y * (1 - pn * .5); o[1][i] += y * (1 + pn * .5); } } return finish(o, sr, .8, 0); }],
  wind: [16000, 1, (sr) => { const r = rng(630), o = st(6.8, sr), F = [new Svf(sr), new Svf(sr), new Svf(sr), new Svf(sr)]; let a = 0, b = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 64 === 0) { const u = sin(TAU * t / 6 * 2) * .5 + .5 * sin(TAU * t / 6 * 3 + 1); F[0].set(430 + 190 * u, 1.3); F[1].set(470 + 170 * sin(TAU * t / 6 + 2), 1.3); F[2].set(1100 + 300 * u, 3); F[3].set(1200 - 260 * u, 3); } a += ((r() * 2 - 1) - a) * .3; b += ((r() * 2 - 1) - b) * .3; const g = .75 + .25 * sin(TAU * t / 6 * 2 + 1); o[0][i] = (F[0].run(a).lp + F[2].run(a).bp * .22) * g; o[1][i] = (F[1].run(b).lp + F[3].run(b).bp * .22) * g; } return finish(seam(o, sr, .8), sr, .8, 0); }],
  rumble: [12000, 1, (sr) => { const r = rng(640), o = st(4.6, sr), F = [new Svf(sr).set(95, .9), new Svf(sr).set(88, .9), new Svf(sr).set(210, .7)]; let w = 0; for (let i = 0; i < o[0].length; i++) { w += ((r() * 2 - 1) - w) * .002; const m = .7 + w * 9, a = r() * 2 - 1, b = r() * 2 - 1, g = r() < .002 ? 5 : 0, c = F[2].run(g * a).lp; o[0][i] = tanh((F[0].run(a).lp * 3 + c) * m); o[1][i] = tanh((F[1].run(b).lp * 3 + c) * m); } return finish(seam(o, sr, .6), sr, .85, 0); }],
  // seconds on the clock of the seal: 0 a dry tick, 1 the toll of the last three
  tick: [44100, 2, (sr, v) => { const r = rng(651 + v), o = st(v ? 2 : .5, sr); if (v) { modal(o, sr, 0, [[146.8, 1, .7], [293.7, .7, .6], [349, .5, .5], [440, .4, .4], [587, .35, .35], [881, .2, .22], [1310, .12, .1]], .5); modal(o, sr, 0, [[58, 1, .16]], 1); } else { modal(o, sr, 0, [[1180, .8, .03], [2330, .6, .02], [3710, .4, .012]], .6); modal(o, sr, 0, [[74, 1, .06]], .8); } for (let i = 0; i < .012 * sr; i++) { const n = (r() * 2 - 1) * exp(-i / (.002 * sr)) * .4; o[0][i] += n; o[1][i] += n; } return finish(o, sr); }],
  heart: [16000, 1, (sr) => { const o = st(.6, sr); modal(o, sr, 0, [[52, 1, .06], [84, .5, .035]], 1, 0, .006); modal(o, sr, .19, [[60, .7, .05], [95, .35, .03]], 1, 0, .006); return finish(o, sr); }],
  // bells and glass harp for everything good; three registers so that transposing stays clean
  bell: [44100, 3, (sr, v) => { const r = rng(661 + v), o = st(3, sr), f = K.BELL[v]; for (const [d, p] of [[1, -.35], [1.0022, .35]]) modal(o, sr, 0, [[f * d, 1, .95], [f * 2.001 * d, .42, .6], [f * 3.004 * d, .2, .34], [f * 4.17 * d, .12, .2], [f * 5.43 * d, .07, .12], [f * 8.2 * d, .04, .05]], 1, p, .0025); for (let i = 0; i < .02 * sr; i++) { const n = (r() - .5) * exp(-i / (.004 * sr)) * .16; o[0][i] += n; o[1][i] += n; } return finish(o, sr, .9, .4); }],

  /* --- instruments of the battle music --- */
  mKick: [32000, 1, (sr) => { const r = rng(701), o = st(.42, sr); let a = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr; a += TAU * (44 + 170 * exp(-t / .022)) / sr; const y = tanh(sin(a) * 2.2) * exp(-t / .12) + (r() * 2 - 1) * exp(-t / .002) * .35; o[0][i] = o[1][i] = y; } return finish(o, sr); }],
  mSnare: [44100, 2, (sr, v) => { const r = rng(711 + v), o = st(.4, sr), h = new Svf(sr).set(1500, .7), h2 = new Svf(sr).set(1700, .7); let a = 0; for (let i = 0; i < o[0].length; i++) { const t = i / sr; a += TAU * (178 + 90 * exp(-t / .012)) / sr; const b = sin(a) * exp(-t / .05) * .8, e = exp(-t / .075) + .25 * exp(-t / .16); o[0][i] = tanh((b + h.run(r() * 2 - 1).hp * e * .8) * 1.4); o[1][i] = tanh((b + h2.run(r() * 2 - 1).hp * e * .8) * 1.4); } return finish(o, sr); }],
  mTaiko: [32000, 3, (sr, v) => { const r = rng(721 + v), o = st(1.2, sr), l = new Svf(sr); let a = 0; const f = [62, 78, 98][v]; for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 16 === 0) l.set(200 + 1700 * exp(-t / .02), .8); a += TAU * f * (1 + .7 * exp(-t / .03)) / sr; const y = tanh((sin(a) * exp(-t / .24) + .35 * sin(a * 1.59) * exp(-t / .1) + l.run(r() * 2 - 1).lp * exp(-t / .035) * 1.3) * 1.5); o[0][i] = y; o[1][i] = y; } return finish(o, sr); }],
  mHat: [44100, 2, (sr, v) => { const r = rng(731 + v), o = st(v ? .32 : .09, sr), h = new Svf(sr).set(7800, .8), d = v ? .085 : .018; for (let i = 0; i < o[0].length; i++) { const n = h.run(r() * 2 - 1).hp * exp(-i / sr / d); o[0][i] = n; o[1][i] = n * .8 + (r() - .5) * .2 * exp(-i / sr / d); } return finish(o, sr); }],
  mCrash: [44100, 1, (sr) => { const r = rng(741), o = st(2.6, sr), h = new Svf(sr).set(3600, .6), h2 = new Svf(sr).set(3900, .6); for (let i = 0; i < o[0].length; i++) { const t = i / sr, e = exp(-t / .55) + .6 * exp(-t / .03); o[0][i] = h.run(r() * 2 - 1).hp * e; o[1][i] = h2.run(r() * 2 - 1).hp * e; } for (let i = 0; i < 24; i++) modal(o, sr, 0, [[2300 + r() * 8000, .03, .3 + r() * .5]], 1, r() * 1.6 - .8); return finish(o, sr, .9, .4); }],
  // a short string section stroke, A3
  mStr: [32000, 1, (sr) => { const r = rng(751), o = st(.5, sr), F = [new Svf(sr), new Svf(sr)], V = []; for (let i = 0; i < 9; i++) V.push([r(), 220 * (i % 3 === 2 ? 2 : 1) * (1 + (r() - .5) * .014), r() * 1.6 - .8, i % 3 === 2 ? .4 : 1]); for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 16 === 0) F.forEach((f) => f.set(650 + 3300 * exp(-t / .07), .9)); let l = 0, q = 0; for (const v of V) { v[0] = (v[0] + v[1] / sr) % 1; const s = (v[0] * 2 - 1) * v[3]; l += s * (1 - max(0, v[2])); q += s * (1 + min(0, v[2])); } const e = min(1, t / .006) * (exp(-t / .13)); o[0][i] = F[0].run(l + (r() - .5) * 1.2 * exp(-t / .02)).lp * e; o[1][i] = F[1].run(q).lp * e; } return finish(o, sr); }],
  // low brass, D3, two and a half seconds
  mBrass: [32000, 1, (sr) => { const r = rng(761), o = st(2.4, sr), F = [new Svf(sr), new Svf(sr)], V = []; for (let i = 0; i < 7; i++) V.push([r(), 146.83 * (i > 4 ? .5 : 1) * (1 + (r() - .5) * .009), r() * 1.4 - .7]); for (let i = 0; i < o[0].length; i++) { const t = i / sr, e = sm(0, .06, t) * (1 - sm(1.5, 2.4, t)) * (.72 + .28 * exp(-t / .2)); if (i % 32 === 0) F.forEach((f) => f.set(260 + 2100 * e * e * (.65 + .35 * exp(-t / .3)), 1)); let l = 0, q = 0; const vb = 1 + .004 * sin(t * 32) * sm(.4, .9, t); for (const v of V) { v[0] = (v[0] + v[1] * vb / sr) % 1; const s = v[0] * 2 - 1; l += s * (1 - max(0, v[2])); q += s * (1 + min(0, v[2])); } o[0][i] = tanh(F[0].run(l).lp * .5) * e; o[1][i] = tanh(F[1].run(q).lp * .5) * e; } return finish(o, sr); }],
  // a dark choir on "ah", A3, one bar and its breath
  mChoir: [24000, 1, (sr) => { const r = rng(771), o = st(2.6, sr), V = []; for (let i = 0; i < 6; i++) V.push({ p: (i % 3 === 0 ? .5 : 1) * (1 + (r() - .5) * .012), v: .5, pan: r() * 1.6 - .8, fs: i % 3 === 0 ? .9 : 1.02 + r() * .06 }); throat(o, sr, V, (t) => ({ f: 220 * (1 + .006 * sin(t * 33)), a: sm(0, .22, t) * (1 - sm(1.7, 2.6, t)), br: .16, rough: .06, am: 5, F: [640, 1050, 2600], q: 5 }), r, .8); return finish(o, sr); }],
  mBass: [32000, 1, (sr) => { const o = st(.5, sr), l = new Svf(sr); let a = 0, b = .3; for (let i = 0; i < o[0].length; i++) { const t = i / sr; if (i % 16 === 0) l.set(140 + 1500 * exp(-t / .06), 1.6); a = (a + 73.42 / sr) % 1; b = (b + 73.9 / sr) % 1; const y = tanh(l.run((a * 2 - 1) + (b < .5 ? .6 : -.6)).lp * 1.4 + sin(TAU * a) * .6) * min(1, t / .003) * exp(-t / .16); o[0][i] = o[1][i] = y; } return finish(o, sr); }],
};
K.BELL = [330, 784, 1760];

const RAW = {};
const raw = K.raw = (name, v = 0) => { const id = name + v; return RAW[id] || (RAW[id] = M[name][2](M[name][0], v)); };
/* compute everything in small idle steps, long before it is needed */
K.warm = function (names = Object.keys(M)) {
  const q = names.flatMap((n) => Array.from({ length: M[n][1] }, (_, v) => [n, v])), idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 24);
  (function next() { const j = q.shift(); if (!j) return; raw(j[0], j[1]); idle(next); })();
};

/* ---------- the mixing desk ---------- */
// the room of each world: seconds, brightness, distance of the first echo, amount
const ROOMS = { island: [1.3, 3200, .012, .16], tunnel: [3.4, 2600, .03, .42], void: [3.2, 1900, .045, .3], nichts: [4.6, 5200, .03, .4], waffe: [1.8, 3600, .02, .22] };
function impulse(ctx, [sec, bright, pre]) {
  const sr = ctx.sampleRate, n = floor(sec * sr), b = ctx.createBuffer(2, n, sr), r = rng(5);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = floor(pre * sr); i < n; i++) { const t = i / n, k = 1 - exp(-TAU * bright * pow(.12, t) / sr); l += ((r() * 2 - 1) - l) * k; d[i] = l * exp(-t * 6.2) * min(1, (i / sr - pre) / .02 + .1); } for (let e = 0; e < 7; e++) d[floor((pre * .4 + r() * .07) * sr)] += (r() - .5) * .7; }
  let s = 0; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) s += d[i] * d[i]; } const g = 1 / Math.sqrt(s / 2); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= g; } return b;
}
K.create = function (ctx) {
  const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  // out: everything -> glue compressor -> limiter
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12; lim.connect(ctx.destination);
  const glue = ctx.createDynamicsCompressor(); glue.threshold.value = -20; glue.knee.value = 14; glue.ratio.value = 2.6; glue.attack.value = .012; glue.release.value = .22; glue.connect(G(.7, lim)); // the compressor adds loudness by itself, this takes it back
  const master = G(.8, glue), bus = { sfx: G(1, master), gun: G(.8, master), amb: G(1, master), music: G(1, master) };
  const send = G(1), halls = {}; let room = null;
  const E = {
    ctx, master, bus, send, spot: null, loops: {},
    // change of world: the old hall rings out while the new one takes over
    space(name) {
      if (room === name || !ROOMS[name]) return; const t = ctx.currentTime;
      if (room) { halls[room].i.gain.setTargetAtTime(0, t, .15); } room = name;
      if (!halls[name]) { const c = ctx.createConvolver(); c.normalize = false; c.buffer = impulse(ctx, ROOMS[name]); const i = G(0, c), o = G(ROOMS[name][3], master); c.connect(o); send.connect(i); halls[name] = { i, o }; }
      halls[name].i.gain.setTargetAtTime(1, t, .1);
    },
    buffer(name, v = 0) { const id = name + v; let b = E.b[id]; if (!b) { const d = raw(name, v), sr = M[name][0]; b = E.b[id] = ctx.createBuffer(2, d[0].length, sr); b.getChannelData(0).set(d[0]); b.getChannelData(1).set(d[1]); } return b; },
    b: {}, last: {},
    // never the same variant twice in a row
    pick(name) { const n = M[name][1]; if (n < 2) return 0; let v = floor(random() * n); if (v === E.last[name]) v = (v + 1) % n; E.last[name] = v; return v; },
    /* play one sound. o: vol, rate, t (delay), when (absolute), pan, far 0..1 (dull and wet), rev (send), bus, v (variant), cut (lowpass), dur, att */
    play(name, o = {}) {
      const s = ctx.createBufferSource(); s.buffer = E.buffer(name, o.v === undefined ? E.pick(name) : o.v); s.playbackRate.value = o.rate || 1;
      const t = o.when || ctx.currentTime + (o.t || 0), sp = o.spot === undefined ? E.spot : o.spot, vol = (o.vol === undefined ? 1 : o.vol) * (sp ? sp.k : 1), far = max(o.far || 0, sp ? sp.far : 0), pan = clamp((o.pan || 0) + (sp ? sp.pan : 0), -1, 1);
      if (vol < .002) return null; let n = s; const g = G(vol);
      const cut = min(o.cut || 2e4, far > .02 ? 17000 * pow(.055, far) : 2e4); if (cut < 16000) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = .5; n.connect(f); n = f; }
      n.connect(g); if (o.att) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + o.att); }
      let out = g; if (abs(pan) > .02 && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
      out.connect(bus[o.bus || 'sfx']); const w = (o.rev === undefined ? .35 : o.rev) + far * .5; if (w > .01) { const r = G(w, send); out.connect(r); }
      s.start(t); if (o.dur) { g.gain.setTargetAtTime(0, t + o.dur * .55, o.dur * .22); s.stop(t + o.dur * 1.8); } return { s, g };
    },
    // a loop with a level: set(v, rate, cutoff); it starts and stops itself
    loop(name, b = 'amb', rev = .12) {
      const L = E.loops[name] || (E.loops[name] = { v: 0, s: null,
        set(v, rate = 1, cut = 18000, k = .15) {
          const t = ctx.currentTime; if (v > .0008) { if (!L.s) { L.s = ctx.createBufferSource(); L.s.buffer = E.buffer(name); L.s.loop = true; L.f = ctx.createBiquadFilter(); L.f.type = 'lowpass'; L.f.frequency.value = cut; L.g = G(0, bus[b]); L.s.playbackRate.value = rate; L.s.connect(L.f); L.f.connect(L.g); L.g.connect(G(rev, send)); L.s.start(); } L.idle = 0; }
          if (!L.s) return; if (abs(v - L.v) > .0005 || rate !== L.r || cut !== L.c) { L.g.gain.setTargetAtTime(v, t, k); L.s.playbackRate.setTargetAtTime(rate, t, k * .6); L.f.frequency.setTargetAtTime(cut, t, k); L.v = v; L.r = rate; L.c = cut; }
          if (v <= .0008) { L.idle = L.idle || t; if (t - L.idle > 1.5) { L.s.stop(); L.g.disconnect(); L.s = null; L.idle = 0; L.v = 0; } }
        } }); return L;
    },
    // the music steps back for a moment when something big happens
    duck(k = .5, sec = .6) { const g = bus.music.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(k, t, .02); g.setTargetAtTime(1, t + .12, sec / 2.5); },
    // moving air: two bands of noise that travel from one side to the other
    whoosh(sec, f1, f2, vol, o = {}) {
      const t0 = ctx.currentTime + (o.t || 0), sp = o.spot === undefined ? E.spot : o.spot, k = vol * (sp ? sp.k : 1); if (k < .002) return; const g = G(0), dir = random() < .5 ? -1 : 1;
      for (const [m, a, q] of [[1, 1, 1.2], [.42, .8, .8], [2.3, .25, 2]]) { const s = ctx.createBufferSource(); s.buffer = E.noise; s.loop = true; s.playbackRate.value = .8 + random() * .3; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(min(15000, f1 * m), t0); f.frequency.exponentialRampToValueAtTime(clamp(f2 * m, 30, 15000), t0 + sec); const h = G(a * 1.9, g); s.connect(f); f.connect(h); s.start(t0, random() * 2); s.stop(t0 + sec + .1); }
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(k * .35, t0 + sec * .25); g.gain.linearRampToValueAtTime(k, t0 + sec * .52); g.gain.exponentialRampToValueAtTime(max(1e-4, k * .02), t0 + sec); g.gain.linearRampToValueAtTime(0, t0 + sec + .08);
      let out = g; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(), c = sp ? sp.pan : 0; p.pan.setValueAtTime(clamp(c - dir * .55, -1, 1), t0); p.pan.linearRampToValueAtTime(clamp(c + dir * .55, -1, 1), t0 + sec); g.connect(p); out = p; }
      out.connect(bus.sfx); out.connect(G(.35, send));
    },
    // a note: bells above, warm glass for long low ones, a sub with an audible overtone below
    note(f, dur, vol, o = {}) { let v = 0; K.BELL.forEach((b, i) => { if (abs(Math.log(f / b)) < abs(Math.log(f / K.BELL[v]))) v = i; }); return E.play('bell', Object.assign({ v, rate: f / K.BELL[v], vol: vol * 1.7, dur, rev: .55, pan: random() * .5 - .25 }, o)); },
    tone({ t = 0, f = 440, f2 = null, dur = .2, type = 'sine', vol = .3, att = .006, bus: b = 'sfx', rev = .25, pan = 0 }) {
      const sp = E.spot, k = vol * (sp ? sp.k : 1), t0 = ctx.currentTime + t; if (k < .001) return; const g = G(0); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(k, t0 + att); g.gain.exponentialRampToValueAtTime(max(1e-5, k * .001), t0 + dur); g.gain.linearRampToValueAtTime(0, t0 + dur + .02);
      const low = f < 130 && type === 'sine', saw = type === 'sawtooth' || type === 'square', mk = (m, a, d) => { const o = ctx.createOscillator(); o.type = type; o.detune.value = d; o.frequency.setValueAtTime(f * m, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2 * m, t0 + dur); o.connect(G(a, dst)); o.start(t0); o.stop(t0 + dur + .05); };
      let dst = g; if (saw) { dst = ctx.createBiquadFilter(); dst.type = 'lowpass'; dst.Q.value = .8; dst.frequency.setValueAtTime(min(9000, max(f, f2 || f) * 6 + 300), t0); dst.connect(g); }
      mk(1, saw ? .6 : 1, 0); if (low) { mk(2, .32, 0); mk(3, .12, 0); } else if (saw) { mk(1, .5, 9); mk(1, .5, -8); }
      let out = g; const pn = clamp(pan + (sp ? sp.pan : 0), -1, 1); if (abs(pn) > .02 && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pn; g.connect(p); out = p; } out.connect(bus[b]); if (rev) out.connect(G(rev, send));
    },
    burst({ t = 0, dur = .15, type = 'bandpass', f = 3000, f2 = null, q = 2, vol = .4, att = .005, rev = .25 }) {
      const sp = E.spot, k = vol * (sp ? sp.k : 1), t0 = ctx.currentTime + t; if (k < .001) return; const s = ctx.createBufferSource(); s.buffer = E.noise; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); fl.Q.value = q;
      const g = G(0); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(k, t0 + att); g.gain.exponentialRampToValueAtTime(max(1e-5, k * .001), t0 + dur); g.gain.linearRampToValueAtTime(0, t0 + dur + .02); s.connect(fl); fl.connect(g); let out = g; if (sp && abs(sp.pan) > .02 && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = sp.pan; g.connect(p); out = p; } out.connect(bus.sfx); if (rev) out.connect(G(rev, send)); s.start(t0, random() * 2); s.stop(t0 + dur + .05);
    },
  };
  // shared noise, slightly darkened, stereo
  { const n = floor(ctx.sampleRate * 4), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = random() * 2 - 1; } E.noise = b; }
  E.gun = gunVoice(E); return E;
};

/* ---------- the weapon as an instrument ---------- */
function gunVoice(E) {
  let n = 0;
  return {
    // one coin. k: spin 0..1, own: your weapon (close, dry) or somebody else's
    shot(o = {}) { const { vol = 1, k = 0, own = true, accent = false, spot } = o; n++; const up = [0, .012, -.008, .018][n % 4]; if (accent) { E.play('shotX', { vol: .8 * vol, bus: 'gun', rev: .3, spot }); return; } E.play('shot', { vol: (own ? .62 : .5) * vol * (1 - k * .16), rate: (own ? .97 : 1.04) + k * .07 + up + (random() - .5) * .025, bus: 'gun', rev: own ? .16 : .3, dur: k > .5 ? .3 : 0, spot }); },
    impact(vol = 1, o = {}) { E.play('impact', Object.assign({ vol: .5 * vol, rate: .92 + random() * .18, bus: 'gun', rev: .35 }, o)); },
    hit(v = 1) { E.play('hit', { vol: .16 * v, rate: 1 + random() * .06, bus: 'gun', rev: 0, spot: null }); },
    clink(v = 1, o = {}) { E.play('clink', Object.assign({ vol: .13 * v, rate: .92 + random() * .2, pan: .25, bus: 'gun', rev: .4 }, o)); },
    // the drum: speed is pitch, so running up and running down come for free
    spin(k) { E.loop('spin', 'gun', .08).set(k > .004 ? .025 + .12 * k : 0, .22 + .86 * k, 900 + 6500 * k, .06); },
    build() { E.play('build', { vol: .55, bus: 'gun', rev: .4 }); }, ready() { E.play('ready', { vol: .6, bus: 'gun', rev: .4 }); },
    // the barrel cools down after a long salvo
    cool(v = 1) { E.burst({ dur: 1.4, type: 'highpass', f: 5200, f2: 2600, q: .6, vol: .05 * v, att: .12, rev: .3 }); for (let i = 0; i < 4; i++) E.play('clink', { t: .25 + i * .22 + random() * .15, vol: .012 * v, rate: 1.5 + random() * .4, bus: 'gun' }); },
  };
}

/* ---------- battle music: 146 BPM, D minor. 16 bars (A A' B B'), five layers that follow the fight ---------- */
const n2f = (m) => 440 * pow(2, (m - 69) / 12);
// per bar: bass, triad
const BARS = [[38, [50, 53, 57]], [34, [50, 53, 58]], [36, [48, 52, 55]], [33, [49, 52, 57]], [38, [50, 53, 57]], [34, [50, 53, 58]], [41, [48, 53, 57]], [33, [49, 52, 57]],
  [43, [50, 55, 58]], [38, [50, 53, 57]], [39, [51, 55, 58]], [33, [49, 52, 57]], [43, [50, 55, 58]], [34, [50, 53, 58]], [40, [52, 55, 58]], [33, [49, 52, 57]]];
// the theme of the unknown: [step, length in sixteenths, midi]
const THEME = [[0, 6, 69], [6, 2, 70], [8, 8, 69], [16, 6, 65], [22, 2, 67], [24, 8, 65], [32, 6, 67], [38, 2, 69], [40, 8, 64], [48, 12, 61], [60, 4, 64],
  [64, 6, 69], [70, 2, 70], [72, 8, 74], [80, 6, 72], [86, 2, 70], [88, 8, 69], [96, 8, 72], [104, 8, 69], [112, 8, 73], [120, 8, 76],
  [128, 12, 74], [140, 4, 70], [144, 12, 69], [156, 4, 65], [160, 12, 67], [172, 4, 70], [176, 16, 73], [192, 8, 74], [200, 8, 79], [208, 8, 77], [216, 8, 74], [224, 8, 76], [232, 8, 70], [240, 14, 73]];
K.STEP = 60 / 146 / 4;
K.music = function (E) {
  const ctx = E.ctx, g = ctx.createGain(); g.gain.value = 0;
  // less mud below, more presence where strings and brass speak, so that it stays clear behind the fight
  const eq = [['lowshelf', 130, -4.5], ['peaking', 2400, 6.5], ['highshelf', 7000, 1.5]].map(([y, f, d]) => { const b = ctx.createBiquadFilter(); b.type = y; b.frequency.value = f; b.gain.value = d; b.Q.value = .55; return b; }); g.connect(eq[0]); eq[0].connect(eq[1]); eq[1].connect(eq[2]); eq[2].connect(E.bus.music); const wet = ctx.createGain(); wet.gain.value = .3; g.connect(wet); wet.connect(E.send);
  const S = K.STEP, P = (name, when, vol, rate = 1, o = {}) => { const s = ctx.createBufferSource(); s.buffer = E.buffer(name, o.v || 0); s.playbackRate.value = rate; const a = ctx.createGain(); a.gain.setValueAtTime(vol, when); if (o.dur) a.gain.setTargetAtTime(0, when + o.dur, o.rel || .05); s.connect(a); let out = a; if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; a.connect(p); out = p; } if (o.cut) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cut; out.connect(f); out = f; } out.connect(g); s.start(when); if (o.dur) s.stop(when + o.dur + (o.rel || .05) * 7); };
  const mus = { g, next: ctx.currentTime + .08, step: 0, level: 1,
    /* level 0: cut scene (drums far away, choir), 1: the face, 2: the dragon, 3: the giant (a whole tone higher, full choir) */
    at(t, s) {
      const L = mus.level, b = floor(s / 16) % 16, q = s % 16, tr = L >= 3 ? 2 : 0, [bs, ch] = BARS[b], F = (m) => n2f(m + tr), hu = (random() - .5) * .006, intro = s < 16 && L < 2, last = b % 4 === 3, sec = floor(b / 4);
      if (q === 0) { ch.forEach((m, i) => P('mChoir', t, (L === 0 ? .2 : L === 1 ? .1 : L === 2 ? .13 : .19), F(m + (L >= 3 && i === 0 ? 12 : 0)) / 220, { dur: S * 15, rel: .25, pan: (i - 1) * .5 })); }
      if (L === 0) { if (q === 0 || q === 10) P('mTaiko', t, .5, 1, { v: q ? 1 : 0, cut: 700 }); if (q % 4 === 0) P('mStr', t, .13, F(ch[(q / 4) % 3]) / 220, { cut: 1600 }); return; }
      if (q === 0 && b % 8 === 0) P('mCrash', t, .24, 1, { pan: .3 });
      // drums
      if (q === 0 || q === 8 || (q === 10 && b % 2) || (last && q === 14) || (L >= 3 && (q === 6 || q === 3))) P('mKick', t, q % 8 ? .5 : .66);
      if (!intro && (q === 4 || q === 12)) P('mSnare', t + hu, .4, 1, { v: b % 2 }); if (last && q > 12) P('mSnare', t, .16 + .07 * (q - 12), 1.05);
      if (!intro && (q % 2 === 0 || L >= 2)) { const op = q % 4 === 2; P('mHat', t + hu, (op ? .12 : q % 2 ? .035 : .07), .97 + random() * .06, { v: op ? 1 : 0, pan: q % 4 ? .35 : -.2 }); }
      if (L >= 2 && [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1][q]) P('mTaiko', t + hu, q % 8 === 0 ? .4 : .26, .96 + random() * .06, { v: q < 6 ? 0 : q < 12 ? 1 : 2, pan: q % 3 ? .4 : -.4 });
      // bass and the running strings
      if ([1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1][q]) P('mBass', t, .3, F(bs + (q === 6 || q === 14 ? 12 : 0)) / 73.42, { dur: S * .9 });
      if (!intro) { const pat = [0, 2, 1, 2, 0, 2, 1, 2][q >> 1], oct = sec % 2 ? 12 : 0; if (q % 2 === 0 || L >= 2) P('mStr', t + hu, (q % 4 === 0 ? .19 : .12) * (L >= 2 ? 1 : .85), F((q % 2 ? ch[0] : ch[pat]) + oct + (L >= 3 && q % 4 === 0 ? 12 : 0)) / 220, { pan: q % 4 < 2 ? -.35 : .35, dur: S * 1.6 }); }
      // brass: stabs on the bar, the theme in A' and B (always against the giant)
      if (q === 0) ch.forEach((m, i) => P('mBrass', t, i ? .07 : .12, F(m - 12) / 146.83, { dur: sec === 0 ? S * 3 : S * 6, rel: .1, pan: (i - 1) * .4 }));
      if (sec > 0 || L >= 3) for (const [a, d, m] of THEME) if (a === s % 256) { P('mBrass', t, .17, F(m - (L >= 2 ? 0 : 12)) / 146.83, { dur: S * d * .85, rel: .08 }); if (L >= 3) P('mChoir', t, .15, F(m) / 220, { dur: S * d, rel: .15 }); P('mStr', t, .15, F(m + 12) / 220, { dur: S * 3 }); }
    },
    tick() { while (mus.next < ctx.currentTime + .18) { if (mus.next < ctx.currentTime - .5) mus.next = ctx.currentTime + .05; mus.at(mus.next, mus.step); mus.step++; mus.next += S; } },
  }; return mus;
};
window.KLANG = K;
})();
