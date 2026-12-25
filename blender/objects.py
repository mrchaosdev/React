"""Pictures for two templates: a pile of contracts, and four things a developer made. Centimetres."""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, area, box, bump, camera, cycles, disc, empty, lathe, material, mesh, render, reset, ring, slab, text, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
test = args[0] == "test"
OUT = args[1] if test else os.path.join(IMAGES, "objects")
ONLY = args[2:] if test else args[1:]
STAND = Matrix.Rotation(math.pi / 2, 4, "X")


def start(width, height, backdrop, sky=0.7, flat=False):
    scene = reset()
    k = 0.5 if test else 1
    cycles(scene, int(width * k), int(height * k), 64 if test else 200, look="AgX - Punchy")
    scene.view_settings.look = "None"  # flat product colours: AgX would grey them
    scene.view_settings.view_transform = "Standard"
    world(scene, (0.85, 0.9, 1.0), sky * 0.62)
    floor = material("Backdrop", backdrop, 0, 0.75)
    pts = [(-300, 0)] + [(60 + 60 * math.sin(math.radians(k * 9)), 60 * (1 - math.cos(math.radians(k * 9)))) for k in range(11)] + [(120, 400)]
    if flat:  # light comes from behind: no wall in its way
        pts = [(-300, 0), (300, 0)]
    n = len(pts)
    mesh("sweep", [(x, y, z) for x in (-600, 600) for y, z in pts], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], floor, angle=180)
    return scene


def sun(direction, power, color=(1, 0.93, 0.82), soft=0.012):
    d = bpy.data.lights.new("sun", "SUN")
    d.energy, d.color, d.angle = power, color, soft
    o = bpy.data.objects.new("sun", d)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat("Z", "Y").to_euler()


def rounded(w, h, r, steps=10):
    out = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270)):
        out += [(cx + r * math.cos(math.radians(a0 + 90 * i / steps)), cy + r * math.sin(math.radians(a0 + 90 * i / steps))) for i in range(steps + 1)]
    return out


def glow(name, color, power):
    m = material(name, color, 0, 0.4)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (*color, 1), power
    return m


CLAUSE = ["12. Term and renewal", "", "12.1  This agreement begins on the Start Date and runs for", "twelve (12) months.", "",
          "12.2  The term shall renew for a further period of twelve", "(12) months unless either party gives written notice no", "fewer than thirty (30) days before the expiry date, such",
          "notice to be delivered to the registered address.", "", "12.3  Notice sent by email shall not count as notice for",
          "the purposes of clause 12.2.", "", "12.4  Fees for any renewal term may be increased by up to", "nine percent (9%) over the fees for the preceding term.", "", "13. Liability", "",
          "13.1  Nothing in this agreement limits liability that", "cannot be limited by law.", "", "13.2  Subject to clause 13.1, neither party shall be liable", "for loss of profit arising under this agreement."]


def contracts():
    scene = start(2400, 1350, (0.36, 0.50, 0.86), 0.9, True)
    random.seed(2)
    paper = bump(material("Paper", (0.86, 0.85, 0.82), 0, 0.85), "ShaderNodeTexNoise", 2, 0.05, 0.02)
    ink = material("Ink", (0.02, 0.022, 0.03), 0, 0.7)
    mark = material("Marker", (1.0, 0.72, 0.03), 0, 0.8)
    black, steel = material("Clip", (0.015, 0.015, 0.018), 0.3, 0.35), material("Steel", (0.75, 0.75, 0.75), 1, 0.25)
    pile = empty("pile")
    z = 0
    for i in range(46):
        o = slab("sheet", [(-10.5, -14.85), (10.5, -14.85), (10.5, 14.85), (-10.5, 14.85)], 0, 0.045, paper, pile)
        o.location, o.rotation_euler.z = (random.gauss(0, 0.07), random.gauss(0, 0.07), z), random.gauss(0, 0.006) + (0.05 if i in (20, 21, 22) else 0)
        z += 0.055
        if i % 7 == 3:
            tab = material(f"Tab {i}", [(0.9, 0.12, 0.05), (0.05, 0.22, 0.75), (1.0, 0.55, 0.02), (0.03, 0.42, 0.24)][(i // 7) % 4], 0, 0.5)
            box("tab", (2.6, 1.5, 0.03), (10.9, 11.5 - i * 0.47, z + 0.01), tab, pile, radius=0)
    for i, line in enumerate(CLAUSE):
        y = 11.4 - i * 1.02
        if not line:
            continue
        head = line[0].isdigit() and "." in line[:3] and line[3] == " "
        t = text(line, 0.82 if head else 0.7, ink, pile, 0.002, Matrix.Translation((0, 0, 0)))
        left = min(v.co.x for v in t.data.vertices)
        t.location = (-8.6 - left, y, z + 0.008)
        if i in (6, 7):
            w = max(v.co.x for v in t.data.vertices) - left
            a, b = (2.9, w) if i == 6 else (0, w * 0.86)
            v = [(-8.7 + a, y - 0.42, z + 0.003), (-8.5 + b, y - 0.42, z + 0.003), (-8.5 + b, y + 0.4, z + 0.003), (-8.7 + a, y + 0.4, z + 0.003)]
            mesh("mark", v, [(0, 1, 2, 3)], mark, pile)
    # binder clip on the top edge
    box("clip", (5, 1.7, z + 0.5), (-4.5, 14.6, z / 2), black, pile, radius=0.18)
    for s in (-1, 1):
        for x in (-1.1, 1.1):
            o = lathe("wire", [(0.09, 0), (0.09, 3.2)], steel, pile, closed=False, segments=16)
            o.matrix_local = Matrix.Translation((-4.5 + x, 15.3, z + 0.1)) @ Matrix.Rotation(math.radians(100), 4, "X")
    # the pen that did the marking
    body = material("Pen", (1.0, 0.62, 0.02), 0, 0.3, Coat_Weight=0.6)
    pen = empty("pen", pile, (13.2, -4.5, 0.75))
    pen.rotation_euler = (math.radians(90), 0, math.radians(16))
    for prof, m in (([(0.0001, -6), (0.62, -6), (0.7, -5.7), (0.7, 1.6), (0.0001, 1.6)], body), ([(0.0001, 1.6), (0.5, 1.6), (0.36, 3.2), (0.0001, 3.2)], black), ([(0.0001, 3.2), (0.24, 3.2), (0.2, 4.1), (0.0001, 4.2)], mark)):
        lathe("pen", prof, m, pen, closed=False, segments=48)
    cap = lathe("cap", [(0.0001, 0), (0.72, 0), (0.78, 0.3), (0.78, 4.2), (0.0001, 4.2)], body, pile, closed=False, segments=48)
    cap.matrix_local = Matrix.Translation((16.5, 4.5, 0.78)) @ Matrix.Rotation(math.radians(38), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X")
    pile.location, pile.rotation_euler.z = (8.5, -0.5, 0), math.radians(-13)
    # light through a window with one bar
    sun((-0.62, 0.42, 0.62), 3.1)
    for x, w in ((-74, 3), (-103, 3)):
        o = box("window bar", (w, 0.5, 90), (x, 40, 60), black, radius=0)
        o.visible_camera = False
    camera(scene, (0.5, -23, 41), (-0.6, -0.8, 0), 30)
    render(scene, os.path.join(OUT, "contracts.webp"), 82)


def bus():
    """Bus arrivals on a two inch screen, in a plywood box."""
    scene = start(1800, 1350, (0.86, 0.30, 0.06))
    ply = bump(material("Ply", (0.62, 0.4, 0.2), 0, 0.55), "ShaderNodeTexNoise", 2.2, 0.25, 0.03, (1, 1, 9))
    dark, layer = material("Dark", (0.012, 0.013, 0.015), 0, 0.2), material("Layer", (0.24, 0.12, 0.05), 0, 0.7)
    amber, steel = glow("Amber", (1, 0.42, 0.04), 1.1), material("Steel", (0.75, 0.75, 0.75), 1, 0.25)
    root = empty("root")
    for i in range(9):
        o = slab("layer", rounded(13, 9, 0.9), i * 0.55 - 2.5, i * 0.55 - 1.955, ply if i % 2 == 0 else layer, root, 0.02)
        o.matrix_local = Matrix.Translation((0, 0, 4.6)) @ STAND
    front = Matrix.Translation((0, 0, 4.6)) @ STAND
    o = slab("bezel", rounded(9.6, 4.6, 0.35), 2.42, 2.5, dark, root, 0.03)
    o.matrix_local = front @ Matrix.Translation((-0.8, 0.9, 0))
    for i, (a, b, c) in enumerate((("14", "Harbour", "3"), ("7", "Station", "9"), ("22", "Hill Road", "12"))):
        y = 2.2 - i * 1.28
        for body, x, align in ((a, -4.9, "L"), (b, -3.2, "L"), (c, 3.3, "R")):
            t = text(body, 1.02, amber, root, 0.004)
            xs = [v.co.x for v in t.data.vertices]
            t.matrix_local = front @ Matrix.Translation((x - (min(xs) if align == "L" else max(xs)), y, 2.53))
    o = lathe("button", [(0.0001, 2.45), (0.75, 2.45), (0.75, 2.9), (0.66, 3.0), (0.0001, 2.96)], material("Red", (0.75, 0.03, 0.02), 0, 0.3), root, closed=False)
    o.matrix_local = front @ Matrix.Translation((5.2, 0.9, 0))
    for x in (-5.7, 5.7):
        for y in (-3.7, 3.7):
            disc("screw", 0.24, 2.44, 2.52, steel, root, 0.04, 32).matrix_local = front @ Matrix.Translation((x, y, 0))
    c = bpy.data.curves.new("cable", "CURVE")
    c.dimensions, c.bevel_depth = "3D", 0.2
    s = c.splines.new("BEZIER")
    s.bezier_points.add(3)
    for p, co in zip(s.bezier_points, ((6.2, 1.2, 1.2), (11, 2, 0.2), (15, -4, 0.2), (30, -1, 0.2))):
        p.co, p.handle_left_type, p.handle_right_type = co, "AUTO", "AUTO"
    o = bpy.data.objects.new("cable", c)
    bpy.context.collection.objects.link(o)
    c.materials.append(dark)
    root.rotation_euler.z = math.radians(-24)
    sun((-0.55, -0.6, 0.75), 2.9)
    camera(scene, (0, -44, 13), (0.8, 0, 4.4), 62)
    render(scene, os.path.join(OUT, "bus.webp"), 82)


def printer():
    """A label printer for a seed library, halfway through a label."""
    scene = start(1800, 1350, (0.055, 0.24, 0.13))
    shell, dark = material("Shell", (0.8, 0.77, 0.68), 0, 0.42), material("Dark", (0.02, 0.022, 0.024), 0, 0.5)
    paper, ink = material("Paper", (0.9, 0.88, 0.82), 0, 0.85), material("Ink", (0.02, 0.02, 0.022), 0, 0.7)
    root = empty("root")
    side = [(-7, 0), (7, 0), (7, 3.4), (4.6, 7.4), (-5.4, 7.4), (-7, 6)]
    o = slab("body", side, -6.5, 6.5, shell, root, 0.7)
    o.matrix_local = Matrix(((0, 0, 1, 0), (-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    # the slope faces -y: put the slot, keys and label on it
    n = Vector((0, -4.0, 2.4)).normalized()
    up = Vector((0, 2.4, 4.0)).normalized()
    m = Matrix(((1, 0, 0), up, n)).transposed().to_4x4()
    m.translation = Vector((0, -5.8, 5.4))
    slope = m
    box("slot", (9.6, 0.5, 0.3), (0, 0, 0), dark, root, radius=0.05).matrix_local = slope @ Matrix.Translation((0, 0.5, 0.02))
    # a label curling out and down
    pts = []
    for i in range(30):
        u = i / 29
        a = math.radians(26 + 74 * min(1, u * 1.5))
        if not pts:
            pts.append(Vector((0, -5.95, 5.9)))
        else:
            pts.append(pts[-1] + Vector((0, -math.cos(math.radians(8 + 80 * u ** 1.3)), 0.35 - 1.1 * u ** 0.8)) * 0.42)
    v = [(x, p.y, p.z) for p in pts for x in (-4.2, 4.2)]
    o = mesh("label", v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(29)], paper, root, angle=180)
    o.modifiers.new("Solid", "SOLIDIFY").thickness = 0.03
    def on_label(body, size, along):
        """Bend a line of print onto the curl, `along` centimetres out of the slot."""
        t = text(body, size, ink, root, 0.002)
        left = min(q.co.x for q in t.data.vertices)
        for q in t.data.vertices:
            left_over, k = along - q.co.y, 0
            while k < len(pts) - 2 and left_over > (pts[k + 1] - pts[k]).length:
                left_over -= (pts[k + 1] - pts[k]).length
                k += 1
            d = (pts[k + 1] - pts[k]).normalized()
            q.co = pts[k] + d * left_over + Vector((q.co.x - left - 3.7, d.z * 0.04, -d.y * 0.04))
    on_label("Chives", 1.45, 2.6)
    on_label("Sow in March, 1 cm deep", 0.62, 4.0)
    # finished labels on the ground
    for k, (name, note, x, y, r) in enumerate((("Borage", "Sow in April, 1 cm deep", 1.2, -15.5, 8), ("Runner bean", "Sow in May, 5 cm deep", 12.8, -10.5, -21), ("Sweet pea", "Sow in October", -12.4, -12.2, 19))):
        tag = empty("tag", root, (x, y, 0.03 + 0.02 * k))
        tag.rotation_euler.z = math.radians(r)
        slab("tag", rounded(9.2, 5, 0.45), 0, 0.04, paper, tag)
        for body, size, yy in ((name, 1.45, 0.75), (note, 0.62, -0.75)):
            t = text(body, size, ink, tag, 0.002)
            t.location = (-3.9 - min(q.co.x for q in t.data.vertices), yy, 0.05)
        for i in range(24):
            random.seed(i + k * 50)
            box("bar", (random.choice((0.05, 0.1, 0.16)), 0.6, 0.004), (-3.7 + i * 0.32, -1.75, 0.045), ink, tag, radius=0)
    for i in range(3):
        o = lathe("key", [(0.0001, 0), (0.72, 0), (0.72, 0.35), (0.62, 0.45), (0.0001, 0.42)], [material("Go", (0.85, 0.24, 0.03), 0, 0.35), dark, dark][i], root, closed=False, segments=64)
        o.matrix_local = Matrix.Translation((-4.2 + i * 1.95, 1.2 - 4.8, 7.38))
    random.seed(8)
    seed = lathe("seed", [(0.0001, -0.3), (0.13, -0.15), (0.17, 0), (0.12, 0.16), (0.0001, 0.3)], material("Seed", (0.12, 0.055, 0.025), 0, 0.4), root, closed=False, segments=20)
    for _ in range(34):
        o = seed.copy()
        o.location, o.rotation_euler = (random.gauss(9.6, 1.1), random.gauss(-17.2, 0.9), 0.16), (math.pi / 2, 0, random.uniform(0, 6))
        bpy.context.collection.objects.link(o)
    root.rotation_euler.z = math.radians(14)
    root.location.y = 6
    sun((0.6, -0.5, 0.75), 2.9)
    camera(scene, (0, -50, 30), (0.4, -4.6, 1.6), 55)
    render(scene, os.path.join(OUT, "printer.webp"), 82)


def calendar():
    """A calendar that only shows today. The page writes the date on it, so the face is left blank and square on."""
    scene = start(1800, 1350, (0.80, 0.62, 0.12))
    wood = bump(material("Wood", (0.36, 0.17, 0.07), 0, 0.4), "ShaderNodeTexNoise", 1.5, 0.3, 0.03, (9, 1, 1))
    root = empty("root")
    box("base", (17, 6, 1.6), (0, 0.6, 0.8), wood, root, radius=0.25)
    paper = material("Paper", (0.88, 0.86, 0.8), 0, 0.85)
    for i in range(9):
        box("leaf", (13.6, 0.05, 12.4), (0, 0.55 - i * 0.075, 7.9 + 0.02 * (i % 3)), paper, root, radius=0)
    steel = material("Steel", (0.75, 0.75, 0.75), 1, 0.22)
    box("strip", (14.2, 1.1, 1.5), (0, 0.25, 14.2), material("Red", (0.62, 0.05, 0.03), 0, 0.4), root, radius=0.12)
    for x in (-5.6, 5.6):
        o = disc("screw", 0.36, 0, 0.12, steel, root, 0.05, 32)
        o.matrix_local = Matrix.Translation((x, -0.3, 14.2)) @ STAND
    sun((-0.5, -0.75, 0.62), 2.9)
    camera(scene, (0, -60, 7.4), (0, 0, 7.4), 70)
    render(scene, os.path.join(OUT, "calendar.webp"), 82)


def tide():
    """An old phone on a boat deck. The page draws the tide on it, so the glass is black and square on."""
    scene = start(1800, 1350, (0.045, 0.16, 0.30), 0.7, True)
    body, glass = material("Body", (0.62, 0.64, 0.66), 1, 0.3), material("Glass", (0.004, 0.005, 0.007), 0, 0.12)
    deck = bump(material("Deck", (0.07, 0.20, 0.30), 0, 0.5), "ShaderNodeTexNoise", 1.1, 0.5, 0.05, (0.25, 5, 1), Detail=8)
    brass = material("Brass", (0.8, 0.52, 0.22), 1, 0.3)
    phone = empty("phone")
    slab("body", rounded(17, 8.6, 1.2), 0, 0.95, body, phone, 0.2)
    slab("glass", rounded(16.3, 7.9, 0.9), 0.94, 1.0, glass, phone)
    phone.location.z = 1.2
    for i in range(-5, 6):
        box("plank", (90, 5.0, 1.2), (0, i * 5.35, 0.6), deck, radius=0.16)
        for x in (-16.5, 14.5):
            disc("screw", 0.42, 1.16, 1.24, brass, None, 0.05, 32).location = (x + (i % 2) * 2, i * 5.35, 0)
    sun((-0.6, 0.5, 0.75), 2.9)
    camera(scene, (0, 0, 62), (0, 0.001, 0), 70)
    scene.camera.rotation_euler = (0, 0, 0)
    render(scene, os.path.join(OUT, "tide.webp"), 82)


for thing in (contracts, bus, printer, calendar, tide):
    if not ONLY or thing.__name__ in ONLY:
        thing()
