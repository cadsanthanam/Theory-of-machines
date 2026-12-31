# C02 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`c02_reference.py` (Python standard library, shares no code with the application or the chapter script) and its committed output `c02_reference_output.txt` supply every C02 number at full precision, including those that `chapters/CH04-cams/reference/ch04_reference_output.txt` prints with too few digits or does not hold, and check that the chapter values cited in the C02 SSOT print the same digits. Run from this folder: `py -3.11 -B c02_reference.py > c02_reference_output.txt` (any Python 3.8+). The output has line-feed endings on every platform. It contains no source material.

`make_fixtures.py` writes `../draft/fixtures.json` from the closed forms of `c02_reference.py`, after checking that the reference run still reproduces the committed output byte for byte: `py -3.11 -B make_fixtures.py`.

`make_chapter_cam.py` writes `../assets/chapter-cam.json`, the fixed drawing of the chapter's cam, from the reference values of Translating cam profiles: `py -3.11 -B reference/make_chapter_cam.py` from the topic folder.
