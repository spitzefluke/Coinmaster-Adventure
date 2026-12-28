// Führt eine Lua-Testdatei mit Zugriff auf out/ aus (fengari). Aufruf: node run.mjs test.lua
import fs from 'node:fs';
import fengari from 'fengari';
const { lua, lauxlib, lualib, to_luastring, to_jsstring } = fengari;
const dir = new URL('./', import.meta.url).pathname;
const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);
lua.lua_pushcfunction(L, (L) => {
  const name = to_jsstring(lauxlib.luaL_checkstring(L, 1));
  const p = dir + name;
  if (!fs.existsSync(p)) { lua.lua_pushnil(L); return 1; }
  lua.lua_pushstring(L, to_luastring(fs.readFileSync(p, 'utf8')));
  return 1;
});
lua.lua_setglobal(L, to_luastring('readfile'));
const src = fs.readFileSync(dir + process.argv[2], 'utf8');
if (lauxlib.luaL_loadbuffer(L, to_luastring(src), null, to_luastring(process.argv[2])) !== lua.LUA_OK || lua.lua_pcall(L, 0, 0, 0) !== lua.LUA_OK) {
  console.log('LUA-FEHLER:', lua.lua_tojsstring(L, -1));
  process.exit(1);
}
