// Schreibt Roblox-Modelle im XML-Format (.rbxmx). Kennt nur das, was das Jadefest braucht, und kommt ohne Browser aus.
// Jede Funktion in `eig` liefert eine Eigenschaft als Text; `ding` setzt daraus eine Instanz zusammen.

export const MATERIAL = {
  Plastic: 256, SmoothPlastic: 272, Neon: 288, Wood: 512, WoodPlanks: 528, Marble: 784, Slate: 800, Pavement: 836, Brick: 848, Cobblestone: 880,
  Foil: 1072, Metal: 1088, Grass: 1280, LeafyGrass: 1284, Sand: 1296, Fabric: 1312, Snow: 1328, Ground: 1360, Glass: 1568, ForceField: 1584, Plaster: 2310,
};
export const SEITE = { Right: 0, Top: 1, Back: 2, Left: 3, Bottom: 4, Front: 5 };

const ZEICHEN = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const text = (s) => String(s).replace(/[&<>"]/g, (z) => ZEICHEN[z]);
// Zahl ohne überflüssige Nullen
const z = (n, stellen) => { if (!Number.isFinite(n)) throw new Error(`Keine Zahl: ${n}`); const s = String(Number(n.toFixed(stellen))); return s === '-0' ? '0' : s; };
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const farbanteil = (hex) => rgb(hex).map((v) => z(v / 255, 4));

// Attribute (Zahl, Text, Ja/Nein) in Roblox' eigenem Binärformat, als Base64
export function attribute(werte) {
  const l = Object.entries(werte), aus = [], enc = new TextEncoder();
  const u32 = (n) => aus.push(n & 255, n >> 8 & 255, n >> 16 & 255, n >>> 24);
  u32(l.length);
  for (const [name, v] of l) {
    const n = enc.encode(name); u32(n.length); aus.push(...n);
    if (typeof v === 'string') { const s = enc.encode(v); aus.push(0x02); u32(s.length); aus.push(...s); }
    else if (typeof v === 'boolean') aus.push(0x03, v ? 1 : 0);
    else { aus.push(0x06); aus.push(...new Uint8Array(new Float64Array([v]).buffer)); }
  }
  let s = ''; for (const b of aus) s += String.fromCharCode(b);
  return btoa(s);
}

export const eig = {
  text: (name, v) => `<string name="${name}">${text(v)}</string>`,
  quelle: (v) => `<ProtectedString name="Source">${text(v)}</ProtectedString>`,
  an: (name, v) => `<bool name="${name}">${v ? 'true' : 'false'}</bool>`,
  zahl: (name, v) => `<float name="${name}">${z(v, 4)}</float>`,
  ganz: (name, v) => `<int name="${name}">${Math.round(v)}</int>`,
  wahl: (name, v) => `<token name="${name}">${v}</token>`,
  vektor3: (name, v) => `<Vector3 name="${name}"><X>${z(v[0], 4)}</X><Y>${z(v[1], 4)}</Y><Z>${z(v[2], 4)}</Z></Vector3>`,
  vektor2: (name, v) => `<Vector2 name="${name}"><X>${z(v[0], 3)}</X><Y>${z(v[1], 3)}</Y></Vector2>`,
  farbe: (name, hex) => { const [r, g, b] = farbanteil(hex); return `<Color3 name="${name}"><R>${r}</R><G>${g}</G><B>${b}</B></Color3>`; },
  farbe8: (name, hex) => `<Color3uint8 name="${name}">${(0xff000000 + parseInt(hex.slice(1), 16)) >>> 0}</Color3uint8>`,
  lage: (name, c) => `<CoordinateFrame name="${name}"><X>${z(c[0], 4)}</X><Y>${z(c[1], 4)}</Y><Z>${z(c[2], 4)}</Z>${['R00', 'R01', 'R02', 'R10', 'R11', 'R12', 'R20', 'R21', 'R22'].map((k, i) => `<${k}>${z(c[3 + i], 6)}</${k}>`).join('')}</CoordinateFrame>`,
  bereich: (name, v) => { const [a, b] = Array.isArray(v) ? v : [v, v]; return `<NumberRange name="${name}">${z(a, 3)} ${z(b, 3)} </NumberRange>`; },
  // Zahl oder [[zeit, wert], …]
  folge: (name, v) => `<NumberSequence name="${name}">${(typeof v === 'number' ? [[0, v], [1, v]] : v).map(([t, w]) => `${z(t, 3)} ${z(w, 3)} 0 `).join('')}</NumberSequence>`,
  // Farbe oder [[zeit, farbe], …]
  farbfolge: (name, v) => `<ColorSequence name="${name}">${(typeof v === 'string' ? [[0, v], [1, v]] : v).map(([t, h]) => `${z(t, 3)} ${farbanteil(h).join(' ')} 0 `).join('')}</ColorSequence>`,
  udim2: (name, [xs, xo, ys, yo]) => `<UDim2 name="${name}"><XS>${z(xs, 4)}</XS><XO>${Math.round(xo)}</XO><YS>${z(ys, 4)}</YS><YO>${Math.round(yo)}</YO></UDim2>`,
  inhalt: (name, url) => `<Content name="${name}"><url>${text(url)}</url></Content>`,
  schrift: (name, familie, dicke = 400) => `<Font name="${name}"><Family><url>${text(familie)}</url></Family><Weight>${dicke}</Weight><Style>Normal</Style></Font>`,
  bezug: (name, ref) => `<Ref name="${name}">${ref}</Ref>`,
  attribute: (werte) => `<BinaryString name="AttributesSerialize">${attribute(werte)}</BinaryString>`,
};

// Sammelt den Text in Stücken und wandelt sie gleich in Bytes um, damit der Speicher auch auf dem Handy reicht
export class Schreiber {
  constructor() { this.stuecke = []; this.puffer = []; this.laenge = 0; this.nr = 0; this.enc = new TextEncoder(); this.groesse = 0; }
  schreibe(s) { this.puffer.push(s); this.laenge += s.length; if (this.laenge > 400000) this.leere(); }
  leere() { if (!this.puffer.length) return; const b = this.enc.encode(this.puffer.join('')); this.stuecke.push(b); this.groesse += b.length; this.puffer = []; this.laenge = 0; }
  kennung() { return `J${(this.nr++).toString(36)}`; }
  auf(klasse, eigenschaften, ref = this.kennung()) { this.schreibe(`<Item class="${klasse}" referent="${ref}"><Properties>${eigenschaften.join('')}</Properties>`); return ref; }
  zu() { this.schreibe('</Item>\n'); }
  // Instanz mit Inhalt; innen() schreibt die Kinder
  ding(klasse, eigenschaften, innen = null, ref = undefined) { this.auf(klasse, eigenschaften, ref); if (innen) innen(); this.zu(); }
  datei(innen) {
    this.schreibe('<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">\n');
    innen(); this.schreibe('</roblox>\n'); this.leere(); return this.stuecke;
  }
}
