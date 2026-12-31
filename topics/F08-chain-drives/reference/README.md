# F08 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f08_reference.py` is the topic-local reference script for `../SSOT.md` (standard library only; it shares no code with the application, the chapter script or any other topic's script). Run `py -3.11 -B f08_reference.py > f08_reference_output.txt` (it finds the chapter output relative to its own folder); `../SSOT.md` cites its output as f08:L*n* (line *n*).

Added for Phase B (standard library only, run from this folder with `py -3.11 -B`):

- `f08_extra.py > f08_extra_output.txt`: the intermediate values of the written solutions, the slips, the tie rules and the fixture values a second time; cited as f08x:L*n*. It imports nothing of the repository.
- `make_fixtures.py`: writes `../draft/fixtures.json` from `f08_reference.py` and records the output line of every expected number; it stops if either committed output is stale. It also appends a `written` block, the working numbers printed by the written sections: these are computed with the functions of `f08_reference.py` but are not looked up on an output line.
- `check_content.py`: looks up every number of `../draft/content.md` in the two outputs. It shows that a number is printed, not that it stands in the right place.

Added after the audit (SSOT revision 0.4), by appending only: section 11 of `f08_reference_output.txt` (pitch-circle diameters against the arc-pitch slip, the diameter answer rule, the chain that is too short, the other rounding convention, the chain no belt fits) and section 6 of `f08_extra_output.txt` (a second evaluation of the new fixture values).
