/**
 * Alle Objekt-Darstellungen, je Objekt-id eine ObjectView. Inkrementell: sync legt fehlende an,
 * entfernt verschwundene und frischt die übrigen auf – es wird nie alles neu erzeugt.
 *
 *   store.state.objects ──sync──▶ Map<id, ObjectView> ──animate (pro Frame)──▶ Bildschirm
 */
import Phaser from 'phaser';
import { toCell } from '../iso.ts';
import { objectAt } from '../logic.ts';
import type { GameState, Placed } from '../types.ts';
import { ObjectView } from './ObjectView.ts';

export class ObjectLayer {
  private views = new Map<number, ObjectView>();
  /** Wird für neu erschienene Objekte aufgerufen (nicht beim ersten Aufbau). */
  onAdded: (view: ObjectView) => void = () => {};
  private initialized = false;

  constructor(private scene: Phaser.Scene) {}

  sync(s: GameState, now: number): void {
    const seen = new Set<number>();
    for (const o of s.objects) {
      seen.add(o.id);
      let view = this.views.get(o.id);
      if (!view) {
        view = new ObjectView(this.scene, o);
        this.views.set(o.id, view);
        if (this.initialized) this.onAdded(view);
      }
      view.refresh(o, now);
    }
    for (const [id, view] of this.views) {
      if (seen.has(id)) continue;
      view.destroy();
      this.views.delete(id);
    }
    this.initialized = true;
  }

  animate(time: number): void {
    for (const view of this.views.values()) view.animate(time);
  }

  view(id: number): ObjectView | undefined {
    return this.views.get(id);
  }

  /** Objekt unter einem Weltpunkt: zuerst pixelgenau über die Sprites (vorne zuerst), sonst über die Zelle. */
  pick(s: GameState, wx: number, wy: number): Placed | undefined {
    const sorted = [...this.views.values()].sort((a, b) => b.depth - a.depth);
    const hit = sorted.find((v) => v.hits(wx, wy));
    if (hit) return s.objects.find((o) => o.id === hit.o.id);
    const cell = toCell(wx, wy);
    return objectAt(s, cell.x, cell.y);
  }
}
