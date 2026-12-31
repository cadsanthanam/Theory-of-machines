# D10 references

Only cleared public links/permitted locators. Private originals, extracted pages and restricted images stay outside public Git. T0 pending.

## Topic-local reference script

`d10_reference.py` computes every fixture value and every answer of the D10 specification (`../SSOT.md`, revision 0.3) at full precision, by two independent routes wherever the physics allows. It uses the Python 3.11 standard library only and shares no code with the application or with the chapter script `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py`. It also checks that each chapter value the specification cites prints the same digits.

Run from this folder:

```
py -3.11 -B d10_reference.py --write      (writes d10_reference_output.txt)
py -3.11 -B d10_reference.py --check      (compares with the committed output)
py -3.11 -B d10_reference.py --fixtures   (writes ../draft/fixtures.json)
```

`d10_reference_output.txt` is the committed output; the specification cites it as `d10:Ln` (line n). The output is deterministic: two runs give byte-identical files. A change to the script that moves lines needs the citations in `../SSOT.md` checked again.
