#!/usr/bin/env python3
"""Writes tests/content-reference.json: the numbers of the G07 written sections and shaft layouts, found without the application model.

The cases are restated here from the topic SSOT (sections 3.2 to 3.4). Methods that share no formula with model.ts are used:
helix angle by bisection on the centre distance; pitch cones from the direction of the relative angular velocity of the two shafts;
wheel speed and lead angle by advancing a thread; shafts by the closest approach of two lines (chapter reference).
Run (from the repository root):  py topics/G07-spatial-gear-types/reference/make_content_reference.py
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


def helical(mn, z1, z2, a, n1):
    # d(b): both pitch circles carry z normal pitches, each stretched by the tilt of the teeth
    d = lambda z, b: z * (math.pi * mn / math.sin(math.pi / 2 - b)) / math.pi
    lo, hi = 0.0, 80 * DEG
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if d(z1, mid) + d(z2, mid) < 2 * a else (lo, mid)
    b = (lo + hi) / 2
    n2 = -n1 * d(z1, b) / d(z2, b)          # equal and opposite rim speeds at the pitch point
    return {"moduleMm": mn, "z1": z1, "z2": z2, "distance": a, "rpm": n1, "beta": b / DEG, "d1": d(z1, b), "d2": d(z2, b), "mt": d(z1, b) / z1, "e": -d(z1, b) / d(z2, b), "n2": n2}


def bevel(z1, z2, sigma, n1):
    # The common edge of the cones is the axis of the relative motion: w1 u1 - w2 u2, with u2 reversed because the rims move together.
    s = sigma * DEG
    w1, w2 = float(z2), float(z1)
    x, y = w1 + w2 * math.cos(s), w2 * math.sin(s)
    g1 = math.atan2(y, x)
    return {"z1": z1, "z2": z2, "sigma": sigma, "rpm": n1, "g1": g1 / DEG, "g2": sigma - g1 / DEG, "e": z1 / z2, "n2": n1 * z1 / z2}


def worm(starts, z, m, q, n1):
    # Follow one thread for one turn: it moves along past `starts` threads, and the pitch circle of the wheel moves by the same distance.
    pitch, d = math.pi * m, q * m
    advance = sum(pitch for _ in range(starts))
    rim = math.pi * m * z
    steps = 100000
    dx, dy = math.pi * d / steps, advance / steps
    return {"starts": starts, "z": z, "moduleMm": m, "q": q, "rpm": n1, "px": pitch, "lead": advance, "lambda": math.degrees(math.acos(dx / math.hypot(dx, dy))), "e": advance / rim, "n2": n1 * advance / rim}


def tilt(angle, t):
    return (math.cos(angle * DEG), math.sin(angle * DEG) * math.cos(t * DEG), math.sin(angle * DEG) * math.sin(t * DEG))


X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
O = (0, 0, 0)
layouts = {k: dict(zip(("classification", "distance"), R.classify_axes_closest(p1, d1, p2, d2, 1e-9))) for k, (p1, d1, p2, d2) in {
    "E1": (O, X, (0, 90, 120), X), "E2": (O, X, (0, 0, 140), Y), "E3": (O, X, O, tilt(60, 40)),
    "T1": (O, X, O, tilt(105, 50)), "T2": (O, Z, (130, 0, 0), Y), "T3": (O, Z, (60, 80, 250), Z)}.items()}
H = {"W1": helical(3, 22, 55, 120, 1100), "P1": helical(4, 25, 60, 180, 960), "T4": helical(2.5, 28, 70, 130, 1500), "T7": helical(5, 19, 38, 150, 0)}
B = {"W2": bevel(20, 48, 75, 720), "P2": bevel(18, 30, 110, 800), "T5": bevel(16, 40, 80, 900), "T8": bevel(20, 50, 60, 0), "R": bevel(20, 48, 90, 0)}
W = {"W3": worm(3, 54, 5, 10, 1440), "P3": worm(2, 36, 4, 12, 1080), "T6": worm(4, 60, 5, 12, 1500), "T9": worm(3, 40, 6, 11, 0)}

at = lambda x: math.atan(x) / DEG
sin, cos = (lambda x: math.sin(x * DEG)), (lambda x: math.cos(x * DEG))
# Problem, field, the slip, the value it gives, and a phrase of the reply that must name it.
slips = [
    ["P1", "beta", "sine instead of cosine", at(170 / math.sqrt(180**2 - 170**2)), "Use the cosine"],
    ["P1", "d1", "normal module used across the shaft", 100, "the normal module was used"],
    ["P1", "d1", "multiplied by the cosine", 100 * 170 / 180, "multiplied by cos"],
    ["P1", "n2", "direction ignored", 400, "the direction is not"],
    ["P1", "n2", "ratio upside down", -960 * 60 / 25, "should be multiplied"],
    ["T4", "ratio", "sign ignored", 0.4, "the sign is not"],
    ["T4", "n2", "sign of the driver ignored", -600, "the direction is not"],
    ["T4", "n2", "helix angle put into the speed", 600 * 122.5 / 130, "helix angle was put into the speed"],
    ["T7", "beta", "sine instead of cosine", at(142.5 / math.sqrt(150**2 - 142.5**2)), "Use the cosine"],
    ["P2", "g1", "rule for 90 degrees", at(18 / 30), "only for shafts at 90"],
    ["P2", "g1", "minus sign of cos 110 lost", at(sin(110) / (30 / 18 + cos(70))), "sign of cos"],
    ["P2", "g1", "gears swapped", B["P2"]["g2"], "the other gear"],
    ["P2", "g1", "half the shaft angle", 55, "cut in half"],
    ["P2", "g1", "angle shared like the teeth", 110 * 18 / 48, "shared in the ratio"],
    ["P2", "n2", "ratio upside down", 800 * 30 / 18, "wrong way up"],
    ["T5", "ratio", "ratio upside down", 2.5, "upside down"],
    ["T5", "n2", "shaft angle put into the speed", 360 * cos(80), "shaft angle was put"],
    ["T8", "g1", "rule for 90 degrees", at(20 / 50), "only for shafts at 90"],
    ["T8", "g2", "angle shared like the teeth", 60 * 50 / 70, "shared in the ratio"],
    ["P3", "n2", "starts forgotten", 1080 / 36, "starts are missing"],
    ["P3", "n2", "pitch diameters", 1080 * 48 / 144, "pitch diameters were used"],
    ["P3", "lead", "starts forgotten", math.pi * 4, "this is the axial pitch"],
    ["P3", "lead", "pi forgotten", 8, "is missing"],
    ["P3", "lambda", "pitch in place of lead", at(1 / 12), "axial pitch was used"],
    ["P3", "lambda", "fraction upside down", at(12 / 2), "upside down"],
    ["T6", "ratio", "starts forgotten", 1 / 60, "only for a worm with one start"],
    ["T6", "ratio", "pitch diameters", 60 / 300, "pitch diameters were used"],
    ["T6", "n2", "starts forgotten", 25, "starts are missing"],
    ["T9", "lead", "starts forgotten", math.pi * 6, "this is the axial pitch"],
    ["T9", "lambda", "pi forgotten below the line", at(3 * math.pi / 11), "is missing below the line"],
    ["T9", "lambda", "radius in place of diameter", at(6 / 11), "radius of the worm"],
    ["T3", "gap", "coordinate along the shaft included", math.sqrt(60**2 + 80**2 + 250**2), "z coordinate was included"],
    ["T3", "gap", "coordinates added", 140, "were added"],
]
out = {"source": "topics/G07-spatial-gear-types/reference/make_content_reference.py", "helical": H, "bevel": B, "worm": W, "layouts": layouts, "slips": slips}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "content-reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1, ensure_ascii=False)
    fh.write("\n")
print("wrote", dest, layouts)
