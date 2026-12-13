"""Sprechertext pro Beat mit Piper (lokal) erzeugen.

script/script.yaml → (tts oder say) → Aussprache-Lexikon → video/public/vo/<beat-id>.wav
Bereits erzeugte Sätze werden übersprungen, solange sich der gesprochene Text (nach dem
Lexikon) nicht geändert hat (Hash in video/public/vo/manifest.json). Eine Lexikonänderung
erzeugt also genau die betroffenen Zeilen neu.
"""

import hashlib
import json
import re
import sys
import wave
from pathlib import Path

import yaml
from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "script" / "script.yaml"
VO_DIR = ROOT / "video" / "public" / "vo"
MODEL = ROOT / "models" / "piper" / "de_DE-thorsten-high.onnx"
CONFIG = SynthesisConfig(length_scale=1.06, noise_scale=0.6, noise_w_scale=0.75)

# Aussprache-Lexikon: (Regex, Ersatz), in dieser Reihenfolge auf den gesprochenen Text.
# Grundlage: Whisper-Rückprüfung (out/qa_asr.json), Piper-Phoneme (voice.phonemize) und ein
# A/B-Test mit je 3 Samples pro Variante (Piper klingt bei jedem Lauf etwas anders).
LEXICON = [
    (r"\bKI\b(?!-)", "Ka I"),  # allein sonst einsilbig [kiː]; A/B: „Ka I“ 9/9, „Ka-I“ 3/9.
    # „KI-Agenten“ usw. buchstabiert espeak schon richtig; „Ka-I-Agenten“ wurde zu „Karriereagenten“.
    (r"\bHypes\b", "Haips"),
    (r"\bHype\b", "Haip"),  # auch „KI-Hype“
    (r"\b([Üü]ber)hypt\b", r"\1haipt"),  # sonst [ʏ] → Whisper hört „überhaupt“
    (r"\bCisco\b", "Sisko"),  # sonst „Kisko“
    (r"\bNetscape\b", "Nett-skejp"),  # sonst „Netskahpe“
    (r"\bBranche(n?)\b", r"Bransche\1"),  # sonst „Brançe“
    (r"\bverfünffacht", "verfünf-facht"),  # Doppel-f ging verloren
    (r"\bEisenbahnfieber\b", "Eisenbahn-Fieber"),
    (r"\bBerufseinsteiger", "Berufs-Einsteiger"),  # sonst „Beruf-sein-steiger“
    (r"\bStanford\b", "Stänford"),  # wie in den tts-Feldern
    (r"\bKundenservice\b", "Kunden-Sörwiss"),
    (r"\bPets\b", "Päts"),
    (r"\bCom\b", "Komm"),
    (r"\bOracle\b", "Orrekel"),  # A/B 2/3 statt 1/3 („Meta und auch Ackle“)
    (r"\bFairerweise\b", "Färerweise"),  # sonst „Feirerweise“
]


def apply_lexicon(text: str) -> str:
    for pattern, replacement in LEXICON:
        text = re.sub(pattern, replacement, text)
    return text


def spoken_text(beat: dict) -> str:
    """Text, den der Sprecher tatsächlich sagt: tts (falls vorhanden) oder say, plus Lexikon."""
    return apply_lexicon(beat.get("tts") or beat["say"])


def text_hash(text: str) -> str:
    return hashlib.sha1(f"{text}|{CONFIG}".encode()).hexdigest()[:12]


def synthesize(voice: PiperVoice, text: str, target: Path) -> None:
    with wave.open(str(target), "wb") as wav_file:
        voice.synthesize_wav(text, wav_file, syn_config=CONFIG)


def main() -> None:
    beats = [b for b in yaml.safe_load(SCRIPT.read_text())["beats"] if "say" in b]
    VO_DIR.mkdir(parents=True, exist_ok=True)
    manifest_path = VO_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    voice = PiperVoice.load(str(MODEL))
    done = []
    for beat in beats:
        text, target = spoken_text(beat), VO_DIR / f"{beat['id']}.wav"
        if manifest.get(beat["id"]) == text_hash(text) and target.exists():
            continue
        synthesize(voice, text, target)
        manifest[beat["id"]] = text_hash(text)
        done.append(beat["id"])
    manifest_path.write_text(json.dumps(manifest, indent=1))
    print(f"{len(done)} neu erzeugt, {len(beats) - len(done)} unverändert: {' '.join(done)}", file=sys.stderr)


if __name__ == "__main__":
    main()
