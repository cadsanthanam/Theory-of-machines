# D09 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`d09_reference.py` (standard library only, run as `py -3.11 -B d09_reference.py > d09_reference_output.txt`) computes every number of the D09 specification by two or more independent routes and checks that the cited chapter values print the same digits. It shares no code with the application or any other script. Its output `d09_reference_output.txt` is committed beside it.

Added in revision 0.6: section 5 of `d09_extra.py` prints, in full, the numbers of the written lesson pages that no fixture holds; `make_fixtures.py` checks that `d09_extra_output.txt` is current and copies those lines into the `written` block of `../draft/fixtures.json`. No earlier output line changed.
