/**
 * Platzieren und Verschieben: halbtransparenter Geist folgt dem Zeiger, rastet auf Zellen ein,
 * Grundfläche als Raute grün (frei) oder rot (belegt/außerhalb) nach logic.canPlace.
 *
 *   play ──place:start──▶ place ──Klick──▶ buy  (Beete: Modus bleibt; sonst zurück zu play)
 *   play ──move:toggle──▶ move ──Klick auf Objekt──▶ tragen ──Klick auf Ziel──▶ move(…)
 *   Esc / Rechtsklick / place:cancel / move:toggle off ──▶ play
 */
import Phaser from 'phaser';
import { toCell, toWorld } from '../iso.ts';
import { buy, canPlace, footprint, move } from '../logic.ts';
import type { Kind, Placed } from '../types.ts';
import type { World } from './context.ts';
import { DEPTH, nameOf, vectors } from './layout.ts';
import { ObjectView } from './ObjectView.ts';

export type Mode = 'play' | 'place' | 'move';

export class Placement {
  mode: Mode = 'play';
  private item: Placed = { id: -1, kind: 'bed', type: 'bed', x: 0, y: 0 };
  private carry?: number;
  private ghost?: ObjectView;
  private marker: Phaser.GameObjects.Graphics;
  private last = { x: 0, y: 0 };

  constructor(private w: World) {
    this.marker = w.scene.add.graphics().setDepth(DEPTH.ghost - 1).setVisible(false);
  }

  get active(): boolean {
    return this.mode !== 'play';
  }

  startPlace(kind: Kind, type: string): void {
    this.reset();
    this.mode = 'place';
    this.item = { id: -1, kind, type, x: 0, y: 0 };
    this.ghost = new ObjectView(this.w.scene, this.item, true);
    this.announce(nameOf(kind, type));
    this.pointerMove(this.last.x, this.last.y);
  }

  startMove(): void {
    this.reset();
    this.mode = 'move';
    this.announce();
  }

  cancel(): void {
    if (this.mode === 'play') return;
    this.reset();
    this.mode = 'play';
    this.announce();
  }

  private announce(label?: string): void {
    this.w.bus.emit('mode:changed', { mode: this.mode, label });
  }

  /** Geist und getragenes Objekt aufräumen, Modus bleibt. */
  private reset(): void {
    this.ghost?.destroy();
    this.ghost = undefined;
    if (this.carry !== undefined) this.w.objects.view(this.carry)?.setAlpha(1);
    this.carry = undefined;
    this.marker.setVisible(false);
  }

  /** Zielzelle so wählen, dass der Zeiger etwa in der Mitte der Grundfläche liegt. */
  private targetCell(wx: number, wy: number): { x: number; y: number } {
    const c = toCell(wx, wy);
    const f = footprint(this.item.kind, this.item.type);
    return { x: Math.round(c.x - f.w / 2), y: Math.round(c.y - f.h / 2) };
  }

  pointerMove(wx: number, wy: number): void {
    this.last = { x: wx, y: wy };
    if (!this.ghost) return;
    const cell = this.targetCell(wx, wy);
    this.item = { ...this.item, x: cell.x, y: cell.y };
    this.ghost.refresh(this.item, Date.now());
    const ok = canPlace(this.w.store.state, this.item.kind, this.item.type, cell.x, cell.y, this.carry ?? -1);
    this.drawMarker(ok);
  }

  private drawMarker(ok: boolean): void {
    const { x, y, kind, type } = this.item;
    const f = footprint(kind, type);
    const pts = vectors([toWorld(x, y), toWorld(x + f.w, y), toWorld(x + f.w, y + f.h), toWorld(x, y + f.h)]);
    const color = ok ? 0x6cc04a : 0xc8372f;
    this.marker.clear().setVisible(true);
    this.marker.fillStyle(color, 0.4).fillPoints(pts, true);
    this.marker.lineStyle(2, ok ? 0xfff7e3 : 0x7e1e22, 0.9).strokePoints(pts, true, true);
  }

  /** Klick im Platzier-/Verschiebemodus. */
  click(wx: number, wy: number): void {
    this.pointerMove(wx, wy);
    if (this.mode === 'place') this.tryBuy();
    else if (this.carry === undefined) this.pickUp(wx, wy);
    else this.tryMove();
  }

  private tryBuy(): void {
    const { kind, type, x, y } = this.item;
    const result = this.w.store.run((s) => buy(s, kind, type, x, y));
    if (!result.ok) {
      this.w.bus.emit('toast', { text: result.reason, kind: 'error' });
      return;
    }
    const placed = this.w.store.state.objects.find((o) => o.x === x && o.y === y && o.type === type);
    if (placed) this.landed(placed.id, result.message);
    if (kind !== 'bed') this.cancel();
  }

  /** Rückmeldung nach erfolgreichem Platzieren/Verschieben: Staub und ggf. Text. */
  private landed(id: number, message?: string): void {
    const view = this.w.objects.view(id);
    if (!view) return;
    const p = view.foot();
    this.w.effects.dust(p.x, p.y);
    view.squash();
    if (message) this.w.bus.emit('float', { objectId: id, text: message });
  }

  private pickUp(wx: number, wy: number): void {
    const o = this.w.objects.pick(this.w.store.state, wx, wy);
    if (!o) return;
    this.carry = o.id;
    this.item = { ...o };
    this.w.objects.view(o.id)?.setAlpha(0.3);
    this.ghost = new ObjectView(this.w.scene, this.item, true);
    this.announce(nameOf(o.kind, o.type));
    this.pointerMove(wx, wy);
  }

  private tryMove(): void {
    const id = this.carry!;
    const { x, y } = this.item;
    const result = this.w.store.run((s) => move(s, id, x, y));
    if (!result.ok) {
      this.w.bus.emit('toast', { text: result.reason, kind: 'error' });
      return;
    }
    this.reset();
    this.landed(id);
    this.announce();
  }
}
