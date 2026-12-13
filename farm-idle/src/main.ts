/**
 * Einstieg: ein Store (Spielzustand), ein Bus (Ereignisse), Phaser für die Welt, DOM-Overlay für die Oberfläche.
 *
 *   Klick in Welt ─▶ FarmScene ─▶ store.run(logic…) ─▶ Store benachrichtigt ─▶ Welt + UI zeichnen neu
 *   Klick in UI   ─▶ ui/*      ─▶ store.run(logic…) oder bus.emit(Absicht an die Welt)
 */
import Phaser from 'phaser';
import { Bus } from './game/events.ts';
import { Store } from './game/store.ts';
import { mountUI } from './game/ui/index.ts';
import { FarmScene } from './game/world/FarmScene.ts';

const store = new Store();
const bus = new Bus();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#6CC04A',
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  scene: [new FarmScene(store, bus)],
});
mountUI(document.getElementById('ui')!, store, bus);

/** Nur zum Prüfen im Browser (Konsole / Testautomatisierung). */
Object.assign(window, { farm: { store, bus } });
