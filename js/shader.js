// Shader über allen Seiten: eine WebGL-Ebene, die über dem Inhalt liegt und ihn nicht berührt (keine Klicks).
//
// Sie legt Licht wie in einer Schatzkammer darüber: warme Lichtstrahlen von oben, ein Schimmer, der langsam
// über die Seite zieht, schwebender Goldstaub, ein Lichtschein am Mauszeiger, Vignette und feines Filmkorn.
// Gezeichnet wird in halber Auflösung mit höchstens 30 Bildern pro Sekunde; im Hintergrund-Tab steht sie still.
//
// Einstellungen (Spiel → Einstellungen): Grafik „niedrig“ = nur Vignette in CSS, kein WebGL.
// „Weniger Partikel“ = ohne Goldstaub. „Animationen überspringen“ oder „Bewegung reduzieren“ = ein stilles Bild.
// Eine Seite kann die Ebene mit <html data-fx="aus"> abschalten, eingebettete Seiten (iframe) bekommen keine.

import { loadSettings, skipAnimations } from './settings.js';

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 R;      // Größe in Pixeln
uniform float T;     // Zeit in Sekunden
uniform vec2 M;      // Maus (0..1, y nach oben), außerhalb = -1
uniform float S;     // Scroll-Position in Pixeln
uniform float D;     // Goldstaub an (1) oder aus (0)

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h21(vec2(i,1.7)),h21(vec2(i+1.,1.7)),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}

void main(){
  vec2 uv=gl_FragCoord.xy/R;
  float asp=R.x/R.y;
  vec2 q=vec2((uv.x-.5)*asp,uv.y);

  // Lichtstrahlen aus einer Quelle oberhalb der Seite, wandern beim Scrollen leicht mit
  vec2 src=vec2(-.28*asp,1.35+S*.00006);
  vec2 d=q-src;
  float ang=atan(d.x,-d.y);
  float rays=n1(ang*11.+T*.12)*.65+n1(ang*26.-T*.08)*.35;
  rays=pow(rays,2.2)*smoothstep(1.9,.15,length(d));
  vec2 src2=vec2(.42*asp,1.25);
  vec2 d2=q-src2;
  float rays2=pow(n1(atan(d2.x,-d2.y)*15.+T*.09),3.)*smoothstep(1.4,.1,length(d2));

  // Nebel, der langsam zieht
  float fog=fbm(q*1.6+vec2(T*.015,-T*.01-S*.0004));

  // Schimmer: breites Lichtband, das alle 11 Sekunden schräg über die Seite zieht
  float band=fract(T/11.)*3.2-1.1;
  float sweep=exp(-pow((uv.x*.8+uv.y*.45-band)*7.,2.))*.55;

  // Goldstaub: Punkte in einem Raster, die aufsteigen und funkeln
  float dust=0.;
  if(D>.5){
    for(int l=0;l<3;l++){
      float fl=float(l);
      float sc=14.+fl*9.;
      vec2 g=q*sc+vec2(sin(T*.07+fl)*2.,T*(.22+fl*.07)+S*.002*(1.+fl));
      vec2 id=floor(g),f=fract(g)-.5;
      float r=h21(id+fl*13.);
      if(r>.82){
        vec2 o=vec2(h21(id+3.1),h21(id+7.7))-.5;
        float dd=length(f-o*.7);
        float tw=.5+.5*sin(T*(1.5+r*3.)+r*40.);
        dust+=smoothstep(.09-fl*.02,0.,dd)*tw*(.55-fl*.12);
      }
    }
  }

  // Lichtschein am Mauszeiger
  float glow=0.;
  if(M.x>=0.){vec2 m=vec2((M.x-.5)*asp,M.y);glow=exp(-pow(length(q-m)*3.2,2.))*.6;}

  // Vignette
  vec2 c=uv-.5;
  float vig=smoothstep(.35,.95,length(c*vec2(1.,1.15)));

  // Filmkorn, jedes Bild neu
  float grain=h21(gl_FragCoord.xy+fract(T*7.31)*311.)-.5;

  vec3 gold=vec3(1.,.82,.48), warm=vec3(1.,.7,.42), cool=vec3(.62,.66,1.);
  vec3 col=vec3(0.);
  float a=0.;
  vec3 light=gold*(rays*.11+rays2*.06+sweep*.05+dust*.75+glow*.05)+mix(cool,warm,fog)*fog*fog*.035;
  float la=clamp(rays*.11+rays2*.06+sweep*.05+dust*.75+glow*.05+fog*fog*.035,0.,.9);
  col+=light; a+=la;
  // Vignette dunkelt ab (schwarz mit Deckkraft, vormultipliziert)
  a=a+(1.-a)*vig*.42;
  // Korn: hell und dunkel um Null herum
  float gk=grain*.07;
  col+=vec3(max(gk,0.));
  a=clamp(a+abs(gk),0.,1.);
  gl_FragColor=vec4(col,a);
}`;

function start() {
  const html = document.documentElement;
  if (html.dataset.fx === 'aus' || self !== top || document.querySelector('.fx-shader')) return;
  const set = loadSettings();

  // Vignette als CSS: Grundlage für alle Fälle, auch ohne WebGL
  // Lage direkt am Element, damit es auch auf Seiten ohne css/theme.css (z. B. eventshops/) stimmt
  const LAYER = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;';
  const vign = document.createElement('div');
  vign.className = 'fx-vignette';
  vign.style.cssText = LAYER + 'background:radial-gradient(120% 95% at 50% 45%,transparent 55%,#05040899 100%)';
  vign.setAttribute('aria-hidden', 'true');
  document.body.append(vign);
  if (set.quality === 'niedrig') return;

  const cv = document.createElement('canvas');
  cv.className = 'fx-shader';
  cv.style.cssText = LAYER;
  cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return;

  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['R', 'T', 'M', 'S', 'D'].map((k) => [k, gl.getUniformLocation(prog, k)]));
  gl.uniform1f(U.D, set.fewerParticles ? 0 : 1);

  document.body.append(cv);
  html.classList.add('has-fx');
  vign.remove();

  // halbe Auflösung reicht: Licht und Staub sind weich, Korn wird dadurch etwas gröber und filmischer
  const scale = set.quality === 'hoch' ? 0.75 : 0.5;
  const size = () => {
    const w = Math.max(1, Math.round(innerWidth * scale)), h = Math.max(1, Math.round(innerHeight * scale));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(U.R, w, h);
  };
  size();
  addEventListener('resize', size, { passive: true });

  // Maus weich nachziehen
  let mx = -1, my = -1, tx = -1, ty = -1;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX / innerWidth;
    ty = 1 - e.clientY / innerHeight;
    if (mx < 0) { mx = tx; my = ty; }
  }, { passive: true });
  document.addEventListener('pointerleave', () => (tx = ty = mx = my = -1));

  const draw = (t) => {
    if (tx >= 0) { mx += (tx - mx) * 0.12; my += (ty - my) * 0.12; }
    gl.uniform1f(U.T, t);
    gl.uniform2f(U.M, mx, my);
    gl.uniform1f(U.S, scrollY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  if (skipAnimations()) {
    draw(4.2);
    addEventListener('resize', () => draw(4.2), { passive: true });
    return;
  }

  let last = 0, raf = 0;
  const t0 = performance.now();
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return;
    last = now;
    draw((now - t0) / 1000);
  };
  raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(loop);
  });
  cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); cv.remove(); html.classList.remove('has-fx'); document.body.append(vign); });
}

if (document.body) start();
else addEventListener('DOMContentLoaded', start, { once: true });
