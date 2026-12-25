"""Small modelling helpers shared by the scenes. Units are centimetres."""
import math
import os

import bpy
from mathutils import Matrix, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, "public", "images")


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("World")
    return scene


def cycles(scene, width, height, samples=128, view="AgX", look="AgX - Medium High Contrast"):
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        prefs.get_devices()
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == kind
            scene.cycles.device = "GPU"
            break
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 10
    scene.cycles.transmission_bounces = 10
    scene.render.use_persistent_data = True
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = view
    if look:
        scene.view_settings.look = look


def render(scene, path, quality=82, alpha=False):
    scene.render.film_transparent = alpha
    s = scene.render.image_settings
    s.file_format = "WEBP"
    s.color_mode = "RGBA" if alpha else "RGB"
    s.quality = quality
    os.makedirs(os.path.dirname(path), exist_ok=True)
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def material(name, color, metallic=0.0, rough=0.5, **inputs):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = rough
    for key, value in inputs.items():
        b.inputs[key.replace("_", " ")].default_value = value
    return m


def bump(m, texture, scale, strength, distance=0.02, stretch=(1, 1, 1), **settings):
    """Add a procedural bump. Only Cycles sees it; the GLB keeps the plain material."""
    t = m.node_tree
    if t.nodes.get("Bump"):
        return m
    coord, mapping = t.nodes.new("ShaderNodeTexCoord"), t.nodes.new("ShaderNodeMapping")
    tex, bmp = t.nodes.new(texture), t.nodes.new("ShaderNodeBump")
    bmp.name = "Bump"
    mapping.inputs["Scale"].default_value = stretch
    tex.inputs["Scale"].default_value = scale
    for key, value in settings.items():
        tex.inputs[key].default_value = value
    bmp.inputs["Strength"].default_value = strength
    bmp.inputs["Distance"].default_value = distance
    t.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    t.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
    t.links.new(tex.outputs[0], bmp.inputs["Height"])
    t.links.new(bmp.outputs["Normal"], t.nodes["Principled BSDF"].inputs["Normal"])
    return m


def finish(obj, mat, parent=None, angle=35):
    if mat:
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    if obj.type == "MESH":
        obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
        obj.data.set_sharp_from_angle(angle=math.radians(angle))
    if parent:
        obj.parent = parent
    return obj


def mesh(name, verts, faces, mat, parent=None, angle=35):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.validate()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return finish(obj, mat, parent, angle)


def empty(name, parent=None, location=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = location
    return obj


def chamfer(points, size):
    """Cut every corner of a closed (r, z) outline so edges catch the light."""
    out = []
    for i, p in enumerate(points):
        p = Vector(p[:2])
        for other in (points[i - 1], points[(i + 1) % len(points)]):
            d = Vector(other[:2]) - p
            out.append(tuple(p + d.normalized() * min(size, d.length * 0.45)))
    return out


def lathe(name, outline, mat, parent=None, segments=128, bevel=0.04, ribs=None, closed=True):
    """Spin an outline of (radius, z) round Z. ribs = (count, depth, z0, z1) cuts a grip into it."""
    pts = chamfer(outline, bevel) if bevel and closed else [tuple(p[:2]) for p in outline]
    if ribs:
        count, depth, z0, z1 = ribs
        segments = count * 6
        outer = max(r for r, _ in pts)
    verts, faces, n = [], [], len(pts)
    for s in range(segments):
        a = 2 * math.pi * s / segments
        for r, z in pts:
            if ribs and z0 <= z <= z1 and r > outer - 0.12:
                r -= depth * (s % 6 in (0, 1))
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for s in range(segments):
        t = (s + 1) % segments
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            faces.append((s * n + i, t * n + i, t * n + j, s * n + j))
    return mesh(name, verts, faces, mat, parent)


def ring(name, r0, r1, z0, z1, mat, parent=None, **kw):
    return lathe(name, [(r0, z0), (r1, z0), (r1, z1), (r0, z1)], mat, parent, **kw)


def disc(name, r, z0, z1, mat, parent=None, bevel=0.04, segments=96):
    b = min(bevel, r * 0.4, (z1 - z0) * 0.4)
    return lathe(name, [(0.0001, z0), (r - b, z0), (r, z0 + b), (r, z1 - b), (r - b, z1), (0.0001, z1)],
                 mat, parent, segments=segments, closed=False)


def glass(name, r, z, front, back, edge, mat, parent=None, steps=14):
    """A lens element: two spherical caps (sagittas front and back) joined by a rim."""
    def cap(sag, base, flip):
        pts = []
        for i in range(steps + 1):
            x = r * i / steps
            pts.append((max(x, 0.0001), base + sag * (1 - (x / r) ** 2)))
        return pts[::-1] if flip else pts
    return lathe(name, cap(-back, z - edge / 2, False) + cap(front, z + edge / 2, True), mat, parent, segments=96, closed=False)


def box(name, size, location, mat, parent=None, radius=0.1, segments=3, rotation=(0, 0, 0)):
    x, y, z = (v / 2 for v in size)
    v = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    obj = mesh(name, v, f, mat, parent)
    if radius:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width, mod.segments = radius, segments
        mod.harden_normals = True
    obj.location, obj.rotation_euler = location, rotation
    return obj


def slab(name, outline, z0, z1, mat, parent=None, bevel=0.0):
    """Extrude a closed XY outline."""
    n = len(outline)
    v = [(x, y, z0) for x, y in outline] + [(x, y, z1) for x, y in outline]
    f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    obj = mesh(name, v, f, mat, parent, angle=30)
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width, mod.segments, mod.limit_method, mod.angle_limit = bevel, 3, "ANGLE", math.radians(40)
        mod.harden_normals = True
    return obj


def text(body, size, mat, parent=None, depth=0.012, matrix=Matrix(), spacing=1.0):
    curve = bpy.data.curves.new(body, "FONT")
    curve.body, curve.size, curve.extrude = body, size, depth
    curve.align_x, curve.align_y, curve.space_character = "CENTER", "CENTER", spacing
    curve.resolution_u = 3
    tmp = bpy.data.objects.new(body, curve)
    bpy.context.collection.objects.link(tmp)
    data = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    obj = bpy.data.objects.new("text " + body, data)
    bpy.context.collection.objects.link(obj)
    data.materials.clear()
    data.materials.append(mat)
    obj.parent = parent
    obj.matrix_local = matrix
    return obj


def around(angle, r, z):
    """Matrix for text lying on a cylinder, reading from the outside, up along +Z."""
    a = math.radians(angle)
    out, up = Vector((math.cos(a), math.sin(a), 0)), Vector((0, 0, 1))
    right = up.cross(out)
    m = Matrix((right, up, out)).transposed().to_4x4()
    m.translation = out * r + up * z
    return m


def facing(angle, r, z):
    """Matrix for text on a flat front face, tops of the letters pointing outwards."""
    a = math.radians(angle)
    up, out = Vector((math.cos(a), math.sin(a), 0)), Vector((0, 0, 1))
    m = Matrix((up.cross(out), up, out)).transposed().to_4x4()
    m.translation = up * r + out * z
    return m


def area(name, location, target, size, power, color=(1, 1, 1), size_y=None):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.color, data.size = power, color, size
    if size_y:
        data.shape, data.size_y = "RECTANGLE", size_y
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    return obj


def camera(scene, location, target, lens=70, fstop=None, focus=None):
    data = bpy.data.cameras.new("Camera")
    data.lens, data.clip_end = lens, 5000
    obj = bpy.data.objects.new("Camera", data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        data.dof.use_dof, data.dof.aperture_fstop = True, fstop
        data.dof.focus_distance = (Vector(focus or target) - Vector(location)).length
    scene.camera = obj
    return obj


def world(scene, color, strength=1.0):
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background") or scene.world.node_tree.nodes.new("ShaderNodeBackground")
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*color, 1), strength
