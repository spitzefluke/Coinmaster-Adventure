// Kleiner ZIP-Packer. Drückt die Dateien zusammen, wenn der Browser das kann, sonst liegen sie ungepackt darin.
const TAFEL = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function pruefsumme(stuecke) { let c = 0xffffffff; for (const b of stuecke) for (let i = 0; i < b.length; i++) c = TAFEL[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
const laenge = (l) => l.reduce((s, b) => s + b.length, 0);

async function presse(stuecke) {
  if (typeof CompressionStream === 'undefined') return null;
  let strom; try { strom = new CompressionStream('deflate-raw'); } catch { return null; } // ältere Browser kennen „deflate-raw“ nicht
  const aus = [], lies = strom.readable.getReader(), fertig = (async () => { for (;;) { const { done, value } = await lies.read(); if (done) return; aus.push(value); } })();
  const w = strom.writable.getWriter(); for (const b of stuecke) await w.write(b); await w.close(); await fertig;
  return aus;
}

// dateien: [{ name: 'ordner/datei.txt', inhalt: Text | Uint8Array | Uint8Array[] }] → Blob
export async function packe(dateien, jetzt = new Date()) {
  const enc = new TextEncoder(), zeit = jetzt.getHours() << 11 | jetzt.getMinutes() << 5 | jetzt.getSeconds() >> 1, tag = jetzt.getFullYear() - 1980 << 9 | jetzt.getMonth() + 1 << 5 | jetzt.getDate();
  const teile = [], verzeichnis = []; let ort = 0;
  for (const d of dateien) {
    const roh = typeof d.inhalt === 'string' ? [enc.encode(d.inhalt)] : Array.isArray(d.inhalt) ? d.inhalt : [d.inhalt], name = enc.encode(d.name);
    const summe = pruefsumme(roh), gross = laenge(roh), klein = await presse(roh), gepackt = klein && laenge(klein) < gross, daten = gepackt ? klein : roh, belegt = laenge(daten);
    // Kopf: gemeinsame Felder für den Eintrag und das Verzeichnis am Ende
    const felder = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, gepackt ? 8 : 0, true); v.setUint16(o + 6, zeit, true); v.setUint16(o + 8, tag, true); v.setUint32(o + 10, summe, true); v.setUint32(o + 14, belegt, true); v.setUint32(o + 18, gross, true); v.setUint16(o + 22, name.length, true); };
    const a = new DataView(new ArrayBuffer(30)); a.setUint32(0, 0x04034b50, true); felder(a, 4);
    const b = new DataView(new ArrayBuffer(46)); b.setUint32(0, 0x02014b50, true); b.setUint16(4, 20, true); felder(b, 6); b.setUint32(42, ort, true);
    teile.push(new Uint8Array(a.buffer), name, ...daten); verzeichnis.push(new Uint8Array(b.buffer), name); ort += 30 + name.length + belegt;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, dateien.length, true); e.setUint16(10, dateien.length, true); e.setUint32(12, laenge(verzeichnis), true); e.setUint32(16, ort, true);
  return new Blob([...teile, ...verzeichnis, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
