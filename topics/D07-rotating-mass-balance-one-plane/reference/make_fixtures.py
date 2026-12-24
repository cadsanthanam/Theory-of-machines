#!/usr/bin/env python3
"""D07: write ../draft/fixtures.json, the fixtures of SSOT 5.1 as pure data.

Python 3.11 standard library only. It imports the topic's own reference script d07_reference.py
(nothing else of the repository), with that script's printing captured, and computes every value with
the script's own functions and constants. Each number's source line (d07:Ln of
d07_reference_output.txt) is found mechanically: section 11 of the output prints every numeric value in
full on a line labelled with its fixture and key, and that line must hold the same value, or the run
stops with an error. Booleans and states cite the line that states them. Rule cases (invalid inputs)
carry their expected status and code, "by rule (SSOT 2.6)". Every case has a "unit" map: the unit of
each expected key.

Run from this folder:  py -3.11 -B make_fixtures.py
A second run writes a byte-identical file (json.dumps with indent 2, ensure_ascii False, LF, final newline).
"""
import contextlib
import io
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
_buf = io.StringIO()
with contextlib.redirect_stdout(_buf):
    import d07_reference as R  # noqa: E402  (the topic's own reference script)
OUT_LINES = (HERE / "d07_reference_output.txt").read_text(encoding="ascii").splitlines()
if _buf.getvalue().splitlines() != OUT_LINES:
    sys.exit("d07_reference_output.txt is not the current output of d07_reference.py: re-run it first")

RAD, RPM, G, TWO_PI = R.RAD, R.RPM, R.G, R.TWO_PI
RTOL = 1e-9


def flat(v):
    if isinstance(v, (list, tuple)):
        return [a for x in v for a in flat(x)]
    return [v]


def full_line(fid, key, v):
    """The section 11 line that prints this fixture value in full."""
    head = f"  {fid.split('-')[1]} {key}: "
    hits = [k for k, line in enumerate(OUT_LINES, 1) if line.startswith(head)]
    if len(hits) != 1:
        raise SystemExit(f"{fid} {key}: {len(hits)} labelled lines in the output")
    printed = [float(t) for t in OUT_LINES[hits[0] - 1][len(head):].replace(";", " ").split()]
    want = [float(a) for a in flat(v)]
    if len(printed) != len(want) or not all(a == b or math.isclose(a, b, rel_tol=1e-12) for a, b in zip(printed, want)):
        raise SystemExit(f"{fid} {key}: the output prints {printed}, the generator computes {want}")
    return f"d07:L{hits[0]}"


def line_with(text, window):
    lo, hi = window
    for k in range(lo, hi + 1):
        if text in OUT_LINES[k - 1]:
            return f"d07:L{k}"
    raise SystemExit(f"text {text!r} not on d07:L{lo} to L{hi}")


def check_line(item, desc):
    """The line of section 7 or 11 that records one marking check."""
    pattern = re.compile("  " + re.escape(f"{item}: {desc}") + r"\s+(accepted|rejected)$")
    hits = [k for k, line in enumerate(OUT_LINES, 1) if pattern.match(line)]
    if len(hits) != 1:
        raise SystemExit(f"{item}: {desc}: {len(hits)} lines in the output")
    return f"d07:L{hits[0]}"


UNITS = (  # first match wins; the unit of every expected key
    (r"Units$", "drawing unit"),
    (r"(RevPerMin)$", "rev/min"),
    (r"RadPerS$", "rad/s"),
    (r"(^|\.)(balanced|residualClosed|worstWithinTolerance)$", "boolean"),
    (r"(Angle|AngleAtRest)$|^turnToRestClockwise$", "rad"),
    (r"^(discA\.|discB\.)?(unbalance|unbalanceX|unbalanceY)$|residual$|^massRadius$|^sumMassRadius$|^correctionMassRadius\d$|^changeFromF1$|^graphicalTolerance$|^worstDrawingError$", "kg m"),
    (r"(^|\.)(correctionMass)(\d|FromForce\d+)?$", "kg"),
    (r"correctionRadius$|radiusNeeded$", "m"),
    (r"^ratio|residualShare$|^largestChangeOverS$", "1"),
    (r"(^|\.)(rotatingForce\d*|force\d+|residualForce|forceOnBearings[XY])$|^directEvaluationDifferenceAt2Pi$", "N"),
    (r"(weightMoment|greatestWeightMoment|sizeOfMoment)$", "N m"),
)


def unit_of(key, value):
    if key == "cases" or (isinstance(value, dict) and "status" in value):
        return "status"
    if re.match(r"check\d+$", key):
        return "marking result"
    if key == "balancingSet":
        return "option letters"
    if isinstance(value, str) or key == "weightMomentAfterExactCorrection":
        return "text"
    for pattern, unit in UNITS:
        if re.search(pattern, key):
            return unit
    raise SystemExit(f"no unit for the expected key {key!r}")


def mass(m, r, tdeg):
    return {"massKg": m, "radiusM": r, "angleRad": tdeg * RAD}


def masses(ms):
    return [mass(*x) for x in ms]


def add_radius(rc):
    return {"kind": "add", "given": "radius", "radiusM": rc}


class Fx:
    def __init__(self, fid, purpose, inputs):
        self.d = {"id": fid, "purpose": purpose, "inputs": inputs, "expected": {}, "unit": {}, "tolerance": {}, "source": {}}

    def num(self, key, v, scale, tol=None):
        """scale: the natural scale of SSOT 5.1 ('angle' for 1e-9 rad, compared modulo 2 pi)."""
        self.d["expected"][key] = v
        if tol is not None:
            self.d["tolerance"][key] = tol
        elif scale == "angle":
            self.d["tolerance"][key] = {"rtol": 0.0, "atol": 1e-9}
        else:
            self.d["tolerance"][key] = {"rtol": RTOL, "atol": 1e-9 * scale}
        self.d["source"][key] = full_line(self.d["id"], key, v)

    def full(self, key, v):
        return full_line(self.d["id"], key, v)

    def exact(self, key, v, source):
        self.d["expected"][key] = v
        self.d["tolerance"][key] = "exact"
        self.d["source"][key] = source

    def done(self):
        self.d["unit"] = {k: unit_of(k, v) for k, v in self.d["expected"].items()}
        return self.d


def U(ms):
    x, y = R.u_cart(ms)
    size = math.hypot(x, y)
    S = R.scale_of(ms)
    ang = math.atan2(y, x) % TWO_PI
    return x, y, size, S, ang


UNDET = {"status": "underdetermined"}
FIX = []

# ---------------------------------------------------------------------------------- F0
f = Fx("D07-F0", "Starter hand-check kept: one mass, balance at 50 mm (plan HY-01)",
       {"masses": masses([(1.0, 0.1, 0.0)]), "correction": add_radius(0.05), "solverConfig": {}})
x, y, size, S, ang = U([(1.0, 0.1, 0.0)])
f.num("unbalanceX", x, S); f.num("unbalanceY", y, S)
f.num("correctionMass", size / 0.05, S / 0.05)
f.num("correctionAngle", (ang + math.pi) % TWO_PI, "angle")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F1
PRE = R.PRESET
W12 = 1200 * RPM
pre_in = {"masses": masses(PRE), "speedRadPerS": W12, "correction": add_radius(0.160), "solverConfig": {}}
f = Fx("D07-F1", "Ordinary nominal case: the Experiment preset at 1200 rev/min, balance radius 160 mm", pre_in)
x, y, size, S, ang = U(PRE)
f.d["expected"]["massRadius"] = [m * r for m, r, t in PRE]
f.d["tolerance"]["massRadius"] = {"rtol": RTOL, "atol": 1e-9 * S}
f.d["source"]["massRadius"] = f.full("massRadius", [m * r for m, r, t in PRE])
f.num("sumMassRadius", S, S); f.num("unbalanceX", x, S); f.num("unbalanceY", y, S); f.num("unbalance", size, S)
f.num("unbalanceAngle", ang, "angle")
f.num("rotatingForce", W12 ** 2 * size, W12 ** 2 * S)
f.num("correctionMass", size / 0.160, S / 0.160)
f.num("correctionAngle", (ang + math.pi) % TWO_PI, "angle")
f.exact("balanced", False, f.full("unbalance", size))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F2
f = Fx("D07-F2", "Property: the force goes with the square of the speed (LO3)",
       {"base": "D07-F1", "speedsRadPerS": [600 * RPM, 2400 * RPM]})
F600, F2400 = (600 * RPM) ** 2 * size, (2400 * RPM) ** 2 * size
f.num("rotatingForce600", F600, (600 * RPM) ** 2 * S); f.num("rotatingForce2400", F2400, (2400 * RPM) ** 2 * S)
f.num("ratio600To1200", F600 / (W12 ** 2 * size), 1.0)
f.num("ratio2400To1200", F2400 / (W12 ** 2 * size), 1.0)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F3
MC = size / 0.160
angles = [0.0, 90.0, 180.0, 210.0, 211.0, 212.0, 213.0, 215.0, R.ang360((ang + math.pi) % TWO_PI)]
f = Fx("D07-F3", "Activity A002: the exact balance mass placed at chosen angles; misconception M-a",
       {"base": "D07-F1", "trialMass": {"massKg": MC, "radiusM": 0.160}, "trialAnglesRad": [a * RAD for a in angles]})
cases = []
for i, a in enumerate(angles):
    ms = PRE + [(MC, 0.160, a)]
    xr, yr = R.u_cart(ms)
    left = math.hypot(xr, yr)
    Sp = R.scale_of(ms)
    key = f"trial{i}"
    lab = "exact angle" if i == len(angles) - 1 else f"{R.fig(a)} deg"
    if i < len(angles) - 1:
        f.num(f"{key}.residual", left, Sp)
        f.num(f"{key}.residualForce", W12 ** 2 * left, W12 ** 2 * Sp)
        f.num(f"{key}.residualShare", left / size, 1.0)
    else:
        f.d["expected"][f"{key}.residual"] = {"atMost": R.ZERO_RULE * Sp, "computed": left}
        f.d["tolerance"][f"{key}.residual"] = "zero rule (SSOT 2.3) with S' = S + m_t r_t"
        f.d["source"][f"{key}.residual"] = f.full(f"{key}.residual", left)
    f.exact(f"{key}.residualClosed", left <= R.ZERO_RULE * Sp,
            line_with("balanced by the zero rule", (39, 39)) if left <= R.ZERO_RULE * Sp else f.full(f"{key}.residual", left))
    cases.append(lab)
f.d["inputs"]["trialAngleLabels"] = cases
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F4
f = Fx("D07-F4", "Activity A003: the preset on level knife edges, query at rotor angle 0 (LO4)",
       {"base": "D07-F1", "query": {"phiRad": 0.0}})
gmax, m0, rest, travel = R.knife_edge(PRE, "fixtures")
f.num("greatestWeightMoment", gmax, G * S); f.num("weightMoment", m0, G * S)
f.exact("senseAtRelease", "clockwise", line_with("clockwise (negative)", (43, 43)))
f.num("restRotorAngle", rest, "angle")
f.num("turnToRestClockwise", travel, "angle")
f.num("unbalanceWorldAngleAtRest", (ang + rest) % TWO_PI, "angle")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F5
MSC = PRE + [(MC, 0.160, R.ang360((ang + math.pi) % TWO_PI))]
f = Fx("D07-F5", "Neutral equilibrium: the preset with the exact balance mass, on knife edges",
       {"masses": masses(MSC), "speedRadPerS": W12, "correction": add_radius(0.160), "query": {"phiRad": 0.0},
        "note": "the balance mass is the fourth entry, as the reference computes it; given instead as trialMass, the knife-edge outputs use U' (SSOT 2.5) and are the same"})
gm_c, m0_c, rest_c, _ = R.knife_edge(MSC, "fixtures")
Sc = R.scale_of(MSC)
for k, v in (("greatestWeightMoment", gm_c), ("weightMoment", m0_c)):
    f.d["expected"][k] = {"atMost": R.ZERO_RULE * G * Sc, "computed": v}
    f.d["tolerance"][k] = "rounding only: at most 1e-12 g S"
    f.d["source"][k] = f.full(k, v)
f.exact("balanced", True, line_with("after the exact correction: rest position", (48, 48)))
f.exact("restRotorAngle", dict(UNDET, reason="balanced: the disc stays where it is put"), line_with("not defined (neutral", (48, 48)))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F6
f = Fx("D07-F6", "Query and the periodic seam: the preset run at rotor angles 0, pi/2 and 2 pi",
       {"base": "D07-F1", "queries": {"phiRad": [0.0, 90.0 * RAD, 360.0 * RAD]}})
for lab, ph in (("phi0", 0.0), ("phi90", 90.0 * RAD)):
    Fx_ = W12 ** 2 * (x * math.cos(ph) - y * math.sin(ph))
    Fy_ = W12 ** 2 * (x * math.sin(ph) + y * math.cos(ph))
    f.num(f"{lab}.forceOnBearingsX", Fx_, W12 ** 2 * S)
    f.num(f"{lab}.forceOnBearingsY", Fy_, W12 ** 2 * S)
    f.num(f"{lab}.weightMoment", R.moment_closed(PRE, ph), G * S)
f.exact("phi360", "returns exactly the phi0 values (the query reduces 2 pi to 0)", line_with("seam:", (59, 59)))
d360 = abs(W12 ** 2 * (x * math.cos(TWO_PI) - y * math.sin(TWO_PI)) - W12 ** 2 * x)
f.d["expected"]["directEvaluationDifferenceAt2Pi"] = d360
f.d["tolerance"]["directEvaluationDifferenceAt2Pi"] = "information only (the model does not evaluate at 2 pi directly)"
f.d["source"]["directEvaluationDifferenceAt2Pi"] = f.full("directEvaluationDifferenceAt2Pi", d360)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F7
def graphical(ms, s):
    with contextlib.redirect_stdout(io.StringIO()):
        return R.graphical(ms, s, "fixtures")


f = Fx("D07-F7", "The preset's arrow diagram at 10 units = 5 kg mm, and the graphical rule",
       {"base": "D07-F1", "scaleKgMPerUnit": 0.5e-3})
unit = 0.5e-3
f.d["expected"]["arrowLengthsUnits"] = [m * r / unit for m, r, t in PRE]
f.d["tolerance"]["arrowLengthsUnits"] = {"rtol": RTOL, "atol": 1e-9 * S / unit}
f.d["source"]["arrowLengthsUnits"] = f.full("arrowLengthsUnits", [m * r / unit for m, r, t in PRE])
hx = hy = 0.0
heads = []
for m, r, t in PRE:
    hx += m * r * math.cos(t * RAD) / unit
    hy += m * r * math.sin(t * RAD) / unit
    heads.append([hx, hy])
f.d["expected"]["headsUnits"] = heads
f.d["tolerance"]["headsUnits"] = {"rtol": RTOL, "atol": 1e-9 * S / unit}
f.d["source"]["headsUnits"] = f.full("headsUnits", heads)
f.num("closingSideUnits", size / unit, S / unit)
worst, tau, _, _ = graphical(PRE, 0.5)
f.num("graphicalTolerance", tau, S)
f.num("worstDrawingError", worst, S, tol="calibration value (seeded sampling); check worstDrawingError <= graphicalTolerance")
f.exact("worstWithinTolerance", worst <= tau, line_with("worst within tau", (68, 68)))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F8
EQ = R.EQ
f = Fx("D07-F8", "Already balanced: three equal masses 120 degrees apart (zero resultant)",
       {"masses": masses(EQ), "correction": add_radius(0.160), "solverConfig": {},
        "note": "angles 0, 120, 240 degrees times pi/180, as the reference computes them; the correction is the default of SSOT 2.2"})
x8, y8, s8, S8, _ = U(EQ)
f.d["expected"]["unbalance"] = {"atMost": R.ZERO_RULE * S8, "computed": s8}
f.d["tolerance"]["unbalance"] = "zero rule (SSOT 2.3)"
f.d["source"]["unbalance"] = f.full("unbalance", s8)
f.exact("balanced", s8 <= R.ZERO_RULE * S8, line_with("F8 zero rule limit", (90, 90)))
f.exact("unbalanceAngle", dict(UNDET, reason="there is no unbalance to point anywhere"), "by rule (SSOT 2.5, 2.6)")
f.exact("correctionAngle", dict(UNDET, reason="already balanced: nothing to correct"), "by rule (SSOT 2.5, 2.6)")
f.exact("restRotorAngle", dict(UNDET, reason="balanced: the disc stays where it is put"), line_with("F8 knife edge: rest position", (92, 92)))
f.exact("correctionMass", 0.0, "by rule (SSOT 2.6, already balanced)")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F9 to F15
f = Fx("D07-F9", "Disc at rest: the preset at omega = 0", {"base": "D07-F1", "speedRadPerS": 0.0})
f.exact("rotatingForce", W12 * 0.0 + 0.0 * size, line_with("F9 preset at omega = 0", (94, 94)))
f.exact("correctionMass", "unchanged from D07-F1", "by rule (SSOT 2.4: the correction does not depend on the speed)")
FIX.append(f.done())

R0 = PRE + [(0.5, 0.0, 45.0)]
x0, y0 = R.u_cart(R0)
f = Fx("D07-F10", "A mass on the axis adds nothing: the preset plus 0.5 kg at r = 0",
       {"masses": masses(R0), "speedRadPerS": W12, "correction": add_radius(0.160), "solverConfig": {}})
f.num("unbalanceX", x0, S); f.num("unbalanceY", y0, S)
f.exact("changeFromF1", math.hypot(x0 - x, y0 - y), line_with("F10 change from the preset U", (96, 96)))
FIX.append(f.done())

import itertools  # noqa: E402
f = Fx("D07-F11", "Property: the order of the masses does not change U (all six orders of the preset)",
       {"base": "D07-F1", "orders": [list(p) for p in itertools.permutations(range(3))]})
f.exact("unbalance", "equal to D07-F1 within the model tolerance for every order", "by rule (SSOT 2.4)")
f.num("largestChangeOverS", R.worst_perm, 1.0, tol="information only (the reference's largest change over both its routes); must be below 1e-9")
FIX.append(f.done())

f = Fx("D07-F12", "Property: the correction found from the force at any speed is the same (M-e)",
       {"base": "D07-F1", "speedsRadPerS": [600 * RPM, 2400 * RPM]})
for n in (600, 2400):
    w = n * RPM
    f.num(f"correctionMassFromForce{n}", (w * w * size) / (w * w * 0.160), S / 0.160)
FIX.append(f.done())

f = Fx("D07-F13", "Property: any balance radius, the same m r", {"base": "D07-F1", "correctionRadiiM": [0.080, 0.160, 0.320]})
for i, rc in enumerate((0.080, 0.160, 0.320)):
    f.num(f"correctionMass{i}", size / rc, S / rc)
    f.num(f"correctionMassRadius{i}", size / rc * rc, S)
FIX.append(f.done())

P2M = R.P2M
x7, y7, s7, S7, a7 = U(P2M)
f = Fx("D07-F14", "Balance radius out of reach (given mass too light) and its neighbour",
       {"masses": masses(P2M), "correctionCases": [{"kind": "add", "given": "mass", "massKg": 0.1}, {"kind": "add", "given": "mass", "massKg": 0.25}]})
f.num("case0.radiusNeeded", s7 / 0.1, S7 / 0.1)
f.exact("case0.correctionRadius", {"status": "infeasible", "code": "d07.correction-out-of-reach"}, line_with("beyond 2 m: infeasible", (103, 103)))
f.num("case1.correctionRadius", s7 / 0.25, S7 / 0.25)
FIX.append(f.done())

BIG = [(0.2, 0.150, 0.0), (0.15, 0.120, 90.0), (0.1, 0.180, 210.0), (100.0, 2.0, 359.9)]
xb, yb, sb, Sb, _ = U(BIG)
f = Fx("D07-F15", "Upper end of the domain: the preset plus 100 kg at 2 m",
       {"masses": masses(BIG), "speedRadPerS": W12, "correction": add_radius(0.160), "solverConfig": {}})
f.num("unbalance", sb, Sb)
f.exact("status", "valid", "by rule (SSOT 2.2: every value inside its range)")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F16 to F23: rule cases
def rule(fid, purpose, cases):
    d = {"id": fid, "purpose": purpose, "inputs": {"base": "D07-F1", "cases": [c[0] for c in cases]},
         "expected": {"cases": [c[1] for c in cases]}, "tolerance": "exact", "source": "by rule (SSOT 2.6)"}
    FIX.append(d)


def bad(code, status="invalid-input"):
    return {"status": status, "code": code}


rule("D07-F16", "Invalid mass: zero, then negative", [
    ({"change": "masses[0].massKg", "value": 0.0}, bad("d07.mass-not-positive")),
    ({"change": "masses[0].massKg", "value": -0.1}, bad("d07.mass-not-positive"))])
rule("D07-F17", "Radius domain: below 0 and above 2 m", [
    ({"change": "masses[0].radiusM", "value": -0.01}, bad("d07.out-of-range")),
    ({"change": "masses[0].radiusM", "value": 2.001}, bad("d07.out-of-range"))])
rule("D07-F18", "Zero correction radius; zero correction mass", [
    ({"change": "correction", "value": {"kind": "add", "given": "radius", "radiusM": 0.0}}, bad("d07.correction-radius-zero")),
    ({"change": "correction", "value": {"kind": "add", "given": "mass", "massKg": 0.0}}, bad("d07.correction-mass-zero"))])
rule("D07-F19", "Angle domain: 2 pi is outside [0, 2 pi); a negative angle", [
    ({"change": "masses[0].angleRad", "value": TWO_PI}, bad("d07.out-of-range")),
    ({"change": "masses[0].angleRad", "value": -0.001}, bad("d07.out-of-range"))])
rule("D07-F20", "Speed domain: negative; above 1000 rad/s", [
    ({"change": "speedRadPerS", "value": -1.0}, bad("d07.speed-negative")),
    ({"change": "speedRadPerS", "value": 1000.001}, bad("d07.out-of-range"))])
rule("D07-F21", "Mass count: none; seven", [
    ({"change": "masses", "value": []}, bad("d07.mass-count")),
    ({"change": "masses", "value": masses(PRE + PRE + [PRE[0]])}, bad("d07.mass-count"))])
rule("D07-F22", "Non-finite value, unknown key, correction stated twice (master S2)", [
    ({"change": "masses[0].massKg", "value": "NaN"}, bad("d07.not-valid")),
    ({"change": "add key", "key": "phase", "value": 0.0}, bad("d07.not-valid")),
    ({"change": "correction", "value": {"kind": "add", "given": "radius", "radiusM": 0.160, "massKg": 0.1}}, bad("d07.correction-spec"))])
rule("D07-F23", "Query domain: just outside the turn on either side; 2 pi itself is valid (D07-F6)", [
    ({"query": {"phiRad": -0.01}}, bad("d07.rotor-angle-out-of-range", "unsupported")),
    ({"query": {"phiRad": TWO_PI + 0.01}}, bad("d07.rotor-angle-out-of-range", "unsupported")),
    ({"query": {"phiRad": TWO_PI}}, {"status": "valid", "equals": "the phi = 0 query of D07-F6"})])

# ---------------------------------------------------------------------------------- F24 to F39: lesson cases
def run_case(fid, purpose, ms, rc=None, n_rpm=None, given_mass=None, extra=None):
    w = None if n_rpm is None else n_rpm * RPM
    inputs = {"masses": masses(ms)}
    if w is not None:
        inputs["speedRadPerS"] = w
    if rc is not None:
        inputs["correction"] = add_radius(rc)
    if given_mass is not None:
        inputs["correction"] = {"kind": "add", "given": "mass", "massKg": given_mass}
    inputs["solverConfig"] = {}
    if extra:
        inputs.update(extra)
    f = Fx(fid, purpose, inputs)
    x, y, size, S, ang = U(ms)
    f.num("unbalanceX", x, S); f.num("unbalanceY", y, S); f.num("unbalance", size, S)
    f.num("unbalanceAngle", ang, "angle")
    if w is not None:
        f.num("rotatingForce", w * w * size, w * w * S)
    if rc is not None:
        f.num("correctionMass", size / rc, S / rc)
        f.num("correctionAngle", (ang + math.pi) % TWO_PI, "angle")
    return f, (x, y, size, S, ang)


f, _ = run_case("D07-F24", "Worked problem P001 (plan W1): four masses, by components", R.P001, 0.150, 450)
FIX.append(f.done())

f, (x2, y2, s2, S2, a2) = run_case("D07-F25", "Worked problem P002: three masses, graphical", R.P002, 0.120,
                                   extra={"constructionScaleKgMPerUnit": 2.0e-3})
worst, tau, _, _ = graphical(R.P002, 2.0)
f.num("graphicalTolerance", tau, S2)
f.num("worstDrawingError", worst, S2, tol="calibration value (seeded sampling); check worstDrawingError <= graphicalTolerance")
FIX.append(f.done())

U3 = [(1.0, 2.4e-3, 75.0)]
x3, y3, s3, S3, a3 = U(U3)
f = Fx("D07-F26", "Worked problem P003 (plan W2): remove or add, and the knife-edge moment",
       {"masses": masses(U3), "speedRadPerS": 3000 * RPM,
        "correctionCases": [{"kind": "remove", "given": "radius", "radiusM": 0.090}, {"kind": "add", "given": "radius", "radiusM": 0.120}],
        "note": "one effective mass with m r = 0.0024 kg m at 75 degrees, as the reference computes it"})
f.num("remove.correctionMass", s3 / 0.090, S3 / 0.090)
f.num("remove.correctionAngle", a3, "angle")
f.num("add.correctionMass", s3 / 0.120, S3 / 0.120)
f.num("add.correctionAngle", (a3 + math.pi) % TWO_PI, "angle")
f.num("rotatingForce", (3000 * RPM) ** 2 * s3, (3000 * RPM) ** 2 * S3)
f.num("greatestWeightMoment", G * s3, G * S3)
FIX.append(f.done())

U4 = R.U4
f = Fx("D07-F27", "Worked problem P004: a new speed from the square of the speed ratio",
       {"knownForceN": 45.0, "knownSpeedRadPerS": 900 * RPM, "newSpeedsRadPerS": [1800 * RPM, 600 * RPM], "targetForceN": 125.0,
        "note": "lesson calculation, not a model input set; as a model run it is one effective mass with m r = unbalance"})
f.num("force1800", 45.0 * (1800 / 900) ** 2, 45.0 * 4)
f.num("force600", 45.0 * (600 / 900) ** 2, 45.0)
f.num("speedForTargetForceRadPerS", R.N125 * RPM, R.N125 * RPM)
f.num("unbalance", U4, U4)
FIX.append(f.done())

f, _ = run_case("D07-F28", "Practice problem P005 (plan P1): three masses, by components", R.P005, 0.180, 900)
FIX.append(f.done())

f, (x6, y6, s6, S6, a6) = run_case("D07-F29", "Practice problem P006: three masses, graphical", R.P006, 0.100,
                                   extra={"constructionScaleKgMPerUnit": 1.5e-3})
worst, tau, _, _ = graphical(R.P006, 1.5)
f.num("graphicalTolerance", tau, S6)
f.num("worstDrawingError", worst, S6, tol="calibration value (seeded sampling); check worstDrawingError <= graphicalTolerance")
FIX.append(f.done())

f = Fx("D07-F30", "Practice problem P007 (plan P2): the balance mass given, the radius found",
       {"masses": masses(P2M), "correctionCases": [{"kind": "add", "given": "mass", "massKg": 2.5}, {"kind": "add", "given": "radius", "radiusM": 0.100}]})
f.num("unbalance", s7, S7); f.num("unbalanceAngle", a7, "angle")
f.num("givenMass.correctionRadius", s7 / 2.5, S7 / 2.5)
f.num("givenMass.correctionAngle", (a7 + math.pi) % TWO_PI, "angle")
f.num("givenRadius.correctionMass", s7 / 0.100, S7 / 0.100)
f.num("greatestWeightMoment", G * s7, G * S7)
FIX.append(f.done())

U8 = R.U8
f = Fx("D07-F31", "Practice problem P008: a grinding wheel at two speeds, and the speed limit for 50 N",
       {"unbalanceKgM": U8, "speedsRadPerS": [3000 * RPM, 3600 * RPM], "forceLimitN": 50.0,
        "correctionCases": [{"kind": "remove", "given": "radius", "radiusM": 0.100}], "heavySideAngleRad": 130.0 * RAD,
        "note": "lesson calculation; as a model run it is one effective mass with m r = 0.00085 kg m, at 130 degrees for the drilling part"})
f.num("force3000", (3000 * RPM) ** 2 * U8, (3000 * RPM) ** 2 * U8)
f.num("force3600", (3600 * RPM) ** 2 * U8, (3600 * RPM) ** 2 * U8)
f.num("ratio", (3600 * RPM) ** 2 * U8 / ((3000 * RPM) ** 2 * U8), 1.0)
f.num("speedLimitRadPerS", math.sqrt(50.0 / U8), math.sqrt(50.0 / U8))
f.num("speedLimitRevPerMin", math.sqrt(50.0 / U8) / RPM, math.sqrt(50.0 / U8) / RPM)
f.num("remove.correctionMass", U8 / 0.100, U8 / 0.100)
f.num("remove.correctionAngle", 130.0 * RAD, "angle")
FIX.append(f.done())

f, _ = run_case("D07-F32", "Assessment P101: the unbalance of three masses", R.P101)
FIX.append(f.done())

f, (xq, yq, sq, Sq, aq) = run_case("D07-F33", "Assessment P102: the polygon built to scale", R.P102,
                                   extra={"constructionScaleKgMPerUnit": 1.0e-3})
worst, tau, _, _ = graphical(R.P102, 1.0)
f.num("graphicalTolerance", tau, Sq)
f.num("worstDrawingError", worst, Sq, tol="calibration value (seeded sampling); check worstDrawingError <= graphicalTolerance")
FIX.append(f.done())

f, _ = run_case("D07-F34", "Assessment P103: the balance mass at 140 mm", R.P103, 0.140)
FIX.append(f.done())

opts = R.opts
f = Fx("D07-F35", "Assessment P104: which placements balance (options as trial masses)",
       {"masses": masses(R.P104), "trialOptions": {k: mass(*v) for k, v in opts.items()}})
x4, y4, s4, S4, a4 = U(R.P104)
f.num("unbalance", s4, S4); f.num("unbalanceAngle", a4, "angle")
for k, (m, r, t) in opts.items():
    left = math.hypot(*R.u_cart(R.P104 + [(m, r, t)]))
    f.num(f"option_{k}.residualShare", left / s4, 1.0)
f.exact("balancingSet", ["a", "e"], line_with("options leaving under 1 percent", (281, 281)))
for k, m, ln in (("a", s4 / 0.150, 282), ("e", s4 / 0.300, 283)):
    left = math.hypot(*R.u_cart(R.P104 + [(m, opts[k][1], 225.0)]))
    Sp = R.scale_of(R.P104 + [(m, opts[k][1], 225.0)])
    f.exact(f"option_{k}_exactMass.residualClosed", left <= R.ZERO_RULE * Sp, line_with(f"option {k} with the exact mass", (ln, ln)))
FIX.append(f.done())

f = Fx("D07-F36", "Assessment P105: 96 N at 1500 rev/min, at two new speeds",
       {"knownForceN": 96.0, "knownSpeedRadPerS": 1500 * RPM, "newSpeedsRadPerS": [2250 * RPM, 750 * RPM], "note": "lesson calculation"})
f.num("force2250", 96.0 * (2250 / 1500) ** 2, 96.0 * 2.25)
f.num("force750", 96.0 * (750 / 1500) ** 2, 96.0)
FIX.append(f.done())

f = Fx("D07-F37", "Assessment P106: the highest speed for a bearing force of 200 N",
       {"unbalanceKgM": 0.018, "forceLimitN": 200.0, "note": "lesson calculation"})
f.num("speedLimitRadPerS", math.sqrt(200.0 / 0.018), math.sqrt(200.0 / 0.018))
f.num("speedLimitRevPerMin", math.sqrt(200.0 / 0.018) / RPM, math.sqrt(200.0 / 0.018) / RPM)
FIX.append(f.done())

DA, DB = R.DA, R.DB
f = Fx("D07-F38", "Assessment P107: two discs on knife edges (one balanced, one not)",
       {"discA": {"masses": masses(DA)}, "discB": {"masses": masses(DB), "query": {"phiRad": 0.0}}})
xa, ya, sa, Sa, _ = U(DA)
f.d["expected"]["discA.unbalance"] = {"atMost": R.ZERO_RULE * Sa, "computed": sa}
f.d["tolerance"]["discA.unbalance"] = "zero rule (SSOT 2.3)"
f.d["source"]["discA.unbalance"] = f.full("discA.unbalance", sa)
f.exact("discA.balanced", sa <= R.ZERO_RULE * Sa, line_with("disc A: |U| kg m; balanced", (294, 294)))
xb2, yb2, sb2, Sb2, ab2 = U(DB)
f.num("discB.unbalance", sb2, Sb2); f.num("discB.unbalanceAngle", ab2, "angle")
gB, m0B, restB, _ = R.knife_edge(DB, "fixtures")
f.num("discB.restRotorAngle", restB, "angle")
f.num("discB.weightMoment", m0B, G * Sb2)
FIX.append(f.done())

f = Fx("D07-F39", "Assessment P108: the knife-edge moment with the heavy side level, before and after balancing",
       {"masses": masses([(1.0, 0.012, 0.0)]), "query": {"phiRad": 0.0},
        "note": "one effective mass with m r = 0.012 kg m at 0 degrees; sizeOfMoment is what the learner types, the sense is asked separately"})
f.num("weightMoment", R.moment_closed([(1.0, 0.012, 0.0)], 0.0), G * 0.012)
f.num("sizeOfMoment", abs(R.moment_closed([(1.0, 0.012, 0.0)], 0.0)), G * 0.012)
f.exact("senseAtRelease", "clockwise", line_with("clockwise", (300, 300)))
f.exact("weightMomentAfterExactCorrection", "rounding only (zero rule on U', any balance radius)", "by rule (SSOT 2.4 (5))")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F40
f = Fx("D07-F40", "The answer rule of SSOT 3.6 and the reading rule of 3.7 against the printed answers and the slips",
       {"rule": "|answer - expected| <= atol + rtol |expected|; angles within atol on the circle; choices on the exact set", "rtol": R.RT})
for i, (item, desc, ok) in enumerate(R.SLIPS):
    f.exact(f"check{i:02d}", {"item": item, "case": desc, "accepted": ok}, check_line(item, desc))
good = sum(1 for item, desc, ok in R.SLIPS
           if (ok if (desc.endswith("accepted") or "accepted (" in desc or desc.startswith("a reading")) else not ok))
f.exact("behavingAsIntended", f"{good} of {len(R.SLIPS)}",
        line_with(f"all marking checks behaving as intended", (1, len(OUT_LINES))))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- units of the rule cases
for d in FIX:
    if "unit" not in d:
        d["unit"] = {k: unit_of(k, v) for k, v in d["expected"].items()}
        for k in ("tolerance", "source"):
            d[k] = d.pop(k)

doc = {
    "topic": "D07",
    "title": "Rotating mass balance: one plane",
    "ssotRevision": "0.6",
    "status": "draft; T0 BLOCKED; not reviewed",
    "modelId": "d07-one-plane-balance",
    "modelVersion": "0.1.0",
    "conventionId": "rotor-ccw-v1",
    "units": "each case's 'unit' map gives the unit of every expected key: SI (kg, kg m, m, rad, rad/s, N, N m) unless it says rev/min or drawing unit; 1 is a pure number; inputs are SI, as their key names say",
    "generator": "reference/make_fixtures.py, from reference/d07_reference.py; values computed, never typed",
    "sourceKey": "d07:Ln is line n of reference/d07_reference_output.txt",
    "toleranceKey": "{rtol, atol}: |actual - expected| <= atol + rtol |expected| (SSOT 5.1: rtol 1e-9, atol 1e-9 times the natural scale); 'exact' for booleans, statuses and codes; angles (unit rad) are compared modulo 2 pi: reduce actual - expected to (-pi, pi] before the test",
    "encoding": "the string \"NaN\" stands for a non-finite number, which JSON cannot hold; 'base' names a fixture whose inputs are reused with the listed change",
    "fixtures": FIX,
}
# Numbers of the written lesson pages that no fixture holds (SSOT revision 0.6): section 12 of the output,
# appended. Each is checked against its own labelled line, as the fixture values are.
doc["written"] = {key: {"value": value, "unit": unit, "source": full_line("D07-12", key, value)}
                  for key, (value, unit) in R.WRITTEN.items()}
ids = [d["id"] for d in FIX]
assert ids == [f"D07-F{i}" for i in range(41)], ids
text = json.dumps(doc, indent=2, ensure_ascii=False) + "\n"
(HERE.parent / "draft" / "fixtures.json").write_bytes(text.encode("utf-8"))
print(f"wrote draft/fixtures.json: {len(FIX)} fixtures, {len(doc['written'])} written-page values, {len(text.encode('utf-8'))} bytes")
