# F05 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

`f05_reference.py` is the topic-local reference script for `../SSOT.md` (revision 0.3; sections 9 to 13 of the output were appended for it). It uses the Python standard library only and shares no code with the application, the chapter script or any other topic's script. Run it as `py -3.11 -B f05_reference.py > f05_reference_output.txt` from this folder; it exits 0 only if every cited chapter value prints the same digits. The committed `f05_reference_output.txt` is the output of that run; the SSOT cites it by line as f05:L*n*. All numbers are original teaching values; no source was used.
