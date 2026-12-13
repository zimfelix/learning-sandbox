"""Frei lizenzierte Bilder von Wikimedia Commons suchen und mit Lizenzangaben laden.

  python tools/fetch_commons.py search "railway mania"
  python tools/fetch_commons.py get perceptron "File:Mark I Perceptron, Figure 2 of operator's manual.png"

Downloads landen in video/public/commons/<name>.jpg, Lizenzangaben in
video/public/credits.json (Abspann und Videobeschreibung).
"""

import io
import json
import re
import sys
import time
from pathlib import Path

import requests
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "video" / "public" / "commons"
CREDITS = ROOT / "video" / "public" / "credits.json"
API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "ki-video-pilot/0.1 (private learning project)"}


def api(**params) -> dict:
    params |= {"format": "json"}
    return requests.get(API, params=params, headers=HEADERS, timeout=30).json()


def search(query: str) -> None:
    hits = api(action="query", list="search", srsearch=f"{query} filetype:bitmap", srnamespace=6, srlimit=10)
    for hit in hits["query"]["search"]:
        print(hit["title"])


def file_info(title: str) -> dict:
    data = api(action="query", titles=title, prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=1920)
    page = next(iter(data["query"]["pages"].values()))
    return page["imageinfo"][0]


def plain(meta: dict, key: str) -> str:
    """HTML aus den Commons-Metadaten entfernen."""
    return re.sub(r"<[^>]+>", "", meta.get(key, {}).get("value", "")).strip()


def save_credit(name: str, title: str, info: dict) -> None:
    meta = info.get("extmetadata", {})
    credits = json.loads(CREDITS.read_text()) if CREDITS.exists() else {}
    credits[f"commons/{name}.jpg"] = {
        "title": title, "author": plain(meta, "Artist") or "unbekannt",
        "license": plain(meta, "LicenseShortName"), "url": info["descriptionurl"]}
    CREDITS.write_text(json.dumps(credits, ensure_ascii=False, indent=1))


def download(url: str, attempts: int = 6) -> bytes:
    """Datei laden; bei HTTP 429 (Rate Limit) mit wachsender Wartezeit erneut versuchen.

    Die utm-Parameter (Tracking), die die API an Bild-URLs hängt, werden entfernt;
    geladen wird die kanonische Datei-URL. Gegen das Rate Limit hilft das nicht
    dauerhaft: upload.wikimedia.org antwortete später auch so mit 429 (13.12.2026).
    """
    url = url.split("?")[0]
    for attempt in range(attempts):
        response = requests.get(url, headers=HEADERS, timeout=60)
        if response.status_code != 429:
            response.raise_for_status()
            return response.content
        time.sleep(int(response.headers.get("Retry-After", 0)) or 5 * (attempt + 1))
    raise RuntimeError(f"Rate Limit bleibt bestehen: {url}")


def get(name: str, title: str) -> None:
    info = file_info(title)
    raw = download(info.get("thumburl") or info["url"])
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    Image.open(io.BytesIO(raw)).convert("RGB").save(OUT_DIR / f"{name}.jpg", quality=92)
    save_credit(name, title, info)
    print(f"{name}: {plain(info.get('extmetadata', {}), 'LicenseShortName')}")


if __name__ == "__main__":
    command, *args = sys.argv[1:]
    search(*args) if command == "search" else get(*args)
