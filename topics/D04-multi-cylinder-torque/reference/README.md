# D04 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

## Topic-local reference script (draft)

`d04_reference.py` recomputes every number cited in `../SSOT.md` (revision 0.2) by two or more routes written separately, with the Python 3.11 standard library only. It shares no code with the application, the chapter scripts or any other topic's script; it reads `chapters/CH06-dynamics/reference/ch06_reference_output.txt` only to check that the chapter values cited print the same digits. Numbers are newly authored; nothing is copied from a source.

```
py -3.11 -B d04_reference.py --write
py -3.11 -B d04_reference.py --check
```

`--check` fails unless `d04_reference_output.txt` is byte-identical to a fresh run and every route pair agrees.
