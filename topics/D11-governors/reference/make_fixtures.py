#!/usr/bin/env python3
"""D11: write draft/fixtures.json from the reference script (Phase B of docs/PARALLEL_AUTHORING.md).

Pure Python standard library. It runs d11_reference.main() in memory, stops unless that output is
line for line the committed d11_reference_output.txt, and then reads every expected value of the
fixtures D11-F0 to D11-F36 (SSOT section 5.1) from a named line of that output. No expected value is
typed here: this file holds only the fixture inputs (SI), the line each value is read from and the
tolerance rule of SSOT 5.1. Values are kept as printed (%.15g), so a second run writes the same bytes.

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
import d11_reference as ref  # noqa: E402

OUT_FILE = os.path.join(HERE, "d11_reference_output.txt")
JSON_FILE = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?"
RTOL = 1e-9
RPM = math.pi / 30.0

buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    ref.main()
LINES = buf.getvalue().splitlines()
with open(OUT_FILE, encoding="ascii", newline="") as fh:
    COMMITTED = fh.read().splitlines()
if LINES != COMMITTED:
    sys.exit("d11_reference.py no longer reproduces d11_reference_output.txt: no fixtures written")
LINES = [" ".join(t.split()) for t in LINES]   # runs of spaces read as one; line numbers unchanged


def num(s):
    v = float(s)
    return 0.0 if v == 0 else v


def rest_of(n, label, occ=1):
    text = LINES[n - 1]
    pos = -1
    for _ in range(occ):
        pos = text.index(label, pos + 1)
    return text[pos + len(label):]


def take(n, label, occ=1):
    """The number after the occ-th `label` on output line n (1-based)."""
    m = re.match(r"\s*[:=]?\s*(" + NUM + ")", rest_of(n, label, occ))
    return num(m.group(1)), n


def takes(n, label, count, occ=1):
    """`count` comma-separated numbers after `label`."""
    m = re.match(r"\s*[:=]?\s*(" + NUM + r"(?:\s*,\s*" + NUM + "){%d})" % (count - 1), rest_of(n, label, occ))
    return [num(c) for c in m.group(1).split(",")], n


def q(pair, unit, scale=None):
    """A numeric expected value with its tolerance (SSOT 5.1) and source line."""
    val, n = pair
    if scale is None:
        scale = max(abs(v) for v in val) if isinstance(val, list) else abs(val)
    e = {"value": val, "unit": unit, "line": f"d11:L{n}",
         "atol": float("%.6g" % (1e-9 * scale)) if scale else 1e-9, "rtol": RTOL}
    return e


def w(value, n):
    """A word, class, state or code compared exactly."""
    return {"value": value, "line": f"d11:L{n}" if n else "by rule", "compare": "exact"}


def speed(n, label, occ=1):
    """'label X rad/s = Y rev/min' -> both values."""
    r = rest_of(n, label, occ)
    m = re.match(r"\s*[:=]?\s*(" + NUM + r") rad/s = (" + NUM + r") rev/min", r)
    return {"omega": q((num(m.group(1)), n), "rad/s"), "speed": q((num(m.group(2)), n), "rev/min")}


def state_line(n):
    """'... (V rev/min): STATE [(note)], r X m ...' or '... V rev/min from r R: STATE, r X m'."""
    t = LINES[n - 1]
    m = re.search(r": ([a-z]+(?:-[a-z]+)+|rose|fell)(?: \([^)]*\))?, r (" + NUM + ") m", t)
    return m.group(1), num(m.group(2))


def fx(fid, purpose, model, inputs, expected, source):
    return {"id": fid, "purpose": purpose, "model": model, "inputs": inputs,
            "expected": expected, "source": source}


def valid(**kw):
    return {"status": "valid", **kw}


PORTER = {"governorType": "porter", "ballMassKg": 1.5, "sleeveMassKg": 12, "armLengthM": 0.25,
          "radiusLowM": 0.15, "radiusHighM": 0.2, "sleeveFrictionN": 0}
HART = {"governorType": "hartnell", "ballMassKg": 2, "sleeveMassKg": 5, "ballArmM": 0.12,
        "sleeveArmM": 0.08, "fulcrumRadiusM": 0.12, "springStiffnessNPerM": 20000,
        "radiusLowM": 0.1, "radiusHighM": 0.14, "sleeveFrictionN": 0}


def porter(**kw):
    return {**PORTER, **kw}


def hart(S1, **kw):
    return {**HART, "springForceLowN": S1, **kw}


FX = []

FX.append(fx("D11-F0", "Starter hand-check, executed and correct; g stated", "d11-governor (hand-check)",
             {"governorType": "watt", "heightM": 0.25, "armLengthM": 0.5, "radiusM": take(187, "radius")[0],
              "gStated": 9.81},
             valid(at_g_9_81=speed(185, "g 9.81:"), at_g_9_80665=speed(186, "g 9.80665:")),
             "d11:L185 to L187"))

queries = []
for r, a, b in ((0.15, 5, 6), (0.175, 8, 9), (0.2, 11, 12)):
    queries.append({"radiusM": r, "heightM": q(take(a, "h"), "m", 0.25), **speed(a, "speed"),
                    "upperArmTensionN": q(take(b, "upper arm tension"), "N"),
                    "lowerArmTensionN": q(take(b, "lower arm"), "N"),
                    "controllingForceN": q(take(b, "m w^2 r"), "N")})
FX.append(fx("D11-F1", "Experiment preset; force-balance route", "d11-governor", porter(),
             valid(queries=queries), "d11:L5 to L13"))
FX.append(fx("D11-F2", "Range, sensitiveness, class", "d11-governor", porter(),
             valid(sleeveLiftM=q(take(14, "travel"), "m", 0.25), speedRange=q(take(14, "range"), "rev/min"),
                   speedMean=q(take(14, "mean"), "rev/min"), sensitiveness=q(take(14, "range/mean"), "1"),
                   slopes=q(takes(16, "200 mm:", 3), "rad/s per m"), stabilityClass=w("stable", 16)),
             "d11:L14, L16"))
FX.append(fx("D11-F3", "Watt; ratio property sqrt((m + ms)/m)", "d11-governor",
             {"governorType": "watt", "ballMassKg": 1.5, "armLengthM": 0.25, "radiusLowM": 0.15,
              "radiusHighM": 0.2},
             valid(queries=[{"radiusM": r, **speed(n, "Watt with the same arms:")}
                            for r, n in ((0.15, 7), (0.175, 10), (0.2, 13))],
                   porterOverWatt=q(take(15, "m) ="), "1")),
             "d11:L7, L10, L13, L15"))
FX.append(fx("D11-F4", "Activity A001 (illustrative throttle)", "d11-governor", porter(),
             valid(loads=[{"loadPercent": p, "liftM": q(take(n, "lift"), "m", 0.25),
                           "radiusM": q(take(n, "; r"), "m", 0.25), **speed(n, "speed")}
                          for p, n in ((100, 18), (50, 19), (0, 20))]),
             "d11:L18 to L20"))


def friction_case(first):
    """Six lines: header, no friction, rise, fall, dead band, above/below."""
    return valid(noFriction=speed(first + 1, "no friction"), rise=speed(first + 2, "starts to rise at"),
                 fall=speed(first + 3, "starts to fall at"),
                 deadBand=q(take(first + 4, "rad/s ="), "rev/min"),
                 deadBandShare=q(take(first + 4, "band / mean"), "1"),
                 aboveNoFriction=q(take(first + 5, "above no-friction speed"), "rev/min"),
                 belowNoFriction=q(take(first + 5, "below it"), "rev/min"),
                 omegaSquaredAbove=q(take(first + 5, "w_u^2 - w0^2"), "rad2/s2"),
                 omegaSquaredBelow=q(take(first + 5, "w0^2 - w_d^2"), "rad2/s2"))


FX.append(fx("D11-F5", "Plan's friction case; omega-squared symmetry", "d11-governor",
             porter(sleeveFrictionN=20, queryRadiusM=0.15), friction_case(23), "d11:L23 to L28"))
FX.append(fx("D11-F6", "A002 start", "d11-governor",
             porter(sleeveFrictionN=20, queryRadiusM=0.175), friction_case(29), "d11:L29 to L34"))
FX.append(fx("D11-F7", "Property: the share is the same at every radius", "d11-governor",
             porter(sleeveFrictionN=20, queryRadiusM=0.2), friction_case(35), "d11:L35 to L40"))

steps = []
for n in range(42, 53):
    state, r = state_line(n)
    rpm = take(n, "")[0]
    steps.append({"speedRevPerMin": rpm, "speedRadPerS": float(ref.f(rpm * RPM)), "state": w(state, n),
                  "newRadiusM": q((r, n), "m", 0.25), "liftM": q(take(n, "(lift"), "m", 0.25),
                  "riseSpeed": q(take(n, "now rises above"), "rev/min"),
                  "fallSpeed": q(take(n, "falls below"), "rev/min")})
FX.append(fx("D11-F8", "A002 path; hysteresis; stops", "d11-sleeve-response",
             porter(sleeveFrictionN=20, startRadiusM=0.175, note="each step starts at the previous radius"),
             valid(steps=steps), "d11:L42 to L52"))
f9 = []
for n, rpm in ((54, 212), (261, 190), (262, 240)):
    state, r = state_line(n) if n != 54 else ("fell", take(54, "fell, r")[0])
    f9.append({"speedRevPerMin": rpm, "speedRadPerS": float(ref.f(rpm * RPM)), "state": w(state, n),
               "newRadiusM": q((r, n), "m", 0.25)})
FX.append(fx("D11-F9", "Friction off; stops without friction", "d11-sleeve-response",
             porter(currentRadiusM=0.175), valid(cases=f9), "d11:L53, L54, L261, L262"))
st, r260 = state_line(260)
FX.append(fx("D11-F10", "Friction too large", "d11-governor and d11-sleeve-response",
             porter(sleeveFrictionN=140, queryRadiusM=0.175, responseSpeedRadPerS=0),
             valid(rise=speed(58, "starts to rise at"),
                   fallSpeed={"status": "infeasible", "code": "d11.friction-holds-sleeve", "line": "d11:L59"},
                   weightLimitN=q(take(60, "g ="), "N"),
                   responseAtRest={"state": w(st, 260), "newRadiusM": q((r260, 260), "m", 0.25)}),
             "d11:L55 to L60, L260"))

FX.append(fx("D11-F11", "Isochronous setting and lift", "d11-governor", hart("see cases"),
             valid(isochronousSpringForceN=q(take(63, "S1* = k (b/a) r1 - ms g ="), "N"),
                   sleeveLiftM=q(take(64, "(r2 - r1) ="), "m", 0.12),
                   springForceRiseN=q(take(64, "rises by"), "N"),
                   isochronous=speed(79, "")),
             "d11:L63, L64, L79"))


def spring_case(first, cls):
    """Three lines: speeds in rev/min, speeds in rad/s with C and class, forces and range."""
    e = valid(speed=q(takes(first, "140 mm", 3), "rev/min"), omega=q(takes(first + 1, "rad/s", 3), "rad/s"),
              stabilityClass=w(cls, first + 1),
              springForceAtTopN=q(take(first + 2, "at 140 mm"), "N"),
              controllingForceN=q(takes(first + 2, "at 100, 140 mm", 2), "N"),
              speedRange=q(take(first + 2, "; range"), "rev/min", 450),
              sensitiveness=q(take(first + 2, "range/mean"), "1", 1))
    e["C"] = q(take(first + 1, "k(b/a) r1 ="), "N", 1284.3)
    return e


S1iso = take(68, "preload")[0]
FX.append(fx("D11-F12", "Stable setting; moment and virtual-work routes", "d11-governor", hart(1000),
             spring_case(65, "stable"), "d11:L65 to L67"))
FX.append(fx("D11-F13", "Isochronous state", "d11-governor", hart(S1iso),
             spring_case(68, "isochronous"), "d11:L68 to L70"))
e14 = spring_case(71, "unstable")
e14["sensitiveness"] = {"status": "omitted", "applicability": "unstable: no working band", "rule": "SSOT 2.8"}
FX.append(fx("D11-F14", "Unstable state", "d11-governor", hart(1500), e14, "d11:L71 to L73"))


def responses(lines, speeds_from_label=True):
    out = []
    for n in lines:
        state, r = state_line(n)
        m = re.search(r"\((" + NUM + r") rev/min\)", LINES[n - 1]) or re.search(r"(" + NUM + r") rev/min", LINES[n - 1])
        rpm = num(m.group(1))
        out.append({"speedRevPerMin": rpm, "speedRadPerS": float(ref.f(rpm * RPM)), "state": w(state, n),
                    "newRadiusM": q((r, n), "m", 0.12)})
    return out


FX.append(fx("D11-F15", "Isochronous response states", "d11-sleeve-response", hart(S1iso, currentRadiusM=0.12),
             valid(cases=responses((82, 83, 84)), equilibriumRadiusAtIsoSpeed=w("underdetermined", 82)),
             "d11:L82 to L84"))
FX.append(fx("D11-F16", "Unstable response states", "d11-sleeve-response", hart(1500, currentRadiusM=0.12),
             valid(cases=responses((85, 86, 87))), "d11:L85 to L87"))
FX.append(fx("D11-F17", "Stable response; inverse against bisection", "d11-sleeve-response",
             hart(1000, currentRadiusM=0.12), valid(cases=responses(range(88, 94))), "d11:L88 to L93"))
FX.append(fx("D11-F18", "Friction changes the class", "d11-governor", hart(S1iso, sleeveFrictionN=10),
             valid(C=q(take(95, "C"), "N", 1284.3), CplusF=q(take(95, "C + F ="), "N"),
                   CminusF=q(take(95, "C - F ="), "N"), riseClass=w("unstable", 95), fallClass=w("stable", 95),
                   riseSpeeds_100_140=q(([take(259, "rises at")[0], take(259, "(100 mm),")[0]], 259), "rev/min"),
                   fallSpeeds_100_140=q(([take(259, "falls at")[0], take(259, "(100 mm),", occ=2)[0]], 259),
                                        "rev/min")),
             "d11:L94, L95, L259"))

P001 = {"governorType": "porter", "ballMassKg": 2.5, "sleeveMassKg": 20, "armLengthM": 0.3,
        "radiusLowM": 0.18, "radiusHighM": 0.22, "sleeveFrictionN": 0}
FX.append(fx("D11-F19", "Worked case P001", "d11-governor", P001,
             valid(low={"heightM": q(take(98, "h"), "m", 0.3), **speed(98, "speed")},
                   high={"heightM": q(take(101, "h"), "m", 0.3), **speed(101, "speed")},
                   sleeveLiftM=q(take(104, "lift"), "m", 0.3), speedRange=q(take(104, "range"), "rev/min"),
                   speedMean=q(take(104, "mean"), "rev/min"), sensitiveness=q(take(104, "sensitiveness"), "1"),
                   wattSpeedAtLow=q(take(100, "rad/s ="), "rev/min")),
             "d11:L98 to L105"))
FX.append(fx("D11-F20", "Worked case P002", "d11-governor", {**P001, "sleeveFrictionN": 30},
             valid(at_0_18=friction_case(108), at_0_22=friction_case(114)), "d11:L108 to L119"))
FX.append(fx("D11-F21", "Worked case P003, new", "d11-hartnell-design",
             {"ballMassKg": 2.5, "sleeveMassKg": 6, "ballArmM": 0.15, "sleeveArmM": 0.1,
              "radiusLowM": 0.12, "speedLowRadPerS": float(ref.f(280 * RPM)),
              "radiusHighM": 0.15, "speedHighRadPerS": float(ref.f(300 * RPM)), "fulcrumRadiusM": 0.135},
             valid(springForceLowN=q(take(123, "spring forces"), "N"),
                   springForceHighN=q(take(123, "N and"), "N"), liftM=q(take(123, "lift"), "m", 0.15),
                   springStiffnessNPerM=q(take(123, "stiffness"), "N/m"),
                   speedAt0_135=q(take(124, "0.135 m"), "rev/min"),
                   isochronousSpringForceN=q(take(124, "for this spring"), "N"),
                   designClass=w("stable", 124)),
             "d11:L122 to L125"))
FX.append(fx("D11-F22", "Practice case P004; Watt inverse by bisection", "d11-governor (inverse)",
             {"governorType": "watt", "armLengthM": 0.3,
              "speedsRadPerS": [float(ref.f(75 * RPM)), float(ref.f(80 * RPM))]},
             valid(at75={"heightM": q(take(128, "h"), "m", 0.3), "radiusM": q(take(128, "ball radius"), "m", 0.3)},
                   at80={"heightM": q(take(129, "h"), "m", 0.3), "radiusM": q(take(129, "ball radius"), "m", 0.3)},
                   riseM=q(take(130, "rise by"), "m", 0.3)),
             "d11:L128 to L130"))
FX.append(fx("D11-F23", "Practice case P005, new", "d11-governor",
             {"governorType": "porter", "ballMassKg": 4, "sleeveMassKg": 30, "armLengthM": 0.35,
              "queryRadiusM": 0.2, "sleeveFrictionN": 40},
             valid(heightM=q(take(135, ", h"), "m", 0.35), **{k: v for k, v in friction_case(135).items() if k != "status"},
                   closedShare=q(take(141, "half-sum:"), "1"),
                   slipTwiceRise=q(take(142, "no-friction speed:"), "rev/min")),
             "d11:L133 to L142"))
FX.append(fx("D11-F24", "Practice case P006", "d11-hartnell-design",
             {"ballMassKg": 1.8, "sleeveMassKg": 4, "ballArmM": 0.1, "sleeveArmM": 0.06,
              "radiusLowM": 0.09, "speedLowRadPerS": float(ref.f(300 * RPM)),
              "radiusHighM": 0.12, "speedHighRadPerS": float(ref.f(315 * RPM)), "fulcrumRadiusM": 0.105},
             valid(springForceLowN=q(take(145, "spring forces"), "N"),
                   springForceHighN=q(take(145, "N and"), "N"),
                   springStiffnessNPerM=q(take(145, "stiffness"), "N/m"), liftM=q(take(145, "lift"), "m", 0.12),
                   isochronousSpringForceN=q(take(145, "isochronous preload"), "N"),
                   designClass=w("stable", 145)),
             "d11:L145, L146"))
FX.append(fx("D11-F25", "Assessment answer P101", "d11-governor",
             {"governorType": "watt", "armLengthM": 0.2, "queryRadiusM": 0.12},
             valid(heightM=q(take(149, "h"), "m", 0.2), **speed(149, "m;"),
                   slipArmAsHeight=q(take(149, "slip h = L:"), "rev/min"),
                   slipRadiusAsHeight=q(take(149, "slip h = r:"), "rev/min")),
             "d11:L149"))
FX.append(fx("D11-F26", "Assessment answer P102", "d11-governor",
             {"governorType": "porter", "ballMassKg": 3, "sleeveMassKg": 25, "armLengthM": 0.25,
              "radiusLowM": 0.15, "radiusHighM": 0.18, "sleeveFrictionN": 0},
             valid(low=speed(150, "speed"), high=speed(152, "speed"),
                   speedRange=q(take(154, "range"), "rev/min"), speedMean=q(take(154, "mean"), "rev/min"),
                   sensitiveness=q(take(154, "sensitiveness"), "1"),
                   slipWattSpeeds=q(takes(154, "slip Watt speeds", 2), "rev/min")),
             "d11:L150 to L154"))
FX.append(fx("D11-F27", "Assessment answer P103", "d11-governor",
             {"governorType": "porter", "ballMassKg": 2, "sleeveMassKg": 18, "armLengthM": 0.3,
              "queryRadiusM": 0.2, "sleeveFrictionN": 25},
             friction_case(155), "d11:L155 to L160"))
FX.append(fx("D11-F28", "Assessment answer P104", "d11-governor",
             {"governorType": "hartnell", "ballMassKg": 1.5, "sleeveMassKg": 3, "ballArmM": 0.1,
              "sleeveArmM": 0.07, "fulcrumRadiusM": 0.1, "radiusLowM": 0.1, "radiusHighM": 0.12,
              "springStiffnessNPerM": 0, "springForceLowN": 600, "sleeveFrictionN": 15, "queryRadiusM": 0.1},
             valid(noFriction=q(take(162, "no friction"), "rev/min"), riseSpeed=q(take(162, "rises at"), "rev/min"),
                   fallSpeed=q(take(162, "falls at"), "rev/min"),
                   slipArmsInverted=q(take(163, "rises at"), "rev/min"),
                   slipLoadNotHalved=q(take(163, "not halved:"), "rev/min")),
             "d11:L161 to L163"))
FX.append(fx("D11-F29", "Assessment answer P105", "d11-hartnell-design",
             {"ballMassKg": 2, "sleeveMassKg": 8, "ballArmM": 0.12, "sleeveArmM": 0.09,
              "radiusLowM": 0.1, "speedLowRadPerS": float(ref.f(360 * RPM)),
              "radiusHighM": 0.13, "speedHighRadPerS": float(ref.f(380 * RPM))},
             valid(springForceLowN=q(take(165, "forces"), "N"), springForceHighN=q(take(165, "and"), "N"),
                   springStiffnessNPerM=q(take(165, "stiffness"), "N/m"), liftM=q(take(165, "lift"), "m", 0.12),
                   slipLiftAsRadius=q(take(165, "slip lift r2 - r1:"), "N/m")),
             "d11:L164, L165"))
cases = []
for n, S1, cls in ((167, 900, "stable"), (168, take(168, "preload")[0], "isochronous"), (169, 1200, "unstable")):
    cases.append({"springForceLowN": S1, "speed_0_09": q(take(n, "N:"), "rev/min"),
                  "speed_0_11": q(take(n, "0.090 m,"), "rev/min"), "stabilityClass": w(cls, n)})
FX.append(fx("D11-F30", "Assessment answer P106, classes", "d11-governor",
             {"governorType": "hartnell", "ballMassKg": 1.6, "sleeveMassKg": 4, "ballArmM": 0.1,
              "sleeveArmM": 0.08, "fulcrumRadiusM": 0.1, "radiusLowM": 0.09, "radiusHighM": 0.11,
              "springStiffnessNPerM": 15000, "sleeveFrictionN": 0},
             valid(isochronousSpringForceN=q(take(166, "isochronous preload"), "N"), cases=cases,
                   isochronousSpeed=q(take(263, "P106 isochronous speed"), "rev/min")),
             "d11:L166 to L169, L263"))
FX.append(fx("D11-F31", "Arms at their limits", "d11-governor",
             {"porter": porter(radiusHighM=0.25), "hartnell": hart(1000, radiusHighM=0.25)},
             {"porter": {"status": "infeasible", "code": "d11.arm-too-short", "line": "d11:L172"},
              "hartnell": {"status": "infeasible", "code": "d11.crank-too-short",
                           "crankRatio": q(take(173, "(r - rf)/a ="), "1")}},
             "d11:L172, L173"))
link = {"ballMassKg": 1.8, "sleeveMassKg": 4, "ballArmM": 0.1, "sleeveArmM": 0.06,
        "radiusLowM": 0.09, "radiusHighM": 0.12}
designs = []
for n, lo, hi, status, code, cls in (
        (174, 300, 250, "infeasible", "d11.design-stiffness-negative", None),
        (175, 300, 260, "valid", None, "unstable"),
        (176, 300, 300, "valid", None, "isochronous"),
        (257, 80, 100, "infeasible", "d11.design-spring-pulls", None)):
    d = {"speedsRevPerMin": [lo, hi], "speedsRadPerS": [float(ref.f(lo * RPM)), float(ref.f(hi * RPM))],
         "status": status}
    m2 = re.search(r"forces (" + NUM + r")(?: and |, )(" + NUM + ")", LINES[n - 1])
    forces = [num(m2.group(1)), num(m2.group(2))]
    d["springForcesN"] = q((forces, n), "N")
    if code:
        d["code"] = code
    if cls:
        d["designClass"] = w(cls, n)
    if n in (174, 175):
        d["springStiffnessNPerM"] = q(take(n, "stiffness"), "N/m")
    if n == 175:
        d["isochronousSpringForceN"] = q(take(n, "isochronous preload"), "N")
    designs.append(d)
FX.append(fx("D11-F32", "Design states", "d11-hartnell-design", link, {"cases": designs},
             "d11:L174 to L176, L257"))
FX.append(fx("D11-F33", "The A003 button must carry S1* exactly (finding 5.5-F17)", "d11-governor", hart(1284),
             valid(speed=q(takes(256, "S1*):", 3), "rev/min"), speedRange=q(take(256, "; range"), "rev/min", 450),
                   stabilityClass=w("stable", 256)), "d11:L256"))
chords = []
for n, name in ((179, "porter preset"), (180, "watt, arms 0.25 m"), (181, "hartnell 1000 N"),
                (182, "hartnell 1500 N")):
    chords.append({"case": name, "gapsAt_25_50_100": q(takes(n, "intervals:", 3), "rev/min")})
FX.append(fx("D11-F34", "Sampling rule", "drawing sampling (SSOT 2.11)", {"intervals": [25, 50, 100]},
             {"cases": chords}, "d11:L179 to L182"))
bad = [({"ballMassKg": 0}, "mass-not-positive"), ({"armLengthM": -0.25}, "length-not-positive"),
       ({"radiusLowM": 0.2, "radiusHighM": 0.15}, "travel-order"), ({"sleeveFrictionN": -1}, "value-negative"),
       ({"governorType": "proell"}, "not-valid"), ({"springStiffnessNPerM": 20000}, "not-valid"),
       ({"ballMassKg": "NaN"}, "not-valid"), ({"model": "d11-sleeve-response", "currentRadiusM": 0.21},
                                              "radius-outside-travel"),
       ({"model": "d11-sleeve-response", "speedRadPerS": -1}, "rate-negative")]
FX.append(fx("D11-F35", "Invalid single-field and cross-field inputs", "d11-governor and d11-sleeve-response",
             porter(), {"cases": [{"change": c, "status": "invalid-input", "code": "d11." + k} for c, k in bad],
                        "rule": "SSOT 2.3, 2.4, 2.9", "compare": "exact"}, "by rule (SSOT 2.3, 2.4, 2.9)"))
FX.append(fx("D11-F36", "Property: size of the idealisation of SSOT 2.7 (not a model output)",
             "reference route B only", hart(1000),
             {"cases": [{"radiusM": r, "speedWithBallWeight": q(take(n, "with", occ=2), "rev/min"),
                         "changePercent": q(take(n, "change"), "%", 1)}
                        for r, n in ((0.1, 75), (0.12, 76), (0.14, 77))]},
             "d11:L74 to L77"))

doc = {"topic": "D11", "ssot": "topics/D11-governors/SSOT.md revision 0.3",
       "generator": "topics/D11-governors/reference/make_fixtures.py",
       "referenceOutput": "topics/D11-governors/reference/d11_reference_output.txt (263 lines)",
       "units": "SI; rev/min only where a unit or a key says so; g = 9.80665 m/s2 except D11-F0",
       "tolerance": "|actual - expected| <= atol + rtol*|expected| per component (SSOT 5.1); atol = 1e-9 x the "
                    "case's natural scale; words, classes, states, statuses and codes exact",
       "status": "Phase B draft, 24 December 2026; not reviewed; T0 and all gates BLOCKED",
       "fixtures": FX}
text = json.dumps(doc, indent=1, ensure_ascii=True) + "\n"
ids = [x["id"] for x in FX]
assert ids == [f"D11-F{i}" for i in range(37)], ids
if "--check" in sys.argv:
    with open(JSON_FILE, encoding="ascii", newline="") as fh:
        same = fh.read() == text
    print("fixtures.json " + ("matches" if same else "DIFFERS from") + " a fresh generation")
    sys.exit(0 if same else 1)
with open(JSON_FILE, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print(f"wrote {os.path.relpath(JSON_FILE, HERE)}: {len(FX)} fixtures, {len(text.encode())} bytes")
