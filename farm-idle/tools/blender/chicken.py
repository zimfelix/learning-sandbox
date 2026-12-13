"""Huhn als vorgerendertes Iso-Sprite (Blender, headless).

Aufruf:  blender -b -P tools/blender/chicken.py -- <ausgabeordner>
Ergebnis: chicken-0.png (Ruhe), chicken-1.png (pickt: Kopf vorne unten, Augen zu).
Großer Kopf auf kurzem Hals, praller Tropfenkörper mit hochgestelltem Schwanz.
"""
import math
import os
import sys

from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402

SPRITE = dict(width=90, height=96, anchor_y=0.8)
SCALE = 0.44
COLORS = dict(feather='#FFF8EE', wing='#F4E6D6', comb='#E5453B', beak='#F5A63A', leg='#F0A13C',
              lash='#3A221B')
POSES = [dict(neck=0.0, lid=-0.3), dict(neck=0.75, lid=1.45)]


def materials():
    m = {'feather': kit.material('feather', COLORS['feather'], roughness=0.75, subsurface=0.1),
         'wing': kit.material('wing', COLORS['wing'], roughness=0.75, subsurface=0.1),
         'comb': kit.material('comb', COLORS['comb'], roughness=0.4, subsurface=0.3),
         'beak': kit.material('beak', COLORS['beak'], roughness=0.3, coat=0.5),
         'leg': kit.material('leg', COLORS['leg'], roughness=0.4, coat=0.3),
         'lash': kit.material('lash', COLORS['lash'], roughness=0.5)}
    for key in ('feather', 'wing', 'comb'):
        kit.warm_shading(m[key], parts.WARM_SHADOW)
    return parts.eye_materials(m, m['feather'], m['lash'])


def plump(co):
    """Tropfenform: Brust vorne voll, hinten nach oben zum Schwanz gezogen."""
    lift = max(0.0, -co.x) * 0.55
    return Vector((co.x, co.y * (1 - 0.25 * max(0.0, -co.x)), co.z + lift * (co.z + 0.35)))


def body(root, m):
    kit.sphere('body', (-0.02, 0, 0.52), (0.4, 0.31, 0.32), m['feather'], parent=root, deform=plump)
    for i, (dx, dz, tilt) in enumerate([(-0.36, 0.9, -0.9), (-0.44, 0.82, -0.55), (-0.28, 0.96, -1.25)]):
        kit.sphere('tail', (dx, 0, dz), (0.2, 0.06 - 0.01 * i, 0.1), m['feather'], parent=root,
                   rot=(0, tilt, 0))
    for side in (-1, 1):
        kit.sphere('wing', (-0.08, side * 0.2, 0.58), (0.3, 0.13, 0.18), m['wing'], parent=root,
                   rot=(side * math.radians(-6), math.radians(-18), 0))


def legs(root, m):
    for side in (-1, 1):
        y = side * 0.11
        kit.chain('leg', [(0.0, y, 0.32), (0.02, y, 0.03)], [0.035, 0.03], m['leg'], parent=root)
        for spread in (-0.5, 0.0, 0.5):
            tip = (0.02 + 0.13 * math.cos(spread), y + 0.13 * math.sin(spread), 0.02)
            kit.chain('toe', [(0.02, y, 0.03), tip], [0.027, 0.018], m['leg'], parent=root)


def beak(skull, m):
    """Spitzer Schnabel: Kugel, die sich nach vorne zur Spitze verjüngt; darunter der Kehllappen."""
    taper = lambda co: Vector((co.x, co.y * (1 - 0.75 * max(0.0, co.x) / 0.15),
                               co.z * (1 - 0.6 * max(0.0, co.x) / 0.15)))
    kit.sphere('beak', (0.21, 0, -0.03), (0.15, 0.085, 0.07), m['beak'], parent=skull, deform=taper)
    kit.sphere('wattle', (0.17, 0, -0.15), (0.05, 0.04, 0.08), m['comb'], parent=skull)


def comb(skull, m):
    for i, (x, z, r) in enumerate([(0.11, 0.21, 0.07), (0.0, 0.27, 0.09), (-0.11, 0.23, 0.075)]):
        kit.sphere('comb', (x, 0, z), (r, 0.045, r * 1.25), m['comb'], parent=skull, rot=(0, -0.3 + 0.3 * i, 0))


def head(root, m, pose):
    pivot = kit.empty('neck-pivot', (0.16, 0, 0.66), parent=root)
    pivot.rotation_euler = (0, pose['neck'], 0)
    kit.chain('neck', [(0, 0, 0), (0.1, 0, 0.26)], [0.17, 0.15], m['feather'], parent=pivot)
    skull = kit.empty('head', (0.14, 0, 0.42), parent=pivot)
    kit.sphere('skull', (0, 0, 0), (0.23, 0.21, 0.22), m['feather'], parent=skull)
    beak(skull, m)
    comb(skull, m)
    for side in (-1, 1):
        parts.eye(skull, m, (0.1, side * 0.12, 0.05), side, pose['lid'], size=0.09, yaw=38)


def build(pose):
    m = materials()
    root = kit.empty('chicken', (0, 0, 0))
    body(root, m)
    legs(root, m)
    head(root, m, pose)
    root.scale = (SCALE, SCALE, SCALE)
    return root


parts.render_poses('chicken', build, POSES, SPRITE)
