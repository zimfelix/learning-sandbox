"""Kuh als vorgerendertes Iso-Sprite (Blender, headless).

Aufruf:  blender -b -P tools/blender/cow.py -- <ausgabeordner>
Ergebnis: cow-0.png (Ruhe), cow-1.png (blinzelt, Kopf gesenkt, Schwanz schwingt).
Modell blickt in +x und wird zur Kamera nach vorne links (−y) gedreht.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402

SPRITE = dict(width=140, height=120, anchor_y=0.78)
SCALE = 0.5
COLORS = dict(fur='#F7EEE6', spot='#2E211C', muzzle='#F3A391', nostril='#8A4038', horn='#EFDDB8',
              hoof='#4A342C', inner_ear='#F2A7A0', eye='#FFFFFF', iris='#2A1D16')
WARM_SHADOW = '#B98C80'  # warmer, rosa-brauner Schattenton statt Grau (Analyse §Licht)
POSES = [dict(head=0.0, lid=-0.45, tail=0.0), dict(head=0.14, lid=1.45, tail=0.12)]


def materials():
    m = {k: kit.material(k, c) for k, c in COLORS.items()}
    m['fur'] = kit.material('fur', COLORS['fur'], roughness=0.7, subsurface=0.12)
    m['muzzle'] = kit.material('muzzle', COLORS['muzzle'], roughness=0.45, subsurface=0.2)
    m['hoof'] = kit.material('hoof', COLORS['hoof'], roughness=0.25, coat=0.6)
    m['horn'] = kit.material('horn', COLORS['horn'], roughness=0.3, coat=0.4)
    m['iris'] = kit.material('iris', COLORS['iris'], roughness=0.1, coat=1.0)
    m['eye'] = kit.material('eye', COLORS['eye'], roughness=0.15, coat=0.5)
    m['spotted'] = spotted_fur()
    for key in ('fur', 'spotted', 'muzzle'):
        kit.warm_shading(m[key], WARM_SHADOW)
    return m


def spotted_fur():
    """Fell mit unregelmäßigen Flecken: Rauschen im Objektraum → harte Schwelle → Fleckfarbe."""
    mat = kit.material('spotted', COLORS['fur'], roughness=0.7, subsurface=0.12)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    coords = nodes.new('ShaderNodeTexCoord')
    noise = nodes.new('ShaderNodeTexNoise')
    noise.noise_dimensions = '4D'
    noise.inputs['W'].default_value = 3.0
    noise.inputs['Scale'].default_value = 2.3
    noise.inputs['Detail'].default_value = 1.5
    ramp = nodes.new('ShaderNodeValToRGB')
    stops = ramp.color_ramp.elements
    stops[0].position, stops[1].position = 0.505, 0.545
    stops[0].color, stops[1].color = kit.linear(COLORS['fur']), kit.linear(COLORS['spot'])
    halo = stops.new(0.528)  # heller Saum um jeden Fleck, wie gemalt
    halo.color = kit.linear('#FFFDFA')
    spot_edge = stops.new(0.536)
    spot_edge.color = kit.linear(COLORS['spot'])
    ramp.color_ramp.interpolation = 'EASE'
    links.new(coords.outputs['Object'], noise.inputs['Vector'])
    links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    links.new(ramp.outputs['Color'], nodes['Principled BSDF'].inputs['Base Color'])
    return mat


def barrel(co):
    """Rumpf: Schulter- und Hüfthöcker oben, leicht hängender Bauch."""
    x, y, z = co
    bump = 0.06 * math.exp(-((x - 0.42) / 0.2) ** 2) + 0.07 * math.exp(-((x + 0.5) / 0.18) ** 2)
    if z > 0:
        z += bump * (z / 0.42)
    else:
        z -= 0.05 * math.exp(-(x / 0.35) ** 2) * (-z / 0.42)
    return Vector((x, y * (1 + 0.08 * math.exp(-(x / 0.4) ** 2)), z))


def body(root, m):
    kit.sphere('body', (0, 0, 0.82), (0.78, 0.44, 0.42), m['spotted'], parent=root, deform=barrel)
    kit.sphere('udder', (-0.2, 0, 0.46), (0.17, 0.15, 0.12), m['muzzle'], parent=root)
    for x in (-0.26, -0.14):
        for y in (-0.06, 0.06):
            kit.sphere('teat', (x, y, 0.34), (0.028, 0.028, 0.05), m['muzzle'], parent=root)
    kit.chain('neck', [(0.45, 0, 0.9), (0.85, 0, 1.08)], [0.3, 0.26], m['fur'], parent=root)


def leg(root, m, x, y):
    """Kräftiger Oberschenkel, schmaleres Gelenk, Hinterbein mit leichtem Sprunggelenk-Knick."""
    back = x < 0
    knee = (x + (0.035 if back else 0.0), y * 1.04, 0.4)
    points = [(x - (0.03 if back else 0), y, 0.74), knee, (x + 0.01, y * 1.06, 0.17)]
    kit.chain('leg', points, [0.21 if back else 0.185, 0.125, 0.122], m['fur'], parent=root)
    hooves(root, m, x + 0.01, y * 1.06)


def hooves(root, m, x, y):
    """Gespaltener Huf: zwei schmale, glänzende Hälften mit kleiner Kerbe."""
    for side in (-1, 1):
        half = kit.cylinder('hoof', (x + 0.01, y + side * 0.063, 0.068), 0.13, 0.136, m['hoof'], parent=root)
        half.scale = (1.0, 0.47, 1.0)


def legs(root, m):
    for x in (0.42, -0.46):
        for y in (-0.2, 0.2):
            leg(root, m, x, y)


def tail(root, m, swing):
    end = (-0.86, swing + 0.04, 0.52)
    kit.chain('tail', [(-0.72, 0, 1.0), (-0.84, swing * 0.5, 0.78), end], [0.04, 0.034, 0.03], m['fur'],
              parent=root)
    kit.sphere('tuft', (end[0], end[1], end[2] - 0.07), (0.065, 0.065, 0.11), m['spot'], parent=root)


def flat_front(co):
    """Schnauze vorne etwas abgeflacht, damit die Nasenlöcher auf einer Fläche sitzen."""
    return Vector((co.x * (0.82 if co.x > 0 else 1), co.y, co.z))


def muzzle(head, m):
    kit.sphere('muzzle', (0.3, 0, -0.15), (0.34, 0.41, 0.28), m['muzzle'], parent=head, deform=flat_front)
    for side in (-1, 1):
        loc = (0.548, side * 0.15, -0.04)
        rot = (0, math.radians(62), side * math.radians(16))
        kit.torus('nostril-rim', loc, rot, 0.056, 0.011, m['muzzle'], parent=head)
        kit.sphere('nostril', loc, (0.05, 0.045, 0.014), m['nostril'], rot=rot, parent=head)


def eye(head, m, side, lid_angle):
    rig = kit.empty('eye-rig', (0.25, side * 0.17, 0.12), parent=head)
    rig.rotation_euler = (0, -0.35, side * math.radians(22))
    kit.sphere('eye', (0, 0, 0), (0.125, 0.125, 0.125), m['eye'], parent=rig)
    if lid_angle < 1.0:
        kit.sphere('iris', (0.078, 0, 0.004), (0.05, 0.075, 0.08), m['iris'], parent=rig)
        glint = kit.sphere('glint', (0.118, 0, 0.042), (0.014, 0.014, 0.014), m['eye'], parent=rig)
        glint.data.materials[0] = kit.material('glint', '#FFFFFF', roughness=0.0, coat=1.0)
    eyelid(rig, m, lid_angle)
    kit.sphere('brow', (-0.03, 0, 0.12), (0.06, 0.12, 0.03), m['fur'], parent=rig)


def lid_dome(rig, m, rotation):
    lid = kit.sphere('lid', (0, 0, 0), (0.134, 0.134, 0.134), m['fur'], parent=rig,
                     deform=lambda co: Vector((co.x, co.y, max(co.z, -0.004))))
    lid.rotation_euler = rotation
    return lid


def eyelid(rig, m, angle):
    """Kuppel über dem Auge; ihre dunkle Kante ist der Lidstrich. angle ≥ 1 = geschlossen (Ober- + Unterlid)."""
    closed = angle >= 1.0
    lid = lid_dome(rig, m, (0, 0 if closed else angle, 0))
    kit.torus('lash', (0, 0, -0.002), (0, 0, 0), 0.133, 0.009, m['spot'], parent=lid)
    if closed:
        lid_dome(rig, m, (math.pi, 0, 0))


def ears_and_horns(head, m):
    for side in (-1, 1):
        ear = kit.sphere('ear', (-0.08, side * 0.4, 0.14), (0.09, 0.2, 0.05), m['fur'], parent=head,
                         rot=(side * math.radians(18), 0, side * math.radians(-22)))
        kit.sphere('ear-inner', (0.022, 0, 0.012), (0.05, 0.13, 0.03), m['inner_ear'], parent=ear)
        kit.chain('horn', [(-0.02, side * 0.19, 0.29), (0.0, side * 0.29, 0.39), (-0.04, side * 0.33, 0.48)],
                  [0.055, 0.04, 0.018], m['horn'], parent=head)


def head(root, m, pose):
    pivot = kit.empty('neck-pivot', (0.62, 0, 0.98), parent=root)
    pivot.rotation_euler = (0, pose['head'], 0)
    skull = kit.empty('head', (0.33, 0, 0.16), parent=pivot)
    kit.sphere('skull', (0, 0, 0), (0.4, 0.37, 0.38), m['fur'], parent=skull)
    muzzle(skull, m)
    for side in (-1, 1):
        eye(skull, m, side, pose['lid'])
    ears_and_horns(skull, m)


def build(pose):
    kit.reset()
    m = materials()
    root = kit.empty('cow', (0, 0, 0))
    body(root, m)
    legs(root, m)
    tail(root, m, pose['tail'])
    head(root, m, pose)
    root.scale = (SCALE, SCALE, SCALE)
    root.rotation_euler = (0, 0, math.radians(-90))
    kit.camera(**SPRITE)
    kit.lights()
    kit.ground()


def main():
    out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
    for i, pose in enumerate(POSES):
        build(pose)
        kit.render(os.path.join(os.path.abspath(out), f'cow-{i}.png'), SPRITE['width'], SPRITE['height'])


main()
