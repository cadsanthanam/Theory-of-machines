"""Static engine for the Plant visit, station 4 (Engine and pump house): a cast pedestal, the open crankcase (back wall, flange, main bearing boss),
the cylinder as a half shell cut away toward the viewer with its cooling fins, the cylinder head with a spark plug and an exhaust stub.
Original work of this repository, built from primitives and procedural materials only (no photograph, no downloaded model or texture, no generated image).
Writes casting.glb (one mesh named frame, one UV atlas), casting-base.jpg (albedo) and casting-orm.jpg (R ambient occlusion,
G roughness, B metalness) for three.js MeshStandardMaterial. The crank with its flywheel, the connecting rod, the piston and its pin are NOT here:
the scene builds them from the topic model's poses. The crank pivot O (-4.2, 10.0), the bore (radius 1.1) and the head face must equal ENGINE in ../../engineView.ts.
Run: PYTHONPATH=<bpy+numpy> python3 engine.py <outdir> [atlas=1536] [samples=32]"""
import sys, os, math, bpy, bmesh, mathutils
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', '..', '..', 'topics', 'M05-quick-return-mechanisms', 'assets', 'src'))  # shared helpers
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
  'paint': mk('paint', (0.10, 0.28, 0.30), 0.5, 0.0, c2=(0.14, 0.34, 0.36), scale=3),   # dark teal engine enamel
  'iron':  mk('iron', (0.22, 0.23, 0.25), 0.55, 0.7, c2=(0.30, 0.31, 0.33), scale=40, bump=0.1),   # cast iron
  'cut':   mk('cut', (0.78, 0.07, 0.05), 0.4, 0.0),                 # red cutaway section faces
  'steel': mk('steel', (0.62, 0.64, 0.67), 0.30, 1.0, c2=(0.50, 0.52, 0.55), scale=40),
  'brass': mk('brass', (0.72, 0.48, 0.17), 0.28, 1.0, c2=(0.60, 0.40, 0.14), scale=25),
  'dark':  mk('dark', (0.035, 0.037, 0.04), 0.65, 0.0),
  'ceramic': mk('ceramic', (0.86, 0.84, 0.78), 0.3, 0.0),
}
def keep(ob, m): assign(ob, M[m]); KEEP.append(ob); return ob
def bx(name, c, size, m='paint', bevel=0.1, rot=None): return keep(box(name, c, size, None, bevel, rot=rot), m)
def cy(name, c, r, h, axis='y', m='steel', verts=32, bevel=0.03): return keep(cyl(name, c, r, h, axis, None, verts, bevel), m)
def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
def prism_yz(name, pts, x0, x1, m='iron', bevel=0.0):
    """Extrusion of a polygon given as (z, y) pairs (three units) from x0 to x1. Faces that look toward the viewer (+z) take the cutaway colour."""
    bm = bmesh.new(); vs = [bm.verts.new(P(x0, y, z)) for z, y in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); v2 = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(S * (x1 - x0), 0, 0), verts=v2); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    ob.data.materials.append(M[m]); ob.data.materials.append(M['cut'])
    for p in ob.data.polygons:
        if p.normal.y < -0.9 and all(abs(ob.data.vertices[v].co.y) < 1e-4 for v in p.vertices): p.material_index = 1   # only the faces on the cutting plane z = 0 (Blender y = 0) that look toward the viewer
    KEEP.append(ob)
    return ob
def half_ring(name, yc, R, r, x0, x1, m='iron', n=28):
    """A half annulus about the axis (z = 0, y = yc), the back half (z < 0), extruded along x."""
    outer = [(R * math.cos(math.radians(a)), yc + R * math.sin(math.radians(a))) for a in [90 + 180 * k / n for k in range(n + 1)]]
    inner = [(r * math.cos(math.radians(a)), yc + r * math.sin(math.radians(a))) for a in [270 - 180 * k / n for k in range(n + 1)]]
    return prism_yz(name, outer + inner, x0, x1, m)


OX, OY, DECK = -4.2, 10.0, 6.45          # crank pivot (matches ENGINE in engineView.ts) and the top of the pedestal deck
BORE, WALL = 1.1, 1.55                   # cylinder bore radius and outer radius
HEAD = 10.45                             # head face, from O

# ---- the pedestal: a fabricated stand with a deck, four legs, a drip tray and a shelf ----
bx('deck', (OX + 4.1, DECK - 0.25, 0), (15.8, 0.5, 3.6), 'paint', 0.08)
bx('base', (OX + 4.1, 0.25, 0), (16.6, 0.5, 4.0), 'paint', 0.08)
for x in (OX - 3.2, OX + 11.4):
    for z in (-1.4, 1.4): bx('leg', (x, 3.2, z), (0.9, 5.7, 0.8), 'paint', 0.08)
bx('shelf', (OX + 4.1, 2.4, 0), (14.6, 0.25, 3.0), 'paint', 0.05)
bx('rail_f', (OX + 4.1, 4.4, 1.4), (14.6, 0.3, 0.3), 'paint', 0.04); bx('rail_b', (OX + 4.1, 4.4, -1.4), (14.6, 0.3, 0.3), 'paint', 0.04)
bx('tray', (OX + 4.1, 2.7, 0), (12.0, 0.4, 2.4), 'dark', 0.08)
bx('plaque', (OX + 1.0, DECK - 0.25, 1.82), (1.8, 0.35, 0.06), 'brass', 0.02)

# ---- the open crankcase: back wall, flange rim, main bearing boss and a filler cap ----
bx('wall', (OX, OY, -0.95), (7.4, 7.4, 0.3), 'iron', 0.12)
bx('rim_t', (OX, OY + 3.55, -0.65), (7.4, 0.3, 0.5), 'iron', 0.04); bx('rim_b', (OX, OY - 3.55, -0.65), (7.4, 0.3, 0.5), 'iron', 0.04)
bx('rim_l', (OX - 3.55, OY, -0.65), (0.3, 7.4, 0.5), 'iron', 0.04)
bx('rim_r1', (OX + 3.55, OY + 2.65, -0.65), (0.3, 2.2, 0.5), 'iron', 0.04); bx('rim_r2', (OX + 3.55, OY - 2.65, -0.65), (0.3, 2.2, 0.5), 'iron', 0.04)
for k in range(7):
    cy('bolt_t', (OX - 3.0 + k, OY + 3.55, -0.36), 0.13, 0.14, 'z', 'steel', 6, 0.0); cy('bolt_b', (OX - 3.0 + k, OY - 3.55, -0.36), 0.13, 0.14, 'z', 'steel', 6, 0.0)
for k in range(6):
    cy('bolt_l', (OX - 3.55, OY - 2.5 + k, -0.36), 0.13, 0.14, 'z', 'steel', 6, 0.0)
cy('boss', (OX, OY, -0.62), 0.95, 0.4, 'z', 'iron', 48, 0.05); cy('bearing', (OX, OY, -0.4), 0.55, 0.1, 'z', 'steel', 40, 0.02)
for k in range(6):
    a = k * math.pi / 3
    cy('boss_bolt', (OX + 0.75 * math.cos(a), OY + 0.75 * math.sin(a), -0.4), 0.07, 0.1, 'z', 'dark', 6, 0.0)
cy('filler', (OX + 1.4, OY + 3.85, -0.65), 0.3, 0.5, 'y', 'brass', 24, 0.04); cy('filler_cap', (OX + 1.4, OY + 4.15, -0.65), 0.38, 0.12, 'y', 'brass', 24, 0.03)
cy('drain', (OX - 1.5, OY - 3.75, -0.65), 0.2, 0.3, 'y', 'steel', 6, 0.0)
# main bearing cap at the back wall (the shaft itself belongs to the live crank)

# ---- the cylinder: a half shell open toward the viewer, a foot flange, cooling fins, saddles and the head ----
half_ring('cyl', OY, WALL, BORE, OX + 3.4, OX + HEAD + 0.05, 'iron')
half_ring('foot', OY, 2.05, BORE, OX + 3.4, OX + 3.85, 'iron')
for k in range(11): half_ring('fin', OY, 2.25, WALL - 0.02, OX + 5.2 + k * 0.5, OX + 5.2 + k * 0.5 + 0.17, 'iron')
half_ring('collar', OY, 2.05, BORE, OX + HEAD - 0.4, OX + HEAD + 0.05, 'iron')
for x in (OX + 5.0, OX + 9.4):
    bx('saddle', (x, (DECK + OY - WALL) / 2, -0.55), (1.3, OY - WALL - DECK, 1.6), 'paint', 0.06)
bx('head', (OX + HEAD + 0.55, OY, 0), (1.1, 4.0, 3.6), 'iron', 0.12)
for sx in (-1, 1):
    for sy in (-1, 1): cy('stud', (OX + HEAD + 1.15, OY + sy * 1.55, sx * 1.4), 0.17, 0.25, 'x', 'steel', 6, 0.0)
cy('plug_body', (OX + HEAD + 0.55, OY + 2.55, 0), 0.26, 1.1, 'y', 'steel', 6, 0.0); cy('plug_cer', (OX + HEAD + 0.55, OY + 3.4, 0), 0.2, 0.9, 'y', 'ceramic', 24, 0.0); cy('plug_top', (OX + HEAD + 0.55, OY + 3.95, 0), 0.1, 0.25, 'y', 'brass', 12, 0.0)
cy('exhaust', (OX + HEAD + 1.5, OY - 0.6, 0), 0.38, 1.6, 'x', 'iron', 32, 0.04); cy('exhaust_fl', (OX + HEAD + 1.2, OY - 0.6, 0), 0.6, 0.15, 'x', 'steel', 32, 0.02)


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
print('ENGINE DONE')
