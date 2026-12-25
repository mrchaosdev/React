"""A walk into an old cinema: pavement, foyer, aisle, screen. One continuous camera move. Units are metres."""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, area, box, bump, camera, cycles, disc, lathe, material, mesh, render, reset, slab, text, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
random.seed(7)
COUNT = 110
UP = Matrix.Rotation(math.pi / 2, 4, "X")  # text lying flat, stood up to face the street


def glow(name, color, strength):
    m = material(name, color, 0, 0.4)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value = (*color, 1)
    b.inputs["Emission Strength"].default_value = strength
    return m


def copies(obj, places):
    for p in places:
        o = obj.copy()
        o.matrix_world = Matrix.Translation(p) @ obj.matrix_world
        bpy.context.collection.objects.link(o)


def quad(name, a, b, c, d, mat):
    return mesh(name, [a, b, c, d], [(0, 1, 2, 3)], mat)


def drape(name, x0, x1, y, z0, z1, mat, folds, depth=0.1, gather=None):
    """A hanging curtain. gather = (height, x) ties it back towards x."""
    nx, nz = folds * 10, 24
    v = []
    for j in range(nz + 1):
        z = z0 + (z1 - z0) * j / nz
        for i in range(nx + 1):
            u = i / nx
            x = x0 + (x1 - x0) * u
            if gather:
                h, gx = gather
                k = math.exp(-((z - h) / 0.55) ** 2) * 0.72 + (0.45 if z < h else 0) * (1 - math.exp(-((z - h) / 0.55) ** 2))
                x += (gx - x) * k
            v.append((x, y + depth * math.sin(u * folds * 2 * math.pi) + 0.35 * depth * math.sin(u * folds * 5.1 + 1), z))
    w = nx + 1
    return mesh(name, v, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nz) for i in range(nx)], mat, angle=180)


def checker(name, a, b, scale, turn=0.0, rough=0.9):
    m = material(name, a, 0, rough)
    t = m.node_tree
    c, mp, co = (t.nodes.new(k) for k in ("ShaderNodeTexChecker", "ShaderNodeMapping", "ShaderNodeTexCoord"))
    c.inputs["Color1"].default_value, c.inputs["Color2"].default_value = (*a, 1), (*b, 1)
    c.inputs["Scale"].default_value = scale
    mp.inputs["Rotation"].default_value = (0, 0, turn)
    mp.inputs["Location"].default_value = (0.013, 0.017, 0.31)
    t.links.new(co.outputs["Object"], mp.inputs["Vector"])
    t.links.new(mp.outputs[0], c.inputs["Vector"])
    t.links.new(c.outputs[0], t.nodes["Principled BSDF"].inputs["Base Color"])
    return m


FILMS = (("long-way-down", "THE LONG WAY DOWN"), ("salt", "SALT"), ("night-ferry", "NIGHT FERRY"), ("orchard", "THE ORCHARD"))


def poster(kind, w, h, matrix, lit):
    """A printed sheet: the film's still over a title. Local XZ plane, facing -Y. Needs films.py to have run."""
    file, title = FILMS[kind]
    name = f"Film {file} {lit}"
    m = bpy.data.materials.get(name)
    if not m:
        m = glow(name, (1, 1, 1), lit) if lit else material(name, (1, 1, 1), 0, 0.5)
        tex = m.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(os.path.join(IMAGES, "films", file + ".webp"))
        b = m.node_tree.nodes["Principled BSDF"]
        for socket in ("Base Color", "Emission Color") if lit else ("Base Color",):
            m.node_tree.links.new(tex.outputs[0], b.inputs[socket])
    paper = glow("Paper lit", (0.9, 0.83, 0.68), lit * 0.8) if lit else material("Paper", (0.8, 0.74, 0.6), 0, 0.6)
    sheet = quad("sheet", (-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2), paper)
    a, b = h / 2 - 0.07 * w, -h / 2 + 0.24 * h
    x = w / 2 - 0.07 * w
    still = quad("still", (-x, -0.004, b), (x, -0.004, b), (x, -0.004, a), (-x, -0.004, a), m)
    half = (2 * x) / (a - b) / 1.5 / 2  # crop a 3:2 still to the poster's shape
    mid = (0.5, 0.6, 0.47, 0.4)[kind]
    for loop, uv in zip(still.data.uv_layers.new().data, ((mid - half, 0), (mid + half, 0), (mid + half, 1), (mid - half, 1))):
        loop.uv = uv
    words = title.split()
    lines = [title] if len(title) < 6 else [" ".join(words[:-1]), words[-1]] if len(words) > 2 else words
    size = 0.1 * h if len(lines) == 1 else 0.066 * h
    out = [sheet, still]
    for i, line in enumerate(lines):
        t = text(line, size, material("Ink", (0.03, 0.02, 0.02), 0, 0.6), depth=0.001, spacing=1.02)
        t.matrix_world = Matrix.Translation((0, -0.006, b - 0.11 * h - (i - (len(lines) - 1) / 2) * size * 1.05)) @ UP
        out.append(t)
    for o in out:
        o.matrix_world = matrix @ o.matrix_world


def build():
    faience = bump(material("Faience", (0.5, 0.6, 0.5), 0, 0.28), "ShaderNodeTexNoise", 3, 0.08, 0.03)
    cream = material("Cream", (0.75, 0.66, 0.48), 0, 0.5)
    green = material("Green", (0.018, 0.085, 0.065), 0, 0.35)
    brass = material("Brass", (0.8, 0.5, 0.2), 1, 0.24)
    wood = bump(material("Wood", (0.12, 0.045, 0.02), 0, 0.3), "ShaderNodeTexNoise", 3, 0.2, 0.02, (1, 1, 12))
    black = material("Black", (0.012, 0.012, 0.014), 0, 0.4)
    velvet = material("Velvet", (0.42, 0.018, 0.02), 0, 0.85, Sheen_Weight=0.8, Sheen_Roughness=0.4)
    wall = material("Wall", (0.17, 0.02, 0.022), 0, 0.8)
    road = bump(material("Road", (0.018, 0.02, 0.024), 0, 0.16), "ShaderNodeTexNoise", 5, 0.35, 0.03, Detail=8)
    paving = bump(material("Paving", (0.07, 0.072, 0.075), 0, 0.22), "ShaderNodeTexNoise", 3, 0.25, 0.02, Detail=8)
    carpet = checker("Carpet", (0.3, 0.02, 0.022), (0.045, 0.012, 0.016), 2.3, math.pi / 4)
    aisle = checker("Aisle", (0.26, 0.02, 0.02), (0.05, 0.012, 0.014), 2.3, math.pi / 4)
    neon = glow("Neon", (1, 0.1, 0.02), 3.2)
    bulb = glow("Bulb", (1, 0.58, 0.23), 16)
    panel = glow("Panel", (1, 0.82, 0.56), 1.5)
    globe = glow("Globe", (1, 0.63, 0.3), 5)
    screen = glow("Screen", (1, 0.9, 0.73), 2.3)
    pane = material("Glass", (0.9, 1, 0.97), 0, 0.02, Transmission_Weight=1.0)

    # street
    quad("road", (-40, -40, -0.14), (40, -40, -0.14), (40, -4.6, -0.14), (-40, -4.6, -0.14), road)
    for i in range(-14, 14):
        for j in range(4):
            box("flag", (1.18, 1.13, 0.2), (i * 1.2 + 0.6 * (j % 2), -0.62 - j * 1.15, -0.1), paving, radius=0.012)
    box("kerb", (40, 0.24, 0.24), (0, -4.72, -0.1), paving, radius=0.03)

    # front: two wings, a stepped centre and a fin carrying the name
    for s in (-1, 1):
        box("wing", (6.6, 0.6, 8.2), (s * 5.7, 0.45, 4.1), faience, radius=0.03)
        for k in range(9):
            box("rib", (0.16, 0.18, 4.2), (s * (2.9 + k * 0.68), 0.12, 6.1), faience, radius=0.05)
        box("cornice", (6.9, 0.9, 0.3), (s * 5.7, 0.4, 8.3), cream, radius=0.05)
        box("shop", (6.6, 0.7, 0.55), (s * 5.7, 0.4, 0.27), black, radius=0.02)
        # film posters in lit cases either side of the doors
        for n, x in enumerate((3.35, 5.0, 6.65)):
            box("case", (1.3, 0.16, 1.9), (s * x, 0.1, 1.72), brass, radius=0.03)
            poster((n + (s > 0) * 2) % 4, 1.1, 1.7, Matrix.Translation((s * x, 0.012, 1.72)), 0.8)
    box("lintel", (4.9, 0.6, 5.6), (0, 0.45, 5.9), faience, radius=0.03)
    for k, (w, h) in enumerate(((3.6, 9.6), (2.5, 10.3))):
        box("step", (w, 0.7 + 0.35 * k, h - 4.4), (0, 0.2 - 0.12 * k, (h + 4.4) / 2), cream if k else faience, radius=0.04)
    box("fin", (1.15, 1.5, 6.2), (0, -0.75, 7.9), green, radius=0.05)
    for i, letter in enumerate("MERIDIAN"):
        text(letter, 0.82, neon, depth=0.03, matrix=Matrix.Translation((0, -1.56, 10.55 - i * 0.7)) @ UP)
    tip = lathe("b", [(0.0001, -0.055), (0.04, -0.04), (0.055, 0), (0.04, 0.04), (0.0001, 0.055)], bulb, segments=12, closed=False)
    copies(tip, [(s * 0.5, -1.52, 4.95 + i * 0.21) for s in (-1, 1) for i in range(29)] + [(-0.5 + i * 0.2, -1.52, 11.0 - 0.06) for i in range(6)])

    # canopy, its letter board and its bulbs
    box("canopy", (8.6, 2.7, 1.25), (0, -1.05, 3.95), green, radius=0.05)
    box("board", (8.2, 0.05, 0.98), (0, -2.42, 3.95), panel, radius=0)
    for z in (3.36, 4.54):
        box("trim", (8.7, 0.1, 0.07), (0, -2.44, z), brass, radius=0.02)
    for body, z in (("TONIGHT AT 8.15", 4.2), ("THE LONG WAY DOWN", 3.75)):
        text(body, 0.4, black, depth=0.01, matrix=Matrix.Translation((0, -2.47, z)) @ UP, spacing=1.08)
    copies(tip, [(-4.05 + i * 0.3, -2.3 + j * 0.42, 3.3) for i in range(28) for j in range(6)])
    area("canopy light", (0, -1.1, 3.2), (0, -1.1, 0), 7, 210, (1, 0.62, 0.3), 2)
    # doors, folded back
    for s in (-1, 1):
        box("jamb", (0.16, 0.7, 3.1), (s * 2.4, 0.45, 1.55), brass, radius=0.03)
        for k in (0, 1):
            m = Matrix.Translation((s * (2.3 - 0.12 * k), 0.75 + 0.02 * k, 0)) @ Matrix.Rotation(s * math.radians(84 - 9 * k) + (math.pi if s > 0 else 0), 4, "Z")
            for size, at in (((0.09, 0.05, 2.75), (0.05, 0, 1.4)), ((0.09, 0.05, 2.75), (1.0, 0, 1.4)), ((1.0, 0.05, 0.1), (0.52, 0, 0.1)), ((1.0, 0.05, 0.1), (0.52, 0, 2.75)), ((0.9, 0.09, 0.05), (0.52, 0, 1.1))):
                o = box("door", size, at, brass, radius=0.01)
                o.matrix_world = m @ Matrix.Translation(at)
            o = box("door glass", (0.9, 0.012, 2.6), (0, 0, 0), pane, radius=0)
            o.matrix_world = m @ Matrix.Translation((0.52, 0, 1.42))

    # foyer
    H, W = 3.5, 4.6
    quad("carpet", (-W, 0.1, 0.004), (W, 0.1, 0.004), (W, 9.45, 0.004), (-W, 9.45, 0.004), carpet)
    quad("ceiling", (-W, 0.7, H), (-W, 9.2, H), (W, 9.2, H), (W, 0.7, H), cream)
    for i in range(4):
        box("beam", (2 * W, 0.24, 0.2), (0, 1.8 + i * 2.1, H - 0.08), cream, radius=0.04)
    for s in (-1, 1):
        quad("side", (s * W, 0.7, 0), (s * W, 9.2, 0), (s * W, 9.2, H), (s * W, 0.7, H), cream)
        box("return", (2.3, 0.1, H), (s * (W - 1.1), 0.8, H / 2), cream, radius=0)
        box("dado", (0.1, 8.4, 1.15), (s * (W - 0.04), 5, 0.58), green, radius=0.02)
        box("rail", (0.16, 8.4, 0.06), (s * (W - 0.06), 5, 1.17), brass, radius=0.02)
        box("skirting", (0.14, 8.4, 0.16), (s * (W - 0.06), 5, 0.08), wood, radius=0.02)
        for i in range(4):
            y = 2.2 + i * 1.85
            box("picture", (0.06, 1.05, 1.45), (s * (W - 0.04), y, 2.15), brass, radius=0.02)
            poster((i + (s > 0) * 2 + 1) % 4, 0.92, 1.32, Matrix.Translation((s * (W - 0.075), y, 2.15)) @ Matrix.Rotation(-s * math.pi / 2, 4, "Z"), 0)
    ball = lathe("globe", [(0.0001, -0.24)] + [(0.24 * math.cos(math.radians(a)), 0.24 * math.sin(math.radians(a))) for a in range(-80, 81, 10)] + [(0.0001, 0.24)], globe, segments=40, closed=False)
    for x, y in [(s * 1.75, 2.85 + i * 2.1) for s in (-1, 1) for i in range(3)]:
        copies(ball, [(x, y, 2.75)])
        box("stem", (0.025, 0.025, 0.5), (x, y, 3.2), brass, radius=0)
        disc("rose", 0.12, 2.96, 3.02, brass).location = (x, y, 0)
        data = bpy.data.lights.new("bulb", "POINT")
        data.energy, data.color, data.shadow_soft_size = 44, (1, 0.7, 0.42), 0.24
        o = bpy.data.objects.new("bulb", data)
        bpy.context.collection.objects.link(o)
        o.location = (x, y, 2.4)
    ball.location.z = -30
    # ticket desk on the left
    box("desk", (1.3, 2.4, 1.1), (-3.6, 4.4, 0.55), wood, radius=0.06)
    box("desk top", (1.45, 2.55, 0.07), (-3.6, 4.4, 1.13), brass, radius=0.03)
    for i in range(9):
        box("flute", (0.05, 0.1, 0.92), (-2.93, 3.36 + i * 0.26, 0.54), brass, radius=0.02)
    box("till", (0.35, 0.42, 0.3), (-3.6, 4.0, 1.32), black, radius=0.05)
    box("sign", (0.06, 1.5, 0.34), (-3.0, 4.4, 2.75), panel, radius=0.02)
    text("TICKETS", 0.25, black, matrix=Matrix.Translation((-2.965, 4.4, 2.75)) @ Matrix.Rotation(math.pi / 2, 4, "Z") @ UP, spacing=1.1)
    for y in (3.85, 4.95):
        box("rod", (0.02, 0.02, 0.6), (-3.0, y, 3.2), brass, radius=0)
    # popcorn on the right
    box("bar", (1.2, 3.0, 1.1), (3.65, 4.9, 0.55), wood, radius=0.06)
    box("bar top", (1.35, 3.15, 0.07), (3.65, 4.9, 1.13), cream, radius=0.03)
    box("case lit", (0.62, 0.95, 0.85), (3.6, 4.2, 1.6), pane, radius=0.01)
    for z in (1.19, 2.06):
        box("case end", (0.72, 1.05, 0.12), (3.6, 4.2, z), velvet, radius=0.03)
    corn = material("Corn", (0.95, 0.72, 0.3), 0, 0.7)
    kernel = mesh("k", [(0.03, 0, 0), (-0.03, 0, 0), (0, 0.03, 0), (0, -0.03, 0), (0, 0, 0.03), (0, 0, -0.03)], [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)], corn, angle=180)
    copies(kernel, [(3.6 + random.uniform(-0.27, 0.27), 4.2 + random.uniform(-0.43, 0.43), 1.27 + random.random() ** 1.6 * 0.42) for _ in range(900)])
    area("case light", (3.6, 4.2, 1.98), (3.6, 4.2, 1.2), 0.5, 14, (1, 0.72, 0.4))
    cup = lathe("cup", [(0.0001, 0), (0.05, 0), (0.075, 0.2), (0.068, 0.2), (0.045, 0.02), (0.0001, 0.02)], velvet, segments=24, closed=False)
    copies(cup, [(3.35 + 0.18 * (i % 3), 5.2 + 0.19 * (i // 3), 1.17) for i in range(12)])
    for o in (cup, kernel, tip):
        o.location.z = -30
    # rope and posts leading in
    post = lathe("post", [(0.0001, 0), (0.17, 0), (0.17, 0.03), (0.03, 0.06), (0.025, 0.9), (0.06, 0.95), (0.05, 1.02), (0.0001, 1.04)], brass, segments=32, closed=False)
    copies(post, [(s * 1.35, y, 0) for s in (-1, 1) for y in (6.0, 7.5)])
    post.location.z = -30
    for s in (-1, 1):
        c = bpy.data.curves.new("rope", "CURVE")
        c.dimensions, c.bevel_depth = "3D", 0.026
        sp = c.splines.new("BEZIER")
        sp.bezier_points.add(2)
        for p, co in zip(sp.bezier_points, ((s * 1.35, 6.0, 0.9), (s * 1.35, 6.75, 0.62), (s * 1.35, 7.5, 0.9))):
            p.co, p.handle_left_type, p.handle_right_type = co, "AUTO", "AUTO"
        o = bpy.data.objects.new("rope", c)
        bpy.context.collection.objects.link(o)
        c.materials.append(velvet)

    # the way through: a wall with a tied-back curtain
    for s in (-1, 1):
        box("end", (3.2, 0.3, H), (s * (1.45 + 1.6), 9.25, H / 2), green, radius=0.02)
        box("architrave", (0.14, 0.42, 2.85), (s * 1.45, 9.2, 1.42), brass, radius=0.03)
        drape("portiere", s * 0.12, s * 1.5, 9.42, 0.02, 2.8, velvet, 7, 0.07, (1.15, s * 1.42))
    box("over", (3.0, 0.3, H - 2.8), (0, 9.25, (H + 2.8) / 2), green, radius=0.02)
    box("head", (3.05, 0.42, 0.14), (0, 9.2, 2.84), brass, radius=0.03)
    box("one", (1.5, 0.08, 0.36), (0, 9.02, 3.16), panel, radius=0.02)
    text("SCREEN ONE", 0.19, black, matrix=Matrix.Translation((0, 8.975, 3.16)) @ UP, spacing=1.08)

    # auditorium: the floor falls 1.6 m to the screen
    A, y0, y1, top = 6.8, 9.4, 27.0, 6.4

    def floor(y):
        return -1.6 * max(0, min(1, (y - 10) / 12))
    ys = [y0, 10, 22, y1]
    for i in range(3):
        a, b = ys[i], ys[i + 1]
        quad("rake", (-A, a, floor(a) - 0.002), (A, a, floor(a) - 0.002), (A, b, floor(b) - 0.002), (-A, b, floor(b) - 0.002), black)
        quad("aisle", (-0.85, a, floor(a) + 0.004), (0.85, a, floor(a) + 0.004), (0.85, b, floor(b) + 0.004), (-0.85, b, floor(b) + 0.004), aisle)
    quad("lid", (-A, y0, top), (-A, y1, top), (A, y1, top), (A, y0, top), wall)
    quad("back wall", (-A, y0 + 0.02, H), (A, y0 + 0.02, H), (A, y0 + 0.02, top), (-A, y0 + 0.02, top), wall)
    for s in (-1, 1):
        quad("wall", (s * A, y0, -2), (s * A, y1, -2), (s * A, y1, top), (s * A, y0, top), wall)
        quad("back side", (s * 1.6, y0 + 0.02, 0), (s * A, y0 + 0.02, 0), (s * A, y0 + 0.02, H), (s * 1.6, y0 + 0.02, H), wall)
        for i in range(5):
            y = 11.2 + i * 2.9
            for k in range(5):
                box("pilaster", (0.16, 0.1, 6.6), (s * (A - 0.06), y - 0.3 + k * 0.15, 3.0), brass if k in (0, 4) else wood, radius=0.03)
            for k in range(3):
                box("sconce", (0.12, 0.5 - 0.12 * k, 0.05), (s * (A - 0.24 + 0.03 * k), y, 2.5 + 0.13 * k), globe, radius=0.02)
            area("wash", (s * (A - 0.35), y, 2.7), (s * (A - 0.05), y, 5), 0.3, 13, (1, 0.5, 0.2), 0.5)
        for i in range(12):
            y = 11 + i * 1.02
            box("aisle lamp", (0.03, 0.12, 0.04), (s * 0.88, y, floor(y) + 0.14), bulb, radius=0)
    for i in range(6):
        box("rib", (2 * A, 0.3, 0.24), (0, 11 + i * 2.7, top - 0.1), wood, radius=0.05)

    # one seat, copied
    prof = [(-0.27, -0.03), (0.27, -0.03), (0.27, 0.46), (0.2, 0.56), (0.0, 0.6), (-0.2, 0.56), (-0.27, 0.46)]
    back = slab("back", prof, -0.06, 0.06, velvet, bevel=0.045)
    back.matrix_world = Matrix.Translation((0, -40, 0.42)) @ Matrix.Rotation(math.radians(78), 4, "X")
    cushion = box("cushion", (0.5, 0.17, 0.46), (0, 0, 0), velvet, radius=0.05)
    cushion.matrix_world = Matrix.Translation((0, -39.8, 0.56)) @ Matrix.Rotation(math.radians(8), 4, "X")
    arm = box("arm", (0.06, 0.42, 0.05), (0, 0, 0), wood, radius=0.02)
    arm.matrix_world = Matrix.Translation((0.3, -39.8, 0.66))
    leg = box("leg", (0.045, 0.3, 0.64), (0, 0, 0), black, radius=0.01)
    leg.matrix_world = Matrix.Translation((0.3, -39.8, 0.32))
    places = [(s * (1.25 + c * 0.6), y + 40, floor(y)) for r in range(11) for y in [11.1 + r * 1.02] for s in (-1, 1) for c in range(9)]
    for o in (back, cushion, arm, leg):
        copies(o, places)
    copies(arm, [(s * 0.95 - 0.3, 11.1 + r * 1.02 + 40, floor(11.1 + r * 1.02)) for r in range(11) for s in (-1, 1)])
    copies(leg, [(s * 0.95 - 0.3, 11.1 + r * 1.02 + 40, floor(11.1 + r * 1.02)) for r in range(11) for s in (-1, 1)])

    quad("behind", (-A, 26.9, -3), (A, 26.9, -3), (A, 26.9, top), (-A, 26.9, top), black)
    box("masking", (9.6, 0.1, 1.2), (0, 26.5, -1.2), black, radius=0)

    # neighbours, so the front does not stand alone against the sky
    dim, brick = glow("Dim", (0.8, 0.34, 0.11), 0.22), bump(material("Brick", (0.055, 0.04, 0.045), 0, 0.85), "ShaderNodeTexNoise", 6, 0.3, 0.03)
    for x, w, h in ((-14.4, 10.2, 10.6), (14.2, 9.8, 9.3), (-25, 10.8, 8.6), (24.5, 10.6, 11.4)):
        box("terrace", (w, 6, h), (x, 3.5, h / 2), brick, radius=0.03)
        box("parapet", (w + 0.2, 6.2, 0.25), (x, 3.5, h), brick, radius=0.04)
        for i in range(4):
            for j in range(3):
                at = (x + (i - 1.5) * w / 4.4, 0.46, 1.9 + j * (h - 2.6) / 2.7)
                box("pane", (1.0, 0.1, 1.6), at, dim if random.random() < 0.35 else black, radius=0)
                box("sill", (1.3, 0.3, 0.1), (at[0], 0.4, at[2] - 0.87), paving, radius=0.02)

    # screen in its frame of curtains
    quad("screen", (-4.6, 26.4, -0.75), (4.6, 26.4, -0.75), (4.6, 26.4, 4.45), (-4.6, 26.4, 4.45), screen)
    for s in (-1, 1):
        drape("tabs", s * 4.5, s * 6.8, 26.1, -1.6, 5.2, velvet, 9, 0.12)
    drape("pelmet", -6.8, 6.8, 25.8, 4.3, 6.4, velvet, 44, 0.09)
    box("fringe", (13.6, 0.12, 0.1), (0, 25.74, 4.28), brass, radius=0.03)
    box("stage", (13.6, 2.0, 0.55), (0, 26.0, -1.35), wood, radius=0.05)
    area("screen light", (0, 26.0, 1.85), (0, 10, 0), 8.6, 420, (1, 0.88, 0.7), 4.6)
    area("street lamp", (-9, -13, 9), (0, 0, 3), 1.2, 420, (0.45, 0.65, 1))


# t, camera y, camera z, point looked at (y, z)
PATH = [(0.0, -18.0, 1.45, -1, 5.15), (0.2, -9.0, 1.55, 1, 3.3), (0.36, -1.6, 1.6, 8, 1.75), (0.6, 7.4, 1.6, 20, 1.35),
        (0.74, 11.4, 1.6, 26, 1.7), (1.0, 21.9, 1.85, 27, 1.85)]


def at(t):
    """Smooth path through the points above (Catmull-Rom on uneven steps)."""
    i = max(k for k in range(len(PATH) - 1) if PATH[k][0] <= t)
    p, q = PATH[i], PATH[i + 1]
    span = q[0] - p[0]
    u = (t - p[0]) / span

    def slope(k, c):
        a, b = PATH[max(k - 1, 0)], PATH[min(k + 1, len(PATH) - 1)]
        return 0 if k in (0, len(PATH) - 1) and c != 1 else (b[c] - a[c]) / (b[0] - a[0])
    return [(2 * u ** 3 - 3 * u * u + 1) * p[c] + (u ** 3 - 2 * u * u + u) * span * slope(i, c)
            + (3 * u * u - 2 * u ** 3) * q[c] + (u ** 3 - u * u) * span * slope(i + 1, c) for c in range(1, 5)]


scene = reset()
test = "test" in args
cycles(scene, 960 if test else 1600, 540 if test else 900, 64 if test else 128)
scene.cycles.sample_clamp_indirect = 6
world(scene, (0.02, 0.045, 0.11), 0.9)
# darker overhead, a little glow left over the roofs
t = scene.world.node_tree
sky, ramp, split = (t.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeValToRGB", "ShaderNodeSeparateXYZ"))
ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (0.075, 0.1, 0.15, 1), (0.006, 0.016, 0.045, 1)
ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.25, 0.72
t.links.new(sky.outputs["Generated"], split.inputs[0])
t.links.new(split.outputs[2], ramp.inputs[0])
t.links.new(ramp.outputs[0], t.nodes["Background"].inputs[0])
build()
cam = camera(scene, (0, -18, 1.5), (0, 0, 4), 27)
cam.data.clip_start = 0.02
out = args[args.index("test") + 1] if test else os.path.join(IMAGES, "cinema")
# "all", or a stretch such as "0-40"
stretch = range(COUNT) if test or "-" not in args[0] else range(int(args[0].split("-")[0]), int(args[0].split("-")[1]) + 1)
for i in (0, 24, 40, 58, 80, 109) if test else stretch:
    y, z, ty, tz = at(i / (COUNT - 1))
    cam.location = (0, y, z)
    cam.rotation_euler = (Vector((0, ty, tz)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    render(scene, os.path.join(out, f"{i:03d}.webp"), 72)
