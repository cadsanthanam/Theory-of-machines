#!/usr/bin/env python3
"""D03 Flywheel sizing and speed: independent reference numbers.

DRAFT. Written for the topic specification topics/D03-flywheel-sizing-speed/SSOT.md
(revision 0.3). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts or from any other topic's script (D01 and D02
included); it reads one chapter output file only to check that the values the
specification cites from it print the same digits here.

Run:   py -3.11 -B d03_reference.py            (prints the report)
       py -3.11 -B d03_reference.py --write    (also writes d03_reference_output.txt)
       py -3.11 -B d03_reference.py --check    (fails unless the file on disk is identical)
       py -3.11 -B d03_reference.py --fixtures (also writes ../draft/fixtures.json, each value
                                                with the number of the line that prints it)

Convention D-xy-ccw-v1: crank angle theta counter-clockwise from the extended stop;
torques counter-clockwise positive; stored energy E(theta) = integral of (T - T_L) from 0,
in J; flywheel inertia I in kg m2; speeds in rad/s (rev/min shown).

Routes, written separately here:
  A  closed forms: the midpoint identity dE = I w_mid^2 C_s, the energy balance
     w(theta) = sqrt(w_ref^2 + 2 (E(theta) - E(theta_ref)) / I), roots of w^2 = 0 by bisection,
     the cycle time as Simpson's rule of dtheta / w;
  B  numbers that do not use route A: bisection of the speed band on the definition of the
     midpoint, fourth-order Runge-Kutta time stepping of I dw/dt = T - T_L, Runge-Kutta in
     angle for the engine with a moving mass, a force balance on half a rim by quadrature.

Sections 27 to 33 (audit repair of 0.3) are appended after section 26.

Sections 15 to 26 (revision 0.3) are appended after section 14, so the earlier line numbers do not
move. They take the list of breakpoints that D02 revision 0.3 declares (built here again), integrate
dtheta / w piece by piece between them by a Gauss rule on parts that halve towards both ends, walk them to find a stall, and give the
two helpers asked of D03 (the speed after a given energy, the time from the reference angle).
"""

import json
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d03_reference_output.txt")
CHAPTER_OUT = os.path.normpath(os.path.join(
    HERE, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_reference_output.txt"))
FIXFILE = os.path.normpath(os.path.join(HERE, "..", "draft", "fixtures.json"))
TWO_PI = 2.0 * math.pi
DEG = math.pi / 180.0
RPM = TWO_PI / 60.0

OUT, WORST, CITES, KNOWN, FAILS = [], {}, [], [], []
KEPT = {}           # name -> (value, number of the line that printed it), for --fixtures


def emit(text=""):
    OUT.append(text)


def header(title):
    emit("")
    emit("=" * 96)
    emit(title)
    emit("=" * 96)


def full(v):
    return f"{(v if v != 0 else 0.0):+.15g}"


def line(label, value, unit=""):
    text = value if isinstance(value, str) else full(value)
    emit(f"  {label:<59}{text}{(' ' + unit) if unit else ''}")


def agree(qty, routes, a, b, scale, tol):
    rel = abs(a - b) / scale if scale > 0 else abs(a - b)
    ok = rel <= tol
    emit(f"  check {qty} ({routes}): A {full(a)}  B {full(b)}  rel {rel:.1e}  tol {tol:.0e}  "
         f"{'same' if ok else 'DIFFERENT'}")
    prev = WORST.get(qty)
    if prev is None or rel > prev[0]:
        WORST[qty] = (rel, tol)
    if not ok:
        FAILS.append(qty)
    return ok


# ---------------------------------------------------------------- numerics, written here

def bisect(f, lo, hi, iters=200):
    flo = f(lo)
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        if mid == lo or mid == hi:
            break
        fm = f(mid)
        if fm == 0.0:
            return mid
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def golden_max(f, lo, hi, iters=200):
    g = (math.sqrt(5.0) - 1.0) / 2.0
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    fc, fd = f(c), f(d)
    for _ in range(iters):
        if hi - lo < 1e-15:
            break
        if fc > fd:
            hi, d, fd = d, c, fc
            c = hi - g * (hi - lo)
            fc = f(c)
        else:
            lo, c, fc = c, d, fd
            d = lo + g * (hi - lo)
            fd = f(d)
    t = 0.5 * (lo + hi)
    return t, f(t)


def search_max(f, lo, hi, n):
    best_i, best = 0, -math.inf
    for i in range(n + 1):
        v = f(lo + (hi - lo) * i / n)
        if v > best:
            best_i, best = i, v
    h = (hi - lo) / n
    a, b = max(lo, lo + (best_i - 1) * h), min(hi, lo + (best_i + 1) * h)
    t, v = golden_max(f, a, b)
    return (lo + best_i * h, best) if best > v else (t, v)


def simpson(f, a, b, n):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3.0


# ---------------------------------------------------------------- energy curves (inputs from D02's kind)

class Harm:
    """Net torque T - T_L = sum (c cos k t + s sin k t) over one turn; E(t) in closed form."""

    def __init__(self, terms):
        self.terms = terms
        self.span = TWO_PI
        self.corners = []

    def net(self, t):
        return sum(c * math.cos(k * t) + s * math.sin(k * t) for k, c, s in self.terms)

    def E(self, t):
        return sum((c / k) * math.sin(k * t) + (s / k) * (1.0 - math.cos(k * t)) for k, c, s in self.terms)


class Poly:
    """Net torque on straight lines through (angle, torque), measured from the mean, with E exact."""

    def __init__(self, verts_deg):
        v = [(a * DEG, y) for a, y in verts_deg]
        self.span = v[-1][0]
        work = sum(0.5 * (y0 + y1) * (a1 - a0) for (a0, y0), (a1, y1) in zip(v, v[1:]))
        self.mean = work / self.span
        self.work = work
        self.v = [(a, y - self.mean) for a, y in v]
        self.corners = [a for a, _ in v]

    def net(self, t):
        for (a0, y0), (a1, y1) in zip(self.v, self.v[1:]):
            if a0 <= t <= a1 and a1 > a0:
                return y0 + (y1 - y0) * (t - a0) / (a1 - a0)
        return self.v[-1][1]

    def E(self, t):
        acc = 0.0
        for (a0, y0), (a1, y1) in zip(self.v, self.v[1:]):
            if t >= a1:
                acc += 0.5 * (y0 + y1) * (a1 - a0)
            else:
                u = t - a0
                acc += y0 * u + 0.5 * (y1 - y0) / (a1 - a0) * u * u
                break
        return acc


def extremes(curve, n=3600):
    """Route A: E at the start and at each sign change of the net torque (bisection)."""
    pts = [0.0]
    prev_t, prev = 0.0, curve.net(0.0)
    for i in range(1, n + 1):
        t = curve.span * i / n
        v = curve.net(t)
        if prev != 0.0 and v != 0.0 and (v > 0) != (prev > 0):
            pts.append(bisect(curve.net, prev_t, t))
        prev_t, prev = t, v
    vals = [curve.E(t) for t in pts]
    hi, lo = max(vals), min(vals)
    tie = 1e-9 * max(hi - lo, 1.0)
    imax = next(i for i, v in enumerate(vals) if v >= hi - tie)
    imin = next(i for i, v in enumerate(vals) if v <= lo + tie)
    return (pts[imax], vals[imax]), (pts[imin], vals[imin])


def extremes_B(curve, n=36000):
    """Route B: direct search of E for its extremes, no crossings."""
    tx, vx = search_max(curve.E, 0.0, curve.span, n)
    tn, vn = search_max(lambda t: -curve.E(t), 0.0, curve.span, n)
    return (tx, vx), (tn, -vn)


def fluct(curve, label):
    (tA, eA), (tB, eB) = extremes(curve)
    (tA2, eA2), (tB2, eB2) = extremes_B(curve)
    dE = eA - eB
    agree(f"fluctuation of energy, {label}", "crossings / direct search", dE, eA2 - eB2, max(dE, 1.0), 1e-12)
    return dE, (tA, eA), (tB, eB)


# ---------------------------------------------------------------- D03 relations

def band_mid(dE, I, wm):
    """Route A: the midpoint identity. Returns (C_s, w_min, w_max) or None if no running speed."""
    C = dE / (I * wm * wm)
    if C >= 2.0:
        return C, None, None
    return C, wm * (1.0 - C / 2.0), wm * (1.0 + C / 2.0)


def band_mid_B(dE, I, wm):
    """Route B: find w_min by bisection so that the midpoint of w_min and the energy-balance w_max is wm."""
    f = lambda w: 0.5 * (w + math.sqrt(w * w + 2.0 * dE / I)) - wm
    if f(0.0) >= 0.0:
        return None
    w = bisect(f, 0.0, wm)
    return w, math.sqrt(w * w + 2.0 * dE / I)


def w_exact(curve, I, th_ref, w_ref):
    Er = curve.E(th_ref)
    return lambda t: math.sqrt(max(0.0, w_ref * w_ref + 2.0 * (curve.E(t) - Er) / I))


def rk4(curve, I, th0, w0, dt, th_end, wref=None):
    """Route B: time stepping of I dw/dt = net(theta), dtheta/dt = w.
    Returns dict with t_end (cubic Hermite at th_end), w at the end, sampled max/min, largest
    |w - wref(theta)| at the nodes, or the stall angle and time if w reaches zero first."""
    acc = lambda th: curve.net(th % curve.span) / I
    t, th, w = 0.0, th0, w0
    wmax, wmin, err = w, w, 0.0
    while True:
        a0 = acc(th)
        k1t, k1w = w, a0
        k2t, k2w = w + 0.5 * dt * k1w, acc(th + 0.5 * dt * k1t)
        k3t, k3w = w + 0.5 * dt * k2w, acc(th + 0.5 * dt * k2t)
        k4t, k4w = w + dt * k3w, acc(th + dt * k3t)
        th1 = th + dt * (k1t + 2 * k2t + 2 * k3t + k4t) / 6.0
        w1 = w + dt * (k1w + 2 * k2w + 2 * k3w + k4w) / 6.0
        a1 = acc(th1)

        def herm(s, p0, p1, d0, d1):
            h00, h10 = 2 * s ** 3 - 3 * s ** 2 + 1, s ** 3 - 2 * s ** 2 + s
            h01, h11 = -2 * s ** 3 + 3 * s ** 2, s ** 3 - s ** 2
            return h00 * p0 + h10 * dt * d0 + h01 * p1 + h11 * dt * d1
        if w1 <= 0.0:
            s = bisect(lambda s: herm(s, w, w1, a0, a1), 0.0, 1.0)
            ths = herm(s, th, th1, w, w1)
            return dict(stall=True, th=ths, t=t + s * dt)
        if th1 >= th_end:
            s = bisect(lambda s: herm(s, th, th1, w, w1) - th_end, 0.0, 1.0)
            we = herm(s, w, w1, a0, a1)
            return dict(stall=False, t=t + s * dt, w_end=we, wmax=max(wmax, we), wmin=min(wmin, we), err=err)
        t, th, w = t + dt, th1, w1
        wmax, wmin = max(wmax, w), min(wmin, w)
        if wref is not None:
            err = max(err, abs(w - wref(th % curve.span)))


def cycle_time(curve, wfun, n=20000):
    return simpson(lambda t: 1.0 / wfun(t), 0.0, curve.span, n)


def stall_angle(curve, I, th_ref, w_ref):
    """Route A: first angle after th_ref where w^2 = w_ref^2 + 2 (E - E_ref) / I reaches zero."""
    Er = curve.E(th_ref)
    g = lambda t: w_ref * w_ref + 2.0 * (curve.E(t % curve.span) - Er) / I
    n = 36000
    prev = th_ref
    for i in range(1, n + 1):
        t = th_ref + curve.span * i / n
        if g(t) <= 0.0:
            return bisect(g, prev, t)
        prev = t
    return None


# ---------------------------------------------------------------- the engine rig, written again here

R_, L_, M_, F_ = 0.04, 0.14, 0.8, 1200.0


def xpos(t):
    return R_ * math.cos(t) + math.sqrt(L_ * L_ - (R_ * math.sin(t)) ** 2)


def xd(t):
    s, c = math.sin(t), math.cos(t)
    S = math.sqrt(L_ * L_ - R_ * R_ * s * s)
    return -R_ * s - R_ * R_ * s * c / S


def xdd(t):
    s, c = math.sin(t), math.cos(t)
    S = math.sqrt(L_ * L_ - R_ * R_ * s * s)
    return -R_ * c - R_ * R_ * (c * c - s * s) / S - R_ ** 4 * s * s * c * c / S ** 3


def gas_work(t):
    """Gas load driving on both strokes: F times the piston's travel in the direction of the force."""
    x0, xp = xpos(0.0), xpos(math.pi)
    t = t % TWO_PI if t != TWO_PI else TWO_PI
    if t <= math.pi:
        return F_ * (x0 - xpos(t))
    return F_ * (x0 - xp) + F_ * (xpos(t) - xp)


def gas_torque(t):
    t = t % TWO_PI
    return -F_ * xd(t) if t <= math.pi else F_ * xd(t)


# ---------------------------------------------------------------- revision 0.3: breakpoints, times, helpers

def keep(key, value):
    """Remember a value and the number of the output line just emitted (read by --fixtures)."""
    KEPT[key] = (value, len(OUT))


def wrap_E(curve, t):
    """Stored energy at any angle: the cycle repeats."""
    return curve.E(t - curve.span * math.floor(t / curve.span))


def wrap_net(curve, t):
    return curve.net(t - curve.span * math.floor(t / curve.span))


def breakpoints(curve, n=3600):
    """0, the cycle angle, every corner and every sign change of the net torque (the list D02 2.4.14 names)."""
    pts = [0.0, curve.span] + list(curve.corners)
    prev_t, prev = 0.0, 0.0
    for i in range(n + 1):
        t = curve.span * i / n
        v = curve.net(t)
        if v == 0.0:
            continue
        if prev != 0.0 and (v > 0) != (prev > 0):
            pts.append(bisect(curve.net, prev_t, t))
        prev_t, prev = t, v
    pts.sort()
    out = [pts[0]]
    for p in pts[1:]:
        if p - out[-1] > 1e-9:
            out.append(p)
    return out


def forward_points(curve, bps, a, b):
    """a, every breakpoint strictly between a and b in any turn, then b."""
    pts = [a]
    for k in range(math.floor(a / curve.span), math.floor(b / curve.span) + 1):
        for p in bps[:-1]:
            q = p + k * curve.span
            if a + 1e-9 < q < b - 1e-9:
                pts.append(q)
    return sorted(pts) + [b]


def gauss_rule(n=10):
    """Nodes and weights of the n-point Gauss-Legendre rule on [-1, 1], by Newton's method on P_n."""
    out = []
    for i in range(1, n + 1):
        x = math.cos(math.pi * (i - 0.25) / (n + 0.5))
        for _ in range(100):
            p0, p1 = 1.0, x
            for k in range(2, n + 1):
                p0, p1 = p1, ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
            dp = n * (x * p1 - p0) / (x * x - 1.0)
            step = p1 / dp
            x -= step
            if abs(step) < 1e-16:
                break
        out.append((x, 2.0 / ((1.0 - x * x) * dp * dp)))
    return out


GAUSS = gauss_rule()


def graded(f, a, b, levels=20):
    """Integral on [a, b] by the Gauss rule on parts that halve towards both ends. Every near-flat spot of
    the speed (a low of E) is a breakpoint, so it sits at an end of a piece, where the parts are smallest."""
    half = 0.5 * (b - a)
    cuts = [a] + [a + half * 0.5 ** k for k in range(levels, -1, -1)]
    cuts += [b - half * 0.5 ** k for k in range(1, levels + 1)] + [b]
    total = 0.0
    for x0, x1 in zip(cuts, cuts[1:]):
        m, h = 0.5 * (x0 + x1), 0.5 * (x1 - x0)
        total += h * sum(wt * f(m + h * x) for x, wt in GAUSS)
    return total


def speed_from(curve, I, th_ref, w_ref):
    Er = wrap_E(curve, th_ref)
    return lambda t: math.sqrt(max(0.0, w_ref * w_ref + 2.0 * (wrap_E(curve, t) - Er) / I))


def time_between(curve, bps, w, a, b):
    """Route A: the integral of dtheta / w, piece by piece between breakpoints."""
    pts = forward_points(curve, bps, a, b)
    return sum(graded(lambda t: 1.0 / w(t), p, q) for p, q in zip(pts, pts[1:]) if q > p)


def time_from_ref(curve, bps, w, th0, th):
    """D03Query.timeFromRefS: forward from the reference angle th0 to the angle th."""
    if not 0.0 <= th <= curve.span:
        th = th - curve.span * math.floor(th / curve.span)
    d = th - th0
    if d < 0.0:
        d += curve.span
    return time_between(curve, bps, w, th0, th0 + d) if d > 0.0 else 0.0


def stall_walk(curve, bps, I, th_ref, w_ref):
    """Route A of revision 0.3: E is monotonic between breakpoints, so only the breakpoints ahead need testing."""
    Er = wrap_E(curve, th_ref)
    g = lambda t: w_ref * w_ref + 2.0 * (wrap_E(curve, t) - Er) / I
    tol = 1e-11 * w_ref * w_ref
    pts = forward_points(curve, bps, th_ref, th_ref + curve.span)
    prev = pts[0]
    for q in pts[1:]:
        if g(q) <= tol:
            return bisect(g, prev, q) if g(q) < -tol else q
        prev = q
    return None


def time_to_stall(curve, bps, I, th_ref, w_ref, th_s):
    """Time from th_ref to the stall angle. None when it has no finite value (the speed only creeps to zero).
    The last piece uses theta = th_s - u^2, which removes the square-root singularity."""
    q = wrap_net(curve, th_s - 1e-9)
    if abs(q) < 1e-5:
        return None
    w = speed_from(curve, I, th_ref, w_ref)
    pts = forward_points(curve, bps, th_ref, th_s)
    t = sum(graded(lambda x: 1.0 / w(x), a, b) for a, b in zip(pts[:-2], pts[1:-1]))
    Es = wrap_E(curve, th_s)

    def f(u):
        if u < 1e-4:
            return 2.0 / math.sqrt(-2.0 * q / I)
        return 2.0 * u / math.sqrt(2.0 * (wrap_E(curve, th_s - u * u) - Es) / I)
    return t + graded(f, 0.0, math.sqrt(th_s - pts[-2]))


def speed_after(w1, given_J, I):
    """The helper speedAfter: the speed once the flywheel has given this energy, or None (it stops)."""
    if given_J >= 0.5 * I * w1 * w1 * (1.0 - 1e-12):
        return None
    return math.sqrt(w1 * w1 - 2.0 * given_J / I)


class Pulse:
    """A steady motor torque Tm against a rectangular load Tp over the first share f of the cycle (the shape of
    a press stroke; D02's straight-line curve with two jumps)."""

    def __init__(self, span, Tm, Tp, share):
        self.span, self.Tm, self.Tp, self.a = span, Tm, Tp, share * span
        self.corners = [0.0, self.a, span]

    def net(self, t):
        return self.Tm - self.Tp if t < self.a else self.Tm

    def E(self, t):
        if t <= self.a:
            return (self.Tm - self.Tp) * t
        return (self.Tm - self.Tp) * self.a + self.Tm * (t - self.a)


def refusal(I=None, w=None, coefficient=None, angle=None, span=TWO_PI):
    codes = []
    if I is not None and not 1e-4 <= I <= 1e5:
        codes.append("D03.inertia-out-of-range")
    if w is not None and not 0.1 <= w <= 2000.0:
        codes.append("D03.speed-out-of-range")
    if coefficient is not None and not 0.0 < coefficient < 2.0:
        codes.append("D03.fluctuation-out-of-range")
    if angle is not None and not 0.0 <= angle < span:
        codes.append("D03.angle-out-of-range")
    return codes


def deg_list(xs):
    return ", ".join(f"{x / DEG:.4f}" for x in xs)


def revision_03():
    before = set(WORST)
    pre = Harm([(2, 0.0, 400.0), (4, -150.0, 0.0)])
    F2c = Harm([(3, 0.0, 450.0), (1, 0.0, -180.0)])
    F3c = Poly([(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)])
    F12c = Harm([(1, 200.0, 0.0), (2, 0.0, 300.0)])
    F13c = Harm([(1, 0.0, 250.0), (2, -100.0, 0.0)])
    bp, b2, b3 = breakpoints(pre), breakpoints(F2c), breakpoints(F3c)
    (tH, eH), (tL, eL) = extremes(pre)
    dE = eH - eL
    wm = 300 * RPM

    # ------------------------------------------------------------ 15 straight lines
    header("15. D03-F21, cycle time on a straight-line curve: D02-F3 at 240 rev/min, nodes at D02's breakpoints")
    (h3, e3h), (l3, e3l) = extremes(F3c)
    dE3 = e3h - e3l
    w = 240 * RPM
    line("breakpoints of D02-F3, deg", deg_list(b3))
    keep("F21.breakpoints", list(b3))
    for tag, I in (("sized (3 % in total)", dE3 / (w * w * 0.03)), ("light (coefficient 0.4)", dE3 / (w * w * 0.4))):
        C, a, b = band_mid(dE3, I, w)
        wf = speed_from(F3c, I, l3, a)
        TA = time_between(F3c, b3, wf, 0.0, TWO_PI)
        r = rk4(F3c, I, 0.0, wf(0.0), 2e-5, TWO_PI)
        key = "F21." + tag.split()[0]
        agree(f"cycle time on straight lines, {tag.split()[0]}", "pieces between breakpoints / time stepping 2e-5 s",
              TA, r["t"], TA, 1e-8)
        emit(f"  {tag}")
        line("inertia", I, "kg m2")
        keep(key + ".I", I)
        line("speed band", f"{a:.6f} to {b:.6f} rad/s")
        keep(key + ".wmin", a)
        keep(key + ".wmax", b)
        line("cycle time, pieces between breakpoints", TA, "s")
        keep(key + ".tc", TA)
        line("time-mean speed", TWO_PI / TA, "rad/s")
        keep(key + ".tmean", TWO_PI / TA)
        for n in (1000, 20000):
            TU = simpson(lambda t: 1.0 / wf(t), 0.0, TWO_PI, n)
            line(f"uniform Simpson ignoring corners, {n} cells, rel. error", f"{abs(TU - TA) / TA:.1e}")

    # ------------------------------------------------------------ 16 pulse
    header("16. D03-F22, a press stroke as a straight-line curve with jumps: motor 24 N m, load 400 N m on 6 % of 3240 deg")
    pl = Pulse(18.0 * math.pi, 24.0, 400.0, 0.06)
    bpl = breakpoints(pl)
    dEp = (pl.Tp - pl.Tm) * pl.a
    wp = 270 * RPM
    Ip = dEp / (wp * wp * 0.1)
    C, a, b = band_mid(dEp, Ip, wp)
    wf = speed_from(pl, Ip, 0.0, b)
    TA = time_between(pl, bpl, wf, 0.0, pl.span)
    TB = 2.0 * pl.a / (b + a) + 2.0 * (pl.span - pl.a) / (a + b)
    punch = time_between(pl, bpl, wf, 0.0, pl.a)
    agree("cycle time of the press stroke", "pieces between breakpoints / constant-acceleration closed form", TA, TB, TB, 1e-9)
    agree("punch time of the press stroke", "pieces between breakpoints / constant-acceleration closed form",
          punch, 2.0 * pl.a / (a + b), punch, 1e-9)
    line("breakpoints, deg", deg_list(bpl))
    line("fluctuation of energy", dEp, "J")
    keep("F22.dE", dEp)
    line("inertia for 10 % in total at 270 rev/min", Ip, "kg m2")
    keep("F22.I", Ip)
    line("speed band", f"{a:.6f} to {b:.6f} rad/s")
    keep("F22.wmin", a)
    keep("F22.wmax", b)
    line("cycle time", TA, "s")
    keep("F22.tc", TA)
    line("time from the start to the end of the punch", punch, "s")
    keep("F22.punch", punch)
    for n in (1002, 20002):
        TU = simpson(lambda t: 1.0 / wf(t), 0.0, pl.span, n)
        line(f"uniform Simpson ignoring corners, {n} cells, rel. error", f"{abs(TU - TA) / TA:.1e}")
    Is = 0.15 * Ip
    ws = stall_walk(pl, bpl, Is, 0.0, wp)
    ts = time_to_stall(pl, bpl, Is, 0.0, wp, ws)
    agree("stall angle of the press stroke", "breakpoint walk / w^2 linear in theta", ws, 0.5 * Is * wp * wp / (pl.Tp - pl.Tm),
          1.0, 1e-9)
    agree("stall time of the press stroke", "substitution at the stall / I w / net torque", ts, Is * wp / (pl.Tp - pl.Tm),
          ts, 1e-8)
    line("flywheel of 0.15 of it, 270 rev/min at 0 deg: inertia", Is, "kg m2")
    keep("F22.Is", Is)
    line("  smallest inertia that gets through", 2.0 * dEp / (wp * wp), "kg m2")
    keep("F22.Imin", 2.0 * dEp / (wp * wp))
    line("  stall angle", ws / DEG, "deg")
    keep("F22.stall", ws)
    line("  time from 0 deg to the stall", ts, "s")
    keep("F22.stallTime", ts)

    # ------------------------------------------------------------ 17 time from the reference angle
    header("17. D03-F23, timeFromRefS: the time from the reference angle to a queried angle")
    for tag, I in (("F2a", dE / (wm * wm * 0.02)), ("F2b", dE / (wm * wm * 0.4))):
        C, a, b = band_mid(dE, I, wm)
        wf = speed_from(pre, I, tL, a)
        emit(f"  {tag}: midpoint statement, reference angle 0 deg; speed at 0 deg {wf(0.0):.6f} rad/s")
        keep(f"F23.{tag}.w0", wf(0.0))
        for d in (90, 180, 360):
            t = time_from_ref(pre, bp, wf, 0.0, d * DEG)
            r = rk4(pre, I, 0.0, wf(0.0), 2e-5, d * DEG)
            agree(f"time from the reference, {tag}", "pieces between breakpoints / time stepping 2e-5 s", t, r["t"], t, 1e-8)
            line(f"  time to {d} deg", t, "s")
            keep(f"F23.{tag}.{d}", t)
    I3 = dE / (wm * wm * 0.4)
    wf = speed_from(pre, I3, 0.0, wm)
    t = time_from_ref(pre, bp, wf, 0.0, 180 * DEG)
    r = rk4(pre, I3, 0.0, wm, 2e-5, 180 * DEG)
    agree("time from the reference, F3", "pieces between breakpoints / time stepping 2e-5 s", t, r["t"], t, 1e-8)
    line("F3 (31.415927 rad/s at 0 deg), time to 180 deg", t, "s")
    keep("F23.F3.180", t)
    w4 = 60 * RPM
    Imin4 = 2.0 * dE / (w4 * w4)
    I4 = 0.8 * Imin4
    st = stall_walk(pre, bp, I4, tH, w4)
    ts = time_to_stall(pre, bp, I4, tH, w4, st)
    r = rk4(pre, I4, tH, w4, 2e-5, tH + TWO_PI)
    agree("time to the stall, F4", "substitution at the stall / time stepping 2e-5 s", ts, r["t"], ts, 1e-7)
    line("F4, time from the fastest point to the stall angle", ts, "s")
    keep("F23.F4.stallTime", ts)
    wf = speed_from(pre, I4, tH, w4)
    t = time_from_ref(pre, bp, wf, tH, 120 * DEG)
    r = rk4(pre, I4, tH, w4, 2e-5, 120 * DEG)
    agree("time from the reference, F4", "pieces between breakpoints / time stepping 2e-5 s", t, r["t"], t, 1e-8)
    line("F4, time from the fastest point to 120 deg", t, "s")
    keep("F23.F4.120", t)
    w4b = 90 * RPM
    wf = speed_from(pre, 12.0, tH, w4b)
    t = time_from_ref(pre, bp, wf, tH, 0.0)
    r = rk4(pre, 12.0, tH, w4b, 2e-5, TWO_PI)
    agree("time from the reference, wrapped", "pieces between breakpoints / time stepping 2e-5 s", t, r["t"], t, 1e-8)
    line("90 rev/min at 81.116 deg, I 12: on to 0 deg, next turn", t, "s")
    keep("F23.wrap", t)

    # ------------------------------------------------------------ 18 stall by breakpoints
    header("18. D03-F25, the stall angle by walking the breakpoints, and a flywheel exactly at the limit")
    for tag, curve, bps, I, th, w in (("F4", pre, bp, I4, tH, w4), ("F4b", pre, bp, 8.0, tH, w4b),
                                      ("F12", F2c, b2, 6.0, extremes(F2c)[0][0], 100 * RPM),
                                      ("F19", F3c, b3, 10.0, extremes(F3c)[0][0], 120 * RPM)):
        a1 = stall_walk(curve, bps, I, th, w)
        a0 = stall_angle(curve, I, th, w)
        agree(f"stall angle, breakpoint walk, {tag}", "breakpoint walk / 36000-cell scan", a1, a0, 1.0, 1e-9)
        line(f"{tag}: stall angle", a1 / DEG, "deg")
    a1 = stall_walk(pre, bp, Imin4, tH, w4)
    a0 = stall_angle(pre, Imin4, tH, w4)
    line("exactly at the limit (60 rev/min at 81.116 deg): inertia", Imin4, "kg m2")
    keep("F25.I", Imin4)
    line("  stall angle by the breakpoint walk (the lowest point)", a1 / DEG, "deg")
    keep("F25.stall", a1)
    line("  stall angle by the 36000-cell scan", "none found" if a0 is None else f"{a0 / DEG:.4f} deg")
    line("  net torque there (zero, so no finite time)", f"{wrap_net(pre, a1 - 1e-9):.1e} N m")
    line("  time to the stall", "no finite value (singular)" if time_to_stall(pre, bp, Imin4, tH, w4, a1) is None else "finite")

    # ------------------------------------------------------------ 19 near the limit
    header("19. Close to the limit: fixed 20000-cell Simpson against graded pieces and time stepping")
    I = 1.001 * Imin4
    wf = speed_from(pre, I, tH, w4)
    for tag, I, th0, w0, wf in (("speed at an angle, I = 1.001 of the smallest", I, tH, w4, wf),
                                ("midpoint 300 rev/min, coefficient 1.999", dE / (wm * wm * 1.999), tL,
                                 wm * (1.0 - 1.999 / 2.0),
                                 speed_from(pre, dE / (wm * wm * 1.999), tL, wm * (1.0 - 1.999 / 2.0)))):
        TA = time_between(pre, bp, wf, th0, th0 + TWO_PI)
        TF = simpson(lambda t: 1.0 / wf(t), th0, th0 + TWO_PI, 20000)
        r = rk4(pre, I, th0, w0, 2e-6, th0 + TWO_PI)
        key = tag.split()[0]
        agree(f"cycle time close to the limit, {key}", "graded pieces / time stepping 2e-6 s", TA, r["t"], TA, 1e-6)
        emit(f"  {tag}")
        line("lowest speed", w0 if key == "midpoint" else math.sqrt(w4 * w4 - 2.0 * dE / I), "rad/s")
        line("cycle time, graded pieces", TA, "s")
        line("fixed 20000 cells, rel. error", f"{abs(TF - TA) / TA:.1e}")

    # ------------------------------------------------------------ 20 time-mean above the midpoint
    header("20. D03-F26, the time-mean speed can lie above the midpoint: T - T_L = -400 sin t + 200 sin 2t N m")
    ce = Harm([(1, 0.0, -400.0), (2, 0.0, 200.0)])
    dEc, (hc, ehc), (lc, elc) = fluct(ce, "counterexample")
    bpc = breakpoints(ce)
    I = dEc / (wm * wm * 0.4)
    C, a, b = band_mid(dEc, I, wm)
    wf = speed_from(ce, I, lc, a)
    TA = time_between(ce, bpc, wf, 0.0, TWO_PI)
    r = rk4(ce, I, 0.0, wf(0.0), 2e-5, TWO_PI)
    agree("cycle time, counterexample", "pieces between breakpoints / time stepping 2e-5 s", TA, r["t"], TA, 1e-8)
    line("fluctuation of energy", dEc, "J")
    keep("F26.dE", dEc)
    line("inertia for coefficient 0.4 at 300 rev/min", I, "kg m2")
    keep("F26.I", I)
    line("speed band", f"{a:.6f} to {b:.6f} rad/s")
    keep("F26.wmin", a)
    keep("F26.wmax", b)
    line("cycle time", TA, "s")
    keep("F26.tc", TA)
    line("time-mean speed", TWO_PI / TA, "rad/s")
    keep("F26.tmean", TWO_PI / TA)
    line("time-mean less midpoint, share of midpoint", f"{100 * (TWO_PI / TA - wm) / wm:+.4f} %")
    keep("F26.share", (TWO_PI / TA - wm) / wm)

    # ------------------------------------------------------------ 21 speedAfter
    header("21. D03-F24, speedAfter: a flywheel of 30 kg m2 at 320 rev/min that gives or takes energy")
    w1, I = 320 * RPM, 30.0
    held = 0.5 * I * w1 * w1
    line("speed before", w1, "rad/s")
    keep("F24.w1", w1)
    line("energy held", held, "J")
    keep("F24.held", held)
    w2 = speed_after(w1, 6240.0, I)
    wB = bisect(lambda w: 0.5 * I * (w1 * w1 - w * w) - 6240.0, 0.0, w1)
    agree("speedAfter", "square root / bisection on the energy", w2, wB, w1, 1e-12)
    line("after giving 6240 J", w2, "rad/s")
    keep("F24.w2", w2)
    w3 = speed_after(w2, -6240.0, I)
    agree("speedAfter, energy taken back", "square root / the speed before", w3, w1, w1, 1e-12)
    line("after taking the 6240 J back", w3, "rad/s")
    keep("F24.w3", w3)
    line("after giving 17000 J (more than held)",
         "no running speed: event-limited, D03.stall" if speed_after(w1, 17000.0, I) is None else "DIFFERENT")
    keep("F24.over", "D03.stall")
    line("after giving exactly what it holds",
         "no running speed: event-limited, D03.stall" if speed_after(w1, held, I) is None else "DIFFERENT")
    keep("F24.all", "D03.stall")

    # ------------------------------------------------------------ 22 lesson values
    header("22. Values the lesson text quotes (draft/content.md)")
    for n in (60, 90, 100, 120, 150, 200, 240, 250, 300, 360, 400, 450, 500):
        line(f"{n} rev/min in rad/s, and its square", f"{n * RPM:.6f} rad/s, {(n * RPM) ** 2:.6f} rad2/s2")
    I1 = dE / (wm * wm * 0.02)
    line("preset: the second high and low, half a turn later",
         f"{(tH + math.pi) / DEG:.4f} deg and {(tL + math.pi) / DEG:.4f} deg")
    line("preset: stored energy at 160, 165, 170 deg",
         f"{pre.E(160 * DEG):+.3f}, {pre.E(165 * DEG):+.3f}, {pre.E(170 * DEG):+.3f} J")
    line("preset: stored energy at the F4 and F4b stall angles",
         f"{pre.E(st):+.3f} and {pre.E(stall_walk(pre, bp, 8.0, tH, w4b)):+.3f} J")
    line("concept 1: energy of 2 kg m2 at 10 rad/s", 0.5 * 2.0 * 100.0, "J")
    line("concept 2: 2 kg m2, 29 to 31 rad/s: energy, coefficient",
         f"{0.5 * 2.0 * (31.0 ** 2 - 29.0 ** 2):.3f} J, {2.0 / 30.0:.6f}")
    line("concept 7: rim mass for 21.506 kg m2 at a radius of 0.9 m", I1 / 0.81, "kg")
    line("P001: w_mid^2 C_s", wm * wm * 0.02, "rad2/s2")
    line("P002: w_mid^2 C_s at 240 rev/min, 3 %", (240 * RPM) ** 2 * 0.03, "rad2/s2")
    line("P005: w_ref^2 + 2 E_high / I", wm * wm + 2 * eH / I3, "rad2/s2")
    line("P005: the straight-line term E_high / (I w_ref)", eH / (I3 * wm), "rad/s")
    w = 200 * RPM
    (h13, e13h), (l13, e13l) = extremes(F13c)
    line("P006: 2 E_high / I and 2 E_low / I", f"{2 * e13h / 3.0:.6f} and {2 * e13l / 3.0:.6f} rad2/s2")
    line("P006: w_ref^2 + 2 E_high / I and w_ref^2 + 2 E_low / I",
         f"{w * w + 2 * e13h / 3.0:.6f} and {w * w + 2 * e13l / 3.0:.6f} rad2/s2")
    line("P006: E_high / (I w_ref) and E_low / (I w_ref)", f"{e13h / (3 * w):.6f} and {e13l / (3 * w):.6f} rad/s")
    line("P007: 2 pi / 0.201556631", TWO_PI / 0.201556631, "rad/s")
    line("P008: w_mid C_s / 2 at I = 2", wm * (dE / (2.0 * wm * wm)) / 2.0, "rad/s")
    (h2, e2h), (l2, e2l) = extremes(F2c)
    w = 400 * RPM
    C4 = (e2h - e2l) / (6.0 * w * w)
    line("P003: half the spread w_mid C_s / 2", wm * 0.4 / 2.0, "rad/s")
    line("P004: I w_mid^2", 6.0 * w * w, "J")
    line("P004: half the spread w_mid C_s / 2", w * C4 / 2.0, "rad/s")
    w = 100 * RPM
    ws = stall_walk(F2c, b2, 6.0, h2, w)
    line("P010: stored energy at the stall angle", F2c.E(ws), "J")
    line("P010: stored energy at 90, 97 and 100 deg",
         f"{F2c.E(90 * DEG):+.3f}, {F2c.E(97 * DEG):+.3f}, {F2c.E(100 * DEG):+.3f} J")
    line("P009: 2 dE, and 2 x 339.608854", f"{2 * dE:.6f} J")
    line("P011: rim circumference 2 pi R at 0.45 m", TWO_PI * 0.45, "m")
    line("P012: rim circumference 2 pi R at 0.3 m", TWO_PI * 0.3, "m")
    line("P101: I w_mid^2", 8.0 * (450 * RPM) ** 2, "J")
    line("P102: w_mid^2 C_s", (360 * RPM) ** 2 * 0.03, "rad2/s2")
    line("P103: I w_mid^2 and half the spread",
         f"{4.0 * (250 * RPM) ** 2:.6f} J, {250 * RPM * (e13h - e13l) / (4.0 * (250 * RPM) ** 2) / 2.0:.6f} rad/s")
    line("P105 first data: w_ref^2 + 2E/I and E/(I w_ref)",
         f"{900.0 + e2h:.6f} rad2/s2, {e2h / 60.0:.6f} rad/s")
    line("A003 (90 rev/min): lowest speed, I 12 and I 10",
         f"{math.sqrt(w4b ** 2 - 2 * dE / 12.0):.6f} and {math.sqrt(w4b ** 2 - 2 * dE / 10.0):.6f} rad/s")
    line("A003: the same in rev/min",
         f"{rpm(math.sqrt(w4b ** 2 - 2 * dE / 12.0)):.4f} and {rpm(math.sqrt(w4b ** 2 - 2 * dE / 10.0)):.4f} rev/min")
    line("A003: energy held with I = 12, 10, 9",
         f"{0.5 * 12 * w4b ** 2:.3f}, {0.5 * 10 * w4b ** 2:.3f}, {0.5 * 9 * w4b ** 2:.3f} J")
    line("A003: stall angle with I = 9", stall_walk(pre, bp, 9.0, tH, w4b) / DEG, "deg")
    line("A001: fluctuation as a share of the energy held, I 20", f"{100 * dE / (10.0 * wm * wm):.4f} %")
    (h12, e12h), (l12, e12l) = extremes(F12c)

    # ------------------------------------------------------------ 23 slips
    header("23. Wrong values the feedback names (each is a mistake, not a result)")
    w = 240 * RPM
    line("P002: rev/min used as rad/s", dE3 / (240.0 ** 2 * 0.03), "kg m2")
    line("P002: C_s taken as 0.015", dE3 / (w * w * 0.015), "kg m2")
    line("P002: C_s taken as 3 (percent not divided by 100)", dE3 / (w * w * 3.0), "kg m2")
    line("P002: 3 % put on each side, rev/min", f"{240 * 0.97:.3f} and {240 * 1.03:.3f} rev/min")
    w = 400 * RPM
    line("P004: rev/min used as rad/s in C_s", (e2h - e2l) / (6.0 * 400.0 ** 2))
    line("P004: whole spread added each side", f"{w * (1 + C4):.6f} and {w * (1 - C4):.6f} rad/s")
    w = 200 * RPM
    line("P006: square root forgotten", w * w + 2 * e13h / 3.0, "rad2/s2")
    line("P006: the 2 left out", math.sqrt(w * w + e13h / 3.0), "rad/s")
    wx, wl = math.sqrt(w * w + 2 * e13h / 3.0), w + e13h / (3 * w)
    line("P006: error divided by the estimate", f"{100 * (wl - wx) / wl:.4f} %")
    C8 = dE / (2.0 * wm * wm)
    line("P008: rev/min used as rad/s in C_s", dE / (2.0 * 300.0 ** 2))
    line("P008: whole spread added each side", f"{wm * (1 - C8):.6f} and {wm * (1 + C8):.6f} rad/s")
    line("P008: degrees per turn divided by the time", 360.0 / 0.200441228, "")
    w = 100 * RPM
    line("P010: the 2 left out", (e2h - e2l) / (w * w), "kg m2")
    line("P010: rev/min used as rad/s", 2.0 * (e2h - e2l) / 100.0 ** 2, "kg m2")
    line("P012: m = I / R", 10.0 / 0.3, "kg")
    line("P012: rev/min used as rad/s: rim speed, stress", f"{0.3 * 500:.3f} m/s, {7850 * (0.3 * 500) ** 2 / 1e6:.3f} MPa")
    line("P102: 1.5 % on each side, rad/s", f"{360 * RPM:.6f} rad/s")
    w = 250 * RPM
    C3 = (e13h - e13l) / (4.0 * w * w)
    line("P103: whole spread added each side", f"{w * (1 + C3):.6f} and {w * (1 - C3):.6f} rad/s")
    w = 120 * RPM
    line("P107: the 2 left out", dE3 / (w * w), "kg m2")
    line("P108: the smallest inertia as dE / (4 w^2)", dE / (4.0 * (150 * RPM) ** 2), "kg m2")

    # ------------------------------------------------------------ 24 refused inputs
    header("24. D03-F27, inputs that are refused")
    for n, (label, kw) in enumerate((("inertia 0", dict(I=0.0)), ("speed 0", dict(w=0.0)),
                                     ("allowed fluctuation 2", dict(coefficient=2.0)),
                                     ("reference angle equal to the cycle angle", dict(angle=TWO_PI))), 1):
        codes = refusal(**kw)
        line(f"F27-{n}: {label}", "invalid-input " + ", ".join(codes))
        keep(f"F27-{n}", codes)

    # ------------------------------------------------------------ summary
    header("25. LARGEST DISAGREEMENT, SECTIONS 15 TO 24")
    for q in sorted(set(WORST) - before):
        rel, tol = WORST[q]
        emit(f"  {q:<60} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance, all sections: {len(FAILS)}")

    # ------------------------------------------------------------ 26 further lesson values
    header("26. FURTHER VALUES QUOTED IN THE LESSON")
    a45 = math.pi / 4.0
    line("torque of the preset at 45 deg", 1000.0 + 400.0 * math.sin(2 * a45) - 150.0 * math.cos(4 * a45), "N m")
    line("stored energy of the preset at 45 deg",
         200.0 * (1.0 - math.cos(2 * a45)) - 37.5 * math.sin(4 * a45), "J")
    line("steady part of the P006 curve", 600.0, "N m")
    line("P105 first data: the square of 30 rad/s", 30.0 ** 2, "rad2/s2")


def audit_repair():
    """Sections 27 to 33, appended after section 26 by the audit repair of 24 December 2026."""
    before = set(WORST)
    pre = Harm([(2, 0.0, 400.0), (4, -150.0, 0.0)])
    F2c = Harm([(3, 0.0, 450.0), (1, 0.0, -180.0)])
    F3c = Poly([(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)])
    F12c = Harm([(1, 200.0, 0.0), (2, 0.0, 300.0)])
    bp, b2, b3 = breakpoints(pre), breakpoints(F2c), breakpoints(F3c)
    (tH, eH), (tL, eL) = extremes(pre)
    dE = eH - eL
    wm = 300 * RPM

    # ------------------------------------------------------------ 27 the two forms of the estimate
    header("27. The straight-line estimate: with the middle speed, and with the speed at the starting point")
    for tag, C in (("sized", 0.02), ("light", 0.4)):
        I = dE / (wm * wm * C)
        _, a, b = band_mid(dE, I, wm)
        we = w_exact(pre, I, tL, a)
        mid_form = lambda t: a + (pre.E(t) - eL) / (I * wm)
        td, dd = search_max(lambda t: we(t) - mid_form(t), 0.0, TWO_PI, 3600)
        low = min(we(TWO_PI * i / 3600) - mid_form(TWO_PI * i / 3600) for i in range(3601))
        agree(f"largest gap, middle-speed form, {tag}", "search round the turn / w_mid C_s^2 / 8", dd, wm * C * C / 8, wm, 1e-9)
        top_low = a + (eH - eL) / (I * a) - b
        agree(f"gap at the top, slowest-speed form, {tag}", "estimate less exact / w_mid C_s^2 / (2 - C_s)",
              top_low, wm * C * C / (2 - C), wm, 1e-12)
        w0 = we(0.0)
        top_0 = w0 + eH / (I * w0) - b
        emit(f"  {tag}: coefficient {C}")
        line("  middle-speed form: largest gap, share of w_mid", f"{100 * dd / wm:.4f} %")
        line("  middle-speed form: smallest exact less estimate", f"{max(0.0, low):.1e} rad/s")
        line("  slowest-speed form: gap at the top, share of w_mid", f"{100 * top_low / wm:.4f} %")
        line("  form from 0 deg: gap at the top, share of w_mid", f"{100 * top_0 / wm:.4f} %")
        line("  middle-speed form: largest gap", dd, "rad/s")

    # ------------------------------------------------------------ 28 second extremes
    header("28. Extremes and lows that occur twice")
    (h12, e12h), (l12, e12l) = extremes(F12c)
    second = bisect(F12c.net, 300 * DEG, 359 * DEG)
    agree("second lowest point, D02-F12", "sign change of the net torque / 360 deg + asin(-1/3)",
          second, TWO_PI + math.asin(-1.0 / 3.0), 1.0, 1e-12)
    agree("stored energy at both lows, D02-F12", "E at the second low / E at the first", F12c.E(second), e12l,
          abs(e12l), 1e-12)
    line("D02-F12: the second lowest point", second / DEG, "deg")
    keep("F17.tmin2", second)
    (h2, e2h), (l2, e2l) = extremes(F2c)
    s65 = math.asin(math.sqrt(0.65))
    agree("highest point, D02-F2", "crossing / asin(sqrt 0.65)", h2, s65, 1.0, 1e-9)
    agree("energy at the second high, D02-F2", "E at 360 deg - asin(sqrt 0.65) / E at the first", F2c.E(TWO_PI - s65),
          e2h, e2h, 1e-12)
    agree("energy at the second low, D02-F2", "E at 180 deg + asin(sqrt 0.65) / E at the first", F2c.E(math.pi + s65),
          e2l, abs(e2l), 1e-12)
    line("D02-F2: the second highest point", (TWO_PI - s65) / DEG, "deg")
    line("D02-F2: the second lowest point", (math.pi + s65) / DEG, "deg")

    # ------------------------------------------------------------ 29 P105
    header("29. D03-F18, P105 O3 (data of the audit repair): D02-F2 curve, 20 rad/s at 0 deg, I = 2 kg m2")
    w0 = 20.0
    we = w_exact(F2c, 2.0, 0.0, w0)
    ex, est = we(h2), w0 + F2c.E(h2) / (2.0 * w0)
    r = rk4(F2c, 2.0, 0.0, w0, 2e-5, h2)
    agree("highest speed, P105", "energy balance / time stepping 2e-5 s", ex, r["w_end"], w0, 1e-8)
    estB = w0 + simpson(F2c.net, 0.0, h2, 4000) / (2.0 * w0)
    agree("estimate, P105", "closed-form energy / Simpson of the net torque", est, estB, w0, 1e-10)
    line("speed at 0 deg, its square", w0 * w0, "rad2/s2")
    line("w_ref^2 + 2 E_high / I", w0 * w0 + F2c.E(h2), "rad2/s2")
    line("exact highest speed", ex, "rad/s")
    keep("F18.wmax", ex)
    line("straight-line term E_high / (I w_ref)", F2c.E(h2) / (2.0 * w0), "rad/s")
    line("linearised highest speed", est, "rad/s")
    keep("F18.lmax", est)
    line("linearised less exact", est - ex, "rad/s")
    line("linearised error at the top", f"{100 * (est - ex) / ex:+.4f} %")
    keep("F18.err", (est - ex) / ex)
    line("slip: divided by the estimate", f"{100 * (est - ex) / est:.4f} %")
    line("exact lowest speed", we(l2), "rad/s")
    keep("F18.wmin", we(l2))

    # ------------------------------------------------------------ 30 P106
    header("30. D03-F28, P106 O1: the flywheel three times as heavy at half the middle speed")
    I1 = dE / (wm * wm * 0.02)
    C_before = band_mid(dE, I1, wm)[0]
    C_after = band_mid(dE, 3.0 * I1, wm / 2.0)[0]
    a0, b0 = band_mid_B(dE, I1, wm)
    a1, b1 = band_mid_B(dE, 3.0 * I1, wm / 2.0)
    ratioB = ((b1 - a1) / (wm / 2.0)) / ((b0 - a0) / wm)
    agree("coefficient ratio, P106", "midpoint identity / bisection of both bands", C_after / C_before, ratioB, 1.0, 1e-9)
    line("coefficient before (21.506 kg m2, 300 rev/min)", C_before)
    keep("F28.before", C_before)
    line("coefficient after (64.518 kg m2, 150 rev/min)", C_after)
    keep("F28.after", C_after)
    line("after divided by before", C_after / C_before)
    keep("F28.ratio", C_after / C_before)
    line("flywheel three times as heavy", 3.0 * I1, "kg m2")

    # ------------------------------------------------------------ 31 P109
    header("31. D03-F29, P109 O3: D02-F3 curve, I = 4 kg m2, middle speed 200 rev/min")
    (h3, e3h), (l3, e3l) = extremes(F3c)
    dE3 = e3h - e3l
    w = 200 * RPM
    C, a, b = band_mid(dE3, 4.0, w)
    wf = speed_from(F3c, 4.0, l3, a)
    TA = time_between(F3c, b3, wf, 0.0, TWO_PI)
    r = rk4(F3c, 4.0, 0.0, wf(0.0), 2e-5, TWO_PI)
    agree("cycle time, P109", "pieces between breakpoints / time stepping 2e-5 s", TA, r["t"], TA, 1e-8)
    line("coefficient", C)
    keep("F29.C", C)
    keep("F29.w", w)
    line("speed band", f"{a:.6f} to {b:.6f} rad/s")
    line("cycle time", TA, "s")
    keep("F29.tc", TA)
    line("time-mean speed", TWO_PI / TA, "rad/s")
    keep("F29.tmean", TWO_PI / TA)
    line("time-mean less midpoint, share of midpoint", f"{100 * (TWO_PI / TA - w) / w:+.4f} %")
    keep("F29.share", (TWO_PI / TA - w) / w)
    line("from the given time 0.30483 s: time-mean speed", TWO_PI / 0.30483, "rad/s")
    line("  middle speed less it", w - TWO_PI / 0.30483, "rad/s")
    line("  as a share of the middle speed", f"{100 * (w - TWO_PI / 0.30483) / w:.4f} %")
    line("slip: the gap divided by the time average", f"{100 * (w - TA ** -1 * TWO_PI) * TA / TWO_PI:.4f} %")
    line("slip: degrees per turn divided by the given time", 360.0 / 0.30483)
    line("slip: rev/min used as rad/s in C_s", dE3 / (4.0 * 200.0 ** 2))
    line("I w_mid^2", 4.0 * w * w, "J")

    # ------------------------------------------------------------ 32 lesson values
    header("32. Values the repaired lesson text quotes")
    W = 1000.0 * TWO_PI
    agree("work per turn of the preset", "mean torque x 2 pi / Simpson of the torque", W,
          simpson(lambda t: 1000.0 + pre.net(t), 0.0, TWO_PI, 4000), W, 1e-12)
    line("C3: work per turn of the preset", W, "J")
    line("C3: coefficient of fluctuation of energy dE / W", dE / W)
    for C in (0.01, 0.04):
        I = dE / (wm * wm * C)
        IB = bisect(lambda x: band_mid(dE, x, wm)[0] - C, 1.0, 200.0)
        agree(f"inertia for coefficient {C}", "dE / (w^2 C_s) / bisection on C_s", I, IB, I, 1e-12)
        line(f"A001: flywheel for {100 * C:.0f} % in total", I, "kg m2")
    for N, C in ((300, 0.01),):
        line("figure 2: band of the twice heavier flywheel",
             f"{N * (1 - C / 2):.1f} to {N * (1 + C / 2):.1f} rev/min")
    line("figure 2: C_s x middle speed, sized flywheel", 0.02 * 300, "rev/min")
    line("C6: the speed at the fastest point, 60 rev/min", 60 * RPM, "rad/s")
    line("P001 check: highest and lowest speeds", f"{wm * 1.01:.4f} and {wm * 0.99:.4f} rad/s")
    line("P007: middle speed less time average", wm - TWO_PI / 0.2015566, "rad/s")
    line("P007: 2 pi / 0.2015566", TWO_PI / 0.2015566, "rad/s")
    line("P008: 2 pi / 0.200441", TWO_PI / 0.200441, "rad/s")
    line("P008: middle speed less it", wm - TWO_PI / 0.200441, "rad/s")
    line("P008: as a share of the middle speed", f"{100 * (wm - TWO_PI / 0.200441) / wm:.4f} %")
    I4 = 0.8 * 2.0 * dE / (60 * RPM) ** 2
    held = 0.5 * I4 * (60 * RPM) ** 2
    Ex = pre.E(tH) - held
    t9 = 160.0 + 5.0 * (pre.E(160 * DEG) - Ex) / (pre.E(160 * DEG) - pre.E(165 * DEG))
    line("P009: stored energy at the stall, E(81.116) - energy held", Ex, "J")
    line("P009: straight line between 160 and 165 deg", t9, "deg")
    line("P009: stored energy at 162.2 and 162.3 deg", f"{pre.E(162.2 * DEG):+.3f}, {pre.E(162.3 * DEG):+.3f} J")
    Ex = F2c.E(h2) - 0.5 * 6.0 * (100 * RPM) ** 2
    t10 = 97.0 + 3.0 * (F2c.E(97 * DEG) - Ex) / (F2c.E(97 * DEG) - F2c.E(100 * DEG))
    line("P010: straight line between 97 and 100 deg", t10, "deg")
    line("P010: stored energy at 97.46 deg", f"{F2c.E(97.46 * DEG):+.3f} J")
    line("P005: exact and estimate as printed", f"{math.sqrt(wm ** 2 + 2 * eH / (dE / (wm * wm * 0.4))):.5f}, "
         f"{wm + eH / (dE / (wm * wm * 0.4) * wm):.5f} rad/s")
    we5 = math.sqrt(wm ** 2 + 2 * eH / (dE / (wm * wm * 0.4)))
    line("P005: estimate less exact", wm + eH / (dE / (wm * wm * 0.4) * wm) - we5, "rad/s")
    line("P006: estimate less exact", f"{29.175 - math.sqrt((200 * RPM) ** 2 + 344.781379):.5f} rad/s")
    line("P006: linearised highest speed", f"{29.175000:.5f} rad/s")
    line("P011: section from the rounded mass and length", 106.20 / (7200.0 * 2.8274) * 1e6, "mm2")
    line("A002: estimate, light flywheel: top and bottom", f"{wm * 1.2:.6f} and {wm * 0.8:.6f} rad/s")

    line("P004: half the spread from the printed figures 41.888 x 0.04720 / 2", 41.888 * 0.04720 / 2.0, "rad/s")
    line("P005: 2 x 412.26 / 1.0753 from the printed figures", 2.0 * 412.26 / 1.0753, "rad2/s2")
    line("P005: 986.96 + 766.78", 986.96 + 766.78, "rad2/s2")

    header("33. LARGEST DISAGREEMENT, SECTIONS 27 TO 32")
    for q in sorted(set(WORST) - before):
        rel, tol = WORST[q]
        emit(f"  {q:<60} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance, all sections: {len(FAILS)}")


# ---------------------------------------------------------------- chapter values

CH = None


def cite(ln, printed, value, fmt):
    global CH
    if CH is None:
        with open(CHAPTER_OUT, encoding="utf-8") as fh:
            CH = fh.read().splitlines()
    text = CH[ln - 1] if 0 < ln <= len(CH) else ""
    present = re.search(r"(?<![\d.])" + re.escape(printed) + r"(?![\d])", text) is not None
    ours = format(value, fmt)
    CITES.append((ln, printed, ours, present and ours == printed, present))


def rpm(w):
    return w / RPM


WRITTEN = {}


def written_values():
    """Section 34 (runtime wave 2): slip answers and quoted values of the written sections that no fixture
    holds. Each is worked out here without the application model and stored in the "written" block of
    draft/fixtures.json. Appended at the end so that no earlier line moves."""
    header("34. Runtime wave 2: numbers of the written sections that no fixture holds")

    def put(key, value, unit=""):
        line(f"  {key}", value, unit)
        WRITTEN[key] = {"value": value, "unit": unit or "1", "line": f"d03:L{len(OUT)}"}

    pre = Harm([(2, 0.0, 400.0), (4, -150.0, 0.0)])
    lines = Poly([(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)])
    varying = Harm([(3, 0.0, 450.0), (1, 0.0, -180.0)])
    six = Harm([(1, 0.0, 250.0), (2, -100.0, 0.0)])

    def swing(curve):
        (_, hi), (_, lo) = extremes(curve)
        return hi - lo

    def top(curve):
        return extremes(curve)[0][1]

    dE, dEl, dEv, dEs = swing(pre), swing(lines), swing(varying), swing(six)
    w100, w120, w150, w200, w240, w250, w300, w400 = (n * RPM for n in (100, 120, 150, 200, 240, 250, 300, 400))
    put("p002SlipRevMin", dEl / (240.0 ** 2 * 0.03), "kg m2")
    put("p002SlipPercent", dEl / (w240 ** 2 * 3.0), "kg m2")
    put("p002SlipHalfBand", dEl / (w240 ** 2 * 0.015), "kg m2")
    put("p002SlipLowest", 240.0 * (1.0 - 0.03), "rev/min")
    put("p002SlipHighest", 240.0 * (1.0 + 0.03), "rev/min")
    put("p004SlipRevMin", dEv / (6.0 * 400.0 ** 2))
    put("p004SlipHighest", w400 + dEv / (6.0 * w400), "rad/s")
    put("p004SlipLowest", w400 - dEv / (6.0 * w400), "rad/s")
    e6 = top(six)
    exact6 = math.sqrt(w200 ** 2 + 2.0 * e6 / 3.0)
    estimate6 = w200 + e6 / (3.0 * w200)
    put("p006SlipNoRoot", exact6 ** 2, "rad2/s2")
    put("p006SlipNoTwo", math.sqrt(w200 ** 2 + e6 / 3.0), "rad/s")
    put("p006SlipOverEstimate", 100.0 * (estimate6 - exact6) / estimate6, "%")
    put("p008SlipRevMin", dE / (2.0 * 300.0 ** 2))
    put("p008SlipLowest", w300 - dE / (2.0 * w300), "rad/s")
    put("p008SlipHighest", w300 + dE / (2.0 * w300), "rad/s")
    put("p008SlipDegrees", 360.0 / KEPT["F11.tc"][0], "rad/s")
    put("p010SlipRevMin", 2.0 * dEv / 100.0 ** 2, "kg m2")
    put("p012SlipOneRadius", 10.0 / 0.3, "kg")
    put("p012SlipRimSpeed", 0.3 * 500.0, "m/s")
    put("p012SlipStress", 7850.0 * (0.3 * 500.0) ** 2 / 1e6, "MPa")
    put("p103SlipWholeHigh", w250 + dEs / (4.0 * w250), "rad/s")
    put("p103SlipWholeLow", w250 - dEs / (4.0 * w250), "rad/s")
    exact105 = math.sqrt(400.0 + 2.0 * top(varying) / 2.0)
    estimate105 = 20.0 + top(varying) / (2.0 * 20.0)
    put("p105SlipOverEstimate", 100.0 * (estimate105 - exact105) / estimate105, "%")
    put("p107SlipHalf", dEl / w120 ** 2, "kg m2")
    put("p108SlipFour", dE / (4.0 * w150 ** 2), "kg m2")
    put("p109SlipRevMin", dEl / (4.0 * 200.0 ** 2))
    put("p109Mid", w200, "rad/s")
    t109 = KEPT["F29.tc"][0]
    put("p109SlipDegrees", 360.0 / t109, "rad/s")
    put("p109SlipOverAverage", 100.0 * (w200 - TWO_PI / t109) / (TWO_PI / t109), "%")

    # Quoted values: the givens and steps of the written sections.
    (tH, eH), (tL, eL) = extremes(pre)
    (tHv, eHv), (tLv, eLv) = extremes(varying)
    I_sized = dE / (w300 ** 2 * 0.02)
    I_light = dE / (w300 ** 2 * 0.4)
    put("sharedPreSpeedSquared", w300 ** 2, "rad2/s2")
    put("sharedPreHighest", eH, "J")
    put("sharedPreLowest", eL, "J")
    put("sharedPreHighDegAgain", tH / DEG % 180.0 + 180.0, "deg")
    put("sharedPreLowDegAgain", tL / DEG % 180.0 + 180.0, "deg")
    put("sharedLinesSwing", dEl, "J")
    put("sharedVaryingSwing", dEv, "J")
    put("sharedVaryingHighest", eHv, "J")
    put("sharedVaryingHighDegAgain", 360.0 - min(tHv, TWO_PI - tHv) / DEG, "deg")
    put("sharedVaryingLowDegAgain", 360.0 - min(tLv, TWO_PI - tLv) / DEG, "deg")
    put("sharedSixSwing", dEs, "J")
    put("sharedSixHighest", top(six), "J")
    put("p001Product", w300 ** 2 * 0.02, "rad2/s2")
    put("p001Spread", w300 * 0.02, "rad/s")
    put("p002SpeedSquared", w240 ** 2, "rad2/s2")
    put("p002Product", w240 ** 2 * 0.03, "rad2/s2")
    put("p002HalfPercent", 3.0 / 2.0, "%")
    put("p004InertiaSpeedSquared", 6.0 * w400 ** 2, "J")
    put("p004HalfSpread", dEv / (2.0 * 6.0 * w400), "rad/s")
    put("p005TwiceEnergy", 2.0 * eH / I_light, "rad2/s2")
    put("p005Sum", w300 ** 2 + 2.0 * eH / I_light, "rad2/s2")
    put("p005Term", eH / (I_light * w300), "rad/s")
    put("p006SpeedSquared", w200 ** 2, "rad2/s2")
    put("p006TwiceEnergy", 2.0 * e6 / 3.0, "rad2/s2")
    put("p006Term", e6 / (3.0 * w200), "rad/s")
    put("p007Gap", w300 - TWO_PI / KEPT["F2b.tc"][0] if "F2b.tc" in KEPT else w300 - TWO_PI / cycle_time(pre, w_exact(pre, I_light, tL, w300 - dE / (2.0 * I_light * w300))), "rad/s")
    put("p008HalfSpread", dE / (2.0 * 2.0 * w300), "rad/s")
    put("p008GapGivenTime", w300 - TWO_PI / 0.200441, "rad/s")
    w60 = 60 * RPM
    held9 = 0.5 * (0.8 * 2.0 * dE / w60 ** 2) * w60 ** 2
    put("p009FormulaDouble", 400.0 / 2.0, "J")
    put("p009FormulaQuadruple", 150.0 / 4.0, "J")
    put("p009SpeedSquared", w60 ** 2, "rad2/s2")
    put("p009EnergyAtStall", eH - held9, "J")
    for name, deg in (("p009E160", 160.0), ("p009E165", 165.0), ("p009E1622", 162.2), ("p009E1623", 162.3)):
        put(name, pre.E(deg * DEG), "J")
    put("p009StraightLine", 160.0 + (eH - held9 - pre.E(160 * DEG)) / (pre.E(165 * DEG) - pre.E(160 * DEG)) * 5.0, "deg")
    held10 = 0.5 * 6.0 * w100 ** 2
    stop10 = eHv - held10
    put("p010FormulaThree", 450.0 / 3.0, "J")
    put("p010SpeedSquared", w100 ** 2, "rad2/s2")
    put("p010EnergyAtStall", stop10, "J")
    put("p010E97", varying.E(97 * DEG), "J")
    put("p010E100", varying.E(100 * DEG), "J")
    put("p010StraightLine", 97.0 + (stop10 - varying.E(97 * DEG)) / (varying.E(100 * DEG) - varying.E(97 * DEG)) * 3.0, "deg")
    put("p010EFormulaAtStall", varying.E(97.46 * DEG), "J")
    put("p011RimLength", TWO_PI * 0.45, "m")
    put("p012RimLength", TWO_PI * 0.3, "m")
    put("p101SpeedSquared", (450 * RPM) ** 2, "rad2/s2")
    put("p101Product", 8.0 * (450 * RPM) ** 2, "J")
    put("p102HalfPercent", 3.0 / 2.0, "%")
    put("p102SpeedSquared", (360 * RPM) ** 2, "rad2/s2")
    put("p102Product", (360 * RPM) ** 2 * 0.03, "rad2/s2")
    put("p103InertiaSpeedSquared", 4.0 * w250 ** 2, "J")
    put("p103HalfSpread", dEs / (8.0 * w250), "rad/s")
    mark = Harm([(1, 200.0, 0.0), (2, 0.0, 300.0)])
    put("p104FormulaTwo", 300.0 / 2.0, "J")
    put("p104HighestEnergy", extremes(mark)[0][1], "J")
    put("p105SpeedSquared", 20.0 ** 2, "rad2/s2")
    put("p105Sum", 20.0 ** 2 + 2.0 * eHv / 2.0, "rad2/s2")
    put("p105Term", eHv / (2.0 * 20.0), "rad/s")
    put("p107SpeedSquared", w120 ** 2, "rad2/s2")
    put("p108SpeedSquared", w150 ** 2, "rad2/s2")
    put("p109InertiaSpeedSquared", 4.0 * w200 ** 2, "J")
    put("p109GivenTimeMean", TWO_PI / 0.30483, "rad/s")
    put("p109GivenTimeGap", w200 - TWO_PI / 0.30483, "rad/s")
    put("p109GivenTimeShare", 100.0 * (w200 - TWO_PI / 0.30483) / w200, "%")
    put("c2QuickSwing", 0.5 * 2.0 * (31.0 ** 2 - 29.0 ** 2), "J")
    put("c2QuickCoefficient", 2.0 / 30.0)
    put("c3Work", TWO_PI * 1000.0, "J")
    put("c3CoefficientOfEnergy", dE / (TWO_PI * 1000.0))
    put("c4GreatestTorque", 1000.0 + pre.net(45 * DEG), "N m")
    put("c4EnergyThere", pre.E(45 * DEG), "J")
    put("c7WideRimMass", I_sized / 0.9 ** 2, "kg")
    half = dE / (2.0 * 2.0 * I_sized * w300)
    put("c3NarrowLow", (w300 - half) / RPM, "rev/min")
    put("c3NarrowHigh", (w300 + half) / RPM, "rev/min")


def main():
    emit("D03 Flywheel sizing and speed: independent reference (DRAFT, newly authored numbers)")
    emit("Python 3.11, standard library only. Convention D-xy-ccw-v1. Energies in J, inertia in kg m2, speeds in rad/s.")
    emit("'check' lines compare two routes; rel is |A - B| / natural scale.")

    # ------------------------------------------------------------ F0
    header("1. D03-F0, the starter hand-check: I = 2 kg m2, speed between 9 and 11 rad/s")
    I0, w1, w2 = 2.0, 11.0, 9.0
    dE0 = 0.5 * I0 * (w1 * w1 - w2 * w2)
    wm0 = 0.5 * (w1 + w2)
    C0 = (w1 - w2) / wm0
    agree("energy, F0", "half I (w_max^2 - w_min^2) / I w_mid^2 C_s", dE0, I0 * wm0 * wm0 * C0, dE0, 1e-12)
    line("fluctuation of energy", dE0, "J")
    keep('F0.dE', dE0)
    line("midpoint speed", wm0, "rad/s")
    keep('F0.wm', wm0)
    line("coefficient of fluctuation of speed", C0)
    keep('F0.C', C0)
    cite(233, "40.000", dE0, ".3f")
    cite(233, "0.200", C0, ".3f")

    # ------------------------------------------------------------ the D02 preset as input
    header("2. The energy curve consumed: D02's preset, T - T_L = 400 sin 2theta - 150 cos 4theta N m")
    pre = Harm([(2, 0.0, 400.0), (4, -150.0, 0.0)])
    dE, (tH, eH), (tL, eL) = fluct(pre, "D02 preset")
    line("highest stored energy", f"{eH:+.6f} J at {tH / DEG:.4f} deg")
    keep('pre.eH', eH)
    keep('pre.tH', tH)
    line("lowest stored energy", f"{eL:+.6f} J at {tL / DEG:.4f} deg")
    keep('pre.eL', eL)
    keep('pre.tL', tL)
    line("fluctuation of energy (D02-F1)", dE, "J")
    keep('F1.dE', dE)
    cite(234, "424.5111", dE, ".4f")

    # ------------------------------------------------------------ F1
    header("3. D03-F1, sizing: 424.511 J, midpoint 300 rev/min, speed within 2 % in total")
    wm = 300 * RPM
    Cs = 0.02
    I1 = dE / (wm * wm * Cs)
    C, wmin, wmax = band_mid(dE, I1, wm)
    wminB, wmaxB = band_mid_B(dE, I1, wm)
    agree("w_min, F1", "midpoint identity / bisection on the midpoint", wmin, wminB, wm, 1e-12)
    agree("w_max, F1", "midpoint identity / bisection on the midpoint", wmax, wmaxB, wm, 1e-12)
    agree("energy, F1", "half I (w_max^2 - w_min^2) / the fluctuation", 0.5 * I1 * (wmax ** 2 - wmin ** 2), dE, dE, 1e-12)
    line("midpoint speed", wm, "rad/s")
    keep('F1.wm', wm)
    line("inertia I = dE / (w_mid^2 C_s)", I1, "kg m2")
    keep('F1.I', I1)
    line("highest speed", f"{wmax:.6f} rad/s = {rpm(wmax):.4f} rev/min")
    keep('F1.wmax', wmax)
    line("lowest speed", f"{wmin:.6f} rad/s = {rpm(wmin):.4f} rev/min")
    keep('F1.wmin', wmin)
    Ek = 0.5 * I1 * wm * wm
    line("energy of the flywheel at the midpoint speed", Ek, "J")
    keep('F1.Ek', Ek)
    line("fluctuation as a share of it (= 2 C_s)", f"{100 * dE / Ek:.6f} %")
    Ipm = dE / (wm * wm * 2 * Cs)
    line("read as 2 % above and below (4 % in total)", Ipm, "kg m2")
    keep('F1.Ipm', Ipm)
    for f, ln in ((0.5, 240), (2.0, 241)):
        Cf = band_mid(dE, f * I1, wm)[0]
        line(f"inertia x {f}: coefficient of fluctuation of speed", Cf)
        keep(f"F1.C.{f}", Cf)
        cite(ln, f"{Cf:.5f}", Cf, ".5f")
    cite(237, "31.415927", wm, ".6f")
    cite(237, "21.505982", I1, ".6f")
    cite(237, "31.730086", wmax, ".6f")
    cite(237, "303.000", rpm(wmax), ".3f")
    cite(237, "31.101767", wmin, ".6f")
    cite(237, "297.000", rpm(wmin), ".3f")
    cite(238, "10612.777", Ek, ".3f")
    cite(238, "4.000", 100 * dE / Ek, ".3f")
    cite(239, "10.752991", Ipm, ".6f")
    emit("  what-if table for the Experiment (midpoint 300 rev/min):")
    for Ii, ln in ((2.0, 243), (5.0, 244), (10.0, 245), (20.0, 246), (40.0, 247), (0.2, 248), (0.1, 249)):
        Ci, a, b = band_mid(dE, Ii, wm)
        if a is None:
            emit(f"    I = {Ii:5.1f} kg m2: coefficient would be {Ci:.6f} (2 or more): no running speed (D03.no-running-speed)")
            keep(f"F1.table.{Ii}", (Ci, None, None))
            cite(ln, f"{Ci:.3f}", Ci, ".3f")
        else:
            emit(f"    I = {Ii:5.1f} kg m2: coefficient {Ci:.6f}, speed {rpm(a):.4f} to {rpm(b):.4f} rev/min")
            keep(f"F1.table.{Ii}", (Ci, a, b))
            cite(ln, f"{Ci:.5f}", Ci, ".5f")
            cite(ln, f"{rpm(a):.2f}", rpm(a), ".2f")
            cite(ln, f"{rpm(b):.2f}", rpm(b), ".2f")
    Ilim = dE / (2.0 * wm * wm)
    IlimB = bisect(lambda I: band_mid(dE, I, wm)[0] - 2.0, 0.01, 10.0)
    agree("no-running-speed limit, 300 rev/min", "dE / (2 w_mid^2) / bisection on C_s = 2", Ilim, IlimB, Ilim, 1e-12)
    line("smallest inertia with a running speed at 300 rev/min", Ilim, "kg m2")
    keep('F1.Ilim', Ilim)
    cite(250, "0.215060", Ilim, ".6f")

    # ------------------------------------------------------------ F2
    header("4. D03-F2, the speed curve: exact energy balance, linearised form and time stepping")
    for tag, Ii, lns in (("F2a sized", I1, (252, 255, 257, 262)), ("F2b twenty times lighter", I1 / 20.0, (263, 266, 268, 273))):
        Ci, a, b = band_mid(dE, Ii, wm)
        we = w_exact(pre, Ii, tL, a)
        wl = lambda t, a=a, Ii=Ii: a + (pre.E(t) - eL) / (Ii * wm)
        agree(f"w_max on the curve, {tag[:3]}", "energy balance at the high / midpoint identity", we(tH), b, wm, 1e-12)
        td, dd = search_max(lambda t: abs(we(t) - wl(t)), 0.0, TWO_PI, 3600)
        T_A = cycle_time(pre, we)
        r = rk4(pre, Ii, tL, a, 1e-4, tL + TWO_PI, wref=we)
        r2 = rk4(pre, Ii, tL, a, 2e-4, tL + TWO_PI, wref=we)
        agree(f"cycle time, {tag[:3]}", "Simpson of dtheta / w / time stepping 1e-4 s", T_A, r["t"], T_A, 1e-8)
        agree(f"speed after one cycle, {tag[:3]}", "w_min / time stepping", a, r["w_end"], wm, 1e-8)
        agree(f"whole curve, {tag[:3]}", "largest |time stepping - energy balance| / w_mid", r["err"] / wm, 0.0, 1.0, 1e-8)
        tmean = TWO_PI / T_A
        amean = simpson(we, 0.0, TWO_PI, 20000) / TWO_PI
        emit(f"  {tag}")
        key = tag[:3]
        line("inertia", Ii, "kg m2")
        keep(key + ".I", Ii)
        line("coefficient of fluctuation of speed", Ci)
        keep(key + ".C", Ci)
        line("highest speed (at the energy high)", f"{b:.6f} rad/s at {tH / DEG:.4f} deg")
        keep(key + ".wmax", b)
        keep(key + ".tmax", tH)
        line("lowest speed (at the energy low)", f"{a:.6f} rad/s at {tL / DEG:.4f} deg")
        keep(key + ".wmin", a)
        keep(key + ".tmin", tL)
        line("largest |exact - linearised|", f"{dd:.4e} rad/s = {100 * dd / wm:.4f} % of w_mid")
        keep(key + ".dd", dd)
        line("  at (the curve repeats every half turn)", f"{td / DEG:.2f} and {td / DEG + 180:.2f} deg")
        line("cycle time (Simpson of dtheta / w)", T_A, "s")
        keep(key + ".tc", T_A)
        line("cycle time by time stepping, dt 1e-4 / 2e-4 s", f"{r['t']:.9f} / {r2['t']:.9f} s")
        line("largest |time stepping - exact|, dt 1e-4 / 2e-4 s", f"{r['err']:.3e} / {r2['err']:.3e} rad/s")
        line("time-mean speed (turn / cycle time)", tmean, "rad/s")
        keep(key + ".tmean", tmean)
        line("angle-mean speed", amean, "rad/s")
        line("time-mean less midpoint, share of midpoint", f"{100 * (tmean - wm) / wm:+.4f} %")
        keep(key + ".share", (tmean - wm) / wm)
        cite(lns[0], f"{b:.6f}", b, ".6f")
        cite(lns[0], f"{a:.6f}", a, ".6f")
        cite(lns[1], f"{dd:.3e}", dd, ".3e")
        cite(lns[1], f"{100 * dd / wm:.4f}", 100 * dd / wm, ".4f")
        cite(lns[1], f"{td / DEG + 180:.1f}", td / DEG + 180, ".1f")
        cite(lns[2], f"{T_A:.9f}", T_A, ".9f")
        cite(lns[3], f"{tmean:.6f}", tmean, ".6f")
        cite(lns[3], f"{amean:.6f}", amean, ".6f")
        cite(lns[3], f"{100 * (tmean - wm) / wm:.4f}", 100 * (tmean - wm) / wm, ".4f")
    I2b = I1 / 20.0
    cite(263, "1.075299", I2b, ".6f")

    # ------------------------------------------------------------ F3
    header("5. D03-F3, speed stated at an angle: 1.075299 kg m2, 31.415927 rad/s at 0 deg")
    w0 = 300 * RPM
    we3 = w_exact(pre, I2b, 0.0, w0)
    wl3 = lambda t: w0 + pre.E(t) / (I2b * w0)
    emax3, emin3 = we3(tH), we3(tL)
    lmax3, lmin3 = wl3(tH), wl3(tL)
    r3 = rk4(pre, I2b, 0.0, w0, 1e-4, TWO_PI, wref=we3)
    agree("whole curve, F3", "largest |time stepping - energy balance| / w_ref", r3["err"] / w0, 0.0, 1.0, 1e-8)
    agree("speed after one cycle, F3", "start speed / time stepping", w0, r3["w_end"], w0, 1e-8)
    (txs, wxs) = search_max(we3, 0.0, TWO_PI, 36000)
    agree("highest speed, F3", "energy balance at the energy high / direct search", emax3, wxs, w0, 1e-12)
    line("exact highest / lowest speed", f"{emax3:.6f} / {emin3:.6f} rad/s")
    keep('F3.wmax', emax3)
    keep('F3.wmin', emin3)
    line("linearised highest / lowest speed", f"{lmax3:.6f} / {lmin3:.6f} rad/s")
    keep('F3.lmax', lmax3)
    keep('F3.lmin', lmin3)
    line("linearised error at the top / bottom", f"{100 * (lmax3 - emax3) / emax3:+.4f} % / {100 * (lmin3 - emin3) / emin3:+.4f} %")
    keep('F3.errTop', (lmax3 - emax3) / emax3)
    keep('F3.errBottom', (lmin3 - emin3) / emin3)
    mid3 = 0.5 * (emax3 + emin3)
    line("exact coefficient about the midpoint", (emax3 - emin3) / mid3)
    keep('F3.C', (emax3 - emin3) / mid3)
    line("midpoint of the exact speeds", mid3, "rad/s")
    keep('F3.mid', mid3)
    cite(277, "41.877609", emax3, ".6f")
    cite(277, "31.051019", emin3, ".6f")
    cite(277, "43.619509", lmax3, ".6f")
    cite(277, "31.053138", lmin3, ".6f")
    cite(278, "4.1595", 100 * (lmax3 - emax3) / emax3, ".4f")
    cite(278, "0.0068", 100 * (lmin3 - emin3) / emin3, ".4f")
    cite(278, "0.296909", (emax3 - emin3) / mid3, ".6f")

    # ------------------------------------------------------------ F4
    header("6. D03-F4, stall: 60 rev/min at the fastest point (81.116 deg), flywheel 0.8 of the smallest that carries the cycle")
    w4 = 60 * RPM
    Imin4 = 2.0 * dE / (w4 * w4)
    I4 = 0.8 * Imin4
    st = stall_angle(pre, I4, tH, w4)
    r4 = rk4(pre, I4, tH, w4, 1e-4, tH + TWO_PI)
    agree("stall angle, F4", "energy balance / time stepping", st, r4["th"], 1.0, 1e-6)
    agree("smallest inertia, F4", "2 dE / w^2 / bisection on a 36000-cell scan for a stall",
          Imin4, bisect(lambda I: (stall_angle(pre, I, tH, w4) is None) - 0.5, 0.5 * Imin4, 1.5 * Imin4), Imin4, 1e-7)
    line("speed stated", f"{w4:.6f} rad/s at {tH / DEG:.4f} deg")
    keep('F4.w', w4)
    keep('F4.th', tH)
    line("smallest inertia that completes the cycle, 2 dE / w^2", Imin4, "kg m2")
    keep('F4.Imin', Imin4)
    line("inertia tried (0.8 of it)", I4, "kg m2")
    keep('F4.I', I4)
    line("energy of the flywheel at the stated point", 0.5 * I4 * w4 * w4, "J")
    keep('F4.held', 0.5 * I4 * w4 * w4)
    line("stall angle (energy balance)", st / DEG, "deg")
    keep('F4.stall', st)
    line("stall angle and time (time stepping)", f"{r4['th'] / DEG:.6f} deg after {r4['t']:.6f} s")
    keep('F4.time', r4['t'])
    cite(281, "6.283185", w4, ".6f")
    cite(281, "21.505982", Imin4, ".6f")
    cite(282, "17.204786", I4, ".6f")
    cite(282, "339.6089", 0.5 * I4 * w4 * w4, ".4f")
    cite(283, "162.2474", st / DEG, ".4f")
    cite(283, "0.42280", r4["t"], ".5f")
    KNOWN.append((281, "21.505982 kg m2", "equal to F1's sized inertia",
                  "2 dE / (2 pi)^2 equals dE / ((10 pi)^2 x 0.02): a coincidence of 60 and 300 rev/min with 2 %"))
    # a proposed replacement preset for group C (5.5 finding): 90 rev/min at the fastest point, 8 kg m2
    w4b, I4b = 90 * RPM, 8.0
    st4b = stall_angle(pre, I4b, tH, w4b)
    r4b = rk4(pre, I4b, tH, w4b, 1e-4, tH + TWO_PI)
    agree("stall angle, F4b", "energy balance / time stepping", st4b, r4b["th"], 1.0, 1e-6)
    line("F4b proposal: 90 rev/min at the fastest point, I = 8 kg m2", "")
    line("  smallest inertia that completes the cycle", 2.0 * dE / (w4b * w4b), "kg m2")
    keep('F4b.Imin', 2.0 * dE / (w4b * w4b))
    keep('F4b.w', w4b)
    line("  energy of the flywheel at the stated point", 0.5 * I4b * w4b * w4b, "J")
    keep('F4b.held', 0.5 * I4b * w4b * w4b)
    line("  stall angle", st4b / DEG, "deg")
    keep('F4b.stall', st4b)
    line("  stall at 0.8 of the smallest inertia, any stated speed", stall_angle(pre, 0.8 * 2.0 * dE / (w4b * w4b), tH, w4b) / DEG, "deg")
    keep('F4b.ratio', stall_angle(pre, 0.8 * 2.0 * dE / (w4b * w4b), tH, w4b))

    # ------------------------------------------------------------ F5
    header("7. D03-F5, no running speed: midpoint 60 rev/min, I = 4.838846 kg m2 (0.9 of the limit)")
    w5 = 60 * RPM
    I5 = 0.9 * dE / (2.0 * w5 * w5)
    C5, a5, b5 = band_mid(dE, I5, w5)
    line("inertia", I5, "kg m2")
    keep('F5.I', I5)
    keep('F5.w', w5)
    line("2 I w_mid^2 (the most the band can hold)", 2.0 * I5 * w5 * w5, "J")
    keep('F5.most', 2.0 * I5 * w5 * w5)
    line("the formula's coefficient", C5)
    keep('F5.C', C5)
    line("the formula's lowest speed w_mid (1 - C_s / 2)", w5 * (1.0 - C5 / 2.0), "rad/s")
    keep('F5.wmin', w5 * (1.0 - C5 / 2.0))
    line("route B finds a running speed?", "no" if band_mid_B(dE, I5, w5) is None else "yes")
    line("status", "infeasible: D03.no-running-speed")
    keep('F5.status', 'D03.no-running-speed')
    cite(285, "4.838846", I5, ".6f")
    cite(285, "382.0600", 2.0 * I5 * w5 * w5, ".4f")
    cite(285, "-0.6981", w5 * (1.0 - C5 / 2.0), ".4f")

    # ------------------------------------------------------------ F6 rim
    header("8. D03-F6, rim-type flywheel (optional, FD-8): 21.506 kg m2 at a mean rim radius of 0.45 m, 7200 kg/m3")
    Rr, rho = 0.45, 7200.0
    m6 = I1 / (Rr * Rr)
    A6 = m6 / (rho * TWO_PI * Rr)
    t6 = math.sqrt(A6 / 2.0)
    v6 = Rr * wmax
    sig = rho * v6 * v6
    # route B: half of a thin rim; the outward pull of its elements, resolved across the cut, held by two sections
    pull = simpson(lambda p: rho * A6 * Rr * (wmax ** 2) * Rr * math.sin(p), 0.0, math.pi, 2000)
    agree("hoop stress, F6", "rho v^2 / half-rim force balance by quadrature", sig, pull / (2 * A6), sig, 1e-10)
    agree("inertia recovered, F6", "m R^2 / given", m6 * Rr * Rr, I1, I1, 1e-12)
    line("rim mass m = I / R^2", m6, "kg")
    keep('F6.m', m6)
    line("rim section A = m / (rho 2 pi R)", A6 * 1e6, "mm2")
    keep('F6.A', A6)
    line("thickness and width (width twice the thickness)", f"{t6 * 1000:.4f} mm x {2 * t6 * 1000:.4f} mm")
    keep('F6.t', t6)
    line("rim speed at the highest speed", v6, "m/s")
    keep('F6.v', v6)
    line("hoop stress rho v^2", sig / 1e6, "MPa")
    keep('F6.sig', sig)
    line("rim speed allowed by 6 MPa", math.sqrt(6e6 / rho), "m/s")
    keep('F6.v6', math.sqrt(6e6 / rho))
    cite(289, "106.202", m6, ".3f")
    cite(289, "5216.9", A6 * 1e6, ".1f")
    cite(289, "51.07", t6 * 1000, ".2f")
    cite(289, "102.15", 2 * t6 * 1000, ".2f")
    cite(290, "14.2785", v6, ".4f")
    cite(290, "1.4679", sig / 1e6, ".4f")
    cite(290, "28.868", math.sqrt(6e6 / rho), ".3f")

    # ------------------------------------------------------------ F7
    header("9. D03-F7, the size of the usual idealisation: the D01 engine rig, both strokes driving, I = 0.05 kg m2")
    I7, w7 = 0.05, 100.0
    W7 = gas_work(TWO_PI)
    Tm7 = W7 / TWO_PI
    E5 = lambda t: gas_work(t) - 0.5 * M_ * (w7 * xd(t)) ** 2 - Tm7 * t
    (_, a7), (_, b7) = (search_max(E5, 0.0, TWO_PI, 36000), search_max(lambda t: -E5(t), 0.0, TWO_PI, 36000))
    dE7 = a7 + b7
    C7, lo7, hi7 = band_mid(dE7, I7, w7)
    line("work per turn of the gas load (4 r F)", W7, "J")
    keep('F7.W', W7)
    line("usual method: fluctuation of the D02 curve at 100 rad/s", dE7, "J")
    keep('F7.dE', dE7)
    line("usual method: speed band", f"{lo7:.6f} to {hi7:.6f} rad/s")
    keep('F7.lo', lo7)
    keep('F7.hi', hi7)
    line("usual method: coefficient", C7)
    keep('F7.C', C7)
    Et = lambda t: gas_work(t) - Tm7 * t
    J = lambda t: I7 + M_ * xd(t) ** 2

    def band_with_mass(K):
        wf = lambda t: math.sqrt(2.0 * (Et(t) + K) / J(t))
        _, hi = search_max(wf, 0.0, TWO_PI, 7200)
        _, nlo = search_max(lambda t: -wf(t), 0.0, TWO_PI, 7200)
        return -nlo, hi
    K = bisect(lambda K: 0.5 * sum(band_with_mass(K)) - w7, 50.0, 1000.0)
    lo7m, hi7m = band_with_mass(K)
    C7m = (hi7m - lo7m) / w7
    # route B: Runge-Kutta in angle of d(w^2)/dtheta = (2 Q - J' w^2) / J
    Q = lambda t: gas_torque(t) - Tm7
    Jp = lambda t: 2.0 * M_ * xd(t) * xdd(t)
    du = lambda t, u: (2.0 * Q(t) - Jp(t) * u) / J(t)
    n7 = 7200
    h = TWO_PI / n7
    u = 2.0 * (Et(0.0) + K) / J(0.0)
    ub, worst = [u], 0.0
    for i in range(n7):
        t = i * h
        k1 = du(t, u)
        k2 = du(t + h / 2, u + h / 2 * k1)
        k3 = du(t + h / 2, u + h / 2 * k2)
        k4 = du(t + h, u + h * k3)
        u += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0
        worst = max(worst, abs(math.sqrt(u) - math.sqrt(2.0 * (Et((i + 1) * h) + K) / J((i + 1) * h))))
    agree("speed with the moving mass, F7", "energy equation / Runge-Kutta in angle (largest difference / w)", worst / w7, 0.0, 1.0, 1e-9)
    agree("work per turn, F7", "gas work closed form / Simpson of the gas torque", W7,
          simpson(gas_torque, 0.0, math.pi, 4000) + simpson(gas_torque, math.pi, TWO_PI, 4000), W7, 1e-10)
    line("with the moving mass: speed band", f"{lo7m:.6f} to {hi7m:.6f} rad/s")
    keep('F7.lom', lo7m)
    keep('F7.him', hi7m)
    line("with the moving mass: coefficient", C7m)
    keep('F7.Cm', C7m)
    line("usual less with-mass coefficient, share of the with-mass one", f"{100 * (C7 - C7m) / C7m:+.4f} %")
    keep('F7.share', (C7 - C7m) / C7m)
    line("largest m (dx/dtheta)^2", search_max(lambda t: M_ * xd(t) ** 2, 0.0, TWO_PI, 3600)[1], "kg m2")
    cite(293, "28.1527", dE7, ".4f")
    cite(293, "97.1847", lo7, ".4f")
    cite(293, "102.8153", hi7, ".4f")
    cite(293, "0.056305", C7, ".6f")
    cite(294, "97.2154", lo7m, ".4f")
    cite(294, "102.7846", hi7m, ".4f")
    cite(294, "0.055693", C7m, ".6f")
    cite(294, "1.100", 100 * (C7 - C7m) / C7m, ".3f")
    cite(295, "0.001385", search_max(lambda t: M_ * xd(t) ** 2, 0.0, TWO_PI, 3600)[1], ".6f")
    KNOWN.append((255, "224.9 deg", "44.9 and 224.9 deg",
                  "the preset repeats every half turn, so the largest difference occurs twice; the chapter prints the second"))
    KNOWN.append((294, "+1.100 %", "(usual - with mass) / with mass",
                  "the chapter's sign word: the usual method's coefficient is 1.100 % larger"))

    # ------------------------------------------------------------ D05's flywheel
    header("10. The flywheel D05 cites: four-stroke triangles -30, -220, +1050, -50 J on 720 deg, 4 % in total at 1500 rev/min")
    works = (-30.0, -220.0, 1050.0, -50.0)
    verts = [(0.0, 0.0)]
    for i, Wk in enumerate(works):
        pk = 2.0 * Wk / math.pi                       # triangle of base pi rad and area W: peak 2 W / pi
        verts += [(180.0 * i + 90.0, pk), (180.0 * (i + 1), 0.0)]
    d5 = Poly(verts)
    dE5, _, _ = fluct(d5, "D05 preset")
    w5b = 1500 * RPM
    I5b = dE5 / (w5b * w5b * 0.04)
    C5b, a5b, b5b = band_mid(dE5, I5b, w5b)
    a5B, b5B = band_mid_B(dE5, I5b, w5b)
    agree("w_min, D05 flywheel", "midpoint identity / bisection on the midpoint", a5b, a5B, w5b, 1e-12)
    line("net work per cycle", d5.work, "J")
    line("fluctuation of energy (D02 integral of D05's curve)", dE5, "J")
    keep('F7b.dE', dE5)
    line("inertia for 4 % in total at 1500 rev/min", I5b, "kg m2")
    keep('F7b.I', I5b)
    keep('F7b.w', w5b)
    line("speed band", f"{rpm(a5b):.4f} to {rpm(b5b):.4f} rev/min")
    keep('F7b.wmin', a5b)
    keep('F7b.wmax', b5b)
    cite(307, "870.870536", dE5, ".6f")
    cite(315, "0.882376", I5b, ".6f")

    # ------------------------------------------------------------ problems
    header("11. Solved problems and assessment items: new numbers")
    F2c = Harm([(3, 0.0, 450.0), (1, 0.0, -180.0)])           # D02-F2 net torque
    F3c = Poly([(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)])
    F12c = Harm([(1, 200.0, 0.0), (2, 0.0, 300.0)])           # D02-F12 net torque
    F13c = Harm([(1, 0.0, 250.0), (2, -100.0, 0.0)])          # D02-F13 net torque
    dF2, hF2, lF2 = fluct(F2c, "D02-F2")
    dF3, hF3, lF3 = fluct(F3c, "D02-F3")
    dF12, hF12, lF12 = fluct(F12c, "D02-F12")
    dF13, hF13, lF13 = fluct(F13c, "D02-F13")
    for nm, d_, h_, l_ in (("D02-F2", dF2, hF2, lF2), ("D02-F3", dF3, hF3, lF3), ("D02-F12", dF12, hF12, lF12), ("D02-F13", dF13, hF13, lF13)):
        line(f"{nm}: fluctuation; high and low", f"{d_:.6f} J; {h_[1]:+.6f} J at {h_[0] / DEG:.4f} deg; {l_[1]:+.6f} J at {l_[0] / DEG:.4f} deg")
        keep(nm, (d_, h_, l_))

    emit("")
    emit("  D03-F8, P002 practice O1: D02-F3 curve at 240 rev/min, 3 % in total")
    w = 240 * RPM
    I = dF3 / (w * w * 0.03)
    C, a, b = band_mid(dF3, I, w)
    line("inertia", I, "kg m2")
    keep("F8.I", I)
    keep("F8.w", w)
    line("speed band", f"{rpm(a):.4f} to {rpm(b):.4f} rev/min = {a:.6f} to {b:.6f} rad/s")
    keep("F8.wmin", a)
    keep("F8.wmax", b)

    emit("")
    emit("  D03-F9, P004 practice O2: D02-F2 curve, I = 6 kg m2, midpoint 400 rev/min")
    w = 400 * RPM
    C, a, b = band_mid(dF2, 6.0, w)
    aB, bB = band_mid_B(dF2, 6.0, w)
    agree("w_max, P004", "midpoint identity / bisection on the midpoint", b, bB, w, 1e-12)
    line("coefficient", C)
    keep("F9.C", C)
    keep("F9.w", w)
    line("highest speed", f"{b:.6f} rad/s = {rpm(b):.4f} rev/min at {hF2[0] / DEG:.4f} deg")
    keep("F9.wmax", b)
    keep("F9.tmax", hF2[0])
    line("lowest speed", f"{a:.6f} rad/s = {rpm(a):.4f} rev/min at {lF2[0] / DEG:.4f} deg")
    keep("F9.wmin", a)
    keep("F9.tmin", lF2[0])

    emit("")
    emit("  D03-F10, P006 practice O3: D02-F13 curve, 200 rev/min at 0 deg, I = 3 kg m2")
    w = 200 * RPM
    we = w_exact(F13c, 3.0, 0.0, w)
    wl = lambda t: w + F13c.E(t) / (3.0 * w)
    rr = rk4(F13c, 3.0, 0.0, w, 1e-4, TWO_PI, wref=we)
    agree("whole curve, P006", "largest |time stepping - energy balance| / w_ref", rr["err"] / w, 0.0, 1.0, 1e-8)
    line("exact highest / lowest", f"{we(hF13[0]):.6f} / {we(lF13[0]):.6f} rad/s")
    keep('F10.wmax', we(hF13[0]))
    keep('F10.wmin', we(lF13[0]))
    keep('F10.w', w)
    line("linearised highest / lowest", f"{wl(hF13[0]):.6f} / {wl(lF13[0]):.6f} rad/s")
    keep('F10.lmax', wl(hF13[0]))
    keep('F10.lmin', wl(lF13[0]))
    line("linearised error at the top", f"{100 * (wl(hF13[0]) - we(hF13[0])) / we(hF13[0]):+.4f} %")
    keep('F10.err', (wl(hF13[0]) - we(hF13[0])) / we(hF13[0]))

    emit("")
    emit("  D03-F11, P008 practice O3: D02 preset, I = 2 kg m2, midpoint 300 rev/min: midpoint against time mean")
    w = 300 * RPM
    C, a, b = band_mid(dE, 2.0, w)
    we = w_exact(pre, 2.0, tL, a)
    Tc = cycle_time(pre, we)
    rr = rk4(pre, 2.0, tL, a, 1e-4, tL + TWO_PI)
    agree("cycle time, P008", "Simpson of dtheta / w / time stepping 1e-4 s", Tc, rr["t"], Tc, 1e-8)
    line("coefficient", C)
    keep("F11.C", C)
    keep("F11.w", w)
    line("speed band", f"{a:.6f} to {b:.6f} rad/s")
    keep("F11.wmin", a)
    keep("F11.wmax", b)
    line("cycle time", Tc, "s")
    keep("F11.tc", Tc)
    line("time-mean speed", TWO_PI / Tc, "rad/s")
    keep("F11.tmean", TWO_PI / Tc)
    line("time-mean less midpoint, share of midpoint", f"{100 * (TWO_PI / Tc - w) / w:+.4f} %")
    keep("F11.share", (TWO_PI / Tc - w) / w)

    emit("")
    emit("  D03-F12, P010 practice O4: D02-F2 curve, 100 rev/min at its fastest point, I = 6 kg m2")
    w = 100 * RPM
    Im = 2.0 * dF2 / (w * w)
    s_ = stall_angle(F2c, 6.0, hF2[0], w)
    rr = rk4(F2c, 6.0, hF2[0], w, 1e-4, hF2[0] + TWO_PI)
    agree("stall angle, P010", "energy balance / time stepping", s_, rr["th"], 1.0, 1e-6)
    line("smallest inertia that completes the cycle", Im, "kg m2")
    keep("F12.Imin", Im)
    keep("F12.w", w)
    keep("F12.th", hF2[0])
    line("energy of the flywheel at the stated point", 0.5 * 6.0 * w * w, "J")
    keep("F12.held", 0.5 * 6.0 * w * w)
    line("stall angle", s_ / DEG, "deg")
    keep("F12.stall", s_)

    emit("")
    emit("  D03-F13, P012 practice (optional rim): I = 10 kg m2, mean rim radius 0.3 m, steel 7850 kg/m3, 500 rev/min")
    Ir, Rr2, rho2, w = 10.0, 0.3, 7850.0, 500 * RPM
    mr = Ir / Rr2 ** 2
    Ar = mr / (rho2 * TWO_PI * Rr2)
    line("rim mass", mr, "kg")
    keep('F13.m', mr)
    keep('F13.w', w)
    line("rim section", Ar * 1e6, "mm2")
    keep('F13.A', Ar)
    line("thickness and width (width twice the thickness)", f"{math.sqrt(Ar / 2) * 1000:.4f} mm x {2 * math.sqrt(Ar / 2) * 1000:.4f} mm")
    keep('F13.t', math.sqrt(Ar / 2))
    line("rim speed", Rr2 * w, "m/s")
    keep('F13.v', Rr2 * w)
    line("hoop stress", rho2 * (Rr2 * w) ** 2 / 1e6, "MPa")
    keep('F13.sig', rho2 * (Rr2 * w) ** 2)

    emit("")
    emit("  D03-F14, P101 O1: D02-F2 curve, I = 8 kg m2, midpoint 450 rev/min")
    w = 450 * RPM
    C, a, b = band_mid(dF2, 8.0, w)
    line("coefficient of fluctuation of speed", C)
    keep("F14.C", C)
    keep("F14.w", w)
    line("slip: rev/min used in place of rad/s", dF2 / (8.0 * 450.0 ** 2))
    keep("F14.slip", dF2 / (8.0 * 450.0 ** 2))

    emit("")
    emit("  D03-F15, P102 O1: D02-F3 curve within 1.5 % above and below 360 rev/min")
    w = 360 * RPM
    line("inertia (3 % in total)", dF3 / (w * w * 0.03), "kg m2")
    keep('F15.I', dF3 / (w * w * 0.03))
    keep('F15.w', w)
    line("slip: 1.5 % read as the total", dF3 / (w * w * 0.015), "kg m2")
    keep('F15.slip', dF3 / (w * w * 0.015))

    emit("")
    emit("  D03-F16, P103 O2: D02-F13 curve, I = 4 kg m2, midpoint 250 rev/min")
    w = 250 * RPM
    C, a, b = band_mid(dF13, 4.0, w)
    line("coefficient", C)
    keep("F16.C", C)
    keep("F16.w", w)
    line("highest speed", f"{b:.6f} rad/s = {rpm(b):.4f} rev/min at {hF13[0] / DEG:.4f} deg")
    keep("F16.wmax", b)
    keep("F16.tmax", hF13[0])
    line("lowest speed", f"{a:.6f} rad/s = {rpm(a):.4f} rev/min at {lF13[0] / DEG:.4f} deg")
    keep("F16.wmin", a)
    keep("F16.tmin", lF13[0])

    emit("")
    emit("  D03-F17, P104 O2: D02-F12 curve; the fastest and slowest points")
    line("fastest point (energy high)", f"{hF12[0] / DEG:.4f} deg ({hF12[1]:+.6f} J)")
    keep('F17.tmax', hF12[0])
    line("slowest point (energy low)", f"{lF12[0] / DEG:.4f} deg ({lF12[1]:+.6f} J)")
    keep('F17.tmin', lF12[0])
    line("largest net torque (slip)", f"{search_max(F12c.net, 0.0, TWO_PI, 3600)[0] / DEG:.4f} deg")
    keep('F17.torque', search_max(F12c.net, 0.0, TWO_PI, 3600)[0])

    emit("")
    emit("  D03-F18, first data (30 rad/s at 0 deg, I = 2 kg m2); section 29 has the data P105 now uses")
    w = 30.0
    we = w_exact(F2c, 2.0, 0.0, w)
    wl = lambda t: w + F2c.E(t) / (2.0 * w)
    line("exact highest speed", we(hF2[0]), "rad/s")
    keep('F18.wmax', we(hF2[0]))
    line("linearised highest speed", wl(hF2[0]), "rad/s")
    keep('F18.lmax', wl(hF2[0]))
    line("linearised error at the top", f"{100 * (wl(hF2[0]) - we(hF2[0])) / we(hF2[0]):+.4f} %")
    keep('F18.err', (wl(hF2[0]) - we(hF2[0])) / we(hF2[0]))
    line("exact lowest speed", we(lF2[0]), "rad/s")
    keep('F18.wmin', we(lF2[0]))

    emit("")
    emit("  D03-F19, P107 O4: D02-F3 curve, 120 rev/min at its fastest point, I = 10 kg m2")
    w = 120 * RPM
    Im = 2.0 * dF3 / (w * w)
    s_ = stall_angle(F3c, 10.0, hF3[0], w)
    rr = rk4(F3c, 10.0, hF3[0], w, 1e-4, hF3[0] + TWO_PI)
    agree("stall angle, P107", "energy balance / time stepping", s_, rr["th"], 1.0, 1e-6)
    line("smallest inertia that completes the cycle", Im, "kg m2")
    keep("F19.Imin", Im)
    keep("F19.w", w)
    keep("F19.th", hF3[0])
    line("energy of the flywheel at the stated point", 0.5 * 10.0 * w * w, "J")
    keep("F19.held", 0.5 * 10.0 * w * w)
    line("stall angle (forward from the reference, same turn)", s_ / DEG, "deg")
    keep("F19.stall", s_)

    emit("")
    emit("  D03-F20, P108 O4: D02 preset, midpoint 150 rev/min: the lightest flywheel with a running speed")
    w = 150 * RPM
    line("limit dE / (2 w_mid^2)", dE / (2.0 * w * w), "kg m2")
    keep('F20.Ilim', dE / (2.0 * w * w))
    keep('F20.w', w)
    line("slip: dE / w_mid^2 (coefficient 1)", dE / (w * w), "kg m2")
    keep('F20.slip', dE / (w * w))

    # ------------------------------------------------------------ cites and summary
    header("12. CHAPTER OUTPUT VALUES CITED (chapters/CH06-dynamics/reference/ch06_reference_output.txt)")
    same = sum(1 for c in CITES if c[3])
    for ln, printed, ours, ok, present in CITES:
        emit(f"  ch:L{ln:<4} printed {printed:>14}   here {ours:>14}   {'same' if ok else ('DIFFERENT' if present else 'NOT FOUND')}")
    emit(f"  {same} of {len(CITES)} same")
    if same != len(CITES):
        FAILS.append("cites")
    emit("")
    emit("  Notes on chapter values (not discrepancies):")
    for ln, printed, here, why in KNOWN:
        emit(f"  ch:L{ln:<4} {printed}: {here}; {why}")

    header("13. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale)")
    for q in sorted(WORST):
        rel, tol = WORST[q]
        emit(f"  {q:<60} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance: {len(FAILS)}")

    header("14. Intermediate steps quoted in the specification")
    line("300 rev/min in rad/s (300 x 2 pi / 60)", 300 * RPM, "rad/s")
    line("w_mid^2 at 300 rev/min", (300 * RPM) ** 2, "rad2/s2")
    line("F1: speed band w_mid C_s", 300 * RPM * 0.02, "rad/s")
    line("F2b: w_max - w_min = dE / (I w_mid)", dE / (I2b * 300 * RPM), "rad/s")
    line("F3: 2 dE_high / I", 2 * eH / I2b, "rad2/s2")
    line("F4: 60 rev/min in rad/s, squared", w4 * w4, "rad2/s2")

    revision_03()
    audit_repair()
    written_values()
    emit("END")


# ---------------------------------------------------------------- --fixtures: draft/fixtures.json (pure data)

def fx(key, unit=None, rtol=1e-9, atol=0.0, pick=None, times=1.0, scale=None, line_of=None):
    """One expected value, taken from what the run kept, with the output line that printed it."""
    value, ln = KEPT[key]
    if pick is not None:
        value = pick(value)
    if isinstance(value, (int, float)):
        value = value * times
    out = {"value": value}
    if not unit and (isinstance(value, (int, float)) or
                     (isinstance(value, list) and value and isinstance(value[0], (int, float)))):
        unit = "1"                              # dimensionless
    if unit:
        out["unit"] = unit
    out["line"] = f"d03:L{line_of or ln}"
    if not isinstance(value, str) and not (isinstance(value, list) and value and isinstance(value[0], str)):
        if scale is None:
            scale = 1.0 if isinstance(value, list) else (abs(value) or 1.0)
        out["tolerance"] = {"rtol": rtol, "atol": atol, "scale": scale}
    return out


def fixtures():
    span = TWO_PI
    tH, tL = KEPT["pre.tH"][0], KEPT["pre.tL"][0]

    def harm(mean, terms):
        return {"kind": "harmonic", "cycleSpanRad": span, "meanTorqueNm": mean,
                "harmonics": [{"order": k, "cosNm": c, "sinNm": sn} for k, c, sn in terms]}

    by_mean = {"kind": "mean"}
    pre = {"curve": harm(1000.0, [(2, 0.0, 400.0), (4, -150.0, 0.0)]), "load": by_mean}
    f2 = {"curve": harm(1500.0, [(3, 0.0, 450.0)]),
          "load": {"kind": "curve", "curve": harm(1500.0, [(1, 0.0, 180.0)])}}
    verts = [(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)]
    f3 = {"curve": {"kind": "polyline", "cycleSpanRad": span, "vertices": [[a * DEG, t] for a, t in verts]},
          "load": by_mean}
    f12 = {"curve": harm(800.0, [(1, 200.0, 0.0), (2, 0.0, 300.0)]), "load": by_mean}
    f13 = {"curve": harm(600.0, [(1, 0.0, 250.0), (2, -100.0, 0.0)]), "load": by_mean}
    f26 = {"curve": harm(1000.0, [(1, 0.0, -400.0), (2, 0.0, 200.0)]), "load": by_mean}
    rig = {"curve": {"kind": "engine", "engine": {
        "crankRadiusM": 0.04, "rodLengthM": 0.14, "reciprocatingMassKg": 0.8, "crankSpeedRadS": 100.0,
        "strokeElevationDeg": 0, "gasLoad": {"kind": "per-half-turn", "towardShaftN": [1200.0, -1200.0]}}},
        "load": by_mean}
    big = 18.0 * math.pi
    on = 0.06 * big
    press = {"curve": {"kind": "polyline", "cycleSpanRad": big, "vertices": [[0.0, 24.0], [big, 24.0]]},
             "load": {"kind": "curve", "curve": {"kind": "polyline", "cycleSpanRad": big, "vertices": [
                 [0.0, 0.0], [0.0, 400.0], [on, 400.0], [on, 0.0], [big, 0.0]]}}}

    def mid(w):
        return {"kind": "midpoint", "speedRadS": w}

    def at(angle, w):
        return {"kind": "at-angle", "angleRad": angle, "speedRadS": w}

    def params(energy, I, speed):
        return {"energy": energy, "inertiaKgM2": I, "speed": speed}

    def angle(key):
        return fx(key, "rad", atol=1e-9, scale=1.0)

    def stall(key):
        return fx(key, "rad", rtol=0.0, atol=1e-6, scale=1.0)

    def secs(key, rtol=1e-8):
        return fx(key, "s", rtol=rtol)

    def share(key):
        return fx(key, None, atol=1e-9, scale=1.0)

    def mean_share(key):
        return fx(key, None, atol=2e-8, scale=1.0)     # as loose as its parent's rtol 1e-8

    w300, w60, w90 = 300 * RPM, 60 * RPM, 90 * RPM
    I1, I2b, I4 = KEPT["F1.I"][0], KEPT["F2b.I"][0], KEPT["F4.I"][0]
    out = []

    def add(fid, purpose, inputs, expected, status="valid", codes=None):
        item = {"id": fid, "purpose": purpose, "inputs": inputs, "status": status}
        if codes:
            item["codes"] = codes
        item["expected"] = expected
        out.append(item)

    def speeds(tag, angles=True):
        e = {"speedMaxRadS": fx(tag + ".wmax", "rad/s"), "speedMinRadS": fx(tag + ".wmin", "rad/s")}
        if angles:
            e["speedMaxAngleRad"] = angle(tag + ".tmax")
            e["speedMinAngleRad"] = angle(tag + ".tmin")
        return e

    add("D03-F0", "Starter hand-check: two speeds of one flywheel",
        {"inertiaKgM2": 2.0, "speedMinRadS": 9.0, "speedMaxRadS": 11.0},
        {"fluctuationOfEnergyJ": fx("F0.dE", "J"), "speedMidRadS": fx("F0.wm", "rad/s"),
         "coefficientOfFluctuationOfSpeed": fx("F0.C")})

    table = []
    for I in (2.0, 5.0, 10.0, 20.0, 40.0, 0.2, 0.1):
        key = f"F1.table.{I}"
        row = {"inertiaKgM2": I, "status": "valid" if KEPT[key][0][1] is not None else "infeasible"}
        if row["status"] == "valid":
            row["coefficientOfFluctuationOfSpeed"] = fx(key, pick=lambda t: t[0])
            row["speedMinRadS"] = fx(key, "rad/s", pick=lambda t: t[1])
            row["speedMaxRadS"] = fx(key, "rad/s", pick=lambda t: t[2])
        else:
            row["codes"] = ["D03.no-running-speed"]
            row["line"] = f"d03:L{KEPT[key][1]}"
        table.append(row)
    add("D03-F1", "Size the flywheel of the preset; what-if table",
        {"energy": pre, "speed": mid(w300), "allowedCoefficient": 0.02},
        {"fluctuationOfEnergyJ": fx("F1.dE", "J"), "speedMidRadS": fx("F1.wm", "rad/s"),
         "inertiaKgM2": fx("F1.I", "kg m2"), "speedMaxRadS": fx("F1.wmax", "rad/s"),
         "speedMinRadS": fx("F1.wmin", "rad/s"), "flywheelEnergyAtMidJ": fx("F1.Ek", "J"),
         "inertiaAtCoefficient004KgM2": fx("F1.Ipm", "kg m2"),
         "coefficientAtHalfInertia": fx("F1.C.0.5"), "coefficientAtDoubleInertia": fx("F1.C.2.0"),
         "smallestInertiaKgM2": fx("F1.Ilim", "kg m2"), "whatIf": table})

    for tag, I in (("F2a", I1), ("F2b", I2b)):
        e = speeds(tag)
        e["coefficientOfFluctuationOfSpeed"] = fx(tag + ".C")
        e["largestLinearisedDifferenceRadS"] = fx(tag + ".dd", "rad/s", rtol=1e-6)
        e["cycleTimeS"] = secs(tag + ".tc")
        e["timeMeanSpeedRadS"] = fx(tag + ".tmean", "rad/s", rtol=1e-8)
        e["timeMeanLessMidpointShare"] = mean_share(tag + ".share")
        add("D03-" + tag, "The speed curve, midpoint stated", params(pre, I, mid(w300)), e)

    add("D03-F3", "Speed stated at an angle", params(pre, I2b, at(0.0, w300)),
        {"speedMaxRadS": fx("F3.wmax", "rad/s"), "speedMinRadS": fx("F3.wmin", "rad/s"),
         "speedLinearisedAtMaxRadS": fx("F3.lmax", "rad/s"), "speedLinearisedAtMinRadS": fx("F3.lmin", "rad/s"),
         "linearisedErrorAtMaxShare": share("F3.errTop"), "linearisedErrorAtMinShare": share("F3.errBottom"),
         "coefficientOfFluctuationOfSpeed": fx("F3.C"), "speedMidRadS": fx("F3.mid", "rad/s")})

    add("D03-F4", "Stall from the fastest point", params(pre, I4, at(tH, w60)),
        {"smallestInertiaKgM2": fx("F4.Imin", "kg m2"), "flywheelEnergyAtReferenceJ": fx("F4.held", "J"),
         "stallAngleRad": stall("F4.stall"), "timeToStallS": secs("F23.F4.stallTime", 1e-7)},
        "event-limited", ["D03.stall"])

    add("D03-F4b", "Stall, a preset that breaks the equal inertias", params(pre, 8.0, at(tH, w90)),
        {"smallestInertiaKgM2": fx("F4b.Imin", "kg m2"), "flywheelEnergyAtReferenceJ": fx("F4b.held", "J"),
         "stallAngleRad": stall("F4b.stall"),
         "stallAngleAtFourFifthsOfSmallestRad": stall("F4b.ratio")},
        "event-limited", ["D03.stall"])

    add("D03-F5", "No running speed", params(pre, KEPT["F5.I"][0], mid(w60)),
        {"mostEnergyBetweenTheBandEndsJ": fx("F5.most", "J"),
         "formulaCoefficient": fx("F5.C"), "formulaLowestSpeedRadS": fx("F5.wmin", "rad/s")},
        "infeasible", [KEPT["F5.status"][0]])

    add("D03-F6", "Cast-iron rim (optional)",
        {"inertiaKgM2": I1, "meanRadiusM": 0.45, "densityKgM3": 7200.0, "widthToThicknessRatio": 2.0,
         "speedRadS": KEPT["F1.wmax"][0]},
        {"massKg": fx("F6.m", "kg"), "sectionM2": fx("F6.A", "m2"), "thicknessM": fx("F6.t", "m"),
         "widthM": fx("F6.t", "m", times=2.0), "rimSpeedMS": fx("F6.v", "m/s"),
         "hoopStressPa": fx("F6.sig", "Pa"), "rimSpeedAt6MPaMS": fx("F6.v6", "m/s")})

    add("D03-F7", "The size of the usual idealisation on the engine rig", params(rig, 0.05, mid(100.0)),
        {"fluctuationOfEnergyJ": fx("F7.dE", "J"), "speedMinRadS": fx("F7.lo", "rad/s"),
         "speedMaxRadS": fx("F7.hi", "rad/s"), "coefficientOfFluctuationOfSpeed": fx("F7.C"),
         "referenceOnlyWorkPerTurnJ": fx("F7.W", "J"),
         "referenceOnlyWithMovingMassMinRadS": fx("F7.lom", "rad/s", rtol=1e-8),
         "referenceOnlyWithMovingMassMaxRadS": fx("F7.him", "rad/s", rtol=1e-8),
         "referenceOnlyWithMovingMassCoefficient": fx("F7.Cm", rtol=1e-7),
         "referenceOnlyUsualExcessShare": fx("F7.share", atol=1e-6, scale=1.0)})

    add("D03-F7b", "The inertia D05 cites",
        {"helper": "inertiaFor", "fluctuationOfEnergyJ": KEPT["F7b.dE"][0], "speedMidRadS": KEPT["F7b.w"][0],
         "coefficient": 0.04},
        {"inertiaKgM2": fx("F7b.I", "kg m2"), "speedMinRadS": fx("F7b.wmin", "rad/s"),
         "speedMaxRadS": fx("F7b.wmax", "rad/s")})

    add("D03-F8", "Size a flywheel on a straight-line curve",
        {"energy": f3, "speed": mid(KEPT["F8.w"][0]), "allowedCoefficient": 0.03},
        {"inertiaKgM2": fx("F8.I", "kg m2"), "speedMinRadS": fx("F8.wmin", "rad/s"),
         "speedMaxRadS": fx("F8.wmax", "rad/s")})

    e = speeds("F9")
    e["coefficientOfFluctuationOfSpeed"] = fx("F9.C")
    add("D03-F9", "Speeds with a changing load", params(f2, 6.0, mid(KEPT["F9.w"][0])), e)

    add("D03-F10", "Exact and linearised", params(f13, 3.0, at(0.0, KEPT["F10.w"][0])),
        {"speedMaxRadS": fx("F10.wmax", "rad/s"), "speedMinRadS": fx("F10.wmin", "rad/s"),
         "speedLinearisedAtMaxRadS": fx("F10.lmax", "rad/s"),
         "speedLinearisedAtMinRadS": fx("F10.lmin", "rad/s"), "linearisedErrorAtMaxShare": share("F10.err")})

    add("D03-F11", "Cycle time and time mean", params(pre, 2.0, mid(KEPT["F11.w"][0])),
        {"coefficientOfFluctuationOfSpeed": fx("F11.C"), "speedMinRadS": fx("F11.wmin", "rad/s"),
         "speedMaxRadS": fx("F11.wmax", "rad/s"), "cycleTimeS": secs("F11.tc"),
         "timeMeanSpeedRadS": fx("F11.tmean", "rad/s", rtol=1e-8),
         "timeMeanLessMidpointShare": mean_share("F11.share")})

    add("D03-F12", "Stall with a changing load", params(f2, 6.0, at(KEPT["F12.th"][0], KEPT["F12.w"][0])),
        {"smallestInertiaKgM2": fx("F12.Imin", "kg m2"), "flywheelEnergyAtReferenceJ": fx("F12.held", "J"),
         "stallAngleRad": stall("F12.stall")}, "event-limited", ["D03.stall"])

    add("D03-F13", "Steel rim (optional)",
        {"inertiaKgM2": 10.0, "meanRadiusM": 0.3, "densityKgM3": 7850.0, "widthToThicknessRatio": 2.0,
         "speedRadS": KEPT["F13.w"][0]},
        {"massKg": fx("F13.m", "kg"), "sectionM2": fx("F13.A", "m2"), "thicknessM": fx("F13.t", "m"),
         "widthM": fx("F13.t", "m", times=2.0), "rimSpeedMS": fx("F13.v", "m/s"),
         "hoopStressPa": fx("F13.sig", "Pa")})

    add("D03-F14", "Coefficient from a flywheel", params(f2, 8.0, mid(KEPT["F14.w"][0])),
        {"coefficientOfFluctuationOfSpeed": fx("F14.C"), "slipRevPerMinAsRadPerS": fx("F14.slip")})

    add("D03-F15", "Above-and-below wording", {"energy": f3, "speed": mid(KEPT["F15.w"][0]),
                                              "allowedCoefficient": 0.03},
        {"inertiaKgM2": fx("F15.I", "kg m2"), "slipHalfSpreadInertiaKgM2": fx("F15.slip", "kg m2")})

    e = speeds("F16")
    e["coefficientOfFluctuationOfSpeed"] = fx("F16.C")
    add("D03-F16", "Highest and lowest speeds", params(f13, 4.0, mid(KEPT["F16.w"][0])), e)

    add("D03-F17", "Where the fastest and slowest points are (any flywheel)", params(f12, 20.0, mid(w300)),
        {"speedMaxAngleRad": angle("F17.tmax"), "speedMinAngleRad": angle("F17.tmin"),
         "secondSpeedMinAngleRad": angle("F17.tmin2"),
         "largestNetTorqueAngleRad": fx("F17.torque", "rad", rtol=0.0, atol=1e-6, scale=1.0)})

    add("D03-F18", "Exact and linearised, moderate change", params(f2, 2.0, at(0.0, 20.0)),
        {"speedMaxRadS": fx("F18.wmax", "rad/s"), "speedMinRadS": fx("F18.wmin", "rad/s"),
         "speedLinearisedAtMaxRadS": fx("F18.lmax", "rad/s"), "linearisedErrorAtMaxShare": share("F18.err")})

    add("D03-F19", "Stall late in the turn", params(f3, 10.0, at(KEPT["F19.th"][0], KEPT["F19.w"][0])),
        {"smallestInertiaKgM2": fx("F19.Imin", "kg m2"), "flywheelEnergyAtReferenceJ": fx("F19.held", "J"),
         "stallAngleRad": stall("F19.stall")}, "event-limited", ["D03.stall"])

    add("D03-F20", "The lightest flywheel that can run", params(pre, 20.0, mid(KEPT["F20.w"][0])),
        {"smallestInertiaKgM2": fx("F20.Ilim", "kg m2"), "slipCoefficientOneKgM2": fx("F20.slip", "kg m2")})

    e = {"breakpointsRad": fx("F21.breakpoints", "rad", atol=1e-9)}
    for tag in ("sized", "light"):
        k = "F21." + tag
        e[tag] = {"inertiaKgM2": fx(k + ".I", "kg m2"), "speedMinRadS": fx(k + ".wmin", "rad/s"),
                  "speedMaxRadS": fx(k + ".wmax", "rad/s"), "cycleTimeS": secs(k + ".tc"),
                  "timeMeanSpeedRadS": fx(k + ".tmean", "rad/s", rtol=1e-8)}
    add("D03-F21", "Cycle time on a straight-line curve",
        {"energy": f3, "speed": mid(240 * RPM), "allowedCoefficients": {"sized": 0.03, "light": 0.4}}, e)

    add("D03-F22", "A press stroke with jumps",
        {"energy": press, "speed": mid(270 * RPM), "allowedCoefficient": 0.1,
         "punchEndAngleRad": on,
         "second": {"inertiaKgM2": KEPT["F22.Is"][0], "speed": at(0.0, 270 * RPM), "status": "event-limited",
                    "codes": ["D03.stall"]}},
        {"fluctuationOfEnergyJ": fx("F22.dE", "J"), "inertiaKgM2": fx("F22.I", "kg m2"),
         "speedMinRadS": fx("F22.wmin", "rad/s"), "speedMaxRadS": fx("F22.wmax", "rad/s"),
         "cycleTimeS": secs("F22.tc"), "timeFromRefAtPunchEndS": secs("F22.punch"),
         "second": {"inertiaKgM2": fx("F22.Is", "kg m2"), "smallestInertiaKgM2": fx("F22.Imin", "kg m2"),
                    "stallAngleRad": stall("F22.stall"), "timeToStallS": secs("F22.stallTime", 1e-7)}})

    cases = []
    for tag, I, speed in (("F2a", I1, mid(w300)), ("F2b", I2b, mid(w300))):
        cases.append({"inputs": params(pre, I, speed), "speedAtZeroRadS": fx(f"F23.{tag}.w0", "rad/s"),
                      "queries": [{"thetaRad": d * DEG, "timeFromRefS": secs(f"F23.{tag}.{d}")}
                                  for d in (90, 180, 360)]})
    cases.append({"inputs": params(pre, I2b, at(0.0, w300)),
                  "queries": [{"thetaRad": math.pi, "timeFromRefS": secs("F23.F3.180")}]})
    cases.append({"inputs": params(pre, I4, at(tH, w60)), "status": "event-limited", "codes": ["D03.stall"],
                  "queries": [{"thetaRad": 120 * DEG, "timeFromRefS": secs("F23.F4.120")}]})
    cases.append({"inputs": params(pre, 12.0, at(tH, w90)),
                  "queries": [{"thetaRad": 0.0, "timeFromRefS": secs("F23.wrap")}]})
    add("D03-F23", "Time from the reference angle", {"query": "d03Query"}, {"cases": cases})

    add("D03-F24", "speedAfter",
        {"helper": "speedAfter", "inertiaKgM2": 30.0, "speedBeforeRadS": 320 * RPM},
        {"speedBeforeRadS": fx("F24.w1", "rad/s"), "energyHeldJ": fx("F24.held", "J"),
         "calls": [
             {"speedBeforeRadS": 320 * RPM, "energyGivenJ": 6240.0, "speedRadS": fx("F24.w2", "rad/s")},
             {"speedBeforeRadS": KEPT["F24.w2"][0], "energyGivenJ": -6240.0, "speedRadS": fx("F24.w3", "rad/s")},
             {"speedBeforeRadS": 320 * RPM, "energyGivenJ": 17000.0, "status": "event-limited",
              "codes": [KEPT["F24.over"][0]], "line": f"d03:L{KEPT['F24.over'][1]}"},
             {"speedBeforeRadS": 320 * RPM, "energyGivenJ": KEPT["F24.held"][0], "status": "event-limited",
              "codes": [KEPT["F24.all"][0]], "line": f"d03:L{KEPT['F24.all'][1]}"}]})

    add("D03-F25", "Exactly at the limit", params(pre, KEPT["F25.I"][0], at(tH, w60)),
        {"stallAngleRad": stall("F25.stall"),
         "timeFromRefAtStall": {"status": "singular", "line": f"d03:L{KEPT['F25.stall'][1] + 3}"}},
        "event-limited", ["D03.stall"])

    add("D03-F26", "Time mean above the midpoint", params(f26, KEPT["F26.I"][0], mid(w300)),
        {"fluctuationOfEnergyJ": fx("F26.dE", "J"), "inertiaKgM2": fx("F26.I", "kg m2"),
         "speedMinRadS": fx("F26.wmin", "rad/s"), "speedMaxRadS": fx("F26.wmax", "rad/s"),
         "cycleTimeS": secs("F26.tc"), "timeMeanSpeedRadS": fx("F26.tmean", "rad/s", rtol=1e-8),
         "timeMeanLessMidpointShare": mean_share("F26.share")})

    refused = ({"inertiaKgM2": 0.0}, {"speedRadS": 0.0}, {"helper": "inertiaFor", "coefficient": 2.0},
               {"angleRad": span, "cycleSpanRad": span})
    for n, inputs in enumerate(refused, 1):
        codes, ln = KEPT[f"F27-{n}"]
        add(f"D03-F27-{n}", "Refused input", inputs, {"line": f"d03:L{ln}"}, "invalid-input", codes)

    add("D03-F28", "Heavier and slower: the factor in the coefficient",
        {"energy": pre, "speed": mid(w300), "inertiaKgM2": I1,
         "changed": {"inertiaKgM2": 3.0 * I1, "speed": mid(w300 / 2.0)}},
        {"coefficientOfFluctuationOfSpeed": fx("F28.before"),
         "changedCoefficientOfFluctuationOfSpeed": fx("F28.after"), "coefficientRatio": fx("F28.ratio")})

    add("D03-F29", "Time mean against the midpoint on a straight-line curve", params(f3, 4.0, mid(KEPT["F29.w"][0])),
        {"coefficientOfFluctuationOfSpeed": fx("F29.C"), "cycleTimeS": secs("F29.tc"),
         "timeMeanSpeedRadS": fx("F29.tmean", "rad/s", rtol=1e-8),
         "timeMeanLessMidpointShare": mean_share("F29.share")})

    return {"topic": "D03", "title": "Flywheel sizing and speed", "ssotRevision": "0.3",
            "status": "draft: Phase B, written on the owner's instruction of 24 December 2026; not a scope review, "
                      "source check or faculty approval",
            "generatedBy": "reference/d03_reference.py --fixtures (pure data; do not edit by hand)",
            "lineSource": "reference/d03_reference_output.txt; 'd03:Ln' is line n, the line that prints the value",
            "convention": "D-xy-ccw-v1; SI; angles in rad; shares and coefficients as fractions",
            "toleranceRule": "a numeric value passes when |actual - expected| <= atol + rtol * scale (lists value "
                             "by value). Statuses and codes are exact. A line may print degrees or rev/min where "
                             "the data is in rad or rad/s",
            "fixtures": out,
            "written": WRITTEN}


if __name__ == "__main__":
    main()
    text = "\n".join(OUT) + "\n"
    if "--check" in sys.argv:
        with open(OUTFILE, encoding="utf-8") as fh:
            ok = fh.read() == text
        print("output file identical" if ok else "output file DIFFERS")
        sys.exit(0 if ok and not FAILS else 1)
    if "--fixtures" in sys.argv and not FAILS:
        os.makedirs(os.path.dirname(FIXFILE), exist_ok=True)
        with open(FIXFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(json.dumps(fixtures(), indent=2, ensure_ascii=False) + "\n")
    sys.stdout.write(text)
    if "--write" in sys.argv:
        with open(OUTFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
    sys.exit(1 if FAILS else 0)
