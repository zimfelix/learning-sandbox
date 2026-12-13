import * as THREE from 'three';
import { ellipsoid, mirrorZ, rotateZ, roundCone, smoothSubtract, smoothUnion, type V3 } from './sdf';
import { meshFromSdf, type SdfModel } from './sdfMesh';

/**
 * Kuh als ein einziges, weich verschmolzenes Volumen (blickt in +x, Boden y = 0).
 * Proportionen: großer Kopf, kurze Beine, runder Rumpf (STYLE.md §5).
 */
export interface CowPose { headTilt: number; eyesClosed: boolean; tailSwing: number }

const NECK_PIVOT: V3 = [0.5, 0.82, 0];
const COLORS = {
  fur: '#FFF6E6', spot: '#5A3824', pink: '#F4A9B2', nose: '#E07F8F', horn: '#F2E2BC', hoof: '#4E3324',
};

function torso(p: V3): number {
  const belly = ellipsoid(p, [0, 0.68, 0], [0.66, 0.36, 0.38]);
  const chest = ellipsoid(p, [0.34, 0.72, 0], [0.34, 0.36, 0.36]);
  const hip = ellipsoid(p, [-0.42, 0.74, 0], [0.3, 0.32, 0.34]);
  return smoothUnion(smoothUnion(belly, chest, 0.15), hip, 0.15);
}

function legs(p: V3): number {
  const m = mirrorZ(p);
  const front = roundCone(m, [0.36, 0.56, 0.19], [0.38, 0.07, 0.205], 0.14, 0.105);
  const back = roundCone(m, [-0.42, 0.58, 0.19], [-0.44, 0.07, 0.205], 0.15, 0.105);
  return Math.min(front, back);
}

function udder(p: V3): number {
  const bag = ellipsoid(p, [-0.17, 0.37, 0], [0.17, 0.12, 0.15]);
  const m = mirrorZ(p);
  const teats = Math.min(
    roundCone(m, [-0.23, 0.32, 0.06], [-0.24, 0.22, 0.065], 0.032, 0.026),
    roundCone(m, [-0.11, 0.32, 0.06], [-0.11, 0.22, 0.065], 0.032, 0.026),
  );
  return smoothUnion(bag, teats, 0.03);
}

/** Kopf im eigenen Koordinatensystem; q ist bereits um den Halsdrehpunkt zurückgedreht. */
function head(q: V3): number {
  const neck = roundCone(q, [0.42, 0.8, 0], [0.74, 0.98, 0], 0.25, 0.22);
  const skull = ellipsoid(q, [0.86, 1.04, 0], [0.32, 0.3, 0.3]);
  const muzzle = ellipsoid(q, [1.12, 0.9, 0], [0.21, 0.19, 0.25]);
  const m = mirrorZ(q);
  const ear = ellipsoid(m, [0.76, 1.16, 0.36], [0.08, 0.06, 0.17]);
  const horn = roundCone(m, [0.8, 1.25, 0.14], [0.83, 1.4, 0.23], 0.055, 0.026);
  const face = smoothUnion(smoothUnion(neck, skull, 0.12), muzzle, 0.09);
  const nostril = ellipsoid(m, [1.335, 0.93, 0.085], [0.03, 0.042, 0.034]);
  return smoothSubtract(smoothUnion(smoothUnion(face, ear, 0.05), horn, 0.03), nostril, 0.02);
}

function tailParts(p: V3, swing: number): { rope: number; tuft: number } {
  const end: V3 = [-0.74, 0.5, 0.04 + swing * 0.22];
  return {
    rope: roundCone(p, [-0.6, 0.93, 0], end, 0.038, 0.028),
    tuft: ellipsoid(p, [end[0], end[1] - 0.05, end[2]], [0.065, 0.1, 0.065]),
  };
}

function cowDistance(pose: CowPose): (p: V3) => number {
  return (p) => {
    const q = rotateZ(p, NECK_PIVOT, pose.headTilt);
    const tail = tailParts(p, pose.tailSwing);
    const body = smoothUnion(smoothUnion(torso(p), legs(p), 0.08), udder(p), 0.06);
    const withHead = smoothUnion(body, head(q), 0.1);
    return smoothUnion(withHead, Math.min(tail.rope, tail.tuft), 0.03);
  };
}

/** Flecken als verwackelte Kugeln im Raum: liegen sie auf der Oberfläche, färben sie das Fell. */
const SPOTS: Array<[V3, number]> = [
  [[0.05, 0.95, 0.36], 0.2], [[-0.38, 0.72, 0.33], 0.16], [[0.3, 0.6, -0.36], 0.17],
  [[-0.15, 0.98, -0.3], 0.2], [[-0.5, 0.9, -0.2], 0.13], [[0.8, 1.3, 0], 0.14],
];

const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** 0 = Fell, 1 = Fleck; weicher Rand statt Treppenkante zwischen den Voxeln. */
function spotWeight(p: V3): number {
  return SPOTS.reduce((w, [c, r]) => {
    const wobble = 1 + 0.18 * Math.sin(p[0] * 23 + p[1] * 17) * Math.cos(p[2] * 19);
    const d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r * wobble;
    return Math.max(w, smoothstep(0.025, -0.025, d));
  }, 0);
}

/** Feste Farbzonen (Horn, Nase, Euter, Hufe); null = Fellbereich. */
function zoneColor(p: V3, q: V3, m: V3): string | null {
  if (roundCone(m, [0.8, 1.25, 0.14], [0.83, 1.4, 0.23], 0.055, 0.026) < 0.012) return COLORS.horn;
  if (udder(p) < 0.015 && p[1] < 0.45) return COLORS.pink;
  if (p[1] < 0.11 && legs(p) < 0.02) return COLORS.hoof;
  return null;
}

function cowColor(pose: CowPose): (p: V3) => THREE.Color {
  const [fur, spot, pink, nose] = [COLORS.fur, COLORS.spot, COLORS.pink, COLORS.nose].map((c) => new THREE.Color(c));
  return (p) => {
    const q = rotateZ(p, NECK_PIVOT, pose.headTilt);
    const m = mirrorZ(q);
    const zone = zoneColor(p, q, m);
    if (zone) return new THREE.Color(zone);
    const ear = ellipsoid(m, [0.76, 1.16, 0.36], [0.08, 0.06, 0.17]) < 0.02 ? 1 : 0;
    const dark = Math.max(spotWeight(p), ear, tailParts(p, pose.tailSwing).tuft < 0.02 ? 1 : 0);
    const muzzle = ellipsoid(q, [1.12, 0.9, 0], [0.21, 0.19, 0.25]) < 0.02 ? smoothstep(0.95, 1.02, q[0]) : 0;
    const nostril = smoothstep(0.04, 0.0, ellipsoid(m, [1.335, 0.93, 0.085], [0.03, 0.042, 0.034]));
    return fur.clone().lerp(spot, dark).lerp(pink, muzzle).lerp(nose, nostril);
  };
}

/** Große Cartoon-Augen als eigene glatte Kugeln; lokales +x zeigt aus dem Gesicht heraus. */
function eye(side: number, closed: boolean): THREE.Group {
  const group = new THREE.Group();
  group.position.set(1.1 - NECK_PIVOT[0], 1.155 - NECK_PIVOT[1], 0.14 * side);
  group.rotation.y = -0.75 * side;
  const ball = (r: number, color: string, basic = false): THREE.Mesh => new THREE.Mesh(
    new THREE.SphereGeometry(r, 32, 24),
    basic ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshStandardMaterial({ color, roughness: 0.25 }),
  );
  if (closed) {
    const lash = ball(0.07, COLORS.spot);
    lash.scale.set(0.3, 0.16, 1);
    lash.position.set(0.012, -0.01, 0);
    group.add(lash);
    return group;
  }
  const pupil = ball(0.052, '#2A1A10');
  pupil.position.set(0.036, 0.004, 0);
  const glint = ball(0.014, '#FFFFFF', true);
  glint.position.set(0.078, 0.03, 0.012);
  group.add(ball(0.075, '#FFFFFF'), pupil, glint);
  return group;
}

function eyes(pose: CowPose): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(...NECK_PIVOT);
  pivot.rotation.z = -pose.headTilt;
  pivot.add(eye(1, pose.eyesClosed), eye(-1, pose.eyesClosed));
  return pivot;
}

export const SDF_COW_FRAMES: CowPose[] = [
  { headTilt: 0, eyesClosed: false, tailSwing: 0 },
  { headTilt: 0.12, eyesClosed: true, tailSwing: 0.4 },
];

export function buildSdfCow(pose: CowPose): THREE.Object3D {
  const model: SdfModel = { distance: cowDistance(pose), color: cowColor(pose), center: [0.3, 0.68, 0], half: 1.1 };
  const root = new THREE.Group();
  root.add(meshFromSdf(model), eyes(pose));
  return root;
}
