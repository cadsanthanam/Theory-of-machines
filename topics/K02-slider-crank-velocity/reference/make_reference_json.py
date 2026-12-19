#!/usr/bin/env python3
"""Writes tests/reference.json for K02 (fixtures K02-F0 to K02-F20 of the topic SSOT, section 5.1).

Every expected number comes from chapters/CH02-kinematics/reference/ch02_reference.py (standard library only,
shares no code with the application). Values are written at full precision; the model test compares at 1e-9
relative to the natural scale r*omega (KM3).
Run (from the repository root):  PYTHONDONTWRITEBYTECODE=1 python3 topics/K02-slider-crank-velocity/reference/make_reference_json.py
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "chapters", "CH02-kinematics", "reference"))
import ch02_reference as R  # noqa: E402

DEG, TAU = R.DEG, R.TAU
RPM = TAU / 60.0


def case(fid, r_mm, l_mm, theta_deg, w, note=""):
    r, l = r_mm / 1000.0, l_mm / 1000.0
    s = R.sc_rates(r, l, theta_deg * DEG, w)
    return {"id": fid, "note": note, "rMm": r_mm, "lMm": l_mm, "thetaRad": theta_deg * DEG, "omega": w,
            "expected": {"status": "valid", "xMm": s["B"][0] * 1000.0, "vA": list(s["vA"]), "vB": [s["vB"], 0.0], "omega3": s["w3"]}}


def peak(fid, r_mm, l_mm, w):
    r, l = r_mm / 1000.0, l_mm / 1000.0
    f = lambda q: abs(R.sc_rates(r, l, q, w)["vB"])
    xs = [TAU * i / 3600 for i in range(3600)]
    x0 = max(xs, key=f)
    xm, fm = R.golden_max(f, x0 - 0.01, x0 + 0.01)
    return {"id": fid, "rMm": r_mm, "lMm": l_mm, "omega": w, "speed": fm, "thetaRad": xm}


cases = [{"id": "K02-F0", "note": "starter hand-check", "rMm": 50, "lMm": 150, "thetaRad": math.pi / 2, "omega": 10.0,
          "expected": {"status": "valid", "xMm": R.sc_x(0.05, 0.15, math.pi / 2) * 1000.0, "vA": list(R.sc_rates(0.05, 0.15, math.pi / 2, 10.0)["vA"]),
                       "vB": [R.sc_rates(0.05, 0.15, math.pi / 2, 10.0)["vB"], 0.0], "omega3": R.sc_rates(0.05, 0.15, math.pi / 2, 10.0)["w3"]}}]
for fid, th in (("K02-F1", 0), ("K02-F2", 30), ("K02-F3", 45), ("K02-F4", 60), ("K02-F5", 90), ("K02-F6", 120), ("K02-F7", 180)):
    cases.append(case(fid, 40, 140, th, 100.0))
cases += [case("K02-F15", 40, 140, 45, 1200 * RPM, "K02-W1"), case("K02-F16", 60, 240, 60, 300 * RPM, "K02-W2"),
          case("K02-F17", 50, 200, 120, 40.0, "K02-P1"), case("K02-F18", 75, 300, 30, 600 * RPM, "K02-P2")]
peaks = [peak("K02-F8", 40, 140, 100.0), peak("K02-F10", 30, 140, 100.0), peak("K02-F11", 50, 140, 100.0), peak("K02-F12", 40, 100, 100.0),
         peak("K02-F13", 40, 280, 100.0), peak("K02-F14", 40, 140, 200.0)]
# K02-F9: where the piston speed first reaches the pin speed (4.00 m/s) on the way up, preset at 100 rad/s.
f9 = lambda q: abs(R.sc_rates(0.04, 0.14, q, 100.0)["vB"]) - 4.0
rise = R.bisect(f9, 40 * DEG, 70 * DEG)
# K02-F20: short formula against exact, n = 3.5, largest difference as a fraction of r*omega, grid of 7200.
r, l, w = 0.04, 0.14, 100.0
worst = max(abs(R.sc_approx(r, l, TAU * i / 7200, w)[0] - R.sc_rates(r, l, TAU * i / 7200, w)["vB"]) / (r * w) for i in range(7200))
rub = {"id": "K02-F19", "crankPinRadiusMm": 15, "pistonPinRadiusMm": 10,
       "crankPin": {"relative": abs(R.sc_rates(0.06, 0.24, 60 * DEG, 300 * RPM)["w3"] - 300 * RPM)},
       "pistonPin": {"relative": abs(R.sc_rates(0.06, 0.24, 60 * DEG, 300 * RPM)["w3"])}}
out = {
    "source": "topics/K02-slider-crank-velocity/reference/make_reference_json.py, from chapters/CH02-kinematics/reference/ch02_reference.py",
    "tolerance": {"relative": 1e-9, "floor": 1e-12}, "cases": cases, "peaks": peaks,
    "f9RiseRad": rise, "f20WorstShortFormula": worst, "f19": rub,
}
dest = os.path.join(HERE, "..", "tests", "reference.json")
with open(dest, "w", encoding="utf-8") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", os.path.normpath(dest), "F8", peaks[0]["speed"], peaks[0]["thetaRad"] / DEG, "F9 rise", rise / DEG, "F20", worst)
