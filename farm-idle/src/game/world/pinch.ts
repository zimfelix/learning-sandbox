/**
 * Pinch-Zoom für Touch: zwei Finger zoomen um ihren Mittelpunkt (Grenzen wie Mausrad: ZOOM_MIN..ZOOM_MAX),
 * das Verschieben des Mittelpunkts schiebt die Kamera mit.
 *
 *   2. Finger down ─▶ start (Abstand + Zoom merken) ─▶ move: Zoom = Start-Zoom × Abstand/Start-Abstand
 *   ein Finger hoch ─▶ end; der verbleibende Finger löst bis zum Loslassen nichts mehr aus (InputControl)
 */
import type Phaser from 'phaser';
import type { CameraControl } from './camera.ts';

type Pointer = Phaser.Input.Pointer;

interface Gesture {
  startDist: number;
  startLevel: number;
  midX: number;
  midY: number;
}

export class PinchZoom {
  private gesture?: Gesture;

  constructor(private input: Phaser.Input.InputPlugin, private camera: CameraControl) {
    // Standard ist nur ein Touch-Zeiger (pointer1); für zwei Finger wird pointer2 gebraucht.
    const missing = 2 - input.manager.pointersTotal;
    if (missing > 0) input.addPointer(missing);
  }

  get active(): boolean {
    return this.gesture !== undefined;
  }

  /** Die zwei gedrückten Touch-Zeiger oder undefined. */
  private fingers(): [Pointer, Pointer] | undefined {
    const a = this.input.pointer1;
    const b = this.input.pointer2;
    return a?.isDown && b?.isDown ? [a, b] : undefined;
  }

  /** Bei jedem pointerdown aufrufen; true, wenn jetzt ein Pinch läuft. */
  tryStart(): boolean {
    const f = this.fingers();
    if (!f) return false;
    const [a, b] = f;
    this.gesture = { startDist: Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1),
      startLevel: this.camera.zoomLevel, midX: (a.x + b.x) / 2, midY: (a.y + b.y) / 2 };
    return true;
  }

  /** Zoom und Mittelpunkt nachführen. */
  update(): void {
    const g = this.gesture;
    const f = this.fingers();
    if (!g || !f) return;
    const [a, b] = f;
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    this.camera.panBy(midX - g.midX, midY - g.midY);
    this.camera.zoomTo(g.startLevel * (Math.hypot(a.x - b.x, a.y - b.y) / g.startDist), midX, midY);
    g.midX = midX;
    g.midY = midY;
  }

  end(): void {
    this.gesture = undefined;
  }
}
