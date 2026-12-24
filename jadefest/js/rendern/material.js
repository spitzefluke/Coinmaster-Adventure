// Ein Material für alle Bauteile: Farbe, Material und Leuchten kommen je Bauteil als Instanz-Wert.
// Muster (Holz, Stein, Ziegel, Laub …) sind den Roblox-Materialien nachempfunden.
import * as THREE from 'three';

// Kennzahl im Shader · Roblox-Material (für den Export) · Reflectance
export const MATERIAL = {
  glatt: { id: 0, rbx: 'SmoothPlastic' },
  holz: { id: 1, rbx: 'Wood' },
  bretter: { id: 2, rbx: 'WoodPlanks' },
  fels: { id: 3, rbx: 'Slate' },
  gras: { id: 4, rbx: 'Grass' },
  laub: { id: 5, rbx: 'LeafyGrass' },
  pflaster: { id: 6, rbx: 'Cobblestone' },
  marmor: { id: 7, rbx: 'Marble' },
  metall: { id: 8, rbx: 'Metal' },
  neon: { id: 9, rbx: 'Neon' },
  glas: { id: 10, rbx: 'Glass' },
  stoff: { id: 11, rbx: 'Fabric' },
  sand: { id: 12, rbx: 'Sand' },
  ziegel: { id: 13, rbx: 'Slate' },
  papier: { id: 14, rbx: 'Neon' },
  platten: { id: 15, rbx: 'Pavement' },
  jade: { id: 16, rbx: 'Glass', refl: 0.12 },
  gold: { id: 17, rbx: 'Foil', refl: 0.2 },
  lack: { id: 18, rbx: 'SmoothPlastic', refl: 0.08 },
  erde: { id: 19, rbx: 'Ground' },
  putz: { id: 20, rbx: 'Plaster' },
  wolke: { id: 21, rbx: 'SmoothPlastic' },
  mauer: { id: 22, rbx: 'Brick' },
  geist: { id: 23, rbx: 'ForceField' },
  wasser: { id: 24, rbx: 'Glass' },
  schnee: { id: 25, rbx: 'Snow' },
};

// Kachelbares Rauschbild: R = weiches Rauschen, G = feines Korn, B = Zellen (Pflaster, Blätter), A = Zellkante
export function rauschbild(n = 256) {
  const d = new Uint8Array(n * n * 4);
  const h = (x, y, s) => { let v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const val = (x, y, p, s) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const m = (a) => ((a % p) + p) % p;
    const a = h(m(xi), m(yi), s), b = h(m(xi + 1), m(yi), s), c = h(m(xi), m(yi + 1), s), e = h(m(xi + 1), m(yi + 1), s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v;
  };
  const Z = 16;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, u = x / n, v = y / n;
    let f = 0, a = 0.5; for (let o = 0; o < 5; o++) { const p = 4 << o; f += a * val(u * p, v * p, p, o + 1); a *= 0.5; }
    const g = 0.6 * val(u * 64, v * 64, 64, 9) + 0.4 * val(u * 128, v * 128, 128, 10);
    let d1 = 9, d2 = 9, id = 0;
    const cx = Math.floor(u * Z), cy = Math.floor(v * Z);
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const X = (cx + k + Z) % Z, Y = (cy + j + Z) % Z;
      const px = cx + k + 0.18 + 0.64 * h(X, Y, 21), py = cy + j + 0.18 + 0.64 * h(X, Y, 22);
      const q = Math.hypot(u * Z - px, v * Z - py);
      if (q < d1) { d2 = d1; d1 = q; id = h(X, Y, 23); } else if (q < d2) d2 = q;
    }
    d[i] = f * 255; d[i + 1] = g * 255; d[i + 2] = id * 255; d[i + 3] = Math.min(1, (d2 - d1) * 1.6) * 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

export const uniforms = {
  uZeit: { value: 0 }, uRauschen: { value: null },
  uSonne: { value: new THREE.Vector3(0, 1, 0) }, uLicht: { value: new THREE.Color() }, uOben: { value: new THREE.Color() }, uUnten: { value: new THREE.Color() },
  uZenit: { value: new THREE.Color() }, uMitte: { value: new THREE.Color() }, uHorizont: { value: new THREE.Color() }, uGlut: { value: new THREE.Color() },
  uNebel: { value: new THREE.Color() }, uDichte: { value: 0.001 }, uSonneWest: { value: new THREE.Vector3(-0.92, 0.2, -0.37).normalize() },
  uSchatten: { value: null }, uSchattenM: { value: new THREE.Matrix4() }, uSchattenAn: { value: 1 }, uSchattenTexel: { value: 1 / 2048 },
  uLichtA: { value: null }, uLichtB: { value: null }, uLichtRaum: { value: new THREE.Vector4(-170, -300, 340, 520) },
  uAo: { value: null }, uGruppen: { value: new Float32Array(32).fill(1) },
  uGeist: { value: 0 }, uNah: { value: 1 },
};

// Gemeinsame Funktionen: Himmelsfarbe, Nebel, Schatten, Laternenlicht
export const GEMEINSAM = /* glsl */`
uniform float uZeit, uDichte, uSchattenAn, uSchattenTexel, uGeist, uNah;
uniform sampler2D uRauschen, uLichtA, uLichtB, uAo;
uniform vec3 uSonne, uLicht, uOben, uUnten, uZenit, uMitte, uHorizont, uGlut, uNebel, uSonneWest;
uniform vec4 uLichtRaum;
vec3 himmelGrob(vec3 d) {
  float y = clamp(d.y, -0.15, 1.);
  vec3 c = mix(uHorizont, uMitte, smoothstep(-0.02, 0.22, y));
  c = mix(c, uZenit, smoothstep(0.12, 0.72, y));
  float s = max(dot(normalize(vec3(d.x, d.y * .6, d.z)), uSonneWest), 0.);
  c += uGlut * (pow(s, 5.) * .38 + pow(s, 24.) * .55) * (1. - smoothstep(.0, .75, y));
  return c;
}
vec3 mitNebel(vec3 col, vec3 w) {
  vec3 d = w - cameraPosition; float l = length(d); vec3 r = d / max(l, .001);
  float b = .012, y0 = -14.;
  float f = uDichte * 1.7 * exp(-(cameraPosition.y - y0) * b) * (abs(r.y) < .002 ? l : (1. - exp(-l * r.y * b)) / (r.y * b));
  f += uDichte * .55 * l;
  float a = 1. - exp(-max(f, 0.));
  float s = pow(max(dot(r, uSonneWest), 0.), 6.);
  vec3 fern = mix(uNebel, himmelGrob(vec3(r.x, max(r.y, .03), r.z)), .45) + uGlut * s * .3;
  return mix(col, fern, a);
}
`;
const SCHATTEN = /* glsl */`
uniform highp sampler2DShadow uSchatten;
uniform mat4 uSchattenM;
float schatten(vec3 w, vec3 n, float rau) {
  if (uSchattenAn < .5) return 1.;
  vec4 q = uSchattenM * vec4(w + n * .12, 1.); vec3 p = q.xyz / q.w;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. || p.z > 1.) return 1.;
  float rand = min(min(p.x, 1. - p.x), min(p.y, 1. - p.y));
  p.z -= .0006;
  float s = 0., t = uSchattenTexel * 1.35;
  float an = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831;
  mat2 R = mat2(cos(an), sin(an), -sin(an), cos(an));
#if STUFE >= 2
  const vec2 P[8] = vec2[8](vec2(-.33,-.94), vec2(.95,-.29), vec2(-.77,.41), vec2(.34,.86), vec2(.2,-.2), vec2(-.2,.1), vec2(-.9,-.3), vec2(.6,.35));
  for (int i = 0; i < 8; i++) s += texture(uSchatten, vec3(p.xy + R * P[i] * t * 1.5, p.z));
  s /= 8.;
#else
  s = (texture(uSchatten, vec3(p.xy + R * vec2(t, 0.), p.z)) + texture(uSchatten, vec3(p.xy + R * vec2(-t, 0.), p.z))) * .5;
#endif
  return mix(1., s, smoothstep(0., .06, rand));
}
vec3 laternen(vec3 w, vec3 n, float weich) {
  vec2 uv = (w.xz - uLichtRaum.xy) / uLichtRaum.zw;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return vec3(0.);
  vec4 a = texture(uLichtA, uv); if (a.a < .0005) return vec3(0.);
  vec4 b = texture(uLichtB, uv);
  vec3 L = b.xyz / max(b.a, 1e-4) - w; float d2 = dot(L, L);
  float nl = dot(n, L / sqrt(d2 + .5));
  nl = mix(max(nl, 0.), nl * .5 + .5, weich);
  float hoch = 1. / (1. + L.y * L.y / 60.);
  return a.rgb * (nl * .9 + .1) * hoch;
}
`;

const VERT = /* glsl */`
attribute vec4 iA;
varying vec3 vW, vN, vL, vNL, vC;
flat varying vec3 vS;
flat varying vec4 vA;
uniform float uZeit;
uniform float uGruppen[32];
void main() {
  mat4 im = instanceMatrix;
  vec3 s = vec3(length(im[0].xyz), length(im[1].xyz), length(im[2].xyz));
  vS = s; vL = position * s; vNL = normal; vA = iA; vC = instanceColor;
  int grp = int(iA.x / 64. + .001); vA.x = iA.x - float(grp) * 64.; if (grp > 0) vA.y *= uGruppen[grp - 1];
  vec4 w = im * vec4(position, 1.);
  vec3 n = normalize(mat3(im) * (normal / max(s * s, vec3(1e-8))));
  int m = int(vA.x + .5);
  if (m == 5) { // Laub: Wind und unruhige Oberfläche
    float g = sin(w.x * 1.7 + w.y * 1.1 + iA.w * 9.) * cos(w.z * 1.9 + w.y * 1.3) + .5 * sin(w.y * 3.1 + w.x * 2.3 + w.z * 2.9);
    w.xyz += n * g * .035 * min(s.y, 9.);
    float v = uZeit * .9 + w.x * .06 + w.z * .05;
    w.x += (sin(v) + .4 * sin(v * 2.7)) * .16; w.z += cos(v * .8) * .1;
  }
  vN = n; vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */`
varying vec3 vW, vN, vL, vNL, vC;
flat varying vec3 vS;
flat varying vec4 vA;
${GEMEINSAM}
${SCHATTEN}
float ggx(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.1416 * d * d); }
void main() {
  int m = int(vA.x + .5);
  float t = vA.z, seed = vA.w;
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN);
  float fern = length(cameraPosition - vW);
  vec3 an = abs(vNL);
  vec3 h = vS * .5;
  vec2 uv; // Fläche in Studs
  vec3 T, B; // Achsen der Fläche in Weltkoordinaten (für Rillen)
  vec3 rx = normalize(vec3(1., 0., 0.)), ry, rz;
  uv = an.x > an.y && an.x > an.z ? vL.zy : an.y > an.z ? vL.xz : vL.xy;
  vec2 us = uv + seed * vec2(37.1, 61.7);
#ifdef BLOCK
  // Kanten leicht gebrochen: fängt Licht wie eine echte Fase
  vec3 e = h - abs(vL);
  float r = min(.13, min(min(vS.x, vS.y), vS.z) * .22), px = fwidth(length(vW - cameraPosition)) + fern * .0012;
  float kante = 0.;
  if (r > .012 && px < r * 1.5) {
    vec3 q = clamp(1. - e / r, 0., 1.) * (1. - an) * sign(vL);
    vec3 dl = q * .75; kante = max(max(abs(q.x), abs(q.y)), abs(q.z));
    mat3 M = mat3(dFdx(vW), dFdy(vW), N);
    // lokale Achsen aus der Ableitung von vL wären ungenau: Drehung über vAchse
    N = normalize(N + vAchsen() * dl);
  }
#endif
  vec3 al = vC; float rau = .72, met = 0., glanz = .35, durch = 0.; vec3 em = vec3(0.);
  vec4 q1; float n1, n2;
  if (m == 0) { al *= .985 + .03 * texture(uRauschen, us * .11).r; rau = .6; }
  else if (m == 1 || m == 2) {
    // Maserung entlang der längsten Kante
    vec2 g = an.x > .5 ? vL.zy : an.y > .5 ? vL.xz : vL.xy; vec2 gs = an.x > .5 ? vS.zy : an.y > .5 ? vS.xz : vS.xy;
    if (gs.y > gs.x) g = g.yx;
    g += seed * vec2(17.3, 9.1);
    n1 = texture(uRauschen, vec2(g.x * .035, g.y * .55)).r; n2 = texture(uRauschen, vec2(g.x * .09, g.y * 1.9)).g;
    al *= .74 + .36 * n1 + .16 * n2;
    if (m == 2) { float b = 1.15, f = fract(g.y / b), k = floor(g.y / b); al *= .86 + .22 * fract(sin(k * 12.98 + seed * 4.) * 437.5); float l = smoothstep(.0, .05, f) * smoothstep(1., .95, f); al *= mix(.45, 1., mix(1., l, exp(-fern * .012))); }
    rau = .68; glanz = .3;
  }
  else if (m == 3 || m == 22) {
    vec2 g = an.y > .5 ? vW.xz : us;
    n1 = texture(uRauschen, g * .055).r; n2 = texture(uRauschen, g * .21).g;
    al *= .7 + .42 * n1 + .2 * n2;
    if (m == 22) { // Bruchsteinmauer
      vec4 z = texture(uRauschen, (an.y > .5 ? vW.xz : vec2(us.x, us.y * 1.35)) * .021);
      al *= .72 + .5 * z.b; float f = smoothstep(.03, .2, z.a); al *= mix(.42, 1., f); N = normalize(N + (z.a - .5) * .18 * vec3(0., 1., 0.));
    }
    rau = .86; glanz = .2;
  }
  else if (m == 4) {
    vec2 g = vW.xz; n1 = texture(uRauschen, g * .012).r; n2 = texture(uRauschen, g * .16).g; float n3 = texture(uRauschen, vec2(g.x * .5, g.y * .32)).r;
    al = mix(al * .8, al * 1.22, smoothstep(.3, .72, n1)); al *= .74 + .3 * n2 + .26 * n3;
    al = mix(al, al * vec3(1.16, 1.06, .72), smoothstep(.5, .8, texture(uRauschen, g * .031 + .4).r) * .6);
    if (an.y < .5) al *= .72;
    N = normalize(N + vec3(n2 - .5, 0., n3 - .5) * .25 * exp(-fern * .02));
    rau = .95; glanz = .12; durch = .25;
  }
  else if (m == 5) {
    vec3 a2 = abs(N); vec2 g = a2.y > a2.x && a2.y > a2.z ? vW.xz : a2.x > a2.z ? vW.zy : vW.xy;
    vec4 z = texture(uRauschen, g * .46 + seed), z2 = texture(uRauschen, g * .21 + seed * 2.); float gr = texture(uRauschen, g * .035 + seed).r;
    float nahe = exp(-fern * .016), weit = exp(-fern * .006);
    al *= (1. + (z.b - .5) * .34 * nahe) * (1. + (z2.b - .5) * .26 * weit) * (.88 + .24 * gr);
    al = mix(al * .68, al * 1.12, smoothstep(-.8, .75, N.y + (gr - .5) * .7 + (z2.b - .5) * .3 * weit));
    N = normalize(N + (vec3(z.b, z2.b, fract(z.b * 7.)) - .5) * .5 * nahe + (gr - .5) * .4);
    rau = .9; glanz = .1; durch = .75;
  }
  else if (m == 6 || m == 15) {
    vec2 g = an.y > .5 ? vW.xz : us; float sk = m == 15 ? .0165 : .034;
    vec4 z = texture(uRauschen, g * sk); float f = smoothstep(.02, .16, z.a);
    n2 = texture(uRauschen, g * .19).g;
    al *= (.78 + .4 * z.b) * (.86 + .24 * n2); al *= mix(1., mix(.5, 1., f), exp(-fern * .007) * .85 + .15);
    vec2 gr = vec2(dFdx(z.a), dFdy(z.a)); rau = .74; glanz = .32;
  }
  else if (m == 7) { n1 = texture(uRauschen, us * .035).r; float a = abs(sin((us.x + us.y) * .35 + n1 * 9.)); al *= .84 + .2 * smoothstep(.0, .35, a); rau = .32; glanz = .6; }
  else if (m == 8) { n1 = texture(uRauschen, us * vec2(.04, .7)).g; al *= .86 + .22 * n1; met = .85; rau = .36 + .1 * n1; glanz = 1.; }
  else if (m == 9) { em = al * 3. * vA.y; al *= mix(.85, .2, min(vA.y, 1.)); }
  else if (m == 10) { rau = .08; glanz = 1.; al *= .9; }
  else if (m == 11) { n1 = texture(uRauschen, us * .75).g; float w = sin(us.x * 26.) * sin(us.y * 26.); al *= .86 + .2 * n1 + .05 * w * exp(-fern * .08); rau = .95; glanz = .08; durch = .35; }
  else if (m == 12 || m == 19) {
    vec2 g = vW.xz; n1 = texture(uRauschen, g * .03).r; n2 = texture(uRauschen, g * .3).g; al *= .74 + .3 * n1 + .22 * n2;
    if (m == 12 && vA.y > .5) { float a = length(vL.xz), w = sin((vA.y > 1.5 ? vL.z : a) * 5.2); al *= .92 + .1 * w * exp(-fern * .02); N = normalize(N + vec3(w * .22, 0., w * .1) * exp(-fern * .025)); }
    rau = .95; glanz = .1;
  }
  else if (m == 13) {
    // Dachfläche: Ziegelreihen quer zum Gefälle, die runden Rippen sind eigene Bauteile
    float nah = exp(-fern * .009); vec2 g = us;
#ifdef BLOCK
    float rei = fract(vL.z * .8); al *= mix(1., .7 + .36 * smoothstep(.0, .3, rei), nah);
#endif
    al *= .8 + .34 * texture(uRauschen, g * .07).r + .12 * (texture(uRauschen, g * .31).g - .5);
    rau = .5; glanz = .5;
  }
  else if (m == 14) {
    float an2 = vA.y, f = pow(max(dot(N, V), 0.), .7);
    #ifdef ZYL
    float rip = .84 + .16 * smoothstep(-.4, .6, sin(vL.x * 11.));
#else
    float rip = .84 + .16 * smoothstep(-.4, .6, sin(vL.y * 11.));
#endif
    em = al * an2 * (.35 + 1.5 * f) * rip; em += al * al * an2 * .5; al *= mix(.9, .35, min(an2, 1.)); rau = .8; glanz = .1; durch = .6;
  }
  else if (m == 16) {
    n1 = texture(uRauschen, us * .06).r; float fr = pow(1. - max(dot(N, V), 0.), 2.2);
    al *= .62 + .6 * n1; em = al * (.18 + .55 * fr) * (.6 + vA.y); rau = .16; glanz = 1.; durch = .5;
  }
  else if (m == 17) { met = 1.; rau = .3; glanz = 1.; n1 = texture(uRauschen, us * .12).r; al *= .84 + .26 * n1; em = al * .05; }
  else if (m == 18) { rau = .24; glanz = .85; al *= .94 + .1 * texture(uRauschen, us * .05).r; }
  else if (m == 20) { n1 = texture(uRauschen, us * .05).r; al *= .86 + .2 * n1; al *= mix(.82, 1., smoothstep(-h.y, -h.y + 2.2, vL.y)); rau = .95; glanz = .08; }
  else if (m == 21) { durch = 1.; rau = 1.; glanz = 0.; al = vec3(1.); N = normalize(N + (texture(uRauschen, vW.xz * .006 + vW.y * .004).rgb - .5) * .9); }
  else if (m == 23) { float fr = pow(1. - abs(dot(N, V)), 1.6), l = .5 + .5 * sin(vW.y * 2.6 - uZeit * 2.4 + seed * 9.); em = al * (.25 + 1.9 * fr) * (.7 + .5 * l) * (.7 + vA.y); al = vec3(0.); t = 1. - (1. - t) * clamp(.16 + fr * .9, 0., 1.); }
  else if (m == 25) { n1 = texture(uRauschen, vW.xz * .004).r; al *= .9 + .16 * n1; durch = .3; }

  // Licht
  float ao = 1.;
  vec2 auv = (vW.xz - uLichtRaum.xy) / uLichtRaum.zw;
  if (auv.x > 0. && auv.x < 1. && auv.y > 0. && auv.y < 1.) {
    vec2 b = texture(uAo, auv).rg; // r = Verdeckung am Boden, g = Bodenhöhe / 64
    ao = 1. - b.r * .62 * exp(-abs(vW.y - (b.g * 80. - 16.)) * .55) ;
  }
  float nl = dot(N, uSonne), sch = (nl > -.4 || durch > 0.) ? schatten(vW, N, rau) : 0.;
  if (m == 21) sch = 1.;
  float dif = mix(max(nl, 0.), pow(nl * .5 + .5, 1.6), durch * .8);
  if (durch > .3) { float hin = pow(max(dot(-V, uSonne), 0.), 3.); dif += hin * durch * .45; }
  vec3 amb = mix(uUnten, uOben, N.y * .5 + .5) * (.62 + .38 * max(N.y, 0.));
  amb += uHorizont * max(dot(N, vec3(uSonneWest.x, 0.05, uSonneWest.z)), 0.) * .26;
  amb *= ao;
  vec3 lat = laternen(vW, N, max(durch, .25)) * mix(ao, 1., .5);
  vec3 F0 = mix(vec3(.04), al, met), diff = al * (1. - met);
  vec3 col = diff * (uLicht * dif * sch * .3183 * 1.45 + amb * .62 + lat * .55);
  // Glanz: Sonne, Himmel und Laternen
  vec3 H = normalize(V + uSonne); float nv = max(dot(N, V), 0.), fr = pow(1. - nv, 5.);
  float sp = ggx(max(dot(N, H), 0.), max(rau * rau, .02)) * .25 * glanz;
  col += uLicht * F0 * min(sp, 14.) * max(nl, 0.) * sch;
  vec3 R = reflect(-V, N); vec3 refl = R.y > 0. ? himmelGrob(R) : mix(himmelGrob(vec3(R.x, .02, R.z)), uUnten * .55, min(-R.y * 3., 1.));
  vec3 F = F0 + (1. - F0) * fr * (1. - rau) * .8;
  col += refl * F * glanz * mix(ao, 1., .4) * (met > .5 ? 1.05 : .8);
  col += lat * F0 * glanz * (met > .5 ? 1.2 : .35);
#ifdef BLOCK
  col += (diff * .35 + .02) * kante * (uLicht * sch * .12 + amb * .35 + lat * .3) * (m == 4 || m == 21 || m == 14 ? 0. : 1.);
#endif
  if (m == 21) { col = mix(uNebel, uHorizont, .35) * (.52 + .5 * smoothstep(-.6, .9, N.y)) + uLicht * pow(max(nl * .5 + .5, 0.), 2.) * .17 + uGlut * pow(max(dot(-V, uSonneWest), 0.), 4.) * .25; }
  col += em;
  if (uGeist > 0.) { float g = dot(col, vec3(.3, .55, .15)); col = mix(col, vec3(.42, .2, .78) * g * 1.25 + vec3(.012, .004, .03), uGeist * (m == 9 && vA.y > 1.4 ? .2 : 1.)); }
  col = mitNebel(col, vW);
  float alpha = 1. - t;
  if (m == 10) alpha = clamp(alpha + fr * .5, 0., 1.);
  gl_FragColor = vec4(col, alpha);
}`;

// Lokale Achsen eines Blocks in Weltkoordinaten: aus der Instanz-Matrix, als 3 flache Varyings
const ACHSEN_V = `flat varying vec3 vX, vY, vZ;`;
export function bauteilMaterial({ form, durchsichtig = false, stufe = 2 }) {
  const def = { STUFE: stufe };
  if (form === 'b') def.BLOCK = 1; if (form === 'w') def.KEIL = 1; if (form === 'z') def.ZYL = 1;
  const v = form === 'b' ? VERT.replace('uniform float uZeit;', ACHSEN_V + '\nuniform float uZeit;').replace('vS = s;', 'vS = s; vX = im[0].xyz / s.x; vY = im[1].xyz / s.y; vZ = im[2].xyz / s.z;') : VERT;
  const f = form === 'b' ? FRAG.replace('float ggx(', ACHSEN_V + '\nmat3 vAchsen() { return mat3(vX, vY, vZ); }\nfloat ggx(').replace('mat3 M = mat3(dFdx(vW), dFdy(vW), N);\n', '').replace(/\n.*lokale Achsen aus der Ableitung.*\n/, '\n') : FRAG;
  return new THREE.ShaderMaterial({
    vertexShader: v, fragmentShader: f, uniforms, defines: def,
    transparent: durchsichtig, depthWrite: !durchsichtig, side: THREE.FrontSide,
  });
}

// Tiefe für die Schattenkarte
export const tiefenMaterial = () => new THREE.ShaderMaterial({
  vertexShader: `attribute vec4 iA; void main() { gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }`,
  fragmentShader: `void main() { gl_FragColor = vec4(1.); }`,
  side: THREE.DoubleSide, colorWrite: false,
});
