#!/usr/bin/env python3
"""D04 Multi-cylinder torque: independent reference numbers.

DRAFT. Written for the topic specification topics/D04-multi-cylinder-torque/SSOT.md
(revision 0.2). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts (chapters/CH06-dynamics/reference/) or from any
other topic's script (D01's, D02's and D05's included); it reads one chapter output file
only to check that the values the specification cites from it print the same digits here.

Run:   py -3.11 -B d04_reference.py            (prints the report)
       py -3.11 -B d04_reference.py --write    (also writes d04_reference_output.txt)
       py -3.11 -B d04_reference.py --check    (fails unless the file on disk is identical)

Sign convention (D-xy-ccw-v1 of the chapter plan): crank angle theta counter-clockwise from
the extended stop of cylinder 1; torques on the shaft counter-clockwise positive. A cycle of
angle CYC (2 pi for one turn, 4 pi for a four-stroke cycle) is declared explicitly. Cylinder i
has a firing delay d_i in [0, CYC): its torque at theta is the single-cylinder torque at
theta - d_i, taken modulo CYC. Stored energy E(theta) = integral from 0 to theta of
(T - T_mean) d theta, joules, theta in radians.

Routes, written separately here:
  A  exact composition: for a formula curve, each harmonic rotated by its delay and added;
     for a straight-line curve, the merged corners of every shifted copy and an exact
     integration of the resulting straight-line curve; for the engine curve, the sum of
     each cylinder's closed-form energy (gas load x piston travel less (1/2) m v^2);
  B  the harmonics that survive: n times the single curve's mean and its harmonics whose
     order is a multiple of n (even spacing), the exact Fourier coefficients of the summed
     straight-line curve, a direct point-by-point sum of shifted copies, hand forms;
  C  Simpson's rule on a grid that holds every corner, as evidence only.
"""

import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d04_reference_output.txt")
CHAPTER_OUT = os.path.normpath(os.path.join(
    HERE, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_reference_output.txt"))
PI = math.pi
TURN = 2.0 * PI
FOUR = 4.0 * PI
DEG = PI / 180.0

OUT, WORST, CITES, FAILS = [], {}, [], []
_CH = []


def emit(text=""):
    OUT.append(text)


def header(title):
    emit("")
    emit("=" * 96)
    emit(title)
    emit("=" * 96)


def g15(v):
    return f"{(v if v != 0 else 0.0):+.15g}"


def line(label, value, unit=""):
    text = value if isinstance(value, str) else g15(value)
    emit(f"  {label:<70}{text}{(' ' + unit) if unit else ''}")


def agree(qty, routes, a, b, scale, tol):
    rel = abs(a - b) / scale if scale > 0 else abs(a - b)
    ok = rel <= tol
    emit(f"  check {qty} ({routes}): A {g15(a)}  B {g15(b)}  rel {rel:.1e}  tol {tol:.0e}  "
         f"{'same' if ok else 'DIFFERENT'}")
    if qty not in WORST or rel > WORST[qty][0]:
        WORST[qty] = (rel, tol)
    if not ok:
        FAILS.append(qty)


def cite(ln, printed, value, fmt):
    if not _CH:
        with open(CHAPTER_OUT, encoding="utf-8") as fh:
            _CH.extend(fh.read().splitlines())
    text = _CH[ln - 1] if 0 < ln <= len(_CH) else ""
    present = re.search(r"(?<![\d.])" + re.escape(printed) + r"(?![\d])", text) is not None
    ours = format(value, fmt)
    if ours.startswith("-") and float(ours) == 0.0:
        ours = ours[1:]
    CITES.append((ln, printed, ours, present and ours == printed, present))


def cite_text(ln, ours):
    """A cited chapter string that this script prints in the same form."""
    if not _CH:
        with open(CHAPTER_OUT, encoding="utf-8") as fh:
            _CH.extend(fh.read().splitlines())
    present = ours in (_CH[ln - 1] if 0 < ln <= len(_CH) else "")
    CITES.append((ln, ours, ours, present, present))


def degs(xs):
    return ", ".join(f"{x / DEG:.4f}" for x in xs) if xs else "none"


# ------------------------------------------------------------------------------------------
# Tools
# ------------------------------------------------------------------------------------------

def bisect(f, lo, hi):
    flo = f(lo)
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if fm == 0.0:
            return mid
        if (fm > 0.0) == (flo > 0.0):
            lo, flo = mid, fm
        else:
            hi = mid
        if hi - lo < 1e-15:
            break
    return 0.5 * (lo + hi)


def simpson_nodes(f, span, n):
    """Running integral of f from 0 at every second node of n equal cells (n even)."""
    h = span / n
    acc, vals = 0.0, [0.0]
    for k in range(0, n, 2):
        a = k * h
        acc += h / 3.0 * (f(a) + 4.0 * f(a + h) + f(a + 2.0 * h))
        vals.append(acc)
    return vals


def grid_fluct(f, span, n):
    v = simpson_nodes(f, span, n)
    return max(v) - min(v), v[-1]


# ------------------------------------------------------------------------------------------
# Formula curves: T = m + sum over k of (a_k cos(k nu theta) + b_k sin(k nu theta)), nu = 2 pi / span
# ------------------------------------------------------------------------------------------

class Harm:
    def __init__(self, span, mean, terms):
        self.span, self.mean = span, mean
        self.terms = {k: (a, b) for k, a, b in terms}

    def nu(self):
        return TURN / self.span

    def T(self, t):
        s = self.mean
        for k, (a, b) in self.terms.items():
            x = k * self.nu() * t
            s += a * math.cos(x) + b * math.sin(x)
        return s

    def E(self, t):
        """Integral from 0 of (T - mean)."""
        s = 0.0
        for k, (a, b) in self.terms.items():
            w = k * self.nu()
            s += a * math.sin(w * t) / w + b * (1.0 - math.cos(w * t)) / w
        return s


def rotate_and_add(single, delays):
    """Route A: shift each harmonic by its delay and add the coefficients."""
    terms = {}
    for d in delays:
        for k, (a, b) in single.terms.items():
            x = k * single.nu() * d
            ca, cb = a * math.cos(x) - b * math.sin(x), a * math.sin(x) + b * math.cos(x)
            pa, pb = terms.get(k, (0.0, 0.0))
            terms[k] = (pa + ca, pb + cb)
    big = max([abs(single.mean)] + [abs(v) for ab in single.terms.values() for v in ab] + [1.0])
    kept = [(k, a, b) for k, (a, b) in sorted(terms.items()) if math.hypot(a, b) > 1e-12 * big * len(delays)]
    return Harm(single.span, single.mean * len(delays), kept)


def survivors(single, n):
    """Route B: n x (mean and the harmonics whose order is a multiple of n), for even spacing."""
    return Harm(single.span, n * single.mean,
                [(k, n * a, n * b) for k, (a, b) in sorted(single.terms.items()) if k % n == 0])


def first_extreme(pts, sign):
    """Highest (sign 1) or lowest (sign -1) of (angle, value) pairs in angle order. Where several
    are equal within 1e-9 of the largest size, the first in the cycle is named, as D02 names it."""
    tol = 1e-9 * max(abs(p[1]) for p in pts)
    best = max(sign * p[1] for p in pts)
    return next(p for p in pts if sign * p[1] >= best - tol)


def harm_energy(h):
    """Crossings of T with its mean by a grid of 7200 cells and bisection; extremes of E there."""
    f = lambda t: h.T(t) - h.mean
    n = 7200
    step = h.span / n
    tiny = 1e-12 * max(1.0, abs(h.mean))
    xs, last, last_t = [], None, 0.0
    for i in range(0, n + 1):
        cur = f(i * step)
        if abs(cur) <= tiny:
            continue
        if last is not None and (last > 0) != (cur > 0):
            xs.append(bisect(f, last_t, i * step))
        last, last_t = cur, i * step
    cands = [(0.0, 0.0)] + [(x, h.E(x)) for x in xs]
    if not h.terms:
        return {"xs": [], "dE": 0.0, "emax": (0.0, 0.0), "emin": (0.0, 0.0), "W": h.mean * h.span}
    hi = first_extreme(cands, 1)
    lo = first_extreme(cands, -1)
    return {"xs": xs, "dE": hi[1] - lo[1], "emax": hi, "emin": lo, "W": h.mean * h.span}


def harm_case(label, single, delays, show=True):
    n = len(delays)
    A = rotate_and_add(single, delays)
    direct = lambda t: sum(single.T((t - d) % single.span) for d in delays)
    gap = max(abs(direct(t) - A.T(t)) for t in (i * single.span / 3600 for i in range(3600)))
    scale = max(abs(single.mean) * n, 1.0)
    agree("combined curve", "rotated harmonics / direct sum of shifted copies, 3600 angles", gap, 0.0, scale, 1e-12)
    even = all(abs(d - i * single.span / n) < 1e-12 for i, d in enumerate(sorted(delays)))
    if even:
        B = survivors(single, n)
        gapB = max(abs(B.T(t) - A.T(t)) for t in (i * single.span / 3600 for i in range(3600)))
        agree("combined curve", "rotated harmonics / surviving harmonics x n, 3600 angles", gapB, 0.0, scale, 1e-12)
    eA = harm_energy(A)
    e1 = harm_energy(single)
    if eA["dE"] > 0:
        gdE, _ = grid_fluct(lambda t: direct(t) - A.mean, single.span, 72000)
        agree("combined fluctuation", "closed form at crossings / Simpson of the direct sum, 72000", eA["dE"], gdE, eA["dE"], 1e-7)
    eq = n * e1["dE"]
    res = {"A": A, "e": eA, "e1": e1, "eq": eq, "W": A.mean * single.span, "W1": single.mean * single.span}
    if show:
        line(f"{label}: combined mean torque", A.mean, "N m")
        line(f"{label}: combined harmonics (order, cos, sin)",
             "; ".join(f"{k}: {round(a, 9) + 0.0:+.6f}, {round(b, 9) + 0.0:+.6f}" for k, (a, b) in sorted(A.terms.items())) or "none")
        line(f"{label}: one cylinder: work, fluctuation", f"{res['W1']:.6f} J, {e1['dE']:.6f} J")
        line(f"{label}: one cylinder: coefficient", e1["dE"] / res["W1"])
        line(f"{label}: combined: work, fluctuation", f"{res['W']:.6f} J, {eA['dE']:.6f} J")
        line(f"{label}: combined: coefficient", eA["dE"] / res["W"])
        line(f"{label}: combined crossings", degs(eA["xs"]), "deg")
        line(f"{label}: equal basis: one cylinder of the same work, fluctuation", eq, "J")
        line(f"{label}: equal basis ratio", f"{eq / eA['dE']:.6f}" if eA["dE"] > 1e-9 * max(eq, 1.0)
             else "no value (the combined fluctuation is zero)")
    return res


# ------------------------------------------------------------------------------------------
# Straight-line curves (the four-stroke triangles of D05's preset)
# ------------------------------------------------------------------------------------------

def triangles(works):
    v = [(0.0, 0.0)]
    for k, w in enumerate(works):
        v += [((k + 0.5) * PI, 2.0 * w / PI), ((k + 1.0) * PI, 0.0)]
    return v


def pl_eval(v, t):
    for (a, ya), (b, yb) in zip(v, v[1:]):
        if a <= t <= b and b > a:
            return ya + (yb - ya) * (t - a) / (b - a)
    return v[-1][1]


def shifted_sum(v, span, delays):
    """Route A: the corners of every shifted copy, merged, with the sum evaluated there."""
    corners = {0.0, span}
    for d in delays:
        for t, _ in v:
            corners.add(round((t + d) % span, 13))
    xs = sorted(corners)
    return [(x, sum(pl_eval(v, (x - d) % span) for d in delays)) for x in xs]


def pl_energy(v):
    """Exact energy of a straight-line curve about its own mean."""
    span = v[-1][0] - v[0][0]
    W = sum(0.5 * (ya + yb) * (b - a) for (a, ya), (b, yb) in zip(v, v[1:]))
    m = W / span
    E, pts, xs = 0.0, [(0.0, 0.0)], []
    for (a, ya), (b, yb) in zip(v, v[1:]):
        h = b - a
        if h <= 0:
            continue
        y0, y1 = ya - m, yb - m
        if (y0 > 0 > y1) or (y0 < 0 < y1):
            u = h * y0 / (y0 - y1)
            pts.append((a + u, E + y0 * u + (y1 - y0) * u * u / (2 * h)))
            xs.append(a + u)
        E += 0.5 * (y0 + y1) * h
        pts.append((b, E))
    hi = first_extreme(pts, 1)
    lo = first_extreme(pts, -1)
    return {"W": W, "mean": m, "dE": hi[1] - lo[1], "emax": hi, "emin": lo, "xs": xs, "end": E}


def pl_fourier(v, span, k):
    """Exact Fourier coefficients (2/span) integral of T cos and T sin of order k on the cycle."""
    w = k * TURN / span
    c = s = 0.0
    for (a, ya), (b, yb) in zip(v, v[1:]):
        if b <= a:
            continue
        q = (yb - ya) / (b - a)
        p = ya - q * a
        Fc = lambda t: (p + q * t) * math.sin(w * t) / w + q * math.cos(w * t) / (w * w)
        Fs = lambda t: -(p + q * t) * math.cos(w * t) / w + q * math.sin(w * t) / (w * w)
        c += Fc(b) - Fc(a)
        s += Fs(b) - Fs(a)
    return 2.0 * c / span, 2.0 * s / span


def tri_case(label, works, delays, show=True, fourier=True):
    v = triangles(works)
    span = FOUR
    n = len(delays)
    one = pl_energy(v)
    tot = shifted_sum(v, span, delays)
    e = pl_energy(tot)
    agree("combined work", "n x one cylinder / area of the summed curve", n * sum(works), e["W"], max(abs(e["W"]), 1.0), 1e-12)
    direct = lambda t: sum(pl_eval(v, (t - d) % span) for d in delays)
    gap = max(abs(direct(t) - pl_eval(tot, t)) for t in (i * span / 1440 + 1e-9 for i in range(1440)))
    agree("combined curve", "merged corners / direct sum of shifted copies, 1440 angles", gap, 0.0,
          max(abs(y) for _, y in v), 1e-12)
    if e["dE"] > 0:
        gdE, _ = grid_fluct(lambda t: direct(t) - e["mean"], span, 14400)
        agree("combined fluctuation", "exact segments / Simpson of the direct sum, 14400", e["dE"], gdE, e["dE"], 1e-6)
    even = all(abs(d - i * span / n) < 1e-12 for i, d in enumerate(sorted(delays)))
    if fourier and even:
        worst_cancel, worst_keep = 0.0, 0.0
        big = max(abs(y) for _, y in v)
        for k in range(1, 25):
            cs, ss = pl_fourier(tot, span, k)
            c1, s1 = pl_fourier(v, span, k)
            if k % n:
                worst_cancel = max(worst_cancel, math.hypot(cs, ss))
            else:
                worst_keep = max(worst_keep, math.hypot(cs - n * c1, ss - n * s1))
        agree("harmonics that cancel", "Fourier of the sum, orders 1 to 24 not multiples of n / 0", worst_cancel, 0.0, big, 1e-12)
        agree("harmonics that survive", "Fourier of the sum / n x Fourier of one, multiples of n", worst_keep, 0.0, big, 1e-12)
    eq = n * one["dE"]
    res = {"tot": tot, "e": e, "one": one, "eq": eq, "hi": max(y for _, y in tot), "lo": min(y for _, y in tot)}
    if show:
        line(f"{label}: firing delays", ", ".join(f"{d / DEG:g}" for d in delays), "deg")
        line(f"{label}: combined work per 720 deg", e["W"], "J")
        line(f"{label}: combined mean torque", e["mean"], "N m")
        line(f"{label}: largest and smallest combined torque", f"{res['hi']:+.6f}, {res['lo']:+.6f} N m")
        line(f"{label}: lowest stored energy", f"{e['emin'][1]:+.6f} J at {e['emin'][0] / DEG:.4f} deg")
        line(f"{label}: highest stored energy", f"{e['emax'][1]:+.6f} J at {e['emax'][0] / DEG:.4f} deg")
        line(f"{label}: combined fluctuation of energy", e["dE"], "J")
        line(f"{label}: combined coefficient", e["dE"] / e["W"])
        line(f"{label}: equal basis: one cylinder of the same work, fluctuation", eq, "J")
        line(f"{label}: equal basis ratio", eq / e["dE"] if e["dE"] > 0 else "no value")
        line(f"{label}: combined fluctuation against one cylinder's", e["dE"] / one["dE"])
    return res


def delays_from_order(order, span):
    """Cylinder c fires at (its place in the order) x (span / n) after cylinder 1's start."""
    n = len(order)
    return [order.index(c + 1) * span / n for c in range(n)]


# ------------------------------------------------------------------------------------------
# The engine rig with a double-acting load (D02-F5), written here
# ------------------------------------------------------------------------------------------

R_, L_, M_, W_, F_ = 0.040, 0.140, 0.8, 100.0, 1200.0


def x_of(t):
    s = R_ * math.sin(t)
    return R_ * math.cos(t) + math.sqrt(L_ * L_ - s * s)


def dx_of(t):
    s, c = math.sin(t), math.cos(t)
    return -R_ * s - R_ * R_ * s * c / math.sqrt(L_ * L_ - (R_ * s) ** 2)


def d2x_of(t):
    s, c = math.sin(t), math.cos(t)
    q = L_ * L_ - (R_ * s) ** 2
    return -R_ * c - R_ * R_ * (c * c - s * s) / math.sqrt(q) - (R_ * R_ * s * c) ** 2 / q ** 1.5


def gas(t):
    return F_ if (t % TURN) < PI else -F_


def rig_torque(t):
    """Angle form: piston effort through the rod, the part across the crank, times r."""
    t = t % TURN
    fp = gas(t) + M_ * W_ * W_ * d2x_of(t)
    phi = math.asin(R_ * math.sin(t) / L_)
    return fp * math.sin(t + phi) / math.cos(phi) * R_


def rig_work(t):
    """Closed form, 0 to t within one turn: load x travel toward the shaft, less (1/2) m v^2."""
    t = t % TURN
    w = -0.5 * M_ * (W_ * dx_of(t)) ** 2
    if t <= PI:
        w += F_ * (x_of(0.0) - x_of(t))
    else:
        w += F_ * (x_of(0.0) - x_of(PI)) - F_ * (x_of(PI) - x_of(t))
    return w


# ------------------------------------------------------------------------------------------
# Input rules of the specification (2.6)
# ------------------------------------------------------------------------------------------

def validate(p):
    span = p["cycleSpanDeg"]
    if span not in (360, 720):
        return "invalid-input", "D04.cycle-not-declared"
    if p.get("curveSpanDeg", span) != span:
        return "unsupported", "D04.mixed-cycle-basis"
    n = p["cylinders"]
    if not isinstance(n, int) or not (1 <= n <= 12):
        return "invalid-input", "D04.cylinder-count"
    firing = p["firing"]
    if firing[0] == "order":
        order = firing[1]
        if sorted(order) != list(range(1, n + 1)):
            return "invalid-input", "D04.firing-order-not-a-permutation"
        delays = [order.index(c + 1) * span / n for c in range(n)]
    elif firing[0] == "delays":
        delays = firing[1]
        if len(delays) != n:
            return "invalid-input", "D04.delay-count-mismatch"
        for d in delays:
            if not (0 <= d < span):
                return "invalid-input", "D04.delay-outside-cycle"
    else:
        delays = [i * span / n for i in range(n)]
    notes = []
    if len({round(d % span, 9) for d in delays}) < n:
        notes.append("D04.cylinders-coincide")
    gaps = sorted(delays) + [sorted(delays)[0] + span]
    if any(abs((gaps[i + 1] - gaps[i]) - span / n) > 1e-9 for i in range(n)):
        notes.append("D04.uneven-firing")
    return "valid", ", ".join(notes)


# ------------------------------------------------------------------------------------------
# The report
# ------------------------------------------------------------------------------------------

PRESET = (-30.0, -220.0, 1050.0, -50.0)


def main():
    emit("D04 Multi-cylinder torque: independent reference (DRAFT, newly authored numbers)")
    emit("Python 3.11, standard library only. Convention D-xy-ccw-v1. Cycle declared: 360 or 720 deg.")
    emit("'check' lines compare two routes; rel is |A - B| / natural scale (a torque, a work or a fluctuation).")

    # ------------------------------------------------------------------ F0
    header("1. D04-F0, the starter hand-check: two curves 10 + 2 sin(theta) N m, half a turn apart")
    s0 = Harm(TURN, 10.0, [(1, 0.0, 2.0)])
    R0 = harm_case("F0", s0, [0.0, PI])
    line("F0: largest departure of the sum from 20 N m, 720 angles",
         max(abs(s0.T(t) + s0.T((t - PI) % TURN) - 20.0) for t in (i * TURN / 720 for i in range(720))), "N m")
    line("starter value (a steady 20 N m)", "CORRECT" if abs(R0["A"].mean - 20.0) < 1e-12 and not R0["A"].terms else "WRONG")

    # ------------------------------------------------------------------ F1
    header("2. D04-F1, three cylinders on 360 deg, 120 deg apart; each 400 + 250 sin th - 90 cos 2th + 60 sin 3th + 25 cos 6th")
    s1 = Harm(TURN, 400.0, [(1, 0.0, 250.0), (2, -90.0, 0.0), (3, 0.0, 60.0), (6, 25.0, 0.0)])
    R1 = harm_case("F1", s1, [0.0, TURN / 3, 2 * TURN / 3])
    cite(341, "1651.845587", R1["eq"], ".6f")
    cite(341, "12.820", R1["eq"] / R1["e"]["dE"], ".3f")
    cite(339, "2513.2741", R1["W1"], ".4f")
    cite(339, "550.615196", R1["e1"]["dE"], ".6f")
    cite(339, "0.219083", R1["e1"]["dE"] / R1["W1"], ".6f")
    cite(340, "7539.8224", R1["W"], ".4f")
    cite(340, "128.854081", R1["e"]["dE"], ".6f")
    cite(340, "0.017090", R1["e"]["dE"] / R1["W"], ".6f")

    # ------------------------------------------------------------------ F1c
    header("3. D04-F1c, Explore: the D02 preset 1000 + 400 sin 2th - 150 cos 4th as one cylinder on 360 deg, evenly spaced")
    s2 = Harm(TURN, 1000.0, [(2, 0.0, 400.0), (4, -150.0, 0.0)])
    for n in (1, 2, 3, 4, 6):
        R = harm_case(f"D02 preset x {n}", s2, [i * TURN / n for i in range(n)], show=False)
        ratio = f"{R['eq'] / R['e']['dE']:.6f}" if R["e"]["dE"] > 1e-9 * R["eq"] else "no value"
        emit(f"    {n} cylinder(s) {360 / n:g} deg apart: mean {R['A'].mean:.3f} N m, surviving orders "
             f"{sorted(R['A'].terms) or 'none'}, fluctuation {R['e']['dE']:.6f} J, coefficient "
             f"{R['e']['dE'] / R['W']:.6f}, equal-basis ratio {ratio}")

    # ------------------------------------------------------------------ F2
    header("4. D04-F2, four-stroke cylinders of D05's preset (-30, -220, +1050, -50 J as triangles) on 720 deg")
    cases = [("F2-1 one cylinder", [0.0], 345, 346),
             ("F2-2 two, 360 deg apart", [0.0, TURN], 349, 350),
             ("F2-2u two, 180 deg then 540 deg", [0.0, PI], 353, 354),
             ("F2-3 three, 240 deg apart", [i * FOUR / 3 for i in range(3)], 357, 358),
             ("F2-4 four, 180 deg apart", [i * PI for i in range(4)], 363, 364),
             ("F2-6 six, 120 deg apart", [i * FOUR / 6 for i in range(6)], 367, 368)]
    R2 = {}
    for lab, dl, l1, l2 in cases:
        R = tri_case(lab, PRESET, dl)
        R2[lab[:5]] = R
        emit("")
        cite(l1, f"{R['e']['W']:.2f}", R["e"]["W"], ".2f")
        cite(l1, f"{R['e']['mean']:.4f}", R["e"]["mean"], ".4f")
        cite(l1, f"{R['hi']:.4f}", R["hi"], ".4f")
        cite(l1, f"{R['lo']:.4f}", R["lo"], ".4f")
        cite(l2, f"{R['e']['dE']:.4f}", R["e"]["dE"], ".4f")
        cite(l2, f"{R['e']['dE'] / R['e']['W']:.6f}", R["e"]["dE"] / R["e"]["W"], ".6f")
        cite(l2, f"{R['eq']:.4f}", R["eq"], ".4f")
        cite(l2, f"{R['eq'] / R['e']['dE']:.3f}", R["eq"] / R["e"]["dE"], ".3f")
    R4 = R2["F2-4 "]
    agree("four cylinders: fluctuation", "exact segments / net work of one cylinder / 4", R4["e"]["dE"], 750.0 / 4, 187.5, 1e-12)
    agree("four cylinders: largest torque", "merged corners / 2 x net work of one / pi", R4["hi"], 2 * 750.0 / PI, R4["hi"], 1e-12)
    line("F2-2: combined torque at 0, 90, 270, 450, 630 deg",
         ", ".join(f"{pl_eval(R2['F2-2 ']['tot'], a * DEG):+.6f}" for a in (0, 90, 270, 450, 630)), "N m")
    line("F2-2: one cylinder at 450 deg and its partner at 90 deg",
         f"{pl_eval(triangles(PRESET), 450 * DEG):+.6f} + {pl_eval(triangles(PRESET), 90 * DEG):+.6f} N m")
    line("F2-2u against one cylinder alone: extra fluctuation", R2["F2-2u"]["e"]["dE"] - R2["F2-1 "]["e"]["dE"], "J")

    # ------------------------------------------------------------------ F3
    header("5. D04-F3, firing order: 1-3-4-2 against 1-2-4-3 for four cylinders on 720 deg")
    da, db = delays_from_order([1, 3, 4, 2], FOUR), delays_from_order([1, 2, 4, 3], FOUR)
    line("delays by cylinder for 1-3-4-2", ", ".join(f"{d / DEG:g}" for d in da), "deg")
    line("delays by cylinder for 1-2-4-3", ", ".join(f"{d / DEG:g}" for d in db), "deg")
    v = triangles(PRESET)
    gapo = max(abs(sum(pl_eval(v, (t - d) % FOUR) for d in da) - sum(pl_eval(v, (t - d) % FOUR) for d in db))
               for t in (i * FOUR / 1440 for i in range(1440)))
    agree("combined curve under two firing orders", "1-3-4-2 / 1-2-4-3, 1440 angles", gapo, 0.0, 668.0, 1e-12)
    cite_text(371, "[" + ", ".join(f"{d / DEG:g}" for d in da) + "]")
    cite_text(371, "[" + ", ".join(f"{d / DEG:g}" for d in db) + "]")

    # ------------------------------------------------------------------ F4
    header("6. D04-F4, two engine rigs with the double-acting load of D02-F5, cranks 90 deg apart (360 deg)")
    W1 = F_ * (x_of(0.0) - x_of(PI)) - F_ * (x_of(PI) - x_of(TURN))
    m1 = W1 / TURN
    qd = 0.0
    h = TURN / 7200
    for k in range(0, 7200, 2):
        a = k * h
        qd += h / 3 * (rig_torque(a) + 4 * rig_torque(a + h) + rig_torque(a + 2 * h))
    agree("work per turn, one rig", "load x 4 r / Simpson of the torque", W1, qd, W1, 1e-9)
    E1 = lambda t: rig_work(t) - m1 * (t % TURN)

    def extremes(Tn, En, span):
        n = 7200
        step = span / n
        xs, prev = [], Tn(0.0)
        for i in range(1, n + 1):
            cur = Tn(i * step)
            if (prev > 0) != (cur > 0):
                xs.append(bisect(Tn, (i - 1) * step, i * step))
            prev = cur
        c = [(0.0, 0.0)] + [(x, En(x)) for x in xs]
        return max(c, key=lambda p: p[1]), min(c, key=lambda p: p[1]), xs

    hi1, lo1, xs1 = extremes(lambda t: rig_torque(t) - m1, E1, TURN)
    dE1 = hi1[1] - lo1[1]
    lag = PI / 2
    T2 = lambda t: rig_torque(t) + rig_torque((t - lag) % TURN) - 2 * m1
    E2 = lambda t: E1(t) + E1((t - lag) % TURN) - E1((-lag) % TURN)
    hi2, lo2, xs2 = extremes(T2, E2, TURN)
    dE2 = hi2[1] - lo2[1]
    g2, _ = grid_fluct(T2, TURN, 72000)
    agree("two rigs: fluctuation", "sum of closed-form energies / Simpson of the summed torque, 72000", dE2, g2, dE2, 1e-7)
    g1, _ = grid_fluct(lambda t: rig_torque(t) - m1, TURN, 72000)
    agree("one rig: fluctuation", "closed-form energy / Simpson, 72000", dE1, g1, dE1, 1e-7)
    line("one rig: work per turn (4 r F)", W1, "J")
    line("one rig: mean torque", m1, "N m")
    line("one rig: fluctuation, coefficient", f"{dE1:.6f} J, {dE1 / W1:.6f}")
    line("two rigs 90 deg apart: mean torque", 2 * m1, "N m")
    line("two rigs 90 deg apart: crossings", degs(xs2), "deg")
    line("two rigs 90 deg apart: fluctuation, coefficient", f"{dE2:.6f} J, {dE2 / (2 * W1):.6f}")
    line("equal basis: one rig of twice the work, fluctuation", 2 * dE1, "J")
    line("equal basis ratio", 2 * dE1 / dE2)
    cite(374, "28.1527", dE1, ".4f")
    cite(374, "0.146629", dE1 / W1, ".6f")
    cite(374, "18.0314", dE2, ".4f")
    cite(374, "0.046957", dE2 / (2 * W1), ".6f")
    cite(375, "56.3054", 2 * dE1, ".4f")
    cite(375, "3.123", 2 * dE1 / dE2, ".3f")

    # ------------------------------------------------------------------ named states
    header("7. Named states: cylinders that coincide (D04-F6), offsets on the wrong cycle (D04-F8), bunched firing (D04-F9)")
    R6 = tri_case("F6 two at the same firing angle", PRESET, [0.0, 0.0], fourier=False)
    agree("coincident pair", "fluctuation / 2 x one cylinder's", R6["e"]["dE"], 2 * R6["one"]["dE"], R6["e"]["dE"], 1e-12)
    st = validate({"cycleSpanDeg": 720, "cylinders": 2, "firing": ("delays", [0, 0])})
    line("F6: status and notes", f"{st[0]}, {st[1]}")
    emit("")
    R6b = tri_case("F6b three, two of them together (0, 0, 360 deg)", PRESET, [0.0, 0.0, TURN], fourier=False)
    st = validate({"cycleSpanDeg": 720, "cylinders": 3, "firing": ("delays", [0, 0, 360])})
    line("F6b: status and notes", f"{st[0]}, {st[1]}")
    emit("")
    R8 = tri_case("F8 four, 90 deg apart on a 720 deg cycle (spacing of a 360 deg cycle)", PRESET,
                  [i * PI / 2 for i in range(4)], fourier=False)
    st = validate({"cycleSpanDeg": 720, "cylinders": 4, "firing": ("delays", [0, 90, 180, 270])})
    line("F8: status and notes", f"{st[0]}, {st[1]}")
    line("F8 against even firing (F2-4): fluctuation ratio", R8["e"]["dE"] / R4["e"]["dE"])
    emit("")
    R9 = tri_case("F9 three, 0, 180, 360 deg (bunched)", PRESET, [0.0, PI, TURN], fourier=False)
    st = validate({"cycleSpanDeg": 720, "cylinders": 3, "firing": ("delays", [0, 180, 360])})
    line("F9: status and notes", f"{st[0]}, {st[1]}")
    line("F9 against even firing (F2-3): fluctuation ratio", R9["e"]["dE"] / R2["F2-3 "]["e"]["dE"])

    # ------------------------------------------------------------------ refused inputs
    header("8. D04-F5 and D04-F7, refused inputs (status and code from the rules of the specification, 2.6)")
    rows = [
        ("F5a firing order 1-3-3-2", {"cycleSpanDeg": 720, "cylinders": 4, "firing": ("order", [1, 3, 3, 2])}),
        ("F5b three cylinders, two delays", {"cycleSpanDeg": 360, "cylinders": 3, "firing": ("delays", [0, 180])}),
        ("F5c delay 7 rad (401 deg) on 360 deg", {"cycleSpanDeg": 360, "cylinders": 2, "firing": ("delays", [0, 7 / DEG])}),
        ("F5d a 720 deg curve on a declared 360 deg cycle", {"cycleSpanDeg": 360, "curveSpanDeg": 720, "cylinders": 2,
                                                              "firing": ("even",)}),
        ("F7a delay 720 deg on 720 deg", {"cycleSpanDeg": 720, "cylinders": 2, "firing": ("delays", [0, 720])}),
        ("F7b delay -90 deg", {"cycleSpanDeg": 720, "cylinders": 2, "firing": ("delays", [0, -90])}),
        ("F7c delay 540 deg on a 360 deg cycle", {"cycleSpanDeg": 360, "cylinders": 2, "firing": ("delays", [0, 540])}),
        ("F7d no cylinders", {"cycleSpanDeg": 720, "cylinders": 0, "firing": ("even",)}),
        ("F7e thirteen cylinders", {"cycleSpanDeg": 720, "cylinders": 13, "firing": ("even",)}),
        ("F7f cycle of 540 deg", {"cycleSpanDeg": 540, "cylinders": 2, "firing": ("even",)}),
        ("accepted: four, even, 720 deg", {"cycleSpanDeg": 720, "cylinders": 4, "firing": ("even",)}),
        ("accepted: four, order 1-3-4-2", {"cycleSpanDeg": 720, "cylinders": 4, "firing": ("order", [1, 3, 4, 2])}),
        ("accepted: two, 180 then 540 deg", {"cycleSpanDeg": 720, "cylinders": 2, "firing": ("delays", [0, 180])}),
        ("accepted: twelve, even", {"cycleSpanDeg": 720, "cylinders": 12, "firing": ("even",)}),
    ]
    for lab, p in rows:
        st, code = validate(p)
        emit(f"  {lab:<70}{st}{(', ' + code) if code else ''}")

    # ------------------------------------------------------------------ solved problems
    header("9. Solved problems")
    emit("  P001 (worked, O1): F2-2, two cylinders 360 deg apart (section 4)")
    one = triangles(PRESET)
    for a in (90, 450, 540, 630):
        line(f"P001: at {a} deg, cylinder 1 at {a} + cylinder 2 at {(a - 360) % 720}",
             f"{pl_eval(one, a * DEG):+.6f} + {pl_eval(one, ((a - 360) % 720) * DEG):+.6f} = "
             f"{pl_eval(one, a * DEG) + pl_eval(one, ((a - 360) % 720) * DEG):+.6f} N m")
    emit("")
    emit("  D04-F10, P002 (practice, O1): two cylinders of D05's P004 cycle (-40, -260, +1300, -60 J), 360 deg apart")
    p4 = (-40.0, -260.0, 1300.0, -60.0)
    R10 = tri_case("P002", p4, [0.0, TURN])
    o4 = triangles(p4)
    line("P002: combined torque at 450 deg", pl_eval(o4, 450 * DEG) + pl_eval(o4, 90 * DEG), "N m")
    emit("")
    emit("  P003 (worked, O2): firing angles")
    for lab, n, span in (("three, 720 deg", 3, 720), ("four, 720 deg", 4, 720), ("six, 720 deg", 6, 720),
                         ("three, 360 deg", 3, 360), ("two, 360 deg", 2, 360)):
        line(f"P003: even spacing, {lab}", ", ".join(f"{i * span / n:g}" for i in range(n)), "deg")
    line("P003: four, order 1-3-4-2, delays of cylinders 1 to 4", ", ".join(f"{d / DEG:g}" for d in da), "deg")
    emit("  D04-F11, P004 (practice, O2): six cylinders on 720 deg, order 1-5-3-6-2-4")
    d6 = delays_from_order([1, 5, 3, 6, 2, 4], FOUR)
    line("P004: delays of cylinders 1 to 6", ", ".join(f"{d / DEG:g}" for d in d6), "deg")
    R11 = tri_case("P004 check", PRESET, d6, show=False)
    agree("six cylinders by firing order", "fluctuation / even spacing", R11["e"]["dE"], R2["F2-6 "]["e"]["dE"],
          R11["e"]["dE"], 1e-12)
    emit("")
    emit("  P005 (worked, O3) is D04-F1 (section 2)")
    emit("  D04-F12, P006 (practice, O3): two cylinders 180 deg apart on 360 deg; each 300 + 120 sin th + 80 cos 2th - 40 sin 3th + 30 sin 4th")
    s6 = Harm(TURN, 300.0, [(1, 0.0, 120.0), (2, 80.0, 0.0), (3, 0.0, -40.0), (4, 0.0, 30.0)])
    R12 = harm_case("P006", s6, [0.0, PI])
    emit("")
    emit("  P007 (worked, O3) is D04-F2 (section 4); P008 (worked, O3, reference-only) is D04-F4 (section 6)")
    emit("  P009 (worked, O4) is D04-F2-2u (section 4); P010 (practice, O4) is D04-F9 (section 7);")
    emit("  P011 (worked, O4) is D04-F6 (section 7)")

    # ------------------------------------------------------------------ assessment
    header("10. Assessment items")
    a1 = (-35.0, -210.0, 1100.0, -45.0)
    va = triangles(a1)
    emit("  D04-F13, P101: one cylinder -35, -210, +1100, -45 J; two cylinders 360 deg apart; at 420 deg")
    line("P101: cylinder 1 at 420 deg", pl_eval(va, 420 * DEG), "N m")
    line("P101: cylinder 2 at 60 deg", pl_eval(va, 60 * DEG), "N m")
    line("P101: combined at 420 deg", pl_eval(va, 420 * DEG) + pl_eval(va, 60 * DEG), "N m")
    line("P101 slip: cylinder 2 read at 420 deg as well", 2 * pl_eval(va, 420 * DEG), "N m")
    emit("  D04-F14, P102, P105, P106: three of those cylinders, 240 deg apart")
    R14 = tri_case("P102", a1, [i * FOUR / 3 for i in range(3)])
    line("P102 slip: mean over 360 deg", R14["e"]["W"] / TURN, "N m")
    line("P106 slip: equal basis left out (one cylinder's own fluctuation / combined)",
         R14["one"]["dE"] / R14["e"]["dE"])
    emit("  D04-F15, P103: five cylinders on 720 deg, even")
    line("P103: firing angles", ", ".join(f"{i * 720 / 5:g}" for i in range(5)), "deg")
    line("P103 slip: spaced on 360 deg", ", ".join(f"{i * 360 / 5:g}" for i in range(5)), "deg")
    emit("  D04-F16, P104: three cylinders on 720 deg, orders 1-3-2 and 1-2-3")
    d132, d123 = delays_from_order([1, 3, 2], FOUR), delays_from_order([1, 2, 3], FOUR)
    line("P104: delays for 1-3-2", ", ".join(f"{d / DEG:g}" for d in d132), "deg")
    line("P104: delays for 1-2-3", ", ".join(f"{d / DEG:g}" for d in d123), "deg")
    gap3 = max(abs(sum(pl_eval(va, (t - d) % FOUR) for d in d132) - sum(pl_eval(va, (t - d) % FOUR) for d in d123))
               for t in (i * FOUR / 1440 for i in range(1440)))
    agree("combined curve under two firing orders, P104", "1-3-2 / 1-2-3, 1440 angles", gap3, 0.0, 700.0, 1e-12)
    emit("  P107 uses F2-2 and F2-2u (section 4)")
    emit("  D04-F17, P108: four cylinders of the P101 cylinder spaced 90 deg on 720 deg, against 180 deg")
    R17a = tri_case("P108 at 90 deg", a1, [i * PI / 2 for i in range(4)], fourier=False)
    R17b = tri_case("P108 at 180 deg", a1, [i * PI for i in range(4)])
    line("P108: fluctuation ratio, 90 deg spacing / 180 deg spacing", R17a["e"]["dE"] / R17b["e"]["dE"])

    # ------------------------------------------------------------------ cites
    header("11. CHAPTER OUTPUT VALUES CITED (chapters/CH06-dynamics/reference/ch06_reference_output.txt)")
    cite(334, "0.00e+00", 0.0, ".2e")
    cite(338, "1200", R1["A"].mean, ".0f")
    cite(338, "180", R1["A"].terms[3][1], ".0f")
    cite(338, "75", R1["A"].terms[6][0], ".0f")
    same = sum(1 for c in CITES if c[3])
    for ln, printed, ours, okc, present in CITES:
        emit(f"  ch:L{ln:<4} printed {printed:>20}   here {ours:>20}   "
             f"{'same' if okc else ('DIFFERENT' if present else 'NOT FOUND')}")
    emit(f"  {same} of {len(CITES)} same")
    if same != len(CITES):
        FAILS.append("cites")
    emit("")
    emit("  Notes on chapter wording (not discrepancies of value):")
    emit("  ch:L369  'firing order changes which cylinder fires, not the combined curve': true because both orders")
    emit("           use the same set of firing angles; a firing order with a different set changes the curve")
    emit("  ch:L380  D04-F5d names cycleSpansRad [360, 720 deg] for two cylinders; the plan's D04Params has one")
    emit("           single curve for every cylinder, so this file reads F5d as a curve whose span differs from the")
    emit("           declared cycle")

    header("12. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale)")
    for q in sorted(WORST):
        rel, tol = WORST[q]
        emit(f"  {q:<70} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance: {len(FAILS)}")

    header("13. Intermediate steps quoted in the specification")
    line("720 deg / 4, 720 deg / 6, 360 deg / 3", "180, 120, 120 deg")
    line("one cylinder of the preset: net work per 720 deg", sum(PRESET), "J")
    line("one cylinder of the preset: fluctuation", R2["F2-1 "]["e"]["dE"], "J")
    line("F1: one cylinder x 3 (equal basis)", 3 * R1["e1"]["dE"], "J")
    line("4 pi", FOUR)
    line("2 pi", TURN)
    line("P106: one cylinder of P101 alone, fluctuation", R14["one"]["dE"], "J")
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
