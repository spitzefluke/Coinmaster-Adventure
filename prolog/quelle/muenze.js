// Die Unendlichkeits-Münze und die kleinen Münzen, in die sie zerspringt.
import * as THREE from 'three';
import { V, C, U, mat, GL, zufall, klemm } from './kern.js';

export const acht = (u, a = 1) => { const s = Math.sin(u), c = Math.cos(u), n = 1 + s * s * 0.72; return [a * 1.0 * c / n * 1.0, a * 1.06 * s * c / n]; }; // liegende Acht
const GOLD = { color: '#ffb83d', metalness: 1, roughness: 0.24, envMapIntensity: 1.25 };

// Band entlang der Acht, mit erhabenem Rand, vertieftem Feld und geriffelter Kante. Breite 2 (x von −1 bis 1)
export function achtGeometrie(N = 900, breite = 0.17, dicke = 0.075) {
  const pr = []; const w = breite, d = dicke; // Querschnitt (quer, hoch), umlaufend
  const ob = [[-w, 0], [-w, d * 0.8], [-w * 0.95, d * 0.98], [-w * 0.86, d], [-w * 0.77, d * 0.98], [-w * 0.71, d * 0.8], [-w * 0.67, d * 0.62], [-w * 0.35, d * 0.60], [0, d * 0.60], [w * 0.35, d * 0.60], [w * 0.67, d * 0.62], [w * 0.71, d * 0.8], [w * 0.77, d * 0.98], [w * 0.86, d], [w * 0.95, d * 0.98], [w, d * 0.8]];
  for (const q of ob) pr.push(q); for (const q of ob) pr.push([-q[0], -q[1]]); pr.push(pr[0]);
  const M = pr.length, pos = new Float32Array((N + 1) * M * 3), uv = new Float32Array((N + 1) * M * 2), idx = []; let o = 0, q = 0, len = 0, vor = null;
  for (let i = 0; i <= N; i++) {
    const u = i / N * Math.PI * 2 + Math.PI / 2, e = 1e-3, p = acht(u), p2 = acht(u + e), p1 = acht(u - e); let tx = p2[0] - p1[0], ty = p2[1] - p1[1]; const l = Math.hypot(tx, ty); tx /= l; ty /= l; if (vor) len += Math.hypot(p[0] - vor[0], p[1] - vor[1]); vor = p;
    const kr = Math.exp(-Math.pow(p[0] / 0.26, 2)), z = Math.sin(u) > 0 ? 0.062 * kr : -0.062 * kr; // Überkreuzung: ein Strang liegt oben
    const rif = Math.sin(i * Math.PI) ; const zahn = (i % 6 < 3) ? 1 : 0.972;
    for (let j = 0; j < M; j++) { const a = pr[j][0] * (Math.abs(pr[j][0]) > w * 0.94 ? zahn : 1); pos[o++] = p[0] - ty * a; pos[o++] = p[1] + tx * a; pos[o++] = pr[j][1] + z; uv[q++] = len; uv[q++] = pr[j][0] / w * (j < 16 ? 1 : -1); }
    if (i < N) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export class Unendlich {
  constructor() {
    this.u = { uRiss: { value: 0 }, uGluh: { value: 0 }, uScan: { value: -9 } };
    const m = mat({ ...GOLD, side: THREE.DoubleSide }, {
      u: this.u, vkopf: 'varying vec2 vUu;', vert: 'vUu=uv;',
      kopf: `uniform float uRiss,uGluh,uScan;varying vec2 vUu;
        float rel(vec2 p){float a=abs(p.y);if(a>.68)return 0.;float s=fract(p.x*7.6)-.5;float r=length(vec2(s*.80,p.y*.95));float m=0.;
          m=max(m,smoothstep(.27,.24,r)*smoothstep(.17,.20,r));m=max(m,smoothstep(.11,.07,r));
          float k=abs(fract(p.x*7.6+.5)-.5);m=max(m,smoothstep(.06,.03,abs(k*1.5-abs(p.y)*.55))*step(a,.56)*step(k,.22));m=max(m,.6*smoothstep(.03,.0,abs(a-.60)));return m;}
        float riss(vec3 p){vec3 q=p*3.1+.35*vec3(fbm3(p*6.),fbm3(p*6.+9.),0.);vec2 i=floor(q.xy),f=fract(q.xy);float d1=9.,d2=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(x,y);vec2 o=vec2(h21(i+g),h21(i+g+31.7));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}return d2-d1;}`,
      farbe: 'float re=rel(vUu);float alt=fbm2(vO.xy*14.);diffuseColor.rgb*=mix(vec3(.50,.36,.30),vec3(1.),clamp(re+smoothstep(.66,.72,abs(vUu.y))+.25*alt,0.,1.));',
      glanz: 'roughnessFactor=mix(.42,.17,clamp(re+smoothstep(.7,.8,abs(vUu.y)),0.,1.))+.22*(alt-.4);',
      hoehe: '.020*rel(vUu)+.0014*fbm2(vO.xy*40.)',
      licht: `float ri=riss(vO);float reich=smoothstep(uRiss*1.7,uRiss*1.7-.35,length(vO.xy-vec2(.1,.03))+.25*n2(vO.xy*5.));float br=smoothstep(.02+.09*uRiss,.0,ri)*reich*step(.001,uRiss);
        totalEmissiveRadiance+=br*mix(vec3(9.,4.2,.9),vec3(16.,13.,9.),uRiss)+uGluh*vec3(.85,.42,.10)*(.06+.7*re*(.6+.4*sin(vUu.x*9.-uT*4.)))+vec3(.2,1.8,1.9)*smoothstep(.05,.0,abs(vO.x-uScan))*(.5+re);`,
    });
    this.w = new THREE.Mesh(achtGeometrie(), m); this.w.castShadow = true; this.w.frustumCulled = false;
  }
}

// Kleine Münze mit Rand und Prägung (∞ auf der Fläche)
function kleineGeo(seg) { const L = [[0, 0.075], [0.72, 0.075], [0.78, 0.13], [0.94, 0.13], [1, 0.09], [1, -0.09], [0.94, -0.13], [0.78, -0.13], [0.72, -0.075], [0, -0.075]].map((q) => new THREE.Vector2(q[0], -q[1])); const g = new THREE.LatheGeometry(L, seg); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g; }
// Münzflug: jede Münze startet auf der Acht, wartet kurz und fliegt dann nach einer geschlossenen Formel. Lage und Drehung rechnet der Vertex-Shader.
const PRAEG = 'float ac(vec2 p){p*=1.75;p.x=abs(p.x);return abs(length(p-vec2(.46,0.))-.40);}';
const FLUG = {
  // Zerspringen: Münzen hängen erst in der Form, dann treibt es sie auseinander
  knall: `vec3 flug(vec4 r,vec3 z,float t){float e=max(t-.25-r.w*.55,0.);vec3 d=normalize(z*vec3(1.,1.,2.5)+(r.xyz-.5)*1.5);float v=.25+2.6*pow(r.x,2.);float ruck=min(t,.25)*.10;
     return z*(1.+ruck)+(r.xyz-.5)*.05*smoothstep(0.,1.,t)+d*v*(e*e*.55/(1.+e*.25)+.03*e);}`,
  // Fontäne aus der Kuppel in den Nachthimmel
  fontaene: `vec3 flug(vec4 r,vec3 z,float t){float l=t*1.0-r.w*5.5;if(l<0.)return vec3(0.,-900.,0.);float a=r.x*6.2832+l*.5*(r.z-.3),s=pow(r.y,.7);float h=l*(46.+60.*r.z)+l*l*5.;float w=(.05+.21*s)*h*(.55+h*.0016)+1.2*s;
     return vec3(cos(a)*w,h,sin(a)*w)+vec3(sin(l*2.+r.x*40.),0.,cos(l*2.3+r.y*30.))*(.6+l*.7);}`,
  // Strom an der Kamera vorbei ins All, der sich zur Galaxie öffnet
  strom: `vec3 flug(vec4 r,vec3 z,float t){float l=fract(r.w+t*(.035+.03*r.z));float a=r.x*6.2832+l*7.+t*.12;float q1=fract(r.x*91.7),q2=fract(r.y*57.3);float s=.12+pow(r.y,1.6)*1.7+.5*q1*q2;float y=mix(-440.,900.,l);float w=s*(15.+210.*pow(l,1.9));vec3 st=8.*vec3(sin(l*31.+r.z*5.),0.,cos(l*27.+r.x*4.))*(1.+3.*l);return vec3(cos(a)*w+60.*sin(l*5.),y,sin(a)*w-40.*l)+st*q2;}`,
  // Endbild: ruhige Spirale
  galaxie: `vec3 flug(vec4 r,vec3 z,float t){float d=16.-96.*log(1.-r.y*.988);float arm=floor(r.x*3.)*2.0944;float q1=fract(r.z*91.7),q2=fract(r.w*57.3),q3=fract(r.x*133.1);float ga=(r.z+q1+q2-1.5)*.8;ga+=step(.86,q3)*(q2-.5)*5.;float a=arm+log(d)*2.35+ga*(.42+.35*smoothstep(200.,30.,d))+t*3.2/sqrt(d);float h=(r.w+q3+q1-1.5)*(5.+1500./(d+22.))*.8;d+=(q2-.5)*26.;return vec3(cos(a)*d,h,sin(a)*d);}`,
};
export function schwarm(art, n, groesse, o = {}) {
  const g = new THREE.InstancedBufferGeometry(), b = kleineGeo(o.seg || 28); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.normal = b.attributes.normal; g.attributes.uv = b.attributes.uv; g.instanceCount = n;
  const R = zufall(o.seed || 7), r = new Float32Array(n * 4), z = new Float32Array(n * 3), dr = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) r[i * 4 + k] = R(); const u = R() * Math.PI * 2, p = acht(u), q = acht(u + 1e-3), tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty), a = (R() - 0.5) * 0.3; z[i * 3] = p[0] - ty / l * a; z[i * 3 + 1] = p[1] + tx / l * a; z[i * 3 + 2] = (R() - 0.5) * 0.13; const x = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); dr.set([x.x, x.y, x.z, (R() - 0.5) * 2], i * 4); }
  g.setAttribute('aR', new THREE.InstancedBufferAttribute(r, 4)); g.setAttribute('aZ', new THREE.InstancedBufferAttribute(z, 3)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(dr, 4));
  const u = { uF: { value: 0 }, uGr: { value: groesse }, uDr: { value: o.dreh ?? 3 }, uGl: { value: o.glut ?? 0.04 }, uFlach: { value: o.flach ?? 0 } };
  const kopf = `attribute vec4 aR,aD;attribute vec3 aZ;uniform float uF,uGr,uDr,uFlach;varying float vZu;${FLUG[art]}
    vec3 dreh(vec3 v){float a=(uF*uDr+3.)*aD.w*(1.+aR.x)+aR.y*6.28*(1.-uFlach);${art === 'knall' ? 'a=aR.y*.5+max(uF-.2-aR.w*.5,0.)*uDr*aD.w*3.;' : ''}vec3 k=aD.xyz;return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}`;
  const m = mat({ ...GOLD, roughness: 0.27, side: THREE.FrontSide }, { u, vkopf: kopf, vnorm: 'objectNormal=dreh(objectNormal);', vert: `{vec3 fo=flug(aR,aZ,uF);float ke=${o.nah ? 'smoothstep(.55,1.15,distance(cameraPosition,(modelMatrix*vec4(fo,1.)).xyz))' : '1.'};transformed=dreh(position*uGr*ke*(.65+.7*aR.z))+fo;}vZu=aR.x;`, kopf: `uniform float uGl;varying float vZu;${PRAEG}`, farbe: 'diffuseColor.rgb*=mix(vec3(1.,.86,.72),vec3(1.08,1.02,.9),vZu);float pg=smoothstep(.13,.07,ac(vO.xy))*step(length(vO.xy),.72);diffuseColor.rgb*=mix(.72,1.05,max(pg,step(.72,length(vO.xy))));', glanz: 'roughnessFactor=mix(.38,.2,pg);', licht: 'totalEmissiveRadiance+=diffuseColor.rgb*uGl;', hoehe: o.nah ? `${(groesse * 0.05).toFixed(5)}*smoothstep(.13,.07,ac(vO.xy))*step(length(vO.xy),.72)` : undefined });
  const w = new THREE.Mesh(g, m); w.frustumCulled = false; w.castShadow = !!o.schatten; w.userData.u = u; return w;
}
// Millionen ferne Münzen als funkelnde Punkte, gleiche Flugformel
export function staub(art, n, groesse, hell = 1, seed = 3) {
  const g = new THREE.BufferGeometry(), R = zufall(seed), r = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) r[i] = R(); g.setAttribute('aR', new THREE.BufferAttribute(r, 4)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const u = { uF: { value: 0 }, uGr: { value: groesse }, uHe: { value: hell }, uPx: U.uPx };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR;uniform float uF,uGr,uHe,uPx;varying vec3 vC;${GL}${FLUG[art]}void main(){vec3 p=flug(aR,vec3(0.),uF);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float s=uGr*(.5+aR.x)*uPx/-m.z;float a=min(s*s,1.);gl_PointSize=max(s,1.);float f=pow(.5+.5*sin(uF*(3.+5.*aR.y)+aR.z*60.),10.);vC=mix(vec3(1.,.55,.16),vec3(1.,.82,.48),aR.z)*(.35+4.5*f)*uHe*a;}`,
    fragmentShader: 'varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);gl_FragColor=vec4(vC*smoothstep(.5,.15,r),1.);}' });
  const w = new THREE.Points(g, m); w.frustumCulled = false; w.userData.u = u; return w;
}
