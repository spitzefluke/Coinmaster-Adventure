// Packt die ganze Seite in eine einzige index.html (für das Artifact):
//   ESBUILD=…/esbuild/lib/main.js node jadefest/werkzeug/baue-artifact.mjs ausgabe/index.html
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), ziel = process.argv[2];
if (!ziel || !process.env.ESBUILD) { console.error('Aufruf: ESBUILD=…/esbuild/lib/main.js node baue-artifact.mjs ausgabe/index.html'); process.exit(1); }
const esbuild = (await import(pathToFileURL(process.env.ESBUILD))).default;
const r = await esbuild.build({ entryPoints: [path.join(W, 'js/haupt.js')], bundle: true, format: 'esm', external: ['three'], charset: 'utf8', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'), css = fs.readFileSync(path.join(W, 'css/jadefest.css'), 'utf8');
const html = fs.readFileSync(path.join(W, 'index.html'), 'utf8')
  .replace('<link rel="stylesheet" href="css/jadefest.css">', () => `<style>\n${css}</style>`).replace('<script type="module" src="js/haupt.js"></script>', () => `<script type="module">\n${js}</script>`);
if (/(src|href)="(js|css)\//.test(html)) throw new Error('Es fehlt noch eine Datei im Bündel');
fs.mkdirSync(path.dirname(ziel), { recursive: true }); fs.writeFileSync(ziel, html); console.log(`${ziel} ${(html.length / 1e6).toFixed(2)} MB`);
