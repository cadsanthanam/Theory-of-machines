"""Converts the rendered EXR lighting map to a Radiance .hdr (RGBE, flat scanlines) that three.js HDRLoader reads.
Highlights are clamped so a window or lamp seen in the map cannot make speckles in the prefiltered light.
Run: PYTHONPATH=<bpy+numpy> python3 tohdr.py in.exr out.hdr [clamp=30]"""
import sys, bpy, numpy as np
src, dst = sys.argv[1], sys.argv[2]; clamp = float(sys.argv[3]) if len(sys.argv) > 3 else 30.0
im = bpy.data.images.load(src); w, h = im.size
a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[..., :3]
a = np.minimum(np.nan_to_num(a), clamp)[::-1]
k = int(sys.argv[4]) if len(sys.argv) > 4 else 2      # box downsample: a prefiltered light map needs no more detail
if k > 1: h, w = h // k, w // k; a = a[:h * k, :w * k].reshape(h, k, w, k, 3).mean(axis=(1, 3))          # Blender stores rows bottom-up; Radiance is top-down
m = a.max(axis=2); e = np.where(m > 1e-32, np.ceil(np.log2(np.maximum(m, 1e-32))), 0.0)
scale = np.where(m > 1e-32, 256.0 / (2.0 ** e), 0.0)
rgbe = np.zeros((h, w, 4), dtype=np.uint8)
rgbe[..., :3] = np.clip(a * scale[..., None], 0, 255).astype(np.uint8); rgbe[..., 3] = np.where(m > 1e-32, e + 128, 0).astype(np.uint8)
out = bytearray(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n' % (h, w))
for y in range(h):                       # new RLE layout with literal runs only (valid; gzip does the compression)
    out += bytes([2, 2, w >> 8, w & 255])
    for c in range(4):
        row = rgbe[y, :, c].tobytes()
        for i in range(0, w, 128): chunk = row[i:i + 128]; out.append(len(chunk)); out += chunk
open(dst, 'wb').write(out)
print('hdr', w, h, len(out))
