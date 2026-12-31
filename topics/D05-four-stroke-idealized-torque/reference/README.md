# D05 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

## Topic-local reference script (draft)

`d05_reference.py` is an independent check of every number in the D05 specification (`../SSOT.md`, revision 0.2). Python 3.11, standard library only; it shares no code with the application or with any other script, and reads `chapters/CH06-dynamics/reference/ch06_reference_output.txt` only to confirm that the chapter values the specification cites print the same digits. Its committed report is `d05_reference_output.txt`.

```
py -3.11 -B d05_reference.py            # print the report
py -3.11 -B d05_reference.py --write    # rewrite d05_reference_output.txt
py -3.11 -B d05_reference.py --check    # exit 0 only if the file on disk is identical and no check failed
```

All numbers are newly authored. None comes from a textbook, the lecture notes or the private prototype (T0 source intake is BLOCKED).
