#!/usr/bin/env python3
"""Cams family (C01 to C05): independent reference numbers for the chapter master plan.

Pure Python standard library. Nothing here imports or copies the application's code.
Every quantity is found by two methods that share no formula, and the two must agree:
  method A  closed forms (motion-law formulas, rotation of the trace point, analytic normals and curvature);
  method B  numerical work on positions only: central differences, Simpson integration, three-point circles,
            and a "drop test" that lowers a follower onto the sampled cam profile until it touches.
Run:  py -3.11 -B ch04_reference.py > ch04_reference_output.txt      (any Python 3.8+ works)
The printed blocks are quoted in ../MASTER_PLAN.md (appendix B). The block headed "Largest disagreement"
lists the largest disagreement between the two methods for each quantity; the block added after it for plan
draft 1.1 lists its own, as does the
block added for draft 1.2. Lines already printed must not change or move: the topic specifications cite them.

Convention C-xy-ccw-v1 (a proposal of the plan): cam centre O at the origin, x right, y up, angles and
angular rates counter-clockwise positive, SI units inside. The cam turns counter-clockwise through the
cam angle theta. A translating follower moves along the line x = e, upward for positive displacement.
An oscillating follower has its pivot at P and its arm direction psi measured counter-clockwise from +x.
"""
import math
import sys

DEG = math.pi / 180.0
TAU = 2.0 * math.pi
MM = 1.0e-3
NPROFILE = 20000          # samples of a cam profile used by the drop tests
WORST = {}                # quantity -> largest disagreement between methods A and B
ORDER = []                # print order of the quantities


def note(quantity, a, b, scale):
    """Record |a - b| / scale for one quantity (relative to the stated natural scale)."""
    d = abs(a - b) / max(abs(scale), 1e-300)
    if quantity not in WORST:
        WORST[quantity] = 0.0
        ORDER.append(quantity)
    if d > WORST[quantity]:
        WORST[quantity] = d


# ------------------------------------------------------------------------------------------------
# Small tools
# ------------------------------------------------------------------------------------------------
def rot(v, a):
    c, s = math.cos(a), math.sin(a)
    return (c * v[0] - s * v[1], s * v[0] + c * v[1])


def kx(v):
    """k x v for a planar vector: a quarter turn counter-clockwise."""
    return (-v[1], v[0])


def add(p, q):
    return (p[0] + q[0], p[1] + q[1])


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def mul(k, v):
    return (k * v[0], k * v[1])


def dot(p, q):
    return p[0] * q[0] + p[1] * q[1]


def cross(p, q):
    return p[0] * q[1] - p[1] * q[0]


def norm(v):
    return math.hypot(v[0], v[1])


def unit(v):
    n = norm(v)
    return (v[0] / n, v[1] / n)


def golden_max(f, lo, hi, it=120):
    g = (math.sqrt(5.0) - 1.0) / 2.0
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc > fd:
            hi, d, fd = d, c, fc
            c = hi - g * (hi - lo)
            fc = f(c)
        else:
            lo, c, fc = c, d, fd
            d = lo + g * (hi - lo)
            fd = f(d)
    x = 0.5 * (lo + hi)
    return x, f(x)


def peak(f, lo, hi, n=720):
    """Largest value of f on [lo, hi]: a grid of n cells, then a golden-section refinement."""
    xs = [lo + (hi - lo) * i / n for i in range(n + 1)]
    vals = [f(x) for x in xs]
    i = max(range(n + 1), key=lambda j: vals[j])
    a, b = xs[max(i - 1, 0)], xs[min(i + 1, n)]
    x, v = golden_max(f, a, b)
    if vals[i] > v:
        x, v = xs[i], vals[i]
    return x, v


def bisect(f, lo, hi, it=200):
    flo = f(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (flo <= 0) == (fm <= 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def simpson(f, a, b, n=2000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3.0


def cdiff(f, x, h):
    return (f(x + h) - f(x - h)) / (2.0 * h)


def menger(p1, p2, p3):
    """Signed curvature of the circle through three points (positive for a counter-clockwise turn)."""
    a, b, c = norm(sub(p2, p1)), norm(sub(p3, p2)), norm(sub(p3, p1))
    return 2.0 * cross(sub(p2, p1), sub(p3, p1)) / (a * b * c)


def rule(title):
    print("=" * 100)
    print(title)


# ------------------------------------------------------------------------------------------------
# C02. Motion laws on the unit rise: f(0) = 0, f(1) = 1. Returns (f, f', f'', f''').
# ------------------------------------------------------------------------------------------------
def law_uv(u):
    return (u, 1.0, 0.0, 0.0)


def law_shm(u):
    p = math.pi
    return (0.5 * (1.0 - math.cos(p * u)), 0.5 * p * math.sin(p * u),
            0.5 * p * p * math.cos(p * u), -0.5 * p ** 3 * math.sin(p * u))


def law_par(u):
    """Uniform acceleration then uniform retardation (parabolic), change-over at mid-rise."""
    if u < 0.5:
        return (2.0 * u * u, 4.0 * u, 4.0, 0.0)
    return (1.0 - 2.0 * (1.0 - u) ** 2, 4.0 * (1.0 - u), -4.0, 0.0)


def law_cyc(u):
    w = TAU * u
    return (u - math.sin(w) / TAU, 1.0 - math.cos(w), TAU * math.sin(w), TAU * TAU * math.cos(w))


def law_345(u):
    return (10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5, 30 * u ** 2 - 60 * u ** 3 + 30 * u ** 4,
            60 * u - 180 * u ** 2 + 120 * u ** 3, 60 - 360 * u + 360 * u ** 2)


LAWS = {"UV": law_uv, "SHM": law_shm, "PAR": law_par, "CYC": law_cyc, "P345": law_345}
LAW_NAME = {"UV": "uniform velocity", "SHM": "simple harmonic", "PAR": "uniform acceleration and retardation",
            "CYC": "cycloidal", "P345": "3-4-5 polynomial"}
# closed-form peak coefficients: largest |f'|, largest |f''|, largest finite |f'''| inside the rise
PEAKS = {"UV": (1.0, 0.0, 0.0),
         "SHM": (math.pi / 2, math.pi ** 2 / 2, math.pi ** 3 / 2),
         "PAR": (2.0, 4.0, 0.0),
         "CYC": (2.0, TAU, TAU * TAU),
         "P345": (15.0 / 8.0, 10.0 / math.sqrt(3.0), 60.0)}
# what happens where the rise meets a dwell (u = 0 and u = 1) and inside the rise
JOIN = {"UV": "velocity steps at both ends: acceleration is infinite there (an impulse), not a finite number",
        "SHM": "acceleration steps at both ends: jerk is infinite there",
        "PAR": "acceleration steps at both ends and at mid-rise: jerk is infinite at three places",
        "CYC": "velocity and acceleration are zero at both ends: jerk stays finite everywhere",
        "P345": "velocity and acceleration are zero at both ends: jerk steps (finite) at both ends"}


def check_laws():
    rule("C02 motion laws on the unit rise: closed form (A) against differences and integrals (B)")
    hstep = 1.0e-5
    for key in ("UV", "SHM", "PAR", "CYC", "P345"):
        f = LAWS[key]
        us = [i / 20.0 for i in range(1, 20)]
        if key == "PAR":
            us = [u for u in us if abs(u - 0.5) > 1e-9]
        for u in us:
            v = f(u)
            note("law velocity coefficient f' (closed form vs central difference of f)",
                 v[1], cdiff(lambda x: f(x)[0], u, hstep), 1.0)
            note("law acceleration coefficient f'' (closed form vs central difference of f')",
                 v[2], cdiff(lambda x: f(x)[1], u, hstep), 1.0)
            note("law jerk coefficient f''' (closed form vs central difference of f'')",
                 v[3], cdiff(lambda x: f(x)[2], u, hstep), 1.0)
        # integrals over the two halves separately so that the parabolic change-over is an end point
        for a, b in ((0.0, 0.5), (0.5, 1.0)):
            eps = 1e-12
            note("law displacement f (closed form vs Simpson integral of f')",
                 f(b - eps)[0] - f(a + eps)[0], simpson(lambda x: f(x)[1], a + eps, b - eps), 1.0)
            note("law velocity f' (closed form vs Simpson integral of f'')",
                 f(b - eps)[1] - f(a + eps)[1], simpson(lambda x: f(x)[2], a + eps, b - eps), 1.0)
        # peaks by search
        e = 1e-9
        _, pv = peak(lambda x: abs(f(x)[1]), e, 1 - e)
        _, pa = peak(lambda x: abs(f(x)[2]), e, 1 - e)
        _, pj = peak(lambda x: abs(f(x)[3]), e, 1 - e)
        cv, ca, cj = PEAKS[key]
        note("law peak coefficients (closed-form constant vs grid and golden-section search)", cv, pv, 1.0)
        note("law peak coefficients (closed-form constant vs grid and golden-section search)", ca, pa, 1.0)
        note("law peak coefficients (closed-form constant vs grid and golden-section search)", cj, pj, max(cj, 1.0))
        print("  %-4s %-37s peak f' %.6f  peak |f''| %.6f  peak finite |f'''| %.6f" %
              (key, LAW_NAME[key], cv, ca, cj))
        print("       f''(0+) = %+.6f, f''(1-) = %+.6f; %s" % (f(1e-12)[2], f(1 - 1e-12)[2], JOIN[key]))
    u345 = (3.0 - math.sqrt(3.0)) / 6.0
    print("  3-4-5 polynomial: peak f'' at u = (3 - sqrt 3)/6 = %.6f, value 10/sqrt 3 = %.6f; f'''(0.5) = %.1f"
          % (u345, law_345(u345)[2], law_345(0.5)[3]))


class Motion:
    """A rise-dwell-return program on one cam turn. Amplitude h in metres (or radians for a swinging follower).
    segs: list of (kind, angle in radians, law key or None) with kind 'rise', 'dwell' or 'return'."""

    def __init__(self, h, segs):
        self.h = h
        self.segs = segs
        total = sum(b for _, b, _ in segs)
        assert abs(total - TAU) < 1e-9, "segments must add to one turn"
        self.bounds = []
        start, level = 0.0, 0.0
        for kind, beta, key in segs:
            self.bounds.append((start, start + beta, kind, key, level))
            if kind == "rise":
                level = h
            elif kind == "return":
                level = 0.0
            start += beta

    def at(self, th):
        """(s, s', s'', s''') with primes meaning d/d(theta), theta in radians. At a join: the value on the
        segment that starts there."""
        th = th % TAU
        for lo, hi, kind, key, level in self.bounds:
            if lo <= th < hi or (hi >= TAU - 1e-12 and th >= lo):
                if kind == "dwell":
                    return (level, 0.0, 0.0, 0.0)
                beta = hi - lo
                f = LAWS[key]((th - lo) / beta)
                h = self.h
                if kind == "rise":
                    return (h * f[0], h * f[1] / beta, h * f[2] / beta ** 2, h * f[3] / beta ** 3)
                return (h * (1.0 - f[0]), -h * f[1] / beta, -h * f[2] / beta ** 2, -h * f[3] / beta ** 3)
        raise ValueError(th)

    def interior(self, pad=1e-9):
        """Open intervals of the moving segments (used for peak searches)."""
        return [(lo + pad, hi - pad, kind) for lo, hi, kind, _, _ in self.bounds if kind != "dwell"]

    def all_intervals(self, pad=1e-9):
        return [(lo + pad, hi - pad, kind) for lo, hi, kind, _, _ in self.bounds]


def program(h, *segs):
    return Motion(h, [(k, a * DEG, key) for k, a, key in segs])


def check_angles(n=24):
    """Test angles that never fall on a join of the programs used here (joins are multiples of 5 degrees)."""
    return [(360.0 / n) * (i + 0.5) * DEG + 0.4 * DEG for i in range(n)]


# ------------------------------------------------------------------------------------------------
# Drop tests (method B): lower a follower onto a sampled profile, cam turned through theta.
# ------------------------------------------------------------------------------------------------
def _vertex(vm, v0, vp):
    """Largest value of the parabola through three equally spaced samples, and its offset in samples."""
    den = vm - 2.0 * v0 + vp
    if den >= 0.0:
        return v0, 0.0
    t = 0.5 * (vm - vp) / den
    return v0 - 0.125 * (vp - vm) ** 2 / den, t


def drop_roller(pts, th, e, Rr):
    """Height of the roller centre on the line x = e when the roller rests on the profile."""
    c, s = math.cos(th), math.sin(th)
    vals = []
    r2 = Rr * Rr
    for px, py in pts:
        gx = c * px - s * py
        gy = s * px + c * py
        dx = gx - e
        if gy > 0.0 and dx * dx < r2:
            vals.append(gy + math.sqrt(r2 - dx * dx))
        else:
            vals.append(-1.0e9)
    n = len(vals)
    i = max(range(n), key=lambda j: vals[j])
    vm, vp = vals[i - 1], vals[(i + 1) % n]
    if vm < -1.0e8 or vp < -1.0e8:
        return vals[i]
    return _vertex(vm, vals[i], vp)[0]


def drop_flat(pts, th):
    """Height of a horizontal flat face resting on the profile, and the x of the touching point."""
    c, s = math.cos(th), math.sin(th)
    gxs, gys = [], []
    for px, py in pts:
        gxs.append(c * px - s * py)
        gys.append(s * px + c * py)
    n = len(gys)
    i = max(range(n), key=lambda j: gys[j])
    y, t = _vertex(gys[i - 1], gys[i], gys[(i + 1) % n])
    xm, x0, xp = gxs[i - 1], gxs[i], gxs[(i + 1) % n]
    x = x0 + 0.5 * t * (xp - xm) + 0.5 * t * t * (xp - 2.0 * x0 + xm)
    return y, x


def drop_knife(pts, th, e):
    """Height at which the profile crosses the line x = e above the cam centre."""
    c, s = math.cos(th), math.sin(th)
    best = -1.0e9
    n = len(pts)
    px, py = pts[-1]
    gx0, gy0 = c * px - s * py - e, s * px + c * py
    for i in range(n):
        px, py = pts[i]
        gx1, gy1 = c * px - s * py - e, s * px + c * py
        if (gx0 <= 0.0) != (gx1 <= 0.0) and gy0 + gy1 > 0.0:
            y = gy0 + (gy1 - gy0) * (0.0 - gx0) / (gx1 - gx0)
            best = max(best, y)
        gx0, gy0 = gx1, gy1
    return best


def drop_osc(pts, th, P, L, Rr, sig):
    """Arm direction psi at which a roller on an arm of length L about P first touches the profile, coming in
    from the lifted side (sig = +1: lift is counter-clockwise)."""
    c, s = math.cos(th), math.sin(th)
    vals = []
    for px, py in pts:
        dx = c * px - s * py - P[0]
        dy = s * px + c * py - P[1]
        D = math.hypot(dx, dy)
        if abs(L - Rr) < D < L + Rr:
            alpha = math.atan2(dy, dx)
            delta = math.acos((L * L + D * D - Rr * Rr) / (2.0 * L * D))
            vals.append(sig * (alpha + sig * delta))
        else:
            vals.append(-1.0e9)
    n = len(vals)
    i = max(range(n), key=lambda j: vals[j])
    vm, vp = vals[i - 1], vals[(i + 1) % n]
    if vm < -1.0e8 or vp < -1.0e8:
        return sig * vals[i]
    return sig * _vertex(vm, vals[i], vp)[0]


# ------------------------------------------------------------------------------------------------
# C01. A circular disc turning about a point off its centre (eccentric cam). No motion law is needed.
# Disc radius R, eccentricity ecc (distance from the cam centre O to the disc centre). At theta = 0 the
# disc centre is straight below O, so an in-line follower is at its lowest.
# ------------------------------------------------------------------------------------------------
def disc_height(R, ecc, th, kind, e=0.0, Rr=0.0):
    """Method A. Height above O of the trace point (knife edge, roller centre) or of the flat face."""
    cx, cy = ecc * math.sin(th), -ecc * math.cos(th)
    if kind == "flat":
        return cy + R
    Re = R + (Rr if kind == "roller" else 0.0)
    return cy + math.sqrt(Re * Re - (e - cx) ** 2)


def disc_points(R, ecc, n=NPROFILE):
    return [(R * math.cos(TAU * i / n), -ecc + R * math.sin(TAU * i / n)) for i in range(n)]


def disc_lowest(R, ecc, kind, e=0.0, Rr=0.0):
    if kind == "flat":
        return R - ecc
    Re = R + (Rr if kind == "roller" else 0.0)
    return math.sqrt((Re - ecc) ** 2 - e * e)


def disc_highest(R, ecc, kind, e=0.0, Rr=0.0):
    if kind == "flat":
        return R + ecc
    Re = R + (Rr if kind == "roller" else 0.0)
    return math.sqrt((Re + ecc) ** 2 - e * e)


def block_c01():
    rule("C01 preset: circular disc cam, radius 40 mm, turning about a point 10 mm from its centre; roller 10 mm")
    R, ecc, Rr = 40 * MM, 10 * MM, 10 * MM
    print("  base circle radius R - ecc = %.3f mm; prime circle radius (roller) = %.3f mm; lift = 2 ecc = %.3f mm"
          % ((R - ecc) / MM, (R - ecc + Rr) / MM, 2 * ecc / MM))
    print("  pitch curve of the roller follower: a circle of radius R + Rr = %.3f mm about the disc centre"
          % ((R + Rr) / MM))
    pts = disc_points(R, ecc)
    print("  displacement above the lowest position, in-line follower (mm):")
    print("    cam angle   knife edge    roller 10    flat face")
    for deg in range(0, 361, 30):
        th = deg * DEG
        row = []
        for kind in ("knife", "roller", "flat"):
            row.append((disc_height(R, ecc, th, kind, 0.0, Rr) - disc_lowest(R, ecc, kind, 0.0, Rr)) / MM)
        print("    %7d   %10.4f   %10.4f   %10.4f" % (deg, row[0], row[1], row[2]))
    for th in check_angles(12):
        a = disc_height(R, ecc, th, "knife")
        note("C01 disc cam, follower height (closed form vs drop test)", a, drop_knife(pts, th, 0.0), 2 * ecc)
        a = disc_height(R, ecc, th, "roller", 0.0, Rr)
        note("C01 disc cam, follower height (closed form vs drop test)", a, drop_roller(pts, th, 0.0, Rr), 2 * ecc)
        a = disc_height(R, ecc, th, "flat")
        note("C01 disc cam, follower height (closed form vs drop test)", a, drop_flat(pts, th)[0], 2 * ecc)
        a = disc_height(R, ecc, th, "knife", 10 * MM)
        note("C01 disc cam, follower height (closed form vs drop test)", a, drop_knife(pts, th, 10 * MM), 2 * ecc)
        a = disc_height(R, ecc, th, "roller", 10 * MM, Rr)
        note("C01 disc cam, follower height (closed form vs drop test)", a, drop_roller(pts, th, 10 * MM, Rr),
             2 * ecc)
    # where the three followers differ most
    for kind in ("knife", "roller"):
        f = lambda th, k=kind: abs((disc_height(R, ecc, th, "flat") - (R - ecc))
                                   - (disc_height(R, ecc, th, k, 0.0, Rr) - disc_lowest(R, ecc, k, 0.0, Rr)))
        x, v = peak(f, 0.0, math.pi)
        print("  largest gap between the flat face and the %s: %.4f mm at %.2f deg" % (kind, v / MM, x / DEG))
    # offset
    print("  follower line moved 10 mm to the right (offset e = 10 mm):")
    for kind in ("knife", "roller", "flat"):
        lo, hi = disc_lowest(R, ecc, kind, 10 * MM, Rr), disc_highest(R, ecc, kind, 10 * MM, Rr)
        f = lambda th, k=kind: disc_height(R, ecc, th, k, 10 * MM, Rr)
        xh, vh = peak(f, 0.0, TAU)
        xl, vl = peak(lambda th: -f(th), -math.pi, math.pi)
        note("C01 disc cam, lift with offset (closed form vs search over one turn)", hi - lo, vh + vl, 2 * ecc)
        print("    %-6s lowest %.4f mm at %.3f deg, highest %.4f mm at %.3f deg, lift %.4f mm, rise takes %.3f deg"
              % (kind, lo / MM, (xl % TAU) / DEG, hi / MM, xh / DEG, (hi - lo) / MM, ((xh - xl) % TAU) / DEG))
    print("  C01 cases")
    print("    C01-W1 disc 40, ecc 10, roller 10, in line: base %.1f, prime %.1f, pitch circle %.1f, lift %.1f mm;"
          % (30.0, 40.0, 50.0, 20.0))
    for deg in (60, 90, 120):
        print("      roller displacement at %d deg = %.4f mm" %
              (deg, (disc_height(R, ecc, deg * DEG, "roller", 0, Rr) - disc_lowest(R, ecc, "roller", 0, Rr)) / MM))
    R2, e2, r2 = 60 * MM, 15 * MM, 12 * MM
    print("    C01-P1 disc 60, ecc 15, roller 12, in line: base %.3f, prime %.3f, pitch circle %.3f, lift %.3f mm"
          % ((R2 - e2) / MM, (R2 - e2 + r2) / MM, (R2 + r2) / MM, 2 * e2 / MM))
    print("      at 90 deg: knife %.4f mm, roller %.4f mm; flat face at 120 deg: %.4f mm" % (
        (disc_height(R2, e2, 90 * DEG, "knife") - disc_lowest(R2, e2, "knife")) / MM,
        (disc_height(R2, e2, 90 * DEG, "roller", 0, r2) - disc_lowest(R2, e2, "roller", 0, r2)) / MM,
        (disc_height(R2, e2, 120 * DEG, "flat") - (R2 - e2)) / MM))
    R3, e3, off = 50 * MM, 12 * MM, 15 * MM
    lo, hi = disc_lowest(R3, e3, "knife", off), disc_highest(R3, e3, "knife", off)
    f = lambda th: disc_height(R3, e3, th, "knife", off)
    xh, _ = peak(f, 0.0, TAU)
    xl, _ = peak(lambda th: -f(th), -math.pi, math.pi)
    print("    C01-P2 disc 50, ecc 12, knife edge offset 15: base %.3f mm; lowest %.4f, highest %.4f, lift %.4f mm"
          % ((R3 - e3) / MM, lo / MM, hi / MM, (hi - lo) / MM))
    print("      lowest at %.3f deg, highest at %.3f deg: the rise takes %.3f deg and the return %.3f deg;"
          % ((xl % TAU) / DEG, xh / DEG, ((xh - xl) % TAU) / DEG, 360.0 - ((xh - xl) % TAU) / DEG))
    print("      in line the lift would be %.3f mm and both strokes 180 deg; a flat face gives %.3f mm at any offset"
          % (2 * e3 / MM, 2 * e3 / MM))


# ------------------------------------------------------------------------------------------------
# C03. Translating follower on the line x = e. Rp is the prime-circle radius (base + roller; base for a knife).
# ------------------------------------------------------------------------------------------------
def tr_trace(m, Rp, e, th):
    return (e, math.sqrt(Rp * Rp - e * e) + m.at(th)[0])


def tr_pitch_cam(m, Rp, e, th):
    return rot(tr_trace(m, Rp, e, th), -th)


def tr_phi(m, Rp, e, th):
    """Method A. Signed pressure angle: tan(phi) = (s' - e) / (sqrt(Rp^2 - e^2) + s)."""
    s, s1, _, _ = m.at(th)
    return math.atan2(s1 - e, math.sqrt(Rp * Rp - e * e) + s)


def tr_phi_numeric(m, Rp, e, th, d=1.0e-5):
    """Method B. Tangent of the pitch curve by central difference in the cam frame, turned back to the ground."""
    a, b = tr_pitch_cam(m, Rp, e, th - d), tr_pitch_cam(m, Rp, e, th + d)
    t = rot(mul(1.0 / (2.0 * d), sub(b, a)), th)
    n_out = (-t[1], t[0])
    return math.atan2(-n_out[0], n_out[1])


def tr_kappa(m, Rp, e, th):
    """Method A. Curvature of the pitch curve, positive where it is convex (bulging away from the cam centre)."""
    s, s1, s2, _ = m.at(th)
    r = math.sqrt(Rp * Rp - e * e) + s
    num = r * (s2 - r) - (s1 - e) * (2.0 * s1 - e)
    return -num / (r * r + (s1 - e) ** 2) ** 1.5


def tr_kappa_numeric(m, Rp, e, th, d=3.0e-4):
    return -menger(tr_pitch_cam(m, Rp, e, th - d), tr_pitch_cam(m, Rp, e, th), tr_pitch_cam(m, Rp, e, th + d))


def tr_roller_profile(m, Rp, e, Rr, th):
    """Method A. Cam profile point (cam frame) that touches the roller when the cam angle is th."""
    s, s1, _, _ = m.at(th)
    d = math.sqrt(Rp * Rp - e * e)
    n_out = unit((e - s1, d + s))
    return rot(sub((e, d + s), mul(Rr, n_out)), -th)


def flat_profile(m, Rb, th):
    """Method A. Cam profile point (cam frame) that touches a horizontal flat face: (s', Rb + s) in the ground."""
    s, s1, _, _ = m.at(th)
    return rot((s1, Rb + s), -th)


def sample(fn, n=NPROFILE):
    return [fn(TAU * i / n) for i in range(n)]


def phi_peaks(phi, m):
    """Largest |pressure angle| on each moving segment: list of (kind, angle, value)."""
    out = []
    for lo, hi, kind in m.interior():
        x, v = peak(lambda th: abs(phi(th)), lo, hi)
        out.append((kind, x, v))
    return out


def kappa_peak(kap, m):
    """Largest convex curvature over the turn (smallest convex radius), searched segment by segment."""
    best = (0.0, -1.0e9)
    for lo, hi, _ in m.all_intervals():
        x, v = peak(kap, lo, hi)
        if v > best[1]:
            best = (x, v)
    return best


def kappa_min(kap, m):
    best = (0.0, 1.0e9)
    for lo, hi, _ in m.all_intervals():
        x, v = peak(lambda th: -kap(th), lo, hi)
        if -v < best[1]:
            best = (x, -v)
    return best


CHAPTER = program(20 * MM, ("rise", 120, "SHM"), ("dwell", 60, None), ("return", 90, "SHM"), ("dwell", 90, None))
BRIEF = program(20 * MM, ("rise", 120, "SHM"), ("dwell", 60, None), ("return", 60, "SHM"), ("dwell", 120, None))


def check_translating(tag, m, Rb, Rr, e, flat_ok=True):
    """Two-method checks for one roller cam, and the knife-edge and flat-face cams on the same program.
    flat_ok=False: the flat-face profile is known to turn back on itself (Rb + s + s'' < 0 somewhere), so a flat
    face cannot follow it; its drop test is then reported as a finding and kept out of the agreement figures."""
    Rp = Rb + Rr
    d = math.sqrt(Rp * Rp - e * e)
    roller = sample(lambda th: tr_roller_profile(m, Rp, e, Rr, th))
    knife = sample(lambda th: tr_pitch_cam(m, Rb, e, th))
    flat = sample(lambda th: flat_profile(m, Rb, th))
    dk = math.sqrt(Rb * Rb - e * e)
    worst = [0.0, 0.0, 0.0]
    for th in check_angles():
        s, s1, s2, _ = m.at(th)
        yr = drop_roller(roller, th, e, Rr)
        yk = drop_knife(knife, th, e)
        note("C03 follower displacement recovered from the profile (program vs drop test)", d + s, yr, m.h)
        note("C03 follower displacement recovered from the profile (program vs drop test)", dk + s, yk, m.h)
        worst[0] = max(worst[0], abs(d + s - yr))
        worst[1] = max(worst[1], abs(dk + s - yk))
        y, x = drop_flat(flat, th)
        worst[2] = max(worst[2], abs(Rb + s - y))
        dd = 3.0e-4
        kf = -menger(flat_profile(m, Rb, th - dd), flat_profile(m, Rb, th), flat_profile(m, Rb, th + dd))
        # a circle through three points has no sign, so the comparison is with |Rb + s + s''|
        note("C05 flat-face profile radius (|Rb + s + s''| vs circle through three points)",
             abs(Rb + s + s2), 1.0 / kf, Rb)
        if flat_ok:
            note("C03 follower displacement recovered from the profile (program vs drop test)", Rb + s, y, m.h)
            note("C03 flat-face contact offset (s' vs touching point of the drop test)", s1, x, m.h)
        note("C03 pressure angle (formula vs numeric normal of the pitch curve), rad",
             tr_phi(m, Rp, e, th), tr_phi_numeric(m, Rp, e, th), 1.0)
        ka = tr_kappa(m, Rp, e, th)
        note("C05 pitch-curve curvature (closed form vs circle through three points)",
             ka, tr_kappa_numeric(m, Rp, e, th), 1.0 / Rp)
    print("  [%s] two-method checks at %d cam angles; drop test against the program: roller %.1e m, knife edge "
          "%.1e m, flat face %.1e m%s" % (tag, len(check_angles()), worst[0], worst[1], worst[2],
                                          "" if flat_ok else " (flat face cannot follow: see below)"))


def describe_roller(tag, m, Rb, Rr, e, stations=range(0, 360, 30)):
    Rp = Rb + Rr
    d = math.sqrt(Rp * Rp - e * e)
    print("  [%s] base %.1f, roller %.1f, prime %.1f mm, offset %.1f mm, start height of the trace point %.4f mm"
          % (tag, Rb / MM, Rr / MM, Rp / MM, e / MM, d / MM))
    print("    cam deg     s mm    s' mm/rad  trace-point radius mm  pressure deg   pitch rho mm")
    for deg in stations:
        th = deg * DEG
        s, s1, _, _ = m.at(th)
        k = tr_kappa(m, Rp, e, th)
        rho = "%10.3f" % (1.0 / k / MM) if abs(k) > 1e-9 else "  straight"
        print("    %7d  %8.4f  %9.4f  %12.4f  %15.3f  %s"
              % (deg, s / MM, s1 / MM, norm(tr_trace(m, Rp, e, th)) / MM, tr_phi(m, Rp, e, th) / DEG, rho))
    for kind, x, v in phi_peaks(lambda th: tr_phi(m, Rp, e, th), m):
        xg, vg = max(((lo + (hi - lo) * i / 20000.0, abs(tr_phi(m, Rp, e, lo + (hi - lo) * i / 20000.0)))
                      for lo, hi, kk in m.interior() if kk == kind for i in range(20001)), key=lambda t: t[1])
        note("C03/C05 largest pressure angle (golden-section vs a 20001-point grid), rad", v, vg, 1.0)
        print("    largest pressure angle on the %s: %.3f deg at cam angle %.2f deg" % (kind, v / DEG, x / DEG))
    xk, vk = kappa_peak(lambda th: tr_kappa(m, Rp, e, th), m)
    xm, vm = kappa_min(lambda th: tr_kappa(m, Rp, e, th), m)
    print("    smallest convex radius of the pitch curve: %.3f mm at %.2f deg (roller %.1f mm: profile radius %.3f mm)"
          % (1.0 / vk / MM, xk / DEG, Rr / MM, (1.0 / vk - Rr) / MM))
    print("    least curvature of the pitch curve: %+.4f per m at %.2f deg (%s)"
          % (vm, xm / DEG, "hollow there" if vm < -1e-9 else "never hollow"))
    return 1.0 / vk


def describe_flat(tag, m, Rb, stations=range(0, 360, 30)):
    print("  [%s] flat-face follower on the same program, base %.1f mm" % (tag, Rb / MM))
    print("    cam deg     s mm   contact offset s' mm   profile radius Rb + s + s'' mm")
    for deg in stations:
        s, s1, s2, _ = m.at(deg * DEG)
        print("    %7d  %8.4f  %12.4f  %18.4f" % (deg, s / MM, s1 / MM, (Rb + s + s2) / MM))
    hi = max(peak(lambda th: m.at(th)[1], lo, up)[1] for lo, up, _ in m.interior())
    lo_ = max(peak(lambda th: -m.at(th)[1], lo, up)[1] for lo, up, _ in m.interior())
    worst = min(-peak(lambda th: -(m.at(th)[0] + m.at(th)[2]), lo, up)[1] for lo, up, _ in m.all_intervals())
    print("    contact travels %.4f mm to the right (rise) and %.4f mm to the left (return): face at least %.4f mm"
          % (hi / MM, lo_ / MM, (hi + lo_) / MM))
    print("    smallest s + s'' = %.4f mm, so the profile radius is at least %.4f mm; base must exceed %.4f mm"
          % (worst / MM, (Rb + worst) / MM, -worst / MM))


def block_c03():
    rule("C03 preset: the chapter cam. Base 30, roller 10 mm, lift 20 mm; rise 0-120 deg (simple harmonic), dwell"
         " to 180,\n  return 180-270 deg (simple harmonic), dwell to 360. Cam counter-clockwise, follower in line.")
    check_translating("chapter cam, in line", CHAPTER, 30 * MM, 10 * MM, 0.0)
    describe_roller("C03-W1 chapter cam, roller in line", CHAPTER, 30 * MM, 10 * MM, 0.0)
    print("  [C03-W1] roller-cam profile points in the cam frame (mm), cam angle measured back from the start line:")
    for deg in range(0, 360, 30):
        q = tr_roller_profile(CHAPTER, 40 * MM, 0.0, 10 * MM, deg * DEG)
        print("    %4d deg: (%8.3f, %8.3f), radius %.3f" % (deg, q[0] / MM, q[1] / MM, norm(q) / MM))
    describe_flat("C03-W2 chapter cam, flat face", CHAPTER, 30 * MM)
    print("  [knife edge on the chapter program, base 30] the profile is the pitch curve; pressure angle:")
    for kind, x, v in phi_peaks(lambda th: tr_phi(CHAPTER, 30 * MM, 0.0, th), CHAPTER):
        print("    largest on the %s: %.3f deg at %.2f deg" % (kind, v / DEG, x / DEG))
    print("  offset on the chapter roller cam (cam counter-clockwise; e > 0 is a follower line right of the centre):")
    for e_mm in (-10, -5, 0, 5, 10):
        pk = phi_peaks(lambda th: tr_phi(CHAPTER, 40 * MM, e_mm * MM, th), CHAPTER)
        print("    e = %+3d mm: largest pressure angle on the rise %.3f deg, on the return %.3f deg; start height %.4f mm"
              % (e_mm, pk[0][2] / DEG, pk[1][2] / DEG, math.sqrt(40.0 ** 2 - e_mm ** 2)))
    check_translating("chapter cam, offset 10", CHAPTER, 30 * MM, 10 * MM, 10 * MM)
    # practice cases
    p1 = program(30 * MM, ("rise", 150, "PAR"), ("dwell", 30, None), ("return", 120, "SHM"), ("dwell", 60, None))
    check_translating("C03-P1", p1, 25 * MM, 8 * MM, 8 * MM)
    describe_roller("C03-P1 base 25, roller 8, offset 8, lift 30; rise 150 (uniform acc. and ret.), dwell 30, "
                    "return 120 (SHM), dwell 60", p1, 25 * MM, 8 * MM, 8 * MM)
    p2 = program(25 * MM, ("rise", 90, "UV"), ("dwell", 90, None), ("return", 120, "SHM"), ("dwell", 60, None))
    print("  [C03-P2 knife edge in line, base 20, lift 25; rise 90 (uniform velocity), dwell 90, return 120 (SHM), "
          "dwell 60]")
    print("    cam deg     s mm   profile radius mm   pressure deg")
    for deg in range(0, 360, 30):
        s, s1, _, _ = p2.at(deg * DEG)
        print("    %7d  %8.4f  %12.4f  %12.3f" % (deg, s / MM, (20 * MM + s) / MM, tr_phi(p2, 20 * MM, 0.0, deg * DEG) / DEG))
    print("    just before 90 deg (end of the uniform rise): pressure angle %.3f deg"
          % (tr_phi(p2, 20 * MM, 0.0, 90 * DEG - 1e-9) / DEG))
    for kind, x, v in phi_peaks(lambda th: tr_phi(p2, 20 * MM, 0.0, th), p2):
        print("    largest on the %s: %.3f deg at %.2f deg" % (kind, v / DEG, x / DEG))
    knife = sample(lambda th: tr_pitch_cam(p2, 20 * MM, 0.0, th))
    for th in check_angles():
        note("C03 follower displacement recovered from the profile (program vs drop test)",
             20 * MM + p2.at(th)[0], drop_knife(knife, th, 0.0), p2.h)


# ------------------------------------------------------------------------------------------------
# C04. Oscillating roller follower. Pivot P, arm length L, arm direction psi = psi0 + sig * swing(theta).
# ------------------------------------------------------------------------------------------------
def osc_start(c, L, Rp):
    """Arm direction at the lowest position for a pivot at (-c, 0): the roller centre is on the prime circle."""
    return math.acos((c * c + L * L - Rp * Rp) / (2.0 * c * L))


def osc_state(m, P, L, psi0, sig, th):
    """Method A. Roller centre, outward unit normal of the pitch curve, signed pressure angle and convex curvature."""
    lam, l1, l2, _ = m.at(th)
    psi = psi0 + sig * lam
    a = (math.cos(psi), math.sin(psi))
    ka = kx(a)
    C = add(P, mul(L, a))
    C1 = mul(sig * l1 * L, ka)
    C2 = sub(mul(sig * l2 * L, ka), mul(l1 * l1 * L, a))
    DC = sub(C1, kx(C))                       # tangent of the pitch curve, seen from the ground
    D2C = sub(sub(C2, mul(2.0, kx(C1))), C)
    n_out = unit((-DC[1], DC[0]))
    if dot(n_out, C) < 0.0:
        n_out = mul(-1.0, n_out)
    tf = mul(sig, ka)                         # the way the roller centre travels when the follower lifts
    phi = math.atan2(dot(n_out, a), dot(n_out, tf))
    kap = -cross(DC, D2C) / norm(DC) ** 3
    return dict(psi=psi, C=C, n=n_out, phi=phi, kappa=kap, lam=lam, l1=l1, l2=l2)


def osc_pitch_cam(m, P, L, psi0, sig, th):
    lam = m.at(th)[0]
    psi = psi0 + sig * lam
    return rot(add(P, mul(L, (math.cos(psi), math.sin(psi)))), -th)


def osc_phi_numeric(m, P, L, psi0, sig, th, d=1.0e-5):
    """Method B. Normal of the pitch curve from a central difference; no rate formula is used."""
    a_, b_ = osc_pitch_cam(m, P, L, psi0, sig, th - d), osc_pitch_cam(m, P, L, psi0, sig, th + d)
    t = rot(mul(1.0 / (2.0 * d), sub(b_, a_)), th)
    psi = psi0 + sig * m.at(th)[0]
    a = (math.cos(psi), math.sin(psi))
    C = add(P, mul(L, a))
    n_out = unit((-t[1], t[0]))
    if dot(n_out, C) < 0.0:
        n_out = mul(-1.0, n_out)
    return math.atan2(dot(n_out, a), dot(n_out, mul(sig, kx(a))))


def osc_profile(m, P, L, psi0, sig, Rr, th):
    st = osc_state(m, P, L, psi0, sig, th)
    return rot(sub(st["C"], mul(Rr, st["n"])), -th)


def check_osc(tag, m, c, L, Rb, Rr):
    P, sig = (-c, 0.0), +1
    psi0 = osc_start(c, L, Rb + Rr)
    prof = sample(lambda th: osc_profile(m, P, L, psi0, sig, Rr, th))
    for th in check_angles():
        st = osc_state(m, P, L, psi0, sig, th)
        note("C04 follower swing recovered from the profile (program vs drop test), rad",
             st["psi"], drop_osc(prof, th, P, L, Rr, sig), m.h)
        note("C04 pressure angle (vector formula vs numeric normal of the pitch curve), rad",
             st["phi"], osc_phi_numeric(m, P, L, psi0, sig, th), 1.0)
        dd = 3.0e-4
        kn = -menger(osc_pitch_cam(m, P, L, psi0, sig, th - dd), osc_pitch_cam(m, P, L, psi0, sig, th),
                     osc_pitch_cam(m, P, L, psi0, sig, th + dd))
        note("C04 pitch-curve curvature (closed form vs circle through three points)", st["kappa"], kn,
             1.0 / (Rb + Rr))
    print("  [%s] two-method checks done at %d cam angles" % (tag, len(check_angles())))
    return P, sig, psi0


def describe_osc(tag, m, c, L, Rb, Rr, stations=range(0, 360, 30)):
    P, sig, psi0 = check_osc(tag, m, c, L, Rb, Rr)
    Rp = Rb + Rr
    C0 = add(P, mul(L, (math.cos(psi0), math.sin(psi0))))
    print("  [%s] pivot (%.1f, 0) mm, arm %.1f mm, base %.1f, roller %.1f, prime %.1f mm, swing %.3f deg"
          % (tag, -c / MM, L / MM, Rb / MM, Rr / MM, Rp / MM, m.h / DEG))
    print("    start: arm direction %.4f deg, roller centre (%.4f, %.4f) mm, angle O-C-P = %.3f deg"
          % (psi0 / DEG, C0[0] / MM, C0[1] / MM,
             math.acos(dot(unit(mul(-1.0, C0)), unit(sub(P, C0)))) / DEG))
    print("    cam deg  swing deg  arm deg  roller centre mm        radius mm  pressure deg  pitch rho mm")
    for deg in stations:
        st = osc_state(m, P, L, psi0, sig, deg * DEG)
        k = st["kappa"]
        rho = "%10.3f" % (1.0 / k / MM) if abs(k) > 1e-9 else "  straight"
        print("    %7d  %9.4f  %7.3f  (%8.3f, %8.3f)  %9.4f  %12.3f  %s"
              % (deg, st["lam"] / DEG, st["psi"] / DEG, st["C"][0] / MM, st["C"][1] / MM, norm(st["C"]) / MM,
                 st["phi"] / DEG, rho))
    phi = lambda th: osc_state(m, P, L, psi0, sig, th)["phi"]
    for kind, x, v in phi_peaks(phi, m):
        print("    largest pressure angle on the %s: %.3f deg at cam angle %.2f deg" % (kind, v / DEG, x / DEG))
    kap = lambda th: osc_state(m, P, L, psi0, sig, th)["kappa"]
    xk, vk = kappa_peak(kap, m)
    print("    smallest convex radius of the pitch curve: %.3f mm at %.2f deg (profile radius %.3f mm)"
          % (1.0 / vk / MM, xk / DEG, (1.0 / vk - Rr) / MM))
    top = osc_state(m, P, L, psi0, sig, 150 * DEG)
    print("    full swing: roller centre radius %.4f mm (radial gain %.4f mm); arc travelled L x swing = %.4f mm"
          % (norm(top["C"]) / MM, (norm(top["C"]) - Rp) / MM, L * m.h / MM))
    return P, sig, psi0


def block_c04():
    rule("C04 preset: swinging roller follower on the chapter program. Pivot 85 mm left of the cam centre, arm 75 mm,"
         "\n  base 30, roller 10 mm (prime 40 mm), swing 15 deg, same angles and law as the chapter cam.")
    m = program(15 * DEG, ("rise", 120, "SHM"), ("dwell", 60, None), ("return", 90, "SHM"), ("dwell", 90, None))
    P, sig, psi0 = describe_osc("C04-W1", m, 85 * MM, 75 * MM, 30 * MM, 10 * MM)
    print("    40-75-85 is a right triangle (%.1f = %.1f): at the start the arm is at right angles to the line O-C"
          % (40.0 ** 2 + 75.0 ** 2, 85.0 ** 2))
    print("  [C04-W1] cam profile points in the cam frame (mm):")
    for deg in range(0, 360, 30):
        q = osc_profile(m, P, 75 * MM, psi0, sig, 10 * MM, deg * DEG)
        print("    %4d deg: (%8.3f, %8.3f), radius %.3f" % (deg, q[0] / MM, q[1] / MM, norm(q) / MM))
    # reversed cam: same profile law laid out the other way round = same program with the cam clockwise.
    # A clockwise cam seen in a mirror (y -> -y) is a counter-clockwise cam with the follower below; the simplest
    # honest statement is computed directly: turn the cam the other way and read the pressure angle.
    def phi_rev(th):
        lam, l1, _, _ = m.at(th)
        psi = psi0 + lam
        a = (math.cos(psi), math.sin(psi))
        C = add(P, mul(75 * MM, a))
        DC = add(mul(l1 * 75 * MM, kx(a)), kx(C))     # cam clockwise: the cam-frame tangent uses +k x C
        n_out = unit((-DC[1], DC[0]))
        if dot(n_out, C) < 0.0:
            n_out = mul(-1.0, n_out)
        return math.atan2(dot(n_out, a), dot(n_out, kx(a)))
    for kind, x, v in phi_peaks(phi_rev, m):
        print("    cam turned clockwise instead: largest pressure angle on the %s %.3f deg at %.2f deg"
              % (kind, v / DEG, x / DEG))
    # method B for the reversed cam: numeric normal of the pitch curve laid out with the cam turning clockwise
    for th in check_angles():
        d = 1.0e-5
        pc = lambda t: rot(add(P, mul(75 * MM, (math.cos(psi0 + m.at(t)[0]), math.sin(psi0 + m.at(t)[0])))), +t)
        t = rot(mul(1.0 / (2.0 * d), sub(pc(th + d), pc(th - d))), -th)
        psi = psi0 + m.at(th)[0]
        a = (math.cos(psi), math.sin(psi))
        C = add(P, mul(75 * MM, a))
        n_out = unit((-t[1], t[0]))
        if dot(n_out, C) < 0.0:
            n_out = mul(-1.0, n_out)
        note("C04 pressure angle (vector formula vs numeric normal of the pitch curve), rad",
             phi_rev(th), math.atan2(dot(n_out, a), dot(n_out, kx(a))), 1.0)
    # rates of the follower at 200 rev/min
    w = 200.0 * TAU / 60.0
    print("  [C04-W2] chapter swing at 200 rev/min (cam %.4f rad/s): rise takes %.4f s, return %.4f s"
          % (w, 120 * DEG / w, 90 * DEG / w))
    for name, lo, hi in (("rise", 0.0, 120 * DEG), ("return", 180 * DEG, 270 * DEG)):
        _, v1 = peak(lambda th: abs(m.at(th)[1]), lo + 1e-9, hi - 1e-9)
        _, v2 = peak(lambda th: abs(m.at(th)[2]), lo + 1e-9, hi - 1e-9)
        print("    %-6s largest follower angular velocity %.4f rad/s, angular acceleration %.3f rad/s2; roller centre "
              "%.4f m/s, %.3f m/s2 along its arc" % (name, w * v1, w * w * v2, 75 * MM * w * v1, 75 * MM * w * w * v2))
    st = osc_state(m, P, 75 * MM, psi0, sig, 60 * DEG)
    print("    at cam angle 60 deg: swing %.4f deg, follower %.4f rad/s, %.4f rad/s2"
          % (st["lam"] / DEG, w * st["l1"], w * w * st["l2"]))
    p1 = program(20 * DEG, ("rise", 150, "CYC"), ("dwell", 30, None), ("return", 120, "CYC"), ("dwell", 60, None))
    P1, s1_, psi1 = describe_osc("C04-P1 pivot 120, arm 100, base 35, roller 12, swing 20 deg; rise 150 (cycloidal), "
                                 "dwell 30, return 120 (cycloidal), dwell 60",
                                 p1, 120 * MM, 100 * MM, 35 * MM, 12 * MM)
    # C04-P2: sizing a swing from a required roller travel
    L2, c2, Rp2, arc = 90 * MM, 110 * MM, 45 * MM, 24 * MM
    swing = arc / L2
    psi2 = osc_start(c2, L2, Rp2)
    r_top = math.sqrt(c2 * c2 + L2 * L2 - 2 * c2 * L2 * math.cos(psi2 + swing))
    print("  [C04-P2] arm 90, pivot distance 110, prime 45 mm, roller centre to travel 24 mm along its arc:")
    print("    swing = 24/90 rad = %.4f rad = %.4f deg; start arm direction %.4f deg; at full swing the roller centre "
          "is %.4f mm from the cam centre (gain %.4f mm)" % (swing, swing / DEG, psi2 / DEG, r_top / MM,
                                                             (r_top - Rp2) / MM))
    C = add((-c2, 0.0), mul(L2, (math.cos(psi2 + swing), math.sin(psi2 + swing))))
    note("C04 roller-centre radius (cosine rule vs coordinates)", r_top, norm(C), Rp2)


# ------------------------------------------------------------------------------------------------
# C02 numbers in time units and the cases
# ------------------------------------------------------------------------------------------------
def rates(m, th, w):
    s, s1, s2, s3 = m.at(th)
    return s, w * s1, w * w * s2, w ** 3 * s3


def block_c02():
    rule("C02 preset: lift 20 mm in 120 deg of cam turn at 200 rev/min (the rise takes 0.1000 s)")
    w = 200.0 * TAU / 60.0
    beta, h = 120 * DEG, 20 * MM
    T = beta / w
    print("  cam speed %.6f rad/s; rise time %.6f s; h/T = %.4f m/s; h/T^2 = %.4f m/s2; h/T^3 = %.2f m/s3"
          % (w, T, h / T, h / T ** 2, h / T ** 3))
    print("  law                                   peak v m/s   peak a m/s2   peak finite jerk m/s3   at the joins")
    for key in ("UV", "SHM", "PAR", "CYC", "P345"):
        cv, ca, cj = PEAKS[key]
        print("  %-37s %10.4f   %10.4f   %12.2f            %s"
              % (LAW_NAME[key], cv * h / T, ca * h / T ** 2, cj * h / T ** 3, JOIN[key]))
        m = program(h, ("rise", 120, key), ("dwell", 240, None))
        # time-domain check: integrate velocity and acceleration over the two halves of the rise
        for a, b in ((1e-9, 60 * DEG - 1e-9), (60 * DEG + 1e-9, beta - 1e-9)):
            note("C02 displacement in time units (program vs Simpson integral of velocity)",
                 m.at(b)[0] - m.at(a)[0], simpson(lambda t: rates(m, w * t, w)[1], a / w, b / w), h)
            note("C02 velocity in time units (program vs Simpson integral of acceleration)",
                 rates(m, b, w)[1] - rates(m, a, w)[1], simpson(lambda t: rates(m, w * t, w)[2], a / w, b / w), h / T)
    print("  values on the rise at 30, 60 and 90 deg (s mm, v m/s, a m/s2, jerk m/s3):")
    for key in ("UV", "SHM", "PAR", "CYC", "P345"):
        m = program(h, ("rise", 120, key), ("dwell", 240, None))
        row = []
        for deg in (30, 60, 90):
            s, v, a, j = rates(m, deg * DEG, w)
            row.append("%d deg: %.4f, %.4f, %+.4f, %+.2f" % (deg, s / MM, v, a, j))
        print("    %-5s %s" % (key, " | ".join(row)))
    print("  steps of acceleration where the rise meets a dwell (the reason for the infinite jerk):")
    for key in ("SHM", "PAR"):
        print("    %-4s step of %.4f m/s2 at the start and at the end of the rise" % (key, PEAKS[key][1] * h / T ** 2))
    print("    UV   step of velocity %.4f m/s at the start and at the end: acceleration is not a finite number there"
          % (h / T))
    print("  whole chapter cam at 200 rev/min (rise 120 SHM, return 90 SHM):")
    Tr = 90 * DEG / w
    print("    return time %.4f s; peak return speed %.4f m/s; peak return acceleration %.4f m/s2"
          % (Tr, math.pi / 2 * h / Tr, math.pi ** 2 / 2 * h / Tr ** 2))
    print("    standard gravity for comparison of size only: 9.80665 m/s2")
    print("  C02 cases")
    w1 = 240.0 * TAU / 60.0
    m = program(30 * MM, ("rise", 150, "SHM"), ("dwell", 210, None))
    s, v, a, j = rates(m, 50 * DEG, w1)
    T1 = 150 * DEG / w1
    print("    C02-W1 SHM, lift 30 mm in 150 deg at 240 rev/min (%.4f rad/s, rise time %.6f s):" % (w1, T1))
    print("      at 50 deg: s %.4f mm, v %.4f m/s, a %.4f m/s2; peak v %.4f m/s, peak a %.4f m/s2"
          % (s / MM, v, a, math.pi / 2 * 0.03 / T1, math.pi ** 2 / 2 * 0.03 / T1 ** 2))
    m = program(36 * MM, ("rise", 90, "PAR"), ("dwell", 270, None))
    T2 = 90 * DEG / 15.0
    print("    C02-W2 uniform acceleration and retardation, lift 36 mm in 90 deg at 15 rad/s (rise time %.6f s):" % T2)
    for deg in (30, 60):
        s, v, a, j = rates(m, deg * DEG, 15.0)
        print("      at %d deg: s %.4f mm, v %.4f m/s, a %+.4f m/s2" % (deg, s / MM, v, a))
    print("      peak v %.4f m/s at 45 deg; a = +/- %.4f m/s2" % (2 * 0.036 / T2, 4 * 0.036 / T2 ** 2))
    w3 = 300.0 * TAU / 60.0
    m = program(25 * MM, ("rise", 100, "CYC"), ("dwell", 260, None))
    T3 = 100 * DEG / w3
    s, v, a, j = rates(m, 25 * DEG, w3)
    print("    C02-P1 cycloidal, lift 25 mm in 100 deg at 300 rev/min (%.4f rad/s, rise time %.6f s):" % (w3, T3))
    print("      at 25 deg: s %.4f mm, v %.4f m/s, a %.4f m/s2; peak v %.4f m/s, peak a %.4f m/s2, peak jerk %.1f m/s3"
          % (s / MM, v, a, 2 * 0.025 / T3, TAU * 0.025 / T3 ** 2, TAU ** 2 * 0.025 / T3 ** 3))
    m = program(16 * MM, ("rise", 90, "SHM"), ("dwell", 45, None), ("return", 135, "PAR"), ("dwell", 90, None))
    print("    C02-P2 lift 16 mm at 12 rad/s; rise 90 (SHM), dwell 45, return 135 (uniform acc. and ret.), dwell 90:")
    for deg in (60, 120, 180, 240):
        s, v, a, j = rates(m, deg * DEG, 12.0)
        print("      at %d deg: s %.4f mm, v %+.4f m/s, a %+.4f m/s2" % (deg, s / MM, v, a))
    Tr, Tf = 90 * DEG / 12.0, 135 * DEG / 12.0
    print("      rise time %.6f s, return time %.6f s; peak rise v %.4f m/s, a %.4f m/s2; peak return v %.4f m/s, "
          "a %.4f m/s2" % (Tr, Tf, math.pi / 2 * 0.016 / Tr, math.pi ** 2 / 2 * 0.016 / Tr ** 2,
                           2 * 0.016 / Tf, 4 * 0.016 / Tf ** 2))
    # finite-difference check of the whole-cycle program in time units
    for th in check_angles():
        f = lambda t: m.at(12.0 * t)[0]
        s, v, a, j = rates(m, th, 12.0)
        note("C02 velocity in time units (program vs central difference of displacement)",
             v, cdiff(f, th / 12.0, 1e-6), 0.016 / Tr)
        note("C02 acceleration in time units (program vs central difference of velocity)",
             a, cdiff(lambda t: rates(m, 12.0 * t, 12.0)[1], th / 12.0, 1e-6), 0.016 / Tr ** 2)


# ------------------------------------------------------------------------------------------------
# C05. Design limits
# ------------------------------------------------------------------------------------------------
def with_return(angle_deg, law="SHM", rise_law="SHM"):
    return program(20 * MM, ("rise", 120, rise_law), ("dwell", 60, None), ("return", angle_deg, law),
                   ("dwell", 180 - angle_deg, None))


def block_c05():
    rule("C05 preset: the design brief. The chapter cam, but the return must be done in 60 deg (180 to 240 deg).")
    check_translating("brief cam", BRIEF, 30 * MM, 10 * MM, 0.0, flat_ok=False)
    describe_roller("C05-W1 brief cam, roller in line", BRIEF, 30 * MM, 10 * MM, 0.0)
    lim = 30 * DEG
    ret = lambda m, Rp, e: [v for k, _, v in phi_peaks(lambda th: tr_phi(m, Rp, e, th), m) if k == "return"][0]
    ris = lambda m, Rp, e: [v for k, _, v in phi_peaks(lambda th: tr_phi(m, Rp, e, th), m) if k == "rise"][0]
    print("  ways to bring the return below 30 deg:")
    print("    base radius (roller 10)   largest pressure angle rise / return")
    for Rb in (20, 30, 40, 50, 60):
        print("    %6d mm                 %.3f / %.3f deg" % (Rb, ris(BRIEF, (Rb + 10) * MM, 0) / DEG,
                                                              ret(BRIEF, (Rb + 10) * MM, 0) / DEG))
    Rp_need = bisect(lambda Rp: ret(BRIEF, Rp, 0.0) - lim, 20 * MM, 200 * MM)
    print("    (a) larger cam: prime radius %.4f mm, base radius %.4f mm gives exactly 30 deg on the return"
          % (Rp_need / MM, (Rp_need - 10 * MM) / MM))
    e_need = bisect(lambda e: ret(BRIEF, 40 * MM, e) - lim, -8 * MM, 0.0)
    print("    (b) offset: follower line %.4f mm left of the centre (e = %.4f mm) gives 30 deg on the return;"
          % (-e_need / MM, e_need / MM))
    print("        the rise then goes from %.3f to %.3f deg" % (ris(BRIEF, 40 * MM, 0) / DEG,
                                                               ris(BRIEF, 40 * MM, e_need) / DEG))
    for e_mm in (-15, -10, -5, 5, 10):
        on_dwell = math.atan2(abs(e_mm), math.sqrt(40.0 ** 2 - e_mm ** 2)) / DEG
        print("        e = %+3d mm: rise %.3f deg, return %.3f deg (on the low dwell itself %.3f deg)"
              % (e_mm, ris(BRIEF, 40 * MM, e_mm * MM) / DEG, ret(BRIEF, 40 * MM, e_mm * MM) / DEG, on_dwell))
    e_bal = bisect(lambda e: ris(BRIEF, 40 * MM, e) - ret(BRIEF, 40 * MM, e), -8 * MM, 0.0)
    print("        rise and return are equal, %.3f deg, at e = %.4f mm"
          % (ris(BRIEF, 40 * MM, e_bal) / DEG, e_bal / MM))
    b_need = bisect(lambda b: ret(with_return(b), 40 * MM, 0.0) - lim, 40.0, 170.0)
    print("    (c) more cam angle: a return over %.4f deg gives 30 deg (base 30, in line)" % b_need)
    print("    (d) another law on the 60 deg return (base 30, in line):")
    for key in ("SHM", "P345", "CYC", "PAR", "UV"):
        m = with_return(60, key)
        _, vk = kappa_peak(lambda th: tr_kappa(m, 40 * MM, 0.0, th), m)
        print("        %-5s largest return pressure angle %.3f deg; smallest convex pitch radius %.3f mm"
              % (key, ret(m, 40 * MM, 0.0) / DEG, 1.0 / vk / MM))
    print("  undercutting (roller): the pitch curve's smallest convex radius must stay above the roller radius")
    print("    return angle   smallest convex pitch radius   at cam angle   left for the profile (roller 10)")
    for b in (90, 60, 45, 40, 35, 30):
        m = with_return(b)
        xk, vk = kappa_peak(lambda th: tr_kappa(m, 40 * MM, 0.0, th), m)
        print("    %8d deg   %14.4f mm   %14.2f deg   %12.4f mm%s"
              % (b, 1.0 / vk / MM, xk / DEG, (1.0 / vk - 10 * MM) / MM, "   UNDERCUT" if 1.0 / vk < 10 * MM else ""))
    b_cut = bisect(lambda b: 1.0 / kappa_peak(lambda th: tr_kappa(with_return(b), 40 * MM, 0.0, th),
                                              with_return(b))[1] - 10 * MM, 20.0, 60.0)
    print("    the profile comes to a point (pitch radius = roller radius 10 mm) when the return is %.4f deg" % b_cut)
    print("    closed form at the nose (s' = 0, s = h): rho = r^2 / (r - s''), r = 60 mm:")
    for b in (90, 60, 45, 30):
        s2 = -(0.02 / 2) * (math.pi / (b * DEG)) ** 2
        rho_nose = 0.06 ** 2 / (0.06 - s2)
        note("C05 nose radius of the pitch curve (hand formula vs general curvature)", rho_nose,
             1.0 / tr_kappa(with_return(b), 40 * MM, 0.0, 180 * DEG + 1e-9), 0.04)
        print("      return %d deg: s'' = %.3f mm, rho = %.4f mm" % (b, s2 / MM, rho_nose / MM))
    print("    roller size on the brief cam (base 30): prime radius grows with the roller")
    for Rr in (5, 10, 15, 20, 30):
        m = BRIEF
        _, vk = kappa_peak(lambda th: tr_kappa(m, (30 + Rr) * MM, 0.0, th), m)
        print("      roller %2d mm: smallest convex pitch radius %.4f mm, profile radius %.4f mm"
              % (Rr, 1.0 / vk / MM, (1.0 / vk - Rr * MM) / MM))
    describe_flat("C05-W2 brief cam, flat face", BRIEF, 30 * MM)
    neg = [d / 100.0 for d in range(0, 36000) if 30 * MM + BRIEF.at(d / 100.0 * DEG)[0] + BRIEF.at(d / 100.0 * DEG)[2] < 0]
    print("    Rb + s + s'' is negative from %.2f to %.2f deg: the drawn profile turns back on itself there"
          % (neg[0], neg[-1]))
    flat = sample(lambda th: flat_profile(BRIEF, 30 * MM, th))
    miss = [(abs(30 * MM + BRIEF.at(d * DEG)[0] - drop_flat(flat, d * DEG)[0]), d) for d in range(150, 261, 2)]
    off = [d for v, d in miss if v > 1e-6]
    print("    drop test of a flat face on that drawn profile: the face is held off the program by up to %.4f mm "
          "(at %d deg), between %d and %d deg" % (max(miss)[0] / MM, max(miss)[1], off[0], off[-1]))
    for Rb in (70, 75):
        fl = sample(lambda th: flat_profile(BRIEF, Rb * MM, th))
        w = max(abs(Rb * MM + BRIEF.at(th)[0] - drop_flat(fl, th)[0]) for th in check_angles())
        print("    base %d mm: flat-face drop test agrees with the program to %.1e m" % (Rb, w))
    describe_flat("chapter cam, flat face (for comparison)", CHAPTER, 30 * MM, stations=())
    print("  smoother laws on the chapter rise (lift 20 mm in 0.1 s; base 30, roller 10, in line):")
    print("    law     peak v m/s  peak a m/s2  peak finite jerk m/s3  largest rise pressure angle  smallest convex"
          " pitch radius")
    T, h = 0.1, 0.02
    for key in ("SHM", "PAR", "CYC", "P345"):
        m = program(h, ("rise", 120, key), ("dwell", 60, None), ("return", 90, key), ("dwell", 90, None))
        cv, ca, cj = PEAKS[key]
        _, vk = kappa_peak(lambda th: tr_kappa(m, 40 * MM, 0.0, th), m)
        print("    %-5s  %9.4f  %10.4f  %14.2f  %18.3f deg  %18.3f mm"
              % (key, cv * h / T, ca * h / T ** 2, cj * h / T ** 3, ris(m, 40 * MM, 0.0) / DEG, 1.0 / vk / MM))
    print("  C05 cases")
    m = program(25 * MM, ("rise", 100, "CYC"), ("dwell", 260, None))
    pk = phi_peaks(lambda th: tr_phi(m, 37 * MM, 0.0, th), m)[0]
    Rp_p1 = bisect(lambda Rp: phi_peaks(lambda th: tr_phi(m, Rp, 0.0, th), m)[0][2] - lim, 20 * MM, 300 * MM)
    print("    C05-P1 cycloidal rise 25 mm in 100 deg, base 28, roller 9 (prime 37), in line:")
    print("      largest pressure angle %.3f deg at %.2f deg; 30 deg needs prime %.4f mm, base %.4f mm"
          % (pk[2] / DEG, pk[1] / DEG, Rp_p1 / MM, (Rp_p1 - 9 * MM) / MM))
    xk, vk = peak(lambda th: tr_kappa(m, 37 * MM, 0.0, th), 1e-9, 100 * DEG - 1e-9)
    print("      smallest convex pitch radius on that rise %.4f mm at %.2f deg" % (1.0 / vk / MM, xk / DEG))
    w, hh, bb = 25.0, 18 * MM, 80 * DEG
    T = bb / w
    print("    C05-P2 lift 18 mm in 80 deg at 25 rad/s (rise time %.6f s):" % T)
    for key in ("SHM", "CYC", "P345"):
        cv, ca, cj = PEAKS[key]
        print("      %-5s peak v %.4f m/s, peak a %.4f m/s2, peak finite jerk %.1f m/s3"
              % (key, cv * hh / T, ca * hh / T ** 2, cj * hh / T ** 3))
    print("      step of acceleration at each end of the SHM rise: %.4f m/s2" % (PEAKS["SHM"][1] * hh / T ** 2))


# ------------------------------------------------------------------------------------------------
# The candidate hand-checks of the five starter specifications (section 5 of each)
# ------------------------------------------------------------------------------------------------
def block_starters():
    rule("Starter hand-checks (topics/C0x-*/SSOT.md, section 5), recomputed here")
    # C01: centred roller, base 30, roller 5: pitch radius 35 mm at zero lift
    m0 = program(0.0, ("dwell", 360, None))
    p = tr_pitch_cam(m0, (30 + 5) * MM, 0.0, 77 * DEG)
    print("  C01 base 30 mm, roller 5 mm, in line, zero lift: pitch-curve radius %.6f mm (starter 35 mm)"
          % (norm(p) / MM))
    # C02
    h, beta, w, u = 0.02, math.pi, 10.0, 0.5
    f = law_shm(u)
    s, v, a = h * f[0], h * (w / beta) * f[1], h * (w / beta) ** 2 * f[2]
    fd_v = cdiff(lambda t: h * law_shm((w * t) / beta)[0], u * beta / w, 1e-6)
    print("  C02 SHM h=.02 beta=pi w=10 u=.5: s=%.6f m, v=%.6f m/s (difference check %.6f), a=%+.6f m/s2 "
          "(starter .01, .1, 0)" % (s, v, fd_v, a))
    # C03
    mk = program(20 * MM, ("dwell", 90, None), ("rise", 90, "SHM"), ("dwell", 90, None), ("return", 90, "SHM"))
    lo_r = norm(tr_pitch_cam(mk, 30 * MM, 0.0, 40 * DEG)) / MM
    hi_r = norm(tr_pitch_cam(mk, 30 * MM, 0.0, 220 * DEG)) / MM
    print("  C03 in-line knife edge, base 30 mm: profile radius on the low dwell %.6f mm (starter 30 mm); on a dwell "
          "at full lift it is base + lift (here %.6f mm)" % (lo_r, hi_r))
    # C04
    P, L, psi = (0.08, 0.0), 0.03, math.pi
    C = rot(add(P, mul(L, (math.cos(psi), math.sin(psi)))), -0.0)
    print("  C04 P=(.08,0) L=.03 psi=pi theta=0: roller centre (%.6f, %.6f) m (starter (.05, 0))" % (C[0], C[1]))
    # C05
    Rc = 0.040
    t = 0.7
    x1, y1, x2, y2 = -Rc * math.sin(t), Rc * math.cos(t), -Rc * math.cos(t), -Rc * math.sin(t)
    kap = (x1 * y2 - y1 * x2) / (x1 * x1 + y1 * y1) ** 1.5
    inner = lambda a: mul(Rc - 0.005, (math.cos(a), math.sin(a)))
    kin = menger(inner(t - 1e-3), inner(t), inner(t + 1e-3))
    print("  C05 circle of radius 40 mm: starter's curvature formula gives %.6f per m (starter 25);" % kap)
    print("      offset 5 mm inward: radius %.6f mm (starter 35 mm), and that 35 mm circle has curvature %.6f per m"
          % (norm(inner(t)) / MM, kin))
    # the starter's pressure-angle formula for an in-line roller, against the numeric normal
    worst = max(abs(math.atan2(CHAPTER.at(th)[1], 40 * MM + CHAPTER.at(th)[0]) - tr_phi_numeric(CHAPTER, 40 * MM, 0.0, th))
                for th in check_angles())
    print("  C03 starter formula tan(phi) = s'/(Rp + s) for an in-line roller: largest difference from the numeric "
          "normal %.2e rad" % worst)


def block_summary():
    rule("Largest disagreement between method A and method B, per quantity (relative to its natural scale)")
    for q in ORDER:
        print("  %.2e  %s" % (WORST[q], q))
    print("  overall largest: %.2e" % max(WORST.values()))


# ------------------------------------------------------------------------------------------------
# Added 24 December 2026 for draft 1.1 of the plan. Everything above, and every line it prints, is unchanged:
# the topic specifications cite those lines by number. This block prints only after them.
# ------------------------------------------------------------------------------------------------
def smooth_pieces(m):
    """Open intervals of the turn on which the program is smooth: segments, with a parabolic stroke cut in half."""
    out = []
    for lo, hi, _, key, _ in m.bounds:
        cuts = [lo, 0.5 * (lo + hi), hi] if key == "PAR" else [lo, hi]
        out.extend((a, b) for a, b in zip(cuts[:-1], cuts[1:]) if b - a > 1e-9)
    return out


def least_radius(m, Rp, e=0.0, d=3.0e-4, until=None):
    """Smallest convex radius of a translating pitch curve, each smooth piece searched right up to its ends.
    Returns (method A radius, angle, method B radius)."""
    best_a, best_x, best_b = -1.0e9, 0.0, -1.0e9
    for lo, hi in smooth_pieces(m):
        if until is not None and hi > until + 1e-9:
            continue
        x, v = peak(lambda th: tr_kappa(m, Rp, e, th), lo + 1e-9, hi - 1e-9)
        if v > best_a:
            best_a, best_x = v, x
        kb = lambda th: tr_kappa_numeric(m, Rp, e, th, d)
        _, inner = peak(kb, lo + d, hi - d)
        ends = (2.0 * kb(lo + d) - kb(lo + 2.0 * d), 2.0 * kb(hi - d) - kb(hi - 2.0 * d))
        best_b = max(best_b, inner, *ends)
    return 1.0 / best_a, best_x, 1.0 / best_b


def block_corrections():
    start = len(ORDER)
    rule("Added for plan draft 1.1: values that correct or complete the blocks above (the lines above are unchanged)")

    print("  smallest convex pitch radius, each smooth piece searched to its ends (base 30, roller 10, in line):")
    print("    law     same law on both strokes (chapter angles)    that law on the 60 deg return (rise SHM)")
    for key in ("SHM", "PAR", "CYC", "P345"):
        row = []
        chapter = program(20 * MM, ("rise", 120, key), ("dwell", 60, None), ("return", 90, key), ("dwell", 90, None))
        for m in (chapter, with_return(60, key)):
            ra, x, rb = least_radius(m, 40 * MM)
            note("draft 1.1: smallest convex pitch radius (closed form vs circle through three points)",
                 ra, rb, ra)
            row.append((ra / MM, x / DEG))
        print("    %-5s   %9.4f mm at %7.3f deg                      %9.4f mm at %7.3f deg"
              % (key, row[0][0], row[0][1], row[1][0], row[1][1]))

    def turn_peaks(m, Rp, e):
        out = []
        for kind, x, v in phi_peaks(lambda th: tr_phi(m, Rp, e, th), m):
            note("draft 1.1: largest pressure angle (formula vs numeric normal of the pitch curve), rad",
                 v, abs(tr_phi_numeric(m, Rp, e, x)), 1.0)
            out.append((kind, x, v))
        return out

    p1 = program(25 * MM, ("rise", 100, "CYC"), ("dwell", 40, None), ("return", 120, "CYC"), ("dwell", 100, None))
    print("  C05-P1 completed as a whole turn: cycloidal rise 25 mm in 100 deg, dwell 40, cycloidal return in 120,"
          " dwell 100")
    for label, Rp in (("base 28.0000 mm", 37 * MM), ("base 29.3850 mm", 38.3850 * MM)):
        print("    %s, roller 9: %s" % (label, ", ".join(
            "%s %.3f deg at %.2f deg" % (k, v / DEG, x / DEG) for k, x, v in turn_peaks(p1, Rp, 0.0))))

    print("  design brief, rounded answers:")
    for Rb in (32.9150, 33.0):
        v = [v for k, _, v in turn_peaks(BRIEF, (Rb + 10) * MM, 0.0) if k == "return"][0]
        print("    base %.4f mm: largest return pressure angle %.4f deg" % (Rb, v / DEG))
    ra, _, rb = least_radius(with_return(33), 40 * MM)
    note("draft 1.1: smallest convex pitch radius (closed form vs circle through three points)", ra, rb, ra)
    print("    return in 33 deg: smallest convex pitch radius %.4f mm, leaving %.4f mm for the profile"
          % (ra / MM, ra / MM - 10.0))

    w = 200.0 * TAU / 60.0
    print("  plot ranges over the whole turn at 200 rev/min, lift 20 mm; the rise law changes, the return stays SHM:")
    print("    rise law   largest |v| m/s   largest |a| m/s2   largest finite |j| m/s3")
    for key in ("UV", "SHM", "PAR", "CYC"):
        m = program(20 * MM, ("rise", 120, key), ("dwell", 60, None), ("return", 90, "SHM"), ("dwell", 90, None))
        best = [0.0, 0.0, 0.0]
        for kind, beta, law, lo in (("rise", 120 * DEG, key, 0.0), ("return", 90 * DEG, "SHM", 180 * DEG)):
            T = beta / w
            a_vals = [PEAKS[law][i] * m.h / T ** (i + 1) for i in range(3)]
            for i in range(3):
                num = 0.0
                for a, b in smooth_pieces(m):
                    if a >= lo - 1e-9 and b <= lo + beta + 1e-9:
                        f = lambda th, j=i: abs(m.at(th + 1e-6)[j] - m.at(th - 1e-6)[j]) / 2e-6
                        num = max(num, peak(f, a + 2e-6, b - 2e-6)[1])
                num *= w ** (i + 1)
                note("draft 1.1: largest v, a, j over a stroke (closed-form peak vs central differences)",
                     a_vals[i], num, max(a_vals[i], m.h / T ** (i + 1)))
                best[i] = max(best[i], a_vals[i])
        print("    %-8s   %15.4f   %16.4f   %23.2f" % (key, best[0], best[1], best[2]))

    print("  preset swinging follower with a larger swing, cam counter-clockwise:")
    P, L = (-85 * MM, 0.0), 75 * MM
    psi0 = osc_start(85 * MM, L, 40 * MM)
    for deg in (15, 20, 25):
        m = program(deg * DEG, ("rise", 120, "SHM"), ("dwell", 60, None), ("return", 90, "SHM"), ("dwell", 90, None))
        dwell = osc_state(m, P, L, psi0, 1, 150 * DEG)["phi"]
        x, v = peak(lambda th: abs(osc_state(m, P, L, psi0, 1, th)["phi"]), 1e-9, 120 * DEG - 1e-9)
        note("draft 1.1: swinging pressure angle (vector formula vs numeric normal), rad",
             abs(dwell), abs(osc_phi_numeric(m, P, L, psi0, 1, 150 * DEG)), 1.0)
        print("    swing %2d deg: largest on the rise %.3f deg at %.2f deg; on the top dwell %.3f deg"
              % (deg, v / DEG, x / DEG, abs(dwell) / DEG))

    print("  swinging follower, one formula for both directions of turning (d = +1 counter-clockwise, -1 clockwise):")
    print("    phi = atan2(L - c cos(psi) - d L lambda', c sin(psi))")
    m = program(15 * DEG, ("rise", 120, "SHM"), ("dwell", 60, None), ("return", 90, "SHM"), ("dwell", 90, None))
    c = 85 * MM
    for delta, name in ((1, "counter-clockwise"), (-1, "clockwise")):
        form = lambda th: math.atan2(L - c * math.cos(psi0 + m.at(th)[0]) - delta * L * m.at(th)[1],
                                     c * math.sin(psi0 + m.at(th)[0]))
        for th in check_angles():
            h = 1.0e-5
            pc = lambda t: rot(add(P, mul(L, (math.cos(psi0 + m.at(t)[0]), math.sin(psi0 + m.at(t)[0])))),
                               -delta * t)
            t = rot(mul(1.0 / (2.0 * h), sub(pc(th + h), pc(th - h))), delta * th)
            psi = psi0 + m.at(th)[0]
            a = (math.cos(psi), math.sin(psi))
            n_out = unit((-t[1], t[0]))
            if dot(n_out, add(P, mul(L, a))) < 0.0:
                n_out = mul(-1.0, n_out)
            note("draft 1.1: swinging pressure angle (vector formula vs numeric normal), rad",
                 form(th), math.atan2(dot(n_out, a), dot(n_out, kx(a))), 1.0)
        vals = [(k, v) for k, _, v in phi_peaks(form, m)]
        print("    %-18s %s" % (name, ", ".join("%s %.3f deg" % (k, v / DEG) for k, v in vals)))

    R, q, pitch = 40 * MM, 10 * MM, 50 * MM
    gap = lambda al: math.sqrt(pitch ** 2 - (q * math.sin(al)) ** 2) - math.sqrt(R ** 2 - (q * math.sin(al)) ** 2)
    print("  C01 disc cam: gap between the pitch circle and the disc along a line from the turning centre, "
          "%.4f to %.4f mm" % (min(gap(a * DEG) for a in range(361)) / MM,
                               max(gap(a * DEG) for a in range(361)) / MM))

    print("  largest disagreement between method A and method B for the values of this block:")
    for quantity in ORDER[start:]:
        print("    %.2e  %s" % (WORST[quantity], quantity))


def block_audit():
    start = len(ORDER)
    rule("Added for plan draft 1.2: values the audited topic specifications use (the lines above are unchanged)")

    def return_peak(Rb, Rr, numeric=False):
        Rp = Rb + Rr
        if numeric:
            f = lambda th: abs(tr_phi_numeric(BRIEF, Rp, 0.0, th))
        else:
            f = lambda th: abs(tr_phi(BRIEF, Rp, 0.0, th))
        return peak(f, 180 * DEG + 1e-4, 240 * DEG - 1e-4)

    x, v = return_peak(30 * MM, 10 * MM)
    note("draft 1.2: largest pressure angle (formula vs numeric normal of the pitch curve), rad",
         v, abs(tr_phi_numeric(BRIEF, 40 * MM, 0.0, x)), 1.0)
    print("  design brief: largest return pressure angle %.6f deg at cam angle %.4f deg" % (v / DEG, x / DEG))

    ra, rb = (bisect(lambda Rr, k=k: return_peak(30 * MM, Rr, k)[1] - 30 * DEG, 10 * MM, 15 * MM, it=60)
              for k in (False, True))
    note("draft 1.2: least roller for 30 deg (closed-form pressure angle vs numeric normal), relative", ra, rb, ra)
    pa, _, pb = least_radius(with_return(60), 30 * MM + ra)
    note("draft 1.2: smallest convex pitch radius (closed form vs circle through three points)", pa, pb, pa)
    print("  design brief, base 30 kept: the return meets 30 deg with a roller of %.4f mm, leaving %.4f mm"
          " for the profile" % (ra / MM, (pa - ra) / MM))

    print("  smallest convex pitch radius on the 20 mm rise alone (base 30, roller 10, in line, rise in 120 deg):")
    for key in ("SHM", "PAR", "CYC", "P345"):
        m = program(20 * MM, ("rise", 120, key), ("dwell", 60, None), ("return", 90, key), ("dwell", 90, None))
        ra, x, rb = least_radius(m, 40 * MM, until=120 * DEG)
        note("draft 1.2: smallest convex pitch radius (closed form vs circle through three points)", ra, rb, ra)
        print("    %-5s   %9.4f mm" % (key, ra / MM))

    print("  largest disagreement between method A and method B for the values of this block:")
    for quantity in ORDER[start:]:
        print("    %.2e  %s" % (WORST[quantity], quantity))


def main():
    try:
        sys.stdout.reconfigure(encoding="ascii", newline="\n")
    except Exception:
        pass
    print("Cams family reference run (ch04_reference.py). Lengths in mm, angles in degrees, rates in SI, unless stated.")
    block_starters()
    check_laws()
    block_c02()
    block_c01()
    block_c03()
    block_c04()
    block_c05()
    block_summary()
    block_corrections()
    block_audit()


if __name__ == "__main__":
    main()
