#!/usr/bin/env python3
"""V01 Free undamped vibration: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, and nothing
here imports the chapter reference script (chapters/CH06-dynamics/reference/ch06_vibrations_reference.py).
It is a second, separate implementation written for topics/V01-free-undamped-vibration/SSOT.md.

It does three things:
  1. prints every V01 fixture value at full double precision (the chapter output prints 5 to 7
     significant figures, too few for the 1e-9 relative fixture tolerance of plan rule VM4);
  2. computes the numbers the chapter output does not hold: the new worked and practice cases
     V01-P003, V01-P004, V01-P008, the energy steps added to V01-P001 and V01-P005, the eight
     assessment items V01-P101 to V01-P108 with the values of their common slips, the boundary
     and invalid cases, the trace sampling bound and the fixed plot scales;
  3. checks, value by value, that the chapter output line cited by the SSOT prints the same number
     as this script after rounding to the digits printed there.

Routes (no route shares a formula with another for the same quantity):
  A  closed form: x = x0 cos(wn t) + (v0/wn) sin(wn t), wn = sqrt(k/m), and the formulas of the SSOT;
  B  state-transition matrix exp(A t) for A = [[0, 1], [-k/m, 0]], by Taylor series with scaling and
     squaring: no sine, cosine or square root of k/m is used;
  C  fixed-step classical Runge-Kutta integration of m x'' + k x = 0 (or with gravity for a hanging
     mass), periods from timed zero crossings;
  Q  Simpson quadrature of the polar second moment 2 pi int r^3 dr (for the solid shaft);
  S  a search (golden section or bisection) on route B.

Run (Windows, this machine):  py -3.11 -B v01_reference.py > v01_reference_output.txt
Run (elsewhere):              python3 -B v01_reference.py > v01_reference_output.txt

Convention V-x-eq-v1 (chapter plan VC1, VC2): x from static equilibrium, positive to the right
(or up); velocity and acceleration positive the same way; twist angle counter-clockwise positive
seen from the free end of the shaft (VC5). SI inside; mm, degrees and Hz only when printed.
Phase psi: x = X cos(wn t - psi), psi = atan2(v0/wn, x0), in (-180, 180] degrees.
"""
import math
import os
import sys

G0 = 9.80665          # standard gravity, m/s2 (chapter plan VS4; faculty item FV-11)
TAU = 2.0 * math.pi
DEG = math.pi / 180.0
MM = 1000.0

WORST = {}
ORDER = []


def note(q, a, b, scale, where):
    d = abs(a - b) / scale
    if q not in WORST:
        ORDER.append(q)
        WORST[q] = (0.0, "")
    if d >= WORST[q][0]:
        WORST[q] = (d, where)
    return d


def P(*a):
    print(*a)


def F(x):
    """Full precision for a fixture value."""
    return "%.15g" % x


def head(t):
    P("=" * 100)
    P(t)


# ---------------------------------------------------------------------------------------------
# Route A: closed form
# ---------------------------------------------------------------------------------------------
def a_wn(m, k):
    return math.sqrt(k / m)


def a_state(m, k, x0, v0, t):
    w = math.sqrt(k / m)
    c, s = math.cos(w * t), math.sin(w * t)
    return x0 * c + (v0 / w) * s, -x0 * w * s + v0 * c


def a_amp(m, k, x0, v0):
    return math.hypot(x0, v0 / math.sqrt(k / m))


def a_psi(m, k, x0, v0):
    return math.atan2(v0 / math.sqrt(k / m), x0)


def a_first_peak(m, k, x0, v0):
    """First time t >= 0 at which x = +X."""
    psi = a_psi(m, k, x0, v0)
    if psi < 0.0:
        psi += TAU
    return psi / math.sqrt(k / m)


# ---------------------------------------------------------------------------------------------
# Route B: exp(A t) by Taylor series with scaling and squaring (no trig, no sqrt of k/m)
# ---------------------------------------------------------------------------------------------
def mat_mul(p, q):
    return [[p[0][0] * q[0][0] + p[0][1] * q[1][0], p[0][0] * q[0][1] + p[0][1] * q[1][1]],
            [p[1][0] * q[0][0] + p[1][1] * q[1][0], p[1][0] * q[0][1] + p[1][1] * q[1][1]]]


def b_transition(m, k, t):
    w2 = k / m
    a = [[0.0, t], [-w2 * t, 0.0]]
    norm = max(abs(t), abs(w2 * t))
    s = 0
    while norm / (2 ** s) > 0.25:
        s += 1
    sc = 1.0 / (2 ** s)
    a = [[a[0][0] * sc, a[0][1] * sc], [a[1][0] * sc, a[1][1] * sc]]
    res = [[1.0, 0.0], [0.0, 1.0]]
    term = [[1.0, 0.0], [0.0, 1.0]]
    for n in range(1, 40):
        term = mat_mul(term, a)
        term = [[term[0][0] / n, term[0][1] / n], [term[1][0] / n, term[1][1] / n]]
        res = [[res[0][0] + term[0][0], res[0][1] + term[0][1]],
               [res[1][0] + term[1][0], res[1][1] + term[1][1]]]
    for _ in range(s):
        res = mat_mul(res, res)
    return res


def b_state(m, k, x0, v0, t):
    e = b_transition(m, k, t)
    return e[0][0] * x0 + e[0][1] * v0, e[1][0] * x0 + e[1][1] * v0


# ---------------------------------------------------------------------------------------------
# Route C: fixed-step RK4, with an optional constant force (gravity)
# ---------------------------------------------------------------------------------------------
def c_step(m, k, f, x, v, h):
    def acc(xx):
        return (f - k * xx) / m
    a1 = acc(x)
    x2, v2 = x + 0.5 * h * v, v + 0.5 * h * a1
    a2 = acc(x2)
    x3, v3 = x + 0.5 * h * v2, v + 0.5 * h * a2
    a3 = acc(x3)
    x4, v4 = x + h * v3, v + h * a3
    a4 = acc(x4)
    return x + h * (v + 2 * v2 + 2 * v3 + v4) / 6.0, v + h * (a1 + 2 * a2 + 2 * a3 + a4) / 6.0


def c_period(m, k, x0, v0, t_end, f=0.0, h=None):
    """Mean period from downward crossings of the mean position f/k, with turning points.
    Returns (period, list of turning-point displacements)."""
    if h is None:
        h = (TAU * math.sqrt(m / k)) / 20000.0
    xm = f / k
    x, v = x0, v0
    cross, turns = [], []
    n = int(t_end / h)
    for i in range(n):
        xn, vn = c_step(m, k, f, x, v, h)
        a = (f - k * x) / m
        # downward crossing of the mean position: refine with a local cubic
        if x - xm > 0.0 >= xn - xm:
            dt = -(x - xm) / v
            for _ in range(6):
                jerk = -k * v / m
                g = (x - xm) + v * dt + 0.5 * a * dt * dt + jerk * dt ** 3 / 6.0
                dg = v + a * dt + 0.5 * jerk * dt * dt
                dt -= g / dg
            cross.append(i * h + dt)
        # turning point: velocity changes sign
        if (v > 0.0 >= vn) or (v < 0.0 <= vn):
            dt = -v / a
            for _ in range(6):
                jerk = -k * v / m
                snap = -k * a / m
                g = v + a * dt + 0.5 * jerk * dt * dt + snap * dt ** 3 / 6.0
                dg = a + jerk * dt + 0.5 * snap * dt * dt
                dt -= g / dg
            jerk = -k * v / m
            snap = -k * a / m
            turns.append(x + v * dt + 0.5 * a * dt * dt + jerk * dt ** 3 / 6.0 + snap * dt ** 4 / 24.0)
        x, v = xn, vn
    T = (cross[-1] - cross[0]) / (len(cross) - 1)
    return T, turns


# ---------------------------------------------------------------------------------------------
# Searches on route B
# ---------------------------------------------------------------------------------------------
def bisect(f, lo, hi, it=200):
    flo = f(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (flo <= 0.0) == (fm <= 0.0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def golden_max(f, lo, hi, it=200):
    g = (math.sqrt(5.0) - 1.0) / 2.0
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc > fd:
            hi, d, fd = d, c, fc
            c = hi - g * (hi - lo)
            fc = f(c)
        else:
            lo, c, fc = c, d, fd
            d = lo + g * (hi - lo)
            fd = f(d)
    x = 0.5 * (lo + hi)
    return x, f(x)


def b_first_peak(m, k, x0, v0):
    """Route S on B: first time x reaches its largest positive value, and that value.
    Bracket by a scan of 4000 points over 1.2 periods (the period is taken from route C timing
    only to size the scan, never as an answer)."""
    Tguess, _ = c_period(m, k, 1.0, 0.0, 2.2 * TAU * math.sqrt(m / k))
    n = 4000
    best_i, best = 0, -1e300
    for i in range(n + 1):
        t = 1.2 * Tguess * i / n
        x, _ = b_state(m, k, x0, v0, t)
        if x > best:
            best_i, best = i, x
    lo = max(0.0, 1.2 * Tguess * (best_i - 1) / n)
    hi = 1.2 * Tguess * (best_i + 1) / n
    if best_i == 0:
        return 0.0, b_state(m, k, x0, v0, 0.0)[0]
    return golden_max(lambda t: b_state(m, k, x0, v0, t)[0], lo, hi)


def b_speed_at(m, k, x0, v0, xt, sign):
    """Route S on B: the speed the first time x passes xt moving in direction sign (+1 or -1)."""
    Tguess, _ = c_period(m, k, 1.0, 0.0, 2.2 * TAU * math.sqrt(m / k))
    n = 8000
    prev_t, prev_x = 0.0, b_state(m, k, x0, v0, 0.0)[0]
    for i in range(1, n + 1):
        t = 1.5 * Tguess * i / n
        x, v = b_state(m, k, x0, v0, t)
        if (prev_x - xt) * (x - xt) <= 0.0 and v * sign > 0.0 and prev_t != t:
            tc = bisect(lambda tt: b_state(m, k, x0, v0, tt)[0] - xt, prev_t, t)
            return tc, abs(b_state(m, k, x0, v0, tc)[1])
        prev_t, prev_x = t, x
    raise RuntimeError("no crossing")


# ---------------------------------------------------------------------------------------------
# Solid shaft: polar second moment by formula and by Simpson quadrature
# ---------------------------------------------------------------------------------------------
def a_polar(d):
    return math.pi * d ** 4 / 32.0


def q_polar(d, n=1000):
    R = d / 2.0
    h = R / n
    s = 0.0
    for i in range(n + 1):
        r = i * h
        w = 1 if i in (0, n) else (4 if i % 2 else 2)
        s += w * r ** 3
    return TAU * s * h / 3.0


# ---------------------------------------------------------------------------------------------
# Reporting helpers
# ---------------------------------------------------------------------------------------------
def free_case(tag, m, k, x0, v0, times=(), speed_at=None, label=("x", "m", "v", "m/s")):
    """Full report of one free case by routes A, B and C."""
    wn = a_wn(m, k)
    fn, Tn = wn / TAU, TAU / wn
    X = a_amp(m, k, x0, v0)
    E = 0.5 * k * X * X
    names = ("m", "k", "x0", "v0") if label[0] == "x" else ("J", "kt", "theta0", "omega0")
    P("[%s] %s=%s %s=%s %s=%s %s=%s (SI)" % (tag, names[0], F(m), names[1], F(k), names[2], F(x0), names[3], F(v0)))
    if X > 0.0:
        Tc, _ = c_period(m, k, x0, v0, 6.0 * Tn)
        note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", Tn, Tc, Tn, tag)
        P("    wn=%s rad/s  fn=%s Hz  Tn=%s s   (C: timed period %s s)" % (F(wn), F(fn), F(Tn), F(Tc)))
    else:
        P("    wn=%s rad/s  fn=%s Hz  Tn=%s s   (C: no motion to time)" % (F(wn), F(fn), F(Tn)))
    if X > 0.0:
        psi = a_psi(m, k, x0, v0)
        tpk = a_first_peak(m, k, x0, v0)
        tpk_b, xpk_b = b_first_peak(m, k, x0, v0)
        note("amplitude: hypot (A) / largest x on route B by search (S)", X, xpk_b, X, tag)
        note("time of first positive peak: psi/wn (A) / search on route B (S)", tpk, tpk_b, Tn, tag)
        # energy route for X, from route B state at an arbitrary time
        xb, vb = b_state(m, k, x0, v0, 0.37 * Tn)
        Xe = math.sqrt((k * xb * xb + m * vb * vb) / k)
        note("amplitude: hypot (A) / energy of route B state (B)", X, Xe, X, tag)
        P("    %s/wn=%s %s  X=%s %s  psi=%s rad = %s deg  first +X at t=%s s (S: %s s)"
          % (names[3], F(v0 / wn), label[1], F(X), label[1], F(psi), F(psi / DEG), F(tpk), F(tpk_b)))
    else:
        P("    X=0: the mass stays at rest; psi and the first peak are not defined")
    P("    vmax=wn X=%s %s  amax=wn^2 X=%s %s2  E=%s X^2/2=%s J  (start: %s J)"
      % (F(wn * X), label[3], F(wn * wn * X), label[3], names[1], F(E), F(0.5 * k * x0 * x0 + 0.5 * m * v0 * v0)))
    if label[0] == "x":
        P("    if hung vertically: d_st = m g / k = %s m" % F(m * G0 / k))
    for t in times:
        xa, va = a_state(m, k, x0, v0, t)
        xb, vb = b_state(m, k, x0, v0, t)
        note("displacement: closed form (A) / transition matrix (B)", xa, xb, max(X, 1e-300), tag)
        note("velocity: closed form (A) / transition matrix (B)", va, vb, max(wn * X, 1e-300), tag)
        pe, ke = 0.5 * k * xa * xa, 0.5 * m * va * va
        P("    t=%s s: %s=%s %s (B %s)  %s=%s %s (B %s)  spring E=%s J  motion E=%s J"
          % (F(t), label[0], F(xa), label[1], F(xb), label[2], F(va), label[3], F(vb), F(pe), F(ke)))
    if speed_at is not None:
        xt, sign = speed_at
        va = wn * math.sqrt(X * X - xt * xt)
        tc, vb = b_speed_at(m, k, x0, v0, xt, sign)
        note("speed at a position: energy (A) / search on route B (S)", va, vb, wn * X, tag)
        P("    speed passing x=%s m (moving %s): energy route %s m/s; route B at t=%s s: %s m/s"
          % (F(xt), "right" if sign > 0 else "left", F(va), F(tc), F(vb)))
    return wn, X


def check_chapter(lines, rows):
    """Confirm that a cited chapter output line prints the same number as this script."""
    bad = 0
    for ln, token in rows:
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %3d contains %-28s %s" % (ln, repr(token), "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n")
    P("V01 Free undamped vibration: topic-local reference numbers. Ideal linear model, not measurements.")
    P("SI unless a unit is printed. Full precision is %.15g. g = 9.80665 m/s2.")

    # -----------------------------------------------------------------------------------------
    head("1. PRESET RIG (chapter plan 6.1 heading 5): m=2.5 kg, k=1000 N/m")
    m, k = 2.5, 1000.0
    wn = a_wn(m, k)
    Tn = TAU / wn
    free_case("V01-F1 preset, release 20 mm at rest", m, k, 0.020, 0.0,
              times=(0.125 * Tn, 0.25 * Tn, 0.5 * Tn, Tn, 5 * Tn))
    P("    rev/min with one swing per turn: %s" % F(wn * 60.0 / TAU))
    P("    equal shares of energy at x = X/sqrt(2) = %s m" % F(0.020 / math.sqrt(2.0)))
    for amp in (0.010, 0.030):
        Tc, _ = c_period(m, k, amp, 0.0, 6.0 * Tn)
        note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", Tn, Tc, Tn, "release %g" % amp)
        P("    release %s m at rest: timed period (C) %s s; formula %s s" % (F(amp), F(Tc), F(Tn)))
    P("-- hanging the preset rig: route C with gravity, released at rest from the unstretched length")
    dst = m * G0 / k
    Tc, turns = c_period(m, k, 0.0, 0.0, 6.0 * Tn, f=m * G0)
    mean_rest = 0.5 * (turns[0] + turns[1])
    note("static deflection: m g / k (A) / mean of turning points of RK4 with gravity (C)", dst, mean_rest, dst,
         "preset hung")
    note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", TAU / math.sqrt(G0 / dst), Tc, Tn,
         "preset hung")
    P("    d_st = m g/k = %s m; RK4 rest position (mean of turning points) %s m" % (F(dst), F(mean_rest)))
    P("    sqrt(g/d_st) = %s rad/s; RK4 timed period with gravity %s s (2 pi/wn = %s s)"
      % (F(math.sqrt(G0 / dst)), F(Tc), F(Tn)))
    P("-- second start (Experiment activity 1, More): x0=12 mm, v0=+0.32 m/s")
    free_case("V01-F2 second start", m, k, 0.012, 0.32, times=(0.05, 0.10))
    P("-- what-ifs (release 20 mm at rest)")
    for tag, mm_, kk in (("V01-F3 four times the mass", 10.0, 1000.0),
                         ("V01-F4 four times the stiffness", 2.5, 4000.0),
                         ("V01-F5 twice the mass", 5.0, 1000.0),
                         ("V01-F6 half the mass", 1.25, 1000.0)):
        free_case(tag, mm_, kk, 0.020, 0.0)

    # -----------------------------------------------------------------------------------------
    head("2. WORKED AND PRACTICE CASES")
    free_case("V01-P001 (plan V01-W1)", 5.0, 4500.0, 0.008, -0.45, times=(0.05,), speed_at=(0.008, +1))
    P("    the start itself is at x=+8 mm with speed 0.45 m/s: the energy route must give 0.45 m/s there")
    P("-- V01-P002 (plan V01-W2): machine of 120 kg settles 6.0 mm on its springs")
    dst = 0.006
    wnA = math.sqrt(G0 / dst)
    kA = 120.0 * G0 / dst
    Tc, turns = c_period(120.0, kA, 0.0, 0.0, 6.0 * TAU / wnA, f=120.0 * G0)
    note("static deflection: m g / k (A) / mean of turning points of RK4 with gravity (C)", dst,
         0.5 * (turns[0] + turns[1]), dst, "V01-P002")
    note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", TAU / wnA, Tc, TAU / wnA, "V01-P002")
    P("    wn=sqrt(g/d_st)=%s rad/s fn=%s Hz Tn=%s s  k=m g/d_st=%s N/m  (C: period %s s)"
      % (F(wnA), F(wnA / TAU), F(TAU / wnA), F(kA), F(Tc)))
    P("    with g=9.81 instead: wn=%s rad/s" % F(math.sqrt(9.81 / dst)))

    P("-- V01-P003 (new worked, torsional): disc J=0.06 kg.m2 on a solid steel shaft d=12 mm, L=0.6 m,")
    P("   G=80 GPa, other end held; twisted 3 deg and released at rest")
    J, d, L, Gs = 0.06, 0.012, 0.6, 80e9
    JpA, JpQ = a_polar(d), q_polar(d)
    note("polar second moment: pi d^4/32 (A) / Simpson quadrature (Q)", JpA, JpQ, JpA, "V01-P003")
    kt = Gs * JpA / L
    P("    Jp=%s m4 (Q: %s)  kt=G Jp/L=%s N.m/rad" % (F(JpA), F(JpQ), F(kt)))
    th0 = 3.0 * DEG
    w3, _ = free_case("V01-P003", J, kt, th0, 0.0, times=(0.005, 0.010), label=("theta", "rad", "omega", "rad/s"))
    P("    angle after 0.005 s = %s deg; after 0.010 s = %s deg"
      % (F(a_state(J, kt, th0, 0.0, 0.005)[0] / DEG), F(a_state(J, kt, th0, 0.0, 0.010)[0] / DEG)))
    P("    greatest angular speed wn theta0 = %s rad/s; energy kt th0^2/2 = %s J" % (F(w3 * th0), F(0.5 * kt * th0 ** 2)))

    P("-- V01-P004 (new worked, scaling): a rig swings once every 0.40 s")
    T0 = 0.40
    P("    (a) pull doubled: Tn unchanged = %s s" % F(T0))
    Ta = T0 * math.sqrt(1.5)
    # route B: any rig with this period; take m=1 kg and k = m (2 pi/T0)^2, then 1.5 m
    m0 = 1.0
    k0 = m0 * (TAU / T0) ** 2
    Tb, _ = c_period(1.5 * m0, k0, 0.01, 0.0, 6.0 * Ta)
    note("scaled period: ratio rule (A) / timed RK4 of a rig with that period (C)", Ta, Tb, Ta, "V01-P004 b")
    P("    (b) mass 1.5 times: Tn = 0.40 sqrt(1.5) = %s s  (C: %s s)" % (F(Ta), F(Tb)))
    P("    (c) stiffness factor that restores 0.40 s with the heavier mass: %s" % F(1.5))
    Tc2, _ = c_period(1.5 * m0, 1.5 * k0, 0.01, 0.0, 6.0 * T0)
    note("scaled period: ratio rule (A) / timed RK4 of a rig with that period (C)", T0, Tc2, T0, "V01-P004 c")
    P("    (c) check, mass and stiffness both 1.5 times (C): %s s" % F(Tc2))
    P("    slips: period 1.5 times = %s s; period / sqrt(1.5) = %s s" % (F(1.5 * T0), F(T0 / math.sqrt(1.5))))

    free_case("V01-P005 (plan V01-P1)", 0.8, 500.0, -0.007, 0.6, times=(0.10,), speed_at=(0.015, +1))

    P("-- V01-P006 (plan V01-P2): disc J=0.25 kg.m2 on a steel shaft d=20 mm, L=0.5 m, G=80 GPa, twisted 2 deg")
    J, d, L = 0.25, 0.020, 0.5
    JpA, JpQ = a_polar(d), q_polar(d)
    note("polar second moment: pi d^4/32 (A) / Simpson quadrature (Q)", JpA, JpQ, JpA, "V01-P006")
    kt = Gs * JpA / L
    P("    Jp=%s m4 (Q: %s)  kt=%s N.m/rad" % (F(JpA), F(JpQ), F(kt)))
    th0 = 2.0 * DEG
    w6, _ = free_case("V01-P006", J, kt, th0, 0.0, times=(0.01,), label=("theta", "rad", "omega", "rad/s"))
    P("    angle after 0.01 s = %s deg; greatest angular speed %s rad/s"
      % (F(a_state(J, kt, th0, 0.0, 0.01)[0] / DEG), F(w6 * th0)))

    P("-- V01-P007 (plan V01-P3): a motor settles 2.5 mm on its mounts")
    dst = 0.0025
    w7 = math.sqrt(G0 / dst)
    mtest = 40.0
    Tc, _ = c_period(mtest, mtest * G0 / dst, 0.0, 0.0, 6.0 * TAU / w7, f=mtest * G0)
    note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", TAU / w7, Tc, TAU / w7, "V01-P007")
    P("    wn=%s rad/s fn=%s Hz Tn=%s s rev/min=%s  (C, any mass, here 40 kg: period %s s)"
      % (F(w7), F(w7 / TAU), F(TAU / w7), F(w7 * 60 / TAU), F(Tc)))

    P("-- V01-P008 (new practice, scaling): a rig vibrates at 5.0 Hz; spring 4 times as stiff, mass 2 times")
    f0 = 5.0
    fa = f0 * math.sqrt(4.0 / 2.0)
    m0 = 1.0
    k0 = m0 * (TAU * f0) ** 2
    Tb, _ = c_period(2.0 * m0, 4.0 * k0, 0.01, 0.0, 6.0 / fa)
    note("scaled period: ratio rule (A) / timed RK4 of a rig with that period (C)", 1.0 / fa, Tb, 1.0 / fa,
         "V01-P008")
    P("    new fn = 5 sqrt(4/2) = %s Hz (C: %s Hz); new Tn = %s s" % (F(fa), F(1.0 / Tb), F(1.0 / fa)))
    P("    mass factor (from the original) that brings 5.0 Hz back with the new spring: %s" % F(4.0))
    Tb2, _ = c_period(4.0 * m0, 4.0 * k0, 0.01, 0.0, 6.0 / f0)
    note("scaled period: ratio rule (A) / timed RK4 of a rig with that period (C)", 1.0 / f0, Tb2, 1.0 / f0,
         "V01-P008 back")
    P("    check (C), mass 4 times and spring 4 times: %s Hz" % F(1.0 / Tb2))
    P("    slips: 5 x 4/2 = %s Hz; 5 x sqrt(2/4) = %s Hz" % (F(f0 * 2.0), F(f0 * math.sqrt(0.5))))

    # -----------------------------------------------------------------------------------------
    head("3. ASSESSMENT ITEMS (unseen; not shown in Solved problems)")
    P("-- V01-P101 (LO1): disc J=0.032 kg.m2 on a shaft of torsional stiffness kt=800 N.m/rad")
    w = math.sqrt(800.0 / 0.032)
    Tc, _ = c_period(0.032, 800.0, 0.01, 0.0, 6.0 * TAU / w)
    note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", TAU / w, Tc, TAU / w, "V01-P101")
    P("    wn=%s rad/s fn=%s Hz Tn=%s s (C: %s s)" % (F(w), F(w / TAU), F(TAU / w), F(Tc)))
    P("    slips: wn given as Hz = %s; sqrt(J/kt) = %s; fn = wn x 2 pi = %s"
      % (F(w), F(math.sqrt(0.032 / 800.0)), F(w * TAU)))
    P("-- V01-P102 (LO1): a pump of 60 kg settles 4.0 mm when lowered onto its mounts")
    dst = 0.004
    w = math.sqrt(G0 / dst)
    kk = 60.0 * G0 / dst
    Tc, turns = c_period(60.0, kk, 0.0, 0.0, 6.0 * TAU / w, f=60.0 * G0)
    note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", TAU / w, Tc, TAU / w, "V01-P102")
    note("static deflection: m g / k (A) / mean of turning points of RK4 with gravity (C)", dst,
         0.5 * (turns[0] + turns[1]), dst, "V01-P102")
    P("    wn=%s rad/s fn=%s Hz Tn=%s s k=%s N/m (C: period %s s)" % (F(w), F(w / TAU), F(TAU / w), F(kk), F(Tc)))
    P("    with g=9.81: wn=%s rad/s fn=%s Hz" % (F(math.sqrt(9.81 / dst)), F(math.sqrt(9.81 / dst) / TAU)))
    P("    slips: d_st left in mm: sqrt(9.80665/4)=%s rad/s; fn=%s Hz" % (F(math.sqrt(G0 / 4.0)),
                                                                     F(math.sqrt(G0 / 4.0) / TAU)))
    free_case("V01-P103 (LO2)", 3.0, 2700.0, 0.005, 0.36, times=(0.08,))
    P("    slips: X = x0 + v0/wn = %s m; v0/wn ignored, X = %s m; v0 not divided by wn, X = %s m"
      % (F(0.005 + 0.36 / 30.0), F(0.005), F(math.hypot(0.005, 0.36))))
    w = 30.0
    P("    slip: x(0.08) with v0 term dropped = %s m; with wn t read in degrees = %s m"
      % (F(0.005 * math.cos(w * 0.08)), F(0.005 * math.cos(w * 0.08 * DEG) + 0.012 * math.sin(w * 0.08 * DEG))))
    free_case("V01-P104 (LO2)", 0.5, 800.0, 0.0, -0.6, times=(0.03, TAU / 40.0 / 4.0))
    # time of first leftmost point: route S on B (largest -x)
    tl, xl = golden_max(lambda t: -b_state(0.5, 800.0, 0.0, -0.6, t)[0], 0.0, 0.08)
    note("time of first leftmost point: Tn/4 (A) / search on route B (S)", TAU / 40.0 / 4.0, tl, TAU / 40.0, "V01-P104")
    P("    first leftmost point at Tn/4=%s s (S: %s s, x=%s m)" % (F(TAU / 40.0 / 4.0), F(tl), F(-xl)))
    P("    slip: sign lost, x(0.03)=%s m" % F(0.015 * math.sin(40.0 * 0.03)))

    P("-- V01-P105 (LO3): period 0.30 s; mass 2.25 times, spring unchanged")
    T0 = 0.30
    Tn5 = T0 * math.sqrt(2.25)
    m0, k0 = 1.0, (TAU / T0) ** 2
    Tc, _ = c_period(2.25 * m0, k0, 0.01, 0.0, 6.0 * Tn5)
    note("scaled period: ratio rule (A) / timed RK4 of a rig with that period (C)", Tn5, Tc, Tn5, "V01-P105")
    P("    new Tn = %s s (C: %s s); slips: 0.30 x 2.25 = %s s; 0.30 / 1.5 = %s s"
      % (F(Tn5), F(Tc), F(T0 * 2.25), F(T0 / 1.5)))
    P("-- V01-P106 (LO3): rig m=1.5 kg, k=2400 N/m; which changes leave the period unchanged?")
    base = TAU / math.sqrt(2400.0 / 1.5)
    opts = (("a pull twice as far", 1.5, 2400.0, 0.02),
            ("b mass doubled", 3.0, 2400.0, 0.01),
            ("c mass and stiffness doubled", 3.0, 4800.0, 0.01),
            ("d hung vertically", 1.5, 2400.0, None),
            ("e stiffness doubled", 1.5, 4800.0, 0.01))
    P("    as built: Tn = %s s" % F(base))
    for lab, mm_, kk, amp in opts:
        if amp is None:
            Tc, turns = c_period(mm_, kk, 0.0, 0.0, 6.0 * base, f=mm_ * G0)
            P("    %-30s Tn (C, with gravity) = %s s, rests %s m lower" % (lab, F(Tc), F(0.5 * (turns[0] + turns[1]))))
            note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", base, Tc, base, "V01-P106 d")
        else:
            Ta = TAU / math.sqrt(kk / mm_)
            Tc, _ = c_period(mm_, kk, amp, 0.0, 6.0 * Ta)
            note("natural period: 2 pi/wn (A) / timed crossings of RK4 (C)", Ta, Tc, Ta, "V01-P106 " + lab[0])
            P("    %-30s Tn = %s s (C: %s s)" % (lab, F(Ta), F(Tc)))
    free_case("V01-P107 (LO4)", 1.2, 750.0, 0.024, 0.0, speed_at=(0.012, -1))
    P("    slip: half the greatest speed = %s m/s" % F(0.5 * 25.0 * 0.024))
    P("-- V01-P108 (LO4): m=2 kg, k=1800 N/m, swinging with amplitude 30 mm")
    X = 0.030
    E = 0.5 * 1800.0 * X * X
    xe = X / math.sqrt(2.0)
    # route S on B: time at which spring energy equals motion energy, released from X at rest
    te = bisect(lambda t: (lambda s: 0.5 * 1800.0 * s[0] ** 2 - 0.5 * 2.0 * s[1] ** 2)(b_state(2.0, 1800.0, X, 0.0, t)),
                0.0, 0.25 * TAU / 30.0)
    xb = b_state(2.0, 1800.0, X, 0.0, te)[0]
    note("equal-energy position: X/sqrt 2 (A) / search on route B (S)", xe, xb, X, "V01-P108")
    P("    total E = %s J; each share %s J; x = X/sqrt 2 = %s m (S: %s m at t=%s s)"
      % (F(E), F(0.5 * E), F(xe), F(xb), F(te)))
    P("    slip: X/2 = %s m (spring share there %s J)" % (F(0.5 * X), F(0.5 * 1800.0 * (0.5 * X) ** 2)))

    # -----------------------------------------------------------------------------------------
    head("4. BOUNDARY AND INVALID CASES")
    P("-- V01-F12 zero amplitude: m=2.5, k=1000, x0=0, v0=0")
    free_case("V01-F12", 2.5, 1000.0, 0.0, 0.0, times=(0.1,))
    P("-- V01-F13 cross-field limit: m=2.5, k=1000, x0=0, v0=25 m/s")
    P("    v0/wn = %s m, amplitude %s m > 1 m limit -> invalid-input" % (F(25.0 / 20.0), F(a_amp(2.5, 1000.0, 0.0, 25.0))))
    P("    largest v0 from rest position inside the limit: %s m/s" % F(1.0 * 20.0))
    P("-- V01-F10 negative stiffness k=-1000, m=2.5, x0=20 mm (outside the model; for the message only)")
    t2 = math.acosh(2.0) / 20.0
    xc = 0.020
    x, v = 0.020, 0.0
    n = 10000
    h = 0.1 / n
    for _ in range(n):
        x, v = c_step(2.5, -1000.0, 0.0, x, v, h)
    note("negative stiffness: cosh closed form (A) / RK4 (C)", 0.020 * math.cosh(2.0), x, 0.020 * math.cosh(2.0),
         "t=0.1 s")
    P("    doubling time acosh(2)/20 = %s s; x(0.1 s) = %s m (C: %s m)" % (F(t2), F(0.020 * math.cosh(2.0)), F(x)))

    # -----------------------------------------------------------------------------------------
    head("5. SAMPLING AND PLOT SCALES")
    s = 1.0 - math.cos(math.pi / 200.0)
    # check by brute force: largest gap between a sinusoid and its chord over one sample interval
    worst = 0.0
    dphi = TAU / 200.0
    for j in range(200):
        p0 = j * dphi
        for q in range(1, 100):
            u = q / 100.0
            chord = (1 - u) * math.cos(p0) + u * math.cos(p0 + dphi)
            worst = max(worst, abs(math.cos(p0 + u * dphi) - chord))
    P("    trace drawn through 200 samples per period: largest chord error 1 - cos(pi/200) = %s of X"
      " (scan: %s)" % (F(s), F(worst)))
    Tp = TAU / 20.0
    P("    time axis: five preset periods = %s s" % F(5 * Tp))
    for lab, Tcase in (("preset", Tp), ("four times the mass", TAU / 10.0), ("four times the stiffness", TAU / 40.0)):
        nint = 200 * math.ceil(5 * Tp / Tcase - 1e-12)
        P("    %-26s Tn=%s s  periods on the axis %s  intervals %d  step %s s"
          % (lab, F(Tcase), F(5 * Tp / Tcase), nint, F(5 * Tp / nint)))
    P("    activity 1 displacement half-height: 30 mm / 0.8 = %s mm" % F(30.0 / 0.8))
    P("    activity 2 and 3 displacement half-height: 20 mm / 0.8 = %s mm" % F(20.0 / 0.8))
    P("    activity 3 energy bar full scale: 0.2 J / 0.8 = %s J" % F(0.2 / 0.8))
    P("    slow-motion factor 4 (chapter plan VP7, a proposal): one preset swing lasts %s s on screen" % F(4 * Tp))

    # -----------------------------------------------------------------------------------------
    head("6. STARTER HAND-CHECK (V01-F0): m=2, k=200, x0=0.01, v0=0; stated wn=10, E=0.01 J, x(pi/20)=0")
    xa, _ = a_state(2.0, 200.0, 0.01, 0.0, math.pi / 20.0)
    xb, _ = b_state(2.0, 200.0, 0.01, 0.0, math.pi / 20.0)
    P("    wn=%s rad/s  E=%s J  x(pi/20)=%s m (A), %s m (B)"
      % (F(a_wn(2.0, 200.0)), F(0.5 * 200.0 * 0.01 ** 2), "%.3e" % xa, "%.3e" % xb))
    ok = abs(a_wn(2.0, 200.0) - 10.0) < 1e-12 and abs(0.5 * 200 * 1e-4 - 0.01) < 1e-15 and abs(xa) < 1e-15 \
        and abs(xb) < 1e-12
    P("    -> %s" % ("CORRECT" if ok else "NOT CORRECT"))

    # -----------------------------------------------------------------------------------------
    head("7. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH06-dynamics/reference/ch06_vibrations_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH06-dynamics", "reference",
                        "ch06_vibrations_reference_output.txt")
    with open(path, encoding="ascii") as fh:
        lines = fh.read().split("\n")
    rows = [
        (6, "wn=%.6f" % 20.0), (6, "fn=%.6f" % (20.0 / TAU)), (6, "Tn=%.6f" % (TAU / 20.0)),
        (7, "%.4f mm lower" % (2.5 * G0 / 1000.0 * MM)),
        (8, "total energy %.6f J" % 0.2), (8, "greatest speed %.6f" % 0.4),
        (11, "%+10.5f" % (a_state(2.5, 1000.0, 0.02, 0.0, TAU / 20.0 / 8)[0] * MM)),
        (11, "%+9.5f" % a_state(2.5, 1000.0, 0.02, 0.0, TAU / 20.0 / 8)[1]),
        (22, "amplitude X=%.5f mm" % (a_amp(2.5, 1000.0, 0.012, 0.32) * MM)),
        (22, "psi=%.5f deg" % (a_psi(2.5, 1000.0, 0.012, 0.32) / DEG)),
        (22, "first peak at t=%.6f" % a_first_peak(2.5, 1000.0, 0.012, 0.32)),
        (24, "x=%+.5f mm" % (a_state(2.5, 1000.0, 0.012, 0.32, 0.05)[0] * MM)),
        (25, "x=%+.5f mm" % (a_state(2.5, 1000.0, 0.012, 0.32, 0.10)[0] * MM)),
        (25, "v=%+.5f m/s" % a_state(2.5, 1000.0, 0.012, 0.32, 0.10)[1]),
        (28, "wn=%.5f" % 10.0), (28, "Tn=%.5f" % (TAU / 10.0)),
        (29, "wn=%.5f" % 40.0), (29, "Tn=%.5f" % (TAU / 40.0)), (29, "E=%.5f" % 0.8),
        (30, "Tn=%.5f" % (TAU / math.sqrt(200.0))), (31, "Tn=%.5f" % (TAU / math.sqrt(800.0))),
        (34, "psi=%.4f deg" % (a_psi(5.0, 4500.0, 0.008, -0.45) / DEG)),
        (35, "x(0.05 s)=%+.5f mm" % (a_state(5.0, 4500.0, 0.008, -0.45, 0.05)[0] * MM)),
        (35, "v(0.05 s)=%+.5f m/s" % a_state(5.0, 4500.0, 0.008, -0.45, 0.05)[1]),
        (35, "E=%.6f J" % (0.5 * 4500.0 * a_amp(5.0, 4500.0, 0.008, -0.45) ** 2)),
        (37, "wn=sqrt(g/d_st)=%.5f" % math.sqrt(G0 / 0.006)), (37, "k=m g/d_st=%.2f" % (120 * G0 / 0.006)),
        (39, "psi=%.4f deg" % (a_psi(0.8, 500.0, -0.007, 0.6) / DEG)),
        (40, "x(0.10 s)=%+.5f mm" % (a_state(0.8, 500.0, -0.007, 0.6, 0.10)[0] * MM)),
        (40, "v(0.10 s)=%+.5f m/s" % a_state(0.8, 500.0, -0.007, 0.6, 0.10)[1]),
        (40, "E=%.6f J" % (0.5 * 500.0 * a_amp(0.8, 500.0, -0.007, 0.6) ** 2)),
        (42, "kt=G Jp/L=%.4f" % (80e9 * a_polar(0.02) / 0.5)),
        (42, "wn=%.5f" % math.sqrt(80e9 * a_polar(0.02) / 0.5 / 0.25)),
        (43, "angle after 0.01 s %+.5f deg"
         % (a_state(0.25, 80e9 * a_polar(0.02) / 0.5, 2 * DEG, 0.0, 0.01)[0] / DEG)),
        (44, "wn=%.5f" % math.sqrt(G0 / 0.0025)), (44, "(%.3f rev/min)" % (math.sqrt(G0 / 0.0025) * 60 / TAU)),
        (47, "doubles in %.5f s" % (math.acosh(2.0) / 20.0)), (48, "%.5f mm (closed)" % (20.0 * math.cosh(2.0))),
        (314, "wn=%.12f" % 10.0), (314, "E=%.12f" % 0.01),
    ]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values agree with the chapter output at its printed digits" % (len(rows) - bad, len(rows)))

    # -----------------------------------------------------------------------------------------
    head("8. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the natural scale named)")
    for q in ORDER:
        d, where = WORST[q]
        P("  %-92s %.2e  (%s)" % (q, d, where))

    # -----------------------------------------------------------------------------------------
    head("9. QUERY AT THE END OF THE TIME DOMAIN (V01-F14): preset rig, t = 60 s")
    xa, va = a_state(2.5, 1000.0, 0.020, 0.0, 60.0)
    xb, vb = b_state(2.5, 1000.0, 0.020, 0.0, 60.0)
    P("    x(60 s) = %s m (B %s m, differs by %.2e of X)  v(60 s) = %s m/s (B %s m/s, differs by %.2e of wn X)"
      % (F(xa), F(xb), abs(xa - xb) / 0.020, F(va), F(vb), abs(va - vb) / 0.4))

    # -----------------------------------------------------------------------------------------
    head("10. INTERMEDIATE VALUES OF THE WORKED STEPS (section 3.4 of the SSOT)")
    for tag, w, t in (("V01-P001 t=0.05 s", 30.0, 0.05), ("V01-P005 t=0.10 s", 25.0, 0.10),
                      ("V01-P003 t=0.005 s", math.sqrt(80e9 * a_polar(0.012) / 0.6 / 0.06), 0.005),
                      ("V01-P003 t=0.010 s", math.sqrt(80e9 * a_polar(0.012) / 0.6 / 0.06), 0.010),
                      ("V01-P006 t=0.01 s", math.sqrt(80e9 * a_polar(0.02) / 0.5 / 0.25), 0.01),
                      ("V01-P103 t=0.08 s", 30.0, 0.08), ("V01-P104 t=0.03 s", 40.0, 0.03)):
        P("    %-20s wn t=%s rad  cos=%s  sin=%s" % (tag, F(w * t), F(math.cos(w * t)), F(math.sin(w * t))))
    P("    V01-P001 velocity terms at 0.05 s: -x0 wn sin=%s m/s  v0 cos=%s m/s"
      % (F(-0.008 * 30.0 * math.sin(1.5)), F(-0.45 * math.cos(1.5))))
    P("    V01-P005 velocity terms at 0.10 s: -x0 wn sin=%s m/s  v0 cos=%s m/s"
      % (F(0.007 * 25.0 * math.sin(2.5)), F(0.6 * math.cos(2.5))))
    P("    V01-P001 energy at the start: spring %s J, motion %s J" % (F(0.5 * 4500 * 0.008 ** 2), F(0.5 * 5 * 0.45 ** 2)))

    # -----------------------------------------------------------------------------------------
    head("11. STATIC HELPER TURNED ROUND (revision 0.3): stiffness and static deflection for a wanted natural frequency")
    P("    route A: k = m wn^2, d_st = g/wn^2;  route check: the forward helper on (m, d_st) gives k = m g/d_st and sqrt(k/m)")
    for tag, m, w in (("V01 preset rig", 2.5, 20.0), ("V04 preset machine", 100.0, 20.0),
                      ("V01-P002 machine", 120.0, math.sqrt(G0 / 0.006)), ("V01-P007 motor, any mass, here 40 kg", 40.0, math.sqrt(G0 / 0.0025))):
        k, dst = m * w * w, G0 / (w * w)
        k2, w2 = m * G0 / dst, math.sqrt((m * G0 / dst) / m)
        P("    %-38s m=%s kg wn=%s rad/s -> k=%s N/m d_st=%s m (forward: k=%s N/m, wn=%s rad/s)"
          % (tag, F(m), F(w), F(k), F(dst), F(k2), F(w2)))

    # -----------------------------------------------------------------------------------------
    head("12. VALUES USED ONLY IN THE LESSON MANUSCRIPT (draft/content.md): steps, slips and quick checks")
    c15, s15, c25, s25, c24, s24 = math.cos(1.5), math.sin(1.5), math.cos(2.5), math.sin(2.5), math.cos(2.4), math.sin(2.4)
    P("    V01-P001 step 4 parts: 8 cos 1.5=%s mm  -15 sin 1.5=%s mm" % (F(8 * c15), F(-15 * s15)))
    P("    V01-P005 step 4 parts: -7 cos 2.5=%s mm  24 sin 2.5=%s mm" % (F(-7 * c25), F(24 * s25)))
    P("    V01-P103 parts: 5 cos 2.4=%s mm  12 sin 2.4=%s mm" % (F(5 * c24), F(12 * s24)))
    d25 = 2.5 * DEG
    P("    V01-P005 slips: X as a sum=%s mm; x0 sign lost x(0.1)=%s mm; push left out x(0.1)=%s mm; wn t read in degrees x(0.1)=%s mm"
      % (F(7 + 24), F(7 * c25 + 24 * s25), F(-7 * c25), F(-7 * math.cos(d25) + 24 * math.sin(d25))))
    w6 = math.sqrt(80e9 * a_polar(0.02) / 0.5 / 0.25)
    P("    V01-P006 slips: sqrt(J/kt)=%s; angular speed with theta0 in degrees=%s; kt with d^2 in place of d^4 changes kt by %s"
      % (F(math.sqrt(0.25 / (80e9 * a_polar(0.02) / 0.5))), F(w6 * 2.0), F(1 / 0.02 ** 2)))
    w7 = math.sqrt(G0 / 0.0025)
    P("    V01-P007 slips: d_st left in mm wn=%s rad/s; 60 wn=%s rev/min" % (F(math.sqrt(G0 / 2.5)), F(60 * w7)))
    P("    V01-P102 slip: k with d_st in mm=%s N/m" % F(60 * G0 / 4.0))
    P("    V01-P104 slip: half a period=%s s" % F(TAU / 40.0 / 2))
    P("    concept checks: C1 30 mm pull=%s N, 1.5 x 30=%s N; C2 1/3=%s s, 1/(3 x 2 pi)=%s s, 2 pi=%s; C6 d_st in mm makes wn smaller by sqrt(1000)=%s; C5 1/sqrt 2=%s"
      % (F(1000 * 0.030), F(1.5 * 30), F(1 / 3.0), F(1 / (3 * TAU)), F(TAU), F(math.sqrt(1000.0)), F(1 / math.sqrt(2.0))))
    P("    C7 doubling the diameter multiplies kt by %s" % F(a_polar(0.04) / a_polar(0.02)))
    P("    sums under the square roots: 8^2+15^2=%s (V01-P001); 7^2+24^2=%s (V01-P005); 5^2+12^2=%s (V01-P103)" % (F(8**2+15**2), F(7**2+24**2), F(5**2+12**2)))
