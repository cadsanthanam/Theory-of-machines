"""Independent 60-digit reference for the M04 frame-fixed slider-crank (preview model tests).

Run: PYTHONPATH=<dir with mpmath> python3 make-reference-frame.py > reference-frame.json
Method: circle (centre A, radius l) cut by the guide line y = e, in 60-digit mpmath; extrema found by scanning the
position curve and polishing the zero of dx/dq with findroot (NOT by the collinear closed form the model uses).
The SSOT ledger values (draft M04 SSOT section 5, harden/m04 commit 3529750f) are asserted equal to 1e-11 here, so a
mismatch stops the script. Reference execution, not faculty approval.
"""
import json
from mpmath import mp, mpf, sin, cos, sqrt, pi, findroot, diff, asin, atan2

mp.dps = 60

def pos(r, l, e, b, qdeg):
    q = mpf(qdeg) * pi / 180
    ax, ay = r * cos(q), r * sin(q)
    h = e - ay
    d = l * l - h * h
    return q, ax, ay, h, d

def x_at(r, l, e, b, q):
    h = e - r * sin(q)
    return r * cos(q) + b * sqrt(l * l - h * h)

def extrema(r, l, e, b):
    n = 3600
    qs = [2 * pi * k / n for k in range(n + 1)]
    xs = [x_at(r, l, e, b, q) for q in qs]
    out = {}
    for name, pick in (("min", min), ("max", max)):
        k = xs.index(pick(xs))
        q0 = qs[k]
        q = findroot(lambda t: diff(lambda u: x_at(r, l, e, b, u), t), q0)
        out[name] = (x_at(r, l, e, b, q), q % (2 * pi))
    return out

rows = []
def pose(id_, r, l, e, b, qdeg, expect=None):
    q, ax, ay, h, d = pos(mpf(r), mpf(l), mpf(e), b, qdeg)
    row = {"id": id_, "r": r, "l": l, "e": e, "b": b, "qDeg": qdeg}
    if d < 0:
        row["status"] = "infeasible"
    else:
        x = ax + b * sqrt(d)
        row.update(status="valid", x=float(x), D=float(d), h=float(h), theta3Deg=float(atan2(h, b * sqrt(d)) * 180 / pi))
        if expect is not None:
            assert abs(x - mpf(expect)) < mpf("1e-11"), (id_, x, expect)
    rows.append(row)

pose("F01a", .05, .15, 0, 1, 0, .20); pose("F01b", .05, .15, 0, 1, 180, .10)
pose("F02a", .05, .15, 0, 1, 60, .16861406616345); pose("F02b", .05, .15, 0, -1, 60, -.11861406616345)
pose("F03a", .04, .12, .03, 1, 90, .11958260743101); pose("F03b", .04, .12, .03, 1, 270, .09746794344809)
pose("F04", .04, .12, .03, -1, 90, -.11958260743101)
pose("F05", .10, .06, 0, 1, 90)
pose("F12", .03, .10, .02, 1, 30, .12585568389072)
pose("F15", .03, .10, 0, 1, 90, .09539392014169)
pose("F17", .06, .18, 0, -1, 0, -.12)
pose("F26a", .05, .15, .03, 1, 90, .14866068747319); pose("F26b", .05, .15, .03, 1, 270, .12688577540450)
pose("F27a", .05, .15, 0, 1, 90, .14142135623731); pose("F27b", .05, .15, 0, 1, 270, .14142135623731)
# the chapter preset and its siblings (r = 40, 30, 50 mm; rod 140 mm), not in the SSOT ledger: reference values only
for r in (.03, .04, .05):
    for qd in (0, 60, 90, 180, 300):
        pose("C-r%d-q%d" % (round(r * 1000), qd), r, .14, 0, 1, qd)

ext = []
def run(id_, r, l, e, b, smin=None, smax=None, stroke=None):
    ex = extrema(mpf(r), mpf(l), mpf(e), b)
    row = {"id": id_, "r": r, "l": l, "e": e, "b": b,
           "xMin": float(ex["min"][0]), "qMinDeg": float(ex["min"][1] * 180 / pi),
           "xMax": float(ex["max"][0]), "qMaxDeg": float(ex["max"][1] * 180 / pi),
           "stroke": float(ex["max"][0] - ex["min"][0])}
    for v, k in ((smin, "xMin"), (smax, "xMax"), (stroke, "stroke")):
        if v is not None:
            assert abs(mpf(row[k]) - mpf(v)) < mpf("1e-11"), (id_, k, row[k], v)
    ext.append(row)
run("F01", .05, .15, 0, 1, .10, .20, .10)
run("F03", .04, .12, .03, 1, stroke=.08300035158406)
run("F12", .03, .10, .02, 1, stroke=.06137028646166)
run("F15", .03, .10, 0, 1, stroke=.06)
run("F24", .04, .12, .03, 1, .07416198487096, .15716233645502)
run("F26", .05, .15, .03, 1, .09539392014169, .19773719933285, .10234327919116)
run("F30", .04, .12, .03, -1, -.15716233645502, -.07416198487096, .08300035158406)
for r in (.03, .04, .05):
    run("C-r%d" % round(r * 1000), r, .14, 0, 1, stroke=2 * r)
print(json.dumps({
    "source": "make-reference-frame.py (mpmath 60 digits); SSOT ledger values asserted equal to 1e-11; draft M04 SSOT section 5, harden/m04 commit 3529750f. Status: draft, faculty approval open.",
    "poses": rows, "runs": ext}, indent=1))
