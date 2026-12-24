# F08 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f08_reference.py` is the topic-local reference script for `../SSOT.md` (standard library only; it shares no code with the application, the chapter script or any other topic's script). Run `py -3.11 -B f08_reference.py > f08_reference_output.txt` (it finds the chapter output relative to its own folder); `../SSOT.md` cites its output as f08:L*n* (line *n*).

Added for Phase B (standard library only, run from this folder with `py -3.11 -B`):

- `f08_extra.py > f08_extra_output.txt`: the intermediate values of the written solutions, the slips, the tie rules and the fixture values a second time; cited as f08x:L*n*. It imports nothing of the repository.
- `make_fixtures.py`: writes `../draft/fixtures.json` from `f08_reference.py` and records the output line of every expected number; it stops if either committed output is stale.
- `check_content.py`: looks up every number of `../draft/content.md` in the two outputs. It shows that a number is printed, not that it stands in the right place.
