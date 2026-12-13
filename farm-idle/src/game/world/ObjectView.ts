/**
 * Darstellung eines Objekts (Beet, Tier, Deko, Gebäude) aus mehreren Sprites.
 * Hält keinen eigenen Spielzustand: refresh(o, now) übernimmt den aktuellen Placed-Datensatz.
 *
 *   Beet:   main = field-empty | <crop>-<stage>          (Bodenebene)
 *   Tier:   base (Bodenebene) + main = <tier>-0/1 am ANIMAL_SPOT + product am PRODUCT_SPOT
 *           + Sprechblase (hungrig) | Fortschrittsring (produziert)
 *   sonst:  main = <type>
 */
import Phaser from 'phaser';
import { ANIMALS } from '../config.ts';
import { depthOf, toWorld } from '../iso.ts';
import { statusOf } from '../logic.ts';
import type { AnimalId, Placed, Status } from '../types.ts';
import { createBubble, drawRing } from './indicators.ts';
import { ANIMAL_SPOT, DEPTH, PLATFORM_LIFT, PRODUCT_SPOT, centerCell, groundDepth } from './layout.ts';
import { RES, originOf } from './textures.ts';

type Img = Phaser.GameObjects.Image;

export class ObjectView {
  o: Placed;
  main!: Img;
  private base?: Img;
  private product?: Img;
  private bubble?: Phaser.GameObjects.Container;
  private ring?: Phaser.GameObjects.Graphics;
  private status: Status = { phase: 'idle', stage: 0, remainingMs: 0, progress: 0 };
  private squashK = 1;
  private readonly phase = Math.random() * 1000;
  private nextBlink = 0;
  private blinkUntil = 0;
  private bubbleY = 0;

  constructor(private scene: Phaser.Scene, o: Placed, private ghost = false) {
    this.o = { ...o };
    if (o.kind === 'animal') this.buildAnimal(o.type as AnimalId);
    else this.main = this.image(o.kind === 'bed' ? 'field-empty' : o.type);
    this.layout();
    if (ghost) this.setAlpha(0.6);
  }

  private image(key: string): Img {
    const org = originOf(key);
    return this.scene.add.image(0, 0, key).setOrigin(org.x, org.y).setScale(1 / RES);
  }

  private buildAnimal(type: AnimalId): void {
    const def = ANIMALS[type];
    this.base = this.image(def.base);
    this.main = this.image(`${type}-0`);
    this.product = this.image(def.product).setVisible(false);
    if (this.ghost) return;
    this.bubble = createBubble(this.scene, def.feed).setVisible(false);
    this.ring = this.scene.add.graphics().setVisible(false);
  }

  private get parts(): Phaser.GameObjects.Components.AlphaSingle[] {
    const all = [this.main, this.base, this.product, this.bubble, this.ring];
    return all.filter((p) => p !== undefined) as Phaser.GameObjects.Components.AlphaSingle[];
  }

  /** Sprites an die Zellposition setzen und Tiefen vergeben. */
  layout(): void {
    const c = centerCell(this.o.kind, this.o.type, this.o.x, this.o.y);
    const at = toWorld(c.x, c.y);
    const lift = this.ghost ? DEPTH.ghost : 0;
    this.main.setPosition(at.x, at.y);
    if (this.o.kind === 'bed') this.main.setDepth(groundDepth(c.x, c.y) + lift);
    else this.main.setDepth(depthOf(c.x, c.y) + lift);
    if (this.o.kind === 'animal') this.layoutAnimal(c, lift);
  }

  private layoutAnimal(c: { x: number; y: number }, lift: number): void {
    const baseKey = ANIMALS[this.o.type as AnimalId].base;
    const a = ANIMAL_SPOT[baseKey];
    const p = PRODUCT_SPOT[baseKey];
    const at = toWorld(c.x, c.y);
    this.base!.setPosition(at.x, at.y).setDepth(groundDepth(c.x, c.y) + lift);
    const feet = toWorld(c.x + a.x, c.y + a.y);
    this.main.setPosition(feet.x, feet.y).setDepth(depthOf(c.x + a.x, c.y + a.y) + lift);
    const spot = toWorld(c.x + p.x, c.y + p.y);
    this.product!.setPosition(spot.x, spot.y - PLATFORM_LIFT).setDepth(depthOf(c.x + p.x, c.y + p.y) + lift);
    const head = feet.y - this.main.displayHeight * this.main.originY * 0.62;
    this.bubbleY = head;
    this.bubble?.setPosition(feet.x + 4, head).setDepth(DEPTH.overlay + depthOf(c.x, c.y));
    this.ring?.setPosition(feet.x + 4, head).setDepth(DEPTH.overlay + depthOf(c.x, c.y));
  }

  /** Aktuellen Datensatz übernehmen und zeitabhängige Anzeige (Stufe, bereit, Fortschritt) setzen. */
  refresh(o: Placed, now: number): void {
    const moved = o.x !== this.o.x || o.y !== this.o.y;
    this.o = { ...o };
    if (moved) this.layout();
    this.status = statusOf(o, now);
    if (o.kind === 'bed') this.setKey(this.main, o.crop ? `${o.crop}-${this.status.stage}` : 'field-empty');
    if (o.kind !== 'animal' || this.ghost) return;
    const phase = this.status.phase;
    this.product!.setVisible(phase === 'ready');
    this.bubble!.setVisible(phase === 'hungry');
    this.ring!.setVisible(phase === 'producing');
    if (phase === 'producing') drawRing(this.ring!, this.status.progress);
  }

  get phaseNow(): Status['phase'] {
    return this.status.phase;
  }

  private setKey(img: Img, key: string): void {
    if (img.texture.key === key) return;
    const org = originOf(key);
    img.setTexture(key).setOrigin(org.x, org.y);
  }

  /** Pro Frame: Wippen (reifes Beet), Squash beim Antippen, Blinzeln, Blase schweben lassen. */
  animate(time: number): void {
    const ready = this.o.kind === 'bed' && this.status.phase === 'ready';
    const wobble = ready ? 1 + 0.04 * Math.sin(time / 230 + this.phase) : 1;
    const s = 1 / RES;
    this.main.setScale(s * (1 + (1 - this.squashK) * 0.6), s * this.squashK * wobble);
    if (this.bubble?.visible) this.bubble.y = this.bubbleY + Math.sin(time / 320 + this.phase) * 1.5;
    if (this.o.kind === 'animal') this.blink(time);
  }

  private blink(time: number): void {
    if (this.nextBlink === 0) this.nextBlink = time + 1500 + Math.random() * 4000;
    if (time >= this.nextBlink) {
      this.blinkUntil = time + 140;
      this.nextBlink = time + 2500 + Math.random() * 4500;
    }
    this.setKey(this.main, `${this.o.type}-${time < this.blinkUntil ? 1 : 0}`);
  }

  /** Kurzes Zusammendrücken als Rückmeldung beim Antippen. */
  squash(): void {
    this.scene.tweens.killTweensOf(this);
    this.squashK = 0.86;
    this.scene.tweens.add({ targets: this, squashK: 1, duration: 260, ease: 'Back.Out' });
  }

  setHover(on: boolean): void {
    for (const img of [this.main, this.base]) {
      if (!img) continue;
      if (on) img.setTint(0x262626).setTintMode(Phaser.TintModes.ADD);
      else img.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }
  }

  setAlpha(a: number): void {
    for (const p of this.parts) p.setAlpha(a);
  }

  /** Trifft ein Weltpunkt einen nicht transparenten Pixel dieses Objekts? */
  hits(wx: number, wy: number): boolean {
    return [this.main, this.base].some((img) => img !== undefined && hitImage(this.scene, img, wx, wy));
  }

  /** Tiefe für die Trefferreihenfolge (vorne zuerst). */
  get depth(): number {
    return this.main.depth;
  }

  /** Punkt über dem Objekt für schwebende Texte und Icons. */
  top(): { x: number; y: number } {
    return { x: this.main.x, y: this.main.y - this.main.displayHeight * this.main.originY * 0.6 };
  }

  /** Fußpunkt der Grundflächen-Mitte (für Staub). */
  foot(): { x: number; y: number } {
    const c = centerCell(this.o.kind, this.o.type, this.o.x, this.o.y);
    return toWorld(c.x, c.y);
  }

  destroy(): void {
    this.scene.tweens.killTweensOf(this);
    for (const p of [this.main, this.base, this.product, this.bubble, this.ring]) p?.destroy();
  }
}

/** Pixelgenauer Treffer: Weltpunkt → Texturpixel → Alpha. */
function hitImage(scene: Phaser.Scene, img: Img, wx: number, wy: number): boolean {
  if (!img.visible || !img.getBounds().contains(wx, wy)) return false;
  const px = (wx - img.x) / img.scaleX + img.originX * img.width;
  const py = (wy - img.y) / img.scaleY + img.originY * img.height;
  const alpha = scene.textures.getPixelAlpha(Math.floor(px), Math.floor(py), img.texture.key);
  return (alpha ?? 0) > 40;
}
