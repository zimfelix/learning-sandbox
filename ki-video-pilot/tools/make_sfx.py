"""Soundeffekte prozedural mit numpy erzeugen (keine Downloads, keine Lizenzfragen).

  ../.venv/bin/python tools/make_sfx.py

Schreibt video/public/sfx/{whoosh,boom,hit,riser,glitch,tick,type}.wav
(48 kHz, 16 Bit, mono, Spitze -3 dBFS) und gibt Kennzahlen aus, mit denen sich
die Klänge ohne Zuhören plausibilisieren lassen: Spitzenpegel, Hüllkurve
(RMS je Zehntel der Dauer) und Energieanteile je Frequenzband.
"""

import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "video" / "public" / "sfx"
SR = 48_000
PEAK_DBFS = -3.0
BANDS = [(0, 100), (100, 500), (500, 2000), (2000, 8000), (8000, 24000)]
RNG = np.random.default_rng(42)


# ───────────── Bausteine ─────────────

def timeline(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * SR)) / SR


def noise(seconds: float) -> np.ndarray:
    return RNG.uniform(-1, 1, int(seconds * SR))


def sweep_sine(f_start: float, f_end: float, seconds: float) -> np.ndarray:
    """Sinus mit exponentiellem Tonhöhenverlauf (Phase = Integral der Frequenz)."""
    freq = f_start * (f_end / f_start) ** (timeline(seconds) / seconds)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)


def svf(x: np.ndarray, cutoff: np.ndarray, q: float = 0.9) -> tuple[np.ndarray, np.ndarray]:
    """Zustandsvariablen-Filter (TPT/Zavalishin) mit zeitlich veränderlicher Grenzfrequenz.

    Gibt (Tiefpass, Bandpass) zurück; stabil auch bei hohen Grenzfrequenzen.
    """
    g = np.tan(np.pi * np.clip(cutoff, 20, SR * 0.45) / SR)
    k = 1.0 / q
    low, band = np.zeros_like(x), np.zeros_like(x)
    ic1 = ic2 = 0.0
    for n in range(len(x)):
        a1 = 1.0 / (1.0 + g[n] * (g[n] + k))
        v1 = a1 * ic1 + g[n] * a1 * (x[n] - ic2)
        v2 = ic2 + g[n] * v1
        ic1, ic2 = 2 * v1 - ic1, 2 * v2 - ic2
        low[n], band[n] = v2, v1
    return low, band


def spectral_filter(x: np.ndarray, gain) -> np.ndarray:
    """Filtern über die FFT; Nullauffüllung verhindert, dass Anfang und Ende ineinanderlaufen."""
    size = len(x) + SR // 5
    freqs = np.fft.rfftfreq(size, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, size) * gain(freqs), size)[: len(x)]


def spectral_lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    """Statischer, weicher Tiefpass (Gauß-förmiger Abfall)."""
    return spectral_filter(x, lambda f: np.exp(-((f / cutoff) ** 2)))


def decay(seconds: float, tau: float) -> np.ndarray:
    return np.exp(-timeline(seconds) / tau)


def reverb(x: np.ndarray, rt60: float, wet: float, tone: float = 4000) -> np.ndarray:
    """Hall per Faltung mit exponentiell abklingendem, gefiltertem Rauschen."""
    ir = spectral_lowpass(noise(rt60), tone) * np.exp(-6.91 * timeline(rt60) / rt60)
    ir /= np.sqrt(np.sum(ir**2))
    size = len(x) + len(ir) - 1
    tail = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return (1 - wet) * x + wet * tail


def spectral_highpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    """Entfernt Gleichanteil und Tiefstbass unterhalb der Grenzfrequenz."""
    return spectral_filter(x, lambda f: 1 - np.exp(-((f / cutoff) ** 2)))


def ramp(length: int) -> np.ndarray:
    return 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, length))


def fade(x: np.ndarray, fade_in: float, fade_out: float) -> np.ndarray:
    """Weiche Ein- und Ausblendung (Kosinus-Rampen, Angaben in Sekunden)."""
    out = x.copy()
    n_in, n_out = int(fade_in * SR), int(fade_out * SR)
    if n_in:
        out[:n_in] *= ramp(n_in)
    if n_out:
        out[-n_out:] *= ramp(n_out)[::-1]
    return out


def pad(x: np.ndarray, seconds: float) -> np.ndarray:
    """Auf eine feste Länge bringen (mit Stille auffüllen oder kürzen)."""
    target = int(seconds * SR)
    return np.pad(x, (0, max(0, target - len(x))))[:target]


# ───────────── Klänge ─────────────

def make_whoosh() -> np.ndarray:
    """0,8 s: Rauschen durch einen Bandpass, dessen Mitte hoch- und wieder runterfährt."""
    seconds = 0.8
    t = timeline(seconds) / seconds
    bell = np.sin(np.pi * t) ** 2
    cutoff = 300 + 3200 * np.sin(np.pi * t**0.8)
    low, band = svf(noise(seconds), cutoff, q=1.4)
    body = (0.7 * band + 0.3 * low) * bell
    return fade(reverb(body, 0.5, 0.15), 0.01, 0.06)


def make_boom() -> np.ndarray:
    """2,5 s: tiefer Einschlag – fallender Sinus, Transient, Sättigung und Hallfahne."""
    seconds = 2.5
    sub = sweep_sine(110, 32, seconds) * decay(seconds, 0.55)
    knock = spectral_lowpass(noise(seconds), 2500) * decay(seconds, 0.03) * 6
    body = np.tanh(2.2 * (sub + 0.6 * knock))
    return fade(reverb(body, 2.2, 0.3, tone=1500), 0.002, 0.25)


def make_hit() -> np.ndarray:
    """1 s: kurzer, trockener Schlag – Rauschimpuls plus kurzer tiefer Ton, wenig Raum."""
    seconds = 1.0
    crack = spectral_lowpass(noise(seconds), 3500) * decay(seconds, 0.03) * 3
    thump = sweep_sine(150, 55, seconds) * decay(seconds, 0.09)
    body = np.tanh(1.5 * (crack + thump))
    return fade(reverb(body, 0.6, 0.12, tone=3000), 0.001, 0.3)


def make_riser() -> np.ndarray:
    """2 s: ansteigendes Rauschband und Tonhöhe, lauter werdend, endet kurz vor dem Schnitt."""
    seconds = 2.0
    t = timeline(seconds) / seconds
    _, band = svf(noise(seconds), 250 * (9000 / 250) ** t, q=2.0)
    tone = sweep_sine(180, 1400, seconds)
    tone = np.sign(tone) * np.abs(tone) ** 0.6
    body = (0.75 * band + 0.25 * tone) * t**2.2
    return fade(reverb(body, 0.8, 0.2), 0.05, 0.03)


def glitch_grain(kind: int, length: int) -> np.ndarray:
    """Ein Störungsschnipsel: bitreduziertes Rauschen, Rechteckton oder Abtast-Halten."""
    t = np.arange(length) / SR
    if kind == 0:
        return np.round(RNG.uniform(-1, 1, length) * 3) / 3
    if kind == 1:
        return np.sign(np.sin(2 * np.pi * RNG.uniform(300, 3000) * t)) * 0.7
    held = np.repeat(RNG.uniform(-1, 1, length // 24 + 1), 24)[:length]
    return held * 0.9


def make_glitch() -> np.ndarray:
    """0,5 s: Folge kurzer digitaler Störungen mit Stottern und Lücken (oben etwas entschärft)."""
    out = []
    while sum(len(g) for g in out) < int(0.5 * SR):
        length = int(RNG.uniform(0.012, 0.06) * SR)
        grain = glitch_grain(int(RNG.integers(0, 3)), length)
        repeats = int(RNG.integers(1, 4))
        gain = RNG.uniform(0.25, 1.0)
        out.append(np.tile(fade(grain, 0.001, 0.001), repeats) * gain)
        if RNG.random() < 0.5:
            out.append(np.zeros(int(RNG.uniform(0.015, 0.04) * SR)))
    return fade(spectral_lowpass(pad(np.concatenate(out), 0.5), 9000), 0.002, 0.03)


def make_tick() -> np.ndarray:
    """0,05 s: heller, kurzer Klick."""
    seconds = 0.05
    ping = np.sin(2 * np.pi * 2400 * timeline(seconds)) * decay(seconds, 0.006)
    snap = noise(seconds) * decay(seconds, 0.0015)
    return fade(0.8 * ping + 0.4 * snap, 0.0005, 0.01)


def key_click() -> np.ndarray:
    """Ein Tastenanschlag: resonantes Klacken plus dumpfer Anschlag."""
    seconds = 0.06
    _, band = svf(noise(seconds), np.full(int(seconds * SR), RNG.uniform(1800, 4200)), q=4)
    clack = band * decay(seconds, 0.006)
    thud = np.sin(2 * np.pi * RNG.uniform(140, 240) * timeline(seconds)) * decay(seconds, 0.012)
    return fade((clack + 0.5 * thud) * RNG.uniform(0.6, 1.0), 0.0005, 0.01)


def make_type() -> np.ndarray:
    """1,5 s: unregelmäßiges Tastaturtippen (ca. 12 Anschläge)."""
    out = np.zeros(int(1.5 * SR))
    position = int(0.02 * SR)
    while position < len(out) - int(0.12 * SR):
        click = key_click()
        out[position : position + len(click)] += click
        position += int(RNG.uniform(0.06, 0.17) * SR)
    return fade(reverb(out, 0.3, 0.1), 0.001, 0.05)


SOUNDS = {"whoosh": make_whoosh, "boom": make_boom, "hit": make_hit, "riser": make_riser,
          "glitch": make_glitch, "tick": make_tick, "type": make_type}


# ───────────── Ausgabe und Prüfung ─────────────

def normalize(x: np.ndarray, peak_dbfs: float = PEAK_DBFS) -> np.ndarray:
    """Gleichanteil entfernen, Enden sicher auf null bringen, Spitze auf peak_dbfs setzen."""
    x = fade(spectral_highpass(x, 25), 0.0005, 0.004)
    return x / np.max(np.abs(x)) * 10 ** (peak_dbfs / 20)


def write_wav(path: Path, x: np.ndarray) -> None:
    pcm = np.round(np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SR)
        wav.writeframes(pcm.tobytes())


def db(value: float) -> float:
    return 20 * np.log10(max(value, 1e-9))


def describe(name: str, x: np.ndarray) -> str:
    """Kennzahlen: Dauer, Spitze, RMS, Hüllkurve (10 Segmente, dB) und Bandanteile (%)."""
    segments = np.array_split(x, 10)
    envelope = " ".join(f"{db(np.sqrt(np.mean(s**2))):5.0f}" for s in segments)
    power = np.abs(np.fft.rfft(x)) ** 2
    freqs = np.fft.rfftfreq(len(x), 1 / SR)
    shares = [100 * power[(freqs >= lo) & (freqs < hi)].sum() / power.sum() for lo, hi in BANDS]
    centroid = (freqs * power).sum() / power.sum()
    ends = f"Start {abs(x[0]):.4f} Ende {abs(x[-1]):.4f}"
    return (f"{name:7s} {len(x) / SR:4.2f} s  Spitze {db(np.max(np.abs(x))):5.1f} dBFS  "
            f"RMS {db(np.sqrt(np.mean(x**2))):5.1f} dBFS  Schwerpunkt {centroid:5.0f} Hz  {ends}\n"
            f"        Hüllkurve [dB]: {envelope}\n"
            f"        Bänder <100/100-500/500-2k/2k-8k/>8k Hz [%]: "
            + " / ".join(f"{s:4.1f}" for s in shares))


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, make in SOUNDS.items():
        audio = normalize(make())
        write_wav(OUT_DIR / f"{name}.wav", audio)
        print(describe(name, audio))


if __name__ == "__main__":
    main()
