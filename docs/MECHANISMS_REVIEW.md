# Mechanisms central academic review — 4 December 2026

Non-normative coordinator record. Baseline development 553a49a2f4c7564d15c1b1cfc318a47d62aead02; Master blob d572d394dee2c0eaab2458b838c41de24042039f. Seven exact branch SSOTs were retrieved and inspected for section inventory, scope, scientific contracts, selected equations/solutions, dependency ownership, identifiers, reference evidence and readiness. This is a targeted cross-topic technical review, not an exhaustive independent reproduction of every answer, original image or source citation. Source DOCX identity rechecked privately and matches the existing source record; full embedded-image source/rights review remains blocked. No independent faculty reviewer or formal owner approval inferred.

| Topic | Author branch head | Original blob | Character count | Central hardening |
|---|---|---|---:|---|
| M02 | 08fe83511b7e899e4501b9623a14836602f463c1 | 9ae7da216e37cabf2375995f5a75dbf039f78a8b | 58168 | Exceptional mobility and rank/count separation |
| M03 | 33b6024e7f0e97e101e8eed560ea58a47d485b0e | 7c72325e135fa2775d36a8968a58eee1ae8c7935 | 105977 | Continuous input adapter proposal; assessment ID mapping |
| M04 | 9c2073a6c1ca77cd2a065f763c753917eb970eb3 | cd20ecb2cd6dad16dcddcac77e431a075aa26013 | 44179 | Inversion/derivative ownership, event conditioning |
| M05 | 7cb688a5f7ac9e8ec62d0d8b709af365eb901b82 | 9be43c0b980f2deb9ee0e0eac0786fd8cbff24a4 | 58038 | Original Whitworth replacement and timing checks |
| M06 | 19f229543c5de0e4b6ea22af42b8a6a014815244 | bb8c7551bae33f46e524d1fbe2c8e2c4e388aba5 | 48615 | Phase and zero-rate/orbit distinctions |
| M07 | ee5cbf7df5420ff0f847e083e3b04ee71e1c3e3f | 12a199aed51e63952f0a7e656a6d97b48c36b589 | 59104 | Assessment IDs corrected; boundary and sampled error rules |
| M08 | d53015e2973223cb99a06203e79891c8d1c29915 | 305a41225d5d63b8cab4329f01b387448a13c7a8 | 70902 | Continuous owner dependency and assessment ID mapping |

## Executed central numerical checks

Actual isolated JavaScript binary64 calculations, not pinned toolchain, production solver, browser or GitHub CI. Exact small integer row elimination for M02; cosine-law bearing construction for M03/Watt; direct quadratic slider root; slot/rod geometry with 36,001 uniformly spaced angle samples per quick-return model plus exact endpoints; independent line intersection and central finite difference (dt=1e-5 s) for Oldham; direct inverse/toggle/steering and dyad arithmetic; off-grid four-bar geometry. Expected values taken from exact branch drafts (rounded where shown); off-grid closure expected from input lengths. Comparisons use explicitly listed absolute tolerance, not production acceptance tolerances. 35/35 comparisons passed. Failures remain blocking, not suppressed.

| Topic | Case | Actual | Expected | Absolute tolerance | Result |
|---|---|---:|---:|---:|---|
| M02 | F05 rank | 6 | 6 | 0 | PASS |
| M02 | F14 rank | 5 | 5 | 0 | PASS |
| M02 | F23 rank | 5 | 5 | 0 | PASS |
| M02 | F07 rank | 2 | 2 | 0 | PASS |
| M03 | A005 Bx mm | 73.97120870371086 | 73.9712087037 | 1e-8 | PASS |
| M03 | A005 By mm | 42.7762238557514 | 42.7762238558 | 1e-8 | PASS |
| M03 | A007 120° infeasible | 1 | 1 | 0 | PASS |
| M03 | A007 branch angle equality | 0 | 0 | 1e-12 | PASS |
| M04 | P013 x m | -0.11958260743101398 | -0.11958260743 | 1e-10 | PASS |
| M04 | P015 guide O x m | -0.12440306508910551 | -0.12440306509 | 1e-10 | PASS |
| M04 | P016 rod-fixed distance m | 0.116619037896906 | 0.1166190379 | 1e-10 | PASS |
| M05 | CSL xmin m | 0.21953499147727867 | 0.219534991477279 | 1e-12 | PASS |
| M05 | CSL xmax m | 0.3795349914772787 | 0.379534991477279 | 1e-12 | PASS |
| M05 | CSL sampled min m | 0.21953499151869094 | 0.219534991477279 | 2e-9 | PASS |
| M05 | CSL sampled max m | 0.37953499143783365 | 0.379534991477279 | 2e-9 | PASS |
| M05 | WH xmin m | 0.09 | 0.09 | 1e-12 | PASS |
| M05 | WH xmax m | 0.21 | 0.21 | 1e-12 | PASS |
| M05 | WH sampled min m | 0.0900000000005437 | 0.09 | 2e-9 | PASS |
| M05 | WH sampled max m | 0.20999999999873137 | 0.21 | 2e-9 | PASS |
| M05 | Q upper bound | 3.8820314536536187 | 3.882031453654 | 1e-12 | PASS |
| M06 | O3 Cx m | 0.009000000000000001 | 0.009 | 1e-12 | PASS |
| M06 | O3 Cy m | 0.005196152422706632 | 0.00519615242271 | 1e-12 | PASS |
| M06 | O3 signed vx m/s | 0.08313843840842064 | 0.0831384387633 | 1e-8 | PASS |
| M06 | O3 signed vy m/s | -0.04799999979519103 | -0.048 | 1e-8 | PASS |
| M06 | Y3 Xdot m/s | 0.15000000000000002 | 0.15 | 1e-12 | PASS |
| M07 | W2 Q001 signed normal mm | -0.13112170234744536 | -0.131122 | 0.000001 | PASS |
| M07 | W2 Q001 tangent mm | 13.102089624484213 | 13.10209 | 0.000001 | PASS |
| M07 | Peaucellier Q002 y mm | -17.538492595491668 | -17.538493 | 0.000001 | PASS |
| M07 | toggle Q003 signed ratio | 1.8660254037844388 | 1.866025 | 0.000001 | PASS |
| M07 | steering Q004 outer deg | 29.560016035382905 | 29.560016 | 0.000001 | PASS |
| M08 | A006 circle radius mm | 50 | 50 | 0 | PASS |
| M08 | V027 nominal tangent d mm | 90 | 90 | 0 | PASS |
| M08 | off-grid candidate coupler closure m | 0.095432 | 0.095432 | 1e-12 | PASS |
| M08 | off-grid candidate rocker closure m | 0.075654 | 0.075654 | 1e-12 | PASS |
| M08 | old lattice rejects candidate | 1 | 1 | 0 | PASS |

## Approval decision matrix

| Topic | Academic draft | Before Phase B scope acceptance | Before T2 |
|---|---|---|---|
| M02 | Review candidate | independent faculty review of exceptional constraints, teaching time and source dispositions | M01 Q4, approved rights and scope |
| M03 | Review candidate | preserve historic fixture versions, review source gaps and assessment mapping; lattice lesson scope separate from future continuous adapter | M01/M02 gates; approve exact owner API and original lesson |
| M04 | Review candidate | review inversion terminology, chart mapping, continuous event guards and source examples | approved canonical frame API and predecessor gate |
| M05 | Review candidate | accept original Whitworth replacement instead of ambiguous source stroke, verify all answer keys | approved topology/scope and predecessor gate |
| M06 | Review candidate | review incomplete source coverage, original replacements, signed phase/orbit and zero states | predecessor gate and approved exact model scope |
| M07 | Review candidate | approve four selected models, P009–P012 mapping, numeric event policy and source disposition | M03 compatible position API and predecessor gate |
| M08 | Review candidate | static dyad and guide scope separately reviewed; approve proposed M03 extension design before freezing guide contract | approved continuous M03 owner API with actual qualification; no duplicate solver |

All seven are recommended for owner/independent faculty review, not unconditional T1 approval. The central candidate may be used for further academic hardening only. No T2, release-enabled manifest, shared code, master change, dependency change, deployment or Actions dispatch. All original author branches retained. Before unconditional T1 approval: independently reproduce every problem/fixture, review all relevant source text/images and publication rights, verify syllabus coverage and exact prerequisite/owner edges, accept U7 policies, and obtain named owner + independent faculty/science signoffs. M01 F05 remains independently blocked. Review branch must not be merged or promoted solely from this ledger.
