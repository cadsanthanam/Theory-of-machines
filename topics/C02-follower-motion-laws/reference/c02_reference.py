#!/usr/bin/env python3
"""C02 Follower motion laws: topic-local reference numbers for topics/C02-follower-motion-laws/SSOT.md.

Python standard library only. Nothing here imports or copies the application's code, and nothing here
imports the chapter script chapters/CH04-cams/reference/ch04_reference.py: this file is written separately so
that the numbers it shares with that script are found a second time by different code.

What this file adds to the chapter output: full-precision values of every C02 fixture and answer, the
one-sided values and the steps at every join of a program (including joins with no dwell between two strokes
and the mid-stroke join of uniform acceleration and retardation), the return stroke of every law at the
declared speed, the cases C02-P005 to C02-P008, the assessment items C02-P101 to C02-P108 with the slips their
answer rules must reject, the boundary and invalid cases, the sampling bound, and a digit-for-digit check of
the chapter values the SSOT cites.

Methods, sharing no derivative formula:
  method A   closed forms: the five laws f(u) with hand-derived f', f'', f''', exact end values and exact peak
             constants; the program by the chain rule s' = h f'/beta and so on; rates in time by v = w s'.
  method B1  truncated Taylor-series arithmetic (automatic differentiation to third order) applied to the
             displacement formula only. Derivatives in cam angle come from seeding theta; derivatives in time
             come from seeding t and setting theta = w t, so v, a and j in time are found without the chain
             rule of method A. Peaks by a grid and a golden-section search on B1 values. One-sided values at a
             join from B1 evaluated a distance DELTA either side of it and carried back to the join by its
             own Taylor terms.
  method B2  numbers only: Richardson-extrapolated central differences of the displacement; Simpson
             integrals of method A rates over each smooth piece; linear interpolation error on the 1-degree grid.
Method A and B1 agree to rounding; B2 is coarser and is reported, not used for fixture values.

Convention C-xy-ccw-v1 (chapter plan CC1 to CC5, a proposal): theta is the cam angle turned counter-clockwise
from the start of the rise, in radians inside the model; s is measured upward from the lowest position;
rates are for a declared constant cam speed w in rad/s; a step is (value after the join) - (value before it).
Run:  py -3.11 -B c02_reference.py > c02_reference_output.txt
"""
import math
import sys

PI = math.pi
TAU = 2.0 * PI
DEG = PI / 180.0
MM = 1.0e-3
RPM = TAU / 60.0
DELTA = 1.0e-12           # one-sided distance (rad) used by method B1 at a join
WORST = {}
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


def g(x):
    """Full precision, shortest form that round-trips."""
    return repr(float(x))


# ------------------------------------------------------------------------------------------------
# Method A: the laws in closed form. Each returns (f, f', f'', f''') on the unit stroke 0 <= u <= 1.
# side matters only at u = 1/2 for uniform acceleration and retardation: 'after' takes the second half.
# ------------------------------------------------------------------------------------------------
LAW_KEYS = ("uniform-velocity", "simple-harmonic", "uniform-acceleration", "cycloidal", "polynomial-345")
SHORT = {"uniform-velocity": "UV", "simple-harmonic": "SHM", "uniform-acceleration": "UAR",
         "cycloidal": "CYC", "polynomial-345": "P345"}
NAME = {"uniform-velocity": "uniform velocity", "simple-harmonic": "simple harmonic",
        "uniform-acceleration": "uniform acceleration and retardation", "cycloidal": "cycloidal",
        "polynomial-345": "3-4-5 polynomial"}


def a_law(key, u, side="after"):
    if key == "uniform-velocity":
        return (u, 1.0, 0.0, 0.0)
    if key == "simple-harmonic":
        c, s = math.cos(PI * u), math.sin(PI * u)
        return ((1.0 - c) / 2.0, PI * s / 2.0, PI * PI * c / 2.0, -PI ** 3 * s / 2.0)
    if key == "uniform-acceleration":
        if u < 0.5 or (u == 0.5 and side == "before"):
            return (2.0 * u * u, 4.0 * u, 4.0, 0.0)
        w = 1.0 - u
        return (1.0 - 2.0 * w * w, 4.0 * w, -4.0, 0.0)
    if key == "cycloidal":
        c, s = math.cos(TAU * u), math.sin(TAU * u)
        return (u - s / TAU, 1.0 - c, TAU * s, TAU * TAU * c)
    if key == "polynomial-345":
        return (u ** 3 * (10.0 - 15.0 * u + 6.0 * u * u), 30.0 * u * u * (1.0 - u) ** 2,
                60.0 * u * (1.0 - u) * (1.0 - 2.0 * u), 60.0 - 360.0 * u + 360.0 * u * u)
    raise KeyError(key)


# exact values of (f', f'', f''') just inside the stroke at u = 0 and at u = 1
END = {"uniform-velocity": ((1.0, 0.0, 0.0), (1.0, 0.0, 0.0)),
       "simple-harmonic": ((0.0, PI * PI / 2, 0.0), (0.0, -PI * PI / 2, 0.0)),
       "uniform-acceleration": ((0.0, 4.0, 0.0), (0.0, -4.0, 0.0)),
       "cycloidal": ((0.0, 0.0, TAU * TAU), (0.0, 0.0, TAU * TAU)),
       "polynomial-345": ((0.0, 0.0, 60.0), (0.0, 0.0, 60.0))}
# inner joins of a law (fractions of the stroke where it is piecewise)
INNER = {"uniform-acceleration": (0.5,)}
# exact peak constants: (largest |f'|, largest |f''| inside the stroke, largest finite |f'''| inside the stroke)
PEAK = {"uniform-velocity": (1.0, 0.0, 0.0),
        "simple-harmonic": (PI / 2, PI * PI / 2, PI ** 3 / 2),
        "uniform-acceleration": (2.0, 4.0, 0.0),
        "cycloidal": (2.0, TAU, TAU * TAU),
        "polynomial-345": (15.0 / 8.0, 10.0 / math.sqrt(3.0), 60.0)}
PEAK_AT = {"uniform-velocity": ("every u", "-", "-"),
           "simple-harmonic": ("u = 1/2", "u -> 0 and u -> 1", "u = 1/2"),
           "uniform-acceleration": ("u = 1/2", "every u", "-"),
           "cycloidal": ("u = 1/2", "u = 1/4 and 3/4", "u -> 0, u = 1/2, u -> 1"),
           "polynomial-345": ("u = 1/2", "u = (3 -/+ sqrt 3)/6", "u -> 0 and u -> 1")}


# ------------------------------------------------------------------------------------------------
# Method B1: truncated Taylor arithmetic to order 3. A Jet holds Taylor coefficients c0..c3 of x0 + dx.
# ------------------------------------------------------------------------------------------------
class Jet:
    __slots__ = ("c",)

    def __init__(self, c):
        self.c = list(c) + [0.0] * (4 - len(c))

    @staticmethod
    def var(x0):
        return Jet([x0, 1.0, 0.0, 0.0])

    @staticmethod
    def const(x):
        return Jet([x, 0.0, 0.0, 0.0])

    def _j(self, o):
        return o if isinstance(o, Jet) else Jet.const(float(o))

    def __add__(self, o):
        o = self._j(o)
        return Jet([a + b for a, b in zip(self.c, o.c)])

    __radd__ = __add__

    def __sub__(self, o):
        o = self._j(o)
        return Jet([a - b for a, b in zip(self.c, o.c)])

    def __rsub__(self, o):
        return self._j(o) - self

    def __neg__(self):
        return Jet([-a for a in self.c])

    def __mul__(self, o):
        o = self._j(o)
        a, b = self.c, o.c
        return Jet([sum(a[i] * b[k - i] for i in range(k + 1)) for k in range(4)])

    __rmul__ = __mul__

    def __truediv__(self, k):
        return Jet([a / k for a in self.c])

    def derivs(self):
        """(value, first, second, third derivative)."""
        return (self.c[0], self.c[1], 2.0 * self.c[2], 6.0 * self.c[3])


def j_sin_cos(x):
    x0 = x.c[0]
    d = Jet([0.0, x.c[1], x.c[2], x.c[3]])
    d2 = d * d
    d3 = d2 * d
    cd = 1.0 - d2 / 2.0          # cos of d to order 3
    sd = d - d3 / 6.0            # sin of d to order 3
    s0, c0 = math.sin(x0), math.cos(x0)
    return (s0 * cd + c0 * sd, c0 * cd - s0 * sd)


def b_law_disp(key, u, side="after"):
    """Displacement formula only, on jets."""
    if key == "uniform-velocity":
        return u
    if key == "simple-harmonic":
        _, c = j_sin_cos(PI * u)
        return (1.0 - c) / 2.0
    if key == "uniform-acceleration":
        u0 = u.c[0]
        if u0 < 0.5 or (u0 == 0.5 and side == "before"):
            return 2.0 * u * u
        w = 1.0 - u
        return 1.0 - 2.0 * w * w
    if key == "cycloidal":
        s, _ = j_sin_cos(TAU * u)
        return u - s / TAU
    if key == "polynomial-345":
        u3 = u * u * u
        return 10.0 * u3 - 15.0 * u3 * u + 6.0 * u3 * u * u
    raise KeyError(key)


# ------------------------------------------------------------------------------------------------
# A rise-dwell-return-dwell program on one turn. Lengths in m, angles in rad, speed in rad/s.
# ------------------------------------------------------------------------------------------------
class Program:
    def __init__(self, h, rise, top, ret, bottom, rise_law, return_law, w):
        self.h, self.w = h, w
        self.beta = {"rise": rise, "top": top, "return": ret, "bottom": bottom}
        self.laws = (rise_law, return_law)
        self.segs = []          # (start, end, kind, law, level)
        start = 0.0
        for kind, b, law, level in (("rise", rise, rise_law, 0.0), ("dwell", top, None, h),
                                    ("return", ret, return_law, h), ("dwell", bottom, None, 0.0)):
            if b > 0.0:
                self.segs.append((start, start + b, kind, law, level))
            start += b
        assert abs(start - TAU) < 1e-9, "the four parts must add to one turn"
        lo, hi, kind, law, level = self.segs[-1]
        self.segs[-1] = (lo, TAU, kind, law, level)     # close the turn exactly
        self.bmin = min(rise, ret)

    def seg_at(self, th, side):
        """Segment that owns theta. 'after': th in [0, 2 pi), the segment that starts there at a boundary.
        'before': th in (0, 2 pi], the segment that ends there at a boundary."""
        for seg in self.segs:
            lo, hi = seg[0], seg[1]
            if side == "after" and lo <= th < hi:
                return seg
            if side == "before" and lo < th <= hi:
                return seg
        raise ValueError((th, side))

    # method A, derivatives in cam angle
    def a_at(self, th, side="after"):
        thw = th % TAU
        if side == "before" and thw == 0.0:
            thw = TAU                     # before the seam is the end of the turn
        lo, hi, kind, law, level = self.seg_at(thw, side)
        if kind == "dwell":
            return (level, 0.0, 0.0, 0.0)
        b = hi - lo
        u = min(max((thw - lo) / b, 0.0), 1.0)
        for fr in INNER.get(law, ()):
            if abs(u - fr) < 1e-14:
                u = fr                    # snap onto an inner join so that 'side' picks the branch
        f = a_law(law, u, side)
        h = self.h
        if kind == "rise":
            return (h * f[0], h * f[1] / b, h * f[2] / b ** 2, h * f[3] / b ** 3)
        return (h * (1.0 - f[0]), -h * f[1] / b, -h * f[2] / b ** 2, -h * f[3] / b ** 3)

    def a_rates(self, th, side="after"):
        s, s1, s2, s3 = self.a_at(th, side)
        w = self.w
        return (s, w * s1, w * w * s2, w ** 3 * s3)

    # method B1, displacement only on jets (never evaluated exactly on a join)
    def _b_disp(self, x):
        thw = x.c[0] % TAU
        x = x + (thw - x.c[0])
        lo, hi, kind, law, level = self.seg_at(thw, "after")
        if kind == "dwell":
            return Jet.const(level) + 0.0 * x
        u = (x - lo) / (hi - lo)
        f = b_law_disp(law, u)
        if kind == "rise":
            return self.h * f
        return self.h * (1.0 - f)

    def b_at(self, th):
        return self._b_disp(Jet.var(th)).derivs()

    def b_rates(self, th):
        """Seed time: theta = w t, so the jet's derivatives are d/dt directly."""
        t = Jet.var(th / self.w)
        return self._b_disp(self.w * t).derivs()

    def disp(self, th):
        return self.a_at(th)[0]

    def joins(self):
        """Angles where the program is not one smooth formula: segment boundaries and inner joins of a law."""
        out = []
        for lo, hi, kind, law, level in self.segs:
            out.append(lo)
            if kind != "dwell":
                for fr in INNER.get(law, ()):
                    out.append(lo + fr * (hi - lo))
        out.sort()
        keep = []
        for x in out:
            if not keep or x - keep[-1] > 1e-12:
                keep.append(x)
        return keep

    def scales(self):
        h, b, w = self.h, self.bmin, self.w
        return (h, h * w / b, h * (w / b) ** 2, h * (w / b) ** 3)


def classify(prog, th, method="A"):
    if method == "A":
        bef, aft = prog.a_rates(th, "before"), prog.a_rates(th, "after")
    else:
        # Taylor arithmetic a distance DELTA either side, carried back to the join with its own higher terms
        # (time step dt = DELTA / w): x(join) = x - x' dt + x'' dt^2 / 2 to the order the jet holds
        dt = DELTA / prog.w

        def back(r, sgn):
            s, v, a, j = r
            return (s, v + sgn * (a * dt) + 0.5 * j * dt * dt, a + sgn * j * dt, j)
        bef = back(prog.b_rates(th - DELTA if th > 0 else TAU - DELTA), +1.0)
        aft = back(prog.b_rates(th + DELTA), -1.0)
    sc = prog.scales()
    steps = [aft[k] - bef[k] for k in (1, 2, 3)]
    zero = [abs(steps[k]) <= 1e-9 * sc[k + 1] for k in range(3)]
    if not zero[0]:
        kind = "velocity steps: acceleration and jerk not finite here"
    elif not zero[1]:
        kind = "acceleration steps: jerk not finite here"
    elif not zero[2]:
        kind = "jerk steps by a finite amount"
    else:
        kind = "smooth to third order"
    steps = [0.0 if z else s for s, z in zip(steps, zero)]
    return bef, aft, steps, kind


def golden_max(f, lo, hi, it=200):
    r = (math.sqrt(5.0) - 1.0) / 2.0
    a, b = lo, hi
    c, d = b - r * (b - a), a + r * (b - a)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc > fd:
            b, d, fd = d, c, fc
            c = b - r * (b - a)
            fc = f(c)
        else:
            a, c, fc = c, d, fd
            d = a + r * (b - a)
            fd = f(d)
        if b - a < 1e-15 * max(1.0, abs(a)):
            break
    x = 0.5 * (a + b)
    return x, f(x)


def search_peak(f, lo, hi, n=2000):
    best_x, best = lo, -1.0
    for i in range(n + 1):
        x = lo + (hi - lo) * i / n
        v = f(x)
        if v > best:
            best_x, best = x, v
    step = (hi - lo) / n
    return golden_max(f, max(lo, best_x - step), min(hi, best_x + step))


def simpson(f, a, b, n=2000):
    hh = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * hh)
    return s * hh / 3.0


def rich_d1(f, x, hh):
    d = lambda k: (f(x + k) - f(x - k)) / (2 * k)
    return (4 * d(hh / 2) - d(hh)) / 3.0


def rich_d2(f, x, hh):
    d = lambda k: (f(x + k) - 2 * f(x) + f(x - k)) / (k * k)
    return (4 * d(hh / 2) - d(hh)) / 3.0


def rich_d3(f, x, hh):
    d = lambda k: (f(x + 2 * k) - 2 * f(x + k) + 2 * f(x - k) - f(x - 2 * k)) / (2 * k ** 3)
    return (4 * d(hh / 2) - d(hh)) / 3.0


def P(h_mm, rise, top, ret, bottom, rise_law, return_law, w):
    return Program(h_mm * MM, rise * DEG, top * DEG, ret * DEG, bottom * DEG, rise_law, return_law, w)


def check_program(prog, tag):
    """Two-method checks at 48 angles away from the joins, and at every join."""
    sc = prog.scales()
    js = prog.joins()
    for i in range(48):
        th = (i + 0.37) * TAU / 48.0
        k1, k2, k3 = 1e-3 * prog.bmin, 2e-3 * prog.bmin, 5e-3 * prog.bmin
        if min(abs(th - j) for j in js + [TAU]) < 3 * k3:
            continue
        A = prog.a_at(th)
        B = prog.b_at(th)
        for k, q in enumerate(("s", "s'", "s''", "s'''")):
            sck = prog.h / prog.bmin ** k
            note("program %s in cam angle (closed form A vs Taylor arithmetic B1)" % q, A[k], B[k], sck)
        Ar = prog.a_rates(th)
        Br = prog.b_rates(th)
        for k, q in enumerate(("s", "v", "a", "j")):
            note("program %s in time (chain rule A vs Taylor arithmetic seeded in time B1)" % q, Ar[k], Br[k], sc[k])
        f = prog.disp
        note("program s' (closed form A vs Richardson difference of s, B2)", A[1], rich_d1(f, th, k1), sc[0] / prog.bmin)
        note("program s'' (closed form A vs Richardson difference of s, B2)", A[2], rich_d2(f, th, k2),
             sc[0] / prog.bmin ** 2)
        note("program s''' (closed form A vs Richardson difference of s, B2)", A[3], rich_d3(f, th, k3),
             sc[0] / prog.bmin ** 3)
    for j in js:
        bA, aA, stA, kA = classify(prog, j, "A")
        bB, aB, stB, kB = classify(prog, j, "B")
        assert kA == kB, (tag, j, kA, kB)
        for k in range(3):
            note("join steps of v, a, j (exact end values A vs one-sided Taylor B1)", stA[k], stB[k], sc[k + 1])
    # Simpson: integrate each rate over each smooth piece
    edges = js + [TAU]
    for lo, hi in zip(edges[:-1], edges[1:]):
        a, b = lo + 1e-11, hi - 1e-11
        w = prog.w
        for k in (1, 2, 3):
            lhs = prog.a_rates(b, "before")[k - 1] - prog.a_rates(a)[k - 1]
            rhs = simpson(lambda t: prog.a_rates(w * t)[k], a / w, b / w)
            note("program change of s, v, a over a piece (A vs Simpson integral of the next rate, B2)", lhs, rhs,
                 sc[k - 1])


def one_line(prog, th_deg, side="after", label=None):
    s, v, a, j = prog.a_rates(th_deg * DEG, side)
    return "%s %g deg%s: s %s mm, v %s m/s, a %s m/s2, j %s m/s3" % (
        label or "", th_deg, "" if side == "after" else " (" + side + ")", g(s / MM), g(v), g(a), g(j))


def peaks_of(prog):
    """Closed-form peaks of each moving segment (method A) checked against a search on B1 values."""
    out = []
    w = prog.w
    for lo, hi, kind, law, level in prog.segs:
        if kind == "dwell":
            continue
        b = hi - lo
        T = b / w
        cv, ca, cj = PEAK[law]
        pv, pa, pj = cv * prog.h / T, ca * prog.h / T ** 2, cj * prog.h / T ** 3
        e = 1e-12 * b          # open stroke, a hair inside each end (a peak may sit at an end)
        for k, val in ((1, pv), (2, pa), (3, pj)):
            pieces = [(lo + e, hi - e)]
            if law in INNER:
                m = lo + 0.5 * b
                pieces = [(lo + e, m - e), (m + e, hi - e)]
            best = max(search_peak(lambda x: abs(prog.b_rates(x)[k]), a1, b1)[1] for a1, b1 in pieces)
            note("peak |v|, |a|, |j| inside a stroke (closed-form constant A vs grid and golden search on B1)",
                 val, best, max(prog.scales()[k], 1e-300))
        out.append((kind, law, T, pv, pa, pj))
    return out


# ================================================================================================
def block_laws():
    rule("1. The five laws on the unit stroke (method A closed form; B1 agreement in section 9)")
    print("  law    u      f                     f'                    f''                   f'''")
    for key in LAW_KEYS:
        for u in (0.0, 0.25, 0.5, 0.75, 1.0):
            f = a_law(key, u)
            fb = b_law_disp(key, Jet.var(u)).derivs()
            for k in range(4):
                note("law f, f', f'', f''' (closed form A vs Taylor arithmetic B1)", f[k], fb[k], 1.0)
            print("  %-5s %5.2f  %-21s %-21s %-21s %s" % (SHORT[key], u, g(f[0]), g(f[1]), g(f[2]), g(f[3])))
    print("  uniform acceleration and retardation at u = 1/2, before: %s; after: %s"
          % (", ".join(g(x) for x in a_law("uniform-acceleration", 0.5, "before")),
             ", ".join(g(x) for x in a_law("uniform-acceleration", 0.5, "after"))))
    print("  end values just inside the stroke (f', f'', f''') at u -> 0 and at u -> 1, exact:")
    for key in LAW_KEYS:
        e0, e1 = END[key]
        fb0 = b_law_disp(key, Jet.var(1e-12)).derivs()
        fb1 = b_law_disp(key, Jet.var(1.0 - 1e-12)).derivs()
        for k in range(3):
            note("law end values (exact constants A vs Taylor arithmetic at 1e-12 inside, B1)", e0[k], fb0[k + 1], 1.0)
            note("law end values (exact constants A vs Taylor arithmetic at 1e-12 inside, B1)", e1[k], fb1[k + 1], 1.0)
        print("  %-5s u->0: %s | u->1: %s" % (SHORT[key], ", ".join(g(x) for x in e0), ", ".join(g(x) for x in e1)))
    print("  peak constants (largest |f'|, largest |f''| inside, largest finite |f'''| inside) and where:")
    for key in LAW_KEYS:
        cv, ca, cj = PEAK[key]
        for k, c in ((1, cv), (2, ca), (3, cj)):
            pieces = [(1e-12, 1 - 1e-12)] if key not in INNER else [(1e-12, 0.5 - 1e-12), (0.5 + 1e-12, 1 - 1e-12)]
            best = max(search_peak(lambda x: abs(b_law_disp(key, Jet.var(x)).derivs()[k]), a1, b1)[1]
                       for a1, b1 in pieces)
            note("law peak constants (exact A vs grid and golden search on B1)", c, best, max(c, 1.0))
        print("  %-5s %s at %s; %s at %s; %s at %s" % (SHORT[key], g(cv), PEAK_AT[key][0], g(ca), PEAK_AT[key][1],
                                                     g(cj), PEAK_AT[key][2]))
    u = (3.0 - math.sqrt(3.0)) / 6.0
    print("  3-4-5: f'' largest at u = %s, f''(u) = %s = 10/sqrt 3; f'''(1/2) = %s" %
          (g(u), g(a_law("polynomial-345", u)[2]), g(a_law("polynomial-345", 0.5)[3])))
    print("  symmetry of every law: f(u) + f(1 - u) = 1, f'(u) = f'(1 - u), f''(u) = -f''(1 - u) at 101 points:")
    for key in LAW_KEYS:
        worst = 0.0
        for i in range(101):
            u = i / 100.0
            if key in INNER and i == 50:
                continue
            p, q = a_law(key, u), a_law(key, 1.0 - u)
            worst = max(worst, abs(p[0] + q[0] - 1.0), abs(p[1] - q[1]), abs(p[2] + q[2]) / 40.0)
        print("    %-5s largest departure %.2e" % (SHORT[key], worst))


def block_preset():
    rule("2. The preset: the chapter cam (lift 20 mm; rise 120, dwell 60, return 90, dwell 90; SHM both) "
         "at 200 rev/min")
    w = 200 * RPM
    prog = P(20, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic", w)
    check_program(prog, "preset")
    print("  cam speed w = %s rad/s; one turn %s s" % (g(w), g(TAU / w)))
    for name, b in (("rise", 120), ("top dwell", 60), ("return", 90), ("bottom dwell", 90)):
        print("  %-12s %3d deg lasts %s s" % (name, b, g(b * DEG / w)))
    print("  rise:   h/T = %s m/s, h/T^2 = %s m/s2, h/T^3 = %s m/s3" %
          (g(0.02 / (120 * DEG / w)), g(0.02 / (120 * DEG / w) ** 2), g(0.02 / (120 * DEG / w) ** 3)))
    print("  return: h/T = %s m/s, h/T^2 = %s m/s2, h/T^3 = %s m/s3" %
          (g(0.02 / (90 * DEG / w)), g(0.02 / (90 * DEG / w) ** 2), g(0.02 / (90 * DEG / w) ** 3)))
    print("  table every 30 deg (s mm, v m/s, a m/s2, j m/s3; at a join the value on the segment that starts there):")
    for d in range(0, 360, 30):
        print("   " + one_line(prog, d))
    for d in (52.5, 210, 225, 240):
        print("   " + one_line(prog, d))
    print("  joins (steps are after - before):")
    for jn in prog.joins():
        b, a, st, kind = classify(prog, jn)
        print("    %6.2f deg: before v %s a %s j %s | after v %s a %s j %s" %
              (jn / DEG, g(b[1]), g(b[2]), g(b[3]), g(a[1]), g(a[2]), g(a[3])))
        print("             steps dv %s, da %s, dj %s: %s" % (g(st[0]), g(st[1]), g(st[2]), kind))
    print("  peaks per stroke (closed form; search agreement in section 9):")
    for kind, law, T, pv, pa, pj in peaks_of(prog):
        print("    %-6s %-16s T %s s: |v| %s m/s, |a| %s m/s2, finite |j| %s m/s3" % (kind, SHORT[law], g(T), g(pv),
                                                                                    g(pa), g(pj)))
    print("  the same program at 400 rev/min (twice the speed), at 30 deg: ratio to 200 rev/min of v, a, j")
    p2 = P(20, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic", 400 * RPM)
    r1, r2 = prog.a_rates(30 * DEG), p2.a_rates(30 * DEG)
    print("    s %s and %s mm; v x %s; a x %s; j x %s" % (g(r1[0] / MM), g(r2[0] / MM), g(r2[1] / r1[1]),
                                                       g(r2[2] / r1[2]), g(r2[3] / r1[3])))
    print("  sampling: largest error of straight lines between the 1-degree samples, against a 50-point check "
          "inside each degree")
    edges = prog.joins() + [TAU]
    for k, q, unit, fac in ((0, "s", "mm", 1 / MM), (1, "v", "m/s", 1.0), (2, "a", "m/s2", 1.0), (3, "j", "m/s3", 1.0)):
        worst, bound = 0.0, 0.0
        for d in range(360):
            lo, hi = d * DEG, (d + 1) * DEG
            if any(lo < e < hi for e in edges):
                continue
            f0, f1 = prog.a_rates(lo)[k], prog.a_rates(hi, "before")[k]
            for i in range(1, 50):
                x = lo + (hi - lo) * i / 50.0
                worst = max(worst, abs(prog.a_rates(x)[k] - (f0 + (f1 - f0) * i / 50.0)))
        print("    %s: %s %s" % (q, g(worst * fac), unit))
    return prog


def block_rise_laws():
    rule("3. Activities 2 and 3: the chapter cam with each law on the rise (return stays simple harmonic), "
         "200 rev/min")
    w = 200 * RPM
    for key in LAW_KEYS:
        prog = P(20, 120, 60, 90, 90, key, "simple-harmonic", w)
        check_program(prog, key)
        pk = peaks_of(prog)
        print("  %-5s rise: |v| %s, |a| %s, finite |j| %s | return: |v| %s, |a| %s, finite |j| %s" %
              (SHORT[key], g(pk[0][3]), g(pk[0][4]), g(pk[0][5]), g(pk[1][3]), g(pk[1][4]), g(pk[1][5])))
        for d in (30, 60, 90):
            print("     " + one_line(prog, d))
        if key == "uniform-acceleration":
            print("     " + one_line(prog, 60, "before"))
        for jn in prog.joins():
            b, a, st, kind = classify(prog, jn)
            print("     join %6.2f deg: dv %s, da %s, dj %s: %s" % (jn / DEG, g(st[0]), g(st[1]), g(st[2]), kind))
    print("  the same four laws on both strokes (for the plot ranges): return peaks")
    for key in LAW_KEYS:
        prog = P(20, 120, 60, 90, 90, key, key, w)
        pk = peaks_of(prog)
        print("  %-5s return: |v| %s, |a| %s, finite |j| %s" % (SHORT[key], g(pk[1][3]), g(pk[1][4]), g(pk[1][5])))


def block_cases():
    rule("4. Solved problems C02-P001 to C02-P008")
    # P001 = plan W1
    w = 240 * RPM
    p = P(30, 150, 30, 90, 90, "simple-harmonic", "simple-harmonic", w)
    check_program(p, "P001")
    pk = peaks_of(p)[0]
    print("  C02-P001 (W1) SHM rise 30 mm in 150 deg at 240 rev/min: w %s rad/s, T %s s, h/T %s, h/T^2 %s" %
          (g(w), g(pk[2]), g(0.03 / pk[2]), g(0.03 / pk[2] ** 2)))
    print("   " + one_line(p, 50))
    print("    peaks |v| %s m/s at 75 deg, |a| %s m/s2 at 0+ and 150-" % (g(pk[3]), g(pk[4])))
    # P002 = plan W2
    p = P(36, 90, 90, 90, 90, "uniform-acceleration", "uniform-acceleration", 15.0)
    check_program(p, "P002")
    pk = peaks_of(p)[0]
    print("  C02-P002 (W2) UAR rise 36 mm in 90 deg at 15 rad/s (%s rev/min): T %s s" % (g(15.0 / RPM), g(pk[2])))
    for d in (30, 60):
        print("   " + one_line(p, d))
    print("   " + one_line(p, 45, "before"))
    print("   " + one_line(p, 45, "after"))
    print("    peaks |v| %s m/s at 45 deg, |a| %s m/s2 on each half" % (g(pk[3]), g(pk[4])))
    # P003 = plan P1
    w = 300 * RPM
    p = P(25, 100, 80, 100, 80, "cycloidal", "cycloidal", w)
    check_program(p, "P003")
    pk = peaks_of(p)[0]
    print("  C02-P003 (P1) cycloidal rise 25 mm in 100 deg at 300 rev/min: w %s rad/s, T %s s" % (g(w), g(pk[2])))
    print("   " + one_line(p, 25))
    print("   " + one_line(p, 50))
    print("    peaks |v| %s m/s at 50 deg, |a| %s m/s2 at 25 and 75 deg, finite |j| %s m/s3 at 0+, 50, 100-" %
          (g(pk[3]), g(pk[4]), g(pk[5])))
    # P004 = plan P2
    p = P(16, 90, 45, 135, 90, "simple-harmonic", "uniform-acceleration", 12.0)
    check_program(p, "P004")
    pk = peaks_of(p)
    print("  C02-P004 (P2) lift 16 mm at 12 rad/s (%s rev/min); rise 90 SHM, dwell 45, return 135 UAR, dwell 90" %
          g(12.0 / RPM))
    print("    rise time %s s, top dwell %s s, return time %s s, bottom dwell %s s, turn %s s" %
          (g(90 * DEG / 12), g(45 * DEG / 12), g(135 * DEG / 12), g(90 * DEG / 12), g(TAU / 12)))
    for d in (60, 120, 180, 240):
        print("   " + one_line(p, d))
    print("    rise peaks |v| %s, |a| %s; return peaks |v| %s at 202.5 deg, |a| %s" %
          (g(pk[0][3]), g(pk[0][4]), g(pk[1][3]), g(pk[1][4])))
    # P005: the preset's joins, and the same cam with cycloidal on both strokes
    print("  C02-P005 worked: joins of the chapter cam at 200 rev/min, SHM both strokes, then cycloidal both")
    for key in ("simple-harmonic", "cycloidal"):
        p = P(20, 120, 60, 90, 90, key, key, 200 * RPM)
        check_program(p, "P005" + key)
        for jn in p.joins():
            b, a, st, kind = classify(p, jn)
            print("    %-4s %6.2f deg: before a %s j %s; after a %s j %s; da %s, dj %s: %s" %
                  (SHORT[key], jn / DEG, g(b[2]), g(b[3]), g(a[2]), g(a[3]), g(st[1]), g(st[2]), kind))
    # P006 practice: UAR rise 80 straight into a cycloidal return of 120, dwell 160; lift 12 mm; 20 rad/s
    p = P(12, 80, 0, 120, 160, "uniform-acceleration", "cycloidal", 20.0)
    check_program(p, "P006")
    print("  C02-P006 practice: lift 12 mm, 20 rad/s; rise 80 UAR, no dwell, return 120 cycloidal, dwell 160")
    for jn in p.joins():
        b, a, st, kind = classify(p, jn)
        print("    %6.2f deg: before v %s a %s j %s; after v %s a %s j %s" %
              (jn / DEG, g(b[1]), g(b[2]), g(b[3]), g(a[1]), g(a[2]), g(a[3])))
        print("            dv %s, da %s, dj %s: %s" % (g(st[0]), g(st[1]), g(st[2]), kind))
    # P007 worked and P008 practice: ranking by the peak constants
    for tag, h_mm, b_deg, rpm in (("C02-P007 worked", 20, 120, 200), ("C02-P008 practice", 12, 60, 500)):
        w = rpm * RPM
        T = b_deg * DEG / w
        print("  %s ranking: lift %d mm in %d deg at %d rev/min: w %s rad/s, T %s s, h/T %s m/s, h/T^2 %s m/s2" %
              (tag, h_mm, b_deg, rpm, g(w), g(T), g(h_mm * MM / T), g(h_mm * MM / T ** 2)))
        for key in LAW_KEYS[:4]:
            p = P(h_mm, b_deg, 0, b_deg, 360 - 2 * b_deg, key, key, w) if 2 * b_deg < 360 else None
            pk = peaks_of(p)[0]
            print("    %-5s |v| %s m/s, |a| %s m/s2, finite |j| %s m/s3" % (SHORT[key], g(pk[3]), g(pk[4]), g(pk[5])))
        if tag.startswith("C02-P008"):
            print("    at %d rev/min every acceleration is divided by %s; cycloidal %s m/s2" %
                  (rpm // 2, g(4.0), g(TAU * h_mm * MM / T ** 2 / 4.0)))


def tol(expected, atol, rtol=0.01):
    return atol + rtol * abs(expected)


def judge(label, expected, atol, slips, rtol=0.01):
    """Print the answer, its acceptance band, and confirm each slip falls outside it."""
    t = tol(expected, atol, rtol)
    bad = [(name, val) for name, val in slips if abs(val - expected) <= t]
    print("    %-34s %s (accept +/- %s)%s" % (label, g(expected), g(t),
                                             "" if not slips else "; slips rejected: " + (
                                                 "all" if not bad else "NOT " + str(bad))))
    return not bad


def block_items():
    rule("5. Assessment items C02-P101 to C02-P108 (answer rule |x - e| <= atol + rtol |e|; rtol 0.01, angles 0)")
    ok = True
    # P101
    w = 180 * RPM
    print("  C02-P101 lift 24 mm; rise 150, dwell 30, return 120, dwell 60 at 180 rev/min (w %s rad/s)" % g(w))
    ok &= judge("rise time s", 150 * DEG / w, 0.0002, [("dwell time", 30 * DEG / w), ("return", 120 * DEG / w)])
    ok &= judge("return time s", 120 * DEG / w, 0.0002, [("rise", 150 * DEG / w), ("one turn", TAU / w)])
    ok &= judge("back at lowest, cam angle deg", 300.0, 0.5, [("start of return", 180.0)], rtol=0.0)
    # P102
    wneed = 90 * DEG / 0.05
    print("  C02-P102 a 90 deg rise in 0.050 s: w %s rad/s" % g(wneed))
    ok &= judge("cam speed rev/min", wneed / RPM, 0.5, [("rad/s given as rev/min", wneed), ("x 360/90 slip", 1200.0)])
    ok &= judge("45 deg dwell time s", 45 * DEG / wneed, 0.0002, [("rise time", 0.05)])
    # P103
    p = P(22, 120, 80, 100, 60, "cycloidal", "simple-harmonic", 150 * RPM)
    check_program(p, "P103")
    s, v, a, j = p.a_rates(240 * DEG)
    pk = peaks_of(p)[1]
    print("  C02-P103 SHM return 22 mm over 200 to 300 deg at 150 rev/min; at 240 deg (u = 0.4):")
    f = a_law("simple-harmonic", 0.4)
    ok &= judge("s mm", s / MM, 0.02, [("rise formula h f(u)", 22 * f[0]),
                                       ("u = 240/300", 22 * (1 - a_law("simple-harmonic", 0.8)[0]))])
    ok &= judge("v m/s (signed)", v, 0.002, [("sign lost", -v), ("beta in degrees", v * DEG)])
    ok &= judge("a m/s2 (signed)", a, 0.02, [("sign lost", -a), ("w not squared", a / (150 * RPM))])
    print("    peaks of the return |v| %s m/s, |a| %s m/s2, return time %s s" % (g(pk[3]), g(pk[4]), g(pk[2])))
    # P104
    p = P(28, 140, 40, 140, 40, "uniform-acceleration", "uniform-acceleration", 250 * RPM)
    check_program(p, "P104")
    pk = peaks_of(p)[0]
    s, v, a, j = p.a_rates(105 * DEG)
    print("  C02-P104 UAR rise 28 mm in 140 deg at 250 rev/min: T %s s" % g(pk[2]))
    ok &= judge("largest v m/s", pk[3], 0.002, [("h/T (uniform velocity)", 0.028 / pk[2]), ("SHM pi/2", PI / 2 * 0.028 / pk[2])])
    ok &= judge("largest a m/s2", pk[4], 0.02, [("2h/T^2", 2 * 0.028 / pk[2] ** 2), ("SHM", PI ** 2 / 2 * 0.028 / pk[2] ** 2)])
    ok &= judge("cam angle of largest v deg", 70.0, 0.5, [("end of rise", 140.0)], rtol=0.0)
    ok &= judge("s at 105 deg mm", s / MM, 0.02, [("first-half formula 2u^2 h", 2 * 0.75 ** 2 * 28)])
    print("    v at 105 deg %s m/s, a %s m/s2" % (g(v), g(a)))
    # P105
    p = P(18, 100, 60, 120, 80, "cycloidal", "simple-harmonic", 240 * RPM)
    check_program(p, "P105")
    print("  C02-P105 lift 18 mm; rise 0-100 cycloidal, dwell to 160, return 160-280 SHM, dwell; 240 rev/min")
    for jn in p.joins():
        b, a, st, kind = classify(p, jn)
        print("    join %6.2f deg: da %s m/s2, dj %s m/s3: %s" % (jn / DEG, g(st[1]), g(st[2]), kind))
    for d in (50, 220):
        print("    %d deg is inside a stroke, not a join: jerk finite there (%s m/s3)" % (d, g(p.a_rates(d * DEG)[3])))
    st160 = classify(p, 160 * DEG)[2][1]
    ok &= judge("size of the acceleration jump at 160 deg m/s2", abs(st160), 0.02,
                [("rise law (cycloidal) value", TAU * 0.018 / (100 * DEG / (240 * RPM)) ** 2)])
    # P106
    w = 150 * RPM
    p = P(20, 60, 120, 120, 60, "uniform-velocity", "simple-harmonic", w)
    check_program(p, "P106")
    st0 = classify(p, 0.0)[2][0]
    print("  C02-P106 uniform-velocity rise 20 mm in 60 deg at 150 rev/min; joins at 0 and 60 deg:")
    for jn in (0.0, 60 * DEG):
        b, a, st, kind = classify(p, jn)
        print("    %5.1f deg: dv %s m/s: %s" % (jn / DEG, g(st[0]), kind))
    ok &= judge("velocity jump m/s", st0, 0.002, [("h/beta with beta in deg", 0.02 / 60 * w)])
    # P107
    w = 400 * RPM
    T = 75 * DEG / w
    print("  C02-P107 lift 15 mm in 75 deg at 400 rev/min: T %s s, h/T %s, h/T^2 %s" % (g(T), g(0.015 / T),
                                                                                       g(0.015 / T ** 2)))
    for key in LAW_KEYS[:4]:
        p = P(15, 75, 0, 75, 210, key, key, w)
        pk = peaks_of(p)[0]
        print("    %-5s |v| %s m/s, |a| %s m/s2" % (SHORT[key], g(pk[3]), g(pk[4])))
    ok &= judge("cycloidal largest a m/s2", TAU * 0.015 / T ** 2, 0.02,
                [("SHM", PI ** 2 / 2 * 0.015 / T ** 2), ("UAR", 4 * 0.015 / T ** 2)])
    # P108
    w = 300 * RPM
    TA, TB = 90 * DEG / w, 120 * DEG / w
    aA, aB = PI ** 2 / 2 * 0.02 / TA ** 2, TAU * 0.02 / TB ** 2
    print("  C02-P108 lift 20 mm at 300 rev/min: A = SHM in 90 deg (T %s s), B = cycloidal in 120 deg (T %s s)" %
          (g(TA), g(TB)))
    ok &= judge("A largest a m/s2", aA, 0.02, [("B", aB)])
    ok &= judge("B largest a m/s2", aB, 0.02, [("A", aA), ("B over 90 deg", TAU * 0.02 / TA ** 2)])
    ok &= judge("B at 450 rev/min m/s2", aB * 2.25, 0.02, [("x 1.5 only", aB * 1.5), ("x 3.375", aB * 3.375)])
    print("  every slip listed is outside its acceptance band: %s" % ("yes" if ok else "NO"))


def block_properties():
    rule("6. Properties, boundary and seam")
    # return mirrors rise
    pr = P(20, 90, 90, 90, 90, "cycloidal", "cycloidal", 20.0)
    worst = 0.0
    for i in range(91):
        a1 = pr.a_rates(i * DEG)
        a2 = pr.a_rates((180 + i) * DEG)
        worst = max(worst, abs(a1[0] + a2[0] - 0.02) / 0.02, abs(a1[1] + a2[1]) / pr.scales()[1],
                    abs(a1[2] + a2[2]) / pr.scales()[2])
    print("  return of the same law and angle is the rise turned upside down (s_r = h - s, v_r = -v, a_r = -a), "
          "91 angles: largest departure %.2e" % worst)
    # SHM half turns = C01 flat face on the disc cam
    q = 0.010
    p = P(20, 180, 0, 180, 0, "simple-harmonic", "simple-harmonic", 10.0)
    worst = 0.0
    for i in range(73):
        th = i * 5 * DEG
        s_flat = (0.040 - q * math.cos(th)) - (0.040 - q)
        worst = max(worst, abs(p.a_at(th)[0] - s_flat))
    print("  SHM rise 180 + SHM return 180, no dwell, lift 20 mm, against C01's flat face on the disc cam "
          "(R 40, q 10 mm): largest difference %s m over 73 angles" % g(worst))
    for jn in p.joins():
        b, a, st, kind = classify(p, jn)
        print("    join %6.2f deg: dv %s, da %s, dj %s: %s" % (jn / DEG, g(st[0]), g(st[1]), g(st[2]), kind))
    # equal SHM strokes meeting with no dwell, and unequal ones
    for rise, ret in ((120, 120), (120, 90)):
        p = P(20, rise, 0, ret, 360 - rise - ret, "simple-harmonic", "simple-harmonic", 200 * RPM)
        b, a, st, kind = classify(p, rise * DEG)
        print("  SHM rise %d straight into SHM return %d, 200 rev/min: at %d deg a before %s, after %s; "
              "da %s, dj %s: %s" % (rise, ret, rise, g(b[2]), g(a[2]), g(st[1]), g(st[2]), kind))
    # uniform velocity straight into uniform velocity return
    p = P(20, 120, 0, 90, 150, "uniform-velocity", "uniform-velocity", 200 * RPM)
    b, a, st, kind = classify(p, 120 * DEG)
    print("  UV rise 120 straight into UV return 90, 200 rev/min: at 120 deg v before %s, after %s; dv %s: %s" %
          (g(b[1]), g(a[1]), g(st[0]), kind))
    # seam with no bottom dwell
    p = P(20, 180, 60, 120, 0, "cycloidal", "simple-harmonic", 200 * RPM)
    b, a, st, kind = classify(p, 0.0)
    print("  rise 180 cycloidal, dwell 60, return 120 SHM, no bottom dwell: at the seam 360/0 deg a before %s, "
          "after %s; da %s, dj %s: %s" % (g(b[2]), g(a[2]), g(st[1]), g(st[2]), kind))
    q0 = P(20, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic", 200 * RPM)
    print("  preset at 0 and at 2 pi (same position): %s | %s" %
          (", ".join(g(x) for x in q0.a_rates(0.0)), ", ".join(g(x) for x in q0.a_rates(TAU))))
    print("  preset one-sided at the joins, 1e-9 rad either side (boundary tests):")
    for jn in (0.0, 120 * DEG, 180 * DEG, 270 * DEG):
        lo = q0.a_rates(jn - 1e-9 if jn > 0 else TAU - 1e-9)
        hi = q0.a_rates(jn + 1e-9)
        print("    %6.1f deg -1e-9: v %s a %s | +1e-9: v %s a %s" % (jn / DEG, g(lo[1]), g(lo[2]), g(hi[1]), g(hi[2])))


def block_starter_and_chapter():
    rule("7. Starter hand-check (C02-F0) and the chapter cam's return")
    h, b, w, u = 0.02, PI, 10.0, 0.5
    p = Program(h, b, 0.0, b, 0.0, "simple-harmonic", "simple-harmonic", w)
    s, v, a, j = p.a_rates(u * b)
    sb, vb, ab, jb = p.b_rates(u * b)
    print("  SHM h=0.02 m, beta=pi, w=10 rad/s, u=0.5: method A s %s m, v %s m/s, a %s m/s2, j %s m/s3" %
          (g(s), g(v), g(a), g(j)))
    print("                                          method B1 s %s m, v %s m/s, a %s m/s2, j %s m/s3" %
          (g(sb), g(vb), g(ab), g(jb)))
    print("  starter: s = .01, v = .1, a = 0 (correct; a is zero to rounding, |a| < 1e-15)")
    w = 200 * RPM
    Tr = 90 * DEG / w
    print("  chapter cam return 90 deg SHM at 200 rev/min: T %s s, |v| %s m/s, |a| %s m/s2, finite |j| %s m/s3" %
          (g(Tr), g(PI / 2 * 0.02 / Tr), g(PI ** 2 / 2 * 0.02 / Tr ** 2), g(PI ** 3 / 2 * 0.02 / Tr ** 3)))


KEYS = ("lift", "riseAngle", "topDwell", "returnAngle", "bottomDwell", "riseLaw", "returnLaw", "camSpeed")


def validate(raw):
    """The input rules of SSOT 2.4, written here as a second statement of them (not application code).
    Returns 'valid' or the first failing code, checked in the order of SSOT 2.6."""
    if set(raw) != set(KEYS):
        return "unknown-key" if set(raw) - set(KEYS) else "missing-key"
    for k in KEYS:
        v = raw[k]
        if k.endswith("Law"):
            if v not in LAW_KEYS:
                return "unknown-law"
        elif not isinstance(v, float) or not math.isfinite(v):
            return "not-a-number"
    if not (0.001 <= raw["lift"] <= 0.100):
        return "lift-range"
    if not (10 * DEG - 1e-12 <= raw["riseAngle"] <= 340 * DEG + 1e-12):
        return "rise-range"
    if not (10 * DEG - 1e-12 <= raw["returnAngle"] <= 340 * DEG + 1e-12):
        return "return-range"
    if raw["topDwell"] < 0.0 or raw["bottomDwell"] < 0.0:
        return "dwell-negative"
    total = raw["riseAngle"] + raw["topDwell"] + raw["returnAngle"] + raw["bottomDwell"]
    if abs(total - TAU) > 1e-9:
        return "angles-sum"
    if not (0.1 <= raw["camSpeed"] <= 200.0):
        return "speed-range"
    return "valid"


def query_ok(th):
    return isinstance(th, float) and math.isfinite(th) and 0.0 <= th <= TAU


def block_invalid():
    rule("8. Invalid and boundary inputs, judged by the rules of SSOT 2.4 restated in validate() above")
    base = dict(lift=0.02, riseAngle=120 * DEG, topDwell=60 * DEG, returnAngle=90 * DEG, bottomDwell=90 * DEG,
                riseLaw="simple-harmonic", returnLaw="simple-harmonic", camSpeed=200 * RPM)

    def var(**kw):
        d = dict(base)
        for k, v in kw.items():
            if v is None:
                d.pop(k)
            else:
                d[k] = v
        return d
    cases = [
        ("preset", var()),
        ("angles add to 350 deg (bottom dwell 80)", var(bottomDwell=80 * DEG)),
        ("angles add to 360 deg + 2e-9 rad", var(bottomDwell=90 * DEG + 2e-9)),
        ("angles add to 360 deg + 5e-10 rad", var(bottomDwell=90 * DEG + 5e-10)),
        ("rise 9 deg (top dwell 171)", var(riseAngle=9 * DEG, topDwell=171 * DEG)),
        ("rise 10 deg (top dwell 170)", var(riseAngle=10 * DEG, topDwell=170 * DEG)),
        ("return 341 deg, rise 19, dwells 0", var(riseAngle=19 * DEG, topDwell=0.0, returnAngle=341 * DEG,
                                                 bottomDwell=0.0)),
        ("top dwell -10 deg (bottom 100)", var(topDwell=-10 * DEG, bottomDwell=160 * DEG)),
        ("both dwells 0 (rise 180, return 180)", var(riseAngle=PI, topDwell=0.0, returnAngle=PI, bottomDwell=0.0)),
        ("lift 0", var(lift=0.0)),
        ("lift 0.001 m", var(lift=0.001)),
        ("lift 0.1001 m", var(lift=0.1001)),
        ("cam speed 0", var(camSpeed=0.0)),
        ("cam speed -20.9 rad/s", var(camSpeed=-20.9)),
        ("cam speed 200 rad/s", var(camSpeed=200.0)),
        ("cam speed 200.5 rad/s", var(camSpeed=200.5)),
        ("rise law 'parabolic'", var(riseLaw="parabolic")),
        ("lift NaN", var(lift=float("nan"))),
        ("cam speed infinite", var(camSpeed=float("inf"))),
        ("extra key 'offset'", dict(base, offset=0.0)),
        ("missing key 'camSpeed'", var(camSpeed=None)),
    ]
    for name, raw in cases:
        print("  %-42s -> %s" % (name, validate(raw)))
    for th in (-0.1, 0.0, TAU, TAU + 1e-9, 7.0, float("nan")):
        print("  query theta = %-22s -> %s" % (g(th), "valid" if query_ok(th) else "unsupported angle-out-of-range"))
    p = P(20, 10, 0, 340, 10, "simple-harmonic", "uniform-velocity", 0.1)   # extremes, valid
    check_program(p, "extreme")
    pk = peaks_of(p)
    print("  extremes valid: lift 20 mm, rise 10 SHM, return 340 UV, w 0.1 rad/s: rise |a| %s m/s2, return |v| %s m/s"
          % (g(pk[0][4]), g(pk[1][3])))
    p = P(100, 340, 10, 10, 0, "cycloidal", "polynomial-345", 200.0)
    check_program(p, "extreme2")
    pk = peaks_of(p)
    print("  extremes valid: lift 100 mm, rise 340 CYC, return 10 P345, w 200 rad/s: return |a| %s m/s2, "
          "finite |j| %s m/s3" % (g(pk[1][4]), g(pk[1][5])))


# Values printed by chapters/CH04-cams/reference/ch04_reference_output.txt that the SSOT cites:
# (line, label, printed text, value, format)
def chapter_checks():
    w = 200 * RPM
    T = 120 * DEG / w
    h = 0.02
    def pr(key):          # rise only, then dwell for the rest of the turn, as the chapter script prints it
        return Program(h, 120 * DEG, 240 * DEG, 0.0, 0.0, key, key, w)
    rows = []
    rows += [(5, "starter s", "0.010000", 0.01, "%.6f"), (5, "starter v", "0.100000", 0.1, "%.6f")]
    for line, key in ((13, "uniform-velocity"), (15, "simple-harmonic"), (17, "uniform-acceleration"),
                      (19, "cycloidal"), (21, "polynomial-345")):
        cv, ca, cj = PEAK[key]
        rows += [(line, SHORT[key] + " peak f'", None, cv, "%.6f"), (line, SHORT[key] + " peak f''", None, ca, "%.6f"),
                 (line, SHORT[key] + " peak f'''", None, cj, "%.6f")]
    rows += [(23, "P345 u of peak f''", "0.211325", (3 - math.sqrt(3)) / 6, "%.6f")]
    rows += [(26, "cam speed", "20.943951", w, "%.6f"), (26, "rise time", "0.100000", T, "%.6f")]
    printed = {13: ("1.000000", "0.000000", "0.000000"), 15: ("1.570796", "4.934802", "15.503138"),
               17: ("2.000000", "4.000000", "0.000000"), 19: ("2.000000", "6.283185", "39.478418"),
               21: ("1.875000", "5.773503", "60.000000")}
    out = []
    for line, label, txt, val, fmt in rows:
        if txt is None:
            k = {"f'": 0, "f''": 1, "f'''": 2}[label.split()[-1]]
            txt = printed[line][k]
        out.append((line, label, txt, fmt % val))
    for line, key, pv, pa, pj in ((28, "uniform-velocity", "0.2000", "0.0000", "0.00"),
                                  (29, "simple-harmonic", "0.3142", "9.8696", "310.06"),
                                  (30, "uniform-acceleration", "0.4000", "8.0000", "0.00"),
                                  (31, "cycloidal", "0.4000", "12.5664", "789.57"),
                                  (32, "polynomial-345", "0.3750", "11.5470", "1200.00")):
        cv, ca, cj = PEAK[key]
        out += [(line, SHORT[key] + " peak v", pv, "%.4f" % (cv * h / T)),
                (line, SHORT[key] + " peak a", pa, "%.4f" % (ca * h / T ** 2)),
                (line, SHORT[key] + " peak j", pj, "%.2f" % (cj * h / T ** 3))]
    table = {34: ("uniform-velocity", (("5.0000", "0.2000", "+0.0000"), ("10.0000", "0.2000", "+0.0000"),
                                       ("15.0000", "0.2000", "+0.0000"))),
             35: ("simple-harmonic", (("2.9289", "0.2221", "+6.9789"), ("10.0000", "0.3142", "+0.0000"),
                                      ("17.0711", "0.2221", "-6.9789"))),
             36: ("uniform-acceleration", (("2.5000", "0.2000", "+8.0000"), ("10.0000", "0.4000", "-8.0000"),
                                           ("17.5000", "0.2000", "-8.0000"))),
             37: ("cycloidal", (("1.8169", "0.2000", "+12.5664"), ("10.0000", "0.4000", "+0.0000"),
                                ("18.1831", "0.2000", "-12.5664"))),
             38: ("polynomial-345", (("2.0703", "0.2109", "+11.2500"), ("10.0000", "0.3750", "+0.0000"),
                                     ("17.9297", "0.2109", "-11.2500")))}
    for line, (key, vals) in table.items():
        p = pr(key)
        for d, (ts, tv, ta) in zip((30, 60, 90), vals):
            s, v, a, j = p.a_rates(d * DEG)
            out += [(line, "%s %d deg s" % (SHORT[key], d), ts, "%.4f" % (s / MM)),
                    (line, "%s %d deg v" % (SHORT[key], d), tv, "%.4f" % v),
                    (line, "%s %d deg a" % (SHORT[key], d), ta, ("%+.4f" % a).replace("-0.0000", "+0.0000"))]
    Tr = 90 * DEG / w
    out += [(44, "return time", "0.0750", "%.4f" % Tr), (44, "return peak v", "0.4189", "%.4f" % (PI / 2 * h / Tr)),
            (44, "return peak a", "17.5460", "%.4f" % (PI ** 2 / 2 * h / Tr ** 2))]
    # cases
    w1 = 240 * RPM
    p = P(30, 150, 30, 90, 90, "simple-harmonic", "simple-harmonic", w1)
    s, v, a, j = p.a_rates(50 * DEG)
    T1 = 150 * DEG / w1
    out += [(47, "W1 w", "25.1327", "%.4f" % w1), (47, "W1 T", "0.104167", "%.6f" % T1),
            (48, "W1 s", "7.5000", "%.4f" % (s / MM)), (48, "W1 v", "0.3918", "%.4f" % v),
            (48, "W1 a", "6.8219", "%.4f" % a), (48, "W1 peak v", "0.4524", "%.4f" % (PI / 2 * 0.03 / T1)),
            (48, "W1 peak a", "13.6437", "%.4f" % (PI ** 2 / 2 * 0.03 / T1 ** 2))]
    p = P(36, 90, 90, 90, 90, "uniform-acceleration", "uniform-acceleration", 15.0)
    T2 = 90 * DEG / 15.0
    for line, d, ts, tv, ta in ((50, 30, "8.0000", "0.4584", "+13.1312"), (51, 60, "28.0000", "0.4584", "-13.1312")):
        s, v, a, j = p.a_rates(d * DEG)
        out += [(line, "W2 %d s" % d, ts, "%.4f" % (s / MM)), (line, "W2 %d v" % d, tv, "%.4f" % v),
                (line, "W2 %d a" % d, ta, "%+.4f" % a)]
    out += [(49, "W2 T", "0.104720", "%.6f" % T2), (52, "W2 peak v", "0.6875", "%.4f" % (2 * 0.036 / T2))]
    w3 = 300 * RPM
    T3 = 100 * DEG / w3
    p = P(25, 100, 80, 100, 80, "cycloidal", "cycloidal", w3)
    s, v, a, j = p.a_rates(25 * DEG)
    out += [(53, "P1 w", "31.4159", "%.4f" % w3), (53, "P1 T", "0.055556", "%.6f" % T3),
            (54, "P1 s", "2.2711", "%.4f" % (s / MM)), (54, "P1 v", "0.4500", "%.4f" % v),
            (54, "P1 a", "50.8938", "%.4f" % a), (54, "P1 peak v", "0.9000", "%.4f" % (2 * 0.025 / T3)),
            (54, "P1 peak j", "5756.0", "%.1f" % (TAU ** 2 * 0.025 / T3 ** 3))]
    p = P(16, 90, 45, 135, 90, "simple-harmonic", "uniform-acceleration", 12.0)
    for line, d, ts, tv, ta in ((56, 60, "12.0000", "+0.1663", "-2.3040"), (58, 180, "12.4444", "-0.1086", "-1.6600"),
                                (59, 240, "1.5802", "-0.0724", "+1.6600")):
        s, v, a, j = p.a_rates(d * DEG)
        out += [(line, "P2 %d s" % d, ts, "%.4f" % (s / MM)), (line, "P2 %d v" % d, tv, "%+.4f" % v),
                (line, "P2 %d a" % d, ta, "%+.4f" % a)]
    Tr2, Tf2 = 90 * DEG / 12, 135 * DEG / 12
    out += [(60, "P2 rise time", "0.130900", "%.6f" % Tr2), (60, "P2 return time", "0.196350", "%.6f" % Tf2),
            (60, "P2 rise peak v", "0.1920", "%.4f" % (PI / 2 * 0.016 / Tr2)),
            (60, "P2 rise peak a", "4.6080", "%.4f" % (PI ** 2 / 2 * 0.016 / Tr2 ** 2)),
            (60, "P2 return peak v", "0.1630", "%.4f" % (2 * 0.016 / Tf2)),
            (60, "P2 return peak a", "1.6600", "%.4f" % (4 * 0.016 / Tf2 ** 2))]
    return out


def block_chapter_digits():
    rule("10. Chapter values cited by the SSOT: printed text of ch04_reference_output.txt against this script")
    rows = chapter_checks()
    bad = 0
    for line, label, txt, mine in rows:
        same = txt == mine
        bad += 0 if same else 1
        if not same:
            print("  MISMATCH ch04 L%d %s: chapter %s, here %s" % (line, label, txt, mine))
    print("  %d of %d cited values print the same digits" % (len(rows) - bad, len(rows)))


def block_worst():
    rule("9. Largest disagreement between methods, per quantity (relative to its natural scale)")
    for q in ORDER:
        print("  %.2e  %s" % (WORST[q], q))


def main():
    sys.stdout.reconfigure(newline="\n")      # line-feed endings on every platform, so runs compare byte for byte
    print("C02 follower motion laws reference run (c02_reference.py). SI unless stated; full precision is the "
          "shortest repr that round-trips.")
    block_laws()
    block_preset()
    block_rise_laws()
    block_cases()
    block_items()
    block_properties()
    block_starter_and_chapter()
    block_invalid()
    block_worst()
    block_chapter_digits()
    block_shape()
    block_lesson_slips()


def block_shape():
    """SSOT revision 0.3, output `shape` (adopted from C04's alternative E2): the program divided by its lift.
    Every law is linear in h, so s/h and its slopes depend on the angles and laws only."""
    rule("11. Program shape s/h, s'/h, s''/h, s'''/h (revision 0.3): independent of the lift, equal to the unit laws")
    worst = 0.0
    for laws in (("simple-harmonic", "simple-harmonic"), ("cycloidal", "uniform-acceleration"), ("polynomial-345", "cycloidal")):
        pa = P(20, 120, 60, 90, 90, laws[0], laws[1], 200 * RPM)
        pb = P(50, 120, 60, 90, 90, laws[0], laws[1], 200 * RPM)
        for d in range(0, 360, 5):
            xa = [x / pa.h for x in pa.a_at(d * DEG)]
            xb = [x / pb.h for x in pb.a_at(d * DEG)]
            worst = max(worst, max(abs(p - q) for p, q in zip(xa, xb)))
    print("  chapter angles, three law pairs, lifts 20 and 50 mm, 72 angles: largest difference of the shape %.2e" % worst)
    pa = P(20, 120, 60, 90, 90, "simple-harmonic", "simple-harmonic", 200 * RPM)
    for d in (30, 60, 200, 225):
        sh = [x / pa.h for x in pa.a_at(d * DEG)]
        if d < 120:
            u, b, sign, base = d / 120.0, 120 * DEG, 1.0, 0.0
        else:
            u, b, sign, base = (d - 180) / 90.0, 90 * DEG, -1.0, 1.0
        f = a_law("simple-harmonic", u)
        direct = [base + sign * f[0], sign * f[1] / b, sign * f[2] / b ** 2, sign * f[3] / b ** 3]
        diff = max(abs(p - q) for p, q in zip(sh, direct))
        print("  preset at %3d deg: shape %s, %s, %s, %s (per rad^n); unit law directly: difference %.1e"
              % (d, g(sh[0]), g(sh[1]), g(sh[2]), g(sh[3]), diff))
        assert diff < 1e-12
    print("  a consumer with another amplitude (C04: a swing in rad) multiplies the shape by it; no lift enters")


def block_lesson_slips():
    """SSOT revision 0.3: the numbers named in the feedback of draft/content.md, printed so that every number of the
    lesson can be found in this output, each checked against the answer rule of SSOT 3.6."""
    rule("12. Lesson feedback numbers (draft/content.md): every slip named, with its answer and the rule of 3.6")
    rows = []
    w = 180 * RPM
    rows += [("C02-P101 rise time: the 30 deg dwell", 30 * DEG / w, 150 * DEG / w, 0.0002, 0.01),
             ("C02-P101 return time: one turn", TAU / w, 120 * DEG / w, 0.0002, 0.01),
             ("C02-P101 lowest again: start of the return", 180.0, 300.0, 0.5, 0.0)]
    wn = 90 * DEG / 0.05
    rows += [("C02-P102 speed given in rad/s", wn, wn / RPM, 0.5, 0.01),
             ("C02-P102 speed four times too large", 1200.0, wn / RPM, 0.5, 0.01),
             ("C02-P102 dwell given the rise time", 0.05, 45 * DEG / wn, 0.0002, 0.01)]
    p = P(22, 120, 80, 100, 60, "cycloidal", "simple-harmonic", 150 * RPM)
    s, v, a, j = p.a_rates(240 * DEG)
    rows += [("C02-P103 s by the rise formula h f(u)", 22 * a_law("simple-harmonic", 0.4)[0], s / MM, 0.02, 0.01),
             ("C02-P103 v with its sign lost", -v, v, 0.002, 0.01),
             ("C02-P103 a with its sign lost", -a, a, 0.02, 0.01),
             ("C02-P103 v with the angle left in degrees", v * DEG, v, 0.002, 0.01)]
    p = P(28, 140, 40, 140, 40, "uniform-acceleration", "uniform-acceleration", 250 * RPM)
    pk = peaks_of(p)[0]
    T = pk[2]
    rows += [("C02-P104 largest v given as h/T", 0.028 / T, pk[3], 0.002, 0.01),
             ("C02-P104 a given as 2h/T^2", 2 * 0.028 / T ** 2, pk[4], 0.02, 0.01),
             ("C02-P104 s(105) by the first-half formula", 2 * 0.75 ** 2 * 28, p.a_at(105 * DEG)[0] / MM, 0.02, 0.01),
             ("C02-P104 angle of largest v: end of rise", 140.0, 70.0, 0.5, 0.0)]
    p = P(18, 100, 60, 120, 80, "cycloidal", "simple-harmonic", 240 * RPM)
    rows += [("C02-P105 jump given the cycloidal largest a", TAU * 0.018 / (100 * DEG / (240 * RPM)) ** 2,
              abs(classify(p, 160 * DEG)[2][1]), 0.02, 0.01)]
    w = 150 * RPM
    rows += [("C02-P106 jump with the angle left in degrees", 0.02 / 60 * w, 0.02 / (60 * DEG) * w, 0.002, 0.01)]
    T = 75 * DEG / (400 * RPM)
    rows += [("C02-P107 cycloidal given the SHM value", PI ** 2 / 2 * 0.015 / T ** 2, TAU * 0.015 / T ** 2, 0.02, 0.01),
             ("C02-P107 cycloidal given the UAR value", 4 * 0.015 / T ** 2, TAU * 0.015 / T ** 2, 0.02, 0.01)]
    TA, TB = 90 * DEG / (300 * RPM), 120 * DEG / (300 * RPM)
    aB = TAU * 0.02 / TB ** 2
    rows += [("C02-P108 B at 450 rev/min scaled by 1.5", aB * 1.5, aB * 2.25, 0.02, 0.01),
             ("C02-P108 B taken over 90 deg", TAU * 0.02 / TA ** 2, aB, 0.02, 0.01)]
    p = P(25, 100, 80, 100, 80, "cycloidal", "cycloidal", 300 * RPM)
    s, v, a, j = p.a_rates(25 * DEG)
    rows += [("C02-P003 v at 25 deg given the value at 50 deg", p.a_rates(50 * DEG)[1], v, 0.002, 0.01),
             ("C02-P003 a at 25 deg given the value at 50 deg", 0.0, a, 0.02, 0.01)]
    p = P(16, 90, 45, 135, 90, "simple-harmonic", "uniform-acceleration", 12.0)
    s, v, a, j = p.a_rates(180 * DEG)
    rows += [("C02-P004 v at 180 deg with its sign lost", -v, v, 0.002, 0.01),
             ("C02-P004 a at 180 deg with its sign lost", -a, a, 0.02, 0.01)]
    p = P(12, 60, 0, 60, 240, "cycloidal", "cycloidal", 250 * RPM)
    a250 = peaks_of(p)[0][4]
    rows += [("C02-P008 cycloidal at 250 rev/min halved, not quartered", 2 * a250, a250, 0.02, 0.01)]
    bad = 0
    for name, slip, ans, atol, rtol in rows:
        ok = abs(slip - ans) > atol + rtol * abs(ans)
        bad += 0 if ok else 1
        print("  %-55s slip %-22s answer %-22s rejected: %s" % (name, g(slip), g(ans), "yes" if ok else "NO"))
    assert bad == 0
    print("  every slip named in the lesson is rejected by the answer rule: yes (%d slips)" % len(rows))


if __name__ == "__main__":
    main()
