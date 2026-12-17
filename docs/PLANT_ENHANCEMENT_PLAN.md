# Plant visit enhancement plan (proposal)

Status: proposal of 16 December 2026 for owner decision. Non-normative: it changes no SSOT, gate or approval. Anything it adds to the spec goes through the chapter SSOT (PV1 to PV14, R1 to R8) in the PR that builds it. Tags: `[Repo]` read from `development` at 16bed44; `[Verified]` read from the npm registry or the package source on 16 December 2026; `[Unverified]` not checked, so check before relying on it.

## 1. Where the plant is now `[Repo]`

One station, a code-built generic shaper (`topics/M05-quick-return-mechanisms/PlantScene.tsx`, 107 lines). It uses box and cylinder primitives, so it fails R3 (the SSOT says so). Light is three.js `RoomEnvironment`, a procedural room, not a bundled map (R5). The learner can pick one of three crank radii, press Play, and toggle X-ray (a faded casing). The shell already has the full, light and poster rungs and a frame-rate probe. Part tapping, the schematic inset and the reference machine (OI-11) are listed as open. Poses come from `model.ts` through a shared store, which is the rule to keep (X3).

## 2. Interaction design (minimal)

Principle: the learner changes a part, not a slider. PV5 allows discrete choices only and X1 allows three what-if cards at a time, so the panel offers three choices for the one part selected.

1. **Select.** Click, tap or keyboard on a part. Hovered part gets an outline and the pointer cursor; selected part is outlined and the others dim slightly. A chip names it with its one-line role (PV6, Concepts wording).
2. **Change.** A small panel (side card on desktop, bottom sheet on narrow screens) shows at most three choices for that part, for example Crank radius 80, 100, 120 mm. Choosing applies it to the model, the 3D machine and the schematic together, then the one outcome line states the result and reason (PV2).
3. **Reject honestly.** A choice the model rejects (`validateCsl`, for example rod length outside 1.1 to 3 times L) shows the model's reason and no motion (PV5).
4. **Undo and reset.** Undo reverts the last change (one level, shown only after a change). Reset station restores the start case. Both live in the existing control row or More, so the five-control rule (PV3) holds.
5. **Keyboard and touch.** The canvas cannot take focus per mesh. A plain DOM "Parts" list (arrow keys, Enter, Esc) drives the same selection state. Invisible, slightly enlarged hit proxies give 44 px touch targets; a drag moves the camera, a tap selects. The poster rung gets the same panel on the 2D schematic.
6. **Honest scope.** Only parameters the topic model owns can be what-ifs (M05: d, r, L, rod length, speed). Swapping a cosmetic part (tool type, ram colour) would suggest an effect the model does not have (PV14), so it is excluded. Swapping the drive type (for example crank and slotted lever to Whitworth) needs a second approved model and is a later step.
7. **Not stored.** Selection, hover and dimming are display state, never in run records.

## 3. Realism reachable with open source only

| Upgrade | How | Cost and rule |
|---|---|---|
| Real part shapes (R3), biggest gain | Build each part in code from profiles: `ExtrudeGeometry` with bevels and holes, `LatheGeometry` for shafts and hubs, `InstancedMesh` for bolts, a real slot, dovetail ways, tool post. Moving parts stay parametric so r, L and rod choices rebuild them | No licence or asset. Needs a reference drawing (OI-11) |
| Colour fidelity | Use `NeutralToneMapping` (exists in three 0.187.0 `[Verified]`) instead of ACES so link colours (X2) are not shifted | One constant |
| Materials | A small PBR set (painted casting, machined steel, brass) from `MeshStandardMaterial`; bevels give the highlight that reads as metal | Procedural, no textures at first |
| Light (R5) | Replace `RoomEnvironment` with one bundled CC0 HDRI (1k), loaded with the three `HDRLoader` and PMREM once; keep `RoomEnvironment` for the light rung | Rights record per PV12. Poly Haven licence is `[Unverified]` here (host blocked); verify on its own page at intake |
| Soft shadow | One directional light, `PCFShadowMap` (R3F `shadows="percentage"`; `PCFSoftShadowMap` is deprecated and gone in three 0.187, corrected in phase 4), 1024 map, shadows updated only while playing (`autoUpdate`/`needsUpdate` exist `[Verified]`), full rung only | Subtle: R5 forbids distracting shadows |
| Real cutaway | Material clipping planes (`localClippingEnabled` exists `[Verified]`) instead of fading a box | Display only (PV7). Dropped in phase 4: the X-ray fade already meets PV7, and a cutaway control would break the five-control rule (PV3) |
| Context | Floor, safety lines, generic nameplate. No maker names (R1) | Restrained (R6) |
| Post-processing | Not by default. Outline can be done with an inverted-hull mesh, antialiasing with MSAA | See section 4 |

## 4. Tech stack review

Measured with an esbuild probe (minified, gzip level 9) on three 0.187.0 and R3F 9.8.1 as pinned in the repo. This is a probe, not the repo's Vite build, so confirm with `verify-dist` in the PR that adds anything.

| Item | Version, licence `[Verified]` | React 19 and three | Gzip cost over a bare R3F scene (253 KB) | Verdict |
|---|---|---|---|---|
| three addons (OrbitControls, GLTFLoader, HDRLoader, OutlinePass) | in three 0.187.0, MIT | n/a | +31 KB (loaders and controls) | **Use**, already a dependency |
| `@react-three/fiber` | 9.8.1 pinned; 9.8.2 is latest, MIT | peer react `>=19 <19.4`; repo has 19.1.10 | base | **Keep**. Picking uses its built-in pointer events |
| `@react-three/drei` | 10.7.9, MIT | peer react `^19`, fiber `^9`, three `>=159` | +76 KB (Html, CameraControls, ContactShadows, Edges); +99 KB with Bounds, Outlines, useGLTF too | **Do not add now.** Its defaults fetch from the network (Draco decoder from gstatic, HDRI and matcap from githack, seen in the 10.7.9 source), which breaks D2. Reconsider for one helper only, with local paths |
| `postprocessing` and `@react-three/postprocessing` | 6.39.6 (Zlib) and 3.2.2 (MIT) | peer three `>=0.168 <0.188`, so it blocks a three upgrade past 0.187 | +104 KB (outline, SMAA); +184 KB with N8AO (ISC) | **Defer.** Only if a measured need remains after phase 4 |
| Physics (`@react-three/rapier` 2.2.0, `cannon-es` 0.20.0 MIT) | rapier npm licence field is empty, `[Unverified]` | peers match | n/a | **Reject.** Poses are model-owned (X3, master SSOT: no physics engine) |
| `@react-three/a11y` | 3.0.0, MIT | peer react `>=18`; behaviour on React 19 `[Unverified]` | n/a | **Reject.** The DOM Parts list is simpler and fully ours |
| `three-mesh-bvh` | 0.10.1, MIT | peer three `>=159` | n/a | **Skip.** About ten meshes need no BVH |
| `@gltf-transform/cli` and `core` | 4.5.1, MIT | dev tool only | 0 in bundle | **Use only if** phase 5 happens |
| Blender | GPL-3.0 on PyPI `bpy` 5.3.1 `[Verified]`; effect of the licence on exported files `[Unverified]` | dev tool only | 0 | Optional authoring |
| CadQuery | 2.8.0, Apache-2.0 on PyPI `[Verified]`; GLB export `[Unverified]` | dev tool only | 0 | Optional authoring, scriptable and reproducible |

Compression: the meshopt and Draco decoders are WebAssembly (the meshopt decoder is, `[Verified]`), which conflicts with the CSP rule (D2: no `unsafe-eval`; WASM policy is open). Use `KHR_mesh_quantization`, which three's `GLTFLoader` supports `[Verified]`, with plain gzip transfer, so no decoder is shipped.

Net: **no new runtime dependency is needed for phases 1 to 4.** The existing 2 MiB gzip lazy cap (`verify-dist`) and the 30 fps target stay unchanged (AM-10).

## 5. Phased PR sequence (each docs-or-code PR to `development`, one concern)

| # | PR | Acceptance checks | Needs |
|---|---|---|---|
| 1 | Part registry, picking, outline, DOM Parts list, one-part panel, Undo | Click, tap and keyboard reach the same state; hit proxy at least 44 px projected; axe clean; entry state within X1; a non-plant tab requests no 3D code; the 2D schematic and 3D agree after each choice; rejected choice shows the model reason; fps probe unchanged | Owner: Undo placement |
| 2 | More M05 choices from the model (L, rod length, d) | Each preset passes `validateCsl`, has a model test and a reference row; outcome sentence per choice | Faculty: preset values and wording (OI-05 stays open) |
| 3 | Real part shapes in code, material set, Neutral tone mapping | R3 checklist against a named reference; before and after screenshots; kinematic anchors match model joints (R2) | Owner: reference machine (OI-11); faculty recognition review (R8) |
| 4 | Bundled CC0 HDRI, soft shadow, clipping-plane cutaway, light rung | Asset record (author, source, licence page, hash) on the licences page; lazy gzip within 2 MiB; at least 30 fps median on the recorded reference devices; shadow map idle when paused | Owner: HDRI pick; reference devices (OI-12) |
| 5 | Optional: authored static casting as quantized GLB (Blender or CadQuery, glTF-Transform) | Provenance and hashes; node names match link IDs; size within budget; no WASM decoder | Only if code-built casting looks inadequate after PR 3 |
| 6 | Reusable kit for the next station (beam engine, station 3) | Registry, panel and lighting reused unchanged | After a student test of the M05 pilot |

## 6. Risks

- **Scope creep against "no overengineering".** Each PR above stands alone and can be stopped. Realism does not change learning unless it improves recognition (R8 compares with the rejected prototype).
- **A realistic body implies realism of physics.** Keep the PV14 line in More: ideal rigid links, no loads, friction or cutting forces.
- **Library defaults leak to the network.** drei's CDN defaults are the known case; a CI check for runtime external URLs should guard every phase.
- **Version coupling.** `postprocessing` caps three below 0.188 if adopted; R3F 9.8.2 exists but the repo pins 9.8.1, so changing it is a separate reviewed bump.
- **Touch conflicts.** Drag to orbit versus tap to select; test on real touch devices.
- **Licences.** HDRI and any texture are `[Unverified]` until checked on the source page; nothing is committed without that record (PV12).
- **Performance on low-end devices.** The light rung and the existing step-down probe must keep working; real devices are still unrecorded (OI-12).
- **Unapproved content.** Preset values, outcome sentences and the reference machine are not approved by faculty; the pilot stays labelled draft.

## 7. Decisions

The owner approved the plan on 16 December 2026 and delegated the four decisions below. They are made as follows, each with its reason. They are proposals for review under the SSOT, not approvals by faculty.

1. **Phases 1 to 4 with no new runtime dependency: yes.** Reason: picking, outline, cutaway and shadows are all in three.js and R3F already; the one library measured as useful (drei) fetches from CDNs by default and costs 76 to 99 KB gzip.
2. **Undo sits in the part panel, shown only after a change.** Reason: keeps the five default controls of PV3 and puts the control where the change happened.
3. **Reference machine (OI-11): none is named.** The station stays a representative generic shaper (R1 allows this, labelled so). Reason: no source for a named machine exists in the project, and a source cannot be invented. Realistic shapes in phase 3 follow common shaper practice and the M05 model's own dimensions; R8 sign-off against a real reference stays open and is stated in the station.
4. **Environment map: generated by a script in this repository, not downloaded.** A deterministic script writes a small equirectangular `.hdr` (a neutral studio of soft boxes) and records its hash. Reason: the Poly Haven licence could not be checked from the build environment, PV12 forbids assuming a licence, and an original file has clear rights (the repository's own licence). A third-party map can replace it later after a licence check on the source page.

## 8. Progress log

- **Phase 1, part picking (16 December 2026, preview only).** Six selectable parts (crank, slotted lever, connecting rod, ram, frame, cover) by pointer, touch, the Part selector (the keyboard and screen reader route) and, on the poster rung, the schematic. Selecting highlights the part and fades the others; display state only, never stored in records. Invisible hit proxies keep thin parts at least 44 px across at any stage size; a test reads the measured size. A part behind the cover turns X-ray on when selected. One-level-at-a-time Undo (history of 5) appears in the panel after a change; Reset station restores the start case. Only the crank has choices in this phase. The one-line role of each part is draft plain wording, not Concepts text and not faculty-approved. No new dependency; lazy 3D code grew by about 3 KB gzip.
- **Phase 2, what-if choices from the model (16 December 2026, preview only).** The lever (length L), connecting rod (length) and frame (pivot distance d) now each offer three choices beside the crank's three: 12 choices, 81 reachable cases, all accepted by `validateCsl`. Everything the station says about a choice is a tested property of the M05 model (`tests/what-if.test.ts`): stroke is 2 L r / d; lever length changes the stroke and not the time ratio; rod length changes neither; a longer crank speeds the return; wider pivots make the strokes more nearly equal. The 2D Experiment keeps the case from the Plant visit (it shows the values in its numbers and offers only the crank radius itself). Its drawing frame is larger so every case fits (the 2D drawing is about 17% smaller). The values 150, 210, 160, 240, 240 and 310 mm are proposals for faculty to confirm; none is a sourced figure.
- **Phase 3, real part shapes and materials (16 December 2026, preview only).** The 3D machine is redrawn from pure geometry builders (`geometry.ts`, no asset): slotted lever with a real pivot hole and slot, crank wheel with five lightening holes, rim, hub and pin, connecting rod with two eyes, slide block that fits the slot, ram with tool head and guide ways, cover with a raised rim and a bolt circle (instanced). Materials are grouped by role (casting, cover, steel, tool, dark) and the three role colours (crank blue, lever teal, ram violet) are kept. Tone mapping is Neutral (three.js `NeutralToneMapping`), which keeps the role colours true; ACES shifted them. Geometries are disposed on change and on unmount. Tests: 7 geometry unit tests (finite, hole and slot sizes follow d, r and the rod length, block fits the slot, wheel holds the largest pin circle, bolt circle) and an e2e render budget (measured about 31 draw calls, 34.6k triangles, no geometry leak over 8 rebuilds; test limits 80 calls and 150k triangles). The canvas exposes `data-cost` for this test. Not changed: poses stay model-owned; the poster rung and the 2D view are unchanged. Real-device frame rate is still not measured.
- **Phase 4, studio lighting and soft shadow (16 December 2026, preview only).** Lighting follows R5 with one environment map generated by a repository script, not downloaded (decision 4): `scripts/studio-hdr.mjs` writes a deterministic 512 by 256 Radiance HDR (gradient sky, key, fill and rim soft boxes); `scripts/generate-environment.mjs --check` fails if the committed `studio.hdr` differs. The file is 529,495 bytes (about 38 KB gzip), original work with no third-party material; its sha256 and licence are in `src/shared/plant/assets/PROVENANCE.md`, which `scripts/third-party-notices.mjs` adds to the licences page. The stage loads it with three's `HDRLoader` and `PMREMGenerator`; until it arrives, or if it cannot be fetched, it uses three's built-in `RoomEnvironment`, so the station always works. The full rung adds one directional light with a 1024 shadow map (`PCFShadowMap`); the light rung has no map, no shadow and requests no map; the poster rung requests none. `scripts/verify-dist.mjs` counts the map in the lazy budget (reported as `gzipHdr`). Canvas hooks for tests: `data-environment` (`studio`, `room`, `none`) and `data-shadows`. Corrections to this plan: the soft-shadow map type is `PCFShadowMap` (see section 3), and the clipping-plane cutaway was dropped (see section 3). Tests: 6 environment unit tests (deterministic, file equals generator, provenance hash, parses with `HDRLoader`, light comes from front and above) and 3 e2e tests (studio map fetched once from this site with shadows on; a failed fetch falls back to `room`; light and poster rungs request no map). Not measured: real-device frame rate with shadows.

## 9. Photoreal benchmark for the shaper station (17 December 2026, proposal for owner approval, preview only)

The owner asked for a Plant visit that looks like a rendered photograph of a machine in a bright workshop and gives an immediate industry feel. The reference image shows a floor-standing shaper with leader-line labels, a floating choice panel and a clean title bar. Tags as in the plan header.

**The gap, stated plainly.** Primitives built in code (phases 1 to 4) cannot match a rendered image: no real castings, no room, no global illumination. Light, shadow and material fidelity come from a renderer that traces light, which three.js does not do live. The reference image itself is an AI-generated picture (it carries no source), so it cannot be bundled and its rights are not ours.

**Routes considered.**

| Route | What it gives | Limits `[Verified]` unless tagged |
|---|---|---|
| (a) Third-party glTF PBR models and an HDRI (Poly Haven and similar) | Fast, photographic maps | `polyhaven.com`, `api.polyhaven.com` and `dl.polyhaven.org` are refused by this build environment's network (17 December 2026), so licence and file sizes could not be read from the primary source: `[Unverified]`. No suitable shaper model was found either. PV12 forbids assuming a licence |
| (b) AI-generated stills with hotspots | Highest likeness | Rights of generated images are undecided and are the owner's and faculty's call; stills cannot follow the learner's choices (crank radius, lever, rod, pivot) |
| (c) Hybrid, chosen | A rendered room as backdrop, a baked casting, live moving parts | Authoring tool is Blender (`bpy` 5.3.1 wheel, licence field GPL-3.0). That the rendered output is free of the tool's licence is the project's stated position but was not read from the Blender site here: `[Unverified]` |

**What was built (route c).** Everything is original work generated by scripts in `topics/M05-quick-return-mechanisms/assets/src/` from primitives and procedural materials, with no photograph, scan, downloaded asset or generated image:
1. `machine-shop-plate.jpg`: the empty workshop (concrete floor with window light patches, brick walls, bench, pegboard, electrical gear, a second machine) rendered by Cycles with the station's fixed camera. A matching `machine-shop.hdr` (256 by 128) rendered from the same room lights the machine, so reflections on steel are the room's own windows. The live key light is the sun of the plate, so the machine's soft shadow falls where the plate's own shadows fall.
2. `shaper-casting.glb` with an albedo map and one packed occlusion, roughness and metalness map: the static machine (base, column with window and bezel, arm over the ram, table with T-slots, vise, elevating screw, brass fittings), about 10k triangles, with contact shadow and grime baked in.
3. Live in three.js: the parts that follow the learner's choices (toothed bull gear, slotted lever, rod, ram and tool head, pivot bosses, ways), a clear guard sheet in the window, a soft shadow and a footprint on the floor.
4. DOM over the stage: title bar, status pill, leader-line labels (display only, hidden from assistive technology; the Part selector stays the keyboard route) and the choice panel floating beside the machine on wide screens, below the stage on narrow ones.

**Departures to review.** The reference shaper is mirrored here (tool on the right) because the model puts the ram's cutting end at +x. The role colours (crank blue, lever teal, ram and rod violet, chapter SSOT X2) are kept on the moving parts, so the machine is not one slate colour as in the reference. The casting is a teaching cutaway (a window in the column, open ways for the ram), not a copy of a named machine (OI-11 stays open). X-ray now clears the guard sheet's reflections instead of fading an opaque cover.

**Not verified.** Real-device frame rate (software WebGL only); Firefox and WebKit; screen readers; the Blender-output licence position above; faculty recognition review (R8).

## 10. Movable panel and surface realism (17 December 2026, owner request, preview only)

**Movable, hideable panel (owner: learners may want to close the bubble or move it for a better view of the plant).** The floating choice panel has a Move handle (mouse and touch drag with pointer capture, arrow keys 20 px or 60 px with Shift, Home to put it back) and a Hide button, both 44 px targets. The shift is limited so the panel stays on the stage, also when the stage or the panel changes size (`panelDrag.ts`, unit tested; e2e covers drag, edge limit, keys, hide, Undo while hidden). While hidden, a Parts and choices button stands in its place, with Undo when there is something to undo; Reset station was already in the control row. A Labels toggle hides the leader-line labels. Move and Hide exist only where the panel floats (not on a phone, not in the still-image view), where the panel stays below the stage as before. This adds window controls to PV3's five; PV3 now says so.

**Realism, within the constraints.** `[Verified]` the room plate already uses depth of field (f/2.2 on the machine). Added, all at zero download weight: a seeded fine-grain bump map made in code (`grain.ts`) on every machine material, so cast enamel and steel lose the clean CG sheen, and a soft vignette over the stage. Considered and not done: post-processing (a new dependency, rejected in the final decision), more baked maps (page weight, the ORM map is already the largest file), normal maps from Blender (a second bake and about 200 KB). `[Unverified]` real-device frame rate with the bump maps.

## 11. Next stations (17 December 2026)

The order of the other seven stations, the teaching loop every station follows and the per-station budget measurement are in [PLANT_GRAND_PLAN.md](PLANT_GRAND_PLAN.md). Station 2 (Fixture bay) is the first built under it. The generic panel, panel drag and grain of sections 8 to 10 now live in `src/shared/plant/`.
