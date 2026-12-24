// Schriftzüge auf Schildern, Laternen und Tüchern. In Roblox: SurfaceGui mit TextLabel auf einem unsichtbaren Part.
import * as THREE from 'three';
import { mul, inv } from '../bau.js';
import { uniforms, GEMEINSAM } from './material.js';
export const SCHRIFT = { kanji: '900 {}px "Yuji Boku","Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif', titel: '700 {}px Fondamento,"Noto Serif JP",serif' };

export class Schriften {
  constructor(bild, plan, modell) {
    this.modell = modell; const L = plan.schilder; if (!L.length) return;
    const S = this.S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); let px = 2, py = 2, zh = 0; const merk = new Map();
    const uv = L.map((s) => {
      const k = s.text + '|' + s.farbe + '|' + s.art + '|' + (s.b / s.h).toFixed(2); if (merk.has(k)) return merk.get(k);
      const H = s.art === 'titel' ? 72 : s.h > 3 ? 190 : 112, W = Math.min(900, Math.round(H * s.b / s.h)); if (px + W + 4 > S) { px = 2; py += zh + 4; zh = 0; } zh = Math.max(zh, H);
      if (py + H > S) { merk.set(k, null); return null; }
      const n = [...s.text].length, hoch = s.art === 'kanji' && s.h > s.b * 1.4 && n > 1; let g = hoch ? Math.min(W * .92, H / n * .96) : H * .86; const f = (v) => (SCHRIFT[s.art] || SCHRIFT.titel).replace('{}', v);
      x.font = f(g); if (!hoch) { const m = x.measureText(s.text).width; if (m > W * .96) { g *= W * .96 / m; x.font = f(g); } }
      x.fillStyle = s.farbe; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (hoch) [...s.text].forEach((z, i) => x.fillText(z, px + W / 2, py + H * (i + .54) / n)); else x.fillText(s.text, px + W / 2, py + H * .54);
      const r = [px / S, 1 - (py + H) / S, W / S, H / S]; px += W + 4; merk.set(k, r); return r;
    });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace;
    this.l = L.map((s, i) => ({ s, uv: uv[i] })).filter((q) => q.uv);
    const n = this.l.length, g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv);
    this.A = ['a0', 'a1', 'a2', 'ur'].map((k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); g.instanceCount = n;
    const m = this.netz = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { ...uniforms, tex: { value: t } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `attribute vec4 a0, a1, a2, ur; varying vec2 vU; varying vec3 vW, vN; void main() { vU = ur.xy + uv * ur.zw; vec4 q = vec4(position, 1.); vec3 w = vec3(dot(a0, q), dot(a1, q), dot(a2, q)); vN = normalize(vec3(a0.z, a1.z, a2.z)); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
      fragmentShader: `varying vec2 vU; varying vec3 vW, vN; uniform sampler2D tex; ${GEMEINSAM} void main() { vec4 t = texture2D(tex, vU); if (t.a < .02) discard; vec2 uv = (vW.xz - uLichtRaum.xy) / uLichtRaum.zw; vec3 la = texture2D(uLichtA, uv).rgb; vec3 c = t.rgb * (uOben * .55 + uUnten * .2 + uLicht * max(dot(vN, uSonne), 0.) * .4 + la * .45 + .06); gl_FragColor = vec4(mitNebel(c, vW), t.a); }`,
    }));
    m.frustumCulled = false; m.renderOrder = 3; bild.szene.add(m);
    this.l.forEach((q, i) => { if (q.s.gruppe >= 0 && modell) q.lok = mul(inv(plan.gruppen[q.s.gruppe].cf), q.s.cf); this._setze(i, q.s.cf, q); this.A[3].setXYZW(i, ...q.uv); });
  }
  _setze(i, c, q) { const b = q.s.b, h = q.s.h; this.A[0].setXYZW(i, c[3] * b, c[4] * h, c[5], c[0]); this.A[1].setXYZW(i, c[6] * b, c[7] * h, c[8], c[1]); this.A[2].setXYZW(i, c[9] * b, c[10] * h, c[11], c[2]); }
  schritt() { if (!this.l) return; this.l.forEach((q, i) => { if (q.lok) this._setze(i, mul(this.modell.gr[q.s.gruppe].welt, q.lok), q); }); for (let k = 0; k < 3; k++) this.A[k].needsUpdate = true; }
}
