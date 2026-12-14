# Setting und Stil

## Begriffe

| Begriff | Frage | Beispiel Bounty Bash |
| --- | --- | --- |
| `setting` (Schauplatz) | Wo spielt es, wer kommt vor, wie sieht es aus? | Piraten, Schiff, Inseln |
| `theme` (Thema) | Welche Idee, welches Gefühl steckt dahinter? | Abenteuer, Freiheit, Schatzjagd |
| `mechanics` (Spielmechaniken) | Was tut der Spieler? | sammeln, aufwerten, Automatikkampf, Arena |

Mechaniken bleiben, das Setting ist die Verkleidung. Der Kampf-Prototyp braucht noch kein Setting (Helden über Rollen: Tank, Schaden, Heiler, Unterstützer). Das Setting muss vor der ersten echten Grafik feststehen.

## Farbstil

Ziel: „klatschig-farbig“, kräftig, fröhlich, Fantasy.

- `saturated colors` (gesättigte Farben): kräftig, ohne Grauanteil, aber **nicht neon**
- `high-key`: insgesamt hell und sonnig, Dunkles nur für Schatten und Kontur
- `stylized cartoon`: runde, übertriebene Formen, große Köpfe, dicke Konturen
- `soft shading`: Verläufe und Lichtkanten, wirkt wie Spielzeug

Ausgangspunkt: `farm-idle/STYLE.md` (23-Farben-Palette, „satte Farben, nie grell-neon oder grau“), für Fantasy um Magie-Töne erweitern (Türkis, Violett, Gold).

## Fahrzeug: das „Schiff“-Prinzip

Kernidee von Bounty Bash: Die eigene Basis ist sichtbar und **wächst beim Aufwerten** → sichtbarer Status.

| Idee | Heldenplätze | Bewertung |
| --- | --- | --- |
| **Riesenschildkröte mit Panzer-Dorf** | Hütten, Türme auf dem Panzer | Favorit: verspielt, eigenständig |
| Magischer Zug | Waggons | technisch am einfachsten, Wachstum sehr sichtbar |
| Luftschiff, fliegende Insel | Decks, Inselteile | zu nah am Schiff |
| Laufendes Hexenhaus | Stockwerke | schräg, humorvoll |
| Reitdrache | Sättel | episch, Wachstum schwer zu zeigen |

## Schildkröten-Konzept (Entwurf)

```text
        ⚔  🏹  🔮              ← Helden auf Plattformen/Hütten
      ┌─┴───┴───┴─┐
     ╱  Panzer-Dorf  ╲          ← Upgrade: mehr Plattformen = mehr Plätze
  🐢══════════════════╗
  ─────────────────────────►    wandert durch Welten, Gegnerwellen von vorn
```

- Reise durch Welten (Wälder, Pilzsümpfe, Kristallhöhlen), läuft auch offline weiter.
- Panzer wächst: Floß mit 2 Plätzen → Dorf mit 5–6 Plätzen.
- Schildkröte als eigenes Wesen: Lebenspunkte, Fähigkeit (Panzer einziehen = Schild), seltene Arten (Lava, Kristall, Moos) als Whale-Anreiz.
- Nachteil: Laufanimation nötig (mehr Blender-Arbeit als Schiff oder Zug).
