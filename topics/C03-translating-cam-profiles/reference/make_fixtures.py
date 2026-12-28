#!/usr/bin/env python3
"""Write draft/fixtures.json for C03 from c03_reference.py. Python standard library only.

Every expected value is computed here by the closed forms (method A) of c03_reference.py, in SI
(m, rad). Each fixture cites the lines of c03_reference_output.txt that SSOT 5.1 names for it, and the
generator checks that every expected number is printed on those lines (as it stands, or in mm or
degrees), except where the fixture is listed as not checked that way. The reference run must reproduce
the committed output byte for byte, or nothing is written. A second run gives an identical file.

Run from this folder:  py -3.11 -B make_fixtures.py
"""
import io
import json
import math
import os
import re
import sys

import c03_reference as ref

HERE = os.path.dirname(os.path.abspath(__file__))
MM, DEG, PI, TAU = ref.MM, ref.DEG, ref.PI, ref.TAU
SHM, UV, UAR, CYC, P345 = ("simple-harmonic", "uniform-velocity", "uniform-acceleration", "cycloidal",
                           "polynomial-345")
EXACT = {"rtol": 1e-9, "atolLength_m": 1e-9 * 0.06, "atolAngle_rad": 1e-9}
NUMBER = re.compile(r"-?\d+(?:\.\d+)?(?:[eE]-?\d+)?")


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
    with open(os.path.join(HERE, "c03_reference_output.txt"), encoding="utf-8", newline="") as f:
        if f.read() != text:
            raise SystemExit("c03_reference.py no longer reproduces c03_reference_output.txt; nothing written")
    return text.split("\n")


def clean(x):
    return 0.0 if abs(x) < 1e-12 else x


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


def printed(value, pool):
    for c in (value, value / MM, value / DEG):
        for x in pool:
            if math.isclose(abs(c), abs(x), rel_tol=1e-9, abs_tol=1e-9) or abs(abs(c) - abs(x)) < 5.1e-7 and \
                    abs(x * 1e6 - round(x * 1e6)) < 1e-3:
                return True
    return False


def pt(cam_point):
    return [clean(cam_point[0]), clean(cam_point[1])]


def station(cam, deg, side="after"):
    a = cam.A(deg * DEG, side)
    out = {"s": clean(a["s"]), "slope": clean(a["s1"]), "traceRadius": math.hypot(*a["T"]),
           "pressureAngle": clean(a["phi"]), "profilePoint": pt(a["profile_c"]),
           "profileRadius": math.hypot(*a["profile_c"])}
    if cam.kind == "flat-face":
        out = {"s": clean(a["s"]), "slope": clean(a["s1"]), "contactOffset": clean(a["offset"]),
               "flatRadius": clean(a["rho"]), "profilePoint": pt(a["profile_c"])}
    return out


def stations(cam, degs):
    return {"%g" % d: station(cam, d) for d in degs}


def peaks(cam):
    return [{"stroke": kind, "size": pk[0], "camAngle": pk[1], "signed": pk[2]}
            for (kind, a, b, law) in cam.strokes() for pk in (cam.peak_A(a, b),)]


def turnback(cam):
    iv, least = cam.turnback_A()
    return {"intervals": [[clean(a), b] for a, b in iv], "leastTravelRate": clean(least[0])}


def motion(laws, lift, rise, top, ret, bottom):
    """The program as C02's parametersSI (C02 SSOT 2.6), which is what SSOT 2.6 names. Angles in degrees here."""
    return {"lift": lift, "riseAngle": rise * DEG, "topDwell": top * DEG, "returnAngle": ret * DEG,
            "bottomDwell": bottom * DEG, "riseLaw": laws[0], "returnLaw": laws[1], "camSpeed": 200 * TAU / 60}


def program_of(prog):
    span = {k: (b - a) / DEG for k, a, b, law in prog.segs}
    angles = [round(span.get(k, 0.0), 9) for k in ("rise", "top", "return", "bottom")]
    return motion(prog.laws, prog.h, *angles)


def inputs(prog, kind, Rb, Rr=None, e=0.0, **more):
    d = {"program": program_of(prog),
         "follower": kind, "baseRadius": Rb * MM, "offset": e * MM}
    if Rr is not None:
        d["rollerRadius"] = Rr * MM
    d.update(more)
    return d


def build(LINES):
    F, unchecked = [], []

    def add(n, title, inp, expected, lines, check=True):
        pool = [float(m) for a, b in lines for line in LINES[a - 1:b] for m in NUMBER.findall(line)]
        missing = [v for v in numbers(expected) if abs(v) >= 1e-12 and not printed(v, pool)] if check else []
        if not check:
            unchecked.append("C03-F%d" % n)
        F.append(({"id": "C03-F%d" % n, "title": title, "inputs": inp, "expected": expected,
                   "tolerance": EXACT,
                   "source": ["c03 L%d" % a if a == b else "c03 L%d-L%d" % (a, b) for a, b in lines],
                   "checkedOnCitedLines": check}, missing))

    P, C = ref.Program, ref.Cam
    chap = ref.chapter_program()
    preset = C(chap, "roller", 30, 10, 0)
    knife = C(chap, "knife-edge", 30, 0, 0)

    add(0, "Starter hand-check: knife edge, base 30 mm, on each dwell", inputs(chap, "knife-edge", 30),
        {"lowDwellRadius": math.hypot(*knife.A(300 * DEG)["profile_c"]),
         "highDwellRadius": math.hypot(*knife.A(150 * DEG)["profile_c"])}, [(4, 5)])
    degs = list(range(0, 360, 30)) + [52.5, 225]
    add(1, "Preset station table", inputs(chap, "roller", 30, 10, theta=[d * DEG for d in degs]),
        stations(preset, degs), [(10, 25)])
    add(2, "Preset largest pressure angle on each stroke", inputs(chap, "roller", 30, 10), {"peaks": peaks(preset)},
        [(26, 27)])
    a = preset.A(30 * DEG)
    add(3, "Preset at 30 degrees: the cam is not the pitch curve moved along the radius",
        inputs(chap, "roller", 30, 10, theta=30 * DEG),
        {"insideTracePoint": math.hypot(*a["T"]) - math.hypot(*a["profile_c"]),
         "radialSlip": math.hypot(*a["T"]) - preset.Rr, "camRadius": math.hypot(*a["profile_c"])}, [(28, 28)])
    add(4, "Knife edge in line, base 30 mm", inputs(chap, "knife-edge", 30), {"peaks": peaks(knife)}, [(32, 33)])
    add(5, "Knife edge base 40 and roller 30 + 10 share one pitch curve", inputs(chap, "knife-edge", 40),
        {"largestDifferenceBelow_m": 1e-12}, [(34, 34)])
    flat = C(chap, "flat-face", 30)
    add(6, "Flat face base 30, station table", inputs(chap, "flat-face", 30), stations(flat, range(0, 360, 30)),
        [(36, 48)])
    (rr, ra), (ll, la) = flat.flat_extremes_A()
    lq = flat.least_s_plus_s2()
    add(7, "Flat face base 30, extremes and verdict", inputs(chap, "flat-face", 30),
        {"right": rr, "rightAt": ra, "left": ll, "leftAt": la, "width": rr - ll, "leastSPlusS2": lq[0],
         "leastRadius": flat.Rb + lq[0], "verdict": "follows"}, [(49, 52)])
    off7 = C(chap, "flat-face", 30, 0, 7)
    (rr7, _), (ll7, _) = off7.flat_extremes_A()
    add(8, "Flat face with the line 7 mm to the right", inputs(chap, "flat-face", 30, e=7),
        {"rightOfStem": rr7, "leftOfStem": ll7, "width": rr7 - ll7}, [(53, 54)])
    offs = {}
    for e in (-10, -5, 0, 5, 10):
        c = C(chap, "roller", 30, 10, e)
        offs["%d" % e] = {"startHeight": c.d, "peaks": peaks(c), "lowDwellAngle": clean(c.A(300 * DEG)["phi"]),
                          "highDwellAngle": clean(c.A(150 * DEG)["phi"])}
    add(9, "The follower line moved 10 mm left to 10 mm right", inputs(chap, "roller", 30, 10, e=0), offs,
        [(58, 62)])
    c5 = C(chap, "roller", 30, 10, 5)
    tp = ref.to_cam((c5.e, 0.0), 60 * DEG)
    add(10, "C03-P005: line 5 mm right", inputs(chap, "roller", 30, 10, 5),
        {"tangentPoint": pt(tp), "startHeight": c5.d, "stations": stations(c5, range(0, 360, 30)),
         "peaks": peaks(c5), "lowDwellAngle": c5.A(300 * DEG)["phi"]}, [(61, 81)])
    p3 = P(30, 150, 30, 120, 60, UAR, SHM)
    c3 = C(p3, "roller", 25, 8, 8)
    add(11, "C03-P003", inputs(p3, "roller", 25, 8, 8),
        {"primeRadius": c3.rp, "startHeight": c3.d, "stations": stations(c3, range(0, 360, 30)),
         "peaks": peaks(c3), "lowDwellAngle": c3.A(330 * DEG)["phi"], "highDwellAngle": c3.A(165 * DEG)["phi"]},
        [(84, 101)])
    p4 = P(25, 90, 90, 120, 60, UV, SHM)
    c4 = C(p4, "knife-edge", 20)
    add(12, "C03-P004: knife edge with a uniform-velocity rise", inputs(p4, "knife-edge", 20),
        {"stations": stations(c4, range(0, 360, 30)), "angleAt0Before": clean(c4.A(0.0, "before")["phi"]),
         "angleAt0After": c4.A(0.0, "after")["phi"], "angleAt90Before": c4.A(90 * DEG, "before")["phi"],
         "angleAt90After": clean(c4.A(90 * DEG, "after")["phi"]), "peaks": peaks(c4)}, [(102, 119)])
    p6 = P(16, 100, 50, 110, 100, CYC, SHM)
    c6 = C(p6, "flat-face", 35)
    (r6, ra6), (l6, la6) = c6.flat_extremes_A()
    lq6 = c6.least_s_plus_s2()
    add(13, "C03-P006: flat face base 35", inputs(p6, "flat-face", 35),
        {"right": r6, "rightAt": ra6, "left": l6, "leftAt": la6, "width": r6 - l6, "leastSPlusS2": lq6[0],
         "leastRadius": c6.Rb + lq6[0], "leastAt": lq6[1], "verdict": "follows"}, [(120, 137)])
    p7 = P(25, 90, 30, 90, 150, SHM, SHM)
    c7, c7b = C(p7, "flat-face", 20), C(p7, "flat-face", 26)
    lq7 = c7.least_s_plus_s2()
    drop7 = ref.hold_off(c7, (80, 85, 90, 105, 120, 125, 130))
    cusp = 90.0 * math.acos(-13.0 / 15.0) / math.pi
    x7, y7 = c7.A(cusp * DEG)["profile_c"]
    end7 = math.atan2(-y7, x7) + math.pi - math.asin(45 * MM / math.hypot(x7, y7))
    add(14, "C03-P007: flat face base 20, then 26", inputs(p7, "flat-face", 20),
        {"leastSPlusS2": lq7[0], "base20": turnback(c7), "base26": turnback(c7b),
         "heldOff": {str(d): clean(x) for d, x in drop7},
         "heldOffFrom": math.asin(0.8), "heldOffTo": end7, "mirroredFrom": 210 * DEG - end7,
         "mirroredTo": 210 * DEG - math.asin(0.8), "largestHeldOff": (45 * 0.9 - (20 + 25 * 0.81)) * MM,
         "largestAt": math.asin(0.9)}, [(138, 163), (427, 437)])
    p8 = P(12, 60, 60, 120, 120, UAR, SHM)
    c8 = C(p8, "flat-face", 25)
    drop8 = ref.hold_off(c8, (35, 45, 55))
    add(15, "C03-P008: flat face base 25", inputs(p8, "flat-face", 25),
        {"radiusAt30Before": c8.A(30 * DEG, "before")["rho"], "radiusAt30After": c8.A(30 * DEG)["rho"],
         "radiusAt60Before": c8.A(60 * DEG, "before")["rho"], "radiusAt60After": c8.A(60 * DEG)["rho"],
         "turnBack": turnback(c8), "baseMustExceed": -c8.least_s_plus_s2()[0],
         "heldOff": {str(d): clean(x) for d, x in drop8}}, [(164, 195)])
    add(16, "Flat face base 30 follows, base 20 comes to a point", inputs(chap, "flat-face", 20),
        {"base30LeastRadius": flat.Rb + lq[0], "base20LeastRadius": clean(C(chap, "flat-face", 20).Rb + lq[0]),
         "base30Verdict": "follows", "base20Verdict": "sharp-point"}, [(198, 203)])
    c15 = C(chap, "flat-face", 15)
    add(17, "Flat face base 15 turns back", inputs(chap, "flat-face", 15),
        {"leastRadius": c15.Rb + c15.least_s_plus_s2()[0], "turnBack": turnback(c15)["intervals"],
         "heldOff": {str(d): x for d, x in ref.hold_off(c15, (180, 185, 190, 195, 200))}}, [(204, 207)])
    add(18, "Flat face base 19.999 and 20.001 mm", {"program": program_of(chap), "baseRadius": [0.019999, 0.020001]},
        {k: {"leastTravelRate": turnback(C(chap, "flat-face", float(k)))["leastTravelRate"],
             "turnsBack": bool(turnback(C(chap, "flat-face", float(k)))["intervals"])} for k in ("19.999", "20.001")},
        [(208, 209)])
    pr = P(20, 120, 60, 30, 150, SHM, SHM)
    add(19, "Roller with the return in 30 degrees, rollers of 10 and 8 mm", inputs(pr, "roller", 30, 10),
        {"roller10": turnback(C(pr, "roller", 30, 10, 0)), "roller8": turnback(C(pr, "roller", 30, 8, 0)),
         "heldOff10": {str(d): clean(x) for d, x in ref.hold_off(C(pr, "roller", 30, 10, 0), (180, 182, 185, 190))}},
        [(210, 216)])
    brief = P(20, 120, 60, 60, 120, SHM, SHM)
    fb = C(brief, "flat-face", 30)
    add(20, "Flat face on the design-brief cam", inputs(brief, "flat-face", 30),
        {"heldOffAt216": ref.hold_off(fb, (216,))[0][1], "turnBack": turnback(fb)}, [(217, 219)])

    p = P(24, 120, 60, 120, 60, SHM, SHM)
    c = C(p, "roller", 25, 10, 0)
    add(21, "C03-P101", inputs(p, "roller", 25, 10),
        {"radius": {str(d): math.hypot(*c.A(d * DEG)["pitch_c"]) for d in (60, 210, 270)}}, [(222, 225)])
    c = C(chap, "roller", 30, 10, 8)
    a = c.A(60 * DEG)
    add(22, "C03-P102", inputs(chap, "roller", 30, 10, 8, theta=60 * DEG),
        {"height": c.d + a["s"], "distance": math.hypot(c.e, c.d + a["s"])}, [(226, 228)])
    p = P(18, 90, 60, 90, 120, SHM, SHM)
    c = C(p, "roller", 25, 12, 0)
    a = c.A(45 * DEG)
    add(23, "C03-P103", inputs(p, "roller", 25, 12, theta=45 * DEG),
        {"A": math.hypot(*a["T"]), "B": math.hypot(*a["profile_c"]), "C": math.hypot(*a["T"]) - c.Rr, "D": c.Rb,
         "answerRoller": "B", "answerKnife": "A"}, [(229, 231)])
    p = P(18, 90, 60, 120, 90, SHM, SHM)
    c = C(p, "roller", 28, 12, 0)
    a = c.A(45 * DEG)
    add(24, "C03-P104", inputs(p, "roller", 28, 12, theta=45 * DEG),
        {"distance": math.hypot(*a["profile_c"]),
         "offStationLine": math.atan2(a["contact_g"][0], a["contact_g"][1]), "onStationLine": "no"},
        [(232, 234)])
    p = P(15, 100, 40, 120, 100, CYC, SHM)
    c = C(p, "roller", 22, 8, 0)
    add(25, "C03-P105", inputs(p, "roller", 22, 8),
        {"at50": c.A(50 * DEG)["phi"], "at25": c.A(25 * DEG)["phi"], "peaks": peaks(c)}, [(235, 239)])
    c6b = C(p, "roller", 22, 8, 6)
    add(26, "C03-P106", inputs(p, "roller", 22, 8, 6, theta=200 * DEG),
        {"sizeAt200": abs(c6b.A(200 * DEG)["phi"]), "lowDwell": abs(c6b.A(300 * DEG)["phi"]),
         "inLineAt200": abs(c.A(200 * DEG)["phi"]), "effect": "larger"}, [(240, 247)])
    p = P(22, 110, 50, 80, 120, SHM, CYC)
    c = C(p, "flat-face", 55)
    (r_, ra_), (l_, la_) = c.flat_extremes_A()
    lqc = c.least_s_plus_s2()
    add(27, "C03-P107", inputs(p, "flat-face", 55),
        {"right": r_, "left": -l_, "width": r_ - l_, "leastRadius": c.Rb + lqc[0], "leastAt": lqc[1],
         "base40": turnback(C(p, "flat-face", 40))}, [(248, 258)])
    p = P(18, 120, 30, 60, 150, SHM, SHM)
    c = C(p, "flat-face", 25)
    add(28, "C03-P108", inputs(p, "flat-face", 25, theta=150 * DEG),
        {"radiusAfter150": c.A(150 * DEG)["rho"], "turnBack": turnback(c)["intervals"],
         "baseMustExceed": -c.least_s_plus_s2()[0], "verdict": "turns-back"}, [(259, 263)])

    add(29, "Roller cam is one roller radius from the pitch curve at every degree",
        inputs(chap, "roller", 30, 10), {"largestErrorBelow_m": 1e-12}, [(267, 267)])
    add(30, "Seam: the profile at 0 and 360 degrees", inputs(chap, "roller", 30, 10, theta=[0.0, TAU]),
        {"profileAt0": pt(preset.A(0.0)["profile_c"]), "profileAt360": pt(preset.A(TAU, "before")["profile_c"])},
        [(268, 268)])
    add(31, "Dwell pressure angle with the line 5 mm either side",
        {"program": program_of(chap), "follower": "roller", "baseRadius": 0.03, "rollerRadius": 0.01, "offset": [0.005, -0.005]},
        {"lowDwell": [C(chap, "roller", 30, 10, 5).A(300 * DEG)["phi"],
                      C(chap, "roller", 30, 10, -5).A(300 * DEG)["phi"]]}, [(269, 270)])
    near = {}
    for d in (0, 120, 180, 270):
        lo = preset.A(d * DEG, "before") if d else preset.A(TAU, "before")
        hi = preset.A(d * DEG, "after")
        near[str(d)] = {"travelRateBefore": lo["sigma"], "travelRateAfter": hi["sigma"]}
    add(32, "Preset joins: travel rate on each side", inputs(chap, "roller", 30, 10), near, [(271, 274)])
    near = {}
    for d in (0, 120, 180, 270):
        lo = flat.A(d * DEG, "before") if d else flat.A(TAU, "before")
        near[str(d)] = {"radiusBefore": lo["rho"], "radiusAfter": flat.A(d * DEG)["rho"]}
    add(33, "Flat face base 30 joins: cam radius on each side", inputs(chap, "flat-face", 30), near, [(275, 278)])
    base = {"program": (SHM, SHM), "follower": "roller", "baseRadius": 0.03, "rollerRadius": 0.01, "offset": 0.0}
    uvp = (UV, SHM)

    def full(laws):
        return motion(laws, 0.02, 120, 60, 90, 90)

    cases = []
    for label, ch, drop_roller in (("preset", {}, False), ("knife edge with a roller radius", {"follower": "knife-edge"}, False),
                                   ("follower 'mushroom'", {"follower": "mushroom"}, True),
                                   ("base 4 mm", {"baseRadius": 0.004}, False), ("base 5 mm", {"baseRadius": 0.005}, False),
                                   ("base 201 mm", {"baseRadius": 0.201}, False),
                                   ("roller 0.5 mm", {"rollerRadius": 0.0005}, False), ("roller 1 mm", {"rollerRadius": 0.001}, False),
                                   ("offset 39.999 mm (prime 40)", {"offset": 0.039999}, False),
                                   ("offset 40 mm (prime 40)", {"offset": 0.04}, False), ("offset -40 mm", {"offset": -0.04}, False),
                                   ("offset NaN", {"offset": float("nan")}, False),
                                   ("roller with a uniform-velocity rise", {"program": uvp}, False)):
        raw = dict(base)
        raw.update(ch)
        if drop_roller:
            raw.pop("rollerRadius")
        show = {k: (full(v) if k == "program" else "NaN" if isinstance(v, float) and v != v else v)
                for k, v in raw.items()}
        cases.append({"label": label, "inputs": show, "code": ref.validate(raw)})
    extra = [("knife edge with a uniform-velocity rise",
              {"program": uvp, "follower": "knife-edge", "baseRadius": 0.02, "offset": 0.0}),
             ("flat face, offset 50 mm (larger than base)",
              {"program": (SHM, SHM), "follower": "flat-face", "baseRadius": 0.03, "offset": 0.05}),
             ("flat face with a uniform-velocity rise",
              {"program": uvp, "follower": "flat-face", "baseRadius": 0.03, "offset": 0.05})]
    r2 = dict(base)
    r2.pop("rollerRadius")
    extra.append(("roller without a roller radius", r2))
    for label, raw in extra:
        show = {k: (full(v) if k == "program" else v) for k, v in raw.items()}
        cases.append({"label": label, "inputs": show, "code": ref.validate(raw)})
    add(34, "Invalid and boundary inputs", {"cases": len(cases)}, {"cases": cases}, [(281, 297)], check=False)
    pe = P(100, 10, 0, 340, 10, SHM, CYC)
    ce = C(pe, "knife-edge", 5, 0, 4.9)
    ce2 = C(P(1, 340, 10, 10, 0, CYC, P345), "roller", 200, 100, 0)
    add(35, "Domain extremes", {"slow": inputs(pe, "knife-edge", 5, e=4.9),
                                "fast": inputs(P(1, 340, 10, 10, 0, CYC, P345), "roller", 200, 100)},
        {"knifeRisePeak": pk_size(ce, 0), "knifeReturnPeak": pk_size(ce, 1),
         "rollerLeastTravelRate": ce2.turnback_A()[1][0]}, [(298, 300)])
    add(36, "Drawing chord error of the preset roller cam at 1 degree", inputs(chap, "roller", 30, 10),
        {"largestError": 0.0027498502004677113 * MM}, [(55, 55)])
    c = C(chap, "roller", 30, 10, 5)
    add(37, "Frame: inversion and start height", inputs(chap, "roller", 30, 10, 5), {"startHeight": c.d}, [(6, 7)])
    add(38, "Two-method agreement and chapter digits", {}, {"chapterValuesMatched": 249, "chapterValuesChecked": 249},
        [(302, 317)])
    shape = {}
    for name, cam in (("preset", preset),
                      ("brief", C(brief, "roller", 30, 10, 0)),
                      ("P003", c3),
                      ("cycloidalKnife", C(P(20, 120, 60, 90, 90, CYC, CYC), "knife-edge", 40))):
        r, th = ref.least_convex_radius(cam)
        shape[name] = {"radius": r, "camAngle": th, "camRadiusThere": r - cam.Rr}
    add(39, "Smallest convex radius of the pitch curve",
        {"preset": inputs(chap, "roller", 30, 10), "brief": inputs(brief, "roller", 30, 10),
         "P003": inputs(p3, "roller", 25, 8, 8), "cycloidalKnife": inputs(P(20, 120, 60, 90, 90, CYC, CYC), "knife-edge", 40)},
        shape, [(318, 355)])
    add(40, "Preset roller cam at every whole degree, cam frame", inputs(chap, "roller", 30, 10),
        {"points": [pt(preset.A(d * DEG)["profile_c"]) for d in range(360)]}, [(357, 416)])
    # C03-P009: a roller's touching point from s and s' (base 35, roller 10, in line, 40 deg).
    h9, s9 = 53 * MM, 20 * MM
    n9 = math.hypot(s9, h9)
    fx, fy = 10 * MM * s9 / n9, h9 - 10 * MM * h9 / n9
    a9 = 40 * DEG
    add(41, "C03-P009: a roller's touching point in fixed and in cam axes",
        {"baseRadius": 35 * MM, "rollerRadius": 10 * MM, "offset": 0.0, "camAngle": a9, "s": 8 * MM, "slopePerRad": s9},
        {"traceHeight": h9, "touchingPointFixed": [fx, fy],
         "touchingPointCam": [fx * math.cos(a9) + fy * math.sin(a9), -fx * math.sin(a9) + fy * math.cos(a9)],
         "distanceFromCentre": math.hypot(fx, fy)}, [(442, 445)])
    return F, unchecked


def pk_size(cam, i):
    kind, a, b, law = cam.strokes()[i]
    return cam.peak_A(a, b)[0]


def main():
    LINES = run_reference()
    built, unchecked = build(LINES)
    bad = [(f["id"], miss[:5]) for f, miss in built if miss]
    if bad:
        for row in bad:
            print(row)
        raise SystemExit("values not printed on the cited lines")
    fixtures = sorted((f for f, _ in built), key=lambda f: int(f["id"].split("F")[1]))
    doc = {"topic": "C03", "model": "c03-translating-cam", "conventionId": "C-xy-ccw-v1", "units": "SI (m, rad)",
           "reference": "reference/c03_reference_output.txt", "fixtures": fixtures}
    out = os.path.join(HERE, "..", "draft", "fixtures.json")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(doc, indent=1, ensure_ascii=False, allow_nan=False) + "\n")
    print("wrote %s: %d fixtures; every expected number found on the cited lines for %d; not checked this way: %s" %
          (os.path.normpath(out), len(fixtures), len(fixtures) - len(unchecked), ", ".join(unchecked) or "none"))


if __name__ == "__main__":
    main()
