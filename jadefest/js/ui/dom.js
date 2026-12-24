// Roblox-Oberfläche im Browser: Klassen und Eigenschaften heißen wie in Roblox (Frame, TextLabel, UIStroke …)
// und werden als HTML-Elemente dargestellt. Derselbe Baum entsteht in Roblox mit Instance.new.
//   UDim2 = [xs, xo, ys, yo] · Color3 = '#rrggbb' · Vector2 = [x, y] · UDim = [s, o]
const px = (s, o) => s ? (o ? `calc(${+(s * 100).toFixed(3)}% + ${+o.toFixed(2)}px)` : `${+(s * 100).toFixed(3)}%`) : `${+o.toFixed(2)}px`;
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${+Math.max(0, Math.min(1, a)).toFixed(3)})`; };
const mal = (h, f) => { const a = parseInt(h.slice(1), 16), b = parseInt(f.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((a >> s) & 255) * ((b >> s) & 255) / 255).toString(16).padStart(2, '0')).join(''); };

// Schriften: Name → CSS. TextSize in Roblox ist die Zeilenhöhe, darum wird die Schriftgröße umgerechnet
export const SCHRIFT = {
  titel: { css: 'Fondamento, "Yuji Boku", serif', dicke: 400 }, text: { css: 'Nunito, "Noto Sans JP", system-ui, sans-serif', dicke: 700 },
  dick: { css: 'Nunito, "Noto Sans JP", system-ui, sans-serif', dicke: 900 }, kanji: { css: '"Yuji Boku", "Noto Serif JP", "Hiragino Mincho ProN", serif', dicke: 400 } };
let mess; const faktor = (f) => { const s = SCHRIFT[f] || SCHRIFT.text; if (!s.f) { mess ||= document.createElement('canvas').getContext('2d'); mess.font = `${s.dicke} 100px ${s.css}`; const m = mess.measureText('Äg'); s.f = f === 'kanji' ? .82 : 100 / Math.max(100, (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) || 136); } return s.f; };
export const schriftenNeu = () => { for (const k in SCHRIFT) delete SCHRIFT[k].f; };

const GUI = new Set(['Frame', 'CanvasGroup', 'TextLabel', 'TextButton', 'ScrollingFrame', 'ViewportFrame', 'Wurzel']);
const STD = {
  gui: { Size: [0, 100, 0, 100], Position: [0, 0, 0, 0], AnchorPoint: [0, 0], Rotation: 0, Visible: true, ZIndex: 1, LayoutOrder: 0, BackgroundColor3: '#ffffff', BackgroundTransparency: 0, ClipsDescendants: false, AutomaticSize: 'None', GroupTransparency: 0 },
  text: { Text: '', TextColor3: '#ffffff', TextSize: 20, Font: 'text', TextXAlignment: 'Center', TextYAlignment: 'Center', TextWrapped: false, TextTransparency: 0, LineHeight: 1, MaxVisibleGraphemes: -1 },
  scroll: { ScrollBarThickness: 6, ScrollBarImageColor3: '#e8b64a', CanvasSize: [0, 0, 0, 0], AutomaticCanvasSize: 'None', ScrollingDirection: 'Y' },
  UICorner: { CornerRadius: [0, 8] }, UIStroke: { Color: '#000000', Thickness: 1, Transparency: 0 }, UIGradient: { Color: '#ffffff', Transparency: 0, Rotation: 0, Offset: [0, 0] },
  UIListLayout: { FillDirection: 'Vertical', Padding: [0, 0], HorizontalAlignment: 'Left', VerticalAlignment: 'Top', Wraps: false }, UIGridLayout: { CellSize: [0, 100, 0, 100], CellPadding: [0, 5, 0, 5], HorizontalAlignment: 'Left', VerticalAlignment: 'Top' },
  UIPadding: { PaddingLeft: [0, 0], PaddingRight: [0, 0], PaddingTop: [0, 0], PaddingBottom: [0, 0] }, UIScale: { Scale: 1 },
};
const AX = { Left: 'flex-start', Center: 'center', Right: 'flex-end', Top: 'flex-start', Bottom: 'flex-end' };
const folge = (s) => typeof s === 'string' || typeof s === 'number' ? [[0, s], [1, s]] : s;

export class Knoten {
  constructor(art) {
    this.art = art; this.e = {}; this.kinder = []; this.eltern = null; this.weg = false; this.hoerer = {};
    if (GUI.has(art)) {
      Object.assign(this.e, structuredClone(STD.gui)); const txt = art === 'TextLabel' || art === 'TextButton'; if (txt) Object.assign(this.e, STD.text); if (art === 'ScrollingFrame') Object.assign(this.e, structuredClone(STD.scroll));
      const el = this.el = document.createElement(art === 'TextButton' ? 'button' : 'div'); el.className = 'g' + (art === 'ScrollingFrame' ? ' sc' : ''); if (art === 'TextButton') el.type = 'button'; el._k = this; this.inn = el;
      this.bau = new Set(['alles']); vormerken(this);
    } else Object.assign(this.e, structuredClone(STD[art] || {}));
  }
  get Name() { return this.e.Name; } set Name(v) { this.e.Name = v; if (this.el) this.el.dataset.n = v; }
  get Parent() { return this.eltern; }
  set Parent(p) {
    if (p === this.eltern) return; if (this.eltern) { const l = this.eltern.kinder; l.splice(l.indexOf(this), 1); if (!this.el) this.eltern.mod(); }
    this.eltern = p; if (!p) { this.el?.remove(); return; } p.kinder.push(this); if (this.el) { p.inn.append(this.el); this.mod('lage'); p.ordne(); } else p.mod(this.art);
  }
  mod(was = 'alles') { if (!this.el) { this.eltern?.mod(this.art); return; } this.bau.add(was); vormerken(this); }
  ordne() { if (this.liste()) { const k = this.kinder.filter((c) => c.el); k.map((c, i) => [c, i]).sort((a, b) => a[0].e.LayoutOrder - b[0].e.LayoutOrder || a[1] - b[1]).forEach(([c]) => this.inn.append(c.el)); } }
  zusatz(art) { return this.kinder.find((k) => k.art === art); }
  liste() { return this.kinder.find((k) => k.art === 'UIListLayout' || k.art === 'UIGridLayout'); }
  vernichte() { if (this.weg) return; for (const k of [...this.kinder]) k.vernichte(); this.weg = true; if (this.eltern) { const l = this.eltern.kinder, i = l.indexOf(this); if (i >= 0) l.splice(i, 1); } this.el?.remove(); this.aus?.(); }
  // ── Darstellung ──
  zeichne() {
    const e = this.e, el = this.el, s = el.style, B = this.bau; this.bau = new Set(); if (this.weg) return; const a = (n) => B.has('alles') || B.has(n), p = this.eltern, L = p && p.liste();
    if (a('UIPadding') || a('UIListLayout') || a('UIGridLayout')) this._innen();
    if (a('lage') || a('UIScale')) {
      const grid = L && L.art === 'UIGridLayout', auto = e.AutomaticSize, sz = grid ? L.e.CellSize : e.Size; const w = px(sz[0], sz[1]), h = px(sz[2], sz[3]);
      s.width = auto.includes('X') ? (e.TextWrapped ? 'max-content' : 'auto') : w; s.minWidth = auto.includes('X') ? w : ''; s.height = auto.includes('Y') ? 'auto' : h; s.minHeight = auto.includes('Y') ? h : ''; if (auto.includes('X') && !L) s.width = 'max-content';
      const sc = this.zusatz('UIScale')?.e.Scale ?? 1, ax = e.AnchorPoint[0], ay = e.AnchorPoint[1];
      if (L) { s.position = 'relative'; s.left = s.top = ''; s.flex = 'none'; s.translate = ''; s.order = ''; } else { s.position = 'absolute'; s.left = px(e.Position[0], e.Position[1]); s.top = px(e.Position[2], e.Position[3]); const tx = -ax * 100 + (ax - .5) * (1 - sc) * 100, ty = -ay * 100 + (ay - .5) * (1 - sc) * 100; s.translate = tx || ty ? `${+tx.toFixed(3)}% ${+ty.toFixed(3)}%` : ''; }
      s.scale = sc === 1 ? '' : String(+Math.max(0, sc).toFixed(4)); s.rotate = e.Rotation ? `${+e.Rotation.toFixed(3)}deg` : '';
      s.display = e.Visible ? '' : 'none'; s.zIndex = e.ZIndex; if (B.has('ordnung') && p) p.ordne();
    }
    const eck = this.zusatz('UICorner'), rd = eck ? (eck.e.CornerRadius[0] >= .5 ? 9999 : eck.e.CornerRadius[1]) : 0; if (a('UICorner')) s.borderRadius = rd ? `${rd}px` : (eck && eck.e.CornerRadius[0] ? `${eck.e.CornerRadius[0] * 100}%` : '');
    const txt = e.Text !== undefined, ver = this.zusatz('UIGradient'), st = this.zusatz('UIStroke');
    if (a('farbe') || a('UIGradient')) { const A = 1 - e.BackgroundTransparency; if (ver && A > .002) { s.backgroundImage = verlauf(ver, e.BackgroundColor3, A); s.backgroundColor = 'transparent'; } else { s.backgroundImage = 'none'; s.backgroundColor = A > .002 ? rgba(e.BackgroundColor3, A) : 'transparent'; } s.opacity = e.GroupTransparency > 0 ? String(+(1 - e.GroupTransparency).toFixed(3)) : ''; }
    if (a('clip')) { s.clipPath = e.ClipsDescendants && this.art !== 'CanvasGroup' && this.art !== 'ScrollingFrame' ? 'inset(0)' : ''; s.overflow = this.art === 'CanvasGroup' ? 'hidden' : this.art === 'ScrollingFrame' ? '' : 'visible'; }
    if (this.art === 'ScrollingFrame' && a('scroll')) { s.setProperty('--sb', `${e.ScrollBarThickness}px`); s.setProperty('--sf', e.ScrollBarImageColor3); s.overflowX = e.ScrollingDirection.includes('X') ? 'auto' : 'hidden'; s.overflowY = e.ScrollingDirection.includes('Y') ? 'auto' : 'hidden'; }
    const rahmen = !txt || this.art === 'TextButton'; // Knöpfe haben nie eigenen Text, ihr UIStroke ist immer der Rand
    if (rahmen && (a('UIStroke') || a('UICorner'))) {
      const sv = st && st.zusatz('UIGradient'); if (st && st.e.Transparency < 1 && st.e.Thickness > 0) {
        const T = st.e.Thickness, A = 1 - st.e.Transparency;
        if (sv) { s.boxShadow = ''; const r = this.rand ||= Object.assign(document.createElement('i'), { className: 'gr' }); if (r.parentNode !== el) el.prepend(r); r.style.inset = `${-T}px`; r.style.padding = `${T}px`; r.style.borderRadius = `${rd ? Math.min(9999, rd + T) : 0}px`; r.style.background = verlauf(sv, st.e.Color, A); }
        else { this.rand?.remove(); s.boxShadow = `0 0 0 ${T}px ${rgba(st.e.Color, A)}`; }
      } else { s.boxShadow = ''; this.rand?.remove(); }
    }
    if (!rahmen && (a('text') || a('UIStroke') || a('UIGradient') || a('UIPadding'))) this._text(ver, st);
  }
  _innen() {
    const el = this.el, pd = this.zusatz('UIPadding'), L = this.liste(); let c = this.inn; const wechsel = (n) => { for (const k of this.kinder) if (k.el) n.append(k.el); this.inn = n; };
    if (pd && !L) { if (c === el) { c = document.createElement('div'); c.className = 'gi'; el.append(c); wechsel(c); } const q = pd.e; c.style.inset = `${px(...q.PaddingTop)} ${px(...q.PaddingRight)} ${px(...q.PaddingBottom)} ${px(...q.PaddingLeft)}`; }
    if (L) {
      const s = el.style, l = L.e; el.classList.add('gl'); if (pd) { const q = pd.e; s.padding = `${px(...q.PaddingTop)} ${px(...q.PaddingRight)} ${px(...q.PaddingBottom)} ${px(...q.PaddingLeft)}`; }
      if (L.art === 'UIListLayout') { const wa = l.FillDirection === 'Horizontal'; s.flexDirection = wa ? 'row' : 'column'; s.flexWrap = l.Wraps ? 'wrap' : 'nowrap'; s.gap = `${l.Padding[1]}px`; s.justifyContent = AX[wa ? l.HorizontalAlignment : l.VerticalAlignment]; s.alignItems = AX[wa ? l.VerticalAlignment : l.HorizontalAlignment]; s.alignContent = AX[wa ? l.VerticalAlignment : l.HorizontalAlignment]; }
      else { s.flexDirection = 'row'; s.flexWrap = 'wrap'; s.gap = `${l.CellPadding[3]}px ${l.CellPadding[1]}px`; s.justifyContent = AX[l.HorizontalAlignment]; s.alignContent = AX[l.VerticalAlignment]; }
      this.ordne(); for (const k of this.kinder) if (k.el) k.mod('lage');
    }
  }
  _text(ver, st) {
    const e = this.e; let t = this.t; if (!t) { t = this.t = document.createElement('span'); t.className = 'gt'; this.el.prepend(t); }
    const f = SCHRIFT[e.Font] || SCHRIFT.text, s = t.style, auto = e.AutomaticSize !== 'None'; const pd = this.zusatz('UIPadding'); s.position = auto ? 'relative' : 'absolute'; s.height = auto && !e.AutomaticSize.includes('Y') ? '100%' : ''; if (pd) { const q = pd.e; s.padding = `${px(...q.PaddingTop)} ${px(...q.PaddingRight)} ${px(...q.PaddingBottom)} ${px(...q.PaddingLeft)}`; }
    s.fontFamily = f.css; s.fontWeight = f.dicke; s.fontSize = `${+(e.TextSize * faktor(e.Font)).toFixed(2)}px`; s.lineHeight = `${+(e.TextSize * e.LineHeight).toFixed(2)}px`; s.whiteSpace = e.TextWrapped ? 'pre-wrap' : 'pre';
    s.justifyContent = AX[e.TextYAlignment]; s.alignItems = AX[e.TextXAlignment]; s.textAlign = e.TextXAlignment.toLowerCase(); const A = 1 - e.TextTransparency; let i = this.ti; if (!i) { i = this.ti = document.createElement('b'); t.append(i); }
    if (this._tx !== e.Text || this._mg !== e.MaxVisibleGraphemes) { this._tx = e.Text; this._mg = e.MaxVisibleGraphemes; if (e.MaxVisibleGraphemes >= 0) { const z = [...e.Text]; i.textContent = z.slice(0, e.MaxVisibleGraphemes).join(''); const r = document.createElement('u'); r.textContent = z.slice(e.MaxVisibleGraphemes).join(''); i.append(r); } else i.textContent = e.Text; }
    if (ver && e.BackgroundTransparency >= 1) { i.style.backgroundImage = verlauf(ver, e.TextColor3, A); i.classList.add('gv'); } else { i.classList.remove('gv'); i.style.backgroundImage = ''; i.style.color = rgba(e.TextColor3, A); }
    if (st && st.e.Transparency < 1) { if (ver && e.BackgroundTransparency >= 1) { i.style.webkitTextStroke = ''; const T = st.e.Thickness, c = rgba(st.e.Color, (1 - st.e.Transparency) * A); i.style.filter = `drop-shadow(0 ${T}px 0 ${c}) drop-shadow(0 -${T * .5}px 0 ${c}) drop-shadow(${T * .6}px 0 0 ${c}) drop-shadow(-${T * .6}px 0 0 ${c})`; } else { i.style.filter = ''; i.style.webkitTextStroke = `${st.e.Thickness * 2}px ${rgba(st.e.Color, (1 - st.e.Transparency) * A)}`; i.style.paintOrder = 'stroke fill'; } } else { i.style.webkitTextStroke = ''; i.style.filter = ''; }
  }
}
function verlauf(v, grund, alpha) {
  const c = folge(v.e.Color), t = folge(v.e.Transparency), rot = ((v.e.Rotation % 360) + 360) % 360, rad = rot * Math.PI / 180, o = v.e.Offset[0] * Math.cos(rad) + v.e.Offset[1] * Math.sin(rad); const st = new Set([...c.map((q) => q[0]), ...t.map((q) => q[0])]);
  const an = (l, x, m) => { for (let i = 1; i < l.length; i++) if (x <= l[i][0]) { const [a, p] = l[i - 1], [b, q] = l[i], k = b > a ? (x - a) / (b - a) : 1; return m(p, q, k); } return l[l.length - 1][1]; };
  const mi = (p, q, k) => { const A = parseInt(p.slice(1), 16), B = parseInt(q.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * k).toString(16).padStart(2, '0')).join(''); };
  return `linear-gradient(${rot + 90}deg, ${[...st].sort((a, b) => a - b).map((x) => `${rgba(mal(grund, an(c, x, mi)), alpha * (1 - an(t, x, (p, q, k) => p + (q - p) * k)))} ${+((x + o) * 100).toFixed(2)}%`).join(', ')})`;
}
// Eigenschaften als Setter; was sich ändert, wird vor dem nächsten Bild gesammelt gezeichnet
const WAS = { Size: 'lage', Position: 'lage', AnchorPoint: 'lage', Rotation: 'lage', Visible: 'lage', ZIndex: 'lage', LayoutOrder: 'ordnung', AutomaticSize: 'lage', BackgroundColor3: 'farbe', BackgroundTransparency: 'farbe', GroupTransparency: 'farbe', ClipsDescendants: 'clip', Text: 'text', TextColor3: 'text', TextSize: 'text', Font: 'text', TextXAlignment: 'text', TextYAlignment: 'text', TextWrapped: 'text', TextTransparency: 'text', LineHeight: 'text', MaxVisibleGraphemes: 'text', ScrollBarThickness: 'scroll', ScrollBarImageColor3: 'scroll', CanvasSize: 'scroll', AutomaticCanvasSize: 'scroll', ScrollingDirection: 'scroll' };
const REST = ['CornerRadius', 'Color', 'Thickness', 'Transparency', 'Offset', 'FillDirection', 'Padding', 'HorizontalAlignment', 'VerticalAlignment', 'Wraps', 'CellSize', 'CellPadding', 'PaddingLeft', 'PaddingRight', 'PaddingTop', 'PaddingBottom', 'Scale'];
const gleich = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => gleich(v, b[i])));
for (const n of [...Object.keys(WAS), ...REST]) Object.defineProperty(Knoten.prototype, n, { get() { return this.e[n]; }, set(v) { if (v === undefined || v === null || gleich(this.e[n], v)) return; this.e[n] = v; if (!this.el) { this.eltern?.mod(this.art === 'UIGradient' && this.eltern.art === 'UIStroke' ? 'UIStroke' : this.art); return; } this.bau.add(WAS[n]); if (n === 'LayoutOrder') this.bau.add('lage'); if (n === 'Visible' && this.liste()) this.bau.add('UIListLayout'); if (n === 'BackgroundTransparency' && this.e.Text !== undefined) this.bau.add('text'); vormerken(this); } });
const offen = new Set(); function vormerken(k) { offen.add(k); }
export function zeichneAlles() { for (let i = 0; i < 6 && offen.size; i++) { const l = [...offen]; offen.clear(); for (const k of l) if (!k.weg) k.zeichne(); } }

const OHNE = new Set(['BorderSizePixel', 'AutoButtonColor', 'SortOrder', 'Active', 'Selectable']); // in Roblox nötig, im Browser ohne Wirkung
export function E(art, eig = {}, kinder = []) {
  const k = new Knoten(art); for (const n in eig) if (n !== 'Parent' && n[0] !== '_' && !OHNE.has(n)) { if (!(n in Knoten.prototype)) throw new Error(`Unbekannte Eigenschaft ${art}.${n}`); k[n] = eig[n]; }
  for (const c of kinder.flat()) if (c) c.Parent = k; if (eig.Parent) k.Parent = eig.Parent; return k;
}
export function wurzel(el) { const k = new Knoten('Wurzel'); k.el.remove(); k.el = k.inn = el; el._k = k; k.zeichne = () => {}; return k; }
export const CSS = `.g{box-sizing:border-box;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;min-width:0;pointer-events:none;text-align:left;-webkit-tap-highlight-color:transparent}
button.g,.g.sc,.g.fang{pointer-events:auto}button.g{cursor:pointer;touch-action:manipulation}button.g:focus{outline:0}button.g:focus-visible{outline:3px solid #a4ffd8;outline-offset:3px}
.gl{display:flex}.gi{position:absolute}.gt{inset:0;display:flex;flex-direction:column;box-sizing:border-box;pointer-events:none}.gt b{font:inherit;font-weight:inherit;text-decoration:none;display:block;max-width:100%}.gt u{text-decoration:none;opacity:0;font:inherit}.gv{color:transparent;-webkit-background-clip:text;background-clip:text}
.gr{position:absolute;pointer-events:none;-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);box-sizing:border-box}
.sc{scrollbar-width:thin;scrollbar-color:var(--sf) transparent;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.sc::-webkit-scrollbar{width:var(--sb);height:var(--sb)}.sc::-webkit-scrollbar-thumb{background:var(--sf);border-radius:9px}`;
