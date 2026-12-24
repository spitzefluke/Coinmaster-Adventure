// Schreibt Daten als Luau-Tabelle. Listen werden zu { a, b }, Objekte zu { name = wert }.
const WORT = /^[A-Za-z_][A-Za-z0-9_]*$/;
const RESERVIERT = new Set('and break continue do else elseif end export false for function if in local nil not or repeat return then true type until while'.split(' '));

export const luauText = (s) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r/g, '').replace(/\n/g, '\\n').replace(/[\u0000-\u001f\u007f]/g, '')}"`;
export function luauZahl(n, stellen = 4) {
  if (!Number.isFinite(n)) throw new Error(`Keine Zahl: ${n}`);
  const s = String(Number(n.toFixed(stellen)));
  return s === '-0' ? '0' : s;
}
// breit: ab dieser Länge steht jeder Eintrag in einer eigenen Zeile
export function luauWert(x, { stellen = 4, breit = 150 } = {}, tiefe = 0) {
  if (x === null || x === undefined) return 'nil';
  if (typeof x === 'number') return luauZahl(x, stellen);
  if (typeof x === 'string') return luauText(x);
  if (typeof x === 'boolean') return String(x);
  const o = { stellen, breit }, tief = (v) => luauWert(v, o, tiefe + 1);
  const teile = Array.isArray(x) ? x.map(tief)
    : Object.entries(x).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${WORT.test(k) && !RESERVIERT.has(k) ? k : `[${luauText(k)}]`} = ${tief(v)}`);
  if (!teile.length) return '{}';
  const eng = `{ ${teile.join(', ')} }`;
  if (eng.length + tiefe * 4 <= breit && !eng.includes('\n')) return eng;
  const ein = '\t'.repeat(tiefe + 1);
  return `{\n${teile.map((t) => `${ein}${t},\n`).join('')}${'\t'.repeat(tiefe)}}`;
}
