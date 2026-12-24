// Übersetzt die gemeinsame Spiellogik (js/kern/*.js) nach Luau. So läuft in Roblox dieselbe Logik wie in der Vorschau.
//
// Erlaubt ist nur eine einfache Teilmenge von JavaScript (alles andere meldet der Übersetzer mit Zeile):
//  · function*, `yield sek` = task.wait(sek), `yield* f()` = f(), P.lauf(f()) = task.spawn
//  · Listen sind in JS 0-basiert, in Luau 1-basiert: a[i] → a[i + 1]. Wörterbücher mit freiem Schlüssel nur über feld(o, k) und setzeFeld(o, k, v)
//  · Text nur mit `Text ${wert}` zusammensetzen, nie mit +. Bedingungen immer ausschreiben (n > 0, nicht nur n)
// Ziel 'luau' ist die Fassung für Roblox, Ziel 'lua53' dieselbe ohne Luau-Besonderheiten (Test mit fengari).

const RESERVIERT = new Set('and break do else elseif end false for function goto if in local nil not or repeat return then true until while continue type export string table math task typeof pairs ipairs tostring tonumber print warn error select next unpack require script game workspace Instance Enum CFrame Vector3 Vector2 UDim2 UDim Color3 utf8 os coroutine self'.split(' '));
const PREZ = { '||': 1, '??': 1, '&&': 2, '==': 3, '===': 3, '!=': 3, '!==': 3, '<': 3, '>': 3, '<=': 3, '>=': 3, '..': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6, un: 7, '**': 8 };
const LUAOP = { '===': '==', '!==': '~=', '!=': '~=', '**': '^' };
const LISTE = { forEach: 'jedes', map: 'abbild', filter: 'nur', some: 'eins', every: 'alle', find: 'finde', findIndex: 'findeNr', indexOf: 'stelle', slice: 'teil', concat: 'kette', sort: 'sortiere', reverse: 'umgedreht', splice: 'raus', reduce: 'falte' };
const MATHE = { floor: 'math.floor', ceil: 'math.ceil', abs: 'math.abs', sin: 'math.sin', cos: 'math.cos', tan: 'math.tan', atan2: 'math.atan2', asin: 'math.asin', acos: 'math.acos', min: 'math.min', max: 'math.max', sqrt: 'math.sqrt', exp: 'math.exp', log: 'math.log', round: 'math.round', sign: 'math.sign', random: 'math.random', hypot: 'H.hypot' };

export function uebersetze(acorn, quelle, { name = 'Modul', ziel = 'luau', modul = (p) => p.replace(/^.*\//, '').replace(/\.js$/, ''), kopf = '' } = {}) {
  const komm = [], meld = []; let ast;
  try { ast = acorn.parse(quelle, { ecmaVersion: 2023, sourceType: 'module', locations: true, onComment: (block, text, start, end, l1, l2) => komm.push({ block, text, start, end, zeile: l1.line, ende: l2.line }) }); } catch (e) { throw new Error(`${name}: ${e.message}`); }
  const fehler = (n, t) => { meld.push(`${name}:${n.loc ? n.loc.start.line : '?'} ${t}`); return 'nil'; };
  let ein = 0, aus = [], kIdx = 0, letzteZeile = 0; const lua = ziel === 'luau';
  const zeile = (s) => aus.push(s === '' ? '' : '\t'.repeat(ein) + s);
  // ── Namen ──
  let raum = [new Set(['Math', 'undefined', 'Infinity', 'NaN', 'Object', 'Array', 'feld', 'setzeFeld', 'txt'])];
  const neu = (n) => { if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(n)) meld.push(`${name}: Name mit Sonderzeichen: ${n}`); raum[raum.length - 1].add(n); return nm(n); };
  const nm = (n) => RESERVIERT.has(n) ? n + '_' : n;
  const kennt = (n) => raum.some((r) => r.has(n));
  const mitRaum = (fn) => { raum.push(new Set()); const r = fn(); raum.pop(); return r; };
  const text = (s) => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '').replace(/\t/g, '\\t') + '"';
  const zahl = (r) => /^\./.test(r) ? '0' + r : r.replace(/_/g, '');
  const kl = (s, p, min) => p < min ? `(${s})` : s;
  const einfach = (n) => n.type === 'Identifier' || (n.type === 'MemberExpression' && !n.computed && einfach(n.object)) || (n.type === 'MemberExpression' && n.computed && einfach(n.object) && (n.property.type === 'Literal' || n.property.type === 'Identifier'));
  // ── Ausdrücke: liefert [Text, Vorrang] ──
  const A = (n, min = 0) => { const [s, p] = ex(n); return kl(s, p, min); };
  const liste = (l) => l.map((a) => A(a)).join(', ');
  const argumente = (l) => l.map((a) => a.type === 'SpreadElement' ? `table.unpack(${A(a.argument)})` : A(a)).join(', ');
  const stelle = (n) => { // Listenplatz +1
    if (n.type === 'Literal' && typeof n.value === 'number') return String(n.value + 1);
    if (n.type === 'BinaryExpression' && n.operator === '-' && n.right.type === 'Literal' && typeof n.right.value === 'number') { const k = n.right.value - 1; return k === 0 ? A(n.left) : `${A(n.left, 5)} - ${k}`; }
    if (n.type === 'BinaryExpression' && n.operator === '+' && n.right.type === 'Literal' && typeof n.right.value === 'number') return `${A(n.left, 5)} + ${n.right.value + 1}`;
    return `${A(n, 5)} + 1`;
  };
  const schl = (k) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(k) && !['and', 'break', 'do', 'else', 'elseif', 'end', 'false', 'for', 'function', 'goto', 'if', 'in', 'local', 'nil', 'not', 'or', 'repeat', 'return', 'then', 'true', 'until', 'while'].includes(k);
  const ob = (n) => { const s = A(n, 9); return /^["{]/.test(s) || n.type === 'ArrayExpression' || n.type === 'ObjectExpression' ? `(${s})` : s; };
  function mitglied(n) {
    if (!n.computed) {
      if (n.object.type === 'Identifier' && n.object.name === 'Math' && !raum.slice(1).some((r) => r.has('Math'))) { if (n.property.name === 'PI') return 'math.pi'; return MATHE[n.property.name] || fehler(n, `Math.${n.property.name} gibt es nicht`); }
      if (n.property.name === 'length') return `#${ob(n.object)}`;
      return schl(n.property.name) ? `${ob(n.object)}.${n.property.name}` : `${ob(n.object)}["${n.property.name}"]`;
    }
    if (n.property.type === 'Literal' && typeof n.property.value === 'string') return schl(n.property.value) ? `${ob(n.object)}.${n.property.value}` : `${ob(n.object)}[${text(n.property.value)}]`;
    if (n.property.type === 'TemplateLiteral') return fehler(n, 'Wörterbuch bitte mit feld(o, schlüssel) lesen');
    return `${ob(n.object)}[${stelle(n.property)}]`;
  }
  function objekt(n) {
    const teile = []; let l = []; ein++;
    for (const p of n.properties) {
      if (p.type === 'SpreadElement') { if (l.length) teile.push(`{ ${l.join(', ')} }`); l = []; teile.push(A(p.argument)); continue; }
      if (p.kind !== 'init') { fehler(p, 'get/set im Objekt'); continue; }
      const k = p.computed ? `[${A(p.key)}]` : p.key.type === 'Identifier' ? (schl(p.key.name) ? p.key.name : `["${p.key.name}"]`) : typeof p.key.value === 'number' ? `[${p.key.value}]` : schl(String(p.key.value)) ? p.key.value : `[${text(String(p.key.value))}]`;
      l.push(`${k} = ${A(p.value)}`);
    }
    ein--; const nur = !teile.length;
    if (nur && !n.properties.some((p) => p.type === 'SpreadElement')) return l.length ? tafel(l) : '{}';
    if (l.length) teile.push(`{ ${l.join(', ')} }`);
    return `H.mische(${teile.join(', ')})`;
  }
  // lange Tabellen auf mehrere Zeilen
  const tafel = (l) => { const s = `{ ${l.join(', ')} }`; if (l.length < 2 || (s.length < 118 && !s.includes('\n'))) return s; const t = '\t'.repeat(ein); return `{\n${l.map((x) => `${t}\t${x},`).join('\n')}\n${t}}`; };
  function feldListe(n) {
    if (!n.elements.some((e) => e && e.type === 'SpreadElement')) { for (const e of n.elements) if (!e || (e.type === 'Literal' && e.value === null)) fehler(n, 'null in einer Liste'); ein++; const l = n.elements.map((e) => A(e)); ein--; return l.length ? tafel(l) : '{}'; }
    const t = []; let l = []; for (const e of n.elements) if (e.type === 'SpreadElement') { if (l.length) t.push(`{ ${l.join(', ')} }`); l = []; t.push(A(e.argument)); } else l.push(A(e)); if (l.length) t.push(`{ ${l.join(', ')} }`); return `H.kette(${t.join(', ')})`;
  }
  function ruf(n) {
    const c = n.callee;
    if (c.type === 'Identifier' && !raum.slice(1).some((r) => r.has(c.name))) {
      if (c.name === 'feld') return `${ob(n.arguments[0])}[${A(n.arguments[1])}]`;
      if (c.name === 'txt') return `tostring(${A(n.arguments[0])})`;
    }
    const lauf = (c.type === 'Identifier' && c.name === 'lauf') || (c.type === 'MemberExpression' && !c.computed && c.property.name === 'lauf');
    if (lauf && n.arguments[0].type === 'CallExpression') { const r = n.arguments[0]; if ((r.callee.type === 'FunctionExpression' || r.callee.type === 'ArrowFunctionExpression') && !r.arguments.length) return `${A(c, 9)}(${funktion(r.callee)})`; return `${A(c, 9)}(function() ${A(r)} end)`; }
    if (c.type === 'MemberExpression' && !c.computed) {
      const p = c.property.name, o = c.object, a = n.arguments;
      if (o.type === 'Identifier' && o.name === 'Math') { if (p === 'pow') return `${A(a[0], 9)} ^ ${A(a[1], 9)}`; return `${mitglied(c)}(${argumente(a)})`; }
      if (o.type === 'Identifier' && o.name === 'Object') { if (p === 'keys') return `H.schluessel(${A(a[0])})`; if (p === 'assign') return `H.hinein(${liste(a)})`; return fehler(n, `Object.${p}`); }
      if (o.type === 'Identifier' && o.name === 'Array') { if (p === 'from') return `H.reihe(${a[0].type === 'ObjectExpression' ? A(a[0].properties[0].value) : A(a[0])}, ${A(a[1])})`; return fehler(n, `Array.${p}`); }
      if (p === 'push') return a.map((x) => `table.insert(${A(o)}, ${A(x)})`).join('; ');
      if (p === 'pop') return `table.remove(${A(o)})`; if (p === 'shift') return `table.remove(${A(o)}, 1)`; if (p === 'unshift') return `table.insert(${A(o)}, 1, ${A(a[0])})`;
      if (p === 'includes') return `H.hat(${A(o)}, ${A(a[0])})`; if (p === 'join') return `table.concat(${A(o)}, ${A(a[0])})`; if (p === 'toFixed') return `string.format("%.${a[0].value}f", ${A(o)})`;
      if (LISTE[p] && !(o.type === 'Identifier' && /^[A-Z]$/.test(o.name))) return `H.${LISTE[p]}(${A(o)}${a.length ? ', ' + argumente(a) : ''})`;
    }
    if (n.optional) return `${A(c)} and ${A(c, 9)}(${argumente(n.arguments)})`;
    const f = c.type === 'FunctionExpression' || c.type === 'ArrowFunctionExpression' ? `(${funktion(c)})` : A(c, 9);
    return `${f}(${argumente(n.arguments)})`;
  }
  function ex(n) {
    switch (n.type) {
      case 'Literal': if (n.regex) return [fehler(n, 'Regex'), 9]; return n.value === null ? ['nil', 9] : typeof n.value === 'string' ? [text(n.value), 9] : typeof n.value === 'number' ? [zahl(n.raw), 9] : [String(n.value), 9];
      case 'Identifier': if (n.name === 'undefined') return ['nil', 9]; if (n.name === 'Infinity') return ['math.huge', 9]; if (!kennt(n.name)) fehler(n, `unbekannter Name „${n.name}“`); return [nm(n.name), 9];
      case 'TemplateLiteral': { const t = []; n.quasis.forEach((q, i) => { if (q.value.cooked !== '') t.push(text(q.value.cooked)); if (i < n.expressions.length) { const e = n.expressions[i]; t.push(e.type === 'Literal' ? text(String(e.value)) : A(e, 5)); } }); if (!t.length) return ['""', 9]; if (t.length === 1 && n.expressions.length) return [`tostring(${t[0]})`, 9]; return [t.join(' .. '), t.length === 1 ? 9 : 4]; }
      case 'ArrayExpression': return [feldListe(n), 9];
      case 'ObjectExpression': return [objekt(n), 9];
      case 'FunctionExpression': case 'ArrowFunctionExpression': return [funktion(n), 9];
      case 'MemberExpression': { if (n.optional) { if (!einfach(n.object)) fehler(n, '?. nur nach einfachem Namen'); return [`${A(n.object)} and ${mitglied({ ...n, optional: false })}`, 2]; } const s = mitglied(n); return [s, s[0] === '#' ? 7 : 9]; }
      case 'ChainExpression': return ex(n.expression);
      case 'CallExpression': return [ruf(n), n.optional ? 2 : 9];
      case 'UnaryExpression': if (n.operator === '!') return [`not ${A(n.argument, 7)}`, 7]; if (n.operator === '-') { const s = A(n.argument, 7); return [`-${s[0] === '-' ? `(${s})` : s}`, 7]; } if (n.operator === '+') return [A(n.argument, 7), 7]; if (n.operator === 'typeof') return [`type(${A(n.argument)})`, 9]; return [fehler(n, n.operator), 9];
      case 'BinaryExpression': {
        const o = n.operator; if (!PREZ[o]) return [fehler(n, `Operator ${o}`), 9];
        if (o === '+' && [n.left, n.right].some((e) => (e.type === 'Literal' && typeof e.value === 'string') || e.type === 'TemplateLiteral')) fehler(n, 'Text bitte mit `…${x}…` zusammensetzen');
        if (n.left.type === 'UnaryExpression' && n.left.operator === 'typeof' && n.right.value === 'object') return [`type(${A(n.left.argument)}) ${LUAOP[o] || o} "table"`, 3];
        const p = PREZ[o]; return [`${A(n.left, p)} ${LUAOP[o] || o} ${A(n.right, p + 1)}`, p];
      }
      case 'LogicalExpression': {
        if (n.operator === '??') { const l = A(n.left), r = A(n.right); if (einfach(n.left)) return bedingt(`${l} ~= nil`, l, r); return [`H.oder(${l}, ${r})`, 9]; }
        const p = PREZ[n.operator]; return [`${A(n.left, p)} ${n.operator === '&&' ? 'and' : 'or'} ${A(n.right, p + 1)}`, p];
      }
      case 'ConditionalExpression': return bedingt(A(n.test), A(n.consequent), A(n.alternate));
      case 'YieldExpression': if (n.delegate) return [A(n.argument), 9]; return [`task.wait(${n.argument ? A(n.argument) : ''})`, 9];
      default: return [fehler(n, `Ausdruck ${n.type} geht nicht`), 9];
    }
  }
  const bedingt = (c, a, b) => lua ? [`if ${c} then ${a} else ${b}`, 0] : [`(function() if ${c} then return ${a} else return ${b} end end)()`, 9];
  // ── Funktionen ──
  function parameter(P) {
    const n = [], vor = [];
    for (const p of P) {
      if (p.type === 'Identifier') n.push(neu(p.name));
      else if (p.type === 'AssignmentPattern') { if (p.left.type === 'Identifier') { const v = neu(p.left.name); n.push(v); if (p.right.type === 'Literal' && p.right.value === null) continue; vor.push(() => zeile(`if ${v} == nil then ${v} = ${A(p.right)} end`)); } else { const v = `p${n.length + 1}`; n.push(v); raum[raum.length - 1].add(v); vor.push(() => { zeile(`${v} = ${v} or ${A(p.right)}`); muster(p.left, v); }); } }
      else if (p.type === 'RestElement') { const v = neu(p.argument.name); n.push('...'); vor.push(() => zeile(`local ${v} = { ... }`)); }
      else { const v = `p${n.length + 1}`; n.push(v); raum[raum.length - 1].add(v); vor.push(() => muster(p, v)); }
    }
    return [n.join(', '), vor];
  }
  // Zerlegen: const { a, b: c } = v  ·  const [a, b] = v
  function muster(p, v) {
    const L = [], R = [], std = [];
    if (p.type === 'ObjectPattern') for (const e of p.properties) { if (e.type === 'RestElement') { fehler(e, '...rest'); continue; } const z = e.value.type === 'AssignmentPattern' ? e.value.left : e.value; if (z.type !== 'Identifier') { fehler(e, 'verschachteltes Muster'); continue; } const w = neu(z.name); L.push(w); R.push(schl(e.key.name) ? `${v}.${e.key.name}` : `${v}["${e.key.name}"]`); if (e.value.type === 'AssignmentPattern') std.push([w, e.value.right]); }
    else p.elements.forEach((e, i) => { if (!e) return; const z = e.type === 'AssignmentPattern' ? e.left : e; if (z.type !== 'Identifier') { fehler(e, 'verschachteltes Muster'); return; } const w = neu(z.name); L.push(w); R.push(`${v}[${i + 1}]`); if (e.type === 'AssignmentPattern') std.push([w, e.right]); });
    if (L.length) zeile(`local ${L.join(', ')} = ${R.join(', ')}`);
    for (const [w, r] of std) zeile(`if ${w} == nil then ${w} = ${A(r)} end`);
  }
  function rumpf(n, vor) { // schreibt den Rumpf in aus[] (ohne Kopf und end)
    ein++; for (const v of vor) v();
    if (n.body.type === 'BlockStatement') saetze(n.body.body, n.body.end);
    else if (['AssignmentExpression', 'UpdateExpression'].includes(n.body.type) || (n.body.type === 'LogicalExpression' && n.body.right.type === 'AssignmentExpression')) satzAusdruck(n.body);
    else if (n.body.type === 'CallExpression' && n.body.callee.type === 'Identifier' && n.body.callee.name === 'setzeFeld') satzAusdruck(n.body);
    else if (n.body.type === 'CallExpression' && n.body.callee.type === 'MemberExpression' && n.body.callee.property.name === 'push' ) zeile(A(n.body));
    else zeile(`return ${A(n.body)}`);
    ein--;
  }
  function funktion(n) {
    return mitRaum(() => { const [ps, vor] = parameter(n.params); const alt = aus, altE = ein; aus = []; ein = 0; rumpf(n, vor); const z = aus; aus = alt; ein = altE;
      if (!z.length) return `function(${ps}) end`;
      if (z.length === 1 && z[0].length < 110 && !z[0].includes('--') && !z[0].includes('\n')) return `function(${ps}) ${z[0].trim()} end`;
      const t = '\t'.repeat(altE); return `function(${ps})\n${z.map((s) => s === '' ? '' : t + s.replace(/\n/g, '\n' + t)).join('\n')}\n${t}end`; });
  }
  // ── Anweisungen ──
  function kommentareBis(pos) { while (kIdx < komm.length && komm[kIdx].start < pos) { const k = komm[kIdx++]; k.text.split('\n').forEach((t) => zeile(('--' + (k.block ? ' ' + t.trim().replace(/^\*\s?/, '') : t)).trimEnd())); } }
  function saetze(l, ende) {
    // Funktionen vorab bekannt machen
    const fk = l.map((s) => s.type === 'ExportNamedDeclaration' && s.declaration ? s.declaration : s);
    for (const s of fk) if (s.type === 'FunctionDeclaration') neu(s.id.name);
    const vorne = []; const nutzt = (n, name) => { let t = false; const g = (x) => { if (!x || typeof x !== 'object' || t) return; if (Array.isArray(x)) { x.forEach(g); return; } if (x.type === 'Identifier' && x.name === name) { t = true; return; } if (x.type === 'MemberExpression' && !x.computed) { g(x.object); return; } if (x.type === 'Property' && !x.computed) { g(x.value); return; } for (const k in x) if (k !== 'loc' && k !== 'type' && k !== 'start' && k !== 'end') g(x[k]); }; g(n); return t; };
    fk.forEach((s, i) => { if (s.type !== 'FunctionDeclaration') return; for (let j = 0; j < i; j++) if (nutzt(fk[j], s.id.name)) { vorne.push(s.id.name); break; } });
    if (vorne.length) { for (let i = 0; i < vorne.length; i += 12) zeile(`local ${vorne.slice(i, i + 12).map(nm).join(', ')}`); }
    // JS kennt Funktionen schon ab Blockanfang. Ruft eine frühere Anweisung sie auf, muss Luau sie vorher füllen: gleich nach den Variablen, die sie braucht
    const nurFn = (s) => s.type === 'FunctionDeclaration' || (s.type === 'VariableDeclaration' && s.declarations.every((d) => d.init && /Function/.test(d.init.type)));
    const erst = fk.map((s, i) => { if (s.type !== 'FunctionDeclaration') return i; const j = fk.findIndex((x, n) => n < i && !nurFn(x) && (x.type === 'VariableDeclaration' ? x.declarations.some((d) => d.init && !/Function/.test(d.init.type) && nutzt(d.init, s.id.name)) : nutzt(x, s.id.name))); return j < 0 ? i : j; });
    for (let neuer = true; neuer;) { neuer = false; fk.forEach((s, i) => { if (s.type !== 'FunctionDeclaration') return; fk.forEach((x, n) => { if (x !== s && erst[n] < n && erst[n] < erst[i] && nutzt(x, s.id.name)) { erst[i] = erst[n]; neuer = true; } }); }); }
    const zieh = new Map(); fk.forEach((s, i) => { if (erst[i] >= i) return; fk.forEach((x, n) => { if (n >= erst[i] && x.type === 'VariableDeclaration') for (const d of x.declarations) if (d.id.type === 'Identifier' && nutzt(s, d.id.name)) fehler(s, `Funktion „${s.id.name}“ wird vor „${d.id.name}“ gebraucht`); }); zieh.set(erst[i], [...(zieh.get(erst[i]) || []), s]); });
    const gezogen = new Set([...zieh.values()].flat());
    l.forEach((s, i) => { const v = kIdx; kommentareBis(s.start); if (aus.length && i > 0 && s.loc.start.line > letzteZeile + 1 && v === kIdx) zeile(''); for (const f of zieh.get(i) || []) { const m = kIdx; kIdx = komm.length; satz(f, vorne); kIdx = m; } if (gezogen.has(fk[i])) return; satz(s, vorne); letzteZeile = s.loc.end.line;
      if (kIdx < komm.length && komm[kIdx].zeile === s.loc.end.line && komm[kIdx].start >= s.end) { aus[aus.length - 1] += ' --' + komm[kIdx].text; kIdx++; } });
    if (ende != null) kommentareBis(ende);
  }
  const block = (n) => mitRaum(() => { ein++; if (n.type === 'BlockStatement') saetze(n.body, n.end); else { satz(n, []); } ein--; });
  function satzAusdruck(e) {
    if (e.type === 'ChainExpression') e = e.expression;
    if (e.type === 'AssignmentExpression') {
      const o = e.operator;
      if (e.left.type === 'ArrayPattern') { if (e.right.type !== 'ArrayExpression') return fehler(e, 'Tausch nur [a, b] = [b, a]'); return zeile(`${e.left.elements.map((x) => A(x)).join(', ')} = ${liste(e.right.elements)}`); }
      if (e.left.type === 'MemberExpression' && !e.left.computed && e.left.property.name === 'length') return zeile(`table.clear(${A(e.left.object)})`);
      const z = A(e.left);
      if (o === '=') { if (e.right.type === 'AssignmentExpression') { satzAusdruck(e.right); return zeile(`${z} = ${A(e.right.left)}`); } return zeile(`${z} = ${A(e.right)}`); }
      if (o === '||=' || o === '??=') { zeile(`if ${o === '||=' ? `not ${z}` : `${z} == nil`} then`); ein++; zeile(`${z} = ${A(e.right)}`); ein--; return zeile('end'); }
      const p = o.slice(0, -1); if (!'+-*/%'.includes(p)) return fehler(e, o);
      return zeile(lua ? `${z} ${o} ${A(e.right)}` : `${z} = ${z} ${p} ${A(e.right, 7)}`);
    }
    if (e.type === 'UpdateExpression') { const z = A(e.argument), p = e.operator[0]; return zeile(lua ? `${z} ${p}= 1` : `${z} = ${z} ${p} 1`); }
    if (e.type === 'LogicalExpression' && e.operator !== '??') { zeile(`if ${e.operator === '&&' ? A(e.left) : `not ${A(e.left, 7)}`} then`); ein++; satzAusdruck(e.right); ein--; return zeile('end'); }
    if (e.type === 'ConditionalExpression') { zeile(`if ${A(e.test)} then`); ein++; satzAusdruck(e.consequent); ein--; zeile('else'); ein++; satzAusdruck(e.alternate); ein--; return zeile('end'); }
    if (e.type === 'CallExpression') {
      if (e.callee.type === 'Identifier' && e.callee.name === 'setzeFeld') return zeile(`${ob(e.arguments[0])}[${A(e.arguments[1])}] = ${A(e.arguments[2])}`);
      if (e.optional) { zeile(`if ${A(e.callee)} then ${A(e.callee, 9)}(${argumente(e.arguments)}) end`); return; }
      const s = A(e); return zeile(s[0] === '(' ? `local _ = ${s}` : s);
    }
    if (e.type === 'YieldExpression') return zeile(A(e));
    if (e.type === 'SequenceExpression') return e.expressions.forEach(satzAusdruck);
    fehler(e, `Anweisung ${e.type}`);
  }
  function vars(d) {
    for (const v of d.declarations) {
      if (v.id.type === 'Identifier') { if (v.init && (v.init.type === 'FunctionExpression' || v.init.type === 'ArrowFunctionExpression')) { const w = neu(v.id.name), f = funktion(v.init); zeile(f.replace(/^function\(/, `local function ${w}(`)); } else { const s = v.init ? A(v.init) : null; const w = neu(v.id.name); zeile(s == null ? `local ${w}` : `local ${w} = ${s}`); } }
      else { if (einfach(v.init)) muster(v.id, A(v.init)); else { const h = `_${aus.length}`; zeile(`local ${h} = ${A(v.init)}`); muster(v.id, h); } }
    }
  }
  const zugewiesen = (n, name) => { let t = false; const g = (x) => { if (!x || typeof x !== 'object' || t) return; if (Array.isArray(x)) return x.forEach(g); if ((x.type === 'AssignmentExpression' && x.left.type === 'Identifier' && x.left.name === name) || (x.type === 'UpdateExpression' && x.argument.name === name)) { t = true; return; } for (const k in x) if (k !== 'loc') g(x[k]); }; g(n); return t; };
  const hatWeiter = (n) => { let t = false; const g = (x) => { if (!x || typeof x !== 'object' || t) return; if (Array.isArray(x)) return x.forEach(g); if (x.type === 'ContinueStatement') { t = true; return; } if (/Function|ForStatement|ForOf|ForIn|WhileStatement/.test(x.type || '')) return; for (const k in x) if (k !== 'loc') g(x[k]); }; g(n.type === 'BlockStatement' ? n.body : n); return t; };
  const schleife = (kopf, n, davor) => { zeile(kopf); mitRaum(() => { if (davor) { ein++; davor(); ein--; } block(n); }); if (!lua && hatWeiter(n)) { ein++; zeile('::weiter::'); ein--; } zeile('end'); };
  function satz(s, vorne) {
    switch (s.type) {
      case 'ExpressionStatement': return satzAusdruck(s.expression);
      case 'VariableDeclaration': return vars(s);
      case 'FunctionDeclaration': { const w = nm(s.id.name); mitRaum(() => { const [ps, vor] = parameter(s.params); zeile(`${vorne.includes(s.id.name) ? '' : 'local '}function ${w}(${ps})`); rumpf(s, vor); zeile('end'); }); return; }
      case 'ReturnStatement': return zeile(s.argument ? (s.argument.type === 'AssignmentExpression' ? fehler(s, 'return mit Zuweisung') : `return ${A(s.argument)}`) : 'return');
      case 'IfStatement': { let k = 'if', n = s; for (;;) { zeile(`${k} ${A(n.test)} then`); block(n.consequent); if (!n.alternate) break; if (n.alternate.type === 'IfStatement') { k = 'elseif'; n = n.alternate; } else { zeile('else'); block(n.alternate); break; } } return zeile('end'); }
      case 'WhileStatement': return schleife(`while ${A(s.test)} do`, s.body);
      case 'DoWhileStatement': { zeile('repeat'); block(s.body); return zeile(`until not (${A(s.test)})`); }
      case 'ForStatement': {
        const i = s.init && s.init.type === 'VariableDeclaration' && s.init.declarations.length === 1 ? s.init.declarations[0] : null, t = s.test, u = s.update;
        const gut = i && t && u && t.type === 'BinaryExpression' && t.left.type === 'Identifier' && t.left.name === i.id.name && !zugewiesen(s.body, i.id.name);
        if (gut) { let st = u.type === 'UpdateExpression' ? (u.operator === '++' ? '1' : '-1') : u.type === 'AssignmentExpression' && u.operator === '+=' ? A(u.right) : u.type === 'AssignmentExpression' && u.operator === '-=' ? `-${A(u.right, 7)}` : null;
          if (st) { const von = A(i.init), o = t.operator; let bis = o === '<' ? (t.right.type === 'Literal' ? String(t.right.value - 1) : `${A(t.right, 5)} - 1`) : o === '>' ? (t.right.type === 'Literal' ? String(t.right.value + 1) : `${A(t.right, 5)} + 1`) : A(t.right); return mitRaum(() => { const w = neu(i.id.name); schleife(`for ${w} = ${von}, ${bis}${st === '1' ? '' : `, ${st}`} do`, s.body); }); } }
        return fehler(s, 'for-Schleife bitte einfach halten: for (let i = 0; i < n; i++)');
      }
      case 'ForOfStatement': { const l = A(s.right), d = s.left.declarations[0].id; return mitRaum(() => { if (d.type === 'Identifier') schleife(`for _, ${neu(d.name)} in ipairs(${l}) do`, s.body); else schleife(`for _, e_ in ipairs(${l}) do`, s.body, () => muster(d, 'e_')); }); }
      case 'ForInStatement': { const l = A(s.right), d = s.left.declarations[0].id; return mitRaum(() => schleife(`for ${neu(d.name)} in pairs(${l}) do`, s.body)); }
      case 'BlockStatement': zeile('do'); block(s); return zeile('end');
      case 'BreakStatement': return zeile('break');
      case 'ContinueStatement': return zeile(lua ? 'continue' : 'goto weiter');
      case 'EmptyStatement': return;
      default: return fehler(s, `Anweisung ${s.type} geht nicht`);
    }
  }
  // ── Modul ──
  const exporte = [], imp = [], rest = [];
  for (const s of ast.body) (s.type === 'ImportDeclaration' ? imp : rest).push(s);
  const kopfKomm = []; while (kIdx < komm.length && komm[kIdx].start < (ast.body[0] ? ast.body[0].start : Infinity)) kopfKomm.push(komm[kIdx++].text);
  kopfKomm.forEach((t) => zeile('--' + t)); if (kopf) kopf.split('\n').forEach((t) => zeile('-- ' + t));
  let hilf = false;
  for (const s of imp) { const m = modul(s.source.value), ganz = s.specifiers.find((x) => x.type === 'ImportNamespaceSpecifier'); if (m == null || s.specifiers.every((x) => x.type === 'ImportSpecifier' && ['feld', 'setzeFeld', 'txt'].includes(x.imported.name))) { s.specifiers.forEach((x) => raum[0].add(x.local.name)); continue; }
    const v = ganz ? neu(ganz.local.name) : neu('M_' + m); if (v === 'H') hilf = true; zeile(`local ${v} = require(script.Parent.${m})`);
    const e = s.specifiers.filter((x) => x.type === 'ImportSpecifier' && !['feld', 'setzeFeld', 'txt'].includes(x.imported.name)); if (e.length) { for (let i = 0; i < e.length; i += 10) { const t = e.slice(i, i + 10); zeile(`local ${t.map((x) => neu(x.local.name)).join(', ')} = ${t.map((x) => `${v}.${x.imported.name}`).join(', ')}`); } } }
  if (!hilf && name !== 'Hilfen') zeile('local H = require(script.Parent.Hilfen)');
  zeile('');
  const flach = rest.map((s) => { if (s.type === 'ExportNamedDeclaration') { if (s.declaration) { if (s.declaration.type === 'FunctionDeclaration') exporte.push(s.declaration.id.name); else s.declaration.declarations.forEach((d) => exporte.push(d.id.name)); return { ...s.declaration, start: s.start, loc: { start: s.loc.start, end: s.declaration.loc.end } }; } s.specifiers.forEach((x) => exporte.push(x.local.name)); return null; } if (s.type.startsWith('Export')) { fehler(s, s.type); return null; } return s; }).filter(Boolean);
  // alle Namen des Moduls bekannt machen (Funktionen dürfen spätere Konstanten nutzen → Warnung)
  const oben = new Set(); flach.forEach((s) => { if (s.type === 'VariableDeclaration') s.declarations.forEach((d) => d.id.type === 'Identifier' && oben.add(d.id.name)); });
  const benutzt = (n) => { const r = new Set(); const g = (x) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(g); if (x.type === 'Identifier') r.add(x.name); if (x.type === 'MemberExpression' && !x.computed) return g(x.object); if (x.type === 'Property' && !x.computed) return g(x.value); for (const k in x) if (k !== 'loc') g(x[k]); }; g(n); return r; };
  const gesehen = new Set(); flach.forEach((s) => { for (const n of benutzt(s)) if (oben.has(n) && !gesehen.has(n) && !(s.type === 'VariableDeclaration' && s.declarations.some((d) => d.id.name === n))) meld.push(`${name}:${s.loc.start.line} „${n}“ wird vor seiner Zeile benutzt`); if (s.type === 'VariableDeclaration') s.declarations.forEach((d) => d.id.type === 'Identifier' && gesehen.add(d.id.name)); });
  letzteZeile = flach[0] ? flach[0].loc.start.line : 0;
  saetze(flach, Infinity);
  zeile(''); zeile('return {'); ein++; exporte.forEach((e) => zeile(`${schl(e) ? e : `["${e}"]`} = ${nm(e)},`)); ein--; zeile('}');
  if (raum[1] && raum[1].size > 185) meld.push(`${name}: zu viele Namen im Modul (${raum[1].size})`);
  if (raum[0].size > 200) meld.push(`${name}: ${raum[0].size} Namen auf Modulebene, Grenze ist 200`);
  return { code: aus.join('\n') + '\n', meldungen: meld };
}
