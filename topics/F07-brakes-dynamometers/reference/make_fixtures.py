#!/usr/bin/env python3
"""F07: write ../draft/fixtures.json, the fixtures of SSOT 5.1 as pure data.

Python standard library only. It imports the topic's own reference script f07_reference.py (nothing
else of the repository), checks that a fresh run of that script reproduces the committed
f07_reference_output.txt, and computes every value with the script's own functions. For each value
the generator looks for the output line that prints it: first inside the lines that SSOT 5.1 cites for
the fixture, then on the fixture's own lines in section 8 of f07_extra_output.txt, which is a second
evaluation. f07:Ln is line n of f07_reference_output.txt, f07x:Ln of f07_extra_output.txt. A value
printed on no such line stops the run; zeros and repeated inputs are not looked up. Rule cases (invalid inputs) carry their expected status and code, by SSOT 2.6.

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
import f07_reference as R  # noqa: E402  (its report runs only under __main__)

OUT = (HERE / "f07_reference_output.txt").read_bytes()
if subprocess.run([sys.executable, "-B", str(HERE / "f07_reference.py")], cwd=HERE,
                  capture_output=True, check=True).stdout != OUT:
    sys.exit("f07_reference_output.txt is not the current output of f07_reference.py: re-run it first")
LINES = {"f07": OUT.decode("utf-8").split("\n"),
         "f07x": (HERE / "f07_extra_output.txt").read_text(encoding="utf-8").split("\n")}
TOKEN = re.compile(r"(?<![A-Za-z0-9_.])-?\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z0-9_])")
RTOL = 1e-9
DEG, RPM = R.DEG, R.RPM
S = {"ccw": 1, "cw": -1}


# ------------------------------------------------------------------------------------ sources
def window(spec):
    """'6-11, 207' -> list of line numbers."""
    rows = []
    for part in spec.split(","):
        lo, _, hi = part.strip().partition("-")
        rows += range(int(lo), int(hi or lo) + 1)
    return rows


class Source:
    def __init__(self, f07="", f07x="", fid=None):
        self.rows = {"f07": window(f07) if f07 else [], "f07x": window(f07x) if f07x else []}
        if fid:
            self.rows["f07x"] += [k for k, line in enumerate(LINES["f07x"], 1) if line.startswith("  %s " % fid)]
        self.used = {"f07": set(), "f07x": set()}
        self.dummy = not (f07 or f07x or fid)  # used only to build a set of inputs; nothing is looked up

    def find(self, key, v):
        if self.dummy or v == 0 or key == "angularSpeedRadS":  # zero by rule, or an input repeated
            return
        forms = {"%.15g" % v, "%.15g" % -v} | {"%.6g" % v}
        for tag, rows in self.rows.items():
            for k in rows:
                tokens = TOKEN.findall(LINES[tag][k - 1])
                if forms & set(tokens) or any(math.isclose(float(t), abs(v), rel_tol=1e-12) for t in tokens):
                    self.used[tag].add(k)
                    return
        sys.exit("value %r of %s is on no cited output line" % (v, key))

    def text(self):
        parts = ["%s:L%d" % (tag, k) for tag in ("f07", "f07x") for k in sorted(self.used[tag])]
        return ", ".join(parts) if parts else "by rule (SSOT 2.6)"


# ------------------------------------------------------------------------------------ tolerances
def tol(scale):
    return {"rtol": RTOL, "atol": RTOL * abs(scale)} if scale else "exact"


LENGTH = {"rtol": RTOL, "atol": 1e-12}
RATIO = {"rtol": RTOL, "atol": 1e-12}


def clean(x):
    if isinstance(x, list):
        return [clean(v) for v in x]
    if isinstance(x, float):
        return x + 0.0  # -0.0 becomes 0.0
    return x


def case(src, inputs, expected, tolerance, query=None):
    """One case: record the source line of every number it expects."""
    for key, value in expected.items():
        for v in value if isinstance(value, list) else [value]:
            if isinstance(v, (int, float)) and not isinstance(v, bool):
                src.find(key, float(v))
    out = {"inputs": inputs}
    if query is not None:
        out["query"] = query
    out["expected"] = {k: clean(v) for k, v in expected.items()}
    out["tolerance"] = {k: tolerance.get(k, "exact") for k in expected}
    return out


# ------------------------------------------------------------------------------------ devices
def block(src, sense="ccw", c=0.04, F=180.0, a=0.6, b=0.24, r=0.16, mu=0.35, w=300.0 * RPM, M=None):
    s = S[sense]
    inp = {"device": "block", "drumSense": sense, "drumSpeedRadS": w,
           "effortMode": "given-pull" if M is None else "given-torque"}
    inp.update({"pullN": F} if M is None else {"targetTorqueNm": M})
    inp.update({"leverArmM": a, "blockArmM": b, "faceHeightM": c, "drumRadiusM": r, "mu": mu, "solverConfig": {}})
    if M is not None:
        if mu == 0:
            exp = {"status": "unsupported", "code": "f07.no-friction"}
            return case(src, inp, exp, {})
        F = R.a_block_pull(M, a, b, c, r, mu, s)[1]
    A = R.a_block(F, a, b, c, r, mu, s, w)
    base = {"angularSpeedRadS": w, "leverArmOfNormalM": A["arm"]}
    if mu > 0:
        base["selfLockHeightM"] = s * b / mu
    if c != 0:
        base["selfLockMu"] = b / abs(c)
    if A["N"] is None:
        exp = {"status": "unsupported", "code": "f07.self-locking", "frictionRole": "self-locking"}
        exp.update(base)
        exp["noValue"] = ["selfEnergisingFactor", "normalForceN", "frictionForceN", "brakingTorqueNm",
                          "signedDrumTorqueNm", "heatRateW", "pivotForceN", "bearingForceN"]
        return case(src, inp, exp, {"angularSpeedRadS": "exact", "leverArmOfNormalM": LENGTH,
                                    "selfLockHeightM": LENGTH, "selfLockMu": RATIO})
    B = R.b_block(F, a, b, c, r, mu, s, w)
    exp = {"status": "valid", "frictionRole": A["state"]}
    exp.update(base)
    exp.update({"selfEnergisingFactor": A["factor"], "normalForceN": A["N"], "frictionForceN": A["Ff"],
                "brakingTorqueNm": A["M"], "signedDrumTorqueNm": A["signed"], "heatRateW": A["heat"],
                "pivotForceN": [s * mu * A["N"], F - A["N"]], "bearingForceN": [-s * mu * A["N"], A["N"]]})
    # the free-body solution of the same lever must agree (it loses digits close to the self-grip height)
    for got, want in zip([B["Rx"], B["Ry"], B["bearing"][0], B["bearing"][1]],
                         exp["pivotForceN"] + exp["bearingForceN"]):
        if abs(got - want) > 1e-8 * max(abs(want), F):
            sys.exit("closed form and free body disagree")
    if M is not None:
        exp["pullN"] = F
    Fs = F * a / b
    force, torque = tol(Fs), tol(Fs * r)
    return case(src, inp, exp, {"leverArmOfNormalM": LENGTH, "selfLockHeightM": LENGTH, "selfLockMu": RATIO,
                                "selfEnergisingFactor": RATIO, "normalForceN": force, "frictionForceN": force,
                                "brakingTorqueNm": torque, "signedDrumTorqueNm": torque,
                                "heatRateW": tol(Fs * r * w), "pivotForceN": force, "bearingForceN": force,
                                "pullN": force})


def band(src, sense="cw", F=120.0, a=0.5, b=0.1, r=0.2, mu=0.25, theta=225.0 * DEG, w=300.0 * RPM, M=None):
    s = S[sense]
    inp = {"device": "band", "drumSense": sense, "drumSpeedRadS": w,
           "effortMode": "given-pull" if M is None else "given-torque"}
    inp.update({"pullN": F} if M is None else {"targetTorqueNm": M})
    inp.update({"leverArmM": a, "bandArmM": b, "drumRadiusM": r, "mu": mu, "wrapRad": theta, "solverConfig": {}})
    if M is not None:
        F = R.a_band_pull(M, a, b, r, mu, theta, s)[2]
    A = R.a_band(F, a, b, r, mu, theta, s, w)
    exp = {"status": "valid", "angularSpeedRadS": w, "tensionRatio": A["ratio"], "tightEnd": A["tight"],
           "tightTensionN": A["T1"], "slackTensionN": A["T2"], "leverEndTensionN": A["Tlever"],
           "brakingTorqueNm": A["M"], "signedDrumTorqueNm": A["signed"], "heatRateW": A["heat"]}
    if M is not None:
        exp["pullN"] = F
    Fs = F * a / b
    force, torque = tol(Fs), tol(Fs * r)
    return case(src, inp, exp, {"tensionRatio": RATIO, "tightTensionN": force, "slackTensionN": force,
                                "leverEndTensionN": force, "brakingTorqueNm": torque,
                                "signedDrumTorqueNm": torque, "heatRateW": tol(Fs * r * w), "pullN": force})


def rope(src, W=400.0, Sr=35.0, D=1.2, d=0.02, w=250.0 * RPM, turns=None, mu=None):
    inp = {"device": "rope", "drumSpeedRadS": w, "ropeMode": "readings" if mu is None else "grip",
           "deadWeightN": W}
    inp.update({"springReadingN": Sr} if mu is None else {"ropeMu": mu})
    if turns is not None:
        inp["ropeTurns"] = turns
    inp.update({"drumDiameterM": D, "ropeDiameterM": d, "solverConfig": {}})
    exp = {"status": "valid", "angularSpeedRadS": w}
    if mu is not None:
        Sr = W * math.exp(-mu * turns * 2.0 * math.pi)
        exp["springReadingN"] = Sr
    A = R.a_rope(W, Sr, D, d, w)
    exp.update({"brakingTorqueNm": A["M"], "heatRateW": A["P"], "brakingTorqueThinNm": A["Mthin"],
                "heatRateThinW": A["Pthin"], "workPerTurnJ": R.b_rope(W, Sr, D, d, w)[1]})
    if mu is None and turns is not None:
        exp["inferredMu"] = math.log(W / Sr) / (turns * 2.0 * math.pi)
    Rm = (D + d) / 2.0
    torque, heat = tol(W * Rm), tol(W * Rm * w)
    return case(src, inp, exp, {"springReadingN": tol(W), "brakingTorqueNm": torque, "heatRateW": heat,
                                "brakingTorqueThinNm": torque, "heatRateThinW": heat,
                                "workPerTurnJ": tol(W * math.pi * (D + d)), "inferredMu": RATIO})


def bad(inputs, code, status="invalid-input", query=None):
    out = {"inputs": inputs}
    if query is not None:
        out["query"] = query
    out["expected"] = {"status": status, "code": code}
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

    w300, w250 = 300.0 * RPM, 250.0 * RPM

    s = Source("204-206", fid="F07-F0")
    mu0 = math.log(3.0) / math.pi
    add("F07-F0", "Starter hand-check: tight 300 N, slack 100 N, 40 N.m, 400 W", s,
        band(s, "cw", a=1.0, b=1.0, r=0.2, mu=mu0, theta=math.pi, w=10.0, M=40.0))

    s = Source("6-11", fid="F07-F1")
    add("F07-F1", "Block preset, friction helps", s, block(s))
    s = Source("12-18", fid="F07-F2")
    add("F07-F2", "Block preset, drum reversed", s, block(s, "cw"),
        torqueRatioToF1=R.a_block(180.0, 0.6, 0.24, 0.04, 0.16, 0.35, 1, 0)["M"]
        / R.a_block(180.0, 0.6, 0.24, 0.04, 0.16, 0.35, -1, 0)["M"])
    s = Source("19-25", fid="F07-F3")
    add("F07-F3", "Rubbing face level with the pivot, both senses", s, block(s, "ccw", 0.0), block(s, "cw", 0.0))
    s = Source("26, 29-40, 6-18", "24-27", fid="F07-F4")
    add("F07-F4", "Activity A001: six face heights, both senses", s,
        *[block(s, sense, mm / 1000.0) for mm in (0, 40, 200, 400, 600, 700) for sense in ("ccw", "cw")])

    lim = 0.24 / 0.35
    heights = (lim * (1 - 1e-6), lim * (1 - 1e-13), lim, lim * (1 + 1e-6))
    s = Source("26, 210-215", fid="F07-F5")
    add("F07-F5", "Self-grip boundary on both sides, and the same heights reversed", s,
        *([block(s, "ccw", c, w=0.0) for c in heights] + [block(s, "cw", c, w=0.0) for c in heights[1:]]),
        selfLockHeightM=lim)

    s = Source("44-47", fid="F07-F6")
    add("F07-F6", "Band preset, slack end on the lever", s, band(s))
    s = Source("48-52", fid="F07-F7")
    add("F07-F7", "Band preset, drum reversed", s, band(s, "ccw"))
    s = Source("53-54, 45, 49", fid="F07-F8")
    add("F07-F8", "Band: pull for 150 N.m, both senses", s, band(s, "cw", M=150.0), band(s, "ccw", M=150.0))

    s = Source("55-61")
    theta = 225.0 * DEG
    T2 = R.a_band(120.0, 0.5, 0.1, 0.2, 0.25, theta, -1, w300)["T2"]
    queries = []
    for frac in (0.0, 0.25, 0.5, 0.75, 1.0):
        psi = frac * theta
        T = T2 * math.exp(0.25 * psi)
        inp = band(Source(), "cw")["inputs"]
        queries.append(case(s, inp, {"status": "valid", "tensionN": T, "frictionPerRadianNPerRad": 0.25 * T},
                            {"tensionN": tol(600.0), "frictionPerRadianNPerRad": tol(600.0)}, query={"psiRad": psi}))
    add("F07-F9", "Activity A002: tension round the band (queries on F6)", s, *queries)

    s = Source("65-70", "34-36", fid="F07-F10")
    add("F07-F10", "Rope preset, one and a half turns and one turn", s, rope(s, turns=1.5), rope(s, turns=1.0))
    mu_rope = math.log(400.0 / 35.0) / (1.5 * 2.0 * math.pi)
    s = Source("71-86", fid="F07-F11")
    add("F07-F11", "Activity A003: the spring reading from the grip", s,
        *[rope(s, W=W, turns=1.5, mu=mu_rope) for W in (200.0, 400.0, 600.0)])

    s = Source("93-94", "42", fid="F07-F12")
    add("F07-F12", "Practice P004: pull for 60 N.m", s,
        *[block(s, sense, 0.05, a=0.75, b=0.3, r=0.15, mu=0.3, w=0.0, M=60.0) for sense in ("ccw", "cw")])
    s = Source("96-98", "43-44", fid="F07-F13")
    add("F07-F13", "Practice P005: band for 400 N.m", s,
        *[band(s, sense, a=0.8, b=0.12, r=0.25, mu=0.3, theta=270.0 * DEG, w=0.0, M=400.0) for sense in ("cw", "ccw")])
    s = Source("100-104", "45-47", fid="F07-F14")
    add("F07-F14", "Practice P006: rope brake, one turn", s,
        rope(s, W=650.0, Sr=48.0, D=1.5, d=0.025, w=180.0 * RPM, turns=1.0))

    p7 = {"F": 100.0, "a": 0.7, "b": 0.25, "r": 0.15, "w": 0.0}
    s = Source("105-127", "48-55", fid="F07-F15")
    add("F07-F15", "Practice P007: both senses, then close to and past gripping", s,
        block(s, "ccw", 0.08, mu=0.4, **p7), block(s, "cw", 0.08, mu=0.4, **p7),
        block(s, "ccw", 0.6, mu=0.4, **p7), block(s, "ccw", 0.0, mu=0.4, **p7),
        block(s, "ccw", 0.6, mu=0.42, **p7))

    s = Source("132-138", fid="F07-F16")
    add("F07-F16", "Assessment P101", s,
        block(s, "cw", 0.06, F=200.0, a=0.8, b=0.3, r=0.2, mu=0.3, w=400.0 * RPM))
    s = Source("139-142", "60", fid="F07-F17")
    add("F07-F17", "Assessment P102", s,
        *[block(s, sense, 0.05, a=0.6, b=0.25, r=0.18, mu=0.35, w=0.0, M=45.0) for sense in ("ccw", "cw")])
    p3 = {"F": 80.0, "a": 0.5, "b": 0.15, "r": 0.1, "w": 0.0}
    s = Source("143-164", "61-64", fid="F07-F18")
    add("F07-F18", "Assessment P103, and the new lining", s,
        block(s, "ccw", 0.1, mu=0.4, **p3), block(s, "cw", 0.1, mu=0.4, **p3), block(s, "ccw", 0.1, mu=0.6, **p3))
    s = Source("165-178", "65-68", fid="F07-F19")
    add("F07-F19", "Assessment P104: pivot below the face", s,
        *[block(s, sense, -0.08, F=120.0, a=0.6, b=0.2, r=0.15, mu=0.3, w=0.0) for sense in ("ccw", "cw")])
    s = Source("179-184", "69-71", fid="F07-F20")
    add("F07-F20", "Assessment P105", s,
        band(s, "cw", F=150.0, a=0.6, b=0.12, r=0.25, mu=0.3, theta=240.0 * DEG, w=0.0))
    s = Source("185-188", "72-73", fid="F07-F21")
    add("F07-F21", "Assessment P106", s,
        *[band(s, sense, a=0.9, b=0.1, r=0.3, mu=0.25, theta=210.0 * DEG, w=0.0, M=300.0) for sense in ("cw", "ccw")])
    s = Source("189-194", "74-76", fid="F07-F22")
    add("F07-F22", "Assessment P107", s, rope(s, W=500.0, Sr=60.0, D=0.9, d=0.018, w=300.0 * RPM))
    s = Source("195-201", "77-80", fid="F07-F23")
    add("F07-F23", "Assessment P108", s,
        rope(s, W=300.0, Sr=40.0, D=0.5, d=0.01, w=600.0 * RPM, turns=2.0))

    s = Source("207, 6-11, 19-25, 44-47", fid="F07-F24")
    add("F07-F24", "Smooth drum: no torque; a wanted torque is refused", s,
        block(s, mu=0.0), band(s, mu=0.0), block(s, mu=0.0, M=40.0))
    s = Source("208, 6-11, 44-47", fid="F07-F25")
    add("F07-F25", "No pull: no torque", s, block(s, F=0.0), band(s, F=0.0))
    s = Source("209, 6-11", fid="F07-F26")
    add("F07-F26", "Drum held still: as F1 with no heat", s, block(s, w=0.0), state="drum held still")
    s = Source("216-217, 6-11", fid="F07-F27")
    add("F07-F27", "Mirror: pivot below the face with the drum reversed", s, block(s, "cw", -0.04))

    s = Source("219-220, 6-40, 44-52", fid="F07-F28")
    prop = [block(s, sense, mm / 1000.0, w=0.0) for sense in ("ccw", "cw") for mm in (-300, -40, 0, 40, 300)]
    prop += [band(s, sense) for sense in ("ccw", "cw")]
    add("F07-F28", "Property over 12 cases: friction on the drum opposes its rotation", s, *prop,
        property="signedDrumTorqueNm times the drum sense (ccw +1, cw -1) is never positive")

    s = Source("221", fid="F07-F29")
    add("F07-F29", "Very small wrap", s, band(s, "cw", theta=1e-6 * DEG, w=0.0))
    s = Source("222-233", fid="F07-F30")
    add("F07-F30", "Upper corners of the domain", s,
        block(s, "ccw", 0.0, F=5000.0, a=3.0, b=0.01, r=1.0, mu=1.0, w=500.0),
        band(s, "cw", F=5000.0, a=3.0, b=0.005, r=1.0, mu=1.0, theta=359.0 * DEG, w=500.0))
    s = Source("234", fid="F07-F31")
    add("F07-F31", "Rope readings nearly equal", s, rope(s, Sr=399.999))
    s = Source("237, 6-11", fid="F07-F32")
    add("F07-F32", "Torque scales with the pull", s, block(s, F=360.0))

    b0 = block(Source())["inputs"]
    n0 = band(Source())["inputs"]
    r0 = rope(Source())["inputs"]

    def change(base, **kw):
        out = dict(base)
        out.update(kw)
        return out

    add("F07-F33", "Cross-field constraints", None,
        bad(change(b0, blockArmM=0.05, faceHeightM=-0.1), "f07.pivot-inside-drum"),
        bad(change(r0, springReadingN=400.0), "f07.spring-not-less-than-weight"),
        bad(change(r0, springReadingN=410.0), "f07.spring-not-less-than-weight"))
    out_of_range = [(b0, "pullN", 5001.0), (b0, "leverArmM", 0.04), (b0, "blockArmM", 0.009),
                    (b0, "faceHeightM", 1.01), (b0, "drumRadiusM", 0.019), (b0, "drumSpeedRadS", 501.0),
                    (n0, "wrapRad", 0.0), (n0, "wrapRad", 2.0 * math.pi), (r0, "ropeDiameterM", 0.11),
                    (change(r0, ropeTurns=1.5), "ropeTurns", 0.2), (change(r0, ropeTurns=1.5), "ropeTurns", 6.5)]
    rows = [bad(change(b0, mu=-0.01), "f07.mu-negative")]
    for base, key, value in out_of_range:
        row = bad(change(base, **{key: value}), "f07.out-of-range")
        row["expected"]["field"] = key
        rows.append(row)
    add("F07-F34", "One value outside its domain at a time", None, *rows)

    no_mu = {k: v for k, v in b0.items() if k != "mu"}
    psi_max = n0["wrapRad"]
    add("F07-F35", "Not a number, missing or unknown key, and queries with no answer", None,
        bad(change(b0, pullN="NaN"), "f07.not-valid"),
        bad(no_mu, "f07.not-valid"),
        bad(change(b0, targetTorqueNm=40.0), "f07.not-valid"),
        bad(change(b0, wrapRad=psi_max), "f07.not-valid"),
        bad(change(r0, ropeMu=0.25), "f07.not-valid"),
        bad(n0, "f07.angle-outside-wrap", "unsupported", {"psiRad": -0.01}),
        bad(n0, "f07.angle-outside-wrap", "unsupported", {"psiRad": psi_max + 0.01}),
        bad(b0, "f07.no-wrap", "unsupported", {"psiRad": 0.0}))

    add("F07-F36", "Answer rule of SSOT 3.6 on the printed answers and the slips", None, *answer_cases())
    fixtures[-1]["source"] = "f07:L239-L260; f07x:L82"
    return fixtures


def answer_cases():
    """The 20 checks of f07_reference.py section 8, read back from its own lines, plus the 74.1 N of the manuscript."""
    tolerances = {"force": (0.05, 0.01), "torque": (0.005, 0.01), "power": (0.5, 0.01),
                  "length": (0.00005, 0.002), "ratio": (0.0005, 0.002), "coefficient": (0.0005, 0.005)}
    q1 = R.a_block(200.0, 0.8, 0.30, 0.06, 0.20, 0.30, -1, 400.0 * RPM)
    q1s = R.a_block(200.0, 0.8, 0.30, 0.06, 0.20, 0.30, 1, 400.0 * RPM)
    q2a = R.a_block_pull(45.0, 0.6, 0.25, 0.05, 0.18, 0.35, 1)[1]
    q2b = R.a_block_pull(45.0, 0.6, 0.25, 0.05, 0.18, 0.35, -1)[1]
    q2z = R.a_block_pull(45.0, 0.6, 0.25, 0.0, 0.18, 0.35, 1)[1]
    q3 = (R.a_block(80.0, 0.5, 0.15, 0.10, 0.10, 0.40, 1, 0.0)["N"]
          / R.a_block(80.0, 0.5, 0.15, 0.10, 0.10, 0.40, -1, 0.0)["N"])
    q4a = R.a_block(120.0, 0.6, 0.20, -0.08, 0.15, 0.30, 1, 0.0)["M"]
    q4b = R.a_block(120.0, 0.6, 0.20, -0.08, 0.15, 0.30, -1, 0.0)["M"]
    q5 = R.a_band(150.0, 0.6, 0.12, 0.25, 0.30, 240.0 * DEG, -1, 0.0)["M"]
    q5s = R.a_band(150.0, 0.6, 0.12, 0.25, 0.30, 240.0 * DEG, 1, 0.0)["M"]
    q6a = R.a_band_pull(300.0, 0.9, 0.1, 0.3, 0.25, 210.0 * DEG, -1)[2]
    q6b = R.a_band_pull(300.0, 0.9, 0.1, 0.3, 0.25, 210.0 * DEG, 1)[2]
    q7 = R.a_rope(500.0, 60.0, 0.9, 0.018, 300.0 * RPM)
    q8 = R.a_rope(300.0, 40.0, 0.5, 0.010, 600.0 * RPM)
    mu8 = math.log(7.5) / (4.0 * math.pi)
    rows = [("force", q2a, 276.8), ("torque", q1["M"], 30.19), ("torque", q1["M"], q1s["M"]),
            ("power", q1["heat"], 1260.0), ("force", q2a, q2b), ("force", q2a, q2z),
            ("ratio", q3, 1.727), ("length", 0.15 / 0.40, 0.375), ("torque", q4b, 18.41), ("torque", q4b, q4a),
            ("torque", q5, 471.3), ("torque", q5, q5s), ("force", q6a, 74.07), ("force", q6a, q6b),
            ("power", q7["P"], 6340.0), ("power", q7["P"], q7["Pthin"]),
            ("power", q7["P"], 500.0 * 0.459 * 300.0 * RPM), ("coefficient", mu8, 0.1603),
            ("coefficient", mu8, math.log(7.5) / (2.0 * math.pi)), ("power", q8["P"], 4170.0),
            ("force", q6a, 74.1)]
    out = []
    for kind, expected, answer in rows:
        atol, rtol = tolerances[kind]
        out.append({"inputs": {"quantity": kind, "expected": expected, "answer": answer},
                    "expected": {"accepted": R.accept(expected, answer, atol, rtol)},
                    "tolerance": {"atol": atol, "rtol": rtol}})
    printed = LINES["f07"][239:259]
    for row, line in zip(out[1:2] + out[2:4] + out[:1] + out[4:20], printed):
        want = "answer %.6g: %s" % (row["inputs"]["answer"], "accepted" if row["expected"]["accepted"] else "rejected")
        if want not in line:
            sys.exit("answer case does not match the reference line: " + line)
    return out[1:4] + out[:1] + out[4:]


def main():
    data = {
        "topic": "F07",
        "title": "Brakes and dynamometers",
        "ssotRevision": "0.3",
        "status": "draft; T0 BLOCKED; not reviewed",
        "modelId": "f07-brake-dynamometer",
        "modelVersion": "0.1.0",
        "conventionId": "F-xy-ccw-v1",
        "units": "SI (m, N, N m, W, J, rad, rad/s); angles in radians; drumSense ccw or cw",
        "generator": "reference/make_fixtures.py, from reference/f07_reference.py; values computed, never typed",
        "sourceKey": "f07:Ln is line n of reference/f07_reference_output.txt; f07x:Ln of reference/f07_extra_output.txt",
        "toleranceKey": "{rtol, atol}: |actual - expected| <= atol + rtol |expected| (SSOT 5.1; for F36 the learner rule of 3.6); "
                        "'exact' for states, statuses, codes, inputs repeated and values that are zero by rule",
        "encoding": "the string \"NaN\" stands for a non-finite number, which JSON cannot hold; "
                    "noValue lists outputs that must be empty with the run's status and code",
        "fixtures": build(),
    }
    ids = [f["id"] for f in data["fixtures"]]
    if ids != ["F07-F%d" % k for k in range(37)]:
        sys.exit("fixture IDs are not F07-F0 to F07-F36")
    text = json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    target = HERE.parent / "draft" / "fixtures.json"
    target.write_bytes(text.encode("utf-8"))
    print("fixtures: %d; bytes: %d" % (len(ids), len(text.encode("utf-8"))))


if __name__ == "__main__":
    main()
