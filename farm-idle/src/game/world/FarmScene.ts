/**
 * Die Spielwelt (Phaser-Szene): verbindet Boden, Objekte, Kamera, Eingabe, Platzieren und Effekte
 * mit Store (Zustand) und Bus (Ereignisse von/zur Oberfläche).
 *
 *   store.subscribe ─▶ ground.draw (bei neuer farmSize) + objects.sync (inkrementell)
 *   update (pro Frame) ─▶ objects.animate │ alle 250 ms objects.sync (Wachstum, bereit, Fortschritt)
 *   bus: place:start/cancel, move:toggle, camera:zoom/home, float ─▶ Teilsysteme
 */
import Phaser from 'phaser';
import type { Bus } from '../events.ts';
import type { Store } from '../store.ts';
import type { GameState } from '../types.ts';
import { CameraControl } from './camera.ts';
import type { World } from './context.ts';
import { Effects } from './effects.ts';
import { createGeneratedTextures } from './generated.ts';
import { Ground } from './ground.ts';
import { InputControl } from './input.ts';
import { ObjectLayer } from './objects.ts';
import { Placement } from './placement.ts';
import { createFallbacks, preloadAssets } from './textures.ts';

const REFRESH_MS = 250;

export class FarmScene extends Phaser.Scene {
  private world!: World;
  private ground!: Ground;
  private placement!: Placement;
  private farmSize = -1;
  private lastRefresh = 0;

  constructor(readonly store: Store, readonly bus: Bus) {
    super('farm');
  }

  preload(): void {
    preloadAssets(this);
  }

  create(): void {
    createFallbacks(this);
    createGeneratedTextures(this);
    const camera = new CameraControl(this);
    camera.setupHiDpi();
    this.ground = new Ground(this);
    const objects = new ObjectLayer(this);
    const effects = new Effects(this, camera.dpr);
    this.world = { scene: this, store: this.store, bus: this.bus, camera, objects, effects };
    this.placement = new Placement(this.world);
    new InputControl(this.world, this.placement);
    objects.onAdded = (view) => { const p = view.foot(); effects.dust(p.x, p.y); };
    this.onState(this.store.state);
    camera.home();
    this.bindBus();
    const unsubscribe = this.store.subscribe((s) => this.onState(s));
    this.events.once('shutdown', unsubscribe);
  }

  /** Neuer Zustand: Farmgrenze bei Bedarf neu zeichnen, Objekte abgleichen. */
  private onState(s: GameState): void {
    if (s.farmSize !== this.farmSize) {
      this.farmSize = s.farmSize;
      this.ground.draw(s.farmSize);
      this.world.camera.setFarmSize(s.farmSize);
    }
    this.world.objects.sync(s, Date.now());
  }

  private bindBus(): void {
    const { bus, camera } = this.world;
    const offs = [
      bus.on('place:start', ({ kind, type }) => this.placement.startPlace(kind, type)),
      bus.on('place:cancel', () => this.placement.cancel()),
      bus.on('move:toggle', ({ on }) => (on ? this.placement.startMove() : this.placement.cancel())),
      bus.on('camera:zoom', ({ delta }) => camera.zoomBy(Math.pow(1.25, delta))),
      bus.on('camera:home', () => camera.home()),
      bus.on('float', ({ objectId, text, color }) => this.floatOver(objectId, text, color)),
    ];
    this.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  private floatOver(id: number, text: string, color?: string): void {
    const view = this.world.objects.view(id);
    if (!view) return;
    const p = view.top();
    this.world.effects.floatText(p.x, p.y, text, color);
  }

  update(time: number): void {
    this.world.objects.animate(time);
    if (time - this.lastRefresh < REFRESH_MS) return;
    this.lastRefresh = time;
    this.world.objects.sync(this.store.state, Date.now());
  }
}
