"""For the architect's page: four card-and-wood study models on a table, and six material samples. Units are centimetres.

models    public/images/home/model-*.webp
samples   public/images/home/stuff-*.webp
"""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, area, box, bump, camera, cycles, lathe, material, mesh, render, reset, slab, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
OUT = os.path.join(IMAGES, "home")
TEST = "test" in args


def noisy(name, a, b, scale, stretch=(1, 1, 1), rough=0.8, detail=6, low=0.35, high=0.65):
    m = material(name, a, 0, rough)
    t = m.node_tree
    if t.nodes.get("Ramp"):
        return m
    coord, mapping, noise, ramp = (t.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB"))
    ramp.name = "Ramp"
    mapping.inputs["Scale"].default_value = stretch
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = scale, detail
    e = ramp.color_ramp.elements
    e[0].position, e[1].position, e[0].color, e[1].color = low, high, (*a, 1), (*b, 1)
    for p, q in ((coord.outputs["Object"], mapping.inputs[0]), (mapping.outputs[0], noise.inputs["Vector"]), (noise.outputs[0], ramp.inputs[0]), (ramp.outputs[0], t.nodes["Principled BSDF"].inputs["Base Color"])):
        t.links.new(p, q)
    return m


def solid(name, pts, a, b, mat, axis="y", at=(0, 0, 0)):
    """An outline in (across, up), pushed from a to b along x or y."""
    n = len(pts)
    put = (lambda p, t: (p[0], t, p[1])) if axis == "y" else (lambda p, t: (t, p[0], p[1]))
    v = [put(p, a) for p in pts] + [put(p, b) for p in pts]
    o = mesh(name, v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], mat, angle=20)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    mod = o.modifiers.new("Bevel", "BEVEL")
    mod.width, mod.segments = 0.025, 2
    o.location = at
    return o


def cut(o, size, at):
    c = box("cut", size, at, None, radius=0)
    c.hide_render = True
    mod = o.modifiers.new("Cut", "BOOLEAN")
    mod.object, mod.solver = c, "EXACT"
    o.data.polygons.foreach_set("use_smooth", [False] * len(o.data.polygons))
    bpy.ops.object.select_all(action="DESELECT")
    # before the bevel, so new edges get it too
    while o.modifiers[0] != mod:
        with bpy.context.temp_override(object=o):
            bpy.ops.object.modifier_move_up(modifier=mod.name)


def contours(mat, rows, seed):
    """The site as stacked sheets of board."""
    random.seed(seed)
    wob = [(random.uniform(0.02, 0.09), random.uniform(0, 6.28)) for _ in range(4)]
    for i, (rx, ry, x, y) in enumerate(rows):
        pts = []
        for k in range(120):
            a = k / 120 * 2 * math.pi
            r = 1 + sum(w * math.sin((j + 2) * a + p + i * 0.25) for j, (w, p) in enumerate(wob))
            pts.append((x + rx * r * math.cos(a), y + ry * r * math.sin(a)))
        slab("sheet", pts, i * 0.3 - 0.3 * len(rows), (i + 1) * 0.3 - 0.3 * len(rows) - 0.012, mat, bevel=0.012)


def tree(x, y, h, mat, seed):
    """A twig tree, the way model makers do it."""
    random.seed(seed)
    lathe("trunk", [(0.001, -0.6), (0.09, -0.6), (0.05, h * 0.6), (0.001, h)], mat, closed=False, segments=10).location = (x, y, 0)
    for i in range(70):
        a, z, out = i * 2.4, h * random.uniform(0.35, 0.98), random.uniform(0.5, 1) * h * 0.34
        d = Vector((math.cos(a), math.sin(a), random.uniform(0.5, 1.1)))
        o = box("twig", (0.025, 0.025, out), (0, 0, 0), mat, radius=0)
        o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        o.location = Vector((x, y, z)) + d.normalized() * out / 2


def figure(x, y, z, mat, h=1.72):
    """1:50 people cut from card, so 1.72 m is 3.4 cm."""
    s = h * 2 / 3.44
    lathe("body", [(0.001, 0), (0.17 * s, 0), (0.2 * s, 1.2 * s), (0.3 * s, 2.2 * s), (0.22 * s, 2.75 * s), (0.001, 2.8 * s)], mat, closed=False, segments=14).location = (x, y, z)
    lathe("head", [(0.001, 2.85 * s)] + [(0.21 * s * math.sin(a / 8 * math.pi), (3.12 - 0.25 * math.cos(a / 8 * math.pi)) * s) for a in range(1, 8)] + [(0.001, 3.37 * s)], mat, closed=False, segments=14).location = (x, y, z)


def table(tone, drop=0.6):
    scene = reset()
    cycles(scene, 700 if TEST else 1400, 525 if TEST else 1050, 48 if TEST else 200)
    top = noisy("Table", tuple(c * 0.92 for c in tone), tone, 1.2, rough=0.75)
    v, f = [], []
    # paper curving up behind the model
    prof = [(-70, 0), (40, 0)] + [(40 + 30 * math.sin(a), 30 - 30 * math.cos(a)) for a in (i / 12 * math.pi / 2 for i in range(1, 13))] + [(70, 120)]
    for y, z in prof:
        v += [(-160, y, z - drop), (160, y, z - drop)]
    f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
    mesh("paper", v, f, top, angle=80)
    area("window", (-55, -18, 46), (0, 0, 3), 22, 98000, (1, 0.9, 0.76))
    area("fill", (50, -40, 40), (0, 0, 3), 70, 15000, (0.75, 0.86, 1))
    world(scene, (0.6, 0.68, 0.8), 0.22)
    return scene


def models():
    def kit():
        return (noisy("Card", (0.78, 0.76, 0.71), (0.84, 0.82, 0.78), 3), noisy("Bass", (0.6, 0.42, 0.24), (0.74, 0.55, 0.34), 1.6, (0.5, 8, 8), 0.65), noisy("Grey", (0.36, 0.34, 0.31), (0.45, 0.43, 0.4), 9, rough=0.95), noisy("Cork", (0.36, 0.2, 0.1), (0.62, 0.41, 0.23), 5, rough=0.95))

    def gable(w, eave, ridge):
        return [(-w / 2, 0), (w / 2, 0), (w / 2, eave), (0, ridge), (-w / 2, eave)]

    def roof(w, eave, ridge, a, b, mat, at, t=0.22, over=0.35):
        k = (ridge - eave) / (w / 2)
        lo = eave - over * k
        return solid("roof", [(-w / 2 - over, lo + 0.05), (0, ridge + 0.05), (w / 2 + over, lo + 0.05), (w / 2 + over, lo + 0.05 + t), (0, ridge + 0.05 + t * 1.25), (-w / 2 - over, lo + 0.05 + t)], a, b, mat, at=at)

    if "models" in args or "two" in args:
        # two gabled houses that share one wall
        scene = table((0.62, 0.2, 0.1), 0.9)
        card, bass, grey, cork = kit()
        contours(grey, [(17, 13, 0, 0), (15.4, 11.6, 0.6, 0.4), (13.4, 9.8, 0.4, 0.2)], 3)
        a = solid("a", gable(7, 6.2, 10.4), -6, 3.5, card, at=(-3.6, 0, 0))
        b = solid("b", gable(6.4, 5, 8.6), -3, 6.5, card, at=(3.2, 0, 0))
        for at, size in (((-4.9, -6, 1.9), (2.2, 1.2, 3.8)), ((-2.2, -6, 2.9), (1.4, 1.2, 1.6)), ((-3.6, -6, 6.9), (1.8, 1.2, 2.2))):
            cut(a, size, at)
        for at, size in (((2.4, -3, 1.9), (2.6, 1.2, 3.8)), ((3.2, -3, 5.9), (1.4, 1.2, 1.6)), ((5.3, -3, 2.9), (0.9, 1.2, 1.3))):
            cut(b, size, at)
        for y in (-3, 0, 2.2):
            cut(b, (1.2, 1.5, 1.8), (6.4, y + 1.2, 3))
        roof(7, 6.2, 10.4, -6.3, 3.8, bass, (-3.6, 0, 0))
        roof(6.4, 5, 8.6, -3.3, 6.8, bass, (3.2, 0, 0))
        for i in range(9):
            box("deck", (5.6, 0.4, 0.12), (3.3, -3.6 - i * 0.44, 0.06), bass, radius=0.02)
        tree(-10.5, 2.5, 8.5, bass, 1)
        tree(9.6, 4.5, 6.5, bass, 2)
        figure(1.4, -5.2, 0.12, card)
        figure(2.3, -5.5, 0.12, card, 1.2)
        camera(scene, (27, -38, 17), (0.2, -0.4, 3.9), 62, 5.6, (0, -4, 4))
        render(scene, os.path.join(OUT, "model-0.webp"), 84)
    if "models" in args or "barn" in args:
        # an open timber frame with a warm box inside
        scene = table((0.19, 0.25, 0.22))
        card, bass, grey, cork = kit()
        slab("base", [(-14, -8.5), (14, -8.5), (14, 8.5), (-14, 8.5)], -0.6, 0, grey, bevel=0.03)
        half, eave, ridge = 6, 5, 11.4
        for i in range(10):
            x = -11 + i * 22 / 9
            for s in (-1, 1):
                box("post", (0.28, 0.28, eave), (x, s * half, eave / 2), bass, radius=0.02)
                d = Vector((0, -s * half, ridge - eave))
                o = box("rafter", (0.26, 0.3, d.length + 0.9), (0, 0, 0), bass, radius=0.02)
                o.rotation_euler = d.to_track_quat("Z", "X").to_euler()
                o.location = Vector((x, s * half, eave)) + d / 2 - d.normalized() * 0.35
            box("tie", (0.2, half * 1.02, 0.24), (x, 0, 8.2), bass, radius=0.02)
        for s in (-1, 1):
            for k in range(8):
                y, z = s * half * (1 - k / 7.6), eave + (ridge - eave) * k / 7.6
                box("batten", (22.8, 0.13, 0.13), (0, y + s * 0.18, z + 0.24), bass, radius=0.01)
            box("plate", (22.6, 0.3, 0.3), (0, s * half, eave), bass, radius=0.02)
        box("ridge", (22.8, 0.26, 0.4), (0, 0, ridge), bass, radius=0.02)
        inner = solid("inner", [(-6.6, 0.05), (6.6, 0.05), (6.6, 5.6), (-6.6, 5.6)], -3.6, 3.6, card, at=(-1.4, 0, 0))
        for x, w, z, h in ((-4.6, 2.2, 2.1, 4), (-0.4, 3.6, 2.6, 2.6), (4.2, 1.4, 3, 1.6)):
            cut(inner, (w, 1.6, h), (x, -3.6, z))
        for i in range(5):
            box("step", (0.9, 1.6, 0.2 + i * 0.45), (6.1 + (4 - i) * 0.6, -1.5, (0.2 + i * 0.45) / 2), bass, radius=0.01)
        figure(-6.8, -5.1, 0, card)
        figure(8.8, -3.6, 0, card)
        camera(scene, (22, -38, 14), (0, 0, 4.4), 60, 5.6, (0, -4, 4))
        render(scene, os.path.join(OUT, "model-1.webp"), 84)
    if "models" in args or "low" in args:
        # a long roof that carries the dune over the rooms
        scene = table((0.3, 0.42, 0.5), 0.9)
        card, bass, grey, cork = kit()
        contours(cork, [(19, 13, 0, 0), (17.4, 11.6, 0.5, 0.6), (15.6, 10, 0.8, 0.9)], 9)
        random.seed(2)
        steps = 40
        up = [4.3 + 1.25 * math.sin(i / steps * math.pi) ** 1.4 for i in range(steps + 1)]
        xs = [-11.5 + 23 * i / steps for i in range(steps + 1)]
        solid("roof", [(x, z) for x, z in zip(xs, up)] + [(x, z + 0.35) for x, z in zip(xs[::-1], up[::-1])], -4.8, 4.8, cork, at=(0, 0.8, 0))
        solid("edge", [(x, z - 0.1) for x, z in zip(xs, up)] + [(x, z + 0.42) for x, z in zip(xs[::-1], up[::-1])], -5.0, -4.8, bass, at=(0, 0.8, 0))
        for x, w in ((-9.4, 0.3), (-5.2, 4), (1.2, 0.3), (5.6, 3.4), (10.2, 0.3)):
            box("wall", (w, 7, 4.45), (x, 1.4, 2.2), card, radius=0.03)
        box("back", (19.6, 0.3, 4.4), (0.4, 4.7, 2.2), card, radius=0.03)
        for i in range(27):
            box("fin", (0.12, 0.35, 4.2), (-9.6 + i * 0.76, -2.7, 2.1), bass, radius=0.01)
        for i in range(12):
            box("deck", (20, 0.32, 0.1), (0.3, -3.2 - i * 0.36, 0.05), bass, radius=0.015)
        for i in range(260):
            a, r = random.uniform(0, 6.28), random.uniform(0.82, 1.02)
            x, y = 14 * r * math.cos(a), 9 * r * math.sin(a) + 0.8
            if abs(x) < 11.5 and -8 < y < 6:
                continue
            o = box("reed", (0.03, 0.03, random.uniform(0.7, 1.7)), (x, y, 0.35), bass, radius=0)
            o.rotation_euler = (random.uniform(-0.25, 0.25), random.uniform(-0.25, 0.25), 0)
        figure(-1.8, -5.4, 0.1, card)
        figure(3.4, -4.6, 0.1, card)
        camera(scene, (-23, -40, 13), (0, -0.4, 2.2), 62, 5.6, (0, -4, 3))
        render(scene, os.path.join(OUT, "model-2.webp"), 84)
    if "models" in args or "library" in args:
        # three floors of shelves on thin columns, open at street level
        scene = table((0.72, 0.52, 0.16))
        card, bass, grey, cork = kit()
        slab("base", [(-13, -10), (13, -10), (13, 10), (-13, 10)], -0.6, 0, grey, bevel=0.03)
        random.seed(5)
        books = [material(f"Spine {i}", c, 0, 0.8) for i, c in enumerate(((0.75, 0.73, 0.68), (0.62, 0.2, 0.1), (0.8, 0.78, 0.72), (0.2, 0.28, 0.3)))]
        sizes = [(17, 12.5, 0, 0), (18.4, 13.6, 0.5, -0.3), (17.2, 12.8, -0.4, 0.2), (18, 13.2, 0.2, 0)]
        for i, (w, d, x, y) in enumerate(sizes):
            box("floor", (w, d, 0.4), (x, y, 4.4 * (i + 1) - 0.4 if i else 4.2), card, radius=0.03)
        for sx in (-7.4, -2.5, 2.5, 7.4):
            for sy in (-5.2, 0, 5.2):
                box("column", (0.34, 0.34, 17), (sx, sy, 8.5), bass, radius=0.02)
        for level in range(1, 4):
            z = 4.4 * level + (0.0 if level == 1 else -0.0)
            for i in range(40):
                x = -8 + i * 16 / 39
                if (i + level * 3) % 11 < 3:
                    continue
                box("fin", (0.09, 0.7, 3.9), (x, -5.9, z + 1.95), bass, radius=0)
            for i in range(30):
                box("fin", (0.7, 0.09, 3.9), (8.1, -5.6 + i * 11.4 / 29, z + 1.95), bass, radius=0)
            for r in range(4):
                box("shelf", (13.5, 0.7, 0.08), (0, 3.4, z + 0.5 + r * 0.85), bass, radius=0)
                u = -6.7
                while u < 6.6:
                    t = random.uniform(0.1, 0.24)
                    box("book", (t - 0.02, 0.5, random.uniform(0.45, 0.72)), (u, 3.4, z + 0.84 + r * 0.85), random.choice(books), radius=0)
                    u += t
        box("core", (4, 4, 18.6), (-5, 3, 9.3), card, radius=0.03)
        box("long table", (9, 1.4, 0.12), (1.6, -1.6, 1.5), bass, radius=0.02)
        for x in (-2.4, 1.6, 5.6):
            box("leg", (0.12, 1.2, 1.45), (x, -1.6, 0.72), bass, radius=0)
        for i in range(7):
            box("stool", (0.5, 0.5, 0.85), (-2 + i * 1.2, -3, 0.42), card, radius=0.04)
        for x, y, h in ((-3.4, -7.6, 1.72), (0.6, -4.2, 1.7), (6.3, -7.4, 1.8), (7.1, -7.6, 1.2)):
            figure(x, y, 0, card, h)
        tree(-10.6, -6.4, 9, bass, 4)
        camera(scene, (31, -42, 17), (0, 0, 8.2), 52, 5.6, (2, -5, 8))
        render(scene, os.path.join(OUT, "model-3.webp"), 84)


def samples():
    names = ["larch", "plaster", "clay", "zinc", "cork", "paint"]
    for i, name in enumerate(names):
        if any(n in args for n in names) and name not in args:
            continue
        random.seed(i)
        scene = reset()
        cycles(scene, 450 if TEST else 900, 600 if TEST else 1200, 48 if TEST else 160)
        # 60 by 80 cm of the real thing, lit from the upper left
        if name in ("larch", "paint"):
            for k in range(8):
                x = -38.5 + k * 11
                tone = random.uniform(0.75, 1.15)
                if name == "larch":
                    a, b = (0.27 * tone, 0.19 * tone, 0.125 * tone), (0.47 * tone, 0.37 * tone, 0.27 * tone)
                else:
                    a, b = (0.032, 0.085, 0.062), (0.042, 0.105, 0.077)
                m = noisy(f"{name}{k}", a, b, 0.35 if name == "larch" else 0.2, (4.5, 1, 0.12), 0.8 if name == "larch" else 0.42, 9)
                bump(m, "ShaderNodeTexNoise", 0.5, 0.5 if name == "larch" else 0.22, 0.25, (6, 1, 0.12), Detail=8)
                o = box("board", (10.6, 2.4, 110), (0, 0, 0), m, radius=0.28)
                o.location = (x, random.uniform(-0.25, 0.25), random.uniform(-4, 4))
                for z in (-22, 24):
                    for s in (-3.2, 3.2):
                        n = lathe("nail", [(0.001, 0), (0.42, 0), (0.42, 0.1), (0.001, 0.16)], material("Nail", (0.3, 0.3, 0.3) if name == "larch" else (0.03, 0.08, 0.06), 0.8 if name == "larch" else 0, 0.4), closed=False, segments=20)
                        n.rotation_euler.x = math.pi / 2
                        n.location = (x + s, o.location.y - 1.2, z)
            box("behind", (120, 1, 120), (0, 3, 0), material("Black", (0.01, 0.01, 0.01)), radius=0)
        elif name == "plaster":
            m = noisy("lime", (0.72, 0.67, 0.58), (0.8, 0.76, 0.68), 0.05, (1, 1, 1), 0.95, 8)
            t = m.node_tree
            bump(m, "ShaderNodeTexNoise", 0.09, 1.0, 2.2, (1, 1, 2.2), Detail=12, Roughness=0.62)
            box("wall", (120, 1, 120), (0, 0, 0), m, radius=0)
        elif name == "clay":
            for r in range(-1, 9):
                for c in range(-3, 4):
                    tone = random.uniform(0.72, 1.18)
                    m = noisy(f"tile{r}{c}", (0.36 * tone, 0.1 * tone, 0.05 * tone), (0.52 * tone, 0.18 * tone, 0.09 * tone), 0.22, (1, 1, 1), 0.85, 8)
                    bump(m, "ShaderNodeTexNoise", 1.6, 0.35, 0.12, Detail=6)
                    n, w, h = 14, 16.5, 27
                    v, f = [], []
                    for z, y in ((h / 2, 1.0), (-h / 2, -1.6)):
                        for off in (0, 1.1):
                            for q in range(n + 1):
                                u = q / n
                                v.append((-w / 2 + w * u, y + off - 2.1 * math.sin(u * math.pi) ** 1.5, z - 1.8 * math.sin(u * math.pi)))
                    k = n + 1
                    for q in range(n):
                        f += [(q, q + 1, 2 * k + q + 1, 2 * k + q), (k + q, 3 * k + q, 3 * k + q + 1, k + q + 1), (2 * k + q, 2 * k + q + 1, 3 * k + q + 1, 3 * k + q)]
                    f += [(0, 2 * k, 3 * k, k), (n, k + n, 3 * k + n, 2 * k + n)]
                    o = mesh("tile", v, f, m, angle=50)
                    o.location = (c * 16.9 + (8.4 if r % 2 else 0), random.uniform(-0.15, 0.15), 50 - r * 13.2 + random.uniform(-0.3, 0.3))
                    o.rotation_euler.y = random.uniform(-0.012, 0.012)
        elif name == "zinc":
            m = noisy("zinc", (0.2, 0.235, 0.255), (0.33, 0.365, 0.385), 0.06, (1, 1, 0.4), 0.42, 10, 0.3, 0.7)
            m.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 0.75
            bump(m, "ShaderNodeTexNoise", 0.035, 0.35, 1.2, Detail=3)
            for k in range(-2, 3):
                o = box("sheet", (24.6, 0.3, 120), (k * 25 + 7, 0, 0), m, radius=0.1)
                o.rotation_euler.z = random.uniform(-0.008, 0.008)
                box("seam", (0.8, 3.2, 120), (k * 25 + 19.5, -1.4, 0), m, radius=0.25)
                box("fold", (1.5, 0.9, 120), (k * 25 + 19.9, -2.7, 0), m, radius=0.25)
        elif name == "cork":
            m = noisy("cork", (0.25, 0.12, 0.045), (0.56, 0.35, 0.17), 1.9, (1, 1, 1), 0.75, 3, 0.36, 0.56)
            bump(m, "ShaderNodeTexVoronoi", 1.8, 0.35, 0.1)
            for r in range(-2, 3):
                for c in range(-2, 3):
                    o = box("tile", (29.9, 1, 29.9), (0, 0, 0), m, radius=0.08)
                    o.location = (c * 30 + 9, 0, r * 30 + 5)
                    # each tile shows another part of the grain
                    o.data.transform(Matrix.Translation((c * 71, r * 53, c * 37 + r * 91)))
                    o.location -= Vector((c * 71, r * 53, c * 37 + r * 91))
        area("sun", (-95, -75, 110), (0, 0, 0), 14, 420000, (1, 0.93, 0.82))
        area("sky", (80, -140, 20), (0, 0, 0), 120, 60000, (0.8, 0.88, 1))
        world(scene, (0.7, 0.8, 1), 0.25)
        camera(scene, (0, -190, 0), (0, 0, 0), 85)
        render(scene, os.path.join(OUT, f"stuff-{i}.webp"), 80)


if "samples" in args:
    samples()
else:
    models()
