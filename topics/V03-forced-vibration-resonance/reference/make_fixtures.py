#!/usr/bin/env python3
"""Write ../draft/fixtures.json for V03 from the reference output. Pure data out, standard library only.

It first runs v03_reference.py and stops unless the run reproduces the committed
v03_reference_output.txt exactly, apart from line endings. Every expected number is then read from a named line of that
output (never typed here) and, where the output prints millimetres, divided by 1000 in decimal
arithmetic, so the JSON holds SI values with the printed digits. Inputs are the SI inputs of SSOT
section 5.1; angles stay in degrees, as the model's lagDeg output does. Tolerance is the model tolerance of SSOT 5.1: |actual - expected| <= atol + rtol |expected|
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
SCRIPT = os.path.join(HERE, "v03_reference.py")
OUTPUT = os.path.join(HERE, "v03_reference_output.txt")
TARGET = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"-?\d+(?:\.\d+)?(?:e[-+]?\d+)?"
RTOL = 1e-9

run = subprocess.run([sys.executable, "-B", SCRIPT], capture_output=True, cwd=HERE)
committed = open(OUTPUT, "rb").read().replace(b"\r\n", b"\n")
if run.returncode != 0 or run.stdout.replace(b"\r\n", b"\n") != committed:
    sys.exit("v03_reference.py does not reproduce v03_reference_output.txt; fixtures not written")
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


def case(fid, purpose, inputs, rows=(), queries=None, state=None, model="v03-steady-response", note=None):
    expected = []
    for name, unit, x, line, scale in rows:
        s = abs(x) if scale == "self" else SCALES[scale] if isinstance(scale, str) else float(scale)
        if scale != "self" and abs(x) < 1e-9 * s:
            x = 0.0  # floating-point noise around zero, far inside the tolerance
        expected.append({"quantity": name, "unit": unit, "value": x, "rtol": RTOL, "atol": 1e-9 * s if s else 1e-15,
                         "atolScale": scale if scale != "self" else name, "source": "v03:L%d" % line})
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


# natural scales: wn, Tn and X0 of the preset rig (SSOT 5.1 header), 1 for ratios, 180 deg for lags
WN, TN, X0, LAG = 20.0, 2 * math.pi / 20, 0.02, 180.0
F = []
SW = "v03-forced-harmonic"


def rig(w=20.0, c=10.0, f0=20.0, m=2.5, k=1000.0, **extra):
    d = {"massKg": m, "stiffnessNPerM": k, "dampingNsPerM": c, "forceAmplitudeN": f0}
    if w is not None:
        d["forcingRadPerS"] = w
    d.update(extra)
    return d


def resp(line, tag="", mf=True, x=True, lag=True, scale=X0):
    rows = []
    if mf:
        rows.append(E("magnificationFactor" + tag, "", line, "MF=", 1.0))
    if x:
        rows.append(E("steadyAmplitudeM" + tag, "m", line, "X=", scale, mm=True))
    if lag:
        rows.append(E("lagDeg" + tag, "deg", line, "lag=", LAG))
    return rows


def start(line, scale=TN):
    return [E("startDiedAwayTimeS", "s", line, "for good after ", scale),
            E("startDiedAwayShortFormS", "s", line, "short form ln(20)/(z wn)=", scale),
            E("firstReach95S", "s", line, "95 % of X at ", scale)]


F.append(case("V03-F0", "Starter hand-check kept as a fixture only", rig(10.0, 2.0, 1.0, 1.0, 100.0),
              [E("steadyAmplitudeM", "m", 168, "X=", 0.01), E("lagRad", "rad", 168, "lag=", math.pi)]))
rows = []
for i, w in enumerate([5, 10, 15, 18, 19, 20, 21, 22, 25, 30, 40, 60]):
    rows += resp(6 + i, "@w=%d" % w)
F.append(case("V03-F1", "Preset: nominal response table", rig(None, forcingValuesRadPerS=[5, 10, 15, 18, 19, 20, 21, 22, 25, 30, 40, 60]), rows))
F.append(case("V03-F2", "Slow and fast ends", rig(None, limit="r to 0", forcingValuesRadPerS=[100, 200]),
              resp(18, "@limit r->0", lag=False) + resp(19, "@r=5", x=False) + resp(20, "@r=10", x=False)))
rows = []
for ln, z in zip(range(23, 30), ["0.05", "0.10", "0.15", "0.20", "0.30", "0.50", "0.70"]):
    rows += [E("peakRatio(z=%s)" % z, "", ln, "r_peak=", 1.0), E("peakMagnification(z=%s)" % z, "", ln, "MF_max=", 1.0),
             E("shortFormErrorPercent(z=%s)" % z, "%", ln, "MF(1)=1/(2z)=", 100.0, 1)]
F.append(case("V03-F3", "Peak by closed form only", {"dampingRatios": [0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7]}, rows))
F.append(case("V03-F4", "No peak", {"dampingRatios": [0.75, 0.8]},
              [E("magnificationFactor(z=0.75,r=%s)" % r, "", 31, "MF(%s)=" % r, 1.0) for r in ("0.2", "0.5", "1")]
              + [E("magnificationFactor(z=0.8,r=%s)" % r, "", 32, "MF(%s)=" % r, 1.0) for r in ("0", "0.5", "1", "2")],
              state={"peak": "not applicable (z >= 0.707106781186547)"}))
F.append(case("V03-F5", "Half-power points and short form", {"dampingRatio": 0.1},
              [E("halfPowerRatio1", "", 33, "r1=", 1.0), E("halfPowerRatio2", "", 33, "r2=", 1.0),
               E("halfPowerShortForm", "", 33, "(r2-r1)/2=", 1.0), E("halfPowerShortFormErrorPercent", "%", 33, "(r2-r1)/2=", 100.0, 1)]))
F.append(case("V03-F6", "Three frequencies apart", rig(None),
              [E("peakFrequencyRadPerS", "rad/s", 34, "w_peak=", WN), E("peakAmplitudeM", "m", 34, "X_peak=", X0, mm=True),
               E("dampedFrequencyRadPerS", "rad/s", 34, "wd=", WN), E("steadyAmplitudeM@wd", "m", 34, "X there ", X0, mm=True),
               E("steadyAmplitudeM@wn", "m", 34, "w=wn: X=", X0, mm=True)]))
F.append(case("V03-F7", "The peak does not move with the force", rig(None, f0=40.0),
              [E("steadyAmplitudeM@wn", "m", 35, "X at r=1 ", X0, mm=True), E("peakFrequencyRadPerS", "rad/s", 35, "peak still at ", WN)]))
TS = [0.1, 0.25, 0.5, 1.0, 2.0, 3.0]
rows = []
for i, t in enumerate(TS):
    rows.append(E("displacement@t=%s" % t, "m", 51 + i, "x=", X0, mm=True))
    share = E("startShareLeft@t=%s" % t, "", 51 + i, "start left ", 1.0)
    rows.append((share[0], share[1], float(Decimal(nums(51 + i, "start left ")[0]) / 100), share[3], share[4]))
F.append(case("V03-F8", "Whole motion from rest at r = 1", rig(x0M=0.0, v0MPerS=0.0), rows, queries=TS, model=SW))
F.append(case("V03-F9", "Start died away, first reach and the free-part start", rig(x0M=0.0, v0MPerS=0.0),
              start(349) + [E("freePartStartDisplacementM", "m", 151, "starts x=", X0), E("freePartStartVelocityMPerS", "m/s", 151, " v=", 0.4)], model=SW))
F.append(case("V03-F10", "No damper at r = 1: the named state", rig(c=0.0, x0M=0.0, v0MPerS=0.0),
              [E("displacement@t=%s" % t, "m", ln, "x=", X0, mm=True) for t, ln in zip([0.5, 1.0, 2.0, 3.0], range(61, 65))]
              + [E("growthPerSecondM", "m/s", 65, "wn/2 = ", 0.2, mm=True)], queries=[0.5, 1.0, 2.0, 3.0], model=SW,
              state={"state": "no-steady-swing", "singular": ["magnificationFactor", "steadyAmplitudeM", "lagDeg"], "code": "v03.no-steady-swing", "source": "SSOT 2.5 (by rule)"}))
F.append(case("V03-F11", "Time limit of the growing swing", rig(c=0.0, x0M=0.0, v0MPerS=0.0, levelM=0.125),
              [E("timeLimitS", "s", 66, "until t = ", TN), E("firstReachLevelS", "s", 67, " at ", TN)], queries=[4.9, 5.0], model=SW,
              state={"t=4.9": {"status": "valid"}, "t=5.0": {"status": "unsupported", "code": "v03.swing-beyond-limit"}}))
F.append(case("V03-F12", "Beating at r = 0.9", rig(18.0, 0.0, x0M=0.0, v0MPerS=0.0),
              [E("steadyAmplitudeM", "m", 72, "steady part ", X0, mm=True), E("beatPeriodS", "s", 72, "(wn - w) = ", TN),
               E("beatLargestM", "m", 72, "(1 - r) = ", X0, mm=True)]
              + [E("displacement@t=%s" % t, "m", ln, " x=", X0, mm=True) for t, ln in (("0.5", 68), ("1", 69), ("pi/2", 70), ("2", 71))],
              queries=[0.5, 1.0, math.pi / 2, 2.0], model=SW, state={"lagDeg": 0.0}))
F.append(case("V03-F13", "Continuity either side of the named state (bounds: MF is ill-conditioned here)", rig(None, 0.0, forcingValuesRadPerS=[20.0 * (1 - 1e-9), 20.0 * (1 + 1e-9)]),
              [E("magnificationFactor@r=1-1e-9", "", 369, "1e-9)=", 1.0), E("magnificationFactor@r=1+1e-9", "", 370, "1e-9)=", 1.0)],
              state={"lagDeg@r=1-1e-9": 0.0, "lagDeg@r=1+1e-9": 180.0, "steadyAmplitudeM": {"omitted": "v03.swing-beyond-limit"}},
              note="expected MF is 1/(2 x 1e-9); compare with rtol 1e-6"))
for e in F[-1]["expected"]:
    e["rtol"] = 1e-6
F.append(case("V03-F14", "Only c = 0 exactly is singular", {"massKg": 2.5, "stiffnessNPerM": 1000.0, "dampingRatios": [0.001, 1e-6], "forceAmplitudeN": 20.0, "forcingRadPerS": 20.0},
              [E("magnificationFactor(z=0.001)", "", 162, "MF=", 1.0), E("magnificationFactor(z=1e-6)", "", 163, "MF=", 1.0)],
              state={"lagDeg": 90.0, "steadyAmplitudeM": {"omitted": "v03.swing-beyond-limit"}}))
F.append(case("V03-F15", "Swing limit and its boundary", rig(None, forceAmplitudesN=[199.0, 201.0], alsoDampingZeroAtRadPerS=19.9),
              [E("steadyAmplitudeM@F0=199", "m", 157, "X=", X0), E("steadyAmplitudeM@c=0,w=19.9", "m", 158, "|=", X0)], model=SW,
              state={"F0=199": {"status": "valid"}, "F0=201": {"status": "invalid-input", "code": "v03.swing-too-large"},
                     "c=0,w=19.9": {"status": "invalid-input", "code": "v03.swing-too-large"}, "source": "SSOT 2.2, 2.5 (by rule)"}))
F.append(case("V03-F16", "Hold mark on the learner's 1 rad/s grid", rig(None, forcingValuesRadPerS="1, 2, ..., 60"),
              [E("steadyAmplitudeM@w=%d" % w, "m", ln, "X=", X0, mm=True) for w, ln in zip(range(18, 23), range(40, 45))]
              + [E("largestOnGridM", "m", 45, "grid: ", X0, mm=True)], state={"largestAtRadPerS": 20.0}))
F.append(case("V03-F17", "Sampling bound of the drawn curve (display only)", {"dampingRatios": [0.1, 0.05], "rRange": [0, 3], "rStep": 0.005},
              [E("largestChordError(z=0.1)", "of MF_max", 46, "largest chord error ", 1.0), E("largestChordError(z=0.05)", "of MF_max", 47, "largest chord error ", 1.0)],
              state={"points": 602}))
F.append(case("V03-F18", "Damping ratio at which the peak reaches MF = 6", {"magnification": 6.0},
              [E("dampingRatio", "", 36, "z < ", 1.0)]))
F.append(case("V03-F19", "Worked case P001", rig(15.0, 40.0, 50.0, 10.0, 4000.0),
              [E("slowPushDisplacementM", "m", 81, "X0=F0/k=", 0.0125, mm=True)] + resp(82, scale=0.0125) + [E("lagRad", "rad", 82, "deg (", math.pi)]))
F.append(case("V03-F20", "Worked case P002: at wn and at the peak", rig(None, 40.0, 50.0, 10.0, 4000.0),
              resp(86, "@wn", scale=0.0125) + [E("peakRatio", "", 90, "peak at r=", 1.0), E("peakFrequencyRadPerS", "rad/s", 90, "w=", WN),
              E("peakFrequencyHz", "Hz", 90, "rad/s (", 3.0)] + resp(89, "@peak", scale=0.0125)))
F.append(case("V03-F21", "Worked case P003: resonance test", rig(30.0, 20.0, 18.0, 8.0, 7200.0, measuredAmplitudeM=0.03),
              [E("dampingRatio", "", 91, "z=1/(2 MF)=", 1.0), E("criticalDampingNsPerM", "N.s/m", 91, "cc=", 480.0), E("steadyAmplitudeM", "m", 92, "X=", 0.03, mm=True), E("lagDeg", "deg", 92, "lag=", LAG)]))
F.append(case("V03-F22", "Worked case P004: the start", rig(20.0, 24.0, 16.0, 4.0, 1600.0, x0M=0.0, v0MPerS=0.0),
              [E("steadyAmplitudeM", "m", 95, "X=", 0.01, mm=True), E("displacement@t=0.5", "m", 96, "x(0.5 s)=", 0.01, mm=True)]
              + start(352) + [("startShareLeft@t=0.5", "", float(Decimal(nums(96, "s: ")[0]) / 100), 96, 1.0)], queries=[0.5], model=SW))
F.append(case("V03-F23", "Worked case P005: no damper", rig(None, 0.0, 8.0, 2.0, 800.0, x0M=0.0, v0MPerS=0.0, forcingValuesRadPerS=[20, 18]),
              [E("growthPerSecondM@w=20", "m/s", 97, "grows by ", 0.1, mm=True), E("displacement@t=1,w=20", "m", 97, "x(1 s)=", 0.01, mm=True),
               E("steadyAmplitudeM@w=18", "m", 98, "X0/(1-r^2)=", 0.01, mm=True), E("beatPeriodS@w=18", "s", 98, "(wn-w)=", TN), E("beatLargestM@w=18", "m", 98, "X0/(1-r)=", 0.01, mm=True)],
              queries=[1.0], model=SW))
F.append(case("V03-F24", "Practice case P006", rig(12 * math.pi, 240.0, 90.0, 20.0, 18000.0),
              [E("forcingRadPerS", "rad/s", 100, "w=", 30.0), E("frequencyRatio", "", 101, " r=", 1.0)] + resp(102, scale=0.005)))
F.append(case("V03-F25", "Practice case P007", rig(None, 36.0, 48.0, 1.5, 2400.0),
              [E("dampingRatio", "", 105, " z=", 1.0), E("peakFrequencyRadPerS", "rad/s", 105, "w=", 40.0), E("peakMagnification", "", 105, "MF=", 1.0),
               E("peakAmplitudeM", "m", 105, "X=", 0.02, mm=True), E("steadyAmplitudeM@wn", "m", 105, "at wn X=", 0.02, mm=True), E("dampedFrequencyRadPerS", "rad/s", 105, "wd=", 40.0)]))
F.append(case("V03-F26", "Practice case P008", rig(20.0, 12.5, 10.0, 5.0, 2000.0, measuredAmplitudeM=0.04),
              [E("dampingRatio", "", 106, " z=", 1.0), E("steadyAmplitudeM", "m", 106, "phasor ", 0.005, mm=True), E("lagDeg", "deg", 106, "phasor ", LAG, 1)]))
F.append(case("V03-F27", "Practice case P009", rig(20.0, 40.0, 50.0, 10.0, 4000.0, x0M=0.0, v0MPerS=0.0), start(353), model=SW))
F.append(case("V03-F28", "Practice case P010", rig(None, 0.0, 4.5, 0.5, 450.0, x0M=0.0, v0MPerS=0.0, forcingValuesRadPerS=[30, 27]),
              [E("growthPerSecondM@w=30", "m/s", 108, "growth ", 0.15, mm=True), E("displacement@t=0.5,w=30", "m", 108, "x(0.5 s) at wn=", 0.01, mm=True),
               E("steadyAmplitudeM@w=27", "m", 108, "steady ", 0.01, mm=True), E("beatPeriodS@w=27", "s", 108, "beat period ", TN), E("beatLargestM@w=27", "m", 108, "largest ", 0.01, mm=True)],
              queries=[0.5], model=SW))
F.append(case("V03-F29", "Assessment P101", rig(24.0, 48.0, 36.0, 4.0, 3600.0),
              resp(114, scale=0.01) + [E("slipNoDampingAmplitudeM", "m", 115, "X = ", 0.01, mm=True)]))
F.append(case("V03-F30", "Assessment P102", rig(18 * math.pi, 4.0, 12.0, 0.5, 800.0),
              [E("forcingRadPerS", "rad/s", 116, "w=", 40.0)] + resp(118, scale=0.015)
              + [E("slipHzAsRadPerSAmplitudeM", "m", 119, "X=", 0.015, mm=True), E("slipNoQuadrantLagDeg", "deg", 120, "quadrant: ", LAG)]))
F.append(case("V03-F31", "Assessment P103", {"dampingRatio": 0.05, "frequencyRatios": [0.25, 1, 3]},
              sum([resp(ln, "@r=%s" % r, x=False) for ln, r in ((122, "0.25"), (123, "1"), (124, "3"))], [])))
F.append(case("V03-F32", "Assessment P104", {"dampingRatio": 0.2, "frequencyRatios": [0.5, 1, 2]},
              sum([resp(ln, "@r=%s" % r, x=False) for ln, r in ((126, "0.5"), (127, "1"), (128, "2"))], [])))
F.append(case("V03-F33", "Assessment P105", rig(None, 96.0, 64.0, 8.0, 12800.0),
              [E("peakFrequencyRadPerS", "rad/s", 129, "peak w=", 40.0), E("peakAmplitudeM", "m", 129, "X=", 0.005, mm=True),
               E("steadyAmplitudeM@wn", "m", 129, "at wn X=", 0.005, mm=True), E("dampedFrequencyRadPerS", "rad/s", 129, "at wd=", 40.0),
               E("steadyAmplitudeM@wd", "m", 129, "at wd=", 0.005, 1, True)]))
F.append(case("V03-F34", "Assessment P106: no peak", {"dampingRatio": 0.8},
              [E("magnificationFactor@r=%s" % r, "", 131, "MF(%s)=" % r, 1.0) for r in ("0", "0.5", "1")], state={"peak": "not applicable", "monotone": "falls for r in (0, 3]"}))
F.append(case("V03-F35", "Assessment P107: estimate interval", rig(40.0, 24.0, 12.0, 3.0, 4800.0, x0M=0.0, v0MPerS=0.0),
              start(354) + [E("estimateAcceptedFromS", "s", 366, "from ", TN), E("estimateAcceptedToS", "s", 366, " to ", TN)], model=SW))
F.append(case("V03-F36", "Assessment P108: the steady swing does not depend on the start", rig(30.0, 8.0, 8.0, 1.0, 400.0, x0ValuesM=[0.0, 0.03], v0MPerS=0.0),
              [E("steadyAmplitudeM", "m", 137, "X=", 0.02, mm=True), E("lagDeg", "deg", 137, "lag=", LAG),
               E("displacement@t=2,x0=0", "m", 138, "at 2 s x=", 0.02, mm=True), E("displacement@t=2,x0=0.03", "m", 139, "at 2 s x=", 0.02, mm=True),
               E("steadyPart@t=2", "m", 138, "steady part ", 0.02, mm=True)], queries=[2.0], model=SW))


def refused(fid, purpose, inputs, codes, rule, model="v03-steady-response"):
    return case(fid, purpose, inputs, state={"status": "invalid-input", "codes": codes, "source": rule}, model=model)


F.append(refused("V03-F37", "Invalid single fields", {"cases": [{"massKg": 0.0}, {"stiffnessNPerM": 0.0}, {"stiffnessNPerM": -1000.0}, {"dampingNsPerM": -10.0}, {"dampingNsPerM": 2001.0}], "otherwise": "preset"},
                 ["v03.mass-not-positive", "v03.stiffness-zero", "v03.stiffness-negative", "v03.damping-negative", "v03.damping-too-large"], "SSOT 2.5 (by rule)"))
F.append(case("V03-F38", "Force and frequency domain", {"cases": [{"forceAmplitudeN": 0.0}, {"forceAmplitudeN": -20.0}, {"forcingRadPerS": 0.0}, {"forcingRadPerS": -5.0}, {"forcingRadPerS": 401.0}, {"forcingRadPerS": 400.0}], "otherwise": "preset"},
              state={"status": ["invalid-input"] * 5 + ["valid"], "codes": ["v03.force-not-positive", "v03.force-not-positive", "v03.forcing-not-positive", "v03.forcing-not-positive", "v03.forcing-too-fast", None], "source": "SSOT 2.2 (by rule)"}))
F.append(case("V03-F39", "Query domain", rig(x0M=0.0, v0MPerS=0.0), queries=[-0.01, 60.0, 60.001], model=SW,
              state={"t=-0.01": {"status": "unsupported", "code": "v03.time-out-of-range"}, "t=60": {"status": "valid"}, "t=60.001": {"status": "unsupported", "code": "v03.time-out-of-range"}, "source": "SSOT 2.7 (by rule)"}))
rows = []
for tag, ln in (("r=0.5", 152), ("r=2", 153), ("c=0,r=0.9", 154), ("P108,x0=0.03", 155)):
    rows += [E("freePartStartDisplacementM@" + tag, "m", ln, "starts x=", X0), E("freePartStartVelocityMPerS@" + tag, "m/s", ln, " v=", 0.4),
             E("freePartSwingM@" + tag, "m", ln, "m v^2/k)=", X0)]
F.append(case("V03-F40", "Free part handed to V02", {"cases": ["preset r=0.5", "preset r=2", "preset c=0 r=0.9", "V03-F36 with x0 = 0.03"], "startFrom": "rest except the last"}, rows, model=SW))
F.append(case("V03-F41", "A002: lags and lag times", rig(None, forcingValuesRadPerS=[10, 20, 40]),
              [E("lagDeg@w=10", "deg", 7, "lag=", LAG), E("lagDeg@w=20", "deg", 11, "lag=", LAG), E("lagDeg@w=40", "deg", 16, "lag=", LAG)]
              + [E("lagTimeS@w=%d" % w, "s", 145, "behind the force: ", TN, i) for i, w in enumerate([10, 20, 40])]))
F.append(case("V03-F42", "A002 sentence test (whole degrees in sentences)", {"fromFixture": "V03-F41"},
              state={"w=10": "8° behind", "w=20": "a quarter of a cycle behind", "w=40": "172° behind", "source": "VS4; v03:L360, L361"}, model="sentence"))
F.append(case("V03-F43", "Not a number, unknown key, configuration", {"cases": [{"forcingRadPerS": "NaN"}, {"extraKey": "variant"}, {"solverConfig": {"steps": 1}}], "otherwise": "preset"},
              state={"status": ["invalid-input", "invalid-input", "unsupported"], "codes": ["v03.not-valid", "v03.not-valid", "v03.not-valid"], "source": "master S2 (by rule)"}))
F.append(case("V03-F44", "The short form is only for r = 1 from rest", rig(None, forcingValuesRadPerS=[10, 40], x0M=0.0, v0MPerS=0.0),
              [E("startDiedAwayTimeS@w=10", "s", 350, "for good after ", TN), E("startDiedAwayTimeS@w=40", "s", 351, "for good after ", TN),
               E("shortFormErrorPercent@w=10", "%", 350, "short form ln(20)/(z wn)=", 100.0, 1), E("shortFormErrorPercent@w=40", "%", 351, "short form ln(20)/(z wn)=", 100.0, 1)],
              model=SW, state={"firstReach95S": "not applicable"}))

def printed(fid, purpose, values):
    """Numbers the written sections print that are parts of a worked step or the value of a named slip. They are not model outputs:
    each is worked out here from the closed form, independently of the application, and compared only with the printed text."""
    expected = [{"quantity": name, "unit": "", "value": x, "rtol": RTOL, "atol": 1e-9 * max(abs(x), 1.0), "atolScale": name,
                 "source": "make_fixtures.py (closed form)"} for name, x in values]
    return {"id": fid, "purpose": purpose, "model": "printed values", "inputsSI": {}, "expected": expected}


def peak(z, wn=20.0, x0=0.02):
    return wn * math.sqrt(1 - 2 * z * z), x0 / (2 * z * math.sqrt(1 - z * z))


def accepted(zeta, wn, exact_line):
    """The interval of an estimate: from the exact time to the quick one, each widened by 0.0001 s and 1 %."""
    exact, quick = val(exact_line, "for good after "), math.log(20) / (zeta * wn)
    lo, hi = min(exact, quick), max(exact, quick)
    return lo - (0.0001 + 0.01 * lo), hi + (0.0001 + 0.01 * hi)


F.append(printed("V03-F45", "Printed values of the overview, concepts and worked examples", [
    ("P001 oneLessRSquared", 1 - 0.75 ** 2), ("P001 root", math.hypot(1 - 0.75 ** 2, 2 * 0.1 * 0.75)),
    ("P002 dampedFrequencyRadPerS", 20 * math.sqrt(1 - 0.1 ** 2)),
    ("P003 slipZeta", 1 / 12.0), ("P004 criticalDampingNsPerM", 2 * math.sqrt(1600 * 4)),
    ("P004 estimateAcceptedFromS", accepted(0.15, 20.0, 352)[0]), ("P004 estimateAcceptedToS", accepted(0.15, 20.0, 352)[1]),
    ("P005 sin20", math.sin(20.0)), ("P005 cos20", math.cos(20.0)), ("P005 frequencyRatio", 18 / 20),
    ("heavier peakRadPerS", peak(0.2)[0]), ("heavier peakMm", 1000 * peak(0.2)[1])]))
F.append(printed("V03-F46", "Printed values of the practice problems and questions", [
    ("P009 estimateAcceptedFromS", accepted(0.1, 20.0, 353)[0]), ("P009 estimateAcceptedToS", accepted(0.1, 20.0, 353)[1]),
    ("P010 frequencyRatio", 27 / 30), ("P102 frequencyRatio", 18 * math.pi / 40), ("P106 oneLessTwoZetaSquared", 2 * 0.8 ** 2 - 1)]))


doc = {"topicId": "V03", "contentVersion": "0.3", "status": "draft, Phase B, not reviewed",
       "generatedBy": "reference/make_fixtures.py from reference/v03_reference_output.txt (which it first reproduces)",
       "tolerance": "pass when |actual - expected| <= atol + rtol |expected| (SSOT 5.1)",
       "conventionId": "V-x-eq-v1", "phaseConventionId": "V-force-sine-lag-v1", "fixtures": F}
text = json.dumps(doc, indent=1, ensure_ascii=True) + "\n"
with open(TARGET, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print("wrote %s: %d fixtures, %d expected values" % (os.path.relpath(TARGET, HERE), len(F), sum(len(f.get("expected", [])) for f in F)))
