#!/usr/bin/env python3
"""D08: write ../draft/fixtures.json, the fixtures of SSOT 5.1 as pure data.

Python 3.11 standard library only. It imports the topic's own reference script d08_reference.py
(nothing else of the repository), with that script's printing captured, checks that the captured text
is the committed d08_reference_output.txt, and computes every value with the script's own functions
and constants. Each number's source line (d08:Ln of d08_reference_output.txt, or d08x:Ln of
d08_extra_output.txt) is found mechanically: the value must be printed IN FULL (in SI or in the
display unit) on a line inside the window that SSOT 5.1 cites for the fixture, or on the line of
section E8 of d08_extra_output.txt that carries the fixture's identifier and key, or the run stops.
Every numeric expected value has its SI unit in the fixture's "units" map.
Rule cases (invalid inputs) carry their expected status and code, "by rule (SSOT 2.6)".

Run from this folder:  py -3.11 -B make_fixtures.py
A second run writes a byte-identical file (json.dumps with indent 2, ensure_ascii False, LF, final newline).
"""
import cmath
import contextlib
import io
import itertools
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
_buf = io.StringIO()
with contextlib.redirect_stdout(_buf):
    import d08_reference as R  # noqa: E402  (the topic's own reference script)
LINES = {
    "d08": (HERE / "d08_reference_output.txt").read_text(encoding="ascii").splitlines(),
    "d08x": (HERE / "d08_extra_output.txt").read_text(encoding="ascii").splitlines(),
}
if _buf.getvalue().splitlines() != LINES["d08"]:
    sys.exit("d08_reference_output.txt is not the current output of d08_reference.py: re-run it first")

RAD, RPMS = R.RAD, R.RPMS
TWO_PI = 2.0 * math.pi
RTOL = 1e-9
TOKEN = re.compile(r"(?<![A-Za-z0-9_.])-?\d+(?:\.\d+)?(?:e[+-]\d+)?(?![A-Za-z0-9_])")
FACTOR = {"si": 1.0, "mm": 1e3, "mm2": 1e6, "deg": 1.0 / RAD}


# ------------------------------------------------------------------------------------ sources
def prints(line, values):
    """True when the line prints one of the values in full (to rounding of a unit conversion)."""
    for t in TOKEN.findall(line):
        x = float(t)
        for y in values:
            if x == y or (y != 0 and math.isclose(x, y, rel_tol=1e-12)):
                return True
    return False


def about(key, book, k):
    """True when line k of the book is about the quantity of this key (its plane, bearing or phasor)."""
    name = key.split(".")[-1] if key else ""
    line = LINES[book][k - 1]
    if name.startswith(("correctionL", "correctionM", "correctionMass", "correctionAngle")):
        side = name[-1]
        for i in range(k, 0, -1):                       # the plane block the line stands in
            head = LINES[book][i - 1]
            if head.startswith("  plane "):
                return head.startswith(f"  plane {side}")
            if head.startswith(("  state", "  angle of", "  |U", "  couple phasor")):
                return False
        return False
    if name.startswith("unbalance"):
        return "|U|" in line or "angle of U (" in line or "force phasor" in line
    if name.startswith("couple"):
        return "U_z" in line or "couple" in line
    if name.startswith("bearingForceA"):
        return "bearing A" in line
    if name.startswith("bearingForceB"):
        return "bearing B" in line
    return True


def find(v, window, unit="si", book="d08", label=None):
    lo, hi = window
    x = v * FACTOR[unit]
    wanted = [v, x]
    if unit == "deg":
        wanted = [v, R.wrap_deg(x), x]
    # lines about the same quantity are tried first; among them, a line that prints the very digits of
    # the full value before one that prints it to rounding of the unit conversion; a line describing an
    # input mass is never a source
    digits = {R.full(y) for y in wanted}
    key = label.split(" ", 1)[1] if label else ""
    for same_quantity, exact_digits in ((True, True), (True, False), (False, True), (False, False)):
        for k in range(lo, hi + 1):
            line = LINES[book][k - 1]
            if line.startswith("  mass ") or (same_quantity and not about(key, book, k)):
                continue
            # a zero is taken only from a line of computed results, never from a description
            if v == 0 and "full" not in line and "F19" not in line:
                continue
            if (digits & set(TOKEN.findall(line))) if exact_digits else prints(line, wanted):
                return f"{book}:L{k}"
    if label is not None:
        for k, line in enumerate(LINES["d08x"], 1):
            if line.startswith(f"  {label} (") and prints(line, wanted):
                return f"d08x:L{k}"
    raise SystemExit(f"value {v!r} ({unit}, {label}) not printed in full on {book}:L{lo} to L{hi} or in section E8")


def line_with(text, window, book="d08"):
    lo, hi = window
    for k in range(lo, hi + 1):
        if text in LINES[book][k - 1]:
            return f"{book}:L{k}"
    raise SystemExit(f"text {text!r} not on {book}:L{lo} to L{hi}")


# ------------------------------------------------------------------------------------ inputs
def mass(m, r, tdeg, z):
    return {"massKg": m, "radiusM": r, "angleRad": tdeg * RAD, "axialM": z}


def model(ms, planes=(0.100, 0.700), radii=(0.125, 0.125), bearings=(0.0, 0.800), rpm=900.0, **extra):
    d = {"masses": [mass(*x) for x in ms],
         "planes": {"lM": planes[0], "mM": planes[1]},
         "correctionRadii": {"lM": radii[0], "mM": radii[1]},
         "bearings": {"aM": bearings[0], "bM": bearings[1]},
         "speedRadPerS": rpm * RPMS}
    d.update(extra)
    d["solverConfig"] = {}
    return d


def trial(m, tdeg):
    return {"massKg": m, "angleRad": tdeg * RAD}


def unit_of(key):
    """SI unit of a numeric expected value, from its key."""
    k = key.split(".")[-1]
    if k.endswith("Units"):
        return "drawing unit"
    if "Angle" in k:
        return "rad"
    if k.startswith(("ratio", "share")):
        return "1"
    if k.startswith(("coupleMoment", "coupleVector")):
        return "N m"
    if k.startswith(("bearingForce", "residualBearingForce", "totalForce")):
        return "N"
    if k.startswith("correctionMass"):
        return "kg"
    if k.startswith(("unbalance", "correction", "worstDrawingError", "bound", "residualUnbalance")) or k.endswith("KgM"):
        return "kg m"
    if k.startswith(("couple", "residualCouple", "worstCoupleReading")):
        return "kg m^2"
    raise SystemExit(f"no unit rule for the key {key!r}")


class Fx:
    def __init__(self, fid, purpose, inputs, window):
        self.d = {"id": fid, "purpose": purpose, "inputs": inputs, "expected": {}, "units": {}, "tolerance": {}, "source": {}}
        self.window = window

    def num(self, key, v, scale, unit="si", window=None, book="d08", tol=None):
        """scale: the natural scale of SSOT 5.1, or 'angle' for 1e-9 rad."""
        self.d["expected"][key] = v
        self.d["units"][key] = unit_of(key)
        if tol is not None:
            self.d["tolerance"][key] = tol
        elif scale == "angle":
            self.d["tolerance"][key] = {"rtol": 0.0, "atol": 1e-9}
        else:
            self.d["tolerance"][key] = {"rtol": RTOL, "atol": 1e-9 * scale}
        self.d["source"][key] = find(v, window or self.window, unit, book, f"{self.d['id']} {key}")

    def limit(self, key, at_most, source, computed=None):
        """A quantity that is zero in exact arithmetic: only an upper bound on its size is expected."""
        self.d["expected"][key] = {"atMost": at_most} if computed is None else {"atMost": at_most, "computed": computed}
        self.d["units"][key] = unit_of(key)
        self.d["tolerance"][key] = "upper bound (zero rule of SSOT 2.3 or rounding)"
        self.d["source"][key] = source

    def exact(self, key, v, source):
        self.d["expected"][key] = v
        if isinstance(v, float):
            self.d["units"][key] = unit_of(key)
        self.d["tolerance"][key] = "exact"
        self.d["source"][key] = source

    def done(self):
        if not self.d["units"]:
            del self.d["units"]
        return self.d


# ------------------------------------------------------------------------------------ one case
class Case:
    """Values of one input set, by the reference script's functions."""

    def __init__(self, ms, zL=0.100, zM=0.700, rL=0.125, rM=0.125, brg=(0.0, 0.800), rpm=900.0, zref=None):
        self.ms, self.zL, self.zM, self.rL, self.rM, self.brg = ms, zL, zM, rL, rM, brg
        self.zref = zL if zref is None else zref
        self.w = rpm * RPMS
        self.r = R.case("fixtures", ms, zL, zM, rL, rM, zref=self.zref, quiet=True)
        self.S = R.scale_s(ms)
        self.Sz = R.scale_sz(ms, self.zref) + self.S * abs(zM - zL)
        self.Sc = R.scale_sc(ms, zL, zM)
        self.fa, self.fb = R.lever_bearings(ms, brg[0], brg[1], self.w)
        self.FS = self.w ** 2 * self.S

    def phasors(self, f, window, size_window=None):
        """U, U_z and their angles."""
        r = self.r
        f.num("unbalance", r["U"], self.S, "mm" if r["U"] else "si", window)
        f.num("unbalanceAngle", r["Uang"] * RAD, "angle", "deg", window)
        f.num("couple", r["Uz"], self.Sz, "mm2", window)
        f.num("coupleAngle", r["Uzang"] * RAD, "angle", "deg", window)

    def corrections(self, f, window):
        r = self.r
        f.num("correctionL", r["CL"], self.Sc, "mm", window)
        f.num("correctionMassL", r["mL"], self.Sc / self.rL, "si", window)
        f.num("correctionAngleL", r["Lang"] * RAD, "angle", "deg", window)
        f.num("correctionM", r["CM"], self.Sc, "mm", window)
        f.num("correctionMassM", r["mM"], self.Sc / self.rM, "si", window)
        f.num("correctionAngleM", r["Mang"] * RAD, "angle", "deg", window)

    def bearings(self, f, window):
        r = self.r
        f.num("bearingForceA", abs(self.fa), self.FS, "si", window)
        f.num("bearingForceAAngle", R.ang_deg(self.fa.real, self.fa.imag) * RAD, "angle", "deg", window)
        f.num("bearingForceB", abs(self.fb), self.FS, "si", window)
        f.num("bearingForceBAngle", R.ang_deg(self.fb.real, self.fb.imag) * RAD, "angle", "deg", window)


def state(f, c, source):
    s = R.state_of(c.ms, c.zL, c.zM, c.zref)
    name = {"fully balanced (at rest and running)": "fully-balanced", "balanced at rest only": "balanced-at-rest-only",
            "unbalanced (rolls on knife edges)": "unbalanced"}[s]
    f.exact("balanceState", name, source)


def rule(fid, purpose, cases):
    """cases: list of (name, change, expected) against base D08-F1, expected by rule."""
    f = Fx(fid, purpose, {"base": "D08-F1", "cases": [{"name": n, "change": ch} for n, ch, _ in cases]}, (1, 1))
    for n, _, exp in cases:
        f.exact(n, exp, "by rule (SSOT 2.6)")
    return f.done()


def invalid(code):
    return {"status": "invalid-input", "code": code}


PRE = R.PRESET
FIX = []
SINGULAR_PLANES = {"status": "singular", "code": "d08.planes-coincide"}
UNDET = {"status": "underdetermined"}

# ---------------------------------------------------------------------------------- F0
c = Case(R.F0, 0.0, 1.0, 1.0, 1.0, (0.0, 1.0))
f = Fx("D08-F0", "Starter hand-check kept: one mass with m r = 0.1 kg m at z = 0.5 m, planes 0 and 1 m (plan HY-01)",
       model(R.F0, (0.0, 1.0), (1.0, 1.0), (0.0, 1.0)), (142, 163))
f.num("correctionL", c.r["CL"], c.Sc, "si")
f.num("correctionMassL", c.r["mL"], c.Sc, "si")
f.num("correctionAngleL", c.r["Lang"] * RAD, "angle", "deg")
f.num("correctionM", c.r["CM"], c.Sc, "si")
f.num("correctionMassM", c.r["mM"], c.Sc, "si")
f.num("correctionAngleM", c.r["Mang"] * RAD, "angle", "deg")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F1
p = Case(PRE)
f = Fx("D08-F1", "Ordinary nominal case: the preset", model(PRE), (8, 30))
f.num("unbalanceX", p.r["ux"], p.S, "si")
f.num("unbalanceY", p.r["uy"], p.S, "si")
p.phasors(f, (8, 30))
f.num("coupleX", p.r["cx"], p.Sz, "si")
f.num("coupleY", p.r["cy"], p.Sz, "si")
p.corrections(f, (8, 30))
p.bearings(f, (8, 30))
state(f, p, line_with("unbalanced", (8, 30)))
corr = PRE + [(p.r["mL"], 0.125, p.r["Lang"], 0.1), (p.r["mM"], 0.125, p.r["Mang"], 0.7)]
a, b, _ = R.samples_bearings(corr, 0.0, 0.8, p.w)
f.limit("bearingForceAfterCorrection", RTOL * p.FS, find(max(a, b), (8, 30), label="D08-F1 bearingForceAfterCorrection"),
        max(a, b))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F2
planes_ref = [0.0, 0.700, 0.400, -0.350, 1.500]
f = Fx("D08-F2", "Reference-plane invariance: the corrections do not depend on referenceM (misconception M-d)",
       {"base": "D08-F1", "referencesM": planes_ref}, (32, 37))
for i, z in enumerate(planes_ref):
    q = Case(PRE, zref=z)
    ln = (33 + i, 33 + i)
    f.num(f"reference{i}.couple", q.r["Uz"], q.Sz, "mm2", ln)
    f.num(f"reference{i}.correctionL", p.r["CL"], p.Sc, "mm", (8, 30))
    f.num(f"reference{i}.correctionM", p.r["CM"], p.Sc, "mm", (8, 30))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F3
f = Fx("D08-F3", "Datum invariance: every z (masses, planes, bearings) shifted by +0.25 m",
       {"base": "D08-F1", "shiftM": 0.25}, (39, 40))
f.num("correctionMassL", p.r["mL"], p.Sc / 0.125, "si", (8, 30))
f.num("correctionMassM", p.r["mM"], p.Sc / 0.125, "si", (8, 30))
f.num("bearingForceA", abs(p.fa), p.FS, "si", (8, 30))
f.num("bearingForceB", abs(p.fb), p.FS, "si", (8, 30))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F4
f = Fx("D08-F4", "Property: bearing loads go with the square of the speed",
       {"base": "D08-F1", "speedsRadPerS": [450 * RPMS, 1800 * RPMS]}, (42, 45))
for rpm in (450, 1800):
    q = Case(PRE, rpm=rpm)
    f.num(f"bearingForceA{rpm}", abs(q.fa), q.FS)
    f.num(f"bearingForceB{rpm}", abs(q.fb), q.FS)
f.num("ratio1800To900", abs(Case(PRE, rpm=1800).fa) / abs(p.fa), 4.0, window=(42, 45))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F5
c = Case(R.PAIR)
f = Fx("D08-F5", "Activity A001: two equal masses opposite, balanced at rest only", model(R.PAIR), (47, 73))
f.limit("unbalance", R.ZERO * c.S, line_with("|U| (kg m, full)", (47, 73)), c.r["U"])
f.exact("unbalanceAngle", UNDET, "by rule (SSOT 2.3)")
f.num("couple", c.r["Uz"], c.Sz, "si")
f.num("coupleAngle", c.r["Uzang"] * RAD, "angle", "deg")
state(f, c, line_with("state of the shaft", (47, 73)))
f.num("coupleMoment", c.w ** 2 * c.r["Uz"], c.w ** 2 * c.Sz)
f.num("bearingForceA", abs(c.fa), c.FS)
f.num("bearingForceB", abs(c.fb), c.FS)
f.num("bearingForceAAngle", R.ang_deg(c.fa.real, c.fa.imag) * RAD, "angle", "deg")
f.num("bearingForceBAngle", R.ang_deg(c.fb.real, c.fb.imag) * RAD, "angle", "deg")
f.num("correctionMassL", c.r["mL"], c.Sc / 0.125)
f.num("correctionAngleL", c.r["Lang"] * RAD, "angle", "deg")
f.num("correctionMassM", c.r["mM"], c.Sc / 0.125)
f.num("correctionAngleM", c.r["Mang"] * RAD, "angle", "deg")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F6
one = Case(R.ONE)
one_m, one_t = R.ONE[-1][0], R.ONE[-1][2]
f = Fx("D08-F6", "Activity A002: one plane is not enough", model(PRE, trial={"l": trial(one_m, one_t)}), (75, 102))
f.limit("residualUnbalance", R.ZERO * one.S, line_with("|U| (kg m, full)", (75, 102)), one.r["U"])
f.exact("residualForceBalanced", True, line_with("balanced at rest only", (75, 102)))
f.num("residualCouple", one.r["Uz"], one.Sz, "si")
f.num("residualCoupleAngle", one.r["Uzang"] * RAD, "angle", "deg")
f.exact("residualCoupleBalanced", False, line_with("balanced at rest only", (75, 102)))
f.num("coupleMoment", one.w ** 2 * one.r["Uz"], one.w ** 2 * one.Sz)
f.num("residualBearingForceA", abs(one.fa), one.FS)
f.num("residualBearingForceB", abs(one.fb), one.FS)
FIX.append(f.done())


# ---------------------------------------------------------------------------------- F7
def with_trials(tL, tM):
    return PRE + [(p.r["mL"], 0.125, tL, 0.1), (p.r["mM"], 0.125, tM, 0.7)]


f = Fx("D08-F7", "Activity A003: both balance masses placed at chosen angles",
       {"base": "D08-F1", "trialMasses": {"lKg": p.r["mL"], "mKg": p.r["mM"]},
        "trialAngleSetsRad": {"at208_44": [208 * RAD, 44 * RAD], "at0_0": [0.0, 0.0],
                              "exact": [p.r["Lang"] * RAD, p.r["Mang"] * RAD]}}, (104, 129))
for key, tL, tM, ln in (("at208_44", 208.0, 44.0, (122, 122)), ("at0_0", 0.0, 0.0, (129, 129))):
    fa, fb = R.lever_bearings(with_trials(tL, tM), 0.0, 0.8, p.w)
    f.num(f"{key}.residualBearingForceA", abs(fa), p.FS, window=ln)
    f.num(f"{key}.residualBearingForceB", abs(fb), p.FS, window=ln)
for tM, ln in ((43.0, (110, 110)), (44.0, (111, 111))):
    left = abs(complex(p.r["cx"], p.r["cy"]) + cmath.rect(p.r["CM"] * 0.6, tM * RAD))
    f.num(f"couplePlaneM{int(tM)}.residualCouple", left, p.Sz, "mm2", ln)
f.exact("exact.residualForceBalanced", True, line_with("exact angles: loads", (104, 129)))
f.exact("exact.residualCoupleBalanced", True, line_with("exact angles: loads", (104, 129)))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F8
f = Fx("D08-F8", "Diagram scales of the Experiment (drawing units)",
       {"base": "D08-F1", "forceScaleKgMPerUnit": 0.002, "coupleScaleKgM2PerUnit": 0.001}, (131, 139))
for i, (length, _) in enumerate(R.arrows_couple(PRE, 0.1, 0.001)):
    f.num(f"coupleArrow{i + 1}Units", length, length, window=(132, 132))
f.num("closingCoupleUnits", p.r["CM"] * 0.6 / 0.001, p.r["CM"] * 0.6 / 0.001, window=(134, 134))
for i, (length, _) in enumerate(R.arrows_force(PRE, 0.002)):
    f.num(f"forceArrow{i + 1}Units", length, length, window=(135, 135))
f.num("forceArrowMUnits", p.r["CM"] / 0.002, p.r["CM"] / 0.002, window=(135, 135))
f.num("closingForceUnits", p.r["CL"] / 0.002, p.r["CL"] / 0.002, window=(136, 137))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F9
sweep_m = [0, 40, 42, 43, 44, 45, 46, 50]
sweep_l = [205, 206, 207, 208, 209, 210]
f = Fx("D08-F9", "Activity A003: closed markers over whole degrees",
       {"base": "D08-F1", "trialMasses": {"lKg": p.r["mL"], "mKg": p.r["mM"]},
        "mOnlyAnglesDeg": sweep_m, "lAnglesDegWithMAt44": sweep_l,
        "coupleClosedBelowKgM2": 0.5 * 0.001, "forceClosedBelowKgM": 0.5 * 0.002}, (104, 126))
for tM in sweep_m:
    left = abs(complex(p.r["cx"], p.r["cy"]) + cmath.rect(p.r["CM"] * 0.6, tM * RAD))
    ln = line_with(f"M at {tM} deg:", (107, 114))
    f.exact(f"m{tM}.coupleClosed", left < 0.0005, ln)
for tL in sweep_l:
    left = R.size(R.comp_force(with_trials(float(tL), 44.0)))
    ln = line_with(f"L at {tL} deg:", (116, 121))
    f.exact(f"l{tL}.forceClosed", left < 0.001, ln)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F10
f = Fx("D08-F10", "Coincident correction planes",
       model(PRE, (0.400, 0.400)), (168, 169))
for k in ("correctionL", "correctionM", "correctionMassL", "correctionMassM", "correctionAngleL", "correctionAngleM"):
    f.exact(k, SINGULAR_PLANES, line_with("singular", (168, 168)))
f.num("unbalance", p.r["U"], p.S, "mm", (8, 30))
f.num("bearingForceA", abs(p.fa), p.FS, "si", (8, 30))
f.num("bearingForceB", abs(p.fb), p.FS, "si", (8, 30))
f.exact("balanceState", "unbalanced", line_with("unbalanced", (8, 30)))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F11
gaps = [0.6, 0.1, 0.01, 0.001, 0.0001]
f = Fx("D08-F11", "Close planes: heavier masses, then infeasible",
       {"base": "D08-F1", "planesCentreM": 0.4, "planeGapsM": gaps}, (170, 175))
for i, g in enumerate(gaps):
    q = Case(PRE, 0.4 - g / 2, 0.4 + g / 2)
    ln = (171 + i, 171 + i)
    for side, key in (("L", "mL"), ("M", "mM")):
        v = q.r[key]
        if v > 100.0:
            f.exact(f"gap{i}.correctionMass{side}", {"status": "infeasible", "code": "d08.correction-too-heavy"},
                    find(v, ln))
        else:
            f.num(f"gap{i}.correctionMass{side}", v, q.Sc / 0.125, window=ln)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F12
c = Case(R.ARM0, 0.1, 0.7, 0.1, 0.1)
f = Fx("D08-F12", "Every mass in plane L: zero couple arm", model(R.ARM0, (0.1, 0.7), (0.1, 0.1)), (176, 194))
f.limit("couple", R.ZERO * c.Sz, line_with("|U_z| (kg m^2, full)", (176, 194)), c.r["Uz"])
f.exact("coupleAngle", UNDET, "by rule (SSOT 2.3)")
f.limit("correctionMassM", R.ZERO * c.Sc / 0.1, line_with("mass at 100 mm", (189, 194)), c.r["mM"])
f.exact("correctionAngleM", UNDET, "by rule (SSOT 2.3)")
f.num("correctionMassL", c.r["mL"], c.Sc / 0.1)
f.num("correctionAngleL", c.r["Lang"] * RAD, "angle", "deg")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F13
ONEM = [(0.5, 0.1, 30.0, 0.7)]
c = Case(ONEM, 0.1, 0.7, 0.1, 0.1)
f = Fx("D08-F13", "One mass in plane M: no correction needed in L", model(ONEM, (0.1, 0.7), (0.1, 0.1)), (195, 210))
f.limit("correctionMassL", R.ZERO * c.Sc / 0.1, line_with("mass at 100 mm", (204, 206)), c.r["mL"])
f.exact("correctionAngleL", UNDET, "by rule (SSOT 2.3)")
f.num("correctionMassM", c.r["mM"], c.Sc / 0.1)
f.num("correctionAngleM", c.r["Mang"] * RAD, "angle", "deg")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F14
c = Case(R.FULL, 0.0, 0.6, 0.1, 0.1, (0.0, 0.6), 1500.0)
f = Fx("D08-F14", "Already balanced", model(R.FULL, (0.0, 0.6), (0.1, 0.1), (0.0, 0.6), 1500.0), (213, 233))
state(f, c, line_with("fully balanced", (213, 233)))
f.limit("unbalance", R.ZERO * c.S, line_with("|U| (kg m, full)", (213, 233)), c.r["U"])
f.limit("couple", R.ZERO * c.Sz, line_with("|U_z| (kg m^2, full)", (213, 233)), c.r["Uz"])
for k in ("unbalanceAngle", "coupleAngle", "correctionAngleL", "correctionAngleM"):
    f.exact(k, UNDET, "by rule (SSOT 2.3)")
f.limit("correctionMassL", R.ZERO * c.Sc / 0.1, line_with("mass at 100 mm", (213, 233)), c.r["mL"])
f.limit("correctionMassM", R.ZERO * c.Sc / 0.1, line_with("mass at 100 mm", (224, 233)), c.r["mM"])
f.limit("bearingForceA", RTOL * c.FS, line_with("bearing A", (213, 233)), abs(c.fa))
f.limit("bearingForceB", RTOL * c.FS, line_with("bearing B", (213, 233)), abs(c.fb))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F15
f = Fx("D08-F15", "Coincident bearings", model(PRE, bearings=(0.300, 0.300)), (235, 235))
for k in ("bearingForceA", "bearingForceB"):
    f.exact(k, {"status": "singular", "code": "d08.bearings-coincide"}, line_with("F15", (235, 235)))
f.num("correctionMassL", p.r["mL"], p.Sc / 0.125, window=(8, 30))
f.num("correctionMassM", p.r["mM"], p.Sc / 0.125, window=(8, 30))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F16
orders = [list(o) for o in itertools.permutations([0, 1, 2])]
f = Fx("D08-F16", "Property: the order of the masses does not matter", {"base": "D08-F1", "massOrders": orders}, (236, 236))
f.num("correctionMassL", p.r["mL"], p.Sc / 0.125, window=(8, 30))
f.num("correctionMassM", p.r["mM"], p.Sc / 0.125, window=(8, 30))
f.limit("largestChangeOfCorrectionsKgM", 1e-9 * p.Sc, line_with("F16", (236, 236)))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F17
f = Fx("D08-F17", "Preset at rest, with export", model(PRE, rpm=0.0), (237, 237))
for k in ("bearingForceA", "bearingForceB", "coupleMoment"):
    f.exact(k, 0.0, line_with("F17", (237, 237)) if k != "coupleMoment" else "by rule (SSOT 2.4 (1))")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F18
q = Case(R.BIG, -3.0, 3.0, 2.0, 2.0)
f = Fx("D08-F18", "Upper domain and the infeasible edge", model(R.BIG, (-3.0, 3.0), (2.0, 2.0)), (238, 238))
f.num("correctionMassL", q.r["mL"], q.Sc / 2.0)
f.exact("correctionMassM", {"status": "infeasible", "code": "d08.correction-too-heavy"}, find(q.r["mM"], (238, 238)))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F19
OUT = [(1.0, 0.1, 0.0, -0.1)]
c = Case(OUT, 0.0, 0.5, 0.1, 0.1)
f = Fx("D08-F19", "A mass outside the planes: lever shares 1.2 (L) and -0.2 (M)", model(OUT, (0.0, 0.5), (0.1, 0.1)), (239, 239))
f.num("shareL", (0.5 - (-0.1)) / 0.5, 1.0)
f.num("shareM", (-0.1 - 0.0) / 0.5, 1.0)
f.num("correctionMassL", c.r["mL"], c.Sc / 0.1, window=(55, 55), book="d08x")
f.num("correctionAngleL", c.r["Lang"] * RAD, "angle", "deg", (56, 56), "d08x")
f.num("correctionMassM", c.r["mM"], c.Sc / 0.1, window=(55, 55), book="d08x")
f.num("correctionAngleM", c.r["Mang"] * RAD, "angle", "deg", (56, 56), "d08x")
FIX.append(f.done())


# ---------------------------------------------------------------------------------- F20 to F23
def ch(path, value):
    return {path: value}


FIX.append(rule("D08-F20", "Invalid mass and mass count", [
    ("massZero", ch("masses[0].massKg", 0.0), invalid("d08.mass-not-positive")),
    ("massNegative", ch("masses[0].massKg", -0.1), invalid("d08.mass-not-positive")),
    ("noMasses", ch("masses", []), invalid("d08.mass-count")),
    ("sevenMasses", ch("masses", [mass(*PRE[i % 3]) for i in range(7)]), invalid("d08.mass-count")),
]))
FIX.append(rule("D08-F21", "Values outside the domains of SSOT 2.2", [
    ("radiusNegative", ch("masses[0].radiusM", -0.01), invalid("d08.out-of-range")),
    ("radiusTooLarge", ch("masses[0].radiusM", 2.001), invalid("d08.out-of-range")),
    ("angleFullTurn", ch("masses[0].angleRad", TWO_PI), invalid("d08.out-of-range")),
    ("axialTooLarge", ch("masses[0].axialM", 3.001), invalid("d08.out-of-range")),
    ("speedNegative", ch("speedRadPerS", -1.0), invalid("d08.speed-negative")),
    ("speedTooLarge", ch("speedRadPerS", 1000.001), invalid("d08.out-of-range")),
]))
FIX.append(rule("D08-F22", "Cross-field rules and a zero correction radius", [
    ("planeOrder", {"planes.lM": 0.7, "planes.mM": 0.1}, invalid("d08.plane-order")),
    ("bearingOrder", {"bearings.aM": 0.8, "bearings.bM": 0.0}, invalid("d08.bearing-order")),
    ("zeroRadiusL", ch("correctionRadii.lM", 0.0), invalid("d08.correction-radius-zero")),
]))
FIX.append(rule("D08-F23", "Non-finite value, unknown key, rotor angle outside the turn", [
    ("massNaN", ch("masses[0].massKg", "NaN"), invalid("d08.not-valid")),
    ("extraKey", ch("phase", 0.0), invalid("d08.not-valid")),
    ("queryBelow", ch("query.phiRad", -0.01), {"status": "unsupported", "code": "d08.rotor-angle-out-of-range"}),
    ("queryAbove", ch("query.phiRad", TWO_PI + 0.01), {"status": "unsupported", "code": "d08.rotor-angle-out-of-range"}),
]))


# ---------------------------------------------------------------------------------- F24 to F31
def solved(fid, purpose, ms, window, planes, radii, brg, rpm, zref=None, loads=True, stated=None):
    c = Case(ms, planes[0], planes[1], radii[0], radii[1], brg, rpm, zref)
    extra = {} if zref is None else {"referenceM": zref}
    f = Fx(fid, purpose, model(ms, planes, radii, brg, rpm, **extra), window)
    if c.r["U"] > R.ZERO * c.S:
        f.num("unbalance", c.r["U"], c.S, "mm")
        f.num("unbalanceAngle", c.r["Uang"] * RAD, "angle", "deg")
    else:
        f.limit("unbalance", R.ZERO * c.S, line_with("|U| (kg m, full)", window), c.r["U"])
        f.exact("unbalanceAngle", UNDET, "by rule (SSOT 2.3)")
    f.num("couple", c.r["Uz"], c.Sz, "mm2")
    f.num("coupleAngle", c.r["Uzang"] * RAD, "angle", "deg")
    c.corrections(f, window)
    if loads:
        f.num("bearingForceA", abs(c.fa), c.FS)
        f.num("bearingForceB", abs(c.fb), c.FS)
    if c.r["U"] <= R.ZERO * c.S:
        f.num("coupleMoment", c.w ** 2 * c.r["Uz"], c.w ** 2 * c.Sz)
    state(f, c, line_with("state of the shaft", window))
    return f, c


f, _ = solved("D08-F24", "Worked problem P001", R.P001, (244, 267), (0.0, 0.75), (0.15, 0.15), (0.0, 0.75), 600.0)
FIX.append(f.done())

f, c = solved("D08-F25", "Worked problem P002, by drawing", R.P002, (269, 301), (0.0, 0.6), (0.1, 0.1), (0.0, 0.8), 900.0, loads=False)
f.d["inputs"].update(constructionForceKgMPerUnit=0.002, constructionCoupleKgM2PerUnit=0.001)
for key, scale in (("worst_M", "tau_M"), ("tau_M", "tau_M"), ("worst_L", "tau_L"), ("tau_L", "tau_L")):
    name = {"worst_M": "worstDrawingErrorM", "tau_M": "boundM", "worst_L": "worstDrawingErrorL", "tau_L": "boundL"}[key]
    f.num(name, R.g2[key], R.g2[scale], "mm", (298, 301),
          tol="calibration value (seeded sampling); check the worst error <= its bound" if key.startswith("worst") else None)
FIX.append(f.done())

f, _ = solved("D08-F26", "Worked problem P003: an overhung mass", R.P003, (303, 324), (0.0, 0.5), (0.1, 0.1), (0.0, 0.5), 1000.0)
FIX.append(f.done())
f, _ = solved("D08-F27", "Worked problem P004: balanced at rest only", R.P004, (326, 347), (0.0, 0.5), (0.1, 0.1), (0.0, 0.5), 1500.0)
FIX.append(f.done())
f, _ = solved("D08-F28", "Practice problem P005", R.P005, (349, 371), (0.0, 0.6), (0.12, 0.12), (0.0, 0.6), 750.0)
FIX.append(f.done())

f, c = solved("D08-F29", "Practice problem P006, by drawing", R.P006, (373, 405), (0.0, 0.7), (0.12, 0.12), (0.0, 0.8), 900.0, loads=False)
f.d["inputs"].update(constructionForceKgMPerUnit=0.002, constructionCoupleKgM2PerUnit=0.001)
for key, scale in (("worst_M", "tau_M"), ("tau_M", "tau_M"), ("worst_L", "tau_L"), ("tau_L", "tau_L")):
    name = {"worst_M": "worstDrawingErrorM", "tau_M": "boundM", "worst_L": "worstDrawingErrorL", "tau_L": "boundL"}[key]
    f.num(name, R.g6[key], R.g6[scale], "mm", (402, 405),
          tol="calibration value (seeded sampling); check the worst error <= its bound" if key.startswith("worst") else None)
FIX.append(f.done())

f, _ = solved("D08-F30", "Practice problem P007: moments about plane M", R.P007, (407, 428), (0.05, 0.55), (0.1, 0.1),
              (0.0, 0.8), 900.0, zref=0.55, loads=False)
f.d["inputs"]["referencesM"] = [0.55, 0.05]
f.limit("largestChangeBetweenReferencesKgM", 1e-9 * R.scale_sc(R.P007, 0.05, 0.55), line_with("P007 change", (427, 427)))
FIX.append(f.done())
f, _ = solved("D08-F31", "Practice problem P008: three equal m r", R.P008, (429, 452), (0.0, 0.6), (0.1, 0.1), (0.0, 0.6), 1200.0)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F32
shafts = {"A": R.SA, "B": R.SB, "C": R.SC}
SHAFT = {"A": "P", "B": "Q", "C": "R"}      # the names the learner sees
f = Fx("D08-F32", "Assessment P101: three shafts P, Q, R (printed as A, B, C in the reference output)",
       {"shafts": {SHAFT[k]: model(v, (0.0, 0.5), (0.1, 0.1), (0.0, 0.8), 900.0) for k, v in shafts.items()}}, (457, 509))
wins = {"A": (457, 472), "B": (475, 490), "C": (492, 509)}
for k, ms in shafts.items():
    first = next(i for i in range(457, 510) if LINES["d08"][i - 1].startswith(f"P101 shaft {k}"))
    q = Case(ms, 0.0, 0.5, 0.1, 0.1)
    w = (first, first + 17)
    name = {"fully balanced (at rest and running)": "fully-balanced", "balanced at rest only": "balanced-at-rest-only",
            "unbalanced (rolls on knife edges)": "unbalanced"}[R.state_of(ms, 0.0, 0.5, 0.0)]
    f.exact(f"{SHAFT[k]}.balanceState", name, line_with("state of the shaft", w))
    if k == "B":
        f.num("Q.couple", q.r["Uz"], q.Sz, "si", w)
        f.num("Q.coupleAngle", q.r["Uzang"] * RAD, "angle", "deg", w)
    if k == "C":
        f.num("R.unbalance", q.r["U"], q.S, "si", w)
        f.num("R.unbalanceAngle", q.r["Uang"] * RAD, "angle", "deg", w)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F33
c = Case(R.P102, 0.0, 0.6, 0.1, 0.1)
f = Fx("D08-F33", "Assessment P102: build both polygons",
       model(R.P102, (0.0, 0.6), (0.1, 0.1), referenceM=0.0, constructionForceKgMPerUnit=0.0015,
             constructionCoupleKgM2PerUnit=0.0005), (511, 541))
f.limit("unbalance", R.ZERO * c.S, line_with("|U| (kg m, full)", (511, 541)), c.r["U"])
f.exact("forceBalanced", True, line_with("balanced at rest only", (511, 541)))
f.num("couple", c.r["Uz"], c.Sz, "si")
f.num("coupleAngle", c.r["Uzang"] * RAD, "angle", "deg")
state(f, c, line_with("balanced at rest only", (511, 541)))
f.num("coupleReadingBound", R.g102["tau_c"], R.g102["tau_c"], "mm2", (539, 540))
f.num("worstCoupleReading", R.g102["worst_c"], R.g102["tau_c"], "mm2", (539, 540),
      tol="calibration value (seeded sampling); check worstCoupleReading <= coupleReadingBound")
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F34, F35
f, _ = solved("D08-F34", "Assessment P103: two balance masses", R.P103, (543, 564), (0.05, 0.65), (0.12, 0.12),
              (0.0, 0.8), 900.0, loads=False)
FIX.append(f.done())
f, _ = solved("D08-F35", "Assessment P104: a mass beyond plane M, moments about M", R.P104, (565, 584), (0.0, 0.6), (0.1, 0.1),
              (0.0, 0.8), 900.0, zref=0.6, loads=False)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F36, F37
for fid, purpose, ms, rpm, win in (("D08-F36", "Assessment P105: bearing loads", R.P105, 1500.0, (585, 609)),
                                   ("D08-F37", "Assessment P106: a pure couple", R.P106, 1800.0, (610, 634))):
    c = Case(ms, 0.0, 0.6, 0.1, 0.1, (0.0, 0.6), rpm)
    f = Fx(fid, purpose, model(ms, (0.0, 0.6), (0.1, 0.1), (0.0, 0.6), rpm), win)
    f.num("bearingForceA", abs(c.fa), c.FS)
    f.num("bearingForceB", abs(c.fb), c.FS)
    if fid == "D08-F36":
        f.exact("bearingForcesAfterTwoPlaneBalancing", "zero",
                line_with("largest bearing load after both corrections", win))
    if fid == "D08-F37":
        f.num("coupleMoment", c.w ** 2 * c.r["Uz"], c.w ** 2 * c.Sz)
        f.exact("bearingForceDirections", "opposite", line_with("bearing B", win))
    FIX.append(f.done())

# ---------------------------------------------------------------------------------- F38
P107c = R.P107c
c = Case(P107c, 0.1, 0.6, 0.1, 0.1, (0.0, 0.7), 1000.0)
f = Fx("D08-F38", "Assessment P107: after a one-plane correction",
       model(R.P107, (0.1, 0.6), (0.1, 0.1), (0.0, 0.7), 1000.0, trial={"l": trial(R.m107, R.t107)}), (636, 658))
f.exact("residualForceBalanced", True, line_with("balanced at rest only", (636, 658)))
f.num("coupleMoment", c.w ** 2 * c.r["Uz"], c.w ** 2 * c.Sz)
f.num("residualBearingForceA", abs(c.fa), c.FS)
f.num("residualBearingForceB", abs(c.fb), c.FS)
f.exact("bearingForceDirections", "opposite", line_with("bearing B", (636, 658)))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F39
pairs = [(0.0, 0.6), (0.25, 0.35), (0.2995, 0.3005)]
f = Fx("D08-F39", "Assessment P108: planes close together",
       {"masses": [mass(*x) for x in R.P108], "planePairs": [{"lM": a, "mM": b} for a, b in pairs],
        "correctionRadii": {"lM": 0.1, "mM": 0.1}, "solverConfig": {}}, (660, 697))
for i, (a, b) in enumerate(pairs):
    q = Case(R.P108, a, b, 0.1, 0.1)
    f.num(f"pair{i}.correctionMassL", q.r["mL"], q.Sc / 0.1)
    f.num(f"pair{i}.correctionMassM", q.r["mM"], q.Sc / 0.1)
f.num("ratioGap100ToGap600", R.r108b["mM"] / R.r108a["mM"], 6.0)
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F40
f = Fx("D08-F40", "The answer rule of SSOT 3.6 and the reading rule of 3.7 against the printed answers and the slips, assessment and practice",
       {"rule": "|answer - expected| <= atol + rtol |expected|; angles within atol on the circle", "rtol": R.RT}, (748, 771))
for i, (label, ok) in enumerate(R.CHECKS):
    f.exact(f"check{i:02d}", {"case": label, "behavesAsIntended": ok}, line_with(label, (750, 771)))
good = sum(1 for _, ok in R.CHECKS if ok)
f.exact("behavingAsIntended", f"{good} of {len(R.CHECKS)}", line_with("items behaving as intended", (750, 771)))


def printed_ok(q):
    return (R.accept(float(R.sf(q["mL"], 3)), q["mL"], 0.0005) and R.accept(float(R.sf(q["mM"], 3)), q["mM"], 0.0005)
            and R.accept_ang(round(q["Lang"], 1), q["Lang"]) and R.accept_ang(round(q["Mang"], 1), q["Mang"]))


q5 = Case(R.P005, 0.0, 0.6, 0.12, 0.12, (0.0, 0.6), 750.0)
q6 = Case(R.P006, 0.0, 0.7, 0.12, 0.12)
q7 = Case(R.P007, 0.05, 0.55, 0.1, 0.1, zref=0.55)
q8 = Case(R.P008, 0.0, 0.6, 0.1, 0.1, (0.0, 0.6), 1200.0)
cm500 = -complex(q5.r["cx"], q5.r["cy"]) / 0.5              # P005: divided by 500 mm, not the 600 mm gap
u5 = complex(q5.r["ux"], q5.r["uy"])
z_as_arm = math.hypot(*R.comp_couple(R.P007, 0.0)) / 0.5 / 0.1     # P007: z used as the arm about M
PRACTICE = [
    ("P005: printed answers and loads accepted", True,
     printed_ok(q5.r) and all(R.accept(float(R.sf(abs(v), 3)), abs(v), 0.05) for v in (q5.fa, q5.fb))),
    ("P005: couple divided by 500 mm (mass in M)", False, R.accept(abs(cm500) / 0.12, q5.r["mM"], 0.0005)),
    ("P005: couple divided by 500 mm (mass in L)", False, R.accept(abs(-u5 - cm500) / 0.12, q5.r["mL"], 0.0005)),
    ("P005: M mass left out of the force sum (mass in L)", False, R.accept(abs(u5) / 0.12, q5.r["mL"], 0.0005)),
    ("P006: printed answers accepted", True, printed_ok(q6.r)),
    ("P007: printed answers accepted", True, printed_ok(q7.r)),
    ("P007: L mass placed along the closing side (angle)", False,
     R.accept_ang(R.wrap_deg(q7.r["Lang"] + 180.0), q7.r["Lang"])),
    ("P007: z used as the arm (mass in L)", False, R.accept(z_as_arm, q7.r["mL"], 0.0005)),
    ("P008: printed load and masses accepted", True,
     printed_ok(q8.r) and R.accept(float(R.sf(abs(q8.fa), 3)), abs(q8.fa), 0.05)),
]
for i, (label, wanted, got) in enumerate(PRACTICE):
    f.exact(f"practiceCheck{i:02d}", {"case": label, "behavesAsIntended": got == wanted},
            line_with(label, (1, len(LINES["d08x"])), "d08x"))
good = sum(1 for _, wanted, got in PRACTICE if got == wanted)
f.exact("practiceBehavingAsIntended", f"{good} of {len(PRACTICE)}",
        line_with("practice items behaving as intended", (1, len(LINES["d08x"])), "d08x"))
FIX.append(f.done())

# ---------------------------------------------------------------------------------- F41
phis = [0.0, math.pi / 2, TWO_PI]
f = Fx("D08-F41", "Query of the preset run at rotor angles; seam; the couple vector leads U_z by 90 deg",
       {"base": "D08-F1", "query": {"phiRad": phis}}, (866, 888))
fa0, fb0 = R.lever_bearings(PRE, 0.0, 0.8, p.w)
u0 = complex(p.r["ux"], p.r["uy"]) * p.w ** 2
c0 = 1j * complex(p.r["cx"], p.r["cy"]) * p.w ** 2
for i, (deg, printed) in enumerate(((0.0, 0), (90.0, 90), (360.0, 360))):
    turn = cmath.rect(1.0, 0.0 if deg == 360.0 else deg * RAD)
    for key, v, scale, tag in (("bearingForceA", fa0 * turn, p.FS, "bearing A Fx"),
                               ("bearingForceB", fb0 * turn, p.FS, "bearing B Fx"),
                               ("totalForce", u0 * turn, p.FS, "total force"),
                               ("coupleVector", c0 * turn, p.w ** 2 * p.Sz, "couple vector about L")):
        ln = next(k for k in range(866, 889) if LINES["d08"][k - 1].strip().startswith(f"phi = {printed} deg: {tag}"))
        f.num(f"phi{i}.{key}X", v.real, scale, window=(ln, ln))
        f.num(f"phi{i}.{key}Y", v.imag, scale, window=(ln, ln))
FIX.append(f.done())

doc = {
    "topic": "D08",
    "title": "Rotating mass balance: two planes",
    "ssotRevision": "0.6",
    "status": "draft; T0 BLOCKED; not reviewed",
    "modelId": "d08-two-plane-balance",
    "modelVersion": "0.1.0",
    "conventionId": "rotor-ccw-v1",
    "units": "SI; each fixture's \"units\" map gives the unit of every numeric expected value (drawing unit = one unit of the drawing surface; 1 = a pure ratio); input keys are those of SSOT 2.2, which name their unit; angles in radians unless an input key ends in Deg",
    "generator": "reference/make_fixtures.py, from reference/d08_reference.py; values computed, never typed",
    "sourceKey": "d08:Ln is line n of reference/d08_reference_output.txt; d08x:Ln of reference/d08_extra_output.txt",
    "toleranceKey": "{rtol, atol}: |actual - expected| <= atol + rtol |expected| (SSOT 5.1: rtol 1e-9, atol 1e-9 times the natural scale); 'exact' for booleans, states, statuses and codes; an expected {atMost} is an upper bound on a size that is zero in exact arithmetic; angles (unit rad) are compared modulo 2 pi: the difference is first brought into -pi to pi, so a result of 2 pi - 1e-12 agrees with 0",
    "encoding": "the string \"NaN\" stands for a non-finite number, which JSON cannot hold; 'base' names a fixture whose inputs are reused with the listed change",
    "defaults": "where SSOT 5.1 states no planes, radii, bearings or speed for a case, the preset values of SSOT 2.2 are used",
    "fixtures": FIX,
}
# Numbers of the written lesson pages that no fixture holds: section E11 of d08_extra_output.txt, printed in full there.
WRITTEN_LINE = re.compile(r"^  E11 (\S+) \((.*?)\)\s+(\S.*)$")
written = {}
for k, line in enumerate(LINES["d08x"], 1):
    m = WRITTEN_LINE.match(line)
    if m:
        values = [float(v) for v in m.group(3).split(", ")]
        written[m.group(1)] = {"value": values if len(values) > 1 else values[0], "unit": m.group(2), "source": f"d08x:L{k}"}
assert written, "section E11 of d08_extra_output.txt is missing"
doc["written"] = written

ids = [d["id"] for d in FIX]
assert ids == [f"D08-F{i}" for i in range(42)], ids
text = json.dumps(doc, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
(HERE.parent / "draft" / "fixtures.json").write_bytes(text.encode("utf-8"))
print(f"wrote draft/fixtures.json: {len(FIX)} fixtures, {len(text.encode('utf-8'))} bytes")
