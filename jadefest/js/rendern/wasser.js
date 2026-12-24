// Fluss, Teiche und Wasserfälle. In Roblox füllt der Installer dieselben Verläufe mit echtem Terrain-Wasser.
import * as THREE from 'three';
import { uniforms, GEMEINSAM } from './material.js';

const VS = `attribute vec4 fl; varying vec3 vW; varying vec4 vF; varying vec3 vN; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vF = fl; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
// fl: xy = Fließrichtung · Tempo, z = Lage quer (-1…1), w = halbe Breite in Studs
const flaeche = () => new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, vertexShader: VS,
  fragmentShader: `varying vec3 vW; varying vec4 vF; varying vec3 vN; ${GEMEINSAM}
  float hoehe(vec2 p) { return texture2D(uRauschen, p * .045).r * .6 + texture2D(uRauschen, p * .13 + .3).r * .3 + texture2D(uRauschen, p * .31).g * .1; }
  void main() {
    vec2 f = vF.xy; float t0 = fract(uZeit * .16), t1 = fract(uZeit * .16 + .5), k = abs(t0 * 2. - 1.);
    vec2 p = vW.xz; vec2 a = p - f * t0 * 6., b = p - f * t1 * 6. + 17.3; float e = .35;
    float h = mix(hoehe(a), hoehe(b), k), hx = mix(hoehe(a + vec2(e, 0.)), hoehe(b + vec2(e, 0.)), k), hz = mix(hoehe(a + vec2(0., e)), hoehe(b + vec2(0., e)), k);
    vec3 N = normalize(vec3(-(hx - h) * 1.15, 1., -(hz - h) * 1.15));
    vec3 V = normalize(cameraPosition - vW); float nv = max(dot(N, V), 0.02), fr = .03 + .97 * pow(1. - nv, 4.);
    vec2 ku = (vW.xz - uLichtRaum.xy) / uLichtRaum.zw; float rand = vF.w < 0. ? (1. - abs(vF.z)) * -vF.w : ku.x > 0. && ku.x < 1. && ku.y > 0. && ku.y < 1. ? texture2D(uAo, ku).b * 12. : 12.; // Abstand zum Ufer in Studs
    vec3 R = reflect(-V, N); R.y = abs(R.y);
    vec3 tief = mix(vec3(.01, .16, .2), vec3(.06, .42, .4), exp(-rand * .3) * .8 + (h - .5) * .5) * (uOben * .7 + uLicht * .2 + .03);
    vec3 sp = himmelGrob(R) * vec3(.72, .86, .95); vec3 col = mix(tief, sp, fr * .72);
    vec3 H = normalize(V + uSonne); float g = pow(max(dot(N, H), 0.), 420.) * 9. + pow(max(dot(N, H), 0.), 60.) * .3; col += uLicht * g;
    // Laternen spiegeln sich als Lichtstreifen zum Betrachter hin
    vec3 st = vec3(0.); vec2 z = -normalize(V.xz + 1e-4); for (int i = 1; i <= 6; i++) { vec2 q = vW.xz + z * float(i) * 2.6 + N.xz * 9.; vec2 u = (q - uLichtRaum.xy) / uLichtRaum.zw; st += texture2D(uLichtA, u).rgb * (1. - float(i) / 8.); }
    col += st * (.1 + .5 * fr) * .42;
    // Schaum am Ufer
    float sch = smoothstep(.62, .75, h + exp(-rand * 1.6) * .42) * smoothstep(2.4, .0, rand); col = mix(col, (uOben * .9 + uLicht * .4 + st * .2) * .8, sch * .7);
    col = mix(col, vec3(.42, .2, .78) * dot(col, vec3(.4)), uGeist);
    gl_FragColor = vec4(mitNebel(col, vW), clamp(.66 + fr * .4 + sch * .3, 0., 1.));
  }`,
});
const vorhang = () => new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VS,
  fragmentShader: `varying vec3 vW; varying vec4 vF; varying vec3 vN; ${GEMEINSAM}
  void main() {
    float x = vF.z * vF.w, y = vF.x; vec2 p = vec2(x * .09, y * .018 + uZeit * .62);
    float n = texture2D(uRauschen, p).r * .6 + texture2D(uRauschen, p * vec2(2.6, 1.7) + vec2(.2, uZeit * .3)).r * .4;
    float s = smoothstep(.42, .74, n), r = smoothstep(1., .72, abs(vF.z) + (n - .5) * .5);
    vec3 c = mix(uOben * .5 + vec3(.02, .1, .11), (uOben * .8 + uLicht * .45 + .1), s); c += uGlut * .06;
    c = mix(c, vec3(.42, .2, .78) * dot(c, vec3(.4)), uGeist);
    gl_FragColor = vec4(mitNebel(c, vW), (.5 + .45 * s) * r * smoothstep(0., .04, vF.y) );
  }`,
});

export function wasserNetze(plan) {
  const g = new THREE.Group(), F = flaeche(), W = vorhang();
  const netz = (pos, fl, idx, m) => {
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('fl', new THREE.Float32BufferAttribute(fl, 4));
    b.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); b.setIndex(idx);
    const n = new THREE.Mesh(b, m); n.renderOrder = 4; g.add(n);
  };
  for (const w of plan.wasser || []) {
    const pos = [], fl = [], idx = [];
    if (w.art === 'fluss') {
      const P = kurve(w.punkte, 6), Q = 6;
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
        for (let q = 0; q <= Q; q++) { const u = q / Q * 2 - 1; pos.push(p[0] + nx * u * p[2] / 2, w.y, p[1] + nz * u * p[2] / 2); const v = w.tempo * (1 - .55 * u * u); fl.push(dx / l * v, dz / l * v, u, p[2] / 2); }
        if (i) for (let q = 0; q < Q; q++) { const o = (i - 1) * (Q + 1) + q; idx.push(o, o + 1, o + Q + 1, o + 1, o + Q + 2, o + Q + 1); }
      });
      netz(pos, fl, idx, F);
    } else if (w.art === 'teich') {
      const n = 48; pos.push(w.x, w.y, w.z); fl.push(.12, .05, 0, -Math.min(w.rx, w.rz));
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pos.push(w.x + Math.cos(a) * w.rx, w.y, w.z + Math.sin(a) * w.rz); fl.push(.12, .05, 1, -Math.min(w.rx, w.rz)); if (i) idx.push(0, i + 1, i); }
      netz(pos, fl, idx, F);
    } else if (w.art === 'fall') {
      // Vorhang: von oben leicht nach vorne gebogen; fl.x = Weg nach unten, fl.y = 0…1 vom unteren Rand
      const n = 10, c = Math.cos(w.ry * Math.PI / 180), s = Math.sin(w.ry * Math.PI / 180);
      for (let i = 0; i <= n; i++) for (let q = 0; q <= 4; q++) {
        const t = i / n, u = q / 4 * 2 - 1, vor = w.vor * (1 - Math.pow(1 - t, 2)), y = w.y1 + (w.y0 - w.y1) * Math.pow(t, 1.25);
        const lx = u * w.b / 2 * (1 + t * .12); pos.push(w.x + lx * c + vor * s, y, w.z - lx * s + vor * c); fl.push(w.y1 - y, 1 - t, u, w.b / 2);
        if (i && q) { const o = i * 5 + q; idx.push(o - 6, o - 1, o, o - 6, o, o - 5); }
      }
      netz(pos, fl, idx, W);
    }
  }
  return g;
}
// Weiche Kurve (Catmull-Rom) durch [x, z, breite]
export function kurve(P, n) {
  const r = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; r.push([0, 1, 2].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
  }
  r.push(P[P.length - 1].slice()); return r;
}
