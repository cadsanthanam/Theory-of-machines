# Sources of the wiper design station's rendered assets

Original work of this repository, written for the Plant visit. No photograph, scan, downloaded model, texture or AI-generated image is used: every shape is a primitive built in code, every material is procedural.

| Script | Makes |
|---|---|
| `office.py` | `pivot-office-plate.jpg` (the rendered empty design office seen by the fixed station camera) and `pano.exr`, the lighting map rendered from the same room |
| `board.py` | `pivot-casting.glb` (geometry, one UV atlas, one mesh named `base`) with `pivot-casting-base.jpg` (albedo) and `pivot-casting-orm.jpg` (R occlusion, G roughness, B metalness) |
| `../../../M05-quick-return-mechanisms/assets/src/tohdr.py` | `pivot-office.hdr` from `pano.exr` (Radiance RGBE, 256 x 128, highlights clamped at 30) |

Tool: Blender 5.3.1 as the `bpy` Python wheel (PyPI), Cycles on CPU, OpenImageDenoise, AgX view transform for the plate. The helpers in the shaper's `common.py` convert the station's three.js frame (1 unit = 100 mm, y up) to Blender metres; `office.py` replaces `box` so a rotated box turns about its own centre. Same building, windows and sun as the other plant stations; the camera differs.

```
pip install --target /tmp/bpylib bpy==5.3.1 numpy pillow
PYTHONPATH=/tmp/bpylib python3 office.py <outdir> 1.0 64              # plate.png and pano.exr
PYTHONPATH=/tmp/bpylib python3 ../../../M05-quick-return-mechanisms/assets/src/tohdr.py <outdir>/pano.exr <outdir>/pivot-office.hdr 30 2
PYTHONPATH=/tmp/bpylib python3 board.py <outdir> 1536 32               # casting.glb, casting-base.jpg, casting-orm.jpg
```
Then convert `plate.png` to `pivot-office-plate.jpg` (JPEG quality 82), re-save the ORM map at JPEG quality 80, and name the files as in `PROVENANCE.md`. The camera (`EYE`, `TARGET`, `H_HALF_TAN`, `PLATE_ASPECT` in `office.py`) and the sun must equal `VIEW` and `LIGHT` in `../../pivotView.ts`; the board tilt, its middle (`TILT`, `BOARD_POS`), the scale `K` and the paper in `board.py` must equal `BOARD` there. Cycles sampling is not bit-reproducible, so the files are checked by hash (`../PROVENANCE.md`, `tests/bootstrap/plant-pivot-assets.test.mjs`), not regenerated in CI. `PROXY=1` makes `office.py` draw a stand-in slab where the board stands, for checking the composition.
