#!/usr/bin/env python3
"""F08: write ../draft/fixtures.json, the fixtures of SSOT 5.1 as pure data.

Python standard library only. It imports the topic's own reference script f08_reference.py (nothing
else of the repository), checks that fresh runs of that script and of f08_extra.py reproduce the two
committed outputs, and computes every value with the main script's functions. For each value the
generator then looks for the output line that prints it: on the fixture's own lines in section 5 of
f08_extra_output.txt, which is a second evaluation written another way (required), and among the
lines of f08_reference_output.txt that SSOT 5.1 cites for the fixture (added when the same number is
there, in SI or in mm, percent or rev/min). f08:Ln is line n of f08_reference_output.txt, f08x:Ln of
f08_extra_output.txt. A value printed on no required line stops the run. Zeros are not looked up.
Every expected number of a case has its unit under "units"; every answer-rule entry has its unit under
"unit" (the unit printed beside the box).
Rule cases (invalid inputs and queries with no answer) carry their expected status and code, by SSOT
2.6.

Run from this folder:  py -3.11 -B make_fixtures.py
A second run writes a byte-identical file (json.dumps with indent 2, ensure_ascii False, LF, final
newline).
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import f08_reference as R  # noqa: E402  (its report runs only under __main__)

TEXT = {}
for tag, script, output in (("f08", "f08_reference.py", "f08_reference_output.txt"),
                            ("f08x", "f08_extra.py", "f08_extra_output.txt")):
    data = (HERE / output).read_bytes()
    if subprocess.run([sys.executable, "-B", str(HERE / script)], cwd=HERE, capture_output=True, check=True).stdout != data:
        sys.exit("%s is not the current output of %s: re-run it first" % (output, script))
    TEXT[tag] = data.decode("utf-8").split("\n")

TOKEN = re.compile(r"(?<![A-Za-z0-9_.])-?\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z0-9_])")
RTOL = 1e-9
RPM = R.RPM
TWO_PI = R.TWO_PI
W = 300.0 * RPM
P0 = 0.015875
UNITS = {"pitchRadiusM": "m", "pitchDiameterM": "m", "speedRatio": "1", "toothRatio": "1",
         "pitchDiameterRatio": "1", "drivenSpeedRadS": "rad/s", "chainSpeedMaxMPerS": "m/s",
         "chainSpeedMinMPerS": "m/s", "chainSpeedMeanMPerS": "m/s", "rippleShare": "1", "strandRiseM": "m",
         "rippleRateHz": "1/s", "toothPeriodS": "s", "leastDriverTeeth": "teeth", "leastTeethBound": "teeth",
         "pitchesShortFormula": "pitches", "linksChosen": "links", "chainLengthM": "m",
         "centreDistanceForLinksM": "m", "touchingPitches": "pitches", "touchingCentreDistanceM": "m",
         "psiRad": "rad", "teethTurned": "teeth", "strandDisplacementM": "m", "chainSpeedMPerS": "m/s",
         "carryingPinHeightM": "m", "pinPositionsM": "m", "drivenPinOffsetsM": "m", "radiusOverThin": "1",
         "meanPerUnitSpeed": "m/rad"}


def units(expected):
    return {k: UNITS[k] for k in expected if k in UNITS}


# ------------------------------------------------------------------------------------ sources
def window(spec):
    rows = []
    for part in spec.split(","):
        lo, _, hi = part.strip().partition("-")
        rows += range(int(lo), int(hi or lo) + 1)
    return rows


def numbers(x):
    if isinstance(x, (list, tuple)):
        for v in x:
            yield from numbers(v)
    elif isinstance(x, (int, float)) and not isinstance(x, bool):
        yield float(x)


def same(a, b):
    return math.isclose(a, b, rel_tol=1e-12, abs_tol=1e-15)


class Source:
    def __init__(self, fid, f08=""):
        self.fid = fid
        self.f08 = window(f08) if f08 else []
        self.own = [k for k, line in enumerate(TEXT["f08x"], 1) if line.startswith("    %s: " % fid)]
        self.used = {"f08": set(), "f08x": set()}

    def find(self, key, v):
        if v == 0:
            return
        found = False
        for k in self.own:
            if any(same(float(t), v) for t in TOKEN.findall(TEXT["f08x"][k - 1])):
                self.used["f08x"].add(k)
                found = True
                break
        forms = (v, v * 1000.0, v * 100.0, v / RPM)
        for k in self.f08:
            if any(same(float(t), f) for t in TOKEN.findall(TEXT["f08"][k - 1]) for f in forms):
                self.used["f08"].add(k)
                found = True
                break
        if not found or (self.own and not any(same(float(t), v) for k in self.own for t in TOKEN.findall(TEXT["f08x"][k - 1]))):
            sys.exit("%s: value %r of %s is not on the required output lines" % (self.fid, v, key))

    def state(self, line_number, words):
        """A line of the main output that states a named state, for a case that has no number."""
        if words not in TEXT["f08"][line_number - 1]:
            sys.exit("%s: f08:L%d does not hold %r" % (self.fid, line_number, words))
        self.used["f08"].add(line_number)

    def text(self):
        parts = ["%s:L%d" % (tag, k) for tag in ("f08", "f08x") for k in sorted(self.used[tag])]
        return ", ".join(parts) if parts else "by rule (SSOT 2.6)"


# ------------------------------------------------------------------------------------ tolerances
def tol(scale):
    return {"rtol": RTOL, "atol": RTOL * abs(scale)} if scale else "exact"


def tolerances(inp, expected):
    p = inp.get("pitchM", 1.0)
    z1 = inp.get("driverTeeth", 1)
    w = abs(inp.get("driverSpeedRadS", 0.0))
    speed = w * R.a_radius(p, z1) if w else R.a_radius(p, z1) if z1 >= 1 else 1.0
    out = {}
    for key in expected:
        if key.endswith("M"):
            out[key] = tol(p)
        elif key.endswith("MPerS"):
            out[key] = tol(speed)
        elif key == "drivenSpeedRadS":
            out[key] = tol(w)
        elif key == "leastTeethBound":
            out[key] = tol(1.0)
        elif key in ("speedRatio", "toothRatio", "pitchDiameterRatio", "rippleShare", "pitchesShortFormula",
                     "touchingPitches", "radiusOverThin", "meanPerUnitSpeed", "psiRad"):
            out[key] = tol(1.0)
        elif key == "rippleRateHz":
            out[key] = tol(z1 * w / TWO_PI)
        elif key == "toothPeriodS":
            out[key] = tol(expected[key])
        else:  # statuses, codes, teeth, links, sentences of the rules
            out[key] = "exact"
    return out


def clean(x):
    if isinstance(x, (list, tuple)):
        return [clean(v) for v in x]
    if isinstance(x, float):
        return x + 0.0  # -0.0 becomes 0.0
    return x


def inputs(p=P0, z1=17, z2=38, w=W, mode="none", C=None, K=None, r=None):
    out = {"pitchM": p, "driverTeeth": z1, "drivenTeeth": z2, "driverSpeedRadS": w, "lengthMode": mode}
    if C is not None:
        out["centreDistanceM"] = C
    if K is not None:
        out["links"] = K
    if r is not None:
        out["rippleTargetShare"] = r
    out["solverConfig"] = {}
    return out


def case(src, inp, expected, query=None, **extra):
    for key, value in expected.items():
        if key in ("driverTeeth", "leastDriverTeeth", "linksChosen", "teethTurned"):
            continue  # whole numbers, exact
        for v in numbers(value):
            src.find(key, v)
    if "leastDriverTeeth" in expected:
        src.find("leastDriverTeeth", float(expected["leastDriverTeeth"]))
    unnamed = [k for k in expected if k not in UNITS and k not in ("status", "code", "diagnostics", "validOutputs", "absent")]
    if unnamed:
        sys.exit("%s: no unit for %s" % (src.fid, unnamed))
    out = {"inputs": inp}
    if query is not None:
        out["query"] = query
    out["expected"] = {k: clean(v) for k, v in expected.items()}
    out["units"] = units(out["expected"])
    out["tolerance"] = tolerances(inp, out["expected"])
    out.update(extra)
    return out


# ------------------------------------------------------------------------------------ the model
def drive(inp):
    """The outputs of SSOT 2.5 for a drive that is not refused, by the reference script's closed forms."""
    p, z1, z2, w = inp["pitchM"], inp["driverTeeth"], inp["drivenTeeth"], inp["driverSpeedRadS"]
    a, b = R.a_speeds(p, z1, w), R.a_radius(p, z2)
    out = {"status": "valid", "pitchRadiusM": [a["R"], b], "pitchDiameterM": [a["d"], 2.0 * b],
           "speedRatio": z1 / z2, "toothRatio": z2 / z1, "pitchDiameterRatio": b / a["R"],
           "drivenSpeedRadS": w * z1 / z2, "chainSpeedMaxMPerS": a["vmax"], "chainSpeedMinMPerS": a["vmin"],
           "chainSpeedMeanMPerS": a["vmean"], "rippleShare": a["ripple"], "strandRiseM": a["rise"],
           "rippleRateHz": a["rate"]}
    if w:
        out["toothPeriodS"] = a["tooth_time"]
    if "rippleTargetShare" in inp:
        out["leastDriverTeeth"], out["leastTeethBound"] = R.a_least_teeth(inp["rippleTargetShare"])
    return out


def lengths(inp):
    """The length outputs of SSOT 2.5 for one of the two length modes."""
    p, z1, z2 = inp["pitchM"], inp["driverTeeth"], inp["drivenTeeth"]
    C, K = inp.get("centreDistanceM"), inp.get("links")
    status, code = R.chain_state(p, z1, z2, C=C, K=K)
    if status != "valid":
        return {"status": status, "code": code}
    out = {"status": "valid"}
    if C is not None:
        out["pitchesShortFormula"] = R.a_K(p, z1, z2, C)
        K = R.even_up(out["pitchesShortFormula"])
    out["linksChosen"] = K
    out["chainLengthM"] = K * p
    out["centreDistanceForLinksM"] = R.a_C_for_K(p, z1, z2, K)
    out["touchingCentreDistanceM"] = R.a_radius(p, z1) + R.a_radius(p, z2)
    out["touchingPitches"] = R.a_K(p, z1, z2, out["touchingCentreDistanceM"])
    out["diagnostics"] = [code] if code else []
    return out


def run(src, keys=None, **kw):
    inp = inputs(**kw)
    status, code = R.chain_state(inp["pitchM"], inp["driverTeeth"], inp["drivenTeeth"])
    if status != "valid":
        return case(src, inp, {"status": status, "code": code})
    exp = drive(inp)
    if inp["lengthMode"] != "none":
        exp.update(lengths(inp))
    if inp["driverSpeedRadS"] == 0:
        exp["absent"] = ["toothPeriodS"]
    if keys:
        exp = {k: exp[k] for k in ["status"] + keys}
    return case(src, inp, exp)


def chain(src, **kw):
    """The length outputs alone, for the fixtures of SSOT 5.1 that are about the chain."""
    inp = inputs(**kw)
    out = lengths(inp)
    if out["status"] != "valid":
        out["validOutputs"] = "the speed and ripple outputs stay valid; the length outputs are empty"
    return case(src, inp, out)


def query(src, chi, **kw):
    inp = inputs(**kw)
    p, z1, w = inp["pitchM"], inp["driverTeeth"], inp["driverSpeedRadS"]
    q = R.a_query(p, z1, w, chi)
    exp = {"status": "valid", "psiRad": q["psi"], "teethTurned": q["k"], "strandDisplacementM": q["s"],
           "chainSpeedMPerS": q["v"], "carryingPinHeightM": q["y"]}
    return case(src, inp, exp, query={"chiRad": chi})


def pin_positions(p, z, w, chi):
    """SSOT 2.5 pinPositionsM: the driver's pins, then 8 strand pins beyond the carrying pin."""
    Rad = R.a_radius(p, z)
    mirror = -1.0 if w < 0 else 1.0
    out = [[Rad * math.cos(math.pi / 2 - math.pi / z + chi + TWO_PI * j / z),
            mirror * Rad * math.sin(math.pi / 2 - math.pi / z + chi + TWO_PI * j / z)] for j in range(z)]
    psi = R.a_query(p, z, w, chi)["psi"]
    out += [[-Rad * math.sin(psi) + i * p, mirror * Rad * math.cos(psi)] for i in range(1, 9)]
    return out


def driven_pins(p, z):
    Rad = R.a_radius(p, z)
    return [[Rad * math.cos(math.pi / 2 + TWO_PI * j / z), Rad * math.sin(math.pi / 2 + TWO_PI * j / z)] for j in range(z)]


def bad(inp, code, status="invalid-input", query=None, field=None):
    out = {"inputs": inp}
    if query is not None:
        out["query"] = query
    out["expected"] = {"status": status, "code": code}
    if field:
        out["expected"]["field"] = field
    out["tolerance"] = "exact"
    return out


# ------------------------------------------------------------------------------------ fixtures
def build():
    fixtures = []

    def add(fid, purpose, src, *cases, **extra):
        item = {"id": fid, "purpose": purpose}
        if len(cases) == 1:
            item.update(cases[0])
        else:
            item["cases"] = list(cases)
        item.update(extra)
        item["source"] = src.text() if src is not None else "by rule (SSOT 2.2, 2.6, 2.8)"
        fixtures.append(item)

    s = Source("F08-F0", "5-8")
    add("F08-F0", "Starter hand-check: pitch radius, and 20 driving 40", s,
        run(s, p=0.0127, z1=20, z2=40, w=0.0))

    s = Source("F08-F1", "11-17")
    f1 = run(s)
    pins = driven_pins(P0, 38)
    for v in numbers(pins):
        s.find("drivenPinOffsetsM", v)
    f1["expected"]["drivenPinOffsetsM"] = clean(pins)
    f1["units"]["drivenPinOffsetsM"] = UNITS["drivenPinOffsetsM"]
    f1["tolerance"]["drivenPinOffsetsM"] = tol(P0)
    add("F08-F1", "Preset drive, ordinary nominal case", s, f1)

    s = Source("F08-F2", "18-24")
    T = TWO_PI / 17
    add("F08-F2", "Queries on F1: one tooth in quarters, then 2.5 teeth", s,
        *[query(s, chi) for chi in (0.0, T / 4, T / 2, 3 * T / 4, T, 2.5 * T)])

    s = Source("F08-F3", "27-38")
    add("F08-F3", "Activity A002: 9 and 25 teeth", s, run(s, z1=9), run(s, z1=25))

    s = Source("F08-F4", "39-56")
    add("F08-F4", "Ripple share against the number of teeth", s,
        *[run(s, z1=z, keys=["rippleShare"]) for z in (7, 9, 11, 13, 15, 17, 19, 21, 22, 23, 25, 30, 40, 60, 100, 150)],
        property="rippleShare falls strictly as driverTeeth rises")

    s = Source("F08-F5", "57-60")
    limit = []
    for z in (17, 60, 150, 1000):
        value = R.a_radius(1.0, z) / (z / TWO_PI)
        s.find("radiusOverThin", value)
        limit.append({"inputs": {"equation": "(1)", "pitchM": 1.0, "teeth": z}, "expected": {"radiusOverThin": value},
                      "units": units(["radiusOverThin"]), "tolerance": {"radiusOverThin": tol(1.0)}})
    add("F08-F5", "Large-z limit of equation (1); not a model run", s, *limit)

    s = Source("F08-F6", "63-65, 72")
    add("F08-F6", "Preset length for centres of about 500 mm", s, chain(s, mode="given-centres", C=0.5))
    s = Source("F08-F7", "66-71")
    add("F08-F7", "Activity A003: centres of about 400 and 600 mm", s,
        chain(s, mode="given-centres", C=0.4), chain(s, mode="given-centres", C=0.6))
    s = Source("F08-F8", "72")
    add("F08-F8", "Given links: 92", s, chain(s, mode="given-links", K=92))

    s = Source("F08-F9", "79-88, 337-340")
    s.state(339, "60 links: state infeasible f08.chain-too-short")
    add("F08-F9", "Practice P003: clockwise driver, with its chain; 60 and 68 links on the same sprockets", s,
        run(s, p=0.01905, z1=21, z2=57, w=-480.0 * RPM, mode="given-centres", C=0.76),
        chain(s, p=0.01905, z1=21, z2=57, w=-480.0 * RPM, mode="given-links", K=60),
        chain(s, p=0.01905, z1=21, z2=57, w=-480.0 * RPM, mode="given-links", K=68))
    s = Source("F08-F10", "89-101")
    add("F08-F10", "Practice P004: 11 and 25 teeth at the same ratio", s,
        run(s, p=0.0127, z1=11, z2=33, w=600.0 * RPM), run(s, p=0.0127, z1=25, z2=75, w=600.0 * RPM))
    s = Source("F08-F11", "102-109")
    add("F08-F11", "Worked P005: least teeth for 2 %, then 16 driving 40", s,
        run(s, r=0.02, keys=["leastDriverTeeth", "leastTeethBound"]), run(s, p=0.0127, z1=16, z2=40, w=200.0 * RPM))
    s = Source("F08-F12", "110-120")
    add("F08-F12", "Practice P006: least teeth for 0.5 %; size against teeth", s,
        run(s, r=0.005, keys=["leastDriverTeeth", "leastTeethBound"]),
        run(s, p=0.0254, z1=32, keys=["pitchDiameterM", "rippleShare"]),
        run(s, p=0.0508, z1=16, keys=["pitchDiameterM", "rippleShare"]))
    s = Source("F08-F13", "123-129")
    add("F08-F13", "Assessment P101", s, run(s, p=0.0127, z1=19, z2=47, w=720.0 * RPM))
    s = Source("F08-F14", "130-132")
    add("F08-F14", "Assessment P102", s, run(s, z1=15, z2=45, w=900.0 * RPM))
    s = Source("F08-F15", "133-138")
    add("F08-F15", "Assessment P103", s, run(s, p=0.01905, z1=13, w=400.0 * RPM))
    s = Source("F08-F16", "140-141")
    add("F08-F16", "Assessment P105, and the ripple with one tooth too few", s,
        run(s, r=0.015, keys=["leastDriverTeeth", "leastTeethBound"]), run(s, z1=18, keys=["rippleShare"]))
    s = Source("F08-F17", "142-146")
    add("F08-F17", "Assessment P106", s, chain(s, p=0.0127, z1=15, z2=45, mode="given-centres", C=0.45))
    s = Source("F08-F18", "147-152")
    add("F08-F18", "Assessment P107", s, run(s, p=0.0254, z1=11, w=150.0 * RPM))
    s = Source("F08-F19", "153-156")
    add("F08-F19", "Assessment P108 and both sides of the chain-too-short state", s,
        *[chain(s, z1=19, z2=57, mode="given-links", K=K) for K in (110, 64, 66)])

    s = Source("F08-F20", "159-160")
    add("F08-F20", "Too few teeth and its boundary", s,
        run(s, z1=7), run(s, z1=6), run(s, z1=3), run(s, z2=6))
    s = Source("F08-F21", "161")
    add("F08-F21", "Upper corner: 150 teeth", s, run(s, z1=150))
    s = Source("F08-F22", "162-164")
    T = TWO_PI / 17
    add("F08-F22", "Driver at rest, with a query", s, run(s, w=0.0), query(s, T / 2, w=0.0))
    s = Source("F08-F23", "165")
    mirrored = [run(s, w=-W)]
    for w in (W, -W):
        pos = pin_positions(P0, 17, w, 0.0)
        mirrored.append(case(s, inputs(w=w), {"status": "valid", "pinPositionsM": pos}, query={"chiRad": 0.0}))
    add("F08-F23", "Sense of rotation: clockwise run; pin positions both ways", s, *mirrored,
        property="the pin positions of the clockwise query are those of the counter-clockwise one with y reversed")
    s = Source("F08-F24", "166-171")
    add("F08-F24", "Step-up drive: 38 driving 17", s, run(s, z1=38, z2=17))
    s = Source("F08-F25", "172")
    add("F08-F25", "Equal sprockets", s, run(s, z2=17, mode="given-centres", C=0.5))

    s = Source("F08-F26", "173")
    s.state(173, "infeasible f08.sprockets-overlap")
    add("F08-F26", "Sprockets overlap on both sides of the boundary", s,
        chain(s, mode="given-centres", C=0.139317069101468), chain(s, mode="given-centres", C=0.14))
    s = Source("F08-F27", "174")
    add("F08-F27", "Odd number of links", s, chain(s, mode="given-links", K=91))
    s = Source("F08-F28", "175, 177")
    add("F08-F28", "Chain too short next to the boundary", s,
        chain(s, mode="given-links", K=46), chain(s, mode="given-links", K=48))
    s = Source("F08-F29", "178")
    add("F08-F29", "Rounding band: K is 92 to rounding and stays 92", s,
        chain(s, mode="given-centres", C=0.509204456649912))

    s = Source("F08-F30", "179-181")
    unit = R.a_speeds(P0, 17, 1.0)["vmean"]
    s.find("meanPerUnitSpeed", unit)
    add("F08-F30", "Invariants: mean over a tooth; speed doubled; pitch doubled", s,
        {"inputs": inputs(w=1.0), "expected": {"meanPerUnitSpeed": unit}, "units": units(["meanPerUnitSpeed"]),
         "tolerance": {"meanPerUnitSpeed": tol(unit)}},
        run(s, w=2 * W), run(s, p=2 * P0),
        property="the time average of the chain speed over one tooth equals chainSpeedMeanMPerS")

    add("F08-F31", "Whole-number and range rules", None,
        bad(inputs(z1=16.5), "f08.teeth-not-whole"), bad(inputs(z1=0), "f08.out-of-range", field="driverTeeth"),
        bad(inputs(z2=151), "f08.out-of-range", field="drivenTeeth"),
        bad(inputs(mode="given-links", K=92.5), "f08.links-not-whole"))
    rows = [bad(inputs(p=0.0049), "f08.out-of-range", field="pitchM"),
            bad(inputs(p=0.101), "f08.out-of-range", field="pitchM"),
            bad(inputs(w=400.1), "f08.out-of-range", field="driverSpeedRadS"),
            bad(inputs(mode="given-centres", C=0.019), "f08.out-of-range", field="centreDistanceM"),
            bad(inputs(mode="given-centres", C=10.1), "f08.out-of-range", field="centreDistanceM"),
            bad(inputs(mode="given-links", K=3), "f08.out-of-range", field="links"),
            bad(inputs(mode="given-links", K=4001), "f08.out-of-range", field="links"),
            bad(inputs(r=0.0002), "f08.out-of-range", field="rippleTargetShare"),
            bad(inputs(r=0.1), "f08.out-of-range", field="rippleTargetShare")]
    add("F08-F32", "One value outside its domain at a time", None, *rows)

    nan = inputs()
    nan["pitchM"] = "NaN"
    missing = {k: v for k, v in inputs().items() if k != "driverTeeth"}
    extra_links = inputs(mode="given-centres", C=0.5)
    extra_links["links"] = 92
    extra_C = inputs()
    extra_C["centreDistanceM"] = 0.5
    add("F08-F33", "Not a number, missing or unknown key, and queries with no answer", None,
        bad(nan, "f08.not-valid"), bad(missing, "f08.not-valid"), bad(extra_links, "f08.not-valid"),
        bad(extra_C, "f08.not-valid"),
        bad(inputs(), "f08.angle-outside-turn", "unsupported", {"chiRad": -0.01}),
        bad(inputs(), "f08.angle-outside-turn", "unsupported", {"chiRad": TWO_PI + 0.01}),
        bad(inputs(z1=6), "f08.no-drive", "unsupported", {"chiRad": 0.0}),
        answerRule=answer_cases())
    fixtures[-1]["source"] = "by rule (SSOT 2.2, 2.6, 2.8); answerRule: f08:L184-L205, f08:L315-L334, f08x:L58"
    return fixtures


def answer_cases():
    """The checks of f08_reference.py sections 8 and 11, computed again and matched to their lines, plus the
    1.03 mm slip. The three rows of section 8 that mark a diameter with the length rule are left out:
    section 11 marks pitch-circle diameters with the diameter rule."""
    rules = {"length": (0.05, 0.002), "speed": (0.0005, 0.001), "shaft": (0.05, 0.002), "ripple": (0.005, 0.002),
             "ratio": (0.0005, 0.002), "rate": (0.05, 0.002), "count": (0.0, 0.0), "rise": (0.005, 0.002),
             "diameter": (0.06, 0.0)}
    unit_of = {"length": "mm", "speed": "m/s", "shaft": "rev/min", "ripple": "%", "ratio": "1", "rate": "1/s",
               "rise": "mm", "diameter": "mm"}
    D = lambda p, z: 2e3 * R.a_radius(p, z)
    arc = lambda p, z: 1e3 * z * p / math.pi
    pre = R.a_speeds(P0, 17, W)
    R2 = R.a_radius(P0, 38)
    n101 = 720 * 19 / 47
    d102 = 2e3 * R.a_radius(P0, 45)
    K119 = R.a_K(0.01905, 21, 57, 0.760)
    q3 = R.a_speeds(0.01905, 13, 400 * RPM)
    q7 = R.a_speeds(0.0254, 11, 150 * RPM)
    K106 = R.a_K(0.0127, 15, 45, 0.450)
    n106 = R.even_up(K106)
    z105 = R.a_least_teeth(0.015)[0]
    C108 = 1e3 * R.a_C_for_K(P0, 19, 57, 110)
    checks = [
        ("P101 driven speed 291.1", "shaft", 291.1, n101, True),
        ("P101 driven speed from diameters", "shaft", 720 * R.a_radius(0.0127, 19) / R.a_radius(0.0127, 47), n101, False),
        ("P102 teeth 45", "count", 45, 45, True),
        ("P102 teeth 44", "count", 44, 45, False),
        ("P103 greatest 1.667", "speed", 1.667, q3["vmax"], True),
        ("P103 least 1.619", "speed", 1.619, q3["vmin"], True),
        ("P103 mean 1.651", "speed", 1.651, q3["vmean"], True),
        ("P103 greatest given as the mean", "speed", q3["vmax"], q3["vmean"], False),
        ("P103 least given as the greatest", "speed", q3["vmin"], q3["vmax"], False),
        ("P105 teeth 19", "count", 19, z105, True),
        ("P105 teeth 18", "count", 18, z105, False),
        ("P106 links %d" % n106, "count", n106, n106, True),
        ("P106 links rounded down", "count", math.floor(K106), n106, False),
        ("P107 rise 1.83 mm", "rise", 1.83, 1e3 * q7["rise"], True),
        ("P107 ripples per second 27.5", "rate", 27.5, q7["rate"], True),
        ("P107 turns per second", "rate", 2.5, q7["rate"], False),
        ("P108 centres %.1f mm" % C108, "length", round(C108, 1), C108, True),
        ("F08 preset ripple 1.70 %", "ripple", 1.70, 100 * pre["ripple"], True),
        ("F08 preset ratio of teeth vs of diameters", "ratio", R2 / pre["R"], 38 / 17, False),
        ("P107 pitch used as the radius", "rise", 25.4 * pre_ripple(11), 1e3 * q7["rise"], False),
        ("P101 driver diameter 77.2 mm, diameter rule", "diameter", 77.2, D(0.0127, 19), True),
        ("P101 driven diameter 190.1 mm", "diameter", 190.1, D(0.0127, 47), True),
        ("P101 driver diameter from the arc", "diameter", arc(0.0127, 19), D(0.0127, 19), False),
        ("P101 driven diameter from the arc", "diameter", arc(0.0127, 47), D(0.0127, 47), False),
        ("P102 diameter 227.6 mm, diameter rule", "diameter", 227.6, d102, True),
        ("P102 diameter from the arc", "diameter", arc(P0, 45), d102, False),
        ("P102 diameter as 3 x driver, diameter rule", "diameter", 3 * D(P0, 15), d102, False),
        ("P003 driver diameter 127.8 mm", "diameter", 127.8, D(0.01905, 21), True),
        ("P003 driver diameter from the arc", "diameter", arc(0.01905, 21), D(0.01905, 21), False),
        ("P003 driven diameter 345.8 mm", "diameter", 345.8, D(0.01905, 57), True),
        ("P003 driven diameter from the arc", "diameter", arc(0.01905, 57), D(0.01905, 57), False),
        ("P004 drive A diameter 45.1 mm", "diameter", 45.1, D(0.0127, 11), True),
        ("P004 drive B diameter 101.3 mm", "diameter", 101.3, D(0.0127, 25), True),
        ("P006 sprocket A diameter 259.1 mm", "diameter", 259.1, D(0.0254, 32), True),
        ("P006 sprocket B diameter 260.4 mm", "diameter", 260.4, D(0.0508, 16), True),
        ("P006 sprocket A diameter from the arc", "diameter", arc(0.0254, 32), D(0.0254, 32), False),
        ("P101 driven speed upside down", "shaft", 720 * 47 / 19, n101, False),
        ("P102 teeth 5", "count", 15 * 300 / 900, 45, False),
        ("P003 links rounded down to 119", "count", math.floor(K119), R.even_up(K119), False),
        ("P006 teeth 31", "count", 31, R.a_least_teeth(0.005)[0], False),
    ]
    printed = TEXT["f08"][183:205] + TEXT["f08"][314:334]
    out = []
    for name, kind, answer, expected, want in checks:
        atol, rtol = rules[kind]
        if R.accept(answer, expected, atol, rtol) != want:
            sys.exit("answer rule: %s does not behave as intended" % name)
        if name != "P107 pitch used as the radius" and not any(
                line.startswith("    %s " % name) and "%.15g" % answer in line for line in printed):
            sys.exit("answer rule: %s is not on f08:L184-L205 or L315-L334" % name)
        unit = unit_of.get(kind) or ("links" if "links" in name else "teeth")
        out.append({"name": name, "quantity": kind, "unit": unit, "answer": answer, "expected": expected,
                    "atol": atol, "rtol": rtol, "accept": want})
    return out


def pre_ripple(z):
    return 1.0 - math.cos(math.pi / z)


def written():
    """The working numbers the written sections print that no case above holds: half angles (degrees), sines, the
    parts of the length formulas (pitches), and a few lengths in mm and ripples in percent. Appended after the
    fixtures; each is computed here with the main script's functions, never typed from the model."""
    half = lambda z: 180.0 / z
    sine = lambda z: math.sin(math.pi / z)
    mean = lambda z1, z2: (z1 + z2) / 2
    square = lambda z1, z2: ((z2 - z1) / TWO_PI) ** 2
    eight_b = lambda z1, z2: 8 * square(z1, z2)
    C2 = R.a_C_for_K(P0, 17, 38, 92)
    rest2 = 92 - mean(17, 38)
    touch3 = R.a_radius(0.01905, 21) + R.a_radius(0.01905, 57)
    z5, bound5 = R.a_least_teeth(0.02)
    nearest = 2 * round(R.a_K(P0, 17, 38, 0.5) / 2)
    values = {
        "p001 half angles and sines": [half(17), half(38), sine(17), sine(38)],
        "p001 driven speed from the diameters": 300.0 * R.a_radius(P0, 17) / R.a_radius(P0, 38),
        "p002 parts of the length formula": [mean(17, 38), 2 * 500 / 15.875, square(17, 38), 15.875 / 500,
                                             square(17, 38) * 15.875 / 500],
        "p002 distance for the links": [rest2, eight_b(17, 38), math.sqrt(rest2 ** 2 - eight_b(17, 38)),
                                        1e3 * C2 - 500],
        "p005 limit and checks": [1 - 0.02, 180.0 / bound5, z5 - 1, 100 * pre_ripple(z5 - 1), half(z5)],
        "p003 half angles and sines": [half(21), half(57), sine(21), sine(57)],
        "p003 parts of the length formula": [mean(21, 57), 2 * 760 / 19.05, square(21, 57), 19.05 / 760,
                                             120 - mean(21, 57), eight_b(21, 57)],
        "p003 pitch circles touching": [2 * touch3 / 0.01905, square(21, 57) * 0.01905 / touch3],
        "p004 half angles and sines": [half(11), half(25), sine(11), sine(25)],
        "p006 limit and angles": [1 - 0.005, math.degrees(math.acos(1 - 0.005)),
                                  100 * pre_ripple(R.a_least_teeth(0.005)[0] - 1), half(32), half(16)],
        "p105 cosine": 1 - 0.015,
        "p108 parts": [mean(19, 57), 110 - mean(19, 57)],
        "lesson pitches along the sides and the circle (mm)": [17 * 15.875, 2e3 * math.pi * R.a_radius(P0, 17)],
        "lesson double pitch (mm)": [2 * 15.875, 2e3 * R.a_radius(2 * P0, 17)],
        "lesson nearest even links": [nearest, 1e3 * R.a_C_for_K(P0, 17, 38, nearest)],
    }
    return {key: {"value": value} for key, value in values.items()}


def main():
    document = {
        "topic": "F08",
        "title": "Chain drives",
        "ssotRevision": "0.6",
        "status": "draft; T0 BLOCKED; not reviewed",
        "modelId": "f08-chain-drive",
        "modelVersion": "0.1.0",
        "conventionId": "F-xy-ccw-v1",
        "units": "SI (m, m/s, rad, rad/s, s, 1/s); shares are fractions; pairs are [driver, driven]; each case names the unit of every expected number under units. answerRule entries are NOT in SI: answer, expected and atol are in the unit printed beside the learner's box, named in each entry's unit (ripple in percent)",
        "generator": "reference/make_fixtures.py, from reference/f08_reference.py; values computed, never typed",
        "sourceKey": "f08:Ln is line n of reference/f08_reference_output.txt; f08x:Ln of reference/f08_extra_output.txt",
        "toleranceKey": "{rtol, atol}: |actual - expected| <= atol + rtol |expected| (SSOT 5.1; for answerRule the learner rule of 3.6); 'exact' for states, statuses, codes, whole numbers and values that are zero by rule",
        "encoding": "the string \"NaN\" stands for a non-finite number, which JSON cannot hold",
        "fixtures": build(),
        "written": written(),
    }
    ids = [f["id"] for f in document["fixtures"]]
    if ids != ["F08-F%d" % i for i in range(34)]:
        sys.exit("fixture ids are not F08-F0 to F08-F33: %s" % ids)
    text = json.dumps(document, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    (HERE.parent / "draft" / "fixtures.json").write_bytes(text.encode("utf-8"))
    print("fixtures written: %d, bytes: %d" % (len(ids), len(text.encode("utf-8"))))


if __name__ == "__main__":
    main()
