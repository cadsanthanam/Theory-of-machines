"""Independent reference for the M08 model: exact rational arithmetic, no bisectors.
Each case is a rigid motion with a rational cosine and sine, so the pivot (from the complex-number centre formula c = (A2 - R A1) / (1 - R))
and every landing point are exact. Run: python3 make-reference.py > reference.json"""
from fractions import Fraction as F
import json

def cx(p): return complex(float(p[0]), float(p[1]))
cases = {
  # name: (pivot, cos, sin, A1 offset from pivot, B1 offset from pivot) in mm. 'source' is the chapter's checked case: A1(20,0) B1(20,30), pivot (0,0), 90 degrees.
  'source': ((F(0), F(0)), F(0), F(1), (F(20), F(0)), (F(20), F(30))),
  'tilt':   ((F(5), F(-10)), F(3, 5), F(4, 5), (F(20), F(0)), (F(20), F(30))),
}
def rot(c, s, v): return (c * v[0] - s * v[1], s * v[0] + c * v[1])
out = {}
for name, (P, c, s, a, b) in cases.items():
    A1 = (P[0] + a[0], P[1] + a[1]); B1 = (P[0] + b[0], P[1] + b[1])
    ra, rb = rot(c, s, a), rot(c, s, b)
    A2 = (P[0] + ra[0], P[1] + ra[1]); B2 = (P[0] + rb[0], P[1] + rb[1])
    # complex centre formula, in exact rationals: R = (B2-A2)/(B1-A1) is the unit complex c + i s
    R = (c, s)
    num = (A2[0] - (c * A1[0] - s * A1[1]), A2[1] - (s * A1[0] + c * A1[1]))
    den = (1 - c, -s); dd = den[0] ** 2 + den[1] ** 2
    cen = ((num[0] * den[0] + num[1] * den[1]) / dd, (num[1] * den[0] - num[0] * den[1]) / dd)
    assert cen == P, (name, cen, P)
    pegs = []
    for peg in [(F(-20), F(15)), (F(-10), F(5)), (F(0), F(0)), (F(5), F(-10)), (F(10), F(10)), (F(-40), F(30)), (F(6), F(-10))]:
        la = rot(c, s, (A1[0] - peg[0], A1[1] - peg[1])); lb = rot(c, s, (B1[0] - peg[0], B1[1] - peg[1]))
        LA = (peg[0] + la[0], peg[1] + la[1]); LB = (peg[0] + lb[0], peg[1] + lb[1])
        dA2 = (LA[0] - A2[0]) ** 2 + (LA[1] - A2[1]) ** 2; dB2 = (LB[0] - B2[0]) ** 2 + (LB[1] - B2[1]) ** 2
        pegs.append({'peg': [float(peg[0]), float(peg[1])], 'landA': [float(LA[0]), float(LA[1])], 'landB': [float(LB[0]), float(LB[1])],
                     'missA': float(dA2) ** 0.5, 'missB': float(dB2) ** 0.5})
    out[name] = {'A1': [float(x) for x in A1], 'B1': [float(x) for x in B1], 'A2': [float(x) for x in A2], 'B2': [float(x) for x in B2],
                 'pivot': [float(cen[0]), float(cen[1])], 'cos': float(c), 'sin': float(s), 'pegs': pegs}
print(json.dumps(out, indent=1))
