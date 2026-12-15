# Pilotvideo „Überhypt oder unterschätzt?“

**Abgelegt (15.12.2026):** Felix hat dieses Vorhaben an den Nagel gehängt. Nicht weiterentwickeln und nicht als aktives Vorhaben vorschlagen; nur auf ausdrücklichen Wunsch von Felix wieder aufnehmen. Inhalt bleibt als Archiv erhalten.

Experiment: Wie weit kommt Claude (Claude Code mit lokalen Werkzeugen) bei der Produktion eines deutschen Aufklärungsvideos von rund 10 Minuten, im Stil des YouTube-Kanals Moon? Schwerpunkt ist die **Schnitt- und Editing-Technik**: Recherche, Bilder, Animationen, Ton, Montage. Das Ergebnis ist ein **interner, nicht veröffentlichter Pilot**. Am Ende steht eine Schlussanalyse mit den größten Lücken und Wegen, sie zu schließen.

Arbeitsmodus: Liefermodus bzw. Experiment (Felix hat Ziel und Rahmen vorgegeben, die Agenten haben eigenständig umgesetzt). Den detaillierten Verlauf und alle Entscheidungen enthält [`HANDOFF.md`](HANDOFF.md), die Belege zu jeder Zahl [`research/sources.md`](research/sources.md).

## Ergebnis

- **Video:** `out/pilot_final.mp4` (lokal, nicht im Repo): 10:10 min (610 s, 18.297 Frames), 1920×1080, 30 fps, H.264 + AAC 48 kHz Stereo; Lautheit −14,09 LUFS, True Peak −1,75 dBTP, LRA 3,5 LU (YouTube-Norm).
- **Inhalt:** 100 Beats in 5 Kapiteln plus Cold Open; 32 Bilder (10 lokal generiert, 22 Web-Funde, nur intern), 2 freie Commons-Bilder, 26 animierte Shot-Typen, 6 Musiktracks (Kevin MacLeod, CC BY 4.0), 7 synthetische SFX, Untertitel durchgehend.
- **Zeit:** ca. 2,5 h Wanduhrzeit (13.12.2026, 01:50–04:20) von einem Absatz Zielbeschreibung bis zum fertigen Endmix, davon ca. 28 min Modell-Download, 36 min Bildgenerierung und 15 min Render. Gearbeitet haben ein Hauptchat und vier Subagents (Schnitt, Assets, Push-Vorbereitung, Integration).
- **Ansicht:** `out/contact_sheet.jpg` (ein Frame alle 10 s).

## Pipeline

```text
 Recherche (Web, Rohdaten)            Skript                    Assets
 research/sources.md  ───────────▶  script/script.yaml  ───┬──▶ tools/tts.py ───────────▶ video/public/vo/*.wav
 research/data/*.csv                 (100 Beats: say, tts,  │    Piper + Aussprache-Lexikon      │
         │                            shots, sfx, music)    │                                    ▼
         │                                                  │    tools/qa_asr.py  ◀── Whisper hört zurück
         │                                                  │    (out/qa_asr.json, Score je Zeile)
         │                                                  ├──▶ tools/gen_images.py ─▶ video/public/ai/   (Z-Image-Turbo, lokal)
         │                                                  ├──▶ Websuche / tools/fetch_commons.py ─▶ ai/, commons/, credits.json
         │                                                  └──▶ tools/make_sfx.py ───▶ video/public/sfx/  (numpy, prozedural)
         ▼                                                                                        │
 tools/build_timeline.py  ◀──────────────────────────────────────────────────────────────────────┘
   misst Sprachdauer, verteilt Shots, Untertitel, Musik-Cues, Credits, Diagrammdaten
         │
         ▼
 video/src/timeline.json + video/src/data/*.json
         │
         ▼
 Remotion (React → Frames → H.264)     npm run render   ──▶ out/pilot.mp4
         │
         ▼
 tools/finalize.py   loudnorm 2 Durchgänge (−14 LUFS, ≤ −1,5 dBTP), Video kopiert
         │                                                  ──▶ out/pilot_final.mp4
         └──▶ Kontaktabzug (1 Frame / 10 s)                 ──▶ out/contact_sheet.jpg  (damit Claude das Video „sehen“ kann)
```

Prüfschleifen ohne eigene Sinne: **Whisper** ersetzt das Hören (Verständlichkeit je Zeile), **Stills und Kontaktabzüge** ersetzen das Ansehen, **ffprobe/loudnorm** ersetzen das Abhören der Lautstärke.

## Ordnerstruktur

```text
ki-video-pilot/
├── README.md              dieses Dokument (Ziel, Ablauf, Schlussanalyse)
├── HANDOFF.md             Übergabe zwischen den Agenten: Entscheidungen, Stand, Befunde
├── script/
│   ├── script.yaml        einzige Quelle für Ablauf, Text, Aussprache, Shots, SFX, Musik
│   └── image_prompts.yaml Prompts für die lokal generierten Bilder
├── research/
│   ├── sources.md         Faktencheck: jede Zahl mit Beleg (Primär-/Sekundärquelle)
│   └── data/              Rohdaten: Nasdaq (FRED), Nvidia (Yahoo), METR, ChatGPT-Nutzer
├── tools/                 Python-Werkzeuge (gemeinsame venv ../.venv)
│   ├── tts.py             Sprecher (Piper) mit Aussprache-Lexikon und Cache
│   ├── qa_asr.py          Whisper-Rückprüfung der Sprachdateien
│   ├── gen_images.py      lokale Bildgenerierung (mflux, Z-Image-Turbo)
│   ├── fetch_commons.py   Wikimedia-Commons-Suche mit Lizenzangaben
│   ├── make_sfx.py        Soundeffekte aus numpy, mit Kennzahlen statt Zuhören
│   ├── build_timeline.py  Skript + Audiolängen + Daten → timeline.json
│   └── finalize.py        Lautheit normalisieren + Kontaktabzug
├── video/                 Remotion-Projekt (Node)
│   ├── src/Pilot.tsx      Komposition: Beats → Shots, Untertitel, Overlays, Audio
│   ├── src/shots/         Shot-Typen (Headline, Stock, Nasdaq, Horizon, Kinetic, …)
│   ├── src/timeline.json  generiert, nicht von Hand bearbeiten
│   └── public/            vo/, music/, sfx/, ai/, commons/, credits.json
├── models/                Piper-Stimme (nicht versioniert)
└── out/                   Renderergebnisse, Stills, ASR-Berichte (nicht versioniert)
```

## Ausführung

Alle Befehle aus `ki-video-pilot/`; Python über die gemeinsame venv der Sandbox, Node in `video/`.

```bash
../.venv/bin/python tools/tts.py            # Sprachdateien (nur geänderte Zeilen)
../.venv/bin/python tools/qa_asr.py         # Whisper-Rückprüfung → out/qa_asr.json (~15–20 min auf CPU)
../.venv/bin/python tools/build_timeline.py # immer nach Änderungen an Skript, Stimme oder Bildern
cd video && npx remotion still src/index.ts Pilot ../out/stills/x.png --frame=300   # Einzelbild prüfen
cd video && npm run render                  # voller Render → out/pilot.mp4 (14,6 min auf M2, ≈ 48 ms/Frame)
../.venv/bin/python tools/finalize.py       # → out/pilot_final.mp4 + out/contact_sheet.jpg
```

Vorschau im Browser: `cd video && npm run studio`. Bilder nur bei Bedarf neu erzeugen (`tools/gen_images.py`, ca. 200 s pro Bild auf M2/24 GB).

## Werkzeuge und Lizenzen

| Bereich | Werkzeug / Material | Lizenz | Hinweis |
| --- | --- | --- | --- |
| Schnitt, Grafik | Remotion 4.0.549 (React → MP4) | Remotion License | kostenlos für Einzelpersonen und Firmen bis 3 Beschäftigte, sonst Firmenlizenz |
| Stimme | Piper 1.9.1, Stimme `de_DE-thorsten-high` | Piper GPL-3.0, Stimme CC0 | lokal; Edge-TTS bewusst nicht genutzt |
| Hörprüfung | faster-whisper 1.2.1, Modell `medium` | MIT | lokal, CPU |
| Bilder (generiert) | mflux 0.24.0, Modell Z-Image-Turbo | MIT / Apache 2.0 | 10 Bilder lokal erzeugt |
| Bilder (Web-Funde) | Bing-Bildersuche über Brave | **ungeklärt** | 22 Bilder, nur intern; in `credits.json` markiert, vor Veröffentlichung ersetzen |
| Fotos | Wikimedia Commons | CC BY 2.0, gemeinfrei | Altman-Foto, Perceptron; Credits im Abspann |
| Musik | Kevin MacLeod, incompetech.com (6 Stücke) | CC BY 4.0 | Namensnennung im Abspann |
| Soundeffekte | eigene, prozedural (numpy) | eigene | keine Fremdrechte |
| Daten | FRED (Nasdaq), Yahoo Finance (Nvidia), METR (CC BY 4.0), OpenAI-Angaben | je Quelle | Belege in `research/sources.md` |
| Endmix | ffmpeg 9.0.2 (loudnorm, ebur128) | LGPL/GPL | — |

Schlagzeilen werden typografisch nachgebaut (Medium, Datum, Originaltext), es werden keine fremden Video- oder Nachrichtenclips verwendet.

## Qualitätsprüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Technische Daten (ffprobe) | ✅ 1920×1080, 30 fps, 610 s, H.264 High, AAC 48 kHz Stereo |
| Lautheit (EBU R128, `tools/finalize.py`) | ✅ −14,09 LUFS, True Peak −1,75 dBTP |
| Kontaktabzug (61 Frames) | ✅ keine Platzhalter, Untertitel lesbar, einheitlicher Look; ⚠️ Abspann sehr klein und dicht; einige Zahlen im Raster mitten im Hochzählen (erwartet) |
| Stills je Shot-Typ (46 Stück) | ✅ 9 Layoutfehler gefunden und behoben (Überlappungen, abgeschnittene Achsen, Lesbarkeit) |
| Sprecher (Whisper-Rückprüfung, 93 Zeilen) | ✅ mittlere Übereinstimmung 0,94 → 0,95 nach Lexikon; ⚠️ Minimum bleibt 0,53 (Firmennamen in ch4-08) |
| Zahlenabgleich Grafik ↔ Sprecher | ✅ Nvidia-Diagramm nutzt die Tageswerte 239,24 $ / −47,5 % |
| TypeScript, Funktionslänge ≤ 25 Zeilen | ✅ `tsc` fehlerfrei, per Parser geprüft |
| **Nicht geprüft** | ❌ Abhören durch einen Menschen; Bewegung, Timing und Übergänge in voller Wiedergabe |

## Schlussanalyse

Grundlage: `HANDOFF.md` (Entscheidungen und Befunde aller Agenten), `research/sources.md`, `out/qa_asr*.json`, die Render- und Prüfwerte oben. Aufwandsangaben sind Schätzungen.

### Was Claude eigenständig gut geschafft hat

```text
 Ziel (1 Absatz von Felix)
   │
   ├─▶ Recherche + Faktencheck ── jede Zahl mit Beleg, Rohdaten selbst ausgewertet (FRED, Yahoo, METR)
   ├─▶ Skript ─────────────────── 10 min, 5 Kapitel, 100 Beats, Aussprache-Varianten, Shot-Liste
   ├─▶ Werkzeugkette ──────────── Piper, Whisper, mflux (≈ 30 GB), Remotion selbst installiert und verdrahtet
   ├─▶ Schnitt als Code ───────── 26 Shot-Typen, framegenaue Timeline aus den Audiolängen
   └─▶ Ersatz-Sinne ───────────── Whisper statt Ohr, Stills/Kontaktabzug statt Auge, loudnorm statt Pegelgefühl
```

- **Recherche mit Belegen:** Alle Kennzahlen stehen mit Primär- oder Sekundärquelle in `research/sources.md`; Kursverläufe wurden aus Rohdaten berechnet, nicht aus Artikeln übernommen. Widersprüche (z. B. Wochen- gegen Tageskurs bei Nvidia) wurden erkannt und vereinheitlicht.
- **Programmierbarer Schnitt:** Moons Stilmittel (rot unterstrichene Schlagzeilen mit Push-in, animierte Kurven auf Schwarz, große Zahlen, Ken Burns, Glitch-Übergänge, Wasserzeichen) sind als wiederverwendbare Remotion-Komponenten nachgebaut. Untertitel, SFX, Musik-Cues mit Überblendung und Anhebung in stillen Karten ergeben sich automatisch aus `script.yaml` und den gemessenen Sprachdauern; jede Skriptänderung ist nach einem Befehl synchron.
- **Geschlossene Prüfschleifen ohne eigene Sinne:** Whisper-Rückprüfung je Zeile mit A/B-Test der Schreibweisen, Stills und Kontaktabzüge, die Claude als Bild ansehen kann (so fielen der falsche Grabstein statt der Punch-Karikatur und das abgeschnittene „−47,5 %“ auf), Lautheitsmessung nach EBU R128, Kennzahlen statt Zuhören bei den SFX.
- **Fehlerdiagnose an der Werkzeugkette:** Speicherproblem von mflux (MLX-Cache 15–17 GB, Auslagerung) analysiert und auf 11 GB gesenkt; Cache-Logik so gebaut, dass nur betroffene Sprachzeilen neu entstehen; True-Peak-Überschwinger des AAC-Encoders erkannt und mit 0,5 dB Reserve abgefangen.
- **Arbeitsteilung mehrerer Agenten:** Skript, Schnitt, Assets und Integration liefen parallel; `HANDOFF.md` hielt Entscheidungen und Befunde über Kontextgrenzen hinweg fest.

### Größte Lücken und wie man sie schließt

| # | Lücke | Wirkung im Pilot | Lösungsweg | Aufwand |
| --- | --- | --- | --- | --- |
| 1 | **Nicht hören können** | Klang, Betonung, Satzmelodie, Musikauswahl und Mischverhältnis sind nur indirekt prüfbar. Whisper misst Verständlichkeit, nicht Klang, und „repariert“ per Sprachmodell: Ein einsilbiges „KI“ wurde nach „eine …“ trotzdem als „KI“ erkannt. Musik wurde nur über Katalog-Tags gewählt. | (a) Ein Mensch hört die 10 min einmal ab und notiert Zeitstempel. (b) Phonem-Erkennung (z. B. wav2vec2-Phonemmodell) gegen die Soll-Phoneme von espeak statt Wort-ASR, dazu ein MOS-Schätzer für Natürlichkeit. (c) Musik per Audio-Embedding (z. B. CLAP) zur Szenenbeschreibung auswählen. | (a) 30 min Mensch; (b) 1 Tag; (c) 0,5 Tag |
| 2 | **Video nicht direkt sehen** | Claude sieht nur Einzelbilder. Bewegung, Timing, Flackern und Übergänge bleiben ungeprüft; der Kontaktabzug zeigt 1 von 300 Frames. | Je Shot drei Frames (Anfang, Mitte, Ende) statt festem Raster; ffmpeg-Detektoren (`blackdetect`, `freezedetect`, `scdet`) automatisch auswerten; Text-Überlauf schon in Remotion prüfen (Bounding Boxes gegen den sicheren Bildbereich). | 0,5–1 Tag |
| 3 | **Keine eingebaute Bild- und Stimmgenerierung** | Stimme: Piper klingt hörbar synthetisch, Aussprache von Namen und Anglizismen unsicher. Bilder: Z-Image-Turbo auf M2/24 GB braucht ~200 s pro Bild bei 1024×576, 1080p ist praktisch unbrauchbar; deshalb nur 10 eigene Bilder, 22 Web-Funde (rechtlich nur intern), Stilbrüche und 8 Bilder unter 1600 px Breite. | Cloud-Dienste mit Freigabe und Budget: Bild-API für einheitlichen Stil in 1080p, Neural-TTS mit SSML und Aussprache-Lexikon. Alternativ stärkere lokale GPU oder vorquantisierte Gewichte. | 0,5 Tag Integration plus Freigabe; laufende Kosten je Video (Preise vor Nutzung prüfen) |
| 4 | **Keine Stock- und News-Clips** | Das Video besteht aus Stills, Grafiken und Typografie. Moons Stil lebt stark von Interview- und Nachrichtenausschnitten; die fallen ohne Fair Use (in DE gilt nur das enge Zitatrecht, § 51 UrhG) weg. Pexels/Pixabay brauchen API-Schlüssel. | Kostenlose Pexels-/Pixabay-Schlüssel freigeben und einen Fetcher wie `fetch_commons.py` bauen; lizenzierte News-Footage (teuer) oder eigene Bildschirmaufnahmen; KI-Videogenerierung in der Cloud für Füllmaterial. | Stock-Video 2–4 h; News-Footage: Lizenzkosten und rechtliche Prüfung |
| 5 | **Aussprache** | Piper sprach „KI“ einsilbig, „Hype“ wie „Hüppe“, „Cisco“ als „Kisko“. Ein Lexikon mit 14 Regeln (z. B. KI → „Ka-I“, Hype → „Haip“) hob die mittlere ASR-Übereinstimmung nur von 0,94 auf 0,95; das Minimum bleibt 0,53 (Firmennamen „Pets.com, Webvan, eToys“). Ob die Ersatzschreibweisen natürlich klingen, kann Whisper nicht beurteilen. | Phoneme direkt vorgeben statt Schreibweisen zu raten (Piper akzeptiert Roh-Phoneme in `[[ … ]]`-Blöcken, z. B. `[[ kˈɑː ˈiː ]]`); A/B-Test mit mehreren Samples automatisieren; bessere Stimme (Cloud-TTS mit Lexikon oder lokales Modell wie F5-/XTTS mit deutscher Stimme). | Phoneme 2–4 h; Stimmwechsel 0,5–1 Tag |
| 6 | **Rate Limits und Bot-Schutz** | Wikimedia drosselte Downloads (HTTP 429, Retry-After 600 s), Google zeigte nur ein CAPTCHA (nicht umgangen), Stooq blockiert per JS-Challenge, die YouTube-Transkript-API verlangt Tokens. | Offizielle APIs mit Schlüssel und ordentlichem User-Agent, Downloads früh und gebündelt starten, Backoff und Cache; Datenquellen mit freiem CSV-Export bevorzugen (FRED hat funktioniert). | 2–4 h, vor allem Wartezeit |
| 7 | **Rechenzeiten** | Modell-Download 27,5 min; Bilder ~200 s pro Stück (10 Bilder ≈ 36 min); voller Render 14,6 min; Whisper-Prüfung aller Zeilen ~15–20 min auf CPU; TTS nur 2 min. Jede Korrekturschleife am Endvideo kostet damit mindestens 15 min, und der Pilot lief am Ende in das 5-Stunden-Nutzungslimit des Accounts. | Render: Remotion-Parallelität abstimmen oder in der Cloud rendern (Remotion Lambda); Whisper auf GPU/MPS oder nur geänderte Zeilen prüfen (Teilmodus von `qa_asr.py` ist umgesetzt); Bildgenerierung auslagern. | 2 h bis 1 Tag |
| 8 | **Schnitttempo** | Mittlere Shotlänge 5,5 s (Median 5,0 s) statt der Moon-typischen 1,5–3 s; das Video wirkt ruhiger als die Vorlage. Mehr Schnitte bräuchten deutlich mehr Bildmaterial, also wieder Lücke 3 und 4. | Pro Satz 2–3 Shots planen; `build_timeline.py` warnt bei Shots über 3,5 s; Material aus Stock-Video und Bild-API. | 2–4 h Skript plus Material |
| 9 | **Faktenstand und Gedächtnis** | Ereignisse von 2026 liegen nahe am Wissensstand des Modells und müssen per Websuche belegt werden; einzelne Punkte sind noch offen (Amazon −94 % aus dem Gedächtnis, Wortlaut zweier Zitate, siehe `research/sources.md`). | Vor einer Veröffentlichung jede Zahl gegen Primärdaten prüfen; offene Punkte als Checkliste abarbeiten. | 1–2 h |

### Fazit

**Technisch genügt das Ergebnis als Pilot.** Aus einem Absatz Zielbeschreibung entstand ohne manuellen Schnitt ein 10-minütiges 1080p-Video mit belegten Fakten, durchgehendem Look, animierten Datengrafiken, Untertiteln, Musik und normgerechter Lautheit. Die Stärke von Claude liegt in Recherche, Struktur und **Schnitt als Code**: Jede Änderung am Skript ist mit einem Befehl im Video.

Die Grenzen liegen bei den **Sinnen** (nicht hören, Bewegung nicht sehen), beim **Material** (keine Clips, langsame lokale Bildgenerierung, Web-Funde nur intern) und bei der **Stimme**. Deshalb wirkt das Video ruhiger und synthetischer als Moons Vorlage.

Für eine Serie in dieser Reihenfolge angehen: (1) bessere Stimme per Cloud-TTS mit Aussprache-Lexikon, (2) Stock-Video- und Bild-API für mehr und einheitlicheres Material und kürzere Shots, (3) ein menschlicher Abhör- und Sichtdurchgang von 30 min pro Video. Die Rolle des Menschen verschiebt sich damit vom Produzieren zum Freigeben und Abhören.
