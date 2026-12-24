#!/usr/bin/env python3
"""D05: write draft/fixtures.json from the reference script (Phase B of docs/PARALLEL_AUTHORING.md).

Pure Python standard library. It runs d05_reference.main() in memory, stops unless that output is
line for line the committed d05_reference_output.txt, and then reads every expected value of the
fixtures D05-F0 to D05-F20 (SSOT section 5.1) from a named line of that output. No expected value is
typed here: this file holds only the fixture inputs (SI), the line each value is read from and the
tolerance rule of SSOT 5.1. A value printed with few decimals gets an absolute tolerance no smaller
than half a unit of its last printed decimal, so a correct model is not refused for the rounding of
the reference. Angles are printed in degrees and stored in radians. A second run writes the same bytes.

Run:   py -3.11 -B make_fixtures.py          (writes ../draft/fixtures.json)
       py -3.11 -B make_fixtures.py --check  (compares, writes nothing; exit 1 on a difference)
"""
import contextlib
import io
import json
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import d05_reference as ref  # noqa: E402

OUT_FILE = os.path.join(HERE, "d05_reference_output.txt")
JSON_FILE = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?"
RTOL = 1e-9
DEG = math.pi / 180.0

buf = io.StringIO()
argv, sys.argv = sys.argv, [sys.argv[0]]
try:
    with contextlib.redirect_stdout(buf):
        ref.main()
except SystemExit as exc:
    if exc.code:
        raise
finally:
    sys.argv = argv
with open(OUT_FILE, encoding="utf-8", newline="") as fh:
    COMMITTED = fh.read().splitlines()
# main() returns after filling ref.OUT; the script writes it only from its own command line.
LINES = ("\n".join(ref.OUT) + "\n").splitlines()
if LINES != COMMITTED:
    sys.exit("d05_reference.py no longer reproduces d05_reference_output.txt: no fixtures written")
LINES = [" ".join(t.split()) for t in LINES]   # runs of spaces read as one; line numbers unchanged


def rest_of(n, label, occ=1):
    text = LINES[n - 1]
    pos = -1
    for _ in range(occ):
        pos = text.index(label, pos + 1)
    return text[pos + len(label):]


def parse(s):
    """A printed number -> (value, how far the printed text may be from the computed value).

    The reference prints full precision with %+.15g (a sign, no trailing zeros) and rounded values
    with a fixed number of decimals. Only a rounded value gets half a unit of its last decimal."""
    v = float(s)
    frac = s.partition(".")[2]
    significant = len(s.lstrip("+-").replace(".", "").lstrip("0"))
    rounded = bool(frac) and significant < 13 and (frac.endswith("0") or not s.startswith("+"))
    half = 0.5 * 10.0 ** -len(frac) if rounded else 0.0
    return (0.0 if v == 0 else v), half


def take(n, label, occ=1):
    """The number after the occ-th `label` on output line n (1-based): (value, half unit, line)."""
    m = re.match(r"\s*[:=]?\s*(" + NUM + ")", rest_of(n, label, occ))
    v, half = parse(m.group(1))
    return v, half, n


def takes(n, label, count, sep=r",\s*", occ=1):
    """`count` numbers after `label`, separated by `sep`."""
    m = re.match(r"\s*[:=]?\s*" + sep.join(["(" + NUM + ")"] * count), rest_of(n, label, occ))
    pairs = [parse(g) for g in m.groups()]
    return [p[0] for p in pairs], max(p[1] for p in pairs), n


def q(triple, unit, scale=None, rtol=RTOL, factor=1.0):
    """A numeric expected value with its tolerance (SSOT 5.1) and source line."""
    val, half, n = triple
    if isinstance(val, list):
        out = [v * factor for v in val]
        big = max(abs(v) for v in out)
    else:
        out = val * factor
        big = abs(out)
    if scale is None:
        scale = big
    atol = 1e-9 * scale if scale else 1e-9
    atol = max(atol, half * abs(factor))
    return {"value": out, "unit": unit, "line": f"d05:L{n}", "atol": float("%.6g" % atol), "rtol": rtol}


def a(triple):
    """An angle printed in degrees, stored in radians."""
    return q(triple, "rad", factor=DEG)


def w(value, n=None, rule=None):
    """A word, class, state or code compared exactly."""
    return {"value": value, "line": f"d05:L{n}" if n else (rule or "by rule"), "compare": "exact"}


def fx(fid, name, model, inputs, expected, lines):
    return {"id": fid, "name": name, "model": model, "inputsSI": inputs, "expected": expected,
            "sourceLines": lines}


def params(works, omega=50.0 * math.pi, **extra):
    d = {"strokeWorksJ": list(works), "crankSpeedRadS": omega, "shape": {"kind": "triangle"}}
    d.update(extra)
    return d


def rig(works, r, l, omega=50.0 * math.pi, **extra):
    d = params(works, omega, shape={"kind": "steady-load-through-crank", "crankRadiusM": r, "rodLengthM": l})
    d.update(extra)
    return d


def rpm(n):
    return n * math.pi / 30.0


PRE = (-30.0, -220.0, 1050.0, -50.0)
P004 = (-40.0, -260.0, 1300.0, -60.0)
P103 = (-25.0, -180.0, 950.0, -45.0)
ROUGH = 1e-7          # steady-load shape while D02's WD-2 holds (SSOT 5.1)
FX = []

FX.append(fx("D05-F0", "Starter hand-check: mean torque 10 N m at 1200 rev/min, 720 deg", "d05-four-stroke-torque",
             {"meanTorqueNm": 10.0, "crankSpeedRadS": rpm(1200), "cycleSpanRad": 4 * math.pi},
             {"netWorkPerCycleJ": q(take(9, "4 pi"), "J"), "cyclesPerSecond": q(take(11, "/ 120"), "1/s"),
              "powerW": q(take(12, "power"), "W")}, "d05:L9 to L14"))

FX.append(fx("D05-F1", "The preset, triangles, 1500 rev/min", "d05-four-stroke-torque", params(PRE),
             {"netWorkPerCycleJ": q(take(27, "per cycle"), "J"),
              "meanTorqueNm": q(take(28, "W / 4 pi"), "N m"),
              "strokePeakTorquesNm": q(takes(29, "2 W / pi", 4), "N m"),
              "powerW": q(take(30, "rev/min"), "W"),
              "slipPowerOneCyclePerTurnW": q(take(37, "per second"), "W"),
              "torqueAtZeroNm": q(take(38, "0 deg"), "N m", scale=668.45),
              "lowestStoredEnergyJ": q(take(31, "stored energy"), "J"),
              "lowestStoredEnergyAngleRad": a(take(31, "J at")),
              "highestStoredEnergyJ": q(take(32, "stored energy"), "J"),
              "highestStoredEnergyAngleRad": a(take(32, "J at")),
              "storedEnergyAtStrokeEndsJ": q(takes(40, "end of each stroke", 4), "J"),
              "fluctuationJ": q(take(33, "of energy"), "J"),
              "coefficientOfFluctuationOfEnergy": q(take(34, "of energy"), "-"),
              "flywheelInertia4pctKgM2": q(take(42, "rev/min"), "kg m2"),
              "speedBandRadS": q(takes(43, "rev/min (", 2, sep=r" to "), "rad/s"),
              "flywheelInertia4pctAt3000KgM2": q(take(44, "in total"), "kg m2"),
              "cycleState": w("driving", rule="by rule (SSOT 2.6)")}, "d05:L26 to L45"))


def whatif(n):
    """Line n is the case's summary row; the full-precision check lines sit 7, 5 and 4 above it."""
    return {"netWorkPerCycleJ": q(take(n - 7, ": A"), "J"), "meanTorqueNm": q(take(n, "mean torque"), "N m"),
            "powerW": q(take(n - 5, ": A"), "W"), "fluctuationJ": q(take(n - 4, ": A"), "J"),
            "coefficientOfFluctuationOfEnergy": q(take(n, "coefficient"), "-")}


FX.append(fx("D05-F1b", "Experiment what-ifs, triangles", "d05-four-stroke-torque", params(PRE),
             {"cases": [{"change": c, **whatif(n)} for c, n in (
                 ({"compressionWorkJ": -320.0}, 57), ({"expansionWorkJ": 1250.0}, 65),
                 ({"crankSpeedRadS": rpm(3000)}, 73), ({"crankSpeedRadS": rpm(600)}, 81),
                 ({"expansionWorkJ": 2000.0}, 89), ({"compressionWorkJ": -500.0}, 97))]},
             "d05:L50 to L97"))

FX.append(fx("D05-F2", "Steady load per stroke through the engine rig's crank, no reciprocating mass",
             "d05-four-stroke-torque (reference-only until SSOT 2.3 closes)", rig(PRE, 0.040, 0.140),
             {"gasLoadsTowardShaftN": q(takes(105, "shaft", 4), "N"),
              "strokeWorksJ": [q(take(n, "on the crank"), "J", rtol=ROUGH) for n in (107, 109, 111, 113)],
              "netWorkPerCycleJ": q(take(117, "per cycle"), "J", rtol=ROUGH),
              "meanTorqueNm": q(take(118, "mean torque"), "N m", rtol=ROUGH),
              "crossingsRad": a(takes(119, "line", 2)),
              "lowestStoredEnergyJ": q(take(120, "stored energy"), "J", rtol=ROUGH),
              "highestStoredEnergyJ": q(take(121, "stored energy"), "J", rtol=ROUGH),
              "fluctuationJ": q(take(122, "of energy"), "J", rtol=ROUGH),
              "expansionPeakTorqueNm": q(take(125, "expansion peak"), "N m", rtol=ROUGH),
              "expansionPeakAngleRad": a(take(125, "N m at")),
              "longestTorqueArmMm": q(take(126, "dtheta"), "mm"),
              "fluctuationLessTrianglesJ": q(take(128, "triangles' fluctuation"), "J", scale=869.89, rtol=ROUGH)},
             "d05:L104 to L129"))


def cycle_case(n0, n_dE, n_peaks):
    """The block of lines printed for one motored or zero case (F3, F5, F5m)."""
    return {"netWorkPerCycleJ": q(take(n0, "per cycle"), "J", scale=300.0),
            "meanTorqueNm": q(take(n0 + 1, "4 pi"), "N m", scale=300.0),
            "strokePeakTorquesNm": q(takes(n_peaks, "2 W / pi", 4), "N m"),
            "powerW": q(take(n0 + 3, "rev/min"), "W", scale=1500.0),
            "lowestStoredEnergyJ": q(take(n0 + 4, "stored energy"), "J"),
            "lowestStoredEnergyAngleRad": a(take(n0 + 4, "J at")),
            "highestStoredEnergyJ": q(take(n0 + 5, "stored energy"), "J"),
            "highestStoredEnergyAngleRad": a(take(n0 + 5, "J at")),
            "fluctuationJ": q(take(n_dE, "of energy"), "J"),
            "diagnostics": w(["D05.net-work-not-positive"], rule="by rule (SSOT 2.6)")}


FX.append(fx("D05-F3", "Motored: expansion 280 J", "d05-four-stroke-torque", params((-30.0, -220.0, 280.0, -50.0)),
             {**cycle_case(166, 172, 168), "cycleState": w("motored", 174),
              "coefficientOfFluctuationOfEnergy": {"shown": False, "line": "d05:L173", "rule": "WD-5"},
              "powerToSupplyW": q(take(175, "must supply"), "W")}, "d05:L165 to L175"))

FX.append(fx("D05-F4", "One 1050 J pulse per 360 deg against per 720 deg, 1500 rev/min", "hand relation",
             {"pulseWorkJ": 1050.0, "crankSpeedRadS": rpm(1500)},
             {"every360MeanTorqueNm": q(take(216, "mean torque"), "N m"),
              "every360PowerW": q(take(217, "power"), "W"),
              "every720MeanTorqueNm": q(take(218, "mean torque"), "N m"),
              "every720PowerW": q(take(219, "power"), "W")}, "d05:L216 to L219"))

FX.append(fx("D05-F5", "No net work: expansion 300 J", "d05-four-stroke-torque", params((-30.0, -220.0, 300.0, -50.0)),
             {**cycle_case(182, 188, 184), "cycleState": w("no-net-work", 190),
              "coefficientOfFluctuationOfEnergy": {"status": "singular", "line": "d05:L189",
                                                   "rule": "D02 DD-7"}}, "d05:L181 to L190"))

FX.append(fx("D05-F5m", "Motored, no fuel: expansion 180 J", "d05-four-stroke-torque",
             params((-30.0, -220.0, 180.0, -50.0)),
             {**cycle_case(197, 203, 199), "cycleState": w("motored", 205),
              "coefficientOfFluctuationOfEnergy": {"shown": False, "line": "d05:L204", "rule": "WD-5"},
              "shareOfCompressionWorkGivenBack": q(take(206, "given back"), "-"),
              "powerToSupplyW": q(take(207, "must supply"), "W")}, "d05:L196 to L207"))

FX.append(fx("D05-F6", "All four stroke works zero", "d05-four-stroke-torque", params((0.0, 0.0, 0.0, 0.0)),
             {"netWorkPerCycleJ": q(take(209, "torque, fluctuation"), "J", scale=1.0),
              "largestTorqueNm": q(take(209, "J,"), "N m", scale=1.0),
              "fluctuationJ": q(take(209, "N m,"), "J", scale=1.0),
              "cycleState": w("no-net-work", 210),
              "diagnostics": w(["D05.net-work-not-positive", "D02.no-fluctuation"], rule="by rule (SSOT 2.6)"),
              "coefficientOfFluctuationOfEnergy": {"status": "singular", "line": "by rule (D02 DD-7)",
                                                   "rule": "D02 DD-7"}}, "d05:L209, L210"))


def refusal(n):
    m = re.search(r"(valid|invalid-input|unsupported)(?:, (D0\d\.[a-z-]+))?(?: \(passed on from D01\))?$",
                  LINES[n - 1])
    e = {"status": w(m.group(1), n)}
    if m.group(2):
        e["code"] = w(m.group(2), n)
    return e


bad = [
    ("D05-F7a", "Speed zero", params(PRE, 0.0), 224),
    ("D05-F7b", "Speed -10 rad/s", params(PRE, -10.0), 225),
    ("D05-F7c", "Speed 1200 rad/s", params(PRE, 1200.0), 226),
    ("D05-F7d", "Three stroke works", params((-30.0, -220.0, 1050.0)), 227),
    ("D05-F7e", "A work that is not a number (given as the text NaN)", params((-30.0, "NaN", 1050.0, -50.0)), 228),
    ("D05-F7f", "A work of 2e6 J", params((-30.0, -220.0, 2.0e6, -50.0)), 229),
    ("D05-F7g", "A 360 deg cycle", params(PRE, cycleSpanRad=2 * math.pi), 230),
    ("D05-F7h", "Crank shape, rod 40 mm on a 40 mm crank", rig(PRE, 0.040, 0.040), 231),
    ("D05-F7i", "Crank shape, crank 150 mm", rig(PRE, 0.150, 0.300), 232),
]
for fid, name, inp, n in bad:
    FX.append(fx(fid, name, "d05-four-stroke-torque", inp, refusal(n), f"d05:L{n}"))

FX.append(fx("D05-F8", "Information: the crank shape with 0.8 kg reciprocating mass at 1500 rev/min (not a model case)",
             "reference only (WD-3)", rig(PRE, 0.040, 0.140, reciprocatingMassKg=0.8),
             {"netWorkPerCycleJ": q(take(147, "per cycle"), "J", rtol=ROUGH),
              "crossingsRad": a(takes(149, "line", 2)),
              "fluctuationJ": q(take(152, "of energy"), "J", rtol=ROUGH),
              "changeAgainstNoMassJ": q(take(153, "no mass"), "J", scale=869.89, rtol=ROUGH),
              "massTimesRadiusTimesSpeedSquaredN": q(take(155, "scale"), "N")}, "d05:L134 to L156"))

FX.append(fx("D05-F9", "P002: steady loads through a 50 mm crank, 200 mm rod",
             "d05-four-stroke-torque (reference-only until SSOT 2.3 closes)",
             rig((-30.0, -300.0, 1200.0, -50.0), 0.050, 0.200),
             {"gasLoadsTowardShaftN": q(takes(248, "shaft", 4), "N"),
              "strokeWorksJ": [q(take(n, "on the crank"), "J", rtol=ROUGH) for n in (250, 252, 254, 256)],
              "netWorkPerCycleJ": q(take(260, "per cycle"), "J", rtol=ROUGH),
              "meanTorqueNm": q(take(261, "mean torque"), "N m", rtol=ROUGH),
              "fluctuationJ": q(take(265, "of energy"), "J", rtol=ROUGH),
              "expansionPeakTorqueNm": q(take(266, "expansion peak"), "N m", rtol=ROUGH),
              "expansionPeakAngleRad": a(take(266, "N m at"))}, "d05:L247 to L266"))

FX.append(fx("D05-F10", "P004 and P009: works -40, -260, +1300, -60 J at 2000 rev/min", "d05-four-stroke-torque",
             params(P004, rpm(2000)),
             {"netWorkPerCycleJ": q(take(277, "per cycle"), "J"), "meanTorqueNm": q(take(278, "4 pi"), "N m"),
              "strokePeakTorquesNm": q(takes(279, "2 W / pi", 4), "N m"),
              "powerW": q(take(280, "rev/min"), "W"),
              "lowestStoredEnergyJ": q(take(281, "stored energy"), "J"),
              "lowestStoredEnergyAngleRad": a(take(281, "J at")),
              "highestStoredEnergyJ": q(take(282, "stored energy"), "J"),
              "highestStoredEnergyAngleRad": a(take(282, "J at")),
              "fluctuationJ": q(take(283, "of energy"), "J"),
              "coefficientOfFluctuationOfEnergy": q(take(284, "of energy"), "-")}, "d05:L276 to L284"))

FX.append(fx("D05-F11", "P005 (b): 15 kW at 1800 rev/min", "hand relation",
             {"powerW": 15000.0, "crankSpeedRadS": rpm(1800)},
             {"cyclesPerSecond": q(take(287, "/ 120"), "1/s"),
              "netWorkPerCycleJ": q(take(288, "per second"), "J"),
              "meanTorqueNm": q(take(289, "4 pi"), "N m"),
              "slipWorkPerRevolutionJ": q(take(292, "/ 60)"), "J")}, "d05:L287 to L292"))

FX.append(fx("D05-F12", "P006: 22 kW at 2400 rev/min", "hand relation",
             {"powerW": 22000.0, "crankSpeedRadS": rpm(2400)},
             {"cyclesPerSecond": q(take(293, "/ 120"), "1/s"),
              "netWorkPerCycleJ": q(take(294, "per second"), "J"),
              "meanTorqueNm": q(take(295, "4 pi"), "N m"),
              "slipWorkPerRevolutionJ": q(take(298, "/ 60)"), "J")}, "d05:L293 to L298"))


def band(n):
    return q(takes(n, "rev/min (", 2, sep=r" to "), "rad/s")


FX.append(fx("D05-F13", "P009: flywheel for 3 % in total at 2000 rev/min", "d03 inertiaFor (candidate)",
             {"fluctuationOfEnergyJ": "D05-F10 expected fluctuationJ", "speedMidRadS": rpm(2000),
              "coefficient": 0.03},
             {"inertiaKgM2": q(take(304, "rev/min"), "kg m2"), "speedBandRadS": band(305)},
             "d05:L304, L305"))


def ledger_case(fid, name, areas, nm, deg, mean, n_rpm, cs, L):
    """L: the line numbers of the ledger block in the order printed."""
    totals, closes, one, dE, work, ce, power, inertia, speeds, slip = L
    exp = {"runningTotalsMm2": q(takes(totals, "totals", 6), "mm2"),
           "closesToMm2": q(take(closes, "closes to"), "mm2", scale=max(map(abs, areas))),
           "joulesPerMm2": q(take(one, "pi/180"), "J"),
           "fluctuationJ": q(take(dE, "of energy"), "J"),
           "netWorkPerCycleJ": q(take(work, "4 pi"), "J"),
           "coefficientOfFluctuationOfEnergy": q(take(ce, "of energy"), "-"),
           "powerW": q(take(power, "rev/min"), "W"),
           "inertiaKgM2": q(take(inertia, "rev/min"), "kg m2"),
           "speedBandRadS": band(speeds),
           "slipDegreesLeftIn": q(take(slip, "in degrees"), "N m deg")}
    FX.append(fx(fid, name, "d02 areas ledger with d05 power relation",
                 {"areasMm2": areas, "newtonMetresPerMm": nm, "degreesPerMm": deg, "meanTorqueNm": mean,
                  "crankSpeedRadS": rpm(n_rpm), "coefficientOfFluctuationOfSpeed": cs,
                  "cycleSpanRad": 4 * math.pi}, exp, f"d05:L{totals} to L{slip}"))


ledger_case("D05-F14", "P010: ledger of a 720 deg diagram", [-120, 860, -310, 240, -670], 50.0, 6.0, 300.0,
            1200, 0.03, (309, 310, 312, 313, 314, 315, 316, 319, 320, 321))
ledger_case("D05-F15", "P011: ledger, new scales", [90, -150, 720, -480, -180], 40.0, 5.0, 180.0,
            1500, 0.02, (325, 326, 328, 329, 330, 331, 332, 335, 336, 337))

FX.append(fx("D05-F16", "P102: steady loads over a 90 mm stroke", "d05-four-stroke-torque (stroke-work step)",
             {"gasLoadsTowardShaftN": [-200.0, 2400.0, 9000.0, 400.0], "strokeM": 0.090},
             {"strokeWorksJ": [q(take(343, "suction"), "J"), q(take(344, "compression"), "J"),
                               q(take(345, "expansion"), "J"), q(take(346, "exhaust"), "J")],
              "slipCrankRadiusForStrokeJ": q(take(347, "stroke"), "J")}, "d05:L343 to L347"))

FX.append(fx("D05-F17", "P103, P104, P107, P108: works -25, -180, +950, -45 J", "d05-four-stroke-torque",
             params(P103, rpm(2400)),
             {"netWorkPerCycleJ": q(take(358, "per cycle"), "J"), "meanTorqueNm": q(take(359, "4 pi"), "N m"),
              "strokePeakTorquesNm": q(takes(360, "2 W / pi", 4), "N m"), "powerW": q(take(361, "rev/min"), "W"),
              "lowestStoredEnergyJ": q(take(362, "stored energy"), "J"),
              "lowestStoredEnergyAngleRad": a(take(362, "J at")),
              "highestStoredEnergyJ": q(take(363, "stored energy"), "J"),
              "highestStoredEnergyAngleRad": a(take(363, "J at")),
              "fluctuationJ": q(take(364, "of energy"), "J"),
              "coefficientOfFluctuationOfEnergy": q(take(365, "of energy"), "-"),
              "slipMeanTorqueTwoPiNm": q(take(366, "2 pi"), "N m"),
              "peakOverMean": q(take(367, "mean torque"), "-"),
              "shareTakenBackByOtherStrokes": q(take(368, "other strokes"), "-"),
              "inertia2pctKgM2": q(take(370, "rev/min"), "kg m2"), "speedBandRadS": band(371),
              "slipInertiaPlusMinusKgM2": q(take(372, "in total"), "kg m2")}, "d05:L357 to L372"))

FX.append(fx("D05-F18", "P105: 780 J per cycle at 1800 rev/min", "hand relation",
             {"netWorkPerCycleJ": 780.0, "crankSpeedRadS": rpm(1800)},
             {"powerW": q(take(375, "power"), "W"), "slipPowerRevolutionsW": q(take(376, "cycles"), "W")},
             "d05:L375, L376"))

FX.append(fx("D05-F19", "P106: 18 kW at 3000 rev/min", "hand relation",
             {"powerW": 18000.0, "crankSpeedRadS": rpm(3000)},
             {"netWorkPerCycleJ": q(take(378, "per cycle"), "J"), "meanTorqueNm": q(take(379, "mean torque"), "N m"),
              "slipWorkPerRevolutionJ": q(take(381, "revolution"), "J")}, "d05:L377 to L381"))

pts = re.findall(r"\((" + NUM + r"), (" + NUM + r")\)", LINES[388])
assert len(pts) == 9, pts
verts = ([float(x) for x, _ in pts], max(parse(y)[1] for _, y in pts))
FX.append(fx("D05-F20", "The preset curve handed to D04", "d05-four-stroke-torque", params(PRE),
             {"cycleSpanRad": q(take(386, "cycle span"), "rad"),
              "startsWith": w("suction", 387),
              "workingStrokeStartsRad": a(take(388, "starts at")),
              "vertexAnglesRad": q((verts[0], 0.0, 389), "rad", factor=DEG),
              "vertexTorquesNm": q(([parse(y)[0] for _, y in pts], verts[1], 389), "N m"),
              "twoCylinders360ApartWorkPerCycleJ": q(take(391, "per cycle"), "J")},
             "d05:L386 to L391"))

doc = {"topic": "D05", "ssot": "topics/D05-four-stroke-idealized-torque/SSOT.md revision 0.3",
       "generator": "topics/D05-four-stroke-idealized-torque/reference/make_fixtures.py",
       "referenceOutput": "topics/D05-four-stroke-idealized-torque/reference/d05_reference_output.txt "
                          f"({len(LINES)} lines)",
       "units": "SI; angles in radians; rev/min only where a key says so; g is not used",
       "tolerance": "|actual - expected| <= atol + rtol*|expected| per component (SSOT 5.1); atol = 1e-9 x the "
                    "case's natural scale, or half a unit of the last printed decimal where that is larger; "
                    "rtol 1e-7 for the steady-load shape (D02 WD-2); words, states, statuses and codes exact",
       "status": "Phase B draft, 24 December 2026; not reviewed; T0 and all gates BLOCKED",
       "fixtures": FX}
text = json.dumps(doc, indent=1, ensure_ascii=True) + "\n"
ids = [x["id"] for x in FX]
want = (["D05-F0", "D05-F1", "D05-F1b", "D05-F2", "D05-F3", "D05-F4", "D05-F5", "D05-F5m", "D05-F6"]
        + [f"D05-F7{c}" for c in "abcdefghi"] + [f"D05-F{i}" for i in range(8, 21)])
assert ids == want, ids
if "--check" in sys.argv:
    with open(JSON_FILE, encoding="ascii", newline="") as fh:
        same = fh.read() == text
    print("fixtures.json " + ("matches" if same else "DIFFERS from") + " a fresh generation")
    sys.exit(0 if same else 1)
with open(JSON_FILE, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print(f"wrote {os.path.relpath(JSON_FILE, HERE)}: {len(FX)} fixtures, {len(text.encode())} bytes")
