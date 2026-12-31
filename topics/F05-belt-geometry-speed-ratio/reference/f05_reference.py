#!/usr/bin/env python3
"""F05 Belt geometry and speed ratio: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH05-friction-drives/reference/ch05_reference.py) or any other topic's
script (F01 to F04, G01). It is a separate implementation written for
topics/F05-belt-geometry-speed-ratio/SSOT.md.

It does three things:
  1. prints every F05 fixture value at full double precision (the chapter output prints three to
     six decimals, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the Experiment steps, the centre
     distance for a given belt length, the new solved problems F05-P005 and F05-P006, the eight
     assessment items F05-P101 to F05-P108 with the values of their common slips, the boundary and
     property cases, and the queries along the belt;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format.

Layout used by every route: the driver pulley's centre at (0, 0), the driven pulley's centre at
(C, 0), x to the right, y up, anticlockwise positive (convention F-xy-ccw-v1). Radii are the pulley
radii (a thin belt); the belt's thickness enters the speed ratio and the centre-line length only.

Routes (no route shares a formula with another for the same quantity):
  A  closed forms: sin(gamma) = (R - r)/C (open) or (R + r)/C (crossed); wraps pi -/+ 2 gamma;
     L = 2 C cos(gamma) + pi (R + r) + 2 gamma (R - r) (open), 2 C cos(gamma) + (pi + 2 gamma)(R + r)
     (crossed); short formula 2C + pi (R + r) + (R -/+ r)^2 / C; ratio +/- (d1 + t)/(d2 + t)(1 - s);
     centre distance for a length by bisection on the closed-form length (the application's search,
     SSOT 2.4), and by the root of the short formula's quadratic (approximate);
  B  construction with coordinates: the normal angle of each common tangent line is found by
     bisection on the condition that the line touches both circles; tangent points from the normal;
     spans as distances between points; each wrap as the arc between its two tangent points that
     passes the far side of the pulley (atan2); the belt path is assembled in running order and the
     sense of the driven pulley is read from the cross product of radius and belt velocity there;
     centre distance for a length by the secant method on route B's length;
  C  walk: the assembled path is walked as a polyline of short chords (arcs subdivided, Richardson
     extrapolation in the number of chords); the walk must close on its start;
  D  (open drive only) the outline: an open belt is the boundary of the convex hull of the two
     pulleys, whose perimeter is the integral of the support function max(r1, r2 + C cos(theta))
     over a full turn (composite Simpson on each smooth piece, the kink found by bisection); the
     wrap of each pulley is the range of directions in which it is the outermost.
"""
import math
import os
import re
import sys

PI = math.pi
DEG = PI / 180.0
RPM = 2.0 * PI / 60.0
OUT = []
AGREE = {}


def P(text=""):
    OUT.append(text)


def F(x):
    if isinstance(x, str):
        return x
    if x is None:
        return "none"
    return "%.15g" % x


def head(text):
    P("")
    P("=" * 4 + " " + text)


def agree(quantity, case, a, b):
    d = abs(a - b) / max(1.0, abs(a))
    if quantity not in AGREE or d > AGREE[quantity][0]:
        AGREE[quantity] = (d, case)


# ---------------------------------------------------------------- route A: closed forms
def a_gamma(drive, d1, d2, C):
    R, r = max(d1, d2) / 2, min(d1, d2) / 2
    e = (R - r) if drive == "open" else (R + r)
    return math.asin(e / C)


def a_geometry(drive, d1, d2, C):
    """Returns (gamma, wrap on driver, wrap on driven, span, exact L, short L)."""
    R, r = max(d1, d2) / 2, min(d1, d2) / 2
    g = a_gamma(drive, d1, d2, C)
    span = C * math.cos(g)
    if drive == "open":
        w_small, w_large = PI - 2 * g, PI + 2 * g
        L = 2 * span + PI * (R + r) + 2 * g * (R - r)
        Ls = 2 * C + PI * (R + r) + (R - r) ** 2 / C
    else:
        w_small = w_large = PI + 2 * g
        L = 2 * span + (PI + 2 * g) * (R + r)
        Ls = 2 * C + PI * (R + r) + (R + r) ** 2 / C
    w1 = w_small if d1 <= d2 else w_large
    w2 = w_large if d1 <= d2 else w_small
    if d1 == d2:
        w1 = w2 = w_small
    return g, w1, w2, span, L, Ls


def a_ratio(drive, d1, d2, t, s):
    sign = 1.0 if drive == "open" else -1.0
    return sign * (d1 + t) / (d2 + t) * (1.0 - s)


def a_length_at(drive, d1, d2, C):
    return a_geometry(drive, d1, d2, C)[4]


def a_centre_for(drive, d1, d2, L, steps=200):
    """The application's search: bisection on the closed-form length, bracket [R + r, (L - pi(R + r))/2]."""
    R, r = max(d1, d2) / 2, min(d1, d2) / 2
    lo = R + r
    # length with the pulleys touching (C = R + r); crossed: gamma = pi/2, spans of zero length
    if drive == "open":
        Lmin = 2 * math.sqrt(lo * lo - (R - r) ** 2) + PI * (R + r) + 2 * math.asin((R - r) / lo) * (R - r)
    else:
        Lmin = 2 * PI * (R + r)
    if L <= Lmin:
        return None, Lmin, lo, None
    hi = (L - PI * (R + r)) / 2
    for _ in range(steps):
        mid = 0.5 * (lo + hi)
        if mid == lo or mid == hi:
            break
        if a_length_at(drive, d1, d2, mid) < L:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi), Lmin, R + r, (L - PI * (R + r)) / 2


def a_centre_short(drive, d1, d2, L):
    """Root of the short formula 2C^2 - (L - pi(R + r)) C + e^2 = 0 (larger root); approximate."""
    R, r = max(d1, d2) / 2, min(d1, d2) / 2
    e = (R - r) if drive == "open" else (R + r)
    b = L - PI * (R + r)
    disc = b * b - 8 * e * e
    if disc < 0:
        return None, "no-root"
    C = (b + math.sqrt(disc)) / 4
    if C <= R + r:
        return C, "overlap"
    return C, "ok"


# ---------------------------------------------------------------- route B: construction
def bisect_root(f, lo, hi, n=200):
    flo = f(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        if mid == lo or mid == hi:
            break
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def ccw_from(a, b):
    """Anticlockwise angle from direction a to direction b, in [0, 2 pi)."""
    d = math.fmod(b - a, 2 * PI)
    return d + 2 * PI if d < 0 else d


def arc_via(a_start, a_end, a_via):
    """Angle of the arc from a_start to a_end that contains a_via, and +1 if that arc runs anticlockwise."""
    ccw = ccw_from(a_start, a_end)
    if ccw_from(a_start, a_via) <= ccw:
        return ccw, 1
    return 2 * PI - ccw, -1


def b_build(drive, d1, d2, C):
    """Builds the belt path in running order for an anticlockwise driver. Returns a dict."""
    r1, r2 = d1 / 2, d2 / 2
    # A line with unit normal (cos th, sin th) touching circle 1 on its outer side: n.x = r1.
    # Open: circle 2 on the same side: C cos th + r2 = r1. Crossed: opposite side: C cos th - r2 = r1.
    if drive == "open":
        f = lambda th: C * math.cos(th) + r2 - r1
    else:
        f = lambda th: C * math.cos(th) - r2 - r1
    th = bisect_root(f, 0.0, PI)
    k2 = 1.0 if drive == "open" else -1.0
    n_up = (math.cos(th), math.sin(th))
    n_dn = (math.cos(th), -math.sin(th))
    T1u = (r1 * n_up[0], r1 * n_up[1])
    T1d = (r1 * n_dn[0], r1 * n_dn[1])
    T2u = (C + k2 * r2 * n_up[0], k2 * r2 * n_up[1])
    T2d = (C + k2 * r2 * n_dn[0], k2 * r2 * n_dn[1])
    span1 = math.hypot(T1u[0] - T2u[0], T1u[1] - T2u[1])
    span2 = math.hypot(T1d[0] - T2d[0], T1d[1] - T2d[1])
    # tangency: radius at right angles to the span
    sq = max(abs((T1u[0]) * (T2u[0] - T1u[0]) + T1u[1] * (T2u[1] - T1u[1])) / (r1 * span1 if span1 else 1),
             abs((T2u[0] - C) * (T2u[0] - T1u[0]) + T2u[1] * (T2u[1] - T1u[1])) / (r2 * span1 if span1 else 1))
    # driver arc: from T1u to T1d through the far side (direction pi), anticlockwise for an anticlockwise driver
    a1s, a1e = math.atan2(T1u[1], T1u[0]), math.atan2(T1d[1], T1d[0])
    w1, dir1 = arc_via(a1s, a1e, PI)
    a2s, a2e = math.atan2(T2d[1], T2d[0] - C), math.atan2(T2u[1], T2u[0] - C)
    w2, dir2 = arc_via(a2s, a2e, 0.0)
    segs = [("span-1", "line", T2u, T1u),
            ("arc-driver", "arc", (0.0, 0.0), r1, a1s, w1, dir1),
            ("span-2", "line", T1d, T2d),
            ("arc-driven", "arc", (C, 0.0), r2, a2s, w2, dir2)]
    L = span1 + r1 * w1 + span2 + r2 * w2
    return {"theta": th, "w1": w1, "w2": w2, "span1": span1, "span2": span2, "L": L, "segs": segs,
            "dir1": dir1, "dir2": dir2, "square": sq, "T2u": T2u}


def seg_len(sg):
    if sg[1] == "line":
        return math.hypot(sg[3][0] - sg[2][0], sg[3][1] - sg[2][1])
    return sg[3] * sg[5]


def point_on(sg, u):
    """Point at distance u from the start of a segment, and the unit direction of travel there."""
    if sg[1] == "line":
        (x0, y0), (x1, y1) = sg[2], sg[3]
        Ls = math.hypot(x1 - x0, y1 - y0)
        tx, ty = ((x1 - x0) / Ls, (y1 - y0) / Ls) if Ls > 0 else (0.0, 0.0)
        return (x0 + tx * u, y0 + ty * u), (tx, ty)
    (cx, cy), rr, a0, w, dr = sg[2], sg[3], sg[4], sg[5], sg[6]
    a = a0 + dr * u / rr
    return (cx + rr * math.cos(a), cy + rr * math.sin(a)), (-dr * math.sin(a), dr * math.cos(a))


def b_query(path, s):
    acc = 0.0
    for sg in path["segs"]:
        Ls = seg_len(sg)
        if s <= acc + Ls or sg is path["segs"][-1]:
            p, tdir = point_on(sg, s - acc)
            return sg[0], p, tdir
        acc += Ls


def b_driven_sense(path):
    """Sense of the driven pulley for an anticlockwise driver, from radius x belt velocity on the driven arc."""
    sg = path["segs"][3]
    (x, y), (tx, ty) = point_on(sg, 0.5 * seg_len(sg))
    cz = (x - sg[2][0]) * ty - (y - sg[2][1]) * tx
    return 1.0 if cz > 0 else -1.0


def b_ratio(drive, d1, d2, C, t, s):
    path = b_build(drive, d1, d2, C)
    # driver arc: belt velocity = omega1 z x (radius), belt speed on the pitch line omega1 (r1 + t/2)
    v = 1.0 * (d1 / 2 + t / 2)
    w2 = b_driven_sense(path) * v * (1.0 - s) / (d2 / 2 + t / 2)
    return w2, path


def b_centre_for(drive, d1, d2, L):
    """Secant method on route B's length."""
    R, r = max(d1, d2) / 2, min(d1, d2) / 2
    x0, x1 = (L - PI * (R + r)) / 2, (R + r) * 1.5 + 0.1 * L
    f0 = b_build(drive, d1, d2, x0)["L"] - L
    f1 = b_build(drive, d1, d2, x1)["L"] - L
    for _ in range(100):
        if f1 == f0:
            break
        x2 = x1 - f1 * (x1 - x0) / (f1 - f0)
        x2 = max(x2, (R + r) * (1 + 1e-9))
        x0, f0, x1 = x1, f1, x2
        f1 = b_build(drive, d1, d2, x1)["L"] - L
        if abs(f1) < 1e-15 * L:
            break
    return x1


# ---------------------------------------------------------------- route C: walk
def c_walk(path, m):
    pts = []
    for sg in path["segs"]:
        n = 1 if sg[1] == "line" else max(1, int(math.ceil(m * sg[5] / (2 * PI))))
        Ls = seg_len(sg)
        for i in range(n):
            pts.append(point_on(sg, Ls * i / n)[0])
    pts.append(pts[0])
    tot = 0.0
    for (xa, ya), (xb, yb) in zip(pts[:-1], pts[1:]):
        tot += math.hypot(xb - xa, yb - ya)
    end, _ = point_on(path["segs"][3], seg_len(path["segs"][3]))
    close = math.hypot(end[0] - path["T2u"][0], end[1] - path["T2u"][1])
    return tot, close


def c_length(path):
    L1, close = c_walk(path, 4096)
    L2, _ = c_walk(path, 8192)
    return (4 * L2 - L1) / 3, close


# ---------------------------------------------------------------- route D: outline (open drive)
def simpson(f, a, b, n=2000):
    if b <= a:
        return 0.0
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3


def d_outline(d1, d2, C):
    r1, r2 = d1 / 2, d2 / 2
    h2 = lambda th: r2 + C * math.cos(th)
    # directions theta in [0, pi]: pulley 2 is outermost for theta < kink
    kink = bisect_root(lambda th: h2(th) - r1, 0.0, PI)
    half = simpson(h2, 0.0, kink) + simpson(lambda th: r1, kink, PI, 2)
    return 2 * half, 2 * PI - 2 * kink, 2 * kink


# ---------------------------------------------------------------- printers
def deg(x):
    return x / DEG


def drive_case(tag, drive, d1, d2, C, rpm=None, t=0.0, s=0.0):
    g, w1, w2, span, L, Ls = a_geometry(drive, d1, d2, C)
    path = b_build(drive, d1, d2, C)
    Lc, close = c_length(path)
    agree("length: closed form (A) / construction (B)", tag, L, path["L"])
    agree("length: closed form (A) / walk (C)", tag, L, Lc)
    agree("wrap on the driver: A / B", tag, w1, path["w1"])
    agree("wrap on the driven pulley: A / B", tag, w2, path["w2"])
    agree("span: A / B", tag, span, path["span1"])
    agree("walk closes on its start (C), m", tag, 0.0, close)
    agree("tangency of the spans (B), relative", tag, 0.0, path["square"])
    if drive == "open":
        Ld, wd1, wd2 = d_outline(d1, d2, C)
        agree("open length: A / outline integral (D)", tag, L, Ld)
        agree("open wrap on the driver: A / outline (D)", tag, w1, wd1)
        agree("open wrap on the driven pulley: A / outline (D)", tag, w2, wd2)
    R, r = max(d1, d2) / 2, min(d1, d2) / 2
    e = (R - r) if drive == "open" else (R + r)
    P("  [%s] %s drive; driver %s m, driven %s m diameter; centres %s m" % (tag, drive, F(d1), F(d2), F(C)))
    P("    belt-line angle gamma %s rad = %s deg" % (F(g), F(deg(g))))
    P("    wrap on the driver %s rad = %s deg; on the driven pulley %s rad = %s deg; on the smaller pulley %s deg"
      % (F(w1), F(deg(w1)), F(w2), F(deg(w2)), F(deg(min(w1, w2)))))
    P("    each straight span %s m; arc on the driver %s m, on the driven pulley %s m"
      % (F(span), F(d1 / 2 * w1), F(d2 / 2 * w2)))
    P("    exact length %s m (B %s, C %s); short formula %s m; short by %s mm (%s %%); estimate (R -/+ r)^4/(12 C^3) %s mm"
      % (F(L), F(path["L"]), F(Lc), F(Ls), F((L - Ls) * 1000), F((L - Ls) / L * 100), F(e ** 4 / (12 * C ** 3) * 1000)))
    out = {"g": g, "w1": w1, "w2": w2, "span": span, "L": L, "Ls": Ls}
    if t > 0:
        Lt = a_geometry(drive, d1 + t, d2 + t, C)[4]
        P("    length along the belt's centre line (radii + t/2, t = %s m) %s m, %s mm more than on the pulley radii"
          % (F(t), F(Lt), F((Lt - L) * 1000)))
        out["Lt"] = Lt
    if rpm is not None:
        w = rpm * RPM
        ra = {k: a_ratio(drive, d1, d2, tt, ss) for k, tt, ss in
              (("ideal", 0.0, 0.0), ("thick", t, 0.0), ("slip", 0.0, s), ("both", t, s))}
        for k, tt, ss in (("ideal", 0.0, 0.0), ("thick", t, 0.0), ("slip", 0.0, s), ("both", t, s)):
            wb, _ = b_ratio(drive, d1, d2, C, tt, ss)
            agree("velocity ratio: formula (A) / belt velocity at the driven arc (B)", tag + " " + k, ra[k], wb)
        P("    driver %s rev/min = %s rad/s anticlockwise; thickness %s m; total slip %s" % (F(rpm), F(w), F(t), F(s)))
        P("    velocity ratio w2/w1: thin, no slip %s; with thickness %s; with slip %s; both %s"
          % (F(ra["ideal"]), F(ra["thick"]), F(ra["slip"]), F(ra["both"])))
        P("    driven speed rev/min (signed, anticlockwise +): %s; %s; %s; %s"
          % (F(ra["ideal"] * rpm), F(ra["thick"] * rpm), F(ra["slip"] * rpm), F(ra["both"] * rpm)))
        P("    driven pulley turns %s; belt speed thin basis %s m/s, on the belt's centre line %s m/s"
          % ("the same way as the driver" if ra["ideal"] > 0 else "the opposite way to the driver",
             F(w * d1 / 2), F(w * (d1 + t) / 2)))
        out.update({"ratio": ra, "rpm": rpm, "v": w * d1 / 2, "vt": w * (d1 + t) / 2})
    return out


def centre_case(tag, drive, d1, d2, L):
    C, Lmin, lo, hi = a_centre_for(drive, d1, d2, L)
    Cs, st = a_centre_short(drive, d1, d2, L)
    P("  [%s] %s drive, driver %s m, driven %s m, belt %s m" % (tag, drive, F(d1), F(d2), F(L)))
    P("    shortest belt that fits (pulleys touching, centres R + r = %s m): %s m" % (F(lo), F(Lmin)))
    if C is None:
        P("    belt too short: no centre distance (infeasible); short formula %s (%s)" % (F(Cs), st))
        return None, Cs, Lmin
    Cb = b_centre_for(drive, d1, d2, L)
    agree("centre distance for a length: bisection on A / secant on B", tag, C, Cb)
    agree("length at the centre distance found: A / target", tag, a_length_at(drive, d1, d2, C), L)
    g, w1, w2, span, Lx, Ls = a_geometry(drive, d1, d2, C)
    P("    bracket [%s, %s] m; centre distance %s m (secant on B %s); check length %s m"
      % (F(lo), F(hi), F(C), F(Cb), F(Lx)))
    P("    short formula centre distance %s m (%s), %s mm from the exact" % (F(Cs), st, F(((Cs or 0) - C) * 1000)))
    Lcs = a_length_at(drive, d1, d2, Cs)
    gcs = a_gamma(drive, d1, d2, Cs)
    C1 = Cs + (L - Lcs) / (2 * math.cos(gcs))
    P("    by hand: exact length at the short-formula centre distance %s m (gamma there %s deg, 2 cos gamma %s); "
      "one correction C + (L - L(C))/(2 cos gamma) gives %s m, %s mm from the exact"
      % (F(Lcs), F(deg(gcs)), F(2 * math.cos(gcs)), F(C1), F((C1 - C) * 1000)))
    P("    at that centre distance: gamma %s deg; wrap on the driver %s deg, on the driven pulley %s deg"
      % (F(deg(g)), F(deg(w1)), F(deg(w2))))
    return C, Cs, Lmin


# ---------------------------------------------------------------- sections 9 to 13 (revision 0.3; appended)
def tangents(drive, d1, d2, C):
    """The four touching points of route B in running order: span 1 start and end, span 2 start and end."""
    path = b_build(drive, d1, d2, C)
    s1, s2 = path["segs"][0], path["segs"][2]
    return (s1[2], s1[3], s2[2], s2[3])


def pts(tag, drive, d1, d2, C):
    P("    tangent points %s, running order: %s" % (tag, "; ".join("(%s, %s)" % (F(x), F(y)) for x, y in tangents(drive, d1, d2, C))))


def touch_chain(z1, z2):
    """F08's formula (6) with the pitch circles touching, in pitches (the pitch cancels). Only for the comparison."""
    A, c = (z1 + z2) / 2.0, (1 / math.sin(PI / z1) + 1 / math.sin(PI / z2)) / 2.0
    return A + 2 * c + ((z2 - z1) / (2 * PI)) ** 2 / c


def touch_belt(z1, z2):
    """The exact open belt on the two pitch circles touching, in pitches."""
    d1, d2 = 1 / math.sin(PI / z1), 1 / math.sin(PI / z2)
    return a_length_at("open", d1, d2, (d1 + d2) / 2)


# What F08 quotes (topics/F08-chain-drives: SSOT 2.4 and reference output lines 64 to 71, as read on
# 24 December 2026), copied here as literals so that this script does not depend on F08's files.
# centres wanted (m), links: belt on the pitch circles at those centres (pitches), and centres for the links (mm).
F08_QUOTED = ((0.5, 92, 90.9155442151827, 508.655659682012),
              (0.4, 80, 78.4056484607924, 412.763888668048),
              (0.6, 104, 103.45502118139, 604.342572918342))


def f08_section(linesch):
    head("9. F08's CANDIDATE EDGE (SSOT 2.7): a thin open belt on F08's two pitch circles (F08's preset, 17 and 38 teeth)")
    p, z1, z2 = 0.015875, 17, 38
    d1, d2 = p / math.sin(PI / z1), p / math.sin(PI / z2)
    P("  inputs formed with F08's own pitch-circle relation d = p / sin(pi/z), p = 0.015875 m: driver %s m, driven %s m"
      % (F(d1), F(d2)))
    rows = []
    for Cw, n, qpitches, qmm in F08_QUOTED:
        L = a_geometry("open", d1, d2, Cw)[4]
        path = b_build("open", d1, d2, Cw)
        agree("length: closed form (A) / construction (B)", "F08 %g" % Cw, L, path["L"])
        P("  [F08 centres %s m] exact belt length %s m = %s pitches" % (F(Cw), F(L), F(L / p)))
        C, Cs, Lmin = centre_case("F08 %d links" % n, "open", d1, d2, n * p)
        for quoted, val, unit in ((qpitches, L / p, "pitches"), (qmm, C * 1000, "mm")):
            ok = abs(quoted - val) <= 1e-12 * val
            rows.append(ok)
            P("    F08 quotes %s %s; this script %s: %s" % (F(quoted), unit, F(val), "agree" if ok else "NO"))
    for ln, token in ((236, "90.9155 pitches"), (237, "508.656 mm treating the chain as a belt on the pitch circles")):
        ok = token in linesch[ln - 1]
        rows.append(ok)
        P("    chapter output line %d holds '%s': %s" % (ln, token, "yes" if ok else "NO"))
    P("  tangent points at F08's chain centre distance for 92 links, 0.509204456649912 m (F08-A003's drawing):")
    pts("F08 preset", "open", d1, d2, 0.509204456649912)
    P("    belt-line angle there %s deg" % F(deg(a_gamma("open", d1, d2, 0.509204456649912))))
    P("  tangent points of the F05 preset (200 and 500 mm, 1.2 m):")
    pts("preset open", "open", 0.2, 0.5, 1.2)
    pts("preset crossed", "crossed", 0.2, 0.5, 1.2)
    P("  domain: F08 allows p 0.005 to 0.1 m and 7 to 150 teeth: pitch diameters %s to %s m; up to 4000 links: %s m"
      % (F(0.005 / math.sin(PI / 7)), F(0.1 / math.sin(PI / 150)), F(4000 * 0.1)))
    e1, e2 = p / math.sin(PI / 19), p / math.sin(PI / 57)
    P("  shortest chain against shortest belt, pitch circles touching, 19 and 57 teeth: F08's short formula %s pitches "
      "(its chain-too-short limit), exact belt %s pitches" % (F(touch_chain(19, 57)), F(touch_belt(19, 57))))
    gap = []
    for a in range(7, 151):
        for b in range(a, 151):
            lo, hi = touch_chain(a, b), touch_belt(a, b)
            n = math.floor(lo + 1e-9) + 1
            if n <= hi:
                gap.append((a, b, n, lo, hi))
    P("  whole link counts above F08's limit and not above the belt's shortest length (teeth 7 to 150, z1 <= z2): "
      "%d tooth pairs; with an even count: %d" % (len(gap), sum(1 for g in gap if g[2] % 2 == 0)))
    first = [g for g in gap if g[2] % 2 == 0][0]
    P("    first even one: %d and %d teeth, %d links: chain limit %s pitches, belt limit %s pitches"
      % (first[0], first[1], first[2], F(first[3]), F(first[4])))
    P("    %d of %d quoted F08 and chapter values agree" % (sum(rows), len(rows)))
    return rows.count(False)


def lesson_section():
    head("10. LESSON INTERMEDIATE VALUES (draft/content.md)")
    C = 1.2
    for drive in ("open", "crossed"):
        g, w1, w2, span, L, Ls = a_geometry(drive, 0.2, 0.5, C)
        e = 0.15 if drive == "open" else 0.35
        turn = 2 * g * 0.15 if drive == "open" else None
        P("  [preset %s] sin gamma %s; 2 C cos gamma %s m; 2 cos gamma %s; span %s mm; arcs %s and %s mm, together %s mm; "
          "length %s mm" % (drive, F(e / C), F(2 * C * math.cos(g)), F(2 * math.cos(g)), F(span * 1000),
                            F(0.1 * w1 * 1000), F(0.25 * w2 * 1000), F((0.1 * w1 + 0.25 * w2) * 1000), F(L * 1000)))
        P("    short formula terms: 2C %s m, pi (R + r) %s m, (R -/+ r)^2/C %s m; gamma %s rad"
          % (F(2 * C), F(PI * 0.35), F(e * e / C), F(g)))
        if drive == "open":
            P("    exact formula terms: pi (R + r) %s m, 2 gamma (R - r) %s m" % (F(PI * 0.35), F(turn)))
        else:
            P("    exact formula terms: (pi + 2 gamma)(R + r) %s m" % F((PI + 2 * g) * 0.35))
    d10 = a_length_at("open", 0.2, 0.5, 1.21) - a_length_at("open", 0.2, 0.5, 1.2)
    P("  preset open: shafts 10 mm further apart need %s mm more belt" % F(d10 * 1000))
    P("  P004: crossed minus open length %s mm; open wraps (deg) %s and %s"
      % (F((a_length_at("crossed", 0.3, 0.6, 1.5) - a_length_at("open", 0.3, 0.6, 1.5)) * 1000),
         F(deg(a_geometry("open", 0.3, 0.6, 1.5)[1])), F(deg(a_geometry("open", 0.3, 0.6, 1.5)[2]))))
    for tag, drive, d1, d2, C in (("P001", "open", 0.2, 0.5, 1.2), ("P002", "crossed", 0.2, 0.5, 1.2),
                                  ("P003", "open", 0.15, 0.45, 0.9), ("P004", "crossed", 0.3, 0.6, 1.5),
                                  ("P103", "open", 0.18, 0.54, 1.0), ("P104", "crossed", 0.16, 0.4, 0.8),
                                  ("P105", "open", 0.24, 0.6, 1.5), ("P106", "crossed", 0.3, 0.5, 0.5)):
        g, w1, w2, span, L, Ls = a_geometry(drive, d1, d2, C)
        R, r = max(d1, d2) / 2, min(d1, d2) / 2
        e = R - r if drive == "open" else R + r
        extra = 2 * g * (R - r) if drive == "open" else (PI + 2 * g) * (R + r)
        P("  [%s] sin gamma %s; 2 C cos gamma %s m; pi (R + r) %s m; %s %s m; 2C %s m; (R -/+ r)^2/C %s m; arcs %s and %s m"
          % (tag, F(e / C), F(2 * C * math.cos(g)), F(PI * (R + r)),
             "2 gamma (R - r)" if drive == "open" else "(pi + 2 gamma)(R + r)", F(extra), F(2 * C), F(e * e / C),
             F(d1 / 2 * w1), F(d2 / 2 * w2)))
    for tag, drive, d1, d2, L in (("P005 open", "open", 0.2, 0.5, 3.2), ("P005 crossed", "crossed", 0.2, 0.5, 3.2),
                                  ("P006", "crossed", 0.25, 0.35, 3.0), ("P107", "open", 0.2, 0.4, 3.0),
                                  ("P108 (b)", "crossed", 0.2, 0.3, 2.4), ("A003 fit", "open", 0.2, 0.5, 3.0)):
        R, r = max(d1, d2) / 2, min(d1, d2) / 2
        e = R - r if drive == "open" else R + r
        P("  [%s] b = L - pi (R + r) = %s m; 8 (R -/+ r)^2 = %s m2" % (tag, F(L - PI * (R + r)), F(8 * e * e)))
    P("  P102: diameters with the belt, %s and %s mm; 2 %% slip leaves 0.98" % (F(250 + 6), F(400 + 6)))
    P("  P106: length and short formula each rounded to 0.001 m first give a difference of %s mm"
      % F(round((round(a_length_at("crossed", 0.3, 0.5, 0.5), 3) - round(a_geometry("crossed", 0.3, 0.5, 0.5)[5], 3)) * 1000, 6)))


def slip_section():
    head("11. COMMON SLIPS of the practice problems and items (values used in the feedback)")
    g = math.asin(0.3 / 0.9)
    L3 = a_length_at("open", 0.15, 0.45, 0.9)
    g3 = a_gamma("open", 0.15, 0.45, 0.9)
    P("  P003: diameters as radii, gamma %s deg, small wrap %s deg, large %s deg; 2 gamma (R - r) left out %s m; "
      "diameters in pi (R + r) %s m" % (F(deg(g)), F(deg(PI - 2 * g)), F(deg(PI + 2 * g)), F(L3 - 2 * g3 * 0.15), F(L3 + PI * 0.3)))
    P("  P003: ratio inverted %s rev/min; thickness on the driver only %s rev/min; slip added: %s rev/min, with thickness %s rev/min"
      % (F(1440 * 3.0), F(1440 * 156 / 450.0), F(1440 / 3.0 * 1.02), F(1440 * 156 / 456.0 * 1.02)))
    P("  P003: belt speed from the driven diameter %s m/s" % F(PI * 0.45 * 1440 / 60))
    g4 = a_gamma("crossed", 0.3, 0.6, 1.5)
    P("  P004: diameters as radii, gamma %s deg; pi - 2 gamma %s deg" % (F(deg(math.asin(0.9 / 1.5))), F(deg(PI - 2 * g4))))
    P("  P004: ratio inverted %s rev/min; thickness on the driver only %s rev/min; slip added: %s rev/min, with thickness %s rev/min"
      % (F(240 * 2.0), F(240 * 308 / 600.0), F(240 * 0.5 * 1.04), F(240 * 308 / 608.0 * 1.04)))
    b = 3.0 - PI * 0.3
    Co = a_centre_for("open", 0.25, 0.35, 3.0)
    P("  P006: short formula with (R - r)^2: %s m; the open belt's centre distance %s m, its shortest %s m"
      % (F((b + math.sqrt(b * b - 8 * 0.05 ** 2)) / 4), F(Co[0]), F(Co[1])))
    b7 = 3.0 - PI * 0.3
    P("  P107: short formula with (R + r)^2: %s m" % F((b7 + math.sqrt(b7 * b7 - 8 * 0.3 ** 2)) / 4))
    b8 = 2.4 - PI * 0.25
    P("  P108 (b): short formula with (R - r)^2: %s m" % F((b8 + math.sqrt(b8 * b8 - 8 * 0.05 ** 2)) / 4))


def si_section():
    head("12. VALUES IN SI FOR draft/fixtures.json (speeds in rad/s; band-edge and query-side values)")
    for tag, drive, d1, d2, rpm, t, s in (("preset open", "open", 0.2, 0.5, 900.0, 0.005, 0.03),
                                           ("preset crossed", "crossed", 0.2, 0.5, 900.0, 0.005, 0.03),
                                           ("P003", "open", 0.15, 0.45, 1440.0, 0.006, 0.02),
                                           ("P004 crossed", "crossed", 0.3, 0.6, 240.0, 0.008, 0.04),
                                           ("starter", "open", 0.2, 0.2, 600.0, 0.0, 0.0),
                                           ("equal crossed", "crossed", 0.2, 0.2, 600.0, 0.0, 0.0),
                                           ("speed-up", "open", 0.5, 0.2, 360.0, 0.0, 0.0),
                                           ("P101", "open", 0.12, 0.36, 1450.0, 0.0, 0.0),
                                           ("P102", "crossed", 0.25, 0.4, 600.0, 0.006, 0.02),
                                           ("clockwise", "crossed", 0.2, 0.5, -900.0, 0.0, 0.0)):
        w = rpm * RPM
        ra = a_ratio(drive, d1, d2, t, s)
        P("  [%s] driver %s rad/s; driven %s rad/s; belt speed %s m/s; centre line %s m/s"
          % (tag, F(w), F(ra * w), F(abs(w) * d1 / 2), F(abs(w) * (d1 + t) / 2)))


def repair_section():
    head("14. AUDIT REPAIR (24 December 2026): the shortest open belt by parts, the other two joints, one F08 limit in metres")
    R, r = 0.25, 0.1
    C = R + r
    g = math.asin((R - r) / C)
    span = C * math.cos(g)
    arcs, extra = PI * (R + r), 2 * g * (R - r)
    total = 2 * span + arcs + extra
    P("  preset open, pulleys touching: centres %s mm; sin gamma %s; gamma %s rad = %s deg; each straight part %s mm "
      "(2 sqrt(R r) %s mm); pi (R + r) %s mm; 2 gamma (R - r) %s mm; shortest open belt %s mm"
      % (F(C * 1000), F((R - r) / C), F(g), F(deg(g)), F(span * 1000), F(2 * math.sqrt(R * r) * 1000),
         F(arcs * 1000), F(extra * 1000), F(total * 1000)))
    agree("shortest open belt: parts / bisection bracket length", "preset", total, a_centre_for("open", 0.2, 0.5, 3.2)[1])
    for drive in ("open", "crossed"):
        path = b_build(drive, 0.2, 0.5, 1.2)
        v = 900.0 * RPM * 0.1
        j2 = seg_len(path["segs"][0]) + seg_len(path["segs"][1])
        for s in (j2, j2 + seg_len(path["segs"][2])):
            sgn, (x, y), (tx, ty) = b_query(path, s)
            P("  [%s] s %s m: %s; point (%s, %s) m; running direction (%s, %s); time from s = 0 %s s; "
              "driver turned %s rad, driven %s rad (thin belt, no slip)"
              % (drive, F(s), sgn, F(x), F(y), F(tx), F(ty), F(s / v), F(s / 0.1),
                 F((1 if drive == "open" else -1) * s / 0.25 + 0.0)))
    p = 0.015875
    g1, g2 = p / math.sin(PI / 7), p / math.sin(PI / 12)
    P("  F08 pitch circles, 7 and 12 teeth: shortest open belt %s m = %s pitches; 16 links are %s m"
      % (F(a_centre_for("open", g1, g2, 16 * p)[1]), F(a_centre_for("open", g1, g2, 16 * p)[1] / p), F(16 * p)))


# ---------------------------------------------------------------- section 15 (runtime wave 2; appended)
def lesson_values():
    """(key, value, unit) for numbers of the lesson screens that no fixture entry holds, from the equations of SSOT 2.4
    by route A. Lengths in m, angles in rad, shaft speeds in rev/min (as the learner reads them), belt speeds in m/s."""
    v = []

    def add(key, value, unit="1"):
        v.append((key, value + 0.0, unit))

    def speeds(tag, d1, d2, n1, t, s):
        for name, tt, ss in (("n", 0.0, 0.0), ("nt", t, 0.0), ("ns", 0.0, s), ("nb", t, s)):
            add("%s.%s" % (tag, name), abs(a_ratio("open", d1, d2, tt, ss)) * n1, "rev/min")

    # the preset drive (Concepts, the second activity, P001 and P002)
    g, _, _, span, L, _ = a_geometry("open", 0.2, 0.5, 1.2)
    gx, wx1, _, spanx, Lx, _ = a_geometry("crossed", 0.2, 0.5, 1.2)
    w1 = a_geometry("open", 0.2, 0.5, 1.2)[1]
    add("preset.piSum", PI * 0.35, "m")
    add("preset.piT", PI * 0.005, "m")
    add("preset.twiceCentres", 2 * 1.2, "m")
    add("preset.openTerm", 0.15 ** 2 / 1.2, "m")
    add("preset.crossedTerm", 0.35 ** 2 / 1.2, "m")
    add("preset.twiceCosine", 2 * 1.2 * math.cos(g), "m")
    add("preset.extraArc", 2 * g * 0.15, "m")
    add("preset.crossedCurves", (PI + 2 * gx) * 0.35, "m")
    add("preset.extraWrap", wx1 - w1, "rad")
    add("preset.extraLength", Lx - L, "m")
    add("preset.moved10mm", a_length_at("open", 0.2, 0.5, 1.21) - L, "m")
    speeds("p001", 0.2, 0.5, 900.0, 0.005, 0.03)
    add("check.speed", 360.0 * 0.5 / 0.2, "rev/min")

    # P003 and its common slips
    speeds("p003", 0.15, 0.45, 1440.0, 0.006, 0.02)
    g3 = a_gamma("open", 0.15, 0.45, 0.9)
    L3 = a_length_at("open", 0.15, 0.45, 0.9)
    gd = a_gamma("open", 0.3, 0.9, 0.9)
    add("p003.slipGammaDiameters", gd, "rad")
    add("p003.slipSmallDiameters", PI - 2 * gd, "rad")
    add("p003.slipLargeDiameters", PI + 2 * gd, "rad")
    add("p003.slipNoExtra", L3 - 2 * g3 * 0.15, "m")
    add("p003.slipDiameters", L3 + PI * 0.3, "m")
    add("p003.slipInverted", 1440.0 * 0.45 / 0.15, "rev/min")
    add("p003.slipDriverThickness", 1440.0 * 0.156 / 0.45, "rev/min")
    add("p003.slipAdded", 1440.0 * 0.15 / 0.45 * 1.02, "rev/min")
    add("p003.slipAddedThick", 1440.0 * 0.156 / 0.456 * 1.02, "rev/min")
    add("p003.slipDrivenRim", PI * 0.45 * 1440.0 / 60, "m/s")

    # P004
    speeds("p004", 0.3, 0.6, 240.0, 0.008, 0.04)
    g4, _, _, span4, L4, _ = a_geometry("crossed", 0.3, 0.6, 1.5)
    add("p004.slipGammaDiameters", a_gamma("crossed", 0.6, 1.2, 1.5), "rad")
    add("p004.slipWrapMinus", PI - 2 * g4, "rad")
    add("p004.slipInverted", 240.0 * 0.6 / 0.3, "rev/min")
    add("p004.slipDriverThickness", 240.0 * 0.308 / 0.6, "rev/min")
    add("p004.slipAdded", 240.0 * 0.3 / 0.6 * 1.04, "rev/min")
    add("p004.slipAddedThick", 240.0 * 0.308 / 0.608 * 1.04, "rev/min")
    add("p004.twiceCosine", 2 * span4, "m")
    add("p004.curves", (PI + 2 * g4) * 0.45, "m")
    add("p004.extraLength", L4 - a_length_at("open", 0.3, 0.6, 1.5), "m")

    # P005: the shortest open belt by parts, b, and the one correction for each drive
    gt = math.asin(0.15 / 0.35)
    add("p005.touchGamma", gt, "rad")
    add("p005.touchSpan", 0.35 * math.cos(gt), "m")
    add("p005.touchExtra", 2 * gt * 0.15, "m")
    add("p005.b", 3.2 - PI * 0.35, "m")
    for drive in ("open", "crossed"):
        Cs = a_centre_short(drive, 0.2, 0.5, 3.2)[0]
        Ls = a_length_at(drive, 0.2, 0.5, Cs)
        gs = a_gamma(drive, 0.2, 0.5, Cs)
        add("p005.%s.length" % drive, Ls, "m")
        add("p005.%s.gamma" % drive, gs, "rad")
        add("p005.%s.twiceCos" % drive, 2 * math.cos(gs))
        add("p005.%s.excess" % drive, Ls - 3.2, "m")
        add("p005.%s.move" % drive, (Ls - 3.2) / (2 * math.cos(gs)), "m")

    # P006 and its common slips
    add("p006.piSum", PI * 0.3, "m")
    add("p006.b", 3.0 - PI * 0.3, "m")
    Cs = a_centre_short("crossed", 0.25, 0.35, 3.0)[0]
    Ls = a_length_at("crossed", 0.25, 0.35, Cs)
    gs = a_gamma("crossed", 0.25, 0.35, Cs)
    add("p006.length", Ls, "m")
    add("p006.gamma", gs, "rad")
    add("p006.twiceCos", 2 * math.cos(gs))
    add("p006.excess", Ls - 3.0, "m")
    add("p006.slipOpenShort", a_centre_short("open", 0.25, 0.35, 3.0)[0], "m")
    add("p006.slipOpenShortest", a_centre_for("open", 0.25, 0.35, 3.0)[1], "m")

    # the assessment items
    add("p101.slipInverted", 1450.0 * 0.36 / 0.12, "rev/min")
    add("p101.n", 1450.0 * 0.12 / 0.36, "rev/min")
    add("p102.slipDriverThickness", 600.0 * 0.256 / 0.4 * 0.98, "rev/min")
    add("p102.slipAdded", 600.0 * 0.256 / 0.406 * 1.02, "rev/min")
    add("p102.slipNoThickness", 600.0 * 0.25 / 0.4 * 0.98, "rev/min")
    add("p102.slipNoSlip", 600.0 * 0.256 / 0.406, "rev/min")
    gd = a_gamma("open", 0.36, 1.08, 1.0)
    add("p103.slipDiameters", PI - 2 * gd, "rad")
    add("p103.slipLarge", PI + 2 * a_gamma("open", 0.18, 0.54, 1.0), "rad")
    go = a_gamma("open", 0.16, 0.4, 0.8)
    gc = a_gamma("crossed", 0.16, 0.4, 0.8)
    add("p104.slipOpen", PI - 2 * go, "rad")
    add("p104.slipMinus", PI - 2 * gc, "rad")
    g5 = a_gamma("open", 0.24, 0.6, 1.5)
    L5 = a_length_at("open", 0.24, 0.6, 1.5)
    add("p105.twiceCosine", 2 * 1.5 * math.cos(g5), "m")
    add("p105.piSum", PI * 0.42, "m")
    add("p105.extraArc", 2 * g5 * 0.18, "m")
    add("p105.slipNoExtra", L5 - 2 * g5 * 0.18, "m")
    add("p105.slipDiameters", L5 + PI * 0.42, "m")
    g6, _, _, span6, L6, Ls6 = a_geometry("crossed", 0.3, 0.5, 0.5)
    add("p106.twiceCosine", 2 * span6, "m")
    add("p106.curves", (PI + 2 * g6) * 0.4, "m")
    add("p106.slipOpenTerm", L6 - (2 * 0.5 + PI * 0.4 + 0.1 ** 2 / 0.5), "m")
    add("p106.slipRounded", round(L6, 3) - round(Ls6, 3), "m")
    add("p107.b", 3.0 - PI * 0.3, "m")
    add("p107.slipDiameters", a_centre_short("open", 0.4, 0.8, 3.0)[0], "m")
    add("p107.slipCrossed", a_centre_short("crossed", 0.2, 0.4, 3.0)[0], "m")
    add("p108.slipOpenShort", a_centre_short("open", 0.2, 0.3, 1.2)[0], "m")
    add("p108.slipOpenShortB", a_centre_short("open", 0.2, 0.3, 2.4)[0], "m")

    # terms that the printed working shows and the model gives as fields of their own (appended)
    add("preset.sineOpen", 0.15 / 1.2)
    add("preset.sineCrossed", 0.35 / 1.2)
    add("p003.sine", 0.15 / 0.9)
    add("p004.sine", 0.45 / 1.5)
    add("p005.touchSine", 0.15 / 0.35)
    add("p104.sine", 0.28 / 0.8)
    add("p106.sine", 0.4 / 0.5)
    Cs = a_centre_short("crossed", 0.25, 0.35, 3.0)[0]
    add("p006.move", (a_length_at("crossed", 0.25, 0.35, Cs) - 3.0) / (2 * math.cos(a_gamma("crossed", 0.25, 0.35, Cs))), "m")
    add("p006.rootTerm", 8 * 0.3 ** 2, "m2")
    add("p107.rootTerm", 8 * 0.1 ** 2, "m2")
    return v


def screens_section():
    head("15. LESSON SCREENS, runtime wave 2: values that no fixture entry holds (lines above keep their numbers)")
    for key, value, unit in lesson_values():
        P("  %s = %s %s" % (key, F(value), unit))


def check_chapter(lines, rows):
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %3d prints %-12s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F05 Belt geometry and speed ratio: topic-local reference numbers. Thin, tight belt on two circles.")
    P("SI unless a unit is printed; mm, degrees and rev/min printed as stated. Full precision is %.15g.")
    P("Driver centre (0, 0), driven centre (C, 0); anticlockwise positive; the driver turns anticlockwise.")

    head("1. PRESET (chapter plan 6.5 heading 6): pulleys 200 and 500 mm, centres 1.2 m, driver the small pulley")
    po = drive_case("preset open", "open", 0.2, 0.5, 1.2, rpm=900.0, t=0.005, s=0.03)
    pc = drive_case("preset crossed", "crossed", 0.2, 0.5, 1.2, rpm=900.0, t=0.005, s=0.03)
    P("  crossed minus open: length %s mm; wrap on the small pulley %s deg"
      % (F((pc["L"] - po["L"]) * 1000), F(deg(pc["w1"] - po["w1"]))))

    head("2. EXPERIMENT (SSOT 3.3)")
    P("  A001 Open or crossed: the preset both ways -> section 1; Play queries in section 6")
    P("  A002 Measure the belt (Unroll): the four pieces of the preset open belt in running order")
    path = b_build("open", 0.2, 0.5, 1.2)
    acc = 0.0
    for sg in path["segs"]:
        Ls = seg_len(sg)
        P("    %-10s from s = %s to s = %s m: %s m" % (sg[0], F(acc), F(acc + Ls), F(Ls)))
        acc += Ls
    P("  A003 Move the shafts closer: preset pulleys, open, centre distance steps (mm)")
    a3 = {}
    for Cmm in (1200, 900, 600, 400, 360):
        a3[Cmm] = drive_case("A003 open %d" % Cmm, "open", 0.2, 0.5, Cmm / 1000.0)
    for Cmm in (350, 340):
        P("  [A003 open %d] centres %s m not more than R + r = 0.35 m: infeasible, the pulleys would touch or overlap"
          % (Cmm, F(Cmm / 1000.0)))
    a3x = drive_case("A003 crossed 400 (More)", "crossed", 0.2, 0.5, 0.4)
    P("  A003 More, Fit a belt: preset pulleys, open, belt 3.000 m")
    fit = centre_case("A003 fit 3.000 m", "open", 0.2, 0.5, 3.0)

    head("3. SOLVED PROBLEMS (SSOT 3.4)")
    P("  F05-P001 (worked; plan F05-W1) and F05-P002 (worked; plan F05-W2): the preset -> section 1")
    P("  F05-P003 (practice; plan F05-P1)")
    p3 = drive_case("P003", "open", 0.15, 0.45, 0.9, rpm=1440.0, t=0.006, s=0.02)
    P("  F05-P004 (practice; plan F05-P2)")
    p4 = drive_case("P004 crossed", "crossed", 0.3, 0.6, 1.5, rpm=240.0, t=0.008, s=0.04)
    p4o = drive_case("P004 open, for comparison", "open", 0.3, 0.6, 1.5)
    P("  F05-P005 (worked, new): preset pulleys, open, stock belt 3.200 m; then crossed")
    p5 = centre_case("P005 open", "open", 0.2, 0.5, 3.2)
    p5x = centre_case("P005 crossed", "crossed", 0.2, 0.5, 3.2)
    P("  F05-P006 (practice, new): crossed, pulleys 250 and 350 mm, belt 3.000 m")
    p6 = centre_case("P006", "crossed", 0.25, 0.35, 3.0)

    head("4. ASSESSMENT ITEMS (SSOT 3.5) and the values of their common slips")
    q1 = drive_case("P101", "open", 0.12, 0.36, 1.0, rpm=1450.0)
    P("    slip: ratio inverted (large pulley faster) %s rev/min" % F(1450.0 * 0.36 / 0.12))
    q2 = drive_case("P102", "crossed", 0.25, 0.4, 1.2, rpm=600.0, t=0.006, s=0.02)
    P("    slips: thickness added to one pulley only %s; slip added instead of taken off %s rev/min"
      % (F(600.0 * 0.256 / 0.4 * 0.98), F(600.0 * 0.256 / 0.406 * 1.02)))
    q3 = drive_case("P103", "open", 0.18, 0.54, 1.0)
    gd = math.asin(0.36 / 1.0)
    P("    slips: diameters used as radii, wrap %s deg; plus sign (large pulley's wrap) %s deg"
      % (F(deg(PI - 2 * gd)), F(deg(q3["w2"]))))
    q4 = drive_case("P104", "crossed", 0.16, 0.4, 0.8)
    go = math.asin((0.2 - 0.08) / 0.8)
    P("    slips: open-drive angle used, small wrap %s deg; pi - 2 gamma %s deg"
      % (F(deg(PI - 2 * go)), F(deg(PI - 2 * q4["g"]))))
    q5 = drive_case("P105", "open", 0.24, 0.6, 1.5)
    P("    slips: 2 gamma (R - r) left out %s m; diameters in pi (R + r) %s m"
      % (F(q5["L"] - 2 * q5["g"] * 0.18), F(q5["L"] + PI * 0.42)))
    q6 = drive_case("P106", "crossed", 0.3, 0.5, 0.5)
    q6o = drive_case("P106 open, for the slip", "open", 0.3, 0.5, 0.5)
    P("    slip: short formula with the open-drive term (R - r)^2/C: %s m, short by %s mm"
      % (F(2 * 0.5 + PI * 0.4 + 0.1 ** 2 / 0.5), F((q6["L"] - (2 * 0.5 + PI * 0.4 + 0.1 ** 2 / 0.5)) * 1000)))
    q7 = centre_case("P107", "open", 0.2, 0.4, 3.0)
    bq = 3.0 - PI * 0.6
    P("    slip: diameters in place of radii in the short formula: %s m" % F((bq + math.sqrt(bq * bq - 8 * 0.2 ** 2)) / 4))
    q8a = centre_case("P108 (a)", "crossed", 0.2, 0.3, 1.2)
    q8b = centre_case("P108 (b)", "crossed", 0.2, 0.3, 2.4)
    P("    slip in (a): the open-drive shortest belt %s m" % F(centre_case("P108 slip open", "open", 0.2, 0.3, 1.2)[2]))

    head("5. BOUNDARY AND PROPERTY CASES (SSOT 2.6, 5.1)")
    eq = drive_case("starter hand-check, equal pulleys open", "open", 0.2, 0.2, 0.5, rpm=600.0)
    P("    starter: length 1.628319 m printed as %.6f; wrap pi printed as %.6f rad" % (eq["L"], eq["w1"]))
    P("    equal pulleys open: short formula minus exact %s m (exact for equal pulleys)" % F(eq["Ls"] - eq["L"]))
    eqx = drive_case("equal pulleys crossed", "crossed", 0.2, 0.2, 0.5, rpm=600.0)
    big = drive_case("driver the large pulley (speed-up)", "open", 0.5, 0.2, 1.2, rpm=360.0)
    near = drive_case("crossed just beyond touching", "crossed", 0.2, 0.5, 0.35 * (1 + 1e-6))
    nearo = drive_case("open just beyond touching", "open", 0.2, 0.5, 0.35 * (1 + 1e-6))
    P("  [touching] preset pulleys at centres 0.35 m = R + r: infeasible f05.pulleys-overlap (both drives)")
    P("  [inside] open drive at centres 0.1 m < R - r = 0.15 m: infeasible f05.pulleys-overlap (no tangent at all)")
    rest = drive_case("driver at rest", "open", 0.2, 0.5, 1.2, rpm=0.0)
    cw = a_ratio("crossed", 0.2, 0.5, 0.0, 0.0) * (-900.0)
    P("  [driver clockwise] crossed preset, driver -900 rev/min: driven %s rev/min (anticlockwise)" % F(cw))
    P("  [short formula without a root] crossed, pulleys 200 and 500 mm, belt 1.9 m:")
    nr = centre_case("short formula no root", "crossed", 0.2, 0.5, 1.9)
    P("  properties over a grid of drives (r from 0.02 to 0.5 m, R/r 1 to 5, C from (R + r)(1 + 1e-3) to 20 (R + r)):")
    n = 0
    worst = {"open wraps add to 2 pi": 0.0, "crossed minus open length (least), m": 1e9,
             "exact minus short (least, open)": 1e9, "exact minus short (least, crossed)": 1e9,
             "short error / (e^4/12C^3) at C = 20(R+r), open, furthest from 1": 0.0,
             "dL/dC by central difference / 2 cos gamma, furthest from 1": 0.0,
             "crossed length, R + r fixed, spread": 0.0,
             "open centre-line length minus length, / (pi t) with t = 0.01 r, furthest from 1": 0.0}
    for r in (0.02, 0.05, 0.1, 0.2, 0.5):
        for k in (1.0, 1.5, 2.5, 5.0):
            R = k * r
            for f in (1e-3, 0.01, 0.1, 0.5, 1.0, 3.0, 19.0):
                C = (R + r) * (1 + f)
                go = a_geometry("open", 2 * r, 2 * R, C)
                gx = a_geometry("crossed", 2 * r, 2 * R, C)
                n += 1
                worst["open wraps add to 2 pi"] = max(worst["open wraps add to 2 pi"], abs(go[1] + go[2] - 2 * PI))
                worst["crossed minus open length (least), m"] = min(worst["crossed minus open length (least), m"], gx[4] - go[4])
                if R > r:
                    worst["exact minus short (least, open)"] = min(worst["exact minus short (least, open)"],
                                                                   (go[4] - go[5]) / go[4])
                worst["exact minus short (least, crossed)"] = min(worst["exact minus short (least, crossed)"],
                                                                  (gx[4] - gx[5]) / gx[4])
                h = 1e-6 * C
                for dr, gg in (("open", go), ("crossed", gx)):
                    dd = (a_length_at(dr, 2 * r, 2 * R, C + h) - a_length_at(dr, 2 * r, 2 * R, C - h)) / (2 * h)
                    worst["dL/dC by central difference / 2 cos gamma, furthest from 1"] = max(
                        worst["dL/dC by central difference / 2 cos gamma, furthest from 1"],
                        abs(dd / (2 * math.cos(gg[0])) - 1))
                if f == 19.0 and R > r:
                    e = R - r
                    worst["short error / (e^4/12C^3) at C = 20(R+r), open, furthest from 1"] = max(
                        worst["short error / (e^4/12C^3) at C = 20(R+r), open, furthest from 1"],
                        abs((go[4] - go[5]) / (e ** 4 / (12 * C ** 3)) - 1))
                tt = 0.01 * r
                worst["open centre-line length minus length, / (pi t) with t = 0.01 r, furthest from 1"] = max(
                    worst["open centre-line length minus length, / (pi t) with t = 0.01 r, furthest from 1"],
                    abs((a_length_at("open", 2 * r + tt, 2 * R + tt, C) - go[4]) / (PI * tt) - 1))
                Ls = [a_length_at("crossed", 2 * (r + R) * q, 2 * (r + R) * (1 - q), C) for q in (0.1, 0.3, 0.5)]
                worst["crossed length, R + r fixed, spread"] = max(worst["crossed length, R + r fixed, spread"],
                                                                   (max(Ls) - min(Ls)) / Ls[0])
    P("    %d drives" % n)
    for k, v in worst.items():
        P("    %s: %s" % (k, F(v)))

    head("6. QUERIES ALONG THE BELT (SSOT 2.8): preset, open and crossed; s from the start of span 1")
    for drive, case in (("open", po), ("crossed", pc)):
        pth = b_build(drive, 0.2, 0.5, 1.2)
        L = case["L"]
        v = case["v"]
        for s in (0.0, 0.5, pth["span1"], pth["span1"] + 0.1, L / 2, L - 0.1, L):
            sgn, (x, y), (tx, ty) = b_query(pth, s)
            P("  [%s] s %s m: %s; point (%s, %s) m; running direction (%s, %s); time from s = 0 %s s; "
              "driver turned %s rad, driven %s rad (thin belt, no slip)"
              % (drive, F(s), sgn, F(x), F(y), F(tx), F(ty), F(s / v), F(s / 0.1),
                 F((1 if drive == "open" else -1) * s / 0.25 + 0.0)))
        P("  [%s] export grid: 100 intervals of %s m" % (drive, F(L / 100)))

    head("7. ROUTE AGREEMENT (largest relative difference per quantity, case)")
    for k, (d, case) in AGREE.items():
        P("  %-75s %.2e  (%s)" % (k, d, case))

    head("8. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH05-friction-drives/reference/ch05_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    pathc = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference",
                         "ch05_reference_output.txt")
    with open(pathc, encoding="utf-8") as fh:
        lines = fh.read().split("\n")
    rows = []

    def geo_rows(l1, l2, c):
        rows.extend([(l1, "%.4f deg", deg(c["g"])), (l1, "%.3f deg", deg(c["w1"])), (l1, "(%.5f rad)", c["w1"]),
                     (l1, "%.3f deg (", deg(c["w2"])), (l2, "%.6f m", c["L"]), (l2, "span %.6f m", c["span"]),
                     (l2, "short formula %.6f m", c["Ls"]), (l2, "short by %.3f mm", (c["L"] - c["Ls"]) * 1000),
                     (l2, "(%.4f %%)", (c["L"] - c["Ls"]) / c["L"] * 100)])

    def speed_rows(ln, c):
        ra, rpm = c["ratio"], c["rpm"]
        rows.extend([(ln, "ideal %.3f", ra["ideal"] * rpm), (ln, "belt %.3f", ra["thick"] * rpm),
                     (ln, "slip %.3f", ra["slip"] * rpm), (ln, "%.3f (thick belt)", ra["both"] * rpm),
                     (ln, "basis %.4f m/s", c["v"])])

    geo_rows(137, 138, po)
    geo_rows(140, 141, pc)
    rows.extend([(142, "%.3f mm longer", (pc["L"] - po["L"]) * 1000), (142, "%.3f deg more", deg(pc["w1"] - po["w1"]))])
    speed_rows(143, po)
    rows.append((143, "ideal %.3f", abs(pc["ratio"]["ideal"]) * 900.0))
    geo_rows(146, 147, a3[600])
    geo_rows(149, 150, a3[400])
    geo_rows(152, 153, a3[360])
    geo_rows(155, 156, a3x)
    geo_rows(160, 161, p3)
    speed_rows(162, p3)
    geo_rows(164, 165, p4)
    geo_rows(167, 168, p4o)
    p4s = dict(p4)
    p4s["ratio"] = {k: -v for k, v in p4["ratio"].items()}
    speed_rows(169, p4s)
    rows.extend([(171, "length %.6f m", eq["L"]), (171, "wrap %.6f rad", eq["w1"])])
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values print the same digits in the chapter output" % (len(rows) - bad, len(rows)))
    AGREE.clear()
    bad += f08_section(lines)
    lesson_section()
    slip_section()
    si_section()
    head("13. ROUTE AGREEMENT for the cases of sections 9 to 12")
    for k, (d, case) in AGREE.items():
        P("  %-75s %.2e  (%s)" % (k, d, case))
    AGREE.clear()
    repair_section()
    for k, (d, case) in AGREE.items():
        P("  %-75s %.2e  (%s)" % (k, d, case))
    screens_section()
    sys.stdout.write("\n".join(OUT) + "\n")
    sys.exit(1 if bad else 0)
