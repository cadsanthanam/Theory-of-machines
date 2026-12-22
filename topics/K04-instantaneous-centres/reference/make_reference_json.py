#!/usr/bin/env python3
"""Writes tests/reference.json for K04 (fixtures K04-F1 to K04-F13 and the solved problems of the topic SSOT, sections 3.3 and 5.1).

Every expected number comes from chapters/CH02-kinematics/reference/ch02_reference.py (standard library only,
shares no code with the application): the centres are intersections of lines at right angles to the velocities,
computed there with the loop solution of the velocities, so the ratio from a centre is a cross-check of K01 and K02.
Run (from the repository root):  PYTHONDONTWRITEBYTECODE=1 python3 topics/K04-instantaneous-centres/reference/make_reference_json.py
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "chapters", "CH02-kinematics", "reference"))
import ch02_reference as R  # noqa: E402

DEG, OPEN = R.DEG, R.OPEN


def engine(fid, r_mm, l_mm, th_deg, w):
    r, l, q = r_mm / 1000.0, l_mm / 1000.0, th_deg * DEG
    s = R.sc_rates(r, l, q, w)
    A, B = s["A"], s["B"]
    vA, vB = s["vA"], (s["vB"], 0.0)
    # lines at right angles to the velocities: through A with direction perpendicular to vA, through B perpendicular to vB
    I = R.line_x(A, R.add(A, (-vA[1], vA[0])), B, R.add(B, (-vB[1], vB[0])))
    out = {"id": fid, "rMm": r_mm, "lMm": l_mm, "thetaRad": q, "omega": w, "I13": None, "distA": None, "omega3": s["w3"], "pistonSpeed": s["vB"]}
    if I is not None:
        out["I13"] = [I[0] * 1000.0, I[1] * 1000.0]
        out["distA"] = R.norm(R.sub(I, A)) * 1000.0
    # I24: where the rod's line meets the vertical through the crank shaft
    I24 = R.line_x(A, B, (0.0, 0.0), (0.0, 1.0))
    out["I24y"] = I24[1] * 1000.0
    return out


def fourbar(fid, lengths_mm, th_deg, w2):
    a, b, c, g = (x / 1000.0 for x in lengths_mm)
    s = R.fourbar_rates(a, b, c, g, th_deg * DEG, w2, 0.0, OPEN)
    A, B, O4 = s["A"], s["B"], s["O4"]
    I24 = R.line_x(A, B, (0.0, 0.0), O4)
    d12, d14 = R.norm(I24), R.norm(R.sub(I24, O4))
    vA, vB = s["vA"], s["vB"]
    I13 = R.line_x(A, R.add(A, (-vA[1], vA[0])), B, R.add(B, (-vB[1], vB[0])))
    return {"id": fid, "lengthsMm": lengths_mm, "thetaRad": th_deg * DEG, "omega2": w2, "I24x": I24[0] * 1000.0, "d12": d12 * 1000.0, "d14": d14 * 1000.0,
            "ratio": s["w4"] / w2, "I13": [I13[0] * 1000.0, I13[1] * 1000.0], "omega3": s["w3"], "omega4": s["w4"]}


def clamp(fid, H):
    """Toggle clamp of the chapter script at handle angle H (degrees): the link's line BC meets the line through the pivots at I24."""
    A = R.TOG["A"]
    _, B, th, C = R.tog_pose(H)
    I = R.line_x(B, C, (0.0, 0.0), A)
    d14, d12 = R.norm(I), R.norm(R.sub(I, A))
    J = R.TOG["jaw"]
    # The ratio by central differences of the arm angle, which uses no centre at all (its own error is about 1e-9).
    h = 1e-6
    rate = R.angdiff(R.tog_pose(H + h / DEG)[2], R.tog_pose(H - h / DEG)[2]) / (2 * h)
    return {"id": fid, "handleDeg": H, "B": [x * 1000.0 for x in B], "C": [x * 1000.0 for x in C], "J": [J * math.cos(th) * 1000.0, J * math.sin(th) * 1000.0],
            "I24": [x * 1000.0 for x in I], "d12": d12 * 1000.0, "d14": d14 * 1000.0, "ratio": d12 / d14, "rate": rate, "jawPerDegree": d12 / d14 * J * DEG * 1000.0}


out = {
    "source": "topics/K04-instantaneous-centres/reference/make_reference_json.py, from chapters/CH02-kinematics/reference/ch02_reference.py",
    "tolerance": {"relative": 1e-9, "floor": 1e-12},
    "engines": [engine("K04-F2", 40, 140, 30, 100.0), engine("K04-F3", 40, 140, 60, 100.0), engine("K04-F4", 40, 140, 90, 100.0), engine("K04-F4b", 40, 140, 270, 100.0), engine("K04-F18", 40, 140, 120, 100.0)],
    "fourbars": [fourbar("K04-F5", [30, 60, 70, 80], 300, 10.0), fourbar("K04-F6", [30, 60, 70, 80], 60, 10.0), fourbar("K04-P1", [50, 120, 100, 150], 45, 8.0), fourbar("K04-F19", [30, 60, 70, 80], 150, 10.0)],
    "clamps": [clamp("K04-F8", 100), clamp("K04-F9", 55), clamp("K04-F10", 15), clamp("K04-F11", 6), clamp("K04-F12", 5)],
}
dest = os.path.join(HERE, "..", "tests", "reference.json")
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", os.path.normpath(dest))
for e in out["engines"]:
    print(e["id"], e["I13"], e["distA"], e["omega3"], e["I24y"], e["pistonSpeed"])
for f in out["fourbars"]:
    print(f["id"], round(f["I24x"], 3), round(f["d12"], 3), round(f["d14"], 3), round(f["ratio"], 4), f["I13"])
for c in out["clamps"]:
    print(c["id"], round(c["d14"], 2), round(c["d12"], 3), round(c["ratio"], 4), round(c["rate"], 4), round(c["jawPerDegree"], 4))
