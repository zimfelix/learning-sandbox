/** Gemeinsamer Zugriff der Welt-Module auf Szene, Store, Bus und die Teilsysteme. */
import type Phaser from 'phaser';
import type { Bus } from '../events.ts';
import type { Store } from '../store.ts';
import type { CameraControl } from './camera.ts';
import type { Effects } from './effects.ts';
import type { ObjectLayer } from './objects.ts';

export interface World {
  scene: Phaser.Scene;
  store: Store;
  bus: Bus;
  camera: CameraControl;
  objects: ObjectLayer;
  effects: Effects;
}
