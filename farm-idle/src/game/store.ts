/**
 * Store: hält den einen GameState, führt Aktionen aus, speichert in localStorage und benachrichtigt Welt und UI.
 * Datenfluss:  Klick (Welt/UI) → store.run(logic-Funktion) → Zustand geändert → 'change' an alle → neu zeichnen.
 */
import { newGame } from './newGame.ts';
import type { GameState, Result } from './types.ts';

const KEY = 'farm-idle-save-v1';

export type Listener = (s: GameState) => void;
export type SaveSlot = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export class Store {
  state: GameState;
  private listeners = new Set<Listener>();
  private storage: SaveSlot | null;

  constructor(storage: SaveSlot | null = globalThis.localStorage ?? null) {
    this.storage = storage;
    this.state = this.load() ?? newGame();
  }

  private load(): GameState | null {
    try {
      const raw = this.storage?.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as GameState) : null;
      return parsed?.version === 1 ? parsed : null;
    } catch {
      return null;
    }
  }

  save(): void {
    this.storage?.setItem(KEY, JSON.stringify(this.state));
  }

  reset(): void {
    this.storage?.removeItem(KEY);
    this.state = newGame();
    this.notify();
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(): void {
    for (const fn of this.listeners) fn(this.state);
  }

  /** Aktion ausführen; bei Erfolg speichern und alle benachrichtigen. Fehlschläge ändern nichts. */
  run(action: (s: GameState) => Result): Result {
    const snapshot = JSON.stringify(this.state);
    const result = action(this.state);
    if (!result.ok) {
      this.state = JSON.parse(snapshot) as GameState;
      return result;
    }
    this.save();
    this.notify();
    return result;
  }
}
