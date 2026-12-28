// Die Unendlichkeits-Münze und die kleinen Münzen, in die sie zerspringt.
import * as THREE from 'three';
import { V, C, U, mat, glut, GL, zufall, klemm } from './kern.js';

export const acht = (u, a = 1) => { const s = Math.sin(u), c = Math.cos(u), n = 1 + s * s * 0.72; return [a * 1.0 * c / n * 1.0, a * 1.06 * s * c / n]; }; // liegende Acht
const GOLD = { color: '#ffb83d', metalness: 1, roughness: 0.24, envMapIntensity: 1.25 };

// Band entlang der Acht, mit erhabenem Rand, vertieftem Feld und geriffelter Kante. Breite 2 (x von −1 bis 1)
export function achtGeometrie(N = 900, breite = 0.17, dicke = 0.075) {
  const pr = []; const w = breite, d = dicke; // Querschnitt (quer, hoch), umlaufend
  const ob = [[-w, 0], [-w, d * 0.8], [-w * 0.95, d * 0.98], [-w * 0.86, d], [-w * 0.77, d * 0.98], [-w * 0.71, d * 0.8], [-w * 0.67, d * 0.62], [-w * 0.35, d * 0.60], [0, d * 0.60], [w * 0.35, d * 0.60], [w * 0.67, d * 0.62], [w * 0.71, d * 0.8], [w * 0.77, d * 0.98], [w * 0.86, d], [w * 0.95, d * 0.98], [w, d * 0.8]];
  for (const q of ob) pr.push(q); for (const q of ob) pr.push([-q[0], -q[1]]); pr.push(pr[0]);
  const M = pr.length, pos = new Float32Array((N + 1) * M * 3), uv = new Float32Array((N + 1) * M * 2), mi = new Float32Array((N + 1) * M * 3), ta = new Float32Array((N + 1) * M * 2), idx = []; let o = 0, q = 0, len = 0, vor = null;
  for (let i = 0; i <= N; i++) {
    const u = i / N * Math.PI * 2 + Math.PI / 2, e = 1e-3, p = acht(u), p2 = acht(u + e), p1 = acht(u - e); let tx = p2[0] - p1[0], ty = p2[1] - p1[1]; const l = Math.hypot(tx, ty); tx /= l; ty /= l; if (vor) len += Math.hypot(p[0] - vor[0], p[1] - vor[1]); vor = p;
    const kr = Math.exp(-Math.pow(p[0] / 0.26, 2)), z = Math.sin(u) > 0 ? 0.062 * kr : -0.062 * kr; // Überkreuzung: ein Strang liegt oben
    const rif = Math.sin(i * Math.PI) ; const zahn = (i % 6 < 3) ? 1 : 0.972;
    for (let j = 0; j < M; j++) { const a = pr[j][0] * (Math.abs(pr[j][0]) > w * 0.94 ? zahn : 1); mi.set([p[0], p[1], z], (i * M + j) * 3); ta.set([tx, ty], (i * M + j) * 2); pos[o++] = p[0] - ty * a; pos[o++] = p[1] + tx * a; pos[o++] = pr[j][1] + z; uv[q++] = len; uv[q++] = pr[j][0] / w * (j < 16 ? 1 : -1); }
    if (i < N) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aM', new THREE.BufferAttribute(mi, 3)); g.setAttribute('aT', new THREE.BufferAttribute(ta, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.lang = len; return g; // aM Mittellinie, aT Tangente (für die Welle im Band)
}
// Dieselbe Münze, in Stücke zerlegt: Jedes Dreieck gehört zu einem Bruchstück mit gezackten Rändern. aC Mitte, aA Achse und Tempo, aK Abstand zum Bruch, aS Zufall
function scherbenGeo(n) {
  const gz = achtGeometrie(760), g = gz.toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv, m = p.count, L = 6.2832, R = zufall(17), teil = Array.from({ length: n }, () => ({ c: V(), k: 0, a: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), v: (0.5 + R()) * (R() < 0.5 ? -1 : 1), s: R() })), id = new Int16Array(m), ka = new Float32Array(m); let lm = 0; for (let i = 0; i < m; i++) lm = Math.max(lm, uv.getX(i));
  const f = (i) => { const x = uv.getX(i) / lm * n, y = uv.getY(i); return x + 0.20 * Math.sin(y * 5.1 + Math.floor(x + 0.5) * 2.7) + 0.13 * Math.sin(y * 11.7 + Math.floor(x + 0.5) * 5.3); };
  for (let i = 0; i < m; i += 3) { const q = [f(i), f(i + 1), f(i + 2)], k = Math.floor((q[0] + q[1] + q[2]) / 3), t = teil[((k % n) + n) % n]; for (let j = 0; j < 3; j++) { id[i + j] = ((k % n) + n) % n; ka[i + j] = Math.max(0, Math.min(q[j] - k, k + 1 - q[j])) * lm / n; t.c.add(V().fromBufferAttribute(p, i + j)); t.k++; } }
  const C3 = new Float32Array(m * 3), A4 = new Float32Array(m * 4), S = new Float32Array(m); teil.forEach((t) => t.c.divideScalar(t.k || 1)); for (let i = 0; i < m; i++) { const t = teil[id[i]]; C3.set(t.c.toArray(), i * 3); A4.set([t.a.x, t.a.y, t.a.z, t.v], i * 4); S[i] = t.s; } g.userData.lang = gz.userData.lang; g.setAttribute('aC', new THREE.BufferAttribute(C3, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A4, 4)); g.setAttribute('aK', new THREE.BufferAttribute(ka, 1)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); return g;
}
export class Unendlich {
  constructor(o = {}) {
    const sp = o.scherben; // Zahl der Bruchstücke, sonst die ganze Münze
    const geo = sp ? scherbenGeo(sp) : achtGeometrie();
    this.u = { uRiss: { value: 0 }, uGluh: { value: 0 }, uScan: { value: -9 }, uLen: { value: geo.userData.lang }, uLauf: { value: 0 }, uStrom: { value: 0 }, uWelle: { value: 0 }, ...(sp ? { uE: { value: 0 }, uZe: { value: 0 }, uWeg: { value: 0 }, uHitz: { value: 1 } } : {}) };
    const m = mat({ ...GOLD, side: THREE.DoubleSide }, {
      u: this.u, vkopf: sp ? `varying vec2 vUu;varying float vK;attribute vec3 aC;attribute vec4 aA;attribute float aK,aS;uniform float uE,uZe,uWeg;vec3 sd(vec3 v){float s=1.-exp(-uE*1.25);float a=aA.w*(s*5.5+uZe*.22);vec3 k=aA.xyz;return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}` : `varying vec2 vUu;attribute vec3 aM;attribute vec2 aT;uniform float uLen,uLauf,uWelle,uStrom;
        float kopfNah(float d){d=fract(d+.5)-.5;return exp(-d*d*700.);}
        float wW(){float s=uv.x/uLen;return uWelle*sin((s*3.-uLauf*2.)*6.2832)*smoothstep(.16,.46,abs(aM.x));}
        vec3 kipp(vec3 v){float a=wW();vec3 k=vec3(aT,0.);return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}`, vnorm: sp ? 'objectNormal=sd(objectNormal);' : 'objectNormal=kipp(objectNormal);',
      vert: sp ? 'vUu=uv;vK=aK;{float s=1.-exp(-uE*1.25);vec3 d=normalize(aC*vec3(1.,1.15,1.)+aA.xyz*.75+vec3(0.,0.,(aS-.5)*2.2));transformed=sd(position-aC)*(1.-smoothstep(aS*.55,aS*.55+.45,uWeg))+aC+d*(1.0+7.5*pow(aS,1.4))*s;}' : 'vUu=uv;{float s=uv.x/uLen;transformed=aM+kipp(position-aM)*(1.+.13*min(uStrom,1.6)*(kopfNah(uLauf-s)+.6*kopfNah(uLauf+.5-s)));}',
      kopf: `uniform float uRiss,uGluh,uScan,uLen,uLauf,uStrom;varying vec2 vUu;${sp ? 'varying float vK;uniform float uE,uHitz;' : ''}
        float fw(vec2 p,float a,float b){return 1.-smoothstep(a,b,fwidth(p.x));}
        float rel(vec2 p){float a=abs(p.y),fe=fw(p,.022,.060);if(a>.68)return 0.;float s=fract(p.x*7.6)-.5;float r=length(vec2(s*.80,p.y*.95));float m=0.;
          m=max(m,smoothstep(.27,.24,r)*smoothstep(.17,.20,r));m=max(m,smoothstep(.11,.07,r));
          float k=abs(fract(p.x*7.6+.5)-.5);m=max(m,smoothstep(.06,.03,abs(k*1.5-abs(p.y)*.55))*step(a,.56)*step(k,.22));m=max(m,.6*smoothstep(.03,.0,abs(a-.60)));return mix(.34,m,fe);}
        float perl(vec2 p){vec2 q=vec2((fract(p.x*30.)-.5)/30./.17,abs(p.y)-.86);return mix(.18,smoothstep(.075,.03,length(q)),fw(p,.006,.016));}
        float strahl(vec2 p){float a=abs(p.y);return mix(.5,.5+.5*sin(p.x*7.6*6.2832*6.),fw(p,.004,.010))*step(a,.56)*(1.-rel(p));}
        vec2 komet(float s){float a=fract(uLauf-s),b=fract(uLauf+.5-s);return vec2(exp(-a*16.)+.6*exp(-b*20.),exp(-a*5.)+.55*exp(-b*6.5));}
        float riss(vec3 p){vec3 q=p*3.1+.35*vec3(fbm3(p*6.),fbm3(p*6.+9.),0.);vec2 i=floor(q.xy),f=fract(q.xy);float d1=9.,d2=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(x,y);vec2 o=vec2(h21(i+g),h21(i+g+31.7));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}return d2-d1;}`,
      farbe: 'float re=rel(vUu);float alt=fbm2(vO.xy*14.);float pe=perl(vUu),st=strahl(vUu);diffuseColor.rgb*=mix(vec3(.60,.40,.27),vec3(1.),clamp(re+smoothstep(.66,.72,abs(vUu.y))*(.72+.4*pe)+.22*st+.25*alt,0.,1.));',
      glanz: 'roughnessFactor=mix(.42,.17,clamp(re+smoothstep(.7,.8,abs(vUu.y)),0.,1.))+.22*(alt-.4);',
      hoehe: '.026*rel(vUu)+.012*perl(vUu)+.0028*strahl(vUu)+.0014*fbm2(vO.xy*40.)',
      licht: `vec2 kk=komet(vUu.x/uLen);float ri=riss(vO);float reich=smoothstep(uRiss*1.7,uRiss*1.7-.35,length(vO.xy-vec2(.1,.03))+.25*n2(vO.xy*5.));float br=smoothstep(.02+.09*uRiss,.0,ri)*reich*step(.001,uRiss);
        totalEmissiveRadiance+=br*mix(vec3(9.,4.2,.9),vec3(16.,13.,9.),uRiss)+uGluh*vec3(.85,.42,.10)*(.04+.42*re*(.7+.3*sin(vUu.x*9.-uT*4.)))+uStrom*(vec3(3.6,2.5,1.15)*kk.x+vec3(1.15,.46,.08)*kk.y)*(.05+.95*max(re,.8*smoothstep(.06,.0,abs(abs(vUu.y)-.69))))+vec3(.2,1.8,1.9)*smoothstep(.05,.0,abs(vO.x-uScan))*(.5+re);${sp ? 'float heiss=exp(-uE*.9);totalEmissiveRadiance+=mix(vec3(10.,7.2,3.4),vec3(9.,3.6,.6)*(.25+heiss),uHitz)*smoothstep(mix(.020,.055,uHitz),.0,vK)+(gl_FrontFacing?0.:1.)*vec3(4.2,1.35,.16)*(.35+heiss)*uHitz;' : ''}`,
    });
    this.w = new THREE.Mesh(geo, m); this.w.castShadow = true; this.w.frustumCulled = false; if (!sp) this.baueZauber();
  }
  // Zwei Lichtfäden winden sich um das Band und folgen dem Kometen im Metall; Goldfunken kreisen auf derselben Bahn mit
  baueZauber() {
    this.uF = { uLauf: this.u.uLauf, uFa: { value: 0 } }; const faden = (ph) => { const P = [], n = 420; for (let i = 0; i < n; i++) { const u = i / n * Math.PI * 2 + Math.PI / 2, p = acht(u), q = acht(u + 1e-3), l = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / l, ty = (q[1] - p[1]) / l, a = i / n * Math.PI * 2 * 11 + ph, r = 0.235 * Math.cos(a), h = 0.175 * Math.sin(a), z = 0.062 * Math.sin(u) * Math.exp(-Math.pow(p[0] / 0.26, 2)); P.push(V(p[0] - ty * r, p[1] + tx * r, z + h)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 1400, 0.0052, 6, true); };
    for (const ph of [0, Math.PI]) { const m = new THREE.Mesh(faden(ph), glut('float a=fract(uLauf-vUv.x),b=fract(uLauf+.5-vUv.x);float k=(exp(-a*7.)+.6*exp(-b*9.))*smoothstep(0.,.006,min(a,b));float x=.5+.5*abs(dot(normalize(vN),normalize(cameraPosition-vW)));c=vec4(mix(vec3(1.,.45,.10),vec3(1.,.90,.66),k*k)*k*x*2.3,uFa);', this.uF)); m.frustumCulled = false; m.castShadow = false; this.w.add(m); }
    const n = 620, R = zufall(29), g = new THREE.BufferGeometry(), r = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) r[i] = R(); g.setAttribute('aR', new THREE.BufferAttribute(r, 4)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.uA = { uT: U.uT, uPx: U.uPx, uLauf: this.u.uLauf, uAu: { value: 0 }, uAus: { value: 0 } };
    this.funken = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.uA, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 aR;uniform float uT,uPx,uLauf,uAu,uAus;varying vec3 vC;void main(){float s=fract(aR.x+uT*(.035+.05*aR.y)),u=s*6.2832+1.5708,fr=step(.62,aR.w),le=fract(aR.z*7.3+uT*(.22+.2*aR.y));float sn=sin(u),cs=cos(u),n=1.+sn*sn*.72;vec2 p=vec2(cs/n,1.06*sn*cs/n);float e=.01,s2=sin(u+e),c2=cos(u+e),n2=1.+s2*s2*.72;vec2 t=normalize(vec2(c2/n2,1.06*s2*c2/n2)-p);
        float w=.20+.16*aR.z*aR.z+uAus*(.15+.9*aR.z)+fr*le*(.30+.5*aR.y),a=aR.w*41.+s*44.*(aR.z>.5?1.:-1.);vec3 q=vec3(p+vec2(-t.y,t.x)*cos(a)*w,sin(a)*w);q.y+=fr*le*le*.55;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;float gr=length(modelMatrix[0].xyz)*(.012+.022*aR.y*aR.y)*uPx*1.6/-m.z;gl_PointSize=clamp(gr,1.5,14.);
        float d=fract(uLauf-s),nah=exp(-d*8.)+.6*exp(-fract(uLauf+.5-s)*10.);vC=mix(vec3(1.,.46,.10),vec3(1.,.82,.5),aR.y)*(.25+2.2*nah)*(.45+.55*sin(uT*(3.+6.*aR.x)+aR.z*60.))*mix(1.,sin(le*3.1416),fr)*min(gr*gr*.44,1.)*uAu*2.4;}`,
      fragmentShader: 'varying vec3 vC;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(max(vC,0.)*(smoothstep(.5,.0,r)*.45+smoothstep(.16,.02,r)),1.);}' })); this.funken.frustumCulled = false; this.w.add(this.funken);
  }
  // strom: Licht, das durch die Schleife läuft; lauf: seine Umläufe; welle: wie stark sich das Band dabei windet; faden, funken: Zauber um die Münze; aus: Funken weichen nach außen
  lebe({ strom = 0, lauf = U.uT.value * 0.30, welle = 0, faden = strom, funken = strom, aus = 0 } = {}) { this.u.uStrom.value = strom; this.u.uLauf.value = lauf; this.u.uWelle.value = welle; if (this.uF) { this.uF.uFa.value = faden; this.uA.uAu.value = funken; this.uA.uAus.value = aus; } }
}
// Drehung mit Schwung: 0 → 1, schießt etwas über das Ziel hinaus und pendelt aus. dt Zeit seit dem Anstoß
export const schwung = (dt, k = 2.4) => (dt <= 0 ? 0 : 1 - Math.exp(-k * dt) * (Math.cos(k * 1.35 * dt) + 0.74 * Math.sin(k * 1.35 * dt)));

// Kleine Münze mit Rand und Prägung (∞ auf der Fläche)
function kleineGeo(seg) { const L = [[0, 0.075], [0.72, 0.075], [0.78, 0.13], [0.94, 0.13], [1, 0.09], [1, -0.09], [0.94, -0.13], [0.78, -0.13], [0.72, -0.075], [0, -0.075]].map((q) => new THREE.Vector2(q[0], -q[1])); const g = new THREE.LatheGeometry(L, seg); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g; }
// Münzflug: jede Münze startet auf der Acht, wartet kurz und fliegt dann nach einer geschlossenen Formel. Lage und Drehung rechnet der Vertex-Shader.
const PRAEG = 'float ac(vec2 p){p*=1.75;p.x=abs(p.x);return abs(length(p-vec2(.46,0.))-.40);}';
const FLUG = {
  // Knall: t treibt sie auseinander, dann schweben sie im Raum (uZe laufende Zeit, uZi Zittern); uAuf zieht sie als Wirbel durch die Kuppel
  knall: `uniform float uAuf,uZe,uZi,uRa;vec3 flug(vec4 r,vec3 z,float t){float e=max(t-r.w*.05,0.),s=1.-exp(-e*1.25);vec3 d=normalize(z*vec3(1.,1.,2.4)+(r.xyz-.5)*1.7);vec3 p=z*(.6+.4*s)+d*(.5+3.9*pow(r.x,1.5))*s;{float ra=sqrt(r.z)*13.4,q=fract(r.y*7.31+r.w);p=mix(p,vec3(sin(r.x*6.2832)*ra,-4.4+13.5*q*q*(.35+.65*r.w),cos(r.x*6.2832)*ra),uRa);}
     p.y=max(p.y,-4.55+.5*r.z*r.z);p+=s*.13*vec3(sin(uZe*.55+r.x*41.),sin(uZe*.7+r.y*57.),cos(uZe*.5+r.z*63.));p+=uZi*.045*vec3(sin(uZe*47.+r.x*90.),sin(uZe*53.+r.y*90.),sin(uZe*43.+r.z*90.));
     float a=max(uAuf-r.y*1.35,0.),h=a*a*(2.4+3.4*r.z),w=.30*h/(1.+.05*h)*(.6+.8*r.w);p.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*p.xz*mix(1./(1.+h*.20),1.,.10);p.y+=h;return p;}`,
  einzeln: `vec3 flug(vec4 r,vec3 z,float t){return vec3(0.);}`,
  // Fontäne aus der Kuppel in den Nachthimmel
  fontaene: `vec3 flug(vec4 r,vec3 z,float t){float l=t*1.0-r.w*5.5;if(l<0.)return vec3(0.,-900.,0.);float a=r.x*6.2832+l*.5*(r.z-.3),s=pow(r.y,.7);float h=l*(46.+60.*r.z)+l*l*5.;float w=(.05+.21*s)*h*(.55+h*.0016)+1.2*s;
     return vec3(cos(a)*w,h,sin(a)*w)+vec3(sin(l*2.+r.x*40.),0.,cos(l*2.3+r.y*30.))*(.6+l*.7);}`,
  // Säule, die durch die Wolkendecke schießt: dichter Kern mit Drall, außen ein Kranz, der im Bogen zurückfällt
  saeule: `vec3 flug(vec4 r,vec3 z,float t){float l=t-r.w*4.2;if(l<0.)return vec3(0.,-900.,0.);float a=r.x*6.2832,k=step(.86,r.y);float y=l*(165.+110.*r.z),w=(2.+10.*pow(r.y/.86,.8))*(.75+y*.0040);a+=l*1.6*(1.-k);vec3 p=vec3(cos(a)*w,y,sin(a)*w);
     float v=95.+75.*r.z,o=(22.+70.*fract(r.y*37.))*l;p=mix(p,vec3(cos(a)*(5.+o),v*l-31.*l*l,sin(a)*(5.+o)),k);return p+vec3(sin(l*5.+r.x*40.),0.,cos(l*5.3+r.y*30.))*(.5+l*.8);}`,
  // Goldener Strom von der Heimatwelt hinaus; hinter der Mitte teilt er sich, jeder Arm biegt zu einer der sechs Welten ab
  fluss: `uniform vec3 uWe[6];const vec3 PF[9]=vec3[9](${[[0, -520, 60], [0, -440, 40], [10, -320, 10], [44, -190, -24], [22, -60, -70], [-40, 50, -150], [-24, 150, -270], [40, 230, -410], [70, 300, -560]].map((q) => `vec3(${q.map((x) => x.toFixed(1)).join(',')})`).join(',')});
     vec3 lauf(float l){float k=clamp(l,0.,.9999)*7.;int i=int(k);float u=k-float(i);vec3 a=PF[max(i-1,0)],b=PF[i],c=PF[i+1],d=PF[min(i+2,8)];return .5*(2.*b+(c-a)*u+(2.*a-5.*b+4.*c-d)*u*u+(3.*b-a-3.*c+d)*u*u*u);}
     vec3 flug(vec4 r,vec3 z,float t){float q1=fract(r.x*91.7),q2=fract(r.y*57.3),q3=fract(r.z*133.1);float l=fract(r.w+t*(.050+.022*q1));int j=int(q2*5.999);float l0=.52+.05*float(j)*.8,m=smoothstep(l0,1.,l);vec3 p=lauf(l);if(m>0.){vec3 a=lauf(l0),w=uWe[j];vec3 bo=mix(a,w,m)+vec3(0.,1.,0.)*sin(m*3.1416)*.16*distance(a,w);p=mix(p,bo,smoothstep(0.,.35,m));}
       float a=r.x*6.2832+l*9.+t*.25;float s=.10+pow(r.y,1.5)*1.25+.35*q3*q3;float w=s*mix(5.,20.,smoothstep(0.,.5,l))*mix(1.,.30,smoothstep(.1,1.,m));vec3 tg=normalize(lauf(l+.01)-lauf(l-.01)),x=normalize(cross(tg,vec3(0.,.3,1.))),y=cross(x,tg);return p+(x*cos(a)+y*sin(a))*w+2.2*vec3(sin(l*61.+r.z*9.),cos(l*53.+r.x*8.),sin(l*47.+r.y*7.))*q3;}`,
  // Münzen dicht um die Kamera: z zeigt in Flugrichtung, sie überholen
  nah: `vec3 flug(vec4 r,vec3 z,float t){float q1=fract(r.x*91.7),l=fract(r.w+t*(.20+.16*r.z));float a=r.x*6.2832+l*(.8-1.6*q1);float d=2.4+22.*pow(r.y,.85);return vec3(cos(a)*d,sin(a)*d,mix(-34.,120.,l))+.5*vec3(sin(l*17.+r.x*30.),cos(l*15.+r.y*30.),0.);}`,
  // Endbild: Galaxie in Form der liegenden Acht, in der x-z-Ebene; die Münzen wandern die Bahn entlang
  galaxie: `vec3 flug(vec4 r,vec3 z,float t){float q1=fract(r.x*91.7),q2=fract(r.y*57.3),q3=fract(r.z*133.1),q4=fract(r.w*71.9),q5=fract(r.x*217.3);float g1=(q1+q2+q3-1.5)*1.15,g2=(q2+q4+q5-1.5)*1.15,g3=(q3+q4+r.y-1.5)*1.15;float hof=step(.80,r.y),kn=step(.62,q5)*(1.-hof);
     float u=r.x*6.2832+t*(.075+.02*(q1-.5));u+=.10*sin(u*9.)*(1.-hof);float s=sin(u),c=cos(u),n=1.+s*s*.72;vec2 p=vec2(c/n,1.06*s*c/n);float au=smoothstep(.15,.8,abs(p.x));float w=mix(.034,.075,au)*mix(1.,.40,kn)+hof*.16;
     return vec3((p.x*1.02+g1*w)*200.,g3*(mix(.022,.034,au)*mix(1.,.5,kn)+hof*.05)*200.+(s*c>0.?1.:-1.)*0.,(p.y*1.10+g2*w)*200.);}`,
};
export function schwarm(art, n, groesse, o = {}) {
  const g = new THREE.InstancedBufferGeometry(), b = kleineGeo(o.seg || 28); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.normal = b.attributes.normal; g.attributes.uv = b.attributes.uv; g.instanceCount = n;
  const R = zufall(o.seed || 7), r = new Float32Array(n * 4), z = new Float32Array(n * 3), dr = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) r[i * 4 + k] = R(); const u = R() * Math.PI * 2, p = acht(u), q = acht(u + 1e-3), tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty), a = (R() - 0.5) * 0.3; z[i * 3] = p[0] - ty / l * a; z[i * 3 + 1] = p[1] + tx / l * a; z[i * 3 + 2] = (R() - 0.5) * 0.13; const x = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); dr.set([x.x, x.y, x.z, (R() - 0.5) * 2], i * 4); }
  g.setAttribute('aR', new THREE.InstancedBufferAttribute(r, 4)); g.setAttribute('aZ', new THREE.InstancedBufferAttribute(z, 3)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(dr, 4));
  const u = { uF: { value: 0 }, uGr: { value: groesse }, uDr: { value: o.dreh ?? 3 }, uGl: { value: o.glut ?? 0.04 }, uFlach: { value: o.flach ?? 0 }, uAuf: { value: 0 }, uZe: { value: 0 }, uZi: { value: 0 }, uRa: { value: 0 }, uWe: { value: o.welten || [V(), V(), V(), V(), V(), V()] }, uTo: { value: new THREE.Vector4(0, 0, 0, -9) } }; // uTo: Lichtwelle nach der Berührung (Mitte, Radius)
  const kopf = `attribute vec4 aR,aD;attribute vec3 aZ;uniform float uF,uGr,uDr,uFlach;varying float vZu;varying vec3 vMi;${FLUG[art]}
    vec3 dreh(vec3 v){float a=(uF*uDr+3.)*aD.w*(1.+aR.x)+aR.y*6.28*(1.-uFlach);${art === 'knall' ? 'a=aR.y*6.28+(1.-exp(-uF*1.25))*uDr*aD.w*7.+uZe*(.25+.7*aR.x)*aD.w+uAuf*uAuf*aD.w*2.;' : ''}${art === 'einzeln' ? 'a=0.;' : ''}vec3 k=aD.xyz;return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}`;
  const m = mat({ ...GOLD, roughness: 0.27, side: THREE.FrontSide }, { u, vkopf: kopf, vnorm: 'objectNormal=dreh(objectNormal);', vert: `{vec3 fo=flug(aR,aZ,uF);float ke=${o.nah ? `smoothstep(${(o.nah * 0.55).toFixed(2)},${(o.nah * 1.15).toFixed(2)},distance(cameraPosition,(modelMatrix*vec4(fo,1.)).xyz))` : '1.'};transformed=dreh(position*uGr*ke*${art === 'einzeln' ? '1.' : '(.65+.7*aR.z)'})+fo;vMi=fo;}vZu=aR.x;`, kopf: `uniform float uGl;uniform vec4 uTo;varying float vZu;varying vec3 vMi;${PRAEG}`, farbe: 'diffuseColor.rgb*=mix(vec3(1.,.86,.72),vec3(1.08,1.02,.9),vZu);float pg=smoothstep(.13,.07,ac(vO.xy))*step(length(vO.xy),.72);diffuseColor.rgb*=mix(.72,1.05,max(pg,step(.72,length(vO.xy))));', glanz: 'roughnessFactor=mix(.38,.2,pg);', licht: 'float wt=distance(vMi,uTo.xyz)-uTo.w;totalEmissiveRadiance+=diffuseColor.rgb*(uGl+step(-8.,uTo.w)*(4.5*exp(-wt*wt*5.)+.35*step(wt,0.)*exp(-uTo.w*.12)));', hoehe: art === 'nah' || art === 'einzeln' ? `${(groesse * 0.05).toFixed(5)}*smoothstep(.13,.07,ac(vO.xy))*step(length(vO.xy),.72)` : undefined });
  const w = new THREE.Mesh(g, m); w.frustumCulled = false; w.castShadow = !!o.schatten; w.userData.u = u; return w;
}
// Millionen ferne Münzen als funkelnde Punkte, gleiche Flugformel
export function staub(art, n, groesse, hell = 1, seed = 3, o = {}) {
  const g = new THREE.BufferGeometry(), R = zufall(seed), r = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) r[i] = R(); g.setAttribute('aR', new THREE.BufferAttribute(r, 4)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const u = { uF: { value: 0 }, uGr: { value: groesse }, uHe: { value: hell }, uPx: U.uPx, uAuf: { value: 0 }, uZe: { value: 0 }, uZi: { value: 0 }, uRa: { value: 0 }, uWe: { value: o.welten || [V(), V(), V(), V(), V(), V()] }, uFk: { value: o.kalt ? 1 : 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR;uniform float uF,uGr,uHe,uPx,uFk;varying vec3 vC;${GL}${FLUG[art]}void main(){vec3 p=flug(aR,vec3(0.),uF);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float s=uGr*(.5+aR.x)*uPx/-m.z;float a=min(s*s,1.)/(1.+max(s-4.,0.)*.16);gl_PointSize=max(s,1.);float f=pow(.5+.5*sin(uF*(3.+5.*aR.y)+aR.z*60.),10.);vC=mix(mix(vec3(1.,.47,.11),vec3(1.,.74,.36),aR.z),mix(vec3(.28,.50,1.),vec3(.95,.72,.98),aR.z),uFk)*(.35+4.5*f)*uHe*a;}`,
    fragmentShader: 'varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);gl_FragColor=vec4(vC*smoothstep(.5,.15,r),1.);}' });
  const w = new THREE.Points(g, m); w.frustumCulled = false; w.userData.u = u; return w;
}
