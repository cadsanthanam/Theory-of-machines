#!/usr/bin/env python3
"""Write ../draft/fixtures.json: the fixtures F02-F0 to F02-F35 of SSOT 5.1 as pure data.

Standard library only. Every expected number is computed by route A of the topic's own reference
module f02_reference.py (imported from this folder), and every one is looked up in the committed
output f02_reference_output.txt: "source" names the line on which its full-precision string (%.15g)
appears; an angle in radians may be printed in degrees, a length in metres in millimetres. A value
that is not printed there stops the script. Rule-based cases (invalid inputs, query domain) carry
"rule (SSOT ...)".

Run from this folder:  py -3.11 -B make_fixtures.py
A second run writes a byte-identical file (json.dumps, indent 2, ensure_ascii False, final newline,
fixed key order; floats as Python repr).
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import f02_reference as R  # noqa: E402

DEG, F, PI, TWO_PI = R.DEG, R.F, math.pi, R.TWO_PI
with open(os.path.join(HERE, "f02_reference_output.txt"), encoding="utf-8") as fh:
    OUT = fh.read().split("\n")
with open(os.path.join(HERE, "..", "..", "F01-friction-inclined-plane", "reference",
                       "f01_reference_output.txt"), encoding="utf-8") as fh:
    F01_OUT = fh.read().split("\n")


def _hit(line, tok):
    i = line.find(tok)
    while i >= 0:
        before = line[i - 1] if i > 0 else " "
        after = line[i + len(tok)] if i + len(tok) < len(line) else " "
        next2 = line[i + len(tok) + 1] if i + len(tok) + 1 < len(line) else " "
        ok_before = not before.isdigit() and before != "." and (before != "-" or tok.startswith("-"))
        ok_after = not (after.isdigit() or after == "e" or (after == "." and next2.isdigit()))
        if ok_before and ok_after:
            return True
        i = line.find(tok, i + 1)
    return False


# the words that stand before a quantity on the output lines; tried first, so that a short value such
# as a lead of 6 mm is not taken from the pitch of 6 mm printed on the same or an earlier line
WORDS = {"meanDiameterM": ("mean dia ",), "coreDiameterM": ("core dia ",), "leadM": ("lead ",),
         "unwrappedBaseM": ("base of ", "base "), "unwrappedSlopeLengthM": ("(",),
         "leadAngleRad": ("lead angle ", "slope "), "frictionAngleRad": ("friction angle ",),
         "threadTorqueRaiseNm": ("thread torque to raise ", "raise "), "threadForceRaiseN": ("thread force at the mean radius ",),
         "threadTorqueLowerNm": ("thread torque to lower (lowering sense) ", "lower (lowering sense) "),
         "threadEfficiency": ("thread efficiency ",), "collarTorqueNm": ("collar torque ",),
         "totalTorqueRaiseNm": ("total to raise ",), "totalTorqueLowerNm": ("total to lower (lowering sense) ",),
         "overallEfficiency": ("overall efficiency ",),
         "handleForceRaiseN": ("force on the end of the handle: raise ", "(thread only): raise "),
         "handleForceLowerN": ("lower (lowering sense) ",), "appliedTorqueNm": ("applied torque ",),
         "bestEfficiency": ("best thread efficiency ",), "bestLeadAngleRad": ("at a lead angle of ",),
         "efficiencyAtHoldingEdge": ("friction angle) ",)}


def src(value, rng, unit=None, key=None):
    """'f02:Ln' for the first line of the range (1-based, inclusive) that prints the value."""
    toks = [F(value)]
    if unit == "rad":
        toks.append(F(value / DEG))
    if unit == "m":
        toks.append(F(value * 1e3))
    worded = [w + t for w in WORDS.get(key, ()) for t in toks]
    for tries in (worded, toks):
        for i in range(rng[0] - 1, rng[1]):
            if any(_hit(OUT[i], t) for t in tries):
                return "f02:L%d" % (i + 1)
    raise SystemExit("make_fixtures: value %r not printed in the reference output (range %r)" % (value, rng))


def line_with(text, rng):
    for i in range(rng[0] - 1, rng[1]):
        if text in OUT[i]:
            return "f02:L%d" % (i + 1)
    raise SystemExit("make_fixtures: text %r not in the reference output (range %r)" % (text, rng))


UNITS = {"meanDiameterM": "m", "coreDiameterM": "m", "leadM": "m", "unwrappedBaseM": "m",
         "unwrappedSlopeLengthM": "m", "leadAngleRad": "rad", "frictionAngleRad": "rad",
         "threadForceRaiseN": "N", "threadTorqueRaiseNm": "N.m", "threadTorqueLowerNm": "N.m",
         "threadEfficiency": "1", "collarTorqueNm": "N.m", "totalTorqueRaiseNm": "N.m",
         "totalTorqueLowerNm": "N.m", "overallEfficiency": "1", "handleForceRaiseN": "N",
         "handleForceLowerN": "N", "appliedTorqueNm": "N.m", "bestLeadAngleRad": "rad",
         "bestEfficiency": "1", "efficiencyAtHoldingEdge": "1"}
STATE_KEYS = ("threadState", "jackState")
ORDER = ("output", "atPsiRad", "status", "value", "unit", "atol", "rtol", "source", "code", "agreesWith")
PROP_ORDER = ("property", "value", "unit", "atol", "rtol", "source")


def tolerance_of(unit, d):
    """(atol, rtol) of SSOT 5.1 for a value in this unit, evaluated for the case with inputs d."""
    if unit == "N":
        atol = 1e-9 * d["loadN"]
    elif unit == "N.m":
        dm = d["meanDiameterM"] if "meanDiameterM" in d else d["outsideDiameterM"] - d["pitchM"] / 2.0
        atol = 1e-9 * d["loadN"] * dm / 2.0
    elif unit == "J":
        atol = 1e-9 * d["loadN"] * d["starts"] * d["pitchM"]
    elif unit == "mm":
        atol = 1e-9
    elif unit in ("m", "rad", "1"):
        atol = 1e-12
    else:
        raise SystemExit("make_fixtures: no tolerance for the unit %r" % unit)
    return atol, 1e-9


def with_tolerances(entry, d, order=ORDER):
    """Each numeric expected entry gets its own atol and rtol; strings and states get none."""
    v = entry.get("value")
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        entry = dict(entry)
        entry["atol"], entry["rtol"] = tolerance_of(entry["unit"], d)
    assert set(entry) <= set(order), sorted(entry)
    return {k: entry[k] for k in order if k in entry}


def inputs(W=8000.0, do=0.030, p=0.006, n=1, mu=0.15, muc=None, Rc=None, handle=0.4, op="let-go"):
    d = {"loadN": W, "outsideDiameterM": do, "pitchM": p, "starts": n, "muThread": mu,
         "collar": "none" if muc is None else "given"}
    if muc is not None:
        d["collarMu"] = muc
        d["collarFrictionRadiusM"] = Rc
    d["handleLengthM"] = handle
    d["operation"] = op
    return d


def collar(**kw):
    kw.setdefault("muc", 0.12)
    kw.setdefault("Rc", 0.020)
    return inputs(**kw)


def solve(d):
    o = R.a_jack(d["loadN"], d["outsideDiameterM"], d["pitchM"], d["starts"], d["muThread"],
                 d.get("collarMu"), d.get("collarFrictionRadiusM"), d["handleLengthM"])
    given = d["collar"] == "given"
    if d["operation"] == "raise":
        o["appliedTorqueNm"] = o["totalTorqueRaiseNm"] if given else o["threadTorqueRaiseNm"]
    elif d["operation"] == "lower":
        o["appliedTorqueNm"] = o["totalTorqueLowerNm"] if given else o["threadTorqueLowerNm"]
    else:
        o["appliedTorqueNm"] = 0.0
    return o


def case(label, d, keys, rng, lines=None, query=None, st=("valid", None)):
    """One run. keys: outputs of SSOT 2.5 to expect; rng: default output lines; lines: per-key lines."""
    o = solve(d)
    lines = lines or {}
    exp = []
    for k in keys:
        r = lines.get(k, rng)
        if k in STATE_KEYS:
            exp.append({"output": k, "value": o[k], "source": line_with(o[k], r)})
        elif k == "appliedTorqueNm" and d["operation"] == "let-go":
            exp.append({"output": k, "value": 0.0, "unit": "N.m", "source": "rule (SSOT 2.5)"})
        elif o[k] is None:
            if k.startswith("best"):
                exp.append({"output": k, "status": "unsupported", "code": "f02.no-best-angle",
                            "source": line_with("best efficiency: unsupported", r)})
            else:
                exp.append({"output": k, "status": "singular", "code": "f02.cannot-raise",
                            "source": line_with("singular", r)})
        else:
            exp.append({"output": k, "value": o[k] + 0.0, "unit": UNITS[k], "source": src(o[k], r, UNITS[k], k)})
    q = None
    if query:
        q = [psi for psi, _ in query]
        sense = 1.0 if d["operation"] == "raise" else -1.0
        for psi, r in query:
            s = sense * o["leadM"] * psi / TWO_PI
            vals = [("loadTravelM", s, "m"), ("workInJ", o["appliedTorqueNm"] * psi, "J"),
                    ("workOnLoadJ", d["loadN"] * s, "J"),
                    ("frictionWorkJ", o["appliedTorqueNm"] * psi - d["loadN"] * s, "J")]
            for name, v, unit in vals:
                v = v + 0.0
                # the Experiment section prints sizes ("load down"), the query section signed values
                where = src(v, r, unit)
                exp.append({"output": name, "atPsiRad": psi, "value": v, "unit": unit, "source": where})
    return {"label": label, "inputs": d, "query": q, "expected": exp,
            "expectedStatus": {"status": st[0], "code": st[1], "source": "rule (SSOT 2.6)"}}


def rule_case(label, d, code, field=None, status="invalid-input", source="rule (SSOT 2.2, 2.6)"):
    s = {"status": status, "code": code, "source": source}
    if field:
        s["field"] = field
    return {"label": label, "inputs": d, "query": None, "expected": [], "expectedStatus": s}


def fixture(fid, purpose, cases, **more):
    f = {"id": fid, "purpose": purpose}
    for c in cases:
        c["expected"] = [with_tolerances(e, c["inputs"]) for e in c["expected"]]
    base = cases[0]
    for k in ("inputs", "query", "expected", "expectedStatus"):
        f[k] = base[k]
    f["label"] = base["label"]
    if len(cases) > 1:
        f["variants"] = cases[1:]
    f.update(more)
    return f


def prop(name, value, rng, unit):
    return with_tolerances({"property": name, "value": value, "unit": unit, "source": src(value, rng)},
                           {"loadN": 8000.0}, PROP_ORDER)


GEO = ["meanDiameterM", "leadM", "leadAngleRad"]
TORQUES = ["threadTorqueRaiseNm", "threadTorqueLowerNm"]
COLLAR = ["collarTorqueNm", "totalTorqueRaiseNm", "totalTorqueLowerNm", "overallEfficiency", "jackState",
          "handleForceRaiseN", "handleForceLowerN"]
HANDLE = ["handleForceRaiseN", "handleForceLowerN"]

FX = []

# F0 starter hand-check
d0 = inputs(W=1000.0, do=0.04 + 0.001 * PI, p=0.002 * PI, mu=0.1)
FX.append(fixture("F02-F0", "Starter hand-check kept", [case(
    "W 1000 N, mean diameter 40 mm, tan(lead angle) 0.05", d0,
    ["meanDiameterM", "leadAngleRad", "threadState", "threadTorqueRaiseNm", "threadTorqueLowerNm", "threadEfficiency"],
    (195, 204))]))

# F1 preset
F1KEYS = ["meanDiameterM", "coreDiameterM", "leadM", "unwrappedBaseM", "unwrappedSlopeLengthM", "leadAngleRad",
          "frictionAngleRad", "threadState", "jackState", "threadForceRaiseN"] + TORQUES + ["threadEfficiency"] + HANDLE
FX.append(fixture("F02-F1", "Ordinary nominal case", [case(
    "preset jack, one start, thread only", inputs(), F1KEYS, (6, 14), lines={"jackState": (83, 84)})]))
FX[-1]["expected"][8]["source"] = "rule (SSOT 2.4: no collar, self-locking maps to holds)"
a1 = solve(inputs())
lam1p = a1["leadAngleRad"]
n_up = 8000.0 / (math.cos(lam1p) - 0.15 * math.sin(lam1p))
n_dn = 8000.0 / (math.cos(lam1p) + 0.15 * math.sin(lam1p))
FX[-1]["properties"] = [
    prop("level push on the thread when lowering, in the lowering sense", a1["threadTorqueLowerNm"] / 0.0135,
         (376, 376), "N"),
    prop("normal force on the thread, raising", n_up, (375, 375), "N"),
    prop("friction force on the thread, raising", 0.15 * n_up, (375, 375), "N"),
    prop("normal force on the thread, lowering", n_dn, (376, 376), "N"),
    prop("friction force on the thread, lowering", 0.15 * n_dn, (376, 376), "N")]

FX.append(fixture("F02-F2", "Collar addition", [case("preset jack with collar", collar(), COLLAR, (15, 25))]))
F3KEYS = ["leadM", "leadAngleRad", "threadState"] + TORQUES + ["threadEfficiency"]
FX.append(fixture("F02-F3", "Two starts, close to the holding edge", [case(
    "two starts, thread only", inputs(n=2), F3KEYS, (26, 34))]))
FX.append(fixture("F02-F4", "Collar, two starts", [case(
    "two starts with collar", collar(n=2), ["totalTorqueRaiseNm", "totalTorqueLowerNm", "overallEfficiency"] + HANDLE,
    (35, 45))]))

F5KEYS = ["leadM", "leadAngleRad", "threadState", "jackState"] + TORQUES + ["threadEfficiency"] + HANDLE
cs = []
for op in ("let-go", "raise", "lower"):
    keys = [k for k in F5KEYS if k != "jackState"] + ["appliedTorqueNm"]
    c = case("three starts, thread only, " + op, inputs(n=3, op=op), keys, (46, 54))
    c["expected"].insert(3, {"output": "jackState", "value": "runs-back",
                             "source": "rule (SSOT 2.4: no collar, overhauling maps to runs-back)"})
    cs.append(c)
FX.append(fixture("F02-F5", "Overhauling thread; signed lowering torque", cs))

FX.append(fixture("F02-F6", "Collar holds an overhauling thread", [case(
    "three starts with collar", collar(n=3),
    ["collarTorqueNm", "totalTorqueRaiseNm", "totalTorqueLowerNm", "threadState", "jackState",
     "overallEfficiency"] + HANDLE, (55, 65), lines={"threadState": (46, 54)})]))

FX[-1]["expected"][3]["source"] = line_with("overhauling", (55, 65))

BEST = ["bestLeadAngleRad", "bestEfficiency", "efficiencyAtHoldingEdge"]
FX.append(fixture("F02-F7", "Best efficiency; efficiency at the holding edge", [case(
    "preset coefficient 0.15 (any geometry)", inputs(), BEST, (66, 67))],
    properties=[prop("lead that puts the preset mean diameter 27 mm on the holding edge",
                     PI * 27.0 * 0.15, (85, 85), "mm")]))

FX.append(fixture("F02-F8", "Activity A001", [case(
    "%d start(s)" % n, inputs(n=n), ["leadM", "unwrappedBaseM", "leadAngleRad"], (70 + n, 70 + n)) for n in (1, 2, 3)]))

FX.append(fixture("F02-F9", "Activity A002, raising: work balance", [case(
    "preset, raise", inputs(op="raise"), ["appliedTorqueNm"], (285, 285),
    query=[(0.0, (286, 286)), (PI / 2.0, (76, 76)), (PI, (287, 287)), (TWO_PI, (288, 288))])]))
FX.append(fixture("F02-F10", "Activity A002, lowering", [case(
    "preset, lower", inputs(op="lower"), ["appliedTorqueNm"], (289, 289),
    query=[(0.0, (290, 290)), (PI, (291, 291)), (TWO_PI, (292, 292))])]))

cs = []
for given in (False, True):
    for n in (1, 2, 3):
        d = collar(n=n) if given else inputs(n=n)
        o = solve(d)
        key, rng = ("jackState", (84, 84)) if given else ("threadState", (83, 83))
        cs.append({"label": "%d start(s), %s" % (n, "with collar" if given else "thread only"), "inputs": d,
                   "query": None, "expected": [{"output": key, "value": o[key], "source": line_with(o[key], rng)}],
                   "expectedStatus": {"status": "valid", "code": None, "source": "rule (SSOT 2.6)"}})
FX.append(fixture("F02-F11", "Activity A003", cs))

PRACTICE = GEO + ["threadState"] + TORQUES + ["threadEfficiency"] + COLLAR
FX.append(fixture("F02-F12", "Practice case P004", [case(
    "P004", collar(W=25000.0, do=0.050, p=0.008, n=2, mu=0.12, muc=0.10, Rc=0.030, handle=0.6),
    ["frictionAngleRad"] + PRACTICE, (92, 103))]))
P5KEYS = ["meanDiameterM", "leadM", "leadAngleRad", "frictionAngleRad", "threadState"] + TORQUES + ["threadEfficiency"]
FX.append(fixture("F02-F13", "Practice case P005; outputs depend on mean diameter and lead only", [
    case("P005 as outside 50 mm, pitch 20 mm, one start", inputs(W=5000.0, do=0.050, p=0.020, mu=0.10), P5KEYS, (105, 112)),
    case("P005 as outside 45 mm, pitch 10 mm, two starts", inputs(W=5000.0, do=0.045, p=0.010, n=2, mu=0.10), P5KEYS,
         (113, 120))],
    properties=[{"property": "the two inputs give identical torques, lead angle, state and efficiency",
                 "source": "rule (SSOT 5.1)"}]))
FX.append(fixture("F02-F14", "Practice case P006", [case(
    "mu 0.10 (any geometry)", inputs(mu=0.10), BEST, (121, 123))]))
P7 = dict(W=4000.0, do=0.024, p=0.005, n=3, mu=0.12, handle=0.25)
p7t = case("P007, thread only", inputs(**P7), ["handleForceRaiseN", "handleForceLowerN"], (136, 144))
p7t["expected"].insert(0, {"output": "jackState", "value": "runs-back",
                           "source": "rule (SSOT 2.4: no collar, overhauling maps to runs-back)"})
FX.append(fixture("F02-F15", "Practice case P007", [
    case("P007 with collar", collar(muc=0.15, Rc=0.012, **P7), PRACTICE, (125, 135)), p7t]))

FX.append(fixture("F02-F16", "Assessment item P101", [case(
    "P101", inputs(W=1000.0, do=0.04, p=0.004, n=3, mu=0.1), GEO, (147, 149))]))
FX.append(fixture("F02-F17", "Assessment item P102", [case(
    "P102", inputs(W=1000.0, do=0.03125, p=0.0025, n=2, mu=0.1), GEO, (150, 153),
    lines={"leadM": (151, 151)})]))
FX.append(fixture("F02-F18", "Assessment item P103", [case(
    "P103", inputs(W=12000.0, do=0.039, p=0.006, mu=0.13),
    ["meanDiameterM", "leadAngleRad", "frictionAngleRad", "threadState"] + TORQUES + ["threadEfficiency"], (154, 163))]))
FX.append(fixture("F02-F19", "Assessment item P104", [case(
    "P104", collar(W=20000.0, do=0.044, p=0.008, mu=0.11, muc=0.14, Rc=0.025, handle=0.5),
    ["leadAngleRad"] + TORQUES + ["collarTorqueNm", "totalTorqueRaiseNm", "totalTorqueLowerNm"] + HANDLE
    + ["overallEfficiency"], (164, 176))]))
FX.append(fixture("F02-F20", "Assessment item P105", [case(
    "P105", inputs(W=6000.0, do=0.0355, p=0.007, n=2, mu=0.12),
    ["meanDiameterM", "leadM", "leadAngleRad", "threadState"] + TORQUES + ["threadEfficiency"], (177, 186)),
    case("P105 with collar", collar(W=6000.0, do=0.0355, p=0.007, n=2, mu=0.12, muc=0.10, Rc=0.020),
         ["collarTorqueNm", "totalTorqueRaiseNm", "totalTorqueLowerNm", "jackState", "overallEfficiency"],
         (417, 426))]))
FX.append(fixture("F02-F21", "Assessment item P106", [case(
    "mu 0.08 (any geometry)", inputs(mu=0.08), ["frictionAngleRad"] + BEST, (187, 190))]))

# F22, F23: the thread's holding edge
lam1 = R.geometry(0.030, 0.006, 1)[3]
mu_e = math.tan(lam1)
cs = [case("mu = tan(lead angle)", inputs(mu=mu_e),
           ["leadAngleRad", "frictionAngleRad", "threadState", "threadTorqueLowerNm", "threadTorqueRaiseNm",
            "threadEfficiency"], (206, 213)),
      case("the same, lower: no torque", inputs(mu=mu_e, op="lower"), ["appliedTorqueNm"], (213, 213))]
cs[0]["expected"].insert(3, {"output": "jackState", "value": "edge",
                             "source": "rule (SSOT 2.4: no collar, edge maps to edge)"})
FX.append(fixture("F02-F22", "Holding boundary of the thread", cs))
FX.append(fixture("F02-F23", "Both sides of the holding edge", [
    case("mu = tan(lead angle) - 1e-6", inputs(mu=mu_e - 1e-6), ["threadState", "threadTorqueLowerNm"], (215, 222)),
    case("mu = tan(lead angle) + 1e-6", inputs(mu=mu_e + 1e-6), ["threadState", "threadTorqueLowerNm"], (223, 230))]))
FX.append(fixture("F02-F24", "Smooth thread", [case(
    "mu = 0", inputs(mu=0.0),
    ["frictionAngleRad", "threadState"] + TORQUES + ["threadEfficiency", "bestLeadAngleRad", "bestEfficiency"],
    (232, 240))]))

S = dict(W=1000.0, do=0.007, p=0.005, n=4)
SKEYS = ["leadAngleRad", "frictionAngleRad", "threadForceRaiseN", "threadTorqueRaiseNm", "threadEfficiency",
         "handleForceRaiseN", "threadTorqueLowerNm"]
FX.append(fixture("F02-F25", "Singular raise", [
    case("mu 1.0, let go", inputs(mu=1.0, **S), SKEYS, (243, 248),
         lines={k: (247, 247) for k in ("threadForceRaiseN", "threadTorqueRaiseNm", "threadEfficiency",
                                        "handleForceRaiseN")}),
    case("mu 1.0, raise", inputs(mu=1.0, op="raise", **S), ["threadTorqueRaiseNm"], (247, 247),
         st=("singular", "f02.cannot-raise"))]))
FX.append(fixture("F02-F26", "Near the singular boundary, still valid", [case(
    "mu 0.6", inputs(mu=0.6, **S),
    ["leadAngleRad", "frictionAngleRad", "threadTorqueRaiseNm", "threadEfficiency", "threadTorqueLowerNm"],
    (249, 256))]))

f27 = rule_case("5 mm outside, 4.5 mm pitch, four starts", inputs(W=1000.0, do=0.005, p=0.0045, n=4, mu=0.1),
                "f02.lead-angle-too-steep")
f27["expectedStatus"]["source"] = line_with("> 60 deg -> invalid", (257, 258))
FX.append(fixture("F02-F27", "Lead-angle domain", [f27]))

Rc_edge = -R.a_jack(8000.0, 0.030, 0.006, 3, 0.15)["threadTorqueLowerNm"] / (0.12 * 8000.0)
c28 = case("three starts, collar radius set on the jack's holding edge", collar(n=3, Rc=Rc_edge),
           ["collarTorqueNm", "totalTorqueLowerNm", "jackState", "overallEfficiency"], (261, 271))
c28["expected"][2]["source"] = line_with("jack as a whole: edge", (261, 271))
FX.append(fixture("F02-F28", "Holding boundary of the jack", [c28],
                  properties=[prop("collar friction radius used", Rc_edge * 1e3, (260, 260), "mm")]))

lam_values = [(2.0, 276), (4.0, 277), (8.0, 278), (20.0, 279), (40.0, 280), (50.0, 281), (70.0, 282)]
series = []
for ld, ln in lam_values:
    lam = ld * DEG
    v = math.tan(lam) / math.tan(lam + math.atan(0.15))
    e = with_tolerances({"value": v, "unit": "1", "source": src(v, (ln, ln))}, {}, ORDER)
    series.append(dict([("leadAngleRad", lam)] + list(e.items())))
props = [
    {"property": "raising torque exceeds lowering torque (thread only) in every valid case", "source": line_with(
        "raise torque exceeds the lowering torque", (272, 272))},
    {"property": "friction work is never negative at any query", "source": "rule (SSOT 5.2)"},
    prop("largest efficiency of a thread that holds, sweep", 0.494742189790299, (274, 274), "1"),
    prop("largest overall efficiency of a jack on its holding edge, sweep", 0.499949998213355, (274, 274), "1"),
]
base = case("preset coefficient, best point", inputs(), ["bestLeadAngleRad", "bestEfficiency"], (66, 67))
GRID = {"muThread": "0.01 * k for k = 1 to 100",
        "leadAngleDeg": "89 * j / 400 for j = 1 to 399",
        "stop": "for each muThread, stop where lead angle + friction angle reaches 90 deg",
        "source": line_with("sweep grid of section 5", (432, 432))}
FX.append(fixture("F02-F29", "Properties", [base], sweep=series, sweepGrid=GRID, properties=props))


def q_case(label, d, entries):
    return {"label": label, "inputs": d, "query": [e["atPsiRad"] for e in entries], "expected": entries,
            "expectedStatus": {"status": "valid", "code": None, "source": "rule (SSOT 2.6)"}}


def q_bad(psi, code):
    return {"atPsiRad": psi, "status": "unsupported", "code": code, "source": "rule (SSOT 2.6, 2.8)"}


s_end = R.a_jack(8000.0, 0.030, 0.006, 1, 0.15)["leadM"]
FX.append(fixture("F02-F30", "Query domain", [
    q_case("preset, raise", inputs(op="raise"), [
        q_bad(-0.001, "f02.angle-out-of-range"),
        {"atPsiRad": TWO_PI, "status": "valid", "output": "loadTravelM", "value": s_end, "unit": "m",
         "source": src(s_end, (288, 288), "m")},
        q_bad(TWO_PI + 0.001, "f02.angle-out-of-range")]),
    q_case("preset, let go", inputs(), [q_bad(0.0, "f02.no-handle-motion")])]))

FX.append(fixture("F02-F31", "Cross-field constraint: pitch not smaller than the outside diameter",
                  [rule_case("p = d_o = 30 mm", inputs(p=0.03), "f02.pitch-too-large")]))

FX.append(fixture("F02-F32", "Single-field signs", [
    rule_case("W = 0", inputs(W=0.0), "f02.load-not-positive", "loadN"),
    rule_case("W = -1", inputs(W=-1.0), "f02.load-not-positive", "loadN"),
    rule_case("mu = -0.1", inputs(mu=-0.1), "f02.mu-negative", "muThread"),
    rule_case("collar mu_c = -0.1", collar(muc=-0.1), "f02.mu-negative", "collarMu")]))

FX.append(fixture("F02-F33", "Single-field domains", [
    rule_case("W = 1 000 001", inputs(W=1000001.0), "f02.out-of-range", "loadN"),
    rule_case("d_o = 0.21", inputs(do=0.21), "f02.out-of-range", "outsideDiameterM"),
    rule_case("p = 0.0004", inputs(p=0.0004), "f02.out-of-range", "pitchM"),
    rule_case("n = 5", inputs(n=5), "f02.out-of-range", "starts"),
    rule_case("mu = 1.01", inputs(mu=1.01), "f02.out-of-range", "muThread"),
    rule_case("handle = 0.04", inputs(handle=0.04), "f02.out-of-range", "handleLengthM"),
    rule_case("collar radius 0.0005", collar(Rc=0.0005), "f02.out-of-range", "collarFrictionRadiusM")]))


def without(d, key):
    return {k: v for k, v in d.items() if k != key}


none_with_mu = inputs()
none_with_mu["collarMu"] = 0.12
extra = inputs()
extra["mu"] = 0.15
FX.append(fixture("F02-F34", "Non-finite, missing and unknown keys; mode schema", [
    rule_case("W is not a number", inputs(W="NaN"), "f02.not-valid", "loadN"),
    rule_case("pitchM missing", without(inputs(), "pitchM"), "f02.not-valid", "pitchM"),
    rule_case("extra key mu", extra, "f02.not-valid", "mu"),
    rule_case("starts 1.5", inputs(n=1.5), "f02.not-valid", "starts"),
    rule_case("collar none with collarMu", none_with_mu, "f02.not-valid", "collarMu"),
    rule_case("collar given without its radius", without(collar(), "collarFrictionRadiusM"), "f02.not-valid",
              "collarFrictionRadiusM")]))

# F35: what F02 takes from F01's perWeight entry
W_R = 8000.0 * 0.027 / 2.0
STATE_F01 = {"self-locking": "held", "edge": "impending-down", "overhauling": "sliding-down"}
cs = []
for n in (1, 2, 3):
    lam = R.geometry(0.030, 0.006, n)[3]
    up, dn, st = R.a_per_unit(lam, 0.15)
    head = "%d start(s): alpha=" % n
    at = next(i + 1 for i, t in enumerate(OUT) if t.strip().startswith(head))
    r = (at, at)
    c = {"label": "%d start(s), lead angle as the slope, horizontal effort" % n,
         "inputs": {"slopeRad": lam, "muStatic": 0.15, "effortAngleRad": -lam, "loadN": 8000.0,
                    "meanDiameterM": 0.027}, "query": None,
         "expected": [
             {"output": "horizontalStartUpPerWeight", "value": up, "unit": "1", "source": src(up, r)},
             {"output": "horizontalLimitDownPerWeight", "value": dn, "unit": "1", "source": src(dn, r)},
             {"output": "noPushState", "value": STATE_F01[st], "source": "rule (SSOT 2.4: F02 state %s)" % st},
             {"output": "threadTorqueRaiseNm", "value": W_R * up, "unit": "N.m", "source": src(W_R * up, r)},
             {"output": "threadTorqueLowerNm", "value": -W_R * dn, "unit": "N.m", "source": src(-W_R * dn, r)}],
         "expectedStatus": {"status": "valid", "code": None, "source": "rule (SSOT 2.7)"}}
    if n == 1:
        for entry, token in ((c["expected"][0], "F_hu/W=" + F(up)), (c["expected"][1], "F_hd/W=" + F(dn))):
            line = next((i + 1 for i, t in enumerate(F01_OUT) if token in t), None)
            if line is None:
                raise SystemExit("make_fixtures: %s not in the F01 output" % token)
            entry["agreesWith"] = "f01:L%d" % line
    cs.append(c)
FX.append(fixture("F02-F35", "Consumption contract: F01's perWeight entry (SSOT 2.7)", cs))

DOC = {
    "topicId": "F02",
    "ssotRevision": "0.3",
    "generatedBy": "reference/make_fixtures.py",
    "referenceOutput": "reference/f02_reference_output.txt",
    "status": "draft; T0 BLOCKED; not approved",
    "conventions": {"inputs": "SI; the model's keys of SSOT 2.2 (F02-F35 uses the arguments of F01's perWeight, with loadN and meanDiameterM for the two torques)",
                    "signs": "raising torque in the raising sense; lowering torque in the lowering sense (negative = hold it back); load up positive",
                    "defaults": "W = 8000 N, outside 30 mm, pitch 6 mm, one start, mu 0.15, no collar, handle 0.4 m, let-go unless the inputs say otherwise",
                    "shape": "inputs, query, expected, expectedStatus belong to the fixture's first case; further cases are in variants, each with the same keys",
                    "source": "f02:Ln is line n of the reference output, where the value's %.15g string (degrees for an angle in rad, mm for a length in m) is printed"},
    "tolerance": {"rule": "each numeric expected entry, sweep point and numeric property carries its own atol and rtol, |actual - expected| <= atol + rtol*|expected|; the atol formulas are SSOT 5.1, evaluated for that case",
                  "exact": "states, statuses and codes"},
    "fixtures": FX,
}

# Added for the lesson screens (runtime wave 2): a second block beside the fixtures, for the numbers of section 12 of the
# reference output. The fixtures themselves are unchanged.
section12 = next(i for i, line in enumerate(OUT) if line.startswith("12. ")) + 1
DOC["lesson"] = [{"key": k, "value": v, "unit": u, "source": src(v, (section12, len(OUT)), u, k)} for k, v, u in R.lesson_values()]


if __name__ == "__main__":
    ids = [f["id"] for f in FX]
    assert ids == ["F02-F%d" % i for i in range(36)], ids
    text = json.dumps(DOC, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    with open(os.path.join(HERE, "..", "draft", "fixtures.json"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote draft/fixtures.json: %d fixtures, %d bytes" % (len(FX), len(text.encode("utf-8"))))
