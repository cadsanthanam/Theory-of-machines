#!/usr/bin/env python3
"""Writes tests/content-reference.json: the numbers of the G02 written sections and of the construction activity, found without the application model.

The cases are restated here from the topic SSOT (sections 3.3 and 3.4). Curve points come from the unwrapped string and a bisection on the radius;
pairs come from the chapter reference in closed form and are compared here with its traced contact of two flanks.
Run (from the repository root):  py topics/G02-involute-law-of-gearing/reference/make_content_reference.py
"""
import json
import math
import os
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "chapters", "CH03-gears", "reference"))
import ch03_reference as R  # noqa: E402

DEG = math.pi / 180


def curve(base, t):
    """A point by laying off the string: length unwrapped, direction back along the tangent."""
    x, y = R.involute_string(base, t)
    r = math.hypot(x, y)
    return {"baseMm": base, "roll": t, "string": base * t, "radius": r, "alphaDeg": math.degrees(math.acos(base / r)) if t else 0.0, "x": x, "y": y}


def gear_point(m, z, phi, radius):
    base = m * z / 2 * math.cos(phi * DEG)
    t = R.bisect(lambda k: math.hypot(*R.involute_string(base, k)) - radius, 0.0, 3.0, 200)
    return {"moduleMm": m, "z": z, "phiDeg": phi, **curve(base, t), "radius": radius}


def pair(m, z1, z2, phi, extra):
    a = m * (z1 + z2) / 2 + extra
    status, cls, _, d = R.g02_solve(m, z1, z2, phi * DEG, 1.0, 1.0, a)
    tr = R.trace_contact(m, z1, z2, phi * DEG, 1.0, 1.0, a)
    assert status == "valid" and abs(tr["s_start"] - d["contactStart_m"]) < 1e-8 and abs(tr["s_end"] - d["contactEnd_m"]) < 1e-8
    return {"moduleMm": m, "z1": z1, "z2": z2, "phiDeg": phi, "extraMm": extra, "a": a, "phiOpDeg": math.degrees(d["operatingPressureAngle_rad"]),
            "xp": d["pitchPointX_m"], "before": -tr["s_start"], "after": tr["s_end"], "length": tr["s_end"] - tr["s_start"], "pb": d["basePitch_m"],
            "pitches": (tr["s_end"] - tr["s_start"]) / d["basePitch_m"], "e": d["omega2OverOmega1"], "class": cls,
            "pn1": d["interferencePoint1Distance_m"], "rb1": m * z1 / 2 * math.cos(phi * DEG), "ra1": m * z1 / 2 + m}


pairs = {"W3": pair(4, 18, 45, 20, 1.5), "W3std": pair(4, 18, 45, 20, 0), "P3": pair(5, 20, 30, 20, 1.5), "P3std": pair(5, 20, 30, 20, 0), "T3": pair(4, 28, 40, 20, 0),
         "T5": pair(5, 24, 36, 20, 2), "T5std": pair(5, 24, 36, 20, 0), "T6": pair(4, 20, 20, 20, 3), "T6std": pair(4, 20, 20, 20, 0)}
out = {"source": "topics/G02-involute-law-of-gearing/reference/make_content_reference.py, from chapters/CH03-gears/reference/ch03_reference.py",
       "points": {"W1": curve(50, 0.6), "P1": curve(45, 0.8), "T1": curve(50, 60 * DEG), "T2": curve(60, 0.7)},
       "gearPoints": {"W2": gear_point(5, 24, 20, 65), "P2": gear_point(3, 30, 20, 48)},
       "pairs": pairs, "build": [{"deg": d, **curve(40, d * DEG)} for d in (15, 30, 45, 60, 75, 90)],
       "law": {"a": 150, "x": 50, "ratio": 50 / (150 - 50)}}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "content-reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", dest)
