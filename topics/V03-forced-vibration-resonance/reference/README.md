# V03 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`v03_reference.py` is a topic-local independent reference script (standard library only, no code shared with the application, the chapter script or the V01 and V02 scripts). Run `py -3.11 -B v03_reference.py > v03_reference_output.txt` from this folder (elsewhere `python3 -B`). Its output is committed beside it and is cited by `../SSOT.md` as v03:L*n*.

`make_fixtures.py` writes `../draft/fixtures.json` (Phase B fixture data). It first re-runs `v03_reference.py` and stops unless the output reproduces `v03_reference_output.txt` (apart from line endings), then reads every expected number from a named line of that output. Run `py -3.11 -B make_fixtures.py` from this folder; a second run gives a byte-identical file.
