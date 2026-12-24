#!/usr/bin/env python3
"""D09: write ../draft/fixtures.json, the fixtures of SSOT 5.1 as pure data.

Python 3.11 standard library only. It imports the topic's own reference script d09_reference.py
(nothing else of the repository), with that script's printing captured, checks that the captured
text is the committed d09_reference_output.txt, and computes every value with the script's own
functions. Each number's source line (d09:Ln) is found mechanically: the value must be printed in
full (reading the printed number gives the same float), on a line of the fixture's window in SSOT 5.1
or on one of its own lines in section 12 of the output, or the run stops. Rule cases (invalid inputs) carry their expected status and code,
"by rule (SSOT 2.6)".

Run from this folder:  py -3.11 -B make_fixtures.py
A second run writes a byte-identical file (json.dumps with indent 2, ensure_ascii False, LF, final
newline).
"""
import contextlib
import io
import json
import math
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
_buf = io.TextIOWrapper(io.BytesIO(), encoding="utf-8")  # the script calls stdout.reconfigure
with contextlib.redirect_stdout(_buf):
    import d09_reference as R  # noqa: E402  (it reads the chapter output by a path relative to this folder)
_buf.flush()
LINES = (HERE / "d09_reference_output.txt").read_text(encoding="ascii").splitlines()
if _buf.buffer.getvalue().decode("utf-8").splitlines() != LINES:
    sys.exit("d09_reference_output.txt is not the current output of d09_reference.py: re-run it first")

RAD, RPM, TWO_PI = R.RAD, R.RPM, 2.0 * math.pi
RTOL = 1e-9
ORDERS = (1, 2, 4, 6, 8)


def heading(number):
    return next(k for k, line in enumerate(LINES, 1) if line.startswith(f"{number}. "))


SEC12, SEC13, SEC14 = heading(12), heading(13), heading(14)
TOKEN = re.compile(r"(?<![A-Za-z0-9_.])-?\d+(?:\.\d+)?(?:e[+-]\d+)?(?![A-Za-z0-9_])")


# ------------------------------------------------------------------------------------ sources
class Source:
    """Collects the output lines on which the values of one fixture are printed in full."""

    def __init__(self, fid, *windows):
        self.rows = [k for lo, hi in windows for k in range(lo, hi + 1)]
        tag = "  " + fid.split("-")[-1] + " "  # "  F27 ": the fixture's own lines of section 12
        self.full_rows = [k for k in range(SEC12, SEC13) if LINES[k - 1].startswith(tag)]
        self.used = set()

    def find(self, v, full_first=False):
        rows = self.full_rows + self.rows if full_first else self.rows + self.full_rows
        for k in rows:
            if any(float(t) == v for t in TOKEN.findall(LINES[k - 1])):
                self.used.add(k)
                return
        raise SystemExit(f"value {v!r} not printed in full on the lines of this fixture {rows}")

    def text(self, needle):
        for k in self.rows:
            if needle in LINES[k - 1]:
                self.used.add(k)
                return
        raise SystemExit(f"text {needle!r} not on lines {self.rows[0]} to {self.rows[-1]}")

    def __str__(self):
        return ", ".join(f"d09:L{k}" for k in sorted(self.used))


# ------------------------------------------------------------------------------------ tolerances
def tol(scale):
    return {"rtol": RTOL, "atol": RTOL * scale} if scale > 0 else "exact"


ANGLE = {"rtol": 0.0, "atol": 1e-9}            # phasor directions
EXTREME_ANGLE = {"rtol": 0.0, "atol": 1e-6}    # where a largest value over a turn is reached
EXACT = "exact"


class Fixture:
    def __init__(self, fid, purpose, inputs, *windows):
        self.d = {"id": fid, "purpose": purpose, "inputs": inputs, "expected": {}, "tolerance": {}}
        self.src = Source(fid, *windows)

    def put(self, key, value, tolerance, printed=True):
        """value: an SI number (printed in full in the output), or a status, boolean or list."""
        self.d["expected"][key] = value
        self.d["tolerance"][key] = tolerance
        if printed and isinstance(value, float):
            self.src.find(value, full_first=key.endswith("Rad"))

    def done(self, note=None):
        self.d["source"] = note if note else str(self.src)
        return self.d


# ------------------------------------------------------------------------------------ inputs
def inp(m=0.8, r=0.040, l=0.140, w=100.0, alphas=(0,), zs=None, cw=None, **extra):
    if len(alphas) == 1 and zs is None:
        cyl = [{"crankAngleRad": alphas[0] * RAD}]
    else:
        cyl = [{"crankAngleRad": a * RAD, "axialM": round(z, 6) + 0.0} for a, z in zip(alphas, zs)]
    d = {"crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "crankSpeedRadS": w, "cylinders": cyl}
    if cw is not None:
        d["counterweight"] = {"share": cw[0]} if cw[1] is None else {"share": cw[0], "radiusM": cw[1]}
    d["solverConfig"] = {}
    d.update(extra)
    return d


def centred(n, pitch):
    return R.centred(n, pitch)


# ------------------------------------------------------------------------------------ extremes
def largest_abs(f, P):
    """Largest |f| over a turn and its angle (rad), by the reference script's tie rule: the smallest
    angle whose value is within 1e-9 * P of the largest (SSOT 2.5)."""
    t, v = R.turn_max(lambda x: abs(f(x)), P)
    return v, R.snap(t)


# ------------------------------------------------------------------------------------ runs
def cylinder(m, r, l, w):
    return R.cylinder("fx", m, r, l, w, quiet=True)


def engine(m, r, l, w, alphas, zs):
    return R.engine("fx", m, r, l, w, list(alphas), list(zs), quiet=True)


def amplitudes(fx, e, keys=("primaryForce", "primaryCouple", "secondaryForce", "secondaryCouple")):
    P, Z = e["P"], e["Zs"]
    for key, q, scale in (("primaryForce", "A1", e["N"] * P), ("primaryCouple", "C1", Z * P),
                          ("secondaryForce", "A2", e["N"] * P), ("secondaryCouple", "C2", Z * P)):
        if key in keys:
            fx.put(key, float(e[q]), tol(scale))


def states(fx, e):
    names = {}
    for k in (1, 2):
        fb, gb = e[k]["fb"], e[k]["gb"]
        label = "primary" if k == 1 else "secondary"
        fx.put(label + "ForceBalanced", fb, EXACT)
        fx.put(label + "CoupleBalanced", gb, EXACT)
        names[str(k)] = ("fully-balanced" if fb and gb else "force-balanced-only" if fb
                         else "couple-balanced-only" if gb else "unbalanced")
    fx.put("orderState", names, EXACT)
    full1, full2 = names["1"] == "fully-balanced", names["2"] == "fully-balanced"
    fx.put("balanceState", {(True, True): "primary-and-secondary-balanced", (True, False): "primary-balanced-only",
                            (False, True): "secondary-balanced-only", (False, False): "neither-balanced"}[(full1, full2)],
           EXACT)


def largest(fx, e, m, r, l, w, alphas, zs):
    F = lambda t: math.fsum(R.force_exact(m, r, l, w, t + a * RAD) for a in alphas)
    v, t = largest_abs(F, e["P"])
    fx.put("exactLargestForce", v, tol(e["P"]))
    # the angle follows the tie rule of SSOT 2.5 (the smallest), as the reference output does
    fx.put("exactLargestForceAngleRad", t, EXTREME_ANGLE)


def motion(m, w):
    return "no-reciprocating-mass" if m == 0 else "at-rest" if w == 0 else "running"


def amplitude_set(e):
    return {"primaryForce": float(e["A1"]), "primaryCouple": float(e["C1"]),
            "secondaryForce": float(e["A2"]), "secondaryCouple": float(e["C2"])}


def amplitude_tol(e):
    return {"primaryForce": tol(e["N"] * e["P"]), "primaryCouple": tol(e["Zs"] * e["P"]),
            "secondaryForce": tol(e["N"] * e["P"]), "secondaryCouple": tol(e["Zs"] * e["P"])}


FIXTURES = []
PRE = dict(m=0.8, r=0.040, l=0.140, w=100.0)


def add(d):
    FIXTURES.append(d)


# F0 ---------------------------------------------------------------------------------- starter
c = cylinder(2.0, 0.050, 0.200, 10.0)
fx = Fixture("D09-F0", "Starter hand-check kept: primary 10 N and secondary 2.5 N are the short form; the exact "
             "second harmonic is recorded beside it", inp(2.0, 0.050, 0.200, 10.0), (157, 177))
fx.put("status", "valid", EXACT)
fx.put("primaryAmplitude", c["P"], tol(c["P"]))
fx.put("secondaryAmplitude", c["S"], tol(c["P"]))
fx.put("exactSecondHarmonic", c["H"][2], tol(c["P"]))
fx.put("forceAtExtendedStop", c["F0"], tol(c["P"]))
fx.put("forceAtFoldedStop", c["F180"], tol(c["P"]))
add(fx.done())

# F1 ---------------------------------------------------------------------------------- preset
c = cylinder(**PRE)
P = c["P"]
fx = Fixture("D09-F1", "Ordinary nominal case: the preset cylinder", inp(), (7, 17))
fx.put("status", "valid", EXACT)
fx.put("motionState", "running", EXACT)
fx.put("rodToCrankRatio", c["n"], tol(c["n"]))
fx.put("primaryAmplitude", P, tol(P))
fx.put("secondaryAmplitude", c["S"], tol(P))
fx.put("forceAtExtendedStop", c["F0"], tol(P))
fx.put("forceAtFoldedStop", c["F180"], tol(P))
for k in ORDERS:
    fx.put(f"exactHarmonic{k}", c["H"][k], tol(P))
gap, gap_t = largest_abs(lambda t: R.force_exact(0.8, 0.04, 0.14, 100.0, t)
                             - P * math.cos(t) - c["S"] * math.cos(2 * t), P)
fx.put("shortFormLargestError", gap, tol(P))
fx.put("shortFormLargestErrorAngleRad", gap_t, EXTREME_ANGLE)
fx.put("shortFormLargestErrorPercentOfP", 100 * gap / P, tol(100.0))
add(fx.done())

# F2 ---------------------------------------------------------------------------------- queries
ANGLES = (0, 30, 60, 90, 120, 150, 180, 270)
fx = Fixture("D09-F2", "Activity A001 cursor values of the preset", dict(inp(), query={"thetaRad": [a * RAD for a in ANGLES]}),
             (18, 34))
ex, pr, se = [], [], []
for a in ANGLES:
    t = a * RAD
    ex.append(R.force_exact(0.8, 0.04, 0.14, 100.0, t))
    pr.append(0.0 if a in (90, 270) else 320.0 * math.cos(t))
    se.append(320.0 / 3.5 * math.cos(2 * t))
for key, vals in (("exactForce", ex), ("primary", pr), ("secondary", se)):
    for v in vals:
        if v != 0:
            fx.src.find(v)
    fx.put(key, vals, tol(320.0))
add(fx.done())

# F3, F4 ------------------------------------------------------------------- counterweight shares
SHARES = (0.0, 0.5, 2.0 / 3.0, 1.0)
cws = [R.counterweight("fx", 0.8, 0.04, 0.14, 100.0, s, None, (), True) for s in SHARES]
fx = Fixture("D09-F3", "Activity A002: the largest force left for four counterweight shares",
             {"cases": [inp(cw=(s, None)) for s in SHARES]}, (50, 58))
rows = []
for s, w_ in zip(SHARES, cws):
    row = {"primaryLeftLargestAlong": w_["pa"], "primaryLeftLargestAcross": w_["pc"],
           "primaryLeftLargestAny": w_["pany"], "exactLeftLargestAlong": w_["ea"],
           "exactLeftLargestAcross": w_["ey"], "exactLeftLargestAny": w_["en"]}
    for v in row.values():
        fx.src.find(v)
    rows.append(row)
fx.put("cases", rows, tol(320.0))
add(fx.done())

fx = Fixture("D09-F4", "The counterweight leaves the secondary and higher harmonics untouched",
             {"cases": [inp(cw=(s, None)) for s in SHARES]}, (62, 66))
rows = []
H = cylinder(**PRE)["H"]
for s in SHARES:
    row = {"firstAlong": (1 - s) * 320.0, "firstAcross": s * 320.0, "second": H[2], "fourth": abs(H[4]), "sixth": abs(H[6])}
    for v in row.values():
        fx.src.find(v)
    rows.append(row)
fx.put("cases", rows, tol(320.0))
add(fx.done())

# F5 to F8 --------------------------------------------------------------------- Experiment engines
for fid, purpose, sets, window in (
        ("D09-F5", "Activity A003: one and two cylinders", ([0], [0, 180]), (69, 97)),
        ("D09-F6", "Activity A003: three cylinders", ([0, 120, 240],), (99, 112)),
        ("D09-F7", "Activity A003: four cylinders", ([0, 180, 180, 0],), (114, 127)),
        ("D09-F8", "Activity A003: six cylinders; both orders balanced, exact force left", ([0, 240, 120, 120, 240, 0],),
         (129, 142))):
    fx = Fixture(fid, purpose, None, window)
    inputs, rows, tols = [], [], []
    for al in sets:
        zs = centred(len(al), 0.100)
        e = engine(0.8, 0.04, 0.14, 100.0, al, zs)
        inputs.append(inp(alphas=al, zs=None if len(al) == 1 else zs))
        F = lambda t: math.fsum(R.force_exact(0.8, 0.04, 0.14, 100.0, t + a * RAD) for a in al)
        v, t = largest_abs(F, e["P"])
        probe = Fixture("probe", "", None, window)
        states(probe, e)
        fx.src.find(t, full_first=True)
        row = dict(amplitude_set(e), **probe.d["expected"], exactLargestForce=v, exactLargestForceAngleRad=t)
        row_t = dict(amplitude_tol(e), **probe.d["tolerance"], exactLargestForce=tol(e["P"]),
                     exactLargestForceAngleRad=EXTREME_ANGLE)
        for x in list(amplitude_set(e).values()) + [v]:
            fx.src.find(x)
        rows.append(row)
        tols.append(row_t)
    fx.d["inputs"] = {"cases": inputs}
    fx.d["expected"] = {"cases": rows}
    fx.d["tolerance"] = {"cases": tols}
    add(fx.done())

# F9 ------------------------------------------------------------------------------------ scaling
a, b = cylinder(0.8, 0.04, 0.14, 200.0), cylinder(1.6, 0.04, 0.14, 100.0)
fx = Fixture("D09-F9", "Property: forces scale with the speed squared and with the mass",
             {"cases": [inp(w=200.0), inp(m=1.6)]}, (150, 152))
rows = [{"primaryAmplitude": a["P"], "secondaryAmplitude": a["S"], "forceAtExtendedStop": a["F0"]},
        {"forceAtExtendedStop": b["F0"]}]
for row in rows:
    for v in row.values():
        fx.src.find(v)
fx.put("cases", rows, tol(a["P"]))
add(fx.done())

# F10, F11 --------------------------------------------------------------- no mass, at rest
for fid, purpose, m, w, window in (("D09-F10", "Zero reciprocating mass", 0.0, 100.0, (182, 182)),
                                   ("D09-F11", "Crank at rest", 0.8, 0.0, (183, 183))):
    c = cylinder(m, 0.04, 0.14, w)
    fx = Fixture(fid, purpose, inp(m=m, w=w), window)
    fx.src.text("F1" + fid[-1])
    fx.put("status", "valid", EXACT)
    fx.put("motionState", motion(m, w), EXACT)
    for key, v in (("primaryAmplitude", c["P"]), ("secondaryAmplitude", c["S"]),
                   ("forceAtExtendedStop", c["F0"]), ("forceAtFoldedStop", c["F180"])):
        fx.put(key, abs(v), EXACT, printed=False)
    add(fx.done())

# F12 ---------------------------------------------------------------------------- one cylinder
e = engine(0.8, 0.04, 0.14, 100.0, [0], [0.0])
fx = Fixture("D09-F12", "A single cylinder has no couple about itself", inp(), (184, 184))
fx.src.text("F12")
fx.put("primaryCouple", e["C1"], EXACT, printed=False)
fx.put("secondaryCouple", e["C2"], EXACT, printed=False)
add(fx.done())

# F13, F14 -------------------------------------------------------------------- shift, reversal
for fid, purpose, base, new, pitch_window, line in (
        ("D09-F13", "Property: turning every crank by the same angle changes no amplitude",
         [0, 180, 180, 0], [37, 217, 217, 37], (114, 127), 185),
        ("D09-F14", "Property: the engine turned end for end keeps its amplitudes",
         [0, 120, 240], [240, 120, 0], (99, 112), 186)):
    zs = centred(len(base), 0.100)
    e0, e1 = engine(0.8, 0.04, 0.14, 100.0, base, zs), engine(0.8, 0.04, 0.14, 100.0, new, zs)
    fx = Fixture(fid, purpose, inp(alphas=new, zs=zs), pitch_window, (line, line))
    fx.src.text(fid[4:])
    for key, q in (("primaryForce", "A1"), ("primaryCouple", "C1"), ("secondaryForce", "A2"), ("secondaryCouple", "C2")):
        assert abs(e0[q] - e1[q]) <= 1e-9 * e0["N"] * e0["P"]
        fx.src.find(float(e0[q]))
    amplitudes(fx, e1)
    fx.d["source"] = None
    add(fx.done())

# F15 ------------------------------------------------------------------------- couple and plane
fx = Fixture("D09-F15", "A couple depends on the plane only when the force of that order is not zero", None, (187, 190))
inputs, rows = [], []
for al, zs in (([0, 90], [-0.060, 0.060]), ([0, 90], [0.0, 0.120]), ([0, 90], [-0.120, 0.0]),
               ([0, 180, 180, 0], [z + 0.3 for z in centred(4, 0.100)])):
    e = engine(0.8, 0.04, 0.14, 100.0, al, zs)
    inputs.append(inp(alphas=al, zs=zs))
    rows.append({"primaryCouple": float(e["C1"])})
    fx.src.find(float(e["C1"]))
fx.d["inputs"] = {"cases": inputs}
fx.put("cases", rows, tol(0.12 * 320.0))
add(fx.done())

# F16 -------------------------------------------------------------------------- half share
fx = Fixture("D09-F16", "Property: with half a counterweight the primary left has a constant size and turns the "
             "opposite way", dict(inp(cw=(0.5, None)), query={"thetaRad": [0.0, 90 * RAD]}), (59, 60), (191, 191))
fx.put("primaryLeftSize", [160.0, 160.0], tol(320.0))
fx.put("primaryLeftDirectionRad", [0.0, 270 * RAD], ANGLE)
fx.src.find(160.0)
fx.src.find(270 * RAD, full_first=True)
add(fx.done())

# F17, F18 --------------------------------------------------------------------- short rod, upper
c = cylinder(0.8, 0.120, 0.150, 100.0)
fx = Fixture("D09-F17", "Lower end of l/r: a short rod, the short form is poor", inp(0.8, 0.120, 0.150), (192, 204))
fx.put("status", "valid", EXACT)
fx.put("primaryAmplitude", c["P"], tol(c["P"]))
fx.put("secondaryAmplitude", c["S"], tol(c["P"]))
fx.put("exactSecondHarmonic", c["H"][2], tol(c["P"]))
fx.put("shortFormLargestError", c["gap"], tol(c["P"]))
fx.put("shortFormLargestErrorPercentOfP", 100 * c["gap"] / c["P"], tol(100.0))
fx.put("diagnostics", ["d09.short-form-poor"], EXACT)
add(fx.done())

c = cylinder(50.0, 0.120, 0.300, 1000.0)
fx = Fixture("D09-F18", "Upper end of the domain", inp(50.0, 0.120, 0.300, 1000.0), (206, 216))
fx.put("status", "valid", EXACT)
fx.put("primaryAmplitude", c["P"], tol(c["P"]))
fx.put("secondaryAmplitude", c["S"], tol(c["P"]))
fx.put("forceAtExtendedStop", c["F0"], tol(c["P"]))
fx.put("shortFormLargestErrorPercentOfP", 100 * c["gap"] / c["P"], tol(100.0))
add(fx.done())

# F19 --------------------------------------------------------------------------- eight cylinders
al, zs = [0, 180, 90, 270, 270, 90, 180, 0], centred(8, 0.100)
e = engine(0.8, 0.04, 0.14, 100.0, al, zs)
fx = Fixture("D09-F19", "Most cylinders; both orders balanced, an exact fourth-order force left", inp(alphas=al, zs=zs),
             (220, 233))
fx.put("status", "valid", EXACT)
amplitudes(fx, e)
states(fx, e)
fx.put("exactFourthOrderForce", abs(e["H"][4]) * abs(e[4]["f"]), tol(e["P"]))
largest(fx, e, 0.8, 0.04, 0.14, 100.0, al, zs)
add(fx.done())

# F20 ------------------------------------------------------------------------------ grid study
fx = Fixture("D09-F20", "Grid convergence of the exact harmonics (trapezoid rule against the series route)",
             {"cases": [inp(), inp(0.8, 0.120, 0.150)], "gridPoints": [360, 720, 4096]}, (14, 15), (198, 199),
             (235, 240))
rows = []
for m, r, l in ((0.8, 0.040, 0.140), (0.8, 0.120, 0.150)):
    hs = R.harmonics_series(m, r, l, 100.0)
    for n in (360, 720, 4096):
        ht = R.harmonics_trap(m, r, l, 100.0, npts=n)
        assert max(abs(ht[k] - hs[k]) for k in ORDERS) <= 1e-9 * m * r * 1e4
    row = {f"exactHarmonic{k}": hs[k] for k in ORDERS}
    for v in row.values():
        fx.src.find(v)
    rows.append(row)
fx.src.text("F20 preset")
fx.put("cases", rows, {"rtol": RTOL, "atol": RTOL * 320.0})
add(fx.done())

# F21 -------------------------------------------------------------------------------- against n
fx = Fixture("D09-F21", "The short form against the rod-to-crank ratio", {"cases": [inp(l=x) for x in (0.100, 0.140, 0.200)]},
             (241, 243))
rows = []
for x in (0.100, 0.140, 0.200):
    c = cylinder(0.8, 0.04, x, 100.0)
    row = {"shortFormLargestErrorPercentOfP": 100 * c["gap"] / c["P"]}
    fx.src.find(row["shortFormLargestErrorPercentOfP"])
    rows.append(row)
fx.put("cases", rows, tol(100.0))
add(fx.done())


# F22 to F26 ------------------------------------------------------------------------ rule cases
def rule(fid, purpose, cases):
    add({"id": fid, "purpose": purpose, "inputs": {"cases": [c[0] for c in cases]},
         "expected": {"cases": [{"status": c[1], "code": c[2]} for c in cases]}, "tolerance": EXACT,
         "source": "by rule (SSOT 2.6)"})


BAD, OUT = "invalid-input", "d09.out-of-range"
two = ([0, 180], [-0.05, 0.05])
rule("D09-F22", "Cross-field: the rod is not longer than the crank",
     [(inp(l=0.040), BAD, "d09.rod-not-longer-than-crank"), (inp(r=0.050, l=0.045), BAD, "d09.rod-not-longer-than-crank")])
rule("D09-F23", "Single-field domains",
     [(inp(r=0.0199), BAD, OUT), (inp(r=0.1201), BAD, OUT), (inp(l=0.3001), BAD, OUT), (inp(m=-0.1), BAD, OUT),
      (inp(m=50.1), BAD, OUT), (inp(w=-1.0), BAD, "d09.speed-negative"), (inp(w=1000.1), BAD, OUT)])
rule("D09-F24", "Counterweight inputs",
     [(inp(cw=(-0.1, None)), BAD, OUT), (inp(cw=(1.1, None)), BAD, OUT),
      (inp(alphas=two[0], zs=two[1], cw=(0.5, None)), BAD, "d09.counterweight-one-cylinder-only"),
      (inp(cw=(0.5, 0.0)), BAD, OUT)])
rule("D09-F25", "Engine inputs",
     [(dict(inp(), cylinders=[]), BAD, "d09.cylinder-count"),
      (inp(alphas=[0] * 9, zs=centred(9, 0.100)), BAD, "d09.cylinder-count"),
      (inp(alphas=[360, 180], zs=two[1]), BAD, OUT), (inp(alphas=two[0], zs=[-0.05, 3.001]), BAD, OUT),
      (inp(alphas=two[0], zs=[0.05, -0.05]), BAD, "d09.cylinder-order")])
rule("D09-F26", "Non-finite value, unknown key, and a query outside one turn",
     [(dict(inp(), reciprocatingMassKg="NaN"), BAD, "d09.not-valid"),
      (inp(gasLoad=0.0), BAD, "d09.not-valid"),
      (dict(inp(), query={"thetaRad": -0.01}), "unsupported", "d09.crank-angle-out-of-range"),
      (dict(inp(), query={"thetaRad": TWO_PI + 0.01}), "unsupported", "d09.crank-angle-out-of-range")])


# F27, F28, F32 --------------------------------------------------- cylinder with a counterweight
def with_counterweight(fid, purpose, m, r, l, rpm, share, rc, deg, window, extra):
    w = rpm * RPM
    c = R.cylinder("fx", m, r, l, w, angles=(deg,), c=share, rc=rc, quiet=True)
    P = c["P"]
    fx = Fixture(fid, purpose, dict(inp(m, r, l, w, cw=(share, rc)), query={"thetaRad": deg * RAD}), window)
    fx.put("status", "valid", EXACT)
    fx.put("primaryAmplitude", P, tol(P))
    fx.put("secondaryAmplitude", c["S"], tol(P))
    fx.put("counterweightMassKg", share * m * r / rc, tol(m * r / rc))
    fx.put("primaryLeftAlong", c["cw"][deg]["al"], tol(P))
    fx.put("primaryLeftAcross", c["cw"][deg]["ac"], tol(P))
    fx.put("primaryLeftLargestAny", c["pany"], tol(P))
    for key in extra:
        if key == "exactForce":
            fx.put(key, c["at"][deg]["exact"], tol(P))
        elif key == "shortForm":
            fx.put(key, c["at"][deg]["short"], tol(P))
        elif key == "exactLeftLargest":
            def f(t):
                return math.hypot(R.force_exact(m, r, l, w, t) - share * P * math.cos(t), share * P * math.sin(t))
            v, t = largest_abs(f, P)
            fx.put("exactLeftLargestAny", v, tol(P))
            fx.put("exactLeftLargestAnyAngleRad", t, EXTREME_ANGLE)
        elif key == "exactAlong":
            fx.put("exactForceLeftAlong", c["cw"][deg]["tot"], tol(P))
    add(fx.done())


with_counterweight("D09-F27", "Worked case P001", 2.4, 0.060, 0.240, 600, 2.0 / 3.0, 0.080, 30, (248, 267),
                   ("exactForce", "shortForm", "exactLeftLargest"))

# F28 has a second share
w = 1500 * RPM
c = R.cylinder("fx", 1.6, 0.050, 0.200, w, angles=(45,), c=0.6, rc=0.080, quiet=True)
half = R.counterweight("fx", 1.6, 0.050, 0.200, w, 0.5, None, (), True)
P = c["P"]
fx = Fixture("D09-F28", "Worked case P002",
             {"cases": [dict(inp(1.6, 0.050, 0.200, w, cw=(0.6, 0.080)), query={"thetaRad": 45 * RAD}),
                        inp(1.6, 0.050, 0.200, w, cw=(0.5, None))]}, (269, 291))
rows = [{"primaryAmplitude": P, "counterweightMassKg": 0.6 * 1.6 * 0.050 / 0.080, "primaryLeftAlong": c["cw"][45]["al"],
         "primaryLeftAcross": c["cw"][45]["ac"], "primaryLeftLargestAny": c["pany"]},
        {"primaryLeftLargestAny": half["pany"]}]
for row in rows:
    for v in row.values():
        fx.src.find(v)
fx.put("cases", rows, tol(P))
add(fx.done())


# F29, F30, F33, F34 ------------------------------------------------------------------- engines
def engine_case(fid, purpose, m, r, l, rpm, al, pitch, window, exact_force=False):
    w, zs = rpm * RPM, centred(len(al), pitch)
    e = engine(m, r, l, w, al, zs)
    fx = Fixture(fid, purpose, inp(m, r, l, w, alphas=al, zs=zs), window)
    fx.put("status", "valid", EXACT)
    amplitudes(fx, e)
    states(fx, e)
    if exact_force:
        largest(fx, e, m, r, l, w, al, zs)
    add(fx.done())


engine_case("D09-F29", "Worked case P003", 1.5, 0.050, 0.200, 1200, [0, 90], 0.120, (293, 306))
engine_case("D09-F30", "Worked case P004", 1.0, 0.040, 0.160, 2000, [0, 120, 240], 0.150, (308, 321), True)

# F31 --------------------------------------------------------------------------------- P005
w = 900 * RPM
c = R.cylinder("fx", 1.8, 0.050, 0.225, w, angles=(45,), quiet=True)
P = c["P"]
fx = Fixture("D09-F31", "Practice case P005", dict(inp(1.8, 0.050, 0.225, w), query={"thetaRad": 45 * RAD}), (323, 335))
fx.put("status", "valid", EXACT)
fx.put("primaryAmplitude", P, tol(P))
fx.put("secondaryAmplitude", c["S"], tol(P))
fx.put("primary", c["at"][45]["pri"], tol(P))
fx.put("secondary", 0.0, tol(P), printed=False)
fx.put("exactForce", c["at"][45]["exact"], tol(P))
fx.put("forceAtExtendedStop", c["F0"], tol(P))
fx.put("forceAtFoldedStop", c["F180"], tol(P))
add(fx.done())

with_counterweight("D09-F32", "Practice case P006", 2.0, 0.045, 0.180, 1200, 0.5, 0.060, 120, (337, 356), ("exactAlong",))
w, zs = 3000 * RPM, centred(4, 0.110)
fx = Fixture("D09-F33", "Practice case P007: the arrangement asked for, and the one it is compared with", None,
             (358, 371))
inputs, rows, tols = [], [], []
for al in ([0, 180, 180, 0], [0, 180, 0, 180]):
    e = engine(1.2, 0.045, 0.160, w, al, zs)
    inputs.append(inp(1.2, 0.045, 0.160, w, alphas=al, zs=zs))
    probe = Fixture("probe", "", None, (358, 371))
    states(probe, e)
    rows.append(dict(amplitude_set(e), **probe.d["expected"]))
    tols.append(dict(amplitude_tol(e), **probe.d["tolerance"]))
    for v in amplitude_set(e).values():
        fx.src.find(v)
fx.d["inputs"] = {"cases": inputs}
fx.d["expected"] = {"cases": rows}
fx.d["tolerance"] = {"cases": tols}
add(fx.done())
engine_case("D09-F34", "Practice case P008", 1.0, 0.040, 0.150, 1800, [0, 90, 270, 180], 0.100, (373, 386), True)

# F35, F36 ------------------------------------------------------------------------- assessment
w = 1000 * RPM
c = R.cylinder("fx", 1.5, 0.055, 0.220, w, angles=(60,), quiet=True)
P = c["P"]
fx = Fixture("D09-F35", "Assessment item P101", dict(inp(1.5, 0.055, 0.220, w), query={"thetaRad": 60 * RAD}), (409, 421))
fx.put("primaryAmplitude", P, tol(P))
fx.put("secondaryAmplitude", c["S"], tol(P))
fx.put("primary", c["at"][60]["pri"], tol(P))
fx.put("secondary", c["at"][60]["sec"], tol(P))
fx.put("shortForm", c["at"][60]["short"], tol(P))
add(fx.done())

w = 1500 * RPM
c = R.cylinder("fx", 1.0, 0.040, 0.120, w, angles=(90,), quiet=True)
P = c["P"]
fx = Fixture("D09-F36", "Assessment item P102", dict(inp(1.0, 0.040, 0.120, w), query={"thetaRad": 90 * RAD}), (423, 435))
fx.put("exactForce", c["at"][90]["exact"], tol(P))
fx.put("shortForm", c["at"][90]["short"], tol(P))
fx.put("apartPercentOfP", 100 * abs(c["at"][90]["exact"] - c["at"][90]["short"]) / P, tol(100.0))
add(fx.done())

# F37, F38 -----------------------------------------------------------------------------------
w = 600 * RPM
c = R.cylinder("fx", 3.0, 0.060, 0.300, w, angles=(60,), c=0.75, quiet=True)
P = c["P"]
fx = Fixture("D09-F37", "Assessment item P103", dict(inp(3.0, 0.060, 0.300, w, cw=(0.75, None)), query={"thetaRad": 60 * RAD}),
             (438, 456))
fx.put("primaryLeftAlong", c["cw"][60]["al"], tol(P))
fx.put("primaryLeftAcross", c["cw"][60]["ac"], tol(P))
fx.put("primaryLeftLargestAny", c["pany"], tol(P))
add(fx.done())

w = 1200 * RPM
c = R.cylinder("fx", 2.0, 0.050, 0.200, w, c=0.5, rc=0.075, quiet=True)
P = c["P"]
fx = Fixture("D09-F38", "Assessment item P104", inp(2.0, 0.050, 0.200, w, cw=(0.5, 0.075)), (459, 474))
fx.put("primaryLeftLargestAny", c["pany"], tol(P))
fx.put("counterweightMassKg", 0.5 * 2.0 * 0.050 / 0.075, tol(1.0))
add(fx.done())

# F39, F40 -----------------------------------------------------------------------------------
w, zs = 2400 * RPM, centred(4, 0.090)
fx = Fixture("D09-F39", "Assessment item P105: before and after rearranging the cranks", None, (477, 505))
inputs, rows, tols = [], [], []
for al in ([0, 180, 0, 180], [0, 180, 180, 0]):
    e = engine(1.0, 0.045, 0.150, w, al, zs)
    inputs.append(inp(1.0, 0.045, 0.150, w, alphas=al, zs=zs))
    rows.append(amplitude_set(e))
    tols.append(amplitude_tol(e))
    for v in amplitude_set(e).values():
        fx.src.find(v)
fx.d["inputs"] = {"cases": inputs}
fx.d["expected"] = {"cases": rows}
fx.d["tolerance"] = {"cases": tols}
add(fx.done())

engine_case("D09-F40", "Assessment item P106", 1.2, 0.040, 0.140, 3000, [0, 120], 0.100, (507, 523))


# F41 ----------------------------------------------------------------------------- answer rule
def cases41():
    p1, p2, p5, a1, a2, a3 = R.P001, R.P002, R.P005, R.P101, R.P102, R.P103
    a4, b, f6 = R.P104, R.P105b, R.P106
    mass4 = a4["mcrc"] / 0.075
    s3 = math.sin(60 * RAD)
    full_pitch = f6["P"] * 0.1 * math.sqrt(3)
    return [
        ("P001: P 568 N", 568.0, p1["P"], 0.05, True),
        ("P001: exact at 30 deg 566 N", 566.0, p1["at"][30]["exact"], 0.05, True),
        ("P001: short form 563.4 N offered for the exact force", 563.4, p1["at"][30]["exact"], 0.05, True),
        ("P002: across at 45 deg -837 N", -837.0, p2["cw"][45]["ac"], 0.05, True),
        ("P101: S 225 N", 225.0, a1["S"], 0.05, True),
        ("P101: S slip P n", a1["P"] * 4, a1["S"], 0.05, False),
        ("P102: exact at 90 deg", round(a2["at"][90]["exact"], 0), a2["at"][90]["exact"], 0.05, True),
        ("P102: short form offered for the exact at 90 deg", a2["at"][90]["short"], a2["at"][90]["exact"], 0.05, False),
        ("P102: slip S = P n", -a2["P"] * 3, a2["at"][90]["exact"], 0.05, False),
        ("P103: across at 60 deg", round(a3["cw"][60]["ac"], 0), a3["cw"][60]["ac"], 0.05, True),
        ("P103: across slip (1 - c) P sin", -0.25 * a3["P"] * s3, a3["cw"][60]["ac"], 0.05, False),
        ("P104: share 0.5", 0.5, 0.5, 0.005, True),
        ("P104: share 1 offered", 1.0, 0.5, 0.005, False),
        ("P104: counterweight mass", round(mass4, 3), mass4, 0.0005, True),
        ("P105: after, secondary force", round(b["A2"], -1), b["A2"], 0.05, True),
        ("P106: primary force P", round(f6["A1"], 0), f6["A1"], 0.05, True),
        ("P106: slip 2 P", 2 * f6["P"], f6["A1"], 0.05, False),
        ("P106: primary couple", round(f6["C1"], 1), f6["C1"], 0.05, True),
        ("P106: slip full pitch", full_pitch, f6["C1"], 0.05, False),
        ("P005: secondary at 45 deg is 0", 0.0, p5["at"][45]["sec"], 0.05, True),
    ]




def more41():
    """The practice problems and the slips that cases41 does not cover (section 14 of the output).
    (label, answer, expected, atol, accepted, rtol, unit)"""
    p5, p6, p7, p8, a1, a2, a3 = R.P005, R.P006, R.P007, R.P008, R.P101, R.P102, R.P103
    a4, b, f6 = R.P104, R.P105b, R.P106
    at5, at6 = p5["at"][45], p6["cw"][120]
    before = engine(1.2, 0.045, 0.160, 3000 * RPM, [0, 180, 0, 180], centred(4, 0.110))
    apart = 100 * abs(a2["at"][90]["exact"] - a2["at"][90]["short"]) / a2["P"]
    T, F, rt = True, False, R.RT
    return [
        ("P005: primary 565 N", 565.0, at5["pri"], 0.05, T, rt, "N"),
        ("P005: short form 565 N, rtol 0.001", 565.0, at5["short"], 0.05, T, 0.001, "N"),
        ("P005: exact 568 N, rtol 0.001", 568.0, at5["exact"], 0.05, T, 0.001, "N"),
        ("P005: exact offered for the short form, rtol 0.001", at5["exact"], at5["short"], 0.05, F, 0.001, "N"),
        ("P005: short form offered for the exact, rtol 0.001", at5["short"], at5["exact"], 0.05, F, 0.001, "N"),
        ("P005: outer end +977 N", 977.0, p5["F0"], 0.05, T, rt, "N"),
        ("P005: inner end -622 N", -622.0, p5["F180"], 0.05, T, rt, "N"),
        ("P005: slip inner end +622 N", 622.0, p5["F180"], 0.05, F, rt, "N"),
        ("P005: slip r left in mm", p5["P"] * 1000, p5["P"], 0.05, F, rt, "N"),
        ("P005: slip speed left in rev/min", p5["P"] * 900.0 ** 2 / (p5["P"] / (1.8 * 0.050)), p5["P"], 0.05, F, rt, "N"),
        ("P006: counterweight mass 0.750 kg", 0.75, p6["mcrc"] / 0.060, 0.0005, T, rt, "kg"),
        ("P006: along -355 N", -355.0, at6["al"], 0.05, T, rt, "N"),
        ("P006: across -615 N", -615.0, at6["ac"], 0.05, T, rt, "N"),
        ("P006: largest 711 N", 711.0, p6["pany"], 0.05, T, rt, "N"),
        ("P006: slip across +615 N", 615.0, at6["ac"], 0.05, F, rt, "N"),
        ("P006: slip along +355 N", 355.0, at6["al"], 0.05, F, rt, "N"),
        ("P007: twice-a-turn force 5996 N", 5996.0, p7["A2"], 0.05, T, rt, "N"),
        ("P007: couple before 1173 N m", 1173.0, before["C1"], 0.05, T, rt, "N m"),
        ("P007: slip twice-a-turn force 0", 0.0, p7["A2"], 0.05, F, rt, "N"),
        ("P007: slip couple before 0", 0.0, before["C1"], 0.05, F, rt, "N m"),
        ("P007: slip couple after 1173 N m", 1173.0, p7["C1"], 0.05, F, rt, "N m"),
        ("P008: once-a-turn couple 449 N m", 449.0, p8["C1"], 0.05, T, rt, "N m"),
        ("P008: slip couple 0", 0.0, p8["C1"], 0.05, F, rt, "N m"),
        ("P101: slip secondary +113 N", 113.1, a1["at"][60]["sec"], 0.05, F, rt, "N"),
        ("P102: apart 2.02 % of P", 2.02, apart, 0.05, T, rt, "% of P"),
        ("P103: slip across +461.6 N", 461.6, a3["cw"][60]["ac"], 0.05, F, rt, "N"),
        ("P104: largest 789.6 N", 789.6, a4["pany"], 0.05, T, rt, "N"),
        ("P105: slip twice-a-turn force 0", 0.0, b["A2"], 0.05, F, rt, "N"),
        ("P105: slip couple after 512 N m", 512.0, b["C1"], 0.05, F, rt, "N m"),
        ("P106: slip arms added without direction, 474 N m", f6["A1"] * 0.100, f6["C1"], 0.05, F, rt, "N m"),
    ]


def unit41(label):
    if label.startswith("P104: share"):
        return "share of m_R r"
    if label.startswith("P104: counterweight mass"):
        return "kg"
    if label in ("P106: primary couple", "P106: slip full pitch"):
        return "N m"
    return "N"


every = [(*case, R.RT, unit41(case[0])) for case in cases41()] + more41()
rows, inputs = [], []
start14 = SEC14 + 2  # the first line under the heading of section 14
src = Source("D09-F41", (528, 547), (start14, start14 + len(every) - len(cases41()) - 1))
printed = [LINES[k - 1] for k in src.rows]
assert len(every) == len(printed)
for (label, answer, expected, atol, want, rtol, unit), line, k in zip(every, printed, src.rows):
    shown = "P101: S slip P n = 3620 N" if label == "P101: S slip P n" else label
    assert line.strip().startswith(shown), (label, line)
    assert line.strip().endswith("accepted" if want else "rejected"), (label, line)
    assert R.accept(answer, expected, atol, rtol) == want, label
    src.used.add(k)
    inputs.append({"case": label, "answer": answer, "expectedValue": expected, "atol": atol, "rtol": rtol,
                   "unit": unit})
    rows.append({"accepted": want})
add({"id": "D09-F41", "purpose": "Marking check of the answer rule of SSOT 3.6: printed answers accepted, listed slips rejected",
     "inputs": {"cases": inputs}, "expected": {"cases": rows}, "tolerance": EXACT,
     "source": f"d09:L528 to L547, L552; d09:L{start14} to L{start14 + len(every) - len(cases41())}"})

# F42 --------------------------------------------------------------------------- query and seam
al, zs = [0, 180, 180, 0], centred(4, 0.100)
DEG = (0, 45, 90, 360)
fx = Fixture("D09-F42", "Query of the four-cylinder engine and the seam at one turn",
             dict(inp(alphas=al, zs=zs), query={"thetaRad": [a * RAD for a in DEG]}), (656, 662))
ex, pr, se, my = [], [], [], []
for a in DEG:
    t = (a % 360) * RAD  # 2 pi is identical to 0 (SSOT 2.8)
    ex.append(math.fsum(R.force_exact(0.8, 0.04, 0.14, 100.0, t + q * RAD) for q in al))
    pr.append(0.0)
    se.append(0.0 if a == 45 else math.fsum(320.0 / 3.5 * math.cos(2 * (t + q * RAD)) for q in al))
    my.append(0.0)
for v in ex + se:
    if v != 0:
        fx.src.find(v)
fx.put("engineExactForce", ex, tol(4 * 320.0))
fx.put("enginePrimaryForce", pr, tol(4 * 320.0))
fx.put("engineSecondaryForce", se, tol(4 * 320.0))
fx.put("engineExactCouple", my, tol(0.4 * 320.0))
add(fx.done())

# ------------------------------------------------------------------------------------ write
ids = [f["id"] for f in FIXTURES]
FIXTURES.sort(key=lambda f: int(f["id"].split("-F")[1]))
assert [f["id"] for f in FIXTURES] == [f"D09-F{i}" for i in range(43)], ids
FORCE = ("primaryAmplitude secondaryAmplitude exactSecondHarmonic forceAtExtendedStop forceAtFoldedStop "
         "shortFormLargestError exactForce primary secondary shortForm primaryLeftLargestAlong primaryLeftLargestAcross "
         "primaryLeftLargestAny exactLeftLargestAlong exactLeftLargestAcross exactLeftLargestAny primaryLeftAlong "
         "primaryLeftAcross firstAlong firstAcross second fourth sixth primaryForce secondaryForce exactLargestForce "
         "exactFourthOrderForce exactForceLeftAlong primaryLeftSize engineExactForce enginePrimaryForce "
         "engineSecondaryForce").split() + [f"exactHarmonic{k}" for k in ORDERS]
UNITS = {k: "N" for k in FORCE}
UNITS.update({k: "N m" for k in ("primaryCouple", "secondaryCouple", "engineExactCouple")})
UNITS.update({k: "rad" for k in ("shortFormLargestErrorAngleRad", "exactLargestForceAngleRad",
                                 "primaryLeftDirectionRad", "exactLeftLargestAnyAngleRad")})
UNITS.update({k: "% of P" for k in ("shortFormLargestErrorPercentOfP", "apartPercentOfP")})
UNITS.update({"counterweightMassKg": "kg", "rodToCrankRatio": "ratio, no unit"})
UNITS.update({k: "none" for k in ("status", "code", "motionState", "accepted", "primaryForceBalanced",
                                  "primaryCoupleBalanced", "secondaryForceBalanced", "secondaryCoupleBalanced",
                                  "orderState", "balanceState", "diagnostics")})
used = set()
for f in FIXTURES:
    for row in f["expected"].get("cases", [f["expected"]]):
        used.update(row)
assert used == set(UNITS), (sorted(used - set(UNITS)), sorted(set(UNITS) - used))
doc = {
    "topic": "D09",
    "title": "Reciprocating mass balance",
    "ssotRevision": "0.6",
    "status": "draft; T0 BLOCKED; not reviewed",
    "modelId": "d09-reciprocating-balance",
    "modelVersion": "0.1.0",
    "conventionId": "D-xy-ccw-v1",
    "units": "SI (kg, m, rad, rad/s, N, N m); angles in radians; a key ending in PercentOfP is in percent",
    "expectedUnits": {k: UNITS[k] for k in sorted(UNITS)},
    "generator": "reference/make_fixtures.py, from reference/d09_reference.py; values computed, never typed",
    "sourceKey": "d09:Ln is line n of reference/d09_reference_output.txt",
    "toleranceKey": "{rtol, atol}: |actual - expected| <= atol + rtol |expected| (SSOT 5.1); 'exact' for booleans, "
                    "states, statuses, codes and values that are zero by rule; a tolerance beside a list or under "
                    "'cases' applies to every number in it; angles (keys ending in Rad) are compared modulo 2 pi: "
                    "the difference actual - expected is first brought into (-pi, pi], so 2 pi - e matches 0",
    "encoding": "the string \"NaN\" stands for a non-finite number, which JSON cannot hold; a size that is zero in "
                "exact arithmetic is written 0.0",
    "fixtures": FIXTURES,
}
# Numbers of the written lesson pages that no fixture holds: section 5 of d09_extra_output.txt, printed in full there. That
# output must be current: d09_extra.py is run again (it cannot be imported, as it captures d09_reference's printing itself).
EXTRA = (HERE / "d09_extra_output.txt").read_text(encoding="utf-8").splitlines()
_run = subprocess.run([sys.executable, "-B", str(HERE / "d09_extra.py")], capture_output=True, check=True)
if _run.stdout.decode("utf-8").splitlines() != EXTRA:
    sys.exit("d09_extra_output.txt is not the current output of d09_extra.py: re-run it first")
WRITTEN_LINE = re.compile(r"^  W (\S+) \((.*?)\)\s+(\S.*)$")
written = {}
for k, line in enumerate(EXTRA, 1):
    m = WRITTEN_LINE.match(line)
    if m:
        values = [float(v) for v in m.group(3).split(", ")]
        assert m.group(1) not in written, m.group(1)
        written[m.group(1)] = {"value": values if len(values) > 1 else values[0], "unit": m.group(2), "source": f"d09x:L{k}"}
assert written, "section 5 of d09_extra_output.txt is missing"
doc["written"] = written
OUT_PATH = HERE.parent / "draft" / "fixtures.json"
OUT_PATH.write_text(json.dumps(doc, indent=2, ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8", newline="\n")
print(f"wrote {OUT_PATH.name}: {len(FIXTURES)} fixtures, {len(written)} written values, {OUT_PATH.stat().st_size} bytes")
