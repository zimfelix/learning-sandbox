"""Endmix: Lautheit normalisieren (EBU R128, zwei Durchgänge) und Kontaktabzug erzeugen.

  ../.venv/bin/python tools/finalize.py [eingang.mp4] [ausgang.mp4]
  ../.venv/bin/python tools/finalize.py --sheet [video.mp4]   # nur Kontaktabzug

Standard: out/pilot.mp4 → out/pilot_final.mp4, dazu contact_sheet.jpg im Ausgabeordner.
Das Video wird nur kopiert (kein Neukodieren); nur die Tonspur wird neu kodiert (AAC, 48 kHz).
Durchgang 1 misst die Lautheit, Durchgang 2 korrigiert mit den Messwerten (linear, wenn möglich),
danach wird das Ergebnis unabhängig nachgemessen.
"""

import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
TARGET = {"I": -14.0, "TP": -2.0, "LRA": 11.0}  # Ziel −14 LUFS; True Peak ≤ −1,5 dBTP nach AAC-Kodierung:
# loudnorm bekommt 0,5 dB Reserve, weil der AAC-Encoder Spitzen zwischen den Samples erzeugt.
SHEET_EVERY = 10  # Sekunden zwischen zwei Frames im Kontaktabzug
SHEET_OFFSET = 5  # erster Frame bei 5 s (nicht das schwarze Bild bei 0 s)
SHEET_COLS, THUMB_WIDTH = 6, 320


def run(cmd: list[str]) -> str:
    """ffmpeg/ffprobe ausführen und stderr zurückgeben (dort stehen die loudnorm-Werte)."""
    return subprocess.run(cmd, capture_output=True, text=True, check=True).stderr


def loudnorm_filter(measured: dict | None = None) -> str:
    """Filter für Durchgang 1 (nur messen) oder Durchgang 2 (mit Messwerten korrigieren)."""
    base = "loudnorm=" + ":".join(f"{key}={value}" for key, value in TARGET.items())
    if measured is None:
        return f"{base}:print_format=json"
    m = measured
    return (f"{base}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
            f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true:print_format=json")


def last_json(stderr: str) -> dict:
    """loudnorm schreibt sein Ergebnis als JSON-Block ans Ende von stderr."""
    return json.loads(stderr[stderr.rindex("{"):stderr.rindex("}") + 1])


def measure(src: Path) -> dict:
    cmd = ["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-vn", "-af", loudnorm_filter(), "-f", "null", "-"]
    return last_json(run(cmd))


def normalize(src: Path, dst: Path, measured: dict) -> dict:
    cmd = ["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", str(src), "-af", loudnorm_filter(measured),
           "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(dst)]
    return last_json(run(cmd))


def duration(src: Path) -> float:
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)]
    return float(subprocess.run(cmd, capture_output=True, text=True, check=True).stdout)


def extract_frames(src: Path, folder: Path) -> list[tuple[int, Path]]:
    """Ab SHEET_OFFSET alle SHEET_EVERY Sekunden ein verkleinerter Frame (Sekunde, JPEG).

    Bewusst ein exakter Sprung pro Zeitpunkt statt des fps-Filters: Der nimmt das letzte Bild
    seines Fensters, die Beschriftung wäre dann um bis zu SHEET_EVERY/2 Sekunden verschoben.
    """
    frames = []
    for seconds in range(SHEET_OFFSET, int(duration(src)), SHEET_EVERY):
        target = folder / f"f{seconds:05d}.jpg"
        run(["ffmpeg", "-v", "error", "-ss", str(seconds), "-i", str(src), "-frames:v", "1",
             "-vf", f"scale={THUMB_WIDTH}:-2", "-q:v", "3", str(target)])
        frames.append((seconds, target))
    return frames


def build_sheet(frames: list[tuple[int, Path]], target: Path) -> None:
    """Frames als Raster mit Zeitstempel (m:ss) oben links zusammensetzen."""
    thumbs = [Image.open(frame) for _, frame in frames]
    width, height = thumbs[0].size
    sheet = Image.new("RGB", (SHEET_COLS * width, math.ceil(len(thumbs) / SHEET_COLS) * height), "black")
    draw, font = ImageDraw.Draw(sheet), ImageFont.load_default(size=20)
    for i, (thumb, (seconds, _)) in enumerate(zip(thumbs, frames)):
        x, y = (i % SHEET_COLS) * width, (i // SHEET_COLS) * height
        sheet.paste(thumb, (x, y))
        draw.text((x + 6, y + 4), f"{seconds // 60}:{seconds % 60:02d}", fill="yellow", font=font,
                  stroke_width=2, stroke_fill="black")
    sheet.save(target, quality=88)


def contact_sheet(src: Path, target: Path) -> None:
    with tempfile.TemporaryDirectory() as folder:
        build_sheet(extract_frames(src, Path(folder)), target)


def main() -> None:
    if sys.argv[1:2] == ["--sheet"]:  # nur Kontaktabzug: finalize.py --sheet [video.mp4]
        video = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT / "pilot_final.mp4"
        return contact_sheet(video, video.parent / "contact_sheet.jpg")
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT / "pilot.mp4"
    dst = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT / "pilot_final.mp4"
    before = measure(src)
    print(f"Vorher: {before['input_i']} LUFS, True Peak {before['input_tp']} dBTP, LRA {before['input_lra']} LU")
    result = normalize(src, dst, before)
    after = measure(dst)
    print(f"Nachher: {after['input_i']} LUFS, True Peak {after['input_tp']} dBTP, LRA {after['input_lra']} LU "
          f"({result['normalization_type']})")
    contact_sheet(dst, dst.parent / "contact_sheet.jpg")
    print(f"{dst} und {dst.parent / 'contact_sheet.jpg'} geschrieben")


if __name__ == "__main__":
    main()
