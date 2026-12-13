"""Sprecher-Qualität ohne eigenes Gehör prüfen: Whisper transkribiert jede Zeile zurück.

Vergleicht das Transkript mit dem Skripttext (say) und listet Zeilen mit geringer
Übereinstimmung. Ergebnis: out/qa_asr.json + Zusammenfassung auf stdout.

  ../.venv/bin/python tools/qa_asr.py              # alle Zeilen (~10 min auf CPU)
  ../.venv/bin/python tools/qa_asr.py ch5-01 ch3-02  # nur diese Zeilen neu prüfen
"""

import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import yaml
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
VO_DIR = ROOT / "video" / "public" / "vo"


def load_audio(path: Path) -> np.ndarray:
    """WAV per ffmpeg auf 16 kHz mono bringen (umgeht die PyAV-Inkompatibilität)."""
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def normalize(text: str) -> list[str]:
    """Wörter in Kleinschreibung; „%“ → „prozent“, weil Whisper Prozentangaben als Ziffer + % schreibt."""
    text = text.lower().replace("%", " prozent")
    return re.sub(r"[^\wäöüß ]", " ", text).split()


def similarity(expected: str, heard: str) -> float:
    return difflib.SequenceMatcher(None, normalize(expected), normalize(heard)).ratio()


def check(model: WhisperModel, beat: dict) -> dict:
    segments, _ = model.transcribe(load_audio(VO_DIR / f"{beat['id']}.wav"), language="de")
    heard = " ".join(s.text.strip() for s in segments)
    return {"id": beat["id"], "score": round(similarity(beat["say"], heard), 2), "say": beat["say"], "heard": heard}


def main() -> None:
    """Ohne Argumente alle Zeilen; mit Beat-IDs nur diese (Rest bleibt aus der letzten qa_asr.json)."""
    beats = [b for b in yaml.safe_load((ROOT / "script" / "script.yaml").read_text())["beats"] if "say" in b]
    report = ROOT / "out" / "qa_asr.json"
    only = set(sys.argv[1:])
    old = json.loads(report.read_text()) if only and report.exists() else []
    old = {r["id"]: r | {"score": round(similarity(r["say"], r["heard"]), 2)} for r in old}  # aktuelle Metrik
    model = WhisperModel("medium", device="cpu", compute_type="int8")
    results = [check(model, b) if not only or b["id"] in only else old[b["id"]] for b in beats]
    report.write_text(json.dumps(results, ensure_ascii=False, indent=1))
    scores = [r["score"] for r in results]
    print(f"Mittel {np.mean(scores):.2f}, min {min(scores):.2f}")
    for r in sorted(results, key=lambda r: r["score"])[:12]:
        print(f"{r['score']:.2f} {r['id']}: {r['heard']}")


if __name__ == "__main__":
    main()
