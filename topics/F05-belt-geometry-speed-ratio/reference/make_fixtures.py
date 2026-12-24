#!/usr/bin/env python3
"""Write ../draft/fixtures.json: the fixtures F05-F0 to F05-F33 of SSOT 5.1 as pure data.

Standard library only. Every expected number is computed by the topic's own reference module
f05_reference.py (imported from this folder): route A (closed forms and the bisection), and route B
(the construction with coordinates) for the tangent points and the queries along the belt. Every one is
looked up in the committed output f05_reference_output.txt: "source" names the line on which its
full-precision string (%.15g) appears beside the words for that quantity. The output prints angles in
radians or degrees, short-formula differences in mm and, for two F08 limits, lengths in pitches; the data
hold SI. A value that is not printed there stops the script. Rule-based cases (invalid inputs, query
domain, the band at touching) carry "rule (SSOT ...)".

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
import f05_reference as R  # noqa: E402

DEG, RPM, PI, F = R.DEG, R.RPM, math.pi, R.F
with open(os.path.join(HERE, "f05_reference_output.txt"), encoding="utf-8") as fh:
    OUT = fh.read().split("\n")


def src(phrase, rng=None):
    """'f05:Ln' for the first line of the range (1-based, inclusive) that holds the phrase."""
    lo, hi = rng or (1, len(OUT))
    for i in range(lo - 1, hi):
        if phrase in OUT[i]:
            return "f05:L%d" % (i + 1)
    raise SystemExit("make_fixtures: %r not in the reference output (lines %r)" % (phrase, rng))


def block(tag):
    """The line range of the block headed '  [tag] ' in the output."""
    start = int(src("  [%s] " % tag)[5:])
    end = start
    while end < len(OUT) and OUT[end].startswith("    "):
        end += 1
    return (start, end)


def item(output, value, unit, source, **more):
    e = {"output": output, "value": value + 0.0 if isinstance(value, float) else value}
    if unit is not None:
        e["unit"] = unit
    e["source"] = source
    e.update(more)
    return e


def inputs(drive="open", d1=0.2, d2=0.5, C=1.2, L=None, t=0.0, s=0.0, w=900.0 * RPM):
    d = {"drive": drive, "driverDiameterM": d1, "drivenDiameterM": d2,
         "given": "centre-distance" if L is None else "belt-length"}
    if L is None:
        d["centreDistanceM"] = C
    else:
        d["beltLengthM"] = L
    d.update({"beltThicknessM": t, "slip": s, "driverSpeedRadPerS": w})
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


def geometry(inp, tag):
    """The outputs of SSOT 2.5 that the drive block [tag] prints, for a centre-distance case."""
    drive, d1, d2, C = inp["drive"], inp["driverDiameterM"], inp["drivenDiameterM"], inp["centreDistanceM"]
    rng = block(tag)
    g, w1, w2, span, L, Ls = R.a_geometry(drive, d1, d2, C)
    small = min(w1, w2)
    who = "equal" if d1 == d2 else ("driver" if w1 < w2 else "driven")
    if drive == "crossed":
        who = "equal"
    out = [item("beltLineAngleRad", g, "rad", src("gamma %s rad" % F(g), rng)),
           item("wrapDriverRad", w1, "rad", src("wrap on the driver %s rad" % F(w1), rng)),
           item("wrapDrivenRad", w2, "rad", src("on the driven pulley %s rad" % F(w2), rng)),
           item("wrapSmallerRad", small, "rad", src("%s rad" % F(small), rng)),
           item("smallerWrapPulley", who, None, "rule (SSOT 2.5)"),
           item("spanLengthM", span, "m", src("each straight span %s m" % F(span), rng)),
           item("arcDriverM", d1 / 2 * w1, "m", src("arc on the driver %s m" % F(d1 / 2 * w1), rng)),
           item("arcDrivenM", d2 / 2 * w2, "m", src("on the driven pulley %s m" % F(d2 / 2 * w2), rng)),
           item("beltLengthM", L, "m", src("exact length %s m" % F(L), rng)),
           item("centreDistanceM", C, "m", src("centres %s m" % F(C), rng)),
           item("shortFormulaLengthM", Ls, "m", src("short formula %s m" % F(Ls), rng)),
           item("shortFormulaShortfallM", L - Ls, "m", src("short by %s mm" % F((L - Ls) * 1000), rng))]
    t = inp["beltThicknessM"]
    if t == 0:
        out.append(item("centreLineLengthM", L, "m", src("exact length %s m" % F(L), rng)))
    elif any("centre line (radii" in OUT[i] for i in range(rng[0] - 1, rng[1])):
        # the blocks of the A003 steps and the boundary cases do not print the centre-line length
        Lt = R.a_geometry(drive, d1 + t, d2 + t, C)[4]
        out.append(item("centreLineLengthM", Lt, "m", src("(radii + t/2, t = %s m) %s m" % (F(t), F(Lt)), rng)))
    return out


def speeds(inp, tag, si_tag):
    """The ratios, the driven speed, the sense and the belt speeds; si_tag names the line of section 12."""
    drive, d1, d2 = inp["drive"], inp["driverDiameterM"], inp["drivenDiameterM"]
    t, s, w = inp["beltThicknessM"], inp["slip"], inp["driverSpeedRadPerS"]
    rng, si = block(tag), block_line("  [%s] driver " % si_tag)
    ra = [R.a_ratio(drive, d1, d2, tt, ss) for tt, ss in ((0.0, 0.0), (t, 0.0), (0.0, s), (t, s))]
    w2 = ra[3] * w
    return [item("velocityRatio.thinNoSlip", ra[0], "1", src("thin, no slip %s;" % F(ra[0]), rng)),
            item("velocityRatio.withThickness", ra[1], "1", src("with thickness %s;" % F(ra[1]), rng)),
            item("velocityRatio.withSlip", ra[2], "1", src("with slip %s;" % F(ra[2]), rng)),
            item("velocityRatio.withBoth", ra[3], "1", src("both %s" % F(ra[3]), rng)),
            item("drivenSpeedRadPerS", w2, "rad/s", src("driven %s rad/s" % F(w2), si)),
            item("drivenSense", "same" if drive == "open" else "opposite", None,
                 src("turns the same way" if drive == "open" else "turns the opposite way", rng)),
            item("beltSpeedMPerS", abs(w) * d1 / 2, "m/s", src("belt speed %s m/s" % F(abs(w) * d1 / 2), si)),
            item("beltSpeedCentreLineMPerS", abs(w) * (d1 + t) / 2, "m/s",
                 src("centre line %s m/s" % F(abs(w) * (d1 + t) / 2), si))]


def block_line(phrase):
    n = int(src(phrase)[5:])
    return (n, n)


def drive_case(label, inp, tag, si_tag=None, extra=()):
    out = geometry(inp, tag)
    if si_tag:
        out += speeds(inp, tag, si_tag)
    return case(label, inp, out + list(extra))


def centre_outputs(inp, tag):
    """The outputs of a belt-length case, from the block [tag]."""
    drive, d1, d2, L = inp["drive"], inp["driverDiameterM"], inp["drivenDiameterM"], inp["beltLengthM"]
    rng = block(tag)
    C, Lmin, _, _ = R.a_centre_for(drive, d1, d2, L)
    short = item("shortestBeltM", Lmin, "m", src(": %s m" % F(Lmin), (rng[0] + 1, rng[0] + 1)))
    if C is None:
        return [short]
    Cs = R.a_centre_short(drive, d1, d2, L)[0]
    g, w1, w2 = R.a_geometry(drive, d1, d2, C)[:3]
    return [item("centreDistanceM", C, "m", src("centre distance %s m (secant" % F(C), rng)),
            item("beltLengthM", L, "m", src("belt %s m" % F(L), rng)),
            item("beltLineAngleRad", g, "rad", src("gamma %s deg;" % F(g / DEG), rng)),
            item("wrapDriverRad", w1, "rad", src("wrap on the driver %s deg" % F(w1 / DEG), rng)),
            item("wrapDrivenRad", w2, "rad", src("on the driven pulley %s deg" % F(w2 / DEG), rng)),
            item("shortFormulaCentreDistanceM", Cs, "m", src("short formula centre distance %s m" % F(Cs), rng)),
            item("shortFormulaCentreExcessM", Cs - C, "m", src("%s mm from the exact" % F((Cs - C) * 1000), rng)),
            short]


def centre_case(label, inp, tag):
    out = centre_outputs(inp, tag)
    if len(out) == 1:
        return case(label, inp, out, st=("infeasible", "f05.belt-too-short"))
    return case(label, inp, out)


def points(drive, d1, d2, C, phrase_tag):
    pts = [list(p) for p in R.tangents(drive, d1, d2, C)]
    text = "; ".join("(%s, %s)" % (F(x), F(y)) for x, y in pts)
    return item("tangentPoints", pts, "m", src("tangent points %s, running order: %s" % (phrase_tag, text)))


def queries(drive):
    """Every output of the query at the seven distances of section 6, thin belt, no slip."""
    path = R.b_build(drive, 0.2, 0.5, 1.2)
    L = R.a_geometry(drive, 0.2, 0.5, 1.2)[4]
    v = 900.0 * RPM * 0.1
    j2 = R.seg_len(path["segs"][0]) + R.seg_len(path["segs"][1])
    j3 = j2 + R.seg_len(path["segs"][2])
    ls = [0.0, 0.5, path["span1"], path["span1"] + 0.1, j2, L / 2, j3, L - 0.1, L]
    out = []
    for ell in ls:
        piece, (x, y), (tx, ty) = R.b_query(path, ell)
        at = block_line("[%s] s %s m:" % (drive, F(ell)))
        turn2 = (1 if drive == "open" else -1) * ell / 0.25 + 0.0
        out.append(item("piece", piece, None, src(": %s;" % piece, at), atLengthM=ell))
        out.append(item("pointM", [x, y], "m", src("point (%s, %s) m" % (F(x), F(y)), at), atLengthM=ell))
        out.append(item("runningDirection", [tx, ty], "1",
                        src("running direction (%s, %s)" % (F(tx), F(ty)), at), atLengthM=ell))
        out.append(item("timeS", ell / v, "s", src("time from s = 0 %s s" % F(ell / v), at), atLengthM=ell))
        out.append(item("driverTurnRad", ell / 0.1, "rad", src("driver turned %s rad" % F(ell / 0.1), at), atLengthM=ell))
        out.append(item("drivenTurnRad", turn2, "rad", src("driven %s rad (thin" % F(turn2), at), atLengthM=ell))
    return ls, out


FX = []
W600 = 600.0 * RPM
BOTH = {"t": 0.005, "s": 0.03}

eq = inputs(d1=0.2, d2=0.2, C=0.5, w=W600)
FX.append(fixture("F05-F0", "Starter hand-check: equal pulleys, open", [drive_case(
    "starter", eq, "starter hand-check, equal pulleys open", "starter",
    [item("diagnostics", ["f05.equal-pulleys"], None, "rule (SSOT 2.5, 2.6)")])]))

f1 = inputs(**BOTH)
FX.append(fixture("F05-F1", "Ordinary nominal case, open (the preset)", [drive_case(
    "preset open", f1, "preset open", "preset open", [points("open", 0.2, 0.5, 1.2, "preset open")])]))
f2 = inputs(drive="crossed", **BOTH)
Lo, Lx = R.a_length_at("open", 0.2, 0.5, 1.2), R.a_length_at("crossed", 0.2, 0.5, 1.2)
FX.append(fixture("F05-F2", "Crossed nominal case", [drive_case(
    "preset crossed", f2, "preset crossed", "preset crossed", [points("crossed", 0.2, 0.5, 1.2, "preset crossed")])],
    properties=[{"property": "crossed minus open length, m", "value": Lx - Lo,
                 "source": src("crossed minus open: length %s mm" % F((Lx - Lo) * 1000))}]))

FX.append(fixture("F05-F3", "Activity A003: centre distance steps",
                  [drive_case("centres %s m" % F(C), inputs(C=C, **BOTH), "A003 open %d" % round(C * 1000))
                   for C in (0.9, 0.6, 0.4, 0.36)]))


def no_belt(C, label=None):
    c = case(label or "centres %s m" % F(C), inputs(C=C, **BOTH),
             [{"output": "piece", "status": "unsupported", "code": "f05.no-belt", "source": "rule (SSOT 2.8)"}],
             query=[0.0], st=("infeasible", "f05.pulleys-overlap"))
    return c


FX.append(fixture("F05-F4", "Touching boundary and beyond", [no_belt(0.35), no_belt(0.34),
                                                            no_belt(0.1, "open, centres 0.1 m, inside R - r")]))
FX.append(fixture("F05-F5", "Short formula far off at close centres", [drive_case(
    "crossed at 0.4 m", inputs(drive="crossed", C=0.4, **BOTH), "A003 crossed 400 (More)")]))
FX.append(fixture("F05-F6", "A003 More: fit a 3.000 m belt",
                  [centre_case("belt 3 m", inputs(L=3.0, **BOTH), "A003 fit 3.000 m")]))
FX.append(fixture("F05-F7", "Practice open case P003", [drive_case(
    "P003", inputs(d1=0.15, d2=0.45, C=0.9, t=0.006, s=0.02, w=1440.0 * RPM), "P003", "P003")]))
FX.append(fixture("F05-F8", "Practice crossed case P004, and the open belt beside it", [
    drive_case("P004 crossed", inputs("crossed", 0.3, 0.6, 1.5, t=0.008, s=0.04, w=240.0 * RPM),
               "P004 crossed", "P004 crossed"),
    drive_case("P004 open", inputs("open", 0.3, 0.6, 1.5, w=240.0 * RPM), "P004 open, for comparison")]))
FX.append(fixture("F05-F9", "Worked centre distance P005", [
    centre_case("open", inputs(L=3.2), "P005 open"),
    centre_case("crossed", inputs("crossed", L=3.2), "P005 crossed")]))
FX.append(fixture("F05-F10", "Practice centre distance P006",
                  [centre_case("P006", inputs("crossed", 0.25, 0.35, L=3.0), "P006")]))
FX.append(fixture("F05-F11", "Assessment item P101", [drive_case(
    "P101", inputs(d1=0.12, d2=0.36, C=1.0, w=1450.0 * RPM), "P101", "P101")]))
FX.append(fixture("F05-F12", "Assessment item P102", [drive_case(
    "P102", inputs("crossed", 0.25, 0.4, 1.2, t=0.006, s=0.02, w=W600), "P102", "P102")]))
for fid, item_id, drive, d1, d2, C in (("F05-F13", "P103", "open", 0.18, 0.54, 1.0),
                                       ("F05-F14", "P104", "crossed", 0.16, 0.4, 0.8),
                                       ("F05-F15", "P105", "open", 0.24, 0.6, 1.5),
                                       ("F05-F16", "P106", "crossed", 0.3, 0.5, 0.5)):
    FX.append(fixture(fid, "Assessment item %s" % item_id,
                      [drive_case(item_id, inputs(drive, d1, d2, C), item_id)]))
FX.append(fixture("F05-F17", "Assessment item P107",
                  [centre_case("P107", inputs(d1=0.2, d2=0.4, L=3.0), "P107")]))
FX.append(fixture("F05-F18", "Assessment item P108: too short, then a fit", [
    centre_case("belt 1.2 m", inputs("crossed", 0.2, 0.3, L=1.2), "P108 (a)"),
    centre_case("belt 2.4 m", inputs("crossed", 0.2, 0.3, L=2.4), "P108 (b)")]))
FX.append(fixture("F05-F19", "The short formula would give a false answer",
                  [centre_case("open 1.2 m belt", inputs(d1=0.2, d2=0.3, L=1.2), "P108 slip open")]))
FX.append(fixture("F05-F20", "Equal pulleys, crossed", [drive_case(
    "equal crossed", inputs("crossed", 0.2, 0.2, 0.5, w=W600), "equal pulleys crossed", "equal crossed",
    [item("diagnostics", ["f05.equal-pulleys"], None, "rule (SSOT 2.5, 2.6)")])]))
FX.append(fixture("F05-F21", "Speed-up drive: the driver is the large pulley", [drive_case(
    "speed-up", inputs(d1=0.5, d2=0.2, w=360.0 * RPM), "driver the large pulley (speed-up)", "speed-up")]))
C22 = 0.35 * (1 + 1e-6)
FX.append(fixture("F05-F22", "Crossed belt just beyond touching", [drive_case(
    "crossed, R + r times 1 + 1e-6", inputs("crossed", C=C22), "crossed just beyond touching")]))
FX.append(fixture("F05-F23", "Open belt just beyond touching", [drive_case(
    "open, R + r times 1 + 1e-6", inputs(C=C22), "open just beyond touching")]))
FX.append(fixture("F05-F24", "The touching band, both sides", [
    rule_case("R + r - 1e-13", inputs(C=0.35 - 1e-13), "f05.pulleys-overlap", status="infeasible", source="rule (SSOT 2.6)"),
    rule_case("R + r + 1e-13", inputs(C=0.35 + 1e-13), "f05.pulleys-overlap", status="infeasible", source="rule (SSOT 2.6)"),
    case("R + r times 1 + 1e-9", inputs(C=0.35 * (1 + 1e-9)), [])]))

rest = inputs(w=0.0)
rng = block("driver at rest")
FX.append(fixture("F05-F25", "Driver at rest", [case(
    "driver at rest", rest,
    geometry(rest, "driver at rest") + [
        item("velocityRatio.withBoth", 0.4, "1", src("both 0.4", rng)),
        item("drivenSpeedRadPerS", 0.0, "rad/s", src("anticlockwise +): 0; 0; 0; 0", rng)),
        item("drivenSense", "at-rest", None, "rule (SSOT 2.5)"),
        item("beltSpeedMPerS", 0.0, "m/s", src("thin basis 0 m/s", rng)),
        {"output": "timeS", "status": "unsupported", "code": "f05.at-rest", "source": "rule (SSOT 2.6, 2.8)"}],
    query=[0.5])]))

cw = inputs("crossed", w=-900.0 * RPM)
si = block_line("  [clockwise] driver ")
w2 = R.a_ratio("crossed", 0.2, 0.5, 0.0, 0.0) * cw["driverSpeedRadPerS"]
FX.append(fixture("F05-F26", "Sense with a clockwise driver", [case("crossed, driver clockwise", cw, [
    item("drivenSpeedRadPerS", w2, "rad/s", src("driven %s rad/s" % F(w2), si)),
    item("drivenSense", "opposite", None, src("[driver clockwise]")),
    item("beltSpeedMPerS", 900.0 * RPM * 0.1, "m/s", src("belt speed %s m/s" % F(900.0 * RPM * 0.1), si))])]))
FX.append(fixture("F05-F27", "Crossed belt too short",
                  [centre_case("belt 1.9 m", inputs("crossed", L=1.9), "short formula no root")]))

FX.append(fixture("F05-F28", "Properties over 140 drives", [case("preset; the properties below", inputs(), [])],
    properties=[
        {"property": "open wraps add to 2 pi", "source": src("open wraps add to 2 pi:")},
        {"property": "crossed belt longer than open", "source": src("crossed minus open length (least)")},
        {"property": "short formula never longer than exact, open", "source": src("exact minus short (least, open)")},
        {"property": "short formula shorter than exact, crossed", "source": src("exact minus short (least, crossed)")},
        {"property": "dL/dC = 2 cos gamma", "source": src("dL/dC by central difference")},
        {"property": "crossed length depends on R + r only", "source": src("crossed length, R + r fixed, spread")},
        {"property": "open centre-line length exceeds the length by pi t",
         "source": src("open centre-line length minus length")}]))

q_open, out_open = queries("open")
q_x, out_x = queries("crossed")
FX.append(fixture("F05-F29", "Queries along the belt, joints and closing", [
    case("open", inputs(), out_open, query=q_open, source="rule (SSOT 2.8)"),
    case("crossed", inputs("crossed"), out_x, query=q_x, source="rule (SSOT 2.8)")]))

extra = inputs(**BOTH)
extra["radius"] = 0.1
FX.append(fixture("F05-F30", "Single-field domains", [
    rule_case("d1 = 0", inputs(d1=0.0), "f05.size-not-positive", "driverDiameterM"),
    rule_case("C = -1", inputs(C=-1.0), "f05.size-not-positive", "centreDistanceM"),
    rule_case("s = 0.25", inputs(s=0.25), "f05.out-of-range", "slip"),
    rule_case("s = -0.01", inputs(s=-0.01), "f05.out-of-range", "slip"),
    rule_case("t = -0.001", inputs(t=-0.001), "f05.out-of-range", "beltThicknessM"),
    rule_case("speed 2200 rad/s", inputs(w=2200.0), "f05.out-of-range", "driverSpeedRadPerS"),
    dict(rule_case("d2 is not a number", inputs(d2=None), "f05.not-valid", "drivenDiameterM"),
         nonFinite={"drivenDiameterM": "NaN"}),
    rule_case("extra key radius", extra, "f05.not-valid", "radius")]))

both_keys = inputs()
both_keys["beltLengthM"] = 3.0
no_length = inputs(L=3.0)
del no_length["beltLengthM"]
quarter = inputs()
quarter["drive"] = "quarter-turn"
size = inputs()
size["given"] = "pulley-size"
FX.append(fixture("F05-F31", "Mode schema", [
    rule_case("centre-distance with beltLengthM also present", both_keys, "f05.not-valid", "beltLengthM"),
    rule_case("belt-length with no beltLengthM", no_length, "f05.not-valid", "beltLengthM"),
    rule_case("drive quarter-turn", quarter, "f05.not-valid", "drive"),
    rule_case("given pulley-size", size, "f05.not-valid", "given")]))



def outside(label, ell):
    """A query off the belt: the run stays valid and the queried output is unsupported (as in F4 and F25)."""
    return case(label, inputs(**BOTH),
                [{"output": "piece", "status": "unsupported", "code": "f05.position-out-of-range",
                  "source": "rule (SSOT 2.6, 2.8)"}], query=[ell])


FX.append(fixture("F05-F32", "Query domain", [outside("l = -0.01", -0.01), outside("l = L + 0.01", Lo + 0.01)]))

# F33: the geometry entry beltGeometry on F08's pitch circles (SSOT 2.7)
p = 0.015875
e1, e2 = p / math.sin(PI / 17), p / math.sin(PI / 38)


def entry(d1, d2, C=None, L=None, drive="open"):
    d = {"drive": drive, "driverDiameterM": d1, "drivenDiameterM": d2,
         "given": "centre-distance" if L is None else "belt-length"}
    d["centreDistanceM" if L is None else "beltLengthM"] = C if L is None else L
    return d


f33 = []
for Cw, n, _, _ in R.F08_QUOTED:
    L = R.a_length_at("open", e1, e2, Cw)
    f33.append(case("centres %s m" % F(Cw), entry(e1, e2, C=Cw),
                    [item("beltLengthM", L, "m", src("exact belt length %s m" % F(L)))]))
    f33.append(case("%d links of 15.875 mm" % n, entry(e1, e2, L=n * p),
                    centre_outputs(entry(e1, e2, L=n * p), "F08 %d links" % n)))
f33.append(case("tangent points at F08's chain centre distance", entry(e1, e2, C=0.509204456649912),
                [points("open", e1, e2, 0.509204456649912, "F08 preset")]))
g1, g2 = p / math.sin(PI / 7), p / math.sin(PI / 12)
g_min = R.a_centre_for("open", g1, g2, 16 * p)[1]
f33.append(case("7 and 12 teeth, 16 links: the chain goes round, the belt does not", entry(g1, g2, L=16 * p),
                [item("shortestBeltM", g_min, "m", src("shortest open belt %s m" % F(g_min)))],
                st=("infeasible", "f05.belt-too-short"), source="rule (SSOT 2.6)"))
f33.append(rule_case("driver diameter 5.5 m", entry(5.5, 0.5, C=10.0), "f05.out-of-range", "driverDiameterM",
                     source="rule (SSOT 2.7)"))
FX.append(fixture("F05-F33", "Geometry entry beltGeometry on F08's pitch circles", f33, entry="beltGeometry"))

RTOL = 1e-9
ATOL = {"rad": 1e-12, "m": 1e-12, "1": 1e-12, "m/s": 1e-9, "s": 1e-12}


def is_number(v):
    if isinstance(v, list):
        return all(is_number(x) for x in v)
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def toleranced(e, inp):
    """Numeric entries get their own atol and rtol (SSOT 5.1), in the order output, value, unit, atol, rtol, source."""
    if "value" not in e or not is_number(e["value"]):
        return e
    unit = e.get("unit", "m")          # the one value without a unit key is F05-F2's difference of lengths, in m
    atol = 1e-9 * abs(inp["driverSpeedRadPerS"]) if unit == "rad/s" else ATOL[unit]
    out = {}
    for k, v in e.items():
        if k == "source":
            out["atol"], out["rtol"] = atol, RTOL
        out[k] = v
    return out


for fx in FX:
    for c in [fx] + fx.get("variants", []):
        c["expected"] = [toleranced(e, c["inputs"]) for e in c["expected"]]
    if "properties" in fx:
        fx["properties"] = [toleranced(pr, fx["inputs"]) for pr in fx["properties"]]

DOC = {
    "topicId": "F05",
    "ssotRevision": "0.3",
    "generatedBy": "reference/make_fixtures.py",
    "referenceOutput": "reference/f05_reference_output.txt",
    "status": "draft; T0 BLOCKED; not approved",
    "conventions": {
        "inputs": "SI; the keys of SSOT 2.2 (F05-F33 uses the keys of the geometry entry of SSOT 2.7, without thickness, slip or speed)",
        "frame": "F-xy-ccw-v1: driver centre (0, 0), driven centre (C, 0), anticlockwise positive",
        "shape": "inputs, query, expected, expectedStatus belong to the fixture's first case; further cases are in variants, each with the same keys; query is a list of distances along the belt in m, and a queried output carries atLengthM",
        "expected": "the outputs listed are checked; an item with a status is not valid and has a code; an empty list checks the status only",
        "nonFinite": "a key listed in a case's nonFinite is set to that non-finite double by the test before the call; its JSON value is null",
        "source": "f05:Ln is line n of the reference output, where the value's %.15g string is printed (rad or degrees for an angle, mm for a short-formula difference)"},
    "tolerance": {"rtol": RTOL,
                  "form": "|actual - expected| <= atol + rtol * |expected|; every numeric value carries its own atol and rtol, applied to each component of a list",
                  "exact": "pieces, senses, pulleys, diagnostics, statuses and codes"},
    "fixtures": FX,
}

# Added for the lesson screens (runtime wave 2): a second block beside the fixtures, for the numbers of section 15 of the
# reference output. The fixtures themselves are unchanged.
SECTION15 = (int(src("15. LESSON SCREENS")[5:]), len(OUT))
DOC["lesson"] = [{"key": k, "value": v, "unit": u, "source": src("  %s = %s %s" % (k, F(v), u), SECTION15)}
                 for k, v, u in R.lesson_values()]

if __name__ == "__main__":
    ids = [f["id"] for f in FX]
    assert ids == ["F05-F%d" % i for i in range(34)], ids
    text = json.dumps(DOC, indent=2, ensure_ascii=False, allow_nan=False) + "\n"
    with open(os.path.join(HERE, "..", "draft", "fixtures.json"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote draft/fixtures.json: %d fixtures, %d bytes" % (len(FX), len(text.encode("utf-8"))))
