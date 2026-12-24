// Nachbearbeitung: HDR-Bild → Überstrahlen (Bloom) → Lichtstrahlen → Tonwerte, Farbstimmung, Vignette
import * as THREE from 'three';

const VS = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const mat = (fs, uni, extra) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: `varying vec2 vUv;\n${fs}`, uniforms: uni, depthTest: false, depthWrite: false, ...extra });

export class Post {
  constructor(r) {
    this.r = r;
    this.szene = new THREE.Scene(); this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.szene.add(this.quad);
    this.hell = mat(`uniform sampler2D t; uniform vec2 px; uniform float schwelle;
      vec3 h(vec2 o) { vec3 c = min(texture2D(t, vUv + o * px).rgb, vec3(24.)); float l = max(max(c.r, c.g), c.b); return c * (max(l - schwelle, 0.) / max(l, .001)) / (1. + l * .18); }
      void main() { gl_FragColor = vec4((h(vec2(-.5, -.5)) + h(vec2(.5, -.5)) + h(vec2(-.5, .5)) + h(vec2(.5, .5))) * .25, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, schwelle: { value: 1.05 } });
    this.runter = mat(`uniform sampler2D t; uniform vec2 px;
      void main() { vec3 s = texture2D(t, vUv).rgb * 4.; s += texture2D(t, vUv + px * vec2(-1., -1.)).rgb; s += texture2D(t, vUv + px * vec2(1., -1.)).rgb; s += texture2D(t, vUv + px * vec2(-1., 1.)).rgb; s += texture2D(t, vUv + px).rgb; gl_FragColor = vec4(s / 8., 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.hoch = mat(`uniform sampler2D t; uniform vec2 px; uniform float k;
      void main() { vec3 s = vec3(0.); s += texture2D(t, vUv + px * vec2(-2., 0.)).rgb; s += texture2D(t, vUv + px * vec2(2., 0.)).rgb; s += texture2D(t, vUv + px * vec2(0., -2.)).rgb; s += texture2D(t, vUv + px * vec2(0., 2.)).rgb;
      s += 2. * texture2D(t, vUv + px * vec2(-1., 1.)).rgb; s += 2. * texture2D(t, vUv + px * vec2(1., 1.)).rgb; s += 2. * texture2D(t, vUv + px * vec2(-1., -1.)).rgb; s += 2. * texture2D(t, vUv + px * vec2(1., -1.)).rgb; gl_FragColor = vec4(s / 12. * k, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.strahl = mat(`uniform sampler2D t; uniform vec2 sonne; uniform float k;
      void main() { vec2 d = (sonne - vUv) / 22.; vec2 u = vUv; vec3 s = vec3(0.); float w = 1.; float j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); u += d * j;
      for (int i = 0; i < 22; i++) { vec3 c = texture2D(t, u).rgb; s += c * w; w *= .93; u += d; } gl_FragColor = vec4(s * k / 22., 1.); }`, { t: { value: null }, sonne: { value: new THREE.Vector2() }, k: { value: 1 } });
    this.ende = mat(`uniform sampler2D t, b, s; uniform float bel, bk, sk, zeit, vig, blitz, dunkel, geist, saett; uniform vec3 hebung, gewinn, blitzF;
      vec3 aces(vec3 x) { x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main() {
        vec2 q = vUv - .5; float r2 = dot(q, q);
        vec3 c = texture2D(t, vUv).rgb;
        if (geist > .01) { vec2 o = q * r2 * .035 * geist; c = vec3(texture2D(t, vUv + o).r, c.g, texture2D(t, vUv - o).b); }
        c += texture2D(b, vUv).rgb * bk + texture2D(s, vUv).rgb * sk;
        c *= bel; c = aces(c);
        c = c * gewinn + hebung * (1. - c);
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, saett);
        c *= 1. - vig * smoothstep(.12, .62, r2);
        c = mix(c, blitzF, blitz); c *= 1. - dunkel;
        c = pow(max(c, 0.), vec3(1. / 2.2));
        c += (fract(sin(dot(gl_FragCoord.xy + zeit * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5) / 170.;
        gl_FragColor = vec4(c, 1.);
      }`, { t: { value: null }, b: { value: null }, s: { value: null }, bel: { value: 1 }, bk: { value: .55 }, sk: { value: 0 }, zeit: { value: 0 }, vig: { value: .55 }, blitz: { value: 0 }, blitzF: { value: new THREE.Color(1, 1, 1) }, dunkel: { value: 0 }, geist: { value: 0 }, saett: { value: 1.12 }, hebung: { value: new THREE.Vector3(.012, .004, .03) }, gewinn: { value: new THREE.Vector3(1.03, 1, .99) } });
    // Bild mit durchsichtigem Grund (Münzen und Waren in der Oberfläche)
    this.frei = mat(`uniform sampler2D t, b; uniform float bel;
      vec3 aces(vec3 x) { x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main() { vec4 h = texture2D(t, vUv); vec3 g = texture2D(b, vUv).rgb * .5; vec3 c = aces((h.rgb + g) * bel); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.12); float gl = max(max(g.r, g.g), g.b);
      float a = clamp(h.a + (1. - h.a) * min(1., gl * 1.1), 0., 1.); c = pow(max(c, 0.), vec3(1. / 2.2)); gl_FragColor = vec4(h.a > .5 ? c : c / max(a, .02) * min(1., a * 1.6), a); }`, { t: { value: null }, b: { value: null }, bel: { value: 1 } });
    this.stufen = []; this.bloomAn = true; this.strahlen = true;
  }
  groesse(w, h, proben, bloomTeiler = 2) {
    for (const t of [this.hdr, ...this.stufen, this.st]) t && t.dispose();
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.hdr = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: proben });
    this.stufen = [];
    let x = Math.max(4, Math.floor(w / bloomTeiler)), y = Math.max(4, Math.floor(h / bloomTeiler));
    for (let i = 0; i < 6 && x > 6 && y > 6; i++) { this.stufen.push(new THREE.WebGLRenderTarget(x, y, o)); x = x >> 1; y = y >> 1; }
    this.st = new THREE.WebGLRenderTarget(Math.max(4, w >> 2), Math.max(4, h >> 2), o);
    this.w = w; this.h = h;
  }
  pass(m, ziel, loeschen = true) { this.quad.material = m; this.r.setRenderTarget(ziel); this.r.autoClear = false; if (loeschen) this.r.clear(true, false, false); this.r.render(this.szene, this.kam); }
  leuchten() { const S = this.stufen; this.hell.uniforms.t.value = this.hdr.texture; this.hell.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.hell, S[0]); for (let i = 1; i < S.length; i++) { this.runter.uniforms.t.value = S[i - 1].texture; this.runter.uniforms.px.value.set(1 / S[i - 1].width, 1 / S[i - 1].height); this.pass(this.runter, S[i]); } for (let i = S.length - 1; i > 0; i--) { this.hoch.uniforms.t.value = S[i].texture; this.hoch.uniforms.px.value.set(.5 / S[i].width, .5 / S[i].height); this.hoch.uniforms.k.value = .85; this.pass(this.hoch, S[i - 1], false); } return S[0].texture; }
  zeige(zeit, sonneUv, strahlKraft) {
    const S = this.stufen, e = this.ende.uniforms;
    if (this.bloomAn && S.length) {
      this.hell.uniforms.t.value = this.hdr.texture; this.hell.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.hell, S[0]);
      for (let i = 1; i < S.length; i++) { this.runter.uniforms.t.value = S[i - 1].texture; this.runter.uniforms.px.value.set(1 / S[i - 1].width, 1 / S[i - 1].height); this.pass(this.runter, S[i]); }
      const k = [1, .95, .9, .85, .8, .75];
      if (this.strahlen && sonneUv && strahlKraft > .01) { this.strahl.uniforms.t.value = S[1].texture; this.strahl.uniforms.sonne.value.copy(sonneUv); this.strahl.uniforms.k.value = strahlKraft; this.pass(this.strahl, this.st); e.s.value = this.st.texture; e.sk.value = 1; } else { e.sk.value = 0; e.s.value = S[S.length - 1].texture; }
      for (let i = S.length - 1; i > 0; i--) { this.hoch.uniforms.t.value = S[i].texture; this.hoch.uniforms.px.value.set(.5 / S[i].width, .5 / S[i].height); this.hoch.uniforms.k.value = k[i]; this.pass(this.hoch, S[i - 1], false); }
      e.b.value = S[0].texture;
    } else { e.bk.value = 0; e.sk.value = 0; }
    e.t.value = this.hdr.texture; e.zeit.value = zeit % 10;
    this.pass(this.ende, null, true);
  }
}
