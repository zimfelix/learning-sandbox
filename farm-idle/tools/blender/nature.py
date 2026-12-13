"""Natur-Objekte als vorgerenderte Iso-Sprites: Bäume, Büsche, Blumen, Teich.

Aufruf:  blender -b -P tools/blender/nature.py -- <ausgabeordner> [name ...]
Ohne Namen werden alle Objekte gerendert. Laub = Locken-Cluster wie die Schafwolle (parts.cluster).
"""
import math
import os
import sys

from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402

LEAF_SHADOW = '#3A7034'  # Laub verschattet sich ins tiefe Blaugrün statt ins Graue


def mat(name, color, roughness=0.7, shadow=None, **kw):
    m = kit.material(name, color, roughness=roughness, **kw)
    return kit.warm_shading(m, shadow) if shadow else m


def leaves(color='#5FAE38'):
    return mat('leaf', color, roughness=0.75, subsurface=0.08, shadow=LEAF_SHADOW)


def trunk(points, radii):
    bark = mat('bark', '#8B5B37', roughness=0.8, shadow='#4A2C1C')
    kit.chain('trunk', points, radii, bark)
    return bark


def tree_round():
    bark = trunk([(0, 0, 0), (0.02, 0, 0.45), (0.0, 0, 0.8)], [0.13, 0.1, 0.08])
    for side in (-1, 1):
        kit.chain('root', [(0, 0, 0.08), (0.12 * side, -0.12, 0.0)], [0.08, 0.05], bark)
    crown = leaves()
    parts.cluster(None, crown, (0, 0, 1.25), (0.6, 0.58, 0.5), 18, 0.36, embed=0.72)
    parts.cluster(None, crown, (0.05, -0.1, 1.68), (0.3, 0.3, 0.2), 6, 0.24, embed=0.7)
    fruit = mat('apple', '#E5483B', roughness=0.25, coat=0.6)
    for x, y, z in [(0.5, -0.45, 1.05), (0.2, -0.68, 1.3), (0.62, -0.05, 1.45), (-0.1, -0.62, 0.95)]:
        kit.sphere('apple', (x, y, z), (0.065,) * 3, fruit)


def tier(z, radius, height, m):
    """Eine Etage des Nadelbaums: runder, nach oben spitz zulaufender Kegel mit weicher Unterkante."""
    def cone(co):
        t = (co.z / height + 1) / 2
        k = max(0.04, max(0.0, 1 - t) ** 1.15) * (0.75 + 0.25 * min(1.0, t * 4))
        return Vector((co.x * k, co.y * k, max(co.z, -height * 0.6)))
    kit.sphere('tier', (0, 0, z), (radius, radius, height), m, deform=cone)


def tree_pine():
    trunk([(0, 0, 0), (0, 0, 0.5)], [0.1, 0.08])
    needles = leaves('#3E8F45')
    for z, r, h in [(0.75, 0.62, 0.5), (1.15, 0.5, 0.45), (1.52, 0.38, 0.4), (1.82, 0.26, 0.28)]:
        tier(z, r, h, needles)


def bush():
    parts.cluster(None, leaves(), (0, 0, 0.26), (0.36, 0.34, 0.26), 12, 0.2, min_z=-0.3, embed=0.75)


def blossom(loc, petal, center, size):
    """Blüte: fünf flache Blätter um einen gelben Kern, leicht zur Kamera geneigt."""
    hub = kit.empty('blossom', loc)
    hub.rotation_euler = (math.radians(-25), math.radians(20), 0)
    for i in range(5):
        a = i * 2 * math.pi / 5
        kit.sphere('petal', (math.cos(a) * size, math.sin(a) * size, 0), (size, size * 0.7, size * 0.25),
                   petal, rot=(0, 0, a), parent=hub)
    kit.sphere('center', (0, 0, size * 0.15), (size * 0.55,) * 3, center, parent=hub)


def bush_flower():
    bush()
    petal = mat('petal', '#F27CA6', roughness=0.5, subsurface=0.2)
    center = mat('center', '#FFD54A', roughness=0.4)
    points = parts.cluster_points(11, (0.44, 0.42, 0.36), (0, 0, 0.27), 0.0, embed=1.0)
    for x, y, z in points:
        blossom((x, y, z), petal, center, 0.055)


def flower_patch(petal_color):
    """Grasbüschel mit sieben Blumen unterschiedlicher Höhe."""
    stem = mat('stem', '#4E9A33', roughness=0.6, shadow=LEAF_SHADOW)
    petal = mat('petal', petal_color, roughness=0.5, subsurface=0.2)
    center = mat('center', '#FFF0B0' if petal_color.startswith('#FF') else '#FFD54A', roughness=0.4)
    spots = [(0, 0, 0.36), (0.16, -0.1, 0.28), (-0.14, -0.12, 0.3), (0.1, 0.15, 0.32), (-0.12, 0.13, 0.26),
             (0.24, 0.08, 0.22), (-0.02, -0.24, 0.24)]
    for x, y, h in spots:
        kit.chain('stem', [(x * 0.6, y * 0.6, 0), (x, y, h)], [0.02, 0.014], stem)
        blossom((x, y, h + 0.01), petal, center, 0.055)
    parts.cluster(None, stem, (0, 0, 0.04), (0.26, 0.26, 0.06), 12, 0.07, min_z=-0.2)


def pond():
    """Teich: Wasserfläche in einem Kranz runder Steine, Seerosenblatt, Schilf hinten."""
    water = mat('water', '#3AA6DD', roughness=0.08, coat=0.8)
    kit.sphere('water', (0, 0, -0.02), (0.82, 0.62, 0.04), water)
    stone = mat('stone', '#BBA98F', roughness=0.6, shadow='#6E5B4A')
    for i in range(22):
        a = i * 2 * math.pi / 22
        r = 0.085 + 0.03 * ((i * 5) % 3) / 2
        kit.sphere('stone', (math.cos(a) * 0.88, math.sin(a) * 0.68, 0.02), (r * 1.3, r * 1.1, r * 0.75), stone)
    pad = mat('pad', '#58A83A', roughness=0.4, shadow=LEAF_SHADOW)
    for x, y, s in [(0.25, -0.15, 0.13), (-0.3, 0.1, 0.1)]:
        kit.sphere('pad', (x, y, 0.025), (s, s, 0.012), pad)
    reed = mat('reed', '#4E9A33', roughness=0.6, shadow=LEAF_SHADOW)
    for x, y, h in [(-0.55, 0.5, 0.5), (-0.42, 0.58, 0.62), (-0.3, 0.62, 0.45)]:
        kit.chain('reed', [(x, y, 0), (x - 0.04, y, h)], [0.025, 0.01], reed)
        kit.sphere('cattail', (x - 0.04, y, h - 0.06), (0.03, 0.03, 0.08), mat('cattail', '#7A4A2A'))


OBJECTS = {
    'tree-round': (tree_round, dict(width=260, height=220, anchor_y=0.84)),
    'tree-pine': (tree_pine, dict(width=240, height=220, anchor_y=0.86)),
    'bush': (bush, dict(width=120, height=90, anchor_y=0.68)),
    'bush-flower': (bush_flower, dict(width=120, height=90, anchor_y=0.68)),
    'flowers-pink': (lambda: flower_patch('#F06A9A'), dict(width=100, height=80, anchor_y=0.7)),
    'flowers-yellow': (lambda: flower_patch('#FFD23F'), dict(width=100, height=80, anchor_y=0.7)),
    'pond': (pond, dict(width=200, height=130, anchor_y=0.5)),
}


def main():
    names = sys.argv[sys.argv.index('--') + 2:] if '--' in sys.argv else []
    for name, (build, sprite) in OBJECTS.items():
        if not names or name in names:
            parts.render_still(name, build, sprite)


main()
