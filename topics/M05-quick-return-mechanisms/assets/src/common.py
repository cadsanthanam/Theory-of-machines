"""Shared helpers for the shaper station assets (Blender 5.x, run with the bpy wheel).
Coordinates: the station is authored in the three.js frame (x right, y up, z toward the viewer, 1 unit = 100 mm)
and converted here to Blender metres (Z up): P(x, y, z) -> (0.1 x, -0.1 z, 0.1 y)."""
import bpy, math, mathutils

S = 0.1  # three.js unit -> metre

def P(x, y, z):
    return (S * x, -S * z, S * y)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.render.threads = 4
    return sc

def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in kw.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    return m

def emission(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    e = n.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    o = n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0], o.inputs[0])
    return m

def assign(ob, m):
    ob.data.materials.clear(); ob.data.materials.append(m)

def box(name, c, size, m=None, bevel=0.0, parent=None, rot=None):
    """Box centred at c (three units) with size (x, y, z) in three units."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=P(*c))
    ob = bpy.context.active_object; ob.name = name
    ob.scale = (S * size[0], S * size[2], S * size[1])
    bpy.ops.object.transform_apply(scale=True)
    if rot: ob.rotation_euler = rot
    if bevel:
        md = ob.modifiers.new('bev', 'BEVEL'); md.width = S * bevel; md.segments = 3; md.limit_method = 'ANGLE'
    if m: assign(ob, m)
    return ob

def cyl(name, c, r, h, axis='y', m=None, verts=48, bevel=0.0):
    """Cylinder centred at c (three units), radius r, length h along the three axis."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=S * r, depth=S * h, location=P(*c))
    ob = bpy.context.active_object; ob.name = name
    # default axis is Blender Z (= three y)
    if axis == 'x': ob.rotation_euler = (0, math.pi / 2, 0)
    elif axis == 'z': ob.rotation_euler = (math.pi / 2, 0, 0)
    if bevel:
        md = ob.modifiers.new('bev', 'BEVEL'); md.width = S * bevel; md.segments = 2; md.limit_method = 'ANGLE'
    if m: assign(ob, m)
    return ob

def look_at(ob, target):
    d = mathutils.Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def noise_color(m, c1, c2, scale=20, detail=8, base='Base Color', mapping_scale=1.0):
    """Mixes two colours with object-space noise into a material's base colour."""
    t = m.node_tree; n = t.nodes; l = t.links
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = detail
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*c1, 1); mx.inputs[7].default_value = (*c2, 1)
    l.new(tc.outputs['Object'], no.inputs['Vector']); l.new(no.outputs['Fac'], mx.inputs[0])
    l.new(mx.outputs[2], n['Principled BSDF'].inputs[base])
    return no

def bump_noise(m, scale=200, strength=0.05, detail=6):
    t = m.node_tree; n = t.nodes; l = t.links
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = detail
    bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = strength; bm.inputs['Distance'].default_value = 0.002
    l.new(tc.outputs['Object'], no.inputs['Vector']); l.new(no.outputs['Fac'], bm.inputs['Height']); l.new(bm.outputs['Normal'], n['Principled BSDF'].inputs['Normal'])
