#!/usr/bin/env python3
"""D04: write draft/fixtures.json from the reference script (Phase B of docs/PARALLEL_AUTHORING.md).

Pure Python standard library. It runs d04_reference.main() in memory, stops unless that output is
line for line the committed d04_reference_output.txt, and then reads every expected value of the
fixtures D04-F0 to D04-F17 (SSOT section 5.1) from a named line of that output. No expected value is
typed here: this file holds only the fixture inputs (SI), the line each value is read from and the
tolerance rule of SSOT 5.1. A value printed with few decimals gets an absolute tolerance no smaller
than half a unit of its last printed decimal. Angles are printed in degrees and stored in radians.
A second run writes the same bytes.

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
import d04_reference as ref  # noqa: E402

OUT_FILE = os.path.join(HERE, "d04_reference_output.txt")
JSON_FILE = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?"
RTOL = 1e-9
RIG_RTOL = 1e-7        # F4, reference-only (SSOT 5.1)
DEG = math.pi / 180.0

argv, sys.argv = sys.argv, [sys.argv[0]]
try:
    with contextlib.redirect_stdout(io.StringIO()):
        ref.main()
finally:
    sys.argv = argv
with open(OUT_FILE, encoding="utf-8", newline="") as fh:
    COMMITTED = fh.read().splitlines()
LINES = ("\n".join(ref.OUT) + "\n").splitlines()
if LINES != COMMITTED:
    sys.exit("d04_reference.py no longer reproduces d04_reference_output.txt: no fixtures written")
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
    # A positive value printed with six fixed decimals is rounded too (the stored energies).
    rounded = bool(frac) and significant < 13 and (len(frac) == 6 or frac.endswith("0") or not s.startswith("+"))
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
    atol = max(1e-9 * scale if scale else 1e-9, half * abs(factor))
    return {"value": out, "unit": unit, "line": f"d04:L{n}", "atol": float("%.6g" % atol), "rtol": rtol}


def a(triple):
    """An angle printed in degrees, stored in radians."""
    return q(triple, "rad", factor=DEG)


def w(value, n=None, rule=None):
    """A word, list of words or code compared exactly."""
    return {"value": value, "line": f"d04:L{n}" if n else (rule or "by rule"), "compare": "exact"}


def undefined(n, rule):
    """A quantity with no value: the run stays valid and this Outcome fails (SSOT 2.6, WD-6)."""
    assert "no value" in LINES[n - 1], LINES[n - 1]
    return {"status": "singular", "line": f"d04:L{n}", "rule": rule}


def fx(fid, name, model, inputs, expected, lines):
    return {"id": fid, "name": name, "model": model, "inputsSI": inputs, "expected": expected,
            "sourceLines": lines}


def triangles(works):
    return {"kind": "four-stroke-triangles", "strokeWorksJ": list(works)}


def harmonic(mean, terms):
    """terms: [order, cosine amplitude, sine amplitude] in N m."""
    return {"kind": "harmonic", "meanNm": mean, "terms": terms}


def request(single, span_deg, n, firing):
    return {"single": single, "cycleSpanRad": span_deg * DEG, "cylinders": n, "firing": firing}


def even():
    return {"kind": "even"}


def delays(*deg):
    return {"kind": "delays", "delaysRad": [d * DEG for d in deg]}


def order(*o):
    return {"kind": "order", "order": list(o)}


MODEL = "d04-multi-cylinder-torque"
PRE = triangles((-30.0, -220.0, 1050.0, -50.0))
P004 = triangles((-40.0, -260.0, 1300.0, -60.0))
P101 = triangles((-35.0, -210.0, 1100.0, -45.0))
F1C = harmonic(1000.0, [[2, 0.0, 400.0], [4, -150.0, 0.0]])
FX = []


def block(n0, n):
    """The eleven lines the reference prints for one four-stroke case of n cylinders, from line n0."""
    return {"firingDelaysRad": a(takes(n0, "firing delays", n)),
            "workPerCycleJ": q(take(n0 + 1, "per 720 deg"), "J"),
            "meanTorqueNm": q(take(n0 + 2, "mean torque"), "N m"),
            "largestAndSmallestTorqueNm": q(takes(n0 + 3, "combined torque", 2), "N m"),
            "lowestStoredEnergyJ": q(take(n0 + 4, "stored energy"), "J"),
            "lowestStoredEnergyAngleRad": a(take(n0 + 4, "J at")),
            "highestStoredEnergyJ": q(take(n0 + 5, "stored energy"), "J"),
            "highestStoredEnergyAngleRad": a(take(n0 + 5, "J at")),
            "fluctuationJ": q(take(n0 + 6, "of energy"), "J"),
            "coefficientOfFluctuationOfEnergy": q(take(n0 + 7, "coefficient"), "-"),
            "equalBasisFluctuationJ": q(take(n0 + 8, "same work, fluctuation"), "J"),
            "equalBasisRatio": q(take(n0 + 9, "ratio"), "-"),
            "fluctuationAgainstOneCylinder": q(take(n0 + 10, "cylinder's"), "-")}


FX.append(fx("D04-F0", "Starter hand-check: two curves 10 + 2 sin(theta) N m, half a turn apart", MODEL,
             request(harmonic(10.0, [[1, 0.0, 2.0]]), 360, 2, delays(0, 180)),
             {"meanTorqueNm": q(take(10, "mean torque"), "N m"),
              "survivingHarmonics": w("none", 11),
              "workPerCycleJ": q(take(14, "fluctuation"), "J"),
              "fluctuationJ": q(take(14, "J,"), "J", scale=125.66),
              "coefficientOfFluctuationOfEnergy": q(take(15, "coefficient"), "-", scale=1.0),
              "equalBasisFluctuationJ": q(take(17, "fluctuation"), "J"),
              "equalBasisRatio": undefined(18, "WD-6"),
              "largestDepartureFromMeanNm": q(take(19, "angles"), "N m", scale=20.0),
              "diagnostics": w(["D02.no-fluctuation"], rule="by rule (SSOT 2.6)")}, "d04:L10 to L20"))

FX.append(fx("D04-F1", "Three formula cylinders 120 deg apart on 360 deg", MODEL,
             request(harmonic(400.0, [[1, 0.0, 250.0], [2, -90.0, 0.0], [3, 0.0, 60.0], [6, 25.0, 0.0]]),
                     360, 3, even()),
             {"meanTorqueNm": q(take(28, "mean torque"), "N m"),
              "harmonicCosSinNm": {"3": q(takes(29, "3:", 2), "N m"), "6": q(takes(29, "6:", 2), "N m")},
              "oneCylinderWorkJ": q(take(30, "work, fluctuation"), "J"),
              "oneCylinderFluctuationJ": q(take(30, "J,"), "J"),
              "oneCylinderCoefficient": q(take(31, "coefficient"), "-"),
              "workPerCycleJ": q(take(32, "work, fluctuation"), "J"),
              "fluctuationJ": q(take(32, "J,"), "J"),
              "coefficientOfFluctuationOfEnergy": q(take(33, "coefficient"), "-"),
              "crossingsRad": a(takes(34, "crossings", 6)),
              "equalBasisFluctuationJ": q(take(35, "same work, fluctuation"), "J"),
              "equalBasisRatio": q(take(36, "ratio"), "-")}, "d04:L28 to L36"))

cases = []
for n, line in ((1, 44), (2, 48), (3, 51), (4, 55), (6, 58)):
    text = LINES[line - 1]
    orders = re.search(r"surviving orders (\[[^\]]*\]|none)", text).group(1)
    case = {"cylinders": n,
            "meanTorqueNm": q(take(line, "mean"), "N m"),
            "survivingOrders": w(json.loads(orders) if orders != "none" else [], line),
            "fluctuationJ": q(take(line, "fluctuation"), "J", scale=424.51 * n),
            "coefficientOfFluctuationOfEnergy": q(take(line, "coefficient"), "-", scale=1.0),
            "equalBasisRatio": (undefined(line, "WD-6") if "ratio no value" in text
                                else q(take(line, "ratio"), "-"))}
    cases.append(case)
FX.append(fx("D04-F1c", "The 360 deg curve 1000 + 400 sin 2th - 150 cos 4th, evenly spaced", MODEL,
             request(F1C, 360, [1, 2, 3, 4, 6], even()), {"cases": cases}, "d04:L44 to L58"))

for fid, name, n0, n, firing in (
        ("D04-F2-1", "One four-stroke cylinder (D05 preset)", 68, 1, even()),
        ("D04-F2-2", "Two cylinders 360 deg apart", 85, 2, even()),
        ("D04-F2-2u", "Two cylinders 180 deg then 540 deg", 100, 2, delays(0, 180)),
        ("D04-F2-3", "Three cylinders 240 deg apart", 117, 3, even()),
        ("D04-F2-4", "Four cylinders 180 deg apart", 134, 4, even()),
        ("D04-F2-6", "Six cylinders 120 deg apart", 151, 6, even())):
    exp = block(n0, n)
    if fid == "D04-F2-2":
        exp["torqueAt0_90_270_450_630DegNm"] = q(takes(165, "630 deg", 5), "N m")
    if fid == "D04-F2-2u":
        exp["extraFluctuationAgainstOneJ"] = q(take(167, "fluctuation"), "J")
        exp["diagnostics"] = w(["D04.uneven-firing"], rule="by rule (SSOT 2.6)")
    FX.append(fx(fid, name, MODEL, request(PRE, 720, n, firing), exp, f"d04:L{n0} to L{n0 + 10}"))

FX.append(fx("D04-F3", "Firing orders 1-3-4-2 and 1-2-4-3 on 720 deg", MODEL,
             {"cases": [request(PRE, 720, 4, order(1, 3, 4, 2)), request(PRE, 720, 4, order(1, 2, 4, 3))]},
             {"delaysOrder1342Rad": a(takes(172, "for 1-3-4-2", 4)),
              "delaysOrder1243Rad": a(takes(173, "for 1-2-4-3", 4)),
              "sameCombinedCurve": w(True, rule="by rule (route pair, d04:L495)"),
              "fluctuationJ": q(take(140, "of energy"), "J")}, "d04:L172, L173, L140"))

FX.append(fx("D04-F4", "Two engine rigs with a double-acting load, cranks 90 deg apart (reference-only, WD-7)",
             "reference only",
             request({"kind": "engine-rig", "crankRadiusM": 0.040, "rodLengthM": 0.140,
                      "reciprocatingMassKg": 0.8, "crankSpeedRadS": 100.0, "gasForceN": 1200.0,
                      "gasActs": "both strokes"}, 360, 2, delays(0, 90)),
             {"oneRigWorkJ": q(take(182, "(4 r F)"), "J", rtol=RIG_RTOL),
              "oneRigMeanTorqueNm": q(take(183, "mean torque"), "N m", rtol=RIG_RTOL),
              "oneRigFluctuationJ": q(take(184, "coefficient"), "J", rtol=RIG_RTOL),
              "oneRigCoefficient": q(take(184, "J,"), "-", rtol=RIG_RTOL),
              "meanTorqueNm": q(take(185, "mean torque"), "N m", rtol=RIG_RTOL),
              "crossingsRad": a(takes(186, "crossings", 6)),
              "fluctuationJ": q(take(187, "coefficient"), "J", rtol=RIG_RTOL),
              "coefficientOfFluctuationOfEnergy": q(take(187, "J,"), "-", rtol=RIG_RTOL),
              "equalBasisFluctuationJ": q(take(188, "fluctuation"), "J", rtol=RIG_RTOL),
              "equalBasisRatio": q(take(189, "ratio"), "-", rtol=RIG_RTOL)}, "d04:L182 to L189"))


def refusal(n):
    m = re.search(r"(valid|invalid-input|unsupported)((?:, D0\d\.[a-z-]+)*)$", LINES[n - 1])
    e = {"status": w(m.group(1), n)}
    codes = [c for c in m.group(2).split(", ") if c]
    if codes:
        e["codes"] = w(codes, n)
    return e


for fid, name, inp, n in (
        ("D04-F5a", "Firing order 1-3-3-2", request(PRE, 720, 4, order(1, 3, 3, 2)), 264),
        ("D04-F5b", "Three cylinders, two delays", request(harmonic(10.0, [[1, 0.0, 2.0]]), 360, 3, delays(0, 180)), 265),
        ("D04-F5c", "A delay of 7 rad on a 360 deg cycle",
         request(harmonic(10.0, [[1, 0.0, 2.0]]), 360, 2, {"kind": "delays", "delaysRad": [0.0, 7.0]}), 266),
        ("D04-F5d", "A 720 deg curve on a declared 360 deg cycle", request(PRE, 360, 2, even()), 267)):
    FX.append(fx(fid, name, MODEL, inp, refusal(n), f"d04:L{n}"))

FX.append(fx("D04-F6", "Two cylinders at the same firing delay", MODEL, request(PRE, 720, 2, delays(0, 0)),
             {**block(197, 2), **{"status": w("valid", 209),
                                  "diagnostics": w(["D04.cylinders-coincide", "D04.uneven-firing"], 209)}},
             "d04:L197 to L209"))
FX.append(fx("D04-F6b", "Three cylinders, two of them together", MODEL, request(PRE, 720, 3, delays(0, 0, 360)),
             {**block(214, 3), **{"status": w("valid", 225),
                                  "diagnostics": w(["D04.cylinders-coincide", "D04.uneven-firing"], 225)}},
             "d04:L214 to L225"))

for fid, name, inp, n in (
        ("D04-F7a", "A delay of 720 deg on a 720 deg cycle", request(PRE, 720, 2, delays(0, 720)), 268),
        ("D04-F7b", "A delay of -90 deg", request(PRE, 720, 2, delays(0, -90)), 269),
        ("D04-F7c", "A delay of 540 deg on a 360 deg cycle",
         request(harmonic(10.0, [[1, 0.0, 2.0]]), 360, 2, delays(0, 540)), 270),
        ("D04-F7d", "No cylinders", request(PRE, 720, 0, even()), 271),
        ("D04-F7e", "Thirteen cylinders", request(PRE, 720, 13, even()), 272),
        ("D04-F7f", "A 540 deg cycle", request(PRE, 540, 2, even()), 273)):
    FX.append(fx(fid, name, MODEL, inp, refusal(n), f"d04:L{n}"))

exp = block(230, 4)
exp["against_F2_4_fluctuationRatio"] = q(take(242, "ratio"), "-")
exp["diagnostics"] = w(["D04.uneven-firing"], 241)
FX.append(fx("D04-F8", "Four cylinders 90 deg apart on a 720 deg cycle", MODEL,
             request(PRE, 720, 4, delays(0, 90, 180, 270)), exp, "d04:L230 to L242"))
exp = block(247, 3)
exp["against_F2_3_fluctuationRatio"] = q(take(259, "ratio"), "-")
exp["diagnostics"] = w(["D04.uneven-firing"], 258)
FX.append(fx("D04-F9", "Three cylinders bunched at 0, 180, 360 deg", MODEL,
             request(PRE, 720, 3, delays(0, 180, 360)), exp, "d04:L247 to L259"))
exp = block(294, 2)
exp["torqueAt450DegNm"] = q(take(305, "450 deg"), "N m")
FX.append(fx("D04-F10", "P002 and P012: a second cylinder cycle, two 360 deg apart", MODEL,
             request(P004, 720, 2, even()), exp, "d04:L294 to L305"))

FX.append(fx("D04-F11", "Six cylinders, firing order 1-5-3-6-2-4", MODEL,
             request(PRE, 720, 6, order(1, 5, 3, 6, 2, 4)),
             {"firingDelaysRad": a(takes(315, "1 to 6", 6)),
              "fluctuationJ": q(take(157, "of energy"), "J")}, "d04:L315, L157"))

FX.append(fx("D04-F12", "Two formula cylinders 180 deg apart on 360 deg", MODEL,
             request(harmonic(300.0, [[1, 0.0, 120.0], [2, 80.0, 0.0], [3, 0.0, -40.0], [4, 0.0, 30.0]]),
                     360, 2, even()),
             {"meanTorqueNm": q(take(328, "mean torque"), "N m"),
              "harmonicCosSinNm": {"2": q(takes(329, "2:", 2), "N m"), "4": q(takes(329, "4:", 2), "N m")},
              "oneCylinderWorkJ": q(take(330, "work, fluctuation"), "J"),
              "oneCylinderFluctuationJ": q(take(330, "J,"), "J"),
              "oneCylinderCoefficient": q(take(331, "coefficient"), "-"),
              "workPerCycleJ": q(take(332, "work, fluctuation"), "J"),
              "fluctuationJ": q(take(332, "J,"), "J"),
              "coefficientOfFluctuationOfEnergy": q(take(333, "coefficient"), "-"),
              "crossingsRad": a(takes(334, "crossings", 4)),
              "equalBasisFluctuationJ": q(take(335, "same work, fluctuation"), "J"),
              "equalBasisRatio": q(take(336, "ratio"), "-")}, "d04:L324 to L336"))

FX.append(fx("D04-F13", "P101: two cylinders 360 deg apart, torque at 420 deg", MODEL,
             {**request(P101, 720, 2, even()), "crankAngleRad": 420 * DEG},
             {"partsNm": [q(take(346, "420 deg"), "N m"), q(take(347, "60 deg"), "N m")],
              "torqueNm": q(take(348, "at 420 deg"), "N m"),
              "slipBothReadAt420Nm": q(take(349, "as well"), "N m")}, "d04:L345 to L349"))

exp = block(356, 3)
exp["slipMeanOver360Nm"] = q(take(367, "360 deg"), "N m")
exp["slipRatioNotOnEqualBasis"] = q(take(368, "combined)"), "-")
FX.append(fx("D04-F14", "P102, P105, P106: three of those cylinders, 240 deg apart", MODEL,
             request(P101, 720, 3, even()), exp, "d04:L350 to L368"))

FX.append(fx("D04-F15", "P103: five cylinders, even, 720 deg", MODEL, request(PRE, 720, 5, even()),
             {"firingDelaysRad": a(takes(370, "angles", 5)),
              "slipDelaysSpacedOn360Rad": a(takes(371, "360 deg", 5))}, "d04:L369 to L371"))

FX.append(fx("D04-F16", "P104: orders 1-3-2 and 1-2-3", MODEL,
             {"cases": [request(PRE, 720, 3, order(1, 3, 2)), request(PRE, 720, 3, order(1, 2, 3))]},
             {"delaysOrder132Rad": a(takes(373, "for 1-3-2", 3)),
              "delaysOrder123Rad": a(takes(374, "for 1-2-3", 3)),
              "sameCombinedCurve": w(True, rule="by rule (route pair, d04:L496)")}, "d04:L372 to L374"))

FX.append(fx("D04-F17", "P108: four cylinders at 90 deg and at 180 deg spacing", MODEL,
             {"cases": [request(P101, 720, 4, delays(0, 90, 180, 270)), request(P101, 720, 4, even())]},
             {"at90Deg": block(381, 4), "at180Deg": block(397, 4),
              "fluctuationRatio90To180": q(take(408, "180 deg spacing"), "-")}, "d04:L377 to L408"))

doc = {"topic": "D04", "ssot": "topics/D04-multi-cylinder-torque/SSOT.md revision 0.4",
       "generator": "topics/D04-multi-cylinder-torque/reference/make_fixtures.py",
       "referenceOutput": "topics/D04-multi-cylinder-torque/reference/d04_reference_output.txt "
                          f"({len(LINES)} lines)",
       "units": "SI; angles in radians; g is not used",
       "tolerance": "|actual - expected| <= atol + rtol*|expected| per component (SSOT 5.1); atol = 1e-9 x the "
                    "case's natural scale, or half a unit of the last printed decimal where that is larger; "
                    "rtol 1e-7 for D04-F4; words, states, statuses and codes exact",
       "status": "Phase B draft, 24 December 2026; not reviewed; T0 and all gates BLOCKED",
       "fixtures": FX}
text = json.dumps(doc, indent=1, ensure_ascii=True) + "\n"
ids = [x["id"] for x in FX]
want = (["D04-F0", "D04-F1", "D04-F1c"] + [f"D04-F2-{s}" for s in ("1", "2", "2u", "3", "4", "6")]
        + ["D04-F3", "D04-F4"] + [f"D04-F5{c}" for c in "abcd"] + ["D04-F6", "D04-F6b"]
        + [f"D04-F7{c}" for c in "abcdef"] + [f"D04-F{i}" for i in range(8, 18)])
assert ids == want, ids
if "--check" in sys.argv:
    with open(JSON_FILE, encoding="ascii", newline="") as fh:
        same = fh.read() == text
    print("fixtures.json " + ("matches" if same else "DIFFERS from") + " a fresh generation")
    sys.exit(0 if same else 1)
with open(JSON_FILE, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print(f"wrote {os.path.relpath(JSON_FILE, HERE)}: {len(FX)} fixtures, {len(text.encode())} bytes")
