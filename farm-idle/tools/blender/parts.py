"""Gemeinsame Tier-Bausteine: Augen mit Lidern, Grundmaterialien, Render-Schleife.

Alle Tiere teilen dieselbe Augenkonstruktion, damit die Tierfamilie einheitlich wirkt (ANALYSE.md, Punkt 11).
Maße sind relativ zur Augapfelgröße `size` (Kuh: 0.125).
"""
import math
import os
import sys

from mathutils import Vector

import kit

WARM_SHADOW = '#B98C80'  # warmer, rosa-brauner Schattenton statt Grau (Analyse §Licht)


def eye_materials(m, lid, lash):
    """Ergänzt m um Augenmaterialien; lid/lash sind fertige Materialien (meist Fell bzw. Dunkelton)."""
    m['eye'] = kit.material('eye', '#FFFFFF', roughness=0.15, coat=0.5)
    m['iris'] = kit.material('iris', '#2A1D16', roughness=0.1, coat=1.0)
    m['glint'] = kit.material('glint', '#FFFFFF', roughness=0.0, coat=1.0)
    m['lid'], m['lash'] = lid, lash
    return m


def eye(head, m, loc, side, lid_angle, size=0.125, yaw=22, pitch=-0.35):
    """Augapfel mit Iris, Glanzpunkt und Lidkuppel. lid_angle ≥ 1 = geschlossen."""
    rig = kit.empty('eye-rig', loc, parent=head)
    rig.rotation_euler = (0, pitch, side * math.radians(yaw))
    k = size / 0.125
    kit.sphere('eye', (0, 0, 0), (size,) * 3, m['eye'], parent=rig)
    if lid_angle < 1.0:
        kit.sphere('iris', (0.078 * k, 0, 0.004 * k), (0.05 * k, 0.075 * k, 0.08 * k), m['iris'], parent=rig)
        kit.sphere('glint', (0.118 * k, 0, 0.042 * k), (0.014 * k,) * 3, m['glint'], parent=rig)
    eyelid(rig, m, lid_angle, size * 1.072)
    kit.sphere('brow', (-0.03 * k, 0, 0.12 * k), (0.06 * k, 0.12 * k, 0.03 * k), m['lid'], parent=rig)
    return rig


def lid_dome(rig, m, radius, rotation):
    lid = kit.sphere('lid', (0, 0, 0), (radius,) * 3, m['lid'], parent=rig,
                     deform=lambda co: Vector((co.x, co.y, max(co.z, -0.004 * radius / 0.134))))
    lid.rotation_euler = rotation
    return lid


def eyelid(rig, m, angle, radius):
    """Kuppel über dem Auge; ihre dunkle Kante ist der Lidstrich. Geschlossen = Ober- + Unterlid."""
    closed = angle >= 1.0
    lid = lid_dome(rig, m, radius, (0, 0 if closed else angle, 0))
    kit.torus('lash', (0, 0, -0.002 * radius / 0.134), (0, 0, 0), radius * 0.993, radius * 0.067, m['lash'],
              parent=lid)
    if closed:
        lid_dome(rig, m, radius, (math.pi, 0, 0))


def nostril(head, rim_mat, hole_mat, loc, rot, radius):
    """Eingesenktes Nasenloch: dunkle, flache Mulde, ringsum ein weicher Wulst in Hautfarbe."""
    kit.torus('nostril-rim', loc, rot, radius * 1.1, radius * 0.3, rim_mat, parent=head)
    kit.sphere('nostril', loc, (radius, radius * 0.8, radius * 0.25), hole_mat, rot=rot, parent=head)


def cluster_points(count, radii, center, min_z, embed=0.9):
    """Gleichmäßig verteilte Punkte (Fibonacci-Spirale) auf einem Ellipsoid, nur oberhalb von min_z.
    embed < 1 zieht die Punkte ins Innere: Locken ragen weniger heraus, die Form wird ruhiger."""
    golden = math.pi * (3 - math.sqrt(5))
    for i in range(count):
        z = 1 - 2 * (i + 0.5) / count
        r = math.sqrt(1 - z * z)
        x, y = r * math.cos(golden * i), r * math.sin(golden * i)
        if z >= min_z:
            yield (center[0] + x * radii[0] * embed, center[1] + y * radii[1] * embed, center[2] + z * radii[2] * embed)


def cluster(parent, mat, center, radii, count, lock, min_z=-0.55, embed=0.9):
    """Kern + Locken (Wolle, Laub): jede Locke eine leicht unterschiedlich große Kugel, damit es nicht gestempelt wirkt."""
    kit.sphere('cluster-core', center, radii, mat, parent=parent)
    for i, p in enumerate(cluster_points(count, radii, center, min_z, embed)):
        s = lock * (0.85 + 0.3 * ((i * 7) % 5) / 4)
        kit.sphere('lock', p, (s, s, s * 0.8), mat, parent=parent)


def output_dir():
    return os.path.abspath(sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.')


def render_poses(name, build, poses, sprite):
    """Je Pose eine Szene bauen und als <name>-<i>.png rendern (Iso-Kamera, Licht, Schattenfänger aus kit)."""
    for i, pose in enumerate(poses):
        kit.reset()
        root = build(pose)
        root.rotation_euler = (0, 0, math.radians(-90))
        kit.camera(**sprite)
        kit.lights()
        kit.ground()
        kit.render(os.path.join(output_dir(), f'{name}-{i}.png'), sprite['width'], sprite['height'])


def render_still(name, build, sprite, folder=None, border_px=28):
    """Ein Objekt ohne Posen: Szene leeren, bauen, mit Iso-Kamera rendern (z. B. Bäume, Gebäude)."""
    kit.reset()
    build()
    kit.camera(**sprite)
    kit.lights()
    kit.ground()
    path = os.path.join(folder or output_dir(), f'{name}.png')
    kit.render(path, sprite['width'], sprite['height'], border_px=border_px)
