// Lua-Syntaxprüfung aller Module und Skripte aus dem Installer (fengari, Lua 5.3)
import fs from 'node:fs';
import fengari from 'fengari';
const { lua, lauxlib, to_luastring } = fengari;
const out = new URL('./out/', import.meta.url).pathname;
const L = lauxlib.luaL_newstate();
const parts = [];
for (const f of fs.readdirSync(out)) if (f.endsWith('.lua') && f !== 'installer.lua') parts.push([f, fs.readFileSync(out + f, 'utf8')]);
const inst = fs.readFileSync(out + 'installer.lua', 'utf8');
const re = /addScript\("(\w+)", [^,]+(?:\([^)]*\))?[^,]*, "(\w+)", \[(=*)\[\n?([\s\S]*?)\]\3\]\)/g;
let m;
while ((m = re.exec(inst))) parts.push([m[2] + '(' + m[1] + ')', m[4]]);
const re2 = /(\w+)\.Source = \[(=*)\[\n?([\s\S]*?)\]\2\]/g;
while ((m = re2.exec(inst))) parts.push([m[1] + '(Server-Modul)', m[3]]);
parts.push(['installer.lua', inst]);
let bad = 0;
for (const [name, src] of parts) {
  // Luau-Typ-Anmerkungen gibt es nicht; nur echte Syntax prüfen
  const st = lauxlib.luaL_loadbuffer(L, to_luastring(src), null, to_luastring(name));
  if (st !== lua.LUA_OK) { bad++; console.log('FEHLER', name, lua.lua_tojsstring(L, -1)); }
  lua.lua_settop(L, 0);
}
console.log(parts.length, 'Teile geprüft,', bad, 'Fehler');
if (bad) process.exit(1);
