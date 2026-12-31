# C01 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`c01_reference.py` (Python standard library, shares no code with the application or the chapter script) and its committed output `c01_reference_output.txt` supply the C01 numbers that `chapters/CH04-cams/reference/ch04_reference_output.txt` does not hold. Run from this folder: `py -3.11 -B c01_reference.py > c01_reference_output.txt` (any Python 3.8+). It contains no source material.

`make_fixtures.py` writes `../draft/fixtures.json` from the closed forms of `c01_reference.py`, after checking that the reference run still reproduces the committed output byte for byte: `py -3.11 -B make_fixtures.py`. The last block of the output (slips) checks that every wrong answer named in `../draft/content.md` lies outside the answer rule.
