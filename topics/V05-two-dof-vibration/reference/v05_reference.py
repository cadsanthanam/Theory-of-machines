#!/usr/bin/env python3
"""V05 Two-DOF vibration: topic-local independent reference numbers.

Python standard library only. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH06-dynamics/reference/ch06_vibrations_reference.py), or the V01, V02
and V03 topic scripts. It is a separate implementation written for
topics/V05-two-dof-vibration/SSOT.md.

What it does:
  1. prints every V05 fixture value at full double precision;
  2. computes what the chapter output does not hold: the new solved cases, the eight assessment
     items with the values of their common slips, the named states (uncoupled, rigid mode, swing
     limit, forcing at a natural frequency), the absorber started from rest, plot scales and
     sampling bounds;
  3. checks, value by value, that each chapter output line the SSOT cites prints the same digits.

Model (undamped, plan VD-6). Layout wall - kA - m1 - kc - m2 - kB - wall, both displacements from
their own rest positions, positive the same way (plan VC6). Stiffness terms
  k11 = kA + kc,  k12 = -kc,  k22 = kc + kB.
A chain wall - k1 - m1 - k2 - m2 is kA = k1, kc = k2, kB = 0; two rotors on a free shaft are
kA = kB = 0 with J for m and kt for kc. A force F0 sin(w t) acts on mass 1 only. A free motion
starts from rest. Shape = X2/X1 with X1 = 1.

Routes (two or more for every quantity, named in each line):
  A  closed forms: the frequency equation m1 m2 L^2 - (m1 k22 + m2 k11) L + (k11 k22 - k12^2) = 0
     with L = w^2; shape X2/X1 = -(k11 - m1 L)/k12 (first equation) and -k12/(k22 - m2 L) (second
     equation); free motion as the sum of the two modes; forced amplitudes by Cramer's rule; the
     absorber's closed forms; the shaft stiffness G pi d^4/(32 L);
  B  one Jacobi rotation of the mass-normalised matrix M^-1/2 K M^-1/2 (eigenvalues and vectors);
  S  bisection on det(K - L M) = 0, bracketed from the diagonal terms;
  M  the forced amplitudes as a sum over the modes;
  E  the time motion by the matrix exponential of the 4-state (free) or 6-state (forced) linear
     system [x1, x2, v1, v2 (, s, q)], s = sin(w t), q = cos(w t): Taylor series with scaling and
     squaring; no sine or cosine of the natural frequencies; periods by bisection on zero crossings;
  N  Simpson's rule for the polar second moment of a solid round section.

Run (Windows, this machine):  py -3.11 -B v05_reference.py > v05_reference_output.txt
Run (elsewhere):              python3 -B v05_reference.py > v05_reference_output.txt
"""
import math
import os

PI = math.pi
WORST = {}


def P(*a):
    print(*a)


def f(x):
    return "%.15g" % x


def z(x, eps=1e-9):
    """Print-zero for values that are zero up to rounding (in the unit printed)."""
    return 0.0 if abs(x) < eps else x


def agree(name, a, b, scale=None, tol=1e-9):
    s = scale if scale is not None else max(abs(a), abs(b))
    d = 0.0 if s == 0 else abs(a - b) / s
    WORST[name] = max(WORST.get(name, 0.0), d)
    if d > tol:
        raise SystemExit("DISAGREE %s: %r against %r (relative %g)" % (name, a, b, d))
    return d


def rpm(w):
    return 30.0 * w / PI


# ----------------------------------------------------------------------------------------------
# Route A: closed forms
# ----------------------------------------------------------------------------------------------
def kmat(kA, kc, kB):
    return kA + kc, -kc, kc + kB


def freq_A(m1, m2, k11, k12, k22):
    a = m1 * m2
    b = -(m1 * k22 + m2 * k11)
    c = k11 * k22 - k12 * k12
    disc = (m1 * k22 - m2 * k11) ** 2 + 4.0 * m1 * m2 * k12 * k12
    sq = math.sqrt(disc)
    L2 = (-b + sq) / (2.0 * a)
    L1 = c / (a * L2)
    return L1, L2, (a, b, c)


def shape_first(m1, k11, k12, L):
    return -(k11 - m1 * L) / k12


def shape_second(m2, k12, k22, L):
    return -k12 / (k22 - m2 * L)


def node_fraction(ratio):
    """Point of the middle spring (or shaft) that stays still, as a fraction of its length
    from mass 1, for a shape with X2/X1 < 0."""
    return 1.0 / (1.0 - ratio)


def shares_from_rest(x10, x20, r1, r2):
    """Mode amplitudes at mass 1 for a start from rest at (x10, x20)."""
    A1 = (x20 - r2 * x10) / (r1 - r2)
    A2 = (r1 * x10 - x20) / (r1 - r2)
    return A1, A2


def free_closed(t, A1, A2, r1, r2, w1, w2):
    c1, c2 = math.cos(w1 * t), math.cos(w2 * t)
    return A1 * c1 + A2 * c2, r1 * A1 * c1 + r2 * A2 * c2


def forced_cramer(m1, m2, k11, k12, k22, F, w):
    a = k11 - m1 * w * w
    d = k22 - m2 * w * w
    D = a * d - k12 * k12
    return F * d / D, -k12 * F / D, D


def single_forced(m, k, F, w):
    return F / (k - m * w * w)


def absorber_closed_ratios(mu):
    """Absorber tuned to the machine's own natural frequency (k2/m2 = k1/m1), mu = m2/m1:
    r^2 = 1 + mu/2 -/+ sqrt(mu + mu^2/4)."""
    s = math.sqrt(mu + mu * mu / 4.0)
    return math.sqrt(1.0 + mu / 2.0 - s), math.sqrt(1.0 + mu / 2.0 + s)


def shaft_kt_A(G, d, L):
    Jp = PI * d ** 4 / 32.0
    return Jp, G * Jp / L


# ----------------------------------------------------------------------------------------------
# Route B: one Jacobi rotation
# ----------------------------------------------------------------------------------------------
def freq_B(m1, m2, k11, k12, k22):
    s11, s22 = k11 / m1, k22 / m2
    s12 = k12 / math.sqrt(m1 * m2)
    th = 0.5 * math.atan2(2.0 * s12, s11 - s22)
    c, s = math.cos(th), math.sin(th)
    e_a = c * c * s11 + 2.0 * s * c * s12 + s * s * s22
    e_b = s * s * s11 - 2.0 * s * c * s12 + c * c * s22
    r_a = (s / math.sqrt(m2)) / (c / math.sqrt(m1))
    r_b = (c / math.sqrt(m2)) / (-s / math.sqrt(m1))
    pairs = sorted([(e_a, r_a), (e_b, r_b)])
    return pairs[0][0], pairs[1][0], pairs[0][1], pairs[1][1]


# ----------------------------------------------------------------------------------------------
# Route S: bisection on det(K - L M)
# ----------------------------------------------------------------------------------------------
def bisect(fn, lo, hi, n=200):
    flo = fn(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        if mid == lo or mid == hi:
            break
        fm = fn(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def freq_S(m1, m2, k11, k12, k22):
    det = lambda L: (k11 - m1 * L) * (k22 - m2 * L) - k12 * k12
    a = min(k11 / m1, k22 / m2)
    b = max(k11 / m1, k22 / m2)
    L1 = 0.0 if det(0.0) == 0.0 else bisect(det, 0.0, a)
    hi = 2.0 * b + 1.0
    while det(hi) <= 0:
        hi *= 2.0
    L2 = bisect(det, b, hi)
    return L1, L2


# ----------------------------------------------------------------------------------------------
# Route E: matrix exponential
# ----------------------------------------------------------------------------------------------
def mm(A, B):
    n, p, q = len(A), len(B), len(B[0])
    return [[sum(A[i][k] * B[k][j] for k in range(p)) for j in range(q)] for i in range(n)]


def mv(A, v):
    return [sum(A[i][k] * v[k] for k in range(len(v))) for i in range(len(A))]


def expm(A, t):
    n = len(A)
    X = [[a * t for a in row] for row in A]
    norm = max(sum(abs(x) for x in row) for row in X)
    s = 0
    while norm > 0.5:
        norm *= 0.5
        s += 1
    sc = 2.0 ** -s
    X = [[x * sc for x in row] for row in X]
    R = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    T = [row[:] for row in R]
    for k in range(1, 31):
        T = mm(T, X)
        T = [[x / k for x in row] for row in T]
        R = [[R[i][j] + T[i][j] for j in range(n)] for i in range(n)]
    for _ in range(s):
        R = mm(R, R)
    return R


def sysfree(m1, m2, k11, k12, k22):
    return [[0, 0, 1, 0], [0, 0, 0, 1],
            [-k11 / m1, -k12 / m1, 0, 0], [-k12 / m2, -k22 / m2, 0, 0]]


def sysforced(m1, m2, k11, k12, k22, F, w):
    return [[0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0],
            [-k11 / m1, -k12 / m1, 0, 0, F / m1, 0], [-k12 / m2, -k22 / m2, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, w], [0, 0, 0, 0, -w, 0]]


def free_E(A, y0, t):
    return mv(expm(A, t), y0)


def timed_period(m1, m2, k11, k12, k22, ratio):
    """Start in a pure shape from rest; time the zero crossings of x1 by bisection."""
    A = sysfree(m1, m2, k11, k12, k22)
    gersh = max(abs(k11 / m1) + abs(k12 / m1), abs(k12 / m2) + abs(k22 / m2))
    h = 2 * PI / (60.0 * math.sqrt(gersh))
    Ph = expm(A, h)
    y = [1.0, ratio, 0.0, 0.0]
    t = 0.0
    crossings = []
    while len(crossings) < 5:
        yn = mv(Ph, y)
        if (yn[0] > 0) != (y[0] > 0):
            ya = y
            g = lambda tau: mv(expm(A, tau), ya)[0]
            tau = bisect(g, 0.0, h, 80)
            crossings.append(t + tau)
        y, t = yn, t + h
    return (crossings[4] - crossings[0]) / 2.0, y


# ----------------------------------------------------------------------------------------------
# Route M: sum over the modes
# ----------------------------------------------------------------------------------------------
def forced_modal(m1, m2, L1, L2, r1, r2, F, w):
    X1 = X2 = 0.0
    for L, r in ((L1, r1), (L2, r2)):
        Mj = m1 + m2 * r * r
        q = F / (Mj * (L - w * w))
        X1 += q
        X2 += r * q
    return X1, X2


# ----------------------------------------------------------------------------------------------
# A full two-mass analysis, printed
# ----------------------------------------------------------------------------------------------
def fmtnum(x):
    return str(int(x)) if float(x).is_integer() else "%g" % x


def analyse(tag, m1, m2, kA, kc, kB, unit_m="kg", unit_k="N/m", timed=True):
    k11, k12, k22 = kmat(kA, kc, kB)
    L1, L2, (a, b, c) = freq_A(m1, m2, k11, k12, k22)
    B1, B2, rb1, rb2 = freq_B(m1, m2, k11, k12, k22)
    S1, S2 = freq_S(m1, m2, k11, k12, k22)
    r1 = shape_first(m1, k11, k12, L1)
    r2 = shape_first(m1, k11, k12, L2)
    r1s = shape_second(m2, k12, k22, L1)
    r2s = shape_second(m2, k12, k22, L2)
    scale = L2
    agree("w^2: frequency equation / Jacobi rotation", L1, B1, scale)
    agree("w^2: frequency equation / Jacobi rotation", L2, B2, scale)
    agree("w^2: frequency equation / determinant bisection", L1, S1, scale)
    agree("w^2: frequency equation / determinant bisection", L2, S2, scale)
    agree("shape: first equation / second equation", r1, r1s)
    agree("shape: first equation / second equation", r2, r2s)
    agree("shape: first equation / Jacobi rotation", r1, rb1)
    agree("shape: first equation / Jacobi rotation", r2, rb2)
    orth = m1 + m2 * r1 * r2
    agree("orthogonality m1 + m2 r1 r2 = 0 (scale m1)", orth, 0.0, m1)
    P("[%s] m1=%s m2=%s %s; kA=%s kc=%s kB=%s %s" % (tag, f(m1), f(m2), unit_m, f(kA), f(kc), f(kB), unit_k))
    P("    k11=%s k12=%s k22=%s; frequency equation %s L^2 - %s L + %s = 0, L = w^2"
      % (f(k11), f(k12), f(k22), fmtnum(a), fmtnum(-b), fmtnum(c)))
    out = {"L1": L1, "L2": L2, "r1": r1, "r2": r2, "k": (k11, k12, k22)}
    for i, (L, r) in enumerate(((L1, r1), (L2, r2)), start=1):
        w = math.sqrt(L)
        fr = w / (2 * PI)
        if L == 0.0:
            P("    mode %d: w^2=0 exactly (det K = 0): rigid mode, both move (or turn) together, X2/X1=%s; no period" % (i, f(r)))
            out["w%d" % i] = 0.0
            continue
        T = 2 * PI / w
        line = "    mode %d: w^2=%s  w=%s rad/s  f=%s Hz  T=%s s  %s rev/min  X2/X1=%s" % (
            i, f(L), f(w), f(fr), f(T), f(rpm(w)), f(r))
        if timed:
            Tt, _ = timed_period(m1, m2, k11, k12, k22, r)
            agree("period: 2 pi/w / timed zero crossings (route E)", T, Tt, T)
            line += "  [timed %s]" % f(Tt)
        P(line)
        if r < 0:
            P("      node of mode %d: fraction %s of the middle spring from mass 1" % (i, f(node_fraction(r))))
        out["w%d" % i] = w
    P("    orthogonality m1 + m2 r1 r2 = %s; routes A, B, S agree" % f(z(orth, 1e-12)))
    return out


def free_check(tag, sysd, x10, x20, times, unit=1000.0):
    """sysd from analyse; prints shares and x1, x2 at given times (mm), closed against route E."""
    m1, m2 = sysd["m"]
    k11, k12, k22 = sysd["k"]
    r1, r2, w1, w2 = sysd["r1"], sysd["r2"], sysd["w1"], sysd["w2"]
    A1, A2 = shares_from_rest(x10, x20, r1, r2)
    A = sysfree(m1, m2, k11, k12, k22)
    P("  %s start from rest x10=%s m, x20=%s m: shares at mass 1 A1=%s m (mode 1), A2=%s m (mode 2);"
      " largest possible |x1| %s m, |x2| %s m"
      % (tag, f(x10), f(x20), f(A1), f(A2), f(abs(A1) + abs(A2)), f(abs(r1 * A1) + abs(r2 * A2))))
    res = []
    for t in times:
        x1, x2 = free_closed(t, A1, A2, r1, r2, w1, w2)
        e = free_E(A, [x10, x20, 0.0, 0.0], t)
        sc = max(abs(x10), abs(x20))
        agree("free motion: sum of modes / matrix exponential", x1, e[0], sc)
        agree("free motion: sum of modes / matrix exponential", x2, e[1], sc)
        P("    t=%s s: x1=%s mm  x2=%s mm  (route E %s, %s)"
          % (f(t), f(z(x1 * unit)), f(z(x2 * unit)), f(z(e[0] * unit)), f(z(e[1] * unit))))
        res.append((x1, x2))
    return A1, A2, res


def mk(tag, m1, m2, kA, kc, kB, **kw):
    d = analyse(tag, m1, m2, kA, kc, kB, **kw)
    d["m"] = (m1, m2)
    return d


def forced_line(tag, m1, m2, kA, kc, kB, F, w, sysd=None, run_periods=0):
    k11, k12, k22 = kmat(kA, kc, kB)
    X1, X2, D = forced_cramer(m1, m2, k11, k12, k22, F, w)
    if sysd is None:
        L1, L2, _ = freq_A(m1, m2, k11, k12, k22)
        r1, r2 = shape_first(m1, k11, k12, L1), shape_first(m1, k11, k12, L2)
    else:
        L1, L2, r1, r2 = sysd["L1"], sysd["L2"], sysd["r1"], sysd["r2"]
    Y1, Y2 = forced_modal(m1, m2, L1, L2, r1, r2, F, w)
    sc = max(abs(X1), abs(X2))
    agree("forced amplitudes: Cramer / sum over modes", X1, Y1, sc)
    agree("forced amplitudes: Cramer / sum over modes", X2, Y2, sc)
    spring = kc * (X2 - X1)
    line = "  [%s] F0=%s N at w=%s rad/s (%s rev/min): X1=%s mm  X2=%s mm  absorber spring force on the machine %s N" % (
        tag, f(F), f(w), f(rpm(w)), f(z(X1 * 1000)), f(z(X2 * 1000)), f(z(spring, 1e-9)))
    P(line)
    if run_periods:
        A = sysforced(m1, m2, k11, k12, k22, F, w)
        Tf = 2 * PI / w
        n = 40
        Ph = expm(A, Tf / n)
        y = [0.0, 0.0, w * X1, w * X2, 0.0, 1.0]
        dev1 = big2 = 0.0
        t = 0.0
        for _ in range(run_periods * n):
            y = mv(Ph, y)
            t += Tf / n
            dev1 = max(dev1, abs(y[0] - X1 * math.sin(w * t)))
            big2 = max(big2, abs(y[1]))
        agree("forced: started on the steady solution it stays there (route E), scale |X2|", dev1, 0.0, abs(X2))
        agree("forced: largest absorber swing in the time run / Cramer", big2, abs(X2), abs(X2))
        P("      route E, %d forcing periods started on the steady solution: largest departure of mass 1 %s mm;"
          " largest |x2| %s mm" % (run_periods, f(dev1 * 1000), f(big2 * 1000)))
    return X1, X2, D


# ==============================================================================================
P("Reference numbers for V05 Two-DOF vibration (topic-local script).")
P("Ideal undamped linear model. Not measurements. Units SI unless printed; displacements printed in mm.")
P("=" * 100)
P("1. PRESET A (activities 1 and 2): wall - k - m - kc - m - k - wall, m = 2 kg, k = 800 N/m, kc = 500 N/m")
PA = mk("preset A", 2.0, 2.0, 800.0, 500.0, 800.0)
g1 = math.sqrt(800.0 / 2.0)
g2 = math.sqrt((800.0 + 500.0) / 2.0)
P("  single-mass guesses (V01 natural frequency of one mass): sqrt(k/m)=%s rad/s, sqrt((k+kc)/m)=%s rad/s;"
  " the second is not a natural frequency of the pair (modes %s, %s)" % (f(g1), f(g2), f(PA["w1"]), f(PA["w2"])))
P("  A001 'together': start (10, 10) mm"); free_check("together", PA, 0.01, 0.01, [0.1])
P("  A001 'opposite': start (10, -10) mm"); free_check("opposite", PA, 0.01, -0.01, [0.1])
P("  A002: mass 1 pulled 10 mm, mass 2 held at its rest position, both released")
tx = PI / (PA["w2"] - PA["w1"])
A1a, A2a, resA = free_check("A002", PA, 0.01, 0.0, [0.05, 0.1, 0.2, tx, 0.5, 2 * tx])
for t in (0.05, 0.1, 0.2, tx, 0.5):
    dw, sw = 0.5 * (PA["w2"] - PA["w1"]), 0.5 * (PA["w1"] + PA["w2"])
    x1p, x2p = 0.01 * math.cos(dw * t) * math.cos(sw * t), 0.01 * math.sin(dw * t) * math.sin(sw * t)
    x1, x2 = free_closed(t, A1a, A2a, PA["r1"], PA["r2"], PA["w1"], PA["w2"])
    agree("free motion: sum of modes / product (beat) form", x1, x1p, 0.01)
    agree("free motion: sum of modes / product (beat) form", x2, x2p, 0.01)
P("  hand-over time pi/(w2 - w1) = %s s; back at mass 1 at %s s (product form x1 = 10 cos 5t cos 25t, x2 = 10 sin 5t sin 25t mm)"
  % (f(tx), f(2 * tx)))
P("-" * 100)
P("2. WEAK MIDDLE SPRING (A002 what-if): kc = 41 N/m")
PW = mk("weak", 2.0, 2.0, 800.0, 41.0, 800.0)
txw = PI / (PW["w2"] - PW["w1"])
free_check("A002 weak", PW, 0.01, 0.0, [txw, 2 * txw])
P("  hand-over time %s s, %s times the preset's" % (f(txw), f(txw / tx)))
P("-" * 100)
P("3. NAMED STATES OF THE FREE MODEL")
# uncoupled, equal
k11, k12, k22 = kmat(800.0, 0.0, 800.0)
a, b, c = 4.0, -(2 * k22 + 2 * k11), k11 * k22
P("  kc = 0, equal masses and end springs: frequency equation %s L^2 - %s L + %s = 0, discriminant %s:"
  " double root L=%s (w=%s rad/s = V01 sqrt(k/m)); shape underdetermined (any ratio)"
  % (fmtnum(a), fmtnum(-b), fmtnum(c), f(b * b - 4 * a * c), f(-b / (2 * a)), f(math.sqrt(-b / (2 * a)))))
# uncoupled, unequal
P("  kc = 0, kA = 800, kB = 1250 N/m, m = 2 kg each: w = %s and %s rad/s (V01 sqrt(k/m) of each mass);"
  " mode 1 moves mass 1 only (X2/X1 = 0), mode 2 moves mass 2 only (X2/X1 not defined: X1 = 0)"
  % (f(math.sqrt(800.0 / 2)), f(math.sqrt(1250.0 / 2))))
# free-free translational
PF = mk("free-free sliders", 1.0, 3.0, 0.0, 300.0, 0.0)
P("  translational free-free: w^2 of the rigid mode is 0 exactly (det K = kA kc + kA kB + kc kB = 0)")
# swing limit on the W1 chain
PW1 = mk("V05-W1 chain", 3.0, 1.5, 2400.0, 1200.0, 0.0)
for x10 in (1.0, 0.75):
    A1, A2 = shares_from_rest(x10, 0.0, PW1["r1"], PW1["r2"])
    b1, b2 = abs(A1) + abs(A2), abs(PW1["r1"] * A1) + abs(PW1["r2"] * A2)
    # the bound is reached: cos(20 t) = -1 and cos(40 t) = 1 at t = pi/20
    t = PI / 20
    x1, x2 = free_closed(t, A1, A2, PW1["r1"], PW1["r2"], PW1["w1"], PW1["w2"])
    e = free_E(sysfree(3.0, 1.5, *PW1["k"]), [x10, 0.0, 0.0, 0.0], t)
    agree("free motion: sum of modes / matrix exponential", x2, e[1], x10)
    P("  swing limit, W1 chain, mass 1 pulled %s m: bound on |x1| %s m, on |x2| %s m; reached at t = pi/20: x2 = %s m (route E %s) -> %s"
      % (f(x10), f(b1), f(b2), f(x2), f(e[1]), "invalid (over 1 m)" if max(b1, b2) > 1 + 1e-12 else "valid"))
P("-" * 100)
P("4. SOLVED CASES, FREE MODEL")
P("  V05-P001 (plan W1): shown above as 'V05-W1 chain'")
P("  V05-P002 (plan W3): the W1 chain, m1 pulled 6 mm, m2 held at its rest position, released")
A1w, A2w, resw = free_check("P002", PW1, 0.006, 0.0, [0.05, 0.1, 0.25])
P("  V05-P005 (plan P1)")
PP1 = mk("V05-P005 chain", 5.0, 2.0, 4000.0, 1500.0, 0.0)
A1p, A2p, resp = free_check("P005", PP1, 0.0, 0.01, [0.05, 0.1])
P("  V05-P006 (plan P2): two rotors on a free shaft (J in kg.m2, kt in N.m/rad)")
PR = mk("V05-P006 rotors", 0.4, 0.6, 0.0, 2160.0, 0.0, unit_m="kg.m2", unit_k="N.m/rad")
wr = math.sqrt(2160.0 * (0.4 + 0.6) / (0.4 * 0.6))
agree("two rotors: sqrt(kt (J1+J2)/(J1 J2)) / frequency equation", wr, PR["w2"], wr)
agree("two rotors: node J2/(J1+J2) / node from the shape", 0.6 / (0.4 + 0.6), node_fraction(PR["r2"]))
P("  short form sqrt(kt (J1+J2)/(J1 J2)) = %s rad/s (%s Hz, %s rev/min); node J2/(J1+J2) = %s of the shaft from rotor 1"
  % (f(wr), f(wr / (2 * PI)), f(rpm(wr)), f(0.6)))
P("  V05-P003 (new, worked): rotors J1 = 2, J2 = 6 kg.m2 on a solid steel shaft d = 50 mm, L = 1.2 m, G = 80 GPa (V01 shaft helper)")
G, d, Ls = 8e10, 0.05, 1.2
Jp, kt3 = shaft_kt_A(G, d, Ls)
n = 1000
hN = (d / 2) / n
simp = 0.0
for i in range(n + 1):
    rr = i * hN
    wgt = 1 if i in (0, n) else (4 if i % 2 else 2)
    simp += wgt * 2 * PI * rr ** 3
simp *= hN / 3
agree("polar second moment: pi d^4/32 / Simpson's rule", Jp, simp)
P("    Jp = %s m^4 (Simpson %s); kt = G Jp/L = %s N.m/rad" % (f(Jp), f(simp), f(kt3)))
PR3 = mk("V05-P003 rotors", 2.0, 6.0, 0.0, kt3, 0.0, unit_m="kg.m2", unit_k="N.m/rad")
wr3 = math.sqrt(kt3 * 8.0 / 12.0)
agree("two rotors: sqrt(kt (J1+J2)/(J1 J2)) / frequency equation", wr3, PR3["w2"], wr3)
P("    node at %s of the shaft from rotor 1 = %s m; slips: node at J1/(J1+J2) = %s m; one-rotor guesses sqrt(kt/J1) = %s, sqrt(kt/J2) = %s rad/s"
  % (f(node_fraction(PR3["r2"])), f(node_fraction(PR3["r2"]) * Ls), f(2.0 / 8.0 * Ls),
     f(math.sqrt(kt3 / 2.0)), f(math.sqrt(kt3 / 6.0))))
P("-" * 100)
P("5. PRESET B (activity 3): machine m1 = 20 kg on k1 = 8000 N/m, 40 N at 20 rad/s; absorber m2 = 4 kg")
wn = math.sqrt(8000.0 / 20.0)
P("  machine alone: wn = %s rad/s; k1 - m1 w^2 = %s N/m: no steady swing (V03 named state); X0 = F0/k1 = %s mm"
  % (f(wn), f(8000.0 - 20.0 * 400.0), f(40.0 / 8000.0 * 1000)))
for k2 in range(1000, 2201, 100):
    X1, X2, D = forced_line("k2=%d" % k2, 20.0, 4.0, 8000.0, float(k2), 0.0, 40.0, 20.0,
                            run_periods=10 if k2 == 1600 else 0)
    agree("absorber at the machine's resonance: X1 = -(F0/(m2 w^2))(1 - m2 w^2/k2)", X1, -(40.0 / 1600.0) * (1 - 1600.0 / k2), 0.025)
    agree("absorber at the machine's resonance: X2 = -F0/(m2 w^2) for every k2", X2, -40.0 / 1600.0, 0.025)
PB = mk("preset B tuned", 20.0, 4.0, 8000.0, 1600.0, 0.0, timed=False)
ra, rb_ = absorber_closed_ratios(4.0 / 20.0)
agree("absorber new natural frequencies: mu closed form / frequency equation", ra * wn, PB["w1"], PB["w2"])
agree("absorber new natural frequencies: mu closed form / frequency equation", rb_ * wn, PB["w2"], PB["w2"])
P("  tuned: new natural frequencies %s and %s rad/s (%s and %s rev/min); ratios to wn %s and %s; mu closed form %s and %s"
  % (f(PB["w1"]), f(PB["w2"]), f(rpm(PB["w1"])), f(rpm(PB["w2"])), f(ra), f(rb_), f(ra * wn), f(rb_ * wn)))
for w in (19.0, 21.0):
    forced_line("tuned, %g rad/s" % w, 20.0, 4.0, 8000.0, 1600.0, 0.0, 40.0, w, PB)
    xs = single_forced(20.0, 8000.0, 40.0, w)
    P("      without the absorber (V03, c = 0): X = %s mm" % f(xs * 1000))
# the curve of |X1| against k2: chord gap of the 100 N/m polyline
gap = 0.0
for k in range(1000, 2200):
    for sub in range(1, 10):
        kk = k + sub / 10.0
        exact = abs(0.025 * (1 - 1600.0 / kk))
        lo = 1000 + 100 * int((kk - 1000) // 100)
        hi = lo + 100
        ylo, yhi = abs(0.025 * (1 - 1600.0 / lo)), abs(0.025 * (1 - 1600.0 / hi))
        lin = ylo + (yhi - ylo) * (kk - lo) / 100.0
        gap = max(gap, abs(exact - lin))
P("  A003 curve |X1| against k2, points every 100 N/m joined straight: largest gap to the exact curve %s mm" % f(gap * 1000))
# started from rest at the tuned condition (never settles: no damping)
X1t, X2t, _ = forced_cramer(20.0, 4.0, *kmat(8000.0, 1600.0, 0.0), 40.0, 20.0)
u = [-20.0 * X1t, -20.0 * X2t]
r1b, r2b, w1b, w2b = PB["r1"], PB["r2"], PB["w1"], PB["w2"]
c2 = (u[1] - r1b * u[0]) / (r2b - r1b)
c1 = u[0] - c2
A6 = sysforced(20.0, 4.0, *kmat(8000.0, 1600.0, 0.0), 40.0, 20.0)
Tf = 2 * PI / 20.0
nst = 200
Ph = expm(A6, Tf / nst)
y = [0, 0, 0, 0, 0, 1.0]
big1 = big1E = 0.0
t = 0.0
for _ in range(10 * nst):
    y = mv(Ph, y)
    t += Tf / nst
    x1 = X1t * math.sin(20 * t) + c1 * math.sin(w1b * t) / w1b + c2 * math.sin(w2b * t) / w2b
    agree("absorber from rest: closed form / matrix exponential", x1, y[0], 0.025)
    big1 = max(big1, abs(x1))
    big1E = max(big1E, abs(y[0]))
P("  tuned absorber started from rest (no damping, so the start never dies away): largest machine swing in 10 forcing periods %s mm (route E %s mm)"
  % (f(big1 * 1000), f(big1E * 1000)))
# forcing at a new natural frequency: no steady swing
for w in (PB["w1"], PB["w2"]):
    k11, k12, k22 = kmat(8000.0, 1600.0, 0.0)
    a_ = k11 - 20.0 * w * w
    d_ = k22 - 4.0 * w * w
    D = a_ * d_ - k12 * k12
    band = 1e-9 * (abs(a_ * d_) + k12 * k12)
    P("  forcing at the new natural frequency %s rad/s: |Delta| = %s against the band %s -> %s"
      % (f(w), f(abs(D)), f(band), "no steady swing (singular)" if abs(D) <= band else "steady"))
forced_line("tuned, 1.001 x lower new frequency", 20.0, 4.0, 8000.0, 1600.0, 0.0, 40.0, 1.001 * PB["w1"], PB)
P("-" * 100)
P("6. SOLVED CASES, ABSORBER")
P("  V05-P004 (plan W2): machine 150 kg on 540 000 N/m at its resonance; 180 N; absorber swing 4 mm")
wn2 = math.sqrt(540000.0 / 150.0)
k2w = 180.0 / 0.004
m2w = k2w / wn2 ** 2
P("    wn = %s rad/s (%s rev/min); k2 = F0/X2 = %s N/m; m2 = k2/w^2 = %s kg; mu = %s"
  % (f(wn2), f(rpm(wn2)), f(k2w), f(m2w), f(m2w / 150.0)))
forced_line("P004 tuned", 150.0, m2w, 540000.0, k2w, 0.0, 180.0, wn2, run_periods=5)
PB2 = mk("P004 pair", 150.0, m2w, 540000.0, k2w, 0.0, timed=False)
ra, rb_ = absorber_closed_ratios(m2w / 150.0)
agree("absorber new natural frequencies: mu closed form / frequency equation", ra * wn2, PB2["w1"], PB2["w2"])
agree("absorber new natural frequencies: mu closed form / frequency equation", rb_ * wn2, PB2["w2"], PB2["w2"])
P("    new natural frequencies %s and %s rad/s (%s and %s rev/min); ratios %s and %s"
  % (f(PB2["w1"]), f(PB2["w2"]), f(rpm(PB2["w1"])), f(rpm(PB2["w2"])), f(ra), f(rb_)))
P("    slip: m2 = k2/w (not w^2) = %s kg" % f(k2w / wn2))
P("  V05-P007 (plan P3): machine 60 kg on 96 000 N/m, 120 N at 40 rad/s, absorber mass 6 kg")
k2p = 6.0 * 1600.0
forced_line("P007 tuned", 60.0, 6.0, 96000.0, k2p, 0.0, 120.0, 40.0)
PB3 = mk("P007 pair", 60.0, 6.0, 96000.0, k2p, 0.0, timed=False)
ra, rb_ = absorber_closed_ratios(0.1)
agree("absorber new natural frequencies: mu closed form / frequency equation", ra * 40.0, PB3["w1"], PB3["w2"])
P("    k2 = m2 w^2 = %s N/m; X2 = F0/k2 = %s mm; new natural frequencies %s and %s rad/s (%s and %s rev/min)"
  % (f(k2p), f(120.0 / k2p * 1000), f(PB3["w1"]), f(PB3["w2"]), f(rpm(PB3["w1"])), f(rpm(PB3["w2"]))))
forced_line("P007 at 42 rad/s", 60.0, 6.0, 96000.0, k2p, 0.0, 120.0, 42.0, PB3)
P("      without the absorber (V03, c = 0): X = %s mm" % f(single_forced(60.0, 96000.0, 120.0, 42.0) * 1000))
P("-" * 100)
P("7. ASSESSMENT ITEMS")
P("  V05-P101 chain m1 = 6, m2 = 2 kg, k1 = 9000, k2 = 3000 N/m")
Q1 = mk("P101", 6.0, 2.0, 9000.0, 3000.0, 0.0)
P("    slips: single-mass guesses sqrt(k1/m1) = %s, sqrt(k2/m2) = %s, sqrt((k1+k2)/m1) = %s rad/s"
  % (f(math.sqrt(9000.0 / 6)), f(math.sqrt(3000.0 / 2)), f(math.sqrt(12000.0 / 6))))
P("  V05-P102 choice of equations (no numbers)")
P("  V05-P103 between walls m1 = 3, m2 = 1 kg, kA = 900, kc = 300, kB = 600 N/m")
Q3 = mk("P103", 3.0, 1.0, 900.0, 300.0, 600.0)
P("    slip: node at -X2/X1 fraction %s (that is 1 - correct)" % f(1 - node_fraction(Q3["r2"])))
P("  V05-P104 rotors J1 = 1.5, J2 = 4.5 kg.m2 on a steel shaft d = 40 mm, L = 0.9 m, G = 80 GPa")
Jp4, kt4 = shaft_kt_A(8e10, 0.04, 0.9)
Q4 = mk("P104", 1.5, 4.5, 0.0, kt4, 0.0, unit_m="kg.m2", unit_k="N.m/rad")
P("    Jp = %s m^4; kt = %s N.m/rad; node %s m from rotor 1; slip node %s m (J1/(J1+J2)); slip kt with d^4/64: w = %s rad/s"
  % (f(Jp4), f(kt4), f(node_fraction(Q4["r2"]) * 0.9), f(1.5 / 6.0 * 0.9), f(math.sqrt(kt4 / 2 * 6.0 / 6.75))))
P("  V05-P105 chain m1 = 4, m2 = 2 kg, k1 = 4000, k2 = 2000 N/m; start from rest at (9, 3) mm")
Q5 = mk("P105", 4.0, 2.0, 4000.0, 2000.0, 0.0)
a5, b5, r5 = free_check("P105", Q5, 0.009, 0.003, [0.05])
P("    slip: shares taken as the starts themselves (9 and 3 mm)")
P("  V05-P106 the P101 chain: mass 1 pulled 5 mm; mass 2 for a pure mode")
P("    lower mode: mass 2 pulled %s mm the same way; higher mode: %s mm (sign: the other way)"
  % (f(5 * Q1["r1"]), f(5 * Q1["r2"])))
P("  V05-P107 machine 80 kg on 320 000 N/m, 160 N at 50 rad/s; absorber may swing 5 mm")
k27 = 160.0 / 0.005
m27 = k27 / 2500.0
wn7 = math.sqrt(320000.0 / 80.0)
P("    k2 = %s N/m; m2 = %s kg; machine wn = %s rad/s; slip m2 = k2/wn^2 = %s kg; slip k2 = F0 X2 = %s"
  % (f(k27), f(m27), f(wn7), f(k27 / wn7 ** 2), f(160.0 * 0.005)))
forced_line("P107 tuned", 80.0, m27, 320000.0, k27, 0.0, 160.0, 50.0)
Q7 = mk("P107 pair", 80.0, m27, 320000.0, k27, 0.0, timed=False)
P("  V05-P108 machine 200 kg on 800 000 N/m, 200 N; absorber 10 kg on 40 000 N/m (tuned to wn)")
wn8 = math.sqrt(800000.0 / 200.0)
Q8 = mk("P108 pair", 200.0, 10.0, 800000.0, 40000.0, 0.0, timed=False)
ra, rb_ = absorber_closed_ratios(0.05)
agree("absorber new natural frequencies: mu closed form / frequency equation", ra * wn8, Q8["w1"], Q8["w2"])
P("    wn = %s rad/s; new natural frequencies %s and %s rad/s (closed form ratios %s, %s)"
  % (f(wn8), f(Q8["w1"]), f(Q8["w2"]), f(ra), f(rb_)))
forced_line("P108 at wn", 200.0, 10.0, 800000.0, 40000.0, 0.0, 200.0, wn8, Q8)
forced_line("P108 at 66 rad/s", 200.0, 10.0, 800000.0, 40000.0, 0.0, 200.0, 66.0, Q8)
P("      without the absorber at 66 rad/s (V03, c = 0): X = %s mm" % f(single_forced(200.0, 800000.0, 200.0, 66.0) * 1000))
P("-" * 100)
P("8. SAMPLING AND SCALES")
Tshort = 2 * PI / PA["w2"]
axis = 4 * 2 * PI / PA["w1"]
P("  A001, A002 and A003 time axis 0 to %s s = 4 periods of mode 1 = %s periods of mode 2 = 4 forcing periods at 20 rad/s"
  % (f(axis), f(axis / Tshort)))
Nint = 200 * math.ceil(axis / Tshort - 1e-9)
P("  trace samples: %d intervals, step %s s" % (Nint, f(axis / Nint)))
for N in (Nint // 2, Nint, Nint * 2):
    hS = axis / N
    gapt = 0.0
    for i in range(N):
        t0, t1 = i * hS, (i + 1) * hS
        y0 = free_closed(t0, A1a, A2a, PA["r1"], PA["r2"], PA["w1"], PA["w2"])[0]
        y1 = free_closed(t1, A1a, A2a, PA["r1"], PA["r2"], PA["w1"], PA["w2"])[0]
        for s in (0.25, 0.5, 0.75):
            ym = free_closed(t0 + s * hS, A1a, A2a, PA["r1"], PA["r2"], PA["w1"], PA["w2"])[0]
            gapt = max(gapt, abs(ym - (y0 + s * (y1 - y0))))
    P("    A002 x1 trace with %d intervals: largest chord gap %s mm" % (N, f(gapt * 1000)))
weak_axis = 2 * txw
NW = 200 * math.ceil(weak_axis / (2 * PI / PW["w2"]) - 1e-9)
P("  weak what-if axis 0 to %s s (one round trip), %d intervals" % (f(weak_axis), NW))
P("  displacement scale A001, A002: +-12.5 mm (10 mm at 80 percent of the half-height); A003 curve 0 to 20 mm, k2 axis 1000 to 2200 N/m")
P("-" * 100)
P("9. STARTER HAND-CHECK (V05-F0): M = I kg, K = [[200, -100], [-100, 200]]")
F0d = mk("starter", 1.0, 1.0, 100.0, 100.0, 100.0)
agree("starter: w^2 = 100 and 300", F0d["L1"], 100.0, 300.0)
agree("starter: w^2 = 100 and 300", F0d["L2"], 300.0, 300.0)
agree("starter: shapes (1, 1) and (1, -1)", F0d["r1"], 1.0)
agree("starter: shapes (1, 1) and (1, -1)", F0d["r2"], -1.0)
P("  stated w^2 = 100, 300; shapes (1, 1), (1, -1): CORRECT")
P("-" * 100)
# ----------------------------------------------------------------------------------------------
P("10. CHAPTER VALUES CITED BY THE SSOT, checked at their printed digits")
here = os.path.dirname(os.path.abspath(__file__))
chp = os.path.join(here, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_vibrations_reference_output.txt")
with open(chp, encoding="utf-8") as fh:
    CH = fh.read().split("\n")
N_OK = [0]


def cite(line, text):
    if text not in CH[line - 1]:
        raise SystemExit("CITE FAIL ch:L%d: %r not in %r" % (line, text, CH[line - 1]))
    N_OK[0] += 1
    P("  ch:L%d holds %r" % (line, text))


def modecites(line, L, r, timedT=True):
    w = math.sqrt(L)
    cite(line, "w^2=%.6f" % L)
    cite(line, "w=%.6f rad/s" % w)
    cite(line, "f=%.6f Hz" % (w / (2 * PI)))
    if L > 0:
        cite(line, "period=%.6f s" % (2 * PI / w))
    cite(line, "X2/X1=%+.6f" % r)


modecites(235, PA["L1"], PA["r1"]); modecites(236, PA["L2"], PA["r2"])
cite(234, "4 L^2 - 5200 L + 1440000 = 0")
cite(238, "sqrt(k/m)=%.4f, sqrt((k+kc)/m)=%.4f rad/s" % (g1, g2))
for ln, t, (x1, x2) in zip((240, 241, 242, 243, 244), (0.05, 0.1, 0.2, tx, 0.5), resA[:5]):
    cite(ln, "x1=%+.5f mm  x2=%+.5f mm" % (z(x1 * 1000), z(x2 * 1000)))
cite(245, "= %.6f s and is back at mass 1 at %.6f s" % (tx, 2 * tx))
modecites(250, PW["L1"], PW["r1"]); modecites(251, PW["L2"], PW["r2"])
cite(253, "%.6f s" % txw)
cite(256, "both roots w^2=%.4f (w=%.4f rad/s)" % (400.0, 20.0))
cite(260, "4.5 L^2 - 9000 L + 2880000 = 0")
modecites(261, PW1["L1"], PW1["r1"]); modecites(262, PW1["L2"], PW1["r2"])
cite(264, "= %.6f of its length" % node_fraction(PW1["r2"]))
cite(266, "%.5f mm (mode 1), %.5f mm (mode 2)" % (A1w * 1000, A2w * 1000))
for ln, (x1, x2) in zip((267, 268, 269), resw):
    cite(ln, "x1=%+.5f mm  x2=%+.5f mm" % (x1 * 1000, x2 * 1000))
cite(272, "10 L^2 - 18500 L + 6000000 = 0")
modecites(273, PP1["L1"], PP1["r1"]); modecites(274, PP1["L2"], PP1["r2"])
cite(276, "fraction %.6f of spring k2" % node_fraction(PP1["r2"]))
cite(278, "%+.5f mm (mode 1), %+.5f mm (mode 2)" % (A1p * 1000, A2p * 1000))
for ln, (x1, x2) in zip((279, 280), resp):
    cite(ln, "x1=%+.5f mm  x2=%+.5f mm" % (x1 * 1000, x2 * 1000))
cite(283, "0.24 L^2 - 2160 L + 0 = 0")
cite(284, "w^2=%.6f" % PR["L1"]); cite(284, "X2/X1=%+.6f" % PR["r1"])
modecites(285, PR["L2"], PR["r2"])
cite(288, "= %.6f rad/s (%.5f Hz, %.3f rev/min); node at J2/(J1+J2) = %.4f" % (wr, wr / (2 * PI), rpm(wr), 0.6))
cite(290, "X0=F0/k1=%.3f mm" % 5.0)
X1t_, X2t_, _ = forced_cramer(20.0, 4.0, *kmat(8000.0, 1600.0, 0.0), 40.0, 20.0)
cite(291, "X1=%+.5f mm  X2=%+.5f mm  (absorber spring force %+.4f N)" % (z(X1t_ * 1000), X2t_ * 1000, 1600.0 * (X2t_ - X1t_)))
cite(292, "%.5f and %.5f rad/s (%.3f and %.3f rev/min)" % (PB["w1"], PB["w2"], rpm(PB["w1"]), rpm(PB["w2"])))
cite(293, "largest absorber swing %.6f mm" % 25.0)
for ln, k2 in zip((294, 295, 296, 297), (1200.0, 1400.0, 1800.0, 2000.0)):
    X1, X2, _ = forced_cramer(20.0, 4.0, *kmat(8000.0, k2, 0.0), 40.0, 20.0)
    cite(ln, "X1=%+.5f mm  X2=%+.5f mm" % (X1 * 1000, X2 * 1000))
for ln, ln2, w in ((298, 299, 19.0), (300, 301, 21.0)):
    X1, X2, _ = forced_cramer(20.0, 4.0, *kmat(8000.0, 1600.0, 0.0), 40.0, w)
    cite(ln, "X1=%+.5f mm  X2=%+.5f mm  (absorber spring force %+.4f N)" % (X1 * 1000, X2 * 1000, 1600.0 * (X2 - X1)))
    cite(ln2, "%+.4f mm" % (single_forced(20.0, 8000.0, 40.0, w) * 1000))
cite(302, "60 rad/s (%.3f rev/min)" % rpm(wn2))
cite(303, "k2 = F0/X2 = %.2f N/m  m2 = k2/w^2 = %.5f kg  mass ratio %.6f" % (k2w, m2w, m2w / 150.0))
cite(304, "X2=%+.5f mm" % (-4.0))
cite(305, "%.5f and %.5f rad/s (%.3f and %.3f rev/min); ratios %.6f and %.6f"
     % (PB2["w1"], PB2["w2"], rpm(PB2["w1"]), rpm(PB2["w2"]), PB2["w1"] / wn2, PB2["w2"] / wn2))
cite(307, "X2=%+.5f mm" % (-120.0 / k2p * 1000))
cite(308, "k2=%.1f N/m; new natural frequencies %.5f and %.5f rad/s (%.3f and %.3f rev/min)"
     % (k2p, PB3["w1"], PB3["w2"], rpm(PB3["w1"]), rpm(PB3["w2"])))
X1, X2, _ = forced_cramer(60.0, 6.0, *kmat(96000.0, k2p, 0.0), 120.0, 42.0)
cite(309, "X1=%+.5f mm  X2=%+.5f mm  (absorber spring force %+.4f N)" % (X1 * 1000, X2 * 1000, k2p * (X2 - X1)))
cite(310, "%+.4f mm" % (single_forced(60.0, 96000.0, 120.0, 42.0) * 1000))
cite(322, "w^2=%.9f, %.9f; ratios %+.9f, %+.9f" % (F0d["L1"], F0d["L2"], F0d["r1"], F0d["r2"]))
P("  %d of %d cited chapter values agree" % (N_OK[0], N_OK[0]))
P("-" * 100)
P("11. LARGEST RELATIVE DISAGREEMENT BETWEEN ROUTES, per quantity")
for k in sorted(WORST):
    P("  %-100s %.2e" % (k, WORST[k]))
P("=" * 100)
P("12. FURTHER VALUE CITED BY THE SSOT (appended so earlier line numbers stay)")
P("  P007 slip: absorber spring worked out again for 42 rad/s, k2 = m2 w^2 = %.0f N/m" % (6.0 * 42.0 ** 2))
P("=" * 100)
