"""C04 Oscillating roller cam: topic-local reference script.

Python standard library only. Nothing here imports or copies the application's code, the chapter script
(chapters/CH04-cams/reference/ch04_reference.py) or the C01, C02 and C03 reference scripts. It is run as

    py -3.11 -B c04_reference.py > c04_reference_output.txt

and prints every number the C04 SSOT cites, at full precision (the shortest repr that round-trips), with a
second, independent method for each quantity:

  A   closed form: the swing from the motion law, the arm by the cosine rule, the pitch-curve tangent
      V = L lam' (k x a) - delta (k x C), the outward normal, the pressure angle
      atan2(L - c cos psi - delta L lam', c sin psi), the roller cam C - Rr n, the pitch-curve radius
      |V| / (1 - delta alpha') and the travel rate |V| - Rr (1 - delta alpha').
  B1  positions only: the swing from a second way of writing each law; the start of the arm from the
      crossing of two circles; the roller centre by turning that point about the pivot; numeric tangents
      (Richardson differences); the pitch radius from circles through three neighbouring pitch points;
      the cam from the crossing of neighbouring roller circles; peaks by a golden-section search.
  B2  a drop test: the roller is lowered (the arm swung down) onto the polygon of the finished A cam and
      the swing at which it rests is compared with the program.

It also reads chapters/CH04-cams/reference/ch04_reference_output.txt as text and checks that each chapter
value the SSOT cites prints the same digits here. It contains no source material.
"""

import cmath
import math
import os
import re
import sys

PI = math.pi
TAU = 2.0 * PI
DEG = PI / 180.0
SEP = "=" * 100


def g(x):
    return repr(float(x))


def mm(x):
    return x * 1000.0


def dg(x):
    return x / DEG


# ---------------------------------------------------------------- motion laws, two ways

def law_A(name, u, side="after"):
    """f, df/du, d2f/du2 in closed form."""
    if name == "simple-harmonic":
        return (1 - math.cos(PI * u)) / 2, PI / 2 * math.sin(PI * u), PI * PI / 2 * math.cos(PI * u)
    if name == "cycloidal":
        return u - math.sin(TAU * u) / TAU, 1 - math.cos(TAU * u), TAU * math.sin(TAU * u)
    if name == "uniform-acceleration":
        first = u < 0.5 or (u == 0.5 and side == "before")
        if first:
            return 2 * u * u, 4 * u, 4.0
        return 1 - 2 * (1 - u) ** 2, 4 * (1 - u), -4.0
    if name == "polynomial-345":
        return (10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5, 30 * u ** 2 - 60 * u ** 3 + 30 * u ** 4,
                60 * u - 180 * u ** 2 + 120 * u ** 3)
    if name == "uniform-velocity":
        return u, 1.0, 0.0
    raise ValueError(name)


def law_B(name, u):
    """f only, written another way."""
    if name == "simple-harmonic":
        return math.sin(PI * u / 2) ** 2
    if name == "cycloidal":
        return u - math.sin(PI * u) * math.cos(PI * u) / PI
    if name == "uniform-acceleration":
        return 2 * u * u if u <= 0.5 else -1 + 4 * u - 2 * u * u
    if name == "polynomial-345":
        return u * u * u * (10 + u * (-15 + 6 * u))
    if name == "uniform-velocity":
        return u
    raise ValueError(name)


SHORT = {"simple-harmonic": "SHM", "cycloidal": "CYC", "uniform-acceleration": "UAR",
         "polynomial-345": "P345", "uniform-velocity": "UV"}


class Program:
    """Swing program: rise, top dwell, return, bottom dwell (degrees); amplitude in degrees."""

    def __init__(self, swing_deg, rise, top, ret, bottom, rise_law, return_law):
        assert abs(rise + top + ret + bottom - 360) < 1e-9
        self.A = swing_deg * DEG
        self.swing_deg = swing_deg
        self.segs = []
        t = 0.0
        for kind, ang, law in (("rise", rise, rise_law), ("top", top, None), ("return", ret, return_law),
                               ("bottom", bottom, None)):
            if ang > 0:
                self.segs.append((kind, t * DEG, ang * DEG, law))
            t += ang
        self.rise_law, self.return_law = rise_law, return_law
        self.desc = "swing %s deg; rise %s %s, dwell %s, return %s %s, dwell %s" % (
            g(swing_deg).rstrip("0").rstrip("."), g(rise).rstrip("0").rstrip("."), SHORT[rise_law],
            g(top).rstrip("0").rstrip("."), g(ret).rstrip("0").rstrip("."), SHORT[return_law],
            g(bottom).rstrip("0").rstrip("."))

    def breaks(self):
        out = []
        for kind, t0, b, law in self.segs:
            out.append(t0)
            if law == "uniform-acceleration":
                out.append(t0 + b / 2)
        return sorted(set(out))

    def seg_at(self, th, side="after"):
        th = th % TAU if not (abs(th - TAU) < 1e-12 and side == "before") else th
        for i, (kind, t0, b, law) in enumerate(self.segs):
            t1 = t0 + b
            if side == "after" and t0 - 1e-12 <= th < t1 - 1e-12:
                return self.segs[i]
            if side == "before" and t0 + 1e-12 < th <= t1 + 1e-12:
                return self.segs[i]
        return self.segs[-1] if side == "before" else self.segs[0]

    def lamA(self, th, side="after"):
        kind, t0, b, law = self.seg_at(th, side)
        if kind == "top":
            return self.A, 0.0, 0.0
        if kind == "bottom":
            return 0.0, 0.0, 0.0
        u = ((th - t0) % TAU) / b if not (side == "before" and abs(th - (t0 + b)) < 1e-12) else 1.0
        u = min(max(u, 0.0), 1.0)
        f, f1, f2 = law_A(law, u, side)
        if kind == "rise":
            return self.A * f, self.A * f1 / b, self.A * f2 / b / b
        return self.A * (1 - f), -self.A * f1 / b, -self.A * f2 / b / b

    def lamB(self, th):
        th = th % TAU
        for kind, t0, b, law in self.segs:
            if t0 <= th <= t0 + b:
                if kind == "top":
                    return self.A
                if kind == "bottom":
                    return 0.0
                u = (th - t0) / b
                return self.A * law_B(law, u) if kind == "rise" else self.A * (1 - law_B(law, u))
        return 0.0

    def has_velocity_step(self):
        return "uniform-velocity" in (self.rise_law, self.return_law)

    def strokes(self):
        return [(kind, t0, t0 + b, law) for kind, t0, b, law in self.segs if kind in ("rise", "return")]

    def pieces(self):
        """Smooth pieces between breaks."""
        br = self.breaks() + [TAU]
        return [(br[i], br[i + 1]) for i in range(len(br) - 1)]


def chapter_program(swing=15.0):
    return Program(swing, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic")


# ---------------------------------------------------------------- vector helpers

def rot(v, ang):
    c, s = math.cos(ang), math.sin(ang)
    return (c * v[0] - s * v[1], s * v[0] + c * v[1])


def J(v):
    return (-v[1], v[0])


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1]


def cross(a, b):
    return a[0] * b[1] - a[1] * b[0]


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1])


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def scl(k, v):
    return (k * v[0], k * v[1])


def norm(v):
    return math.hypot(v[0], v[1])


def refine_min(f, lo, hi, h=1e-5):
    """The angle of a minimum inside (lo, hi), by bisection on a central difference; None if it has none there."""
    x0, x1 = lo + h, hi - h
    if not (x0 < x1 and f(x0 + h) - f(x0 - h) < 0 < f(x1 + h) - f(x1 - h)):
        return None
    for _ in range(60):
        xm = 0.5 * (x0 + x1)
        if f(xm + h) - f(xm - h) < 0:
            x0 = xm
        else:
            x1 = xm
    return 0.5 * (x0 + x1)


# ---------------------------------------------------------------- the swinging roller follower

class Swing:
    def __init__(self, prog, c_mm, L_mm, Rb_mm, Rr_mm, direction=+1):
        self.prog = prog
        self.c, self.L, self.Rb, self.Rr = c_mm / 1000, L_mm / 1000, Rb_mm / 1000, Rr_mm / 1000
        self.c_mm, self.L_mm, self.Rb_mm, self.Rr_mm = c_mm, L_mm, Rb_mm, Rr_mm
        self.Rp = self.Rb + self.Rr
        self.dl = direction
        self.P = (-self.c, 0.0)
        self.psi0 = math.acos((self.c ** 2 + self.L ** 2 - self.Rp ** 2) / (2 * self.c * self.L))

    def reversed(self):
        return Swing(self.prog, self.c_mm, self.L_mm, self.Rb_mm, self.Rr_mm, -self.dl)

    # ---- method A
    def A(self, th, side="after"):
        lam, l1, l2 = self.prog.lamA(th, side)
        c, L, d = self.c, self.L, self.dl
        psi = self.psi0 + lam
        a = (math.cos(psi), math.sin(psi))
        Ja = J(a)
        C = add(self.P, scl(L, a))
        V = sub(scl(L * l1, Ja), scl(d, J(C)))
        Vd = add(scl(L * l2, Ja), scl(L * l1 * (d - l1), a))
        V2 = dot(V, V)
        nv = math.sqrt(V2)
        alpha1 = cross(V, Vd) / V2
        n = scl(d / nv, J(V))
        N = L - c * math.cos(psi) - d * L * l1
        D = c * math.sin(psi)
        phi = math.atan2(N, D)
        dphi = (D * (c * math.sin(psi) * l1 - d * L * l2) - N * (c * math.cos(psi) * l1)) / (N * N + D * D)
        turn = 1 - d * alpha1
        prof_g = sub(C, scl(self.Rr, n))
        return {"lam": lam, "l1": l1, "l2": l2, "psi": psi, "a": a, "C": C, "V": V, "n": n, "phi": phi,
                "phi_n": math.atan2(dot(n, a), dot(n, Ja)), "dphi": dphi, "turn": turn,
                "rho": (nv / turn) if turn != 0 else math.inf, "sigma": nv - self.Rr * turn,
                "pitch_c": rot(C, -d * th), "profile_g": prof_g, "profile_c": rot(prof_g, -d * th),
                "r": norm(C), "speed": nv}

    # ---- method B1 (positions only)
    def C0B(self):
        c, L, Rp = self.c, self.L, self.Rp
        x = (Rp * Rp - L * L + c * c) / (2 * c)       # along O -> P, measured from O
        h = math.sqrt(Rp * Rp - x * x)
        return complex(-x, h)                        # P lies on the negative x axis

    def CB(self, lam):
        P = complex(-self.c, 0)
        return P + (self.C0B() - P) * cmath.exp(1j * lam)

    def pitchB(self, th):
        return self.CB(self.prog.lamB(th)) * cmath.exp(-1j * self.dl * th)

    def _side(self, th, k):
        for b in self.prog.breaks() + [TAU]:
            if abs(th - b) < 8.5 * k:
                return "after" if th >= b else "before"
        return None

    def dB(self, fun, th, side=None, k=4e-3):
        """first derivative of a complex function of theta, Richardson."""
        if side is None:
            side = self._side(th, k)
        if side is None:
            D = [(fun(th + h) - fun(th - h)) / (2 * h) for h in (k, k / 2, k / 4)]
            D1 = [(4 * D[i + 1] - D[i]) / 3 for i in range(2)]
            return (16 * D1[1] - D1[0]) / 15
        sg = 1 if side == "after" else -1
        T = [(fun(th + sg * h) - fun(th)) / (sg * h) for h in (k / 2 ** i for i in range(6))]
        for lev in range(1, 6):
            T = [(2 ** lev * T[i + 1] - T[i]) / (2 ** lev - 1) for i in range(len(T) - 1)]
        return T[0]

    def phiB(self, th, side=None):
        t = self.dB(self.pitchB, th, side)
        n_cam = self.dl * 1j * t / abs(t)
        n = n_cam * cmath.exp(1j * self.dl * th)
        CB = self.CB(self.prog.lamB(th))
        a = (CB - complex(-self.c, 0)) / self.L
        Ja = 1j * a
        return math.atan2((n * a.conjugate()).real, (n * Ja.conjugate()).real)

    def rhoB(self, th, side=None, k=4e-3):
        """pitch radius by circles through three neighbouring points (convex positive)."""
        def circ(p1, p2, p3):
            ax, ay, bx, by, cx, cy = p1.real, p1.imag, p2.real, p2.imag, p3.real, p3.imag
            dd = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
            r = abs(p1 - p2) * abs(p2 - p3) * abs(p3 - p1) / abs(dd)
            sgn = -self.dl * (1 if cross((bx - ax, by - ay), (cx - bx, cy - by)) > 0 else -1)
            return sgn * r
        if side is None:
            side = self._side(th, k)
        f = self.pitchB
        if side is None:
            R = [circ(f(th - h), f(th), f(th + h)) for h in (k, k / 2, k / 4)]
            R1 = [(4 * R[i + 1] - R[i]) / 3 for i in range(2)]
            return (16 * R1[1] - R1[0]) / 15
        sg = 1 if side == "after" else -1
        pts3 = lambda h: (f(th), f(th + h), f(th + 2 * h)) if sg == 1 else (f(th - 2 * h), f(th - h), f(th))
        T = [circ(*pts3(h)) for h in (k / 2 ** i for i in range(6))]
        for lev in range(1, 6):
            T = [(2 ** lev * T[i + 1] - T[i]) / (2 ** lev - 1) for i in range(len(T) - 1)]
        return T[0]

    def profileB(self, th, k=2e-3):
        """crossing of neighbouring roller circles, Richardson in k."""
        def cr(h):
            p, q = self.pitchB(th - h), self.pitchB(th + h)
            m = (p + q) / 2
            half = abs(q - p) / 2
            hh = math.sqrt(self.Rr ** 2 - half * half)
            u = (q - p) / abs(q - p)
            x1, x2 = m + 1j * u * hh, m - 1j * u * hh
            # inner crossing: on the right of travel for a counter-clockwise cam (stations clockwise)
            return x2 if self.dl == 1 else x1
        R = [cr(h) for h in (k, k / 2, k / 4)]
        R1 = [(4 * R[i + 1] - R[i]) / 3 for i in range(2)]
        return (16 * R1[1] - R1[0]) / 15

    def sigmaB(self, th, k=4e-3):
        t = self.dB(self.pitchB, th)
        dq = self.dB(self.profileB, th, k=k)
        return (dq * (t / abs(t)).conjugate()).real

    # ---- peaks, extremes, intervals
    def peak_A(self, t0, t1):
        cands = [(t0, "after"), (t1, "before")]
        for b in self.prog.breaks():
            if t0 < b < t1:
                cands += [(b, "before"), (b, "after")]
        n = 400
        f = lambda t: self.A(t)["dphi"]
        pts = [t0 + (t1 - t0) * i / n for i in range(n + 1)]
        for i in range(n):
            x0, x1 = pts[i], pts[i + 1]
            if any(x0 < b < x1 for b in self.prog.breaks()):
                continue
            ea, eb = (x0 + 1e-12, x1 - 1e-12)
            fa, fb = f(ea), f(eb)
            if fa == 0:
                cands.append((ea, "after"))
            elif fa * fb < 0:
                for _ in range(90):
                    m = (ea + eb) / 2
                    fm = f(m)
                    if fa * fm <= 0:
                        eb = m
                    else:
                        ea, fa = m, fm
                cands.append(((ea + eb) / 2, "after"))
        best = max(cands, key=lambda c: abs(self.A(c[0], c[1])["phi"]))
        return self.A(best[0], best[1])["phi"], best[0]

    def peak_B(self, t0, t1):
        n = 2000
        def F(t):
            side = "after" if t <= t0 + 1e-15 else ("before" if t >= t1 - 1e-15 else None)
            return abs(self.phiB(t, side))
        grid = [t0 + (t1 - t0) * i / n for i in range(n + 1)]
        vals = [F(t) for t in grid]
        i = max(range(n + 1), key=lambda j: vals[j])
        a, b = grid[max(i - 1, 0)], grid[min(i + 1, n)]
        gr = (math.sqrt(5) - 1) / 2
        x1, x2 = b - gr * (b - a), a + gr * (b - a)
        f1, f2 = F(x1), F(x2)
        for _ in range(80):
            if f1 > f2:
                b, x2, f2 = x2, x1, f1
                x1 = b - gr * (b - a)
                f1 = F(x1)
            else:
                a, x1, f1 = x1, x2, f2
                x2 = a + gr * (b - a)
                f2 = F(x2)
        x = (a + b) / 2
        if vals[0] >= F(x):
            x = t0
        if vals[-1] >= max(F(x), vals[0]):
            x = t1
        return F(x), x

    def min_rho_A(self):
        best = (math.inf, None)
        for p0, p1 in self.prog.pieces():
            n = 2000
            for i in range(n + 1):
                t = p0 + (p1 - p0) * i / n
                side = "after" if i < n else "before"
                a = self.A(t, side)
                if a["turn"] > 0 and a["rho"] < best[0] - 1e-15:
                    best = (a["rho"], t, p0, p1, i, n)
        r, t, p0, p1, i, n = best
        if 0 < i < n:                              # interior minimum: golden-section refinement
            lo, hi = p0 + (p1 - p0) * (i - 1) / n, p0 + (p1 - p0) * (i + 1) / n
            F = lambda x: self.A(x)["rho"]
            gr = (math.sqrt(5) - 1) / 2
            x1, x2 = hi - gr * (hi - lo), lo + gr * (hi - lo)
            f1, f2 = F(x1), F(x2)
            for _ in range(80):
                if f1 < f2:
                    hi, x2, f2 = x2, x1, f1
                    x1 = hi - gr * (hi - lo)
                    f1 = F(x1)
                else:
                    lo, x1, f1 = x1, x2, f2
                    x2 = lo + gr * (hi - lo)
                    f2 = F(x2)
            t = (lo + hi) / 2
            r = F(t)
        return r, t

    def min_rho_B(self):
        best = (math.inf, None)
        for p0, p1 in self.prog.pieces():
            n = 400
            for i in range(n + 1):
                t = p0 + (p1 - p0) * i / n
                side = "after" if i == 0 else ("before" if i == n else None)
                r = self.rhoB(t, side)
                if 0 < r < best[0] - 1e-12:
                    best = (r, t)
        return best

    def turnback_A(self):
        iv = []
        least = (math.inf, None)
        for p0, p1 in self.prog.pieces():
            n = 2000
            pts = [p0 + (p1 - p0) * i / n for i in range(n + 1)]
            vals = [self.A(t, "after" if i < n else "before")["sigma"] for i, t in enumerate(pts)]
            for i, v in enumerate(vals):
                if v < least[0]:
                    least = (v, pts[i])
                    at = refine_min(lambda x: self.A(x)["sigma"], max(p0, pts[i] - (p1 - p0) / n), min(p1, pts[i] + (p1 - p0) / n))
                    if at is not None and self.A(at)["sigma"] < v:
                        least = (self.A(at)["sigma"], at)
            start = p0 if vals[0] < 0 else None
            for i in range(n):
                if (vals[i] < 0) != (vals[i + 1] < 0):
                    a, b = pts[i], pts[i + 1]
                    fa = vals[i]
                    for _ in range(80):
                        m = (a + b) / 2
                        fm = self.A(m)["sigma"]
                        if (fm < 0) == (fa < 0):
                            a, fa = m, fm
                        else:
                            b = m
                    x = (a + b) / 2
                    if vals[i] >= 0:
                        start = x
                    else:
                        iv.append([start, x])
                        start = None
            if start is not None:
                iv.append([start, p1])
        merged = []
        for s0, s1 in iv:
            if merged and abs(merged[-1][1] - s0) < 1e-9:
                merged[-1][1] = s1
            else:
                merged.append([s0, s1])
        return merged, least

    # ---- method B2: drop test
    def polygon(self, n=14400):
        return [complex(*self.A(TAU * i / n)["profile_c"]) for i in range(n)]

    def drop(self, th, poly):
        """swing at which the roller, swung down onto the drawn cam, comes to rest."""
        n = len(poly)
        j0 = int(round((th % TAU) / TAU * n))        # polygon vertices are numbered by cam angle
        w = n // 36
        segs = [(poly[(j0 + i) % n], poly[(j0 + i + 1) % n]) for i in range(-w, w)]
        def gap(lam):
            ctr = self.CB(lam) * cmath.exp(-1j * self.dl * th)
            best = math.inf
            for p, q in segs:
                d = q - p
                t = ((ctr - p) * d.conjugate()).real / (abs(d) ** 2)
                t = 0.0 if t < 0 else (1.0 if t > 1 else t)
                dist = abs(ctr - (p + t * d))
                if dist < best:
                    best = dist
            return best - self.Rr
        lam = self.prog.lamA(th)[0] + 0.01
        while gap(lam) > 0:
            lam -= 0.001
        lo, hi = lam, lam + 0.001
        for _ in range(55):
            m = (lo + hi) / 2
            if gap(m) > 0:
                hi = m
            else:
                lo = m
        return (lo + hi) / 2


# ---------------------------------------------------------------- printing helpers

def two_method_checks(cam, worst):
    tests = [(j + 0.3713) * TAU / 24 for j in range(24)]
    for t in tests:
        a = cam.A(t)
        pb = cam.pitchB(t)
        worst_set(worst, "pitch point in the cam frame (A vs B1 crossing circles, turned about the pivot)",
                  abs(complex(*a["pitch_c"]) - pb) / (cam.Rp + cam.L * cam.prog.A))
        worst_set(worst, "pressure angle, rad (A atan2 vs B1 numeric normal of the pitch curve)",
                  abs(a["phi"] - cam.phiB(t)))
        worst_set(worst, "pressure angle, rad (A atan2(N, D) vs A from the normal vector)", abs(a["phi"] - a["phi_n"]))
        rb = cam.rhoB(t)
        if math.isfinite(a["rho"]) and abs(a["rho"]) < 1.0:
            worst_set(worst, "pitch-curve radius of curvature (A vs B1 circle through three points)",
                      abs(a["rho"] - rb) / abs(a["rho"]))
        worst_set(worst, "roller cam point (A normal offset vs B1 neighbouring roller circles)",
                  abs(complex(*a["profile_c"]) - cam.profileB(t)) / (cam.Rp + cam.L * cam.prog.A))
        worst_set(worst, "travel rate sigma along the cam (A closed form vs B1 difference of B1 points)",
                  abs(a["sigma"] - cam.sigmaB(t)) / (cam.Rp + cam.L * cam.prog.A))
    for kind, t0, t1, law in cam.prog.strokes():
        pa, ta = cam.peak_A(t0, t1)
        pb, tb = cam.peak_B(t0, t1)
        worst_set(worst, "largest pressure angle on a stroke, rad (A roots of dphi = 0 vs B1 golden search)",
                  abs(abs(pa) - pb))
        worst_set(worst, "cam angle of the largest pressure angle, rad (A vs B1)", abs(ta - tb))


WORST = {}


def worst_set(w, key, val):
    w[key] = max(w.get(key, 0.0), val)


def drop_check(cam, label):
    poly = cam.polygon()
    tests = [(j + 0.3713) * TAU / 24 for j in range(24)]
    err = max(abs(cam.drop(t, poly) - cam.prog.lamA(t)[0]) * cam.L for t in tests)
    worst_set(WORST, "program recovered from the finished cam (A swing vs B2 drop test, as arc length)", err /
              (cam.Rp + cam.L * cam.prog.A))
    return poly


def hold_off(cam, degs, poly=None):
    poly = poly or cam.polygon()
    out = []
    for d in degs:
        t = d * DEG
        out.append((d, (cam.drop(t, poly) - cam.prog.lamA(t)[0]) * cam.L))
    return out


def print_layout(cam, label):
    print("  [%s] pivot %s mm left of O, arm %s mm, base %s, roller %s mm (prime %s mm); %s; cam %s" % (
        label, g(cam.c_mm), g(cam.L_mm), g(cam.Rb_mm), g(cam.Rr_mm), g(mm(cam.Rp)), cam.prog.desc,
        "counter-clockwise" if cam.dl == 1 else "clockwise"))
    C0 = add(cam.P, scl(cam.L, (math.cos(cam.psi0), math.sin(cam.psi0))))
    OC, PC = scl(-1, C0), sub(cam.P, C0)
    occ = math.degrees(math.acos(dot(OC, PC) / norm(OC) / norm(PC)))
    print("    start: arm direction %s deg (cosine rule), %s deg (crossing circles); roller centre (%s, %s) mm; "
          "angle O-C-P %s deg" % (g(dg(cam.psi0)), g(dg(cmath.phase(cam.C0B() - complex(-cam.c, 0)))),
                                  g(mm(C0[0])), g(mm(C0[1])), g(occ)))


def print_table(cam, degs=None):
    degs = degs if degs is not None else list(range(0, 360, 30))
    print("    cam deg  swing deg            arm deg              roller centre from O mm  pressure angle deg"
          "      pitch radius mm      cam point (x, y) mm and distance from O")
    for d in degs:
        a = cam.A(d * DEG)
        print("    %6s  %-20s %-20s %-24s %-23s %-20s (%s, %s) %s" % (
            g(d), g(dg(a["lam"])), g(dg(a["psi"])), g(mm(a["r"])), g(dg(a["phi"])),
            g(mm(a["rho"])) if math.isfinite(a["rho"]) else "straight", g(mm(a["profile_c"][0])),
            g(mm(a["profile_c"][1])), g(mm(norm(a["profile_c"])))))


def print_peaks(cam):
    for kind, t0, t1, law in cam.prog.strokes():
        p, t = cam.peak_A(t0, t1)
        print("    largest pressure angle on the %-6s %s deg at cam angle %s deg (signed %s)" % (
            kind, g(abs(dg(p))), g(dg(t)), g(dg(p))))


def print_turnback(cam):
    iv, least = cam.turnback_A()
    print("    least travel rate along the cam %s mm/rad at %s deg" % (g(mm(least[0])), g(dg(least[1]))))
    if iv:
        print("    the cam turns back on itself: " + "; ".join("%s to %s deg" % (g(dg(a)), g(dg(b))) for a, b in iv))
    elif abs(least[0]) < 1e-9:
        print("    the cam comes to a sharp point at %s deg and nowhere turns back" % g(dg(least[1])))
    else:
        print("    the cam nowhere turns back on itself")
    return iv, least


def print_rho(cam):
    r, t = cam.min_rho_A()
    rb, tb = cam.min_rho_B()
    print("    smallest convex radius of the pitch curve %s mm at %s deg (B1 %s mm); cam radius there %s mm" % (
        g(mm(r)), g(dg(t)), g(mm(rb)), g(mm(r - cam.Rr))))
    worst_set(WORST, "smallest convex pitch radius (A scan vs B1 three-point circles)", abs(r - rb) / r)
    return r, t


def full_swing(cam):
    psi = cam.psi0 + cam.prog.A
    r = math.sqrt(cam.c ** 2 + cam.L ** 2 - 2 * cam.c * cam.L * math.cos(psi))
    rB = abs(cam.CB(cam.prog.A))
    worst_set(WORST, "full-swing distance from O (cosine rule vs turned point)", abs(r - rB) / r)
    return r


def judge(label, expected, atol, slips, rtol=0.01):
    band = atol + rtol * abs(expected)
    bad = [name for name, v in slips if abs(v - expected) <= band]
    print("    %-46s %s (accept +/- %s); slips: %s; slips rejected: %s" % (
        label, g(expected), g(band), ", ".join("%s %s" % (nm, g(v)) for nm, v in slips),
        "all" if not bad else "NOT " + ", ".join(bad)))
    return not bad


def judge_point(label, expected, arc, slips):
    r_e, a_e = norm(expected), math.atan2(expected[1], expected[0])
    def ok(p):
        da = abs((math.atan2(p[1], p[0]) - a_e + PI) % TAU - PI)
        return da <= 2 * DEG and abs(norm(p) - r_e) <= 0.03 * arc
    bad = [name for name, p in slips if ok(p)]
    print("    %-32s (%s, %s) mm, %s mm from O; band 2 deg and %s mm; slips rejected: %s" % (
        label, g(mm(expected[0])), g(mm(expected[1])), g(mm(r_e)), g(mm(0.03 * arc)),
        "all" if not bad else "NOT " + ", ".join(bad)))
    return ok(expected) and not bad


# ---------------------------------------------------------------- blocks

def preset():
    return Swing(chapter_program(), 85, 75, 30, 10)


def block_starter():
    print(SEP)
    print("1. Starter hand-check (C04-F0) and the frame")
    P, L, psi = (0.08, 0.0), 0.03, PI
    cA = (P[0] + L * math.cos(psi), P[1] + L * math.sin(psi))
    cB = complex(*P) + (complex(P[0] + L, P[1]) - complex(*P)) * cmath.exp(1j * psi)
    print("  starter: P = (0.08, 0) m, L = 0.03 m, psi = pi, theta = 0: roller centre A (%s, %s) m; "
          "B (the point (P + L, 0) turned about P by psi) (%s, %s) m; starter (0.05, 0): correct" % (
              g(cA[0]), g(cA[1]), g(cB.real), g(cB.imag)))
    print("  the same check in the C04 layout (pivot left of O, CC4): P = (-0.08, 0) m, psi = 0: roller centre "
          "(%s, %s) m, on the line of centres, so it is a check of the formula, not a usable layout" % (
              g(-0.08 + 0.03), g(0.0)))
    cam = preset()
    t = 1.234
    a = cam.A(t)
    back = rot(a["pitch_c"], cam.dl * t)
    print("  inversion: the cam-frame pitch point turned forward through the cam angle is the ground roller "
          "centre again: difference %s m" % g(norm(sub(back, a["C"]))))


def block_preset():
    print(SEP)
    print("2. The preset C04-P001 (plan C04-W1): the chapter program as a swing, cam counter-clockwise")
    cam = preset()
    print_layout(cam, "C04-P001")
    two_method_checks(cam, WORST)
    print_table(cam, list(range(0, 360, 30)) + [41, 222])
    print("    (at a join the row gives the value on the stroke that starts there)")
    print_peaks(cam)
    r_full = full_swing(cam)
    print("    full swing: roller centre %s mm from O (gain %s mm); arc travelled L x swing %s mm" % (
        g(mm(r_full)), g(mm(r_full - cam.Rp)), g(mm(cam.L * cam.prog.A))))
    print("    40-75-85: 40^2 + 75^2 = %s = 85^2 = %s, a right triangle: at the start the arm is at right angles "
          "to O-C and the pressure angle is %s deg" % (g(40.0 ** 2 + 75.0 ** 2), g(85.0 ** 2), g(dg(cam.A(0.0)["phi"]))))
    print_rho(cam)
    print_turnback(cam)
    a = cam.A(30 * DEG)
    print("    at 30 deg the touching point is %s mm from O; the roller centre less 10 mm along the radius would "
          "be %s mm" % (g(mm(norm(a["profile_c"]))), g(mm(a["r"] - cam.Rr))))
    rev = cam.reversed()
    two_method_checks(rev, WORST)
    print("  cam turned clockwise instead (same follower, stations stepped counter-clockwise):")
    print_peaks(rev)
    print_rho(rev)
    print_turnback(rev)
    drop_check(cam, "preset")
    drop_check(rev, "preset clockwise")
    return cam


def block_rates():
    print(SEP)
    print("3. C04-P002 (plan C04-W2): the follower's rates at 200 rev/min (C02's shape times the swing and the cam speed)")
    cam = preset()
    w = 200 * TAU / 60
    print("  cam speed %s rad/s; rise takes %s s, return %s s" % (g(w), g(120 * DEG / w), g(90 * DEG / w)))
    for kind, t0, t1, law in cam.prog.strokes():
        b = t1 - t0
        l1A = PI / 2 * cam.prog.A / b
        l2A = PI * PI / 2 * cam.prog.A / b / b
        n = 4000
        grid = [t0 + b * (i + 0.5) / n for i in range(n)]
        hB = 1e-5
        l1B = max(abs((cam.prog.lamB(t + hB) - cam.prog.lamB(t - hB)) / (2 * hB)) for t in grid)
        l2B = max(abs((cam.prog.lamB(t + hB) - 2 * cam.prog.lamB(t) + cam.prog.lamB(t - hB)) / hB / hB)
                  for t in [t0 + 1e-3, t1 - 1e-3])
        worst_set(WORST, "largest angular velocity (closed form vs B1 grid of differences), relative",
                  abs(l1A - l1B) / l1A)
        print("  %-6s largest angular velocity %s rad/s (B1 %s), angular acceleration %s rad/s2; roller centre "
              "%s m/s and %s m/s2 along its arc" % (kind, g(w * l1A), g(w * l1B), g(w * w * l2A), g(cam.L * w * l1A),
                                                    g(cam.L * w * w * l2A)))
        print("         (B1 second difference near the stroke ends %s rad/s2, within %s of the end value)" % (
            g(w * w * l2B), g(abs(l2B - l2A) / l2A)))
    lam, l1, l2 = cam.prog.lamA(60 * DEG)
    print("  at cam angle 60 deg: swing %s deg, follower %s rad/s, %s rad/s2" % (g(dg(lam)), g(w * l1), g(w * w * l2)))


def block_cases():
    print(SEP)
    print("4. Solved problems C04-P003 to C04-P006")
    p1 = Program(20, 150, 30, 120, 60, "cycloidal", "cycloidal")
    c1 = Swing(p1, 120, 100, 35, 12)
    print_layout(c1, "C04-P003 (plan C04-P1)")
    two_method_checks(c1, WORST)
    print_table(c1)
    print_peaks(c1)
    r_full = full_swing(c1)
    print("    full swing: roller centre %s mm from O (gain %s mm); arc travelled %s mm" % (
        g(mm(r_full)), g(mm(r_full - c1.Rp)), g(mm(c1.L * p1.A))))
    print("    pressure angle on the low dwell %s deg, on the high dwell %s deg" % (
        g(dg(c1.A(330 * DEG)["phi"])), g(dg(c1.A(165 * DEG)["phi"]))))
    print_rho(c1)
    print_turnback(c1)
    drop_check(c1, "P003")
    w = 200 * TAU / 60
    for kind, t0, t1, law in p1.strokes():
        bb = t1 - t0
        l1A, l2A = 2 * p1.A / bb, TAU * p1.A / bb / bb
        grid = [t0 + bb * (i + 0.5) / 4000 for i in range(4000)]
        l1B = max(abs((p1.lamB(x + 1e-5) - p1.lamB(x - 1e-5)) / 2e-5) for x in grid)
        l2B = max(abs((p1.lamB(x + 1e-4) - 2 * p1.lamB(x) + p1.lamB(x - 1e-4)) / 1e-8) for x in grid)
        worst_set(WORST, "largest angular velocity (closed form vs B1 grid of differences), relative", abs(l1A - l1B) / l1A)
        print("    at 200 rev/min, %-6s largest angular velocity %s rad/s (B1 %s), angular acceleration %s rad/s2 "
              "(B1 %s); roller centre %s m/s" % (kind, g(w * l1A), g(w * l1B), g(w * w * l2A), g(w * w * l2B),
                                                 g(c1.L * w * l1A)))
    print("  [C04-P004 (plan C04-P2)] arm 90, pivot 110, prime 45 mm; roller centre to travel 24 mm along its arc")
    L, c, Rp, arc = 0.09, 0.11, 0.045, 0.024
    sw = arc / L
    psi0 = math.acos((c * c + L * L - Rp * Rp) / (2 * c * L))
    r = math.sqrt(c * c + L * L - 2 * c * L * math.cos(psi0 + sw))
    p2 = Program(dg(sw), 120, 60, 90, 90, "simple-harmonic", "simple-harmonic")
    c2 = Swing(p2, 110, 90, 35, 10)
    rB = abs(c2.CB(sw))
    print("    swing %s rad = %s deg; start arm direction %s deg; at full swing the roller centre is %s mm from O "
          "(B1 %s), gain %s mm" % (g(sw), g(dg(sw)), g(dg(psi0)), g(mm(r)), g(mm(rB)), g(mm(r - Rp))))
    print("    slips: radial gain taken as the arc (24 mm): %s mm from O; swing in degrees read as radians: %s deg" % (
        g(mm(Rp + arc)), g(arc / L)))
    cam = preset()
    rev = cam.reversed()
    print("  [C04-P005] the preset, counter-clockwise against clockwise, at 60 deg and 210 deg:")
    for d in (60, 210):
        a, b = cam.A(d * DEG), rev.A(d * DEG)
        print("    %3d deg: swing %s deg, lam' %s; counter-clockwise %s deg, clockwise %s deg; "
              "N = L - c cos psi = %s mm, L lam' = %s mm, D = c sin psi = %s mm" % (
                  d, g(dg(a["lam"])), g(a["l1"]), g(dg(a["phi"])), g(dg(b["phi"])),
                  g(mm(cam.L - cam.c * math.cos(a["psi"]))), g(mm(cam.L * a["l1"])), g(mm(cam.c * math.sin(a["psi"])))))
    a, b = cam.A(150 * DEG), rev.A(150 * DEG)
    print("    on the high dwell (150 deg) both give %s and %s deg: the direction matters only while the arm moves" % (
        g(dg(a["phi"])), g(dg(b["phi"]))))
    print("  [C04-P006] the C04-P003 follower turned clockwise instead:")
    r1 = c1.reversed()
    two_method_checks(r1, WORST)
    print_peaks(r1)


def block_design():
    print(SEP)
    print("5. Setting out a swing sequence against a stated limit (C04-P007, C04-P008)")
    print("  [C04-P007] preset follower, swing 15 deg, rise 120 SHM, dwell 60; the return (SHM) must keep the "
          "pressure angle at or below 25 deg; the bottom dwell takes what is left")
    for ret in (90, 105, 120):
        pr = Program(15, 120, 60, ret, 180 - ret, "simple-harmonic", "simple-harmonic")
        cm = Swing(pr, 85, 75, 30, 10)
        two_method_checks(cm, WORST)
        pk = [cm.peak_A(t0, t1) for kind, t0, t1, law in pr.strokes()]
        print("    return %3d deg: largest on the rise %s deg, on the return %s deg at %s deg; meets 25: %s" % (
            ret, g(abs(dg(pk[0][0]))), g(abs(dg(pk[1][0]))), g(dg(pk[1][1])), "yes" if abs(dg(pk[1][0])) <= 25 else "no"))
    print("  [C04-P008] C04-P003 follower, swing 20 deg, CYC both, dwell 30 at the top, return 120; both strokes "
          "must keep the pressure angle at or below 27 deg; the bottom dwell takes what is left")
    for rise in (150, 165, 180):
        pr = Program(20, rise, 30, 120, 210 - rise, "cycloidal", "cycloidal")
        cm = Swing(pr, 120, 100, 35, 12)
        two_method_checks(cm, WORST)
        pk = [cm.peak_A(t0, t1) for kind, t0, t1, law in pr.strokes()]
        print("    rise %3d deg: largest on the rise %s deg at %s deg, on the return %s deg; meets 27: %s" % (
            rise, g(abs(dg(pk[0][0]))), g(dg(pk[0][1])), g(abs(dg(pk[1][0]))),
            "yes" if max(abs(dg(pk[0][0])), abs(dg(pk[1][0]))) <= 27 else "no"))
    print("  swing against the largest rise and return values on the preset layout (chapter angles):")
    for sw in (10, 15, 20, 25):
        pr = Program(sw, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic")
        cm = Swing(pr, 85, 75, 30, 10)
        pk = [cm.peak_A(t0, t1) for kind, t0, t1, law in pr.strokes()]
        print("    swing %2d deg: rise %s deg at %s deg; return %s deg at %s deg" % (
            sw, g(abs(dg(pk[0][0]))), g(dg(pk[0][1])), g(abs(dg(pk[1][0]))), g(dg(pk[1][1]))))


def block_states():
    print(SEP)
    print("6. Named states: a cam that turns back on itself, a sharp point, and the boundary")
    for ret in (30, 40):
        pr = Program(15, 120, 60, ret, 180 - ret, "simple-harmonic", "simple-harmonic")
        cm = Swing(pr, 85, 75, 30, 10)
        two_method_checks(cm, WORST)
        print("  preset follower (roller 10, prime 40), %s:" % pr.desc)
        r, t = print_rho(cm)
        iv, least = print_turnback(cm)
        if iv:
            ho = hold_off(cm, (180, 181, 182, 185))
            print("    drop test on the drawn curve: roller held off the program by " +
                  ", ".join("%s mm of arc at %d deg" % (g(mm(x)), d) for d, x in ho))
            rmin = r
    pr = Program(15, 120, 60, 30, 150, "simple-harmonic", "simple-harmonic")
    for rr in (8.0, mm(rmin), mm(rmin) - 0.001, mm(rmin) + 0.001):
        cm = Swing(pr, 85, 75, 40 - rr, rr)
        iv, least = cm.turnback_A()
        verdict = "turns back" if iv else ("sharp point" if abs(least[0]) < 1e-9 else "follows")
        print("  same pitch curve (prime 40), roller %s mm: least travel rate %s mm/rad at %s deg: %s" % (
            g(rr), g(mm(least[0])), g(dg(least[1])), verdict))


def validate(p):
    """The model-domain rules of SSOT 2.6, restated. Returns 'valid' or a code."""
    keys = {"program", "pivotDistance", "armLength", "baseRadius", "rollerRadius", "direction"}
    for k in p:
        if k not in keys:
            return "unknown-key"
    for k in keys:
        if k not in p:
            return "missing-key"
    for k in ("pivotDistance", "armLength", "baseRadius", "rollerRadius"):
        v = p[k]
        if not isinstance(v, (int, float)) or not math.isfinite(v):
            return "not-a-number"
    if p["direction"] not in ("counter-clockwise", "clockwise"):
        return "unknown-direction"
    pr = p["program"]
    if abs(pr["rise"] + pr["top"] + pr["return"] + pr["bottom"] - 360) > 1e-9:
        return "angles-sum (C02)"
    if not (0.5 <= pr["swing"] <= 60):
        return "swing-range"
    if "uniform-velocity" in (pr["riseLaw"], pr["returnLaw"]):
        return "unsupported velocity-step-with-roller"
    c, L, Rb, Rr = p["pivotDistance"], p["armLength"], p["baseRadius"], p["rollerRadius"]
    if not (0.01 <= c <= 0.5):
        return "pivot-range"
    if not (0.005 <= L <= 0.5):
        return "arm-range"
    if not (0.005 <= Rb <= 0.2):
        return "base-range"
    if not (0.001 <= Rr <= 0.1):
        return "roller-range"
    Rp = Rb + Rr
    if not (abs(c - L) < Rp < c + L):
        return "arm-cannot-reach"
    psi0 = math.acos((c * c + L * L - Rp * Rp) / (2 * c * L))
    psi1 = psi0 + pr["swing"] * DEG
    if psi1 >= PI:
        return "arm-past-line-of-centres"
    rmax = math.sqrt(c * c + L * L - 2 * c * L * math.cos(psi1))
    if c <= rmax - Rr:
        return "pivot-inside-cam"
    return "valid"


def block_invalid():
    print(SEP)
    print("9. Invalid and boundary inputs (rules of SSOT 2.6 restated in validate())")
    base = {"program": {"swing": 15, "rise": 120, "top": 60, "return": 90, "bottom": 90,
                        "riseLaw": "simple-harmonic", "returnLaw": "simple-harmonic"},
            "pivotDistance": 0.085, "armLength": 0.075, "baseRadius": 0.03, "rollerRadius": 0.01,
            "direction": "counter-clockwise"}
    def case(label, **kw):
        p = {k: (dict(v) if isinstance(v, dict) else v) for k, v in base.items()}
        for k, v in kw.items():
            if k.startswith("prog_"):
                p["program"][k[5:]] = v
            elif v is None:
                p.pop(k)
            else:
                p[k] = v
        print("  %-62s -> %s" % (label, validate(p)))
    case("preset")
    case("clockwise", direction="clockwise")
    case("direction 'both'", direction="both")
    case("extra key 'offset'", offset=0.0)
    case("no roller radius", rollerRadius=None)
    case("arm NaN", armLength=float("nan"))
    case("arm 40 mm (|c - L| = 45 >= prime 40)", armLength=0.040)
    case("arm 45.001 mm (|c - L| = 39.999 < 40)", armLength=0.045001)
    case("arm 130 mm (|c - L| = 45 >= 40)", armLength=0.130)
    case("pivot 30 mm, arm 5 mm (c + L = 35 <= 40)", pivotDistance=0.030, armLength=0.005)
    case("pivot 30, arm 30, base 45, swing 60 deg (arm would pass 180 deg)", pivotDistance=0.030, armLength=0.030,
         baseRadius=0.045, prog_swing=60)
    case("swing 150 deg", prog_swing=150)
    case("preset with a swing of 60 deg (roller centre 111 mm out)", prog_swing=60)
    case("swing 0.4 deg", prog_swing=0.4)
    case("pivot 45, arm 20, swing 60 deg (pivot inside the cam)", pivotDistance=0.045, armLength=0.020,
         prog_swing=60)
    case("pivot 45, arm 20, swing 30 deg", pivotDistance=0.045, armLength=0.020, prog_swing=30)
    case("uniform-velocity rise", prog_riseLaw="uniform-velocity")
    case("angles 120 + 60 + 90 + 80", prog_bottom=80)
    case("base 4 mm", baseRadius=0.004)
    case("roller 0.5 mm", rollerRadius=0.0005)
    print("  domain corners:")
    for lab, pr, geo in (("swing 60 deg, rise 10 SHM, return 340 CYC, pivot 300, arm 60, base 200, roller 50",
                          Program(60, 10, 0, 340, 10, "simple-harmonic", "cycloidal"), (300, 60, 200, 50)),
                         ("swing 0.5 deg, rise 340 CYC, return 10 P345, pivot 85, arm 75, base 30, roller 10",
                          Program(0.5, 340, 0, 10, 10, "cycloidal", "polynomial-345"), (85, 75, 30, 10))):
        cm = Swing(pr, *geo)
        v = validate({"program": {"swing": pr.swing_deg, "rise": dg(pr.segs[0][2]), "top": 0, "return": 340 if
                                  pr.segs[0][2] < 1 else 10, "bottom": 10, "riseLaw": pr.rise_law,
                                  "returnLaw": pr.return_law}, "pivotDistance": geo[0] / 1000,
                      "armLength": geo[1] / 1000, "baseRadius": geo[2] / 1000, "rollerRadius": geo[3] / 1000,
                      "direction": "counter-clockwise"})
        print("    %s -> %s" % (lab, v))
        two_method_checks(cm, WORST)
        pk = [cm.peak_A(t0, t1) for kind, t0, t1, law in pr.strokes()]
        iv, least = cm.turnback_A()
        print("    %s: largest pressure angle %s deg and %s deg; least travel rate %s mm/rad; turns back: %s" % (
            lab, g(abs(dg(pk[0][0]))), g(abs(dg(pk[1][0]))), g(mm(least[0])), "yes" if iv else "no"))


def item_layout(swing=18.0):
    return Swing(Program(swing, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic"), 100, 80, 32, 10)


def block_items():
    print(SEP)
    print("7. Assessment items C04-P101 to C04-P108 (rule |x - e| <= atol + rtol |e|, rtol 0.01; atol 0.02 mm, "
          "0.2 deg; construction: 2 deg in direction and 3 percent of the arc travel in distance)")
    ok = True
    ci = item_layout()
    two_method_checks(ci, WORST)
    c, L, Rp, Rb = ci.c, ci.L, ci.Rp, ci.Rb
    print("  C04-P101 pivot 100 mm left of O, arm 80, base 32, roller 10 (prime 42), swing 18 deg")
    ok &= judge("starting arm direction deg", dg(ci.psi0), 0.2,
                [("base circle for the prime circle", dg(math.acos((c * c + L * L - Rb * Rb) / (2 * c * L)))),
                 ("angle at the cam centre", dg(math.acos((c * c + Rp * Rp - L * L) / (2 * c * Rp))))])
    r = full_swing(ci)
    ok &= judge("roller centre from O at full swing mm", mm(r), 0.02,
                [("starting direction left out", mm(math.sqrt(c * c + L * L - 2 * c * L * math.cos(18 * DEG)))),
                 ("prime radius plus the swing in degrees", mm(Rp) + 18.0)])
    print("  C04-P102 arm 60, pivot 100, prime 45 mm; the roller centre must travel 14 mm along its arc")
    L2, c2, Rp2 = 0.060, 0.100, 0.045
    sw = 0.014 / L2
    psi0 = math.acos((c2 * c2 + L2 * L2 - Rp2 * Rp2) / (2 * c2 * L2))
    r2 = math.sqrt(c2 * c2 + L2 * L2 - 2 * c2 * L2 * math.cos(psi0 + sw))
    ok &= judge("swing deg", dg(sw), 0.2, [("14/60 read as degrees", 14 / 60), ("14 / prime radius", dg(0.014 / Rp2))])
    ok &= judge("roller centre from O at full swing mm", mm(r2), 0.02,
                [("prime plus the arc travel", 45 + 14.0),
                 ("starting direction left out", mm(math.sqrt(c2 * c2 + L2 * L2 - 2 * c2 * L2 * math.cos(sw))))])
    print("    (start arm direction %s deg)" % g(dg(psi0)))
    p3 = Program(16, 120, 30, 120, 90, "simple-harmonic", "simple-harmonic")
    c3 = Swing(p3, 90, 70, 28, 10)
    two_method_checks(c3, WORST)
    print("  C04-P103 pivot 90, arm 70, base 28, roller 10, %s; place the station points at 60 and 240 deg "
          "(arc travel %s mm)" % (p3.desc, g(mm(c3.L * p3.A))))
    for d in (60, 240):
        a = c3.A(d * DEG)
        th = d * DEG
        anticlock = rot(a["C"], th)
        Cz = add(c3.P, scl(c3.L, (math.cos(c3.psi0), math.sin(c3.psi0))))
        Cm = add(c3.P, scl(c3.L, (math.cos(c3.psi0 - a["lam"]), math.sin(c3.psi0 - a["lam"]))))
        ok &= judge_point("station %d deg" % d, a["pitch_c"], c3.L * p3.A,
                          [("stepped anticlockwise", anticlock), ("swing left out", rot(Cz, -th)),
                           ("swing turned the wrong way", rot(Cm, -th))])
    cam = preset()
    a = cam.A(30 * DEG)
    print("  C04-P104 the preset at 30 deg: roller centre %s mm from O, pressure angle %s deg" % (
        g(mm(a["r"])), g(abs(dg(a["phi"])))))
    ok &= judge("touching point from O mm", mm(norm(a["profile_c"])), 0.02,
                [("10 mm straight in along the radius", mm(a["r"]) - 10)])
    print("    (b) a pitch curve whose smallest convex radius is 8.742953386842652 mm cannot be followed by a "
          "10 mm roller (C04-F19)")
    print("  C04-P105 the C04-P101 follower on the chapter angles (rise 120 SHM, dwell 60, return 90 SHM, dwell 90)")
    rev = ci.reversed()
    for d in (60, 210):
        a = ci.A(d * DEG)
        N = ci.L - ci.c * math.cos(a["psi"])
        ok &= judge("size of the pressure angle at %d deg" % d, abs(dg(a["phi"])), 0.2,
                    [("measured from the arm", 90 - abs(dg(a["phi"]))),
                     ("lam' per degree", abs(dg(math.atan2(N - ci.L * a["l1"] * DEG, ci.c * math.sin(a["psi"]))))),
                     ("clockwise value", abs(dg(rev.A(d * DEG)["phi"])))])
    print("  C04-P106 the same follower: which direction of turning gives the smaller largest angle on the rise?")
    pk = [ci.peak_A(t0, t1) for kind, t0, t1, law in ci.prog.strokes()]
    pr = [rev.peak_A(t0, t1) for kind, t0, t1, law in rev.prog.strokes()]
    print("    counter-clockwise: rise %s deg, return %s deg; clockwise: rise %s deg, return %s deg: answer clockwise" % (
        g(abs(dg(pk[0][0]))), g(abs(dg(pk[1][0]))), g(abs(dg(pr[0][0]))), g(abs(dg(pr[1][0])))))
    top = abs(dg(ci.A(150 * DEG)["phi"]))
    low = abs(dg(ci.A(330 * DEG)["phi"]))
    ok &= judge("size of the pressure angle on the top dwell deg", top, 0.2,
                [("zero on a dwell", 0.0), ("low dwell value", low)])
    print("    (low dwell %s deg; the direction of turning does not change a dwell value: clockwise %s deg)" % (
        g(low), g(abs(dg(rev.A(150 * DEG)["phi"])))))
    print("  C04-P107 arm 80 mm; the roller centre must travel at least 20 mm along its arc; swings offered 14 and "
          "16 deg; then the C04-P101 layout with that swing")
    for s in (14, 16):
        print("    swing %d deg: arc %s mm: %s" % (s, g(80 * s * DEG), "meets 20 mm" if 80 * s * DEG >= 20 else "short"))
    c7 = item_layout(16.0)
    top7 = abs(dg(c7.A(150 * DEG)["phi"]))
    ok &= judge("pressure angle on the top dwell with 16 deg", top7, 0.2,
                [("zero on a dwell", 0.0), ("with the 14 deg swing", abs(dg(item_layout(14.0).A(150 * DEG)["phi"])))])
    print("  C04-P108 the preset follower with a swing of 20 deg, rise 120 SHM, dwell 60; the return (SHM) must "
          "keep the pressure angle at or below 30 deg: 90 or 120 deg?")
    res = {}
    for ret in (90, 120):
        prg = Program(20, 120, 60, ret, 180 - ret, "simple-harmonic", "simple-harmonic")
        cm = Swing(prg, 85, 75, 30, 10)
        two_method_checks(cm, WORST)
        pk8 = [cm.peak_A(t0, t1) for kind, t0, t1, law in prg.strokes()]
        res[ret] = pk8
        print("    return %d deg: rise %s deg, return %s deg at %s deg" % (
            ret, g(abs(dg(pk8[0][0]))), g(abs(dg(pk8[1][0]))), g(dg(pk8[1][1]))))
    ok &= judge("largest pressure angle on the 120 deg return", abs(dg(res[120][1][0])), 0.2,
                [("the 90 deg return", abs(dg(res[90][1][0]))), ("the rise value", abs(dg(res[120][0][0])))])
    print("  every slip listed is outside its acceptance band: %s" % ("yes" if ok else "NO"))
    assert ok


def block_properties():
    print(SEP)
    print("8. Properties, seam and joins")
    cam = preset()
    err = max(abs(norm(sub(cam.A(d * DEG)["profile_g"], cam.A(d * DEG)["C"])) - cam.Rr) for d in range(360))
    print("  the cam is exactly one roller radius from the pitch curve at every degree: largest error %s m" % g(err))
    print("  seam: the cam point at 0 and 360 deg (%s, %s) and (%s, %s) mm" % tuple(
        g(mm(x)) for x in cam.A(0.0)["profile_c"] + cam.A(TAU, "before")["profile_c"]))
    lo = math.inf
    for cm in (cam, cam.reversed(), item_layout(), Swing(Program(20, 150, 30, 120, 60, "cycloidal", "cycloidal"),
                                                          120, 100, 35, 12)):
        for d in range(0, 3600):
            a = cm.A(d * DEG / 10)
            lo = min(lo, a["speed"] / (cm.c * math.sin(a["psi"])))
    print("  no zero tangent: |V| / (c sin psi) is at least %s over 3600 angles of four cams (|V| >= c sin psi > 0 "
          "while 0 < psi < 180 deg)" % g(lo))
    for lab, cm in (("preset 85, 75, 40", cam), ("C04-P003 120, 100, 47", Swing(
            Program(20, 150, 30, 120, 60, "cycloidal", "cycloidal"), 120, 100, 35, 12)), ("C04-P101 100, 80, 42",
                                                                                        item_layout())):
        print("  start of the rise, %s: c^2 - L^2 - Rp^2 = %s mm^2; pressure angle on the low dwell %s deg" % (
            lab, g(mm(cm.c) ** 2 - mm(cm.L) ** 2 - mm(cm.Rp) ** 2), g(dg(cm.A(0.0, "before")["phi"]))))
    for d in (150, 300):
        a = cam.A(d * DEG)
        print("  dwell at %d deg: atan2(L - c cos psi, c sin psi) %s deg; counter-clockwise %s, clockwise %s deg" % (
            d, g(dg(math.atan2(cam.L - cam.c * math.cos(a["psi"]), cam.c * math.sin(a["psi"])))), g(dg(a["phi"])),
            g(dg(cam.reversed().A(d * DEG)["phi"]))))
    for d in (0, 120, 180, 270):
        t = d * DEG
        b, a = cam.A((t - 1e-9) % TAU), cam.A(t + 1e-9)
        print("  join %3d deg, 1e-9 rad either side: pressure angle %s | %s deg; pitch radius %s | %s mm; "
              "travel rate %s | %s mm/rad" % (d, g(dg(b["phi"])), g(dg(a["phi"])), g(mm(b["rho"])), g(mm(a["rho"])),
                                             g(mm(b["sigma"])), g(mm(a["sigma"]))))


def block_worst():
    print(SEP)
    print("10. Largest disagreement between methods, per quantity (lengths relative to Rp + L x swing; angles in rad)")
    for k in sorted(WORST):
        print("  %.2e  %s" % (WORST[k], k))


CITED = []        # (line, [our formatted values], whole_row)


def cite(line, ours, whole=False):
    CITED.append((line, list(ours), whole))


def chapter_checks():
    cite(7, ["0.050000", "0.000000"])
    for line, cam in ((197, preset()), (237, Swing(Program(20, 150, 30, 120, 60, "cycloidal", "cycloidal"),
                                                  120, 100, 35, 12))):
        cite(line, ["%.1f" % -cam.c_mm, "%.1f" % cam.L_mm, "%.1f" % cam.Rb_mm, "%.1f" % cam.Rr_mm, "%.1f" % mm(cam.Rp),
                    "%.3f" % cam.prog.swing_deg])
        C0 = add(cam.P, scl(cam.L, (math.cos(cam.psi0), math.sin(cam.psi0))))
        OC, PC = scl(-1, C0), sub(cam.P, C0)
        occ = math.degrees(math.acos(dot(OC, PC) / norm(OC) / norm(PC)))
        cite(line + 1, ["%.4f" % dg(cam.psi0), "%.4f" % mm(C0[0]), "%.4f" % mm(C0[1]), "%.3f" % occ])
        for i, d in enumerate(range(0, 360, 30)):
            a = cam.A(d * DEG)
            cite(line + 3 + i, ["%d" % d, "%.4f" % dg(a["lam"]), "%.3f" % dg(a["psi"]), "%.3f" % mm(a["C"][0]),
                                "%.3f" % mm(a["C"][1]), "%.4f" % mm(a["r"]), "%.3f" % dg(a["phi"]),
                                "%.3f" % mm(a["rho"])], whole=True)
        pk = [cam.peak_A(t0, t1) for kind, t0, t1, law in cam.prog.strokes()]
        cite(line + 15, ["%.3f" % abs(dg(pk[0][0])), "%.2f" % dg(pk[0][1])])
        cite(line + 16, ["%.3f" % abs(dg(pk[1][0])), "%.2f" % dg(pk[1][1])])
        r, t = cam.min_rho_A()
        cite(line + 17, ["%.3f" % mm(r), "%.3f" % mm(r - cam.Rr)] + (["%.2f" % dg(t)] if line == 197 else []))
        rf = full_swing(cam)
        cite(line + 18, ["%.4f" % mm(rf), "%.4f" % mm(rf - cam.Rp), "%.4f" % mm(cam.L * cam.prog.A)])
    cite(216, ["%.1f" % (40.0 ** 2 + 75.0 ** 2), "%.1f" % 85.0 ** 2])
    cam = preset()
    for i, d in enumerate(range(0, 360, 30)):
        pc = cam.A(d * DEG)["profile_c"]
        cite(218 + i, ["%d" % d, "%.3f" % mm(pc[0]), "%.3f" % mm(pc[1]), "%.3f" % mm(norm(pc))], whole=True)
    rev = cam.reversed()
    pk = [rev.peak_A(t0, t1) for kind, t0, t1, law in rev.prog.strokes()]
    cite(230, ["%.3f" % abs(dg(pk[0][0])), "%.2f" % dg(pk[0][1])])
    cite(231, ["%.3f" % abs(dg(pk[1][0])), "%.2f" % dg(pk[1][1])])
    w = 200 * TAU / 60
    cite(232, ["%.4f" % w, "%.4f" % (120 * DEG / w), "%.4f" % (90 * DEG / w)])
    for line, b in ((233, 120 * DEG), (234, 90 * DEG)):
        l1, l2 = PI / 2 * cam.prog.A / b, PI * PI / 2 * cam.prog.A / b / b
        cite(line, ["%.4f" % (w * l1), "%.3f" % (w * w * l2), "%.4f" % (cam.L * w * l1), "%.3f" % (cam.L * w * w * l2)])
    lam, l1, l2 = cam.prog.lamA(60 * DEG)
    cite(235, ["%.4f" % dg(lam), "%.4f" % (w * l1), "%.4f" % abs(w * w * l2)])
    L, c, Rp = 0.09, 0.11, 0.045
    sw = 0.024 / L
    psi0 = math.acos((c * c + L * L - Rp * Rp) / (2 * c * L))
    r = math.sqrt(c * c + L * L - 2 * c * L * math.cos(psi0 + sw))
    cite(257, ["%.4f" % sw, "%.4f" % dg(sw), "%.4f" % dg(psi0), "%.4f" % mm(r), "%.4f" % mm(r - Rp)])


def ntok(tok):
    return "0" + tok[2:] if re.fullmatch(r"-0\.0*", tok) else tok


def block_chapter():
    print(SEP)
    print("11. Chapter values cited by the SSOT: printed text of ch04_reference_output.txt against this script")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH04-cams", "reference", "ch04_reference_output.txt")
    with open(path, encoding="ascii") as fh:
        lines = fh.read().split("\n")
    chapter_checks()
    n_ok = n = 0
    bad = []
    for line, ours, whole in CITED:
        toks = [ntok(t) for t in re.findall(r"-?\d+\.\d+|-?\d+", lines[line - 1])]
        ours = [ntok(o) for o in ours]
        n += len(ours)
        if whole:
            good = toks == ours
            n_ok += len(ours) if good else 0
            if not good:
                bad.append((line, ours, toks))
        else:
            for o in ours:
                if o in toks:
                    n_ok += 1
                else:
                    bad.append((line, o, toks))
    print("  %d of %d cited values print the same digits" % (n_ok, n))
    for b in bad:
        print("  MISMATCH line %d: ours %s, chapter tokens %s" % b)


def block_audit_repairs():
    """Revision 0.3, after the manuscript audit: the working for the touching point at 30 deg (C04-P001 step 9
    and C04-P104), from the cosine rule, and the two wrong values the tighter item rule must reject."""
    print(SEP)
    print("12. Audit repairs (revision 0.3): the roller's touching point on the preset at 30 deg")
    cam = preset()
    a = cam.A(30 * DEG)
    r, phi = mm(a["r"]), abs(dg(a["phi"]))
    c, L, Rr = 85.0, 75.0, 10.0
    gamma = math.degrees(math.acos((L * L + r * r - c * c) / (2.0 * L * r)))
    off = 90.0 - gamma
    dist = lambda beta: math.sqrt(r * r + Rr * Rr - 2.0 * r * Rr * math.cos(math.radians(beta)))
    right, wrong = dist(off + phi), dist(phi - off)
    print("  angle at the roller's centre between the arm and the line to the cam centre %s deg" % g(gamma))
    print("  the way the centre can move is %s deg off the outward line, on the pivot side; the push leans a "
          "further %s deg: %s deg in all" % (g(off), g(phi), g(off + phi)))
    print("  touching point from the cam centre %s mm" % g(right))
    print("  leaning the push the wrong way %s mm; straight in along the radius %s mm" % (g(wrong), g(r - Rr)))
    print("  judged within 0.1 mm: both rejected: %s" %
          ("yes" if abs(wrong - right) > 0.1 and abs(r - Rr - right) > 0.1 else "NO"))
    assert abs(right - mm(norm(a["profile_c"]))) < 1e-9


def main():
    sys.stdout.reconfigure(newline="\n")
    print("C04 oscillating roller cam reference run (c04_reference.py). Lengths in mm, angles in degrees, unless "
          "stated; full precision is the shortest repr that round-trips.")
    block_starter()
    block_preset()
    block_rates()
    block_cases()
    block_design()
    block_states()
    block_items()
    block_properties()
    block_invalid()
    block_worst()
    block_chapter()
    block_audit_repairs()


if __name__ == "__main__":
    main()
