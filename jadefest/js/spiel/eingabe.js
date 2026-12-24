// Steuerung der Vorschau: Tastatur und Maus, auf dem Handy Joystick, Sprungknopf und Wischen (in Roblox macht das die Engine)
export class Eingabe {
  constructor(flaeche, szene, sitz) {
    this.f = flaeche; this.s = szene; this.sitz = sitz; this.t = new Set(); this.joy = null; this.zug = null; this.finger = new Map(); this.knopf = false;
    const NAME = { Space: 'Leer', ShiftLeft: 'Umschalt', ShiftRight: 'Umschalt', Escape: 'Weg', Enter: 'Ja' };
    const nm = (c) => NAME[c] || c.replace(/^Key|^Digit|^Numpad|^Arrow/, '');
    addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && !e.metaKey) { if (e.code !== 'Tab') e.preventDefault(); } if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; this.t.add(e.code); this._taste(nm(e.code), true); });
    addEventListener('keyup', (e) => { this.t.delete(e.code); this._taste(nm(e.code), false); }); addEventListener('blur', () => { this.t.clear(); });
    flaeche.addEventListener('contextmenu', (e) => e.preventDefault()); flaeche.style.touchAction = 'none';
    flaeche.addEventListener('pointerdown', (e) => { document.activeElement?.blur?.(); if (e.pointerType === 'touch') return this._runter(e); this.zug = { x: e.clientX, y: e.clientY }; try { flaeche.setPointerCapture(e.pointerId); } catch { /* egal */ } });
    flaeche.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return this._zieh(e); if (!this.zug) return; this._dreh(e.clientX - this.zug.x, e.clientY - this.zug.y, .32); this.zug = { x: e.clientX, y: e.clientY }; });
    const hoch = (e) => { if (e.pointerType === 'touch') return this._hoch(e); this.zug = null; }; flaeche.addEventListener('pointerup', hoch); flaeche.addEventListener('pointercancel', hoch);
    flaeche.addEventListener('wheel', (e) => { e.preventDefault(); this.s.cam.dist *= Math.exp(Math.sign(e.deltaY) * .11); }, { passive: false });
  }
  _taste(n, an) { for (const h of [...this.sitz.tasten]) h.taste(n, an); }
  _dreh(dx, dy, k) { this.s.cam.yaw -= dx * k; this.s.cam.pitch += dy * k * .8; }
  // Handy: linke Hälfte unten = Joystick, sonst Kamera; zwei Finger = Zoom
  touchBau(eltern) {
    const j = this.jEl = document.createElement('div'); j.className = 'joy'; j.innerHTML = '<i></i>'; const s = this.sEl = document.createElement('button'); s.className = 'spr'; s.type = 'button'; s.setAttribute('aria-label', 'Springen'); s.innerHTML = '<i></i>'; eltern.append(j, s);
    s.addEventListener('pointerdown', (e) => { e.preventDefault(); this.knopf = true; s.classList.add('an'); }); const aus = () => { this.knopf = false; s.classList.remove('an'); }; s.addEventListener('pointerup', aus); s.addEventListener('pointercancel', aus); s.addEventListener('pointerleave', aus);
  }
  touchZeige(an) { if (this.jEl) { this.jEl.style.display = this.sEl.style.display = an ? '' : 'none'; if (!an) { this.joy = null; this.knopf = false; } } }
  _runter(e) {
    if (!this.jEl && this.beiTouch) this.beiTouch(); // Laptop mit Touchscreen: beim ersten Tippen kommen Joystick und Sprungknopf
    if (!this.jEl) return; const q = this.f.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top; try { this.f.setPointerCapture(e.pointerId); } catch { /* egal */ }
    if (!this.joy && x < q.width * .46 && y > q.height * .42 && this.s.an) { this.joy = { id: e.pointerId, x, y, dx: 0, dy: 0 }; this.jEl.style.left = `${x}px`; this.jEl.style.top = `${y}px`; this.jEl.classList.add('an'); this.jEl.firstChild.style.translate = '0 0'; } else this.finger.set(e.pointerId, { x, y });
  }
  _zieh(e) {
    const q = this.f.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top, j = this.joy;
    if (j && j.id === e.pointerId) { let dx = x - j.x, dy = y - j.y; const l = Math.hypot(dx, dy), R = 52; if (l > R) { dx *= R / l; dy *= R / l; } j.dx = dx / R; j.dy = dy / R; this.jEl.firstChild.style.translate = `${dx}px ${dy}px`; return; }
    const f = this.finger.get(e.pointerId); if (!f) return; if (this.finger.size === 2) { const [a, b] = [...this.finger.values()], v = Math.hypot(a.x - b.x, a.y - b.y); f.x = x; f.y = y; const n = Math.hypot(a.x - b.x, a.y - b.y); if (v > 5) this.s.cam.dist *= v / Math.max(5, n); return; } this._dreh(x - f.x, y - f.y, .42); f.x = x; f.y = y;
  }
  _hoch(e) { if (this.joy && this.joy.id === e.pointerId) { this.joy = null; this.jEl.classList.remove('an'); this.jEl.style.left = this.jEl.style.top = ''; this.jEl.firstChild.style.translate = ''; } this.finger.delete(e.pointerId); }
  schritt(dt) {
    const T = this.t, e = this.s.eingabe, h = (...c) => c.some((k) => T.has(k)) ? 1 : 0; let x = h('KeyD', 'ArrowRight') - h('KeyA', 'ArrowLeft'), z = h('KeyS', 'ArrowDown') - h('KeyW', 'ArrowUp');
    if (this.joy) { x = this.joy.dx; z = this.joy.dy; const l = Math.hypot(x, z); if (l < .14) x = z = 0; } e.x = x; e.z = z; e.sprung = h('Space') > 0 || this.knopf;
    // Kamera schwenkt beim Laufen sanft mit
    if (!this.zug && !this.finger.size && Math.abs(x) > .1 && this.s.an && !this.s.cine) this.s.cam.yaw -= x * dt * (this.joy ? 62 : 38);
  }
}
