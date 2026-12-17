"""Static base of the wiper design station for the Plant visit, station 8 (Design office): a drafting table with a tilted drawing board, a sheet of paper, masking tape,
a steel rule and a pencil. The squared grid, the blade, arm, peg and every line are NOT here: the scene builds them from the topic model (geometry.ts).
Original work of this repository, built from primitives and procedural materials only (no photograph, no downloaded model or texture, no generated image).
Writes casting.glb (one mesh named base, one UV atlas), casting-base.jpg (albedo) and casting-orm.jpg (R ambient occlusion, G roughness, B metalness) for three.js MeshStandardMaterial.
The board tilt, its middle (BOARD_POS), the scale K (0.06 units per drawing mm) and the paper (130 x 110 mm, middle at y = 5 mm, top at height 0) equal BOARD in pivotView.ts.
Run: PYTHONPATH=<bpy+numpy> python3 board.py <outdir> [atlas=1536] [samples=32]"""
import sys, os, math, bpy, bmesh, mathutils
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'M05-quick-return-mechanisms', 'assets', 'src'))  # shared helpers
from common import *
import numpy as np

out = sys.argv[1]; ATLAS = int(sys.argv[2]) if len(sys.argv) > 2 else 1536; SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 32
sc = reset()
KEEP = []

def mk(name, color, rough, metal, c2=None, scale=8, bump=0.0):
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
    return m
M = {
  'wood':  mk('wood', (0.60, 0.42, 0.24), 0.55, 0.0, c2=(0.52, 0.35, 0.18), scale=18, bump=0.08),   # the drawing board and the table top
  'dwood': mk('dwood', (0.30, 0.20, 0.11), 0.5, 0.0, c2=(0.24, 0.15, 0.08), scale=22, bump=0.08),  # the pencil ledge
  'paper': mk('paper', (0.93, 0.92, 0.88), 0.9, 0.0),                                                # drawing paper
  'tape':  mk('tape', (0.88, 0.82, 0.62), 0.7, 0.0),                                                 # masking tape at the corners
  'alu':   mk('alu', (0.78, 0.80, 0.82), 0.36, 1.0, c2=(0.70, 0.72, 0.75), scale=60, bump=0.05),   # the steel rule
  'ink':   mk('ink', (0.05, 0.05, 0.07), 0.6, 0.0),                                                  # scale marks
  'frame': mk('frame', (0.16, 0.18, 0.20), 0.5, 0.3, c2=(0.20, 0.22, 0.25), scale=6),               # the table frame
  'brass': mk('brass', (0.72, 0.48, 0.17), 0.28, 1.0, c2=(0.60, 0.40, 0.14), scale=25),
  'yellow': mk('yellow', (0.85, 0.65, 0.08), 0.5, 0.0),
}
def keep(ob, m): assign(ob, M[m]); KEEP.append(ob); return ob
def bx(name, c, size, m='paint', bevel=0.1, rot=None): return keep(box(name, c, size, None, bevel, rot=rot), m)
def cy(name, c, r, h, axis='y', m='steel', verts=32, bevel=0.03): return keep(cyl(name, c, r, h, axis, None, verts, bevel), m)
def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
def prism_xy(name, pts, z0, z1, m='paint'):
    """Extrusion of a polygon given as (x, y) pairs (three units) from depth z0 to depth z1 (z toward the viewer)."""
    bm = bmesh.new(); vs = [bm.verts.new(P(x, y, z0)) for x, y in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); v2 = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, -S * (z1 - z0), 0), verts=v2); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    ob.data.materials.append(M[m]); KEEP.append(ob)
    return ob
def ring_z(name, c, R, r, m='iron'):
    """A round rim (torus) about the z axis, major radius R, tube radius r (three units)."""
    bpy.ops.mesh.primitive_torus_add(location=P(*c), rotation=(math.pi / 2, 0, 0), major_radius=S * R, minor_radius=S * r, major_segments=96, minor_segments=10)
    return keep(bpy.context.active_object, m)

K = 0.06                                   # scene units per drawing millimetre (equal to BOARD.k in pivotView.ts)
TILT = math.radians(40); BOARD_POS = (0.0, 6.8, 0.0)   # equal to BOARD.tilt and BOARD.pos
BOARD_PARTS = []
def bb(name, c_mm, size_mm, m, bevel=0.0, rot=None):
    """A box in the board's own frame: c_mm = (x, y up the board, height off the paper), size_mm = (along x, along y, thick), in drawing mm."""
    ob = box(name, (c_mm[0] * K, c_mm[2] * K, -c_mm[1] * K), (size_mm[0] * K, size_mm[2] * K, size_mm[1] * K), None, bevel, rot=rot); assign(ob, M[m]); BOARD_PARTS.append(ob); return ob

# ---- the drawing board (board frame): a slab with a pencil ledge, the sheet of paper, masking tape at the corners, a steel rule with marks, a pencil ----
bb('slab', (0, 0, -6.0), (166, 150, 11), 'wood', 0.12)
bb('ledge', (0, -80, -3.0), (166, 9, 14), 'dwood', 0.1)
bb('ledge_brass', (0, -75.4, 1.2), (166, 1.4, 1.4), 'brass', 0.02)
bb('paper', (0, 5, -0.25), (130, 110, 0.5), 'paper', 0.0)
for sx in (-1, 1):
    for sy in (-1, 1): bb('tape', (sx * 62, 5 + sy * 52, 0.2), (16, 6, 0.5), 'tape', 0.0, rot=(0, 0, math.radians(45) * sx * sy))
bb('rule', (0, -64, 0.8), (150, 11, 1.6), 'alu', 0.02)
for i in range(-14, 15): bb('tick', (i * 5.0, -64 + 3.0, 1.65), (0.5, 4.0 if i % 2 == 0 else 2.4, 0.2), 'ink', 0.0)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=S * K * 2.2, depth=S * K * 90, location=P(-10 * K, 2.4 * K, 55 * K), rotation=(0, math.pi / 2, 0))   # board frame (-10, -55, 2.4 mm): P takes (x, height, -y)
pen = bpy.context.active_object; pen.name = 'pencil'; assign(pen, M['yellow']); BOARD_PARTS.append(pen)
# the board has to be joined and turned as one piece about the origin, then stood at BOARD_POS
for ob in BOARD_PARTS: apply_mods(ob)
bpy.ops.object.select_all(action='DESELECT')
for ob in BOARD_PARTS: ob.select_set(True)
bpy.context.view_layer.objects.active = BOARD_PARTS[0]
bpy.ops.object.join()
bd = bpy.context.active_object; bd.name = 'board'
bpy.context.scene.cursor.location = (0, 0, 0); bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bd.rotation_euler = (TILT, 0, 0); bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)   # +x rotation lifts the far (+y) edge: the board leans back
bd.location = P(*BOARD_POS); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
KEEP.append(bd)

# ---- the table the board stands on (scene frame): a top, four legs, a lower shelf and two struts that prop the board ----
def rod(name, a, b, r, m='frame'):
    A = mathutils.Vector(P(*a)); B = mathutils.Vector(P(*b)); d = B - A
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=S * r, depth=d.length, location=(A + B) / 2)
    ob = bpy.context.active_object; ob.name = name; ob.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); assign(ob, M[m]); KEEP.append(ob); return ob
bx('table_top', (0.0, 3.4, -0.3), (12.6, 0.4, 9.6), 'wood', 0.08)
bx('table_apron', (0.0, 3.0, -0.3), (12.0, 0.5, 9.0), 'frame', 0.06)
for sx in (-1, 1):
    for sz in (-1, 1): bx('leg', (sx * 5.9, 1.6, -0.3 + sz * 4.2), (0.45, 3.2, 0.45), 'frame', 0.05)
bx('shelf', (0.0, 1.0, -0.3), (11.4, 0.25, 8.4), 'wood', 0.05)
for sx in (-1, 1):
    # a strut from the table's far edge (z = -4.6, y = 3.6) up to the board's underside near its top (board frame y = +50 mm, h = -11 mm)
    yb, hb = 50.0 * K, -11.0 * K
    pt = (sx * 3.4, BOARD_POS[1] + yb * math.sin(TILT) + hb * math.cos(TILT), -(yb * math.cos(TILT) - hb * math.sin(TILT)))   # three frame: z = -(Blender y)
    rod('strut', (sx * 3.4, 3.6, -4.5), pt, 0.12)

# ---- join, unwrap into one atlas, bake albedo + ORM, export ----
for ob in KEEP: apply_mods(ob)
bpy.ops.object.select_all(action='DESELECT')
for ob in KEEP: ob.select_set(True)
bpy.context.view_layer.objects.active = KEEP[0]
bpy.ops.object.join()
body = bpy.context.active_object; body.name = 'base'
bpy.ops.object.material_slot_remove_unused()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=1e-5)
bpy.ops.mesh.tris_convert_to_quads()
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003, area_weight=0.6)
bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=0.002)
bpy.ops.object.mode_set(mode='OBJECT')
print('mats', [m.name if m else None for m in body.data.materials], 'tris', sum(len(p.vertices) - 2 for p in body.data.polygons))
# light and AO bake environment: a flat ground under the machine so the base gets contact darkening
ground = box('ground', (-0.2, -0.5, 0), (60, 1, 60), None); ground.hide_render = False
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = False
def new_image(name, color_space='sRGB'):
    im = bpy.data.images.new(name, ATLAS, ATLAS, alpha=False, float_buffer=False); im.colorspace_settings.name = color_space; return im
def bake(btype, im, **kw):
    for m in body.data.materials:
        n = m.node_tree.nodes; t = n.new('ShaderNodeTexImage'); t.image = im; t.name = 'bake_target'
        for x in n: x.select = False
        t.select = True; n.active = t
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = body; body.select_set(True)
    bpy.ops.object.bake(type=btype, margin=6, margin_type='EXTEND', use_clear=True, **kw)
    for m in body.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['bake_target'])
px = lambda im: np.array(im.pixels[:], dtype=np.float32).reshape(ATLAS, ATLAS, 4)
METAL = {m.name: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value for m in body.data.materials}
for m in body.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.0   # Cycles diffuse colour of a metal is black: bake the base colour as if dielectric
alb = new_image('albedo'); bake('DIFFUSE', alb, pass_filter={'COLOR'}); A = px(alb)
for m in body.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = METAL[m.name]
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.light_settings.distance = 0.35; sc.world.light_settings.ao_factor = 1.0   # contact-scale occlusion (35 cm)
ao_im = new_image('ao', 'Non-Color'); sc.cycles.samples = SAMPLES
bake('AO', ao_im); AO = px(ao_im)
ro_im = new_image('rough', 'Non-Color'); bake('ROUGHNESS', ro_im); RO = px(ro_im)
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
bpy.data.objects.remove(ground)
body.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'casting.glb'), export_format='GLB', use_selection=True, export_apply=True,
                          export_yup=True, export_materials='NONE', export_normals=True, export_texcoords=True, export_attributes=False)
print('CLAMP DONE')

