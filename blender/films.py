"""One still for each film on the cinema's programme. Units are metres."""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, area, box, bump, camera, cycles, disc, lathe, material, mesh, render, reset, slab, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
test = "test" in args
OUT = args[args.index("test") + 1] if test else os.path.join(IMAGES, "films")


def start(sky, strength=1.0):
    scene = reset()
    cycles(scene, 720 if test else 1440, 480 if test else 960, 96 if test else 256)
    world(scene, sky, strength)
    return scene


def sun(direction, power, color, soft=0.01):
    data = bpy.data.lights.new("sun", "SUN")
    data.energy, data.color, data.angle = power, color, soft
    o = bpy.data.objects.new("sun", data)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat("Z", "Y").to_euler()


def land(name, size, steps, height, mat):
    v = [((i / steps - 0.5) * size, (j / steps - 0.5) * size, 0) for j in range(steps + 1) for i in range(steps + 1)]
    v = [(x, y, height(x, y)) for x, y, _ in v]
    w = steps + 1
    return mesh(name, v, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(steps) for i in range(steps)], mat, angle=180)


def long_way_down():
    """A spiral stair seen from the top landing."""
    scene = start((0.3, 0.42, 0.5), 0.12)
    plaster = bump(material("Plaster", (0.62, 0.55, 0.42), 0, 0.8), "ShaderNodeTexNoise", 2, 0.2, 0.03)
    tread, iron = material("Tread", (0.34, 0.08, 0.045), 0, 0.45), material("Iron", (0.02, 0.025, 0.025), 0.4, 0.35)
    lathe("shaft", [(3.1, 3), (3.1, -30)], plaster, closed=False)
    disc("floor", 3.2, -28.3, -28, material("Floor", (0.8, 0.6, 0.3), 0, 0.4))
    n, rise, inner, outer = 24, 0.17, 1.15, 3.1
    rail = []
    for i in range(n * 7 - 6):
        a0, a1, z = 2 * math.pi * i / n, 2 * math.pi * (i + 1.04) / n, -1.2 - i * rise
        arc = [(outer * math.cos(a0 + (a1 - a0) * k / 4), outer * math.sin(a0 + (a1 - a0) * k / 4)) for k in range(5)]
        arc += [(inner * math.cos(a1 + (a0 - a1) * k / 4), inner * math.sin(a1 + (a0 - a1) * k / 4)) for k in range(5)]
        slab("step", arc, z - 0.06, z, tread, bevel=0.015)
        slab("riser", arc, z - 0.3, z - 0.062, plaster)
        am = (a0 + a1) / 2
        p = Vector((1.2 * math.cos(am), 1.2 * math.sin(am), z))
        box("baluster", (0.022, 0.022, 0.92), p + Vector((0, 0, 0.46)), iron, radius=0)
        rail.append(p + Vector((0, 0, 0.95)))
    c = bpy.data.curves.new("rail", "CURVE")
    c.dimensions, c.bevel_depth = "3D", 0.04
    s = c.splines.new("POLY")
    s.points.add(len(rail) - 1)
    for q, p in zip(s.points, rail):
        q.co = (*p, 1)
    o = bpy.data.objects.new("rail", c)
    bpy.context.collection.objects.link(o)
    c.materials.append(material("Rail", (0.4, 0.19, 0.07), 0, 0.25))
    area("top", (1.5, -1, 4.5), (0, 0, -6), 2.5, 230, (0.8, 0.92, 1))
    area("bottom", (0, 0, -20), (0, 0, -28), 1.8, 1500, (1, 0.62, 0.25))
    for k in range(5):
        a = 0.7 + k * 1.9
        area("window", (3.0 * math.cos(a), 3.0 * math.sin(a), -3.5 - k * 3.6), (0, 0, -5 - k * 3.6), 0.9, 150, (1, 0.68, 0.36))
    camera(scene, (0.55, -0.5, 1.9), (-0.12, 0.1, -10), 21)
    render(scene, os.path.join(OUT, "long-way-down.webp"), 80)


def salt():
    """Salt heaps drying on a flat, one door left standing."""
    scene = start((0.34, 0.6, 0.72), 0.75)
    white = bump(material("Salt", (0.86, 0.83, 0.79), 0, 0.75), "ShaderNodeTexNoise", 14, 0.35, 0.02, Detail=8)
    pan = bump(material("Pan", (0.62, 0.42, 0.38), 0, 0.1), "ShaderNodeTexNoise", 1.2, 0.06, 0.02, Detail=6)
    land("pan", 400, 2, lambda x, y: 0, pan)
    random.seed(3)
    for r in range(8):
        for c in range(-9, 10):
            if r == 1 and c in (0, 1):
                continue
            h = random.uniform(0.9, 1.2)
            o = lathe("heap", [(1.35, -0.05), (1.1, 0.12 * h), (0.55, 0.62 * h), (0.16, 0.98 * h), (0.0001, 1.02 * h)], white, segments=48, closed=False)
            o.location = (c * 3.6 + (r % 2) * 1.8 + random.uniform(-0.2, 0.2), r * 4.6, 0)
    door, frame = material("Door", (0.75, 0.09, 0.035), 0, 0.35), material("Frame", (0.85, 0.8, 0.7), 0, 0.5)
    for s in (-1, 1):
        box("jamb", (0.14, 0.18, 2.3), (1.2 + s * 0.57, 3.0, 1.15), frame, radius=0.02)
    box("head", (1.28, 0.18, 0.14), (1.2, 3.0, 2.36), frame, radius=0.02)
    o = box("leaf", (1.0, 0.06, 2.2), (0, 0, 0), door, radius=0.015)
    o.matrix_world = Matrix.Translation((0.7, 3.0, 1.13)) @ Matrix.Rotation(math.radians(-38), 4, "Z") @ Matrix.Translation((0.5, 0, 0))
    sun((-0.75, 0.32, 0.42), 5.5, (1, 0.8, 0.58))
    camera(scene, (-0.6, -9.5, 1.75), (0.35, 6, 1.35), 38)
    render(scene, os.path.join(OUT, "salt.webp"), 80)


def night_ferry():
    """A small ferry crossing black water."""
    scene = start((0.012, 0.03, 0.055), 0.8)
    sea = material("Sea", (0.004, 0.012, 0.018), 0, 0.07)

    def wave(x, y):
        return sum(a * math.sin(x * kx + y * ky + p) for a, kx, ky, p in ((0.11, 0.5, 0.9, 0), (0.07, -0.9, 1.3, 1), (0.045, 1.7, 1.9, 2), (0.03, -2.7, 2.6, 4), (0.018, 3.9, 4.6, 1)))
    land("sea", 110, 420, wave, sea)
    hull, white = material("Hull", (0.28, 0.022, 0.018), 0, 0.4), material("White", (0.7, 0.68, 0.6), 0, 0.5)
    outline = [(-6, -1.6), (4.6, -1.6), (6.6, -0.7), (7.3, 0), (6.6, 0.7), (4.6, 1.6), (-6, 1.6), (-6.5, 0.9), (-6.5, -0.9)]
    slab("hull", outline, -0.4, 1.15, hull, bevel=0.06)
    slab("belt", [(x * 1.012, y * 1.03) for x, y in outline], 1.05, 1.28, white, bevel=0.03)
    box("deck house", (8.2, 2.5, 1.45), (-1.2, 0, 1.95), white, radius=0.08)
    box("upper", (5.4, 2.1, 1.2), (-0.7, 0, 3.25), white, radius=0.08)
    box("bridge", (1.7, 1.9, 1.05), (1.1, 0, 4.35), white, radius=0.08)
    box("roof", (2.2, 2.3, 0.1), (1.1, 0, 4.95), hull, radius=0.03)
    lit = material("Lit", (1, 0.55, 0.2), 0, 0.4)
    b = lit.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (1, 0.5, 0.17, 1), 7
    for i in range(9):
        box("w", (0.6, 0.04, 0.62), (-4.75 + i * 0.9, -1.27, 2.05), lit, radius=0.02)
    for i in range(6):
        box("w", (0.6, 0.04, 0.55), (-2.95 + i * 0.9, -1.07, 3.35), lit, radius=0.02)
    for i in range(3):
        box("w", (0.42, 0.04, 0.5), (0.57 + i * 0.53, -0.97, 4.45), lit, radius=0.02)
    f = lathe("funnel", [(0.5, 3.8), (0.46, 5.6), (0.4, 5.6), (0.4, 5.0)], hull, segments=48, closed=False)
    f.location = (-1.8, 0, 0)
    box("mast", (0.07, 0.07, 2.4), (1.3, 0, 6.1), white, radius=0.02)
    area("deck light", (-1.2, -2.4, 3.2), (-1.2, -2.4, 0), 7, 260, (1, 0.55, 0.22), 1)
    disc("moon", 2.6, 0, 0.02, material("Moon", (1, 0.9, 0.7), 0, 1)).matrix_world = Matrix.Translation((26, 80, 21)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    m = bpy.data.materials["Moon"].node_tree.nodes["Principled BSDF"]
    m.inputs["Emission Color"].default_value, m.inputs["Emission Strength"].default_value = (1, 0.82, 0.55, 1), 2.6
    sun((0.35, 0.8, 0.35), 0.35, (0.55, 0.72, 1))
    camera(scene, (-4.5, -21, 2.5), (1.6, 4, 3.6), 40)
    render(scene, os.path.join(OUT, "night-ferry.webp"), 80)


def orchard():
    """Rows of fruit trees, one ladder."""
    scene = start((1.0, 0.7, 0.36), 1.25)
    random.seed(9)
    grass, bark = material("Grass", (0.17, 0.2, 0.035), 0, 0.9), material("Bark", (0.09, 0.055, 0.035), 0, 0.9)
    leaf, fruit = material("Leaf", (0.075, 0.13, 0.02), 0, 0.6, Transmission_Weight=0.0), material("Fruit", (0.85, 0.16, 0.02), 0, 0.3)
    land("ground", 140, 90, lambda x, y: 0.12 * math.sin(x * 0.4) * math.sin(y * 0.3), grass)
    v, f = [], []
    for _ in range(90000):
        y = -11 + 34 * random.random() ** 1.8
        x, a, h, i = random.uniform(-13, 13), random.uniform(0, 6.28), random.uniform(0.1, 0.34), len(v)
        dx, dy = 0.018 * math.cos(a), 0.018 * math.sin(a)
        v += [(x - dx, y - dy, -0.05), (x + dx, y + dy, -0.05), (x + random.uniform(-0.1, 0.1), y, h)]
        f.append((i, i + 1, i + 2))
    mesh("blades", v, f, grass)
    v, f, apples = [], [], []
    for row in range(7):
        for s in (-1, 1):
            cx, cy = s * 3.3, -4 + row * 4.6
            for (ox, oy, oz, r) in ((0, 0, 3.1, 1.45), (0.95, 0.2, 2.7, 1.0), (-0.95, -0.2, 2.75, 1.0), (0.1, 0.2, 4.1, 1.0)):
                for _ in range(int((2100 if row < 3 else 900) * r * r)):
                    d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
                    p = Vector((cx + ox, cy + oy, oz)) + d * r * random.uniform(0.6, 1.08)
                    q = (d + Vector([random.uniform(-1, 1) for _ in range(3)])).normalized().to_track_quat("Z", "Y")
                    k, i = 0.15 * random.uniform(0.6, 1.3) * (1 if row < 3 else 1.5), len(v)
                    v += [p + q @ Vector(o) * k for o in ((-0.6, 0, 0), (0, -0.32, 0.08), (0.6, 0, 0), (0, 0.32, 0.08))]
                    f.append((i, i + 1, i + 2, i + 3))
                for _ in range(16):
                    d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(-0.3, 1))).normalized()
                    apples.append(Vector((cx + ox, cy + oy, oz)) + d * r * 1.04)
            o = lathe("trunk", [(0.26, -0.1), (0.15, 0.5), (0.12, 1.9), (0.05, 3)], bark, segments=16, closed=False)
            o.location = (cx, cy, 0)
    mesh("leaves", v, f, leaf)
    apple = lathe("apple", [(0.0001, -0.075)] + [(0.085 * math.cos(math.radians(a)), 0.08 * math.sin(math.radians(a))) for a in range(-70, 71, 20)] + [(0.0001, 0.06)], fruit, segments=16, closed=False)
    for p in apples:
        o = apple.copy()
        o.location = p
        bpy.context.collection.objects.link(o)
    for _ in range(60):
        o = apple.copy()
        o.location = (random.choice((-1, 1)) * 3.3 + random.gauss(0, 1), random.uniform(-6, 8), 0.08)
        bpy.context.collection.objects.link(o)
    apple.location.z = -30
    wood = material("Ladder", (0.8, 0.62, 0.36), 0, 0.6)
    tilt = Matrix.Translation((-1.75, -1.2, 0)) @ Matrix.Rotation(math.radians(-13), 4, "Y") @ Matrix.Rotation(math.radians(55), 4, "Z")
    for s in (-1, 1):
        o = box("stile", (0.07, 0.05, 4.2), (0, 0, 0), wood, radius=0.01)
        o.matrix_world = tilt @ Matrix.Translation((s * 0.24, 0, 2.1)) @ Matrix.Rotation(math.radians(-s * 1.4), 4, "Y")
    for k in range(10):
        o = box("rung", (0.44, 0.045, 0.045), (0, 0, 0), wood, radius=0.01)
        o.matrix_world = tilt @ Matrix.Translation((0, 0, 0.35 + k * 0.38))
    sun((0.42, 0.8, 0.3), 7, (1, 0.62, 0.28), 0.02)
    camera(scene, (0.35, -10.5, 1.55), (-0.1, 6, 1.95), 32)
    render(scene, os.path.join(OUT, "orchard.webp"), 80)


for film in (long_way_down, salt, night_ferry, orchard):
    if not test or len(args) < 3 or film.__name__ in args:
        film()
