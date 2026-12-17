"""Static fixture table for the Plant visit, station 2 (Fixture bay): table with a ground top, an upright tooling plate with a grid of
tapped holes, two pedestals that carry the fixed pins A and D, a toggle clamp, a dial gauge and parallels. Original work of this
repository, built from primitives and procedural materials only (no photograph, no downloaded model or texture, no generated image).
Writes casting.glb (one mesh named frame, one UV atlas), casting-base.jpg (albedo) and casting-orm.jpg (R ambient occlusion,
G roughness, B metalness) for three.js MeshStandardMaterial. The bars, pins and hand knobs are NOT here: the scene builds them from the
topic model's poses. Pin positions A (0, 9.5) and D (6, 9.5) and the plate must equal FIXTURE in ../../fixtureView.ts.
Run: PYTHONPATH=<bpy+numpy> python3 table.py <outdir> [atlas=2048] [samples=48]"""
import sys, os, math, bpy, bmesh, mathutils
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'M05-quick-return-mechanisms', 'assets', 'src'))  # shared helpers
from common import *
import numpy as np

out = sys.argv[1]; ATLAS = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 48
sc = reset()
KEEP = []

def holes(m, plane, pitch=0.05, radius=0.0055):
    """Dark tapped-hole dots on a regular grid, evaluated in world position so the grid is the same in every bake. plane 'xz' (plate) or 'xy' (top)."""
    t = m.node_tree; n = t.nodes; l = t.links
    g = n.new('ShaderNodeNewGeometry'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sep.inputs[0])
    a, b = (sep.outputs[0], sep.outputs[2]) if plane == 'xz' else (sep.outputs[0], sep.outputs[1])
    def centred(sock):
        mo = n.new('ShaderNodeMath'); mo.operation = 'PINGPONG'; mo.inputs[1].default_value = pitch; l.new(sock, mo.inputs[0])
        sb = n.new('ShaderNodeMath'); sb.operation = 'SUBTRACT'; sb.inputs[1].default_value = pitch / 2; l.new(mo.outputs[0], sb.inputs[0]); return sb.outputs[0]
    ca, cb = centred(a), centred(b)
    v = n.new('ShaderNodeVectorMath'); v.operation = 'LENGTH'
    comb = n.new('ShaderNodeCombineXYZ'); l.new(ca, comb.inputs[0]); l.new(cb, comb.inputs[1]); l.new(comb.outputs[0], v.inputs[0])
    st = n.new('ShaderNodeMath'); st.operation = 'LESS_THAN'; st.inputs[1].default_value = radius; l.new(v.outputs['Value'], st.inputs[0])
    b = n['Principled BSDF']; src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (0.01, 0.01, 0.012, 1)
    if src: l.new(src, mx.inputs[6])
    else: mx.inputs[6].default_value = b.inputs['Base Color'].default_value
    l.new(st.outputs[0], mx.inputs[0]); l.new(mx.outputs[2], b.inputs['Base Color'])
    r = n.new('ShaderNodeMix'); r.data_type = 'FLOAT'; r.inputs[3].default_value = 0.9; r.inputs[2].default_value = b.inputs['Roughness'].default_value; l.new(st.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Roughness'])

def mk(name, color, rough, metal, c2=None, scale=8, bump=0.0, grid=None):
    m = mat(name, color, rough, metal)
    if c2: noise_color(m, color, c2, scale, 10)
    if bump: bump_noise(m, 400, bump)
    t = m.node_tree; n = t.nodes; l = t.links; b = n['Principled BSDF']
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.05; ao.samples = 8
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs[0].default_value = 0.5
    src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
    if src: l.new(src, mix.inputs[6])
    else: mix.inputs[6].default_value = (*color, 1)
    l.new(ao.outputs['Color'], mix.inputs[7]); l.new(mix.outputs[2], b.inputs['Base Color'])
    if grid: holes(m, grid)
    return m
M = {
  'paint': mk('paint', (0.30, 0.33, 0.32), 0.5, 0.0, c2=(0.36, 0.39, 0.38), scale=3),   # warm grey-green fixture enamel
  'plate': mk('plate', (0.60, 0.62, 0.64), 0.42, 1.0, c2=(0.52, 0.54, 0.56), scale=30, grid='xz'),   # ground steel tooling plate, tapped holes at 50 mm
  'top':   mk('top', (0.20, 0.21, 0.22), 0.36, 0.95, c2=(0.30, 0.31, 0.32), scale=50, grid='xy'),   # ground cast-iron table top, holes at 50 mm
  'steel': mk('steel', (0.62, 0.64, 0.67), 0.30, 1.0, c2=(0.50, 0.52, 0.55), scale=40),
  'brass': mk('brass', (0.72, 0.48, 0.17), 0.28, 1.0, c2=(0.60, 0.40, 0.14), scale=25),
  'dark':  mk('dark', (0.035, 0.037, 0.04), 0.65, 0.0),
  'rubber': mk('rubber', (0.02, 0.02, 0.022), 0.8, 0.0),
  'red':   mk('red', (0.62, 0.05, 0.04), 0.4, 0.0),
}
def keep(ob, m): assign(ob, M[m]); KEEP.append(ob); return ob
def bx(name, c, size, m='paint', bevel=0.1, rot=None): return keep(box(name, c, size, None, bevel, rot=rot), m)
def cy(name, c, r, h, axis='y', m='steel', verts=32, bevel=0.03): return keep(cyl(name, c, r, h, axis, None, verts, bevel), m)
def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
def prism_yz(name, pts, x0, x1, m='paint', bevel=0.05):
    """Extrusion of a polygon given as (z, y) pairs (three units) from x0 to x1."""
    bm = bmesh.new(); vs = [bm.verts.new(P(x0, y, z)) for z, y in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); v2 = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(S * (x1 - x0), 0, 0), verts=v2); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    md = ob.modifiers.new('bev', 'BEVEL'); md.width = S * bevel; md.segments = 2; md.limit_method = 'ANGLE'
    return keep(ob, m)

# ---- the table: ground top, apron, four legs with levelling feet, a lower shelf and a drawer ----
YT = 7.6                                                 # top surface
bx('top', (3.0, YT - 0.35, 0), (16.0, 0.7, 6.4), 'top', 0.1)
bx('apron', (3.0, YT - 1.2, 0), (15.0, 1.0, 5.6), 'paint', 0.08)
for x in (-4.1, 10.1):
    for z in (-2.4, 2.4):
        bx('leg', (x, 3.35, z), (0.8, 6.0, 0.8), 'paint', 0.08)
        cy('foot', (x, 0.3, z), 0.55, 0.3, 'y', 'steel', 24, 0.05); cy('foot_screw', (x, 0.6, z), 0.16, 0.4, 'y', 'steel', 16, 0.0)
bx('shelf', (3.0, 2.2, 0), (14.4, 0.25, 5.0), 'paint', 0.05)
bx('rail_f', (3.0, 3.0, 2.4), (13.6, 0.3, 0.3), 'paint', 0.04); bx('rail_b', (3.0, 3.0, -2.4), (13.6, 0.3, 0.3), 'paint', 0.04)
bx('drawer', (3.0, YT - 1.2, 2.86), (4.2, 0.8, 0.12), 'steel', 0.04); bx('drawer_h', (3.0, YT - 1.2, 3.0), (1.6, 0.14, 0.14), 'steel', 0.04)
bx('plaque', (-1.0, YT - 1.2, 2.84), (1.6, 0.4, 0.06), 'brass', 0.02)
for x in (-0.4, 7.4): cy('lock', (x, YT - 1.2, 2.84), 0.16, 0.06, 'z', 'steel', 16, 0.01)

# ---- the upright tooling plate with its base and two gussets ----
bx('plate', (3.0, 12.3, -0.8), (13.2, 9.4, 0.8), 'plate', 0.07)
bx('plate_base', (3.0, YT + 0.3, -1.6), (13.2, 0.6, 2.4), 'paint', 0.07)
for x in (-2.4, 8.4): prism_yz('gusset', [(-2.8, YT + 0.6), (-1.2, YT + 0.6), (-1.2, 13.2), (-1.3, 13.2)], x - 0.2, x + 0.2, 'paint', 0.04)
for x in (-2.4, 3.0, 8.4):
    for z in (-2.2, -1.2): cy('base_bolt', (x - 0.8, YT + 0.62, z), 0.12, 0.1, 'y', 'steel', 6, 0.0); cy('base_bolt2', (x + 0.8, YT + 0.62, z), 0.12, 0.1, 'y', 'steel', 6, 0.0)
# datum edges: a machined brass strip along the top edge of the plate
bx('strip', (3.0, 16.95, -0.4), (13.2, 0.1, 0.1), 'brass', 0.02)

# ---- the two fixed pedestals carrying pins A (0, 9.5) and D (6, 9.5): a boss on the plate and a stepped neck ----
for x in (0.0, 6.0):
    cy('boss', (x, 9.5, -0.12), 0.62, 0.55, 'z', 'steel', 48, 0.05)
    cy('neck', (x, 9.5, 0.2), 0.34, 0.14, 'z', 'steel', 32, 0.02)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        cy('boss_bolt', (x + 0.47 * math.cos(a), 9.5 + 0.47 * math.sin(a), 0.18), 0.07, 0.1, 'z', 'dark', 6, 0.0)

# ---- fixture-shop props on the table: a toggle clamp, parallels, a dial gauge on a magnetic base, a steel rule ----
bx('tc_base', (8.8, YT + 0.1, 1.6), (1.6, 0.2, 1.0), 'steel', 0.04); bx('tc_post', (8.4, YT + 0.65, 1.6), (0.3, 0.9, 0.5), 'steel', 0.03)
bx('tc_arm', (9.0, YT + 1.15, 1.6), (1.4, 0.2, 0.4), 'steel', 0.03); bx('tc_lever', (9.5, YT + 1.55, 1.6), (0.2, 0.9, 0.3), 'red', 0.04, rot=(0, 0, 0.5))
cy('tc_grip', (9.9, YT + 1.95, 1.6), 0.18, 0.6, 'x', 'red', 16, 0.05)
bx('par_a', (5.0, YT + 0.2, 1.7), (2.2, 0.4, 0.5), 'steel', 0.03); bx('par_b', (5.0, YT + 0.5, 1.7), (1.8, 0.2, 0.5), 'steel', 0.03)
bx('dial_base', (-1.6, YT + 0.2, 1.4), (1.0, 0.4, 0.8), 'dark', 0.05); cy('dial_post', (-1.6, YT + 1.1, 1.4), 0.09, 1.6, 'y', 'steel', 16, 0.0)
cy('dial_face', (-1.6, YT + 1.95, 1.55), 0.5, 0.22, 'z', 'steel', 40, 0.04); cy('dial_ring', (-1.6, YT + 1.95, 1.7), 0.42, 0.04, 'z', 'brass', 40, 0.0)
bx('rule', (2.0, YT + 0.05, 2.5), (6.0, 0.1, 0.5), 'steel', 0.01)


# ---- join, unwrap into one atlas, bake albedo + ORM, export ----
for ob in KEEP: apply_mods(ob)
bpy.ops.object.select_all(action='DESELECT')
for ob in KEEP: ob.select_set(True)
bpy.context.view_layer.objects.active = KEEP[0]
bpy.ops.object.join()
body = bpy.context.active_object; body.name = 'frame'
bpy.ops.object.material_slot_remove_unused()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=1e-5)
bpy.ops.mesh.tris_convert_to_quads()
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003, area_weight=0.6)
bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=0.002)
bpy.ops.object.mode_set(mode='OBJECT')
print('mats', [m.name if m else None for m in body.data.materials], 'tris', sum(len(p.vertices) - 2 for p in body.data.polygons))
# light and AO bake environment: a flat ground under the machine so the base gets contact darkening
ground = box('ground', (3.0, -0.5, 0), (60, 1, 60), None); ground.hide_render = False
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
# export: geometry only, one mesh named frame
bpy.data.objects.remove(ground)
body.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'casting.glb'), export_format='GLB', use_selection=True, export_apply=True,
                          export_yup=True, export_materials='NONE', export_normals=True, export_texcoords=True, export_attributes=False)
print('TABLE DONE')
