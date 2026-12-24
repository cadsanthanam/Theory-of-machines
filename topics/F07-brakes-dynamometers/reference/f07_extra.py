#!/usr/bin/env python3
"""F07: working values for the lesson manuscript (SSOT revision 0.3, draft/content.md).

f07_reference.py prints the results. This script prints the in-between values that the worked and
practice solutions write out (moments, lever arms, radians, ratios), the lever moments shown in the
Concepts and Experiment sections, and the answer rule of SSOT 3.6 applied to the answers as the
manuscript prints them. Its last section prints, at full precision, every output of the fixture cases
of SSOT 5.1, so that each number of draft/fixtures.json has a printed line, from a second evaluation.
Section 9 (revision 0.4, appended after the earlier "end of output" line so that no line number
moves) applies the answer rule in the unit printed beside each box, to the printed answers and to every
wrong answer the manuscript names; fixture F07-F36 is checked against it. It is cited by the SSOT as
f07x:Ln.

Python standard library only. It imports nothing from the application, the chapter script, any other
topic or f07_reference.py, so its arithmetic is a second, separate evaluation.

Run from this folder:  py -3.11 -B f07_extra.py > f07_extra_output.txt
"""
import math
import sys

DEG = math.pi / 180.0
RPM = 2.0 * math.pi / 60.0


def P(text=""):
    sys.stdout.write(text + "\n")


def F(x):
    return "%.6g" % (x + 0.0)


def lever(tag, Fp, a, b, c, r, mu, rpm=0.0):
    """Block brake: c is the size of the height between pivot and face; both lever balances."""
    Fa = Fp * a
    arm_help, arm_fight = b - mu * c, b + mu * c
    P("  %s: F a = %s N.m; mu c = %s m; arm with help b - mu c = %s m; arm against b + mu c = %s m" %
      (tag, F(Fa), F(mu * c), F(arm_help), F(arm_fight)))
    for word, arm in (("helps", arm_help), ("fights", arm_fight)):
        N = Fa / arm
        P("    friction %s: N = %s N; friction mu N = %s N; moment of N, N b = %s N.m; moment of friction, mu N c = %s N.m;"
          " torque mu N r = %s N.m%s" %
          (word, F(N), F(mu * N), F(N * b), F(mu * N * c), F(mu * N * r),
           ("; heat rate %s W" % F(mu * N * r * rpm * RPM)) if rpm else ""))


def band(tag, theta_deg, mu):
    th = theta_deg * DEG
    e = math.exp(mu * th)
    P("  %s: wrap %s deg = %s rad; mu theta = %s; ratio e^(mu theta) = %s; ratio - 1 = %s" %
      (tag, F(theta_deg), F(th), F(mu * th), F(e), F(e - 1.0)))
    return e


def rope(tag, W, S, D, d, rpm, turns=None):
    R = (D + d) / 2.0
    om = rpm * RPM
    P("  %s: W - S = %s N; (D + d)/2 = %s m; D/2 = %s m; omega = %s rad/s; turns per second = %s;"
      " D + d = %s m; pi (D + d) = %s m" % (tag, F(W - S), F(R), F(D / 2.0), F(om), F(rpm / 60.0), F(D + d), F(math.pi * (D + d))))
    P("    torque = %s N.m; power = %s W; thin-rope torque = %s N.m; thin-rope power = %s W; d/(D + d) = %s per cent" %
      (F((W - S) * R), F((W - S) * R * om), F((W - S) * D / 2.0), F((W - S) * D / 2.0 * om), F(100.0 * d / (D + d))))
    if turns is not None:
        th = 2.0 * math.pi * turns
        P("    W/S = %s; ln(W/S) = %s; theta = %s rad (%s turns); mu = %s" %
          (F(W / S), F(math.log(W / S)), F(th), F(turns), F(math.log(W / S) / th)))


def G(x):
    return "%.15g" % (x + 0.0)


def fx_block(fid, F=180.0, a=0.6, b=0.24, c=0.04, r=0.16, mu=0.35, s=1, w=300.0 * RPM, M=None):
    if M is not None:
        F = M / (mu * r) * (b - s * mu * c) / a
    arm = b - s * mu * c
    head = "  %s block s=%+d c=%s mu=%s: arm %s" % (fid, s, G(c), G(mu), G(arm))
    if mu > 0:
        head += "; lock height %s" % G(s * b / mu)
    if c != 0:
        head += "; lock mu %s" % G(b / abs(c))
    if arm <= 1e-12 * b:
        P(head + "; grips by itself")
        return
    N = F * a / arm
    T = mu * N * r
    P(head + "; factor %s; pull %s; N %s; friction %s; torque %s; signed %s; heat %s; pin (%s, %s); bearing (%s, %s)" %
      (G(b / arm), G(F), G(N), G(mu * N), G(T), G(-s * T), G(T * w), G(s * mu * N), G(F - N), G(-s * mu * N), G(N)))


def fx_band(fid, F=120.0, a=0.5, b=0.1, r=0.2, mu=0.25, theta=225.0 * DEG, s=-1, w=300.0 * RPM, M=None):
    e = math.exp(mu * theta)
    tight_on_lever = s > 0
    if M is not None:
        slack = M / r / (e - 1.0)
        F = (slack * e if tight_on_lever else slack) * b / a
    lever_end = F * a / b
    T2 = lever_end / e if tight_on_lever else lever_end
    T1 = T2 * e
    T = (T1 - T2) * r
    P("  %s band s=%+d mu=%s: ratio %s; pull %s; T1 %s; T2 %s; lever end %s; torque %s; signed %s; heat %s" %
      (fid, s, G(mu), G(e), G(F), G(T1), G(T2), G(lever_end), G(T), G(-s * T), G(T * w)))


def fx_rope(fid, W=400.0, S=35.0, D=1.2, d=0.02, w=250.0 * RPM, turns=None, mu=None):
    if mu is not None:
        S = W / math.exp(mu * turns * 2.0 * math.pi)
    R = 0.5 * D + 0.5 * d
    line = "  %s rope W=%s: S %s; torque %s; power %s; thin torque %s; thin power %s; work per turn %s" % (
        fid, G(W), G(S), G(W * R - S * R), G((W - S) * R * w), G((W - S) * D / 2.0), G((W - S) * D / 2.0 * w),
        G((W - S) * R * 2.0 * math.pi))
    if mu is None and turns is not None:
        line += "; mu %s" % G(math.log(W / S) / (turns * 2.0 * math.pi))
    P(line)


# (atol in the unit of the box, rtol) by kind of quantity, SSOT 3.6
BOX_RULE = {"force": (0.05, 0.01), "torque": (0.005, 0.01), "power": (0.0005, 0.01), "length": (0.05, 0.002),
            "ratio": (0.0005, 0.002), "coefficient": (0.0005, 0.005)}
BOX_UNIT = {"force": "N", "torque": "N m", "power": "kW", "length": "mm", "ratio": "1", "coefficient": "1"}


def box_answers():
    """Section 9: (name, kind, expected, answer, wanted), all in the unit of the box."""
    om = lambda n: n * RPM
    block_N = lambda Fp, a, b, c, mu, s: Fp * a / (b - s * mu * c)
    block_M = lambda Fp, a, b, c, r, mu, s: mu * block_N(Fp, a, b, c, mu, s) * r
    pull = lambda M, a, b, c, r, mu, s: M / (mu * r) * (b - s * mu * c) / a
    e105, e106 = math.exp(0.30 * 240.0 * DEG), math.exp(0.25 * 210.0 * DEG)
    e205 = math.exp(0.30 * 270.0 * DEG)

    m101 = block_M(200.0, 0.8, 0.30, 0.06, 0.20, 0.30, -1)
    n101 = block_N(200.0, 0.8, 0.30, 0.06, 0.30, -1)
    n101s = block_N(200.0, 0.8, 0.30, 0.06, 0.30, 1)
    q101 = m101 * om(400.0) / 1000.0
    f2a, f2b = pull(45.0, 0.6, 0.25, 0.05, 0.18, 0.35, 1), pull(45.0, 0.6, 0.25, 0.05, 0.18, 0.35, -1)
    f2z = pull(45.0, 0.6, 0.25, 0.0, 0.18, 0.35, 1)
    r3 = block_N(80.0, 0.5, 0.15, 0.10, 0.40, 1) / block_N(80.0, 0.5, 0.15, 0.10, 0.40, -1)
    r3level = block_N(80.0, 0.5, 0.15, 0.10, 0.40, 1) / (80.0 * 0.5 / 0.15)
    h3 = 0.15 / 0.40 * 1000.0
    cw4 = block_M(120.0, 0.6, 0.20, -0.08, 0.15, 0.30, -1)
    ccw4 = block_M(120.0, 0.6, 0.20, -0.08, 0.15, 0.30, 1)
    h4 = 0.20 / 0.30 * 1000.0
    T2 = 150.0 * 0.6 / 0.12
    m105 = (T2 * e105 - T2) * 0.25
    m105s = (T2 - T2 / e105) * 0.25
    slack = 300.0 / 0.3 / (e106 - 1.0) * 0.1 / 0.9
    tight = slack * e106
    p107 = 440.0 * 0.459 * om(300.0) / 1000.0
    mu108 = math.log(7.5) / (4.0 * math.pi)
    p108 = 260.0 * 0.255 * om(600.0) / 1000.0
    pull4a, pull4b = pull(60.0, 0.75, 0.30, 0.05, 0.15, 0.30, 1), pull(60.0, 0.75, 0.30, 0.05, 0.15, 0.30, -1)
    pull5a = 400.0 / 0.25 / (e205 - 1.0) * 0.12 / 0.8
    pull5b = pull5a * e205
    p6 = 602.0 * 0.7625 * om(180.0) / 1000.0
    mu6 = math.log(650.0 / 48.0) / (2.0 * math.pi)
    return [
        ("P101 torque printed", "torque", m101, 30.19, True),
        ("P101 slip, friction taken as helping (torque)", "torque", m101, block_M(200.0, 0.8, 0.30, 0.06, 0.20, 0.30, 1), False),
        ("P101 heat rate printed", "power", q101, 1.26, True),
        ("P102 pull printed", "force", f2a, 276.8, True),
        ("P102 slip, clockwise pull for the ccw drum", "force", f2a, f2b, False),
        ("P102 slip, friction's moment left out", "force", f2a, f2z, False),
        ("P103 normal-force ratio printed", "ratio", r3, 1.727, True),
        ("P103 self-grip height printed", "length", h3, 375.0, True),
        ("P104 cw torque printed", "torque", cw4, 18.41, True),
        ("P104 slip, ccw torque given for cw", "torque", cw4, ccw4, False),
        ("P105 torque printed", "torque", m105, 471.3, True),
        ("P105 slip, lever end taken as tight", "torque", m105, m105s, False),
        ("P106 pull, slack end on lever, two decimals", "force", slack, 74.07, True),
        ("P106 slip, the two ends swapped", "force", slack, tight, False),
        ("P107 power printed", "power", p107, 6.34, True),
        ("P107 slip, rope thickness left out", "power", p107, 440.0 * 0.45 * om(300.0) / 1000.0, False),
        ("P107 slip, W in place of W - S", "power", p107, 500.0 * 0.459 * om(300.0) / 1000.0, False),
        ("P108 mu printed", "coefficient", mu108, 0.1603, True),
        ("P108 slip, one turn in place of two", "coefficient", mu108, math.log(7.5) / (2.0 * math.pi), False),
        ("P108 power printed", "power", p108, 4.17, True),
        ("P106 pull, slack end on lever, one decimal", "force", slack, 74.1, True),
        ("P101 slip, friction taken as helping (force)", "force", n101, n101s, False),
        ("P103 slip, compared with a level face", "ratio", r3, r3level, False),
        ("P104 slip, cw torque given for ccw", "torque", ccw4, cw4, False),
        ("P104 distance printed", "length", h4, 666.7, True),
        ("P105 slip, degrees in the exponent (tight tension)", "force", T2 * e105, T2 * math.exp(0.30 * 240.0), False),
        ("P107 slip, diameter in place of radius", "power", p107, 440.0 * 0.918 * om(300.0) / 1000.0, False),
        ("P108 slip, turns in place of radians", "coefficient", mu108, math.log(7.5) / 2.0, False),
        ("P004 slip, the two pulls swapped", "force", pull4a, pull4b, False),
        ("P005 slip, the two pulls swapped", "force", pull5a, pull5b, False),
        ("P006 slip, diameter in place of radius", "power", p6, 602.0 * 1.525 * om(180.0) / 1000.0, False),
        ("P006 slip, turns in place of radians", "coefficient", mu6, math.log(650.0 / 48.0), False),
    ]


def fixture_values():
    mu0 = math.log(3.0) / math.pi
    fx_band("F07-F0", a=1.0, b=1.0, mu=mu0, theta=math.pi, w=10.0, M=40.0)
    fx_block("F07-F1")
    fx_block("F07-F2", s=-1)
    for s in (1, -1):
        fx_block("F07-F3", c=0.0, s=s)
    for mm in (0, 40, 200, 400, 600, 700):
        for s in (1, -1):
            fx_block("F07-F4", c=mm / 1000.0, s=s)
    lim = 0.24 / 0.35
    heights = (lim * (1 - 1e-6), lim * (1 - 1e-13), lim, lim * (1 + 1e-6))
    for c in heights:
        fx_block("F07-F5", c=c, w=0.0)
    for c in heights[1:]:
        fx_block("F07-F5", c=c, s=-1, w=0.0)
    fx_band("F07-F6")
    fx_band("F07-F7", s=1)
    for s in (-1, 1):
        fx_band("F07-F8", s=s, M=150.0)
    for s in (1, -1):
        fx_block("F07-F12", b=0.3, c=0.05, a=0.75, r=0.15, mu=0.3, s=s, w=0.0, M=60.0)
    for s in (-1, 1):
        fx_band("F07-F13", a=0.8, b=0.12, r=0.25, mu=0.3, theta=270.0 * DEG, s=s, w=0.0, M=400.0)
    for c, s, mu in ((0.08, 1, 0.4), (0.08, -1, 0.4), (0.6, 1, 0.4), (0.0, 1, 0.4), (0.6, 1, 0.42)):
        fx_block("F07-F15", F=100.0, a=0.7, b=0.25, r=0.15, c=c, s=s, mu=mu, w=0.0)
    fx_block("F07-F16", F=200.0, a=0.8, b=0.3, c=0.06, r=0.2, mu=0.3, s=-1, w=400.0 * RPM)
    for s in (1, -1):
        fx_block("F07-F17", a=0.6, b=0.25, c=0.05, r=0.18, mu=0.35, s=s, w=0.0, M=45.0)
    for s, mu in ((1, 0.4), (-1, 0.4), (1, 0.6)):
        fx_block("F07-F18", F=80.0, a=0.5, b=0.15, c=0.1, r=0.1, mu=mu, s=s, w=0.0)
    for s in (1, -1):
        fx_block("F07-F19", F=120.0, a=0.6, b=0.2, c=-0.08, r=0.15, mu=0.3, s=s, w=0.0)
    fx_band("F07-F20", F=150.0, a=0.6, b=0.12, r=0.25, mu=0.3, theta=240.0 * DEG, w=0.0)
    for s in (-1, 1):
        fx_band("F07-F21", a=0.9, b=0.1, r=0.3, mu=0.25, theta=210.0 * DEG, s=s, w=0.0, M=300.0)
    fx_block("F07-F24", mu=0.0)
    fx_band("F07-F24", mu=0.0)
    fx_block("F07-F25", F=0.0)
    fx_band("F07-F25", F=0.0)
    fx_block("F07-F26", w=0.0)
    fx_block("F07-F27", c=-0.04, s=-1)
    for s in (1, -1):
        for mm in (-300, -40, 0, 40, 300):
            fx_block("F07-F28", c=mm / 1000.0, s=s, w=0.0)
    for s in (1, -1):
        fx_band("F07-F28", s=s)
    fx_band("F07-F29", theta=1e-6 * DEG, w=0.0)
    fx_rope("F07-F31", S=399.999)
    fx_block("F07-F32", F=360.0)


def accept(label, expected, printed, atol, rtol):
    ok = abs(printed - expected) <= atol + rtol * abs(expected)
    P("  %-44s expected %s, printed %s: %s" % (label, F(expected), F(printed), "accepted" if ok else "REJECTED"))
    return ok


def written_numbers():
    """(key, unit, values) for each working number of the written sections that no line above prints for them."""
    n3 = 180.0 * 0.6 / (0.24 - 0.35 * 0.04)  # the preset block brake, friction helping
    return [
        ("p001PullMoment", "N m", [180.0 * 0.6]),
        ("p001TorqueCcwOverCw", "1", [(0.24 + 0.35 * 0.04) / (0.24 - 0.35 * 0.04)]),
        ("p001MuC", "m", [0.35 * 0.04]),
        ("p002TensionDifference", "N", [150.0 / 0.2]),
        ("p003NetPullAndRadius", "N, m", [400.0 - 35.0, (1.2 + 0.020) / 2.0]),
        ("p003DrumRadiusAndThinShortfall", "m, per cent", [1.2 / 2.0, 100.0 * 0.020 / (1.2 + 0.020)]),
        ("p003MiddleDiameterAndTurnsPerSecond", "m, 1/s", [1.2 + 0.020, 250.0 / 60.0]),
        ("p003ThetaAndRatio", "rad, 1", [2.0 * math.pi * 1.5, 400.0 / 35.0]),
        ("p004MuC", "m", [0.30 * 0.05]),
        ("p005TensionDifference", "N", [400.0 / 0.25]),
        ("p006NetPullAndRadius", "N, m", [650.0 - 48.0, (1.5 + 0.025) / 2.0]),
        ("p006DrumRadius", "m", [1.5 / 2.0]),
        ("p006SlipDiameterThinKW", "kW", [(650.0 - 48.0) * 1.5 * 180.0 * RPM / 1000.0]),
        ("p007PullMoment", "N m", [100.0 * 0.7]),
        ("p007MuCLowered", "m", [0.40 * 0.600]),
        ("p101PullMomentAndMuC", "N m, m", [200.0 * 0.8, 0.30 * 0.06]),
        ("p102MuC", "m", [0.35 * 0.05]),
        ("p103PullMomentAndRatio", "N m, 1", [80.0 * 0.5, (0.15 + 0.40 * 0.10) / (0.15 - 0.40 * 0.10)]),
        ("p103MuCNewLining", "m", [0.60 * 0.10]),
        ("p104PullMomentAndMuC", "N m, m", [120.0 * 0.6, 0.30 * 0.08]),
        ("p106TensionDifference", "N", [300.0 / 0.3]),
        ("p107NetPullAndRadius", "N, m", [500.0 - 60.0, (0.9 + 0.018) / 2.0]),
        ("p108RatioTurnsNetPullRadius", "1, rad, N, m", [300.0 / 40.0, 2.0 * math.pi * 2.0, 300.0 - 40.0, (0.5 + 0.010) / 2.0]),
        ("c3LeverMoments", "N m", [180.0 * 0.6, n3 * 0.24, 0.35 * n3 * 0.04]),
    ]


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F07 working values for draft/content.md. Ideal models with teaching values of mu.")
    P("1. CONVERSIONS")
    for n in (180.0, 250.0, 300.0, 400.0, 600.0):
        P("  %s rev/min = %s rad/s" % (F(n), F(n * RPM)))
    for t in (210.0, 225.0, 240.0, 270.0):
        P("  %s deg = %s rad" % (F(t), F(t * DEG)))
    for n in (1.0, 1.5, 2.0, 6.0, 10.0):
        P("  %s turns = %s rad" % (F(n), F(2.0 * math.pi * n)))

    P("2. PRESET BLOCK BRAKE, lever moments (Concepts C3, activity A001, P001)")
    for cm in (0.0, 40.0, 400.0, 600.0, 700.0):
        c = cm / 1000.0
        P("  c = %s mm: b - mu c = %s m; b + mu c = %s m" % (F(cm), F(0.24 - 0.35 * c), F(0.24 + 0.35 * c)))
    lever("preset, c 40 mm", 180.0, 0.6, 0.24, 0.04, 0.16, 0.35, 300.0)
    P("  torque with the face level (c = 0): %s N.m; at 400 mm over level: %s times; at 600 mm over level: %s times" %
      (F(0.35 * 180.0 * 0.6 / 0.24 * 0.16), F(0.24 / (0.24 - 0.35 * 0.4)), F(0.24 / (0.24 - 0.35 * 0.6))))
    P("  grips by itself at c = b / mu = %s mm; 700 mm is %s mm past it" %
      (F(0.24 / 0.35 * 1000.0), F(700.0 - 0.24 / 0.35 * 1000.0)))

    P("3. PRESET BAND BRAKE (Concepts C5, C6; activity A002; P002)")
    e = band("preset wrap", 225.0, 0.25)
    T2 = 120.0 * 0.5 / 0.1
    P("  lever end slack: F a = %s N.m; T2 = F a / b = %s N; T1 = %s N; T1 - T2 = %s N; torque = %s N.m" %
      (F(120.0 * 0.5), F(T2), F(T2 * e), F(T2 * e - T2), F((T2 * e - T2) * 0.2)))
    P("  lever end tight: T1 = %s N; T2 = %s N; T1 - T2 = %s N; torque = %s N.m" %
      (F(T2), F(T2 / e), F(T2 - T2 / e), F((T2 - T2 / e) * 0.2)))
    T2m = 150.0 / 0.2 / (e - 1.0)
    P("  for 150 N.m: T1 - T2 = M / r = %s N; T2 = %s N; T1 = %s N; pull, slack end on lever = %s N; tight end on lever = %s N" %
      (F(150.0 / 0.2), F(T2m), F(T2m * e), F(T2m * 0.1 / 0.5), F(T2m * e * 0.1 / 0.5)))

    P("4. ROPE BRAKES (Concepts C7, activity A003, P003)")
    rope("P003", 400.0, 35.0, 1.2, 0.020, 250.0, 1.5)
    for W in (200.0, 600.0):
        rope("A003, weight %d N" % W, W, W * 35.0 / 400.0, 1.2, 0.020, 250.0)

    P("5. PRACTICE PROBLEMS P004 TO P007")
    N = 60.0 / (0.30 * 0.150)
    P("  P004: mu r = %s m; N = M / (mu r) = %s N; mu c = %s m; b - mu c = %s m; b + mu c = %s m; pulls %s N and %s N" %
      (F(0.30 * 0.150), F(N), F(0.30 * 0.05), F(0.30 - 0.015), F(0.30 + 0.015),
       F(N * 0.285 / 0.75), F(N * 0.315 / 0.75)))
    e = band("P005", 270.0, 0.30)
    T2 = 400.0 / 0.25 / (e - 1.0)
    P("  P005: M / r = %s N; T2 = %s N; T1 = %s N; b / a = %s; pulls %s N and %s N" %
      (F(400.0 / 0.25), F(T2), F(T2 * e), F(0.12 / 0.8), F(T2 * 0.15), F(T2 * e * 0.15)))
    rope("P006", 650.0, 48.0, 1.5, 0.025, 180.0, 1.0)
    lever("P007 (a)", 100.0, 0.7, 0.25, 0.08, 0.15, 0.40)
    P("  P007 (b): b / mu = %s mm; b / c = %s" % (F(250.0 / 0.40), F(250.0 / 80.0)))
    lever("P007 (c), face 600 mm below the pivot", 100.0, 0.7, 0.25, 0.60, 0.15, 0.40)
    P("  P007 (c): face level: N = %s N, torque %s N.m; torque at 600 mm over level: %s times; mu 0.42: b - mu c = %s m" %
      (F(70.0 / 0.25), F(0.40 * 70.0 / 0.25 * 0.15), F(0.25 / 0.01), F(0.25 - 0.42 * 0.6)))

    P("6. ASSESSMENT ITEMS P101 TO P108")
    lever("P101", 200.0, 0.8, 0.30, 0.06, 0.20, 0.30, 400.0)
    N = 45.0 / (0.35 * 0.18)
    P("  P102: mu r = %s m; N = %s N; mu c = %s m; b - mu c = %s m; b + mu c = %s m; pulls %s N and %s N; level face %s N" %
      (F(0.35 * 0.18), F(N), F(0.35 * 0.05), F(0.25 - 0.0175), F(0.25 + 0.0175),
       F(N * 0.2325 / 0.6), F(N * 0.2675 / 0.6), F(N * 0.25 / 0.6)))
    lever("P103", 80.0, 0.5, 0.15, 0.10, 0.10, 0.40)
    P("  P103: b / mu = %s mm; new lining mu 0.60: mu c = %s m; b - mu c = %s m; torque %s N.m; b / c = %s;"
      " N helping over N fighting = %s; N helping over N level = %s" %
      (F(150.0 / 0.40), F(0.60 * 0.10), F(0.15 - 0.06), F(0.60 * 40.0 / 0.09 * 0.10), F(150.0 / 100.0),
       F(0.19 / 0.11), F(0.15 / 0.11)))
    lever("P104 (pivot 80 mm below the face)", 120.0, 0.6, 0.20, 0.08, 0.15, 0.30)
    P("  P104: b / mu = %s mm" % F(200.0 / 0.30))
    e = band("P105", 240.0, 0.30)
    T2 = 150.0 * 0.6 / 0.12
    P("  P105: F a = %s N.m; T2 = F a / b = %s N; T1 = %s N; T1 - T2 = %s N; torque %s N.m" %
      (F(150.0 * 0.6), F(T2), F(T2 * e), F(T2 * e - T2), F((T2 * e - T2) * 0.25)))
    P("    slip, lever end taken as tight: T1 = %s N; T2 = %s N; torque %s N.m" %
      (F(T2), F(T2 / e), F((T2 - T2 / e) * 0.25)))
    e = band("P106", 210.0, 0.25)
    T2 = 300.0 / 0.3 / (e - 1.0)
    P("  P106: M / r = %s N; T2 = %s N; T1 = %s N; b / a = %s; pull, slack end on lever %s N; tight end on lever %s N" %
      (F(300.0 / 0.3), F(T2), F(T2 * e), F(0.1 / 0.9), F(T2 * 0.1 / 0.9), F(T2 * e * 0.1 / 0.9)))
    rope("P107", 500.0, 60.0, 0.9, 0.018, 300.0)
    om = 300.0 * RPM
    P("    slips: thin rope %s W; W in place of W - S %s W; diameter in place of radius %s W" %
      (F(440.0 * 0.45 * om), F(500.0 * 0.459 * om), F(440.0 * 0.918 * om)))
    rope("P108", 300.0, 40.0, 0.5, 0.010, 600.0, 2.0)
    P("    slips: mu with turns in place of radians %s; with one turn %s" %
      (F(math.log(7.5) / 2.0), F(math.log(7.5) / (2.0 * math.pi))))

    P("7. ANSWERS AS PRINTED IN THE MANUSCRIPT against the answer rule of SSOT 3.6")
    e106 = math.exp(0.25 * 210.0 * DEG)
    good = [
        accept("P106 pull, slack end on lever (one decimal)", 1000.0 / (e106 - 1.0) / 9.0, 74.1, 0.05, 0.01),
        accept("P106 pull, tight end on lever", 1000.0 * e106 / (e106 - 1.0) / 9.0, 185.2, 0.05, 0.01),
        accept("P103 torque, new lining", 0.60 * 40.0 / 0.09 * 0.10, 26.67, 0.005, 0.01),
        accept("P104 distance, pivot below face (m)", 0.2 / 0.3, 0.6667, 0.00005, 0.002),
        accept("P107 torque", 440.0 * 0.459, 202.0, 0.005, 0.01),
    ]
    P("  %d of %d accepted" % (sum(good), len(good)))

    P("8. FIXTURE VALUES at full precision (SI: m, N, N m, W); zero outputs are printed as 0")
    fixture_values()
    P("end of output")

    P("9. ANSWER RULE IN THE UNIT OF EACH BOX (SSOT 3.6, revision 0.4); appended, the lines above are unchanged")
    cases = box_answers()
    good = 0
    for name, kind, expected, answer, want in cases:
        atol, rtol = BOX_RULE[kind]
        got = abs(answer - expected) <= atol + rtol * abs(expected)
        good += got == want
        P("  %-52s [%s] expected %.15g, answer %.15g, atol %g, rtol %g: %s (%s)" %
          (name, BOX_UNIT[kind], expected, answer, atol, rtol, "accepted" if got else "rejected",
           "as intended" if got == want else "NOT AS INTENDED"))
    P("  %d of %d as intended" % (good, len(cases)))
    P("end of section 9")

    P("10. NUMBERS THE WRITTEN SECTIONS PRINT IN THEIR WORKING (revision 0.6); appended, the lines above are unchanged")
    for key, unit, values in written_numbers():
        P("  E10 %s (%s)  %s" % (key, unit, ", ".join("%.15g" % v for v in values)))
    P("end of section 10")
