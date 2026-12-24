// Grundformen als Geometrie, passend zu den Roblox-Parts (Einheitsgröße 1×1×1, mittig)
import * as THREE from 'three';

export function keilGeo() {
  // WedgePart: volle Höhe hinten (+Z), läuft nach vorne (-Z) auf null aus
  const a = [-.5, -.5, -.5], b = [.5, -.5, -.5], c = [.5, -.5, .5], d = [-.5, -.5, .5], e = [-.5, .5, .5], f = [.5, .5, .5];
  const n = 1 / Math.SQRT2, pos = [], nor = [];
  const drei = (p, q, r, N) => { pos.push(...p, ...q, ...r); nor.push(...N, ...N, ...N); };
  drei(a, b, c, [0, -1, 0]); drei(a, c, d, [0, -1, 0]);
  drei(d, c, f, [0, 0, 1]); drei(d, f, e, [0, 0, 1]);
  drei(a, f, b, [0, n, -n]); drei(a, e, f, [0, n, -n]);
  drei(a, d, e, [-1, 0, 0]); drei(b, f, c, [1, 0, 0]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
const zylGeo = (n) => { const g = new THREE.CylinderGeometry(.5, .5, 1, n, 1); g.rotateZ(-Math.PI / 2); g.deleteAttribute('uv'); return g; };
const kugelGeo = (a, b) => { const g = new THREE.SphereGeometry(.5, a, b); g.deleteAttribute('uv'); return g; };

let F;
export function formen() {
  if (F) return F;
  const block = new THREE.BoxGeometry(1, 1, 1); block.deleteAttribute('uv');
  F = { b: block, w: keilGeo(), z1: zylGeo(8), z2: zylGeo(16), z3: zylGeo(56), k1: kugelGeo(8, 5), k2: kugelGeo(15, 10), k3: kugelGeo(28, 18) };
  return F;
}
// Form mit Feinheit nach Größe
export function formSchluessel(t) {
  if (t.form === 'b' || t.form === 'w') return t.form;
  const d = t.form === 'z' ? t.g[1] : Math.max(...t.g);
  if (t.fein) return (t.form === 'z' ? 'z' : 'k') + (d < .3 ? 1 : d < (t.form === 'z' ? .8 : 1.1) ? 2 : 3);
  return (t.form === 'z' ? 'z' : 'k') + (d < 1 ? 1 : d < 13 ? 2 : 3);
}
export const matForm = (k) => k[0];

// CF + Größe → Matrix (spaltenweise) in ein Float32Array
export function schreibeMatrix(a, o, c, g) {
  a[o] = c[3] * g[0]; a[o + 1] = c[6] * g[0]; a[o + 2] = c[9] * g[0]; a[o + 3] = 0;
  a[o + 4] = c[4] * g[1]; a[o + 5] = c[7] * g[1]; a[o + 6] = c[10] * g[1]; a[o + 7] = 0;
  a[o + 8] = c[5] * g[2]; a[o + 9] = c[8] * g[2]; a[o + 10] = c[11] * g[2]; a[o + 11] = 0;
  a[o + 12] = c[0]; a[o + 13] = c[1]; a[o + 14] = c[2]; a[o + 15] = 1;
}
