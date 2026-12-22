#!/usr/bin/env python3
"""Writes tests/content-reference.json: the numbers of the G05 written sections and design tasks, found without the application model.

The trains are restated here from the topic SSOT (sections 3.2 to 3.4). Speeds, train values and centre distances are worked out in exact
fractions, mesh by mesh, and compared with a second route: the rolling of the pitch circles (chapter reference, train_kinematic).
The design answers come from an exhaustive search in whole numbers.
Run (from the repository root):  py topics/G05-simple-compound-reverted-trains/reference/make_content_reference.py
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

EXT, INT = "external", "internal"


def train(rpm, stages, reverted=False):
    """stages: (driver, driven, mesh, module in mm, idler)"""
    n, a, r = [F(rpm)], [], []
    for z1, z2, mesh, m, _ in stages:
        ratio = F(z1, z2) * (-1 if mesh == EXT else 1)
        r.append(ratio)
        n.append(n[-1] * ratio)
        a.append(F(str(m)) * (z1 + z2 if mesh == EXT else z2 - z1) / 2)
    rolled = R.train_kinematic([R.stage(z1, z2, mesh, m, idler) for z1, z2, mesh, m, idler in stages], rpm * 2 * math.pi / 60)
    assert abs(rolled * 30 / math.pi - float(n[-1])) < 1e-9
    assert not reverted or a[0] == a[1]
    return {"rpm": rpm, "reverted": reverted, "stages": [{"driver": s[0], "driven": s[1], "mesh": s[2], "moduleMm": s[3], "idler": s[4]} for s in stages],
            "n": [float(x) for x in n], "a": [float(x) for x in a], "r": [float(x) for x in r], "e": float(n[-1] / rpm)}


def row(teeth, m):
    return [(teeth[i], teeth[i + 1], EXT, m, i > 0) for i in range(len(teeth) - 1)]


def search(one, lo, hi, reverted):
    teeth, out = range(lo, hi + 1), []
    for z1 in teeth:
        for z2 in teeth:
            for z3 in teeth:
                z4, left = divmod(one * z1 * z3, z2)
                if left == 0 and lo <= z4 <= hi and (not reverted or z1 + z2 == z3 + z4):
                    out.append((z1, z2, z3, z4))
    return sorted(out, key=lambda s: (s[0] + s[1], s))


def design(one, lo, hi, first, second):
    assert F(*first) * F(*second) == F(1, one)
    found = search(one, lo, hi, True)
    fits = [s for s in found if F(s[0], s[1]) == F(*first) and F(s[2], s[3]) == F(*second)]
    assert len([s for s in fits if s[0] + s[1] == fits[0][0] + fits[0][1]]) == 1  # one smallest answer
    return {"one": one, "min": lo, "max": hi, "first": list(first), "second": list(second), "count": len(found), "smallest": list(found[0]), "answer": list(fits[0])}


cases = {
    "W1": train(900, row([20, 35, 50], 3)), "P1": train(-1500, row([24, 40, 30, 72], 2.5)),
    "W2": train(1260, [(18, 54, EXT, 3, False), (20, 70, EXT, 4, False)]), "P2": train(1000, [(20, 50, EXT, 3, False), (16, 80, INT, 3, False)]),
    "W3": train(1500, [(30, 75, EXT, 2.5, False), (21, 84, EXT, 2.5, False)], True), "P3": train(1350, [(21, 63, EXT, 4, False), (14, 42, EXT, 6, False)], True),
    "T1": train(-1440, [(16, 48, EXT, 3, False), (25, 60, EXT, 3, False)]),
    "T2": train(1500, [(15, 45, EXT, 2, False), (20, 50, EXT, 2.5, False), (18, 90, INT, 3, False)]),
    "T3a": train(1200, row([25, 40, 75], 2)), "T3b": train(1200, row([25, 60, 75], 2)), "T4": train(1000, row([18, 30, 72], 2)),
    "T5": train(1000, [(24, 60, EXT, 3, False), (18, 45, EXT, 4, False)], True), "T6": train(1000, [(18, 42, EXT, 2.5, False), (20, 80, INT, 2.5, False)], True),
}
designs = {"W4": design(10, 18, 90, (3, 10), (1, 3)), "P4": design(12, 18, 100, (1, 3), (1, 4)), "T7": design(15, 16, 100, (1, 3), (1, 5))}
offered = {str(n): len(search(n, 15, 60, False)) for n in (9, 12, 15, 20)}
line_up = [z for z in range(12, 101) if 20 + 60 == 18 + z]
out = {"source": "topics/G05-simple-compound-reverted-trains/reference/make_content_reference.py, in exact fractions",
       "cases": cases, "designs": designs, "limits": {"min": 15, "max": 60, "least": float(F(15, 60) ** 2), "answers": offered},
       "tasks": {"lineUp": line_up, "value8": len(search(8, 18, 90, True)), "value8first": list(search(8, 18, 90, True)[0]), "value31": len(search(31, 12, 60, False))}}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "content-reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", dest)
