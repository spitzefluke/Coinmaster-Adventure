// Ladeicons im Ladebildschirm: zu jedem Schritt ein Icon, neben dem Text eine drehende Münze.
// Läuft in lobby/index.html und lobby/ladebildschirm.html direkt nach dem Markup von #loading und folgt nur dem Text
// in .load-st, der Ladeablauf selbst (runLoader) bleibt unberührt.
{
  const ordner = 'ladeicons/';
  // Textanfang des Schritts (L_LOADS in runLoader) → Bild
  const SCHRITTE = [['Spawn', 'spawn'], ['Münzen', 'praegen'], ['Haustiere', 'haustiere'], ['Wetter', 'wetter'], ['Spielstand', 'spielstand']];
  const box = document.querySelector('#loading .lbox'), text = box && box.querySelector('.load-st');
  if (text) {
    const stil = document.createElement('style');
    stil.textContent = `
.lade-icon{position:relative;height:clamp(64px,19vh,170px);aspect-ratio:1;margin-bottom:-6px}
.lade-icon img{position:absolute;inset:0;width:100%;height:100%;opacity:0;transform:scale(.6) rotate(-8deg);transition:opacity .25s,transform .45s cubic-bezier(.3,1.7,.5,1)}
.lade-icon img.an{opacity:1;transform:none}
.lbox.done .lade-icon{animation:ldone .7s ease-out}
.lade-zeile{display:flex;align-items:center;justify-content:center;gap:10px;max-width:100%}
.lade-muenze{--g:44px;flex:none;width:var(--g);height:var(--g);background:url(${ordner}muenze.webp) 0 0/calc(var(--g)*4) calc(var(--g)*4);animation:lade-x .32s steps(4) infinite,lade-y 1.28s steps(4) infinite}
@keyframes lade-x{to{background-position-x:calc(var(--g)*-4)}}
@keyframes lade-y{to{background-position-y:calc(var(--g)*-4)}}
@media (max-height:460px){.lade-icon{height:56px;margin-bottom:-8px}.lade-muenze{--g:32px}.loading~.label{display:none}}
@media (prefers-reduced-motion:reduce){.lade-icon,.lade-icon img,.lade-muenze{animation:none!important;transition:none!important}}`;
    document.head.append(stil);

    const icon = document.createElement('div');
    icon.className = 'lade-icon';
    icon.setAttribute('aria-hidden', 'true');
    const bilder = SCHRITTE.map(([, name]) => {
      const b = new Image();
      b.alt = '';
      b.src = `${ordner}${name}.webp`;
      icon.append(b);
      return b;
    });
    box.querySelector('.lpct').before(icon);

    const zeile = document.createElement('div');
    zeile.className = 'lade-zeile';
    const muenze = document.createElement('span');
    muenze.className = 'lade-muenze';
    muenze.setAttribute('aria-hidden', 'true');
    text.before(zeile);
    zeile.append(muenze, text);

    // Bei „Fertig!“ bleibt das letzte Icon stehen
    const zeige = () => {
      const i = SCHRITTE.findIndex(([anfang]) => text.textContent.startsWith(anfang));
      if (i >= 0) bilder.forEach((b, k) => b.classList.toggle('an', k === i));
    };
    new MutationObserver(zeige).observe(text, { childList: true, characterData: true, subtree: true });
    zeige();
  }
}
