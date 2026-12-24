#!/usr/bin/env python3
"""Write draft/fixtures.json for C05 from c05_reference.py. Python standard library only.

Every expected value is computed here by the closed forms (method A) of c05_reference.py, in SI
(m, rad). Each fixture cites the lines of c05_reference_output.txt that SSOT 5.1 names for it, and the
generator checks that every expected number is printed on those lines (as it stands, or in mm or
degrees), except where the fixture is listed as not checked that way. The reference run must reproduce
the committed output byte for byte, or nothing is written. A second run gives an identical file.

Run from this folder:  py -3.11 -B make_fixtures.py     (about a minute)
"""
import io
import json
import math
import os
import re
import sys

import c05_reference as ref

HERE = os.path.dirname(os.path.abspath(__file__))
MM, DEG, TAU = ref.MM, ref.DEG, ref.TAU
EXACT = {"rtol": 1e-9, "atolLength_m": 1e-9 * 0.07, "atolAngle_rad": 1e-9}
SEARCH = {"rtol": 1e-7, "atolAngle_rad": 1e-9, "wholeUnit": "exact"}
NUMBER = re.compile(r"-?\d+(?:\.\d+)?(?:[eE]-?\d+)?")
Tr, Sw, Program = ref.Tr, ref.Sw, ref.Program
BRIEF, CHAPTER, chapter_like = ref.BRIEF, ref.CHAPTER, ref.chapter_like
LIMIT = 30 * DEG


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
    with open(os.path.join(HERE, "c05_reference_output.txt"), encoding="utf-8", newline="") as f:
        if f.read() != text:
            raise SystemExit("c05_reference.py no longer reproduces c05_reference_output.txt; nothing written")
    return text.split("\n")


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


def clean(x):
    return 0.0 if abs(x) < 1e-12 else x


def inp(prog, Rb, Rr, e=0.0, **extra):
    """Translating case: prog is a ref.Program; Rb, Rr, e in mm."""
    seg = {k: ((b - a), law) for k, a, b, law in prog.seg}
    d = {"camModel": "c03-translating-cam", "lift_m": prog.amp,
         "rise_rad": seg.get("rise", (0.0, None))[0], "topDwell_rad": seg.get("top", (0.0, None))[0],
         "return_rad": seg.get("return", (0.0, None))[0], "bottomDwell_rad": seg.get("bottom", (0.0, None))[0],
         "riseLaw": prog.laws[0], "returnLaw": prog.laws[1],
         "baseRadius_m": Rb * MM, "rollerRadius_m": Rr * MM, "offset_m": e * MM}
    d.update(extra)
    return d


def tr(prog, Rb, Rr, e=0.0):
    return Tr(prog, Rb * MM, Rr * MM, e * MM)


def pk(t):
    p = t.peaks_A()
    return {k: {"pressureAngle_rad": p[k][0], "camAngle_rad": p[k][1]} for k in ("rise", "return")}


def pr_both(t):
    p = t.peaks_A()
    return [p["rise"][0], p["return"][0]]


def rho(t):
    return t.min_rho_A()[1]


TITLES = {}


def build(LINES):
    built = []

    def add(fid, inputs, expected, lines, check=True, tol=None, note=None):
        pool = []
        for a, b in lines:
            for i in range(a, b + 1):
                pool.extend(float(m) for m in NUMBER.findall(LINES[i - 1]))
        miss = [v for v in numbers(expected) if not printed(v, pool)] if check else []
        f = {"id": "C05-F%d" % fid, "title": TITLES["C05-F%d" % fid], "inputs": inputs, "expected": expected, "tolerance": tol or EXACT,
             "source": ["c05 L%d" % a if a == b else "c05 L%d-L%d" % (a, b) for a, b in lines],
             "checkedOnCitedLines": check}
        if note:
            f["note"] = note
        built.append((f, miss))

    brief = inp(BRIEF, 30, 10, limit_rad=LIMIT)
    t = tr(BRIEF, 30, 10)

    add(0, {"pitchCircleRadius_m": 0.04, "rollerRadius_m": 0.005},
        {"pitchCurvature_per_m": 25.0, "camRadius_m": 0.035, "camCurvature_per_m": 28.571428571428573}, [(4, 7)],
        note="the starter's 25 per m is the pitch circle's curvature (SSOT C05-R1)")

    stations = []
    for d in list(range(0, 360, 30)):
        q = t.A(d * DEG)
        stations.append({"camAngle_rad": d * DEG, "displacement_m": clean(q["s"]), "slope_m_per_rad": clean(q["s1"]),
                         "radius_m": q["r"], "pressureAngle_rad": clean(q["phi"]), "pitchCurveRadius_m": 1 / q["kappa"]})
    add(1, brief, {"stations": stations}, [(12, 23)])

    add(2, brief, {"peaks": pk(t), "riseMeetsLimit": True, "returnMeetsLimit": False}, [(24, 26)])

    th, r = t.min_rho_A()
    _, _, kmin = t.scan_A("kappa", -1.0)
    add(3, brief, {"leastPitchCurveRadius_m": r, "camAngle_rad": th, "camRadiusThere_m": r - 10 * MM,
                   "leastCurvature_per_m": kmin, "leastTravelRate_m": t.min_sigma_A()[1], "verdict": "follows"},
        [(27, 29)])

    add(4, brief, {"sweep": [dict(zip(("baseRadius_m", "rise_rad", "return_rad"), [b * MM] + pr_both(tr(BRIEF, b, 10))))
                             for b in (20, 30, 40, 50, 60)]}, [(32, 36)])

    st, need, cr, npts = ref.grid_search(lambda Rb: LIMIT - ref.phi_all(Tr(BRIEF, Rb, 10 * MM)), 5 * MM, 200 * MM, MM)
    add(5, inp(BRIEF, 30, 10, limit_rad=LIMIT, change="base-radius", searchFrom_m=0.005, searchTo_m=0.2),
        {"state": st, "value_m": need, "leastWholeMillimetre": math.ceil(need / MM - 1e-9), "gridPoints": npts,
         "crossings": cr}, [(37, 37)], tol=SEARCH)

    e_need = ref.bisect(lambda e: LIMIT - ref.phi_ret(Tr(BRIEF, 30 * MM, 10 * MM, e)), -8 * MM, 0.0)
    e_bal = ref.bisect(lambda e: ref.phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e))
                       - ref.phi_ret(Tr(BRIEF, 30 * MM, 10 * MM, e)), -8 * MM, 0.0)
    add(6, inp(BRIEF, 30, 10, limit_rad=LIMIT, change="offset"),
        {"offset_m": e_need, "riseThen_rad": ref.phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e_need)),
         "equalStrokes": {"offset_m": e_bal, "pressureAngle_rad": ref.phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e_bal))},
         "sweep": [dict(zip(("offset_m", "rise_rad", "return_rad"), [e * MM] + pr_both(tr(BRIEF, 30, 10, e))))
                   for e in (-15, -10, -5, 5, 10)]}, [(38, 44)], tol=SEARCH)

    b_need = ref.bisect(lambda b: LIMIT - ref.phi_ret(Tr(chapter_like(b), 30 * MM, 10 * MM)), 40.0, 170.0)
    add(7, inp(BRIEF, 30, 10, limit_rad=LIMIT, change="stroke-angle"),
        {"returnAngle_rad": b_need * DEG, "bottomDwell_rad": (180 - b_need) * DEG}, [(45, 45)], tol=SEARCH)

    rows = []
    for law in ("SHM", "P345", "CYC", "PAR"):
        tt = tr(chapter_like(60, law), 30, 10)
        rows.append({"returnLaw": law, "largestReturn_rad": ref.phi_ret(tt), "leastPitchCurveRadius_m": rho(tt)})
    add(8, inp(BRIEF, 30, 10, change="law"), {"byLaw": rows}, [(47, 51)],
        note="PAR is uniform acceleration; uniform velocity is not offered with a roller")

    rows = []
    for rr in (5, 10, 12, 13, 15, 20, 30):
        tt = tr(BRIEF, 30, rr)
        r = rho(tt)
        rows.append({"rollerRadius_m": rr * MM, "largestReturn_rad": ref.phi_ret(tt), "leastPitchCurveRadius_m": r,
                     "camRadiusThere_m": r - rr * MM})
    st, rr_need, cr, npts = ref.grid_search(lambda Rr: LIMIT - ref.phi_ret(Tr(BRIEF, 30 * MM, Rr)), MM, 100 * MM, MM)
    tt = Tr(BRIEF, 30 * MM, rr_need)
    add(9, inp(BRIEF, 30, 10, limit_rad=LIMIT, change="roller-radius"),
        {"sweep": rows, "state": st, "leastRollerRadius_m": rr_need, "camRadiusThere_m": rho(tt) - rr_need},
        [(54, 61)], tol=SEARCH)

    rows = []
    for b in (90, 60, 45, 40, 35, 30):
        tt = tr(chapter_like(b), 30, 10)
        r = rho(tt)
        rows.append({"returnAngle_rad": b * DEG, "leastPitchCurveRadius_m": r, "camRadiusThere_m": r - 10 * MM,
                     "verdict": tt.verdict()})
    add(10, inp(BRIEF, 30, 10), {"sweep": rows}, [(65, 70)])

    bcut = ref.bisect(lambda b: Tr(chapter_like(b), 30 * MM, 10 * MM).min_rho_A()[1] - 10 * MM, 20.0, 60.0)
    add(11, inp(BRIEF, 30, 10), {"pointedReturnAngle_rad": bcut * DEG, "verdict": "sharp-point"}, [(71, 71)],
        tol=SEARCH)

    rows = []
    for b in (90, 60, 45, 30):
        s2 = -(20 * MM / 2) * (math.pi / (b * DEG)) ** 2
        rows.append({"returnAngle_rad": b * DEG, "secondDerivative_m_per_rad2": s2,
                     "noseRadius_m": (60 * MM) ** 2 / (60 * MM - s2)})
    add(12, {"primeRadiusPlusLift_m": 0.06, "lift_m": 0.02}, {"rows": rows}, [(73, 76)])

    rows = []
    for rr in (5, 10, 15, 20, 30):
        r = rho(tr(BRIEF, 30, rr))
        rows.append({"rollerRadius_m": rr * MM, "leastPitchCurveRadius_m": r, "camRadiusThere_m": r - rr * MM})
    add(13, inp(BRIEF, 30, 10), {"rows": rows}, [(78, 82)])

    tf = Tr(BRIEF, 30 * MM, 0.0)
    th, _, v = tf.scan_A("flat", -1.0)
    s1max, s1min = tf.scan_A("s1", 1.0)[2], tf.scan_A("s1", -1.0)[2]
    lim = -(v - 30 * MM)
    neg = [i / 100 for i in range(36000) if tf.A(i / 100 * DEG)["flat"] < 0]
    add(14, inp(BRIEF, 30, 0, follower="flat-face"),
        {"faceRight_m": s1max, "faceLeft_m": -s1min, "faceWidthAtLeast_m": s1max - s1min, "leastRbPlusSPlusS2_m": v,
         "camAngle_rad": th, "baseRadiusMustExceed_m": lim, "negativeFrom_rad": neg[0] * DEG,
         "negativeTo_rad": neg[-1] * DEG}, [(83, 84)])

    tc = Tr(CHAPTER, 30 * MM, 0.0)
    v2 = tc.scan_A("flat", -1.0)[2]
    add(15, inp(CHAPTER, 30, 0, follower="flat-face"),
        {"leastRbPlusSPlusS2_m": v2, "baseRadiusMustExceed_m": -(v2 - 30 * MM),
         "faceWidthAtLeast_m": tc.scan_A("s1", 1.0)[2] - tc.scan_A("s1", -1.0)[2]}, [(85, 85)])

    T, h = 0.1, 20 * MM
    rows = []
    for law in ("SHM", "PAR", "CYC", "P345"):
        cv, ca, cj = ref.PEAK[law]
        tt = Tr(Program(h, 120, 60, 90, 90, law, law), 30 * MM, 10 * MM)
        rows.append({"law": law, "peakVelocity_m_per_s": cv * h / T, "peakAcceleration_m_per_s2": ca * h / T ** 2,
                     "peakFiniteJerk_m_per_s3": cj * h / T ** 3,
                     "stepInAcceleration_m_per_s2": abs(ref.law_A(law, 0.0)[2]) * h / T ** 2,
                     "largestRise_rad": ref.phi_rise(tt), "leastPitchCurveRadius_m": rho(tt),
                     "leastPitchCurveRadiusOnRise_m": ref.rise_min_rho(tt)[0]})
    add(16, inp(CHAPTER, 30, 10, strokeTime_s=T), {"byLaw": rows}, [(90, 93), (234, 235), (247, 250)],
        note="leastPitchCurveRadius_m is over the whole program (law on both strokes, 90 deg return), where it is on "
             "the return; leastPitchCurveRadiusOnRise_m is on the rise alone")

    T4, h4 = 80 * DEG / 25.0, 18 * MM
    rows = []
    for law in ("SHM", "CYC", "P345"):
        cv, ca, cj = ref.PEAK[law]
        rows.append({"law": law, "peakVelocity_m_per_s": cv * h4 / T4, "peakAcceleration_m_per_s2": ca * h4 / T4 ** 2,
                     "peakFiniteJerk_m_per_s3": cj * h4 / T4 ** 3,
                     "stepInAcceleration_m_per_s2": abs(ref.law_A(law, 0.0)[2]) * h4 / T4 ** 2})
    add(17, {"lift_m": h4, "strokeAngle_rad": 80 * DEG, "camSpeed_rad_per_s": 25.0}, {"strokeTime_s": T4, "byLaw": rows},
        [(94, 97)])

    m3 = Program(25 * MM, 100, 40, 120, 100, "CYC", "CYC")
    t3 = tr(m3, 28, 9)
    p3 = t3.peaks_A()
    st, need3, cr, _ = ref.grid_search(lambda Rb: LIMIT - ref.phi_all(Tr(m3, Rb, 9 * MM)), 5 * MM, 200 * MM, MM)
    th, r = t3.min_rho_A()
    add(18, inp(m3, 28, 9, limit_rad=LIMIT),
        {"rise_rad": p3["rise"][0], "riseCamAngle_rad": p3["rise"][1], "return_rad": p3["return"][0],
         "leastBaseRadius_m": need3, "leastWholeMillimetre": math.ceil(need3 / MM - 1e-9),
         "returnAtThatBase_rad": ref.phi_ret(Tr(m3, need3, 9 * MM)), "leastPitchCurveRadius_m": r,
         "camAngle_rad": th, "verdict": "follows"}, [(100, 105)], tol=SEARCH)

    m5 = chapter_like(30)
    t5 = tr(m5, 30, 10)
    s2 = m5.at(180 * DEG)[2]
    Rr = 10 * MM
    rn = (Rr + math.sqrt(Rr * Rr - 4 * Rr * s2)) / 2
    st, cut, cr, _ = ref.grid_search(lambda Rb: Tr(m5, Rb, Rr).min_sigma_A()[1], 5 * MM, 200 * MM, MM)
    st2, lim5, cr2, _ = ref.grid_search(lambda Rb: LIMIT - ref.phi_all(Tr(m5, Rb, Rr)), 5 * MM, 200 * MM, MM)
    sweep = []
    for rb in (35, 36):
        sweep.append({"baseRadius_m": rb * MM, "verdict": tr(m5, rb, 10).verdict()})
    add(19, inp(m5, 30, 10, limit_rad=LIMIT),
        {"atBase30": {"leastPitchCurveRadius_m": rho(t5), "largestReturn_rad": ref.phi_ret(t5),
                      "verdict": t5.verdict()},
         "noseQuadraticBase_m": rn - 30 * MM, "leastBaseNoUndercut_m": cut, "leastBaseForLimit_m": lim5,
         "leastWholeMillimetre": math.ceil(max(cut, lim5) / MM - 1e-9), "sweep": sweep}, [(106, 116)], tol=SEARCH)

    pts = t5.polygon()
    offs = []
    for dg in (179.7, 180.3, 181.0, 182.0, 185.0):
        offs.append({"camAngle_rad": dg * DEG, "heldAbove_m": t5.drop(pts, dg * DEG) - (t5.d + m5.at(dg * DEG)[0])})
    tb = Tr(m5, cut, Rr)
    ptb = tb.polygon()
    wb = max(abs(tb.drop(ptb, (i * 7.3 + 1.1) * DEG) - (tb.d + m5.at((i * 7.3 + 1.1) * DEG)[0])) for i in range(49))
    add(20, inp(m5, 30, 10), {"atBase30": offs, "largestAtLeastBase_m": wb}, [(117, 118)],
        tol={"rtol": 1e-6, "atolDropTest_m": 1e-9}, note="drop test on a polygon of the finished cam")

    m6 = Program(25 * MM, 100, 40, 50, 170, "CYC", "CYC")
    t6 = tr(m6, 28, 9)
    p6 = t6.peaks_A()
    th, r = t6.min_rho_A()
    st, cut6, cr, _ = ref.grid_search(lambda Rb: Tr(m6, Rb, 9 * MM).min_sigma_A()[1], 5 * MM, 200 * MM, MM)
    st2, lim6, cr2, _ = ref.grid_search(lambda Rb: LIMIT - ref.phi_all(Tr(m6, Rb, 9 * MM)), 5 * MM, 200 * MM, MM)
    whole = math.ceil(max(cut6, lim6) / MM - 1e-9)
    p6b = tr(m6, whole, 9).peaks_A()
    add(21, inp(m6, 28, 9, limit_rad=LIMIT),
        {"atBase28": {"return_rad": p6["return"][0], "returnCamAngle_rad": p6["return"][1],
                      "leastPitchCurveRadius_m": r, "camAngle_rad": th, "verdict": t6.verdict()},
         "leastBaseNoUndercut_m": cut6, "leastBaseForLimit_m": lim6, "leastWholeMillimetre": whole,
         "atWhole": {"rise_rad": p6b["rise"][0], "return_rad": p6b["return"][0]}}, [(119, 126)], tol=SEARCH)

    def swing(ret, rb, c):
        prog = Program(15 * DEG, 120, 60, ret, 180 - ret)
        s = Sw(prog, c * MM, 75 * MM, rb * MM, 10 * MM)
        p = s.peaks_A()
        th, r = s.min_rho_A()
        return {"returnAngle_rad": ret * DEG, "baseRadius_m": rb * MM, "pivotDistance_m": c * MM,
                "largestRise_rad": p["rise"][0], "largestReturn_rad": p["return"][0],
                "returnCamAngle_rad": p["return"][1], "leastPitchCurveRadius_m": r}

    swing_inputs = {"camModel": "c04-swinging-roller-cam", "swing_rad": 15 * DEG, "armLength_m": 0.075,
                    "rollerRadius_m": 0.01, "rise_rad": 120 * DEG, "topDwell_rad": 60 * DEG, "limit_rad": LIMIT}
    add(22, swing_inputs, {"cases": [swing(60, 30, 85), swing(60, 35, 90), swing(75, 30, 85), swing(80, 30, 85),
                                      swing(90, 30, 85)]}, [(127, 132)], tol={"rtol": 1e-9, "atolAngle_rad": 1e-9},
        note="the cases list their own return angle, base radius and pivot distance")

    rows = []
    for rb in range(20, 46, 5):
        prog = Program(15 * DEG, 120, 60, 60, 120)
        p = Sw(prog, 85 * MM, 75 * MM, rb * MM, 10 * MM).peaks_A()
        rows.append({"baseRadius_m": rb * MM, "largestReturn_rad": round(p["return"][0] / DEG, 6) * DEG})
    add(23, dict(swing_inputs, return_rad=60 * DEG, pivotDistance_m=0.085),
        {"sweep": rows, "leastAtBaseRadius_m": 0.03, "changesOfDirection": 1}, [(133, 134), (143, 143)],
        tol={"atol": 1e-8}, note="returns rounded to 6 decimals of a degree, as printed")

    add(24, {"sweeps": "six sweeps of the reference block 6"}, {"stepsAgainstExpectedDirection": 0},
        [(137, 142)], tol={"atol": 0})

    m1 = Program(16 * MM, 90, 30, 120, 120, "SHM", "SHM")
    t1 = tr(m1, 12, 8)
    p1 = t1.peaks_A()
    changes = []
    for name, tt in (("line 4 mm right", tr(m1, 12, 8, 4)),
                     ("rise over 100 deg", tr(Program(16 * MM, 100, 30, 120, 110, "SHM", "SHM"), 12, 8)),
                     ("cycloidal rise", tr(Program(16 * MM, 90, 30, 120, 120, "CYC", "SHM"), 12, 8))):
        p = tt.peaks_A()
        changes.append({"change": name, "rise_rad": p["rise"][0], "return_rad": p["return"][0]})
    add(25, inp(m1, 12, 8, limit_rad=LIMIT), {"asGiven": {"rise_rad": p1["rise"][0], "return_rad": p1["return"][0]},
                                              "changes": changes, "answer": "rise over 100 deg"}, [(146, 152)])

    add(26, inp(BRIEF, 30, 10, limit_rad=LIMIT), {"offset3Left": dict(zip(("rise_rad", "return_rad"),
        pr_both(tr(BRIEF, 30, 10, -3))))}, [(153, 155)])

    m4 = Program(18 * MM, 120, 0, 50, 190, "SHM", "SHM")
    s2 = -(18 * MM / 2) * (math.pi / (50 * DEG)) ** 2
    rp = 37 * MM
    r = rp + 18 * MM
    rn = r * r / (r - s2)
    add(27, {"baseRadius_m": 0.025, "rollerRadius_m": 0.012, "lift_m": 0.018, "returnAngle_rad": 50 * DEG},
        {"secondDerivativeAtTip_m_per_rad2": s2, "noseRadius_m": rn, "camRadiusThere_m": rn - 12 * MM},
        [(157, 159)])

    m104 = Program(15 * MM, 100, 20, 70, 170, "SHM", "SHM")
    tf4 = tr(m104, 25, 0)
    _, _, v = tf4.scan_A("flat", -1.0)
    add(28, inp(m104, 25, 0, follower="flat-face"),
        {"leastSPlusS2_m": v - 25 * MM, "baseRadiusMustExceed_m": -(v - 25 * MM)}, [(160, 168)])

    st, n5, cr, _ = ref.grid_search(lambda Rb: LIMIT - ref.phi_all(Tr(m1, Rb, 8 * MM)), 5 * MM, 200 * MM, MM)
    add(29, inp(m1, 12, 8, limit_rad=LIMIT), {"leastBaseRadius_m": n5, "leastWholeMillimetre": 13},
        [(169, 171)], tol=SEARCH)

    s2_6 = -(20 * MM / 2) * (math.pi / (40 * DEG)) ** 2
    Rr6 = 12 * MM
    r6 = (Rr6 + math.sqrt(Rr6 * Rr6 - 4 * Rr6 * s2_6)) / 2
    add(30, {"rollerRadius_m": Rr6, "lift_m": 0.02, "returnAngle_rad": 40 * DEG},
        {"radiusToTip_m": r6, "leastBaseRadius_m": r6 - 20 * MM - Rr6}, [(172, 174)], tol=SEARCH)

    add(31, {"laws": ["UV", "SHM", "PAR", "CYC", "P345"], "u": 0},
        {"accelerationCoefficients": [clean(ref.law_A(n, 0.0)[2]) for n in ("UV", "SHM", "PAR", "CYC", "P345")],
         "noStep": ["CYC", "P345"]}, [(175, 181)], note="UV's velocity jumps, so its acceleration is not finite there")

    w, b = 30.0, 90 * DEG
    T9, h9 = b / w, 15 * MM
    add(32, {"lift_m": h9, "strokeAngle_rad": b, "camSpeed_rad_per_s": w},
        {"simpleHarmonic_m_per_s2": math.pi ** 2 / 2 * h9 / T9 ** 2, "cycloidal_m_per_s2": TAU * h9 / T9 ** 2},
        [(182, 184)])

    base = {"camModel": "c03-translating-cam", "limit": LIMIT, "change": "base-radius", "searchFrom": 0.005,
            "searchTo": 0.2}
    cases = [("preset search", {}), ("limit 9 deg", {"limit": 9 * DEG}), ("limit 61 deg", {"limit": 61 * DEG}),
             ("limit not a number", {"limit": float("nan")}), ("unknown change", {"change": "colour"}),
             ("range out of order", {"searchFrom": 0.2, "searchTo": 0.005}),
             ("swinging follower, base-radius search", {"camModel": "c04-swinging-roller-cam"}),
             ("swinging follower, law comparison", {"camModel": "c04-swinging-roller-cam", "change": "law"}),
             ("unknown cam model", {"camModel": "c06"}), ("extra key", {"spare": 1}), ("no limit", None)]
    rows = []
    for name, upd in cases:
        raw = dict(base)
        if upd is None:
            del raw["limit"]
        else:
            raw.update(upd)
        code = ref.validate(raw)
        if not any(code in LINES[i - 1] for i in range(188, 199)):
            raise SystemExit("status %r of %r is not on c05 L188-L198" % (code, name))
        rows.append({"case": name, "status": code})
    add(33, {"base": "preset search: translating cam, 30 deg, base radius 5 to 200 mm"}, {"cases": rows},
        [(188, 198)], check=False, note="each status was checked against the printed lines")

    rows = []
    for name, F, lo, hi in (
            ("30 deg, base 5 to 200 mm", lambda Rb: LIMIT - ref.phi_all(Tr(BRIEF, Rb, 10 * MM)), 5, 200),
            ("12 deg, base 5 to 200 mm", lambda Rb: 12 * DEG - ref.phi_all(Tr(BRIEF, Rb, 10 * MM)), 5, 200),
            ("30 deg, base 40 to 200 mm", lambda Rb: LIMIT - ref.phi_all(Tr(BRIEF, Rb, 10 * MM)), 40, 200),
            ("5 deg, base 5 to 200 mm", lambda Rb: 5 * DEG - ref.phi_all(Tr(BRIEF, Rb, 10 * MM)), 5, 200),
            ("chapter cam, no undercutting", lambda Rb: Tr(CHAPTER, Rb, 10 * MM).min_sigma_A()[1], 5, 200)):
        st, x, cr, n = ref.grid_search(F, lo * MM, hi * MM, MM)
        rows.append({"case": name, "state": st, "value_m": x})
    add(34, {"camModel": "c03-translating-cam", "cam": "design brief unless named"}, {"searches": rows},
        [(200, 204)], tol=SEARCH)

    add(35, brief, {"largestDifferenceOfCurvatureForms_relative": 5.684341886080802e-16,
                    "largestDifferenceTravelRate_relative": 3.191891195797325e-14}, [(207, 208)],
        tol={"atol": 1e-12})

    t1, t2 = tr(BRIEF, 35, 5), tr(BRIEF, 25, 15)
    add(36, inp(BRIEF, 30, 10, primeRadius_m=0.04),
        {"leastPitchCurveRadius_m": rho(t1), "camRadius5_m": rho(t1) - 5 * MM, "camRadius15_m": rho(t2) - 15 * MM},
        [(209, 210)])

    add(37, brief, {"lowDwellCurvature_per_m": t.A(300 * DEG)["kappa"], "topDwellCurvature_per_m": t.A(150 * DEG)["kappa"],
                    "beforeJoin180_per_m": t.A(180 * DEG, -1)["kappa"], "afterJoin180_per_m": t.A(180 * DEG, 1)["kappa"]},
        [(211, 212)])

    add(38, {"run": "c05_reference.py"}, {"chapterValuesAgreeing": 257, "chapterValuesChecked": 258}, [(233, 234)],
        tol={"atol": 0}, note="evidence of the chapter agreement; not a model output")

    m39 = Program(12 * MM, 90, 30, 60, 180, "SHM", "SHM")
    t39 = tr(m39, 30, 0)
    th, _, v = t39.scan_A("flat", -1.0)
    end, start = t39.A(90 * DEG, -1), t39.A(120 * DEG, 1)
    neg = [i / 100 for i in range(36000) if t39.A(i / 100 * DEG)["flat"] < 0]
    add(39, inp(m39, 30, 0, follower="flat-face"),
        {"sPlusS2AtRiseEnd_m": end["s"] + end["s2"], "sPlusS2AtReturnStart_m": start["s"] + start["s2"],
         "leastRbPlusSPlusS2_m": v, "camAngle_rad": th, "baseRadiusMustExceed_m": -(v - 30 * MM),
         "negativeFrom_rad": neg[0] * DEG, "negativeTo_rad": neg[-1] * DEG,
         "faceRight_m": t39.scan_A("s1", 1.0)[2], "faceLeft_m": -t39.scan_A("s1", -1.0)[2]}, [(236, 244)])
    return built


def case_titles():
    """The case names of SSOT.md 5.1, one per fixture, used as fixture titles."""
    with open(os.path.join(HERE, "..", "SSOT.md"), encoding="utf-8") as f:
        rows = re.findall(r"^\| (C05-F\d+) \| (.*?) \| ", f.read(), re.M)
    return dict(rows)


def main():
    TITLES.update(case_titles())
    LINES = run_reference()
    built = build(LINES)
    bad = [(f["id"], miss[:6]) for f, miss in built if miss]
    if bad:
        for row in bad:
            print(row)
        raise SystemExit("values not printed on the cited lines")
    fixtures = sorted((f for f, _ in built), key=lambda f: int(f["id"].split("F")[1]))
    assert [f["id"] for f in fixtures] == ["C05-F%d" % i for i in range(40)]
    unchecked = [f["id"] for f in fixtures if not f["checkedOnCitedLines"]]
    doc = {"topic": "C05", "model": "c05-cam-design", "conventionId": "C-xy-ccw-v1", "units": "SI (m, rad)",
           "reference": "reference/c05_reference_output.txt", "fixtures": fixtures}
    out = os.path.join(HERE, "..", "draft", "fixtures.json")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(doc, indent=1, ensure_ascii=False, allow_nan=False) + "\n")
    print("wrote %s: %d fixtures; every expected number found on the cited lines for %d; not checked this way: %s" %
          (os.path.normpath(out), len(fixtures), len(fixtures) - len(unchecked), ", ".join(unchecked) or "none"))


if __name__ == "__main__":
    main()
