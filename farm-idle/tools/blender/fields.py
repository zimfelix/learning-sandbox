"""Acker-Felder als vorgerenderte Iso-Sprites: leeres Beet, Weizen, Karotten und Mais in drei Wachstumsstufen.

Aufruf:  blender -b -P tools/blender/fields.py -- <ausgabeordner> [name ...]
Ein Beet belegt genau eine Zelle (kit.CELL): weich gerundeter Erdkörper mit 2 Furchen, Pflanzen 2×2.
Nebeneinander gesetzte Beete bilden ein Feld; der Rand bis zur Zellkante bleibt als Grasspalt frei.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402

SPRITE = dict(width=96, height=84, anchor_y=0.66)
BED = 0.42  # Kantenlänge des Erdkörpers; 0.5 − BED = Grasspalt zwischen zwei Beeten
TOP = 0.065  # Oberkante der Erde, dort wurzeln die Pflanzen
GRID = [(x, y) for x in (-0.1, 0.1) for y in (-0.1, 0.1)]


def mat(name, color, shadow, roughness=0.7, **kw):
    return kit.warm_shading(kit.material(name, color, roughness=roughness, **kw), shadow)


def bed():
    """Erdbeet: abgerundeter Quader, darauf zwei Furchen-Wülste entlang y."""
    soil = mat('soil', '#9A5F33', '#5A3219', roughness=0.9)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.03))
    body = bpy.context.active_object
    body.scale = (BED, BED, 0.06)
    bpy.ops.object.transform_apply(scale=True)
    bevel = body.modifiers.new('bevel', 'BEVEL')
    bevel.width, bevel.segments = 0.035, 4
    kit.finish(body, soil, smooth=True)
    ridge = mat('ridge', '#A86C3D', '#5A3219', roughness=0.9)
    for x in (-0.1, 0.1):
        kit.chain('ridge', [(x, -0.17, 0.06), (x, 0.17, 0.06)], [0.05, 0.05], ridge)


def wheat_plant(x, y, stage, green, gold):
    """Halmbüschel; ab Stufe 2 mit Ähren, Stufe 3 goldgelb und höher."""
    height = (0.09, 0.2, 0.27)[stage - 1]
    stalk = gold if stage == 3 else green
    for k in range(5):
        a = k * 2 * math.pi / 5 + x * 7 + y * 3
        lean = 0.02 + 0.045 * height / 0.27
        tip = (x + lean * math.cos(a), y + lean * math.sin(a), TOP + height * (0.8 + 0.05 * k))
        kit.chain('stalk', [(x, y, TOP), tip], [0.014, 0.01], stalk)
        if stage >= 2:
            kit.sphere('ear', (tip[0], tip[1], tip[2] + 0.03), (0.022, 0.022, 0.052), gold if stage == 3 else green,
                       rot=(math.sin(a) * -0.35, math.cos(a) * 0.35, 0))


def carrot_plant(x, y, stage, leaf, orange):
    """Fiedrige Blattbüschel; Stufe 3 zeigt die orange Rübenschulter in der Erde."""
    size = (0.07, 0.11, 0.15)[stage - 1]
    base = TOP + (0.045 if stage == 3 else 0.015)
    for k in range(6):
        a = k * 2 * math.pi / 6 + y * 5
        tip = (x + size * 0.5 * math.cos(a), y + size * 0.5 * math.sin(a), base + size * (0.75 + 0.08 * (k % 3)))
        mid = [(p + q) / 2 for p, q in zip((x, y, base), tip)]
        kit.chain('leaf', [(x, y, base), tip], [0.012, 0.008], leaf)
        r = 0.02 * size / 0.15 + 0.008
        kit.sphere('frond', tip, (r, r, r * 0.7), leaf)
        kit.sphere('frond', mid, (r * 0.7, r * 0.7, r * 0.5), leaf)
    if stage == 3:
        kit.sphere('carrot', (x, y, TOP + 0.015), (0.048, 0.048, 0.042), orange)


def blade(base, angle, length, width, pitch, m, sag=1.6):
    """Breites, flaches Maisblatt: abgeflachte Kugel, die vom Ansatz schräg nach außen ragt und zur Spitze absinkt."""
    droop = lambda co: Vector((co.x, co.y * (1 - 0.35 * max(co.x, 0) / length), co.z - sag * co.x * co.x / length))
    reach = Vector((math.cos(angle) * math.cos(pitch), math.sin(angle) * math.cos(pitch), math.sin(pitch)))
    center = Vector(base) + reach * length * 0.45
    return kit.sphere('blade', center, (length / 2, width / 2, 0.008), m, rot=(0, -pitch, angle), deform=droop)


def cob(stalk_top, angle, m):
    """Maiskolben mit Körnerreliefs, halb in zwei hellgrüne Hüllblätter gewickelt, schräg vom Stängel abstehend."""
    tilt = (0, 0.55, angle)
    out = Vector((math.cos(angle), math.sin(angle), 0)) * 0.04
    loc = Vector(stalk_top) + out
    kernels = lambda co: co * (1 + 0.06 * abs(math.sin(co.z * 160)) * abs(math.sin(math.atan2(co.y, co.x) * 6)))
    kit.sphere('cob', loc + Vector((0, 0, 0.022)), (0.032, 0.032, 0.072), m['cob'], rot=tilt, deform=kernels)
    for side in (-1, 1):
        husk = kit.sphere('husk', loc - Vector((0, 0, 0.016)), (0.034, 0.02, 0.064), m['husk'], rot=tilt)
        husk.rotation_euler.z = angle + side * 0.9


def corn_plant(x, y, stage, m):
    """Stufe 1 Sprosse aus drei Blättchen; ab Stufe 2 hoher Stängel mit breiten Blättern und Fahne, Stufe 3 mit Kolben."""
    turn = x * 9 + y * 5
    if stage == 1:
        for k in range(3):
            blade((x, y, TOP), turn + k * 2.1, 0.1, 0.045, 1.15, m['leaf'], sag=0.6)
        return
    height = (0.31, 0.34)[stage - 2]
    kit.chain('stalk', [(x, y, TOP), (x, y, TOP + height)], [0.022, 0.014], m['leaf'])
    for k, z in enumerate((0.04, 0.1, 0.16, 0.23)):
        blade((x, y, TOP + z * height / 0.31), turn + k * 2.4, 0.19 - 0.025 * k, 0.075, 0.6, m['leaf'])
    tassel = m['tassel'] if stage == 3 else m['leaf']
    for k in range(3):
        a = turn + k * 2.1
        tip = (x + 0.03 * math.cos(a), y + 0.03 * math.sin(a), TOP + height + 0.05)
        kit.chain('tassel', [(x, y, TOP + height - 0.01), tip], [0.008, 0.005], tassel)
    if stage == 3:
        cob((x, y, TOP + height * 0.5), -math.pi / 4 + (x + y) * 4, m)


def corn_materials():
    return {'leaf': mat('corn-leaf', '#6CC04A', '#2F6A2C', subsurface=0.08),
            'husk': mat('corn-husk', '#B5E655', '#5E8A2C', subsurface=0.1),
            'cob': mat('corn-cob', '#FFD23F', '#B0702A', 0.45, coat=0.2),
            'tassel': mat('corn-tassel', '#E9C46A', '#9A6A2A', 0.6)}


def field(crop=None, stage=0):
    bed()
    if crop == 'wheat':
        green, gold = mat('wheat-green', '#7DBA3E', '#3A6E2A'), mat('wheat-gold', '#F2C14A', '#A0662A', 0.5)
        for x, y in GRID:
            wheat_plant(x, y, stage, green, gold)
    elif crop == 'carrot':
        leaf = mat('carrot-leaf', '#5DAA36', '#2F6A2C', subsurface=0.08)
        orange = mat('carrot', '#F08A2C', '#9A4A1E', 0.4, coat=0.3)
        for x, y in GRID:
            carrot_plant(x, y, stage, leaf, orange)
    elif crop == 'corn':
        m = corn_materials()
        for x, y in GRID:
            corn_plant(x, y, stage, m)


OBJECTS = {'field-empty': lambda: field()}
OBJECTS.update({f'{c}-{s}': (lambda c=c, s=s: field(c, s)) for c in ('wheat', 'carrot', 'corn') for s in (1, 2, 3)})


def main():
    names = sys.argv[sys.argv.index('--') + 2:] if '--' in sys.argv else []
    for name, build in OBJECTS.items():
        if not names or name in names:
            parts.render_still(name, build, SPRITE, border_px=10)


main()
