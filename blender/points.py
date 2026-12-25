"""Objects as point clouds for PointMorph: public/points/*.bin

Each point is 12 bytes: x y z shade as int16, then the normal as int8 plus one spare byte.
A negative shade marks the accent colour. Points are sorted by height so a morph flows instead of boiling.
"""
import math
import os
import random
import struct
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import ROOT, box, disc, empty, lathe, mesh, reset, ring, slab, text, material  # noqa: E402
from models import film_camera  # noqa: E402

COUNT = 36000
EDGES = 0.3  # share of the points that trace sharp edges
STAND = Matrix.Rotation(math.pi / 2, 4, "X")


def light(): return material("Light", (0.9, 0.9, 0.9))
def mid(): return material("Mid", (0.32, 0.32, 0.32))
def dark(): return material("Dark", (0.05, 0.05, 0.05))
def accent(): return material("Accent", (1, 0.3, 0.05))


def tube(points, r, mat, parent, sides=12):
    """Sweep a circle along a path."""
    pts = [Vector(p) for p in points]
    verts, faces = [], []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        side = d.cross(Vector((0, 1, 0.001))).normalized()
        up = side.cross(d)
        verts += [p + (side * math.cos(a) + up * math.sin(a)) * r for a in (2 * math.pi * k / sides for k in range(sides))]
    for i in range(len(pts) - 1):
        for k in range(sides):
            n = (k + 1) % sides
            faces.append((i * sides + k, i * sides + n, (i + 1) * sides + n, (i + 1) * sides + k))
    faces += [tuple(range(sides))[::-1], tuple(range(len(verts) - sides, len(verts)))]
    obj = mesh("tube", [tuple(v) for v in verts], faces, mat, parent, angle=60)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    return obj


def umbrella():
    root = empty("umbrella")
    ribs, rings, R, H = 8, 14, 10, 5.4
    def at(t, a, drop):
        # between the ribs the cloth sags and its edge curves inwards
        k = abs(((a / (2 * math.pi) * ribs) % 1) - 0.5) * 2
        r = R * t * (1 - 0.1 * (1 - k * k) * t)
        return (r * math.cos(a), r * math.sin(a), H * (1 - t ** 2.1) - 0.5 * (1 - k * k) * t * t - drop)
    seg = ribs * 8
    for panel in range(ribs):
        for drop, flip in ((0, False), (0.12, True)):
            v, f = [], []
            for i in range(rings + 1):
                for j in range(9):
                    v.append(at(max(i / rings, 0.02), 2 * math.pi * (panel * 8 + j) / seg, drop))
            for i in range(rings):
                for j in range(8):
                    q = (i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1)
                    f.append(q[::-1] if flip else q)
            mesh("cloth", v, f, accent() if panel == 5 else (light() if panel % 2 else mid()), root, angle=80)
    for n in range(ribs):
        a = 2 * math.pi * n / ribs
        tube([Vector(at(max(i / 10, 0.02), a, 0.22)) for i in range(11)], 0.07, light(), root, 6)
        tube([(0, 0, 0.2), at(0.5, a, 0.3)], 0.06, light(), root, 6)
        disc("tip", 0.16, 0, 0.5, light(), root, 0.05, 10).location = at(1, a, 0.3)
    tube([(0, 0, 7), (0, 0, -9)], 0.2, light(), root)
    tube([(0, 0, -8)] + [(1.5 - 1.5 * math.cos(a), 0, -10.5 - 1.5 * math.sin(a)) for a in (math.pi * k / 14 for k in range(15))] + [(3, 0, -9.7)], 0.42, light(), root)
    root.rotation_euler = (math.radians(28), math.radians(-24), 0)


def suitcase():
    root = empty("suitcase")
    box("shell", (24, 8, 16), (0, 0, 8.6), mid(), root, 0.8, 4)
    box("seam", (24.2, 0.35, 16.2), (0, 0, 8.6), light(), root, 0.1)
    for x in (-7, 7):
        box("strap", (1.7, 8.5, 16.5), (x, 0, 8.6), light(), root, 0.35)
        box("buckle", (2.7, 0.5, 2.1), (x, -4.35, 12.6), light(), root, 0.15)
        box("latch", (1.6, 1.6, 0.5), (x * 0.52, -0.2, 16.9), light(), root, 0.1)
    for x in (-11.3, 11.3):
        for z in (1.4, 15.8):
            box("corner", (2.2, 8.3, 2.2), (x * 0.976, 0, 8.6 + (z - 8.6) * 0.97), light(), root, 0.5)
    tube([(-3, 0, 16.6), (-2.8, 0, 18.2), (-2, 0, 18.9), (2, 0, 18.9), (2.8, 0, 18.2), (3, 0, 16.6)], 0.5, light(), root)
    box("label", (6.4, 0.2, 4), (0, -4.1, 6.6), accent(), root, 0.1)
    text("LISBOA", 1.35, light(), root, 0.05, Matrix.Translation((0, -4.28, 6.6)) @ STAND)
    tag = box("tag", (2.4, 0.15, 3.6), (4.2, -1.8, 16), accent(), root, 0.1)
    tag.rotation_euler = (0, 0.5, 0.3)


def television():
    root = empty("tv")
    box("case", (40, 27, 31), (0, 0, 17.5), mid(), root, 3.2, 6)
    box("bezel", (28.5, 2, 24), (-4, -13.1, 17.5), dark(), root, 1, 5)
    v, f, n = [], [], 24
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = i / n * 2 - 1, j / n * 2 - 1
            v.append((x * 12.5 * (1 - 0.07 * x * x * y * y), -14 - 1.5 * (1 - (x * x + y * y) / 2), 17.5 + y * 9.7))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            f.append((a, a + 1, a + n + 2, a + n + 1))
    mesh("screen", v, f, light(), root, 80)
    for z in (25, 18.5):
        disc("knob", 2.2, 0, 1.8, accent() if z == 25 else light(), root, 0.25).matrix_local = Matrix.Translation((15, -13.3, z)) @ STAND
    for i in range(7):
        box("slot", (6.4, 0.6, 0.6), (15, -13.6, 13.6 - i * 1.4), light(), root, 0)
    for x in (-14, 14):
        box("foot", (3, 18, 2.4), (x, 0, 1.2), light(), root, 0.3)
    for tilt in (-28, 22):
        a = math.radians(tilt)
        tube([(0, 3, 33), (math.sin(a) * 25, 3, 33 + math.cos(a) * 23)], 0.28, light(), root)
    disc("base", 2.6, 32.6, 34.4, light(), root, 0.3).location.y = 3


def key():
    root = empty("key")
    k = empty("k", root)
    def loop(R, r, at):
        tube([(at[0] + R * math.cos(a), 0, at[1] + R * math.sin(a)) for a in (2 * math.pi * i / 40 for i in range(41))], r, light(), k)
    # a bow of three loops, a turned shaft and a cut bit
    for a in (90, 210, 330):
        loop(1.75, 0.42, (1.75 * math.cos(math.radians(a)), 7.2 + 1.75 * math.sin(math.radians(a))))
    lathe("shaft", [(0.001, 4.4), (0.95, 4.2), (0.95, 3.6), (0.6, 3.3), (0.85, 3), (0.85, 2.6), (0.5, 2.3), (0.5, -7), (0.72, -7.1), (0.72, -7.7), (0.001, -7.9)][::-1], light(), k, bevel=0, closed=False)
    for z, w in ((-6.4, 3), (-5.3, 2.3), (-4.3, 3)):
        box("bit", (w, 0.55, 0.72), (w / 2 + 0.2, 0, z), light(), k, 0.08)
    box("web", (1.3, 0.55, 2.8), (0.8, 0, -5.35), light(), k, 0.08)
    tag = empty("tagged", k, (0, 0, 10.4))
    tube([(0, 0, 0)] + [(1.2 * math.sin(t * 2.4), 0.3 * math.sin(t * 5), -0.2 + 1.2 * t) for t in (i / 12 for i in range(1, 13))], 0.09, light(), tag, 8)
    label = slab("tag", [(-1.7, -5), (1.7, -5), (1.7, 0), (0.8, 1), (-0.8, 1), (-1.7, 0)], -0.1, 0.1, accent(), tag)
    label.matrix_local = Matrix.Translation((2.4, -0.3, 1.2)) @ Matrix.Rotation(-0.75, 4, "Y") @ STAND
    k.rotation_euler = (0, math.radians(38), 0)


def camera_shape():
    root = film_camera()
    root.rotation_euler.z = math.radians(-20)


def sample(name, build):
    random.seed(7)
    reset()
    build()
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    verts, polys, tris, weights, lines, lengths = [], [], [], [], [], []
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH":
            continue
        ev = obj.evaluated_get(graph)
        data = ev.to_mesh()
        data.calc_loop_triangles()
        mw, base = ev.matrix_world, len(verts)
        mat = obj.data.materials[0]
        c = mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
        tone = 0.3 + 0.7 * min(1, (0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2]) * 1.5) ** 0.5
        hot = mat.name in ("Accent", "Red")
        verts += [mw @ v.co for v in data.vertices]
        local, total = [], 0
        for t in data.loop_triangles:
            a, b, d = (verts[base + i] for i in t.vertices)
            n = (b - a).cross(d - a)
            if n.length < 1e-9:
                continue
            total += n.length / 2
            local.append((a, b, d, n.normalized(), n.length / 2))
            polys.append(tuple(base + i for i in t.vertices))
        # small parts get more than their share, or detail would drown in the big flat faces
        for a, b, d, n, size in local:
            tris.append((a, b, d, n, 1.0 if hot else tone, hot))
            weights.append(size * total ** -0.4)
        bm = bmesh.new()
        bm.from_mesh(data)
        sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(24)]
        reachable = sum(e.calc_length() for e in sharp)
        turn = mw.to_3x3()
        for e in sharp:
            n = (turn @ (e.link_faces[0].normal + e.link_faces[1].normal)).normalized()
            lines.append((mw @ e.verts[0].co, mw @ e.verts[1].co, n, max(tone, 0.85), hot))
            lengths.append(e.calc_length() * reachable ** -0.55)
        bm.free()
        ev.to_mesh_clear()
    tree = BVHTree.FromPolygons(verts, polys)
    lo = Vector([min(v[i] for v in verts) for i in range(3)])
    hi = Vector([max(v[i] for v in verts) for i in range(3)])
    middle, reach = (lo + hi) / 2, (hi - lo).length / 2
    out = []
    while len(out) < COUNT:
        batch = [(t, None) for t in random.choices(tris, weights, k=int(20000 * (1 - EDGES)))]
        batch += [(None, e) for e in random.choices(lines, lengths, k=int(20000 * EDGES))]
        random.shuffle(batch)
        for tri, line in batch:
            u, v = random.random(), random.random()
            if tri:
                a, b, d, n, tone, hot = tri
                if u + v > 1:
                    u, v = 1 - u, 1 - v
                p = a + (b - a) * u + (d - a) * v
            else:
                a, b, n, tone, hot = line
                p = a.lerp(b, u)
            if n.y > 0.4 and random.random() < 0.5:
                continue  # the back is seen less, so spend less on it
            open_ = 0
            for _ in range(14):
                ray = (n + Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized())
                if tree.ray_cast(p + n * reach * 0.0015, ray.normalized())[0] is None:
                    open_ += 1
            if open_ < 2:
                continue  # inside the object, never seen
            shade = max(0.06, tone * (open_ / 14) ** 0.7)
            q = (p - middle) / reach
            # Blender is Z up, the web is Y up
            out.append((q.x, q.z, -q.y, -shade if hot else shade, n.x, n.z, -n.y))
            if len(out) == COUNT:
                break
    out.sort(key=lambda o: o[1] + random.gauss(0, 0.05))
    path = os.path.join(ROOT, "public", "points", name + ".bin")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as fh:
        for o in out:
            fh.write(struct.pack("<4h4b", *(round(max(-1, min(1, x)) * 32767) for x in o[:4]), *(round(x * 127) for x in o[4:]), 0))
    print("POINTS", name, os.path.getsize(path) // 1024, "KB")


for name, build in (("umbrella", umbrella), ("camera", camera_shape), ("suitcase", suitcase), ("television", television), ("key", key)):
    sample(name, build)
