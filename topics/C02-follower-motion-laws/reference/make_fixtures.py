#!/usr/bin/env python3
"""Write draft/fixtures.json for C02 from c02_reference.py. Python standard library only.

Every expected value is computed here by the closed forms (method A) of c02_reference.py, in SI
(m, rad, s, m/s, m/s2, m/s3). Each fixture cites the lines of c02_reference_output.txt that SSOT 5.1
names for it, and the generator checks that every expected number is printed on those lines (as it
stands, or in mm, degrees or rev/min). The reference run must reproduce the committed output byte for
byte, or nothing is written. A second run gives an identical file.

Run from this folder:  py -3.11 -B make_fixtures.py
"""
import io
import json
import math
import os
import re
import sys

import c02_reference as ref

HERE = os.path.dirname(os.path.abspath(__file__))
MM, DEG, RPM, PI, TAU = ref.MM, ref.DEG, ref.RPM, ref.PI, ref.TAU
SHM, UV, UAR, CYC, P345 = ("simple-harmonic", "uniform-velocity", "uniform-acceleration", "cycloidal",
                           "polynomial-345")
EXACT = {"rtol": 1e-9, "atol": 1e-12}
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
    with open(os.path.join(HERE, "c02_reference_output.txt"), encoding="utf-8", newline="") as f:
        if f.read() != text:
            raise SystemExit("c02_reference.py no longer reproduces c02_reference_output.txt; nothing written")
    return text.split("\n")


def clean(x):
    """Rounding noise of the closed forms (for example sin pi) is written as zero."""
    return 0.0 if abs(x) < 1e-12 else x


def prog(h_mm, rise, top, ret, bottom, rise_law, return_law, w):
    return ref.P(h_mm, rise, top, ret, bottom, rise_law, return_law, w)


def params(h_mm, rise, top, ret, bottom, rise_law, return_law, w, **more):
    d = {"lift": h_mm * MM, "riseAngle": rise * DEG, "topDwell": top * DEG, "returnAngle": ret * DEG,
         "bottomDwell": bottom * DEG, "riseLaw": rise_law, "returnLaw": return_law, "camSpeed": w}
    d.update(more)
    return d


def point(p, deg, side="after"):
    s, v, a, j = p.a_rates(deg * DEG, side)
    return {"s": clean(s), "v": clean(v), "a": clean(a), "j": clean(j)}


def points(p, degs, side="after"):
    return {"%g" % d: point(p, d, side) for d in degs}


# The reference prints each class as a phrase; the fixtures carry the class names of SSOT 2.5.
CLASS = {"velocity-steps": "velocity-step", "acceleration-steps": "acceleration-step",
         "jerk-steps-by-a-finite-amount": "jerk-step", "smooth-to-third-order": "smooth", "smooth": "smooth"}


def class_name(kind):
    return CLASS[kind.split(":")[0].replace(" ", "-")]


def joins(p):
    out = []
    for jn in p.joins():
        before, after, steps, kind = ref.classify(p, jn)
        out.append({"angle": clean(jn), "class": class_name(kind),
                    "dv": clean(steps[0]), "da": clean(steps[1]), "dj": clean(steps[2])})
    return out


def peaks(p):
    return [{"stroke": kind, "law": law, "duration": T, "velocity": pv, "acceleration": pa, "jerk": pj}
            for kind, law, T, pv, pa, pj in ref.peaks_of(p)]


def no_jerk(rows):
    """For cases whose cited lines print only the velocity and acceleration peaks."""
    return [{k: v for k, v in row.items() if k != "jerk"} for row in rows]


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
    """Is the value on the cited lines, as it stands or converted to mm, degrees or rev/min?"""
    for c in (value, value / MM, value / DEG, value / RPM):
        for x in pool:
            if math.isclose(c, x, rel_tol=1e-9, abs_tol=1e-9) or math.isclose(abs(c), abs(x), rel_tol=1e-9):
                return True
    return False


def build(LINES):
    F, unchecked = [], []

    def add(n, title, inputs, expected, lines, tolerance=EXACT, check=True):
        cited = []
        for a, b in lines:
            cited.extend(LINES[a - 1:b])
        pool = [float(m) for line in cited for m in NUMBER.findall(line)]
        missing = [v for v in numbers(expected) if abs(v) >= 1e-12 and not printed(v, pool)] if check else []
        if not check:
            unchecked.append("C02-F%d" % n)
        F.append(({"id": "C02-F%d" % n, "title": title, "inputs": inputs, "expected": expected,
                   "tolerance": tolerance,
                   "source": ["c02 L%d" % a if a == b else "c02 L%d-L%d" % (a, b) for a, b in lines],
                   "checkedOnCitedLines": check}, missing))

    w200 = 200 * RPM
    preset = prog(20, 120, 60, 90, 90, SHM, SHM, w200)
    pp = params(20, 120, 60, 90, 90, SHM, SHM, w200)

    # F0 starter
    p = prog(20, 180, 0, 180, 0, SHM, SHM, 10.0)
    add(0, "Starter hand-check: simple harmonic, u = 0.5", params(20, 180, 0, 180, 0, SHM, SHM, 10.0, theta=PI / 2),
        point(p, 90), [(257, 259)])
    # F1 to F5 unit laws
    add(1, "The five unit laws at u = 0, 1/4, 1/2, 3/4, 1", {"u": [0.0, 0.25, 0.5, 0.75, 1.0]},
        {k: [[clean(x) for x in ref.a_law(k, u)] for u in (0.0, 0.25, 0.5, 0.75, 1.0)] for k in ref.LAW_KEYS},
        [(4, 29)])
    add(2, "Uniform acceleration at u = 1/2, before and after", {"u": 0.5, "law": UAR},
        {"before": list(ref.a_law(UAR, 0.5, "before")), "after": list(ref.a_law(UAR, 0.5, "after"))}, [(30, 30)])
    add(3, "End values of the five laws", {},
        {k: {"u0": list(ref.END[k][0]), "u1": list(ref.END[k][1])} for k in ref.LAW_KEYS}, [(31, 36)])
    add(4, "Shape factors (largest |f'|, |f''|, finite |f'''|)", {},
        {k: list(ref.PEAK[k]) for k in ref.LAW_KEYS}, [(37, 43)])
    add(5, "Symmetry f(u) + f(1 - u) = 1, f' even, f'' odd about 1/2", {"points": 101},
        {"largestDepartureBelow": 1e-12}, [(44, 49)])
    # F6 to F13 preset
    T_rise, T_ret = 120 * DEG / w200, 90 * DEG / w200
    add(6, "Preset times and stroke scales", pp,
        {"camSpeed": w200, "turnTime": TAU / w200, "riseTime": T_rise, "topDwellTime": 60 * DEG / w200,
         "returnTime": T_ret, "bottomDwellTime": 90 * DEG / w200,
         "riseScales": [0.02 / T_rise, 0.02 / T_rise ** 2, 0.02 / T_rise ** 3],
         "returnScales": [0.02 / T_ret, 0.02 / T_ret ** 2, 0.02 / T_ret ** 3]}, [(52, 58)])
    degs = list(range(0, 360, 30)) + [52.5, 225]
    add(7, "Preset values every 30 degrees and at 52.5 and 225", dict(pp, theta=[d * DEG for d in degs]),
        points(preset, degs), [(59, 75)])
    add(8, "Preset joins", pp, {"joins": joins(preset), "runStatus": "event-limited"}, [(76, 84)])
    add(9, "Preset stroke peaks", pp, {"peaks": peaks(preset)}, [(85, 87), (260, 260)])
    fast = prog(20, 120, 60, 90, 90, SHM, SHM, 400 * RPM)
    r1, r2 = preset.a_rates(30 * DEG), fast.a_rates(30 * DEG)
    add(10, "Preset at 400 rev/min, 30 degrees: ratios to 200 rev/min",
        dict(params(20, 120, 60, 90, 90, SHM, SHM, 400 * RPM), theta=30 * DEG),
        {"s": r2[0], "velocityRatio": r2[1] / r1[1], "accelerationRatio": r2[2] / r1[2],
         "jerkRatio": r2[3] / r1[3]}, [(88, 89)])
    add(11, "Preset: largest error of straight lines between 1-degree samples", dict(pp, step=DEG),
        {"s": 0.00152281646843333 * MM, "v": 6.378758706654386e-05, "a": 0.002671928198918039,
         "j": 0.11192146667531233}, [(90, 94)])
    rise_cases = {}
    for k in ref.LAW_KEYS:
        p = prog(20, 120, 60, 90, 90, k, SHM, w200)
        rise_cases[k] = {"peaks": peaks(p), "at": points(p, (30, 60, 90)), "joins": joins(p)}
    rise_cases[UAR]["before60"] = point(prog(20, 120, 60, 90, 90, UAR, SHM, w200), 60, "before")
    add(12, "Preset with each law on the rise (return simple harmonic)", pp, rise_cases, [(52, 58), (96, 138)])
    both = {}
    for k in ref.LAW_KEYS:
        both[k] = peaks(prog(20, 120, 60, 90, 90, k, k, w200))[1]
    add(13, "Chapter program with each law on both strokes: return peaks", pp, both, [(52, 58), (139, 144)])

    # F14 to F21 solved problems
    w = 240 * RPM
    p = prog(30, 150, 30, 90, 90, SHM, SHM, w)
    add(14, "C02-P001", params(30, 150, 30, 90, 90, SHM, SHM, w, theta=50 * DEG),
        {"camSpeed": w, "riseTime": 150 * DEG / w, "at50": point(p, 50), "peaks": no_jerk(peaks(p))[0]},
        [(147, 149)])
    p = prog(36, 90, 90, 90, 90, UAR, UAR, 15.0)
    add(15, "C02-P002", params(36, 90, 90, 90, 90, UAR, UAR, 15.0, theta=[30 * DEG, 45 * DEG, 60 * DEG]),
        {"riseTime": 90 * DEG / 15.0, "at30": point(p, 30), "at60": point(p, 60),
         "at45before": point(p, 45, "before"), "at45after": point(p, 45)}, [(150, 155)])
    w = 300 * RPM
    p = prog(25, 100, 80, 100, 80, CYC, CYC, w)
    add(16, "C02-P003", params(25, 100, 80, 100, 80, CYC, CYC, w, theta=[25 * DEG, 50 * DEG]),
        {"camSpeed": w, "riseTime": 100 * DEG / w, "at25": point(p, 25), "at50": point(p, 50),
         "peaks": peaks(p)[0]}, [(156, 159)])
    p = prog(16, 90, 45, 135, 90, SHM, UAR, 12.0)
    add(17, "C02-P004", params(16, 90, 45, 135, 90, SHM, UAR, 12.0, theta=[d * DEG for d in (60, 120, 180, 240)]),
        {"times": [90 * DEG / 12, 45 * DEG / 12, 135 * DEG / 12, 90 * DEG / 12],
         "at": points(p, (60, 120, 180, 240)), "peaks": no_jerk(peaks(p))}, [(160, 166)])
    add(18, "C02-P005: preset joins, then cycloidal on both strokes", pp,
        {"simpleHarmonic": joins(preset), "cycloidal": joins(prog(20, 120, 60, 90, 90, CYC, CYC, w200))},
        [(167, 175)])
    p = prog(12, 80, 0, 120, 160, UAR, CYC, 20.0)
    add(19, "C02-P006: a stroke meeting a stroke", params(12, 80, 0, 120, 160, UAR, CYC, 20.0),
        {"joins": joins(p), "velocityAt40": point(p, 40)["v"]}, [(176, 184)])
    rank = {k: peaks(prog(20, 120, 0, 120, 120, k, k, w200))[0] for k in ref.LAW_KEYS[:4]}
    add(20, "C02-P007: four laws, 20 mm in 120 degrees at 200 rev/min",
        {"lift": 0.02, "strokeAngle": 120 * DEG, "camSpeed": w200}, rank, [(185, 189)])
    w = 500 * RPM
    rank = {k: peaks(prog(12, 60, 0, 60, 240, k, k, w))[0] for k in ref.LAW_KEYS[:4]}
    rank["cycloidalAt250"] = peaks(prog(12, 60, 0, 60, 240, CYC, CYC, 250 * RPM))[0]["acceleration"]
    add(21, "C02-P008: four laws, 12 mm in 60 degrees at 500 rev/min",
        {"lift": 0.012, "strokeAngle": 60 * DEG, "camSpeed": w}, rank, [(190, 195)])

    # F22 to F29 assessment items (answers to the items; learner tolerances of SSOT 3.6)
    w = 180 * RPM
    add(22, "C02-P101", params(24, 150, 30, 120, 60, SHM, SHM, w),
        {"riseTime": 150 * DEG / w, "returnTime": 120 * DEG / w, "lowestAgainAt": 300 * DEG},
        [(198, 201)], {"time_atol_s": 0.0002, "angle_atol_deg": 0.5, "rtol": 0.01})
    add(23, "C02-P102", {"riseAngle": 90 * DEG, "riseTime": 0.05},
        {"camSpeed": 90 * DEG / 0.05, "dwell45Time": 45 * DEG / (90 * DEG / 0.05)}, [(202, 204)],
        {"speed_atol_rpm": 0.5, "time_atol_s": 0.0002, "rtol": 0.01})
    p = prog(22, 120, 80, 100, 60, CYC, SHM, 150 * RPM)
    add(24, "C02-P103", params(22, 120, 80, 100, 60, CYC, SHM, 150 * RPM, theta=240 * DEG),
        {"at240": {k: point(p, 240)[k] for k in ("s", "v", "a")},
         "returnPeaks": [peaks(p)[1]["velocity"], peaks(p)[1]["acceleration"]]}, [(205, 209)],
        {"s_atol_mm": 0.02, "v_atol": 0.002, "a_atol": 0.02, "rtol": 0.01})
    p = prog(28, 140, 40, 140, 40, UAR, UAR, 250 * RPM)
    pk = peaks(p)[0]
    add(25, "C02-P104", params(28, 140, 40, 140, 40, UAR, UAR, 250 * RPM, theta=105 * DEG),
        {"duration": pk["duration"], "largestVelocity": pk["velocity"], "atAngle": 70 * DEG,
         "largestAcceleration": pk["acceleration"], "sAt105": point(p, 105)["s"]}, [(210, 215)],
        {"s_atol_mm": 0.02, "v_atol": 0.002, "a_atol": 0.02, "angle_atol_deg": 0.5, "rtol": 0.01})
    p = prog(18, 100, 60, 120, 80, CYC, SHM, 240 * RPM)
    add(26, "C02-P105", params(18, 100, 60, 120, 80, CYC, SHM, 240 * RPM),
        {"joins": joins(p), "insideStrokes": [50 * DEG, 220 * DEG]}, [(216, 223)],
        {"a_atol": 0.02, "rtol": 0.01})
    p = prog(20, 60, 120, 120, 60, UV, SHM, 150 * RPM)
    add(27, "C02-P106", params(20, 60, 120, 120, 60, UV, SHM, 150 * RPM),
        {"joinsUVStroke": joins(p)[:2]}, [(224, 227)], {"v_atol": 0.002, "rtol": 0.01})
    w = 400 * RPM
    four = {k: peaks(prog(15, 75, 0, 75, 210, k, k, w))[0]["acceleration"] for k in (UAR, SHM, CYC)}
    add(28, "C02-P107", {"lift": 0.015, "strokeAngle": 75 * DEG, "camSpeed": w},
        {"duration": 75 * DEG / w, "largestAcceleration": four}, [(228, 233)],
        {"a_atol": 0.02, "rtol": 0.01})
    w = 300 * RPM
    aA, aB = PI ** 2 / 2 * 0.02 / (90 * DEG / w) ** 2, TAU * 0.02 / (120 * DEG / w) ** 2
    add(29, "C02-P108", {"lift": 0.02, "camSpeed": w, "designA": {"law": SHM, "angle": 90 * DEG},
                         "designB": {"law": CYC, "angle": 120 * DEG}},
        {"a": aA, "b": aB, "bAt450": aB * 2.25}, [(234, 237)], {"a_atol": 0.02, "rtol": 0.01})

    # F30 to F35 properties and boundaries
    pr = prog(20, 90, 90, 90, 90, CYC, CYC, 20.0)
    add(30, "A return is the rise turned over", params(20, 90, 90, 90, 90, CYC, CYC, 20.0, angles=91),
        {"relation": "s_r = h - s, v_r = -v, a_r = -a", "largestDepartureBelow": 1e-9}, [(241, 241)])
    add(31, "Simple harmonic half turns equal C01's flat face on R 40, q 10 mm",
        params(20, 180, 0, 180, 0, SHM, SHM, 10.0),
        {"largestDifferenceBelow_m": 1e-12, "joinClass": "smooth"}, [(242, 244)])
    meet = []
    for rise, ret, law in ((120, 120, SHM), (120, 90, SHM), (120, 90, UV)):
        p = prog(20, rise, 0, ret, 360 - rise - ret, law, law, w200)
        before, after, steps, kind = ref.classify(p, rise * DEG)
        meet.append({"rise": rise * DEG, "return": ret * DEG, "law": law,
                     "class": class_name(kind), "da": clean(steps[1]), "dv": clean(steps[0])})
    add(32, "A stroke meeting a stroke", {"lift": 0.02, "camSpeed": w200}, {"cases": meet}, [(245, 247)])
    p = prog(20, 180, 60, 120, 0, CYC, SHM, w200)
    before, after, steps, kind = ref.classify(p, 0.0)
    add(33, "The seam as a join", params(20, 180, 60, 120, 0, CYC, SHM, w200, theta=0.0),
        {"aBefore": before[2], "aAfter": clean(after[2]), "class": class_name(kind)},
        [(248, 248)])
    add(34, "Preset at 0 and at 2 pi", dict(pp, theta=[0.0, TAU]),
        {"both": point(preset, 0)}, [(249, 249)])
    eps = 1e-9
    near = {}
    for d in (0, 120, 180, 270):
        lo = preset.a_rates(d * DEG - eps if d else TAU - eps)
        hi = preset.a_rates(d * DEG + eps)
        near[str(d)] = {"minus": [clean(lo[1]), clean(lo[2])], "plus": [clean(hi[1]), clean(hi[2])],
                        "atJoin": False}
    add(35, "Preset 1e-9 rad either side of each join", dict(pp, offset=eps), near, [(250, 254)])

    # F36, F37 invalid input
    base = params(20, 120, 60, 90, 90, SHM, SHM, w200)

    def var(**kw):
        d = dict(base)
        for k, v in kw.items():
            if v is None:
                d.pop(k)
            else:
                d[k] = v
        return d

    raws = [var(), var(bottomDwell=80 * DEG), var(bottomDwell=90 * DEG + 2e-9), var(bottomDwell=90 * DEG + 5e-10),
            var(riseAngle=9 * DEG, topDwell=171 * DEG), var(riseAngle=10 * DEG, topDwell=170 * DEG),
            var(riseAngle=19 * DEG, topDwell=0.0, returnAngle=341 * DEG, bottomDwell=0.0),
            var(topDwell=-10 * DEG, bottomDwell=160 * DEG),
            var(riseAngle=PI, topDwell=0.0, returnAngle=PI, bottomDwell=0.0), var(lift=0.0), var(lift=0.001),
            var(lift=0.1001), var(camSpeed=0.0), var(camSpeed=-20.9), var(camSpeed=200.0), var(camSpeed=200.5),
            var(riseLaw="parabolic"), var(lift=float("nan")), var(camSpeed=float("inf")), dict(base, offset=0.0),
            var(camSpeed=None)]
    cases = []
    for raw in raws:
        show = {k: ("NaN" if v != v else "Infinity" if v == float("inf") else v) if isinstance(v, float) else v
                for k, v in raw.items()}
        cases.append({"inputs": show, "code": ref.validate(raw)})
    add(36, "Invalid and boundary inputs", {"cases": len(cases)}, {"cases": cases}, [(262, 283)], check=False)
    queries = []
    for label, th in (("-0.1", -0.1), ("0", 0.0), ("2pi", TAU), ("2pi+1e-9", TAU + 1e-9), ("7", 7.0),
                      ("NaN", float("nan"))):
        queries.append({"theta": label, "status": "valid" if ref.query_ok(th) else "unsupported",
                        "reason": None if ref.query_ok(th) else "angle-out-of-range"})
    add(37, "Query domain", {}, {"queries": queries}, [(284, 289)])
    # F38 extremes, F39 shape
    lo = prog(20, 10, 0, 340, 10, SHM, UV, 0.1)
    hi = prog(100, 340, 10, 10, 0, CYC, P345, 200.0)
    add(38, "Domain extremes", {"slow": params(20, 10, 0, 340, 10, SHM, UV, 0.1),
                                "fast": params(100, 340, 10, 10, 0, CYC, P345, 200.0)},
        {"slowRiseAcceleration": peaks(lo)[0]["acceleration"], "slowReturnVelocity": peaks(lo)[1]["velocity"],
         "fastReturnAcceleration": peaks(hi)[1]["acceleration"], "fastReturnJerk": peaks(hi)[1]["jerk"]},
        [(290, 291)])
    shape = {}
    for d in (30, 60, 200, 225):
        shape[str(d)] = [clean(x / preset.h) for x in preset.a_at(d * DEG)]
    add(39, "Preset output shape: s/h, s'/h, s''/h, s'''/h", dict(pp, theta=[d * DEG for d in (30, 60, 200, 225)]),
        shape, [(317, 321)])
    return F, unchecked


def main():
    LINES = run_reference()
    built, unchecked = build(LINES)
    bad = [(f["id"], miss[:4]) for f, miss in built if miss]
    if bad:
        raise SystemExit("values not printed on the cited lines: %r" % bad)
    fixtures = sorted((f for f, _ in built), key=lambda f: int(f["id"].split("F")[1]))
    doc = {"topic": "C02", "model": "c02-motion-program", "conventionId": "C-xy-ccw-v1", "units": "SI (m, rad, s)",
           "reference": "reference/c02_reference_output.txt", "fixtures": fixtures}
    out = os.path.join(HERE, "..", "draft", "fixtures.json")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(doc, indent=1, ensure_ascii=False, allow_nan=False) + "\n")
    print("wrote %s: %d fixtures; every expected number found on the cited lines for %d; not checked this way: %s" %
          (os.path.normpath(out), len(fixtures), len(fixtures) - len(unchecked), ", ".join(unchecked) or "none"))


if __name__ == "__main__":
    main()
