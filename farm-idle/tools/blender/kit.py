"""Bausteine für vorgerenderte Iso-Sprites in Blender (headless).

Kamera: orthografisch, 30° Neigung, 45° gedreht → Bodenraute exakt 2:1 (STYLE.md §6).
1 Blender-Einheit = eine Kachelkante; 128 px Kachelbreite ⇒ 128/√2 px pro Einheit (1×).
Logisches Raster: 1 Zelle = 0.5 Einheiten = 64×32 px Bodenraute bei 1× (ANALYSE.md, Boden und Raster).
Ein Beet = 1 Zelle, Tier-Basis 3×3 bzw. 2×2, Scheune ca. 4×4. Das Raster ist nur Logik, das Gras bleibt nahtlos.
Licht von oben links auf dem Bildschirm, weiche Schatten, Cycles mit echter Umgebungsverdeckung.
"""
import math
import os

import bpy
from mathutils import Vector

RES = 2
PREVIEW = float(os.environ.get('PREVIEW_ZOOM', '1'))  # nur für Detailprüfung, nie für Assets
PX_PER_UNIT = 128 / math.sqrt(2) * RES
CELL = 0.5  # Zellkante in Blender-Einheiten


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def linear(hex_color):
    """sRGB-Hex → lineare RGBA-Werte, wie Blender sie in Materialien erwartet."""
    channels = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return (*lin, 1.0)


def material(name, color, roughness=0.6, subsurface=0.0, coat=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = linear(color)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Subsurface Weight'].default_value = subsurface
    bsdf.inputs['Subsurface Radius'].default_value = (0.05, 0.03, 0.02)
    bsdf.inputs['Coat Weight'].default_value = coat
    return mat


def warm_shading(mat, tint, distance=0.12):
    """Gemalter Look: verdeckte Stellen werden warm getönt statt nur dunkler (wie handkolorierte Renders)."""
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes['Principled BSDF']
    base = bsdf.inputs['Base Color']
    ao = nodes.new('ShaderNodeAmbientOcclusion')
    ao.inputs['Distance'].default_value = distance
    mix = nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs['B'].default_value = linear(tint)
    if base.is_linked:
        links.new(base.links[0].from_socket, mix.inputs['A'])
    else:
        mix.inputs['A'].default_value = base.default_value
    invert = nodes.new('ShaderNodeMath')
    invert.operation = 'SUBTRACT'
    invert.inputs[0].default_value = 1.0
    links.new(ao.outputs['AO'], invert.inputs[1])
    links.new(invert.outputs['Value'], mix.inputs['Factor'])
    links.new(mix.outputs['Result'], base)
    return mat


def finish(obj, mat, parent=None, smooth=True):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    if parent is not None:
        obj.parent = parent
    return obj


def sphere(name, loc, scale, mat, rot=(0, 0, 0), parent=None, deform=None):
    """Verformbare Kugel; deform(v) darf jeden Vertex (Einheitskugel) verschieben."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    for v in obj.data.vertices:
        co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
        v.co = deform(co) if deform else co
    return finish(obj, mat, parent)


def chain(name, points, radii, mat, parent=None, levels=2):
    """Organischer Schlauch entlang von Punkten (Skin-Modifier + Subdivision Surface)."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [(i, i + 1) for i in range(len(points) - 1)], [])
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    skin = obj.modifiers.new('skin', 'SKIN')
    skin.use_smooth_shade = True
    for vertex, r in zip(obj.data.skin_vertices[0].data, radii):
        vertex.radius = (r, r)
    obj.data.skin_vertices[0].data[0].use_root = True
    sub = obj.modifiers.new('subsurf', 'SUBSURF')
    sub.levels = sub.render_levels = levels
    return finish(obj, mat, parent, smooth=False)


def torus(name, loc, rot, major, minor, mat, parent=None):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=rot, major_radius=major, minor_radius=minor,
                                     major_segments=48, minor_segments=16)
    obj = bpy.context.active_object
    obj.name = name
    return finish(obj, mat, parent)


def cylinder(name, loc, radius, depth, mat, parent=None, bevel_levels=2):
    """Zylinder mit weich abgerundeten Kanten (Subdivision Surface + Stützkanten)."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    bevel = obj.modifiers.new('bevel', 'BEVEL')
    bevel.width, bevel.segments = radius * 0.25, 3
    sub = obj.modifiers.new('subsurf', 'SUBSURF')
    sub.levels = sub.render_levels = bevel_levels
    return finish(obj, mat, parent)


def soften(obj, width=0.03):
    bevel = obj.modifiers.new('bevel', 'BEVEL')
    bevel.width, bevel.segments = width, 3
    return obj


def box(name, loc, size, m, rot=(0, 0, 0), bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name, obj.scale = name, size
    bpy.ops.object.transform_apply(scale=True)
    return soften(finish(obj, m, smooth=False), bevel)


def empty(name, loc, parent=None):
    obj = bpy.data.objects.new(name, None)
    obj.location = loc
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    return obj


def camera(width, height, anchor_y):
    """Ortho-Iso-Kamera; der Weltursprung landet bei anchor_y (von oben) im Bild."""
    elevation, azimuth = math.radians(30), math.radians(-45)
    direction = Vector((math.cos(elevation) * math.cos(azimuth), math.cos(elevation) * math.sin(azimuth),
                        math.sin(elevation)))
    cam_data = bpy.data.cameras.new('cam')
    cam_data.type = 'ORTHO'
    cam_data.ortho_scale = max(width, height) * RES / PX_PER_UNIT
    cam_data.shift_y = (anchor_y - 0.5) * height / max(width, height)
    cam = bpy.data.objects.new('cam', cam_data)
    cam.location = direction * 20
    cam.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam


def sun(name, direction_from, strength, angle_deg, color='#FFF1DC', shadow=True):
    data = bpy.data.lights.new(name, 'SUN')
    data.use_shadow = shadow
    data.energy = strength
    data.angle = math.radians(angle_deg)
    data.color = linear(color)[:3]
    obj = bpy.data.objects.new(name, data)
    obj.rotation_euler = (-Vector(direction_from)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(obj)


def lights():
    """Bildschirm-links = Welt (−1,−1); zum Betrachter = Welt (1,−1). Sonne oben links, Randlicht hinten rechts."""
    sun('key', (-0.5, -1.6, 2.4), 2.3, 12)
    sun('rim', (1.4, 1.6, 0.9), 1.2, 8, '#FFFFFF', shadow=False)  # nur Kantenlicht, kein zweiter Schlagschatten
    world = bpy.data.worlds.new('world')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = linear('#DCE8F2')
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.4
    bpy.context.scene.world = world


def ground():
    """Unsichtbarer Boden, der nur Schatten und Kontakt-AO zeigt."""
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0))
    bpy.context.active_object.is_shadow_catcher = True


def render(path, width, height, samples=160, border_px=28):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x, scene.render.resolution_y = int(width * RES * PREVIEW), int(height * RES * PREVIEW)
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = 'Standard'
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    clean_alpha(path, border_px=border_px)


def clean_alpha(path, haze=10, border_px=28):
    """Schleier des Schatten-Fängers kappen und Ränder weich ausblenden: kein sichtbares Sprite-Rechteck im Spiel."""
    import numpy as np
    image = bpy.data.images.load(path)
    w, h = image.size
    px = np.array(image.pixels[:]).reshape(h, w, 4)
    alpha = np.clip((px[..., 3] * 255 - haze) / (255 - haze), 0, 1)
    ys, xs = np.mgrid[0:h, 0:w]
    if border_px > 0:
        edge = np.minimum.reduce([xs, ys, w - 1 - xs, h - 1 - ys]) / (border_px * PREVIEW)
        alpha = alpha * np.clip(edge, 0, 1) ** 2
    px[..., 3] = alpha
    image.pixels[:] = px.ravel()
    image.save()
