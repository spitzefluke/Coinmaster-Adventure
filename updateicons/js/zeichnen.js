// Zeichnet ein Update-Icon: Spiel-Icon abgedunkelt, Sanduhr und Countdown-Text darüber.

export const GROESSE = 1024;
export const STANDARD = { uhr: 'gold', dunkel: 50, uhrGroesse: 100, uhrHoehe: 0, textGroesse: 100, textHoehe: 0, kontur: true };
const TINTE = '#0d0a1a';

/** Weiße Sanduhr als Fläche, Mitte im Ursprung, Höhe h. */
function weisseUhr(x, h) {
  x.save();
  x.scale(h / 200, h / 200);
  x.fillStyle = x.strokeStyle = '#fff';
  x.beginPath();
  x.roundRect(-62, -100, 124, 20, 6);
  x.roundRect(-62, 80, 124, 20, 6);
  x.fill();
  x.lineWidth = 11;
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(-46, -80);
  x.bezierCurveTo(-46, -30, -9, -22, -9, 0);
  x.bezierCurveTo(-9, 22, -46, 30, -46, 80);
  x.lineTo(46, 80);
  x.bezierCurveTo(46, 30, 9, 22, 9, 0);
  x.bezierCurveTo(9, -22, 46, -30, 46, -80);
  x.closePath();
  x.stroke();
  x.beginPath();
  x.moveTo(-31, -42);
  x.lineTo(31, -42);
  x.quadraticCurveTo(20, -20, 0, -6);
  x.quadraticCurveTo(-20, -20, -31, -42);
  x.moveTo(-36, 74);
  x.quadraticCurveTo(-30, 46, 0, 34);
  x.quadraticCurveTo(30, 46, 36, 74);
  x.fill();
  x.restore();
}

/** Fläche ringsum in Tinte nachziehen, damit sich die Sanduhr vom Icon abhebt. */
function mitKontur(ebene, dicke) {
  const c = document.createElement('canvas');
  c.width = c.height = GROESSE;
  const x = c.getContext('2d');
  for (let i = 0; i < 32; i++) x.drawImage(ebene, Math.cos((i / 32) * Math.PI * 2) * dicke, Math.sin((i / 32) * Math.PI * 2) * dicke);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = TINTE;
  x.fillRect(0, 0, GROESSE, GROESSE);
  x.globalCompositeOperation = 'source-over';
  x.drawImage(ebene, 0, 0);
  return c;
}

export function zeichne(canvas, { icon, sanduhr, text, stil }) {
  const N = GROESSE, s = { ...STANDARD, ...stil }, x = canvas.getContext('2d');
  canvas.width = canvas.height = N;
  // Icon füllt das Quadrat, eigene Bilder werden mittig beschnitten
  const w = icon.naturalWidth || icon.width, h = icon.naturalHeight || icon.height, k = Math.max(N / w, N / h);
  x.drawImage(icon, (N - w * k) / 2, (N - h * k) / 2, w * k, h * k);
  x.fillStyle = `rgba(6,3,15,${s.dunkel / 100})`;
  x.fillRect(0, 0, N, N);

  const worte = text.trim(), hoehe = (worte ? 640 : 760) * (s.uhrGroesse / 100), mitte = (worte ? 372 : 512) + (s.uhrHoehe / 100) * N;
  const ebene = document.createElement('canvas');
  ebene.width = ebene.height = N;
  const e = ebene.getContext('2d');
  e.translate(N / 2, mitte);
  if (s.uhr === 'gold') {
    const b = (hoehe * sanduhr.naturalWidth) / sanduhr.naturalHeight;
    e.drawImage(sanduhr, -b / 2, -hoehe / 2, b, hoehe);
  } else weisseUhr(e, hoehe);
  x.save();
  if (s.uhr === 'gold') {
    x.shadowColor = 'rgba(200,110,255,.9)';
    x.shadowBlur = 60;
  }
  x.drawImage(s.kontur ? mitKontur(ebene, 11) : ebene, 0, 0);
  x.restore();

  if (!worte) return;
  let px = 236 * (s.textGroesse / 100);
  const schrift = () => (x.font = `700 ${px}px Fredoka, "Arial Rounded MT Bold", sans-serif`);
  schrift();
  // Lange Texte schrumpfen, bis sie mit Kontur in die Breite passen
  const platz = N - 90, breite = x.measureText(worte).width + px * 0.2;
  if (breite > platz) px *= platz / breite;
  schrift();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  const y = 836 + (s.textHoehe / 100) * N;
  if (s.kontur) {
    x.strokeStyle = TINTE;
    x.lineWidth = px * 0.2;
    x.strokeText(worte, N / 2, y + px * 0.045);
    x.strokeText(worte, N / 2, y);
  }
  x.fillStyle = '#fff';
  x.fillText(worte, N / 2, y);
}
