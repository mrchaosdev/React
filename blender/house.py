"""A small house over one day: 37 still frames, 06:00 to midnight, on a clear background. Units are metres."""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import IMAGES, box, bump, camera, cycles, disc, empty, lathe, material, mesh, render, reset, slab, world  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
random.seed(4)
HOURS = [6 + i / 2 for i in range(37)]


def boxes(name, items, mat, parent=None, radius=0.0, matrix=Matrix()):
    """Many boxes as one mesh. items = (size, centre)."""
    v, f = [], []
    for (sx, sy, sz), (x, y, z) in items:
        n = len(v)
        v += [matrix @ Vector((x + a * sx / 2, y + b * sy / 2, z + c * sz / 2)) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
        f += [tuple(n + i for i in q) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    obj = mesh(name, v, f, mat, parent)
    if radius:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width, mod.segments = radius, 2
    return obj


def rounded(w, d, r, steps=8):
    out = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        out += [(cx + r * math.cos(math.radians(a0 + 90 * i / steps)), cy + r * math.sin(math.radians(a0 + 90 * i / steps))) for i in range(steps + 1)]
    return out


def mottled(name, a, b, scale, rough=0.9):
    m = material(name, a, 0, rough)
    t = m.node_tree
    if t.nodes.get("Ramp"):
        return m
    noise, ramp, coord = (t.nodes.new(k) for k in ("ShaderNodeTexNoise", "ShaderNodeValToRGB", "ShaderNodeTexCoord"))
    ramp.name = "Ramp"
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = scale, 6
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*a, 1), (*b, 1)
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 0.65
    t.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    t.links.new(noise.outputs[0], ramp.inputs[0])
    t.links.new(ramp.outputs[0], t.nodes["Principled BSDF"].inputs["Base Color"])
    return m


def leaves(name, blobs, count, size, mat):
    """Foliage as loose quads near the surface of a few spheres."""
    v, f = [], []
    for (c, r) in blobs:
        for _ in range(int(count * r * r)):
            d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
            p = Vector(c) + d * r * random.uniform(0.72, 1.06)
            n = (d + Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * 0.7).normalized()
            q = n.to_track_quat("Z", "Y")
            s, i = size * random.uniform(0.6, 1.3), len(v)
            v += [p + q @ Vector(o) * s for o in ((-0.5, 0, 0), (0, -0.32, 0.06), (0.5, 0, 0), (0, 0.32, 0.06))]
            f.append((i, i + 1, i + 2, i + 3))
    for (c, r) in blobs:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r * 0.74, location=c)
        bpy.context.object.data.materials.append(mat)
    return mesh(name, v, f, mat)


def lit(m):
    """Uneven light in the room behind the glass, so a window is not a flat white card."""
    t = m.node_tree
    noise, ramp, coord = (t.nodes.new(k) for k in ("ShaderNodeTexNoise", "ShaderNodeValToRGB", "ShaderNodeTexCoord"))
    noise.inputs["Scale"].default_value = 0.8
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (0.42, 0.13, 0.03, 1), (1, 0.6, 0.24, 1)
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.36, 0.6
    t.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    t.links.new(noise.outputs[0], ramp.inputs[0])
    t.links.new(ramp.outputs[0], t.nodes["Principled BSDF"].inputs["Emission Color"])


def build():
    lawn = mottled("Lawn", (0.075, 0.15, 0.03), (0.13, 0.21, 0.045), 1.4)
    earth = mottled("Earth", (0.13, 0.075, 0.045), (0.24, 0.15, 0.09), 1.6)
    render_ = bump(material("Render", (0.83, 0.79, 0.7), 0, 0.9), "ShaderNodeTexNoise", 9, 0.25, 0.02)
    timber = mottled("Timber", (0.2, 0.095, 0.045), (0.3, 0.155, 0.075), 1.1, 0.7)
    tile = mottled("Tile", (0.33, 0.105, 0.06), (0.47, 0.17, 0.095), 1.7, 0.85)
    paint = material("Paint", (0.86, 0.85, 0.8), 0, 0.45)
    dark = material("Dark", (0.03, 0.035, 0.04), 0.2, 0.4)
    alu = material("Alu", (0.6, 0.62, 0.64), 1, 0.35)
    cell = material("Cell", (0.006, 0.014, 0.05), 0.35, 0.16, Coat_Weight=1.0, Coat_Roughness=0.03)
    stone = mottled("Stone", (0.42, 0.39, 0.34), (0.55, 0.52, 0.46), 2.5)
    door = material("Door", (0.03, 0.14, 0.13), 0, 0.35)

    out = rounded(15.5, 12.5, 1.3)
    slab("earth", out, -1.15, -0.12, earth, bevel=0.12)
    slab("turf", out, -0.12, 0, lawn, bevel=0.05)
    slab("drive", [(3.9, -6.2), (7.0, -6.2), (7.0, 2.2), (3.9, 2.2)], 0, 0.05, stone, bevel=0.02)
    boxes("path", [((1.15, 0.62, 0.07), (0.35 + 0.05 * (i % 2), -5.75 + i * 0.78, 0.03)) for i in range(4)], stone, radius=0.03)
    v, f = [], []
    for _ in range(52000):
        x, y = random.uniform(-7.6, 7.6), random.uniform(-6.1, 6.1)
        if (3.8 < x < 7.1 and y < 2.3) or (-0.35 < x < 1.05 and y < -3) or (abs(x) > 6.9 and abs(y) > 5.4):
            continue
        a, h, i = random.uniform(0, 6.28), random.uniform(0.05, 0.13), len(v)
        dx, dy = math.cos(a) * 0.014, math.sin(a) * 0.014
        v += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + random.uniform(-0.04, 0.04), y + random.uniform(-0.04, 0.04), h)]
        f.append((i, i + 1, i + 2))
    mesh("grass", v, f, lawn)

    # house: walls, then two roof slopes hung from the ridge
    hx, hy, w, d, eaves, ridge = -1.4, 0.4, 8.4, 5.8, 4.9, 7.7
    prof = [(-d / 2, 0), (d / 2, 0), (d / 2, eaves), (0, ridge - 0.12), (-d / 2, eaves)]
    v = [(hx + sx * w / 2, hy + y, z) for sx in (-1, 1) for y, z in prof]
    mesh("walls", v, [(4, 3, 2, 1, 0), (5, 6, 7, 8, 9)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], render_)
    box("plinth", (w + 0.1, d + 0.1, 0.4), (hx, hy, 0.2), stone, radius=0.03)
    slope = math.atan2(ridge - eaves, d / 2)
    length = (d / 2) / math.cos(slope) + 0.5
    for side in (-1, 1):
        # local x along the ridge, local y down the slope, local z out of the roof
        m = Matrix.Translation((hx, hy, ridge)) @ Matrix.Rotation(0 if side < 0 else math.pi, 4, "Z") @ Matrix.Rotation(slope, 4, "X")
        boxes("deck", [((w + 0.7, length, 0.1), (0, -length / 2, -0.02))], timber, matrix=m)
        rows = 13
        tiles = []
        for r in range(rows):
            for c in range(31):
                x = -(w + 0.7) / 2 + (c + 0.5) * (w + 0.7) / 31
                tiles.append((((w + 0.7) / 31 - 0.012, length / rows - 0.02, 0.05), (x, -(r + 0.5) * length / rows, 0.07 + 0.012 * random.random())))
        boxes("tiles", tiles, tile, radius=0.012, matrix=m)
        if side < 0:
            for r in range(2):
                for c in range(6):
                    x, y = -3.55 + c * 1.18 + 0.6 - 0.0, -0.98 - r * 1.62
                    boxes("frame", [((1.12, 1.56, 0.06), (x, y, 0.24))], alu, radius=0.012, matrix=m)
                    boxes("cells", [((0.165, 0.165, 0.012), (x - 0.45 + i * 0.18, y - 0.675 + j * 0.18 + 0.045, 0.273)) for i in range(6) for j in range(8)], cell, matrix=m)
                    boxes("back", [((1.06, 1.5, 0.01), (x, y, 0.268))], dark, matrix=m)
    boxes("ridge", [((0.5, 0.3, 0.14), (hx - w / 2 - 0.1 + i * 0.51, hy, ridge + 0.09)) for i in range(18)], tile, radius=0.05)
    boxes("gutter", [((w + 0.7, 0.14, 0.12), (hx, hy - d / 2 - 0.42, eaves - 0.42))], dark, radius=0.04)
    box("chimney", (0.75, 0.75, 2.0), (hx - 2.6, hy + 0.9, 7.6), render_, radius=0.03)
    box("cap", (0.9, 0.9, 0.12), (hx - 2.6, hy + 0.9, 8.62), stone, radius=0.03)
    for dx in (-0.16, 0.16):
        disc("pot", 0.11, 8.65, 9.0, tile).location = (hx - 2.6 + dx, hy + 0.9, 0)

    glow = {}

    def window(room, at, size, face, bars=(2, 2)):
        """face: S or E wall. A lit pane, a frame, glazing bars and a sill."""
        if room not in glow:
            m = material("Glow " + room, (0.02, 0.03, 0.04), 0, 0.05)
            lit(m)
            m.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 0.5, 0.17, 1)
            glow[room] = m
        root = empty("window", location=at)
        root.rotation_euler.z = 0 if face == "S" else math.pi / 2
        ww, wh = size
        box("pane", (ww, 0.02, wh), (0, -0.02, 0), glow[room], root, radius=0)
        t = 0.09
        parts = [((ww + 2 * t, 0.12, t), (0, -0.04, s * (wh + t) / 2)) for s in (-1, 1)]
        parts += [((t, 0.12, wh), (s * (ww + t) / 2, -0.04, 0)) for s in (-1, 1)]
        parts += [((0.04, 0.06, wh), (-ww / 2 + ww * i / bars[0], -0.04, 0)) for i in range(1, bars[0])]
        parts += [((ww, 0.06, 0.04), (0, -0.04, -wh / 2 + wh * i / bars[1])) for i in range(1, bars[1])]
        boxes("bars", parts, paint, root, radius=0.01)
        box("sill", (ww + 0.4, 0.26, 0.08), (0, -0.1, -wh / 2 - 0.13), stone, root, radius=0.015)

    front, east = hy - d / 2, hx + w / 2
    window("kitchen", (hx - 2.5, front, 1.65), (2.3, 1.35), "S", (3, 2))
    window("living", (hx + 3.0, front, 1.5), (1.5, 1.7), "S", (2, 3))
    window("bed", (hx - 2.75, front, 3.75), (1.4, 1.1), "S")
    window("hall", (hx + 0.55, front, 3.75), (0.9, 1.1), "S")
    window("study", (hx + 3.0, front, 3.75), (1.4, 1.1), "S")
    window("living", (east, hy + 1.2, 1.6), (1.5, 1.35), "E")
    window("study", (east, hy, 3.95), (1.2, 1.1), "E")
    # front door and porch
    dx = hx + 1.75 - 0.0
    box("door", (1.0, 0.1, 2.1), (hx + 0.75 + 0.95 - 0.0 - 0.0, front - 0.02, 1.35), door, radius=0.02)
    box("fan", (0.7, 0.04, 0.3), (dx - 0.05, front - 0.08, 2.05), glow["hall"], radius=0)
    box("step", (1.5, 0.7, 0.28), (dx - 0.05, front - 0.35, 0.14), stone, radius=0.03)
    box("porch", (1.8, 0.95, 0.1), (dx - 0.05, front - 0.45, 2.75), timber, radius=0.02)
    for s in (-1, 1):
        box("post", (0.1, 0.1, 2.5), (dx - 0.05 + s * 0.8, front - 0.82, 1.45), timber, radius=0.015)
    # battery, heat pump, charger on the east wall
    box("battery", (0.24, 0.72, 1.15), (east + 0.14, hy - 0.75, 1.15), paint, radius=0.05)
    led = material("Led", (0.02, 0.1, 0.05), 0, 0.3)
    led.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (0.15, 1, 0.45, 1)
    led.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 5
    box("led", (0.02, 0.4, 0.035), (east + 0.27, hy - 0.75, 1.5), led, radius=0)
    box("charger", (0.14, 0.26, 0.4), (east + 0.09, hy - 1.75, 1.35), dark, radius=0.04)
    box("pump", (0.42, 1.0, 0.85), (east + 0.45, hy + 2.35, 0.5), paint, radius=0.04)

    # car
    car = empty("car", location=(5.45, -2.3, 0.05))
    body = material("Car", (0.60, 0.12, 0.03), 0.1, 0.3, Coat_Weight=1.0, Coat_Roughness=0.05)
    glassy = material("Car glass", (0.01, 0.014, 0.018), 0.2, 0.06)

    def side(name, pts, half, mat, bevel):
        o = slab(name, pts, -half, half, mat, car, bevel)
        o.matrix_local = Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
        return o
    side("shell", [(-1.95, 0.32), (1.9, 0.32), (1.98, 0.62), (1.93, 0.92), (1.55, 1.0), (-0.85, 0.98), (-1.75, 0.86), (-1.98, 0.68)], 0.86, body, 0.11)
    side("cabin", [(1.72, 0.94), (-1.0, 0.94), (-0.3, 1.46), (0.95, 1.5), (1.5, 1.3)], 0.72, glassy, 0.09)
    side("roof", [(-0.32, 1.45), (0.95, 1.49), (1.35, 1.38), (1.3, 1.45), (0.9, 1.56), (-0.25, 1.52)], 0.68, body, 0.03)
    for y in (-1.2, 1.2):
        for x in (-0.84, 0.84):
            for nm, r, h, mt in (("tyre", 0.36, 0.12, dark), ("hub", 0.21, 0.135, alu)):
                o = disc(nm, r, -h, h, mt, car, 0.05)
                o.rotation_euler.y, o.location = math.pi / 2, (x, y, 0.36)
    lamp = material("Lamp", (0.9, 0.9, 0.85), 0, 0.2)
    for x in (-0.6, 0.6):
        box("lamp", (0.36, 0.08, 0.1), (x, -1.95, 0.72), lamp, car, radius=0.03)
    cable = bpy.data.curves.new("cable", "CURVE")
    cable.dimensions, cable.bevel_depth = "3D", 0.022
    sp = cable.splines.new("BEZIER")
    sp.bezier_points.add(2)
    for p, co in zip(sp.bezier_points, ((east + 0.14, hy - 1.75, 1.2), (3.9, -1.55, 0.09), (4.6, -1.1, 0.8))):
        p.co, p.handle_left_type, p.handle_right_type = co, "AUTO", "AUTO"
    cord = bpy.data.objects.new("cable", cable)
    bpy.context.collection.objects.link(cord)
    cable.materials.append(dark)

    # garden
    green = mottled("Leaf", (0.06, 0.15, 0.025), (0.15, 0.25, 0.04), 1.2, 0.7)
    olive = mottled("Leaf 2", (0.16, 0.2, 0.04), (0.3, 0.29, 0.06), 1.5, 0.7)
    lathe("trunk", [(0.2, 0), (0.13, 0.5), (0.1, 2.2), (0.0001, 2.4)], timber, closed=False, segments=12).location = (5.9, 4.3, 0)
    leaves("tree", [((5.9, 4.3, 3.5), 1.3), ((6.4, 3.7, 2.8), 0.8), ((5.2, 4.0, 2.9), 0.85), ((6.0, 4.4, 4.6), 0.8)], 1500, 0.17, green)
    lathe("trunk", [(0.11, 0), (0.07, 0.5), (0.05, 1.2), (0.0001, 1.4)], timber, closed=False, segments=12).location = (-6.4, -4.4, 0)
    leaves("small tree", [((-6.4, -4.4, 1.9), 0.72), ((-6.15, -4.6, 2.5), 0.45)], 2300, 0.13, olive)
    leaves("hedge", [((-7.0 + 0.0, -2.9 + i * 0.62, 0.45), 0.5) for i in range(8)], 2300, 0.11, green)
    leaves("bushes", [((hx - 3.6, front - 0.5, 0.35), 0.42), ((hx - 2.8, front - 0.5, 0.3), 0.36), ((hx - 1.9, front - 0.55, 0.34), 0.4), ((hx + 3.2, front - 0.5, 0.33), 0.4), ((hx + 2.5 + 1.4, front - 0.45, 0.28), 0.32)], 2600, 0.09, olive)
    fence = [((0.07, 0.12, 0.95), (x, 5.95, 0.5)) for x in [-6.2 + i * 0.2 for i in range(66)]] + [((13.2, 0.05, 0.08), (0.25, 5.9, z)) for z in (0.3, 0.75)]
    boxes("fence", fence, timber, radius=0.01)
    return glow, [car, cord]


def on(hour, spans):
    """1 inside a span, easing over a quarter of an hour at the ends."""
    return max(max(0, min(1, (hour - a) / 0.25 + 0.5, (b - hour) / 0.25 + 0.5)) for a, b in spans)


ROOMS = {"kitchen": [(5.7, 7.6), (17.9, 21.6)], "living": [(18.9, 23.1)], "bed": [(5.9, 6.9), (22.4, 23.7)],
         "hall": [(5.9, 7.3), (17.8, 23.4)], "study": [(19.4, 21.9)]}


def set_hour(scene, hour, glow, car, sun):
    day = (hour - 6) / 14.5  # sunrise 06:00, sunset 20:30
    lift = math.sin(math.pi * day) if 0 <= day <= 1 else -math.sin(math.pi * min(1, (hour - 20.5) / 7))
    elev = math.radians(max(1.5, 4 + 52 * lift)) if day <= 1 else math.radians(38)
    az = math.radians(8 - 196 * day) if day <= 1 else math.radians(-55)
    d = Vector((math.cos(az) * math.cos(elev), math.sin(az) * math.cos(elev), math.sin(elev)))
    sun.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    warm = max(0, 1 - max(0, lift) * 1.9)
    if day <= 1:
        sun.data.energy = 5.2 * min(1, 0.22 + max(0, lift) * 1.8) * min(1, (20.5 - hour) * 1.6 + 0.02)
        sun.data.color, sun.data.angle = (1, 1 - 0.52 * warm, 1 - 0.82 * warm), 0.012
    else:
        sun.data.energy, sun.data.color, sun.data.angle = 0.55 * min(1, (hour - 20.5) / 1.5), (0.45, 0.62, 1), 0.02
    k = max(0.0, min(1, 0.28 + lift * 1.6))
    night, noon = Vector((0.09, 0.14, 0.34)), Vector((0.62, 0.74, 0.95))
    world(scene, tuple(night.lerp(noon, k)), 0.95)
    dusk = 1 - 0.55 * k
    for room, m in glow.items():
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 2.6 * dusk * on(hour, ROOMS[room])
    away = 8.25 < hour < 17.75
    for o in car:
        for child in [o, *o.children]:
            child.hide_render = away


scene = reset()
test = "test" in args
cycles(scene, 1000 if test else 1600, 750 if test else 1200, 64 if test else 160)
scene.render.film_transparent = True
glow, car = build()
light = bpy.data.lights.new("sun", "SUN")
sun = bpy.data.objects.new("sun", light)
bpy.context.collection.objects.link(sun)
cam = camera(scene, (21, -30, 19.5), (0.1, 0, 2.5), 62)
out = args[args.index("test") + 1] if test else os.path.join(IMAGES, "house")
if "details" in args:
    # three close-ups with the sky in shot, for the parts list
    scene.render.resolution_x, scene.render.resolution_y = 1200, 900
    for name, hour, eye, target, lens in (("roof", 9.5, (5.5, -9.5, 9.6), (-1.0, -1.2, 6.3), 40),
                                          ("battery", 9.0, (6.6, -4.4, 2.1), (2.95, -0.55, 1.35), 46),
                                          ("car", 20.0, (10.4, -8.6, 2.6), (4.9, -1.6, 0.95), 42)):
        set_hour(scene, hour, glow, car, sun)
        cam.location, cam.data.lens = eye, lens
        cam.rotation_euler = (Vector(target) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
        render(scene, os.path.join(out, f"{name}.webp"), 80)
else:
    for i in (0, 14, 27, 33) if test else range(37):
        set_hour(scene, HOURS[i], glow, car, sun)
        render(scene, os.path.join(out, f"{i:02d}.webp"), 76, alpha=True)
