#!/usr/bin/env python3
"""Write ../draft/fixtures.json: the fixtures F06-F0 to F06-F38 of SSOT 5.1 as pure data.

Standard library only. Every expected number is computed by the topic's own reference module
f06_reference.py (imported from this folder, route A closed forms) and is looked up in the committed
output f06_reference_output.txt: "source" names the line on which its full-precision string (%.15g)
appears beside the words for that quantity. A value that is not printed there stops the script.
Rule-based items (invalid inputs, absent outputs, codes) carry "rule (SSOT ...)".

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
import f06_reference as R  # noqa: E402

DEG, PI, F = R.DEG, math.pi, R.F
with open(os.path.join(HERE, "f06_reference_output.txt"), encoding="utf-8") as fh:
    OUT = fh.read().split("\n")

TH = 2.89093699125366
THL = 3.39224831592592
THX = 3.73353026030766
V = 9.42477796076938
T0P_IN = 648.055935041954                      # the input as SSOT 2.3 writes it
PRE = R.a_limit(0.3, TH, 0.35, V, 900.0)
T0P = PRE["T0"]                                # the value the reference computes with


def src(phrase, lines=None):
    """'f06:Ln' for the first line of the range (1-based, inclusive) that holds the phrase."""
    lo, hi = lines if isinstance(lines, tuple) else ((lines, lines) if lines else (1, len(OUT)))
    for i in range(lo - 1, hi):
        if phrase in OUT[i]:
            return "f06:L%d" % (i + 1)
    raise SystemExit("make_fixtures: %r not in the reference output (lines %r)" % (phrase, lines))


def line_of(phrase):
    return int(src(phrase)[5:])


def item(output, value, unit=None, source="rule (SSOT 2.5)", **more):
    if isinstance(value, float):
        value = value + 0.0
    e = {"output": output, "value": value}
    if unit is not None:
        e["unit"] = unit
    e["source"] = source
    e.update(more)
    return e


def printed(output, value, unit, template, lines, **more):
    """An item whose full-precision string stands in the template on one of the lines."""
    return item(output, value, unit, src(template % F(value), lines), **more)


def absent(output, source="rule (SSOT 2.5)"):
    return {"output": output, "status": "absent", "source": source}


def inputs(given="tension-limit", section="flat", groove=None, mu=0.3, th1=TH, th2=THL, m=0.35, v=V,
           Tmax=900.0, T0=None, P=None, T1=None, T2=None):
    d = {"section": section}
    if groove is not None:
        d["grooveAngleRad"] = groove * DEG
    d["frictionCoefficient"] = mu
    d["wrapDriverRad"] = th1
    if th2 is not None:
        d["wrapDrivenRad"] = th2
    d.update({"beltMassPerMetre": m, "beltSpeedMPerS": v, "given": given})
    for key, val in (("tensionLimitN", Tmax), ("initialTensionN", T0), ("loadPowerW", P),
                     ("tightTensionN", T1), ("slackTensionN", T2)):
        if val is not None:
            d[key] = val
    return d


def case(label, inp, expected, query=None, st=("valid", None), field=None, source="rule (SSOT 2.6)"):
    s = {"status": st[0], "code": st[1], "source": source}
    if field:
        s["field"] = field
    return {"label": label, "inputs": inp, "query": query, "expected": expected, "expectedStatus": s}


def rule_case(label, inp, code, field=None, status="invalid-input", source="rule (SSOT 2.2, 2.6)", query=None):
    return case(label, inp, [], query=query, st=(status, code), field=field, source=source)


def fixture(fid, purpose, cases, **more):
    f = {"id": fid, "purpose": purpose}
    base = cases[0]
    for k in ("inputs", "query", "expected", "expectedStatus"):
        f[k] = base[k]
    f["label"] = base["label"]
    if len(cases) > 1:
        f["variants"] = cases[1:]
    f.update(more)
    return f


def printed_number(phrase):
    """The number after the last colon of the output line that holds the phrase."""
    return float(OUT[line_of(phrase) - 1].rsplit(":", 1)[1].split()[0])


def limit_outputs(tag, mu, th, m, v, Tmax, groove=None, who="driver"):
    """The outputs of a tension-limit case from the block [tag] of the output (four lines)."""
    start = line_of("  [%s] " % tag)
    rng = (start, start + 3)
    me = R.mu_eff(mu, groove)
    a = R.a_limit(me, th, m, v, Tmax)
    a0 = R.a_limit(me, th, 0.0, v, Tmax)
    return [printed("effectiveCoefficient", me, "1", "effective %s;", rng),
            printed("governingWrapRad", th, "rad", "wrap %s rad", rng),
            item("governingPulley", who),
            printed("limitingRatio", a["R"], "1", "gripping tensions %s ", rng),
            printed("centrifugalTensionN", a["Tc"], "N", "centrifugal tension %s N", rng),
            printed("tightTensionN", Tmax, "N", "tight side %s N", rng),
            printed("slackTensionN", a["T2"], "N", "slack side %s N", rng),
            printed("grippingRatio", a["R"], "1", "gripping tensions %s ", rng),
            item("slipState", "on-the-point-of-slipping", source="rule (SSOT 2.6)"),
            printed("rimPullN", a["pull"], "N", "rim pull %s N", rng),
            printed("powerW", a["P"], "W", "power %s W", rng),
            printed("powerAtLimitW", a["P"], "W", "power %s W", rng),
            printed("initialTensionN", a["T0"], "N", "initial tension %s N", rng),
            printed("powerMassIgnoredW", a0["P"], "W", "power %s W", start + 3),
            printed("massErrorPercent", (a0["P"] / a["P"] - 1) * 100, "%", "%s %% too high", start + 3)]


def speed_outputs(tag, mu, th, m, Tmax, groove=None):
    n = line_of("  [%s] best speed" % tag)
    me = R.mu_eff(mu, groove)
    vb = math.sqrt(Tmax / (3 * m))
    return [printed("bestSpeedMPerS", vb, "m/s", "best speed %s m/s", n),
            printed("bestPowerW", R.a_power_at(me, th, m, vb, Tmax), "W", "most power %s W", n),
            printed("noPowerSpeedMPerS", math.sqrt(Tmax / m), "m/s", "no power at %s m/s", n)]


FX = []
ME40 = R.mu_eff(0.3, 40.0)

# F0: starter hand-check
P0 = 1566.33239520814
T1S = 256.633239520814
starter = [
    case("least tensions, massless", inputs("power-required", th1=PI, th2=None, m=0.0, v=10.0, Tmax=None, P=P0),
         [item("slackTensionN", 100.0, "N", src("tension 100 N")),
          printed("tightTensionN", T1S, "N", "tight %s N", 131)]),
    case("tension limit, massless", inputs(th1=PI, th2=None, m=0.0, v=10.0, Tmax=T1S),
         [item("slackTensionN", 100.0, "N", src("tension 100 N")),
          printed("powerW", P0, "W", "power %s W", 131)]),
    case("tension limit, 0.35 kg/m", inputs(th1=PI, th2=None, v=10.0, Tmax=291.633239520814),
         [printed("centrifugalTensionN", 35.0, "N", "Tc %s N", 132),
          printed("slackTensionN", 135.0, "N", "slack total %s N", 132),
          printed("powerW", P0, "W", "power %s W", 132)])]
FX.append(fixture("F06-F0", "Starter hand-check", starter))

FX.append(fixture("F06-F1", "Ordinary nominal case (the preset)", [case(
    "preset", inputs(), limit_outputs("preset", 0.3, TH, 0.35, V, 900.0))],
    properties=[{"property": "ratio of the whole tensions (not a model output)", "value": 900.0 / PRE["T2"],
                 "source": src("total tensions %s;" % F(900.0 / PRE["T2"]), 8)}]))
FX.append(fixture("F06-F2", "Best and no-power speeds", [case(
    "preset speeds", inputs(), speed_outputs("preset speed", 0.3, TH, 0.35, 900.0) +
    [item("speedState", "below-best", source="rule (SSOT 2.6)")])]))

steps = []
for v, n in ((5.0, 62), (15.0, 64), (20.0, 65), (25.0, 66), (29.0, 67), (30.0, 68), (35.0, 69), (40.0, 70),
             (45.0, 71), (50.0, 72)):
    steps.append(case("v %s m/s" % F(v), inputs(v=v), [
        printed("powerW", R.a_power_at(0.3, TH, 0.35, v, 900.0), "W", "power %s W", n),
        printed("centrifugalTensionN", 0.35 * v * v, "N", "centrifugal tension %s N", n),
        item("speedState", "below-best" if v < math.sqrt(900 / 1.05) else "above-best", source="rule (SSOT 2.6)")]))
FX.append(fixture("F06-F3", "Activity A003: speed steps", steps))


def belts_case(label, inp, exact):
    one = R.a_limit(ME40 if inp["section"] == "v-belt" else 0.3, TH, 0.35, V, 900.0)["P"]
    lines = 16 if inp["section"] == "v-belt" else 8
    return case(label, inp, [
        printed("powerAtLimitW", one, "W", "power %s W", lines),
        printed("beltsNeededExact", 20000.0 / one, "1", "%s ->", line_of("belts for 20000 W")),
        item("beltsNeeded", int(math.ceil(exact)), "1", src("-> %d belts" % math.ceil(exact),
                                                            line_of("belts for 20000 W")))])


FX.append(fixture("F06-F4", "V-belt, A001 More; the number of belts of P002 (c)", [
    case("V-belt at its limit", inputs(section="v-belt", groove=40.0),
         limit_outputs("preset V-belt", 0.3, TH, 0.35, V, 900.0, groove=40.0)),
    belts_case("20 kW, V-belts", inputs("power-required", "v-belt", 40.0, P=20000.0),
               20000.0 / R.a_limit(ME40, TH, 0.35, V, 900.0)["P"]),
    belts_case("20 kW, flat belts", inputs("power-required", P=20000.0), 20000.0 / PRE["P"])]))

FX.append(fixture("F06-F5", "The smaller wrap governs whichever pulley has it", [case(
    "wraps swapped", inputs(th1=THL, th2=TH),
    limit_outputs("preset", 0.3, TH, 0.35, V, 900.0, who="driven"))]))
FX.append(fixture("F06-F6", "One wrap given", [case("driver only", inputs(th1=THL, th2=None), [
    item("governingPulley", "driver-only"),
    printed("limitingRatio", R.a_ratio(0.3, THL), "1", "limit %s", 18)])]))
FX.append(fixture("F06-F7", "Crossed drive", [case(
    "crossed preset", inputs(th1=THX, th2=THX),
    limit_outputs("preset crossed (F05 P002 wraps)", 0.3, THX, 0.35, V, 900.0, who="equal"))]))

th3 = 160 * DEG
T2_3, T1_3, T0_3 = R.a_least(0.25, th3, 0.5, 15.0, 7500.0)
FX.append(fixture("F06-F8", "Practice P003: least tensions", [case(
    "P003", inputs("power-required", mu=0.25, th1=th3, th2=None, m=0.5, v=15.0, Tmax=None, P=7500.0), [
        item("governingPulley", "driver-only"),
        printed("limitingRatio", R.a_ratio(0.25, th3), "1", "limiting ratio %s;", 80),
        printed("centrifugalTensionN", 112.5, "N", "Tc %s N", 80),
        printed("slackTensionN", T2_3, "N", "slack side %s N", 79),
        printed("tightTensionN", T1_3, "N", "tight side %s N", 79),
        printed("initialTensionN", T0_3, "N", "initial tension %s N", 79)])]))

th4 = 150 * DEG
lim4 = limit_outputs("P004", 0.28, th4, 0.4, 20.0, 1200.0, groove=38.0, who="driver-only")
T2_4, T1_4, T0_4 = R.a_least(R.mu_eff(0.28, 38.0), th4, 0.4, 20.0, 40000.0)
one4 = R.a_power_at(R.mu_eff(0.28, 38.0), th4, 0.4, 20.0, 1200.0)
kw4 = dict(section="v-belt", groove=38.0, mu=0.28, th1=th4, th2=None, m=0.4, v=20.0, Tmax=1200.0)
FX.append(fixture("F06-F9", "Practice P004: V-belts and their number", [
    case("P004 at the limit", inputs(**kw4), lim4 + speed_outputs("P004 speed", 0.28, th4, 0.4, 1200.0, groove=38.0)),
    case("P004, 40 kW", inputs("power-required", P=40000.0, **kw4), [
        printed("slackTensionN", T2_4, "N", "slack side %s N", 86),
        printed("tightTensionN", T1_4, "N", "tight side %s N", 86),
        printed("leastInitialTensionN", T0_4, "N", "initial tension %s N", 86),
        printed("beltsNeededExact", 40000.0 / one4, "1", "belts needed %s", 86),
        item("beltsNeeded", 3, "1", src("-> 3", 86)),
        item("budgetFeasible", False)])]))


def a002(T0, T0_in, P):
    """One step of activity A002, from its line of the output."""
    n = line_of("  [A002 T0 %s] initial tension %s N, load %s W" % (F(T0), F(T0), F(P)))
    pull = P / V
    T1, T2 = T0 + pull / 2, T0 - pull / 2
    ratio = (T1 - 0.35 * V * V) / (T2 - 0.35 * V * V)
    state = R.a_state(ratio, PRE["R"])
    out = [item("slipState", state, source=src(": %s" % state, n)),
           printed("tightTensionN", T1, "N", "tight %s N", n),
           printed("slackTensionN", T2, "N", "slack %s N", n),
           printed("grippingRatio", ratio, "1", "gripping ratio %s ", n)]
    if state == "holding":
        out.append(item("tightWithinLimit", True, source=src("tight side within the limit", n)))
        if P > 0:
            out.append(printed("wrapNeededRad", math.log(ratio) / 0.3, "rad", "wrap needed %s rad", n))
    return case("T0 %s N, load %s W" % (F(T0_in), F(P)), inputs("initial-tension", T0=T0_in, P=P), out)


LOADS = (0.0, 1000.0, 2000.0, 2500.0, 3000.0, 3500.0, 4000.0, 4500.0, 5000.0)
for fid, purpose, T0, T0_in in (("F06-F10", "Activity A002, first setting", T0P, T0P_IN),
                                ("F06-F11", "Activity A002, second setting", 400.0, 400.0)):
    cases = [a002(T0, T0_in, P) for P in LOADS]
    Ps = R.a_slip_power(0.3, TH, 0.35, V, T0)[0]
    n = line_of("initial tension %s N at %s m/s: slips" % (F(T0), F(V)))
    cases[0]["expected"].append(printed("slipPowerW", Ps, "W", "reaches %s W", n))
    _, T1s, T2s = R.a_slip_power(0.3, TH, 0.35, V, T0)
    FX.append(fixture(fid, purpose, cases, properties=[
        {"property": "tensions at the slip power", "tightTensionN": T1s, "slackTensionN": T2s,
         "source": src("tight %s N, slack %s N" % (F(T1s), F(T2s)), n)}]))


def slip_outputs(mu, th, T0, tag):
    n = line_of("  [%s] initial tension" % tag)
    Ps, T1, T2 = R.a_slip_power(mu, th, 0.35, V, T0)
    return [printed("slipPowerW", Ps, "W", "reaches %s W", n)], [
        printed("tightTensionN", T1, "N", "tight %s N", n), printed("slackTensionN", T2, "N", "slack %s N", n)]


ps12, t12 = slip_outputs(0.3, TH, 500.0, "A002 slip, T0 500")
FX.append(fixture("F06-F12", "The 500 N case: the slip power", [case(
    "T0 500 N; tensions at the slip power", inputs("initial-tension", T0=500.0, P=R.a_slip_power(0.3, TH, 0.35, V, 500.0)[0]),
    ps12 + t12 + [item("slipState", "on-the-point-of-slipping", source="rule (SSOT 2.6)")])]))

budget = []
for label, P, n in (("3 kW", 3000.0, 26), ("the power at the limit", PRE["P"], 27), ("5 kW", 5000.0, 28)):
    lo = R.a_least(0.3, TH, 0.35, V, P)[2]
    hi = 900.0 - P / V / 2
    ok = lo + P / V / 2 <= 900.0 * (1 + 1e-9)          # SSOT 2.5: false only beyond the state band
    budget.append(case(label, inputs("power-required", P=4749.03374152649 if n == 27 else P), [
        printed("leastInitialTensionN", lo, "N", "from %s N", n),
        printed("mostInitialTensionN", hi, "N", "to %s N", n),
        item("budgetFeasible", ok, source=src("feasible" if ok else "no initial tension works", n))]))
FX.append(fixture("F06-F13", "The range of initial tension for a load", budget))

Ps14, T14, T24 = R.a_slip_power(0.3, THX, 0.35, V, 400.0)
n14 = line_of("  [crossed preset, T0 400]")
FX.append(fixture("F06-F14", "Crossed drive, slackened", [case(
    "crossed, T0 400 N", inputs("initial-tension", th1=THX, th2=THX, T0=400.0, P=0.0), [
        item("slipState", "holding", source="rule (SSOT 2.6)"),
        printed("slipPowerW", Ps14, "W", "reaches %s W", n14)],
)], properties=[{"property": "tensions at the slip power", "tightTensionN": T14, "slackTensionN": T24,
                 "source": src("tight %s N, slack %s N" % (F(T14), F(T24)), n14)}]))

th6 = 170 * DEG
kw6 = dict(mu=0.35, th1=th6, th2=None, m=0.25, v=12.0, Tmax=800.0)
pull6 = 2500.0 / 12.0
T16, T26 = 500 + pull6 / 2, 500 - pull6 / 2
r6 = (T16 - 36.0) / (T26 - 36.0)
lo6 = R.a_least(0.35, th6, 0.25, 12.0, 2500.0)[2]
FX.append(fixture("F06-F15", "Practice P006", [
    case("P006 (a), (b)", inputs("initial-tension", T0=500.0, P=2500.0, **kw6), [
        printed("tightTensionN", T16, "N", "tight %s N", 93),
        printed("slackTensionN", T26, "N", "slack %s N", 93),
        printed("grippingRatio", r6, "1", "gripping ratio %s ", 93),
        printed("limitingRatio", R.a_ratio(0.35, th6), "1", "against the limit %s", 93),
        item("slipState", "holding", source=src(": holding", 93)),
        printed("wrapNeededRad", math.log(r6) / 0.35, "rad", "wrap needed %s rad", 93),
        item("tightWithinLimit", True, source=src("within the limit 800 N", 93)),
        printed("slipPowerW", R.a_slip_power(0.35, th6, 0.25, 12.0, 500.0)[0], "W", "reaches %s W", 95)]),
    case("P006 range", inputs("power-required", P=2500.0, **kw6), [
        printed("leastInitialTensionN", lo6, "N", "from %s N", 94),
        printed("mostInitialTensionN", 800 - pull6 / 2, "N", "to %s N", 94),
        item("budgetFeasible", True, source=src("feasible", 94))]),
    case("P006 (c)", inputs(**kw6), speed_outputs("P006 (c)", 0.35, th6, 0.25, 800.0))]))

th7 = 150 * DEG
me7 = R.mu_eff(0.25, 40.0)
FX.append(fixture("F06-F16", "Assessment item P107", [
    case("V-belt", inputs(section="v-belt", groove=40.0, mu=0.25, th1=th7, th2=None), [
        printed("effectiveCoefficient", me7, "1", "effective %s;", 120),
        printed("limitingRatio", R.a_ratio(me7, th7), "1", "V-belt %s;", 120)]),
    case("flat belt on the same wrap", inputs(mu=0.25, th1=th7, th2=None), [
        printed("limitingRatio", R.a_ratio(0.25, th7), "1", "ratio flat %s,", 120)])]))

th8 = 160 * DEG
kw8 = dict(section="v-belt", groove=36.0, mu=0.3, th1=th8, th2=None, m=0.25, v=18.0, Tmax=700.0)
one8 = R.a_power_at(R.mu_eff(0.3, 36.0), th8, 0.25, 18.0, 700.0)
FX.append(fixture("F06-F17", "Assessment item P108", [
    case("P108 one belt", inputs(**kw8),
         limit_outputs("P108", 0.3, th8, 0.25, 18.0, 700.0, groove=36.0, who="driver-only")),
    case("P108, 25 kW", inputs("power-required", P=25000.0, **kw8), [
        printed("beltsNeededExact", 25000.0 / one8, "1", "belts needed %s", 126),
        item("beltsNeeded", 3, "1", src("-> 3", 126))])]))

th9 = 160 * DEG
kw9 = dict(th1=th9, th2=None, m=0.2, v=10.0, Tmax=None)
pairs = []
for label, T1, T2, n in (("600 and 300 N", 600.0, 300.0, 100), ("650 and 290 N", 650.0, 290.0, 101)):
    ratio = (T1 - 20.0) / (T2 - 20.0)
    state = R.a_state(ratio, R.a_ratio(0.3, th9))
    pairs.append(case(label, inputs("tension-pair", T1=T1, T2=T2, **kw9), [
        printed("limitingRatio", R.a_ratio(0.3, th9), "1", "limit %s:", n),
        printed("grippingRatio", ratio, "1", "gripping ratio %s,", n),
        item("slipState", state, source=src(": %s;" % state, n)),
        printed("powerW", (T1 - T2) * 10.0, "W", "power %s W", n)]))
FX.append(fixture("F06-F18", "Assessment item P101: a pair of tensions", pairs,
    properties=[{"property": "ratio of the whole tensions in the second pair, below the limit (the common slip)",
                 "value": 650.0 / 290.0, "source": src("total ratio %s," % F(650.0 / 290.0), 101)}]))

FX.append(fixture("F06-F19", "Assessment item P102", [case(
    "open drive 158 and 202 deg", inputs(mu=0.25, th1=158 * DEG, th2=202 * DEG), [
        item("governingPulley", "driver"),
        printed("limitingRatio", R.a_ratio(0.25, 158 * DEG), "1", "small pulley %s,", 104)])],
    properties=[{"property": "the other pulley's limit", "value": R.a_ratio(0.25, 202 * DEG),
                 "source": src("large pulley %s;" % F(R.a_ratio(0.25, 202 * DEG)), 104)}]))

FX.append(fixture("F06-F20", "Assessment item P103", [case(
    "P103", inputs(mu=0.25, th1=170 * DEG, th2=None, m=0.4, v=15.0, Tmax=1000.0),
    limit_outputs("P103", 0.25, 170 * DEG, 0.4, 15.0, 1000.0, who="driver-only"))]))

th11 = 165 * DEG
one11 = R.a_power_at(0.3, th11, 0.3, 12.0, 1500.0)
FX.append(fixture("F06-F21", "Assessment item P104", [case(
    "P104", inputs("power-required", th1=th11, th2=None, m=0.3, v=12.0, Tmax=1500.0, P=12000.0), [
        printed("powerAtLimitW", one11, "W", "one belt carries %s W", 110),
        printed("beltsNeededExact", 12000.0 / one11, "1", "belts needed %s", 110),
        item("beltsNeeded", 2, "1", src("-> 2", 110)),
        printed("tightTensionN", R.a_least(0.3, th11, 0.3, 12.0, 12000.0)[1], "N", "tight side %s N", 110)])]))

FX.append(fixture("F06-F22", "Assessment item P105", [case(
    "P105", inputs("initial-tension", th1=th9, th2=None, m=0.3, v=10.0, Tmax=None, T0=450.0, P=3000.0), [
        printed("tightTensionN", 600.0, "N", "tight %s N", 114),
        printed("slackTensionN", 300.0, "N", "slack %s N", 114),
        printed("grippingRatio", (600.0 - 30.0) / (300.0 - 30.0), "1", "gripping ratio %s ", 114),
        item("slipState", "holding", source=src(": holding", 114)),
        printed("slipPowerW", R.a_slip_power(0.3, th9, 0.3, 10.0, 450.0)[0], "W", "reaches %s W", 115)])]))

n23 = line_of("[on the point of slipping: preset T0")
FX.append(fixture("F06-F23", "Exactly at the slip load", [case(
    "load = slip power", inputs("initial-tension", T0=T0P_IN, P=4749.03374152649), [
        item("slipState", "on-the-point-of-slipping", source=src("on-the-point-of-slipping", n23)),
        printed("grippingRatio", PRE["R"], "1", "gripping ratio %s ", n23),
        printed("wrapNeededRad", TH, "rad", "wrap needed %s rad", n23)])]))
n24 = line_of("[pair at the limit]")
FX.append(fixture("F06-F24", "A pair at the limit", [case(
    "900 N and the slack side of the limit", inputs("tension-pair", Tmax=None, T1=900.0, T2=396.111870083908), [
        item("slipState", "on-the-point-of-slipping", source=src("on-the-point-of-slipping", n24)),
        printed("powerW", PRE["P"], "W", "power %s W", n24)])]))

v0 = math.sqrt(900 / 0.35)
n25 = line_of("[no-power speed]")
FX.append(fixture("F06-F25", "No power, inside the band", [case(
    "preset at the no-power speed", inputs(v=50.709255283711), [
        item("speedState", "no-power-speed", source="rule (SSOT 2.6)"),
        item("powerW", 0.0, "W", "rule (SSOT 2.6); %s prints 3.34e-12" % src("power 3.34315396881695e-12 W", n25)),
        printed("centrifugalTensionN", 900.0, "N", "Tc %s N", n25),
        absent("massErrorPercent")])]))

FX.append(fixture("F06-F26", "No grip: zero friction or zero wrap", [
    case("mu 0", inputs(mu=0.0), [
        item("limitingRatio", 1.0, "1", src("ratio 1,", line_of("[zero friction]"))),
        item("powerW", 0.0, "W", src("power at the limit 0 W", line_of("[zero friction]"))),
        absent("massErrorPercent")]),
    case("wrap 0", inputs(th1=0.0, th2=None), [
        item("limitingRatio", 1.0, "1", src("ratio 1", line_of("[zero wrap]")))]),
    rule_case("mu 0 with a load", inputs("power-required", mu=0.0, P=1000.0), "f06.no-grip",
              status="infeasible", source="rule (SSOT 2.6)")]))

n27 = line_of("[massless belt]")
FX.append(fixture("F06-F27", "Massless belt", [case("m 0", inputs(m=0.0), [
    item("centrifugalTensionN", 0.0, "N", src("Tc 0;", n27)),
    printed("powerW", R.a_power_at(0.3, TH, 0.0, V, 900.0), "W", "limit %s W", n27),
    absent("bestSpeedMPerS"),
    item("diagnostics", ["f06.massless-belt"], source="rule (SSOT 2.5)")])]))

n28 = line_of("v 55 m/s:")
FX.append(fixture("F06-F28", "Over the limit from its own mass", [case(
    "v 55 m/s", inputs(v=55.0), [printed("centrifugalTensionN", 0.35 * 55 * 55, "N", "tension %s N", n28)],
    st=("infeasible", "f06.centrifugal-over-limit"))]))

FX.append(fixture("F06-F29", "Belt at rest", [
    case("v 0 at the limit", inputs(v=0.0), [
        item("powerW", 0.0, "W", src("power 0;", line_of("[at rest]")))] +
         speed_outputs("preset speed", 0.3, TH, 0.35, 900.0)),
    rule_case("v 0 with a load", inputs("initial-tension", v=0.0, T0=500.0, P=100.0), "f06.at-rest",
              status="unsupported", source="rule (SSOT 2.6)")]))

n30 = line_of("[too slack: preset")
n30b = line_of("[too slack: slip power]")
n30c = line_of("[no grip: preset")
FX.append(fixture("F06-F30", "Too slack; no grip", [
    case("T0 40 N, load 100 W", inputs("initial-tension", T0=40.0, P=100.0), [
        item("slipState", "slipping", source=src(": slipping", n30)),
        printed("slipPowerW", R.a_slip_power(0.3, TH, 0.35, V, 40.0)[0], "W", "reaches %s W", n30b)]),
    case("T0 30 N, no load", inputs("initial-tension", T0=30.0, P=0.0), [
        item("slipState", "no-grip", source=src("no grip", n30c)),
        printed("centrifugalTensionN", 0.35 * V * V, "N", "%s", n30c),
        item("slipPowerW", 0.0, "W", "rule (SSOT 2.5)")])]))

FX.append(fixture("F06-F31", "Several turns", [case(
    "3 turns, massless", inputs(mu=0.25, th1=6 * PI, th2=None, m=0.0), [
        printed("limitingRatio", R.a_ratio(0.25, 6 * PI), "1", "ratio %s ", line_of("[several turns"))])]))

Tc = 0.35 * V * V


def tension(psi):
    return Tc + (PRE["T2"] - Tc) * math.exp(0.3 * psi)


psis = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, TH]
q1 = [printed("tensionN", tension(p), "N", "tension %s N", line_of("  psi %s rad:" % F(p)), atPsiRad=p) for p in psis]
degs = (0, 30, 60, 90, 120, 150)
q2 = [printed("tensionN", tension(d * DEG), "N", "tension %s N", line_of("    psi %d deg:" % d), atPsiRad=d * DEG)
      for d in degs]
FX.append(fixture("F06-F32", "Queries round the wrap", [
    case("psi in radians", inputs(), q1, query=psis, source="rule (SSOT 2.8)"),
    case("psi every 30 deg", inputs(), q2, query=[d * DEG for d in degs], source="rule (SSOT 2.8)")]))

FX.append(fixture("F06-F33", "Properties over a grid of 240 cases", [case("preset; the properties below", inputs(), [])],
    properties=[
        {"property": "the ratio rises with wrap", "value": printed_number("ratio rises with wrap"), "source": src("ratio rises with wrap")},
        {"property": "a V-belt's ratio exceeds a flat belt's", "value": printed_number("V-belt ratio over flat"), "source": src("V-belt ratio over flat")},
        {"property": "the best speed beats its neighbours at 1 %", "value": printed_number("best speed: P(vb)"), "source": src("best speed: P(vb)")},
        {"property": "the slip power at the limit's initial tension equals the power at the limit",
         "value": printed_number("slip power for T0 = preset T0"), "source": src("slip power for T0 = preset T0")},
        {"property": "the pair at the limit is on the point of slipping", "source": src("240 / 240")}]))

extra = inputs()
extra["radius"] = 0.1
nogroove = inputs(section="v-belt")
nan = inputs()
nan["wrapDriverRad"] = "NaN"
FX.append(fixture("F06-F34", "Single-field and cross-field domains", [
    rule_case("mu -0.1", inputs(mu=-0.1), "f06.out-of-range", "frictionCoefficient"),
    rule_case("m 6", inputs(m=6.0), "f06.out-of-range", "beltMassPerMetre"),
    rule_case("v 120", inputs(v=120.0), "f06.out-of-range", "beltSpeedMPerS"),
    rule_case("wrap is not a number (the string \"NaN\" stands for a NaN double)", nan, "f06.not-valid",
              "wrapDriverRad"),
    rule_case("tight below slack", inputs("tension-pair", Tmax=None, T1=300.0, T2=600.0), "f06.tight-below-slack"),
    rule_case("v-belt with no groove angle", nogroove, "f06.not-valid", "grooveAngleRad"),
    rule_case("extra key radius", extra, "f06.not-valid", "radius"),
    rule_case("psi -0.01", inputs(), "f06.angle-out-of-range", status="unsupported",
              source="rule (SSOT 2.6, 2.8)", query=[-0.01]),
    rule_case("psi theta + 0.01", inputs(), "f06.angle-out-of-range", status="unsupported",
              source="rule (SSOT 2.6, 2.8)", query=[TH + 0.01])]))


def ratio_case(label, mu, wrap, n):
    return case(label, {"frictionCoefficient": mu, "wrapRad": wrap}, [
        printed("limitingRatio", R.a_ratio(mu, wrap), "1", "ratio %s ", n)], source="rule (SSOT 2.7)")


mur = math.log(400 / 35) / (3 * PI)
FX.append(fixture("F06-F35", "The entry wrapRatio: F07's band and first rope, and the ten-turn edge of its domain", [
    ratio_case("band, 225 deg", 0.25, 225 * DEG, line_of("    band: mu 0.25")),
    ratio_case("rope, 1.5 turns", mur, 3 * PI, line_of("    rope: mu %s" % F(mur))),
    ratio_case("rope, 10 turns", 0.25, 20 * PI, line_of("10 turns = ")),
    rule_case("coefficient 7", {"frictionCoefficient": 7.0, "wrapRad": 1.0}, "f06.out-of-range",
              "frictionCoefficient", source="rule (SSOT 2.7)"),
    rule_case("wrap 70 rad", {"frictionCoefficient": 0.25, "wrapRad": 70.0}, "f06.out-of-range", "wrapRad",
              source="rule (SSOT 2.7)")], entry="wrapRatio"))


def limit_step(label, T0, T0_in, within):
    n = line_of("  [T0 %s with the limit]" % F(T0))
    T1, T2 = T0 + 3000.0 / V / 2, T0 - 3000.0 / V / 2
    return case(label, inputs("initial-tension", T0=T0_in, P=3000.0), [
        item("slipState", "holding", source=src(": holding", n)),
        printed("tightTensionN", T1, "N", "tight %s N", n),
        printed("slackTensionN", T2, "N", "slack %s N", n),
        item("tightWithinLimit", within, source=src("tight side %s the limit" % ("within" if within else "above"), n))])


n36 = line_of("[slack side below Tc")
FX.append(fixture("F06-F36", "Over the limit while holding; slack side used up", [
    limit_step("T0 648 N", T0P, T0P_IN, True),
    limit_step("T0 850 N", 850.0, 850.0, False),
    case("T0 400 N, load 10 kW", inputs("initial-tension", T0=400.0, P=10000.0), [
        item("slipState", "slipping", source=src(": slipping;", n36)),
        printed("slipPowerW", R.a_slip_power(0.3, TH, 0.35, V, 400.0)[0], "W", "reaches %s W",
                line_of("initial tension 400 N at %s m/s: slips" % F(V))),
        absent("tightTensionN", "rule (SSOT 2.6)"),
        absent("slackTensionN", "rule (SSOT 2.6)"),
        absent("grippingRatio", "rule (SSOT 2.6)"),
        item("diagnostics", ["f06.slack-below-centrifugal"], source="rule (SSOT 2.6)")])]))

n37 = line_of("  [P105 (c)] load")
lo37 = R.a_least(0.3, th9, 0.3, 10.0, 3000.0)[2]
FX.append(fixture("F06-F37", "Assessment item P105 (c): the range of initial tension", [case(
    "P105 (c)", inputs("power-required", th1=th9, th2=None, m=0.3, v=10.0, Tmax=700.0, P=3000.0), [
        printed("leastInitialTensionN", lo37, "N", "from %s N", n37),
        printed("mostInitialTensionN", 700.0 - 3000.0 / 10.0 / 2, "N", "to %s N", n37),
        item("budgetFeasible", True, source=src("feasible", n37))])]))

v38 = math.sqrt(1200 / 1.5)
FX.append(fixture("F06-F38", "Assessment item P106: the speed of most power", [case(
    "P106 at the best speed", inputs(mu=0.3, th1=170 * DEG, th2=None, m=0.5, v=v38, Tmax=1200.0),
    speed_outputs("P106", 0.3, 170 * DEG, 0.5, 1200.0) +
    [item("speedState", "at-best", source="rule (SSOT 2.6)")])]))

# Model tolerance of SSOT 5.1, written on every expected number (order: output, value, unit, atol, rtol, source)
ATOL = {"N": 1e-9, "W": 1e-9, "1": 1e-12, "%": 1e-9, "rad": 1e-12, "m/s": 1e-12}
COUNTS = ("beltsNeeded",)


def with_tolerance(e):
    v = e.get("value")
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return e
    exact = e["output"] in COUNTS
    out = {}
    for key, val in e.items():
        if key == "source":
            out["atol"] = 0.0 if exact else ATOL[e["unit"]]
            out["rtol"] = 0.0 if exact else 1e-9
        out[key] = val
    return out


for f in FX:
    for c in [f] + f.get("variants", []):
        c["expected"] = [with_tolerance(e) for e in c["expected"]]

DOC = {
    "topicId": "F06",
    "ssotRevision": "0.3",
    "generatedBy": "reference/make_fixtures.py",
    "referenceOutput": "reference/f06_reference_output.txt",
    "status": "draft; T0 BLOCKED; not approved",
    "conventions": {
        "inputs": "SI; the keys of SSOT 2.2 (F06-F35 uses the keys of the entry wrapRatio of SSOT 2.7)",
        "shape": "inputs, query, expected, expectedStatus belong to the fixture's first case; further cases are in variants, each with the same keys; query is a list of angles round the wrap from the slack end in rad, and a queried output carries atPsiRad",
        "expected": "the outputs listed are checked; an item with status absent must not be present in the run; an empty list checks the status only",
        "source": "f06:Ln is line n of the reference output, where the value's %.15g string is printed"},
    "tolerance": {"rtol": 1e-9,
                  "atol": {"N": 1e-9, "W": 1e-9, "1": 1e-12, "%": 1e-9, "rad": 1e-12, "m/s": 1e-12},
                  "exact": "states, pulleys, diagnostics, numbers of belts, statuses and codes"},
    "fixtures": FX,
}

# Numbers of the written lesson and the lab's text (section 12 of the output). Not fixtures: nothing in "fixtures" changes.
SECTION12 = (int(src("12. LESSON SCREENS")[5:]), len(OUT))
DOC["lesson"] = [{"key": k, "value": v, "unit": u, "source": src("  %s = %s %s" % (k, R.F(v), u), SECTION12)}
                 for k, v, u in R.lesson_values()]

if __name__ == "__main__":
    ids = [f["id"] for f in FX]
    assert ids == ["F06-F%d" % i for i in range(39)], ids
    text = json.dumps(DOC, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    with open(os.path.join(HERE, "..", "draft", "fixtures.json"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote draft/fixtures.json: %d fixtures, %d bytes" % (len(FX), len(text.encode("utf-8"))))
