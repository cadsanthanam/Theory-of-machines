# Sources of the beam engine house station's rendered assets

Original work of this repository, written for the Plant visit. No photograph, scan, downloaded model, texture or AI-generated image is used: every shape is a primitive built in code, every material is procedural.

| Script | Makes |
|---|---|
| `house.py` | `beam-house-plate.jpg` (the rendered beam engine house seen by the fixed station camera) and `pano.exr`, the lighting map rendered from the same room |
| `beam.py` | `beam-casting.glb` (geometry, one UV atlas) with `beam-casting-base.jpg` (albedo) and `beam-casting-orm.jpg` (R occlusion, G roughness, B metalness) |
| `../../../M05-quick-return-mechanisms/assets/src/tohdr.py` | `beam-house.hdr` from `pano.exr` (Radiance RGBE, 256 x 128, highlights clamped at 30) |

Tool: Blender 5.3.1 as the `bpy` Python wheel (PyPI), Cycles on CPU, OpenImageDenoise, AgX view transform for the plate. The helpers in the shaper's `common.py` convert the station's three.js frame (1 unit = 100 mm, y up) to Blender metres. Same building, windows and sun as the other plant stations; the camera differs.

```
pip install --target /tmp/bpylib bpy==5.3.1 numpy pillow
PYTHONPATH=/tmp/bpylib python3 house.py <outdir> 1.0 64               # plate.png and pano.exr, about 4 min on 4 CPU cores
PYTHONPATH=/tmp/bpylib python3 ../../../M05-quick-return-mechanisms/assets/src/tohdr.py <outdir>/pano.exr <outdir>/beam-house.hdr 30 2
PYTHONPATH=/tmp/bpylib python3 beam.py <outdir> 1536 32               # casting.glb, casting-base.jpg, casting-orm.jpg, about 4 min
```
Then convert `plate.png` to `beam-house-plate.jpg` (JPEG quality 82), re-save the ORM map at JPEG quality 80, and name the files as in `PROVENANCE.md`. The camera (`EYE`, `TARGET`, `H_HALF_TAN`, `PLATE_ASPECT` in `house.py`) and the sun must equal `VIEW` and `LIGHT` in `../../beamView.ts`; the beam pivot D and the crank shaft O in `beam.py` (`DX`, `DY`, `OX`, `OY`, `RH`) must equal `BEAM` there (`d`, the frame turned by `rho`, `housing`). Cycles sampling is not bit-reproducible, so the files are checked by hash (`../PROVENANCE.md`, `tests/bootstrap/plant-beam-assets.test.mjs`), not regenerated in CI.
