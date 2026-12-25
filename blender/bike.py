"""bike.glb: a small touring motorbike with a rider, for the Ha Giang page. Units are metres, +Y is forward.
Wheel_Front, Wheel_Rear, Steer and Rider are separate nodes. Run: blender -b -P blender/bike.py -- glb|look"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import ROOT, area, box, camera, cycles, empty, lathe, material, render, reset, world  # noqa: E402

mode = sys.argv[sys.argv.index("--") + 1]
SIDE = Matrix.Rotation(math.pi / 2, 4, "Y")


def tube(name, points, radius, mat, parent, ends=None):
    """A bent pipe. `ends` tapers it: (start, finish) as a share of the radius."""
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u, c.use_fill_caps = "3D", radius, 3, 6, True
    s = c.splines.new("BEZIER")
    s.bezier_points.add(len(points) - 1)
    for i, (p, co) in enumerate(zip(s.bezier_points, points)):
        p.co, p.handle_left_type, p.handle_right_type = co, "AUTO", "AUTO"
        if ends:
            t = i / (len(points) - 1)
            p.radius = ends[0] * (1 - t) + ends[1] * t
    tmp = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(tmp)
    data = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    o = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(o)
    data.materials.clear()
    data.materials.append(mat)
    data.polygons.foreach_set("use_smooth", [True] * len(data.polygons))
    o.parent = parent
    return o


def ball(name, size, at, mat, parent, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, location=at, rotation=turn)
    o = bpy.context.object
    o.name, o.scale = name, size
    o.data.materials.append(mat)
    o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
    o.parent = parent
    return o


def spin(name, outline, at, mat, parent, segments=32):
    """A turned part whose axis runs across the bike."""
    o = lathe(name, outline, mat, parent, segments, 0)
    o.matrix_local = Matrix.Translation(at) @ SIDE
    return o


def both(make):
    for side in (-1, 1):
        make(side)


def build():
    red = material("Paint", (0.62, 0.035, 0.02), 0.1, 0.3)
    black = material("Rubber", (0.018, 0.018, 0.02), 0, 0.75)
    dark = material("Engine", (0.07, 0.072, 0.078), 0.6, 0.45)
    steel = material("Chrome", (0.75, 0.75, 0.76), 1, 0.22)
    seat = material("Seat", (0.05, 0.04, 0.038), 0, 0.65)
    lamp = material("Lamp", (1.0, 0.86, 0.6), 0, 0.2)
    tail = material("Tail", (0.9, 0.02, 0.02), 0, 0.3)
    jacket = material("Jacket", (0.93, 0.36, 0.03), 0, 0.7)
    jeans = material("Jeans", (0.045, 0.09, 0.19), 0, 0.85)
    skin = material("Gloves", (0.12, 0.07, 0.045), 0, 0.7)
    helmet = material("Helmet", (0.92, 0.9, 0.84), 0, 0.28)
    glass = material("Visor", (0.03, 0.035, 0.05), 0.4, 0.12)
    pack = material("Pack", (0.05, 0.27, 0.24), 0, 0.8)
    strap = material("Strap", (0.95, 0.74, 0.1), 0, 0.6)

    root = empty("Bike")
    steer = empty("Steer", root, (0, 0.42, 0.86))

    def wheel(name, parent, y, local=(0, 0, 0)):
        hub = empty(name, parent, (local[0], local[1], local[2]))
        tyre = [(0.24, -0.04), (0.285, -0.048), (0.312, -0.025), (0.318, 0), (0.312, 0.025), (0.285, 0.048), (0.24, 0.04)]
        spin("tyre", tyre, (0, 0, 0), black, hub, 40)
        spin("rim", [(0.222, -0.03), (0.246, -0.036), (0.246, 0.036), (0.222, 0.03)], (0, 0, 0), steel, hub, 40)
        spin("hub", [(0.0, -0.05), (0.05, -0.05), (0.05, 0.05), (0.0, 0.05)], (0, 0, 0), dark, hub, 16)
        for i in range(12):
            a = i * math.tau / 12
            tube("spoke", [(0.03 * (-1) ** i, 0.045 * math.cos(a), 0.045 * math.sin(a)), (0, 0.232 * math.cos(a + 0.2), 0.232 * math.sin(a + 0.2))], 0.004, steel, hub)
        return hub

    wheel("Wheel_Rear", root, 0, (0, -0.62, 0.318))
    wheel("Wheel_Front", steer, 0, (0, 0.24, -0.542))

    # fork, bars, lamp and front mudguard turn with the steering
    both(lambda s: tube("fork", [(0.075 * s, 0.02, 0.06), (0.075 * s, 0.24, -0.54)], 0.02, steel, steer))
    tube("bars", [(-0.36, -0.08, 0.17), (-0.2, 0.0, 0.17), (0, 0.03, 0.1), (0.2, 0.0, 0.17), (0.36, -0.08, 0.17)], 0.012, steel, steer)
    both(lambda s: tube("grip", [(0.27 * s, -0.045, 0.172), (0.375 * s, -0.088, 0.17)], 0.018, black, steer))
    both(lambda s: tube("mirror arm", [(0.22 * s, -0.01, 0.18), (0.28 * s, 0.02, 0.34)], 0.006, dark, steer))
    both(lambda s: ball("mirror", (0.055, 0.012, 0.034), (0.29 * s, 0.02, 0.36), dark, steer))
    ball("lamp shell", (0.095, 0.08, 0.095), (0, 0.09, 0.03), red, steer)
    ball("Headlamp", (0.082, 0.05, 0.082), (0, 0.135, 0.03), lamp, steer)
    guard = [(0, 0.24 + 0.345 * math.cos(a), -0.542 + 0.345 * math.sin(a)) for a in [math.radians(d) for d in (25, 55, 85, 115, 145, 170)]]
    for x in (-0.03, 0, 0.03):
        tube("front guard", [(x, y, z) for _, y, z in guard], 0.02, red, steer)

    # frame and engine
    tube("spine", [(0, 0.4, 0.86), (0, 0.1, 0.72), (0, -0.35, 0.68), (0, -0.72, 0.74)], 0.026, dark, root)
    tube("down tube", [(0, 0.4, 0.8), (0, 0.3, 0.45), (0, 0.1, 0.27)], 0.022, dark, root)
    both(lambda s: tube("swing arm", [(0.07 * s, -0.08, 0.36), (0.075 * s, -0.62, 0.318)], 0.018, dark, root))
    both(lambda s: tube("shock", [(0.1 * s, -0.56, 0.36), (0.1 * s, -0.45, 0.7)], 0.026, steel, root))
    box("engine", (0.2, 0.34, 0.2), (0, 0.06, 0.36), dark, root, 0.03)
    cyl = [(0.0, 0.0), (0.075, 0.0)] + [p for i in range(7) for p in ((0.075, 0.02 * i + 0.004), (0.095, 0.02 * i + 0.006), (0.095, 0.02 * i + 0.014), (0.075, 0.02 * i + 0.016))] + [(0.06, 0.16), (0.0, 0.16)]
    o = lathe("cylinder", cyl, steel, root, 24, 0)
    o.matrix_local = Matrix.Translation((0, 0.14, 0.45)) @ Matrix.Rotation(-0.35, 4, "X")
    tube("exhaust", [(0.05, 0.22, 0.5), (0.1, 0.3, 0.3), (0.13, 0.05, 0.22), (0.15, -0.3, 0.27)], 0.02, steel, root)
    tube("silencer", [(0.15, -0.28, 0.265), (0.165, -0.85, 0.36)], 0.045, steel, root)
    both(lambda s: tube("peg", [(0.09 * s, 0.08, 0.3), (0.24 * s, 0.08, 0.3)], 0.014, black, root))

    # tank, seat, tail
    ball("tank", (0.135, 0.27, 0.125), (0, 0.17, 0.83), red, root, (-0.1, 0, 0))
    ball("cap", (0.035, 0.035, 0.012), (0, 0.21, 0.95), steel, root)
    box("seat", (0.24, 0.6, 0.09), (0, -0.33, 0.8), seat, root, 0.04)
    back = [(0, -0.62 + 0.36 * math.cos(a), 0.318 + 0.36 * math.sin(a)) for a in [math.radians(d) for d in (60, 90, 120, 150, 172)]]
    for x in (-0.045, -0.015, 0.015, 0.045):
        tube("rear guard", [(x, y, z) for _, y, z in back], 0.022, red, root)
    box("Taillight", (0.13, 0.035, 0.06), (0, -0.95, 0.62), tail, root, 0.012)
    box("plate", (0.17, 0.012, 0.12), (0, -0.985, 0.5), helmet, root, 0.004, 2, (0.2, 0, 0))

    # rack and luggage
    both(lambda s: tube("rack", [(0.1 * s, -0.5, 0.86), (0.12 * s, -0.95, 0.88)], 0.01, dark, root))
    box("roll", (0.52, 0.26, 0.25), (0, -0.8, 1.0), pack, root, 0.11, 4)
    both(lambda s: spin("strap", [(0.1, -0.018), (0.142, -0.018), (0.142, 0.018), (0.1, 0.018)], (0.13 * s, -0.8, 1.0), strap, root, 28))
    both(lambda s: box("pannier", (0.14, 0.38, 0.3), (0.21 * s, -0.68, 0.62), pack, root, 0.05, 4))

    # rider
    rider = empty("Rider", root, (0, -0.2, 0.84))
    tube("body", [(0, 0, 0.02), (0, 0.0, 0.2), (0, 0.06, 0.42), (0, 0.1, 0.53)], 0.17, jacket, rider, (0.92, 0.92))
    ball("hips", (0.18, 0.17, 0.12), (0, 0, 0.05), jeans, rider)
    ball("shoulders", (0.245, 0.15, 0.13), (0, 0.09, 0.455), jacket, rider)
    both(lambda s: tube("arm", [(0.185 * s, 0.09, 0.47), (0.31 * s, 0.22, 0.27), (0.325 * s, 0.53, 0.205)], 0.062, jacket, rider, (1.08, 0.72)))
    both(lambda s: ball("glove", (0.045, 0.06, 0.045), (0.325 * s, 0.55, 0.205), skin, rider))
    both(lambda s: tube("leg", [(0.09 * s, 0.0, 0.03), (0.2 * s, 0.4, 0.0), (0.18 * s, 0.24, -0.42)], 0.085, jeans, rider, (1.08, 0.68)))
    both(lambda s: ball("boot", (0.055, 0.13, 0.055), (0.18 * s, 0.31, -0.49), skin, rider))
    head = empty("Head", rider, (0, 0.13, 0.62))
    tube("neck", [(0, 0, -0.06), (0, 0.01, 0.04)], 0.06, skin, head)
    ball("helmet", (0.135, 0.16, 0.15), (0, 0.02, 0.13), helmet, head)
    ball("visor", (0.112, 0.1, 0.07), (0, 0.105, 0.125), glass, head)
    tube("band", [(-0.137, 0.02, 0.14), (0, -0.142, 0.16), (0.137, 0.02, 0.14)], 0.012, tail, head)
    return root


reset()
build()
if mode == "glb":
    path = os.path.join(ROOT, "public", "models", "bike.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_texcoords=False)
    print("GLB", os.path.getsize(path) // 1024, "KB")
else:
    scene = bpy.context.scene
    cycles(scene, 1200, 700, 48, "Standard", "None")
    world(scene, (0.75, 0.82, 0.86), 0.8)
    area("key", (-3, -2, 5), (0, 0, 0.7), 2, 500)
    camera(scene, (-2.6, -3.4, 2.2), (0, -0.1, 0.8), 48)
    render(scene, sys.argv[-1], 90)
