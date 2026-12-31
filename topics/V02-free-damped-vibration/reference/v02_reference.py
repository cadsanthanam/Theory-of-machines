#!/usr/bin/env python3
"""V02 Free damped vibration: topic-local independent reference numbers.

Python standard library only. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH06-dynamics/reference/ch06_vibrations_reference.py) or the V01 topic
script (topics/V01-free-undamped-vibration/reference/v01_reference.py). It is a separate
implementation written for topics/V02-free-damped-vibration/SSOT.md.

What it does:
  1. prints every V02 fixture value at full double precision (the chapter output prints 4 to 9
     significant figures, too few for a 1e-9 relative fixture tolerance);
  2. computes what the chapter output does not hold: the new cases V02-P003 and V02-P004, the
     eight assessment items V02-P101 to V02-P108 with the values of their common slips, the zero
     and negative damping states, continuity at critical damping, tops after a start with a
     velocity, the band time against the damping ratio, sampling bounds and plot scales;
  3. checks, value by value, that each chapter output line the SSOT cites prints the same digits
     as this script.

Routes (two independent routes for every quantity, named in each line):
  A   closed form, one formula per regime (under-damped, critically damped, over-damped), with
      the critical branch taken only when c equals cc exactly in floating point;
  A2  the same response written once for all regimes as
        x = exp(-z wn t) [x0 C(q) + (v0 + z wn x0) t S(q)],  q = (z^2 - 1) (wn t)^2,
      C(q) = sum q^j/(2j)!, S(q) = sum q^j/(2j+1)!; it never divides by wd or by s1 - s2, so it is
      the route used next to z = 1;
  B   state-transition matrix exp(M t), M = [[0, 1], [-k/m, -c/m]], by Taylor series with scaling
      and squaring: no regime split, no sine, cosine, square root or division by a frequency;
  C   fixed-step classical Runge-Kutta integration of m x'' + c x' + k x = 0 (step 0.05 ms unless
      stated), events (tops, crossings, entry to a band) timed by bisection on a partial step;
  S   a bisection search (on a closed form, on route B, or on the decrement formula).

Run (Windows, this machine):  py -3.11 -B v02_reference.py > v02_reference_output.txt
Run (elsewhere):              python3 -B v02_reference.py > v02_reference_output.txt

Convention V-x-eq-v1 (chapter plan VC1, VC2): x from static equilibrium, positive to the right;
velocity positive the same way. SI inside; mm only when printed. A "top" is a local maximum of x
(a peak on the positive side). The "band time" for a band b is the last time |x| >= b.
"""
import math
import os
import sys

TWO_PI = 2.0 * math.pi
MM = 1000.0

WORST = {}
ORDER = []
CHECKS = []


def note(q, a, b, scale, where):
    """Record the relative disagreement |a - b| / scale for quantity q."""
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
    """Remember that chapter output line `line` must contain fmt % value."""
    CHECKS.append((line, fmt % value))


# ---------------------------------------------------------------- basic quantities (route A)
def basics(m, k, c):
    wn = math.sqrt(k / m)
    cc = 2.0 * math.sqrt(k * m)
    z = c / cc
    return wn, cc, z


def regime(z):
    if z == 0.0:
        return "undamped"
    if z < 1.0:
        return "under-damped"
    if z == 1.0:
        return "critically damped"
    return "over-damped"


def under_props(m, k, c):
    wn, cc, z = basics(m, k, c)
    wd = wn * math.sqrt(1.0 - z * z)
    td = TWO_PI / wd
    dec = TWO_PI * z / math.sqrt(1.0 - z * z)
    return wn, cc, z, wd, td, dec


def roots(m, k, c):
    """Over-damped roots s1 (slow) and s2 (fast); s1 from the product s1 s2 = wn^2 (no cancellation)."""
    wn, cc, z = basics(m, k, c)
    h = math.sqrt(z * z - 1.0)
    s2 = -wn * (z + h)
    s1 = wn * wn / s2
    return s1, s2


def resp_a(m, k, c, x0, v0, t):
    """Route A: closed form by regime. Returns (x, v)."""
    wn, cc, z = basics(m, k, c)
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
    s1, s2 = roots(m, k, c)
    c1 = (v0 - s2 * x0) / (s1 - s2)
    c2 = (s1 * x0 - v0) / (s1 - s2)
    e1, e2 = math.exp(s1 * t), math.exp(s2 * t)
    return c1 * e1 + c2 * e2, c1 * s1 * e1 + c2 * s2 * e2


def series_cs(q):
    """C(q) = cosh(sqrt q), S(q) = sinh(sqrt q)/sqrt q as power series in q (valid for any sign of q)."""
    cs, ss = 1.0, 1.0
    tc, ts = 1.0, 1.0
    for j in range(1, 40):
        tc *= q / ((2 * j - 1) * (2 * j))
        ts *= q / ((2 * j) * (2 * j + 1))
        cs += tc
        ss += ts
        if abs(tc) < 1e-18 * abs(cs) and abs(ts) < 1e-18 * abs(ss):
            break
    return cs, ss


def resp_a2(m, k, c, x0, v0, t):
    """Route A2: one form for every regime (used for |q| <= 1, i.e. near z = 1)."""
    wn, cc, z = basics(m, k, c)
    a = z * wn
    q = (z * z - 1.0) * (wn * t) ** 2
    cq, sq = series_cs(q)
    e = math.exp(-a * t)
    x = e * (x0 * cq + (v0 + a * x0) * t * sq)
    v = e * (v0 * cq - (wn * wn * x0 + a * v0) * t * sq)
    return x, v


def undamped_closed(m, k, x0, v0, t):
    """The V01 model written afresh here (not copied): x = x0 cos wn t + (v0/wn) sin wn t."""
    wn = math.sqrt(k / m)
    return x0 * math.cos(wn * t) + v0 / wn * math.sin(wn * t), -x0 * wn * math.sin(wn * t) + v0 * math.cos(wn * t)


# ---------------------------------------------------------------- route B: transition matrix
def mat_mul(p, q):
    return [[p[0][0] * q[0][0] + p[0][1] * q[1][0], p[0][0] * q[0][1] + p[0][1] * q[1][1]],
            [p[1][0] * q[0][0] + p[1][1] * q[1][0], p[1][0] * q[0][1] + p[1][1] * q[1][1]]]


def expm_t(m, k, c, t):
    a = [[0.0, t], [-k / m * t, -c / m * t]]
    nrm = max(abs(a[0][0]) + abs(a[0][1]), abs(a[1][0]) + abs(a[1][1]))
    s = 0
    while nrm > 0.25:
        nrm *= 0.5
        s += 1
    f = 0.5 ** s
    a = [[a[0][0] * f, a[0][1] * f], [a[1][0] * f, a[1][1] * f]]
    e = [[1.0, 0.0], [0.0, 1.0]]
    term = [[1.0, 0.0], [0.0, 1.0]]
    for n in range(1, 30):
        term = mat_mul(term, a)
        term = [[term[0][0] / n, term[0][1] / n], [term[1][0] / n, term[1][1] / n]]
        e = [[e[0][0] + term[0][0], e[0][1] + term[0][1]], [e[1][0] + term[1][0], e[1][1] + term[1][1]]]
    for _ in range(s):
        e = mat_mul(e, e)
    return e


def resp_b(m, k, c, x0, v0, t):
    e = expm_t(m, k, c, t)
    return e[0][0] * x0 + e[0][1] * v0, e[1][0] * x0 + e[1][1] * v0


# ---------------------------------------------------------------- route C: Runge-Kutta
def rk4(m, k, c, x, v, h):
    def acc(xx, vv):
        return -(c * vv + k * xx) / m
    k1x, k1v = v, acc(x, v)
    k2x, k2v = v + 0.5 * h * k1v, acc(x + 0.5 * h * k1x, v + 0.5 * h * k1v)
    k3x, k3v = v + 0.5 * h * k2v, acc(x + 0.5 * h * k2x, v + 0.5 * h * k2v)
    k4x, k4v = v + h * k3v, acc(x + h * k3x, v + h * k3v)
    return (x + h / 6.0 * (k1x + 2 * k2x + 2 * k3x + k4x),
            v + h / 6.0 * (k1v + 2 * k2v + 2 * k3v + k4v))


def c_events(m, k, c, x0, v0, tmax, h, fn, kind):
    """Integrate with step h; return the times where fn(x, v) changes sign (kind: 'down' + to -, 'any')."""
    found = []
    t, x, v = 0.0, x0, v0
    f0 = fn(x, v)
    n = int(round(tmax / h))
    for _ in range(n):
        x1, v1 = rk4(m, k, c, x, v, h)
        f1 = fn(x1, v1)
        hit = (f0 > 0.0 and f1 <= 0.0) if kind == "down" else (f0 * f1 < 0.0 or (f1 == 0.0 and f0 != 0.0))
        if hit:
            lo, hi = 0.0, h
            for _ in range(80):
                mid = 0.5 * (lo + hi)
                xm, vm = rk4(m, k, c, x, v, mid)
                fm = fn(xm, vm)
                if (fm > 0.0) == (f0 > 0.0) and fm != 0.0:
                    lo = mid
                else:
                    hi = mid
            tt = t + 0.5 * (lo + hi)
            xe, ve = rk4(m, k, c, x, v, 0.5 * (lo + hi))
            found.append((tt, xe, ve))
        t += h
        x, v, f0 = x1, v1, f1
    return found


def c_state(m, k, c, x0, v0, t, h=5e-5):
    n = int(round(t / h))
    hh = t / n if n > 0 else 0.0
    x, v = x0, v0
    for _ in range(n):
        x, v = rk4(m, k, c, x, v, hh)
    return x, v


def c_tops(m, k, c, x0, v0, count, tmax, h=5e-5):
    ev = c_events(m, k, c, x0, v0, tmax, h, lambda x, v: v, "down")
    tops = [(t, x) for (t, x, v) in ev if x > 0.0]
    if v0 == 0.0 and x0 > 0.0:
        tops = [(0.0, x0)] + tops          # released at rest: the release is the first top
    return tops[:count]


def c_band(m, k, c, x0, v0, b, h=5e-5, tmax=60.0):
    """Route C: last time |x| >= b, integrating until the energy bound says |x| < b for good."""
    t, x, v = 0.0, x0, v0
    last = 0.0 if abs(x0) >= b else None
    while t < tmax:
        if math.sqrt(x * x + m * v * v / k) < b * 0.999:
            break
        x1, v1 = rk4(m, k, c, x, v, h)
        f0, f1 = abs(x) - b, abs(x1) - b
        if f0 >= 0.0 and f1 < 0.0:
            lo, hi = 0.0, h
            for _ in range(80):
                mid = 0.5 * (lo + hi)
                xm, _ = rk4(m, k, c, x, v, mid)
                if abs(xm) - b >= 0.0:
                    lo = mid
                else:
                    hi = mid
            last = t + 0.5 * (lo + hi)
        t += h
        x, v = x1, v1
    return last


# ---------------------------------------------------------------- searches on closed forms (S)
def a_band(m, k, c, x0, v0, b, resp=resp_a, tmax=60.0):
    """Closed form + scan + bisection: last time |x| >= b (None if never)."""
    wn = math.sqrt(k / m)
    dt = (TWO_PI / wn) / 400.0
    t = 0.0
    x, v = resp(m, k, c, x0, v0, 0.0)
    last_bracket = None
    while t < tmax:
        if math.sqrt(x * x + m * v * v / k) < b * 0.999:
            break
        t1 = t + dt
        x1, v1 = resp(m, k, c, x0, v0, t1)
        if abs(x) - b >= 0.0 and abs(x1) - b < 0.0:
            last_bracket = (t, t1)
        t, x, v = t1, x1, v1
    if last_bracket is None:
        return 0.0 if abs(x0) >= b else None
    lo, hi = last_bracket
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if abs(resp(m, k, c, x0, v0, mid)[0]) - b >= 0.0:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def b_tops(m, k, c, x0, v0, count):
    """Route B + bisection on v: the first `count` tops (local maxima with x > 0)."""
    wn = math.sqrt(k / m)
    dt = (TWO_PI / wn) / 200.0
    tops = [(0.0, x0)] if (v0 == 0.0 and x0 > 0.0) else []   # released at rest: the release is a top
    t = 0.0
    v = resp_b(m, k, c, x0, v0, 0.0)[1]
    while len(tops) < count and t < 60.0:
        t1 = t + dt
        v1 = resp_b(m, k, c, x0, v0, t1)[1]
        if v > 0.0 and v1 <= 0.0:
            lo, hi = t, t1
            for _ in range(200):
                mid = 0.5 * (lo + hi)
                if resp_b(m, k, c, x0, v0, mid)[1] > 0.0:
                    lo = mid
                else:
                    hi = mid
            tm = 0.5 * (lo + hi)
            xm = resp_b(m, k, c, x0, v0, tm)[0]
            if xm > 0.0:
                tops.append((tm, xm))
        t, v = t1, v1
    return tops


def a_tops(m, k, c, x0, v0, count):
    """Route A: tops of an under-damped motion from tan(wd t) = v0 / (a B + x0 wd)."""
    wn, cc, z, wd, td, dec = under_props(m, k, c)
    a = z * wn
    bs = (v0 + a * x0) / wd
    phi = math.atan2(v0, a * bs + x0 * wd)   # v = 0 where wd t = phi + j pi
    res = []
    j = 0
    while len(res) < count:
        t = (phi + j * math.pi) / wd
        j += 1
        if t < 0.0:
            continue
        x, v = resp_a(m, k, c, x0, v0, t)
        # a top is a maximum: x > 0 and v changes from + to -
        if x > 0.0 and (t > 0.0 or v0 == 0.0):
            xa, _ = resp_a(m, k, c, x0, v0, t + 1e-6 / wd)
            if xa < x:
                res.append((t, x))
    return res


def zeta_from_delta(d):
    return d / math.sqrt(4.0 * math.pi ** 2 + d * d)


def zeta_by_search(d):
    lo, hi = 0.0, 1.0 - 1e-15
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if TWO_PI * mid / math.sqrt(1.0 - mid * mid) < d:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def header(s):
    out("=" * 100)
    out(s)


# ==================================================================================================
out("V02 free damped vibration: topic-local reference numbers (full precision unless a format is shown)")
out("Ideal linear model m x'' + c x' + k x = 0. Not measurements. SI unless a unit is printed.")

# ---------------------------------------------------------------- 1. preset rig
header("1. PRESET RIG m=2.5 kg, k=1000 N/m, released from x0=20 mm at rest")
m, k = 2.5, 1000.0
x0, v0 = 0.020, 0.0
wn, cc, _ = basics(m, k, 0.0)
out("    wn=%s rad/s  Tn=%s s  cc=2 sqrt(k m)=%s N.s/m  cc=2 m wn=%s" % (g(wn), g(TWO_PI / wn), g(cc), g(2 * m * wn)))
note("cc: 2 sqrt(k m) / 2 m wn", cc, 2 * m * wn, cc, "preset")
ck(51, "%.6f", cc)
times = [0.05, 0.10, 0.20, 0.30, 0.50, 1.00]
chap_lines = {10.0: (52, 53, 54, 55, 56, 57), 16.0: (58, 59, 60, 61, 62, 63)}
for c in (10.0, 16.0, 70.0):
    wn, cc, z, wd, td, dec = under_props(m, k, c)
    out("-- c=%g N.s/m: z=%s %s" % (c, g(z), regime(z)))
    out("    wd=%s rad/s  wd/wn=%s  Td=%s s  delta=%s" % (g(wd), g(wd / wn), g(td), g(dec)))
    out("    peak ratio exp(delta)=%s  next top = %s of the last" % (g(math.exp(dec)), g(math.exp(-dec))))
    zb = zeta_from_delta(dec)
    out("    z back from delta: exact %s  by search %s  short form delta/2pi=%s" % (g(zb), g(zeta_by_search(dec)), g(dec / TWO_PI)))
    note("z from delta: closed inverse / bisection on the decrement formula", zb, zeta_by_search(dec), 1.0, "c=%g" % c)
    note("z from delta: closed inverse / the z it came from", zb, z, 1.0, "c=%g" % c)
    out("    curve through the tops x0 exp(-z wn t); bounding envelope factor 1/sqrt(1-z^2)=%s" % g(1.0 / math.sqrt(1.0 - z * z)))
    ntop = 6 if c < 50.0 else 3
    at = a_tops(m, k, c, x0, v0, ntop)
    bt = b_tops(m, k, c, x0, v0, ntop)
    tops_f = [x0 * math.exp(-n * dec) for n in range(ntop)]
    out("    tops x0 exp(-n delta) (mm): " + ", ".join(g(p * MM) for p in tops_f))
    out("    tops: times (A, s) " + ", ".join(g(t) for t, _ in at))
    out("    tops: times (B search, s) " + ", ".join(g(t) for t, _ in bt))
    for n in range(ntop):
        note("top height: x0 exp(-n delta) / route A at n Td", tops_f[n], at[n][1], x0, "c=%g top %d" % (c, n))
        note("top height: x0 exp(-n delta) / route B search", tops_f[n], bt[n][1], x0, "c=%g top %d" % (c, n))
        note("top time: n Td / route B search", n * td, bt[n][0], td, "c=%g top %d" % (c, n))
    ct = c_tops(m, k, c, x0, v0, 4, 4 * td + 0.01)
    # route C: first top is the release itself (t = 0); timed tops are tops 1..3
    if len(ct) >= 3:
        per = (ct[2][0] - ct[0][0]) / 2.0
        decc = math.log(ct[0][1] / ct[2][1]) / 2.0
        out("    route C: tops at %s s; Td from tops 1 to 3 %s; delta from tops 1 to 3 %s" %
            (", ".join(g(t) for t, _ in ct), g(per), g(decc)))
        note("damped period: 2 pi / wd / timed tops (C)", td, per, td, "c=%g" % c)
        note("decrement: 2 pi z / sqrt(1 - z^2) / measured on route C", dec, decc, dec, "c=%g" % c)
    band = a_band(m, k, c, x0, v0, 0.001)
    bandc = c_band(m, k, c, x0, v0, 0.001)
    out("    band 1 mm: last time |x| >= 1 mm  %s s (closed form + bisection)  %s s (route C)" % (g(band), g(bandc)))
    note("band time: closed form + bisection / route C", band, bandc, TWO_PI / wn, "c=%g" % c)
    xs = []
    for t in times:
        xa, va = resp_a(m, k, c, x0, v0, t)
        xb, vb = resp_b(m, k, c, x0, v0, t)
        xc, vc = c_state(m, k, c, x0, v0, t)
        note("displacement: route A / route B", xa, xb, x0, "c=%g t=%g" % (c, t))
        note("displacement: route A / route C", xa, xc, x0, "c=%g t=%g" % (c, t))
        note("velocity: route A / route B", va, vb, wn * x0, "c=%g t=%g" % (c, t))
        xs.append(xa)
        out("    t=%.2f s: x=%s mm  v=%s m/s" % (t, g(xa * MM), g(va)))
    if c in chap_lines:
        L = chap_lines[c]
        ck(L[0], "z=%.4f", z)
        ck(L[0], "wd=%.6f", wd)
        ck(L[0], "Td=%.6f", td)
        ck(L[0], "log decrement=%.6f", dec)
        ck(L[0], "peak ratio=%.6f", math.exp(dec))
        ck(L[0], "= %.6f of the last", math.exp(-dec))
        ck(L[1], "delta^2)=%.6f", zb)
        ck(L[1], "delta/2pi=%.6f", dec / TWO_PI)
        ck(L[2], "(mm): " + ", ".join(["%.4f"] * 6), tuple(p * MM for p in tops_f))
        ck(L[3], "period %.9f", td)
        ck(L[3], "3 cycles %.9f", dec)
        ck(L[4], "rest: %.6f s", band)
        ck(L[5], "x(0.05)=%+.4f  x(0.10)=%+.4f  x(0.20)=%+.4f  x(0.30)=%+.4f  x(0.50)=%+.4f  x(1.00)=%+.4f", tuple(p * MM for p in xs))
    if c == 70.0:
        # largest swing past the centre, released at rest: the first trough at Td/2
        tr = resp_a(m, k, c, x0, v0, td / 2.0)[0]
        out("    first swing past the centre (trough at Td/2): %s mm  (x0 exp(-delta/2) = %s mm)" % (g(tr * MM), g(-x0 * math.exp(-dec / 2.0) * MM)))
        note("swing past the centre: closed form at Td/2 / x0 exp(-delta/2)", tr, -x0 * math.exp(-dec / 2.0), x0, "c=70")

for c, Lr, Lb, Lx in ((100.0, 64, 65, 66), (200.0, 67, 68, 69)):
    wn, cc, z = basics(m, k, c)
    out("-- c=%g N.s/m: z=%s %s" % (c, g(z), regime(z)))
    if c == cc:
        out("    repeated root -wn = %s 1/s; x = (x0 + (v0 + wn x0) t) exp(-wn t)" % g(-wn))
        ck(Lr, "repeated root %.4f", -wn)
    else:
        s1, s2 = roots(m, k, c)
        out("    roots s1=%s s2=%s 1/s (s1 from s1 s2 = wn^2; directly -wn(z - sqrt(z^2-1)) = %s)" %
            (g(s1), g(s2), g(-wn * (z - math.sqrt(z * z - 1)))))
        note("over-damped slow root: wn^2/s2 / -wn(z - sqrt(z^2-1))", s1, -wn * (z - math.sqrt(z * z - 1)), wn, "c=%g" % c)
        ck(Lr, "roots %.6f", s1)
        ck(Lr, "and %.6f", s2)
    band = a_band(m, k, c, x0, v0, 0.001)
    bandc = c_band(m, k, c, x0, v0, 0.001)
    out("    band 1 mm: %s s (closed form + bisection)  %s s (route C)" % (g(band), g(bandc)))
    note("band time: closed form + bisection / route C", band, bandc, TWO_PI / wn, "c=%g" % c)
    ck(Lb, "rest: %.6f s", band)
    xs = []
    mn = min(resp_a(m, k, c, x0, v0, i * 0.001)[0] for i in range(60001))
    for t in times:
        xa, va = resp_a(m, k, c, x0, v0, t)
        xb, vb = resp_b(m, k, c, x0, v0, t)
        xc, vc = c_state(m, k, c, x0, v0, t)
        note("displacement: route A / route B", xa, xb, x0, "c=%g t=%g" % (c, t))
        note("displacement: route A / route C", xa, xc, x0, "c=%g t=%g" % (c, t))
        note("velocity: route A / route B", va, vb, wn * x0, "c=%g t=%g" % (c, t))
        xs.append(xa)
        out("    t=%.2f s: x=%s mm  v=%s m/s" % (t, g(xa * MM), g(va)))
    ck(Lx, "x(0.05)=%+.4f  x(0.10)=%+.4f  x(0.20)=%+.4f  x(0.30)=%+.4f  x(0.50)=%+.4f  x(1.00)=%+.4f", tuple(p * MM for p in xs))
    out("    smallest x over 0 to 60 s at 1 ms steps: %s m (never below zero: %s)" % (g(mn), "yes" if mn >= 0.0 else "NO"))

# ---------------------------------------------------------------- 2. short forms
header("2. SHORT FORMS: delta ~ 2 pi z, wd ~ wn, z ~ delta/2pi")
for z, L in ((0.05, 71), (0.10, 72), (0.16, 73), (0.20, 74), (0.30, 75), (0.50, 76)):
    r = math.sqrt(1.0 - z * z)
    dec = TWO_PI * z / r
    sf = TWO_PI * z
    low = (dec - sf) / dec * 100.0
    zs = dec / TWO_PI
    out("    z=%.2f: wd/wn=%s (%s %% below)  delta=%s  2 pi z=%s (%s %% low)  peak ratio %s  delta/2pi=%s (%s %% high)" %
        (z, g(r), g((1 - r) * 100), g(dec), g(sf), g(low), g(math.exp(dec)), g(zs), g((zs - z) / z * 100)))
    note("short-form error: (1 - wd/wn) / (delta - 2 pi z)/delta", (1 - r), (dec - sf) / dec, 1.0, "z=%.2f" % z)
    ck(L, "wd/wn=%.6f", r)
    ck(L, "(%.3f %% below", (1 - r) * 100)
    ck(L, "delta=%.6f", dec)
    ck(L, "2 pi z=%.6f", sf)
    ck(L, "(%.3f %% low)", low)
    ck(L, "peak ratio %.4f", math.exp(dec))
out("    short form high by 1 %% at z where delta/2pi = 1.01 z: z = sqrt(1 - 1/1.01^2) = %s" % g(math.sqrt(1 - 1 / 1.01 ** 2)))

# ---------------------------------------------------------------- 3. zero and negative damping
header("3. ZERO DAMPING (hand-back to V01) AND NEGATIVE DAMPING")
m, k, x0, v0 = 2.5, 1000.0, 0.020, 0.0
wn = math.sqrt(k / m)
out("    c=0: z=0 %s; wd=wn=%s; Td=Tn=%s; delta=%s; peak ratio=%s" %
    (regime(0.0), g(wn), g(TWO_PI / wn), g(0.0), g(1.0)))
for t in (0.05, 0.10, 0.50, 1.0, 60.0):
    xa, va = resp_a(m, k, 0.0, x0, v0, t)
    xu, vu = undamped_closed(m, k, x0, v0, t)
    xb, vb = resp_b(m, k, 0.0, x0, v0, t)
    note("c=0: damped formula / the undamped (V01) formula", xa, xu, x0, "t=%g" % t)
    note("c=0: undamped formula / route B", xu, xb, x0, "t=%g" % t)
    out("    t=%g s: damped formula x=%s m; V01 formula %s m; route B %s m" % (t, g(xa), g(xu), g(xb)))
xs1 = [(0.012, 0.32), (0.0, 0.4)]
for (a0, b0) in xs1:
    xa, va = resp_a(m, k, 0.0, a0, b0, 0.1)
    xu, vu = undamped_closed(m, k, a0, b0, 0.1)
    note("c=0: damped formula / the undamped (V01) formula", xa, xu, 0.02, "x0=%g v0=%g" % (a0, b0))
    out("    x0=%g m v0=%g m/s, t=0.1 s: damped formula %s m; V01 formula %s m" % (a0, b0, g(xa), g(xu)))
for c in (1e-9, 1e-6):
    xa, _ = resp_a(m, k, c, x0, v0, 1.0)
    xu, _ = undamped_closed(m, k, x0, v0, 1.0)
    out("    c=%g: x(1 s) = %s m, V01 %s m, difference %s of x0 (continuous as c -> 0)" % (c, g(xa), g(xu), g(abs(xa - xu) / x0)))
c = -10.0
wn, cc, z = basics(m, k, c)
dec = TWO_PI * z / math.sqrt(1 - z * z)
ct = c_tops(m, k, c, x0, v0, 3, 0.7)
out("    c=-10 (rejected by the model): z=%s; each top would be %s times the last (route C tops %s)" %
    (g(z), g(math.exp(-dec)), ", ".join(g(x * MM) for _, x in ct)))
if len(ct) >= 2:
    note("negative damping growth: exp(-delta) / route C tops", math.exp(-dec), ct[1][1] / ct[0][1], 1.0, "c=-10")

# ---------------------------------------------------------------- 4. critical boundary
header("4. CRITICAL DAMPING: crossing, never crossing, continuity at z = 1")
m, k = 2.5, 1000.0
wn, cc, _ = basics(m, k, 100.0)
x0, v0 = 0.020, -1.0
tcross = x0 / -(v0 + wn * x0)
xa = resp_a(m, k, 100.0, x0, v0, tcross)[0]
ev = c_events(m, k, 100.0, x0, v0, 0.1, 5e-5, lambda x, v: x, "any")
out("    c=100, x0=20 mm, v0=-1.0 m/s: crossing t = x0/-(v0 + wn x0) = %s s; x there %s m; route C crossing %s s" %
    (g(tcross), g(xa), g(ev[0][0])))
note("critical crossing time: x0/-(v0+wn x0) / route C", tcross, ev[0][0], TWO_PI / wn, "preset v0=-1")
ck(78, "= %.6f s", tcross)
tmin = (v0 + wn * x0 - wn * x0) / (wn * (v0 + wn * x0))
xm = resp_a(m, k, 100.0, x0, v0, tmin)[0]
out("    furthest past the centre at t=%s s: x=%s mm" % (g(tmin), g(xm * MM)))
out("    v0=0: x = x0 (1 + wn t) exp(-wn t) > 0 for every t >= 0 (both factors positive); never crosses")
for z in (1.0 - 1e-6, 1.0 - 1e-9, 1.0 - 1e-14, 1.0, 1.0 + 1e-14, 1.0 + 1e-9, 1.0 + 1e-6):
    c = z * cc
    xa = resp_a(m, k, c, 0.020, 0.0, 0.10)[0]
    x2 = resp_a2(m, k, c, 0.020, 0.0, 0.10)[0]
    xb = resp_b(m, k, c, 0.020, 0.0, 0.10)[0]
    xcr = resp_a(m, k, cc, 0.020, 0.0, 0.10)[0]
    out("    z=1%+.0e: x(0.10) regime form %s m  one-form A2 %s m  route B %s m  critical %s m  (%s)" %
        (z - 1.0, g(xa), g(x2), g(xb), g(xcr), regime(z) if c != cc else "critically damped"))
    note("near-critical: one-form A2 / route B", x2, xb, 0.020, "z=1%+.0e" % (z - 1))
    out("        regime form against A2: %s of x0" % g(abs(xa - x2) / 0.020))
out("    critical value x(0.10) = (x0 + wn x0 t) exp(-wn t) = %s m" % g(0.020 * (1 + 2.0) * math.exp(-2.0)))

# ---------------------------------------------------------------- 5. tops after a start with a velocity
header("5. TOPS AFTER A START WITH A VELOCITY (preset c=10, struck at rest position: x0=0, v0=+0.4 m/s)")
m, k, c, x0, v0 = 2.5, 1000.0, 10.0, 0.0, 0.4
wn, cc, z, wd, td, dec = under_props(m, k, c)
at = a_tops(m, k, c, x0, v0, 4)
bt = b_tops(m, k, c, x0, v0, 4)
out("    tops (A): " + "; ".join("t=%s s x=%s mm" % (g(t), g(x * MM)) for t, x in at))
out("    tops (B search): " + "; ".join("t=%s s x=%s mm" % (g(t), g(x * MM)) for t, x in bt))
for n in range(4):
    note("top after a struck start: route A / route B search", at[n][1], bt[n][1], v0 / wn, "top %d" % n)
for n in range(3):
    out("    ratio of top %d to top %d: %s (exp(delta) = %s); spacing %s s (Td = %s)" %
        (n + 1, n + 2, g(at[n][1] / at[n + 1][1]), g(math.exp(dec)), g(at[n + 1][0] - at[n][0]), g(td)))
    note("successive-top ratio after a struck start / exp(delta)", at[n][1] / at[n + 1][1], math.exp(dec), 1.0, "tops %d,%d" % (n, n + 1))

# ---------------------------------------------------------------- 6. band time against damping ratio
header("6. PRESET BAND TIME (1 mm, i.e. 5 % of the 20 mm release) AGAINST THE DAMPING RATIO")
m, k, x0, v0 = 2.5, 1000.0, 0.020, 0.0
wn, cc, _ = basics(m, k, 0.0)
for z in (0.1, 0.3, 0.5, 0.6, 0.65, 0.69, 0.7, 0.75, 0.8, 0.9, 1.0, 1.5, 2.0):
    c = z * cc
    b = a_band(m, k, c, x0, v0, 0.001)
    over = ""
    if z < 1.0:
        dd = TWO_PI * z / math.sqrt(1 - z * z)
        over = "  first swing past the centre %s mm" % g(x0 * math.exp(-dd / 2.0) * MM)
    out("    z=%-5g c=%-6g band time %s s%s" % (z, c, g(b), over))
zs = math.log(20.0) / math.sqrt(math.pi ** 2 + math.log(20.0) ** 2)
out("    swing past the centre equals 1 mm when pi z/sqrt(1-z^2) = ln 20: z = %s (c = %s N.s/m)" % (g(zs), g(zs * cc)))
bz = a_band(m, k, (zs + 1e-6) * cc, x0, v0, 0.001)
bzc = c_band(m, k, (zs + 1e-6) * cc, x0, v0, 0.001)
out("    just above that, z=%s: band time %s s (route C %s s), 2e-7 s above the least value, which is approached only as z falls to the value above" % (g(zs + 1e-6), g(bz), g(bzc)))
note("band time: closed form + bisection / route C", bz, bzc, TWO_PI / wn, "z=%.6f" % (zs + 1e-6))

# ---------------------------------------------------------------- 7. solved problems
header("7. SOLVED PROBLEMS V02-P001 TO V02-P007")


def case_under(tag, m, k, c, x0, line=None):
    wn, cc, z, wd, td, dec = under_props(m, k, c)
    out("[%s] m=%g kg k=%g N/m c=%g N.s/m, x0=%g mm at rest" % (tag, m, k, c, x0 * MM))
    out("    wn=%s rad/s  cc=%s N.s/m  z=%s %s  wd=%s rad/s  Td=%s s" % (g(wn), g(cc), g(z), regime(z), g(wd), g(td)))
    out("    delta=%s  peak ratio=%s  next top fraction=%s  short form 2 pi z=%s" % (g(dec), g(math.exp(dec)), g(math.exp(-dec)), g(TWO_PI * z)))
    note("cc: 2 sqrt(k m) / 2 m wn", cc, 2 * m * wn, cc, tag)
    return wn, cc, z, wd, td, dec


# P001 = plan V02-W1
m, k, c, x0 = 4.0, 2500.0, 40.0, 0.010
wn, cc, z, wd, td, dec = case_under("V02-P001", m, k, c, x0)
ck(81, "wn=%.5f", wn); ck(81, "cc=%.4f", cc); ck(81, "z=%.5f", z); ck(81, "wd=%.6f", wd)
ck(81, "Td=%.6f", td); ck(81, "delta=%.6f", dec); ck(81, "peak ratio=%.5f", math.exp(dec))
for t, L, lab in ((td, 82, "Td"), (0.1, 83, "0.1 s"), (2 * td, 84, "2 Td")):
    xa, va = resp_a(m, k, c, x0, 0.0, t)
    xb, _ = resp_b(m, k, c, x0, 0.0, t)
    xc, _ = c_state(m, k, c, x0, 0.0, t)
    note("displacement: route A / route B", xa, xb, x0, "P001 t=%s" % lab)
    note("displacement: route A / route C", xa, xc, x0, "P001 t=%s" % lab)
    out("    x(%s)=%s mm  v=%s m/s  (B %s mm, C %s mm)" % (lab, g(xa * MM), g(va), g(xb * MM), g(xc * MM)))
    ck(L, "=%+.5f mm", xa * MM)
a = z * wn
out("    steps at 0.1 s: z wn t=%s  exp(-z wn t)=%s  wd t=%s rad  cos=%s  sin=%s  B=(v0+z wn x0)/wd=%s mm" %
    (g(a * 0.1), g(math.exp(-a * 0.1)), g(wd * 0.1), g(math.cos(wd * 0.1)), g(math.sin(wd * 0.1)), g(a * x0 / wd * MM)))
out("    x0 exp(-delta)=%s mm  x0 exp(-2 delta)=%s mm" % (g(x0 * math.exp(-dec) * MM), g(x0 * math.exp(-2 * dec) * MM)))

# P002 = plan V02-W2
out("[V02-P002] tops 12.0 mm and 3.0 mm, 4 cycles apart; Td=0.25 s; m=3 kg")
dec = math.log(12.0 / 3.0) / 4.0
z = zeta_from_delta(dec)
zs = zeta_by_search(dec)
wd = TWO_PI / 0.25
wn = wd / math.sqrt(1 - z * z)
m = 3.0
k = m * wn * wn
cc = 2 * math.sqrt(k * m)
c = z * cc
out("    delta=ln(4)/4=%s  z=%s (search %s)  short form %s" % (g(dec), g(z), g(zs), g(dec / TWO_PI)))
out("    wd=%s rad/s  wn=%s rad/s  k=%s N/m  cc=%s N.s/m  c=%s N.s/m  (c = 2 m z wn = %s)" % (g(wd), g(wn), g(k), g(cc), g(c), g(2 * m * z * wn)))
note("z from delta: closed inverse / bisection on the decrement formula", z, zs, 1.0, "P002")
note("c: z cc / 2 m z wn", c, 2 * m * z * wn, c, "P002")
ct = c_tops(m, k, c, 0.012, 0.0, 5, 1.05)
out("    back-check route C (released 12 mm at rest): 5th top (4 cycles on) %s mm; period over 4 cycles %s s" %
    (g(ct[4][1] * MM), g((ct[4][0] - ct[0][0]) / 4)))
note("back-check of a measured case: top ratio over the stated cycles (C)", ct[4][1] * MM, 3.0, 3.0, "P002")
note("back-check of a measured case: damped period (C)", (ct[4][0] - ct[0][0]) / 4, 0.25, 0.25, "P002")
ck(86, "=%.6f", dec); ck(86, "delta^2)=%.6f", z); ck(86, "delta/2pi=%.6f", dec / TWO_PI)
ck(87, "wd=%.5f", wd); ck(87, "wn=%.5f", wn); ck(87, "k=%.3f", k); ck(87, "c=%.4f", c); ck(87, "cc=%.3f", cc)
ck(88, "%.6f mm", ct[4][1] * MM); ck(88, "%.8f s", (ct[4][0] - ct[0][0]) / 4)
out("    steps: 2 pi=%s  4 pi^2 + delta^2=%s  sqrt=%s  1 - z^2=%s" % (g(TWO_PI), g(4 * math.pi ** 2 + dec ** 2), g(math.sqrt(4 * math.pi ** 2 + dec ** 2)), g(1 - z * z)))

# P003 new worked
m, k, c, x0 = 0.5, 1250.0, 2.5, 0.025
wn, cc, z, wd, td, dec = case_under("V02-P003", m, k, c, x0)
x4 = x0 * math.exp(-4 * dec)
bt = b_tops(m, k, c, x0, 0.0, 8)
out("    4th top after release (t=4 Td=%s s): x0 exp(-4 delta)=%s mm (route B search %s mm at %s s)" %
    (g(4 * td), g(x4 * MM), g(bt[4][1] * MM), g(bt[4][0])))
note("top height: x0 exp(-n delta) / route B search", x4, bt[4][1], x0, "P003 top 4")
n5 = math.log(5.0) / dec
out("    tops below one fifth (5 mm): ln 5/delta=%s -> %d whole cycles; short form ln 5/(2 pi z)=%s" % (g(n5), math.ceil(n5), g(math.log(5.0) / (TWO_PI * z))))
for n in (5, 6):
    out("    after %d cycles the top is %s of the first (%s mm); route B %s mm" % (n, g(math.exp(-n * dec)), g(x0 * math.exp(-n * dec) * MM), g(bt[n][1] * MM)))
    note("top height: x0 exp(-n delta) / route B search", x0 * math.exp(-n * dec), bt[n][1], x0, "P003 top %d" % n)
out("    slip: fixed mm decrease: first fall %s mm, so 20 mm in %s cycles" % (g((x0 - x0 * math.exp(-dec)) * MM), g(0.020 / (x0 - x0 * math.exp(-dec)))))

# P004 new worked: critical and over-damped
out("[V02-P004] m=8 kg k=800 N/m, released 30 mm at rest; dampers 160 and 400 N.s/m; then thrown at 0.9 m/s toward rest")
m, k, x0 = 8.0, 800.0, 0.030
wn, cc, _ = basics(m, k, 0.0)
out("    wn=%s rad/s  cc=%s N.s/m" % (g(wn), g(cc)))
for c in (160.0, 400.0):
    wn, cc, z = basics(m, k, c)
    line = "    c=%g: z=%s %s" % (c, g(z), regime(z))
    if c != cc:
        s1, s2 = roots(m, k, c)
        c1 = (0.0 - s2 * x0) / (s1 - s2)
        c2 = (s1 * x0 - 0.0) / (s1 - s2)
        line += "  roots %s, %s 1/s  C1=%s mm  C2=%s mm  sqrt(z^2-1)=%s" % (g(s1), g(s2), g(c1 * MM), g(c2 * MM), g(math.sqrt(z * z - 1)))
    out(line)
    for t in (0.2, 0.5):
        xa, va = resp_a(m, k, c, x0, 0.0, t)
        xb, _ = resp_b(m, k, c, x0, 0.0, t)
        xc, _ = c_state(m, k, c, x0, 0.0, t)
        note("displacement: route A / route B", xa, xb, x0, "P004 c=%g t=%g" % (c, t))
        note("displacement: route A / route C", xa, xc, x0, "P004 c=%g t=%g" % (c, t))
        out("        x(%g s)=%s mm (B %s, C %s)" % (t, g(xa * MM), g(xb * MM), g(xc * MM)))
    b = a_band(m, k, c, x0, 0.0, 0.0015)
    bc = c_band(m, k, c, x0, 0.0, 0.0015)
    note("band time: closed form + bisection / route C", b, bc, TWO_PI / wn, "P004 c=%g" % c)
    out("        last time 1.5 mm or more from rest: %s s (route C %s s)" % (g(b), g(bc)))
c, v0 = 160.0, -0.9
bb = v0 + wn * x0
tcr = x0 / -bb
tmn = (bb - wn * x0) / (wn * bb)
xmn = resp_a(m, k, c, x0, v0, tmn)[0]
ev = c_events(m, k, c, x0, v0, 0.3, 5e-5, lambda x, v: x, "any")
evv = c_events(m, k, c, x0, v0, 0.3, 5e-5, lambda x, v: v, "any")
out("    thrown: v0 + wn x0=%s m/s; crosses at t=x0/-(v0+wn x0)=%s s (route C %s s)" % (g(bb), g(tcr), g(ev[0][0])))
out("    furthest past the centre at t=(B - wn x0)/(wn B)=%s s (route C %s s): x=%s mm  exp(-wn t)=%s" % (g(tmn), g(evv[0][0]), g(xmn * MM), g(math.exp(-wn * tmn))))
note("critical crossing time: x0/-(v0+wn x0) / route C", tcr, ev[0][0], TWO_PI / wn, "P004")
note("critical furthest point: closed form / route C", tmn, evv[0][0], TWO_PI / wn, "P004")
out("    steps: (x0 + B t) at 0.2 s=%s mm, exp(-2)=%s; at 0.5 s %s mm, exp(-5)=%s" % (g((x0 + wn * x0 * 0.2) * MM), g(math.exp(-2)), g((x0 + wn * x0 * 0.5) * MM), g(math.exp(-5))))

# P005 = plan V02-P1
m, k, c, x0 = 10.0, 9000.0, 90.0, 0.010
wn, cc, z, wd, td, dec = case_under("V02-P005", m, k, c, x0)
n10 = math.log(10.0) / dec
out("    ln(10)/delta=%s -> %d whole cycles; after 3 cycles the top is %s of the first; after 2 cycles %s" %
    (g(n10), math.ceil(n10), g(math.exp(-3 * dec)), g(math.exp(-2 * dec))))
ct = c_tops(m, k, c, x0, 0.0, 4, 3 * td + 0.01)
out("    route C tops (released 10 mm): " + ", ".join(g(x * MM) for _, x in ct))
note("top height: x0 exp(-n delta) / route C", x0 * math.exp(-3 * dec), ct[3][1], x0, "P005 top 3")
ck(90, "wn=%.5f", wn); ck(90, "cc=%.4f", cc); ck(90, "z=%.5f", z); ck(90, "wd=%.6f", wd)
ck(90, "Td=%.6f", td); ck(90, "delta=%.6f", dec); ck(90, "peak ratio=%.5f", math.exp(dec))
ck(91, "delta=%.5f", n10); ck(91, "is %.5f of", math.exp(-3 * dec))

# P006 = plan V02-P3
out("[V02-P006] tops 9.0 mm and 2.0 mm, 3 cycles apart; m=1.2 kg, k=3000 N/m")
m, k = 1.2, 3000.0
dec = math.log(9.0 / 2.0) / 3.0
z = zeta_from_delta(dec)
wn, cc, _ = basics(m, k, 0.0)
c = z * cc
wd = wn * math.sqrt(1 - z * z)
td = TWO_PI / wd
out("    delta=%s  z=%s (search %s)  short form %s  wn=%s rad/s  cc=%s N.s/m  c=%s N.s/m  wd=%s rad/s  Td=%s s" %
    (g(dec), g(z), g(zeta_by_search(dec)), g(dec / TWO_PI), g(wn), g(cc), g(c), g(wd), g(td)))
note("z from delta: closed inverse / bisection on the decrement formula", z, zeta_by_search(dec), 1.0, "P006")
ct = c_tops(m, k, c, 0.009, 0.0, 4, 3 * td + 0.01)
out("    back-check route C (released 9 mm at rest): 4th top (3 cycles on) %s mm" % g(ct[3][1] * MM))
note("back-check of a measured case: top ratio over the stated cycles (C)", ct[3][1] * MM, 2.0, 2.0, "P006")
ck(97, "delta=%.6f", dec); ck(97, "z=%.6f", z); ck(97, "short form %.6f", dec / TWO_PI); ck(97, "wn=%.5f", wn)
ck(97, "cc=%.4f", cc); ck(97, "c=%.5f", c); ck(97, "wd=%.5f", wd); ck(97, "Td=%.6f", td); ck(98, "%.6f mm", ct[3][1] * MM)

# P007 = plan V02-P2
out("[V02-P007] m=2 kg k=50 N/m, pushed 50 mm and released at rest; dampers 8, 20, 52 N.s/m; band 2.5 mm")
m, k, x0 = 2.0, 50.0, 0.050
wn, cc, _ = basics(m, k, 0.0)
out("    wn=%s rad/s  cc=%s N.s/m" % (g(wn), g(cc)))
ck(92, "wn=%.5f", wn); ck(92, "cc=%.5f", cc)
for c, L in ((8.0, 95), (20.0, 93), (52.0, 94)):
    wn, cc, z = basics(m, k, c)
    line = "    c=%g: z=%s %s" % (c, g(z), regime(z))
    if z < 1.0:
        _, _, _, wd, td, dec = under_props(m, k, c)
        line += "  wd=%s rad/s  delta=%s" % (g(wd), g(dec))
        ck(L, "wd=%.5f", wd); ck(L, "delta=%.5f", dec)
    elif c != cc:
        s1, s2 = roots(m, k, c)
        line += "  roots %s, %s 1/s" % (g(s1), g(s2))
        ck(L, "roots %.5f", s1); ck(L, "and %.5f", s2)
    xa = resp_a(m, k, c, x0, 0.0, 0.5)[0]
    xb = resp_b(m, k, c, x0, 0.0, 0.5)[0]
    b = a_band(m, k, c, x0, 0.0, 0.0025)
    bc = c_band(m, k, c, x0, 0.0, 0.0025)
    note("displacement: route A / route B", xa, xb, x0, "P007 c=%g" % c)
    note("band time: closed form + bisection / route C", b, bc, TWO_PI / wn, "P007 c=%g" % c)
    out(line)
    out("        x(0.5 s)=%s mm (B %s)  last time 2.5 mm or more from rest %s s (route C %s s)" % (g(xa * MM), g(xb * MM), g(b), g(bc)))
    ck(L, "x(0.5 s)=%+.5f mm", xa * MM); ck(L, "rest: %.5f s", b)

# ---------------------------------------------------------------- 8. assessment items
header("8. ASSESSMENT ITEMS V02-P101 TO V02-P108 (answers and common slips)")
# P101
m, k, c = 6.0, 5400.0, 300.0
wn, cc, z, wd, td, dec = under_props(m, k, c)
out("[V02-P101] m=6 kg k=5400 N/m c=300 N.s/m: wn=%s cc=%s z=%s %s wd=%s rad/s Td=%s s" % (g(wn), g(cc), g(z), regime(z), g(wd), g(td)))
out("    slip cc = sqrt(k m) = %s -> z = %s (would read as over-damped)" % (g(math.sqrt(k * m)), g(c / math.sqrt(k * m))))
out("    slip wd = wn: Td = %s s" % g(TWO_PI / wn))
note("cc: 2 sqrt(k m) / 2 m wn", cc, 2 * m * wn, cc, "P101")
# P102
m, k = 0.4, 1000.0
wn, cc, _ = basics(m, k, 0.0)
c = cc / 2.0
_, _, z, wd, td, dec = under_props(m, k, c)
out("[V02-P102] m=0.4 kg k=1000 N/m: cc=%s N.s/m (2 m wn=%s); with c=cc/2=%s: z=%s wd=%s rad/s Td=%s s" % (g(cc), g(2 * m * wn), g(c), g(z), g(wd), g(td)))
out("    slip cc = sqrt(k m) = %s; slip 2 sqrt(k/m) = %s; slip Td = 2 pi/wn = %s s" % (g(math.sqrt(k * m)), g(2 * math.sqrt(k / m)), g(TWO_PI / wn)))
note("cc: 2 sqrt(k m) / 2 m wn", cc, 2 * m * wn, cc, "P102")
# P103
dec = math.log(15.0 / 4.0) / 5.0
z = zeta_from_delta(dec)
out("[V02-P103] tops 15.0 mm and 4.0 mm, 5 cycles apart: delta=%s z=%s (search %s) short form %s" % (g(dec), g(z), g(zeta_by_search(dec)), g(dec / TWO_PI)))
out("    slip: not divided by 5: delta=%s z=%s; slip log10: delta=%s z=%s" %
    (g(math.log(15 / 4.0)), g(zeta_from_delta(math.log(15 / 4.0))), g(math.log10(15 / 4.0) / 5), g(zeta_from_delta(math.log10(15 / 4.0) / 5))))
note("z from delta: closed inverse / bisection on the decrement formula", z, zeta_by_search(dec), 1.0, "P103")
m, k = 2.0, 2000.0
c103 = z * 2 * math.sqrt(k * m)
ct = c_tops(m, k, c103, 0.015, 0.0, 6, 5 * TWO_PI / math.sqrt(k / m) + 0.05)
out("    back-check route C with m=2 kg, k=2000 N/m, c=z cc=%s: 6th top %s mm" % (g(c103), g(ct[5][1] * MM)))
note("back-check of a measured case: top ratio over the stated cycles (C)", ct[5][1] * MM, 4.0, 4.0, "P103")
# P104
m, k = 2.0, 3200.0
dec = math.log(10.0 / 3.0)
z = zeta_from_delta(dec)
wn, cc, _ = basics(m, k, 0.0)
c = z * cc
zsf = dec / TWO_PI
out("[V02-P104] m=2 kg k=3200 N/m, successive tops 10.0 and 3.0 mm: delta=%s z=%s (search %s) wn=%s cc=%s c=%s N.s/m" %
    (g(dec), g(z), g(zeta_by_search(dec)), g(wn), g(cc), g(c)))
out("    slip short form: z=%s (%s %% high) c=%s; slip cc=sqrt(k m): c=%s" % (g(zsf), g((zsf - z) / z * 100), g(zsf * cc), g(z * math.sqrt(k * m))))
note("z from delta: closed inverse / bisection on the decrement formula", z, zeta_by_search(dec), 1.0, "P104")
ct = c_tops(m, k, c, 0.010, 0.0, 2, 0.3)
out("    back-check route C: 2nd top %s mm" % g(ct[1][1] * MM))
note("back-check of a measured case: top ratio over the stated cycles (C)", ct[1][1] * MM, 3.0, 3.0, "P104")
# P105
m, k, c, x0 = 5.0, 8000.0, 24.0, 0.018
wn, cc, z, wd, td, dec = under_props(m, k, c)
x3 = x0 * math.exp(-3 * dec)
bt = b_tops(m, k, c, x0, 0.0, 4)
out("[V02-P105] m=5 kg k=8000 N/m c=24 N.s/m, released 18 mm: wn=%s cc=%s z=%s wd=%s Td=%s delta=%s" % (g(wn), g(cc), g(z), g(wd), g(td), g(dec)))
out("    3rd top after release at 3 Td=%s s: %s mm (route B search %s mm at %s s)" % (g(3 * td), g(x3 * MM), g(bt[3][1] * MM), g(bt[3][0])))
note("top height: x0 exp(-n delta) / route B search", x3, bt[3][1], x0, "P105 top 3")
out("    slips: exp(-3 z) %s mm; 3 Tn=%s s; short form delta: %s mm; fixed mm decrease %s mm" %
    (g(x0 * math.exp(-3 * z) * MM), g(3 * TWO_PI / wn), g(x0 * math.exp(-3 * TWO_PI * z) * MM), g((x0 - 3 * (x0 - x0 * math.exp(-dec))) * MM)))
# P106
r = 0.8
dec = math.log(1.0 / r)
z = zeta_from_delta(dec)
n = math.log(20.0) / dec
out("[V02-P106] each top 0.80 of the one before: delta=%s z=%s (search %s); ln 20/delta=%s -> %d cycles" % (g(dec), g(z), g(zeta_by_search(dec)), g(n), math.ceil(n)))
out("    0.8^13=%s  0.8^14=%s; slip fixed fall of 0.2 of the first: %s cycles; slip 0.8^n<0.05 rounded down: 13" % (g(r ** 13), g(r ** 14), g(0.95 / 0.2)))
note("z from delta: closed inverse / bisection on the decrement formula", z, zeta_by_search(dec), 1.0, "P106")
# P107 traces
m, k, x0 = 2.5, 1000.0, 0.020
out("[V02-P107] preset rig released 20 mm; traces A (c=250), B (c=50), C (c=100) at 0.1 to 0.4 s (mm) and lowest value")
for lab, c in (("A", 250.0), ("B", 50.0), ("C", 100.0)):
    wn, cc, z = basics(m, k, c)
    vals = []
    for t in (0.1, 0.2, 0.3, 0.4):
        xa = resp_a(m, k, c, x0, 0.0, t)[0]
        xb = resp_b(m, k, c, x0, 0.0, t)[0]
        note("displacement: route A / route B", xa, xb, x0, "P107 %s t=%g" % (lab, t))
        vals.append(xa)
    lo = min((resp_a(m, k, c, x0, 0.0, i * 0.0005)[0], i * 0.0005) for i in range(4001))
    out("    %s c=%g z=%s %s: %s; lowest %s mm at %s s; band 1 mm %s s" %
        (lab, c, g(z), regime(z), ", ".join(g(v * MM) for v in vals), g(lo[0] * MM), g(lo[1]), g(a_band(m, k, c, x0, 0.0, 0.001))))
# P108
m, k, x0 = 4.0, 400.0, 0.040
wn, cc, _ = basics(m, k, 0.0)
out("[V02-P108] m=4 kg k=400 N/m, released 40 mm at rest; dampers 40 and 160 N.s/m; band 2 mm: wn=%s cc=%s" % (g(wn), g(cc)))
for c in (40.0, 160.0, 80.0):
    wn, cc, z = basics(m, k, c)
    b = a_band(m, k, c, x0, 0.0, 0.002)
    bc = c_band(m, k, c, x0, 0.0, 0.002)
    note("band time: closed form + bisection / route C", b, bc, TWO_PI / wn, "P108 c=%g" % c)
    extra = ""
    if z < 1.0:
        dd = TWO_PI * z / math.sqrt(1 - z * z)
        extra = "  first swing past the centre %s mm" % g(x0 * math.exp(-dd / 2) * MM)
    else:
        if c != cc:
            s1, s2 = roots(m, k, c)
            extra = "  roots %s, %s" % (g(s1), g(s2))
    out("    c=%g z=%s %s: last time 2 mm or more from rest %s s (route C %s s)%s" % (c, g(z), regime(z), g(b), g(bc), extra))

# ---------------------------------------------------------------- 9. sampling, scales, playback
header("9. SAMPLING, PLOT SCALES AND PLAYBACK (preset rig, released 20 mm)")
m, k, x0 = 2.5, 1000.0, 0.020
wn, cc, _ = basics(m, k, 0.0)
tn = TWO_PI / wn
axis = 5 * tn
nint = 200 * math.ceil(axis / tn - 1e-12)
out("    time axis 5 Tn = %s s; intervals N = 200 x ceil(axis/Tn) = %d; step %s s" % (g(axis), nint, g(axis / nint)))
for c in (10.0, 16.0, 70.0, 100.0, 200.0):
    h = axis / nint
    worst = 0.0
    for i in range(nint):
        ta, tb = i * h, (i + 1) * h
        xa_, xb_ = resp_a(m, k, c, x0, 0.0, ta)[0], resp_a(m, k, c, x0, 0.0, tb)[0]
        for j in range(1, 10):
            tt = ta + j * h / 10.0
            lin = xa_ + (xb_ - xa_) * j / 10.0
            worst = max(worst, abs(resp_a(m, k, c, x0, 0.0, tt)[0] - lin))
    out("    c=%g: largest straight-line (chord) error over the axis %s of x0" % (c, g(worst / x0)))
out("    chord bound for a cosine sampled 200 per period: 1 - cos(pi/200) = %s" % g(1 - math.cos(math.pi / 200)))
out("    fixed displacement scale: largest |x| 20 mm is 80 %% of the half-height -> half-height %s mm" % g(20.0 / 0.8))
out("    slow-motion factor 4: Td of c=10 lasts %s s on screen; the axis lasts %s s" % (g(4 * TWO_PI / under_props(m, k, 10.0)[3]), g(4 * axis)))

# ---------------------------------------------------------------- 10. starter check
header("10. STARTER HAND-CHECK V02-F0: m=1, k=100, c=10: stated z=.5, wd~8.660254, delta~3.627599")
m, k, c = 1.0, 100.0, 10.0
wn, cc, z, wd, td, dec = under_props(m, k, c)
ct = c_tops(m, k, c, 0.01, 0.0, 3, 2 * td + 0.05, h=2e-5)
per = (ct[2][0] - ct[0][0]) / 2
decc = math.log(ct[0][1] / ct[2][1]) / 2
out("    z=%s  wd=%s rad/s  delta=%s  Td=%s s" % (g(z), g(wd), g(dec), g(td)))
out("    route C (released 10 mm): wd from tops %s rad/s  delta from tops %s" % (g(TWO_PI / per), g(decc)))
note("damped period: 2 pi / wd / timed tops (C)", td, per, td, "starter")
note("decrement: 2 pi z / sqrt(1 - z^2) / measured on route C", dec, decc, dec, "starter")
ok = abs(z - 0.5) < 5e-13 and abs(wd - 8.660254) < 5e-7 and abs(dec - 3.627599) < 5e-7
out("    stated values equal the computed ones to the digits stated: %s" % ("CORRECT" if ok else "WRONG"))
ck(316, "z=%.12f", z); ck(316, "wd=%.9f", wd); ck(316, "delta=%.9f", dec)

# ---------------------------------------------------------------- 11. agreement with the chapter output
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

# ---------------------------------------------------------------- 13. query-domain ends (appended; earlier lines keep their numbers)
header("13. QUERY-DOMAIN ENDS")
m, k, c, x0, v0 = 2.5, 1000.0, 10.0, 0.020, 0.0
xa, va = resp_a(m, k, c, x0, v0, 60.0)
xb, vb = resp_b(m, k, c, x0, v0, 60.0)
out("    preset c=10 at t=60 s: x=%s m v=%s m/s (route B x=%s m v=%s m/s); curve through the tops there %s m" %
    (g(xa), g(va), g(xb), g(vb), g(x0 * math.exp(-under_props(m, k, c)[2] * 20.0 * 60.0))))
c = 0.01
wn, cc, z, wd, td, dec = under_props(m, k, c)
nlast = math.floor(math.log(20.0) / dec)
out("    preset c=0.01: z=%s delta=%s; last top 1 mm or more is top %d at t=%s s (> 60 s, so the band time is outside the query domain)" %
    (g(z), g(dec), nlast, g(nlast * td)))
xb60 = resp_b(m, k, c, x0, v0, 60.0)[0]
out("    preset c=0.01 at t=60 s: x=%s m (route B %s m)" % (g(resp_a(m, k, c, x0, v0, 60.0)[0]), g(xb60)))

# ---------------------------------------------------------------- 14. values used only in the lesson manuscript (appended)
header("14. VALUES USED ONLY IN THE LESSON MANUSCRIPT (draft/content.md): steps, falls and quick checks")
wn, cc, z, wd, td, dec = under_props(2.5, 1000.0, 10.0)
tops = [20.0 * math.exp(-n * dec) for n in range(4)]
out("    falls between successive tops of the 20 mm release (mm): %s" % ", ".join(g(tops[i] - tops[i + 1]) for i in range(3)))
out("    V02-P001 step 4: 2 pi x 0.2=%s; sqrt(1-0.2^2)=%s" % (g(TWO_PI * 0.2), g(math.sqrt(1 - 0.04))))
out("    V02-P003 step 2: 2 pi x 0.05=%s; 1-0.05^2=%s; ln 5=%s; one fifth of 25 mm=%s mm" % (g(TWO_PI * 0.05), g(1 - 0.0025), g(math.log(5.0)), g(25.0 / 5)))
out("    V02-P004 (c): x0 + B t at the furthest point=%s m; -(B) = %s m/s" % (g(0.030 - 0.6 * 0.150), g(0.6)))
out("    V02-P005: ln 10=%s;  V02-P006: ln 4.5=%s (the slip with the log not divided by 3)" % (g(math.log(10.0)), g(math.log(9.0 / 2.0))))
out("    V02-P106: ln 1.25=%s; ln 20=%s" % (g(math.log(1.25)), g(math.log(20.0))))
out("    concept check C3: cc with four times the mass = %s N.s/m" % g(2.0 * math.sqrt(1000.0 * 10.0)))

# ---------------------------------------------------------------- 15. closed forms added after the manuscript audit (appended)
header("15. ADDED AFTER THE MANUSCRIPT AUDIT: exact trough of P107 trace B, and the methods taught for band times")
m, k, c, x0 = 2.5, 1000.0, 50.0, 0.020
wn, cc, z, wd, td, dec = under_props(m, k, c)
trough = -x0 * math.exp(-math.pi * z / math.sqrt(1.0 - z * z))
note("trough: closed form / route B at pi/wd", trough, resp_b(m, k, c, x0, 0.0, math.pi / wd)[0], x0, "P107 B")
out("    [V02-P107] trace B first trough, closed form -x0 exp(-pi z/sqrt(1-z^2)): lowest %s mm at t=pi/wd=%s s (route B %s mm)" %
    (g(trough * MM), g(math.pi / wd), g(resp_b(m, k, c, x0, 0.0, math.pi / wd)[0] * MM)))
m, k, c, x0 = 4.0, 400.0, 40.0, 0.040
wn, cc, z, wd, td, dec = under_props(m, k, c)
out("    [V02-P108] P (c=40): first swing past the centre %s mm at %s s; next top %s mm at %s s; band 2 mm" %
    (g(x0 * math.exp(-dec / 2) * MM), g(td / 2), g(x0 * math.exp(-dec) * MM), g(td)))
wn = math.sqrt(k / m)
s1, s2 = -wn * (2.0 - math.sqrt(3.0)), -wn * (2.0 + math.sqrt(3.0))
c1 = -s2 * x0 / (s1 - s2)
out("    [V02-P108] Q (c=160): s1=%s 1/s s2=%s 1/s C1=%s mm; C1/band=%s; ln(C1/band)/|s1|=%s s" %
    (g(s1), g(s2), g(c1 * MM), g(c1 / 0.002), g(math.log(c1 / 0.002) / -s1)))
out("    [V02-P004] (a) solve (1+wn t) exp(-wn t) = band/x0 = %s by trial: t=0.4 gives %s; t=0.5 gives %s; t=0.47 gives %s; t=0.474 gives %s" %
    (g(0.0015 / 0.030), g(5.0 * math.exp(-4.0)), g(6.0 * math.exp(-5.0)), g(5.7 * math.exp(-4.7)), g(5.74 * math.exp(-4.74))))
s1 = -10.0 * (2.5 - math.sqrt(2.5 * 2.5 - 1.0))
s2 = -10.0 * (2.5 + math.sqrt(2.5 * 2.5 - 1.0))
c1 = -s2 * 0.030 / (s1 - s2)
out("    [V02-P004] (b) C1=%s mm; C1/band=%s; ln of it=%s; t=ln(C1/band)/|s1|=%s s" %
    (g(c1 * MM), g(c1 / 0.0015), g(math.log(c1 / 0.0015)), g(math.log(c1 / 0.0015) / -s1)))
m, k, x0 = 2.0, 50.0, 0.050
wn, cc, z, wd, td, dec = under_props(m, k, 8.0)
out("    [V02-P007] c=8: swings at each half period, mm: %s at %s s, %s at %s s, %s at %s s; band 2.5 mm" %
    (g(x0 * math.exp(-dec / 2) * MM), g(td / 2), g(x0 * math.exp(-dec) * MM), g(td), g(x0 * math.exp(-1.5 * dec) * MM), g(1.5 * td)))
out("    [V02-P007] c=20: (1+wn t) exp(-wn t)=0.05 at wn t=4.744 gives %s, so t=4.744/5=%s s" % (g(5.744 * math.exp(-4.744)), g(4.744 / 5.0)))
s1, s2 = -5.0 * (2.6 - 2.4), -5.0 * (2.6 + 2.4)
c1 = -s2 * x0 / (s1 - s2)
out("    [V02-P007] c=52: C1=%s mm; C1/band=%s; t=ln(C1/band)/|s1|=%s s" % (g(c1 * MM), g(c1 / 0.0025), g(math.log(c1 / 0.0025) / -s1)))
