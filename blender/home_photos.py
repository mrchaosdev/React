# Run by home.py with "photos". Shares its names: the joined parts in `made`, the materials in `M`.
def grain(m, scale, stretch, amount=0.35, rough=0.0):
    """Vertex shade times a streaky noise, for boards."""
    t = m.node_tree
    bsdf = t.nodes["Principled BSDF"]
    base = tuple(bsdf.inputs["Base Color"].default_value)
    col, mul, noise, ramp, mapping, coord, mul2 = (t.nodes.new(k) for k in ("ShaderNodeVertexColor", "ShaderNodeMixRGB", "ShaderNodeTexNoise", "ShaderNodeValToRGB", "ShaderNodeMapping", "ShaderNodeTexCoord", "ShaderNodeMixRGB"))
    col.layer_name = "Col"
    mul.blend_type = mul2.blend_type = "MULTIPLY"
    mul.inputs[0].default_value = mul2.inputs[0].default_value = 1
    mul.inputs[1].default_value = base
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = scale, 8
    mapping.inputs["Scale"].default_value = stretch
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.3, 0.7
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (1 - amount,) * 3 + (1,), (1 + amount * 0.4,) * 3 + (1,)
    for a, b in ((coord.outputs["Object"], mapping.inputs[0]), (mapping.outputs[0], noise.inputs["Vector"]), (noise.outputs[0], ramp.inputs[0]), (col.outputs[0], mul.inputs[2]), (mul.outputs[0], mul2.inputs[1]), (ramp.outputs[0], mul2.inputs[2]), (mul2.outputs[0], bsdf.inputs["Base Color"])):
        t.links.new(a, b)


put("Site Field", block("field", -150, -150, -0.4, 150, 150, -0.14, M["lawn"]))
join("Site Field")
grain(M["larch"], 3, (9, 9, 0.5))
grain(M["wood"], 3, (9, 0.6, 9), 0.3)
grain(M["leaf"], 5, (1, 1, 1), 0.3)
grain(M["lawn"], 14, (1, 1, 1), 0.5)
grain(M["tile"], 2, (1, 1, 1), 0.1)
for key in ("wool", "ochre", "linen", "rug"):
    grain(M[key], 90, (1, 1, 1), 0.35)
g = M["glass"].node_tree.nodes["Principled BSDF"].inputs
g["Alpha"].default_value, g["Metallic"].default_value = 0.1, 0.0
glow = M["lamp"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
cycles(scene, 1600, 1067, 32 if "test" in args else 220)
scene.cycles.sample_clamp_indirect = 6
light = bpy.data.lights.new("sun", "SUN")
light.angle = 0.012
sun = bpy.data.objects.new("sun", light)
bpy.context.collection.objects.link(sun)
eye = camera(scene, (0, 0, 0), (0, 1, 0), 24)
lamps = []
for x, y, z, power in ((1.2, 4.6, 1.7, 45), (8.3, 1.95, 1.4, 55), (5.9, 4, 2.3, 30), (2, 5, UP + 1.6, 35), (8.5, 1.6, UP + 1.6, 25)):
    data = bpy.data.lights.new("lamp", "POINT")
    data.color, data.shadow_soft_size, data.energy = (1, 0.62, 0.3), 0.15, power
    o = bpy.data.objects.new("lamp", data)
    bpy.context.collection.objects.link(o)
    o.location = (x - W / 2, y - D / 2, z)
    lamps.append(o)

SHOTS = [
    # name, eye, target, lens, sun (az, el, strength, colour), sky, exposure, lamps
    ("living", (4.25, 0.75, 1.45), (0.9, 4.6, 0.95), 21, (-62, 27, 6, (1, 0.8, 0.56)), ((0.62, 0.76, 1), 1.7), 2.0, False),
    ("kitchen", (7.12, 3.7, 1.5), (9.5, 0.5, 0.95), 18, (38, 26, 6, (1, 0.84, 0.64)), ((0.62, 0.76, 1), 1.7), 1.85, False),
    ("bedroom", (3.75, 0.62, UP + 1.45), (1.35, 5.6, UP + 1.0), 18, (-78, 24, 5.5, (1, 0.74, 0.48)), ((0.62, 0.74, 1), 1.7), 1.8, False),
    ("dusk", (12.2, -10.4, 1.65), (5.3, 1.0, 3.0), 27, (-100, 3, 0.25, (1, 0.5, 0.3)), ((0.1, 0.17, 0.42), 0.6), 1.25, True),
]
for name, at, to, lens, (az, el, power, colour), (sky, strength), exposure, night in SHOTS:
    if any(s[0] in args for s in SHOTS) and name not in args:
        continue
    shift = Vector((W / 2, D / 2, 0))
    eye.location, eye.data.lens = Vector(at) - shift, lens
    eye.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    a, e = math.radians(az), math.radians(el)
    # azimuth 0 is due south, positive is east
    way = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    sun.rotation_euler = way.to_track_quat("Z", "Y").to_euler()
    light.energy, light.color = power, colour
    world(scene, sky, strength)
    scene.view_settings.exposure = exposure
    glow.default_value = 14 if night else 1.5
    for lamp in lamps:
        lamp.hide_render = not night
    render(scene, os.path.join(OUT, f"{name}.webp"), 84)
