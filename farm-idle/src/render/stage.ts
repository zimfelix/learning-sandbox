import * as THREE from 'three';

/**
 * Render-Bühne für vorgerenderte Sprites.
 * Kamera: orthografisch, 45° gedreht, 30° Neigung → Bodenraute exakt 2:1 (STYLE.md §6).
 * 1 Welteinheit = eine Kachelkante; 128 px Kachelbreite ⇒ 128/√2 px pro Einheit (1×).
 */
export const RES = 2;
const PX_PER_UNIT = (128 / Math.SQRT2) * RES;

export interface SpriteSpec { width: number; height: number; anchorY: number }

function makeCamera(spec: SpriteSpec): THREE.OrthographicCamera {
  const w = (spec.width * RES) / PX_PER_UNIT;
  const h = (spec.height * RES) / PX_PER_UNIT;
  const camera = new THREE.OrthographicCamera(-w / 2, w / 2, h * spec.anchorY, -h * (1 - spec.anchorY), 0.1, 100);
  const elevation = THREE.MathUtils.degToRad(30);
  const azimuth = THREE.MathUtils.degToRad(45);
  camera.position.set(Math.cos(elevation) * Math.sin(azimuth), Math.sin(elevation), Math.cos(elevation) * Math.cos(azimuth)).multiplyScalar(20);
  camera.lookAt(0, 0, 0);
  return camera;
}

/** Licht von oben links auf dem Bildschirm = Welt vorne links (+z), warmes Sonnenlicht, Himmel/Gras-Umgebungslicht, Randlicht. */
function addLights(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight('#FFF6E8', '#A89A70', 0.8));
  const sun = new THREE.DirectionalLight('#FFF0D2', 3.5);
  sun.position.set(-1.5, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 9;
  sun.shadow.blurSamples = 20;
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 20 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#FFFFFF', 0.7);
  rim.position.set(-3, 3, -5);
  scene.add(rim);
}

/** Unsichtbarer Boden, der nur Schatten zeigt, plus weicher Kontaktschatten. */
function addGround(scene: THREE.Scene, contact: THREE.Vector2): void {
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.32, color: '#3A2618' }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.receiveShadow = true;
  scene.add(catcher);
  const blur = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: radialTexture(), transparent: true, depthWrite: false, color: '#3A2618', opacity: 0.55,
  }));
  blur.rotation.x = -Math.PI / 2;
  blur.scale.set(contact.x, contact.y, 1);
  blur.position.y = 0.002;
  scene.add(blur);
}

function radialTexture(): THREE.CanvasTexture {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function makeRenderer(spec: SpriteSpec): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(spec.width * RES, spec.height * RES);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

/** Rendert ein Modell als PNG-Data-URL; das Modell blickt in +x und wird zur Kamera (+z) gedreht. */
export function renderSprite(model: THREE.Object3D, spec: SpriteSpec, contact: THREE.Vector2): string {
  const scene = new THREE.Scene();
  addLights(scene);
  addGround(scene, contact);
  model.rotation.y = -Math.PI / 2;
  scene.add(model);
  const renderer = makeRenderer(spec);
  renderer.render(scene, makeCamera(spec));
  const url = renderer.domElement.toDataURL('image/png');
  renderer.dispose();
  return url;
}
