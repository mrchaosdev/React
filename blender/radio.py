"""radio.glb: a table radio whose tuning dial, volume knob and handle are separate parts. Units are centimetres."""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import ROOT, area, box, camera, cycles, disc, empty, facing, lathe, material, mesh, render, reset, ring, slab, text, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
STAND = Matrix.Rotation(math.pi / 2, 4, "X")  # local +Z becomes the front, -Y


def outline(w, h, r, steps=12):
    out = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270)):
        out += [(cx + r * math.cos(math.radians(a0 + 90 * i / steps)), cy + r * math.sin(math.radians(a0 + 90 * i / steps))) for i in range(steps + 1)]
    return out


def tube(name, points, radius, mat, parent, flat=1.0):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = "3D", radius, 5, 10
    s = c.splines.new("BEZIER")
    s.bezier_points.add(len(points) - 1)
    for p, co in zip(s.bezier_points, points):
        p.co, p.handle_left_type, p.handle_right_type = co, "AUTO", "AUTO"
    tmp = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(tmp)
    data = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    for v in data.vertices:
        v.co.y *= flat
    o = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(o)
    data.materials.clear()
    data.materials.append(mat)
    data.polygons.foreach_set("use_smooth", [True] * len(data.polygons))
    o.parent = parent
    return o


def radio():
    shell = material("Shell", (0.70, 0.13, 0.035), 0, 0.36)
    face = material("Face", (0.86, 0.81, 0.69), 0, 0.5)
    ink = material("Ink", (0.03, 0.03, 0.032), 0, 0.55)
    steel = material("Steel", (0.72, 0.72, 0.71), 1, 0.26)
    leather = material("Leather", (0.2, 0.085, 0.035), 0, 0.62)
    red = material("Needle", (0.9, 0.09, 0.03), 0, 0.4)
    rubber = material("Rubber", (0.02, 0.02, 0.022), 0, 0.8)
    root = empty("Radio")

    case = empty("Case", root)
    o = slab("shell", outline(26, 15, 3.1), -4, 4, shell, case, 0.7)
    o.matrix_local = STAND
    # a cream face let into the front, with a thin shadow line round it
    o = slab("gap", outline(24.1, 13.1, 2.3), 3.97, 4.03, ink, case)
    o.matrix_local = STAND
    o = slab("face", outline(23.8, 12.8, 2.15), 3.98, 4.12, face, case, 0.05)
    o.matrix_local = STAND
    # speaker holes: a round field on a square grid
    v, f = [], []
    for i in range(-10, 11):
        for j in range(-10, 11):
            x, y = i * 0.5, j * 0.5
            if x * x + y * y > 5.05 ** 2:
                continue
            n = len(v)
            v += [(x - 5.6 + 0.155 * math.cos(a * math.pi / 6), y, 0) for a in range(0)]
            v += [(-5.6 + x + 0.155 * math.cos(a * math.pi / 6), y + 0.155 * math.sin(a * math.pi / 6), 4.128) for a in range(12)]
            f.append(tuple(range(n, n + 12)))
    mesh("holes", v, f, ink, case).matrix_local = STAND

    # scale round the dial
    cx, cz, z = 5.9, 1.25, 4.125
    at = STAND @ Matrix.Translation((cx, cz, 0))
    ticks = []
    for i in range(41):
        a = math.radians(225 - i * 270 / 40)
        long = i % 5 == 0
        r0, r1, w = 3.72, 4.25 if long else 4.0, 0.035
        d, n = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)) * w
        ticks.append([d * r0 - n, d * r1 - n, d * r1 + n, d * r0 + n])
    mesh("ticks", [p + Vector((0, 0, z)) for q in ticks for p in q], [tuple(range(4 * i, 4 * i + 4)) for i in range(len(ticks))], ink, case).matrix_local = at
    for i, label in enumerate(("88", "92", "96", "100", "104", "108")):
        a = math.radians(225 - i * 54)
        m = at @ Matrix.Translation((4.82 * math.cos(a), 4.72 * math.sin(a), z))
        text(label, 0.62, ink, case, 0.004, m)
    text("WREN", 0.95, ink, case, 0.004, STAND @ Matrix.Translation((-9.25, -5.25, z)), 1.05)
    text("volume", 0.42, ink, case, 0.004, STAND @ Matrix.Translation((3.1, -5.68, z)))
    text("on", 0.42, ink, case, 0.004, STAND @ Matrix.Translation((8.2, -5.62, z)))

    def knob(name, x, y, r, tall, count):
        pivot = empty(name, root, STAND @ Vector((x, y, 0)))
        k = empty(name + " part", pivot)
        k.matrix_local = STAND
        ring("skirt", 0.4, r + 0.12, 4.12, 4.26, ink, k, bevel=0.03)
        o = lathe("cap", [(0.001, 4.2), (r, 4.2), (r, 4.2 + tall), (r - 0.18, 4.2 + tall + 0.12), (0.001, 4.2 + tall + 0.05)], steel, k, bevel=0.05,
                  ribs=(count, 0.05, 4.4, 4.2 + tall - 0.1))
        o.name = name + " cap"
        box("needle", (0.12, r * 0.5, 0.05), (0, r * 0.66, 4.2 + tall + 0.1), red, k, radius=0.02)
        return pivot
    knob("Dial", cx, cz, 3.2, 1.15, 60)
    knob("Volume", 3.1, -4.1, 0.85, 0.85, 24)
    # on switch and its lamp
    box("slot", (1.5, 0.08, 0.72), (8.2, -4.13, -4.45), ink, case, radius=0.03)
    pivot = empty("Switch", root, (8.2, -4.2, -4.45))
    box("toggle", (0.66, 0.32, 0.56), (-0.36, -0.06, 0), steel, pivot, radius=0.07)
    o = disc("lamp", 0.2, 4.1, 4.2, material("Lamp", (0.95, 0.3, 0.08), 0, 0.35), case, 0.05)
    o.matrix_local = STAND @ Matrix.Translation((9.75, -4.45, 0))

    # handle: a leather strap between two steel posts
    strap = empty("Handle", root, (0, 0, 7.5))
    tube("strap", [(-9.6, 0, 0.55), (-7.0, 0, 2.2), (0, 0, 2.85), (7.0, 0, 2.2), (9.6, 0, 0.55)], 0.32, leather, strap, 3.2)
    for s in (-1, 1):
        o = disc("post", 0.75, -1.35, 1.35, steel, strap, 0.12)
        o.matrix_local = Matrix.Translation((s * 9.6, 0, 0.5)) @ STAND
        box("lug", (0.9, 2.0, 0.8), (s * 9.6, 0, 0.1), steel, strap, radius=0.12)

    # aerial, hinged at the back
    aerial = empty("Aerial", root, (11.2, 3.0, 7.2))
    disc("hinge", 0.55, 0, 0.7, steel, aerial, 0.1)
    z = 0.5
    for i in range(5):
        disc("rod", 0.24 - 0.035 * i, z, z + 5.4, steel, aerial, 0.02, 24)
        z += 5.2
    disc("bead", 0.24, z, z + 0.5, steel, aerial, 0.1, 32)

    # back: vent slots, screws and a socket
    o = slab("back", outline(23.6, 12.6, 2.1), 3.98, 4.1, ink, case, 0.05)
    o.matrix_local = Matrix.Rotation(-math.pi / 2, 4, "X")
    for i in range(12):
        box("vent", (0.35, 0.1, 5.5), (-5.8 + i * 0.95, 4.12, 1.6), rubber, case, radius=0.04)
    for x in (-10, 10):
        for zz in (-4.6, 4.6):
            o = disc("screw", 0.36, 4.08, 4.2, steel, case, 0.05, 24)
            o.matrix_local = Matrix.Translation((x, 0, zz)) @ Matrix.Rotation(-math.pi / 2, 4, "X")
    o = ring("socket", 0.3, 0.62, 4.08, 4.3, steel, case, segments=48)
    o.matrix_local = Matrix.Translation((8, 0, -3.8)) @ Matrix.Rotation(-math.pi / 2, 4, "X")
    for x in (-9, 9):
        for y in (-2.4, 2.4):
            disc("foot", 0.9, -7.95, -7.4, rubber, case, 0.08, 32).location = (x, y, 0)
    return root


reset()
root = radio()
if "test" in args:
    scene = bpy.context.scene
    cycles(scene, 1100, 800, 64)
    scene.world.use_nodes = True
    world(scene, (0.8, 0.84, 0.86), 0.6)
    area("key", (-30, -40, 50), (0, 0, 0), 25, 42000, (1, 0.95, 0.88))
    area("rim", (40, 20, 30), (0, 0, 0), 20, 20000)
    camera(scene, (-26, -56, 16), (0, 0, 3), 50)
    render(scene, os.path.join(args[args.index("test") + 1], "radio.webp"), 80)
else:
    bpy.context.view_layer.update()
    for node in [o for o in bpy.data.objects if o.type == "EMPTY"]:
        groups = {}
        for o in node.children:
            if o.type == "MESH":
                groups.setdefault(o.data.materials[0].name, []).append(o)
        for objs in groups.values():
            for o in objs:  # bevels first, or joining drops them
                bpy.ops.object.select_all(action="DESELECT")
                o.select_set(True)
                bpy.context.view_layer.objects.active = o
                bpy.ops.object.convert(target="MESH")
            bpy.ops.object.select_all(action="DESELECT")
            for o in objs:
                o.select_set(True)
            bpy.context.view_layer.objects.active = objs[0]
            if len(objs) > 1:
                bpy.ops.object.join()
    path = os.path.join(ROOT, "public", "models", "radio.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_texcoords=False)
    print("GLB", os.path.getsize(path) // 1024, "KB")
