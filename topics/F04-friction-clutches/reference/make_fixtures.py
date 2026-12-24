#!/usr/bin/env python3
"""Write ../draft/fixtures.json: the fixtures F04-F0 to F04-F36 of SSOT 5.1 as pure data.

Standard library only. Every expected number is computed by route A (closed forms) of the topic's own
reference module f04_reference.py (imported from this folder), and every one is looked up in the
committed output f04_reference_output.txt: "source" names the line on which its full-precision string
(%.15g) appears beside the words for that quantity. The output prints radii in mm, pressures in MPa,
angles in degrees and one fraction in percent; the data hold SI and fractions. A value that is not
printed there stops the script. Rule-based cases (invalid inputs, query domain, "no demand") carry
"rule (SSOT ...)". Every expected number carries its own atol and rtol, the SSOT 5.1 formulas
evaluated for that case (counts are exact: both 0).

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
import f04_reference as R  # noqa: E402

DEG, F = R.DEG, R.F
with open(os.path.join(HERE, "f04_reference_output.txt"), encoding="utf-8") as fh:
    OUT = fh.read().split("\n")

ASN = (("uw", "uniformWear", "uniform wear"), ("up", "uniformPressure", "uniform pressure"))


def src(phrase, rng):
    """'f04:Ln' for the first line of the range (1-based, inclusive) that holds the phrase."""
    for i in range(rng[0] - 1, rng[1]):
        if phrase in OUT[i]:
            return "f04:L%d" % (i + 1)
    raise SystemExit("make_fixtures: %r not in the reference output (lines %r)" % (phrase, rng))


def line(phrase, rng):
    return int(src(phrase, rng)[5:])


def block(tag):
    """The line range of the clutch block headed '  [tag] ' in the output."""
    start = line("  [%s] " % tag, (1, len(OUT)))
    end = start
    while end < len(OUT) and OUT[end].startswith("      "):
        end += 1
    return (start, end)


def item(output, value, unit, source, **more):
    e = {"output": output, "value": value + 0.0 if isinstance(value, float) else value}
    if unit is not None:
        e["unit"] = unit
    e["source"] = source
    e.update(more)
    return e


def clutch_inputs(n1=2, n2=1, W=3200.0, mu=0.3, ri=0.08, ro=0.12, beta=None, condition="run-in",
                  engaged=True, demand=None, rpm=None, slip=None):
    d = {"clutch": "plate" if beta is None else "cone", "discsDrivingSide": n1, "discsDrivenSide": n2,
         "springForceN": W, "mu": mu, "innerRadiusM": ri, "outerRadiusM": ro}
    if beta is not None:
        d["halfAngleRad"] = beta * DEG
    d["faceCondition"] = condition
    d["engaged"] = engaged
    if demand is not None:
        d["demandedTorqueNm"] = demand
    if rpm is not None:
        d["speedRevPerMin"] = rpm
    if slip is not None:
        d["slip"] = slip
    return d


def slip_inputs(I1, w1, I2, w2, driving="free", torque=None):
    d = {"inertiaDrivingKgM2": I1, "speedDrivingRadPerS": w1, "inertiaDrivenKgM2": I2,
         "speedDrivenRadPerS": w2, "driving": driving, "slipTorque": "capacity" if torque is None else "given"}
    if torque is not None:
        d["slipTorqueNm"] = torque
    return d


def case(label, inputs, expected, query=None, st=("valid", None), field=None, source="rule (SSOT 2.6)"):
    s = {"status": st[0], "code": st[1], "source": source}
    if field:
        s["field"] = field
    return {"label": label, "inputs": inputs, "query": query, "expected": expected, "expectedStatus": s}


def rule_case(label, inputs, code, field=None, status="invalid-input", source="rule (SSOT 2.2, 2.6)", query=None):
    return case(label, inputs, [], query=query, st=(status, code), field=field, source=source)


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


def pressure_mpa(p):
    return "%s MPa" % F(p / 1e6)


def clutch_outputs(d, rng):
    """Every output of SSOT 2.5 for one clutch run that the block in rng prints."""
    n1, n2, W, mu = d["discsDrivingSide"], d["discsDrivenSide"], d["springForceN"], d["mu"]
    ri, ro = d["innerRadiusM"], d["outerRadiusM"]
    cone = d["clutch"] == "cone"
    beta = d.get("halfAngleRad", math.pi / 2.0)
    n = R.a_pairs(n1, n2)
    lead, other = ("uw", "up") if d["faceCondition"] == "run-in" else ("up", "uw")
    demand, rpm = d.get("demandedTorqueNm"), d.get("speedRevPerMin")
    out = [item("pairs", n, "1", src("-> %d pairs" % n, rng)),
           item("forcePerPairN", W, "N", src("W = %s N" % F(W), rng))]
    if cone:
        N = W / math.sin(beta)
        phi = math.atan(mu)
        out.append(item("normalForcePerPairN", N, "N", src("W/sin(beta) = %s N" % F(N), rng)))
        out.append(item("coneGain", 1.0 / math.sin(beta), "1", src("gain 1/sin(beta) = %s" % F(1.0 / math.sin(beta)), rng)))
        out.append(item("halfAngleRad", beta, "rad", src("half-angle %s deg" % F(beta / DEG), rng)))
        out.append(item("frictionAngleRad", phi, "rad", src("friction angle %s deg" % F(phi / DEG), rng)))
    caps, states = {}, {}
    for asn, key, word in ASN:
        prefix = "      %s (" % word
        ln = line(prefix, rng)
        at = (ln, ln)
        rf = R.a_rf(ri, ro, asn)
        cap = R.a_capacity(n, mu, W, ri, ro, asn, beta) if d["engaged"] else 0.0
        caps[asn] = cap
        out.append(item("frictionRadiusM." + key, rf, "m", src("friction radius %s mm;" % F(rf * 1e3), at)))
        out.append(item("capacityNm." + key, cap, "N.m", src("capacity %s N.m" % F(cap), at)))
        if asn == "up" or ri > 0:
            pin = R.a_inner_pressure(W, ri, ro, asn)
            out.append(item("innerEdgePressurePa." + key, pin, "Pa",
                            src("pressure at the inner edge %s" % pressure_mpa(pin), at)))
        else:
            out.append({"output": "innerEdgePressurePa." + key, "status": "singular",
                        "code": "f03.centre-pressure-unbounded", "source": src("inner edge no limit", at)})
        if asn == "uw" and ri > 0:
            pout = W / (2 * math.pi * (ro - ri) * ro)
            out.append(item("outerEdgePressurePa.uniformWear", pout, "Pa", src("outer edge %s" % pressure_mpa(pout), at)))
        if rpm is not None:
            pw = cap * rpm * R.RPM
            out.append(item("powerAtCapacityW." + key, pw, "W", src("power at capacity %s W" % F(pw), at)))
        if demand is not None:
            states[asn] = R.state(d["engaged"], demand, cap)
            need = R.a_axial_for(demand, n, mu, ri, ro, asn, beta)
            out.append(item("springForceForDemandN." + key, need, "N",
                            src("axial force needed for %s N.m: %s N" % (F(demand), F(need)), (ln + 1, ln + 1))))
    if demand is not None:
        ln = line("      %s (" % ("uniform wear" if lead == "uw" else "uniform pressure"), rng)
        out.append(item("clutchState", states[lead], None, src("state %s" % states[lead], (ln + 1, ln + 1))))
        ln = line("      %s (" % ("uniform wear" if other == "uw" else "uniform pressure"), rng)
        out.append(item("clutchStateOtherAssumption", states[other], None,
                        src("state %s" % states[other], (ln + 1, ln + 1))))
        if rpm is not None and states[lead] == "engaged-no-slip":
            pt = demand * rpm * R.RPM
            out.append(item("powerTransmittedW", pt, "W", src("power transmitted %s W" % F(pt), rng)))
    else:
        out.append({"output": "clutchState", "status": "unsupported", "code": "f04.no-demand", "source": "rule (SSOT 2.5)"})
    return out


def size_case(label, M, mu, pmax, k, rng):
    ri, ro, W = R.a_size(M, 2, mu, pmax, k)
    return case(label, {"targetTorqueNm": M, "pairs": 2, "mu": mu, "pressureLimitPa": pmax, "radiusRatio": k}, [
        item("innerRadiusM", ri, "m", src("inner radius %s mm" % F(ri * 1e3), rng)),
        item("outerRadiusM", ro, "m", src("outer %s mm" % F(ro * 1e3), rng)),
        item("springForceN", W, "N", src("axial force %s N" % F(W), rng)),
        item("capacityNm", M, "N.m", src("check capacity %s N.m" % F(R.a_capacity(2, mu, W, ri, ro, "uw")), rng))],
        source="rule (SSOT 2.5)")


def slip_outputs(I1, w1, I2, w2, M, rng, held=False):
    A = R.a_slip(I1, w1, I2, w2, M, held)
    if held:
        return [item("commonSpeedRadPerS", A["wc"], "rad/s", src("held at %s rad/s" % F(w1), rng)),
                item("slipTimeS", A["t"], "s", src("slip lasts %s s" % F(A["t"]), rng)),
                item("workByEngineJ", A["work"], "J", src("work put in %s J" % F(A["work"]), rng)),
                item("energyToDrivenJ", A["gain"], "J", src("energy given to rotor 2 %s J" % F(A["gain"]), rng)),
                item("heatJ", A["heat"], "J", src("heat %s J" % F(A["heat"]), rng))]
    out = [item("commonSpeedRadPerS", A["wc"], "rad/s", src("common speed %s rad/s" % F(A["wc"]), rng)),
           item("slipTimeS", A["t"], "s", src("slip lasts %s s" % F(A["t"]), rng)),
           item("kineticEnergyBeforeJ", A["ke0"], "J", src("kinetic energy %s J ->" % F(A["ke0"]), rng)),
           item("kineticEnergyAfterJ", A["ke1"], "J", src("-> %s J" % F(A["ke1"]), rng)),
           item("heatJ", A["heat"], "J", src("heat %s J" % F(A["heat"]), rng)),
           item("heatFraction", A["heat"] / A["ke0"], "1", src("%s %% of the starting energy" % F(100 * A["heat"] / A["ke0"]), rng))]
    return out


def queries(tag, I1, w1, I2, w2, M, times, rng, held=False):
    A = R.a_slip(I1, w1, I2, w2, M, held)
    out = []
    for t in times:
        ln = line("[%s] t = %s s:" % (tag, F(t)), rng)
        at = (ln, ln)
        tt = min(t, A["t"])
        if t < A["t"]:
            x1, x2, st = (w1 if held else w1 - M / I1 * t), w2 + M / I2 * t, "engaged-slipping"
        else:
            x1 = x2 = A["wc"]
            st = "engaged-no-slip"
        heat = M * ((w1 - w2) * tt - 0.5 * (M / I2 + (0.0 if held else M / I1)) * tt * tt)
        out.append(item("speedDrivingRadPerS", x1, "rad/s", src("rotor 1 %s rad/s" % F(x1), at), atTimeS=t))
        out.append(item("speedDrivenRadPerS", x2, "rad/s", src("rotor 2 %s rad/s" % F(x2), at), atTimeS=t))
        out.append(item("slipSpeedRadPerS", x1 - x2, "rad/s", src("slip speed %s rad/s" % F(x1 - x2), at), atTimeS=t))
        out.append(item("heatSoFarJ", heat, "J", src("heat so far %s J" % F(heat), at), atTimeS=t))
        if held:
            work = M * w1 * tt
            phrase = ("at t = 1 s: %s J" if t == 1.0 else "meeting time on: %s J") % F(work)
            out.append(item("workByEngineSoFarJ", work, "J", src(phrase, (1, len(OUT))), atTimeS=t))
        out.append(item("state", st, None, src("state %s" % st, at), atTimeS=t))
    return out


def clutch_case(label, d, rng):
    return case(label, d, clutch_outputs(d, rng))


FX = []

# F0: starter hand-check
FX.append(fixture("F04-F0", "Starter check kept", [case(
    "2 pairs, 1000 N, mu 0.3, friction radius 50 mm",
    clutch_inputs(W=1000.0, ri=0.04, ro=0.06),
    [item("pairs", 2, "1", src("2 faces", (142, 143))),
     item("capacityNm.uniformWear", R.a_capacity(2, 0.3, 1000.0, 0.04, 0.06, "uw"), "N.m", src("route A 30", (143, 143)))])]))

FX.append(fixture("F04-F1", "Ordinary nominal case; slipping",
                  [clutch_case("preset", clutch_inputs(demand=250.0, rpm=2400.0), block("preset"))]))
FX.append(fixture("F04-F2", "One pair", [clutch_case("preset, one pair", clutch_inputs(n1=1), block("preset, one pair only"))]))
FX.append(fixture("F04-F3", "Scaling with W", [clutch_case("preset, W = 6400 N", clutch_inputs(W=6400.0),
                                                         block("preset, double spring force"))]))
FX.append(fixture("F04-F4", "Leading assumption", [clutch_case(
    "preset, new faces", clutch_inputs(demand=250.0, rpm=2400.0, condition="new"), block("preset, new faces"))]))
FX.append(fixture("F04-F5", "Disengaged", [case(
    "preset, pedal down", clutch_inputs(engaged=False, demand=250.0),
    [item("capacityNm.uniformWear", 0.0, "N.m", src("capacity 0,", (35, 35))),
     item("capacityNm.uniformPressure", 0.0, "N.m", src("capacity 0,", (35, 35))),
     item("clutchState", R.state(False, 250.0, 0.0), None, src("state disengaged", (35, 35)))])]))

cs = []
for (n1, n2), ln in zip(((1, 1), (2, 1), (2, 2), (3, 2), (3, 3), (4, 3)), range(29, 35)):
    n = R.a_pairs(n1, n2)
    uw, up = [R.a_capacity(n, 0.3, 3200.0, 0.08, 0.12, a) for a in ("uw", "up")]
    st = R.state(True, 250.0, uw)
    cs.append(case("discs %d + %d" % (n1, n2), clutch_inputs(n1=n1, n2=n2, demand=250.0), [
        item("pairs", n, "1", src("%d pairs" % n, (ln, ln))),
        item("capacityNm.uniformWear", uw, "N.m", src("capacity %s N.m (uniform wear)" % F(uw), (ln, ln))),
        item("capacityNm.uniformPressure", up, "N.m", src("%s N.m (uniform pressure)" % F(up), (ln, ln))),
        item("clutchState", st, None, src("state %s" % st, (ln, ln)))]))
FX.append(fixture("F04-F6", "Activity A001", cs))

cs = []
for dem, ln in ((192.0, 145), (192.0 - 1e-6, 146), (192.0 + 1e-6, 147)):
    st = R.state(True, dem, R.a_capacity(2, 0.3, 3200.0, 0.08, 0.12, "uw"))
    cs.append(case("demand %s N.m" % F(dem), clutch_inputs(demand=dem),
                   [item("clutchState", st, None, src("state %s" % st, (ln, ln)))]))
FX.append(fixture("F04-F7", "State boundary, both sides", cs))
FX.append(fixture("F04-F8", "Zero demand", [case("demand 0", clutch_inputs(demand=0.0), [
    item("clutchState", R.state(True, 0.0, 192.0), None, src("state engaged-no-slip", (149, 149)))])]))

cs = []
for b, ln in zip((90.0, 60.0, 45.0, 30.0, 20.0, 12.5, 10.0), range(37, 44)):
    beta = b * DEG
    at = (ln, ln)
    uw, up = [R.a_capacity(1, 0.3, 3200.0, 0.08, 0.12, a, beta) for a in ("uw", "up")]
    cs.append(case("half-angle %s deg" % F(b), clutch_inputs(n1=1, beta=b), [
        item("normalForcePerPairN", 3200.0 / math.sin(beta), "N", src("normal force %s N" % F(3200.0 / math.sin(beta)), at)),
        item("coneGain", 1.0 / math.sin(beta), "1", src("gain %s," % F(1.0 / math.sin(beta)), at)),
        item("capacityNm.uniformWear", uw, "N.m", src("capacity %s N.m (uniform wear)" % F(uw), at)),
        item("capacityNm.uniformPressure", up, "N.m", src("%s N.m (uniform pressure)" % F(up), at)),
        item("frictionAngleRad", math.atan(0.3), "rad", src("friction angle %s deg" % F(math.atan(0.3) / DEG), at))]))
FX.append(fixture("F04-F9", "Activity A002; a 90 degree cone equals the flat pair", cs))

W2r = 2 * math.pi * 0.1e6 * 0.080 * 0.040
FX.append(fixture("F04-F10", "Worked case P002 (b); holds",
                  [clutch_case("rounded ring at the pressure limit", clutch_inputs(W=W2r, demand=120.0), block("P002 rounded"))]))
s5 = math.sin(12.5 * DEG)
FX.append(fixture("F04-F11", "Practice cone P005", [clutch_case(
    "P005", clutch_inputs(n1=1, W=600.0, mu=0.25, ri=0.100 - 0.025 * s5, ro=0.100 + 0.025 * s5, beta=12.5), block("P005"))]))

a3 = R.a_capacity(2, 0.3, 2000.0, 0.08, 0.12, "uw")
times = [0.0, 0.1, 0.25, 0.46875, 0.6, 0.703125]
FX.append(fixture("F04-F12", "Activity A003; worked slip P003 (a)", [case(
    "preset faces pushed with 2000 N, slipping at capacity",
    clutch_inputs(W=2000.0, slip=slip_inputs(0.5, 150.0, 1.5, 0.0)),
    [item("capacityNm.uniformWear", a3, "N.m", src("capacity %s N.m" % F(a3), (256, 256)))]
    + slip_outputs(0.5, 150.0, 1.5, 0.0, 120.0, (59, 61))
    + queries("P003", 0.5, 150.0, 1.5, 0.0, 120.0, times, (161, 166)), query=times)]))

FX.append(fixture("F04-F13", "Worked cone P007; slipping", [clutch_case(
    "P007", clutch_inputs(n1=1, W=400.0, ri=0.07, ro=0.09, beta=15.0, demand=40.0, rpm=1500.0), block("P007"))]))
FX.append(fixture("F04-F14", "Cone gain: the same rings flat", [clutch_case(
    "P007 as a flat pair", clutch_inputs(n1=1, W=400.0, ri=0.07, ro=0.09), block("P007 as a flat pair"))]))
FX.append(fixture("F04-F15", "Sizing (size entry)", [size_case("P002", 120.0, 0.30, 0.1e6, 1.5, (49, 50))]))
FX.append(fixture("F04-F16", "Practice sizing (size entry)", [size_case("P008", 300.0, 0.35, 0.15e6, 1.4, (98, 99))]))

times = [1.0, 1.875, 2.8125]
FX.append(fixture("F04-F17", "Engine held", [case(
    "P003 (b)", clutch_inputs(W=2000.0, slip=slip_inputs(0.5, 150.0, 1.5, 0.0, "held")),
    slip_outputs(0.5, 150.0, 1.5, 0.0, 120.0, (62, 63), held=True)
    + queries("P003 held", 0.5, 150.0, 1.5, 0.0, 120.0, times, (168, 171), held=True), query=times)]))

FX.append(fixture("F04-F18", "Practice slip P006", [
    case("free", clutch_inputs(slip=slip_inputs(0.8, 120.0, 2.4, 30.0, "free", 90.0)),
         slip_outputs(0.8, 120.0, 2.4, 30.0, 90.0, (80, 82))),
    case("held", clutch_inputs(slip=slip_inputs(0.8, 120.0, 2.4, 30.0, "held", 90.0)),
         slip_outputs(0.8, 120.0, 2.4, 30.0, 90.0, (83, 84), held=True))]))
FX.append(fixture("F04-F19", "Assessment item P107", [case(
    "P107", clutch_inputs(slip=slip_inputs(0.4, 200.0, 1.2, 40.0, "free", 100.0)),
    slip_outputs(0.4, 200.0, 1.2, 40.0, 100.0, (132, 134)))]))
FX.append(fixture("F04-F20", "Assessment item P108", [case(
    "P108", clutch_inputs(slip=slip_inputs(1.0, 150.0, 2.0, 0.0, "held", 150.0)),
    slip_outputs(1.0, 150.0, 2.0, 0.0, 150.0, (137, 138), held=True))]))

FX.append(fixture("F04-F21", "Assessment item P101", [case(
    "P101", clutch_inputs(n1=5, n2=4, W=2000.0, ri=0.05, ro=0.1), [
        item("pairs", R.a_pairs(5, 4), "1", src("pairs 8", (103, 103))),
        item("forcePerPairN", 2000.0, "N", src("force at every pair 2000 N", (103, 103)))])]))
c102 = R.a_capacity(3, 0.25, 1500.0, 0.05, 0.07, "uw")
FX.append(fixture("F04-F22", "Assessment item P102", [case(
    "P102", clutch_inputs(n1=2, n2=2, W=1500.0, mu=0.25, ri=0.05, ro=0.07), [
        item("pairs", 3, "1", src("pairs 3", (105, 105))),
        item("capacityNm.uniformWear", c102, "N.m", src("capacity %s N.m" % F(c102), (105, 105)))])]))
FX.append(fixture("F04-F23", "Assessment item P103", [clutch_case(
    "P103", clutch_inputs(W=4000.0, mu=0.28, ri=0.1, ro=0.15, demand=250.0, rpm=3000.0), block("P103"))]))
FX.append(fixture("F04-F24", "Assessment item P104", [clutch_case(
    "P104", clutch_inputs(W=3000.0, mu=0.32, ri=0.09, ro=0.14, demand=300.0, condition="new"), block("P104"))]))
FX.append(fixture("F04-F25", "Assessment item P105", [clutch_case(
    "P105", clutch_inputs(n1=1, W=500.0, ri=0.11, ro=0.13, beta=20.0, condition="new"), block("P105"))]))
g18 = 1.0 / math.sin(18 * DEG)
cap106 = R.a_capacity(1, 0.3, 300.0, 0.07, 0.09, "uw", 18 * DEG)
flat106 = R.a_axial_for(cap106, 1, 0.3, 0.07, 0.09, "uw")
FX.append(fixture("F04-F26", "Assessment item P106", [
    case("P106", clutch_inputs(n1=1, W=300.0, ri=0.07, ro=0.09, beta=18.0),
         [item("coneGain", g18, "1", src("gain %s" % F(g18), (130, 130)))]),
    case("a flat pair of the same rings asked for the cone's torque",
         clutch_inputs(n1=1, W=300.0, ri=0.07, ro=0.09, demand=cap106),
         [item("springForceForDemandN.uniformWear", 300.0 * g18, "N",
               src("flat axial force %s N" % F(300.0 / math.sin(18 * DEG)), (130, 130)))])]))
assert abs(flat106 - 300.0 * g18) < 1e-9

FX.append(fixture("F04-F27", "Zero friction", [case("mu = 0", clutch_inputs(mu=0.0, demand=250.0), [
    item("capacityNm.uniformWear", 0.0, "N.m", src("capacity 0 N.m", (148, 148))),
    item("capacityNm.uniformPressure", 0.0, "N.m", "rule (SSOT 2.4)"),
    item("clutchState", "engaged-slipping", None, src("engaged-slipping", (148, 148))),
    {"output": "springForceForDemandN.uniformWear", "status": "unsupported", "code": "f04.no-friction",
     "source": "rule (SSOT 2.5)"},
    {"output": "springForceForDemandN.uniformPressure", "status": "unsupported", "code": "f04.no-friction",
     "source": "rule (SSOT 2.5)"}])]))

eq = R.a_slip(0.5, 100.0, 1.5, 100.0, 120.0)
FX.append(fixture("F04-F28", "Equal speeds; no slip", [case(
    "both at 100 rad/s", clutch_inputs(slip=slip_inputs(0.5, 100.0, 1.5, 100.0, "free", 120.0)), [
        item("slipTimeS", eq["t"], "s", src("slip time %s s" % F(eq["t"]), (156, 156))),
        item("commonSpeedRadPerS", eq["wc"], "rad/s", src("common speed %s rad/s" % F(eq["wc"]), (156, 156))),
        item("heatJ", eq["heat"], "J", src("heat %s J" % F(eq["heat"]), (156, 156)))])]))

solid_uw = R.a_capacity(2, 0.3, 3200.0, 0.0, 0.12, "uw")
solid_up = R.a_capacity(2, 0.3, 3200.0, 0.0, 0.12, "up")
FX.append(fixture("F04-F29", "F03's solid-face state through F04", [case("r_i = 0", clutch_inputs(ri=0.0), [
    item("capacityNm.uniformWear", solid_uw, "N.m", src("uniform wear %s N.m" % F(solid_uw), (150, 150))),
    item("capacityNm.uniformPressure", solid_up, "N.m", src("uniform pressure %s N.m" % F(solid_up), (150, 150))),
    {"output": "innerEdgePressurePa.uniformWear", "status": "singular", "code": "f03.centre-pressure-unbounded",
     "source": src("inner pressure no limit", (150, 150))}])]))

FX.append(fixture("F04-F30", "Properties over F04-F1 to F04-F29", [case("preset; the properties below", clutch_inputs(), [])],
    properties=[
        {"property": "capacity proportional to n_p", "source": src("n 1..6 over n=1: 1, 2, 3, 4, 5, 6", (153, 153))},
        {"property": "capacity proportional to W", "source": src("2 W over W (preset): 2", (154, 154))},
        {"property": "capacity independent of speed", "source": src("speed 0 and 6000 rev/min", (154, 154))},
        {"property": "uniform pressure capacity is never below uniform wear", "source": "rule (SSOT 2.4)"},
        {"property": "heat plus final kinetic energy equals starting kinetic energy",
         "source": src("4218.75 + 1406.25 = 5625", (157, 157))},
        {"property": "momentum kept with both rotors free", "source": src("momentum: before / after", (173, 186))},
        {"property": "engine held, load from rest: heat equals the energy given to the load",
         "source": src("(P003 held): 16875 and 16875", (158, 158))}]))

FX.append(fixture("F04-F31", "Cross-field constraints", [
    rule_case("discs 3 + 1", clutch_inputs(n1=3), "f04.pack-not-alternating"),
    rule_case("inner radius equal to outer", clutch_inputs(ri=0.12), "f04.zero-width"),
    rule_case("inner radius 0.13 m", clutch_inputs(ri=0.13), "f04.radii-reversed")]))


def without(d, key):
    return {k: v for k, v in d.items() if k != key}


plate_with_angle = clutch_inputs()
plate_with_angle["halfAngleRad"] = 60.0 * DEG
FX.append(fixture("F04-F32", "Mode schema; cone domain", [
    rule_case("cone with 2 driving discs", clutch_inputs(n1=2, beta=15.0), "f04.not-valid", "discsDrivingSide"),
    rule_case("plate with a half-angle", plate_with_angle, "f04.not-valid", "halfAngleRad"),
    rule_case("cone without a half-angle", without(clutch_inputs(n1=1, beta=15.0), "halfAngleRad"),
              "f04.not-valid", "halfAngleRad"),
    rule_case("half-angle 5 deg", clutch_inputs(n1=1, beta=5.0), "f04.out-of-range", "halfAngleRad")]))

extra = clutch_inputs()
extra["radius"] = 0.05
FX.append(fixture("F04-F33", "Single-field domains", [
    rule_case("W = 0", clutch_inputs(W=0.0), "f04.force-not-positive", "springForceN"),
    rule_case("mu = -0.1", clutch_inputs(mu=-0.1), "f04.mu-negative", "mu"),
    rule_case("discs 9 + 8", clutch_inputs(n1=9, n2=8), "f04.out-of-range", "discsDrivingSide"),
    rule_case("outer radius 0.6 m", clutch_inputs(ro=0.6), "f04.out-of-range", "outerRadiusM"),
    rule_case("demand -1 N.m", clutch_inputs(demand=-1.0), "f04.out-of-range", "demandedTorqueNm"),
    rule_case("speed 20001 rev/min", clutch_inputs(rpm=20001.0), "f04.out-of-range", "speedRevPerMin"),
    rule_case("W is not a number", clutch_inputs(W="NaN"), "f04.not-valid", "springForceN"),
    rule_case("discs 1.5 + 1", clutch_inputs(n1=1.5), "f04.not-valid", "discsDrivingSide"),
    rule_case("extra key radius", extra, "f04.not-valid", "radius")]))

p003 = slip_inputs(0.5, 150.0, 1.5, 0.0)
SLIP_FREE = ("commonSpeedRadPerS", "slipTimeS", "kineticEnergyBeforeJ", "kineticEnergyAfterJ", "heatJ", "heatFraction")
QUERY_FREE = ("speedDrivingRadPerS", "speedDrivenRadPerS", "slipSpeedRadPerS", "heatSoFarJ", "state")


def unsupported(outputs, code, source, **more):
    out = []
    for o in outputs:
        e = {"output": o, "status": "unsupported", "code": code, "source": source}
        e.update(more)
        out.append(e)
    return out


def query_case(label, inputs, t, code):
    return case(label, inputs, unsupported(QUERY_FREE, code, "rule (SSOT 2.8)", atTimeS=t), query=[t])


FX.append(fixture("F04-F34", "Slip domain; query domain", [
    rule_case("driven side faster", clutch_inputs(W=2000.0, slip=slip_inputs(0.5, 150.0, 1.5, 160.0)), "f04.driven-faster"),
    case("capacity slip torque with mu = 0", clutch_inputs(mu=0.0, slip=p003),
         unsupported(SLIP_FREE, "f04.never-locks", "rule (SSOT 2.6)")),
    case("slip case with the clutch disengaged", clutch_inputs(W=2000.0, engaged=False, slip=p003),
         unsupported(SLIP_FREE, "f04.never-locks", "rule (SSOT 2.2, 2.6)")),
    query_case("query at t = -0.01 s", clutch_inputs(W=2000.0, slip=p003), -0.01, "f04.time-out-of-range"),
    query_case("query at t = 0.71 s", clutch_inputs(W=2000.0, slip=p003), 0.71, "f04.time-out-of-range"),
    query_case("query of a run without a slip case", clutch_inputs(), 0.0, "f04.no-slip-case")]))

FX.append(fixture("F04-F35", "Practice problem P004", [
    clutch_case("(a) and (b): 1.5 kN spring, 60 N.m asked", clutch_inputs(n1=3, n2=2, W=1500.0, mu=0.1, ri=0.06, ro=0.09,
                                                                        demand=60.0), block("P004")),
    clutch_case("(b): the spring found for 60 N.m",
                clutch_inputs(n1=3, n2=2, W=2000.0, mu=0.1, ri=0.06, ro=0.09, demand=60.0),
                block("P004 spring for 60 N.m")),
    clutch_case("(c): 1.5 kN spring, 40 N.m at 3000 rev/min",
                clutch_inputs(n1=3, n2=2, W=1500.0, mu=0.1, ri=0.06, ro=0.09, demand=40.0, rpm=3000.0),
                block("P004 (c)"))]))
FX.append(fixture("F04-F36", "Assessment item P109 (size entry)",
                  [size_case("P109", 200.0, 0.30, 0.12e6, 1.6, (line("[P109] target", (1, len(OUT))),
                                                                line("[P109] target", (1, len(OUT))) + 1))]))


ORDER = ("output", "value", "unit", "atol", "rtol", "source")


def tolerance_of(entry, inputs, cases_values):
    """(atol, rtol) of one numeric expected entry: SSOT 5.1 evaluated for this case."""
    unit = entry["unit"]
    if entry["output"] == "pairs":
        return 0.0, 0.0
    if unit in ("m", "s", "rad", "1"):
        return 1e-12, 1e-9
    if "targetTorqueNm" in inputs:
        n, mu = inputs["pairs"], inputs["mu"]
        W, ro = cases_values["springForceN"], cases_values["outerRadiusM"]
    else:
        n, mu = R.a_pairs(inputs["discsDrivingSide"], inputs["discsDrivenSide"]), inputs["mu"]
        W, ro = inputs["springForceN"], inputs["outerRadiusM"]
    if unit == "N.m":
        return 1e-9 * n * mu * W * ro, 1e-9
    if unit == "N":
        return 1e-9 * W, 1e-9
    if unit == "Pa":
        return 1e-9 * W / ro ** 2, 1e-9
    if unit == "W":
        return 1e-9 * n * mu * W * ro * inputs["speedRevPerMin"] * R.RPM, 1e-9
    s = inputs["slip"]
    if unit == "rad/s":
        return 1e-9 * s["speedDrivingRadPerS"], 1e-9
    assert unit == "J", unit
    ke0 = 0.5 * s["inertiaDrivingKgM2"] * s["speedDrivingRadPerS"] ** 2 \
        + 0.5 * s["inertiaDrivenKgM2"] * s["speedDrivenRadPerS"] ** 2
    if s["driving"] == "held":
        M = s.get("slipTorqueNm") or R.a_capacity(n, mu, W, inputs["innerRadiusM"], ro, "uw")
        w1 = s["speedDrivingRadPerS"]
        t = s["inertiaDrivenKgM2"] * (w1 - s["speedDrivenRadPerS"]) / M
        return 1e-9 * M * w1 * t, 1e-9
    return 1e-9 * ke0, 1e-9


def with_tolerances(part):
    values = {e["output"]: e["value"] for e in part["expected"] if "value" in e}
    out = []
    for e in part["expected"]:
        v = e.get("value")
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            out.append(e)
            continue
        atol, rtol = tolerance_of(e, part["inputs"], values)
        d = dict(e, atol=atol, rtol=rtol)
        ordered = {k: d[k] for k in ORDER}
        ordered.update({k: d[k] for k in d if k not in ORDER})
        out.append(ordered)
    part["expected"] = out


for f in FX:
    for part in [f] + f.get("variants", []):
        with_tolerances(part)

DOC = {
    "topicId": "F04",
    "ssotRevision": "0.3",
    "generatedBy": "reference/make_fixtures.py",
    "referenceOutput": "reference/f04_reference_output.txt",
    "status": "draft; T0 BLOCKED; not approved",
    "conventions": {"inputs": "SI; the model's keys of SSOT 2.2 (F04-F15, F04-F16 and F04-F36 use the inputs of the size entry); speedRevPerMin is in rev/min",
                    "signs": "every output is a size; friction on the driving side acts against its rotation, on the driven side with it",
                    "shape": "inputs, query, expected, expectedStatus belong to the fixture's first case; further cases are in variants, each with the same keys; query is a list of times in s, and a queried output carries atTimeS",
                    "expected": "the outputs listed are checked; where the status is not valid the list is empty",
                    "source": "f04:Ln is line n of the reference output, where the value's %.15g string is printed (mm for a radius, MPa for a pressure, degrees for an angle)"},
    "tolerance": {"rule": "each numeric expected entry carries its own atol and rtol, |actual - expected| <= "
                          "atol + rtol*|expected|; the atol formulas are SSOT 5.1, evaluated for that case",
                  "exact": "counts (atol and rtol 0), states, statuses and codes"},
    "fixtures": FX,
}

# Added for the lesson screens (runtime wave 2): a second block beside the fixtures, for the numbers of section 12 of the
# reference output. The fixtures themselves are unchanged.
SECTION12 = (line("12. LESSON SCREENS", (1, len(OUT))), len(OUT))
DOC["lesson"] = [{"key": k, "value": v + 0.0, "unit": u, "source": src("  %s = %s %s" % (k, F(v), u), SECTION12)}
                 for k, v, u in R.lesson_values()]

if __name__ == "__main__":
    ids = [f["id"] for f in FX]
    assert ids == ["F04-F%d" % i for i in range(37)], ids
    text = json.dumps(DOC, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    with open(os.path.join(HERE, "..", "draft", "fixtures.json"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote draft/fixtures.json: %d fixtures, %d bytes" % (len(FX), len(text.encode("utf-8"))))
