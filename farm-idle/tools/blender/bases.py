"""Tier-Basen als vorgerenderte Iso-Sprites: Boden, auf dem ein Tier im Raster steht.

Aufruf:  blender -b -P tools/blender/bases.py -- <ausgabeordner> [name ...]
base-large (3×3 Zellen, Kuh/Schaf/Schwein): hinten Erdfleck mit Steinkranz, vorne links Futterkiste (1×1),
vorne rechts Holzplattform (1×2) für das Produkt.
base-small (2×2 Zellen, Huhn): Erdfleck, Holzzaun an den beiden hinteren Kanten, Futterkiste und Plattform je 1×1.

Weltursprung = Mitte der Basis = Sprite-Anker. Zellen (kit.CELL) zählen ab der hinteren Ecke:
Bildschirm links = −x/−y, vorne = +x/−y. ANIMAL_SPOT ist der Fußpunkt des Tiers relativ zum Anker
(in Zellen, wie die Spiel-Logik rechnet); die Plattform-Mitte PRODUCT_SPOT ist der Platz für die Items.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402
from kit import CELL, box  # noqa: E402

LARGE = dict(width=224, height=132, anchor_y=0.55)
SMALL = dict(width=160, height=112, anchor_y=0.6)
SPOTS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'game', 'world', 'spots.json')


def load_spots(path=SPOTS_FILE):
    """Gemeinsame Konstanten mit dem Spiel (layout.ts): Spots als Zellen-Tupel (x, y), PLATFORM_TOP in Einheiten."""
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    def as_tuples(spots):
        return {name: (p['x'], p['y']) for name, p in spots.items()}
    return as_tuples(data['ANIMAL_SPOT']), as_tuples(data['PRODUCT_SPOT']), data['PLATFORM_TOP']


# PLATFORM_TOP: Oberkante der Bretter in Einheiten (≈ 4.5 px bei 1×): so weit hebt das Spiel die Items an
ANIMAL_SPOT, PRODUCT_SPOT, PLATFORM_TOP = load_spots()


def mat(name, color, shadow, roughness=0.7, **kw):
    return kit.warm_shading(kit.material(name, color, roughness=roughness, **kw), shadow)


def materials():
    return {'earth': mat('earth', '#A8743F', '#6E4424', roughness=0.95),
            'stone': mat('stone', '#DCCAB4', '#8E7A68', roughness=0.6),
            'wood': [mat(f'wood{i}', c, '#6E4424') for i, c in enumerate(('#D08B47', '#C47D3D', '#DA9853'))],
            'hay': mat('hay', '#EBCB6A', '#A07A2E', roughness=0.8),
            'hay-dark': mat('hay-dark', '#CFA548', '#8A6426', roughness=0.8)}


def patch_edge(t):
    """Unregelmäßiger Rand des Erdflecks: Radius-Faktor je Winkel t."""
    return 1 + 0.07 * math.sin(3 * t + 0.5) + 0.05 * math.sin(5 * t + 2.0)


def earth_patch(m, center, radius):
    """Flache, unregelmäßige Erdkuppel; die Unterseite ist abgeschnitten, damit nichts unter dem Boden liegt."""
    def deform(co):
        t = math.atan2(co.y, co.x)
        k = patch_edge(t)
        return co.__class__((co.x * k, co.y * k, max(co.z, 0.0)))
    kit.sphere('earth', (center[0], center[1], 0.001), (radius, radius, 0.022), m['earth'], deform=deform)


def stone_ring(m, center, radius, count):
    """Flache Steine auf dem Rand des Erdflecks, nur hinten (vorne bleibt frei für Kiste und Plattform)."""
    for i in range(count):
        t = math.radians(15 + 240 * i / (count - 1))  # hinten = Richtung (−1, +1) = 135°, vorne bleibt offen
        r = radius * patch_edge(t) * 0.98
        x, y = center[0] + r * math.cos(t), center[1] + r * math.sin(t)
        s = 0.075 + 0.02 * ((i * 5) % 3)
        kit.sphere('stone', (x, y, 0.016), (s, s * 0.78, 0.042), m['stone'], rot=(0, 0, i * 1.3))


def feed_box(m, loc, size):
    """Offene Holzkiste mit Heu: vier Bretterwände um einen Heuhügel aus Halmen."""
    x, y = loc
    h, t, wood = size * 0.32, size * 0.08, m['wood'][1]
    for dx, dy, sx, sy in [(0, -1, 1, 0), (0, 1, 1, 0), (-1, 0, 0, 1), (1, 0, 0, 1)]:
        dims = (size if sx else t, size if sy else t, h)
        box('wall', (x + dx * (size - t) / 2, y + dy * (size - t) / 2, h / 2), dims, wood, bevel=t * 0.3)
    kit.sphere('hay-mound', (x, y, h * 0.75), (size * 0.42, size * 0.42, h * 0.45), m['hay-dark'])
    for i in range(int(36 * size / 0.4)):
        a, r = i * 2.4, size * 0.38 * math.sqrt((i % 9 + 0.5) / 9)
        px, py = x + r * math.cos(a), y + r * math.sin(a)
        lean = (math.cos(a * 1.7) * size * 0.14, math.sin(a * 1.7) * size * 0.14, size * 0.06)
        end = (px + lean[0], py + lean[1], h + lean[2])
        kit.chain('straw', [(px - lean[0] * 0.5, py - lean[1] * 0.5, h * 0.9), end], [0.009, 0.007],
                  m['hay'] if i % 3 else m['hay-dark'], levels=1)


def platform(m, loc, length, width):
    """Holzpodest aus Brettern entlang y (Länge), auf dem später das Produkt liegt."""
    x, y = loc
    count = 4 if length > width else 3
    plank = (width - 0.012 * (count - 1)) / count
    for i in range(count):
        px = x - width / 2 + plank / 2 + i * (plank + 0.012)
        z = 0.05 + 0.004 * ((i * 7) % 3)
        box('plank', (px, y, z / 2 + 0.004), (plank, length, z), m['wood'][i % 3], bevel=0.008)


def fence(m, edges):
    """Holzzaun mit runden Pfosten und Kugelkappen entlang der angegebenen Kanten ((x0, y0), (x1, y1))."""
    wood = m['wood'][0]
    for (x0, y0), (x1, y1) in edges:
        for k in range(3):
            px, py = x0 + (x1 - x0) * k / 2, y0 + (y1 - y0) * k / 2
            kit.cylinder('post', (px, py, 0.11), 0.03, 0.22, wood)
            kit.sphere('cap', (px, py, 0.235), (0.038,) * 3, wood)
        mid, length = ((x0 + x1) / 2, (y0 + y1) / 2), math.dist((x0, y0), (x1, y1))
        for z in (0.09, 0.17):
            size = (length, 0.022, 0.04) if y0 == y1 else (0.022, length, 0.04)
            box('rail', (mid[0], mid[1], z), size, wood, bevel=0.01)


def base_large():
    """3×3 Zellen: Ursprung in der Mitte; Kiste in Zelle (1, 0), Plattform in (2, 0)–(2, 1)."""
    m = materials()
    earth_patch(m, (-0.12, 0.12), 0.56)
    stone_ring(m, (-0.12, 0.12), 0.56, 10)
    feed_box(m, (0.0, -0.5), 0.4)
    platform(m, (0.5, -0.25), 0.92, 0.44)


def base_small():
    """2×2 Zellen: Zaun hinten links (x = −0.5) und hinten rechts (y = +0.5), Kiste links, Plattform vorne."""
    m = materials()
    earth_patch(m, (-0.08, 0.08), 0.36)
    edge = CELL - 0.04  # halbe Basisbreite (2 Zellen) minus Einzug
    fence(m, [((-edge, -edge), (-edge, edge)), ((-edge, edge), (edge, edge))])
    feed_box(m, (-0.25, -0.25), 0.3)
    platform(m, (0.25, -0.25), 0.42, 0.42)


OBJECTS = {'base-large': (base_large, LARGE), 'base-small': (base_small, SMALL)}


def main():
    names = sys.argv[sys.argv.index('--') + 2:] if '--' in sys.argv else []
    for name, (build, sprite) in OBJECTS.items():
        if not names or name in names:
            parts.render_still(name, build, sprite, border_px=8)


main()
