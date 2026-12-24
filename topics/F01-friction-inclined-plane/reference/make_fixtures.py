#!/usr/bin/env python3
"""Write ../draft/fixtures.json: the fixtures F01-F0 to F01-F41 of SSOT 5.1 as pure data.

Standard library only. Every expected number is computed by route A of the topic's own reference
module f01_reference.py (imported from this folder), and every one is looked up in the committed
output f01_reference_output.txt: "source" names the line on which its full-precision string (%.15g;
for an angle in radians, the string of its value in degrees) appears. A value that is not printed
there stops the script. Rule-based cases (invalid inputs, query domain) carry "rule (SSOT ...)".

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
import f01_reference as R  # noqa: E402

DEG, G, F = R.DEG, R.G, R.F
with open(os.path.join(HERE, "f01_reference_output.txt"), encoding="utf-8") as fh:
    OUT = fh.read().split("\n")


def _hit(line, tok):
    i = line.find(tok)
    while i >= 0:
        before = line[i - 1] if i > 0 else " "
        after = line[i + len(tok)] if i + len(tok) < len(line) else " "
        ok_before = not before.isdigit() and before != "." and (before != "-" or tok.startswith("-"))
        ok_after = not after.isdigit() and after not in ".e"
        if ok_before and ok_after:
            return True
        i = line.find(tok, i + 1)
    return False


def src(value, rng=None, angle=False):
    """Line of the output (1-based) holding the value; preferred range first, then the whole file."""
    toks = [F(value)] + ([F(value / DEG)] if angle else [])
    spans = ([range(rng[0] - 1, rng[1])] if rng else []) + [range(len(OUT))]
    for span in spans:
        for i in span:
            if any(_hit(OUT[i], t) for t in toks):
                return "f01:L%d" % (i + 1)
    raise SystemExit("make_fixtures: value %r not printed in the reference output (range %r)" % (value, rng))


def line_with(text, rng=None):
    spans = ([range(rng[0] - 1, rng[1])] if rng else []) + [range(len(OUT))]
    for span in spans:
        for i in span:
            if text in OUT[i]:
                return "f01:L%d" % (i + 1)
    raise SystemExit("make_fixtures: text %r not in the reference output" % text)


def inputs(m=40.0, al=20 * DEG, mus=0.30, muk=0.25, mode="given", Fa=0.0, th=0.0, g=G, L=2.0):
    d = {"massKg": m, "slopeRad": al, "muStatic": mus, "muKinetic": muk, "effortMode": mode}
    if mode == "given":
        d["effortN"] = Fa
    d.update({"effortAngleRad": th, "gravityMPerS2": g, "runLengthM": L})
    return d


UNITS = {"weightN": "N", "normalForceN": "N", "frictionNeededN": "N", "frictionLimitN": "N", "frictionN": "N",
         "frictionOnRampN": "N", "reactionN": "N", "reactionTiltRad": "rad", "accelerationMPerS2": "m/s2",
         "timeToRunEndS": "s", "speedAtRunEndMPerS": "m/s", "appliedForceN": "N", "frictionAngleRad": "rad",
         "effortStartUpN": "N", "normalAtStartUpN": "N", "effortLimitDownN": "N", "normalAtLimitDownN": "N",
         "leastEffortStartUpN": "N", "leastEffortAngleRad": "rad", "normalAtLeastEffortN": "N",
         "horizontalStartUpN": "N", "horizontalLimitDownN": "N", "displacementM": "m", "velocityMPerS": "m/s"}
CODES = {("up", "singular"): "f01.push-into-surface", ("up", "infeasible"): "f01.lifts-before-moving-up",
         ("down", "unsupported"): "f01.steep-pull-hold-not-given", ("down", "infeasible"): "f01.lifts-before-holding",
         ("least", "infeasible"): "f01.least-pull-lifts", ("hor", "singular"): "f01.push-into-surface"}


def solve(d):
    """Route A outputs of one run (SSOT 2.5), keyed as in 2.5."""
    m, al, mus, muk, th, g = d["massKg"], d["slopeRad"], d["muStatic"], d["muKinetic"], d["effortAngleRad"], d["gravityMPerS2"]
    W = m * g
    o = {"weightN": W, "frictionAngleRad": math.atan(mus)}
    fu, nu, su = R.a_up(W, al, mus, th)
    fd, nd, sd = R.a_down(W, al, mus, th)
    fm, phm, nm, sm = R.a_least(W, al, mus)
    hu, hd = R.a_horizontal(W, al, mus)
    o["_status"] = {"effortStartUpN": su, "effortLimitDownN": sd, "leastEffortStartUpN": sm,
                    "horizontalStartUpN": "valid" if hu is not None else "singular"}
    o.update(effortStartUpN=fu, normalAtStartUpN=nu, effortLimitDownN=fd, normalAtLimitDownN=nd,
             leastEffortStartUpN=fm, leastEffortAngleRad=phm, normalAtLeastEffortN=nm,
             horizontalStartUpN=hu, horizontalLimitDownN=hd)
    mode = d["effortMode"]
    o["_mode"] = mode
    Fa = d.get("effortN") if mode == "given" else (fu if mode == "start-up" else fd)
    o["appliedForceN"] = Fa
    r = R.a_state(m, al, mus, muk, Fa, th, g)
    o["normalForceN"] = r["N"]
    if r["state"] == "contact-lost":
        o["_run"] = ("infeasible", "f01.contact-lost")
        return o
    st = r["state"]
    if mode != "given" and mus == 0.0:
        st = "held"
    elif mode == "start-up":
        st = "impending-up"
    elif mode == "limit-down":
        st = "impending-down"
    o.update(state=st, frictionNeededNone=bool(r.get("nofriction")), frictionNeededN=r["need"],
             frictionLimitN=r["lim"], frictionN=r["Ff"], frictionOnRampN=0.0 - r["Ff"],
             reactionN=math.hypot(r["N"], r["Ff"]), reactionTiltRad=math.atan2(abs(r["Ff"]), r["N"]),
             accelerationMPerS2=r["a"])
    o["_run"] = ("valid", None)
    if st.startswith("sliding"):
        tL, vL = R.a_slide(r["a"], d["runLengthM"])
        o.update(timeToRunEndS=tL, speedAtRunEndMPerS=vL)
        o["_run"] = ("event-limited", None) if tL <= 60.0 else ("valid", None)
    return o


def exp(o, keys, rng):
    """Expected entries for the listed keys of a run's outputs."""
    out = []
    for k in keys:
        if k == "state":
            where = "rule (SSOT 2.6 (v): the state of the effort mode)"
            if o["_mode"] == "given":
                inside = [i for i in range(rng[0] - 1, rng[1]) if o["state"] in OUT[i]]
                where = "f01:L%d" % (inside[0] + 1) if inside else line_with("-> " + o["state"])
            out.append({"output": "state", "value": o["state"], "source": where})
            continue
        if k == "frictionNeededNone":
            out.append({"output": k, "value": o[k], "source": line_with("no friction needed", rng) if o[k] else "rule (SSOT 2.6)"})
            continue
        st = o["_status"].get(k, "valid")
        if st != "valid":
            side = {"effortStartUpN": "up", "effortLimitDownN": "down", "leastEffortStartUpN": "least", "horizontalStartUpN": "hor"}[k]
            word = {"up": "start up", "down": "limit down", "least": "least effort", "hor": "horizontal"}[side]
            txt = {"singular": "singular", "infeasible": "infeasible", "unsupported": "unsupported"}[st]
            out.append({"output": k, "status": st, "code": CODES[(side, st)],
                        "source": line_with(txt, rng) if side != "up" or st != "singular" else line_with("start up -> singular", rng)})
            continue
        unit = UNITS[k]
        out.append({"output": k, "value": o[k], "unit": unit, "source": src(o[k], rng, angle=(unit == "rad"))})
    return out


def status(o, src_text="rule (SSOT 2.6)"):
    s, c = o["_run"]
    return {"status": s, "code": c, "source": src_text}


def case(label, d, keys, rng, query=None, extra=None, st_src="rule (SSOT 2.6)"):
    o = solve(d)
    e = exp(o, keys, rng)
    if query:
        a = o["accelerationMPerS2"]
        for t in query:
            if t == "tL":
                t = o["timeToRunEndS"]
            e.append({"output": "displacementM", "atTimeS": t, "value": 0.5 * a * t * t + 0.0, "unit": "m",
                      "source": src(0.5 * a * t * t + 0.0, rng)})
            e.append({"output": "velocityMPerS", "atTimeS": t, "value": a * t + 0.0, "unit": "m/s",
                      "source": src(a * t + 0.0, rng)})
    if extra:
        e += extra
    c = {"label": label, "inputs": d, "query": [x if x != "tL" else "end of run" for x in query] if query else None,
         "expected": e, "expectedStatus": status(o, st_src)}
    if o["_run"][0] == "event-limited" and "timeToRunEndS" in keys:
        c["expectedEvents"] = [{"event": "end-of-run", "atTimeS": o["timeToRunEndS"], "source": src(o["timeToRunEndS"], rng)}]
    return c


def fixture(fid, purpose, cases, **more):
    f = {"id": fid, "purpose": purpose}
    base = cases[0]
    for k in ("inputs", "query", "expected", "expectedStatus", "expectedEvents"):
        if k in base:
            f[k] = base[k]
    if base.get("label"):
        f["label"] = base["label"]
    if len(cases) > 1:
        f["variants"] = cases[1:]
    f.update(more)
    return f


def rule_case(label, d, st, code, field=None):
    s = {"status": st, "code": code, "source": "rule (SSOT 2.2, 2.6)"}
    if field:
        s["field"] = field
    return {"label": label, "inputs": d, "query": None, "expected": [], "expectedStatus": s}


def prop(name, value, rng, unit):
    return {"property": name, "value": value, "unit": unit, "source": src(value, rng)}


ST = ["state", "normalForceN", "frictionNeededN", "frictionLimitN", "frictionN"]
EFF_ALONG = ["effortStartUpN", "normalAtStartUpN", "effortLimitDownN"]
FX = []
W40 = 40.0 * G
t30 = math.tan(math.pi / 6)
ph = math.atan(0.30)

FX.append(fixture("F01-F0", "Starter hand-check kept, executed 22 December 2026, correct", [
    case("10 kg on 30 deg, mu_s = mu_k = tan 30 deg", inputs(10.0, 30 * DEG, t30, t30), ["weightN"] + ST, (223, 227)),
    case("mu_s = mu_k = 0.5", inputs(10.0, 30 * DEG, 0.5, 0.5), ST + ["accelerationMPerS2"], (228, 232)),
    case("mu_s = mu_k = 0.6", inputs(10.0, 30 * DEG, 0.6, 0.6), ST, (233, 235))]))
FX.append(fixture("F01-F1", "Ordinary nominal case, slide", [
    case("preset 20 deg, no push", inputs(), ["weightN", "frictionAngleRad"] + ST + ["frictionOnRampN", "reactionN", "reactionTiltRad",
         "accelerationMPerS2", "timeToRunEndS", "speedAtRunEndMPerS"], (5, 12), query=[0.5, 1.0, "tL"])]))
FX[-1]["expected"] = [e if "atTimeS" not in e else dict(e, source=src(e["value"], (292, 297))) for e in FX[-1]["expected"]]
FX.append(fixture("F01-F2", "Efforts along the plane", [case("preset, theta = 0", inputs(), EFF_ALONG, (13, 14))]))
FX.append(fixture("F01-F3", "Least and horizontal efforts", [case("preset", inputs(), ["leastEffortStartUpN", "leastEffortAngleRad",
    "normalAtLeastEffortN", "horizontalStartUpN", "horizontalLimitDownN"], (15, 16))]))
FX.append(fixture("F01-F4", "Contact boundary, both sides", [
    case("pull straight off with W cos(alpha)", inputs(Fa=W40 * math.cos(20 * DEG), th=90 * DEG), [], (17, 18),
         st_src=line_with("contact-lost", (17, 17))),
    case("pull straight off with W cos(alpha) - 1e-6 N", inputs(Fa=W40 * math.cos(20 * DEG) - 1e-6, th=90 * DEG), ["state", "normalForceN"], (282, 282))]))
FX.append(fixture("F01-F5", "Pull straight off; misconception M-d", [
    case("preset, pull 300 N at 90 deg", inputs(Fa=300.0, th=90 * DEG), ST + ["accelerationMPerS2", "timeToRunEndS", "speedAtRunEndMPerS",
         "effortStartUpN", "effortLimitDownN"], (19, 25))]))
FX.append(fixture("F01-F6", "Held case, friction not mu N; stays by itself", [
    case("entry 15 deg", inputs(al=15 * DEG), ST + ["reactionN", "reactionTiltRad", "effortStartUpN", "effortLimitDownN"], (26, 30))]))
FX.append(fixture("F01-F7", "Held cases; zero friction", [
    case("10 deg", inputs(al=10 * DEG), ST, (31, 33)),
    case("0 deg", inputs(al=0.0), ["state", "frictionNeededNone", "frictionN", "frictionLimitN"], (34, 36))]))
FX.append(fixture("F01-F8", "Angle of repose boundary", [
    case("slope = atan 0.3", inputs(al=ph), ST + ["reactionTiltRad"], (37, 39))]))
FX.append(fixture("F01-F9", "Friction changes direction", [
    case("push W sin(alpha) along the plane", inputs(Fa=W40 * math.sin(20 * DEG)), ["state", "frictionNeededNone", "normalForceN"], (40, 42))]))
fu0 = R.a_up(W40, 20 * DEG, 0.30, 0.0)[0]
fd0 = R.a_down(W40, 20 * DEG, 0.30, 0.0)[0]
fm0 = R.a_least(W40, 20 * DEG, 0.30)[0]
half = 1e-12 * (W40 + fu0) * 0.5
FX.append(fixture("F01-F10", "Mode equivalence; classification band", [
    case("F = F_u along", inputs(Fa=fu0), ["state", "frictionN"], (43, 45)),
    case("F = F_d along", inputs(Fa=fd0), ["state", "frictionN"], (46, 48)),
    case("F = F_min at theta = phi_s", inputs(Fa=fm0, th=ph), ["state", "normalForceN", "frictionN"], (49, 51)),
    case("mode start-up, theta = 0", inputs(mode="start-up"), ["state", "appliedForceN", "frictionN"], (43, 45)),
    case("mode limit-down, theta = 0", inputs(mode="limit-down"), ["state", "appliedForceN", "frictionN"], (46, 48)),
    case("F = F_u - half the band", inputs(Fa=fu0 - half), ["state"], (277, 277)),
    case("F = F_u + half the band", inputs(Fa=fu0 + half), ["state"], (279, 279)),
    case("F = F_u - 1e-6 N", inputs(Fa=fu0 - 1e-6), ["state"], (276, 276)),
    case("F = F_u + 1e-6 N", inputs(Fa=fu0 + 1e-6), ["state"], (280, 280))]))
a001 = [case("A001 slope %s deg" % F(x), inputs(al=x * DEG), ST + (["accelerationMPerS2", "timeToRunEndS"] if x >= 17 else []),
             (n, n)) for x, n in ((0.0, 56), (5.0, 57), (10.0, 58), (15.0, 59), (16.5, 60), (17.0, 61), (20.0, 62), (25.0, 63), (30.0, 64))]
FX.append(fixture("F01-F11", "Activity A001", a001, sweep={"vary": "slopeRad", "fromDeg": 0, "toDeg": 30, "stepDeg": 0.5,
    "expect": "held for every slope up to 16.5 deg; sliding-down for every slope from 17 deg", "source": line_with("held for every slope")}))
a002 = [case("A002 push %s N" % F(10.0 * i), inputs(Fa=10.0 * i), ["state", "frictionNeededN", "frictionN", "accelerationMPerS2"],
             (66 + i, 66 + i)) for i in range(31)]
FX.append(fixture("F01-F12", "Activity A002", a002))
a003 = [case("A003 rope %d deg" % i, inputs(mode="start-up", th=i * DEG), ["state", "appliedForceN", "normalAtStartUpN"], (100 + k, 100 + k))
        for k, i in enumerate((0, 10, 16, 17, 18, 25, 30, 40, 50))]
FX.append(fixture("F01-F13", "Activity A003, hold mark", a003, sweep={"vary": "effortAngleRad", "fromDeg": 0, "toDeg": 50, "stepDeg": 1,
    "expect": "every effortStartUpN valid; the least of the 51 at 17 deg; falls to it and rises after it", "source": line_with("least of the 51")},
    properties=[prop("least effortStartUpN of the 51 rope angles (at 17 deg)", R.a_up(W40, 20 * DEG, 0.30, 17 * DEG)[0], (99, 99), "N"),
                prop("that least minus leastEffortStartUpN", R.a_up(W40, 20 * DEG, 0.30, 17 * DEG)[0] - fm0, (109, 109), "N")]))
FX.append(fixture("F01-F14", "Worked case P001 (= F1 and F2)", [
    case("P001", inputs(), ST + ["accelerationMPerS2", "timeToRunEndS", "speedAtRunEndMPerS"] + EFF_ALONG, (112, 121))]))
FX.append(fixture("F01-F15", "Worked case P002", [
    case("P002, theta = 0", inputs(60.0, 12 * DEG, 0.25, 0.25), ["weightN", "frictionAngleRad"] + ST + ["effortStartUpN", "effortLimitDownN",
         "leastEffortStartUpN", "normalAtLeastEffortN", "horizontalStartUpN", "horizontalLimitDownN"], (122, 133)),
    case("P002, rope at 25 deg", inputs(60.0, 12 * DEG, 0.25, 0.25, th=25 * DEG), ["effortStartUpN", "normalAtStartUpN", "effortLimitDownN",
         "normalAtLimitDownN"], (127, 128))]))
mu3 = math.tan(25 * DEG)
FX.append(fixture("F01-F16", "Worked case P003; mass independence", [
    case("8 kg at 15 deg", inputs(8.0, 15 * DEG, mu3, mu3), ST, (136, 138)),
    case("16 kg at 15 deg", inputs(16.0, 15 * DEG, mu3, mu3), ["state", "frictionN", "frictionLimitN"], (139, 141)),
    case("8 kg at 25 deg", inputs(8.0, 25 * DEG, mu3, mu3), ["state", "frictionN"], (142, 144)),
    case("16 kg at 25 deg", inputs(16.0, 25 * DEG, mu3, mu3), ["state", "frictionN"], (145, 147))],
    properties=[prop("frictionN / frictionLimitN at 15 deg", R.a_state(8.0, 15 * DEG, mu3, mu3, 0.0, 0.0)["Ff"] / R.a_state(8.0, 15 * DEG, mu3, mu3, 0.0, 0.0)["lim"], (148, 148), "1")]))
FX.append(fixture("F01-F17", "Practice case P004", [
    case("P004", inputs(25.0, 35 * DEG, 0.40, 0.40), ["weightN", "frictionAngleRad", "effortStartUpN", "normalAtStartUpN", "effortLimitDownN",
         "horizontalStartUpN", "horizontalLimitDownN", "state", "accelerationMPerS2"], (149, 157))]))
FX.append(fixture("F01-F18", "Practice case P005", [
    case("P005, no push", inputs(15.0, 10 * DEG, 0.35, 0.30), ST + ["effortStartUpN", "effortLimitDownN"], (158, 171)),
    case("P005, push 20 N", inputs(15.0, 10 * DEG, 0.35, 0.30, Fa=20.0), ["state", "frictionN"], (162, 164)),
    case("P005, push 90 N, run length 1.5 m", inputs(15.0, 10 * DEG, 0.35, 0.30, Fa=90.0, L=1.5),
         ["state", "frictionN", "accelerationMPerS2", "timeToRunEndS", "speedAtRunEndMPerS"], (165, 169))]))
FX.append(fixture("F01-F19", "Practice case P006", [
    case("P006, rope at 30 deg", inputs(35.0, 10 * DEG, 0.15, 0.15, th=30 * DEG), ["weightN", "frictionAngleRad", "effortStartUpN",
         "normalAtStartUpN", "effortLimitDownN", "leastEffortStartUpN", "normalAtLeastEffortN"], (172, 179)),
    case("P006, along the slope", inputs(35.0, 10 * DEG, 0.15, 0.15), ["effortStartUpN", "effortLimitDownN"], (176, 177))]))
FX.append(fixture("F01-F20", "Practice case P007", [
    case("P007", inputs(2.5, 30 * DEG, 0.62, 0.62), ["frictionAngleRad"] + ST, (180, 184))]))


def slips(*items):
    return [{"slip": name, "value": v, "unit": unit, "source": src(v, rng)} for name, v, unit, rng in items]


r101 = R.a_state(30.0, 25 * DEG, 0.55, 0.45, 50.0, 0.0)
FX.append(fixture("F01-F21", "Assessment answer P101", [
    case("P101", inputs(30.0, 25 * DEG, 0.55, 0.45, Fa=50.0), ST, (187, 191)),
    case("P101 (b), level floor", inputs(20.0, 0.0, 0.50, 0.45, Fa=98.1), ST, (421, 423))],
    slips=slips(("mu_k N", 0.45 * r101["N"], "N", (191, 191)), ("W sin(alpha)", 30.0 * G * math.sin(25 * DEG), "N", (191, 191)))))
Wb = 12.0 * G
Nw = Wb * math.cos(8 * DEG)
r102 = R.a_state(12.0, 8 * DEG, 0.40, 0.32, 80.0, 30 * DEG)
FX.append(fixture("F01-F22", "Assessment answer P102", [
    case("P102", inputs(12.0, 8 * DEG, 0.40, 0.32, Fa=80.0, th=30 * DEG), ST + ["accelerationMPerS2"], (192, 198))],
    slips=slips(("friction with N taken as W cos(alpha)", 0.32 * Nw, "N", (197, 197)),
                ("acceleration with N taken as W cos(alpha)", (80 * math.cos(30 * DEG) - Wb * math.sin(8 * DEG) - 0.32 * Nw) / 12.0, "m/s2", (197, 197)),
                ("acceleration with mu_s N", (80 * math.cos(30 * DEG) - Wb * math.sin(8 * DEG) - r102["lim"]) / 12.0, "m/s2", (197, 197)))))
FX.append(fixture("F01-F23", "Assessment answer P103", [
    case("P103", inputs(50.0, 30 * DEG, 0.20, 0.20), ["effortStartUpN", "effortLimitDownN", "normalAtStartUpN"], (199, 202))]))
W5 = 20.0 * G
FX.append(fixture("F01-F24", "Assessment answer P104", [
    case("P104", inputs(20.0, 25 * DEG, 0.30, 0.30), ["horizontalStartUpN", "horizontalLimitDownN", "effortStartUpN", "effortLimitDownN"], (203, 207))],
    slips=slips(("W (tan(alpha) + mu_s)", W5 * (math.tan(25 * DEG) + 0.3), "N", (207, 207)), ("W (tan(alpha) - mu_s)", W5 * (math.tan(25 * DEG) - 0.3), "N", (207, 207)))))
FX.append(fixture("F01-F25", "Assessment answer P105", [
    case("P105, along the ramp", inputs(45.0, 15 * DEG, 0.36, 0.36), ["effortStartUpN", "leastEffortStartUpN", "leastEffortAngleRad"], (208, 213)),
    case("P105, rope at 20 deg", inputs(45.0, 15 * DEG, 0.36, 0.36, th=20 * DEG), ["effortStartUpN"], (210, 210)),
    case("P105, rope at 35 deg", inputs(45.0, 15 * DEG, 0.36, 0.36, th=35 * DEG), ["effortStartUpN"], (211, 211)),
    case("P105, horizontal", inputs(45.0, 15 * DEG, 0.36, 0.36, th=-15 * DEG), ["effortStartUpN"], (212, 212))]))
FX.append(fixture("F01-F26", "Assessment answer P106", [
    case("P106, 1 kg on 26 deg", inputs(1.0, 26 * DEG, 0.45, 0.45), ["frictionAngleRad", "state", "accelerationMPerS2"], (214, 220))]))
thb = (ph / DEG - 90.0 + 0.1) * DEG
FX.append(fixture("F01-F27", "Singular effort", [
    case("preset, theta = -80 deg", inputs(th=-80 * DEG), ["effortStartUpN", "effortLimitDownN", "normalAtLimitDownN"], (236, 238)),
    case("preset, theta = phi_s - 90 deg + 0.1 deg", inputs(th=thb), ["effortStartUpN"], (239, 239))],
    properties=[{"property": "effortStartUpN is singular for theta at or below phi_s - 90 deg, deg", "value": ph / DEG - 90.0, "unit": "deg",
                 "source": src(ph / DEG - 90.0, (236, 236))}]))
FX.append(fixture("F01-F28", "Infeasible and unsupported efforts; vertical-pull boundary", [
    case("preset, theta = 80 deg", inputs(th=80 * DEG), ["effortStartUpN", "effortLimitDownN"], (242, 243)),
    case("preset, theta = 75 deg", inputs(th=75 * DEG), ["effortStartUpN", "effortLimitDownN"], (246, 247))],
    properties=[{"property": "start-up formula at theta = 80 deg (not an output: the status is infeasible), N",
                 "value": R.a_up(W40, 20 * DEG, 0.30, 80 * DEG)[0], "unit": "N", "source": src(R.a_up(W40, 20 * DEG, 0.30, 80 * DEG)[0], (242, 242))},
                {"property": "normal force that formula would need (negative: the crate lifts off), N",
                 "value": R.a_up(W40, 20 * DEG, 0.30, 80 * DEG)[1], "unit": "N", "source": src(R.a_up(W40, 20 * DEG, 0.30, 80 * DEG)[1], (242, 242))},
                {"property": "pull direction from which the start-up effort lifts the crate: 90 deg - alpha = 70 deg",
                    "value": 70.0, "unit": "deg", "source": line_with("lifts the crate for pulls at or above")}]))
FX.append(fixture("F01-F29", "Least-effort domain boundary", [
    case("60 deg, mu_s 1.5", inputs(al=60 * DEG, mus=1.5, muk=0.25), ["leastEffortStartUpN", "horizontalStartUpN"], (249, 249)),
    case("60 deg, mu_s tan 30 deg", inputs(al=60 * DEG, mus=t30, muk=0.25), ["leastEffortStartUpN", "horizontalStartUpN"], (250, 250)),
    case("59.9 deg, mu_s tan 30 deg", inputs(al=59.9 * DEG, mus=t30, muk=0.25), ["leastEffortStartUpN"], (251, 251))]))
fs = R.a_up(W40, 10 * DEG, 0.0, 0.0)[0]
FX.append(fixture("F01-F30", "Zero friction; smooth sentence", [
    case("smooth, level", inputs(al=0.0, mus=0.0, muk=0.0), ["state", "frictionNeededNone"], (253, 255)),
    case("smooth, 10 deg", inputs(al=10 * DEG, mus=0.0, muk=0.0), ["state", "frictionN", "accelerationMPerS2", "timeToRunEndS",
         "speedAtRunEndMPerS", "effortStartUpN", "effortLimitDownN"], (256, 263)),
    case("smooth, 10 deg, push F_u along", inputs(al=10 * DEG, mus=0.0, muk=0.0, Fa=fs), ["state"], (254, 254))]))
FX[-1]["variants"][1]["expected"][0]["source"] = "rule (SSOT 2.4 smooth ramp, 2.6)"
FX.append(fixture("F01-F31", "Symmetry property", [
    case("level floor, preset coefficients", inputs(al=0.0), ["effortStartUpN", "effortLimitDownN"], (264, 267))],
    properties=[{"property": "effortStartUpN + effortLimitDownN", "value": 0.0, "unit": "N", "source": line_with("F_u + F_d = 0 N")}]))
FX.append(fixture("F01-F32", "Mass independence property", [
    case("m = 0.1 kg at 15 deg", inputs(0.1, 15 * DEG), ["state"], (269, 269)),
    case("m = 40 kg at 15 deg", inputs(40.0, 15 * DEG), ["state"], (270, 270)),
    case("m = 1000 kg at 15 deg", inputs(1000.0, 15 * DEG), ["state"], (271, 271))],
    properties=[prop("frictionN / frictionLimitN, the same for the three masses", R.a_state(40.0, 15 * DEG, 0.3, 0.25, 0.0, 0.0)["Ff"] / R.a_state(40.0, 15 * DEG, 0.3, 0.25, 0.0, 0.0)["lim"], (269, 271), "1")]))
FX[-1]["expected"][0]["source"] = "f01:L269"
FX[-1]["variants"][0]["expected"][0]["source"] = "f01:L270"
FX[-1]["variants"][1]["expected"][0]["source"] = "f01:L271"
FX.append(fixture("F01-F33", "Gravity range ends", [
    case("g = 9.78", inputs(g=9.78), ["state", "normalForceN", "accelerationMPerS2"], (273, 273)),
    case("g = 9.84", inputs(g=9.84), ["state", "normalForceN", "accelerationMPerS2"], (274, 274))]))
for c in [FX[-1]] + FX[-1]["variants"]:
    c["expected"][0]["source"] = line_with("g=%s" % F(c["inputs"]["gravityMPerS2"]))
worst = max(math.atan2(abs(R.a_state(40.0, 0.5 * i * DEG, 0.3, 0.25, 0.0, 0.0)["Ff"]), R.a_state(40.0, 0.5 * i * DEG, 0.3, 0.25, 0.0, 0.0)["N"]) for i in range(34))
FX.append(fixture("F01-F34", "Friction-angle property", [
    case("preset coefficients at the friction angle", inputs(al=ph), ["reactionTiltRad", "frictionAngleRad"], (287, 287))],
    properties=[{"property": "greatest reactionTiltRad over the held slopes of A001 (less than frictionAngleRad)", "value": worst,
                 "unit": "rad", "source": src(worst, (286, 286), angle=True)}]))
pre = solve(inputs())
tL = pre["timeToRunEndS"]
FX.append(fixture("F01-F35", "Query domain", [
    {"label": "preset run", "inputs": inputs(), "query": [-0.01, tL, tL + 0.001],
     "expected": [{"atTimeS": -0.01, "status": "unsupported", "code": "f01.time-out-of-range", "source": "rule (SSOT 2.6, 2.8)"},
                  {"atTimeS": tL, "status": "valid", "output": "displacementM", "value": 0.5 * pre["accelerationMPerS2"] * tL * tL + 0.0,
                   "unit": "m", "source": src(0.5 * pre["accelerationMPerS2"] * tL * tL + 0.0, (296, 296))},
                  {"atTimeS": tL + 0.001, "status": "unsupported", "code": "f01.time-out-of-range", "source": src(tL + 0.001, (297, 297))}],
     "expectedStatus": {"status": "event-limited", "code": None, "source": "rule (SSOT 2.6)"}},
    {"label": "entry run (held)", "inputs": inputs(al=15 * DEG), "query": [10.0, 60.0, 60.001],
     "expected": [{"atTimeS": 10.0, "status": "valid", "output": "displacementM", "value": 0.0, "unit": "m", "source": line_with("at t=10 s: s=0 m")},
                  {"atTimeS": 10.0, "status": "valid", "output": "velocityMPerS", "value": 0.0, "unit": "m/s", "source": line_with("at t=10 s: s=0 m")},
                  {"atTimeS": 60.0, "status": "valid", "output": "displacementM", "value": 0.0, "unit": "m", "source": "rule (SSOT 2.8)"},
                  {"atTimeS": 60.001, "status": "unsupported", "code": "f01.time-out-of-range", "source": "rule (SSOT 2.8)"}],
     "expectedStatus": {"status": "valid", "code": None, "source": "rule (SSOT 2.6)"}}]))
FX.append(fixture("F01-F36", "Cross-field constraint", [rule_case("preset with mu_k = 0.35", inputs(muk=0.35), "invalid-input", "f01.kinetic-above-static")]))
bad = [("m = 0", dict(massKg=0.0), "f01.mass-not-positive", None), ("m = -1", dict(massKg=-1.0), "f01.mass-not-positive", None),
       ("m = 1000.5", dict(massKg=1000.5), "f01.out-of-range", "massKg"), ("alpha = -0.01 rad", dict(slopeRad=-0.01), "f01.out-of-range", "slopeRad"),
       ("alpha = pi/3 + 0.01 rad", dict(slopeRad=math.pi / 3 + 0.01), "f01.out-of-range", "slopeRad"),
       ("mu_s = -0.1", dict(muStatic=-0.1), "f01.mu-negative", None), ("theta = pi/2 + 0.001 rad", dict(effortAngleRad=math.pi / 2 + 0.001), "f01.out-of-range", "effortAngleRad"),
       ("F = 100001 N", dict(effortN=100001.0), "f01.out-of-range", "effortN"), ("g = 9.7", dict(gravityMPerS2=9.7), "f01.out-of-range", "gravityMPerS2"),
       ("L = 0", dict(runLengthM=0.0), "f01.out-of-range", "runLengthM")]
FX.append(fixture("F01-F37", "Single-field domains", [rule_case(lab, dict(inputs(), **ch), "invalid-input", code, fld) for lab, ch, code, fld in bad]))
d_nan = dict(inputs(), effortN="NaN")
d_missing = {k: v for k, v in inputs().items() if k != "slopeRad"}
d_extra = dict(inputs(), mu=0.3)
d_mode = dict(inputs(mode="start-up"), effortN=100.0)
FX.append(fixture("F01-F38", "Non-finite, missing, unknown keys; mode schema", [
    rule_case("effortN not finite (the string \"NaN\" stands for a NaN double)", d_nan, "invalid-input", "f01.not-valid", "effortN"),
    rule_case("slopeRad missing", d_missing, "invalid-input", "f01.not-valid", "slopeRad"),
    rule_case("unknown key mu", d_extra, "invalid-input", "f01.not-valid", "mu"),
    rule_case("mode start-up with effortN present", d_mode, "invalid-input", "f01.not-valid", "effortN")]))
FX.append(fixture("F01-F39", "Effort status carried to the run", [
    {"label": "mode start-up, theta = -80 deg", "inputs": inputs(mode="start-up", th=-80 * DEG), "query": None, "expected": [],
     "expectedStatus": {"status": "singular", "code": "f01.push-into-surface", "source": line_with("start up -> singular", (237, 237))}},
    {"label": "mode start-up, theta = 80 deg", "inputs": inputs(mode="start-up", th=80 * DEG), "query": None, "expected": [],
     "expectedStatus": {"status": "infeasible", "code": "f01.lifts-before-moving-up", "source": line_with("(infeasible)", (242, 242))}},
    {"label": "mode limit-down, theta = 80 deg", "inputs": inputs(mode="limit-down", th=80 * DEG), "query": None, "expected": [],
     "expectedStatus": {"status": "unsupported", "code": "f01.steep-pull-hold-not-given", "source": line_with("unsupported", (243, 243))}}]))
s17 = solve(inputs(al=17 * DEG))
FX.append(fixture("F01-F40", "Sampling policy", [
    case("A001 at 17 deg, the slowest slide of the presets", inputs(al=17 * DEG), ["accelerationMPerS2", "timeToRunEndS"], (288, 289))],
    properties=[{"property": "export grid step of the preset run (t_L / 100), s", "value": tL / 100.0, "unit": "s", "source": src(tL / 100.0, (297, 297))}]))


def per_weight_case(label, al, mus, rng):
    r = R.a_per_weight(al, mus, -al)
    e = []
    if r["hu"] is None:
        e.append({"output": "horizontalStartUpPerWeight", "status": "singular", "code": "f01.push-into-surface", "source": line_with("singular", rng)})
    else:
        e.append({"output": "horizontalStartUpPerWeight", "value": r["hu"], "unit": "1", "source": src(r["hu"], rng)})
    e.append({"output": "horizontalLimitDownPerWeight", "value": r["hd"], "unit": "1", "source": src(r["hd"], rng)})
    if rng[0] < 395:
        e.append({"output": "leastEffortPerWeight", "value": r["least"][0], "unit": "1", "source": src(r["least"][0], rng)})
    where = line_with("no push: " + r["state"], rng)
    e.append({"output": "noPushState", "value": r["state"].split(" ")[0], "source": where})
    e.append({"output": "frictionNeededNone", "value": r["state"].startswith("held ("), "source": where})
    return {"label": label, "inputs": {"slopeRad": al, "muStatic": mus, "effortAngleRad": -al}, "query": None, "expected": e,
            "expectedStatus": {"status": "valid", "code": None, "source": "rule (SSOT 2.7)"}}


lam = math.atan(0.006 / (math.pi * 0.027))
FX.append(fixture("F01-F41", "Consumption contract offered to F02: perWeight (SSOT 2.7)", [
    per_weight_case("F02 preset lead angle, mu 0.15, horizontal", lam, 0.15, (385, 388)),
    per_weight_case("preset crate, 20 deg, mu_s 0.30, horizontal", 20 * DEG, 0.30, (389, 392)),
    per_weight_case("level, mu_s 0.15", 0.0, 0.15, (395, 395)),
    per_weight_case("at the friction angle atan 0.15", math.atan(0.15), 0.15, (396, 396)),
    per_weight_case("30 deg, mu_s 0.15", 30 * DEG, 0.15, (397, 397)),
    per_weight_case("60 deg, mu_s 1.5", 60 * DEG, 1.5, (398, 398))],
    properties=[{"property": "108 N.m (W d_m/2 of F02's preset) times horizontalStartUpPerWeight of the first case, N.m",
                 "value": 108.0 * R.a_per_weight(lam, 0.15, -lam)["hu"], "unit": "N.m", "source": src(108.0 * R.a_per_weight(lam, 0.15, -lam)["hu"], (393, 393))},
                {"property": "108 N.m times horizontalLimitDownPerWeight of the first case, N.m",
                 "value": 108.0 * R.a_per_weight(lam, 0.15, -lam)["hd"], "unit": "N.m", "source": src(108.0 * R.a_per_weight(lam, 0.15, -lam)["hd"], (393, 393))}]))

ORDER = ("output", "value", "unit", "atol", "rtol", "source")


def tolerance_of(e, inp):
    """(atol, rtol) of one numeric expected entry: the formulas of SSOT 5.1, evaluated for the case."""
    g = inp.get("gravityMPerS2", G)
    atol = {"N": lambda: 1e-9 * inp["massKg"] * g, "m/s2": lambda: 1e-9 * g, "rad": lambda: 1e-12,
            "s": lambda: 1e-9, "m": lambda: 1e-9, "m/s": lambda: 1e-9, "1": lambda: 1e-9}[e["unit"]]()
    return atol, 1e-9


def with_tolerances(part):
    out = []
    for e in part.get("expected", []):
        v = e.get("value")
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            out.append(e)
            continue
        atol, rtol = tolerance_of(e, part["inputs"])
        d = dict(e, atol=atol, rtol=rtol)
        ordered = {k: d[k] for k in ORDER}
        ordered.update({k: d[k] for k in d if k not in ORDER})
        out.append(ordered)
    part["expected"] = out


for fx in FX:
    for part in [fx] + fx.get("variants", []):
        with_tolerances(part)

DOC = {
    "topicId": "F01",
    "ssotRevision": "0.3",
    "generatedBy": "reference/make_fixtures.py",
    "referenceOutput": "reference/f01_reference_output.txt",
    "status": "draft; T0 BLOCKED; not approved",
    "conventions": {"inputs": "SI; an angle given in degrees in SSOT 5.1 is that value times pi/180 in double precision",
                    "signs": "up the slope positive; theta from the up-slope direction, positive away from the surface",
                    "defaults": "g = 9.81, L = 2, mode given, theta = 0, F = 0 unless the inputs say otherwise",
                    "shape": "inputs, query, expected, expectedStatus belong to the fixture's first case; further cases are in variants, each with the same keys",
                    "source": "f01:Ln is line n of the reference output, where the value's %.15g string (degrees for an angle in rad) is printed"},
    "tolerance": {"rule": "each numeric expected entry carries its own atol and rtol, |actual - expected| <= "
                          "atol + rtol*|expected|; the atol formulas are SSOT 5.1, evaluated for that case",
                  "exact": "states, statuses, codes and events"},
    "fixtures": FX,
}


# Added for the lesson screens (runtime wave 2): a second block beside the fixtures, for the numbers of section 12 of the
# reference output. The fixtures themselves are unchanged.
section12 = next(i for i, line in enumerate(OUT) if line.startswith("12. ")) + 1
DOC["lesson"] = [{"key": k, "value": v, "unit": u, "source": src(v, (section12, len(OUT)))} for k, v, u in R.lesson_values()]


def clean(o):
    if isinstance(o, dict):
        return {k: clean(v) for k, v in o.items() if not k.startswith("_")}
    if isinstance(o, list):
        return [clean(v) for v in o]
    return o


if __name__ == "__main__":
    ids = [f["id"] for f in FX]
    assert ids == ["F01-F%d" % i for i in range(42)], ids
    text = json.dumps(clean(DOC), indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    with open(os.path.join(HERE, "..", "draft", "fixtures.json"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote draft/fixtures.json: %d fixtures, %d bytes" % (len(FX), len(text.encode("utf-8"))))
