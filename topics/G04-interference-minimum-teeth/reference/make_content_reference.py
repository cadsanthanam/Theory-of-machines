#!/usr/bin/env python3
"""Writes tests/content-reference.json: the numbers of the G04 written sections, found without the application model.

The cases are restated here from the topic SSOT (sections 3.3 and 3.4). Interference is found from coordinates: the interference points are the
feet of perpendiculars from the shafts to the line of action, and a limit is the distance from a shaft to such a foot. The closed forms of the
chapter reference are compared with that. Tooth counts come from a search, one count at a time. Contact ratios come from a traced contact.
Run (from the repository root):  py topics/G04-interference-minimum-teeth/reference/make_content_reference.py
"""
import json
import math
import os
import sys
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "chapters", "CH03-gears", "reference"))
import ch03_reference as R  # noqa: E402

DEG = math.pi / 180


def pair(m, z1, z2, phi, k1, k2=None):
    """One pair. The pinion is gear 1 when the counts are equal."""
    k2 = k1 if k2 is None else k2
    f = phi * DEG
    r1, r2 = m * z1 / 2, m * z2 / 2
    p, u = (r1, 0.0), (math.sin(f), math.cos(f))
    foot = lambda o: R.add(p, R.mul(R.dot(R.sub(o, p), u), u))
    o1, o2 = (0.0, 0.0), (r1 + r2, 0.0)
    n1, n2 = foot(o1), foot(o2)
    far = {1: R.norm(R.sub(n2, o1)), 2: R.norm(R.sub(n1, o2))}
    tip = {1: r1 + k1 * m, 2: r2 + k2 * m}
    pin = 1 if z1 <= z2 else 2
    wheel = 3 - pin
    status, cls, codes, closed = R.g04_solve(m / 1000, z1, z2, f, k1, k2)
    assert status == "valid"
    assert abs(1000 * closed["wheelTipExcess_m"] - (tip[wheel] - far[wheel])) < 1e-9
    assert abs(1000 * closed["pinionTipExcess_m"] - (tip[pin] - far[pin])) < 1e-9
    args = (m / 1000, z1, z2, f, k1, k2, 1.0)
    g3 = R.g03_solve(*args)
    assert (g3[0] == "event-limited") == (cls == "interference")
    ratio = None
    if g3[0] == "valid":
        ratio = R.g03_trace(*args)["contactRatio"]
        assert abs(ratio - g3[3]["contactRatio"]) < 1e-8
    r = {1: r1, 2: r2}
    return {"moduleMm": m, "z1": z1, "z2": z2, "phiDeg": phi, "k1": k1, "k2": k2, "class": cls, "codes": codes, "a": r1 + r2, "line": R.norm(R.sub(n2, n1)),
            "wheelTip": tip[wheel], "pinionTip": tip[pin], "wheelLargest": far[wheel], "pinionLargest": far[pin], "wheelBase": r[wheel] * math.cos(f), "pinionBase": r[pin] * math.cos(f),
            "wheelExcess": tip[wheel] - far[wheel], "pinionExcess": tip[pin] - far[pin], "wheelAddendum": far[wheel] - r[wheel], "pinionAddendum": far[pin] - r[pin],
            "largestRatio": R.norm(R.sub(n2, n1)) / (math.pi * m * math.cos(f)), "ratio": ratio}


def fewest(ratio, phi, k):
    """Limit by bisection on the geometry with a real tooth count; whole counts by search."""
    f = phi * DEG
    if ratio == "rack":
        over = lambda z: k - (z / 2 - (z / 2 - z / 2 * math.sin(f) ** 2))  # tip line against the foot of the perpendicular
        whole = next(z for z in range(3, 400) if not R.rack_interferes(z, f, k))
        limit = R.bisect(over, 1.0, 400.0)
        assert abs(limit - R.zmin_rack(f, k)) < 1e-9
        return {"ratio": "rack", "phiDeg": phi, "k": k, "threshold": limit, "least": whole}
    g = Fraction(ratio)
    limit = R.bisect(lambda z: R.interference_geometry(z, float(g) * z, f, k, k)[0], 1.0, 400.0)
    assert abs(limit - R.zmin_closed(float(g), f, k)) < 1e-8
    whole = next(z for z in range(3, 400) if not R.interferes(z, float(g) * z, f, k, k))
    p = next((z, int(g * z)) for z in range(3, 400) if (g * z).denominator == 1 and not R.interferes(z, int(g * z), f, k, k))
    return {"ratio": float(g), "phiDeg": phi, "k": k, "threshold": limit, "least": whole, "pair": list(p)}


def rack(m, z, phi, k):
    f, r = phi * DEG, m * z / 2
    p, u = (r, 0.0), (math.sin(f), math.cos(f))
    n1 = R.add(p, R.mul(R.dot(R.sub((0.0, 0.0), p), u), u))
    return {"moduleMm": m, "z": z, "phiDeg": phi, "k": k, "largest": r - n1[0], "excess": n1[0] - (r - k * m), "undercut": R.rack_interferes(z, f, k)}


def spread(m, z1, z2, phi, extra):
    """Length of contact on the involute when the shafts are moved apart, cut at N1 and N2."""
    return 1000 * R.g02_solve(m / 1000, z1, z2, phi * DEG, 1.0, 1.0, (m * (z1 + z2) / 2 + extra) / 1000)[3]["engagedLength_m"]


pairs = {"start": pair(4, 18, 45, 20, 1), "cut": pair(4, 12, 30, 20, 1), "equal": pair(4, 12, 12, 20, 1), "steep": pair(4, 18, 45, 25, 1), "stub": pair(4, 18, 45, 20, 0.8),
         "W1": pair(4, 14, 35, 20, 1), "P1": pair(5, 17, 51, 20, 1), "W3": pair(4, 16, 48, 20, 1), "P3": pair(3, 11, 33, 25, 1),
         "T1": pair(3, 13, 52, 20, 1), "T2": pair(4, 60, 12, 20, 1), "T2swap": pair(4, 12, 60, 20, 1), "T2equal": pair(4, 12, 12, 20, 1), "T3": pair(5, 14, 42, 20, 1), "T4": pair(2.5, 20, 20, 14.5, 1),
         "T7a": pair(4, 12, 24, 20, 1), "T7b": pair(4, 14, 28, 20, 1), "T7c": pair(4, 16, 32, 20, 0.5), "T7d": pair(4, 18, 34, 20, 1), "T7e": pair(4, 16, 32, 20, 1),
         "T8": pair(4, 13, 39, 20, 1), "T8module": pair(6, 13, 39, 20, 1), "T8angle": pair(4, 13, 39, 25, 1), "T8short": pair(4, 13, 39, 20, 0.8), "T8teeth": pair(4, 16, 48, 20, 1), "T8wheel": pair(4, 13, 52, 20, 1),
         "fixTeeth": pair(4, 16, 40, 20, 1), "fixAngle": pair(4, 12, 30, 25, 1), "fixShort": pair(4, 12, 30, 20, 0.8)}
counts = {"W2": fewest("5/2", 20, 1), "P2": fewest("7/4", 20, 1), "T5": fewest("9/4", 20, 1), "equal": fewest("1", 20, 1), "W3": fewest("rack", 20, 1), "W3mesh": fewest("3", 20, 1), "P3": fewest("rack", 25, 1), "P3mesh": fewest("3", 25, 1), "T6": fewest("rack", 14.5, 0.8)}
table = {str(g): {str(phi): fewest(g, phi, 1)["least"] for phi in (14.5, 20, 25)} for g in ("1", "2", "3", "5", "10", "rack")}
racks = {"W3": rack(4, 16, 20, 1), "P3": rack(3, 11, 25, 1), "seventeen": rack(4, 17, 20, 1), "fourteen": rack(4, 14, 20, 1), "eighteen": rack(4, 18, 20, 1)}
out = {"source": "topics/G04-interference-minimum-teeth/reference/make_content_reference.py, with chapters/CH03-gears/reference/ch03_reference.py",
       "pairs": pairs, "counts": counts, "table": table, "racks": racks,
       "spread": {"normal": [spread(4, 18, 45, 20, x) for x in (0, 0.2)], "cutAtOneEnd": [spread(4, 12, 30, 20, x) for x in (0, 0.2)], "cutAtBothEnds": [spread(4, 12, 12, 14.5, x) for x in (0, 0.2, 2)]}}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "content-reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", dest)
for k, v in pairs.items():
    print(k, v["z1"], v["z2"], v["class"], round(v["wheelExcess"], 4), round(v["pinionExcess"], 4), round(v["wheelAddendum"] / v["moduleMm"], 4), v["ratio"] and round(v["ratio"], 4))
print(counts, table, racks, out["spread"])
