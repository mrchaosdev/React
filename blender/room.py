"""One desk at night, rendered once per light. LightMixer adds the passes back together."""
import json
import math
import os
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import (IMAGES, area, box, bump, camera, chamfer, cycles, disc, empty, lathe, material, mesh, render, reset, ring, text, world)  # noqa: E402
from models import film_camera  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
scene = reset()
cycles(scene, 1920, 1080, 384, view="Standard", look=None)
world(scene, (0, 0, 0), 0)


def picture(name, w, h, matrix, parent=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    img = t.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(os.path.join(IMAGES, "photos", name + ".webp"))
    t.links.new(img.outputs["Color"], t.nodes["Principled BSDF"].inputs["Base Color"])
    t.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.35
    obj = mesh("photo " + name, [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(0, 1, 2, 3)], m, parent)
    iw, ih = img.image.size
    sx, sy = min(1, (w / h) / (iw / ih)), min(1, (iw / ih) / (w / h))
    uv = obj.data.uv_layers.new()
    for loop, (u, v) in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop.uv = (0.5 + (u - 0.5) * sx, 0.5 + (v - 0.5) * sy)
    obj.matrix_local = matrix
    return obj


STAND = Matrix.Rotation(math.pi / 2, 4, "X")

# --- shell -------------------------------------------------------------------
plaster = bump(material("Plaster", (0.62, 0.59, 0.54), 0, 0.85), "ShaderNodeTexNoise", 0.35, 0.25, 0.4, Detail=8)
wood = bump(material("Wood", (0.2, 0.095, 0.045), 0, 0.42), "ShaderNodeTexNoise", 0.5, 0.18, 0.1, stretch=(0.12, 3, 3), Detail=8)
t = wood.node_tree
ramp, noise = t.nodes.new("ShaderNodeValToRGB"), [n for n in t.nodes if n.type == "TEX_NOISE"][0]
ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.32, 0.7
ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (0.11, 0.045, 0.02, 1), (0.33, 0.165, 0.08, 1)
t.links.new(noise.outputs[0], ramp.inputs[0])
t.links.new(ramp.outputs[0], t.nodes["Principled BSDF"].inputs["Base Color"])

box("desk", (260, 78, 4), (0, 0, -2), wood, radius=0.6)
box("wall", (520, 4, 320), (0, 42, 60), plaster, radius=0)
box("side wall", (4, 400, 320), (-150, -100, 60), plaster, radius=0)

# --- window light: moonlight through a sash out of frame, so its shape lands on the wall --------
night = []
cookie = material("Cookie", (0, 0, 0), 0, 1)
gobo = empty("gobo")
for x in (-26, 0, 26):
    box("bar", (3 if x == 0 else 4, 1, 92), (x, 0, 0), cookie, gobo, 0)
for z in (-44, 0, 44):
    box("bar", (56, 1, 3), (0, 0, z), cookie, gobo, 0)
for x, z, w, h in ((-126, 0, 200, 600), (126, 0, 200, 600), (0, 180, 60, 272), (0, -180, 60, 272)):
    box("mask", (w, 1, h), (x, 0, z), cookie, gobo, 0)
source, aim = Vector((-95, -190, 150)), Vector((22, 38, 42))
gobo.matrix_world = Matrix.Translation(source.lerp(aim, 0.08)) @ (aim - source).to_track_quat("Y", "Z").to_matrix().to_4x4() @ Matrix.Scale(0.19, 4)
spot = bpy.data.lights.new("moon", "SPOT")
spot.energy, spot.spot_size, spot.shadow_soft_size, spot.spot_blend = 2.6e6, math.radians(70), 0.25, 0
moon = bpy.data.objects.new("moon", spot)
bpy.context.collection.objects.link(moon)
moon.location, moon.rotation_euler = source, (aim - source).to_track_quat("-Z", "Y").to_euler()
night += [moon, area("sky", (-120, -120, 90), (0, 0, 10), 90, 11000)]

# --- desk lamp ---------------------------------------------------------------
enamel = material("Enamel", (0.028, 0.09, 0.055), 0, 0.22, Coat_Weight=0.6)
steel = material("Steel", (0.62, 0.62, 0.61), 1.0, 0.24)
lamp = empty("lamp", location=(-56, 12, 0))
disc("foot", 10, 0, 2.2, enamel, lamp, 0.5)


def rod(a, b, r, mat, parent):
    a, b = Vector(a), Vector(b)
    o = disc("rod", r, 0, (b - a).length, mat, parent, 0.05, 24)
    o.matrix_local = Matrix.Translation(a) @ (b - a).to_track_quat("Z", "Y").to_matrix().to_4x4()


elbow, head = (-13, 4, 31), (11, -3, 53)
for dx in (-0.8, 0.8):
    rod((0, dx, 2), (elbow[0], elbow[1] + dx, elbow[2]), 0.42, steel, lamp)
    rod((elbow[0], elbow[1] + dx, elbow[2]), (head[0], head[1] + dx, head[2]), 0.42, steel, lamp)
ball = disc("joint", 1.7, -1.6, 1.6, enamel, lamp, 0.3)
ball.matrix_local = Matrix.Translation(elbow) @ STAND
shade = empty("shade", lamp)
shade.matrix_local = Matrix.Translation(head) @ Matrix.Rotation(math.radians(-24), 4, "Y") @ Matrix.Rotation(math.radians(-15), 4, "X")
profile = [(2.6, 5), (2.9, 1.5), (5.2, -1), (9.6, -8.5), (10.4, -12)]
lathe("cone", profile + [(r - 0.25, z) for r, z in profile[::-1]], enamel, shade, bevel=0)
disc("cap", 2.7, 4.4, 5.6, enamel, shade, 0.3)
inner = material("Shade inside", (0.85, 0.82, 0.75), 0, 0.6)
lathe("liner", [(r - 0.3, z - 0.05) for r, z in profile], inner, shade, bevel=0, closed=False)
bulb = material("Bulb", (1, 1, 1), 0, 0.5, Emission_Color=(1, 1, 1, 1), Emission_Strength=0)
lathe("bulb", [(0.001, -9.6), (1.7, -9.1), (2.8, -7.6), (3, -6), (2.3, -4), (1.3, -2), (1.3, 1)], bulb, shade, bevel=0, closed=False)

# --- a small television ------------------------------------------------------
tv = empty("tv", location=(50, 14, 0))
tv.rotation_euler.z = math.radians(-24)
shell = material("Shell", (0.52, 0.09, 0.025), 0, 0.3, Coat_Weight=0.4)
box("case", (40, 27, 31), (0, 0, 17.5), shell, tv, 3.2, 6)
black = material("Black", (0.012, 0.012, 0.013), 0.35, 0.36)
box("bezel", (28.5, 2, 24), (-4, -13.1, 17.5), black, tv, 1, 5)
for x in (-14, 14):
    box("foot", (3, 18, 2.4), (x, 0, 1.2), black, tv, 0.3)
for z in (25, 18.5):
    knob = disc("knob", 2.1, 0, 1.6, steel, tv, 0.25)
    knob.matrix_local = Matrix.Translation((15, -13.3, z)) @ STAND
for i in range(7):
    box("slot", (6.4, 0.4, 0.45), (15, -13.5, 13.6 - i * 1.3), black, tv, 0)
for x, tilt in ((-3, -26), (3, 20)):
    rod((0, 3, 33), (math.sin(math.radians(tilt)) * 30, 3, 33 + math.cos(math.radians(tilt)) * 27), 0.16, steel, tv)
disc("aerial", 2.4, 32.8, 34.2, black, tv, 0.3).location.y = 3
# curved tube with a picture on it
W, H, N = 25, 19.5, 16
verts, faces = [], []
for j in range(N + 1):
    for i in range(N + 1):
        u, v = i / N * 2 - 1, j / N * 2 - 1
        k = 1 - 0.035 * (u * u * v * v) * 2
        verts.append((u * W / 2 * k, v * H / 2 * k, 1.5 * (1 - (u * u + v * v) / 2)))
for j in range(N):
    for i in range(N):
        a = j * (N + 1) + i
        faces.append((a, a + 1, a + N + 2, a + N + 1))
tube_mat = bpy.data.materials.new("Tube")
tube_mat.use_nodes = True
tn = tube_mat.node_tree
bsdf = tn.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value, bsdf.inputs["Roughness"].default_value = (0.012, 0.014, 0.014, 1), 0.06
frame = tn.nodes.new("ShaderNodeTexImage")
frame.image = bpy.data.images.load(os.path.join(IMAGES, "photos", "red-boat.webp"))
wave, mix, uvs = tn.nodes.new("ShaderNodeTexWave"), tn.nodes.new("ShaderNodeMix"), tn.nodes.new("ShaderNodeTexCoord")
wave.bands_direction = "Y"
wave.inputs["Scale"].default_value = 26
bw = tn.nodes.new("ShaderNodeRGBToBW")
mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
mix.inputs[0].default_value = 0.45
tn.links.new(uvs.outputs["UV"], wave.inputs["Vector"])
tn.links.new(frame.outputs[0], bw.inputs[0])
tn.links.new(bw.outputs[0], mix.inputs[6])
tn.links.new(wave.outputs["Color"], mix.inputs[7])
tn.links.new(mix.outputs[2], bsdf.inputs["Emission Color"])
bsdf.inputs["Emission Strength"].default_value = 0
tube = mesh("tube", verts, faces, tube_mat, tv)
uv = tube.data.uv_layers.new()
for loop in tube.data.loops:
    j, i = divmod(loop.vertex_index, N + 1)
    uv.data[loop.index].uv = (i / N, j / N)
tube.matrix_local = Matrix.Translation((-4, -14.0, 17.5)) @ STAND

# --- things on the desk ------------------------------------------------------
cam_model = film_camera()
cam_model.location, cam_model.rotation_euler.z, cam_model.scale = (4, -14, 0), math.radians(-24), (1.35,) * 3
paper = material("Paper", (0.72, 0.68, 0.58), 0, 0.8)
z = 0
for w, d, h, color, spin in ((26, 19, 3.2, (0.05, 0.1, 0.2), 6), (24, 17, 2.4, (0.5, 0.33, 0.08), -5), (22, 16, 4, (0.36, 0.05, 0.04), 11)):
    cover = material(f"Cover {h}", color, 0, 0.6)
    for part, size, at, mat in (("pages", (w - 1, d - 1, h - 0.5), (0.3, 0, 0), paper), ("top", (w, d, 0.3), (0, 0, h / 2 - 0.15), cover), ("bottom", (w, d, 0.3), (0, 0, 0.15 - h / 2), cover), ("spine", (0.4, d, h), (-w / 2, 0, 0), cover)):
        o = box(part, size, (0, 0, 0), mat, radius=0.08)
        o.matrix_world = Matrix.Translation((-23, 18, z + h / 2)) @ Matrix.Rotation(math.radians(spin), 4, "Z") @ Matrix.Translation(at)
    z += h
china = material("China", (0.8, 0.78, 0.72), 0, 0.18, Coat_Weight=0.5)
mug = empty("mug", location=(-24, 17, z))
lathe("mug", [(0.001, 0), (3.6, 0), (4, 0.4), (4, 9), (3.65, 9), (3.65, 0.9), (0.001, 0.7)], china, mug, bevel=0, closed=False)
bpy.ops.mesh.primitive_torus_add(major_radius=2.6, minor_radius=0.45, major_segments=48, minor_segments=16)
handle = bpy.context.object
handle.data.materials.append(china)
handle.parent, handle.matrix_local = mug, Matrix.Translation((4.2, -1, 4.6)) @ Matrix.Rotation(-0.25, 4, "Z") @ STAND
bpy.ops.object.shade_smooth()
for x, y, spin in ((-19, -19, 0), (-13.5, -22, 0)):
    can = empty("film", location=(x, y, 0))
    disc("body", 1.7, 0.2, 4.6, material("Label", (0.75, 0.42, 0.02), 0, 0.4), can, 0.1)
    disc("end", 1.8, 0, 0.5, black, can, 0.1)
    disc("end", 1.8, 4.3, 4.8, black, can, 0.1)
    disc("spool", 0.7, 4.6, 5.6, black, can, 0.1)
for i, (name, x, y, spin) in enumerate((("coloured-street", -39, -20, 14), ("hot-rod", 26, -24, -12), ("camper-van", 31, -18, 9))):
    m = Matrix.Translation((x, y, 0.06 + i * 0.05)) @ Matrix.Rotation(math.radians(spin), 4, "Z")
    box("print", (15.6, 10.8, 0.06), (0, 0, 0), china, radius=0).matrix_world = m
    picture(name, 14.4, 9.6, m @ Matrix.Translation((0, 0, 0.05)))
# prints pinned to the wall
for name, x, zz, w, h, spin in (("lighthouse", -8, 60, 19, 26, -1.5), ("tuk-tuk", 17, 66, 24, 16, 1), ("coffee-red", 16, 46, 15, 19, 2)):
    m = Matrix.Translation((x, 39.7, zz)) @ Matrix.Rotation(math.radians(spin), 4, "Y") @ STAND
    box("print", (w + 1.4, h + 1.4, 0.1), (0, 0, 0), china, radius=0).matrix_world = m
    picture(name, w, h, m @ Matrix.Translation((0, 0, 0.12)))
    pin = disc("pin", 0.5, 0, 0.7, material("Pin", (0.6, 0.02, 0.02), 0, 0.3), None, 0.15, 24)
    pin.matrix_world = m @ Matrix.Translation((0, h / 2 + 0.1, 0.1))

# --- one pass per light --------------------------------------------------------
lampspot = bpy.data.lights.new("lamp", "POINT")
lampspot.energy, lampspot.shadow_soft_size = 40000, 2.6
lamplight = bpy.data.objects.new("lamp light", lampspot)
bpy.context.collection.objects.link(lamplight)
lamplight.parent, lamplight.location = shade, (0, 0, -11.2)

glow = area("tv glow", (0, 0, 0), (0, 0, -1), 24, 52000, size_y=18)
glow.parent, glow.matrix_local = tv, Matrix.Translation((-4, -15.5, 17.5)) @ STAND @ Matrix.Rotation(math.pi, 4, "X")
glow.visible_camera = glow.visible_glossy = False

cam = camera(scene, (0, -172, 52), (-2, 8, 31.5), 42, 5.6, (4, -14, 6))
bpy.context.view_layer.update()
spots = {}
for name, point in {"lamp": shade.matrix_world @ Vector((0, 0, -6)), "tv": tube.matrix_world.translation, "window": Vector((40, 40, 66))}.items():
    p = world_to_camera_view(scene, cam, point)
    spots[name] = (round(p.x * 100, 1), round((1 - p.y) * 100, 1))
print("SPOTS", json.dumps(spots))

test = "test" in args
out = args[args.index("test") + 1] if test else os.path.join(IMAGES, "room")
if test:
    scene.render.resolution_percentage = 50
    scene.cycles.samples = 96
for name in ("window", "lamp", "tv"):
    for o in night:
        o.hide_render = name != "window"
    lamplight.hide_render, glow.hide_render = name != "lamp", name != "tv"
    bulb.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 6 if name == "lamp" else 0
    bsdf.inputs["Emission Strength"].default_value = 1.5 if name == "tv" else 0
    render(scene, os.path.join(out, name + ".webp"), 90)
