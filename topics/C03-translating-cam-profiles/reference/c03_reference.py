#!/usr/bin/env python3
"""C03 Translating cam profiles: topic-local reference numbers for topics/C03-translating-cam-profiles/SSOT.md.

Python standard library only. Nothing here imports or copies the application's code, the chapter script
chapters/CH04-cams/reference/ch04_reference.py, or the C01 and C02 topic scripts: the motion laws are
written again here so that the numbers this file shares with those scripts are found a second time by
different code. The chapter output is read as text only, to check that the values the SSOT cites from it
print the same digits.

What this file computes: for a translating follower (knife edge, roller, flat face; in line or offset) on a
rise-dwell-return-dwell program, the pitch curve in the cam frame, the cam profile, the pressure angle and
its largest value on each stroke, the flat face's contact offset and least face width, the flat-face profile
radius Rb + s + s'', the rate at which the touching point travels along the cam (negative where the cam
turns back on itself), the turn-back intervals, the station tables of the solved problems and the
assessment items with the slips their answer rules must reject, invalid inputs, and the chapter values.

Methods, sharing no derivative formula:
  method A   closed form. Program s, s', s'' from hand-derived law derivatives. Trace point T = (e, d + s)
             in the ground frame; cam frame = T turned clockwise through theta. Pitch tangent in the ground
             frame V = (d + s, s' - e); pressure angle phi = atan2(s' - e, d + s); roller profile = T moved
             Rr along the unit normal (e - s', d + s) toward the cam; flat-face contact (s', Rb + s);
             travel rate sigma: knife |V|, roller |V| + Rr (dphi/dtheta - 1), flat face Rb + s + s''.
             Largest pressure angle from the roots of dphi/dtheta = 0 by bisection, plus stroke ends.
  method B1  positions only: the displacement s alone (law displacement written in a second form), never
             s' or s''. Pitch tangent by Richardson central differences of the cam-frame trace point;
             pressure angle as the tangent's direction in the ground frame; roller profile as the
             intersection of neighbouring roller circles; flat-face contact as the intersection of
             neighbouring face lines (the drawing-board constructions, taken to the limit by Richardson
             extrapolation); travel rate as the difference of those points along the tangent; peaks by a
             grid and a golden-section search on B1 values.
  method B2  the finished cam of method A sampled as a polygon; the follower lowered onto it at each test
             angle until it touches (drop test); its height recovers the program where the cam can be
             followed and shows how far it is held off where the cam turns back.
Convention C-xy-ccw-v1 (chapter plan CC1 to CC3, a proposal): O at the origin, x right, y up, counter-
clockwise positive; theta is the cam angle turned counter-clockwise from the start of the rise; the follower
slides on the line x = e (e > 0 to the right of O); s is measured up from the lowest position.
Run:  py -3.11 -B c03_reference.py > c03_reference_output.txt
"""
import math
import os
import re
import sys

PI = math.pi
TAU = 2.0 * PI
DEG = PI / 180.0
MM = 1.0e-3
RPM = TAU / 60.0
LAWS = ("uniform-velocity", "simple-harmonic", "uniform-acceleration", "cycloidal", "polynomial-345")
SHORT = {"uniform-velocity": "UV", "simple-harmonic": "SHM", "uniform-acceleration": "UAR",
         "cycloidal": "CYC", "polynomial-345": "P345"}
WORST = {}


def note(label, err):
    if err > WORST.get(label, -1.0):
        WORST[label] = err


def g(x):
    return repr(float(x))


def mm(x):
    return x / MM


# ---------------------------------------------------------------------------------------------------- laws
def law_A(key, u, side="after"):
    """f, f', f'' of the unit law (method A, hand-derived)."""
    if key == "uniform-velocity":
        return u, 1.0, 0.0
    if key == "simple-harmonic":
        return (1.0 - math.cos(PI * u)) / 2.0, PI / 2.0 * math.sin(PI * u), PI * PI / 2.0 * math.cos(PI * u)
    if key == "uniform-acceleration":
        first = u < 0.5 or (u == 0.5 and side == "before")
        if first:
            return 2.0 * u * u, 4.0 * u, 4.0
        w = 1.0 - u
        return 1.0 - 2.0 * w * w, 4.0 * w, -4.0
    if key == "cycloidal":
        return u - math.sin(TAU * u) / TAU, 1.0 - math.cos(TAU * u), TAU * math.sin(TAU * u)
    if key == "polynomial-345":
        return (10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5, 30 * u * u * (1 - u) ** 2,
                60 * u * (1 - u) * (1 - 2 * u))
    raise KeyError(key)


def law_B(key, u):
    """Displacement only, written in a second form (method B1 never uses a derivative)."""
    if key == "uniform-velocity":
        return u
    if key == "simple-harmonic":
        return math.sin(PI * u / 2.0) ** 2
    if key == "uniform-acceleration":
        return 2.0 * u * u if u <= 0.5 else 1.0 - 2.0 * (1.0 - u) * (1.0 - u)
    if key == "cycloidal":
        return (TAU * u - math.sin(TAU * u)) / TAU
    if key == "polynomial-345":
        return u * u * u * (10.0 + u * (-15.0 + 6.0 * u))
    raise KeyError(key)


# ---------------------------------------------------------------------------------------------------- program
class Program:
    def __init__(self, h_mm, rise, top, ret, bottom, rise_law, return_law):
        assert abs(rise + top + ret + bottom - 360.0) < 1e-9
        self.h = h_mm * MM
        self.laws = (rise_law, return_law)
        self.desc = "lift %g mm; rise %g %s, dwell %g, return %g %s, dwell %g" % (
            h_mm, rise, SHORT[rise_law], top, ret, SHORT[return_law], bottom)
        segs = []
        t = 0.0
        for kind, ang, law in (("rise", rise, rise_law), ("top", top, None), ("return", ret, return_law),
                               ("bottom", bottom, None)):
            if ang > 0:
                segs.append([kind, t * DEG, (t + ang) * DEG, law])
            t += ang
        segs[-1][2] = TAU
        self.segs = segs
        self.joins = [sg[1] for sg in segs]
        inner = []
        for sg in segs:
            if sg[3] == "uniform-acceleration":
                inner.append(0.5 * (sg[1] + sg[2]))
        self.smooth_breaks = sorted(set(self.joins + inner + [TAU]))
        self.bmin = min(sg[2] - sg[1] for sg in segs if sg[0] in ("rise", "return"))

    def seg_at(self, th, side):
        for sg in self.segs:
            a, b = sg[1], sg[2]
            if side == "after" and a <= th < b:
                return sg
            if side == "before" and a < th <= b:
                return sg
        if side == "after" and abs(th - TAU) < 1e-15:
            return self.segs[0]
        if side == "before" and th == 0.0:
            return self.segs[-1]
        raise ValueError(th)

    def sA(self, th, side="after"):
        sg = self.seg_at(th, side)
        kind, a, b, law = sg
        h = self.h
        if kind == "top":
            return h, 0.0, 0.0
        if kind == "bottom":
            return 0.0, 0.0, 0.0
        beta = b - a
        u = (th - a) / beta
        if abs(u - 0.5) < 1e-14:
            u = 0.5
        f, f1, f2 = law_A(law, u, side)
        if kind == "rise":
            return h * f, h * f1 / beta, h * f2 / beta ** 2
        return h * (1.0 - f), -h * f1 / beta, -h * f2 / beta ** 2

    def sB(self, th):
        th = th % TAU
        for kind, a, b, law in self.segs:
            if a <= th < b or (b == TAU and th == TAU):
                if kind == "top":
                    return self.h
                if kind == "bottom":
                    return 0.0
                u = (th - a) / (b - a)
                f = law_B(law, u)
                return self.h * f if kind == "rise" else self.h * (1.0 - f)
        return self.sB(0.0)

    def has_velocity_step(self):
        return "uniform-velocity" in self.laws


def to_cam(p, th):
    x, y = p
    c, s = math.cos(th), math.sin(th)
    return (x * c + y * s, -x * s + y * c)


def to_ground(p, th):
    x, y = p
    c, s = math.cos(th), math.sin(th)
    return (x * c - y * s, x * s + y * c)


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


# ---------------------------------------------------------------------------------------------------- cam
class Cam:
    def __init__(self, prog, kind, Rb_mm, Rr_mm=0.0, e_mm=0.0, label=""):
        self.p = prog
        self.kind = kind
        self.Rb = Rb_mm * MM
        self.Rr = Rr_mm * MM if kind == "roller" else 0.0
        self.e = e_mm * MM
        self.rp = self.Rb + self.Rr
        if kind == "flat-face":
            self.d = self.Rb
        else:
            self.d = math.sqrt(self.rp ** 2 - self.e ** 2)
        self.label = label
        self.L = self.rp + prog.h          # natural length scale

    # ------------------------------------------------------------- method A
    def A(self, th, side="after"):
        s, s1, s2 = self.p.sA(th, side)
        e, d = self.e, self.d
        out = {"s": s, "s1": s1, "s2": s2}
        if self.kind == "flat-face":
            gc = (s1, self.Rb + s)
            out.update(T=(e, self.Rb + s), phi=0.0, contact_g=gc, offset=s1 - e,
                       sigma=self.Rb + s + s2, rho=self.Rb + s + s2)
            out["pitch_c"] = to_cam(out["T"], th)
            out["profile_c"] = to_cam(gc, th)
            return out
        T = (e, d + s)
        V = (d + s, s1 - e)
        nV = math.hypot(*V)
        phi = math.atan2(s1 - e, d + s)
        dphi = ((d + s) * s2 - (s1 - e) * s1) / nV ** 2
        out.update(T=T, V=V, phi=phi, dphi=dphi)
        out["pitch_c"] = to_cam(T, th)
        if self.kind == "roller":
            n = ((e - s1) / nV, (d + s) / nV)
            C = (T[0] - self.Rr * n[0], T[1] - self.Rr * n[1])
            out.update(contact_g=C, sigma=nV + self.Rr * (dphi - 1.0))
            out["profile_c"] = to_cam(C, th)
        else:
            out.update(contact_g=T, sigma=nV)
            out["profile_c"] = out["pitch_c"]
        return out

    # ------------------------------------------------------------- method B1 (positions only)
    def PB(self, th):
        s = self.p.sB(th)
        return to_cam((self.e, self.d + s), th)

    def faceB(self, t):
        return (math.sin(t), math.cos(t)), self.Rb + self.p.sB(t)

    def tangentB(self, th, k=2e-3, side=None):
        """Tangent of the cam-frame pitch curve from positions only. Central Richardson differences away from
        a break of smoothness; one-sided Richardson differences (on the side away from the break, or on the
        side asked for) where a central stencil would cross one."""
        near = min(self.p.smooth_breaks + [0.0], key=lambda x: abs(th - x))
        if side is None and abs(th - near) > 8.5 * k:
            def D(kk):
                a, b = self.PB(th - kk), self.PB(th + kk)
                return ((b[0] - a[0]) / (2 * kk), (b[1] - a[1]) / (2 * kk))
            d1, d2, d4 = D(k), D(2 * k), D(4 * k)
            r1 = [(4 * d1[i] - d2[i]) / 3 for i in range(2)]
            r2 = [(4 * d2[i] - d4[i]) / 3 for i in range(2)]
            return tuple((16 * r1[i] - r2[i]) / 15 for i in range(2))
        if side is None:
            side = 1.0 if th >= near else -1.0
        p0 = self.PB(th)
        hs = [k / 2 ** i for i in range(5)]
        T = []
        for hh in hs:
            q = self.PB(th + side * hh)
            T.append([((q[0] - p0[0]) / (side * hh), (q[1] - p0[1]) / (side * hh))])
        for j in range(1, 5):
            for i in range(len(hs) - j):
                a, b = T[i][j - 1], T[i + 1][j - 1]
                T[i].append(tuple((2 ** j * b[m] - a[m]) / (2 ** j - 1) for m in range(2)))
        return T[0][4]

    def phiB(self, th, side=None):
        vc = self.tangentB(th, side=side)
        vg = to_ground(vc, th)
        return math.atan2(vg[1], vg[0])

    def rollerB(self, th, dl=2e-3):
        def X(dd):
            c1, c2 = self.PB(th - dd), self.PB(th + dd)
            mx, my = (c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2
            dx, dy = c2[0] - c1[0], c2[1] - c1[1]
            half = math.hypot(dx, dy) / 2
            hgt = math.sqrt(self.Rr ** 2 - half ** 2)
            ux, uy = -dy / (2 * half), dx / (2 * half)
            p1 = (mx + hgt * ux, my + hgt * uy)
            p2 = (mx - hgt * ux, my - hgt * uy)
            return p1 if math.hypot(*p1) < math.hypot(*p2) else p2
        x1, x2, x4 = X(dl), X(2 * dl), X(4 * dl)
        r1 = [(4 * x1[i] - x2[i]) / 3 for i in range(2)]
        r2 = [(4 * x2[i] - x4[i]) / 3 for i in range(2)]
        return tuple((16 * r1[i] - r2[i]) / 15 for i in range(2))

    def flatB(self, th, dl=2e-3):
        def X(dd):
            (n1, p1), (n2, p2) = self.faceB(th - dd), self.faceB(th + dd)
            det = n1[0] * n2[1] - n1[1] * n2[0]
            return ((p1 * n2[1] - p2 * n1[1]) / det, (n1[0] * p2 - n2[0] * p1) / det)
        x1, x2, x4 = X(dl), X(2 * dl), X(4 * dl)
        r1 = [(4 * x1[i] - x2[i]) / 3 for i in range(2)]
        r2 = [(4 * x2[i] - x4[i]) / 3 for i in range(2)]
        return tuple((16 * r1[i] - r2[i]) / 15 for i in range(2))

    def profileB(self, th):
        if self.kind == "roller":
            return self.rollerB(th)
        if self.kind == "flat-face":
            return self.flatB(th)
        return self.PB(th)

    def sigmaB(self, th, k=3e-3):
        if self.kind == "flat-face":
            t = (math.cos(th), -math.sin(th))
        else:
            v = self.tangentB(th)
            nv = math.hypot(*v)
            t = (v[0] / nv, v[1] / nv)
        def D(kk):
            a, b = self.profileB(th - kk), self.profileB(th + kk)
            return ((b[0] - a[0]) * t[0] + (b[1] - a[1]) * t[1]) / (2 * kk)
        return (4 * D(k) - D(2 * k)) / 3

    # ------------------------------------------------------------- strokes, peaks, intervals
    def strokes(self):
        return [sg for sg in self.p.segs if sg[0] in ("rise", "return")]

    def pieces(self):
        br = self.p.smooth_breaks
        return [(br[i], br[i + 1]) for i in range(len(br) - 1)]

    def peak_A(self, a, b, n=400):
        cands = [(abs(self.A(a, "after")["phi"]), a, self.A(a, "after")["phi"]),
                 (abs(self.A(b, "before")["phi"]), b, self.A(b, "before")["phi"])]
        br = [x for x in self.p.smooth_breaks if a < x < b]
        for x in br:
            for sd in ("before", "after"):
                ph = self.A(x, sd)["phi"]
                cands.append((abs(ph), x, ph))
        edges = [a] + br + [b]
        for i in range(len(edges) - 1):
            lo, hi = edges[i], edges[i + 1]
            grid = [lo + (hi - lo) * (j + 0.5) / n for j in range(n)]
            vals = [self.A(t)["dphi"] for t in grid]
            for j in range(n - 1):
                if vals[j] == 0.0 or vals[j] * vals[j + 1] < 0:
                    x0, x1 = grid[j], grid[j + 1]
                    f0 = vals[j]
                    for _ in range(80):
                        xm = 0.5 * (x0 + x1)
                        fm = self.A(xm)["dphi"]
                        if f0 * fm <= 0:
                            x1 = xm
                        else:
                            x0, f0 = xm, fm
                    xm = 0.5 * (x0 + x1)
                    ph = self.A(xm)["phi"]
                    cands.append((abs(ph), xm, ph))
        return max(cands, key=lambda c: (round(c[0], 13), -c[1]))

    def peak_B(self, a, b, n=600):
        grid = [a + (b - a) * j / n for j in range(n + 1)]
        vals = [abs(self.phiB(a, side=1.0))] + [abs(self.phiB(t)) for t in grid[1:-1]] + \
            [abs(self.phiB(b, side=-1.0))]
        j = max(range(n + 1), key=lambda i: vals[i])
        if j == 0 or j == n:
            # largest at a stroke end: the one-sided tangent there
            ph = self.phiB(a, side=1.0) if j == 0 else self.phiB(b, side=-1.0)
            return abs(ph), grid[j], ph, True
        x0, x3 = grid[j - 1], grid[j + 1]
        gr = (math.sqrt(5) - 1) / 2
        x1, x2 = x3 - gr * (x3 - x0), x0 + gr * (x3 - x0)
        f1, f2 = abs(self.phiB(x1)), abs(self.phiB(x2))
        for _ in range(70):
            if f1 > f2:
                x3, x2, f2 = x2, x1, f1
                x1 = x3 - gr * (x3 - x0)
                f1 = abs(self.phiB(x1))
            else:
                x0, x1, f1 = x1, x2, f2
                x2 = x0 + gr * (x3 - x0)
                f2 = abs(self.phiB(x2))
        xm = 0.5 * (x0 + x3)
        ph = self.phiB(xm)
        return abs(ph), xm, ph, False

    def turnback_A(self, n=2000):
        """Intervals where sigma < 0, and the least sigma with its angle (one-sided values at breaks)."""
        tol = 1e-9 * self.L
        least = (float("inf"), None)
        marks = []                       # (angle, sigma) samples in order, including one-sided at breaks
        for lo, hi in self.pieces():
            seq = [(lo, self.A(lo, "after")["sigma"])]
            for j in range(1, n):
                t = lo + (hi - lo) * j / n
                seq.append((t, self.A(t)["sigma"]))
            seq.append((hi, self.A(hi, "before")["sigma"]))
            for t, sgm in seq:
                if sgm < least[0]:
                    least = (sgm, t)
                    at = refine_min(lambda x: self.A(x)["sigma"], max(lo, t - (hi - lo) / n), min(hi, t + (hi - lo) / n))
                    if at is not None and self.A(at)["sigma"] < sgm:
                        least = (self.A(at)["sigma"], at)
            marks.append(seq)
        intervals = []
        for seq in marks:
            inside = None
            for j, (t, sgm) in enumerate(seq):
                neg = sgm < -tol
                if neg and inside is None:
                    if j == 0:
                        inside = t
                    else:
                        inside = self._root(seq[j - 1][0], t)
                if not neg and inside is not None:
                    intervals.append([inside, self._root(seq[j - 1][0], t)])
                    inside = None
            if inside is not None:
                intervals.append([inside, seq[-1][0]])
        merged = []
        for iv in intervals:
            if merged and abs(merged[-1][1] - iv[0]) < 1e-12:
                merged[-1][1] = iv[1]
            else:
                merged.append(iv)
        if len(merged) > 1 and abs(merged[-1][1] - TAU) < 1e-12 and merged[0][0] == 0.0:
            merged[0][0] = merged[-1][0] - TAU
            merged.pop()
        return merged, least

    def _root(self, x0, x1):
        f0 = self.A(x0)["sigma"] if x0 not in self.p.smooth_breaks else self.A(x0, "after")["sigma"]
        for _ in range(80):
            xm = 0.5 * (x0 + x1)
            fm = self.A(xm)["sigma"]
            if (f0 < 0) == (fm < 0):
                x0, f0 = xm, fm
            else:
                x1 = xm
        return 0.5 * (x0 + x1)

    def flat_extremes_A(self):
        """Largest contact offset to the right and to the left (A: roots of s'' = 0 and stroke ends)."""
        best_r, best_l = (0.0, 0.0), (0.0, 0.0)
        for kind, a, b, law in self.strokes():
            n = 400
            grid = [a + (b - a) * (j + 0.5) / n for j in range(n)]
            cands = [(self.A(a, "after")["s1"], a), (self.A(b, "before")["s1"], b)]
            vals = [self.A(t)["s2"] for t in grid]
            for j in range(n - 1):
                if vals[j] * vals[j + 1] < 0:
                    x0, x1, f0 = grid[j], grid[j + 1], vals[j]
                    for _ in range(80):
                        xm = 0.5 * (x0 + x1)
                        fm = self.A(xm)["s2"]
                        if f0 * fm <= 0:
                            x1 = xm
                        else:
                            x0, f0 = xm, fm
                    xm = 0.5 * (x0 + x1)
                    cands.append((self.A(xm)["s1"], xm))
            for c in self.p.smooth_breaks:
                if a < c < b:
                    cands.append((self.A(c, "after")["s1"], c))
            for v, t in cands:
                if v - self.e > best_r[0]:
                    best_r = (v - self.e, t)
                if v - self.e < best_l[0]:
                    best_l = (v - self.e, t)
        return best_r, best_l

    def flat_extremes_B(self, n=3000):
        r, l = 0.0, 0.0
        for kind, a, b, law in self.strokes():
            lo, hi = a + 0.03, b - 0.03
            for j in range(n + 1):
                t = lo + (hi - lo) * j / n
                x = to_ground(self.flatB(t), t)[0] - self.e
                r, l = max(r, x), min(l, x)
        return r, l

    def least_s_plus_s2(self):
        least = (float("inf"), None)
        def value(t, sd="after"):
            q = self.A(t, sd)
            return q["s"] + q["s2"]
        for lo, hi in self.pieces():
            for j in range(0, 2001):
                t = lo + (hi - lo) * j / 2000
                sd = "after" if j == 0 else ("before" if j == 2000 else "after")
                v = value(t, sd)
                if v < least[0]:
                    least = (v, t)
                    at = refine_min(value, max(lo, t - (hi - lo) / 2000), min(hi, t + (hi - lo) / 2000))
                    if at is not None and value(at) < v:
                        least = (value(at), at)
        return least

    # ------------------------------------------------------------- method B2: drop test on the A cam
    def polygon(self, n=14400):
        pts = []
        angles = sorted(set([TAU * j / n for j in range(n)] + [x for x in self.p.smooth_breaks if x < TAU]))
        for t in angles:
            pts.append(self.A(t, "after")["profile_c"])
            if t in self.p.smooth_breaks and t > 0:
                pts.append(self.A(t, "before")["profile_c"])
        return pts

    def drop(self, poly, th):
        """Height of the follower's trace point above O when it is lowered onto the polygon at cam angle th."""
        c, sn = math.cos(th), math.sin(th)
        P = [(x * c - y * sn, x * sn + y * c) for x, y in poly]
        e = self.e
        if self.kind == "flat-face":
            return max(p[1] for p in P)
        if self.kind == "knife-edge":
            best = -1.0
            m = len(P)
            for i in range(m):
                (x1, y1), (x2, y2) = P[i], P[(i + 1) % m]
                if (x1 - e) * (x2 - e) <= 0 and x1 != x2:
                    y = y1 + (y2 - y1) * (e - x1) / (x2 - x1)
                    best = max(best, y)
            return best
        R = self.Rr
        best = -1.0
        m = len(P)
        for i in range(m):
            x1, y1 = P[i]
            if abs(x1 - e) < R:
                best = max(best, y1 + math.sqrt(R * R - (x1 - e) ** 2))
            x2, y2 = P[(i + 1) % m]
            if min(x1, x2) > e + R or max(x1, x2) < e - R:
                continue
            dx, dy = x2 - x1, y2 - y1
            ln = math.hypot(dx, dy)
            if ln == 0:
                continue
            mx, my = -dy / ln, dx / ln
            if my <= 0:
                mx, my = -mx, -my
            if my < 1e-12:
                continue
            y = (R + x1 * mx + y1 * my - e * mx) / my
            fx, fy = e - R * mx, y - R * my
            tpar = ((fx - x1) * dx + (fy - y1) * dy) / ln ** 2
            if 0.0 <= tpar <= 1.0:
                best = max(best, y)
        return best

    def trace_height(self, th, side="after"):
        return self.d + self.p.sA(th, side)[0]


# ---------------------------------------------------------------------------------------------------- printing
def two_method_checks(cam, n=48, drop_n=24, poly_n=14400):
    """A against B1 at n interior angles; B2 drop test at drop_n angles. Records the worst disagreements."""
    L = cam.L
    margin = 0.03
    for j in range(n):
        th = (j + 0.37) * TAU / n
        if min(abs(th - x) for x in cam.p.smooth_breaks + [0.0]) < margin:
            continue
        a = cam.A(th)
        pb = cam.PB(th)
        note("pitch point in the cam frame (A vs B1 trace point turned back)", math.dist(a["pitch_c"], pb) / L)
        if cam.kind != "flat-face":
            note("pressure angle, rad (A atan2 vs B1 numeric tangent)", abs(a["phi"] - cam.phiB(th)))
        q = cam.profileB(th)
        lab = {"roller": "roller profile point (A normal offset vs B1 neighbouring circles)",
               "flat-face": "flat-face profile point (A (s', Rb + s) vs B1 neighbouring face lines)",
               "knife-edge": "knife-edge profile point (A vs B1)"}[cam.kind]
        note(lab, math.dist(a["profile_c"], q) / L)
        note("travel rate sigma along the cam (A closed form vs B1 difference of B1 points)",
             abs(a["sigma"] - cam.sigmaB(th)) / L)
    poly = cam.polygon(poly_n)
    worst = 0.0
    for j in range(drop_n):
        th = (j + 0.3713) * TAU / drop_n
        worst = max(worst, abs(cam.drop(poly, th) - cam.trace_height(th)))
    note("program recovered from the finished cam (A height vs B2 drop test), " + cam.kind, worst / L)
    return worst


def station_table(cam, step=30, extra=()):
    rows = []
    angs = [k * step for k in range(int(360 / step))] + list(extra)
    for dgr in angs:
        th = dgr * DEG
        a = cam.A(th)
        rows.append((dgr, a))
    return rows


def print_roller_table(cam, step=30, extra=()):
    print("    cam deg  s mm                 s' mm/rad            trace point from O mm   pressure angle deg     "
          "profile point in the cam frame (x, y) mm and its distance from O")
    for dgr, a in station_table(cam, step, extra):
        r = math.hypot(*a["T"])
        pc = a["profile_c"]
        print("    %6.1f  %-20s %-20s %-23s %-22s (%s, %s) %s" % (
            dgr, g(mm(a["s"])), g(mm(a["s1"])), g(mm(r)), g(a["phi"] / DEG), g(mm(pc[0])), g(mm(pc[1])),
            g(mm(math.hypot(*pc)))))


def print_flat_table(cam, step=30, extra=()):
    print("    cam deg  s mm                 contact offset s' - e mm   profile radius Rb + s + s'' mm   "
          "contact point in the cam frame (x, y) mm and its distance from O")
    for dgr, a in station_table(cam, step, extra):
        pc = a["profile_c"]
        print("    %6.1f  %-20s %-26s %-32s (%s, %s) %s" % (
            dgr, g(mm(a["s"])), g(mm(a["offset"])), g(mm(a["rho"])), g(mm(pc[0])), g(mm(pc[1])),
            g(mm(math.hypot(*pc)))))


def print_peaks(cam):
    for kind, a, b, law in cam.strokes():
        pa = cam.peak_A(a, b)
        pb = cam.peak_B(a, b)
        note("largest pressure angle on a stroke, rad (A roots of dphi = 0 vs B1 golden search)", abs(pa[0] - pb[0]))
        if not pb[3]:
            note("cam angle of the largest pressure angle, rad (A vs B1)", abs(pa[1] - pb[1]))
        print("    largest pressure angle on the %-6s %s deg at cam angle %s deg (signed %s deg)" % (
            kind, g(pa[0] / DEG), g(pa[1] / DEG), g(pa[2] / DEG)))


def print_turnback(cam):
    iv, least = cam.turnback_A()
    print("    least travel rate along the cam %s mm/rad at %s deg" % (g(mm(least[0])), g(least[1] / DEG)))
    if iv:
        txt = "; ".join("%s to %s deg" % (g(a / DEG), g(b / DEG)) for a, b in iv)
        print("    the cam turns back on itself: %s" % txt)
        # B1 agrees on the sign well inside each interval
        for a, b in iv:
            mid = 0.5 * (a + b)
            if min(abs(mid - x) for x in cam.p.smooth_breaks) > 0.03:
                assert cam.sigmaB(mid) < 0
    else:
        tol = 1e-9 * cam.L
        if least[0] <= tol:
            print("    the cam comes to a sharp point (travel rate zero) at %s deg and nowhere turns back" %
                  g(least[1] / DEG))
        else:
            print("    the cam nowhere turns back on itself")
    return iv, least


def hold_off(cam, angles_deg, poly_n=14400):
    """How far a roller or flat face is held above its intended place: the highest push of any point of the cam,
    found by a scan and a golden-section refinement about each nearly highest sample."""
    step = TAU / poly_n
    pts = [cam.A(step * j, "after")["profile_c"] for j in range(poly_n)]
    out = []
    for dgr in angles_deg:
        th = dgr * DEG
        c, sn = math.cos(th), math.sin(th)

        def push(p):
            x, y = p[0] * c - p[1] * sn, p[0] * sn + p[1] * c
            if cam.kind == "flat-face":
                return y
            w = cam.Rr ** 2 - (x - cam.e) ** 2
            return y + math.sqrt(w) if w >= 0 else -1.0

        high = [push(p) for p in pts]
        best = max(high)
        for j, v in enumerate(high):
            if v < best - 1e-6 or v < high[j - 1] or v < high[(j + 1) % poly_n]:
                continue
            lo, hi, gr = step * (j - 1), step * (j + 1), 0.5 * (math.sqrt(5.0) - 1.0)
            for _ in range(70):
                a, b = hi - gr * (hi - lo), lo + gr * (hi - lo)
                if push(cam.A(a % TAU)["profile_c"]) < push(cam.A(b % TAU)["profile_c"]):
                    lo = a
                else:
                    hi = b
            best = max(best, push(cam.A((0.5 * (lo + hi)) % TAU)["profile_c"]))
        out.append((dgr, best - cam.trace_height(th)))
    return out


def judge(label, expected, atol, slips, rtol=0.01):
    band = atol + rtol * abs(expected)
    bad = [name for name, v in slips if abs(v - expected) <= band]
    print("    %-44s %s (accept +/- %s); slips rejected: %s" % (label, g(expected), g(band),
                                                               "all" if not bad else "NOT " + ", ".join(bad)))
    return not bad


def judge_point(label, expected_c, h, slips):
    """Construction marking (CG3 proposal): distance from O within 3 percent of the lift, direction within 2 deg."""
    r0 = math.hypot(*expected_c)
    a0 = math.atan2(expected_c[0], expected_c[1])
    def ok(p):
        r = math.hypot(*p)
        a = math.atan2(p[0], p[1])
        da = abs((a - a0 + PI) % TAU - PI)
        return abs(r - r0) <= 0.03 * h and da <= 2 * DEG
    assert ok(expected_c)
    bad = [name for name, p in slips if ok(p)]
    print("    %-44s (%s, %s) mm, %s mm from O, %s deg clockwise from the start line; slips rejected: %s" % (
        label, g(mm(expected_c[0])), g(mm(expected_c[1])), g(mm(r0)), g((a0 / DEG) % 360),
        "all" if not bad else "NOT " + ", ".join(bad)))
    return not bad


SEP = "=" * 100


# ---------------------------------------------------------------------------------------------------- blocks
def chapter_program():
    return Program(20, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic")


def block_starter():
    print(SEP)
    print("1. Starter hand-check (C03-F0) and the frame")
    p = chapter_program()
    k = Cam(p, "knife-edge", 30.0)
    lo, hi = k.A(300 * DEG), k.A(150 * DEG)
    print("  in-line knife edge, base 30 mm, chapter program: distance of the profile from O on the low dwell "
          "(300 deg) %s mm; on the high dwell (150 deg) %s mm" % (g(mm(math.hypot(*lo["profile_c"]))),
                                                                  g(mm(math.hypot(*hi["profile_c"])))))
    print("  starter: 30 mm (correct on the low dwell only; on the high dwell it is base + lift)")
    r = Cam(p, "roller", 30.0, 10.0, 5.0)
    print("  roller line 5 mm right: prime %s mm, trace point starts %s mm above O (sqrt(Rp^2 - e^2))" % (
        g(mm(r.rp)), g(mm(r.d))))
    a = r.A(40 * DEG)
    back = to_ground(a["pitch_c"], 40 * DEG)
    print("  inversion: the cam-frame point turned forward through the cam angle is the ground point again: "
          "difference %s m" % g(math.dist(back, a["T"])))


def block_preset():
    print(SEP)
    print("2. The preset: the chapter cam (base 30, roller 10, lift 20 mm; rise 120, dwell 60, return 90, dwell 90; "
          "SHM both), in line")
    p = chapter_program()
    cam = Cam(p, "roller", 30, 10, 0)
    two_method_checks(cam)
    print("  [C03-P001] roller in line: prime %s mm, start height %s mm" % (g(mm(cam.rp)), g(mm(cam.d))))
    print_roller_table(cam, extra=(52.5, 225.0))
    print_peaks(cam)
    a = cam.A(30 * DEG)
    print("    at 30 deg the cam is %s mm inside the trace point along the radius; moving the trace point straight "
          "in by the roller radius would give %s mm from O instead of %s mm" % (
              g(mm(math.hypot(*a["T"]) - math.hypot(*a["profile_c"]))), g(mm(math.hypot(*a["T"]) - cam.Rr)),
              g(mm(math.hypot(*a["profile_c"])))))
    print_turnback(cam)
    k = Cam(p, "knife-edge", 30, 0, 0)
    two_method_checks(k)
    print("  knife edge in line, base 30 mm, same program (profile = pitch curve):")
    print_peaks(k)
    print("  same program, prime 40 mm: the knife edge on a base of 40 mm and the roller (30 + 10) share one pitch "
          "curve: largest difference %s m" % g(max(math.dist(Cam(p, "knife-edge", 40).A(t * DEG)["pitch_c"],
                                                         cam.A(t * DEG)["pitch_c"]) for t in range(0, 360, 5))))
    print("  [C03-P002] flat face, base 30 mm:")
    f = Cam(p, "flat-face", 30)
    two_method_checks(f)
    print_flat_table(f)
    (rr, ra), (ll, la) = f.flat_extremes_A()
    rb, lb = f.flat_extremes_B()
    note("flat-face largest contact offsets (A roots of s'' = 0 vs B1 grid of face-line intersections)",
         max(abs(rr - rb), abs(ll - lb)) / f.L)
    print("    contact goes %s mm to the right (at %s deg) and %s mm to the left (at %s deg); least face width %s mm" % (
        g(mm(rr)), g(ra / DEG), g(mm(-ll)), g(la / DEG), g(mm(rr - ll))))
    lq = f.least_s_plus_s2()
    print("    least s + s'' = %s mm at %s deg, so the least profile radius is %s mm and the base must exceed %s mm" % (
        g(mm(lq[0])), g(lq[1] / DEG), g(mm(f.Rb + lq[0])), g(mm(-lq[0]))))
    print_turnback(f)
    print("  flat face with an offset of 7 mm: same cam (largest difference of the profile %s m); contact offsets "
          "from the stem shift by -7 mm, the face width is unchanged" % g(
              max(math.dist(Cam(p, "flat-face", 30, 0, 7).A(t * DEG)["profile_c"], f.A(t * DEG)["profile_c"])
                  for t in range(0, 360, 5))))
    f7 = Cam(p, "flat-face", 30, 0, 7)
    (r7, _), (l7, _) = f7.flat_extremes_A()
    print("    offset 7 mm: %s mm right of the stem, %s mm left; width %s mm" % (g(mm(r7)), g(mm(-l7)),
                                                                              g(mm(r7 - l7))))
    # sampling bound of the drawing
    worst = 0.0
    for dgr in range(360):
        a0, a1 = cam.A(dgr * DEG)["profile_c"], cam.A((dgr + 1) * DEG, "before")["profile_c"]
        for j in range(1, 50):
            t = (dgr + j / 50.0) * DEG
            q = cam.A(t)["profile_c"]
            dx, dy = a1[0] - a0[0], a1[1] - a0[1]
            dist = abs((q[0] - a0[0]) * dy - (q[1] - a0[1]) * dx) / math.hypot(dx, dy)
            worst = max(worst, dist)
    print("  drawing: largest gap between the roller cam and straight lines through its 1-degree points, "
          "50 checks inside each degree: %s mm" % g(mm(worst)))


def block_offsets():
    print(SEP)
    print("3. Activity 3 and C03-P005: the follower line moved (cam counter-clockwise; e > 0 is to the right of O)")
    p = chapter_program()
    for e in (-10, -5, 0, 5, 10):
        cam = Cam(p, "roller", 30, 10, e)
        if e == 10:
            two_method_checks(cam)
        pk = [cam.peak_A(a, b) for kind, a, b, law in cam.strokes()]
        for kind, a, b, law in cam.strokes():
            pb = cam.peak_B(a, b)
            pa = cam.peak_A(a, b)
            note("largest pressure angle on a stroke, rad (A roots of dphi = 0 vs B1 golden search)", abs(pa[0] - pb[0]))
        lo = cam.A(300 * DEG)["phi"]
        hi = cam.A(150 * DEG)["phi"]
        print("  e = %+3d mm: start height %s mm; largest on the rise %s deg at %s deg; on the return %s deg at %s deg;"
              " low dwell %s deg, high dwell %s deg" % (
                  e, g(mm(cam.d)), g(pk[0][0] / DEG), g(pk[0][1] / DEG), g(pk[1][0] / DEG), g(pk[1][1] / DEG),
                  g(lo / DEG), g(hi / DEG)))
    cam = Cam(p, "roller", 30, 10, 5)
    print("  [C03-P005] roller 5 mm right of O, construction table:")
    print_roller_table(cam)
    print_peaks(cam)
    a = cam.A(60 * DEG)
    tp = to_cam((cam.e, 0.0), 60 * DEG)
    print("    at 60 deg: tangent point on the offset circle (cam frame) (%s, %s) mm; the follower line meets the prime "
          "circle %s mm along it; step off s = %s mm to %s mm along it" % (
              g(mm(tp[0])), g(mm(tp[1])), g(mm(cam.d)), g(mm(a["s"])), g(mm(cam.d + a["s"]))))
    print_turnback(cam)


def block_cases():
    print(SEP)
    print("4. Solved problems C03-P003, C03-P004, C03-P006 to C03-P008")
    p3 = Program(30, 150, 30, 120, 60, "uniform-acceleration", "simple-harmonic")
    c3 = Cam(p3, "roller", 25, 8, 8)
    two_method_checks(c3)
    print("  [C03-P003] (plan P1) %s; roller base 25, roller 8, line 8 mm right: prime %s mm, start height %s mm" % (
        p3.desc, g(mm(c3.rp)), g(mm(c3.d))))
    print_roller_table(c3)
    print_peaks(c3)
    print_turnback(c3)
    p4 = Program(25, 90, 90, 120, 60, "uniform-velocity", "simple-harmonic")
    c4 = Cam(p4, "knife-edge", 20)
    two_method_checks(c4)
    print("  [C03-P004] (plan P2) %s; knife edge in line, base 20 mm" % p4.desc)
    print_roller_table(c4)
    for dgr in (0.0, 90.0):
        b, a = c4.A(dgr * DEG, "before"), c4.A(dgr * DEG, "after")
        print("    at %s deg the pressure angle jumps from %s to %s deg (the velocity steps there)" % (
            g(dgr), g(b["phi"] / DEG), g(a["phi"] / DEG)))
    print_peaks(c4)
    p6 = Program(16, 100, 50, 110, 100, "cycloidal", "simple-harmonic")
    c6 = Cam(p6, "flat-face", 35)
    two_method_checks(c6)
    print("  [C03-P006] %s; flat face, base 35 mm" % p6.desc)
    print_flat_table(c6)
    (rr, ra), (ll, la) = c6.flat_extremes_A()
    rb, lb = c6.flat_extremes_B()
    note("flat-face largest contact offsets (A roots of s'' = 0 vs B1 grid of face-line intersections)",
         max(abs(rr - rb), abs(ll - lb)) / c6.L)
    print("    contact %s mm right at %s deg, %s mm left at %s deg; least face width %s mm" % (
        g(mm(rr)), g(ra / DEG), g(mm(-ll)), g(la / DEG), g(mm(rr - ll))))
    lq = c6.least_s_plus_s2()
    print("    least s + s'' = %s mm at %s deg; least profile radius %s mm" % (g(mm(lq[0])), g(lq[1] / DEG),
                                                                            g(mm(c6.Rb + lq[0]))))
    print_turnback(c6)
    p7 = Program(25, 90, 30, 90, 150, "simple-harmonic", "simple-harmonic")
    c7 = Cam(p7, "flat-face", 20)
    print("  [C03-P007] %s; flat face, base 20 mm" % p7.desc)
    print_flat_table(c7, extra=(75.0, 80.0, 85.0, 125.0, 135.0))
    lq = c7.least_s_plus_s2()
    print("    least s + s'' = %s mm at %s deg; the base must exceed %s mm" % (g(mm(lq[0])), g(lq[1] / DEG),
                                                                           g(mm(-lq[0]))))
    iv, _ = print_turnback(c7)
    ho = hold_off(c7, (80, 85, 90, 105, 120, 125, 130))
    print("    drop test on the drawn curve: face held off the program by " +
          ", ".join("%s mm at %d deg" % (g(mm(x)), d) for d, x in ho))
    c7b = Cam(p7, "flat-face", 26)
    w = two_method_checks(c7b)
    print("    with base 26 mm the cam can be followed (drop test recovers the program to %s m)" % g(w))
    print_turnback(c7b)
    p8 = Program(12, 60, 60, 120, 120, "uniform-acceleration", "simple-harmonic")
    c8 = Cam(p8, "flat-face", 25)
    print("  [C03-P008] %s; flat face, base 25 mm" % p8.desc)
    print_flat_table(c8, step=15, extra=())
    for dgr in (30.0, 60.0):
        b, a = c8.A(dgr * DEG, "before"), c8.A(dgr * DEG, "after")
        print("    at %s deg Rb + s + s'' jumps from %s to %s mm" % (g(dgr), g(mm(b["rho"])), g(mm(a["rho"]))))
    lq = c8.least_s_plus_s2()
    print("    least s + s'' = %s mm at %s deg; the base must exceed %s mm" % (g(mm(lq[0])), g(lq[1] / DEG),
                                                                           g(mm(-lq[0]))))
    print_turnback(c8)
    ho = hold_off(c8, (35, 45, 55))
    print("    drop test on the drawn curve: face held off the program by " +
          ", ".join("%s mm at %d deg" % (g(mm(x)), d) for d, x in ho))


def block_states():
    print(SEP)
    print("5. Activity 2 More and the named states: the chapter cam with a smaller base circle")
    p = chapter_program()
    for rb in (30.0, 20.0, 15.0):
        f = Cam(p, "flat-face", rb)
        lq = f.least_s_plus_s2()
        print("  flat face, base %s mm: least Rb + s + s'' = %s mm at %s deg" % (g(rb), g(mm(f.Rb + lq[0])),
                                                                                 g(lq[1] / DEG)))
        print_turnback(f)
        if rb == 15.0:
            ho = hold_off(f, (180, 185, 190, 195, 200))
            print("    drop test on the drawn curve: held off by " +
                  ", ".join("%s mm at %d deg" % (g(mm(x)), d) for d, x in ho))
    for rb in (19.999, 20.001):
        f = Cam(p, "flat-face", rb)
        iv, least = f.turnback_A()
        print("  flat face, base %s mm: least travel rate %s mm/rad; turns back: %s" % (
            g(rb), g(mm(least[0])), "yes" if iv else "no"))
    pr = Program(20, 120, 60, 30, 150, "simple-harmonic", "simple-harmonic")
    for rr in (10.0, 8.0):
        cam = Cam(pr, "roller", 30, rr, 0)
        print("  roller %s mm, base 30, in line, %s:" % (g(rr), pr.desc))
        iv, least = print_turnback(cam)
    cam = Cam(pr, "roller", 30, 10, 0)
    ho = hold_off(cam, (180, 182, 185, 190))
    print("    drop test of the 10 mm roller on the drawn curve: held off by " +
          ", ".join("%s mm at %d deg" % (g(mm(x)), d) for d, x in ho))
    brief = Program(20, 120, 60, 60, 120, "simple-harmonic", "simple-harmonic")
    fb = Cam(brief, "flat-face", 30)
    ho = hold_off(fb, (216,))
    print("  check against the chapter's C05-W2 (brief cam, flat face, base 30): held off %s mm at 216 deg" %
          g(mm(ho[0][1])))
    print_turnback(fb)


def block_items():
    print(SEP)
    print("6. Assessment items C03-P101 to C03-P108 (rule |x - e| <= atol + rtol |e|, rtol 0.01; construction: "
          "3 percent of the lift in distance and 2 deg in direction)")
    ok = True
    p = Program(24, 120, 60, 120, 60, "simple-harmonic", "simple-harmonic")
    cam = Cam(p, "roller", 25, 10, 0)
    two_method_checks(cam)
    print("  C03-P101 %s; roller base 25, roller 10, in line (prime 35 mm); missing stations 60, 210, 270 deg" % p.desc)
    for dgr in (60, 210, 270):
        a = cam.A(dgr * DEG)
        P0 = a["pitch_c"]
        r = math.hypot(*P0)
        wrongway = (-P0[0], P0[1])
        base = (P0[0] * (r - cam.Rr) / r, P0[1] * (r - cam.Rr) / r)
        nxt = cam.A((dgr + 30) * DEG)["pitch_c"]
        ok &= judge_point("station %d deg" % dgr, P0, p.h,
                          [("stepped anticlockwise", wrongway), ("from the base circle", base),
                           ("next station's displacement", (P0[0] / r * math.hypot(*nxt), P0[1] / r * math.hypot(*nxt)))])
    p2 = chapter_program()
    cam = Cam(p2, "roller", 30, 10, 8)
    a = cam.A(60 * DEG)
    hgt, dist = cam.d + a["s"], math.hypot(cam.e, cam.d + a["s"])
    print("  C03-P102 chapter program, roller base 30, roller 10, line 8 mm right; at 60 deg:")
    ok &= judge("height of the roller centre above O mm", mm(hgt), 0.02, [("Rp + s, offset ignored", 50.0)])
    ok &= judge("its distance from O mm", mm(dist), 0.02, [("sqrt(e^2 + (Rp + s)^2)", math.hypot(8, 50))])
    p3 = Program(18, 90, 60, 90, 120, "simple-harmonic", "simple-harmonic")
    cam = Cam(p3, "roller", 25, 12, 0)
    a = cam.A(45 * DEG)
    r_true = math.hypot(*a["profile_c"])
    r_radial = math.hypot(*a["T"]) - cam.Rr
    print("  C03-P103 %s; roller base 25, roller 12, in line; the four curves at 45 deg, distance from O:" % p3.desc)
    print("    A pitch curve %s mm; B curve touching every roller circle %s mm; C pitch curve moved in 12 mm along each "
          "radius %s mm; D base circle %s mm" % (g(mm(math.hypot(*a["T"]))), g(mm(r_true)), g(mm(r_radial)),
                                                g(mm(cam.Rb))))
    gap = max(abs(math.hypot(*cam.A(t * DEG)["profile_c"]) - (math.hypot(*cam.A(t * DEG)["T"]) - cam.Rr))
              for t in range(0, 360))
    print("    B and C differ by up to %s mm over the turn (they meet on the dwells)" % g(mm(gap)))
    p4 = Program(18, 90, 60, 120, 90, "simple-harmonic", "simple-harmonic")
    cam = Cam(p4, "roller", 28, 12, 0)
    two_method_checks(cam)
    a = cam.A(45 * DEG)
    r_true = math.hypot(*a["profile_c"])
    ang = math.degrees(math.atan2(a["contact_g"][0], a["contact_g"][1]))
    print("  C03-P104 %s; roller base 28, roller 12, in line; at 45 deg: s %s mm, s' %s mm/rad" % (
        p4.desc, g(mm(a["s"])), g(mm(a["s1"]))))
    ok &= judge("distance of the touching point from O mm", mm(r_true), 0.02,
                [("trace point minus roller radius", mm(math.hypot(*a["T"]) - cam.Rr)),
                 ("base + s", 28 + mm(a["s"]))])
    print("    the touching point is %s deg off the station line (it lies on the normal, not on the radius)" % g(ang))
    p5 = Program(15, 100, 40, 120, 100, "cycloidal", "simple-harmonic")
    cam = Cam(p5, "roller", 22, 8, 0)
    two_method_checks(cam)
    print("  C03-P105 %s; roller base 22, roller 8, in line (prime 30 mm)" % p5.desc)
    for dgr in (50, 25):
        a = cam.A(dgr * DEG)
        phi = a["phi"] / DEG
        ok &= judge("pressure angle at %d deg" % dgr, phi, 0.2,
                    [("base radius for Rp", math.degrees(math.atan(a["s1"] / (cam.Rb + a["s"])))),
                     ("s left out", math.degrees(math.atan(a["s1"] / cam.rp))),
                     ("beta in degrees", math.degrees(math.atan(a["s1"] * DEG / (cam.rp + a["s"]))))])
    print_peaks(cam)
    cam6 = Cam(p5, "roller", 22, 8, 6)
    two_method_checks(cam6)
    a6 = cam6.A(200 * DEG)
    a0 = cam.A(200 * DEG)
    print("  C03-P106 same program and cam, line 6 mm right; at 200 deg: s %s mm, s' %s mm/rad, d %s mm" % (
        g(mm(a6["s"])), g(mm(a6["s1"])), g(mm(cam6.d))))
    size = abs(a6["phi"]) / DEG
    ok &= judge("size of the pressure angle at 200 deg", size, 0.2,
                [("in line value", abs(a0["phi"]) / DEG),
                 ("s' + e", abs(math.degrees(math.atan2(a6["s1"] + cam6.e, cam6.d + a6["s"]))))])
    print("    (using Rp + s for d + s gives %s deg, inside the band: the answer rule accepts it)" % g(
        abs(math.degrees(math.atan2(a6["s1"] - cam6.e, cam6.rp + a6["s"])))))
    lo = abs(cam6.A(300 * DEG)["phi"]) / DEG
    ok &= judge("pressure angle on the low dwell", lo, 0.2, [("zero, as in line", 0.0),
                                                             ("atan(e / (Rp + h))", math.degrees(math.atan(6 / 45)))])
    print("    (atan(e / Rp) = %s deg is inside the band: the answer rule accepts it)" % g(math.degrees(math.atan(6 / 30))))
    print("    moving the line right raises the return value: in line %s deg, 6 mm right %s deg" % (
        g(abs(a0["phi"]) / DEG), g(size)))
    print_peaks(cam6)
    p7 = Program(22, 110, 50, 80, 120, "simple-harmonic", "cycloidal")
    c7 = Cam(p7, "flat-face", 55)
    two_method_checks(c7)
    (rr, ra), (ll, la) = c7.flat_extremes_A()
    print("  C03-P107 %s; flat face, base 55 mm" % p7.desc)
    ok &= judge("furthest right of the stem on the rise mm", mm(rr), 0.02, [("2h/beta (cycloidal factor)", 44 / (110 * DEG))])
    ok &= judge("furthest left on the return mm", mm(-ll), 0.02, [("SHM factor pi/2", 22 * PI / 2 / (80 * DEG))])
    ok &= judge("least face width mm", mm(rr - ll), 0.02, [("twice the larger side", 2 * mm(-ll)),
                                                           ("larger side only", mm(-ll))])
    print("    at %s deg and %s deg" % (g(ra / DEG), g(la / DEG)))
    lq = c7.least_s_plus_s2()
    print("    least Rb + s + s'' %s mm at %s deg" % (g(mm(c7.Rb + lq[0])), g(lq[1] / DEG)))
    print_turnback(c7)
    print("    with base 40 mm instead:")
    print_turnback(Cam(p7, "flat-face", 40))
    p8 = Program(18, 120, 30, 60, 150, "simple-harmonic", "simple-harmonic")
    c8 = Cam(p8, "flat-face", 25)
    a = c8.A(150 * DEG, "after")
    print("  C03-P108 %s; flat face, base 25 mm; just after 150 deg: s %s mm, s'' %s mm" % (
        p8.desc, g(mm(a["s"])), g(mm(a["s2"]))))
    ok &= judge("Rb + s + s'' just after the return starts mm", mm(a["rho"]), 0.02,
                [("s left out", 25 + mm(a["s2"])), ("sign of s'' lost", 25 + mm(a["s"]) - mm(a["s2"])),
                 ("value just before (dwell)", mm(c8.A(150 * DEG, "before")["rho"]))])
    print_turnback(c8)
    lq = c8.least_s_plus_s2()
    print("    least s + s'' %s mm at %s deg; the base must exceed %s mm" % (g(mm(lq[0])), g(lq[1] / DEG),
                                                                          g(mm(-lq[0]))))
    print("  every slip listed is outside its acceptance band: %s" % ("yes" if ok else "NO"))
    assert ok


def block_properties():
    print(SEP)
    print("7. Properties, seam and boundary")
    p = chapter_program()
    cam = Cam(p, "roller", 30, 10, 0)
    worst = 0.0
    for t in range(0, 360):
        a = cam.A(t * DEG)
        worst = max(worst, abs(math.dist(a["T"], a["contact_g"]) - cam.Rr))
    print("  roller: the cam is exactly one roller radius from the pitch curve at every degree: largest error %s m" %
          g(worst))
    a0, a2 = cam.A(0.0), cam.A(TAU, "before")
    print("  seam: at 0 and 360 deg the profile points (%s, %s) and (%s, %s) mm" % (
        g(mm(a0["profile_c"][0])), g(mm(a0["profile_c"][1])), g(mm(a2["profile_c"][0])), g(mm(a2["profile_c"][1]))))
    for e in (5, -5):
        c = Cam(p, "roller", 30, 10, e)
        v = c.A(300 * DEG)["phi"]
        print("  e = %+d mm: dwell pressure angle %s deg = atan(-e/d) = %s deg" % (e, g(v / DEG),
                                                                               g(math.degrees(math.atan(-c.e / c.d)))))
    for dgr in (0.0, 120.0, 180.0, 270.0):
        b = cam.A((dgr * DEG - 1e-9) % TAU)
        a = cam.A(dgr * DEG + 1e-9)
        bb, aa = cam.A(dgr * DEG, "before"), cam.A(dgr * DEG, "after")
        print("  join %5.1f deg, 1e-9 rad either side: pressure angle %s | %s deg; sigma before %s, after %s mm/rad" % (
            dgr, g(b["phi"] / DEG), g(a["phi"] / DEG), g(mm(bb["sigma"])), g(mm(aa["sigma"]))))
    f = Cam(p, "flat-face", 30)
    for dgr in (0.0, 120.0, 180.0, 270.0):
        bb, aa = f.A(dgr * DEG, "before"), f.A(dgr * DEG, "after")
        print("  flat face, join %5.1f deg: Rb + s + s'' before %s mm, after %s mm" % (dgr, g(mm(bb["rho"])),
                                                                                    g(mm(aa["rho"]))))


def validate(raw):
    keys = {"program", "follower", "baseRadius", "offset"}
    if raw.get("follower") == "roller":
        keys = keys | {"rollerRadius"}
    for k in keys:
        if k not in raw:
            return "missing-key"
    for k in raw:
        if k not in keys:
            return "unknown-key"
    if raw["follower"] not in ("knife-edge", "roller", "flat-face"):
        return "unknown-follower"
    for k in keys - {"program", "follower"}:
        v = raw[k]
        if not isinstance(v, float) or not math.isfinite(v):
            return "not-a-number"
    if not (0.005 <= raw["baseRadius"] <= 0.2):
        return "base-range"
    if raw["follower"] == "roller" and not (0.001 <= raw["rollerRadius"] <= 0.1):
        return "roller-range"
    if abs(raw["offset"]) > 0.1:
        return "offset-range"
    rp = raw["baseRadius"] + (raw["rollerRadius"] if raw["follower"] == "roller" else 0.0)
    if raw["follower"] != "flat-face" and abs(raw["offset"]) >= rp:
        return "offset-too-large"
    if raw["follower"] != "knife-edge" and "uniform-velocity" in raw["program"]:
        return "unsupported velocity-step-needs-knife-edge"
    return "valid"


def block_invalid():
    print(SEP)
    print("8. Invalid and boundary inputs (rules of SSOT 2.6 restated in validate())")
    shm = ("simple-harmonic", "simple-harmonic")
    uv = ("uniform-velocity", "simple-harmonic")
    base = {"program": shm, "follower": "roller", "baseRadius": 0.03, "rollerRadius": 0.01, "offset": 0.0}
    cases = [("preset", {}),
             ("knife edge with a roller radius", {"follower": "knife-edge"}),
             ("follower 'mushroom'", {"follower": "mushroom"}),
             ("base 4 mm", {"baseRadius": 0.004}), ("base 5 mm", {"baseRadius": 0.005}),
             ("base 201 mm", {"baseRadius": 0.201}),
             ("roller 0.5 mm", {"rollerRadius": 0.0005}), ("roller 1 mm", {"rollerRadius": 0.001}),
             ("offset 39.999 mm (prime 40)", {"offset": 0.039999}), ("offset 40 mm (prime 40)", {"offset": 0.04}),
             ("offset -40 mm", {"offset": -0.04}), ("offset NaN", {"offset": float("nan")}),
             ("roller with a uniform-velocity rise", {"program": uv})]
    for label, ch in cases:
        raw = dict(base)
        raw.update(ch)
        if raw["follower"] != "roller" and "rollerRadius" in raw and label != "knife edge with a roller radius":
            raw.pop("rollerRadius")
        print("  %-44s -> %s" % (label, validate(raw)))
    k = {"program": uv, "follower": "knife-edge", "baseRadius": 0.02, "offset": 0.0}
    print("  %-44s -> %s" % ("knife edge with a uniform-velocity rise", validate(k)))
    f = {"program": shm, "follower": "flat-face", "baseRadius": 0.03, "offset": 0.05}
    print("  %-44s -> %s" % ("flat face, offset 50 mm (larger than base)", validate(f)))
    f2 = dict(f)
    f2["program"] = uv
    print("  %-44s -> %s" % ("flat face with a uniform-velocity rise", validate(f2)))
    r2 = dict(base)
    r2.pop("rollerRadius")
    print("  %-44s -> %s" % ("roller without a roller radius", validate(r2)))
    print("  extremes:")
    pe = Program(100, 10, 0, 340, 10, "simple-harmonic", "cycloidal")
    ce = Cam(pe, "knife-edge", 5, 0, 4.9)
    pk = [ce.peak_A(a, b) for kind, a, b, law in ce.strokes()]
    print("    lift 100 mm, rise 10 SHM, return 340 CYC, knife edge base 5 mm, line 4.9 mm right: largest pressure "
          "angle rise %s deg, return %s deg (finite, below 90)" % (g(pk[0][0] / DEG), g(pk[1][0] / DEG)))
    ce2 = Cam(Program(1, 340, 10, 10, 0, "cycloidal", "polynomial-345"), "roller", 200, 100, 0)
    iv, least = ce2.turnback_A()
    print("    lift 1 mm, rise 340 CYC, return 10 P345, roller base 200, roller 100 mm: least travel rate %s mm/rad; "
          "turns back: %s" % (g(mm(least[0])), "yes" if iv else "no"))


CITED = []        # (line, expected printed token, our formatted value)


def cite(line, printed, ours):
    CITED.append((line, printed, ours))


def chapter_checks():
    p = chapter_program()
    cam = Cam(p, "roller", 30, 10, 0)
    k30 = Cam(p, "knife-edge", 30)
    cite(6, "30.000000", "%.6f" % mm(math.hypot(*k30.A(300 * DEG)["profile_c"])))
    cite(6, "50.000000", "%.6f" % mm(math.hypot(*k30.A(150 * DEG)["profile_c"])))
    cite(100, "40.0", "%.1f" % mm(cam.rp))
    cite(100, "40.0000", "%.4f" % mm(cam.d))
    for i, dgr in enumerate(range(0, 360, 30)):
        a = cam.A(dgr * DEG)
        ln = 102 + i
        cite(ln, None, ("%.4f" % mm(a["s"]), "%.4f" % mm(a["s1"]), "%.4f" % mm(math.hypot(*a["T"])),
                        "%.3f" % (a["phi"] / DEG)))
    pk = [cam.peak_A(a, b) for kind, a, b, law in cam.strokes()]
    cite(114, "17.024", "%.3f" % (pk[0][0] / DEG))
    cite(114, "52.31", "%.2f" % (pk[0][1] / DEG))
    cite(115, "22.208", "%.3f" % (pk[1][0] / DEG))
    cite(115, "230.77", "%.2f" % (pk[1][1] / DEG))
    for i, dgr in enumerate(range(0, 360, 30)):
        pc = cam.A(dgr * DEG)["profile_c"]
        cite(119 + i, None, ("%.3f" % mm(pc[0]), "%.3f" % mm(pc[1]), "%.3f" % mm(math.hypot(*pc))))
    f = Cam(p, "flat-face", 30)
    for i, dgr in enumerate(range(0, 360, 30)):
        a = f.A(dgr * DEG)
        cite(133 + i, None, ("%.4f" % mm(a["s"]), "%.4f" % mm(a["offset"]), "%.4f" % mm(a["rho"])))
    (rr, _), (ll, _) = f.flat_extremes_A()
    cite(145, "15.0000", "%.4f" % mm(rr))
    cite(145, "20.0000", "%.4f" % mm(-ll))
    cite(145, "35.0000", "%.4f" % mm(rr - ll))
    lq = f.least_s_plus_s2()
    cite(146, "-20.0000", "%.4f" % mm(lq[0]))
    cite(146, "10.0000", "%.4f" % mm(f.Rb + lq[0]))
    pk = [k30.peak_A(a, b) for kind, a, b, law in k30.strokes()]
    cite(148, "21.171", "%.3f" % (pk[0][0] / DEG))
    cite(148, "50.35", "%.2f" % (pk[0][1] / DEG))
    cite(149, "27.312", "%.3f" % (pk[1][0] / DEG))
    cite(149, "232.24", "%.2f" % (pk[1][1] / DEG))
    for i, e in enumerate((-10, -5, 0, 5, 10)):
        c = Cam(p, "roller", 30, 10, e)
        pk = [c.peak_A(a, b) for kind, a, b, law in c.strokes()]
        cite(151 + i, None, ("%.3f" % (pk[0][0] / DEG), "%.3f" % (pk[1][0] / DEG), "%.4f" % mm(c.d)))
    p3 = Program(30, 150, 30, 120, 60, "uniform-acceleration", "simple-harmonic")
    c3 = Cam(p3, "roller", 25, 8, 8)
    cite(158, "33.0", "%.1f" % mm(c3.rp))
    cite(158, "32.0156", "%.4f" % mm(c3.d))
    for i, dgr in enumerate(range(0, 360, 30)):
        a = c3.A(dgr * DEG)
        cite(160 + i, None, ("%.4f" % mm(a["s"]), "%.4f" % mm(a["s1"]), "%.4f" % mm(math.hypot(*a["T"])),
                             "%.3f" % (a["phi"] / DEG)))
    pk = [c3.peak_A(a, b) for kind, a, b, law in c3.strokes()]
    cite(172, "17.605", "%.3f" % (pk[0][0] / DEG))
    cite(172, "75.00", "%.2f" % (pk[0][1] / DEG))
    cite(173, "34.915", "%.3f" % (pk[1][0] / DEG))
    cite(173, "256.64", "%.2f" % (pk[1][1] / DEG))
    p4 = Program(25, 90, 90, 120, 60, "uniform-velocity", "simple-harmonic")
    c4 = Cam(p4, "knife-edge", 20)
    for i, dgr in enumerate(range(0, 360, 30)):
        a = c4.A(dgr * DEG)
        cite(178 + i, None, ("%.4f" % mm(a["s"]), "%.4f" % mm(math.hypot(*a["profile_c"])), "%.3f" % (a["phi"] / DEG)))
    cite(190, "19.478", "%.3f" % (c4.A(90 * DEG, "before")["phi"] / DEG))
    pk = [c4.peak_A(a, b) for kind, a, b, law in c4.strokes()]
    cite(191, "38.512", "%.3f" % (pk[0][0] / DEG))
    cite(191, "0.00", "%.2f" % (pk[0][1] / DEG))
    cite(192, "32.005", "%.3f" % (pk[1][0] / DEG))
    cite(192, "255.08", "%.2f" % (pk[1][1] / DEG))
    brief = Program(20, 120, 60, 60, 120, "simple-harmonic", "simple-harmonic")
    fb = Cam(brief, "flat-face", 30)
    ho = hold_off(fb, (216,))
    cite(339, "3.5410", "%.4f" % mm(ho[0][1]))
    lq = fb.least_s_plus_s2()
    cite(337, "-70.0000", "%.4f" % mm(lq[0]))


def norm(tok):
    return "0" + tok[2:] if re.fullmatch(r"-0\.0*", tok) else tok


def block_chapter():
    print(SEP)
    print("10. Chapter values cited by the SSOT: printed text of ch04_reference_output.txt against this script")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH04-cams", "reference", "ch04_reference_output.txt")
    with open(path, encoding="ascii") as fh:
        lines = fh.read().split("\n")
    chapter_checks()
    n_ok, n = 0, 0
    bad = []
    for line, printed, ours in CITED:
        text = lines[line - 1]
        toks = [norm(t) for t in re.findall(r"-?\d+\.\d+|-?\d+", text)]
        if printed is None:
            # a table row: our values, in order, must be the row's numbers after the cam angle
            vals = [norm(v) for v in ours]
            for v in vals:
                n += 1
                if v in toks:
                    n_ok += 1
                else:
                    bad.append((line, v, text.strip()))
        else:
            n += 1
            if norm(printed) in toks and norm(ours) == norm(printed):
                n_ok += 1
            else:
                bad.append((line, printed + " vs " + ours, text.strip()))
    print("  %d of %d cited values print the same digits" % (n_ok, n))
    for b in bad:
        print("  MISMATCH line %d: %s | %s" % b)


def block_worst():
    print(SEP)
    print("9. Largest disagreement between methods, per quantity (lengths relative to Rp + h; angles in rad)")
    for label in sorted(WORST):
        print("  %.2e  %s" % (WORST[label], label))


# ---------------------------------------------------------------- revision 0.3: radius of the pitch curve
def convex_radius(cam, th, side="after"):
    """Radius of curvature of the pitch curve where it is convex (bulges away from O), else None.
    Curvature, convex positive: (1 - dphi/dtheta) / |V| (closed form A)."""
    a = cam.A(th, side)
    nV = math.hypot(*a["V"])
    k = (1.0 - a["dphi"]) / nV
    return 1.0 / k if k > 1e-9 / cam.L else None


def circle_radius_B(cam, th, h=1e-4):
    """B1: radius of the circle through three pitch points (positions only)."""
    p, q, r = cam.PB(th - h), cam.PB(th), cam.PB(th + h)
    ax, ay, bx, by = q[0] - p[0], q[1] - p[1], r[0] - q[0], r[1] - q[1]
    cross = ax * by - ay * bx
    return math.hypot(ax, ay) * math.hypot(bx, by) * math.dist(p, r) / (2.0 * abs(cross))


def least_convex_radius(cam, n=2000):
    """Smallest convex pitch radius over the turn and its cam angle, with one-sided values at the breaks."""
    best = (float("inf"), None)
    for lo, hi in cam.pieces():
        pts = [(lo, convex_radius(cam, lo, "after"))]
        pts += [(lo + (hi - lo) * j / n, convex_radius(cam, lo + (hi - lo) * j / n)) for j in range(1, n)]
        pts.append((hi, convex_radius(cam, hi, "before")))
        for j, (t, r) in enumerate(pts):
            if r is not None and r < best[0] - 1e-12 * cam.L:
                best = (r, t)
            if 0 < j < n and r is not None and pts[j - 1][1] is not None and pts[j + 1][1] is not None and \
                    r <= pts[j - 1][1] and r < pts[j + 1][1]:
                x0, x1 = pts[j - 1][0], pts[j + 1][0]
                for _ in range(100):
                    m1, m2 = x0 + (x1 - x0) / 3.0, x1 - (x1 - x0) / 3.0
                    if convex_radius(cam, m1) < convex_radius(cam, m2):
                        x1 = m2
                    else:
                        x0 = m1
                rm = convex_radius(cam, 0.5 * (x0 + x1))
                if rm < best[0] - 1e-12 * cam.L:
                    best = (rm, 0.5 * (x0 + x1))
    return best


def block_pitch_curvature():
    print(SEP)
    print("11. Revision 0.3: radius of curvature of the pitch curve where convex (A: |V| / (1 - dphi); "
          "B1: circle through three pitch points)")
    worst = 0.0
    cases = (("chapter preset, roller base 30, roller 10", Cam(chapter_program(), "roller", 30, 10, 0)),
             ("C05 brief cam (return 60 SHM, dwell 120), roller base 30, roller 10",
              Cam(Program(20, 120, 60, 60, 120, "simple-harmonic", "simple-harmonic"), "roller", 30, 10, 0)),
             ("C03-P003 cam (offset 8 mm right), roller base 25, roller 8",
              Cam(Program(30, 150, 30, 120, 60, "uniform-acceleration", "simple-harmonic"), "roller", 25, 8, 8)),
             ("chapter lift and angles, cycloidal both, knife edge base 40",
              Cam(Program(20, 120, 60, 90, 90, "cycloidal", "cycloidal"), "knife-edge", 40)))
    for name, cam in cases:
        r, th = least_convex_radius(cam)
        print("  %s" % name)
        print("    smallest convex pitch radius %s mm at %s deg; cam radius there %s mm" %
              (g(mm(r)), g(th / DEG), g(mm(r - cam.Rr))))
        for d in (30, 150, 180, 210, 300):
            after = convex_radius(cam, d * DEG, "after")
            before = convex_radius(cam, d * DEG, "before")
            print("    %3d deg: before %s, after %s mm" % (d, "not convex" if before is None else g(mm(before)),
                                                        "not convex" if after is None else g(mm(after))))
        for i in range(48):
            th_ = (i + 0.37) * TAU / 48.0
            if min(abs(th_ - x) for x in cam.p.smooth_breaks + [0.0]) < 0.01:
                continue
            a = convex_radius(cam, th_)
            if a is not None and a < 10.0 * cam.L:
                worst = max(worst, abs(circle_radius_B(cam, th_) - a) / a)
        for d in (30, 210):
            a = cam.A(d * DEG)
            nV = math.hypot(*a["V"])
            rr = convex_radius(cam, d * DEG)
            if rr is not None and cam.kind == "roller":
                print("    %3d deg: sigma %s equals (1 - dphi)(radius - roller) %s mm/rad" %
                      (d, g(mm(a["sigma"])), g(mm((1.0 - a["dphi"]) * (rr - cam.Rr)))))
    print("  largest relative difference A against B1 at angles away from the joins: %.2e" % worst)
    assert worst < 1e-5


def block_profile_table():
    print(SEP)
    print("12. Revision 0.3: the preset roller cam at every whole degree, cam frame, mm (for C02's static "
          "illustration and the lesson figures). Each row: first angle, then six points (x, y)")
    cam = Cam(chapter_program(), "roller", 30, 10, 0)
    for first in range(0, 360, 6):
        pts = []
        for d in range(first, first + 6):
            x, y = cam.A(d * DEG)["profile_c"]
            pts.append("(%.6f, %.6f)" % (mm(x) if abs(mm(x)) > 5e-7 else 0.0, mm(y) if abs(mm(y)) > 5e-7 else 0.0))
        print("  %3d deg: %s" % (first, " ".join(pts)))


def block_lesson_numbers():
    """Revision 0.3: numbers named in draft/content.md that the blocks above do not print."""
    print(SEP)
    print("13. Numbers named in draft/content.md and not printed above (answer rule: |x - e| <= atol + 0.01 |e|)")
    second = -4.0 * 12.0 / (math.pi / 3.0) ** 2
    print("  C03-P008 s'' in the second half of the rise: %s mm" % g(second))
    rows = (("C03-P102 (b) starting from 40 instead of 39.19: distance from O", math.hypot(40.0 + 10.0, 8.0),
             math.hypot(math.sqrt(40.0 ** 2 - 8.0 ** 2) + 10.0, 8.0), 0.02),
            ("C03-P107 (b) with the simple harmonic factor", (math.pi / 2.0) * 22.0 / (80.0 * DEG), 2.0 * 22.0 / (80.0 * DEG), 0.02),
            ("C03-P107 (c) twice the larger side", 2.0 * 2.0 * 22.0 / (80.0 * DEG),
             2.0 * 22.0 / (80.0 * DEG) + (math.pi / 2.0) * 22.0 / (110.0 * DEG), 0.02),
            ("C03-P108 (a) without the displacement", 25.0 - 81.0, 25.0 + 18.0 - 81.0, 0.02),
            ("C03-P108 (a) with the sign of s'' lost", 25.0 + 18.0 + 81.0, 25.0 + 18.0 - 81.0, 0.02))
    for name, slip, ans, atol in rows:
        ok = abs(slip - ans) > atol + 0.01 * abs(ans)
        print("  %-62s slip %s, answer %s, rejected: %s" % (name, g(slip), g(ans), "yes" if ok else "NO"))
        assert ok


def block_audit_repairs():
    """Revision 0.3, after the manuscript audit: the hold-off on the drawn curve of C03-P007 over its whole
    range, and the working for a roller's touching point (C03-P001 step 6, C03-P009)."""
    print(SEP)
    print("14. Audit repairs (revision 0.3): the drawn curve of C03-P007; a roller's touching point in two sets of axes")
    p7 = Program(25, 90, 30, 90, 150, "simple-harmonic", "simple-harmonic")
    c = Cam(p7, "flat-face", 20)
    poly = c.polygon(14400)
    held = lambda deg: mm(c.drop(poly, deg * DEG) - c.trace_height(deg * DEG))
    # On the first half of the drawing the face rests on the point the curve reaches at 90 deg, 45 mm from O,
    # so it is held off by 45 sin th - (20 + 25 sin^2 th), which is positive for 0.8 < sin th < 1.
    start = math.degrees(math.asin(0.8))
    peak_at = math.degrees(math.asin(0.9))
    peak = 45.0 * 0.9 - (20.0 + 25.0 * 0.9 ** 2)
    # Past 90 deg it rests on the cusp point of the curve (profile radius 0, u = acos(-13/15)/pi) until that
    # point, too, drops below the wait height of 45 mm.
    cusp = 90.0 * math.acos(-13.0 / 15.0) / math.pi
    x, y = c.A(cusp * DEG)["profile_c"]
    ax, ay = mm(x), mm(y)
    reach = math.hypot(ax, ay)
    lean = math.degrees(math.atan2(-ay, ax))
    end = lean + 180.0 - math.degrees(math.asin(45.0 / reach))
    print("  C03-P007 cusp of the drawn curve at %s deg: point (%s, %s) mm, %s mm from O" % (g(cusp), g(ax), g(ay), g(reach)))
    print("  held off from %s deg (sin = 0.8) to %s deg, and, mirrored, from %s to %s deg" %
          (g(start), g(end), g(210.0 - end), g(210.0 - start)))
    print("  largest hold-off %s mm at %s deg (sin = 0.9), and at %s deg" % (g(peak), g(peak_at), g(210.0 - peak_at)))
    for d in (start - 0.5, start + 0.5, peak_at, 90.0, end - 0.5, end + 0.5, 105.0, 210.0 - peak_at):
        print("    drop test at %-20s deg: held off %s mm" % (g(d), g(held(d) if abs(held(d)) > 1e-9 else 0.0)))
    assert abs(held(peak_at) - peak) < 1e-6 and held(start - 0.5) < 1e-9 < held(start + 0.5)
    assert held(end + 0.5) < 1e-9 < held(end - 0.5)
    assert max(held(i / 10.0) for i in range(3600)) <= peak + 1e-6
    print("  wait angles of C03-A003 with the line 5 mm off: low wait %s deg, high wait %s deg" %
          (g(math.degrees(math.asin(5.0 / 40.0))), g(math.degrees(math.atan(5.0 / (math.sqrt(40.0 ** 2 - 5.0 ** 2) + 20.0))))))
    for label, rb, rr, th, s, s1 in (("C03-P001 step 6", 30.0, 10.0, 30.0, None, None),
                                     ("C03-P009", 35.0, 10.0, 40.0, 8.0, 20.0)):
        if s is None:
            q = Cam(chapter_program(), "roller", rb, rr, 0).A(th * DEG)
            s, s1 = mm(q["s"]), mm(q["s1"])
            assert abs(mm(q["profile_c"][0]) - 18.69) < 0.01 and abs(mm(q["profile_c"][1]) - 27.57) < 0.01
        h = rb + rr + s
        length = math.hypot(s1, h)
        ux, uy = s1 / length, -h / length
        fx, fy = rr * ux, h + rr * uy
        a = th * DEG
        cx, cy = fx * math.cos(a) + fy * math.sin(a), -fx * math.sin(a) + fy * math.cos(a)
        print("  [%s] base %s, roller %s, in line; at %s deg s = %s mm, s' = %s mm/rad" %
              (label, g(rb), g(rr), g(th), g(s), g(s1)))
        print("    fixed axes: trace point (0, %s); the normal passes through (%s, 0), %s mm away; unit (%s, %s)" %
              (g(h), g(s1), g(length), g(ux), g(uy)))
        print("    touching point, fixed axes (%s, %s) mm; in the cam's axes (%s, %s) mm; %s mm from O; pressure angle %s deg" %
              (g(fx), g(fy), g(cx), g(cy), g(math.hypot(fx, fy)), g(math.degrees(math.atan2(s1, h)))))
    print("  C03-P009 straight in along the line instead: %s mm (rejected by the answer rule)" % g(43.0))


def main():
    sys.stdout.reconfigure(newline="\n")
    print("C03 translating cam profiles reference run (c03_reference.py). Lengths in mm, angles in degrees, unless "
          "stated; full precision is the shortest repr that round-trips.")
    block_starter()
    block_preset()
    block_offsets()
    block_cases()
    block_states()
    block_items()
    block_properties()
    block_invalid()
    block_worst()
    block_chapter()
    block_pitch_curvature()
    block_profile_table()
    block_lesson_numbers()
    block_audit_repairs()


if __name__ == "__main__":
    main()
