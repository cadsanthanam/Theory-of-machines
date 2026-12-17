"""Fixture bay for the Plant visit, station 2: renders the backdrop plate (the room seen by the fixed station camera) and a small
equirectangular lighting map from the table position. Same building, windows and sun as the shaper room (assets/src/room.py of M05),
so the plant reads as one place. Original work of this repository, built from primitives and
procedural materials only (no photograph, no downloaded model or texture, no AI-generated image).
Run: PYTHONPATH=<bpy> python3 room.py <outdir> [scale=1.0] [samples=128]"""
import sys, math, random, bpy, mathutils
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'M05-quick-return-mechanisms', 'assets', 'src'))  # shared helpers
from common import *

out = sys.argv[1]; scale = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; samples = int(sys.argv[3]) if len(sys.argv) > 3 else 128
random.seed(7)
sc = reset()

# ---- the station camera (shared with src/shared/plant view constants) ----
EYE = (7.0, 12.9, 36.0); TARGET = (5.4, 10.8, 0.0); H_HALF_TAN = 0.42  # tan of half the horizontal field of view
PLATE_ASPECT = 1.2

# ---- materials ----
W = {}
W['floor'] = mat('floor', (0.30, 0.31, 0.32), 0.26); noise_color(W['floor'], (0.20, 0.21, 0.22), (0.38, 0.39, 0.40), 5, 12); bump_noise(W['floor'], 300, 0.12)
W['floor'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.6
W['paint_w'] = mat('wall_white', (0.80, 0.79, 0.76), 0.85)
def brick(m, c1, c2, mortar, scale=4.0):
    t = m.node_tree; n = t.nodes; l = t.links
    tc = n.new('ShaderNodeTexCoord'); br = n.new('ShaderNodeTexBrick'); br.offset = 0.5; br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = 0.012
    br.inputs['Brick Width'].default_value = 0.5; br.inputs['Row Height'].default_value = 0.17
    br.inputs['Color1'].default_value = (*c1, 1); br.inputs['Color2'].default_value = (*c2, 1); br.inputs['Mortar'].default_value = (*mortar, 1)
    l.new(tc.outputs['Object'], br.inputs['Vector']); l.new(br.outputs['Color'], n['Principled BSDF'].inputs['Base Color'])
    bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.35; bm.inputs['Distance'].default_value = 0.004
    l.new(br.outputs['Fac'], bm.inputs['Height']); l.new(bm.outputs['Normal'], n['Principled BSDF'].inputs['Normal'])
brick(W['paint_w'], (0.80, 0.79, 0.76), (0.70, 0.69, 0.66), (0.52, 0.51, 0.49), 1.0)
W['dado'] = mat('dado', (0.46, 0.52, 0.56), 0.7); noise_color(W['dado'], (0.40, 0.46, 0.50), (0.54, 0.60, 0.64), 14, 6)
W['rail'] = mat('rail', (0.62, 0.66, 0.70), 0.6)
W['frame'] = mat('frame', (0.16, 0.18, 0.20), 0.5, 0.3)
W['steel'] = mat('steel', (0.72, 0.74, 0.77), 0.32, 1.0)
W['dark'] = mat('dark', (0.06, 0.06, 0.07), 0.6)
W['wood'] = mat('wood', (0.60, 0.42, 0.24), 0.55); noise_color(W['wood'], (0.50, 0.33, 0.17), (0.68, 0.50, 0.30), 30, 3)
W['peg'] = mat('peg', (0.78, 0.74, 0.66), 0.8)
W['cab'] = mat('cabinet', (0.62, 0.67, 0.70), 0.45, 0.3)
W['mach2'] = mat('mach2', (0.10, 0.22, 0.20), 0.45, 0.2)
W['box_g'] = mat('boxg', (0.47, 0.50, 0.53), 0.5, 0.2)
W['red'] = mat('red', (0.75, 0.06, 0.05), 0.35)
W['yellow'] = mat('yellow', (0.85, 0.65, 0.08), 0.6)
W['green'] = mat('green', (0.04, 0.45, 0.22), 0.5)
W['conduit'] = mat('conduit', (0.55, 0.57, 0.60), 0.35, 0.8)
W['line'] = mat('safety', (0.80, 0.66, 0.16), 0.55)
W['cardboard'] = mat('cardboard', (0.55, 0.42, 0.27), 0.85)

fl = W['floor'].node_tree; st = fl.nodes.new('ShaderNodeTexNoise'); st.inputs['Scale'].default_value = 1.2; st.inputs['Detail'].default_value = 3
sc2 = fl.nodes.new('ShaderNodeTexCoord'); fl.links.new(sc2.outputs['Object'], st.inputs['Vector'])
cr = fl.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.52; cr.color_ramp.elements[1].position = 0.62; cr.color_ramp.elements[0].color = (0.65, 0.65, 0.65, 1); cr.color_ramp.elements[1].color = (1, 1, 1, 1)
fl.links.new(st.outputs['Fac'], cr.inputs['Fac'])
mx = fl.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
fl.links.new(fl.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_socket, mx.inputs[6]); fl.links.new(cr.outputs['Color'], mx.inputs[7]); fl.links.new(mx.outputs[2], fl.nodes['Principled BSDF'].inputs['Base Color'])
# ---- shell: floor, back wall (z = -22), left wall (x = -11) with window openings ----
floor = box('floor', (0, -0.5, -5), (60, 1, 70), W['floor'])
back = box('back', (6, 8, -22.5), (60, 20, 1), W['paint_w'])
left = box('left', (-11.5, 8, -5), (1, 20, 70), W['paint_w'])
# bright openings in the left wall (outside is the sky; frames and mullions cast the shadows on the floor)
def opening(wall, c, size, depth=1.6):
    cutter = box('cut', c, size, None)
    md = wall.modifiers.new('bool', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = cutter; md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = wall; bpy.ops.object.modifier_apply(modifier='bool'); bpy.data.objects.remove(cutter)
for z0 in (-17, -8, 1):
    opening(left, (-11.5, 10.4, z0), (2, 8.6, 6.2))
    for dz in (-3.1, 0, 3.1):       # steel frame: verticals and horizontals
        box('mull', (-11.2, 10.4, z0 + dz), (0.5, 8.8, 0.35), W['frame'])
    for dy in (6.1, 8.1, 10.4, 12.7, 14.7):
        box('tran', (-11.2, dy, z0), (0.5, 0.35, 6.4), W['frame'])
    box('sill', (-10.7, 6.0, z0), (1.4, 0.35, 6.6), W['rail'])
# a skirting/dado: painted lower wall in grey, with a light rail on top (as in a school workshop)
box('dado_back', (6, 4.5, -21.9), (60, 9.0, 0.3), W['dado']); box('rail_back', (6, 9.2, -21.8), (60, 0.5, 0.5), W['rail'])
box('dado_left', (-10.9, 4.5, -5), (0.3, 9.0, 70), W['dado']); box('rail_left', (-10.8, 9.2, -5), (0.5, 0.5, 70), W['rail'])
ceiling = box('ceiling', (6, 21, -5), (60, 1, 70), emission('ceilingE', (1.0, 0.98, 0.94), 2.6))
for z0 in (-18, -4, 10, 24):
    box('beam', (6, 19.4, z0), (60, 1.4, 0.9), W['frame'])
for z0 in (-12, 3, 17):
    for x0 in (-2, 10):
        box('fixture', (x0, 18.5, z0), (0.5, 0.2, 9.0), W['frame']); box('tube', (x0, 18.35, z0), (0.3, 0.08, 8.6), emission('tubeE', (1.0, 0.97, 0.9), 30.0))
# columns and ceiling beams give depth
for z0 in (-22,):
    box('col', (14.5, 10, z0 + 0.9), (1.4, 20, 1.8), W['paint_w']); box('colb', (14.5, 2.5, z0 + 1.2), (1.5, 5, 2.4), W['dado'])
# floor: expansion joints and a worn safety line around the machine bay
for x0 in range(-10, 30, 14): box('joint', (x0 + 3, 0.01, -5), (0.12, 0.02, 70), W['dark'])
for z0 in range(-26, 40, 13): box('joint', (6, 0.01, z0), (60, 0.02, 0.12), W['dark'])
box('safety_a', (2, 0.02, 13), (22, 0.02, 0.9), W['line']); box('safety_b', (-9, 0.02, 2.5), (0.9, 0.02, 21), W['line'])

# ---- the fixture bay: stock rack, pegboard of clamps and spare bars, bench, surface plate, tool chest, cart ----
W['blue'] = mat('bar_blue', (0.145, 0.35, 0.86), 0.38, 0.2); W['teal'] = mat('bar_teal', (0.06, 0.46, 0.42), 0.38, 0.2); W['violet'] = mat('bar_violet', (0.49, 0.23, 0.93), 0.38, 0.2)
W['granite'] = mat('granite', (0.03, 0.035, 0.04), 0.18, 0.0); noise_color(W['granite'], (0.02, 0.022, 0.026), (0.07, 0.075, 0.08), 90, 5)
W['amber'] = mat('amber', (0.89, 0.58, 0.04), 0.4, 0.2)
bars = ('blue', 'teal', 'violet')
# pegboard on the back wall, right of the table, hung with spare flat bars (the same role colours as the live bars), pin sets and C-clamps
box('pegboard', (16.5, 13.0, -22.0), (9.6, 6.4, 0.25), W['peg'])
for i in range(6):
    x = 12.9 + i * 1.4; ln = 4.4 - (i % 3) * 0.9
    box('hbar', (x, 14.2 - (4.4 - ln) / 2, -21.65), (0.5, ln, 0.18), W[bars[i % 3]], 0.05)
    cyl('hbar_eye', (x, 14.2 + ln / 2 + 0.02 - (4.4 - ln) / 2, -21.65), 0.25, 0.18, 'z', W[bars[i % 3]]); cyl('hbar_peg', (x, 14.2 + ln / 2 - (4.4 - ln) / 2, -21.5), 0.1, 0.4, 'z', W['steel'])
for i in range(4):
    x = 13.4 + i * 2.0
    box('cclamp_a', (x, 10.9, -21.6), (0.9, 0.16, 0.22), W['steel']); box('cclamp_b', (x - 0.4, 10.4, -21.6), (0.16, 1.1, 0.22), W['steel']); box('cclamp_c', (x, 9.9, -21.6), (0.9, 0.16, 0.22), W['steel']); cyl('cclamp_s', (x + 0.1, 10.4, -21.6), 0.07, 1.0, 'y', W['steel'])
    cyl('cclamp_h', (x + 0.1, 9.85, -21.6), 0.2, 0.2, 'y', W['red'])
box('shelf2', (16.5, 8.4, -21.3), (9.6, 0.18, 1.2), W['steel'])
for i in range(7): cyl('pins', (12.8 + i * 1.3, 8.7, -21.2), 0.16, 0.5, 'y', W['steel'], verts=16)
# bar-stock rack on the back wall, left of the table
box('rack_back', (-9.0, 8.0, -22.0), (5.2, 14.0, 0.3), W['frame'])
for k, y in enumerate((3.0, 6.0, 9.0, 12.0)):
    box('rack_arm', (-9.0, y, -21.0), (5.2, 0.25, 2.2), W['steel'], 0.04)
    for j in range(4):
        box('stock', (-10.4 + j * 0.9, y + 0.5, -20.9), (0.6, 0.6, 2.0), W[bars[(j + k) % 3]], 0.08)
box('rack_post_l', (-11.6, 6.0, -21.0), (0.35, 13.0, 0.35), W['frame']); box('rack_post_r', (-6.4, 6.0, -21.0), (0.35, 13.0, 0.35), W['frame'])
# surface plate (black granite, on a stand) with a dial gauge on a magnetic base
box('sp_top', (17.5, 8.6, -6.0), (6.0, 0.8, 4.4), W['granite'], 0.08)
for dx in (-2.5, 2.5):
    for dz in (-1.7, 1.7): box('sp_leg', (17.5 + dx, 4.1, -6.0 + dz), (0.4, 8.2, 0.4), W['frame'])
box('sp_shelf', (17.5, 2.0, -6.0), (5.4, 0.25, 3.8), W['steel'])
box('dial_base', (18.6, 9.2, -5.8), (0.9, 0.5, 0.7), W['dark'], 0.05); cyl('dial_post', (18.6, 10.2, -5.8), 0.1, 1.8, 'y', W['steel'], verts=16)
cyl('dial_face', (18.6, 11.2, -5.6), 0.55, 0.25, 'z', W['steel']); cyl('dial_glass', (18.6, 11.2, -5.45), 0.45, 0.05, 'z', W['peg'])
# bench with vise (back right), tool chest (back left of the table), drawer cabinet
box('bench_top', (23.0, 9.0, -19.6), (9, 0.7, 4.2), W['wood'], 0.05)
box('bench_cab', (26.0, 4.4, -19.6), (3.4, 8.6, 3.8), W['cab'], 0.08)
for i in range(4): box('drawer', (26.0, 1.6 + i * 2.0, -17.65), (3.0, 1.7, 0.1), W['cab'], 0.05); box('handle', (26.0, 2.1 + i * 2.0, -17.55), (1.6, 0.12, 0.12), W['steel'])
box('bench_l1', (19.0, 4.3, -20.3), (0.5, 8.6, 0.5), W['frame']); box('bench_l2', (19.0, 4.3, -18.4), (0.5, 8.6, 0.5), W['frame'])
box('vise_base', (21.2, 9.8, -19.6), (1.6, 0.9, 1.8), W['frame'], 0.05); box('vise_jaw', (21.2, 10.5, -18.9), (1.6, 0.8, 0.5), W['steel'], 0.04)
box('chest', (-1.8, 3.2, -17.0), (4.6, 6.4, 3.0), W['red'], 0.12)
for i in range(4): box('chest_dr', (-1.8, 1.0 + i * 1.5, -15.45), (4.2, 1.2, 0.12), W['box_g'], 0.05); box('chest_h', (-1.8, 1.4 + i * 1.5, -15.35), (1.8, 0.12, 0.1), W['steel'])
for dx in (-1.8, 1.8):
    cyl('chest_wheel', (-1.8 + dx, 0.5, -17.0), 0.5, 0.4, 'x', W['dark'], verts=24)
# cart with bar stock between the table and the left wall, a stool, and the safety items on the back wall
box('cart_deck', (-8.4, 2.6, -6.0), (4.6, 0.3, 2.6), W['steel'], 0.04)
for dx in (-2.0, 2.0):
    for dz in (-1.0, 1.0): box('cart_leg', (-8.4 + dx, 1.3, -6.0 + dz), (0.2, 2.6, 0.2), W['frame']); cyl('cart_wh', (-8.4 + dx, 0.3, -6.0 + dz), 0.3, 0.2, 'x', W['dark'], verts=16)
box('cart_post_a', (-10.5, 5.2, -6.0), (0.2, 5.0, 2.6), W['frame']); box('cart_handle', (-10.5, 7.7, -6.0), (0.3, 0.2, 2.8), W['steel'])
for j in range(5): box('cart_bar', (-8.4, 3.0 + j * 0.32, -6.0 + (j % 2) * 0.1), (4.2 - (j % 3) * 0.3, 0.25, 0.5 + (j % 2) * 0.1), W[bars[j % 3]], 0.04)
box('elec', (4.0, 17.5, -22.0), (3.2, 4.2, 0.6), W['box_g'], 0.08); box('elec_door', (4.0, 17.5, -21.65), (2.9, 3.9, 0.12), W['cab'], 0.05)
box('estop_box', (7.6, 17.2, -21.8), (1.6, 2.2, 0.9), W['yellow'], 0.1); cyl('estop', (7.6, 17.3, -21.1), 0.5, 0.45, 'z', W['red'], bevel=0.08)
cyl('conduit1', (4.0, 20.0, -21.8), 0.22, 4.0, 'y', W['conduit']); cyl('conduit2', (4.5, 20.4, -21.8), 0.22, 40.0, 'x', W['conduit'])
cyl('ext', (-3.4, 3.0, -21.2), 0.9, 6.0, 'y', W['red']); box('ext_bracket', (-3.4, 4.5, -21.7), (1.5, 0.5, 0.3), W['dark'])
cyl('stool', (-6.0, 3.0, 3.0), 1.2, 0.35, 'y', W['dark']); cyl('stool_l', (-6.0, 1.5, 3.0), 0.18, 3.0, 'y', W['steel'])
# a floor-standing fixture of another bay at the far right (a hint of the next station)
box('jig_base', (24.0, 1.2, -9.0), (6.0, 2.4, 4.0), W['frame'], 0.1); box('jig_plate', (24.0, 6.0, -10.4), (5.2, 7.2, 0.5), W['steel'], 0.06)

# ---- light: a bright sky seen through the openings, and the sun that makes the window patches ----
world = bpy.data.worlds.new('sky'); sc.world = world; world.use_nodes = True
nt = world.node_tree; nt.nodes.clear()
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'SINGLE_SCATTERING'; sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(270); sky.sun_size = math.radians(1.8); sky.sun_intensity = 2.5; sky.altitude = 40; sky.air_density = 1.0
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.6
wo = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], wo.inputs[0])

import os
if os.environ.get('PROXY'): box('proxy_t', (3.0, 7.25, 0), (16, 0.7, 6.4), mat('proxy', (0.2, 0.3, 0.4), 0.5)); box('proxy_p', (3.0, 12.3, -0.8), (13.2, 9.4, 0.8), mat('proxy2', (0.5, 0.5, 0.55), 0.4))
# ---- view settings and renders ----
sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.use_adaptive_sampling = True
sc.cycles.max_bounces = 6; sc.cycles.sample_clamp_indirect = 8
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.5
def camera(loc, tgt, lens=None, fstop=None, focus=None):
    cam = bpy.data.cameras.new('cam'); ob = bpy.data.objects.new('cam', cam); sc.collection.objects.link(ob); sc.camera = ob
    ob.location = P(*loc); look_at(ob, P(*tgt))
    cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36
    cam.lens = 18 / H_HALF_TAN if lens is None else lens           # horizontal half-angle tan = (sensor/2)/lens
    if fstop:
        cam.dof.use_dof = True; cam.dof.aperture_fstop = fstop; cam.dof.focus_distance = S * focus
    return ob
dist = math.dist(EYE, TARGET)
camera(EYE, TARGET, fstop=2.2, focus=dist)
sc.render.resolution_x = int(1800 * scale); sc.render.resolution_y = int(1800 / PLATE_ASPECT * scale); sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '8'
sc.render.filepath = out + '/plate.png'; bpy.ops.render.render(write_still=True)

# lighting map: equirectangular, from the middle of the machine bay, scene-linear, no tone mapping
cam = bpy.data.cameras.new('pano'); pano = bpy.data.objects.new('pano', cam); sc.collection.objects.link(pano); sc.camera = pano
pano.location = P(3.0, 9.0, 3.0); pano.rotation_euler = (math.pi / 2, 0, 0)  # Blender: Y forward -> -Z of three
cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'
cam.dof.use_dof = False
sc.view_settings.view_transform = 'Raw'
sc.render.resolution_x = 512; sc.render.resolution_y = 256
sc.cycles.samples = max(samples // 2, 32)
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
sc.render.filepath = out + '/pano.exr'; bpy.ops.render.render(write_still=True)
print('ROOM DONE')
