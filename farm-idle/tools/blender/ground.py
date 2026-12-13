"""Boden-Kacheln als vorgerenderte Iso-Sprites: grass, soil, water (flach) und cliff (Inselrand mit Erdwand).

Aufruf:  blender -b -P tools/blender/ground.py -- <ausgabeordner>
Nahtlos: Texturen sind periodisches Rauschen (FFT) mit Periode = eine Kachel, gemappt auf Objektkoordinaten.
Die Kachelfläche ist minimal größer als 1×1, damit Nachbarn sich um ~1 px überlappen (keine Haarlinien).
"""
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402

TEX = 256
OVERLAP = 1.012
WALL = 0.6  # Höhe der Erdwand in Kacheleinheiten (≈ 48 px bei 1×)
PALETTES = {
    'grass': ['#5A9A2B', '#78BE39', '#9BD24E', '#B9E06A'],
    'soil': ['#7E4A22', '#9C6234', '#B97A47', '#D29A66'],
    'water': ['#2A8FCB', '#3BA8DF', '#5EC2EC', '#BDEBFA'],
    'earth': ['#5E3A20', '#7A4C2A', '#946036', '#A9764A'],
}


def periodic_noise(cycles, seed):
    """Glattes Rauschen, das sich nach TEX Pixeln exakt wiederholt: weißes Rauschen im Frequenzraum tiefpassfiltern."""
    rng = np.random.default_rng(seed)
    freq = np.fft.fftfreq(TEX) * TEX
    radius = np.sqrt(freq[:, None] ** 2 + freq[None, :] ** 2)
    spectrum = np.fft.fft2(rng.standard_normal((TEX, TEX))) * np.exp(-(radius / cycles) ** 2)
    field = np.real(np.fft.ifft2(spectrum))
    return (field - field.min()) / (field.max() - field.min())


def colorize(value, palette):
    """Wert 0..1 → Farbe entlang der Palette (lineare Farben, wie Blender sie erwartet)."""
    stops = np.array([kit.linear(c)[:3] for c in palette])
    pos = np.clip(value, 0, 1) * (len(stops) - 1)
    i = np.minimum(pos.astype(int), len(stops) - 2)
    t = (pos - i)[..., None]
    return stops[i] * (1 - t) + stops[i + 1] * t


def ground_value(kind, seed):
    """Mischung aus großen Flecken und feiner Körnung; Wasser bekommt helle Wellenkämme."""
    big, fine = periodic_noise(3, seed), periodic_noise(26, seed + 1)
    if kind == 'water':
        crest = np.clip((periodic_noise(7, seed + 2) - 0.72) * 5, 0, 1) * 0.35
        return 0.2 + 0.45 * big + 0.05 * fine + crest
    if kind == 'earth':
        return earth_value(big, fine)
    return 0.15 + 0.5 * big + 0.35 * fine


def earth_value(big, fine):
    """Erdschichten + Schatten: dunkles Band direkt unter der Grasdecke und am Wasser.
    Wand-Mapping v = z: Zeile TEX entspricht z = 0 (Oberkante), Zeile (1 − WALL)·TEX dem Wandfuß."""
    v = (np.arange(TEX) / TEX)[:, None]
    layers = 0.5 + 0.5 * np.sin(v * 7 * np.pi)
    under_grass = np.clip((v - 0.9) / 0.1, 0, 1) ** 2
    at_water = np.clip(1 - (v - (1 - WALL)) / 0.12, 0, 1) ** 2
    return 0.15 + 0.3 * big + 0.3 * fine + 0.3 * layers - 0.55 * under_grass - 0.35 * at_water


def texture_image(name, kind, seed):
    rgb = colorize(ground_value(kind, seed), PALETTES[kind])
    rgba = np.concatenate([rgb, np.ones((TEX, TEX, 1))], axis=2)
    img = bpy.data.images.new(name, TEX, TEX, float_buffer=True)
    img.pixels.foreach_set(rgba.astype(np.float32).ravel())
    img.pack()
    return img


def wall_coords(nodes, links, split, join):
    """Wand-Mapping u = x + y, v = z: auf der +x-Seite läuft u mit y, auf der −y-Seite mit x, an der Ecke stetig."""
    add = nodes.new('ShaderNodeMath')
    links.new(split.outputs['X'], add.inputs[0])
    links.new(split.outputs['Y'], add.inputs[1])
    links.new(add.outputs['Value'], join.inputs['X'])
    links.new(split.outputs['Z'], join.inputs['Y'])


def texture_node(mat, name, kind, seed, wall):
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    coords, split, join = (nodes.new(t) for t in ('ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ',
                                                   'ShaderNodeCombineXYZ'))
    links.new(coords.outputs['Object'], split.inputs['Vector'])
    if wall:
        wall_coords(nodes, links, split, join)
    else:
        links.new(split.outputs['X'], join.inputs['X'])
        links.new(split.outputs['Y'], join.inputs['Y'])
    tex = nodes.new('ShaderNodeTexImage')
    tex.image, tex.extension, tex.interpolation = texture_image(name, kind, seed), 'REPEAT', 'Cubic'
    links.new(join.outputs['Vector'], tex.inputs['Vector'])
    return tex


def textured(name, kind, wall=False, seed=7, roughness=0.8, bump=0.25):
    """Material mit nahtloser Kacheltextur und leichtem Relief (Bump aus derselben Textur)."""
    mat = kit.material(name, '#FFFFFF', roughness=roughness)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    tex = texture_node(mat, name, kind, seed, wall)
    links.new(tex.outputs['Color'], nodes['Principled BSDF'].inputs['Base Color'])
    height = nodes.new('ShaderNodeBump')
    height.inputs['Strength'].default_value = bump
    links.new(tex.outputs['Color'], height.inputs['Height'])
    links.new(height.outputs['Normal'], nodes['Principled BSDF'].inputs['Normal'])
    return mat


def slab(name, mat, top=0.0):
    bpy.ops.mesh.primitive_plane_add(size=OVERLAP, location=(0, 0, top))
    return kit.finish(bpy.context.active_object, mat, smooth=False)


def wall(name, mat, loc, size):
    """Senkrechte Erdwand an der vorderen Kante (Würfel, nur die sichtbaren Seiten zählen)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.scale = size
    return kit.finish(obj, mat, smooth=False)


def stones(mat):
    """Ein paar eingesunkene Steine in der Wand, unregelmäßig verteilt."""
    for x, y, z, r in [(0.5, -0.12, -0.36, 0.06), (0.16, -0.5, -0.24, 0.045), (-0.34, -0.5, -0.46, 0.065)]:
        kit.sphere('stone', (x, y, z), (r * 1.2, r * 1.2, r * 0.8), mat)


def cliff():
    slab('top', textured('grass', 'grass'), top=0.002)
    earth = textured('earth', 'earth', wall=True, seed=11, bump=0.6)
    wall('wall', earth, (0, 0, -WALL / 2), (OVERLAP, OVERLAP, WALL))
    stones(kit.material('stone', '#A8957E', roughness=0.6))


def build(kind):
    kit.reset()
    if kind == 'cliff':
        cliff()
        sprite = dict(width=128, height=128, anchor_y=0.25)
    else:
        slab(kind, textured(kind, kind, roughness=0.25 if kind == 'water' else 0.85,
                            bump=0.1 if kind == 'water' else 0.3))
        sprite = dict(width=128, height=64, anchor_y=0.5)
    kit.camera(**sprite)
    kit.lights()
    return sprite


def main():
    for kind in ('grass', 'soil', 'water', 'cliff'):
        sprite = build(kind)
        kit.render(os.path.join(parts.output_dir(), f'{kind}.png'), sprite['width'], sprite['height'],
                   samples=64, border_px=0)


main()
