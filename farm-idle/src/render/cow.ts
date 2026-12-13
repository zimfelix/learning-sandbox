import * as THREE from 'three';
import { blob, capsule, cone, cylinder, mat, spotTexture } from './parts';

/** Eigenständige Kuh aus Grundkörpern. Modell blickt in +x; die Bühne dreht es zur Kamera. */
export interface CowPose { headTilt: number; eyesClosed: boolean; tailSwing: number }

const C = {
  fur: '#FFF8EA', spot: '#4A2E1C', pink: '#F2A3AE', pinkDark: '#D9707F',
  hoof: '#3A2618', horn: '#EFE2C4', eye: '#FFFFFF', pupil: '#24160D', tuft: '#4A2E1C',
};

function body(): THREE.Object3D {
  const coat = mat(C.fur, 0.8, spotTexture(C.fur, C.spot, [[90, 120, 70, 50], [300, 90, 60, 70], [420, 170, 55, 40], [200, 200, 40, 30]]));
  const group = new THREE.Group();
  const torso = capsule(coat, 0.44, 0.66, [0, 0.66, 0], [0, 0, Math.PI / 2]);
  torso.scale.set(1.05, 1, 0.95);
  group.add(torso);
  group.add(blob(mat(C.pink, 0.55), [0.15, 0.1, 0.15], [-0.22, 0.3, 0]));
  for (const z of [-0.06, 0.06]) group.add(cylinder(mat(C.pinkDark, 0.55), 0.025, 0.02, 0.08, [-0.22, 0.2, z]));
  return group;
}

function leg(x: number, z: number): THREE.Object3D {
  const group = new THREE.Group();
  group.add(capsule(mat(C.fur, 0.8), 0.12, 0.14, [x, 0.24, z]));
  group.add(cylinder(mat(C.hoof, 0.5), 0.12, 0.13, 0.1, [x, 0.05, z]));
  return group;
}

function tail(swing: number): THREE.Object3D {
  const group = new THREE.Group();
  group.position.set(-0.8, 0.86, 0);
  group.rotation.set(swing, 0, -0.25);
  group.add(cylinder(mat(C.fur, 0.8), 0.025, 0.02, 0.4, [0, -0.2, 0]));
  group.add(blob(mat(C.tuft, 0.9), [0.06, 0.1, 0.06], [0, -0.42, 0]));
  return group;
}

function eye(z: number, closed: boolean): THREE.Object3D {
  const group = new THREE.Group();
  if (closed) {
    group.add(blob(mat(C.fur, 0.8), [0.06, 0.09, 0.088], [0.4, 0.3, z]));
    group.add(blob(mat(C.pupil, 0.6), [0.02, 0.012, 0.06], [0.455, 0.29, z * 1.05]));
    return group;
  }
  group.add(blob(mat(C.eye, 0.25), [0.075, 0.095, 0.085], [0.39, 0.3, z]));
  group.add(blob(mat(C.pupil, 0.2), [0.045, 0.065, 0.055], [0.445, 0.29, z * 1.1]));
  const glint = blob(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), [0.018, 0.022, 0.02], [0.48, 0.33, z * 1.05]);
  group.add(glint);
  return group;
}

function face(group: THREE.Group): void {
  group.add(blob(mat(C.pink, 0.5), [0.21, 0.16, 0.23], [0.43, 0.06, 0]));
  for (const z of [-0.08, 0.08]) group.add(blob(mat(C.spot, 0.6), [0.025, 0.035, 0.03], [0.62, 0.09, z]));
  for (const side of [-1, 1]) {
    group.add(blob(mat(C.fur, 0.8), [0.15, 0.05, 0.08], [0.12, 0.3, side * 0.3], [side * 0.4, side * 0.35, 0]));
    group.add(blob(mat(C.pink, 0.6), [0.1, 0.02, 0.05], [0.14, 0.31, side * 0.31], [side * 0.4, side * 0.35, 0]));
    group.add(cone(mat(C.horn, 0.4), 0.04, 0.15, [0.16, 0.48, side * 0.15], [side * 0.5, 0, 0]));
  }
}

function head(pose: CowPose): THREE.Object3D {
  const group = new THREE.Group();
  group.position.set(0.55, 0.84, 0);
  group.rotation.z = -pose.headTilt;
  const coat = mat(C.fur, 0.8, spotTexture(C.fur, C.spot, [[380, 80, 60, 45]]));
  group.add(blob(mat(C.fur, 0.8), [0.24, 0.22, 0.2], [0, 0, 0]));
  group.add(blob(coat, [0.3, 0.29, 0.28], [0.24, 0.2, 0], [0, Math.PI * 0.6, 0]));
  face(group);
  for (const z of [-0.14, 0.14]) group.add(eye(z, pose.eyesClosed));
  return group;
}

export function buildCow(pose: CowPose): THREE.Group {
  const cow = new THREE.Group();
  cow.add(body(), head(pose), tail(pose.tailSwing));
  for (const [x, z] of [[0.34, 0.2], [0.34, -0.2], [-0.36, 0.2], [-0.36, -0.2]]) cow.add(leg(x, z));
  return cow;
}

export const COW_FRAMES: CowPose[] = [
  { headTilt: 0, eyesClosed: false, tailSwing: 0 },
  { headTilt: 0.32, eyesClosed: true, tailSwing: 0.35 },
];
