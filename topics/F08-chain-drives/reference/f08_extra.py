#!/usr/bin/env python3
"""F08: the numbers that the learner manuscript and the fixture data need and that
f08_reference_output.txt does not print: the intermediate values of the written solutions, the values
of the common slips, the checks of the two tie rules, and the fixture values again at full precision.

Python 3.11 standard library only. It imports nothing: not the topic's main reference script, not the
chapter script, not another topic's script and not the application. Its formulas are written a second
time and, where the algebra allows, another way (the pitch radius from the law of cosines, the ripple
as 2 sin^2(pi / 2z), the strand displacement from the carrying pin's position), so that
make_fixtures.py compares two evaluations of every fixture value.

Run from this folder:  py -3.11 -B f08_extra.py > f08_extra_output.txt
(output cited as f08x:Ln, line n of f08_extra_output.txt)

Frame F-xy-ccw-v1: x right, y up, counter-clockwise positive. SI inside; mm, rev/min, degrees and
percent where a unit is printed. A second run prints the same bytes.
"""
import math
import sys

PI = math.pi
BAND = 1e-9


def F(x):
    if isinstance(x, (list, tuple)):
        return "[" + " ".join(F(v) for v in x) + "]"
    if isinstance(x, str):
        return x
    return "%.15g" % x


def P(text=""):
    sys.stdout.write(text + "\n")


def head(text):
    P()
    P(text)


def line(label, *pairs):
    P("    %s: %s" % (label, "; ".join("%s %s" % (k, F(v)) for k, v in pairs)))


# ------------------------------------------------------------------------- formulas, second writing
def radius(p, z):
    return p / math.sqrt(2.0 - 2.0 * math.cos(2.0 * PI / z))


def ripple(z):
    return 2.0 * math.sin(PI / (2.0 * z)) ** 2


def turns(w):
    return abs(w) / (2.0 * PI)


def speeds(p, z, w):
    R = radius(p, z)
    n = turns(w)
    vmax = 2.0 * PI * n * R
    return vmax, vmax * (1.0 - ripple(z)), z * p * n


def K_short(p, z1, z2, C):
    return (2.0 * C / p) + 0.5 * (z1 + z2) + (z2 - z1) ** 2 * p / (4.0 * PI * PI * C)


def C_for(p, z1, z2, K):
    A = 0.5 * (z1 + z2)
    B = (z2 - z1) ** 2 / (4.0 * PI * PI)
    return 0.25 * p * (K - A + math.sqrt((K - A) * (K - A) - 8.0 * B))


def even_up(K):
    n = math.ceil(K - BAND)
    return n + (n % 2)


def carrier(chi, z):
    """teeth turned and psi at driver angle chi, with the handover rule."""
    T = 2.0 * PI / z
    k = math.floor(chi / T + BAND)
    return k, chi - k * T - PI / z


def pins(p, z, w, chi):
    """driver pin centres, then 8 strand pins toward the driven sprocket; mirrored for a clockwise driver."""
    R = radius(p, z)
    m = -1.0 if w < 0 else 1.0
    out = []
    for j in range(z):
        b = PI / 2.0 - PI / z + chi + 2.0 * PI * j / z
        out.append((R * math.cos(b), m * R * math.sin(b)))
    k, psi = carrier(chi, z)
    x, y = -R * math.sin(psi), m * R * math.cos(psi)
    out += [(x + i * p, y) for i in range(1, 9)]
    return (x, y), out


def driven_offsets(p, z):
    R = radius(p, z)
    return [(R * math.cos(PI / 2.0 + 2.0 * PI * j / z), R * math.sin(PI / 2.0 + 2.0 * PI * j / z)) for j in range(z)]


# ------------------------------------------------------------------------------------ solutions
def sprocket_steps(tag, p, z):
    half = PI / z
    R = radius(p, z)
    line(tag, ("teeth", z), ("180/z deg", math.degrees(half)), ("sin(180/z)", math.sin(half)),
         ("cos(180/z)", math.cos(half)), ("pitch diameter mm", 2e3 * R), ("pitch radius mm", 1e3 * R))


def speed_steps(tag, p, z, n_rpm):
    w = n_rpm * PI / 30.0
    vmax, vmin, vmean = speeds(p, z, w)
    R = radius(p, z)
    line(tag, ("omega rad/s", w), ("turns per second", n_rpm / 60.0), ("greatest m/s", vmax), ("least m/s", vmin),
         ("mean m/s", vmean), ("ripple %", 100 * ripple(z)), ("rise mm", 1e3 * R * ripple(z)),
         ("ripples per second", z * n_rpm / 60.0), ("one tooth s", 60.0 / (z * n_rpm)))


def length_steps(tag, p, z1, z2, C):
    A = 0.5 * (z1 + z2)
    B = ((z2 - z1) / (2.0 * PI)) ** 2
    K = K_short(p, z1, z2, C)
    n = even_up(K)
    line(tag + " pitches", ("(z1+z2)/2", A), ("2C/p", 2.0 * C / p), ("((z2-z1)/2pi)^2", B), ("p/C", p / C),
         ("product", B * p / C), ("K", K), ("links", n), ("chain mm", 1e3 * n * p))
    line(tag + " centres", ("K-A", n - A), ("(K-A)^2", (n - A) ** 2), ("8B", 8.0 * B),
         ("root", math.sqrt((n - A) ** 2 - 8.0 * B)), ("sum", n - A + math.sqrt((n - A) ** 2 - 8.0 * B)),
         ("p/4 mm", 250.0 * p), ("C mm", 1e3 * C_for(p, z1, z2, n)), ("C minus wanted mm", 1e3 * (C_for(p, z1, z2, n) - C)))


def least_steps(tag, r):
    a = math.acos(1.0 - r)
    x = PI / a
    z = math.floor(x + BAND) + 1
    line(tag, ("limit %", 100 * r), ("1-r", 1.0 - r), ("arccos(1-r) deg", math.degrees(a)), ("180/arccos", x),
         ("least teeth", z), ("ripple one fewer %", 100 * ripple(z - 1)), ("ripple at least %", 100 * ripple(z)))


def main():
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F08 Chain drives: extra reference numbers for the manuscript and the fixtures.")
    P("SI unless a unit is printed. Full precision is %.15g.")

    head("1. WORKED AND PRACTICE SOLUTIONS (SSOT 3.4)")
    P("-- F08-P001")
    sprocket_steps("driver", 0.015875, 17)
    sprocket_steps("driven", 0.015875, 38)
    speed_steps("driver speeds", 0.015875, 17, 300.0)
    line("sense and ratio", ("17/38", 17 / 38), ("driven rev/min", 300 * 17 / 38),
         ("greatest minus least m/s", speeds(0.015875, 17, 10 * PI)[0] - speeds(0.015875, 17, 10 * PI)[1]))
    P("-- F08-P002")
    length_steps("preset", 0.015875, 17, 38, 0.500)
    P("-- F08-P003")
    sprocket_steps("driver", 0.01905, 21)
    sprocket_steps("driven", 0.01905, 57)
    speed_steps("driver speeds", 0.01905, 21, 480.0)
    line("ratio", ("21/57", 21 / 57), ("driven rev/min", 480 * 21 / 57),
         ("slip links rounded down", math.floor(K_short(0.01905, 21, 57, 0.760))))
    length_steps("P003", 0.01905, 21, 57, 0.760)
    P("-- F08-P004")
    for z1, z2 in ((11, 33), (25, 75)):
        sprocket_steps("driver %d" % z1, 0.0127, z1)
        speed_steps("speeds %d" % z1, 0.0127, z1, 600.0)
    line("comparison", ("ripple 25 over ripple 11", ripple(25) / ripple(11)),
         ("greatest speed 25 over 11", speeds(0.0127, 25, 20 * PI)[0] / speeds(0.0127, 11, 20 * PI)[0]))
    P("-- F08-P005")
    least_steps("least", 0.02)
    sprocket_steps("driver", 0.0127, 16)
    speed_steps("driver speeds", 0.0127, 16, 200.0)
    line("conveyor", ("teeth 16 x 2.5", 16 * 2.5), ("rev/min", 200 * 16 / 40))
    P("-- F08-P006")
    least_steps("least", 0.005)
    sprocket_steps("32 teeth 25.4 mm", 0.0254, 32)
    sprocket_steps("16 teeth 50.8 mm", 0.0508, 16)
    line("ripples", ("32 teeth %", 100 * ripple(32)), ("16 teeth %", 100 * ripple(16)),
         ("16 over 32", ripple(16) / ripple(32)))

    head("2. ASSESSMENT SOLUTIONS AND SLIPS (SSOT 3.5)")
    P("-- F08-P101")
    sprocket_steps("driver", 0.0127, 19)
    sprocket_steps("driven", 0.0127, 47)
    line("speed", ("19/47", 19 / 47), ("driven rev/min", 720 * 19 / 47),
         ("slip diameters rev/min", 720 * radius(0.0127, 19) / radius(0.0127, 47)),
         ("slip arc driver mm", 19 * 12.7 / PI), ("slip arc driven mm", 47 * 12.7 / PI),
         ("slip upside down rev/min", 720 * 47 / 19))
    P("-- F08-P102")
    sprocket_steps("driver", 0.015875, 15)
    sprocket_steps("driven", 0.015875, 45)
    line("teeth", ("driven teeth", 15 * 900 / 300), ("slip fewer teeth", 15 * 300 / 900),
         ("slip three times driver mm", 3 * 2e3 * radius(0.015875, 15)),
         ("slip arc driven mm", 45 * 15.875 / PI))
    P("-- F08-P103")
    sprocket_steps("driver", 0.01905, 13)
    speed_steps("driver speeds", 0.01905, 13, 400.0)
    line("slip", ("pi d n m/s", PI * 2.0 * radius(0.01905, 13) * 400 / 60))
    P("-- F08-P105")
    least_steps("least", 0.015)
    P("-- F08-P106")
    length_steps("P106", 0.0127, 15, 45, 0.450)
    P("-- F08-P107")
    sprocket_steps("driver", 0.0254, 11)
    speed_steps("driver speeds", 0.0254, 11, 150.0)
    line("slips", ("turns per second", 150 / 60), ("pitch in place of radius mm", 25.4 * ripple(11)))
    P("-- F08-P108")
    R1, R2 = radius(0.015875, 19), radius(0.015875, 57)
    B = (38 / (2.0 * PI)) ** 2
    line("110 links", ("A", 38), ("K-A", 72), ("(K-A)^2", 72 ** 2), ("B", B), ("8B", 8 * B),
         ("root", math.sqrt(72 ** 2 - 8 * B)), ("sum", 72 + math.sqrt(72 ** 2 - 8 * B)), ("p/4 mm", 250 * 0.015875),
         ("C mm", 1e3 * C_for(0.015875, 19, 57, 110)))
    line("touching", ("R1 mm", 1e3 * R1), ("R2 mm", 1e3 * R2), ("R1+R2 mm", 1e3 * (R1 + R2)),
         ("pitches needed", K_short(0.015875, 19, 57, R1 + R2)),
         ("belt on the pitch circles at touching, pitches",
          (PI * (R1 + R2) + 2 * math.asin((R2 - R1) / (R1 + R2)) * (R2 - R1)
           + 2 * math.sqrt((R1 + R2) ** 2 - (R2 - R1) ** 2)) / 0.015875))

    head("3. CONCEPTS AND ACTIVITIES (SSOT 3.2, 3.3)")
    R17 = radius(0.015875, 17)
    line("17 teeth polygon", ("17 pitches mm", 17 * 15.875), ("circumference mm", 2e3 * PI * R17),
         ("tooth angle deg", 360 / 17), ("half tooth deg", 180 / 17), ("one tenth of a tooth deg", 36 / 17))
    line("same teeth, double pitch", ("diameter at 31.75 mm, mm", 2e3 * radius(0.03175, 17)),
         ("ripple %", 100 * ripple(17)))
    line("double the teeth", ("ripple 15 %", 100 * ripple(15)), ("ripple 30 %", 100 * ripple(30)),
         ("ratio", ripple(15) / ripple(30)))
    line("screen rate", ("slowed", 100), ("one tooth on screen s, 17", 100 * 60 / (17 * 300)))
    for z in (7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 30, 40):
        line("ripple table", ("teeth", z), ("ripple %", 100 * ripple(z)))
    for z in (9, 17, 25):
        speed_steps("activity 2, %d teeth" % z, 0.015875, z, 300.0)
        line("activity 2 diameter", ("teeth", z), ("mm", 2e3 * radius(0.015875, z)))
    for i in range(5):
        k, psi = carrier(i / 4 * 2 * PI / 17, 17)
        s = k * 0.015875 + R17 * (math.sin(psi) + math.sin(PI / 17))
        line("activity 1 step", ("teeth turned", i / 4), ("angle from top deg", math.degrees(psi)),
             ("chain moved mm", 1e3 * s), ("speed m/s", 10 * PI * R17 * math.cos(psi)),
             ("pin height mm", 1e3 * R17 * math.cos(psi)))
    for C in (0.4, 0.5, 0.6):
        K = K_short(0.015875, 17, 38, C)
        n = even_up(K)
        line("activity 3", ("wanted mm", 1e3 * C), ("pitches", K), ("links", n), ("chain mm", 1e3 * n * 0.015875),
             ("centres mm", 1e3 * C_for(0.015875, 17, 38, n)))

    head("4. MODEL RULES (SSOT 2.4 to 2.7)")
    plain = banded = total = 0
    for z in range(7, 151):
        for n in range(z + 1):
            chi = n * (2.0 * PI / z)
            total += 1
            plain += math.floor(chi / (2.0 * PI / z)) != n
            banded += carrier(chi, z)[0] != n
    P("    handover at a whole number of teeth, 7 to 150 teeth, %d cases: wrong pin without the band %d, with it %d" % (total, plain, banded))
    bad = 0
    for z in (17, 25, 38):
        chi = 0.0
        for i in range(1, 10 * z + 1):
            chi += 2.0 * PI / z / 10
            bad += i % 10 == 0 and carrier(chi, z)[0] != i // 10
    P("    the same after repeated steps of one tenth of a tooth, 17, 25 and 38 teeth: wrong pin with the band %d" % bad)
    touch = R17 + radius(0.015875, 38)
    line("touching centres", ("R1+R2 m", touch), ("with the band m", touch * (1 + 1e-12)),
         ("fixture value m", 0.139317069101468), ("below the banded value", "yes" if 0.139317069101468 <= touch * (1 + 1e-12) else "NO"))
    off = driven_offsets(0.015875, 38)
    worst = max(abs(math.hypot(off[j][0] - off[j - 1][0], off[j][1] - off[j - 1][1]) - 0.015875) for j in range(38))
    P("    driven pin offsets, 38 teeth: largest |neighbour distance - pitch| %.2e m; number of pins %d" % (worst, len(off)))
    line("belt edge domain", ("largest pitch diameter m (p 0.1, 150 teeth)", 2 * radius(0.1, 150)),
         ("smallest m (p 0.005, 7 teeth)", 2 * radius(0.005, 7)), ("longest chain m (4000 links, p 0.1)", 4000 * 0.1))
    line("rise and fall rule", ("P004 rise 11 teeth mm", 1e3 * radius(0.0127, 11) * ripple(11)),
         ("P004 rise 25 teeth mm", 1e3 * radius(0.0127, 25) * ripple(25)),
         ("0.05 mm as % of the smaller", 100 * 0.05 / (1e3 * radius(0.0127, 25) * ripple(25))))

    head("5. FIXTURE VALUES (SI), second evaluation")
    w = 300.0 * PI / 30.0

    def run(fid, p=0.015875, z1=17, z2=38, om=w):
        R1, R2 = radius(p, z1), radius(p, z2)
        vmax, vmin, vmean = speeds(p, z1, om)
        line(fid, ("pitchRadiusM", [R1, R2]), ("pitchDiameterM", [2 * R1, 2 * R2]), ("speedRatio", z1 / z2),
             ("toothRatio", z2 / z1), ("pitchDiameterRatio", R2 / R1), ("drivenSpeedRadS", om * z1 / z2))
        line(fid, ("chainSpeedMaxMPerS", vmax), ("chainSpeedMinMPerS", vmin), ("chainSpeedMeanMPerS", vmean),
             ("rippleShare", ripple(z1)), ("strandRiseM", R1 * ripple(z1)), ("rippleRateHz", z1 * turns(om)))
        if om:
            line(fid, ("toothPeriodS", 1.0 / (z1 * turns(om))))

    def length(fid, p, z1, z2, C=None, K=None):
        R = radius(p, z1) + radius(p, z2)
        pairs = []
        if C is not None:
            pairs.append(("pitchesShortFormula", K_short(p, z1, z2, C)))
            K = even_up(K_short(p, z1, z2, C))
        pairs += [("linksChosen", K), ("chainLengthM", K * p), ("centreDistanceForLinksM", C_for(p, z1, z2, K)),
                  ("touchingPitches", K_short(p, z1, z2, R))]
        line(fid, *pairs)

    run("F08-F0", p=0.0127, z1=20, z2=40, om=0.0)
    run("F08-F1")
    line("F08-F1", ("drivenPinOffsetsM", driven_offsets(0.015875, 38)))
    T = 2 * PI / 17
    for chi in (0.0, T / 4, T / 2, 3 * T / 4, T, 2.5 * T):
        k, psi = carrier(chi, 17)
        s = k * 0.015875 + R17 * (math.sin(psi) + math.sin(PI / 17))
        line("F08-F2", ("chiRad", chi), ("psiRad", psi), ("teethTurned", k), ("strandDisplacementM", s),
             ("chainSpeedMPerS", w * R17 * math.cos(psi)), ("carryingPinHeightM", R17 * math.cos(psi)))
    run("F08-F3", z1=9)
    run("F08-F3", z1=25)
    for z in (7, 9, 11, 13, 15, 17, 19, 21, 22, 23, 25, 30, 40, 60, 100, 150):
        line("F08-F4", ("teeth", z), ("rippleShare", ripple(z)))
    for z in (17, 60, 150, 1000):
        line("F08-F5", ("teeth", z), ("radiusOverThin", radius(1.0, z) * 2 * PI / z))
    length("F08-F6", 0.015875, 17, 38, C=0.5)
    length("F08-F7", 0.015875, 17, 38, C=0.4)
    length("F08-F7", 0.015875, 17, 38, C=0.6)
    length("F08-F8", 0.015875, 17, 38, K=92)
    run("F08-F9", p=0.01905, z1=21, z2=57, om=-480 * PI / 30)
    length("F08-F9", 0.01905, 21, 57, C=0.76)
    run("F08-F10", p=0.0127, z1=11, z2=33, om=600 * PI / 30)
    run("F08-F10", p=0.0127, z1=25, z2=75, om=600 * PI / 30)
    line("F08-F11", ("leastDriverTeeth", math.floor(PI / math.acos(0.98) + BAND) + 1))
    run("F08-F11", p=0.0127, z1=16, z2=40, om=200 * PI / 30)
    line("F08-F12", ("leastDriverTeeth", math.floor(PI / math.acos(0.995) + BAND) + 1))
    run("F08-F12", p=0.0254, z1=32, om=100 * PI / 30)
    run("F08-F12", p=0.0508, z1=16, om=100 * PI / 30)
    run("F08-F13", p=0.0127, z1=19, z2=47, om=720 * PI / 30)
    run("F08-F14", z1=15, z2=45, om=900 * PI / 30)
    run("F08-F15", p=0.01905, z1=13, om=400 * PI / 30)
    line("F08-F16", ("leastDriverTeeth", math.floor(PI / math.acos(0.985) + BAND) + 1))
    length("F08-F17", 0.0127, 15, 45, C=0.45)
    run("F08-F18", p=0.0254, z1=11, om=150 * PI / 30)
    length("F08-F19", 0.015875, 19, 57, K=110)
    length("F08-F19", 0.015875, 19, 57, K=66)
    run("F08-F20", z1=7)
    run("F08-F21", z1=150)
    run("F08-F22", om=0.0)
    k, psi = carrier(PI / 17, 17)
    line("F08-F22", ("psiRad", psi), ("teethTurned", k), ("strandDisplacementM", k * 0.015875 + R17 * (math.sin(psi) + math.sin(PI / 17))),
         ("chainSpeedMPerS", 0.0), ("carryingPinHeightM", R17 * math.cos(psi)))
    run("F08-F23", om=-w)
    for om in (w, -w):
        out = pins(0.015875, 17, om, 0.0)[1]
        line("F08-F23", ("sense", 1 if om > 0 else -1), ("pinPositionsM", out))
    run("F08-F24", z1=38, z2=17)
    run("F08-F25", z1=17, z2=17)
    length("F08-F25", 0.015875, 17, 17, C=0.5)
    length("F08-F26", 0.015875, 17, 38, C=0.14)
    length("F08-F27", 0.015875, 17, 38, K=91)
    length("F08-F28", 0.015875, 17, 38, K=48)
    length("F08-F29", 0.015875, 17, 38, C=0.509204456649912)
    line("F08-F30", ("meanPerUnitSpeed", 17 * 0.015875 / (2 * PI)))
    run("F08-F30", om=2 * w)
    run("F08-F30", p=0.03175)

    # Appended for SSOT revision 0.4 (audit repair). Nothing above changed, so every earlier output line
    # keeps its number and its text.
    head("6. AUDIT REPAIR (SSOT revision 0.4): new fixture values, second evaluation")

    def touching(fid, p, z1, z2):
        line(fid, ("touchingCentreDistanceM", radius(p, z1) + radius(p, z2)))

    touching("F08-F6", 0.015875, 17, 38)
    touching("F08-F7", 0.015875, 17, 38)
    touching("F08-F8", 0.015875, 17, 38)
    touching("F08-F9", 0.01905, 21, 57)
    length("F08-F9", 0.01905, 21, 57, K=68)
    for r, fid in ((0.02, "F08-F11"), (0.005, "F08-F12"), (0.015, "F08-F16")):
        line(fid, ("leastTeethBound", PI / (2.0 * math.asin(math.sqrt(r / 2.0)))))
    line("F08-F16", ("teeth", 18), ("rippleShare", ripple(18)))
    touching("F08-F17", 0.0127, 15, 45)
    touching("F08-F19", 0.015875, 19, 57)
    touching("F08-F25", 0.015875, 17, 17)
    touching("F08-F26", 0.015875, 17, 38)
    touching("F08-F27", 0.015875, 17, 38)
    touching("F08-F28", 0.015875, 17, 38)
    touching("F08-F29", 0.015875, 17, 38)


if __name__ == "__main__":
    main()
