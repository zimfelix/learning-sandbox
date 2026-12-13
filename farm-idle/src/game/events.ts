/**
 * Ereignisbus zwischen Welt (Phaser) und Oberfläche (DOM). Der Spielzustand selbst läuft über den Store;
 * hier gehen nur Absichten und Anzeige-Hinweise hin und her.
 *
 *   UI → Welt:  place:start, place:cancel, move:toggle, camera:zoom, camera:home
 *   Welt → UI:  bed:choose (leeres Beet angetippt), building:open (Scheune/Tafel), mode:changed
 *   beide:      toast (Hinweistext), float (Text über einem Objekt aufsteigen lassen)
 */
import type { CropId, Kind } from './types.ts';

export interface GameEvents {
  'place:start': { kind: Kind; type: string };
  'place:cancel': Record<string, never>;
  'move:toggle': { on: boolean };
  'camera:zoom': { delta: number }; // Zoomstufen: Zoom × 1.25^delta
  'camera:home': Record<string, never>;
  'bed:choose': { id: number; screenX: number; screenY: number };
  'bed:plant': { id: number; crop: CropId };
  'building:open': { type: 'barn' | 'board' };
  'mode:changed': { mode: 'play' | 'place' | 'move'; label?: string }; // label = Objektname, z. B. „Huhn“
  toast: { text: string; kind?: 'info' | 'error' | 'success' };
  float: { objectId: number; text: string; color?: string };
}

type Handler<K extends keyof GameEvents> = (payload: GameEvents[K]) => void;

export class Bus {
  private handlers = new Map<keyof GameEvents, Set<Handler<never>>>();

  on<K extends keyof GameEvents>(name: K, fn: Handler<K>): () => void {
    if (!this.handlers.has(name)) this.handlers.set(name, new Set());
    this.handlers.get(name)!.add(fn as Handler<never>);
    return () => this.handlers.get(name)?.delete(fn as Handler<never>);
  }

  emit<K extends keyof GameEvents>(name: K, payload: GameEvents[K]): void {
    for (const fn of this.handlers.get(name) ?? []) (fn as Handler<K>)(payload);
  }
}
