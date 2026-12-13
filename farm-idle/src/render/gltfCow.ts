import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import cowUrl from './models/cow-quaternius.glb?url';

/**
 * Kuh aus einem fertigen CC0-Modell (Quaternius, poly.pizza, Public Domain).
 * Wir übernehmen nur das Mesh; Farben, Glättung, Licht und Kamera kommen von uns.
 */
const COLORS: Record<string, string> = { White: '#FFF6E6', Black: '#5A3824', Pink: '#F4A9B2' };
const IDLE = 'Armature|Idle';
const TARGET_LENGTH = 1.9;

function restyle(mesh: THREE.Mesh): void {
  const name = (mesh.material as THREE.Material).name;
  mesh.material = new THREE.MeshStandardMaterial({ color: COLORS[name] ?? '#FF00FF', roughness: 0.78, metalness: 0 });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
}

const key = (a: THREE.BufferAttribute, i: number): string =>
  `${a.getX(i).toFixed(4)},${a.getY(i).toFixed(4)},${a.getZ(i).toFixed(4)}`;

/** Weiche Normalen über alle Teil-Meshes: gleiche Position ⇒ gemittelte Normale (keine Material-Nähte). */
function smoothNormals(meshes: THREE.Mesh[]): void {
  const sums = new Map<string, THREE.Vector3>();
  for (const mesh of meshes) {
    const normals = mesh.geometry.getAttribute('normal') as THREE.BufferAttribute;
    const positions = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      const sum = sums.get(key(positions, i)) ?? new THREE.Vector3();
      sums.set(key(positions, i), sum.add(new THREE.Vector3().fromBufferAttribute(normals, i)));
    }
  }
  for (const mesh of meshes) {
    const normals = mesh.geometry.getAttribute('normal') as THREE.BufferAttribute;
    const positions = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      const n = sums.get(key(positions, i))!.clone().normalize();
      normals.setXYZ(i, n.x, n.y, n.z);
    }
    normals.needsUpdate = true;
  }
}

/** Comic-Proportionen über das Skelett: großer Kopf, kräftiger Rumpf (STYLE.md §5). */
const BONE_SCALE: Record<string, number> = { Head: 1.6, Torso: 1.2, Shoulders: 1.08 };

function cartoonProportions(root: THREE.Object3D): void {
  for (const [name, factor] of Object.entries(BONE_SCALE)) {
    root.getObjectByName(name)?.scale.multiplyScalar(factor);
  }
}

/** Auf Zielgröße skalieren, auf den Boden stellen, um den Ursprung zentrieren. */
function normalize(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root, true);
  const size = box.getSize(new THREE.Vector3());
  const scale = TARGET_LENGTH / Math.max(size.x, size.z);
  const center = box.getCenter(new THREE.Vector3());
  root.scale.multiplyScalar(scale);
  root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
}

async function loadPosed(time: number, yaw: number): Promise<THREE.Object3D> {
  const gltf = await new GLTFLoader().loadAsync(cowUrl);
  const meshes: THREE.Mesh[] = [];
  gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
  meshes.forEach(restyle);
  smoothNormals(meshes);
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const clip = THREE.AnimationClip.findByName(gltf.animations, IDLE);
  if (clip) { mixer.clipAction(clip).play(); mixer.setTime(time); }
  cartoonProportions(gltf.scene);
  gltf.scene.rotation.y = yaw;
  const holder = new THREE.Group();
  holder.add(gltf.scene);
  normalize(gltf.scene);
  return holder;
}

/** Zwei Idle-Posen aus der mitgelieferten Animation. yaw dreht das Modell so, dass es in +x blickt. */
export function buildGltfCowFrames(yaw: number): Promise<THREE.Object3D[]> {
  return Promise.all([0, 0.6].map((t) => loadPosed(t, yaw)));
}
