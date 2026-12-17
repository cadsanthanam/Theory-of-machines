"""Vehicle bay and fixture shop for the Plant visit, station 7: renders the backdrop plate (the room seen by the fixed station camera) and a small
equirectangular lighting map from the toggle clamp position. Same building, windows and sun as the shaper room (assets/src/room.py of M05),
so the plant reads as one place. Original work of this repository, built from primitives and
procedural materials only (no photograph, no downloaded model or texture, no AI-generated image).
Run: PYTHONPATH=<bpy> python3 house.py <outdir> [scale=1.0] [samples=128]"""
import sys, math, random, bpy, mathutils
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'M05-quick-return-mechanisms', 'assets', 'src'))  # shared helpers
from common import *

out = sys.argv[1]; scale = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; samples = int(sys.argv[3]) if len(sys.argv) > 3 else 128
random.seed(7)
sc = reset()
_box = box
def box(name, c, size, m=None, bevel=0.0, parent=None, rot=None):
    """common.box applies the object's location when it applies its scale, so a rotation set afterwards turns the box about the world origin. Here a rotated box is made at the origin, turned, then placed."""
    if not rot: return _box(name, c, size, m, bevel, parent)
    ob = _box(name, (0, 0, 0), size, None, 0.0, parent)
    ob.rotation_euler = rot; ob.location = P(*c)
    if bevel:
        md = ob.modifiers.new('bev', 'BEVEL'); md.width = S * bevel; md.segments = 3; md.limit_method = 'ANGLE'
    if m: assign(ob, m)
    return ob

# ---- the station camera (shared with src/shared/plant view constants) ----
EYE = (8.6, 11.2, 36.0); TARGET = (7.1, 9.0, 0.0); H_HALF_TAN = 0.5  # tan of half the horizontal field of view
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

# ---- the vehicle bay and fixture shop: a pegboard wall of hand clamps and tools, a workbench with a vice, a steering wheel on a column stand, a stack of tyres with a wheel rim,
#      a tall red tool chest, fixture plates leaning on the wall, a jack, drip trays and a stool ----
W['pegboard'] = mat('pegboard', (0.16, 0.38, 0.42), 0.6); noise_color(W['pegboard'], (0.13, 0.33, 0.37), (0.19, 0.42, 0.46), 6, 4)
W['rubber'] = mat('rubber', (0.025, 0.027, 0.03), 0.85); bump_noise(W['rubber'], 600, 0.15)
W['alu'] = mat('alu', (0.78, 0.80, 0.82), 0.38, 1.0); W['zinc'] = mat('zinc', (0.62, 0.66, 0.70), 0.42, 0.9)
W['blue_p'] = mat('bluep', (0.10, 0.22, 0.52), 0.42, 0.3); W['orange'] = mat('orange', (0.90, 0.36, 0.06), 0.45, 0.1)
W['iron'] = mat('iron', (0.10, 0.11, 0.12), 0.5, 0.6)
W['oxide'] = mat('oxide', (0.07, 0.075, 0.085), 0.5, 0.7); W['brass'] = mat('brass', (0.72, 0.48, 0.17), 0.3, 1.0)
def torus(name, c, R, r, axis, m, ms=96, ns=14):
    rot = {'x': (0, math.pi / 2, 0), 'y': (0, 0, 0), 'z': (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_torus_add(location=P(*c), rotation=rot, major_radius=S * R, minor_radius=S * r, major_segments=ms, minor_segments=ns)
    ob = bpy.context.active_object; ob.name = name; assign(ob, m); return ob
# the pegboard: a painted perforated panel with a steel frame, rows of holes, hooks and the things hung on them
PB = (11.0, 11.4, -21.6)
box('peg_panel', PB, (21.0, 9.6, 0.3), W['pegboard'], 0.06); box('peg_top', (PB[0], PB[1] + 4.9, PB[2] + 0.1), (21.4, 0.4, 0.5), W['frame'], 0.05); box('peg_bot', (PB[0], PB[1] - 4.9, PB[2] + 0.1), (21.4, 0.4, 0.5), W['frame'], 0.05)
for sx in (-1, 1): box('peg_side', (PB[0] + sx * 10.6, PB[1], PB[2] + 0.1), (0.4, 9.6, 0.5), W['frame'], 0.05)
for ix in range(29):
    for iy in range(11):
        cyl('hole', (PB[0] - 10.0 + ix * 0.7, PB[1] - 4.2 + iy * 0.84, PB[2] + 0.17), 0.1, 0.04, 'z', W['dark'], 8)
def hook(x, y): cyl('hook', (x, y, PB[2] + 0.55), 0.07, 0.8, 'z', W['zinc'], 8)
# six hand-held toggle clamps hanging from the board (a base block, an arm and a handle each)
for i, x in enumerate((1.4, 4.0, 6.6, 9.2, 11.8, 14.4)):
    hook(x, PB[1] + 3.2)
    box('hc_base', (x, PB[1] + 2.4, PB[2] + 0.7), (1.8, 0.55, 0.9), W['zinc'], 0.05); box('hc_arm', (x - 0.25, PB[1] + 1.75, PB[2] + 0.95), (1.9, 0.3, 0.38), W['blue_p'] if i % 2 == 0 else W['orange'], 0.04, rot=(0, 0.28, 0))
    box('hc_handle', (x + 0.9, PB[1] + 1.55, PB[2] + 0.95), (1.5, 0.28, 0.4), W['blue_p'] if i % 2 == 0 else W['orange'], 0.04, rot=(0, -0.5, 0)); cyl('hc_grip', (x + 1.75, PB[1] + 1.15, PB[2] + 0.95), 0.22, 0.9, 'x', W['rubber'], 16, 0.02)
# spanners, a hammer and pliers on the lower rows
for i, x in enumerate((1.0, 2.2, 3.4, 4.6, 5.8)):
    hook(x, PB[1] - 0.6)
    box('spanner', (x, PB[1] - 2.0, PB[2] + 0.6), (0.34, 3.4 - 0.2 * i, 0.12), W['zinc'], 0.04); cyl('sp_head', (x, PB[1] - 2.0 + (3.4 - 0.2 * i) / 2, PB[2] + 0.6), 0.34, 0.12, 'z', W['zinc'], 20, 0.02)
hook(8.6, PB[1] - 0.6); box('hammer_h', (8.6, PB[1] - 2.2, PB[2] + 0.6), (0.3, 3.0, 0.3), W['wood'], 0.04); box('hammer_t', (8.6, PB[1] - 0.9, PB[2] + 0.6), (1.5, 0.5, 0.5), W['oxide'], 0.04)
for i, x in enumerate((11.0, 12.2, 13.4)):
    hook(x, PB[1] - 0.6); box('pl_a', (x, PB[1] - 1.7, PB[2] + 0.6), (0.28, 2.4, 0.1), W['red'], 0.03, rot=(0, 0, 0.05)); box('pl_b', (x + 0.2, PB[1] - 1.7, PB[2] + 0.6), (0.28, 2.4, 0.1), W['red'], 0.03, rot=(0, 0, -0.05))
# a workbench with a vice and a hand clamp on it, at the back left
BX, BZ = -3.2, -19.0
box('bench_top', (BX, 8.6, BZ), (9.0, 0.5, 3.2), W['wood'], 0.06); box('bench_apron', (BX, 8.0, BZ), (8.6, 0.8, 2.8), W['frame'], 0.05)
for sx in (-1, 1):
    for sz in (-1, 1): box('bench_leg', (BX + sx * 4.0, 4.1, BZ + sz * 1.2), (0.6, 8.2, 0.6), W['frame'], 0.04)
box('bench_shelf', (BX, 2.2, BZ), (8.4, 0.3, 2.6), W['rail'], 0.04)
box('vice_body', (BX - 3.4, 9.35, BZ + 1.3), (1.9, 1.2, 1.2), W['iron'], 0.08); box('vice_jaw', (BX - 3.4, 9.5, BZ + 1.95), (1.9, 0.9, 0.3), W['steel'], 0.04); cyl('vice_screw', (BX - 3.4, 9.35, BZ + 2.9), 0.12, 1.4, 'z', W['steel'], 12); cyl('vice_bar', (BX - 3.4, 9.35, BZ + 3.6), 0.09, 1.8, 'x', W['steel'], 12)
box('b_block', (BX + 0.5, 9.1, BZ + 0.2), (2.6, 0.5, 1.5), W['alu'], 0.05); box('b_plate', (BX + 2.6, 8.95, BZ - 0.2), (2.0, 0.2, 1.7), W['steel'], 0.03)
# a steering wheel and column on a floor stand (the steering exhibit that follows), at the back left
SWX, SWZ = -8.2, -14.0
box('sw_base', (SWX, 0.3, SWZ), (3.4, 0.6, 2.8), W['frame'], 0.08); cyl('sw_post', (SWX, 3.4, SWZ), 0.45, 6.0, 'y', W['oxide'], 24, 0.03); box('sw_head', (SWX + 0.25, 6.7, SWZ + 0.4), (1.1, 1.0, 1.1), W['oxide'], 0.1, rot=(0.0, 0.0, 0.3))
torus('sw_rim', (SWX + 0.9, 7.4, SWZ + 1.3), 2.1, 0.3, 'z', W['rubber'], 64, 14)
for a_ in (0.0, 2.094, 4.188):
    box('sw_spoke', (SWX + 0.9 + 1.0 * math.cos(a_ + 1.57), 7.4 + 1.0 * math.sin(a_ + 1.57), SWZ + 1.3), (2.0, 0.22, 0.22), W['oxide'], 0.03, rot=(0, -(a_ + 1.57), 0))
cyl('sw_hub', (SWX + 0.9, 7.4, SWZ + 1.3), 0.5, 0.5, 'z', W['steel'], 24, 0.04)
# a wheel (tyre on a steel rim) standing against the right wall of the bay, and a tyre stack
TX, TZ = 21.0, -12.5
torus('tyre_a', (TX, 1.1, TZ), 2.5, 1.05, 'y', W['rubber'], 72, 18); cyl('rim_a', (TX, 1.1, TZ), 2.2, 1.3, 'y', W['zinc'], 48, 0.1)
torus('tyre_b', (TX, 2.9, TZ), 2.5, 1.05, 'y', W['rubber'], 72, 18); cyl('rim_b', (TX, 2.9, TZ), 2.2, 1.3, 'y', W['zinc'], 48, 0.1)
cyl('rim_hole', (TX, 3.55, TZ), 1.2, 0.1, 'y', W['dark'], 32)
torus('tyre_c', (TX - 4.6, 3.0, TZ - 2.6), 2.9, 0.95, 'x', W['rubber'], 72, 18); cyl('rim_c', (TX - 4.6, 3.0, TZ - 2.6), 2.6, 1.4, 'x', W['alu'], 48, 0.08)
for i in range(5):
    a_ = i * 1.2566; cyl('lug', (TX - 4.6 + 0.78, 3.0 + 0.9 * math.sin(a_), TZ - 2.6 + 0.9 * math.cos(a_)), 0.12, 0.2, 'x', W['steel'], 8)
# fixture plates leaning on the wall, a trolley jack, drip trays and a stool
for i, (x0, rz) in enumerate(((22.8, -0.08), (24.6, 0.06))):
    box('fix_plate', (x0, 4.2, -21.0), (1.6, 8.4, 0.3), W['alu'], 0.06, rot=(rz, 0, 0))
    for j in range(5): cyl('fp_hole', (x0, 1.2 + j * 1.5, -20.82), 0.28, 0.08, 'z', W['dark'], 16)
cyl('jack_foot', (14.2, 0.35, -17.0), 0.8, 0.5, 'y', W['yellow'], 24, 0.04); box('jack_body', (14.2, 1.2, -17.0), (4.6, 0.9, 1.5), W['yellow'], 0.08); box('jack_arm', (16.0, 1.55, -17.0), (3.0, 0.4, 0.5), W['yellow'], 0.04, rot=(0, 0.45, 0)); box('jack_handle', (12.0, 2.4, -17.0), (0.25, 3.8, 0.25), W['oxide'], 0.03, rot=(0, 0, 0.25))
box('tray_a', (-8.6, 0.3, 4.0), (3.4, 0.6, 2.2), W['frame'], 0.06); box('tray_b', (-8.4, 0.3, 8.2), (3.0, 0.6, 2.0), W['frame'], 0.06)
cyl('stool_seat', (-8.0, 3.4, 9.5), 1.0, 0.4, 'y', W['wood'], 32, 0.05)
for sx, sz in ((-0.6, -0.6), (0.6, -0.6), (-0.6, 0.6), (0.6, 0.6)): cyl('stool_leg', (-8.0 + sx, 1.6, 9.5 + sz), 0.09, 3.2, 'y', W['frame'], 8)
box('elec', (4.0, 18.2, -22.0), (3.2, 3.4, 0.6), W['box_g'], 0.08); box('elec_door', (4.0, 18.2, -21.65), (2.9, 3.1, 0.12), W['cab'], 0.05)
box('estop_box', (-3.6, 17.2, -21.8), (1.6, 2.2, 0.9), W['yellow'], 0.1); cyl('estop', (-3.6, 17.3, -21.1), 0.5, 0.45, 'z', W['red'], 24, 0.08)
cyl('ext', (-0.6, 3.0, -21.2), 0.9, 6.0, 'y', W['red']); box('ext_bracket', (-0.6, 4.5, -21.7), (1.5, 0.5, 0.3), W['dark'])

# ---- light: a bright sky seen through the openings, and the sun that makes the window patches ----
world = bpy.data.worlds.new('sky'); sc.world = world; world.use_nodes = True
nt = world.node_tree; nt.nodes.clear()
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'SINGLE_SCATTERING'; sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(270); sky.sun_size = math.radians(1.8); sky.sun_intensity = 2.5; sky.altitude = 40; sky.air_density = 1.0
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.6
wo = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], wo.inputs[0])

import os
if os.environ.get('PROXY'): box('proxy_t', (3.5, 0.5, -0.4), (21.0, 1.0, 7.2), mat('proxy', (0.2, 0.3, 0.4), 0.5)); box('proxy_p', (0.0, 8.2, -2.4), (17.5, 14.4, 0.4), mat('proxy2', (0.5, 0.5, 0.55), 0.4))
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
pano.location = P(2.0, 9.0, 3.0); pano.rotation_euler = (math.pi / 2, 0, 0)  # Blender: Y forward -> -Z of three
cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'
cam.dof.use_dof = False
sc.view_settings.view_transform = 'Raw'
sc.render.resolution_x = 512; sc.render.resolution_y = 256
sc.cycles.samples = max(samples // 2, 32)
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
sc.render.filepath = out + '/pano.exr'; bpy.ops.render.render(write_still=True)
print('ROOM DONE')
