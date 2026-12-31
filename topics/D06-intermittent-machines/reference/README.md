# D06 references

Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending: no source has been taken in.

## Reference script (draft)

`d06_reference.py` gives the newly authored numbers of the draft specification `../SSOT.md` (revision 0.3). Python 3.11, standard library only. It shares no code with the application, the chapter scripts or any other topic's script (D01, D02 and D03 included); it reads `chapters/CH06-dynamics/reference/ch06_reference_output.txt` only to check that the chapter values the specification cites print the same digits here.

```
py -3.11 -B d06_reference.py            # print the report
py -3.11 -B d06_reference.py --write    # rewrite d06_reference_output.txt
py -3.11 -B d06_reference.py --check    # exit 1 unless the committed output is identical and every check agrees
```

Each quantity is found by two routes: the energy bookkeeping in closed form (force times distance, shares of the cycle, the motor's and the flywheel's energy, the flywheel's energy balance), against Simpson quadrature of the punch force, exact segment integration of the net torque on the flywheel shaft with a direct search for its extremes, bisection, and fourth-order Runge-Kutta time stepping through the operation and the recharge. Sections 14 to 19 (revision 0.3) add a motor with power to spare, a timed stall, the triangular pulse's smallest flywheel, the Experiment's own flywheel and the slip values of the practice problems. The numbers are draft and need independent faculty review (master Q4).
