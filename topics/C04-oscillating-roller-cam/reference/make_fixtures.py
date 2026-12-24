#!/usr/bin/env python3
"""Write draft/fixtures.json for C04 from c04_reference.py. Python standard library only.

Every expected value is computed here by the closed forms (method A) of c04_reference.py, in SI
(m, rad). Each fixture cites the lines of c04_reference_output.txt that SSOT 5.1 names for it, and the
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

import c04_reference as ref

HERE = os.path.dirname(os.path.abspath(__file__))
MM, DEG, PI, TAU = 0.001, ref.DEG, ref.PI, ref.TAU
W200 = 200 * TAU / 60
SHM, CYC, P345 = "simple-harmonic", "cycloidal", "polynomial-345"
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
    with open(os.path.join(HERE, "c04_reference_output.txt"), encoding="utf-8", newline="") as f:
        if f.read() != text:
            raise SystemExit("c04_reference.py no longer reproduces c04_reference_output.txt; nothing written")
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


def inputs(cam, **extra):
    p = cam.prog
    seg = {k: (b, law) for k, t0, b, law in p.segs}
    out = {"program": {"swing_rad": p.A,
                       "rise_rad": seg.get("rise", (0.0, None))[0], "topDwell_rad": seg.get("top", (0.0, None))[0],
                       "return_rad": seg.get("return", (0.0, None))[0],
                       "bottomDwell_rad": seg.get("bottom", (0.0, None))[0],
                       "riseLaw": p.rise_law, "returnLaw": p.return_law},
           "pivotDistance_m": cam.c, "armLength_m": cam.L, "baseRadius_m": cam.Rb, "rollerRadius_m": cam.Rr,
           "direction": "counter-clockwise" if cam.dl > 0 else "clockwise"}
    out.update(extra)
    return out


def cam_of(c=85, L=75, Rb=30, Rr=10, swing=15.0, rise=120, top=60, ret=90, bottom=90, laws=(SHM, SHM), d=1):
    return ref.Swing(ref.Program(swing, rise, top, ret, bottom, laws[0], laws[1]), c, L, Rb, Rr, d)


def preset():
    return cam_of()


def p003(rise=150, bottom=60, d=1):
    return cam_of(120, 100, 35, 12, 20.0, rise, 30, 120, bottom, (CYC, CYC), d)


def p101(swing=18.0):
    return cam_of(100, 80, 32, 10, swing)


def peaks(cam):
    out = []
    for kind, t0, t1, law in cam.prog.strokes():
        phi, th = cam.peak_A(t0, t1)
        out.append({"stroke": kind, "pressureAngle_rad": phi, "camAngle_rad": th})
    return out


def peak_sizes(cam):
    return [abs(cam.peak_A(t0, t1)[0]) for kind, t0, t1, law in cam.prog.strokes()]


def station(cam, deg, side="after"):
    a = cam.A(deg * DEG, side)
    return {"camAngle_rad": deg * DEG, "swing_rad": clean(a["lam"]), "radius_m": a["r"],
            "pressureAngle_rad": clean(a["phi"]), "pitchCurveRadius_m": a["rho"],
            "profileRadius_m": ref.norm(a["profile_c"])}


TITLES = {}


def build(LINES):
    built = []

    def add(fid, cam_inputs, expected, lines, check=True, tol=None, note=None):
        pool = []
        for a, b in lines:
            for i in range(a, b + 1):
                pool.extend(float(m) for m in NUMBER.findall(LINES[i - 1]))
        miss = [v for v in numbers(expected) if not printed(v, pool)] if check else []
        f = {"id": "C04-F%d" % fid, "title": TITLES["C04-F%d" % fid], "inputs": cam_inputs, "expected": expected,
             "tolerance": tol or EXACT,
             "source": ["c04 L%d" % a if a == b else "c04 L%d-L%d" % (a, b) for a, b in lines],
             "checkedOnCitedLines": check}
        if note:
            f["note"] = note
        built.append((f, miss))

    pre = preset()
    peak_tol = dict(EXACT, atolPeakCamAngle_rad=2e-5)

    add(0, {"pivot_m": [0.08, 0.0], "armLength_m": 0.03, "armDirection_rad": PI, "camAngle_rad": 0.0},
        {"rollerCentre_m": [0.05, 0.0]}, [(4, 4)], tol={"atolLength_m": 1e-12},
        note="starter formula check; this layout is outside the model domain (SSOT C04-R1)")

    stations = [station(pre, d) for d in range(0, 360, 30)] + [station(pre, d) for d in (41, 222)]
    add(1, inputs(pre), {"stations": stations}, [(12, 25)])

    add(2, inputs(pre), {"peaks": peaks(pre)}, [(27, 28)], tol=peak_tol)

    a30 = pre.A(30 * DEG)
    add(3, inputs(pre, camAngle_rad=30 * DEG),
        {"profileRadius_m": ref.norm(a30["profile_c"]), "rollerCentreLessRollerRadius_m": a30["r"] - pre.Rr},
        [(34, 34)])

    r_full = ref.full_swing(pre)
    add(4, inputs(pre), {"radiusAtFullSwing_m": r_full, "radiusGain_m": r_full - pre.Rp,
                         "arcTravel_m": pre.L * pre.prog.A, "startSquare": True}, [(29, 30)])

    r, th = pre.min_rho_A()
    iv, least = pre.turnback_A()
    add(5, inputs(pre), {"leastPitchCurveRadius_m": r, "camAngle_rad": th, "camRadiusThere_m": r - pre.Rr,
                         "leastTravelRate_m": least[0], "profileVerdict": "follows", "turnBackIntervals_rad": iv},
        [(31, 33)], tol=peak_tol)

    rates = []
    for kind, t0, t1, law in pre.prog.strokes():
        b = t1 - t0
        l1 = PI / 2 * pre.prog.A / b
        l2 = PI * PI / 2 * pre.prog.A / b / b
        rates.append({"stroke": kind, "angularVelocity_rad_per_s": W200 * l1,
                      "angularAcceleration_rad_per_s2": W200 * W200 * l2,
                      "centreSpeed_m_per_s": pre.L * W200 * l1,
                      "centreAcceleration_m_per_s2": pre.L * W200 * W200 * l2})
    add(6, inputs(pre, camSpeed_rad_per_s=W200),
        {"camSpeed_rad_per_s": W200, "riseTime_s": 120 * DEG / W200, "returnTime_s": 90 * DEG / W200,
         "rates": rates}, [(42, 47)])

    lam, l1, l2 = pre.prog.lamA(60 * DEG)
    add(7, inputs(pre, camSpeed_rad_per_s=W200, camAngle_rad=60 * DEG),
        {"swing_rad": lam, "angularVelocity_rad_per_s": W200 * l1, "angularAcceleration_rad_per_s2": 0.0},
        [(48, 48)], tol={"rtol": 1e-9, "atolAngle_rad": 1e-9, "atolRate": 1e-12},
        note="the angular acceleration is zero: absolute tolerance only")

    rev = pre.reversed()
    r, th = rev.min_rho_A()
    iv, least = rev.turnback_A()
    add(8, inputs(rev), {"peaks": peaks(rev), "leastPitchCurveRadius_m": r, "camAngle_rad": th,
                         "profileVerdict": "follows"}, [(35, 40)], tol=peak_tol)

    a0 = pre.A(0.0)
    add(9, inputs(pre, camAngle_rad=0.0),
        {"startDirection_rad": pre.psi0, "rollerCentre_m": list(a0["C"]), "angleOCP_rad": PI / 2}, [(10, 10)])

    c3 = p003()
    r_full = ref.full_swing(c3)
    r, th = c3.min_rho_A()
    add(10, inputs(c3),
        {"startDirection_rad": c3.psi0, "stations": [station(c3, d) for d in (60, 90, 240)],
         "pressureAngleLowDwell_rad": c3.A(330 * DEG)["phi"], "pressureAngleHighDwell_rad": c3.A(165 * DEG)["phi"],
         "peaks": peaks(c3), "radiusAtFullSwing_m": r_full, "radiusGain_m": r_full - c3.Rp,
         "arcTravel_m": c3.L * c3.prog.A, "leastPitchCurveRadius_m": r, "profileVerdict": "follows"},
        [(51, 72)], tol=peak_tol, note="the least pitch radius is held over the whole low dwell (SSOT C04-R16)")

    rates3 = []
    for kind, t0, t1, law in c3.prog.strokes():
        b = t1 - t0
        rates3.append({"stroke": kind, "angularVelocity_rad_per_s": W200 * 2 * c3.prog.A / b,
                       "angularAcceleration_rad_per_s2": W200 * W200 * TAU * c3.prog.A / b / b})
    add(11, inputs(c3, camSpeed_rad_per_s=W200), {"rates": rates3}, [(73, 74)])

    L, c, Rp, arc = 0.09, 0.11, 0.045, 0.024
    sw = arc / L
    psi0 = math.acos((c * c + L * L - Rp * Rp) / (2 * c * L))
    rad = math.sqrt(c * c + L * L - 2 * c * L * math.cos(psi0 + sw))
    add(12, {"armLength_m": L, "pivotDistance_m": c, "primeRadius_m": Rp, "arcTravel_m": arc},
        {"swing_rad": sw, "startDirection_rad": psi0, "radiusAtFullSwing_m": rad, "radiusGain_m": rad - Rp},
        [(75, 77)])

    p5 = []
    for cm in (pre, rev):
        p5.append({"direction": "counter-clockwise" if cm.dl > 0 else "clockwise",
                   "pressureAngle60_rad": cm.A(60 * DEG)["phi"], "pressureAngle210_rad": cm.A(210 * DEG)["phi"],
                   "pressureAngleTopDwell_rad": cm.A(150 * DEG)["phi"]})
    add(13, inputs(pre), {"byDirection": p5}, [(78, 81)])

    r3 = c3.reversed()
    add(14, inputs(r3), {"peaks": peaks(r3)}, [(82, 84)], tol=peak_tol)

    p7 = []
    for ret in (90, 105, 120):
        cm = cam_of(ret=ret, bottom=180 - ret)
        s = peak_sizes(cm)
        p7.append({"return_rad": ret * DEG, "largestRise_rad": s[0], "largestReturn_rad": s[1],
                   "meets25deg": s[1] <= 25 * DEG})
    add(15, inputs(pre, limit_rad=25 * DEG, offeredReturns_rad=[d * DEG for d in (90, 105, 120)]),
        {"choices": p7, "shortestReturn_rad": 105 * DEG}, [(86, 90)], tol=peak_tol,
        note="the chosen return angle is stated in SSOT 3.4; the angles are offered inputs")

    p8 = []
    for rise in (150, 165, 180):
        cm = p003(rise, 210 - rise)
        s = peak_sizes(cm)
        p8.append({"rise_rad": rise * DEG, "largestRise_rad": s[0], "largestReturn_rad": s[1],
                   "meets27deg": max(s) <= 27 * DEG})
    add(16, inputs(c3, limit_rad=27 * DEG, offeredRises_rad=[d * DEG for d in (150, 165, 180)]),
        {"choices": p8, "shortestRise_rad": 165 * DEG}, [(91, 94)], tol=peak_tol,
        note="the rise angles are offered inputs")

    cm40 = cam_of(ret=40, bottom=140)
    r, th = cm40.min_rho_A()
    iv, least = cm40.turnback_A()
    add(17, inputs(cm40), {"leastPitchCurveRadius_m": r, "leastTravelRate_m": least[0], "profileVerdict": "follows",
                           "turnBackIntervals_rad": iv}, [(107, 110)], tol=peak_tol)

    cm30 = cam_of(ret=30, bottom=150)
    rmin, _ = cm30.min_rho_A()
    rows18 = []
    for rr in (8.0, rmin / MM, rmin / MM - 0.001, rmin / MM + 0.001):
        cm = cam_of(ret=30, bottom=150, Rb=40 - rr, Rr=rr)
        iv, least = cm.turnback_A()
        verdict = "turns-back" if iv else ("sharp-point" if abs(least[0]) < 1e-9 else "follows")
        rows18.append({"rollerRadius_m": rr * MM, "leastTravelRate_m": clean(least[0]), "profileVerdict": verdict})
    add(18, inputs(cm30, primeRadius_m=0.04), {"cases": rows18}, [(111, 114)],
        tol={"rtol": 1e-9, "atolTravelRate_m": 1e-12},
        note="the roller radius is varied with the base radius so that the prime circle stays 40 mm")

    iv, least = cm30.turnback_A()
    r, th = cm30.min_rho_A()
    ho = ref.hold_off(cm30, (180, 181, 182, 185))
    add(19, inputs(cm30), {"leastPitchCurveRadius_m": r, "leastTravelRate_m": least[0],
                           "profileVerdict": "turns-back", "turnBackIntervals_rad": iv,
                           "dropTestHeldOff_m": [{"camAngle_rad": d * DEG, "arc_m": clean(x)} for d, x in ho]},
        [(102, 106)], tol={"rtol": 1e-9, "atolLength_m": 1e-9 * 0.06, "atolDropTest_m": 1e-9},
        note="the drop test is independent of the formulas; hold-off values under 1e-12 m are zero")

    err = max(ref.norm(ref.sub(pre.A(d * DEG)["profile_g"], pre.A(d * DEG)["C"])) - pre.Rr for d in range(360))
    add(20, inputs(pre, sweep="every whole degree"), {"largestDistanceError_m": clean(err)}, [(148, 148)])

    rows21 = []
    for swing in (10, 15, 20, 25):
        cm = cam_of(swing=swing)
        rows21.append({"swing_rad": swing * DEG, "largest": peaks(cm)})
    add(21, inputs(pre, offeredSwings_rad=[s * DEG for s in (10, 15, 20, 25)]),
        {"bySwing": [{"swing_rad": x["swing_rad"],
                      "rise_rad": abs(x["largest"][0]["pressureAngle_rad"]),
                      "return_rad": abs(x["largest"][1]["pressureAngle_rad"])} for x in rows21]},
        [(95, 99)], tol=peak_tol, note="largest sizes; with 20 and 25 degrees the rise value is the dwell value")

    def item(fid, cam_inputs, expected, lines, slips, atol_key="", atol=0.0, check=True):
        rule = {"rtol": 0.01, atol_key: atol}
        add(fid, cam_inputs, expected, lines, tol=rule, check=check,
            note="slips rejected by the answer rule: %s" % ", ".join(slips))

    ci = p101()
    r_full = ref.full_swing(ci)
    item(22, inputs(ci), {"startDirection_rad": ci.psi0, "radiusAtFullSwing_m": r_full}, [(117, 119)],
         ["16.05 deg", "50.31 deg", "34.40 mm", "60 mm"], "atolAngle_rad", 0.2 * DEG)

    L2, c2, Rp2 = 0.060, 0.100, 0.045
    sw = 0.014 / L2
    psi0 = math.acos((c2 * c2 + L2 * L2 - Rp2 * Rp2) / (2 * c2 * L2))
    r2 = math.sqrt(c2 * c2 + L2 * L2 - 2 * c2 * L2 * math.cos(psi0 + sw))
    item(23, {"armLength_m": L2, "pivotDistance_m": c2, "primeRadius_m": Rp2, "arcTravel_m": 0.014},
         {"swing_rad": sw, "startDirection_rad": psi0, "radiusAtFullSwing_m": r2}, [(120, 123)],
         ["0.23 deg", "17.83 deg", "59 mm", "43.88 mm"], "atolAngle_rad", 0.2 * DEG)

    c3b = cam_of(90, 70, 28, 10, 16.0, 120, 30, 120, 90)
    pts = []
    for d in (60, 240):
        a = c3b.A(d * DEG)
        pts.append({"station_rad": d * DEG, "pitchPoint_m": list(a["pitch_c"]), "distanceFromO_m": ref.norm(a["pitch_c"])})
    add(24, inputs(c3b), {"points": pts, "distanceBand_m": 0.03 * c3b.L * c3b.prog.A}, [(124, 126)],
        tol={"directionBand_rad": 2 * DEG}, note="construction marking: direction within 2 deg, distance within the band")

    a = pre.A(30 * DEG)
    add(25, inputs(pre, camAngle_rad=30 * DEG), {"profileRadius_m": ref.norm(a["profile_c"])}, [(127, 129), (208, 210)],
        tol={"rtol": 0.0, "atolLength_m": 0.1 * MM},
        note="slips rejected by the answer rule: 32.87 mm (along the radius), 33.05 mm (push leaning the wrong way)")

    item(26, inputs(ci), {"pressureAngle60_rad": abs(ci.A(60 * DEG)["phi"]),
                          "pressureAngle210_rad": abs(ci.A(210 * DEG)["phi"])}, [(130, 132)],
         ["measured from the arm", "slope per degree", "clockwise value"], "atolAngle_rad", 0.2 * DEG)

    s_ccw, s_cw = peak_sizes(ci), peak_sizes(ci.reversed())
    item(27, inputs(ci), {"riseCounterClockwise_rad": s_ccw[0], "riseClockwise_rad": s_cw[0],
                          "smallerRiseDirection": "clockwise",
                          "pressureAngleTopDwell_rad": abs(ci.A(150 * DEG)["phi"])}, [(133, 136)],
         ["0 deg", "15.9 deg (low dwell)"], "atolAngle_rad", 0.2 * DEG)

    c16 = p101(16.0)
    item(28, inputs(c16, requiredArcTravel_m=0.020),
         {"arcTravel14_m": 0.08 * 14 * DEG, "arcTravel16_m": 0.08 * 16 * DEG, "chosenSwing_rad": 16 * DEG,
          "pressureAngleTopDwell_rad": abs(c16.A(150 * DEG)["phi"])}, [(137, 140)],
         ["0 deg", "14 degree swing"], "atolAngle_rad", 0.2 * DEG)

    cm90 = cam_of(swing=20.0)
    cm120 = cam_of(swing=20.0, ret=120, bottom=60)
    item(29, inputs(cm120, limit_rad=30 * DEG), {"return90_rad": peak_sizes(cm90)[1],
                                                  "return120_rad": peak_sizes(cm120)[1],
                                                  "chosenReturn_rad": 120 * DEG}, [(141, 144)],
         ["33.2 deg (90 degree return)", "16.1 deg (rise)"], "atolAngle_rad", 0.2 * DEG)

    p0 = pre.A(0.0)["profile_c"]
    p1 = pre.A(TAU, "before")["profile_c"]
    add(30, inputs(pre), {"profileAt0_m": list(p0), "profileAt360_m": list(p1)}, [(149, 149)])

    add(31, {"cams": "preset counter-clockwise and clockwise, C04-P101, C04-P003",
             "sweep": "3600 cam angles each"}, {"smallestSpeedOverCSinPsi": 1.0}, [(150, 150)],
        tol={"atLeast": 1.0 - 1e-9}, note="|V| >= c sin psi > 0 while 0 < psi < 180 deg, so no zero tangent")

    rows32 = []
    for cm in (pre, c3, p101()):
        rows32.append({"pivotDistance_m": cm.c, "armLength_m": cm.L, "primeRadius_m": cm.Rp,
                       "pressureAngleStart_rad": clean(cm.A(0.0, "before")["phi"]),
                       "startIsSquare": abs(cm.c ** 2 - cm.L ** 2 - cm.Rp ** 2) < 1e-12})
    add(32, {"layouts": "preset, C04-P003, C04-P101"}, {"layouts": rows32}, [(151, 153)])

    rows33 = []
    for d in (150, 300):
        rows33.append({"camAngle_rad": d * DEG, "counterClockwise_rad": clean(pre.A(d * DEG)["phi"]),
                       "clockwise_rad": clean(rev.A(d * DEG)["phi"])})
    add(33, inputs(pre), {"dwells": rows33}, [(154, 155)])

    joins = []
    for d in (0, 120, 180, 270):
        t = d * DEG
        b, a = pre.A((t - 1e-9) % TAU), pre.A(t + 1e-9)
        joins.append({"camAngle_rad": t, "pressureAngleBefore_rad": b["phi"], "pressureAngleAfter_rad": a["phi"],
                      "pitchCurveRadiusBefore_m": b["rho"], "pitchCurveRadiusAfter_m": a["rho"],
                      "travelRateBefore_m": b["sigma"], "travelRateAfter_m": a["sigma"]})
    add(34, inputs(pre, offset_rad=1e-9), {"joins": joins}, [(156, 159)],
        tol={"rtol": 1e-6, "atolAngle_rad": 1e-8}, note="values 1e-9 rad either side of each join")

    base = {"program": {"swing": 15, "rise": 120, "top": 60, "return": 90, "bottom": 90,
                        "riseLaw": SHM, "returnLaw": SHM},
            "pivotDistance": 0.085, "armLength": 0.075, "baseRadius": 0.03, "rollerRadius": 0.01,
            "direction": "counter-clockwise"}
    cases = [("preset", {}), ("clockwise", {"direction": "clockwise"}), ("unknown direction", {"direction": "both"}),
             ("extra key", {"offset": 0.0}), ("no roller radius", {"rollerRadius": None}),
             ("arm not a number", {"armLength": "NaN"}), ("arm 40 mm", {"armLength": 0.040}),
             ("arm 45.001 mm", {"armLength": 0.045001}), ("arm 130 mm", {"armLength": 0.130}),
             ("pivot 30, arm 5", {"pivotDistance": 0.030, "armLength": 0.005}),
             ("arm past the line of centres", {"pivotDistance": 0.030, "armLength": 0.030, "baseRadius": 0.045,
                                                "prog_swing": 60}),
             ("swing 150 deg", {"prog_swing": 150}), ("swing 60 deg on the preset", {"prog_swing": 60}),
             ("swing 0.4 deg", {"prog_swing": 0.4}),
             ("pivot inside the cam", {"pivotDistance": 0.045, "armLength": 0.020, "prog_swing": 60}),
             ("pivot 45, arm 20, swing 30", {"pivotDistance": 0.045, "armLength": 0.020, "prog_swing": 30}),
             ("uniform velocity rise", {"prog_riseLaw": "uniform-velocity"}),
             ("angles do not close", {"prog_bottom": 80}), ("base 4 mm", {"baseRadius": 0.004}),
             ("roller 0.5 mm", {"rollerRadius": 0.0005})]
    rows35 = []
    for label, changes in cases:
        p = {k: (dict(v) if isinstance(v, dict) else v) for k, v in base.items()}
        for k, v in changes.items():
            if k.startswith("prog_"):
                p["program"][k[5:]] = v
            elif v is None:
                p.pop(k)
            else:
                p[k] = float("nan") if v == "NaN" else v
        code = ref.validate(p)
        if not any(code in LINES[i - 1] for i in range(161, 182)):
            raise SystemExit("status %r of %r is not on c04 L161-L181" % (code, label))
        rows35.append({"case": label, "changesFromPreset": changes, "status": code})
    add(35, {"base": base, "programUnits": "swing and stroke angles in degrees, as the reference's validate() takes them"},
        {"cases": rows35}, [(161, 181)], check=False,
        note="each status was checked against the printed lines; inputs are the preset with the listed changes")

    rows36, in36 = [], []
    for prg, geo in ((ref.Program(60, 10, 0, 340, 10, SHM, CYC), (300, 60, 200, 50)),
                     (ref.Program(0.5, 340, 0, 10, 10, CYC, P345), (85, 75, 30, 10))):
        cm = ref.Swing(prg, *geo)
        s = peak_sizes(cm)
        iv, least = cm.turnback_A()
        in36.append(inputs(cm))
        rows36.append({"status": "valid", "largestRise_rad": s[0], "largestReturn_rad": s[1],
                       "leastTravelRate_m": least[0], "turnsBack": bool(iv)})
    add(36, {"cases": in36}, {"cases": rows36}, [(182, 186)], tol=peak_tol, note="two corners of the model domain")

    t = 1.234
    a = pre.A(t)
    back = ref.rot(a["pitch_c"], pre.dl * t)
    add(37, inputs(pre, camAngle_rad=t), {"turnedForwardLessRollerCentre_m": clean(ref.norm(ref.sub(back, a["C"])))},
        [(6, 6)], tol={"atolLength_m": 1e-12})

    add(38, {"run": "c04_reference.py"}, {"chapterValuesAgreeing": 306}, [(203, 203)], tol={"atol": 0},
        note="evidence of the chapter agreement; not a model output")
    return built


def case_titles():
    """The case names of SSOT.md 5.1, one per fixture, used as fixture titles."""
    with open(os.path.join(HERE, "..", "SSOT.md"), encoding="utf-8") as f:
        rows = re.findall(r"^\| (C04-F\d+) \| (.*?) \| ", f.read(), re.M)
    return dict(rows)


def main():
    TITLES.update(case_titles())
    LINES = run_reference()
    built = build(LINES)
    bad = [(f["id"], miss[:5]) for f, miss in built if miss]
    if bad:
        for row in bad:
            print(row)
        raise SystemExit("values not printed on the cited lines")
    fixtures = sorted((f for f, _ in built), key=lambda f: int(f["id"].split("F")[1]))
    assert [f["id"] for f in fixtures] == ["C04-F%d" % i for i in range(39)]
    unchecked = [f["id"] for f in fixtures if not f["checkedOnCitedLines"]]
    doc = {"topic": "C04", "model": "c04-swinging-roller-cam", "conventionId": "C-xy-ccw-v1", "units": "SI (m, rad)",
           "reference": "reference/c04_reference_output.txt", "fixtures": fixtures}
    out = os.path.join(HERE, "..", "draft", "fixtures.json")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(doc, indent=1, ensure_ascii=False, allow_nan=False) + "\n")
    print("wrote %s: %d fixtures; every expected number found on the cited lines for %d; not checked this way: %s" %
          (os.path.normpath(out), len(fixtures), len(fixtures) - len(unchecked), ", ".join(unchecked) or "none"))


if __name__ == "__main__":
    main()
