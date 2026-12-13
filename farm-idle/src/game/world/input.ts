/**
 * Zeiger-Eingabe der Welt: Tippen vs. Ziehen (Schwelle), Kamera ziehen, Ernte-Wischen, Hover, Mausrad, Esc.
 *
 *   down ─▶ pending ──bewegt > Schwelle──▶ swipe (Druck begann auf reifem Beet) │ pan (sonst)
 *              └──────── up ohne Bewegung ──▶ Tippen: Platzieren/Verschieben-Klick oder tapObject
 *   2. Finger down ─▶ Pinch (pinch.ts): laufender Druck verworfen, kein Tippen/Wischen bis alle Finger oben
 */
import type Phaser from 'phaser';
import type { Placed } from '../types.ts';
import { harvestBed, tapObject } from './actions.ts';
import type { World } from './context.ts';
import { PinchZoom } from './pinch.ts';
import type { Placement } from './placement.ts';
import { statusOf } from '../logic.ts';

const TAP_SLOP = 8; // CSS-Pixel, ab denen ein Druck als Ziehen gilt

interface Press {
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  mode: 'pending' | 'pan' | 'swipe';
  target?: Placed;
  harvested: Set<number>;
}

export class InputControl {
  private press?: Press;
  private hovered?: number;
  private pinch: PinchZoom;

  constructor(private w: World, private placement: Placement) {
    const input = w.scene.input;
    this.pinch = new PinchZoom(input, w.camera);
    input.mouse?.disableContextMenu();
    input.on('pointerdown', (p: Phaser.Input.Pointer) => this.down(p));
    input.on('pointermove', (p: Phaser.Input.Pointer) => this.move(p));
    input.on('pointerup', (p: Phaser.Input.Pointer) => this.up(p));
    input.on('gameout', () => this.setHover(undefined));
    input.on('wheel', (p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      w.camera.zoomBy(Math.exp(-dy * 0.0015), p.x, p.y);
    });
    input.keyboard?.on('keydown-ESC', () => placement.cancel());
  }

  private down(p: Phaser.Input.Pointer): void {
    if (p.rightButtonDown()) {
      this.placement.cancel();
      return;
    }
    if (this.pinch.tryStart()) {
      this.press = undefined; // erster Finger: kein Tippen, Schieben oder Ernten mehr
      this.setHover(undefined);
      return;
    }
    const world = this.w.camera.worldAt(p.x, p.y);
    const target = this.placement.active ? undefined : this.w.objects.pick(this.w.store.state, world.x, world.y);
    this.press = { startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, mode: 'pending', target, harvested: new Set() };
  }

  private move(p: Phaser.Input.Pointer): void {
    if (this.pinch.active) {
      this.pinch.update();
      return;
    }
    const world = this.w.camera.worldAt(p.x, p.y);
    if (this.placement.active) this.placement.pointerMove(world.x, world.y);
    const press = this.press;
    if (!press || !p.isDown) {
      if (!this.placement.active) this.setHover(this.w.objects.pick(this.w.store.state, world.x, world.y)?.id);
      return;
    }
    if (press.mode === 'pending' && this.beyondSlop(press, p)) this.startDrag(press);
    if (press.mode === 'pan') this.w.camera.panBy(p.x - press.lastX, p.y - press.lastY);
    if (press.mode === 'swipe') this.swipeAt(press, world.x, world.y);
    press.lastX = p.x;
    press.lastY = p.y;
  }

  private beyondSlop(press: Press, p: Phaser.Input.Pointer): boolean {
    return Math.hypot(p.x - press.startX, p.y - press.startY) > TAP_SLOP * this.w.camera.dpr;
  }

  /** Ziehen beginnt: auf reifem Beet → Ernte-Wischen, sonst Kamera verschieben. */
  private startDrag(press: Press): void {
    const t = press.target;
    const ripe = t?.kind === 'bed' && statusOf(t, Date.now()).phase === 'ready';
    press.mode = ripe ? 'swipe' : 'pan';
    if (ripe && harvestBed(this.w, t.id)) press.harvested.add(t.id);
    this.setHover(undefined);
  }

  private swipeAt(press: Press, wx: number, wy: number): void {
    const o = this.w.objects.pick(this.w.store.state, wx, wy);
    if (!o || o.kind !== 'bed' || press.harvested.has(o.id)) return;
    if (harvestBed(this.w, o.id)) press.harvested.add(o.id);
  }

  private up(p: Phaser.Input.Pointer): void {
    const press = this.press;
    this.press = undefined;
    this.pinch.end();
    if (!press || press.mode !== 'pending' || p.rightButtonReleased()) return;
    const world = this.w.camera.worldAt(p.x, p.y);
    if (this.placement.active) this.placement.click(world.x, world.y);
    else if (press.target) tapObject(this.w, press.target, p.x, p.y);
  }

  /** Hover: Objekt leicht aufhellen, Zeiger als Hand. */
  private setHover(id: number | undefined): void {
    if (id === this.hovered) return;
    if (this.hovered !== undefined) this.w.objects.view(this.hovered)?.setHover(false);
    this.hovered = id;
    if (id !== undefined) this.w.objects.view(id)?.setHover(true);
    this.w.scene.game.canvas.style.cursor = id !== undefined ? 'pointer' : 'default';
  }
}
