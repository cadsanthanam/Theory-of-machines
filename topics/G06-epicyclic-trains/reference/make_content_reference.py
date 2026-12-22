#!/usr/bin/env python3
"""Writes tests/content-reference.json: the numbers of the G06 written sections, found without the application model.

The cases are restated here from the topic SSOT (sections 3.3 and 3.4). Speeds come from the three-row table in exact fractions and are
compared with a second route, the planet as one rigid body (chapter reference, epi_rigid_simple and epi_rigid_two_sun). Torques come from
the power and torque balances and are compared with the tooth forces on a planet. The planet rules are compared with coordinates.
Run (from the repository root):  py topics/G06-epicyclic-trains/reference/make_content_reference.py
"""
import json
import math
import os
import sys
from fractions import Fraction as F

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "chapters", "CH03-gears", "reference"))
import ch03_reference as R  # noqa: E402

LONG = {"s": "sun", "r": "ring", "c": "arm", "p": "planet", "A": "A", "D": "D", "arm": "arm", "BC": "planets"}


def table(row, given):
    (a, va), (b, vb) = given.items()
    x = F(va - vb) / (row[a] - row[b])
    y = va - row[a] * x
    return x, y, {k: v * x + y for k, v in row.items()}


def same(exact, other):
    for k, v in exact.items():
        assert abs(float(v) - other[k]) < 1e-9 * max(1, abs(float(v))), (k, v, other[k])


def simple(zs, zp, given):
    zr = zs + 2 * zp
    row = {"s": F(1), "p": F(-zs, zp), "r": F(-zs, zr), "c": F(0)}
    x, y, w = table(row, given)
    status, rigid = R.epi_rigid_simple(zs, zp, zr, 0.0025, [("speed", k, v) for k, v in given.items()])
    assert status == "valid"
    same(w, rigid)
    assert zs * w["s"] + zr * w["r"] == (zs + zr) * w["c"]
    return {"teeth": [zs, zp, zr], "given": {LONG[k]: v for k, v in given.items()}, "x": float(x), "y": float(y), "speeds": {LONG[k]: float(v) for k, v in w.items()}}, w


def double(za, zb, zc, zd, given):
    assert za + zb == zc + zd
    e = F(za * zc, zb * zd)
    x, y, w = table({"A": F(1), "BC": F(-za, zb), "D": e, "arm": F(0)}, given)
    status, rigid = R.epi_rigid_two_sun(za, zb, zc, zd, 0.002, [("speed", k, v) for k, v in given.items()])
    assert status == "valid"
    same(w, rigid)
    return {"teeth": [za, zb, zc, zd], "given": {LONG[k]: v for k, v in given.items()}, "x": float(x), "y": float(y), "e": float(e), "speeds": {LONG[k]: float(v) for k, v in w.items()}}


def torque(zs, zp, held, driver, rpm, t_in):
    out, w = simple(zs, zp, {held: 0, driver: rpm})
    last = ({"s", "r", "c"} - {held, driver}).pop()
    t = {driver: F(t_in)}
    t[last] = -t[driver] * w[driver] / w[last]
    t[held] = -(t[driver] + t[last])
    zr = zs + 2 * zp
    force = F(t_in) / {"s": zs, "r": zr, "c": -(zs + zr)}[driver]  # tooth force on a planet, in units where a radius is its teeth
    assert t == {"s": force * zs, "r": force * zr, "c": -2 * force * (zs + zp)}
    return {**out, "torques": {LONG[k]: float(v) for k, v in t.items()}, "held": LONG[held], "output": LONG[last], "input": t_in}


def assembly(zs, zp):
    zr, ok = zs + 2 * zp, []
    for n in range(2, 60):
        a = (zs + zp) / 2
        gap = math.hypot(a * (math.cos(2 * math.pi / n) - 1), a * math.sin(2 * math.pi / n)) - (zp + 2)
        if (zs + zr) % n == 0 and gap > 1e-9:
            ok.append(n)
    return {"teeth": [zs, zp, zr], "usable": ok, "most": max(ok)}


out = {
    "source": "topics/G06-epicyclic-trains/reference/make_content_reference.py, in exact fractions",
    "simple": {
        "W1": simple(24, 18, {"s": 350, "r": 0})[0], "P1": simple(30, 21, {"s": 0, "r": 255})[0],
        "W2": simple(24, 18, {"s": 350, "r": -70})[0], "P2": simple(30, 21, {"s": -240, "c": 60})[0],
        "T1": simple(28, 16, {"s": 660, "r": 0})[0], "T4": simple(26, 26, {"c": 0, "s": 300})[0],
        "UP": simple(30, 21, {"r": 0, "c": 150})[0], "T6": simple(32, 20, {"r": 0, "s": 325})[0],
        "H1": simple(24, 18, {"s": 0, "c": 100})[0], "H2": simple(24, 18, {"c": 0, "s": 350})[0],
    },
    "double": {"W4": double(40, 30, 25, 45, {"A": 0, "arm": 270}), "P4": double(50, 25, 30, 45, {"D": 0, "arm": 120}), "T5": double(36, 24, 20, 40, {"A": 0, "arm": 240})},
    "torque": {"W5": torque(24, 18, "r", "s", 350, 30), "P5": torque(24, 18, "s", "c", 100, 40), "T7": torque(30, 30, "r", "s", 400, 20), "T8": torque(28, 16, "s", "r", 220, 45)},
    "assembly": {"W3": assembly(24, 18), "P3": assembly(24, 21), "T2": assembly(20, 28)},
}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "content-reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", dest)
