"""Timeline für Remotion bauen: Skript + Sprachdateien + Daten → JSON in Frames.

  ../.venv/bin/python tools/build_timeline.py

Liest script/script.yaml, misst video/public/vo/<beat-id>.wav und schreibt
  video/src/timeline.json   Ablauf (Beats, Shots, Untertitel, SFX, Musik, Credits)
  video/src/data/*.json     kompakte Diagrammdaten aus research/data/*.csv
Fehlende Bild- und Audiodateien bekommen missing: true (Remotion zeigt dann einen Platzhalter).
Nach neuen Bildern, Sprachdateien oder Skriptänderungen erneut ausführen.
"""

import csv
import json
import math
import re
import subprocess
import sys
import wave
from datetime import date, timedelta
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "script" / "script.yaml"
PUBLIC = ROOT / "video" / "public"
SRC = ROOT / "video" / "src"
RESEARCH = ROOT / "research" / "data"

DEFAULT_PAUSE = 0.35  # Sekunden Stille nach jedem Satz
LINE_CHARS = 42  # Zeichen pro Untertitelzeile (höchstens zwei Zeilen je Untertitel)
CHARS_PER_SECOND = 14  # Schätzung, falls eine Sprachdatei fehlt
MUSIC_XFADE = 1.5  # Sekunden Überblendung zwischen zwei Musik-Cues (auch Ein-/Ausblenden)
MUSIC_END_FADE = 3.0  # Ausblenden am Videoende
SILENT_BOOST = 1.8  # Musik lauter während stiller Karten (title, chapter, end)
MUSIC_TITLES = {
    "dark_fog": "Dark Fog", "crypto": "Crypto", "ossuary_air": "Ossuary 6 - Air",
    "rising_tide": "Rising Tide", "long_note_four": "Long Note Four", "floating_cities": "Floating Cities"}
DEFAULT_SOURCES = {  # Quellen für Shot-Typen, deren Daten fest im Diagramm stecken
    "nasdaq": "FRED: NASDAQ Composite Index (NASDAQCOM)",
    "horizon": "METR Time Horizon 1.1 (CC BY 4.0)",
    "users": "OpenAI-Angaben · Axios · TechCrunch",
    "rct": "METR, Juli 2025", "metr": "METR, Juli 2025"}
NASDAQ_KEEP = {"1995-08-09", "2000-03-10", "2002-10-09", "2015-04-23"}  # Stichtage trotz Ausdünnung
NVDA_EXACT = {"2026-10-06": 239.24, "2026-11-20": 125.53}  # Tagesschlusskurse wie Sprecher und Ticker
IGNORED_SOURCES = ("Rechenbeispiel", "historische Kursdaten", "Umrechnung")
ASSET_FLAGS = {"src": "missing", "img": "imgMissing"}  # Props mit Dateipfad → Markierung


def exists(rel: str) -> bool:
    return (PUBLIC / rel).is_file()


def audio_ref(rel: str) -> dict:
    return {"src": rel, "missing": not exists(rel)}


def wav_seconds(path: Path) -> float:
    with wave.open(str(path), "rb") as wav_file:
        return wav_file.getnframes() / wav_file.getframerate()


def media_seconds(path: Path) -> float | None:
    """Länge einer beliebigen Audiodatei per ffprobe (z. B. MP3); None, wenn sie fehlt."""
    if not path.is_file():
        return None
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]
    return float(subprocess.run(cmd, capture_output=True, text=True, check=True).stdout.strip())


def split_frames(total: int, weights: list[float]) -> list[tuple[int, int]]:
    """total Frames nach Gewichten aufteilen; kumulativ gerundet, damit die Summe exakt stimmt."""
    whole = sum(weights) or 1
    bounds = [round(total * sum(weights[:i]) / whole) for i in range(len(weights) + 1)]
    return [(start, end - start) for start, end in zip(bounds, bounds[1:])]


# ── Untertitel ──────────────────────────────────────────────────────────────


def sentences(text: str) -> list[str]:
    """In Sätze teilen, aber nicht nach Ordnungszahlen wie „6. Oktober“."""
    return [s for s in re.split(r"(?<=[^\d\s][.!?])\s+", text.strip()) if s]


def wrap(words: list[str], width: int = LINE_CHARS) -> list[str]:
    """Wörter gierig in Zeilen von höchstens width Zeichen packen."""
    lines, current = [], ""
    for word in words:
        if current and len(current) + 1 + len(word) > width:
            lines.append(current)
            current = word
        else:
            current = f"{current} {word}".strip()
    return lines + [current] if current else lines


def split_even(words: list[str], parts: int) -> list[list[str]]:
    """Wörter in parts Gruppen mit ungefähr gleicher Zeichenzahl teilen."""
    total = sum(len(w) + 1 for w in words)
    groups, current, seen = [], [], 0
    for word in words:
        current.append(word)
        seen += len(word) + 1
        if len(groups) < parts - 1 and seen >= total * (len(groups) + 1) / parts:
            groups.append(current)
            current = []
    return groups + [current] if current else groups


def two_lines(words: list[str]) -> list[str]:
    """Eine Zeile, wenn sie passt; sonst zwei möglichst gleich lange Zeilen."""
    if len(" ".join(words)) <= LINE_CHARS or len(words) < 2:
        return [" ".join(words)]
    def longest(i: int) -> int:
        return max(len(" ".join(words[:i])), len(" ".join(words[i:])))
    cut = min(range(1, len(words)), key=longest)
    return [" ".join(words[:cut]), " ".join(words[cut:])]


def chunk_sentence(sentence: str) -> list[list[str]]:
    """Satz in Untertitel mit höchstens zwei Zeilen à ca. LINE_CHARS Zeichen teilen."""
    words = sentence.split()
    parts = max(1, math.ceil(len(wrap(words)) / 2))
    while True:
        groups = split_even(words, parts)
        if all(len(wrap(g)) <= 2 for g in groups) or parts >= len(words):
            return [two_lines(g) for g in groups]
        parts += 1


def build_subs(text: str, speech: int) -> list[dict]:
    """Untertitel mit Zeiten proportional zur Zeichenzahl innerhalb der Sprechdauer."""
    chunks = [c for s in sentences(text) for c in chunk_sentence(s)]
    weights = [sum(len(line) for line in c) for c in chunks]
    timed = split_frames(speech, weights)
    return [{"from": start, "dur": dur, "lines": c} for c, (start, dur) in zip(chunks, timed)]


# ── Beats und Shots ─────────────────────────────────────────────────────────


def beat_timing(beat: dict, fps: int) -> tuple[int, int]:
    """(Gesamtdauer, Sprechdauer) eines Beats in Frames."""
    if "say" not in beat:
        return round(beat["dur"] * fps), 0
    vo = PUBLIC / "vo" / f"{beat['id']}.wav"
    speech = wav_seconds(vo) if vo.is_file() else len(beat["say"]) / CHARS_PER_SECOND
    return round((speech + beat.get("pause", DEFAULT_PAUSE)) * fps), round(speech * fps)


def shot_props(shot: dict) -> dict:
    """Props eines Shots: Standardquelle ergänzen, fehlende Dateien markieren."""
    props = {k: v for k, v in shot.items() if k not in ("type", "w")}
    if shot["type"] in DEFAULT_SOURCES:
        props.setdefault("source", DEFAULT_SOURCES[shot["type"]])
    flags = {flag: True for key, flag in ASSET_FLAGS.items() if key in props and not exists(props[key])}
    return props | flags


def build_shots(shots: list[dict], total: int) -> list[dict]:
    timed = split_frames(total, [s.get("w", 1) for s in shots])
    return [{"type": s["type"], "from": start, "dur": dur, "props": shot_props(s)} for s, (start, dur) in zip(shots, timed)]


def build_sfx(beat: dict) -> list[dict]:
    names = beat.get("sfx") or []
    names = [names] if isinstance(names, str) else names
    return [{"from": 0, **audio_ref(f"sfx/{name}.wav")} for name in names]


def build_beat(beat: dict, start: int, fps: int) -> dict:
    total, speech = beat_timing(beat, fps)
    spoken = "say" in beat
    return {
        "id": beat["id"], "from": start, "dur": total, "silent": not spoken,
        "vo": audio_ref(f"vo/{beat['id']}.wav") if spoken else None,
        "shots": build_shots(beat["shots"], total), "sfx": build_sfx(beat),
        "subs": build_subs(beat["say"], speech) if spoken else []}


def link_continuations(beats: list[dict]) -> None:
    """Aufeinanderfolgende horizon-Shots: der zweite zeichnet ab dem Ende des ersten weiter."""
    for previous, beat in zip(beats, beats[1:]):
        last, first = previous["shots"][-1], beat["shots"][0]
        if last["type"] == first["type"] == "horizon":
            first["props"]["prevUntil"] = last["props"]["until"]


def build_beats(raw: list[dict], fps: int) -> list[dict]:
    beats, start = [], 0
    for beat in raw:
        beats.append(build_beat(beat, start, fps))
        start += beats[-1]["dur"]
    link_continuations(beats)
    return beats


# ── Musik ───────────────────────────────────────────────────────────────────


def music_cue(cue: dict, start: int, end: int, fps: int, last: bool) -> dict:
    seconds = media_seconds(PUBLIC / cue["src"])
    stem = Path(cue["src"]).stem
    return {
        **audio_ref(cue["src"]), "from": start, "dur": end - start, "vol": cue.get("vol", 0.2),
        "fadeIn": round(MUSIC_XFADE * fps), "fadeOut": round((MUSIC_END_FADE if last else MUSIC_XFADE) * fps),
        "loop": bool(seconds) and seconds * fps < end - start, "title": MUSIC_TITLES.get(stem, stem)}


def build_music(cues: list[dict], beats: list[dict], total: int, fps: int) -> list[dict]:
    """Jeder Cue läuft vom Beat in at bis 1,5 s nach dem Start des nächsten Cues (Überblendung)."""
    starts = {b["id"]: b["from"] for b in beats}
    ends = [starts[c["at"]] + round(MUSIC_XFADE * fps) for c in cues[1:]] + [total]
    last = len(cues) - 1
    return [music_cue(c, starts[c["at"]], end, fps, i == last) for i, (c, end) in enumerate(zip(cues, ends))]


def music_boost(beats: list[dict]) -> dict:
    ranges = [[b["from"], b["from"] + b["dur"]] for b in beats if b["silent"]]
    return {"factor": SILENT_BOOST, "ranges": ranges}


# ── Credits ─────────────────────────────────────────────────────────────────


def clean_title(title: str) -> str:
    """„File:Name (123).jpg“ → „Name“."""
    title = re.sub(r"^File:|\.\w+$", "", title)
    return re.sub(r"\s*\(\d{6,}\)$", "", title).strip()


def source_names(text: str) -> list[str]:
    """„Quartz / CNN“, „Klarna, 2024“ → einzelne Quellennamen ohne Datum und Zusatz."""
    parts = re.split(r" · | / |; | via ", text)
    names = [re.sub(r",.*$|\s*\((?!CC)[^)]*\)$", "", p).strip() for p in parts]
    return [n for n in names if n and not n.startswith(IGNORED_SOURCES)]


def collect_sources(beats: list[dict]) -> list[str]:
    found = []
    for shot in (s for b in beats for s in b["shots"]):
        props = shot["props"]
        if shot["type"] == "headline":
            found.append(props["outlet"].title() if props["outlet"].isupper() else props["outlet"])
        found += source_names(props.get("source", ""))
    return list(dict.fromkeys(found))


def build_credits(beats: list[dict], music: list[dict]) -> dict:
    path = PUBLIC / "credits.json"
    raw = json.loads(path.read_text()) if path.is_file() else {}
    images = [{"file": f, **info, "title": clean_title(info.get("title", f))} for f, info in raw.items() if exists(f)]
    tracks = [{"title": t, "author": "Kevin MacLeod", "license": "CC BY 4.0", "url": "incompetech.com"}
              for t in dict.fromkeys(m["title"] for m in music)]
    return {"images": images, "music": tracks, "sources": collect_sources(beats)}


# ── Diagrammdaten ───────────────────────────────────────────────────────────


def read_rows(name: str) -> list[dict]:
    with (RESEARCH / name).open(newline="") as file:
        return list(csv.DictReader(file))


def thin_weekly(rows: list[tuple[str, float]], keep: set[str]) -> list[tuple[str, float]]:
    """Letzten Handelstag jeder Kalenderwoche behalten, dazu die Stichtage aus keep."""
    last = {}
    for day, value in rows:
        last[date.fromisoformat(day).isocalendar()[:2]] = (day, value)
    return sorted(set(last.values()) | {r for r in rows if r[0] in keep})


def nasdaq_series() -> list[tuple[str, float]]:
    rows = read_rows("nasdaq_composite_fred.csv")
    valid = [(r["observation_date"], round(float(r["NASDAQCOM"]), 2)) for r in rows if r["NASDAQCOM"].strip() not in ("", ".")]
    return thin_weekly(valid, NASDAQ_KEEP)


def nvda_series() -> list[list]:
    """Wochenschlüsse auf den Freitag legen (Yahoo datiert sie auf den Montag), exakte Tageswerte ergänzen."""
    points = {}
    for row in read_rows("nvda_weekly_yahoo.csv"):
        day = date.fromisoformat(row["week"])
        day += timedelta(days=4) if day.weekday() == 0 else timedelta()
        points[day.isoformat()] = float(row["close_usd"])
    return [[day, value] for day, value in sorted((points | NVDA_EXACT).items())]


def chart_data() -> dict[str, list]:
    return {
        "nvda": nvda_series(),
        "nasdaq": [list(p) for p in nasdaq_series()],
        "metr": [{"model": r["model"], "date": r["release_date"], "minutes": float(r["p50_minutes"])} for r in read_rows("metr_th11_sota.csv")],
        "users": [{"date": r["date"], "users": int(r["weekly_users_millions"]), "note": r["note"]} for r in read_rows("chatgpt_weekly_users.csv")]}


def write_data() -> None:
    out = SRC / "data"
    out.mkdir(parents=True, exist_ok=True)
    for name, data in chart_data().items():
        (out / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))


# ── Hauptprogramm ───────────────────────────────────────────────────────────


def missing_assets(timeline: dict) -> list[str]:
    beats = timeline["beats"]
    refs = [b["vo"] for b in beats if b["vo"]] + [s for b in beats for s in b["sfx"]] + timeline["music"]
    files = [r["src"] for r in refs if r["missing"]]
    for props in (s["props"] for b in beats for s in b["shots"]):
        files += [props[key] for key, flag in ASSET_FLAGS.items() if props.get(flag)]
    return sorted(set(files))


def build_timeline(script: dict) -> dict:
    meta = script["meta"]
    fps = meta["fps"]
    beats = build_beats(script["beats"], fps)
    total = beats[-1]["from"] + beats[-1]["dur"]
    music = build_music(script["music"], beats, total, fps)
    return {
        "fps": fps, "width": meta["width"], "height": meta["height"], "durationInFrames": total,
        "meta": {"title": meta["title"], "subtitle": meta["subtitle"]},
        "beats": beats, "music": music, "musicBoost": music_boost(beats), "credits": build_credits(beats, music)}


def main() -> None:
    timeline = build_timeline(yaml.safe_load(SCRIPT.read_text()))
    write_data()
    (SRC / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1))
    missing = missing_assets(timeline)
    minutes, seconds = divmod(timeline["durationInFrames"] / timeline["fps"], 60)
    print(f"{len(timeline['beats'])} Beats, {timeline['durationInFrames']} Frames ({int(minutes)}:{seconds:04.1f} min)")
    print(f"{len(missing)} fehlende Dateien (Platzhalter): {', '.join(missing) or '–'}", file=sys.stderr)


if __name__ == "__main__":
    main()
