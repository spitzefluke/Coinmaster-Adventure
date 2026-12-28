// Kern: Zufall, Rauschen, gemeinsame Uniforms, Himmel, Nebel, Materialien und die Nachbearbeitung.
import * as THREE from 'three';

export const B = 1920, H = 816; // Kinoformat 2,35 : 1
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const C = (c) => new THREE.Color(c);
export const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sanft = (t) => { t = klemm(t); return t * t * t * (t * (t * 6 - 15) + 10); };

export function zufall(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function rausch(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export function fbm(x, y, n = 5) { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * rausch(x, y); const t = x * 1.6 + y * 1.2; y = -x * 1.2 + y * 1.6; x = t; a *= 0.5; } return s; }
export function rausch3(x, y, z) { const k = Math.floor(z), f = z - k, w = f * f * (3 - 2 * f), e = (q) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, g = y - j, u = a * a * (3 - 2 * a), v = g * g * (3 - 2 * g), ox = q * 1619, oy = q * 3137; return mix(mix(hash(i + ox, j + oy), hash(i + 1 + ox, j + oy), u), mix(hash(i + ox, j + 1 + oy), hash(i + 1 + ox, j + 1 + oy), u), v); }; return mix(e(k), e(k + 1), w); }
export function fbm3(x, y, z, n = 4) { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * rausch3(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 5.3; a *= 0.5; } return s; }
// Handkamera: weiches, wiederholbares Wackeln
export const wackel = (t, s) => (rausch(t, s * 17.3) + 0.5 * rausch(t * 2.3, s * 9.1) - 0.75);

export const GL = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fbm3(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
`;

// Gemeinsame Uniforms aller Szenen. Jede Einstellung setzt sie neu.
export const U = {
  uT: { value: 0 }, uSun: { value: V(0, 0.1, -1).normalize() }, uSunC: { value: C(0) }, uHor: { value: C(0) }, uZen: { value: C(0) },
  uFogD: { value: 0 }, uFogH: { value: 0.01 }, uFogB: { value: 0 }, uStar: { value: 0 }, uCloud: { value: 0 }, uWind: { value: V(1, 0, 0) },
  uPl: { value: V(0.4, 0.3, -1).normalize() }, uPlR: { value: 0.2 }, uPlL: { value: V(-1, 0.4, 0.3).normalize() }, uPlA: { value: 0 }, uNeb: { value: 0 }, uPx: { value: H },
  uSturm: { value: 0 }, uBlz: { value: new THREE.Vector4(0, 0.3, -1, 0) }, uNass: { value: 0 }, // Sturmhimmel, Blitz (Richtung, Stärke), Nässe
};
const UGL = /* glsl */`uniform float uT,uFogD,uFogH,uFogB,uStar,uCloud,uPlR,uPlA,uNeb,uSturm,uNass;uniform vec4 uBlz;uniform vec3 uSun,uSunC,uHor,uZen,uPl,uPlL,uWind;
vec3 himmelGrad(vec3 d){float y=max(d.y,0.);float s=max(dot(d,uSun),0.);
 float az=dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5))*.5+.5;vec3 c=mix(uHor*mix(vec3(.40,.66,1.40),vec3(1.),az*az),uZen,pow(clamp(y*1.55,0.,1.),.62));
 float hz=exp(-y*5.);
 c+=uSunC*(.10*pow(s,3.)*(.35+hz)+.22*pow(s,14.)*(.3+hz)+.35*pow(s,90.));
 if(uBlz.w>0.)c+=vec3(.50,.56,.82)*uBlz.w*(.10+.55*pow(max(dot(d,uBlz.xyz),0.),10.));return c;}
`;
// Rauschen für Farbe und Relief: Oktaven, die feiner sind als ein Pixel, blenden auf ihren Mittelwert aus. Sonst zerfallen ferne Flächen in flimmernde Klötzchen.
const FEIN = /* glsl */`
float gFein=.45;float fein(float w){return 1.-smoothstep(gFein,gFein*2.6,w);}
float n2w(vec2 p){vec2 a=dFdx(p),b=dFdy(p);return mix(.5,n2(p),fein(sqrt(max(dot(a,a),dot(b,b)))));}
float n3w(vec3 p){vec3 a=dFdx(p),b=dFdy(p);return mix(.5,n3(p),fein(sqrt(max(dot(a,a),dot(b,b)))));}
float fbm2w(vec2 p){vec2 u=dFdx(p),v=dFdy(p);float w=sqrt(max(dot(u,u),dot(v,v))),s=0.,a=.5;for(int i=0;i<5;i++){float k=fein(w);s+=a*(k>0.?mix(.5,n2(p),k):.5);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=2.;a*=.5;}return s;}
float fbm3w(vec3 p){vec3 u=dFdx(p),v=dFdy(p);float w=sqrt(max(dot(u,u),dot(v,v))),s=0.,a=.5;for(int i=0;i<4;i++){float k=fein(w);s+=a*(k>0.?mix(.5,n3(p),k):.5);p=p*2.03+7.1;w*=2.03;a*=.5;}return s;}
// Korn, das auf dem Bild immer etwa gleich grob bleibt: wählt je nach Entfernung die passende Oktave und blendet zur nächsten über
float korn(vec2 p,float g){vec2 u=dFdx(p),v=dFdy(p);float l=log2(g/max(sqrt(sqrt(dot(u,u)*dot(v,v))),1e-5)),k=floor(l);return mix(n2(p*exp2(k)+k*3.7),n2(p*exp2(k+1.)+(k+1.)*3.7),l-k);}
`, feiner = (t) => t.replace(/\b(n2|n3|fbm2|fbm3)\(/g, '$1w(');
const NEBEL = /* glsl */`
vec3 nebel(vec3 c,vec3 w){float d=length(w);vec3 r=w/max(d,1e-4);
 float ry=abs(r.y)<1e-3?1e-3:r.y;
 float f=uFogD*exp(-uFogH*(cameraPosition.y-uFogB))*(1.-exp(-uFogH*ry*d))/(uFogH*ry);
 f=1.-exp(-max(f,0.));
 return mix(c,himmelGrad(normalize(vec3(r.x,max(r.y,0.)*.35+.015,r.z))),f);}
`;

// Materialfabrik: Standardmaterial + Höhennebel + optionale eigene GLSL-Bausteine.
// farbe: ändert diffuseColor, höhe: liefert Bump-Höhe h(p), glanz: ändert roughnessFactor, licht: ändert totalEmissiveRadiance
export function mat(p = {}, s = {}) {
  const { phys, ...rest } = p;
  const m = phys ? new THREE.MeshPhysicalMaterial(rest) : new THREE.MeshStandardMaterial(rest);
  m.userData.u = s.u || {};
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, m.userData.u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${GL}\nuniform float uT;uniform vec3 uWind;varying vec3 vP;varying vec3 vO;varying vec3 vWP;varying vec3 vIn;${s.vkopf || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${s.vnorm || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=position;vIn=vec3(0.);${s.vert || ''}`)
      .replace('#include <fog_vertex>', `vP=mvPosition.xyz;vec4 _w=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        _w=instanceMatrix*_w;vIn=instanceMatrix[3].xyz;
        #endif
        vWP=(modelMatrix*_w).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${GL}${UGL}${FEIN}${NEBEL}varying vec3 vP;varying vec3 vO;varying vec3 vWP;varying vec3 vIn;${s.kopf || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${feiner(s.farbe || '')}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${s.glanz || ''}if(uNass>0.){roughnessFactor*=1.-.36*uNass;diffuseColor.rgb*=1.-.30*uNass;}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${s.hoehe ? `
        {gFein=.20;float _h=${feiner(s.hoehe)};vec3 _sx=dFdx(-vViewPosition),_sy=dFdy(-vViewPosition);vec3 _r1=cross(_sy,normal),_r2=cross(normal,_sx);float _d=dot(_sx,_r1);
        vec3 _g=sign(_d)*(dFdx(_h)*_r1+dFdy(_h)*_r2);normal=normalize(abs(_d)*normal-_g);}` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${s.licht || ''}`)
      .replace('#include <opaque_fragment>', `${s.rand ? `outgoingLight+=vec3(${s.rand})*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);` : ''}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', 'if(!(gl_FragColor.r>=0.&&gl_FragColor.g>=0.&&gl_FragColor.b>=0.))gl_FragColor.rgb=vec3(0.);gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(40.));if(uFogD>0.)gl_FragColor.rgb=nebel(gl_FragColor.rgb,vWP-cameraPosition);');
  };
  m.customProgramCacheKey = () => JSON.stringify([s.vkopf, s.vnorm, s.vert, s.kopf, s.farbe, s.glanz, s.hoehe, s.licht, s.rand]);
  return m;
}
// Selbstleuchtende Effekte (additiv), eigenes Fragment: setzt vec4 c aus vUv, vN, vW
export function glut(frag, u = {}, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, ...u }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...o,
    vertexShader: `varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec3 vO;void main(){vUv=uv;vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${GL}${UGL}${Object.keys(u).map((k) => { const v = u[k].value; return `uniform ${typeof v === 'number' ? 'float' : v.isTexture ? 'sampler2D' : v.isVector2 ? 'vec2' : 'vec3'} ${k};`; }).join('')}varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec3 vO;void main(){vec4 c=vec4(0.);${frag}gl_FragColor=vec4(c.rgb*c.a,1.);}`,
  });
}

// ── Himmel: Verlauf, Sterne, Nebel, Wolken, Ringplanet ─────────────────────
export const himmelMat = new THREE.ShaderMaterial({
  uniforms: U, side: THREE.DoubleSide, depthWrite: false,
  vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `${GL}${UGL}varying vec3 vW;
  float stern(vec3 d,float k,float g){vec3 p=d*k;vec3 i=floor(p),f=fract(p)-.5;float h=h31(i);vec3 o=(vec3(h31(i+3.1),h31(i+5.7),h31(i+9.2))-.5)*.6;float r=length(f-o);
    return step(g,h)*smoothstep(.13,.0,r)*(.35+3.*pow(h31(i+1.7),6.))*(.75+.25*sin(uT*2.+h*90.));}
  void main(){vec3 d=normalize(vW-cameraPosition);vec3 c=himmelGrad(d);
   float dunkel=smoothstep(-.05,.35,d.y+uNeb);
   if(uStar>0.){float s=stern(d,95.,.93)+.55*stern(d,190.,.92);
     float band=exp(-pow(dot(d,normalize(vec3(.55,.62,.35)))*3.2,2.));float wl=fbm3(d*4.+3.);
     vec3 mw=mix(vec3(.10,.16,.36),vec3(.55,.36,.30),smoothstep(.35,.7,wl))*band*pow(wl,2.)*1.5;
     s+=stern(d,330.,.80)*band*.8;
     c+=uStar*dunkel*(s*mix(vec3(.7,.82,1.),vec3(1.,.86,.65),h31(floor(d*95.)))*1.6+mw*.55);
     if(uNeb>0.){float a=fbm3(d*2.2+vec3(1.,4.,2.)),b=fbm3(d*3.7+a*2.);
       c+=uNeb*(vec3(.02,.12,.17)*smoothstep(.42,.8,a)*1.2+vec3(.30,.12,.05)*smoothstep(.45,.85,b)*.8);}}
   if(uCloud>0.&&d.y>.0){vec2 q=d.xz/(d.y+.12);q=q*vec2(.55,1.1)+uT*.006;float n=fbm2(q*1.5+fbm2(q*.8)*.8);
     float k=smoothstep(.46,.78,n)*uCloud*smoothstep(.0,.10,d.y)*(1.-smoothstep(.45,.95,d.y));
     float s=max(dot(d,uSun),0.);vec3 wc=mix(uHor*.75+uZen*.35,uHor*1.15+uSunC*(.10+.5*pow(s,5.)),smoothstep(.85,.45,n));c=mix(c,wc,k*.85);}
   if(uSturm>0.&&d.y>-.02){float dy=max(d.y,0.);vec2 q=d.xz/(dy+.16);float w=.35*length(q)*.25-uT*.012;q=mat2(cos(w),-sin(w),sin(w),cos(w))*q+uT*vec2(.03,.012);float a=fbm2(q*.55),b=fbm2(q*1.25+a*2.4+4.),e=fbm2(q*3.1+b*1.8);
     float n=b*.72+e*.34;float tief=smoothstep(.30,.72,n);float decke=uSturm*smoothstep(.015,.16,d.y+.05*(a-.5));float s=max(dot(d,uSun),0.);float rand=exp(-dy*7.);
     vec3 wk=mix(uZen*1.5+vec3(.020,.024,.034),uZen*.45+vec3(.004,.005,.009),tief);wk+=(uHor*.55+uSunC*.10*pow(s,3.))*rand*(1.15-tief)*1.2;wk+=uHor*.10*(1.-tief);
     if(uBlz.w>0.){float k=pow(max(dot(d,uBlz.xyz),0.),7.);wk+=vec3(.62,.66,.95)*uBlz.w*(k*(.35+1.9*smoothstep(.62,.30,n))+.10*(1.-tief));}c=mix(c,wk,decke*.97);}
   if(uPlA>0.){ // Ringplanet
     vec3 z=uPl,x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);vec2 p=vec2(dot(d,x),dot(d,y))/uPlR;float fr=step(0.,dot(d,z));
     float r=length(p);vec3 L=vec3(dot(uPlL,x),dot(uPlL,y),-dot(uPlL,z));
     float aa=fwidth(r)*1.2;float sch=smoothstep(1.+aa,1.-aa,r)*fr;
     vec3 pc=vec3(0.);
     if(r<1.03){vec3 n=vec3(p,sqrt(max(1.-r*r,0.)));vec2 pr=mat2(.94,-.34,.34,.94)*p;float la=pr.y+.05*fbm2(pr*vec2(2.,7.)+33.);
       float bd=fbm2(vec2(pr.x*.6+31.,la*6.5+47.));pc=mix(vec3(.80,.44,.24),vec3(.34,.17,.22),smoothstep(.3,.7,bd));pc=mix(pc,vec3(.95,.72,.50),smoothstep(.55,.8,fbm2(vec2(pr.x*.4+24.,la*13.+61.)))*.6);
       float l=max(dot(n,L),0.);pc*=.02+1.05*pow(l,.8);pc+=vec3(1.,.62,.36)*pow(1.-n.z,3.)*.55*smoothstep(-.1,.7,dot(n,L));
       float rs=abs(pr.y+.28*pr.x*0.+.18);pc*=1.-.45*smoothstep(.07,.02,rs);}
     c=mix(c,c*.25+pc,sch*uPlA);
     vec2 q=mat2(.94,-.34,.34,.94)*p;q.y*=4.6;float rr=length(q);float vorn=step(p.y*.94+p.x*.34*1.,0.);
     float ri=smoothstep(1.35,1.42,rr)*smoothstep(2.45,2.38,rr);float bn=.30+.70*n2(vec2(rr*22.,1.))*n2(vec2(rr*7.,5.))*1.7;bn*=1.-.85*smoothstep(.05,.02,abs(rr-1.98));
     float sichtbar=max(1.-sch,step(q.y,0.));
     float schatten=1.-.85*smoothstep(1.05,.95,length(p-L.xy*dot(p,L.xy)/max(dot(L.xy,L.xy),.01)))*step(dot(p,L.xy),0.)*step(0.,q.y);
     c+=fr*ri*bn*sichtbar*uPlA*vec3(.95,.72,.50)*.55*schatten;
     c+=fr*vec3(.9,.5,.28)*.09*exp(-max(r-1.,0.)*4.)*uPlA*(1.-sch);
     c=mix(c,himmelGrad(d),(1.-uNeb)*.86*exp(-max(d.y,0.)*17.)*step(.0,uPlA));}
   gl_FragColor=vec4(max(c,0.),1.);}`,
});
// Wie glut, aber deckend gemischt (Nebel, Wasser, Rauch): c.a ist die Deckkraft
export function dunst(frag, u = {}, o = {}) { const m = glut(frag, u, { blending: THREE.NormalBlending, ...o }); m.fragmentShader = m.fragmentShader.replace(`${GL}${UGL}`, `${GL}${UGL}${NEBEL}`).replace('gl_FragColor=vec4(c.rgb*c.a,1.);', 'gl_FragColor=vec4(min(c.rgb,vec3(30.)),clamp(c.a,0.,1.));'); return m; }
export function himmel() { const m = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 32), himmelMat); m.frustumCulled = false; m.renderOrder = -10; m.onBeforeRender = (r, s, c) => { m.position.copy(c.position); m.updateMatrixWorld(); }; return m; }

// ── Nachbearbeitung ─────────────────────────────────────────────────────────
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Film {
  constructor(canvas, b = B, h = H) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(b, h, false); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.b = b; this.h = h; U.uPx.value = h;
    const T = (w, hh, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, hh | 0), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
    this.a = T(b, h, { samples: 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(b, h, THREE.UnsignedIntType) });
    this.k = T(b, h); this.su = T(b, h); this.d = T(b / 2, h / 2); this.d2 = T(b / 2, h / 2); this.ao = T(b / 2, h / 2); this.g = T(b / 4, h / 4); this.g2 = T(b / 4, h / 4);
    this.m = []; for (let i = 0, w = b / 2, hh = h / 2; i < 6; i++, w /= 2, hh /= 2) this.m.push([T(w, hh), T(w, hh)]);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sz = new THREE.Scene(); this.sz.add(this.q); this.oc = new THREE.Camera();
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), vertexShader: VS, fragmentShader: `varying vec2 v;${GL}${f}`, depthTest: false, depthWrite: false });
    const Z = 'uniform float nah,fern;float tiefe(vec2 p){float z=texture2D(tz,p).r*2.-1.;return 2.*nah*fern/(fern+nah-z*(fern-nah));}';
    this.mAO = M({ tz: null, nah: 0.1, fern: 1e4, inv: new THREE.Matrix4(), px: new THREE.Vector2(1 / b, 1 / h), rad: 0.5 }, `uniform sampler2D tz;uniform mat4 inv;uniform vec2 px;uniform float rad;${Z}
      vec3 pos(vec2 p){float d=tiefe(p);vec4 c=inv*vec4(p*2.-1.,1.,1.);vec3 r=c.xyz/c.w;return r/-r.z*d;}
      void main(){vec3 p=pos(v);if(-p.z>140.){gl_FragColor=vec4(1.);return;}
      vec3 a=pos(v+vec2(px.x*2.,0.))-p,a2=p-pos(v-vec2(px.x*2.,0.)),e=pos(v+vec2(0.,px.y*2.))-p,e2=p-pos(v-vec2(0.,px.y*2.));
      vec3 n=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(e.z)<abs(e2.z)?e:e2));
      float R=rad*(1.+-p.z*.05),s=0.,w=h21(gl_FragCoord.xy)*6.283;
      for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;float an=w+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*sqrt(f)*R*.6/-p.z*vec2(px.x/px.y,1.);
        vec3 q=pos(v+o)-p;float l=length(q);s+=max(dot(n,q)/max(l,1e-3)-.12,0.)*smoothstep(R*1.6,0.,l);}
      gl_FragColor=vec4(clamp(1.-s/14.*2.3,0.,1.));}`);
    this.mKomp = M({ ta: null, tao: null, tz: null, nah: 0.1, fern: 1e4, px: new THREE.Vector2(2 / b, 2 / h), st: 1 }, `uniform sampler2D ta,tao,tz;uniform vec2 px;uniform float st;${Z}
      void main(){vec4 c=texture2D(ta,v);if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec4(0.);float d=tiefe(v),s=0.,w=0.;for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++){vec2 q=v+(vec2(x,y)-.5)*px;float g=1./(1e-3+abs(tiefe(q)-d)/d*20.+.03);s+=g*texture2D(tao,q).r;w+=g;}
      float a=mix(1.,s/w,st*smoothstep(140.,40.,d));float l=dot(c.rgb,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(1.,4.,l));gl_FragColor=vec4(min(c.rgb*a,vec3(60.)),1.);}`);
    this.mSum = M({ ta: null, td: null, dof: 0, g: 1 }, 'uniform sampler2D ta,td;uniform float g,dof;void main(){vec3 c=texture2D(ta,v).rgb;if(dof>0.){vec4 d=texture2D(td,v);c=mix(c,d.rgb,smoothstep(.0008,.003,d.a));}gl_FragColor=vec4(c*g,1.);}'); Object.assign(this.mSum, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.mDof = M({ ta: null, tz: null, nah: 0.1, fern: 1e4, fok: 5, bl: 0, wn: 0, ar: b / h }, `uniform sampler2D ta,tz;uniform float fok,bl,ar,wn;${Z}
      float zk(float d){return clamp((d-fok)/d*bl,-.022,.022);}
      void main(){float c0=zk(tiefe(v));vec3 s=texture2D(ta,v).rgb;float w=1.,j=h21(gl_FragCoord.xy)*6.283+wn;
      for(int i=0;i<40;i++){float r=sqrt((float(i)+.5)/40.)*.022,a=j+float(i)*2.39996;vec2 q=v+vec2(cos(a),sin(a)*ar)*r;float d=zk(tiefe(q));float k=d>c0?min(abs(d),abs(c0)*1.5+.001):abs(d);
        float g=smoothstep(r-.002,r+.002,k)+1e-4;vec3 c=min(texture2D(ta,q).rgb,vec3(14.));s+=c*g;w+=g;}
      gl_FragColor=vec4(s/w,abs(c0));}`);
    this.mGl = M({ ta: null, px: new THREE.Vector2(2 / b, 2 / h) }, `uniform sampler2D ta;uniform vec2 px;void main(){vec4 c=texture2D(ta,v),s=vec4(0.);float w=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec4 q=texture2D(ta,v+vec2(x,y)*px*1.35);float g=(x==0?2.:1.)*(y==0?2.:1.)*smoothstep(.0005,.004,max(q.a,c.a)+.0006);g*=1./(1.+max(q.r,max(q.g,q.b)));s+=q*g;w+=g;}gl_FragColor=w>0.?s/w:c;}`); // glättet das Korn der Tiefenunschärfe
    this.mHell = M({ ta: null, td: null, dof: 0, sch: 1 }, `uniform sampler2D ta,td;uniform float dof,sch;void main(){vec3 c=texture2D(ta,v).rgb;if(dof>0.){vec4 d=texture2D(td,v);c=mix(c,d.rgb,smoothstep(.0008,.003,d.a));}
      float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*(smoothstep(sch*.6,sch*2.2,l)*.9+.06),1.);}`);
    this.mAb = M({ ta: null, px: new THREE.Vector2() }, `uniform sampler2D ta;uniform vec2 px;
      #define S(x,y) texture2D(ta,v+vec2(x,y)*px).rgb
      void main(){vec3 c=S(0.,0.)*.125+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125+(S(-2.,0.)+S(2.,0.)+S(0.,2.)+S(0.,-2.))*.0625+(S(-2.,-2.)+S(2.,-2.)+S(-2.,2.)+S(2.,2.))*.03125;gl_FragColor=vec4(c,1.);}`);
    this.mAuf = M({ ta: null, tb: null, px: new THREE.Vector2(), k: 0.8 }, `uniform sampler2D ta,tb;uniform vec2 px;uniform float k;
      #define S(x,y) texture2D(ta,v+vec2(x,y)*px).rgb
      void main(){vec3 c=S(0.,0.)*.25+(S(-1.,0.)+S(1.,0.)+S(0.,1.)+S(0.,-1.))*.125+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.0625;gl_FragColor=vec4(texture2D(tb,v).rgb+c*k,1.);}`);
    this.mStr = M({ ta: null, tz: null, so: new THREE.Vector2(0.5, 0.5), nah: 0.1, fern: 1e4 }, `uniform sampler2D ta,tz;uniform vec2 so;${Z}
      void main(){vec2 d=(so-v)/36.,p=v+d*h21(gl_FragCoord.xy);vec3 s=vec3(0.);float w=1.;for(int i=0;i<36;i++){float f=step(1200.,tiefe(p));vec2 e=smoothstep(vec2(-.02),vec2(.05),p)*smoothstep(vec2(1.02),vec2(.95),p);s+=min(texture2D(ta,p).rgb,vec3(6.))*f*w*e.x*e.y;w*=.965;p+=d;}
      gl_FragColor=vec4(s/36.,1.);}`);
    this.mEnd = M({ ta: null, td: null, tb: null, ts: null, tt: null, dof: 0, blu: 0.6, str: 0, bel: 1, sat: 1, vig: 1, zeit: 0, weiss: 0, schw: 0, ab: 0, warm: new THREE.Vector3(1, 1, 1), sch: new THREE.Vector3(0, 0, 0), txt: 0, inv: 0, zoomb: 0, zoomp: new THREE.Vector2(0.5, 0.5) },
      `uniform sampler2D ta,td,tb,ts,tt;uniform float dof,blu,str,bel,sat,vig,zeit,weiss,schw,ab,txt,inv,zoomb;uniform vec3 warm,sch;uniform vec2 zoomp;
      vec3 szene(vec2 p){vec3 c=texture2D(ta,p).rgb;if(dof>0.){vec4 d=texture2D(td,p);c=mix(c,d.rgb,smoothstep(.0008,.003,d.a));}return c;}
      vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 q=v-.5;float r2=dot(q*vec2(1.,.62),q*vec2(1.,.62));vec3 c;
       if(zoomb>0.){c=vec3(0.);float j=h21(gl_FragCoord.xy);for(int i=0;i<14;i++){c+=szene(mix(v,zoomp,(float(i)+j)/14.*zoomb));}c/=14.;}
       else if(ab>0.){vec2 o=q*r2*ab;c=vec3(szene(v+o).r,szene(v).g,szene(v-o).b);}else c=szene(v);
       c+=texture2D(tb,v).rgb*blu;if(str>0.)c+=texture2D(ts,v).rgb*str;
       c*=bel*warm;c*=mix(1.,smoothstep(.42,.03,r2),.62*vig);
       c=aces(c);float l=dot(c,vec3(.25,.65,.10));c=mix(vec3(l),c,sat);c+=sch*(1.-c)*(1.-smoothstep(0.,.45,l));
       c=mix(c,vec3(1.)-vec3(l)*vec3(.9,.95,1.),inv);
       c=mix(c,vec3(1.,.985,.94),weiss);c*=1.-schw;
       if(txt>0.){vec4 t=texture2D(tt,v);c=mix(c*(1.-.0*t.a),t.rgb/max(t.a,1e-3),t.a*txt);}
       c=pow(max(c,0.),vec3(1./2.2));
       float g=h31(vec3(gl_FragCoord.xy,mod(zeit*24.,97.)))-.5;c+=g*.028*(1.-.6*l);
       gl_FragColor=vec4(c,1.);}`);
    this.standard = { fok: 5, dof: 0, blu: 0.55, str: 0, bel: 1, sat: 1.05, vig: 1, weiss: 0, schw: 0, ab: 0.02, warm: [1, 1, 1], sch: [0, 0, 0], ao: 1, aoR: 0.5, hell: 1, txt: 0, inv: 0, zoomb: 0, zoomp: [0.5, 0.5] };
    this.text = document.createElement('canvas'); this.text.width = b; this.text.height = h; this.tt = new THREE.CanvasTexture(this.text); this.tt.colorSpace = THREE.NoColorSpace; this.tt.premultiplyAlpha = true; this.tt.generateMipmaps = false; this.tt.minFilter = THREE.LinearFilter;
  }
  pass(m, u, ziel) { for (const k in u) { const x = m.uniforms[k]; if (Array.isArray(u[k])) x.value.set(...u[k]); else x.value = u[k]; } this.q.material = m; this.r.setRenderTarget(ziel); this.r.render(this.sz, this.oc); }
  szene(szene, kam, o, i = 0) {
    this.r.shadowMap.autoUpdate = !i; // Zwischenbilder teilen sich die Schatten
    const p = { ...this.standard, ...o }, r = this.r, nf = { nah: kam.near, fern: kam.far }, tz = this.a.depthTexture;
    r.setRenderTarget(this.a); r.setClearColor(0, 1); r.clear(); r.render(szene, kam);
    if (p.ao > 0) { this.pass(this.mAO, { tz, ...nf, inv: kam.projectionMatrixInverse, rad: p.aoR }, this.ao); }
    this.pass(this.mKomp, { ta: this.a.texture, tao: this.ao.texture, tz, ...nf, st: p.ao }, this.k);
  }
  // Bewegungsunschärfe: Zwischenbild i von n dazurechnen, die Tiefenunschärfe gleich mit
  sammle(szene, kam, o, i, n) {
    this.szene(szene, kam, o, i); const p = { ...this.standard, ...o }; if (p.dof > 0) this.scharf(p, this.k.texture, kam, i); if (!i) { this.r.setRenderTarget(this.su); this.r.setClearColor(0, 1); this.r.clear(); }
    this.r.autoClear = false; this.pass(this.mSum, { ta: this.k.texture, td: this.d.texture, dof: p.dof, g: 1 / n }, this.su); this.r.autoClear = true;
  }
  scharf(p, ta, kam, i = 0) { this.pass(this.mDof, { ta, tz: this.a.depthTexture, nah: kam.near, fern: kam.far, fok: p.fok, bl: p.dof, wn: i * 1.7 }, this.d2); this.pass(this.mGl, { ta: this.d2.texture }, this.d); }
  bild(szene, kam, o, t, gesammelt = false) {
    const p = { ...this.standard, ...o }, nf = { nah: kam.near, fern: kam.far }, tz = this.a.depthTexture; if (!gesammelt) this.szene(szene, kam, o); const bild = (gesammelt ? this.su : this.k).texture;
    if (gesammelt) p.dof = 0; else if (p.dof > 0) this.scharf(p, bild, kam);
    this.pass(this.mHell, { ta: bild, td: this.d.texture, dof: p.dof, sch: p.hell }, this.m[0][0]);
    for (let i = 1; i < 6; i++) { const q = this.m[i - 1][0]; this.pass(this.mAb, { ta: q.texture, px: [1 / q.width, 1 / q.height] }, this.m[i][0]); }
    let u = this.m[5][0];
    for (let i = 4; i >= 0; i--) { this.pass(this.mAuf, { ta: u.texture, tb: this.m[i][0].texture, px: [1 / u.width, 1 / u.height], k: 0.85 }, this.m[i][1]); u = this.m[i][1]; }
    if (p.str > 0) { const s = U.uSun.value.clone().multiplyScalar(1e3).add(kam.position).project(kam); const vor = s.z < 1 ? 1 : 0; p.str *= vor * weich(2.6, 1.1, Math.max(Math.abs(s.x), Math.abs(s.y))); if (p.str > 0) this.pass(this.mStr, { ta: bild, tz, ...nf, so: [s.x * 0.5 + 0.5, s.y * 0.5 + 0.5] }, this.g); }
    if (p.txt > 0) this.tt.needsUpdate = true;
    this.pass(this.mEnd, { ta: bild, td: this.d.texture, tb: u.texture, ts: this.g.texture, tt: this.tt, dof: p.dof, blu: p.blu * 0.28, str: p.str, bel: p.bel, sat: p.sat, vig: p.vig, zeit: t, weiss: p.weiss, schw: p.schw, ab: p.ab, warm: p.warm, sch: p.sch, txt: p.txt, inv: p.inv, zoomb: p.zoomb, zoomp: p.zoomp }, null);
  }
}

// Umgebungslicht (Spiegelungen) aus einer Szene backen
export function umgebung(r, szene, pos = V()) {
  const p = new THREE.PMREMGenerator(r); szene.position.set(-pos.x, -pos.y, -pos.z); szene.updateMatrixWorld(true);
  const t = p.fromScene(szene, 0.02, 0.1, 9900).texture; szene.position.set(0, 0, 0); return t;
}
