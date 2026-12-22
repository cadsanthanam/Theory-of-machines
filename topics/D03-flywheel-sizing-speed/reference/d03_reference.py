#!/usr/bin/env python3
"""D03 Flywheel sizing and speed: independent reference numbers.

DRAFT. Written for the topic specification topics/D03-flywheel-sizing-speed/SSOT.md
(revision 0.2). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts or from any other topic's script (D01 and D02
included); it reads one chapter output file only to check that the values the
specification cites from it print the same digits here.

Run:   py -3.11 -B d03_reference.py            (prints the report)
       py -3.11 -B d03_reference.py --write    (also writes d03_reference_output.txt)
       py -3.11 -B d03_reference.py --check    (fails unless the file on disk is identical)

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
"""

import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d03_reference_output.txt")
CHAPTER_OUT = os.path.normpath(os.path.join(
    HERE, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_reference_output.txt"))
TWO_PI = 2.0 * math.pi
DEG = math.pi / 180.0
RPM = TWO_PI / 60.0

OUT, WORST, CITES, KNOWN, FAILS = [], {}, [], [], []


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
    line("midpoint speed", wm0, "rad/s")
    line("coefficient of fluctuation of speed", C0)
    cite(233, "40.000", dE0, ".3f")
    cite(233, "0.200", C0, ".3f")

    # ------------------------------------------------------------ the D02 preset as input
    header("2. The energy curve consumed: D02's preset, T - T_L = 400 sin 2theta - 150 cos 4theta N m")
    pre = Harm([(2, 0.0, 400.0), (4, -150.0, 0.0)])
    dE, (tH, eH), (tL, eL) = fluct(pre, "D02 preset")
    line("highest stored energy", f"{eH:+.6f} J at {tH / DEG:.4f} deg")
    line("lowest stored energy", f"{eL:+.6f} J at {tL / DEG:.4f} deg")
    line("fluctuation of energy (D02-F1)", dE, "J")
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
    line("inertia I = dE / (w_mid^2 C_s)", I1, "kg m2")
    line("highest speed", f"{wmax:.6f} rad/s = {rpm(wmax):.4f} rev/min")
    line("lowest speed", f"{wmin:.6f} rad/s = {rpm(wmin):.4f} rev/min")
    Ek = 0.5 * I1 * wm * wm
    line("energy of the flywheel at the midpoint speed", Ek, "J")
    line("fluctuation as a share of it (= 2 C_s)", f"{100 * dE / Ek:.6f} %")
    Ipm = dE / (wm * wm * 2 * Cs)
    line("read as 2 % above and below (4 % in total)", Ipm, "kg m2")
    for f, ln in ((0.5, 240), (2.0, 241)):
        Cf = band_mid(dE, f * I1, wm)[0]
        line(f"inertia x {f}: coefficient of fluctuation of speed", Cf)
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
            emit(f"    I = {Ii:5.1f} kg m2: coefficient would be {Ci:.6f} (2 or more): no running speed")
            cite(ln, f"{Ci:.3f}", Ci, ".3f")
        else:
            emit(f"    I = {Ii:5.1f} kg m2: coefficient {Ci:.6f}, speed {rpm(a):.4f} to {rpm(b):.4f} rev/min")
            cite(ln, f"{Ci:.5f}", Ci, ".5f")
            cite(ln, f"{rpm(a):.2f}", rpm(a), ".2f")
            cite(ln, f"{rpm(b):.2f}", rpm(b), ".2f")
    Ilim = dE / (2.0 * wm * wm)
    IlimB = bisect(lambda I: band_mid(dE, I, wm)[0] - 2.0, 0.01, 10.0)
    agree("no-running-speed limit, 300 rev/min", "dE / (2 w_mid^2) / bisection on C_s = 2", Ilim, IlimB, Ilim, 1e-12)
    line("smallest inertia with a running speed at 300 rev/min", Ilim, "kg m2")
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
        line("inertia", Ii, "kg m2")
        line("coefficient of fluctuation of speed", Ci)
        line("highest speed (at the energy high)", f"{b:.6f} rad/s at {tH / DEG:.4f} deg")
        line("lowest speed (at the energy low)", f"{a:.6f} rad/s at {tL / DEG:.4f} deg")
        line("largest |exact - linearised|", f"{dd:.4e} rad/s = {100 * dd / wm:.4f} % of w_mid")
        line("  at (the curve repeats every half turn)", f"{td / DEG:.2f} and {td / DEG + 180:.2f} deg")
        line("cycle time (Simpson of dtheta / w)", T_A, "s")
        line("cycle time by time stepping, dt 1e-4 / 2e-4 s", f"{r['t']:.9f} / {r2['t']:.9f} s")
        line("largest |time stepping - exact|, dt 1e-4 / 2e-4 s", f"{r['err']:.3e} / {r2['err']:.3e} rad/s")
        line("time-mean speed (turn / cycle time)", tmean, "rad/s")
        line("angle-mean speed", amean, "rad/s")
        line("time-mean less midpoint, share of midpoint", f"{100 * (tmean - wm) / wm:+.4f} %")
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
    line("linearised highest / lowest speed", f"{lmax3:.6f} / {lmin3:.6f} rad/s")
    line("linearised error at the top / bottom", f"{100 * (lmax3 - emax3) / emax3:+.4f} % / {100 * (lmin3 - emin3) / emin3:+.4f} %")
    mid3 = 0.5 * (emax3 + emin3)
    line("exact coefficient about the midpoint", (emax3 - emin3) / mid3)
    line("midpoint of the exact speeds", mid3, "rad/s")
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
    line("smallest inertia that completes the cycle, 2 dE / w^2", Imin4, "kg m2")
    line("inertia tried (0.8 of it)", I4, "kg m2")
    line("energy of the flywheel at the stated point", 0.5 * I4 * w4 * w4, "J")
    line("stall angle (energy balance)", st / DEG, "deg")
    line("stall angle and time (time stepping)", f"{r4['th'] / DEG:.6f} deg after {r4['t']:.6f} s")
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
    line("  energy of the flywheel at the stated point", 0.5 * I4b * w4b * w4b, "J")
    line("  stall angle", st4b / DEG, "deg")
    line("  stall at 0.8 of the smallest inertia, any stated speed", stall_angle(pre, 0.8 * 2.0 * dE / (w4b * w4b), tH, w4b) / DEG, "deg")

    # ------------------------------------------------------------ F5
    header("7. D03-F5, no running speed: midpoint 60 rev/min, I = 4.838846 kg m2 (0.9 of the limit)")
    w5 = 60 * RPM
    I5 = 0.9 * dE / (2.0 * w5 * w5)
    C5, a5, b5 = band_mid(dE, I5, w5)
    line("inertia", I5, "kg m2")
    line("2 I w_mid^2 (the most the band can hold)", 2.0 * I5 * w5 * w5, "J")
    line("the formula's coefficient", C5)
    line("the formula's lowest speed w_mid (1 - C_s / 2)", w5 * (1.0 - C5 / 2.0), "rad/s")
    line("route B finds a running speed?", "no" if band_mid_B(dE, I5, w5) is None else "yes")
    line("status", "infeasible: D03.no-running-speed")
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
    line("rim section A = m / (rho 2 pi R)", A6 * 1e6, "mm2")
    line("thickness and width (width twice the thickness)", f"{t6 * 1000:.4f} mm x {2 * t6 * 1000:.4f} mm")
    line("rim speed at the highest speed", v6, "m/s")
    line("hoop stress rho v^2", sig / 1e6, "MPa")
    line("rim speed allowed by 6 MPa", math.sqrt(6e6 / rho), "m/s")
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
    line("usual method: fluctuation of the D02 curve at 100 rad/s", dE7, "J")
    line("usual method: speed band", f"{lo7:.6f} to {hi7:.6f} rad/s")
    line("usual method: coefficient", C7)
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
    line("with the moving mass: coefficient", C7m)
    line("usual less with-mass coefficient, share of the with-mass one", f"{100 * (C7 - C7m) / C7m:+.4f} %")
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
    line("inertia for 4 % in total at 1500 rev/min", I5b, "kg m2")
    line("speed band", f"{rpm(a5b):.4f} to {rpm(b5b):.4f} rev/min")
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

    emit("")
    emit("  D03-F8, P002 practice O1: D02-F3 curve at 240 rev/min, 3 % in total")
    w = 240 * RPM
    I = dF3 / (w * w * 0.03)
    C, a, b = band_mid(dF3, I, w)
    line("inertia", I, "kg m2")
    line("speed band", f"{rpm(a):.4f} to {rpm(b):.4f} rev/min = {a:.6f} to {b:.6f} rad/s")

    emit("")
    emit("  D03-F9, P004 practice O2: D02-F2 curve, I = 6 kg m2, midpoint 400 rev/min")
    w = 400 * RPM
    C, a, b = band_mid(dF2, 6.0, w)
    aB, bB = band_mid_B(dF2, 6.0, w)
    agree("w_max, P004", "midpoint identity / bisection on the midpoint", b, bB, w, 1e-12)
    line("coefficient", C)
    line("highest speed", f"{b:.6f} rad/s = {rpm(b):.4f} rev/min at {hF2[0] / DEG:.4f} deg")
    line("lowest speed", f"{a:.6f} rad/s = {rpm(a):.4f} rev/min at {lF2[0] / DEG:.4f} deg")

    emit("")
    emit("  D03-F10, P006 practice O3: D02-F13 curve, 200 rev/min at 0 deg, I = 3 kg m2")
    w = 200 * RPM
    we = w_exact(F13c, 3.0, 0.0, w)
    wl = lambda t: w + F13c.E(t) / (3.0 * w)
    rr = rk4(F13c, 3.0, 0.0, w, 1e-4, TWO_PI, wref=we)
    agree("whole curve, P006", "largest |time stepping - energy balance| / w_ref", rr["err"] / w, 0.0, 1.0, 1e-8)
    line("exact highest / lowest", f"{we(hF13[0]):.6f} / {we(lF13[0]):.6f} rad/s")
    line("linearised highest / lowest", f"{wl(hF13[0]):.6f} / {wl(lF13[0]):.6f} rad/s")
    line("linearised error at the top", f"{100 * (wl(hF13[0]) - we(hF13[0])) / we(hF13[0]):+.4f} %")

    emit("")
    emit("  D03-F11, P008 practice O3: D02 preset, I = 2 kg m2, midpoint 300 rev/min: midpoint against time mean")
    w = 300 * RPM
    C, a, b = band_mid(dE, 2.0, w)
    we = w_exact(pre, 2.0, tL, a)
    Tc = cycle_time(pre, we)
    rr = rk4(pre, 2.0, tL, a, 1e-4, tL + TWO_PI)
    agree("cycle time, P008", "Simpson of dtheta / w / time stepping 1e-4 s", Tc, rr["t"], Tc, 1e-8)
    line("coefficient", C)
    line("speed band", f"{a:.6f} to {b:.6f} rad/s")
    line("cycle time", Tc, "s")
    line("time-mean speed", TWO_PI / Tc, "rad/s")
    line("time-mean less midpoint, share of midpoint", f"{100 * (TWO_PI / Tc - w) / w:+.4f} %")

    emit("")
    emit("  D03-F12, P010 practice O4: D02-F2 curve, 100 rev/min at its fastest point, I = 6 kg m2")
    w = 100 * RPM
    Im = 2.0 * dF2 / (w * w)
    s_ = stall_angle(F2c, 6.0, hF2[0], w)
    rr = rk4(F2c, 6.0, hF2[0], w, 1e-4, hF2[0] + TWO_PI)
    agree("stall angle, P010", "energy balance / time stepping", s_, rr["th"], 1.0, 1e-6)
    line("smallest inertia that completes the cycle", Im, "kg m2")
    line("energy of the flywheel at the stated point", 0.5 * 6.0 * w * w, "J")
    line("stall angle", s_ / DEG, "deg")

    emit("")
    emit("  D03-F13, P012 practice (optional rim): I = 10 kg m2, mean rim radius 0.3 m, steel 7850 kg/m3, 500 rev/min")
    Ir, Rr2, rho2, w = 10.0, 0.3, 7850.0, 500 * RPM
    mr = Ir / Rr2 ** 2
    Ar = mr / (rho2 * TWO_PI * Rr2)
    line("rim mass", mr, "kg")
    line("rim section", Ar * 1e6, "mm2")
    line("thickness and width (width twice the thickness)", f"{math.sqrt(Ar / 2) * 1000:.4f} mm x {2 * math.sqrt(Ar / 2) * 1000:.4f} mm")
    line("rim speed", Rr2 * w, "m/s")
    line("hoop stress", rho2 * (Rr2 * w) ** 2 / 1e6, "MPa")

    emit("")
    emit("  D03-F14, P101 O1: D02-F2 curve, I = 8 kg m2, midpoint 450 rev/min")
    w = 450 * RPM
    C, a, b = band_mid(dF2, 8.0, w)
    line("coefficient of fluctuation of speed", C)
    line("slip: rev/min used in place of rad/s", dF2 / (8.0 * 450.0 ** 2))

    emit("")
    emit("  D03-F15, P102 O1: D02-F3 curve within 1.5 % above and below 360 rev/min")
    w = 360 * RPM
    line("inertia (3 % in total)", dF3 / (w * w * 0.03), "kg m2")
    line("slip: 1.5 % read as the total", dF3 / (w * w * 0.015), "kg m2")

    emit("")
    emit("  D03-F16, P103 O2: D02-F13 curve, I = 4 kg m2, midpoint 250 rev/min")
    w = 250 * RPM
    C, a, b = band_mid(dF13, 4.0, w)
    line("coefficient", C)
    line("highest speed", f"{b:.6f} rad/s = {rpm(b):.4f} rev/min at {hF13[0] / DEG:.4f} deg")
    line("lowest speed", f"{a:.6f} rad/s = {rpm(a):.4f} rev/min at {lF13[0] / DEG:.4f} deg")

    emit("")
    emit("  D03-F17, P104 O2: D02-F12 curve; the fastest and slowest points")
    line("fastest point (energy high)", f"{hF12[0] / DEG:.4f} deg ({hF12[1]:+.6f} J)")
    line("slowest point (energy low)", f"{lF12[0] / DEG:.4f} deg ({lF12[1]:+.6f} J)")
    line("largest net torque (slip)", f"{search_max(F12c.net, 0.0, TWO_PI, 3600)[0] / DEG:.4f} deg")

    emit("")
    emit("  D03-F18, P105 O3: D02-F2 curve, 30 rad/s at 0 deg, I = 2 kg m2")
    w = 30.0
    we = w_exact(F2c, 2.0, 0.0, w)
    wl = lambda t: w + F2c.E(t) / (2.0 * w)
    line("exact highest speed", we(hF2[0]), "rad/s")
    line("linearised highest speed", wl(hF2[0]), "rad/s")
    line("linearised error at the top", f"{100 * (wl(hF2[0]) - we(hF2[0])) / we(hF2[0]):+.4f} %")
    line("exact lowest speed", we(lF2[0]), "rad/s")

    emit("")
    emit("  D03-F19, P107 O4: D02-F3 curve, 120 rev/min at its fastest point, I = 10 kg m2")
    w = 120 * RPM
    Im = 2.0 * dF3 / (w * w)
    s_ = stall_angle(F3c, 10.0, hF3[0], w)
    rr = rk4(F3c, 10.0, hF3[0], w, 1e-4, hF3[0] + TWO_PI)
    agree("stall angle, P107", "energy balance / time stepping", s_, rr["th"], 1.0, 1e-6)
    line("smallest inertia that completes the cycle", Im, "kg m2")
    line("energy of the flywheel at the stated point", 0.5 * 10.0 * w * w, "J")
    line("stall angle (beyond 360 deg means the next turn)", s_ / DEG, "deg")

    emit("")
    emit("  D03-F20, P108 O4: D02 preset, midpoint 150 rev/min: the lightest flywheel with a running speed")
    w = 150 * RPM
    line("limit dE / (2 w_mid^2)", dE / (2.0 * w * w), "kg m2")
    line("slip: dE / w_mid^2 (coefficient 1)", dE / (w * w), "kg m2")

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
    emit("END")


if __name__ == "__main__":
    main()
    text = "\n".join(OUT) + "\n"
    if "--check" in sys.argv:
        with open(OUTFILE, encoding="utf-8") as fh:
            ok = fh.read() == text
        print("output file identical" if ok else "output file DIFFERS")
        sys.exit(0 if ok and not FAILS else 1)
    sys.stdout.write(text)
    if "--write" in sys.argv:
        with open(OUTFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
    sys.exit(1 if FAILS else 0)
