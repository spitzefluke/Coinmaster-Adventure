// Datei an den Nutzer geben: im Artefakt über Claude, auf einer normalen Webseite als Download
const claude = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
export async function speichere(name, blob) {
  if (claude) {
    const d = await claude; if (!d) return 'Der Download geht in dieser Ansicht nicht. Öffne die Seite auf claude.ai im Browser und melde dich an.';
    try { await d.save({ filename: name, data: blob }); return `${name} ist gespeichert.`; } catch (x) { return x && x.code === 'declined' ? 'Download abgebrochen.' : x && x.code === 'rate_limited' ? 'Es ist noch ein Download offen. Warte kurz und versuch es noch einmal.' : 'Der Download geht hier nicht. Öffne die Seite am Computer im Browser.'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return `${name} liegt bei deinen Downloads.`;
}
