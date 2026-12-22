#!/usr/bin/env python3
"""Writes tests/content-reference.json: the numbers of the G01 written sections and design tasks, found without the application model.

The pairs are restated here from the topic SSOT (sections 3.3 and 3.4). Sizes and speeds come from the chapter reference
(g01_pair, and g01_pair_kinematic as a second method); design answers come from a search in exact fractions.
Run (from the repository root):  py topics/G01-gear-terminology-ratio/reference/make_content_reference.py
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

RPM = 2 * math.pi / 60
PHI = math.radians(20)


def pair(m_mm, z1, z2, mesh, n1):
    a = R.g01_pair(m_mm / 1000, z1, z2, mesh, PHI, n1 * RPM)
    b = R.g01_pair_kinematic(m_mm / 1000, z1, z2, mesh, PHI, n1 * RPM)
    for key in ("omega2_rad_s", "centreDistance_m", "pitchLineSpeed_m_s"):
        assert abs(a[key] - b[key]) < 1e-9, key
    return {"moduleMm": m_mm, "z1": z1, "z2": z2, "mesh": mesh, "rpm": n1, "phiDeg": 20,
            "d1": 2000 * a["pitchRadius1_m"], "d2": 2000 * a["pitchRadius2_m"], "a": 1000 * b["centreDistance_m"],
            "p": 1000 * a["circularPitch_m"], "pb": 1000 * b["basePitch1_m"], "e": a["omega2OverOmega1"],
            "n2": float(Fraction(z1, z2) * n1 * (-1 if mesh == "external" else 1)), "v": b["pitchLineSpeed_m_s"],
            "baseRadius1": 1000 * a["baseRadius1_m"], "tipRadius1": 1000 * a["tipRadius1_m"], "rootRadius1": 1000 * a["rootRadius1_m"]}


def design(m, a_mm, driver, driven):
    want, total = Fraction(driver, driven), 2 * Fraction(a_mm) / Fraction(str(m))
    found = [(z1, z2) for z1 in range(3, 501) for z2 in range(3, 501) if z1 + z2 == total and Fraction(z1, z2) == want]
    assert len(found) <= 1
    return {"moduleMm": m, "a": a_mm, "driver": driver, "driven": driven, "sum": float(total), "answer": list(found[0]) if found else None}


pairs = {
    "W1": pair(4, 18, 45, "external", 750), "P1": pair(5, 20, 32, "external", -960),
    "W2": pair(3, 24, 84, "internal", 700), "P2": pair(2, 18, 90, "internal", -1000),
    "W3": pair(2.5, 30, 50, "external", 0), "P3": pair(3, 50, 20, "external", 0),
    "T1": pair(4, 18, 45, "external", 0), "T2": pair(6, 22, 40, "external", 0),
    "T3": pair(3, 15, 40, "external", -1200), "T4": pair(2, 20, 75, "internal", 900),
    "T5e": pair(2.5, 24, 64, "external", 0), "T5i": pair(2.5, 24, 64, "internal", 0), "T7": pair(4, 30, 40, "external", 0),
}
designs = {"W3": design(2.5, 100, 3, 5), "P3": design(3, 105, 5, 2), "T7": design(4, 140, 3, 4), "T8": design(5, 120, 2, 5)}
tasks = [design(3, 120, 1, 3), design(5, 150, 2, 3), design(4, 125, 2, 5)]
nearest = min((abs(a - 125), a) for a in range(1, 300) if design(4, a, 2, 5)["answer"])[1]
out = {"source": "topics/G01-gear-terminology-ratio/reference/make_content_reference.py, from chapters/CH03-gears/reference/ch03_reference.py",
       "pairs": pairs, "designs": designs, "tasks": tasks, "nearestToTask3": nearest,
       "basePitch": {"module3at20": 1000 * R.g01_pair(0.003, 20, 20, "external", math.radians(20), 0)["basePitch_m"],
                     "module3at14.5": 1000 * R.g01_pair(0.003, 20, 20, "external", math.radians(14.5), 0)["basePitch_m"]}}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "content-reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", dest)
