# Farm Idle – Style-Guide

Eigenständiger Look für ein freundliches 2.5D-Farmspiel im Stil der Browser-Farmspiele um 2010–2013 (Genre, keine Vorlage). Jedes Asset wird gegen diese Seite geprüft.

## 1. Grundsätze

| Prinzip | Regel |
|---|---|
| Stimmung | freundlich, sonnig, satte Farben, nie grell-neon oder grau |
| Form | rund und weich, keine spitzen Ecken außer an Dächern und Holz |
| Plastizität | jede Fläche hat **Verlauf + Lichtkante + Schattenseite** – keine flachen Vollfarben |
| Kontur | dunkle, warme Außenkontur, innen dünner oder ganz weggelassen |
| Bodenhaftung | jedes Objekt steht auf einem **weichen, unscharfen Bodenschatten** |
| Übertreibung | große Köpfe, kurze Beine, dicke Dächer, pralle Kronen |

## 2. Palette (23 Farben)

Alle Assets nutzen nur diese Farben. Transparenz ist erlaubt; Verläufe laufen immer zwischen zwei benachbarten Tönen derselben Rampe.

| Rampe | Licht | Mitte | Schatten |
|---|---|---|---|
| Gras / Laub | `#B5E655` | `#6CC04A` | `#2F8A3B` |
| Erde / Holz | `#D9A066` | `#A0622D` | `#6A3A1C` |
| Wasser | `#9BE7F7` | `#39B0E3` | `#1D6BAA` |
| Scheunenrot | `#F2665A` | `#C8372F` | `#7E1E22` |
| Stein / Klippe | `#E6D3AE` | `#B09272` | `#735C47` |
| Gold / Weizen | `#FFE066` | `#F2A922` | – |
| Rosa (Schwein, Blüten) | `#FFC2C4` | `#EB7F94` | – |
| Orange (Karotte) | – | `#F5872A` | – |
| Violett (Blüten) | – | `#A878E0` | – |
| Neutral | Creme `#FFF7E3` | – | Kontur `#3A2618` |

Bodenschatten: Kontur `#3A2618` mit 30 % Deckkraft, Gauß-Weichzeichner (`stdDeviation` 3–4).

## 3. Licht

```text
   ☀ Licht von oben links
    ↘
   ┌──────────┐  Lichtkante oben/links: hellster Rampenton, 1.5–3 px, 60–90 % Deckkraft
   │  Verlauf │  Verlauf: Licht (oben links) → Mitte → Schatten (unten rechts)
   └──────────┘  Schattenseite unten/rechts: Schattenton, 35–55 % Deckkraft
         ↘  weicher Bodenschatten nach unten rechts versetzt (+4…+8 px)
```

- Isometrische Blöcke: linke Seitenfläche **Mitte**, rechte Seitenfläche **Schatten** (rechts liegt im Schatten).
- Glanzpunkte (Augen, Wasser, Äpfel): kleine Creme-Ellipse oben links.

## 4. Kontur

| Objektgröße | Außenkontur | Innenlinien |
|---|---|---|
| groß (Scheune, Baum, Klippe) | 3 px | 1.5–2 px |
| mittel (Tiere, Büsche, Teich) | 2.5 px | 1.5 px |
| klein (Blumen, Items, Pflanzen) | 2 px | 1 px |

Immer `#3A2618`, `stroke-linejoin="round"`, `stroke-linecap="round"`. Bodenkacheln haben nur eine feine Kante (1 px, 35 %), damit das Raster nicht wie ein Schachbrett wirkt.

## 5. Proportionen

| Objekt | Regel |
|---|---|
| Tiere | Kopf ≈ 45–55 % der Körperhöhe, Beine ≤ 15 % der Gesamthöhe, große Augen mit Glanzpunkt |
| Huhn | fast kugelförmig, Kopf und Körper verschmolzen |
| Gebäude | Dach ≈ 45 % der Höhe, dicker Dachüberstand, leicht gewölbte Wände |
| Bäume | Krone ≈ 70 % der Höhe, kurzer, dicker Stamm |
| Pflanzen | übergroße Blätter und Früchte, damit sie bei 128-px-Kacheln lesbar sind |

## 6. Isometrisches Raster

- Projektion **2:1**, Kachel **128 × 64 px** (Raute).
- Weltkoordinate `(col, row)` → Bildschirm: `x = (col − row) · 64`, `y = (col + row) · 32`.
- Zeichenreihenfolge (depth) = `col + row`, Objekte zusätzlich nach ihrem Fußpunkt.

```text
            (0,0)
           /     \        ← Kachel 128 × 64
     (0,1)         (1,0)
           \     /
            (1,1)
```

### Asset-Formate und Ankerpunkt

| Art | Größe (px) | Ankerpunkt (Fußpunkt) |
|---|---|---|
| Bodenkachel | 128 × 64 | Mitte der Raute (64, 32) |
| Klippenkachel | 128 × 128 | Mitte der oberen Raute (64, 32) |
| Acker | 128 × 128 | Mitte der Raute (64, 96) |
| Teich (2 × 2) | 256 × 160 | Mitte der Raute (128, 80) |
| Objekte | frei | unten Mitte am Bodenschatten, in `src/assets.ts` hinterlegt |

Alle SVG-Dateien werden mit doppelter Auflösung in Texturen gerastert und in der Welt auf 1:1 zurückskaliert.

## 7. Animation

- Tiere: 2 Frames (`*-0.svg` Grundpose, `*-1.svg` Kopf geneigt + Augen zu), erzeugt mit `tools/frames.mjs`, zusätzlich ein sanftes Atmen per Tween (Skalierung y ± 3 %).
- Wasser: langsames Schimmern per Tween, keine harten Blinkeffekte.
- Rückmeldung: kleine Hüpfer (Squash & Stretch) beim Säen, Ernten und Einsammeln.

## 8. Prüfliste je Asset

- [ ] nur Palettenfarben
- [ ] Verlauf von oben links nach unten rechts
- [ ] Lichtkante oben links sichtbar
- [ ] Schattenseite unten rechts sichtbar
- [ ] Kontur in passender Stärke
- [ ] weicher Bodenschatten
- [ ] wirkt bei 100 % Größe rund und hochwertig, nicht flach
