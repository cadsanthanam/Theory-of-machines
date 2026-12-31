# D02 references

Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending: no source has been taken in.

## Reference script (draft)

`d02_reference.py` gives the newly authored numbers of the draft specification `../SSOT.md` (revision 0.3). Python 3.11, standard library only. It shares no code with the application, the chapter scripts or any other topic's script; it reads `chapters/CH06-dynamics/reference/ch06_reference_output.txt` only to check that the chapter values the specification cites print the same digits here.

```
py -3.11 -B d02_reference.py            # print the report
py -3.11 -B d02_reference.py --write    # rewrite d02_reference_output.txt
py -3.11 -B d02_reference.py --check    # exit 1 unless the committed output is identical and every check agrees
py -3.11 -B d02_reference.py --fixtures # also write ../draft/fixtures.json (pure data, each value with its output line)
```

Each quantity is found by two routes: closed forms (harmonic antiderivatives, exact quadratics on straight segments, a running total of a ledger, the engine's energy as gas load times piston travel less the kinetic energy of the reciprocating parts) against Simpson's rule with the crossing cell split, a direct search of the energy for its extremes, the largest run of neighbouring areas, and the torque of the engine from the angle form of the forces. The numbers are draft and need independent faculty review (master Q4).
