#!/usr/bin/env python3
"""V04 Vibration isolation: topic-local independent reference numbers.

Python standard library only. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH06-dynamics/reference/ch06_vibrations_reference.py) or the V01, V02 and
V03 topic scripts. It is a separate implementation written for topics/V04-vibration-isolation/SSOT.md.

What it does:
  1. prints every V04 fixture value at full double precision;
  2. computes what the chapter output does not hold: the exact mount design with damping, the
     closed-form position of the largest transmissibility, the learner's speed grid and hold mark,
     the named states, the moving-support activity, the new solved cases and the eight assessment
     items with the values of their common slips;
  3. checks, value by value, that each chapter output line the SSOT cites prints the same digits.

Force case: m x'' + c x' + k x = F0 sin(w t); floor force f_T = k x + c x' (the dynamic part on top of
the weight). Steady x_p = X sin(w t - phi), phi the lag (V03's convention).
Moving support: y = Y sin(w t); m x'' + c (x' - y') + k (x - y) = 0; z = x - y (the mount's stretch).
r = w/wn, zeta = c/(2 sqrt(k m)), TR = F_T/F0 = X/Y.

Routes (two or more for every quantity, named in each line):
  A  closed forms: TR = sqrt(1 + (2 z r)^2)/sqrt((1 - r^2)^2 + (2 z r)^2); F_T = X sqrt(k^2 + (c w)^2);
     Z/Y = r^2 MF; the largest TR at r^2 = (sqrt(1 + 8 z^2) - 1)/(4 z^2); the design quadratic in r^2;
  B  phasor algebra in Python complex numbers (two forms for the floor force: (k + i c w) X and
     F0 - m (i w)^2 X, the applied force minus the mass's inertia force);
  C  fixed-step classical Runge-Kutta on the equation of motion; after the start has decayed below
     1e-14, one-period Fourier sums of the floor force k x + c v, of x and of z = x - y;
  S  searches: bisection for TR = 1, for the design ratio and for the largest TR (on the sign of the
     derivative of TR^2); golden section on TR (shows the flat-maximum limit).

Run (Windows, this machine):  py -3.11 -B v04_reference.py > v04_reference_output.txt
Run (elsewhere):              python3 -B v04_reference.py > v04_reference_output.txt
"""
import math
import os

TWO_PI = 2.0 * math.pi
DEG = 180.0 / math.pi
MM = 1000.0
G0 = 9.80665
RPM = 60.0 / TWO_PI
WORST = {}
ORDER = []
CHECKS = []


def note(q, a, b, scale, where):
    d = abs(a - b) / scale
    if q not in WORST:
        ORDER.append(q)
        WORST[q] = (0.0, "")
    if d >= WORST[q][0]:
        WORST[q] = (d, where)
    return d


def out(*a):
    print(*a)


def g(x):
    return "%.15g" % x


def ck(line, fmt, value):
    CHECKS.append((line, fmt % value))


def header(s):
    out("=" * 100)
    out(s)


# ---------------------------------------------------------------- route A
def basics(m, k, c):
    wn = math.sqrt(k / m)
    cc = 2.0 * math.sqrt(k * m)
    return wn, cc, c / cc


def mf_rz(r, z):
    return 1.0 / math.sqrt((1.0 - r * r) ** 2 + (2.0 * z * r) ** 2)


def tr_rz(r, z):
    return math.sqrt(1.0 + (2.0 * z * r) ** 2) * mf_rz(r, z)


def force_a(m, k, c, f0, w):
    wn, cc, z = basics(m, k, c)
    r = w / wn
    mf = mf_rz(r, z)
    X = f0 / k * mf
    phi = math.atan2(2 * z * r, 1 - r * r)
    ft = X * math.sqrt(k * k + (c * w) ** 2)
    alpha = math.atan2(c * w, k)
    return {"wn": wn, "cc": cc, "z": z, "r": r, "mf": mf, "X": X, "phi": phi, "FT": ft,
            "TR": ft / f0, "alpha": alpha, "spring": k * X, "damper": c * w * X}


def force_b(m, k, c, f0, w):
    xc = f0 / complex(k - m * w * w, c * w)
    f1 = abs(complex(k, c * w) * xc)
    f2 = abs(f0 + m * w * w * xc)
    return abs(xc), f1, f2, -math.atan2(xc.imag, xc.real)


def base_a(m, k, c, Y, w):
    wn, cc, z = basics(m, k, c)
    r = w / wn
    mf = mf_rz(r, z)
    return {"r": r, "z": z, "XY": tr_rz(r, z), "ZY": r * r * mf, "X": Y * tr_rz(r, z), "Z": Y * r * r * mf,
            "mount": m * w * w * Y * tr_rz(r, z)}


def base_b(m, k, c, Y, w):
    xc = Y * complex(k, c * w) / complex(k - m * w * w, c * w)
    zc = xc - Y
    return abs(xc) / Y, abs(zc) / Y, abs(complex(k, c * w) * zc)


def tr_peak_a(z):
    u = (math.sqrt(1 + 8 * z * z) - 1) / (4 * z * z)
    return math.sqrt(u), tr_rz(math.sqrt(u), z)


def tr_peak_s(z):
    def dd(u):
        a = 4 * z * z
        num = 1 + a * u
        den = (1 - u) ** 2 + a * u
        return a * den - num * (-2 * (1 - u) + a)
    lo, hi = 1e-12, 1.0
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if dd(mid) > 0:
            lo = mid
        else:
            hi = mid
    r = math.sqrt(0.5 * (lo + hi))
    return r, tr_rz(r, z)


def tr_peak_golden(z):
    a, b = 0.0, 1.2
    q = (math.sqrt(5) - 1) / 2
    c1, d1 = b - q * (b - a), a + q * (b - a)
    for _ in range(200):
        if tr_rz(c1, z) > tr_rz(d1, z):
            b = d1
        else:
            a = c1
        c1, d1 = b - q * (b - a), a + q * (b - a)
    r = 0.5 * (a + b)
    return r, tr_rz(r, z)


def cross_s(z):
    lo, hi = 1.0001, 3.0
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if tr_rz(mid, z) > 1:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def design_a(tr, z):
    """Closed form: TR^2 u^2 + (4 z^2 TR^2 - 2 TR^2 - 4 z^2) u + (TR^2 - 1) = 0, u = r^2 > 2."""
    a = tr * tr
    b = 4 * z * z * tr * tr - 2 * tr * tr - 4 * z * z
    cq = tr * tr - 1
    u = (-b + math.sqrt(b * b - 4 * a * cq)) / (2 * a)
    return math.sqrt(u)


def design_s(tr, z):
    lo, hi = math.sqrt(2.0), 1000.0
    for _ in range(300):
        mid = 0.5 * (lo + hi)
        if tr_rz(mid, z) > tr:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


# ---------------------------------------------------------------- route C
def rk4_force(m, k, c, f0, w, t, x, v, h):
    def acc(tt, xx, vv):
        return (f0 * math.sin(w * tt) - c * vv - k * xx) / m
    k1x, k1v = v, acc(t, x, v)
    k2x, k2v = v + 0.5 * h * k1v, acc(t + 0.5 * h, x + 0.5 * h * k1x, v + 0.5 * h * k1v)
    k3x, k3v = v + 0.5 * h * k2v, acc(t + 0.5 * h, x + 0.5 * h * k2x, v + 0.5 * h * k2v)
    k4x, k4v = v + h * k3v, acc(t + h, x + h * k3x, v + h * k3v)
    return x + h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x), v + h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)


def rk4_base(m, k, c, Y, w, t, x, v, h):
    def acc(tt, xx, vv):
        y = Y * math.sin(w * tt)
        yv = Y * w * math.cos(w * tt)
        return (-c * (vv - yv) - k * (xx - y)) / m
    k1x, k1v = v, acc(t, x, v)
    k2x, k2v = v + 0.5 * h * k1v, acc(t + 0.5 * h, x + 0.5 * h * k1x, v + 0.5 * h * k1v)
    k3x, k3v = v + 0.5 * h * k2v, acc(t + 0.5 * h, x + 0.5 * h * k2x, v + 0.5 * h * k2v)
    k4x, k4v = v + h * k3v, acc(t + h, x + h * k3x, v + h * k3v)
    return x + h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x), v + h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)


def fourier(samples, w, t0, h):
    sa = sb = 0.0
    n = len(samples)
    for i, s in enumerate(samples):
        t = t0 + i * h
        sa += s * math.sin(w * t)
        sb += s * math.cos(w * t)
    return math.hypot(2 * sa / n, 2 * sb / n)


def settle_periods(m, k, c, w):
    wn, cc, z = basics(m, k, c)
    decay = z * wn if z < 1 else wn * (z - math.sqrt(z * z - 1))
    return int(math.ceil(math.log(1e14) / decay / (TWO_PI / w))) + 1


def c_force(m, k, c, f0, w):
    """Runge-Kutta from rest; one-period Fourier sums of x and of the floor force k x + c v."""
    n = 800
    T = TWO_PI / w
    h = T / n
    x = v = t = 0.0
    for _ in range(settle_periods(m, k, c, w) * n):
        x, v = rk4_force(m, k, c, f0, w, t, x, v, h)
        t += h
    xs, fs = [], []
    t0 = t
    for _ in range(n):
        xs.append(x)
        fs.append(k * x + c * v)
        x, v = rk4_force(m, k, c, f0, w, t, x, v, h)
        t += h
    return fourier(xs, w, t0, h), fourier(fs, w, t0, h)


def c_base(m, k, c, Y, w):
    n = 800
    T = TWO_PI / w
    h = T / n
    x = v = t = 0.0
    for _ in range(settle_periods(m, k, c, w) * n):
        x, v = rk4_base(m, k, c, Y, w, t, x, v, h)
        t += h
    xs, zs, fs = [], [], []
    t0 = t
    for _ in range(n):
        y = Y * math.sin(w * t)
        yv = Y * w * math.cos(w * t)
        xs.append(x)
        zs.append(x - y)
        fs.append(k * (x - y) + c * (v - yv))
        x, v = rk4_base(m, k, c, Y, w, t, x, v, h)
        t += h
    return fourier(xs, w, t0, h) / Y, fourier(zs, w, t0, h) / Y, fourier(fs, w, t0, h)


def force_line(tag, m, k, c, f0, w, time_run=True):
    a = force_a(m, k, c, f0, w)
    xb, f1, f2, pb = force_b(m, k, c, f0, w)
    note("floor force F_T: closed form / phasor (k + i c w) X", a["FT"], f1, f0, tag)
    note("floor force F_T: closed form / phasor F0 - m (i w)^2 X", a["FT"], f2, f0, tag)
    out("[%s] m=%g kg k=%g N/m c=%g N.s/m F0=%g N w=%s rad/s (%s Hz, %s rev/min)" % (tag, m, k, c, f0, g(w), g(w / TWO_PI), g(w * RPM)))
    out("    wn=%s rad/s (%s rev/min)  cc=%s N.s/m  z=%s  r=%s  X0=%s mm  static deflection m g/k=%s mm" %
        (g(a["wn"]), g(a["wn"] * RPM), g(a["cc"]), g(a["z"]), g(a["r"]), g(f0 / k * MM), g(m * G0 / k * MM)))
    out("    MF=%s  X=%s mm  lag=%s deg  TR=%s  FT=%s N  isolation=%s %%  spring part kX=%s N  damper part c w X=%s N" %
        (g(a["mf"]), g(a["X"] * MM), g(a["phi"] * DEG), g(a["TR"]), g(a["FT"]), g((1 - a["TR"]) * 100), g(a["spring"]), g(a["damper"])))
    out("    floor force lags the applied force by phi - alpha = %s deg (alpha = atan2(c w, k) = %s deg); phasor FT=%s N and %s N" %
        (g((a["phi"] - a["alpha"]) * DEG), g(a["alpha"] * DEG), g(f1), g(f2)))
    if time_run:
        xc, fc = c_force(m, k, c, f0, w)
        note("floor force F_T: closed form / Runge-Kutta Fourier sum of k x + c v", a["FT"], fc, f0, tag)
        note("steady amplitude X: closed form / Runge-Kutta Fourier sum", a["X"], xc, f0 / k, tag)
        out("    time run: X=%s mm  FT=%s N" % (g(xc * MM), g(fc)))
    return a


def base_line(tag, m, k, c, Y, w, time_run=True):
    a = base_a(m, k, c, Y, w)
    xy, zy, fm = base_b(m, k, c, Y, w)
    note("X/Y: closed form / phasor algebra", a["XY"], xy, 1.0, tag)
    note("Z/Y: closed form / phasor algebra", a["ZY"], zy, 1.0, tag)
    note("force in the mounts: m w^2 X / phasor (k + i c w) Z", a["mount"], fm, m * w * w * Y, tag)
    wn, cc, z = basics(m, k, c)
    out("[%s] m=%g kg k=%g N/m c=%g N.s/m; base Y=%s mm at w=%s rad/s (%s Hz)" % (tag, m, k, c, g(Y * MM), g(w), g(w / TWO_PI)))
    out("    wn=%s rad/s  cc=%s  z=%s  r=%s  X/Y=%s  X=%s mm  Z/Y=%s  Z=%s mm  force in the mounts m w^2 X=%s N" %
        (g(wn), g(cc), g(z), g(a["r"]), g(a["XY"]), g(a["X"] * MM), g(a["ZY"]), g(a["Z"] * MM), g(a["mount"])))
    out("    phasor: X/Y=%s Z/Y=%s mount force (k + i c w) Z=%s N; slip |Y - X| = %s mm" % (g(xy), g(zy), g(fm), g(abs(Y - a["X"]) * MM)))
    if time_run:
        xc, zc, fc = c_base(m, k, c, Y, w)
        note("X/Y: closed form / Runge-Kutta Fourier sum", a["XY"], xc, 1.0, tag)
        note("Z/Y: closed form / Runge-Kutta Fourier sum", a["ZY"], zc, 1.0, tag)
        note("force in the mounts: m w^2 X / Runge-Kutta Fourier sum of k z + c z'", a["mount"], fc, m * w * w * Y, tag)
        out("    time run: X/Y=%s Z/Y=%s mount force %s N" % (g(xc), g(zc), g(fc)))
    return a


# ==================================================================================================
out("V04 vibration isolation: topic-local reference numbers (full precision unless a format is shown)")
out("Ideal linear model; steady running only; g = 9.80665 m/s^2. Not measurements. SI unless a unit is printed.")

# ---------------------------------------------------------------- 1. preset machine
header("1. PRESET MACHINE m=100 kg, k=40000 N/m, c=400 N.s/m, F0=200 N")
m, k, c, f0 = 100.0, 40000.0, 400.0, 200.0
wn, cc, z = basics(m, k, c)
out("    static deflection m g/k=%s mm (g/wn^2=%s mm); resonance %s rev/min; TR = 1 at %s rev/min" %
    (g(m * G0 / k * MM), g(G0 / wn ** 2 * MM), g(wn * RPM), g(math.sqrt(2) * wn * RPM)))
ck(172, "m g / k = %.4f mm", m * G0 / k * MM); ck(172, "resonance at %.3f rev/min", wn * RPM); ck(172, "above %.3f rev/min", math.sqrt(2) * wn * RPM)
a = force_line("preset at 600 rev/min", m, k, c, f0, 600 / RPM)
ck(173, "w=%.4f rad/s", 600 / RPM); ck(174, "r=%.6f", a["r"]); ck(174, "X0=F0/k=%.5f mm", 5.0)
ck(175, "MF=%.6f", a["mf"]); ck(175, "X=%.5f mm", a["X"] * MM); ck(175, "lag=%.4f deg", a["phi"] * DEG)
ck(175, "TR=%.6f", a["TR"]); ck(175, "FT=%.4f N", a["FT"]); ck(175, "isolation=%.2f %%", (1 - a["TR"]) * 100)
a = force_line("preset at r=1", m, k, c, f0, 20.0)
ck(178, "MF=%.6f", a["mf"]); ck(178, "X=%.5f mm", a["X"] * MM); ck(178, "TR=%.6f", a["TR"]); ck(178, "FT=%.4f N", a["FT"])
ck(178, "isolation=%.2f %%", (1 - a["TR"]) * 100)
a = force_line("preset at r=sqrt 2", m, k, c, f0, math.sqrt(2) * 20.0, time_run=False)

# ---------------------------------------------------------------- 2. curves, crossing, largest TR
header("2. TRANSMISSIBILITY AGAINST r: the table, the crossing at sqrt 2, the largest TR, damping order")
rs = (0.5, 1.0, math.sqrt(2), 2.0, 2.5, 3.0, math.pi, 4.0)
for z, L in ((0.0, 181), (0.1, 182), (0.2, 183), (0.5, 184)):
    vals = []
    for r in rs:
        if z == 0.0 and r == 1.0:
            vals.append("no value")
            ck(L, "%s", "no value")
            continue
        t = tr_rz(r, z)
        num = abs(complex(1.0, 2 * z * r) / complex(1 - r * r, 2 * z * r))
        note("TR: closed form / phasor ratio (1 + 2 i z r)/(1 - r^2 + 2 i z r)", t, num, max(1.0, t), "z=%g r=%g" % (z, r))
        vals.append(g(t))
        ck(L, "%.5f", t)
    out("    z=%g: %s" % (z, "  ".join(vals)))
out("    r values: %s" % "  ".join(g(r) for r in rs))
for z, L in ((0.0, None), (0.05, 186), (0.10, 187), (0.20, 188), (0.50, 189), (1.00, 190), (2.0, None)):
    if z == 0.0:
        out("    z=0: TR=1/|1-r^2| = 1 at r=sqrt 2=%s" % g(math.sqrt(2)))
        continue
    rc = cross_s(z)
    note("crossing TR = 1: sqrt 2 / bisection", math.sqrt(2), rc, 1.0, "z=%g" % z)
    out("    z=%g: TR(sqrt 2)=%s; bisection crossing r=%s" % (z, g(tr_rz(math.sqrt(2), z)), g(rc)))
    if L:
        ck(L, "r=%.9f", rc)
for z in (0.05, 0.1, 0.2, 0.5, 1.0):
    ra, ta = tr_peak_a(z)
    rsd, tsd = tr_peak_s(z)
    rg, tg = tr_peak_golden(z)
    note("largest TR position: closed form / derivative bisection", ra, rsd, 1.0, "z=%g" % z)
    note("largest TR height: closed form / derivative bisection", ta, tsd, ta, "z=%g" % z)
    note("largest TR position: closed form / golden section on TR (flat maximum)", ra, rg, 1.0, "z=%g" % z)
    note("largest TR height: closed form / golden section on TR", ta, tg, ta, "z=%g" % z)
    out("    z=%g: largest TR=%s at r=%s (derivative bisection %s at %s; golden %s at %s); TR(1)=sqrt(1+4z^2)/(2z)=%s; MF_max=%s" %
        (z, g(ta), g(ra), g(tsd), g(rsd), g(tg), g(rg), g(math.sqrt(1 + 4 * z * z) / (2 * z)), g(1 / (2 * z * math.sqrt(1 - z * z))) if z < 1 / math.sqrt(2) else "none"))
ck(191, "z=0.1: %.4f", tr_peak_a(0.1)[1]); ck(191, "at r=%.4f;", tr_peak_a(0.1)[0])
ck(191, "z=0.2: %.4f", tr_peak_a(0.2)[1]); ck(191, "at r=%.4f;", tr_peak_a(0.2)[0])
ck(191, "z=0.5: %.4f", tr_peak_a(0.5)[1]); ck(191, "at r=%.4f", tr_peak_a(0.5)[0])
zs = (0.0, 0.05, 0.1, 0.2, 0.5, 1.0)
ok_below = ok_above = ok_mono = True
for i in range(1, 801):
    r = i * 0.005
    if abs(r - 1) < 1e-12 or abs(r - math.sqrt(2)) < 1e-9:
        continue
    vals = [tr_rz(r, z) for z in zs]
    if r < math.sqrt(2) and not all(vals[j] > vals[j + 1] for j in range(len(zs) - 1) if not (zs[j] == 0 and r == 1)):
        ok_below = False
    if r > math.sqrt(2) and not all(vals[j] < vals[j + 1] for j in range(len(zs) - 1)):
        ok_above = False
    if r > math.sqrt(2) and r + 0.005 <= 4.0:
        for z in zs:
            if not tr_rz(r + 0.005, z) < tr_rz(r, z):
                ok_mono = False
out("    on r = 0.005 to 4 (step 0.005), z = 0, 0.05, 0.1, 0.2, 0.5, 1: below sqrt 2 more damping gives less TR: %s; above sqrt 2 more damping gives more TR: %s; above sqrt 2 TR falls as r rises: %s" %
    ("yes" if ok_below else "NO", "yes" if ok_above else "NO", "yes" if ok_mono else "NO"))
lo, hi = 0.01, 0.5
for _ in range(200):
    mid = 0.5 * (lo + hi)
    if tr_peak_a(mid)[1] > 6:
        lo = mid
    else:
        hi = mid
zt = 0.5 * (lo + hi)
out("    TR axis 0 to 6: the largest TR leaves the top for z < %s (largest TR there %s)" % (g(zt), g(tr_peak_a(zt)[1])))
for r in (0.0, 1e-3):
    out("    slow limit r=%g: TR=%s (z=0.1), X/Y=%s, Z/Y=%s" % (r, g(tr_rz(r, 0.1)), g(tr_rz(r, 0.1)), g(r * r * mf_rz(r, 0.1))))
for r in (10.0,):
    out("    fast end r=%g: TR=%s (z=0.1), short form 1/(r^2-1)=%s, Z/Y=%s" % (r, g(tr_rz(r, 0.1)), g(1 / (r * r - 1)), g(r * r * mf_rz(r, 0.1))))

# ---------------------------------------------------------------- 3. A001 speed grid
header("3. A001 SPEED STEPS OF 10 rev/min, 0 TO 760: the hold mark and the force at each step")
m, k, c, f0 = 100.0, 40000.0, 400.0, 200.0
best = (0, 0.0)
for n in range(10, 761, 10):
    ft = force_a(m, k, c, f0, n / RPM)["FT"]
    if ft > best[1]:
        best = (n, ft)
for n in (180, 190, 200, 270, 280, 600, 760):
    a = force_a(m, k, c, f0, n / RPM)
    out("    %d rev/min: r=%s TR=%s FT=%s N X=%s mm" % (n, g(a["r"]), g(a["TR"]), g(a["FT"]), g(a["X"] * MM)))
ra, ta = tr_peak_a(0.1)
out("    largest on the grid: %s N at %d rev/min; true largest %s N at r=%s (%s rev/min); at 190.986 rev/min (r=1) %s N" %
    (g(best[1]), best[0], g(ta * f0), g(ra), g(ra * 20 * RPM), g(force_a(m, k, c, f0, 20.0)["FT"])))
out("    first grid speed with TR < 1: 280 rev/min (270 rev/min r=%s TR=%s)" % (g(270 / RPM / 20), g(force_a(m, k, c, f0, 270 / RPM)["TR"])))
pts = sorted(set([i * 0.005 for i in range(801)] + [ra, 1.0, math.sqrt(2)]))
worst = (0.0, 0.0)
for i in range(len(pts) - 1):
    a0, b0 = pts[i], pts[i + 1]
    fa, fb = tr_rz(a0, 0.1), tr_rz(b0, 0.1)
    for j in range(1, 20):
        rr = a0 + (b0 - a0) * j / 20
        e = abs(tr_rz(rr, 0.1) - (fa + (fb - fa) * j / 20)) / ta
        if e > worst[0]:
            worst = (e, rr)
out("    curve grid r = 0 to 4 step 0.005 plus the largest-TR point, r=1 and sqrt 2 (%d points): largest chord error %s of the largest TR near r=%s" %
    (len(pts), g(worst[0]), g(worst[1])))

# ---------------------------------------------------------------- 4. A002 and A003
header("4. A002 LIGHT AND HEAVY DAMPER; A003 THREE SETS OF MOUNTS")
for cv, L in ((400.0, 193), (2000.0, 194)):
    a1 = force_line("c=%g at r=1" % cv, 100.0, 40000.0, cv, 200.0, 20.0, time_run=(cv == 2000.0))
    a2 = force_line("c=%g at 600 rev/min" % cv, 100.0, 40000.0, cv, 200.0, 600 / RPM, time_run=(cv == 2000.0))
    ck(L, "(z=%.2f)", a1["z"]); ck(L, "floor %.3f N at resonance", a1["FT"]); ck(L, "(TR %.5f)", a1["TR"])
    ck(L, "%.4f N at 600", a2["FT"]); ck(L, "(TR %.6f)", a2["TR"])
out("    the heavier damper at 600 rev/min passes %s times the force of the light one" % g(force_a(100, 40000, 2000, 200, 600 / RPM)["FT"] / force_a(100, 40000, 400, 200, 600 / RPM)["FT"]))
for kv, L in ((160000.0, 196), (40000.0, 197), (25000.0, 198)):
    a = force_line("mounts k=%g at 600 rev/min" % kv, 100.0, kv, 400.0, 200.0, 600 / RPM, time_run=(kv == 25000.0))
    ck(L, "wn=%.4f rad/s", a["wn"]); ck(L, "(%.2f rev/min)", a["wn"] * RPM); ck(L, "z=%.5f", a["z"]); ck(L, "r=%.5f", a["r"])
    ck(L, "TR=%.6f", a["TR"]); ck(L, "floor %.4f N", a["FT"]); ck(L, "isolation %.2f %%", (1 - a["TR"]) * 100)
    ck(L, "deflection %.3f mm", 100.0 * G0 / kv * MM)

# ---------------------------------------------------------------- 5. design
header("5. CHOOSING MOUNTS: the short form with no damping, the exact ratio with a stated damping ratio")
for tr, L in ((0.5, 200), (0.2, 201), (0.1, 202), (0.05, 203)):
    rsf = math.sqrt(1 + 1 / tr)
    out("    TR=%g: short form r=%s (check %s); with z=0.05 at that r TR=%s; with z=0.1 %s" %
        (tr, g(rsf), g(tr_rz(rsf, 0.0)), g(tr_rz(rsf, 0.05)), g(tr_rz(rsf, 0.1))))
    ck(L, "needs r=%.6f", rsf); ck(L, "(check: %.6f)", tr_rz(rsf, 0.0)); ck(L, "gives TR=%.6f", tr_rz(rsf, 0.05)); ck(L, "0.1, %.6f", tr_rz(rsf, 0.1))
    for z in (0.0, 0.05, 0.1, 0.2):
        ra_ = design_a(tr, z)
        rs_ = design_s(tr, z)
        note("design ratio: quadratic in r^2 / bisection", ra_, rs_, ra_, "TR=%g z=%g" % (tr, z))
        out("      exact with z=%g: r=%s (bisection %s), check TR=%s" % (z, g(ra_), g(rs_), g(tr_rz(ra_, z))))

# ---------------------------------------------------------------- 6. moving support
header("6. MOVING SUPPORT: the instrument preset and A004")
b = base_line("base preset / W3", 2.0, 800.0, 16.0, 0.002, 50.0)
ck(206, "z=%.5f", b["z"]); ck(206, "r=%.6f", b["r"]); ck(206, "X/Y=%.6f", b["XY"]); ck(206, "X=%.5f mm", b["X"] * MM)
ck(206, "Z/Y=%.6f", b["ZY"]); ck(206, "Z=%.5f mm", b["Z"] * MM); ck(207, "= %.5f N", b["mount"])
for r, tok in ((0.5, "0.32208"), (1.0, "2.50000"), (math.sqrt(2), "1.74078"), (2.0, "1.28831"), (4.0, "1.06065")):
    ck(208, "%.5f", r * r * mf_rz(r, 0.2))
out("    Z/Y for z=0.2 at r = 0.5, 1, sqrt 2, 2, 4: %s" % ", ".join(g(r * r * mf_rz(r, 0.2)) for r in (0.5, 1.0, math.sqrt(2), 2.0, 4.0)))
for w in (10.0, 20.0, 50.0):
    base_line("A004 at %g rad/s" % w, 2.0, 800.0, 16.0, 0.002, w, time_run=(w != 50.0))
out("    Z/Y at r=10 and 100 (z=0.2): %s, %s" % (g(100 * mf_rz(10, 0.2)), g(1e4 * mf_rz(100, 0.2))))

# ---------------------------------------------------------------- 7. solved problems
header("7. SOLVED PROBLEMS V04-P001 TO V04-P008")
w = 1500 / RPM
f0u = 0.02 * w * w
out("[V04-P001] unbalance 0.02 kg.m at 1500 rev/min: w=%s rad/s, F0 = m_u e w^2 = %s N" % (g(w), g(f0u)))
ck(210, "= %.4f N", f0u)
a = force_line("V04-P001", 200.0, 320000.0, 800.0, f0u, w)
ck(212, "z=%.6f", a["z"]); ck(212, "r=%.6f", a["r"]); ck(212, "X0=F0/k=%.5f mm", f0u / 320000 * MM)
ck(213, "MF=%.6f", a["mf"]); ck(213, "X=%.5f mm", a["X"] * MM); ck(213, "TR=%.6f", a["TR"]); ck(213, "FT=%.4f N", a["FT"]); ck(213, "isolation=%.2f %%", (1 - a["TR"]) * 100)
out("    slips: spring part only kX=%s N (the same number as MF x F0, %s N); 1500 used as rad/s -> TR=%s" % (g(a["spring"]), g(a["mf"] * f0u), g(tr_rz(1500 / 40.0, 0.05))))
out("[V04-P002] preset machine (m=100, k=40000), c=400 and 2000, F0=200 N at 150, 270.095, 600 rev/min")
for cv in (400.0, 2000.0):
    for n in (150.0, math.sqrt(2) * 20 * RPM, 600.0):
        a = force_a(100.0, 40000.0, cv, 200.0, n / RPM)
        out("    c=%g (z=%s) at %s rev/min: r=%s TR=%s FT=%s N" % (cv, g(a["z"]), g(n), g(a["r"]), g(a["TR"]), g(a["FT"])))
w = 1500 / RPM
rr = math.sqrt(11.0)
wnd = w / rr
kd = 80.0 * wnd ** 2
out("[V04-P003] m=80 kg at 1500 rev/min (%s rad/s), TR <= 0.1, damping neglected: r=sqrt 11=%s wn=%s rad/s (%s Hz) k=%s N/m static deflection g/wn^2=%s mm (m g/k=%s mm)" %
    (g(w), g(rr), g(wnd), g(wnd / TWO_PI), g(kd), g(G0 / wnd ** 2 * MM), g(80 * G0 / kd * MM)))
ck(215, "r=sqrt(11)=%.6f", rr); ck(215, "wn=%.5f rad/s", wnd); ck(215, "(%.4f Hz)", wnd / TWO_PI); ck(215, "k=%.2f N/m", kd); ck(215, "g/wn^2=%.5f mm", G0 / wnd ** 2 * MM)
ck(216, "TR=%.6f", tr_rz(rr, 0.05))
re5 = design_a(0.1, 0.05)
wn5 = w / re5
k5 = 80 * wn5 ** 2
out("    with z=0.05 at the short-form stiffness: TR=%s; exact r for TR=0.1 with z=0.05: %s, wn=%s rad/s, k=%s N/m, static deflection %s mm, c=%s N.s/m" %
    (g(tr_rz(rr, 0.05)), g(re5), g(wn5), g(k5), g(G0 / wn5 ** 2 * MM), g(0.05 * 2 * math.sqrt(k5 * 80))))
cchk = 0.05 * 2 * math.sqrt(kd * 80)
a = force_line("V04-P003 check z=0.05", 80.0, kd, cchk, 100.0, w)
ck(219, "TR=%.6f", a["TR"])
out("    slips: r = sqrt(1/TR) = %s -> k = %s N/m; r = 1/TR -> k = %s N/m; static deflection without g: %s" %
    (g(math.sqrt(10)), g(80 * (w / math.sqrt(10)) ** 2), g(80 * (w / 10) ** 2), g(1 / wnd ** 2 * MM)))
base_line("V04-P004 (W3)", 2.0, 800.0, 16.0, 0.002, 50.0, time_run=False)
a = force_line("V04-P005", 50.0, 180000.0, 600.0, 300.0, 1440 / RPM)
ck(221, "z=%.6f", a["z"]); ck(221, "r=%.6f", a["r"]); ck(222, "TR=%.6f", a["TR"]); ck(222, "FT=%.4f N", a["FT"]); ck(222, "isolation=%.2f %%", (1 - a["TR"]) * 100)
a = force_line("V04-P006", 50.0, 180000.0, 600.0, 300.0, 720 / RPM)
ck(224, "r=%.6f", a["r"]); ck(225, "TR=%.6f", a["TR"]); ck(225, "FT=%.4f N", a["FT"])
w = 960 / RPM
for z in (0.0, 0.08):
    rq = design_a(0.15, z)
    rqs = design_s(0.15, z)
    wq = w / rq
    kq = 120.0 * wq ** 2
    out("[V04-P007] m=120 kg at 960 rev/min (%s rad/s), isolation 85 %% (TR 0.15), z=%g: r=%s (bisection %s) wn=%s rad/s k=%s N/m static deflection %s mm c=%s N.s/m" %
        (g(w), z, g(rq), g(rqs), g(wq), g(kq), g(G0 / wq ** 2 * MM), g(z * 2 * math.sqrt(kq * 120))))
rq0 = design_a(0.15, 0.0)
out("    short-form stiffness with z=0.08: TR=%s (isolation %s %%)" % (g(tr_rz(rq0, 0.08)), g((1 - tr_rz(rq0, 0.08)) * 100)))
b = base_line("V04-P008", 5.0, 4500.0, 60.0, 0.0015, 12 * TWO_PI)
ck(227, "X/Y=%.6f", b["XY"]); ck(227, "X=%.5f mm", b["X"] * MM); ck(227, "Z/Y=%.6f", b["ZY"]); ck(227, "Z=%.5f mm", b["Z"] * MM); ck(228, "= %.5f N", b["mount"])

# ---------------------------------------------------------------- 8. assessment items
header("8. ASSESSMENT ITEMS V04-P101 TO V04-P108 (answers and common slips)")
a = force_line("V04-P101", 150.0, 600000.0, 1200.0, 400.0, 1800 / RPM)
out("    slips: spring part only %s N; isolation given as TR %s %%; MF for TR %s" % (g(a["spring"]), g(a["TR"] * 100), g(a["mf"])))
a = force_line("V04-P102", 60.0, 96000.0, 480.0, 250.0, 15 * TWO_PI)
out("    slips: 15 used as rad/s: r=%s TR=%s FT=%s N; isolation given as TR %s %%" % (g(15 / 40.0), g(tr_rz(15 / 40.0, 0.1)), g(250 * tr_rz(15 / 40.0, 0.1)), g(a["TR"] * 100)))
out("[V04-P103] m=40 kg k=36000 N/m (wn 30 rad/s) c=240 N.s/m (z=0.1); speeds 180, 300, 420, 900 rev/min")
for n in (180, 300, 420, 900):
    a = force_a(40.0, 36000.0, 240.0, 1.0, n / RPM)
    out("    %d rev/min: r=%s TR=%s helps: %s" % (n, g(a["r"]), g(a["TR"]), "yes" if a["TR"] < 1 else "no"))
out("    sqrt 2 wn = %s rev/min" % g(math.sqrt(2) * 30 * RPM))
out("[V04-P104] z=0.05 and z=0.3 at r=3 and r=1")
for r in (3.0, 1.0):
    out("    r=%g: TR(z=0.05)=%s TR(z=0.3)=%s" % (r, g(tr_rz(r, 0.05)), g(tr_rz(r, 0.3))))
w = 1200 / RPM
wq = w / math.sqrt(11)
out("[V04-P105] m=250 kg at 1200 rev/min (%s rad/s), isolation 90 %%, damping neglected: r=%s wn=%s rad/s k=%s N/m static deflection %s mm" %
    (g(w), g(math.sqrt(11)), g(wq), g(250 * wq ** 2), g(G0 / wq ** 2 * MM)))
out("    slips: r=sqrt(1/0.1): k=%s N/m; TR taken as 0.9: r=%s k=%s N/m" % (g(250 * (w / math.sqrt(10)) ** 2), g(math.sqrt(1 + 1 / 0.9)), g(250 * (w / math.sqrt(1 + 1 / 0.9)) ** 2)))
dst = 0.005
wnq = math.sqrt(G0 / dst)
w = 1000 / RPM
rq = w / wnq
out("[V04-P106] static deflection 5 mm, 1000 rev/min, damping neglected: wn=sqrt(g/dst)=%s rad/s r=%s TR=1/(r^2-1)=%s isolation %s %%" %
    (g(wnq), g(rq), g(1 / (rq * rq - 1)), g((1 - 1 / (rq * rq - 1)) * 100)))
out("    with z=0.1: TR=%s; slip wn=sqrt(1/dst)=%s r=%s" % (g(tr_rz(rq, 0.1)), g(math.sqrt(1 / dst)), g(w / math.sqrt(1 / dst))))
b = base_line("V04-P107", 3.0, 2700.0, 36.0, 0.001, 20 * TWO_PI)
b = base_line("V04-P108", 1.5, 600.0, 12.0, 0.003, 15.0)

# ---------------------------------------------------------------- 9. named states
header("9. NAMED STATES: no damper at resonance, the slow limit, the crossing, small damping")
m, k, f0 = 100.0, 40000.0, 200.0
wn = 20.0
x0g = f0 / k
for t in (0.5, 1.0, 2.0):
    xg = 0.5 * x0g * (math.sin(wn * t) - wn * t * math.cos(wn * t))
    n = int(round(t / 2e-5))
    x = v = tt = 0.0
    for _ in range(n):
        x, v = rk4_force(m, k, 0.0, f0, wn, tt, x, v, t / n)
        tt += t / n
    note("no damper at r=1, floor force k x: closed form / Runge-Kutta", k * xg, k * x, f0 * wn * t / 2, "t=%g" % t)
    out("    c=0 at r=1, from rest, t=%g s: floor force k x=%s N (time run %s N); bound F0 wn t/2=%s N" % (t, g(k * xg), g(k * x), g(f0 * wn * t / 2)))
out("    the floor force grows by F0 wn/2 = %s N per second" % g(f0 * wn / 2))
for z in (1e-3, 1e-6):
    out("    r=1 with z=%s: TR=%s (finite; only z=0 exactly at r=1 has no value)" % (g(z), g(tr_rz(1.0, z))))
for r in (1 - 1e-9, 1 + 1e-9):
    out("    z=0, r=1%+g: TR=%s" % (r - 1, g(tr_rz(r, 0.0))))
out("    at r=sqrt 2 for z=0, 0.1, 1, 5: TR=%s, %s, %s, %s; isolation 0 %%" % tuple(g(tr_rz(math.sqrt(2), z)) for z in (0.0, 0.1, 1.0, 5.0)))
out("    slow limit: TR -> 1, X/Y -> 1, Z/Y -> 0; at r=0.01 (z=0.1): TR=%s Z/Y=%s" % (g(tr_rz(0.01, 0.1)), g(1e-4 * mf_rz(0.01, 0.1))))

# ---------------------------------------------------------------- 10. starter check
header("10. STARTER HAND-CHECK V04-F0: z=0, r=2: stated T=1/3; crossover sqrt 2")
t2 = tr_rz(2.0, 0.0)
num = abs(1.0 / complex(1 - 4.0, 0.0))
note("TR: closed form / phasor ratio (1 + 2 i z r)/(1 - r^2 + 2 i z r)", t2, num, 1.0, "starter")
out("    TR(r=2, z=0)=%s (phasor %s, 1/3=%s); crossing for z=0.3 by bisection %s; sqrt 2=%s; stated values: %s" %
    (g(t2), g(num), g(1 / 3), g(cross_s(0.3)), g(math.sqrt(2)), "CORRECT" if abs(t2 - 1 / 3) < 1e-15 and abs(cross_s(0.3) - math.sqrt(2)) < 1e-12 else "WRONG"))
ck(320, "T=%.15f", t2); ck(320, "r=%.12f for z=0.3", cross_s(0.3))

# ---------------------------------------------------------------- 11. agreement
header("11. AGREEMENT WITH THE CHAPTER OUTPUT (each cited line must contain the value printed here)")
here = os.path.dirname(os.path.abspath(__file__))
path = os.path.join(here, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_vibrations_reference_output.txt")
with open(path, encoding="utf-8") as fh:
    lines = fh.read().split("\n")
yes = 0
for line, tok in CHECKS:
    hit = tok in lines[line - 1]
    yes += hit
    out("    ch:L%-4d %-3s %s" % (line, "yes" if hit else "NO", tok))
out("    %d of %d cited chapter values print the same digits" % (yes, len(CHECKS)))

# ---------------------------------------------------------------- 12. largest disagreement
header("12. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the natural scale named)")
for q in ORDER:
    d, where = WORST[q]
    out("    %-86s %.2e  (%s)" % (q, d, where))


# ---------------------------------------------------------------- 13. phases and domain limits
def phase_of(samples, w, t0, h):
    sa = sb = 0.0
    n = len(samples)
    for i, s in enumerate(samples):
        t = t0 + i * h
        sa += s * math.sin(w * t)
        sb += s * math.cos(w * t)
    return math.atan2(-2 * sb / n, 2 * sa / n)


def c_phases_force(m, k, c, f0, w):
    n = 800
    h = TWO_PI / w / n
    x = v = t = 0.0
    for _ in range(settle_periods(m, k, c, w) * n):
        x, v = rk4_force(m, k, c, f0, w, t, x, v, h)
        t += h
    t0 = t
    xs, fs = [], []
    for _ in range(n):
        xs.append(x)
        fs.append(k * x + c * v)
        x, v = rk4_force(m, k, c, f0, w, t, x, v, h)
        t += h
    return phase_of(xs, w, t0, h), phase_of(fs, w, t0, h)


def c_phases_base(m, k, c, Y, w):
    n = 800
    h = TWO_PI / w / n
    x = v = t = 0.0
    for _ in range(settle_periods(m, k, c, w) * n):
        x, v = rk4_base(m, k, c, Y, w, t, x, v, h)
        t += h
    t0 = t
    xs, zs = [], []
    for _ in range(n):
        xs.append(x)
        zs.append(x - Y * math.sin(w * t))
        x, v = rk4_base(m, k, c, Y, w, t, x, v, h)
        t += h
    return phase_of(xs, w, t0, h), phase_of(zs, w, t0, h)


header("13. PHASES BY THREE ROUTES; LIMITS OF THE DESIGN HELPER AND OF THE INPUTS")
for tag, m, k, c, f0, w in (("preset at 600 rev/min", 100.0, 40000.0, 400.0, 200.0, 600 / RPM),
                            ("preset at r=1", 100.0, 40000.0, 400.0, 200.0, 20.0),
                            ("V04-P005", 50.0, 180000.0, 600.0, 300.0, 1440 / RPM)):
    a = force_a(m, k, c, f0, w)
    xc = f0 / complex(k - m * w * w, c * w)
    fc = complex(k, c * w) * xc
    pb_x, pb_f = -math.atan2(xc.imag, xc.real), -math.atan2(fc.imag, fc.real)
    pc_x, pc_f = c_phases_force(m, k, c, f0, w)
    note("lag of x behind the force: closed form / phasor", a["phi"], pb_x, math.pi, tag)
    note("lag of x behind the force: closed form / Runge-Kutta Fourier phase", a["phi"], pc_x, math.pi, tag)
    note("lag of the floor force behind the force: phi - alpha / phasor", a["phi"] - a["alpha"], pb_f, math.pi, tag)
    note("lag of the floor force behind the force: phi - alpha / Runge-Kutta Fourier phase", a["phi"] - a["alpha"], pc_f, math.pi, tag)
    out("    [%s] lag of x %s deg (phasor %s, time run %s); floor force lags the force by %s deg (phasor %s, time run %s)" %
        (tag, g(a["phi"] * DEG), g(pb_x * DEG), g(pc_x * DEG), g((a["phi"] - a["alpha"]) * DEG), g(pb_f * DEG), g(pc_f * DEG)))
for tag, m, k, c, Y, w in (("base preset", 2.0, 800.0, 16.0, 0.002, 50.0), ("V04-P008", 5.0, 4500.0, 60.0, 0.0015, 12 * TWO_PI),
                           ("V04-P108", 1.5, 600.0, 12.0, 0.003, 15.0)):
    wn, cc, z = basics(m, k, c)
    r = w / wn
    phi = math.atan2(2 * z * r, 1 - r * r)
    alpha = math.atan2(c * w, k)
    xc = Y * complex(k, c * w) / complex(k - m * w * w, c * w)
    zc = xc - Y
    pb_x, pb_z = -math.atan2(xc.imag, xc.real), -math.atan2(zc.imag, zc.real)
    pc_x, pc_z = c_phases_base(m, k, c, Y, w)
    note("lag of x behind the support: phi - alpha / phasor", phi - alpha, pb_x, math.pi, tag)
    note("lag of x behind the support: phi - alpha / Runge-Kutta Fourier phase", phi - alpha, pc_x, math.pi, tag)
    note("lag of the stretch z behind the support: phi / phasor", phi, pb_z, math.pi, tag)
    note("lag of the stretch z behind the support: phi / Runge-Kutta Fourier phase", phi, pc_z, math.pi, tag)
    out("    [%s] F0 handed to the forced model k Y=%s N; x lags y by %s deg (phasor %s, time run %s); z lags y by %s deg (phasor %s, time run %s)" %
        (tag, g(k * Y), g((phi - alpha) * DEG), g(pb_x * DEG), g(pc_x * DEG), g(phi * DEG), g(pb_z * DEG), g(pc_z * DEG)))
for z, tr in ((0.0, 0.003), (0.0, 0.002), (0.2, 0.03), (0.2, 0.02)):
    ra_ = design_a(tr, z)
    rs_ = design_s(tr, z)
    note("design ratio: quadratic in r^2 / bisection", ra_, rs_, ra_, "TR=%g z=%g" % (tr, z))
    out("    design TR=%g with z=%g: r=%s (bisection %s): %s" % (tr, z, g(ra_), g(rs_), "inside r <= 20" if ra_ <= 20 else "beyond r = 20: infeasible"))
out("    smallest TR inside r <= 20: z=0 %s; z=0.2 %s; z=1 %s" % (g(tr_rz(20.0, 0.0)), g(tr_rz(20.0, 0.2)), g(tr_rz(20.0, 1.0))))
out("    preset at w=400 and 401 rad/s: r=%s and %s" % (g(400 / 20.0), g(401 / 20.0)))
out("    instrument cases k Y: base preset %s N, V04-P107 %s N, V04-P108 %s N; k=1e9 with Y=0.01 gives %s N (beyond the forced model's 1e6 N)" %
    (g(800 * 0.002), g(2700 * 0.001), g(600 * 0.003), g(1e9 * 0.01)))
a = force_a(100.0, 40000.0, 4.0, 200.0, 20.0)
out("    preset with c=4 (z=0.001) at r=1: X=%s m (beyond 1 m, omitted), TR=%s, FT=%s N" % (g(a["X"]), g(a["TR"]), g(a["FT"])))
out("    preset weight m g=%s N carried by the mounts at rest; at 600 rev/min the floor force swings %s N to %s N about it" %
    (g(100 * G0), g(100 * G0 - force_a(100, 40000, 400, 200, 600 / RPM)["FT"]), g(100 * G0 + force_a(100, 40000, 400, 200, 600 / RPM)["FT"])))
a = force_a(100.0, 40000.0, 400.0, 200.0, 280 / RPM)
out("    A001 at 280 rev/min: TR=%s, isolation %s %%; at 190 rev/min TR=%s" % (g(a["TR"]), g((1 - a["TR"]) * 100), g(force_a(100, 40000, 400, 200, 190 / RPM)["TR"])))

header("14. LARGEST DISAGREEMENT FOR THE QUANTITIES OF SECTION 13")
for q in ORDER:
    if "lag" in q:
        d, where = WORST[q]
        out("    %-86s %.2e  (%s)" % (q, d, where))


# ---------------------------------------------------------------- 15. further values cited by the SSOT
header("15. FURTHER VALUES CITED BY THE SSOT")
out("    V04-P005/P006: sqrt 2 wn = %s rad/s = %s rev/min" % (g(math.sqrt(2) * 60), g(math.sqrt(2) * 60 * RPM)))
a420, a900 = force_a(40.0, 36000.0, 240.0, 1.0, 420 / RPM), force_a(40.0, 36000.0, 240.0, 1.0, 900 / RPM)
out("    V04-P103: wn = 30 rad/s = %s rev/min; isolation at 420 rev/min %s %%, at 900 rev/min %s %%" % (g(30 * RPM), g((1 - a420["TR"]) * 100), g((1 - a900["TR"]) * 100)))
rs7 = 1000 / RPM / math.sqrt(1 / 0.005)
out("    V04-P106 slip (g left out): r=%s TR=1/(r^2-1)=%s isolation %s %%" % (g(rs7), g(1 / (rs7 * rs7 - 1)), g((1 - 1 / (rs7 * rs7 - 1)) * 100)))
for n in (600.0, 20 * RPM, 190.0):
    out("    one shaking cycle at %s rev/min lasts %s s; slowed 10 times %s s on screen" % (g(n), g(60 / n), g(600 / n)))
for z in (0.1, 0.05):
    pts = [10 ** (-1 + i / 200.0) for i in range(401)] + [1.0, math.sqrt(2)] + ([tr_peak_a(z)[0]])
    pts = sorted(set(pts))
    worst = 0.0
    for i in range(len(pts) - 1):
        a0, b0 = pts[i], pts[i + 1]
        la, lb = math.log10(tr_rz(a0, z)), math.log10(tr_rz(b0, z))
        for j in range(1, 20):
            rr = a0 + (b0 - a0) * j / 20
            lr = math.log10(a0) + (math.log10(b0) - math.log10(a0)) * j / 20
            rr = 10 ** lr
            e = abs(10 ** (la + (lb - la) * j / 20) / tr_rz(rr, z) - 1)
            worst = max(worst, e)
    out("    log view (r 0.1 to 10, 401 log-spaced points plus r=1, sqrt 2 and the largest-TR point), z=%g: %d points, largest error of the joined line %s of TR" % (z, len(pts), g(worst)))
out("    TR on the log view at r=10: z=0 %s, z=0.5 %s; at r=0.1: z=0 %s" % (g(tr_rz(10.0, 0.0)), g(tr_rz(10.0, 0.5)), g(tr_rz(0.1, 0.0))))
for z in (0.1, 0.5):
    out("    z=%g: at 600 rev/min (r=pi) the damper part c w X is %s of the floor force FT (2 z r/sqrt(1+(2 z r)^2); the two parts are a quarter cycle apart)" % (z, g(2 * z * math.pi / math.sqrt(1 + (2 * z * math.pi) ** 2))))


# ---------------------------------------------------------------- 16. intermediate steps of the solved problems
header("16. INTERMEDIATE STEPS AND SCALES CITED BY THE SSOT")
z, r = 0.05, 1500 / RPM / 40.0
out("    V04-P001 steps: 2 z r=%s; sqrt(1+(2 z r)^2)=%s; 1-r^2=%s; sqrt((1-r^2)^2+(2 z r)^2)=%s" %
    (g(2 * z * r), g(math.sqrt(1 + (2 * z * r) ** 2)), g(1 - r * r), g(math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2))))
r = math.sqrt(11.0)
kd = 80.0 * (1500 / RPM / r) ** 2
out("    V04-P003 steps: 2 z r (z=0.05)=%s; (2 z r)^2=%s; c=0.05 x 2 sqrt(k m)=%s N.s/m" % (g(0.1 * r), g((0.1 * r) ** 2), g(0.05 * 2 * math.sqrt(kd * 80.0))))
r = 2.5
out("    V04-P004 steps: 1-r^2=%s; sqrt((1-r^2)^2+(2 z r)^2) (z=0.2)=%s" % (g(1 - r * r), g(math.sqrt((1 - r * r) ** 2 + 1.0))))
a = force_a(100.0, 40000.0, 400.0, 200.0, 600 / RPM)
out("    C1: spring part + damper part at 600 rev/min=%s N (the floor force is %s N)" % (g(a["spring"] + a["damper"]), g(a["FT"])))
out("    speeds: 150 rev/min=%s rad/s; 1000 rev/min=%s rad/s; r=4 for the preset=%s rev/min" % (g(150 / RPM), g(1000 / RPM), g(4 * 20 * RPM)))
out("    arrow scale: 1019.80 N is %s of 1250 N; 137.18 N is %s of 250 N; 200 N is %s of 250 N" %
    (g(force_a(100, 40000, 400, 200, 20.0)["FT"] / 1250), g(force_a(100, 160000, 400, 200, 600 / RPM)["FT"] / 250), g(200 / 250.0)))
out("    preset weight m g=%s N; resonance %s rev/min" % (g(100 * G0), g(20 * RPM)))

# ---------------------------------------------------------------- 17. values added with revision 0.3
header("17. VALUES ADDED WITH REVISION 0.3: the lesson manuscript and the Experiment text alternative")
out("    V04-P004 step 4: r^2 = %s" % g(2.5 * 2.5))
a = force_a(100.0, 40000.0, 400.0, 200.0, 600 / RPM)
x_q = a["X"] * math.sin(math.pi / 2 - a["phi"])
f_q = a["FT"] * math.sin(math.pi / 2 - (a["phi"] - a["alpha"]))
out("    preset at 600 rev/min at the instant the shaking force is at its largest upward (w t = 90 deg): force %s N, x = %s mm, floor force %s N (negative: downward, below the rest position)"
    % (g(200.0), g(x_q * MM), g(f_q)))
x_b = 200.0 / complex(40000.0 - 100.0 * (600 / RPM) ** 2, 400.0 * (600 / RPM))
w = 600 / RPM
out("    check by phasor algebra: x = %s mm, floor force %s N" % (g((x_b * 1j).imag * MM), g((x_b * complex(40000.0, 400.0 * w) * 1j).imag)))


# ---------------------------------------------------------------- 18. added after the manuscript audit
header("18. ADDED AFTER THE MANUSCRIPT AUDIT: the short form (damping neglected) for the stiff and soft mounts at 600 rev/min")
for name, k in (("stiff", 160000.0), ("soft", 25000.0)):
    r = (600 / RPM) / math.sqrt(k / 100.0)
    tr = 1.0 / (r * r - 1.0)
    num = force_a(100.0, k, 0.0, 200.0, 600 / RPM)
    out("    %s, k=%s N/m: r=%s TR=1/(r^2-1)=%s FT=%s N (general formula with c=0: %s N)" % (name, g(k), g(r), g(tr), g(tr * 200.0), g(num["FT"])))
