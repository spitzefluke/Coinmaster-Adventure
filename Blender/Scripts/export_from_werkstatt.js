// Schritt 1 der Pipeline: baut jedes Pet mit dem Bauplan-Code der Pet-Werkstatt (three.js) und speichert es als GLB.
//
//   node export_from_werkstatt.js <pet-werkstatt.html> <three-paket-ordner> <ausgabe-ordner>
//
// <three-paket-ordner>: three.js r128 als npm-Paket (z. B. `npm pack three@0.128.0` und entpacken), gebraucht werden
// build/three.min.js und examples/js/exporters/GLTFExporter.js. Braucht Playwright mit Chromium.
// Ausgabe: <id>.glb je Pet und pets.json (Gelenke, Umriss, Dreiecke). Exportiert wird nur das Pet selbst: ohne Sockel,
// Aura, Lichtkegel, Funken und Umriss-Hüllen. Jedes Mesh heißt „Teil|Material|#rrggbb|Deckkraft%“
// (Teil = Body, Head, WingL, WingR, Tail, ArmL, ArmR, Tentacle1 …), daraus baut build_pets.py die Blender-Modelle.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const [html, threeDir, out] = process.argv.slice(2).map((p) => path.resolve(p));
  if (!out) { console.log('Aufruf: node export_from_werkstatt.js <pet-werkstatt.html> <three-paket-ordner> <ausgabe-ordner>'); process.exit(1); }
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage();
  const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.route('**/three.min.js', (r) => r.fulfill({ body: fs.readFileSync(path.join(threeDir, 'build/three.min.js')), contentType: 'application/javascript' }));
  await pg.route('https://fonts.**', (r) => r.abort());
  // Zugriff auf die inneren Funktionen der Seite (sie liegen in einem Block, nicht global)
  const src = fs.readFileSync(html, 'utf8').replace(/\n}\n<\/script>\n<\/body>/, '\nwindow.__pw={T,buildPet,BASE_PETS,rarIdx,MC};\n}\n</script>\n</body>');
  const tmp = path.join(path.dirname(html), '_export.html');
  fs.writeFileSync(tmp, src);
  await pg.goto('file://' + tmp);
  await pg.waitForFunction(() => window.__pw);
  await pg.addScriptTag({ content: fs.readFileSync(path.join(threeDir, 'examples/js/exporters/GLTFExporter.js'), 'utf8') });
  const n = await pg.evaluate(() => window.__pw.BASE_PETS.length);
  const meta = [];
  for (let i = 0; i < n; i++) {
    const r = await pg.evaluate(async (i) => {
      const { T, buildPet, BASE_PETS, rarIdx, MC } = window.__pw, p = BASE_PETS[i];
      const keyOf = new Map();
      for (const k in MC) keyOf.set(MC[k], k);
      const root = buildPet(p.spec, rarIdx[p.rarity]);
      root.userData.anim.forEach((f) => f(0)); // Ruhepose: Flügel in Grundstellung, Augen offen
      const pet = root.children[0];
      root.updateMatrixWorld(true);
      const drop = [];
      pet.traverse((o) => {
        if (!o.isMesh) return;
        const k = keyOf.get(o.material) || '';
        if (o.userData.fx || o.material.side === T.BackSide || k.endsWith('beam') || k.endsWith('line')) drop.push(o);
      });
      drop.forEach((o) => o.parent.remove(o));
      let tris = 0;
      const joints = {};
      pet.traverse((o) => {
        if (o.userData.part) { const v = new T.Vector3(); o.getWorldPosition(v); joints[o.userData.part] = v.toArray().map((x) => +x.toFixed(4)); }
        if (!o.isMesh) return;
        let part = 'Body';
        for (let q = o; q && q !== root; q = q.parent) if (q.userData.part) { part = q.userData.part; break; }
        const m = o.material, k = keyOf.get(m);
        const kind = k ? k.slice(7) : m.isMeshBasicMaterial ? 'glow' : 'matte';
        const op = m.transparent ? Math.round((m.opacity || 1) * 100) : 100;
        o.name = `${part}|${kind}|#${m.color.getHexString()}|${op}`;
        const g = o.geometry;
        tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
        o.material = new T.MeshStandardMaterial({ color: m.color, name: o.name });
      });
      const glb = await new Promise((res) => new T.GLTFExporter().parse(pet, res, { binary: true }));
      const u8 = new Uint8Array(glb);
      let s = '';
      for (let j = 0; j < u8.length; j += 32768) s += String.fromCharCode.apply(null, u8.subarray(j, j + 32768));
      return { id: p.id, name: p.name, egg: p.egg, rarity: p.rarity, tris, joints, outline: !!p.spec.outline, float: !!p.spec.float, b64: btoa(s) };
    }, i);
    fs.writeFileSync(path.join(out, r.id + '.glb'), Buffer.from(r.b64, 'base64'));
    delete r.b64;
    meta.push(r);
    console.log(`${i + 1}/${n} ${r.name} (${r.tris} Dreiecke)`);
  }
  fs.writeFileSync(path.join(out, 'pets.json'), JSON.stringify(meta, null, 1));
  fs.unlinkSync(tmp);
  if (errs.length) console.log('Fehler auf der Seite:\n' + errs.join('\n'));
  await b.close();
})();
