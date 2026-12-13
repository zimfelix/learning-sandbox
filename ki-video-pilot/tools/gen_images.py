"""KI-Bilder lokal mit Z-Image-Turbo (mflux) aus script/image_prompts.yaml erzeugen.

  ../.venv/bin/python tools/gen_images.py                    # alle fehlenden Bilder
  ../.venv/bin/python tools/gen_images.py bubble ai_eye --force   # gezielt neu erzeugen
  ../.venv/bin/python tools/gen_images.py --sheet /pfad/sheet.jpg  # Kontaktabzüge

Das Modell wird einmal pro Lauf geladen und für alle Bilder genutzt (Python-API statt
CLI-Aufruf pro Bild). Vorhandene Bilder werden übersprungen. Am Anfang prüft das
Skript, ob jedes in script/script.yaml referenzierte ai/-Bild einen Prompt hat.
"""

import argparse
import time
from pathlib import Path

import yaml
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PROMPTS = ROOT / "script" / "image_prompts.yaml"
SCRIPT = ROOT / "script" / "script.yaml"
OUT_DIR = ROOT / "video" / "public" / "ai"
MLX_CACHE_LIMIT = 1 << 30  # 1 GiB


def load_prompts() -> dict:
    return yaml.safe_load(PROMPTS.read_text())


def referenced_images() -> set[str]:
    """Namen aller Bilder, die das Skript als src: ai/<name>.png verwendet."""
    beats = yaml.safe_load(SCRIPT.read_text())["beats"]
    sources = (shot.get("src", "") for beat in beats for shot in beat.get("shots", []))
    return {Path(src).stem for src in sources if src.startswith("ai/")}


def check_coverage(images: dict) -> None:
    missing = referenced_images() - images.keys()
    unused = images.keys() - referenced_images()
    if missing:
        print(f"WARNUNG – im Skript, aber ohne Prompt: {sorted(missing)}")
    if unused:
        print(f"Hinweis – Prompt ohne Verwendung im Skript: {sorted(unused)}")


def full_prompt(entry: dict, styles: dict) -> str:
    return f"{entry['prompt'].strip()}, {styles[entry.get('style', 'modern')].strip()}"


def load_model(quantize: int):
    """Z-Image-Turbo einmal laden (Gewichte aus dem Hugging-Face-Cache).

    mflux lädt bf16-Gewichte und quantisiert sie. Ohne Cache-Grenze behält MLX die
    freigegebenen bf16-Puffer (Footprint 15-17 GB auf 24 GB RAM -> Auslagerung, GPU
    hängt). Deshalb: Cache klein halten, Gewichte sofort laden, Cache leeren.
    """
    import mlx.core as mx
    from mflux.models.common.config import ModelConfig
    from mflux.models.z_image import ZImage

    mx.set_cache_limit(MLX_CACHE_LIMIT)
    model = ZImage(model_config=ModelConfig.z_image_turbo(), quantize=quantize)
    for part in (model.text_encoder, model.transformer, model.vae):
        mx.eval(part.parameters())
    mx.clear_cache()
    print(f"Modell im Speicher: {mx.get_active_memory() / 1e9:.1f} GB", flush=True)
    return model


def generate(model, name: str, entry: dict, data: dict) -> float:
    """Ein Bild erzeugen und speichern; gibt die Dauer in Sekunden zurück."""
    settings = data["settings"]
    started = time.perf_counter()
    image = model.generate_image(
        seed=entry.get("seed", settings["seed"]),
        prompt=full_prompt(entry, data["styles"]),
        num_inference_steps=settings["steps"],
        width=settings["width"],
        height=settings["height"],
    )
    image.image.save(OUT_DIR / f"{name}.png")
    return time.perf_counter() - started


def pending(images: dict, names: list[str], force: bool) -> list[str]:
    """Welche Bilder erzeugt werden müssen (Auswahl, fehlende oder erzwungene)."""
    selected = names or list(images)
    unknown = [n for n in selected if n not in images]
    if unknown:
        raise SystemExit(f"Unbekannte Bildnamen: {unknown}")
    return [n for n in selected if force or not (OUT_DIR / f"{n}.png").exists()]


def run(names: list[str], force: bool) -> None:
    data = load_prompts()
    check_coverage(data["images"])
    todo = pending(data["images"], names, force)
    if not todo:
        print("Alle Bilder vorhanden.")
        return
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    started = time.perf_counter()
    model = load_model(data["settings"]["quantize"])
    print(f"Modell geladen in {time.perf_counter() - started:.0f} s", flush=True)
    for index, name in enumerate(todo, 1):
        seconds = generate(model, name, data["images"][name], data)
        print(f"[{index}/{len(todo)}] {name}: {seconds:.0f} s", flush=True)
    print(f"Gesamt: {(time.perf_counter() - started) / 60:.1f} min")


def contact_sheet(target: Path, names: list[str], columns: int = 3) -> None:
    """Raster aus verkleinerten Bildern mit Namen, je Blatt höchstens 9 Bilder."""
    names = names or sorted(p.stem for p in OUT_DIR.glob("*.png"))
    thumb_w, thumb_h = 640, 363
    for page, offset in enumerate(range(0, len(names), 9), 1):
        chunk = names[offset : offset + 9]
        rows = (len(chunk) + columns - 1) // columns
        sheet = Image.new("RGB", (columns * thumb_w, rows * (thumb_h + 24)), "black")
        draw = ImageDraw.Draw(sheet)
        for i, name in enumerate(chunk):
            x, y = (i % columns) * thumb_w, (i // columns) * (thumb_h + 24)
            sheet.paste(Image.open(OUT_DIR / f"{name}.png").resize((thumb_w, thumb_h)), (x, y + 24))
            draw.text((x + 6, y + 5), name, fill="white")
        path = target.with_name(f"{target.stem}_{page}{target.suffix}")
        sheet.save(path, quality=85)
        print(path)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("names", nargs="*", help="nur diese Bilder (Standard: alle)")
    parser.add_argument("--force", action="store_true", help="vorhandene Bilder überschreiben")
    parser.add_argument("--sheet", type=Path, help="Kontaktabzüge statt Erzeugung schreiben")
    args = parser.parse_args()
    if args.sheet:
        contact_sheet(args.sheet, args.names)
    else:
        run(args.names, args.force)


if __name__ == "__main__":
    main()
