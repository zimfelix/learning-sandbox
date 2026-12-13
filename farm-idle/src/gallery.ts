import { ASSETS, assetUrl, type AssetDef } from './assets';
import { PALETTE } from './palette';

function renderPalette(root: HTMLElement): void {
  for (const [name, colors] of Object.entries(PALETTE)) {
    const ramp = document.createElement('div');
    ramp.className = 'ramp';
    ramp.innerHTML = `<b>${name}</b>` + colors
      .map((c) => `<span class="swatch" style="background:${c}"><span>${c}</span></span>`).join('');
    root.append(ramp);
  }
}

function placeAnchor(stage: HTMLElement, img: HTMLImageElement, def: AssetDef): void {
  const zoom = document.body.classList.contains('zoom') ? 2 : 1;
  const mark = document.createElement('div');
  mark.className = 'anchor';
  img.width = img.naturalWidth / def.res;
  mark.style.left = `${16 + img.width * def.originX * zoom}px`;
  mark.style.top = `${16 + (img.naturalHeight / def.res) * def.originY * zoom}px`;
  stage.append(mark);
}

function renderCard(def: AssetDef): HTMLElement {
  const card = document.createElement('div');
  card.className = 'card';
  const stage = document.createElement('div');
  stage.className = 'stage';
  const img = new Image();
  img.src = assetUrl(def);
  img.onload = () => placeAnchor(stage, img, def);
  img.onerror = () => stage.replaceChildren(Object.assign(document.createElement('div'),
    { className: 'missing', textContent: 'fehlt noch' }));
  stage.append(img);
  card.append(stage, Object.assign(document.createElement('code'), { textContent: def.file }));
  return card;
}

function renderGallery(root: HTMLElement): void {
  root.replaceChildren();
  const only = new URLSearchParams(location.search).get('group');
  const groups = [...new Set(ASSETS.map((a) => a.group))].filter((g) => !only || g === only);
  for (const group of groups) {
    root.append(Object.assign(document.createElement('h2'), { textContent: group }));
    const row = document.createElement('div');
    row.className = 'group';
    row.append(...ASSETS.filter((a) => a.group === group).map(renderCard));
    root.append(row);
  }
}

function bindToggles(gallery: HTMLElement): void {
  const bg = document.querySelector<HTMLInputElement>('#bg-toggle')!;
  const zoom = document.querySelector<HTMLInputElement>('#zoom-toggle')!;
  const apply = () => {
    document.body.classList.toggle('grassy', bg.checked);
    document.body.classList.toggle('zoom', zoom.checked);
    renderGallery(gallery);
  };
  bg.onchange = apply;
  zoom.onchange = apply;
  apply();
}

/** Mini-Insel aus Kacheln, um Nahtstellen und Klippenränder zu prüfen. */
const DEMO_MAP = ['wwwwww', 'wggsgw', 'wggggw', 'wgsggw', 'wggggw', 'wwwwww'];

function demoTile(col: number, row: number): string {
  const ch = DEMO_MAP[row]?.[col] ?? 'w';
  if (ch === 'w') return 'water';
  const edge = (DEMO_MAP[row + 1]?.[col] ?? 'w') === 'w' || (DEMO_MAP[row]?.[col + 1] ?? 'w') === 'w';
  if (edge) return 'cliff';
  return ch === 's' ? 'soil' : 'grass';
}

function placeDemoTile(box: HTMLElement, key: string, col: number, row: number): void {
  const def = ASSETS.find((a) => a.key === key)!;
  const img = Object.assign(new Image(), { src: assetUrl(def) });
  img.onload = () => { img.width = img.naturalWidth / def.res; };
  img.style.left = `${300 + (col - row) * 64 - 64}px`;
  img.style.top = `${20 + (col + row) * 32}px`;
  box.append(img);
}

function renderGridDemo(root: HTMLElement): void {
  const box = Object.assign(document.createElement('div'), { className: 'iso-demo' });
  for (const pass of ['water', 'land']) {
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        const key = demoTile(col, row);
        if ((key === 'water') === (pass === 'water')) placeDemoTile(box, key, col, row);
      }
    }
  }
  root.append(Object.assign(document.createElement('h2'), { textContent: 'Raster-Test (Kacheln im Verbund)' }), box);
}

const params = new URLSearchParams(location.search);
document.querySelector<HTMLInputElement>('#zoom-toggle')!.checked = params.has('zoom');
if (!params.has('group')) {
  renderPalette(document.querySelector('#palette')!);
  renderGridDemo(document.querySelector('#palette')!.parentElement!.querySelector('#grid')!);
}
bindToggles(document.querySelector('#gallery')!);
