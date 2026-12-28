// Verbindet den Installer der Webseite mit der Sicherung: vorher sichern, danach eigene Einträge zurückholen.
import fs from 'node:fs';
const read = (name) => fs.readFileSync(new URL(name, import.meta.url), 'utf8');

export function studioInstaller(installer) {
  const put = (source, mark, text) => {
    if (source.split(mark).length !== 2) throw new Error(`Stelle im Installer nicht eindeutig gefunden: ${mark}`);
    return source.replace(mark, () => text + mark);
  };
  let s = put(installer, 'local old = ReplicatedStorage:FindFirstChild("CoinmasterAdventure")\n', read('1-sichern.lua'));
  s = put(s, '-- Modelle bauen\nlocal CoinData', read('2-module-zurueck.lua'));
  return s + read('3-skripte-zurueck.lua');
}
