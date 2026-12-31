# V02 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`v02_reference.py` is a topic-local independent reference script (standard library only, no code shared with the application, the chapter script or the V01 script). Run `py -3.11 -B v02_reference.py > v02_reference_output.txt` from this folder (elsewhere `python3 -B`). Its output is committed beside it and is cited by `../SSOT.md` as v02:L*n*.

`make_fixtures.py` writes `../draft/fixtures.json` (Phase B fixture data). It first re-runs `v02_reference.py` and stops unless the output reproduces `v02_reference_output.txt` (apart from line endings), then reads every expected number from a named line of that output. Run `py -3.11 -B make_fixtures.py` from this folder; a second run gives a byte-identical file.
