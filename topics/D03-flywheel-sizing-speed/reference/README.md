# D03 references

Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending: no source has been taken in.

## Reference script (draft)

`d03_reference.py` gives the newly authored numbers of the draft specification `../SSOT.md` (revision 0.3). Python 3.11, standard library only. It shares no code with the application, the chapter scripts or any other topic's script (D01 and D02 included); it reads `chapters/CH06-dynamics/reference/ch06_reference_output.txt` only to check that the chapter values the specification cites print the same digits here.

```
py -3.11 -B d03_reference.py            # print the report
py -3.11 -B d03_reference.py --write    # rewrite d03_reference_output.txt
py -3.11 -B d03_reference.py --check    # exit 1 unless the committed output is identical and every check agrees
py -3.11 -B d03_reference.py --fixtures # also write ../draft/fixtures.json from the same run
```

Each quantity is found by two routes: the midpoint identity and the energy balance in closed form, against bisection of the speed band on the definition of the midpoint, fourth-order Runge-Kutta time stepping of I dω/dt = T − T_L, Runge-Kutta in angle for the engine with its moving mass, and a force balance on half a rim by quadrature. Sections 15 to 26 (revision 0.3) add the cycle time and the time from the reference angle between D02's breakpoints, the stall angle by breakpoints, `speedAfter`, the lesson's intermediate values and the refused inputs. Sections 27 to 33 (audit repair of 0.3) add the two forms of the straight-line estimate with their largest gaps, the lows that occur twice, the new data of assessment items P105, P106 and P109, and the values the repaired lesson quotes. The energy curves it needs (D02's) are recomputed here independently. The numbers are draft and need independent faculty review (master Q4).
