"""The architect's house, built from src/templates/portfolio-kit/home.json. Units are metres.

glb     public/models/home.glb and the soft shadow maps in public/images/home
photos  four Cycles photos of the same model, also in public/images/home
"""
import json
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, ROOT, box, camera, cycles, disc, lathe, material, mesh, render, reset, slab, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
random.seed(7)
H = json.load(open(os.path.join(ROOT, "src", "templates", "portfolio-kit", "home.json"), encoding="utf8"))
W, D = H["size"]
T, UP, CLEAR, EAVES = H["outer"], H["upper"], H["clear"], H["eaves"]
TAN = math.tan(math.radians(H["pitch"]))
RIDGE = EAVES + D / 2 * TAN
OUT = os.path.join(IMAGES, "home")
PHOTOS = "photos" in args

scene = reset()
M = {
    "plaster": material("Plaster", (0.80, 0.77, 0.70), 0, 0.92),
    "larch": material("Larch", (0.42, 0.25, 0.13), 0, 0.78),
    "wood": material("Oak", (0.50, 0.33, 0.18), 0, 0.5),
    "tile": material("Tile", (0.42, 0.47, 0.44), 0, 0.35),
    "zinc": material("Zinc", (0.13, 0.145, 0.155), 0.55, 0.42),
    "frame": material("Frame", (0.045, 0.05, 0.05), 0.1, 0.5),
    "glass": material("Glass", (0.55, 0.68, 0.70), 0, 0.04),
    "door": material("Door", (0.90, 0.52, 0.02), 0, 0.42),
    "white": material("White", (0.84, 0.83, 0.79), 0, 0.4),
    "wool": material("Wool", (0.19, 0.27, 0.24), 0, 0.95),
    "ochre": material("Ochre", (0.62, 0.27, 0.06), 0, 0.95),
    "linen": material("Linen", (0.74, 0.69, 0.60), 0, 0.95),
    "rug": material("Rug", (0.52, 0.42, 0.33), 0, 1.0),
    "black": material("Iron", (0.02, 0.021, 0.022), 0.4, 0.5),
    "leaf": material("Leaf", (0.10, 0.20, 0.045), 0, 0.8),
    "lawn": material("Lawn", (0.17, 0.27, 0.07), 0, 1.0),
    "stone": material("Stone", (0.50, 0.48, 0.43), 0, 0.9),
    "earth": material("Earth", (0.16, 0.11, 0.075), 0, 1.0),
    "lamp": material("Lamp", (0.95, 0.88, 0.74), 0, 0.6),
}
M["lamp"].node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 0.72, 0.4, 1)
M["glass"].node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.22
BOOKS = [material(f"Book {i}", c, 0, 0.8) for i, c in enumerate(((0.55, 0.1, 0.05), (0.08, 0.17, 0.25), (0.75, 0.68, 0.55), (0.75, 0.42, 0.05), (0.12, 0.2, 0.13)))]

parts = {}


def put(key, obj, move=Matrix()):
    """Collect a finished object under a group, moved so the middle of the house is the origin."""
    obj.matrix_world = Matrix.Translation((-W / 2, -D / 2, 0)) @ move @ obj.matrix_basis
    parts.setdefault(key, []).append(obj)
    return obj


def tint(obj, shade):
    """One brightness per face, so boards differ like real ones."""
    col = obj.data.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    for p in obj.data.polygons:
        c = shade(p.index)
        for i in p.loop_indices:
            col.data[i].color = (*c, 1)
    return obj


def prism(name, pts, axis, a, b, mat):
    """Extrude a 2D outline along x (pts are y, z), y (pts are x, z) or z (pts are x, y)."""
    place = {"x": lambda p, t: (t, p[0], p[1]), "y": lambda p, t: (p[0], t, p[1]), "z": lambda p, t: (p[0], p[1], t)}[axis]
    n = len(pts)
    v = [place(p, a) for p in pts] + [place(p, b) for p in pts]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    obj = mesh(name, v, f, mat)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    return obj


def block(name, x0, y0, z0, x1, y1, z1, mat):
    return prism(name, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], "z", z0, z1, mat)


def cut(obj, cutters):
    for c in cutters:
        mod = obj.modifiers.new("Cut", "BOOLEAN")
        mod.object, mod.operation, mod.solver = c, "DIFFERENCE", "EXACT"
    bpy.context.view_layer.update()
    data = bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    keep = obj.data.materials[0]
    obj.modifiers.clear()
    obj.data = data
    data.materials.clear()
    data.materials.append(keep)
    data.polygons.foreach_set("material_index", [0] * len(data.polygons))
    data.polygons.foreach_set("use_smooth", [False] * len(data.polygons))
    for c in cutters:
        bpy.data.objects.remove(c)
    return obj


def roof_at(y):
    """Underside of the roof above a point."""
    return EAVES + min(y, D - y) * TAN


def grid(name, box4, z, mat, along, wide, long, joint, low=0.78, holes=()):
    """A floor as one flat sheet: boards or tiles are faces in it, with thin dark joints between them."""
    x0, y0, x1, y1 = box4
    if along == "y":
        x0, y0, x1, y1 = y0, x0, y1, x1
    v, f, shades = [], [], []

    def face(a, b, c, d, s):
        if any(h[0] < (a + c) / 2 < h[2] and h[1] < (b + d) / 2 < h[3] for h in holes):
            return
        n = len(v)
        pts = [(a, b), (c, b), (c, d), (a, d)]
        v.extend([(q, p, z) if along == "y" else (p, q, z) for p, q in pts])
        f.append((n, n + 1, n + 2, n + 3) if along != "y" else (n + 3, n + 2, n + 1, n))
        shades.append(s)
    y, row = y0, 0
    while y < y1 - 1e-6:
        top = min(y1, y + wide)
        x = x0 - (random.random() if wide != long else 0) * long
        while x < x1 - 1e-6:
            end = x + long
            a, b = max(x0, x), min(x1, end)
            if b > a:
                k = random.uniform(low, 1.08)
                warm = random.uniform(-0.05, 0.05)
                face(a, y, max(a, b - joint), max(y, top - joint), (k + warm, k, k - warm))
                face(max(a, b - joint), y, b, top, (0.3, 0.27, 0.25))
                face(a, max(y, top - joint), max(a, b - joint), top, (0.3, 0.27, 0.25))
            x = end
        y, row = top, row + 1
    obj = mesh(name, v, f, mat)
    tint(obj, lambda i: shades[i])
    return obj


def boards(key, side, z0, top, holes):
    """Upright larch boards on one outside wall, stopped at the openings. `top` gives the height at a place along the wall."""
    length = W if side in "SN" else D
    edges, p = [], -0.03 if side in "SN" else 0.0
    end = length - p
    while p < end - 1e-6:
        q = min(end, p + random.choice((0.11, 0.14, 0.14, 0.17)))
        stops = sorted({p, q, *[e for h in holes for e in (h["from"], h["to"]) if p < e < q]})
        k = random.uniform(0.66, 1.2)
        shade = (k * random.uniform(0.96, 1.05), k, k * random.uniform(0.9, 1.05))
        edges += [(a, b, shade, b == q) for a, b in zip(stops, stops[1:])]
        p = q
    v, f, shades = [], [], []
    for a, b, shade, last in edges:
        if last:
            b -= 0.009
        if b - a < 0.004:
            continue
        gaps = sorted((h["sill"], h["head"]) for h in holes if h["from"] < (a + b) / 2 < h["to"])
        spans, z = [], z0
        for lo, hi in gaps:
            if lo > z + 0.01:
                spans.append((z, z, lo, lo))
            z = max(z, hi)
        ta, tb = top(a), top(b)
        if min(ta, tb) > z + 0.01:
            spans.append((z, z, tb, ta))
        for la, lb, hb, ha in spans:
            n = len(v)
            for depth in (0, 0.028):
                for t, h in ((a, la), (b, lb), (b, hb), (a, ha)):
                    v.append({"S": (t, -depth, h), "N": (t, D + depth, h), "W": (-depth, t, h), "E": (W + depth, t, h)}[side])
            f += [(n + 4, n + 5, n + 6, n + 7), (n, n + 1, n + 5, n + 4), (n + 1, n + 2, n + 6, n + 5), (n + 2, n + 3, n + 7, n + 6), (n + 3, n, n + 4, n + 7)]
            shades += [shade] * 5
    obj = mesh("boards " + side, v, f, M["larch"])
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    if side in "NW":
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    put(key, tint(obj, lambda i: shades[i]))


def hole(side, o, z):
    a, b, lo, hi = o["from"], o["to"], z + o["sill"], z + o["head"]
    m = 0.2
    return {"S": (a, -m, lo, b, T + m, hi), "N": (a, D - T - m, lo, b, D + m, hi), "W": (-m, a, lo, T + m, b, hi), "E": (W - T - m, a, lo, W + m, b, hi)}[side]


def window(key, o, z):
    """Frame, posts, glass and a sill, set a little back from the boards."""
    wide, tall = o["to"] - o["from"], o["head"] - o["sill"]
    mid, zz = (o["from"] + o["to"]) / 2, z + o["sill"] + tall / 2
    side = o["side"]
    move = Matrix.Translation({"S": (mid, 0.1, zz), "N": (mid, D - 0.1, zz), "W": (0.1, mid, zz), "E": (W - 0.1, mid, zz)}[side]) @ Matrix.Rotation({"S": 0, "E": math.pi / 2, "N": math.pi, "W": -math.pi / 2}[side], 4, "Z")
    t = 0.055
    for s in (-1, 1):
        put(key, box("f", (wide, 0.09, t), (0, 0, s * (tall - t) / 2), M["frame"], radius=0.006, segments=1), move)
        put(key, box("f", (t, 0.09, tall), (s * (wide - t) / 2, 0, 0), M["frame"], radius=0.006, segments=1), move)
        put(key, box("reveal", (0.022, 0.2, tall), (s * (wide / 2 - 0.011), -0.02, 0), M["frame"], radius=0), move)
    put(key, box("reveal", (wide, 0.2, 0.022), (0, -0.02, tall / 2 - 0.011), M["frame"], radius=0), move)
    put(key, box("sill", (wide + 0.04, 0.2, 0.03), (0, -0.09, -tall / 2 + 0.01), M["zinc"], radius=0.006, segments=1), move)
    if o.get("door"):
        put(key, box("door", (wide - 2 * t, 0.06, tall - 2 * t), (0, 0, 0), M["door"], radius=0.006, segments=1), move)
        for i in range(1, 6):
            put(key, box("groove", (0.008, 0.066, tall - 2 * t - 0.02), (-wide / 2 + t + i * (wide - 2 * t) / 6, 0, 0), M["black"], radius=0), move)
        put(key, box("bar", (0.03, 0.04, 0.9), (wide / 2 - 0.17, -0.09, 0), M["black"], radius=0.012), move)
        return
    n = o["parts"]
    for i in range(1, n):
        put(key, box("post", (t * 1.1, 0.085, tall - t), (-wide / 2 + wide * i / n, 0, 0), M["frame"], radius=0.006, segments=1), move)
    put(key.split(" ")[0] + " Glass", box("glass", (wide - t, 0.012, tall - t), (0, 0.01, 0), M["glass"], radius=0), move)
    if o["sill"] > 0.3:
        put(key, box("board", (wide - 0.02, 0.24, 0.03), (0, 0.17, -tall / 2 + 0.015), M["wood"], radius=0.006, segments=1), move)


def thing(key, kind, x, y, w, d, turn, z):
    """Furniture. Fronts face local -y."""
    move = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z")

    def b(size, at, mat, r=0.012, **kw):
        return put(key, box(kind, size, at, M.get(mat, mat) if isinstance(mat, str) else mat, radius=r, **kw), move)

    def legs(lw, ld, h, t=0.035, mat="wood", at=(0, 0)):
        for sx in (-1, 1):
            for sy in (-1, 1):
                b((t, t, h), (at[0] + sx * (lw / 2 - t), at[1] + sy * (ld / 2 - t), h / 2), mat, 0.006, segments=1)
    if kind == "rug":
        b((w, d, 0.014), (0, 0, 0.008), "rug", 0.005)
        for i in range(5):
            b((w - 0.02, 0.05, 0.004), (0, -d / 2 + d * (i + 0.5) / 5, 0.0165), "linen", 0)
    elif kind == "sofa":
        legs(w, d, 0.12, 0.05)
        b((w, d, 0.2), (0, 0, 0.22), "wool", 0.05)
        b((w, 0.2, 0.52), (0, d / 2 - 0.1, 0.5), "wool", 0.08)
        for s in (-1, 1):
            b((0.18, d, 0.38), (s * (w / 2 - 0.09), 0, 0.42), "wool", 0.07)
            b(((w - 0.4) / 2 - 0.01, d - 0.24, 0.17), (s * (w - 0.38) / 4, -0.1, 0.4), "wool", 0.06)
            b((0.46, 0.15, 0.42), (s * (w / 2 - 0.48), 0.14, 0.66), "ochre" if s > 0 else "linen", 0.07, rotation=(-0.25, 0, s * 0.12))
    elif kind == "armchair":
        legs(w * 0.9, d * 0.9, 0.2)
        b((w * 0.86, d * 0.86, 0.18), (0, 0, 0.32), "ochre", 0.06)
        b((w * 0.86, 0.16, 0.55), (0, d * 0.36, 0.62), "ochre", 0.07, rotation=(-0.18, 0, 0))
        for s in (-1, 1):
            b((0.06, d * 0.8, 0.05), (s * w * 0.46, 0, 0.56), "wood", 0.015)
    elif kind in ("low", "table", "desk"):
        h = {"low": 0.38, "table": 0.74, "desk": 0.74}[kind]
        legs(w - 0.06, d - 0.06, h - 0.03, 0.05)
        b((w, d, 0.035), (0, 0, h - 0.018), "wood", 0.012)
        if kind == "low":
            b((0.26, 0.34, 0.03), (0.08, 0.2, h + 0.015), BOOKS[1], 0.004)
            b((0.22, 0.3, 0.025), (0.09, 0.19, h + 0.043), BOOKS[3], 0.004)
        elif kind == "table":
            put(key, lathe("bowl", [(0.001, 0), (0.09, 0), (0.17, 0.09), (0.16, 0.095), (0.08, 0.02), (0.001, 0.02)], M["white"], closed=False, segments=32), move @ Matrix.Translation((0, 0.1, h)))
            for i in range(3):
                put(key, lathe("pear", [(0.001, 0), (0.045, 0.03), (0.04, 0.07), (0.001, 0.09)], M["ochre"], closed=False, segments=16), move @ Matrix.Translation((0.05 * math.cos(i * 2.1), 0.1 + 0.05 * math.sin(i * 2.1), h + 0.03)))
        else:
            b((0.55, 0.38, 0.004), (0.1, 0, h + 0.004), "white", 0)
            b((0.24, 0.17, 0.05), (-0.5, 0.1, h + 0.025), BOOKS[0], 0.004)
    elif kind == "chair":
        legs(w, d, 0.44, 0.032)
        b((w, d, 0.035), (0, 0, 0.45), "wood", 0.015)
        for s in (-1, 1):
            b((0.03, 0.03, 0.42), (s * (w / 2 - 0.03), d / 2 - 0.02, 0.64), "wood", 0.008, rotation=(-0.12, 0, 0))
        b((w, 0.022, 0.15), (0, d / 2 + 0.005, 0.78), "wood", 0.01, rotation=(-0.12, 0, 0))
    elif kind == "stove":
        b((w, d, 0.62), (0, 0, 0.46), "black", 0.03)
        b((w * 0.7, 0.02, 0.32), (0, -d / 2 - 0.004, 0.52), "lamp", 0.01)
        legs(w, d, 0.16, 0.04, "black")
        b((w + 0.4, d + 0.45, 0.012), (0, -0.06, 0.007), "black", 0)
        put(key, disc("pipe", 0.075, 0.76, CLEAR, M["black"], segments=24), move)
    elif kind in ("shelf", "tall", "wardrobe"):
        h = {"shelf": 1.95 if z == 0 else 1.7, "tall": 2.2, "wardrobe": 2.0}[kind]
        if kind != "shelf":
            mat = "wool" if kind == "tall" else "white"
            b((w, d, h), (0, 0, h / 2), mat, 0.008)
            n = max(2, round(w / 0.6))
            for i in range(1, n):
                b((0.008, 0.006, h - 0.04), (-w / 2 + w * i / n, -d / 2, h / 2), "black", 0)
            for i in range(n):
                b((0.014, 0.03, 0.2), (-w / 2 + w * (i + 0.86) / n, -d / 2 - 0.012, 1.05), "wood", 0.005, segments=1)
        else:
            for s in (-1, 1):
                b((0.03, d, h), (s * (w / 2 - 0.015), 0, h / 2), "wood", 0.004, segments=1)
            b((w, 0.012, h), (0, d / 2 - 0.006, h / 2), "wood", 0)
            rows = 5
            for r in range(rows + 1):
                zz = 0.05 + r * (h - 0.08) / rows
                b((w - 0.04, d, 0.028), (0, 0, zz), "wood", 0.003, segments=1)
                u = -w / 2 + 0.05
                while r < rows and u < w / 2 - 0.12:
                    t, k = random.uniform(0.02, 0.05), random.uniform(0.18, 0.28)
                    if random.random() < 0.82:
                        b((t - 0.002, d * 0.68, k), (u + t / 2, 0.02, zz + 0.014 + k / 2), random.choice(BOOKS), 0)
                    else:
                        t += 0.1
                    u += t
    elif kind == "plant":
        put(key, lathe("pot", [(0.001, 0), (w * 0.26, 0), (w * 0.34, 0.32), (w * 0.3, 0.32), (0.001, 0.29)], M["white"], closed=False, segments=32), move)
        v, f = [], []
        for i in range(34):
            a, out, h = i * 2.4, random.uniform(0.16, 0.42), random.uniform(0.45, 1.15)
            n, dx, dy = len(v), math.cos(a), math.sin(a)
            for t, wide in ((0, 0.01), (0.55, 0.055), (0.8, 0.05), (1, 0.002)):
                r, zz = out * t ** 1.5, 0.3 + h * (t - 0.32 * t ** 3)
                v += [(dx * r - dy * wide, dy * r + dx * wide, zz), (dx * r + dy * wide, dy * r - dx * wide, zz)]
            f += [(n + 2 * j, n + 2 * j + 1, n + 2 * j + 3, n + 2 * j + 2) for j in range(3)]
        put(key, mesh("leaves", v, f, M["leaf"]), move)
    elif kind == "lamp":
        put(key, disc("foot", 0.14, 0, 0.02, M["black"], segments=32), move)
        put(key, disc("stem", 0.011, 0, 1.45, M["black"], segments=12, bevel=0.002), move)
        put(key, lathe("shade", [(0.13, 1.62), (0.2, 1.36), (0.19, 1.36), (0.12, 1.62)], M["lamp"], bevel=0, segments=32), move)
    elif kind == "pendant":
        put(key, lathe("shade", [(0.03, 1.72), (0.2, 1.52), (0.19, 1.52), (0.02, 1.7)], M["ochre"], bevel=0, segments=40), move)
        put(key, disc("bulb", 0.05, 1.54, 1.63, M["lamp"], segments=20), move)
        put(key, disc("cord", 0.005, 1.7, CLEAR, M["black"], segments=8, bevel=0.001), move)
    elif kind == "bench":
        b((w, d, 0.04), (0, 0, 0.44), "wood", 0.01)
        legs(w, d, 0.43)
        for i in range(3):
            b((0.1, 0.27, 0.09), (-0.4 + i * 0.28, 0, 0.06), BOOKS[(i * 2) % 5], 0.03)
    elif kind == "counter":
        b((w, d - 0.05, 0.1), (0, 0.025, 0.05), "black", 0)
        b((w, d - 0.02, 0.76), (0, 0.01, 0.48), "wool", 0.006)
        b((w + 0.02, d, 0.035), (0, 0, 0.88), "stone", 0.006)
        for i in range(1, 5):
            b((0.008, 0.006, 0.74), (-w / 2 + w * i / 5, -d / 2 + 0.018, 0.48), "black", 0)
        b((0.55, 0.38, 0.012), (0, 0, 0.893), "black", 0.004)
        put(key, disc("tap", 0.014, 0.89, 1.2, M["black"], segments=12, bevel=0.003), move @ Matrix.Translation((0, 0.23, 0)))
        b((0.02, 0.2, 0.02), (0, 0.14, 1.19), "black", 0.006)
        b((0.58, 0.48, 0.008), (-1.05, 0, 0.9), "black", 0.003)
        for i in range(3):
            put(key, disc("jar", 0.045, 0.897, 1.04 - i * 0.02, M[("white", "ochre", "linen")[i]], segments=20), move @ Matrix.Translation((1.1 + i * 0.12, 0.18, 0)))
    elif kind == "washer":
        b((w, d, 0.85), (0, 0, 0.43), "white", 0.02)
        o = disc("drum", 0.19, 0, 0.02, M["black"], segments=36)
        put(key, o, move @ Matrix.Translation((0, -d / 2, 0.45)) @ Matrix.Rotation(math.pi / 2, 4, "X"))
    elif kind == "bed":
        b((w, d, 0.2), (0, 0, 0.2), "wood", 0.02)
        b((w, 0.05, 0.85), (0, d / 2 - 0.025, 0.45), "wood", 0.015)
        b((w - 0.05, d - 0.1, 0.2), (0, -0.02, 0.38), "white", 0.07)
        b((w + 0.02, d * 0.66, 0.12), (0, -d * 0.165, 0.46), "linen", 0.055)
        b((w + 0.05, d * 0.22, 0.06), (0, -d * 0.34, 0.51), "wool", 0.028)
        n = 2 if w > 1.4 else 1
        for i in range(n):
            b((0.66, 0.42, 0.16), ((i - (n - 1) / 2) * w * 0.48, d / 2 - 0.34, 0.54), "white", 0.075, rotation=(0.25, 0, 0))
    elif kind == "side":
        b((w, d, 0.4), (0, 0, 0.3), "wood", 0.01)
        put(key, lathe("shade", [(0.07, 0.85), (0.12, 0.66), (0.11, 0.66), (0.06, 0.85)], M["lamp"], bevel=0, segments=24), move)
        put(key, disc("stem", 0.03, 0.5, 0.67, M["white"], segments=16), move)
    elif kind == "bath":
        outer, inner = [], []
        for i in range(40):
            a = i / 40 * 2 * math.pi
            c, s = math.cos(a), math.sin(a)
            px, py = abs(c) ** 0.5 * math.copysign(1, c), abs(s) ** 0.5 * math.copysign(1, s)
            outer.append((px * w / 2, py * d / 2))
            inner.append((px * (w / 2 - 0.06), py * (d / 2 - 0.06)))
        rows = [([(x * 0.9, y * 0.86) for x, y in outer], 0), (outer, 0.58), (inner, 0.58), ([(x * 0.84, y * 0.76) for x, y in inner], 0.16)]
        v = [(x, y, zz) for ring, zz in rows for x, y in ring]
        f = [(j * 40 + i, j * 40 + (i + 1) % 40, (j + 1) * 40 + (i + 1) % 40, (j + 1) * 40 + i) for j in range(3) for i in range(40)] + [tuple(range(120, 160))]
        put(key, mesh("bath", v, f, M["white"]), move)
    elif kind == "toilet":
        b((w, 0.17, 0.8), (0, d / 2 - 0.085, 0.4), "white", 0.02)
        b((w * 0.94, d - 0.17, 0.4), (0, -0.085, 0.21), "white", 0.13)
        b((w * 0.96, d - 0.18, 0.03), (0, -0.085, 0.43), "white", 0.014)
    elif kind == "basin":
        b((w, d, 0.36), (0, 0, 0.62), "wood", 0.01)
        b((w, d, 0.07), (0, 0, 0.835), "white", 0.02)
        b((w * 0.5, d * 0.55, 0.004), (0, -0.02, 0.871), "stone", 0)
        b((w, 0.02, 0.6), (0, d / 2 + 0.0, 1.45), "zinc", 0.004)


def leaves(name, blobs, count, size, key="Site Fit"):
    v, f, shades = [], [], []
    for c, r in blobs:
        for _ in range(int(count * r * r)):
            n = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
            p = Vector(c) + n * r * random.uniform(0.55, 1.05)
            q = (n + Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(0, 1))) * 0.8).normalized().to_track_quat("Z", "Y")
            s, i = size * random.uniform(0.6, 1.3), len(v)
            v += [p + q @ Vector(o) * s for o in ((-0.5, 0, 0), (0, -0.32, 0.06), (0.5, 0, 0), (0, 0.32, 0.06))]
            f.append((i, i + 1, i + 2, i + 3))
            k = random.uniform(0.6, 1.35) * (0.8 + 0.3 * n.z)
            shades.append((k * random.uniform(0.9, 1.25), k, k * 0.9))
    put(key, tint(mesh(name, v, f, M["leaf"]), lambda i: shades[i]))


def build():
    st, up = H["stair"], H["floors"][1]
    void = (st["x"][0], st["y"][0], st["x"][1], st["y"][1])
    for level, floor in enumerate(H["floors"]):
        g = ("Ground", "First")[level]
        z = (0, UP)[level]
        body, fit = f"{g} Body", f"{g} Fit"
        solids = []
        if level == 0:
            put(body, block("slab", 0, 0, -0.3, W, D, 0, M["plaster"]))
            solids += [block("w", 0, 0, 0, W, T, CLEAR, M["plaster"]), block("w", 0, D - T, 0, W, D, CLEAR, M["plaster"]), block("w", 0, T, 0, T, D - T, CLEAR, M["plaster"]), block("w", W - T, T, 0, W, D - T, CLEAR, M["plaster"])]
        else:
            put(body, cut(block("slab", 0, 0, CLEAR, W, D, UP, M["plaster"]), [block("void", *void[:2], CLEAR - 1, *void[2:], UP + 1, None)]))
            for y0, y1 in ((0, T), (D - T, D)):
                # the wall top follows the slope
                solids.append(prism("w", [(y0, z), (y1, z), (y1, roof_at(y1)), (y0, roof_at(y0))], "x", 0, W, M["plaster"]))
            gable = [(T, z), (D - T, z), (D - T, roof_at(T)), (D / 2, RIDGE), (T, roof_at(T))]
            solids += [prism("w", gable, "x", 0, T, M["plaster"]), prism("w", gable, "x", W - T, W, M["plaster"])]
        for s, side in zip(solids, "SNWE"):
            put(body, cut(s, [block("c", *hole(side, o, z), None) for o in floor["openings"] if o["side"] == side]))
        for x0, y0, x1, y1 in floor["walls"]:
            if level == 0:
                wall = block("i", x0, y0, 0, x1, y1, CLEAR, M["plaster"])
            elif x1 - x0 < 0.2:
                wall = prism("i", [(T, z), (D - T, z), (D - T, roof_at(T)), (D / 2, RIDGE), (T, roof_at(T))], "x", x0, x1, M["plaster"])
            else:
                wall = prism("i", [(y0, z), (y1, z), (y1, roof_at(y1)), (y0, roof_at(y0))], "x", x0, x1, M["plaster"])
            cutters = []
            for o in floor["doors"]:
                a, b, c = o["from"], o["to"], o["wall"]
                r = (c - 0.3, a, z - 0.0, c + 0.3, b, z + 2.05) if o["axis"] == "y" else (a, c - 0.3, z, b, c + 0.3, z + 2.05)
                if (x0 < c < x1 and y0 <= a and b <= y1) if o["axis"] == "y" else (y0 < c < y1 and x0 <= a and b <= x1):
                    cutters.append(block("c", *r, None))
            put(body, cut(wall, cutters) if cutters else wall)
        for room in floor["rooms"]:
            if room["floor"] == "wood":
                put(body.replace("Body", "Floor"), grid("boards", room["box"], z + 0.004, M["wood"], "y", 0.16, 2.2, 0.005, holes=[(void[1], void[0], void[3], void[2])] if level else ()))
            else:
                put(body.replace("Body", "Floor"), grid("tiles", room["box"], z + 0.004, M["tile"], "x", 0.2, 0.2, 0.006, 0.9))
        for o in floor["openings"]:
            window(fit, o, z)
        for side in "SNWE":
            holes = [{**o, "sill": z + o["sill"], "head": z + o["head"]} for o in floor["openings"] if o["side"] == side]
            foot, head = ((-0.12, CLEAR - 0.004), (CLEAR, EAVES))[level]
            boards(f"{g} Skin", side, foot, (lambda t, h=head: h) if level == 0 or side in "SN" else roof_at, holes)
        for o in floor["doors"]:
            a, b, c, t = o["from"], o["to"], o["wall"], 0.025
            for size, at in (((0.15, t, 2.05), (c, a + t / 2, 1.025)), ((0.15, t, 2.05), (c, b - t / 2, 1.025)), ((0.15, b - a, t), (c, (a + b) / 2, 2.05 - t / 2))):
                if o["axis"] == "x":
                    size, at = (size[1], size[0], size[2]), (at[1], at[0], at[2])
                put(fit, box("lining", size, (at[0], at[1], at[2] + z), M["wood"], radius=0))
            if o.get("open"):
                continue
            width, hinge = b - a - 0.05, o[o["hinge"]]
            way = 1 if o["hinge"] == "from" else -1
            # shut, the leaf points along the wall; open, it stands into the room
            shut = math.pi / 2 * way if o["axis"] == "y" else (0 if way > 0 else math.pi)
            into = (0 if o["swing"] > 0 else math.pi) if o["axis"] == "y" else math.pi / 2 * o["swing"]
            turn = shut + ((into - shut + math.pi) % (2 * math.pi) - math.pi) * 0.86
            at = (c, hinge + way * 0.025, z) if o["axis"] == "y" else (hinge + way * 0.025, c, z)
            put(fit, box("leaf", (width, 0.04, 2.0), (width / 2, 0, 1.01), M["white"], radius=0.004, segments=1), Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z"))
            for s in (-1, 1):
                put(fit, box("handle", (0.11, 0.015, 0.018), (width - 0.1, s * 0.05, 1.02), M["black"], radius=0.004), Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z"))
        for kind, x, y, w, d, turn in floor["things"]:
            thing(fit, kind, x, y, w, d, turn, z)

    # stairs belong to the ground floor; the rail belongs upstairs
    n, (x0, x1), (y0, y1) = st["risers"], st["x"], st["y"]
    rise, going = UP / n, (y1 - y0) / (n - 1)
    for i in range(n - 1):
        put("Ground Fit", box("tread", (x1 - x0 - 0.02, going + 0.03, 0.045), ((x0 + x1) / 2, y0 + (i + 0.5) * going - 0.012, (i + 1) * rise - 0.022), M["wood"], radius=0.006, segments=1))
        put("Ground Fit", box("riser", (x1 - x0 - 0.04, 0.018, rise - 0.02), ((x0 + x1) / 2, y0 + i * going + 0.012, (i + 0.5) * rise - 0.02), M["white"], radius=0))
    put("Ground Fit", prism("string", [(y0, 0), (y0, rise), (y1, UP - 0.05), (y1, UP - 0.34), (y0 + 0.22, 0)], "x", x1 - 0.02, x1 + 0.015, M["white"]))
    posts = [(x1 + 0.04, y0 + i * (y1 - y0) / 34) for i in range(35)] + [(x0 + 0.04 + i * 0.1, y0 - 0.04) for i in range(10)]
    for x, y in posts:
        put("First Fit", box("spindle", (0.016, 0.016, 0.9), (x, y, UP + 0.45), M["black"], radius=0))
    put("First Fit", box("rail", (0.05, y1 - y0 + 0.1, 0.035), (x1 + 0.04, (y0 + y1) / 2, UP + 0.915), M["wood"], radius=0.01))
    put("First Fit", box("rail", (x1 - x0 + 0.1, 0.05, 0.035), ((x0 + x1) / 2, y0 - 0.04, UP + 0.915), M["wood"], radius=0.01))
    put("First Fit", disc("pipe", 0.075, UP, roof_at(4.2) + 0.1, M["black"], segments=24), Matrix.Translation((4.3, 4.2, 0)))
    put("Roof Fit", disc("pipe", 0.11, roof_at(4.2), RIDGE + 0.95, M["black"], segments=28), Matrix.Translation((4.3, 4.2, 0)))
    put("Roof Fit", disc("cap", 0.17, RIDGE + 1.0, RIDGE + 1.03, M["black"], segments=28), Matrix.Translation((4.3, 4.2, 0)))

    # roof: a folded slab with the roof windows cut out, zinc on top
    cos = math.cos(math.radians(H["pitch"]))
    over, thick = 0.32, 0.3 / cos
    low = -over * TAN

    def fold(bottom, top, out=0.0):
        a, b = -over - out, D + over + out
        base = EAVES + low - out * TAN
        return [(a, base + bottom), (D / 2, RIDGE + bottom), (b, base + bottom), (b, base + top), (D / 2, RIDGE + top), (a, base + top)]

    def light(o, grow=0.0):
        """A block square to the roof through one window. `slope` is metres down from the ridge."""
        a, b = o["x"]
        s0, s1 = o["slope"]
        flip = Matrix.Identity(4) if o["side"] == "S" else Matrix.Translation((0, D, 0)) @ Matrix.Scale(-1, 4, (0, 1, 0))
        m = flip @ Matrix.Translation(((a + b) / 2, D / 2, RIDGE + thick)) @ Matrix.Rotation(math.radians(H["pitch"]), 4, "X")
        return m, b - a + grow, s1 - s0 + grow, -(s0 + s1) / 2

    def cutters(grow):
        out = []
        for o in H["skylights"]:
            m, w, h, at = light(o, grow)
            c = block("c", -w / 2, at - h / 2, -1.2, w / 2, at + h / 2, 0.6, None)
            c.data.transform(m)
            if m.determinant() < 0:
                c.data.flip_normals()
            out.append(c)
        return out
    put("Roof Body", cut(prism("roof", fold(0, thick), "x", -0.12, W + 0.12, M["plaster"]), cutters(0)))
    put("Roof Fit", cut(prism("zinc", fold(thick + 0.002, thick + 0.02, 0.03), "x", -0.16, W + 0.16, M["zinc"]), cutters(0.02)))
    for x in (-0.14, W + 0.12):
        put("Roof Fit", prism("verge", fold(-0.02, thick + 0.03, 0.02), "x", x, x + 0.022, M["zinc"]))
    for side in ("S", "N"):
        flip = Matrix.Identity(4) if side == "S" else Matrix.Translation((W, D, 0)) @ Matrix.Rotation(math.pi, 4, "Z")
        m = flip @ Matrix.Translation((0, D / 2, RIDGE + thick)) @ Matrix.Rotation(math.radians(H["pitch"]), 4, "X")
        full = (D / 2 + over) / cos + 0.02
        for i in range(24):
            x = -0.12 + i * (W + 0.24) / 23
            real = x if side == "S" else W - x
            stops = [(0, full)]
            for o in H["skylights"]:
                if o["side"] == side and o["x"][0] - 0.06 < real < o["x"][1] + 0.06:
                    stops = [(0, o["slope"][0] - 0.05), (o["slope"][1] + 0.05, full)]
            for a, b in stops:
                put("Roof Fit", box("seam", (0.018, b - a, 0.04), (x, -(a + b) / 2, 0.034), M["zinc"], radius=0), m)
        put("Roof Fit", box("gutter", (W + 0.3, 0.13, 0.1), (W / 2, -full - 0.05, -0.12), M["zinc"], radius=0.03), m)
    put("Roof Fit", box("ridge", (W + 0.32, 0.26, 0.03), (W / 2, D / 2, RIDGE + thick + 0.03), M["zinc"], radius=0.01))
    for o in H["skylights"]:
        m, w, h, at = light(o)
        for s in (-1, 1):
            put("Roof Fit", box("curb", (w + 0.08, 0.05, 0.13), (0, at + s * (h / 2 + 0.01), 0.04), M["frame"], radius=0.008), m)
            put("Roof Fit", box("curb", (0.05, h, 0.13), (s * (w / 2 + 0.01), at, 0.04), M["frame"], radius=0.008), m)
        put("Roof Glass", box("glass", (w, h, 0.012), (0, at, 0.075), M["glass"], radius=0), m)

    # garden
    pts = []
    x0, y0, x1, y1, r = -4.6, -6.2, W + 4.2, D + 4.4, 1.4
    for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(a0 + 9 * i)), cy + r * math.sin(math.radians(a0 + 9 * i))) for i in range(11)]
    put("Site Body", slab("earth", pts, -0.75, -0.2, M["earth"]))
    put("Site Body", slab("lawn", pts, -0.2, -0.12, M["lawn"]))
    deck = grid("deck", (0.2, -3.1, 7.2, -0.03), 0, M["larch"], "x", 0.14, 3.4, 0.012, 0.8)
    put("Site Fit", deck, Matrix.Translation((0, 0, -0.03)))
    put("Site Body", block("deck side", 0.2, -3.1, -0.12, 7.2, -0.03, -0.034, M["larch"]))
    for i in range(6):
        put("Site Body", box("paver", (1.3, 0.62, 0.07), (6.25 + 0.06 * (i % 2), D + 0.55 + i * 0.7, -0.1), M["stone"], radius=0.012))
    put("Site Body", box("step", (1.5, 0.45, 0.14), (6.25, D + 0.26, -0.06), M["stone"], radius=0.012))
    thing("Site Fit", "table", 5.4, -1.7, 0.9, 1.8, 90, -0.03)
    for x, y, turn in ((4.9, -1.0, 0), (5.8, -1.0, 0), (4.9, -2.4, 180), (5.8, -2.4, 180)):
        thing("Site Fit", "chair", x, y, 0.46, 0.5, turn, -0.03)
    for i in range(2):
        thing("Site Fit", "armchair", 1.5 + i * 1.3, -1.9, 0.8, 0.8, 172 + i * 16, -0.03)
    for i, (x, y, h, r) in enumerate(((-2.6, -2.6, 4.6, 1.35), (12.9, 8.6, 5.4, 1.5), (13.2, -3.4, 3.2, 1.0), (-2.7, 8.8, 3.8, 1.1))):
        put("Site Fit", lathe("trunk", [(0.001, 0), (0.13, 0), (0.09, h * 0.45), (0.03, h * 0.85), (0.001, h * 0.86)], M["earth"], closed=False, segments=10), Matrix.Translation((x, y, -0.13)))
        leaves("tree", [((x + r * 0.5 * math.cos(j * 2.2 + i), y + r * 0.5 * math.sin(j * 2.2 + i), h * 0.62 + j * r * 0.3), r * (0.78 - j * 0.07)) for j in range(5)], 1000, 0.2)
    leaves("hedge", [((-3.9, -1.0 + i * 0.7, 0.3), 0.55) for i in range(11)], 750, 0.13)
    leaves("herbs", [((7.7 + i * 0.55, -0.5 + 0.1 * (i % 2), 0.05), 0.3 + 0.08 * (i % 3)) for i in range(6)], 1300, 0.09)
    put("Site Fit", box("pump", (1.0, 0.4, 0.85), (9.6, D + 0.4, 0.33), M["white"], radius=0.03))
    for i in range(9):
        put("Site Fit", box("grille", (0.85, 0.012, 0.02), (9.6, D + 0.605, 0.05 + i * 0.07), M["frame"], radius=0))


def join(key):
    objs = parts[key]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target="MESH")
    for o in objs:
        if "Col" not in o.data.color_attributes:
            tint(o, lambda i: (1, 1, 1))
        o.data.color_attributes.active_color_name = "Col"
    bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    obj.name = obj.data.name = key.replace(" ", "_")
    return obj


build()
print("RIDGE", round(RIDGE, 2))
made = {key: join(key) for key in list(parts)}
print({k: len(o.data.polygons) for k, o in made.items()})

if not PHOTOS:
    cycles(scene, 64, 64, 96)
    scene.render.bake.margin = 6
    world(scene, (1, 1, 1), 1)
    scene.world.light_settings.distance = 1.6
    os.makedirs(OUT, exist_ok=True)
    for key, obj in made.items():
        group, part = key.split(" ")
        if part in ("Skin", "Glass") or key == "Site Fit":
            continue
        for other, o in made.items():
            # a floor is seen with the ones above it lifted off, so they cast nothing on it
            o.hide_render = not other.startswith(group) or "Glass" in other
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        obj.data.uv_layers.new(name="ao")
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0015, area_weight=0)
        bpy.ops.object.mode_set(mode="OBJECT")
        size = 2048 if part in ("Body", "Fit") and group != "Site" else 1024
        img = bpy.data.images.new(key, size, size)
        for m in {s.material for s in obj.material_slots}:
            node = m.node_tree.nodes.get("Bake") or m.node_tree.nodes.new("ShaderNodeTexImage")
            node.name, node.image = "Bake", img
            m.node_tree.nodes.active = node
        bpy.ops.object.bake(type="AO", use_clear=True, margin=6)
        img.filepath_raw = os.path.join(OUT, f"ao-{group}-{part}.png".lower())
        img.file_format = "PNG"
        img.save()
        print("AO", key)
    for m in bpy.data.materials:
        if m.node_tree and m.node_tree.nodes.get("Bake"):
            m.node_tree.nodes.remove(m.node_tree.nodes["Bake"])
    for o in made.values():
        o.hide_render = False
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT, "public", "models", "home.glb"), export_format="GLB", use_selection=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_yup=True)
else:
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "home_photos.py")
    exec(compile(open(path, encoding="utf8").read(), path, "exec"))
