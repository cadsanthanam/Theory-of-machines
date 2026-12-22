# Sources of the engine exhibit's rendered assets (engine and pump house; Plant stations 4 and 1)

Original work of this repository, written for the Plant visit. No photograph, scan, downloaded model, texture or AI-generated image is used: every shape is a primitive built in code, every material is procedural.

| Script | Makes |
|---|---|
| `house.py` | `engine-house-plate.jpg` (the rendered engine and pump house seen by the fixed station camera) and `pano.exr`, the lighting map rendered from the same room |
| `engine.py` | `engine-casting.glb` (geometry, one UV atlas) with `engine-casting-base.jpg` (albedo) and `engine-casting-orm.jpg` (R occlusion, G roughness, B metalness) |
| `topics/M05-quick-return-mechanisms/assets/src/tohdr.py` (from the repository root) | `engine-house.hdr` from `pano.exr` (Radiance RGBE, 256 x 128, highlights clamped at 30) |

Tool: Blender 5.3.1 as the `bpy` Python wheel (PyPI), Cycles on CPU, OpenImageDenoise, AgX view transform for the plate. The helpers in the shaper's `common.py` (`topics/M05-quick-return-mechanisms/assets/src/`, found by the two scripts through a path relative to this folder) convert the station's three.js frame (1 unit = 100 mm, y up) to Blender metres. Same building, windows and sun as the shaper room and the fixture bay; the camera differs.

```
pip install --target /tmp/bpylib bpy==5.3.1 numpy pillow
PYTHONPATH=/tmp/bpylib python3 house.py <outdir> 1.0 64               # plate.png and pano.exr, about 4 min on 4 CPU cores
PYTHONPATH=/tmp/bpylib python3 ../../../../../../topics/M05-quick-return-mechanisms/assets/src/tohdr.py <outdir>/pano.exr <outdir>/engine-house.hdr 30 2
PYTHONPATH=/tmp/bpylib python3 engine.py <outdir> 1536 32             # casting.glb, casting-base.jpg, casting-orm.jpg, about 5 min
```
Then convert `plate.png` to `engine-house-plate.jpg` (JPEG quality 82), re-save the ORM map at JPEG quality 80, and name the files as in `PROVENANCE.md`. The camera (`EYE`, `TARGET`, `H_HALF_TAN`, `PLATE_ASPECT` in `house.py`) and the sun must equal `VIEW` and `LIGHT` in `../../engineView.ts` (the exhibit's view, beside `assets/`); the crank pivot O, the bore, the cylinder wall and the head face in `engine.py` (`OX`, `OY`, `BORE`, `WALL`, `HEAD`) must equal `ENGINE` there. Cycles sampling is not bit-reproducible, so the files are checked by hash (`../PROVENANCE.md`, `tests/bootstrap/plant-engine-assets.test.mjs`), not regenerated in CI.
