#!/usr/bin/env python3
"""V03 Forced vibration and resonance: topic-local independent reference numbers.

Python standard library only. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH06-dynamics/reference/ch06_vibrations_reference.py), or the V01 and
V02 topic scripts. It is a separate implementation written for
topics/V03-forced-vibration-resonance/SSOT.md.

What it does:
  1. prints every V03 fixture value at full double precision;
  2. computes what the chapter output does not hold: the new solved cases, the eight assessment
     items with the values of their common slips, the undamped states (growth limit, beating),
     the response-curve sampling and the hold mark of a stepped sweep, plot scales and cut times;
  3. checks, value by value, that each chapter output line the SSOT cites prints the same digits.

Model: m x'' + c x' + k x = F0 sin(w t), switched on at t = 0. Steady part x_p = X sin(w t - phi),
phi the LAG of the displacement behind the force, 0 <= phi <= pi (chapter plan VQ4).
r = w/wn, X0 = F0/k, MF = X/X0.

Routes (two or more for every quantity, named in each line):
  A  closed forms: MF = 1/sqrt((1-r^2)^2 + (2 z r)^2), phi = atan2(2 z r, 1 - r^2); peak
     r = sqrt(1 - 2 z^2), MF = 1/(2 z sqrt(1 - z^2)); half-power points from the quadratic in r^2;
     whole motion = steady part + free response from the cancelling start; undamped forms;
  B  phasor algebra in Python complex numbers: X e^(-i phi) = F0 / (k - m w^2 + i c w);
  E  the whole motion by the matrix exponential of the 4-state linear system
     [x, v, s, q]' with s = sin(w t), q = cos(w t) (s' = w q, q' = -w s): Taylor series with scaling
     and squaring; no sine, cosine or regime split; valid at undamped resonance too;
  C  fixed-step classical Runge-Kutta on the equation of motion; steady amplitude and lag from a
     one-period Fourier sum after the start has decayed below 1e-14; events by partial-step bisection;
  S  searches: bisection on the sign of d/dw of the denominator (k - m w^2)^2 + (c w)^2 for the peak;
     golden section on MF (shows the flat-peak limit); bisection for half-power points, first-reach
     times and the time a growing swing leaves a scale.

Run (Windows, this machine):  py -3.11 -B v03_reference.py > v03_reference_output.txt
Run (elsewhere):              python3 -B v03_reference.py > v03_reference_output.txt
"""
import cmath
import math
import os
import sys

TWO_PI = 2.0 * math.pi
DEG = 180.0 / math.pi
MM = 1000.0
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


# ---------------------------------------------------------------- route A: steady closed forms
def sys_basics(m, k, c):
    wn = math.sqrt(k / m)
    cc = 2.0 * math.sqrt(k * m)
    return wn, cc, c / cc


def steady_a(m, k, c, f0, w):
    """MF, X, phi (lag, rad) by the closed form in r and z."""
    wn, cc, z = sys_basics(m, k, c)
    r = w / wn
    mf = 1.0 / math.sqrt((1.0 - r * r) ** 2 + (2.0 * z * r) ** 2)
    phi = math.atan2(2.0 * z * r, 1.0 - r * r)
    return mf, f0 / k * mf, phi


def steady_b(m, k, c, f0, w):
    """Phasor algebra: X e^(-i phi) = F0/(k - m w^2 + i c w)."""
    h = f0 / complex(k - m * w * w, c * w)
    return abs(h), -cmath.phase(h)


def peak_a(z):
    return math.sqrt(1.0 - 2.0 * z * z), 1.0 / (2.0 * z * math.sqrt(1.0 - z * z))


def mf_of(z, r):
    return 1.0 / math.sqrt((1.0 - r * r) ** 2 + (2.0 * z * r) ** 2)


def peak_s_derivative(z):
    """Bisection on the sign of d/dr of D(r) = (1 - r^2)^2 + (2 z r)^2 (well-conditioned root)."""
    def dd(r):
        return 2.0 * (1.0 - r * r) * (-2.0 * r) + 8.0 * z * z * r
    lo, hi = 1e-9, 1.0
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if dd(mid) < 0.0:
            lo = mid
        else:
            hi = mid
    rp = 0.5 * (lo + hi)
    return rp, mf_of(z, rp)


def peak_s_golden(z):
    """Golden-section search on MF itself: position limited by the flatness of the peak."""
    a, b = 0.0, 1.2
    gr = (math.sqrt(5.0) - 1.0) / 2.0
    c1 = b - gr * (b - a)
    d1 = a + gr * (b - a)
    for _ in range(200):
        if mf_of(z, c1) > mf_of(z, d1):
            b = d1
        else:
            a = c1
        c1 = b - gr * (b - a)
        d1 = a + gr * (b - a)
    rp = 0.5 * (a + b)
    return rp, mf_of(z, rp)


def half_power_a(z):
    s = 2.0 * z * math.sqrt(1.0 - z * z)
    return math.sqrt(1.0 - 2.0 * z * z - s), math.sqrt(1.0 - 2.0 * z * z + s)


def half_power_s(z):
    rp, mx = peak_a(z)
    target = mx / math.sqrt(2.0)
    def bis(lo, hi, rising):
        for _ in range(200):
            mid = 0.5 * (lo + hi)
            above = mf_of(z, mid) > target
            if above == rising:
                hi = mid
            else:
                lo = mid
        return 0.5 * (lo + hi)
    return bis(0.0, rp, True), bis(rp, 3.0, False)


# ---------------------------------------------------------------- route A: whole motion
def free_motion(m, k, c, x0, v0, t):
    """Free response of m x'' + c x' + k x = 0 (written afresh here; V02 owns it in the model)."""
    wn, cc, z = sys_basics(m, k, c)
    if c == cc:
        b = v0 + wn * x0
        e = math.exp(-wn * t)
        return (x0 + b * t) * e, (b - wn * (x0 + b * t)) * e
    if z < 1.0:
        wd = wn * math.sqrt(1.0 - z * z)
        a = z * wn
        bs = (v0 + a * x0) / wd
        e = math.exp(-a * t)
        co, si = math.cos(wd * t), math.sin(wd * t)
        return e * (x0 * co + bs * si), e * (v0 * co - (a * bs + x0 * wd) * si)
    h = math.sqrt(z * z - 1.0)
    s2 = -wn * (z + h)
    s1 = wn * wn / s2
    c1 = (v0 - s2 * x0) / (s1 - s2)
    c2 = (s1 * x0 - v0) / (s1 - s2)
    return c1 * math.exp(s1 * t) + c2 * math.exp(s2 * t), c1 * s1 * math.exp(s1 * t) + c2 * s2 * math.exp(s2 * t)


def whole_a(m, k, c, f0, w, x0, v0, t):
    """Steady part plus the free response from the start that cancels the steady part at t = 0."""
    wn = math.sqrt(k / m)
    if c == 0.0 and w == wn:
        x0g = f0 / k
        xg = 0.5 * x0g * (math.sin(wn * t) - wn * t * math.cos(wn * t))
        vg = 0.5 * x0g * wn * wn * t * math.sin(wn * t)
        xf, vf = free_motion(m, k, 0.0, x0, v0, t)
        return xg + xf, vg + vf, xg, vg
    mf, X, phi = steady_a(m, k, c, f0, w)
    xp = X * math.sin(w * t - phi)
    vp = X * w * math.cos(w * t - phi)
    xs0 = x0 + X * math.sin(phi)
    vs0 = v0 - X * w * math.cos(phi)
    xf, vf = free_motion(m, k, c, xs0, vs0, t)
    return xp + xf, vp + vf, xp, vp


def whole_plan_formula(m, k, c, f0, w, x0, v0, t):
    """The chapter plan's printed form for z < 1: A = x0 + X sin phi, B = (v0 - w X cos phi + z wn A)/wd."""
    wn, cc, z = sys_basics(m, k, c)
    mf, X, phi = steady_a(m, k, c, f0, w)
    wd = wn * math.sqrt(1.0 - z * z)
    A = x0 + X * math.sin(phi)
    B = (v0 - w * X * math.cos(phi) + z * wn * A) / wd
    return X * math.sin(w * t - phi) + math.exp(-z * wn * t) * (A * math.cos(wd * t) + B * math.sin(wd * t))


# ---------------------------------------------------------------- route E: 4-state matrix exponential
def matmul(p, q):
    n = len(p)
    return [[sum(p[i][l] * q[l][j] for l in range(n)) for j in range(n)] for i in range(n)]


def expm(a):
    n = len(a)
    nrm = max(sum(abs(v) for v in row) for row in a)
    s = 0
    while nrm > 0.25:
        nrm *= 0.5
        s += 1
    f = 0.5 ** s
    a = [[v * f for v in row] for row in a]
    e = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    term = [row[:] for row in e]
    for it in range(1, 30):
        term = matmul(term, a)
        term = [[v / it for v in row] for row in term]
        e = [[e[i][j] + term[i][j] for j in range(n)] for i in range(n)]
    for _ in range(s):
        e = matmul(e, e)
    return e


def whole_e(m, k, c, f0, w, x0, v0, t):
    a = [[0.0, t, 0.0, 0.0],
         [-k / m * t, -c / m * t, f0 / m * t, 0.0],
         [0.0, 0.0, 0.0, w * t],
         [0.0, 0.0, -w * t, 0.0]]
    e = expm(a)
    st = [x0, v0, 0.0, 1.0]
    x = sum(e[0][j] * st[j] for j in range(4))
    v = sum(e[1][j] * st[j] for j in range(4))
    return x, v


# ---------------------------------------------------------------- route C: Runge-Kutta
def rk4(m, k, c, f0, w, t, x, v, h):
    def acc(tt, xx, vv):
        return (f0 * math.sin(w * tt) - c * vv - k * xx) / m
    k1x, k1v = v, acc(t, x, v)
    k2x, k2v = v + 0.5 * h * k1v, acc(t + 0.5 * h, x + 0.5 * h * k1x, v + 0.5 * h * k1v)
    k3x, k3v = v + 0.5 * h * k2v, acc(t + 0.5 * h, x + 0.5 * h * k2x, v + 0.5 * h * k2v)
    k4x, k4v = v + h * k3v, acc(t + h, x + h * k3x, v + h * k3v)
    return x + h / 6.0 * (k1x + 2 * k2x + 2 * k3x + k4x), v + h / 6.0 * (k1v + 2 * k2v + 2 * k3v + k4v)


def c_at(m, k, c, f0, w, x0, v0, t, h=2e-5):
    n = max(1, int(round(t / h)))
    hh = t / n
    x, v, tt = x0, v0, 0.0
    for _ in range(n):
        x, v = rk4(m, k, c, f0, w, tt, x, v, hh)
        tt += hh
    return x, v


def c_steady(m, k, c, f0, w):
    """Integrate from rest until the start is below 1e-14, then a one-period Fourier sum."""
    wn, cc, z = sys_basics(m, k, c)
    T = TWO_PI / w
    h = T / 800.0
    decay = z * wn if z < 1.0 else wn * (z - math.sqrt(z * z - 1.0))
    nper = int(math.ceil((math.log(1e14) / decay) / T)) + 1
    x, v, t = 0.0, 0.0, 0.0
    for _ in range(nper * 800):
        x, v = rk4(m, k, c, f0, w, t, x, v, h)
        t += h
    sa, sb = 0.0, 0.0
    for i in range(800):
        sa += x * math.sin(w * t)
        sb += x * math.cos(w * t)
        x, v = rk4(m, k, c, f0, w, t, x, v, h)
        t += h
    a = 2.0 * sa / 800.0
    b = 2.0 * sb / 800.0
    return math.hypot(a, b), math.atan2(-b, a)


def c_first_reach(m, k, c, f0, w, x0, v0, level, tmax, h=2e-5):
    t, x, v = 0.0, x0, v0
    while t < tmax:
        x1, v1 = rk4(m, k, c, f0, w, t, x, v, h)
        if abs(x1) >= level > abs(x):
            lo, hi = 0.0, h
            for _ in range(80):
                mid = 0.5 * (lo + hi)
                xm, _ = rk4(m, k, c, f0, w, t, x, v, mid)
                if abs(xm) >= level:
                    hi = mid
                else:
                    lo = mid
            return t + 0.5 * (lo + hi)
        t += h
        x, v = x1, v1
    return None


def a_first_reach(m, k, c, f0, w, x0, v0, level, tmax):
    """Closed form: scan in steps of 1/400 of the shorter period, then bisection."""
    wn = math.sqrt(k / m)
    dt = TWO_PI / max(wn, w) / 400.0
    t = 0.0
    xp = abs(whole_a(m, k, c, f0, w, x0, v0, 0.0)[0])
    if xp >= level:
        return 0.0
    while t < tmax:
        t1 = t + dt
        x1 = abs(whole_a(m, k, c, f0, w, x0, v0, t1)[0])
        if x1 >= level:
            lo, hi = t, t1
            for _ in range(200):
                mid = 0.5 * (lo + hi)
                if abs(whole_a(m, k, c, f0, w, x0, v0, mid)[0]) >= level:
                    hi = mid
                else:
                    lo = mid
            return 0.5 * (lo + hi)
        t = t1
    return None


def system_line(tag, m, k, c, f0, w):
    wn, cc, z = sys_basics(m, k, c)
    mf, X, phi = steady_a(m, k, c, f0, w)
    xb, pb = steady_b(m, k, c, f0, w)
    note("steady amplitude X: closed form / phasor algebra", X, xb, f0 / k, tag)
    note("lag: closed form / phasor algebra", phi, pb, math.pi, tag)
    out("[%s] m=%g kg k=%g N/m c=%g N.s/m F0=%g N w=%s rad/s (%s Hz, %s rev/min)" %
        (tag, m, k, c, f0, g(w), g(w / TWO_PI), g(w * 60 / TWO_PI)))
    out("    wn=%s rad/s  cc=%s N.s/m  z=%s  r=%s  X0=F0/k=%s mm" % (g(wn), g(cc), g(z), g(w / wn), g(f0 / k * MM)))
    out("    MF=%s  X=%s mm  lag=%s deg (%s rad)  phasor X=%s mm lag=%s deg" % (g(mf), g(X * MM), g(phi * DEG), g(phi), g(xb * MM), g(pb * DEG)))
    return wn, cc, z, mf, X, phi


# ==================================================================================================
out("V03 forced vibration and resonance: topic-local reference numbers (full precision unless a format is shown)")
out("Ideal linear model m x'' + c x' + k x = F0 sin(w t), switched on at t = 0. Not measurements. SI unless a unit is printed.")

# ---------------------------------------------------------------- 1. preset response table
header("1. PRESET m=2.5 kg, k=1000 N/m, c=10 N.s/m (z=0.1), F0=20 N: steady response against r")
m, k, c, f0 = 2.5, 1000.0, 10.0, 20.0
wn, cc, z = sys_basics(m, k, c)
out("    wn=%s rad/s  cc=%s N.s/m  z=%s  X0=%s mm  wd=%s rad/s" % (g(wn), g(cc), g(z), g(f0 / k * MM), g(wn * math.sqrt(1 - z * z))))
ck(101, "(z=%.3f)", z); ck(101, "X0=F0/k=%.3f mm", f0 / k * MM); ck(101, "wn=%.3f rad/s", wn)
rows = [(0.25, 103), (0.5, 104), (0.75, 105), (0.9, 106), (0.95, 107), (1.0, 108), (1.05, 109),
        (1.1, 110), (1.25, 111), (1.5, 112), (2.0, 113), (3.0, 114)]
for r, L in rows:
    w = r * wn
    mf, X, phi = steady_a(m, k, c, f0, w)
    xb, pb = steady_b(m, k, c, f0, w)
    note("steady amplitude X: closed form / phasor algebra", X, xb, f0 / k, "preset r=%g" % r)
    note("lag: closed form / phasor algebra", phi, pb, math.pi, "preset r=%g" % r)
    line = "    r=%-5g w=%-6g MF=%s  X=%s mm  lag=%s deg" % (r, w, g(mf), g(X * MM), g(phi * DEG))
    if r in (0.5, 1.0, 2.0, 3.0):
        xc, pc = c_steady(m, k, c, f0, w)
        note("steady amplitude X: closed form / Runge-Kutta Fourier sum", X, xc, f0 / k, "preset r=%g" % r)
        note("lag: closed form / Runge-Kutta Fourier sum", phi, pc, math.pi, "preset r=%g" % r)
        line += "  (time run X=%s mm lag=%s deg)" % (g(xc * MM), g(pc * DEG))
    out(line)
    ck(L, "%.3f", w); ck(L, "%.6f", mf); ck(L, "%.5f", X * MM); ck(L, "%.4f", phi * DEG)
mf0 = steady_a(m, k, c, f0, 0.0)
out("    w=0 (slow push): MF=%s X=%s mm lag=%s" % (g(mf0[0]), g(mf0[1] * MM), g(mf0[2])))
for r in (5.0, 10.0):
    mf, X, phi = steady_a(m, k, c, f0, r * wn)
    out("    r=%g: MF=%s (1/(r^2-1)=%s) lag=%s deg" % (r, g(mf), g(1 / (r * r - 1)), g(phi * DEG)))

# ---------------------------------------------------------------- 2. peak, resonance, damped frequency
header("2. WHERE THE AMPLITUDE PEAKS: closed form, derivative bisection, golden section")
for z, L in ((0.05, 117), (0.10, 118), (0.15, None), (0.20, 119), (0.30, 120), (0.50, 121), (0.70, 122)):
    rp, mx = peak_a(z)
    rs, ms = peak_s_derivative(z)
    rg, mg = peak_s_golden(z)
    note("peak position: closed form / derivative bisection", rp, rs, 1.0, "z=%.2f" % z)
    note("peak height: closed form / derivative bisection", mx, ms, mx, "z=%.2f" % z)
    note("peak position: closed form / golden section on MF (flat peak)", rp, rg, 1.0, "z=%.2f" % z)
    note("peak height: closed form / golden section on MF", mx, mg, mx, "z=%.2f" % z)
    sf = 1.0 / (2 * z)
    rd = math.sqrt(1 - z * z)
    phip = math.atan2(2 * z * rp, 1 - rp * rp)
    out("    z=%.2f: r_peak=%s MF_max=%s | bisection %s %s | golden %s %s | MF(1)=1/(2z)=%s (%s %% low) | wd/wn=%s | lag at peak %s deg" %
        (z, g(rp), g(mx), g(rs), g(ms), g(rg), g(mg), g(mf_of(z, 1.0)), g((mx - sf) / mx * 100), g(rd), g(phip * DEG)))
    if L:
        ck(L, "r_peak=%.6f", rp); ck(L, "MF_max=%.6f", mx); ck(L, "MF at r=1: %.6f", mf_of(z, 1.0))
        ck(L, "(%.2f %% low)", (mx - sf) / mx * 100)
zb = 1 / math.sqrt(2)
out("    no peak from z = 1/sqrt 2 = %s: r_peak^2 = 1 - 2 z^2 <= 0" % g(zb))
for r in (0.2, 0.5, 1.0):
    ck(123, "MF(%g)=" % r + "%.6f", mf_of(0.75, r))
out("    z=0.75: MF(0.2)=%s MF(0.5)=%s MF(1)=%s" % (g(mf_of(0.75, 0.2)), g(mf_of(0.75, 0.5)), g(mf_of(0.75, 1.0))))
out("    z=0.80: MF(0)=%s MF(0.5)=%s MF(1)=%s MF(2)=%s" % (g(mf_of(0.8, 0.0)), g(mf_of(0.8, 0.5)), g(mf_of(0.8, 1.0)), g(mf_of(0.8, 2.0))))
r1, r2 = half_power_a(0.1)
s1, s2 = half_power_s(0.1)
note("half-power points: quadratic / bisection", r1, s1, 1.0, "z=0.1 r1")
note("half-power points: quadratic / bisection", r2, s2, 1.0, "z=0.1 r2")
out("    half-power z=0.1: r1=%s r2=%s (bisection %s %s); (r2-r1)/2=%s (%s %% high)" % (g(r1), g(r2), g(s1), g(s2), g((r2 - r1) / 2), g(((r2 - r1) / 2 - 0.1) / 0.1 * 100)))
ck(124, "r1=%.6f", r1); ck(124, "r2=%.6f", r2); ck(124, "(r2 - r1)/2=%.6f", (r2 - r1) / 2); ck(124, "(short form, %.2f %% high)", ((r2 - r1) / 2 - 0.1) / 0.1 * 100)
m, k, c, f0 = 2.5, 1000.0, 10.0, 20.0
wn, cc, z = sys_basics(m, k, c)
rp, mx = peak_a(z)
out("    preset: w_peak=%s rad/s  X_peak=%s mm; w=wn: X=%s mm; wd=%s rad/s (X there %s mm)" %
    (g(rp * wn), g(mx * 20.0), g(steady_a(m, k, c, f0, wn)[1] * MM), g(wn * math.sqrt(1 - z * z)), g(steady_a(m, k, c, f0, wn * math.sqrt(1 - z * z))[1] * MM)))
ck(125, "w=%.5f rad/s", rp * wn); ck(125, "X=%.5f mm;", mx * 20.0); ck(125, "X=%.5f mm", steady_a(m, k, c, f0, wn)[1] * MM)
X40 = steady_a(m, k, c, 40.0, wn)[1]
out("    F0=40 N: X at r=1 %s mm; peak still at %s rad/s (bisection on 40 N %s)" % (g(X40 * MM), g(rp * wn), g(peak_s_derivative(z)[0] * wn)))
ck(126, "becomes %.4f mm", X40 * MM); ck(126, "stays at %.5f", rp * wn)
zt = math.sqrt((1 - math.sqrt(1 - 4.0 / 144.0)) / 2)
out("    MF axis 0 to 6: the peak leaves the top for z < %s (MF_max there %s)" % (g(zt), g(peak_a(zt)[1])))
out("    a heavier damper for the second curve, c=20 (z=0.2): r_peak=%s MF_max=%s X_peak=%s mm" % (g(peak_a(0.2)[0]), g(peak_a(0.2)[1]), g(peak_a(0.2)[1] * 20)))

# ---------------------------------------------------------------- 3. stepped sweep and curve sampling
header("3. SWEEP SAMPLING: the learner's 1 rad/s steps, the hold mark, and the drawn curve")
m, k, c, f0 = 2.5, 1000.0, 10.0, 20.0
best = (0.0, 0.0)
for wi in range(0, 61):
    X = steady_a(m, k, c, f0, float(wi))[1]
    if X > best[1]:
        best = (float(wi), X)
for wi in (18, 19, 20, 21, 22):
    out("    w=%d rad/s: X=%s mm" % (wi, g(steady_a(m, k, c, f0, float(wi))[1] * MM)))
out("    largest on the 1 rad/s grid: %s mm at %g rad/s; true peak %s mm at %s rad/s (the grid misses it by %s mm)" %
    (g(best[1] * MM), best[0], g(peak_a(0.1)[1] * 20), g(peak_a(0.1)[0] * 20), g(peak_a(0.1)[1] * 20 - best[1] * MM)))
for z in (0.1, 0.05):
    pts = [i * 0.005 for i in range(601)]
    rp = peak_a(z)[0]
    pts = sorted(set(pts + [rp, 1.0]))
    worst, where = 0.0, 0.0
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        fa, fb = mf_of(z, a), mf_of(z, b)
        for j in range(1, 20):
            rr = a + (b - a) * j / 20.0
            e = abs(mf_of(z, rr) - (fa + (fb - fa) * j / 20.0)) / peak_a(z)[1]
            if e > worst:
                worst, where = e, rr
    out("    z=%.2f: curve on r = 0 to 3 in steps 0.005 plus r_peak and r=1 (%d points): largest chord error %s of MF_max near r=%s" %
        (z, len(pts), g(worst), g(where)))

# ---------------------------------------------------------------- 4. start from rest at r = 1
header("4. PRESET STARTED FROM REST AT r=1 (w=20 rad/s)")
m, k, c, f0, w = 2.5, 1000.0, 10.0, 20.0, 20.0
wn, cc, z = sys_basics(m, k, c)
mf, X, phi = steady_a(m, k, c, f0, w)
out("    steady X=%s mm; the free part starts from x=%s mm, v=%s m/s (x0 + X sin phi, v0 - w X cos phi)" %
    (g(X * MM), g(X * math.sin(phi) * MM), g(-X * w * math.cos(phi))))
for t, L in ((0.10, 128), (0.25, 129), (0.50, 130), (1.00, 131), (2.00, 132), (3.00, 133)):
    xa = whole_a(m, k, c, f0, w, 0.0, 0.0, t)[0]
    xp = whole_plan_formula(m, k, c, f0, w, 0.0, 0.0, t)
    xe = whole_e(m, k, c, f0, w, 0.0, 0.0, t)[0]
    xc = c_at(m, k, c, f0, w, 0.0, 0.0, t)[0]
    env = X * (1 - math.exp(-z * wn * t))
    note("whole motion: steady + free / 4-state matrix exponential", xa, xe, X, "preset r=1 t=%g" % t)
    note("whole motion: steady + free / Runge-Kutta", xa, xc, X, "preset r=1 t=%g" % t)
    note("whole motion: steady + free / the plan's printed form", xa, xp, X, "preset r=1 t=%g" % t)
    out("    t=%.2f s: x=%s mm (matrix %s, time run %s); X(1-exp(-z wn t))=%s mm; start left %s %%" %
        (t, g(xa * MM), g(xe * MM), g(xc * MM), g(env * MM), g(math.exp(-z * wn * t) * 100)))
    ck(L, "x=%+.5f mm", xa * MM); ck(L, "=%.4f mm", env * MM)
tr = a_first_reach(m, k, c, f0, w, 0.0, 0.0, 0.95 * X, 5.0)
trc = c_first_reach(m, k, c, f0, w, 0.0, 0.0, 0.95 * X, 5.0)
note("first time the swing reaches 95 %: closed form + bisection / Runge-Kutta", tr, trc, TWO_PI / wn, "preset r=1")
sf = math.log(20.0) / (z * wn)
out("    first |x| >= 95 mm at %s s (time run %s s); short form ln(20)/(z wn) = %s s" % (g(tr), g(trc), g(sf)))
ck(134, "at t=%.6f s", tr); ck(134, "is %.5f s", sf)
ck(135, "1 s: %.4f %%", math.exp(-2.0) * 100); ck(135, "2 s: %.4f %%", math.exp(-4.0) * 100); ck(135, "3 s: %.4f %%", math.exp(-6.0) * 100)
xs = [whole_a(m, k, c, f0, w, 0.0, 0.0, i * 0.001)[0] for i in range(3001)]
out("    largest |x| on 0 to 3 s (1 ms grid): %s mm" % g(max(abs(v) for v in xs) * MM))

# ---------------------------------------------------------------- 5. no damper
header("5. NO DAMPER (preset c=0): growth at r=1, beating at r=0.9, the domain limit")
m, k, c, f0 = 2.5, 1000.0, 0.0, 20.0
wn = 20.0
x0g = f0 / k
for t, L in ((0.5, 137), (1.0, 138), (2.0, 139), (3.0, 140)):
    xa = whole_a(m, k, c, f0, wn, 0.0, 0.0, t)[0]
    xe = whole_e(m, k, c, f0, wn, 0.0, 0.0, t)[0]
    xc = c_at(m, k, c, f0, wn, 0.0, 0.0, t)[0]
    note("undamped resonance: closed form / 4-state matrix exponential", xa, xe, x0g * wn * t / 2, "t=%g" % t)
    note("undamped resonance: closed form / Runge-Kutta", xa, xc, x0g * wn * t / 2, "t=%g" % t)
    out("    t=%.1f s: x=%s mm (matrix %s, time run %s); X0 wn t/2=%s mm" % (t, g(xa * MM), g(xe * MM), g(xc * MM), g(x0g * wn * t / 2 * MM)))
    ck(L, "x=%+.4f mm", xa * MM); ck(L, "= %.2f mm", x0g * wn * t / 2 * MM)
out("    growth X0 wn/2 = %s mm per second" % g(x0g * wn / 2 * MM))
ck(141, "= %.3f mm in every", x0g * wn / 2 * MM)
tlim = (2.0 * 1.0 / x0g - 1.0) / wn
out("    domain limit: (X0/2)(1 + wn t) <= 1 m until t = %s s" % g(tlim))
tcut = a_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.125, 5.0)
tcutc = c_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.125, 5.0)
note("time a growing swing first reaches a level: closed form + bisection / Runge-Kutta", tcut, tcutc, TWO_PI / wn, "125 mm")
out("    first |x| >= 125 mm at %s s (time run %s s)" % (g(tcut), g(tcutc)))
w = 18.0
for t, L in ((0.5, 143), (1.0, 144), (math.pi / 2, 145), (2.0, 146)):
    xa = whole_a(m, k, c, f0, w, 0.0, 0.0, t)[0]
    xb = x0g / (1 - 0.81) * (math.sin(w * t) - 0.9 * math.sin(wn * t))
    xe = whole_e(m, k, c, f0, w, 0.0, 0.0, t)[0]
    note("undamped beating: steady + free / product form", xa, xb, x0g / (1 - 0.81), "t=%g" % t)
    note("undamped beating: steady + free / 4-state matrix exponential", xa, xe, x0g / (1 - 0.81), "t=%g" % t)
    out("    r=0.9, t=%s s: x=%s mm (form X0/(1-r^2)(sin wt - r sin wn t) %s, matrix %s)" % (g(t), g(xa * MM), g(xb * MM), g(xe * MM)))
    ck(L, "x=%+.4f mm", xa * MM if abs(xa * MM) > 5e-5 else 0.0)
st = x0g / (1 - 0.81)
out("    steady part %s mm; beat period 2 pi/(wn - w) = %s s; largest X0/(1 - r) = %s mm" % (g(st * MM), g(TWO_PI / (wn - w)), g(x0g / 0.1 * MM)))
ck(147, "steady part %.4f mm", st * MM); ck(147, "= %.5f s", TWO_PI / (wn - w)); ck(147, "up to %.4f mm", x0g / 0.1 * MM)
mx = max(abs(whole_a(m, k, c, f0, w, 0.0, 0.0, i * 0.0005)[0]) for i in range(int(3.2 / 0.0005)))
out("    largest |x| over 0 to 3.2 s (0.5 ms grid): %s mm" % g(mx * MM))
for r in (0.98995, 0.99, 1.01):
    out("    c=0, r=%g: steady X=X0/|1-r^2|=%s mm" % (r, g(x0g / abs(1 - r * r) * MM)))
out("    c=0 steady X reaches 1 m when |1 - r^2| = X0/1 m: r = %s and %s" % (g(math.sqrt(1 - x0g)), g(math.sqrt(1 + x0g))))

# ---------------------------------------------------------------- 6. solved problems
header("6. SOLVED PROBLEMS V03-P001 TO V03-P010")
wn, cc, z, mf, X, phi = system_line("V03-P001", 10.0, 4000.0, 40.0, 50.0, 15.0)
xc, pc = c_steady(10.0, 4000.0, 40.0, 50.0, 15.0)
note("steady amplitude X: closed form / Runge-Kutta Fourier sum", X, xc, 50.0 / 4000.0, "P001")
note("lag: closed form / Runge-Kutta Fourier sum", phi, pc, math.pi, "P001")
out("    time run X=%s mm lag=%s deg; steps: 1-r^2=%s  2 z r=%s  sqrt(...)=%s" % (g(xc * MM), g(pc * DEG), g(1 - 0.5625), g(0.15), g(math.sqrt(0.4375 ** 2 + 0.15 ** 2))))
ck(149, "(%.4f Hz", 15 / TWO_PI); ck(149, "%.2f rev/min", 15 * 60 / TWO_PI); ck(150, "wn=%.6f", wn); ck(150, "r=%.6f", 0.75)
ck(150, "X0=F0/k=%.5f mm", 12.5); ck(151, "MF=%.6f", mf); ck(151, "X=%.5f mm", X * MM); ck(151, "lag=%.4f deg", phi * DEG)
wn, cc, z, mf, X, phi = system_line("V03-P002 at w=wn", 10.0, 4000.0, 40.0, 50.0, 20.0)
ck(154, "MF=%.6f", mf); ck(154, "X=%.5f mm", X * MM); ck(154, "lag=%.4f deg", phi * DEG)
rp, mxp = peak_a(0.1)
wn, cc, z, mf, X, phi = system_line("V03-P002 at its peak", 10.0, 4000.0, 40.0, 50.0, rp * 20.0)
out("    peak at r=%s, w=%s rad/s (%s Hz); X=%s mm against %s mm at wn; wd=%s rad/s" % (g(rp), g(rp * 20), g(rp * 20 / TWO_PI), g(X * MM), g(62.5), g(20 * math.sqrt(0.99))))
ck(157, "MF=%.6f", mf); ck(157, "X=%.5f mm", X * MM); ck(157, "lag=%.4f deg", phi * DEG); ck(158, "%.5f Hz", rp * 20 / TWO_PI)
# P003 new worked: resonance test
m, k, f0 = 8.0, 7200.0, 18.0
wn = math.sqrt(k / m)
mfm = 0.030 / (f0 / k)
zz = 1 / (2 * mfm)
ccv = 2 * math.sqrt(k * m)
cv = zz * ccv
out("[V03-P003] m=8 kg k=7200 N/m; 18 N at w=wn=%s rad/s gives 30 mm: X0=%s mm MF=%s z=1/(2 MF)=%s cc=%s c=%s N.s/m" % (g(wn), g(f0 / k * MM), g(mfm), g(zz), g(ccv), g(cv)))
xb, pb = steady_b(m, k, cv, f0, wn)
out("    forward check by phasor algebra: X=%s mm lag=%s deg" % (g(xb * MM), g(pb * DEG)))
note("resonance test: measured swing / phasor algebra with the found c", 0.030, xb, 0.030, "P003")
out("    at r = 1 exactly MF = 1/(2 z) holds exactly: MF(1) for z=%s is %s; slip z = 1/MF (the 2 forgotten) = %s, c = %s N.s/m; slip MF = X0/X = %s" % (g(zz), g(mf_of(zz, 1.0)), g(1 / mfm), g(ccv / mfm), g(1 / mfm)))
# P004 new worked: start from rest at r = 1
m, k, c, f0 = 4.0, 1600.0, 24.0, 16.0
wn, cc, z = sys_basics(m, k, c)
mf, X, phi = steady_a(m, k, c, f0, wn)
tr = a_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.95 * X, 5.0)
trc = c_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.95 * X, 5.0)
note("first time the swing reaches 95 %: closed form + bisection / Runge-Kutta", tr, trc, TWO_PI / wn, "P004")
xa5 = whole_a(m, k, c, f0, wn, 0.0, 0.0, 0.5)[0]
xe5 = whole_e(m, k, c, f0, wn, 0.0, 0.0, 0.5)[0]
note("whole motion: steady + free / 4-state matrix exponential", xa5, xe5, X, "P004 t=0.5")
out("[V03-P004] m=4 kg k=1600 N/m c=24 N.s/m F0=16 N switched on at w=wn=%s rad/s from rest" % g(wn))
out("    cc=%s z=%s X0=%s mm MF=%s X=%s mm; z wn=%s 1/s; short form ln(20)/(z wn)=%s s; first |x| >= 95 %% of X at %s s (time run %s s)" %
    (g(cc), g(z), g(f0 / k * MM), g(mf), g(X * MM), g(z * wn), g(math.log(20) / (z * wn)), g(tr), g(trc)))
out("    start left after 0.5 s: %s %%; x(0.5 s)=%s mm (matrix %s mm)" % (g(math.exp(-z * wn * 0.5) * 100), g(xa5 * MM), g(xe5 * MM)))
# P005 new worked: no damper
m, k, f0 = 2.0, 800.0, 8.0
wn = math.sqrt(k / m)
x0g = f0 / k
xa = whole_a(m, k, 0.0, f0, wn, 0.0, 0.0, 1.0)[0]
xe = whole_e(m, k, 0.0, f0, wn, 0.0, 0.0, 1.0)[0]
note("undamped resonance: closed form / 4-state matrix exponential", xa, xe, x0g * wn / 2, "P005 t=1")
out("[V03-P005] m=2 kg k=800 N/m no damper, F0=8 N: wn=%s X0=%s mm; at w=wn from rest the swing grows by %s mm/s; x(1 s)=%s mm (matrix %s); sin 20=%s cos 20=%s" %
    (g(wn), g(x0g * MM), g(x0g * wn / 2 * MM), g(xa * MM), g(xe * MM), g(math.sin(20.0)), g(math.cos(20.0))))
w = 18.0
r = w / wn
out("    at w=18 rad/s (r=%s): steady part X0/(1-r^2)=%s mm, lag 0; beat period 2 pi/(wn-w)=%s s; largest X0/(1-r)=%s mm" %
    (g(r), g(x0g / (1 - r * r) * MM), g(TWO_PI / (wn - w)), g(x0g / (1 - r) * MM)))
out("    domain limit for the growing case: t <= (2/X0 - 1)/wn = %s s" % g((2.0 / x0g - 1) / wn))
# P006 = plan P1
wn, cc, z, mf, X, phi = system_line("V03-P006", 20.0, 18000.0, 240.0, 90.0, 6 * TWO_PI)
xc, pc = c_steady(20.0, 18000.0, 240.0, 90.0, 6 * TWO_PI)
note("steady amplitude X: closed form / Runge-Kutta Fourier sum", X, xc, 90.0 / 18000.0, "P006")
note("lag: closed form / Runge-Kutta Fourier sum", phi, pc, math.pi, "P006")
out("    time run X=%s mm lag=%s deg; slip w=6 put in as rad/s: r=%s MF=%s X=%s mm lag=%s deg" %
    (g(xc * MM), g(pc * DEG), g(6 / 30.0), g(mf_of(0.2, 0.2)), g(5 * mf_of(0.2, 0.2)), g(math.atan2(0.08, 0.96) * DEG)))
out("    slip: lag taken as atan of 2 z r/(1-r^2) without the quadrant: %s deg" % g(math.atan(2 * 0.2 * (6 * TWO_PI / 30) / (1 - (6 * TWO_PI / 30) ** 2)) * DEG))
ck(159, "w=%.4f rad/s", 6 * TWO_PI); ck(160, "wn=%.6f", wn); ck(160, "r=%.6f", 6 * TWO_PI / 30); ck(160, "X0=F0/k=%.5f mm", 5.0)
ck(161, "MF=%.6f", mf); ck(161, "X=%.5f mm", X * MM); ck(161, "lag=%.4f deg", phi * DEG)
# P007 new practice: peak
m, k, c, f0 = 1.5, 2400.0, 36.0, 48.0
wn, cc, z = sys_basics(m, k, c)
rp, mx = peak_a(z)
rs, ms = peak_s_derivative(z)
note("peak position: closed form / derivative bisection", rp, rs, 1.0, "P007")
mfr1, Xr1, _ = steady_a(m, k, c, f0, wn)
out("[V03-P007] m=1.5 kg k=2400 N/m c=36 N.s/m F0=48 N: wn=%s cc=%s z=%s X0=%s mm; peak r=%s w=%s rad/s MF=%s X=%s mm; at wn X=%s mm; wd=%s rad/s; lag at peak %s deg" %
    (g(wn), g(cc), g(z), g(f0 / k * MM), g(rp), g(rp * wn), g(mx), g(mx * f0 / k * MM), g(Xr1 * MM), g(wn * math.sqrt(1 - z * z)), g(math.atan2(2 * z * rp, 1 - rp * rp) * DEG)))
# P008 = plan P2
m, k, f0 = 5.0, 2000.0, 10.0
mfm = 0.040 / (f0 / k)
zz = 1 / (2 * mfm)
ccv = 2 * math.sqrt(k * m)
cv = zz * ccv
xb, pb = steady_b(m, k, cv, f0, math.sqrt(k / m))
xc, pc = c_steady(m, k, cv, f0, math.sqrt(k / m))
note("resonance test: measured swing / phasor algebra with the found c", 0.040, xb, 0.040, "P008")
note("steady amplitude X: closed form / Runge-Kutta Fourier sum", 0.040, xc, f0 / k, "P008 forward")
note("lag: closed form / Runge-Kutta Fourier sum", math.pi / 2, pc, math.pi, "P008 forward")
out("[V03-P008] m=5 kg k=2000 N/m; 10 N at wn gives 40 mm: X0=%s mm MF=%s z=%s cc=%s c=%s N.s/m; forward: phasor %s mm %s deg, time run %s mm %s deg" %
    (g(f0 / k * MM), g(mfm), g(zz), g(ccv), g(cv), g(xb * MM), g(pb * DEG), g(xc * MM), g(pc * DEG)))
ck(163, "X0=%.4f mm", f0 / k * MM); ck(163, "MF=%.4f", mfm); ck(163, "z=1/(2 MF)=%.6f", zz); ck(163, "cc=%.4f N.s/m", ccv); ck(163, "c=%.5f N.s/m", cv)
ck(166, "X=%.5f mm", xb * MM); ck(166, "lag=%.4f deg", pb * DEG)
# P009 = plan P3
m, k, c, f0 = 10.0, 4000.0, 40.0, 50.0
wn, cc, z = sys_basics(m, k, c)
mf, X, phi = steady_a(m, k, c, f0, wn)
tr = a_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.95 * X, 5.0)
trc = c_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.95 * X, 5.0)
note("first time the swing reaches 95 %: closed form + bisection / Runge-Kutta", tr, trc, TWO_PI / wn, "P009")
out("[V03-P009] the P001 system from rest at wn: X=%s mm; short form %s s; first 95 %% at %s s (time run %s s)" % (g(X * MM), g(math.log(20) / (z * wn)), g(tr), g(trc)))
ck(168, "=%.5f s", math.log(20) / (z * wn)); ck(168, "at %.5f s", tr)
# P010 new practice: no damper
m, k, f0 = 0.5, 450.0, 4.5
wn = math.sqrt(k / m)
x0g = f0 / k
w = 27.0
r = w / wn
xa = whole_a(m, k, 0.0, f0, wn, 0.0, 0.0, 0.5)[0]
xe = whole_e(m, k, 0.0, f0, wn, 0.0, 0.0, 0.5)[0]
note("undamped resonance: closed form / 4-state matrix exponential", xa, xe, x0g * wn * 0.25, "P010 t=0.5")
out("[V03-P010] m=0.5 kg k=450 N/m no damper F0=4.5 N: wn=%s X0=%s mm; growth %s mm/s; x(0.5 s) at wn=%s mm (matrix %s); at 27 rad/s (r=%s): steady %s mm, beat period %s s, largest %s mm" %
    (g(wn), g(x0g * MM), g(x0g * wn / 2 * MM), g(xa * MM), g(xe * MM), g(r), g(x0g / (1 - r * r) * MM), g(TWO_PI / (wn - w)), g(x0g / (1 - r) * MM)))
mxb = max(abs(whole_a(m, k, 0.0, f0, w, 0.0, 0.0, i * 0.0005)[0]) for i in range(int(2.2 / 0.0005)))
out("    largest |x| over 0 to 2.2 s (0.5 ms grid) at 27 rad/s: %s mm" % g(mxb * MM))

# ---------------------------------------------------------------- 7. assessment items
header("7. ASSESSMENT ITEMS V03-P101 TO V03-P108 (answers and common slips)")
wn, cc, z, mf, X, phi = system_line("V03-P101", 4.0, 3600.0, 48.0, 36.0, 24.0)
out("    slip: damping left out, MF = 1/(1 - r^2) = %s -> X = %s mm, lag 0" % (g(1 / (1 - 0.64)), g(10 / (1 - 0.64))))
wn, cc, z, mf, X, phi = system_line("V03-P102", 0.5, 800.0, 4.0, 12.0, 9 * TWO_PI)
out("    slip: 9 Hz put in as 9 rad/s: r=%s MF=%s X=%s mm lag=%s deg" % (g(9 / 40.0), g(mf_of(0.1, 0.225)), g(15 * mf_of(0.1, 0.225)), g(math.atan2(0.045, 1 - 0.225 ** 2) * DEG)))
out("    slip: lag without the quadrant: %s deg" % g(math.atan(2 * 0.1 * (9 * TWO_PI / 40) / (1 - (9 * TWO_PI / 40) ** 2)) * DEG))
out("[V03-P103] z=0.05, natural 12 Hz, forced at 3, 12, 36 Hz:")
for f in (3.0, 12.0, 36.0):
    r = f / 12.0
    out("    %g Hz: r=%s MF=%s lag=%s deg" % (f, g(r), g(mf_of(0.05, r)), g(math.atan2(0.1 * r, 1 - r * r) * DEG)))
out("[V03-P104] z=0.2 at r=0.5, 1, 2:")
for r in (0.5, 1.0, 2.0):
    out("    r=%g: MF=%s lag=%s deg" % (r, g(mf_of(0.2, r)), g(math.atan2(0.4 * r, 1 - r * r) * DEG)))
m, k, c, f0 = 8.0, 12800.0, 96.0, 64.0
wn, cc, z = sys_basics(m, k, c)
rp, mx = peak_a(z)
rs, ms = peak_s_derivative(z)
note("peak position: closed form / derivative bisection", rp, rs, 1.0, "P105")
out("[V03-P105] m=8 kg k=12800 N/m c=96 N.s/m F0=64 N: wn=%s cc=%s z=%s X0=%s mm; peak w=%s rad/s X=%s mm; at wn X=%s mm; at wd=%s rad/s X=%s mm" %
    (g(wn), g(cc), g(z), g(f0 / k * MM), g(rp * wn), g(mx * f0 / k * MM), g(steady_a(m, k, c, f0, wn)[1] * MM),
     g(wn * math.sqrt(1 - z * z)), g(steady_a(m, k, c, f0, wn * math.sqrt(1 - z * z))[1] * MM)))
out("    slip short form 1/(2z) for the peak: X=%s mm" % g(f0 / k / (2 * z) * MM))
out("[V03-P106] z=0.8: 1 - 2 z^2 = %s < 0, no peak; MF(0)=%s MF(0.5)=%s MF(1)=%s; MF falls for every r > 0 (checked on a 0.001 grid: %s)" %
    (g(1 - 2 * 0.64), g(mf_of(0.8, 0)), g(mf_of(0.8, 0.5)), g(mf_of(0.8, 1.0)),
     "yes" if all(mf_of(0.8, (i + 1) * 0.001) < mf_of(0.8, i * 0.001) for i in range(3000)) else "NO"))
out("    slip: peak placed at r=1 with MF %s (= 1/(2z) = %s)" % (g(mf_of(0.8, 1.0)), g(1 / 1.6)))
m, k, c, f0 = 3.0, 4800.0, 24.0, 12.0
wn, cc, z = sys_basics(m, k, c)
mf, X, phi = steady_a(m, k, c, f0, wn)
tr = a_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.95 * X, 5.0)
trc = c_first_reach(m, k, c, f0, wn, 0.0, 0.0, 0.95 * X, 5.0)
note("first time the swing reaches 95 %: closed form + bisection / Runge-Kutta", tr, trc, TWO_PI / wn, "P107")
out("[V03-P107] m=3 kg k=4800 N/m c=24 N.s/m F0=12 N at wn from rest: wn=%s z=%s z wn=%s X=%s mm; short form %s s; first 95 %% %s s (time run %s); start left after 0.5 s %s %%" %
    (g(wn), g(z), g(z * wn), g(X * MM), g(math.log(20) / (z * wn)), g(tr), g(trc), g(math.exp(-z * wn * 0.5) * 100)))
out("    slip ln(20)/wn=%s s; slip ln(20)/z=%s; slip e^(-z t) share %s %%" % (g(math.log(20) / wn), g(math.log(20) / z), g(math.exp(-z * 0.5) * 100)))
m, k, c, f0, w = 1.0, 400.0, 8.0, 8.0, 30.0
wn, cc, z, mf, X, phi = system_line("V03-P108", m, k, c, f0, w)
for (a0, b0) in ((0.0, 0.0), (0.030, 0.0)):
    xa = whole_a(m, k, c, f0, w, a0, b0, 2.0)
    xe = whole_e(m, k, c, f0, w, a0, b0, 2.0)
    note("whole motion: steady + free / 4-state matrix exponential", xa[0], xe[0], X, "P108 x0=%g" % a0)
    xs0 = a0 + X * math.sin(phi)
    vs0 = b0 - X * w * math.cos(phi)
    out("    start x0=%g mm: free part starts at %s mm, %s m/s; at 2 s x=%s mm (steady part %s, matrix %s); start left %s %% of its size" %
        (a0 * MM, g(xs0 * MM), g(vs0), g(xa[0] * MM), g(xa[2] * MM), g(xe[0] * MM), g(math.exp(-z * wn * 2.0) * 100)))
out("    slip: steady swing taken as X + 30 mm = %s mm" % g(X * MM + 30))

# ---------------------------------------------------------------- 8. plot scales, axes and playback
header("8. PLOT SCALES, AXES AND PLAYBACK")
m, k, c, f0 = 2.5, 1000.0, 10.0, 20.0
out("    response curve: r 0 to 3 (w 0 to 60 rad/s), MF 0 to 6; preset MF_max %s fits" % g(peak_a(0.1)[1]))
out("    A002 traces: span 0 to 2 pi/10 = %s s (1, 2, 4 forcing periods at 10, 20, 40 rad/s); X at 10, 20, 40 rad/s %s, %s, %s mm; scale +-%s mm (100 mm = 80 %%); force +-%s N" %
    (g(TWO_PI / 10), g(steady_a(m, k, c, f0, 10)[1] * MM), g(steady_a(m, k, c, f0, 20)[1] * MM), g(steady_a(m, k, c, f0, 40)[1] * MM), g(100 / 0.8), g(20 / 0.8)))
out("    A002 lags rounded to whole degrees: 10 rad/s %s, 20 rad/s %s, 40 rad/s %s; lag as time behind the force: %s s, %s s, %s s" %
    tuple([g(round(steady_a(m, k, c, f0, w)[2] * DEG)) for w in (10, 20, 40)] + [g(steady_a(m, k, c, f0, w)[2] / w) for w in (10, 20, 40)]))
out("    A003: span 0 to 3 s; scale +-%s mm; the undamped trace leaves it at the time printed in section 5" % g(100 / 0.8))
out("    trace sampling over 3 s: N = 200 x ceil(3/Tn) = %d intervals, step %s s" % (200 * math.ceil(3 / (TWO_PI / 20)), g(3.0 / (200 * math.ceil(3 / (TWO_PI / 20))))))
out("    slow-motion factor 4: one forcing period at 20 rad/s lasts %s s on screen; the 3 s span lasts %s s" % (g(4 * TWO_PI / 20), g(12.0)))

# ---------------------------------------------------------------- 8b. domain and states
header("8b. DOMAIN AND STATES: the free part handed to V02, the swing limit, the time limit of a growing swing")
def free_start(m, k, c, f0, w, x0, v0):
    mf, X, phi = steady_a(m, k, c, f0, w)
    xs = x0 + X * math.sin(phi)
    vs = v0 - X * w * math.cos(phi)
    return X, xs, vs, math.sqrt(xs * xs + m * vs * vs / k)
for tag, m, k, c, f0, w, x0, v0 in (("preset r=1", 2.5, 1000.0, 10.0, 20.0, 20.0, 0.0, 0.0),
                                    ("preset r=0.5", 2.5, 1000.0, 10.0, 20.0, 10.0, 0.0, 0.0),
                                    ("preset r=2", 2.5, 1000.0, 10.0, 20.0, 40.0, 0.0, 0.0),
                                    ("preset c=0 r=0.9", 2.5, 1000.0, 0.0, 20.0, 18.0, 0.0, 0.0),
                                    ("P108 x0=30 mm", 1.0, 400.0, 8.0, 8.0, 30.0, 0.03, 0.0)):
    X, xs, vs, amp = free_start(m, k, c, f0, w, x0, v0)
    out("    %s: X=%s m; free part starts x=%s m v=%s m/s; its swing sqrt(x^2 + m v^2/k)=%s m; X sqrt(sin^2 phi + r^2 cos^2 phi)=%s m" %
        (tag, g(X), g(xs), g(vs), g(amp), g(X * math.sqrt(math.sin(steady_a(m, k, c, f0, w)[2]) ** 2 + (w / math.sqrt(k / m)) ** 2 * math.cos(steady_a(m, k, c, f0, w)[2]) ** 2))))
m, k, c = 2.5, 1000.0, 10.0
for f0 in (200.0, 199.0):
    X = steady_a(m, k, c, f0, 20.0)[1]
    out("    preset at r=1 with F0=%g N: X=%s m (limit 1 m)" % (f0, g(X)))
for w in (19.9, 20.1):
    X = steady_a(2.5, 1000.0, 0.0, 20.0, w)[1]
    out("    preset c=0, F0=20 N, w=%g rad/s: X=X0/|1-r^2|=%s m" % (w, g(X)))
m, k, f0 = 2.5, 1000.0, 20.0
wn = 20.0
x0g = f0 / k
t1 = (2.0 / x0g - 1.0) / wn
xs = [abs(whole_a(m, k, 0.0, f0, wn, 0.0, 0.0, i * t1 / 20000.0)[0]) for i in range(20001)]
out("    preset c=0 at r=1: the bound (X0/2)(1 + wn t) reaches 1 m at t=%s s; largest |x| on 0 to that time (20000 steps) %s m" % (g(t1), g(max(xs))))
out("    preset c=0 at r=1: (X0/2) sqrt(1 + (wn t)^2) at that time %s m" % g(0.5 * x0g * math.sqrt(1 + (wn * t1) ** 2)))
for z in (1e-3, 1e-6):
    c = z * 100.0
    mf, X, phi = steady_a(2.5, 1000.0, c, 20.0, 20.0)
    out("    preset at r=1 with z=%s: MF=%s X=%s m lag=%s deg (finite: only z=0 at r=1 is singular)" % (g(z), g(mf), g(X), g(phi * DEG)))
for r in (1 - 1e-9, 1 + 1e-9):
    mf, X, phi = steady_a(2.5, 1000.0, 0.0, 20.0, 20.0 * r)
    out("    c=0, r=1%+g: MF=%s lag=%s deg" % (r - 1, g(mf), g(phi * DEG)))

# ---------------------------------------------------------------- 9. starter check
header("9. STARTER HAND-CHECK V03-F0: m=1, k=100, c=2, F0=1, w=10: stated X=0.05 m, phase pi/2")
mf, X, phi = steady_a(1.0, 100.0, 2.0, 1.0, 10.0)
xb, pb = steady_b(1.0, 100.0, 2.0, 1.0, 10.0)
xc, pc = c_steady(1.0, 100.0, 2.0, 1.0, 10.0)
note("steady amplitude X: closed form / Runge-Kutta Fourier sum", X, xc, 0.01, "starter")
note("lag: closed form / Runge-Kutta Fourier sum", phi, pc, math.pi, "starter")
out("    closed form X=%s m lag=%s rad; phasor %s m %s rad; time run %s m %s rad" % (g(X), g(phi), g(xb), g(pb), g(xc), g(pc)))
ok = abs(X - 0.05) < 1e-15 and abs(phi - math.pi / 2) < 1e-15
out("    stated values equal the computed ones: %s" % ("CORRECT" if ok else "WRONG"))
ck(318, "X=%.12f m", X); ck(318, "phase=%.12f rad", phi)

# ---------------------------------------------------------------- 10. agreement with the chapter output
header("10. AGREEMENT WITH THE CHAPTER OUTPUT (each cited line must contain the value printed here)")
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

# ---------------------------------------------------------------- 11. largest disagreement
header("11. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the natural scale named)")
for q in ORDER:
    d, where = WORST[q]
    out("    %-86s %.2e  (%s)" % (q, d, where))

# ---------------------------------------------------------------- 12. the start dies away (appended)
header("12. WHEN THE START HAS DIED AWAY: last time the start part is 5 % of X or more (V02's band time, b = 0.05 X)")


def start_band_a(m, k, c, f0, w, x0, v0, frac):
    """Closed form: free part from the cancelling start, scanned at Td/400 up to its bound, then bisection."""
    wn, cc, z = sys_basics(m, k, c)
    mf, X, phi = steady_a(m, k, c, f0, w)
    xs, vs = x0 + X * math.sin(phi), v0 - X * w * math.cos(phi)
    b = frac * X
    wd = wn * math.sqrt(1 - z * z)
    amp = math.sqrt(xs * xs + ((vs + z * wn * xs) / wd) ** 2)
    if amp < b:
        return 0.0
    tend = math.log(amp / b) / (z * wn)
    dt = TWO_PI / wd / 400.0
    last = None
    t = 0.0
    while t <= tend + dt:
        if abs(free_motion(m, k, c, xs, vs, t)[0]) >= b:
            last = t
        t += dt
    lo, hi = last, last + dt
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if abs(free_motion(m, k, c, xs, vs, mid)[0]) >= b:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def start_band_c(m, k, c, f0, w, x0, v0, frac, tmax, h=2e-5):
    """Runge-Kutta on the whole motion; the start part is x minus the steady part; last crossing by bisection."""
    mf, X, phi = steady_a(m, k, c, f0, w)
    b = frac * X
    t, x, v = 0.0, x0, v0
    last = 0.0
    while t < tmax:
        x1, v1 = rk4(m, k, c, f0, w, t, x, v, h)
        d0 = abs(x - X * math.sin(w * t - phi))
        d1 = abs(x1 - X * math.sin(w * (t + h) - phi))
        if d0 >= b > d1:
            lo, hi = 0.0, h
            for _ in range(80):
                mid = 0.5 * (lo + hi)
                xm, _ = rk4(m, k, c, f0, w, t, x, v, mid)
                if abs(xm - X * math.sin(w * (t + mid) - phi)) >= b:
                    lo = mid
                else:
                    hi = mid
            last = t + 0.5 * (lo + hi)
        t += h
        x, v = x1, v1
    return last


for tag, m, k, c, f0, w, x0, v0 in (("preset r=1", 2.5, 1000.0, 10.0, 20.0, 20.0, 0.0, 0.0),
                                    ("preset r=0.5", 2.5, 1000.0, 10.0, 20.0, 10.0, 0.0, 0.0),
                                    ("preset r=2", 2.5, 1000.0, 10.0, 20.0, 40.0, 0.0, 0.0),
                                    ("P004", 4.0, 1600.0, 24.0, 16.0, 20.0, 0.0, 0.0),
                                    ("P009", 10.0, 4000.0, 40.0, 50.0, 20.0, 0.0, 0.0),
                                    ("P107", 3.0, 4800.0, 24.0, 12.0, 40.0, 0.0, 0.0)):
    wn, cc, z = sys_basics(m, k, c)
    ta = start_band_a(m, k, c, f0, w, x0, v0, 0.05)
    tc = start_band_c(m, k, c, f0, w, x0, v0, 0.05, ta + 1.0)
    note("start died away (band 5 % of X): closed form + bisection / Runge-Kutta", ta, tc, TWO_PI / wn, tag)
    X = steady_a(m, k, c, f0, w)[1]
    fr = a_first_reach(m, k, c, f0, w, x0, v0, 0.95 * X, 5.0)
    sf = math.log(20.0) / (z * wn)
    out("    %s: start part within 5 %% of X=%s mm for good after %s s (time run %s s); short form ln(20)/(z wn)=%s s (%s %%); |x| first reaches 95 %% of X at %s s" %
        (tag, g(X * MM), g(ta), g(tc), g(sf), g((sf - ta) / ta * 100), g(fr)))
out("    the V02 preset (m=2.5, k=1000, c=10) released at rest from 20 mm reaches its 1 mm band (5 %) at the same time by linearity: compare V02 fixture F1")
q = "start died away (band 5 % of X): closed form + bisection / Runge-Kutta"
out("    largest disagreement, %s: %.2e of Tn (%s)" % (q, WORST[q][0], WORST[q][1]))

# ---------------------------------------------------------------- 13. values used only in the lesson manuscript and the fixtures (appended, revision 0.3)
header("13. VALUES USED ONLY IN THE LESSON MANUSCRIPT AND THE FIXTURE DATA (revision 0.3)")
for w in (5.0, 10.0, 40.0, 60.0):
    out("    preset w=%s rad/s: lag to the whole degree %d deg" % (g(w), round(steady_a(2.5, 1000.0, 10.0, 20.0, w)[2] * DEG)))
zh = 20.0 / (2.0 * math.sqrt(2.5 * 1000.0))
wph = 20.0 * peak_a(zh)[0]
out("    heavier damper c=20 (z=%s): peak forcing speed %s rad/s" % (g(zh), g(wph)))
for tag, m, k, c, f0, w in (("P004", 4.0, 1600.0, 24.0, 16.0, 20.0), ("P009", 10.0, 4000.0, 40.0, 50.0, 20.0), ("P107", 3.0, 4800.0, 24.0, 12.0, 40.0)):
    wn, cc, z = sys_basics(m, k, c)
    exact = start_band_a(m, k, c, f0, w, 0.0, 0.0, 0.05)
    short = math.log(20.0) / (z * wn)
    lo, hi = min(exact, short), max(exact, short)
    out("    %s: estimate accepted from %s s to %s s (exact and short form, each widened by 0.0001 s + 1 %%)" % (tag, g(lo * 0.99 - 0.0001), g(hi * 1.01 + 0.0001)))
xa = whole_a(1.0, 400.0, 8.0, 8.0, 30.0, 0.0, 0.0, 2.0)[0]
xb = whole_a(1.0, 400.0, 8.0, 8.0, 30.0, 0.03, 0.0, 2.0)[0]
out("    P108: after 2 s the two motions differ by %s mm" % g((xb - xa) * MM))
out("    slips: P008 z = 1/MF = %s, c = %s N.s/m; P009 ln(20)/wn = %s s; P010 growth without the half %s mm/s" %
    (g(1.0 / 8.0), g(2.0 * math.sqrt(2000.0 * 5.0) / 8.0), g(math.log(20.0) / 20.0), g(10.0 * 30.0)))
for r in (1.0 - 1e-9, 1.0 + 1e-9):
    mf = steady_a(2.5, 1000.0, 0.0, 20.0, 20.0 * r)[0]
    ref = 1.0 / (2.0 * 1e-9)
    out("    c=0, r=1%+.0e: MF=%s against 1/(2 x 1e-9)=%s: relative difference %.1e (ill-conditioned: rounding of r alone moves MF by about 1e-7)" %
        (r - 1.0, g(mf), g(ref), abs(mf - ref) / ref))
