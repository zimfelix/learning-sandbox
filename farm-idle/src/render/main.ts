import * as THREE from 'three';
import { buildCow, COW_FRAMES } from './cow';
import { buildGltfCowFrames } from './gltfCow';
import { buildSdfCow, SDF_COW_FRAMES } from './sdfCow';
import { RES, renderSprite, type SpriteSpec } from './stage';

/**
 * Render-Seite: rendert alle Frames eines Modells, zeigt sie an und speichert sie optional.
 * ?model=<job> wählt den Job, ?save=1 speichert als <saveAs>-<frame>.png, ?model=compare zeigt alle Kuh-Varianten.
 */
interface ModelJob { frames: () => Promise<THREE.Object3D[]>; spec: SpriteSpec; contact: THREE.Vector2; scale: number; saveAs: string }

const COW_SPEC: SpriteSpec = { width: 140, height: 120, anchorY: 0.78 };
const COW_CONTACT = new THREE.Vector2(1.35, 0.75);

const JOBS: Record<string, ModelJob> = {
  'cow-primitives': { frames: async () => COW_FRAMES.map(buildCow), spec: COW_SPEC, contact: COW_CONTACT, scale: 0.68, saveAs: 'cow' },
  'cow-sdf': { frames: async () => SDF_COW_FRAMES.map(buildSdfCow), spec: COW_SPEC, contact: COW_CONTACT, scale: 0.56, saveAs: 'cow' },
  'cow-glb': { frames: () => buildGltfCowFrames(Number(new URLSearchParams(location.search).get('yaw') ?? Math.PI / 2)), spec: COW_SPEC, contact: COW_CONTACT, scale: 0.62, saveAs: 'cow' },
};

function show(name: string, url: string): void {
  const fig = document.createElement('figure');
  const img = Object.assign(new Image(), { src: url });
  const zoom = Number(new URLSearchParams(location.search).get('zoom') ?? 2);
  img.onload = () => { img.width = img.naturalWidth / RES * zoom; };
  fig.append(img, Object.assign(document.createElement('figcaption'), { textContent: `${name} (${zoom}× Ansicht)` }));
  document.querySelector('#out')!.append(fig);
}

async function save(name: string, url: string): Promise<void> {
  const res = await fetch('/__sprite', { method: 'POST', body: JSON.stringify({ name, data: url }) });
  if (!res.ok) throw new Error(`Speichern fehlgeschlagen: ${name}`);
}

async function renderJob(name: string, job: ModelJob): Promise<string[]> {
  const frames = await job.frames();
  const urls = frames.map((frame) => {
    frame.scale.multiplyScalar(job.scale);
    return renderSprite(frame, job.spec, job.contact);
  });
  urls.forEach((url, i) => show(`${name}-${i}`, url));
  return urls;
}

async function run(): Promise<void> {
  const params = new URLSearchParams(location.search);
  const model = params.get('model') ?? 'cow-sdf';
  const names = model === 'compare' ? Object.keys(JOBS) : [model];
  for (const name of names) {
    const urls = await renderJob(name, JOBS[name]);
    if (params.has('save') && model !== 'compare') {
      await Promise.all(urls.map((url, i) => save(`${JOBS[name].saveAs}-${i}`, url)));
    }
  }
  document.querySelector('#status')!.textContent = params.has('save') ? 'gerendert und gespeichert' : 'gerendert (Vorschau)';
}

run().catch((err) => { document.querySelector('#status')!.textContent = String(err); });
