"""lens.glb for the web, and the exploding lens as image frames."""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, ROOT, area, camera, cycles, material, mesh, render, reset, world  # noqa: E402
from models import lens, open_lens  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def glb():
    reset()
    root, _ = lens()
    # real transmission costs an extra scene render per frame in the browser: use tinted alpha
    m = bpy.data.materials["Glass"]
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Transmission Weight"].default_value = 0
    b.inputs["Base Color"].default_value = (0.42, 0.45, 0.75, 1)
    b.inputs["Alpha"].default_value = 0.32
    b.inputs["Roughness"].default_value = 0.03
    # one mesh per material in each part keeps the draw calls down
    for part in root.children:
        groups = {}
        for obj in part.children:
            groups.setdefault(obj.data.materials[0].name, []).append(obj)
        for objs in groups.values():
            bpy.ops.object.select_all(action="DESELECT")
            for o in objs:
                o.select_set(True)
            bpy.context.view_layer.objects.active = objs[0]
            if len(objs) > 1:
                bpy.ops.object.join()
    path = os.path.join(ROOT, "public", "models", "lens.glb")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_extras=True, export_apply=True,
                              export_texcoords=False)
    print("GLB", os.path.getsize(path) // 1024, "KB")


def frames(count=48, width=1600, height=900, only=None):
    scene = reset()
    cycles(scene, width, height, 96)
    root, part = lens()
    world(scene, (0.8, 0.84, 0.86), 0.55)
    floor = material("Floor", (0.72, 0.735, 0.735), 0, 0.55)
    # a studio sweep: flat floor curving up into the backdrop
    lathe_pts = [(-400, -4.1)] + [(60 + 40 * math.sin(math.radians(k * 9)), -4.1 + 40 * (1 - math.cos(math.radians(k * 9)))) for k in range(11)] + [(100, 300)]
    v = [(x, y, z) for x in (-600, 600) for y, z in lathe_pts]
    n = len(lathe_pts)
    mesh("sweep", v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], floor)
    area("key", (-14, -14, 26), (3, 0, 0), 10, 9000, (1, 0.96, 0.9), 10)
    area("strip", (26, -10, 12), (3, 0, 0), 4, 4200, (1, 1, 1), 18)
    area("back", (4, 26, 14), (3, 0, 0), 26, 5200, (0.85, 0.93, 1), 5)
    cam = camera(scene, (0, -40, 0), (0, 0, 0), 60)
    for i in range(count) if only is None else only:
        t = i / (count - 1)
        e = t * t * (3 - 2 * t)
        open_lens(part, e)
        # swing from a three-quarter front view to a side-on line-up, pulling back as it opens
        a, h, d = math.radians(52 - 40 * e), 7 - 2.5 * e, 25 + 21 * e
        mid = 2.3 + 1.7 * e
        target = Vector((mid, 0, 0))
        cam.location = target + Vector((math.sin(a) * d, -math.cos(a) * d, h))
        cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
        root.matrix_world = Matrix.Rotation(math.radians(90), 4, "Y") @ Matrix.Rotation(math.radians(110 + 40 * e), 4, "Z")
        render(scene, os.path.join(OUT, f"{i:02d}.webp"), 74)


OUT = os.path.join(IMAGES, "lens")
if "glb" in args:
    glb()
if "frames" in args:
    frames()
if "test" in args:
    OUT = args[args.index("test") + 1]
    frames(width=960, height=540, only=[0, 24, 47])
