#!/usr/bin/env python3
"""D02 Turning moment and energy: independent reference numbers.

DRAFT. Written for the topic specification topics/D02-turning-moment-energy/SSOT.md
(revision 0.2). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts (chapters/CH06-dynamics/reference/) or from any
other topic's script (D01's included); it reads one chapter output file only to check
that the values the specification cites from it print the same digits here.

Run:   py -3.11 -B d02_reference.py            (prints the report)
       py -3.11 -B d02_reference.py --write    (also writes d02_reference_output.txt)
       py -3.11 -B d02_reference.py --check    (fails unless the file on disk is identical)

Sign convention (D-xy-ccw-v1 of the chapter plan): crank angle theta counter-clockwise
from the extended stop; engine torque T on the crank counter-clockwise positive; load
torque T_L resisting, the same sign rule; stored energy E(theta) = integral from 0 to
theta of (T - T_L) d theta, in joules, with theta in radians and E(0) = 0.

Routes, written separately here:
  A  closed forms: antiderivatives of harmonics, exact quadratics on straight segments,
     the running total of a ledger, the energy of the engine as gas load x piston
     travel less the kinetic energy of the reciprocating parts;
  B  numbers that do not use route A's crossings or antiderivatives: Simpson's rule on
     a grid (with the cell that holds a crossing split there), direct searches for the
     highest and lowest stored energy, the largest run of neighbouring areas, and for
     the engine the torque from the angle form of the forces;
  C  grid refinement (two grids) as evidence of convergence only.
"""

import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d02_reference_output.txt")
CHAPTER_OUT = os.path.normpath(os.path.join(
    HERE, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_reference_output.txt"))
TWO_PI = 2.0 * math.pi
DEG = math.pi / 180.0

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


def degs(xs):
    return ", ".join(f"{x / DEG:.4f}" for x in xs) if xs else "none"


# --------------------------------------------------------------------------------------
# Root finding and searches, written here
# --------------------------------------------------------------------------------------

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
    """Grid of n cells, then golden refinement around the best node: route B extremes."""
    best_i, best = 0, -math.inf
    for i in range(n + 1):
        v = f(lo + (hi - lo) * i / n)
        if v > best:
            best_i, best = i, v
    h = (hi - lo) / n
    a, b = max(lo, lo + (best_i - 1) * h), min(hi, lo + (best_i + 1) * h)
    t, v = golden_max(f, a, b)
    if best > v:
        return lo + best_i * h, best
    return t, v


# --------------------------------------------------------------------------------------
# Curves: harmonic and polyline (route A), with the net torque against the load
# --------------------------------------------------------------------------------------

class Harmonic:
    """T(theta) = mean + sum (c cos(k theta) + s sin(k theta)); span Theta."""

    def __init__(self, span, mean, terms):
        self.span, self.mean, self.terms = span, mean, list(terms)

    def T(self, t):
        return self.mean + sum(c * math.cos(k * t) + s * math.sin(k * t) for k, c, s in self.terms)

    def dT(self, t):
        return sum(-k * c * math.sin(k * t) + k * s * math.cos(k * t) for k, c, s in self.terms)

    def W(self, t):
        """Closed-form integral from 0 to t."""
        return self.mean * t + sum((c / k) * math.sin(k * t) + (s / k) * (1.0 - math.cos(k * t))
                                   for k, c, s in self.terms)

    def minus(self, other):
        terms = {}
        for k, c, s in self.terms:
            a = terms.get(k, (0.0, 0.0))
            terms[k] = (a[0] + c, a[1] + s)
        for k, c, s in other.terms:
            a = terms.get(k, (0.0, 0.0))
            terms[k] = (a[0] - c, a[1] - s)
        return Harmonic(self.span, self.mean - other.mean, [(k, c, s) for k, (c, s) in sorted(terms.items())])

    def periodic(self):
        return all(abs(k * self.span / TWO_PI - round(k * self.span / TWO_PI)) < 1e-12 and
                   round(k * self.span / TWO_PI) >= 1 for k, _, _ in self.terms)


class Polyline:
    """Straight segments between vertices (angle rad, torque N m); a jump is two vertices at one angle."""

    def __init__(self, verts):
        self.v = list(verts)
        self.span = self.v[-1][0] - self.v[0][0]

    def T(self, t):
        for (a0, y0), (a1, y1) in zip(self.v, self.v[1:]):
            if a0 <= t <= a1 and a1 > a0:
                return y0 + (y1 - y0) * (t - a0) / (a1 - a0)
        return self.v[-1][1]

    def W(self, t):
        """Exact integral from 0 to t: trapezoids, and a quadratic piece in the last segment."""
        acc = 0.0
        for (a0, y0), (a1, y1) in zip(self.v, self.v[1:]):
            if a1 <= a0:
                continue
            if t >= a1:
                acc += 0.5 * (y0 + y1) * (a1 - a0)
            elif t > a0:
                u = t - a0
                acc += y0 * u + 0.5 * (y1 - y0) / (a1 - a0) * u * u
                break
            else:
                break
        return acc


def validate_polyline(verts, span_expected=None):
    codes = []
    if len(verts) < 2:
        codes.append("D02.too-few-vertices")
        return codes
    for (a0, _), (a1, _) in zip(verts, verts[1:]):
        if a1 < a0:
            codes.append("D02.vertices-out-of-order")
            break
    span = verts[-1][0] - verts[0][0]
    if span <= 0:
        codes.append("D02.cycle-span-not-positive")
    if verts[0][0] != 0.0:
        codes.append("D02.curve-does-not-start-at-zero")
    if span_expected is not None and abs(span - span_expected) > 1e-12:
        codes.append("D02.curve-does-not-span-the-cycle")
    if abs(verts[-1][1] - verts[0][1]) > 1e-9 * max(1.0, max(abs(y) for _, y in verts)):
        codes.append("D02.curve-not-periodic")
    return codes


def validate_harmonic(h):
    codes = []
    if not (h.span > 0 and math.isfinite(h.span)):
        codes.append("D02.cycle-span-not-positive")
        return codes
    if not h.periodic():
        codes.append("D02.harmonic-not-periodic")
    return codes


# ---------- route A: crossings and the energy at them ----------

def crossings_harmonic(net, n=3600):
    """Sign changes of the net torque on a grid of n cells, each refined by bisection."""
    xs, span = [], net.span
    prev_t, prev = 0.0, net.T(0.0)
    if prev == 0.0:
        # a crossing exactly at the start: count it if the sign changes across 0
        if (net.T(-1e-9) > 0) != (net.T(1e-9) > 0):
            xs.append(0.0)
    for i in range(1, n + 1):
        t = span * i / n
        v = net.T(t)
        if v == 0.0:
            if i < n and (net.T(t - 1e-9) > 0) != (net.T(t + 1e-9) > 0):
                xs.append(t)
        elif prev != 0.0 and (v > 0) != (prev > 0):
            xs.append(bisect(net.T, prev_t, t))
        prev_t, prev = t, v
    return xs


def crossings_polyline(net):
    """Exact: one linear equation per segment; a vertex at zero is a crossing only if the sign changes."""
    xs = []
    v = net.v
    for (a0, y0), (a1, y1) in zip(v, v[1:]):
        if (y0 > 0 and y1 < 0) or (y0 < 0 and y1 > 0):
            xs.append(a0 + (a1 - a0) * y0 / (y0 - y1) if a1 > a0 else a0)
    # vertices exactly on the load line
    for i, (a, y) in enumerate(v):
        if y != 0.0:
            continue
        left = next((yy for _, yy in reversed(v[:i]) if yy != 0.0), v[-2][1] if i == 0 else 0.0)
        right = next((yy for _, yy in v[i + 1:] if yy != 0.0), v[1][1] if i == len(v) - 1 else 0.0)
        if i == len(v) - 1:
            continue                       # the end vertex is the start vertex of the next cycle
        if (left > 0) != (right > 0):
            xs.append(a)
    return sorted(xs)


def touches_polyline(net):
    out = []
    v = net.v
    for i, (a, y) in enumerate(v[:-1]):
        if y != 0.0:
            continue
        left = v[i - 1][1] if i > 0 else v[-2][1]
        right = v[i + 1][1]
        if (left > 0) == (right > 0) and left != 0.0:
            out.append(a)
    return out


def energy_summary(netW, xs, span):
    """Route A: energy at the start and at each crossing; the first of equal highs and lows."""
    pts = [0.0] + [x for x in xs if x != 0.0]
    vals = [netW(t) for t in pts]
    hi, lo = max(vals), min(vals)
    tie = 1e-9 * max(hi - lo, 1.0)          # equal to rounding: the first one is reported
    imax = next(i for i, v in enumerate(vals) if v >= hi - tie)
    imin = next(i for i, v in enumerate(vals) if v <= lo + tie)
    return pts, vals, (pts[imax], vals[imax]), (pts[imin], vals[imin])


# ---------- route B: Simpson on a grid, split at crossings found on the grid itself ----------

def simpson_energy_extremes(f, span, n):
    """Cumulative Simpson on n cells (pairs), plus the triangle at a sign change; returns (max, min) of E."""
    h = span / n
    E, emax, emin = 0.0, 0.0, 0.0
    t0, y0 = 0.0, f(0.0)
    for i in range(1, n + 1):
        t1 = i * h
        y1 = f(t1)
        ym = f(0.5 * (t0 + t1))
        if (y0 > 0) != (y1 > 0) and y0 != 0.0 and y1 != 0.0:
            # split the cell at the linear zero; add the triangle to the extreme there
            tz = t0 + (t1 - t0) * y0 / (y0 - y1)
            Ez = E + 0.5 * y0 * (tz - t0)
            emax, emin = max(emax, Ez), min(emin, Ez)
        E += (t1 - t0) * (y0 + 4.0 * ym + y1) / 6.0
        emax, emin = max(emax, E), min(emin, E)
        t0, y0 = t1, y1
    return emax, emin, E


def direct_extremes(netW, span, n=36000):
    """Route B: search the energy itself for its highest and lowest values (no crossings used)."""
    tmax, vmax = search_max(netW, 0.0, span, n)
    tmin, vmin = search_max(lambda t: -netW(t), 0.0, span, n)
    return (tmax, vmax), (tmin, -vmin)


def simpson(f, a, b, n):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3.0


# --------------------------------------------------------------------------------------
# One harmonic or polyline case, both routes
# --------------------------------------------------------------------------------------

def run_case(name, engine, load, kind, grids=(3600, 7200), engine_work=None, quiet=False):
    """engine and load: Harmonic or Polyline (load None = the mean of the engine curve)."""
    span = engine.span
    if kind == "harmonic":
        W = engine.W(span)
        mean = W / span
        if load is None:
            load = Harmonic(span, mean, [])
        net = engine.minus(load)
        netW = net.W
        Wnet = netW(span)
        xs = crossings_harmonic(net)
    else:
        W = engine.W(span)
        mean = W / span
        Ld = mean if load is None else load
        scale = max(abs(y) for _, y in engine.v) or 1.0
        # a vertex on the load line to rounding is on it exactly (the mean W / span is rounded)
        net = Polyline([(a, 0.0 if abs(y - Ld) <= 1e-12 * scale else y - Ld) for a, y in engine.v])
        netW = net.W
        Wnet = netW(span)
        xs = crossings_polyline(net)
    # route B work
    if kind == "harmonic":
        WB = simpson(engine.T, 0.0, span, 3600)
    else:
        WB = sum(simpson(engine.T, a0, a1, 2) for (a0, _), (a1, _) in zip(engine.v, engine.v[1:]) if a1 > a0)
    agree("work per cycle", "closed form / Simpson", W, WB, abs(W) if W else 1.0, 1e-10)
    balanced = abs(Wnet) <= 1e-9 * max(abs(W), 1.0)
    res = dict(W=W, mean=mean, Wnet=Wnet, xs=xs, balanced=balanced, net=net, netW=netW, span=span)
    if not quiet:
        emit(f"  {name}")
        line("cycle span", f"{span / DEG:.6f} deg = {full(span)} rad")
        line("work per cycle of the engine curve", W, "J")
        line("mean torque W / span", mean, "N m")
        line("net work per cycle (engine less load)", Wnet if abs(Wnet) > 1e-9 else 0.0, "J")
        line("crossings of the load line", degs(xs) + " deg")
    if not balanced:
        if not quiet:
            line("cycle balances?", "no: fluctuation and coefficient not defined (infeasible)")
        res.update(dE=None)
        return res
    pts, vals, (tmax, emax), (tmin, emin) = energy_summary(netW, xs, span)
    dE = emax - emin
    (tbx, ebx), (tbn, ebn) = direct_extremes(netW, span)
    agree("highest stored energy", "at the crossings / direct search", emax, ebx, max(dE, 1.0), 1e-12)
    agree("lowest stored energy", "at the crossings / direct search", emin, ebn, max(dE, 1.0), 1e-12)
    for g in grids:
        smax, smin, _ = simpson_energy_extremes(net.T, span, g)
        agree(f"fluctuation, grid {g}", "closed form / Simpson with the crossing triangle", dE, smax - smin,
              max(dE, 1.0), 1e-7 if kind == "harmonic" else 1e-12)
        if not quiet:
            line(f"  Simpson fluctuation, grid {g}", smax - smin, "J")
    CE = dE / W if W != 0 else None
    res.update(dE=dE, emax=(tmax, emax), emin=(tmin, emin), CE=CE, pts=pts, vals=vals)
    if not quiet:
        for t, v in zip(pts, vals):
            emit(f"    E = {v:+.6f} J at {t / DEG:9.4f} deg, net torque {net.T(t):+.6f} N m")
        line("highest stored energy (first of equals)", f"{emax:+.6f} J at {tmax / DEG:.4f} deg")
        line("lowest stored energy (first of equals)", f"{emin:+.6f} J at {tmin / DEG:.4f} deg")
        line("fluctuation of energy", dE, "J")
        line("coefficient of fluctuation of energy", "not defined (zero work)" if CE is None else full(CE))
    return res


# --------------------------------------------------------------------------------------
# The engine of D01, written again here for checking only (no code shared)
# --------------------------------------------------------------------------------------

def engine_pos(r, l, t):
    return r * math.cos(t) + math.sqrt(l * l - (r * math.sin(t)) ** 2)


def engine_vel_ratio(r, l, t):
    """dx/dtheta from the slant: -r sin(theta + phi) / cos(phi)."""
    phi = math.asin(r * math.sin(t) / l)
    return -r * math.sin(t + phi) / math.cos(phi)


def engine_acc_ratio(r, l, t):
    n = l / r
    s = math.sin(t)
    return -r * (math.cos(t) + (n * n * math.cos(2 * t) + s ** 4) / (n * n - s * s) ** 1.5)


def engine_torque_B(r, l, m, w, F, t, both):
    """Route B torque: angle form of the forces, F_T r."""
    sgn = 1.0 if (not both or (t % TWO_PI) <= math.pi) else -1.0
    a = w * w * engine_acc_ratio(r, l, t)
    FP = sgn * F + m * a
    phi = math.asin(r * math.sin(t) / l)
    return FP / math.cos(phi) * math.sin(t + phi) * r


def engine_energy_A(r, l, m, w, F, t, both, mean):
    """Route A: gas load x piston travel (sign by stroke), less (1/2) m v^2, less mean x angle."""
    x0, xpi = engine_pos(r, l, 0.0), engine_pos(r, l, math.pi)
    x = engine_pos(r, l, t)
    if t <= math.pi or not both:
        gas = F * (x0 - x)
    else:
        gas = F * (x0 - xpi) - F * (xpi - x)
    v = w * engine_vel_ratio(r, l, t)
    return gas - 0.5 * m * v * v - mean * t


# --------------------------------------------------------------------------------------
# Chapter values
# --------------------------------------------------------------------------------------

CH = None


def cite(ln, printed, value, fmt):
    global CH
    if CH is None:
        with open(CHAPTER_OUT, encoding="utf-8") as fh:
            CH = fh.read().splitlines()
    text = CH[ln - 1] if 0 < ln <= len(CH) else ""
    present = re.search(r"(?<![\d.])" + re.escape(printed) + r"(?![\d])", text) is not None
    ours = format(value, fmt)
    if ours.startswith("-") and float(ours) == 0.0:
        ours = ours[1:] if not printed.startswith("+") else "+" + ours[1:]
    CITES.append((ln, printed, ours, present and ours == printed, present))


def H(mean, terms, span=TWO_PI):
    return Harmonic(span, mean, terms)


def P(verts_deg):
    return Polyline([(a * DEG, y) for a, y in verts_deg])


def main():
    emit("D02 Turning moment and energy: independent reference (DRAFT, newly authored numbers)")
    emit("Python 3.11, standard library only. Convention D-xy-ccw-v1. Energy in J, angles in rad (deg shown).")
    emit("'check' lines compare two routes; rel is |A - B| / natural scale (the work or the fluctuation).")

    # ---------------------------------------------------------------- F0
    header("1. D02-F0, the starter hand-check: T = 10 + 2 sin(theta) N m over one turn, load at the mean")
    R0 = run_case("starter", H(10.0, [(1, 0.0, 2.0)]), None, "harmonic")
    cite(160, "62.831853", R0["W"], ".6f")
    cite(160, "10.000000", R0["mean"], ".6f")
    cite(161, "4.000000", R0["dE"], ".6f")
    cite(161, "0.063662", R0["CE"], ".6f")
    line("starter: work 20 pi", 20 * math.pi, "J")

    # ---------------------------------------------------------------- F1
    header("2. D02-F1, the preset: T = 1000 + 400 sin 2theta - 150 cos 4theta N m, load at the mean")
    pre = H(1000.0, [(2, 0.0, 400.0), (4, -150.0, 0.0)])
    R1 = run_case("preset", pre, None, "harmonic")
    cite(169, "6283.185307", R1["W"], ".6f")
    for t, s in zip(R1["xs"], ("8.884", "81.116", "188.884", "261.116")):
        cite(169, s, t / DEG, ".3f")
    cite(170, "+412.255534", R1["emax"][1], "+.6f")
    cite(170, "-12.255534", R1["emin"][1], "+.6f")
    cite(170, "424.511068", R1["dE"], ".6f")
    cite(170, "0.067563", R1["CE"], ".6f")
    tT, vT = search_max(pre.T, 0.0, TWO_PI, 3600)
    tS, vS = search_max(lambda t: -pre.T(t), 0.0, TWO_PI, 3600)
    line("largest torque", f"{vT:.6f} N m at {tT / DEG:.4f} deg")
    line("smallest torque", f"{-vS:.6f} N m at {tS / DEG:.4f} deg")
    line("stored energy at the largest torque", R1["netW"](tT), "J")
    cite(177, "1550.00", vT, ".2f")
    cite(177, "45.00", tT / DEG, ".2f")
    cite(177, "716.67", -vS, ".2f")
    cite(177, "110.91", tS / DEG, ".2f")
    cite(177, "+200.000", R1["netW"](tT), "+.3f")
    line("torque at the cursor start, 0 deg", pre.T(0.0), "N m")
    cite(172, "850.000", pre.T(0.0), ".3f")
    emit("  what-if table (load always at the mean):")
    for s2, c4, ln in ((400, -150, 179), (200, -150, 180), (600, -150, 181), (400, 0, 182), (400, -300, 183)):
        h = H(1000.0, [(2, 0.0, float(s2))] + ([(4, float(c4), 0.0)] if c4 else []))
        R = run_case(f"sin 2theta {s2}, cos 4theta {c4}", h, None, "harmonic", grids=(3600,), quiet=True)
        emit(f"    sin 2theta {s2:4d}, cos 4theta {c4:+5d} N m: fluctuation {R['dE']:.6f} J, coefficient "
             f"{R['CE']:.6f}, highest at {R['emax'][0] / DEG:.4f} deg, lowest at {R['emin'][0] / DEG:.4f} deg, "
             f"work {R['W']:.6f} J")
        cite(ln, f"{R['dE']:.3f}", R["dE"], ".3f")
        cite(ln, f"{R['CE']:.5f}", R["CE"], ".5f")
        cite(ln, f"{R['emax'][0] / DEG:.2f}", R["emax"][0] / DEG, ".2f")
        cite(ln, f"{R['emin'][0] / DEG:.2f}", R["emin"][0] / DEG, ".2f")
    KNOWN.append((170, "81.116 / 8.884 deg", "first of two equal highs and lows",
                  "highs at 81.116 and 261.116 deg are equal, as are lows at 8.884 and 188.884 deg"))

    # ---------------------------------------------------------------- F2
    header("3. D02-F2, varying load: engine 1500 + 450 sin 3theta against load 1500 + 180 sin theta N m")
    eng2, load2 = H(1500.0, [(3, 0.0, 450.0)]), H(1500.0, [(1, 0.0, 180.0)])
    R2 = run_case("varying load", eng2, load2, "harmonic")
    # closed-form crossings: 450 sin 3t = 180 sin t -> sin t (450 (3 - 4 sin^2 t) - 180) = 0
    s2 = (3.0 - 180.0 / 450.0) / 4.0
    a1 = math.asin(math.sqrt(s2))
    closed = sorted([0.0, a1, math.pi - a1, math.pi, math.pi + a1, TWO_PI - a1])
    for xa, xb in zip(closed, R2["xs"]):
        agree("crossing, F2", "closed form / grid and bisection", xa, xb, 1.0, 1e-11)
    for t, s in zip(R2["xs"], ("0.000", "53.729", "126.271", "180.000", "233.729", "306.271")):
        cite(187, s, t / DEG, ".3f")
    cite(187, "9424.777961", R2["W"], ".6f")
    cite(188, "+218.475351", R2["emax"][1], "+.6f")
    cite(188, "-278.475351", R2["emin"][1], "+.6f")
    cite(188, "496.950702", R2["dE"], ".6f")
    cite(188, "0.052728", R2["CE"], ".6f")

    # ---------------------------------------------------------------- grid bound
    header("3a. Grid without the in-cell triangle: the error bound max|T'| h^2 / 8 per extreme, h^2 / 4 for the fluctuation")
    for name, net, R, lns in (("F0", H(0.0, [(1, 0.0, 2.0)]), R0, (162, "3.81e-07")),
                              ("F1", pre.minus(H(1000.0, [])), R1, (171, "2.32e-04")),
                              ("F2", eng2.minus(load2), R2, (189, "2.74e-04"))):
        dmax = search_max(lambda t: abs(net.dT(t)), 0.0, TWO_PI, 7200)[1]
        for g in (3600, 7200):
            h = TWO_PI / g
            Es = [0.0]
            for i in range(g):
                Es.append(net.W((i + 1) * h))       # exact energy at the nodes, no crossing used
            err = R["dE"] - (max(Es) - min(Es))
            line(f"{name}, {g} cells: max|T'| (N m/rad); nodes-only error", f"{dmax:.4f}; {err:.3e} J")
            line(f"{name}, {g} cells: bound per extreme / fluctuation",
                 f"{dmax * h * h / 8:.3e} / {dmax * h * h / 4:.3e} J")
            if g == 7200:
                cite(lns[0], lns[1], dmax * h * h / 4, ".2e")
        if err > dmax * (TWO_PI / 7200) ** 2 / 4:
            FAILS.append("bound " + name)
    KNOWN.append((162, "bound 3.81e-07 J", "max|T'| h^2 / 4",
                  "the chapter's bound is the fluctuation bound (two extremes); plan 6.2 writes h^2/8, the bound per extreme"))
    KNOWN.append((208, "crossing 6 / crossing 5", "after area 5 / after area 4",
                  "the chapter counts the start as crossing 1"))

    # ---------------------------------------------------------------- F3
    header("4. D02-F3, straight lines: (0,0) (60,900) (150,400) (180,0) (240,-300) (330,-100) (360,0), deg and N m")
    pl3 = P([(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)])
    R3 = run_case("polyline", pl3, None, "polyline", grids=(3600,))
    for g in (1001, 2003):
        smax, smin, _ = simpson_energy_extremes(R3["net"].T, R3["span"], g)
        line(f"  Simpson fluctuation, grid {g} (corners not on nodes)", smax - smin, "J")
        line(f"  its error", f"{abs(smax - smin - R3['dE']):.3e} J")
    cite(202, "1099.557429", R3["W"], ".6f")
    cite(202, "175.000000", R3["mean"], ".6f")
    cite(202, "11.667", R3["xs"][0] / DEG, ".3f")
    cite(202, "166.875", R3["xs"][1] / DEG, ".3f")
    cite(203, "+1067.241567", R3["emax"][1], "+.6f")
    cite(203, "-17.816903", R3["emin"][1], "+.6f")
    cite(203, "1085.058470", R3["dE"], ".6f")
    cite(203, "0.986814", R3["CE"], ".6f")

    # ---------------------------------------------------------------- F4 ledger
    header("5. D02-F4, the area ledger: +320 -410 +280 -350 +490 -330 mm2; 1 mm = 400 N m, 1 mm = 5 deg")

    def ledger(areas, nm_per_mm, deg_per_mm, label):
        totals = [0.0]
        for a in areas:
            totals.append(totals[-1] + a)
        close = totals[-1]
        nAbs = sum(abs(a) for a in areas)
        ok = abs(close) <= 0.5 * len(areas)
        J_per_mm2 = nm_per_mm * deg_per_mm * DEG
        emit(f"  {label}")
        line("running totals at the crossings", ", ".join(f"{t:+g}" for t in totals) + " mm2")
        line("closes to", f"{close:+g} mm2 (accepted within 0.5 mm2 per area: {'yes' if ok else 'no'})")
        if not ok:
            line("status", "invalid-input: D02.areas-do-not-close")
            return None
        fl_a = max(totals) - min(totals)
        # route B: the largest |sum| of a run of neighbouring areas
        fl_b = 0.0
        for i in range(len(areas)):
            s = 0.0
            for j in range(i, len(areas)):
                s += areas[j]
                fl_b = max(fl_b, abs(s))
        agree("ledger fluctuation in mm2", "running total / largest run of neighbours", fl_a, fl_b, max(fl_a, 1.0), 1e-12)
        line("1 mm2 of area is", J_per_mm2, "J")
        line("fluctuation", f"{fl_a:g} mm2 = {fl_a * J_per_mm2:.6f} J")
        line("highest after area / lowest after area", f"{totals.index(max(totals))} / {totals.index(min(totals))} "
             f"(of {len(areas)}; the start is after area 0)")
        line("if the angle scale were left in degrees", f"{fl_a * nm_per_mm * deg_per_mm:.0f} (wrong by {1 / DEG:.4f})")
        return fl_a, J_per_mm2, nAbs
    fl4, J4, _ = ledger([320, -410, 280, -350, 490, -330], 400.0, 5.0, "F4")
    cite(208, "34.906585", J4, ".6f")
    cite(208, "17104.227", fl4 * J4, ".3f")
    cite(209, "980000", fl4 * 400 * 5, ".0f")
    cite(209, "57.296", 1 / DEG, ".3f")
    ledger([320, -410, 280, -350, 490, -300], 400.0, 5.0, "F4x: last area -300 instead of -330")

    # ---------------------------------------------------------------- F5 engine
    header("6. D02-F5, the D01 engine rig, gas load 1200 N driving on both strokes, 100 rad/s")
    r, l, m, w, F = 0.04, 0.14, 0.8, 100.0, 1200.0
    WA = engine_energy_A(r, l, m, w, F, TWO_PI, True, 0.0)
    WB = simpson(lambda t: engine_torque_B(r, l, m, w, F, t, True), 0.0, math.pi, 4000) + \
        simpson(lambda t: engine_torque_B(r, l, m, w, F, t, True), math.pi, TWO_PI, 4000)
    agree("work per turn, engine", "closed-form energy / Simpson of the force-route torque", WA, WB, WA, 1e-10)
    agree("work per turn, engine", "closed-form energy / 4 r F", WA, 4 * r * F, WA, 1e-12)
    mean5 = WA / TWO_PI
    E5 = lambda t: engine_energy_A(r, l, m, w, F, t, True, mean5)
    T5 = lambda t: engine_torque_B(r, l, m, w, F, t, True) - mean5
    xs5 = []
    n = 3600
    for i in range(n):
        a, b = TWO_PI * i / n, TWO_PI * (i + 1) / n
        if (T5(a) > 0) != (T5(b) > 0):
            xs5.append(bisect(T5, a, b))
    vals = [E5(0.0)] + [E5(t) for t in xs5]
    pts = [0.0] + xs5
    emax5, emin5 = max(vals), min(vals)
    (tbx, ebx), (tbn, ebn) = direct_extremes(E5, TWO_PI)
    agree("highest stored energy, engine", "closed form at the crossings / direct search", emax5, ebx, 28.0, 1e-12)
    agree("lowest stored energy, engine", "closed form at the crossings / direct search", emin5, ebn, 28.0, 1e-12)
    smax, smin, _ = simpson_energy_extremes(T5, TWO_PI, 7200)
    agree("fluctuation, engine, grid 7200", "closed form / Simpson of the force-route torque",
          emax5 - emin5, smax - smin, 28.0, 1e-7)
    line("work per turn", WA, "J")
    line("4 r F", 4 * r * F, "J")
    line("mean torque", mean5, "N m")
    line("crossings", degs(xs5) + " deg")
    line("highest stored energy", f"{emax5:+.6f} J at {pts[vals.index(emax5)] / DEG:.4f} deg")
    line("lowest stored energy", f"{emin5:+.6f} J at {pts[vals.index(emin5)] / DEG:.4f} deg")
    line("fluctuation of energy", emax5 - emin5, "J")
    line("coefficient of fluctuation of energy", (emax5 - emin5) / WA)
    E5m = lambda t: engine_energy_A(r, l, 0.0, w, F, t, True, mean5)
    (_, a_), (_, b_) = direct_extremes(E5m, TWO_PI)
    line("without the reciprocating mass: fluctuation", a_ - b_, "J")
    line("  and its coefficient", (a_ - b_) / WA)
    cite(216, "192.000000", WA, ".6f")
    cite(216, "30.557749", mean5, ".6f")
    for t, s in zip(xs5, ("41.482", "137.067", "242.369", "337.233")):
        cite(216, s, t / DEG, ".3f")
    cite(217, "+11.415079", emax5, "+.6f")
    cite(217, "-16.737618", emin5, "+.6f")
    cite(217, "28.152697", emax5 - emin5, ".6f")
    cite(217, "0.146629", (emax5 - emin5) / WA, ".6f")
    cite(218, "27.202814", a_ - b_, ".6f")
    cite(218, "0.141681", (a_ - b_) / WA, ".6f")
    line("gas load on one stroke only: work per turn", engine_energy_A(r, l, 0.0, w, F, TWO_PI, False, 0.0), "J")

    # ---------------------------------------------------------------- F6, F7, F8
    header("7. D02-F6, F7, F8: no fluctuation, a load never met, zero work")
    R6 = run_case("F6: T = 250 N m, constant", H(250.0, []), None, "harmonic", grids=(3600,))
    cite(221, "1570.796327", R6["W"], ".6f")
    line("F6 diagnostic", "D02.no-fluctuation (no crossings, fluctuation 0)")
    R7 = run_case("F7: preset against a steady load of 1600 N m", pre, H(1600.0, []), "harmonic")
    WB7 = simpson(lambda t: pre.T(t) - 1600.0, 0.0, TWO_PI, 3600)
    agree("net work per cycle, F7", "closed form / Simpson", R7["Wnet"], WB7, abs(R7["Wnet"]), 1e-10)
    cite(223, "-3.769911184308e+03", R7["Wnet"], "+.12e")
    cite(224, "-3769.9112", R7["Wnet"], ".4f")
    E8 = lambda t: engine_energy_A(r, l, m, w, 0.0, t, False, 0.0)
    (t8x, e8x), (t8n, e8n) = direct_extremes(E8, TWO_PI)
    vmax = w * search_max(lambda t: abs(engine_vel_ratio(r, l, t)), 0.0, math.pi, 3600)[1]
    agree("fluctuation, F8", "direct search / (1/2) m v_max^2", e8x - e8n, 0.5 * m * vmax * vmax, 6.9, 1e-12)
    smax, smin, Wz = simpson_energy_extremes(lambda t: engine_torque_B(r, l, m, w, 0.0, t, False), TWO_PI, 7200)
    agree("fluctuation, F8, grid 7200", "direct search / Simpson of the force-route torque", e8x - e8n,
          smax - smin, 6.9, 1e-7)
    line("F8: work per turn of the inertia torque alone", E8(TWO_PI) if abs(E8(TWO_PI)) > 1e-12 else 0.0, "J")
    line("F8: fluctuation", e8x - e8n, "J")
    line("F8: v_max", vmax, "m/s")
    line("F8: coefficient", "not defined (zero work): singular")
    cite(228, "6.925490", e8x - e8n, ".6f")
    cite(228, "4.16098", vmax, ".5f")

    # ---------------------------------------------------------------- new states
    header("8. New cases: a touch that is not a crossing, crossings at vertices, a 720 deg cycle, refused inputs")
    pl9 = P([(0, 1000), (45, 1400), (90, 1000), (135, 1400), (180, 1000), (270, 600), (360, 1000)])
    R9 = run_case("F9: polyline that touches the mean at 90 deg", pl9, None, "polyline", grids=(3600,))
    line("touches (not crossings)", degs(touches_polyline(R9["net"])) + " deg")
    line("stored energy at the touch, 90 deg", R9["netW"](90 * DEG), "J")
    pl10 = P([(0, 0), (180, 1600), (360, 0), (540, -400), (720, 0)])
    R10 = run_case("F10: a 720 deg cycle (assessment P102)", pl10, None, "polyline", grids=(3600,))
    line("mean torque if 2 pi were used instead of 4 pi (slip)", R10["W"] / TWO_PI, "N m")
    emit("  refused inputs:")
    for label, codes in (
            ("cycle span zero (one vertex repeated)", validate_polyline([(0.0, 5.0), (0.0, 5.0)])),
            ("harmonic with span 0", validate_harmonic(H(10.0, [(1, 0.0, 2.0)], span=0.0))),
            ("vertices out of order", validate_polyline([(0.0, 0.0), (2.0, 5.0), (1.0, 3.0), (TWO_PI, 0.0)])),
            ("polyline that stops at 300 deg of a 360 deg cycle", validate_polyline([(0.0, 0.0), (300 * DEG, 0.0)], TWO_PI)),
            ("polyline whose end torque differs from its start", validate_polyline([(0.0, 0.0), (math.pi, 5.0), (TWO_PI, 3.0)])),
            ("harmonic of order 1.5 on a 360 deg cycle", validate_harmonic(H(10.0, [(1.5, 0.0, 2.0)]))),
            ("harmonic of order 0.5 on a 720 deg cycle (allowed)", validate_harmonic(H(10.0, [(0.5, 0.0, 2.0)], span=2 * TWO_PI))),
    ):
        line("  " + label, ("invalid-input: " + ", ".join(codes)) if codes else "valid")

    # ---------------------------------------------------------------- problems
    header("9. Solved problems (practice) and assessment items: new numbers")
    cases = [
        ("D02-F11, P002 practice O1: (0,200) (90,1100) (180,200) (270,-300) (360,200)",
         P([(0, 200), (90, 1100), (180, 200), (270, -300), (360, 200)]), None, "polyline"),
        ("D02-F12, P004 practice O2: T = 800 + 300 sin 2theta + 200 cos theta, load at the mean",
         H(800.0, [(1, 200.0, 0.0), (2, 0.0, 300.0)]), None, "harmonic"),
        ("D02-F13, P006 practice O3: T = 600 + 250 sin theta - 100 cos 2theta, load at the mean",
         H(600.0, [(1, 0.0, 250.0), (2, -100.0, 0.0)]), None, "harmonic"),
        ("D02-F15, P010 practice O4: T = 1200 + 500 sin 2theta against a steady 1300 N m",
         H(1200.0, [(2, 0.0, 500.0)]), H(1300.0, []), "harmonic"),
        ("D02-F16, P101 O1: T = 450 + 180 sin theta + 90 cos 2theta", H(450.0, [(1, 0.0, 180.0), (2, 90.0, 0.0)]), None, "harmonic"),
        ("D02-F17, P103 O2: engine 900 + 240 sin 2theta against load 900 + 120 sin theta",
         H(900.0, [(2, 0.0, 240.0)]), H(900.0, [(1, 0.0, 120.0)]), "harmonic"),
        ("D02-F18, P104 O2: (0,300) (90,900) (180,300) (270,0) (360,300), load at the mean",
         P([(0, 300), (90, 900), (180, 300), (270, 0), (360, 300)]), None, "polyline"),
        ("D02-F19, P105 O3: T = 1800 + 600 sin theta - 200 sin 2theta, load at the mean",
         H(1800.0, [(1, 0.0, 600.0), (2, 0.0, -200.0)]), None, "harmonic"),
        ("D02-F21, P107 O4: T = 800 + 200 sin 2theta against a steady 1100 N m",
         H(800.0, [(2, 0.0, 200.0)]), H(1100.0, []), "harmonic"),
        ("D02-F22, P108 O4: T = 300 sin theta, load at the mean (zero)", H(0.0, [(1, 0.0, 300.0)]), None, "harmonic"),
    ]
    RES = {}
    for label, eng, ld, kind in cases:
        emit("")
        RES[label[:7]] = run_case(label, eng, ld, kind, grids=(3600,))
    # closed-form crossings where the algebra allows it
    a12 = math.asin(-1.0 / 3.0) % TWO_PI
    for xa, xb in zip(sorted([math.pi / 2, 1.5 * math.pi, math.pi - math.asin(-1 / 3.0), a12]), RES["D02-F12"]["xs"]):
        agree("crossing, P004", "closed form / grid and bisection", xa, xb, 1.0, 1e-11)
    s13 = (-250.0 + math.sqrt(250.0 ** 2 + 4 * 200.0 * 100.0)) / 400.0
    for xa, xb in zip([math.asin(s13), math.pi - math.asin(s13)], RES["D02-F13"]["xs"]):
        agree("crossing, P006", "closed form / grid and bisection", xa, xb, 1.0, 1e-11)
    c18 = math.acos(0.25)
    for xa, xb in zip([0.0, c18, math.pi, TWO_PI - c18], RES["D02-F17"]["xs"]):
        agree("crossing, P103", "closed form / grid and bisection", xa, xb, 1.0, 1e-11)
    emit("")
    fl8, J8, _ = ledger([180, -260, 410, -150, 90, -270], 250.0, 4.0, "D02-F14, P008 practice O3: +180 -260 +410 -150 +90 -270 mm2; 1 mm = 250 N m, 1 mm = 4 deg")
    emit("")
    fl20, J20, _ = ledger([240, -380, 310, -120, 150, -200], 500.0, 6.0, "D02-F20, P106 O3: +240 -380 +310 -120 +150 -200 mm2; 1 mm = 500 N m, 1 mm = 6 deg")

    # ---------------------------------------------------------------- cites and summary
    header("10. CHAPTER OUTPUT VALUES CITED (chapters/CH06-dynamics/reference/ch06_reference_output.txt)")
    same = sum(1 for c in CITES if c[3])
    for ln, printed, ours, ok, present in CITES:
        emit(f"  ch:L{ln:<4} printed {printed:>20}   here {ours:>20}   {'same' if ok else ('DIFFERENT' if present else 'NOT FOUND')}")
    emit(f"  {same} of {len(CITES)} same")
    if same != len(CITES):
        FAILS.append("cites")
    emit("")
    emit("  Notes on chapter values (not discrepancies):")
    for ln, printed, here, why in KNOWN:
        emit(f"  ch:L{ln:<4} {printed}: {here}; {why}")

    header("11. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale)")
    for q in sorted(WORST):
        rel, tol = WORST[q]
        emit(f"  {q:<60} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance: {len(FAILS)}")

    header("12. Intermediate steps and slip answers quoted in the specification")
    line("F3 / P001: area of the first triangle (0 to 60 deg)", 0.5 * 900 * 60 * DEG, "J")
    line("F3 / P001: work if angles were left in degrees", 0.5 * 900 * 60 + 0.5 * (900 + 400) * 90 + 0.5 * 400 * 30
         - 0.5 * 300 * 60 - 0.5 * (300 + 100) * 90 - 0.5 * 100 * 30, "N m deg")
    line("F1 / P005: 2 x (400 / 2) for the sin 2theta term alone", 400.0, "J")
    line("F1: radians per degree", DEG)
    line("P101 slip: work over 180 deg instead of 360", 450.0 * math.pi + 360.0, "J")
    line("P105 slip: degrees in the integral, 1200 x 57.2958", 1200.0 / DEG, "J")
    line("P106 slip: angle scale in degrees, 380 x 500 x 6", 380 * 500 * 6, "N m deg")
    line("P108: (1/2) energy swing of 300 sin theta, 2 x 300", 600.0, "J")
    line("P002, P107: 2 pi", TWO_PI)
    R00 = run_case("both terms zero", H(1000.0, []), None, "harmonic", grids=(3600,), quiet=True)
    line("Experiment, both terms zero: work per cycle", R00["W"], "J")
    line("Experiment, both terms zero: fluctuation", R00["dE"], "J")
    sq = (-400.0 + math.sqrt(400.0 ** 2 + 4 * 300.0 * 150.0)) / (2 * 300.0)
    line("P005: s = sin 2theta, root of 300 s^2 + 400 s - 150 = 0", sq)
    line("P005: first crossing asin(s) / 2", math.asin(sq) / 2 / DEG, "deg")
    line("P005: second crossing (180 deg - asin(s)) / 2", (math.pi - math.asin(sq)) / 2 / DEG, "deg")
    line("P005: E at the first crossing, by the closed form",
         200 * (1 - math.cos(math.asin(sq))) - 37.5 * math.sin(2 * math.asin(sq)), "J")
    line("P005: E at the second crossing, by the closed form",
         200 * (1 - math.cos(math.pi - math.asin(sq))) - 37.5 * math.sin(2 * (math.pi - math.asin(sq))), "J")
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
