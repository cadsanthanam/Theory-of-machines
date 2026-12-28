#!/usr/bin/env python3
"""F03 Pivot and collar bearings: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH05-friction-drives/reference/ch05_reference.py), the F01 script or the
F02 script. It is a separate implementation written for topics/F03-pivot-collar-bearings/SSOT.md.

It does three things:
  1. prints every F03 fixture value at full double precision (the chapter output prints two to four
     decimals, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the Experiment sweeps, the conical
     pivots, the new solved problems F03-P003, F03-P006, F03-P007, the part added to F03-P001, the
     six assessment items F03-P101 to F03-P106 with the values of their common slips, and the
     boundary and property cases;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format.

Routes (no route shares a formula with another for the same quantity):
  A  closed forms: friction radius (2/3)(ro^3 - ri^3)/(ro^2 - ri^2) (uniform pressure) and
     (ro + ri)/2 (uniform wear); torque mu W R_f / sin(beta); power M omega;
  B  surface elements in three dimensions: the face (flat, beta = 90 deg, or a cone of half-angle
     beta) is cut into Nr x Nt facets by the midpoint rule in r and theta; each facet gets its
     normal force from the stated pressure and its slant area; the axial load, the normal force
     and the friction torque (r x friction vector) are summed as vectors; two grid sizes are
     combined by Richardson extrapolation;
  C  energy: the friction power is the sum over facets of mu dN times the facet's sliding speed
     omega r, and the torque is that power over omega; uniform wear is checked by the wear rate
     p x v being the same on every facet.

Run (Windows, this machine):  py -3.11 -B f03_reference.py > f03_reference_output.txt
Run (elsewhere):              python3 -B f03_reference.py > f03_reference_output.txt

Frame: the shaft axis is z, up positive; the shaft turns about +z at omega (rad/s). The bearing face
lies between radii ri and ro; for a cone, beta is the half-angle between the face and the axis
(beta = 90 deg is a flat face). SI inside; mm, MPa, degrees and rev/min only when printed.
"""
import math
import os
import sys

DEG = math.pi / 180.0
RPM = 2.0 * math.pi / 60.0
ROWS = []


def P(text=""):
    sys.stdout.write(text + "\n")


def F(x):
    if x is None:
        return "None"
    return "%.15g" % (x + 0.0)


def head(text):
    P("=" * 100)
    P(text)


def agree(quantity, case, a, b, scale=None):
    s = scale if scale is not None else max(abs(a), abs(b), 1e-300)
    ROWS.append((quantity, case, abs(a - b) / s))


# -------------------------------------------------------------------------------------- route A
def a_radius(ri, ro, assumption):
    """Friction radius. Uniform pressure in the factored form (2/3)(ro^2 + ro ri + ri^2)/(ro + ri), which
    equals (2/3)(ro^3 - ri^3)/(ro^2 - ri^2) but does not lose digits for a narrow ring (section 7)."""
    if assumption == "up":
        return (2.0 / 3.0) * (ro * ro + ro * ri + ri * ri) / (ro + ri)
    return (ro + ri) / 2.0


def a_radius_difference_form(ri, ro):
    return (2.0 / 3.0) * (ro ** 3 - ri ** 3) / (ro ** 2 - ri ** 2)


def a_pressure(W, ri, ro, assumption, r, collars=1):
    """Normal pressure on the face at radius r (the same for a flat face and a cone)."""
    w = W / collars
    if assumption == "up":
        return w / (math.pi * (ro ** 2 - ri ** 2))
    if r == 0.0:
        return None  # unbounded
    return w / (2.0 * math.pi * (ro - ri)) / r


def a_bearing(W, ri, ro, mu, omega, beta=math.pi / 2.0):
    out = {}
    for asn in ("up", "uw"):
        Rf = a_radius(ri, ro, asn)
        M = mu * W * Rf / math.sin(beta)
        out[asn] = {"Rf": Rf, "Reff": Rf / math.sin(beta), "M": M, "P": M * omega}
    out["N"] = W / math.sin(beta)
    out["width"] = (ro - ri) / math.sin(beta)
    out["ratio"] = out["up"]["M"] / out["uw"]["M"] if out["uw"]["M"] != 0 else None
    return out


# -------------------------------------------------------------------------------------- route B
def b_elements(W, ri, ro, mu, beta, assumption, Nr, Nt, omega):
    """Facets of the face. Returns (axial load, normal force, torque about z, friction power, wear spread)."""
    sb, cb = math.sin(beta), math.cos(beta)
    dr = (ro - ri) / Nr
    dt = 2.0 * math.pi / Nt
    Wz = Nn = Mz = Pw = 0.0
    pv_min, pv_max = float("inf"), 0.0
    # pressure law up to its constant: up -> 1; uw -> 1/r; constant fixed by the load from this grid
    raw = []
    for i in range(Nr):
        r = ri + (i + 0.5) * dr
        slant = dr / sb                     # facet length along the face
        area = r * dt * slant               # facet area (midpoint in r)
        shape = 1.0 if assumption == "up" else 1.0 / r
        raw.append((r, area, shape))
    # axial component of a facet's normal force: dN x sin(beta) (unit normal has z-part sin beta)
    axial_per_unit = sum(area * shape * sb for (r, area, shape) in raw) * Nt
    C = W / axial_per_unit
    for (r, area, shape) in raw:
        for j in range(Nt):
            t = (j + 0.5) * dt
            p = C * shape
            dN = p * area
            # unit normal of the face pointing into the shaft (up and inward for a cone)
            n = (-cb * math.cos(t), -cb * math.sin(t), sb)
            Wz += dN * n[2]
            Nn += dN
            # friction on the shaft opposes its motion: along -e_theta
            et = (-math.sin(t), math.cos(t), 0.0)
            f = (-mu * dN * et[0], -mu * dN * et[1], 0.0)
            pos = (r * math.cos(t), r * math.sin(t), 0.0)
            Mz += pos[0] * f[1] - pos[1] * f[0]     # z of pos x f (negative: against the turning)
            v = omega * r
            Pw += mu * dN * v
            pv = p * v
            pv_min, pv_max = min(pv_min, pv), max(pv_max, pv)
    return Wz, Nn, -Mz, Pw, (pv_max - pv_min) / pv_max if pv_max > 0 else 0.0


def b_torque(W, ri, ro, mu, beta, assumption, omega, N=400):
    """Richardson extrapolation of the facet sum on N and 2N rings (midpoint error ~ h^2)."""
    _, n1, m1, p1, _ = b_elements(W, ri, ro, mu, beta, assumption, N, 64, omega)
    wz, n2, m2, p2, s2 = b_elements(W, ri, ro, mu, beta, assumption, 2 * N, 64, omega)
    m = (4.0 * m2 - m1) / 3.0
    pw = (4.0 * p2 - p1) / 3.0
    nn = (4.0 * n2 - n1) / 3.0
    return wz, nn, m, pw, s2


# -------------------------------------------------------------------------------------- printing
def bearing(tag, W, ri, ro, mu, rpm, beta_deg=90.0, collars=1, allowed=None, quiet=False):
    beta = beta_deg * DEG
    omega = rpm * RPM
    A = a_bearing(W, ri, ro, mu, omega, beta)
    shape = "flat" if beta_deg == 90.0 else "cone, half-angle %s deg" % F(beta_deg)
    kind = ("solid" if ri == 0.0 else "ring") + (" flat" if beta_deg == 90.0 else " conical")
    P("  [%s] %s (%s): W=%s N, mu=%s, ri=%s mm, ro=%s mm, %s rev/min (%s rad/s)%s"
      % (tag, kind, shape, F(W), F(mu), F(ri * 1e3), F(ro * 1e3), F(rpm), F(omega),
         "" if collars == 1 else ", %d collars" % collars))
    if beta_deg != 90.0:
        P("      total normal force W/sin(beta) = %s N; face width along the cone %s mm"
          % (F(A["N"]), F(A["width"] * 1e3)))
    for asn, name in (("up", "uniform pressure"), ("uw", "uniform wear")):
        a = A[asn]
        if mu > 0.0:
            wz, nn, mb, pb, spread = b_torque(W, ri, ro, mu, beta, asn, omega if omega > 0 else 1.0)
            agree("friction torque: closed form (A) / 3D facet sum (B)", tag + " " + name, a["M"], mb)
            if asn == "up" and ri < ro:
                ROWS.append(("uniform-pressure radius: factored form / difference-of-cubes form", tag,
                             abs(a["Rf"] - a_radius_difference_form(ri, ro)) / a["Rf"]))
            agree("axial load recovered from the pressure: given (A) / facet sum (B)", tag + " " + name, W, wz)
            agree("total normal force: W/sin(beta) (A) / facet sum (B)", tag + " " + name, A["N"], nn)
            if omega > 0:
                agree("power lost: M omega (A) / sum of mu dN v (C)", tag + " " + name, a["P"], pb)
            mc = pb / (omega if omega > 0 else 1.0)
            agree("friction torque: closed form (A) / power over omega (C)", tag + " " + name, a["M"], mc)
            if asn == "uw":
                ROWS.append(("uniform wear: spread of p x v over the facets (should be 0)", tag, spread))
        line = ("      %s: friction radius %s mm; effective radius %s mm; torque %s N.m; power lost %s W"
                % (name, F(a["Rf"] * 1e3), F(a["Reff"] * 1e3), F(a["M"]), F(a["P"])))
        P(line)
        if asn == "up":
            p = a_pressure(W, ri, ro, "up", ri, collars)
            P("          pressure %s MPa everywhere%s" % (F(p / 1e6), "" if collars == 1 else " (per collar)"))
        else:
            pin = a_pressure(W, ri, ro, "uw", ri, collars)
            pout = a_pressure(W, ri, ro, "uw", ro, collars)
            P("          pressure %s at the inner edge, %s MPa at the outer edge; p x r = %s N/m"
              % ("without limit (unbounded)" if pin is None else F(pin / 1e6) + " MPa", F(pout / 1e6),
                 F(W / collars / (2.0 * math.pi * (ro - ri)))))
    if A["ratio"] is not None:
        P("      uniform pressure / uniform wear torque = %s (%s %% more)" % (F(A["ratio"]), F(100 * (A["ratio"] - 1))))
    if allowed is not None:
        area = math.pi * (ro ** 2 - ri ** 2)
        per = allowed * area
        need = W / per
        n = math.ceil(need - 1e-12)
        P("      sizing at %s MPa (uniform pressure): area of one collar %s mm2; one collar may carry %s N; "
          "collars needed %s -> %d; pressure with %d: %s MPa"
          % (F(allowed / 1e6), F(area * 1e6), F(per), F(need), n, n, F(W / (n * area) / 1e6)))
        A["n"], A["need"], A["area"], A["per"] = n, need, area, per
    return A


def ring_shares(tag, W, ri, ro, mu, radii):
    """Load and torque carried per millimetre of radius at r (the query of the model)."""
    C = W / (2.0 * math.pi * (ro - ri))
    pu = W / (math.pi * (ro ** 2 - ri ** 2))
    for r in radii:
        dWu = pu * 2.0 * math.pi * r * 1e-3
        dWw = C * 2.0 * math.pi * 1e-3
        P("    [%s] ring at %s mm, 1 mm wide: uniform pressure carries %s N, torque %s N.m; "
          "uniform wear carries %s N, torque %s N.m"
          % (tag, F(r * 1e3), F(dWu), F(mu * dWu * r), F(dWw), F(mu * dWw * r)))


def one_pair(W, ri, ro, mu, beta_deg=90.0):
    """SSOT 2.7 candidate entry onePair: one pair of faces under the full load, no speed, collars or sizing."""
    A = a_bearing(W, ri, ro, mu, 0.0, beta_deg * DEG)
    out = {"normalForceN": A["N"], "torqueRatio": A["ratio"]}
    for asn in ("up", "uw"):
        out[asn] = {"frictionRadiusM": A[asn]["Rf"], "effectiveRadiusM": A[asn]["Reff"], "frictionTorqueNm": A[asn]["M"]}
    out["pressurePa"] = a_pressure(W, ri, ro, "up", ro)
    out["innerEdgePressurePa"] = a_pressure(W, ri, ro, "uw", ri)  # None: unbounded (solid face)
    out["outerEdgePressurePa"] = a_pressure(W, ri, ro, "uw", ro)
    return out


def step(label, pairs):
    """One line of section 10: 'label: name value; name value'."""
    P("    %s: %s" % (label, "; ".join("%s %s" % (k, F(x)) for k, x in pairs)))


def check_chapter(lines, rows):
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %3d prints %-10s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


def lesson_values():
    """Values that the lesson screens show and that no fixture entry holds (runtime wave 2): intermediate steps, the thin
    ring and the pressure strip of the Experiment, the sweep percentages and the values of the common slips. Returns
    (key, value, unit) in the units of the page: mm, MPa, N, N.m, W, rad/s, percent. Route A closed forms and the given data."""
    rows = []

    def add(key, value, unit):
        rows.append((key, value, unit))

    def mpa(W, ri, ro, asn, r, collars=1):
        return a_pressure(W, ri, ro, asn, r, collars) / 1e6

    def more(ri, ro):
        A = a_bearing(1000.0, ri, ro, 0.1, 0.0)
        return 100.0 * (A["up"]["M"] - A["uw"]["M"]) / A["uw"]["M"]

    def less(up, uw):
        return 100.0 * (up - uw) / up  # the common slip: divided by the larger torque

    pi = math.pi
    W, ri, ro, mu = 12000.0, 0.030, 0.060, 0.05
    pre = a_bearing(W, ri, ro, mu, 240.0 * RPM)
    rf = pre["up"]["Rf"]

    # Concepts and Experiment
    for mm in (30, 40, 45, 50, 60):
        add("strip.r%d.up" % mm, mpa(W, ri, ro, "up", mm / 1000.0), "MPa")
        add("strip.r%d.uw" % mm, mpa(W, ri, ro, "uw", mm / 1000.0), "MPa")
    add("strip.edgeRatio", mpa(W, ri, ro, "uw", ri) / mpa(W, ri, ro, "uw", ro), "1")
    add("strip.pxr", W / (2.0 * pi * (60.0 - 30.0)), "N/mm")
    add("ring.friction.radius", rf * 1000.0, "mm")
    for tag, r in (("r30", 0.030), ("r40", 0.040), ("friction", rf), ("r50", 0.050), ("r60", 0.060)):
        up = a_pressure(W, ri, ro, "up", r) * 2.0 * pi * r * 1e-3      # load on 1 mm of width, N
        uw = a_pressure(W, ri, ro, "uw", r) * 2.0 * pi * r * 1e-3
        add("ring.%s.upLoad" % tag, up, "N")
        add("ring.%s.upTorque" % tag, mu * up * r, "N.m")
        add("ring.%s.uwLoad" % tag, uw, "N")
        add("ring.%s.uwTorque" % tag, mu * uw * r, "N.m")
    add("preset.percentMore", more(ri, ro), "percent")
    add("preset.ratioSolid", a_bearing(W, 0.0, ro, mu, 0.0)["ratio"], "1")
    for k in range(0, 12):
        mm = 5 * k
        A = a_bearing(W, mm / 1000.0, ro, mu, 0.0)
        add("sweep.ri%d.up" % mm, A["up"]["M"], "N.m")
        add("sweep.ri%d.uw" % mm, A["uw"]["M"], "N.m")
        add("sweep.ri%d.percentMore" % mm, more(mm / 1000.0, ro), "percent")
        add("sweep.ri%d.radiusRatio" % mm, mm / 60.0, "1")
    add("solid.up", mpa(W, 0.0, ro, "up", ro), "MPa")
    add("solid.uwEdge", mpa(W, 0.0, ro, "uw", ro), "MPa")
    add("narrow.up", mpa(W, 0.055, ro, "up", ro), "MPa")
    add("narrow.uwInner", mpa(W, 0.055, ro, "uw", 0.055), "MPa")
    add("narrow.uwOuter", mpa(W, 0.055, ro, "uw", ro), "MPa")
    add("two.load", W / 2.0, "N")
    add("two.pressure", mpa(W, ri, ro, "up", ro, 2), "MPa")
    add("two.torqueEach", a_bearing(W / 2.0, ri, ro, mu, 0.0)["up"]["M"], "N.m")
    for deg in (60, 30):
        A = a_bearing(W, ri, ro, mu, 0.0, deg * DEG)
        add("cone%d.normal" % deg, A["N"], "N")
        add("cone%d.up" % deg, A["up"]["M"], "N.m")
        add("cone%d.uw" % deg, A["uw"]["M"], "N.m")
        add("cone%d.gain" % deg, 1.0 / math.sin(deg * DEG), "1")

    # Worked problems
    area = pi * (60.0 ** 2 - 30.0 ** 2)
    add("p001.area", area, "mm2")
    add("p001.cubes", 60.0 ** 3 - 30.0 ** 3, "mm3")
    add("p001.squares", 60.0 ** 2 - 30.0 ** 2, "mm2")
    add("p001.pxr", W / (2.0 * pi * 30.0), "N/mm")
    add("p001.rfUpM", rf, "m")
    add("p001.rfUwM", pre["uw"]["Rf"], "m")
    add("p001.omega", 240.0 * RPM, "rad/s")
    add("p001.oneCollar", 1.0 * area, "N")
    add("p001.quotient", W / (1.0 * area), "1")
    add("p001.each", W / 2.0, "N")

    p2 = a_bearing(20000.0, 0.0, 0.050, 0.06, 150.0 * RPM)
    add("p002.area", pi * 50.0 ** 2, "mm2")
    add("p002.pxr", 20000.0 / (2.0 * pi * 50.0), "N/mm")
    add("p002.rfUpM", p2["up"]["Rf"], "m")
    add("p002.rfUwM", p2["uw"]["Rf"], "m")
    add("p002.omega", 150.0 * RPM, "rad/s")
    add("p002.percentMore", more(0.0, 0.050), "percent")

    p3 = a_bearing(15000.0, 0.025, 0.050, 0.08, 200.0 * RPM, 60.0 * DEG)
    add("p003.sin", math.sin(60.0 * DEG), "1")
    add("p003.gain", 1.0 / math.sin(60.0 * DEG), "1")
    add("p003.rfUpM", p3["up"]["Rf"], "m")
    add("p003.rfUwM", p3["uw"]["Rf"], "m")
    add("p003.omega", 200.0 * RPM, "rad/s")
    add("p003.percentMore", more(0.025, 0.050), "percent")

    # Practice problem 1 (F03-P004)
    p4 = a_bearing(30000.0, 0.040, 0.070, 0.04, 120.0 * RPM)
    area = pi * (70.0 ** 2 - 40.0 ** 2)
    add("p004.area", area, "mm2")
    add("p004.oneCollar", 0.4 * area, "N")
    add("p004.quotient", 30000.0 / (0.4 * area), "1")
    add("p004.each", 30000.0 / 8.0, "N")
    add("p004.pressure", 30000.0 / 8.0 / area, "MPa")
    add("p004.rfUpMm", p4["up"]["Rf"] * 1000.0, "mm")
    add("p004.rfUpM", p4["up"]["Rf"], "m")
    add("p004.rfUwMm", p4["uw"]["Rf"] * 1000.0, "mm")
    add("p004.rfUwM", p4["uw"]["Rf"], "m")
    add("p004.omega", 120.0 * RPM, "rad/s")
    add("p004.pxr", 30000.0 / 8.0 / (2.0 * pi * 30.0), "N/mm")
    add("p004.pin", mpa(30000.0, 0.040, 0.070, "uw", 0.040, 8), "MPa")
    add("p004.pout", mpa(30000.0, 0.040, 0.070, "uw", 0.070, 8), "MPa")
    add("p004.slipSevenPressure", 30000.0 / 7.0 / area, "MPa")
    add("p004.slipOnePressure", 30000.0 / area, "MPa")
    for asn, name in (("up", "Up"), ("uw", "Uw")):
        add("p004.slipTimesEight%s" % name, 8.0 * p4[asn]["M"], "N.m")
        add("p004.slipOneCollar%s" % name, p4[asn]["M"] / 8.0, "N.m")
        add("p004.slipRevPerMin%s" % name, p4[asn]["M"] * 120.0, "W")
    add("p004.slipInnerOne", mpa(30000.0, 0.040, 0.070, "uw", 0.040), "MPa")
    add("p004.slipOuterOne", mpa(30000.0, 0.040, 0.070, "uw", 0.070), "MPa")

    # Practice problem 2 (F03-P005)
    p5 = a_bearing(9000.0, 0.045, 0.075, 0.05, 300.0 * RPM)
    add("p005.area", pi * (75.0 ** 2 - 45.0 ** 2), "mm2")
    add("p005.pxr", 9000.0 / (2.0 * pi * 30.0), "N/mm")
    add("p005.rfUpM", p5["up"]["Rf"], "m")
    add("p005.rfUwM", p5["uw"]["Rf"], "m")
    add("p005.omega", 300.0 * RPM, "rad/s")
    add("p005.torqueUpFine", p5["up"]["M"], "N.m")
    add("p005.difference", p5["up"]["M"] - p5["uw"]["M"], "N.m")
    add("p005.percentMore", more(0.045, 0.075), "percent")
    add("p005.slipHoleForgotten", 9000.0 / (pi * 75.0 ** 2), "MPa")
    add("p005.slipDoubledRadii", 9000.0 / (pi * (150.0 ** 2 - 90.0 ** 2)), "MPa")
    add("p005.slipOuterRadius", 0.05 * 9000.0 * 0.075, "N.m")
    add("p005.slipRevPerMinUp", p5["up"]["M"] * 300.0, "W")
    add("p005.slipRevPerMinUw", p5["uw"]["M"] * 300.0, "W")
    add("p005.slipLargerTorque", less(p5["up"]["M"], p5["uw"]["M"]), "percent")

    # Practice problem 3 (F03-P006)
    s45 = math.sin(45.0 * DEG)
    p6 = a_bearing(8000.0, 0.0, 0.040, 0.10, 120.0 * RPM, 45.0 * DEG)
    flat = a_bearing(8000.0, 0.0, 0.040, 0.10, 120.0 * RPM)
    add("p006.sin", s45, "1")
    add("p006.omega", 120.0 * RPM, "rad/s")
    add("p006.rfUpMm", p6["up"]["Rf"] * 1000.0, "mm")
    add("p006.rfUpM", p6["up"]["Rf"], "m")
    add("p006.rfUwMm", p6["uw"]["Rf"] * 1000.0, "mm")
    add("p006.rfUwM", p6["uw"]["Rf"], "m")
    add("p006.slipLoad", 8000.0, "N")
    add("p006.slipTimesSin", 8000.0 * s45, "N")
    for asn, name in (("up", "Up"), ("uw", "Uw")):
        add("p006.slipFlat%s" % name, flat[asn]["M"], "N.m")
        add("p006.slipTimesSin%s" % name, flat[asn]["M"] * s45, "N.m")
        add("p006.slipFlatPower%s" % name, flat[asn]["P"], "W")

    # Practice problem 4 (F03-P007)
    p7 = a_bearing(8000.0, 0.015, 0.025, 0.12, 0.0)
    add("p007.muW", 0.12 * 8000.0, "N")
    add("p007.cubes", 25.0 ** 3 - 15.0 ** 3, "mm3")
    add("p007.squares", 25.0 ** 2 - 15.0 ** 2, "mm2")
    add("p007.rfUpM", p7["up"]["Rf"], "m")
    add("p007.rfUwM", p7["uw"]["Rf"], "m")
    add("p007.percentMore", more(0.015, 0.025), "percent")
    add("p007.slipLargerTorque", less(p7["up"]["M"], p7["uw"]["M"]), "percent")

    # Assessment
    add("p101.pxr", 16000.0 / (2.0 * pi * 40.0), "N/mm")
    add("p101.slipDoubledRadii", 16000.0 / (pi * (160.0 ** 2 - 80.0 ** 2)), "MPa")

    add("p102.pxr", 10000.0 / (2.0 * pi * 50.0), "N/mm")
    add("p102.perMm", 10000.0 / 50.0, "N")
    add("p102.uniformPressure", 10000.0 / (pi * 50.0 ** 2), "MPa")
    add("p102.slipNoTwo", 10000.0 / (pi * 50.0) / 10.0, "MPa")
    add("p102.slipAreaShare", 10000.0 * (10.0 / 50.0) ** 2, "N")
    add("p102.slipWholeLoad", 10000.0, "N")

    q3 = a_bearing(18000.0, 0.035, 0.065, 0.06, 360.0 * RPM)
    add("p103.omega", 360.0 * RPM, "rad/s")
    add("p103.powerW", q3["uw"]["P"], "W")
    add("p103.eachLoad", 18000.0 / 3.0, "N")
    add("p103.eachTorque", a_bearing(6000.0, 0.035, 0.065, 0.06, 0.0)["uw"]["M"], "N.m")
    add("p103.slipUniformPressure", q3["up"]["M"], "N.m")
    add("p103.slipDoubledRadii", a_bearing(18000.0, 0.070, 0.130, 0.06, 0.0)["uw"]["M"], "N.m")
    add("p103.slipRevPerMin", q3["uw"]["M"] * 360.0 / 1000.0, "kW")
    add("p103.slipPressurePower", q3["up"]["P"] / 1000.0, "kW")
    add("p103.slipDoubledPower", a_bearing(18000.0, 0.070, 0.130, 0.06, 360.0 * RPM)["uw"]["P"] / 1000.0, "kW")
    add("p103.slipWholeLoadEach", 3.0 * q3["uw"]["M"], "N.m")

    q4 = a_bearing(10000.0, 0.030, 0.060, 0.07, 180.0 * RPM, 75.0 * DEG)
    f4 = a_bearing(10000.0, 0.030, 0.060, 0.07, 180.0 * RPM)
    add("p104.sin", math.sin(75.0 * DEG), "1")
    add("p104.rfUpM", q4["up"]["Rf"], "m")
    add("p104.omega", 180.0 * RPM, "rad/s")
    add("p104.torqueFine", q4["up"]["M"], "N.m")
    add("p104.slipFlat", f4["up"]["M"], "N.m")
    add("p104.slipWear", q4["uw"]["M"], "N.m")
    add("p104.slipTimesSin", f4["up"]["M"] * math.sin(75.0 * DEG), "N.m")
    add("p104.slipCosine", f4["up"]["M"] / math.cos(75.0 * DEG), "N.m")
    add("p104.slipFlatWear", f4["uw"]["M"], "N.m")
    add("p104.slipFlatPower", f4["up"]["P"], "W")
    add("p104.slipWearPower", q4["uw"]["P"], "W")
    add("p104.slipRevPerMin", q4["up"]["M"] * 180.0, "W")

    for mm in (12, 32, 44):
        A = a_bearing(12000.0, mm / 1000.0, 0.080, 0.05, 0.0)
        add("p105.ri%d.radiusRatio" % mm, mm / 80.0, "1")
        add("p105.ri%d.percentMore" % mm, more(mm / 1000.0, 0.080), "percent")
        add("p105.ri%d.slipLargerTorque" % mm, less(A["up"]["M"], A["uw"]["M"]), "percent")

    q6 = a_bearing(5000.0, 0.020, 0.100, 0.1, 0.0)
    add("p106.rfUwMm", q6["uw"]["Rf"] * 1000.0, "mm")
    add("p106.rfUwM", q6["uw"]["Rf"], "m")
    add("p106.pxr", 5000.0 / (2.0 * pi * 80.0), "N/mm")
    add("p106.pin", mpa(5000.0, 0.020, 0.100, "uw", 0.020), "MPa")
    add("p106.slipOuter", mpa(5000.0, 0.020, 0.100, "uw", 0.100), "MPa")
    add("p106.slipUniform", mpa(5000.0, 0.020, 0.100, "up", 0.020), "MPa")
    add("p106.percentMore", more(0.020, 0.100), "percent")
    return rows


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F03 Pivot and collar bearings: topic-local reference numbers. Ideal pressure assumptions, not measurements.")
    P("SI unless a unit is printed; mm, MPa, degrees and rev/min printed as stated. Full precision is %.15g.")
    P("Both assumptions are always shown: uniform pressure (new faces) and uniform wear (run-in faces).")

    head("1. PRESET COLLAR (chapter plan 6.3 heading 6): W 12 kN, radii 30 and 60 mm, mu 0.05, 240 rev/min")
    pre = bearing("preset collar", 12000.0, 0.030, 0.060, 0.05, 240.0)
    sol = bearing("preset, solid pivot 0 to 60 mm", 12000.0, 0.0, 0.060, 0.05, 240.0)
    nar = bearing("preset, narrow ring 55 to 60 mm", 12000.0, 0.055, 0.060, 0.05, 240.0)

    head("2. EXPERIMENT (SSOT 3.3)")
    P("  A001 See the pressure: preset collar -> section 1; inner to outer pressure ratio under uniform wear = ro/ri = 2")
    P("  A002 Where does the torque come from? preset collar, a ring 1 mm wide at radius r")
    ring_shares("A002", 12000.0, 0.030, 0.060, 0.05, (0.030, 0.040, 0.0466666666666667, 0.050, 0.060))
    P("  A003 Change the hole: preset, outer radius 60 mm, inner radius 0 to 55 mm in 5 mm steps")
    sweep = []
    for k in range(0, 12):
        ri = 0.005 * k
        A = a_bearing(12000.0, ri, 0.060, 0.05, 240.0 * RPM)
        sweep.append(A["ratio"])
        pin = a_pressure(12000.0, ri, 0.060, "uw", ri)
        P("    ri %4.1f mm: friction radius %s / %s mm; torque %s / %s N.m; up/uw %s (%s %% more); wear inner pressure %s"
          % (ri * 1e3, F(A["up"]["Rf"] * 1e3), F(A["uw"]["Rf"] * 1e3), F(A["up"]["M"]), F(A["uw"]["M"]),
             F(A["ratio"]), F(100 * (A["ratio"] - 1)), "unbounded" if pin is None else F(pin / 1e6) + " MPa"))
    assert all(sweep[i] > sweep[i + 1] for i in range(len(sweep) - 1))
    P("    the ratio falls at every step: yes")
    P("  A003 More, the same ring as a cone (half-angle 60 deg and 30 deg)")
    c60 = bearing("preset collar as a cone 60 deg", 12000.0, 0.030, 0.060, 0.05, 240.0, beta_deg=60.0)
    c30 = bearing("preset collar as a cone 30 deg", 12000.0, 0.030, 0.060, 0.05, 240.0, beta_deg=30.0)

    head("3. SOLVED PROBLEMS (SSOT 3.4)")
    P("  F03-P001 (worked; plan F03-W1): the preset collar -> section 1; part (c) sizing at 1.0 MPa")
    p1 = bearing("P001 sizing", 12000.0, 0.030, 0.060, 0.05, 240.0, allowed=1.0e6)
    P("  F03-P002 (worked; plan F03-W2): solid flat pivot under a 100 mm shaft")
    p2 = bearing("P002", 20000.0, 0.0, 0.050, 0.06, 150.0)
    P("  F03-P003 (worked, new): truncated conical pivot, radii 25 and 50 mm, half-angle 60 deg")
    p3 = bearing("P003", 15000.0, 0.025, 0.050, 0.08, 200.0, beta_deg=60.0)
    p3f = bearing("P003 as a flat collar", 15000.0, 0.025, 0.050, 0.08, 200.0)
    P("  F03-P004 (practice; plan F03-P1): multi-collar thrust bearing, pressure not above 0.4 MPa")
    p4 = bearing("P004", 30000.0, 0.040, 0.070, 0.04, 120.0, allowed=0.4e6)
    p4c = bearing("P004 with 8 collars", 30000.0, 0.040, 0.070, 0.04, 120.0, collars=8)
    P("  F03-P005 (practice; plan F03-P2)")
    p5 = bearing("P005", 9000.0, 0.045, 0.075, 0.05, 300.0)
    P("  F03-P006 (practice, new): solid conical pivot, half-angle 45 deg")
    p6 = bearing("P006", 8000.0, 0.0, 0.040, 0.10, 120.0, beta_deg=45.0)
    P("  F03-P007 (practice, new): the collar of the F02 screw jack as a ring 15 to 25 mm (not turning: power 0)")
    p7 = bearing("P007", 8000.0, 0.015, 0.025, 0.12, 0.0)

    head("4. ASSESSMENT ITEMS (SSOT 3.5) and the values of the common slips")
    P("  F03-P101: collar 40 to 80 mm, 16 kN: pressures")
    q1 = bearing("P101", 16000.0, 0.040, 0.080, 0.05, 0.0)
    P("    slips: diameters used for radii in the area -> %s MPa; uniform wear inner and outer swapped"
      % F(16000.0 / (math.pi * (0.16 ** 2 - 0.08 ** 2)) / 1e6))
    P("  F03-P102: solid pivot 50 mm, 10 kN, uniform wear: pressure at the centre and at 10 mm; load inside 10 mm")
    C102 = 10000.0 / (2.0 * math.pi * 0.050)
    P("    p x r = %s N/m; centre: unbounded; at 10 mm %s MPa; at 50 mm %s MPa; load inside 10 mm %s N (%s of W)"
      % (F(C102), F(C102 / 0.010 / 1e6), F(C102 / 0.050 / 1e6), F(2 * math.pi * C102 * 0.010), F(0.010 / 0.050)))
    disc = b_elements(10000.0, 0.0, 0.050, 0.1, math.pi / 2, "uw", 5000, 8, 1.0)
    P("    slip: uniform pressure instead -> %s MPa everywhere, load inside 10 mm %s N"
      % (F(10000.0 / (math.pi * 0.05 ** 2) / 1e6), F(10000.0 * (0.010 / 0.050) ** 2)))
    P("  F03-P103: collar 35 to 65 mm, 18 kN, mu 0.06, 360 rev/min, uniform wear")
    q3 = bearing("P103", 18000.0, 0.035, 0.065, 0.06, 360.0)
    P("    slips: rev/min used as rad/s -> power %s W; diameter used for radius -> torque %s N.m"
      % (F(q3["uw"]["M"] * 360.0), F(2 * q3["uw"]["M"])))
    P("  F03-P104: truncated cone, radii 30 and 60 mm, half-angle 75 deg, 10 kN, mu 0.07, 180 rev/min, uniform pressure")
    q4 = bearing("P104", 10000.0, 0.030, 0.060, 0.07, 180.0, beta_deg=75.0)
    P("    slips: sin(beta) left out -> torque %s N.m; multiplied by sin(beta) -> %s N.m; cos(beta) used -> %s N.m"
      % (F(q4["up"]["M"] * math.sin(75 * DEG)), F(q4["up"]["M"] * math.sin(75 * DEG) ** 2),
         F(q4["up"]["M"] * math.sin(75 * DEG) / math.cos(75 * DEG))))
    P("  F03-P105: three rings of outer radius 60 mm (inner 0, 30, 50 mm), W 12 kN, mu 0.05")
    for ri in (0.0, 0.030, 0.050):
        A = a_bearing(12000.0, ri, 0.060, 0.05, 0.0)
        P("    ri %s mm: uniform pressure %s N.m, uniform wear %s N.m, %s %% more" %
          (F(ri * 1e3), F(A["up"]["M"]), F(A["uw"]["M"]), F(100 * (A["ratio"] - 1))))
    P("  F03-P106: worn collar 20 to 100 mm, 5 kN, mu 0.1")
    q6 = bearing("P106", 5000.0, 0.020, 0.100, 0.10, 0.0)

    head("5. BOUNDARY AND PROPERTY CASES (SSOT 2.6, 5.1)")
    P("  F03-F0 starter hand-check: ri 0.02 m, ro 0.04 m, W 1000 N, mu 0.1")
    f0 = bearing("F0", 1000.0, 0.020, 0.040, 0.10, 0.0)
    P("    uniform wear %.6f N.m (starter 3), uniform pressure %.6f N.m (starter 3.111111)" % (f0["uw"]["M"], f0["up"]["M"]))
    P("  Very narrow ring: ri = ro - 1e-6 (ro 60 mm)")
    vn = bearing("very narrow", 12000.0, 0.060 - 1e-6, 0.060, 0.05, 240.0)
    P("    both friction radii tend to ro = 60 mm; the ratio tends to 1")
    P("  Smooth faces: mu = 0, preset collar")
    z = a_bearing(12000.0, 0.030, 0.060, 0.0, 240.0 * RPM)
    P("    torque %s and %s N.m; power %s and %s W; friction radii %s and %s mm (still defined)"
      % (F(z["up"]["M"]), F(z["uw"]["M"]), F(z["up"]["P"]), F(z["uw"]["P"]), F(z["up"]["Rf"] * 1e3), F(z["uw"]["Rf"] * 1e3)))
    P("  Shaft still: omega = 0, preset collar: torque as in section 1 (the torque to start it turning), power 0")
    P("  Cone at 90 deg equals the flat face; cone at the smallest allowed half-angle, 10 deg")
    c90 = a_bearing(12000.0, 0.030, 0.060, 0.05, 240.0 * RPM, 90.0 * DEG)
    agree("cone at 90 deg / flat face, torque", "preset", c90["up"]["M"], pre["up"]["M"])
    c10 = bearing("preset collar as a cone 10 deg", 12000.0, 0.030, 0.060, 0.05, 240.0, beta_deg=10.0)
    P("  Solid face under uniform wear: pressure near the centre (query) and the load it carries")
    C = 12000.0 / (2.0 * math.pi * 0.060)
    for r in (1e-3, 1e-6, 1e-9):
        P("    r = %s m: pressure %s MPa; load per mm of radius %s N (the same at every radius)"
          % (F(r), F(C / r / 1e6), F(2.0 * math.pi * C * 1e-3)))
    P("  Property: uniform pressure never gives less torque than uniform wear; for a solid face the ratio is 4/3")
    worst = float("inf")
    for i in range(0, 1000):
        k = i / 1000.0
        ratio = a_radius(k, 1.0, "up") / a_radius(k, 1.0, "uw")
        worst = min(worst, ratio)
    P("    sweep ri/ro from 0 to 0.999: smallest ratio %s (> 1); solid ratio %s; 4/3 = %s"
      % (F(worst), F(a_radius(0.0, 1.0, "up") / a_radius(0.0, 1.0, "uw")), F(4.0 / 3.0)))
    P("    closed form of the ratio: 4 (1 + k + k^2) / (3 (1 + k)^2) with k = ri/ro; at k = 0.5: %s" %
      F(4.0 * (1 + 0.5 + 0.25) / (3.0 * 1.5 ** 2)))
    P("  Property: torque and power scale with W; radii and the ratio do not (preset collar at 2 W)")
    d = a_bearing(24000.0, 0.030, 0.060, 0.05, 240.0 * RPM)
    P("    2 W: torques %s and %s N.m; ratio %s" % (F(d["up"]["M"]), F(d["uw"]["M"]), F(d["ratio"])))
    P("  F02's collar: friction radius 20 mm is the uniform-wear radius of a 15 to 25 mm ring -> section 3 P007")

    head("6. QUERIES OF THE PRESSURE STRIP (SSOT 2.8): preset collar, 100 intervals from ri to ro")
    for r in (0.030, 0.0303, 0.045, 0.060):
        pu, pwr = a_pressure(12000.0, 0.03, 0.06, "up", r), a_pressure(12000.0, 0.03, 0.06, "uw", r)
        P("    r=%s m: uniform pressure %s Pa, load per metre %s N/m, torque per metre %s N; "
          "uniform wear %s Pa, load per metre %s N/m, torque per metre %s N"
          % (F(r), F(pu), F(pu * 2 * math.pi * r), F(0.05 * pu * 2 * math.pi * r * r),
             F(pwr), F(pwr * 2 * math.pi * r), F(0.05 * pwr * 2 * math.pi * r * r)))
    P("    grid step (ro - ri)/100 = %s m; query outside [ri, ro] -> unsupported" % F(0.0003))
    P("  solid pivot 0 to 60 mm: query at r = 0 -> uniform pressure %s Pa; uniform wear: singular (unbounded)"
      % F(a_pressure(12000.0, 0.0, 0.06, "up", 0.0)))

    head("7. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the larger value)")
    worst = {}
    for q, case, dd in ROWS:
        if q not in worst or dd > worst[q][0]:
            worst[q] = (dd, case)
    for q, (dd, case) in worst.items():
        P("    %.2e  %s  [worst at: %s]" % (dd, q, case))

    head("8. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH05-friction-drives/reference/ch05_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference",
                        "ch05_reference_output.txt")
    with open(path, encoding="utf-8") as fh:
        lines = fh.read().split("\n")

    def pr(W, ri, ro):
        return W / (math.pi * (ro ** 2 - ri ** 2)) / 1e6

    def pw(W, ri, ro, r):
        return W / (2 * math.pi * (ro - ri)) / r / 1e6
    rows = [(78, "%.4f", 240.0 * RPM)]
    for ln, A, W, ri, ro in ((79, pre, 12000.0, 0.03, 0.06), (83, sol, 12000.0, 0.0, 0.06), (87, nar, 12000.0, 0.055, 0.06),
                             (92, p2, 20000.0, 0.0, 0.05), (97, p4, 30000.0, 0.04, 0.07), (101, p5, 9000.0, 0.045, 0.075)):
        rows += [(ln, "%.4f", A["up"]["Rf"] * 1e3), (ln, "%.4f", A["up"]["M"]), (ln, "%.2f", A["up"]["P"])]
        rows += [(ln + 1, "%.4f", A["uw"]["Rf"] * 1e3), (ln + 1, "%.4f", A["uw"]["M"]), (ln + 1, "%.2f", A["uw"]["P"])]
        k = 8.0 if ln == 97 else 1.0
        rows += [(ln + 1, "%.4f", pw(W, ri, ro, ro) / k)]
        if ri > 0:
            rows += [(ln + 1, "%.4f", pw(W, ri, ro, ri) / k)]
        if ln != 97:
            rows += [(ln, "%.4f", pr(W, ri, ro))]
        else:
            rows += [(ln, "%.4f", pr(W, ri, ro) / 8.0)]
        if ln in (79, 83, 87, 92, 97, 101):
            rows += [(ln + 2, "%.3f", 100 * (A["ratio"] - 1)), (ln + 2, "%.5f", A["ratio"])]
    rows += [(95, "%.2f", p4["area"] * 1e6), (95, "%.1f", p4["per"]), (95, "%.3f", p4["need"]),
             (95, "%.4f", 30000.0 / (8 * p4["area"]) / 1e6), (91, "%.4f", 150.0 * RPM), (100, "%.4f", 300.0 * RPM),
             (96, "%.4f", 120.0 * RPM), (105, "%.6f", f0["uw"]["M"]), (105, "%.6f", f0["up"]["M"]),
             (106, "%.6f", f0["uw"]["M"])]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values print the same digits in the chapter output" % (len(rows) - bad, len(rows)))
    head("9. CONTRACT WITH F04 (SSOT 2.7): the entry onePair, one pair of faces under the full force")
    for label, args in (("F04 preset flat pair: W 3200 N, ri 80 mm, ro 120 mm, mu 0.3", (3200.0, 0.080, 0.120, 0.3)),
                        ("the same radii, solid disc ri = 0", (3200.0, 0.0, 0.120, 0.3)),
                        ("the same ring as a cone, half-angle 20 deg", (3200.0, 0.080, 0.120, 0.3, 20.0))):
        o = one_pair(*args)
        P("  %s" % label)
        P("    normal force %s N; uniform pressure / uniform wear torque %s" % (F(o["normalForceN"]), F(o["torqueRatio"])))
        for asn, name in (("up", "uniform pressure"), ("uw", "uniform wear")):
            a = o[asn]
            P("    %s: friction radius %s mm; effective radius %s mm; torque %s N.m"
              % (name, F(a["frictionRadiusM"] * 1e3), F(a["effectiveRadiusM"] * 1e3), F(a["frictionTorqueNm"])))
        P("    pressure under uniform pressure %s MPa; uniform wear inner edge %s, outer edge %s MPa"
          % (F(o["pressurePa"] / 1e6),
             "without limit (singular)" if o["innerEdgePressurePa"] is None else F(o["innerEdgePressurePa"] / 1e6) + " MPa",
             F(o["outerEdgePressurePa"] / 1e6)))

    head("10. INTERMEDIATE STEPS OF THE LESSON AND THE VALUES OF THE COMMON SLIPS (draft/content.md)")
    s60, c60d = math.sin(60 * DEG), math.cos(60 * DEG)
    disc = lambda W, ri, ro: W / (math.pi * (ro ** 2 - ri ** 2)) / 1e6
    wear = lambda W, ri, ro, r: W / (2 * math.pi * (ro - ri)) / r / 1e6
    P("  Concepts and Experiment")
    for r in (0.030, 0.040, 0.045, 0.050, 0.060):
        step("pressure strip of the preset at r = %s mm" % F(r * 1e3),
             [("uniform pressure MPa", disc(12000, 0.03, 0.06)), ("uniform wear MPa", wear(12000, 0.03, 0.06, r))])
    step("preset with 2 collars, one collar", [("load N", 6000.0), ("torque up N.m", 0.05 * 6000 * pre["up"]["Rf"]),
                                              ("torque uw N.m", 0.05 * 6000 * pre["uw"]["Rf"]),
                                              ("pressure up MPa", disc(6000, 0.03, 0.06))])
    step("thin ring of the preset, 1 mm wide, area mm2", [("at 30 mm", 2 * math.pi * 30), ("at 60 mm", 2 * math.pi * 60)])
    step("cone gain 1/sin(beta)", [("60 deg", 1 / s60), ("30 deg", 1 / math.sin(30 * DEG))])
    P("  F03-P001")
    step("P001 steps", [("area mm2", p1["area"] * 1e6), ("ro3 - ri3 mm3", 60.0 ** 3 - 30.0 ** 3),
                        ("ro2 - ri2 mm2", 60.0 ** 2 - 30.0 ** 2), ("quotient mm", (60.0 ** 3 - 30.0 ** 3) / (60.0 ** 2 - 30.0 ** 2)),
                        ("omega rad/s", 240 * RPM)])
    step("P001 slips", [("diameters in the area MPa", disc(12000, 0.06, 0.12)), ("hole forgotten MPa", disc(12000, 0.0, 0.06)),
                        ("outer radius used for R_f N.m", 0.05 * 12000 * 0.06),
                        ("rev/min as rad/s up W", pre["up"]["M"] * 240), ("rev/min as rad/s uw W", pre["uw"]["M"] * 240),
                        ("2 pi left out up W", pre["up"]["M"] * 240 / 60), ("2 pi left out uw W", pre["uw"]["M"] * 240 / 60),
                        ("percent of the larger torque", 100 * (pre["up"]["M"] - pre["uw"]["M"]) / pre["up"]["M"])])
    P("  F03-P002")
    step("P002 slips", [("diameter as radius MPa", disc(20000, 0.0, 0.1)), ("diameter as radius R_up mm", 2 * 100 / 3.0),
                        ("diameter as radius M_up N.m", 2 * p2["up"]["M"]), ("diameter as radius M_uw N.m", 2 * p2["uw"]["M"]),
                        ("rev/min as rad/s up W", p2["up"]["M"] * 150), ("rev/min as rad/s uw W", p2["uw"]["M"] * 150),
                        ("percent of the larger torque", 100 * (p2["up"]["M"] - p2["uw"]["M"]) / p2["up"]["M"])])
    step("P002 steps", [("omega rad/s", 150 * RPM), ("face area mm2", math.pi * 50.0 ** 2)])
    P("  F03-P003")
    step("P003 steps", [("sin 60", s60), ("gain 1/sin 60", 1 / s60), ("omega rad/s", 200 * RPM)])
    step("P003 slips", [("N = W sin(beta) N", 15000 * s60), ("N = W/cos(beta) N", 15000 / c60d),
                        ("M_up times sin N.m", p3f["up"]["M"] * s60), ("M_uw times sin N.m", p3f["uw"]["M"] * s60),
                        ("M_up over cos N.m", p3f["up"]["M"] / c60d), ("M_uw over cos N.m", p3f["uw"]["M"] / c60d),
                        ("rev/min as rad/s up W", p3["up"]["M"] * 200), ("rev/min as rad/s uw W", p3["uw"]["M"] * 200)])
    P("  F03-P004")
    step("P004 slips", [("pressure with 7 collars MPa", disc(30000, 0.04, 0.07) / 7),
                        ("M_up times 8 N.m", 8 * p4["up"]["M"]), ("M_up of one collar N.m", p4["up"]["M"] / 8),
                        ("M_uw times 8 N.m", 8 * p4["uw"]["M"]), ("M_uw of one collar N.m", p4["uw"]["M"] / 8),
                        ("rev/min as rad/s up W", p4["up"]["M"] * 120), ("rev/min as rad/s uw W", p4["uw"]["M"] * 120)])
    step("P004 steps", [("omega rad/s", 120 * RPM), ("load on one of 8 collars N", 30000 / 8.0)])
    P("  F03-P005")
    step("P005 slips", [("hole forgotten MPa", disc(9000, 0.0, 0.075)), ("diameters in the area MPa", disc(9000, 0.09, 0.15)),
                        ("outer radius used for R_f N.m", 0.05 * 9000 * 0.075),
                        ("rev/min as rad/s up W", p5["up"]["M"] * 300), ("rev/min as rad/s uw W", p5["uw"]["M"] * 300),
                        ("percent of the larger torque", 100 * (p5["up"]["M"] - p5["uw"]["M"]) / p5["up"]["M"])])
    step("P005 steps", [("area mm2", math.pi * (75.0 ** 2 - 45.0 ** 2)), ("omega rad/s", 300 * RPM)])
    P("  F03-P006")
    s45 = math.sin(45 * DEG)
    flat6 = a_bearing(8000.0, 0.0, 0.040, 0.10, 120 * RPM)
    step("P006 steps", [("sin 45", s45), ("omega rad/s", 120 * RPM)])
    step("P006 slips", [("N = W sin(beta) N", 8000 * s45),
                        ("flat M_up N.m", flat6["up"]["M"]), ("flat M_uw N.m", flat6["uw"]["M"]),
                        ("M_up times sin N.m", flat6["up"]["M"] * s45), ("M_uw times sin N.m", flat6["uw"]["M"] * s45),
                        ("flat power up W", flat6["up"]["P"]), ("flat power uw W", flat6["uw"]["P"])])
    P("  F03-P007")
    step("P007 slips", [("percent of the larger torque", 100 * (p7["up"]["M"] - p7["uw"]["M"]) / p7["up"]["M"])])
    step("P007 steps", [("mu W N", 0.12 * 8000), ("ro3 - ri3 mm3", 25.0 ** 3 - 15.0 ** 3), ("ro2 - ri2 mm2", 25.0 ** 2 - 15.0 ** 2)])
    P("  F03-P101 and F03-P102")
    step("P101 steps", [("area mm2", math.pi * (80.0 ** 2 - 40.0 ** 2)), ("p x r N/m", 16000 / (2 * math.pi * 0.04))])
    step("P102 slips", [("factor 2 left out, pressure at 10 mm MPa", 10000 / (math.pi * 0.05) / 0.010 / 1e6),
                        ("uniform pressure MPa", disc(10000, 0.0, 0.05)), ("whole load N", 10000.0)])
    step("P102 load per radius", [("N per mm", 10000 / 0.050 / 1000.0)])
    P("  F03-P103 and F03-P104")
    step("P103 slips", [("uniform pressure power W", q3["up"]["P"]), ("diameters for radii power W", 2 * q3["uw"]["P"])])
    step("P104 steps", [("sin 75", math.sin(75 * DEG)), ("omega rad/s", 180 * RPM)])
    flat104 = a_bearing(10000.0, 0.030, 0.060, 0.07, 180 * RPM)
    step("P104 slips", [("flat power up W", flat104["up"]["P"]), ("cone uniform wear power W", q4["uw"]["P"]),
                        ("rev/min as rad/s power W", q4["up"]["M"] * 180)])
    P("  F03-P105 and F03-P106")
    for ri in (0.0, 0.030, 0.050):
        A = a_bearing(12000.0, ri, 0.060, 0.05, 0.0)
        step("P105 ri %s mm, k" % F(ri * 1e3), [("ri/ro", ri / 0.060),
             ("percent of the larger torque", 100 * (A["up"]["M"] - A["uw"]["M"]) / A["up"]["M"])])
    step("P106 slips", [("percent of the larger torque", 100 * (q6["up"]["M"] - q6["uw"]["M"]) / q6["up"]["M"])])

    head("11. ADDED BY THE AUDIT REPAIR OF 24 DECEMBER 2026 (the lines above are unchanged)")
    P("  F03-P105, new data. It replaces the three bearings of section 4 and of the P105 lines of section 10.")
    for ri in (0.012, 0.032, 0.044):
        A = bearing("P105 ri %s mm" % F(ri * 1e3), 12000.0, ri, 0.080, 0.05, 0.0)
        up, uw = A["up"]["M"], A["uw"]["M"]
        step("P105 ri %s mm, ro 80 mm" % F(ri * 1e3), [("ri/ro", ri / 0.080), ("percent more than uniform wear", 100 * (up - uw) / uw),
             ("percent of the larger torque", 100 * (up - uw) / up)])
    P("  F03-P103, the part with three collars sharing the same load")
    t = bearing("P103 with 3 collars", 18000.0, 0.035, 0.065, 0.06, 360.0, collars=3)
    step("P103 three collars", [("total torque uw N.m", t["uw"]["M"]), ("one collar torque uw N.m", t["uw"]["M"] / 3),
                                ("slip, each collar taking the whole load N.m", 3 * t["uw"]["M"])])
    step("P104 slip", [("uniform wear without sin(beta) N.m", flat104["uw"]["M"]),
                       ("its power W", flat104["uw"]["M"] * 180 * RPM)])
    P("  F03-P005 and F03-P007: percent more than uniform wear, printed to two decimals in the lesson")
    step("percent", [("P005", 100 * (p5["ratio"] - 1)), ("P007", 100 * (p7["ratio"] - 1))])
    P("  Pressure times radius in N/mm (load in N, radii in mm)")
    step("p x r N/mm", [("preset", 12000 / (2 * math.pi * 30.0)), ("P002", 20000 / (2 * math.pi * 50.0)),
                        ("P004, one of 8 collars", 3750 / (2 * math.pi * 30.0)), ("P005", 9000 / (2 * math.pi * 30.0)),
                        ("P101", 16000 / (2 * math.pi * 40.0)), ("P102", 10000 / (2 * math.pi * 50.0)),
                        ("P106", 5000 / (2 * math.pi * 80.0))])
    P("  F03-F25: the preset collar at rest")
    bearing("preset collar at rest", 12000.0, 0.030, 0.060, 0.05, 0.0)
    P("  F03-F26: the preset collar as a cone of half-angle 90 deg, which is the flat face")
    flat90 = bearing("preset collar, half-angle 90 deg", 12000.0, 0.030, 0.060, 0.05, 240.0)
    P("      total normal force W/sin(beta) = %s N; face width along the cone %s mm"
      % (F(flat90["N"]), F(flat90["width"] * 1e3)))
    P("  F03-F29: the preset collar at twice the load")
    bearing("preset collar, 2 W", 24000.0, 0.030, 0.060, 0.05, 240.0)

    head("12. VALUES THE LESSON SCREENS SHOW THAT NO FIXTURE ENTRY HOLDS (runtime wave 2; the lines above are unchanged)")
    for key, value, unit in lesson_values():
        P("    %s = %s %s" % (key, F(value), unit))

    P("end of output")
