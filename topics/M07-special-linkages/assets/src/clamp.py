"""Static base of the toggle clamp for the Plant visit, station 7 (Vehicle bay and fixture shop): a heavy bedplate with a raised pad, the two cheeks that carry the arm pivot D,
the two ears that carry the handle pivot A, cross webs, cap screws and anchor bolts, and the steel workpiece under the pad.
Original work of this repository, built from primitives and procedural materials only (no photograph, no downloaded model or texture, no generated image).
Writes casting.glb (one mesh named base, one UV atlas), casting-base.jpg (albedo) and casting-orm.jpg (R ambient occlusion,
G roughness, B metalness) for three.js MeshStandardMaterial. The handle, link, arm, pad and pins are NOT here: the scene builds them from the topic model's poses. The arm pivot D (0, 5.2), the scale K (0.06 units per model mm), the handle pivot A, the plate top (1.6) and the workpiece top (3.7) must equal CLAMP in ../../clampView.ts.
Run: PYTHONPATH=<bpy+numpy> python3 clamp.py <outdir> [atlas=1536] [samples=32]"""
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
  'paint': mk('paint', (0.075, 0.082, 0.095), 0.48, 0.1, c2=(0.10, 0.11, 0.125), scale=3),   # graphite enamel (the role colours blue, teal and violet stay for the moving parts)
  'zinc':  mk('zinc', (0.66, 0.69, 0.72), 0.38, 0.9, c2=(0.56, 0.59, 0.62), scale=30),   # zinc-plated cheeks and ears
  'alu':   mk('alu', (0.78, 0.80, 0.82), 0.36, 1.0, c2=(0.70, 0.72, 0.75), scale=60, bump=0.05),   # machined aluminium workpiece
  'iron':  mk('iron', (0.22, 0.23, 0.25), 0.55, 0.7, c2=(0.30, 0.31, 0.33), scale=40, bump=0.1),   # cast iron
  'steel': mk('steel', (0.62, 0.64, 0.67), 0.30, 1.0, c2=(0.50, 0.52, 0.55), scale=40),
  'brass': mk('brass', (0.72, 0.48, 0.17), 0.28, 1.0, c2=(0.60, 0.40, 0.14), scale=25),
  'dark':  mk('dark', (0.035, 0.037, 0.04), 0.65, 0.0),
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

K = 0.06; DX, DY = 0.0, 5.2                # scene units per model millimetre, and the arm pivot D (equal to CLAMP in clampView.ts)
PLATE_Y = DY - 60 * K                     # top face of the raised pad: 60 mm below D
WORK_TOP = DY - 25 * K                    # top of the workpiece: 25 mm below the arm line, where the pad stands at the dead centre
G = lambda x_mm, y_mm: (DX + x_mm * K, DY + y_mm * K)   # model mm (D at the origin) to scene (x, y)
AXM, AYM = 83.0, 20.0                     # handle pivot A in model mm

# ---- the bedplate: a heavy slab with a raised ground pad, a brass plate and anchor bolts ----
bx('bed', (1.6, 0.5, 0.0), (23.4, 1.0, 8.4), 'iron', 0.1)
bx('pad', (1.6, 1.3, 0.0), (22.2, 0.6, 7.0), 'paint', 0.06)
bx('plaque', (5.5, 0.5, 4.23), (3.6, 0.5, 0.06), 'brass', 0.02)
for k in range(9):
    for sz in (-1, 1): cy('anchor', (-8.4 + k * 2.55, 1.05, sz * 3.75), 0.17, 0.2, 'y', 'steel', 6, 0.0)

# ---- the cheeks that carry the arm pivot D: two plates (|z| 6.5 to 11.5 mm), zinc, with a cross web and cap screws ----
def cheek(cx_mm, cy_mm, z0, z1, half_w=28.0, top_r=16.0):
    """A plate rising from the pad (y = -60 mm) to a rounded top around the pivot at (cx, cy), mm; z0 and z1 are in mm."""
    ring = [(cx_mm + top_r * math.cos(math.radians(a_)), cy_mm + top_r * math.sin(math.radians(a_))) for a_ in range(-30, 211, 15)]
    poly = [(cx_mm - half_w, -60), (cx_mm + half_w, -60), (cx_mm + half_w * 0.62, -30)] + ring + [(cx_mm - half_w * 0.62, -30)]
    return prism_xy('cheek', [G(*p) for p in poly], z0 * K, z1 * K, 'zinc')
for sz in (-1, 1):
    z0, z1 = sorted((sz * 6.5, sz * 11.5)); cheek(0.0, 0.0, z0, z1)
bx('d_web', G(0.0, -50.0) + (0.0,), (56 * K, 20 * K, 23.0 * K), 'zinc', 0.04)
for sz in (-1, 1):
    for sx in (-1, 1): cy('d_screw', (G(sx * 17.0, -52.0)[0], G(sx * 17.0, -52.0)[1], sz * 12.5 * K), 0.17, 0.1, 'z', 'steel', 6, 0.0)

# ---- the ears that carry the handle pivot A: two plates (|z| 26 to 31 mm), zinc, with a cross web ----
for sz in (-1, 1):
    z0, z1 = sorted((sz * 26.0, sz * 31.0)); cheek(AXM, AYM, z0, z1, half_w=30.0, top_r=15.0)
bx('a_web', G(AXM, -50.0) + (0.0,), (60 * K, 20 * K, 62.0 * K), 'zinc', 0.04)
for sz in (-1, 1):
    for sx in (-1, 1): cy('a_screw', (G(AXM + sx * 19.0, -52.0)[0], G(AXM + sx * 19.0, -52.0)[1], sz * 31.8 * K), 0.17, 0.1, 'z', 'steel', 6, 0.0)

# ---- the workpiece under the pad: a machined aluminium block with two drilled holes and a cut-away corner ----
bx('work', G(-102.5, -42.5) + (0.0,), (95 * K, 35 * K, 64 * K), 'alu', 0.07)
for hx in (-128.0, -80.0):
    cy('work_hole', (G(hx, -25.0)[0], WORK_TOP + 0.002, 0.0), 0.34, 0.02, 'y', 'dark', 24, 0.0)
bx('work_step', G(-150.0 + 6.0, -25.0 + 0.0) + (-1.5,), (12 * K, 1.0 * K, 14 * K), 'dark', 0.0)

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
