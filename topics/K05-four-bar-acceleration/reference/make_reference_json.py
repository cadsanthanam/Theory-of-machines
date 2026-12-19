#!/usr/bin/env python3
"""Writes tests/reference.json for K05 (fixtures K05-F0 to K05-F14 of the topic SSOT, section 5.1).

Every expected number comes from chapters/CH02-kinematics/reference/ch02_reference.py (standard library only,
shares no code with the application). Values are written at full precision; the model test compares at 1e-9
relative to the natural scale omega2^2 * (crank length) (KM3).
Run (from the repository root):  PYTHONDONTWRITEBYTECODE=1 python3 topics/K05-four-bar-acceleration/reference/make_reference_json.py
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "chapters", "CH02-kinematics", "reference"))
import ch02_reference as R  # noqa: E402

DEG, TAU, OPEN = R.DEG, R.TAU, R.OPEN


def case(fid, lengths_mm, theta_deg, w2, al2=0.0, note=""):
    a, b, c, g = (x / 1000.0 for x in lengths_mm)
    r = R.fourbar_rates(a, b, c, g, theta_deg * DEG, w2, al2, OPEN)
    return {"id": fid, "note": note, "lengthsMm": lengths_mm, "thetaRad": theta_deg * DEG, "omega2": w2, "alpha2": al2,
            "expected": {k: (list(r[k]) if isinstance(r[k], tuple) else r[k]) for k in ("aA", "aBn", "aBt", "aB", "aBAn", "aBAt", "w3", "w4", "al3", "al4")}}


P = [30, 60, 70, 80]
a, b, c, g = (x / 1000.0 for x in P)
ext = math.acos((((a + b) ** 2) + g * g - c * c) / (2 * (a + b) * g))
rho = a - b
fold = TAU - math.acos((rho * rho + g * g - c * c) / (2 * rho * g))
cases = [case("K05-F1", P, 0, 10.0), case("K05-F2", P, ext / DEG, 10.0, note="extended stop"), case("K05-F3", P, 60, 10.0), case("K05-F4", P, 90, 10.0),
         case("K05-F5", P, 180, 10.0), case("K05-F6", P, fold / DEG, 10.0, note="folded stop"), case("K05-F7", P, 300, 10.0),
         case("K05-F8", P, 90, 20.0, note="double speed"), case("K05-F9", P, 90, -10.0, note="reversed"),
         case("K05-F12", [50, 120, 100, 150], 45, 8.0, note="K05-W2"), case("K05-F13", [50, 120, 100, 150], 45, 8.0, 20.0, note="K05-P1"),
         case("K05-F14", [40, 110, 80, 120], 70, 12.0, note="K05-P2")]
out = {
    "source": "topics/K05-four-bar-acceleration/reference/make_reference_json.py, from chapters/CH02-kinematics/reference/ch02_reference.py",
    "tolerance": {"relative": 1e-9, "floor": 1e-12}, "cases": cases,
    "stops": {"extendedRad": ext, "foldedRad": fold},
    "f10": {"id": "K05-F10", "omega2": 20.0, "extended": R.norm(R.fourbar_rates(a, b, c, g, ext, 20.0, 0.0, OPEN)["aB"]), "folded": R.norm(R.fourbar_rates(a, b, c, g, fold, 20.0, 0.0, OPEN)["aB"])},
}
dest = os.path.join(HERE, "..", "tests", "reference.json")
with open(dest, "w", encoding="utf-8") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", os.path.normpath(dest), "stops deg", ext / DEG, fold / DEG, "F10", out["f10"])
