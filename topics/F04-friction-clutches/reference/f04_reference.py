#!/usr/bin/env python3
"""F04 Friction clutches: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH05-friction-drives/reference/ch05_reference.py) or any other topic's
script (F01, F02, F03). It is a separate implementation written for topics/F04-friction-clutches/SSOT.md.

It does three things:
  1. prints every F04 fixture value at full double precision (the chapter output prints two to six
     decimals, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the Experiment steps, the clutch states
     against a demanded torque, the new solved problems F04-P007 and F04-P008, the part added to
     F04-P006, the nine assessment items F04-P101 to F04-P109 with the values of their common slips,
     and the boundary and property cases;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format; and that F03's
     printed contract lines for one pair of faces (its entry onePair) hold the same torques;
  4. prints the intermediate steps of the lesson and the values of the common slips that the
     manuscript draft/content.md quotes (sections 10 and 11; section 11 was added by the audit repair).

Routes (no route shares a formula with another for the same quantity):
  A  closed forms: pairs n = n1 + n2 - 1; capacity n mu W R_f / sin(beta) with R_f written here
     (uniform pressure (2/3)(ro^2 + ro ri + ri^2)/(ro + ri), uniform wear (ro + ri)/2); sizing by the
     cube root; axial force W = M / (n mu R_f / sin beta); slip by momentum and energy;
  B  the pack as bodies: the discs are laid out in axial order, the axial balance of every body is
     solved by Gaussian elimination for the force at every interface, interfaces between discs of
     different shafts are counted, and each pair's torque is the integral of mu p r dA over its
     face (midpoint rule in r, Richardson extrapolation), flat or conical; sizing and the axial force
     for a demand by bisection on route B's capacity;
  C  slip by time stepping: both rotors are stepped with the friction torque until their speeds
     meet (the crossing is located inside the last step), and the heat is summed as M x slip speed
     x dt; the energy balance closes the account.

Run (Windows, this machine):  py -3.11 -B f04_reference.py > f04_reference_output.txt
Run (elsewhere):              python3 -B f04_reference.py > f04_reference_output.txt

Frame: the shaft axis is z; the spring pushes the pack along -z onto a fixed thrust face; the driving
side turns about +z. Angular speeds are positive in the driving sense. SI inside; mm, MPa, degrees,
kW and rev/min only when printed.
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


def agree(quantity, case, a, b):
    s = max(abs(a), abs(b), 1e-300)
    ROWS.append((quantity, case, abs(a - b) / s))


# -------------------------------------------------------------------------------------- route A
def a_pairs(n1, n2):
    return n1 + n2 - 1


def a_rf(ri, ro, asn):
    if asn == "up":
        return (2.0 / 3.0) * (ro * ro + ro * ri + ri * ri) / (ro + ri)
    return (ro + ri) / 2.0


def a_capacity(n, mu, W, ri, ro, asn, beta=math.pi / 2):
    return n * mu * W * a_rf(ri, ro, asn) / math.sin(beta)


def a_axial_for(M, n, mu, ri, ro, asn, beta=math.pi / 2):
    return M * math.sin(beta) / (n * mu * a_rf(ri, ro, asn))


def a_inner_pressure(W, ri, ro, asn):
    if asn == "up":
        return W / (math.pi * (ro * ro - ri * ri))
    return W / (2.0 * math.pi * (ro - ri) * ri)


def a_size(M, n, mu, pmax, k):
    """Uniform wear, greatest pressure pmax at the inner edge, ro = k ri: M = n mu pi pmax (k^2-1) ri^3."""
    ri = (M / (n * mu * math.pi * pmax * (k * k - 1.0))) ** (1.0 / 3.0)
    return ri, k * ri, 2.0 * math.pi * pmax * ri * (k * ri - ri)


def a_slip(I1, w1, I2, w2, M, held=False):
    if held:
        t = I2 * (w1 - w2) / M
        work = M * w1 * t
        gain = 0.5 * I2 * (w1 * w1 - w2 * w2)
        return {"wc": w1, "t": t, "work": work, "gain": gain, "heat": work - gain,
                "ke0": 0.5 * I1 * w1 * w1 + 0.5 * I2 * w2 * w2, "ke1": 0.5 * (I1 + I2) * w1 * w1}
    wc = (I1 * w1 + I2 * w2) / (I1 + I2)
    t = I1 * (w1 - wc) / M
    ke0 = 0.5 * I1 * w1 * w1 + 0.5 * I2 * w2 * w2
    ke1 = 0.5 * (I1 + I2) * wc * wc
    return {"wc": wc, "t": t, "ke0": ke0, "ke1": ke1, "heat": ke0 - ke1,
            "heat2": 0.5 * I1 * I2 / (I1 + I2) * (w1 - w2) ** 2}


# -------------------------------------------------------------------------------------- route B
def solve_linear(A, b):
    n = len(b)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                for k in range(c, n + 1):
                    M[r][k] -= f * M[c][k]
    return [M[i][n] / M[i][i] for i in range(n)]


def b_pack(n1, n2, W):
    """Discs in axial order, alternating shafts, starting with the shaft that has more discs.
    Unknowns: the force at each interface between neighbours, and the reaction of the thrust face.
    Body k (k = 0 first, pushed by the spring W): F_(k-1,k) - F_(k,k+1) = 0, with F_(-1,0) = W and
    F_(last, face) = R. Returns (interface forces, reaction, number of interfaces between shafts)."""
    first = 1 if n1 >= n2 else 2
    order = []
    a, b = n1, n2
    s = first
    while a + b > 0:
        if s == 1 and a > 0:
            order.append(1); a -= 1; s = 2
        elif s == 2 and b > 0:
            order.append(2); b -= 1; s = 1
        else:
            raise ValueError("discs do not alternate")
    m = len(order)              # bodies; unknowns: m - 1 interfaces + 1 reaction = m
    A = [[0.0] * m for _ in range(m)]
    rhs = [0.0] * m
    for k in range(m):
        # spring or previous interface pushes on k from above (+), next interface or face pushes up (-)
        if k == 0:
            rhs[k] -= W
        else:
            A[k][k - 1] += 1.0
        A[k][k] -= 1.0           # unknown k is the interface below body k (k = m-1: the reaction)
        # sum = 0  ->  (above) - (below) = 0
    x = solve_linear(A, rhs)
    pairs = sum(1 for k in range(m - 1) if order[k] != order[k + 1])
    return x[:-1], x[-1], pairs, order


def b_face_torque(mu, W, ri, ro, asn, beta, N):
    """One pair of faces: integral of mu p r dA, p fixed by the axial load from the same grid."""
    sb = math.sin(beta)
    dr = (ro - ri) / N
    ax = tq = 0.0
    for i in range(N):
        r = ri + (i + 0.5) * dr
        shape = 1.0 if asn == "up" else 1.0 / r
        dA = 2.0 * math.pi * r * dr / sb
        ax += shape * dA * sb
        tq += mu * shape * dA * r
    return W * tq / ax


def b_capacity(n1, n2, mu, W, ri, ro, asn, beta=math.pi / 2, N=200):
    forces, R, pairs, _ = b_pack(n1, n2, W)
    total = 0.0
    for f in forces:
        t1 = b_face_torque(mu, f, ri, ro, asn, beta, N)
        t2 = b_face_torque(mu, f, ri, ro, asn, beta, 2 * N)
        total += (4.0 * t2 - t1) / 3.0
    return total, forces, R, pairs


def bisect(f, lo, hi, target):
    flo = f(lo) - target
    while (f(hi) - target) * flo > 0:
        hi *= 2.0
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if (f(mid) - target) * flo > 0:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


# -------------------------------------------------------------------------------------- route C
def c_slip(I1, w1, I2, w2, M, held=False, steps=200000):
    a1 = 0.0 if held else -M / I1
    a2 = M / I2
    tguess = I2 * (w1 - w2) / M if held else I1 * I2 * (w1 - w2) / ((I1 + I2) * M)
    dt = 1.5 * tguess / steps
    t, x1, x2, heat, work = 0.0, w1, w2, 0.0, 0.0
    while True:
        n1, n2 = x1 + a1 * dt, x2 + a2 * dt
        if n1 - n2 <= 0.0:
            frac = (x1 - x2) / ((x1 - x2) - (n1 - n2))
            h = frac * dt
            heat += M * 0.5 * ((x1 - x2) + 0.0) * h
            work += M * 0.5 * (x1 + x1 + a1 * h) * h
            t += h
            x1 += a1 * h
            x2 += a2 * h
            return {"t": t, "wc": 0.5 * (x1 + x2), "heat": heat, "work": work}
        heat += M * 0.5 * ((x1 - x2) + (n1 - n2)) * dt
        work += M * 0.5 * (x1 + n1) * dt
        t += dt
        x1, x2 = n1, n2


# -------------------------------------------------------------------------------------- printing
STATE_BAND = 1e-12


def state(engaged, demand, cap):
    if not engaged:
        return "disengaged"
    if demand is None:
        return "engaged (no demand given)"
    if abs(demand - cap) <= STATE_BAND * cap:
        return "on-the-point-of-slipping"
    return "engaged-no-slip" if demand < cap else "engaged-slipping"


def clutch(tag, n1, n2, W, mu, ri, ro, rpm=None, beta_deg=90.0, demand=None, condition="run-in",
           plimit=None, engaged=True):
    beta = beta_deg * DEG
    n = a_pairs(n1, n2)
    kind = "plate" if beta_deg == 90.0 else "cone, half-angle %s deg" % F(beta_deg)
    P("  [%s] %s; discs %d + %d -> %d pairs; W = %s N; mu = %s; ri = %s mm, ro = %s mm%s%s"
      % (tag, kind, n1, n2, n, F(W), F(mu), F(ri * 1e3), F(ro * 1e3),
         "" if rpm is None else "; %s rev/min (%s rad/s)" % (F(rpm), F(rpm * RPM)),
         "" if demand is None else "; demanded torque %s N.m" % F(demand)))
    out = {"n": n}
    if beta_deg != 90.0:
        phi = math.atan(mu)
        P("      normal force on the cone face W/sin(beta) = %s N; gain 1/sin(beta) = %s; face width %s mm; "
          "friction angle %s deg (half-angle %s than it)"
          % (F(W / math.sin(beta)), F(1 / math.sin(beta)), F((ro - ri) / math.sin(beta) * 1e3),
             F(phi / DEG), "smaller" if beta < phi else "larger"))
        out["N"] = W / math.sin(beta)
    lead = "uw" if condition == "run-in" else "up"
    for asn, name in (("uw", "uniform wear (run-in faces)"), ("up", "uniform pressure (new faces)")):
        cap = a_capacity(n, mu, W, ri, ro, asn, beta)
        capB, forces, R, pairsB = b_capacity(n1, n2, mu, W, ri, ro, asn, beta)
        agree("capacity: closed form (A) / pack of bodies + face integral (B)", tag + " " + asn, cap, capB)
        agree("pairs: n1 + n2 - 1 (A) / interfaces counted in the pack (B)", tag, n, pairsB)
        for f in forces:
            agree("force at each interface: W (A) / pack balance (B)", tag, W, f)
        agree("thrust-face reaction: W (A) / pack balance (B)", tag, W, R)
        pin = a_inner_pressure(W, ri, ro, asn) if ri > 0 or asn == "up" else None
        line = ("      %s: friction radius %s mm; capacity %s N.m; pressure at the inner edge %s MPa"
                % (name, F(a_rf(ri, ro, asn) * 1e3), F(cap), "no limit" if pin is None else F(pin / 1e6)))
        if asn == "uw" and ri > 0:
            line += ", outer edge %s MPa" % F(W / (2 * math.pi * (ro - ri) * ro) / 1e6)
        if asn == "up":
            line += " (everywhere)"
        if rpm is not None:
            line += "; power at capacity %s W" % F(cap * rpm * RPM)
        P(line)
        st = state(engaged, demand, cap)
        extra = ""
        if demand is not None:
            Wn = a_axial_for(demand, n, mu, ri, ro, asn, beta)
            WnB = bisect(lambda w: b_capacity(n1, n2, mu, w, ri, ro, asn, beta, 50)[0], 1e-6, 2 * W + 1, demand)
            agree("axial force for the demand: closed form (A) / bisection on B", tag + " " + asn, Wn, WnB)
            extra = ("; axial force needed for %s N.m: %s N; state %s"
                     % (F(demand), F(Wn), st))
            if rpm is not None and st == "engaged-no-slip":
                extra += "; power transmitted %s W" % F(demand * rpm * RPM)
            if plimit is not None:
                pn = a_inner_pressure(Wn, ri, ro, asn) if ri > 0 or asn == "up" else None
                extra += "; inner-edge pressure then %s MPa" % ("no limit" if pn is None else F(pn / 1e6))
            P("         " + extra[2:])
        out[asn] = {"cap": cap, "st": st, "pin": pin, "Wn": a_axial_for(demand, n, mu, ri, ro, asn, beta) if demand else None}
        if asn == lead:
            out["lead"] = asn
    P("      leading assumption (%s faces): %s; ratio uniform pressure / uniform wear %s"
      % (condition, "uniform wear" if lead == "uw" else "uniform pressure",
         F(out["up"]["cap"] / out["uw"]["cap"])))
    return out


def size(tag, M, n, mu, pmax, k):
    ri, ro, W = a_size(M, n, mu, pmax, k)

    def cap_at(r):
        return b_capacity(n, 1, mu, 2 * math.pi * pmax * r * (k * r - r), r, k * r, "uw", math.pi / 2, 40)[0] \
            if n == 2 else n * mu * 2 * math.pi * pmax * r * (k * r - r) * (k * r + r) / 2
    riB = bisect(cap_at, 1e-4, 0.5, M)
    agree("sizing inner radius: cube root (A) / bisection on B's capacity", tag, ri, riB)
    P("  [%s] target %s N.m, %d pairs, mu %s, pressure limit %s MPa at the inner edge (uniform wear), ro = %s ri"
      % (tag, F(M), n, F(mu), F(pmax / 1e6), F(k)))
    P("      inner radius %s mm (bisection %s), outer %s mm, axial force %s N; check capacity %s N.m"
      % (F(ri * 1e3), F(riB * 1e3), F(ro * 1e3), F(W), F(a_capacity(n, mu, W, ri, ro, "uw"))))
    return ri, ro, W


def slip(tag, I1, w1, I2, w2, M, held=False):
    A = a_slip(I1, w1, I2, w2, M, held)
    C = c_slip(I1, w1, I2, w2, M, held)
    agree("slip time: closed form (A) / time stepping (C)", tag, A["t"], C["t"])
    agree("common speed: closed form (A) / time stepping (C)", tag, A["wc"], C["wc"])
    agree("heat: energy balance (A) / summed M x slip speed (C)", tag, A["heat"], C["heat"])
    if not held:
        agree("heat: energy balance (A) / (1/2) I1 I2/(I1+I2) dw^2 (A')", tag, A["heat"], A["heat2"])
        agree("momentum: before / after", tag, I1 * w1 + I2 * w2, (I1 + I2) * A["wc"])
        P("  [%s] rotor 1 %s kg.m2 at %s rad/s; rotor 2 %s kg.m2 at %s rad/s; friction torque %s N.m; no other torque"
          % (tag, F(I1), F(w1), F(I2), F(w2), F(M)))
        P("      common speed %s rad/s (stepping %s); slip lasts %s s (stepping %s)"
          % (F(A["wc"]), F(C["wc"]), F(A["t"]), F(C["t"])))
        P("      kinetic energy %s J -> %s J; heat %s J (summed %s), %s %% of the starting energy"
          % (F(A["ke0"]), F(A["ke1"]), F(A["heat"]), F(C["heat"]), F(100 * A["heat"] / A["ke0"])))
    else:
        agree("work put in: M w1 t (A) / summed M w1 dt (C)", tag, A["work"], C["work"])
        P("  [%s] rotor 1 held at %s rad/s by its engine; rotor 2 %s kg.m2 from %s rad/s; friction torque %s N.m"
          % (tag, F(w1), F(I2), F(w2), F(M)))
        P("      slip lasts %s s (stepping %s); work put in %s J (summed %s); energy given to rotor 2 %s J; heat %s J (summed %s)"
          % (F(A["t"]), F(C["t"]), F(A["work"]), F(C["work"]), F(A["gain"]), F(A["heat"]), F(C["heat"])))
    return A


def slip_query(tag, I1, w1, I2, w2, M, times, held=False):
    A = a_slip(I1, w1, I2, w2, M, held)
    for t in times:
        if t < A["t"]:
            x1 = w1 if held else w1 - M / I1 * t
            x2 = w2 + M / I2 * t
            st = "engaged-slipping"
        else:
            x1 = x2 = A["wc"]
            st = "engaged-no-slip"
        tt = min(t, A["t"])
        heat = M * ((w1 - w2) * tt - 0.5 * (M / I2 + (0.0 if held else M / I1)) * tt * tt)
        P("    [%s] t = %s s: rotor 1 %s rad/s, rotor 2 %s rad/s, slip speed %s rad/s, heat so far %s J, state %s"
          % (tag, F(t), F(x1), F(x2), F(x1 - x2), F(heat), st))


def lesson_values():
    """Values that the lesson screens show and that no fixture entry holds (runtime wave 2): steps of the working, the
    values of the common slips and a few comparisons of the Concepts. Returns (key, value, unit) in the units of the page
    (mm, N, N.m, W, rad/s, s, m3, J). Route A closed forms of SSOT 2.4 and the given data of each case."""
    rows = []

    def add(key, value, unit="1"):
        rows.append((key, value, unit))

    def cap(n, mu, W, ri, ro, asn="uw", beta=math.pi / 2):
        return a_capacity(n, mu, W, ri, ro, asn, beta)

    pi = math.pi

    # Concepts
    for rpm in (2000, 4000):
        add("power.n%d" % rpm, cap(2, 0.3, 3200.0, 0.08, 0.12) * rpm * RPM, "W")
    ri, ro, _ = a_size(240.0, 2, 0.3, 1.0e5, 1.5)
    add("size240.ri", ri * 1e3, "mm")
    add("size240.ro", ro * 1e3, "mm")
    add("size.doubleRatio", 2.0 ** (1.0 / 3.0))
    add("a003.t60", a_slip(0.5, 150.0, 1.5, 0.0, 60.0)["t"], "s")

    # Worked problems
    add("p001.cubes", 120.0 ** 3 - 80.0 ** 3, "mm3")
    add("p001.squares", 120.0 ** 2 - 80.0 ** 2, "mm2")
    add("p001.omega", 2400 * RPM, "rad/s")
    k2m1 = 1.5 ** 2 - 1.0
    den = 2 * 0.3 * pi * 1.0e5 * k2m1
    ri, ro, _ = a_size(120.0, 2, 0.3, 1.0e5, 1.5)
    add("p002.kSquaredLessOne", k2m1)
    add("p002.denominator", den)
    add("p002.riCubed", 120.0 / den, "m3")
    add("p002.width", ro - ri, "m")
    add("p003.momentum", 0.5 * 150.0 + 1.5 * 0.0, "kg.m2/s")
    add("p003.accelEngine", 120.0 / 0.5, "rad/s2")
    add("p003.accelGearbox", 120.0 / 1.5, "rad/s2")
    add("p007.sin", math.sin(15 * DEG))
    add("p007.omega", 1500 * RPM, "rad/s")

    # Practice problem 1 (F04-P004)
    add("p004.omega", 3000 * RPM, "rad/s")
    add("p004.slipSharedTorque", cap(4, 0.1, 1500.0 / 4, 0.06, 0.09), "N.m")
    add("p004.slipFivePairs", cap(5, 0.1, 1500.0, 0.06, 0.09), "N.m")
    add("p004.slipOnePairForce", a_axial_for(60.0, 1, 0.1, 0.06, 0.09, "uw"), "N")
    add("p004.slipRevPerMin", 40.0 * 3000.0, "W")

    # Practice problem 2 (F04-P005)
    s5 = math.sin(12.5 * DEG)
    ri5, ro5 = 0.100 - 0.025 * s5, 0.100 + 0.025 * s5
    flat = cap(1, 0.25, 600.0, ri5, ro5)
    add("p005.sin", s5)
    add("p005.halfRise", 25.0 * s5, "mm")
    add("p005.flatUw", flat, "N.m")
    add("p005.slipFlatUp", cap(1, 0.25, 600.0, ri5, ro5, "up"), "N.m")
    add("p005.slipNoSineInner", 100.0 - 25.0, "mm")
    add("p005.slipNoSineOuter", 100.0 + 25.0, "mm")
    add("p005.slipTimesSinForce", 600.0 * s5, "N")
    add("p005.slipTimesSinTorque", flat * s5, "N.m")
    add("p005.slipCosine", flat / math.cos(12.5 * DEG), "N.m")

    # Practice problem 3 (F04-P006)
    mean = 0.5 * (120.0 + 30.0)
    gain_rest = 0.5 * 2.4 * 120.0 ** 2
    t_rest = 2.4 * 120.0 / 90.0
    add("p006.momentum", 0.8 * 120.0 + 2.4 * 30.0, "kg.m2/s")
    add("p006.inertiaSum", 0.8 + 2.4, "kg.m2")
    add("p006.accel", 90.0 / 2.4, "rad/s2")
    add("p006.slipMeanSpeed", mean, "rad/s")
    add("p006.slipMeanTimeFirst", 0.8 * (120.0 - mean) / 90.0, "s")
    add("p006.slipMeanTimeSecond", 2.4 * (mean - 30.0) / 90.0, "s")
    add("p006.slipRestTime", t_rest, "s")
    add("p006.slipRestGain", gain_rest, "J")
    add("p006.slipRestWork", 90.0 * 120.0 * t_rest, "J")
    add("p006.slipRestHeat", 90.0 * 120.0 * t_rest - gain_rest, "J")

    # Practice problem 4 (F04-P008)
    den = 2 * 0.35 * pi * 1.5e5 * (1.4 ** 2 - 1.0)
    ri, ro, _ = a_size(300.0, 2, 0.35, 1.5e5, 1.4)
    one = a_size(300.0, 1, 0.35, 1.5e5, 1.4)
    add("p008.kSquaredLessOne", 1.4 ** 2 - 1.0)
    add("p008.denominator", den)
    add("p008.riCubed", 300.0 / den, "m3")
    add("p008.width", ro - ri, "m")
    add("p008.slipOnePairInner", one[0] * 1e3, "mm")
    add("p008.slipOnePairOuter", one[1] * 1e3, "mm")
    add("p008.slipOnePairForce", one[2], "N")
    add("p008.slipEvenForce", 1.5e5 * pi * (ro * ro - ri * ri), "N")

    add("p006.slipHeatRestGain", 90.0 * 120.0 * a_slip(0.8, 120.0, 2.4, 30.0, 90.0, True)["t"] - gain_rest, "J")

    # Assessment
    add("p101.slipShared", 2000.0 / 8, "N")
    add("p102.slipFourPairs", cap(4, 0.25, 1500.0, 0.05, 0.07), "N.m")
    add("p102.slipOnePair", cap(1, 0.25, 1500.0, 0.05, 0.07), "N.m")
    add("p103.slipRevPerMin", 250.0 * 3000.0, "W")
    w104 = a_axial_for(300.0, 2, 0.32, 0.09, 0.14, "up")
    add("p103.slipOnePair", cap(1, 0.28, 4000.0, 0.10, 0.15), "N.m")
    add("p104.runIn", cap(2, 0.32, w104, 0.09, 0.14), "N.m")
    add("p104.slipOnePair", a_axial_for(300.0, 1, 0.32, 0.09, 0.14, "up"), "N")
    s20 = math.sin(20 * DEG)
    flat = cap(1, 0.3, 500.0, 0.11, 0.13, "up")
    add("p105.sin", s20)
    add("p105.slipTimesSinForce", 500.0 * s20, "N")
    add("p105.slipCosineForce", 500.0 / math.cos(20 * DEG), "N")
    add("p105.slipFlat", flat, "N.m")
    add("p105.slipTimesSin", flat * s20, "N.m")
    add("p105.slipCosine", flat / math.cos(20 * DEG), "N.m")
    add("p106.slipTimesSin", 300.0 * math.sin(18 * DEG), "N")
    add("p107.momentum", 0.4 * 200.0 + 1.2 * 40.0, "kg.m2/s")
    add("p107.inertiaSum", 0.4 + 1.2, "kg.m2")
    mean = 0.5 * (200.0 + 40.0)
    add("p107.slipMeanSpeed", mean, "rad/s")
    add("p107.slipMeanTimeFirst", 0.4 * (200.0 - mean) / 100.0, "s")
    add("p107.slipMeanTimeSecond", 1.2 * (mean - 40.0) / 100.0, "s")
    after = a_slip(0.4, 200.0, 1.2, 40.0, 100.0)
    add("p107.slipDriverOnly", 0.5 * 0.4 * (200.0 ** 2 - after["wc"] ** 2), "J")
    add("p108.accel", 150.0 / 2.0, "rad/s2")
    k2m1 = 1.6 ** 2 - 1.0
    den = 2 * 0.3 * pi * 1.2e5 * k2m1
    ri, ro, _ = a_size(200.0, 2, 0.3, 1.2e5, 1.6)
    one = a_size(200.0, 1, 0.3, 1.2e5, 1.6)
    wrong = (200.0 / (2 * 0.3 * pi * 1.2e5 * (1.6 - 1.0))) ** (1.0 / 3.0)
    add("p109.kSquaredLessOne", k2m1)
    add("p109.denominator", den)
    add("p109.riCubed", 200.0 / den, "m3")
    add("p109.width", ro - ri, "m")
    add("p109.slipOnePairInner", one[0] * 1e3, "mm")
    add("p109.slipOnePairOuter", one[1] * 1e3, "mm")
    add("p109.slipOnePairForce", one[2], "N")
    add("p109.slipNotSquaredInner", wrong * 1e3, "mm")
    add("p109.slipNotSquaredOuter", 1.6 * wrong * 1e3, "mm")
    add("p109.slipEvenForce", 1.2e5 * pi * (ro * ro - ri * ri), "N")

    # Recap
    add("recall.pairs", a_pairs(5, 5))
    return rows


def check_chapter(lines, rows):
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %3d prints %-10s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F04 Friction clutches: topic-local reference numbers. Ideal clutch model, teaching values, not a design.")
    P("SI unless a unit is printed; mm, MPa, degrees, kW and rev/min printed as stated. Full precision is %.15g.")
    P("Both assumptions are always shown: uniform wear (run-in faces) and uniform pressure (new faces).")

    head("1. PRESET (chapter plan 6.4 heading 6): single plate, flywheel and pressure plate on the engine side")
    pre = clutch("preset", 2, 1, 3200.0, 0.30, 0.080, 0.120, rpm=2400.0, demand=250.0)
    one = clutch("preset, one pair only", 1, 1, 3200.0, 0.30, 0.080, 0.120)
    dbl = clutch("preset, double spring force", 2, 1, 6400.0, 0.30, 0.080, 0.120)
    pre_new = clutch("preset, new faces", 2, 1, 3200.0, 0.30, 0.080, 0.120, rpm=2400.0, demand=250.0, condition="new")

    head("2. EXPERIMENT (SSOT 3.3)")
    P("  A001 Count the pairs: preset, demanded torque 250 N.m, discs added or removed")
    a1 = []
    for n1, n2 in ((1, 1), (2, 1), (2, 2), (3, 2), (3, 3), (4, 3)):
        n = a_pairs(n1, n2)
        cap = a_capacity(n, 0.3, 3200.0, 0.08, 0.12, "uw")
        capB = b_capacity(n1, n2, 0.3, 3200.0, 0.08, 0.12, "uw")[0]
        agree("capacity: closed form (A) / pack of bodies + face integral (B)", "A001 %d+%d" % (n1, n2), cap, capB)
        a1.append(cap)
        P("    discs %d + %d: %d pairs; capacity %s N.m (uniform wear), %s N.m (uniform pressure); state %s"
          % (n1, n2, n, F(cap), F(a_capacity(n, 0.3, 3200.0, 0.08, 0.12, "up")), state(True, 250.0, cap)))
    P("  A001 pedal down (disengaged): capacity 0, state %s" % state(False, 250.0, 0.0))
    P("  A002 Flat or cone: one pair of the preset faces (80 to 120 mm), W 3200 N, mu 0.3, half-angle steps")
    for b in (90.0, 60.0, 45.0, 30.0, 20.0, 12.5, 10.0):
        cu = a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "uw", b * DEG)
        cB = b_capacity(1, 1, 0.3, 3200.0, 0.08, 0.12, "uw", b * DEG)[0]
        agree("capacity: closed form (A) / pack of bodies + face integral (B)", "A002 %s" % b, cu, cB)
        P("    beta %s deg: normal force %s N, gain %s, capacity %s N.m (uniform wear), %s N.m (uniform pressure); "
          "half-angle %s the friction angle %s deg"
          % (F(b), F(3200.0 / math.sin(b * DEG)), F(1 / math.sin(b * DEG)), F(cu),
             F(a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "up", b * DEG)),
             "below" if b * DEG < math.atan(0.3) else "above", F(math.atan(0.3) / DEG)))
    P("  A003 Let the clutch slip: plan case F04-W3 (the clutch of F04-P002, 120 N.m) -> section 3; queries in section 6")

    head("3. SOLVED PROBLEMS (SSOT 3.4)")
    P("  F04-P001 (worked; plan F04-W1): the preset -> section 1")
    P("  F04-P002 (worked; plan F04-W2): sizing")
    ri2, ro2, W2 = size("P002", 120.0, 2, 0.30, 0.1e6, 1.5)
    W2r = 2 * math.pi * 0.1e6 * 0.080 * 0.040
    P("      rounded to 80 and 120 mm: axial force at the pressure limit %s N; capacity %s N.m"
      % (F(W2r), F(a_capacity(2, 0.3, W2r, 0.08, 0.12, "uw"))))
    p2r = clutch("P002 rounded", 2, 1, W2r, 0.30, 0.080, 0.120, demand=120.0)
    P("  F04-P003 (worked; plan F04-W3): slip")
    s3 = slip("P003", 0.5, 150.0, 1.5, 0.0, 120.0)
    s3h = slip("P003 held", 0.5, 150.0, 1.5, 0.0, 120.0, held=True)
    P("  F04-P004 (practice; plan F04-P1): multi-plate")
    p4 = clutch("P004", 3, 2, 1500.0, 0.10, 0.060, 0.090, demand=60.0, plimit=True)
    P("  F04-P005 (practice; plan F04-P2): cone from mean radius and face width")
    b5 = 12.5 * DEG
    ri5, ro5 = 0.100 - 0.025 * math.sin(b5), 0.100 + 0.025 * math.sin(b5)
    P("    radii from mean 100 mm and face width 50 mm: %s and %s mm" % (F(ri5 * 1e3), F(ro5 * 1e3)))
    p5 = clutch("P005", 1, 1, 600.0, 0.25, ri5, ro5, beta_deg=12.5)
    P("    flat single pair with the same W and mean radius: %s N.m; uniform-wear p x r %s N/m; normal pressure %s MPa "
      "small end, %s MPa large end"
      % (F(0.25 * 600 * 0.1), F(600 / (2 * math.pi * (ro5 - ri5))), F(600 / (2 * math.pi * (ro5 - ri5)) / ri5 / 1e6),
         F(600 / (2 * math.pi * (ro5 - ri5)) / ro5 / 1e6)))
    P("  F04-P006 (practice; plan F04-P3): slip, and (b) new: rotor 1 held")
    s6 = slip("P006", 0.8, 120.0, 2.4, 30.0, 90.0)
    s6h = slip("P006 held", 0.8, 120.0, 2.4, 30.0, 90.0, held=True)
    P("  F04-P007 (worked, new): cone clutch, radii 70 and 90 mm, half-angle 15 deg, W 400 N, mu 0.3, 1500 rev/min")
    p7 = clutch("P007", 1, 1, 400.0, 0.30, 0.070, 0.090, rpm=1500.0, beta_deg=15.0, demand=40.0)
    p7f = clutch("P007 as a flat pair", 1, 1, 400.0, 0.30, 0.070, 0.090)
    P("  F04-P008 (practice, new): sizing")
    ri8, ro8, W8 = size("P008", 300.0, 2, 0.35, 0.15e6, 1.4)

    head("4. ASSESSMENT ITEMS (SSOT 3.5) and the values of the common slips")
    P("  F04-P101: 5 discs on the engine shaft and 4 on the gearbox shaft, spring force 2 kN")
    _, f101, R101, n101 = b_capacity(5, 4, 0.3, 2000.0, 0.05, 0.1, "uw")
    P("    pairs %d (n1 + n2 - 1 = %d); force at every pair %s N; slips: 9 discs counted; force shared %s N"
      % (n101, a_pairs(5, 4), F(f101[0]), F(2000.0 / 8)))
    P("  F04-P102: 2 + 2 discs, W 1.5 kN, mu 0.25, friction radius 60 mm")
    P("    pairs %d; capacity %s N.m; slip with 4 pairs %s N.m; slip with 1 pair %s N.m"
      % (a_pairs(2, 2), F(3 * 0.25 * 1500 * 0.06), F(4 * 0.25 * 1500 * 0.06), F(0.25 * 1500 * 0.06)))
    P("  F04-P103: worn single plate, radii 100 and 150 mm, W 4 kN, mu 0.28, 3000 rev/min, demand 250 N.m")
    q3 = clutch("P103", 2, 1, 4000.0, 0.28, 0.100, 0.150, rpm=3000.0, demand=250.0)
    P("    slip: one pair -> %s N.m" % F(a_capacity(1, 0.28, 4000.0, 0.1, 0.15, "uw")))
    P("  F04-P104: new single plate, radii 90 and 140 mm, mu 0.32, wanted 300 N.m")
    q4 = clutch("P104", 2, 1, 3000.0, 0.32, 0.090, 0.140, demand=300.0, condition="new", plimit=True)
    P("    slips: one pair -> %s N; uniform wear -> %s N"
      % (F(a_axial_for(300.0, 1, 0.32, 0.09, 0.14, "up")), F(a_axial_for(300.0, 2, 0.32, 0.09, 0.14, "uw"))))
    P("  F04-P105: new cone, radii 110 and 130 mm, half-angle 20 deg, W 500 N, mu 0.3")
    q5 = clutch("P105", 1, 1, 500.0, 0.30, 0.110, 0.130, beta_deg=20.0, condition="new")
    c5 = a_capacity(1, 0.3, 500.0, 0.11, 0.13, "up")
    P("    slips: sin left out %s N.m; times sin %s N.m; cos used %s N.m"
      % (F(c5), F(c5 * math.sin(20 * DEG)), F(c5 / math.cos(20 * DEG))))
    P("  F04-P106: a cone of half-angle 18 deg and W 300 N; a flat pair of the same radii needs W/sin(beta)")
    P("    flat axial force %s N; gain %s; slip: W sin(beta) %s N"
      % (F(300.0 / math.sin(18 * DEG)), F(1 / math.sin(18 * DEG)), F(300.0 * math.sin(18 * DEG))))
    P("  F04-P107: slip, free rotors")
    q7 = slip("P107", 0.4, 200.0, 1.2, 40.0, 100.0)
    P("    slips: mean of the speeds %s rad/s; heat from the driver's energy only %s J"
      % (F(0.5 * (200.0 + 40.0)), F(0.5 * 0.4 * 200 ** 2 - 0.5 * 0.4 * q7["wc"] ** 2)))
    P("  F04-P108: slip, rotor 1 held by its engine")
    q8 = slip("P108", 1.0, 150.0, 2.0, 0.0, 150.0, held=True)
    P("    slip: no heat because the engine keeps its speed -> 0 J; all work to the load -> %s J" % F(q8["work"]))

    head("5. BOUNDARY AND PROPERTY CASES (SSOT 2.6, 5.1)")
    P("  F04-F0 starter hand-check: 2 faces, W 1000 N, mu 0.3, friction radius 0.05 m")
    P("    torque %.6f N.m (starter 30); route A %s" % (2 * 0.3 * 1000 * 0.05, F(2 * 0.3 * 1000 * 0.05)))
    P("  Demand equal to capacity (preset, uniform wear, 192 N.m) and 1e-6 N.m either side")
    for d in (192.0, 192.0 - 1e-6, 192.0 + 1e-6):
        P("    demand %s N.m: state %s" % (F(d), state(True, d, a_capacity(2, 0.3, 3200.0, 0.08, 0.12, "uw"))))
    P("  Smooth faces mu = 0 (preset): capacity %s N.m; any demand above 0 -> %s; axial force for a demand: unsupported"
      % (F(a_capacity(2, 0.0, 3200.0, 0.08, 0.12, "uw")), state(True, 1.0, 0.0)))
    P("  Demand 0 (preset): state %s" % state(True, 0.0, 192.0))
    P("  Solid disc ri = 0 (preset radii 0 to 120 mm): uniform wear %s N.m, inner pressure no limit; uniform pressure %s N.m"
      % (F(a_capacity(2, 0.3, 3200.0, 0.0, 0.12, "uw")), F(a_capacity(2, 0.3, 3200.0, 0.0, 0.12, "up"))))
    P("  Cone at 90 deg equals the flat pair: %s and %s N.m"
      % (F(a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "uw", 90 * DEG)), F(a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "uw"))))
    P("  Properties: capacity proportional to n and W, independent of speed")
    P("    n 1..6 over n=1: %s" % ", ".join(F(c / a1[0]) for c in a1))
    P("    2 W over W (preset): %s; speed 0 and 6000 rev/min: capacity %s and %s N.m"
      % (F(dbl["uw"]["cap"] / pre["uw"]["cap"]), F(pre["uw"]["cap"]), F(pre["uw"]["cap"])))
    P("  Equal speeds (no slip): I1 0.5 at 100, I2 1.5 at 100 rad/s, 120 N.m -> slip time 0, heat 0")
    eq = a_slip(0.5, 100.0, 1.5, 100.0, 120.0)
    P("    closed form: slip time %s s, common speed %s rad/s, heat %s J" % (F(eq["t"]), F(eq["wc"]), F(eq["heat"])))
    P("  Energy property: heat + final kinetic energy = starting kinetic energy (P003): %s + %s = %s"
      % (F(s3["heat"]), F(s3["ke1"]), F(s3["ke0"])))
    P("  Held driver, load from rest: heat = energy given to the load (P003 held): %s and %s"
      % (F(s3h["heat"]), F(s3h["gain"])))

    head("6. QUERIES OF THE SLIP RUN (SSOT 2.8): P003, 100 intervals from 0 to 1.5 x slip time")
    slip_query("P003", 0.5, 150.0, 1.5, 0.0, 120.0, (0.0, 0.1, 0.25, 0.46875, 0.6, 0.703125))
    P("    grid step 1.5 x 0.46875 / 100 = %s s" % F(1.5 * 0.46875 / 100))
    slip_query("P003 held", 0.5, 150.0, 1.5, 0.0, 120.0, (0.0, 1.0, 1.875, 2.8125), held=True)

    head("7. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the larger value)")
    worst = {}
    for q, case, d in ROWS:
        if q not in worst or d > worst[q][0]:
            worst[q] = (d, case)
    for q, (d, case) in worst.items():
        P("    %.2e  %s  [worst at: %s]" % (d, q, case))

    head("8. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH05-friction-drives/reference/ch05_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference",
                        "ch05_reference_output.txt")
    with open(path, encoding="utf-8") as fh:
        lines = fh.read().split("\n")
    w = 2400 * RPM
    rows = [
        (111, "%.4f", 100.0), (111, "%.4f", pre["uw"]["cap"]), (111, "%.4f", pre["uw"]["pin"] / 1e6),
        (111, "%.4f", 3200 / (2 * math.pi * 0.04 * 0.12) / 1e6), (111, "%.3f", pre["uw"]["cap"] * w / 1e3),
        (112, "%.4f", a_rf(0.08, 0.12, "up") * 1e3), (112, "%.4f", pre["up"]["cap"]), (112, "%.4f", pre["up"]["pin"] / 1e6),
        (112, "%.3f", pre["up"]["cap"] * w / 1e3),
        (113, "%.4f", one["uw"]["cap"]), (113, "%.4f", dbl["uw"]["cap"]),
        (116, "%.3f", ri2 * 1e3), (116, "%.3f", ro2 * 1e3), (116, "%.2f", W2), (116, "%.4f", 120.0),
        (117, "%.2f", W2r), (117, "%.4f", a_capacity(2, 0.3, W2r, 0.08, 0.12, "uw")),
        (118, "%.4f", p4["uw"]["cap"]), (118, "%.4f", p4["uw"]["pin"] / 1e6),
        (119, "%.4f", p4["up"]["cap"]), (119, "%.4f", p4["up"]["pin"] / 1e6),
        (120, "%.2f", p4["uw"]["Wn"]), (120, "%.4f", a_inner_pressure(p4["uw"]["Wn"], 0.06, 0.09, "uw") / 1e6),
        (121, "%.3f", ri5 * 1e3), (121, "%.3f", ro5 * 1e3),
        (122, "%.4f", p5["uw"]["cap"]), (122, "%.2f", p5["N"]),
        (123, "%.4f", p5["up"]["cap"]),
        (124, "%.4f", 15.0), (124, "%.4f", 1 / math.sin(b5)), (124, "%.3f", math.atan(0.25) / DEG),
        (125, "%.3f", 600 / (2 * math.pi * (ro5 - ri5))), (125, "%.5f", 600 / (2 * math.pi * (ro5 - ri5)) / ri5 / 1e6),
        (125, "%.5f", 600 / (2 * math.pi * (ro5 - ri5)) / ro5 / 1e6),
        (127, "%.4f", s3["wc"]), (127, "%.5f", s3["t"]),
        (128, "%.2f", s3["ke0"]), (128, "%.2f", s3["ke1"]), (128, "%.2f", s3["heat"]), (128, "%.2f", 100 * s3["heat"] / s3["ke0"]),
        (129, "%.5f", s3h["t"]), (129, "%.2f", s3h["work"]), (129, "%.2f", s3h["gain"]), (129, "%.2f", s3h["heat"]),
        (131, "%.4f", s6["wc"]), (131, "%.5f", s6["t"]), (131, "%.2f", s6["ke0"]), (131, "%.2f", s6["ke1"]),
        (131, "%.2f", s6["heat"]),
        (133, "%.6f", 2 * 0.3 * 1000 * 0.05),
    ]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values print the same digits in the chapter output" % (len(rows) - bad, len(rows)))
    head("9. CONTRACT WITH F03 (SSOT 2.7): one pair of faces under the full force, against F03's onePair lines")
    f03_path = os.path.join(here, "..", "..", "F03-pivot-collar-bearings", "reference", "f03_reference_output.txt")
    with open(f03_path, encoding="utf-8") as fh:
        f03 = fh.read().split("\n")
    contract = (
        (309, "torque %s N.m", "flat pair, uniform pressure", a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "up")),
        (310, "torque %s N.m", "flat pair, uniform wear", a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "uw")),
        (314, "torque %s N.m", "solid pair, uniform pressure", a_capacity(1, 0.3, 3200.0, 0.0, 0.12, "up")),
        (315, "torque %s N.m", "solid pair, uniform wear", a_capacity(1, 0.3, 3200.0, 0.0, 0.12, "uw")),
        (319, "torque %s N.m", "cone 20 deg, uniform pressure", a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "up", 20 * DEG)),
        (320, "torque %s N.m", "cone 20 deg, uniform wear", a_capacity(1, 0.3, 3200.0, 0.08, 0.12, "uw", 20 * DEG)),
    )
    good = 0
    for ln, fmt, what, val in contract:
        ok = (fmt % F(val)) in f03[ln - 1]
        good += 1 if ok else 0
        P("    %s: %s N.m; F03 output line %d prints it: %s" % (what, F(val), ln, "yes" if ok else "NO"))
    P("    %d of %d single-pair torques agree with F03's printed contract" % (good, len(contract)))

    head("10. INTERMEDIATE STEPS OF THE LESSON AND THE VALUES OF THE COMMON SLIPS (draft/content.md)")
    cap = a_capacity
    P("  Concepts and Experiment")
    P("    one pair of the preset: %s N.m run in; 2 pairs: %s N.m" % (F(cap(1, 0.3, 3200.0, 0.08, 0.12, "uw")), F(cap(2, 0.3, 3200.0, 0.08, 0.12, "uw"))))
    P("    power at capacity (192 N.m) at 2000 rev/min %s W; at 4000 rev/min %s W" % (F(192.0 * 2000 * RPM), F(192.0 * 4000 * RPM)))
    for M in (120.0, 240.0):
        ri, ro, W = a_size(M, 2, 0.3, 1.0e5, 1.5)
        P("    size for %s N.m (2 pairs, mu 0.3, 0.1 MPa, ro = 1.5 ri): ri %s mm, ro %s mm, W %s N" % (F(M), F(ri * 1e3), F(ro * 1e3), F(W)))
    P("    radius ratio for twice the torque at the same pressure: cube root of 2 = %s" % F(2.0 ** (1.0 / 3.0)))
    a3 = cap(2, 0.3, 2000.0, 0.08, 0.12, "uw")
    P("  A003 clutch: preset faces with a 2000 N push: capacity %s N.m (uniform wear); inner-edge pressure %s MPa"
      % (F(a3), F(a_inner_pressure(2000.0, 0.08, 0.12, "uw") / 1e6)))
    for Ms in (60.0, 240.0):
        g = a_slip(0.5, 150.0, 1.5, 0.0, Ms)
        h = a_slip(0.5, 150.0, 1.5, 0.0, Ms, held=True)
        P("    P003 rotors with %s N.m: free: slip %s s, heat %s J; held: slip %s s, heat %s J" % (F(Ms), F(g["t"]), F(g["heat"]), F(h["t"]), F(h["heat"])))
    P("    angular acceleration with 120 N.m: engine side %s rad/s2 (slowing), gearbox side %s rad/s2" % (F(120.0 / 0.5), F(120.0 / 1.5)))

    P("  P001")
    P("    ro^3 - ri^3 = %s mm3; ro^2 - ri^2 = %s mm2; speed %s rad/s" % (F(120 ** 3 - 80 ** 3), F(120 ** 2 - 80 ** 2), F(2400 * RPM)))
    P("  P002")
    den = 2 * 0.3 * math.pi * 1.0e5 * 1.25
    ri, ro, W = a_size(120.0, 2, 0.3, 1.0e5, 1.5)
    P("    k^2 - 1 = 1.25; denominator %s; ri^3 = %s m3; ri = %s m; ro - ri = %s m" % (F(den), F(120.0 / den), F(ri), F(ro - ri)))
    P("    rounded: 2 x 0.3 x %s x 0.1 = %s N.m" % (F(2 * math.pi * 1.0e5 * 0.08 * 0.04), F(cap(2, 0.3, 2 * math.pi * 1.0e5 * 0.08 * 0.04, 0.08, 0.12, "uw"))))
    P("  P003")
    P("    momentum %s kg.m2/s; inertia sum %s kg.m2; engine-side start energy %s J" % (F(0.5 * 150.0), F(2.0), F(0.5 * 0.5 * 150.0 ** 2)))
    P("  P004 slips")
    P("    spring force shared between 4 pairs %s N, torque then %s N.m; 5 pairs counted %s N.m"
      % (F(1500 / 4), F(cap(4, 0.1, 375.0, 0.06, 0.09, "uw")), F(cap(5, 0.1, 1500.0, 0.06, 0.09, "uw"))))
    P("    one pair only for 60 N.m: spring force %s N; outer-edge pressure %s MPa"
      % (F(a_axial_for(60.0, 1, 0.1, 0.06, 0.09, "uw")), F(1500 / (2 * math.pi * 0.03 * 0.09) / 1e6)))
    P("  P005")
    s5 = math.sin(12.5 * DEG)
    c5_ = math.cos(12.5 * DEG)
    P("    sin 12.5 deg = %s; (b/2) sin(beta) = %s mm" % (F(s5), F(25.0 * s5)))
    P("    slips: b/2 without sin: radii %s and %s mm; W sin(beta) = %s N" % (F(75.0), F(125.0), F(600 * s5)))
    ri5, ro5 = 0.100 - 0.025 * s5, 0.100 + 0.025 * s5
    flat_uw = cap(1, 0.25, 600.0, ri5, ro5, "uw")
    P("    slips: sin left out %s N.m; times sin %s N.m; cos used %s N.m; flat pair uniform pressure %s N.m"
      % (F(flat_uw), F(flat_uw * s5), F(flat_uw / c5_), F(cap(1, 0.25, 600.0, ri5, ro5, "up"))))
    P("  P006")
    P("    momentum %s kg.m2/s; inertia sum %s kg.m2; rotor 2 acceleration %s rad/s2" % (F(0.8 * 120 + 2.4 * 30), F(3.2), F(90 / 2.4)))
    P("    slips: mean speed %s rad/s; time with the mean speed %s s" % (F(75.0), F(0.8 * (120 - 75.0) / 90)))
    P("    slips held: rotor 2 taken from rest: time %s s, gain %s J, heat %s J" % (F(2.4 * 120 / 90), F(0.5 * 2.4 * 120 ** 2), F(25920.0 - 0.5 * 2.4 * 120 ** 2)))
    P("  P007")
    P("    sin 15 deg = %s; normal force %s N; flat friction torque %s N.m; speed %s rad/s"
      % (F(math.sin(15 * DEG)), F(400 / math.sin(15 * DEG)), F(0.3 * 400 * 0.08), F(1500 * RPM)))
    P("    40 N.m needs %s N run in" % F(a_axial_for(40.0, 1, 0.3, 0.07, 0.09, "uw", 15 * DEG)))
    P("  P008")
    den8 = 2 * 0.35 * math.pi * 1.5e5 * 0.96
    ri, ro, W = a_size(300.0, 2, 0.35, 1.5e5, 1.4)
    P("    k^2 - 1 = %s; denominator %s; ri^3 = %s m3; ri = %s m; ro - ri = %s m" % (F(0.96), F(den8), F(300.0 / den8), F(ri), F(ro - ri)))
    one = a_size(300.0, 1, 0.35, 1.5e5, 1.4)
    P("    slips: one pair: ri %s mm, ro %s mm, W %s N; uniform-pressure force on the sized ring %s N"
      % (F(one[0] * 1e3), F(one[1] * 1e3), F(one[2]), F(1.5e5 * math.pi * (ro * ro - ri * ri))))
    P("  Assessment")
    P("    P103: friction radius 125 mm; speed %s rad/s; slip rev/min not converted: 250 x 3000 = %s W"
      % (F(3000 * RPM), F(250.0 * 3000)))
    P("    P105: sin 20 deg = %s; slips: W sin(beta) = %s N; cos used %s N" % (F(math.sin(20 * DEG)), F(500 * math.sin(20 * DEG)), F(500 / math.cos(20 * DEG))))
    P("    P107: momentum %s kg.m2/s; inertia sum %s kg.m2; slip time with the mean speed %s s" % (F(0.4 * 200 + 1.2 * 40), F(1.6), F(0.4 * (200 - 120.0) / 100)))
    P("    P108: load acceleration %s rad/s2; work %s J; energy to the load %s J" % (F(150 / 2.0), F(150 * 150 * 2.0), F(0.5 * 2 * 150 ** 2)))
    P("  Fixtures")
    P("    P003 held: work by the engine so far at t = 1 s: %s J; from the meeting time on: %s J" % (F(120 * 150 * 1.0), F(120 * 150 * 1.875)))

    head("11. AUDIT REPAIR, 24 DECEMBER 2026: ADDED CASES AND VALUES (lines above keep their numbers)")
    first_new = len(ROWS)
    P("  F04-P004 (c): the 1.5 kN spring, run in, 3000 rev/min, 40 N.m asked")
    clutch("P004 (c)", 3, 2, 1500.0, 0.10, 0.060, 0.090, rpm=3000.0, demand=40.0)
    P("    slip: rev/min not converted: 40 x 3000 = %s W" % F(40.0 * 3000.0))
    P("  F04-P004 (b): the clutch with the spring found for 60 N.m")
    clutch("P004 spring for 60 N.m", 3, 2, 2000.0, 0.10, 0.060, 0.090, demand=60.0, plimit=True)
    P("  F04-P109 (assessment item): sizing within a pressure limit")
    ri9, ro9, W9 = size("P109", 200.0, 2, 0.30, 0.12e6, 1.6)
    den9 = 2 * 0.30 * math.pi * 1.2e5 * (1.6 ** 2 - 1.0)
    P("    k^2 - 1 = %s; denominator %s; ri^3 = %s m3; ri = %s m; ro - ri = %s m"
      % (F(1.6 ** 2 - 1.0), F(den9), F(200.0 / den9), F(ri9), F(ro9 - ri9)))
    one9 = a_size(200.0, 1, 0.30, 1.2e5, 1.6)
    rk = (200.0 / (2 * 0.30 * math.pi * 1.2e5 * (1.6 - 1.0))) ** (1.0 / 3.0)
    P("    slips: one pair: ri %s mm, ro %s mm, W %s N; k - 1 used for k^2 - 1: ri %s mm, ro %s mm; "
      "uniform-pressure force on the sized ring %s N"
      % (F(one9[0] * 1e3), F(one9[1] * 1e3), F(one9[2]), F(rk * 1e3), F(1.6 * rk * 1e3),
         F(1.2e5 * math.pi * (ro9 * ro9 - ri9 * ri9))))
    w104 = a_axial_for(300.0, 2, 0.32, 0.09, 0.14, "up")
    P("  F04-P104: the spring for new faces (%s N) after running in (uniform wear): capacity %s N.m"
      % (F(w104), F(a_capacity(2, 0.32, w104, 0.09, 0.14, "uw"))))
    P("  Recall question: discs 5 + 5 -> %d pairs" % a_pairs(5, 5))
    P("  F04-P006 and P107, slip time worked with the mean of the two speeds: from the second rotor %s s and %s s"
      % (F((0.5 * (120.0 + 30.0) - 30.0) / (90.0 / 2.4)), F((0.5 * (200.0 + 40.0) - 40.0) / (100.0 / 1.2))))
    w_rest = 90.0 * 120.0 * (2.4 * 120.0 / 90.0)
    P("  F04-P006 (b) slips, second rotor taken from rest: engine work %s J; heat %s J"
      % (F(w_rest), F(w_rest - 0.5 * 2.4 * 120.0 ** 2)))
    P("  largest disagreement between routes for the added cases: %.2e" % max(d for _, _, d in ROWS[first_new:]))

    head("12. LESSON SCREENS, runtime wave 2: values that no fixture entry holds (lines above keep their numbers)")
    for key, value, unit in lesson_values():
        P("  %s = %s %s" % (key, F(value), unit))

    P("end of output")
