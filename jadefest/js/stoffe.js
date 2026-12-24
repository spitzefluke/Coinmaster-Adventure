// Materialien und Partikelbilder: gemeinsame Liste für die Vorschau und den Roblox-Export.

// Kennzahl im Shader · Roblox-Material (für den Export) · Reflectance
export const MATERIAL = {
  glatt: { id: 0, rbx: 'SmoothPlastic' },
  holz: { id: 1, rbx: 'Wood' },
  bretter: { id: 2, rbx: 'WoodPlanks' },
  fels: { id: 3, rbx: 'Slate' },
  gras: { id: 4, rbx: 'Grass' },
  laub: { id: 5, rbx: 'LeafyGrass' },
  pflaster: { id: 6, rbx: 'Cobblestone' },
  marmor: { id: 7, rbx: 'Marble' },
  metall: { id: 8, rbx: 'Metal' },
  neon: { id: 9, rbx: 'Neon' },
  glas: { id: 10, rbx: 'Glass' },
  stoff: { id: 11, rbx: 'Fabric' },
  sand: { id: 12, rbx: 'Sand' },
  ziegel: { id: 13, rbx: 'Slate' },
  papier: { id: 14, rbx: 'Neon' },
  platten: { id: 15, rbx: 'Pavement' },
  jade: { id: 16, rbx: 'Glass', refl: 0.12 },
  gold: { id: 17, rbx: 'Foil', refl: 0.2 },
  lack: { id: 18, rbx: 'SmoothPlastic', refl: 0.08 },
  erde: { id: 19, rbx: 'Ground' },
  putz: { id: 20, rbx: 'Plaster' },
  wolke: { id: 21, rbx: 'SmoothPlastic' },
  mauer: { id: 22, rbx: 'Brick' },
  geist: { id: 23, rbx: 'ForceField' },
  wasser: { id: 24, rbx: 'Glass' },
  schnee: { id: 25, rbx: 'Snow' },
};

// Texturname → Feld im Bildatlas · eingebaute Roblox-Textur (ohne Hochladen)
export const TEXTUREN = {
  schein: [0, 'rbxasset://textures/particles/forcefield_glow_main.dds'],
  funke: [1, 'rbxasset://textures/particles/sparkles_main.dds'],
  rauch: [2, 'rbxasset://textures/particles/smoke_main.dds'],
  feuer: [3, 'rbxasset://textures/particles/fire_main.dds'],
  bluete: [4, 'rbxasset://textures/particles/sparkles_main.dds'],
  ring: [5, 'rbxasset://textures/particles/explosion01_shockwave_main.dds'],
  strich: [6, 'rbxasset://textures/particles/fire_sparks_main.dds'],
  flocke: [7, 'rbxasset://textures/particles/explosion01_core_main.dds'],
};
