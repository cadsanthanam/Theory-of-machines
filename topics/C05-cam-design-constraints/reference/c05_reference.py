"""C05 Cam design constraints: topic-local reference run.

Standard library only. Shares no code with the application or with any other script in the repository.
Run as:  py -3.11 -B c05_reference.py > c05_reference_output.txt

Methods (each quantity is found at least two independent ways):
  A   closed forms: C02's laws written as polynomials and trigonometric terms with their derivatives,
      the translating pitch curve's tangent V = (d + s, s' - e), pressure angle atan2(s' - e, d + s),
      curvature [r (r - s'') + (s' - e)(2 s' - e)] / [r^2 + (s' - e)^2]^1.5, travel rate
      |V| - Rr (1 - dphi/dtheta), flat-face radius Rb + s + s''; the swinging follower's closed forms;
      largest pressure angles from roots of dphi/dtheta; least base radii by a 1 mm grid and bisection.
  B1  positions only: each law written a second way and differentiated numerically; pitch points turned
      into the cam frame; tangents and curvature from Richardson differences and circles through three
      points; peaks by a grid and golden-section search; least base radii by regula falsi on B1 values.
  B2  drop tests: a roller lowered onto a 14 400-vertex polygon of the A cam.
  C   hand formulas where they exist: the nose radius r^2 / (r - s'') and the quadratic it gives for the
      least base radius; flat-face limit max(-(s + s'')).
"""
import math
import os
import sys

MM = 1e-3
DEG = math.pi / 180.0
TAU = 2.0 * math.pi
WORST = {}


def g(x):
    return repr(float(x))


def worst(key, a, b, scale=1.0):
    d = abs(a - b) / scale
    if d > WORST.get(key, -1.0):
        WORST[key] = d


# ------------------------------------------------------------------------------------------------
# Laws on the unit stroke, u in [0, 1]
# ------------------------------------------------------------------------------------------------
def law_A(name, u, half=None):
    if name == "UV":
        return u, 1.0, 0.0, 0.0
    if name == "SHM":
        p = math.pi
        return (1 - math.cos(p * u)) / 2, p / 2 * math.sin(p * u), p * p / 2 * math.cos(p * u), \
            -p ** 3 / 2 * math.sin(p * u)
    if name == "PAR":
        first = (u < 0.5) if half is None else (half == 0)
        if first:
            return 2 * u * u, 4 * u, 4.0, 0.0
        return 1 - 2 * (1 - u) ** 2, 4 * (1 - u), -4.0, 0.0
    if name == "CYC":
        q = TAU * u
        return u - math.sin(q) / TAU, 1 - math.cos(q), TAU * math.sin(q), TAU * TAU * math.cos(q)
    if name == "P345":
        return (10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5, 30 * u ** 2 - 60 * u ** 3 + 30 * u ** 4,
                60 * u - 180 * u ** 2 + 120 * u ** 3, 60 - 360 * u + 360 * u ** 2)
    raise ValueError(name)


def law_B(name, u, half=None):
    """Displacement only, written another way."""
    if name == "UV":
        return u
    if name == "SHM":
        return math.sin(math.pi * u / 2) ** 2
    if name == "PAR":
        first = (u < 0.5) if half is None else (half == 0)
        return 0.5 * (2 * u) ** 2 if first else 1 - 0.5 * (2 - 2 * u) ** 2
    if name == "CYC":
        return u - math.sin(math.pi * u) * math.cos(math.pi * u) / math.pi
    if name == "P345":
        return u ** 3 * (u * (6 * u - 15) + 10)
    raise ValueError(name)


PEAK = {"SHM": (math.pi / 2, math.pi ** 2 / 2, math.pi ** 3 / 2),
        "PAR": (2.0, 4.0, 0.0),
        "CYC": (2.0, TAU, 4 * math.pi ** 2),
        "P345": (15.0 / 8.0, 10.0 / math.sqrt(3.0), 60.0)}


# ------------------------------------------------------------------------------------------------
# A rise-dwell-return program (amplitude in m for a sliding follower, in rad for a swinging one)
# ------------------------------------------------------------------------------------------------
class Program:
    def __init__(self, amp, rise, top, ret, bottom, rlaw="SHM", dlaw="SHM"):
        assert abs(rise + top + ret + bottom - 360.0) < 1e-9
        self.amp, self.laws = amp, (rlaw, dlaw)
        self.desc = "rise %g %s, dwell %g, return %g %s, dwell %g" % (rise, rlaw, top, ret, dlaw, bottom)
        self.seg = []
        a = 0.0
        for kind, deg, law in (("rise", rise, rlaw), ("top", top, None), ("return", ret, dlaw),
                               ("bottom", bottom, None)):
            if deg > 0:
                self.seg.append((kind, a * DEG, (a + deg) * DEG, law))
            a += deg
        self.pcs = []
        for k, (kind, s0, s1, law) in enumerate(self.seg):
            if law == "PAR":
                m = 0.5 * (s0 + s1)
                self.pcs += [(s0, m, k, 0), (m, s1, k, 1)]
            else:
                self.pcs.append((s0, s1, k, None))

    def find(self, th, side=1):
        th = th % TAU
        if side < 0 and th == 0.0:
            th = TAU
        for k, (kind, a, b, law) in enumerate(self.seg):
            if (side > 0 and a <= th < b) or (side < 0 and a < th <= b):
                return k, th
        return len(self.seg) - 1, th

    def piece_of(self, th, side=1):
        k, th = self.find(th, side)
        for p in self.pcs:
            if p[2] == k and ((side > 0 and p[0] <= th < p[1]) or (side < 0 and p[0] < th <= p[1])):
                return p, th
        return [p for p in self.pcs if p[2] == k][-1], th

    def at(self, th, side=1):
        """s, s', s'', s''' by method A."""
        p, th = self.piece_of(th, side)
        kind, a, b, law = self.seg[p[2]]
        if law is None:
            return (self.amp if kind == "top" else 0.0), 0.0, 0.0, 0.0
        be = b - a
        f, f1, f2, f3 = law_A(law, (th - a) / be, p[3])
        if kind == "rise":
            return self.amp * f, self.amp * f1 / be, self.amp * f2 / be ** 2, self.amp * f3 / be ** 3
        return self.amp * (1 - f), -self.amp * f1 / be, -self.amp * f2 / be ** 2, -self.amp * f3 / be ** 3

    def sB(self, th, p):
        """Displacement by method B on piece p, evaluated by that piece's formula (also slightly outside)."""
        kind, a, b, law = self.seg[p[2]]
        if law is None:
            return self.amp if kind == "top" else 0.0
        f = law_B(law, (th - a) / (b - a), p[3])
        return self.amp * f if kind == "rise" else self.amp * (1 - f)

    def strokes(self):
        return [(kind, a, b, k) for k, (kind, a, b, law) in enumerate(self.seg) if law is not None]


def chapter_like(ret, law="SHM", rlaw="SHM", h=20 * MM):
    """The chapter cam's rise and top dwell with a return of `ret` deg; the bottom dwell takes the rest."""
    return Program(h, 120, 60, ret, 180 - ret, rlaw, law)


BRIEF = chapter_like(60)
CHAPTER = chapter_like(90)


# ------------------------------------------------------------------------------------------------
# Numerical helpers
# ------------------------------------------------------------------------------------------------
def bisect(f, lo, hi, it=200):
    flo = f(lo)
    for _ in range(it):
        m = 0.5 * (lo + hi)
        fm = f(m)
        if (fm > 0) == (flo > 0):
            lo, flo = m, fm
        else:
            hi = m
        if hi - lo <= 1e-15 * max(1.0, abs(lo)):
            break
    return 0.5 * (lo + hi)


def regula_falsi(f, lo, hi, tol=1e-13, it=200):
    """Illinois regula falsi (method B's root finder)."""
    flo, fhi = f(lo), f(hi)
    side = 0
    x = lo
    for _ in range(it):
        x = (lo * fhi - hi * flo) / (fhi - flo)
        fx = f(x)
        if abs(hi - lo) < tol:
            break
        if (fx > 0) == (fhi > 0):
            hi, fhi = x, fx
            if side == -1:
                flo /= 2
            side = -1
        else:
            lo, flo = x, fx
            if side == 1:
                fhi /= 2
            side = 1
        if fx == 0:
            break
    return x


def golden_max(f, lo, hi, it=100):
    r = (math.sqrt(5) - 1) / 2
    x1, x2 = hi - r * (hi - lo), lo + r * (hi - lo)
    f1, f2 = f(x1), f(x2)
    for _ in range(it):
        if f1 < f2:
            lo, x1, f1 = x1, x2, f2
            x2 = lo + r * (hi - lo)
            f2 = f(x2)
        else:
            hi, x2, f2 = x2, x1, f1
            x1 = hi - r * (hi - lo)
            f1 = f(x1)
    x = 0.5 * (lo + hi)
    return x, f(x)


def rich(fun, h0, levels, factor):
    """Richardson table on fun(h); factor 4 for even error series, 2 for one-sided first order."""
    rows = []
    for j in range(levels):
        row = [fun(h0 / 2 ** j)]
        for i in range(1, j + 1):
            q = factor ** i
            row.append((q * row[i - 1] - rows[j - 1][i - 1]) / (q - 1))
        rows.append(row)
    return rows[-1][-1]


def rot(th, p):
    """Turn point p counter-clockwise by th."""
    c, s = math.cos(th), math.sin(th)
    return (c * p[0] - s * p[1], s * p[0] + c * p[1])


def curv3(p1, p2, p3):
    """Signed curvature (counter-clockwise positive) of the circle through three points."""
    ax, ay = p2[0] - p1[0], p2[1] - p1[1]
    bx, by = p3[0] - p2[0], p3[1] - p2[1]
    cx, cy = p3[0] - p1[0], p3[1] - p1[1]
    cr = ax * by - ay * bx
    return 2 * cr / (math.hypot(ax, ay) * math.hypot(bx, by) * math.hypot(cx, cy))


# ------------------------------------------------------------------------------------------------
# Translating follower (the quantities C05 consumes from C03), methods A and B1
# ------------------------------------------------------------------------------------------------
class Tr:
    def __init__(self, prog, Rb, Rr, e=0.0):
        self.m, self.Rb, self.Rr, self.e = prog, Rb, Rr, e
        self.Rp = Rb + Rr
        self.d = math.sqrt(self.Rp ** 2 - e * e)

    # --- method A
    def A(self, th, side=1):
        s, s1, s2, s3 = self.m.at(th, side)
        r, w = self.d + s, s1 - self.e
        V2 = r * r + w * w
        dphi = (r * s2 - w * s1) / V2
        kap = (r * (r - s2) + w * (2 * s1 - self.e)) / V2 ** 1.5
        return {"s": s, "s1": s1, "s2": s2, "r": r, "phi": math.atan2(w, r), "dphi": dphi, "kappa": kap,
                "sigma": math.sqrt(V2) - self.Rr * (1 - dphi), "flat": self.Rb + s + s2, "V": math.sqrt(V2)}

    def peaks_A(self):
        """Largest |phi| per stroke: stroke ends (one-sided), inner joins, roots of (d + s) s'' - (s' - e) s'."""
        out = {}
        for kind, a, b, k in self.m.strokes():
            cands = []
            for p in [q for q in self.m.pcs if q[2] == k]:
                cands += [(p[0], 1), (p[1], -1)]
                fN = lambda t: (lambda q: q["r"] * q["s2"] - (q["s1"] - self.e) * q["s1"])(self.A(t))
                n = 400
                xs = [p[0] + (p[1] - p[0]) * (i + 0.5) / n for i in range(n)]
                for x0, x1 in zip(xs, xs[1:]):
                    if (fN(x0) > 0) != (fN(x1) > 0):
                        cands.append((bisect(fN, x0, x1, 90), 1))
            best = max(cands, key=lambda c: abs(self.A(c[0], c[1])["phi"]))
            q = self.A(best[0], best[1])
            out[kind] = (abs(q["phi"]), best[0], q["phi"])
        return out

    def scan_A(self, key, sign, n=2000):
        """Extreme of sign * A[key] over the turn: grid per piece plus one-sided ends, golden refinement."""
        best = None
        for p in self.m.pcs:
            a, b = p[0], p[1]
            cands = [(a, 1, sign * self.A(a, 1)[key]), (b, -1, sign * self.A(b, -1)[key])]
            xs = [a + (b - a) * (i + 0.5) / n for i in range(n)]
            vs = [sign * self.A(x)[key] for x in xs]
            i = max(range(n), key=lambda j: vs[j])
            if 0 < i < n - 1:
                x, v = golden_max(lambda t: sign * self.A(t)[key], xs[i - 1], xs[i + 1])
                cands.append((x, 1, v))
            else:
                cands.append((xs[i], 1, vs[i]))
            c = max(cands, key=lambda t: t[2])
            if best is None or c[2] > best[2] + 1e-15:
                best = c
        return best[0], best[1], sign * best[2]

    def min_rho_A(self):
        th, side, k = self.scan_A("kappa", 1.0)
        return th, 1.0 / k

    def negative(self):
        """First and last cam angle (deg) with Rb + s + s'' < 0: a 0.01 deg grid, then each end by bisection."""
        bad = lambda x: self.A(x * DEG)["flat"] < 0
        hit = [i for i in range(36000) if bad(i / 100)]
        ends = []
        for i, step in ((hit[0], -1), (hit[-1], 1)):
            inside, outside = i / 100, (i + step) / 100
            for _ in range(60):
                mid = 0.5 * (inside + outside)
                inside, outside = (mid, outside) if bad(mid) else (inside, mid)
            ends.append(0.5 * (inside + outside))
        return ends

    def point(self, th):
        """The profile point in the cam frame (the loop of an undercut profile included)."""
        q = self.A(th)
        nx, ny = -(q["s1"] - self.e) / q["V"], q["r"] / q["V"]
        return rot(-th, (self.e - self.Rr * nx, q["r"] - self.Rr * ny))

    def corner(self):
        """(a, b, point): the cam angles whose profile points coincide, where the loop is cut off. None with no loop."""
        hit = [i for i in range(36000) if self.A(i / 100 * DEG)["sigma"] < -1e-9 * self.Rp]
        if not hit:
            return None
        lo, hi = hit[0] / 100 * DEG, hit[-1] / 100 * DEG
        a, b, h = lo - (hi - lo), hi + (hi - lo), 1e-7
        for _ in range(60):
            p, q, pa, qb = self.point(a), self.point(b), self.point(a + h), self.point(b + h)
            fx, fy = p[0] - q[0], p[1] - q[1]
            j11, j12 = (pa[0] - p[0]) / h, -(qb[0] - q[0]) / h
            j21, j22 = (pa[1] - p[1]) / h, -(qb[1] - q[1]) / h
            det = j11 * j22 - j12 * j21
            a, b = a - (fx * j22 - j12 * fy) / det, b - (j11 * fy - fx * j21) / det
        p, q = self.point(a), self.point(b)
        assert math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-12 and a < lo and b > hi
        return a, b, p

    def below(self, cut, th):
        """How far the roller centre sits below the program on the cam as cut: it rests on the corner inside the loop."""
        if cut is None or not cut[0] < th < cut[1]:
            return 0.0
        X, Y = rot(th, cut[2])
        return (self.d + self.m.at(th, 1)[0]) - (Y + math.sqrt(self.Rr * self.Rr - (X - self.e) ** 2))

    def min_sigma_A(self):
        th, side, v = self.scan_A("sigma", -1.0)
        return th, v

    def verdict(self, tol=1e-9):
        _, v = self.min_sigma_A()
        return "follows" if v > tol * self.Rp else ("sharp-point" if v >= -tol * self.Rp else "turns-back")

    # --- method B1: positions only
    def pitchB(self, th, p):
        return rot(-th, (self.e, self.d + self.m.sB(th, p)))

    def _side(self, th, p):
        a, b = p[0], p[1]
        if th - a < 0.03:
            return 1
        if b - th < 0.03:
            return -1
        return 0

    def tanB(self, th, p):
        sd = self._side(th, p)
        P = lambda t: self.pitchB(t, p)
        out = []
        for c in (0, 1):
            if sd == 0:
                f = lambda h: (P(th + h)[c] - P(th - h)[c]) / (2 * h)
            else:
                f = lambda h, sg=sd: sg * (-3 * P(th)[c] + 4 * P(th + sg * h)[c] - P(th + 2 * sg * h)[c]) / (2 * h)
            out.append(rich(f, 0.01, 6, 4))
        return out

    def phiB(self, th, p):
        V = rot(th, self.tanB(th, p))
        return math.atan2(V[1], V[0])

    def kappaB(self, th, p):
        sd = self._side(th, p)
        P = lambda t: self.pitchB(t, p)
        if sd == 0:
            f = lambda h: -curv3(P(th - h), P(th), P(th + h))
            return rich(f, 0.01, 6, 4)
        if sd > 0:
            f = lambda h: -curv3(P(th), P(th + h), P(th + 2 * h))
        else:
            f = lambda h: -curv3(P(th - 2 * h), P(th - h), P(th))
        return rich(f, 0.005, 7, 2)

    def peaks_B(self, n=600):
        out = {}
        for kind, a, b, k in self.m.strokes():
            best = (-1.0, 0.0, 0.0)
            for p in [q for q in self.m.pcs if q[2] == k]:
                for t, v in ((p[0], self.phiB(p[0], p)), (p[1], self.phiB(p[1], p))):
                    if abs(v) > best[0]:
                        best = (abs(v), t, v)
                xs = [p[0] + (p[1] - p[0]) * (i + 0.5) / n for i in range(n)]
                vs = [abs(self.phiB(x, p)) for x in xs]
                i = max(range(n), key=lambda j: vs[j])
                lo, hi = xs[max(i - 1, 0)], xs[min(i + 1, n - 1)]
                x, v = golden_max(lambda t: abs(self.phiB(t, p)), lo, hi, 60)
                if v > best[0]:
                    best = (v, x, self.phiB(x, p))
            out[kind] = best
        return out

    def min_rho_B(self, n=300):
        best = (-1e9, 0.0)
        for p in self.m.pcs:
            for t in (p[0], p[1]):
                v = self.kappaB(t, p)
                if v > best[0]:
                    best = (v, t)
            xs = [p[0] + (p[1] - p[0]) * (i + 0.5) / n for i in range(n)]
            vs = [self.kappaB(x, p) for x in xs]
            i = max(range(n), key=lambda j: vs[j])
            if 0 < i < n - 1:
                x, v = golden_max(lambda t: self.kappaB(t, p), xs[i - 1], xs[i + 1], 60)
                if v > best[0]:
                    best = (v, x)
        return best[1], 1.0 / best[0]

    # --- method B2: drop a roller onto the polygon of the A cam
    def polygon(self, n=14400):
        pts = []
        for i in range(n):
            th = TAU * (i + 0.37) / n
            q = self.A(th)
            nx, ny = -(q["s1"] - self.e) / q["V"], q["r"] / q["V"]
            pts.append(rot(-th, (self.e - self.Rr * nx, q["r"] - self.Rr * ny)))
        return pts

    def drop(self, pts, th):
        """Height of the roller centre on the follower line when the roller rests on the drawn cam."""
        best = -1e9
        for (x, y) in pts:
            X, Y = rot(th, (x, y))
            dx = X - self.e
            if abs(dx) <= self.Rr and Y > 0:
                best = max(best, Y + math.sqrt(self.Rr * self.Rr - dx * dx))
        return best


# ------------------------------------------------------------------------------------------------
# Swinging roller follower (the quantities C05 consumes from C04), methods A and B1
# ------------------------------------------------------------------------------------------------
class Sw:
    def __init__(self, prog, c, L, Rb, Rr):
        self.m, self.c, self.L, self.Rb, self.Rr = prog, c, L, Rb, Rr
        self.Rp = Rb + Rr
        self.psi0 = math.acos((c * c + L * L - self.Rp ** 2) / (2 * c * L))

    def A(self, th, side=1):
        lam, l1, l2, _ = self.m.at(th, side)
        c, L = self.c, self.L
        psi = self.psi0 + lam
        a = (math.cos(psi), math.sin(psi))
        Ja = (-a[1], a[0])
        C = (-c + L * a[0], L * a[1])
        JC = (-C[1], C[0])
        V = (L * l1 * Ja[0] - JC[0], L * l1 * Ja[1] - JC[1])
        Vp = (L * l2 * Ja[0] + L * l1 * (1 - l1) * a[0], L * l2 * Ja[1] + L * l1 * (1 - l1) * a[1])
        V2 = V[0] ** 2 + V[1] ** 2
        al = (V[0] * Vp[1] - V[1] * Vp[0]) / V2
        N, D = L - c * math.cos(psi) - L * l1, c * math.sin(psi)
        Np, Dp = c * math.sin(psi) * l1 - L * l2, c * math.cos(psi) * l1
        return {"phi": math.atan2(N, D), "num": Np * D - N * Dp, "kappa": (1 - al) / math.sqrt(V2),
                "sigma": math.sqrt(V2) - self.Rr * (1 - al), "C": C, "psi": psi}

    def peaks_A(self):
        out = {}
        for kind, a, b, k in self.m.strokes():
            cands = []
            for p in [q for q in self.m.pcs if q[2] == k]:
                cands += [(p[0], 1), (p[1], -1)]
                f = lambda t: self.A(t)["num"]
                xs = [p[0] + (p[1] - p[0]) * (i + 0.5) / 400 for i in range(400)]
                for x0, x1 in zip(xs, xs[1:]):
                    if (f(x0) > 0) != (f(x1) > 0):
                        cands.append((bisect(f, x0, x1, 90), 1))
            best = max(cands, key=lambda cc: abs(self.A(cc[0], cc[1])["phi"]))
            q = self.A(best[0], best[1])
            out[kind] = (abs(q["phi"]), best[0], q["phi"])
        return out

    def min_rho_A(self, n=2000):
        best = (-1e9, 0.0)
        for p in self.m.pcs:
            for t, sd in ((p[0], 1), (p[1], -1)):
                v = self.A(t, sd)["kappa"]
                if v > best[0]:
                    best = (v, t)
            xs = [p[0] + (p[1] - p[0]) * (i + 0.5) / n for i in range(n)]
            vs = [self.A(x)["kappa"] for x in xs]
            i = max(range(n), key=lambda j: vs[j])
            if 0 < i < n - 1:
                x, v = golden_max(lambda t: self.A(t)["kappa"], xs[i - 1], xs[i + 1])
                if v > best[0]:
                    best = (v, x)
        return best[1], 1.0 / best[0]

    def min_sigma_A(self, n=2000):
        best = (1e9, 0.0)
        for p in self.m.pcs:
            xs = [p[0], p[1]] + [p[0] + (p[1] - p[0]) * (i + 0.5) / n for i in range(n)]
            for j, x in enumerate(xs):
                v = self.A(x, -1 if j == 1 else 1)["sigma"]
                if v < best[0]:
                    best = (v, x)
        return best[1], best[0]

    # B1: pitch point from crossing circles and a turn about the pivot
    def pitchB(self, th, p):
        c, L, Rp = self.c, self.L, self.Rp
        x = (L * L - Rp * Rp - c * c) / (2 * c)           # crossing of |X| = Rp and |X - P| = L, P = (-c, 0)
        y = math.sqrt(L * L - (x + c) ** 2)
        lam = self.m.sB(th, p)
        z = complex(x + c, y) * complex(math.cos(lam), math.sin(lam))
        return rot(-th, (z.real - c, z.imag))

    def phiB(self, th, p):
        sd = 0 if (th - p[0] > 0.03 and p[1] - th > 0.03) else (1 if th - p[0] <= 0.03 else -1)
        P = lambda t: self.pitchB(t, p)
        T = []
        for cc in (0, 1):
            if sd == 0:
                f = lambda h: (P(th + h)[cc] - P(th - h)[cc]) / (2 * h)
            else:
                f = lambda h, sg=sd: sg * (-3 * P(th)[cc] + 4 * P(th + sg * h)[cc] - P(th + 2 * sg * h)[cc]) / (2 * h)
            T.append(rich(f, 0.01, 6, 4))
        V = rot(th, T)
        nv = (-V[1], V[0])
        C = rot(th, P(th))
        a = ((C[0] + self.c) / self.L, C[1] / self.L)
        return math.atan2(nv[0] * a[0] + nv[1] * a[1], -nv[0] * a[1] + nv[1] * a[0])

    def kappaB(self, th, p):
        P = lambda t: self.pitchB(t, p)
        return rich(lambda h: -curv3(P(th - h), P(th), P(th + h)), 0.01, 6, 4)


# ------------------------------------------------------------------------------------------------
# Design searches owned by C05
# ------------------------------------------------------------------------------------------------
def grid_search(F, lo, hi, step):
    """Least x in [lo, hi] with F(x) >= 0: a grid of `step`, then bisection between the last grid point
    where F < 0 and the first where F >= 0. Returns (state, x, crossings, grid points)."""
    n = int(round((hi - lo) / step))
    xs = [lo + i * step for i in range(n + 1)]
    ok = [F(x) >= 0 for x in xs]
    cross = sum(1 for i in range(n) if ok[i] != ok[i + 1])
    if all(ok):
        return "already-meets", lo, cross, n + 1
    if not any(ok):
        return "not-in-range", None, cross, n + 1
    if cross != 1 or not ok[-1]:
        return "non-monotone", None, cross, n + 1
    i = ok.index(True)
    return "found", bisect(F, xs[i - 1], xs[i], 200), cross, n + 1


def phi_ret(geom):
    return geom.peaks_A()["return"][0]


def phi_rise(geom):
    return geom.peaks_A()["rise"][0]


def phi_all(geom):
    return max(v[0] for v in geom.peaks_A().values())


# ------------------------------------------------------------------------------------------------
# Output blocks
# ------------------------------------------------------------------------------------------------
def rule(title):
    print("=" * 100)
    print(title)


def pk_line(name, pk):
    for kind in ("rise", "return"):
        if kind in pk:
            v, th, sg = pk[kind]
            print("    %s largest pressure angle on the %-6s %s deg at cam angle %s deg (signed %s)"
                  % (name, kind, g(v / DEG), g(th / DEG), g(sg / DEG)))


def block_starter():
    rule("1. Starter hand-check (C05-F0): which circle the curvature belongs to")
    for R in (40 * MM, 35 * MM):
        # A: the starter's formula on x = R cos t, y = R sin t
        t = 0.7
        x1, y1, x2, y2 = -R * math.sin(t), R * math.cos(t), -R * math.cos(t), -R * math.sin(t)
        kA = (x1 * y2 - y1 * x2) / (x1 * x1 + y1 * y1) ** 1.5
        kB = curv3((R * math.cos(t - .1), R * math.sin(t - .1)), (R * math.cos(t), R * math.sin(t)),
                   (R * math.cos(t + .1), R * math.sin(t + .1)))
        worst("curvature of a circle (starter formula vs circle through three points), relative", kA, kB, kA)
        print("  circle of radius %s mm: curvature %s per m (formula), %s per m (three points)"
              % (g(R / MM), g(kA), g(kB)))
    kp = 1 / (40 * MM)
    print("  pitch circle 40 mm with a 5 mm roller: the cam is the 35 mm circle; its curvature "
          "kp / (1 - Rr kp) = %s per m; the starter's 25 per m is the pitch circle's" % g(kp / (1 - 5 * MM * kp)))
    print("  the same through the general formula: pitch curve of a 35 mm base, 5 mm roller, zero lift: "
          "kappa %s per m, cam radius rho - Rr = %s mm"
          % (g(Tr(Program(1e-3, 120, 60, 90, 90), 35 * MM, 5 * MM).A(270 * DEG)["kappa"]),
             g((1 / Tr(Program(1e-3, 120, 60, 90, 90), 35 * MM, 5 * MM).A(270 * DEG)["kappa"] - 5 * MM) / MM)))


def two_method(tr, angles=None, tag=""):
    angles = angles or [i * 15 + 7.5 for i in range(24)]
    for dg in angles:
        th = dg * DEG
        p, _ = tr.m.piece_of(th)
        q = tr.A(th)
        worst("pressure angle, rad (A atan2 vs B1 numeric tangent of the pitch curve)", q["phi"], tr.phiB(th, p))
        worst("pitch-curve curvature (A closed form vs B1 circle through three points), relative to 1/Rp",
              q["kappa"], tr.kappaB(th, p), 1 / tr.Rp)


def block_preset():
    rule("2. Preset C05-P001 (plan C05-W1): the design brief, limit 30 deg")
    tr = Tr(BRIEF, 30 * MM, 10 * MM)
    two_method(tr)
    print("  [C05-P001] base 30, roller 10 (prime 40), in line, lift 20 mm; %s; cam counter-clockwise" % BRIEF.desc)
    print("    cam deg  s mm                  s' mm/rad             radius mm             pressure deg          "
          "pitch radius mm (convex +)")
    for dg in range(0, 360, 30):
        q = tr.A(dg * DEG)
        print("    %5d   %-21s %-21s %-21s %-21s %s" % (dg, g(q["s"] / MM), g(q["s1"] / MM), g(q["r"] / MM),
                                                     g(q["phi"] / DEG), g(1 / q["kappa"] / MM)))
    pa, pb = tr.peaks_A(), tr.peaks_B()
    for kind in ("rise", "return"):
        worst("largest pressure angle on a stroke, rad (A roots vs B1 grid and golden search)", pa[kind][0], pb[kind][0])
        worst("cam angle of a largest pressure angle, rad (A vs B1)", pa[kind][1], pb[kind][1])
    pk_line("A", pa)
    print("    B1 largest pressure angles %s and %s deg" % (g(pb["rise"][0] / DEG), g(pb["return"][0] / DEG)))
    th, rho = tr.min_rho_A()
    thB, rhoB = tr.min_rho_B()
    worst("smallest convex pitch radius (A scan and golden vs B1 three-point circles), relative", rho, rhoB, rho)
    print("    smallest convex pitch radius %s mm at %s deg (B1 %s mm at %s deg); cam radius there %s mm"
          % (g(rho / MM), g(th / DEG), g(rhoB / MM), g(thB / DEG), g((rho - 10 * MM) / MM)))
    th2, _, kmin = tr.scan_A("kappa", -1.0)
    print("    least curvature %s per m at %s deg (hollow: the pitch curve bends away from the cam centre)"
          % (g(kmin), g(th2 / DEG)))
    ths, sg = tr.min_sigma_A()
    print("    least travel rate %s mm/rad at %s deg: %s" % (g(sg / MM), g(ths / DEG), tr.verdict()))
    lim = 30 * DEG
    print("  over the limit of 30 deg: return yes, rise no. Four ways to bring the return to 30 deg:")
    print("    base radius (roller 10): rise / return largest pressure angle, deg")
    for Rb in (20, 30, 40, 50, 60):
        p = Tr(BRIEF, Rb * MM, 10 * MM).peaks_A()
        print("      %2d mm   %s / %s" % (Rb, g(p["rise"][0] / DEG), g(p["return"][0] / DEG)))
    st, Rb_need, cr, npts = grid_search(lambda Rb: lim - phi_all(Tr(BRIEF, Rb, 10 * MM)), 5 * MM, 200 * MM, 1 * MM)
    Rb_B = regula_falsi(lambda Rb: lim - Tr(BRIEF, Rb, 10 * MM).peaks_B(300)["return"][0], 30 * MM, 40 * MM)
    worst("least base radius for a pressure-angle limit (A grid and bisection vs B1 regula falsi), relative",
          Rb_need, Rb_B, Rb_need)
    print("    (a) least base radius for 30 deg: %s mm (prime %s mm); B1 %s mm; search %s, %d grid points "
          "of 1 mm, %d crossing; least whole mm %d"
          % (g(Rb_need / MM), g((Rb_need + 10 * MM) / MM), g(Rb_B / MM), st, npts, cr, math.ceil(Rb_need / MM - 1e-9)))
    e_need = bisect(lambda e: lim - phi_ret(Tr(BRIEF, 30 * MM, 10 * MM, e)), -8 * MM, 0.0)
    e_B = regula_falsi(lambda e: lim - Tr(BRIEF, 30 * MM, 10 * MM, e).peaks_B(300)["return"][0], -3 * MM, 0.0)
    worst("offset for a pressure-angle limit (A bisection vs B1 regula falsi), relative to Rp", e_need, e_B, 40 * MM)
    print("    (b) follower line %s mm to the left (B1 %s mm); the rise then %s deg (in line %s deg)"
          % (g(-e_need / MM), g(-e_B / MM), g(phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e_need)) / DEG),
             g(phi_rise(tr) / DEG)))
    for e_mm in (-15, -10, -5, 5, 10):
        p = Tr(BRIEF, 30 * MM, 10 * MM, e_mm * MM).peaks_A()
        print("      offset %+3d mm: rise %s deg, return %s deg, low dwell %s deg"
              % (e_mm, g(p["rise"][0] / DEG), g(p["return"][0] / DEG),
                 g(math.atan2(abs(e_mm), math.sqrt(40.0 ** 2 - e_mm ** 2)) / DEG)))
    e_bal = bisect(lambda e: phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e)) - phi_ret(Tr(BRIEF, 30 * MM, 10 * MM, e)),
                   -8 * MM, 0.0)
    print("      rise and return equal, %s deg, with the line %s mm to the left"
          % (g(phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e_bal)) / DEG), g(-e_bal / MM)))
    b_need = bisect(lambda b: lim - phi_ret(Tr(chapter_like(b), 30 * MM, 10 * MM)), 40.0, 170.0)
    b_B = regula_falsi(lambda b: lim - Tr(chapter_like(b), 30 * MM, 10 * MM).peaks_B(300)["return"][0], 60.0, 70.0)
    worst("stroke angle for a pressure-angle limit (A bisection vs B1 regula falsi), relative", b_need, b_B, b_need)
    print("    (c) a return of %s deg (B1 %s deg) gives 30 deg; the bottom dwell becomes %s deg"
          % (g(b_need), g(b_B), g(180 - b_need)))
    print("    (d) another law on the 60 deg return: largest return pressure angle; smallest convex pitch radius")
    for law in ("SHM", "P345", "CYC", "PAR", "UV"):
        t = Tr(chapter_like(60, law), 30 * MM, 10 * MM)
        th, rho = t.min_rho_A()
        print("      %-5s %s deg; %s mm at %s deg" % (law, g(phi_ret(t) / DEG), g(rho / MM), g(th / DEG)))
    print("  roller size with the base kept at 30 mm (C05-P008):")
    print("    roller mm  prime mm  largest return deg      smallest convex pitch radius mm  cam radius there mm")
    for Rr in (5, 10, 12, 13, 15, 20, 30):
        t = Tr(BRIEF, 30 * MM, Rr * MM)
        th, rho = t.min_rho_A()
        print("    %3d        %3d       %-22s  %-31s  %s" % (Rr, 30 + Rr, g(phi_ret(t) / DEG), g(rho / MM),
                                                          g((rho - Rr * MM) / MM)))
    st, Rr_need, cr, npts = grid_search(lambda Rr: lim - phi_ret(Tr(BRIEF, 30 * MM, Rr)), 1 * MM, 100 * MM, 1 * MM)
    t = Tr(BRIEF, 30 * MM, Rr_need)
    print("    least roller for 30 deg with base 30: %s mm (search %s, %d crossing); cam radius left %s mm"
          % (g(Rr_need / MM), st, cr, g((t.min_rho_A()[1] - Rr_need) / MM)))
    return tr


def block_undercut():
    rule("3. C05-P002 (plan C05-W2): undercutting and the flat face on the design brief")
    print("  return angle, smallest convex pitch radius (A; B1) at cam angle, cam radius left (roller 10), verdict")
    for b in (90, 60, 45, 40, 35, 30):
        t = Tr(chapter_like(b), 30 * MM, 10 * MM)
        th, rho = t.min_rho_A()
        thB, rhoB = t.min_rho_B()
        worst("smallest convex pitch radius (A scan and golden vs B1 three-point circles), relative", rho, rhoB, rho)
        print("    %3d deg  %-20s (B1 %-20s) at %-8s deg  %-22s %s"
              % (b, g(rho / MM), g(rhoB / MM), g(round(th / DEG, 9)), g((rho - 10 * MM) / MM), t.verdict()))
    bcut = bisect(lambda b: Tr(chapter_like(b), 30 * MM, 10 * MM).min_rho_A()[1] - 10 * MM, 20.0, 60.0)
    print("    the cam comes to a point when the return is %s deg" % g(bcut))
    print("  nose formula rho = r^2 / (r - s''), r = Rp + h = 60 mm, s'' = -h pi^2 / (2 beta^2) at the start of the return:")
    for b in (90, 60, 45, 30):
        s2 = -(20 * MM / 2) * (math.pi / (b * DEG)) ** 2
        rn = (60 * MM) ** 2 / (60 * MM - s2)
        rg = 1 / Tr(chapter_like(b), 30 * MM, 10 * MM).A(180 * DEG)["kappa"]
        worst("nose radius (hand formula vs general curvature), relative", rn, rg, rn)
        print("    return %2d deg: s'' %s mm, rho %s mm (general formula %s mm)" % (b, g(s2 / MM), g(rn / MM), g(rg / MM)))
    print("  roller size on the brief cam, base 30: smallest convex pitch radius and cam radius")
    for Rr in (5, 10, 15, 20, 30):
        th, rho = Tr(BRIEF, 30 * MM, Rr * MM).min_rho_A()
        print("    roller %2d mm: %s mm, cam %s mm" % (Rr, g(rho / MM), g((rho - Rr * MM) / MM)))
    tf = Tr(BRIEF, 30 * MM, 0.0)
    th, _, v = tf.scan_A("flat", -1.0)
    s1max = tf.scan_A("s1", 1.0)[2]
    s1min = tf.scan_A("s1", -1.0)[2]
    lim = -(v - 30 * MM)
    neg = tf.negative()
    # B: flat-face limit from a fine table of s + s'' by method B differences (C, a hand table)
    sB2 = []
    for i in range(3600):
        thh = (i + 0.5) / 10 * DEG
        p, _ = BRIEF.piece_of(thh)
        f = lambda hh: (BRIEF.sB(thh + hh, p) - 2 * BRIEF.sB(thh, p) + BRIEF.sB(thh - hh, p)) / hh ** 2
        sB2.append(BRIEF.sB(thh, p) + rich(f, 0.004, 5, 4))
    limB = max(-x for x in sB2)
    worst("flat-face base limit max(-(s + s'')) (A scan vs B second differences on a 0.1 deg table), relative",
          lim, limB, lim)
    print("  flat face, base 30: touching point %s mm right and %s mm left; face at least %s mm"
          % (g(s1max / MM), g(-s1min / MM), g((s1max - s1min) / MM)))
    print("    least Rb + s + s'' %s mm at %s deg; base must exceed %s mm (B1 table %s mm); negative from %s to %s deg"
          % (g(v / MM), g(th / DEG), g(lim / MM), g(limB / MM), g(neg[0]), g(neg[-1])))
    tc = Tr(CHAPTER, 30 * MM, 0.0)
    v2 = tc.scan_A("flat", -1.0)[2]
    print("    chapter cam for comparison: least Rb + s + s'' %s mm; base must exceed %s mm; face at least %s mm"
          % (g(v2 / MM), g(-(v2 - 30 * MM) / MM), g((tc.scan_A("s1", 1.0)[2] - tc.scan_A("s1", -1.0)[2]) / MM)))


def block_rates():
    rule("4. Smoother laws (C05-P004 and the chapter rise); C02's peak coefficients consumed, B1 grids check them")
    T, h = 0.1, 20 * MM
    print("  chapter rise, lift 20 mm in 0.1 s; base 30, roller 10, in line:")
    print("    law    peak v m/s            peak a m/s2           peak finite jerk m/s3  step in a at the ends m/s2  "
          "rise pressure deg     smallest convex pitch mm")
    for law in ("SHM", "PAR", "CYC", "P345"):
        cv, ca, cj = PEAK[law]
        xs = [(i + 0.5) / 20000 for i in range(20000)]
        hb = 1e-6
        vB = max(abs((law_B(law, x + hb) - law_B(law, x - hb)) / (2 * hb)) for x in xs)
        worst("law peak velocity coefficient (closed form vs B1 grid of differences), relative", cv, vB, cv)
        t = Tr(Program(h, 120, 60, 90, 90, law, law), 30 * MM, 10 * MM)
        step = abs(law_A(law, 0.0)[2]) * h / T ** 2
        print("    %-5s  %-21s %-21s %-22s %-27s %-21s %s"
              % (law, g(cv * h / T), g(ca * h / T ** 2), g(cj * h / T ** 3), g(step), g(phi_rise(t) / DEG),
                 g(t.min_rho_A()[1] / MM)))
    w, hh, bb = 25.0, 18 * MM, 80 * DEG
    T = bb / w
    print("  [C05-P004 (plan C05-P2)] lift 18 mm in 80 deg at 25 rad/s: stroke time %s s" % g(T))
    for law in ("SHM", "CYC", "P345"):
        cv, ca, cj = PEAK[law]
        print("    %-5s peak v %s m/s, peak a %s m/s2, peak finite jerk %s m/s3, step in a at each end %s m/s2"
              % (law, g(cv * hh / T), g(ca * hh / T ** 2), g(cj * hh / T ** 3), g(abs(law_A(law, 0.0)[2]) * hh / T ** 2)))


def block_cases():
    rule("5. C05-P003 and C05-P005 to C05-P007")
    lim = 30 * DEG
    m = Program(25 * MM, 100, 40, 120, 100, "CYC", "CYC")
    t = Tr(m, 28 * MM, 9 * MM)
    two_method(t)
    print("  [C05-P003 (plan C05-P1, completed)] base 28, roller 9 (prime 37), in line, lift 25 mm; %s" % m.desc)
    pa, pb = t.peaks_A(), t.peaks_B()
    pk_line("A", pa)
    print("    B1 %s and %s deg" % (g(pb["rise"][0] / DEG), g(pb["return"][0] / DEG)))
    st, Rb_need, cr, npts = grid_search(lambda Rb: lim - phi_all(Tr(m, Rb, 9 * MM)), 5 * MM, 200 * MM, 1 * MM)
    Rb_B = regula_falsi(lambda Rb: lim - Tr(m, Rb, 9 * MM).peaks_B(300)["rise"][0], 28 * MM, 31 * MM)
    worst("least base radius for a pressure-angle limit (A grid and bisection vs B1 regula falsi), relative",
          Rb_need, Rb_B, Rb_need)
    t2 = Tr(m, Rb_need, 9 * MM)
    print("    least base radius for 30 deg: %s mm (prime %s mm; B1 %s mm); search %s, %d crossing; whole mm %d; "
          "then the return is %s deg" % (g(Rb_need / MM), g((Rb_need + 9 * MM) / MM), g(Rb_B / MM), st, cr,
                                        math.ceil(Rb_need / MM - 1e-9), g(phi_ret(Tr(m, math.ceil(Rb_need / MM - 1e-9) * MM, 9 * MM)) / DEG)))
    best = None
    for p in [q for q in m.pcs if q[2] == 0]:
        xs = [p[0] + (p[1] - p[0]) * (i + 0.5) / 2000 for i in range(2000)]
        i = max(range(2000), key=lambda j: t.A(xs[j])["kappa"])
        x, v = golden_max(lambda u: t.A(u)["kappa"], xs[i - 1], xs[i + 1])
        best = (x, v)
    thw, rhow = t.min_rho_A()
    print("    smallest convex pitch radius on the rise %s mm at %s deg; over the whole cam %s mm at %s deg; cam %s mm; %s"
          % (g(1 / best[1] / MM), g(best[0] / DEG), g(rhow / MM), g(thw / DEG), g((rhow - 9 * MM) / MM), t.verdict()))
    # C05-P005: both rules on the brief cam with a 30 deg return
    m5 = chapter_like(30)
    print("  [C05-P005] the brief cam with the return in 30 deg (dwell 150), roller 10, in line; limit 30 deg")
    t5 = Tr(m5, 30 * MM, 10 * MM)
    print("    base 30: smallest convex pitch radius %s mm at %s deg, largest return pressure angle %s deg, %s"
          % (g(t5.min_rho_A()[1] / MM), g(t5.min_rho_A()[0] / DEG), g(phi_ret(t5) / DEG), t5.verdict()))
    s2 = m5.at(180 * DEG)[2]
    Rr = 10 * MM
    r = (Rr + math.sqrt(Rr * Rr - 4 * Rr * s2)) / 2
    print("    C: nose s'' %s mm; r^2 = Rr (r - s'') gives r %s mm, prime %s mm, base %s mm"
          % (g(s2 / MM), g(r / MM), g((r - 20 * MM) / MM), g((r - 30 * MM) / MM)))
    st, Rb_cut, cr, npts = grid_search(lambda Rb: Tr(m5, Rb, Rr).min_sigma_A()[1], 5 * MM, 200 * MM, 1 * MM)
    Rb_cutB = regula_falsi(lambda Rb: Tr(m5, Rb, Rr).min_rho_B(200)[1] - Rr, 34 * MM, 37 * MM)
    worst("least base radius for no undercutting (A grid and bisection on least sigma vs B1 regula falsi on "
          "three-point radius), relative", Rb_cut, Rb_cutB, Rb_cut)
    worst("least base radius for no undercutting (A search vs C nose quadratic), relative", Rb_cut, r - 30 * MM, Rb_cut)
    tb = Tr(m5, Rb_cut, Rr)
    print("    A: least base radius for no undercutting %s mm (search %s, %d crossing; B1 %s mm); there the cam "
          "%s, smallest pitch radius at %s deg" % (g(Rb_cut / MM), st, cr, g(Rb_cutB / MM), tb.verdict(),
                                                   g(tb.min_rho_A()[0] / DEG)))
    st2, Rb_lim, cr2, _ = grid_search(lambda Rb: 30 * DEG - phi_all(Tr(m5, Rb, Rr)), 5 * MM, 200 * MM, 1 * MM)
    print("    least base radius for 30 deg: %s mm (search %s); both rules: %s mm, whole mm %d"
          % (g(Rb_lim / MM), st2, g(max(Rb_cut, Rb_lim) / MM), math.ceil(max(Rb_cut, Rb_lim) / MM - 1e-9)))
    for Rb in (30, 35, 36, 40, 60, 61):
        tt = Tr(m5, Rb * MM, Rr)
        print("      base %2d: smallest pitch radius %s mm, cam %s, return %s deg"
              % (Rb, g(tt.min_rho_A()[1] / MM), tt.verdict(), g(phi_ret(tt) / DEG)))
    cut5 = t5.corner()
    loose = [p for k, p in enumerate(t5.polygon()) if not cut5[0] < TAU * (k + 0.37) / 14400 < cut5[1]] + [cut5[2]]
    offs = [(dg, t5.below(cut5, dg * DEG)) for dg in (179.7, 180.3, 181.0, 182.0, 185.0, 200.0)]
    big = max((t5.below(cut5, cut5[0] + (cut5[1] - cut5[0]) * k / 4000), cut5[0] + (cut5[1] - cut5[0]) * k / 4000) for k in range(4001))
    poly = max(abs((t5.d + m5.at(dg * DEG)[0]) - t5.drop(loose, dg * DEG) - o) for dg, o in offs)
    print("    B2 drop test, base 30, on the cam as cut (loop removed at its corner): roller centre below the program by " +
          ", ".join("%s mm at %s deg" % (g(o / MM), g(dg)) for dg, o in offs) +
          "; largest %s mm at %s deg; the loop-free polygon agrees to %s mm" % (g(big[0] / MM), g(big[1] / DEG), g(poly / MM)))
    ptb = tb.polygon()
    wb = max(abs(tb.drop(ptb, (i * 7.3 + 1.1) * DEG) - (tb.d + m5.at((i * 7.3 + 1.1) * DEG)[0])) for i in range(49))
    worst("program recovered from the finished cam at the no-undercut base (A vs B2 drop test), relative to Rp + h",
          wb, 0.0, tb.Rp + 20 * MM)
    print("    B2 drop test at the least base radius: largest difference from the program %s mm over 49 angles" % g(wb / MM))
    # C05-P006: the P003 cam with a quicker return
    m6 = Program(25 * MM, 100, 40, 50, 170, "CYC", "CYC")
    print("  [C05-P006] the C05-P003 follower (roller 9) with the return in 50 deg CYC (dwell 170); limit 30 deg")
    t6 = Tr(m6, 28 * MM, 9 * MM)
    pk_line("base 28:", t6.peaks_A())
    th6, r6 = t6.min_rho_A()
    print("    base 28: smallest convex pitch radius %s mm at %s deg, %s" % (g(r6 / MM), g(th6 / DEG), t6.verdict()))
    st, Rb6, cr, _ = grid_search(lambda Rb: Tr(m6, Rb, 9 * MM).min_sigma_A()[1], 5 * MM, 200 * MM, 1 * MM)
    Rb6B = regula_falsi(lambda Rb: Tr(m6, Rb, 9 * MM).min_rho_B(200)[1] - 9 * MM, 5 * MM, 28 * MM)
    worst("least base radius for no undercutting (A grid and bisection on least sigma vs B1 regula falsi on "
          "three-point radius), relative", Rb6, Rb6B, Rb6)
    st2, Rb6l, cr2, _ = grid_search(lambda Rb: 30 * DEG - phi_all(Tr(m6, Rb, 9 * MM)), 5 * MM, 200 * MM, 1 * MM)
    Rb6lB = regula_falsi(lambda Rb: 30 * DEG - Tr(m6, Rb, 9 * MM).peaks_B(300)["return"][0], 40 * MM, 60 * MM)
    worst("least base radius for a pressure-angle limit (A grid and bisection vs B1 regula falsi), relative",
          Rb6l, Rb6lB, Rb6l)
    print("    least base radius for no undercutting %s mm (search %s; B1 %s); for 30 deg %s mm (search %s; B1 %s); "
          "both %s mm, whole mm %d" % (g(Rb6 / MM), st, g(Rb6B / MM), g(Rb6l / MM), st2, g(Rb6lB / MM),
                                       g(max(Rb6, Rb6l) / MM), math.ceil(max(Rb6, Rb6l) / MM - 1e-9)))
    t6b = Tr(m6, math.ceil(max(Rb6, Rb6l) / MM - 1e-9) * MM, 9 * MM)
    pk_line("whole-mm base:", t6b.peaks_A())
    s2n = m6.at(140 * DEG)[2]
    print("    (at the start of the return the cycloidal s'' is %s mm, so the nose formula gives rho = r there "
          "and the smallest radius lies elsewhere)" % g(s2n / MM))
    # C05-P007: the swinging follower
    print("  [C05-P007] the C04 preset swinging follower (pivot 85, arm 75, base 30, roller 10, swing 15 deg) "
          "with the return in 60 deg; limit 30 deg")
    for tag, ret, Rb, c in (("as given", 60, 30, 85), ("base 35, pivot 90", 60, 35, 90), ("return 75 deg", 75, 30, 85),
                            ("return 80 deg", 80, 30, 85), ("chapter return 90 deg", 90, 30, 85)):
        prog = Program(15 * DEG, 120, 60, ret, 180 - ret)
        s = Sw(prog, c * MM, 75 * MM, Rb * MM, 10 * MM)
        pk = s.peaks_A()
        th, rho = s.min_rho_A()
        ths, sg = s.min_sigma_A()
        for dg in (30.0, 75.0, 200.0, 215.0):
            p, _ = prog.piece_of(dg * DEG)
            worst("swinging pressure angle, rad (A closed form vs B1 numeric normal)", s.A(dg * DEG)["phi"], s.phiB(dg * DEG, p))
            worst("swinging pitch curvature (A vs B1 three-point), relative to 1/Rp", s.A(dg * DEG)["kappa"],
                  s.kappaB(dg * DEG, p), 1 / s.Rp)
        print("    %-22s start %s deg; largest rise %s deg at %s, return %s deg at %s; smallest convex pitch "
              "radius %s mm at %s deg; least travel rate %s mm/rad: %s"
              % (tag, g(s.psi0 / DEG), g(pk["rise"][0] / DEG), g(pk["rise"][1] / DEG), g(pk["return"][0] / DEG),
                 g(pk["return"][1] / DEG), g(rho / MM), g(th / DEG), g(sg / MM),
                 "follows" if sg > 1e-12 else "turns back"))
    print("    monotonicity of the largest swinging pressure angle in the base radius (pivot 85, arm 75, return 60):")
    vals = []
    for Rb in range(20, 46, 5):
        prog = Program(15 * DEG, 120, 60, 60, 120)
        s = Sw(prog, 85 * MM, 75 * MM, Rb * MM, 10 * MM)
        pk = s.peaks_A()
        vals.append("base %d: rise %s, return %s" % (Rb, g(round(pk["rise"][0] / DEG, 6)), g(round(pk["return"][0] / DEG, 6))))
    print("      " + "; ".join(vals))


def block_monotone():
    rule("6. Search policy: monotonicity of the searched quantities on their grids")
    rows = [("brief cam, largest pressure angle against base radius (roller 10, in line)",
             lambda Rb: phi_all(Tr(BRIEF, Rb, 10 * MM)), 5, 200, 1, -1),
            ("brief cam, largest pressure angle against base radius (roller 10, 5 mm to the right)",
             lambda Rb: phi_all(Tr(BRIEF, Rb, 10 * MM, 5 * MM)), 5, 200, 1, -1),
            ("30 deg return, least travel rate against base radius (roller 10)",
             lambda Rb: Tr(chapter_like(30), Rb, 10 * MM).min_sigma_A()[1], 5, 200, 1, 1),
            ("C05-P006, least travel rate against base radius (roller 9)",
             lambda Rb: Tr(Program(25 * MM, 100, 40, 50, 170, "CYC", "CYC"), Rb, 9 * MM).min_sigma_A()[1], 5, 200, 1, 1),
            ("brief cam, largest return pressure angle against roller radius (base 30)",
             lambda Rr: phi_ret(Tr(BRIEF, 30 * MM, Rr)), 1, 100, 1, -1),
            ("brief cam, largest return pressure angle against return angle (base 30)",
             None, 30, 180, 1, -1)]
    for name, f, lo, hi, step, sgn in rows:
        if f is None:
            xs = list(range(lo, hi + 1, step))
            vs = [phi_ret(Tr(chapter_like(x), 30 * MM, 10 * MM)) for x in xs]
        else:
            xs = list(range(lo, hi + 1, step))
            vs = [f(x * MM) for x in xs]
        bad = sum(1 for a, b in zip(vs, vs[1:]) if sgn * (b - a) < -1e-15)
        print("  %s: %d grid points, %d steps against the expected direction" % (name, len(xs), bad))
    prog = Program(15 * DEG, 120, 60, 60, 120)
    xs = list(range(15, 61))
    vs = [max(v[0] for v in Sw(prog, 85 * MM, 75 * MM, x * MM, 10 * MM).peaks_A().values()) for x in xs]
    turns = sum(1 for a, b, c in zip(vs, vs[1:], vs[2:]) if (b - a) * (c - b) < 0)
    print("  swinging follower (pivot 85, arm 75, return 60): largest pressure angle against base radius 15 to 60 mm "
          "changes direction %d times; least %s deg at base %d mm" % (turns, g(min(vs) / DEG), xs[vs.index(min(vs))]))


def block_items():
    rule("7. Assessment items C05-P101 to C05-P108 (rule |x - e| <= atol + rtol |e|, rtol 0.01; atol 0.02 mm, 0.2 deg)")
    ok_all = True

    def judge(name, unit, val, slips):
        nonlocal ok_all
        atol = 0.2 if unit == "deg" else 0.02
        band = atol + 0.01 * abs(val)
        rej = all(abs(sv - val) > band for _, sv in slips)
        ok_all = ok_all and rej
        print("    %-44s %s (accept +/- %s); slips: %s; slips rejected: %s"
              % (name, g(val), g(band), ", ".join("%s %s" % (n, g(v)) for n, v in slips), "all" if rej else "NO"))

    lim = 30 * DEG
    m1 = Program(16 * MM, 90, 30, 120, 120, "SHM", "SHM")
    print("  C05-P101 lift 16 mm, %s; base 12, roller 8 (prime 20), in line; limit 30 deg; changes offered: "
          "line 4 mm to the right, rise over 100 deg (bottom dwell 110), cycloidal rise" % m1.desc)
    p0 = Tr(m1, 12 * MM, 8 * MM).peaks_A()
    print("    as given: rise %s deg at %s deg, return %s deg" % (g(p0["rise"][0] / DEG), g(p0["rise"][1] / DEG),
                                                               g(p0["return"][0] / DEG)))
    res = {}
    for tag, t in (("4 mm right", Tr(m1, 12 * MM, 8 * MM, 4 * MM)),
                   ("rise 100", Tr(Program(16 * MM, 100, 30, 120, 110, "SHM", "SHM"), 12 * MM, 8 * MM)),
                   ("cycloidal", Tr(Program(16 * MM, 90, 30, 120, 120, "CYC", "SHM"), 12 * MM, 8 * MM))):
        p = t.peaks_A()
        res[tag] = max(p["rise"][0], p["return"][0])
        print("    %-10s rise %s deg, return %s deg: %s" % (tag, g(p["rise"][0] / DEG), g(p["return"][0] / DEG),
                                                       "meets" if res[tag] <= lim else "over"))
    judge("largest pressure angle as given, deg", "deg", p0["rise"][0] / DEG,
          [("taken at mid-rise", math.degrees(math.atan(16.0 / (20.0 + 8.0)))),
           ("prime radius only, largest slope", math.degrees(math.atan(16.0 / 20.0)))])
    judge("largest pressure angle after the change that meets 30 deg, deg", "deg", res["rise 100"] / DEG,
          [("unchanged cam", p0["rise"][0] / DEG), ("the return's value", p0["return"][0] / DEG)])
    print("  C05-P102 the brief cam: which side lowers the return, and the two largest angles with the line 3 mm to that side")
    t = Tr(BRIEF, 30 * MM, 10 * MM, -3 * MM)
    p = t.peaks_A()
    tr_ = Tr(BRIEF, 30 * MM, 10 * MM, 3 * MM).peaks_A()
    judge("return with 3 mm to the left, deg", "deg", p["return"][0] / DEG,
          [("3 mm to the right", tr_["return"][0] / DEG), ("in line", 31.48)])
    judge("rise with 3 mm to the left, deg", "deg", p["rise"][0] / DEG,
          [("3 mm to the right", tr_["rise"][0] / DEG), ("in line", 17.02)])
    print("  C05-P103 nose of a cam: in line, base 25, roller 12, lift 18 mm, simple harmonic return over 50 deg "
          "straight after the top dwell")
    m3 = Program(18 * MM, 110, 40, 50, 160, "SHM", "SHM")
    t3 = Tr(m3, 25 * MM, 12 * MM)
    s2 = m3.at(150 * DEG)[2]
    r = 55 * MM
    rn = r * r / (r - s2)
    worst("nose radius (hand formula vs general curvature), relative", rn, 1 / t3.A(150 * DEG)["kappa"], rn)
    th3, rho3 = t3.min_rho_A()
    print("    s'' at the start of the return %s mm; nose radius %s mm; smallest over the cam %s mm at %s deg; cam %s"
          % (g(s2 / MM), g(rn / MM), g(rho3 / MM), g(th3 / DEG), t3.verdict()))
    judge("pitch-curve radius at the nose, mm", "mm", rn / MM,
          [("r^2 / (r + s'')", r * r / (r + s2) / MM), ("prime radius used for r", (37 * MM) ** 2 / (37 * MM - s2) / MM),
           ("the radius r itself", r / MM)])
    judge("radius left for the cam, mm", "mm", (rn - 12 * MM) / MM, [("roller not taken off", rn / MM)])
    print("  C05-P104 flat face, base 25 mm: lift 15 mm, rise 100 SHM, dwell 20, return 70 SHM, dwell 170; "
          "a table of s and s'' at the ends and middles of the strokes")
    m4 = Program(15 * MM, 100, 20, 70, 170, "SHM", "SHM")
    tf = Tr(m4, 25 * MM, 0.0)
    rows = []
    for tag, dg, sd in (("rise start", 0, 1), ("rise middle", 50, 1), ("rise end", 100, -1), ("return start", 120, 1),
                        ("return middle", 155, 1), ("return end", 190, -1)):
        q = tf.A(dg * DEG, sd)
        rows.append((tag, q["s"], q["s2"]))
        print("    %-13s s %s mm, s'' %s mm, s + s'' %s mm" % (tag, g(q["s"] / MM), g(q["s2"] / MM),
                                                            g((q["s"] + q["s2"]) / MM)))
    th, _, v = tf.scan_A("flat", -1.0)
    lim4 = -(v - 25 * MM)
    print("    least s + s'' over the turn %s mm at %s deg (C: h (1 - pi^2 / (2 beta^2)) = %s mm); base must exceed %s mm; "
          "with base 25: %s" % (g(-lim4 / MM), g(th / DEG), g(15 * (1 - math.pi ** 2 / (2 * (70 * DEG) ** 2))),
                               g(lim4 / MM), "turns back" if v < 0 else "follows"))
    judge("least base radius for the flat face, mm", "mm", lim4 / MM,
          [("most negative s'' alone", -min(r[2] for r in rows) / MM), ("the rise end", -(rows[2][1] + rows[2][2]) / MM),
           ("base added to it", 25 + lim4 / MM)])
    print("  C05-P105 least whole-mm base radius for 30 deg on the C05-P101 cam, roller 8, in line")
    st, Rb5, cr, _ = grid_search(lambda Rb: lim - phi_all(Tr(m1, Rb, 8 * MM)), 5 * MM, 200 * MM, 1 * MM)
    print("    least base radius %s mm (search %s, %d crossing); whole mm %d" % (g(Rb5 / MM), st, cr, math.ceil(Rb5 / MM - 1e-9)))
    judge("least whole-mm base radius, mm", "mm", math.ceil(Rb5 / MM - 1e-9),
          [("rounded down", math.floor(Rb5 / MM)), ("prime radius given instead", math.ceil(Rb5 / MM - 1e-9) + 8)])
    print("  C05-P106 least base radius for no undercutting by the nose formula: lift 20 mm, simple harmonic "
          "return over 40 deg after the top dwell, roller 12")
    m6 = Program(20 * MM, 120, 60, 40, 140, "SHM", "SHM")
    s2 = m6.at(180 * DEG)[2]
    Rr = 12 * MM
    r = (Rr + math.sqrt(Rr * Rr - 4 * Rr * s2)) / 2
    Rb_c = r - 20 * MM - Rr
    st, Rb_s, cr, _ = grid_search(lambda Rb: Tr(m6, Rb, Rr).min_sigma_A()[1], 5 * MM, 200 * MM, 1 * MM)
    worst("least base radius for no undercutting (A search vs C nose quadratic), relative", Rb_s, Rb_c, Rb_s)
    print("    s'' %s mm; r %s mm; base %s mm (search %s mm, %s)" % (g(s2 / MM), g(r / MM), g(Rb_c / MM), g(Rb_s / MM), st))
    judge("least base radius for no undercutting, mm", "mm", Rb_c / MM,
          [("prime radius", (r - 20 * MM) / MM), ("r itself", r / MM), ("lift not taken off", (r - Rr) / MM)])
    print("  C05-P107 which laws have no step in acceleration at the ends of a stroke: choice (exact set)")
    for law in ("UV", "SHM", "PAR", "CYC", "P345"):
        print("    %-5s acceleration coefficient at u = 0: %s" % (law, g(law_A(law, 0.0)[2])))
    print("    answer: cycloidal and 3-4-5 polynomial")
    print("  C05-P108 lift 15 mm in 90 deg at 30 rad/s: peak acceleration, simple harmonic and cycloidal")
    T = 90 * DEG / 30.0
    aS, aC = PEAK["SHM"][1] * 15 * MM / T ** 2, PEAK["CYC"][1] * 15 * MM / T ** 2
    judge("simple harmonic peak acceleration, m/s2", "m/s2", aS, [("time in degrees", PEAK["SHM"][1] * 15 * MM / (90 / 30.0) ** 2),
                                                                  ("cycloidal", aC)])
    judge("cycloidal peak acceleration, m/s2", "m/s2", aC, [("simple harmonic", aS), ("2 pi h / T", TAU * 15 * MM / T)])
    print("  every slip listed is outside its acceptance band: %s" % ("yes" if ok_all else "NO"))
    assert ok_all


def validate(raw):
    """C05's own design inputs (rules of SSOT 2.6)."""
    keys = {"camModel", "limit", "change", "searchFrom", "searchTo"}
    for k in raw:
        if k not in keys:
            return "unknown-key"
    for k in keys:
        if k not in raw:
            return "missing-key"
    if raw["camModel"] not in ("c03-translating-cam", "c04-swinging-roller-cam"):
        return "unknown-cam-model"
    for k in ("limit", "searchFrom", "searchTo"):
        if not isinstance(raw[k], (int, float)) or not math.isfinite(raw[k]):
            return "not-a-number"
    if not (10 * DEG <= raw["limit"] <= 60 * DEG):
        return "limit-range"
    if raw["change"] not in ("base-radius", "roller-radius", "offset", "stroke-angle", "law"):
        return "unknown-change"
    if raw["camModel"] == "c04-swinging-roller-cam" and raw["change"] != "law":
        return "search-needs-translating"
    if raw["change"] != "law" and not raw["searchFrom"] < raw["searchTo"]:
        return "range-order"
    return "valid"


def block_invalid():
    rule("8. Invalid inputs and search states (rules of SSOT 2.6 restated in validate())")
    base = {"camModel": "c03-translating-cam", "limit": 30 * DEG, "change": "base-radius",
            "searchFrom": 0.005, "searchTo": 0.2}
    cases = [("preset search", {}), ("limit 9 deg", {"limit": 9 * DEG}), ("limit 61 deg", {"limit": 61 * DEG}),
             ("limit NaN", {"limit": float("nan")}), ("change 'colour'", {"change": "colour"}),
             ("range 0.2 to 0.005", {"searchFrom": 0.2, "searchTo": 0.005}),
             ("swinging follower, base-radius search", {"camModel": "c04-swinging-roller-cam"}),
             ("swinging follower, law comparison", {"camModel": "c04-swinging-roller-cam", "change": "law"}),
             ("unknown cam model", {"camModel": "c06"}), ("extra key", {"spare": 1}), ("no limit", None)]
    for name, upd in cases:
        raw = dict(base)
        if upd is None:
            del raw["limit"]
        else:
            raw.update(upd)
        print("  %-42s -> %s" % (name, validate(raw)))
    print("  search outcomes (valid inputs):")
    for name, F, lo, hi in (
            ("brief cam, 30 deg, base 5 to 200 mm", lambda Rb: 30 * DEG - phi_all(Tr(BRIEF, Rb, 10 * MM)), 5, 200),
            ("brief cam, 12 deg, base 5 to 200 mm", lambda Rb: 12 * DEG - phi_all(Tr(BRIEF, Rb, 10 * MM)), 5, 200),
            ("brief cam, 30 deg, base 40 to 200 mm", lambda Rb: 30 * DEG - phi_all(Tr(BRIEF, Rb, 10 * MM)), 40, 200),
            ("brief cam, 10 deg, base 5 to 100 mm", lambda Rb: 10 * DEG - phi_all(Tr(BRIEF, Rb, 10 * MM)), 5, 100),
            ("chapter cam, no undercutting, base 5 to 200", lambda Rb: Tr(CHAPTER, Rb, 10 * MM).min_sigma_A()[1], 5, 200)):
        st, x, cr, n = grid_search(F, lo * MM, hi * MM, 1 * MM)
        print("    %-46s -> %s%s" % (name, st, "" if x is None else " at %s mm" % g(x / MM)))


def block_properties():
    rule("9. Properties")
    tr = Tr(BRIEF, 30 * MM, 10 * MM)
    e1 = e2 = 0.0
    for i in range(3600):
        th = (i + 0.5) / 10 * DEG
        q = tr.A(th)
        e1 = max(e1, abs(q["kappa"] - (1 - q["dphi"]) / q["V"]) * tr.Rp)
        if q["kappa"] > 0:
            e2 = max(e2, abs(q["sigma"] - (1 - q["dphi"]) * (1 / q["kappa"] - tr.Rr)) / tr.Rp)
    print("  plan formula for curvature against (1 - dphi/dtheta) / |V|: largest difference %s (relative to 1/Rp)" % g(e1))
    print("  travel rate against (1 - dphi/dtheta)(rho - Rr): largest difference %s (relative to Rp)" % g(e2))
    vs = []
    for e_mm in (-10, 0, 10):
        for Rr in (5, 15):
            t = Tr(BRIEF, (40 - Rr) * MM, Rr * MM, e_mm * MM)
            vs.append(t.peaks_A()["return"][0])
    print("  prime circle kept at 40 mm: the largest return angle does not depend on the roller (rollers 5 and 15): "
          "%s" % ", ".join(g(v / DEG) for v in vs))
    t1, t2 = Tr(BRIEF, 35 * MM, 5 * MM), Tr(BRIEF, 25 * MM, 15 * MM)
    print("  same prime circle 40 mm, rollers 5 and 15: smallest pitch radius %s and %s mm; cam radius %s and %s mm"
          % (g(t1.min_rho_A()[1] / MM), g(t2.min_rho_A()[1] / MM), g((t1.min_rho_A()[1] - 5 * MM) / MM),
             g((t2.min_rho_A()[1] - 15 * MM) / MM)))
    print("  dwell curvature 1/r: low dwell %s per m (1/40 mm = 25), top dwell %s per m (1/60 mm)"
          % (g(tr.A(300 * DEG)["kappa"]), g(tr.A(150 * DEG)["kappa"])))
    rc = tr.A(180 * DEG, -1)["kappa"], tr.A(180 * DEG, 1)["kappa"]
    print("  join at 180 deg: curvature %s per m before, %s per m after (jumps with s'')" % (g(rc[0]), g(rc[1])))


def block_worst():
    rule("10. Largest disagreement between methods, per quantity")
    for k in sorted(WORST, key=lambda s: s):
        print("  %.2e  %s" % (WORST[k], k))


# ------------------------------------------------------------------------------------------------
# Chapter values cited by the SSOT: same printed digits
# ------------------------------------------------------------------------------------------------
def fmt(x, d):
    s = "%.*f" % (d, x)
    return "0." + "0" * d if s.startswith("-") and float(s) == 0 else s


def ntok(t):
    if t.startswith("-") and t[1:].replace(".", "").isdigit() and float(t) == 0:
        return t[1:]
    return t


def block_chapter():
    rule("11. Chapter values cited by the SSOT: printed text of ch04_reference_output.txt against this script")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH04-cams", "reference", "ch04_reference_output.txt")
    lines = open(path, encoding="utf-8").read().split("\n")
    cited = []
    tr = Tr(BRIEF, 30 * MM, 10 * MM)
    cited.append((8, [fmt(1 / (40 * MM), 6)]))
    cited.append((9, [fmt(35.0, 6), fmt(1 / (35 * MM), 6)]))
    for i, dg in enumerate(range(0, 360, 30)):
        q = tr.A(dg * DEG)
        cited.append((263 + i, [str(dg), fmt(q["s"] / MM, 4), fmt(q["s1"] / MM, 4), fmt(q["r"] / MM, 4),
                                fmt(q["phi"] / DEG, 3), fmt(1 / q["kappa"] / MM, 3)]))
    pa = tr.peaks_A()
    cited.append((275, [fmt(pa["rise"][0] / DEG, 3), fmt(pa["rise"][1] / DEG, 2)]))
    cited.append((276, [fmt(pa["return"][0] / DEG, 3), fmt(pa["return"][1] / DEG, 2)]))
    th, rho = tr.min_rho_A()
    cited.append((277, [fmt(rho / MM, 3), fmt(th / DEG, 2), fmt((rho - 10 * MM) / MM, 3)]))
    th2, _, km = tr.scan_A("kappa", -1.0)
    cited.append((278, [fmt(km, 4), fmt(th2 / DEG, 2)]))
    for i, Rb in enumerate((20, 30, 40, 50, 60)):
        p = Tr(BRIEF, Rb * MM, 10 * MM).peaks_A()
        cited.append((281 + i, [fmt(p["rise"][0] / DEG, 3), fmt(p["return"][0] / DEG, 3)]))
    Rb_need = bisect(lambda Rb: 30 * DEG - phi_all(Tr(BRIEF, Rb, 10 * MM)), 30 * MM, 40 * MM)
    cited.append((286, [fmt((Rb_need + 10 * MM) / MM, 4), fmt(Rb_need / MM, 4)]))
    e_need = bisect(lambda e: 30 * DEG - phi_ret(Tr(BRIEF, 30 * MM, 10 * MM, e)), -8 * MM, 0.0)
    cited.append((287, [fmt(-e_need / MM, 4), fmt(e_need / MM, 4)]))
    cited.append((288, [fmt(phi_rise(tr) / DEG, 3), fmt(phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e_need)) / DEG, 3)]))
    for i, e_mm in enumerate((-15, -10, -5, 5, 10)):
        p = Tr(BRIEF, 30 * MM, 10 * MM, e_mm * MM).peaks_A()
        cited.append((289 + i, [fmt(p["rise"][0] / DEG, 3), fmt(p["return"][0] / DEG, 3),
                                fmt(math.atan2(abs(e_mm), math.sqrt(1600 - e_mm ** 2)) / DEG, 3)]))
    e_bal = bisect(lambda e: phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e)) - phi_ret(Tr(BRIEF, 30 * MM, 10 * MM, e)),
                   -8 * MM, 0.0)
    cited.append((294, [fmt(phi_rise(Tr(BRIEF, 30 * MM, 10 * MM, e_bal)) / DEG, 3), fmt(e_bal / MM, 4)]))
    cited.append((295, [fmt(bisect(lambda b: 30 * DEG - phi_ret(Tr(chapter_like(b), 30 * MM, 10 * MM)), 40.0, 170.0), 4)]))
    for i, law in enumerate(("SHM", "P345", "CYC", "PAR", "UV")):
        t = Tr(chapter_like(60, law), 30 * MM, 10 * MM)
        cited.append((297 + i, [fmt(phi_ret(t) / DEG, 3), fmt(t.min_rho_A()[1] / MM, 3)]))
    for i, b in enumerate((90, 60, 45, 40, 35, 30)):
        th, rho = Tr(chapter_like(b), 30 * MM, 10 * MM).min_rho_A()
        cited.append((304 + i, [str(b), fmt(rho / MM, 4), fmt(th / DEG, 2), fmt((rho - 10 * MM) / MM, 4)]))
    cited.append((310, [fmt(bisect(lambda b: Tr(chapter_like(b), 30 * MM, 10 * MM).min_rho_A()[1] - 10 * MM, 20.0, 60.0), 4)]))
    for i, b in enumerate((90, 60, 45, 30)):
        s2 = -(20 * MM / 2) * (math.pi / (b * DEG)) ** 2
        cited.append((312 + i, [fmt(s2 / MM, 3), fmt((60 * MM) ** 2 / (60 * MM - s2) / MM, 4)]))
    for i, Rr in enumerate((5, 10, 15, 20, 30)):
        rho = Tr(BRIEF, 30 * MM, Rr * MM).min_rho_A()[1]
        cited.append((317 + i, [fmt(rho / MM, 4), fmt((rho - Rr * MM) / MM, 4)]))
    tf = Tr(BRIEF, 30 * MM, 0.0)
    for i, dg in enumerate(range(0, 360, 30)):
        q = tf.A(dg * DEG)
        cited.append((324 + i, [fmt(q["s"] / MM, 4), fmt(q["s1"] / MM, 4), fmt(q["flat"] / MM, 4)]))
    s1max, s1min = tf.scan_A("s1", 1.0)[2], tf.scan_A("s1", -1.0)[2]
    cited.append((336, [fmt(s1max / MM, 4), fmt(-s1min / MM, 4), fmt((s1max - s1min) / MM, 4)]))
    v = tf.scan_A("flat", -1.0)[2]
    cited.append((337, [fmt((v - 30 * MM) / MM, 4), fmt(v / MM, 4), fmt(-(v - 30 * MM) / MM, 4)]))
    neg = tf.negative()
    cited.append((338, [fmt(neg[0], 2), fmt(neg[-1], 2)]))
    tc = Tr(CHAPTER, 30 * MM, 0.0)
    a1, a2 = tc.scan_A("s1", 1.0)[2], tc.scan_A("s1", -1.0)[2]
    cited.append((344, [fmt(a1 / MM, 4), fmt(-a2 / MM, 4), fmt((a1 - a2) / MM, 4)]))
    v2 = tc.scan_A("flat", -1.0)[2]
    cited.append((345, [fmt((v2 - 30 * MM) / MM, 4), fmt(v2 / MM, 4), fmt(-(v2 - 30 * MM) / MM, 4)]))
    for i, law in enumerate(("SHM", "PAR", "CYC", "P345")):
        cv, ca, cj = PEAK[law]
        t = Tr(Program(20 * MM, 120, 60, 90, 90, law, law), 30 * MM, 10 * MM)
        cited.append((348 + i, [fmt(cv * 0.2, 4), fmt(ca * 2.0, 4), fmt(cj * 20.0, 2), fmt(phi_rise(t) / DEG, 3),
                                fmt(t.min_rho_A()[1] / MM, 3)]))
    m = Program(25 * MM, 100, 40, 120, 100, "CYC", "CYC")
    t = Tr(m, 28 * MM, 9 * MM)
    pr = t.peaks_A()["rise"]
    Rp1 = bisect(lambda Rb: 30 * DEG - phi_rise(Tr(m, Rb, 9 * MM)), 28 * MM, 31 * MM)
    cited.append((354, [fmt(pr[0] / DEG, 3), fmt(pr[1] / DEG, 2), fmt((Rp1 + 9 * MM) / MM, 4), fmt(Rp1 / MM, 4)]))
    p = [q for q in m.pcs if q[2] == 0][0]
    xs = [p[0] + (p[1] - p[0]) * (i + 0.5) / 2000 for i in range(2000)]
    i = max(range(2000), key=lambda j: t.A(xs[j])["kappa"])
    x, kv = golden_max(lambda u: t.A(u)["kappa"], xs[i - 1], xs[i + 1])
    cited.append((355, [fmt(1 / kv / MM, 4), fmt(x / DEG, 2)]))
    T = 80 * DEG / 25.0
    cited.append((356, [fmt(T, 6)]))
    for i, law in enumerate(("SHM", "CYC", "P345")):
        cv, ca, cj = PEAK[law]
        cited.append((357 + i, [fmt(cv * 18 * MM / T, 4), fmt(ca * 18 * MM / T ** 2, 4), fmt(cj * 18 * MM / T ** 3, 1)]))
    cited.append((360, [fmt(PEAK["SHM"][1] * 18 * MM / T ** 2, 4)]))
    n_ok = n_all = 0
    bad = []
    for ln, toks in cited:
        text = lines[ln - 1]
        have = set(ntok(t) for t in text.replace(",", " ").replace("(", " ").replace(")", " ").replace("/", " ")
                   .replace("=", " ").replace(";", " ").split())
        for tk in toks:
            n_all += 1
            if ntok(tk) in have:
                n_ok += 1
            else:
                bad.append((ln, tk))
    known = {(349, fmt(Tr(Program(20 * MM, 120, 60, 90, 90, "PAR", "PAR"), 30 * MM, 10 * MM).min_rho_A()[1] / MM, 3))}
    other = [b for b in bad if b not in known]
    print("  %d of %d cited values print the same digits; known difference: %s" % (n_ok, n_all, ", ".join(
        "L%d prints %s where this script gives %s" % (ln, lines[ln - 1].split()[-2], tk) for ln, tk in bad if (ln, tk) in known)))
    if other:
        print("  UNEXPLAINED differences: %s" % other)
    tp = Tr(Program(20 * MM, 120, 60, 90, 90, "PAR", "PAR"), 30 * MM, 10 * MM)
    print("    (uniform acceleration on the chapter cam: the smallest convex pitch radius is %s mm just before the inner "
          "join of the return at %s deg, B1 %s mm; %s mm at 224.9 deg; the chapter's grid stops short of the join)"
          % (g(tp.min_rho_A()[1] / MM), g(tp.min_rho_A()[0] / DEG), g(tp.min_rho_B()[1] / MM),
             g(1 / tp.A(224.9 * DEG)["kappa"] / MM)))


def block_lesson():
    """SSOT revision 0.3: the flat-face practice problem C05-P010 (finding C05-R11)."""
    rule("12. C05-P010 flat-face practice problem (revision 0.3)")
    m = Program(12 * MM, 90, 30, 60, 180, "SHM", "SHM")
    t = Tr(m, 30 * MM, 0.0)
    th, _, v = t.scan_A("flat", -1.0)
    lim = -(v - 30 * MM)
    right, left = t.scan_A("s1", 1.0)[2], t.scan_A("s1", -1.0)[2]
    end = t.A(90 * DEG, -1)
    start = t.A(120 * DEG, 1)
    neg = t.negative()
    print("  base 30, lift 12 mm, rise 90 SHM, dwell 30, return 60 SHM, dwell 180; flat face")
    print("    end of the rise: s %s mm, s'' %s mm, s + s'' %s mm" % (g(end["s"] / MM), g(end["s2"] / MM),
                                                                     g((end["s"] + end["s2"]) / MM)))
    print("    start of the return: s %s mm, s'' %s mm, s + s'' %s mm" % (g(start["s"] / MM), g(start["s2"] / MM),
                                                                         g((start["s"] + start["s2"]) / MM)))
    print("    least Rb + s + s'' %s mm at %s deg; base must exceed %s mm; negative from %s to %s deg"
          % (g(v / MM), g(th / DEG), g(lim / MM), g(neg[0]), g(neg[-1])))
    print("    touching point %s mm right and %s mm left; face at least %s mm" % (
        g(right / MM), g(-left / MM), g((right - left) / MM)))
    # second method: the hand formula h - h pi^2 / (2 beta^2) on each stroke end
    hand = [12 * (1 - math.pi ** 2 / (2 * (b * DEG) ** 2)) for b in (90, 60)]
    assert abs(min(hand) - (v / MM - 30)) < 1e-9
    print("    hand formula h (1 - pi^2 / (2 beta^2)): rise %s mm, return %s mm" % tuple(g(x) for x in hand))
    band = lambda e: 0.02 + 0.01 * abs(e)
    slips = [("s'' alone", -start["s2"] / MM), ("the end of the rise", -(end["s"] + end["s2"]) / MM)]
    assert all(abs(x - lim / MM) > band(lim / MM) for _, x in slips)
    print("    least base %s mm; slips %s; slips rejected: all" % (
        g(lim / MM), ", ".join("%s %s" % (n, g(x)) for n, x in slips)))


def rise_min_rho(t):
    """Tightest convex pitch radius (m) on the rise alone, and the cam angle where it is (method A)."""
    best = None
    for p in [q for q in t.m.pcs if q[2] == 0]:
        a, b, n = p[0], p[1], 2000
        xs = [a + (b - a) * (i + 0.5) / n for i in range(n)]
        vs = [t.A(x)["kappa"] for x in xs]
        i = max(range(n), key=lambda j: vs[j])
        x, v = golden_max(lambda u: t.A(u)["kappa"], xs[max(i - 1, 0)], xs[min(i + 1, n - 1)])
        for th, kap in ((a, t.A(a, 1)["kappa"]), (b, t.A(b, -1)["kappa"]), (x, v)):
            if best is None or kap > best[2]:
                best = (th, p, kap)
    return 1.0 / best[2], best[0], best[1]


def block_audit_repairs():
    """SSOT revision 0.3, after the manuscript audit (C05-P009): the tightest convex pitch radius on the rise
    alone. Section 4 prints the smallest over the whole chapter program (the law on both strokes, return 90 deg),
    which is on the return."""
    rule("13. C05-P009: tightest convex pitch radius on the 20 mm rise alone (base 30, roller 10, rise 120 deg)")
    for law in ("SHM", "PAR", "CYC", "P345"):
        t = Tr(Program(20 * MM, 120, 60, 90, 90, law, law), 30 * MM, 10 * MM)
        r, th, piece = rise_min_rho(t)
        rho, rhoB = r / MM, 1.0 / t.kappaB(th, piece) / MM
        assert abs(rho - rhoB) < 1e-4
        print("    %-5s rise only %s mm at %s deg (B1 %s); over the whole program %s mm at %s deg" % (
            law, g(rho), g(th / DEG), g(rhoB), g(t.min_rho_A()[1] / MM), g(t.min_rho_A()[0] / DEG)))


def main():
    sys.stdout.reconfigure(newline="\n")
    print("C05 cam design constraints reference run (c05_reference.py). Lengths in mm, angles in degrees, unless "
          "stated; full precision is the shortest repr that round-trips.")
    block_starter()
    block_preset()
    block_undercut()
    block_rates()
    block_cases()
    block_monotone()
    block_items()
    block_invalid()
    block_properties()
    block_worst()
    block_chapter()
    block_lesson()
    block_audit_repairs()


if __name__ == "__main__":
    main()
