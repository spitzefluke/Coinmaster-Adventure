// Himmelsrochen: riesige Gleiter mit leuchtenden Linien; am Ende die mechanische Eule aus dem Labor.
// Rochen: Der Flügelschlag läuft als Welle durch den Vertex-Shader.
// Lokal: Kopf nach +z, Rücken nach +y, Länge ohne Schwanz 1, Spannweite 2,5.
import * as THREE from 'three';
import { V, C, mat, mix, klemm, weich, rausch } from './kern.js';
import { netzAus, ei, eins, kegel } from './form.js';

const kurve = (P, s) => { let i = 1; while (i < P.length - 1 && s > P[i][0]) i++; const a = P[i - 1], b = P[i], v = P[i - 2] || a, n = P[i + 1] || b, t = klemm((s - a[0]) / (b[0] - a[0])), h = b[0] - a[0], ma = (b[1] - v[1]) / (b[0] - v[0] || 1) * h, mb = (n[1] - a[1]) / (n[0] - a[0] || 1) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * ma + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * mb; };
const VORN = [[0, 0.50], [0.09, 0.495], [0.18, 0.455], [0.32, 0.385], [0.5, 0.25], [0.7, 0.04], [0.86, -0.17], [1, -0.40]], HINTEN = [[0, -0.47], [0.05, -0.45], [0.13, -0.36], [0.3, -0.16], [0.5, -0.09], [0.7, -0.14], [0.86, -0.26], [1, -0.415]], DICK = [[0, 0.120], [0.1, 0.112], [0.2, 0.080], [0.35, 0.046], [0.5, 0.028], [0.72, 0.013], [1, 0.002]];
let _geo;
function rochenGeo() {
  if (_geo) return _geo; const p = [], uv = [], te = [], idx = [], NU = 132, NV = 34; // te: 1 Rücken, −1 Bauch, 2 Schwanz und Lappen, 3 Auge
  for (const ob of [1, -1]) { const o = p.length / 3; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, s = Math.abs(u), v = j / NV, a = kurve(VORN, s), b = kurve(HINTEN, s), f = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.60))), 0.72); const buckel = ob > 0 ? 0.030 * Math.exp(-Math.pow((s - 0.115) / 0.035, 2) - Math.pow((v - 0.13) / 0.08, 2)) : 0; p.push(u * 1.25, ob * kurve(DICK, s) * f * (ob > 0 ? 1.12 : 0.72) + buckel, mix(a, b, v)); uv.push(s, v); te.push(ob); if (i < NU && j < NV) { const q = o + j * (NU + 1) + i; if (ob > 0) idx.push(q, q + 1, q + NU + 1, q + 1, q + NU + 2, q + NU + 1); else idx.push(q, q + NU + 1, q + 1, q + 1, q + NU + 1, q + NU + 2); } } }
  const rohr = (punkte, r, n, sx, sy, teil) => { const k = new THREE.CatmullRomCurve3(punkte), o = p.length / 3, S = 10; for (let i = 0; i <= n; i++) { const q = k.getPoint(i / n), t = k.getTangent(i / n), x = V(0, 1, 0).cross(t).normalize(), y = t.clone().cross(x); for (let j = 0; j <= S; j++) { const w = j / S * 6.2832, rr = r(i / n); p.push(q.x + (x.x * Math.cos(w) * sx + y.x * Math.sin(w) * sy) * rr, q.y + (x.y * Math.cos(w) * sx + y.y * Math.sin(w) * sy) * rr, q.z + (x.z * Math.cos(w) * sx + y.z * Math.sin(w) * sy) * rr); uv.push(0, i / n); te.push(teil); if (i < n && j < S) { const a = o + i * (S + 1) + j, b = a + S + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } } } };
  rohr([V(0, 0.02, -0.40), V(0, 0.01, -0.80), V(0, 0, -1.4), V(0, 0, -2.1)], (f) => mix(0.030, 0.0025, Math.pow(f, 0.6)), 60, 1, 1, 2);
  for (const s of [-1, 1]) { rohr([V(s * 0.115, 0, 0.44), V(s * 0.150, -0.012, 0.54), V(s * 0.140, -0.035, 0.64), V(s * 0.100, -0.060, 0.70)], (f) => 0.030 * (1 - 0.75 * f * f), 18, 0.42, 1.25, 2); rohr([V(s * 0.05, 0.01, -0.40), V(s * 0.085, 0, -0.52), V(s * 0.095, -0.005, -0.66)], (f) => 0.030 * Math.sin(Math.PI * mix(0.25, 1, f)) + 0.001, 12, 1.2, 0.22, 2); }
  for (const s of [-1, 1]) { const k = new THREE.SphereGeometry(0.0125, 12, 9), q = k.attributes.position, o = p.length / 3; for (let i = 0; i < q.count; i++) { p.push(q.getX(i) + s * 0.148, q.getY(i) + 0.034, q.getZ(i) + 0.425); uv.push(0, 0); te.push(3); } for (const i of k.index.array) idx.push(o + i); }
  const g = _geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aTeil', new THREE.Float32BufferAttribute(te, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const FORM = `uniform float uPh,uSl,uKr;attribute float aTeil;varying float vTe;varying vec2 vUu;
 vec3 ro(vec3 p){float s=abs(p.x)/1.25,k=sin(uPh-2.0*s+.8*p.z);float h=uSl*(.46*pow(s,1.65)*k+.05*s)-uSl*.045*sin(uPh)*(1.-s);p.y+=h;p.x*=1.-.13*uSl*s*s*abs(k);float q=smoothstep(-.42,-2.1,p.z);p.y+=q*.22*uSl*sin(uPh-2.2-2.6*q);p.x+=uKr*(p.z+.1)*abs(p.z+.1)*-.55+q*.14*sin(uPh*.5-2.*q);return p;}`;
export class Rochen {
  constructor() {
    this.u = { uPh: { value: 0 }, uSl: { value: 1 }, uKr: { value: 0 }, uLe: { value: 1 }, uLf: { value: C('#6df0de') } };
    const m = mat({ color: '#ffffff', roughness: 0.52, side: THREE.DoubleSide, envMapIntensity: 0.8 }, {
      u: this.u, vkopf: FORM, vert: 'vTe=aTeil;vUu=uv;transformed=ro(position);', kopf: 'varying float vTe;varying vec2 vUu;uniform float uLe;uniform vec3 uLf;',
      vnorm: 'vec3 a1=normalize(cross(objectNormal,abs(objectNormal.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),a2=cross(objectNormal,a1),q0=ro(position);objectNormal=normalize(cross(ro(position+a1*.012)-q0,ro(position+a2*.012)-q0));',
      farbe: `float s=vUu.x,v=vUu.y,ruecken=step(.5,vTe)*step(vTe,1.5),bauch=step(vTe,-.5),fl=fbm2(vO.xz*vec2(7.,5.)+3.),fe=fbm2(vO.xz*38.);vec3 ob=mix(vec3(.020,.030,.050),vec3(.060,.085,.115),fl);ob*=.7+.6*fe;
        float tupf=smoothstep(.66,.74,n2(vO.xz*46.))*smoothstep(.10,.45,s)+smoothstep(.70,.76,n2(vO.xz*24.+7.))*.7;ob=mix(ob,vec3(.34,.42,.46),tupf*.55);ob=mix(ob,vec3(.24,.30,.34),smoothstep(.05,.0,v)*.5);
        vec3 un=mix(vec3(.36,.35,.36),vec3(.16,.17,.21),smoothstep(.25,.95,s+.25*(fl-.5)));un*=.65+.6*fl;float kiem=smoothstep(.10,.04,abs(fract(v*15.)-.5))*step(.16,v)*step(v,.50)*smoothstep(.035,.05,s)*smoothstep(.115,.10,s);un*=1.-.75*kiem;
        diffuseColor.rgb=mix(ob,un,bauch);if(vTe>2.5)diffuseColor.rgb=vec3(.01);`,
      glanz: 'roughnessFactor*=.75+.6*fe;', hoehe: '(.010*fe+.006*fbm2(vO.xz*90.))*step(vTe,1.5)',
      licht: `float puls=.55+.45*sin(s*8.-uT*1.5+v*2.);float r1=smoothstep(.055,.0,abs(fract(s*6.5+.55*v*v+.10*fl)-.5)*(1.6-s))*smoothstep(.10,.22,s)*smoothstep(.99,.8,s)*smoothstep(.04,.16,v)*smoothstep(.98,.70,v);float r2=smoothstep(.022,.0,abs(v-.115-.02*sin(s*30.)))*smoothstep(.12,.2,s);float r3=smoothstep(.010,.0,abs(vO.x))*step(vO.z,.40)*step(.35,fract(vO.z*16.));
        float li=(r1*.65+r2+r3*.9)*(vTe>1.5?0.:1.)*(bauch>.5?.75:1.);vec3 vb=normalize(vWP-cameraPosition);float duenn=smoothstep(.22,.9,s)+.5*smoothstep(.85,1.,v);totalEmissiveRadiance+=uLf*uLe*li*puls*1.5+uSunC*vec3(.30,.13,.09)*duenn*(.04+.55*pow(max(dot(vb,uSun),0.),5.))*step(vTe,1.5);
        if(vTe>1.5&&vTe<2.5)totalEmissiveRadiance+=uLf*uLe*.5*smoothstep(.25,.0,abs(fract(v*9.-uT*.4)-.5))*step(vO.z,-.45);if(vTe>2.5)totalEmissiveRadiance+=vec3(2.4,1.7,.8)*uLe;`,
    });
    this.w = new THREE.Mesh(rochenGeo(), m); this.w.frustumCulled = false; this.w.castShadow = false; this.w.receiveShadow = false; this.w.rotation.order = 'YXZ';
  }
  // p: Ort, ri: Flugrichtung, g: Größe (Länge ohne Schwanz in Metern), neig: Schräglage, ph: Phase des Flügelschlags, sl: Ausschlag, kr: Kurve
  setze(p, ri, g, { neig = 0, ph = 0, sl = 1, kr = 0, le = 1 } = {}) { const w = this.w; w.visible = true; w.position.copy(p); w.scale.setScalar(g); w.rotation.set(-Math.atan2(ri.y, Math.hypot(ri.x, ri.z)) + 0.05 * Math.sin(ph + 1.2) * sl, Math.atan2(ri.x, ri.z), neig); this.u.uPh.value = ph; this.u.uSl.value = sl; this.u.uKr.value = kr; this.u.uLe.value = le; }
}
// Fliegt eine Kurve ab: bahn(t) → Ort. Richtung, Schräglage und Krümmung folgen daraus.
export function fliege(r, bahn, t, g, o = {}) { const e = 0.6, a = bahn(t - e), b = bahn(t), c = bahn(t + e), v = c.clone().sub(a), v1 = b.clone().sub(a), v2 = c.clone().sub(b); let d = Math.atan2(v2.x, v2.z) - Math.atan2(v1.x, v1.z); d = Math.atan2(Math.sin(d), Math.cos(d)) / e; r.setze(b, v, g, { neig: klemm(d * 2.6, -0.8, 0.8), kr: klemm(d * 0.8, -0.5, 0.5), ph: t * (o.takt ?? 1.35) + (o.phase || 0), sl: o.sl ?? 1, le: o.le ?? 1 }); }

// Mechanische Eule aus Messing, rund 24 cm hoch. Blickt nach +z; der Kopf lässt sich fast ganz herumdrehen.
let _eule;
function euleGeo() {
  if (_eule) return _eule; const h = 0.0026;
  const rumpf = netzAus((x, y, z) => { const ax = Math.abs(x); let d = eins(ei(x, y, z, [0, 0.080, -0.002], [0.050, 0.074, 0.046]), ei(x, y, z, [0, 0.092, 0.014], [0.044, 0.056, 0.038]), 0.02); d = eins(d, kegel(x, y, z, [0, 0.040, -0.034], [0, 0.004, -0.074], 0.024, 0.012), 0.012); d = eins(d, kegel(x, y, z, [0, 0.138, 0], [0, 0.156, 0.002], 0.034, 0.031), 0.012); for (const [a, b] of [[-0.012, 0.034], [0.002, 0.040], [0.015, 0.032]]) d = eins(d, kegel(ax, y, z, [0.022, 0.012, 0.016], [0.022 + a, 0.004, 0.016 + b], 0.0068, 0.0036), 0.004); return d; }, [-0.062, -0.004, -0.092], [0.062, 0.172, 0.064], h);
  const kopf = netzAus((x, y, z) => { const ax = Math.abs(x); let d = eins(ei(x, y, z, [0, 0, 0], [0.050, 0.041, 0.043]), ei(ax, y, z, [0.021, 0.002, 0.020], [0.027, 0.027, 0.024]), 0.012); d = eins(d, kegel(ax, y, z, [0.006, 0.014, 0.042], [0.040, 0.036, 0.022], 0.0060, 0.0056), 0.006); d = eins(d, kegel(ax, y, z, [0.036, 0.030, 0.010], [0.052, 0.066, -0.002], 0.0125, 0.0022), 0.010); return eins(d, kegel(x, y, z, [0, -0.004, 0.042], [0, -0.024, 0.053], 0.0072, 0.0018), 0.003); }, [-0.066, -0.046, -0.050], [0.066, 0.076, 0.062], h);
  const fl = netzAus((x, y, z) => { let d = ei(x, y, z, [0.004, -0.040, -0.006], [0.0105, 0.058, 0.032]); d = eins(d, kegel(x, y, z, [0.004, -0.06, -0.016], [0.002, -0.110, -0.040], 0.013, 0.004), 0.010); return d; }, [-0.014, -0.122, -0.052], [0.022, 0.026, 0.034], h); return (_eule = { rumpf, kopf, fl });
}
export class Eule {
  constructor() {
    const G = euleGeo(), w = this.w = new THREE.Group(), fed = (n) => ({ farbe: `float ew=atan(vO.x,vO.z)*${n[0]},er=vO.y*${n[1]},ez=floor(er);vec2 ef=vec2(fract(ew+.5*mod(ez,2.))-.5,fract(er));float es=length(vec2(ef.x*1.55,(1.0-ef.y)*.92));float sc=smoothstep(.98,.80,es);float ki=smoothstep(.05,.02,abs(ef.x))*sc;diffuseColor.rgb*=mix(.30,1.,sc)*(.70+.5*h21(vec2(floor(ew+.5*mod(ez,2.)),ez)));`, hoehe: '.0016*sc*(1.-ef.y)+.0004*ki', glanz: 'roughnessFactor=mix(.6,roughnessFactor,sc);' }), me = mat({ color: '#b9853a', metalness: 1, roughness: 0.32 }, fed(['3.9', '64.'])), kp = mat({ color: '#a87634', metalness: 1, roughness: 0.34 }, fed(['5.1', '86.'])), fm = mat({ color: '#5a4a3a', metalness: 0.9, roughness: 0.4 }, fed(['2.2', '46.'])), hell = mat({ color: '#e0b060', metalness: 1, roughness: 0.22 });
    const M = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; }; this.rumpf = M(G.rumpf, me); w.add(this.rumpf); const k = this.kopf = new THREE.Group(); k.add(M(G.kopf, kp)); w.add(k); this.fl = [1, -1].map((s) => { const g = new THREE.Group(), q = M(G.fl, fm); g.add(q); g.position.set(s * 0.045, 0.122, 0); q.scale.x = s; w.add(g); return g; });
    this.u = { uFa: { value: V(1, 0.55, 0.15) }, uHe: { value: 1 }, uPu: { value: 0.4 }, uLi: { value: 0 } }; const am = mat({ color: '#050505', roughness: 0.08 }, { u: this.u, kopf: 'uniform vec3 uFa;uniform float uHe,uPu,uLi;', licht: 'vec2 q=vO.xy/.0150;float r=length(q);float ir=smoothstep(uPu,uPu+.07,r)*smoothstep(1.,.90,r);float st=.70+.5*sin(atan(q.y,q.x)*22.);totalEmissiveRadiance+=uFa*uHe*(ir*st*2.2+.5*smoothstep(.12,.0,abs(r-uPu-.05)))*step(uLi*2.-1.,1.-abs(q.y)*1.-uLi)*(1.-uLi);' });
    for (const s of [1, -1]) { const a = new THREE.Group(); a.position.set(s * 0.0215, 0.003, 0.0425); a.rotation.y = s * 0.24; a.add(M(new THREE.TorusGeometry(0.0172, 0.0036, 10, 36), hell), M(new THREE.TorusGeometry(0.0215, 0.0014, 6, 36), hell), M(new THREE.CircleGeometry(0.0165, 36).translate(0, 0, 0.0006), am)); k.add(a); }
    const sr = M(new THREE.CylinderGeometry(0.017, 0.017, 0.006, 14), hell); sr.position.set(0, 0.098, -0.050); sr.rotation.x = 1.45; w.add(sr); const st = new THREE.Group(); st.add(M(new THREE.CylinderGeometry(0.003, 0.003, 0.03, 8), hell)); const bu = M(new THREE.TorusGeometry(0.011, 0.0028, 7, 20), hell); bu.position.y = 0.024; st.add(bu); st.position.set(0, 0.100, -0.066); st.rotation.x = -1.65; w.add(st); this.schluessel = st; // Aufziehschlüssel im Rücken
  }
  // gier, nick, roll: Kopf (ohne Angabe schaut sie sich ruckweise um); hock 0–1 duckt sich, fluegel 0–1 gespreizt, pup Pupille
  setze({ t = 0, gier, nick = 0, roll, farbe = '#ff9a38', hell = 1, hock = 0, fluegel = 0, pup = 0.42, lid } = {}) {
    const n = Math.floor(t / 1.5), f = weich(0.80, 0.97, t / 1.5 - n), z = (k, s) => rausch(k * 5.3 + 0.5, s) - 0.5, g = gier ?? 2.4 * mix(z(n, 3), z(n + 1, 3), f), b = Math.pow(Math.max(0, Math.sin(t * 1.7)), 60); this.kopf.position.set(0, 0.176 - 0.034 * hock, 0.004); this.kopf.rotation.set(nick, g, roll ?? 0.5 * mix(z(n, 8), z(n + 1, 8), f), 'YXZ'); this.rumpf.scale.set(1 + 0.06 * hock, 1 - 0.18 * hock, 1 + 0.06 * hock);
    this.fl.forEach((q, i) => { const s = i ? -1 : 1; q.position.y = 0.122 - 0.024 * hock; q.rotation.set(-0.1 * fluegel, 0, s * (0.10 + 1.35 * fluegel)); }); this.schluessel.rotation.y = t * 1.1; this.u.uFa.value.set(...C(farbe).toArray()); this.u.uHe.value = hell; this.u.uPu.value = pup; this.u.uLi.value = lid ?? b;
  }
}
