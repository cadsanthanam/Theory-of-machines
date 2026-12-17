"""Design office for the Plant visit, station 8: renders the backdrop plate (the room seen by the fixed station camera) and a small
equirectangular lighting map from the drawing board position. Same building, windows and sun as the shaper room (assets/src/room.py of M05),
so the plant reads as one place. Original work of this repository, built from primitives and
procedural materials only (no photograph, no downloaded model or texture, no AI-generated image).
Run: PYTHONPATH=<bpy> python3 office.py <outdir> [scale=1.0] [samples=128]"""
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
EYE = (5.0, 9.2, 16.5); TARGET = (5.0, 6.2, 0.0); H_HALF_TAN = 0.6  # tan of half the horizontal field of view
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

# ---- the design office: a cork board of drawings and a whiteboard on the back wall, shelves of rolled drawings, a plan chest with a lamp, a second drafting table, a windscreen test rig
#      (a glass panel with a wiper on a stand: the machine the station's blade stands for), a stool and a waste bin ----
W['cork'] = mat('cork', (0.62, 0.44, 0.27), 0.9); noise_color(W['cork'], (0.52, 0.36, 0.21), (0.70, 0.52, 0.33), 90, 6); bump_noise(W['cork'], 500, 0.3)
W['paper'] = mat('paper', (0.92, 0.91, 0.87), 0.85)
W['ink'] = mat('ink', (0.10, 0.14, 0.30), 0.7)
W['rubber'] = mat('rubber', (0.025, 0.027, 0.03), 0.85); bump_noise(W['rubber'], 600, 0.15)
W['alu'] = mat('alu', (0.78, 0.80, 0.82), 0.38, 1.0); W['zinc'] = mat('zinc', (0.62, 0.66, 0.70), 0.42, 0.9)
W['blue_p'] = mat('bluep', (0.10, 0.22, 0.52), 0.42, 0.3); W['orange'] = mat('orange', (0.90, 0.36, 0.06), 0.45, 0.1)
W['oxide'] = mat('oxide', (0.07, 0.075, 0.085), 0.5, 0.7)
W['glass'] = mat('glass', (0.55, 0.70, 0.72), 0.08, 0.0); W['glass'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.55
W['white_b'] = mat('whiteboard', (0.93, 0.94, 0.95), 0.25)
def torus(name, c, R, r, axis, m, ms=96, ns=14):
    rot = {'x': (0, math.pi / 2, 0), 'y': (0, 0, 0), 'z': (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_torus_add(location=P(*c), rotation=rot, major_radius=S * R, minor_radius=S * r, major_segments=ms, minor_segments=ns)
    ob = bpy.context.active_object; ob.name = name; assign(ob, m); return ob
# cork board with pinned drawings (sheets with a few ruled lines and a pivot circle: no text)
CB = (11.0, 11.0, -22.0)
box('cork', CB, (21.0, 9.0, 0.3), W['cork'], 0.06); box('cork_f1', (CB[0], CB[1] + 4.6, CB[2] + 0.1), (21.4, 0.4, 0.5), W['frame'], 0.05); box('cork_f2', (CB[0], CB[1] - 4.6, CB[2] + 0.1), (21.4, 0.4, 0.5), W['frame'], 0.05)
for sx in (-1, 1): box('cork_f3', (CB[0] + sx * 10.7, CB[1], CB[2] + 0.1), (0.4, 9.0, 0.5), W['frame'], 0.05)
for i, (x, y, w, h, rz) in enumerate(((1.5, 0.6, 3.6, 4.6, 0.03), (5.6, -0.4, 4.6, 3.4, -0.02), (10.2, 1.0, 3.4, 4.4, 0.04), (14.4, -0.2, 4.2, 5.2, -0.03), (18.2, 0.8, 3.0, 3.8, 0.02))):
    box('sheet', (CB[0] - 10.0 + x, CB[1] + y, CB[2] + 0.24), (w, h, 0.04), W['paper'], 0.02, rot=(0, 0, rz))
    for j in range(3): box('rule', (CB[0] - 10.0 + x, CB[1] + y - 0.9 + 0.9 * j, CB[2] + 0.27), (w * 0.8, 0.05, 0.03), W['ink'], 0.0, rot=(0, 0, rz))
    torus('pivot_c', (CB[0] - 10.0 + x - w * 0.15, CB[1] + y + h * 0.18, CB[2] + 0.27), 0.5 + 0.1 * i, 0.03, 'z', W['ink'], 40, 6)
    cyl('pin', (CB[0] - 10.0 + x, CB[1] + y + h * 0.45, CB[2] + 0.34), 0.1, 0.12, 'z', W['red'], 10)
# whiteboard with marker lines and a tray, on the back wall to the left of the window light
box('wb', (-2.4, 12.2, -22.0), (9.0, 5.4, 0.25), W['white_b'], 0.05); box('wb_f', (-2.4, 12.2, -22.1), (9.4, 5.8, 0.2), W['rail'], 0.05); box('wb_tray', (-2.4, 9.4, -21.7), (6.0, 0.25, 0.5), W['rail'], 0.04)
for j, (dx, dy, l_, rz) in enumerate(((-1.6, 0.9, 3.4, 0.0), (0.8, 0.4, 3.0, 1.2), (-0.6, -0.8, 2.6, -0.5), (1.6, -1.2, 1.6, 0.6))):
    box('mark', (-2.4 + dx, 12.2 + dy, -21.85), (l_, 0.08, 0.04), W['blue_p'] if j % 2 == 0 else W['red'], 0.0, rot=(0, 0, rz))
# shelving with rolled drawings and binders, back right of the cork board
SX, SZ = -8.0, -21.2
for sy in (3.0, 6.0, 9.0): box('shelf', (SX, sy, SZ), (4.4, 0.25, 1.9), W['wood'], 0.04)
for sx in (-1, 1): box('shelf_side', (SX + sx * 2.1, 5.8, SZ), (0.25, 6.4, 1.9), W['wood'], 0.04)
for i in range(4): cyl('roll', (SX - 1.5 + 0.8 * i, 3.45, SZ), 0.28, 1.5, 'x' if False else 'z', W['paper'], 20, 0.02)
for i, c_ in enumerate((W['blue_p'], W['orange'], W['green'], W['red'], W['blue_p'], W['yellow'])): box('binder', (SX - 1.6 + 0.65 * i, 6.7, SZ), (0.5, 1.0, 1.3), c_, 0.04)
for i in range(5): cyl('roll2', (SX - 1.4 + 0.7 * i, 9.4, SZ), 0.24, 1.4, 'z', W['paper'], 20, 0.02)
# a flat plan chest with a desk lamp at the right of the room
PX, PZ = 19.0, -19.0
box('chest', (PX, 2.4, PZ), (6.2, 4.8, 3.6), W['cab'], 0.08)
for j in range(5): box('drawer', (PX, 0.8 + 0.9 * j, PZ + 1.82), (5.7, 0.74, 0.08), W['rail'], 0.04); box('handle_d', (PX, 0.8 + 0.9 * j, PZ + 1.92), (0.8, 0.1, 0.1), W['steel'], 0.02)
box('lamp_base', (PX + 1.8, 4.95, PZ), (1.0, 0.2, 1.0), W['oxide'], 0.04); box('lamp_arm1', (PX + 1.4, 6.3, PZ), (0.12, 3.0, 0.12), W['steel'], 0.02, rot=(0, 0, 0.45)); box('lamp_arm2', (PX + 0.4, 8.0, PZ), (2.0, 0.12, 0.12), W['steel'], 0.02, rot=(0, 0, -0.35)); cyl('lamp_head', (PX - 0.5, 8.0, PZ), 0.55, 0.8, 'y', W['yellow'], 24, 0.04)
# a second drafting table, back left, tilted and seen from the side
TX2, TZ2 = -4.4, -12.0
box('t2_board', (TX2, 5.6, TZ2), (7.0, 0.35, 5.2), W['wood'], 0.05, rot=(0.5, 0, 0)); box('t2_paper', (TX2, 5.82, TZ2 + 0.05), (6.0, 0.05, 4.4), W['paper'], 0.02, rot=(0.5, 0, 0))
for sx in (-1, 1):
    box('t2_leg', (TX2 + sx * 3.0, 2.6, TZ2 + 0.9), (0.4, 5.2, 0.4), W['frame'], 0.04); box('t2_leg2', (TX2 + sx * 3.0, 3.8, TZ2 - 1.6), (0.4, 7.6, 0.4), W['frame'], 0.04, rot=(0.18, 0, 0))
box('t2_rail', (TX2, 0.8, TZ2 + 0.9), (6.4, 0.3, 0.3), W['frame'], 0.03)
# the windscreen test rig: a glass panel on a frame with a wiper arm and blade (the machine that this station's blade stands for)
WX, WZ = 4.4, -15.5
box('ws_frame_b', (WX, 4.6, WZ), (10.2, 0.4, 0.5), W['frame'], 0.05); box('ws_frame_t', (WX, 11.8, WZ), (10.2, 0.4, 0.5), W['frame'], 0.05)
for sx in (-1, 1): box('ws_frame_s', (WX + sx * 5.0, 8.2, WZ), (0.4, 7.6, 0.5), W['frame'], 0.05); box('ws_leg', (WX + sx * 4.6, 2.3, WZ + 0.4), (0.5, 4.8, 0.5), W['frame'], 0.05)
box('ws_glass', (WX, 8.2, WZ + 0.02), (9.7, 7.2, 0.12), W['glass'], 0.03)
cyl('ws_pivot', (WX - 3.6, 4.9, WZ + 0.35), 0.35, 0.5, 'z', W['steel'], 20, 0.03)
box('ws_arm', (WX - 1.5, 7.0, WZ + 0.45), (0.22, 5.0, 0.18), W['oxide'], 0.03, rot=(0, 0, -0.78)); box('ws_blade', (WX + 0.4, 9.1, WZ + 0.45), (0.2, 4.2, 0.14), W['rubber'], 0.02, rot=(0, 0, -0.9))
# a stool, a waste bin and a roll of drawing paper on the floor
cyl('stool_seat', (8.6, 3.6, -7.0), 1.0, 0.4, 'y', W['blue_p'], 32, 0.05)
for sx, sz in ((-0.6, -0.6), (0.6, -0.6), (-0.6, 0.6), (0.6, 0.6)): cyl('stool_leg', (8.6 + sx, 1.7, -7.0 + sz), 0.09, 3.4, 'y', W['frame'], 8)
cyl('bin', (-9.0, 1.1, -9.0), 0.9, 2.2, 'y', W['dado'], 24, 0.04)
cyl('paper_roll', (-9.0, 0.7, -5.0), 0.35, 3.2, 'x', W['paper'], 20, 0.02)
box('elec', (4.0, 18.2, -22.0), (3.2, 3.4, 0.6), W['box_g'], 0.08); box('elec_door', (4.0, 18.2, -21.65), (2.9, 3.1, 0.12), W['cab'], 0.05)
cyl('ext', (-0.6, 3.0, -21.2), 0.9, 6.0, 'y', W['red']); box('ext_bracket', (-0.6, 4.5, -21.7), (1.5, 0.5, 0.3), W['dark'])

# ---- light: a bright sky seen through the openings, and the sun that makes the window patches ----
world = bpy.data.worlds.new('sky'); sc.world = world; world.use_nodes = True
nt = world.node_tree; nt.nodes.clear()
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'SINGLE_SCATTERING'; sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(270); sky.sun_size = math.radians(1.8); sky.sun_intensity = 2.5; sky.altitude = 40; sky.air_density = 1.0
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.6
wo = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], wo.inputs[0])

import os
if os.environ.get('PROXY'): box('proxy_b', (0.0, 6.8, 0.0), (10.0, 0.66, 9.0), mat('proxy', (0.2, 0.3, 0.4), 0.5), rot=(0.70, 0, 0))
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
pano.location = P(1.0, 7.0, 4.0); pano.rotation_euler = (math.pi / 2, 0, 0)  # Blender: Y forward -> -Z of three
cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'
cam.dof.use_dof = False
sc.view_settings.view_transform = 'Raw'
sc.render.resolution_x = 512; sc.render.resolution_y = 256
sc.cycles.samples = max(samples // 2, 32)
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
sc.render.filepath = out + '/pano.exr'; bpy.ops.render.render(write_still=True)
print('ROOM DONE')
