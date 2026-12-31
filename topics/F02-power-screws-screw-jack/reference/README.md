# F02 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f02_reference.py` is the topic-local reference script for `../SSOT.md` (standard library only; it shares no code with the application, the chapter script or the F01 script). Run `py -3.11 -B f02_reference.py > f02_reference_output.txt`; `../SSOT.md` cites its output as f02:L*n* (line *n*).

`make_fixtures.py` writes `../draft/fixtures.json` from the reference module and its output (and reads the F01 output to confirm the shared digits of F02-F35). Section 12 of the reference output was added by runtime wave 2 stage A for the numbers the lesson screens show; lines 1 to 432 are unchanged, and `make_fixtures.py` writes its values to the `lesson` block of the fixture file. Run `py -3.11 -B make_fixtures.py` from this folder; never edit the JSON by hand.
