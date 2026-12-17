"""Workshop room for the Plant visit: renders the backdrop plate (the room seen by the fixed station camera) and a small
equirectangular lighting map from the machine position. Original work of this repository, built from primitives and
procedural materials only (no photograph, no downloaded model or texture, no AI-generated image).
Run: PYTHONPATH=<bpy> python3 room.py <outdir> [scale=1.0] [samples=128]"""
import sys, math, random, bpy, mathutils
sys.path.insert(0, __import__('os').path.dirname(__file__))
from common import *

out = sys.argv[1]; scale = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; samples = int(sys.argv[3]) if len(sys.argv) > 3 else 128
random.seed(7)
sc = reset()

# ---- the station camera (shared with src/shared/plant view constants) ----
EYE = (4.8, 9.5, 36.0); TARGET = (4.2, 4.8, 0.0); H_HALF_TAN = 0.3401  # tan of half the horizontal field of view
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

# ---- back wall: pegboard with tools, workbench, cabinet, electrical box ----
box('pegboard', (11.0, 15.0, -22.0), (9.4, 5.6, 0.25), W['peg'])
for i in range(7):  # hung tools: wrenches, screwdrivers, hammer, pliers (simple silhouettes)
    x = 7.1 + i * 1.25
    box('wrench', (x, 15.8, -21.7), (0.32, 3.4, 0.22), W['steel'], 0.05); cyl('wh', (x, 17.6, -21.7), 0.45, 0.22, 'z', W['steel'])
for i in range(5):
    x = 7.6 + i * 1.6
    box('sd', (x, 13.2, -21.7), (0.2, 1.9, 0.2), W['steel']); box('sdh', (x, 14.5, -21.7), (0.42, 1.2, 0.36), W['yellow' if i % 2 else 'red'], 0.1)
box('hammer_h', (14.2, 13.6, -21.7), (0.25, 2.4, 0.25), W['wood']); box('hammer_t', (14.2, 15.0, -21.7), (1.1, 0.5, 0.4), W['steel'])
box('shelf', (11.0, 12.3, -21.4), (9.4, 0.18, 1.0), W['steel'])
box('bench_top', (11.0, 9.0, -19.6), (11, 0.7, 4.2), W['wood'], 0.05)
box('bench_cab', (13.7, 4.4, -19.6), (4.2, 8.6, 3.8), W['cab'], 0.08)
for i in range(4):
    box('drawer', (13.7, 1.6 + i * 2.0, -17.65), (3.8, 1.7, 0.1), W['cab'], 0.05); box('handle', (13.7, 2.1 + i * 2.0, -17.55), (1.8, 0.12, 0.12), W['steel'])
box('bench_l1', (6.4, 4.3, -20.3), (0.5, 8.6, 0.5), W['frame']); box('bench_l2', (6.4, 4.3, -18.4), (0.5, 8.6, 0.5), W['frame'])
box('bench_shelf', (9.4, 2.6, -19.4), (6.3, 0.3, 3.4), W['dado'])
box('vise_base', (8.2, 9.8, -19.6), (1.6, 0.9, 1.8), W['frame'], 0.05); box('vise_jaw', (8.2, 10.5, -18.9), (1.6, 0.8, 0.5), W['steel'], 0.04)
box('toolbox', (8.6, 3.5, -19.4), (3.0, 1.8, 1.8), W['box_g'], 0.1); box('toolbox_l', (8.6, 4.5, -19.4), (3.1, 0.25, 1.9), W['red'], 0.05)
box('crate', (2.3, 1.5, -19.5), (3.0, 3.0, 3.0), W['cardboard'], 0.04); box('crate2', (2.1, 4.4, -19.4), (2.2, 2.6, 2.2), W['cardboard'], 0.04)
# electrical gear and safety items on the back wall
box('elec', (-3.0, 13.0, -22.0), (3.2, 4.2, 0.6), W['box_g'], 0.08); box('elec_door', (-3.0, 13.0, -21.65), (2.9, 3.9, 0.12), W['cab'], 0.05)
box('estop_box', (-0.2, 12.6, -21.8), (1.6, 2.2, 0.9), W['yellow'], 0.1); cyl('estop', (-0.2, 12.7, -21.1), 0.5, 0.45, 'z', W['red'], bevel=0.08)
box('plate_w', (-3.0, 15.8, -21.7), (2.0, 0.7, 0.1), W['green'])
cyl('conduit1', (-3.0, 17.5, -21.8), 0.22, 6.0, 'y', W['conduit']); cyl('conduit2', (4.5, 18.4, -21.8), 0.22, 22.0, 'x', W['conduit'])
cyl('ext', (-8.2, 3.0, -21.2), 0.9, 6.0, 'y', W['red']); box('ext_bracket', (-8.2, 4.5, -21.7), (1.5, 0.5, 0.3), W['dark'])
for x in (-1.0, 14.5):
    box('socket', (x, 6.5, -21.8), (0.9, 0.9, 0.2), W['rail'])
# a second machine tool silhouette in the distance (lathe-like casting) and a stool to hint at the working floor
box('lathe_bed', (-5.5, 2.4, -15), (8.0, 1.6, 3.2), W['mach2'], 0.1); box('lathe_head', (-8.2, 5.2, -15), (2.6, 4.4, 3.0), W['mach2'], 0.1)
box('lathe_cab', (-5.5, 1.0, -15), (6.0, 2.0, 2.6), W['frame'], 0.05); cyl('chuck', (-6.6, 5.4, -13.4), 1.0, 0.8, 'z', W['steel'], bevel=0.08)
cyl('stool', (12, 3.0, 3), 1.2, 0.35, 'y', W['dark']); cyl('stool_l', (12, 1.5, 3), 0.18, 3.0, 'y', W['steel'])

# ---- light: a bright sky seen through the openings, and the sun that makes the window patches ----
world = bpy.data.worlds.new('sky'); sc.world = world; world.use_nodes = True
nt = world.node_tree; nt.nodes.clear()
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'SINGLE_SCATTERING'; sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(270); sky.sun_size = math.radians(1.8); sky.sun_intensity = 2.5; sky.altitude = 40; sky.air_density = 1.0
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.6
wo = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], wo.inputs[0])

import os
if os.environ.get('PROXY'): box('proxy', (1.9, 4.5, 0), (9, 9, 5), mat('proxy', (0.2, 0.3, 0.4), 0.5))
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
pano.location = P(2.0, 5.0, 4.0); pano.rotation_euler = (math.pi / 2, 0, 0)  # Blender: Y forward -> -Z of three
cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'
cam.dof.use_dof = False
sc.view_settings.view_transform = 'Raw'
sc.render.resolution_x = 512; sc.render.resolution_y = 256
sc.cycles.samples = max(samples // 2, 32)
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
sc.render.filepath = out + '/pano.exr'; bpy.ops.render.render(write_still=True)
print('ROOM DONE')
