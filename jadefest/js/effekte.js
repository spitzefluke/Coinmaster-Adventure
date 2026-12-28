// Partikel-Stöße mit den Eigenschaften des Roblox-ParticleEmitters. Das Spiel ruft sie mit Namen auf: P.puff(ort, 'gold', 30)
// Die Farbe lässt sich beim Aufruf überschreiben (z. B. Farbe des Questgebers).
export const EFFEKTE = {
  gold: { Texture: 'schein', Lifetime: [.6, 1.3], Speed: [5, 13], SpreadAngle: [180, 180], Size: [[0, .55], [1, 0]], Color: [[0, '#fff6d0'], [1, '#ffb03a']], Drag: 3, Acceleration: [0, -5, 0] },
  jade: { Texture: 'schein', Lifetime: [.7, 1.5], Speed: [4, 12], SpreadAngle: [180, 180], Size: [[0, .6], [1, 0]], Color: [[0, '#eafff6'], [1, '#38f0a8']], Drag: 3, Acceleration: [0, 3, 0] },
  stern: { Texture: 'funke', Lifetime: [.4, .8], Speed: [.5, 3], SpreadAngle: [180, 180], Size: [[0, 0], [.35, 1.5], [1, 0]], Color: '#ffffff', RotSpeed: [-90, 90], flaeche: [1.6, 1.6, 1.6] },
  glanz: { Texture: 'funke', Lifetime: [.55, .55], Speed: 0, SpreadAngle: [0, 0], Size: [[0, 0], [.4, 4.2], [1, 0]], Color: '#e8f6ff', RotSpeed: 80, flaeche: [.1, .1, .1], ZOffset: 1 },
  ring: { Texture: 'ring', Lifetime: [.7, .7], Speed: 0, SpreadAngle: [0, 0], Size: [[0, .6], [1, 13]], Color: '#fff0c0', Transparency: [[0, .15], [1, 1]], Rotation: [0, 360], flaeche: [.1, .1, .1] },
  welle: { Texture: 'ring', Lifetime: [1.4, 1.4], Speed: 0, SpreadAngle: [0, 0], Size: [[0, 2], [1, 46]], Color: '#a4ffd8', Transparency: [[0, .1], [.6, .5], [1, 1]], Rotation: [0, 360], flaeche: [.1, .1, .1] },
  staub: { Texture: 'rauch', LightEmission: 0, Lifetime: [.35, .7], Speed: [1, 3], SpreadAngle: [80, 80], Size: [[0, .5], [1, 1.7]], Color: '#d8c2a0', Transparency: [[0, .55], [1, 1]], RotSpeed: [-60, 60], flaeche: [1.4, .1, 1.4] },
  rauch: { Texture: 'rauch', LightEmission: .1, Lifetime: [.8, 1.6], Speed: [2, 6], SpreadAngle: [180, 180], Size: [[0, 1.4], [1, 4.4]], Color: '#efe6ff', Transparency: [[0, .4], [1, 1]], Drag: 3, RotSpeed: [-70, 70], flaeche: [1, 1, 1] },
  weihrauch: { Texture: 'rauch', LightEmission: .7, Lifetime: [2.2, 3.4], Speed: [.5, 1.6], SpreadAngle: [35, 35], Size: [[0, .7], [.4, 2.2], [1, 3.6]], Color: [[0, '#fff0c8'], [1, '#e0a868']], Transparency: [[0, .35], [1, 1]], RotSpeed: [-50, 50], wirbel: 2, flaeche: [.6, .4, .6] },
  wasser: { Texture: 'schein', Lifetime: [.4, .8], Speed: [5, 11], SpreadAngle: [45, 45], Size: [[0, .45], [1, .1]], Color: [[0, '#f2ffff'], [1, '#6fd8e8']], Acceleration: [0, -28, 0], flaeche: [1, .1, 1] },
  blasen: { Texture: 'ring', Lifetime: [.6, 1.2], Speed: [1, 2.4], SpreadAngle: [16, 16], Size: [[0, .16], [1, .5]], Color: '#dffcff', Transparency: [[0, .2], [1, 1]], flaeche: [1, .1, 1] },
  bluete: { Texture: 'bluete', LightEmission: 0, Lifetime: [1.4, 2.8], Speed: [6, 15], SpreadAngle: [180, 180], Size: [[0, .6], [.8, .5], [1, 0]], Color: [[0, '#ffe6f0'], [1, '#ff9cc4']], Drag: 2.4, Acceleration: [0, -5, 0], RotSpeed: [-220, 220], wirbel: 5 },
  fuchs: { Texture: 'feuer', Lifetime: [.5, 1.1], Speed: [3, 8], SpreadAngle: [180, 180], Size: [[0, 1.5], [1, 0]], Color: [[0, '#f0deff'], [.4, '#a868ff'], [1, '#3a1478']], Transparency: [[0, .2], [1, 1]], Drag: 2, Acceleration: [0, 6, 0], RotSpeed: [-120, 120] },
  feuer: { Texture: 'feuer', Lifetime: [.4, .9], Speed: [3, 8], SpreadAngle: [40, 40], Size: [[0, 1.6], [1, 0]], Color: [[0, '#fff0b0'], [.4, '#ff8a2a'], [1, '#c41e10']], Transparency: [[0, .2], [1, 1]], Acceleration: [0, 6, 0], RotSpeed: [-120, 120], flaeche: [1, .4, 1] },
  strich: { Texture: 'strich', Lifetime: [.35, .7], Speed: [14, 30], SpreadAngle: [180, 180], Size: [[0, 1.6], [1, 0]], Color: '#ffffff', Drag: 5, Rotation: [0, 360], flaeche: [.4, .4, .4] },
  aufstieg: { Texture: 'schein', Lifetime: [1.2, 2.4], Speed: [5, 14], SpreadAngle: [8, 8], Size: [[0, .7], [1, 0]], Color: [[0, '#ffffff'], [1, '#38f0a8']], Transparency: [[0, 0], [1, 1]], Acceleration: [0, 4, 0], flaeche: [12, .2, 12], rund: true },
  schnitt: { Texture: 'flocke', LightEmission: 0, Lifetime: [.6, 1.2], Speed: [6, 14], SpreadAngle: [50, 50], Size: [[0, .3], [1, .2]], Color: '#e6cf8a', Acceleration: [0, -40, 0], RotSpeed: [-300, 300], flaeche: [1.2, .2, 1.2] },
};
