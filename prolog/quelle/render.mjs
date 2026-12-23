// Rendert Einzelbilder des Films: node render.mjs <Ordner> <von> <bis> [schritt] [breite]   (Bildnummern bei 24 B/s)
// oder: node render.mjs <Ordner> --zeiten 3,12.5,30 [breite]
// oder: node render.mjs <Ordner> --marken   (schreibt marken.json für ton.py). THREE_DIR zeigt auf den Ordner von three@0.170.0.
import { createServer } from 'http'; import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'fs'; import { createRequire } from 'module'; import { dirname, join } from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/')('playwright'), hier = dirname(fileURLToPath(import.meta.url)), drei = process.env.THREE_DIR; const [, , ziel, von, bis, a5, a6] = process.argv; mkdirSync(ziel, { recursive: true });
const typ = { html: 'text/html', js: 'text/javascript', woff2: 'font/woff2' };
const srv = createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); p = p.startsWith('/three/') ? join(drei, p.slice(7)) : join(hier, p); if (!existsSync(p)) { r.writeHead(404); return r.end(); } let d = readFileSync(p); if (p.endsWith('film.html')) d = d.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.170.0/', '/three/'); r.writeHead(200, { 'content-type': typ[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }).listen(0);
const zeiten = von === '--zeiten', nurMarken = von === '--marken'; const liste = zeiten ? bis.split(',').map((t, i) => [+t, `z${String(i).padStart(2, '0')}`]) : []; if (!zeiten && !nurMarken) for (let i = +von; i < +bis; i += +(a5 || 1)) liste.push([i / 24, String(i).padStart(5, '0')]); const breite = +(zeiten ? a5 : a6) || 1920;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const s = await b.newPage({ viewport: { width: breite, height: Math.round(breite * 0.44) } });
s.on('console', (m) => { if (!/GPU stall|GL Driver/.test(m.text())) console.log(m.text().slice(0, 1200)); }); s.on('pageerror', (e) => { console.log('FEHLER', e.stack?.slice(0, 900)); });
await s.goto(`http://localhost:${srv.address().port}/film.html?b=${breite}`); await s.waitForFunction('window.fertig', null, { timeout: 120000 });
if (nurMarken) writeFileSync(join(ziel, 'marken.json'), JSON.stringify(await s.evaluate(() => window.marken())));
// Mehrere Prozesse mit demselben Ordner teilen sich die Arbeit in Blöcken von 24 Bildern
const mein = {}; const block = (name) => { const b = `${ziel}/.block${Math.floor(+name / 24)}`; if (!(b in mein)) try { mkdirSync(b); mein[b] = true; } catch { mein[b] = false; } return mein[b]; };
const t0 = Date.now(); let n = 0; for (const [t, name] of liste) { const f = join(ziel, name + '.jpg'); if (!zeiten && (existsSync(f) || !block(name))) continue; const d = await s.evaluate((t) => { window.bild(t); return document.getElementById('c').toDataURL('image/jpeg', 0.94); }, t); writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); n++; }
for (const b in mein) if (mein[b]) rmSync(b, { recursive: true });
console.log(`${n} Bilder, ${((Date.now() - t0) / 1000 / Math.max(n, 1)).toFixed(2)} s je Bild`); await b.close(); srv.close();
