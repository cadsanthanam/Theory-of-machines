#!/usr/bin/env python3
"""Dynamics and vibrations, vibration part (V01 to V05): independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code.
Every learner-facing number of chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md is printed here,
and wherever possible it is found by two or three routes that share no formula:
  route A  the closed form for the stated linear model;
  route B  complex-number (phasor) algebra, or a second algebraic route;
  route C  fixed-step classical Runge-Kutta integration of the equation of motion in time,
           with amplitudes read by a one-period Fourier sum and periods by timed zero crossings.
The last block prints the largest disagreement between routes for each quantity.

Run (Windows, this machine):  py -3.11 -B ch06_vibrations_reference.py > ch06_vibrations_reference_output.txt
Run (elsewhere):              python3 -B ch06_vibrations_reference.py > ch06_vibrations_reference_output.txt

Proposed convention V-x-eq-v1 (plan rule VC1): displacement x is measured from the position of
static equilibrium, positive in the direction drawn as positive; SI units; angles in radians;
harmonic force F0 sin(w t); steady response X sin(w t - phi), phi the phase lag, 0 <= phi <= pi.
The output is ASCII only: w = circular frequency (rad/s), z = damping ratio, r = frequency ratio.
"""
import math
import sys

G0 = 9.80665  # standard gravity, m/s2
TAU = 2.0 * math.pi
DEG = math.pi / 180.0
MM = 1000.0

WORST = {}  # quantity -> [largest relative disagreement, where it occurred]
ORDER = []
ALGEBRAIC = set()  # quantities whose two routes are both algebraic (no step or search error)


def note(q, a, b, scale=None, where=""):
    """Record the disagreement of two routes for quantity q, relative to a natural scale."""
    s = scale if scale is not None else max(abs(a), abs(b))
    d = abs(a - b) / max(s, 1e-300)
    if q not in WORST:
        ORDER.append(q)
        WORST[q] = [0.0, where]
    if d >= WORST[q][0]:
        WORST[q] = [d, where]
    return d


def note_alg(q, a, b, scale=None, where=""):
    """The same, for two routes that are both algebraic."""
    ALGEBRAIC.add(q)
    return note(q, a, b, scale, where)


def nz(x, eps=5e-6):
    """Print a value smaller than the last printed digit as a plain zero (no minus sign)."""
    return 0.0 if abs(x) < eps else x


def P(*a):
    print(*a)


def head(title):
    P("=" * 100)
    P(title)


def rpm(w):
    return w * 60.0 / TAU


# ------------------------------------------------------------------------------------------
# Single degree of freedom: m x'' + c x' + k x = F(t)
# ------------------------------------------------------------------------------------------
def props(m, c, k):
    wn = math.sqrt(k / m)
    cc = 2.0 * math.sqrt(k * m)
    return wn, cc, c / cc


def free_closed(m, c, k, x0, v0, t):
    """Route A. Displacement and velocity of the free response, exact for the model."""
    wn, cc, z = props(m, c, k)
    if abs(z - 1.0) < 1e-12:
        C = v0 + wn * x0
        e = math.exp(-wn * t)
        return (x0 + C * t) * e, (C - wn * (x0 + C * t)) * e
    if z < 1.0:
        wd = wn * math.sqrt(1.0 - z * z)
        s = z * wn
        A, B = x0, (v0 + s * x0) / wd
        e, co, si = math.exp(-s * t), math.cos(wd * t), math.sin(wd * t)
        return e * (A * co + B * si), e * ((wd * B - s * A) * co - (wd * A + s * B) * si)
    q = math.sqrt(z * z - 1.0)
    s1, s2 = -wn * (z - q), -wn * (z + q)
    C1, C2 = (v0 - s2 * x0) / (s1 - s2), (s1 * x0 - v0) / (s1 - s2)
    e1, e2 = math.exp(s1 * t), math.exp(s2 * t)
    return C1 * e1 + C2 * e2, C1 * s1 * e1 + C2 * s2 * e2


def no_force(t):
    return 0.0


def rk4_step(m, c, k, force, t, x, v, h):
    """Route C. One classical fourth-order Runge-Kutta step."""
    fm = force(t + 0.5 * h)
    a1 = (force(t) - c * v - k * x) / m
    x2, v2 = x + 0.5 * h * v, v + 0.5 * h * a1
    a2 = (fm - c * v2 - k * x2) / m
    x3, v3 = x + 0.5 * h * v2, v + 0.5 * h * a2
    a3 = (fm - c * v3 - k * x3) / m
    x4, v4 = x + h * v3, v + h * a3
    a4 = (force(t + h) - c * v4 - k * x4) / m
    return x + h * (v + 2 * v2 + 2 * v3 + v4) / 6.0, v + h * (a1 + 2 * a2 + 2 * a3 + a4) / 6.0


def rk4_to(m, c, k, force, x0, v0, t_end, h0=1e-4):
    """Integrate from 0 to t_end in equal steps no longer than h0."""
    if t_end <= 0.0:
        return x0, v0
    n = max(1, int(math.ceil(t_end / h0 - 1e-9)))
    h = t_end / n
    x, v = x0, v0
    for i in range(n):
        x, v = rk4_step(m, c, k, force, i * h, x, v, h)
    return x, v


def crossings(m, c, k, x0, v0, t_end, of="x", h=1e-4):
    """Times at which x (or v) passes downward through zero in a fixed-step free run.
    Each crossing is refined with the local quadratic (value, slope, curvature at the step start).
    Also returns x at the refined time."""
    out = []
    x, v = x0, v0
    n = int(round(t_end / h))
    for i in range(n):
        xn, vn = rk4_step(m, c, k, no_force, i * h, x, v, h)
        a = (-c * v - k * x) / m
        if of == "x":
            f0, f1, d1 = x, xn, v
            d2 = a
        else:
            f0, f1, d1 = v, vn, a
            d2 = (-c * a - k * v) / m
        if f0 > 0.0 >= f1:
            dt = -f0 / d1
            for _ in range(4):
                dt = -f0 / (d1 + 0.5 * d2 * dt)
            jerk = (-c * a - k * v) / m
            xs = x + v * dt + 0.5 * a * dt * dt + jerk * dt ** 3 / 6.0
            out.append((i * h + dt, xs))
        x, v = xn, vn
    return out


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


def last_outside(fx, band, t_max, h=1e-4):
    """Last time |fx(t)| is at or above band, by a scan from the end and a bisection."""
    n = int(round(t_max / h))
    for i in range(n, -1, -1):
        if abs(fx(i * h)) >= band:
            return bisect(lambda t: abs(fx(t)) - band, i * h, (i + 1) * h)
    return 0.0


def last_outside_rk4(m, c, k, x0, v0, band, t_max, h=1e-4):
    """The same quantity from the fixed-step run, with a local quadratic at the last crossing."""
    x, v = x0, v0
    last = 0.0
    n = int(round(t_max / h))
    for i in range(n):
        xn, vn = rk4_step(m, c, k, no_force, i * h, x, v, h)
        if abs(x) >= band > abs(xn):
            sgn = 1.0 if x > 0 else -1.0
            f0, d1 = sgn * x - band, sgn * v
            d2 = sgn * (-c * v - k * x) / m
            dt = -f0 / d1
            for _ in range(4):
                dt = -f0 / (d1 + 0.5 * d2 * dt)
            last = i * h + dt
        x, v = xn, vn
    return last


# Steady state under F0 sin(w t) -----------------------------------------------------------
def mf_formula(r, z):
    """Route A. Magnification factor X / (F0/k)."""
    return 1.0 / math.sqrt((1.0 - r * r) ** 2 + (2.0 * z * r) ** 2)


def lag_formula(r, z):
    """Route A. Phase lag of the displacement behind the force, 0 to pi."""
    return math.atan2(2.0 * z * r, 1.0 - r * r)


def tr_formula(r, z):
    """Route A. Transmissibility: force passed to the support / applied force,
    and equally absolute motion of the mass / motion of the base."""
    return math.sqrt(1.0 + (2.0 * z * r) ** 2) / math.sqrt((1.0 - r * r) ** 2 + (2.0 * z * r) ** 2)


def rel_formula(r, z):
    """Route A. Relative motion (mass minus base) / base motion."""
    return r * r / math.sqrt((1.0 - r * r) ** 2 + (2.0 * z * r) ** 2)


def steady_complex(m, c, k, F0, w):
    """Route B. Phasor algebra with x = Im(Xc e^{iwt}); returns X, lag, transmitted-force amplitude."""
    Z = complex(k - m * w * w, c * w)
    Xc = F0 / Z
    lag = -math.atan2(Xc.imag, Xc.real)
    return abs(Xc), lag, abs(complex(k, c * w) * Xc)


def steady_time(m, c, k, force, w, N=800, tol=1e-10):
    """Route C. Integrate from rest until the starting transient has decayed below tol, then take a
    one-period Fourier sum. Returns the sine and cosine coefficients of x and of x'."""
    wn, cc, z = props(m, c, k)
    T = TAU / w
    h = T / N
    settle = int(math.ceil((-math.log(tol) / (z * wn)) / T))
    x = v = 0.0
    i = 0
    for _ in range(settle * N):
        x, v = rk4_step(m, c, k, force, i * h, x, v, h)
        i += 1
    ax = bx = av = bv = 0.0
    for _ in range(N):
        t = i * h
        s, co = math.sin(w * t), math.cos(w * t)
        ax += x * s
        bx += x * co
        av += v * s
        bv += v * co
        x, v = rk4_step(m, c, k, force, t, x, v, h)
        i += 1
    return 2 * ax / N, 2 * bx / N, 2 * av / N, 2 * bv / N


def forced_case(tag, m, c, k, F0, w, time_route=True, quiet=False, isolation=False):
    """Steady response to F0 sin(w t) by routes A, B and (optionally) C."""
    wn, cc, z = props(m, c, k)
    r = w / wn
    X0 = F0 / k
    MF = mf_formula(r, z)
    X, lag, TR = X0 * MF, lag_formula(r, z), tr_formula(r, z)
    Xb, lagb, FTb = steady_complex(m, c, k, F0, w)
    note_alg("V03 steady amplitude X: formula / phasor algebra", X, Xb, where=tag)
    note_alg("V03 phase lag: formula / phasor algebra", lag, lagb, scale=math.pi, where=tag)
    note_alg("V04 transmitted force: formula / phasor algebra", TR * F0, FTb, where=tag)
    extra = ""
    if time_route:
        ax, bx, av, bv = steady_time(m, c, k, lambda t: F0 * math.sin(w * t), w)
        Xc = math.hypot(ax, bx)
        lagc = math.atan2(-bx, ax)
        FTc = math.hypot(k * ax + c * av, k * bx + c * bv)
        d1 = note("V03 steady amplitude X: formula / time integration", X, Xc, where=tag)
        d2 = note("V03 phase lag: formula / time integration", lag, lagc, scale=math.pi, where=tag)
        d3 = note("V04 transmitted force: formula / time integration", TR * F0, FTc, where=tag)
        extra = "  [time route differs by %.1e, %.1e, %.1e]" % (d1, d2, d3)
    if not quiet:
        P("[%s] m=%g kg k=%g N/m c=%g N.s/m F0=%g N w=%.6g rad/s (%.5g Hz, %.5g rev/min)"
          % (tag, m, k, c, F0, w, w / TAU, rpm(w)))
        P("    wn=%.6f rad/s  cc=%.6g N.s/m  z=%.6f  r=%.6f  X0=F0/k=%.5f mm"
          % (wn, cc, z, r, X0 * MM))
        if isolation:
            P("    MF=%.6f  X=%.5f mm  lag=%.4f deg  TR=%.6f  FT=%.4f N  isolation=%.2f %%%s"
              % (MF, X * MM, lag / DEG, TR, TR * F0, (1 - TR) * 100, extra))
        else:
            P("    MF=%.6f  X=%.5f mm  lag=%.4f deg%s" % (MF, X * MM, lag / DEG, extra))
    return dict(wn=wn, cc=cc, z=z, r=r, X0=X0, MF=MF, X=X, lag=lag, TR=TR, FT=TR * F0)


def time_to_95(m, c, k, F0, w, h=1e-4):
    """First time the swing from rest reaches 95 % of the steady amplitude: route A scans the
    closed form and bisects; route C steps the equation of motion and refines the crossing."""
    wn, cc, z = props(m, c, k)
    X = (F0 / k) * mf_formula(w / wn, z)
    f = lambda t: abs(total_closed(m, c, k, F0, w, 0.0, 0.0, t)) - 0.95 * X
    i = 0
    while f(i * h) < 0:
        i += 1
    ta = bisect(f, (i - 1) * h, i * h)
    force = lambda tt: F0 * math.sin(w * tt)
    x = v = 0.0
    j = 0
    while True:
        xn, vn = rk4_step(m, c, k, force, j * h, x, v, h)
        if abs(xn) >= 0.95 * X:
            sgn = 1.0 if xn > 0 else -1.0
            f0, d1 = sgn * x - 0.95 * X, sgn * v
            d2 = sgn * (force(j * h) - c * v - k * x) / m
            dt = -f0 / d1
            for _ in range(4):
                dt = -f0 / (d1 + 0.5 * d2 * dt)
            return ta, j * h + dt
        x, v = xn, vn
        j += 1


def total_closed(m, c, k, F0, w, x0, v0, t):
    """Route A. Full response (steady part plus starting transient), under-damped, F0 sin(w t)."""
    wn, cc, z = props(m, c, k)
    r = w / wn
    X = (F0 / k) * mf_formula(r, z)
    ph = lag_formula(r, z)
    wd = wn * math.sqrt(1 - z * z)
    s = z * wn
    A = x0 + X * math.sin(ph)
    B = (v0 - w * X * math.cos(ph) + s * A) / wd
    return X * math.sin(w * t - ph) + math.exp(-s * t) * (A * math.cos(wd * t) + B * math.sin(wd * t))


# ------------------------------------------------------------------------------------------
# Two degrees of freedom: M q'' + K q = f, M = diag(m1, m2), K = [[k11, k12], [k12, k22]]
# ------------------------------------------------------------------------------------------
def tdof_closed(m1, m2, k11, k12, k22):
    """Route A. Roots of the frequency equation m1 m2 L^2 - (m1 k22 + m2 k11) L + det K = 0,
    L = w^2. Amplitude ratio X2/X1 from the first equation of motion."""
    a = m1 * m2
    b = -(m1 * k22 + m2 * k11)
    c0 = k11 * k22 - k12 * k12
    root = math.sqrt(b * b - 4 * a * c0)
    L1, L2 = (-b - root) / (2 * a), (-b + root) / (2 * a)
    return [(L, -(k11 - m1 * L) / k12) for L in (L1, L2)]


def tdof_jacobi(m1, m2, k11, k12, k22):
    """Route B. One Jacobi rotation of the mass-normalised stiffness matrix
    A = M^-1/2 K M^-1/2; the eigenvectors are scaled back by M^-1/2."""
    a11, a22, a12 = k11 / m1, k22 / m2, k12 / math.sqrt(m1 * m2)
    th = 0.5 * math.atan2(2 * a12, a11 - a22)
    c, s = math.cos(th), math.sin(th)
    out = []
    for (u1, u2) in ((c, s), (-s, c)):
        L = a11 * u1 * u1 + 2 * a12 * u1 * u2 + a22 * u2 * u2
        out.append((L, (u2 / math.sqrt(m2)) / (u1 / math.sqrt(m1))))
    out.sort()
    return out


def tdof_step(m1, m2, k11, k12, k22, f1, t, y, h):
    """Route C. One RK4 step; the force f1(t) acts on mass 1 only."""
    def acc(tt, x1, x2):
        return (f1(tt) - k11 * x1 - k12 * x2) / m1, (-k12 * x1 - k22 * x2) / m2
    x1, x2, v1, v2 = y
    a1 = acc(t, x1, x2)
    xa = (x1 + 0.5 * h * v1, x2 + 0.5 * h * v2)
    va = (v1 + 0.5 * h * a1[0], v2 + 0.5 * h * a1[1])
    a2 = acc(t + 0.5 * h, *xa)
    xb = (x1 + 0.5 * h * va[0], x2 + 0.5 * h * va[1])
    vb = (v1 + 0.5 * h * a2[0], v2 + 0.5 * h * a2[1])
    a3 = acc(t + 0.5 * h, *xb)
    xc = (x1 + h * vb[0], x2 + h * vb[1])
    vc = (v1 + h * a3[0], v2 + h * a3[1])
    a4 = acc(t + h, *xc)
    return (x1 + h * (v1 + 2 * va[0] + 2 * vb[0] + vc[0]) / 6.0,
            x2 + h * (v2 + 2 * va[1] + 2 * vb[1] + vc[1]) / 6.0,
            v1 + h * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]) / 6.0,
            v2 + h * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1]) / 6.0)


def tdof_rk4_to(sysm, y0, t_end, f1=no_force, h0=1e-4):
    n = max(1, int(math.ceil(t_end / h0 - 1e-9)))
    h = t_end / n
    y = y0
    for i in range(n):
        y = tdof_step(*sysm, f1, i * h, y, h)
    return y


def tdof_period_timed(sysm, ratio, periods=5, h=1e-4):
    """Route C. Start at rest in the shape (1, ratio) mm, time downward zero crossings of x1,
    and record how far x2/x1 strays from the starting ratio at the turning points."""
    m1, m2, k11, k12, k22 = sysm
    y = (1e-3, ratio * 1e-3, 0.0, 0.0)
    times = []
    i = 0
    while len(times) < periods + 1 and i < 2000000:
        yn = tdof_step(m1, m2, k11, k12, k22, no_force, i * h, y, h)
        if y[0] > 0.0 >= yn[0]:
            a = (-k11 * y[0] - k12 * y[1]) / m1
            dt = -y[0] / y[2]
            for _ in range(4):
                dt = -y[0] / (y[2] + 0.5 * a * dt)
            times.append(i * h + dt)
        y = yn
        i += 1
    T = (times[-1] - times[0]) / periods
    yT = tdof_rk4_to(sysm, (1e-3, ratio * 1e-3, 0.0, 0.0), periods * T)
    return T, yT[1] / yT[0]


def tdof_modal_free(sysm, modes, q0, t):
    """Route A. Free response from rest at q0 as a sum of the two modes."""
    m1, m2 = sysm[0], sysm[1]
    x1 = x2 = 0.0
    for (L, ratio) in modes:
        gm = m1 + m2 * ratio * ratio
        amp = (m1 * q0[0] + m2 * ratio * q0[1]) / gm
        cw = math.cos(math.sqrt(L) * t) if L > 0 else 1.0
        x1 += amp * cw
        x2 += amp * ratio * cw
    return x1, x2


def tdof_forced_cramer(sysm, F1, w):
    """Route A. (K - w^2 M) X = (F1, 0) by Cramer's rule."""
    m1, m2, k11, k12, k22 = sysm
    d11, d22 = k11 - m1 * w * w, k22 - m2 * w * w
    det = d11 * d22 - k12 * k12
    return F1 * d22 / det, -k12 * F1 / det, det


def tdof_forced_modal(sysm, modes, F1, w):
    """Route B. The same amplitudes as a sum over the two modes."""
    m1, m2 = sysm[0], sysm[1]
    X1 = X2 = 0.0
    for (L, ratio) in modes:
        gm = m1 + m2 * ratio * ratio
        q = F1 / (gm * (L - w * w))
        X1 += q
        X2 += q * ratio
    return X1, X2


def tdof_report(tag, desc, m1, m2, k11, k12, k22, timed=True, units="kg, N/m"):
    sysm = (m1, m2, k11, k12, k22)
    A = tdof_closed(*sysm)
    B = tdof_jacobi(*sysm)
    P("[%s] %s" % (tag, desc))
    P("    M=diag(%g, %g)  K=[[%g, %g], [%g, %g]]  (%s)" % (m1, m2, k11, k12, k12, k22, units))
    P("    frequency equation: %.10g L^2 - %.10g L + %.10g = 0, with L = w^2"
      % (m1 * m2, m1 * k22 + m2 * k11, k11 * k22 - k12 * k12))
    for i in range(2):
        L, ratio = A[i]
        w = math.sqrt(max(L, 0.0))
        note_alg("V05 natural frequency squared: frequency equation / Jacobi rotation", L, B[i][0],
             scale=A[1][0], where=tag)
        note_alg("V05 mode ratio X2/X1: first equation / Jacobi rotation", ratio, B[i][1],
             scale=max(1.0, abs(ratio)), where=tag)
        second = -k12 / (k22 - m2 * L)
        note_alg("V05 mode ratio X2/X1: first equation / second equation", ratio, second,
             scale=max(1.0, abs(ratio)), where=tag)
        line = "    mode %d: w^2=%.6f  w=%.6f rad/s  f=%.6f Hz  period=%.6f s  X2/X1=%+.6f" % (
            i + 1, L, w, w / TAU, (TAU / w if w > 0 else float("inf")), ratio)
        if timed and w > 0:
            T, drift = tdof_period_timed(sysm, ratio)
            d = note("V05 natural period: frequency equation / timed zero crossings", TAU / w, T,
                     where=tag)
            note("V05 mode ratio X2/X1: kept over five periods of the time run", ratio, drift,
                 scale=max(1.0, abs(ratio)), where=tag)
            line += "  [timed period %.9f s, differs by %.1e]" % (T, d)
        P(line)
    r1, r2 = A[0][1], A[1][1]
    P("    orthogonality m1 + m2 (X2/X1)_1 (X2/X1)_2 = %.3e (should be 0 on the scale m1 = %g)"
      % (m1 + m2 * r1 * r2, m1))
    return sysm, A


def absorber_split(mu):
    """Recalled closed form for a tuned absorber (absorber frequency = main frequency):
    the two new natural frequencies as ratios to the old one."""
    q = math.sqrt(mu + mu * mu / 4.0)
    return math.sqrt(1 + mu / 2 - q), math.sqrt(1 + mu / 2 + q)


# ==========================================================================================
if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n")
    P("Reference numbers for the vibration part (V01 to V05) of the Dynamics and vibrations chapter.")
    P("Ideal linear models. Not measurements. Units: SI unless a unit is printed.")

    # --------------------------------------------------------------------------------------
    head("V01 FREE UNDAMPED VIBRATION")
    m, k = 2.5, 1000.0
    wn = math.sqrt(k / m)
    Tn = TAU / wn
    P("-- V01 preset rig: m=2.5 kg, k=1000 N/m")
    P("    wn=%.6f rad/s  fn=%.6f Hz  Tn=%.6f s  (%.4f rev/min equivalent)" % (wn, wn / TAU, Tn, rpm(wn)))
    P("    hung vertically it would rest %.4f mm lower: d_st = m g / k; sqrt(g/d_st) = %.6f rad/s"
      % (m * G0 / k * MM, math.sqrt(G0 / (m * G0 / k))))
    note_alg("V01 natural frequency: sqrt(k/m) / sqrt(g/static deflection)", wn, math.sqrt(G0 / (m * G0 / k)),
         where="preset")
    x0, v0 = 0.020, 0.0
    E = 0.5 * k * x0 * x0
    P("    release from x0=20 mm at rest: amplitude 20 mm, total energy %.6f J, greatest speed %.6f m/s,"
      " greatest acceleration %.4f m/s2" % (E, wn * x0, wn * wn * x0))
    P("    t (s)        x closed (mm)   x RK4 (mm)     v closed (m/s)  spring E (J)  motion E (J)  total (J)")
    for frac in (0.0, 0.125, 0.25, 0.375, 0.5, 1.0, 5.0):
        t = frac * Tn
        xa, va = free_closed(m, 0.0, k, x0, v0, t)
        xc, vc = rk4_to(m, 0.0, k, no_force, x0, v0, t)
        note("V01 displacement: closed form / time integration", xa, xc, scale=x0, where="preset, t=%.3f Tn" % frac)
        note("V01 velocity: closed form / time integration", va, vc, scale=wn * x0, where="preset, t=%.3f Tn" % frac)
        pe, ke = 0.5 * k * xc * xc, 0.5 * m * vc * vc
        note("V01 total energy kept by the time run", pe + ke, E, where="preset, t=%.3f Tn" % frac)
        P("    %.6f (%5.3f Tn)  %+10.5f  %+10.5f     %+9.5f      %.6f      %.6f      %.6f"
          % (t, frac, nz(xa * MM), nz(xc * MM), nz(va), 0.5 * k * xa * xa, 0.5 * m * va * va,
             0.5 * k * xa * xa + 0.5 * m * va * va))
    P("    period timed from the time run (downward zero crossings), for three release distances:")
    for amp in (0.010, 0.020, 0.030):
        cr = crossings(m, 0.0, k, amp, 0.0, 6 * Tn)
        Tt = (cr[-1][0] - cr[0][0]) / (len(cr) - 1)
        d = note("V01 period: 2 pi / wn / timed zero crossings", Tn, Tt, where="release %.0f mm" % (amp * MM))
        P("      release %4.0f mm: timed period %.9f s (formula %.9f s, differs by %.1e)" % (amp * MM, Tt, Tn, d))
    P("-- V01 preset, second start: x0=12 mm, v0=+0.32 m/s")
    x0, v0 = 0.012, 0.32
    X = math.hypot(x0, v0 / wn)
    psi = math.atan2(v0 / wn, x0)
    P("    v0/wn=%.5f mm  amplitude X=%.5f mm  x = X cos(wn t - psi), psi=%.5f deg  first peak at t=%.6f s"
      % (v0 / wn * MM, X * MM, psi / DEG, psi / wn))
    cr = crossings(m, 0.0, k, x0, v0, 2 * Tn, of="v")
    note("V01 amplitude: sqrt(x0^2 + (v0/wn)^2) / first peak of the time run", X, cr[0][1], where="second start")
    note("V01 time of first peak: psi/wn / time run", psi / wn, cr[0][0], scale=Tn, where="second start")
    P("    time run: first peak %.5f mm at t=%.6f s; energy %.6f J = %.6f J"
      % (cr[0][1] * MM, cr[0][0], 0.5 * k * x0 * x0 + 0.5 * m * v0 * v0, 0.5 * k * X * X))
    for t in (0.05, 0.10):
        xa, va = free_closed(m, 0.0, k, x0, v0, t)
        xc, vc = rk4_to(m, 0.0, k, no_force, x0, v0, t)
        note("V01 displacement: closed form / time integration", xa, xc, scale=X, where="second start, t=%g" % t)
        P("    t=%.2f s: x=%+.5f mm  v=%+.5f m/s" % (t, xa * MM, va))
    P("-- V01 what-ifs on the preset (release 20 mm at rest)")
    for lab, mm_, kk in (("as built", 2.5, 1000.0), ("four times the mass", 10.0, 1000.0),
                         ("four times the stiffness", 2.5, 4000.0), ("twice the mass", 5.0, 1000.0),
                         ("half the mass", 1.25, 1000.0)):
        w = math.sqrt(kk / mm_)
        P("    %-26s m=%5.2f kg k=%6.0f N/m: wn=%.5f rad/s fn=%.5f Hz Tn=%.5f s vmax=%.5f m/s E=%.5f J"
          % (lab, mm_, kk, w, w / TAU, TAU / w, w * 0.020, 0.5 * kk * 0.020 ** 2))
    P("-- V01 solved and practice cases")
    m, k, x0, v0 = 5.0, 4500.0, 0.008, -0.45
    wn = math.sqrt(k / m)
    X, psi = math.hypot(x0, v0 / wn), math.atan2(v0 / wn, x0)
    xa, va = free_closed(m, 0.0, k, x0, v0, 0.05)
    xc, vc = rk4_to(m, 0.0, k, no_force, x0, v0, 0.05)
    note("V01 displacement: closed form / time integration", xa, xc, scale=X, where="V01-W1")
    P("[V01-W1] m=5 kg k=4500 N/m x0=+8 mm v0=-0.45 m/s")
    P("    wn=%.5f rad/s fn=%.5f Hz Tn=%.5f s  v0/wn=%.4f mm  X=%.4f mm  psi=%.4f deg"
      % (wn, wn / TAU, TAU / wn, v0 / wn * MM, X * MM, psi / DEG))
    P("    x(0.05 s)=%+.5f mm  v(0.05 s)=%+.5f m/s  vmax=%.5f m/s  E=%.6f J (start: %.6f J)"
      % (xa * MM, va, wn * X, 0.5 * k * X * X, 0.5 * k * x0 * x0 + 0.5 * m * v0 * v0))
    dst = 0.006
    wn = math.sqrt(G0 / dst)
    P("[V01-W2] machine of 120 kg settles 6.0 mm on its springs")
    P("    wn=sqrt(g/d_st)=%.5f rad/s fn=%.5f Hz Tn=%.5f s  k=m g/d_st=%.2f N/m  check sqrt(k/m)=%.5f"
      % (wn, wn / TAU, TAU / wn, 120 * G0 / dst, math.sqrt(120 * G0 / dst / 120)))
    note_alg("V01 natural frequency: sqrt(k/m) / sqrt(g/static deflection)", wn, math.sqrt(120 * G0 / dst / 120),
         where="V01-W2")
    m, k, x0, v0 = 0.8, 500.0, -0.007, 0.6
    wn = math.sqrt(k / m)
    X, psi = math.hypot(x0, v0 / wn), math.atan2(v0 / wn, x0)
    xa, va = free_closed(m, 0.0, k, x0, v0, 0.1)
    xc, vc = rk4_to(m, 0.0, k, no_force, x0, v0, 0.1)
    note("V01 displacement: closed form / time integration", xa, xc, scale=X, where="V01-P1")
    P("[V01-P1] m=0.8 kg k=500 N/m x0=-7 mm v0=+0.6 m/s")
    P("    wn=%.5f rad/s fn=%.5f Hz Tn=%.5f s  v0/wn=%.4f mm  X=%.4f mm  psi=%.4f deg"
      % (wn, wn / TAU, TAU / wn, v0 / wn * MM, X * MM, psi / DEG))
    P("    x(0.10 s)=%+.5f mm  v(0.10 s)=%+.5f m/s  vmax=%.5f m/s  E=%.6f J" % (xa * MM, va, wn * X, 0.5 * k * X * X))
    d, L, Gs, J = 0.020, 0.5, 80e9, 0.25
    Jp = math.pi * d ** 4 / 32.0
    kt = Gs * Jp / L
    wn = math.sqrt(kt / J)
    P("[V01-P2] disc J=0.25 kg.m2 on a steel shaft d=20 mm, L=0.5 m, G=80 GPa (torsional)")
    P("    polar second moment=%.6e m4  kt=G Jp/L=%.4f N.m/rad  wn=%.5f rad/s fn=%.5f Hz Tn=%.6f s"
      % (Jp, kt, wn, wn / TAU, TAU / wn))
    th0 = 2.0 * DEG
    xa, va = free_closed(J, 0.0, kt, th0, 0.0, 0.01)
    xc, vc = rk4_to(J, 0.0, kt, no_force, th0, 0.0, 0.01, h0=2e-5)
    note("V01 displacement: closed form / time integration", xa, xc, scale=th0, where="V01-P2 torsional")
    P("    twisted 2 deg and released: greatest angular speed %.5f rad/s; angle after 0.01 s %+.5f deg"
      % (wn * th0, xa / DEG))
    dst = 0.0025
    wn = math.sqrt(G0 / dst)
    P("[V01-P3] a motor settles 2.5 mm on its mounts: wn=%.5f rad/s fn=%.5f Hz Tn=%.5f s (%.3f rev/min)"
      % (wn, wn / TAU, TAU / wn, rpm(wn)))
    P("-- V01 boundary cases (not vibration)")
    P("    k=0: no restoring force, x = x0 + v0 t; no period exists")
    P("    k=-1000 N/m, m=2.5 kg: x = x0 cosh(20 t); the displacement doubles in %.5f s" % (math.acosh(2.0) / 20.0))
    xa = 0.020 * math.cosh(20.0 * 0.1)
    xc, vc = rk4_to(2.5, 0.0, -1000.0, no_force, 0.020, 0.0, 0.1)
    note("V01 displacement: closed form / time integration", xa, xc, where="negative stiffness, t=0.1 s")
    P("    at t=0.1 s: %.5f mm (closed) %.5f mm (time run)" % (xa * MM, xc * MM))

    # --------------------------------------------------------------------------------------
    head("V02 FREE DAMPED VIBRATION")
    m, k = 2.5, 1000.0
    wn, cc, _ = props(m, 0.0, k)
    P("-- V02 preset rig: m=2.5 kg, k=1000 N/m, critical damping cc=2 sqrt(k m)=%.6f N.s/m; release 20 mm at rest" % cc)
    x0, v0 = 0.020, 0.0
    for c in (10.0, 16.0, 100.0, 200.0):
        wn, cc, z = props(m, c, k)
        if z < 1:
            wd = wn * math.sqrt(1 - z * z)
            dl = TAU * z / math.sqrt(1 - z * z)
            P("    c=%5.1f: z=%.4f under-damped  wd=%.6f rad/s  Td=%.6f s  log decrement=%.6f  peak ratio=%.6f"
              "  (next peak = %.6f of the last)" % (c, z, wd, TAU / wd, dl, math.exp(dl), math.exp(-dl)))
            P("        damping ratio back from the decrement: delta/sqrt(4 pi^2 + delta^2)=%.6f; short form delta/2pi=%.6f"
              % (dl / math.sqrt(TAU * TAU + dl * dl), dl / TAU))
            cr = crossings(m, c, k, x0, v0, 5.2 * TAU / wd, of="v")
            # the downward crossings of v after t=0 are the positive peaks at t = n Td
            peaks = [(0.0, x0)] + [p for p in cr if p[0] > 0.5 * TAU / wd]
            txt = []
            for n_, (tp, xp) in enumerate(peaks[:6]):
                xa, _ = free_closed(m, c, k, x0, v0, n_ * TAU / wd)
                note("V02 peak heights: x0 exp(-n delta) / time integration", xa, xp, scale=x0, where="c=%g, peak %d" % (c, n_))
                note_alg("V02 peak heights: x0 exp(-n delta) / closed-form response", x0 * math.exp(-n_ * dl), xa, scale=x0,
                     where="c=%g, peak %d" % (c, n_))
                txt.append("%.4f" % (xa * MM))
            Tt = (peaks[4][0] - peaks[1][0]) / 3.0
            dm = math.log(peaks[1][1] / peaks[4][1]) / 3.0
            d1 = note("V02 damped period: 2 pi / wd / timed peaks", TAU / wd, Tt, where="c=%g" % c)
            d2 = note("V02 log decrement: 2 pi z / sqrt(1 - z^2) / measured on the time run", dl, dm, where="c=%g" % c)
            P("        peaks at t = n Td (mm): %s" % ", ".join(txt))
            P("        time run: period %.9f s (differs by %.1e); decrement over 3 cycles %.9f (differs by %.1e)"
              % (Tt, d1, dm, d2))
        elif abs(z - 1) < 1e-12:
            P("    c=%5.1f: z=%.4f critically damped  x = (x0 + (v0 + wn x0) t) exp(-wn t), repeated root %.4f 1/s"
              % (c, z, -wn))
        else:
            q = math.sqrt(z * z - 1)
            P("    c=%5.1f: z=%.4f over-damped  roots %.6f and %.6f 1/s" % (c, z, -wn * (z - q), -wn * (z + q)))
        ta = last_outside(lambda t: free_closed(m, c, k, x0, v0, t)[0], 0.001, 4.0)
        tc = last_outside_rk4(m, c, k, x0, v0, 0.001, 4.0)
        d = note("V02 time to stay within a band: closed form / time integration", ta, tc, where="c=%g" % c)
        P("        last time the mass is 1 mm or more from rest: %.6f s (time run %.6f s, differs by %.1e)" % (ta, tc, d))
        row = []
        for t in (0.05, 0.1, 0.2, 0.3, 0.5, 1.0):
            xa, va = free_closed(m, c, k, x0, v0, t)
            xc, vc = rk4_to(m, c, k, no_force, x0, v0, t)
            note("V02 displacement: closed form / time integration", xa, xc, scale=x0, where="c=%g, t=%g" % (c, t))
            row.append("x(%.2f)=%+.4f" % (t, xa * MM))
        P("        " + "  ".join(row) + " mm")
    P("-- V02 how good the short forms are")
    for z in (0.05, 0.1, 0.16, 0.2, 0.3, 0.5):
        dl = TAU * z / math.sqrt(1 - z * z)
        P("    z=%.2f: wd/wn=%.6f (%.3f %% below wn)  delta=%.6f  2 pi z=%.6f (%.3f %% low)  peak ratio %.4f"
          % (z, math.sqrt(1 - z * z), (1 - math.sqrt(1 - z * z)) * 100, dl, TAU * z, (1 - TAU * z / dl) * 100, math.exp(dl)))
    P("-- V02 boundary: a critically damped mass crosses the rest position at most once")
    tcross = 0.020 / (1.0 - 20.0 * 0.020)
    xa, _ = free_closed(2.5, 100.0, 1000.0, 0.020, -1.0, tcross)
    P("    c=100, x0=20 mm, v0=-1.0 m/s: x = 0 at t = x0 / -(v0 + wn x0) = %.6f s (closed form gives %.2e mm there);"
      " with v0=0 it never crosses" % (tcross, xa * MM))
    P("-- V02 solved and practice cases")
    m, k, c, x0 = 4.0, 2500.0, 40.0, 0.010
    wn, cc, z = props(m, c, k)
    wd = wn * math.sqrt(1 - z * z)
    dl = TAU * z / math.sqrt(1 - z * z)
    Td = TAU / wd
    P("[V02-W1] m=4 kg k=2500 N/m c=40 N.s/m, released 10 mm at rest")
    P("    wn=%.5f rad/s  cc=%.4f N.s/m  z=%.5f  wd=%.6f rad/s  Td=%.6f s  delta=%.6f  peak ratio=%.5f"
      % (wn, cc, z, wd, Td, dl, math.exp(dl)))
    for t, lab in ((Td, "Td"), (0.1, "0.1 s"), (2 * Td, "2 Td")):
        xa, va = free_closed(m, c, k, x0, 0.0, t)
        xc, vc = rk4_to(m, c, k, no_force, x0, 0.0, t)
        note("V02 displacement: closed form / time integration", xa, xc, scale=x0, where="V02-W1, t=%s" % lab)
        P("    x(%s)=%+.5f mm" % (lab, xa * MM))
    xp0, xp4, ncy, Tdm, m = 0.012, 0.003, 4, 0.25, 3.0
    dl = math.log(xp0 / xp4) / ncy
    z = dl / math.sqrt(TAU * TAU + dl * dl)
    wd = TAU / Tdm
    wn = wd / math.sqrt(1 - z * z)
    k = m * wn * wn
    c = 2 * z * m * wn
    P("[V02-W2] peaks 12.0 mm and 3.0 mm, 4 cycles apart; damped period 0.25 s; m=3 kg")
    P("    delta=ln(4)/4=%.6f  z=delta/sqrt(4 pi^2 + delta^2)=%.6f  (short form delta/2pi=%.6f)"
      % (dl, z, dl / TAU))
    P("    wd=%.5f rad/s  wn=%.5f rad/s  k=%.3f N/m  c=%.4f N.s/m  cc=%.3f N.s/m" % (wd, wn, k, c, 2 * math.sqrt(k * m)))
    cr = crossings(m, c, k, xp0, 0.0, 4.6 * Tdm, of="v")
    pk = [p for p in cr if p[0] > 0.5 * Tdm]
    note("V02 back-check of a measured case: peak ratio over 4 cycles", xp0 / pk[3][1], 4.0, where="V02-W2")
    note("V02 back-check of a measured case: damped period", (pk[3][0] - pk[0][0]) / 3.0, Tdm, where="V02-W2")
    P("    back-check by a time run with these k and c: 4th peak %.6f mm, period %.8f s" % (pk[3][1] * MM, (pk[3][0] - pk[0][0]) / 3.0))
    m, k, c = 10.0, 9000.0, 90.0
    wn, cc, z = props(m, c, k)
    wd = wn * math.sqrt(1 - z * z)
    dl = TAU * z / math.sqrt(1 - z * z)
    P("[V02-P1] m=10 kg k=9000 N/m c=90 N.s/m")
    P("    wn=%.5f rad/s  cc=%.4f N.s/m  z=%.5f  wd=%.6f rad/s  Td=%.6f s  delta=%.6f  peak ratio=%.5f"
      % (wn, cc, z, wd, TAU / wd, dl, math.exp(dl)))
    ncyc = math.log(10.0) / dl
    P("    cycles for the peaks to fall to one tenth: ln(10)/delta=%.5f, so %d whole cycles; after %d cycles"
      " the peak is %.5f of the first" % (ncyc, math.ceil(ncyc), math.ceil(ncyc), math.exp(-math.ceil(ncyc) * dl)))
    cr = crossings(m, c, k, 0.010, 0.0, 3.6 * TAU / wd, of="v")
    pk = [p for p in cr if p[0] > 0.5 * TAU / wd]
    note("V02 peak heights: x0 exp(-n delta) / time integration", 0.010 * math.exp(-3 * dl), pk[2][1], scale=0.010,
         where="V02-P1, 3rd peak")
    m, k, x0 = 2.0, 50.0, 0.050
    wn, cc, _ = props(m, 0.0, k)
    P("[V02-P2] m=2 kg k=50 N/m, pushed 50 mm and released at rest: wn=%.5f rad/s cc=%.5f N.s/m" % (wn, cc))
    for c in (20.0, 52.0, 8.0):
        _, _, z = props(m, c, k)
        xa, va = free_closed(m, c, k, x0, 0.0, 0.5)
        xc, vc = rk4_to(m, c, k, no_force, x0, 0.0, 0.5)
        note("V02 displacement: closed form / time integration", xa, xc, scale=x0, where="V02-P2, c=%g" % c)
        ta = last_outside(lambda t: free_closed(m, c, k, x0, 0.0, t)[0], 0.0025, 12.0, h=1e-3)
        tc = last_outside_rk4(m, c, k, x0, 0.0, 0.0025, 12.0, h=1e-3)
        note("V02 time to stay within a band: closed form / time integration", ta, tc, where="V02-P2, c=%g" % c)
        if z > 1 + 1e-12:
            q = math.sqrt(z * z - 1)
            kind = "over-damped, roots %.5f and %.5f 1/s" % (-wn * (z - q), -wn * (z + q))
        elif z < 1 - 1e-12:
            kind = "under-damped, wd=%.5f rad/s, delta=%.5f" % (wn * math.sqrt(1 - z * z), TAU * z / math.sqrt(1 - z * z))
        else:
            kind = "critically damped"
        P("    c=%4.1f: z=%.4f %s; x(0.5 s)=%+.5f mm; last time 2.5 mm or more from rest: %.5f s"
          % (c, z, kind, xa * MM, ta))
    xpa, xpb, ncy, m, k = 0.009, 0.002, 3, 1.2, 3000.0
    dl = math.log(xpa / xpb) / ncy
    z = dl / math.sqrt(TAU * TAU + dl * dl)
    wn, cc, _ = props(m, 0.0, k)
    c = z * cc
    wd = wn * math.sqrt(1 - z * z)
    P("[V02-P3] peaks 9.0 mm and 2.0 mm, 3 cycles apart; m=1.2 kg, k=3000 N/m")
    P("    delta=%.6f  z=%.6f (short form %.6f)  wn=%.5f rad/s  cc=%.4f N.s/m  c=%.5f N.s/m  wd=%.5f rad/s  Td=%.6f s"
      % (dl, z, dl / TAU, wn, cc, c, wd, TAU / wd))
    cr = crossings(m, c, k, xpa, 0.0, 3.6 * TAU / wd, of="v", h=2e-5)
    pk = [p for p in cr if p[0] > 0.5 * TAU / wd]
    note("V02 back-check of a measured case: peak ratio over 3 cycles", xpa / pk[2][1], 4.5, where="V02-P3")
    P("    back-check by a time run with this c: 3rd peak %.6f mm" % (pk[2][1] * MM))

    # --------------------------------------------------------------------------------------
    head("V03 FORCED VIBRATION AND RESONANCE")
    m, k, c, F0 = 2.5, 1000.0, 10.0, 20.0
    wn, cc, z = props(m, c, k)
    P("-- V03 preset rig: m=2.5 kg, k=1000 N/m, c=10 N.s/m (z=%.3f), F0=20 N: X0=F0/k=%.3f mm, wn=%.3f rad/s"
      % (z, F0 / k * MM, wn))
    P("    r      w (rad/s)   MF         X (mm)      lag (deg)")
    for r in (0.25, 0.5, 0.75, 0.9, 0.95, 1.0, 1.05, 1.1, 1.25, 1.5, 2.0, 3.0):
        res = forced_case("V03 preset r=%g" % r, m, c, k, F0, r * wn, time_route=(r in (0.5, 1.0, 2.0)), quiet=True)
        P("    %-5g  %7.3f    %9.6f  %9.5f   %9.4f" % (r, r * wn, res["MF"], res["X"] * MM, res["lag"] / DEG))
    P("    the three rows r = 0.5, 1 and 2 were also found by time integration (differences in the last block)")
    P("-- V03 where the amplitude peaks (r_peak = sqrt(1 - 2 z^2), MF_max = 1 / (2 z sqrt(1 - z^2)))")
    for z in (0.05, 0.1, 0.2, 0.3, 0.5, 0.7):
        rp, mfp = math.sqrt(1 - 2 * z * z), 1.0 / (2 * z * math.sqrt(1 - z * z))
        rg, mfg = golden_max(lambda r: mf_formula(r, z), 0.01, 1.5)
        # the top of a smooth peak is flat: a search fixes its position only to about 1e-8
        note("V03 peak position r_peak: formula / golden-section search", rp, rg, where="z=%g" % z)
        note("V03 peak height MF_max: formula / golden-section search", mfp, mfg, where="z=%g" % z)
        P("    z=%.2f: r_peak=%.6f  MF_max=%.6f  (search: %.6f, %.6f)  MF at r=1: %.6f  short form 1/(2z)=%.4f (%.2f %% low)"
          % (z, rp, mfp, rg, mfg, mf_formula(1.0, z), 1 / (2 * z), (1 - (1 / (2 * z)) / mfp) * 100))
    zlim = 1 / math.sqrt(2)
    P("    z=%.6f (1/sqrt 2) and above: no peak; MF falls from 1 at r=0. Check z=0.75: MF(0.2)=%.6f MF(0.5)=%.6f MF(1)=%.6f"
      % (zlim, mf_formula(0.2, 0.75), mf_formula(0.5, 0.75), mf_formula(1.0, 0.75)))
    z = 0.1
    mfp = 1.0 / (2 * z * math.sqrt(1 - z * z))
    rp = math.sqrt(1 - 2 * z * z)
    r1 = bisect(lambda r: mf_formula(r, z) - mfp / math.sqrt(2), 0.5, rp)
    r2 = bisect(lambda r: mfp / math.sqrt(2) - mf_formula(r, z), rp, 1.5)
    P("    half-power points for z=0.1: r1=%.6f r2=%.6f; (r2 - r1)/2=%.6f against z=0.1 (short form, %.2f %% high)"
      % (r1, r2, (r2 - r1) / 2, ((r2 - r1) / 2 / z - 1) * 100))
    P("    preset peak: w=%.5f rad/s, X=%.5f mm; at w=wn exactly: X=%.5f mm" % (rp * wn, mfp * F0 / k * MM, F0 / k / (2 * z) * MM))
    P("    doubling the force to 40 N: X at r=1 becomes %.4f mm; the peak stays at %.5f rad/s"
      % (forced_case("V03 preset F0=40", m, c, k, 40.0, wn, time_route=False, quiet=True)["X"] * MM, rp * wn))
    P("-- V03 starting from rest at r=1 (preset): the swing builds up")
    X = F0 / k * mf_formula(1.0, 0.1)
    for t in (0.1, 0.25, 0.5, 1.0, 2.0, 3.0):
        xa = total_closed(m, c, k, F0, wn, 0.0, 0.0, t)
        xc, vc = rk4_to(m, c, k, lambda tt: F0 * math.sin(wn * tt), 0.0, 0.0, t)
        note("V03 full response from rest: closed form / time integration", xa, xc, scale=X, where="preset r=1, t=%g" % t)
        P("    t=%.2f s: x=%+.5f mm (time run %+.5f mm); envelope X(1 - exp(-z wn t))=%.4f mm"
          % (t, xa * MM, xc * MM, X * (1 - math.exp(-z * wn * t)) * MM))
    t95a, t95c = time_to_95(m, c, k, F0, wn)
    d = note("V03 time to reach 95 % of the steady swing: closed form / time integration", t95a, t95c, where="preset r=1")
    P("    the swing first reaches 95 mm (95 %% of 100 mm) at t=%.6f s (time run %.6f s, differs by %.1e);"
      " the envelope estimate ln(20)/(z wn) is %.5f s" % (t95a, t95c, d, math.log(20.0) / (z * wn)))
    P("    transient left after 1 s: %.4f %%, after 2 s: %.4f %%, after 3 s: %.4f %% of its start"
      % (math.exp(-2.0) * 100, math.exp(-4.0) * 100, math.exp(-6.0) * 100))
    P("-- V03 no damper at all, forced at wn (preset, c=0): no steady state")
    X0 = F0 / k
    for t in (0.5, 1.0, 2.0, 3.0):
        xa = 0.5 * X0 * (math.sin(wn * t) - wn * t * math.cos(wn * t))
        xc, vc = rk4_to(m, 0.0, k, lambda tt: F0 * math.sin(wn * tt), 0.0, 0.0, t)
        note("V03 undamped resonance from rest: closed form / time integration", xa, xc,
             scale=0.5 * X0 * wn * t, where="t=%g" % t)
        P("    t=%.1f s: x=%+.4f mm (time run %+.4f mm); swing so far about X0 wn t / 2 = %.2f mm"
          % (t, xa * MM, xc * MM, 0.5 * X0 * wn * t * MM))
    P("    the swing grows by X0 wn / 2 = %.3f mm in every second and never settles" % (0.5 * X0 * wn * MM))
    P("-- V03 no damper, forced at r=0.9 (preset, c=0): beating")
    r = 0.9
    w = r * wn
    for t in (0.5, 1.0, TAU / (wn - w) / 2, 2.0):
        xa = X0 / (1 - r * r) * (math.sin(w * t) - r * math.sin(wn * t))
        xc, vc = rk4_to(m, 0.0, k, lambda tt: F0 * math.sin(w * tt), 0.0, 0.0, t)
        note("V03 undamped beating from rest: closed form / time integration", xa, xc, scale=X0 / (1 - r * r), where="t=%g" % t)
        P("    t=%.4f s: x=%+.4f mm" % (t, nz(xa * MM, 5e-5)))
    P("    steady part %.4f mm; the swing swells and fades every 2 pi/(wn - w) = %.5f s, reaching up to %.4f mm"
      % (X0 / (1 - r * r) * MM, TAU / (wn - w), X0 / (1 - r * r) * (1 + r) * MM))
    P("-- V03 solved and practice cases")
    forced_case("V03-W1", 10.0, 40.0, 4000.0, 50.0, 15.0)
    res = forced_case("V03-W2 same system at w=wn", 10.0, 40.0, 4000.0, 50.0, 20.0)
    z = res["z"]
    rp = math.sqrt(1 - 2 * z * z)
    res2 = forced_case("V03-W2 same system at its peak", 10.0, 40.0, 4000.0, 50.0, rp * 20.0, time_route=False)
    P("    peak at r=%.6f (w=%.5f rad/s, %.5f Hz): X=%.5f mm against %.5f mm at w=wn"
      % (rp, rp * 20.0, rp * 20.0 / TAU, res2["X"] * MM, res["X"] * MM))
    forced_case("V03-P1 (6 Hz)", 20.0, 240.0, 18000.0, 90.0, TAU * 6.0)
    m, k, F0, Xres = 5.0, 2000.0, 10.0, 0.040
    wn, cc, _ = props(m, 0.0, k)
    z = (F0 / k) / (2 * Xres)
    c = z * cc
    P("[V03-P2] m=5 kg k=2000 N/m; 10 N at w=wn gives a measured swing of 40 mm")
    P("    X0=%.4f mm  MF=%.4f  z=1/(2 MF)=%.6f  cc=%.4f N.s/m  c=%.5f N.s/m" % (F0 / k * MM, Xres / (F0 / k), z, cc, c))
    forced_case("V03-P2 forward check", m, c, k, F0, wn)
    m, k, c, F0 = 10.0, 4000.0, 40.0, 50.0
    wn, cc, z = props(m, c, k)
    X = F0 / k / (2 * z)
    P("[V03-P3] the V03-W1 system started from rest at w=wn: how long until the swing is within 5 %% of %.2f mm?" % (X * MM))
    t95a, t95c = time_to_95(m, c, k, F0, wn)
    note("V03 time to reach 95 % of the steady swing: closed form / time integration", t95a, t95c, where="V03-P3")
    P("    envelope estimate ln(20)/(z wn)=%.5f s; the full response first reaches 95 %% at %.5f s (time run %.5f s)"
      % (math.log(20.0) / (z * wn), t95a, t95c))

    # --------------------------------------------------------------------------------------
    head("V04 VIBRATION ISOLATION")
    m, k, c, F0 = 100.0, 40000.0, 400.0, 200.0
    wn, cc, z = props(m, c, k)
    wrun = TAU * 600.0 / 60.0
    P("-- V04 preset: machine m=100 kg on mounts k=40 000 N/m, c=400 N.s/m; shaking force 200 N at 600 rev/min")
    P("    static deflection m g / k = %.4f mm; resonance at %.3f rev/min; isolation begins above %.3f rev/min (r = sqrt 2)"
      % (m * G0 / k * MM, rpm(wn), rpm(wn * math.sqrt(2))))
    forced_case("V04 preset at 600 rev/min", m, c, k, F0, wrun, isolation=True)
    forced_case("V04 preset passing resonance (r=1)", m, c, k, F0, wn, isolation=True)
    P("-- V04 transmissibility for four damping ratios (the plot of the lesson)")
    rs = (0.5, 1.0, math.sqrt(2), 2.0, 2.5, 3.0, math.pi, 4.0)
    P("    r:        " + "  ".join("%8.5f" % r for r in rs))
    for z in (0.0, 0.1, 0.2, 0.5):
        vals = []
        for r in rs:
            if z == 0.0 and r == 1.0:
                vals.append("  no value")
            else:
                vals.append("%8.5f" % tr_formula(r, z))
        P("    z=%.1f:    %s" % (z, "  ".join(vals)))
    P("    every curve passes through TR = 1 at r = sqrt 2 = %.9f; crossing found by bisection:" % math.sqrt(2))
    for z in (0.05, 0.1, 0.2, 0.5, 1.0):
        rx = bisect(lambda r: 1.0 - tr_formula(r, z), 1.05, 3.0)
        note("V04 crossover r where TR = 1: sqrt 2 / bisection", math.sqrt(2), rx, where="z=%g" % z)
        P("      z=%.2f: TR = 1 at r=%.9f" % (z, rx))
    P("    largest TR for each damping ratio (search): " + "; ".join(
        "z=%.1f: %.4f at r=%.4f" % (z, golden_max(lambda r: tr_formula(r, z), 0.3, 1.3)[1],
                                    golden_max(lambda r: tr_formula(r, z), 0.3, 1.3)[0]) for z in (0.1, 0.2, 0.5)))
    P("-- V04 activity 2: light and heavy damping on the preset machine (same mounts, 200 N)")
    for cdamp in (400.0, 2000.0):
        a = forced_case("c=%g at r=1" % cdamp, m, cdamp, k, F0, wn, quiet=True)
        b = forced_case("c=%g at 600 rev/min" % cdamp, m, cdamp, k, F0, wrun, quiet=True)
        P("    c=%6.0f (z=%.2f): force on the floor %.3f N at resonance (TR %.5f), %.4f N at 600 rev/min (TR %.6f)"
          % (cdamp, a["z"], a["FT"], a["TR"], b["FT"], b["TR"]))
    P("-- V04 activity 3: three sets of mounts under the same machine (c=400 N.s/m, 200 N at 600 rev/min)")
    for kk in (160000.0, 40000.0, 25000.0):
        b = forced_case("mount k=%g" % kk, m, 400.0, kk, F0, wrun, quiet=True)
        P("    k=%7.0f N/m: wn=%.4f rad/s (%.2f rev/min)  z=%.5f  r=%.5f  TR=%.6f  force on floor %.4f N"
          "  isolation %.2f %%  static deflection %.3f mm"
          % (kk, b["wn"], rpm(b["wn"]), b["z"], b["r"], b["TR"], b["FT"], (1 - b["TR"]) * 100, m * G0 / kk * MM))
    P("-- V04 design short form with no damping: TR = 1/(r^2 - 1) for r > sqrt 2, so r = sqrt(1 + 1/TR)")
    for TRt in (0.5, 0.2, 0.1, 0.05):
        r = math.sqrt(1 + 1 / TRt)
        P("    TR=%.2f needs r=%.6f (check: %.6f); with z=0.05 the same r gives TR=%.6f; with z=0.1, %.6f"
          % (TRt, r, tr_formula(r, 0.0), tr_formula(r, 0.05), tr_formula(r, 0.1)))
    P("-- V04 base excitation preset: instrument m=2 kg on k=800 N/m, c=16 N.s/m; base moves 2 mm at 50 rad/s")
    m, k, c, Y, w = 2.0, 800.0, 16.0, 0.002, 50.0

    def base_case(tag, m, c, k, Y, w):
        wn, cc, z = props(m, c, k)
        r = w / wn
        TR, RL = tr_formula(r, z), rel_formula(r, z)
        Zc = complex(k - m * w * w, c * w)
        Xc = complex(k, c * w) * Y / Zc
        Zrel = Xc - Y
        note_alg("V04 absolute motion ratio X/Y: formula / phasor algebra", TR, abs(Xc) / Y, where=tag)
        note_alg("V04 relative motion ratio Z/Y: formula / phasor algebra", RL, abs(Zrel) / Y, where=tag)
        ax, bx, av, bv = steady_time(m, c, k, lambda t: k * Y * math.sin(w * t) + c * w * Y * math.cos(w * t), w)
        d1 = note("V04 absolute motion ratio X/Y: formula / time integration", TR, math.hypot(ax, bx) / Y, where=tag)
        d2 = note("V04 relative motion ratio Z/Y: formula / time integration", RL, math.hypot(ax - Y, bx) / Y, where=tag)
        P("[%s] m=%g kg k=%g N/m c=%g N.s/m; base Y=%g mm at w=%.6g rad/s (%.5g Hz)" % (tag, m, k, c, Y * MM, w, w / TAU))
        P("    wn=%.5f rad/s  z=%.5f  r=%.6f  X/Y=%.6f  X=%.5f mm  Z/Y=%.6f  Z=%.5f mm  [time route differs by %.1e, %.1e]"
          % (wn, z, r, TR, TR * Y * MM, RL, RL * Y * MM, d1, d2))
        P("    force in the mounts = m w^2 X = %.5f N" % (m * w * w * TR * Y))
        return TR, RL

    base_case("V04 base preset / V04-W3", m, c, k, Y, w)
    P("    relative motion Z/Y at r = 0.5, 1, sqrt 2, 2, 4 for z=0.2: " + ", ".join(
        "%.5f" % rel_formula(r, 0.2) for r in (0.5, 1.0, math.sqrt(2), 2.0, 4.0)))
    P("-- V04 solved and practice cases")
    w = TAU * 1500.0 / 60.0
    F0 = 0.02 * w * w
    P("[V04-W1] m=200 kg on mounts k=320 000 N/m, c=800 N.s/m; 1500 rev/min; unbalance 0.02 kg.m gives"
      " F0 = m_u e w^2 = %.4f N" % F0)
    forced_case("V04-W1", 200.0, 800.0, 320000.0, F0, w, isolation=True)
    m = 80.0
    w = TAU * 1500.0 / 60.0
    r = math.sqrt(1 + 1 / 0.1)
    wn = w / r
    k = m * wn * wn
    P("[V04-W2] m=80 kg at 1500 rev/min (%.5f rad/s); no more than one tenth of the force may reach the floor; damping neglected" % w)
    P("    r=sqrt(11)=%.6f  wn=%.5f rad/s (%.4f Hz)  total k=%.2f N/m  static deflection g/wn^2=%.5f mm (check m g/k=%.5f mm)"
      % (r, wn, wn / TAU, k, G0 / (wn * wn) * MM, m * G0 / k * MM))
    P("    with mounts of z=0.05 at this stiffness: TR=%.6f" % tr_formula(r, 0.05))
    forced_case("V04-W2 check with z=0.05", m, 2 * 0.05 * m * wn, k, 100.0, w, isolation=True)
    forced_case("V04-P1 (1440 rev/min)", 50.0, 600.0, 180000.0, 300.0, TAU * 1440.0 / 60.0, isolation=True)
    forced_case("V04-P2 (same machine at 720 rev/min)", 50.0, 600.0, 180000.0, 300.0, TAU * 720.0 / 60.0, isolation=True)
    base_case("V04-P3 (12 Hz)", 5.0, 60.0, 4500.0, 0.0015, TAU * 12.0)

    # --------------------------------------------------------------------------------------
    head("V05 TWO-DEGREE-OF-FREEDOM VIBRATION")
    P("-- V05 preset A: wall - k - m - kc - m - k - wall, m=2 kg each, k=800 N/m each, coupling kc=500 N/m")
    sysA, modesA = tdof_report("V05 preset A", "two equal masses between two walls", 2.0, 2.0, 1300.0, -500.0, 1300.0)
    P("    single-mass guesses that are NOT natural frequencies of the pair: sqrt(k/m)=%.4f, sqrt((k+kc)/m)=%.4f rad/s"
      % (math.sqrt(800 / 2.0), math.sqrt(1300 / 2.0)))
    P("    pull mass 1 by 10 mm, hold mass 2 at rest position, release:")
    w1, w2 = math.sqrt(modesA[0][0]), math.sqrt(modesA[1][0])
    for t in (0.05, 0.1, 0.2, math.pi / (w2 - w1), 0.5):
        xa = tdof_modal_free(sysA, modesA, (0.010, 0.0), t)
        xc = tdof_rk4_to(sysA, (0.010, 0.0, 0.0, 0.0), t)
        note("V05 free response: sum of the two modes / time integration", xa[0], xc[0], scale=0.010, where="preset A x1, t=%.4g" % t)
        note("V05 free response: sum of the two modes / time integration", xa[1], xc[1], scale=0.010, where="preset A x2, t=%.4g" % t)
        prod = (0.010 * math.cos(0.5 * (w2 - w1) * t) * math.cos(0.5 * (w2 + w1) * t),
                0.010 * math.sin(0.5 * (w2 - w1) * t) * math.sin(0.5 * (w2 + w1) * t))
        note_alg("V05 free response: sum of the two modes / product (beat) form", xa[0], prod[0], scale=0.010, where="preset A x1")
        note_alg("V05 free response: sum of the two modes / product (beat) form", xa[1], prod[1], scale=0.010, where="preset A x2")
        P("      t=%.5f s: x1=%+.5f mm  x2=%+.5f mm  (time run %+.5f, %+.5f)"
          % (t, nz(xa[0] * MM), xa[1] * MM, nz(xc[0] * MM), xc[1] * MM))
    P("    the swing has passed wholly to mass 2 at t = pi/(w2 - w1) = %.6f s and is back at mass 1 at %.6f s"
      % (math.pi / (w2 - w1), TAU / (w2 - w1)))
    P("-- V05 what-if: weak coupling spring kc=41 N/m")
    sysB, modesB = tdof_report("V05 weak coupling", "the same with kc=41 N/m", 2.0, 2.0, 841.0, -41.0, 841.0)
    w1, w2 = math.sqrt(modesB[0][0]), math.sqrt(modesB[1][0])
    P("    the swing passes to mass 2 in pi/(w2 - w1) = %.6f s" % (math.pi / (w2 - w1)))
    xa = tdof_modal_free(sysB, modesB, (0.010, 0.0), math.pi / (w2 - w1))
    xc = tdof_rk4_to(sysB, (0.010, 0.0, 0.0, 0.0), math.pi / (w2 - w1))
    note("V05 free response: sum of the two modes / time integration", xa[1], xc[1], scale=0.010, where="weak coupling x2")
    P("    at that time x1=%+.6f mm, x2=%+.6f mm" % (nz(xa[0] * MM, 5e-7), xa[1] * MM))
    P("-- V05 boundary: no coupling spring (kc=0): the frequency equation has a double root")
    a, b, c0 = 4.0, -(2 * 800.0 + 2 * 800.0), 800.0 * 800.0
    P("    discriminant %.3e; both roots w^2=%.4f (w=%.4f rad/s); any amplitude ratio satisfies the equations"
      % (b * b - 4 * a * c0, -b / (2 * a), math.sqrt(-b / (2 * a))))
    P("-- V05 solved and practice cases")
    sysW, modesW = tdof_report("V05-W1", "chain wall-k1-m1-k2-m2, m1=3 m2=1.5 kg, k1=2400 k2=1200 N/m", 3.0, 1.5, 3600.0, -1200.0, 1200.0)
    r2 = modesW[1][1]
    P("    mode 2 node: the point of spring k2 at fraction 1/(1 - X2/X1) = %.6f of its length from m1 stays still" % (1 / (1 - r2)))
    P("[V05-W3] the V05-W1 chain: m1 pulled 6 mm, m2 held at its rest position, released")
    g1, g2 = modesW[0][1], modesW[1][1]
    a1 = (3.0 * 0.006) / (3.0 + 1.5 * g1 * g1)
    a2 = (3.0 * 0.006) / (3.0 + 1.5 * g2 * g2)
    P("    mode amplitudes at m1: %.5f mm (mode 1), %.5f mm (mode 2)" % (a1 * MM, a2 * MM))
    for t in (0.05, 0.1, 0.25):
        xa = tdof_modal_free(sysW, modesW, (0.006, 0.0), t)
        xc = tdof_rk4_to(sysW, (0.006, 0.0, 0.0, 0.0), t)
        note("V05 free response: sum of the two modes / time integration", xa[0], xc[0], scale=0.006, where="V05-W3 x1, t=%g" % t)
        note("V05 free response: sum of the two modes / time integration", xa[1], xc[1], scale=0.006, where="V05-W3 x2, t=%g" % t)
        P("    t=%.2f s: x1=%+.5f mm  x2=%+.5f mm" % (t, xa[0] * MM, xa[1] * MM))
    sysP, modesP = tdof_report("V05-P1", "chain wall-k1-m1-k2-m2, m1=5 m2=2 kg, k1=4000 k2=1500 N/m", 5.0, 2.0, 5500.0, -1500.0, 1500.0)
    P("    mode 2 node at fraction %.6f of spring k2 from m1" % (1 / (1 - modesP[1][1])))
    P("    m2 pulled 10 mm, m1 held at its rest position, released:")
    g1, g2 = modesP[0][1], modesP[1][1]
    P("    mode amplitudes at m1: %+.5f mm (mode 1), %+.5f mm (mode 2)"
      % ((2.0 * g1 * 0.010) / (5.0 + 2.0 * g1 * g1) * MM, (2.0 * g2 * 0.010) / (5.0 + 2.0 * g2 * g2) * MM))
    for t in (0.05, 0.1):
        xa = tdof_modal_free(sysP, modesP, (0.0, 0.010), t)
        xc = tdof_rk4_to(sysP, (0.0, 0.010, 0.0, 0.0), t)
        note("V05 free response: sum of the two modes / time integration", xa[0], xc[0], scale=0.010, where="V05-P1 x1, t=%g" % t)
        note("V05 free response: sum of the two modes / time integration", xa[1], xc[1], scale=0.010, where="V05-P1 x2, t=%g" % t)
        P("      t=%.2f s: x1=%+.5f mm  x2=%+.5f mm" % (t, xa[0] * MM, xa[1] * MM))
    J1, J2, kt = 0.4, 0.6, 2160.0
    sysR, modesR = tdof_report("V05-P2", "two rotors on a shaft, J1=0.4 J2=0.6 kg.m2, kt=2160 N.m/rad, free at both ends",
                               J1, J2, kt, -kt, kt, units="kg.m2, N.m/rad")
    wsh = math.sqrt(kt * (J1 + J2) / (J1 * J2))
    note_alg("V05 two-rotor frequency: sqrt(kt (J1+J2)/(J1 J2)) / frequency equation", wsh, math.sqrt(modesR[1][0]), where="V05-P2")
    P("    mode 1 is w=0: both rotors turn together and the shaft carries no twist (not a vibration)")
    P("    short form sqrt(kt (J1 + J2)/(J1 J2)) = %.6f rad/s (%.5f Hz, %.3f rev/min); node at J2/(J1+J2) = %.4f of the"
      " shaft length from rotor 1" % (wsh, wsh / TAU, rpm(wsh), J2 / (J1 + J2)))

    P("-- V05 vibration absorber, activity 3: main m1=20 kg on k1=8000 N/m, 40 N at w=20 rad/s (its own resonance)")
    m1, k1, F0, w = 20.0, 8000.0, 40.0, 20.0
    P("    without an absorber: k1 - m1 w^2 = %.3f N/m, so no steady amplitude exists at this speed; X0=F0/k1=%.3f mm"
      % (k1 - m1 * w * w, F0 / k1 * MM))

    def absorber(tag, m1, k1, m2, k2, F0, w, show=True):
        sysm = (m1, m2, k1 + k2, -k2, k2)
        modes = tdof_closed(*sysm)
        X1, X2, det = tdof_forced_cramer(sysm, F0, w)
        Y1, Y2 = tdof_forced_modal(sysm, modes, F0, w)
        sc = max(abs(X1), abs(X2))
        note_alg("V05 forced amplitudes: Cramer's rule / sum over the modes", X1, Y1, scale=sc, where=tag)
        note_alg("V05 forced amplitudes: Cramer's rule / sum over the modes", X2, Y2, scale=sc, where=tag)
        if show:
            P("    [%s] m2=%g kg k2=%g N/m at w=%.5g rad/s: X1=%+.5f mm  X2=%+.5f mm  (absorber spring force %.4f N)"
              % (tag, m2, k2, w, nz(X1 * MM), X2 * MM, k2 * (X2 - X1)))
        return sysm, modes, X1, X2

    sysT, modesT, X1, X2 = absorber("tuned", m1, k1, 4.0, 1600.0, F0, w)
    wa, wb = math.sqrt(modesT[0][0]), math.sqrt(modesT[1][0])
    ra, rb = absorber_split(4.0 / 20.0)
    note_alg("V05 absorber: the two new natural frequencies, recalled short form / frequency equation", ra * 20.0, wa, where="mu=0.2")
    note_alg("V05 absorber: the two new natural frequencies, recalled short form / frequency equation", rb * 20.0, wb, where="mu=0.2")
    P("    with the absorber the pair has natural frequencies %.5f and %.5f rad/s (%.3f and %.3f rev/min);"
      " short form gives %.5f and %.5f" % (wa, wb, rpm(wa), rpm(wb), ra * 20.0, rb * 20.0))
    # time run started on the steady solution x = X sin(w t): x(0) = 0, v(0) = w X
    y = (0.0, 0.0, w * X1, w * X2)
    hh = (TAU / w) / 2000.0
    big1 = big2 = 0.0
    for i in range(10 * 2000):
        y = tdof_step(*sysT, lambda t: F0 * math.sin(w * t), i * hh, y, hh)
        big1, big2 = max(big1, abs(y[0])), max(big2, abs(y[1]))
    note("V05 absorber: main mass stays still in a 10-period time run (relative to the absorber swing)", big1, 0.0,
         scale=abs(X2), where="tuned")
    note("V05 absorber: absorber swing in the time run / Cramer's rule", big2, abs(X2), where="tuned")
    P("    time run of 10 periods started on that solution: largest main-mass movement %.3e mm, largest absorber swing %.6f mm"
      % (big1 * MM, big2 * MM))
    for k2 in (1200.0, 1400.0, 1800.0, 2000.0):
        absorber("absorber spring %g N/m" % k2, m1, k1, 4.0, k2, F0, w)
    for ww in (19.0, 21.0):
        _, _, X1d, _ = absorber("tuned absorber, speed %g rad/s" % ww, m1, k1, 4.0, 1600.0, F0, ww)
        P("        without the absorber at %g rad/s the main mass would swing %+.4f mm" % (ww, F0 / (k1 - m1 * ww * ww) * MM))
    P("[V05-W2] machine m1=150 kg on k1=540 000 N/m runs at its resonance, 60 rad/s (%.3f rev/min); shaking force 180 N;"
      " the absorber may swing 4 mm" % rpm(60.0))
    k2 = 180.0 / 0.004
    m2 = k2 / 60.0 ** 2
    P("    k2 = F0/X2 = %.2f N/m  m2 = k2/w^2 = %.5f kg  mass ratio %.6f" % (k2, m2, m2 / 150.0))
    sysm, modes, X1, X2 = absorber("V05-W2", 150.0, 540000.0, m2, k2, 180.0, 60.0)
    ra, rb = absorber_split(m2 / 150.0)
    note_alg("V05 absorber: the two new natural frequencies, recalled short form / frequency equation", ra * 60.0, math.sqrt(modes[0][0]), where="V05-W2")
    note_alg("V05 absorber: the two new natural frequencies, recalled short form / frequency equation", rb * 60.0, math.sqrt(modes[1][0]), where="V05-W2")
    P("    new natural frequencies %.5f and %.5f rad/s (%.3f and %.3f rev/min); ratios %.6f and %.6f"
      % (math.sqrt(modes[0][0]), math.sqrt(modes[1][0]), rpm(math.sqrt(modes[0][0])), rpm(math.sqrt(modes[1][0])), ra, rb))
    P("[V05-P3] m1=60 kg on k1=96 000 N/m, 120 N at w=40 rad/s; absorber m2=6 kg")
    k2 = 6.0 * 40.0 ** 2
    sysm, modes, X1, X2 = absorber("V05-P3 tuned", 60.0, 96000.0, 6.0, k2, 120.0, 40.0)
    ra, rb = absorber_split(0.1)
    note_alg("V05 absorber: the two new natural frequencies, recalled short form / frequency equation", ra * 40.0, math.sqrt(modes[0][0]), where="V05-P3")
    note_alg("V05 absorber: the two new natural frequencies, recalled short form / frequency equation", rb * 40.0, math.sqrt(modes[1][0]), where="V05-P3")
    P("    k2=%.1f N/m; new natural frequencies %.5f and %.5f rad/s (%.3f and %.3f rev/min)"
      % (k2, math.sqrt(modes[0][0]), math.sqrt(modes[1][0]), rpm(math.sqrt(modes[0][0])), rpm(math.sqrt(modes[1][0]))))
    absorber("V05-P3 at 42 rad/s", 60.0, 96000.0, 6.0, k2, 120.0, 42.0)
    P("        without the absorber at 42 rad/s: %+.4f mm" % (120.0 / (96000.0 - 60.0 * 42.0 ** 2) * MM))

    # --------------------------------------------------------------------------------------
    head("STARTER HAND-CHECKS (section 5 of each starter specification), executed")

    def verdict(ok):
        return "CORRECT" if ok else "NOT CORRECT"

    m, k, x0 = 2.0, 200.0, 0.01
    wn = math.sqrt(k / m)
    E = 0.5 * k * x0 * x0
    xa, _ = free_closed(m, 0.0, k, x0, 0.0, math.pi / 20.0)
    xc, _ = rk4_to(m, 0.0, k, no_force, x0, 0.0, math.pi / 20.0)
    ok = abs(wn - 10.0) < 1e-12 and abs(E - 0.01) < 1e-15 and abs(xa) < 1e-15 and abs(xc) < 1e-9
    P("[V01] m=2, k=200, x0=0.01, v0=0: stated wn=10, E=0.01 J, x(pi/20)=0")
    P("    computed wn=%.12f rad/s  E=%.12f J  x(pi/20)=%.3e m (closed form), %.3e m (time run)  -> %s"
      % (wn, E, xa, xc, verdict(ok)))
    m, k, c = 1.0, 100.0, 10.0
    wn, cc, z = props(m, c, k)
    wd = wn * math.sqrt(1 - z * z)
    dl = TAU * z / math.sqrt(1 - z * z)
    cr = crossings(m, c, k, 0.01, 0.0, 2.6 * TAU / wd, of="v", h=2e-5)
    pk = [p for p in cr if p[0] > 0.5 * TAU / wd]
    dm = math.log(0.01 / pk[0][1])
    Tm = pk[1][0] - pk[0][0]
    ok = abs(z - 0.5) < 1e-12 and abs(wd - 8.660254) < 5e-7 and abs(dl - 3.627599) < 5e-7
    P("[V02] m=1, k=100, c=10: stated z=0.5, wd~8.660254, delta~3.627599")
    P("    computed z=%.12f  wd=%.9f rad/s  delta=%.9f; time run: wd=%.9f, delta=%.9f  -> %s"
      % (z, wd, dl, TAU / Tm, dm, verdict(ok and abs(TAU / Tm - wd) < 1e-6 and abs(dm - dl) < 1e-6)))
    m, k, c, F0, w = 1.0, 100.0, 2.0, 1.0, 10.0
    X = F0 / math.sqrt((k - m * w * w) ** 2 + (c * w) ** 2)
    ph = math.atan2(c * w, k - m * w * w)
    Xb, phb, _ = steady_complex(m, c, k, F0, w)
    ax, bx, av, bv = steady_time(m, c, k, lambda t: F0 * math.sin(w * t), w)
    ok = abs(X - 0.05) < 1e-15 and abs(ph - math.pi / 2) < 1e-15 and abs(Xb - 0.05) < 1e-15 \
        and abs(math.hypot(ax, bx) - 0.05) < 1e-8 and abs(math.atan2(-bx, ax) - math.pi / 2) < 1e-7
    P("[V03] m=1, k=100, c=2, F0=1, w=10: stated X=0.05 m, phase pi/2")
    P("    computed X=%.12f m  phase=%.12f rad (pi/2=%.12f); phasor X=%.12f; time run X=%.10f, phase=%.10f  -> %s"
      % (X, ph, math.pi / 2, Xb, math.hypot(ax, bx), math.atan2(-bx, ax), verdict(ok)))
    T = tr_formula(2.0, 0.0)
    rx = bisect(lambda r: 1.0 - tr_formula(r, 0.0), 1.05, 3.0)
    rx2 = bisect(lambda r: 1.0 - tr_formula(r, 0.3), 1.05, 3.0)
    ok = abs(T - 1.0 / 3.0) < 1e-15 and abs(rx - math.sqrt(2)) < 1e-12 and abs(rx2 - math.sqrt(2)) < 1e-12
    P("[V04] z=0, r=2: stated T=1/3; crossover sqrt 2")
    P("    computed T=%.15f (1/3=%.15f); T=1 at r=%.12f for z=0 and r=%.12f for z=0.3 (sqrt 2=%.12f)  -> %s"
      % (T, 1.0 / 3.0, rx, rx2, math.sqrt(2), verdict(ok)))
    A = tdof_closed(1.0, 1.0, 200.0, -100.0, 200.0)
    B = tdof_jacobi(1.0, 1.0, 200.0, -100.0, 200.0)
    T1, _ = tdof_period_timed((1.0, 1.0, 200.0, -100.0, 200.0), A[0][1])
    T2, _ = tdof_period_timed((1.0, 1.0, 200.0, -100.0, 200.0), A[1][1])
    ok = abs(A[0][0] - 100.0) < 1e-9 and abs(A[1][0] - 300.0) < 1e-9 and abs(A[0][1] - 1.0) < 1e-12 \
        and abs(A[1][1] + 1.0) < 1e-12 and abs(B[0][0] - 100.0) < 1e-9 and abs(B[1][0] - 300.0) < 1e-9 \
        and abs((TAU / T1) ** 2 - 100.0) < 1e-5 and abs((TAU / T2) ** 2 - 300.0) < 1e-5
    P("[V05] M=I kg, K=[[200,-100],[-100,200]]: stated w^2=100, 300; modes (1,1), (1,-1)")
    P("    computed w^2=%.9f, %.9f; ratios %+.9f, %+.9f; Jacobi w^2=%.9f, %.9f; timed w^2=%.6f, %.6f  -> %s"
      % (A[0][0], A[1][0], A[0][1], A[1][1], B[0][0], B[1][0], (TAU / T1) ** 2, (TAU / T2) ** 2, verdict(ok)))

    # --------------------------------------------------------------------------------------
    head("LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the natural scale of the quantity)")
    for q in ORDER:
        P("  %-92s %.2e   (%s)" % (q, WORST[q][0], WORST[q][1]))
    alg = max(WORST[q][0] for q in ORDER if q in ALGEBRAIC)
    num = max(WORST[q][0] for q in ORDER if q not in ALGEBRAIC)
    P("Two algebraic routes (%d quantities): largest disagreement %.2e"
      % (len([q for q in ORDER if q in ALGEBRAIC]), alg))
    P("An algebraic route against a time run, a timed crossing or a search (%d quantities): largest disagreement %.2e"
      % (len([q for q in ORDER if q not in ALGEBRAIC]), num))
    P("The largest figure is the position of the response peak found by a search: the top of a smooth peak is")
    P("flat, so a search fixes its position only to about the square root of the rounding error, while the")
    P("height of the same peak agrees to rounding error. Every other quantity agrees to 2e-09 or better.")

    # --------------------------------------------------------------------------------------
    # Added 24 December 2026 (plan draft 1.1). Everything above this line prints exactly what
    # draft 1.0 cited, line for line; new values are only ever added below it.
    head("PLAN CORRECTIONS (plan draft 1.1): values behind the corrected statements")

    P("-- V02 band time against damping: preset m=2.5 kg, k=1000 N/m, released from 20 mm, band 1 mm")

    def band_time(c):
        f = lambda t: free_closed(2.5, c, 1000.0, 0.020, 0.0, t)[0]
        ta = last_outside(f, 0.001, 3.0)
        tc = last_outside_rk4(2.5, c, 1000.0, 0.020, 0.0, 0.001, 3.0)
        return ta, tc

    zstar = math.log(20.0) / math.sqrt(math.pi ** 2 + math.log(20.0) ** 2)
    P("    the first swing past the centre is exactly 1 mm at z=ln20/sqrt(pi^2+ln^2 20)=%.6f (c=%.4f N.s/m)"
      % (zstar, zstar * 100.0))
    for lab, z in (("z=0.69", 0.69), ("just above that z", zstar + 1e-6), ("z=0.70", 0.70), ("z=1 (critical)", 1.0)):
        ta, tc = band_time(z * 100.0)
        P("    %-18s last time 1 mm or more from rest: %.6f s (time run %.6f s)" % (lab, ta, tc))

    P("-- V02 the curve through the tops is not a bound (z=0.1)")
    zz, wn = 0.1, 20.0
    f = lambda t: abs(free_closed(2.5, 10.0, 1000.0, 0.020, 0.0, t)[0]) / (0.020 * math.exp(-zz * wn * t))
    _, top = golden_max(f, 0.0, 0.08)
    P("    largest |x| over x0 exp(-z wn t): %.6f (search); 1/sqrt(1-z^2)=%.6f" % (top, 1.0 / math.sqrt(1 - zz * zz)))

    P("-- V02 the two forms just above critical damping (z=1+1e-14, x0=20 mm, t=0.1 s)")
    zz = 1.0 + 1e-14
    q = math.sqrt(zz * zz - 1.0)
    s1, s2 = -20.0 * (zz - q), -20.0 * (zz + q)
    xo = (-s2 * 0.020 * math.exp(s1 * 0.1) + s1 * 0.020 * math.exp(s2 * 0.1)) / (s1 - s2)
    xc = 0.020 * (1.0 + 20.0 * 0.1) * math.exp(-2.0)
    P("    over-damped two-root form %.9f m, critical form %.9f m; they differ by more than 1e-12 of x0: %s"
      % (xo, xc, "yes (digits lost to cancellation)" if abs(xo - xc) / 0.020 > 1e-12 else "no"))

    P("-- V03 / V04 where a response curve leaves a top value of 6 (formula, checked by bisection)")
    zm = math.sqrt((1.0 - math.sqrt(1.0 - 4.0 / 144.0)) / 2.0)
    zm2 = bisect(lambda z: 1.0 / (2 * z * math.sqrt(1 - z * z)) - 6.0, 0.02, 0.3)
    P("    MF: largest value is 6 at z=%.6f (bisection %.6f)" % (zm, zm2))

    def tr_peak(z):
        r = math.sqrt((math.sqrt(1.0 + 8.0 * z * z) - 1.0) / (4.0 * z * z))
        return r, tr_formula(r, z)

    zt = bisect(lambda z: tr_peak(z)[1] - 6.0, 0.02, 0.3)
    P("    TR: largest value is 6 at z=%.6f" % zt)

    P("-- V04 largest TR from the closed form r^2=(sqrt(1+8 z^2)-1)/(4 z^2), against a search")
    for z in (0.05, 0.1, 0.2, 0.5):
        r, tr = tr_peak(z)
        rs, ts = golden_max(lambda u: tr_formula(u, z), 0.3, 1.2)
        P("    z=%.2f: largest TR %.6f at r=%.6f (%.3f rev/min on the preset); search %.6f at r=%.6f"
          % (z, tr, r, rpm(20.0 * r), ts, rs))
    for n in (190.0, 600.0):
        r = TAU * n / 60.0 / 20.0
        P("    preset machine at %.0f rev/min: r=%.6f TR=%.6f force on the floor %.4f N" % (n, r, tr_formula(r, 0.1), 200.0 * tr_formula(r, 0.1)))

    P("-- V04 mounts for a wanted TR at a stated damping ratio: T^2 u^2 - 2 B u - (1 - T^2) = 0, u = r^2,")
    P("   B = T^2 + 2 z^2 (1 - T^2); TR = 0.1 for the V04-W2 machine, m=80 kg at 1500 rev/min")
    for z in (0.05, 0.10):
        T = 0.1
        B = T * T + 2 * z * z * (1 - T * T)
        r = math.sqrt((B + math.sqrt(B * B + T * T * (1 - T * T))) / (T * T))
        rb = bisect(lambda u: tr_formula(u, z) - T, 2.0, 8.0)
        wn = TAU * 1500.0 / 60.0 / r
        P("    z=%.2f: r=%.6f (bisection %.6f)  wn=%.5f rad/s  k=%.2f N/m  static deflection %.4f mm"
          % (z, r, rb, wn, 80.0 * wn * wn, G0 / (wn * wn) * MM))

    P("-- V03 starting from rest: reaching 95 % of X is not the start having died away (preset)")
    for r in (0.5, 1.0):
        w = 20.0 * r
        X = 0.020 * mf_formula(r, 0.1)
        ph = lag_formula(r, 0.1)
        xs, vs = X * math.sin(ph), -w * X * math.cos(ph)
        free = lambda t: total_closed(2.5, 10.0, 1000.0, 20.0, w, 0.0, 0.0, t) - X * math.sin(w * t - ph)
        ta = last_outside(free, 0.05 * X, 3.0)
        tc = last_outside_rk4(2.5, 10.0, 1000.0, xs, vs, 0.05 * X, 3.0)
        t95, t95c = time_to_95(2.5, 10.0, 1000.0, 20.0, w)
        P("    r=%.1f: swing first reaches 95 %% of X=%.3f mm at %.6f s (time run %.6f s); the starting motion is"
          % (r, X * MM, t95, t95c))
        P("           within 5 %% of X for good from %.6f s (free response %.6f s)" % (ta, tc))

    P("-- V03 no damper, forced at wn from rest: when the swing first passes 125 mm")
    nd = lambda t: 0.010 * (math.sin(20.0 * t) - 20.0 * t * math.cos(20.0 * t))
    i = 0
    while abs(nd(i * 1e-4)) < 0.125:
        i += 1
    ta = bisect(lambda t: abs(nd(t)) - 0.125, (i - 1) * 1e-4, i * 1e-4)
    xr, _ = rk4_to(2.5, 0.0, 1000.0, lambda t: 20.0 * math.sin(20.0 * t), 0.0, 0.0, ta)
    P("    at t=%.6f s (the time run there gives %.4f mm)" % (ta, abs(xr) * MM))

    P("-- V05 tuned absorber (m1=20, k1=8000, m2=4, k2=1600, 40 N at 20 rad/s): the start from rest")
    sysm = (20.0, 4.0, 9600.0, -1600.0, 1600.0)
    modes = tdof_closed(*sysm)
    (l1, p1), (l2, p2) = modes[0], modes[1]
    w1, w2 = math.sqrt(l1), math.sqrt(l2)
    b = 0.025 * 20.0 / (p1 - p2)          # x2 starts with velocity +0.5 m/s once the steady part is removed
    x1m = lambda t: b / w1 * math.sin(w1 * t) - b / w2 * math.sin(w2 * t)
    end = 10.0 * TAU / 20.0
    h = end / 40000
    y = (0.0, 0.0, 0.0, 0.0)
    big_c = big_a = 0.0
    for i in range(40000):
        y = tdof_step(*sysm, lambda t: 40.0 * math.sin(20.0 * t), i * h, y, h)
        big_c = max(big_c, abs(y[0]))
        big_a = max(big_a, abs(x1m((i + 1) * h)))
    P("    largest machine swing in 10 forcing periods: %.4f mm (sum of the two modes); %.4f mm (time run)"
      % (big_a * MM, big_c * MM))
    P("    hand-over test (w1+w2)/(w2-w1) on the symmetric pairs: %.6f (kc=500) and %.6f (kc=41); odd whole numbers"
      % ((20.0 + 30.0) / (30.0 - 20.0), (20.0 + 21.0) / (21.0 - 20.0)))

    P("-- V05 tuned speed, other absorber springs: the absorber swing is F/(m2 w^2) at every spring")
    for k2 in (1000.0, 1600.0, 2200.0):
        X1, X2, _ = tdof_forced_cramer((20.0, 4.0, 8000.0 + k2, -k2, k2), 40.0, 20.0)
        P("    k2=%4.0f N/m: X1=%+.4f mm  X2=%+.4f mm  spring force on the machine %+.4f N"
          % (k2, nz(X1 * MM), X2 * MM, k2 * (X2 - X1)))

    P("-- V02 short form read the other way (plan draft 1.2): zeta ~ delta/(2 pi) is high")
    for z in (0.05, 0.1, 0.2, 0.3):
        d = 2.0 * math.pi * z / math.sqrt(1.0 - z * z)
        P("    z=%.2f: delta/(2 pi)=%.6f, high by %.3f %% (delta=2 pi z is low by %.3f %%)"
          % (z, d / (2.0 * math.pi), 100.0 * (d / (2.0 * math.pi) / z - 1.0), 100.0 * (1.0 - 2.0 * math.pi * z / d)))
