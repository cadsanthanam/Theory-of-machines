#!/usr/bin/env python3
"""Writes tests/reference.json for K01 (fixtures K01-F0 to K01-F21 of the topic SSOT, section 5.1).

Every expected number comes from chapters/CH02-kinematics/reference/ch02_reference.py (standard library only,
shares no code with the application). Values are written at full precision; the model test compares at 1e-9
relative to the natural scale (KM3).
Run (from the repository root):  PYTHONDONTWRITEBYTECODE=1 python3 topics/K01-relative-velocity-four-bar/reference/make_reference_json.py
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
RPM = TAU / 60.0  # rev/min to rad/s


def case(fid, lengths_mm, theta_deg, w2, u=0.5, note=""):
    a, b, c, g = (x / 1000.0 for x in lengths_mm)
    r = R.fourbar_rates(a, b, c, g, theta_deg * DEG, w2, branch=OPEN)
    vp = R.add(r["vA"], R.mul(u, r["vBA"]))
    return {
        "id": fid, "note": note, "lengthsMm": lengths_mm, "thetaRad": theta_deg * DEG, "omega2": w2, "u": u,
        "expected": {
            "status": "valid", "vA": list(r["vA"]), "vB": list(r["vB"]), "vBA": list(r["vBA"]), "vP": list(vp),
            "omega3": r["w3"], "omega4": r["w4"],
        },
    }


P = [30, 60, 70, 80]
cases = []

# K01-F0: starter hand-check, free geometry (poses given directly, metres): O2 (0,0), A (0.1,0), B (0.2,0.1), O4 (0.2,0), w2 = 2.
vA0 = R.mul(2.0, R.cross_k((0.1, 0.0)))
rBA0, rBO0 = R.sub((0.2, 0.1), (0.1, 0.0)), R.sub((0.2, 0.1), (0.2, 0.0))
w3_0, w4_0 = R.solve2(R.cross_k(rBA0)[0], -R.cross_k(rBO0)[0], R.cross_k(rBA0)[1], -R.cross_k(rBO0)[1], -vA0[0], -vA0[1])
pose_cases = [{
    "id": "K01-F0", "O2": [0.0, 0.0], "A": [0.1, 0.0], "B": [0.2, 0.1], "O4": [0.2, 0.0], "omega2": 2.0, "u": 0.5,
    "expected": {"status": "valid", "vA": list(vA0), "vB": list(R.mul(w4_0, R.cross_k(rBO0))),
                 "vBA": list(R.mul(w3_0, R.cross_k(rBA0))), "omega3": w3_0, "omega4": w4_0},
}]

for fid, th in (("K01-F1", 0), ("K01-F2", 30), ("K01-F3", 60), ("K01-F4", 90), ("K01-F5", 120), ("K01-F6", 180), ("K01-F7", 300)):
    cases.append(case(fid, P, th, 10.0))

# Stops: the rocker end at rest; crank angle from the closed forms cos(theta) = (rho^2 + g^2 - c^2) / (2 rho g), rho = a + b or a - b.
a, b, c, g = (x / 1000.0 for x in P)
ext = math.acos((((a + b) ** 2) + g * g - c * c) / (2 * (a + b) * g))
# folded stop: B on the line O2A on the far side of O2 (rho = a - b < 0); the open assembly puts it at 240 degrees.
rho = a - b
fold_theta = TAU - math.acos((rho * rho + g * g - c * c) / (2 * rho * g))
cases.append(case("K01-F8", P, ext / DEG, 10.0, note="extended stop"))
cases.append(case("K01-F9", P, fold_theta / DEG, 10.0, note="folded stop"))

# F10: greatest rocker-end speed over a turn (grid 3600, then golden section).
f4 = lambda th: abs(R.fourbar_rates(a, b, c, g, th, 10.0, branch=OPEN)["w4"])
xs = [TAU * i / 3600 for i in range(3600)]
x0 = max(xs, key=f4)
xm, fm = R.golden_max(f4, x0 - 0.01, x0 + 0.01)
peak = {"id": "K01-F10", "lengthsMm": P, "omega2": 10.0, "speed": fm * c, "thetaRad": xm}

cases.append(case("K01-F11", P, 90, 20.0))
cases.append(case("K01-F12", P, 90, -10.0))
cases.append(case("K01-F13", P, 30, 120 * RPM, note="K01-W1"))
cases.append(case("K01-F14", [50, 120, 100, 150], 45, 8.0, note="K01-W2"))
cases.append(case("K01-F15", [40, 110, 80, 120], 70, 12.0, note="K01-P1"))
cases.append(case("K01-F16", [60, 150, 90, 160], 300, 90 * RPM, note="K01-P2"))
cases.append(case("K01-F17", P, 90, 10.0, u=0.25, note="rod point P at u = 0.25"))

# F18: singular. Coupler and rocker in one line at the crank angle where the two circles touch (an M03 tangent event).
L18 = [40, 30, 50, 60]
a8, b8, c8, g8 = (x / 1000.0 for x in L18)
th18 = math.acos(-0.25)  # exact: |AO4|^2 = 40^2 + 60^2 - 2*40*60*cos(theta) = (30+50)^2
A18, B18, O18 = R.fourbar_pose(a8, b8, c8, g8, th18, OPEN)
rba, rbo = R.sub(B18, A18), R.sub(B18, O18)
det_rel = abs(rba[0] * rbo[1] - rba[1] * rbo[0]) / (R.norm(rba) * R.norm(rbo))
singular = {"id": "K01-F18", "lengthsMm": L18, "thetaRad": th18, "omega2": 10.0, "relativeDeterminant": det_rel}

# F19: infeasible (no assembly), F20: invalid input (documented by M03's own message).
infeasible = {"id": "K01-F19", "lengthsMm": [50, 40, 30, 100], "thetaRad": 90 * DEG, "omega2": 10.0,
              "referencePoseExists": R.fourbar_pose(0.05, 0.04, 0.03, 0.1, 90 * DEG, OPEN) is not None}
invalid = {"id": "K01-F20", "lengthsMm": [8, 60, 70, 80], "message": "lengths must be four whole millimetres from 10 to 300"}

# F21: crank 40 mm, greatest rocker-end speed.
f21 = lambda th: abs(R.fourbar_rates(0.04, 0.06, 0.07, 0.08, th, 10.0, branch=OPEN)["w4"])
y0 = max(xs, key=f21)
ym, fym = R.golden_max(f21, y0 - 0.01, y0 + 0.01)
peak21 = {"id": "K01-F21", "lengthsMm": [40, 60, 70, 80], "omega2": 10.0, "speed": fym * 0.07, "thetaRad": ym}

# Property sample: positions at which v_BA must be at right angles to AB (checked in the test at 3600 crank positions).
out = {
    "source": "topics/K01-relative-velocity-four-bar/reference/make_reference_json.py, from chapters/CH02-kinematics/reference/ch02_reference.py",
    "tolerance": {"relative": 1e-9, "floor": 1e-12},
    "cases": cases, "poseCases": pose_cases, "peaks": [peak, peak21],
    "singular": singular, "infeasible": infeasible, "invalid": invalid,
}
dest = os.path.join(HERE, "..", "tests", "reference.json")
with open(dest, "w", encoding="utf-8") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", os.path.normpath(dest), "relative determinant at F18:", det_rel, "fold", fold_theta / DEG, "ext", ext / DEG,
      "peak", peak["speed"], peak["thetaRad"] / DEG, "F21", peak21["speed"], peak21["thetaRad"] / DEG)
