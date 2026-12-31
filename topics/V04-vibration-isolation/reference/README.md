# V04 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`make_fixtures.py` writes `../draft/fixtures.json` (Phase B fixture data). It first re-runs `v04_reference.py` and stops unless the output reproduces `v04_reference_output.txt` (apart from line endings), then reads every expected number from a named line of that output. Run `py -3.11 -B make_fixtures.py` from this folder; a second run gives a byte-identical file.
