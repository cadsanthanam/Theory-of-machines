#!/usr/bin/env python3
"""D12: write draft/fixtures.json from the reference script (Phase B of docs/PARALLEL_AUTHORING.md).

Pure Python standard library. It runs d12_reference.main() in memory, stops unless that output is
line for line the committed d12_reference_output.txt, and then reads every expected value of the
fixtures D12-F0 to D12-F32 (SSOT section 5.1) from a named line of that output. No expected value is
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
import d12_reference as ref  # noqa: E402

OUT_FILE = os.path.join(HERE, "d12_reference_output.txt")
JSON_FILE = os.path.join(HERE, "..", "draft", "fixtures.json")
NUM = r"-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?"
RTOL = 1e-9
TENDENCY = {"bow (nose) rises": "pitch-up", "bow (nose) falls": "pitch-down",
            "bow (nose) swings to port (left)": "yaw-port",
            "bow (nose) swings to starboard (right)": "yaw-starboard",
            "no gyroscopic effect": "none"}

buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    ref.main()
LINES = buf.getvalue().splitlines()
with open(OUT_FILE, encoding="ascii", newline="") as fh:
    COMMITTED = fh.read().splitlines()
if LINES != COMMITTED:
    sys.exit("d12_reference.py no longer reproduces d12_reference_output.txt: no fixtures written")
LINES = [" ".join(t.split()) for t in LINES]   # runs of spaces read as one; line numbers unchanged


def num(s):
    v = float(s)
    return 0.0 if v == 0 else v


def take(n, label, kind="num", occ=1):
    """Value after the occ-th `label` on output line n (1-based): a number, a vector or a word."""
    text = LINES[n - 1]
    pos = -1
    for _ in range(occ):
        pos = text.index(label, pos + 1)
    rest = text[pos + len(label):]
    if kind == "vec":
        m = re.match(r"\s*[:=]?\s*\(([^()]*)\)", rest)
        val = [num(c) for c in m.group(1).split(",")]
    elif kind == "word":
        val = re.match(r"\s*[:=]?\s*([^\s;,:]+)", rest).group(1)
    else:
        val = num(re.match(r"\s*[:=]?\s*(" + NUM + ")", rest).group(1))
    return val, n


def find(lo, hi, label):
    for n in range(lo, hi + 1):
        if label in LINES[n - 1]:
            return n
    raise SystemExit(f"label {label!r} not found in output lines {lo} to {hi}")


def entry(pair, unit, scale=None, exact=False):
    val, n = pair
    e = {"value": val, "unit": unit, "line": f"d12:L{n}"}
    if exact:
        e["compare"] = "exact"
        return e
    if scale is None:  # the value's own size is its natural scale (a scalar, or |vector| = d, I w, ...)
        scale = math.sqrt(sum(c * c for c in val)) if isinstance(val, list) else abs(val)
    e["atol"] = float("%.6g" % (1e-9 * scale)) if scale else 1e-12
    e["rtol"] = RTOL
    return e


def word_entry(val, n, mapping=None):
    v = mapping[val] if mapping else val
    return {"value": v, "line": f"d12:L{n}", "compare": "exact"}


def axis_word(n, label):
    text = LINES[n - 1]
    rest = text[text.index(label) + len(label):].strip()
    return ("underdetermined" if rest.startswith("not defined") else rest.split()[0]), n


def vehicle(fid, purpose, inputs, lo, hi):
    """A rotor-in-a-vehicle block printed by show_vehicle(): read every printed output."""
    m, k, w, Om = inputs["m"], inputs["k"], inputs["omega"], inputs["Omega"]
    I = take(find(lo, hi, "I = m k^2"), "kg m2")
    Iw = I[0] * w
    cscale = Iw * (Om if Om > 0 else 1.0)
    out = {"I": entry(I, "kg m2", I[0])}
    nH = find(lo, hi, "H N m s (vector; size)")
    out["H"] = entry(take(nH, "(vector; size)", "vec"), "N m s", Iw)
    out["Omega"] = entry(take(find(lo, hi, "Omega rad/s (vector)"), "(vector)", "vec"), "rad/s", Om or 1.0)
    nb = find(lo, hi, "angle between H and Omega deg")
    if "not defined" in LINES[nb - 1]:
        out["beta"] = word_entry("underdetermined", nb)
    else:
        out["beta"] = entry(take(nb, "Omega deg"), "deg", 360)
    na = find(lo, hi, "active couple on rotor N m (vector)")
    out["M_active"] = entry(take(na, "(vector)", "vec"), "N m", cscale)
    out["M_active_axis"] = word_entry(*axis_word(na, "about"))
    nr = find(lo, hi, "reactive couple on frame N m (vector)")
    out["M_reactive"] = entry(take(nr, "(vector)", "vec"), "N m", cscale)
    out["M_reactive_axis"] = word_entry(*axis_word(nr, "about"))
    size = take(find(lo, hi, "size N m"), "size N m")
    out["size"] = entry(size, "N m", cscale)
    for n in range(lo, hi + 1):
        if LINES[n - 1].strip().startswith("direction not defined:"):
            out["reason"] = word_entry(LINES[n - 1].split("direction not defined:")[1].strip(), n)
    ne = find(lo, hi, "effect on the vehicle")
    eff = LINES[ne - 1].split("effect on the vehicle")[1].strip()
    out["tendency"] = word_entry(eff, ne, TENDENCY)
    if inputs.get("span") is not None:
        fscale = size[0] / inputs["span"] + 0.5 * m * ref.G0
        n1 = find(lo, hi, "couple pair M/s N")
        out["pair"] = entry((num(LINES[n1 - 1].split(";")[-1].strip()), n1), "N", fscale)
        out["weightShare"] = entry(take(find(lo, hi, "weight share per bearing N"), "bearing N"), "N", fscale)
        out["rotorOnFront"] = entry(take(find(lo, hi, "rotor on front bearing N (total)"), "(total)", "vec"), "N", fscale)
        out["rotorOnBack"] = entry(take(find(lo, hi, "rotor on back bearing N (total)"), "(total)", "vec"), "N", fscale)
        nd = find(lo, hi, "downward load on front / back N")
        out["downwardFront"] = entry(take(nd, "back N"), "N", fscale)
        out["downwardBack"] = entry(take(nd, "/", occ=2), "N", fscale)
    return {"id": fid, "purpose": purpose, "model": "d12-gyro-vehicle", "inputs": inputs,
            "expected": {"status": "valid", **out}, "source": f"d12:L{lo} to L{hi}"}


def veh_in(m, k, rpm, sense, Om, axis, span=None):
    d = {"m": m, "k": k, "omega": float(ref.f(rpm * ref.RPM)), "sense": sense, "Omega": Om, "axis": axis}
    if span is not None:
        d["span"] = span
    return d


def stand_case(fid, purpose, inputs, n_spin, n_H, n_T, extra=None):
    Om = take(n_H, "precession")
    out = {"Iomega": entry(take(n_H, "H N m s"), "N m s"),
           "Omega_z": entry(Om, "rad/s"),
           "Omega_rpm": entry(take(n_H, "about z ="), "rev/min"),
           "sense": word_entry(LINES[n_H - 1].split("rev/min, ")[1], n_H),
           "period": entry(take(n_T, "takes"), "s"),
           "ratio": entry(take(n_T, "Omega / w ="), "1")}
    out.update(extra or {})
    return {"id": fid, "purpose": purpose, "model": "d12-precessing-wheel", "inputs": inputs,
            "expected": {"status": "valid", **out},
            "source": f"d12:L6, L7, L{n_spin} to L{n_T}"}


WHEEL = {"m": 1.2, "k": float(ref.f(0.060 / math.sqrt(2.0))), "d": 0.1, "sense": 1}
FX = []

# D12-F0 starter hand-check
FX.append(vehicle("D12-F0", "Starter hand-check kept; executed 22 December 2026, correct",
                  veh_in(2, 1, 30 / math.pi, 1, 3, "+z"), 34, 42))
FX[-1]["expected"]["routeB_active"] = entry(take(329, "route B", "vec"), "N m")
FX[-1]["expected"]["handCheck"] = word_entry(LINES[329].strip().lstrip("-> "), 330)

# D12-F1 to F5: wheel on a stand
I_w = take(6, "I =")
F1 = stand_case("D12-F1", "Ordinary nominal case, query", {**WHEEL, "omega": float(ref.f(3000 * ref.RPM))}, 11, 12, 13)
F1["expected"]["I"] = entry(I_w, "kg m2", I_w[0])
F1["expected"]["weightCouple"] = entry(take(7, "about +y N m"), "N m")
q = {}
T1 = take(13, "takes")[0]
for n, tag in ((21, "0"), (22, "T/4"), (23, "T/2"), (24, "T")):
    t = take(n, f"t = {tag} t =") if tag != "0" else (0.0, n)
    q[tag] = {"t": entry(t, "s", T1), "psi": entry(take(n, "psi ="), "rad", 2 * math.pi),
              "centre": entry(take(n, "centre", "vec"), "m"),
              "H": entry(take(n, "; H", "vec"), "N m s"),
              "weightCouple": entry(take(n, "weight couple", "vec"), "N m")}
q["10"] = {"psi": entry(take(25, "psi ="), "rad", 2 * math.pi)}
q["60"] = {"psi": entry(take(26, "psi ="), "rad", 2 * math.pi),
           "psiAfterWholeTurns": entry(take(26, "rad ="), "deg")}
F1["queries"] = q
F1["source"] += ", L20 to L26"
FX.append(F1)
FX.append(stand_case("D12-F2", "Activity spin", {**WHEEL, "omega": float(ref.f(6000 * ref.RPM))}, 14, 15, 16))
F3 = stand_case("D12-F3", "Activity spin; property: Omega proportional to 1/omega",
                {**WHEEL, "omega": float(ref.f(1500 * ref.RPM))}, 8, 9, 10)
F3["expected"]["ratio1500to3000"] = entry(take(17, "1500/3000 precession"), "1")
F3["expected"]["ratio6000to3000"] = entry(take(17, "6000/3000"), "1")
F3["source"] += ", L17"
FX.append(F3)
FX.append({"id": "D12-F4", "purpose": "Reversal on the stand", "model": "d12-precessing-wheel",
           "inputs": {**WHEEL, "omega": float(ref.f(3000 * ref.RPM)), "sense": -1},
           "expected": {"status": "valid", "Omega_z": entry(take(18, "precession"), "rad/s"),
                        "sense": word_entry(LINES[17].split("rad/s, ")[1], 18)},
           "source": "d12:L18"})
FX.append({"id": "D12-F5", "purpose": "No spin", "model": "d12-precessing-wheel",
           "inputs": {**WHEEL, "omega": 0.0},
           "expected": {"status": word_entry(take(19, "status", "word")[0], 19),
                        "code": {"value": "d12.wheel-no-spin", "rule": "SSOT 2.9", "compare": "exact"}},
           "source": "d12:L19"})

# D12-F6 to F16: the ship
SHIP = dict(m=1800, k=0.35, rpm=3600, span=1.5)


def ship(fid, purpose, sense, Om, axis, lo, hi, rpm=3600):
    return vehicle(fid, purpose, veh_in(1800, 0.35, rpm, sense, Om, axis, 1.5), lo, hi)


F6 = ship("D12-F6", "Worked case P001; nominal", 1, 0.05, "+z", 63, 79)
F6["expected"]["notInModel"] = word_entry(LINES[78].split("not in the model:")[1].strip(), 79)
FX.append(F6)
FX.append(ship("D12-F7", "Reversal of the turn (A002 starboard)", 1, 0.05, "-z", 80, 94))
FX.append(ship("D12-F8", "Reversal of the spin (A003)", -1, 0.05, "+z", 95, 109))
FX.append(ship("D12-F9", "Double reversal", -1, 0.05, "-z", 110, 124))
FX.append(ship("D12-F10", "Zero precession boundary", 1, 0.0, "+z", 125, 140))
FX.append(vehicle("D12-F11", "Parallel boundary", veh_in(2, 1, 30 / math.pi, 1, 3, "+x"), 43, 52))
FX.append(vehicle("D12-F12", "Antiparallel boundary", veh_in(2, 1, 30 / math.pi, 1, 3, "-x"), 53, 62))
FX.append(ship("D12-F13", "Rolling (parallel) with bearings", 1, 0.05, "+x", 141, 156))
FX.append(ship("D12-F14", "Zero spin boundary", 1, 0.05, "+z", 157, 172, rpm=0))
FX.append(ship("D12-F15", "Practice case P004; sideways bearing forces", 1, 0.03, "-y", 173, 187))
FX.append(ship("D12-F16", "Pitch reversal", 1, 0.03, "+y", 188, 202))

# D12-F17 to F20: solved problems not above
FX.append(vehicle("D12-F17", "Worked case P002", veh_in(40, 0.25, 2400, 1, 0.4, "-z"), 205, 214))
k18 = take(386, "R/sqrt 2:")[0]
FX.append(vehicle("D12-F18", "Practice case P005; a bearing pulled up",
                  {"m": 5, "k": k18, "omega": float(ref.f(1500 * ref.RPM)), "sense": 1,
                   "Omega": float(ref.f(math.pi)), "axis": "+z", "span": 0.3}, 215, 230))
FX[-1]["source"] += ", L386"
FX.append({"id": "D12-F19", "purpose": "Worked case P003, new", "model": "d12-precessing-wheel",
           "inputs": {"m": 2.2, "k": 0.3, "d": 0.18, "omega": float(ref.f(240 * ref.RPM)), "sense": 1},
           "expected": {"status": "valid", "I": entry(take(232, "I"), "kg m2"),
                        "Iomega": entry(take(232, "; H"), "N m s"),
                        "weightCouple": entry(take(232, "weight couple"), "N m"),
                        "Omega_z": entry(take(233, "precession"), "rad/s"),
                        "Omega_rpm": entry(take(233, "rad/s ="), "rev/min"),
                        "sense": word_entry(LINES[232].split("rev/min, ")[1].split(";")[0], 233),
                        "period": entry(take(233, "one turn"), "s"),
                        "ratio": entry(take(389, "Omega/w ="), "1"),
                        "slipSpinInRpm_Omega": entry(take(235, "Omega ="), "rad/s")},
           "source": "d12:L231 to L235, L389"})
FX.append({"id": "D12-F20", "purpose": "Practice case P006, new; inverse use", "model": "d12-precessing-wheel",
           "inputs": {"m": 0.15, "k": 0.025, "d": 0.04, "Omega_z": take(237, "Omega")[0] * -1, "sense": -1},
           "expected": {"status": "valid", "I": entry(take(237, "I"), "kg m2"),
                        "weightCouple": entry(take(237, "weight couple"), "N m"),
                        "omega": entry(take(238, "(I Omega) ="), "rad/s"),
                        "omega_rpm": entry(take(238, "rad/s ="), "rev/min"),
                        "Iomega": entry(take(238, "; H"), "N m s"),
                        "checkOmega_z": entry(take(239, "precession"), "rad/s"),
                        "ratio": entry(take(390, "Omega/w ="), "1"),
                        "slipRevPerSecondAsRadPerSecond_rpm": entry(take(241, "spin"), "rev/min")},
           "source": "d12:L236 to L241, L390"})

# D12-F21 to F26: assessment items
FX.append({"id": "D12-F21", "purpose": "Assessment answer P101", "model": "d12-gyro-vehicle",
           "inputs": veh_in(600, 0.25, 1500, 1, 0.02, "+z"),
           "expected": {"status": "valid", "I": entry(take(245, "I"), "kg m2"),
                        "Iomega": entry(take(245, "; H"), "N m s"),
                        "size": entry(take(245, "couple"), "N m"),
                        "slipNotConverted": entry(take(246, "not converted"), "N m"),
                        "slipNoSquare": entry(take(246, "(no square)"), "N m")},
           "source": "d12:L244 to L246"})
F22w = {"m": 2.5, "k": 0.12, "d": 0.15, "sense": 1}
FX.append({"id": "D12-F22", "purpose": "Assessment answer P102", "model": "d12-precessing-wheel",
           "inputs": {**F22w, "omega": [take(387, "1200 rev/min =")[0], take(387, "600 rev/min =", occ=1)[0]]},
           "expected": {"status": "valid", "weightCouple": entry(take(248, "weight couple"), "N m"),
                        "Omega_z_1200": entry(take(248, "precession"), "rad/s"),
                        "Omega_rpm_1200": entry(take(248, "rad/s ="), "rev/min"),
                        "Omega_z_600": entry(take(249, "rev/min:"), "rad/s"),
                        "Omega_rpm_600": entry(take(249, "rad/s ="), "rev/min"),
                        "ratio_1200": entry(take(391, "rev/min:"), "1"),
                        "ratio_600": entry(take(392, "rev/min:"), "1"),
                        "slipRadAsRpm": entry(take(250, "as rev/min"), "rev/min"),
                        "slipHalved": entry(take(250, "instead of doubled"), "rev/min"),
                        "slipInverted": entry(take(250, "(m g d)"), "rad/s")},
           "source": "d12:L247 to L250, L387, L391, L392"})
p104 = {}
for n, key, sense, axis in ((254, "asGiven", 1, "+z"), (255, "spinReversed", -1, "+z"),
                            (256, "turnReversed", 1, "-z"), (257, "bothReversed", -1, "-z")):
    p104[key] = {"inputs": {"sense": sense, "axis": axis},
                 "M_active_axis": word_entry(take(n, "active about", "word")[0], n)}
FX.append({"id": "D12-F23", "purpose": "Assessment answers P103 and P104, directions", "model": "d12-gyro-vehicle",
           "inputs": {"P103": {"m": 1, "k": 1, "omega": 40, "sense": 1, "Omega": 0.5, "axis": "+y"},
                      "P104": {"m": 1, "k": 1, "omega": 1, "Omega": 1}},
           "expected": {"status": "valid",
                        "P103": {"M_active": entry(take(252, "active", "vec"), "N m"),
                                 "M_active_axis": word_entry(take(252, "about", "word")[0], 252),
                                 "M_reactive_axis": word_entry(take(252, "reactive about", "word")[0], 252),
                                 "size": entry(take(252, "size"), "N m")},
                        "P104": p104},
           "source": "d12:L251 to L257"})
FX.append({"id": "D12-F24", "purpose": "Assessment answers P105 and P106, tendency", "model": "d12-gyro-vehicle",
           "inputs": {"P105": {"sense": -1, "axis": "-z"}, "P106": {"sense": 1, "axis": "-y"},
                      "note": "any positive sizes"},
           "expected": {"status": "valid",
                        "P105": word_entry(LINES[257].split(": ")[-1], 258, TENDENCY),
                        "P106": word_entry(LINES[258].split(": ")[-1], 259, TENDENCY)},
           "source": "d12:L258, L259"})
F25 = vehicle("D12-F25", "Assessment answer P107", veh_in(250, 0.2, 3000, 1, 0.04, "+z", 0.8), 260, 275)
F25["expected"]["slipSwapped"] = {"front": entry(take(275, "swapped"), "N"),
                                  "back": entry(take(275, "/", occ=1), "N")}
F25["expected"]["slipHalfSpan"] = {"pair": entry(take(399, "M/(s/2) ="), "N"),
                                   "front": entry(take(399, "loads front"), "N"),
                                   "back": entry(take(399, "back"), "N")}
F25["expected"]["loadsAddToWeight"] = entry(take(400, "to the weight"), "N")
F25["source"] += ", L388, L399, L400"
FX.append(F25)
F26 = vehicle("D12-F26", "Assessment answer P108, sideways", veh_in(24, 0.25, 6000, 1, 0.1, "-y", 0.5), 276, 291)
F26["expected"]["slipVertical"] = entry(take(291, "vertical (the turning-ship habit):"), "N")
F26["source"] += ", L388"
FX.append(F26)

# D12-F27 query domain and sampling
FX.append({"id": "D12-F27", "purpose": "Query domain and sampling", "model": "d12-precessing-wheel",
           "inputs": {**WHEEL, "omega": float(ref.f(3000 * ref.RPM)), "queries": [-0.01, 60, 60.001]},
           "expected": {"t_-0.01": {"status": "unsupported", "code": "d12.time-out-of-range", "rule": "SSOT 2.9, 2.11"},
                        "t_60.001": {"status": "unsupported", "code": "d12.time-out-of-range", "rule": "SSOT 2.9, 2.11"},
                        "t_60": {"status": "valid", "psi": entry(take(26, "psi ="), "rad", 2 * math.pi),
                                 "psiAfterWholeTurns": entry(take(26, "rad ="), "deg")},
                        "gridIntervals": entry(take(27, "one turn in"), "1", exact=True),
                        "step3000": entry(take(27, "step"), "s"),
                        "step1500": entry(take(27, "at 3000 rev/min;"), "s"),
                        "step6000": entry(take(27, "at 1500;"), "s")},
           "source": "d12:L26, L27; rule SSOT 2.9, 2.11"})

# D12-F28 direction table
rows = []
for n in range(294, 306):
    t = LINES[n - 1]
    sp = take(n, "spin", "word")[0]
    om = take(n, "Omega", "word")[0]
    eff = t.split("reactive")[1].split(None, 1)[1].split("M.H")[0].strip()
    rows.append({"sense": 1 if sp == "+x" else -1, "axis": om,
                 "M_active_axis": take(n, "active", "word")[0].replace("none", "underdetermined"),
                 "M_reactive_axis": take(n, "reactive", "word")[0].replace("none", "underdetermined"),
                 "tendency": TENDENCY[eff], "perpendicular": t.rstrip().endswith("M.H + M.Omega = 0"), "line": f"d12:L{n}"})
FX.append({"id": "D12-F28", "purpose": "Property: direction table, reversal symmetry, perpendicularity",
           "model": "d12-gyro-vehicle", "inputs": {"m": 1, "k": 1, "omega": 1, "Omega": 1},
           "expected": {"rows": rows, "compare": "exact"}, "source": "d12:L294 to L305"})

# D12-F29 route C (reference check only)
FX.append({"id": "D12-F29", "purpose": "Property: the exactness claim of SSOT 2.6 and 2.7 (a reference check, not a model output)",
           "model": "reference route C only",
           "inputs": {"rotor": "D12-F6", "transverseInertia": [0, 132.3, 441], "cases": ["+z", "-z", "+x", "pitch at fastest rate"]},
           "expected": {"steadyTurnRelativeDisagreement": {"value": take(382, "(route C against route A)")[0], "line": "d12:L382", "compare": "at most 1e-9"},
                        "fastestPitchRelativeDisagreement": {"value": take(383, "fastest pitch")[0], "line": "d12:L383", "compare": "at most 1e-9"}},
           "source": "d12:L308 to L321, L382, L383"})

# D12-F30 helper
hel = []
for n, v, R in ((324, 12, 240), (325, 60, 150), (326, 200, 2000)):
    O = take(n, "Omega")
    hel.append({"inputs": {"v": v, "R": R}, "Omega": entry(O, "rad/s"),
                "circleTime": entry(take(n, "circle in"), "s")})
FX.append({"id": "D12-F30", "purpose": "Helper", "model": "d12-turn-rate",
           "expected": {"cases": hel,
                        "invalid": [{"inputs": {"v": 12, "R": 0}, "status": "invalid-input", "code": "d12.length-not-positive"},
                                    {"inputs": {"v": -1, "R": 240}, "status": "invalid-input", "code": "d12.rate-negative"}],
                        "invalidRule": "SSOT 2.9"},
           "source": "d12:L324 to L326; rule SSOT 2.9"})

# D12-F31 invalid vehicle inputs (by rule; nothing printed)
base = veh_in(1800, 0.35, 3600, 1, 0.05, "+z", 1.5)
bad = [("m", 0, "mass-not-positive"), ("k", -0.1, "length-not-positive"), ("omega", -1, "rate-negative"),
       ("Omega", -0.05, "rate-negative"), ("span", 0, "length-not-positive"), ("axis", "+w", "axis-not-supported"),
       ("sense", 0, "axis-not-supported"), ("omega", "NaN", "not-valid"), ("c", 1, "not-valid"),
       ("m", 60000, "out-of-range")]
FX.append({"id": "D12-F31", "purpose": "Invalid vehicle inputs", "model": "d12-gyro-vehicle", "inputs": base,
           "expected": {"cases": [{"change": {key: val}, "status": "invalid-input", "code": "d12." + code}
                                  for key, val, code in bad], "rule": "SSOT 2.3, 2.9", "compare": "exact"},
           "source": "by rule (SSOT 2.3, 2.9)"})

# D12-F32 invalid and cross-field wheel inputs
slow = []
for n in range(394, 398):
    w = take(n, "w =")[0]
    st = LINES[n - 1].rstrip().split("; ")[-1]
    c = {"omega": w, "ratio": entry(take(n, "Omega/w ="), "1"), "status": st, "line": f"d12:L{n}"}
    if st == "unsupported":
        c["code"] = "d12.wheel-spin-too-slow"
    slow.append(c)
FX.append({"id": "D12-F32", "purpose": "Invalid and cross-field wheel inputs", "model": "d12-precessing-wheel",
           "inputs": {**WHEEL, "omega": float(ref.f(3000 * ref.RPM))},
           "expected": {"d_0": {"status": "invalid-input", "code": "d12.length-not-positive", "rule": "SSOT 2.4, 2.9"},
                        "m_0": {"status": "invalid-input", "code": "d12.mass-not-positive", "rule": "SSOT 2.4, 2.9"},
                        "slowSpins": slow,
                        "slowestSupported": entry(take(398, "0.05 I)) ="), "rad/s"),
                        "slowestSupported_rpm": entry(take(398, "rad/s ="), "rev/min")},
           "source": "by rule (SSOT 2.4, 2.9); ratios d12:L393 to L398"})

doc = {"topic": "D12", "ssot": "topics/D12-gyroscopic-effects/SSOT.md revision 0.3",
       "generator": "topics/D12-gyroscopic-effects/reference/make_fixtures.py",
       "referenceOutput": "topics/D12-gyroscopic-effects/reference/d12_reference_output.txt (400 lines)",
       "units": "SI; rev/min and degrees only where a unit says so",
       "tolerance": "|actual - expected| <= atol + rtol*|expected| per component (SSOT 5.1); atol = 1e-9 x the "
                    "case's natural scale, 1e-12 where that scale is zero; words, statuses and codes exact",
       "status": "Phase B draft, 24 December 2026; not reviewed; T0 and all gates BLOCKED",
       "fixtures": FX}
text = json.dumps(doc, indent=1, ensure_ascii=True) + "\n"
ids = [x["id"] for x in FX]
assert ids == [f"D12-F{i}" for i in range(33)], ids
if "--check" in sys.argv:
    with open(JSON_FILE, encoding="ascii", newline="") as fh:
        same = fh.read() == text
    print("fixtures.json " + ("matches" if same else "DIFFERS from") + " a fresh generation")
    sys.exit(0 if same else 1)
with open(JSON_FILE, "w", encoding="ascii", newline="\n") as fh:
    fh.write(text)
print(f"wrote {os.path.relpath(JSON_FILE, HERE)}: {len(FX)} fixtures, {len(text.encode())} bytes")
