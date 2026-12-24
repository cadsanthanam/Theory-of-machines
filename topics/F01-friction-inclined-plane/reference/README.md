# F01 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f01_reference.py` is a topic-local independent reference script (standard library only, no code shared with the application or with the chapter script). Run `py -3.11 -B f01_reference.py > f01_reference_output.txt` from this folder (elsewhere `python3 -B`). Its output is committed beside it and is cited by `../SSOT.md` and `../draft/content.md` as f01:L*n* (line *n*). Sections 9 and 10 were appended in SSOT revision 0.3; lines 1 to 381 are unchanged. Section 11 was added by the audit repair of 24 December 2026; lines 1 to 411 are unchanged.

`make_fixtures.py` imports `f01_reference.py` from this folder and writes `../draft/fixtures.json` (SSOT 5.1 as pure data, each value with the output line it is printed on). Run `py -3.11 -B make_fixtures.py` from this folder after the output above; a second run writes a byte-identical file. Never edit the JSON by hand.
