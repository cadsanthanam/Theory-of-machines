# D08 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`d08_reference.py` is the topic-local reference for the D08 specification (`../SSOT.md`, revision 0.4 draft): Python 3.11 standard library only, sharing no code with the application, the chapter script or the D07 script. Run it from this folder with `py -3.11 -B d08_reference.py > d08_reference_output.txt`; the committed output is deterministic, with line-feed endings, and the specification cites it by line (d08:L*n*).

Added in revision 0.3 (Phase B), each Python 3.11 standard library only, run from this folder with `py -3.11 -B`:

- `d08_extra.py` imports `d08_reference.py` and prints the values the specification, the manuscript and the fixtures need that the main output does not print (sections E8 to E10, added in revision 0.4: full values, practice checks, working values): `d08_extra.py > d08_extra_output.txt` (cited as d08x:L*n*).
- `make_fixtures.py` writes `../draft/fixtures.json`, the fixtures of SSOT 5.1, from the reference script's functions.
- `check_content.py` looks for every number of `../draft/content.md` in the two outputs; `--all` lists where each was found.

Added in revision 0.6: section E11 of `d08_extra.py` prints the numbers of the written lesson pages (`content.ts`, `lesson.ts`) that no fixture holds; `make_fixtures.py` copies them into the `written` block of the fixtures.
