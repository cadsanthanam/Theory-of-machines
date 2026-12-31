#!/usr/bin/env python3
"""Write ../draft/fixtures.json for V01 from the reference output. Pure data out, standard library only.

It first runs v01_reference.py and stops unless the run reproduces the committed
v01_reference_output.txt byte for byte. Every expected number is then read from a named line of that
output (never typed here), so the JSON records where each value comes from. Inputs are the SI inputs
of SSOT section 5.1. Tolerance is the model tolerance of SSOT 5.1: |actual - expected| <= atol + rtol |expected|,
rtol = 1e-9 and atol = 1e-9 x the case's natural scale (named per value). A second run gives a
byte-identical file.

Run from this folder:  py -3.11 -B make_fixtures.py      (elsewhere python3 -B make_fixtures.py)
"""
import json
import math
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "v01_reference.py")
OUTPUT = os.path.join(HERE, "v01_reference_output.txt")
TARGET = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?"
RTOL = 1e-9

run = subprocess.run([sys.executable, "-B", SCRIPT], capture_output=True, cwd=HERE)
committed = open(OUTPUT, "rb").read()
if run.returncode != 0 or run.stdout.replace(b"\r\n", b"\n") != committed:
    sys.exit("v01_reference.py does not reproduce v01_reference_output.txt; fixtures not written")
LINES = committed.decode("ascii").split("\n")


def read(line, label, nth=0):
    """The number that follows `label` (and an optional '=') on output line `line` (1-based)."""
    text = LINES[line - 1]
    pos = -1
    for _ in range(nth + 1):
        pos = text.find(label, pos + 1)
        while pos > 0 and text[pos - 1] not in " ([":
            pos = text.find(label, pos + 1)
        if pos < 0:
            sys.exit("label %r not found on output line %d" % (label, line))
    m = re.match(r"\s*=?\s*(" + NUM + ")", text[pos + len(label):])
    if not m:
        sys.exit("no number after %r on output line %d" % (label, line))
    return float(m.group(1))


def case(fid, purpose, inputs, values, scales=None, queries=None, state=None, note=None):
    """values: (name, unit, line, label[, nth][, scale]) ; scale names another value or a number."""
    got = {}
    rows = []
    for v in values:
        name, unit, line, label = v[:4]
        nth = v[4] if len(v) > 4 and isinstance(v[4], int) else 0
        scale = v[-1] if len(v) > 4 and not isinstance(v[-1], int) else "self"
        x = read(line, label, nth)
        got[name] = x
        rows.append([name, unit, x, line, scale])
    expected = []
    for name, unit, x, line, scale in rows:
        if scale == "self":
            s = abs(x)
        elif isinstance(scale, float):
            s = scale
        else:
            s = abs(got[scale])
        if scale != "self" and abs(x) < 1e-9 * s:
            x = 0.0  # floating-point noise around zero, far inside the tolerance
        expected.append({"quantity": name, "unit": unit, "value": x, "rtol": RTOL, "atol": 1e-9 * s if s else 1e-15,
                         "atolScale": name if scale == "self" else scale, "source": "v01:L%d" % line})
    rec = {"id": fid, "purpose": purpose, "model": inputs.pop("model", "v01-free-undamped"), "inputsSI": inputs}
    if queries:
        rec["queriesSI"] = queries
    if expected:
        rec["expected"] = expected
    if state:
        rec["expectedState"] = state
    if note:
        rec["note"] = note
    return rec


T = "translational"
PRE = {"variant": T, "massKg": 2.5, "stiffnessNPerM": 1000.0, "x0M": 0.02, "v0MPerS": 0.0}


def free(line_w, line_x, line_e):
    """The run outputs printed by the script's free_case block."""
    return [("naturalFrequencyRadPerS", "rad/s", line_w, "wn="), ("naturalFrequencyHz", "Hz", line_w, "fn="),
            ("naturalPeriodS", "s", line_w, "Tn="), ("amplitude", "m", line_x, "X="),
            ("greatestSpeed", "m/s", line_e, "vmax=wn X="), ("greatestAcceleration", "m/s2", line_e, "amax=wn^2 X="),
            ("totalEnergyJ", "J", line_e, "E=k X^2/2=")]


def at(t, line, sx="amplitude", sv="greatestSpeed", angle=False):
    q, w = ("theta", "omega") if angle else ("x", "v")
    return [("displacement@t=%s" % t, "rad" if angle else "m", line, q + "=", sx),
            ("velocity@t=%s" % t, "rad/s" if angle else "m/s", line, w + "=", sv)]


F = []
F.append(case("V01-F0", "Starter hand-check kept (SSOT 5.1)", {"variant": T, "massKg": 2.0, "stiffnessNPerM": 200.0, "x0M": 0.01, "v0MPerS": 0.0},
              [("naturalFrequencyRadPerS", "rad/s", 175, "wn="), ("totalEnergyJ", "J", 175, "E=")],
              queries=[math.pi / 20],
              state={"displacement@t=pi/20": {"value": 0.0, "atol": 1e-15, "computed": read(175, "x(pi/20)="), "source": "v01:L175"}}))
F.append(case("V01-F1", "Preset rig: nominal case, energy, periodicity", dict(PRE),
              free(6, 7, 8) + [("staticDeflectionIfHungM", "m", 9, "d_st = m g / k =")]
              + at("Tn/8", 10) + [("springEnergyJ@t=Tn/8", "J", 10, "spring E=", "totalEnergyJ"), ("motionEnergyJ@t=Tn/8", "J", 10, "motion E=", "totalEnergyJ")]
              + at("Tn/4", 11) + at("Tn/2", 12) + at("Tn", 13) + at("5Tn", 14),
              queries=["Tn/8", "Tn/4", "Tn/2", "Tn", "5Tn"]))
F.append(case("V01-F2", "Second start: starting velocity and phase", dict(PRE, x0M=0.012, v0MPerS=0.32),
              free(24, 25, 26) + [("v0OverWn", "m", 25, "v0/wn=", "amplitude"), ("phaseRad", "rad", 25, "psi=", 3.141592653589793),
                                  ("firstPeakTimeS", "s", 25, "first +X at t=", "naturalPeriodS")] + at(0.05, 28) + at(0.1, 29),
              queries=[0.05, 0.1]))
for fid, purpose, m, k, lw in (("V01-F3", "What-if: four times the mass", 10.0, 1000.0, 32), ("V01-F4", "What-if: four times the stiffness", 2.5, 4000.0, 37),
                               ("V01-F5", "More: twice the mass", 5.0, 1000.0, 42), ("V01-F6", "More: half the mass", 1.25, 1000.0, 47)):
    F.append(case(fid, purpose, dict(PRE, massKg=m, stiffnessNPerM=k), free(lw, lw + 1, lw + 2)))
F.append(case("V01-F7", "Property: the period does not depend on the pull (LO3)", {"variant": T, "massKg": 2.5, "stiffnessNPerM": 1000.0, "x0M": [0.01, 0.02, 0.03], "v0MPerS": 0.0},
              [("naturalPeriodS(x0=0.01)", "s", 17, "formula"), ("naturalPeriodS(x0=0.02)", "s", 6, "Tn="), ("naturalPeriodS(x0=0.03)", "s", 18, "formula"),
               ("timedPeriodS(x0=0.01)", "s", 17, "timed period (C)", 1e-5), ("timedPeriodS(x0=0.03)", "s", 18, "timed period (C)", 1e-5)],
              note="Timed periods are route C (Runge-Kutta); they agree with the formula to the printed digits"))
F.append(case("V01-F8", "Hanging rig: gravity moves the rest position only", {"model": "v01-free-undamped/staticDeflection", "massKg": 2.5, "staticDeflectionM": 0.024516625},
              [("stiffnessNPerM", "N/m", 253, "(forward: k="), ("naturalFrequencyRadPerS", "rad/s", 21, "sqrt(g/d_st) ="),
               ("restPositionByRK4M", "m", 20, "RK4 rest position (mean of turning points)")]))
F.append(case("V01-F9", "Zero stiffness is refused, a state of its own", dict(PRE, stiffnessNPerM=0.0), [],
              state={"status": "invalid-input", "code": "v01.stiffness-zero", "source": "SSOT 2.6; ch:L46"}))
F.append(case("V01-F10", "Negative stiffness is refused, a different state", dict(PRE, stiffnessNPerM=-1000.0),
              [("doublingTimeForTheSideNoteS", "s", 161, "doubling time acosh(2)/20 =")],
              state={"status": "invalid-input", "code": "v01.stiffness-negative", "source": "SSOT 2.6"}))
F.append(case("V01-F11", "Mass not positive", dict(PRE, massKg=[0.0, -1.0]), [],
              state={"status": "invalid-input", "code": "v01.mass-not-positive", "source": "SSOT 2.6 (by rule)"}))
F.append(case("V01-F12", "Zero swing: valid run, phase and first peak not defined", dict(PRE, x0M=0.0),
              [("naturalFrequencyRadPerS", "rad/s", 152, "wn="), ("greatestSpeed", "m/s", 154, "vmax=wn X="), ("totalEnergyJ", "J", 154, "E=k X^2/2="),
               ("displacement@t=0.1", "m", 156, "x="), ("velocity@t=0.1", "m/s", 156, "v=")],
              queries=[0.1],
              state={"status": "valid", "amplitude": 0.0, "phaseRad": "underdetermined", "firstPeakTimeS": "underdetermined",
                     "reason": "the mass does not move", "atolSI": 1e-15, "source": "v01:L153"}))
F.append(case("V01-F13", "Swing limit: cross-field invalid case and its boundary", dict(PRE, x0M=0.0, v0MPerS=25.0),
              [("amplitudeThatWouldResult", "m", 158, "amplitude"), ("largestValidV0FromRest", "m/s", 159, "inside the limit:")],
              state={"status": "invalid-input", "code": "v01.swing-too-large", "boundary": {"v0MPerS": 20.0, "status": "valid", "amplitude": 1.0}, "source": "v01:L158, L159"}))
F.append(case("V01-F14", "Query domain: 0 to 60 s inclusive", dict(PRE),
              [("displacement@t=60", "m", 237, "x(60 s) =", 0.02), ("velocity@t=60", "m/s", 237, "v(60 s) =", 0.4)],
              queries=[-0.01, 60.0, 60.001],
              state={"t=-0.01": {"status": "unsupported", "code": "v01.time-out-of-range"}, "t=60": {"status": "valid"},
                     "t=60.001": {"status": "unsupported", "code": "v01.time-out-of-range"}, "source": "SSOT 2.6, 2.8 (by rule)"}))
F.append(case("V01-F15", "Not a number and an unknown key", {"variant": T, "massKg": 2.5, "stiffnessNPerM": 1000.0, "x0M": 0.02, "v0MPerS": "NaN", "alsoTried": {"extraKey": "c"}}, [],
              state={"status": "invalid-input", "code": "v01.not-valid", "source": "master S2 (by rule)"}))
F.append(case("V01-F16", "Worked case P001", {"variant": T, "massKg": 5.0, "stiffnessNPerM": 4500.0, "x0M": 0.008, "v0MPerS": -0.45},
              free(54, 55, 56) + [("phaseRad", "rad", 55, "psi=", 3.141592653589793), ("firstPeakTimeS", "s", 55, "first +X at t=", "naturalPeriodS")]
              + at(0.05, 58) + [("speedAtX=0.008", "m/s", 59, "energy route", "greatestSpeed")],
              queries=[0.05]))
F.append(case("V01-F17", "Worked case P002 (static-deflection helper)", {"model": "v01-free-undamped/staticDeflection", "massKg": 120.0, "staticDeflectionM": 0.006},
              [("naturalFrequencyRadPerS", "rad/s", 62, "wn=sqrt(g/d_st)="), ("naturalFrequencyHz", "Hz", 62, "fn="), ("naturalPeriodS", "s", 62, "Tn="),
               ("stiffnessNPerM", "N/m", 62, "k=m g/d_st=")]))
F.append(case("V01-F18", "Worked case P003, torsional, with the shaft helper", {"variant": "torsional", "shearModulusPa": 8e10, "diameterM": 0.012, "lengthM": 0.6,
                                                                              "inertiaKgM2": 0.06, "theta0Rad": read(67, "theta0="), "omega0RadPerS": 0.0},
              [("polarSecondMomentM4", "m4", 66, "Jp="), ("torsionalStiffnessNmPerRad", "N.m/rad", 66, "kt=G Jp/L="),
               ("naturalFrequencyRadPerS", "rad/s", 68, "wn="), ("naturalFrequencyHz", "Hz", 68, "fn="), ("naturalPeriodS", "s", 68, "Tn="),
               ("greatestAngularSpeed", "rad/s", 70, "vmax=wn X="), ("totalEnergyJ", "J", 70, "E=kt X^2/2=")]
              + [("angle@t=0.005", "rad", 71, "theta=", "angle@t=0.005"), ("angle@t=0.01", "rad", 72, "theta=", "angle@t=0.01")],
              queries=[0.005, 0.01]))
F.append(case("V01-F19", "Worked case P004, period scaling", {"model": "ratio rule", "periodS": 0.4, "massFactor": 1.5},
              [("periodWithMassTimes1.5", "s", 77, "Tn = 0.40 sqrt(1.5) ="), ("periodWithMassAndStiffnessTimes1.5", "s", 79, "(C):")]))
F.append(case("V01-F20", "P005 speed at a position: energy route against motion route", {"variant": T, "massKg": 0.8, "stiffnessNPerM": 500.0, "x0M": -0.007, "v0MPerS": 0.6, "position": 0.015},
              [("speedAtX=0.015", "m/s", 87, "energy route"), ("speedAtX=0.015 (route B search)", "m/s", 87, "s:", 1e-5)]))
F.append(case("V01-F21", "Practice case P005", {"variant": T, "massKg": 0.8, "stiffnessNPerM": 500.0, "x0M": -0.007, "v0MPerS": 0.6},
              free(82, 83, 84) + [("phaseRad", "rad", 83, "psi=", 3.141592653589793)] + at(0.1, 86), queries=[0.1]))
F.append(case("V01-F22", "Practice case P006, torsional", {"variant": "torsional", "shearModulusPa": 8e10, "diameterM": 0.02, "lengthM": 0.5,
                                                          "inertiaKgM2": 0.25, "theta0Rad": read(90, "theta0="), "omega0RadPerS": 0.0},
              [("polarSecondMomentM4", "m4", 89, "Jp="), ("torsionalStiffnessNmPerRad", "N.m/rad", 89, "kt="),
               ("naturalFrequencyRadPerS", "rad/s", 91, "wn="), ("naturalFrequencyHz", "Hz", 91, "fn="), ("naturalPeriodS", "s", 91, "Tn="),
               ("greatestAngularSpeed", "rad/s", 93, "vmax=wn X="), ("angle@t=0.01", "rad", 94, "theta=", "angle@t=0.01")],
              queries=[0.01]))
F.append(case("V01-F23", "Practice cases P007 and P008", {"model": "v01-free-undamped/staticDeflection", "staticDeflectionM": 0.0025, "P008": {"frequencyHz": 5.0, "stiffnessFactor": 4, "massFactor": 2}},
              [("naturalFrequencyRadPerS", "rad/s", 97, "wn="), ("naturalFrequencyHz", "Hz", 97, "fn="), ("naturalPeriodS", "s", 97, "Tn="),
               ("revPerMinOneTurnPerSwing", "rev/min", 97, "rev/min="), ("P008 newFrequencyHz", "Hz", 99, "new fn = 5 sqrt(4/2) ="),
               ("P008 newPeriodS", "s", 99, "new Tn ="), ("P008 massFactorToRestore", "", 100, "with the new spring:")]))
F.append(case("V01-F24", "Assessment P101 (torsional)", {"variant": "torsional", "inertiaKgM2": 0.032, "torsionalStiffnessNmPerRad": 800.0},
              [("naturalFrequencyRadPerS", "rad/s", 106, "wn="), ("naturalFrequencyHz", "Hz", 106, "fn="), ("naturalPeriodS", "s", 106, "Tn=")]))
F.append(case("V01-F25", "Assessment P102 (static deflection)", {"model": "v01-free-undamped/staticDeflection", "massKg": 60.0, "staticDeflectionM": 0.004},
              [("naturalFrequencyRadPerS", "rad/s", 109, "wn="), ("naturalFrequencyHz", "Hz", 109, "fn="), ("naturalPeriodS", "s", 109, "Tn="),
               ("stiffnessNPerM", "N/m", 109, "k=")]))
F.append(case("V01-F26", "Assessment P103", {"variant": T, "massKg": 3.0, "stiffnessNPerM": 2700.0, "x0M": 0.005, "v0MPerS": 0.36},
              [("naturalFrequencyRadPerS", "rad/s", 113, "wn="), ("amplitude", "m", 114, "X="), ("phaseRad", "rad", 114, "psi=", 3.141592653589793),
               ("displacement@t=0.08", "m", 117, "x=", "amplitude")], queries=[0.08]))
F.append(case("V01-F27", "Assessment P104, sign", {"variant": T, "massKg": 0.5, "stiffnessNPerM": 800.0, "x0M": 0.0, "v0MPerS": -0.6},
              [("naturalFrequencyRadPerS", "rad/s", 121, "wn="), ("amplitude", "m", 122, "X="), ("phaseRad", "rad", 122, "psi=", 3.141592653589793),
               ("displacement@t=0.03", "m", 125, "x=", "amplitude"), ("firstLeftmostTimeS", "s", 127, "first leftmost point at Tn/4="),
               ("displacement@t=Tn/4", "m", 126, "x=", "amplitude")], queries=[0.03, "Tn/4"]))
F.append(case("V01-F28", "Assessment P105, scaling", {"model": "ratio rule", "periodS": 0.3, "massFactor": 2.25}, [("newPeriodS", "s", 130, "new Tn =")]))
F.append(case("V01-F29", "Assessment P106, which changes keep the period", {"variant": T, "massKg": 1.5, "stiffnessNPerM": 2400.0},
              [("periodAsBuilt", "s", 132, "Tn ="), ("period(a) pull doubled", "s", 133, "Tn ="), ("period(b) mass doubled", "s", 134, "Tn ="),
               ("period(c) both doubled", "s", 135, "Tn ="), ("period(d) hung vertically", "s", 136, "Tn (C, with gravity) =", 1e-6),
               ("restsLower(d)", "m", 136, "s, rests"), ("period(e) stiffness doubled", "s", 137, "Tn =")],
              state={"correctChoices": ["a", "c", "d"], "source": "v01:L131 to L137"}))
F.append(case("V01-F30", "Assessment P107, speed at a position", {"variant": T, "massKg": 1.2, "stiffnessNPerM": 750.0, "x0M": 0.024, "v0MPerS": 0.0, "position": 0.012},
              [("speedAtX=0.012", "m/s", 143, "energy route"), ("greatestSpeed", "m/s", 141, "vmax=wn X=")]))
F.append(case("V01-F31", "Assessment P108, equal shares", {"variant": T, "massKg": 2.0, "stiffnessNPerM": 1800.0, "amplitudeM": 0.03},
              [("totalEnergyJ", "J", 146, "total E ="), ("eachShareJ", "J", 146, "each share"), ("equalSharePositionM", "m", 146, "x = X/sqrt 2 =")]))
F.append(case("V01-F32", "Trace sampling policy", {"model": "sampling", "samplesPerPeriod": 200, "axisS": read(165, "five preset periods =")},
              [("chordErrorOfX", "", 164, "1 - cos(pi/200) ="), ("intervalsPreset", "", 166, "intervals"), ("intervalsFourTimesMass", "", 167, "intervals"),
               ("intervalsFourTimesStiffness", "", 168, "intervals")]))
F.append(case("V01-F33", "Torsional domain: twist above 30 degrees", {"variant": "torsional", "inertiaKgM2": 0.25, "torsionalStiffnessNmPerRad": read(89, "kt="), "theta0Rad": 0.6, "omega0RadPerS": 0.0}, [],
              state={"status": "invalid-input", "code": "v01.out-of-range", "field": "theta0Rad", "source": "SSOT 2.2 (by rule)"}))
F.append(case("V01-F34", "Static helper turned round (revision 0.3, for V04)", {"model": "v01-free-undamped/staticDeflectionForFrequency", "cases": [[2.5, 20.0], [100.0, 20.0]], "inputOrder": ["massKg", "naturalFrequencyRadPerS"]},
              [("stiffnessNPerM(2.5 kg, 20 rad/s)", "N/m", 253, "-> k="), ("staticDeflectionM(2.5 kg, 20 rad/s)", "m", 253, "d_st="),
               ("stiffnessNPerM(100 kg, 20 rad/s)", "N/m", 254, "-> k="), ("staticDeflectionM(100 kg, 20 rad/s)", "m", 254, "d_st=")]))

# Numbers a learner reads that are not results of the model: parts of the worked steps and the values of named slips (sections 10 and 12 of the
# reference output). Appended for the written sections; nothing above changes.
def printed(fid, purpose, values):
    return case(fid, purpose, {"model": "printed values"}, [(name, "", line, label, 1.0) for name, line, label in values])


F.append(printed("V01-F35", "Parts printed in the worked steps and solutions",
                 [("P001 cos", 240, "cos="), ("P001 sin", 240, "sin="), ("P005 cos", 241, "cos="), ("P005 sin", 241, "sin="),
                  ("P003 wn t at 0.005 s", 242, "wn t="), ("P003 cos at 0.005 s", 242, "cos="), ("P003 wn t at 0.010 s", 243, "wn t="), ("P003 cos at 0.010 s", 243, "cos="),
                  ("P006 wn t", 244, "wn t="), ("P006 cos", 244, "cos="), ("P001 -x0 wn sin", 247, "-x0 wn sin="), ("P001 v0 cos", 247, "v0 cos="),
                  ("P005 -x0 wn sin", 248, "-x0 wn sin="), ("P005 v0 cos", 248, "v0 cos="), ("P001 spring energy at start", 249, "spring"),
                  ("P001 motion energy at start", 249, "motion"), ("P001 8 cos", 259, "8 cos 1.5="), ("P001 -15 sin", 259, "-15 sin 1.5="),
                  ("P005 -7 cos", 260, "-7 cos 2.5="), ("P005 24 sin", 260, "24 sin 2.5="), ("P103 5 cos", 261, "5 cos 2.4="), ("P103 12 sin", 261, "12 sin 2.4="),
                  ("P001 sum of squares", 269, "8^2+15^2="), ("P005 sum of squares", 269, "7^2+24^2="), ("P103 sum of squares", 269, "5^2+12^2=")]))
F.append(printed("V01-F36", "Values of the slips and quick checks named in the written sections",
                 [("P005 slip, X as a sum", 262, "X as a sum="), ("P105 slip, mass factor", 130, "0.30 x 2.25 ="), ("P105 slip, divided", 130, "0.30 / 1.5 ="),
                  ("P004 slip, period times 1.5", 80, "period 1.5 times ="), ("C1 force at 30 mm", 267, "C1 30 mm pull="), ("C1 one and a half times", 267, "1.5 x 30="),
                  ("C2 one third", 267, "C2 1/3="), ("C2 divided by 2 pi too", 267, "1/(3 x 2 pi)="), ("C6 factor for millimetres", 267, "sqrt(1000)="),
                  ("C5 equal share position", 267, "C5 1/sqrt 2="), ("C7 thicker shaft factor", 268, "multiplies kt by"), ("P108 spring share at half amplitude", 147, "spring share there")]))

doc = {"topicId": "V01", "contentVersion": "0.3", "status": "draft, Phase B, not reviewed",
       "generatedBy": "reference/make_fixtures.py from reference/v01_reference_output.txt (which it first reproduces)",
       "tolerance": "pass when |actual - expected| <= atol + rtol |expected| (SSOT 5.1)",
       "conventionId": "V-x-eq-v1", "gravityMPerS2": 9.80665, "fixtures": F}
text = json.dumps(doc, indent=1, ensure_ascii=True, sort_keys=False) + "\n"
with open(TARGET, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print("wrote %s: %d fixtures, %d expected values" % (os.path.relpath(TARGET, HERE), len(F), sum(len(f.get("expected", [])) for f in F)))
