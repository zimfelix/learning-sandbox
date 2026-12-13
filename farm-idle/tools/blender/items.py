"""Produkte und UI-Icons als vorgerenderte Iso-Sprites: Milchkanne, Wollballen, Eiernest, Trüffel,
Ernte (Weizengarbe, Karottenbund, Maiskolben) sowie Münze und Stern für die Anzeige.

Aufruf:  blender -b -P tools/blender/items.py -- <ausgabeordner> [name ...]
UI-Icons: blender -b -P tools/blender/items.py -- public/assets/icons --icons [name ...]
  (ohne Schattenfänger, quadratisch, Kamera auf den Umriss des Motivs zugeschnitten, gleiches Licht)
Jedes Produkt steht mit z = 0 auf dem Boden; im Spiel liegt es auf der Plattform der Tier-Basis
(bases.PRODUCT_SPOT, angehoben um bases.PLATFORM_TOP). Übergroß, damit es auf 1×2 Zellen lesbar ist.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
import parts  # noqa: E402

SPRITE = dict(width=84, height=84, anchor_y=0.7)
ICON_SIZE = 80  # 1×-Kantenlänge; Datei = ICON_SIZE * kit.RES (160 px)
ICON_MARGIN = 0.04  # Rand je Seite als Anteil der Bildkante


def mat(name, color, shadow, roughness=0.6, **kw):
    return kit.warm_shading(kit.material(name, color, roughness=roughness, **kw), shadow)


def milk():
    """Metall-Milchkanne mit blauem Band, Schulter, Hals, Deckel und zwei Seitengriffen."""
    steel = mat('steel', '#DCE4EA', '#7E8C9A', roughness=0.3, coat=0.4)
    band = mat('band', '#3F8FD0', '#1F4F7A', roughness=0.35, coat=0.3)
    kit.cylinder('body', (0, 0, 0.13), 0.11, 0.26, steel)
    kit.sphere('shoulder', (0, 0, 0.26), (0.11, 0.11, 0.07), steel)
    kit.cylinder('neck', (0, 0, 0.32), 0.06, 0.1, steel)
    kit.cylinder('lid', (0, 0, 0.375), 0.075, 0.035, steel)
    kit.sphere('knob', (0, 0, 0.405), (0.025, 0.025, 0.02), steel)
    kit.torus('band', (0, 0, 0.15), (0, 0, 0), 0.112, 0.016, band)
    for side in (-1, 1):
        kit.torus('handle', (0, side * 0.115, 0.23), (math.pi / 2, 0, 0), 0.04, 0.011, steel)


def wool():
    """Wollballen: ruhige Locken auf einem länglichen Kern (entlang y wie die Plattform), mit Schnur verschnürt."""
    fleece = kit.material('fleece', '#FDF7EC', roughness=0.85, subsurface=0.1)
    kit.warm_shading(fleece, '#CDB2A4', distance=0.08)
    twine = mat('twine', '#B8854E', '#6E4A28', roughness=0.8)
    parts.cluster(None, fleece, (0, 0, 0.13), (0.15, 0.22, 0.12), 14, 0.09, min_z=-0.3, embed=0.78)
    for y in (-0.08, 0.08):
        ring = kit.torus('twine', (0, y, 0.13), (math.pi / 2, 0, 0), 0.14, 0.008, twine)
        ring.scale = (1.15, 1.0, 0.95)


def nest_straw(m, radius, count):
    for i in range(count):
        a = i * 2 * math.pi / count
        p = (radius * math.cos(a), radius * math.sin(a), 0.07 + 0.01 * (i % 3))
        d = (-math.sin(a) * 0.07, math.cos(a) * 0.07, 0.01 * (i % 2))
        kit.chain('straw', [(p[0] - d[0], p[1] - d[1], p[2]), (p[0] + d[0], p[1] + d[1], p[2] + d[2])],
                  [0.009, 0.007], m[i % 2], levels=1)


def egg():
    """Strohnest mit drei cremeweißen Eiern."""
    hay = [mat('hay', '#EBCB6A', '#A07A2E', roughness=0.8), mat('hay-dark', '#CFA548', '#8A6426', roughness=0.8)]
    shell = mat('shell', '#FBF1E0', '#C9A88E', roughness=0.35, subsurface=0.15)
    nest = kit.torus('nest', (0, 0, 0.04), (0, 0, 0), 0.12, 0.05, hay[0])
    nest.scale = (1, 1, 0.75)
    kit.sphere('nest-floor', (0, 0, 0.02), (0.12, 0.12, 0.025), hay[1])
    nest_straw(hay, 0.12, 22)
    nest_straw(hay, 0.155, 18)
    for x, y, tilt in [(-0.035, -0.04, 0.3), (0.045, -0.02, -0.25), (0.0, 0.05, 0.1)]:
        kit.sphere('egg', (x, y, 0.085), (0.055, 0.055, 0.072), shell, rot=(tilt, tilt * 0.5, 0),
                   deform=lambda co: Vector((co.x, co.y, co.z * (1.12 if co.z > 0 else 0.92))))


def truffle():
    """Drei knollige, dunkle Trüffel auf einem grünen Blatt."""
    skin = mat('truffle', '#74513C', '#3A2418', roughness=0.7, coat=0.15)
    leaf = mat('leaf', '#6DB33F', '#2F6A2C', roughness=0.6, subsurface=0.08)
    blade = kit.sphere('leaf', (0, 0, 0.008), (0.15, 0.22, 0.012), leaf, rot=(0, 0, 0.3))
    blade.rotation_euler = (0.05, 0, 0.3)
    bumpy = lambda co: co * (1 + 0.09 * math.sin(co.x * 90) * math.sin(co.y * 85) * math.sin(co.z * 95))
    for x, y, r in [(0.03, -0.07, 0.072), (-0.05, 0.0, 0.068), (0.045, 0.07, 0.06)]:
        kit.sphere('truffle', (x, y, 0.02 + r * 0.8), (r, r, r * 0.85), skin, deform=bumpy)


def sheaf():
    """Gebundene Weizengarbe: Halmbündel, oben aufgefächert mit Ähren, in der Mitte mit Schnur gebunden."""
    straw = mat('straw', '#F2C14A', '#A0662A', roughness=0.55)
    ear = mat('ear', '#F7CF5A', '#A0662A', roughness=0.5)
    twine = mat('twine', '#B8854E', '#6E4A28', roughness=0.8)
    for i in range(11):
        a, r = i * 2.4, 0.035 * math.sqrt((i + 0.5) / 11)
        fan = 0.09 * (0.5 + r / 0.035)
        foot = (r * math.cos(a) * 1.6, r * math.sin(a) * 1.6, 0.01)
        tip = (fan * math.cos(a), fan * math.sin(a), 0.36 - 0.03 * (i % 3))
        kit.chain('straw', [foot, (r * math.cos(a), r * math.sin(a), 0.17), tip], [0.016, 0.014, 0.012], straw)
        kit.sphere('ear', (tip[0] * 1.08, tip[1] * 1.08, tip[2] + 0.045), (0.032, 0.032, 0.064), ear,
                   rot=(-math.sin(a) * 0.4, math.cos(a) * 0.4, 0))
    kit.torus('band', (0, 0, 0.16), (0, 0, 0), 0.058, 0.016, twine)


def carrot_root(start, direction, length, m):
    """Eine liegende Karotte als spitz zulaufender Schlauch, am dicken Ende drei breite Fiederblätter."""
    d = Vector(direction).normalized()
    s = Vector(start)
    points = [s, s + d * length * 0.45, s + d * length]
    kit.chain('carrot', [tuple(p) for p in points], [0.05, 0.036, 0.009], m['orange'])
    for k in (-1, 0, 1):
        a = math.atan2(-d.y, -d.x) + k * 0.55
        reach = Vector((math.cos(a), math.sin(a), 1.3 - 0.4 * abs(k))).normalized()
        tip = s + reach * 0.17
        kit.chain('stem', [tuple(s), tuple(s + reach * 0.06)], [0.012, 0.009], m['leaf'])
        leaf = kit.sphere('leaf', tuple(s + reach * 0.12), (0.07, 0.038, 0.01), m['leaf'])
        leaf.rotation_euler = (0, -math.asin(reach.z), a)
        kit.sphere('frond', tuple(tip), (0.032, 0.032, 0.022), m['leaf'])


def carrot_bunch():
    """Bund aus drei liegenden Karotten, Spitzen nach rechts vorne, Grün hinten links gebündelt."""
    m = {'orange': mat('carrot', '#F5872A', '#9A4A1E', roughness=0.4, coat=0.3),
         'leaf': mat('carrot-leaf', '#6CC04A', '#2F6A2C', subsurface=0.08)}
    for start, direction in [((-0.08, -0.02, 0.05), (1, 0.15, -0.12)), ((-0.06, 0.07, 0.05), (0.8, 0.6, -0.12)),
                             ((-0.04, 0.02, 0.1), (1, 0.4, -0.25))]:
        carrot_root(start, direction, 0.25, m)


def husk_shape(co):
    """Hüllblatt-Verformung (Länge lokal z, 0.12): zum freien Ende (−z) spitz, quer gewölbt, nach außen gebogen."""
    t = (co.z + 0.12) / 0.24
    width = min(1.0, 0.15 + t * 1.4)
    return Vector((co.x - 6 * (co.y * width) ** 2 + 3 * min(co.z, 0) ** 2, co.y * width, co.z))


def husk_leaf(rig, a, tilt, m):
    """Ein zurückgeklapptes Hüllblatt am Stielende des Kolbens: Winkel a um die Kolbenachse, tilt = Aufklappen."""
    r = 0.05 + tilt * 0.03
    leaf = kit.sphere('husk', (r * math.cos(a), r * math.sin(a), -0.15), (0.012, 0.055, 0.12), m['husk'],
                      parent=rig, deform=husk_shape)
    leaf.rotation_euler = (0, -tilt, a)


def corn_cob(loc, yaw, spread, m):
    """Liegender Maiskolben (Achse lokal z) mit Körnerrelief; die Hüllblätter sind am Stielende zurückgeklappt."""
    rig = kit.empty('cob-rig', loc)
    rig.rotation_euler = (0, math.radians(90), yaw)
    kernels = lambda co: co * (1 + 0.1 * abs(math.sin(co.z * 95) * math.sin(math.atan2(co.y, co.x) * 6)))
    kit.sphere('cob', (0, 0, 0.02), (0.058, 0.058, 0.15), m['cob'], parent=rig, deform=kernels)
    for k in range(3):
        husk_leaf(rig, k * 2.1 + 0.6, spread, m)
    kit.chain('stalk', [(0, 0, -0.12), (0, 0, -0.2)], [0.026, 0.02], m['husk'], parent=rig)


def corn_pair():
    """Zwei Maiskolben mit zurückgeklappten Hüllblättern, der vordere weiter geschält."""
    m = {'cob': mat('corn-cob', '#FFD23F', '#B0702A', roughness=0.45, coat=0.2),
         'husk': mat('corn-husk', '#B5E655', '#5E8A2C', subsurface=0.1)}
    corn_cob((-0.02, 0.07, 0.06), math.radians(20), 0.15, m)
    corn_cob((0.05, -0.05, 0.06), math.radians(-10), 0.45, m)


def icon_rig(z, turn=25):
    """Aufrecht stehendes Icon, Vorderseite (lokal +z) zum Betrachter, leicht gedreht und zurückgelehnt."""
    rig = kit.empty('icon-rig', (0, 0, z))
    rig.rotation_euler = (math.radians(72), 0, math.radians(45 + turn))
    return rig


def coin():
    """Dicke Goldmünze mit geprägtem Rand und eigener Ähre als Motiv."""
    gold = mat('gold', '#F2A922', '#9A5424', roughness=0.3, coat=0.5)
    relief = mat('gold-light', '#FFE066', '#B07A2A', roughness=0.3, coat=0.5)
    rig = icon_rig(0.18)
    kit.cylinder('disc', (0, 0, 0), 0.17, 0.075, gold, parent=rig)
    for z in (-0.036, 0.036):
        kit.torus('rim', (0, 0, z), (0, 0, 0), 0.152, 0.022, relief, parent=rig)
    kit.chain('stem', [(0, -0.09, 0.038), (0, 0.07, 0.038)], [0.013, 0.01], relief, parent=rig)
    for k in range(3):
        y = -0.02 + k * 0.042
        for side in (-1, 1):
            grain = kit.sphere('grain', (side * 0.026, y, 0.038), (0.018, 0.032, 0.012), relief, parent=rig)
            grain.rotation_euler.z = side * -0.5
    kit.sphere('grain', (0, 0.1, 0.038), (0.017, 0.03, 0.012), relief, parent=rig)


def star_mesh(name, outer, inner, depth, m):
    """Praller Stern: Zacken-Umriss in der x-y-Ebene, Mitte vorne und hinten aufgewölbt, dann weich unterteilt."""
    ring = [((outer if i % 2 == 0 else inner) * math.sin(i * math.pi / 5),
             (outer if i % 2 == 0 else inner) * math.cos(i * math.pi / 5)) for i in range(10)]
    verts = [(x, y, depth * 0.35) for x, y in ring] + [(x, y, -depth * 0.35) for x, y in ring]
    verts += [(0, 0, depth), (0, 0, -depth)]
    faces = [(i, (i + 1) % 10, 20) for i in range(10)] + [((i + 1) % 10 + 10, i + 10, 21) for i in range(10)]
    faces += [(i + 10, (i + 1) % 10 + 10, (i + 1) % 10, i) for i in range(10)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    sub = obj.modifiers.new('subsurf', 'SUBSURF')
    sub.levels = sub.render_levels = 3
    return kit.finish(obj, m)


def star():
    """Pralles, abgerundetes Goldstern-Icon (Erfahrung/Stufe)."""
    gold = mat('star-gold', '#FFC93A', '#A0602A', roughness=0.3, coat=0.5)
    rig = icon_rig(0.2, turn=15)
    star_mesh('star', 0.27, 0.13, 0.07, gold).parent = rig


OBJECTS = {'milk': milk, 'wool': wool, 'egg': egg, 'truffle': truffle, 'wheat': sheaf, 'carrot': carrot_bunch,
           'corn': corn_pair, 'coin': coin, 'star': star}


def silhouette_box(cam):
    """Umriss aller Meshes in Kamera-Koordinaten (x, y) nach Modifiern: (min_x, min_y, max_x, max_y)."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    to_cam = cam.matrix_world.inverted()
    xs, ys = [], []
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH':
            continue
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        for v in mesh.vertices:
            co = to_cam @ (evaluated.matrix_world @ v.co)
            xs.append(co.x)
            ys.append(co.y)
        evaluated.to_mesh_clear()
    return min(xs), min(ys), max(xs), max(ys)


def fit_camera_to_motif():
    """Ortho-Kamera quadratisch auf den Umriss zuschneiden: Motiv mittig, ICON_MARGIN Rand an der längeren Seite."""
    cam = bpy.context.scene.camera
    x0, y0, x1, y1 = silhouette_box(cam)
    side = max(x1 - x0, y1 - y0) / (1 - 2 * ICON_MARGIN)
    cam.data.ortho_scale = side
    cam.data.shift_x = (x0 + x1) / 2 / side
    cam.data.shift_y = (y0 + y1) / 2 / side


def render_icon(name, build, folder):
    """Schattenlose UI-Variante: gleiches Motiv und Licht, kein Boden, quadratisch und zentriert."""
    kit.reset()
    build()
    kit.camera(ICON_SIZE, ICON_SIZE, 0.5)
    kit.lights()
    fit_camera_to_motif()
    path = os.path.join(folder, f'{name}.png')
    kit.render(path, ICON_SIZE, ICON_SIZE, border_px=0)


def main():
    args = sys.argv[sys.argv.index('--') + 2:] if '--' in sys.argv else []
    icons = '--icons' in args
    names = [a for a in args if a != '--icons']
    for name, build in OBJECTS.items():
        if names and name not in names:
            continue
        if icons:
            render_icon(name, build, parts.output_dir())
        else:
            parts.render_still(name, build, SPRITE, border_px=8)


main()
