#!/usr/bin/env python3
"""D06 Intermittent machines: independent reference numbers.

DRAFT. Written for the topic specification topics/D06-intermittent-machines/SSOT.md
(revision 0.3). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts or from any other topic's script (D01, D02 and D03
included); it reads one chapter output file only to check that the values the
specification cites from it print the same digits here.

Run:   py -3.11 -B d06_reference.py            (prints the report)
       py -3.11 -B d06_reference.py --write    (also writes d06_reference_output.txt)
       py -3.11 -B d06_reference.py --check    (fails unless the file on disk is identical)
       py -3.11 -B d06_reference.py --fixtures (also writes ../draft/fixtures.json, each value
                                                taken at the moment its line was printed)

Convention D-xy-ccw-v1. The angle is the flywheel shaft's angle, counter-clockwise; one
operation is one cycle of the machine. Torques on the flywheel shaft, counter-clockwise
positive: the motor drives (+), the operation loads (-). Energies in J, inertia in kg m2,
speeds in rad/s (rev/min shown), times in s.

Routes, written separately here:
  A  bookkeeping in closed form: force times distance, shares of the cycle, motor energy,
     the flywheel's share, the midpoint identity and the energy balance of the flywheel;
  B  numbers that do not use route A: Simpson quadrature of the punch force over its travel,
     exact segment integration of the net torque on the flywheel shaft with a direct search
     for its extremes, bisection, and fourth-order Runge-Kutta time stepping through the
     operation and the recharge (in time and, where stated, in angle).
"""

import json
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d06_reference_output.txt")
CHAPTER_OUT = os.path.normpath(os.path.join(
    HERE, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_reference_output.txt"))
TWO_PI = 2.0 * math.pi
DEG = math.pi / 180.0
RPM = TWO_PI / 60.0

OUT, WORST, CITES, KNOWN, FAILS = [], {}, [], [], []
FIXFILE = os.path.normpath(os.path.join(HERE, "..", "draft", "fixtures.json"))
KEPT = {}           # name -> (value, number of the line that printed it), for --fixtures


def keep(key, value):
    """Remember a value and the number of the output line just emitted (read by --fixtures)."""
    KEPT[key] = (value, len(OUT))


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


def simpson(f, a, b, n):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3.0


class Net:
    """Net torque on the flywheel shaft on straight lines through (angle, torque); a jump is two
    vertices at one angle. E(theta) exact by segments; extremes by a direct search of E."""

    def __init__(self, verts):
        self.v = verts
        self.span = verts[-1][0]

    def net(self, t):
        for (a0, y0), (a1, y1) in zip(self.v, self.v[1:]):
            if a0 <= t <= a1 and a1 > a0:
                return y0 + (y1 - y0) * (t - a0) / (a1 - a0)
        return self.v[-1][1]

    def E(self, t):
        acc = 0.0
        for (a0, y0), (a1, y1) in zip(self.v, self.v[1:]):
            if a1 == a0:
                continue
            if t >= a1:
                acc += 0.5 * (y0 + y1) * (a1 - a0)
            else:
                u = max(0.0, t - a0)
                acc += y0 * u + 0.5 * (y1 - y0) / (a1 - a0) * u * u
                break
        return acc

    def extremes(self, n=64800):
        """Route B: sample E on a fine grid, then refine each extreme by golden-section."""
        best_hi, best_lo = (0.0, self.E(0.0)), (0.0, self.E(0.0))
        h = self.span / n
        for i in range(n + 1):
            t = i * h
            e = self.E(t)
            if e > best_hi[1]:
                best_hi = (t, e)
            if e < best_lo[1]:
                best_lo = (t, e)
        return refine(self.E, best_hi, h, 1), refine(self.E, best_lo, h, -1)


def refine(f, pt, h, sign):
    lo, hi = max(0.0, pt[0] - h), pt[0] + h
    g = (math.sqrt(5.0) - 1.0) / 2.0
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    for _ in range(200):
        if sign * f(c) > sign * f(d):
            hi, d = d, c
            c = hi - g * (hi - lo)
        else:
            lo, c = c, d
            d = lo + g * (hi - lo)
    t = 0.5 * (lo + hi)
    v = f(t)
    return (t, v) if sign * v >= sign * pt[1] else pt


def rk4_time(acc, I, w0, th_end, dt, stop_zero=True):
    """Route B: march I dw/dt = acc(theta, w), dtheta/dt = w from theta 0 until theta_end or w = 0.
    Returns (time, w at the end, theta at the end, stalled?)."""
    t, th, w = 0.0, 0.0, w0
    f = lambda th_, w_: acc(th_, w_) / I
    while True:
        k1t, k1w = w, f(th, w)
        k2t, k2w = w + 0.5 * dt * k1w, f(th + 0.5 * dt * k1t, w + 0.5 * dt * k1w)
        k3t, k3w = w + 0.5 * dt * k2w, f(th + 0.5 * dt * k2t, w + 0.5 * dt * k2w)
        k4t, k4w = w + dt * k3w, f(th + dt * k3t, w + dt * k3w)
        th1 = th + dt * (k1t + 2 * k2t + 2 * k3t + k4t) / 6.0
        w1 = w + dt * (k1w + 2 * k2w + 2 * k3w + k4w) / 6.0
        if stop_zero and w1 <= 0.0:
            # cubic Hermite in the last step for the stall
            a0, a1 = f(th, w), f(th1, max(w1, 0.0))
            herm = lambda s, p0, p1, d0, d1: ((2 * s ** 3 - 3 * s ** 2 + 1) * p0 + (s ** 3 - 2 * s ** 2 + s) * dt * d0
                                              + (-2 * s ** 3 + 3 * s ** 2) * p1 + (s ** 3 - s ** 2) * dt * d1)
            s = bisect(lambda s: herm(s, w, w1, a0, a1), 0.0, 1.0)
            return t + s * dt, 0.0, herm(s, th, th1, w, w1), True
        if th1 >= th_end:
            # one partial step that lands exactly on th_end (bisect on the step length)
            def land(h):
                k1t, k1w = w, f(th, w)
                k2t, k2w = w + 0.5 * h * k1w, f(th + 0.5 * h * k1t, w + 0.5 * h * k1w)
                k3t, k3w = w + 0.5 * h * k2w, f(th + 0.5 * h * k2t, w + 0.5 * h * k2w)
                k4t, k4w = w + h * k3w, f(th + h * k3t, w + h * k3w)
                return th + h * (k1t + 2 * k2t + 2 * k3t + k4t) / 6.0, w + h * (k1w + 2 * k2w + 2 * k3w + k4w) / 6.0
            h = bisect(lambda h: land(h)[0] - th_end, 0.0, dt)
            return t + h, land(h)[1], th_end, False
        t, th, w = t + dt, th1, w1


def rk4_angle(acc, I, w0, th_end, n):
    """Route B': march in angle: d(w)/dtheta = acc / (I w), dt/dtheta = 1 / w."""
    h = th_end / n
    th, w, t = 0.0, w0, 0.0
    g = lambda th_, w_: (acc(th_, w_) / (I * w_), 1.0 / w_)
    for _ in range(n):
        k1 = g(th, w)
        k2 = g(th + h / 2, w + h / 2 * k1[0])
        k3 = g(th + h / 2, w + h / 2 * k2[0])
        k4 = g(th + h, w + h * k3[0])
        w += h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6.0
        t += h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6.0
        th += h
    return t, w


# ---------------------------------------------------------------- D06 bookkeeping (route A)

def punch(d, t, tau, stroke):
    fmax = tau * math.pi * d * t
    return fmax, 0.5 * fmax * t, t / (2.0 * stroke)


def press(E, f, tc, turns):
    """Steady-torque motor, rectangular pulse in angle: returns the bookkeeping on the flywheel shaft."""
    P = E / tc
    Em = E * f
    span = TWO_PI * turns
    thp = f * span
    Tm = E / span
    Tp = E / thp
    return dict(P=P, Em=Em, dE=E - Em, span=span, thp=thp, Tm=Tm, Tp=Tp)


def band(dE, I, wm):
    C = dE / (I * wm * wm)
    return C, wm * (1.0 + C / 2.0), wm * (1.0 - C / 2.0)


def band_B(dE, I, wm):
    """Route B: the starting speed by bisection so that the midpoint of it and the speed after the punch is wm."""
    g = lambda w: 0.5 * (w + math.sqrt(max(0.0, w * w - 2.0 * dE / I))) - wm
    lo = math.sqrt(2.0 * dE / I)
    if g(lo) > 0:
        return None
    w1 = bisect(g, lo, 4.0 * wm + lo)
    return w1, math.sqrt(w1 * w1 - 2.0 * dE / I)


def rect_net(pr):
    return Net([(0.0, pr["Tm"] - pr["Tp"]), (pr["thp"], pr["Tm"] - pr["Tp"]), (pr["thp"], pr["Tm"]), (pr["span"], pr["Tm"])])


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


# ---------------------------------------------------------------- revision 0.3: appended sections

def revision_03(Eh, f, tc, pr, I1, w1, w2, wm, E9, I12, p12, w12):
    before = len(FAILS)
    span, thp, Tp = pr["span"], pr["thp"], pr["Tp"]

    # ------------------------------------------------------------ F25
    header("14. D06-F25, the F1 press with a 1000 W steady-torque motor: power to spare")
    P25 = 1000.0
    T = P25 * tc / span
    Em = T * thp
    dE = Eh - Em
    th_off = Eh / T
    C, a, b = band(dE, I1, wm)
    net = Net([(0.0, T - Tp), (thp, T - Tp), (thp, T), (th_off, T), (th_off, 0.0), (span, 0.0)])
    (_, hi), (_, lo) = net.extremes()
    agree("flywheel's share, F25", "E - T theta_p / segment integral and search", dE, hi - lo, Eh, 1e-12)
    agree("cycle balance, F25", "net work over the cycle / zero", net.E(span), 0.0, Eh, 1e-12)
    t_p = 2 * thp / (a + b)
    t_r = 2 * (th_off - thp) / (a + b)
    t_i = (span - th_off) / a
    sA, wA, _, _ = rk4_time(lambda th, w: T - Tp, I1, a, thp, 1e-4)
    sB, wB, _, _ = rk4_time(lambda th, w: T, I1, wA, th_off - thp, 1e-4)
    sC, _, _, _ = rk4_time(lambda th, w: 0.0, I1, wB, span - th_off, 1e-4)
    agree("cycle time, F25", "constant net torque on each part / time stepping", t_p + t_r + t_i, sA + sB + sC, tc, 1e-10)
    line("motor torque P t_c / cycle angle", T, "N m")
    keep("F25.T", T)
    line("motor energy during the punch, T theta_p", Em, "J")
    keep("F25.Em", Em)
    line("flywheel's share E - T theta_p", dE, "J")
    keep("F25.dE", dE)
    line("angle at which the flywheel is full again", f"{th_off / DEG:.4f} deg of {span / DEG:.0f} deg")
    keep("F25.off", th_off)
    line("speed before / after the punch", f"{a:.6f} / {b:.6f} rad/s = {rpm(a):.4f} / {rpm(b):.4f} rev/min")
    keep("F25.w1", a); keep("F25.w2", b)
    line("coefficient with F1's flywheel", C)
    keep("F25.C", C)
    line("punch time / recharge time / idle time", f"{t_p:.6f} / {t_r:.6f} / {t_i:.6f} s")
    keep("F25.tr", t_r); keep("F25.ti", t_i)
    line("cycle time (shorter than the 2 s asked)", t_p + t_r + t_i, "s")
    keep("F25.tc", t_p + t_r + t_i)

    # ------------------------------------------------------------ F26
    header("15. D06-F26, the F5 riveter with a rivet every 5 s: power to spare, and a motor that needs no flywheel")
    P5, E5, to5, I5, w5, t5 = 2200.0, 8000.0, 0.8, 30.0, 320 * RPM, 5.0
    dE5 = E5 - P5 * to5
    tr5 = dE5 / P5
    ti5 = t5 - to5 - tr5
    agree("cycle balance, F26", "motor energy over the working time / energy of the rivet", P5 * (to5 + tr5), E5, E5, 1e-12)
    line("recharge time / idle time, 2.2 kW", f"{tr5:.6f} / {ti5:.6f} s")
    keep("F26.tr", tr5); keep("F26.ti", ti5)
    line("just enough motor for a rivet every 5 s: power", E5 / t5, "W")
    keep("F26.Pb", E5 / t5)
    line("  flywheel's share with it", E5 - E5 / t5 * to5, "J")
    keep("F26.dEb", E5 - E5 / t5 * to5)
    line("  speed after the rivet with it", f"{math.sqrt(w5 ** 2 - 2 * (E5 - E5 / t5 * to5) / I5):.6f} rad/s")
    keep("F26.w2b", math.sqrt(w5 ** 2 - 2 * (E5 - E5 / t5 * to5) / I5))
    Pbig = 12000.0
    line("12 kW motor: motor energy in 0.8 s if it gave full power", Pbig * to5, "J")
    line("  flywheel's share max(0, E - P t_op)", max(0.0, E5 - Pbig * to5), "J")
    keep("F26.dEbig", max(0.0, E5 - Pbig * to5))
    line("  idle time t_c - t_op", t5 - to5, "s")
    keep("F26.tibig", t5 - to5)
    line("  fastest steady rate min(P / E, 1 / t_op)", 3600 * min(Pbig / E5, 1.0 / to5), "rivets an hour")
    keep("F26.ratebig", min(Pbig / E5, 1.0 / to5))

    # ------------------------------------------------------------ F27
    header("16. D06-F27, the F5 riveter with a flywheel too light: 10 kg m2")
    I27 = 10.0
    k27 = 0.5 * I27 * w5 ** 2
    drain = E5 / to5 - P5
    ts = k27 / drain
    led = lambda t_: k27 - simpson(lambda x: drain, 0.0, t_, 200)
    agree("stall time, F27", "energy held / net power / bisection on the energy ledger", ts, bisect(led, 0.0, to5), to5, 1e-12)
    Imin = 2 * dE5 / w5 ** 2
    agree("smallest inertia, F27", "2 dE / w^2 / bisection", Imin, bisect(lambda I: 0.5 * I * w5 ** 2 - dE5, 1.0, 100.0), Imin, 1e-12)
    line("energy held before the rivet", k27, "J")
    keep("F27.held", k27)
    line("energy the rivet takes from the flywheel", dE5, "J")
    keep("F27.need", dE5)
    line("net power out of the flywheel E / t_op - P", drain, "W")
    line("stall time from the start of the rivet", ts, "s")
    keep("F27.t", ts)
    line("smallest inertia that gets through", Imin, "kg m2")
    keep("F27.Imin", Imin)

    # ------------------------------------------------------------ F28, F29
    header("17. D06-F28, the triangular pulse entered at 270 rev/min: smallest flywheel; D06-F29, plate thicker than the stroke")
    Tm = pr["Tm"]
    pk = 2.0 * Eh / thp
    tri = Net([(0.0, Tm), (0.5 * thp, Tm - pk), (thp, Tm), (span, Tm)])
    (_, hi), (_, lo) = tri.extremes()
    elow = -(Eh - Tm * thp) - 0.25 * thp * Tm * Tm / pk
    agree("lowest stored energy, F28", "end of pulse less the last triangle / segment search", elow, lo, Eh, 1e-12)
    line("stored energy highest / lowest, from 0 at the start of the pulse", f"{hi:+.6f} / {lo:+.6f} J")
    keep("F28.hi", hi); keep("F28.lo", lo)
    line("fall of stored energy from the start E(0) - E_min", -lo, "J")
    line("smallest inertia from 270 rev/min at the start: 2 (E(0) - E_min) / w^2", -2 * lo / wm ** 2, "kg m2")
    keep("F28.Imin", -2 * lo / wm ** 2)
    line("2 dE / w^2 (too large for a triangle)", 2 * (hi - lo) / wm ** 2, "kg m2")
    line("F29: plate 30 mm, stroke 10 mm, hole 40 mm", "invalid-input: D06.plate-too-thick" if 0.030 > 0.010 else "valid")
    keep("F29", "invalid-input")

    # ------------------------------------------------------------ Experiment at I = 16
    header("18. Experiment D06-A002 with the flywheel its control holds: I = 16 kg m2, 270 rev/min at the midpoint")
    for tt in (0.008, 0.012, 0.016, 0.020):
        _, E_, f_ = punch(0.020, tt, 300e6, 0.100)
        d_ = E_ * (1 - f_)
        C_, a_, b_ = band(d_, 16.0, wm)
        line(f"plate {tt * 1000:.0f} mm: coefficient, speeds", f"{C_:.6f}, {rpm(a_):.3f} to {rpm(b_):.3f} rev/min")
        keep(f"A002.{tt * 1000:.0f}", (C_, a_, b_))

    # ------------------------------------------------------------ slips
    header("19. Slip values for the practice problems and assessment items")
    d, t, tau, st = 0.025, 0.010, 350e6, 0.080
    line("P002 slip: radius in the sheared area, tau pi (d/2) t", tau * math.pi * d / 2 * t / 1000, "kN")
    line("P002 slip: face of the hole, tau pi d^2 / 4", tau * math.pi * d * d / 4 / 1000, "kN")
    line("P002 slip: energy with no half", tau * math.pi * d * t * t, "J")
    line("P004 slip: E / 20 (holes, not seconds)", E9 / 20.0, "W")
    f6 = t / (2 * st)
    d6 = E9 * (1 - f6)
    w6 = 300 * RPM
    line("P006 slip: share t / s", t / st)
    line("P006 slip: motor / flywheel with share t / s", f"{E9 * t / st:.4f} / {E9 * (1 - t / st):.4f} J")
    line("P006 slip: inertia with the whole energy of the hole", E9 / (0.08 * w6 ** 2), "kg m2")
    line("P006 slip: inertia with C_s = 0.04 (8 % halved)", d6 / (0.04 * w6 ** 2), "kg m2")
    line("P006 slip: inertia with rev/min", d6 / (0.08 * 300.0 ** 2), "kg m2")
    line("P006 slip: speeds with 8 % each side", f"{300 * 1.08:.0f} / {300 * 0.92:.0f} rev/min")
    wa, wb = 300 * RPM, 285 * RPM
    line("P008 slip: motor P t_c over the cut as P t_c", 1500.0 * 2.0, "J")
    line("P008 slip: inertia with the whole 3000 J", 2 * 3000.0 / (wa ** 2 - wb ** 2), "kg m2")
    line("P008 slip: inertia with rev/min", 2 * 2400.0 / (300.0 ** 2 - 285.0 ** 2), "kg m2")
    w10 = 300 * RPM
    w10s = math.sqrt(w10 ** 2 - 2 * 5000.0 / 20.0)
    line("P010 slip: whole 5 kJ from the flywheel: speed after", f"{w10s:.6f} rad/s = {rpm(w10s):.4f} rev/min")
    line("P010 slip: recharge of the whole 5 kJ", 5000.0 / 1500.0, "s")
    line("P010 slip: rate from the recharge alone, 3600 / t_r", 3600.0 / (4250.0 / 1500.0), "rivets an hour")
    k = 0.5 * (0.1 * I12) * w12 ** 2
    line("P012 slip: energy held without the half", 2 * k, "J")
    line("P012 slip: stall angle from the punch torque alone", k / p12["Tp"] / DEG, "deg")
    line("P012 slip: smallest inertia from the whole energy", 2 * E9 / w12 ** 2, "kg m2")
    line("P101 slip: radius in the sheared area", 400e6 * math.pi * 0.008 * 0.008 * 0.008 * 0.5, "J")
    line("P102 slip: 1200 J / 45", 1200.0 / 45.0, "W")
    line("P103 slip: motor / flywheel with no motor during the hole", "0 / 1800 J")
    line("P104 old data (see 25): slip, C_s = 0.025", 1800.0 * 0.92 / (0.025 * (250 * RPM) ** 2), "kg m2")
    line("P105 slip: energy grows like the thickness", 15.0 / 10.0)
    line("P105 slip: energy grows like its cube", (15.0 / 10.0) ** 3)
    line("P106 slip: speed after with P t_op left out, rad/s", math.sqrt((280 * RPM) ** 2 - 2 * 6000.0 / 25.0), "rad/s")
    k7 = 0.5 * 3.0 * wm ** 2
    line("P107 old data (see 25): slip, punch torque alone", k7 / Tp / DEG, "deg")
    line("P107 old data (see 25): slip, whole energy", 2 * Eh / wm ** 2, "kg m2")

    emit("")
    emit(f"  route pairs that differ beyond tolerance in sections 14 to 19: {len(FAILS) - before}")
    lesson_numbers(Eh, pr, I1, wm, E9)


def lesson_numbers(Eh, pr, I1, wm, E9):
    """Section 20: inputs in SI and intermediate values that the lesson manuscript shows."""
    header("20. Lesson manuscript: inputs in SI and intermediate values")
    for tag, d, t, tau in (("P001", 0.020, 0.012, 300e6), ("P002", 0.025, 0.010, 350e6), ("P101", 0.016, 0.008, 400e6)):
        area = math.pi * d * t
        line(f"{tag}: d, t in m; tau in Pa", f"{d:.3f}, {t:.3f}; {tau:.0f}")
        line(f"{tag}: sheared area pi d t", f"{area:.9f} m2 = {area * 1e6:.3f} mm2")
        line(f"{tag}: largest force", f"{tau * area / 1000:.3f} kN = {tau * area:.3f} N")
    line("power during the punch, E / punch time", f"{Eh / 0.12:.3f} W")
    line("C3 and C4 quick checks: 600 J / 2 s; 1000 J less 10 %", f"{600 / 2:.0f} W; {600 * 2:.0f}; {1000 * 0.1:.0f} J; {1000 * 0.9:.0f} J")
    line("C5 quick check: 27 deg / 360 deg", f"{27 / 360:.3f}")
    line("P006: twice the stroke 80 mm", f"{2 * 80:.0f} mm")
    line("P006: w and w^2 at 300 rev/min", f"{300 * RPM:.6f} rad/s; {(300 * RPM) ** 2:.6f}")
    line("P006: C_s for 8 % in total", 0.08)
    line("P007: w^2 at 240 and 216 rev/min, difference",
         f"{(240 * RPM) ** 2:.6f}, {(216 * RPM) ** 2:.6f}, {(240 * RPM) ** 2 - (216 * RPM) ** 2:.6f}")
    line("P008: w at 285 rev/min; w^2 at 300 and 285; difference",
         f"{285 * RPM:.6f}; {(300 * RPM) ** 2:.6f}, {(285 * RPM) ** 2:.6f}, {(300 * RPM) ** 2 - (285 * RPM) ** 2:.6f}")
    line("P008 slip: 3000 J x 30", f"{3000 * 30:.0f} W")
    w5 = 320 * RPM
    line("P009: w^2 before and after the rivet", f"{w5 ** 2:.6f}, {w5 ** 2 - 2 * 6240 / 30:.6f}")
    line("P010: motor during the rivet; w^2 before and after; E",
         f"{1500 * 0.5:.0f} J; {(300 * RPM) ** 2:.6f}, {(300 * RPM) ** 2 - 2 * 4250 / 20:.6f}; {5000:.0f} J")
    f6 = 0.010 / (2 * 0.080)
    p = press(E9, f6, 3.0, 15.0)
    line("P012: punch torque, motor torque, net", f"{p['Tp']:.3f}, {p['Tm']:.3f}, {p['Tp'] - p['Tm']:.3f} N m")
    line("P102: cycle time 60 / 45", f"{60 / 45:.6f} s")
    line("P103: motor / flywheel", f"{1800 * 0.08:.0f} J / {1800 * 0.92:.0f} J; share {0.08}")
    w = 250 * RPM
    line("P104 old data (see 25): w, w^2, w^2 x 0.05", f"{w:.6f}, {w * w:.6f}, {w * w * 0.05:.6f}")
    w = 280 * RPM
    line("P106: E; w, w^2 before; w^2 after", f"{6000:.0f} J; {w:.6f}, {w * w:.6f}, {w * w - 2 * 4920 / 25:.6f}")
    line("P108: energy per hole", f"{2000:.0f} J")
    line("answer rule, absolute parts: kN, J, W, kg m2, rev/min, deg, s, share, count",
         f"{0.05}, {0.5}, {0.5}, {0.005}, {0.05}, {0.05}, {0.005}, {0.0005}, {0.5}")

    emit("  the two motor choices with the Experiment's flywheel, I = 16 kg m2")
    tc, I = 2.0, 16.0
    _, a16, _ = band(pr["dE"], I, wm)
    T = 500.0 * tc / pr["span"]
    k = 0
    while 0.5 * I * a16 * a16 - k * (Eh - T * pr["span"]) > Eh - T * pr["thp"]:
        k += 1
    line("holes a 500 W motor punches from the starting speed", k)
    T = 1000.0 * tc / pr["span"]
    _, a, b = band(Eh - T * pr["thp"], I, wm)
    idle = (pr["span"] - Eh / T) / a
    cyc = 2 * (Eh / T) / (a + b) + idle
    line("1000 W motor: full again at; idle time; cycle time", f"{Eh / T / DEG:.3f} deg; {idle:.3f} s; {cyc:.3f} s")


def main():
    emit("D06 Intermittent machines: independent reference (DRAFT, newly authored numbers)")
    emit("Python 3.11, standard library only. Convention D-xy-ccw-v1 on the flywheel shaft. Energies in J, inertia in kg m2, speeds in rad/s.")
    emit("'check' lines compare two routes; rel is |A - B| / natural scale.")

    # ------------------------------------------------------------ F0
    header("1. D06-F0, the starter hand-check: a 120 J operation every 3 s, taking 1 s")
    E0, tc0, to0 = 120.0, 3.0, 1.0
    P0 = E0 / tc0
    Em0 = P0 * to0
    Ef0 = E0 - Em0
    # route B: march the energy ledger of the flywheel in time (motor in, operation out) and take its swing
    n = 30000
    led, lo_, hi_ = 0.0, 0.0, 0.0
    for i in range(n):
        tt = (i + 0.5) * tc0 / n
        led += (P0 - (E0 / to0 if tt < to0 else 0.0)) * tc0 / n
        lo_, hi_ = min(lo_, led), max(hi_, led)
    agree("flywheel's share, F0", "E - P t_op / swing of the time-stepped ledger", Ef0, hi_ - lo_, E0, 1e-12)
    agree("recharge, F0", "flywheel's share / motor energy over the rest of the cycle", Ef0, P0 * (tc0 - to0), E0, 1e-12)
    line("average (motor) power E / t_c", P0, "W")
    keep("F0.P", P0)
    line("motor energy during the operation", Em0, "J")
    keep("F0.Em", Em0)
    line("flywheel's share", Ef0, "J")
    keep("F0.dE", Ef0)
    line("energy the motor returns to the flywheel between operations", P0 * (tc0 - to0), "J")
    keep("F0.back", P0 * (tc0 - to0))
    cite(385, "40.0", P0, ".1f")
    cite(385, "80.0", Ef0, ".1f")

    # ------------------------------------------------------------ F1
    header("2. D06-F1, the press: 20 mm hole in 12 mm plate, 300 MPa, stroke 100 mm, 30 holes a minute, flywheel 9 turns a hole at 270 rev/min")
    d, t, tau, s, holes, turns, N, Cs = 0.020, 0.012, 300e6, 0.100, 30.0, 9.0, 270.0, 0.10
    fmax, Eh, f = punch(d, t, tau, s)
    EhB = simpson(lambda x: fmax * (1.0 - x / t), 0.0, t, 2000)
    agree("energy per hole, F1", "half F_max t / Simpson of the force over the travel", Eh, EhB, Eh, 1e-12)
    tc = 60.0 / holes
    pr = press(Eh, f, tc, turns)
    nt = rect_net(pr)
    (thH, eH), (thL, eL) = nt.extremes()
    agree("flywheel's share, F1", "E (1 - f) / segment integral and search on the flywheel shaft", pr["dE"], eH - eL, Eh, 1e-12)
    agree("cycle balance, F1", "net work over the cycle / zero", nt.E(pr["span"]), 0.0, Eh, 1e-12)
    wm = N * RPM
    I1 = pr["dE"] / (Cs * wm * wm)
    C1, w1, w2 = band(pr["dE"], I1, wm)
    w1B, w2B = band_B(pr["dE"], I1, wm)
    agree("speed before the punch, F1", "midpoint identity / bisection on the midpoint", w1, w1B, wm, 1e-12)
    agree("speed after the punch, F1", "midpoint identity / bisection on the midpoint", w2, w2B, wm, 1e-12)
    line("largest punch force F_max = tau pi d t", fmax, "N")
    keep("F1.Fmax", fmax)
    line("energy per hole = half F_max t", Eh, "J")
    keep("F1.E", Eh)
    line("share of the cycle spent punching t / (2 s)", f)
    keep("F1.f", f)
    line("cycle time 60 / holes a minute", tc, "s")
    keep("F1.tc", tc)
    line("time spent punching", f * tc, "s")
    keep("F1.tp", f * tc)
    line("motor power E / t_c", pr["P"], "W")
    keep("F1.P", pr["P"])
    line("motor energy during the punch", pr["Em"], "J")
    keep("F1.Em", pr["Em"])
    line("flywheel's share", pr["dE"], "J")
    keep("F1.dE", pr["dE"])
    line("flywheel shaft: cycle angle", pr["span"] / DEG, "deg")
    keep("F1.span", pr["span"])
    line("flywheel shaft: punch angle", pr["thp"] / DEG, "deg")
    keep("F1.thp", pr["thp"])
    line("flywheel shaft: motor torque E / cycle angle", pr["Tm"], "N m")
    keep("F1.Tm", pr["Tm"])
    line("flywheel shaft: punch torque E / punch angle", pr["Tp"], "N m")
    keep("F1.Tp", pr["Tp"])
    line("energy high / low on the flywheel shaft", f"{eH:+.6f} J at {thH / DEG:.4f} deg / {eL:+.6f} J at {thL / DEG:.4f} deg")
    keep("F1.Elow", eL)
    line("inertia for 10 % in total at 270 rev/min", I1, "kg m2")
    keep("F1.I", I1)
    line("speed before / after the punch", f"{w1:.6f} / {w2:.6f} rad/s = {rpm(w1):.4f} / {rpm(w2):.4f} rev/min")
    keep("F1.w1", w1); keep("F1.w2", w2)
    for ln, pr_, val, fm in ((389, "226194.67", fmax, ".2f"), (389, "1357.1680", Eh, ".4f"), (389, "0.0600", f, ".4f"),
                             (389, "0.1200", f * tc, ".4f"), (390, "678.5840", pr["P"], ".4f"), (390, "81.4301", pr["Em"], ".4f"),
                             (390, "1275.7379", pr["dE"], ".4f"), (391, "3240", pr["span"] / DEG, ".0f"), (391, "194.40", pr["thp"] / DEG, ".2f"),
                             (391, "24.000000", pr["Tm"], ".6f"), (391, "400.0000", pr["Tp"], ".4f"), (392, "15.957936", I1, ".6f"),
                             (392, "29.68805", w1, ".5f"), (392, "26.86062", w2, ".5f"), (392, "283.500", rpm(w1), ".3f"), (392, "256.500", rpm(w2), ".3f")):
        cite(ln, pr_, val, fm)
    emit("  what-if table, plate thickness (same flywheel, 270 rev/min at the midpoint):")
    for tt, ln in ((0.008, 394), (0.012, 395), (0.016, 396), (0.020, 397)):
        fm_, E_, f_ = punch(d, tt, tau, s)
        p_ = press(E_, f_, tc, turns)
        C_, a_, b_ = band(p_["dE"], I1, wm)
        emit(f"    plate {tt * 1000:.0f} mm: force {fm_ / 1000:.4f} kN, energy {E_:.4f} J, motor {p_['P']:.4f} W, flywheel {p_['dE']:.4f} J, "
             f"coefficient {C_:.6f}, {rpm(a_):.3f} to {rpm(b_):.3f} rev/min")
        keep(f"F1.plate{tt * 1000:.0f}", (E_, p_["dE"], C_, a_, b_))
        for v, fm in ((fm_ / 1000, ".2f"), (E_, ".2f"), (p_["P"], ".2f"), (p_["dE"], ".2f"), (C_, ".5f"), (rpm(a_), ".2f"), (rpm(b_), ".2f")):
            cite(ln, format(v, fm), v, fm)
    emit("  what-if table, flywheel inertia (12 mm plate, 270 rev/min at the midpoint):")
    for Ii, ln in ((16.0, 398), (8.0, 399), (4.0, 400), (2.0, 401), (1.0, 402)):
        C_, a_, b_ = band(pr["dE"], Ii, wm)
        emit(f"    I = {Ii:4.1f} kg m2: coefficient {C_:.6f}, {rpm(a_):.3f} to {rpm(b_):.3f} rev/min")
        keep(f"F1.I{Ii:.0f}", (C_, a_, b_))
        for v, fm in ((C_, ".5f"), (rpm(a_), ".2f"), (rpm(b_), ".2f")):
            cite(ln, format(v, fm), v, fm)
    Ilim = pr["dE"] / (2 * wm * wm)
    agree("no-running-speed limit, F1", "dE / (2 w_mid^2) / bisection on C_s = 2", Ilim,
          bisect(lambda I: band(pr["dE"], I, wm)[0] - 2.0, 0.01, 100.0), Ilim, 1e-12)
    line("smallest inertia with a running speed at 270 rev/min", Ilim, "kg m2")
    keep("F1.Ilim", Ilim)
    cite(403, "0.797897", Ilim, ".6f")
    # time stepping through the punch and the recharge
    tA, wA, _, _ = rk4_time(lambda th, w: pr["Tm"] - pr["Tp"], I1, w1, pr["thp"], 1e-4)
    accR = lambda th, w: pr["Tm"]
    tB, wB, _, _ = rk4_time(accR, I1, wA, pr["span"] - pr["thp"], 1e-4)
    agree("speed after the punch, F1", "energy balance / time stepping", w2, wA, wm, 1e-10)
    agree("speed after the recharge, F1", "speed before the punch / time stepping", w1, wB, wm, 1e-10)
    t_p = 2 * pr["thp"] / (w1 + w2)
    t_r = 2 * (pr["span"] - pr["thp"]) / (w1 + w2)
    agree("punch time, F1", "2 theta_p / (w1 + w2) / time stepping", t_p, tA, t_p, 1e-10)
    agree("cycle time, F1", "cycle angle / w_mid / time stepping", pr["span"] / wm, tA + tB, tc, 1e-10)
    line("punch time / recharge time / cycle time (time stepping)", f"{tA:.9f} / {tB:.9f} / {tA + tB:.9f} s")
    keep("F1.tr", tc - f * tc)
    line("share of the time spent punching", tA / (tA + tB))
    line("share of the angle spent punching", pr["thp"] / pr["span"])
    cite(406, "0.120000", tA, ".6f")
    cite(406, "1.880000", tB, ".6f")
    cite(406, "0.060000", tA / (tA + tB), ".6f")
    # the plan's initial state
    C16, a16, b16 = band(pr["dE"], 16.0, wm)
    line("initial state of the Experiment: I = 16 kg m2", f"coefficient {C16:.6f}, {rpm(a16):.4f} falling to {rpm(b16):.4f} rev/min")
    keep("F1.init", (C16, a16, b16))

    # ------------------------------------------------------------ F2
    header("3. D06-F2, the same press with a triangular pulse of the same energy and angle")
    pk = 2.0 * Eh / pr["thp"]
    tri = Net([(0.0, pr["Tm"]), (0.5 * pr["thp"], pr["Tm"] - pk), (pr["thp"], pr["Tm"]), (pr["span"], pr["Tm"])])
    dE2A = Eh * (1.0 - pr["Tm"] / pk) ** 2
    (tH2, eH2), (tL2, eL2) = tri.extremes()
    agree("flywheel's share, F2", "similar triangles / segment integral and search", dE2A, eH2 - eL2, Eh, 1e-12)
    C2, a2, b2 = band(dE2A, I1, wm)
    dt_ = tL2 - tH2
    tq, wq, _, _ = rk4_time(lambda th, w: tri.net(th + tH2), I1, a2, dt_, 2e-5)
    agree("speed after the pulse, F2", "energy balance / time stepping", b2, wq, wm, 1e-9)
    line("peak pulse torque 2 E / theta_p", pk, "N m")
    keep("F2.pk", pk)
    line("flywheel's share", dE2A, "J")
    keep("F2.dE", dE2A)
    line("larger than the rectangle's by", f"{100 * (dE2A - pr['dE']) / pr['dE']:+.4f} %")
    line("speeds with the F1 flywheel", f"{a2:.6f} to {b2:.6f} rad/s")
    keep("F2.w1", a2); keep("F2.w2", b2)
    cite(411, "800.0000", pk, ".4f")
    cite(411, "1276.9594", dE2A, ".4f")
    cite(411, "0.096", 100 * (dE2A - pr["dE"]) / pr["dE"], ".3f")
    cite(411, "29.68940", a2, ".5f")
    cite(411, "26.85926", b2, ".5f")

    # ------------------------------------------------------------ F3
    header("4. D06-F3, stall: I = 0.15 of F1's flywheel, entering the punch at 270 rev/min")
    I3, w0 = 0.15 * I1, wm
    k0 = 0.5 * I3 * w0 * w0
    th_s = k0 / (pr["Tp"] - pr["Tm"])
    t_s = I3 * w0 / (pr["Tp"] - pr["Tm"])
    tS, _, thS, stalled = rk4_time(lambda th, w: pr["Tm"] - pr["Tp"], I3, w0, pr["thp"], 1e-4)
    agree("stall angle, F3", "energy balance / time stepping", th_s, thS, pr["thp"], 1e-9)
    agree("stall time, F3", "I w / net torque / time stepping", t_s, tS, t_s, 1e-9)
    Imin3 = 2.0 * pr["dE"] / (w0 * w0)
    agree("smallest inertia, F3", "2 dE / w^2 / bisection on getting through", Imin3,
          bisect(lambda I: 0.5 * I * w0 * w0 - pr["dE"], 0.1, 100.0), Imin3, 1e-12)
    line("inertia", I3, "kg m2")
    keep("F3.I", I3)
    line("energy held entering the punch", k0, "J")
    keep("F3.held", k0)
    line("energy the punch takes from the flywheel", pr["dE"], "J")
    keep("F3.need", pr["dE"])
    line("stall angle", f"{th_s / DEG:.6f} deg of flywheel angle = {100 * th_s / pr['thp']:.4f} % of the punch")
    keep("F3.th", th_s)
    line("stall time from the start of the punch", t_s, "s")
    keep("F3.t", t_s)
    line("stalled by time stepping?", "yes" if stalled else "no")
    line("smallest inertia that gets through from this speed", Imin3, "kg m2")
    keep("F3.Imin", Imin3)
    cite(414, "2.393690", I3, ".6f")
    cite(414, "28.27433", w0, ".5f")
    cite(414, "956.8035", k0, ".4f")
    cite(415, "145.8000", th_s / DEG, ".4f")
    cite(415, "75.00", 100 * th_s / pr["thp"], ".2f")
    cite(415, "0.18000", t_s, ".5f")
    cite(415, "3.191587", Imin3, ".6f")

    # ------------------------------------------------------------ F4
    header("5. D06-F4, a motor too small: 500 W against the 678.584 W the holes need")
    P4 = 500.0
    short = Eh - P4 * tc
    line("energy in per cycle", P4 * tc, "J")
    keep("F4.in", P4 * tc)
    line("energy out per cycle", Eh, "J")
    keep("F4.out", Eh)
    line("short by", short, "J")
    keep("F4.short", short)
    line("fastest steady rate with this motor", 60 * P4 / Eh, "holes a minute")
    keep("F4.rate", P4 / Eh)
    line("status", "infeasible: D06.motor-too-small")
    keep("F4.status", "infeasible")
    cite(417, "1000.00", P4 * tc, ".2f")
    cite(417, "357.1680", short, ".4f")
    cite(417, "22.105", 60 * P4 / Eh, ".3f")
    # display extra: from F1's start speed, with a steady-torque motor of 500 W at 270 rev/min, how many holes before it stops
    Tm4 = P4 / wm
    give = Eh - Tm4 * pr["thp"]
    K1 = 0.5 * I1 * w1 * w1
    kA = 0
    while K1 - kA * (Eh - Tm4 * pr["span"]) > give:
        kA += 1
    # route B: step the shaft through successive holes in angle
    w, kB = w1, 0
    while True:
        _, wp, _, st = rk4_time(lambda th, w_: Tm4 - pr["Tp"], I1, w, pr["thp"], 1e-3)
        if st:
            break
        kB += 1
        w = math.sqrt(wp * wp + 2 * Tm4 * (pr["span"] - pr["thp"]) / I1)
    agree("holes before the press stops, F4", "energy count / stepping hole by hole", kA, kB, 1.0, 0.0)
    line("steady-torque motor of 500 W at 270 rev/min: torque", Tm4, "N m")
    line("energy lost per hole", Eh - Tm4 * pr["span"], "J")
    line("holes punched from F1's starting speed before it stops", kA)
    keep("F4.holes", kA)

    # ------------------------------------------------------------ F5
    header("6. D06-F5, riveter: 2.2 kW steady-power motor, 8 kJ a rivet in 0.8 s, 30 kg m2 at 320 rev/min before the rivet")
    P5, E5, to5, I5, w5 = 2200.0, 8000.0, 0.8, 30.0, 320 * RPM
    dE5 = E5 - P5 * to5
    w5b = math.sqrt(w5 * w5 - 2 * dE5 / I5)
    # time stepping in time over exactly 0.8 s (route B)
    h = to5 / 8000
    w, th_ = w5, 0.0
    fw = lambda w_: (P5 - E5 / to5) / (I5 * w_)
    for _ in range(8000):
        k1 = fw(w); k2 = fw(w + 0.5 * h * k1); k3 = fw(w + 0.5 * h * k2); k4 = fw(w + h * k3)
        q1, q2, q3, q4 = w, w + 0.5 * h * k1, w + 0.5 * h * k2, w + h * k3
        th_ += h * (q1 + 2 * q2 + 2 * q3 + q4) / 6.0
        w += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0
    agree("speed after the rivet, F5", "energy balance / time stepping at steady power", w5b, w, w5, 1e-10)
    tr5 = dE5 / P5
    th_op = I5 * (w5 ** 3 - w5b ** 3) / (3 * (E5 / to5 - P5))
    th_rec = I5 * (w5 ** 3 - w5b ** 3) / (3 * P5)
    agree("angle turned during the rivet, F5", "I (w1^3 - w2^3) / 3 (P_L - P_m) / time stepping", th_op, th_, th_op, 1e-9)
    line("flywheel's share E - P t_op", dE5, "J")
    keep("F5.dE", dE5)
    line("speed before / after", f"{w5:.6f} / {w5b:.6f} rad/s = {rpm(w5):.3f} / {rpm(w5b):.3f} rev/min")
    keep("F5.w1", w5); keep("F5.w2", w5b)
    line("recharge time (flywheel's share / P)", tr5, "s")
    keep("F5.tr", tr5)
    line("shortest cycle t_op + recharge = E / P", to5 + tr5, "s")
    keep("F5.tc", to5 + tr5)
    line("fastest steady rate", 3600 * P5 / E5, "rivets an hour")
    keep("F5.rate", P5 / E5)
    line("share of the time in the rivet", to5 / (to5 + tr5))
    keep("F5.tshare", to5 / (to5 + tr5))
    line("share of the angle in the rivet", th_op / (th_op + th_rec))
    keep("F5.ashare", th_op / (th_op + th_rec))
    line("flywheel turns during the rivet / the recharge", f"{th_op / TWO_PI:.6f} / {th_rec / TWO_PI:.6f}")
    cite(420, "6240.0", dE5, ".1f")
    cite(420, "33.51032", w5, ".5f")
    cite(420, "26.58837", w5b, ".5f")
    cite(420, "253.90", rpm(w5b), ".2f")
    cite(420, "990.0", 3600 * P5 / E5, ".1f")
    cite(420, "2.8364", tr5, ".4f")
    KNOWN.append((420, "990.0 rivets an hour", "E / P per rivet",
                  "the fastest steady rate: the flywheel is back to 320 rev/min just as the next rivet starts"))

    # ------------------------------------------------------------ F6
    header("7. D06-F6a, F6b, invalid shares of the cycle")
    for tag, fb in (("F6a", 0.0), ("F6b", 1.2), ("F6c", 1.0)):
        line(f"{tag}: share {fb}", "invalid-input: D06.duty-fraction-out-of-range" if not (0.0 < fb < 1.0) else "valid")
        keep(tag, fb)

    # ------------------------------------------------------------ F7 time versus angle
    header("8. D06-F7, time against angle: the F1 press with a steady-POWER motor of 678.584 W over the punch")
    Pm = pr["P"]
    tA7, w7 = rk4_angle(lambda th, w_: Pm / w_ - pr["Tp"], I1, w1, pr["thp"], 20000)
    tB7, w7B, _, _ = rk4_time(lambda th, w_: Pm / w_ - pr["Tp"], I1, w1, pr["thp"], 1e-5)
    agree("speed after the punch, F7", "Runge-Kutta in angle / in time", w7, w7B, wm, 1e-10)
    agree("punch time, F7", "Runge-Kutta in angle / in time", tA7, tB7, tA7, 1e-9)
    Em7 = Pm * tA7
    line("punch time", tA7, "s")
    keep("F7.tp", tA7)
    line("motor energy during the punch, P t", Em7, "J")
    keep("F7.Em", Em7)
    line("against the steady-torque motor's T theta_p", pr["Em"], "J")
    line("flywheel's share", Eh - Em7, "J")
    keep("F7.dE", Eh - Em7)
    line("speed after the punch", w7, "rad/s")
    keep("F7.w2", w7)
    line("against the steady-torque case", w2, "rad/s")
    line("difference of the flywheel's share", f"{100 * ((Eh - Em7) - pr['dE']) / pr['dE']:+.4f} %")

    # ------------------------------------------------------------ F8 size of the uniform-speed assumption
    header("9. D06-F8, the size of assumption (b): punch share of the crank angle for a crank of radius s / 2 (very long rod)")
    r = s / 2.0
    f_end = math.acos(1.0 - t / r) / TWO_PI
    f_endB = bisect(lambda ph: r * (1.0 - math.cos(ph)) - t, 0.0, math.pi) / TWO_PI
    f_mid = 2.0 * math.asin(0.5 * t / r) / TWO_PI
    f_midB = 2.0 * bisect(lambda ph: r * math.sin(ph) - 0.5 * t, 0.0, 0.5 * math.pi) / TWO_PI
    agree("share, punch ending at the dead centre, F8", "acos / bisection", f_end, f_endB, 1.0, 1e-12)
    agree("share, punch centred on mid-stroke, F8", "asin / bisection", f_mid, f_midB, 1.0, 1e-12)
    for lab, ff in (("uniform speed t / 2s (the plan)", f), ("ending at the dead centre", f_end), ("centred on mid-stroke", f_mid)):
        dEf = Eh * (1 - ff)
        Cf = dEf / (I1 * wm * wm)
        line(f"{lab}: share", ff)
        keep("F8s." + lab.split()[0], ff)
        line("  motor energy during the punch / flywheel's share", f"{Eh * ff:.4f} / {dEf:.4f} J ({100 * (dEf - pr['dE']) / pr['dE']:+.4f} %)")
        keep("F8." + lab.split()[0], (ff, Eh * ff, dEf))
        line("  coefficient with F1's flywheel", Cf)

    # ------------------------------------------------------------ problems
    header("10. Solved problems and assessment items: new numbers")
    emit("  D06-F9, P002 practice O1: 25 mm hole in 10 mm plate, shear strength 350 MPa")
    fm9, E9, _ = punch(0.025, 0.010, 350e6, 0.080)
    line("largest force", fm9, "N")
    keep("F9.Fmax", fm9)
    line("energy per hole", E9, "J")
    keep("F9.E", E9)
    line("slip: F_max t (no half)", fm9 * 0.010, "J")

    emit("")
    emit("  D06-F10, P003 worked O2: a shearing machine, 2.5 kJ a cut, 24 cuts a minute")
    line("motor power", 2500.0 / (60.0 / 24.0), "W")
    keep("F10.P", 2500.0 / (60.0 / 24.0))
    emit("  D06-F11, P004 practice O2: P002's press at 20 holes a minute")
    line("motor power", E9 / 3.0, "W")
    keep("F11.P", E9 / 3.0)
    line("slip: energy x holes a minute (no / 60)", E9 * 20.0, "W")

    emit("")
    emit("  D06-F12, P006 practice O3: P002's press, stroke 80 mm, 20 holes a minute, flywheel 15 turns a hole, 300 rev/min, 8 % in total")
    f12 = 0.010 / (2 * 0.080)
    p12 = press(E9, f12, 3.0, 15.0)
    w12 = 300 * RPM
    I12 = p12["dE"] / (0.08 * w12 * w12)
    C12, a12, b12 = band(p12["dE"], I12, w12)
    a12B, b12B = band_B(p12["dE"], I12, w12)
    agree("speed before, P006", "midpoint identity / bisection on the midpoint", a12, a12B, w12, 1e-12)
    line("share of the cycle", f12)
    keep("F12.f", f12)
    line("motor energy during the punch / flywheel's share", f"{p12['Em']:.4f} / {p12['dE']:.4f} J")
    keep("F12.Em", p12["Em"]); keep("F12.dE", p12["dE"])
    line("inertia", I12, "kg m2")
    keep("F12.I", I12)
    line("speed before / after", f"{rpm(a12):.4f} / {rpm(b12):.4f} rev/min")
    keep("F12.w1", a12); keep("F12.w2", b12)

    emit("")
    emit("  D06-F13, P007 worked O3: shearing machine of F10, 0.6 s a cut, flywheel at 240 rev/min before the cut, not below 216 rev/min")
    E13, tc13, to13 = 2500.0, 2.5, 0.6
    Em13 = E13 * to13 / tc13
    dE13 = E13 - Em13
    wa, wb = 240 * RPM, 216 * RPM
    I13 = 2 * dE13 / (wa * wa - wb * wb)
    I13B = bisect(lambda I: math.sqrt(max(0.0, wa * wa - 2 * dE13 / I)) - wb, 1.0, 1000.0)
    agree("inertia for an allowed drop, P007", "2 dE / (w1^2 - w2^2) / bisection on the speed after", I13, I13B, I13, 1e-12)
    Cm13 = band(dE13, I13, 0.5 * (wa + wb))[0]
    line("motor energy during the cut / flywheel's share", f"{Em13:.4f} / {dE13:.4f} J")
    keep("F13.Em", Em13); keep("F13.dE", dE13)
    line("inertia", I13, "kg m2")
    keep("F13.I", I13)
    line("the same by the midpoint form (228 rev/min, C_s 24/228)", dE13 / ((0.5 * (wa + wb)) ** 2 * (wa - wb) / (0.5 * (wa + wb))), "kg m2")
    line("slip: rev/min used in place of rad/s", 2 * dE13 / (240.0 ** 2 - 216.0 ** 2), "kg m2")
    line("slip: whole 2500 J from the flywheel", 2 * E13 / (wa * wa - wb * wb), "kg m2")

    emit("")
    emit("  D06-F14, P008 practice O3: 3 kJ a cut, 30 cuts a minute, 0.4 s a cut, 300 rev/min before, not below 285 rev/min")
    E14, tc14, to14 = 3000.0, 2.0, 0.4
    dE14 = E14 * (1 - to14 / tc14)
    wa14, wb14 = 300 * RPM, 285 * RPM
    I14 = 2 * dE14 / (wa14 ** 2 - wb14 ** 2)
    line("motor power", E14 / tc14, "W")
    keep("F14.P", E14 / tc14)
    line("flywheel's share", dE14, "J")
    keep("F14.dE", dE14)
    line("inertia", I14, "kg m2")
    keep("F14.I", I14)

    emit("")
    emit("  D06-F15, P010 practice O4: riveter, 1.5 kW steady power, 5 kJ a rivet in 0.5 s, 20 kg m2 at 300 rev/min before")
    P15, E15, to15, I15, w15 = 1500.0, 5000.0, 0.5, 20.0, 300 * RPM
    dE15 = E15 - P15 * to15
    w15b = math.sqrt(w15 ** 2 - 2 * dE15 / I15)
    h = to15 / 5000
    w = w15
    fw = lambda w_: (P15 - E15 / to15) / (I15 * w_)
    for _ in range(5000):
        k1 = fw(w); k2 = fw(w + 0.5 * h * k1); k3 = fw(w + 0.5 * h * k2); k4 = fw(w + h * k3)
        w += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0
    agree("speed after, P010", "energy balance / time stepping at steady power", w15b, w, w15, 1e-10)
    line("flywheel's share", dE15, "J")
    keep("F15.dE", dE15)
    line("speed after", f"{w15b:.6f} rad/s = {rpm(w15b):.4f} rev/min")
    keep("F15.w2", w15b)
    line("recharge time", dE15 / P15, "s")
    keep("F15.tr", dE15 / P15)
    line("fastest steady rate", 3600 * P15 / E15, "rivets an hour")
    keep("F15.rate", P15 / E15)

    emit("")
    emit("  D06-F16, P012 practice O4: P006's press with 0.1 of its flywheel, entering the punch at 300 rev/min")
    I16 = 0.1 * I12
    k16 = 0.5 * I16 * w12 ** 2
    th16 = k16 / (p12["Tp"] - p12["Tm"])
    tS16, _, thS16, _ = rk4_time(lambda th, w_: p12["Tm"] - p12["Tp"], I16, w12, p12["thp"], 1e-4)
    agree("stall angle, P012", "energy balance / time stepping", th16, thS16, p12["thp"], 1e-9)
    line("inertia", I16, "kg m2")
    keep("F16.I", I16)
    line("energy held / energy needed", f"{k16:.4f} / {p12['dE']:.4f} J")
    keep("F16.held", k16); keep("F16.need", p12["dE"])
    line("punch angle on the flywheel shaft", p12["thp"] / DEG, "deg")
    keep("F16.thp", p12["thp"])
    line("stall angle", f"{th16 / DEG:.4f} deg = {100 * th16 / p12['thp']:.2f} % of the punch")
    keep("F16.th", th16)
    line("smallest inertia that gets through", 2 * p12["dE"] / w12 ** 2, "kg m2")
    keep("F16.Imin", 2 * p12["dE"] / w12 ** 2)

    emit("")
    emit("  Assessment items")
    fm, E_, _ = punch(0.016, 0.008, 400e6, 0.06)
    line("P101: 16 mm hole, 8 mm plate, 400 MPa: energy", E_, "J")
    keep("F17.E", E_)
    line("P101 slip: F_max t", fm * 0.008, "J")
    keep("F17.slip", fm * 0.008)
    line("P102: 1.2 kJ a hole, 45 holes a minute: motor power", 1200.0 / (60.0 / 45.0), "W")
    keep("F18.P", 1200.0 / (60.0 / 45.0))
    line("P102 slip: 1200 x 45", 1200.0 * 45.0, "W")
    E103, f103 = 1800.0, 0.08
    line("P103: 1800 J a hole, 8 % of the cycle: motor / flywheel during the hole", f"{E103 * f103:.4f} / {E103 * (1 - f103):.4f} J")
    keep("F19.Em", E103 * f103); keep("F19.dE", E103 * (1 - f103))
    I104 = E103 * (1 - f103) / (0.05 * (250 * RPM) ** 2)
    line("P104 old data (see 25): 250 rev/min, 5 %: inertia", I104, "kg m2")
    keep("F20.I", I104)
    line("P104 old data (see 25): slip, whole 1800 J", E103 / (0.05 * (250 * RPM) ** 2), "kg m2")
    fmA, EA, _ = punch(0.020, 0.010, 300e6, 0.1)
    fmB, EB, _ = punch(0.020, 0.015, 300e6, 0.1)
    line("P105: 10 mm to 15 mm plate: energy ratio", EB / EA)
    keep("F21.ratio", EB / EA)
    P106, E106, to106, I106, w106 = 1800.0, 6000.0, 0.6, 25.0, 280 * RPM
    d106 = E106 - P106 * to106
    w106b = math.sqrt(w106 ** 2 - 2 * d106 / I106)
    line("P106: 1.8 kW, 6 kJ in 0.6 s, 25 kg m2 at 280 rev/min: flywheel's share", d106, "J")
    keep("F22.dE", d106)
    line("P106: speed after", f"{w106b:.6f} rad/s = {rpm(w106b):.4f} rev/min")
    keep("F22.w2", w106b)
    line("P106 slip: whole 6 kJ from the flywheel", f"{rpm(math.sqrt(w106 ** 2 - 2 * E106 / I106)):.4f} rev/min")
    I107, w107 = 3.0, 270 * RPM
    line("P107 old data (see 25): F1 press, 3 kg m2: energy held", 0.5 * I107 * w107 ** 2, "J")
    keep("F23.held", 0.5 * I107 * w107 ** 2)
    line("P107 old data (see 25): stall angle", (0.5 * I107 * w107 ** 2) / (pr["Tp"] - pr["Tm"]) / DEG, "deg")
    keep("F23.th", (0.5 * I107 * w107 ** 2) / (pr["Tp"] - pr["Tm"]))
    line("P107 old data (see 25): smallest inertia", 2 * pr["dE"] / w107 ** 2, "kg m2")
    keep("F23.Imin", 2 * pr["dE"] / w107 ** 2)
    line("P108: 2 kJ a hole every 2.5 s, 0.25 s punching: motor power", 2000.0 / 2.5, "W")
    keep("F24.P", 2000.0 / 2.5)
    line("P108: motor energy in the punch, time share 0.1", 800.0 * 0.25, "J")
    keep("F24.Em", 800.0 * 0.25)
    line("P108: the punch on the crank (36 deg of 360) and on the flywheel (324 deg of 3240)", f"{36.0 / 360.0:.4f} / {324.0 / 3240.0:.4f}")
    keep("F24.share", 36.0 / 360.0)
    line("P108 slip: the crank's 36 deg divided by the flywheel's 3240 deg", 2000.0 * 36.0 / 3240.0, "J")

    # ------------------------------------------------------------ cites and summary
    header("11. CHAPTER OUTPUT VALUES CITED (chapters/CH06-dynamics/reference/ch06_reference_output.txt)")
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

    header("12. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale)")
    for q in sorted(WORST):
        rel, tol = WORST[q]
        emit(f"  {q:<60} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance: {len(FAILS)}")

    header("13. Intermediate steps quoted in the specification")
    line("270 rev/min in rad/s", 270 * RPM, "rad/s")
    line("w_mid^2 at 270 rev/min", (270 * RPM) ** 2, "rad2/s2")
    line("press cycle angle in multiples of pi", pr["span"] / math.pi)
    line("D02 cycle-angle bound 100 pi in degrees", 100 * 180.0, "deg")
    line("plot samples at 1 deg over the press cycle", pr["span"] / DEG + 1)
    line("D02 cycle-angle bound as flywheel turns (100 pi / 2 pi)", 100 * math.pi / TWO_PI)
    line("F1: net torque during the punch", pr["Tm"] - pr["Tp"], "N m")
    line("F1: punch angle in rad", pr["thp"], "rad")
    line("F1: power during the punch, E / punch time", Eh / (f * tc), "W")
    line("P007: 240 / 216 rev/min in rad/s", f"{240 * RPM:.6f} / {216 * RPM:.6f} rad/s")
    line("P003: cycle time 60 / 24", 60.0 / 24.0, "s")
    line("P009: motor energy during the rivet, 2200 x 0.8", 2200.0 * 0.8, "J")
    revision_03(Eh, f, tc, pr, I1, w1, w2, wm, E9, I12, p12, w12)
    audit_repair(Eh, pr, I1, w1, wm, I12, p12, w12, E9)
    audit_items()
    written_values()
    emit("END")


def audit_items():
    """Section 25: P104 and P107 part 1 with data of their own, so that no other block of the lesson solves them."""
    before = len(FAILS)
    header("25. P104 (D06-F20) and P107 part 1 (D06-F23) with data of their own; these replace the lines marked old data")

    E4, Em4, w4, C4 = 2350.0, 190.0, 220 * RPM, 0.06
    dE4 = E4 - Em4
    I4 = dE4 / (C4 * w4 * w4)

    def spread(I):
        a, b = band_B(dE4, I, w4)
        return (a - b) / w4

    I4B = bisect(lambda I: spread(I) - C4, 10.0, 1000.0)
    agree("inertia, P104", "dE / (C_s w^2) / bisection on the spread of the two speeds", I4, I4B, I4, 1e-10)
    line("P104: a hole takes, the motor gives in the punch", f"{E4:.0f} J, {Em4:.0f} J")
    line("P104: flywheel's share", dE4, "J")
    keep("F20.dE", dE4)
    line("P104: w, w^2, w^2 x 0.06", f"{w4:.6f} rad/s, {w4 * w4:.6f}, {w4 * w4 * C4:.6f}")
    line("P104: inertia for 6 % in total about 220 rev/min", I4, "kg m2")
    keep("F20.I", I4)
    line("P104 slip: whole 2350 J", E4 / (C4 * w4 * w4), "kg m2")
    line("P104 slip: C_s = 0.03 (6 % halved)", dE4 / (0.03 * w4 * w4), "kg m2")
    line("P104 shown: answer and slips", f"{sig4(I4)}, {sig4(E4 / (C4 * w4 * w4))}, {sig4(dE4 / (0.03 * w4 * w4))} kg m2")

    Tp, Tm, thd, I7, w7 = 500.0, 20.0, 172.8, 3.5, 230 * RPM
    thp = thd * DEG
    dE7 = (Tp - Tm) * thp
    E7 = Tp * thp
    held = 0.5 * I7 * w7 * w7
    th = held / (Tp - Tm)
    _, _, thS, st = rk4_time(lambda th_, w_: Tm - Tp, I7, w7, thp, 1e-5)
    agree("stall angle, P107 new", "energy held / net torque / time stepping", th, thS, thp, 1e-9)
    net = Net([(0.0, Tm - Tp), (thp, Tm - Tp), (thp, Tm), (thp * 25.0, Tm)])
    Imin = 2 * dE7 / (w7 * w7)
    IminB = bisect(lambda I: 0.5 * I * w7 * w7 + net.extremes(2000)[1][1], 1.0, 100.0)
    agree("smallest inertia, P107 new", "2 dE / w^2 / bisection on the lowest stored energy", Imin, IminB, Imin, 1e-10)
    line("P107: punch torque, motor torque, punch angle", f"{Tp:.0f} N m, {Tm:.0f} N m, {thd:.1f} deg")
    line("P107: punch energy T_p x angle; share of 12 turns", f"{E7:.4f} J; {thd / (360 * 12):.4f}")
    keep("F23.E", E7)
    line("P107: energy the punch takes from the flywheel", dE7, "J")
    keep("F23.need", dE7)
    line("P107: flywheel, speed at the start of the punch", f"{I7:.1f} kg m2, {w7:.6f} rad/s = {rpm(w7):.0f} rev/min")
    line("P107: w^2", w7 * w7)
    line("P107: status", "stalls inside the punch" if st else "gets through")
    line("P107: energy held", held, "J")
    keep("F23.held", held)
    line("P107: stall angle", f"{th:.6f} rad = {th / DEG:.4f} deg = {100 * th / thp:.2f} % of the punch")
    keep("F23.th", th)
    line("P107: net braking torque", Tp - Tm, "N m")
    line("P107: smallest inertia that gets through", Imin, "kg m2")
    keep("F23.Imin", Imin)
    line("P107 slip: stall angle from the punch torque alone", held / Tp / DEG, "deg")
    line("P107 slip: smallest inertia from the whole energy", 2 * E7 / (w7 * w7), "kg m2")
    line("P107 shown: held, angle, inertia; energy taken as given", f"{sig4(held)} J, {sig4(th / DEG)} deg, {sig4(Imin)} kg m2; {dE7:.1f} J")
    line("P107 shown: slips", f"{sig4(held / Tp / DEG)} deg, {sig4(2 * E7 / (w7 * w7))} kg m2")

    emit("")
    emit(f"  route pairs that differ beyond tolerance in section 25: {len(FAILS) - before}")


def sig4(v):
    """A value at four significant figures, without exponent."""
    if v == 0:
        return "0"
    places = 3 - int(math.floor(math.log10(abs(v))))
    return f"{round(v, places):.{max(0, places)}f}"


def audit_repair(Eh, pr, I1, w1, wm, I12, p12, w12, E9):
    """Sections 21 to 24: added by the audit repair of revision 0.3, after every earlier line."""
    before = len(FAILS)
    span, thp, Tm = pr["span"], pr["thp"], pr["Tm"]

    header("21. Audit repair: the press's punch on the crank, and P007's change of speed")
    turns = span / TWO_PI
    crank = thp / turns / DEG
    line("F1: punch angle on the crank, flywheel angle / 9 turns", crank, "deg")
    line("F1: share on the crank and on the flywheel", f"{crank / 360.0:.4f} / {thp / span:.4f}")
    line("F1 slip: the crank's degrees divided by the flywheel's 3240", Eh * crank / (span / DEG), "J")
    wa, wb = 240 * RPM, 216 * RPM
    mid = 0.5 * (wa + wb)
    Cs = (wa - wb) / mid
    agree("inertia at C_s 24/228, P007", "dE / (w_mid^2 C_s) / 2 dE / (w1^2 - w2^2)",
          1900.0 / (mid * mid * Cs), 2 * 1900.0 / (wa * wa - wb * wb), 31.66, 1e-12)
    line("P007: change of speed as a share of 228 rev/min, 24 / 228", f"{100 * Cs:.2f} %")
    line("P007 slip: C_s taken as 0.10", 1900.0 / (mid * mid * 0.10), "kg m2")

    header("22. The punch force falling from its largest value (as in assumption a) against the flat pulse, F3's flywheel")
    I3 = 0.15 * I1
    w270 = 270 * RPM
    held = 0.5 * I3 * w270 * w270
    Tpk = 2 * Eh / thp
    k = Tpk / (2 * thp)
    A = Tpk - Tm
    th_a = (A - math.sqrt(A * A - 4 * k * held)) / (2 * k)
    net = Net([(0.0, Tm - Tpk), (thp, Tm), (thp, Tm), (span, Tm)])
    th_b = bisect(lambda th: net.E(th) + held, 0.0, thp * (1 - Tm / Tpk))
    _, _, th_c, st = rk4_time(lambda th, w: Tm - Tpk * (1 - th / thp), I3, w270, thp, 1e-5)
    agree("stall angle, falling pulse", "root of the quadratic / bisection on the segment integral", th_a, th_b, thp, 1e-12)
    agree("stall angle, falling pulse (stepped)", "root of the quadratic / time stepping", th_a, th_c, thp, 1e-8)
    dEf = -net.extremes()[1][1]
    agree("flywheel's share, falling pulse", "E (1 - T_m / T_peak)^2 / segment search", Eh * (1 - Tm / Tpk) ** 2, dEf, Eh, 1e-12)
    line("peak torque 2 E / punch angle", Tpk, "N m")
    line("flywheel's share with the falling pulse", dEf, "J")
    line("against the flat pulse", f"{100 * (dEf - pr['dE']) / pr['dE']:+.4f} %")
    line("status with the F3 flywheel", "stalls" if st else "gets through")
    line("stall angle with the falling pulse", f"{th_a / DEG:.4f} deg")
    line("stall angle with the flat pulse", f"{held / (pr['Tp'] - Tm) / DEG:.4f} deg")
    line("smallest inertia that gets through, falling pulse", 2 * dEf / w270 ** 2, "kg m2")
    line("power during the punch on average, E / punch time", f"{Eh / 0.12 / 1000:.2f} kW")

    header("23. Assessment fields added for O4: P106's refill time, P107's second press (D06-F30)")
    P, E6, to, I6, w6 = 1800.0, 6000.0, 0.6, 25.0, 280 * RPM
    d6 = E6 - P * to
    w6b = math.sqrt(w6 * w6 - 2 * d6 / I6)
    tr = d6 / P
    n = 20000
    h = tr / n
    w = w6b
    g = lambda v: P / (I6 * v)
    for _ in range(n):
        k1 = g(w); k2 = g(w + 0.5 * h * k1); k3 = g(w + 0.5 * h * k2); k4 = g(w + h * k3)
        w += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0
    agree("speed after the refill time, P106", "speed before / time stepping at steady power", w6, w, w6, 1e-10)
    line("P106: time to refill the flywheel, share / P", tr, "s")
    keep("F22.tr", tr)
    line("P106 slip: the whole 6 kJ refilled", E6 / P, "s")
    P30, E30, t30, G30 = 400.0, 1400.0, 3.0, 9.0
    short = E30 - P30 * t30
    sp = TWO_PI * G30
    T30 = P30 * t30 / sp
    th_p = 0.1 * sp
    net = Net([(0.0, T30 - E30 / th_p), (th_p, T30 - E30 / th_p), (th_p, T30), (sp, T30)])
    agree("shortfall per cycle, P107", "E - P t_c / segment integral of the net torque over the cycle", short, -net.E(sp), E30, 1e-12)
    line("P107(b): motor energy in one 3 s cycle, 400 W", P30 * t30, "J")
    keep("F30.in", P30 * t30)
    line("P107(b): energy short in each cycle, 1400 J a hole", short, "J")
    keep("F30.short", short)
    line("P107(b): most holes a minute with this motor", 60 * P30 / E30, "holes a minute")
    keep("F30.rate", P30 / E30)
    line("P107(b) slip: 1400 J less 400 W, the 3 s left out", E30 - P30, "J")

    header("24. Lesson manuscript: the values shown at four significant figures, and the data restated")
    fm1, _, _ = punch(0.020, 0.012, 300e6, 0.100)
    fm9, _, _ = punch(0.025, 0.010, 350e6, 0.080)
    fm101, E101, _ = punch(0.016, 0.008, 400e6, 0.06)
    for tag, d, t in (("P001", 0.020, 0.012), ("P002", 0.025, 0.010), ("P101", 0.016, 0.008)):
        line(f"{tag}: sheared area", f"{sig4(math.pi * d * t)} m2")
    line("C1: sheared area in mm2", f"{sig4(math.pi * 0.020 * 0.012 * 1e6)} mm2")
    line("P001, P002, P101: largest force", f"{sig4(fm1 / 1000)}, {sig4(fm9 / 1000)}, {sig4(fm101 / 1000)} kN")
    line("P001, P002, P101: energy per hole", f"{sig4(Eh)}, {sig4(E9)}, {sig4(E101)} J")
    line("C2 and A002: energy for 8, 12, 16, 20 mm", ", ".join(sig4(punch(0.020, m / 1000, 300e6, 0.1)[1]) for m in (8, 12, 16, 20)) + " J")
    line("A002: motor power at 8 and 20 mm", ", ".join(sig4(punch(0.020, m / 1000, 300e6, 0.1)[1] / 2.0) for m in (8, 20)) + " W")
    line("A002: largest force at 8 and 20 mm", ", ".join(sig4(punch(0.020, m / 1000, 300e6, 0.1)[0] / 1000) for m in (8, 20)) + " kN")
    line("press: E, motor, motor in the punch, flywheel", f"{sig4(Eh)} J, {sig4(pr['P'])} W, {sig4(pr['Em'])} J, {sig4(pr['dE'])} J")
    line("P002 slips", f"{sig4(math.pi * 350e6 * 0.0125 * 0.010 / 1000)} kN, {sig4(350e6 * math.pi * 0.025 ** 2 / 4 / 1000)} kN, {sig4(fm9 * 0.010)} J")
    line("P004 answer and slips", f"{sig4(E9 / 3.0)} W, {sig4(E9 * 20.0)} W, {sig4(E9 / 20.0)} W")
    line("P006: share, motor, flywheel, inertia", f"{sig4(0.0625)}, {sig4(p12['Em'])} J, {sig4(p12['dE'])} J, {sig4(p12['dE'] / (0.08 * w12 * w12))} kg m2")
    line("P006 slips: motor, flywheel, inertias", f"{sig4(E9 * 0.125)} J, {sig4(E9 * 0.875)} J, {sig4(E9 / (0.08 * w12 ** 2))}, {sig4(p12['dE'] / (0.04 * w12 ** 2))}, {sig4(p12['dE'] / (0.08 * 300.0 ** 2))} kg m2")
    line("P007: inertia", f"{sig4(2 * 1900.0 / (wa * wa - wb * wb))} kg m2")
    w300, w285, w320 = 300 * RPM, 285 * RPM, 320 * RPM
    line("P008: inertia and slips", f"{sig4(4800.0 / (w300 ** 2 - w285 ** 2))}, {sig4(6000.0 / (w300 ** 2 - w285 ** 2))}, {sig4(4800.0 / (300.0 ** 2 - 285.0 ** 2))} kg m2")
    w9 = math.sqrt(w320 ** 2 - 2 * 6240.0 / 30.0)
    line("P009: speed after, time to refill, rivets an hour", f"{sig4(rpm(w9))} rev/min, {sig4(6240.0 / 2200.0)} s, {sig4(3600 * 2200.0 / 8000.0)}")
    w10 = math.sqrt(w300 ** 2 - 2 * 4250.0 / 20.0)
    line("P010: speed after, time to refill, rivets an hour", f"{sig4(rpm(w10))} rev/min, {sig4(4250.0 / 1500.0)} s, {sig4(3600 * 1500.0 / 5000.0)}")
    line("P010 slips: speed, time, rate", f"{sig4(rpm(math.sqrt(w300 ** 2 - 500.0)))} rev/min, {sig4(5000.0 / 1500.0)} s, {sig4(3600.0 / (4250.0 / 1500.0))}")
    Imin = 2 * pr["dE"] / w270 ** 2
    line("P011: held, stall angle, smallest inertia", f"{sig4(held)} J, {sig4(held / (pr['Tp'] - Tm) / DEG)} deg, {sig4(Imin)} kg m2")
    line("P011: short in each cycle, holes a minute", f"{sig4(Eh - 1000.0)} J, {sig4(60 * 500.0 / Eh)}")
    I16 = 0.1 * I12
    k16 = 0.5 * I16 * w12 ** 2
    line("P012: inertia as given", f"{I16:.5f} kg m2")
    line("P012: held, stall angle, smallest inertia", f"{sig4(k16)} J, {sig4(k16 / (p12['Tp'] - p12['Tm']) / DEG)} deg, {sig4(2 * p12['dE'] / w12 ** 2)} kg m2")
    line("P012: punch torque, motor torque as given", f"{p12['Tp']:.2f}, {p12['Tm']:.2f} N m")
    line("P012 slips: held, stall angle, smallest inertia", f"{sig4(2 * k16)} J, {sig4(k16 / p12['Tp'] / DEG)} deg, {sig4(2 * E9 / w12 ** 2)} kg m2")
    w250 = 250 * RPM
    line("P101 slips", f"{sig4(fm101 * 0.008)} J, {sig4(E101 / 2)} J")
    line("P102 slip", f"{sig4(1200.0 / 45.0)} W")
    line("P104 old data (see 25): answer and slips", f"{sig4(1656.0 / (0.05 * w250 ** 2))}, {sig4(1800.0 / (0.05 * w250 ** 2))}, {sig4(1656.0 / (0.025 * w250 ** 2))} kg m2")
    line("P106: speed after, slip, time to refill, slip", f"{sig4(rpm(w6b))} rev/min, {sig4(rpm(math.sqrt(w6 ** 2 - 2 * E6 / I6)))} rev/min, {sig4(tr)} s, {sig4(E6 / P)} s")
    held7 = 0.5 * 3.0 * w270 ** 2
    line("P107 old data (see 25): held, angle, inertia", f"{sig4(held7)} J, {sig4(held7 / (pr['Tp'] - Tm) / DEG)} deg, {sig4(Imin)} kg m2")
    line("P107 old data (see 25): slips", f"{sig4(held7 / pr['Tp'] / DEG)} deg, {sig4(2 * Eh / w270 ** 2)} kg m2")
    line("P108 slip", f"{sig4(2000.0 * 36.0 / 3240.0)} J")
    line("P005: 1 + C_s / 2 and 1 - C_s / 2 for C_s = 0.10", f"{1 + 0.10 / 2:.2f}, {1 - 0.10 / 2:.2f}")
    line("speeds with F1's flywheel, before and after", f"{sig4(rpm(w1))} and {sig4(rpm(band(pr['dE'], I1, wm)[2]))} rev/min")

    emit("")
    emit(f"  route pairs that differ beyond tolerance in sections 21 to 23: {len(FAILS) - before}")


# ---------------------------------------------------------------- section 26 (runtime wave 2)

WRITTEN = {}


def written_values():
    """Section 26 (runtime wave 2): slip answers and quoted values of the written sections and of the screen
    that no fixture holds. Each is worked out here without the application model and stored in the "written"
    block of draft/fixtures.json. Appended at the end so that no earlier line moves."""
    header("26. Runtime wave 2: numbers of the written sections and the screen that no fixture holds")

    def put(key, value, unit=""):
        line(f"  {key}", value, unit)
        WRITTEN[key] = {"value": value, "unit": unit or "1", "line": f"d06:L{len(OUT)}"}

    pi = math.pi
    w230, w270, w280, w300, w220 = (n * RPM for n in (230, 270, 280, 300, 220))
    w240, w216, w285 = 240 * RPM, 216 * RPM, 285 * RPM
    E1 = 0.5 * 300e6 * pi * 0.020 * 0.012 ** 2
    E2 = 0.5 * 350e6 * pi * 0.025 * 0.010 ** 2
    F2 = 350e6 * pi * 0.025 * 0.010
    f1, turns = 0.06, 9
    span = TWO_PI * turns
    I10 = E1 * (1 - f1) / (w270 ** 2 * 0.10)

    # Slips of the practice problems and assessment items.
    put("p002SlipRadius", F2 / 2 / 1000, "kN")
    put("p002SlipFace", 350e6 * pi * 0.025 ** 2 / 4 / 1000, "kN")
    put("p002SlipNoHalf", F2 * 0.010, "J")
    put("p004SlipTimesRate", E2 * 20, "W")
    put("p004SlipByRate", E2 / 20, "W")
    put("p006SlipShare", 0.010 / 0.080)
    put("p006SlipMotor", E2 * 0.010 / 0.080, "J")
    put("p006SlipFlywheel", E2 * (1 - 0.010 / 0.080), "J")
    dE6 = E2 * (1 - 0.0625)
    put("p006SlipWholeEnergy", E2 / (w300 ** 2 * 0.08), "kg m2")
    put("p006SlipHalfBand", dE6 / (w300 ** 2 * 0.04), "kg m2")
    put("p006SlipRevMin", dE6 / (300.0 ** 2 * 0.08), "kg m2")
    put("p006SlipBefore", 300 * 1.08, "rev/min")
    put("p006SlipAfter", 300 * 0.92, "rev/min")
    put("p008SlipTimesRate", 3000 * 30, "W")
    put("p008SlipWholeInertia", 2 * 3000 / (w300 ** 2 - w285 ** 2), "kg m2")
    put("p008SlipRevMin", 2 * 2400 / (300.0 ** 2 - 285.0 ** 2), "kg m2")
    put("p010SlipSpeed", math.sqrt(w300 ** 2 - 2 * 5000 / 20) / RPM, "rev/min")
    put("p010SlipRefill", 5000 / 1500, "s")
    put("p010SlipRate", 3600 / (4250 / 1500))
    I12 = 0.1 * dE6 / (w300 ** 2 * 0.08)
    held12 = 0.5 * I12 * w300 ** 2
    T_m12, T_p12 = E2 / (TWO_PI * 15), E2 / (0.0625 * TWO_PI * 15)
    put("p012SlipNoHalf", 2 * held12, "J")
    put("p012SlipPunchOnly", held12 / T_p12 / DEG, "deg")
    put("p012SlipWholeEnergy", 2 * E2 / w300 ** 2, "kg m2")
    put("p101SlipRadius", 0.5 * 400e6 * pi * 0.008 * 0.008 ** 2, "J")
    put("p102SlipTimesRate", 1200 * 45, "W")
    put("p102SlipByRate", 1200 / 45, "W")
    put("p104SlipWholeEnergy", 2350 / (w220 ** 2 * 0.06), "kg m2")
    put("p104SlipHalfBand", 2160 / (w220 ** 2 * 0.03), "kg m2")
    put("p105SlipRatio", 15 / 10)
    put("p105SlipCube", (15 / 10) ** 3)
    put("p106SlipRefill", 6000 / 1800, "s")
    put("p106SlipSpeed", math.sqrt(w280 ** 2 - 2 * 6000 / 25) / RPM, "rev/min")
    held7 = 0.5 * 3.5 * w230 ** 2
    E7 = 480 * pi
    put("p107SlipPunchOnly", held7 / (E7 / (0.04 * TWO_PI * 12)) / DEG, "deg")
    put("p107SlipWholeEnergy", 2 * E7 / w230 ** 2, "kg m2")
    put("p108SlipShafts", 2000 * 36 / 3240, "J")

    # Givens, steps and quoted values of the written sections.
    area1 = pi * 0.020 * 0.012
    put("sharedAreaPreset", area1, "m2")
    put("sharedAreaPresetMm2", area1 * 1e6, "mm2")
    put("sharedMid270", w270, "rad/s")
    put("sharedMid270Squared", w270 ** 2, "rad2/s2")
    put("sharedPunchPowerKW", E1 / 0.12 / 1000, "kW")
    put("sharedCrankPunchDeg", f1 * 360, "deg")
    put("p003Cycle", 60 / 24, "s")
    put("p004Cycle", 60 / 20, "s")
    put("p002Area", pi * 0.025 * 0.010, "m2")
    put("p005Fast", w270 * 1.05, "rad/s")
    put("p005Slow", w270 * 0.95, "rad/s")
    put("p006Mid", w300, "rad/s")
    put("p006MidSquared", w300 ** 2, "rad2/s2")
    put("p007From", w240, "rad/s")
    put("p007To", w216, "rad/s")
    put("p007FromSquared", w240 ** 2, "rad2/s2")
    put("p007ToSquared", w216 ** 2, "rad2/s2")
    put("p007Difference", w240 ** 2 - w216 ** 2, "rad2/s2")
    put("p007Percent", 100 * 24 / 228, "%")
    put("p008From", w300, "rad/s")
    put("p008To", w285, "rad/s")
    put("p008FromSquared", w300 ** 2, "rad2/s2")
    put("p008ToSquared", w285 ** 2, "rad2/s2")
    put("p008Difference", w300 ** 2 - w285 ** 2, "rad2/s2")
    w320 = 320 * RPM
    put("p009Before", w320, "rad/s")
    put("p009BeforeSquared", w320 ** 2, "rad2/s2")
    put("p009AfterSquared", w320 ** 2 - 2 * 6240 / 30, "rad2/s2")
    put("p010Before", w300, "rad/s")
    put("p010BeforeSquared", w300 ** 2, "rad2/s2")
    put("p010AfterSquared", w300 ** 2 - 2 * 4250 / 20, "rad2/s2")
    put("p010Cycle", 5000 / 1500, "s")
    put("p011Speed", w270, "rad/s")
    put("p011SpeedSquared", w270 ** 2, "rad2/s2")
    put("p011Net", E1 / (f1 * span) - E1 / span, "N m")
    put("p011Percent", 75, "%")
    put("p012SpeedSquared", w300 ** 2, "rad2/s2")
    put("p012Speed", w300, "rad/s")
    put("p012MotorTorque", T_m12, "N m")
    put("p012PunchTorque", T_p12, "N m")
    put("p012Net", T_p12 - T_m12, "N m")
    put("p012StopRad", held12 / (T_p12 - T_m12), "rad")
    put("p012Percent", 100 * held12 / (T_p12 - T_m12) / (0.0625 * TWO_PI * 15), "%")
    area101 = pi * 0.016 * 0.008
    put("p101Area", area101, "m2")
    put("p101ForceKN", 400e6 * area101 / 1000, "kN")
    put("p102Cycle", math.floor(1000 * 60 / 45) / 1000, "s")
    put("p104Speed", w220, "rad/s")
    put("p104SpeedSquared", w220 ** 2, "rad2/s2")
    put("p104Product", w220 ** 2 * 0.06, "rad2/s2")
    put("p106Before", w280, "rad/s")
    put("p106BeforeSquared", w280 ** 2, "rad2/s2")
    put("p106AfterSquared", w280 ** 2 - 2 * 4920 / 25, "rad2/s2")
    put("p107Speed", w230, "rad/s")
    put("p107SpeedSquared", w230 ** 2, "rad2/s2")
    put("p107StopRad", held7 / (E7 / (0.04 * TWO_PI * 12) - E7 / (TWO_PI * 12)), "rad")
    put("p107Percent", 70, "%")
    put("p108Share", 0.25 / 2.5)
    put("p008FromMotor", 1500 * 0.4, "J")
    put("p009FromMotor", 2200 * 0.8, "J")
    put("p010FromMotor", 1500 * 0.5, "J")
    put("p106FromMotor", 1800 * 0.6, "J")
    put("p107PunchAngle", 0.04 * 12 * 360, "deg")
    put("p107NetTorque", E7 / (0.04 * TWO_PI * 12) - E7 / (TWO_PI * 12), "N m")

    # A motor too small: the speed at the start of each hole, from the speed before the punch of the just-enough
    # motor, with the F4 flywheel. Route: hole by hole, the energy held less what a hole takes from it.
    def slowdown(shape, power, inertia):
        T_m = E1 / span
        height = E1 / (f1 * span) * (1 if shape == "rectangle" else 2)
        thp = f1 * span

        def walk(torque, n=200000):
            h, led, lo, hi = thp / n, 0.0, 0.0, 0.0
            for i in range(n):
                th = (i + 0.5) * h
                load = height if shape == "rectangle" else height * (1 - abs(2 * th / thp - 1))
                led += (torque - load) * h
                lo, hi = min(lo, led), max(hi, led)
            return lo, hi

        lo, hi = walk(T_m)
        swing = hi - lo
        top = w270 + swing / (2 * inertia * w270)
        before = math.sqrt(top ** 2 - 2 * hi / inertia)
        torque = power * 2.0 / span
        draw = -walk(torque)[0]
        short = E1 - power * 2.0
        held, holes = 0.5 * inertia * before ** 2, 0
        speeds = [before]
        while held > draw:
            holes += 1
            held -= short
            speeds.append(math.sqrt(max(2 * held / inertia, 0.0)))
        return holes, speeds

    holes, speeds = slowdown("rectangle", 500.0, I10)
    put("slowdownHoles", holes)
    put("slowdownSecondSpeed", speeds[1], "rad/s")
    put("slowdownStoppingSpeed", speeds[holes], "rad/s")
    put("slowdownTriangleHoles", slowdown("triangle", 500.0, I10)[0])

    # Where the too-light flywheel of F3 stops with the punch force falling instead of the flat pulse (section 22).
    held3 = 0.5 * 0.15 * I10 * w270 ** 2
    Tpk = 2 * E1 / (f1 * span)
    k, A = Tpk / (2 * f1 * span), Tpk - E1 / span
    put("fallingForceStallDeg", (A - math.sqrt(A * A - 4 * k * held3)) / (2 * k) / DEG, "deg")

    # Results a page states that the model works out: the falling force's extra share, and the small motor's energy in one cycle of F4.
    put("fallingForceExtraShare", KEPT["F2.dE"][0] / KEPT["F1.dE"][0] - 1)
    put("p011MotorPerCycle", 500.0 * 2.0, "J")


# ---------------------------------------------------------------- --fixtures: draft/fixtures.json (pure data)

def fx(key, unit=None, rtol=1e-9, atol=0.0, pick=None, times=1.0, scale=None):
    """One expected value, taken from what the run kept, with the output line that printed it."""
    value, ln = KEPT[key]
    if pick is not None:
        value = value[pick]
    value = value * times
    out = {"value": value, "unit": unit or "1"}
    out["line"] = f"d06:L{ln}"
    out["tolerance"] = {"rtol": rtol, "atol": atol, "scale": scale if scale is not None else (abs(value) or 1.0)}
    return out


def fixtures():
    out = []

    def add(fid, purpose, inputs, expected, status="valid", codes=None, reference_only=False):
        item = {"id": fid, "purpose": purpose, "inputs": inputs, "status": status}
        if codes:
            item["codes"] = codes
        if reference_only:
            item["referenceOnly"] = True
        item["expected"] = expected
        out.append(item)

    def J(k, **kw):
        return fx(k, "J", **kw)

    def W(k, **kw):
        return fx(k, "W", **kw)

    def kgm2(k, **kw):
        return fx(k, "kg m2", **kw)

    def speed(k, **kw):
        return fx(k, "rad/s", **kw)

    def secs(k, **kw):
        return fx(k, "s", **kw)

    def rad(k):
        return fx(k, "rad", rtol=0.0, atol=1e-9, scale=1.0)

    def share(k, **kw):
        return fx(k, None, atol=1e-9, scale=1.0, **kw)

    def punch_in(d, t, tau, stroke):
        return {"kind": "punch", "holeDiameterM": d, "plateThicknessM": t, "shearStrengthPa": tau, "strokeM": stroke}

    def energy_in(E, f):
        return {"kind": "energy", "energyPerOperationJ": E, "share": f}

    def timed_in(E, t_op):
        return {"kind": "timed", "energyPerOperationJ": E, "operationTimeS": t_op}

    balanced = {"kind": "balanced"}
    rate = {"kind": "from-rate"}

    def before(w):
        return {"kind": "before-operation", "speedRadS": w}

    def torque_motor(P):
        return {"kind": "steady-torque", "powerW": P}

    def power_motor(P):
        return {"kind": "steady-power", "powerW": P}

    def press_in(operation, tc, turns, I=None, spd=None, motor=None, shape="rectangle"):
        d = {"operation": operation, "pulseShape": shape, "cycleTimeS": tc, "flywheelTurnsPerCycle": turns,
             "speed": spd or rate, "motor": motor or balanced}
        if I is not None:
            d["inertiaKgM2"] = I
        return d

    def timed_params(operation, tc=None, I=None, w=None, motor=None):
        d = {"operation": operation, "motor": motor or balanced}
        if tc is not None:
            d["cycleTimeS"] = tc
        if I is not None:
            d["inertiaKgM2"] = I
        if w is not None:
            d["speed"] = before(w)
        return d

    f1 = punch_in(0.020, 0.012, 300e6, 0.100)
    w270, w300, w320 = 270 * RPM, 300 * RPM, 320 * RPM
    I1 = KEPT["F1.I"][0]
    E9 = KEPT["F9.E"][0]

    add("D06-F0", "Starter hand-check: 120 J every 3 s, taking 1 s", timed_params(timed_in(120.0, 1.0), tc=3.0),
        {"motorPowerW": W("F0.P"), "motorEnergyDuringOperationJ": J("F0.Em"), "flywheelEnergyJ": J("F0.dE"),
         "energyReturnedBetweenOperationsJ": J("F0.back")})

    plates = []
    for mm in (8, 12, 16, 20):
        k = f"F1.plate{mm}"
        plates.append({"plateThicknessM": mm / 1000, "energyPerOperationJ": J(k, pick=0),
                       "flywheelEnergyJ": J(k, pick=1),
                       "coefficient": share(k, pick=2), "speedBeforeRadS": speed(k, pick=3),
                       "speedAfterRadS": speed(k, pick=4)})
    wheels = []
    for Ii in (16, 8, 4, 2, 1):
        k = f"F1.I{Ii}"
        wheels.append({"inertiaKgM2": float(Ii), "coefficient": share(k, pick=0),
                       "speedBeforeRadS": speed(k, pick=1), "speedAfterRadS": speed(k, pick=2)})
    a002 = []
    for mm in (8, 12, 16, 20):
        k = f"A002.{mm}"
        a002.append({"plateThicknessM": mm / 1000, "coefficient": share(k, pick=0),
                     "speedBeforeRadS": speed(k, pick=1), "speedAfterRadS": speed(k, pick=2)})
    add("D06-F1", "The press preset: bookkeeping, sizing for 10 % in total, what-if tables",
        {**press_in(f1, 2.0, 9, spd=rate), "allowedCoefficient": 0.10},
        {"largestForceN": fx("F1.Fmax", "N"), "energyPerOperationJ": J("F1.E"), "dutyFraction": share("F1.f"),
         "cycleTimeS": secs("F1.tc"), "punchTimeS": secs("F1.tp"), "rechargeTimeS": secs("F1.tr"),
         "motorPowerW": W("F1.P"), "motorEnergyDuringOperationJ": J("F1.Em"), "flywheelEnergyJ": J("F1.dE"),
         "cycleAngleRad": rad("F1.span"), "punchAngleRad": rad("F1.thp"), "motorTorqueNm": fx("F1.Tm", "N m"),
         "pulseTorqueNm": fx("F1.Tp", "N m"), "lowestStoredEnergyJ": J("F1.Elow"), "inertiaKgM2": kgm2("F1.I"),
         "speedBeforeRadS": speed("F1.w1"), "speedAfterRadS": speed("F1.w2"),
         "smallestInertiaAtThisSpeedKgM2": kgm2("F1.Ilim"),
         "experimentInitialState": {"inertiaKgM2": 16.0, "coefficient": share("F1.init", pick=0),
                                    "speedBeforeRadS": speed("F1.init", pick=1),
                                    "speedAfterRadS": speed("F1.init", pick=2)},
         "plateTableSizedFlywheel": plates, "flywheelTable": wheels, "plateTableAt16KgM2": a002})

    add("D06-F2", "Triangular pulse of the same energy and angle",
        press_in(f1, 2.0, 9, I=I1, shape="triangle"),
        {"peakPulseTorqueNm": fx("F2.pk", "N m"), "flywheelEnergyJ": J("F2.dE"),
         "speedMaxRadS": speed("F2.w1"), "speedMinRadS": speed("F2.w2")})

    add("D06-F3", "Flywheel too light: stall inside the punch", press_in(f1, 2.0, 9, I=KEPT["F3.I"][0], spd=before(w270)),
        {"energyHeldJ": J("F3.held"), "energyNeededJ": J("F3.need"), "stallAngleRad": rad("F3.th"),
         "stallTimeS": secs("F3.t"), "smallestInertiaKgM2": kgm2("F3.Imin")},
        "event-limited", ["D06.stall", "D03.stall"])

    add("D06-F4", "Motor too small", press_in(f1, 2.0, 9, I=I1, motor=torque_motor(500.0)),
        {"energyInPerCycleJ": J("F4.in"), "energyOutPerCycleJ": J("F4.out"), "shortfallJ": J("F4.short"),
         "fastestSteadyRatePerS": fx("F4.rate", "1/s"),
         "holesBeforeStoppingFromSizedSpeed": fx("F4.holes", None, rtol=0.0, scale=1.0)},
        "infeasible", ["D06.motor-too-small"])

    add("D06-F5", "Riveter, steady power, as fast as the motor allows",
        timed_params(timed_in(8000.0, 0.8), I=30.0, w=w320, motor=power_motor(2200.0)),
        {"flywheelEnergyJ": J("F5.dE"), "speedBeforeRadS": speed("F5.w1"), "speedAfterRadS": speed("F5.w2"),
         "rechargeTimeS": secs("F5.tr"), "cycleTimeS": secs("F5.tc"), "fastestSteadyRatePerS": fx("F5.rate", "1/s"),
         "shareOfTime": share("F5.tshare"), "shareOfAngle": share("F5.ashare")})

    for tag, label in (("F6a", "share 0"), ("F6b", "share 1.2"), ("F6c", "share 1")):
        add("D06-" + tag, "Invalid " + label, press_in(energy_in(1000.0, KEPT[tag][0]), 2.0, 9, I=I1),
            {"line": f"d06:L{KEPT[tag][1]}"}, "invalid-input", ["D06.duty-fraction-out-of-range"])

    add("D06-F7", "Steady-power motor over an angle pulse: size of the mixed schedule",
        press_in(f1, 2.0, 9, I=I1, motor=power_motor(KEPT["F1.P"][0])),
        {"punchTimeS": secs("F7.tp", rtol=1e-8), "motorEnergyDuringOperationJ": J("F7.Em", rtol=1e-8),
         "flywheelEnergyJ": J("F7.dE", rtol=1e-8), "speedAfterRadS": speed("F7.w2", rtol=1e-8)},
        "unsupported", ["D06.mixed-schedule"], reference_only=True)

    add("D06-F8", "Size of assumption (b): punch share of a crank angle, crank radius s / 2, very long rod",
        {"holePunch": f1, "crankRadiusM": 0.05},
        {name: {"share": share("F8s." + key), "motorEnergyDuringOperationJ": J("F8." + key, pick=1),
                "flywheelEnergyJ": J("F8." + key, pick=2)}
         for name, key in (("uniformSpeed", "uniform"), ("endingAtDeadCentre", "ending"), ("centredOnMidStroke", "centred"))},
        reference_only=True)

    add("D06-F9", "P002: new punch", punch_in(0.025, 0.010, 350e6, 0.080),
        {"largestForceN": fx("F9.Fmax", "N"), "energyPerOperationJ": J("F9.E")})
    add("D06-F10", "P003: shearing machine", {"energyPerOperationJ": 2500.0, "cycleTimeS": 2.5},
        {"motorPowerW": W("F10.P")})
    add("D06-F11", "P004: F9's press at 20 holes a minute", {"energyPerOperationJ": E9, "cycleTimeS": 3.0},
        {"motorPowerW": W("F11.P")})
    add("D06-F12", "P006: size the flywheel of F9's press",
        {**press_in(punch_in(0.025, 0.010, 350e6, 0.080), 3.0, 15), "allowedCoefficient": 0.08},
        {"dutyFraction": share("F12.f"), "motorEnergyDuringOperationJ": J("F12.Em"), "flywheelEnergyJ": J("F12.dE"),
         "inertiaKgM2": kgm2("F12.I"), "speedBeforeRadS": speed("F12.w1"), "speedAfterRadS": speed("F12.w2")})
    add("D06-F13", "P007: inertia for an allowed drop",
        {**timed_params(timed_in(2500.0, 0.6), tc=2.5, w=240 * RPM, motor=power_motor(1000.0)), "lowestSpeedRadS": 216 * RPM},
        {"motorEnergyDuringOperationJ": J("F13.Em"), "flywheelEnergyJ": J("F13.dE"), "inertiaKgM2": kgm2("F13.I")})
    add("D06-F14", "P008: allowed drop, new numbers",
        {**timed_params(timed_in(3000.0, 0.4), tc=2.0, w=w300), "lowestSpeedRadS": 285 * RPM},
        {"motorPowerW": W("F14.P"), "flywheelEnergyJ": J("F14.dE"), "inertiaKgM2": kgm2("F14.I")})
    add("D06-F15", "P010: riveter", timed_params(timed_in(5000.0, 0.5), I=20.0, w=w300, motor=power_motor(1500.0)),
        {"flywheelEnergyJ": J("F15.dE"), "speedAfterRadS": speed("F15.w2"), "rechargeTimeS": secs("F15.tr"),
         "fastestSteadyRatePerS": fx("F15.rate", "1/s")})
    add("D06-F16", "P012: F12's press with a tenth of its flywheel",
        press_in(punch_in(0.025, 0.010, 350e6, 0.080), 3.0, 15, I=KEPT["F16.I"][0], spd=before(w300)),
        {"energyHeldJ": J("F16.held"), "energyNeededJ": J("F16.need"), "punchAngleRad": rad("F16.thp"),
         "stallAngleRad": rad("F16.th"), "smallestInertiaKgM2": kgm2("F16.Imin")},
        "event-limited", ["D06.stall", "D03.stall"])

    add("D06-F17", "P101", punch_in(0.016, 0.008, 400e6, 0.06),
        {"energyPerOperationJ": J("F17.E"), "slipWithoutHalfJ": J("F17.slip")})
    add("D06-F18", "P102", {"energyPerOperationJ": 1200.0, "cycleTimeS": 60.0 / 45.0},
        {"motorPowerW": W("F18.P")})
    add("D06-F19", "P103", {"energyPerOperationJ": 1800.0, "share": 0.08},
        {"motorEnergyDuringOperationJ": J("F19.Em"), "flywheelEnergyJ": J("F19.dE")})
    add("D06-F20", "P104", {"energyPerOperationJ": 2350.0, "motorEnergyDuringOperationJ": 190.0, "speedMidRadS": 220 * RPM,
                              "allowedCoefficient": 0.06},
        {"flywheelEnergyJ": J("F20.dE"), "inertiaKgM2": kgm2("F20.I")})
    add("D06-F21", "P105", {"plateThicknessFromM": 0.010, "plateThicknessToM": 0.015, "holeDiameterM": 0.020},
        {"energyRatio": share("F21.ratio")})
    add("D06-F22", "P106", timed_params(timed_in(6000.0, 0.6), I=25.0, w=280 * RPM, motor=power_motor(1800.0)),
        {"flywheelEnergyJ": J("F22.dE"), "speedAfterRadS": speed("F22.w2"), "rechargeTimeS": secs("F22.tr")})
    add("D06-F23", "P107, first part: does a press of its own get through with 3.5 kg m2",
        press_in(energy_in(KEPT["F23.E"][0], 0.04), 12 * 60.0 / 230.0, 12, I=3.5, spd=before(230 * RPM)),
        {"energyHeldJ": J("F23.held"), "energyNeededJ": J("F23.need"), "stallAngleRad": rad("F23.th"),
         "smallestInertiaKgM2": kgm2("F23.Imin")},
        "event-limited", ["D06.stall", "D03.stall"])
    add("D06-F24", "P108", {**timed_params(timed_in(2000.0, 0.25), tc=2.5), "flywheelTurnsPerCycle": 9},
        {"motorPowerW": W("F24.P"), "motorEnergyDuringOperationJ": J("F24.Em"), "dutyFraction": share("F24.share")})

    add("D06-F25", "Press with a 1000 W steady-torque motor: power to spare",
        press_in(f1, 2.0, 9, I=I1, motor=torque_motor(1000.0)),
        {"motorTorqueNm": fx("F25.T", "N m"), "motorEnergyDuringOperationJ": J("F25.Em"), "flywheelEnergyJ": J("F25.dE"),
         "motorStopsAtAngleRad": rad("F25.off"), "speedBeforeRadS": speed("F25.w1"), "speedAfterRadS": speed("F25.w2"),
         "coefficient": share("F25.C"), "rechargeTimeS": secs("F25.tr"), "idleTimeS": secs("F25.ti"),
         "cycleTimeS": secs("F25.tc")}, "valid", ["D06.motor-idles"])
    add("D06-F26-1", "Riveter every 5 s, 2.2 kW: power to spare",
        timed_params(timed_in(8000.0, 0.8), tc=5.0, I=30.0, w=w320, motor=power_motor(2200.0)),
        {"rechargeTimeS": secs("F26.tr"), "idleTimeS": secs("F26.ti")}, "valid", ["D06.motor-idles"])
    add("D06-F26-2", "Riveter every 5 s, just enough motor",
        timed_params(timed_in(8000.0, 0.8), tc=5.0, I=30.0, w=w320),
        {"motorPowerW": W("F26.Pb"), "flywheelEnergyJ": J("F26.dEb"), "speedAfterRadS": speed("F26.w2b")})
    add("D06-F26-3", "Riveter every 5 s, 12 kW: the flywheel gives nothing",
        timed_params(timed_in(8000.0, 0.8), tc=5.0, I=30.0, w=w320, motor=power_motor(12000.0)),
        {"flywheelEnergyJ": J("F26.dEbig", scale=8000.0), "idleTimeS": secs("F26.tibig"),
         "fastestSteadyRatePerS": fx("F26.ratebig", "1/s")}, "valid", ["D06.motor-idles"])
    add("D06-F27", "Riveter with a flywheel too light: timed stall",
        timed_params(timed_in(8000.0, 0.8), I=10.0, w=w320, motor=power_motor(2200.0)),
        {"energyHeldJ": J("F27.held"), "energyNeededJ": J("F27.need"), "stallTimeS": secs("F27.t"),
         "smallestInertiaKgM2": kgm2("F27.Imin")}, "event-limited", ["D06.stall", "D03.stall"])
    add("D06-F28", "Triangular pulse, speed stated before it: smallest flywheel",
        press_in(f1, 2.0, 9, I=I1, spd=before(w270), shape="triangle"),
        {"highestStoredEnergyJ": J("F28.hi", atol=1e-9), "lowestStoredEnergyJ": J("F28.lo"),
         "smallestInertiaKgM2": kgm2("F28.Imin")})
    add("D06-F29", "Plate thicker than the stroke", punch_in(0.040, 0.030, 300e6, 0.010),
        {"line": f"d06:L{KEPT['F29'][1]}"}, "invalid-input", ["D06.plate-too-thick"])
    add("D06-F30", "P107, second part: a 400 W motor, 1400 J a hole every 3 s",
        {"energyPerOperationJ": 1400.0, "cycleTimeS": 3.0, "motor": torque_motor(400.0)},
        {"energyInPerCycleJ": J("F30.in"), "shortfallJ": J("F30.short"), "fastestSteadyRatePerS": fx("F30.rate", "1/s")},
        "infeasible", ["D06.motor-too-small"])

    return {"topic": "D06", "title": "Intermittent machines", "ssotRevision": "0.3",
            "status": "draft: Phase B, written on the owner's instruction of 24 December 2026; not a scope review, "
                      "source check or faculty approval",
            "generatedBy": "reference/d06_reference.py --fixtures (pure data; do not edit by hand)",
            "lineSource": "reference/d06_reference_output.txt; 'd06:Ln' is line n, the line that prints the value",
            "convention": "D-xy-ccw-v1 on the flywheel shaft; SI; angles in rad; shares and coefficients as fractions; "
                          "rates per second",
            "toleranceRule": "a numeric value passes when |actual - expected| <= atol + rtol * scale. Statuses and "
                             "codes are exact. A line may print degrees, rev/min or per-minute and per-hour rates "
                             "where the data is in rad, rad/s or per second",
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
