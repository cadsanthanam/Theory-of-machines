# F04 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f04_reference.py` is the topic-local reference script for `../SSOT.md` (standard library only; it shares no code with the application, the chapter script or any other topic's script). Run `py -3.11 -B f04_reference.py > f04_reference_output.txt`; `../SSOT.md` cites its output as f04:L*n* (line *n*).

`make_fixtures.py` imports the reference script and writes `../draft/fixtures.json` (the fixtures of SSOT 5.1 as data). Run `py -3.11 -B make_fixtures.py` from this folder.

Section 12 of the output and the `lesson` block of the fixtures (added for runtime wave 2) hold the numbers that the lesson screens show and no fixture entry holds: intermediate steps, the values of the common slips and a few comparisons of the Concepts. The topic's content tests read them; they never take a number from the model.
