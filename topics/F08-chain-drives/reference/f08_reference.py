#!/usr/bin/env python3
"""F08 Chain drives: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH05-friction-drives/reference/ch05_reference.py) or any other topic's
script. It is a separate implementation written for topics/F08-chain-drives/SSOT.md.

It does three things:
  1. prints every F08 fixture value at full double precision (the chapter output prints three to
     six figures, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the strand displacement and speed at a
     driver angle (the query), the rate at which the speed ripples, the Experiment cases, the new
     solved problems F08-P005 and F08-P006, the eight assessment items F08-P101 to F08-P108 with the
     values of their common slips, the named states (too few teeth, chain too short, odd links,
     sprockets overlapping), the answer-rule checks and the property cases;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format.

Routes (for each quantity two routes that do not share the formula being checked):
  A  closed forms: pitch radius R = p / (2 sin(pi/z)); speed ratio w2/w1 = +z1/z2; chain speed
     greatest |w| R, least |w| R cos(pi/z), mean z p |w| / (2 pi); ripple 1 - cos(pi/z); rise and
     fall R (1 - cos(pi/z)); strand displacement k p + R (sin psi + sin(pi/z)); least tooth count
     for a ripple below r from pi / acos(1 - r); chain length in pitches by the short formula
     K = (z1 + z2)/2 + 2C/p + ((z2 - z1)/(2 pi))^2 p / C and the centre distance for K links from
     its quadratic; a belt laid on the two pitch circles, pi (R1 + R2) + 2 g (R2 - R1) + 2 C cos g
     with sin g = (R2 - R1)/C;
  B  construction and walking: the pitch radius by bisection on the radius at which z chords of
     length p, each pin found as the intersection of two circles, close after exactly one turn; the
     same radius from the law of cosines, p / sqrt(2 - 2 cos(2 pi / z)); the chain walked round the
     sprocket in small steps of driver angle, the strand carried by whichever pin is highest, its
     displacement summed from that pin's own motion and its speed from central differences of that
     pin's position; the speed ratio from the chain each sprocket takes per turn, both walked; the
     least tooth count by searching the walked ripple; the centre distance for K links by bisection
     on K(C); the short formula recomputed as the short belt formula 2C + pi (R1 + R2) + (R2 - R1)^2/C
     with R = z p / (2 pi), divided by p; the belt on the pitch circles from its tangent points.

Run (Windows, this machine):  py -3.11 -B f08_reference.py > f08_reference_output.txt
Run (elsewhere):              python3 -B f08_reference.py > f08_reference_output.txt

Frame F-xy-ccw-v1: x right, y up, angles and angular speeds counter-clockwise positive. Driver
sprocket centre at the origin, driven sprocket centre at (C, 0); both turn counter-clockwise in the
presets, so the top strand runs from the driven sprocket onto the driver and is the tight strand.
The driver angle phi is measured from an instant at which a pin has just taken over the strand; psi
is the carrying pin's angle from the top of the sprocket, from -pi/z to +pi/z in the direction of
motion. SI inside; mm, rev/min and percent when printed.
"""
import math
import os
import sys

TWO_PI = 2.0 * math.pi
RPM = TWO_PI / 60.0
ROWS = []
ZMIN, ZMAX = 7, 150
BAND = 1e-9    # band used at every whole-number step: the handover, the least tooth count, whole links
TOUCH = 1e-12  # relative band of the touching test of the two pitch circles


def P(text=""):
    sys.stdout.write(text + "\n")


def F(x):
    if x is None:
        return "None"
    return "%.15g" % x


def head(text):
    P()
    P(text)


def note(quantity, a, b):
    scale = max(abs(a), abs(b), 1e-300)
    ROWS.append((quantity, abs(a - b) / scale))


# ------------------------------------------------------------------------------------- route A

def a_radius(p, z):
    return p / (2.0 * math.sin(math.pi / z))


def a_speeds(p, z, w):
    R = a_radius(p, z)
    W = abs(w)
    c = math.cos(math.pi / z)
    return {
        "R": R, "d": 2.0 * R,
        "vmax": W * R, "vmin": W * R * c, "vmean": z * p * W / TWO_PI,
        "ripple": 1.0 - c, "rise": R * (1.0 - c), "rate": z * W / TWO_PI,
        "tooth_time": (TWO_PI / z) / W if W > 0 else None,
    }


def a_query(p, z, w, phi):
    """Strand displacement (m), speed (m/s) and height of the carrying pin (m) at driver angle phi."""
    R = a_radius(p, z)
    step = TWO_PI / z
    k = math.floor(phi / step + BAND)  # a whole number of teeth belongs to the pin that takes over
    psi = phi - k * step - math.pi / z
    s = k * p + R * (math.sin(psi) + math.sin(math.pi / z))
    return {"psi": psi, "s": s, "v": abs(w) * R * math.cos(psi), "y": R * math.cos(psi), "k": k}


def a_K(p, z1, z2, C):
    return (z1 + z2) / 2.0 + 2.0 * C / p + ((z2 - z1) / TWO_PI) ** 2 * p / C


def a_C_for_K(p, z1, z2, K):
    A = (z1 + z2) / 2.0
    B = ((z2 - z1) / TWO_PI) ** 2
    disc = (K - A) ** 2 - 8.0 * B
    if disc < 0:
        return None
    return p / 4.0 * ((K - A) + math.sqrt(disc))


def a_least_teeth(r):
    x = math.pi / math.acos(1.0 - r)
    z = math.floor(x + BAND) + 1
    return z, x


def a_belt(R1, R2, C):
    Rs, Rl = min(R1, R2), max(R1, R2)
    g = math.asin((Rl - Rs) / C)
    return math.pi * (Rs + Rl) + 2.0 * g * (Rl - Rs) + 2.0 * C * math.cos(g)


def even_up(K):
    n = math.ceil(K - BAND)
    return n if n % 2 == 0 else n + 1


def chain_state(p, z1, z2, C=None, K=None):
    """Named states of the model for a two-sprocket drive (SSOT 2.6)."""
    for z in (z1, z2):
        if z != int(z):
            return "invalid-input", "f08.teeth-not-whole"
        if z < 1 or z > ZMAX:
            return "invalid-input", "f08.out-of-range"
    if min(z1, z2) < ZMIN:
        return "unsupported", "f08.too-few-teeth"
    Cmin = a_radius(p, z1) + a_radius(p, z2)
    if C is not None and C <= Cmin * (1.0 + TOUCH):
        return "infeasible", "f08.sprockets-overlap"
    if K is not None:
        if K != int(K):
            return "invalid-input", "f08.links-not-whole"
        if K <= a_K(p, z1, z2, Cmin):
            return "infeasible", "f08.chain-too-short"
        if int(K) % 2 == 1:
            return "valid", "f08.odd-links"
    return "valid", ""


# ------------------------------------------------------------------------------------- route B

def b_radius_closure(p, z):
    def turned(R):
        x, y = R, 0.0
        total = 0.0
        a = R - p * p / (2.0 * R)
        h = math.sqrt(max(R * R - a * a, 0.0))
        for _ in range(z):
            ux, uy = x / R, y / R
            nx, ny = a * ux - h * uy, a * uy + h * ux
            total += math.atan2(x * ny - y * nx, x * nx + y * ny)
            x, y = nx, ny
        return total - TWO_PI
    lo, hi = p / 2.0 * (1.0 + 1e-12), p * z
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if turned(mid) > 0:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def b_radius_cosines(p, z):
    return p / math.sqrt(2.0 - 2.0 * math.cos(TWO_PI / z))


def b_walk(p, z, w, teeth=3, m=1000, delta=1e-5):
    """Walk the chain round the driver in steps of driver angle; R from the closure walk."""
    R = b_radius_closure(p, z)
    W = abs(w)
    step = TWO_PI / z
    h = step / m

    def pin(k, phi):
        beta = math.pi / 2.0 - math.pi / z + phi + step * k
        return R * math.cos(beta), R * math.sin(beta)

    def top(phi):
        best, by = 0, -1e300
        for k in range(z):
            y = pin(k, phi)[1]
            if y > by:
                best, by = k, y
        return best

    s = 0.0
    carriers = set()
    for j in range(teeth * m):
        phi0 = j * h
        k = top(phi0 + 0.5 * h)
        carriers.add(k)
        s += -(pin(k, phi0 + h)[0] - pin(k, phi0)[0])
    speeds, heights = [], []
    for j in range(teeth * m + 1):
        phi = j * h
        k = top(phi)
        heights.append(pin(k, phi)[1])
        speeds.append(-(pin(k, phi + delta)[0] - pin(k, phi - delta)[0]) / (2.0 * delta) * W)
    time = teeth * step / W if W > 0 else None
    return {
        "R": R, "s": s, "vmax": max(speeds), "vmin": min(speeds),
        "vmean": s / time if time else 0.0, "rise": max(heights) - min(heights),
        "rate": len(carriers) / time if time else 0.0, "teeth": teeth,
    }


def b_displacement(p, z, phi, n=20000):
    """Strand displacement at driver angle phi, summed in n steps from the walked carrying pin."""
    R = b_radius_closure(p, z)
    step = TWO_PI / z

    def pin_x(k, a):
        return R * math.cos(math.pi / 2.0 - math.pi / z + a + step * k)

    def pin_y(k, a):
        return R * math.sin(math.pi / 2.0 - math.pi / z + a + step * k)

    s = 0.0
    h = phi / n
    for j in range(n):
        mid = (j + 0.5) * h
        k = max(range(z), key=lambda i: pin_y(i, mid))
        s += -(pin_x(k, (j + 1) * h) - pin_x(k, j * h))
    return s


def b_chain_per_turn(p, z, m=200):
    return b_walk(p, z, 1.0, teeth=z, m=m)["s"]


def b_least_teeth(r, m=200):
    for z in range(3, 400):
        W = b_walk(1.0, z, 1.0, teeth=1, m=m)
        if (W["vmax"] - W["vmin"]) / W["vmax"] < r:
            return z
    return None


def bisect(f, lo, hi, n=200):
    flo = f(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def b_C_for_K(p, z1, z2, K):
    B = ((z2 - z1) / TWO_PI) ** 2
    lo = max(p * math.sqrt(B / 2.0), 1e-9)
    return bisect(lambda C: a_K(p, z1, z2, C) - K, lo, 10.0 * K * p)


def b_K_short_belt(p, z1, z2, C):
    R1, R2 = z1 * p / TWO_PI, z2 * p / TWO_PI
    return (2.0 * C + math.pi * (R1 + R2) + (R2 - R1) ** 2 / C) / p


def b_belt_tangent(R1, R2, C):
    Rs, Rl = min(R1, R2), max(R1, R2)
    nx = (Rs - Rl) / C
    ny = math.sqrt(1.0 - nx * nx)
    t1 = (Rs * nx, Rs * ny)
    t2 = (C + Rl * nx, Rl * ny)
    span = math.hypot(t2[0] - t1[0], t2[1] - t1[1])
    au = math.atan2(ny, nx)
    return 2.0 * span + Rs * (TWO_PI - 2.0 * au) + Rl * (2.0 * au)


def b_C_belt(p, z1, z2, K):
    R1, R2 = a_radius(p, z1), a_radius(p, z2)
    lo = abs(R2 - R1) * (1.0 + 1e-12) + 1e-12
    return bisect(lambda C: b_belt_tangent(R1, R2, C) - K * p, lo, 10.0 * K * p)


# ------------------------------------------------------------------------------------- cases

def sense_word(w):
    return "counter-clockwise" if w > 0 else ("clockwise" if w < 0 else "at rest")


def sprocket(tag, p, z, n_rpm, walk=True, quiet=False):
    w = n_rpm * RPM
    A = a_speeds(p, z, w)
    Rc, Rl = b_radius_closure(p, z), b_radius_cosines(p, z)
    note("pitch radius (closure walk of z chords vs p / (2 sin(pi/z)))", A["R"], Rc)
    note("pitch radius (law of cosines vs p / (2 sin(pi/z)))", A["R"], Rl)
    if walk and w != 0:
        B = b_walk(p, z, w)
        note("greatest chain speed (walked pin, central differences vs |w| R)", A["vmax"], B["vmax"])
        note("least chain speed (walked pin, central differences vs |w| R cos(pi/z))", A["vmin"], B["vmin"])
        note("mean chain speed (walked distance over time vs z p n)", A["vmean"], B["vmean"])
        note("walked distance over 3 teeth vs 3 p", 3.0 * p, B["s"])
        note("ripple share (walked (vmax - vmin)/vmax vs 1 - cos(pi/z))", A["ripple"], (B["vmax"] - B["vmin"]) / B["vmax"])
        note("rise and fall of the strand (walked heights vs R (1 - cos(pi/z)))", A["rise"], B["rise"])
        note("ripples per second (pins that carried the strand per second, walked, vs z n)", A["rate"], B["rate"])
    if not quiet:
        P("  [%s] pitch %s mm, %d teeth, driver %s rev/min" % (tag, F(p * 1e3), z, F(n_rpm)))
        P("    pitch radius %s m (closure walk %s; law of cosines %s); pitch diameter %s mm" % (F(A["R"]), F(Rc), F(Rl), F(A["d"] * 1e3)))
        if w != 0:
            P("    chain speed greatest %s, least %s, mean %s m/s" % (F(A["vmax"]), F(A["vmin"]), F(A["vmean"])))
            P("    ripple %s %% of the greatest; rise and fall %s mm; %s ripples per second; one tooth every %s s" %
              (F(100 * A["ripple"]), F(A["rise"] * 1e3), F(A["rate"]), F(A["tooth_time"])))
        else:
            P("    driver at rest: every chain speed 0; ripple share %s %%, rise and fall %s mm (geometry only)" % (F(100 * A["ripple"]), F(A["rise"] * 1e3)))
    return A


def drive(tag, p, z1, z2, n1_rpm, quiet=False):
    A1 = sprocket(tag + " driver", p, z1, n1_rpm, quiet=quiet)
    R2 = a_radius(p, z2)
    ratio = z1 / z2
    n2 = ratio * n1_rpm
    walked = b_chain_per_turn(p, z1) / b_chain_per_turn(p, z2)
    note("speed ratio w2/w1 (chain taken per turn, both walked, vs z1/z2)", ratio, walked)
    note("mean chain speed on the driven side z2 p n2 vs z1 p n1", A1["vmean"], z2 * p * abs(n2 * RPM) / TWO_PI)
    if not quiet:
        P("    driven: %d teeth, pitch diameter %s mm; speed ratio w2/w1 = +%s (walked %s); driven %s rev/min, %s like the driver" %
          (z2, F(2 * R2 * 1e3), F(ratio), F(walked), F(n2), sense_word(n1_rpm)))
        P("    ratio of teeth z2/z1 %s; ratio of pitch diameters d2/d1 %s; driven speed from the diameters (wrong) %s rev/min" %
          (F(z2 / z1), F(R2 / A1["R"]), F(n1_rpm * A1["R"] / R2)))
    return A1, R2, n2


def length(tag, p, z1, z2, C, quiet=False):
    K = a_K(p, z1, z2, C)
    Kb = b_K_short_belt(p, z1, z2, C)
    note("chain length in pitches (short formula vs short belt formula with R = z p / 2 pi)", K, Kb)
    R1, R2 = a_radius(p, z1), a_radius(p, z2)
    Lb, Lt = a_belt(R1, R2, C), b_belt_tangent(R1, R2, C)
    note("belt on the pitch circles (tangent points vs closed form), comparison only", Lb, Lt)
    n = even_up(K)
    Cq, Cb = a_C_for_K(p, z1, z2, n), b_C_for_K(p, z1, z2, n)
    note("centre distance for whole links (bisection on K(C) vs quadratic)", Cq, Cb)
    Cbelt = b_C_belt(p, z1, z2, n)
    if not quiet:
        P("  [%s] pitch %s mm, %d and %d teeth, centres wanted %s mm" % (tag, F(p * 1e3), z1, z2, F(C * 1e3)))
        P("    short formula %s pitches (as a short belt %s); belt on the pitch circles %s pitches (comparison)" % (F(K), F(Kb), F(Lb / p)))
        P("    next even whole number %d links; chain %s m; centres for %d links %s mm (bisection %s); belt on the pitch circles %s mm" %
          (n, F(n * p), n, F(Cq * 1e3), F(Cb * 1e3), F(Cbelt * 1e3)))
    return {"K": K, "n": n, "C": Cq, "Cbelt": Cbelt, "Lbelt": Lb}


def links(tag, p, z1, z2, K, quiet=False):
    st = chain_state(p, z1, z2, K=K)
    Cmin = a_radius(p, z1) + a_radius(p, z2)
    Kmin = a_K(p, z1, z2, Cmin)
    C = None
    if st[0] == "valid":
        C = a_C_for_K(p, z1, z2, K)
        note("centre distance for whole links (bisection on K(C) vs quadratic)", C, b_C_for_K(p, z1, z2, K))
    if not quiet:
        P("  [%s] pitch %s mm, %d and %d teeth, %d links: state %s %s; centres %s mm; the pitch circles touch at %s mm, which needs %s pitches" %
          (tag, F(p * 1e3), z1, z2, K, st[0], st[1] or "-", F(C * 1e3) if C else "none", F(Cmin * 1e3), F(Kmin)))
    return st, C, Kmin


def least(tag, r):
    z, x = a_least_teeth(r)
    zb = b_least_teeth(r)
    note("least teeth for a ripple below a figure (search on the walk vs pi / acos(1 - r))", z, zb)
    P("  [%s] ripple below %s %%: z > pi / acos(1 - r) = %s, so %d teeth (search on the walked ripple: %d); ripple at %d: %s %%, at %d: %s %%" %
      (tag, F(100 * r), F(x), z, zb, z - 1, F(100 * (1 - math.cos(math.pi / (z - 1)))), z, F(100 * (1 - math.cos(math.pi / z)))))
    return z


def accept(answer, expected, atol, rtol):
    return abs(answer - expected) <= atol + rtol * abs(expected)


def check_chapter(lines, rows):
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %3d prints %-12s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F08 Chain drives: topic-local reference numbers. Rigid links whose pin centres lie on the pitch circle.")
    P("SI unless a unit is printed; mm, rev/min and percent printed as stated. Full precision is %.15g.")
    P("Driver counter-clockwise unless stated; speeds of the chain are sizes. psi from -pi/z to +pi/z.")

    head("1. STARTER HAND-CHECK (starter section 5): pitch 0.0127 m, 20 teeth; 20 driving 40")
    R0 = a_radius(0.0127, 20)
    note("pitch radius (closure walk of z chords vs p / (2 sin(pi/z)))", R0, b_radius_closure(0.0127, 20))
    P("    pitch radius %s m (closure walk %s); to six decimals %.6f; to nine %.9f; the starter prints 0.040593" % (F(R0), F(b_radius_closure(0.0127, 20)), R0, R0))
    P("    sixth-decimal check: 0.0405925 - R = %s m (positive, so the value rounds down to 0.040592)" % F(0.0405925 - R0))
    P("    speed ratio w2/w1 = +20/40 = %s (starter 0.5); both sprockets turn the same way" % F(20 / 40))

    head("2. PRESET (chapter plan 6.8 heading 6): pitch 15.875 mm, 17 teeth driving 38, driver 300 rev/min [New]")
    pre, R2pre, n2pre = drive("preset", 0.015875, 17, 38, 300.0)
    P("    mean / greatest = %s = (z/pi) sin(pi/z) %s" % (F(pre["vmean"] / pre["vmax"]), F(17 / math.pi * math.sin(math.pi / 17))))
    P("  query over one tooth (driver angle phi from a handover; one tooth is %s rad = %s deg):" % (F(TWO_PI / 17), F(360.0 / 17)))
    for f in (0.0, 0.25, 0.5, 0.75, 1.0):
        phi = f * TWO_PI / 17
        q = a_query(0.015875, 17, 300 * RPM, phi)
        sb = b_displacement(0.015875, 17, phi) if phi > 0 else 0.0
        if phi > 0:
            note("strand displacement at a driver angle (summed walk vs closed form)", q["s"], sb)
        P("    phi = %.2f tooth: psi %s rad, displacement %s mm (walked %s), speed %s m/s, carrying pin %s mm above the centre" %
          (f, F(q["psi"]), F(q["s"] * 1e3), F(sb * 1e3), F(q["v"]), F(q["y"] * 1e3)))
    q = a_query(0.015875, 17, 300 * RPM, 2.5 * TWO_PI / 17)
    note("strand displacement at a driver angle (summed walk vs closed form)", q["s"], b_displacement(0.015875, 17, 2.5 * TWO_PI / 17))
    P("    phi = 2.50 teeth: displacement %s mm = 2.5 pitches %s mm" % (F(q["s"] * 1e3), F(2.5 * 15.875)))

    head("3. EXPERIMENT A002 (SSOT 3.3): pitch 15.875 mm, driver 300 rev/min, 9, 17 or 25 teeth")
    for z in (9, 17, 25):
        sprocket("A002 %d teeth" % z, 0.015875, z, 300.0)
    P("  ripple against the number of teeth, 1 - cos(pi/z), percent:")
    tab = {}
    for z in (7, 9, 11, 13, 15, 17, 19, 21, 22, 23, 25, 30, 40, 60, 100, 150):
        tab[z] = 100 * (1 - math.cos(math.pi / z))
        W = b_walk(1.0, z, 1.0, teeth=1, m=200)
        note("ripple share (walked (vmax - vmin)/vmax vs 1 - cos(pi/z))", tab[z] / 100, (W["vmax"] - W["vmin"]) / W["vmax"])
        P("    z = %3d: %s %%  (pi^2 / (2 z^2) = %s %%)" % (z, F(tab[z]), F(100 * math.pi ** 2 / (2 * z * z))))
    mono = all(tab[a] > tab[b] for a, b in zip(sorted(tab)[:-1], sorted(tab)[1:]))
    P("    falls as z rises: %s" % ("yes" if mono else "NO"))
    for z in (17, 60, 150, 1000):
        P("    z = %4d: R / (z p / 2 pi) = %s" % (z, F(a_radius(1.0, z) / (z / TWO_PI))))

    head("4. PRESET LENGTH (plan 6.8 heading 6) and A003 centre distances [New]")
    Lpre = length("preset 500", 0.015875, 17, 38, 0.500)
    L400 = length("A003 400", 0.015875, 17, 38, 0.400)
    L600 = length("A003 600", 0.015875, 17, 38, 0.600)
    links("preset 92 links", 0.015875, 17, 38, 92)
    P("    92 x 15.875 mm = %s mm exactly; format %%.3f of %s m gives %.3f" % (F(92 * 15.875), F(92 * 0.015875), 92 * 0.015875))

    head("5. SOLVED PROBLEMS (SSOT 3.4)")
    P("-- F08-P001 (worked, plan W1): the preset, as section 2")
    P("    diameters %s and %s mm; driven %s rev/min; speeds %s, %s, %s m/s; ripple %s %%; rise %s mm" %
      (F(pre["d"] * 1e3), F(2 * R2pre * 1e3), F(n2pre), F(pre["vmax"]), F(pre["vmin"]), F(pre["vmean"]), F(100 * pre["ripple"]), F(pre["rise"] * 1e3)))
    P("-- F08-P002 (worked, plan W2): the preset length, as section 4")
    P("-- F08-P003 (practice, plan P1): pitch 19.05 mm, 21 driving 57, 480 rev/min, centres about 760 mm")
    p3, R3, n3 = drive("P003", 0.01905, 21, 57, 480.0)
    L3 = length("P003 760", 0.01905, 21, 57, 0.760)
    P("-- F08-P004 (practice, plan P2): pitch 12.7 mm, 600 rev/min, 11 driving 33 against 25 driving 75")
    p4a, R4a, n4a = drive("P004 small", 0.0127, 11, 33, 600.0)
    p4b, R4b, n4b = drive("P004 large", 0.0127, 25, 75, 600.0)
    P("-- F08-P005 (worked, new): least teeth for a ripple below 2 %; pitch 12.7 mm, 200 rev/min; ratio 2.5")
    z5 = least("P005", 0.02)
    p5, R5, n5 = drive("P005", 0.0127, z5, int(2.5 * z5), 200.0)
    P("-- F08-P006 (practice, new): least teeth for a ripple below 0.5 %; same size, different pitch")
    z6 = least("P006", 0.005)
    p6a = sprocket("P006 %d teeth, 25.4 mm" % z6, 0.0254, z6, 100.0, walk=False)
    p6b = sprocket("P006 16 teeth, 50.8 mm", 0.0508, 16, 100.0, walk=False)
    P("    diameters %s and %s mm differ by %s %%; ripples %s and %s %%, ratio %s" %
      (F(p6a["d"] * 1e3), F(p6b["d"] * 1e3), F(100 * (p6b["d"] / p6a["d"] - 1)), F(100 * p6a["ripple"]), F(100 * p6b["ripple"]), F(p6b["ripple"] / p6a["ripple"])))

    head("6. ASSESSMENT (SSOT 3.5)")
    P("-- F08-P101: pitch 12.7 mm, 19 driving 47, driver 720 rev/min counter-clockwise")
    q1, R1q, n1q = drive("P101", 0.0127, 19, 47, 720.0)
    P("-- F08-P102: 15-tooth driver at 900 rev/min, pitch 15.875 mm, driven about 300 rev/min")
    zq2 = 15 * 900 // 300
    Rq2 = a_radius(0.015875, zq2)
    P("    driven teeth 15 x 900 / 300 = %d; its pitch diameter %s mm; driver's %s mm; diameter ratio %s (not 3)" %
      (zq2, F(2 * Rq2 * 1e3), F(2 * a_radius(0.015875, 15) * 1e3), F(Rq2 / a_radius(0.015875, 15))))
    P("    slip: teeth from the diameter ratio taken as 3 gives the diameter 3 x %s = %s mm" % (F(2 * a_radius(0.015875, 15) * 1e3), F(6 * a_radius(0.015875, 15) * 1e3)))
    P("-- F08-P103: pitch 19.05 mm, 13 teeth, 400 rev/min")
    q3 = sprocket("P103", 0.01905, 13, 400.0)
    P("    slip: pi d n as the mean gives %s m/s (the greatest)" % F(math.pi * q3["d"] * 400 / 60))
    P("-- F08-P104: explanation (choice); no number")
    P("-- F08-P105: least teeth for a ripple below 1.5 %")
    z105 = least("P105", 0.015)
    P("-- F08-P106: pitch 12.7 mm, 15 and 45 teeth, centres about 450 mm")
    L106 = length("P106 450", 0.0127, 15, 45, 0.450)
    P("    slip: rounding %s down gives %d links" % (F(L106["K"]), math.floor(L106["K"])))
    P("-- F08-P107: pitch 25.4 mm, 11 teeth, 150 rev/min")
    q7 = sprocket("P107", 0.0254, 11, 150.0)
    P("    slip: turns per second %s instead of ripples per second" % F(150 / 60))
    P("-- F08-P108: pitch 15.875 mm, 19 and 57 teeth, 110 links; could 64 links be used?")
    st8, C8, Kmin8 = links("P108 110", 0.015875, 19, 57, 110)
    links("P108 64", 0.015875, 19, 57, 64)
    links("P108 66", 0.015875, 19, 57, 66)

    head("7. BOUNDARY, STATE AND PROPERTY CASES")
    P("    z = 7 (lowest in the model): state %s; ripple %s %%" % (chain_state(0.015875, 7, 38)[0], F(100 * (1 - math.cos(math.pi / 7)))))
    P("    z = 6: state %s %s; z = 3: %s %s; z = 0: %s %s; z = 16.5: %s %s; z = 151: %s %s" %
      (chain_state(0.015875, 6, 38) + chain_state(0.015875, 3, 38) + chain_state(0.015875, 0, 38) +
       chain_state(0.015875, 16.5, 38) + chain_state(0.015875, 17, 151)))
    P("    z = 150: pitch diameter %s mm at 15.875 mm; ripple %s %%" % (F(2 * a_radius(0.015875, 150) * 1e3), F(100 * (1 - math.cos(math.pi / 150)))))
    sprocket("driver at rest", 0.015875, 17, 0.0, walk=False)
    neg = a_speeds(0.015875, 17, -300 * RPM)
    P("    driver clockwise 300 rev/min: speeds %s, %s, %s m/s (sizes as counter-clockwise); driven %s rev/min, clockwise" %
      (F(neg["vmax"]), F(neg["vmin"]), F(neg["vmean"]), F(-300 * 17 / 38)))
    up, Rup, nup = drive("step-up 38 driving 17", 0.015875, 38, 17, 300.0)
    eq, Req, neq = drive("equal 17 and 17", 0.015875, 17, 17, 300.0, quiet=True)
    P("    equal sprockets 17 and 17: ratio %s; driven %s rev/min; short formula at 500 mm %s pitches (= 17 + 2C/p = %s)" %
      (F(17 / 17), F(neq), F(a_K(0.015875, 17, 17, 0.5)), F(17 + 2 * 0.5 / 0.015875)))
    Cmin = a_radius(0.015875, 17) + a_radius(0.015875, 38)
    P("    sprockets overlap: centres %s mm (pitch circles touching): %s %s; centres 140 mm: %s %s" %
      (F(Cmin * 1e3), *chain_state(0.015875, 17, 38, C=Cmin), *chain_state(0.015875, 17, 38, C=0.140)))
    links("odd links 91", 0.015875, 17, 38, 91)
    links("too short 46", 0.015875, 17, 38, 46)
    P("    92.5 links: %s %s" % chain_state(0.015875, 17, 38, K=92.5))
    Kt = a_K(0.015875, 17, 38, Cmin)
    links("just above the touching length", 0.015875, 17, 38, even_up(Kt + 1e-9))
    P("    exactly even K: K(C) = 92 at C = %s mm gives %d links (no change)" % (F(a_C_for_K(0.015875, 17, 38, 92) * 1e3), even_up(a_K(0.015875, 17, 38, a_C_for_K(0.015875, 17, 38, 92)))))
    s1 = sum(a_query(0.015875, 17, 1.0, (j + 0.5) / 4000 * TWO_PI / 17)["v"] for j in range(4000)) / 4000
    note("time average of |w| R cos psi over one tooth (midpoint sum vs z p n)", a_speeds(0.015875, 17, 1.0)["vmean"], s1)
    P("    time average of w R cos psi over one tooth (4000-point midpoint sum, w = 1 rad/s) %s; z p / (2 pi) %s" % (F(s1), F(17 * 0.015875 / TWO_PI)))
    scale = a_speeds(0.015875, 17, 600 * RPM)["vmax"] / pre["vmax"]
    P("    doubling the driver speed doubles every chain speed: %s; the ripple share stays %s %%" % (F(scale), F(100 * a_speeds(0.015875, 17, 600 * RPM)["ripple"])))
    P("    doubling the pitch at 17 teeth doubles R: %s" % F(a_radius(0.03175, 17) / a_radius(0.015875, 17)))

    head("8. ANSWER RULE (SSOT 3.6): |answer - expected| <= atol + rtol |expected|")
    TOL = {"length": (0.05, 0.002), "speed": (0.0005, 0.001), "shaft": (0.05, 0.002),
           "ripple": (0.005, 0.002), "ratio": (0.0005, 0.002), "rate": (0.05, 0.002), "count": (0.0, 0.0),
           "rise": (0.005, 0.002)}
    checks = [
        ("P101 driven speed 291.1", "shaft", 291.1, n1q, True),
        ("P101 driven speed from diameters", "shaft", 720 * a_radius(0.0127, 19) / a_radius(0.0127, 47), n1q, False),
        ("P101 driver diameter 77.2 mm", "length", 77.2, q1["d"] * 1e3, True),
        ("P102 teeth 45", "count", 45, 45, True),
        ("P102 teeth 44", "count", 44, 45, False),
        ("P102 diameter 227.6 mm", "length", 227.6, 2 * Rq2 * 1e3, True),
        ("P102 diameter as 3 x the driver's", "length", 6 * a_radius(0.015875, 15) * 1e3, 2 * Rq2 * 1e3, False),
        ("P103 greatest 1.667", "speed", 1.667, q3["vmax"], True),
        ("P103 least 1.619", "speed", 1.619, q3["vmin"], True),
        ("P103 mean 1.651", "speed", 1.651, q3["vmean"], True),
        ("P103 greatest given as the mean", "speed", q3["vmax"], q3["vmean"], False),
        ("P103 least given as the greatest", "speed", q3["vmin"], q3["vmax"], False),
        ("P105 teeth 19", "count", 19, z105, True),
        ("P105 teeth 18", "count", 18, z105, False),
        ("P106 links %d" % L106["n"], "count", L106["n"], L106["n"], True),
        ("P106 links rounded down", "count", math.floor(L106["K"]), L106["n"], False),
        ("P107 rise 1.83 mm", "rise", 1.83, q7["rise"] * 1e3, True),
        ("P107 ripples per second 27.5", "rate", 27.5, q7["rate"], True),
        ("P107 turns per second", "rate", 2.5, q7["rate"], False),
        ("P108 centres %.1f mm" % (C8 * 1e3), "length", round(C8 * 1e3, 1), C8 * 1e3, True),
        ("F08 preset ripple 1.70 %", "ripple", 1.70, 100 * pre["ripple"], True),
        ("F08 preset ratio of teeth vs of diameters", "ratio", R2pre / pre["R"], 38 / 17, False),
    ]
    good = 0
    for name, kind, ans, exp, want in checks:
        atol, rtol = TOL[kind]
        got = accept(ans, exp, atol, rtol)
        good += 1 if got == want else 0
        P("    %-40s answer %-12s expected %-18s %s -> %s (intended %s)" %
          (name, F(ans), F(exp), kind, "accept" if got else "reject", "accept" if want else "reject"))
    P("    %d of %d behave as intended" % (good, len(checks)))

    head("9. LARGEST RELATIVE DISAGREEMENT BETWEEN ROUTES, PER QUANTITY")
    worst = {}
    count = {}
    for qn, rel in ROWS:
        worst[qn] = max(worst.get(qn, 0.0), rel)
        count[qn] = count.get(qn, 0) + 1
    for qn in worst:
        P("    %9.2e  (%3d)  %s" % (worst[qn], count[qn], qn))
    P("    %d comparisons in %d quantities; largest of all %.2e" % (len(ROWS), len(worst), max(worst.values())))

    head("10. CHAPTER VALUES: each cited chapter output line prints the same digits as this script")
    here = os.path.dirname(os.path.abspath(__file__))
    chap = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference", "ch05_reference_output.txt")
    with open(chap, encoding="utf-8") as fh:
        lines = fh.read().split("\n")
    rows = [
        (233, "%.3f", pre["d"] * 1e3), (233, "%.3f", 2 * R2pre * 1e3),
        (234, "%.3f", n2pre), (234, "%.5f", R2pre / pre["R"]), (234, "%.5f", 38 / 17),
        (235, "%.5f", pre["vmax"]), (235, "%.5f", pre["vmin"]), (235, "%.5f", pre["vmean"]),
        (235, "%.3f", 100 * pre["ripple"]), (235, "%.3f", pre["rise"] * 1e3),
        (236, "%.4f", Lpre["K"]), (236, "%.4f", Lpre["Lbelt"] / 0.015875), (236, "%d", Lpre["n"]),
        (237, "%.3f", Lpre["C"] * 1e3), (237, "%.3f", Lpre["Cbelt"] * 1e3), (237, "%.4f", Lpre["n"] * 0.015875),
    ]
    for z in (7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 30, 40):
        rows.append((239, "z=%d: " % z + "%.3f", tab[z]))
    rows += [(240, "%.4f", tab[21]), (241, "%.4f", tab[22]), (242, "%.4f", tab[23])]
    rows += [
        (245, "%.3f", p3["d"] * 1e3), (245, "%.3f", 2 * R3 * 1e3), (246, "%.3f", n3),
        (246, "%.5f", R3 / p3["R"]), (246, "%.5f", 57 / 21),
        (247, "%.5f", p3["vmax"]), (247, "%.5f", p3["vmin"]), (247, "%.5f", p3["vmean"]),
        (247, "%.3f", 100 * p3["ripple"]), (247, "%.3f", p3["rise"] * 1e3),
        (248, "%.4f", L3["K"]), (248, "%.4f", L3["Lbelt"] / 0.01905), (248, "%d", L3["n"]),
        (249, "%.3f", L3["C"] * 1e3), (249, "%.3f", L3["Cbelt"] * 1e3), (249, "%.4f", L3["n"] * 0.01905),
        (251, "%.3f", p4a["d"] * 1e3), (251, "%.3f", 2 * R4a * 1e3), (252, "%.3f", n4a),
        (253, "%.5f", p4a["vmax"]), (253, "%.5f", p4a["vmin"]), (253, "%.5f", p4a["vmean"]),
        (253, "%.3f", 100 * p4a["ripple"]), (253, "%.3f", p4a["rise"] * 1e3),
        (255, "%.3f", p4b["d"] * 1e3), (255, "%.3f", 2 * R4b * 1e3), (256, "%.3f", n4b),
        (257, "%.5f", p4b["vmax"]), (257, "%.5f", p4b["vmin"]), (257, "%.5f", p4b["vmean"]),
        (257, "%.3f", 100 * p4b["ripple"]), (257, "%.3f", p4b["rise"] * 1e3),
        (259, "%.9f", R0), (259, "%.6f", R0), (259, "%.6f", 0.5),
    ]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited chapter values print the same digits" % (len(rows) - bad, len(rows)))

    # Appended for SSOT revision 0.4 (audit repair). Nothing above this line changed, so every earlier
    # output line keeps its number and its text.
    head("11. AUDIT REPAIR (SSOT revision 0.4); lines 1 to 295 are as before")
    P("  Pitch-circle diameters marked in the lesson. The rows of section 8 that mark a diameter with the")
    P("  length rule are replaced by the diameter rule below (atol 0.06 mm, rtol 0).")
    marked = [("P101 driver", 0.0127, 19), ("P101 driven", 0.0127, 47), ("P102 driven", 0.015875, 45),
              ("P003 driver", 0.01905, 21), ("P003 driven", 0.01905, 57), ("P004 drive A", 0.0127, 11),
              ("P004 drive B", 0.0127, 25), ("P006 sprocket A", 0.0254, 32), ("P006 sprocket B", 0.0508, 16)]
    for name, p, z in marked:
        d = 2e3 * a_radius(p, z)
        arc = 1e3 * z * p / math.pi
        old = 0.05 + 0.002 * d
        s5 = float("%.5g" % math.sin(math.pi / z))
        typed = round(1e3 * p / s5, 1)
        P("    %-16s d %s mm (closure walk %s); from the arc pitch z p / pi %s mm, %s mm less; length rule allows %s mm, so it would %s the slip; diameter rule %s the slip and %s %.1f mm (from a five-figure sine)" %
          (name, F(d), F(2e3 * b_radius_closure(p, z)), F(arc), F(d - arc), F(old),
           "accept" if d - arc <= old else "reject", "rejects" if d - arc > 0.06 else "ACCEPTS",
           "accepts" if abs(typed - d) <= 0.06 else "REJECTS", typed))

    P("  Further slips named in the lesson's feedback:")
    P("    P101 driven speed turned upside down, 720 x 47 / 19: %s rev/min" % F(720 * 47 / 19))
    P("    P102 teeth, 15 x 300 / 900: %s" % F(15 * 300 / 900))
    P("    P003 links rounded down: %d" % math.floor(a_K(0.01905, 21, 57, 0.760)))
    P("    P006 least teeth, one too few: %d" % (a_least_teeth(0.005)[0] - 1))

    P("  Answer rule, further checks (|answer - expected| <= atol + rtol |expected|):")
    D = lambda p, z: 2e3 * a_radius(p, z)
    arc_mm = lambda p, z: 1e3 * z * p / math.pi
    more = [
        ("P101 driver diameter 77.2 mm, diameter rule", "diameter", 77.2, D(0.0127, 19), True),
        ("P101 driven diameter 190.1 mm", "diameter", 190.1, D(0.0127, 47), True),
        ("P101 driver diameter from the arc", "diameter", arc_mm(0.0127, 19), D(0.0127, 19), False),
        ("P101 driven diameter from the arc", "diameter", arc_mm(0.0127, 47), D(0.0127, 47), False),
        ("P102 diameter 227.6 mm, diameter rule", "diameter", 227.6, D(0.015875, 45), True),
        ("P102 diameter from the arc", "diameter", arc_mm(0.015875, 45), D(0.015875, 45), False),
        ("P102 diameter as 3 x driver, diameter rule", "diameter", 3 * D(0.015875, 15), D(0.015875, 45), False),
        ("P003 driver diameter 127.8 mm", "diameter", 127.8, D(0.01905, 21), True),
        ("P003 driver diameter from the arc", "diameter", arc_mm(0.01905, 21), D(0.01905, 21), False),
        ("P003 driven diameter 345.8 mm", "diameter", 345.8, D(0.01905, 57), True),
        ("P003 driven diameter from the arc", "diameter", arc_mm(0.01905, 57), D(0.01905, 57), False),
        ("P004 drive A diameter 45.1 mm", "diameter", 45.1, D(0.0127, 11), True),
        ("P004 drive B diameter 101.3 mm", "diameter", 101.3, D(0.0127, 25), True),
        ("P006 sprocket A diameter 259.1 mm", "diameter", 259.1, D(0.0254, 32), True),
        ("P006 sprocket B diameter 260.4 mm", "diameter", 260.4, D(0.0508, 16), True),
        ("P006 sprocket A diameter from the arc", "diameter", arc_mm(0.0254, 32), D(0.0254, 32), False),
        ("P101 driven speed upside down", "shaft", 720 * 47 / 19, n1q, False),
        ("P102 teeth 5", "count", 15 * 300 / 900, 45, False),
        ("P003 links rounded down to 119", "count", math.floor(a_K(0.01905, 21, 57, 0.760)), 120, False),
        ("P006 teeth 31", "count", 31, 32, False),
    ]
    TOL["diameter"] = (0.06, 0.0)
    good = 0
    for name, kind, ans, exp, want in more:
        atol, rtol = TOL[kind]
        got = accept(ans, exp, atol, rtol)
        good += 1 if got == want else 0
        P("    %-44s answer %-18s expected %-18s %s -> %s (intended %s)" %
          (name, F(ans), F(exp), kind, "accept" if got else "reject", "accept" if want else "reject"))
    P("    %d of %d behave as intended" % (good, len(more)))

    P("  P003 sprockets, can a chain be too short (21 and 57 teeth, pitch 19.05 mm):")
    Ra, Rb = a_radius(0.01905, 21), a_radius(0.01905, 57)
    S = Ra + Rb
    Kt = a_K(0.01905, 21, 57, S)
    P("    R1 %s mm, R2 %s mm, R1 + R2 %s mm; (z1 + z2)/2 %s, 2C/p %s, last part %s; pitches needed %s" %
      (F(1e3 * Ra), F(1e3 * Rb), F(1e3 * S), F((21 + 57) / 2), F(2 * S / 0.01905),
       F(((57 - 21) / TWO_PI) ** 2 * 0.01905 / S), F(Kt)))
    P("    exact belt on the pitch circles at touching %s pitches (comparison); smallest even number of links above %s: %d" %
      (F(a_belt(Ra, Rb, S) / 0.01905), F(Kt), even_up(Kt + 1e-9)))
    for k in (60, 68):
        st = chain_state(0.01905, 21, 57, K=k)
        C = a_C_for_K(0.01905, 21, 57, k) if st[0] == "valid" else None
        P("    %d links: state %s %s; centres %s mm" % (k, st[0], st[1] or "-", F(1e3 * C) if C else "none"))

    P("  Rounding to the nearest even number instead of up (preset, 500 mm wanted):")
    P("    pitches %s; nearest even number 90; next even number up 92; centres for 90 links %s mm (bisection %s), %s mm closer than wanted" %
      (F(a_K(0.015875, 17, 38, 0.5)), F(1e3 * a_C_for_K(0.015875, 17, 38, 90)), F(1e3 * b_C_for_K(0.015875, 17, 38, 90)),
       F(500 - 1e3 * a_C_for_K(0.015875, 17, 38, 90))))

    P("  Ripple rate as a worked step (P001 d): 17 x 300 / 60 = %s a second" % F(17 * 300 / 60))

    P("  A chain the model allows and no belt on the pitch circles fits (7 and 12 teeth, pitch 15.875 mm):")
    S = a_radius(0.015875, 7) + a_radius(0.015875, 12)
    P("    short formula at touching %s pitches; belt at touching %s pitches; 16 links: state %s; centres %s mm, pitch circles touch at %s mm" %
      (F(a_K(0.015875, 7, 12, S)), F(a_belt(a_radius(0.015875, 7), a_radius(0.015875, 12), S) / 0.015875),
       chain_state(0.015875, 7, 12, K=16)[0], F(1e3 * a_C_for_K(0.015875, 7, 12, 16)), F(1e3 * S)))
