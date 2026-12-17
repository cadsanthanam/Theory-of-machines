"""Static beam engine for the Plant visit, station 3 (Locomotive shed and beam engine house): a cast bedplate, the samson post (the column that carries the
beam pivot D), the round crank housing plate behind the crank with its rim bolts, and the crank shaft bearing at O.
Original work of this repository, built from primitives and procedural materials only (no photograph, no downloaded model or texture, no generated image).
Writes casting.glb (one mesh named frame, one UV atlas), casting-base.jpg (albedo) and casting-orm.jpg (R ambient occlusion,
G roughness, B metalness) for three.js MeshStandardMaterial. The crank arm, rod, beam, counterweight and their pins are NOT here: the scene builds them from
the topic model's poses. The beam pivot D (0, 13.8) and the crank shaft O (5.353, 7.855) must equal BEAM in ../../beamView.ts.
Run: PYTHONPATH=<bpy+numpy> python3 beam.py <outdir> [atlas=1536] [samples=32]"""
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
  'paint': mk('paint', (0.30, 0.09, 0.07), 0.5, 0.0, c2=(0.36, 0.12, 0.09), scale=3),   # oxide-red enamel (the role colours blue, teal and violet stay for the moving links)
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

DX, DY = 0.0, 13.8                       # beam pivot D
OX, OY = 5.353, 7.855                    # crank shaft O (D + 8 units along the frame line turned 132 degrees)
RH = 6.9                                 # crank housing plate radius

# ---- the bedplate: a heavy slab with a raised pad and a name plate ----
bx('bed', (3.6, 0.5, -0.2), (19.0, 1.0, 4.6), 'iron', 0.1)
bx('pad', (3.6, 1.1, -0.2), (18.0, 0.3, 4.0), 'paint', 0.06)
bx('plaque', (3.6, 0.5, 2.12), (3.4, 0.5, 0.06), 'brass', 0.02)
for k in range(9): cy('anchor', (-4.8 + k * 2.1, 1.35, 1.7), 0.17, 0.2, 'y', 'steel', 6, 0.0)

# ---- the samson post: a tapered column behind the beam, a base flange, buttress ribs, and the pivot housing ----
prism_xy('post', [(-2.5, 1.2), (2.5, 1.2), (1.2, 13.1), (-1.2, 13.1)], -1.55, -0.95, 'paint')
bx('post_flange', (0.0, 1.5, -1.25), (6.4, 0.6, 1.9), 'paint', 0.06)
for sx in (-1, 1): prism_xy('rib', [(sx * 0.4, 1.2), (sx * 3.4, 1.2), (sx * 0.4, 7.4)], -1.55, -1.25, 'paint')
bx('post_cap', (0.0, 13.4, -1.25), (2.8, 0.5, 1.0), 'iron', 0.08)
cy('pivot_boss', (DX, DY, -0.95), 1.25, 0.5, 'z', 'iron', 48, 0.05)
cy('pivot_collar', (DX, DY, -0.55), 0.75, 0.3, 'z', 'steel', 40, 0.03)
for k in range(6):
    a = k * math.pi / 3
    cy('pivot_bolt', (DX + 1.0 * math.cos(a), DY + 1.0 * math.sin(a), -0.68), 0.09, 0.1, 'z', 'dark', 6, 0.0)

# ---- the crank housing: a round plate with a bolted rim, a main bearing boss, and two stout feet ----
cy('plate', (OX, OY, -0.95), RH, 0.3, 'z', 'iron', 96, 0.04)
ring_z('rim', (OX, OY, -0.72), RH - 0.15, 0.2)
ring_z('groove', (OX, OY, -0.78), 5.6, 0.07, 'dark')
for k in range(20):
    a = k * 2 * math.pi / 20
    cy('rim_bolt', (OX + (RH - 0.15) * math.cos(a), OY + (RH - 0.15) * math.sin(a), -0.5), 0.14, 0.12, 'z', 'steel', 6, 0.0)
cy('boss', (OX, OY, -0.62), 1.2, 0.4, 'z', 'iron', 48, 0.05); cy('bearing', (OX, OY, -0.4), 0.7, 0.1, 'z', 'steel', 40, 0.02)
for k in range(6):
    a = k * math.pi / 3
    cy('boss_bolt', (OX + 0.95 * math.cos(a), OY + 0.95 * math.sin(a), -0.4), 0.08, 0.1, 'z', 'dark', 6, 0.0)
for dx in (-2.6, 2.6): bx('foot', (OX + dx, 1.9, -0.95), (1.6, 1.8, 0.7), 'paint', 0.06)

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
print('BEAM DONE')
