# F07 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f07_reference.py` is the topic-local reference script for `../SSOT.md` (standard library only; it shares no code with the application, the chapter script or any other topic's script). Run `py -3.11 -B f07_reference.py > f07_reference_output.txt` (it finds the chapter output relative to its own folder); `../SSOT.md` cites its output as f07:L*n* (line *n*).

Also here, standard library only, all run from this folder with `py -3.11 -B`:

- `f07_extra.py` > `f07_extra_output.txt`: working values of `../draft/content.md`, the answer rule on the printed answers, a second full-precision evaluation of the fixture cases, (section 9) the answer rule in the unit of each box and (section 10) the working numbers the written sections print; cited as f07x:L*n*.
- `make_fixtures.py`: writes `../draft/fixtures.json` from the functions of `f07_reference.py`.
- `check_content.py`: looks up every number of `../draft/content.md` in the two outputs.

None of these is a test of the application.
