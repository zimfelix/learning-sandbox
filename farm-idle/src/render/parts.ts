import * as THREE from 'three';

/** Bausteine für Modelle aus Grundkörpern. Alle Teile werfen und empfangen Schatten. */
type Vec3 = [number, number, number];

export function mat(color: string, roughness = 0.72, map?: THREE.Texture): THREE.MeshStandardMaterial {
  // Mit Textur bleibt die Grundfarbe weiß, sonst würde die Farbe doppelt (multipliziert) wirken.
  return new THREE.MeshStandardMaterial({ color: map ? '#FFFFFF' : color, roughness, metalness: 0, map: map ?? null });
}

function place(mesh: THREE.Mesh, pos: Vec3, rot: Vec3 = [0, 0, 0]): THREE.Mesh {
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Verformte Kugel – der wichtigste Baustein für weiche, runde Formen. */
export function blob(material: THREE.Material, scale: Vec3, pos: Vec3, rot?: Vec3): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), material);
  mesh.scale.set(...scale);
  return place(mesh, pos, rot);
}

export function capsule(material: THREE.Material, radius: number, length: number, pos: Vec3, rot?: Vec3): THREE.Mesh {
  return place(new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 12, 32), material), pos, rot);
}

export function cylinder(material: THREE.Material, rTop: number, rBottom: number, h: number, pos: Vec3, rot?: Vec3): THREE.Mesh {
  return place(new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, 32), material), pos, rot);
}

export function cone(material: THREE.Material, radius: number, h: number, pos: Vec3, rot?: Vec3): THREE.Mesh {
  return place(new THREE.Mesh(new THREE.ConeGeometry(radius, h, 32), material), pos, rot);
}

/** Fell-Textur mit unregelmäßigen Flecken (nur Render-Werkzeug, nicht Spiel-Laufzeit). */
export function spotTexture(base: string, spot: string, spots: Array<[number, number, number, number]>): THREE.CanvasTexture {
  const canvas = Object.assign(document.createElement('canvas'), { width: 512, height: 256 });
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 256);
  ctx.filter = 'blur(2px)';
  ctx.fillStyle = spot;
  for (const [x, y, rx, ry] of spots) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (x % 7) * 0.3, 0, Math.PI * 2);
    ctx.ellipse(x + rx * 0.5, y + ry * 0.4, rx * 0.6, ry * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
