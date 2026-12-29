// Ladeicons im Ladebildschirm: zu jedem Schritt ein animiertes Icon (Bildtafel, 4 × 4 Bilder), neben dem Text eine drehende Münze.
// Läuft in lobby/index.html und lobby/ladebildschirm.html direkt nach dem Markup von #loading und folgt nur dem Text
// in .load-st, der Ladeablauf selbst (runLoader) bleibt unberührt. Läuft gerade ein Event (js/eventzeiten.js), dreht sich
// dessen Münze aus ladeicons/muenzen/.
{
  const ordner = 'ladeicons/';
  // Textanfang des Schritts (L_LOADS in runLoader) → Bildtafel und Sekunden für einen Durchlauf
  const SCHRITTE = [['Spawn', 'spawn', 1.6], ['Münzen', 'praegen', 1.2], ['Haustiere', 'haustiere', 2.4], ['Wetter', 'wetter', 1.8], ['Spielstand', 'spielstand', 2.2]];
  // Events mit eigener Münze. Laufen mehrere, gewinnt das erste: große Events vor Festen, der lange Sommer zuletzt.
  const EVENTS = ['adminevent', 'portalevent', 'jadefest', 'silvester', 'valentin', 'ostern', 'geburtstag', 'halloween', 'weihnachten', 'sommer'];
  const box = document.querySelector('#loading .lbox'), text = box && box.querySelector('.load-st');
  if (text) {
    const stil = document.createElement('style');
    stil.textContent = `
.lade-icon{position:relative;height:clamp(64px,19vh,170px);aspect-ratio:1;margin-bottom:-6px}
.lade-icon i{position:absolute;inset:0;background:0 0/400% 400%;opacity:0;transform:scale(.6) rotate(-8deg);transition:opacity .25s,transform .45s cubic-bezier(.3,1.7,.5,1)}
.lade-icon i.an{opacity:1;transform:none;animation:lade-bx calc(var(--d)/4) steps(4) infinite,lade-by var(--d) steps(4) infinite}
.lbox.done .lade-icon{animation:ldone .7s ease-out}
.lade-zeile{display:flex;align-items:center;justify-content:center;gap:10px;max-width:100%}
.lade-muenze{--g:44px;flex:none;width:var(--g);height:var(--g);background:url(${ordner}muenze.webp) 0 0/calc(var(--g)*4) calc(var(--g)*4);animation:lade-x .32s steps(4) infinite,lade-y 1.28s steps(4) infinite}
@keyframes lade-bx{to{background-position-x:133.333%}}
@keyframes lade-by{to{background-position-y:133.333%}}
@keyframes lade-x{to{background-position-x:calc(var(--g)*-4)}}
@keyframes lade-y{to{background-position-y:calc(var(--g)*-4)}}
@media (max-height:460px){.lade-icon{height:56px;margin-bottom:-8px}.lade-muenze{--g:32px}.loading~.label{display:none}}
@media (prefers-reduced-motion:reduce){.lade-icon,.lade-icon i,.lade-icon i.an,.lade-muenze{animation:none!important;transition:none!important}}`;
    document.head.append(stil);

    const icon = document.createElement('div');
    icon.className = 'lade-icon';
    icon.setAttribute('aria-hidden', 'true');
    const bilder = SCHRITTE.map(([, name, dauer]) => {
      const b = document.createElement('i');
      b.style.cssText = `--d:${dauer}s;background-image:url(${ordner}${name}.webp)`;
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

    let gezeigt = null;
    const eventMuenze = (ez, zeiten) => {
      const id = EVENTS.find((e) => ez.imZeitraum(e, Date.now(), zeiten)) || null;
      if (id === gezeigt) return;
      gezeigt = id;
      if (!id) { muenze.style.backgroundImage = ''; return; }
      // Erst tauschen, wenn das Bild da ist, sonst blitzt eine leere Stelle auf
      const url = `${ordner}muenzen/${id}.webp`, bild = new Image();
      bild.onload = () => { if (gezeigt === id) muenze.style.backgroundImage = `url(${url})`; };
      bild.src = url;
    };
    // Zuerst mit den gemerkten Zeiträumen, danach mit denen, die Admins zuletzt gesetzt haben. Ohne Netz bleibt es beim ersten.
    import('../../js/eventzeiten.js').then(async (ez) => {
      eventMuenze(ez, ez.gemerkteZeiten());
      eventMuenze(ez, await ez.ladeZeiten());
    }).catch(() => {});

    // Bei „Fertig!“ bleibt das letzte Icon stehen
    const zeige = () => {
      const i = SCHRITTE.findIndex(([anfang]) => text.textContent.startsWith(anfang));
      if (i >= 0) bilder.forEach((b, k) => b.classList.toggle('an', k === i));
    };
    new MutationObserver(zeige).observe(text, { childList: true, characterData: true, subtree: true });
    zeige();
  }
}
