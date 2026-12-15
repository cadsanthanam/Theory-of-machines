# Repository map

Non-normative navigation aid; Master A1–A3/P2 govern ownership. One application, one topic directory per topic. Existing paths are preserved unless a tested migration is authorized.

| Path | Ownership |
|---|---|
| SSOT.md | Common normative platform specification |
| TOPICS.md | Stable catalogue metadata seed |
| AGENTS.md, README.md, docs/ | Agent handoff, current status and local operational instructions |
| src/app/ | Shell, navigation, session orchestration and common screen composition |
| src/shared/ | Reusable UI, catalogue types, storage and future approved shared model-neutral contracts |
| src/shared/ui/ | Shared presentational components |
| src/course-catalogue.ts, src/topic-registry.ts | Generated, ignored; never edit manually |
| topics/<ID>-<slug>/ | Vertical slice: sole topic SSOT, typed manifest, lesson, model, views and local assets/tests/reference |
| tests/bootstrap/, tests/scaffold/ | Common integration/browser tests and existing historical M01 tests |
| scripts/ | Registry, toolchain, build, local qualification and publication utilities |
| deployment/ | Promotion input and verified historical deployment evidence |
| preview/ | Frozen historical M03 demonstration; not the current native application |
| chapters/<ID>-<slug>/ | Draft chapter-level proposals (master plan and proposed chapter SSOT). Not normative and not implementation authority unless a master revision adds a chapter specification type (P2) |
| archive/ | Non-normative history |
| .github/workflows/ | Manual cumulative CI and controlled Pages publication |

New topic material belongs together. Keep pure scientific functions separate from rendering and UI state. Prefer model.ts for small models; split into model/ and view/ only when complexity warrants it. New topic tests belong under that topic's tests/; update test discovery and coverage gates when first adding them. Existing M01 tests in tests/scaffold/ are intentionally retained until a verified migration. No untested bulk relocation of runtime code or evidence. No global content/models/experiments trees duplicating a topic. Topic reference/ contains cleared references or locators, never restricted originals.

Generated local data: node_modules/, dist/, w1-evidence/, local-evidence/, and generated registry/catalogue are ignored. Keep unrelated private-reference/ outside public history. Avoid manual editing of generated registry, build output or evidence reports. Preserve exact legacy paths and bytes; publishing scripts and tests depend on them.
