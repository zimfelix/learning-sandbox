/**
 * Zentrales Asset-Manifest: jede Datei genau einmal mit Gruppe und Ankerpunkt.
 * originX/originY sind Bruchteile der Bildgröße und zeigen auf den Fußpunkt.
 * Bei Blender-Renders muss originY dem anchor_y im jeweiligen Skript (tools/blender/) entsprechen.
 */
export interface AssetDef {
  key: string;
  file: string;
  group: string;
  originX: number;
  originY: number;
  /** Pixeldichte der Datei: 1 = SVG/1×, 2 = vorgerendertes PNG in doppelter Auflösung. */
  res: number;
}

/** Boden-Kacheln: vorgerendert (tools/blender/ground.py), PNG in doppelter Auflösung. */
const tile = (key: string, originY = 0.5): AssetDef =>
  ({ key, file: `tiles/${key}.png`, group: 'Kacheln', originX: 0.5, originY, res: 2 });

/** Acker-Felder: vorgerendert (tools/blender/fields.py), PNG in doppelter Auflösung. */
const field = (key: string): AssetDef =>
  ({ key, file: `fields/${key}.png`, group: 'Acker', originX: 0.5, originY: 0.66, res: 2 });

/** Tiere sind vorgerenderte 3D-Sprites (tools/blender/<tier>.py), PNG in doppelter Auflösung. */
const animal = (key: string, originY: number): AssetDef[] => [0, 1].map((f) =>
  ({ key: `${key}-${f}`, file: `animals/${key}-${f}.png`, group: 'Tiere', originX: 0.5, originY, res: 2 }));

/** Gebäude und Natur: vorgerendert (tools/blender/buildings.py, nature.py), PNG in doppelter Auflösung. */
const thing = (group: string, dir: string, key: string, originY: number): AssetDef =>
  ({ key, file: `${dir}/${key}.png`, group, originX: 0.5, originY, res: 2 });

/** Tier-Basen (tools/blender/bases.py): Bodenebene unter dem Tier, Anker = Mitte der Basis. */
const base = (key: string, originY: number): AssetDef =>
  ({ key, file: `bases/${key}.png`, group: 'Basen', originX: 0.5, originY, res: 2 });

/**
 * Tier-Produkte (tools/blender/items.py): stehen auf der Plattform der Basis, Anker = Fußpunkt.
 * Platz: bases.py PRODUCT_SPOT, angehoben um PLATFORM_TOP (≈ 4.5 px bei 1×).
 */
const product = (key: string): AssetDef =>
  ({ key, file: `items/${key}.png`, group: 'Items', originX: 0.5, originY: 0.7, res: 2 });


export const ASSETS: AssetDef[] = [
  tile('grass'), tile('soil'), tile('water'), tile('cliff', 0.25),
  field('field-empty'),
  field('wheat-1'), field('wheat-2'), field('wheat-3'),
  field('carrot-1'), field('carrot-2'), field('carrot-3'),
  field('corn-1'), field('corn-2'), field('corn-3'),
  ...animal('chicken', 0.8), ...animal('cow', 0.78), ...animal('sheep', 0.8), ...animal('pig', 0.78),
  base('base-large', 0.55), base('base-small', 0.6),
  thing('Gebäude', 'buildings', 'barn', 0.72),
  thing('Gebäude', 'buildings', 'board', 0.7),
  thing('Gebäude', 'buildings', 'fence-a', 0.68), thing('Gebäude', 'buildings', 'fence-b', 0.68),
  thing('Natur', 'nature', 'tree-round', 0.84), thing('Natur', 'nature', 'tree-pine', 0.86),
  thing('Natur', 'nature', 'bush', 0.68), thing('Natur', 'nature', 'bush-flower', 0.68),
  thing('Natur', 'nature', 'flowers-pink', 0.7), thing('Natur', 'nature', 'flowers-yellow', 0.7),
  thing('Natur', 'nature', 'pond', 0.5),
  product('egg'), product('milk'), product('wool'), product('truffle'),
  product('wheat'), product('carrot'), product('corn'), product('coin'), product('star'),
];

export const assetUrl = (def: AssetDef): string => `assets/${def.file}`;
