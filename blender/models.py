"""The lens and the camera, built from outlines. The lens looks along +Z with its mount at z = 0."""
import math

from mathutils import Matrix

from kit import around, box, bump, disc, empty, facing, glass, lathe, material, ring, slab, text


def black(): return material("Black", (0.012, 0.012, 0.013), 0.35, 0.36)
def matte(): return material("Matte", (0.006, 0.006, 0.006), 0.0, 0.75)
def steel(): return material("Steel", (0.62, 0.62, 0.61), 1.0, 0.24)
def chrome(): return bump(material("Chrome", (0.66, 0.655, 0.64), 1.0, 0.3), "ShaderNodeTexNoise", 60, 0.05)
def brass(): return material("Brass", (0.72, 0.46, 0.16), 1.0, 0.27)
def ivory(): return material("Ivory", (0.85, 0.83, 0.76), 0.0, 0.5)
def red(): return material("Red", (0.62, 0.03, 0.02), 0.0, 0.4)
def optic(): return material("Glass", (0.93, 0.97, 1.0), 0.0, 0.0, Transmission_Weight=1.0, IOR=1.6, Coat_Weight=0.6, Coat_Tint=(0.62, 0.5, 1, 1))


# name, distance travelled along the axis when the lens is fully open
PARTS = [
    ("Mount", -7.6), ("Rear element", -5.4), ("Aperture ring", -3.7), ("Iris", -1.9), ("Helicoid", 0.0),
    ("Middle element", 2.7), ("Focus ring", 3.2), ("Barrel", 6.4), ("Front element", 9.2), ("Name ring", 10.7),
]


def lens():
    root = empty("Lens")
    part = {}
    for name, travel in PARTS:
        part[name] = empty(name, root)
        part[name]["travel"] = travel

    p = part["Mount"]
    ring("flange", 2.0, 2.95, 0.05, 0.42, steel(), p)
    ring("throat", 1.95, 2.2, -0.45, 0.1, steel(), p)
    for i in range(3):
        a0 = i * 2 * math.pi / 3
        arc = [a0 + j * 0.1 for j in range(10)]
        out = [(2.42 * math.cos(a), 2.42 * math.sin(a)) for a in arc] + [(2.1 * math.cos(a), 2.1 * math.sin(a)) for a in arc[::-1]]
        slab("tab", out, -0.42, -0.24, steel(), p)
        a = a0 + 0.5
        disc("screw", 0.13, 0.0, 0.06, brass(), p, segments=20).location = (2.68 * math.cos(a), 2.68 * math.sin(a), 0.0)

    p = part["Rear element"]
    ring("cell", 1.45, 1.75, 0.35, 0.95, brass(), p)
    ring("lip", 1.35, 1.6, 0.85, 1.05, black(), p)
    glass("glass", 1.45, 0.65, 0.2, 0.32, 0.18, optic(), p)

    p = part["Aperture ring"]
    ring("ring", 2.45, 3.02, 0.44, 1.3, black(), p)
    ring("grip", 2.9, 3.14, 0.5, 0.82, black(), p, ribs=(54, 0.07, 0.4, 0.9))
    for i, stop in enumerate(["1.8", "2.8", "4", "5.6", "8", "11", "16"]):
        text(stop, 0.34, ivory() if stop != "1.8" else red(), p, matrix=around(90 + (i - 3) * 14, 3.02, 1.07))

    p = part["Iris"]
    ring("carrier", 1.95, 2.35, 1.5, 1.72, black(), p)
    ring("cam", 2.1, 2.3, 1.7, 1.78, brass(), p, ribs=(60, 0.05, 1.6, 1.9))
    blades = 9
    steel_blade = material("Blade", (0.1, 0.1, 0.105), 0.9, 0.34)
    for i in range(blades):
        # each blade is a crescent whose inner edge stops short of the middle
        a = 2 * math.pi * i / blades
        inner = [(0.95 / math.cos(t), t) for t in [k * 0.09 - 0.36 for k in range(9)]]
        pts = [(r * math.cos(a + t), r * math.sin(a + t)) for r, t in inner]
        pts += [(2.02 * math.cos(a + t), 2.02 * math.sin(a + t)) for t in [0.85 - k * 0.12 for k in range(11)]]
        blade = slab("blade", pts, -0.008, 0.008, steel_blade, p)
        blade.matrix_local = Matrix.Translation((0, 0, 1.6 + i * 0.004)) @ Matrix.Rotation(0.03, 4, (math.cos(a), math.sin(a), 0))

    p = part["Helicoid"]
    thread = []
    z = 1.35
    while z < 3.15:
        thread += [(2.62, z), (2.48, z + 0.05), (2.48, z + 0.08), (2.62, z + 0.13)]
        z += 0.16
    lathe("thread", [(2.36, 1.3)] + [(2.6, 1.3)] + thread + [(2.6, 3.25), (2.36, 3.25)], brass(), p, bevel=0)
    ring("stop", 2.36, 2.72, 1.2, 1.32, steel(), p)

    p = part["Middle element"]
    ring("cell", 1.75, 2.1, 2.1, 2.85, black(), p)
    ring("shim", 1.72, 1.98, 2.82, 2.92, brass(), p)
    glass("glass", 1.76, 2.5, 0.4, -0.12, 0.3, optic(), p)

    p = part["Focus ring"]
    ring("ring", 2.74, 3.16, 1.34, 3.45, black(), p)
    for z0, z1 in ((2.35, 2.62), (2.68, 2.95), (3.01, 3.28)):
        ring("grip", 3.05, 3.34, z0, z1, black(), p, ribs=(44, 0.1, 1.3, 3.5))
    for i, d in enumerate(["0.5", "0.7", "1", "1.5", "2", "3", "5", "10", "∞"]):
        text(d, 0.36, ivory(), p, matrix=around(90 + (i - 5) * 15, 3.16, 2.05))
        box("tick", (0.03, 0.02, 0.2), (0, 0, 0), ivory(), p, radius=0).matrix_local = around(90 + (i - 5) * 15, 3.16, 1.66) @ Matrix.Rotation(math.pi / 2, 4, "X")

    p = part["Barrel"]
    lathe("barrel", [(2.55, 3.2), (2.7, 3.2), (2.7, 3.48), (3.06, 3.48), (3.06, 4.95), (2.88, 4.95), (2.88, 4.6), (2.55, 4.45)], black(), p)
    ring("band", 3.0, 3.09, 3.62, 3.72, steel(), p, bevel=0.015)

    p = part["Front element"]
    ring("cell", 2.18, 2.5, 3.55, 4.3, black(), p)
    ring("shim", 2.2, 2.44, 3.48, 3.58, brass(), p)
    glass("glass", 2.19, 3.95, 0.52, 0.05, 0.35, optic(), p)

    p = part["Name ring"]
    lathe("ring", [(2.2, 4.34), (2.86, 4.34), (2.86, 4.62), (2.76, 4.62), (2.2, 4.44)], black(), p, bevel=0.02)
    for body, middle in (("CHAOS OPTICAL", 90), ("50 mm  1:1.8", -90)):
        step = 9.2
        for i, ch in enumerate(body):
            if ch != " ":
                m = facing(middle - (i - (len(body) - 1) / 2) * step, 2.5, 4.545)
                text(ch, 0.27, ivory(), p, matrix=m @ Matrix.Rotation(0.31, 4, "X"))
    return root, part


def open_lens(part, amount):
    for name, travel in PARTS:
        part[name].location.z = travel * amount


def film_camera():
    """A rangefinder, 13.6 cm wide. Front faces -Y, stands on z = 0."""
    root = empty("Film camera")
    leather = bump(material("Leather", (0.014, 0.013, 0.012), 0.0, 0.62), "ShaderNodeTexVoronoi", 7, 0.5, 0.05)

    def pill(w, d, r=1.45, n=10):
        pts = []
        for cx, cy, start in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
            pts += [(cx + r * math.cos(math.radians(start + 90 * k / n)), cy + r * math.sin(math.radians(start + 90 * k / n))) for k in range(n + 1)]
        return pts

    slab("base", pill(13.6, 3.3), 0, 0.95, chrome(), root, 0.1)
    slab("body", pill(13.5, 3.2, 1.4), 0.9, 5.9, leather, root)
    slab("top", pill(13.6, 3.3), 5.75, 7.1, chrome(), root, 0.12)
    slab("housing", [(x - 0.55, y) for x, y in pill(9.2, 2.9, 0.4)], 7.0, 7.75, chrome(), root, 0.16)

    dark = material("Window", (0.01, 0.014, 0.018), 0.0, 0.04, Coat_Weight=1.0)
    for x, w, h in ((-4.1, 1.5, 0.9), (0.15, 1.5, 0.62), (3.0, 0.8, 0.5)):
        box("frame", (w + 0.28, 0.2, h + 0.28), (x, -1.62, 6.95), black(), root, 0.05)
        box("window", (w, 0.1, h), (x, -1.71, 6.95), dark, root, 0.03)
    ring("eyepiece", 0.32, 0.6, 0, 0.3, black(), root).matrix_local = Matrix.Translation((-4.1, 1.55, 6.95)) @ Matrix.Rotation(-math.pi / 2, 4, "X")
    disc("eyeglass", 0.34, 0.05, 0.12, dark, root).matrix_local = Matrix.Translation((-4.1, 1.6, 6.95)) @ Matrix.Rotation(-math.pi / 2, 4, "X")
    # back door: a seam, a hinge and a memo holder
    box("seam", (0.05, 0.06, 4.9), (5.2, 1.6, 3.4), matte(), root, 0)
    box("memo", (3.4, 0.12, 2.5), (0, 1.63, 3.4), chrome(), root, 0.05)
    box("card", (2.9, 0.1, 2.0), (0, 1.67, 3.4), ivory(), root, 0.02)
    text("ISO 400", 0.5, matte(), root, matrix=Matrix.Translation((0, 1.725, 3.65)) @ Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "X"))
    text("27 left", 0.4, red(), root, matrix=Matrix.Translation((0, 1.725, 3.0)) @ Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "X"))

    # shoe
    box("shoe", (1.9, 1.8, 0.1), (-0.2, 0.05, 7.8), steel(), root, 0.03)
    for x in (-1.08, 0.68):
        box("rail", (0.16, 1.8, 0.24), (x, 0.05, 7.9), steel(), root, 0.03)
    # dials on the right hand side, seen from behind
    disc("speed", 0.78, 0, 0.62, chrome(), root, 0.05).location = (4.85, 0.35, 7.1)
    ring("speed grip", 0.7, 0.84, 0.12, 0.5, chrome(), root, ribs=(36, 0.05, 0, 1)).location = (4.85, 0.35, 7.1)
    for i, s in enumerate(["B", "30", "60", "125", "250", "500"]):
        text(s, 0.2, matte(), root, matrix=Matrix.Translation((4.85, 0.35, 7.725)) @ facing(i * 60, 0.52, 0))
    disc("release", 0.36, 0, 0.35, chrome(), root).location = (5.95, -0.65, 7.1)
    disc("button", 0.22, 0, 0.55, steel(), root).location = (5.95, -0.65, 7.1)
    disc("lever hub", 0.42, 0, 0.3, chrome(), root).location = (6.0, 0.75, 7.1)
    box("lever", (1.9, 0.34, 0.16), (5.4, 1.35, 7.27), chrome(), root, 0.07, rotation=(0, 0, -0.35))
    disc("rewind", 0.85, 0.12, 0.62, chrome(), root).location = (-5.75, 0, 7.1)
    ring("rewind grip", 0.8, 0.92, 0.18, 0.56, chrome(), root, ribs=(40, 0.06, 0, 1)).location = (-5.75, 0, 7.1)
    box("crank", (1.4, 0.26, 0.1), (-5.75, 0, 7.78), steel(), root, 0.04, rotation=(0, 0, 0.6))
    for x in (-6.85, 6.85):
        ring("lug", 0.16, 0.28, -0.05, 0.05, steel(), root, segments=40, bevel=0.02).matrix_local = Matrix.Translation((x, 0, 6.2)) @ Matrix.Rotation(math.pi / 2, 4, "X")

    text("chaos", 0.62, matte(), root, matrix=Matrix.Translation((-1.95, -1.655, 6.5)) @ Matrix.Rotation(math.pi / 2, 4, "X"))
    ring("mount", 2.0, 2.85, 0, 0.35, steel(), root).matrix_local = Matrix.Translation((0.4, -1.6, 3.55)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    optics, part = lens()
    optics.parent = root
    optics.matrix_local = Matrix.Translation((0.4, -1.9, 3.55)) @ Matrix.Rotation(math.pi / 2, 4, "X") @ Matrix.Scale(0.88, 4)
    return root
