#!/usr/bin/env python3
"""D02 Turning moment and energy: independent reference numbers.

DRAFT. Written for the topic specification topics/D02-turning-moment-energy/SSOT.md
(revision 0.3). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts (chapters/CH06-dynamics/reference/) or from any
other topic's script (D01's included); it reads one chapter output file only to check
that the values the specification cites from it print the same digits here.

Run:   py -3.11 -B d02_reference.py            (prints the report)
       py -3.11 -B d02_reference.py --write    (also writes d02_reference_output.txt)
       py -3.11 -B d02_reference.py --check    (fails unless the file on disk is identical)
       py -3.11 -B d02_reference.py --fixtures (also writes ../draft/fixtures.json, each
                                                value with the output line that prints it)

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

import json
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

FIXFILE = os.path.normpath(os.path.join(HERE, "..", "draft", "fixtures.json"))

OUT, WORST, CITES, KNOWN, FAILS = [], {}, [], [], []
KEPT = {}           # case name -> result with the output lines of its values (--fixtures)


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
    if verts[0][0] != 0.0 or (span_expected is not None and abs(verts[-1][0] - span_expected) > 1e-9):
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
    L = {}
    balanced = abs(Wnet) <= 1e-9 * max(abs(W), 1.0)
    res = dict(W=W, mean=mean, Wnet=Wnet, xs=xs, balanced=balanced, net=net, netW=netW, span=span, L=L)
    KEPT[name] = res
    if not quiet:
        emit(f"  {name}")
        line("cycle span", f"{span / DEG:.6f} deg = {full(span)} rad")
        L["span"] = len(OUT)
        line("work per cycle of the engine curve", W, "J")
        L["W"] = len(OUT)
        line("mean torque W / span", mean, "N m")
        L["mean"] = len(OUT)
        line("net work per cycle (engine less load)", Wnet if abs(Wnet) > 1e-9 else 0.0, "J")
        L["Wnet"] = len(OUT)
        line("crossings of the load line", degs(xs) + " deg")
        L["xs"] = len(OUT)
    if not balanced:
        if not quiet:
            line("cycle balances?", "no: fluctuation and coefficient not defined (infeasible)")
            L["status"] = len(OUT)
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
    CE = dE / W if W > 1e-9 else None
    res.update(dE=dE, emax=(tmax, emax), emin=(tmin, emin), CE=CE, pts=pts, vals=vals)
    if not quiet:
        L["E"] = []
        for t, v in zip(pts, vals):
            emit(f"    E = {v:+.6f} J at {t / DEG:9.4f} deg, net torque {net.T(t):+.6f} N m")
            L["E"].append(len(OUT))
        line("highest stored energy (first of equals)", f"{emax:+.6f} J at {tmax / DEG:.4f} deg")
        L["emax"] = len(OUT)
        line("lowest stored energy (first of equals)", f"{emin:+.6f} J at {tmin / DEG:.4f} deg")
        L["emin"] = len(OUT)
        line("fluctuation of energy", dE, "J")
        L["dE"] = len(OUT)
        no_value = "not defined (zero work): singular" if W > -1e-9 else "not defined (negative work per cycle): unsupported"
        line("coefficient of fluctuation of energy", no_value if CE is None else full(CE))
        L["CE"] = len(OUT)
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


# --------------------------------------------------------------------------------------
# Revision 0.3: what other topics asked D02 to offer (printed at the END of the output)
# --------------------------------------------------------------------------------------

SPAN_MAX = 100.0 * math.pi          # one bound on the cycle angle, every curve kind


def breakpoints(span, corners, xs):
    """0, the cycle end, the corners of the net torque and the crossings, ascending."""
    out = []
    for a in sorted([0.0, span] + list(corners) + list(xs)):
        if not out or a - out[-1] > 1e-9:
            out.append(a)
    return out


def kinds_of(net_T, span, xs):
    """'high' where the net torque goes from positive to negative, 'low' the other way."""
    out = []
    for x in xs:
        before, after = net_T((x - 1e-6) % span), net_T((x + 1e-6) % span)
        out.append("high" if before > 0 > after else "low" if before < 0 < after else "?")
    if "?" in out:
        FAILS.append("crossing kind")
    return out


def deg3(xs):
    return ", ".join(f"{x / DEG:.3f}" for x in xs) if xs else "none"


# The engine for any half-turn list of gas loads (two or four values), written here.
def eng_load(Fs, t):
    return Fs[int(math.floor(t / math.pi + 1e-12)) % len(Fs)]


def eng_torque(r, l, m, w, Fs, t):
    """Route B: angle form of the forces."""
    phi = math.asin(r * math.sin(t) / l)
    FP = eng_load(Fs, t) + m * w * w * engine_acc_ratio(r, l, t)
    return FP / math.cos(phi) * math.sin(t + phi) * r


def eng_work(r, l, m, w, Fs, a, b):
    """Route A: work of the crank torque from a to b (any angles), half turn by half turn."""
    if b < a:
        return -eng_work(r, l, m, w, Fs, b, a)
    cuts = [a] + [k * math.pi for k in range(math.floor(a / math.pi) + 1, math.ceil(b / math.pi))] + [b]
    gas = sum(eng_load(Fs, 0.5 * (p + q)) * (engine_pos(r, l, p) - engine_pos(r, l, q))
              for p, q in zip(cuts, cuts[1:]) if q > p)
    va, vb = w * engine_vel_ratio(r, l, a), w * engine_vel_ratio(r, l, b)
    return gas - 0.5 * m * (vb * vb - va * va)


def engine_case(fid, label, span, torque, work, corners, engine_scale):
    """Stored energy, crossings and extremes of an engine curve or a sum of engine curves."""
    W = work(span)
    mean = W / span
    net_T = lambda t: torque(t) - mean
    E = lambda t: work(t) - mean * t
    n = int(round(span / TWO_PI * 3600))                  # cells of 0.1 deg
    small = 1e-9 * engine_scale
    xs = []
    for i in range(n):
        a, b = span * i / n, span * (i + 1) / n
        ya, yb = net_T(a), net_T(b)
        if abs(ya) <= small:
            if (net_T((a - 1e-7) % span) > 0) != (net_T(a + 1e-7) > 0):
                xs.append(a)
        elif abs(yb) > small and (ya > 0) != (yb > 0):
            xs.append(bisect(net_T, a, b))
    pts = [0.0] + [x for x in xs if x > 1e-9]
    vals = [E(t) for t in pts]
    hi, lo = max(vals), min(vals)
    tie = 1e-9 * max(hi - lo, 1.0)
    imax = next(i for i, v in enumerate(vals) if v >= hi - tie)
    imin = next(i for i, v in enumerate(vals) if v <= lo + tie)
    dE = vals[imax] - vals[imin]
    (_, ebx), (_, ebn) = direct_extremes(E, span)
    agree("highest stored energy, engine", "closed form at the crossings / direct search", vals[imax], ebx, dE, 1e-12)
    agree("lowest stored energy, engine", "closed form at the crossings / direct search", vals[imin], ebn, dE, 1e-12)
    smax, smin, Wz = simpson_energy_extremes(net_T, span, n)
    agree("fluctuation, engine", "closed form / Simpson of the force-route torque", dE, smax - smin, dE, 1e-7)
    agree("net work of the net torque, engine", "closed form / Simpson", 0.0, Wz, abs(W) if abs(W) > 1.0 else dE, 1e-9)
    kinds = kinds_of(net_T, span, xs)
    bps = breakpoints(span, corners, xs)
    CE = dE / W if W > 1e-9 else None
    L = {}
    emit(f"  {label}")
    line("cycle span", f"{span / DEG:.6f} deg = {full(span)} rad")
    L["span"] = len(OUT)
    line("work per cycle", W if abs(W) > 1e-9 else 0.0, "J")
    L["W"] = len(OUT)
    line("mean torque", mean if abs(W) > 1e-9 else 0.0, "N m")
    L["mean"] = len(OUT)
    line("net work per cycle (load at the mean)", 0.0, "J")
    L["Wnet"] = len(OUT)
    line("crossings", deg3(xs) + " deg")
    L["xs"] = len(OUT)
    line("crossing kinds", ", ".join(kinds))
    L["kinds"] = len(OUT)
    L["E"] = []
    for t, v in zip(pts, vals):
        emit(f"    E = {v:+.6f} J at {t / DEG:9.3f} deg")
        L["E"].append(len(OUT))
    line("highest stored energy (first of equals)", f"{vals[imax]:+.6f} J at {pts[imax] / DEG:.3f} deg")
    L["emax"] = len(OUT)
    line("lowest stored energy (first of equals)", f"{vals[imin]:+.6f} J at {pts[imin] / DEG:.3f} deg")
    L["emin"] = len(OUT)
    line("fluctuation of energy", dE, "J")
    L["dE"] = len(OUT)
    line("coefficient of fluctuation of energy",
         full(CE) if CE is not None else "not defined (zero work): singular")
    L["CE"] = len(OUT)
    line("breakpoints", deg3(bps) + " deg")
    L["bps"] = len(OUT)
    line("status", "valid")
    L["status"] = len(OUT)
    return dict(W=W, mean=mean, Wnet=0.0, xs=xs, kinds=kinds, bps=bps, pts=pts, vals=vals, span=span,
                emax=(pts[imax], vals[imax]), emin=(pts[imin], vals[imin]), dE=dE, CE=CE, L=L)


def rig(gas, mass=0.8, speed=100.0):
    return {"crankRadiusM": 0.04, "rodLengthM": 0.14, "reciprocatingMassKg": mass, "crankSpeedRadS": speed,
            "strokeElevationDeg": 0, "gasLoad": gas}


def validate_sum(span, parts):
    """parts: (kind, part span). Returns the codes of a 'sum' curve."""
    codes = []
    if not 1 <= len(parts) <= 12:
        codes.append("D02.out-of-range")
    if any(kind not in ("harmonic", "polyline", "engine") for kind, _ in parts):
        codes.append("D02.part-kind-not-allowed")
    if any(abs(sp - span) > 1e-9 for _, sp in parts):
        codes.append("D02.part-span-differs")
    return codes


def jv(curve):
    if isinstance(curve, Harmonic):
        return {"kind": "harmonic", "cycleSpanRad": curve.span, "meanTorqueNm": curve.mean,
                "harmonics": [{"order": k, "cosNm": c, "sinNm": s} for k, c, s in curve.terms]}
    return {"kind": "polyline", "cycleSpanRad": curve.span, "vertices": [[a, y] for a, y in curve.v]}


def val(value, unit, ln, scale, atol=0.0):
    return {"value": value, "unit": unit, "line": f"d02:L{ln}",
            "tolerance": {"rtol": 1e-09, "atol": atol, "scale": scale}}


def txt(value, ln):
    return {"value": value, "line": f"d02:L{ln}"}


def none_of(status, ln, code=None):
    out = {"status": status, "line": f"d02:L{ln}"}
    if code:
        out["diagnostic"] = code
    return out


def expected_of(R, L, status_line, kinds, bps, kinds_line, bps_line, diags):
    """The D02Run of a harmonic, polyline or engine case as fixture data."""
    ang = dict(atol=1e-9)
    scaleW = max(abs(R["W"]), 1.0)
    e = {"cycleSpanRad": val(R["span"], "rad", L["span"], R["span"]),
         "workPerCycleJ": val(R["W"], "J", L["W"], scaleW),
         "meanTorqueNm": val(R["mean"], "N m", L["mean"], scaleW / R["span"]),
         "netWorkPerCycleJ": val(R["Wnet"] if abs(R["Wnet"]) > 1e-9 else 0.0, "J", L["Wnet"], scaleW),
         "crossingsRad": val(R["xs"], "rad", L["xs"], 1.0, **ang),
         "crossingKinds": txt(kinds, kinds_line),
         "breakpointsRad": val(bps, "rad", bps_line, 1.0, **ang),
         "diagnostics": txt(diags, status_line)}
    if R.get("dE") is None:
        e["energyMax"] = e["energyMin"] = none_of("infeasible", status_line, "D02.cycle-does-not-balance")
        e["fluctuationOfEnergyJ"] = none_of("infeasible", status_line, "D02.cycle-does-not-balance")
        e["coefficientOfFluctuationOfEnergy"] = none_of("infeasible", status_line, "D02.cycle-does-not-balance")
        return e
    dE = max(R["dE"], 1.0)
    at = []
    for x in R["xs"]:
        i = min(range(len(R["pts"])), key=lambda j: abs(R["pts"][j] - x))
        at.append((R["vals"][i], L["E"][i]))
    e["energyAtCrossingsJ"] = [val(v, "J", ln, dE) for v, ln in at]
    for key, src in (("energyMax", "emax"), ("energyMin", "emin")):
        e[key] = {"angleRad": val(R[src][0], "rad", L[src], 1.0, **ang),
                  "valueJ": val(R[src][1], "J", L[src], dE)}
    fl = R["dE"] if R["dE"] > 1e-9 else 0.0
    e["fluctuationOfEnergyJ"] = val(fl, "J", L["dE"], dE)
    if R["W"] > 1e-9:
        e["coefficientOfFluctuationOfEnergy"] = val(fl / R["W"], "1", L["CE"], 1.0, atol=1e-12)
    elif R["W"] < -1e-9:
        e["coefficientOfFluctuationOfEnergy"] = none_of("unsupported", L["CE"])
    else:
        e["coefficientOfFluctuationOfEnergy"] = none_of("singular", L["CE"])
    return e


def revision_03(K, L5, L8):
    header("13. Revision 0.3: crossing kinds, breakpoints and status; engine curves, sums, negative work, a long cycle")
    r, l, m, w, F = 0.04, 0.14, 0.8, 100.0, 1200.0

    # F23 and F26 go through the same routine as every harmonic and straight-line case
    run_case("D02-F23: T = -300 + 200 sin 2theta, load at the mean (negative work)",
             H(-300.0, [(2, 0.0, 200.0)]), None, "harmonic", grids=(3600,))
    base = P([(0, 300), (90, 900), (180, 300), (270, 0), (360, 300)])
    summed = P([(a, base.T(a * DEG) + base.T(((a - 180) % 360) * DEG)) for a in (0, 90, 180, 270, 360)])
    R26 = run_case("D02-F26: the sum of F18's curve and itself 180 deg later", summed, None, "polyline", grids=(3600,))
    WB26 = sum(simpson(lambda t: base.T(t) + base.T((t - math.pi) % TWO_PI), a * DEG, (a + 90) * DEG, 2)
               for a in (0, 90, 180, 270))
    agree("work per cycle, sum of straight lines", "merged corners / Simpson of the two parts", R26["W"], WB26,
          R26["W"], 1e-12)

    ids = [("D02-F0", "starter"), ("D02-F1", "preset"), ("D02-F2", "varying load"), ("D02-F3", "polyline"),
           ("D02-F6", "F6:"), ("D02-F7", "F7:"), ("D02-F9", "F9:"), ("D02-F10", "F10:"), ("D02-F11", "D02-F11"),
           ("D02-F12", "D02-F12"), ("D02-F13", "D02-F13"), ("D02-F15", "D02-F15"), ("D02-F16", "D02-F16"),
           ("D02-F17", "D02-F17"), ("D02-F18", "D02-F18"), ("D02-F19", "D02-F19"), ("D02-F21", "D02-F21"),
           ("D02-F22", "D02-F22"), ("D02-F23", "D02-F23"), ("D02-F26", "D02-F26")]
    extra = {}
    for fid, start in ids:
        R = next(v for k, v in K.items() if k.startswith(start))
        net, span = R["net"], R["span"]
        corners = [a for a, _ in net.v] if isinstance(net, Polyline) else []
        kinds = kinds_of(net.T, span, R["xs"])
        bps = breakpoints(span, corners, R["xs"])
        emit(f"  {fid}")
        line("crossings", deg3(R["xs"]) + " deg")
        line("crossing kinds", ", ".join(kinds) if kinds else "none")
        kl = len(OUT)
        line("breakpoints", deg3(bps) + " deg")
        bl = len(OUT)
        diags = []
        if not R["balanced"]:
            diags = ["D02.cycle-does-not-balance"]
            status = "valid; fluctuation and coefficient infeasible: D02.cycle-does-not-balance"
        else:
            if not R["xs"]:
                diags = ["D02.no-fluctuation"]
            status = "valid" + ("; D02.no-fluctuation" if diags else "")
            if R["W"] < -1e-9:
                status += "; coefficient unsupported (negative work per cycle)"
            elif R["W"] <= 1e-9:
                status += "; coefficient singular (zero work)"
        line("status", status)
        extra[fid] = (R, kinds, bps, kl, bl, len(OUT), diags)

    # F5 and F8: the engine of D01, whose work between two angles D01 0.3 offers
    both = [F, -F]
    R5 = engine_case("D02-F5", "D02-F5: the rig, gas load per half turn [+1200, -1200] N, 100 rad/s", TWO_PI,
                     lambda t: eng_torque(r, l, m, w, both, t), lambda t: eng_work(r, l, m, w, both, 0.0, t),
                     [math.pi], 50.0)
    R8 = engine_case("D02-F8: the rig, no gas load (inertia torque alone)", "D02-F8: the rig, no gas load", TWO_PI,
                     lambda t: eng_torque(r, l, m, w, [0.0, 0.0], t),
                     lambda t: eng_work(r, l, m, w, [0.0, 0.0], 0.0, t), [], 50.0)
    line("torque of F5 at 60 and at 240 deg", f"{eng_torque(r, l, m, w, both, 60 * DEG):+.6f}, "
         f"{eng_torque(r, l, m, w, both, 240 * DEG):+.6f} N m")

    # F24: a sum of two engine parts, 90 deg apart
    d = math.pi / 2
    R24 = engine_case("D02-F24", "D02-F24: the sum of two F5 rigs, the second 90 deg later", TWO_PI,
                      lambda t: eng_torque(r, l, m, w, both, t) + eng_torque(r, l, m, w, both, (t - d) % TWO_PI),
                      lambda t: eng_work(r, l, m, w, both, 0.0, t) + eng_work(r, l, m, w, both, -d, t - d),
                      [0.0, math.pi, d, math.pi + d], 100.0)

    # F25: an engine curve over 720 deg (four values on the half turns)
    four = [-375.0, 2750.0, 13125.0, 625.0]
    R25 = engine_case("D02-F25", "D02-F25: rig geometry, no mass, at rest, gas loads [-375, +2750, +13125, +625] N",
                      2 * TWO_PI, lambda t: eng_torque(r, l, 0.0, 0.0, four, t),
                      lambda t: eng_work(r, l, 0.0, 0.0, four, 0.0, t), [math.pi, TWO_PI, 3 * math.pi], 600.0)

    # F27: a punching pulse on a 3240 deg cycle
    E_hole = 0.5 * math.pi * 0.020 * 0.012 * 300e6 * 0.012
    span, fshare = 9 * TWO_PI, 0.06
    Tm, Tp = E_hole / span, E_hole / (fshare * span)
    pulse_end = fshare * span
    net27 = Polyline([(0.0, Tm), (0.0, Tm - Tp), (pulse_end, Tm - Tp), (pulse_end, Tm), (span, Tm)])
    xs27 = crossings_polyline(net27)
    kinds27 = kinds_of(net27.T, span, xs27)
    bps27 = breakpoints(span, [a for a, _ in net27.v], xs27)
    pts27 = [0.0] + [x for x in xs27 if x != 0.0]
    vals27 = [net27.W(t) for t in pts27]
    dE27 = max(vals27) - min(vals27)
    agree("fluctuation, pulse", "crossing energies / motor torque share (T_p - T_m) x pulse angle", dE27,
          (Tp - Tm) * pulse_end, dE27, 1e-12)
    emit("  D02-F27: motor a steady curve, load a rectangular pulse, cycle 3240 deg")
    L27 = {}
    line("cycle span", f"{span / DEG:.6f} deg = {full(span)} rad")
    L27["span"] = len(OUT)
    line("work per cycle of the engine curve (the motor)", Tm * span, "J")
    L27["W"] = len(OUT)
    line("mean torque", Tm, "N m")
    L27["mean"] = len(OUT)
    line("pulse torque of the load", Tp, "N m")
    line("pulse ends at", pulse_end / DEG, "deg")
    line("net work per cycle (engine less load)", 0.0 if abs(net27.W(span)) < 1e-9 else net27.W(span), "J")
    L27["Wnet"] = len(OUT)
    line("crossings (both at jumps)", deg3(xs27) + " deg")
    L27["xs"] = len(OUT)
    line("crossing kinds", ", ".join(kinds27))
    L27["kinds"] = len(OUT)
    L27["E"] = []
    for t, v in zip(pts27, vals27):
        emit(f"    E = {v:+.6f} J at {t / DEG:9.3f} deg")
        L27["E"].append(len(OUT))
    line("highest stored energy (first of equals)", f"{vals27[0]:+.6f} J at {pts27[0] / DEG:.3f} deg")
    L27["emax"] = len(OUT)
    line("lowest stored energy (first of equals)", f"{vals27[1]:+.6f} J at {pts27[1] / DEG:.3f} deg")
    L27["emin"] = len(OUT)
    line("fluctuation of energy", dE27, "J")
    L27["dE"] = len(OUT)
    line("coefficient of fluctuation of energy", dE27 / (Tm * span))
    L27["CE"] = len(OUT)
    line("breakpoints", deg3(bps27) + " deg")
    L27["bps"] = len(OUT)
    line("load torque read at the jump at 0 deg (the value after it)", Tp, "N m")
    line("status", "valid")
    L27["status"] = len(OUT)

    # refused inputs added in revision 0.3
    emit("  refused inputs added in revision 0.3:")
    newref = []
    for label, codes in (
            ("cycle angle 101 pi (above 100 pi)", ["D02.out-of-range"] if 101 * math.pi > SPAN_MAX else []),
            ("sum with a part of another cycle", validate_sum(TWO_PI, [("harmonic", TWO_PI), ("harmonic", 2 * TWO_PI)])),
            ("sum with a ledger of areas as a part", validate_sum(TWO_PI, [("areas", TWO_PI)])),
            ("sum of 13 parts", validate_sum(TWO_PI, [("harmonic", TWO_PI)] * 13)),
    ):
        line("  " + label, ("invalid-input: " + ", ".join(codes)) if codes else "valid")
        newref.append((codes, len(OUT)))

    # --------------------------------------------------------------- fixtures
    fx = []

    def add(fid, purpose, inputs, expected, status="valid", codes=None, **more):
        rec = {"id": fid, "purpose": purpose, "inputs": inputs, "status": status}
        if codes:
            rec["codes"] = codes
        rec.update(more)
        rec["expected"] = expected
        fx.append(rec)

    purpose = {"D02-F0": "Starter hand-check", "D02-F1": "The preset", "D02-F2": "A varying load",
               "D02-F3": "Straight lines; corners are nodes", "D02-F6": "Steady torque",
               "D02-F7": "A load the engine never reaches", "D02-F9": "A touch that is not a crossing",
               "D02-F10": "A 720 deg cycle", "D02-F11": "P002", "D02-F12": "P004", "D02-F13": "P006",
               "D02-F15": "Unbalanced with crossings (P010)", "D02-F16": "P101", "D02-F17": "P103",
               "D02-F18": "P104", "D02-F19": "P105", "D02-F21": "P107", "D02-F22": "Zero work (P108)",
               "D02-F23": "Balanced cycle with negative work", "D02-F26": "A sum of straight-line curves"}
    loads = {"D02-F2": {"kind": "curve", "curve": jv(H(1500.0, [(1, 0.0, 180.0)]))},
             "D02-F7": {"kind": "constant", "torqueNm": 1600.0},
             "D02-F15": {"kind": "constant", "torqueNm": 1300.0},
             "D02-F17": {"kind": "curve", "curve": jv(H(900.0, [(1, 0.0, 120.0)]))},
             "D02-F21": {"kind": "constant", "torqueNm": 1100.0}}
    engines = {"D02-F0": H(10.0, [(1, 0.0, 2.0)]), "D02-F1": H(1000.0, [(2, 0.0, 400.0), (4, -150.0, 0.0)]),
               "D02-F2": H(1500.0, [(3, 0.0, 450.0)]),
               "D02-F3": P([(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)]),
               "D02-F6": H(250.0, []), "D02-F7": H(1000.0, [(2, 0.0, 400.0), (4, -150.0, 0.0)]),
               "D02-F9": P([(0, 1000), (45, 1400), (90, 1000), (135, 1400), (180, 1000), (270, 600), (360, 1000)]),
               "D02-F10": P([(0, 0), (180, 1600), (360, 0), (540, -400), (720, 0)]),
               "D02-F11": P([(0, 200), (90, 1100), (180, 200), (270, -300), (360, 200)]),
               "D02-F12": H(800.0, [(1, 200.0, 0.0), (2, 0.0, 300.0)]),
               "D02-F13": H(600.0, [(1, 0.0, 250.0), (2, -100.0, 0.0)]),
               "D02-F15": H(1200.0, [(2, 0.0, 500.0)]), "D02-F16": H(450.0, [(1, 0.0, 180.0), (2, 90.0, 0.0)]),
               "D02-F17": H(900.0, [(2, 0.0, 240.0)]), "D02-F18": base,
               "D02-F19": H(1800.0, [(1, 0.0, 600.0), (2, 0.0, -200.0)]), "D02-F21": H(800.0, [(2, 0.0, 200.0)]),
               "D02-F22": H(0.0, [(1, 0.0, 300.0)]), "D02-F23": H(-300.0, [(2, 0.0, 200.0)])}
    for fid, _ in ids:
        R, kinds, bps, kl, bl, sl, diags = extra[fid]
        if fid == "D02-F26":
            curve = {"kind": "sum", "cycleSpanRad": TWO_PI,
                     "parts": [{"curve": jv(base), "delayRad": 0.0}, {"curve": jv(base), "delayRad": math.pi}]}
        else:
            curve = jv(engines[fid])
        add(fid, purpose[fid], {"curve": curve, "load": loads.get(fid, {"kind": "mean"})},
            expected_of(R, R["L"], sl, kinds, bps, kl, bl, diags))

    # F1b: the preset's terms varied (Experiment)
    for n_, (s2_, c4_) in enumerate(((200, -150), (600, -150), (400, 0), (400, -300)), 1):
        R = K[f"whatif {s2_} {c4_}"]
        ln = R["row"]
        h = H(1000.0, [(2, 0.0, float(s2_))] + ([(4, float(c4_), 0.0)] if c4_ else []))
        add(f"D02-F1b-{n_}", "Preset terms varied", {"curve": jv(h), "load": {"kind": "mean"}},
            {"workPerCycleJ": val(R["W"], "J", ln, R["W"]),
             "fluctuationOfEnergyJ": val(R["dE"], "J", ln, R["dE"]),
             "coefficientOfFluctuationOfEnergy": val(R["CE"], "1", ln, 1.0, atol=1e-12),
             "energyMaxAngleRad": val(R["emax"][0], "rad", ln, 1.0, atol=1e-9),
             "energyMinAngleRad": val(R["emin"][0], "rad", ln, 1.0, atol=1e-9)}, fixtureOf="D02-F1b")

    # Ledgers
    for fid, key in (("D02-F4", "ledger F4"), ("D02-F4x", "ledger F4x"), ("D02-F14", "ledger D02-F14"),
                     ("D02-F20", "ledger D02-F20")):
        G = K[key]
        L = G["L"]
        inputs = {"curve": {"kind": "areas", "signedAreasMm2": G["areas"], "torqueScaleNmPerMm": G["kT"],
                            "angleScaleRadPerMm": G["deg"] * DEG}}
        exp = {"runningTotalsMm2": val(G["totals"], "mm2", L["totals"], 1.0, atol=1e-9)}
        if not G["ok"]:
            add(fid, "A ledger that does not close", inputs,
                {"runningTotalsMm2": exp["runningTotalsMm2"]}, "invalid-input", ["D02.areas-do-not-close"],
                line=f"d02:L{L['status']}")
            continue
        exp.update({"joulesPerMm2": val(G["J"], "J", L["J"], G["J"]),
                    "fluctuationMm2": val(G["mm2"], "mm2", L["dE"], G["mm2"]),
                    "fluctuationOfEnergyJ": val(G["mm2"] * G["J"], "J", L["dE"], G["mm2"] * G["J"]),
                    "highestAfterArea": txt(G["totals"].index(max(G["totals"])), L["after"]),
                    "lowestAfterArea": txt(G["totals"].index(min(G["totals"])), L["after"]),
                    "workPerCycleJ": none_of("unsupported", L["after"]),
                    "meanTorqueNm": none_of("unsupported", L["after"]),
                    "coefficientOfFluctuationOfEnergy": none_of("unsupported", L["after"])})
        add(fid, "A ledger of areas", inputs, exp)

    # Engine curves and their sums
    for fid, R, curve, why in (
            ("D02-F5", R5, {"kind": "engine", "engine": rig({"kind": "per-half-turn", "towardShaftN": both})},
             "Engine curve of D01, one turn"),
            ("D02-F8", R8, {"kind": "engine", "engine": rig({"kind": "force", "towardShaftN": 0.0})},
             "Zero work: the inertia torque alone"),
            ("D02-F24", R24, {"kind": "sum", "cycleSpanRad": TWO_PI, "parts": [
                {"curve": {"kind": "engine", "engine": rig({"kind": "per-half-turn", "towardShaftN": both})},
                 "delayRad": dl} for dl in (0.0, d)]}, "A sum of engine curves"),
            ("D02-F25", R25, {"kind": "engine", "engine": rig({"kind": "per-half-turn", "towardShaftN": four},
                                                              0.0, 0.0)}, "Engine curve over 720 deg")):
        L = R["L"]
        diags = []
        add(fid, why, {"curve": curve, "load": {"kind": "mean"}},
            expected_of(R, L, L["status"], R["kinds"], R["bps"], L["kinds"], L["bps"], diags),
            consumes="D01 (not yet built)")

    R27 = dict(span=span, W=Tm * span, mean=Tm, Wnet=0.0, xs=xs27, pts=pts27, vals=vals27,
               emax=(pts27[0], vals27[0]), emin=(pts27[1], vals27[1]), dE=dE27)
    add("D02-F27", "A long cycle with jumps (the press of D06)",
        {"curve": jv(Polyline([(0.0, Tm), (span, Tm)])),
         "load": {"kind": "curve", "curve": jv(Polyline([(0.0, 0.0), (0.0, Tp), (pulse_end, Tp), (pulse_end, 0.0),
                                                         (span, 0.0)]))}},
        expected_of(R27, L27, L27["status"], kinds27, bps27, L27["kinds"], L27["bps"], []))

    # Refused inputs
    old = K["refused"]
    two_pi = TWO_PI
    old_inputs = [
        {"kind": "polyline", "cycleSpanRad": 0.0, "vertices": [[0.0, 5.0], [0.0, 5.0]]},
        {"kind": "harmonic", "cycleSpanRad": 0.0, "meanTorqueNm": 10.0, "harmonics": [{"order": 1, "cosNm": 0.0, "sinNm": 2.0}]},
        {"kind": "polyline", "cycleSpanRad": two_pi, "vertices": [[0.0, 0.0], [2.0, 5.0], [1.0, 3.0], [two_pi, 0.0]]},
        {"kind": "polyline", "cycleSpanRad": two_pi, "vertices": [[0.0, 0.0], [300 * DEG, 0.0]]},
        {"kind": "polyline", "cycleSpanRad": two_pi, "vertices": [[0.0, 0.0], [math.pi, 5.0], [two_pi, 3.0]]},
        {"kind": "harmonic", "cycleSpanRad": two_pi, "meanTorqueNm": 10.0, "harmonics": [{"order": 1.5, "cosNm": 0.0, "sinNm": 2.0}]},
    ]
    for n_, (curve, (_, codes, ln)) in enumerate(zip(old_inputs, old), 1):
        add(f"D02-F10x-{n_}", "A refused input", {"curve": curve}, {}, "invalid-input", codes,
            line=f"d02:L{ln}", fixtureOf="D02-F10x")
    sine = {"kind": "harmonic", "cycleSpanRad": two_pi, "meanTorqueNm": 10.0, "harmonics": []}
    new_inputs = [
        {"kind": "harmonic", "cycleSpanRad": 101 * math.pi, "meanTorqueNm": 10.0, "harmonics": []},
        {"kind": "sum", "cycleSpanRad": two_pi, "parts": [
            {"curve": sine, "delayRad": 0.0}, {"curve": dict(sine, cycleSpanRad=2 * two_pi), "delayRad": 0.0}]},
        {"kind": "sum", "cycleSpanRad": two_pi, "parts": [
            {"curve": {"kind": "areas", "signedAreasMm2": [1.0, -1.0], "torqueScaleNmPerMm": 1.0,
                       "angleScaleRadPerMm": 1.0}, "delayRad": 0.0}]},
        {"kind": "sum", "cycleSpanRad": two_pi, "parts": [{"curve": sine, "delayRad": 0.0}] * 13},
    ]
    for n_, (curve, (codes, ln)) in enumerate(zip(new_inputs, newref), len(old_inputs) + 1):
        add(f"D02-F10x-{n_}", "A refused input", {"curve": curve}, {}, "invalid-input", codes,
            line=f"d02:L{ln}", fixtureOf="D02-F10x")

    fx.sort(key=lambda f: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", f["id"])])
    return {"topic": "D02", "title": "Turning moment and energy", "ssotRevision": "0.3",
            "status": "draft: Phase B, written on the owner's instruction of 24 December 2026; not a scope review, "
                      "source check or faculty approval",
            "generatedBy": "reference/d02_reference.py --fixtures (pure data; do not edit by hand)",
            "lineSource": "reference/d02_reference_output.txt; 'd02:Ln' is line n, the line that prints the value",
            "convention": "D-xy-ccw-v1; SI; angles in rad; engine torque counter-clockwise positive; load torque "
                          "positive when it opposes the turning",
            "toleranceRule": "a numeric value passes when |actual - expected| <= atol + rtol * scale (lists value by "
                             "value). Statuses, codes, kinds and area numbers are exact. Lines print degrees "
                             "where the data is in radians",
            "fixtures": fx}


def phase_b():
    """Section 14: values the lesson manuscript (draft/content.md) quotes. Appended last."""
    header("14. Values quoted by the lesson manuscript (Phase B)")

    def many(label, values, unit=""):
        line(label, ", ".join(f"{v:+.6f}" if v < 0 else f"{v:.6f}" for v in values), unit)

    emit("  angles and scales")
    line("one turn, two turns", f"{TWO_PI:.6f} rad, {2 * TWO_PI:.6f} rad")
    line("one degree; degrees in one radian", f"{DEG:.7f} rad; {1 / DEG:.3f}")
    many("30, 60 and 90 degrees in radians", [30 * DEG, 60 * DEG, 90 * DEG], "rad")
    line("the rig of D01", "crank 40 mm, rod 140 mm, reciprocating mass 0.8 kg, 100 rad/s")

    emit("  concept examples")
    line("C1 triangle 0 to 900 N m over 60 deg", 0.5 * 900 * 60 * DEG, "J")
    line("C1 100 N m over one turn; with degrees by mistake", f"{100 * TWO_PI:.3f} J; {100 * 360:d}")
    pre = H(1000.0, [(2, 0.0, 400.0), (4, -150.0, 0.0)])
    tS, vS = search_max(lambda t: -pre.T(t), 0.0, TWO_PI, 3600)
    line("C3 smallest torque and its distance below the mean", f"{-vS:.3f} N m at {tS / DEG:.3f} deg; {1000.0 + vS:.3f} N m below")
    line("C6 one mm2 at 400 N m/mm and 5 deg/mm; at 500 and 6", f"{400 * 5 * DEG:.6f} J; {500 * 6 * DEG:.6f} J")
    line("A003 mean torque of the rig with both strokes driving", 192.0 / TWO_PI, "N m")

    def pieces(verts):
        return [0.5 * (y0 + y1) * (a1 - a0) * DEG for (a0, y0), (a1, y1) in zip(verts, verts[1:])]

    def average(verts):
        return sum(y for _, y in verts[:]) / len(verts)

    def by_degrees(verts):
        return sum(0.5 * (y0 + y1) * (a1 - a0) for (a0, y0), (a1, y1) in zip(verts, verts[1:]))

    emit("  solved problems")
    v3 = [(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)]
    many("P001 pieces", pieces(v3), "J")
    line("P001 sum; with degrees by mistake", f"{sum(pieces(v3)):.3f} J; {by_degrees(v3):g}")
    v11 = [(0, 200), (90, 1100), (180, 200), (270, -300), (360, 200)]
    many("P002 pieces", pieces(v11), "J")
    line("P002 size of a piece below zero", -pieces(v11)[2], "J")
    line("P002 slip: degrees", by_degrees(v11), "")
    line("P002 slip: areas below zero added", sum(abs(x) for x in pieces(v11)), "J")
    line("P002 slip: average of the five listed torques", average(v11), "N m")
    line("P003 3x450-180; 4x450; their ratio",
         f"{3 * 450 - 180:d}; {4 * 450:d}; {(3 * 450 - 180) / (4 * 450):.2f}")
    a = math.asin(1.0 / 3.0) / DEG
    line("P004 slips: sine taken as +1/3; the other crossing", f"{a:.3f} deg; {360 - a:.3f} deg")
    line("P004 fluctuation", 500.0 + 100.0 / 3.0, "J")
    s5 = (-400 + math.sqrt(400 ** 2 + 4 * 300 * 150)) / 600
    line("P005 s = sin 2 theta", f"{s5:.6f}; 2 theta = {math.asin(s5) / DEG:.3f}, {180 - math.asin(s5) / DEG:.3f} deg")
    line("P005 coefficient of sin 4 theta in E", 150.0 / 4.0, "J")
    s6 = (-250 + math.sqrt(250 ** 2 + 4 * 200 * 100)) / 400
    t6 = math.asin(s6)
    line("P006 s = sin theta", f"{s6:.6f}; theta = {t6 / DEG:.3f}, {180 - t6 / DEG:.3f} deg")
    E6 = [250 * (1 - math.cos(t)) - 50 * math.sin(2 * t) for t in (t6, math.pi - t6)]
    many("P006 E at the two crossings", E6, "J")
    line("P006 slip: fluctuation over the mean torque", (E6[1] - E6[0]) / 600.0)
    J14 = 250 * 4 * DEG
    line("P008 slip: highest total only", 330 * J14, "J")
    line("P008 slip: scale left in degrees", 410 * 250 * 4, "")
    line("P008 slip: sum of the positive areas", f"{180 + 410 + 90} mm2 = {(180 + 410 + 90) * J14:.3f} J")
    line("P009 load work per turn", 1600 * TWO_PI, "J")
    line("P010 slips: sign lost; work of the engine alone", f"{100 * TWO_PI:.3f} J; {1200 * TWO_PI:.3f} J")

    emit("  assessment items")
    line("P101 slips: degrees; divided by pi", f"{450 * 360} J; {450 * TWO_PI / math.pi:.0f} N m")
    v10 = [(0, 0), (180, 1600), (360, 0), (540, -400), (720, 0)]
    two = [0.5 * 1600 * TWO_PI, 0.5 * -400 * TWO_PI]
    many("P102 triangles", two, "J")
    line("P102 slips: by one turn; average of torques",
         f"{sum(two) / TWO_PI:.0f} N m; {average(v10):.0f} N m")
    v18 = [(0, 300), (90, 900), (180, 300), (270, 0), (360, 300)]
    mean18 = sum(pieces(v18)) / TWO_PI
    line("P104 work per turn; mean torque", f"{sum(pieces(v18)):.3f} J; {mean18:.3f} N m")
    line("P104 net torque at the corners", ", ".join(f"{y - mean18:+.0f}" for _, y in v18) + " N m")
    net18 = P([(d, y - mean18) for d, y in v18])
    e_low, e_high = net18.W(11.25 * DEG), net18.W(168.75 * DEG)
    line("P104 lowest and highest stored energy; difference", f"{e_low:+.3f} J; {e_high:+.3f} J; {e_high - e_low:.3f} J")
    line("P105 work per turn; slip over the mean", f"{1800 * TWO_PI:.3f} J; {1200 / 1800:.6f}")
    line("P105 slip: angle in degrees", 1200 / DEG, "J")
    line("P106 slips: degrees; one area", f"{380 * 500 * 6} J; {310 * 500 * 6 * DEG:.3f} J")
    line("P107 largest engine torque", 800 + 200, "N m")
    line("C3 largest torque less the mean", 1550 - 1000, "N m")
    line("C6 quick check: 500 x 6 with degrees by mistake", 500 * 6, "J")


def sig4(v):
    """v to four significant figures, written without an exponent."""
    if v == 0:
        return "0"
    places = 3 - int(math.floor(math.log10(abs(float(f"{v:.4g}")))))
    return f"{round(v, places):.{max(places, 0)}f}"


def audit_repair(FX, K):
    """Section 15: values of the repaired manuscript, the case F28 and status lines. Appended last."""
    header("15. Audit repair of revision 0.3: values of the repaired lesson, the case D02-F28, status lines")
    fx = FX["fixtures"]
    byid = {f["id"]: f for f in fx}

    emit("  angles and scales")
    line("one turn, two turns, one degree, to five figures", f"{TWO_PI:.4f} rad, {2 * TWO_PI:.3f} rad, {DEG:.7f} rad")
    line("one mm2: 400 x 5 deg; 500 x 6 deg; 250 x 4 deg", f"{400 * 5 * DEG:.3f} J; {500 * 6 * DEG:.3f} J; {250 * 4 * DEG:.3f} J")

    emit("  concept examples")
    W2 = 200.0 * 2 * TWO_PI
    agree("work, C2 second curve", "product / Simpson", W2, simpson(lambda t: 200.0, 0.0, 2 * TWO_PI, 4), W2, 1e-12)
    line("C2 second curve: work over two turns; mean", f"{W2:.3f} J; {W2 / (2 * TWO_PI):.1f} N m")
    line("C2 second curve: divided by one turn by mistake", W2 / TWO_PI, "N m")
    Wq = 160.0 * 2 * TWO_PI
    line("C2 quick check: work; mean; one turn; four turns", f"{Wq:.3f} J; {Wq / (2 * TWO_PI):.1f}; {Wq / TWO_PI:.1f}; {Wq / (4 * TWO_PI):.1f} N m")
    xa = 80.0 * 100.0 / (100.0 + 300.0)
    ramp = P([(0, -100.0), (80, 300.0)])
    agree("crossing, C4 rule", "gap ratio / bisection", xa, bisect(ramp.T, 0.0, 80 * DEG) / DEG, 80.0, 1e-12)
    line("C4 crossing rule: -100 to +300 N m over 80 deg", xa, "deg")
    line("C5 quick check: +350 and -50 J; fluctuation; signs added", f"{350 - (-50)} J; {350 + (-50)} J")
    j3 = 200 * 3 * DEG
    agree("joules per mm2, C6 quick check", "DEG / math.radians", j3, 200 * math.radians(3.0), j3, 1e-14)
    line("C6 quick check: 200 N m, 3 deg; degrees by mistake", f"{j3:.6f} J; {200 * 3}")
    run_case("C7 example: T = 140 sin 2theta with no load", H(0.0, [(2, 0.0, 140.0)]), H(0.0, []), "harmonic",
             grids=(3600,))

    emit("  solved problems")
    line("P001 sum of the pieces to five figures", 471.24 + 1021.02 + 104.72 - 157.08 - 314.16 - 26.18, "J")
    up, down = 90.0 * 100 / 900, 90.0 + 90.0 * 800 / 900
    f11 = next(v for k, v in K.items() if k.startswith("D02-F11"))
    for a, b in zip((up, down), f11["xs"]):
        agree("crossing, P002", "gap ratio / linear solve", a, b / DEG, 360.0, 1e-12)
    line("P002 crossings of the mean line: up; down", f"{up:.3f} deg; {down:.3f} deg")
    raw = crossings_polyline(P([(0, 200), (90, 1100), (180, 200), (270, -300), (360, 200)]))
    agree("torque zero, P002 slips", "gap ratio / linear solve", 180 + 90 * 200 / 500, raw[0] / DEG, 360.0, 1e-12)
    line("P002 slips: the torque falls and rises through zero", f"{raw[0] / DEG:.3f} deg; {raw[1] / DEG:.3f} deg")

    emit("  the practice case D02-F28 (P011): a cycle of two turns")
    verts = [(0, 100), (180, 1300), (360, 100), (540, -500), (720, 100)]
    R = run_case("D02-F28: P011 practice O1, two turns: (0,100) (180,1300) (360,100) (540,-500) (720,100)",
                 P(verts), None, "polyline", grids=(3600,))
    pcs = [0.5 * (y0 + y1) * (a1 - a0) * DEG for (a0, y0), (a1, y1) in zip(verts, verts[1:])]
    agree("work, P011", "segments / corner sum", R["W"], sum(pcs), R["W"], 1e-12)
    line("P011 pieces", ", ".join(f"{v:.3f}" for v in pcs), "J")
    line("P011 slips: by one turn; average of the five torques",
         f"{R['W'] / TWO_PI:.1f} N m; {sum(y for _, y in verts) / len(verts):.1f} N m")
    xs, span = R["xs"], R["span"]
    kinds = kinds_of(R["net"].T, span, xs)
    bps = breakpoints(span, [a for a, _ in R["net"].v], xs)
    line("crossing kinds", ", ".join(kinds))
    kl = len(OUT)
    line("breakpoints", deg3(bps) + " deg")
    bl = len(OUT)
    line("status", "valid")
    sl = len(OUT)

    emit("  assessment items")
    v18 = [(0, 300), (90, 900), (180, 300), (270, 0), (360, 300)]
    pc18 = [0.5 * (y0 + y1) * (a1 - a0) * DEG for (a0, y0), (a1, y1) in zip(v18, v18[1:])]
    agree("pieces, P104", "corner sum / segments", sum(pc18), P(v18).W(TWO_PI), sum(pc18), 1e-12)
    line("P104 pieces", ", ".join(f"{v:.3f}" for v in pc18), "J")
    tri = 0.5 * 525 * (168.75 - 90) * DEG
    line("P104 11.25 deg and 78.75 deg in radians", f"{11.25 * DEG:.5f} rad; {78.75 * DEG:.5f} rad")
    line("P104 one triangle, 525 N m over 78.75 deg", tri, "J")
    R107 = run_case("P107 balanced swing", H(800.0, [(2, 0.0, 200.0)]), None, "harmonic", grids=(3600,), quiet=True)
    line("P107 choice (a): swing if the load were the mean", R107["dE"], "J")

    emit("  values printed to four significant figures")
    for label, v in (("P001 work", 1099.557429), ("P002 work", 1884.955592), ("P002 slip, areas added", 2199.114858),
                     ("P006 work per turn", 600 * TWO_PI), ("P007, A003 fluctuation", 490 * 400 * 5 * DEG),
                     ("P008 fluctuation", 410 * 250 * 4 * DEG), ("P008 slip, highest only", 330 * 250 * 4 * DEG),
                     ("P008 slip, positive areas", 680 * 250 * 4 * DEG), ("P009 load work", 1600 * TWO_PI),
                     ("P009 net", (1000 - 1600) * TWO_PI), ("P010 slip, engine alone", 1200 * TWO_PI),
                     ("P101 work", 450 * TWO_PI), ("P101 slip, half turn", 450 * math.pi + 360),
                     ("P105 work per turn", 1800 * TWO_PI), ("P105 slip, degrees", 1200 / DEG),
                     ("P106 fluctuation", 380 * 500 * 6 * DEG), ("P106 slip, one area", 310 * 500 * 6 * DEG),
                     ("P107 net", (800 - 1100) * TWO_PI), ("P102 first triangle", 0.5 * 1600 * TWO_PI),
                     ("P102 second triangle", 0.5 * -400 * TWO_PI), ("P011 work", R["W"])):
        line(f"  {label}", sig4(v))

    emit("  statuses of the ledger fixtures")
    for fid in ("D02-F4", "D02-F14", "D02-F20"):
        line(f"{fid}: work, mean torque, coefficient", "unsupported (no mean torque or cycle angle)")
        ln = len(OUT)
        for key in ("workPerCycleJ", "meanTorqueNm", "coefficientOfFluctuationOfEnergy"):
            byid[fid]["expected"][key]["line"] = f"d02:L{ln}"
    line("P003 sum of the two energies taken to five figures", 218.48 + 278.48, "J")

    emit("  new data for item P102, the case D02-F29: a cycle of two turns")
    v29 = [(0, 0), (180, 2200), (360, 0), (540, -480), (720, 0)]
    R29 = run_case("D02-F29: P102 O1, two turns: (0,0) (180,2200) (360,0) (540,-480) (720,0)",
                   P(v29), None, "polyline", grids=(3600,))
    tri29 = [0.5 * 2200 * TWO_PI, 0.5 * -480 * TWO_PI]
    agree("work, P102", "segments / two triangles", R29["W"], sum(tri29), R29["W"], 1e-12)
    agree("mean torque, P102", "work / cycle angle / (a - b) / 4", R29["mean"], (2200 - 480) / 4.0, 430.0, 1e-12)
    line("P102 triangles", ", ".join(f"{v:.3f}" for v in tri29), "J")
    line("P102 slips: by one turn; average of the five torques",
         f"{R29['W'] / TWO_PI:.1f} N m; {sum(y for _, y in v29) / len(v29):.1f} N m")
    line("P102 to four figures: triangles; work", f"{sig4(tri29[0])}, {sig4(tri29[1])}; {sig4(R29['W'])} J")
    kinds29 = kinds_of(R29["net"].T, R29["span"], R29["xs"])
    bps29 = breakpoints(R29["span"], [a for a, _ in R29["net"].v], R29["xs"])
    line("crossing kinds", ", ".join(kinds29))
    kl29 = len(OUT)
    line("breakpoints", deg3(bps29) + " deg")
    bl29 = len(OUT)
    line("status", "valid")
    sl29 = len(OUT)
    line("P102 torques at the corners 180 and 540 deg", "2200 N m and -480 N m")
    fx.append({"id": "D02-F29", "purpose": "P102", "inputs": {"curve": jv(P(v29)), "load": {"kind": "mean"}},
               "status": "valid",
               "expected": expected_of(R29, R29["L"], sl29, kinds29, bps29, kl29, bl29, [])})

    fx.append({"id": "D02-F28", "purpose": "A second two-turn cycle (P011)",
               "inputs": {"curve": jv(P(verts)), "load": {"kind": "mean"}}, "status": "valid",
               "expected": expected_of(R, R["L"], sl, kinds, bps, kl, bl, [])})

    # exact values are stored exactly: rounding noise to zero, the F27 pulse torques to whole numbers
    def clean(node):
        if isinstance(node, dict):
            if "value" in node and "tolerance" in node:
                scale = node["tolerance"]["scale"] or 1.0
                tiny = lambda v: 0.0 if abs(v) <= 1e-12 * scale else v
                v = node["value"]
                node["value"] = [tiny(x) for x in v] if isinstance(v, list) else tiny(v)
                return
            for child in node.values():
                clean(child)
        elif isinstance(node, list):
            for child in node:
                clean(child)

    def whole(node):
        if isinstance(node, float):
            return float(round(node)) if abs(node) > 1 and abs(node - round(node)) < 1e-9 else node
        if isinstance(node, list):
            return [whole(x) for x in node]
        if isinstance(node, dict):
            return {k: whole(v) for k, v in node.items()}
        return node

    for f in fx:
        clean(f["expected"])
        for key in ("highestAfterArea", "lowestAfterArea"):
            if key in f["expected"]:
                f["expected"][key]["unit"] = "1"
        if "joulesPerMm2" in f["expected"]:
            f["expected"]["joulesPerMm2"]["unit"] = "J/mm2"
    byid["D02-F27"]["inputs"] = whole(byid["D02-F27"]["inputs"])
    fx.sort(key=lambda f: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", f["id"])])


def written_values(FX):
    """Section 16 (runtime wave 2): slip answers and quoted values of the written sections that no fixture
    holds. Each is worked out here without the application model and stored in the "written" block of
    draft/fixtures.json. Appended at the end so that no earlier line moves."""
    header("16. Runtime wave 2: numbers of the written sections that no fixture holds")
    written = {}

    def put(key, value, unit=""):
        line(f"  {key}", value, unit)
        written[key] = {"value": value, "unit": unit, "line": f"d02:L{len(OUT)}"}

    def T1(t):
        return 1000.0 + 400.0 * math.sin(2 * t) - 150.0 * math.cos(4 * t)

    def pieces(verts):
        return [0.5 * (y0 + y1) * (a1 - a0) * DEG for (a0, y0), (a1, y1) in zip(verts, verts[1:])]

    def mean_of(verts):
        return sum(y for _, y in verts) / len(verts)

    t_hi, v_hi = search_max(T1, 0.0, math.pi / 2, 900)
    t_lo, v_lo = search_max(lambda t: -T1(t), 0.0, TWO_PI, 3600)
    put("f1TorqueMax", v_hi, "N m")
    put("f1TorqueMaxDeg", float(round(t_hi / DEG, 4)), "deg")
    put("f1TorqueMin", -v_lo, "N m")
    put("f1TorqueMinDeg", t_lo / DEG % 180.0, "deg")
    put("f1AboveMean", v_hi - 1000.0, "N m")
    put("f1BelowMean", 1000.0 + v_lo, "N m")
    put("rad30", 30 * DEG, "rad")
    put("rad60", 60 * DEG, "rad")
    put("rad90", 90 * DEG, "rad")
    put("c1Triangle", 0.5 * 900 * 60 * DEG, "J")
    put("c1QuickWork", 100 * TWO_PI, "J")
    put("c1QuickDegrees", 100.0 * 360.0)
    put("c2SecondWork", 200.0 * 2 * TWO_PI, "J")
    put("c2SecondMean", 200.0, "N m")
    put("c2SecondOneTurn", 200.0 * 2 * TWO_PI / TWO_PI, "N m")
    put("fourPi", 2 * TWO_PI, "rad")
    put("c2QuickWork", 160.0 * 2 * TWO_PI, "J")
    put("c2QuickMean", 160.0, "N m")
    put("c2QuickOneTurn", 160.0 * 2 * TWO_PI / TWO_PI, "N m")
    put("c2QuickFourTurns", 160.0 * 2 * TWO_PI / (4 * TWO_PI), "N m")
    put("c4Crossing", 80.0 * 100.0 / (100.0 + 300.0), "deg")
    put("c4TouchEnergy", P([(0, 0.0), (45, 400.0), (90, 0.0)]).W(math.pi / 2), "J")
    put("c5QuickSigns", 350.0 + (-50.0), "J")
    put("c5QuickSwing", 350.0 - (-50.0), "J")
    put("c6Degrees", 490.0 * 400.0 * 5.0)
    put("degreesPerRadian", 1.0 / DEG)
    put("c6Quick", 200.0 * 3.0 * DEG, "J")
    put("c6QuickDegrees", 200.0 * 3.0)
    put("c7NoLoadSwing", simpson(lambda t: 140.0 * math.sin(2 * t), 0.0, math.pi / 2, 1800), "J")
    put("a001TorqueAt0", T1(0.0), "N m")
    put("a001EnergyAt45", simpson(lambda t: T1(t) - 1000.0, 0.0, math.pi / 4, 3600), "J")

    v3 = [(0, 0), (60, 900), (150, 400), (180, 0), (240, -300), (330, -100), (360, 0)]
    for i, value in enumerate(pieces(v3), 1):
        put(f"p001Piece{i}", value, "J")
    put("p001Degrees", sum(0.5 * (y0 + y1) * (a1 - a0) for (a0, y0), (a1, y1) in zip(v3, v3[1:])))
    v11 = [(0, 200), (90, 1100), (180, 200), (270, -300), (360, 200)]
    put("p002PieceUp", pieces(v11)[0], "J")
    put("p002PieceDown", pieces(v11)[2], "J")
    put("p002SlipDegrees", sum(pieces(v11)) / DEG)
    put("p002SlipAreasAdded", sum(abs(x) for x in pieces(v11)), "J")
    put("p002SlipAverage", mean_of(v11), "N m")
    put("p002SlipZeroDown", 180.0 + 90.0 * 200.0 / 500.0, "deg")
    put("p002SlipZeroUp", 270.0 + 90.0 * 300.0 / 500.0, "deg")
    v28 = [(0, 100), (180, 1300), (360, 100), (540, -500), (720, 100)]
    put("p011PieceUp", pieces(v28)[0], "J")
    put("p011PieceDown", pieces(v28)[2], "J")
    put("p011SlipOneTurn", sum(pieces(v28)) / TWO_PI, "N m")
    put("p011SlipAverage", mean_of(v28), "N m")
    put("p004SlipSine", math.asin(1.0 / 3.0) / DEG, "deg")
    s5 = (-400.0 + math.sqrt(400.0 ** 2 + 4 * 300.0 * 150.0)) / 600.0
    put("p005Sine", s5)
    put("p005TwoThetaA", math.asin(s5) / DEG, "deg")
    put("p005TwoThetaB", 180.0 - math.asin(s5) / DEG, "deg")
    put("p006Sine", (-250.0 + math.sqrt(250.0 ** 2 + 4 * 200.0 * 100.0)) / 400.0)
    put("p006SlipSineAlone", simpson(lambda t: 250.0 * math.sin(t), 0.0, math.pi, 3600), "J")
    dE6 = byid(FX, "D02-F13", "fluctuationOfEnergyJ")
    put("p006SlipOverMean", dE6 / 600.0)
    j8 = 250.0 * 4.0 * DEG
    put("p008SlipDegrees", 410.0 * 250.0 * 4.0)
    put("p008SlipHighestOnly", 330.0 * j8, "J")
    put("p008SlipPositiveAreas", (180.0 + 410.0 + 90.0) * j8, "J")
    put("p009LoadWork", 1600.0 * TWO_PI, "J")
    put("p009Excess", 1600.0 - 1000.0, "N m")
    put("p101SlipHalfTurn", simpson(lambda t: 450.0 + 180.0 * math.sin(t) + 90.0 * math.cos(2 * t), 0.0, math.pi, 3600), "J")
    put("p101SlipDegrees", 450.0 * 360.0)
    put("p101SlipOverPi", 450.0 * TWO_PI / math.pi, "N m")
    v29 = [(0, 0), (180, 2200), (360, 0), (540, -480), (720, 0)]
    put("p102TriangleUp", 0.5 * 2200.0 * TWO_PI, "J")
    put("p102TriangleDown", 0.5 * -480.0 * TWO_PI, "J")
    put("p102SlipOneTurn", sum(pieces(v29)) / TWO_PI, "N m")
    put("p102SlipAverage", mean_of(v29), "N m")
    put("p103TorqueMaxDeg", float(round(search_max(lambda t: 900.0 + 240.0 * math.sin(2 * t), 0.0, math.pi / 2, 900)[0] / DEG, 4)), "deg")
    v18 = [(0, 300), (90, 900), (180, 300), (270, 0), (360, 300)]
    put("p104PieceUp", pieces(v18)[0], "J")
    put("p104PieceDown", pieces(v18)[2], "J")
    mean18 = sum(pieces(v18)) / TWO_PI
    put("p104NetAtStart", v18[0][1] - mean18, "N m")
    put("p104NetAtPeak", v18[1][1] - mean18, "N m")
    put("p104NetAtBottom", v18[3][1] - mean18, "N m")
    put("p104TriangleWidth", 78.75 * DEG, "rad")
    put("p104Triangle", 0.5 * (900.0 - mean18) * 78.75 * DEG, "J")
    put("p105SlipDegrees", 1200.0 / DEG)
    put("p105SlipHalfTurn", 600.0)
    put("p105SlipOverMean", 1200.0 / 1800.0)
    put("p106SlipDegrees", 380.0 * 500.0 * 6.0)
    put("p106SlipOneArea", 310.0 * 500.0 * 6.0 * DEG, "J")
    put("p107MaxTorque", search_max(lambda t: 800.0 + 200.0 * math.sin(2 * t), 0.0, math.pi / 2, 900)[1], "N m")
    FX["written"] = written


def byid(FX, fid, key):
    return next(f for f in FX["fixtures"] if f["id"] == fid)["expected"][key]["value"]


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
    line("stored energy at the largest torque", R1["netW"](math.pi / 4 if abs(tT - math.pi / 4) < 1e-6 else tT), "J")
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
        KEPT[f"whatif {s2} {c4}"] = dict(R, row=len(OUT))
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
        L = {"totals": len(OUT) }
        line("closes to", f"{close:+g} mm2 (accepted within 0.5 mm2 per area: {'yes' if ok else 'no'})")
        L["close"] = len(OUT)
        keep = dict(areas=areas, kT=nm_per_mm, deg=deg_per_mm, totals=totals, L=L, ok=ok)
        KEPT["ledger " + label.split(":")[0].split(",")[0]] = keep
        if not ok:
            line("status", "invalid-input: D02.areas-do-not-close")
            L["status"] = len(OUT)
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
        L["J"] = len(OUT)
        line("fluctuation", f"{fl_a:g} mm2 = {fl_a * J_per_mm2:.6f} J")
        L["dE"] = len(OUT)
        line("highest after area / lowest after area", f"{totals.index(max(totals))} / {totals.index(min(totals))} "
             f"(of {len(areas)}; the start is after area 0)")
        L["after"] = len(OUT)
        keep.update(J=J_per_mm2, mm2=fl_a)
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
    L5 = {}
    line("work per turn", WA, "J")
    L5["W"] = len(OUT)
    line("4 r F", 4 * r * F, "J")
    line("mean torque", mean5, "N m")
    L5["mean"] = len(OUT)
    line("crossings", degs(xs5) + " deg")
    L5["xs"] = len(OUT)
    line("highest stored energy", f"{emax5:+.6f} J at {pts[vals.index(emax5)] / DEG:.4f} deg")
    L5["emax"] = len(OUT)
    line("lowest stored energy", f"{emin5:+.6f} J at {pts[vals.index(emin5)] / DEG:.4f} deg")
    L5["emin"] = len(OUT)
    line("fluctuation of energy", emax5 - emin5, "J")
    L5["dE"] = len(OUT)
    line("coefficient of fluctuation of energy", (emax5 - emin5) / WA)
    L5["CE"] = len(OUT)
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
    R6["L"]["diag"] = len(OUT)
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
    L8 = {}
    line("F8: work per turn of the inertia torque alone", E8(TWO_PI) if abs(E8(TWO_PI)) > 1e-12 else 0.0, "J")
    L8["W"] = len(OUT)
    line("F8: fluctuation", e8x - e8n, "J")
    L8["dE"] = len(OUT)
    line("F8: v_max", vmax, "m/s")
    line("F8: coefficient", "not defined (zero work): singular")
    L8["CE"] = len(OUT)
    cite(228, "6.925490", e8x - e8n, ".6f")
    cite(228, "4.16098", vmax, ".5f")

    # ---------------------------------------------------------------- new states
    header("8. New cases: a touch that is not a crossing, crossings at vertices, a 720 deg cycle, refused inputs")
    pl9 = P([(0, 1000), (45, 1400), (90, 1000), (135, 1400), (180, 1000), (270, 600), (360, 1000)])
    R9 = run_case("F9: polyline that touches the mean at 90 deg", pl9, None, "polyline", grids=(3600,))
    line("touches (not crossings)", degs(touches_polyline(R9["net"])) + " deg")
    line("stored energy at the touch, 90 deg", R9["netW"](90 * DEG), "J")
    pl10 = P([(0, 0), (180, 1600), (360, 0), (540, -400), (720, 0)])
    R10 = run_case("F10: a 720 deg cycle", pl10, None, "polyline", grids=(3600,))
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
        KEPT.setdefault("refused", []).append((label, codes, len(OUT)))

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
    FX = revision_03(KEPT, L5, L8)
    phase_b()
    audit_repair(FX, KEPT)
    written_values(FX)
    emit("END")
    return FX


if __name__ == "__main__":
    FX = main()
    text = "\n".join(OUT) + "\n"
    if "--check" in sys.argv:
        with open(OUTFILE, encoding="utf-8") as fh:
            ok = fh.read() == text
        print("output file identical" if ok else "output file DIFFERS")
        sys.exit(0 if ok and not FAILS else 1)
    sys.stdout.write(text)
    if "--fixtures" in sys.argv:
        with open(FIXFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(json.dumps(FX, indent=2, ensure_ascii=False) + "\n")
    if "--write" in sys.argv:
        with open(OUTFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
    sys.exit(1 if FAILS else 0)
