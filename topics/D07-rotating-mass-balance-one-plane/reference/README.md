# D07 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`d07_reference.py` is the topic-local independent reference for the D07 topic specification (revision 0.2, draft). Python 3.11, standard library only; it shares no code with the application or the chapter script and reads no file. Run it from this folder with `py -3.11 -B d07_reference.py > d07_reference_output.txt` (`python3` elsewhere). `d07_reference_output.txt` is its committed output, cited in the SSOT as d07:L*n*. It contains newly authored numbers only; no source material.

Added for SSOT revision 0.3 (24 December 2026): section 10 of the output (lines 1 to 441 unchanged, so the revision 0.2 citations hold). `make_fixtures.py` imports `d07_reference.py` (its printing captured) and writes `../draft/fixtures.json`, finding each value's source line in the output; run `py -3.11 -B make_fixtures.py`. `check_content.py` reads `../draft/content.md` and the output and reports every number of the manuscript that the output does not print (`py -3.11 -B check_content.py`, or `--all` for every match). Standard library only; neither writes anything but the fixture file.

Added for SSOT revision 0.4 (24 December 2026, audit repair): section 11 of the output. Of lines 1 to 509 only L1 (revision number) and L339 (the P106 printed answer, 1007 rev/min) changed; no line moved. `draft/fixtures.json` takes every numeric value from its labelled full-precision line in section 11.

Added for SSOT revision 0.6 (24 December 2026, draft written sections): section 12 of the output, the numbers of the written lesson pages that no fixture holds (lines 1 to 726 unchanged). `make_fixtures.py` copies them, each checked against its labelled line, into the `written` block of `draft/fixtures.json`.
