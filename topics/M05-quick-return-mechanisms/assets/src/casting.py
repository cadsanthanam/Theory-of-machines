"""Static casting of the generic shaper for the Plant visit: base, column with the window, arm over the ram, table, vise,
elevating screw and fittings. Original work of this repository, built from primitives and procedural materials only.
Writes casting.glb (geometry, one UV atlas), casting-base.jpg (albedo) and casting-orm.jpg (R ambient occlusion,
G roughness, B metalness) for three.js MeshStandardMaterial. Moving parts, pivot bosses, ways and the glass guard are NOT here:
the scene builds them from the topic model's dimensions.
Run: PYTHONPATH=<bpy+numpy> python3 casting.py <outdir> [atlas=2048] [samples=48]"""
import sys, os, math, bpy, bmesh, mathutils
sys.path.insert(0, os.path.dirname(__file__))
from common import *
import numpy as np

out = sys.argv[1]; ATLAS = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 48
sc = reset()
KEEP = []   # (object) static casting pieces; tagged by custom property 'part'

# ---- procedural materials (baked later) ----
def mk(name, color, rough, metal, c2=None, scale=8, bump=0.0):
    m = mat(name, color, rough, metal)
    if c2: noise_color(m, color, c2, scale, 10)
    if bump: bump_noise(m, 400, bump)
    # crevice grime: darken the colour where the ambient occlusion is high (evaluated in the baked albedo)
    t = m.node_tree; n = t.nodes; l = t.links; b = n['Principled BSDF']
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.05; ao.samples = 8
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs[0].default_value = 0.55
    src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
    if src: l.new(src, mix.inputs[6])
    else: mix.inputs[6].default_value = (*color, 1)
    l.new(ao.outputs['Color'], mix.inputs[7]); l.new(mix.outputs[2], b.inputs['Base Color'])
    return m
M = {
  'paint': mk('paint', (0.105, 0.155, 0.19), 0.52, 0.0, c2=(0.135, 0.19, 0.23), scale=3, bump=0.0),   # slate blue-grey machinery enamel
  'steel': mk('steel', (0.62, 0.64, 0.67), 0.30, 1.0, c2=(0.50, 0.52, 0.55), scale=40),
  'iron':  mk('iron', (0.28, 0.29, 0.30), 0.42, 0.95, c2=(0.40, 0.41, 0.42), scale=60),                # machined cast-iron faces (table, ways)
  'brass': mk('brass', (0.72, 0.48, 0.17), 0.28, 1.0, c2=(0.60, 0.40, 0.14), scale=25),
  'dark':  mk('dark', (0.035, 0.037, 0.04), 0.65, 0.0),
  'inner': mk('inner', (0.05, 0.07, 0.085), 0.7, 0.0, c2=(0.07, 0.09, 0.11), scale=4),                  # unpainted-dark cast interior
  'rubber': mk('rubber', (0.02, 0.02, 0.022), 0.8, 0.0),
}
def keep(ob, m, part='frame'):
    assign(ob, M[m]); ob['part'] = part; KEEP.append(ob); return ob
def bx(name, c, size, m='paint', bevel=0.1, part='frame'): return keep(box(name, c, size, None, bevel), m, part)
def cy(name, c, r, h, axis='y', m='steel', part='frame', verts=32, bevel=0.03): return keep(cyl(name, c, r, h, axis, None, verts, bevel), m, part)

def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
def cut(ob, cutter):
    apply_mods(cutter)
    md = ob.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = cutter; md.solver = 'EXACT'
    apply_mods(ob); bpy.data.objects.remove(cutter)
def prism(name, pts, z0, z1, m='paint', part='frame', bevel=0.06):
    """Extrusion of a polygon given in the x-y plane (three units) from z0 to z1."""
    bm = bmesh.new(); vs = [bm.verts.new(P(x, y, z0)) for x, y in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); v2 = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, -S * (z1 - z0), 0), verts=v2); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    md = ob.modifiers.new('bev', 'BEVEL'); md.width = S * bevel; md.segments = 2; md.limit_method = 'ANGLE'
    return keep(ob, m, part)
def bolt(x, y, z, r=0.07, axis='z', m='steel', part='frame'): return cy('bolt', (x, y, z), r, 0.07, axis, m, part, verts=6, bevel=0.0)

# ---- base: slab with hold-down holes, a stepped plinth, and a front lip ----
base = bx('base', (2.2, 0.5, 0), (11.4, 1.0, 6.6), 'paint', 0.14)
for x in (-2.9, 7.3):
    for z in (-2.7, 2.7):
        cut(base, cyl('hole', (x, 0.5, z), 0.3, 1.4, 'y', None, 24))
        cy('hole_ring', (x, 1.0, z), 0.42, 0.06, 'y', 'iron', verts=24, bevel=0.0)
bx('plinth', (-0.2, 1.2, -0.3), (6.4, 0.4, 3.8), 'paint', 0.08)

# ---- column: body with the front window; the window back wall is the dark interior ----
col = bx('column', (-0.2, 4.7, -0.6), (5.6, 7.0, 3.2), 'paint', 0.2)
win = box('win', (0.02, 4.65, 0.5), (3.95, 5.5, 3.2), None, 0.35)   # opening x -1.95..2.0, y 1.9..7.4, from z -0.6 forward
cut(col, win)
# the window's interior reads dark: inner material on the back wall slab (z -0.62..-0.6 is where the mechanism plate stood)
bx('inner_back', (0.02, 4.65, -0.7), (4.2, 5.8, 0.2), 'inner', 0.02)
bx('crown', (-0.6, 8.35, -0.6), (4.6, 0.8, 2.8), 'paint', 0.16)      # head casting on top of the column
bx('crown_step', (-0.6, 8.85, -0.6), (3.4, 0.35, 2.0), 'paint', 0.1)
# brass oil cap and a stroke-adjusting hand lever on the crown (brass ball end), echoing common shaper fittings
cy('oil_cap', (-1.8, 9.15, -0.6), 0.26, 0.28, 'y', 'brass'); cy('oil_cap2', (-1.8, 9.38, -0.6), 0.15, 0.2, 'y', 'brass')
cy('hand_shaft', (0.6, 9.2, -0.5), 0.07, 0.8, 'y', 'steel'); cy('hand_arm', (1.4, 9.55, -0.5), 0.06, 1.7, 'x', 'steel'); keep(box('arm_sleeve', (0.6, 9.15, -0.5), (0.3, 0.3, 0.3), None, 0.05), 'steel')
ball = cy('ball', (2.3, 9.55, -0.5), 0.17, 0.34, 'y', 'brass', verts=24, bevel=0.07)

# ---- arm over the ram: back web and the top flange cantilevered to the right; the ram and its ways run in front of it ----
bx('arm_web', (4.55, 4.65, -1.15), (5.1, 3.0, 0.9), 'paint', 0.1)
bx('arm_flange', (4.55, 5.7, -0.35), (5.1, 0.85, 2.5), 'paint', 0.14)
bx('arm_end', (7.0, 5.1, -0.4), (0.3, 2.0, 2.6), 'paint', 0.1)
cy('gland', (7.0, 5.1, 0.95), 0.1, 0.05, 'z', 'steel', verts=12)
for x in (3.2, 4.9, 6.6):
    for z in (-1.3, 0.55): bolt(x, 6.17, z, 0.09, 'y')
# ---- knee bracket under the table (a wedge casting from the column face), table, T-slots ----
prism('knee', [(2.5, 1.0), (6.2, 1.0), (6.2, 1.55), (5.0, 2.45), (2.5, 2.45)], -1.5, 1.5, 'paint', 'frame', 0.08)
table = bx('table', (5.55, 2.75, 0.4), (4.4, 0.6, 3.2), 'iron', 0.06)
for z in (-0.35, 0.45, 1.25):
    cut(table, box('slot_n', (5.55, 2.95, z), (4.6, 0.3, 0.2), None))
    cut(table, box('slot_w', (5.55, 2.72, z), (4.6, 0.2, 0.42), None))
bx('table_lip', (5.55, 2.25, 0.4), (4.0, 0.25, 2.8), 'paint', 0.05)
# vise: base, fixed jaw, moving jaw, screw and bar handle with ball ends, a clamped steel block
bx('vise_base', (5.0, 3.15, 0.3), (2.6, 0.35, 1.8), 'paint', 0.06)
bx('vise_fixed', (5.0, 3.62, -0.38), (2.6, 0.6, 0.45), 'steel', 0.05)
bx('vise_move', (5.0, 3.62, 0.74), (2.6, 0.6, 0.45), 'steel', 0.05)
cy('vise_screw', (5.0, 3.5, 1.5), 0.1, 1.2, 'z', 'steel', verts=16)
cy('vise_bar', (5.0, 3.5, 2.12), 0.06, 1.1, 'x', 'steel', verts=12); cy('vb1', (4.45, 3.5, 2.12), 0.1, 0.2, 'x', 'steel', verts=12, bevel=0.05); cy('vb2', (5.55, 3.5, 2.12), 0.1, 0.2, 'x', 'steel', verts=12, bevel=0.05)
bx('work', (5.0, 3.85, 0.18), (1.7, 0.7, 0.8), 'steel', 0.03)
# elevating screw with its pedestal and hand wheel (steel), standing on the base
cy('ped', (6.7, 1.3, 1.5), 0.62, 0.6, 'y', 'paint', verts=40, bevel=0.1); cy('screw', (6.7, 1.9, 1.5), 0.32, 1.2, 'y', 'steel', verts=32)
for i in range(6): cy('thread', (6.7, 1.45 + i * 0.16, 1.5), 0.355, 0.06, 'y', 'iron', verts=32, bevel=0.0)
cy('hw_hub', (6.7, 2.55, 1.5), 0.25, 0.25, 'y', 'steel'); 
for a in (0, 120, 240):
    r = math.radians(a); keep(box('hw_spoke', (6.7 + 0.6 * math.cos(r), 2.6, 1.5 + 0.6 * math.sin(r)), (1.2 if a % 120 == 0 and False else 0.9, 0.1, 0.1), None, 0.02), 'steel')
# fittings on the column face: nameplate, grease nipples, and the bezel that frames the window (the cover part)
bx('nameplate', (0.0, 1.5, 1.04), (1.8, 0.45, 0.08), 'brass', 0.03)
for x in (-0.75, 0.75): bolt(x, 1.5, 1.1, 0.06)
bz = keep(box('bezel', (0.02, 4.65, 1.06), (4.35, 5.9, 0.14), None, 0.06), 'steel', 'cover'); bz['part'] = 'cover'
cut(bz, box('bezel_hole', (0.02, 4.65, 1.06), (3.75, 5.3, 0.5), None, 0.3))
for x in (-1.95, -0.65, 0.65, 1.95):
    for y in (1.95, 7.35): bolt(x, y, 1.18, 0.07, 'z', 'steel', 'cover')
for y in (3.2, 4.65, 6.1):
    for x in (-2.05, 2.1): bolt(x, y, 1.18, 0.07, 'z', 'steel', 'cover')

# ---- join, unwrap into one atlas, bake albedo + ORM, export ----
for ob in KEEP:
    apply_mods(ob)
    if not ob.data.materials or ob.data.materials[0] is None: print('NOMAT', ob.name)
bpy.ops.object.select_all(action='DESELECT')
for ob in KEEP: ob.select_set(True)
bpy.context.view_layer.objects.active = KEEP[0]
# a single object with one slot per material kept for baking; parts are separated again after the bake
parts = {id(ob): ob['part'] for ob in KEEP}
for ob in KEEP:
    # keep the part tag in a face attribute so it survives the join
    me = ob.data; attr = me.attributes.new('partid', 'INT', 'FACE'); v = 1 if ob['part'] == 'cover' else 0
    for i in range(len(me.polygons)): attr.data[i].value = v
bpy.ops.object.join()
body = bpy.context.active_object; body.name = 'casting'
from collections import Counter
print('slot usage', Counter(p.material_index for p in body.data.polygons))
bpy.ops.object.material_slot_remove_unused()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=1e-5)
bpy.ops.mesh.tris_convert_to_quads()
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003, area_weight=0.6)
bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=0.002)
bpy.ops.object.mode_set(mode='OBJECT')
print('mats', [m.name if m else None for m in body.data.materials])
print('tris', sum(len(p.vertices) - 2 for p in body.data.polygons))

# light and AO bake environment: a flat ground under the machine so the base gets contact darkening
ground = box('ground', (2.2, -0.5, 0), (60, 1, 60), None); ground.hide_render = False
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = False
def new_image(name, color_space='sRGB'):
    im = bpy.data.images.new(name, ATLAS, ATLAS, alpha=False, float_buffer=False); im.colorspace_settings.name = color_space; return im
def bake(btype, im, **kw):
    for m in body.data.materials:
        n = m.node_tree.nodes; t = n.new('ShaderNodeTexImage'); t.image = im; t.name = 'bake_target'
        for x in n: x.select = False
        t.select = True; n.active = t
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = body; body.select_set(True)
    print('active nodes', [(m.name, m.node_tree.nodes.active.name if m.node_tree.nodes.active else None, getattr(m.node_tree.nodes.active,'image',None)) for m in body.data.materials], 'sel', [o.name for o in bpy.context.selected_objects])
    bpy.ops.object.bake(type=btype, margin=6, margin_type='EXTEND', use_clear=True, **kw)
    for m in body.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['bake_target'])
px = lambda im: np.array(im.pixels[:], dtype=np.float32).reshape(ATLAS, ATLAS, 4)
# albedo
METAL = {m.name: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value for m in body.data.materials}
for m in body.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.0   # Cycles diffuse colour of a metal is black: bake the base colour as if dielectric
alb = new_image('albedo'); bake('DIFFUSE', alb, pass_filter={'COLOR'}); A = px(alb)
for m in body.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = METAL[m.name]
# ambient occlusion: distance of one decimetre-ish, so crevices and the base get contact shade without darkening whole faces
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.light_settings.distance = 0.35; sc.world.light_settings.ao_factor = 1.0   # contact-scale occlusion (35 cm)
ao_im = new_image('ao', 'Non-Color'); sc.cycles.samples = SAMPLES
bake('AO', ao_im); AO = px(ao_im)
if os.environ.get('DUMP'):
    ao_im.filepath_raw = os.path.join(out, 'dbg-ao.png'); ao_im.file_format = 'PNG'; ao_im.save()
# roughness
ro_im = new_image('rough', 'Non-Color'); bake('ROUGHNESS', ro_im); RO = px(ro_im)
# metalness via the emission pass
for m in body.data.materials:
    t = m.node_tree; b = t.nodes['Principled BSDF']; em = t.nodes.new('ShaderNodeEmission'); em.name = 'metal_em'
    em.inputs['Color'].default_value = (b.inputs['Metallic'].default_value,) * 3 + (1,)
    o = t.nodes['Material Output']; t.links.new(em.outputs[0], o.inputs['Surface'])
me_im = new_image('metal', 'Non-Color'); bake('EMIT', me_im); ME = px(me_im)
orm = np.stack([AO[..., 0], RO[..., 0], ME[..., 0], np.ones_like(AO[..., 0])], -1)
def save(name, arr, srgb):
    im = bpy.data.images.new(name, ATLAS, ATLAS, alpha=False)
    im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
    im.pixels.foreach_set(arr.ravel()); im.update()
    s = sc.render.image_settings; s.file_format = 'JPEG'; s.quality = 84; s.color_mode = 'RGB'
    im.save_render(os.path.join(out, name), scene=sc)
sc.view_settings.view_transform = 'Standard'
save('casting-base.jpg', A, True); save('casting-orm.jpg', orm, False)
# export: geometry only (parts by face attribute are split by the exporter if we separate the object first)
bpy.data.objects.remove(ground)
for m in list(body.data.materials): pass
body.data.materials.clear()
bpy.context.view_layer.objects.active = body; bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='DESELECT')
me = body.data
bm = bmesh.from_edit_mesh(me); lay = bm.faces.layers.int.get('partid')
for f in bm.faces: f.select = f[lay] == 1
bmesh.update_edit_mesh(me); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
names = {}
for o in objs:
    cover = any(p.index >= 0 and o.data.attributes['partid'].data[p.index].value == 1 for p in o.data.polygons[:1])
    o.name = 'cover' if cover else 'frame'
print([ (o.name, len(o.data.polygons)) for o in objs])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'casting.glb'), export_format='GLB', use_selection=True, export_apply=True,
                          export_yup=True, export_materials='NONE', export_normals=True, export_texcoords=True, export_attributes=False)
print('CASTING DONE')
