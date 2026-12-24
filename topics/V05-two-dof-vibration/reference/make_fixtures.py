#!/usr/bin/env python3
"""V05: write draft/fixtures.json from the reference script (Phase B of docs/PARALLEL_AUTHORING.md).

Pure Python standard library. It runs v05_reference.py in memory, stops unless that output is line
for line the committed v05_reference_output.txt, and then reads every expected value of the fixtures
V05-F0 to V05-F36 (SSOT section 5.1) from a named line of that output. No expected value is typed
here: this file holds only the fixture inputs (SI), the pattern and line each value is read from and
the tolerance rule of SSOT 5.1. Displacements are printed in mm and stored in m. A second run writes
the same bytes.

Run:   py -3.11 -B make_fixtures.py          (writes ../draft/fixtures.json)
       py -3.11 -B make_fixtures.py --check  (compares, writes nothing; exit 1 on a difference)
"""
import contextlib
import io
import json
import os
import re
import runpy
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_FILE = os.path.join(HERE, "v05_reference_output.txt")
JSON_FILE = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)"
RTOL = 1e-9
MM = 1e-3

buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    runpy.run_path(os.path.join(HERE, "v05_reference.py"), run_name="__main__")
with open(OUT_FILE, encoding="utf-8", newline="") as fh:
    COMMITTED = fh.read().splitlines()
if buf.getvalue().splitlines() != COMMITTED:
    sys.exit("v05_reference.py no longer reproduces v05_reference_output.txt: no fixtures written")
LINES = [" ".join(t.split()) for t in COMMITTED]   # runs of spaces read as one; numbers unchanged


def g(n, pattern):
    """The numbers captured by `pattern` ('#' stands for one number) on output line n (1-based)."""
    m = re.search(pattern.replace("#", NUM), LINES[n - 1])
    if not m:
        sys.exit("line %d does not match %r: %s" % (n, pattern, LINES[n - 1]))
    vals = [float(x) for x in m.groups()]
    return [0.0 if v == 0 else v for v in vals]


def q(value, unit, n, scale=None, factor=1.0):
    """A numeric expected value with its tolerance (SSOT 5.1) and source line."""
    if isinstance(value, list) and len(value) == 1:
        value = value[0]
    out = [v * factor for v in value] if isinstance(value, list) else value * factor
    big = max(abs(v) for v in out) if isinstance(out, list) else abs(out)
    scale = big if scale is None else scale
    atol = 1e-9 * scale if scale else 1e-12
    line = "v05:L%d" % n if isinstance(n, int) else n
    return {"value": out, "unit": unit, "line": line, "atol": float("%.6g" % atol), "rtol": RTOL}


def w(value, n=None, rule=None):
    """A word, list of words or code compared exactly."""
    return {"value": value, "line": "v05:L%d" % n if n else (rule or "by rule"), "compare": "exact"}


def fx(fid, name, model, inputs, expected, lines):
    return {"id": fid, "name": name, "model": model, "inputsSI": inputs, "expected": expected,
            "sourceLines": lines}


def walls(m1, m2, kA, kc, kB, **extra):
    d = {"variant": "translational", "mass1Kg": m1, "mass2Kg": m2, "springLeftNPerM": kA,
         "springMiddleNPerM": kc, "springRightNPerM": kB}
    d.update(extra)
    return d


def rotors(j1, j2, kt, **extra):
    d = {"variant": "torsional", "inertia1KgM2": j1, "inertia2KgM2": j2, "shaftStiffnessNmPerRad": kt}
    d.update(extra)
    return d


def abc(n):
    """a, b, c of the printed 'a L^2 - mb L + c = 0' (b is negative)."""
    a, mb, c = g(n, r"frequency equation # L\^2 - # L \+ # = 0")
    return [a, -mb, c]


def mode(n, rigid=False, shape=True, hi=None):
    """The numbers of one 'mode i:' line; hi is the higher frequency, the scale of its tolerance."""
    if rigid:
        g(n, r"w\^2=0 exactly")
        return {"naturalFrequencySquared": q(0.0, "rad2/s2", n), "modeKind": w("rigid", n),
                "shapeRatio": q(g(n, r"X2/X1=#"), "-", n, scale=1.0),
                "periodS": w("omitted", n)}
    wv = g(n, r" w=# rad/s")[0]
    hi = hi or wv
    out = {"naturalFrequencySquared": q(g(n, r"w\^2=#"), "rad2/s2", n, scale=hi * hi),
           "naturalFrequencyRadPerS": q(wv, "rad/s", n, scale=hi),
           "naturalFrequencyHz": q(g(n, r"f=# Hz"), "Hz", n),
           "periodS": q(g(n, r"T=# s"), "s", n),
           "revPerMin": q(g(n, r"s # rev/min"), "rev/min", n)}
    if shape:
        out["shapeRatio"] = q(g(n, r"X2/X1=#"), "-", n, scale=1.0)
    return out


def modes(n1, n2, rigid=False):
    hi = g(n2, r" w=# rad/s")[0]
    return {"mode1": mode(n1, rigid=rigid, hi=hi), "mode2": mode(n2, hi=hi)}


def node(n):
    return q(g(n, r"fraction # of"), "-", n, scale=1.0)


def xt(n, start):
    """t, x1, x2 of one 't=... s:' line, displacements in m; start = largest start in m."""
    t, x1, x2 = g(n, r"t=# s: x1=# mm x2=# mm")
    return {"tS": t, "x1M": q(x1, "m", n, scale=start, factor=MM), "x2M": q(x2, "m", n, scale=start, factor=MM)}


def shares(n, start):
    a1, a2 = g(n, r"A1=# m \(mode 1\), A2=# m")
    return q([a1, a2], "m", n, scale=start)


def forced(n):
    x1, x2, f = g(n, r"X1=# mm X2=# mm absorber spring force on the machine # N")
    big = max(abs(x1), abs(x2)) * MM
    return {"amplitude1M": q(x1, "m", n, scale=big, factor=MM), "amplitude2M": q(x2, "m", n, scale=big, factor=MM),
            "springForceN": q(f, "N", n)}


def forced_inputs(m1, m2, kA, kc, F, wf):
    return walls(m1, m2, kA, kc, 0.0, forceAmplitudeN=F, forcingRadPerS=wf)


FREE, FORCED, HELPER = "v05-two-mass-free", "v05-two-mass-forced", "v05-absorber-design"
A = (2.0, 2.0, 800.0, 500.0, 800.0)
FX = []

FX.append(fx("V05-F0", "Starter hand-check, K = [[200, -100], [-100, 200]], M = I", FREE,
             walls(1.0, 1.0, 100.0, 100.0, 100.0),
             {**modes(223, 224), "nodeFraction": node(225)}, "v05:L221 to L227"))
FX.append(fx("V05-F1", "Preset A", FREE, walls(*A),
             {"frequencyEquation": q(abc(6), "SI (a, b, c)", 6),
              **modes(7, 8), "nodeFraction": node(9)}, "v05:L5 to L10"))
FX.append(fx("V05-F2", "Single-mass frequencies for preset A (V01 candidate edge)", "consumed: v01-free-undamped",
             {"massKg": 2.0, "stiffnessesNPerM": [800.0, 1300.0]},
             {"naturalFrequenciesRadPerS": q(g(11, r"sqrt\(k/m\)=# rad/s, sqrt\(\(k\+kc\)/m\)=# rad/s"), "rad/s", 11),
              "secondIsNotAPairFrequency": w(True, 11)}, "v05:L11"))
together = {"x10M": 0.01, "x20M": 0.01, "queryTimeS": 0.1}
opposite = {"x10M": 0.01, "x20M": -0.01, "queryTimeS": 0.1}
FX.append(fx("V05-F3", "Preset A started together and opposite", FREE,
             {"cases": [walls(*A, **together), walls(*A, **opposite)]},
             {"together": {"modeSharesM": shares(13, 0.01), "at": xt(14, 0.01)},
              "opposite": {"modeSharesM": shares(16, 0.01), "at": xt(17, 0.01)}}, "v05:L13 to L17"))
FX.append(fx("V05-F4", "Preset A, mass 1 pulled 10 mm", FREE, walls(*A, x10M=0.01, x20M=0.0),
             {"modeSharesM": shares(19, 0.01), "queries": [xt(n, 0.01) for n in range(20, 26)]},
             "v05:L19 to L25"))
FX.append(fx("V05-F5", "Hand-over time and product form of F4", FREE, walls(*A, x10M=0.01, x20M=0.0),
             {"handOverTimeS": q(g(26, r"w1\) = # s"), "s", 26),
              "backAtMass1S": q(g(26, r"mass 1 at # s"), "s", 26),
              "productForm": w("x1 = x10 cos(5t) cos(25t), x2 = x10 sin(5t) sin(25t)", 26)}, "v05:L26"))
FX.append(fx("V05-F6", "Weak middle spring 41 N/m", FREE, walls(2.0, 2.0, 800.0, 41.0, 800.0, x10M=0.01, x20M=0.0),
             {**modes(31, 32), "handOverTimeS": q(g(38, r"hand-over time # s"), "s", 38),
              "queries": [xt(36, 0.01), xt(37, 0.01)]}, "v05:L29 to L38"))
FX.append(fx("V05-F7", "No middle spring, equal sides", FREE, walls(2.0, 2.0, 800.0, 0.0, 800.0),
             {"state": w("uncoupled-equal", 41),
              "doubleRootSquared": q(g(41, r"double root L=#"), "rad2/s2", 41),
              "shapeStatus": w("underdetermined", 41),
              "diagnostics": w(["v05.shape-underdetermined"], rule="by rule (SSOT 2.5)")}, "v05:L41"))
FX.append(fx("V05-F8", "No middle spring, unequal sides", FREE, walls(2.0, 2.0, 800.0, 0.0, 1250.0),
             {"state": w("uncoupled", 42),
              "naturalFrequenciesRadPerS": q(g(42, r"w = # and # rad/s"), "rad/s", 42),
              "mode1ShapeRatio": q(g(42, r"mass 1 only \(X2/X1 = #\)"), "-", 42, scale=1.0),
              "mode2Shape": w("omitted: only mass 2 moves", 42)}, "v05:L42"))
FX.append(fx("V05-F9", "A mass held by no spring", FREE,
             {"cases": [walls(2.0, 2.0, 800.0, 0.0, 0.0), walls(2.0, 2.0, 0.0, 0.0, 800.0)]},
             {"status": w("invalid-input"), "codes": w(["v05.mass-unrestrained"])}, "by rule (SSOT 2.2, 2.5)"))
FX.append(fx("V05-F10", "Rigid mode, no end springs", FREE, walls(1.0, 3.0, 0.0, 300.0, 0.0),
             {**modes(45, 46, rigid=True), "nodeFraction": node(47)}, "v05:L43 to L49"))
W1 = (3.0, 1.5, 2400.0, 1200.0, 0.0)
FX.append(fx("V05-F11", "Swing limit reached by the motion", FREE,
             {"cases": [walls(*W1, x10M=1.0, x20M=0.0), walls(*W1, x10M=0.75, x20M=0.0)]},
             {"over": {"boundsM": q(g(56, r"\|x1\| # m, on \|x2\| # m"), "m", 56),
                       "x2AtPiOver20M": q(g(56, r"x2 = # m \(route"), "m", 56),
                       "status": w("invalid-input", 56), "codes": w(["v05.swing-too-large"], 56)},
              "within": {"boundsM": q(g(57, r"\|x1\| # m, on \|x2\| # m"), "m", 57),
                         "x2AtPiOver20M": q(g(57, r"x2 = # m \(route"), "m", 57),
                         "status": w("valid", 57)}}, "v05:L56, L57"))
FX.append(fx("V05-F12", "P001 chain", FREE, walls(*W1),
             {"frequencyEquation": q(abc(51), "SI (a, b, c)", 51),
              **modes(52, 53), "nodeFraction": node(54)}, "v05:L50 to L55"))
FX.append(fx("V05-F13", "P002: P001 chain, mass 1 pulled 6 mm", FREE, walls(*W1, x10M=0.006, x20M=0.0),
             {"modeSharesM": shares(62, 0.006), "queries": [xt(n, 0.006) for n in (63, 64, 65)]},
             "v05:L62 to L65"))
FX.append(fx("V05-F14", "P003: two rotors on a solid shaft", FREE,
             {"shaftHelper": {"shearModulusPa": 8e10, "diameterM": 0.05, "lengthM": 1.2},
              "rotors": {"inertia1KgM2": 2.0, "inertia2KgM2": 6.0}},
             {"polarSecondMomentM4": q(g(85, r"Jp = # m\^4"), "m^4", 85),
              "shaftStiffnessNmPerRad": q(g(85, r"G Jp/L = # N"), "N m/rad", 85),
              **modes(88, 89, rigid=True), "nodeFraction": node(90),
              "nodeFromRotor1M": q(g(92, r"rotor 1 = # m"), "m", 92)}, "v05:L84 to L92"))
P5 = (5.0, 2.0, 4000.0, 1500.0, 0.0)
FX.append(fx("V05-F15", "P005 chain, mass 2 pulled 10 mm", FREE, walls(*P5, x10M=0.0, x20M=0.01),
             {**modes(69, 70), "nodeFraction": node(71), "modeSharesM": shares(73, 0.01),
              "queries": [xt(74, 0.01), xt(75, 0.01)]}, "v05:L67 to L75"))
FX.append(fx("V05-F16", "P006: two rotors", FREE, rotors(0.4, 0.6, 2160.0),
             {**modes(79, 80, rigid=True), "nodeFraction": node(81)}, "v05:L77 to L83"))
FX.append(fx("V05-F17", "Preset B machine alone (V03 candidate edge)", "consumed: v03-steady-response",
             {"massKg": 20.0, "stiffnessNPerM": 8000.0, "dampingNsPerM": 0.0, "forceAmplitudeN": 40.0,
              "forcingRadPerS": 20.0},
             {"state": w("no-steady-swing", 95),
              "staticDeflectionM": q(g(95, r"X0 = F0/k1 = # mm"), "m", 95, factor=MM)}, "v05:L95"))
settings = [(1000 + 100 * i, n) for i, n in enumerate([96, 97, 98, 99, 100, 101, 102, 104, 105, 106, 107, 108, 109])]
points = []
for k2, n in settings:
    p = {"k2NPerM": float(k2), **forced(n)}
    p["state"] = w("machine-still" if k2 == 1600 else "steady", n)
    points.append(p)
FX.append(fx("V05-F18", "Preset B forced, absorber spring 1000 to 2200 N/m", FORCED,
             forced_inputs(20.0, 4.0, 8000.0, [float(k) for k, _ in settings], 40.0, 20.0),
             {"points": points}, "v05:L96 to L109"))
TUNED = (20.0, 4.0, 8000.0, 1600.0, 0.0)
FX.append(fx("V05-F19", "Tuned pair: the two new natural frequencies", FREE, walls(*TUNED),
             {**modes(112, 113),
              "ratiosToMachine": q(g(116, r"ratios to wn # and #"), "-", 116, scale=1.0)}, "v05:L110 to L116"))
FX.append(fx("V05-F20", "Tuned pair, steady solution held over ten forcing periods (reference only)",
             "reference only", forced_inputs(20.0, 4.0, 8000.0, 1600.0, 40.0, 20.0),
             {"mass1DepartureBoundM": {"value": 1e-15, "unit": "m", "line": "v05:L103", "compare": "upper bound",
                                       "printed": "%.3g mm" % g(103, r"mass 1 # mm")[0]},
              "largestX2M": q(g(103, r"\|x2\| # mm"), "m", 103, factor=MM)}, "v05:L103"))
off = []
for n, m in ((117, 118), (119, 120)):
    wf = g(n, r"at w=# rad/s")[0]
    off.append({"forcingRadPerS": wf, **forced(n),
                "machineAloneAmplitudeM": q(g(m, r"X = # mm"), "m", m, factor=MM)})
FX.append(fx("V05-F21", "Tuned pair at 19 and 21 rad/s, and the machine alone", FORCED,
             forced_inputs(20.0, 4.0, 8000.0, 1600.0, 40.0, [19.0, 21.0]), {"points": off}, "v05:L117 to L120"))
FX.append(fx("V05-F22", "Forcing at each new natural frequency", FORCED,
             forced_inputs(20.0, 4.0, 8000.0, 1600.0, 40.0,
                           [g(123, r"frequency # rad/s")[0], g(124, r"frequency # rad/s")[0]]),
             {"state": w("no-steady-swing", 123), "codes": w(["v05.no-steady-swing"], 124)},
             "v05:L123, L124"))
FX.append(fx("V05-F23", "Just off the lower new frequency: swings over 1 m", FORCED,
             forced_inputs(20.0, 4.0, 8000.0, 1600.0, 40.0, g(125, r"at w=# rad/s")[0]),
             {"computedAmplitudesM": q(g(125, r"X1=# mm X2=# mm"), "m", 125, factor=MM),
              "amplitudesOmitted": w(True, rule="by rule (SSOT 2.5)"),
              "codes": w(["v05.swing-beyond-limit"], rule="by rule (SSOT 2.5)")}, "v05:L125"))
FX.append(fx("V05-F24", "Tuned pair started from rest (reference only)", "reference only",
             forced_inputs(20.0, 4.0, 8000.0, 1600.0, 40.0, 20.0),
             {"largestMachineSwingTenPeriodsM": q(g(122, r"periods # mm \(route"), "m", 122, factor=MM)},
             "v05:L122"))
FX.append(fx("V05-F25", "P004 absorber design", HELPER,
             {"machineMassKg": 150.0, "machineStiffnessNPerM": 540000.0, "forceAmplitudeN": 180.0,
              "forcingRadPerS": 60.0, "absorberSwingM": 0.004},
             {"absorberStiffnessNPerM": q(g(129, r"F0/X2 = # N/m"), "N/m", 129),
              "absorberMassKg": q(g(129, r"m2 = k2/w\^2 = # kg"), "kg", 129),
              "massRatio": q(g(129, r"mu = #"), "-", 129, scale=1.0),
              "machineNaturalFrequencyRadPerS": q(g(129, r"wn = # rad/s"), "rad/s", 129),
              "newNaturalFrequenciesRadPerS": q(g(138, r"frequencies # and # rad/s"), "rad/s", 138),
              "ratiosToMachine": q(g(138, r"ratios # and #"), "-", 138, scale=1.0),
              "tunedToMachine": w(True, rule="by rule (SSOT 2.4)"), **forced(130)}, "v05:L128 to L138"))
FX.append(fx("V05-F26", "P007 absorber design and off-tune speed", HELPER,
             {"machineMassKg": 60.0, "machineStiffnessNPerM": 96000.0, "forceAmplitudeN": 120.0,
              "forcingRadPerS": 40.0, "absorberMassKg": 6.0, "offTuneForcingRadPerS": 42.0},
             {"absorberStiffnessNPerM": q(g(148, r"k2 = m2 w\^2 = # N/m"), "N/m", 148),
              "absorberSwingM": q(g(148, r"F0/k2 = # mm"), "m", 148, factor=MM),
              "newNaturalFrequenciesRadPerS": q(g(148, r"frequencies # and # rad/s"), "rad/s", 148),
              "offTune": {**forced(149),
                          "machineAloneAmplitudeM": q(g(150, r"X = # mm"), "m", 150, factor=MM)}},
             "v05:L140 to L150"))
FX.append(fx("V05-F27", "P101 chain", FREE, walls(6.0, 2.0, 9000.0, 3000.0, 0.0),
             {**modes(156, 157),
              "slipsRadPerS": q([g(160, r"sqrt\(k1/m1\) = #")[0], g(160, r"sqrt\(\(k1\+k2\)/m1\) = #")[0]],
                                "rad/s", 160)}, "v05:L153 to L160"))
FX.append(fx("V05-F28", "P103 between walls", FREE, walls(3.0, 1.0, 900.0, 300.0, 600.0),
             {**modes(165, 166), "nodeFraction": node(167),
              "slipNodeFraction": q(g(169, r"fraction #"), "-", 169, scale=1.0)}, "v05:L162 to L169"))
FX.append(fx("V05-F29", "P104 shaft and rotors", FREE,
             {"shaftHelper": {"shearModulusPa": 8e10, "diameterM": 0.04, "lengthM": 0.9},
              "rotors": {"inertia1KgM2": 1.5, "inertia2KgM2": 4.5}},
             {"shaftStiffnessNmPerRad": q(g(177, r"kt = # N"), "N m/rad", 177),
              **modes(173, 174, rigid=True),
              "nodeFromRotor1M": q(g(177, r"node # m from"), "m", 177),
              "slipNodeFromRotor1M": q(g(177, r"slip node # m"), "m", 177),
              "slipFrequencyRadPerS": q(g(177, r"d\^4/64: w = # rad/s"), "rad/s", 177)}, "v05:L170 to L177"))
P105 = (4.0, 2.0, 4000.0, 2000.0, 0.0)
FX.append(fx("V05-F30", "P105 start from (9 mm, 3 mm)", FREE, walls(*P105, x10M=0.009, x20M=0.003),
             {**modes(181, 182), "modeSharesM": shares(185, 0.009), "queries": [xt(186, 0.009)]},
             "v05:L178 to L187"))
FX.append(fx("V05-F31", "P106 pure-mode starts", FREE, walls(6.0, 2.0, 9000.0, 3000.0, 0.0, x10M=0.005),
             {"x20ForLowerModeM": q(g(189, r"pulled # mm the same way"), "m", 189, factor=MM),
              "x20ForHigherModeM": q(g(189, r"higher mode: # mm"), "m", 189, factor=MM)}, "v05:L188, L189"))
FX.append(fx("V05-F32", "P107 absorber design", HELPER,
             {"machineMassKg": 80.0, "machineStiffnessNPerM": 320000.0, "forceAmplitudeN": 160.0,
              "forcingRadPerS": 50.0, "absorberSwingM": 0.005},
             {"absorberStiffnessNPerM": q(g(191, r"k2 = # N/m"), "N/m", 191),
              "absorberMassKg": q(g(191, r"m2 = # kg; machine"), "kg", 191),
              "machineNaturalFrequencyRadPerS": q(g(191, r"wn = # rad/s"), "rad/s", 191),
              "slipMassKg": q(g(191, r"k2/wn\^2 = # kg"), "kg", 191),
              "newNaturalFrequenciesRadPerS": q([g(195, r" w=# rad/s")[0], g(196, r" w=# rad/s")[0]],
                                                "rad/s", "v05:L195, L196"),
              "tunedToMachine": w(False, rule="by rule (SSOT 2.4)")}, "v05:L190 to L198"))
FX.append(fx("V05-F33", "P108 at, above and between the resonances", FORCED,
             forced_inputs(200.0, 10.0, 800000.0, 40000.0, 200.0,
                           [g(207, r"at w=# rad/s")[0], 66.0]),
             {"atTunedSpeed": {**forced(207), "state": w("machine-still", 207)},
              "at66": {**forced(208), "state": w("steady", 208),
                       "machineAloneAmplitudeM": q(g(209, r"X = # mm"), "m", 209, factor=MM)},
              "newNaturalFrequenciesRadPerS": q(g(206, r"frequencies # and # rad/s"), "rad/s", 206)},
             "v05:L199 to L209"))
FX.append(fx("V05-F34", "Sampling of the time axes and of the A003 curve", "sampling rule (SSOT 2.7)",
             {"preset": "F4", "weakPreset": "F6"},
             {"axisEndS": q(g(212, r"axis 0 to # s"), "s", 212),
              "intervals": w(int(g(213, r"# intervals")[0]), 213),
              "chordGaps": {str(int(g(n, r"with # intervals")[0])): q(g(n, r"gap # mm"), "m", n, scale=0.01, factor=MM)
                            for n in (214, 215, 216)},
              "weakAxisEndS": q(g(217, r"axis 0 to # s"), "s", 217),
              "weakIntervals": w(int(g(217, r", # intervals")[0]), 217),
              "a003PolylineGapM": q(g(121, r"exact curve # mm"), "m", 121, scale=0.02, factor=MM)},
             "v05:L121, L212 to L217"))
bad = [
    ("m1 = 0", walls(0.0, *A[1:]), "invalid-input", "v05.mass-not-positive"),
    ("kA = -1", walls(2.0, 2.0, -1.0, 500.0, 800.0), "invalid-input", "v05.stiffness-negative"),
    ("x10 = 1.5 m", walls(*A, x10M=1.5, x20M=0.0), "invalid-input", "v05.out-of-range"),
    ("torsional with mass1Kg", {**walls(*A), "variant": "torsional"}, "invalid-input", "v05.not-valid"),
    ("m1 = NaN", walls("NaN", *A[1:]), "invalid-input", "v05.not-valid"),
    ("forced with kc = 0", forced_inputs(20.0, 4.0, 8000.0, 0.0, 40.0, 20.0), "invalid-input", "v05.no-absorber-spring"),
    ("forced with F0 = 0", forced_inputs(20.0, 4.0, 8000.0, 1600.0, 0.0, 20.0), "invalid-input", "v05.out-of-range"),
    ("forced with w = 0", forced_inputs(20.0, 4.0, 8000.0, 1600.0, 40.0, 0.0), "invalid-input", "v05.out-of-range"),
    ("helper with both m2 and X2", {"machineMassKg": 150.0, "machineStiffnessNPerM": 540000.0,
                                    "forceAmplitudeN": 180.0, "forcingRadPerS": 60.0,
                                    "absorberMassKg": 12.5, "absorberSwingM": 0.004},
     "invalid-input", "v05.design-choice"),
    ("solver configuration with steps", {**walls(*A), "solverConfig": {"steps": 1}}, "unsupported", None),
]
FX.append(fx("V05-F35", "Invalid and unsupported inputs", "all three entries",
             {"cases": [{"label": lab, "inputs": inp} for lab, inp, _, _ in bad]},
             {"cases": [{"label": lab, "status": w(st), "codes": w([code] if code else [])}
                        for lab, _, st, code in bad]}, "by rule (SSOT 2.2, 2.5)"))
FX.append(fx("V05-F36", "Query time range", FREE, walls(*A, x10M=0.01, x20M=0.0, queryTimesS=[-0.01, 60.0, 60.001]),
             {"statuses": w(["unsupported", "valid", "unsupported"], rule="by rule (SSOT 2.7)"),
              "codes": w(["v05.time-out-of-range"], rule="by rule (SSOT 2.7)")}, "by rule (SSOT 2.7)"))

doc = {"topic": "V05", "ssot": "topics/V05-two-dof-vibration/SSOT.md revision 0.4",
       "generator": "topics/V05-two-dof-vibration/reference/make_fixtures.py",
       "referenceOutput": "topics/V05-two-dof-vibration/reference/v05_reference_output.txt "
                          "(%d lines)" % len(LINES),
       "units": "SI; angles in radians; displacements in m",
       "tolerance": "|actual - expected| <= atol + rtol*|expected| per component (SSOT 5.1); atol = 1e-9 x the "
                    "case's natural scale; rtol 1e-9; words, states, statuses and codes exact",
       "status": "Phase B draft, 24 December 2026; not reviewed; T0 and all gates BLOCKED",
       "fixtures": FX}
text = json.dumps(doc, indent=1, ensure_ascii=True, allow_nan=False) + "\n"
ids = [x["id"] for x in FX]
assert ids == ["V05-F%d" % i for i in range(37)], ids
if "--check" in sys.argv:
    with open(JSON_FILE, encoding="ascii", newline="") as fh:
        same = fh.read() == text
    print("fixtures.json " + ("matches" if same else "DIFFERS from") + " a fresh generation")
    sys.exit(0 if same else 1)
with open(JSON_FILE, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print("wrote %s: %d fixtures, %d bytes" % (os.path.relpath(JSON_FILE, HERE), len(FX), len(text.encode())))
