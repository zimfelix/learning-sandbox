import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import type { V3 } from './sdf';

/**
 * Macht aus einer Abstandsfunktion ein Mesh (Marching Cubes) und backt Farbe
 * plus Umgebungsverdeckung (ambient occlusion) in die Vertex-Farben – wie die
 * AO-Pässe der vorgerenderten Spielgrafik um 2010.
 */
export interface SdfModel {
  distance: (p: V3) => number;
  color: (p: V3) => THREE.Color;
  center: V3;
  half: number;
}

const add = (p: V3, n: V3, s: number): V3 => [p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s];

function normalAt(model: SdfModel, p: V3): V3 {
  const e = 0.004;
  const dx = model.distance([p[0] + e, p[1], p[2]]) - model.distance([p[0] - e, p[1], p[2]]);
  const dy = model.distance([p[0], p[1] + e, p[2]]) - model.distance([p[0], p[1] - e, p[2]]);
  const dz = model.distance([p[0], p[1], p[2] + e]) - model.distance([p[0], p[1], p[2] - e]);
  const l = Math.hypot(dx, dy, dz) || 1;
  return [dx / l, dy / l, dz / l];
}

/** Klassische SDF-AO: Wie stark „stößt“ man entlang der Normale an andere Formen? */
function occlusion(model: SdfModel, surface: V3, n: V3): number {
  let occ = 0;
  let weight = 1;
  for (let i = 1; i <= 5; i++) {
    const h = 0.035 * i;
    occ += (h - model.distance(add(surface, n, h))) * weight;
    weight *= 0.6;
  }
  const groundAo = 0.55 + 0.45 * Math.min(1, surface[1] / 0.35);
  return Math.max(0.4, 1 - 2.2 * occ) * groundAo;
}

function shade(model: SdfModel, p: V3): THREE.Color {
  const n = normalAt(model, p);
  const surface = add(p, n, -model.distance(p));
  return model.color(surface).multiplyScalar(occlusion(model, surface, n));
}

function fillField(mc: MarchingCubes, model: SdfModel): void {
  const size = mc.size;
  const cell = model.half / (size / 2);
  for (let z = 0; z < size; z++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = x + y * size + z * size * size;
        const p: V3 = [0, 1, 2].map((a) => model.center[a] + ([x, y, z][a] - size / 2) * cell) as V3;
        const d = model.distance(p);
        mc.field[i] = -d;
        if (Math.abs(d) < cell * 2.5) shade(model, p).toArray(mc.palette, i * 3);
      }
    }
  }
}

export function meshFromSdf(model: SdfModel, resolution = 120): MarchingCubes {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
  const mc = new MarchingCubes(resolution, material, false, true, 400000);
  mc.isolation = 0;
  fillField(mc, model);
  mc.update();
  mc.position.set(...model.center);
  mc.scale.setScalar(model.half);
  mc.castShadow = true;
  mc.receiveShadow = true;
  return mc;
}
