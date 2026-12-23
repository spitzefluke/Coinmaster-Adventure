// Weltraum: Heimatplanet, die Welten des Spiels und Ströme aus Münzen.
import * as THREE from 'three';
import { V, C, U, mat, glut, mix, zufall, himmel } from './kern.js';
import { schwarm, staub, Unendlich } from './muenze.js';

function planet(r, art, f, seed) {
  const g = new THREE.Group();
  const farbe = { erde: `float k=fbm3(q*2.1)+.25*fbm3(q*9.)-.12;float ld=smoothstep(.485,.51,k);vec3 la=mix(vec3(.20,.16,.05),vec3(.36,.24,.12),smoothstep(.5,.68,k));la=mix(la,vec3(.75),smoothstep(.68,.75,k+abs(q.y)*.12));vec3 c0=mix(vec3(.012,.05,.085),la,ld);float wo=smoothstep(.48,.72,fbm3(q*3.4+fbm3(q*5.)*.9));diffuseColor.rgb=mix(c0,vec3(.86),wo*.85);`,
    fels: `float k=fbm3(q*2.6);float d=fbm3(q*9.);diffuseColor.rgb=mix(A,B,smoothstep(.3,.65,k))*(.55+.8*d);`, gas: `float k=fbm3(vec3(q.x*.7,q.y*7.+.6*fbm3(q*4.),q.z*.7));diffuseColor.rgb=mix(A,B,smoothstep(.3,.68,k))*(.8+.35*fbm3(vec3(q.x,q.y*22.,q.z)));`, lava: `float k=abs(fbm3(q*3.4)-.47);diffuseColor.rgb=A*(.4+fbm3(q*8.));float gl=smoothstep(.05,.0,k);` }[art];
  const v = (c) => { const x = C(c); return `vec3(${x.r.toFixed(3)},${x.g.toFixed(3)},${x.b.toFixed(3)})`; };
  const m = mat({ color: '#fff', roughness: art === 'erde' ? 0.7 : 0.9, envMapIntensity: 0.05 }, { farbe: `vec3 q=normalize(vO)+${seed.toFixed(1)};vec3 A=${v(f[0])},B=${v(f[1])};${farbe}`, licht: art === 'lava' ? 'totalEmissiveRadiance+=vec3(3.2,.65,.08)*gl;' : '', hoehe: art === 'gas' ? undefined : `${(r * 0.03).toFixed(3)}*fbm3(q*7.)*smoothstep(.12,.4,dot(normal,normalize(vViewPosition)))` });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), m));
  const a = new THREE.Mesh(new THREE.SphereGeometry(r * 1.035, 96, 64), glut('vec3 e=normalize(cameraPosition-vW);float k=dot(vN,e);float s=smoothstep(-.25,.6,dot(vN,uSun));c=vec4(uAt*pow(1.-max(k,0.),3.2)*smoothstep(0.,.22,k)*s*2.6,1.);', { uAt: { value: V(...C(f[2]).toArray()) } }, { side: THREE.FrontSide })); g.add(a); return g;
}
export class All {
  constructor() {
    const s = this.s = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(40, 1920 / 816, 0.5, 20000); s.add(himmel());
    const l = this.l = new THREE.DirectionalLight('#ffe6c4', 4.2); s.add(l); s.add(new THREE.HemisphereLight('#4f78a8', '#3a2410', 0.35)); s.environmentIntensity = 1.15;
    this.erde = planet(900, 'erde', ['#000', '#000', '#5fb4ff'], 3); this.erde.position.set(0, -1330, 0); s.add(this.erde);
    this.welten = [['lava', 62, ['#3a1a14', '#000', '#ff6a2a'], [-330, 190, -520]], ['fels', 48, ['#9fd4e6', '#eafaff', '#9fe0ff'], [300, 330, -640]], ['gas', 120, ['#1c5fa8', '#5fc0d8', '#5fc8ff'], [620, 120, -900]], ['fels', 30, ['#8c8a86', '#cfcac0', '#a0a0a0'], [120, 60, -260]], ['gas', 74, ['#d884a8', '#f6d3b0', '#ffb0c8'], [-640, 420, -1000]], ['fels', 40, ['#2f5a2a', '#8f9a3a', '#a8e08a'], [-150, 420, -760]]].map(([a, r, f, p], i) => { const q = planet(r, a, f, i * 3.7 + 1); q.position.set(...p); s.add(q); return q; });
    this.strom = schwarm('strom', 5200, 2.1, { seed: 21, seg: 26, dreh: 2.2, glut: 0.10 }); this.stromS = staub('strom', 420000, 0.62, 0.42, 5); s.add(this.strom, this.stromS);
    this.gal = schwarm('galaxie', 9000, 1.25, { seed: 9, seg: 18, dreh: 1.3, glut: 0.16 }); this.galS = staub('galaxie', 1000000, 0.42, 0.46, 8); this.g = new THREE.Group(); this.g.add(this.gal, this.galS); s.add(this.g);
    this.kern = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), glut('float r=length(vUv-.5)*2.;c=vec4(vec3(1.,.66,.28)*(exp(-r*7.)*1.3+exp(-r*2.6)*.25)*smoothstep(1.,.6,r),1.);')); this.g.add(this.kern);
    this.held = schwarm('galaxie', 1, 1, { seed: 2, seg: 64, dreh: 0, nah: 1, glut: 0.05 }); // einzelne Münze fürs Schlussbild
  }
  licht() { U.uHor.value.setRGB(0.004, 0.008, 0.016); U.uZen.value.setRGB(0.002, 0.004, 0.010); U.uSunC.value.setRGB(1.6, 1.2, 0.8); U.uSun.value.set(-0.75, 0.42, 0.35).normalize(); U.uFogD.value = 0; U.uStar.value = 1.15; U.uCloud.value = 0; U.uNeb.value = 0.85; U.uPl.value.set(0.55, 0.42, -1).normalize(); U.uPlR.value = 0.17; U.uPlL.value.set(-0.8, 0.45, 0.5).normalize(); U.uPlA.value = 1; this.l.position.copy(U.uSun.value).multiplyScalar(100); }
}
