// Holt die Server-Skripte und Server-Module aus dem Installer nach out/ (für die Tests)
import fs from 'node:fs';
const out = new URL('./out/', import.meta.url).pathname;
const s = fs.readFileSync(out + 'installer.lua', 'utf8');
for (const n of ['CoinmasterShop', 'CoinmasterPlayer', 'CoinmasterSpawn', 'CoinmasterGarden', 'CoinmasterAdmin', 'CoinmasterAuras']) {
  const r = new RegExp(`addScript\\("Script", [^\\n]*"${n}", \\[(=*)\\[\\n?([\\s\\S]*?)\\]\\1\\]\\)`).exec(s);
  if (!r) throw new Error('Skript fehlt im Installer: ' + n);
  fs.writeFileSync(out + 'script_' + n + '.lua', r[2]);
}
for (const [v, f] of [['playerData', 'PlayerData_server'], ['receipts', 'Receipts_server']]) {
  const r = new RegExp(`${v}\\.Source = \\[(=*)\\[\\n?([\\s\\S]*?)\\]\\1\\]`).exec(s);
  if (!r) throw new Error('Server-Modul fehlt: ' + v);
  fs.writeFileSync(out + f + '.lua', r[2]);
}
