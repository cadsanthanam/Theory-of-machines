# M01 PoC qualification report — INCOMPLETE / BLOCKED

13 December 2026. This is an interim execution record in the requested final-report location, not a final qualification, certification or release approval. The dependency gate is still open. See the JSON companion for exact identities, evidence and WP dispositions.

## Verified baseline and scope

Branch `repair/m01-f05` matched the requested initial commit `f926f0e9c211d964c654242c8b614e82838edfe4` and tree `a62986c1169b6a57795fe8166ba7a60be11fbc80`. Original development is an ancestor (7 commits ahead, 0 behind); the repaired source is the immediate parent of that baseline. The integration report is a direct descendant of its sealed integration source. No merge of later topics. The last executed workflow source is `7c104297893b864dee1221874ff8429d29e9c1be` (tree `292bc89b24cbde89f8f03cc1d08b2261274ab698`). This report's containing commit is documentation-only and is not itself a tested application build.

Native shell: Node 22.16.0/npm 10.9.2/TypeScript 5.8.3, native Git DNS unavailable, Chromium/Playwright executable present but not pinned-qualified. GitHub connector supports read/write, job logs and actual artifact retrieval, but not direct new workflow dispatch. A dedicated read-only, branch/path/parent-restricted push resolver was used for the authorized dependency work; no deployment permissions. Three hosted runs; no repeated unchanged failure.

## Executed dependency checks

| Run | Result | Artifact |
|---|---|---|
| [49134020168](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49134020168) | FAIL checkout depth; parent absent | 16684637201 (runner digest only) |
| [49134080707](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49134080707) | Pinned registry, install, lock identities, imports passed; FAIL missing R3F license text | [16684825613](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49134080707/artifacts/16684825613) |
| [49134347859](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49134347859) | 12 exact tarball probes; original candidate reproduced, npm audit zero findings; deliberate FAIL no eligible bundled license | [16685060886](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49134347859/artifacts/16685060886) |

Both later artifacts downloaded and SHA-256 checked against actual Actions metadata. Actual pinned Node 24.23.0/npm 11.21.3; exact candidate Three 0.187.0, R3F 9.8.2 and types 0.187.0; OrbitControls imports from same Three package. React/DOM 19.1.10 unchanged. 292 installed packages, 370 lock entries, 30 direct dependencies, zero prior lock identity changes. Candidate lock SHA-256 `d1958b0ad469d3a595c5f7697e6ab187c42eca5f5d8b8303973926613c2769b3`; candidate package SHA-256 `4c00b844d7879b5e2150e09e8b25e50d5d81c6ba10eb173345de864da272a6ec`. Strict npm peer installation with scripts disabled for candidate inspection passed; full application npm installation, typecheck and browser execution NOT RUN. Third run audit reports zero known vulnerabilities (not proof of absence of vulnerabilities). Three CJS deprecation warning retained. No manual construction of package lock.

License blocker: R3F npm metadata is MIT; required packaged license text absent in all 12 tested stable versions. Official upstream v9.8.2 tag resolves to `d74622ea8ed717f7212d7e19d65ff3e325508389` with MIT license blob `493cfb3c8335c31bea327e0e27a8cb22004111d7`; its package manifest says 9.8.1. Registry gitHead `e6ec3506ebf7879c26bd5ac27986b5d4421f3254` is unresolvable through GitHub. No exact source-to-published-package provenance claim or notice-verifier exception made. Resolve exact package notice/provenance or obtain independent review of a narrowly pinned upstream-license fallback before lock admission. No broad verifier relaxation; no further blind resolver runs.

## Supplementary numerical verification

Actual model bytes rehashed to Git blob `cfc795db50c1537efa74924b621fa3d250cdcbf9` and SHA-256 `22ff5808a39f848b6de0b9f05cd7db66268690d459e439bd679e5aa9bcfc7ec5`. Strict TypeScript 5.8.3 compilation followed by Node 22.16.0 direct execution against a separate quaternion sandwich oracle, seed 20261213, all six joints, 600 poses, all 11 drives, 33,673 assertions PASS. Maximum rotation element error 5.551115123125783e-16; translation 1.734723475976807e-18 m; anchor 1.3877787807814457e-17 m; orthogonality/determinant errors each 4.440892098500626e-16; rigid-distance error 1.0408340855860843e-17 m; drive-switch parity exact. Includes closed boundaries, mixed signs and rejection of nonfinite/out-of-domain inputs. No original tolerance weakened. The actual original native Vitest inventory has not been executed. This is supplementary evidence only, not independent faculty or WebGL qualification. External archive `M01-20261213-supplementary-model-evidence.tar.gz`, 5344 bytes, SHA-256 `ac64187611cba7eb4daf8c67999228fe5110cd16ecc1425a1e65489779a2a68a` includes source, compiled model, probe, result and verified checksums; retain separately. No source/renderer changes.

## Disposition

- WP01: PASS execution capability and requested baseline check; full repository/source audit not completed
- WP02: BLOCKED candidate generated and audited; license admission failed
- WP03: BLOCKED
- WP04: PARTIAL existing model independently exercised; 2D/3D parity NOT RUN
- WP05: BLOCKED
- WP06: BLOCKED
- WP07: NOT RUN fresh application qualification
- WP08: NOT RUN fresh complete learning-content audit
- WP09: NOT RUN
- WP10: NOT RUN
- WP11: NOT RUN
- WP12: NOT RUN
- WP13: NOT RUN
- WP14: PARTIAL isolated 600-pose probe PASS, cumulative inherited suite and renderer NOT RUN
- WP15: PARTIAL read-only dependency workflow executed, final native qualification workflow not created or run
- WP16: NOT RUN
- WP17: NOT RUN
- WP18: BLOCKED
- WP19: NOT RUN no deployment authorized
- WP20: Preserved release and review gates; no new approvals
- WP21: PARTIAL non-forced scoped workflow and documentation checkpoints only

Levels 1–3 NOT ACHIEVED; levels 4–5 remain BLOCKED. Existing 2d-only draft, 49 expected unit titles and 48 expected browser executions per ordinary mode retained, not re-discovered natively. No complete source audit, full native application qualification, browser screenshot, GPU measurement, deployment or actual demonstration build produced in this execution. Previously sealed evidence unchanged. Current baseline review startup is in the guide; it is not an 8–12-minute qualified demonstration. No M02 work.
