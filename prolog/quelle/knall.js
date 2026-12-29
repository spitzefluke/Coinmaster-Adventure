// Was beim Zerspringen durch das Labor fliegt: Funken, Druckwelle, Staub und Papier.
import * as THREE from 'three';
import { V, U, mat, glut, dunst, mix, klemm, weich, zufall } from './kern.js';

// Funkenstoß aus der Mitte: Striche entlang der Flugbahn. uE Zeit seit dem Knall (läuft in der Zeitlupe langsam), uHe Helligkeit
export function funkenstoss(n = 1500, weite = 5.2) {
  const R = zufall(33), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = R(); const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; const u = { uE: { value: 0 }, uHe: { value: 1 }, uZe: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aR;uniform float uE,uZe;varying vec2 q;varying float vA;varying float vH;vec3 bahn(float e){float c=aR.y*2.-1.,w=aR.x*6.2832,k=sqrt(1.-c*c);vec3 d=vec3(cos(w)*k,c*.85+.15,sin(w)*k);float v=(.35+${weite.toFixed(1)}*pow(aR.z,1.7));vec3 p=d*v*(1.-exp(-e*(1.0+.9*aR.w)));p.y-=.22*e*e;return p+.02*vec3(sin(uZe*2.+aR.x*50.),sin(uZe*2.3+aR.y*50.),0.);}
      void main(){float e=uE;vec3 p=bahn(e),p2=bahn(max(e-(.030+.05*aR.w)*(1.+e*.6),0.));vec4 A=modelViewMatrix*vec4(p,1.),B=modelViewMatrix*vec4(p2,1.);vec2 r=normalize(A.xy/-A.z-B.xy/-B.z+1e-5);vec2 s=vec2(-r.y,r.x);vec4 m=mix(B,A,position.y+.5);float w=(.0035+.005*aR.w);m.xy+=s*position.x*w;q=position.xy;float l=.55+1.6*aR.x;vA=smoothstep(l,l*.35,e)*smoothstep(.0,.02,e)*smoothstep(.35,.9,-A.z);vH=exp(-e*1.3);gl_Position=projectionMatrix*m;}`,
    fragmentShader: 'uniform float uHe;varying vec2 q;varying float vA;varying float vH;void main(){float k=smoothstep(.5,.05,abs(q.x))*smoothstep(-.5,.45,q.y);gl_FragColor=vec4(mix(vec3(3.4,.85,.10),vec3(9.,5.2,2.),vH)*k*vA*uHe,1.);}' })); m.frustumCulled = false; m.userData.u = u; return m;
}
// Druckwelle: durchsichtige Kugel, nur am Rand sichtbar, mit dünnem hellem Saum
export function druckwelle() { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), glut('float k=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW)));float n=.7+.6*fbm3(vO*5.+uT*.2);c=vec4(vec3(1.,.66,.30)*(pow(k,7.)*1.5*n+smoothstep(.955,.985,k)*1.6)+vec3(.35,.55,.9)*pow(k,14.)*.8,uHe);', { uHe: { value: 0 } })); m.userData.u = m.material.uniforms; return m; }
// Staubring am Boden: mehrere Lagen übereinander, damit er Höhe bekommt
export function staubring(weite = 6.2) {
  const g = new THREE.Group(), u = { uR: { value: 0 }, uHe: { value: 0 } }; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(weite * 2, weite * 2).rotateX(-Math.PI / 2), dunst(`float r=length(vO.xz),a=atan(vO.x,vO.z);vec2 q=vO.xz*1.4;float n=fbm2(q+vec2(uT*.05,${i}.*1.7)+fbm2(q*2.3)*.6);float d=(r-uR)/(.22+.13*uR);float k=exp(-d*d)*step(0.,1.)+.35*smoothstep(uR,uR*.4,r)*exp(-uR*.4);c=vec4(mix(vec3(.26,.15,.075),vec3(.95,.58,.24),smoothstep(3.6,.4,r))*(.45+n),k*smoothstep(${(0.30 + i * 0.05).toFixed(2)},${(0.62 + i * 0.05).toFixed(2)},n)*${(0.55 - i * 0.07).toFixed(2)}*uHe*smoothstep(${weite.toFixed(1)},${(weite * 0.8).toFixed(1)},r));`, u)); m.position.y = 0.05 + i * 0.09; m.renderOrder = 5 + i; g.add(m); } g.userData.u = u; return g;
}
// Lose Blätter: L Startpunkte, mitte Ursprung des Knalls. setze(e, z): e Zeit seit dem Knall, z laufende Zeit
export class Blaetter {
  constructor(L, mitte) {
    const n = L.length, R = zufall(8); this.L = L.map((p) => ({ p, r: [R(), R(), R(), R()], a: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), d: V(p.x - mitte.x, 0, p.z - mitte.z).normalize().applyAxisAngle(V(0, 1, 0), (R() - 0.5) * 2.2) })); this.u = { uZe: { value: 0 } }; const g = new THREE.PlaneGeometry(0.21, 0.29, 8, 10);
    this.w = new THREE.InstancedMesh(g, mat({ color: '#a8905f', roughness: 0.9, side: THREE.DoubleSide }, { u: this.u, vkopf: 'uniform float uZe;', vnorm: '{float s=instanceMatrix[3].x*3.;float a=position.y*9.+s+uZe*1.4;objectNormal=normalize(vec3(-.35*cos(position.x*11.+s),-.42*cos(a),1.));}', vert: '{float s=instanceMatrix[3].x*3.;transformed.z+=.045*sin(position.y*9.+s+uZe*1.4)+.028*sin(position.x*11.+s);}', farbe: 'vec2 bq=vO.xy;float zl=step(.55,fract(bq.y*52.))*step(.32,n2(vec2(bq.x*90.+vIn.x*7.,floor(bq.y*52.)+vIn.z*9.)))*step(abs(bq.x),.085)*step(abs(bq.y),.12);diffuseColor.rgb*=(.62+.6*fbm2(bq*14.+vIn.xz))*(1.-.62*zl);' }), n); this.w.frustumCulled = false; this.w.castShadow = true;
  }
  setze(e, z) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(); this.u.uZe.value = z; this.L.forEach(({ p, r, a, d }, i) => { const v = Math.max(0, e - 0.05 - 0.12 * r[3]), s = 1 - Math.exp(-v * 1.3), o = p.clone().addScaledVector(d, (0.5 + 1.9 * r[0]) * s); o.y += (0.6 + 2.6 * r[1]) * s - 0.10 * z * (0.4 + r[2]) * s + 0.10 * Math.sin(z * 0.9 + r[2] * 9) * s; o.x += 0.14 * Math.sin(z * 0.7 + r[0] * 9) * s; o.z += 0.14 * Math.cos(z * 0.6 + r[1] * 9) * s; const l = Math.hypot(o.x, o.z); if (l > 5.7) { o.x *= 5.7 / l; o.z *= 5.7 / l; } o.y = Math.max(o.y, 0.03); q.setFromAxisAngle(a, (r[0] * 6 + 7 * s * (r[1] - 0.2) + z * 0.5 * (r[2] - 0.3)) * klemm(v * 6)); if (v <= 0) q.setFromAxisAngle(V(1, 0, 0), -Math.PI / 2); this.w.setMatrixAt(i, m.compose(o, q, V(1, 1, 1))); }); this.w.instanceMatrix.needsUpdate = true;
  }
}
