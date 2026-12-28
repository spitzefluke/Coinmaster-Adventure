// Prüft die Studio-Skripte. Vorher tools/servertests laufen lassen (erzeugt dort out/). Aufruf: node tools/studio/test.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { studioInstaller } from './installer.mjs';
const tests = new URL('../servertests/', import.meta.url);
const { lua, lauxlib, lualib, to_luastring, to_jsstring } = createRequire(tests)('fengari');
const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);
lua.lua_pushcfunction(L, (L) => {
  const name = to_jsstring(lauxlib.luaL_checkstring(L, 1));
  lua.lua_pushstring(L, to_luastring(fs.readFileSync(new URL(name, name.startsWith('out/') ? tests : import.meta.url), 'utf8')));
  return 1;
});
lua.lua_setglobal(L, to_luastring('readfile'));
const fail = (what) => { console.log(what, lua.lua_tojsstring(L, -1)); process.exit(1); };
const installer = studioInstaller(fs.readFileSync(new URL('out/installer.lua', tests), 'utf8'));
if (lauxlib.luaL_loadbuffer(L, to_luastring(installer), null, to_luastring('Installer')) !== lua.LUA_OK) fail('Installer:');
lua.lua_settop(L, 0);
if (lauxlib.luaL_dostring(L, to_luastring(fs.readFileSync(new URL('test.lua', import.meta.url), 'utf8')))) fail('LUA-FEHLER:');
