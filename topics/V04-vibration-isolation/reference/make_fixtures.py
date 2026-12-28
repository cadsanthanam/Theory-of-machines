#!/usr/bin/env python3
"""Write ../draft/fixtures.json for V04 from the reference output. Pure data out, standard library only.

It first runs v04_reference.py and stops unless the run reproduces the committed
v04_reference_output.txt exactly, apart from line endings. Every expected number is then read from a named
line of that output (never typed here) and, where the output prints millimetres, divided by 1000 in decimal
arithmetic, so the JSON holds SI values with the printed digits. Inputs are the SI inputs of SSOT section
5.1; lags stay in degrees. Tolerance is the model tolerance of SSOT 5.1: |actual - expected| <= atol +
rtol |expected| with rtol = 1e-9 and atol = 1e-9 x the case's natural scale (named per value). A second run
gives a byte-identical file.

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
SCRIPT = os.path.join(HERE, "v04_reference.py")
OUTPUT = os.path.join(HERE, "v04_reference_output.txt")
TARGET = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"-?\d+(?:\.\d+)?(?:e[-+]?\d+)?"
RTOL = 1e-9
LAG = 180.0  # pi rad, in degrees

run = subprocess.run([sys.executable, "-B", SCRIPT], capture_output=True, cwd=HERE)
committed = open(OUTPUT, "rb").read().replace(b"\r\n", b"\n")
if run.returncode != 0 or run.stdout.replace(b"\r\n", b"\n") != committed:
    sys.exit("v04_reference.py does not reproduce v04_reference_output.txt; fixtures not written")
LINES = committed.decode("ascii").split("\n")


def val(line, after, n=0, mm=False):
    """The n-th number on output line `line` (1-based) after the first occurrence of `after`."""
    text = LINES[line - 1]
    pos = text.find(after)
    if pos < 0:
        sys.exit("text %r not found on output line %d" % (after, line))
    got = re.findall(NUM, text[pos + len(after):])
    if len(got) <= n:
        sys.exit("fewer than %d numbers after %r on line %d" % (n + 1, after, line))
    d = Decimal(got[n])
    return float(d / 1000) if mm else float(d)


def E(name, unit, line, after, scale, scale_name, n=0, mm=False):
    """One expected value: scale is the natural scale of SSOT 5.1 that the atol is taken from."""
    x = val(line, after, n, mm)
    s = abs(x) if scale is None else float(scale)
    return {"quantity": name, "unit": unit, "value": x, "rtol": RTOL, "atol": 1e-9 * s if s else 1e-15,
            "atolScale": scale_name, "source": "v04:L%d" % line}


def one(name, unit, line, after, n=0, mm=False):
    """Ratios and other numbers of natural scale 1."""
    return E(name, unit, line, after, 1.0, "1", n, mm)


def deg(name, line, after, n=0):
    return E(name, "deg", line, after, LAG, "pi rad", n)


def case(fid, purpose, inputs, rows=(), queries=None, state=None, model="v04-isolation", note=None):
    rec = {"id": fid, "purpose": purpose, "model": model, "inputsSI": inputs}
    if queries is not None:
        rec["queriesSI"] = queries
    if rows:
        rec["expected"] = list(rows)
    if state:
        rec["expectedState"] = state
    if note:
        rec["note"] = note
    return rec


def force(c=400.0, w=None, m=100.0, k=40000.0, f0=200.0, **extra):
    d = {"variant": "force", "massKg": m, "stiffnessNPerM": k, "dampingNsPerM": c, "forceAmplitudeN": f0}
    if w is not None:
        d["speedRadPerS"] = w
    d.update(extra)
    return d


def base(w=50.0, m=2.0, k=800.0, c=16.0, y=0.002, **extra):
    d = {"variant": "base", "massKg": m, "stiffnessNPerM": k, "dampingNsPerM": c, "baseAmplitudeM": y}
    if w is not None:
        d["speedRadPerS"] = w
    d.update(extra)
    return d


def design(m, w, tr, zd=0.0):
    return {"massKg": m, "speedRadPerS": w, "requiredTransmissibility": tr, "designDampingRatio": zd}


def force_rows(n0, inp, tag="", want=("wn", "cc", "z", "r", "dst", "MF", "X", "lag", "TR", "FT", "iso",
                                        "spring", "damper", "psi")):
    """Rows of one printed force case whose tag line is n0 (the four-line block of the script)."""
    k, f0 = inp["stiffnessNPerM"], inp["forceAmplitudeN"]
    wn = val(n0 + 1, "wn=")
    x0 = f0 / k
    xs = max(val(n0 + 2, "X=", mm=True), x0)
    table = {
        "wn": lambda: E("naturalFrequencyRadPerS" + tag, "rad/s", n0 + 1, "wn=", wn, "wn"),
        "cc": lambda: E("criticalDampingNsPerM" + tag, "N.s/m", n0 + 1, "cc=", None, "itself"),
        "z": lambda: one("dampingRatio" + tag, "", n0 + 1, "z="),
        "r": lambda: one("frequencyRatio" + tag, "", n0 + 1, "r="),
        "dst": lambda: E("staticDeflectionM" + tag, "m", n0 + 1, "m g/k=", None, "static deflection", mm=True),
        "MF": lambda: one("magnificationFactor" + tag, "", n0 + 2, "MF="),
        "X": lambda: E("swingAmplitudeM" + tag, "m", n0 + 2, "X=", xs, "max(X, X0)", mm=True),
        "lag": lambda: deg("lagDeg" + tag, n0 + 2, "lag="),
        "TR": lambda: one("transmissibility" + tag, "", n0 + 2, "TR="),
        "FT": lambda: E("floorForceN" + tag, "N", n0 + 2, "FT=", f0, "F0"),
        "iso": lambda: one("isolationPercent" + tag, "%", n0 + 2, "isolation="),
        "spring": lambda: E("springPartN" + tag, "N", n0 + 2, "kX=", f0, "F0"),
        "damper": lambda: E("damperPartN" + tag, "N", n0 + 2, "c w X=", f0, "F0"),
        "psi": lambda: deg("floorForceLagDeg" + tag, n0 + 3, "phi - alpha = "),
    }
    return [table[q]() for q in want]


def base_rows(n0, inp, tag="", want=("wn", "cc", "z", "r", "XY", "X", "ZY", "Z", "FM")):
    """Rows of one printed moving-support case whose tag line is n0."""
    m, y, w = inp["massKg"], inp["baseAmplitudeM"], inp["speedRadPerS"]
    wn = val(n0 + 1, "wn=")
    fs = m * w * w * y
    table = {
        "wn": lambda: E("naturalFrequencyRadPerS" + tag, "rad/s", n0 + 1, "wn=", wn, "wn"),
        "cc": lambda: E("criticalDampingNsPerM" + tag, "N.s/m", n0 + 1, "cc=", None, "itself"),
        "z": lambda: one("dampingRatio" + tag, "", n0 + 1, "z="),
        "r": lambda: one("frequencyRatio" + tag, "", n0 + 1, "r="),
        "XY": lambda: one("transmissibility" + tag, "", n0 + 1, "X/Y="),
        "X": lambda: E("swingAmplitudeM" + tag, "m", n0 + 1, "  X=", y, "Y", mm=True),
        "ZY": lambda: one("stretchRatio" + tag, "", n0 + 1, "Z/Y="),
        "Z": lambda: E("stretchAmplitudeM" + tag, "m", n0 + 1, "  Z=", y, "Y", mm=True),
        "FM": lambda: E("mountForceN" + tag, "N", n0 + 1, "m w^2 X=", fs, "m w^2 Y"),
    }
    return [table[q]() for q in want]


def base_lags(line):
    return [deg("lagDeg", line, "x lags y by "), deg("stretchLagDeg", line, "z lags y by "),
            E("supportForceHandedToV03N", "N", line, "k Y=", None, "itself")]


def design_rows(line, tag, r_after, m_k_line=None):
    """r, wn, k and static deflection of one printed design line."""
    wn = val(line, "wn=")
    return [one("frequencyRatio" + tag, "", line, r_after),
            E("naturalFrequencyRadPerS" + tag, "rad/s", line, "wn=", wn, "wn"),
            E("stiffnessNPerM" + tag, "N/m", line, "k=", None, "k"),
            E("staticDeflectionM" + tag, "m", line, "static deflection ", None, "static deflection", mm=True)]


F = []
F.append(case("V04-F0", "Starter hand-check kept as a fixture", {"dampingRatios": [0.0, 0.3], "frequencyRatio": 2.0},
              [one("transmissibility(z=0,r=2)", "", 224, "TR(r=2, z=0)="), one("crossoverRatio(z=0.3)", "", 224, "by bisection "),
               one("sqrtTwo", "", 224, "sqrt 2=")]))
p600 = force(w=62.8318530717959)
F.append(case("V04-F1", "Preset at 600 rev/min: nominal force case", p600, force_rows(6, p600),
              state={"region": "isolating"}))
pr1 = force(w=20.0)
F.append(case("V04-F2", "Preset at r = 1", pr1,
              force_rows(11, pr1, want=("MF", "X", "lag", "TR", "FT", "spring", "damper", "psi"))
              + [one("forceMultiple", "", 13, "TR=")],
              state={"region": "below-crossover", "isolationPercent": "not applicable"}))
pr2 = force(w=28.2842712474619)
F.append(case("V04-F3", "Preset at r = sqrt 2: the crossover", pr2,
              force_rows(16, pr2, want=("TR", "FT", "X"))
              + [E("resonanceSpeedRevPerMin", "rev/min", 5, "resonance ", None, "itself"),
                 E("crossoverSpeedRevPerMin", "rev/min", 5, "TR = 1 at ", None, "itself")],
              state={"region": "crossover", "isolationPercent": "not applicable"}))
RS = ["0.5", "1", "1.4142135623731", "2", "2.5", "3", "3.14159265358979", "4"]
rows = []
for ln, z in ((22, "0"), (23, "0.1"), (24, "0.2"), (25, "0.5")):
    k = 0
    for r in RS:
        if z == "0" and r == "1":
            continue  # printed as "no value"
        rows.append(one("transmissibility(z=%s,r=%s)" % (z, r), "", ln, "z=%s: " % z, k))
        k += 1
F.append(case("V04-F4", "The transmissibility table", {"dampingRatios": [0.0, 0.1, 0.2, 0.5], "frequencyRatios": [float(r) for r in RS]},
              rows, state={"transmissibility(z=0,r=1)": {"status": "singular", "code": "v03.no-steady-swing"}}))
rows = [one("transmissibility(z=0,r=sqrt2)", "", 27, "| = ")]
for ln, z in zip(range(28, 34), ["0.05", "0.1", "0.2", "0.5", "1", "2"]):
    rows += [one("transmissibility(z=%s,r=sqrt2)" % z, "", ln, "TR(sqrt 2)="), one("crossingRatio(z=%s)" % z, "", ln, "crossing r=")]
F.append(case("V04-F5", "Every curve crosses at r = sqrt 2", {"dampingRatios": [0.0, 0.05, 0.1, 0.2, 0.5, 1.0, 2.0], "frequencyRatio": math.sqrt(2.0)}, rows))
rows = []
for ln, z in zip(range(34, 39), ["0.05", "0.1", "0.2", "0.5", "1"]):
    rows += [one("largestTransmissibilityRatio(z=%s)" % z, "", ln, " at r="),
             one("largestTransmissibility(z=%s)" % z, "", ln, "largest TR="),
             one("transmissibilityAtOne(z=%s)" % z, "", ln, "(2z)=")]
F.append(case("V04-F6", "Largest TR by closed form only", {"dampingRatios": [0.05, 0.1, 0.2, 0.5, 1.0]}, rows))
F.append(case("V04-F7", "The price of damping: ordering", {"frequencyRatios": "0.005 to 4 step 0.005", "dampingRatios": [0, 0.05, 0.1, 0.2, 0.5, 1]},
              state={"belowSqrtTwo": "TR falls as the damping ratio rises", "aboveSqrtTwo": "TR rises with the damping ratio and falls as r rises",
                     "source": "v04:L39"}))
F.append(case("V04-F8", "Damping ratio whose curve reaches 6", {"transmissibility": 6.0},
              [one("dampingRatioAtAxisTop", "", 40, "for z < ")]))
F.append(case("V04-F9", "Slow and fast ends", {"frequencyRatios": [0.0, 0.01, 10.0, 100.0], "dampingRatios": [0.0, 0.1, 0.2, 0.5]},
              [one("transmissibility(limit r->0)", "", 41, "TR="), one("X/Y(limit r->0)", "", 41, "X/Y="), one("Z/Y(limit r->0)", "", 41, "Z/Y="),
               one("transmissibility(z=0.1,r=0.01)", "", 221, "(z=0.1): TR="), one("Z/Y(z=0.1,r=0.01)", "", 221, "Z/Y=", 0),
               one("transmissibility(z=0.1,r=10)", "", 43, "TR="), one("shortForm(r=10)", "", 43, "(r^2-1)="),
               one("Z/Y(z=0.1,r=10)", "", 43, "Z/Y="), one("Z/Y(z=0.2,r=100)", "", 130, "(z=0.2): ", 1),
               one("transmissibility(z=0,r=10)", "", 439, "at r=10: z=0 "), one("transmissibility(z=0.5,r=10)", "", 439, "z=0.5 "),
               one("transmissibility(z=0,r=0.1)", "", 439, "at r=0.1: z=0 ")]))
rows = []
for ln, rpm in zip(range(46, 53), [180, 190, 200, 270, 280, 600, 760]):
    rows += [one("transmissibility@%d" % rpm, "", ln, "TR="), E("floorForceN@%d" % rpm, "N", ln, "FT=", 200.0, "F0"),
             E("swingAmplitudeM@%d" % rpm, "m", ln, "X=", None, "X", mm=True)]
rows += [E("largestFloorForceOnGridN", "N", 53, "largest on the grid: ", 200.0, "F0"),
         E("trueLargestFloorForceN", "N", 53, "true largest ", 200.0, "F0"),
         E("trueLargestSpeedRevPerMin", "rev/min", 53, "(", None, "itself"),
         one("transmissibility@280(first below 1)", "", 418, "TR="), one("isolationPercent@280", "%", 418, "isolation ")]
F.append(case("V04-F10", "The A001 speed steps and the hold mark",
              force(speedStepRevPerMin=10.0, speedFromRevPerMin=10.0, speedToRevPerMin=760.0), rows,
              state={"largestOnGridAtRevPerMin": 190, "firstSpeedBelowOneRevPerMin": 280}))
F.append(case("V04-F11", "Sampling bounds of the drawn curves (display only)", {"dampingRatios": [0.1, 0.05]},
              [one("chordErrorRelative(z=0.1)", "", 55, "chord error "),
               one("logViewError(z=0.1)", "", 437, "joined line "), one("logViewError(z=0.05)", "", 438, "joined line ")],
              model="sampling", note="803 points on the linear grid and 403 on the logarithmic grid (v04:L55, L437)"))
h1, h6 = force(c=2000.0, w=20.0), force(c=2000.0, w=62.8318530717959)
F.append(case("V04-F12", "The heavier damper of A002", force(c=2000.0, speedsRadPerS=[20.0, 62.8318530717959]),
              force_rows(66, h1, "@resonance", ("z", "MF", "X", "TR", "FT", "psi"))
              + force_rows(71, h6, "@600", ("MF", "X", "TR", "FT", "spring", "damper", "psi", "iso"))
              + [one("heavyOverLightFloorForce@600", "", 76, "passes "),
                 one("damperPartOverFloorForce@600(c=400)", "", 440, "c w X is "),
                 one("damperPartOverFloorForce@600(c=2000)", "", 441, "c w X is ")]))
s160, s25 = force(k=160000.0, w=62.8318530717959), force(k=25000.0, w=62.8318530717959)
want13 = ("wn", "z", "r", "TR", "FT", "iso", "dst")
F.append(case("V04-F13", "Stiff and soft mounts of A003 (medium as F1)", {"variant": "force", "massKg": 100.0, "stiffnessNPerM": [160000.0, 40000.0, 25000.0],
                                                             "dampingNsPerM": 400.0, "forceAmplitudeN": 200.0, "speedRadPerS": 62.8318530717959},
              force_rows(77, s160, "(k=160000)", want13) + force_rows(85, s25, "(k=25000)", want13)))
rows = []
for ln, tr in zip((92, 97, 102, 107), ["0.5", "0.2", "0.1", "0.05"]):
    rows += [one("shortFormRatio(TR=%s)" % tr, "", ln, "short form r="),
             one("transmissibilityAtShortRatio(TR=%s,z=0.05)" % tr, "", ln, "with z=0.05 at that r TR="),
             one("transmissibilityAtShortRatio(TR=%s,z=0.1)" % tr, "", ln, "with z=0.1 ")]
F.append(case("V04-F14", "The short form and its error", {"requiredTransmissibilities": [0.5, 0.2, 0.1, 0.05], "designDampingRatio": 0.0},
              rows, model="v04-mount-design"))
rows = []
for first, tr in zip((94, 99, 104, 109), ["0.5", "0.2", "0.1", "0.05"]):
    for k, z in enumerate(["0.05", "0.1", "0.2"]):
        rows.append(one("exactRatio(TR=%s,z=%s)" % (tr, z), "", first + k, ": r="))
F.append(case("V04-F15", "The exact design with damping", {"requiredTransmissibilities": [0.5, 0.2, 0.1, 0.05], "designDampingRatios": [0.05, 0.1, 0.2]},
              rows, model="v04-mount-design"))
F.append(case("V04-F16", "The design limit r <= 20", {"cases": [{"zd": 0.0, "tr": 0.003}, {"zd": 0.0, "tr": 0.002}, {"zd": 0.2, "tr": 0.03}, {"zd": 0.2, "tr": 0.02}]},
              [one("frequencyRatio(z=0,TR=0.003)", "", 409, "with z=0: r="), one("frequencyRatio(z=0.2,TR=0.03)", "", 411, "with z=0.2: r="),
               one("frequencyRatioBeyond(z=0,TR=0.002)", "", 410, "with z=0: r="), one("frequencyRatioBeyond(z=0.2,TR=0.02)", "", 412, "with z=0.2: r="),
               one("smallestReachableTR(z=0)", "", 413, "z=0 "), one("smallestReachableTR(z=0.2)", "", 413, "z=0.2 "),
               one("smallestReachableTR(z=1)", "", 413, "z=1 ")],
              state={"(z=0,TR=0.002)": {"status": "infeasible", "code": "v04.design-out-of-reach"},
                     "(z=0.2,TR=0.02)": {"status": "infeasible", "code": "v04.design-out-of-reach"}},
              model="v04-mount-design"))
b50 = base()
F.append(case("V04-F17", "Moving support: the preset and P004", b50, base_rows(114, b50) + base_lags(406)))
F.append(case("V04-F18", "The stretch curve", {"dampingRatio": 0.2, "frequencyRatios": [0.5, 1.0, math.sqrt(2.0), 2.0, 4.0]},
              [one("Z/Y(r=%s)" % r, "", 118, "2, 4: ", i) for i, r in enumerate(["0.5", "1", "sqrt2", "2", "4"])]))
b10, b20 = base(10.0), base(20.0)
F.append(case("V04-F19", "The moving floor of A001 More", base(None, speedsRadPerS=[10.0, 20.0]),
              base_rows(119, b10, "@w=10", ("XY", "X", "ZY", "Z", "FM")) + base_rows(123, b20, "@w=20", ("XY", "X", "ZY", "Z", "FM"))))
ALL_F = ("wn", "cc", "z", "r", "MF", "X", "lag", "TR", "FT", "iso", "spring", "psi")
p1 = force(c=800.0, w=157.07963267949, m=200.0, k=320000.0, f0=493.480220054468)
F.append(case("V04-F20", "Worked case P001", p1,
              [E("shakingForceN", "N", 133, "m_u e w^2 = ", None, "F0")] + force_rows(134, p1, want=ALL_F)))
rows = []
for ln, c, rpm in ((141, 400, "150"), (142, 400, "crossover"), (143, 400, "600"), (144, 2000, "150"), (145, 2000, "crossover"), (146, 2000, "600")):
    rows += [one("transmissibility(c=%d,%s)" % (c, rpm), "", ln, "TR="), E("floorForceN(c=%d,%s)" % (c, rpm), "N", ln, "FT=", 200.0, "F0")]
F.append(case("V04-F21", "Worked case P002", {"variant": "force", "massKg": 100.0, "stiffnessNPerM": 40000.0, "forceAmplitudeN": 200.0,
                                               "dampingNsPerM": [400.0, 2000.0], "speedsRadPerS": [15.707963267949, 28.2842712474619, 62.8318530717959]}, rows))
rows = [one("frequencyRatio(z=0)", "", 147, "sqrt 11="), E("naturalFrequencyRadPerS(z=0)", "rad/s", 147, "wn=", 47.3612912549741, "wn"),
        E("naturalFrequencyHz(z=0)", "Hz", 147, "rad/s (", None, "itself"), E("stiffnessNPerM(z=0)", "N/m", 147, "k=", None, "k"),
        E("staticDeflectionM(z=0)", "m", 147, "g/wn^2=", None, "static deflection", mm=True),
        one("frequencyRatio(z=0.05)", "", 148, "exact r for TR=0.1 with z=0.05: ", 0),
        E("naturalFrequencyRadPerS(z=0.05)", "rad/s", 148, "exact r for TR=0.1 with z=0.05: ", 46.2067640179543, "wn", 1),
        E("stiffnessNPerM(z=0.05)", "N/m", 148, "exact r for TR=0.1 with z=0.05: ", None, "k", 2),
        E("staticDeflectionM(z=0.05)", "m", 148, "exact r for TR=0.1 with z=0.05: ", None, "static deflection", 3, mm=True)]
chk = force(c=378.890330039793, w=157.07963267949, m=80.0, k=179447.352747079, f0=100.0)
rows += force_rows(149, chk, "@check", ("z", "TR", "FT", "iso"))
F.append(case("V04-F22", "Worked case P003: design and check",
              {"design": [design(80.0, 157.07963267949, 0.1), design(80.0, 157.07963267949, 0.1, 0.05)], "check": chk}, rows,
              model="v04-mount-design and v04-isolation"))
p5 = force(c=600.0, w=150.79644737231, m=50.0, k=180000.0, f0=300.0)
F.append(case("V04-F23", "Practice case P005", p5, force_rows(158, p5, want=ALL_F)))
p6 = force(c=600.0, w=75.398223686155, m=50.0, k=180000.0, f0=300.0)
F.append(case("V04-F24", "Practice case P006: below the crossover", p6,
              force_rows(163, p6, want=("r", "MF", "X", "TR", "FT"))
              + [E("crossoverFrequencyRadPerS", "rad/s", 431, "wn = ", 60.0, "wn", 0), E("crossoverSpeedRevPerMin", "rev/min", 431, "wn = ", None, "itself", 1)],
              state={"region": "below-crossover"}))
rows = design_rows(168, "(z=0)", "z=0: r=") + design_rows(169, "(z=0.08)", "z=0.08: r=")
rows += [one("transmissibility(short-form stiffness,z=0.08)", "", 170, "TR="), one("isolationPercent(short-form stiffness,z=0.08)", "%", 170, "isolation ")]
F.append(case("V04-F25", "Practice case P007: design and check",
              {"design": [design(120.0, 100.530964914873, 0.15), design(120.0, 100.530964914873, 0.15, 0.08)]}, rows,
              model="v04-mount-design"))
p8 = base(75.398223686155, m=5.0, k=4500.0, c=60.0, y=0.0015)
F.append(case("V04-F26", "Practice case P008", p8, base_rows(171, p8) + base_lags(407)))
a1 = force(c=1200.0, w=188.495559215388, m=150.0, k=600000.0, f0=400.0)
F.append(case("V04-F27", "Assessment answer P101", a1, force_rows(177, a1, want=("wn", "z", "r", "TR", "FT", "iso", "spring"))))
a2 = force(c=480.0, w=94.2477796076938, m=60.0, k=96000.0, f0=250.0)
F.append(case("V04-F28", "Assessment answer P102", a2,
              force_rows(183, a2, want=("z", "r", "TR", "FT", "iso"))
              + [E("slipFloorForceN(w=15)", "N", 188, "FT=", 250.0, "F0")]))
rows = []
for ln, rpm in zip(range(190, 194), [180, 300, 420, 900]):
    rows += [one("frequencyRatio@%d" % rpm, "", ln, "r="), one("transmissibility@%d" % rpm, "", ln, "TR=")]
rows += [E("resonanceSpeedRevPerMin", "rev/min", 432, "rad/s = ", None, "itself"), E("crossoverSpeedRevPerMin", "rev/min", 194, "sqrt 2 wn = ", None, "itself")]
F.append(case("V04-F29", "Assessment answer P103", {"variant": "force", "massKg": 40.0, "stiffnessNPerM": 36000.0, "dampingNsPerM": 240.0,
                                                    "speedsRevPerMin": [180, 300, 420, 900]}, rows,
              state={"mountsHelpAtRevPerMin": [420, 900]}))
F.append(case("V04-F30", "Assessment answer P104", {"dampingRatios": [0.05, 0.3], "frequencyRatios": [3.0, 1.0]},
              [one("transmissibility(z=0.05,r=3)", "", 196, "TR(z=0.05)="), one("transmissibility(z=0.3,r=3)", "", 196, "TR(z=0.3)="),
               one("transmissibility(z=0.05,r=1)", "", 197, "TR(z=0.05)="), one("transmissibility(z=0.3,r=1)", "", 197, "TR(z=0.3)=")]))
F.append(case("V04-F31", "Assessment answer P105", design(250.0, 125.663706143592, 0.1),
              design_rows(198, "", "r=") + [E("slipStiffnessNPerM(r=sqrt(1/TR))", "N/m", 199, "k=", None, "k"),
                                              E("slipStiffnessNPerM(TR=0.9)", "N/m", 199, "TR taken as 0.9: r=", None, "k", 1)],
              model="v04-mount-design"))
F.append(case("V04-F32", "Assessment answer P106: from the static deflection", {"staticDeflectionM": 0.005, "speedRadPerS": 104.71975511966, "dampingRatio": 0.0},
              [E("naturalFrequencyRadPerS", "rad/s", 200, "wn=sqrt(g/dst)=", 44.2869055139327, "wn"), one("frequencyRatio", "", 200, " r="),
               one("transmissibility", "", 200, "(r^2-1)="), one("isolationPercent", "%", 200, "isolation "),
               one("transmissibility(z=0.1)", "", 201, "TR="), one("slipIsolationPercent(g left out)", "%", 433, "isolation ")]))
a7 = base(125.663706143592, m=3.0, k=2700.0, c=36.0, y=0.001)
F.append(case("V04-F33", "Assessment answer P107", a7,
              base_rows(202, a7) + [E("slipStretchM(1 - X/Y)", "m", 204, "slip |Y - X| = ", 0.001, "Y", mm=True)]))
a8 = base(15.0, m=1.5, k=600.0, c=12.0, y=0.003)
F.append(case("V04-F34", "Assessment answer P108", a8,
              base_rows(206, a8) + base_lags(408) + [E("slipStretchM(1 - X/Y)", "m", 208, "slip |Y - X| = ", 0.003, "Y", mm=True)]))
F.append(case("V04-F35", "No damper: the inherited named state and its neighbourhood", force(c=0.0, frequencyRatios=[1.0, "1 - 1e-9", "1 + 1e-9", 2.0]),
              [one("transmissibility(r=2)", "", 22, "z=0: ", 2)],
              state={"r=1": {"state": "no-steady-swing", "code": "v03.no-steady-swing", "omitted": ["transmissibility", "floorForceN", "swingAmplitudeM", "isolationPercent"]},
                     "r=1-1e-9 and 1+1e-9": {"transmissibility": "finite, above 4.9e8 (not a fixture value)", "swingAmplitudeM": "omitted, v04.swing-beyond-limit"},
                     "source": "v04:L218, L219"}))
F.append(case("V04-F36", "Small damping is not singular", force(c=4.0, w=20.0, dampingValuesNsPerM=[4.0, 0.004]),
              [one("transmissibility(z=0.001)", "", 216, "TR="), one("transmissibility(z=1e-6)", "", 217, "TR="),
               E("floorForceN(z=0.001)", "N", 416, "FT=", 200.0, "F0")],
              state={"swingAmplitudeM": {"status": "omitted", "code": "v04.swing-beyond-limit", "wouldBeM": 2.5}}))
rows = []
for ln, tag in ((403, "preset@600"), (404, "preset@r=1"), (405, "P005")):
    rows += [deg("lagDeg(%s)" % tag, ln, "lag of x "), deg("floorForceLagDeg(%s)" % tag, ln, "lags the force by ")]
for ln, tag in ((406, "base preset"), (407, "P008"), (408, "P108")):
    rows += [deg("lagDeg(%s)" % tag, ln, "x lags y by "), deg("stretchLagDeg(%s)" % tag, ln, "z lags y by ")]
F.append(case("V04-F37", "Phases, checked by three routes", {"cases": ["preset at 600 rev/min", "preset at r=1", "P005", "base preset", "P008", "P108"]}, rows))


def bad(code):
    return {"status": "invalid-input", "code": code}


F.append(case("V04-F38", "Invalid single fields", force(w=62.8318530717959, changedFields=["massKg=0", "stiffnessNPerM=0", "stiffnessNPerM=-40000", "dampingNsPerM=-1", "dampingNsPerM=80001", "forceAmplitudeN=0", "forceAmplitudeN=-200"]),
              state={"massKg=0": bad("v04.mass-not-positive"), "stiffnessNPerM=0": bad("v04.stiffness-zero"), "stiffnessNPerM=-40000": bad("v04.stiffness-negative"),
                     "dampingNsPerM=-1": bad("v04.damping-negative"), "dampingNsPerM=80001": bad("v04.damping-too-large"),
                     "forceAmplitudeN=0": bad("v04.force-not-positive"), "forceAmplitudeN=-200": bad("v04.force-not-positive")}))
F.append(case("V04-F39", "Speed domain", force(speedsRadPerS=[0.0, -1.0, 400.0, 401.0]),
              [one("frequencyRatio@400", "", 414, "r="), one("frequencyRatio@401", "", 414, "r=20 and ")],
              state={"w=0": bad("v04.speed-not-positive"), "w=-1": bad("v04.speed-not-positive"), "w=400": {"status": "valid"}, "w=401": bad("v04.speed-too-fast")}))
F.append(case("V04-F40", "Moving-support domain", base(changedFields=["baseAmplitudeM=0", "baseAmplitudeM=-0.002", "baseAmplitudeM=0.1", "baseAmplitudeM=0.1001", "stiffnessNPerM=1e9 and baseAmplitudeM=0.01"]),
              [E("supportForceN(k=1e9,Y=0.01)", "N", 415, "gives ", None, "itself")],
              state={"Y=0": bad("v04.base-motion-not-positive"), "Y=-0.002": bad("v04.base-motion-not-positive"), "Y=0.1": {"status": "valid"},
                     "Y=0.1001": bad("v04.out-of-range"), "kY=1e7 N": bad("v04.base-force-out-of-range")}))
F.append(case("V04-F41", "Design domain", {"requiredTransmissibilities": [0.0, 1.0, 1.2, 0.0005], "designDampingRatios": [-0.1, 1.5],
                                           "outOfReach": design(100000.0, 100000.0, 0.5)},
              state={"requiredTransmissibility 0, 1, 1.2, 0.0005": bad("v04.reduction-out-of-range"),
                     "designDampingRatio -0.1, 1.5": bad("v04.design-damping-out-of-range"),
                     "outOfReach": {"status": "infeasible", "code": "v04.design-out-of-reach"}}, model="v04-mount-design"))
F.append(case("V04-F42", "Invalid snapshots", force(w=62.8318530717959, variants=["speedRadPerS=NaN", "extra baseAmplitudeM", "unknown key", "solverConfig {\"steps\": 1}"]),
              state={"NaN": bad("v04.not-valid"), "baseAmplitudeM on a force run": bad("v04.not-valid"), "unknown key": bad("v04.not-valid"),
                     "solverConfig": {"status": "unsupported"}}))
F.append(case("V04-F43", "Query domain", p600, queries=[-0.001, 0.0, 0.1, 0.1001],
              state={"t=-0.001": {"status": "unsupported", "code": "v04.time-out-of-range"}, "t=0.1001": {"status": "unsupported", "code": "v04.time-out-of-range"},
                     "t=0 and 0.1": "valid, and x(0) = x(0.1)", "source": "SSOT 2.7"}))
F.append(case("V04-F44", "Sentences (display rounding)", {"from": ["V04-F1", "V04-F2", "V04-F10", "V04-F12", "V04-F13", "V04-F19"]},
              state={"A001@190": "about 1020 N, 5.12 times the shaking force", "A001@600": "26.6 N of the machine's 200 N shaking force: isolation of 87 %",
                     "A002": ["from about 1020 N to 283 N", "from 26.6 N to 70.1 N"], "A003": ["19.1 N", "39.2 mm", "137 N", "382 rev/min", "26.6 N"],
                     "movingFloor": ["0.529 mm", "2.34 mm"]}, model="sentence"))

def printed(fid, purpose, values):
    """Numbers the written sections print that are parts of a worked step, an input in rev/min or the value of a named slip.
    They are not model outputs: each is worked out here from the closed form, independently of the application, and compared
    only with the printed text."""
    expected = [{"quantity": name, "unit": "", "value": x, "rtol": RTOL, "atol": 1e-9 * max(abs(x), 1.0), "atolScale": name,
                 "source": "make_fixtures.py (closed form)"} for name, x in values]
    return {"id": fid, "purpose": purpose, "model": "printed values", "inputsSI": {}, "expected": expected}


G_STANDARD = 9.80665
R600 = 62.8318530717959 / 20.0
X600 = 200.0 / 40000.0 / math.hypot(1 - R600 ** 2, 0.2 * R600)
R1 = 157.07963267949 / 40.0
F.append(printed("V04-F45", "Printed values of the concepts and the worked examples", [
    ("weightN", 100 * G_STANDARD), ("sumOfTheSizesN@600", 40000 * X600 + 400 * 62.8318530717959 * X600),
    ("shortFormFloorForceN(k=160000)", 200.0 / ((62.8318530717959 / 40.0) ** 2 - 1)),
    ("P001 rSquaredLessOne", R1 ** 2 - 1), ("P001 numerator", math.hypot(1, 0.1 * R1)), ("P001 denominator", math.hypot(1 - R1 ** 2, 0.1 * R1)),
    ("P001 slowPushMm", 1000 * 493.480220054468 / 320000.0), ("P002 frequencyRatio@150", 15.707963267949 / 20.0),
    ("standardGravity", G_STANDARD), ("P003 twoZetaR", 2 * 0.05 * math.sqrt(11.0)),
    ("P003 slipStiffnessKNPerM(r=1/TR)", 80 * (157.07963267949 / 10.0) ** 2 / 1000),
    ("P004 rSquared", 2.5 ** 2), ("P004 rSquaredLessOne", 2.5 ** 2 - 1), ("P004 denominator", math.hypot(1 - 2.5 ** 2, 2 * 0.2 * 2.5))]))
F.append(printed("V04-F46", "Printed values of the practice problems", [
    ("P005 speedRevPerMin", 150.79644737231 * 60 / (2 * math.pi)), ("P006 speedRevPerMin", 75.398223686155 * 60 / (2 * math.pi)),
    ("P007 speedRevPerMin", 100.530964914873 * 60 / (2 * math.pi)), ("P007 slipShareStopped", 1 - 0.15)]))


doc = {"topicId": "V04", "contentVersion": "0.3-draft",
       "status": "draft Phase B data; no model or test reads it yet",
       "generatedBy": "reference/make_fixtures.py from reference/v04_reference_output.txt (which it first reproduces)",
       "units": "SI unless a quantity name says otherwise (lags in degrees, speeds in rev/min where named)",
       "tolerance": "|actual - expected| <= atol + rtol*|expected| (SSOT 5.1)",
       "fixtures": F}
os.makedirs(os.path.dirname(TARGET), exist_ok=True)
with open(TARGET, "w", encoding="ascii", newline="\n") as fh:
    fh.write(json.dumps(doc, indent=1, ensure_ascii=True) + "\n")
print("wrote %s: %d fixtures, %d expected values" % (os.path.relpath(TARGET, HERE), len(F), sum(len(f.get("expected", [])) for f in F)))
