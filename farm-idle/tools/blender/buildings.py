"""Gebäude als vorgerenderte Iso-Sprites: Scheune, Auftragstafel und zwei Zaunrichtungen.

Aufruf:  blender -b -P tools/blender/buildings.py -- <ausgabeordner> [name ...]
Bildschirm links vorne = Welt −y: dort sitzt das Scheunentor. Alle Kanten weich abgerundet (Bevel), keine Outlines.
"""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402
from kit import box, soften  # noqa: E402

WALL_W, WALL_L, WALL_H = 1.3, 1.6, 0.75  # Breite (x), Länge (y), Traufhöhe


def mat(name, color, roughness=0.7, shadow='#7A4A3A', **kw):
    return kit.warm_shading(kit.material(name, color, roughness=roughness, **kw), shadow)


def shingled(name, color, rows=16):
    """Dachmaterial mit Schindelreihen: Wellen-Textur entlang z hellt jede Reihe oben auf, unten bleibt eine dunkle Fuge."""
    m = kit.material(name, color, roughness=0.6)
    nodes, links = m.node_tree.nodes, m.node_tree.links
    wave = nodes.new('ShaderNodeTexWave')
    wave.bands_direction, wave.wave_profile = 'Z', 'SAW'
    wave.inputs['Scale'].default_value = rows / 6.0
    coords = nodes.new('ShaderNodeTexCoord')
    links.new(coords.outputs['Object'], wave.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = kit.linear('#4E362F')
    ramp.color_ramp.elements[1].color = kit.linear(color)
    ramp.color_ramp.elements[0].position = 0.08
    links.new(wave.outputs['Fac'], ramp.inputs['Fac'])
    links.new(ramp.outputs['Color'], nodes['Principled BSDF'].inputs['Base Color'])
    return kit.warm_shading(m, '#4A2E2A')


def prism(name, profile, y0, y1, m, bevel=0.03):
    """Profil in der x-z-Ebene entlang y extrudieren (Wände mit Giebel, Dach)."""
    n = len(profile)
    verts = [(x, y0, z) for x, z in profile] + [(x, y1, z) for x, z in profile]
    faces = [list(range(n))[::-1], list(range(n, 2 * n))]
    faces += [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return soften(kit.finish(obj, m, smooth=False), bevel)


def gambrel(half, eave_z, grow=0.0):
    """Mansarddach-Umriss: steiler unterer Knick, flacher oberer Teil."""
    h = half + grow
    return [(-h, eave_z - grow * 0.6), (-half * 0.62, eave_z + 0.42 + grow), (0, eave_z + 0.62 + grow),
            (half * 0.62, eave_z + 0.42 + grow), (h, eave_z - grow * 0.6)]


def barn_body(m):
    half = WALL_W / 2
    walls = [(half, 0.08), *gambrel(half, WALL_H)[::-1], (-half, 0.08)]
    prism('walls', walls[::-1], -WALL_L / 2, WALL_L / 2, m['wall'])
    box('base', (0, 0, 0.05), (WALL_W + 0.08, WALL_L + 0.08, 0.12), m['stone'], bevel=0.03)
    outer, inner = gambrel(half, WALL_H, 0.12), gambrel(half, WALL_H, 0.04)
    prism('roof', outer + inner[::-1], -WALL_L / 2 - 0.1, WALL_L / 2 + 0.1, m['roof'], bevel=0.02)
    for x in (-half, half):
        for y in (-WALL_L / 2, WALL_L / 2):
            box('corner', (x, y, WALL_H / 2 + 0.06), (0.07, 0.07, WALL_H - 0.04), m['trim'], bevel=0.015)


def planks(m):
    """Senkrechte Brettfugen auf der Torseite (−y) und der rechten Seite (+x)."""
    for i in range(1, 9):
        x = -WALL_W / 2 + i * WALL_W / 9
        box('seam', (x, -WALL_L / 2 - 0.003, 0.48), (0.012, 0.01, 0.75), m['seam'], bevel=0.0)
    for i in range(1, 11):
        y = -WALL_L / 2 + i * WALL_L / 11
        box('seam', (WALL_W / 2 + 0.003, y, 0.45), (0.01, 0.012, 0.66), m['seam'], bevel=0.0)


def door(m):
    """Zweiflügeliges Tor mit weißem Rahmen und X-Streben, darüber die Heuluke."""
    y = -WALL_L / 2 - 0.02
    box('door', (0, y, 0.38), (0.62, 0.04, 0.6), m['door'])
    for x, z, w, h in [(0, 0.69, 0.7, 0.06), (-0.33, 0.38, 0.06, 0.62), (0.33, 0.38, 0.06, 0.62),
                       (0, 0.38, 0.04, 0.6)]:
        box('frame', (x, y - 0.025, z), (w, 0.03, h), m['trim'], bevel=0.01)
    for side in (-1, 1):
        for sign in (-1, 1):
            box('brace', (side * 0.16, y - 0.03, 0.38), (0.045, 0.02, 0.66), m['trim'],
                rot=(0, sign * math.radians(26), 0), bevel=0.008)
    box('hatch', (0, y - 0.04, 1.05), (0.3, 0.03, 0.26), m['dark'])
    box('hatch-frame', (0, y - 0.035, 1.05), (0.38, 0.02, 0.34), m['trim'], bevel=0.01)


def barn():
    m = {'wall': mat('wall', '#C8443A', shadow='#6E2A2A'), 'roof': shingled('roof', '#7A5A50'),
         'trim': mat('trim', '#FFF6E8', shadow='#B99A8A'), 'door': mat('door', '#A9362F', shadow='#5E2424'),
         'stone': mat('stone', '#A9998A', shadow='#5E5248'), 'dark': kit.material('dark', '#3A2620'),
         'seam': kit.material('seam', '#8E2D28')}
    barn_body(m)
    planks(m)
    door(m)
    box('ridge', (0, 0, WALL_H + 0.66), (0.1, WALL_L + 0.24, 0.06), m['roof'], bevel=0.025)


BOARD_W, BOARD_Z0, BOARD_Z1 = 0.86, 0.2, 0.7  # Tafelbreite (x) und Unter-/Oberkante der Bretter


def board_materials():
    return {'post': mat('post', '#B07A45', shadow='#5E3A22'), 'panel': mat('panel', '#D9A066', shadow='#7A4C2A'),
            'trim': mat('board-trim', '#A0622D', shadow='#5A3219'), 'roof': shingled('board-roof', '#C8443A', rows=55),
            'paper': mat('paper', '#FFF7E3', roughness=0.8, shadow='#B99A8A'),
            'note': mat('note', '#FFE38A', roughness=0.8, shadow='#B0884A'),
            'pin': mat('pin', '#E0483C', roughness=0.3, shadow='#7E1E22', coat=0.5)}


def board_frame(m):
    """Zwei runde Pfosten, Brettertafel mit Rahmen und kleines rotes Satteldach entlang x."""
    for x in (-0.44, 0.44):
        kit.cylinder('post', (x, 0, 0.39), 0.05, 0.78, m['post'])
    height = BOARD_Z1 - BOARD_Z0
    for i in range(4):
        z = BOARD_Z0 + height * (i + 0.5) / 4
        box('plank', (0, 0, z), (BOARD_W, 0.05, height / 4 - 0.01), m['panel'], bevel=0.012)
    for z in (BOARD_Z0, BOARD_Z1):
        box('frame', (0, -0.005, z), (BOARD_W + 0.04, 0.07, 0.04), m['trim'], bevel=0.012)
    roof = [(-0.16, 0.0), (0.16, 0.0), (0.0, 0.13)]  # Giebel-Profil in y-z, entlang x extrudiert
    ridge = prism('roof', roof, -0.56, 0.56, m['roof'], bevel=0.03)
    ridge.rotation_euler = (0, 0, math.pi / 2)
    ridge.location = (0, 0, BOARD_Z1 + 0.03)
    for x in (-0.44, 0.44):
        kit.sphere('mound', (x, 0, 0.0), (0.08, 0.08, 0.04), m['trim'])


def board_notes(m):
    """Drei angepinnte Zettel auf der Vorderseite (−y), leicht schräg, mit roten Pinn-Nadeln."""
    y = -0.03
    for x, z, w, h, tilt, paper in [(-0.24, 0.45, 0.22, 0.3, 0.08, 'paper'), (0.02, 0.41, 0.2, 0.22, -0.1, 'note'),
                                     (0.26, 0.47, 0.22, 0.28, 0.05, 'paper')]:
        box('note', (x, y, z), (w, 0.012, h), m[paper], rot=(0, tilt, 0), bevel=0.004)
        for k in range(2):
            box('line', (x, y - 0.008, z + 0.04 - k * 0.06), (w * 0.6, 0.004, 0.012), m['trim'], rot=(0, tilt, 0),
                bevel=0.0)
        kit.sphere('pin', (x - math.sin(tilt) * h * 0.4, y - 0.02, z + h * 0.38), (0.022,) * 3, m['pin'])


def board():
    """Auftragstafel auf 2×1 Zellen: Ursprung = Mitte der Grundfläche, Zettel zur Bildschirmseite links vorne."""
    m = board_materials()
    board_frame(m)
    board_notes(m)


def fence(axis):
    """Ein Zaunstück entlang einer Kachelkante: zwei runde Pfosten mit Kappe, zwei Querlatten."""
    wood = mat('wood', '#D39A5E', shadow='#7A4C2A')
    along = (1, 0) if axis == 'x' else (0, 1)
    for s in (-0.5, 0.5):
        x, y = along[0] * s, along[1] * s
        kit.cylinder('post', (x, y, 0.22), 0.055, 0.44, wood)
        kit.sphere('cap', (x, y, 0.45), (0.065, 0.065, 0.05), wood)
    for z in (0.16, 0.32):
        size = (1.0, 0.035, 0.07) if axis == 'x' else (0.035, 1.0, 0.07)
        box('rail', (0, 0, z), size, wood, bevel=0.015)


OBJECTS = {
    'barn': (barn, dict(width=300, height=300, anchor_y=0.72)),
    'board': (board, dict(width=200, height=150, anchor_y=0.7)),
    'fence-a': (lambda: fence('x'), dict(width=150, height=110, anchor_y=0.68)),
    'fence-b': (lambda: fence('y'), dict(width=150, height=110, anchor_y=0.68)),
}


def main():
    names = sys.argv[sys.argv.index('--') + 2:] if '--' in sys.argv else []
    for name, (build, sprite) in OBJECTS.items():
        if not names or name in names:
            parts.render_still(name, build, sprite)


main()
