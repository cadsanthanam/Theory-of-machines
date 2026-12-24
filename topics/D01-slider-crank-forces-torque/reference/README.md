# D01 references
Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

## Independent reference script (draft, 22 December 2026)

`d01_reference.py` computes every number of the topic specification (`../SSOT.md`, revision 0.3; section 17 of the output, appended in revision 0.3, adds the half-turn load, the work between two angles and the inertia force alone) by two routes written separately in the script: closed forms in the crank angle, and a loop route (the piston pin by bisection on the rod length, the velocity and acceleration loops as 2 x 2 linear solves, the forces from vector equilibrium of the piston and the crank pin). Torque is also found by virtual work, the reversal speed by a closed form and by bisection, areas by a closed form and by a polygon, and work by a closed form and by Simpson's rule. It uses the Python 3.11 standard library only and shares no code with the application, the chapter scripts or any other topic's script. It reads `chapters/CH06-dynamics/reference/ch06_reference_output.txt` only to check that each chapter value the specification cites prints the same digits here.

```
py -3.11 -B d01_reference.py            # print the report
py -3.11 -B d01_reference.py --write    # also write d01_reference_output.txt
py -3.11 -B d01_reference.py --check    # exit 1 unless the file on disk is identical
py -3.11 -B d01_reference.py --fixtures # also write ../draft/fixtures.json (pure data)
```

Section 20, appended in the audit repair of 24 December 2026, holds the replaced cases of P105, P106 and P108 and the values the repaired manuscript quotes.

`d01_reference_output.txt` is the committed output. The specification cites its lines as `d01:Ln`. The numbers are newly authored; none comes from lecture notes or a textbook, and none is approved.
