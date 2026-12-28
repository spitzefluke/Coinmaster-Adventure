// Zeichnet die Haustiere mit 3D-Modell auf ihre Karten. Alle Bilder kommen aus einem gemeinsamen WebGL-Renderer
// und stehen still; ohne WebGL oder ohne Datei bleiben die Karten beim Text.

import * as THREE from 'three';
import { loadPetModels, MESHES } from '../../js/rbx/models.js';

let studio = null;
function makeStudio(width, height) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#8c86a8', 2.4));
  const sun = new THREE.DirectionalLight('#fff4e0', 2.2);
  sun.position.set(1.5, 3, -2.5);
  scene.add(sun);
  const mesh = new THREE.Mesh();
  scene.add(mesh);
  return { renderer, scene, mesh, camera: new THREE.PerspectiveCamera(28, width / height, 0.1, 20) };
}

// canvases: <canvas data-pet="Pet-Id">
export async function drawPets(canvases) {
  if (!canvases.length) return;
  try {
    const pets = new Map((await loadPetModels()).map((p) => [p.id, p]));
    studio ||= makeStudio(canvases[0].width, canvases[0].height);
    const { renderer, scene, mesh, camera } = studio;
    for (const [i, canvas] of canvases.entries()) {
      const pet = pets.get(canvas.dataset.pet);
      if (!pet) continue;
      if (i % 8 === 7) await new Promise((ok) => setTimeout(ok)); // Seite bleibt bedienbar
      const { geometry, material } = MESHES.get(pet.meshId);
      mesh.geometry = geometry;
      mesh.material = material;
      mesh.scale.fromArray(pet.size);
      // schräg von vorn (Gesicht nach −Z), so nah, dass das ganze Tier ins Bild passt
      const [x, y, z] = pet.size;
      const dir = new THREE.Vector3(0.75, 0.35, -1).normalize();
      const breite = (x * Math.abs(dir.z) + z * Math.abs(dir.x)) / Math.hypot(dir.x, dir.z);
      const halb = Math.max(y * 1.3, breite / camera.aspect) / 2;
      camera.position.copy(dir).multiplyScalar(halb / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + Math.max(x, z) * 0.45);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(renderer.domElement, 0, 0);
    }
  } catch (e) {
    console.warn('Haustier-Bilder nicht gezeichnet', e);
    for (const c of canvases) c.remove();
  }
}
