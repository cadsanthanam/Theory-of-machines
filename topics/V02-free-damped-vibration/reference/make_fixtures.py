#!/usr/bin/env python3
"""Write ../draft/fixtures.json for V02 from the reference output. Pure data out, standard library only.

It first runs v02_reference.py and stops unless the run reproduces the committed
v02_reference_output.txt exactly, apart from line endings. Every expected number is then read from a named line of that
output (never typed here) and, where the output prints millimetres, divided by 1000 in decimal
arithmetic, so the JSON holds SI values with the printed digits. Inputs are the SI inputs of SSOT
section 5.1. Tolerance is the model tolerance of SSOT 5.1: |actual - expected| <= atol + rtol |expected|
with rtol = 1e-9 and atol = 1e-9 x the case's natural scale (named per value). A second run gives a
byte-identical file.

Run from this folder:  py -3.11 -B make_fixtures.py      (elsewhere python3 -B make_fixtures.py)
"""
import json
import math
import os
import re
import subprocess
import sys
from decimal import Decimal

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "v02_reference.py")
OUTPUT = os.path.join(HERE, "v02_reference_output.txt")
TARGET = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"-?\d+(?:\.\d+)?(?:e[-+]?\d+)?"
RTOL = 1e-9

run = subprocess.run([sys.executable, "-B", SCRIPT], capture_output=True, cwd=HERE)
committed = open(OUTPUT, "rb").read().replace(b"\r\n", b"\n")
if run.returncode != 0 or run.stdout.replace(b"\r\n", b"\n") != committed:
    sys.exit("v02_reference.py does not reproduce v02_reference_output.txt; fixtures not written")
LINES = committed.decode("ascii").split("\n")


def nums(line, after=""):
    """All numbers printed on output line `line` (1-based) after the first occurrence of `after`."""
    text = LINES[line - 1]
    pos = text.find(after)
    if pos < 0:
        sys.exit("text %r not found on output line %d" % (after, line))
    return re.findall(NUM, text[pos + len(after):])


def val(line, after, n=0, mm=False):
    got = nums(line, after)
    if len(got) <= n:
        sys.exit("fewer than %d numbers after %r on line %d" % (n + 1, after, line))
    d = Decimal(got[n])
    return float(d / 1000) if mm else float(d)


def E(name, unit, line, after, scale, n=0, mm=False):
    return (name, unit, val(line, after, n, mm), line, scale)


def case(fid, purpose, inputs, rows=(), queries=None, state=None, model="v02-free-damped", note=None):
    expected = []
    for name, unit, x, line, scale in rows:
        s = abs(x) if scale == "self" else SCALES[scale] if isinstance(scale, str) else float(scale)
        expected.append({"quantity": name, "unit": unit, "value": x, "rtol": RTOL, "atol": 1e-9 * s if s else 1e-15,
                         "atolScale": scale if scale != "self" else name, "source": "v02:L%d" % line})
    rec = {"id": fid, "purpose": purpose, "model": model, "inputsSI": inputs}
    if queries is not None:
        rec["queriesSI"] = queries
    if expected:
        rec["expected"] = expected
    if state:
        rec["expectedState"] = state
    if note:
        rec["note"] = note
    return rec


def rig(c, x0=0.02, v0=0.0, m=2.5, k=1000.0, **extra):
    d = {"massKg": m, "stiffnessNPerM": k, "dampingNsPerM": c, "x0M": x0, "v0MPerS": v0}
    d.update(extra)
    return d


# natural scales of the preset rig (SSOT 5.1 header): wn, Tn, swing sqrt(x0^2 + m v0^2/k), wn x swing, cc, k
SCALES = {"wn": 20.0, "Tn": 0.314159265358979, "swing": 0.02, "speed": 0.4, "cc": 100.0, "k": 1000.0, "one": 1.0}
F = []
TIMES = [0.05, 0.1, 0.2, 0.3, 0.5, 1.0]


def motion(first_line, times=TIMES):
    rows = []
    for i, t in enumerate(times):
        rows += [E("displacement@t=%s" % t, "m", first_line + i, "x=", "swing", mm=True),
                 E("velocity@t=%s" % t, "m/s", first_line + i, "v=", "speed")]
    return rows


def tops(line, n=6):
    return [E("topHeight[%d]" % i, "m", line, "(mm):", "swing", i, mm=True) for i in range(n)]


F.append(case("V02-F0", "Starter hand-check kept as a fixture only", rig(10.0, 0.01, 0.0, 1.0, 100.0),
              [E("dampingRatio", "", 232, "z=", "one"), E("dampedFrequencyRadPerS", "rad/s", 232, "wd=", 10.0),
               E("logDecrement", "", 232, "delta=", "one"), E("dampedPeriodS", "s", 232, "Td=", 2 * math.pi / 10)]))
F.append(case("V02-F1", "Preset light damper: under-damped nominal case", rig(10.0, bandM=0.001),
              [E("naturalFrequencyRadPerS", "rad/s", 5, "wn=", "wn"), E("criticalDampingNsPerM", "N.s/m", 5, "cc=2 sqrt(k m)=", "cc"),
               E("dampingRatio", "", 6, "z=", "one"), E("dampedFrequencyRadPerS", "rad/s", 7, "wd=", "wn"),
               E("dampedPeriodS", "s", 7, "Td=", "Tn"), E("logDecrement", "", 7, "delta=", "one"),
               E("topRatio", "", 8, "exp(delta)=", "one"), E("nextTopFraction", "", 8, "next top =", "one"),
               E("decrementShortForm", "", 78, "2 pi z=", "one"), E("bandTimeS", "s", 15, "1 mm", "Tn", 1)]
              + tops(11) + motion(16), queries=TIMES))
F.append(case("V02-F2", "Preset with the measuring damper c = 16", rig(16.0, bandM=0.001),
              [E("dampingRatio", "", 22, "z=", "one"), E("dampedFrequencyRadPerS", "rad/s", 23, "wd=", "wn"),
               E("dampedPeriodS", "s", 23, "Td=", "Tn"), E("logDecrement", "", 23, "delta=", "one"),
               E("topRatio", "", 24, "exp(delta)=", "one"), E("nextTopFraction", "", 24, "next top =", "one"),
               E("zetaByInverse", "", 25, "exact", "one"), E("zetaShortForm", "", 25, "delta/2pi=", "one"),
               E("bandTimeS", "s", 31, "1 mm", "Tn", 1)] + tops(27) + motion(32), queries=TIMES))
F.append(case("V02-F3", "Critically damped: c = cc exactly, no division by zero", rig(100.0, bandM=0.001),
              [E("repeatedRootPerS", "1/s", 56, "-wn =", "wn"), E("bandTimeS", "s", 57, "1 mm:", "Tn")]
              + motion(58) + [E("smallestDisplacement0to60s", "m", 64, "1 ms steps:", "swing")],
              queries=TIMES, state={"regime": "critically damped", "notApplicable": ["dampedFrequencyRadPerS", "dampedPeriodS", "logDecrement", "tops"]}))
F.append(case("V02-F4", "Over-damped c = 200", rig(200.0, bandM=0.001),
              [E("rootS1PerS", "1/s", 66, "s1=", "wn"), E("rootS2PerS", "1/s", 66, "s2=", "wn"), E("bandTimeS", "s", 67, "1 mm:", "Tn")]
              + motion(68), queries=TIMES, state={"regime": "over-damped", "notApplicable": ["logDecrement"]}))
F.append(case("V02-F5", "Just under critical, c = 70 (the More card)", rig(70.0, bandM=0.001),
              [E("dampingRatio", "", 38, "z=", "one"), E("dampedPeriodS", "s", 39, "Td=", "Tn"),
               E("bandTimeS", "s", 47, "1 mm", "Tn", 1), E("firstTroughDisplacement", "m", 54, "Td/2):", "swing", mm=True)]))
F.append(case("V02-F6", "Short forms and their errors", {"dampingRatios": [0.05, 0.1, 0.16, 0.2, 0.3, 0.5]},
              sum([[E("wdOverWn(z=%s)" % z, "", ln, "wd/wn=", "one"), E("shortFormErrorPercent(z=%s)" % z, "%", ln, "2 pi z=", 100.0, 1)]
                   for z, ln in ((0.05, 77), (0.1, 78), (0.16, 79), (0.2, 80), (0.3, 81), (0.5, 82))], []),
              model="v02-free-damped/shortForms"))
F.append(case("V02-F7", "No damper: hand-back to V01", rig(0.0),
              [E("dampedFrequencyRadPerS", "rad/s", 86, "wd=wn=", "wn"), E("dampedPeriodS", "s", 86, "Td=Tn=", "Tn"),
               E("logDecrement", "", 86, "delta=", "one"), E("topRatio", "", 86, "peak ratio=", "one")]
              + [E("displacement@t=%s" % t, "m", ln, "damped formula x=", "swing") for t, ln in zip([0.05, 0.1, 0.5, 1, 60], range(87, 92))],
              queries=[0.05, 0.1, 0.5, 1.0, 60.0], state={"regime": "undamped", "notApplicable": ["bandTimeS"], "consumes": "v01-free-undamped"}))
F.append(case("V02-F8", "Continuity as the damper goes to zero", rig([1e-9, 1e-6]),
              [E("displacement@t=1(c=1e-9)", "m", 94, "x(1 s) =", "swing"), E("displacement@t=1(c=1e-6)", "m", 95, "x(1 s) =", "swing")], queries=[1.0]))
F.append(case("V02-F9", "Negative damping is refused", rig(-10.0),
              [E("sideNoteGrowthPerCycle", "", 96, "each top would be", "one")],
              state={"status": "invalid-input", "code": "v02.damping-negative", "source": "SSOT 2.6 (by rule)"}))
F.append(case("V02-F10", "Critical damper, thrown toward the centre: one crossing", rig(100.0, 0.02, -1.0),
              [E("crossingTimeS", "s", 99, "v0 + wn x0) =", "Tn"), E("furthestPointTimeS", "s", 100, "at t=", "Tn"),
               E("furthestPointDisplacement", "m", 100, "x=", "swing", mm=True)]))
EPS = [(-1e-6, 102), (-1e-9, 104), (-1e-14, 106), (0.0, 108), (1e-14, 110), (1e-9, 112), (1e-6, 114)]
F.append(case("V02-F11", "Continuity through zeta = 1", {"massKg": 2.5, "stiffnessNPerM": 1000.0, "x0M": 0.02, "v0MPerS": 0.0, "dampingAsCcTimes1PlusEps": [e for e, _ in EPS]},
              [E("displacement@t=0.1(eps=%g)" % e, "m", ln, "one-form A2", "swing") for e, ln in EPS], queries=[0.1]))
F.append(case("V02-F12", "Struck at rest: the decrement holds for any start", rig(10.0, 0.0, 0.4),
              [E("topTime[0]", "s", 119, "t=", "Tn"), E("topHeight[0]", "m", 119, "x=", "swing", mm=True),
               E("topTime[1]", "s", 119, "mm; t=", "Tn"), E("topHeight[1]", "m", 119, "s x=", "swing", 0, mm=True),
               E("successiveTopRatio", "", 121, "top 2:", "one")],
              note="The second top height is read as the second 'x=' on line 119"))
# the second top of line 119 is the second occurrence of 'x='
F[-1]["expected"][3].update(value=float(Decimal(re.findall(r"x=(" + NUM + ")", LINES[118])[1]) / 1000))
F[-1]["expected"][2].update(value=float(Decimal(re.findall(r"t=(" + NUM + ")", LINES[118])[1])))
F[-1].pop("note")
F.append(case("V02-F13", "Property: critical is not the shortest band time", {"massKg": 2.5, "stiffnessNPerM": 1000.0, "x0M": 0.02, "v0MPerS": 0.0, "bandM": 0.001,
                                                                              "dampingValuesNsPerM": [10, 30, 50, 60, 65, 69, 70, 75, 80, 90, 100, 150, 200]},
              [E("bandTimeS(c=%d)" % c, "s", 126 + i, "band time", "Tn") for i, c in enumerate([10, 30, 50, 60, 65, 69, 70, 75, 80, 90, 100, 150, 200])]
              + [E("zetaAtOneMmFirstSwing", "", 139, "z =", "one"), E("bandTimeS(z=zOneMm+1e-6)", "s", 140, "band time", "Tn")]))
F.append(case("V02-F14", "Worked case P001", rig(40.0, 0.01, 0.0, 4.0, 2500.0),
              [E("naturalFrequencyRadPerS", "rad/s", 144, "wn=", 25.0), E("criticalDampingNsPerM", "N.s/m", 144, "cc=", 200.0), E("dampingRatio", "", 144, "z=", "one"),
               E("dampedFrequencyRadPerS", "rad/s", 144, "wd=", 25.0), E("dampedPeriodS", "s", 144, "Td=", 2 * math.pi / 25),
               E("logDecrement", "", 145, "delta=", "one"), E("displacement@t=Td", "m", 146, "x(Td)=", 0.01, mm=True),
               E("displacement@t=0.1", "m", 147, "s)=", 0.01, mm=True), E("displacement@t=2Td", "m", 148, "x(2 Td)=", 0.01, mm=True)],
              queries=["Td", 0.1, "2Td"]))
F.append(case("V02-F15", "Worked case P002, decrement helper with the damped period", {"firstTopM": 0.012, "laterTopM": 0.003, "cycles": 4, "massKg": 3.0, "dampedPeriodS": 0.25},
              [E("logDecrement", "", 152, "delta=ln(4)/4=", "one"), E("dampingRatio", "", 152, "z=", "one"), E("zetaShortForm", "", 152, "short form", "one"),
               E("dampedFrequencyRadPerS", "rad/s", 153, "wd=", 25.0), E("naturalFrequencyRadPerS", "rad/s", 153, "wn=", 25.0),
               E("stiffnessNPerM", "N/m", 153, "k=", 1900.0), E("criticalDampingNsPerM", "N.s/m", 153, "cc=", 151.0), E("dampingNsPerM", "N.s/m", 153, "  c=", 151.0)],
              model="v02-free-damped/decrementFromTops"))
F.append(case("V02-F16", "Worked case P003", rig(2.5, 0.025, 0.0, 0.5, 1250.0),
              [E("dampingRatio", "", 157, "z=", "one"), E("logDecrement", "", 158, "delta=", "one"), E("dampedPeriodS", "s", 157, "Td=", 2 * math.pi / 50),
               E("topHeight[4]", "m", 159, "exp(-4 delta)=", 0.025, mm=True), E("topTime[4]", "s", 159, "t=4 Td=", 2 * math.pi / 50),
               E("topHeight[5]", "m", 161, "of the first (", 0.025, mm=True), E("topHeight[6]", "m", 162, "of the first (", 0.025, mm=True)]))
F.append(case("V02-F17", "Worked case P004: critical, heavy and thrown", {"massKg": 8.0, "stiffnessNPerM": 800.0, "x0M": 0.03, "v0MPerS": [0.0, -0.9], "dampingNsPerM": [160.0, 400.0], "bandM": 0.0015},
              [E("displacement@t=0.2(c=160)", "m", 167, "x(0.2 s)=", 0.03, mm=True), E("displacement@t=0.5(c=160)", "m", 168, "x(0.5 s)=", 0.03, mm=True),
               E("bandTimeS(c=160)", "s", 169, "from rest:", 2 * math.pi / 10),
               E("rootS1PerS(c=400)", "1/s", 170, "roots", 10.0), E("rootS2PerS(c=400)", "1/s", 170, "roots", 10.0, 1),
               E("displacement@t=0.2(c=400)", "m", 171, "x(0.2 s)=", 0.03, mm=True), E("displacement@t=0.5(c=400)", "m", 172, "x(0.5 s)=", 0.03, mm=True),
               E("bandTimeS(c=400)", "s", 173, "from rest:", 2 * math.pi / 10),
               E("crossingTimeS(thrown)", "s", 174, "crosses at t=x0/-(v0+wn x0)=", 2 * math.pi / 10),
               E("furthestPointDisplacement(thrown)", "m", 175, "x=", 0.03, mm=True)], queries=[0.2, 0.5]))
F.append(case("V02-F18", "Practice case P005", rig(90.0, 0.01, 0.0, 10.0, 9000.0),
              [E("dampingRatio", "", 178, "z=", "one"), E("dampedFrequencyRadPerS", "rad/s", 178, "wd=", 30.0), E("dampedPeriodS", "s", 178, "Td=", 2 * math.pi / 30),
               E("logDecrement", "", 179, "delta=", "one"), E("topAfter3CyclesAsFraction", "", 180, "the top is", "one")]))
F.append(case("V02-F19", "Practice case P006, decrement helper", {"firstTopM": 0.009, "laterTopM": 0.002, "cycles": 3, "massKg": 1.2, "stiffnessNPerM": 3000.0},
              [E("logDecrement", "", 183, "delta=", "one"), E("dampingRatio", "", 183, "z=", "one"), E("criticalDampingNsPerM", "N.s/m", 183, "cc=", 120.0),
               E("dampingNsPerM", "N.s/m", 183, "  c=", 120.0), E("dampedFrequencyRadPerS", "rad/s", 183, "wd=", 50.0), E("dampedPeriodS", "s", 183, "Td=", 2 * math.pi / 50)],
              model="v02-free-damped/decrementFromTops"))
F.append(case("V02-F20", "Practice case P007: three regimes", {"massKg": 2.0, "stiffnessNPerM": 50.0, "x0M": 0.05, "v0MPerS": 0.0, "dampingNsPerM": [8.0, 20.0, 52.0], "bandM": 0.0025},
              [E("displacement@t=0.5(c=8)", "m", 188, "x(0.5 s)=", 0.05, mm=True), E("bandTimeS(c=8)", "s", 188, "from rest", 2 * math.pi / 5),
               E("displacement@t=0.5(c=20)", "m", 190, "x(0.5 s)=", 0.05, mm=True), E("bandTimeS(c=20)", "s", 190, "from rest", 2 * math.pi / 5),
               E("rootS1PerS(c=52)", "1/s", 191, "roots", 5.0), E("rootS2PerS(c=52)", "1/s", 191, "roots", 5.0, 1),
               E("displacement@t=0.5(c=52)", "m", 192, "x(0.5 s)=", 0.05, mm=True), E("bandTimeS(c=52)", "s", 192, "from rest", 2 * math.pi / 5)], queries=[0.5]))
F.append(case("V02-F21", "A002 comparison sentence: critical is soonest of the three", {"massKg": 2.5, "stiffnessNPerM": 1000.0, "x0M": 0.02, "v0MPerS": 0.0, "bandM": 0.001, "dampingNsPerM": [10.0, 100.0, 200.0]},
              [E("bandTimeS(light)", "s", 15, "1 mm", "Tn", 1), E("bandTimeS(critical)", "s", 57, "1 mm:", "Tn"), E("bandTimeS(heavy)", "s", 67, "1 mm:", "Tn")],
              state={"soonest": "critical"}))
F.append(case("V02-F22", "Assessment P101", rig(300.0, 0.02, 0.0, 6.0, 5400.0),
              [E("dampingRatio", "", 195, "z=", "one"), E("dampedFrequencyRadPerS", "rad/s", 195, "wd=", 30.0), E("dampedPeriodS", "s", 195, "Td=", 2 * math.pi / 30)]))
F.append(case("V02-F23", "Assessment P102", rig(20.0, 0.02, 0.0, 0.4, 1000.0),
              [E("criticalDampingNsPerM", "N.s/m", 198, "cc=", 40.0), E("dampingRatio", "", 198, "z=", "one"),
               E("dampedFrequencyRadPerS", "rad/s", 198, "wd=", 50.0), E("dampedPeriodS", "s", 198, "Td=", 2 * math.pi / 50)]))
F.append(case("V02-F24", "Assessment P103, decrement helper", {"firstTopM": 0.015, "laterTopM": 0.004, "cycles": 5},
              [E("logDecrement", "", 200, "delta=", "one"), E("dampingRatio", "", 200, "z=", "one")], model="v02-free-damped/decrementFromTops"))
F.append(case("V02-F25", "Assessment P104, short form rejected", {"firstTopM": 0.01, "laterTopM": 0.003, "cycles": 1, "massKg": 2.0, "stiffnessNPerM": 3200.0},
              [E("logDecrement", "", 203, "delta=", "one"), E("dampingRatio", "", 203, "z=", "one"), E("dampingNsPerM", "N.s/m", 203, " c=", 160.0)],
              model="v02-free-damped/decrementFromTops"))
F.append(case("V02-F26", "Assessment P105", rig(24.0, 0.018, 0.0, 5.0, 8000.0),
              [E("dampedPeriodS", "s", 206, "Td=", 2 * math.pi / 40), E("topHeight[3]", "m", 207, "s: ", 0.018, mm=True),
               E("topTime[3]", "s", 207, "3 Td=", 2 * math.pi / 40)]))
F.append(case("V02-F27", "Assessment P106, cycles to 5 percent", {"topFractionPerCycle": 0.8, "fractionWanted": 0.05},
              [E("logDecrement", "", 209, "delta=", "one"), E("dampingRatio", "", 209, "z=", "one")],
              state={"wholeCycles": 14}, model="v02-free-damped/decrementFromTops"))
F.append(case("V02-F28", "Assessment P107: which trace is critical", {"massKg": 2.5, "stiffnessNPerM": 1000.0, "x0M": 0.02, "v0MPerS": 0.0, "dampingNsPerM": [250.0, 50.0, 100.0]},
              [E("displacement@t=%s(c=%d)" % (t, c), "m", ln, "over-damped:" if c == 250 else "under-damped:" if c == 50 else "critically damped:", "swing", i, mm=True)
               for c, ln in ((250, 212), (50, 213), (100, 214)) for i, t in enumerate([0.1, 0.2, 0.3, 0.4])]
              + [E("lowestDisplacement(c=50)", "m", 407, "lowest", "swing", mm=True)], queries=[0.1, 0.2, 0.3, 0.4], state={"criticalTrace": "C (c = 100)"}))
F.append(case("V02-F29", "Assessment P108 and property", {"massKg": 4.0, "stiffnessNPerM": 400.0, "x0M": 0.04, "v0MPerS": 0.0, "bandM": 0.002, "dampingNsPerM": [40.0, 160.0, 80.0]},
              [E("bandTimeS(c=40)", "s", 216, "from rest", 2 * math.pi / 10), E("bandTimeS(c=160)", "s", 217, "from rest", 2 * math.pi / 10),
               E("bandTimeS(c=80)", "s", 218, "from rest", 2 * math.pi / 10), E("firstSwingPastCentre(c=40)", "m", 216, "past the centre", 0.04, mm=True)]))


def refused(fid, purpose, inputs, code, rule="SSOT 2.6 (by rule)"):
    return case(fid, purpose, inputs, state={"status": "invalid-input", "code": code, "source": rule})


F.append(case("V02-F30", "Invalid single fields", {"cases": [{"massKg": 0.0}, {"massKg": -1.0}, {"stiffnessNPerM": 0.0}, {"stiffnessNPerM": -1000.0}], "otherwise": "preset"},
              state={"status": "invalid-input", "codes": ["v02.mass-not-positive", "v02.mass-not-positive", "v02.stiffness-zero", "v02.stiffness-negative"], "source": "SSOT 2.6 (by rule)"}))
F.append(case("V02-F31", "Damping ratio limit and its boundary", rig([2001.0, 2000.0]),
              state={"c=2001": {"status": "invalid-input", "code": "v02.damping-too-large"}, "c=2000": {"status": "valid"}, "source": "SSOT 2.2 (by rule)"}))
F.append(case("V02-F32", "Swing limit and its boundary", rig(10.0, 0.0, [25.0, 20.0]),
              state={"v0=25": {"status": "invalid-input", "code": "v02.swing-too-large"}, "v0=20": {"status": "valid"}, "source": "SSOT 2.2 (by rule)"}))
F.append(case("V02-F33", "Query domain", rig(10.0), [E("displacement@t=60", "m", 393, "x=", "swing")], queries=[-0.01, 60.0, 60.001],
              state={"t=-0.01": {"status": "unsupported", "code": "v02.time-out-of-range"}, "t=60.001": {"status": "unsupported", "code": "v02.time-out-of-range"}, "source": "SSOT 2.6 (by rule)"}))
F.append(case("V02-F34", "Zero swing", rig(10.0, 0.0, 0.0), queries=[0.1],
              state={"status": "valid", "displacement": 0.0, "velocity": 0.0, "bandTimeS": 0.0, "notApplicable": ["tops", "crossingTimeS", "curveThroughTops"], "atolSI": 1e-15, "source": "SSOT 2.6 (by rule)"}))
F.append(case("V02-F35", "A003 Compare with two tops of the c = 16 trace", {"firstTopM": val(27, "(mm):", 0, True), "laterTopM": val(27, "(mm):", 2, True), "cycles": 2, "massKg": 2.5, "stiffnessNPerM": 1000.0},
              [E("logDecrement", "", 23, "delta=", "one"), E("dampingRatio", "", 25, "exact", "one")],
              state={"dampingNsPerM": 16.0}, model="v02-free-damped/decrementFromTops"))
F.append(case("V02-F36", "Band time beyond the query domain", rig(0.01, bandM=0.001), [E("displacement@t=60", "m", 395, "x=", "swing")],
              queries=[60.0], state={"bandTimeS": {"status": "unsupported", "code": "v02.band-time-out-of-range"}, "source": "SSOT 2.6; v02:L394"}))
F.append(case("V02-F37", "Not a number and an unknown key", {"v0MPerS": "NaN", "alsoTried": {"extraKey": "variant"}, "otherwise": "preset"},
              state={"status": "invalid-input", "code": "v02.not-valid", "source": "master S2 (by rule)"}))
F.append(case("V02-F38", "Helper domain", {"cases": ["later top >= earlier top", "top <= 0"]},
              state={"status": "invalid-input", "codes": ["v02.tops-not-decreasing", "v02.top-not-positive"], "source": "SSOT 2.6 (by rule)"},
              model="v02-free-damped/decrementFromTops"))

def printed(fid, purpose, rows):
    """Numbers the written sections print, worked out here from the closed forms of SSOT 2.4, not taken from the model."""
    return {"id": fid, "purpose": purpose, "model": "printed values", "inputsSI": {},
            "expected": [{"quantity": q, "unit": u, "value": x, "rtol": RTOL, "atol": 1e-9 * abs(x), "atolScale": q, "source": "closed form"} for q, u, x in rows]}


def delta(z):
    return 2 * math.pi * z / math.sqrt(1 - z * z)


def crit_time(wn, fraction):
    """The time at which (1 + wn t) e^(-wn t) falls to the fraction, by halving."""
    lo, hi = 0.0, 100.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if (1 + mid) * math.exp(-mid) > fraction else (lo, mid)
    return lo / wn


d10, d20, d05, d15 = delta(0.1), delta(0.2), delta(0.05), delta(0.15)
tops10 = [0.02 * math.exp(-n * d10) for n in range(4)]
wd1 = 25.0 * math.sqrt(0.96)
F.append(printed("V02-F39", "Figures of the Overview, the concepts and the worked examples", [
    ("fallFirstToSecond", "m", tops10[0] - tops10[1]), ("fallSecondToThird", "m", tops10[1] - tops10[2]), ("fallThirdToFourth", "m", tops10[2] - tops10[3]),
    ("shortFormTooHighPercent(z=0.3)", "", 100 * (1 / math.sqrt(1 - 0.09) - 1)),
    ("P001 oneLessZetaSquared", "", 0.96), ("P001 sqrtOneLessZetaSquared", "", math.sqrt(0.96)), ("P001 twoPiZeta", "", 2 * math.pi * 0.2), ("P001 topRatio", "", math.exp(d20)),
    ("P001 decay@t=0.1", "", math.exp(-0.5)), ("P001 wdt@t=0.1", "rad", wd1 * 0.1), ("P001 cos", "", math.cos(wd1 * 0.1)), ("P001 sin", "", math.sin(wd1 * 0.1)),
    ("P001 sineCoefficient", "m", 5 * 0.01 / wd1),
    ("P002 root", "", math.sqrt(4 * math.pi ** 2 + (math.log(4) / 4) ** 2)),
    ("P003 nextTopFraction", "", math.exp(-d05)), ("P003 ln5OverDelta", "", math.log(5) / d05), ("P003 wholeCycles", "", float(math.floor(math.log(5) / d05) + 1)),
    ("P004 ratio@0.4", "", 5 * math.exp(-4)), ("P004 ratio@0.5", "", 6 * math.exp(-5)), ("P004 ratio@0.47", "", 5.7 * math.exp(-4.7)), ("P004 ratio@0.474", "", 5.74 * math.exp(-4.74)),
    ("P004 rootOfZetaSquaredLessOne", "", math.sqrt(2.5 ** 2 - 1)),
    ("P004 C1", "m", 0.03 * (2.5 + math.sqrt(5.25)) / (2 * math.sqrt(5.25))), ("P004 C2", "m", -0.03 * (2.5 - math.sqrt(5.25)) / (2 * math.sqrt(5.25))),
    ("P004 C1OverBand", "", (2.5 + math.sqrt(5.25)) / (2 * math.sqrt(5.25)) * 0.03 / 0.0015),
]))
wd7 = 5.0 * math.sqrt(1 - 0.16)
z7 = 0.4
s1h, s2h = -5 * (2.6 - math.sqrt(2.6 ** 2 - 1)), -5 * (2.6 + math.sqrt(2.6 ** 2 - 1))
s1q, s2q = -10 * (2 - math.sqrt(3)), -10 * (2 + math.sqrt(3))
F.append(printed("V02-F40", "Figures of the practice problems and the assessment replies", [
    ("P005 topRatio", "", math.exp(d15)), ("P005 topAfter2CyclesAsFraction", "", math.exp(-2 * d15)), ("P005 ln10OverDelta", "", math.log(10) / d15),
    ("P005 wholeCycles", "", float(math.floor(math.log(10) / d15) + 1)),
    ("P006 topRatio", "", 9.0 / 2.0), ("P006 zetaShortForm", "", math.log(4.5) / 3 / (2 * math.pi)),
    ("P007 wd(c=8)", "rad/s", wd7), ("P007 zeta(c=52)", "", 2.6), ("P007 C1(c=52)", "m", -s2h * 0.05 / (s1h - s2h)), ("P007 criticalWnT", "", 5 * crit_time(5.0, 0.05)),
    ("P007 halfSwing1", "m", 0.05 * math.exp(-z7 * 5 * math.pi / wd7)), ("P007 halfSwing2", "m", 0.05 * math.exp(-z7 * 5 * 2 * math.pi / wd7)), ("P007 halfSwing3", "m", 0.05 * math.exp(-z7 * 5 * 3 * math.pi / wd7)),
    ("P007 halfPeriod1", "s", math.pi / wd7), ("P007 halfPeriod2", "s", 2 * math.pi / wd7), ("P007 halfPeriod3", "s", 3 * math.pi / wd7),
    ("P101 criticalDamping", "N*s/m", 2 * math.sqrt(5400.0 * 6.0)), ("P101 sqrtKM", "N*s/m", math.sqrt(5400.0 * 6.0)),
    ("P105 logDecrement", "", delta(0.06)), ("P106 topAfter13CyclesAsFraction", "", 0.8 ** 13),
    ("P108 halfPeriod(P)", "s", math.pi / (10 * math.sqrt(0.75))), ("P108 C1(Q)", "m", -s2q * 0.04 / (s1q - s2q)), ("P108 slowRoot(Q)", "1/s", -s1q),
]))

doc = {"topicId": "V02", "contentVersion": "0.3", "status": "draft, Phase B, not reviewed",
       "generatedBy": "reference/make_fixtures.py from reference/v02_reference_output.txt (which it first reproduces)",
       "tolerance": "pass when |actual - expected| <= atol + rtol |expected| (SSOT 5.1)",
       "conventionId": "V-x-eq-v1", "fixtures": F}
text = json.dumps(doc, indent=1, ensure_ascii=True) + "\n"
with open(TARGET, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print("wrote %s: %d fixtures, %d expected values" % (os.path.relpath(TARGET, HERE), len(F), sum(len(f.get("expected", [])) for f in F)))
