"""Schaf als vorgerendertes Iso-Sprite (Blender, headless).

Aufruf:  blender -b -P tools/blender/sheep.py -- <ausgabeordner>
Ergebnis: sheep-0.png (Ruhe), sheep-1.png (blinzelt, Kopf gesenkt, Ohren hängen).
Wolle = viele große Locken-Wülste auf einem Kern (ANALYSE.md §3: eigener Schatten pro Locke, keine Haare).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402

SPRITE = dict(width=130, height=115, anchor_y=0.8)
SCALE = 0.5
COLORS = dict(wool='#FDF7EC', face='#7A5547', nose='#4A2F28', leg='#5E4136', hoof='#2F2220',
              inner_ear='#C98A7C', lash='#2A1A15')
POSES = [dict(head=0.0, lid=-0.35, ear=0.0), dict(head=0.22, lid=1.45, ear=0.25)]


def materials():
    m = {'wool': kit.material('wool', COLORS['wool'], roughness=0.85, subsurface=0.1),
         'face': kit.material('face', COLORS['face'], roughness=0.5, subsurface=0.15),
         'nose': kit.material('nose', COLORS['nose'], roughness=0.3, coat=0.3),
         'leg': kit.material('leg', COLORS['leg'], roughness=0.55),
         'hoof': kit.material('hoof', COLORS['hoof'], roughness=0.25, coat=0.6),
         'inner_ear': kit.material('inner_ear', COLORS['inner_ear'], roughness=0.5, subsurface=0.3),
         'lash': kit.material('lash', COLORS['lash'], roughness=0.5)}
    kit.warm_shading(m['wool'], '#CDB2A4', distance=0.1)
    kit.warm_shading(m['face'], '#4E3129')
    return parts.eye_materials(m, m['face'], m['lash'])


def legs(root, m):
    for x in (0.36, -0.36):
        for y in (-0.19, 0.19):
            kit.chain('leg', [(x, y, 0.5), (x, y, 0.1)], [0.08, 0.07], m['leg'], parent=root)
            kit.cylinder('hoof', (x + 0.01, y, 0.045), 0.075, 0.09, m['hoof'], parent=root)


def face(skull, m):
    """Langes, schmales Gesicht nach vorne, dunkle Nase mit Nasenlöchern, Mund als Kerbe."""
    kit.sphere('face', (0.14, 0, -0.08), (0.36, 0.25, 0.25), m['face'], parent=skull, rot=(0, 0.35, 0))
    kit.sphere('muzzle', (0.4, 0, -0.2), (0.16, 0.2, 0.15), m['face'], parent=skull)
    nose = (0, math.radians(60), 0)
    for side in (-1, 1):
        parts.nostril(skull, m['face'], m['nose'], (0.53, side * 0.065, -0.14), nose, 0.03)


def ears(skull, m, droop):
    for side in (-1, 1):
        ear = kit.sphere('ear', (-0.04, side * 0.3, 0.06), (0.08, 0.19, 0.04), m['face'], parent=skull,
                         rot=(side * math.radians(-15 - droop * 60), 0, side * math.radians(-15)))
        kit.sphere('ear-inner', (0.02, 0, 0.016), (0.045, 0.13, 0.02), m['inner_ear'], parent=ear)


def head(root, m, pose):
    pivot = kit.empty('neck-pivot', (0.5, 0, 0.88), parent=root)
    pivot.rotation_euler = (0, pose['head'], 0)
    skull = kit.empty('head', (0.24, 0, 0.08), parent=pivot)
    skull.scale = (1.18, 1.18, 1.18)
    face(skull, m)
    for side in (-1, 1):
        parts.eye(skull, m, (0.16, side * 0.15, 0.06), side, pose['lid'], size=0.105, yaw=30)
    ears(skull, m, pose['ear'])
    parts.cluster(skull, m['wool'], (-0.06, 0, 0.18), (0.18, 0.22, 0.1), 9, 0.11)


def build(pose):
    m = materials()
    root = kit.empty('sheep', (0, 0, 0))
    parts.cluster(root, m['wool'], (-0.04, 0, 0.76), (0.56, 0.42, 0.37), 34, 0.24)
    kit.sphere('tail', (-0.66, 0, 0.84), (0.1, 0.1, 0.1), m['wool'], parent=root)
    legs(root, m)
    head(root, m, pose)
    root.scale = (SCALE, SCALE, SCALE)
    return root


parts.render_poses('sheep', build, POSES, SPRITE)
