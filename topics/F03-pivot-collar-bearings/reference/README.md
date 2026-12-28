# F03 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f03_reference.py` is the topic-local reference script for `../SSOT.md` (standard library only; it shares no code with the application, the chapter script or any other topic's script). Run `py -3.11 -B f03_reference.py > f03_reference_output.txt`; `../SSOT.md` cites its output as f03:L*n* (line *n*).

`make_fixtures.py` writes `../draft/fixtures.json` from the reference module and its output. Run `py -3.11 -B make_fixtures.py` from this folder; never edit the JSON by hand.

Section 12 of the output and the `lesson` block of the fixtures (added for runtime wave 2) hold the numbers that the lesson screens show and no fixture entry holds: intermediate steps, the thin ring and pressure strip, the sweep percentages and the values of the common slips. The topic's content and view tests read them; they never take a number from the model.
