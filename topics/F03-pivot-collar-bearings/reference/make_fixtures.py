#!/usr/bin/env python3
"""Write ../draft/fixtures.json: the fixtures F03-F0 to F03-F33 of SSOT 5.1 as pure data.

Standard library only. Every expected number is computed by route A (closed forms) of the topic's own
reference module f03_reference.py (imported from this folder), and every one is looked up in the
committed output f03_reference_output.txt: "source" names the line on which its full-precision string
(%.15g) appears beside the words for that quantity. The output prints radii in mm, pressures in MPa,
areas in mm2 and, on two lines, a load per millimetre; the data hold SI. A value that is not printed
there stops the script. Rule-based cases (invalid inputs, query domain) carry "rule (SSOT ...)".
Every expected number carries its own atol and rtol, the SSOT 5.1 formulas evaluated for that case
(counts are exact: both 0).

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
import f03_reference as R  # noqa: E402

DEG, F, PI, RPM = R.DEG, R.F, math.pi, R.RPM
with open(os.path.join(HERE, "f03_reference_output.txt"), encoding="utf-8") as fh:
    OUT = fh.read().split("\n")

SINGULAR = "f03.centre-pressure-unbounded"
ASN = (("up", "uniformPressure", "uniform pressure:"), ("uw", "uniformWear", "uniform wear:"))


def src(phrase, rng, prefix=None):
    """'f03:Ln' for the first line of the range (1-based, inclusive) that holds the phrase."""
    for i in range(rng[0] - 1, rng[1]):
        if phrase in OUT[i] and (prefix is None or OUT[i].strip().startswith(prefix)):
            return "f03:L%d" % (i + 1)
    raise SystemExit("make_fixtures: %r not in the reference output (lines %r)" % (phrase, rng))


def item(output, value, unit, source, **more):
    e = {"output": output, "value": value + 0.0 if isinstance(value, float) else value}
    if unit is not None:
        e["unit"] = unit
    e["source"] = source
    e.update(more)
    return e


def inputs(W=12000.0, ri=0.030, ro=0.060, mu=0.05, n=240.0, beta=None, collars=1, allowed=None):
    d = {"loadN": W, "innerRadiusM": ri, "outerRadiusM": ro, "mu": mu, "speedRevPerMin": n,
         "face": "flat" if beta is None else "conical"}
    if beta is not None:
        d["halfAngleRad"] = beta * DEG
    d["collars"] = collars
    if allowed is not None:
        d["allowedPressurePa"] = allowed
    return d


def bearing(d, rng, beta=None):
    """Every output of SSOT 2.5 for one run, each with the line that prints it."""
    W, ri, ro, mu = d["loadN"], d["innerRadiusM"], d["outerRadiusM"], d["mu"]
    omega, nc = d["speedRevPerMin"] * RPM, d["collars"]
    A = R.a_bearing(W, ri, ro, mu, omega, math.pi / 2.0 if beta is None else beta * DEG)
    out = [item("angularSpeedRadPerS", omega, "rad/s", src("(%s rad/s)" % F(omega), rng))]
    if beta is not None:
        out.append(item("normalForceN", A["N"], "N", src("W/sin(beta) = %s N" % F(A["N"]), rng)))
        out.append(item("faceWidthM", A["width"], "m", src("face width along the cone %s mm" % F(A["width"] * 1e3), rng)))
    for asn, key, prefix in ASN:
        a = A[asn]
        out.append(item("frictionRadiusM." + key, a["Rf"], "m",
                        src("friction radius %s mm;" % F(a["Rf"] * 1e3), rng, prefix)))
        if beta is not None:
            out.append(item("effectiveRadiusM." + key, a["Reff"], "m",
                            src("effective radius %s mm;" % F(a["Reff"] * 1e3), rng, prefix)))
        out.append(item("frictionTorqueNm." + key, a["M"], "N.m", src("torque %s N.m;" % F(a["M"]), rng, prefix)))
        out.append(item("powerLostW." + key, a["P"], "W", src("power lost %s W" % F(a["P"]), rng, prefix)))
    pu = R.a_pressure(W, ri, ro, "up", ro, nc)
    out.append(item("pressurePa.uniformPressure", pu, "Pa", src("pressure %s MPa everywhere" % F(pu / 1e6), rng)))
    C = W / nc / (2.0 * math.pi * (ro - ri))
    out.append(item("pressureTimesRadiusNPerM.uniformWear", C, "N/m", src("p x r = %s N/m" % F(C), rng)))
    pin = R.a_pressure(W, ri, ro, "uw", ri, nc)
    if pin is None:
        out.append({"output": "innerEdgePressurePa.uniformWear", "status": "singular", "code": SINGULAR,
                    "source": src("without limit (unbounded) at the inner edge", rng)})
    else:
        out.append(item("innerEdgePressurePa.uniformWear", pin, "Pa",
                        src("%s MPa at the inner edge" % F(pin / 1e6), rng)))
    pout = R.a_pressure(W, ri, ro, "uw", ro, nc)
    out.append(item("outerEdgePressurePa.uniformWear", pout, "Pa", src("%s MPa at the outer edge" % F(pout / 1e6), rng)))
    out.append(item("torqueRatio", A["ratio"], "1", src("uniform wear torque = %s (" % F(A["ratio"]), rng)))
    out.append(item("faceState", "ring" if ri > 0 else "solid-centre-pressure-unbounded", None, "rule (SSOT 2.5)"))
    return out


def case(label, d, expected, query=None, st=("valid", None), field=None, source="rule (SSOT 2.6)"):
    s = {"status": st[0], "code": st[1], "source": source}
    if field:
        s["field"] = field
    return {"label": label, "inputs": d, "query": query, "expected": expected, "expectedStatus": s}


def run(label, d, rng, beta=None):
    return case(label, d, bearing(d, rng, beta))


def rule_case(label, d, code, field=None, status="invalid-input", source="rule (SSOT 2.2, 2.6)", query=None):
    return case(label, d, [], query=query, st=(status, code), field=field, source=source)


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


def sizing(d, rng):
    area = math.pi * (d["outerRadiusM"] ** 2 - d["innerRadiusM"] ** 2)
    per = d["allowedPressurePa"] * area
    need = d["loadN"] / per
    n = math.ceil(need - 1e-12)
    return [item("faceAreaM2", area, "m2", src("area of one collar %s mm2" % F(area * 1e6), rng)),
            item("oneCollarLoadN", per, "N", src("one collar may carry %s N" % F(per), rng)),
            item("collarsNeededQuotient", need, "1", src("collars needed %s ->" % F(need), rng)),
            item("collarsNeeded", n, "1", src("-> %d;" % n, rng))]


FX = []

FX.append(fixture("F03-F0", "Starter hand-check kept", [
    run("W 1000 N, radii 20 and 40 mm, mu 0.1, at rest", inputs(W=1000.0, ri=0.02, ro=0.04, mu=0.1, n=0.0), (173, 178))]))
FX.append(fixture("F03-F1", "Ordinary nominal case", [run("preset collar", inputs(), (6, 11))]))
FX.append(fixture("F03-F2", "Named boundary state: solid face", [run("preset, no hole", inputs(ri=0.0), (12, 17))]))
FX.append(fixture("F03-F3", "Narrow ring", [run("preset, inner radius 55 mm", inputs(ri=0.055), (18, 23))]))

# F4: queries of the pressure strip
entries = []
for r, ln in ((0.030, 211), (0.0303, 212), (0.045, 213), (0.060, 214)):
    pu, pw = R.a_pressure(12000.0, 0.03, 0.06, "up", r), R.a_pressure(12000.0, 0.03, 0.06, "uw", r)
    for key, p, word in (("uniformPressure", pu, "uniform pressure"), ("uniformWear", pw, "uniform wear")):
        for name, v, unit, phrase in (
                ("pressurePa", p, "Pa", "%s %s Pa," % (word, F(p))),
                ("loadPerRadiusNPerM", p * 2 * math.pi * r, "N/m", "load per metre %s N/m" % F(p * 2 * math.pi * r)),
                ("torquePerRadiusN", 0.05 * p * 2 * math.pi * r * r, "N.m/m",
                 "torque per metre %s N" % F(0.05 * p * 2 * math.pi * r * r))):
            entries.append(item(name + "." + key, v, unit, src(phrase, (ln, ln)), atRadiusM=r))
FX.append(fixture("F03-F4", "Activity A002; pressure strip", [
    case("preset collar, four query radii", inputs(), entries, query=[0.030, 0.0303, 0.045, 0.060])]))

# F5: the sweep of A003
cs = []
for k in range(12):
    ri = 0.005 * k
    A = R.a_bearing(12000.0, ri, 0.060, 0.05, 240.0 * RPM)
    rng = (34 + k, 34 + k)
    cs.append(case("inner radius %d mm" % (5 * k), inputs(ri=ri), [
        item("frictionRadiusM.uniformPressure", A["up"]["Rf"], "m", src("friction radius %s /" % F(A["up"]["Rf"] * 1e3), rng)),
        item("frictionRadiusM.uniformWear", A["uw"]["Rf"], "m", src("/ %s mm;" % F(A["uw"]["Rf"] * 1e3), rng)),
        item("frictionTorqueNm.uniformPressure", A["up"]["M"], "N.m", src("torque %s /" % F(A["up"]["M"]), rng)),
        item("frictionTorqueNm.uniformWear", A["uw"]["M"], "N.m", src("/ %s N.m;" % F(A["uw"]["M"]), rng)),
        item("torqueRatio", A["ratio"], "1", src("up/uw %s (" % F(A["ratio"]), rng))]))
FX.append(fixture("F03-F5", "Activity A003 sweep", cs, properties=[
    {"property": "the ratio falls strictly at every step", "source": src("the ratio falls at every step: yes", (46, 46))}]))

FX.append(fixture("F03-F6", "Cone in A003 More, 60 degrees", [run("preset collar, half-angle 60 deg", inputs(beta=60.0), (48, 54), 60.0)]))
FX.append(fixture("F03-F7", "Cone in A003 More, 30 degrees", [run("preset collar, half-angle 30 deg", inputs(beta=30.0), (55, 61), 30.0)]))

d8 = inputs(allowed=1.0e6)
d8c = inputs(collars=2)
p8 = R.a_pressure(12000.0, 0.03, 0.06, "up", 0.03, 2)
FX.append(fixture("F03-F8", "Sizing within an allowed pressure", [
    case("P001 (c): allowed pressure 1 MPa", d8, sizing(d8, (71, 71))),
    case("the same with 2 collars", d8c, [item("pressurePa.uniformPressure", p8, "Pa",
                                              src("pressure with 2: %s MPa" % F(p8 / 1e6), (71, 71)))])]))

FX.append(fixture("F03-F9", "Worked case P002", [run("solid pivot, 20 kN", inputs(W=20000.0, ri=0.0, ro=0.05, mu=0.06, n=150.0), (73, 78))]))
d10 = inputs(W=15000.0, ri=0.025, ro=0.05, mu=0.08, n=200.0, beta=60.0)
FX.append(fixture("F03-F10", "Worked cone P003", [run("P003", d10, (80, 86), 60.0)]))
FX.append(fixture("F03-F11", "Cone against flat", [run("P003 as a flat face", inputs(W=15000.0, ri=0.025, ro=0.05, mu=0.08, n=200.0), (87, 92))]))

d12 = inputs(W=30000.0, ri=0.04, ro=0.07, mu=0.04, n=120.0, allowed=4.0e5)
c12 = run("P004", d12, (94, 99))
c12["expected"] = c12["expected"] + sizing(d12, (100, 100))
FX.append(fixture("F03-F12", "Practice case P004; sizing", [c12]))
FX.append(fixture("F03-F13", "Several collars: the torque is unchanged", [
    run("P004 with 8 collars", inputs(W=30000.0, ri=0.04, ro=0.07, mu=0.04, n=120.0, collars=8), (101, 106))]))
FX.append(fixture("F03-F14", "Practice case P005", [run("P005", inputs(W=9000.0, ri=0.045, ro=0.075, n=300.0), (108, 113))]))
FX.append(fixture("F03-F15", "Practice cone P006, solid", [
    run("P006", inputs(W=8000.0, ri=0.0, ro=0.04, mu=0.1, n=120.0, beta=45.0), (115, 121), 45.0)]))
FX.append(fixture("F03-F16", "Practice case P007; F02's collar value", [
    run("P007", inputs(W=8000.0, ri=0.015, ro=0.025, mu=0.12, n=0.0), (123, 128))]))
FX.append(fixture("F03-F17", "Assessment item P101", [run("P101", inputs(W=16000.0, ri=0.04, ro=0.08, n=0.0), (132, 137))]))

C102 = 10000.0 / (2.0 * math.pi * 0.050)
e18 = [item("pressureTimesRadiusNPerM.uniformWear", C102, "N/m", src("p x r = %s N/m" % F(C102), (140, 140))),
       {"output": "pressurePa.uniformWear", "atRadiusM": 0.0, "status": "singular", "code": SINGULAR,
        "source": src("centre: unbounded", (140, 140))},
       item("pressurePa.uniformWear", C102 / 0.010, "Pa", src("at 10 mm %s MPa" % F(C102 / 0.010 / 1e6), (140, 140)), atRadiusM=0.01),
       item("pressurePa.uniformWear", C102 / 0.050, "Pa", src("at 50 mm %s MPa" % F(C102 / 0.050 / 1e6), (140, 140)), atRadiusM=0.05)]
for r in (0.0, 0.01, 0.05):
    e18.append(item("loadPerRadiusNPerM.uniformWear", 200000.0, "N/m", src("N per mm %s" % F(200000.0 / 1e3), (357, 357)), atRadiusM=r))
FX.append(fixture("F03-F18", "Assessment item P102; singular query", [
    case("P102", inputs(W=10000.0, ri=0.0, ro=0.05, mu=0.1, n=0.0), e18, query=[0.0, 0.01, 0.05])],
    properties=[{"property": "load inside 10 mm radius, N", "value": 2000.0,
                 "source": src("load inside 10 mm 2000 N", (140, 140))}]))

FX.append(fixture("F03-F19", "Assessment item P103", [
    run("P103", inputs(W=18000.0, ri=0.035, ro=0.065, mu=0.06, n=360.0), (143, 148)),
    run("P103 with 3 collars", inputs(W=18000.0, ri=0.035, ro=0.065, mu=0.06, n=360.0, collars=3), (392, 398))]))
FX.append(fixture("F03-F20", "Assessment item P104", [
    run("P104", inputs(W=10000.0, ri=0.03, ro=0.06, mu=0.07, n=180.0, beta=75.0), (151, 157), 75.0)]))

cs = []
for ri, rng in ((0.012, (370, 376)), (0.032, (377, 383)), (0.044, (384, 390))):
    ratio = R.a_bearing(12000.0, ri, 0.080, 0.05, 0.0)["ratio"]
    cs.append(case("inner radius %d mm" % round(ri * 1e3), inputs(ri=ri, ro=0.080, n=0.0),
                   [item("torqueRatio", ratio, "1", src("uniform wear torque = %s (" % F(ratio), rng))]))
FX.append(fixture("F03-F21", "Assessment item P105", cs))
FX.append(fixture("F03-F22", "Assessment item P106", [run("P106", inputs(W=5000.0, ri=0.02, ro=0.1, mu=0.1, n=0.0), (164, 169))]))
FX.append(fixture("F03-F23", "Narrow limit; cancellation guard", [
    run("inner radius 59.999 mm", inputs(ri=0.060 - 1e-6), (181, 186))]))

z = R.a_bearing(12000.0, 0.030, 0.060, 0.0, 240.0 * RPM)
e24 = []
for asn, key, _ in ASN:
    e24.append(item("frictionRadiusM." + key, z[asn]["Rf"], "m", src("%s" % F(z[asn]["Rf"] * 1e3), (189, 189))))
    e24.append(item("frictionTorqueNm." + key, z[asn]["M"], "N.m", src("torque 0 and 0 N.m", (189, 189))))
    e24.append(item("powerLostW." + key, z[asn]["P"], "W", src("power 0 and 0 W", (189, 189))))
e24.append({"output": "torqueRatio", "status": "unsupported", "code": "f03.no-friction", "source": "rule (SSOT 2.5)"})
FX.append(fixture("F03-F24", "Zero friction", [case("mu = 0", inputs(mu=0.0), e24)]))

still = R.a_bearing(12000.0, 0.030, 0.060, 0.05, 0.0)
e25 = [item("angularSpeedRadPerS", 0.0, "rad/s", src("(0 rad/s)", (405, 405)))]
for asn, key, prefix in ASN:
    e25.append(item("frictionRadiusM." + key, still[asn]["Rf"], "m",
                    src("friction radius %s mm;" % F(still[asn]["Rf"] * 1e3), (406, 410), prefix)))
    e25.append(item("frictionTorqueNm." + key, still[asn]["M"], "N.m",
                    src("torque %s N.m;" % F(still[asn]["M"]), (6, 11), prefix)))
    e25.append(item("powerLostW." + key, still[asn]["P"], "W", src("power 0", (190, 190))))
FX.append(fixture("F03-F25", "Shaft at rest", [case("n = 0", inputs(n=0.0), e25)]))

# F26: at 90 degrees the cone is the flat face; 10 degrees is the lower end of the domain
FX.append(fixture("F03-F26", "Cone limits", [
    run("half-angle 90 deg", inputs(beta=90.0), (412, 418), 90.0),
    run("half-angle 10 deg", inputs(beta=10.0), (192, 198), 10.0)],
    properties=[{"property": "every output at 90 degrees equals the flat face (difference 0)",
                 "source": src("cone at 90 deg / flat face, torque", (226, 226))}]))

cs = []
for r, ln in ((1e-3, 200), (1e-6, 201), (1e-9, 202)):
    p = 12000.0 / (2.0 * math.pi * 0.060) / r
    cs.append(item("pressurePa.uniformWear", p, "Pa", src("pressure %s MPa;" % F(p / 1e6), (ln, ln)), atRadiusM=r))
    cs.append(item("loadPerRadiusNPerM.uniformWear", 200000.0, "N/m", src("load per mm of radius 200 N", (ln, ln)), atRadiusM=r))
FX.append(fixture("F03-F27", "Solid face under uniform wear: approach to the centre", [
    case("preset, no hole", inputs(ri=0.0), cs, query=[1e-3, 1e-6, 1e-9])]))

smallest = min(R.a_radius(i / 1000.0, 1.0, "up") / R.a_radius(i / 1000.0, 1.0, "uw") for i in range(1000))
half = 4.0 * (1 + 0.5 + 0.25) / (3.0 * 1.5 ** 2)
FX.append(fixture("F03-F28", "Comparison property", [run("preset collar (k = 0.5)", inputs(), (6, 11))],
                  properties=[
                      {"property": "smallest ratio, r_i/r_o from 0 to 0.999", "value": smallest,
                       "source": src("smallest ratio %s" % F(smallest), (204, 204))},
                      {"property": "ratio of a solid face", "value": 4.0 / 3.0,
                       "source": src("4/3 = %s" % F(4.0 / 3.0), (204, 204))},
                      {"property": "closed form of the ratio at k = 0.5", "value": half,
                       "source": src("at k = 0.5: %s" % F(half), (205, 205))}]))

dbl = R.a_bearing(24000.0, 0.030, 0.060, 0.05, 240.0 * RPM)
FX.append(fixture("F03-F29", "Scaling with the load", [case("W = 24000 N", inputs(W=24000.0), [
    item("frictionRadiusM." + key, dbl[asn]["Rf"], "m",
         src("friction radius %s mm;" % F(dbl[asn]["Rf"] * 1e3), (421, 425), prefix))
    for asn, key, prefix in ASN] + [
    item("frictionTorqueNm.uniformPressure", dbl["up"]["M"], "N.m", src("torques %s and" % F(dbl["up"]["M"]), (207, 207))),
    item("frictionTorqueNm.uniformWear", dbl["uw"]["M"], "N.m", src("and %s N.m;" % F(dbl["uw"]["M"]), (207, 207))),
    item("torqueRatio", dbl["ratio"], "1", src("ratio %s" % F(dbl["ratio"]), (207, 207)))])]))

FX.append(fixture("F03-F30", "Cross-field constraints", [
    rule_case("inner radius equal to outer", inputs(ri=0.06), "f03.zero-width"),
    rule_case("inner radius 0.07 m", inputs(ri=0.07), "f03.radii-reversed")]))

FX.append(fixture("F03-F31", "Single-field domains", [
    rule_case("W = 0", inputs(W=0.0), "f03.load-not-positive", "loadN"),
    rule_case("mu = -0.01", inputs(mu=-0.01), "f03.mu-negative", "mu"),
    rule_case("inner radius -1 mm", inputs(ri=-0.001), "f03.out-of-range", "innerRadiusM"),
    rule_case("speed -1", inputs(n=-1.0), "f03.out-of-range", "speedRevPerMin"),
    rule_case("outer radius 0.6 m", inputs(ro=0.6), "f03.out-of-range", "outerRadiusM"),
    rule_case("half-angle 5 deg", inputs(beta=5.0), "f03.out-of-range", "halfAngleRad"),
    rule_case("collars 21", inputs(collars=21), "f03.out-of-range", "collars"),
    rule_case("mu = 1.01", inputs(mu=1.01), "f03.out-of-range", "mu")]))


def without(d, key):
    return {k: v for k, v in d.items() if k != key}


extra = inputs()
extra["radius"] = 0.05
flat_with_angle = inputs()
flat_with_angle["halfAngleRad"] = 60.0 * DEG
OUTSIDE = "rule (SSOT 2.6, 2.8)"
FX.append(fixture("F03-F32", "Non-finite, missing and unknown keys; query domain", [
    rule_case("W is not a number", inputs(W="NaN"), "f03.not-valid", "loadN"),
    rule_case("mu missing", without(inputs(), "mu"), "f03.not-valid", "mu"),
    rule_case("extra key radius", extra, "f03.not-valid", "radius"),
    rule_case("collars 1.5", inputs(collars=1.5), "f03.not-valid", "collars"),
    rule_case("flat face with a half-angle", flat_with_angle, "f03.not-valid", "halfAngleRad"),
    rule_case("cone without a half-angle", without(inputs(beta=60.0), "halfAngleRad"), "f03.not-valid", "halfAngleRad"),
    rule_case("cone with 2 collars", inputs(beta=60.0, collars=2), "f03.not-valid", "collars"),
    rule_case("query at r = 0.029 m", inputs(), "f03.radius-outside-face", status="unsupported", source=OUTSIDE, query=[0.029]),
    rule_case("query at r = 0.061 m", inputs(), "f03.radius-outside-face", status="unsupported", source=OUTSIDE, query=[0.061])]))

# F33: the entry onePair offered to F04
cs = []
for label, ri, beta, rng in (("F04 preset flat pair", 0.080, None, (307, 311)),
                             ("the same radii, solid disc", 0.0, None, (312, 316)),
                             ("the same ring as a cone, 20 deg", 0.080, 20.0, (317, 321))):
    o = R.one_pair(3200.0, ri, 0.120, 0.3, 90.0 if beta is None else beta)
    d = {"loadN": 3200.0, "innerRadiusM": ri, "outerRadiusM": 0.120, "mu": 0.3,
         "face": "flat" if beta is None else "conical"}
    if beta is not None:
        d["halfAngleRad"] = beta * DEG
    exp = [item("normalForceN", o["normalForceN"], "N", src("normal force %s N" % F(o["normalForceN"]), rng)),
           item("torqueRatio", o["torqueRatio"], "1", src("uniform wear torque %s" % F(o["torqueRatio"]), rng))]
    for asn, key, prefix in ASN:
        a = o[asn]
        for name, k, unit, fmt, scale in (("frictionRadiusM", "frictionRadiusM", "m", "friction radius %s mm;", 1e3),
                                          ("effectiveRadiusM", "effectiveRadiusM", "m", "effective radius %s mm;", 1e3),
                                          ("frictionTorqueNm", "frictionTorqueNm", "N.m", "torque %s N.m", 1.0)):
            exp.append(item(name + "." + key, a[k], unit, src(fmt % F(a[k] * scale), rng, prefix)))
    exp.append(item("pressurePa.uniformPressure", o["pressurePa"], "Pa",
                    src("uniform pressure %s MPa" % F(o["pressurePa"] / 1e6), rng)))
    pin = o["innerEdgePressurePa"]
    if pin is None:
        exp.append({"output": "innerEdgePressurePa.uniformWear", "status": "singular", "code": SINGULAR,
                    "source": src("inner edge without limit (singular)", rng)})
    else:
        exp.append(item("innerEdgePressurePa.uniformWear", pin, "Pa", src("inner edge %s MPa" % F(pin / 1e6), rng)))
    exp.append(item("outerEdgePressurePa.uniformWear", o["outerEdgePressurePa"], "Pa",
                    src("outer edge %s MPa" % F(o["outerEdgePressurePa"] / 1e6), rng)))
    cs.append(case(label, d, exp, source="rule (SSOT 2.7)"))
FX.append(fixture("F03-F33", "Consumption contract: onePair for F04 (SSOT 2.7)", cs, properties=[
    {"property": "two pairs of the flat case give F04's capacities 192 and 194.56 N.m; of the solid case 115.2 and 153.6",
     "source": "rule (SSOT 5.1; f04 reference output lines 7, 9 and 150)"}]))

ORDER = ("output", "property", "value", "unit", "atol", "rtol", "source")


def tolerance_of(unit, inp, count=False):
    """(atol, rtol) of one expected number: SSOT 5.1 evaluated for the inputs of its case."""
    if count:
        return 0, 0
    W, ro, mu = inp["loadN"], inp["outerRadiusM"], inp["mu"]
    omega = inp.get("speedRevPerMin", 0.0) * RPM
    atol = {"N.m": lambda: 1e-9 * mu * W * ro, "W": lambda: 1e-9 * mu * W * ro * omega,
            "m": lambda: 1e-12, "Pa": lambda: 1e-9 * W / ro ** 2, "1": lambda: 1e-12,
            "N": lambda: 1e-9 * W, "N/m": lambda: 1e-9 * W / ro, "N.m/m": lambda: 1e-9 * mu * W,
            "rad/s": lambda: 1e-12, "m2": lambda: 1e-12}[unit]()
    return atol, 1e-9


def with_tolerance(e, unit, inp):
    v = e.get("value")
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return e
    atol, rtol = tolerance_of(unit, inp, count=e.get("output") == "collarsNeeded")
    d = dict(e, unit=unit, atol=atol, rtol=rtol)
    ordered = {k: d[k] for k in ORDER if k in d}
    ordered.update({k: d[k] for k in d if k not in ORDER})
    return ordered


PROPERTY_UNITS = {"F03-F18": "N", "F03-F28": "1"}

for f in FX:
    for part in [f] + f.get("variants", []):
        part["expected"] = [with_tolerance(e, e.get("unit"), part["inputs"]) for e in part["expected"]]
    if "properties" in f:
        f["properties"] = [with_tolerance(e, PROPERTY_UNITS.get(f["id"]), f["inputs"]) for e in f["properties"]]

DOC = {
    "topicId": "F03",
    "ssotRevision": "0.3",
    "generatedBy": "reference/make_fixtures.py",
    "referenceOutput": "reference/f03_reference_output.txt",
    "status": "draft; T0 BLOCKED; not approved",
    "conventions": {"inputs": "SI; the model's keys of SSOT 2.2 (F03-F33 uses the arguments of onePair)",
                    "signs": "every output is a size; the friction torque resists the turning",
                    "defaults": "W = 12000 N, radii 30 and 60 mm, mu 0.05, 240 rev/min, flat, one collar unless the inputs say otherwise",
                    "shape": "inputs, query, expected, expectedStatus belong to the fixture's first case; further cases are in variants, each with the same keys; query is a list of radii in m",
                    "source": "f03:Ln is line n of the reference output, where the value's %.15g string is printed (mm for a radius, MPa for a pressure, mm2 for an area)"},
    "tolerance": {"rule": "each numeric expected entry and numeric property carries its own atol and rtol, "
                          "|actual - expected| <= atol + rtol*|expected|; the atol formulas are SSOT 5.1, evaluated for that case",
                  "exact": "counts (atol and rtol 0), states, statuses and codes"},
    "fixtures": FX,
}

# Added for the lesson screens (runtime wave 2): a second block beside the fixtures, for the numbers of section 12 of the
# reference output. The fixtures themselves are unchanged.
section12 = next(i for i, line in enumerate(OUT) if line.startswith("12. ")) + 1
DOC["lesson"] = [{"key": k, "value": v + 0.0, "unit": u, "source": src(F(v), (section12, len(OUT)), k + " =")} for k, v, u in R.lesson_values()]


if __name__ == "__main__":
    ids = [f["id"] for f in FX]
    assert ids == ["F03-F%d" % i for i in range(34)], ids
    text = json.dumps(DOC, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    with open(os.path.join(HERE, "..", "draft", "fixtures.json"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote draft/fixtures.json: %d fixtures, %d bytes" % (len(FX), len(text.encode("utf-8"))))
