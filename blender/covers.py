"""Twelve album covers for the music library template. One idea and one strong colour each. Centimetres."""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector, noise

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, box, bump, camera, cycles, disc, empty, lathe, material, mesh, render, reset, ring, slab, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
test = args[0] == "test"
OUT = args[1] if test else os.path.join(IMAGES, "covers")
ONLY = args[2:] if test else args[1:]


def start(backdrop, sky=0.45, wall=True, tint=(0.85, 0.9, 1.0)):
    scene = reset()
    size = 420 if test else 1000
    cycles(scene, size, size, 48 if test else 220)
    scene.view_settings.look = "None"
    scene.view_settings.view_transform = "Standard"
    world(scene, tint, sky)
    pts = [(-400, 0), (60, 0)]
    if wall:
        pts += [(60 + 60 * math.sin(math.radians(k * 9)), 60 - 60 * math.cos(math.radians(k * 9))) for k in range(1, 11)] + [(120, 500)]
    else:
        pts += [(900, 0)]
    n = len(pts)
    mesh("sweep", [(x, y, z) for x in (-700, 700) for y, z in pts], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], material("Backdrop", backdrop, 0, 0.8), angle=180)
    return scene


def sun(direction, power=2.9, color=(1, 0.94, 0.84), soft=0.012):
    d = bpy.data.lights.new("sun", "SUN")
    d.energy, d.color, d.angle = power, color, soft
    o = bpy.data.objects.new("sun", d)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat("Z", "Y").to_euler()


def tube(name, points, radius, mat, cyclic=False):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", radius, 8, True
    s = c.splines.new("POLY")
    s.points.add(len(points) - 1)
    for p, co in zip(s.points, points):
        p.co = (*co, 1)
    s.use_cyclic_u, s.use_smooth = cyclic, True
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    c.materials.append(mat)
    return o


def ball(name, r, at, mat, parent=None, segments=96):
    n = 48
    o = lathe(name, [(max(0.0001, r * math.sin(math.pi * i / n)), -r * math.cos(math.pi * i / n)) for i in range(n + 1)], mat, parent, segments=segments, closed=False)
    o.location = at
    return o


def clementine():
    """A crate-tight grid of oranges, and one that is not."""
    scene = start((0.03, 0.10, 0.45), wall=False)
    peel = bump(material("Peel", (0.95, 0.25, 0.01), 0, 0.42, Coat_Weight=0.2), "ShaderNodeTexNoise", 9, 0.35, 0.05)
    odd = bump(material("Odd", (0.08, 0.30, 0.95), 0, 0.42, Coat_Weight=0.2), "ShaderNodeTexNoise", 9, 0.35, 0.05)
    navel = material("Navel", (0.10, 0.17, 0.03), 0, 0.8)
    random.seed(4)
    for i in range(-3, 4):
        for j in range(-3, 4):
            m = odd if (i, j) == (1, 0) else peel
            o = ball("orange", 4, (i * 8.02, j * 8.02, 3.8), m)
            o.scale.z = 0.94
            o.rotation_euler = (random.uniform(-0.35, 0.35), random.uniform(-0.35, 0.35), 0)
            s = disc("navel", 0.42, 3.98, 4.12, navel, o, 0.05, 6)
            s.rotation_euler.z = random.uniform(0, 3)
    sun((-0.55, 0.35, 0.7))
    camera(scene, (0, 0, 120), (0, 0.001, 0), 105)
    scene.camera.rotation_euler = (0, 0, 0)
    return scene


def staircase():
    """Pink stairs that go nowhere, hard sun."""
    scene = start((0.92, 0.30, 0.36), 0.35)
    m = material("Stair", (0.95, 0.38, 0.42), 0, 0.8)
    dark = material("Door", (0.05, 0.13, 0.42), 0, 0.7)
    for i in range(9):
        box("step", (16, 5 * (9 - i), 4), (-10, -5 * (9 - i) / 2 + 30, 2 + i * 4), m, radius=0.08)
    for i in range(6):
        box("up", (5 * (6 - i), 14, 4), (6 + 5 * i / 2 + 9, 22, 2 + i * 4), m, radius=0.08)
    box("wall", (70, 6, 70), (0, 34, 35), m, radius=0.1)
    slab("door", [(-3.6, 0), (3.6, 0), (3.6, 9)] + [(3.6 * math.cos(math.radians(a)), 9 + 3.6 * math.sin(math.radians(a))) for a in range(0, 181, 12)], 0, 0.2, dark).matrix_world = Matrix.Translation((-10, 30.9, 36)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    sun((-0.72, -0.42, 0.62), 3.2)
    camera(scene, (34, -92, 62), (0, 16, 20), 62)
    return scene


def balloon():
    """One red balloon held between two slabs of concrete."""
    scene = start((0.62, 0.68, 0.70), 0.5)
    concrete = bump(material("Concrete", (0.42, 0.44, 0.44), 0, 0.9), "ShaderNodeTexNoise", 1.4, 0.35, 0.1, Detail=10)
    red = material("Red", (0.86, 0.012, 0.018), 0, 0.18, Coat_Weight=0.6)
    box("low", (46, 30, 13), (0, 0, 6.5), concrete, radius=0.25)
    box("high", (46, 30, 13), (0, 0, 39.5), concrete, radius=0.25)
    prof = []
    for i in range(61):
        t = -1 + 2 * i / 60
        prof.append((max(0.0001, 14.5 * (1 - abs(t) ** 3.4) ** 0.5), 23 + 10.02 * t))
    o = lathe("balloon", prof, red, closed=False, segments=160)
    o.rotation_euler.x = 0
    k = lathe("knot", [(0.0001, 0), (0.7, 0.2), (0.45, 0.9), (1.2, 2.0), (0.9, 2.2), (0.0001, 1.5)], red, closed=False, segments=32)
    k.matrix_world = Matrix.Translation((7.5, -12.0, 23)) @ Matrix.Rotation(math.radians(76), 4, "X") @ Matrix.Rotation(math.radians(20), 4, "Y")
    sun((-0.55, -0.62, 0.6), 2.9)
    camera(scene, (16, -120, 34), (0, 0, 23), 82)
    return scene


def dominoes():
    """The moment in the middle of a long run."""
    scene = start((0.03, 0.33, 0.17), wall=False)
    ivory, black = material("Ivory", (0.93, 0.9, 0.82), 0, 0.28), material("Pip", (0.02, 0.02, 0.02), 0, 0.4)
    n = 46
    for i in range(n):
        a = i / (n - 1) * math.pi * 2.6 + 0.4
        r = 7 + i * 0.52
        x, y = r * math.cos(a), r * math.sin(a)
        fall = max(0.0, min(1.0, (22 - i) / 5)) * 66
        t = empty("t", None, (x, y, 0))
        t.rotation_euler.z = a
        h = empty("h", t, (0, -0.45, 0))
        h.rotation_euler.x = math.radians(fall)
        o = box("domino", (4.4, 0.9, 8.6), (0, 0.45, 4.3), ivory, h, radius=0.14)
        box("bar", (3.4, 0.05, 0.14), (0, 0.92, 4.3), black, h, radius=0)
        for k, z in ((i % 3 + 1, 6.4), ((i * 2) % 3 + 1, 2.2)):
            for px, pz in {1: ((0, 0),), 2: ((-1, 0.9), (1, -0.9)), 3: ((-1.1, 1), (0, 0), (1.1, -1))}[k]:
                for face in (0.9, 0.0):
                    d = disc("pip", 0.42, 0, 0.03, black, h, 0.01, 24)
                    d.matrix_local = Matrix.Translation((px, face + (0.015 if face else -0.015), z + pz)) @ Matrix.Rotation(-math.pi / 2 if face else math.pi / 2, 4, "X")
    sun((-0.6, -0.25, 0.7), 2.9)
    camera(scene, (0, -62, 74), (0, -1, 2), 50)
    return scene


def cord():
    """A telephone cord, uncoiled and looped over itself."""
    scene = start((0.93, 0.42, 0.62), wall=False)
    m = material("Cord", (0.98, 0.72, 0.02), 0, 0.3, Coat_Weight=0.4)
    path = [Vector((math.sin(t * 2 + 0.6) * 15, math.sin(t * 3) * 14, 3.2 + 2.6 * math.cos(t * 5))) for t in (i / 2400 * math.pi * 2 for i in range(2401))]
    pts, turn = [], 0
    for i in range(2400):
        d = (path[i + 1] - path[i])
        f = d.normalized()
        side = f.cross(Vector((0, 0, 1))).normalized()
        up = side.cross(f)
        turn += d.length / 1.45 * math.pi * 2
        steps = 3
        for k in range(steps):
            p = path[i].lerp(path[i + 1], k / steps)
            a = turn + d.length / 1.45 * math.pi * 2 * k / steps
            pts.append(p + side * math.cos(a) * 1.5 + up * math.sin(a) * 1.5)
    tube("cord", pts, 0.46, m, True)
    sun((-0.5, 0.45, 0.65), 2.9)
    camera(scene, (0, -16, 92), (0, 0, 2), 82)
    return scene


def marbles():
    """Glass marbles in low light, each with its own twist."""
    scene = start((0.03, 0.022, 0.05), 0.12, False)
    g = material("Glass", (0.97, 1, 0.99), 0, 0.0, Transmission_Weight=1, IOR=1.45)
    colours = [(0.95, 0.10, 0.03), (0.02, 0.30, 0.95), (0.98, 0.62, 0.02), (0.03, 0.62, 0.30), (0.9, 0.12, 0.5)]
    random.seed(11)
    spots = [(0, 0, 9), (15, 7, 6.2), (-14.5, 6.5, 6.6), (11.5, -10, 5.2), (-10, -10.5, 5.6), (2, 17, 6), (22, -5, 3.8), (-22.5, -6, 4), (2, -16, 3.4), (-6, 23, 4.6), (18, 20, 4.8), (-21, 19, 4.4)]
    for i, (x, y, r) in enumerate(spots):
        ball("marble", r, (x, y, r), g)
        rot = Matrix.Rotation(random.uniform(0, 3), 3, "Y") @ Matrix.Rotation(random.uniform(0, 3), 3, "X")
        m = material(f"Vane {i % 5}", colours[i % 5], 0, 0.4)
        for arm in range(3):
            v, f = [], []
            for k in range(41):
                t = -1 + 2 * k / 40
                w = r * 0.66 * math.sqrt(max(0, 1 - t * t))
                a = arm * math.pi * 2 / 3 + t * 2.4
                for q in (0.04, 1):
                    v.append(rot @ Vector((math.cos(a) * w * q, math.sin(a) * w * q, t * r * 0.8)) + Vector((x, y, r)))
                if k:
                    f.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
            mesh("vane", v, f, m, angle=180).modifiers.new("s", "SOLIDIFY").thickness = r * 0.05
    sun((-0.75, 0.55, 0.42), 5.5, (1, 0.86, 0.68), 0.02)
    camera(scene, (0, -52, 66), (0, 1, 3), 62)
    return scene


def matches():
    """A row of matches with the flame part-way along."""
    scene = start((0.02, 0.30, 0.42))
    wood, black = material("Wood", (0.86, 0.62, 0.34), 0, 0.7), material("Burnt", (0.015, 0.013, 0.012), 0, 0.9)
    head = material("Head", (0.85, 0.05, 0.03), 0, 0.6)
    fire = material("Fire", (1, 0.45, 0.05), 0, 0.5)
    b = fire.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (1, 0.36, 0.03, 1), 5
    random.seed(3)
    for i in range(13):
        x = (i - 6) * 3.1
        burnt = max(0, min(1, (6 - i) / 5 + 0.12)) if i < 7 else 0
        top = 24
        if burnt < 1:
            box("stick", (0.9, 0.9, top * (1 - burnt)), (x, 0, top * (1 - burnt) / 2), wood, radius=0.05)
        if burnt:
            z0 = top * (1 - burnt)
            pts = [(x + math.sin(k / 9 * 1.6) * burnt * 1.8 * (1 if i % 2 else -1) * (k / 9), 0, z0 + (top - z0) * k / 9 * (1 - 0.1 * burnt)) for k in range(10)]
            tube("char", pts, 0.42, black)
            ball("ash", 0.75, pts[-1], black, segments=24)
        else:
            h = ball("head", 0.95, (x, 0, top + 0.5), head, segments=40)
            h.scale.z = 1.45
        if i == 6 or i == 5:
            s = 1.0 if i == 6 else 0.62
            f = lathe("flame", [(0.0001, -1.2), (1.1, -0.5), (1.55, 0.9), (1.2, 2.9), (0.55, 5.0), (0.0001, 7.2)], fire, closed=False, segments=48)
            f.location, f.scale = (x, 0, top - (0 if i == 6 else 3)), (s, s, s)
            f.modifiers.new("sub", "SUBSURF").render_levels = 2
    sun((-0.55, -0.6, 0.62), 2.4)
    camera(scene, (0, -125, 20), (0, 0, 17), 96)
    return scene


def pool():
    """The corner of a tiled pool with nobody in it."""
    scene = start((0.94, 0.78, 0.62), 0.5, False)
    tile = material("Tile", (0.30, 0.78, 0.86), 0, 0.3)
    nt = tile.node_tree
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset, brick.inputs["Scale"].default_value = 0, 0.28
    brick.inputs["Color1"].default_value = brick.inputs["Color2"].default_value = (0.22, 0.72, 0.84, 1)
    brick.inputs["Mortar"].default_value = (0.92, 0.97, 0.98, 1)
    brick.inputs["Mortar Size"].default_value, brick.inputs["Brick Width"].default_value, brick.inputs["Row Height"].default_value = 0.03, 1, 1
    co = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(co.outputs["Object"], brick.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
    bpy.data.objects["sweep"].location.z = -40
    deck = material("Deck", (0.96, 0.80, 0.66), 0, 0.85)
    box("deck", (120, 60, 30), (0, 52, -15), deck, radius=0.6)
    box("deck", (60, 200, 30), (-62, -40, -15), deck, radius=0.6)
    mesh("floor", [(-32, -140, -29), (60, -140, -29), (60, 22, -29), (-32, 22, -29)], [(0, 1, 2, 3)], tile)
    for v in ([(-31.9, 22, -29), (60, 22, -29), (60, 22, -1), (-31.9, 22, -1)], [(-31.9, -140, -29), (-31.9, 22, -29), (-31.9, 22, -1), (-31.9, -140, -1)]):
        c = Vector(v[0])
        o = mesh("side", [(0, 0, 0), ((Vector(v[1]) - c).length, 0, 0), ((Vector(v[1]) - c).length, 28, 0), (0, 28, 0)], [(0, 1, 2, 3)], tile)
        u = (Vector(v[1]) - c).normalized()
        w = Vector((0, 0, 1))
        m = Matrix((u, w, u.cross(w))).transposed().to_4x4()
        m.translation = c
        o.matrix_world = m
    n = 150
    vs = []
    for i in range(n + 1):
        for j in range(n + 1):
            x, y = -31.8 + 92 * i / n, -140 + 161.8 * j / n
            vs.append((x, y, -6 + 0.5 * noise.noise(Vector((x * 0.13, y * 0.13, 1))) + 0.22 * noise.noise(Vector((x * 0.34, y * 0.34, 5)))))
    water = material("Water", (0.85, 0.99, 1), 0, 0.0, Transmission_Weight=1, IOR=1.33)
    mesh("water", vs, [(i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1) for i in range(n) for j in range(n)], water, angle=180)
    steel = material("Steel", (0.9, 0.9, 0.9), 1, 0.12)
    for x in (2, 11):
        tube("rail", [(x, 22 + 9 * math.cos(math.radians(a)), 9 * math.sin(math.radians(a)) + 1) if a <= 180 else (x, 13, 1 - (a - 180) * 0.13) for a in range(0, 361, 8)], 0.62, steel)
    for z in (-5, -12, -19):
        box("rung", (9, 2.4, 0.9), (6.5, 13.4, z), steel, radius=0.2)
    sun((-0.45, -0.35, 0.8), 3.0)
    camera(scene, (34, -74, 78), (-1, 4, -4), 58)
    return scene


def cups():
    """A tower of cups that should not be standing."""
    scene = start((0.98, 0.70, 0.05))
    cols = [(0.88, 0.07, 0.03), (0.93, 0.9, 0.84), (0.03, 0.17, 0.55), (0.02, 0.42, 0.30), (0.95, 0.45, 0.55), (0.93, 0.9, 0.84), (0.88, 0.07, 0.03)]
    random.seed(9)
    z, x = 0, 0
    for i, col in enumerate(cols):
        m = material(f"Cup {i}", col, 0, 0.16, Coat_Weight=0.6)
        e = empty("cup", None, (x, 0, z))
        e.rotation_euler = (0, math.radians((-1) ** i * (1.2 + i * 0.75)), math.radians(random.uniform(-70, 50)))
        lathe("cup", [(0.0001, 0), (2.7, 0), (2.9, 0.5), (4.3, 2.6), (4.95, 6.6), (4.7, 6.6), (4.05, 2.8), (2.5, 0.9), (0.0001, 0.8)], m, e, closed=False)
        tube("handle", [(4.45 + 2.5 * math.sin(math.radians(a)), 0, 4.1 - 1.9 * math.cos(math.radians(a))) for a in range(-12, 193, 8)], 0.42, m).parent = e
        z += 5.95
        x += (-1) ** i * (0.35 + 0.16 * i)
    sun((-0.6, -0.55, 0.62), 2.7)
    camera(scene, (0, -140, 30), (0.6, 0, 21.5), 92)
    return scene


def moon():
    """A small cratered moon and the ladder somebody left on it."""
    scene = start((0.012, 0.016, 0.045), 0.03, True)
    rock = bump(material("Rock", (0.62, 0.61, 0.58), 0, 0.95), "ShaderNodeTexNoise", 0.8, 0.5, 0.15, Detail=12)
    random.seed(21)
    craters = []
    for _ in range(90):
        v = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
        craters.append((v, random.uniform(0.05, 0.13) if random.random() < 0.8 else random.uniform(0.18, 0.32)))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=8, radius=1)
    o = bpy.context.object
    for p in o.data.vertices:
        v = p.co.normalized()
        h = 0.012 * noise.noise(v * 3) + 0.004 * noise.noise(v * 11)
        for c, r in craters:
            d = (v - c).length / r
            if d < 1.35:
                h += r * (0.16 * (d * d - 1) if d < 1 else 0.055 * math.exp(-((d - 1) * 9) ** 2) - 0.0) + (r * 0.055 if d < 1 and d > 0.85 else 0)
        p.co = v * (1 + h) * 20
    o.data.materials.append(rock)
    for f in o.data.polygons:
        f.use_smooth = True
    o.location = (0, 0, 34)
    yellow = material("Ladder", (1, 0.62, 0.02), 0, 0.4)
    l = empty("ladder", None, (-11.2, -13, 8))
    l.rotation_euler = (math.radians(-9), math.radians(14), math.radians(-24))
    for x in (-1.3, 1.3):
        box("rail", (0.4, 0.4, 27), (x, 0, 6), yellow, l, radius=0.06)
    for k in range(13):
        box("rung", (2.6, 0.3, 0.3), (0, 0, -6.4 + k * 2.05), yellow, l, radius=0.05)
    sun((-0.85, -0.45, 0.32), 5.2, (1, 0.96, 0.9))
    camera(scene, (0, -150, 34), (0, 0, 32), 100)
    return scene


def planes():
    """Paper planes, all leaving together."""
    scene = start((0.30, 0.62, 0.92), 0.7, True)
    paper, red = material("Paper", (0.95, 0.95, 0.93), 0, 0.8), material("One", (0.93, 0.08, 0.04), 0, 0.8)
    random.seed(17)
    n = 0
    for j in range(6):
        for i in range(6):
            x, z = (i - 2.5) * 11 + (j % 2) * 5.5 + random.uniform(-1.4, 1.4), 9 + j * 10.5 + random.uniform(-1.4, 1.4)
            m = red if (i, j) == (2, 3) else paper
            v = [(7, 0, 0), (-5, 4.6, 0.9), (-5, 0.55, 0.6), (-5, 0, -2.4), (-5, -0.55, 0.6), (-5, -4.6, 0.9)]
            o = mesh("plane", v, [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)], m, angle=1)
            o.modifiers.new("s", "SOLIDIFY").thickness = 0.06
            o.scale = (0.98,) * 3
            tilt = 0 if m is paper else -0.95
            o.matrix_world = Matrix.Translation((x, random.uniform(-6, 40) if m is paper else -8, z)) @ Matrix.Rotation(-0.55 + tilt + random.uniform(-0.12, 0.12), 4, "Y") @ Matrix.Rotation(random.uniform(0.75, 1.15), 4, "X")
            n += 1
    sun((-0.4, -0.75, 0.55), 2.6)
    camera(scene, (0, -170, 36), (1.5, 0, 35), 92)
    return scene


def candles():
    """Thirty candles, lit on the same evening."""
    scene = start((0.11, 0.008, 0.018), 0.05, True)
    wax = material("Wax", (0.90, 0.24, 0.13), 0, 0.4, Subsurface_Weight=0.35)
    wick = material("Wick", (0.02, 0.02, 0.02), 0, 0.9)
    fire = material("Fire", (1, 0.6, 0.2), 0, 0.5)
    b = fire.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (1, 0.52, 0.14, 1), 9
    random.seed(5)
    for j in range(5):
        for i in range(8):
            x, y = (i - 3.5) * 6.4 + (j % 2) * 3.2 + random.uniform(-0.5, 0.5), j * 7 - 8
            h = 8 + 13 * abs(math.sin(i * 1.3 + j * 0.9)) + j * 3.4
            lathe("candle", [(0.0001, 0), (1.35, 0), (1.35, h - 0.25), (1.15, h), (0.7, h - 0.45), (0.0001, h - 0.55)], wax, closed=False, segments=48).location = (x, y, 0)
            box("wick", (0.14, 0.14, 1.3), (x, y, h + 0.1), wick, radius=0)
            f = lathe("flame", [(0.0001, -0.3), (0.42, 0.15), (0.52, 0.8), (0.3, 1.9), (0.0001, 3.1)], fire, closed=False, segments=24)
            f.location, f.rotation_euler = (x, y, h + 0.7), (0, random.uniform(-0.09, 0.09), 0)
            f.modifiers.new("sub", "SUBSURF").render_levels = 2
            d = bpy.data.lights.new("glow", "POINT")
            d.energy, d.color, d.shadow_soft_size = 2600, (1, 0.5, 0.2), 0.6
            o = bpy.data.objects.new("glow", d)
            bpy.context.collection.objects.link(o)
            o.location = (x, y - 0.2, h + 3.4)
    camera(scene, (0, -120, 40), (1.5, 0, 17), 86)
    return scene


for thing in (clementine, staircase, balloon, dominoes, cord, marbles, matches, pool, cups, moon, planes, candles):
    if not ONLY or thing.__name__ in ONLY:
        render(thing(), os.path.join(OUT, thing.__name__ + ".webp"), 80)
