# Sources of the shaper station's rendered assets

Original work of this repository, written for the Plant visit. No photograph, scan, downloaded model, texture or AI-generated image is used: every shape is a primitive built in code, every material is procedural.

| Script | Makes |
|---|---|
| `room.py` | `machine-shop-plate.jpg` (the rendered room seen by the fixed station camera) and `pano.exr`, the lighting map rendered from the same room |
| `tohdr.py` | `machine-shop.hdr` from `pano.exr` (Radiance RGBE, 256 x 128, highlights clamped at 30) |
| `casting.py` | `shaper-casting.glb` (geometry, one UV atlas) with `shaper-casting-base.jpg` (albedo) and `shaper-casting-orm.jpg` (R occlusion, G roughness, B metalness) |
| `common.py` | helpers shared by the scripts |

Tool: Blender 5.3.1 as the `bpy` Python wheel (PyPI), Cycles on CPU, OpenImageDenoise, AgX view transform for the plate. The scripts convert the station's three.js frame (1 unit = 100 mm, y up) to Blender metres.

```
pip install --target /tmp/bpylib bpy==5.3.1 numpy pillow
PYTHONPATH=/tmp/bpylib python3 casting.py <outdir> 2048 32          # about 10 min on 4 CPU cores
PYTHONPATH=/tmp/bpylib python3 room.py <outdir> 1.0 96              # plate.png and pano.exr
PYTHONPATH=/tmp/bpylib python3 tohdr.py <outdir>/pano.exr <outdir>/machine-shop.hdr 30 2
```
Then convert `plate.png` to `machine-shop-plate.jpg` (JPEG quality 82). The camera (`EYE`, `TARGET`, `H_HALF_TAN`, `PLATE_ASPECT` in `room.py`) and the sun direction must equal `VIEW` and `LIGHT` in `../../shaperView.ts`; the window of the casting must equal `WINDOW` there. Cycles sampling is not bit-reproducible, so the files are checked by hash (`../PROVENANCE.md`, `tests/bootstrap/plant-shaper-assets.test.mjs`), not regenerated in CI.
