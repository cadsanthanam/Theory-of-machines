#!/usr/bin/env python3
"""C01 Cam/follower basics: topic-local reference numbers for topics/C01-cam-follower-basics/SSOT.md.

Python standard library only. Nothing here imports or copies the application's code, and nothing here
imports the chapter script chapters/CH04-cams/reference/ch04_reference.py: this file is written separately so
that the numbers it shares with that script are found a second time by different code.

What this file adds to the chapter output: the closed form for the cam angles of the lowest and highest
positions with an offset follower, the properties used as fixtures (roller = knife edge on the pitch circle,
order of the three followers, mirror symmetry, offset mirror, the gap between the pitch circle and the cam
measured along a line from the turning centre, the flat face's touching point), the numbers of the
assessment items C01-P101 to C01-P106, and the boundary and invalid cases.

Two methods, sharing no formula:
  method A  closed forms (the height formulas of SSOT section 2.3, the triangle argument for the lowest and
            highest positions, the rotation of the disc centre);
  method B  positions only: the disc is a polygon of NPOLY points, rotated with the cam; a knife edge is the
            highest crossing of the polygon with the follower's line (quadratic interpolation through three
            vertices); a roller rests on the vertices (envelope, parabolic refinement); a flat face rests on the
            highest vertex (parabolic refinement); lowest and highest positions are found by a grid of 72 cam
            angles followed by a golden-section search on the method B height; circles are fitted through
            three points; rays are intersected with the polygon.

Convention C-xy-ccw-v1 (chapter plan, rules CC1 to CC3, a proposal): turning centre O at the origin, x right,
y up, the cam turns counter-clockwise through theta. At theta = 0 the disc centre is straight below O.
A sliding follower moves along the vertical line x = e above the cam; e > 0 is a line to the right of O.
Run:  py -3.11 -B c01_reference.py > c01_reference_output.txt
"""
import math
import sys

DEG = math.pi / 180.0
TAU = 2.0 * math.pi
MM = 1.0e-3
NPOLY = 7200              # vertices of the disc polygon used by method B
WORST = {}                # quantity -> largest disagreement between methods A and B (relative to a scale)
ORDER = []


def note(quantity, a, b, scale):
    d = abs(a - b) / max(abs(scale), 1e-300)
    if quantity not in WORST:
        WORST[quantity] = 0.0
        ORDER.append(quantity)
    WORST[quantity] = max(WORST[quantity], d)


def rule(title):
    print("=" * 100)
    print(title)


# ------------------------------------------------------------------------------------------------
# Method A: closed forms
# ------------------------------------------------------------------------------------------------
def a_centre(q, th):
    """Disc centre in the ground frame after the cam has turned theta counter-clockwise."""
    return (q * math.sin(th), -q * math.cos(th))


def a_height(R, q, th, tip, e=0.0, Rr=0.0):
    """Height above O of the trace point (knife tip, roller centre, point of the flat face on its line)."""
    cx, cy = a_centre(q, th)
    if tip == "flat":
        return cy + R
    Re = R + (Rr if tip == "roller" else 0.0)
    return cy + math.sqrt(Re * Re - (e - cx) ** 2)


def a_eff(R, tip, Rr):
    return R + (Rr if tip == "roller" else 0.0)


def a_extremes(R, q, tip, e=0.0, Rr=0.0):
    """Lowest and highest heights and the cam angles where they occur (degrees in [0, 360))."""
    if tip == "flat":
        return R - q, R + q, 0.0, 180.0
    Re = a_eff(R, tip, Rr)
    lo = math.sqrt((Re - q) ** 2 - e * e)
    hi = math.sqrt((Re + q) ** 2 - e * e)
    th_lo = (360.0 - math.asin(e / (Re - q)) / DEG) % 360.0
    th_hi = (180.0 - math.asin(e / (Re + q)) / DEG) % 360.0
    return lo, hi, th_lo, th_hi


def a_rise(R, q, tip, e=0.0, Rr=0.0):
    if tip == "flat" or q == 0.0:
        return 180.0
    Re = a_eff(R, tip, Rr)
    return 180.0 + (math.asin(e / (Re - q)) - math.asin(e / (Re + q))) / DEG


def a_disp(R, q, th, tip, e=0.0, Rr=0.0):
    return a_height(R, q, th, tip, e, Rr) - a_extremes(R, q, tip, e, Rr)[0]


def a_contact(R, q, th, tip, e=0.0, Rr=0.0):
    """Point where the follower touches the disc, ground frame."""
    cx, cy = a_centre(q, th)
    if tip == "flat":
        return (cx, cy + R)
    y = a_height(R, q, th, tip, e, Rr)
    if tip == "knife":
        return (e, y)
    k = R / (R + Rr)
    return (cx + k * (e - cx), cy + k * (y - cy))


# ------------------------------------------------------------------------------------------------
# Method B: positions only
# ------------------------------------------------------------------------------------------------
def b_polygon(R, q, n=NPOLY):
    """Disc in the cam frame (theta = 0): centre (0, -q), radius R."""
    return [(R * math.cos(TAU * i / n), -q + R * math.sin(TAU * i / n)) for i in range(n)]


def b_rotate(pts, th):
    c, s = math.cos(th), math.sin(th)
    return [(c * x - s * y, s * x + c * y) for x, y in pts]


def _vertex(vm, v0, vp):
    den = vm - 2.0 * v0 + vp
    if den >= 0.0:
        return v0, 0.0
    t = 0.5 * (vm - vp) / den
    return v0 - 0.125 * (vp - vm) ** 2 / den, t


def b_knife(pts, th, e):
    g = b_rotate(pts, th)
    n = len(g)
    best, bi = -1.0e9, None
    for i in range(n):
        x0, y0 = g[i]
        x1, y1 = g[(i + 1) % n]
        if (x0 - e) * (x1 - e) <= 0.0 and x0 != x1 and y0 + y1 > 0.0:
            y = y0 + (y1 - y0) * (e - x0) / (x1 - x0)
            if y > best:
                best, bi = y, i
    # quadratic through three vertices around the crossing, y as a function of x
    i0 = bi - 1 if abs(g[bi - 1][0] - e) < abs(g[(bi + 2) % n][0] - e) else bi
    p = [g[(i0 + k) % n] for k in range(3)]
    tot = 0.0
    for j in range(3):
        term = p[j][1]
        for m in range(3):
            if m != j:
                term *= (e - p[m][0]) / (p[j][0] - p[m][0])
        tot += term
    return tot


def b_roller(pts, th, e, Rr):
    g = b_rotate(pts, th)
    n = len(g)
    r2 = Rr * Rr
    vals = []
    for x, y in g:
        dx = x - e
        vals.append(y + math.sqrt(r2 - dx * dx) if (y > 0.0 and dx * dx < r2) else -1.0e9)
    i = max(range(n), key=lambda j: vals[j])
    v, t = _vertex(vals[i - 1], vals[i], vals[(i + 1) % n])
    xm, x0, xp = g[i - 1][0], g[i][0], g[(i + 1) % n][0]
    ym, y0, yp = g[i - 1][1], g[i][1], g[(i + 1) % n][1]
    cx = x0 + 0.5 * t * (xp - xm) + 0.5 * t * t * (xp - 2.0 * x0 + xm)
    cy = y0 + 0.5 * t * (yp - ym) + 0.5 * t * t * (yp - 2.0 * y0 + ym)
    return v, (cx, cy)


def b_flat(pts, th):
    g = b_rotate(pts, th)
    n = len(g)
    i = max(range(n), key=lambda j: g[j][1])
    y, t = _vertex(g[i - 1][1], g[i][1], g[(i + 1) % n][1])
    xm, x0, xp = g[i - 1][0], g[i][0], g[(i + 1) % n][0]
    return y, x0 + 0.5 * t * (xp - xm) + 0.5 * t * t * (xp - 2.0 * x0 + xm)


def b_height(pts, th, tip, e=0.0, Rr=0.0):
    if tip == "knife":
        return b_knife(pts, th, e)
    if tip == "roller":
        return b_roller(pts, th, e, Rr)[0]
    return b_flat(pts, th)[0]


def golden(f, lo, hi, it=70):
    """Maximum of a unimodal f on [lo, hi]."""
    g = (math.sqrt(5.0) - 1.0) / 2.0
    a, b = lo, hi
    c, d = b - g * (b - a), a + g * (b - a)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc > fd:
            b, d, fd = d, c, fc
            c = b - g * (b - a)
            fc = f(c)
        else:
            a, c, fc = c, d, fd
            d = a + g * (b - a)
            fd = f(d)
    x = 0.5 * (a + b)
    return x, f(x)


def b_extremes(pts, tip, e=0.0, Rr=0.0):
    f = lambda th: b_height(pts, th, tip, e, Rr)
    grid = [TAU * k / 72 for k in range(72)]
    vals = [f(t) for t in grid]
    ih = max(range(72), key=lambda k: vals[k])
    il = min(range(72), key=lambda k: vals[k])
    xh, vh = golden(f, grid[ih] - 5 * DEG, grid[ih] + 5 * DEG)
    xl, vl = golden(lambda t: -f(t), grid[il] - 5 * DEG, grid[il] + 5 * DEG)
    # sharpen each angle: zero of the central difference f(t + h) - f(t - h), h = 0.1 deg, by bisection
    xh, xl = b_flat_zero(f, xh, -1.0), b_flat_zero(f, xl, +1.0)
    return -vl, vh, wrap(xl / DEG), wrap(xh / DEG)


def wrap(d):
    """Degrees in [0, 360); a value within 1e-6 deg below 360 is shown as 0."""
    d = d % 360.0
    return 0.0 if d > 360.0 - 1e-6 else d


def b_flat_zero(f, x0, sign, h=0.1 * DEG, it=40):
    """Angle near x0 where the central difference of f changes sign. sign = -1 at a maximum, +1 at a minimum."""
    D = lambda t: sign * (f(t + h) - f(t - h))
    a, b = x0 - 1.0 * DEG, x0 + 1.0 * DEG
    da = D(a)
    for _ in range(it):
        m = 0.5 * (a + b)
        dm = D(m)
        if (dm < 0.0) == (da < 0.0):
            a, da = m, dm
        else:
            b = m
    return 0.5 * (a + b)


def circumcircle(p1, p2, p3):
    ax, ay = p1
    bx, by = p2
    cx, cy = p3
    d = 2.0 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d
    uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d
    return (ux, uy), math.hypot(ax - ux, ay - uy)


def b_ray(pts, ang):
    """Distance from O to the polygon along the ray at angle ang (cam frame)."""
    ux, uy = math.cos(ang), math.sin(ang)
    n = len(pts)
    best = None
    for i in range(n):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % n]
        # solve t u - s d = p0 for the ray parameter t and the edge parameter s, d = p1 - p0
        dx, dy = x1 - x0, y1 - y0
        det = dx * uy - ux * dy
        if det == 0.0:
            continue
        t = (dx * y0 - dy * x0) / det
        s = (ux * y0 - uy * x0) / det
        if t > 0.0 and -1e-12 <= s <= 1.0 + 1e-12:
            best = t if best is None else max(best, t)
    return best


# ------------------------------------------------------------------------------------------------
# Validation rules of SSOT section 2.4 (expected statuses for the fixtures)
# ------------------------------------------------------------------------------------------------
def validate(tip, R, q, e, Rr=None):
    """Return (status, sentence key). Values in mm. A transcription of the rules, used for fixtures only."""
    if tip not in ("knife", "roller", "flat"):
        return "invalid-input", "tip"
    for v in (R, q, e) + ((Rr,) if Rr is not None else ()):
        if not isinstance(v, (int, float)) or not math.isfinite(v):
            return "invalid-input", "not-a-number"
    if (tip == "roller") != (Rr is not None):
        return "invalid-input", "roller-key"
    if not (20 <= R <= 80 and float(R).is_integer()):
        return "invalid-input", "R-range"
    if not (0 <= q <= 30 and float(q).is_integer()):
        return "invalid-input", "q-range"
    if not (-20 <= e <= 20 and float(e).is_integer()):
        return "invalid-input", "e-range"
    if Rr is not None and not (2 <= Rr <= 20 and float(Rr).is_integer()):
        return "invalid-input", "Rr-range"
    if q >= R:
        return "invalid-input", "q-not-inside"
    if tip != "flat":
        Rp = R - q + (Rr if tip == "roller" else 0)
        if abs(e) >= Rp:
            return "invalid-input", "line-misses"
    if q == 0:
        return "valid", "no-lift"
    return "valid", None


# ------------------------------------------------------------------------------------------------
def main():
    sys.stdout.reconfigure(newline="\n")      # line-feed endings on every system, so runs compare byte for byte
    print("C01 topic-local reference run (c01_reference.py). Lengths in mm, angles in degrees unless stated.")
    print("Method A closed forms; method B positions only on a %d-point polygon (see the docstring)." % NPOLY)

    # -------------------------------------------------------------------------------- F0
    rule("C01-F0 starter hand-check: base 30 mm, roller 5 mm, in line, zero lift")
    R, q, Rr = 40 * MM, 10 * MM, 5 * MM          # any disc with R - q = 30 mm will do; this one is used
    pts = b_polygon(R, q)
    lo_b = b_extremes(pts, "roller", 0.0, Rr)[0]
    print("  method A: prime radius = base + roller = %.6f mm" % ((R - q + Rr) / MM))
    print("  method B: lowest roller-centre height over a turn on a disc 40 mm about a point 10 mm off: %.6f mm"
          % (lo_b / MM))
    note("F0 prime radius at zero lift", R - q + Rr, lo_b, 2 * q)

    # -------------------------------------------------------------------------------- preset
    rule("Preset disc cam: R 40, q 10, roller 10 mm, cam counter-clockwise")
    R, q, Rr = 40 * MM, 10 * MM, 10 * MM
    pts = b_polygon(R, q)
    # circle relations by measurement
    rb_b = min(math.hypot(x, y) for x, y in pts)
    print("  base radius: A %.6f mm, B (nearest polygon vertex to O) %.6f mm" % ((R - q) / MM, rb_b / MM))
    note("circle relations (base radius)", R - q, rb_b, 2 * q)
    for e in (0.0, 10 * MM, -10 * MM):
        cam_pts = []
        for d in (20.0, 140.0, 260.0):
            th = d * DEG
            y = b_roller(pts, th, e, Rr)[0]
            c, s = math.cos(-th), math.sin(-th)
            cam_pts.append((c * e - s * y, s * e + c * y))
        (ux, uy), rad = circumcircle(*cam_pts)
        print("  pitch curve, line e = %+5.1f mm: circle through three method-B roller centres in the cam frame: "
              "centre (%.6f, %.6f) mm, radius %.6f mm (A: (0, -10), 50)" % (e / MM, ux / MM, uy / MM, rad / MM))
        note("pitch circle radius (circumcircle)", R + Rr, rad, 2 * q)
        note("pitch circle centre (circumcircle)", 0.0, math.hypot(ux, uy + q), 2 * q)
    print("  so the pitch curve is the same circle whatever the follower line: the offset changes the motion,"
          " not the pitch curve")

    # in-line table, both methods, every 5 degrees, with properties
    print("  in-line displacement, method A (method B agrees, see the last block), mm:")
    print("    cam deg   knife      roller     flat     roller - knife on a 50 mm disc (B)")
    pts50 = b_polygon(R + Rr, q)
    worst_equiv = 0.0
    order_ok = True
    mirror = 0.0
    for d in range(0, 361, 5):
        th = d * DEG
        sa = [a_disp(R, q, th, k, 0.0, Rr) for k in ("knife", "roller", "flat")]
        hb = [b_height(pts, th, "knife"), b_height(pts, th, "roller", 0.0, Rr), b_height(pts, th, "flat")]
        lows = [R - q, R - q + Rr, R - q]
        for k in range(3):
            note("in-line follower height", sa[k] + lows[k], hb[k], 2 * q)
        kb50 = b_knife(pts50, th, 0.0)
        worst_equiv = max(worst_equiv, abs(hb[1] - kb50))
        note("roller on the disc = knife edge on the pitch circle (B against B)", hb[1], kb50, 2 * q)
        if not (sa[0] <= sa[1] + 1e-15 <= sa[2] + 2e-15):
            order_ok = False
        ma = [a_disp(R, q, TAU - th, k, 0.0, Rr) for k in ("knife", "roller", "flat")]
        mirror = max(mirror, max(abs(ma[k] - sa[k]) for k in range(3)))
        if d % 30 == 0:
            print("    %6d  %9.4f  %9.4f  %9.4f   %.2e mm" % (d, sa[0] / MM, sa[1] / MM, sa[2] / MM,
                                                            abs(hb[1] - kb50) / MM))
    print("  roller on the 40 mm disc against a knife edge on a 50 mm disc, same q, 73 angles: largest difference"
          " %.2e mm" % (worst_equiv / MM))
    print("  order knife <= roller <= flat face at all 73 angles (method A): %s" % ("yes" if order_ok else "NO"))
    print("  mirror s(360 - theta) = s(theta), in line, 73 angles, three followers: largest difference %.2e mm"
          % (mirror / MM))
    print("  periodic seam: theta = 0 and theta = 360 deg give the same height, difference %.2e mm (method A),"
          " %.2e mm (method B, roller)" % (abs(a_height(R, q, 0.0, "roller", 0, Rr) - a_height(R, q, TAU, "roller", 0, Rr)) / MM,
                                       abs(b_height(pts, 0.0, "roller", 0, Rr) - b_height(pts, TAU, "roller", 0, Rr)) / MM))
    # roller grows toward a flat face
    print("  a larger roller moves more like a flat face (in line, at 90 deg; the disc is unchanged):")
    for rr in (10, 100, 1000, 10000):
        g = (a_disp(R, q, 90 * DEG, "flat") - a_disp(R, q, 90 * DEG, "roller", 0.0, rr * MM)) / MM
        print("    roller %5d mm: flat face ahead by %.6f mm" % (rr, g))

    # offset: closed-form angles against search
    print("  follower line 10 mm to the right (e = +10) and 10 mm to the left (e = -10):")
    print("    tip     e    lowest mm (A)  at deg (A)   highest mm (A)  at deg (A)   lift mm   rise deg  return deg"
          "   B: lowest at, highest at, rise")
    rows = {}
    for e in (10 * MM, -10 * MM):
        for tip in ("knife", "roller", "flat"):
            lo, hi, tl, th_ = a_extremes(R, q, tip, e, Rr)
            ri = a_rise(R, q, tip, e, Rr)
            blo, bhi, btl, bth = b_extremes(pts, tip, e, Rr)
            bri = (bth - btl) % 360.0
            note("lowest and highest heights with offset", lo, blo, 2 * q)
            note("lowest and highest heights with offset", hi, bhi, 2 * q)
            note("cam angle of the lowest and highest positions, deg (closed form vs search)",
                 0.0, min(abs(tl - btl), 360 - abs(tl - btl)), 1.0)
            note("cam angle of the lowest and highest positions, deg (closed form vs search)",
                 0.0, min(abs(th_ - bth), 360 - abs(th_ - bth)), 1.0)
            note("rise angle, deg (closed form vs search)", ri, bri, 1.0)
            rows[(tip, round(e / MM))] = (lo, hi, tl, th_, ri)
            print("    %-6s %+4d   %10.4f   %9.3f   %12.4f   %9.3f   %8.4f   %8.3f   %8.3f    %8.3f %8.3f %8.3f"
                  % (tip, round(e / MM), lo / MM, tl, hi / MM, th_, (hi - lo) / MM, ri, 360 - ri, btl, bth, bri))
    for tip in ("knife", "roller"):
        r_p, r_m = rows[(tip, 10)][4], rows[(tip, -10)][4]
        print("  offset mirror, %s: rise at e = +10 is %.3f deg; return at e = -10 is %.3f deg (equal)"
              % (tip, r_p, 360.0 - r_m))
    print("  displacement at theta = 0 with e = +10 (the follower is not at its lowest there):")
    for tip in ("knife", "roller", "flat"):
        print("    %-6s s(0) = %.4f mm" % (tip, a_disp(R, q, 0.0, tip, 10 * MM, Rr) / MM))

    # gap along rays from O between the pitch circle and the cam
    rule("Gap between the pitch circle and the cam edge, preset, measured along lines from the turning centre O")
    pts_pitch = b_polygon(R + Rr, q)
    gmin, gmax, amin, amax = 1e9, -1e9, 0, 0
    for k in range(0, 360, 5):
        ang = k * DEG
        ux, uy = math.cos(ang), math.sin(ang)
        cdot = ux * 0.0 + uy * (-q)
        ta = lambda r: cdot + math.sqrt(cdot * cdot - q * q + r * r)
        ga = ta(R + Rr) - ta(R)
        gb = b_ray(pts_pitch, ang) - b_ray(pts, ang)
        note("gap along a line from O (formula vs ray and polygon)", ga, gb, Rr)
        if ga < gmin:
            gmin, amin = ga, k
        if ga > gmax:
            gmax, amax = ga, k
    print("  smallest %.4f mm (along the line O to the disc centre, ray at %d deg in the cam frame)"
          % (gmin / MM, amin))
    print("  largest  %.4f mm (at right angles to that line, ray at %d deg); square to the circles it is always"
          " %.4f mm" % (gmax / MM, amax, Rr / MM))
    print("  closed form of the largest: sqrt(50^2 - 10^2) - sqrt(40^2 - 10^2) = %.4f mm"
          % (math.sqrt(50 ** 2 - 10 ** 2) - math.sqrt(40 ** 2 - 10 ** 2)))

    # touching points
    rule("Touching points on the preset (ground frame, mm)")
    for e in (0.0, 10 * MM):
        for d in (30, 90, 150, 270):
            th = d * DEG
            fa = a_contact(R, q, th, "flat")
            fb = b_flat(pts, th)
            ra = a_contact(R, q, th, "roller", e, Rr)
            rb = b_roller(pts, th, e, Rr)[1]
            note("flat-face touching point x", fa[0], fb[1], 2 * q)
            note("roller touching point", 0.0, math.hypot(ra[0] - rb[0], ra[1] - rb[1]), 2 * q)
            print("  e %+3d, %3d deg: flat face touches at x = %+8.4f (%+8.4f from its line); roller touches at "
                  "(%+8.4f, %8.4f)" % (round(e / MM), d, fa[0] / MM, (fa[0] - e) / MM, ra[0] / MM, ra[1] / MM))
    print("  over a turn the flat face's touching point runs from x = -10 to x = +10 mm (directly above the disc"
          " centre);")
    print("  measured from the follower's line: in line -10 to +10 mm; with e = +10 it runs from -20 to 0 mm")

    # -------------------------------------------------------------------------------- Solved problems not in the chapter output
    rule("Solved problems: values recomputed here (the chapter output holds them too)")
    for (Rm, qm, rrm, em, label) in ((40, 10, 10, 10, "C01-P005 (preset, line 10 mm right)"),
                                     (50, 12, None, 15, "C01-P004 (plan C01-P2, knife, line 15 mm right)")):
        Rx, qx, ex = Rm * MM, qm * MM, em * MM
        for tip in (("knife", "roller") if rrm else ("knife",)):
            rr = (rrm or 0) * MM
            lo, hi, tl, th_ = a_extremes(Rx, qx, tip, ex, rr)
            print("  %s %s: lowest %.4f at %.3f deg, highest %.4f at %.3f deg, lift %.4f mm, rise %.3f deg, return %.3f deg"
                  % (label, tip, lo / MM, tl, hi / MM, th_, (hi - lo) / MM, a_rise(Rx, qx, tip, ex, rr),
                     360 - a_rise(Rx, qx, tip, ex, rr)))

    # -------------------------------------------------------------------------------- assessment items
    rule("Assessment items (new numbers)")
    # P103
    Rx, qx, rr = 45 * MM, 12 * MM, 8 * MM
    p = b_polygon(Rx, qx)
    blo, bhi, _, _ = b_extremes(p, "roller", 0.0, rr)
    print("  C01-P103 disc 45, q 12, roller 8, in line: base %.4f, prime %.4f, pitch circle %.4f, lift %.4f mm"
          % ((Rx - qx) / MM, (Rx - qx + rr) / MM, (Rx + rr) / MM, 2 * qx / MM))
    print("           method B: lowest roller centre %.4f mm, lift %.4f mm" % (blo / MM, (bhi - blo) / MM))
    print("           the cam's largest radius from O is %.4f mm (not the lift)" % ((Rx + qx) / MM))
    note("item numbers (P103 prime, lift)", Rx - qx + rr, blo, 2 * qx)
    note("item numbers (P103 prime, lift)", 2 * qx, bhi - blo, 2 * qx)
    # P104
    pitch, qx, rr = 62 * MM, 9 * MM, 14 * MM
    Rx = pitch - rr
    p = b_polygon(Rx, qx)
    cam_pts = []
    for d in (10.0, 130.0, 250.0):
        th = d * DEG
        y = b_roller(p, th, 0.0, rr)[0]
        c, s = math.cos(-th), math.sin(-th)
        cam_pts.append((-s * y, c * y))
    (ux, uy), rad = circumcircle(*cam_pts)
    print("  C01-P104 pitch circle 62 about the disc centre, disc centre 9 from O, roller 14: disc radius %.4f, base"
          " %.4f, prime %.4f mm; method B pitch circle radius %.4f mm, centre %.4f mm from O"
          % (Rx / MM, (Rx - qx) / MM, (Rx - qx + rr) / MM, rad / MM, math.hypot(ux, uy) / MM))
    note("item numbers (P104 pitch circle)", pitch, rad, 2 * qx)
    # P105
    Rx, qx, rr = 35 * MM, 8 * MM, 6 * MM
    p = b_polygon(Rx, qx)
    for d in (60, 90):
        th = d * DEG
        vals = []
        for tip, low in (("knife", Rx - qx), ("roller", Rx - qx + rr), ("flat", Rx - qx)):
            a = a_disp(Rx, qx, th, tip, 0.0, rr)
            b = b_height(p, th, tip, 0.0, rr) - low
            note("item numbers (P105 heights)", a, b, 2 * qx)
            vals.append(a / MM)
        print("  C01-P105 disc 35, q 8, roller 6, in line, at %d deg: knife %.4f, roller %.4f, flat face %.4f mm"
              % (d, vals[0], vals[1], vals[2]))
    # P106
    Rx, qx, rr, ex = 55 * MM, 10 * MM, 8 * MM, 12 * MM
    p = b_polygon(Rx, qx)
    for tip in ("roller", "knife", "flat"):
        lo, hi, tl, th_ = a_extremes(Rx, qx, tip, ex, rr)
        ri = a_rise(Rx, qx, tip, ex, rr)
        blo, bhi, btl, bth = b_extremes(p, tip, ex, rr)
        note("item numbers (P106 lift)", hi - lo, bhi - blo, 2 * qx)
        note("rise angle, deg (closed form vs search)", ri, (bth - btl) % 360.0, 1.0)
        print("  C01-P106 disc 55, q 10, roller 8, line 12 mm right, %-6s: lowest %.4f at %.3f deg, highest %.4f at"
              " %.3f deg, lift %.4f mm, rise %.3f deg, return %.3f deg (B: lift %.4f, rise %.3f)"
              % (tip, lo / MM, tl, hi / MM, th_, (hi - lo) / MM, ri, 360 - ri, (bhi - blo) / MM, (bth - btl) % 360.0))

    # -------------------------------------------------------------------------------- boundary and invalid
    rule("Boundary and invalid cases (expected status from the rules of SSOT section 2.4)")
    Rx, qx, rr = 40 * MM, 0.0, 10 * MM
    p = b_polygon(Rx, qx)
    spread = max(b_height(p, d * DEG, "roller", 0.0, rr) for d in range(0, 360, 15)) - \
        min(b_height(p, d * DEG, "roller", 0.0, rr) for d in range(0, 360, 15))
    print("  q = 0 (disc turns about its own centre), roller 10: lift A %.4f mm; method B spread over 24 angles"
          " %.2e mm; status %s" % (0.0, spread / MM, validate("roller", 40, 0, 0, 10)))
    cases = [
        ("knife", 40, 10, 20, None, "preset knife, line 20 mm right (Rp = 30)"),
        ("knife", 28, 10, 18, None, "knife, disc 28, q 10, line 18 right (|e| = Rp = 18)"),
        ("roller", 28, 10, 18, 10, "same line, roller 10 (Rp = 28)"),
        ("flat", 28, 10, 18, None, "same line, flat face (no line limit)"),
        ("knife", 40, 10, 25, None, "line 25 mm right (outside the control range)"),
        ("knife", 25, 25, 0, None, "turning point on the disc edge (q = R)"),
        ("knife", 20, 25, 0, None, "turning point outside the disc (q > R)"),
        ("roller", 40, 10, 0, 0, "roller radius 0"),
        ("knife", 40, 10, 0, 10, "roller radius given for a knife edge"),
        ("knife", 85, 10, 0, None, "disc radius above the range"),
        ("knife", 40, 10.5, 0, None, "turning-point distance not a whole millimetre"),
        ("roller", 40, 10, 0, float("nan"), "roller radius not a number"),
        ("knife", 28, 10, -18, None, "knife, disc 28, q 10, line 18 left (|e| = Rp)"),
        ("knife", 28, 10, 17, None, "knife, disc 28, q 10, line 17 right (|e| < Rp)"),
    ]
    for tip, Rm, qm, em, rrm, label in cases:
        print("  %-48s -> %s" % (label, validate(tip, Rm, qm, em, rrm)))
    # a line just inside the limit really works (both methods), and the lowest point is close to O
    Rx, qx, ex = 28 * MM, 10 * MM, 17 * MM
    p = b_polygon(Rx, qx)
    lo, hi, tl, th_ = a_extremes(Rx, qx, "knife", ex)
    blo, bhi, _, _ = b_extremes(p, "knife", ex)
    note("lowest and highest heights with offset", lo, blo, 2 * qx)
    note("lowest and highest heights with offset", hi, bhi, 2 * qx)
    print("  knife, disc 28, q 10, line 17 right: lowest %.4f (B %.4f), highest %.4f (B %.4f), lift %.4f mm, rise %.3f deg"
          % (lo / MM, blo / MM, hi / MM, bhi / MM, (hi - lo) / MM, a_rise(Rx, qx, "knife", ex)))

    # -------------------------------------------------------------------------------- summary
    rule("Largest disagreement between method A and method B, per quantity (relative to its scale: 2q for lengths,"
         " the roller radius for the gap, 1 deg for angles)")
    overall = 0.0
    for k in ORDER:
        print("  %.2e  %s" % (WORST[k], k))
        if "angle" not in k:
            overall = max(overall, WORST[k])
    ang = max(WORST[k] for k in ORDER if "angle" in k)
    print("  overall largest for lengths: %.2e; for cam angles: %.2e deg" % (overall, ang))

    # -------------------------------------------------------------------------------- slips (revision 0.3)
    block_slips()


def accepted(answer, value, angle=False):
    """Answer rule of SSOT 3.5: lengths within 0.5 percent or 0.02 mm, whichever is larger; angles within 0.5 deg."""
    if angle:
        return abs(value - answer) <= 0.5
    return abs(value - answer) <= max(0.005 * abs(answer), 0.02)


def block_slips():
    """The wrong answers named in the lesson's feedback (draft/content.md), each computed from the mistake it
    describes and checked to lie outside the answer rule. Added in SSOT revision 0.3, after the lines cited there."""
    rule("Slips named in the lesson feedback (draft/content.md): each wrong answer, the right answer, and the rule")
    rows = []
    # C01-P003: R 60, q 15, roller 12, in line
    R, q, Rr = 60.0, 15.0, 12.0
    rows.append(("C01-P003 prime radius taken as disc radius less roller", R - Rr, R - q + Rr, False))
    rows.append(("C01-P003 lift taken as the largest radius R + q", R + q, 2 * q, False))
    rows.append(("C01-P003 lift taken as the base radius R - q", R - q, 2 * q, False))
    # C01-P004: R 50, q 12, knife, line 15 right
    R, q, e = 50 * MM, 12 * MM, 15 * MM
    lo, hi, _, _ = a_extremes(R, q, "knife", e)
    rows.append(("C01-P004 rise taken as half a turn", 180.0, a_rise(R, q, "knife", e), True))
    rows.append(("C01-P004 knife-edge lift taken as 2q", 2 * q / MM, (hi - lo) / MM, False))
    # C01-P103: R 45, q 12, roller 8
    R, q, Rr = 45.0, 12.0, 8.0
    rows.append(("C01-P103 base radius taken about the disc centre", R, R - q, False))
    rows.append(("C01-P103 prime radius taken as the base radius", R - q, R - q + Rr, False))
    rows.append(("C01-P103 lift taken as the largest radius R + q", R + q, 2 * q, False))
    # C01-P104: pitch circle 62, q 9, roller 14
    rows.append(("C01-P104 disc radius with the roller added", 62.0 + 14.0, 62.0 - 14.0, False))
    # C01-P105: R 35, q 8, roller 6, in line, 60 deg
    R, q, Rr, th = 35 * MM, 8 * MM, 6 * MM, 60 * DEG
    sk = a_disp(R, q, th, "knife") / MM
    sr = a_disp(R, q, th, "roller", 0.0, Rr) / MM
    sf = a_disp(R, q, th, "flat") / MM
    rows.append(("C01-P105 knife edge given the flat-face value", sf, sk, False))
    rows.append(("C01-P105 knife edge given as height above O", a_height(R, q, th, "knife") / MM, sk, False))
    rows.append(("C01-P105 roller given the knife-edge value", sk, sr, False))
    # C01-P106: R 55, q 10, roller 8, line 12 right
    R, q, Rr, e = 55 * MM, 10 * MM, 8 * MM, 12 * MM
    lo, hi, _, _ = a_extremes(R, q, "roller", e, Rr)
    klo, khi, _, _ = a_extremes(R, q, "knife", e)
    rows.append(("C01-P106 roller lift taken as 2q", 2 * q / MM, (hi - lo) / MM, False))
    rows.append(("C01-P106 rise taken as half a turn", 180.0, a_rise(R, q, "roller", e, Rr), True))
    rows.append(("C01-P106 roller lift given the knife-edge value", (khi - klo) / MM, (hi - lo) / MM, False))
    bad = 0
    for name, slip, ans, ang in rows:
        ok = not accepted(ans, slip, ang)
        bad += 0 if ok else 1
        print("  %-58s slip %10.4f  answer %10.4f %s  rejected: %s" % (name, slip, ans, "deg" if ang else "mm ", "yes" if ok else "NO"))
    assert bad == 0, "a slip falls inside the answer rule"
    print("  every slip rejected by the answer rule: yes (%d slips)" % len(rows))


if __name__ == "__main__":
    main()
