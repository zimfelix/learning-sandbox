# Übergabe: Pilotvideo „Überhypt oder unterschätzt?“ (Stand 13.12.2026)

**Abgelegt (15.12.2026):** Felix hat dieses Vorhaben an den Nagel gehängt. Nicht weiterentwickeln und nicht als aktives Vorhaben vorschlagen; nur auf ausdrücklichen Wunsch von Felix wieder aufnehmen. Inhalt bleibt als Archiv erhalten.

Gemeinsame Grundlage für alle Agenten, die an diesem Vorhaben weiterarbeiten.

## Start
- Projekt: `~/Code/learning-sandbox/ki-video-pilot/` (Unterordner der Learning Sandbox, kein eigenes Git-Repo).
- Zuerst lesen: `~/Code/learning-sandbox/AGENTS.md` (Sandbox-Regeln), dann diese Datei, dann `script/script.yaml`.
- Python: gemeinsame venv `~/Code/learning-sandbox/.venv` (Python 3.14; piper-tts, mflux, faster-whisper, pyyaml, requests, pillow, numpy sind installiert). Aufruf: `../.venv/bin/python tools/<x>.py` aus dem Projektordner.
- Node: Remotion 4.0.549 in `video/` installiert (`video/package.json`, `node_modules`).

## Ziel (von Felix)
Pilotprojekt: deutsches Aufklärungsvideo, stark mit Claude produziert, um die **Möglichkeiten und Grenzen** zu testen.
Thema: Ist KI im Tech-Bereich over- oder underhyped? Ziel: ca. **10 Minuten**, sehr hohe Qualität, abwechslungsreich, Stil wie der YouTube-Kanal Moon (@Moon-Real).
Hauptfokus: die **Schnitt-/Editing-Technik** (Bilder, Animationen, Videos recherchieren, zusammenfügen und schneiden). Am Ende: **Schlussanalyse** mit den größten Lücken und Wegen, sie zu schließen.
Stimme: beliebige TTS; Claude hat keine eingebaute TTS-API, deshalb lokal Piper.

## Entscheidungen (nicht neu aufrollen)
- Arbeitsmodus: Liefermodus/Experiment (Felix hat per /goal Autonomie gegeben, auch für die Installation benötigter Tools).
- Schnitt mit **Remotion** (React → MP4): programmierbare Motion Graphics und präzises Timing. Python-Tools für Assets, TTS und Timeline.
- Stimme: **Piper `de_DE-thorsten-high`** (lokal, CC0), `length_scale 1.06`. Keine Cloud-TTS ohne Freigabe (Sandbox-Regel: keine Anbieterzugänge/Kosten ohne Auftrag). Edge-TTS wurde bewusst nicht genutzt (inoffizielle Nutzung eines Microsoft-Dienstes).
- Bilder: lokale Generierung mit **mflux `mflux-generate-z-image-turbo`** (Apache 2.0) auf M2/24 GB; echte Fotos nur frei lizenziert (Wikimedia Commons) mit Credits.
- Musik: Kevin MacLeod (incompetech.com, **CC BY 4.0**, Namensnennung im Abspann). Auswahl über die Katalog-Tags („feel“), weil Claude nicht hören kann.
- Keine urheberrechtlich geschützten Clips (keine YouTube-/News-Clips). Headlines werden typografisch nachgebaut, mit Medium und Datum. Echte Schlagzeilentexte sind im Skript.
- Kein Bezug zu Anthropic (IPO usw.) im Video, um Neutralität zu wahren (das Video wird mit Claude gemacht).
- Deutsche Zahlwörter: englisch trillion = deutsch **Billion**. Zahlen in `tts` ausschreiben; englische Namen werden lautschriftlich eingedeutscht (z. B. „Open Ei Ei“).
- Sandbox-Regeln: Funktionen höchstens 25 Zeilen; kein Commit/Push ohne Auftrag; nur im Ordner `ki-video-pilot/` arbeiten.

## Stilvorgaben (Analyse von Moons neuestem Video „I Exposed The Ai Takeover“, 39:46)
- Schnitt alle **1,5–3 s**; harte Schnitte, gelegentlich Glitch/Flash.
- Zeitungs- und Web-Headlines mit **roter Unterstreichung** und langsamer Kamerafahrt (Push-in), Papiertextur und Vignette.
- Animierte Datengrafiken auf Schwarz (Timeline mit Punkt „WE'RE HERE“, rote Kurven), große Zahlen, Fortschrittsringe.
- KI-generierte, filmische Illustrationen (z. B. dunkler Raum, Silhouette vor Beweiswand), Schwarz-Weiß-/entsättigtes Grading, Ken-Burns-Bewegung auf allem.
- Kleines Wasserzeichen oben rechts („MOON“ → bei uns „KI·PILOT“).

## Stand (erledigt)
- `script/script.yaml`: 95 Beats in 5 Kapiteln plus Cold Open, Titel und Abspann. Felder: `say`, `tts`, `shots[]` (type + props, `w` = Gewicht), `sfx`, `pause`, `dur` für stille Karten; dazu `music`-Cues. **Das Skript ist die einzige Quelle für Ablauf und Shot-Typen.**
- `tools/tts.py`: 93 Sprachdateien in `video/public/vo/<beat-id>.wav` (22,05 kHz mono, 9,2 min). Neu erzeugen: `../.venv/bin/python tools/tts.py` (mit Cache).
- `tools/qa_asr.py`: Whisper-Rückprüfung → `out/qa_asr.json`.
- `tools/fetch_commons.py`: Commons-Suche und -Download → `video/public/commons/`, Credits in `video/public/credits.json`. Vorhanden: `altman.jpg` (CC BY 2.0), `railway_juggernaut.jpg` (CC BY 2.0, Inhalt noch nicht geprüft). **Fehlt: `perceptron.jpg`** (HTTP 429 von upload.wikimedia.org; später erneut versuchen, Datei: `File:Mark I Perceptron, Figure 2 of operator's manual.png`).
- Musik in `video/public/music/`: dark_fog (239 s), crypto (204 s), ossuary_air (250 s), rising_tide (277 s), long_note_four (600 s), floating_cities (184 s).
- Daten in `research/data/`: `nasdaq_composite_fred.csv` (täglich 1971–11.12.2026), `nvda_weekly_yahoo.csv` (Wochenschluss 12/2022–12/2026), `metr_th11_sota.csv` (CC BY 4.0, METR), `chatgpt_weekly_users.csv`.
- Kennzahlen: Nasdaq-Hoch 10.3.2000 = 5048,62, Tief 9.10.2002 = 1114,11 (−77,9 %), altes Hoch erst am 23.4.2015 wieder erreicht; Netscape-IPO 9.8.1995 = 1005,1. Nvidia: Tageshoch 6.10.2026 = 239,24 $, 20.11.2026 = 125,53 $ (−47,5 %, −2,7 Bio. $). Nasdaq 2026: Hoch 6.10. = 27.599,89, 11.12. = 23.587,96.

## Läuft beim Übergabezeitpunkt
- Download des Z-Image-Turbo-Modells mit Testbild `assets/ai/test_datacenter.png` (Prozess `mflux-generate-z-image-turbo`, prüfen mit `pgrep -f mflux-generate`). Erst danach weitere Bilder erzeugen, keinen zweiten Download starten.
- Whisper-Prüfung (`tools/qa_asr.py`) → `out/qa_asr.json`.

## Grenzen, die schon aufgefallen sind (für die Schlussanalyse sammeln)
- Claude kann Audio nicht hören → Ersatz: Whisper-Rückprüfung (Verständlichkeit, nicht Klangqualität/Betonung); Musik nur per Metadaten auswählbar.
- Claude kann Videos nicht ansehen → Ersatz: Kontaktabzüge (Frames als Raster) per Browser-Canvas bzw. `remotion still`.
- Keine Bildgenerierung in Claude selbst → lokales Diffusionsmodell nötig (~30 GB Download).
- Stock-/News-Footage: Pexels/Pixabay brauchen API-Schlüssel (Freigabe nötig), Stooq blockiert per JS-Challenge, Wikimedia drosselt Downloads (429). Ohne Fair Use (DE) fallen Moons Interview- und News-Clips weg.
- YouTube-Transkript-API verlangt inzwischen Tokens.

## Abschluss-Check
- `out/pilot.mp4` 1920×1080, 30 fps, ca. 10 min; Kontaktabzug geprüft; Lautheit um −14 LUFS; Credits im Abspann.
- `README.md` des Vorhabens mit Ablauf, Ausführung und **Schlussanalyse** (Lücken + Lösungen); Zeile in `~/Code/learning-sandbox/README.md`.

## Nachtrag: ASR-Befund (out/qa_asr.json) → Aussprache-Lexikon nötig (Integrationsschritt)
Whisper hat systematische Aussprachefehler von Piper erkannt (niedrigste Scores):
- „KI“ wird als eine Silbe gesprochen (gehört: „Kali“, „KPIOT“ statt „KI-Pilotprojekte“) → überall „Ka-I“ sprechen lassen.
- „Hype“/„überhypt“ → gehört „Hüppe“/„überhaupt“ → „Haip“/„überhaipt“.
- „Cisco“ → „Caseco“ → „Sisko“; „Netscape“ → „Netzkerpe“ → „Nett-skejp“; „Branche“ → „Bräuche“ → „Bransche“; „verfünffachte“ prüfen.
Umsetzung: in tools/tts.py ein Lexikon (Regex-Ersetzungen auf den gesprochenen Text, Wortgrenzen beachten) statt jede Zeile einzeln zu ändern; danach tts.py → qa_asr.py → build_timeline.py neu laufen lassen und die Scores vergleichen. Den Befund in der Schlussanalyse als Lücke plus Lösung aufführen (ASR-Rückprüfung als automatischer Qualitätscheck).

## Nachtrag: Schnitt-Paket fertig (Agent A) – offene Punkte für die Integration
- Remotion-Komposition „Pilot“ steht: alle 26 Shot-Typen, `tools/build_timeline.py` → `video/src/timeline.json` + `video/src/data/*.json` (bewusst in src/, per Import). tsc fehlerfrei, 46 Stills in `out/stills/` geprüft, Testrender `out/test_30s.mp4` ok.
- Timeline ist statisch: nach neuen Bildern, Stimmen oder Skriptänderungen immer zuerst `../.venv/bin/python tools/build_timeline.py`.
- Renderzeit: ca. 50 ms/Frame bei halber Auflösung; voller Render (≈18.264 Frames, 1080p) geschätzt 30–45 min, nicht gemessen. Nicht parallel zur Bildgenerierung rendern.
- Lautheit: erste 30 s bei −17 LUFS → im Endmix auf ca. −14 LUFS normalisieren (z. B. ffmpeg loudnorm, zwei Durchgänge, Video kopieren).
- Zahlenabgleich: Das Aktiendiagramm nutzt Wochenschlüsse (Hoch 233,9 $, −46 %), Sprecher und Ticker das Tageshoch (239,24 $, −47,5 %). Vereinheitlichen: Tageswerte 6.10.2026 = 239,24 $ und 20.11.2026 = 125,53 $ als exakte Punkte in die Nvidia-Daten einfügen und annotieren.
- railway_juggernaut.jpg zeigt einen Grabstein, keine Punch-Karikatur → Asset-Agent ersetzt das Bild oder passt die Caption in ch4-02 an; prüfen.
- Zeichen ≈ ≠ → ✓ fehlen in den Google-Fonts-Subsets; der Fallback sieht sauber aus, im Kontaktabzug kontrollieren.

## Nachtrag: Entscheidung von Felix (13.12.2026, ca. 03:40)
- Restliche Bilder nicht mehr generieren, sondern per Websuche (Google-Bilder via Sitegeist/Brave) beschaffen, um Zeit zu sparen. Web-Funde sind nur für diesen **internen, nicht veröffentlichten** Pilot bestimmt und stehen in credits.json als „Web-Fund – nur intern, vor Veröffentlichung ersetzen“.
- Ziel bleibt: prüfen, ob das Video technisch als Pilot genügt, ohne lange Wartezeiten.

## Nachtrag: Asset-Paket fertig (Agent B) – Befunde für die Schlussanalyse
- 32 Bilder: 10 lokal generiert (Z-Image-Turbo, 1024×576, 8 Schritte), 22 Web-Funde (Bing in Brave/Sitegeist, Google zeigte nur eine CAPTCHA-Seite). 7 SFX prozedural (48 kHz, −3 dBFS). perceptron.jpg (gemeinfrei) und die Punch-Karikatur „The Railway Juggernaut of 1845“ (Web-Fund) sind vorhanden.
- Bildgenerierung auf M2/24 GB: ~200 s pro Bild bei 1024×576, 349 s bei 1280×720, 1920×1088 praktisch nicht nutzbar (> 11 min). Ursache: mflux lädt bf16 und quantisiert danach, der MLX-Cache hält 15–17 GB, das System lagert aus. Abhilfe in tools/gen_images.py: mx.set_cache_limit(1 GiB), Gewichte sofort auswerten, clear_cache() → 11 GB; Modell einmal laden (Python-API statt CLI). Lösung für hohe Qualität: stärkere GPU, Cloud-Bild-API oder vorquantisierte Gewichte.
- Hürden: Google-CAPTCHA (nicht umgangen), Wikimedia-Uploads mit hartnäckigem 429 (Retry-After 600), utm-Parameter lösten 429 aus.
- Qualitätsmängel: Stilbrüche (office_phone_ai hell, robot_laundry Pressefoto), historische Ungenauigkeiten (railway_panic mit Pseudo-Schrift, railway_1840s eher 1825, railway_viaduct US-Viadukt), 8 Bilder unter 1600 px Breite. Vor einer Veröffentlichung alle Web-Funde ersetzen (credits.json-Markierung).

## Nachtrag: Git (Hauptchat)
- Lokal committet, noch nicht gepusht: 6999bf3 (Recherche, Quellen, Skript, .gitignore), 15fb94c (Asset-Tools, credits.json, freie Commons-Bilder). Repo zimfelix/learning-sandbox ist ÖFFENTLICH.
- Kursdaten (Nasdaq-/Nvidia-CSV und daraus abgeleitete src/data/nasdaq.json, nvda.json) sind per .gitignore ausgeschlossen → README muss erklären, wie man sie neu lädt.
- Rest (Remotion, tts/qa/build_timeline/finalize, README, Root-README) wird nach Abschluss der Integration vom Hauptchat committet und dann gepusht (Felix' Freigabe: erst wenn die Hauptaufgabe fertig ist). Integrations-Agent committet NICHT.
