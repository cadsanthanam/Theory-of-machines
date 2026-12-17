# Sources of the fixture bay station's rendered assets

Original work of this repository, written for the Plant visit. No photograph, scan, downloaded model, texture or AI-generated image is used: every shape is a primitive built in code, every material is procedural.

| Script | Makes |
|---|---|
| `bay.py` | `fixture-bay-plate.jpg` (the rendered bay seen by the fixed station camera) and `pano.exr`, the lighting map rendered from the same bay |
| `table.py` | `fixture-table.glb` (geometry, one UV atlas) with `fixture-table-base.jpg` (albedo) and `fixture-table-orm.jpg` (R occlusion, G roughness, B metalness) |
| `../../../M05-quick-return-mechanisms/assets/src/tohdr.py` | `fixture-bay.hdr` from `pano.exr` (Radiance RGBE, 256 x 128, highlights clamped at 30) |

Tool: Blender 5.3.1 as the `bpy` Python wheel (PyPI), Cycles on CPU, OpenImageDenoise, AgX view transform for the plate. The helpers in the shaper's `common.py` convert the station's three.js frame (1 unit = 100 mm, y up) to Blender metres.

```
pip install --target /tmp/bpylib bpy==5.3.1 numpy pillow
PYTHONPATH=/tmp/bpylib python3 bay.py <outdir> 1.0 64               # plate.png and pano.exr, about 3 min on 4 CPU cores
PYTHONPATH=/tmp/bpylib python3 ../../../M05-quick-return-mechanisms/assets/src/tohdr.py <outdir>/pano.exr <outdir>/fixture-bay.hdr 30 2
PYTHONPATH=/tmp/bpylib python3 table.py <outdir> 2048 32           # casting.glb, casting-base.jpg, casting-orm.jpg, about 6 min
```
Then convert `plate.png` to `fixture-bay-plate.jpg` (JPEG quality 82), re-save the ORM map at JPEG quality 80, and name the files as in `PROVENANCE.md`. The camera (`EYE`, `TARGET`, `H_HALF_TAN`, `PLATE_ASPECT` in `bay.py`) and the sun must equal `VIEW` and `LIGHT` in `../../fixtureView.ts`; the pin positions A (0, 9.5) and D (6, 9.5) and the plate in `table.py` must equal `FIXTURE` there. Cycles sampling is not bit-reproducible, so the files are checked by hash (`../PROVENANCE.md`, `tests/bootstrap/plant-fixture-assets.test.mjs`), not regenerated in CI.
