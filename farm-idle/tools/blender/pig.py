"""Schwein als vorgerendertes Iso-Sprite (Blender, headless).

Aufruf:  blender -b -P tools/blender/pig.py -- <ausgabeordner>
Ergebnis: pig-0.png (Ruhe), pig-1.png (blinzelt, Rüssel hebt sich, Ohren und Schwanz wackeln).
Modell blickt in +x; parts.render_poses dreht es nach vorne links.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402

SPRITE = dict(width=120, height=100, anchor_y=0.78)
SCALE = 0.5
COLORS = dict(skin='#F7B9B0', snout='#F29A98', nostril='#6E2C33', hoof='#8A5A55', inner_ear='#EE8E90',
              lash='#5A2E2E')
POSES = [dict(head=0.0, lid=-0.4, ear=0.0, tail=0.0), dict(head=-0.1, lid=1.45, ear=0.18, tail=0.6)]


def materials():
    m = {'skin': kit.material('skin', COLORS['skin'], roughness=0.55, subsurface=0.25),
         'snout': kit.material('snout', COLORS['snout'], roughness=0.4, subsurface=0.25),
         'nostril': kit.material('nostril', COLORS['nostril'], roughness=0.8),
         'hoof': kit.material('hoof', COLORS['hoof'], roughness=0.25, coat=0.6),
         'inner_ear': kit.material('inner_ear', COLORS['inner_ear'], roughness=0.5, subsurface=0.3),
         'lash': kit.material('lash', COLORS['lash'], roughness=0.5)}
    for key in ('skin', 'snout', 'inner_ear'):
        kit.warm_shading(m[key], parts.WARM_SHADOW)
    return parts.eye_materials(m, m['skin'], m['lash'])


def body(root, m):
    kit.sphere('body', (-0.04, 0, 0.66), (0.6, 0.44, 0.42), m['skin'], parent=root)
    for x in (0.34, -0.38):
        for y in (-0.22, 0.22):
            kit.chain('leg', [(x, y, 0.5), (x, y * 1.05, 0.1)], [0.16, 0.115], m['skin'], parent=root)
            kit.cylinder('hoof', (x + 0.01, y * 1.05, 0.05), 0.1, 0.1, m['hoof'], parent=root)


def tail(root, m, wiggle):
    """Ringelschwanz: kleine Spirale am Hinterteil."""
    points = []
    for i in range(7):
        a = i * 0.95 + wiggle
        points.append((-0.62 - 0.05 * i / 6, 0.06 * math.sin(a), 0.84 + 0.06 * math.cos(a) + 0.012 * i))
    kit.chain('tail', points, [0.035] * 6 + [0.025], m['skin'], parent=root)


def snout(skull, m):
    """Rüsselscheibe nach vorne (+x) mit zwei eingesenkten Nasenlöchern."""
    disc = kit.cylinder('snout', (0.42, 0, -0.12), 0.21, 0.22, m['snout'], parent=skull)
    disc.rotation_euler = (0, math.radians(90), 0)
    disc.scale = (0.78, 1.0, 1.0)
    face = (0, math.radians(90), 0)
    for side in (-1, 1):
        parts.nostril(skull, m['snout'], m['nostril'], (0.528, side * 0.08, -0.12), face, 0.05)


def ears(skull, m, flap):
    """Schlappohren: nach vorne über die Augen kippend."""
    for side in (-1, 1):
        ear = kit.sphere('ear', (0.04, side * 0.25, 0.39), (0.22, 0.14, 0.035), m['skin'], parent=skull,
                         rot=(0, math.radians(-38 + flap * 40), side * math.radians(28)))
        kit.sphere('ear-inner', (0.01, 0, 0.014), (0.15, 0.08, 0.02), m['inner_ear'], parent=ear)


def head(root, m, pose):
    pivot = kit.empty('neck-pivot', (0.5, 0, 0.76), parent=root)
    pivot.rotation_euler = (0, pose['head'], 0)
    skull = kit.empty('head', (0.24, 0, 0.0), parent=pivot)
    kit.sphere('skull', (0, 0, 0), (0.43, 0.45, 0.41), m['skin'], parent=skull)
    kit.sphere('cheeks', (0.14, 0, -0.14), (0.3, 0.42, 0.25), m['skin'], parent=skull)
    snout(skull, m)
    for side in (-1, 1):
        parts.eye(skull, m, (0.3, side * 0.17, 0.11), side, pose['lid'], size=0.115, yaw=24)
    ears(skull, m, pose['ear'])


def build(pose):
    m = materials()
    root = kit.empty('pig', (0, 0, 0))
    body(root, m)
    tail(root, m, pose['tail'])
    head(root, m, pose)
    root.scale = (SCALE, SCALE, SCALE)
    return root


parts.render_poses('pig', build, POSES, SPRITE)
