#!/usr/bin/env python3
"""D05 Four-stroke idealised torque: independent reference numbers.

DRAFT. Written for the topic specification topics/D05-four-stroke-idealized-torque/SSOT.md
(revision 0.2). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts (chapters/CH06-dynamics/reference/) or from any
other topic's script (D01's and D02's included); it reads one chapter output file only
to check that the values the specification cites from it print the same digits here.

Run:   py -3.11 -B d05_reference.py            (prints the report)
       py -3.11 -B d05_reference.py --write    (also writes d05_reference_output.txt)
       py -3.11 -B d05_reference.py --check    (fails unless the file on disk is identical)

Sign convention (D-xy-ccw-v1 of the chapter plan): crank angle theta counter-clockwise
from the extended stop (piston farthest from the shaft); the four-stroke cycle runs over
theta from 0 to 4 pi and starts with suction (FD-10): suction 0 to pi, compression pi to
2 pi, expansion 2 pi to 3 pi, exhaust 3 pi to 4 pi. The work of a stroke is the work done
ON THE CRANK during that stroke (positive when the gas drives the shaft). Gas load F_L is
positive toward the shaft. Torque on the crank is counter-clockwise positive. Stored energy
E(theta) = integral from 0 to theta of (T - T_mean) d theta, in joules, theta in radians.

Routes, written separately here:
  A  closed forms: the sum of the stroke works, peak = 2 W / pi of a mid-stroke triangle,
     mean = W / 4 pi, power = W x (N / 2) / 60, crossings of a triangle with the mean line
     by similar triangles, the fluctuation W_e (1 - T_mean / T_peak)^2, the steady gas load
     of a stroke F = W / (2 r) with the sign of the piston's travel, the energy of the crank
     shape as F x piston travel;
  B  exact piecewise integration of the straight-line curve (each segment's quadratic, the
     stationary points inside segments), the torque of the crank shape from the angle form
     of the forces (F sin(theta + phi) r / cos phi), the peak from a golden-section search,
     power as T_mean x omega;
  C  Simpson's rule on 7200 cells aligned with the stroke ends, and the zero of the piston
     acceleration ratio found by bisection, as evidence only.
"""

import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d05_reference_output.txt")
CHAPTER_OUT = os.path.normpath(os.path.join(
    HERE, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_reference_output.txt"))
PI = math.pi
TWO_PI = 2.0 * PI
CYCLE = 4.0 * PI
DEG = PI / 180.0
RPM = PI / 30.0
STROKES = ("suction", "compression", "expansion", "exhaust")
# sign of the piston's travel toward the shaft in each stroke (+1 toward, -1 away)
TOWARD = (+1.0, -1.0, +1.0, -1.0)
SPEED_MAX_RAD_S = 1000.0
WORK_LIMIT_J = 1.0e6

OUT, WORST, CITES, FAILS = [], {}, [], []
CH = None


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
    emit(f"  {label:<70}{text}{(' ' + unit) if unit else ''}")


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


def cite(ln, printed, value, fmt):
    """Record that chapter output line ln prints `printed`, and that this script prints the same."""
    global CH
    if CH is None:
        with open(CHAPTER_OUT, encoding="utf-8") as fh:
            CH = fh.read().splitlines()
    text = CH[ln - 1] if 0 < ln <= len(CH) else ""
    found = re.search(r"(?<![\d.])" + re.escape(printed) + r"(?![\d])", text) is not None
    ours = format(value, fmt)
    if ours.startswith("-") and float(ours) == 0.0:
        ours = ours[1:]
    CITES.append((ln, printed, ours, found and ours == printed, found))


# ------------------------------------------------------------------------------------------
# Small numerical tools, written for this script
# ------------------------------------------------------------------------------------------

def bisect(f, lo, hi, iters=200):
    flo = f(lo)
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if fm == 0.0:
            return mid
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
        if hi - lo < 1e-15:
            break
    return 0.5 * (lo + hi)


def golden_max(f, lo, hi, iters=200):
    g = (math.sqrt(5.0) - 1.0) / 2.0
    a, b = lo, hi
    c, d = b - g * (b - a), a + g * (b - a)
    fc, fd = f(c), f(d)
    for _ in range(iters):
        if fc > fd:
            b, d, fd = d, c, fc
            c = b - g * (b - a)
            fc = f(c)
        else:
            a, c, fc = c, d, fd
            d = a + g * (b - a)
            fd = f(d)
        if b - a < 1e-13:
            break
    t = 0.5 * (a + b)
    return t, f(t)


def simpson_cumulative(f, span, n):
    """Values of the integral of f from 0 at the even nodes of n equal cells (n even)."""
    h = span / n
    vals = [0.0]
    acc = 0.0
    for k in range(0, n, 2):
        a = k * h
        acc += h / 3.0 * (f(a) + 4.0 * f(a + h) + f(a + 2 * h))
        vals.append(acc)
    return [(2 * i * h, v) for i, v in enumerate(vals)]


# ------------------------------------------------------------------------------------------
# Route A and B for the triangle shape
# ------------------------------------------------------------------------------------------

def triangle_vertices(works):
    """Each stroke a triangle on its half turn, apex at mid-stroke, area equal to the stroke work."""
    v = [(0.0, 0.0)]
    for k, w in enumerate(works):
        v.append(((k + 0.5) * PI, 2.0 * w / PI))
        v.append(((k + 1.0) * PI, 0.0))
    return v


def poly_T(verts, t):
    for (a, ya), (b, yb) in zip(verts, verts[1:]):
        if a <= t <= b and b > a:
            return ya + (yb - ya) * (t - a) / (b - a)
    return verts[-1][1]


def poly_route_B(verts, mean):
    """Exact energy of a straight-line curve against a steady load `mean`.
    Returns work, the list of (angle, E) at nodes and in-segment stationary points, and the extremes."""
    work = 0.0
    E = 0.0
    pts = [(verts[0][0], 0.0)]
    stationary = []
    for (a, ya), (b, yb) in zip(verts, verts[1:]):
        h = b - a
        y0, y1 = ya - mean, yb - mean
        work += 0.5 * (ya + yb) * h
        if (y0 > 0 > y1) or (y0 < 0 < y1):
            u = h * y0 / (y0 - y1)
            Eu = E + y0 * u + (y1 - y0) * u * u / (2.0 * h)
            stationary.append((a + u, Eu, "high" if y0 > 0 else "low"))
            pts.append((a + u, Eu))
        E += 0.5 * (y0 + y1) * h
        pts.append((b, E))
    emax = max(pts, key=lambda p: p[1])
    emin = min(pts, key=lambda p: p[1])
    return {"W": work, "end": E, "pts": pts, "stat": stationary, "emax": emax, "emin": emin,
            "dE": emax[1] - emin[1]}


def triangle_route_A(works):
    """Closed forms for the triangle cycle, valid when the mean is positive and the other three
    strokes never rise above it (their works not positive) and the mean is below the expansion peak."""
    W = sum(works)
    Tm = W / CYCLE
    Tp = 2.0 * works[2] / PI
    out = {"W": W, "Tm": Tm, "peaks": [2.0 * w / PI for w in works]}
    applies = Tm > 0 and Tp > Tm and all(works[k] <= 0 for k in (0, 1, 3))
    out["applies"] = applies
    if applies:
        frac = Tm / Tp
        out["low"] = 2 * PI + 0.5 * PI * frac
        out["high"] = 3 * PI - 0.5 * PI * frac
        out["dE"] = works[2] * (1.0 - frac) ** 2
    return out


def power_A(W, n_rpm):
    return W * (n_rpm / 2.0) / 60.0


def power_B(Tm, n_rpm):
    return Tm * n_rpm * RPM


def triangle_case(label, works, n_rpm, show=True):
    v = triangle_vertices(works)
    A = triangle_route_A(works)
    B = poly_route_B(v, A["Tm"])
    agree("net work per cycle", "sum of strokes / area of the curve", A["W"], B["W"], max(abs(A["W"]), 1.0), 1e-12)
    agree("cycle balance", "E(4 pi) / 0", B["end"], 0.0, max(abs(A["W"]), 1.0), 1e-12)
    P_a, P_b = power_A(A["W"], n_rpm), power_B(A["Tm"], n_rpm)
    agree("power", "W x N/120 / T_mean x omega", P_a, P_b, max(abs(P_a), 1.0), 1e-12)
    if A["applies"]:
        agree("fluctuation", "hand form / exact segments", A["dE"], B["dE"], A["dE"], 1e-12)
        agree("angle of lowest energy", "similar triangles / exact segments", A["low"], B["emin"][0], 1.0, 1e-12)
        agree("angle of highest energy", "similar triangles / exact segments", A["high"], B["emax"][0], 1.0, 1e-12)
    grid = simpson_cumulative(lambda t: poly_T(v, t) - A["Tm"], CYCLE, 14400)
    gmax = max(g[1] for g in grid)
    gmin = min(g[1] for g in grid)
    if B["dE"] > 0:
        agree("fluctuation, grid 14400", "exact segments / Simpson nodes", B["dE"], gmax - gmin, B["dE"], 1e-6)
    res = {"works": works, "W": A["W"], "Tm": A["Tm"], "peaks": A["peaks"], "P": P_a, "dE": B["dE"],
           "emax": B["emax"], "emin": B["emin"], "stat": B["stat"], "pts": B["pts"], "verts": v, "n_rpm": n_rpm}
    res["CE"] = B["dE"] / A["W"] if A["W"] > 0 else None
    if show:
        line(f"{label}: stroke works (suction, compression, expansion, exhaust)",
             ", ".join(f"{w:+g}" for w in works), "J")
        line(f"{label}: net work per cycle", A["W"], "J")
        line(f"{label}: mean torque W / 4 pi", A["Tm"], "N m")
        line(f"{label}: stroke peaks 2 W / pi", ", ".join(f"{p:+.6f}" for p in A["peaks"]), "N m")
        line(f"{label}: power at {n_rpm:g} rev/min", P_a, "W")
        line(f"{label}: lowest stored energy", f"{B['emin'][1]:+.6f} J at {B['emin'][0] / DEG:.4f} deg")
        line(f"{label}: highest stored energy", f"{B['emax'][1]:+.6f} J at {B['emax'][0] / DEG:.4f} deg")
        line(f"{label}: fluctuation of energy", B["dE"], "J")
        line(f"{label}: coefficient of fluctuation of energy",
             f"{res['CE']:.6f}" if res["CE"] is not None else "no value (work per cycle not positive)")
    return res


def inertia_for(dE, n_rpm, cs):
    w = n_rpm * RPM
    return dE / (w * w * cs)


def flywheel(label, dE, n_rpm, cs):
    I = inertia_for(dE, n_rpm, cs)
    w = n_rpm * RPM
    wmax, wmin = w * (1 + cs / 2), w * (1 - cs / 2)
    agree("flywheel energy swing", "I omega^2 Cs / (1/2) I (wmax^2 - wmin^2)", dE, 0.5 * I * (wmax ** 2 - wmin ** 2), dE, 1e-12)
    line(f"{label}: inertia for {cs * 100:g} % in total at {n_rpm:g} rev/min", I, "kg m2")
    line(f"{label}: speed band (midpoint {n_rpm:g} rev/min)",
         f"{wmin / RPM:.3f} to {wmax / RPM:.3f} rev/min ({wmin:.6f} to {wmax:.6f} rad/s)")
    return I


# ------------------------------------------------------------------------------------------
# The crank shape: a steady gas load in each stroke through a slider-crank (written here)
# ------------------------------------------------------------------------------------------

def pos(r, l, t):
    s = r * math.sin(t)
    return r * math.cos(t) + math.sqrt(l * l - s * s)


def slant(r, l, t):
    return math.asin(r * math.sin(t) / l)


def travel_ratio(r, l, t):
    """dx/dtheta, by differentiating pos() by hand."""
    s, c = math.sin(t), math.cos(t)
    return -r * s - r * r * s * c / math.sqrt(l * l - r * r * s * s)


def accel_ratio(r, l, t):
    """d2x/dtheta2, by differentiating travel_ratio() by hand."""
    s, c = math.sin(t), math.cos(t)
    q = l * l - r * r * s * s
    return -r * c - r * r * (c * c - s * s) / math.sqrt(q) - (r * s * c) ** 2 * r * r / q ** 1.5


def stroke_of(t):
    k = int(math.floor((t % CYCLE) / PI))
    return min(k, 3)


def steady_loads(works, r):
    return [TOWARD[k] * works[k] / (2.0 * r) for k in range(4)]


def crank_torque_angle_form(r, l, loads, m, w, t):
    """Route B: piston effort through the rod, then its part across the crank, times r."""
    F = loads[stroke_of(t)] + m * w * w * accel_ratio(r, l, t)
    phi = slant(r, l, t)
    return F * math.sin(t + phi) / math.cos(phi) * r


def crank_torque_virtual_work(r, l, loads, m, w, t):
    F = loads[stroke_of(t)] + m * w * w * accel_ratio(r, l, t)
    return -F * travel_ratio(r, l, t)


def crank_work_closed(r, l, loads, m, w, t):
    """Route A: work on the crank from 0 to t = sum of F x travel toward the shaft, less (1/2) m v^2."""
    total = -0.5 * m * (w * travel_ratio(r, l, t)) ** 2
    for k in range(4):
        a, b = k * PI, (k + 1) * PI
        if t > a:
            total += loads[k] * (pos(r, l, a) - pos(r, l, min(t, b)))
    return total


def crank_case(label, works, r, l, m=0.0, n_rpm=0.0):
    w = n_rpm * RPM
    loads = steady_loads(works, r)
    line(f"{label}: crank radius, rod length, stroke 2 r",
         f"{r * 1e3:g} mm, {l * 1e3:g} mm, {2 * r * 1e3:g} mm")
    line(f"{label}: steady gas loads toward the shaft", ", ".join(f"{F:+.3f}" for F in loads), "N")
    for k in range(4):
        a, b = k * PI, (k + 1) * PI
        wa = loads[k] * (pos(r, l, a) - pos(r, l, b))
        h = (b - a) / 2000
        acc = 0.0
        for j in range(0, 2000, 2):
            x0 = a + j * h
            acc += h / 3 * (crank_torque_angle_form(r, l, loads, m, w, x0)
                            + 4 * crank_torque_angle_form(r, l, loads, m, w, x0 + h)
                            + crank_torque_angle_form(r, l, loads, m, w, x0 + 2 * h))
        agree(f"{STROKES[k]} stroke work", "F x travel / Simpson of the torque", wa, acc, max(abs(works[k]), 1.0), 1e-9)
        line(f"{label}: {STROKES[k]} stroke work on the crank", wa, "J")
    Wc = crank_work_closed(r, l, loads, m, w, CYCLE)
    Tm = Wc / CYCLE
    agree("net work per cycle", "F x travel / sum of the stroke works", Wc, sum(works), max(abs(Wc), 1.0), 1e-12)
    # crossings of T with the mean line: sign changes on 7200 cells, then bisection
    net = lambda t: crank_torque_angle_form(r, l, loads, m, w, t) - Tm
    Enet = lambda t: crank_work_closed(r, l, loads, m, w, t) - Tm * t
    n = 7200
    h = CYCLE / n
    xs = []
    prev = net(0.0)
    for i in range(1, n + 1):
        cur = net(i * h)
        if (prev > 0) != (cur > 0) and prev != 0.0:
            xs.append(bisect(net, (i - 1) * h, i * h))
        prev = cur
    cands = [(0.0, 0.0)] + [(x, Enet(x)) for x in xs]
    emax = max(cands, key=lambda p: p[1])
    emin = min(cands, key=lambda p: p[1])
    dE = emax[1] - emin[1]
    grid = simpson_cumulative(net, CYCLE, 72000)
    gdE = max(g[1] for g in grid) - min(g[1] for g in grid)
    agree("fluctuation, crank shape", "closed-form energy at crossings / Simpson nodes 72000", dE, gdE, dE, 1e-7)
    # virtual work and angle form agree
    worst = max(abs(crank_torque_angle_form(r, l, loads, m, w, t) - crank_torque_virtual_work(r, l, loads, m, w, t))
                for t in (i * CYCLE / 1440 + 1e-7 for i in range(1440)))
    agree("torque, crank shape", "angle form / virtual work, 1440 angles", worst, 0.0, max(abs(F) for F in loads) * r, 1e-12)
    line(f"{label}: net work per cycle", Wc, "J")
    line(f"{label}: mean torque", Tm, "N m")
    line(f"{label}: crossings of the mean line", ", ".join(f"{x / DEG:.4f}" for x in xs), "deg")
    line(f"{label}: lowest stored energy", f"{emin[1]:+.6f} J at {emin[0] / DEG:.4f} deg")
    line(f"{label}: highest stored energy", f"{emax[1]:+.6f} J at {emax[0] / DEG:.4f} deg")
    line(f"{label}: fluctuation of energy", dE, "J")
    return {"loads": loads, "W": Wc, "Tm": Tm, "dE": dE, "emax": emax, "emin": emin, "xs": xs,
            "torque": lambda t: crank_torque_angle_form(r, l, loads, m, w, t)}


# ------------------------------------------------------------------------------------------
# Input rules of the specification (2.6), applied to the refused cases
# ------------------------------------------------------------------------------------------

def validate(p):
    works = p.get("strokeWorksJ")
    if p.get("cycleSpanDeg", 720) != 720:
        return "unsupported", "D05.not-four-stroke"
    if not isinstance(works, (list, tuple)) or len(works) != 4:
        return "invalid-input", "D05.stroke-count"
    for x in works:
        if not isinstance(x, (int, float)) or not math.isfinite(x):
            return "invalid-input", "D05.not-finite"
        if abs(x) > WORK_LIMIT_J:
            return "invalid-input", "D05.out-of-range"
    w = p.get("crankSpeedRadS")
    if not isinstance(w, (int, float)) or not math.isfinite(w):
        return "invalid-input", "D05.not-finite"
    if w <= 0:
        return "invalid-input", "D05.speed-not-positive"
    if w > SPEED_MAX_RAD_S:
        return "invalid-input", "D05.speed-out-of-range"
    shape = p.get("shape", {"kind": "triangle"})
    if shape["kind"] == "steady-load-through-crank":
        r, l = shape["crankRadiusM"], shape["rodLengthM"]
        if not (0.020 <= r <= 0.120):
            return "invalid-input", "D01.crank-out-of-range (passed on from D01)"
        if l <= r:
            return "invalid-input", "D01.rod-not-longer-than-crank (passed on from D01)"
    return "valid", ""


def cycle_state(W, scale):
    if abs(W) <= 1e-9 * max(scale, 1.0):
        return "no-net-work"
    return "driving" if W > 0 else "motored"


def ledger(label, areas, nm_per_mm, deg_per_mm, mean_nm, n_rpm, cs):
    totals = [0.0]
    for a in areas:
        totals.append(totals[-1] + a)
    j_per_mm2 = nm_per_mm * deg_per_mm * DEG
    hi = max(range(len(totals)), key=lambda i: totals[i])
    lo = min(range(len(totals)), key=lambda i: totals[i])
    span = totals[hi] - totals[lo]
    best = 0.0
    for i in range(len(areas)):
        s = 0.0
        for j in range(i, len(areas)):
            s += areas[j]
            best = max(best, abs(s))
    agree("ledger fluctuation in mm2", "max - min of running totals / largest run of areas", span, best, span, 1e-12)
    W = mean_nm * CYCLE
    dE = span * j_per_mm2
    line(f"{label}: running totals", ", ".join(f"{t:+g}" for t in totals), "mm2")
    line(f"{label}: closes to", totals[-1], "mm2")
    line(f"{label}: highest after area {hi}, lowest after area {lo}; spread", span, "mm2")
    line(f"{label}: one mm2 is (N m per mm) x (deg per mm) x pi/180", j_per_mm2, "J")
    line(f"{label}: fluctuation of energy", dE, "J")
    line(f"{label}: work per cycle = mean x 4 pi", W, "J")
    line(f"{label}: coefficient of fluctuation of energy", dE / W)
    line(f"{label}: power at {n_rpm:g} rev/min", power_A(W, n_rpm), "W")
    agree("power", "W x N/120 / T_mean x omega", power_A(W, n_rpm), power_B(mean_nm, n_rpm), power_A(W, n_rpm), 1e-12)
    I = flywheel(label, dE, n_rpm, cs)
    line(f"{label}: slip, angle scale left in degrees", span * nm_per_mm * deg_per_mm, "N m deg")
    return dE, W, I


# ------------------------------------------------------------------------------------------
# The report
# ------------------------------------------------------------------------------------------

def main():
    emit("D05 Four-stroke idealised torque: independent reference (DRAFT, newly authored numbers)")
    emit("Python 3.11, standard library only. Convention D-xy-ccw-v1, cycle 0 to 720 deg, suction first.")
    emit("'check' lines compare two routes; rel is |A - B| / natural scale (the work, the power or the fluctuation).")

    # ------------------------------------------------------------------ F0
    header("1. D05-F0, the starter hand-check: mean torque 10 N m at 1200 rev/min, 720 deg cycle")
    W0 = 10.0 * CYCLE
    P0a, P0b = power_A(W0, 1200.0), power_B(10.0, 1200.0)
    agree("power", "W x N/120 / T_mean x omega", P0a, P0b, P0a, 1e-12)
    line("work per cycle 10 x 4 pi", W0, "J")
    line("40 pi", 40 * PI, "J")
    line("cycles per second 1200 / 120", 1200.0 / 120.0, "1/s")
    line("power", P0a, "W")
    line("400 pi", 400 * PI, "W")
    line("starter values", "CORRECT" if abs(W0 - 40 * PI) < 1e-12 and abs(P0a - 400 * PI) < 1e-9 else "WRONG")
    cite(300, "125.663706", W0, ".6f")
    cite(300, "1256.637061", P0a, ".6f")

    # ------------------------------------------------------------------ F1
    header("2. D05-F1, the preset: stroke works -30, -220, +1050, -50 J as triangles, 1500 rev/min")
    pre = (-30.0, -220.0, 1050.0, -50.0)
    R1 = triangle_case("preset", pre, 1500.0)
    line("preset: mean torque / expansion peak", R1["Tm"] / R1["peaks"][2])
    line("preset: fluctuation / net work", R1["dE"] / R1["W"])
    line("preset: wrong power, work x revolutions per second", R1["W"] * 1500.0 / 60.0, "W")
    line("preset: torque at the cursor start, 0 deg", poly_T(R1["verts"], 0.0), "N m")
    line("preset: crossings of the mean line, with kind",
         ", ".join(f"{a / DEG:.4f} deg {k}" for a, _, k in R1["stat"]))
    line("preset: stored energy at the end of each stroke",
         ", ".join(f"{e:+.6f}" for t, e in R1["pts"] if abs(t / PI - round(t / PI)) < 1e-12 and t > 0), "J")
    I1 = flywheel("preset", R1["dE"], 1500.0, 0.04)
    I1b = inertia_for(R1["dE"], 3000.0, 0.04)
    line("preset at 3000 rev/min: inertia for 4 % in total", I1b, "kg m2")
    line("ratio of the two inertias", I1 / I1b)
    cite(306, "750.000", R1["W"], ".3f")
    cite(306, "59.683104", R1["Tm"], ".6f")
    cite(306, "668.450761", R1["peaks"][2], ".6f")
    cite(306, "9375.000", R1["P"], ".3f")
    cite(307, "531.964", R1["emax"][0] / DEG, ".3f")
    cite(307, "368.036", R1["emin"][0] / DEG, ".3f")
    cite(307, "870.870536", R1["dE"], ".6f")
    cite(307, "1.161161", R1["CE"], ".6f")
    cite(308, "-19.0986", R1["peaks"][0], ".4f")
    cite(308, "-140.0563", R1["peaks"][1], ".4f")
    cite(308, "-31.8310", R1["peaks"][3], ".4f")
    cite(309, "18750.000", R1["W"] * 1500.0 / 60.0, ".3f")
    cite(315, "0.882376", I1, ".6f")
    cite(345, "750.00", R1["W"], ".2f")
    cite(345, "59.6831", R1["Tm"], ".4f")
    cite(345, "668.4508", R1["peaks"][2], ".4f")
    cite(345, "-140.0563", min(R1["peaks"]), ".4f")
    cite(346, "870.8705", R1["dE"], ".4f")
    cite(346, "1.161161", R1["CE"], ".6f")

    # ------------------------------------------------------------------ F1b
    header("3. D05-F1b, the Experiment's what-if rows (triangles; 1500 rev/min unless stated)")
    rows = [("compression -320 J", (-30.0, -320.0, 1050.0, -50.0), 1500.0, 312),
            ("expansion +1250 J", (-30.0, -220.0, 1250.0, -50.0), 1500.0, 313),
            ("preset at 3000 rev/min", pre, 3000.0, 314),
            ("preset at 600 rev/min (slider low end)", pre, 600.0, None),
            ("expansion 2000 J (slider high end)", (-30.0, -220.0, 2000.0, -50.0), 1500.0, None),
            ("compression -500 J (slider low end)", (-30.0, -500.0, 1050.0, -50.0), 1500.0, None)]
    cite(311, "750.0", R1["W"], ".1f")
    cite(311, "59.6831", R1["Tm"], ".4f")
    cite(311, "9375.0", R1["P"], ".1f")
    cite(311, "870.871", R1["dE"], ".3f")
    for lab, wk, nn, ln in rows:
        R = triangle_case(lab, wk, nn, show=False)
        emit(f"    {lab}: net work {R['W']:.1f} J, mean torque {R['Tm']:.4f} N m, power {R['P']:.1f} W, "
             f"fluctuation {R['dE']:.6f} J, coefficient {R['CE']:.6f}, lowest at {R['emin'][0] / DEG:.4f} deg, "
             f"highest at {R['emax'][0] / DEG:.4f} deg")
        if ln:
            cite(ln, f"{R['W']:.1f}", R["W"], ".1f")
            cite(ln, f"{R['Tm']:.4f}", R["Tm"], ".4f")
            cite(ln, f"{R['P']:.1f}", R["P"], ".1f")
            cite(ln, f"{R['dE']:.3f}", R["dE"], ".3f")
    for lab, nn in (("preset, 1500 rev/min", 1500.0), ("preset, 3000 rev/min", 3000.0)):
        line(f"{lab}: power", power_A(750.0, nn), "W")

    # ------------------------------------------------------------------ F2
    header("4. D05-F2, the same stroke works as a steady gas load per stroke through the engine rig's crank")
    r, l = 0.040, 0.140
    R2 = crank_case("crank shape", pre, r, l)
    tp, vp = golden_max(R2["torque"], 2 * PI, 3 * PI)
    t0 = bisect(lambda t: accel_ratio(r, l, t), 2 * PI + 0.5, 2 * PI + 2.0)
    agree("angle of the expansion peak", "golden search of the torque / zero of d2x/dtheta2", tp, t0, 1.0, 1e-7)
    arm = -travel_ratio(r, l, t0)
    agree("expansion peak", "golden search / load x longest torque arm", vp, R2["loads"][2] * arm, vp, 1e-12)
    line("crank shape: expansion peak", f"{vp:.6f} N m at {t0 / DEG:.4f} deg ({t0 / DEG - 360:.4f} deg past the stop)")
    line("crank shape: longest torque arm -dx/dtheta", arm * 1e3, "mm")
    tg = max((R2["torque"](i * CYCLE / 14400), i * CYCLE / 14400) for i in range(14400))
    line("crank shape: peak on a grid of 14400 (0.05 deg)", f"{tg[0]:.4f} N m at {tg[1] / DEG:.2f} deg")
    line("crank shape: fluctuation less the triangles' fluctuation", R2["dE"] - R1["dE"], "J")
    line("crank shape: as a share of the triangles' fluctuation", (R2["dE"] - R1["dE"]) / R1["dE"])
    for F, s in zip(R2["loads"], ("-375.0", "+2750.0", "+13125.0", "+625.0")):
        cite(322, s, F, "+.1f")
    cite(322, "750.000000", R2["W"], ".6f")
    cite(322, "59.683104", R2["Tm"], ".6f")
    cite(323, "546.1281", vp, ".4f")
    cite(323, "435.15", tg[1] / DEG, ".2f")
    cite(323, "869.889789", R2["dE"], ".6f")
    cite(323, "870.870536", R1["dE"], ".6f")

    # ------------------------------------------------------------------ F8 (information)
    header("5. D05-F8, information only: the crank shape with the rig's reciprocating mass, 0.8 kg at 1500 rev/min")
    R8 = crank_case("crank shape with mass", pre, r, l, m=0.8, n_rpm=1500.0)
    line("with mass: change of the fluctuation against no mass", R8["dE"] - R2["dE"], "J")
    line("with mass: as a share of the fluctuation without mass", (R8["dE"] - R2["dE"]) / R2["dE"])
    line("with mass: m r omega^2, the inertia force scale", 0.8 * r * (1500.0 * RPM) ** 2, "N")
    line("with mass: crank speed", 1500.0 * RPM, "rad/s")

    # ------------------------------------------------------------------ F3, F5, F6
    header("6. Named states: a motored cycle (D05-F3), no net work (D05-F5), nothing in the cycle (D05-F6)")
    R3 = triangle_case("motored, F3", (-30.0, -220.0, 280.0, -50.0), 1500.0)
    line("motored, F3: state", cycle_state(R3["W"], 280.0))
    line("motored, F3: power an outside motor must supply", -R3["P"], "W")
    cite(326, "-20.000", R3["W"], "+.3f")
    cite(326, "-1.591549", R3["Tm"], "+.6f")
    cite(326, "-250.000", R3["P"], "+.3f")
    emit("")
    R5 = triangle_case("no net work, F5", (-30.0, -220.0, 300.0, -50.0), 1500.0)
    line("no net work, F5: state", cycle_state(R5["W"], 300.0))
    emit("")
    R5m = triangle_case("motored, no fuel, F5m", (-30.0, -220.0, 180.0, -50.0), 1500.0)
    line("motored, no fuel, F5m: state", cycle_state(R5m["W"], 220.0))
    line("motored, no fuel, F5m: share of the compression work given back", 180.0 / 220.0)
    line("motored, no fuel, F5m: power an outside motor must supply", -R5m["P"], "W")
    emit("")
    v6 = triangle_vertices((0.0, 0.0, 0.0, 0.0))
    B6 = poly_route_B(v6, 0.0)
    line("nothing, F6: work, largest torque, fluctuation",
         f"{B6['W']:+g} J, {max(abs(y) for _, y in v6):+g} N m, {B6['dE']:+g} J")
    line("nothing, F6: state", cycle_state(B6["W"], 0.0))

    # ------------------------------------------------------------------ F4
    header("7. D05-F4, one 1050 J pulse per turn (360 deg basis) against one per two turns (720 deg)")
    p360, p720 = 1050.0 * 1500.0 / 60.0, power_A(1050.0, 1500.0)
    agree("power ratio", "360 basis / 720 basis against 2", p360 / p720, 2.0, 2.0, 1e-12)
    line("every 360 deg: mean torque", 1050.0 / TWO_PI, "N m")
    line("every 360 deg: power", p360, "W")
    line("every 720 deg: mean torque", 1050.0 / CYCLE, "N m")
    line("every 720 deg: power", p720, "W")
    cite(329, "167.1127", 1050.0 / TWO_PI, ".4f")
    cite(329, "26250.0", p360, ".1f")
    cite(329, "83.5563", 1050.0 / CYCLE, ".4f")
    cite(329, "13125.0", p720, ".1f")

    # ------------------------------------------------------------------ F7
    header("8. D05-F7, refused inputs (status and code from the rules of the specification, 2.6)")
    ok = {"strokeWorksJ": list(pre), "crankSpeedRadS": 1500.0 * RPM}
    cases = [
        ("F7a speed 0", dict(ok, crankSpeedRadS=0.0)),
        ("F7b speed -10 rad/s", dict(ok, crankSpeedRadS=-10.0)),
        ("F7c speed 1200 rad/s", dict(ok, crankSpeedRadS=1200.0)),
        ("F7d three stroke works", dict(ok, strokeWorksJ=[-30.0, -220.0, 1050.0])),
        ("F7e a work that is not a number", dict(ok, strokeWorksJ=[-30.0, float("nan"), 1050.0, -50.0])),
        ("F7f a work of 2e6 J", dict(ok, strokeWorksJ=[-30.0, -220.0, 2.0e6, -50.0])),
        ("F7g a 360 deg cycle", dict(ok, cycleSpanDeg=360)),
        ("F7h crank shape, rod 40 mm on a 40 mm crank",
         dict(ok, shape={"kind": "steady-load-through-crank", "crankRadiusM": 0.040, "rodLengthM": 0.040})),
        ("F7i crank shape, crank 150 mm",
         dict(ok, shape={"kind": "steady-load-through-crank", "crankRadiusM": 0.150, "rodLengthM": 0.300})),
        ("accepted: the preset", ok),
        ("accepted: speed 1000 rad/s", dict(ok, crankSpeedRadS=1000.0)),
        ("accepted: suction work +20 J (a pressure-charged intake)", dict(ok, strokeWorksJ=[20.0, -220.0, 1050.0, -50.0])),
    ]
    for lab, p in cases:
        st, code = validate(p)
        emit(f"  {lab:<70}{st}{(', ' + code) if code else ''}")

    # ------------------------------------------------------------------ solved problems
    header("9. Solved problems")
    emit("  P001 (worked, O1) uses the loads of D05-F2 (section 4): work = load x 80 mm, sign by the piston's travel")
    for k in range(4):
        line(f"P001: {STROKES[k]} {R2['loads'][k]:+.0f} N, piston {'toward' if TOWARD[k] > 0 else 'away from'} the shaft",
             R2["loads"][k] * TOWARD[k] * 2 * r, "J")
    emit("")
    emit("  D05-F9, P002 (practice, O1): crank 50 mm, rod 200 mm; loads -300, +3000, +12000, +500 N toward the shaft")
    w9 = tuple(F * TOWARD[k] * 0.100 for k, F in enumerate((-300.0, 3000.0, 12000.0, 500.0)))
    R9 = crank_case("P002", w9, 0.050, 0.200)
    tp9, vp9 = golden_max(R9["torque"], 2 * PI, 3 * PI)
    line("P002: expansion peak", f"{vp9:.6f} N m at {tp9 / DEG:.4f} deg")
    emit("")
    emit("  D05-F10, P003 (worked, O2) is the preset (section 2); P004 (practice, O2):")
    R10 = triangle_case("P004", (-40.0, -260.0, 1300.0, -60.0), 2000.0)
    emit("")
    emit("  D05-F11, P005 (worked, O3): the preset's power (section 2); the reverse: 15 kW at 1800 rev/min")
    for lab, P, N in (("P005 reverse", 15000.0, 1800.0), ("D05-F12, P006 (practice, O3)", 22000.0, 2400.0)):
        cps = N / 120.0
        W = P / cps
        line(f"{lab}: cycles per second N / 120", cps, "1/s")
        line(f"{lab}: work per cycle P / cycles per second", W, "J")
        line(f"{lab}: mean torque W / 4 pi", W / CYCLE, "N m")
        line(f"{lab}: mean torque P / omega", P / (N * RPM), "N m")
        agree("mean torque", "W / 4 pi / P / omega", W / CYCLE, P / (N * RPM), W / CYCLE, 1e-12)
        line(f"{lab}: slip, work per revolution P / (N / 60)", P / (N / 60.0), "J")
    emit("")
    emit("  P007 (worked, O3) is the motored cycle D05-F3 (section 6)")
    emit("  P008 (worked, O4) is the preset's fluctuation and flywheel (section 2)")
    emit("  D05-F13, P009 (practice, O4): the P004 cycle, flywheel for 3 % in total at 2000 rev/min")
    flywheel("P009", R10["dE"], 2000.0, 0.03)
    emit("")
    emit("  D05-F14, P010 (worked, O4): ledger of a 720 deg diagram, 1 mm = 50 N m, 1 mm = 6 deg, mean line 300 N m")
    ledger("P010", [-120, 860, -310, 240, -670], 50.0, 6.0, 300.0, 1200.0, 0.03)
    emit("")
    emit("  D05-F15, P011 (practice, O4): 1 mm = 40 N m, 1 mm = 5 deg, mean line 180 N m")
    ledger("P011", [90, -150, 720, -480, -180], 40.0, 5.0, 180.0, 1500.0, 0.02)

    # ------------------------------------------------------------------ assessment
    header("10. Assessment items")
    emit("  D05-F16, P102: steady loads in each stroke of a 90 mm stroke: -200, +2400, +9000, +400 N toward the shaft")
    for k, F in enumerate((-200.0, 2400.0, 9000.0, 400.0)):
        line(f"P102: {STROKES[k]}", F * TOWARD[k] * 0.090, "J")
    line("P102 slip: expansion with the crank radius in place of the stroke", 9000.0 * 0.045, "J")
    emit("")
    emit("  D05-F17, P103, P104, P107, P108: stroke works -25, -180, +950, -45 J")
    R17 = triangle_case("P103", (-25.0, -180.0, 950.0, -45.0), 2400.0)
    line("P103 slip: dividing by 2 pi", R17["W"] / TWO_PI, "N m")
    line("P104: expansion peak / mean torque", R17["peaks"][2] / R17["Tm"])
    line("P104: share of the expansion work taken back by the other strokes", -(R17["works"][0] + R17["works"][1] + R17["works"][3]) / R17["works"][2])
    flywheel("P108", R17["dE"], 2400.0, 0.02)
    line("P108 slip: 'plus or minus 2 %' read as 4 % in total", inertia_for(R17["dE"], 2400.0, 0.04), "kg m2")
    emit("")
    emit("  D05-F18, P105: 780 J per cycle at 1800 rev/min")
    line("P105: power", power_A(780.0, 1800.0), "W")
    line("P105 slip: revolutions in place of cycles", 780.0 * 1800.0 / 60.0, "W")
    emit("  D05-F19, P106: 18 kW at 3000 rev/min")
    line("P106: work per cycle", 18000.0 / (3000.0 / 120.0), "J")
    line("P106: mean torque", 18000.0 / (3000.0 * RPM), "N m")
    agree("mean torque", "W / 4 pi / P / omega", 720.0 / CYCLE, 18000.0 / (3000.0 * RPM), 720.0 / CYCLE, 1e-12)
    line("P106 slip: work per revolution", 18000.0 / 50.0, "J")

    # ------------------------------------------------------------------ D04 handover
    header("11. D05-F20, what D05 hands to D04: the preset's single-cylinder curve on 720 deg")
    line("cycle span", CYCLE, "rad")
    line("cycle starts with", "suction, at the extended stop (theta = 0)")
    line("expansion (the working stroke) starts at", 360.0, "deg")
    emit("  vertices (deg, N m): " + "; ".join(f"({a / DEG:.0f}, {y:+.6f})" for a, y in R1["verts"]))
    two = triangle_vertices(pre)

    def shifted(t, d):
        return poly_T(two, (t - d) % CYCLE)
    worst = max(abs(shifted(t, 0.0) + shifted(t, TWO_PI) - (poly_T(two, t % CYCLE) + poly_T(two, (t + TWO_PI) % CYCLE)))
                for t in (i * CYCLE / 720 for i in range(720)))
    agree("delay of 360 deg", "shift back / shift forward by a turn", worst, 0.0, 668.0, 1e-12)
    line("two cylinders 360 deg apart: work per cycle", 2 * R1["W"], "J")

    # ------------------------------------------------------------------ cites and summary
    header("12. CHAPTER OUTPUT VALUES CITED (chapters/CH06-dynamics/reference/ch06_reference_output.txt)")
    same = sum(1 for c in CITES if c[3])
    for ln, printed, ours, okc, present in CITES:
        emit(f"  ch:L{ln:<4} printed {printed:>14}   here {ours:>14}   "
             f"{'same' if okc else ('DIFFERENT' if present else 'NOT FOUND')}")
    emit(f"  {same} of {len(CITES)} same")
    if same != len(CITES):
        FAILS.append("cites")
    emit("")
    emit("  Notes on chapter wording (not discrepancies of value):")
    emit("  ch:L323  435.15 deg: a grid value (0.05 deg cells); the refined peak angle is printed in section 4")
    emit("  ch:L324  'a cycle that gives no net work': the case gives -20 J, a negative net work; this script")
    emit("           names it 'motored' and keeps 'no net work' for a cycle of exactly zero work (D05-F5)")

    header("13. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale)")
    for q in sorted(WORST):
        rel, tol = WORST[q]
        emit(f"  {q:<70} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance: {len(FAILS)}")

    header("14. Intermediate steps quoted in the specification")
    line("4 pi", CYCLE)
    line("1500 rev/min in rad/s", 1500.0 * RPM, "rad/s")
    line("cycles per second at 1500 rev/min", 1500.0 / 120.0, "1/s")
    line("preset: expansion triangle, mean / peak", R1["Tm"] / R1["peaks"][2])
    line("preset: half-base of the excess triangle above the mean line", 90.0 * (1 - R1["Tm"] / R1["peaks"][2]), "deg")
    line("preset: losses of the three other strokes", -(pre[0] + pre[1] + pre[3]), "J")
    line("P008: (1 - mean / peak) squared", (1 - R1["Tm"] / R1["peaks"][2]) ** 2)
    line("P008: 1050 x (1 - mean / peak) squared", 1050.0 * (1 - R1["Tm"] / R1["peaks"][2]) ** 2, "J")
    line("P008: omega squared at 1500 rev/min", (1500.0 * RPM) ** 2, "rad2/s2")
    line("P007: mean torque x omega at 1500 rev/min", R3["Tm"] * 1500.0 * RPM, "W")
    line("P102: stroke", 0.090, "m")
    line("P010: 4 pi x 300", 300.0 * CYCLE, "J")
    emit("END")


if __name__ == "__main__":
    main()
    text = "\n".join(OUT) + "\n"
    if "--check" in sys.argv:
        with open(OUTFILE, encoding="utf-8") as fh:
            same_file = fh.read() == text
        print("output file identical" if same_file else "output file DIFFERS")
        sys.exit(0 if same_file and not FAILS else 1)
    sys.stdout.write(text)
    if "--write" in sys.argv:
        with open(OUTFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
    sys.exit(1 if FAILS else 0)
