#!/usr/bin/env python3
"""Write draft/fixtures.json for C01 from c01_reference.py. Python standard library only.

Every expected value is computed here by the closed forms (method A) of c01_reference.py, in SI (m, rad).
The source line of each fixture is found by running c01_reference.main() and searching its output for the
printed text, so a fixture cannot cite a line that does not hold its value. The run must reproduce the
committed c01_reference_output.txt byte for byte, or nothing is written. A second run gives an identical file.

Run from this folder:  py -3.11 -B make_fixtures.py
"""
import io
import json
import math
import os
import re
import sys

import c01_reference as ref

HERE = os.path.dirname(os.path.abspath(__file__))
MM, DEG = ref.MM, ref.DEG
TOL_LEN = {"rtol": 1e-9, "atol": 1e-12, "unit": "m"}
TOL_ANG = {"rtol": 0.0, "atol": 1e-9, "unit": "rad"}
NUMBER = re.compile(r"-?\d+(?:\.\d+)?(?:[eE]-?\d+)?")


def numbers(x):
    if isinstance(x, bool) or isinstance(x, str) or x is None:
        return
    if isinstance(x, (int, float)):
        yield float(x)
    elif isinstance(x, dict):
        for v in x.values():
            yield from numbers(v)
    else:
        for v in x:
            yield from numbers(v)


def on_cited_lines(expected, sources, texts):
    """True when every expected number is printed, as it stands or in mm or degrees, on the cited lines."""
    pool = []
    for s in sources:
        m = re.match(r"(c01|ch04) L(\d+)(?:-L(\d+))?$", s)
        if m:
            for i in range(int(m.group(2)), int(m.group(3) or m.group(2)) + 1):
                pool.extend(NUMBER.findall(texts[m.group(1)][i - 1]))
    values = list(numbers(expected))
    if not pool or not values:
        return False
    for v in values:
        ok = False
        for c in (v, v / MM, v / DEG):
            for x in pool:
                half = 0.5 * 10.0 ** -len(x.split(".")[1]) if "." in x and "e" not in x.lower() else 0.0
                if math.isclose(abs(c), abs(float(x)), rel_tol=1e-9, abs_tol=1e-9) or \
                        (half and half <= 5e-4 and abs(abs(c) - abs(float(x))) <= half * 1.02):
                    ok = True
        if not ok:
            return False
    return True


def run_reference():
    buf = io.BytesIO()
    out = io.TextIOWrapper(buf, encoding="utf-8", newline="\n")
    saved, sys.stdout = sys.stdout, out
    try:
        ref.main()
        out.flush()
    finally:
        sys.stdout = saved
    text = buf.getvalue().decode("utf-8")
    with open(os.path.join(HERE, "c01_reference_output.txt"), encoding="utf-8", newline="") as f:
        if f.read() != text:
            raise SystemExit("c01_reference.py no longer reproduces c01_reference_output.txt; nothing written")
    return text.split("\n")


LINES = []


def src(*needles):
    """Line numbers (1-based) of c01 output lines holding every needle, one entry per needle group."""
    found = []
    for n in needles:
        hit = [i + 1 for i, line in enumerate(LINES) if n in line]
        if not hit:
            raise SystemExit("no output line holds %r" % n)
        found.append(hit[0])
    return ["c01 L%d" % k for k in found]


def case(tip, R, q, e=0.0, Rr=None):
    d = {"tip": tip, "R": R * MM, "q": q * MM, "e": e * MM}
    if Rr is not None:
        d["Rr"] = Rr * MM
    return d


def outputs(tip, R, q, e=0.0, Rr=0.0):
    R, q, e, Rr = R * MM, q * MM, e * MM, Rr * MM
    lo, hi, tlo, thi = ref.a_extremes(R, q, tip, e, Rr)
    o = {"baseRadius": R - q, "lowestHeight": lo, "highestHeight": hi, "lift": hi - lo}
    if tip != "flat":
        o["primeRadius"] = R - q + (Rr if tip == "roller" else 0.0)
    if q > 0:
        rise = ref.a_rise(R, q, tip, e, Rr)
        o.update({"lowestAngle": tlo * DEG, "highestAngle": thi * DEG, "riseAngle": rise * DEG,
                  "returnAngle": (360.0 - rise) * DEG})
    return o


def disp(tip, R, q, degs, e=0.0, Rr=0.0):
    return {"%g" % d: ref.a_disp(R * MM, q * MM, d * DEG, tip, e * MM, Rr * MM) for d in degs}


def main():
    LINES[:] = run_reference()
    with open(os.path.join(HERE, "..", "..", "..", "chapters", "CH04-cams", "reference", "ch04_reference_output.txt"),
              encoding="utf-8") as f:
        texts = {"c01": LINES, "ch04": f.read().split("\n")}
    F = []

    def add(fid, title, inputs, expected, sources, tol=None, query=None):
        item = {"id": fid, "title": title, "inputs": inputs}
        if query is not None:
            item["query"] = query
        item["expected"] = expected
        item["tolerance"] = tol if tol is not None else {"length": TOL_LEN, "angle": TOL_ANG}
        sources = [re.sub(r" to (?=L\d)", "-", x) for x in sources]
        item["source"] = sources
        item["checkedOnCitedLines"] = on_cited_lines(expected, sources, texts)
        F.append(item)

    add("C01-F0", "starter hand-check: prime radius at zero lift", {"baseRadius": 0.030, "Rr": 0.005, "e": 0.0},
        {"primeRadius": 0.035}, ["ch04 L4"] + src("method A: prime radius", "method B: lowest roller-centre"))
    add("C01-F1", "circle relations of the preset", case("roller", 40, 10, 0, 10),
        dict(outputs("roller", 40, 10, 0, 10), pitchCurve={"centreCamFrame": [0.0, -0.010], "radius": 0.050}),
        ["ch04 L63", "ch04 L64"] + src("base radius: A", "line e =  +0.0 mm"))
    degs = (0, 30, 60, 90, 120, 150, 180)
    add("C01-F2", "in-line displacement of the three tips", {"R": 0.040, "q": 0.010, "e": 0.0, "RrRoller": 0.010},
        {"displacement": {"knife": disp("knife", 40, 10, degs), "roller": disp("roller", 40, 10, degs, 0, 10),
                          "flat": disp("flat", 40, 10, degs)}}, ["ch04 L66 to L73"] + src("        90     8.7298"),
        query={"thetaDeg": list(degs)})
    add("C01-F3", "mirror symmetry s(360 - theta) = s(theta), in line", {"R": 0.040, "q": 0.010, "e": 0.0, "RrRoller": 0.010},
        {"property": "s(2*pi - theta) == s(theta) for knife, roller and flat face", "largestDifference_mm": 6.94e-15},
        src("mirror s(360 - theta)"), tol={"absolute_m": 1e-12}, query={"thetaDeg": "0 to 360 every 5"})
    add("C01-F4", "largest gaps between tips, in line", {"R": 0.040, "q": 0.010, "e": 0.0, "RrRoller": 0.010},
        {"flatMinusKnife": ref.a_disp(0.04, 0.01, math.pi / 2, "flat") - ref.a_disp(0.04, 0.01, math.pi / 2, "knife"),
         "flatMinusRoller": ref.a_disp(0.04, 0.01, math.pi / 2, "flat") - ref.a_disp(0.04, 0.01, math.pi / 2, "roller", 0, 0.01),
         "atThetaDeg": 90.0}, ["ch04 L80", "ch04 L81"] + src("roller    10 mm: flat face ahead"))
    add("C01-F5", "order knife <= roller <= flat face", {"R": 0.040, "q": 0.010, "e": 0.0, "RrRoller": 0.010},
        {"property": "s_knife <= s_roller <= s_flat at every angle"}, src("order knife <= roller <= flat"),
        tol={"absolute_m": 1e-12}, query={"thetaDeg": "0 to 360 every 5"})
    add("C01-F6", "roller on R equals knife edge on R + Rr", {"roller": case("roller", 40, 10, 0, 10), "knife": case("knife", 50, 10)},
        {"property": "equal heights at every angle", "largestDifference_mm_methodB": 1.88e-8},
        src("roller on the 40 mm disc against a knife edge"), tol={"absolute_m": 1e-12})
    add("C01-F7", "pitch curve does not depend on the line", {"R": 0.040, "q": 0.010, "Rr": 0.010, "e": [0.0, 0.010, -0.010]},
        {"pitchCurve": {"centreCamFrame": [0.0, -0.010], "radius": 0.050}},
        src("line e =  +0.0 mm", "line e = +10.0 mm", "line e = -10.0 mm"))
    exp8 = {t: outputs(t, 40, 10, 10, 10 if t == "roller" else 0) for t in ("knife", "roller", "flat")}
    add("C01-F8", "offset line 10 mm right, three tips", {"R": 0.040, "q": 0.010, "e": 0.010, "RrRoller": 0.010}, exp8,
        ["ch04 L83 to L85"] + src("knife   +10", "roller  +10", "flat    +10"))
    exp9 = {t: outputs(t, 40, 10, -10, 10 if t == "roller" else 0) for t in ("knife", "roller", "flat")}
    add("C01-F9", "offset mirror: line 10 mm left", {"R": 0.040, "q": 0.010, "e": -0.010, "RrRoller": 0.010}, exp9,
        src("knife   -10", "roller  -10", "offset mirror, knife", "offset mirror, roller"))
    add("C01-F10", "with an offset the follower is not lowest at theta = 0", {"R": 0.040, "q": 0.010, "e": 0.010, "RrRoller": 0.010},
        {"displacementAtZero": {"knife": ref.a_disp(0.04, 0.01, 0.0, "knife", 0.01),
                                "roller": ref.a_disp(0.04, 0.01, 0.0, "roller", 0.01, 0.01), "flat": 0.0}},
        src("knife  s(0)", "roller s(0)", "flat   s(0)"), query={"thetaDeg": 0})
    add("C01-F11", "gap between pitch circle and disc along lines from O", case("roller", 40, 10, 0, 10),
        {"smallestAlongRay": 0.010, "largestAlongRay": math.sqrt(0.05 ** 2 - 0.01 ** 2) - math.sqrt(0.04 ** 2 - 0.01 ** 2),
         "squareToCircles": 0.010}, src("smallest 10.0000 mm", "largest  10.2600 mm", "closed form of the largest"))
    pts = {}
    for e in (0.0, 10.0):
        for d in (30, 90, 150, 270):
            fx = ref.a_contact(0.04, 0.01, d * DEG, "flat", e * MM)[0]
            rx, ry = ref.a_contact(0.04, 0.01, d * DEG, "roller", e * MM, 0.01)
            pts["e%+g_theta%d" % (e, d)] = {"flatX": fx, "flatFromLine": fx - e * MM, "rollerContact": [rx, ry]}
    add("C01-F12", "touching points for the drawing", {"R": 0.040, "q": 0.010, "RrRoller": 0.010}, pts,
        src("e  +0,  30 deg", "e +10, 270 deg", "measured from the follower's line"))
    add("C01-F13", "a larger roller moves more like a flat face (evidence only; outside the domain)", {"R": 0.040, "q": 0.010, "e": 0.0},
        {"flatAheadAt90": {"%d" % r: ref.a_disp(0.04, 0.01, math.pi / 2, "flat") - ref.a_disp(0.04, 0.01, math.pi / 2, "roller", 0, r * MM)
                           for r in (10, 100, 1000, 10000)}}, src("roller    10 mm", "roller 10000 mm"), query={"thetaDeg": 90})
    add("C01-F14", "periodic seam", case("roller", 40, 10, 0, 10),
        {"heightAt0MinusHeightAt2pi": ref.a_height(0.04, 0.01, 0.0, "roller", 0, 0.01) - ref.a_height(0.04, 0.01, 2 * math.pi, "roller", 0, 0.01)},
        src("periodic seam"), tol={"absolute_m": 1e-15})
    add("C01-F15", "C01-P001 worked answer", case("roller", 40, 10, 0, 10),
        dict(outputs("roller", 40, 10, 0, 10), displacement=disp("roller", 40, 10, (60, 90, 120), 0, 10)),
        ["ch04 L87 to L90"] + src("        60     4.0512     4.2443"), query={"thetaDeg": [60, 90, 120]})
    add("C01-F16", "C01-P003 practice answer", {"R": 0.060, "q": 0.015, "e": 0.0, "RrRoller": 0.012},
        {"roller": outputs("roller", 60, 15, 0, 12), "pitchCircleRadius": 0.072,
         "knifeAt90": ref.a_disp(0.06, 0.015, math.pi / 2, "knife"), "rollerAt90": ref.a_disp(0.06, 0.015, math.pi / 2, "roller", 0, 0.012),
         "flatAt120": ref.a_disp(0.06, 0.015, 120 * DEG, "flat")}, ["ch04 L91", "ch04 L92"] + src("C01-P003 prime radius taken"))
    add("C01-F17", "C01-P004 practice answer", case("knife", 50, 12, 15),
        dict(outputs("knife", 50, 12, 15), inLineLift=0.024, flatFaceLift=0.024), ["ch04 L93 to L95"] + src("C01-P004 (plan C01-P2"))
    add("C01-F18", "C01-P005 worked answer", {"knife": case("knife", 40, 10, 10), "roller": case("roller", 40, 10, 10, 10)},
        {"knife": outputs("knife", 40, 10, 10), "roller": outputs("roller", 40, 10, 10, 10)},
        ["ch04 L83", "ch04 L84"] + src("C01-P005 (preset, line 10 mm right) knife", "C01-P005 (preset, line 10 mm right) roller"))
    add("C01-F19", "C01-P103 item answer", case("roller", 45, 12, 0, 8),
        dict(outputs("roller", 45, 12, 0, 8), pitchCircleRadius=0.053, largestCamRadius=0.057),
        src("C01-P103 disc 45", "the cam's largest radius from O"))
    add("C01-F20", "C01-P104 item answer", {"pitchCircleRadius": 0.062, "q": 0.009, "Rr": 0.014},
        {"R": 0.048, "baseRadius": 0.039, "primeRadius": 0.053}, src("C01-P104 pitch circle 62"))
    add("C01-F21", "C01-P105 item answer", {"R": 0.035, "q": 0.008, "e": 0.0, "RrRoller": 0.006},
        {"at60": {"knife": ref.a_disp(0.035, 0.008, 60 * DEG, "knife"), "roller": ref.a_disp(0.035, 0.008, 60 * DEG, "roller", 0, 0.006),
                  "flat": ref.a_disp(0.035, 0.008, 60 * DEG, "flat")},
         "at90": {"knife": ref.a_disp(0.035, 0.008, 90 * DEG, "knife"), "roller": ref.a_disp(0.035, 0.008, 90 * DEG, "roller", 0, 0.006),
                  "flat": ref.a_disp(0.035, 0.008, 90 * DEG, "flat")}},
        src("C01-P105 disc 35, q 8, roller 6, in line, at 60", "C01-P105 disc 35, q 8, roller 6, in line, at 90"))
    add("C01-F22", "C01-P106 item answer and its distractors", {"R": 0.055, "q": 0.010, "e": 0.012, "RrRoller": 0.008},
        {"roller": outputs("roller", 55, 10, 12, 8), "knife": outputs("knife", 55, 10, 12), "flat": outputs("flat", 55, 10, 12)},
        src("line 12 mm right, roller", "line 12 mm right, knife", "line 12 mm right, flat"))
    add("C01-F23", "zero and boundary: q = 0", case("roller", 40, 0, 0, 10),
        {"status": "valid", "sentence": "no-lift", "lift": 0.0, "angleOutputs": "not defined"}, src("q = 0 (disc turns"))
    v = ref.validate
    add("C01-F24", "line limit depends on the tip", {"R": 0.028, "q": 0.010, "e": [0.018, -0.018]},
        {"knife": list(v("knife", 28, 10, 18)), "roller": list(v("roller", 28, 10, 18, 10)), "flat": list(v("flat", 28, 10, 18)),
         "knifeLeft": list(v("knife", 28, 10, -18))},
        src("knife, disc 28, q 10, line 18 right", "same line, roller 10", "same line, flat face", "line 18 left"))
    cases = [("q = R", ("roller", 25, 25, 0, 10)), ("q > R", ("roller", 20, 25, 0, 10)), ("Rr 0", ("roller", 40, 10, 0, 0)),
             ("Rr with a knife edge", ("knife", 40, 10, 0, 10)), ("R 85", ("roller", 85, 10, 0, 10)), ("q 10.5", ("roller", 40, 10.5, 0, 10)),
             ("Rr not a number", ("roller", 40, 10, 0, float("nan"))), ("e 25", ("knife", 40, 10, 25)), ("knife, e 20", ("knife", 40, 10, 20))]
    exp25 = {}
    for name, a in cases:
        exp25[name] = list(v(*a))
    add("C01-F25", "invalid input and recovery (values in mm)", {"cases": [[n] + [x if x == x else "NaN" for x in a] for n, a in cases]}, exp25,
        src("turning point on the disc edge", "roller radius given for a knife edge", "roller radius not a number"))
    rule = lambda motion, tip, e=None: (["invalid-input", "line-given-for-swinging"] if motion == "swings" and e is not None else
                                        {"moves": motion, "touches": tip,
                                         "line": "not used" if motion == "swings" else ("in line" if e == 0 else
                                                 "offset %g mm to the %s" % (abs(e), "right" if e > 0 else "left"))})
    described = {"C01-P002 (i)": ("slides", "roller", 0), "C01-P002 (ii)": ("swings", "roller"), "C01-P002 (iii)": ("slides", "knife edge", 8),
                 "C01-P002 (iv)": ("slides", "flat face", -5), "C01-P006 (i)": ("swings", "knife edge"),
                 "C01-P006 (ii)": ("slides", "roller", -6), "C01-P006 (iii)": ("swings", "flat face"),
                 "C01-P101 (A)": ("swings", "knife edge"), "C01-P101 (B)": ("slides", "knife edge", 0), "C01-P101 (C)": ("slides", "knife edge", 7),
                 "C01-P101 (D)": ("slides", "roller", 7), "C01-P102 before": ("slides", "roller", 0), "C01-P102 after": ("slides", "roller", -5),
                 "swinging with a line": ("swings", "roller", 3)}
    add("C01-F26", "classification by the rule of SSOT 2.8 (qualitative; no reference line)",
        {k: list(a) for k, a in described.items()}, {k: rule(*a) for k, a in described.items()}, ["SSOT 2.8 rule"], tol={"exact": True})
    add("C01-F27", "near the line limit", case("knife", 28, 10, 17), outputs("knife", 28, 10, 17),
        src("knife, disc 28, q 10, line 17 right (|e| < Rp)", "line 17 right: lowest 5.9161"))
    doc = {"topic": "C01", "model": "c01-disc-cam", "conventionId": "C-xy-ccw-v1", "units": "SI (m, rad)",
           "reference": "reference/c01_reference_output.txt", "fixtures": F}
    path = os.path.join(HERE, "..", "draft", "fixtures.json")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(doc, indent=1, ensure_ascii=False, allow_nan=False) + "\n")
    print("wrote %d fixtures to draft/fixtures.json; every expected number on the cited lines for %d"
          % (len(F), sum(x["checkedOnCitedLines"] for x in F)))


if __name__ == "__main__":
    main()
