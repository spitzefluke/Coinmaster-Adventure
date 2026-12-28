// Himmelskuppel, Sterne, Wolkenbänke und Wolkenmeer. Mond, Berg und Inseln sind Bauteile der Welt.
import * as THREE from 'three';
import { uniforms, GEMEINSAM } from './material.js';

export function himmel() {
  const g = new THREE.Group();
  const u = { ...uniforms, uSterne: { value: 0 }, uMondR: { value: new THREE.Vector3(0, .3, -1).normalize() }, uMond: { value: 0 } };
  const kuppel = new THREE.Mesh(new THREE.SphereGeometry(3200, 40, 24), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vR; void main() { vR = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vR; ${GEMEINSAM} uniform float uSterne, uMond; uniform vec3 uMondR;
      float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      void main() {
        vec3 d = normalize(vR); vec3 c = himmelGrob(d);
        // Sonnenscheibe hinter dünnem Dunst
        float s = max(dot(d, uSonneWest), 0.); float tag = 1. - uSterne;
        c += uGlut * (smoothstep(.9991, .9996, s) * 9. + pow(s, 260.) * 1.6 + pow(s, 40.) * .35) * tag * tag;
        // Mondhof
        float m = max(dot(d, uMondR), 0.); c += vec3(.42, .62, .82) * (pow(m, 90.) * .5 + pow(m, 14.) * .16) * uMond;
        // Sterne
        if (uSterne > .01 && d.y > .02) {
          vec3 q = d * 150.; vec3 i = floor(q), f = fract(q) - .5; float r = h3(i);
          if (r > .965) { float gl = .6 + .4 * sin(uZeit * (1. + r * 3.) + r * 90.); float st = smoothstep(.22, .0, length(f + (vec3(h3(i + 1.), h3(i + 2.), h3(i + 3.)) - .5) * .5)); c += mix(vec3(.75, .85, 1.), vec3(1., .86, .7), h3(i + 5.)) * st * gl * (.6 + 5. * pow(h3(i + 7.), 7.)) * uSterne * smoothstep(.02, .3, d.y); }
          float band = exp(-pow(dot(d, normalize(vec3(.5, .45, .74))) * 3.2, 2.)); float w = texture2D(uRauschen, d.xz * .55 + d.y * .3).r; c += vec3(.16, .17, .34) * band * smoothstep(.35, .85, w) * uSterne * .7;
        }
        // Wolkenbänke in Schichten, unten angestrahlt
        if (d.y > -.02) {
          float az = atan(d.x, -d.z);
          vec2 p = vec2(az * 1.05, d.y * 3.4);
          float n = texture2D(uRauschen, p * vec2(.62, .9) + vec2(uZeit * .0006, 0.)).r * .62 + texture2D(uRauschen, p * vec2(1.9, 2.8) - vec2(uZeit * .0011, .3)).r * .3 + texture2D(uRauschen, p * 5.7).g * .08;
          float maske = smoothstep(.0, .07, d.y) * (1. - smoothstep(.2, .62, d.y));
          float w = smoothstep(.5, .72, n) * maske; float rand = smoothstep(.5, .6, n) * (1. - smoothstep(.6, .78, n));
          float zur = pow(s, 3.);
          vec3 wf = mix(uMitte * .92 + uHorizont * .16, uHorizont * 1.05, zur * .7 + .1) + uGlut * zur * .5; wf = mix(wf, uZenit * 1.25 + vec3(.03, .04, .07), uSterne * .7);
          c = mix(c, wf, w * .62); c += (uGlut * zur * 1.4 + uHorizont * .12 + vec3(.3, .45, .6) * pow(m, 8.) * uMond * .8) * rand * maske * .5;
          // feine Federwolken
          float f2 = texture2D(uRauschen, vec2(az * .5 + d.y, d.y * 5.) * .8).r; c += (uHorizont * .1 + uGlut * zur * .2) * smoothstep(.55, .9, f2) * smoothstep(.2, .4, d.y) * (1. - smoothstep(.55, .95, d.y));
        }
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  kuppel.frustumCulled = false; kuppel.renderOrder = -10; g.add(kuppel);

  // Wolkenmeer: drei Lagen übereinander
  const lagen = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(2600, 64), new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uLage: { value: i } }, transparent: true, depthWrite: i === 0,
      vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vW; uniform float uLage; ${GEMEINSAM}
        void main() {
          vec2 p = vW.xz; vec2 wi = vec2(uZeit * .0011, uZeit * .0004) * (1. + uLage * .5);
          float n = texture2D(uRauschen, p * .00042 + wi).r * .6 + texture2D(uRauschen, p * .0016 - wi * 1.6 + uLage * .37).r * .3 + texture2D(uRauschen, p * .007 + wi * 3.).r * .1;
          float n2 = texture2D(uRauschen, (p + uSonneWest.xz * 60.) * .00042 + wi).r * .6 + texture2D(uRauschen, (p + uSonneWest.xz * 60.) * .0016 - wi * 1.6 + uLage * .37).r * .3 + .05;
          vec3 V = normalize(vW - cameraPosition); float s = pow(max(dot(normalize(vec3(V.x, 0., V.z)), normalize(vec3(uSonneWest.x, 0., uSonneWest.z))), 0.), 4.);
          float lic = clamp((n - n2) * 3.4 + .5, 0., 1.);
          vec3 c = mix(uUnten * .5 + uZenit * .22, uHorizont * .82 + uMitte * .2, lic * .85) + uGlut * s * lic * .8;
          float a = uLage < .5 ? 1. : smoothstep(.46 + uLage * .035, .66, n) * .85;
          c = mitNebel(c, vW); gl_FragColor = vec4(c, a);
        }`,
    }));
    m.rotation.x = -Math.PI / 2; m.position.y = -74 + i * 9; m.renderOrder = -5 + i; m.frustumCulled = false; g.add(m); lagen.push(m);
  }
  g.userData.u = u;
  return g;
}
