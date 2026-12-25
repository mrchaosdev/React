"""panel.glb: the control panel on the home page. A knob, a rocker, three keys and a screen. Centimetres."""
import math
import os
import sys

import bpy
from mathutils import Matrix

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import ROOT, box, disc, empty, lathe, material, mesh, reset, ring, slab, text  # noqa: E402


def outline(w, h, r, steps=12):
    out = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270)):
        out += [(cx + r * math.cos(math.radians(a0 + 90 * i / steps)), cy + r * math.sin(math.radians(a0 + 90 * i / steps))) for i in range(steps + 1)]
    return out


def at(x, y, z=0):
    return Matrix.Translation((x, y, z))


def cap(name, w, h, mat, ink, label, x, y):
    """A keycap: narrower at the top, with its word on it."""
    key = empty(name, root, (x, y, 0))
    n = 7
    rows = [(outline(w, h, 0.55, n), 0.15), (outline(w, h, 0.55, n), 0.7), (outline(w - 0.75, h - 0.75, 0.6, n), 2.0), (outline(w - 1.05, h - 1.05, 0.5, n), 2.12)]
    v = [(px, py, z) for ring_, z in rows for px, py in ring_]
    k = len(rows[0][0])
    f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(3) for i in range(k)]
    f.append(tuple(range(3 * k, 4 * k)))
    mesh(name + " cap", v, f, mat, key, angle=40)
    text(label, 0.86, ink, key, 0.004, at(0, 0, 2.125))
    return key


reset()
shell = material("Shell", (0.05, 0.05, 0.055), 0, 0.5)
key = material("Key", (0.82, 0.8, 0.75), 0, 0.45)
accent = material("Accent", (0.35, 0.08, 0.9), 0, 0.4)
ink = material("Ink", (0.03, 0.03, 0.032), 0, 0.5)
paint = material("Paint", (0.9, 0.9, 0.86), 0, 0.5)  # not the same as Mark, or glTF tools merge the two
mark = material("Mark", (0.9, 0.9, 0.88), 0, 0.5)
well = material("Well", (0.006, 0.006, 0.007), 0, 0.75)
steel = material("Steel", (0.72, 0.72, 0.71), 1, 0.27)
root = empty("Panel")

case = empty("Case", root)
slab("body", outline(32, 18, 2.2), -2.6, 0, shell, case, 0.45)
slab("foot", outline(28, 14, 1.6), -3.2, -2.5, well, case)
for x in (-14.7, 14.7):
    for y in (-7.7, 7.7):
        disc("bolt", 0.42, -0.02, 0.16, steel, case, 0.08, 32).location = (x, y, 0)
        o = box("slot", (0.6, 0.1, 0.05), (x, y, 0.16), well, case, radius=0)
        o.rotation_euler.z = x + y
# screen
slab("rim", outline(19.4, 6.4, 0.9), -0.05, 0.22, steel, case, 0.08)
bpy.data.objects["rim"].location = (-4.6, 4.2, 0)
o = slab("glass", outline(18.7, 5.7, 0.65), 0, 0.25, well, case, 0.03)
o.location = (-4.6, 4.2, 0)
# keys sit in one well
o = slab("tray", outline(19.4, 6.4, 0.9), -0.02, 0.06, well, case)
o.location = (-4.6, -4.0, 0)
for name, label, x, mat, word in (("Search", "Search", -10.85, accent, paint), ("Components", "Components", -4.6, key, ink), ("Templates", "Templates", 1.65, key, ink)):
    cap(name, 5.9, 5.5, mat, word, label, x, -4.0)

# knob, with a mark for each of its stops
kx, ky = 10.4, 3.9
for i in range(8):
    a = math.radians(225 - i * 270 / 7)
    o = box("stop", (0.7, 0.14, 0.04), (kx + 4.0 * math.cos(a), ky + 4.0 * math.sin(a), 0.01), mark, case, radius=0)
    o.rotation_euler.z = a
ring("collar", 0.5, 3.35, 0, 0.35, well, case, bevel=0.1).location = (kx, ky, 0)
knob = empty("Knob", root, (kx, ky, 0))
lathe("grip", [(0.001, 0.35), (3.0, 0.35), (2.75, 2.5), (2.45, 2.7), (0.001, 2.62)], steel, knob, bevel=0.06, ribs=(48, 0.07, 0.6, 2.45))
disc("top", 2.2, 2.6, 2.74, accent, knob, 0.05)
box("pointer", (0.22, 1.2, 0.06), (0, 1.35, 2.77), paint, knob, radius=0.03)

# rocker
o = slab("rocker rim", outline(6.6, 4.2, 0.8), -0.05, 0.3, steel, case, 0.08)
o.location = (kx, -4.0, 0)
o = slab("rocker well", outline(6.0, 3.6, 0.55), 0, 0.33, well, case)
o.location = (kx, -4.0, 0)
rocker = empty("Rocker", root, (kx, -4.0, 0.2))
v = []
for y in (-1.6, 1.6):
    v += [(-2.75, y, -0.5), (2.75, y, -0.5), (2.75, y, 1.15), (1.4, y, 0.72), (0, y, 0.58), (-1.4, y, 0.72), (-2.75, y, 1.15)]
f = [(6, 5, 4, 3, 2, 1, 0), (7, 8, 9, 10, 11, 12, 13)] + [(i, (i + 1) % 7, 7 + (i + 1) % 7, 7 + i) for i in range(7)]
o = mesh("rock", v, f, key, rocker, angle=30)
mod = o.modifiers.new("Bevel", "BEVEL")
mod.width, mod.segments = 0.12, 3
text("light", 0.7, ink, rocker, 0.004, at(-1.85, 0, 0.93) @ Matrix.Rotation(math.radians(17), 4, "Y"))
text("dark", 0.7, ink, rocker, 0.004, at(1.8, 0, 0.93) @ Matrix.Rotation(math.radians(-17), 4, "Y"))

bpy.context.view_layer.update()
for node in [o for o in bpy.data.objects if o.type == "EMPTY"]:
    groups = {}
    for o in node.children:
        if o.type == "MESH":
            groups.setdefault(o.data.materials[0].name, []).append(o)
    for objs in groups.values():
        for o in objs:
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
path = os.path.join(ROOT, "public", "models", "panel.glb")
bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_texcoords=False)
print("GLB", os.path.getsize(path) // 1024, "KB")
