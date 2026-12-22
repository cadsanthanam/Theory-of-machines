#!/usr/bin/env python3
"""Writes tests/content-reference.json: the numbers of the G03 written sections, found without the application model.

The cases are restated here from the topic SSOT (sections 3.3 and 3.4). Every pair comes from the chapter reference in closed form and is compared
here with its traced contact of two flanks, with the velocities of the two touching points, and with a sampled count of the pairs in contact.
Run (from the repository root):  py topics/G03-contact-path-sliding/reference/make_content_reference.py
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
RPM = 2 * math.pi / 60


def pair(m, z1, z2, phi, k, n):
    args = (m / 1000, z1, z2, phi * DEG, k, k, n * RPM)
    status, cls, _, a = R.g03_solve(*args)
    b = R.g03_trace(*args)
    assert status == "valid", (m, z1, z2, phi, k)
    for key in ("pathOfApproach_m", "pathOfRecess_m", "arcOfContact_m", "contactRatio", "angleOfAction1_rad", "slidingSpeedAtFirstContact_m_s", "slidingSpeedAtLastContact_m_s"):
        assert abs(a[key] - b[key]) < 1e-8, key
    average, share, least, most = R.average_pairs(b["pathOfApproach_m"], b["pathOfRecess_m"], a["basePitch_m"], 100000)
    assert abs(average - a["contactRatio"]) < 1e-4 and abs(share - a["shareOfCycleAtMaximum"]) < 1e-4
    assert (least, most) == (a["pairsInContactMinimum"], a["pairsInContactMaximum"])
    return {"moduleMm": m, "z1": z1, "z2": z2, "phiDeg": phi, "addendum": k, "rpm": n, "class": cls,
            "approach": 1000 * a["pathOfApproach_m"], "recess": 1000 * a["pathOfRecess_m"], "path": 1000 * a["pathOfContact_m"], "arc": 1000 * a["arcOfContact_m"],
            "pn1": 1000 * a["approachLimit_m"], "pn2": 1000 * a["recessLimit_m"], "pb": 1000 * a["basePitch_m"], "turn1": math.degrees(a["angleOfAction1_rad"]),
            "ratio": a["contactRatio"], "least": least, "most": most, "percent": 100 * a["shareOfCycleAtMaximum"], "w1": n * RPM, "w2": a["omega2_rad_s"],
            "slideFirst": a["slidingSpeedAtFirstContact_m_s"], "slideLast": a["slidingSpeedAtLastContact_m_s"],
            "rb1": m * z1 / 2 * math.cos(phi * DEG), "rb2": m * z2 / 2 * math.cos(phi * DEG), "ra1": m * z1 / 2 + k * m, "ra2": m * z2 / 2 + k * m}


def slide(p, mm, side):
    """Sliding speed at one point, from the chapter reference's query at the turn that puts the contact there."""
    turn = side * mm / p["rb1"]
    _, _, q = R.g03_query(p["moduleMm"] / 1000, p["z1"], p["z2"], p["phiDeg"] * DEG, p["addendum"], p["addendum"], p["w1"], turn)
    assert abs(q["positionAlongLine_m"] * 1000 - side * mm) < 1e-9
    return {"mm": mm, "speed": q["slidingSpeed_m_s"]}


pairs = {"W1": pair(4, 18, 45, 20, 1, 750), "P1": pair(6, 21, 56, 20, 1, 480), "W2": pair(3, 16, 40, 20, 0.8, 1200), "P2": pair(5, 20, 45, 20, 1, 600), "P3": pair(5, 20, 32, 25, 1, 600),
         "T1": pair(4, 25, 40, 20, 1, 500), "T2": pair(2.5, 30, 50, 20, 1, 500), "T3": pair(4, 28, 42, 20, 0.8, 500), "T4": pair(3, 45, 60, 14.5, 1, 500), "T5": pair(4, 24, 60, 20, 1, 1000), "T6": pair(3, 26, 39, 20, 1, -900),
         "T7": pair(4, 24, 36, 20, 1, 500), "T7short": pair(4, 24, 36, 20, 0.8, 500), "T7angle": pair(4, 24, 36, 25, 1, 500), "T7teeth": pair(4, 36, 54, 20, 1, 500), "T7module": pair(6, 24, 36, 20, 1, 500),
         "T8": pair(3, 45, 60, 14.5, 0.8, 500), "T8tall": pair(3, 45, 60, 14.5, 1, 500), "T8angle": pair(3, 45, 60, 20, 0.8, 500), "T8module": pair(5, 45, 60, 14.5, 0.8, 500),
         "stub": pair(4, 18, 45, 20, 0.8, 750), "steep": pair(4, 18, 45, 25, 1, 750), "three": pair(2, 40, 80, 14.5, 1, 900)}


def spread(m, z1, z2, phi, extra):
    """Length of contact on the involute when the shafts are moved apart, cut at N1 and N2 (statement of the last concept)."""
    return 1000 * R.g02_solve(m / 1000, z1, z2, phi * DEG, 1.0, 1.0, (m * (z1 + z2) / 2 + extra) / 1000)[3]["engagedLength_m"]


out = {"source": "topics/G03-contact-path-sliding/reference/make_content_reference.py, from chapters/CH03-gears/reference/ch03_reference.py",
       "pairs": pairs, "points": {"W1": slide(pairs["W1"], 5, 1), "P3": slide(pairs["P3"], 8, -1), "T5": slide(pairs["T5"], 6, -1)},
       "spread": {"normal": [spread(4, 18, 45, 20, x) for x in (0, 0.2)], "cutAtOneEnd": [spread(4, 12, 30, 20, x) for x in (0, 0.2)], "cutAtBothEnds": [spread(4, 12, 12, 14.5, x) for x in (0, 0.2)]}}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "content-reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", dest, {k: round(v["ratio"], 4) for k, v in pairs.items()}, out["spread"])
