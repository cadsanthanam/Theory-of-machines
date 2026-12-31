#!/usr/bin/env python3
"""D10 Dynamic link forces: topic-local independent reference numbers.

Specification: topics/D10-dynamic-link-forces/SSOT.md (revision 0.3, draft, 24 December 2026).

Python 3.11 standard library only. Nothing here imports, copies or calls the application's code,
the chapter reference script (chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py) or any
other script. Every fixture value and every answer of the specification is printed below at full
precision (15 significant figures). Wherever the physics allows, each number is found by two
independent routes and the largest disagreement per quantity is printed in the last section.

Routes (named in each comparison):
  angle   closed-form kinematics in angle form: Freudenstein's equation for the rocker angle,
          then complex-number loop equations for speeds and accelerations
  jet     the vector circle-intersection pose carried through truncated Taylor arithmetic
          (value, first and second coefficient), which gives exact derivatives without
          finite differences
  solve   Newton-Euler for the three moving links as one 9 x 9 linear system, Gaussian
          elimination with partial pivoting
  hand    the taught order: d'Alembert inertia force and couple, moments of the rocker about O4
          and of the coupler about A give the pin force at B, then force sums link by link
  power   power balance: T w2 + M4 w4 + sum(m g . vG) = sum(m aG . vG + I al w), all in
          closed form (no difference quotient)
  vwork   virtual work for the slow-turning limit: T = -(M4 w4 + sum(m g . vG)) / w2 with the
          speed ratios at 1 rad/s
  direct  the force of the moving links on the frame from sum(m g - m aG)
  golden  golden-section search for an extreme of T over a turn
  slope   bisection on the sign of a central-difference slope of T, a second search

Run (Windows):   py -3.11 -B d10_reference.py --write     (writes d10_reference_output.txt)
                 py -3.11 -B d10_reference.py --check     (compares with the committed output)
                 py -3.11 -B d10_reference.py --fixtures  (writes ../draft/fixtures.json)
Run (elsewhere): python3 -B with the same options. With no option the output goes to the screen.

Conventions (SSOT section 2.1): SI inside; the K01 four-bar frame K-xy-ccw-v1 (O2 at the origin,
O4 at (g, 0), x right, y up, angles counter-clockwise positive) with +z out of the drawing;
open assembly (B on the left of the directed line from A to O4); gravity along -y in a vertical
plane, g = 9.80665 m/s^2; F_ij is the force of link i on link j (1 frame, 2 crank, 3 coupler,
4 rocker); T is the torque on the crank from its shaft, M4 the external couple on the rocker,
both counter-clockwise positive. The output is plain ASCII and deterministic.
"""
import cmath
import json
import math
import os
import sys

G0 = 9.80665
DEG = math.pi / 180.0
TAU = 2.0 * math.pi

WORST = {}            # quantity -> [largest relative disagreement, routes]
CITES = []            # (line, printed, recomputed, same digits)
OUT = []              # the lines of the output, so that line n is OUT[n - 1]
KEPT = {}             # name -> (value, number of the line that printed it), for --fixtures
CASES = {}            # fixture name -> the case that was solved, for --fixtures

HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d10_reference_output.txt")
FIXFILE = os.path.normpath(os.path.join(HERE, "..", "draft", "fixtures.json"))


def emit(text=""):
    OUT.extend(str(text).split("\n"))


def keep(name, value):
    """Remember a value and the number of the output line just emitted (read by --fixtures)."""
    KEPT[name] = (value, len(OUT))


# ----------------------------------------------------------------------------- output helpers

def full(x):
    """15 significant figures; -0 shown as 0."""
    if x == 0 or abs(x) < 1e-300:
        return "0"
    out = f"{x:.15g}"
    return "0" if out in ("-0", "0") else out


def vec(v):
    return f"({full(v[0])}, {full(v[1])})"


def line(label, value):
    emit(f"  {label:<58} {value}")
    return len(OUT)


def header(title):
    emit()
    emit("=" * 78)
    emit(title)
    emit("=" * 78)


def agree(qty, routes, a, b, scale):
    rel = abs(a - b) / scale if scale > 0 else abs(a - b)
    if qty not in WORST or rel > WORST[qty][0]:
        WORST[qty] = [rel, routes]
    return rel


def agree_v(qty, routes, p, q, scale):
    return max(agree(qty, routes, p[0], q[0], scale), agree(qty, routes, p[1], q[1], scale))


def cite(ln, printed, value, n=6):
    """A value printed by the chapter output at line ln with %.ng: recompute and compare digits."""
    mine = f"{value:.{n}g}"
    if mine in ("-0",):
        mine = "0"
    CITES.append((ln, printed, mine, mine == printed))


# ----------------------------------------------------------------------------- truncated Taylor numbers

class Jet:
    """f(t0 + h) = c0 + c1 h + c2 h^2, kept to second order."""
    __slots__ = ("c0", "c1", "c2")

    def __init__(self, c0, c1=0.0, c2=0.0):
        self.c0, self.c1, self.c2 = float(c0), float(c1), float(c2)

    @staticmethod
    def lift(x):
        return x if isinstance(x, Jet) else Jet(x)

    def __add__(self, o):
        o = Jet.lift(o)
        return Jet(self.c0 + o.c0, self.c1 + o.c1, self.c2 + o.c2)
    __radd__ = __add__

    def __neg__(self):
        return Jet(-self.c0, -self.c1, -self.c2)

    def __sub__(self, o):
        return self + (-Jet.lift(o))

    def __rsub__(self, o):
        return Jet.lift(o) - self

    def __mul__(self, o):
        o = Jet.lift(o)
        return Jet(self.c0 * o.c0, self.c0 * o.c1 + self.c1 * o.c0,
                   self.c0 * o.c2 + self.c1 * o.c1 + self.c2 * o.c0)
    __rmul__ = __mul__

    def __truediv__(self, o):
        o = Jet.lift(o)
        q0 = self.c0 / o.c0
        q1 = (self.c1 - q0 * o.c1) / o.c0
        q2 = (self.c2 - q0 * o.c2 - q1 * o.c1) / o.c0
        return Jet(q0, q1, q2)

    def __rtruediv__(self, o):
        return Jet.lift(o) / self


def jsqrt(x):
    s0 = math.sqrt(x.c0)
    s1 = x.c1 / (2 * s0)
    return Jet(s0, s1, (x.c2 - s1 * s1) / (2 * s0))


def jcos(x):
    c, s = math.cos(x.c0), math.sin(x.c0)
    return Jet(c, -s * x.c1, -s * x.c2 - c * x.c1 * x.c1 / 2)


def jsin(x):
    c, s = math.cos(x.c0), math.sin(x.c0)
    return Jet(s, c * x.c1, c * x.c2 - s * x.c1 * x.c1 / 2)


def jatan2(y, x):
    """atan2 of two jets: f0 + atan(u), u = (x0 y - y0 x)/(x0 x + y0 y), u(0) = 0, atan u = u + O(u^3)."""
    f0 = math.atan2(y.c0, x.c0)
    u = (x.c0 * y - y.c0 * x) / (x.c0 * x + y.c0 * y)
    return Jet(f0, u.c1, u.c2)


# ----------------------------------------------------------------------------- kinematics, route "angle"

def kin_angle(geo, th2, w2):
    """Closed form in angle form. Returns pose, speeds, accelerations and mass-centre quantities.
    Rocker angle from Freudenstein's equation K1 cos t4 - K2 cos t2 + K3 = cos(t2 - t4), written as a
    quadratic in tan(t4/2); the open root is the one that puts B on the left of the line A -> O4."""
    a, b, c, g = geo
    K1, K2, K3 = g / a, g / c, (a * a - b * b + c * c + g * g) / (2 * a * c)
    Aq = math.cos(th2) - K1 - K2 * math.cos(th2) + K3
    Bq = -2.0 * math.sin(th2)
    Cq = K1 - (K2 + 1.0) * math.cos(th2) + K3
    disc = Bq * Bq - 4 * Aq * Cq
    if disc < 0:
        return None
    A = (a * math.cos(th2), a * math.sin(th2))
    cands = []
    for sgn in (1.0, -1.0):
        if abs(Aq) > 1e-14:
            t = (-Bq + sgn * math.sqrt(disc)) / (2 * Aq)
            t4 = 2 * math.atan(t)
        else:
            t4 = 2 * math.atan(-Cq / Bq) if sgn > 0 else math.pi
        B = (g + c * math.cos(t4), c * math.sin(t4))
        side = (g - A[0]) * (B[1] - A[1]) - (0.0 - A[1]) * (B[0] - A[0])
        cands.append((side, t4, B))
    side, t4, B = max(cands, key=lambda s: s[0])
    t3 = math.atan2(B[1] - A[1], B[0] - A[0])
    e2, e3, e4 = cmath.exp(1j * th2), cmath.exp(1j * t3), cmath.exp(1j * t4)
    s34 = math.sin(t3 - t4)
    w3 = a * w2 * math.sin(t4 - th2) / (b * s34)
    w4 = a * w2 * math.sin(th2 - t3) / (c * math.sin(t4 - t3))
    R = a * (-w2 * w2) * e2 - b * w3 * w3 * e3 + c * w4 * w4 * e4   # steady crank: al2 = 0
    al3 = (R * cmath.exp(-1j * t4)).real / (b * s34)
    al4 = -(R * cmath.exp(-1j * t3)).real / (c * math.sin(t4 - t3))
    zA, zB = complex(*A), complex(*B)
    vA = 1j * w2 * zA
    aA = -w2 * w2 * zA
    rG3 = (zB - zA) / 2
    vG3 = vA + 1j * w3 * rG3
    aG3 = aA + (1j * al3 - w3 * w3) * rG3
    rG4 = (zB - g) / 2
    vG4 = 1j * w4 * rG4
    aG4 = (1j * al4 - w4 * w4) * rG4
    vB = 1j * w4 * (zB - g)
    aB = (1j * al4 - w4 * w4) * (zB - g)
    tup = lambda z: (z.real, z.imag)
    return dict(A=A, B=B, t3=t3, t4=t4, w3=w3, w4=w4, al3=al3, al4=al4,
                G3=tup((zA + zB) / 2), G4=tup((zB + g) / 2),
                vA=tup(vA), vB=tup(vB), aA=tup(aA), aB=tup(aB),
                vG3=tup(vG3), vG4=tup(vG4), aG3=tup(aG3), aG4=tup(aG4), det=s34)


# ----------------------------------------------------------------------------- kinematics, route "jet"

def kin_jet(geo, th2, w2):
    """Vector circle intersection (B = A + x u + h J(u)) carried in Taylor arithmetic in the crank
    angle; speeds are c1 w2, accelerations 2 c2 w2^2 (steady crank)."""
    a, b, c, g = geo
    t = Jet(th2, 1.0, 0.0)
    Ax, Ay = a * jcos(t), a * jsin(t)
    Dx, Dy = g - Ax, -Ay
    d2 = Dx * Dx + Dy * Dy
    d = jsqrt(d2)
    x = (b * b - c * c + d2) / (2 * d)
    hh = b * b - x * x
    if hh.c0 < 0:
        return None
    h = jsqrt(hh)
    ux, uy = Dx / d, Dy / d
    Bx = Ax + x * ux - h * uy
    By = Ay + x * uy + h * ux
    t3 = jatan2(By - Ay, Bx - Ax)
    t4 = jatan2(By, Bx - g)
    G3x, G3y = (Ax + Bx) / 2, (Ay + By) / 2
    G4x, G4y = (Bx + g) / 2, By / 2
    v = lambda j: j.c1 * w2
    ac = lambda j: 2 * j.c2 * w2 * w2
    return dict(A=(Ax.c0, Ay.c0), B=(Bx.c0, By.c0), w3=v(t3), w4=v(t4), al3=ac(t3), al4=ac(t4),
                G3=(G3x.c0, G3y.c0), G4=(G4x.c0, G4y.c0),
                vB=(v(Bx), v(By)), aB=(ac(Bx), ac(By)),
                vG3=(v(G3x), v(G3y)), vG4=(v(G4x), v(G4y)),
                aG3=(ac(G3x), ac(G3y)), aG4=(ac(G4x), ac(G4y)))


def kin_quasistatic(geo, th2, route=kin_angle):
    """Slow-turning limit (w2 -> 0): the pose, speed ratios at 1 rad/s, every acceleration zero."""
    K = route(geo, th2, 1.0)
    if K is None:
        return None
    Q = dict(K)
    for key in ("al3", "al4"):
        Q[key] = 0.0
    for key in ("aG3", "aG4", "aA", "aB"):
        if key in Q:
            Q[key] = (0.0, 0.0)
    Q["ratio"] = True          # speeds in this record are per unit crank speed
    return Q


# ----------------------------------------------------------------------------- forces

def cross(p, q):
    return p[0] * q[1] - p[1] * q[0]


def gauss(M, r):
    """Gaussian elimination with partial pivoting; returns (x, determinant)."""
    n = len(r)
    A = [row[:] + [r[i]] for i, row in enumerate(M)]
    det = 1.0
    for k in range(n):
        p = max(range(k, n), key=lambda i: abs(A[i][k]))
        if A[p][k] == 0.0:
            return None, 0.0
        if p != k:
            A[k], A[p] = A[p], A[k]
            det = -det
        det *= A[k][k]
        for i in range(k + 1, n):
            f = A[i][k] / A[k][k]
            for j in range(k, n + 1):
                A[i][j] -= f * A[k][j]
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = (A[i][n] - sum(A[i][j] * x[j] for j in range(i + 1, n))) / A[i][i]
    return x, det


def forces_solve(case, K):
    """9 x 9 Newton-Euler. Unknowns F12x, F12y, F32x, F32y, F43x, F43y, F14x, F14y, T."""
    a, b, c, g = case["geo"]
    gv = (0.0, -G0) if case["vertical"] else (0.0, 0.0)
    m2, m3, I3, m4, I4, M4 = case["m2"], case["m3"], case["I3"], case["m4"], case["I4"], case["M4"]
    A, B, G3, G4, O4 = K["A"], K["B"], K["G3"], K["G4"], (g, 0.0)
    M, r = [], []

    def eq(coefs, rhs):
        row = [0.0] * 9
        for i, v in coefs:
            row[i] += v
        M.append(row)
        r.append(rhs)
    # crank (G at O2, steady): F12 + F32 + m2 g = 0; moments about O2: A x F32 + T = 0
    eq([(0, 1), (2, 1)], -m2 * gv[0])
    eq([(1, 1), (3, 1)], -m2 * gv[1])
    eq([(2, -A[1]), (3, A[0]), (8, 1)], 0.0)
    # coupler: F23 + F43 + m3 g = m3 aG3 (F23 = -F32); about G3: (A-G3) x F23 + (B-G3) x F43 = I3 al3
    eq([(2, -1), (4, 1)], m3 * K["aG3"][0] - m3 * gv[0])
    eq([(3, -1), (5, 1)], m3 * K["aG3"][1] - m3 * gv[1])
    pA, pB = (A[0] - G3[0], A[1] - G3[1]), (B[0] - G3[0], B[1] - G3[1])
    eq([(2, pA[1]), (3, -pA[0]), (4, -pB[1]), (5, pB[0])], I3 * K["al3"])
    # rocker: F34 + F14 + m4 g = m4 aG4 (F34 = -F43); about G4: (B-G4) x F34 + (O4-G4) x F14 + M4 = I4 al4
    eq([(4, -1), (6, 1)], m4 * K["aG4"][0] - m4 * gv[0])
    eq([(5, -1), (7, 1)], m4 * K["aG4"][1] - m4 * gv[1])
    qB, q4 = (B[0] - G4[0], B[1] - G4[1]), (O4[0] - G4[0], O4[1] - G4[1])
    eq([(4, qB[1]), (5, -qB[0]), (6, -q4[1]), (7, q4[0])], I4 * K["al4"] - M4)
    x, det = gauss(M, r)
    if x is None:
        return None
    return dict(F12=(x[0], x[1]), F32=(x[2], x[3]), F43=(x[4], x[5]), F14=(x[6], x[7]), T=x[8], det=det)


def forces_hand(case, K):
    """The taught order with d'Alembert's inertia force (-m aG at G) and couple (-I al)."""
    a, b, c, g = case["geo"]
    gv = (0.0, -G0) if case["vertical"] else (0.0, 0.0)
    m2, m3, I3, m4, I4, M4 = case["m2"], case["m3"], case["I3"], case["m4"], case["I4"], case["M4"]
    A, B, G3, G4, O4 = K["A"], K["B"], K["G3"], K["G4"], (g, 0.0)
    P3 = (m3 * gv[0] - m3 * K["aG3"][0], m3 * gv[1] - m3 * K["aG3"][1])   # weight + inertia force, at G3
    P4 = (m4 * gv[0] - m4 * K["aG4"][0], m4 * gv[1] - m4 * K["aG4"][1])
    C3 = -I3 * K["al3"]                                                   # inertia couple
    C4 = -I4 * K["al4"] + M4                                              # inertia couple + load
    # rocker about O4: (B - O4) x (-F43) + (G4 - O4) x P4 + C4 = 0
    # coupler about A: (B - A) x F43 + (G3 - A) x P3 + C3 = 0
    u = (B[0] - O4[0], B[1] - O4[1])
    w = (B[0] - A[0], B[1] - A[1])
    k1 = cross((G4[0] - O4[0], G4[1] - O4[1]), P4) + C4      # = u x F43
    k2 = -(cross((G3[0] - A[0], G3[1] - A[1]), P3) + C3)      # = w x F43
    # u0 Fy - u1 Fx = k1 ; w0 Fy - w1 Fx = k2
    det = -u[1] * w[0] + w[1] * u[0]
    Fx = (k1 * w[0] - u[0] * k2) / det
    Fy = (-u[1] * k2 + w[1] * k1) / det
    F43 = (Fx, Fy)
    F14 = (F43[0] - P4[0], F43[1] - P4[1])
    F32 = (F43[0] + P3[0], F43[1] + P3[1])
    F12 = (-F32[0] - m2 * gv[0], -F32[1] - m2 * gv[1])
    T = -cross(A, F32)
    return dict(F12=F12, F32=F32, F43=F43, F14=F14, T=T, P3=P3, P4=P4, C3=C3, C4=C4, k1=k1, k2=k2)


def torque_power(case, K, w2):
    """T w2 + M4 w4 + sum m g . vG = sum (m aG . vG + I al w); every term closed form."""
    gv = (0.0, -G0) if case["vertical"] else (0.0, 0.0)
    m3, I3, m4, I4, M4 = case["m3"], case["I3"], case["m4"], case["I4"], case["M4"]
    dot = lambda p, q: p[0] * q[0] + p[1] * q[1]
    dKE = (m3 * dot(K["aG3"], K["vG3"]) + I3 * K["al3"] * K["w3"] +
           m4 * dot(K["aG4"], K["vG4"]) + I4 * K["al4"] * K["w4"])
    Pg = m3 * dot(gv, K["vG3"]) + m4 * dot(gv, K["vG4"])
    PM = M4 * K["w4"]
    return (dKE - Pg - PM) / w2, dKE, Pg, PM


def torque_vwork(case, Kq):
    """Slow-turning limit: virtual work with the speed ratios at 1 rad/s."""
    gv = (0.0, -G0) if case["vertical"] else (0.0, 0.0)
    dot = lambda p, q: p[0] * q[0] + p[1] * q[1]
    return -(case["M4"] * Kq["w4"] + case["m3"] * dot(gv, Kq["vG3"]) + case["m4"] * dot(gv, Kq["vG4"]))


def mk(geo_mm, th2_deg, w2, m2=0.0, m3=0.0, I3=0.0, m4=0.0, I4=0.0, vertical=False, M4=0.0):
    return dict(geo=tuple(x / 1000.0 for x in geo_mm), th2=th2_deg * DEG, th2_deg=th2_deg, w2=w2,
                m2=m2, m3=m3, I3=I3, m4=m4, I4=I4, vertical=vertical, M4=M4)


def bar(m, L):
    """Slender uniform bar about its mass centre."""
    return m * L * L / 12.0


def run(case, label="", show=True, quasi=False, key=None):
    """Solve one case by every route, record agreements, print the full-precision values."""
    geo, th2, w2 = case["geo"], case["th2"], case["w2"]
    if quasi:
        Ka, Kj = kin_quasistatic(geo, th2, kin_angle), kin_quasistatic(geo, th2, kin_jet)
    else:
        Ka, Kj = kin_angle(geo, th2, w2), kin_jet(geo, th2, w2)
    if Ka is None or Kj is None:
        return None
    sv = abs(w2) * geo[0] if not quasi else geo[0]
    sa = w2 * w2 * geo[0] if not quasi else 1.0
    sw = abs(w2) if not quasi else 1.0
    agree("D10 consumed pose (B)", "angle, jet", Ka["B"][0], Kj["B"][0], geo[0])
    agree("D10 consumed pose (B)", "angle, jet", Ka["B"][1], Kj["B"][1], geo[0])
    for q in ("w3", "w4"):
        agree("D10 consumed angular speeds", "angle, jet", Ka[q], Kj[q], sw)
    for q in ("vG3", "vG4"):
        agree_v("D10 consumed mass-centre velocities", "angle, jet", Ka[q], Kj[q], sv)
    if not quasi:
        for q in ("al3", "al4"):
            agree("D10 consumed angular accelerations", "angle, jet", Ka[q], Kj[q], w2 * w2)
        for q in ("aG3", "aG4"):
            agree_v("D10 consumed mass-centre accelerations", "angle, jet", Ka[q], Kj[q], sa)
    S = forces_solve(case, Ka)
    H = forces_hand(case, Kj)
    gscale = G0 if case["vertical"] else 0.0
    fscale = max((case["m2"] + case["m3"] + case["m4"]) * max(w2 * w2 * geo[0] if not quasi else 0.0, gscale)
                 + abs(case["M4"]) / min(geo[1], geo[2]), 1e-12)
    tscale = fscale * geo[0]
    for q in ("F12", "F32", "F43", "F14"):
        agree_v("D10 pin forces", "solve, hand", S[q], H[q], fscale)
    agree("D10 driving torque", "solve, hand", S["T"], H["T"], tscale)
    if quasi:
        Tp = torque_vwork(case, Ka)
        agree("D10 driving torque, slow-turning limit", "solve, vwork", S["T"], Tp, tscale)
        dKE = Pg = PM = None
    else:
        Tp, dKE, Pg, PM = torque_power(case, Ka, w2)
        agree("D10 driving torque", "solve, power", S["T"], Tp, tscale)
    gv = (0.0, -G0) if case["vertical"] else (0.0, 0.0)
    mt = case["m2"] + case["m3"] + case["m4"]
    shake = (-(S["F12"][0] + S["F14"][0]), -(S["F12"][1] + S["F14"][1]))
    direct = (mt * gv[0] - case["m3"] * Ka["aG3"][0] - case["m4"] * Ka["aG4"][0],
              mt * gv[1] - case["m3"] * Ka["aG3"][1] - case["m4"] * Ka["aG4"][1])
    agree_v("D10 force of the links on the frame", "solve, direct", shake, direct, fscale)
    out = dict(K=Ka, S=S, H=H, Tp=Tp, dKE=dKE, Pg=Pg, PM=PM, shake=shake)
    if key:
        CASES[key] = (dict(case), quasi)

    def note(name, value):
        if key:
            keep(f"{key}.{name}", value)
    if show:
        if label:
            emit(label)
        a, b, c, g = geo
        emit(f"  inputs: {full(a)}/{full(b)}/{full(c)}/{full(g)} m, crank {full(case['th2_deg'])} deg, "
              + ("slow-turning limit (w2 -> 0)" if quasi else f"w2 {full(w2)} rad/s") + ", "
              + ("vertical plane" if case["vertical"] else "horizontal plane") + f", M4 {full(case['M4'])} N m")
        emit(f"          m2 {full(case['m2'])} kg at O2; m3 {full(case['m3'])} kg, I3 {full(case['I3'])} kg m^2; "
              f"m4 {full(case['m4'])} kg, I4 {full(case['I4'])} kg m^2")
        line("A (m)", vec(Ka["A"]))
        note("A", Ka["A"])
        line("B (m)", vec(Ka["B"]))
        note("B", Ka["B"])
        line("G3, G4 (m)", vec(Ka["G3"]) + "; " + vec(Ka["G4"]))
        tag = " per rad/s of crank speed" if quasi else ""
        line("w3, w4 (rad/s)" + tag, f"{full(Ka['w3'])}, {full(Ka['w4'])}")
        note("w3", Ka["w3"])
        note("w4", Ka["w4"])
        line("vG3, vG4 (m/s)" + tag, vec(Ka["vG3"]) + "; " + vec(Ka["vG4"]))
        if not quasi:
            line("al3, al4 (rad/s^2)", f"{full(Ka['al3'])}, {full(Ka['al4'])}")
            note("al3", Ka["al3"])
            note("al4", Ka["al4"])
            line("aG3 (m/s^2); size", vec(Ka["aG3"]) + f"; {full(math.hypot(*Ka['aG3']))}")
            line("aG4 (m/s^2); size", vec(Ka["aG4"]) + f"; {full(math.hypot(*Ka['aG4']))}")
        fi3 = (-case["m3"] * Ka["aG3"][0], -case["m3"] * Ka["aG3"][1])
        fi4 = (-case["m4"] * Ka["aG4"][0], -case["m4"] * Ka["aG4"][1])
        line("inertia force of coupler -m3 aG3 (N); size", vec(fi3) + f"; {full(math.hypot(*fi3))}")
        note("inertiaForce3", fi3)
        line("inertia couple of coupler -I3 al3 (N m)", full(-case["I3"] * Ka["al3"]))
        note("inertiaCouple3", -case["I3"] * Ka["al3"])
        line("inertia force of rocker -m4 aG4 (N); size", vec(fi4) + f"; {full(math.hypot(*fi4))}")
        note("inertiaForce4", fi4)
        line("inertia couple of rocker -I4 al4 (N m)", full(-case["I4"] * Ka["al4"]))
        note("inertiaCouple4", -case["I4"] * Ka["al4"])
        line("rocker about O4: (B-O4) x F43 (N m)", full(H["k1"]))
        line("coupler about A: (B-A) x F43 (N m)", full(H["k2"]))
        for fk, nm in (("F12", "F12 frame on crank at O2"), ("F32", "F32 coupler on crank at A"),
                       ("F43", "F43 rocker on coupler at B"), ("F14", "F14 frame on rocker at O4")):
            line(f"{nm} (N); size", vec(S[fk]) + f"; {full(math.hypot(*S[fk]))}")
            note(fk, S[fk])
            note(fk + "size", math.hypot(*S[fk]))
        line("T driving torque on crank (N m, + ccw)", full(S["T"]))
        note("T", S["T"])
        if quasi:
            line("T by virtual work (N m)", full(Tp))
            note("Tcheck", Tp)
        else:
            line("T by power balance (N m)", full(Tp))
            note("Tcheck", Tp)
            line("  rate of kinetic energy; weight power; load power (W)", f"{full(dKE)}; {full(Pg)}; {full(PM)}")
            note("dKE", dKE)
            note("weightPower", Pg)
            note("loadPower", PM)
        line("force of the links on the frame -(F12 + F14) (N)", vec(shake))
        note("frameForce", shake)
        line("determinant of the 9 x 9 system", full(S["det"]))
        note("determinant", S["det"])
    return out


# ============================================================================= the cases

PRE = (30.0, 60.0, 70.0, 80.0)
PROP = dict(m2=0.15, m3=0.20, I3=bar(0.20, 0.060), m4=0.24, I4=bar(0.24, 0.070))


def section_kinematics():
    header("1. CONSUMED KINEMATICS AGAINST THE PUBLISHED K01 AND K05 FIXTURES (D10-F1)")
    geo = tuple(x / 1000 for x in PRE)
    K = kin_angle(geo, 90 * DEG, 10.0)
    J = kin_jet(geo, 90 * DEG, 10.0)
    line("preset 30/60/70/80 mm, crank 90 deg, 10 rad/s", "")
    line("w3, w4 rad/s (K01-F4: -2.168, +3.606)", f"{full(K['w3'])}, {full(K['w4'])}")
    keep("F1.w3", K["w3"]); keep("F1.w4", K["w4"])
    line("al3, al4 rad/s^2 (K05-F4: +31, +26.2)", f"{full(K['al3'])}, {full(K['al4'])}")
    keep("F1.al3", K["al3"]); keep("F1.al4", K["al4"])
    line("|vB| m/s (K01-F4: 0.2524); |aB| m/s^2 (K05-F4: 2.05)",
         f"{full(math.hypot(*K['vB']))}; {full(math.hypot(*K['aB']))}")
    keep("F1.vB", math.hypot(*K["vB"])); keep("F1.aB", math.hypot(*K["aB"]))
    line("aA (m/s^2) (K05-F4: |aA| 3)", vec(K["aA"]))
    line("aG3 = (aA + aB)/2 against the rigid-body form (m/s^2)",
         vec(((K['aA'][0] + K['aB'][0]) / 2, (K['aA'][1] + K['aB'][1]) / 2)) + " ; " + vec(K["aG3"]))
    keep("F1.aG3", K["aG3"])
    line("aG4 = aB/2 against the rigid-body form (m/s^2)", vec((K['aB'][0] / 2, K['aB'][1] / 2)) + " ; " + vec(K["aG4"]))
    keep("F1.aG4", K["aG4"])
    CASES["F1"] = (mk(PRE, 90.0, 10.0, **PROP), False)
    agree_v("D10 mass centre on AB from aA and aB", "angle, interp",
            ((K['aA'][0] + K['aB'][0]) / 2, (K['aA'][1] + K['aB'][1]) / 2), K["aG3"], 3.0)
    agree_v("D10 mass centre on AB from aA and aB", "angle, interp", (K['aB'][0] / 2, K['aB'][1] / 2), K["aG4"], 3.0)
    agree("D10 consumed angular speeds", "angle, jet", K["w3"], J["w3"], 10.0)
    cite(218, "-2.16795", K["w3"]); cite(218, "3.60555", K["w4"])
    cite(219, "30.9844", K["al3"]); cite(219, "26.1731", K["al4"])
    cite(220, "0.252388", math.hypot(*K["vB"])); cite(220, "2.04567", math.hypot(*K["aB"]))
    # K01 and K05 printed fixtures, at their own digits
    K01F4 = [("-2.168", K["w3"], 4), ("3.606", K["w4"], 4), ("0.2524", math.hypot(*K["vB"]), 4)]
    K05F4 = [("31", K["al3"], 2), ("26.2", K["al4"], 3), ("2.05", math.hypot(*K["aB"]), 3)]
    ok = all(f"{v:.{n}g}" == p for p, v, n in K01F4 + K05F4)
    line("K01-F4 and K05-F4 printed digits reproduced", "yes" if ok else "NO")


def section_preset():
    header("2. PRESET (D10-F2, D10-P001): coupler 0.20 kg, rocker 0.24 kg, slender bars, crank 0.15 kg at O2")
    c = mk(PRE, 90.0, 100.0, **PROP)
    line("I3 = m3 b^2/12; I4 = m4 c^2/12 (kg m^2)", f"{full(c['I3'])}; {full(c['I4'])}")
    R = run(c, key="F2")
    K, S = R["K"], R["S"]
    cite(225, "49.96", K["B"][0] * 1000); cite(225, "63.2265", K["B"][1] * 1000)
    cite(226, "-21.6795", K["w3"]); cite(226, "36.0555", K["w4"])
    cite(227, "3098.44", K["al3"]); cite(227, "2617.31", K["al4"])
    cite(228, "-63.2159", K["aG3"][0]); cite(228, "-230.409", K["aG3"][1]); cite(228, "238.924", math.hypot(*K["aG3"]))
    cite(229, "-80.4093", K["aG4"][1]); cite(229, "102.283", math.hypot(*K["aG4"]))
    cite(230, "12.6432", -0.2 * K["aG3"][0]); cite(230, "46.0819", -0.2 * K["aG3"][1]); cite(230, "-0.185906", -c["I3"] * K["al3"])
    cite(231, "15.1718", -0.24 * K["aG4"][0]); cite(231, "19.2982", -0.24 * K["aG4"][1]); cite(231, "-0.256497", -c["I4"] * K["al4"])
    cite(232, "-30.4313", S["F12"][0]); cite(232, "-42.7965", S["F12"][1]); cite(232, "52.5129", math.hypot(*S["F12"]))
    cite(233, "30.4313", S["F32"][0]); cite(233, "42.7965", S["F32"][1])
    cite(234, "17.7881", S["F43"][0]); cite(234, "-3.28536", S["F43"][1]); cite(234, "18.0889", math.hypot(*S["F43"]))
    cite(235, "2.61628", S["F14"][0]); cite(235, "-22.5836", S["F14"][1]); cite(235, "22.7346", math.hypot(*S["F14"]))
    cite(236, "0.912938", S["T"])
    cite(237, "27.815", R["shake"][0]); cite(237, "65.3801", R["shake"][1])
    # the six steps of the worked solution, at the rounding a learner would write
    emit("  worked steps (P001):")
    H = R["H"]
    line("  step 2 weight + inertia force at G3, G4 (N)", vec(H["P3"]) + "; " + vec(H["P4"]))
    line("  step 3 rocker about O4: (G4-O4) x P4 + C4 (N m)", full(H["k1"]))
    line("  step 3 coupler about A: -((G3-A) x P3 + C3) (N m)", full(H["k2"]))
    B, A, O4 = K["B"], K["A"], (0.08, 0.0)
    line("  step 4 u = B - O4; w = B - A (m)", vec((B[0] - O4[0], B[1] - O4[1])) + "; " + vec((B[0] - A[0], B[1] - A[1])))
    return R


def section_static():
    header("3. SLOW-TURNING LIMIT WITH A LOAD (D10-F3, D10-A001, D10-P005): M4 = -1.5 N m")
    c = mk(PRE, 90.0, 0.0, M4=-1.5, **PROP)
    R = run(c, quasi=True, key="F3")
    S = R["S"]
    emit("  the same with every mass and inertia zero (the chapter's route):")
    c0 = mk(PRE, 90.0, 100.0, M4=-1.5)
    R0 = run(c0, show=False)
    line("  T; |F12| |F32| |F43| |F14| (N m; N)", f"{full(R0['S']['T'])}; " + ", ".join(full(math.hypot(*R0['S'][k])) for k in ('F12', 'F32', 'F43', 'F14')))
    for k in ("F12", "F32", "F43", "F14"):
        agree_v("D10 slow-turning limit equals the massless links", "limit, massless", S[k], R0["S"][k], 1.5 / 0.06)
    agree("D10 slow-turning limit equals the massless links", "limit, massless", S["T"], R0["S"]["T"], 1.5)
    K = R["K"]
    line("T = -M4 (w4/w2) (N m)", full(1.5 * K["w4"]))
    gam = abs(math.sin(math.atan2(K["B"][1] - K["A"][1], K["B"][0] - K["A"][0]) - math.atan2(K["B"][1], K["B"][0] - 0.08)))
    line("pin force = |M4| / (c sin(angle between coupler and rocker)) (N)", full(1.5 / (0.07 * gam)))
    line("sin of the angle between coupler and rocker at B", full(gam))
    cite(249, "-18.0277", S["F12"][0]); cite(249, "-11.9896", S["F12"][1]); cite(249, "21.6506", math.hypot(*S["F12"]))
    cite(252, "18.0277", S["F14"][0]); cite(252, "11.9896", S["F14"][1])
    cite(253, "0.540832", S["T"]); cite(255, "0.540832", 1.5 * K["w4"])
    return R


def section_inertia_and_load(Rp, Rs):
    header("4. INERTIA AND LOAD TOGETHER (D10-F4): preset at 100 rad/s with M4 = -1.5 N m")
    c = mk(PRE, 90.0, 100.0, M4=-1.5, **PROP)
    R = run(c, key="F4")
    S = R["S"]
    for k in ("F12", "F32", "F43", "F14"):
        sup = (Rp["S"][k][0] + Rs["S"][k][0], Rp["S"][k][1] + Rs["S"][k][1])
        agree_v("D10 superposition of inertia and load", "solve, sum", S[k], sup, 50.0)
    agree("D10 superposition of inertia and load", "solve, sum", S["T"], Rp["S"]["T"] + Rs["S"]["T"], 1.0)
    cite(267, "-48.459", S["F12"][0]); cite(267, "-54.7861", S["F12"][1]); cite(267, "73.1423", math.hypot(*S["F12"]))
    cite(269, "35.8158", S["F43"][0]); cite(269, "8.70424", S["F43"][1]); cite(269, "36.8583", math.hypot(*S["F43"]))
    cite(270, "20.644", S["F14"][0]); cite(270, "-10.594", S["F14"][1]); cite(270, "23.2036", math.hypot(*S["F14"]))
    cite(271, "1.45377", S["T"])
    return R


def section_speeds(Rp):
    header("5. SPEED SQUARED (D10-F5, D10-A002, D10-P107): preset, no load")
    for w, ln in ((10.0, 275), (50.0, 276), (100.0, 277), (150.0, None)):
        c = mk(PRE, 90.0, w, **PROP)
        R = run(c, show=False)
        S = R["S"]
        line(f"{full(w)} rad/s: T (N m); |F12| = |F32|; |F43|; |F14| (N)",
             f"{full(S['T'])}; {full(math.hypot(*S['F32']))}; {full(math.hypot(*S['F43']))}; {full(math.hypot(*S['F14']))}")
        keep(f"F5.T{int(w)}", S["T"]); keep(f"F5.F32size{int(w)}", math.hypot(*S["F32"]))
        CASES[f"F5-{int(w)}"] = (dict(c), False)
        f = (w / 100.0) ** 2
        agree("D10 forces grow with the square of the speed", "solve, scaled", S["T"], f * Rp["S"]["T"], f)
        agree("D10 forces grow with the square of the speed", "solve, scaled", math.hypot(*S["F43"]), f * math.hypot(*Rp["S"]["F43"]), f * 20)
        if ln:
            cite(ln, {10.0: "0.00912938", 50.0: "0.228234", 100.0: "0.912938"}[w], S["T"])
            cite(ln, {10.0: "0.525129", 50.0: "13.1282", 100.0: "52.5129"}[w], math.hypot(*S["F32"]))
    c = mk(PRE, 90.0, -100.0, **PROP)
    R = run(c, show=False)
    line("-100 rad/s (crank reversed): T (N m); |F32| (N)", f"{full(R['S']['T'])}; {full(math.hypot(*R['S']['F32']))}")
    keep("F5.Treversed", R["S"]["T"]); keep("F5.F32sizereversed", math.hypot(*R["S"]["F32"]))
    CASES["F5-reversed"] = (dict(c), False)
    line("  power T w2 at +100 and -100 rad/s (W)", f"{full(Rp['S']['T'] * 100)}; {full(R['S']['T'] * -100)}")
    keep("F5.power", Rp["S"]["T"] * 100); keep("F5.powerReversed", R["S"]["T"] * -100)
    for k in ("F12", "F32", "F43", "F14"):
        agree_v("D10 reversing the crank leaves the forces unchanged", "+w, -w", R["S"][k], Rp["S"][k], 50.0)
    agree("D10 reversing the crank leaves the forces unchanged", "+w, -w", R["S"]["T"], Rp["S"]["T"], 1.0)


def T_at(case, th):
    c = dict(case, th2=th)
    K = kin_angle(c["geo"], th, c["w2"])
    return forces_solve(c, K)["T"]


def golden(f, lo, hi, it=200):
    r = (math.sqrt(5) - 1) / 2
    x1, x2 = hi - r * (hi - lo), lo + r * (hi - lo)
    f1, f2 = f(x1), f(x2)
    for _ in range(it):
        if hi - lo < 1e-13:
            break
        if f1 < f2:
            lo, x1, f1 = x1, x2, f2
            x2 = lo + r * (hi - lo)
            f2 = f(x2)
        else:
            hi, x2, f2 = x2, x1, f1
            x1 = hi - r * (hi - lo)
            f1 = f(x1)
    x = (lo + hi) / 2
    return x, f(x)


def slope_root(f, lo, hi, h=1e-6, it=200):
    """Bisection on the sign of a central-difference slope (a maximum: slope + then -)."""
    s = lambda x: f(x + h) - f(x - h)
    for _ in range(it):
        mid = (lo + hi) / 2
        if hi - lo < 1e-12:
            break
        if s(mid) > 0:
            lo = mid
        else:
            hi = mid
    x = (lo + hi) / 2
    return x, f(x)


def section_turn():
    header("6. ONE TURN AT 100 rad/s (D10-F6, D10-A003, D10-P108)")
    case = mk(PRE, 0.0, 100.0, **PROP)
    for N in (3600, 1440):
        Ts = [T_at(case, TAU * i / N) for i in range(N)]
        line(f"mean T over a turn, no load, {N} equal steps (N m)", full(sum(Ts) / N))
        keep(f"F6.mean{N}", sum(Ts) / N)
        if N == 3600:
            T3600 = Ts
            scale = max(abs(t) for t in Ts)
    agree("D10 mean driving torque over a turn is zero", "sum, exact 0", sum(T3600) / 3600, 0.0, scale)
    imax = max(range(3600), key=lambda i: T3600[i])
    imin = min(range(3600), key=lambda i: T3600[i])
    f = lambda th: T_at(case, th)
    lo, hi = TAU * (imax - 1) / 3600, TAU * (imax + 1) / 3600
    tg, vg = golden(f, lo, hi)
    ts, vs = slope_root(f, lo, hi)
    agree("D10 extreme driving torque over a turn", "golden, slope", vg, vs, abs(vg))
    line("greatest T (N m) at crank angle (deg): golden", f"{full(vg)} at {full(tg / DEG)}")
    keep("F6.greatestT", vg); keep("F6.greatestAt", tg)
    CASES["F6"] = (dict(case), False)
    line("greatest T (N m) at crank angle (deg): slope", f"{full(vs)} at {full(ts / DEG)}")
    lo, hi = TAU * (imin - 1) / 3600, TAU * (imin + 1) / 3600
    tg2, vg2 = golden(lambda th: -f(th), lo, hi)
    ts2, vs2 = slope_root(lambda th: -f(th), lo, hi)
    agree("D10 extreme driving torque over a turn", "golden, slope", vg2, vs2, abs(vg2))
    line("least T (N m) at crank angle (deg): golden", f"{full(-vg2)} at {full(tg2 / DEG)}")
    keep("F6.leastT", -vg2); keep("F6.leastAt", tg2)
    line("least T (N m) at crank angle (deg): slope", f"{full(-vs2)} at {full(ts2 / DEG)}")
    line("T at 15 deg and at 330 deg, no load (N m)", f"{full(f(15 * DEG))}; {full(f(330 * DEG))}")
    keep("F24.T15", f(15 * DEG)); keep("F24.T330", f(330 * DEG))
    for n in (360, 3600):   # the display grids of 2.8: 1 deg and 0.1 deg, both endpoints
        Tg = [f(TAU * i / n) for i in range(n + 1)]
        ig, il = max(range(n + 1), key=lambda i: Tg[i]), min(range(n + 1), key=lambda i: Tg[i])
        line(f"grid of {n} intervals: greatest T at deg; least T at deg (N m)",
             f"{full(Tg[ig])} at {full(360.0 * ig / n)}; {full(Tg[il])} at {full(360.0 * il / n)}")
        keep(f"F6.grid{n}greatest", Tg[ig]); keep(f"F6.grid{n}greatestAt", TAU * ig / n)
        keep(f"F6.grid{n}least", Tg[il]); keep(f"F6.grid{n}leastAt", TAU * il / n)
    cite(281, "1.80802", vg); cite(281, "329.125", tg / DEG)
    cite(282, "-2.95356", -vg2); cite(282, "15.1358", tg2 / DEG)
    # with the constant load couple
    caseL = mk(PRE, 0.0, 100.0, M4=-1.5, **PROP)
    TL = [T_at(caseL, TAU * i / 3600) for i in range(3600)]
    line("mean T over a turn with M4 = -1.5 N m, 3600 steps (N m)", full(sum(TL) / 3600))
    keep("F6.meanLoad", sum(TL) / 3600); keep("F24.meanLoad", sum(TL) / 3600)
    CASES["F24"] = (dict(caseL), False)
    agree("D10 mean driving torque over a turn is zero", "sum, exact 0", sum(TL) / 3600, 0.0, max(abs(t) for t in TL))
    caseQ = mk(PRE, 0.0, 0.0, M4=-1.5)
    TQ = []
    for i in range(3600):
        Kq = kin_quasistatic(caseQ["geo"], TAU * i / 3600)
        TQ.append(forces_solve(caseQ, Kq)["T"])
    line("mean T over a turn, slow-turning limit, M4 = -1.5 N m (N m)", full(sum(TQ) / 3600))
    line("largest and least T over a turn, slow-turning limit (N m)", f"{full(max(TQ))}; {full(min(TQ))}")
    # rocker swing for the explanation
    t4 = [kin_angle(caseQ["geo"], TAU * i / 3600, 1.0)["t4"] for i in range(3600)]
    line("rocker swing over a turn (deg)", full((max(t4) - min(t4)) / DEG))
    line("work of the load on one swing |M4| x swing (J)", full(1.5 * (max(t4) - min(t4))))
    # plot grid
    emit("  T over a turn, no load, every 30 deg (N m):")
    emit("   " + "; ".join(f"{d}: {full(f(d * DEG))}" for d in range(0, 360, 30)))
    keep("F6.every30", [f(d * DEG) for d in range(0, 360, 30)])


def section_stop():
    header("7. ROCKER AT A STOP (D10-F7): extended stop, cos(theta2) = 2/3")
    th = math.acos(2.0 / 3.0)
    c = mk(PRE, th / DEG, 100.0, **PROP)
    R = run(c, key="F7a")
    line("w4 at the stop (rad/s)", full(R["K"]["w4"]))
    cq = mk(PRE, th / DEG, 0.0, M4=-1.5, **PROP)
    Rq = run(cq, "  the same stop, slow-turning limit with M4 = -1.5 N m:", quasi=True, key="F7b")
    th2 = 240 * DEG
    cf = mk(PRE, 240.0, 0.0, M4=-1.5, **PROP)
    Rf = run(cf, "  folded stop 240 deg, slow-turning limit with M4 = -1.5 N m:", quasi=True, key="F7c")
    return R


def section_w2():
    header("8. D10-P002 (plan D10-W2): vertical plane, 10 rad/s, crank 0.15 kg at O2, no load (D10-F8)")
    c = mk(PRE, 90.0, 10.0, vertical=True, **PROP)
    R = run(c, key="F8a")
    S = R["S"]
    cite(294, "0.47461", S["F12"][0]); cite(294, "2.54173", S["F12"][1]); cite(294, "2.58566", math.hypot(*S["F12"]))
    cite(295, "1.17121", math.hypot(*S["F32"])); cite(296, "0.738891", math.hypot(*S["F43"]))
    cite(297, "2.69755", math.hypot(*S["F14"])); cite(298, "-0.0142383", S["T"])
    c100 = mk(PRE, 90.0, 100.0, vertical=True, **PROP)
    R100 = run(c100, "  the same at 100 rad/s:", key="F8b")
    cite(313, "0.88957", R100["S"]["T"])
    cw = mk(PRE, 90.0, 0.0, vertical=True, **PROP)
    Rw = run(cw, "  weight alone (slow-turning limit, vertical):", quasi=True, key="F8c")
    Ri = run(mk(PRE, 90.0, 10.0, **PROP), show=False)
    line("weight alone T; inertia alone at 10 rad/s T (N m)", f"{full(Rw['S']['T'])}; {full(Ri['S']['T'])}")
    r10 = abs(Rw["S"]["T"] / Ri["S"]["T"])
    line("ratio |weight T / inertia T| at 10 and at 100 rad/s", f"{full(r10)}; {full(r10 / 100)}")
    keep("F8.ratio10", r10); keep("F8.ratio100", r10 / 100)
    cite(315, "-0.0233677", Rw["S"]["T"]); cite(316, "0.00912938", Ri["S"]["T"])
    cite(317, "2.56", r10, 3); cite(317, "0.0256", r10 / 100, 3)
    for k in ("F12", "F32", "F43", "F14"):
        sup = (Rw["S"][k][0] + Ri["S"][k][0], Rw["S"][k][1] + Ri["S"][k][1])
        agree_v("D10 superposition of weight and inertia", "solve, sum", S[k], sup, 5.0)
    agree("D10 superposition of weight and inertia", "solve, sum", S["T"], Rw["S"]["T"] + Ri["S"]["T"], 0.1)
    line("speed at which weight and inertia T are equal in size (rad/s)", full(10.0 * math.sqrt(r10)))
    keep("F8.equalSpeed", 10.0 * math.sqrt(r10))


def section_p1():
    header("9. D10-P003 (plan D10-P1): preset at crank 180 deg, 100 rad/s (D10-F9)")
    c = mk(PRE, 180.0, 100.0, **PROP)
    R = run(c, key="F9")
    K, S = R["K"], R["S"]
    cite(322, "19.0909", K["B"][0] * 1000); cite(322, "34.4976", K["B"][1] * 1000)
    cite(323, "27.2727", K["w3"]); cite(324, "3502.03", K["al3"]); cite(324, "-2822.53", K["al4"])
    cite(329, "61.4452", math.hypot(*S["F12"])); cite(331, "16.2828", math.hypot(*S["F43"]))
    cite(332, "8.24143", math.hypot(*S["F14"])); cite(333, "-0.793558", S["T"])


def section_p2():
    header("10. D10-P004 (plan D10-P2): 50/120/100/150 mm at 45 deg, 40 rad/s, M4 = -3 N m (D10-F10)")
    c = mk((50.0, 120.0, 100.0, 150.0), 45.0, 40.0, m2=0.0, m3=0.40, I3=bar(0.40, 0.12),
           m4=0.30, I4=bar(0.30, 0.10), M4=-3.0)
    R = run(c, key="F10")
    K, S = R["K"], R["S"]
    cite(339, "136.993", K["B"][0] * 1000); cite(339, "99.1505", K["B"][1] * 1000)
    cite(340, "-14.5422", K["w3"]); cite(340, "4.9066", K["w4"])
    cite(341, "521.704", K["al3"]); cite(341, "1126.14", K["al4"])
    cite(346, "83.8598", math.hypot(*S["F12"])); cite(348, "47.8273", math.hypot(*S["F43"]))
    cite(349, "34.0803", math.hypot(*S["F14"])); cite(350, "0.964492", S["T"])


def section_p006(Rp, Rs):
    header("11. D10-P006 (new practice): preset at 50 rad/s with M4 = -1.5 N m, by superposition (D10-F11)")
    c = mk(PRE, 90.0, 50.0, M4=-1.5, **PROP)
    R = run(c, key="F11")
    f = 0.25
    for k in ("F12", "F32", "F43", "F14"):
        sup = (Rs["S"][k][0] + f * Rp["S"][k][0], Rs["S"][k][1] + f * Rp["S"][k][1])
        line(f"{k} by superposition (N); size", vec(sup) + f"; {full(math.hypot(*sup))}")
        agree_v("D10 superposition of inertia and load", "solve, sum", R["S"][k], sup, 50.0)
    Tsup = Rs["S"]["T"] + f * Rp["S"]["T"]
    line("T by superposition (N m)", full(Tsup))
    agree("D10 superposition of inertia and load", "solve, sum", R["S"]["T"], Tsup, 1.0)


def section_f0():
    header("12. STARTER HAND-CHECK (D10-F0)")
    m, aG, I, al = 2.0, (3.0, 0.0), 0.1, 4.0
    line("Newton-Euler: net force m aG (N); net moment about G I al (N m)", f"({full(m * aG[0])}, {full(m * aG[1])}); {full(I * al)}")
    keep("F0.netForce", (m * aG[0], m * aG[1])); keep("F0.netMoment", I * al)
    # second route: a body that starts at rest, x = 1.5 t^2, angle = 2 t^2; momentum rates by Taylor arithmetic
    t = Jet(0.0, 1.0, 0.0)
    x = 1.5 * t * t
    phi = 2.0 * t * t
    px_rate = m * 2 * x.c2           # d(m v)/dt = m x''
    H_rate = I * 2 * phi.c2
    line("momentum route: d(m vG)/dt (N); d(I w)/dt (N m)", f"({full(px_rate)}, 0); {full(H_rate)}")
    agree("D10 starter hand-check", "newton, momentum", m * aG[0], px_rate, 6.0)
    agree("D10 starter hand-check", "newton, momentum", I * al, H_rate, 0.4)
    line("stated: net force (6, 0) N, moment 0.4 N m", "correct" if (m * aG[0], I * al) == (6.0, 0.4) else "NO")
    cite(478, "6", m * aG[0], 6); cite(478, "0.4", I * al, 6)


def section_singular():
    header("13. SINGULAR, INFEASIBLE AND RANK (D10-F12 to D10-F14)")
    # the 9 x 9 determinant against the cross product of AB and O4B at several poses
    geo = tuple(x / 1000 for x in PRE)
    ratios = []
    for d in (0, 37, 90, 150, 210, 300):
        K = kin_angle(geo, d * DEG, 100.0)
        S = forces_solve(mk(PRE, d, 100.0, **PROP), K)
        cr = cross((K["B"][0] - K["A"][0], K["B"][1] - K["A"][1]), (K["B"][0] - 0.08, K["B"][1]))
        ratios.append(S["det"] / cr)
    line("det(9 x 9) / ((B - A) x (B - O4)) at 0, 37, 90, 150, 210, 300 deg", "; ".join(full(r) for r in ratios))
    keep("F14.ratio", ratios)
    for r in ratios:
        agree("D10 force system singular exactly where K01 is", "det, cross", r, ratios[0], 1.0)
    # smallest |sin(angle between coupler and rocker)| of the preset over a turn
    s = min(abs(math.sin(kin_angle(geo, TAU * i / 3600, 1.0)["t3"] - kin_angle(geo, TAU * i / 3600, 1.0)["t4"])) for i in range(3600))
    line("preset: least |sin(coupler - rocker angle)| over a turn", full(s))
    keep("F14.leastSin", s)
    # K01-F18 linkage: 40/30/50/60 at arccos(-1/4)
    g2 = (0.040, 0.030, 0.050, 0.060)
    th = math.acos(-0.25)
    A = (0.04 * math.cos(th), 0.04 * math.sin(th))
    d = math.hypot(0.06 - A[0], A[1])
    line("K01-F18 pose 40/30/50/60 mm at acos(-1/4) deg; |O4 - A| (m)", f"{full(th / DEG)}; {full(d)}")
    line("  b + c (m): the circles touch, coupler and rocker in one line", full(0.03 + 0.05))
    Kj = kin_jet(g2, th, 10.0)
    hh = 0.03 ** 2 - ((0.03 ** 2 - 0.05 ** 2 + d * d) / (2 * d)) ** 2
    line("  height of B above the line A-O4 squared (m^2)", full(hh))
    keep("F12.singular", full(hh))
    # K01-F19 linkage: 50/40/30/100 at 90 deg
    g3 = (0.050, 0.040, 0.030, 0.100)
    A = (0.0, 0.05)
    d = math.hypot(0.1, -0.05)
    line("K01-F19 50/40/30/100 mm at 90 deg: |O4 - A| and b + c (m)", f"{full(d)}; {full(0.07)}")
    line("  route angle returns", "no assembly" if kin_angle(g3, 90 * DEG, 10.0) is None else "a pose")
    keep("F13.infeasible", "no assembly")


def section_zero():
    header("14. ZERO CASES (D10-F15, D10-F16)")
    c = mk(PRE, 90.0, 100.0)
    R = run(c, show=False)
    line("all masses, inertias and load zero, horizontal: T; |F12| (N m; N)", f"{full(R['S']['T'])}; {full(math.hypot(*R['S']['F12']))}")
    keep("F15.T", R["S"]["T"]); keep("F15.F12size", math.hypot(*R["S"]["F12"]))
    CASES["F15"] = (dict(c), False)
    cq = mk(PRE, 90.0, 0.0, **PROP)
    Rq = run(cq, show=False, quasi=True)
    line("preset masses, slow-turning limit, no load, horizontal: T; |F12|", f"{full(Rq['S']['T'])}; {full(math.hypot(*Rq['S']['F12']))}")
    keep("F16.T", Rq["S"]["T"]); keep("F16.F12size", math.hypot(*Rq["S"]["F12"]))
    CASES["F16"] = (dict(cq), True)


def section_assessment():
    header("15. ASSESSMENT ANSWERS (D10-F17 to D10-F24)")
    # P101
    m, L, aG, al = 0.30, 0.090, (-40.0, 25.0), -1500.0
    I = bar(m, L)
    FI = (-m * aG[0], -m * aG[1])
    line("P101 I_G (kg m^2); inertia force (N); size; inertia couple (N m)",
         f"{full(I)}; {vec(FI)}; {full(math.hypot(*FI))}; {full(-I * al)}")
    keep("F17.inertia", I); keep("F17.force", FI); keep("F17.forceSize", math.hypot(*FI)); keep("F17.couple", -I * al)
    # P102
    m, L, aG, al = 0.25, 0.100, (5.0, -120.0), 800.0
    I = bar(m, L)
    FI = (-m * aG[0], -m * aG[1])
    line("P102 I_G (kg m^2); inertia couple (N m); inertia force (N); size",
         f"{full(I)}; {full(-I * al)}; {vec(FI)}; {full(math.hypot(*FI))}")
    keep("F18.inertia", I); keep("F18.couple", -I * al); keep("F18.force", FI); keep("F18.forceSize", math.hypot(*FI))
    # P103
    c = mk((40.0, 100.0, 90.0, 110.0), 60.0, 60.0, m3=0.30, I3=bar(0.30, 0.10), m4=0.25, I4=bar(0.25, 0.09))
    R = run(c, "P103: 40/100/90/110 mm, crank 60 deg, 60 rad/s, horizontal, coupler 0.30 kg, rocker 0.25 kg, no load", key="F19")
    rounded_check("P103", c, R, ("F43", "T"))
    # P104
    c = mk((45.0, 110.0, 85.0, 120.0), 200.0, 6.0, m2=0.20, m3=0.35, I3=bar(0.35, 0.11), m4=0.28, I4=bar(0.28, 0.085),
           vertical=True)
    R = run(c, "P104: 45/110/85/120 mm, crank 200 deg, 6 rad/s, vertical, crank 0.20 kg at O2, coupler 0.35 kg, rocker 0.28 kg", key="F20")
    rounded_check("P104", c, R, ("F12", "T"))
    Rw = run(mk((45.0, 110.0, 85.0, 120.0), 200.0, 0.0, m2=0.20, m3=0.35, I3=bar(0.35, 0.11), m4=0.28, I4=bar(0.28, 0.085),
                vertical=True), show=False, quasi=True)
    line("P104 weight alone: T (N m); share of T from weight", f"{full(Rw['S']['T'])}; {full(Rw['S']['T'] / R['S']['T'])}")
    keep("F20.weightAloneT", Rw["S"]["T"])
    # P105
    c = mk(PRE, 300.0, 100.0, M4=1.0, **PROP)
    R = run(c, "P105: preset at 300 deg, 100 rad/s, M4 = +1.0 N m (resisting: the rocker turns clockwise)", key="F21")
    rounded_power("P105", c, R)
    # P106
    c = mk((50.0, 120.0, 100.0, 150.0), 45.0, 0.0, M4=-4.0)
    R = run(c, "P106: 50/120/100/150 mm at 45 deg, slow-turning limit, light links, M4 = -4 N m", quasi=True, key="F22")
    w4 = R["K"]["w4"]
    line("P106 w4/w2 (K01-F14: 0.9813 rad/s at 8 rad/s -> 0.1226625)", f"{full(w4)}; {full(0.9813 / 8)}")
    keep("F22.ratio", w4)
    line("P106 T = 4 x (w4/w2), exact ratio; with 0.9813/8", f"{full(4 * w4)}; {full(4 * 0.9813 / 8)}")
    # P107
    c = mk(PRE, 90.0, 150.0, **PROP)
    R = run(c, show=False)
    line("P107 at 150 rad/s: T (N m); |F43| (N)", f"{full(R['S']['T'])}; {full(math.hypot(*R['S']['F43']))}")
    keep("F23.T", R["S"]["T"]); keep("F23.F43size", math.hypot(*R["S"]["F43"]))
    CASES["F23"] = (dict(c), False)
    line("P107 from the 100 rad/s values to 4 figures x 2.25", f"{full(0.9129 * 2.25)}; {full(18.09 * 2.25)}")
    # P108: in section 6
    # worked-step terms of P001 that the specification prints (the preset, 3.4)
    case = mk(PRE, 90.0, 100.0, **PROP)
    K = kin_angle(case["geo"], case["th2"], case["w2"])
    dot = lambda p, q: p[0] * q[0] + p[1] * q[1]
    O4 = (case["geo"][3], 0.0)
    P3 = (-case["m3"] * K["aG3"][0], -case["m3"] * K["aG3"][1])
    P4 = (-case["m4"] * K["aG4"][0], -case["m4"] * K["aG4"][1])
    line("P001 aA; aB (m/s^2)", vec(K["aA"]) + "; " + vec(K["aB"]))
    line("P001 (G4-O4) x P4; (G3-A) x P3 (N m)",
         f"{full(cross((K['G4'][0] - O4[0], K['G4'][1] - O4[1]), P4))}; "
         f"{full(cross((K['G3'][0] - K['A'][0], K['G3'][1] - K['A'][1]), P3))}")
    line("P001 power terms m3 aG3.vG3; I3 al3 w3; m4 aG4.vG4; I4 al4 w4 (W)",
         f"{full(case['m3'] * dot(K['aG3'], K['vG3']))}; {full(case['I3'] * K['al3'] * K['w3'])}; "
         f"{full(case['m4'] * dot(K['aG4'], K['vG4']))}; {full(case['I4'] * K['al4'] * K['w4'])}")
    # largest pin forces over a turn at 100 rad/s, no load, on the 0.1 deg grid (display scale of A003)
    big = {}
    for i in range(3601):
        th = TAU * i / 3600
        Ki = kin_angle(case["geo"], th, case["w2"])
        Si = forces_solve(dict(case, th2=th), Ki)
        for key in ("F12", "F43", "F14"):
            v = math.hypot(*Si[key])
            if key not in big or v > big[key][0]:
                big[key] = (v, 360.0 * i / 3600)
    line("largest |F12|, |F43|, |F14| over a turn at 100 rad/s, 0.1 deg grid (N at deg)",
         "; ".join(f"{full(big[k][0])} at {full(big[k][1])}" for k in ("F12", "F43", "F14")))


def rnd(x, n=4):
    return float(f"{x:.{n}g}")


def rounded_check(tag, case, R, keys):
    """Solve again from the givens a learner sees (pose, speeds and accelerations to 4 figures)."""
    K = R["K"]
    Kr = {k: (tuple(rnd(v) for v in K[k]) if isinstance(K[k], tuple) else rnd(K[k]))
          for k in ("A", "B", "G3", "G4", "al3", "al4", "aG3", "aG4", "w3", "w4", "vG3", "vG4")}
    Hr = forces_hand(case, Kr)
    for k in keys:
        if k == "T":
            ex, got = R["S"]["T"], Hr["T"]
        else:
            ex, got = math.hypot(*R["S"][k]), math.hypot(*Hr[k])
        line(f"{tag} {k} from givens rounded to 4 figures; relative change", f"{full(got)}; {full((got - ex) / ex)}")


def rounded_power(tag, case, R):
    K = R["K"]
    Kr = {k: (tuple(rnd(v) for v in K[k]) if isinstance(K[k], tuple) else rnd(K[k]))
          for k in ("al3", "al4", "aG3", "aG4", "w3", "w4", "vG3", "vG4")}
    Tp, dKE, Pg, PM = torque_power(case, Kr, case["w2"])
    line(f"{tag} T by power from givens rounded to 4 figures; relative change",
         f"{full(Tp)}; {full((Tp - R['S']['T']) / R['S']['T'])}")
    dot = lambda p, q: p[0] * q[0] + p[1] * q[1]
    line(f"{tag} terms: m3 aG3.vG3; I3 al3 w3; m4 aG4.vG4; I4 al4 w4 (W)",
         f"{full(case['m3'] * dot(K['aG3'], K['vG3']))}; {full(case['I3'] * K['al3'] * K['w3'])}; "
         f"{full(case['m4'] * dot(K['aG4'], K['vG4']))}; {full(case['I4'] * K['al4'] * K['w4'])}")


def section_cites():
    header("16. CHAPTER OUTPUT VALUES CITED BY THE SPECIFICATION (ch06_d07_d12_reference_output.txt)")
    same = sum(1 for c in CITES if c[3])
    for ln, printed, mine, ok in CITES:
        emit(f"  L{ln:<4} printed {printed:<12} recomputed {mine:<12} {'same' if ok else 'DIFFERENT'}")
    line("cited values printing the same digits", f"{same} of {len(CITES)}")


def section_worst():
    header("17. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale named in the code)")
    for q in sorted(WORST):
        rel, routes = WORST[q]
        emit(f"  {q:<62} {routes:<18} {rel:.1e}")
    emit(f"\n  {len(WORST)} quantities compared; largest overall {max(v[0] for v in WORST.values()):.1e}")


# ----------------------------------------------------------------------------- Phase B (revision 0.3)

def size_line(label, v):
    return line(label + "; size", vec(v) + f"; {full(math.hypot(*v))}")


def terms(tag, case):
    """The intermediate numbers of the taught (rocker first) solution, in the units a learner writes."""
    a, b, c, g = case["geo"]
    K = kin_angle(case["geo"], case["th2"], case["w2"])
    H = forces_hand(case, K)
    mm = lambda p: (p[0] * 1000, p[1] * 1000)
    sub = lambda p, q: (p[0] - q[0], p[1] - q[1])
    A, B, G3, G4, O4 = K["A"], K["B"], K["G3"], K["G4"], (g, 0.0)
    emit(f"  {tag}")
    line(f"{tag} A; B (mm)", vec(mm(A)) + "; " + vec(mm(B)))
    line(f"{tag} G3; G4; O4 (mm)", vec(mm(G3)) + "; " + vec(mm(G4)) + "; " + vec(mm(O4)))
    line(f"{tag} G3 - A; G4 - O4 (mm)", vec(mm(sub(G3, A))) + "; " + vec(mm(sub(G4, O4))))
    line(f"{tag} u = B - O4; w = B - A (mm)", vec(mm(sub(B, O4))) + "; " + vec(mm(sub(B, A))))
    size_line(f"{tag} P3 = weight + inertia force at G3 (N)", H["P3"])
    size_line(f"{tag} P4 = weight + inertia force at G4 (N)", H["P4"])
    line(f"{tag} (G4-O4) x P4; C4 = couple on rocker; k1 (N m)",
         f"{full(cross(sub(G4, O4), H['P4']))}; {full(H['C4'])}; {full(H['k1'])}")
    line(f"{tag} (G3-A) x P3; C3 = couple on coupler; k2 (N m)",
         f"{full(cross(sub(G3, A), H['P3']))}; {full(H['C3'])}; {full(H['k2'])}")
    u, w = sub(B, O4), sub(B, A)
    D = cross(u, w)
    line(f"{tag} D = u x w (m^2); k1 wx - ux k2; k1 wy - uy k2 (N m^2)",
         f"{full(D)}; {full(H['k1'] * w[0] - u[0] * H['k2'])}; {full(H['k1'] * w[1] - u[1] * H['k2'])}")
    size_line(f"{tag} F43 (N)", H["F43"])
    size_line(f"{tag} F14 (N)", H["F14"])
    size_line(f"{tag} F32 (N)", H["F32"])
    size_line(f"{tag} F12 (N)", H["F12"])
    line(f"{tag} A x F32 (N m); T (N m)", f"{full(cross(A, H['F32']))}; {full(H['T'])}")


def slip(name, label, case, quasi=False, keys=("F12", "F43", "F14")):
    """The same case solved with one stated mistake built in."""
    K = kin_quasistatic(case["geo"], case["th2"]) if quasi else kin_angle(case["geo"], case["th2"], case["w2"])
    H = forces_hand(case, K)
    line(f"slip {name}: {label}: T (N m); " + "; ".join(f"|{k}|" for k in keys) + " (N)",
         f"{full(H['T'])}; " + "; ".join(full(math.hypot(*H[k])) for k in keys))


def section_phase_b():
    header("18. PHASE B VALUES FOR THE LESSON MANUSCRIPT (revision 0.3; every value above is unchanged)")
    pre = mk(PRE, 90.0, 100.0, **PROP)
    K = kin_angle(pre["geo"], pre["th2"], 100.0)
    line("g (m/s^2); weights 0.15, 0.2, 0.24, 0.35, 0.28 kg (N)",
         f"{full(G0)}; " + ", ".join(full(m * G0) for m in (0.15, 0.20, 0.24, 0.35, 0.28)))
    line("preset at 100 rad/s: |aA|; |aB| (m/s^2)",
         f"{full(math.hypot(*K['aA']))}; {full(math.hypot(*K['aB']))}")
    line("preset lengths a, b, c, g (mm); (m)", "30, 60, 70, 80; 0.030, 0.060, 0.070, 0.080")
    line("speed ratio 10/100, squared; 50/100, squared; 150/100, squared", "0.1, 0.01; 0.5, 0.25; 1.5, 2.25")
    line("5 times the speed, 25 times the torque; 2 times, 4 times", "5, 25; 2, 4")
    line("91.29 W times 100 rad/s (the wrong product in a quick check)", full(91.29 * 100))
    line("real time of one turn at 10, 50, 100 rad/s (s)",
         "; ".join(full(TAU / w) for w in (10.0, 50.0, 100.0)))
    line("time of one turn on screen (s); degrees per second on screen", "8; 45")

    terms("P001 (preset, crank 90 deg, 100 rad/s)", pre)
    K0 = kin_angle(pre["geo"], pre["th2"], 100.0)
    S0 = forces_solve(pre, K0)
    f21 = (-S0["F12"][0], -S0["F12"][1])
    f41 = (-S0["F14"][0], -S0["F14"][1])
    size_line("C8 force of the crank on the frame at O2, -F12 (N)", f21)
    size_line("C8 force of the rocker on the frame at O4, -F14 (N)", f41)
    size_line("C8 their sum (N)", (f21[0] + f41[0], f21[1] + f41[1]))

    ten = mk(PRE, 90.0, 10.0, **PROP)
    S10 = forces_solve(ten, kin_angle(ten["geo"], ten["th2"], 10.0))
    for k in ("F12", "F32", "F43", "F14"):
        size_line(f"P002 inertia part, 10 rad/s, horizontal: {k} (N)", S10[k])
    terms("P002 weight part (slow-turning limit, vertical: speed set to zero below)", mk(PRE, 90.0, 0.0, vertical=True, **PROP))
    V = forces_solve(mk(PRE, 90.0, 10.0, vertical=True, **PROP), kin_angle(pre["geo"], pre["th2"], 10.0))
    line("P002 power: T w2 (W)", full(V["T"] * 10))
    q = kin_quasistatic(pre["geo"], pre["th2"])
    VL = forces_solve(mk(PRE, 90.0, 0.0, vertical=True, M4=-1.5, **PROP), q)
    line("A001 slow, vertical plane, with the load: T (N m)", full(VL["T"]))

    c3 = mk(PRE, 180.0, 100.0, **PROP)
    terms("P003 (preset, crank 180 deg)", c3)
    slip("P003a", "inertia couples left out", dict(c3, I3=0.0, I4=0.0))

    c4 = mk((50.0, 120.0, 100.0, 150.0), 45.0, 40.0, m3=0.40, I3=bar(0.40, 0.12),
            m4=0.30, I4=bar(0.30, 0.10), M4=-3.0)
    terms("P004 (50/120/100/150 mm)", c4)
    slip("P004a", "load couple forgotten", dict(c4, M4=0.0))
    slip("P004b", "load couple taken counter-clockwise, +3 N m", dict(c4, M4=3.0))
    slip("P004c", "inertia couples left out", dict(c4, I3=0.0, I4=0.0))

    c6 = mk(PRE, 90.0, 50.0, M4=-1.5, **PROP)
    Sq = forces_solve(mk(PRE, 90.0, 0.0, M4=-1.5, **PROP), q)
    S50 = forces_solve(mk(PRE, 90.0, 50.0, **PROP), kin_angle(pre["geo"], pre["th2"], 50.0))
    terms("P006 (preset, 50 rad/s with the load)", c6)
    for k in ("F43",):
        size_line(f"P006 inertia part at 50 rad/s: {k} (N)", S50[k])
        size_line(f"P006 load part: {k} (N)", Sq[k])
        line("slip P006a: sizes of F43 added (N)", full(math.hypot(*S50[k]) + math.hypot(*Sq[k])))
        half = (Sq[k][0] + 0.5 * S0[k][0], Sq[k][1] + 0.5 * S0[k][1])
        line("slip P006b: inertia part halved, not quartered: T (N m); |F43| (N)",
             f"{full(Sq['T'] + 0.5 * S0['T'])}; {full(math.hypot(*half))}")

    line("slip P101: inertia about one end, m L^2/3 (kg m^2); L^2 (m^2); couple with it (N m)",
         f"{full(0.30 * 0.090 ** 2 / 3)}; {full(0.090 ** 2)}; {full(0.30 * 0.090 ** 2 / 3 * 1500)}")
    line("P102 L^2 (m^2); I_G (kg m^2)", f"{full(0.100 ** 2)}; {full(bar(0.25, 0.100))}")

    c19 = mk((40.0, 100.0, 90.0, 110.0), 60.0, 60.0, m3=0.30, I3=bar(0.30, 0.10), m4=0.25, I4=bar(0.25, 0.09))
    line("P103 I3; I4 (kg m^2)", f"{full(c19['I3'])}; {full(c19['I4'])}")
    terms("P103 (40/100/90/110 mm)", c19)
    slip("P103a", "inertia couples left out", dict(c19, I3=0.0, I4=0.0))

    c20 = mk((45.0, 110.0, 85.0, 120.0), 200.0, 6.0, m2=0.20, m3=0.35, I3=bar(0.35, 0.11), m4=0.28,
             I4=bar(0.28, 0.085), vertical=True)
    line("P104 I3; I4 (kg m^2)", f"{full(c20['I3'])}; {full(c20['I4'])}")
    terms("P104 (45/110/85/120 mm, vertical)", c20)
    slip("P104a", "weights left out", dict(c20, vertical=False), keys=("F12", "F32"))
    slip("P104b", "inertia left out (weights only)", c20, quasi=True, keys=("F12", "F32"))

    line("slip P105a: load term with the wrong sign (N m)", full((99.1041412867225 - 26.2428694593734) / 100))
    line("slip P105b: load left out (N m)", full(99.1041412867225 / 100))
    line("slip P106: divided by the speed ratio (N m)", full(4 / 0.122664887883162))
    line("slip P107: 1.5 times, not 2.25 times: T (N m); |F43| (N)", f"{full(0.912937942845476 * 1.5)}; {full(18.0889410922707 * 1.5)}")


# the rules of SSOT 2.2 and 2.6, applied to the inputs of the invalid fixtures
PRESET_INPUT = dict(crankM=0.030, couplerM=0.060, rockerM=0.070, frameM=0.080, branch=1,
                    crankSpeedRadPerS=100.0, crankMassKg=0.15, couplerMassKg=0.20,
                    couplerInertiaKgM2=6.0e-5, rockerMassKg=0.24, rockerInertiaKgM2=9.8e-5,
                    plane="horizontal", rockerLoadCoupleNm=0.0)


def refusal(p):
    """(status, code) for a set of inputs, or ("valid", "")."""
    if set(p) != set(PRESET_INPUT):
        return "invalid-input", "d10.not-valid"
    if p["plane"] not in ("horizontal", "vertical"):
        return "invalid-input", "d10.not-valid"
    if not all(math.isfinite(v) for k, v in p.items() if k != "plane"):
        return "invalid-input", "d10.not-valid"
    for k in ("crankM", "couplerM", "rockerM", "frameM"):
        mm = p[k] * 1000
        if abs(mm - round(mm)) > 1e-9 or not 10 <= round(mm) <= 300:
            return "invalid-input", "K01"
    masses = ("crankMassKg", "couplerMassKg", "rockerMassKg")
    if any(p[k] < 0 for k in masses):
        return "invalid-input", "d10.mass-negative"
    if p["couplerInertiaKgM2"] < 0 or p["rockerInertiaKgM2"] < 0:
        return "invalid-input", "d10.inertia-negative"
    if (any(p[k] > 10 for k in masses) or abs(p["crankSpeedRadPerS"]) > 1000
            or abs(p["rockerLoadCoupleNm"]) > 20 or p["branch"] != 1):
        return "invalid-input", "d10.out-of-range"
    for m, i, L in (("couplerMassKg", "couplerInertiaKgM2", "couplerM"), ("rockerMassKg", "rockerInertiaKgM2", "rockerM")):
        if p[m] == 0 and p[i] > 0:
            return "invalid-input", "d10.inertia-without-mass"
        if p[i] > p[m] * p[L] ** 2 / 4:
            return "invalid-input", "d10.inertia-too-large"
    return "valid", ""


def section_invalid():
    header("19. INVALID INPUTS AND QUERIES (D10-F25 to D10-F31): the rules of 2.2 and 2.6")
    cases = [("F25", dict(couplerMassKg=-0.1)), ("F26", dict(couplerMassKg=0.0)),
             ("F27", dict(couplerInertiaKgM2=2.0e-4)), ("F28", dict(crankSpeedRadPerS=1200.0)),
             ("F29-1", dict(plane="sideways")), ("F29-2", dict(rockerMassKg=None)),
             ("F29-3", dict(extraKey=1.0)), ("F30", dict(crankM=0.008))]
    for name, change in cases:
        p = dict(PRESET_INPUT)
        for k, v in change.items():
            if v is None:
                del p[k]
            else:
                p[k] = v
        status, code = refusal(p)
        text = ", ".join(f"{k} missing" if v is None else f"{k} = {v}" for k, v in change.items())
        ln = line(f"{name} {text}", f"{status}; {code}")
        CASES[name] = (p, False)
        KEPT[name] = ((status, code), ln)
    if refusal(PRESET_INPUT) != ("valid", ""):
        raise SystemExit("the preset must be valid")
    for name, th in (("F31-1", -0.1), ("F31-2", 7.0)):
        status = "unsupported" if not 0 <= th <= TAU else "valid"
        ln = line(f"{name} query crank angle {th} rad", f"{status}; d10.angle-out-of-range")
        KEPT[name] = ((status, "d10.angle-out-of-range", th), ln)


def section_givens():
    header("20. GIVEN VALUES OF THE MANUSCRIPT (kept here so that every number a learner reads is printed)")
    line("P101 givens: m (kg); L (mm); aG (m/s^2); al (rad/s^2)", "0.30; 90; (-40, 25); -1500")
    line("P102 givens: m (kg); L (mm); aG (m/s^2); al (rad/s^2)", "0.25; 100; (5, -120); 800")
    line("quick-check choices for the torque at ten times the speed", "10, 100, 1000")
    for name in ("greatestAt", "leastAt", "grid360greatestAt", "grid360leastAt", "grid3600greatestAt",
                 "grid3600leastAt"):
        value = KEPT[f"F6.{name}"][0]
        line(f"F6 {name} in rad", full(value))
        keep(f"F6.{name}", value)


# ----------------------------------------------------------------------------- numbers printed by the app's written sections

WRITTEN = []


def written(key, value):
    """One number (or pair) a learner reads in the app, in the unit of the page; kept for --fixtures."""
    text = vec(value) if isinstance(value, (list, tuple)) else full(value)
    ln = line(f"written {key}", text)
    WRITTEN.append(key)
    keep(f"written.{key}", value)
    return ln


def written_case(p, case, quasi=False):
    """Every intermediate number of one case, solved in the taught order."""
    a, b, c, g = case["geo"]
    K = kin_quasistatic(case["geo"], case["th2"]) if quasi else kin_angle(case["geo"], case["th2"], case["w2"])
    H = forces_hand(case, K)
    mm = lambda q: (q[0] * 1000, q[1] * 1000)
    sub = lambda q, r: (q[0] - r[0], q[1] - r[1])
    A, B, G3, G4, O4 = K["A"], K["B"], K["G3"], K["G4"], (g, 0.0)
    for name, pt in (("A", A), ("B", B), ("G3", G3), ("G4", G4), ("O4", O4)):
        written(f"{p}.{name}Mm", mm(pt))
    written(f"{p}.G3minusAMm", mm(sub(G3, A)))
    written(f"{p}.G4minusO4Mm", mm(sub(G4, O4)))
    u, w = sub(B, O4), sub(B, A)
    written(f"{p}.uMm", mm(u))
    written(f"{p}.wMm", mm(w))
    for name in ("w3", "w4"):
        written(f"{p}.{name}", K[name])
    for name in ("al3", "al4"):
        written(f"{p}.{name}", K[name])
    for name in ("aA", "aB", "aG3", "aG4", "vG3", "vG4"):
        if name in K:
            written(f"{p}.{name}", K[name])
            written(f"{p}.{name}Size", math.hypot(*K[name]))
    if not quasi:
        written(f"{p}.mG3v", case["m3"] * (K["aG3"][0] * K["vG3"][0] + K["aG3"][1] * K["vG3"][1]))
        written(f"{p}.Ial3", case["I3"] * K["al3"] * K["w3"])
        written(f"{p}.mG4v", case["m4"] * (K["aG4"][0] * K["vG4"][0] + K["aG4"][1] * K["vG4"][1]))
        written(f"{p}.Ial4", case["I4"] * K["al4"] * K["w4"])
        written(f"{p}.kinetic", torque_power(case, K, case["w2"])[1])
        written(f"{p}.weightPower", torque_power(case, K, case["w2"])[2])
        written(f"{p}.loadPower", torque_power(case, K, case["w2"])[3])
    for name, m in (("weight2", case["m2"]), ("weight3", case["m3"]), ("weight4", case["m4"])):
        written(f"{p}.{name}", m * G0)
    written(f"{p}.I3", case["I3"])
    written(f"{p}.I4", case["I4"])
    for name in ("P3", "P4", "F43", "F14", "F32", "F12"):
        written(f"{p}.{name}", H[name])
        written(f"{p}.{name}Size", math.hypot(*H[name]))
    for name in ("C3", "C4", "k1", "k2", "T"):
        written(f"{p}.{name}", H[name])
    written(f"{p}.inertiaCouple4", -case["I4"] * K["al4"])
    written(f"{p}.crossG4", cross(sub(G4, O4), H["P4"]))
    written(f"{p}.crossG3", cross(sub(G3, A), H["P3"]))
    D = cross(u, w)
    written(f"{p}.D", D)
    written(f"{p}.numeratorX", H["k1"] * w[0] - u[0] * H["k2"])
    written(f"{p}.numeratorY", H["k1"] * w[1] - u[1] * H["k2"])


def written_slip(key, case, what, quasi=False):
    K = kin_quasistatic(case["geo"], case["th2"]) if quasi else kin_angle(case["geo"], case["th2"], case["w2"])
    H = forces_hand(case, K)
    for name in what:
        written(f"{key}.{name}", H["T"] if name == "T" else math.hypot(*H[name]))


def section_written():
    header("21. NUMBERS PRINTED BY THE APP'S WRITTEN SECTIONS (every value above is unchanged)")
    pre = mk(PRE, 90.0, 100.0, **PROP)
    K0 = kin_angle(pre["geo"], pre["th2"], 100.0)
    S0 = forces_solve(pre, K0)
    q = kin_quasistatic(pre["geo"], pre["th2"])
    loaded = mk(PRE, 90.0, 0.0, M4=-1.5, **PROP)
    Sq = forces_solve(loaded, q)

    # P001 and the concept examples
    written_case("p001", pre)
    f21 = (-S0["F12"][0], -S0["F12"][1])
    f41 = (-S0["F14"][0], -S0["F14"][1])
    written("shared.frameO2", f21)
    written("shared.frameO4", f41)
    written("shared.frameSum", (f21[0] + f41[0], f21[1] + f41[1]))
    written("shared.wrongProduct", torque_power(pre, K0, 100.0)[1] * 100.0)

    # P002: weights (slow-turning, vertical), the inertia part at 100 rad/s times 0.01, and the whole at 10 rad/s
    weights = mk(PRE, 90.0, 0.0, vertical=True, **PROP)
    written_case("p002", weights, quasi=True)
    for name in ("F12", "F32", "F43", "F14"):
        written(f"p002.inertia{name}", (S0[name][0] * 0.01, S0[name][1] * 0.01))
    written("p002.inertiaT", S0["T"] * 0.01)
    ten = mk(PRE, 90.0, 10.0, vertical=True, **PROP)
    K10 = kin_angle(ten["geo"], ten["th2"], 10.0)
    V = forces_solve(ten, K10)
    for name in ("F12", "F32", "F43", "F14"):
        written(f"p002.total{name}", V[name])
        written(f"p002.total{name}Size", math.hypot(*V[name]))
    dKE, Pg = torque_power(ten, K10, 10.0)[1:3]
    Tw = forces_solve(weights, q)["T"]
    written("p002.kinetic10", dKE)
    written("p002.gravityPower", Pg)
    written("p002.netPower", V["T"] * 10.0)
    written("p002.totalT", V["T"])
    written("p002.ratio", abs(Tw / (S0["T"] * 0.01)))

    written_case("p003", mk(PRE, 180.0, 100.0, **PROP))
    c3 = mk(PRE, 180.0, 100.0, **PROP)
    written_slip("p003.slipNoCouples", dict(c3, I3=0.0, I4=0.0), ("F12", "F43", "F14", "T"))
    written("p003.slipSign", -forces_hand(c3, kin_angle(c3["geo"], c3["th2"], 100.0))["T"])

    c4 = mk((50.0, 120.0, 100.0, 150.0), 45.0, 40.0, m3=0.40, I3=bar(0.40, 0.12),
            m4=0.30, I4=bar(0.30, 0.10), M4=-3.0)
    written_case("p004", c4)
    written_slip("p004.slipNoLoad", dict(c4, M4=0.0), ("F12", "F43", "F14", "T"))
    written_slip("p004.slipLoadSign", dict(c4, M4=3.0), ("F12", "F43", "F14", "T"))
    written_slip("p004.slipNoCouples", dict(c4, I3=0.0, I4=0.0), ("F12", "F43", "F14", "T"))

    # P005
    written_case("p005", loaded, quasi=True)
    u = (q["B"][0] - pre["geo"][3], q["B"][1])
    w = (q["B"][0] - q["A"][0], q["B"][1] - q["A"][1])
    written("p005.sine", abs(cross(u, w)) / (math.hypot(*u) * math.hypot(*w)))

    # P006
    S50 = forces_solve(mk(PRE, 90.0, 50.0, **PROP), kin_angle(pre["geo"], pre["th2"], 50.0))
    part = (0.25 * S0["F43"][0], 0.25 * S0["F43"][1])
    written("p006.inertiaT", 0.25 * S0["T"])
    written("p006.inertiaF43", part)
    written("p006.T100", S0["T"])
    written("p006.F43at100", S0["F43"])
    written("p006.slowT", Sq["T"])
    written("p006.slowF43", Sq["F43"])
    c6 = mk(PRE, 90.0, 50.0, M4=-1.5, **PROP)
    S6 = forces_solve(c6, kin_angle(c6["geo"], c6["th2"], 50.0))
    written("p006.F43", S6["F43"])
    written("p006.slipHalvedT", Sq["T"] + 0.5 * S0["T"])
    half = (Sq["F43"][0] + 0.5 * S0["F43"][0], Sq["F43"][1] + 0.5 * S0["F43"][1])
    written("p006.slipHalvedF43", math.hypot(*half))
    written("p006.slipSizes", math.hypot(*S50["F43"]) + math.hypot(*Sq["F43"]))

    # Items
    written("p101.slipEndInertia", 0.30 * 0.090 ** 2 / 3)
    written("p101.slipEndCouple", 0.30 * 0.090 ** 2 / 3 * 1500)
    written("p102.L2", 0.100 ** 2)
    c19 = mk((40.0, 100.0, 90.0, 110.0), 60.0, 60.0, m3=0.30, I3=bar(0.30, 0.10), m4=0.25, I4=bar(0.25, 0.09))
    written_case("p103", c19)
    written_slip("p103.slipNoCouples", dict(c19, I3=0.0, I4=0.0), ("F43", "T"))
    written("p103.slipSign", -forces_hand(c19, kin_angle(c19["geo"], c19["th2"], 60.0))["T"])
    c20 = mk((45.0, 110.0, 85.0, 120.0), 200.0, 6.0, m2=0.20, m3=0.35, I3=bar(0.35, 0.11), m4=0.28,
             I4=bar(0.28, 0.085), vertical=True)
    written_case("p104", c20)
    H20 = forces_hand(c20, kin_angle(c20["geo"], c20["th2"], 6.0))
    written("p104.slipNoCrankWeight", math.hypot(*H20["F32"]))
    flat = dict(c20, vertical=False)
    written("p104.slipNoWeights", forces_hand(flat, kin_angle(flat["geo"], flat["th2"], 6.0))["T"])
    c21 = dict(PRESET_INPUT)
    pc = mk(PRE, 300.0, 100.0, M4=1.0, **PROP)
    written_case("p105", pc)
    K21 = kin_angle(pc["geo"], pc["th2"], 100.0)
    _, dKE21, _, PM21 = torque_power(pc, K21, 100.0)
    written("p105.slipLoadSign", (dKE21 + PM21) / 100.0)
    written("p105.slipNoLoad", dKE21 / 100.0)
    written("p106.omega4At8", 8 * kin_angle((0.050, 0.120, 0.100, 0.150), 45.0 * DEG, 1.0)["w4"])
    written("p106.ratioRounded", 0.9813 / 8)
    written("p106.torqueRounded", 4 * (0.9813 / 8))
    written("p106.slipDivided", 4 / (0.122664887883162))
    written("p107.slipT", 1.5 * S0["T"])
    written("p107.slipF43", 1.5 * math.hypot(*S0["F43"]))
    written("p107.T", 2.25 * S0["T"])
    written("p107.F43", 2.25 * math.hypot(*S0["F43"]))

    # The activities and concepts
    upright = mk(PRE, 90.0, 0.0, vertical=True, M4=-1.5, **PROP)
    written("shared.uprightLoadT", forces_solve(upright, q)["T"])
    written("shared.ratio3606", q["w4"])
    for tag, key in (("48", "F7b"), ("240", "F7c")):
        case, quasi = CASES[key]
        stop = mk(PRE, case["th2_deg"], 0.0, M4=-1.5, **PROP)
        St = forces_solve(stop, kin_quasistatic(stop["geo"], stop["th2"]))
        written(f"shared.stopPin{tag}", math.hypot(*St["F12"]))
    slow = [forces_solve(loaded, kin_quasistatic(pre["geo"], TAU * i / 3600))["T"] for i in range(3600)]
    written("shared.slowLeast", min(slow))
    written("shared.slowGreatest", max(slow))
    t4 = [kin_angle(pre["geo"], CASES[k][0]["th2"], 1.0)["t4"] for k in ("F7b", "F7c")]
    swing = abs(math.atan2(math.sin(t4[1] - t4[0]), math.cos(t4[1] - t4[0])))
    written("shared.swingDeg", swing / DEG)
    written("shared.loadWork", 1.5 * swing)
    best = {}
    for i in range(3600):
        case = mk(PRE, i / 10.0, 100.0, **PROP)
        S = forces_solve(case, kin_angle(case["geo"], case["th2"], 100.0))
        for name in ("F12", "F32", "F43", "F14"):
            size = math.hypot(*S[name])
            if name not in best or size > best[name][0]:
                best[name] = (size, i / 10.0)
    for name, (size, deg) in best.items():
        written(f"shared.peak{name}", size)
        written(f"shared.peak{name}Deg", deg)
    for w2 in (10.0, 50.0, 100.0):
        written(f"shared.turnSeconds{int(w2)}", TAU / w2)
    up10 = mk(PRE, 90.0, 10.0, vertical=True, **PROP)
    written("shared.upright10T", forces_solve(up10, kin_angle(up10["geo"], up10["th2"], 10.0))["T"])
    Tw = forces_solve(weights, q)["T"]
    written("shared.weightT", Tw)
    written("shared.weightsOverInertia10", abs(Tw / (S0["T"] * 0.01)))
    written("shared.weightsOverInertia100", abs(Tw / S0["T"]))


def main():
    emit("D10 Dynamic link forces: topic-local reference (revision 0.3 of the topic specification)")
    emit("Python standard library only; g = 9.80665 m/s^2; SI units unless a label says otherwise")
    section_kinematics()
    Rp = section_preset()
    Rs = section_static()
    section_inertia_and_load(Rp, Rs)
    section_speeds(Rp)
    section_turn()
    section_stop()
    section_w2()
    section_p1()
    section_p2()
    section_p006(Rp, Rs)
    section_f0()
    section_singular()
    section_zero()
    section_assessment()
    section_cites()
    section_worst()
    section_phase_b()
    section_invalid()
    section_givens()
    section_written()


# ---------------------------------------------------------------- --fixtures: draft/fixtures.json (pure data)

def clean(v):
    """Lists for tuples, and no negative zero."""
    if isinstance(v, (list, tuple)):
        return [clean(x) for x in v]
    return v + 0.0


def inputs_of(key, query=True):
    """The inputs of a solved case under the logical names of SSOT 2.2, in SI units."""
    case, quasi = CASES[key]
    a, b, c, g = case["geo"]
    out = {"crankM": a, "couplerM": b, "rockerM": c, "frameM": g, "branch": 1,
           "crankSpeedRadPerS": 0.0 if quasi else case["w2"], "crankMassKg": case["m2"],
           "couplerMassKg": case["m3"], "couplerInertiaKgM2": case["I3"], "rockerMassKg": case["m4"],
           "rockerInertiaKgM2": case["I4"], "plane": "vertical" if case["vertical"] else "horizontal",
           "rockerLoadCoupleNm": case["M4"]}
    if query:
        out["query"] = {"crankAngleRad": case["th2"]}
    return out


def scales(key):
    """Natural scales of SSOT 5.1 for one case: force, torque, speed w2."""
    case, quasi = CASES[key]
    a, b, c, g = case["geo"]
    w2 = 0.0 if quasi else abs(case["w2"])
    mass = case["m2"] + case["m3"] + case["m4"]
    force = mass * max(w2 * w2 * a, G0 if case["vertical"] else 0.0) + abs(case["M4"]) / min(b, c)
    return force, force * a, w2


def fx(name, unit, atol, rtol=1e-9):
    """One expected value, as the run kept it, with the output line that printed it."""
    value, ln = KEPT[name]
    out = {"value": clean(value), "unit": unit}      # "1" marks a dimensionless value
    out["line"] = f"d10:L{ln}"
    out["tolerance"] = {"rtol": rtol, "atol": atol}
    return out


def fixtures():
    out = []

    def add(fid, purpose, inputs, expected, status="valid", codes=None, note=None, ln=None):
        item = {"id": fid, "purpose": purpose, "inputs": inputs, "status": status}
        if codes:
            item["codes"] = codes
        if note:
            item["note"] = note
        if ln:
            item["line"] = f"d10:L{ln}"
        item["expected"] = expected
        out.append(item)

    def solved(key, names, zero=False):
        """Expected values of one solved case; names are those kept by run()."""
        force, torque, w2 = scales(key)
        case, quasi = CASES[key]
        a, b, c, g = case["geo"]
        fa = 1e-12 if zero else 1e-9 * force
        ta = 1e-14 if zero else 1e-9 * torque
        spd = 1.0 if quasi else w2
        kind = {"A": ("m", 1e-9 * a), "B": ("m", 1e-9 * a),
                "w3": ("1" if quasi else "rad/s", 1e-9 * spd), "w4": ("1" if quasi else "rad/s", 1e-9 * spd),
                "al3": ("rad/s2", 1e-9 * spd * spd), "al4": ("rad/s2", 1e-9 * spd * spd),
                "inertiaForce3": ("N", fa), "inertiaForce4": ("N", fa),
                "inertiaCouple3": ("N m", ta), "inertiaCouple4": ("N m", ta),
                "F12": ("N", fa), "F32": ("N", fa), "F43": ("N", fa), "F14": ("N", fa),
                "F12size": ("N", fa), "F32size": ("N", fa), "F43size": ("N", fa), "F14size": ("N", fa),
                "T": ("N m", ta), "Tcheck": ("N m", ta), "frameForce": ("N", fa),
                "dKE": ("W", 1e-9 * torque * spd), "loadPower": ("W", 1e-9 * torque * spd),
                "weightPower": ("W", 1e-9 * torque * spd), "determinant": ("m2", 1e-9 * b * c)}
        res = {}
        for n in names:
            unit, atol = kind[n]
            res[n] = fx(f"{key}.{n}", unit, atol)
        return res

    pins = ["F12", "F32", "F43", "F14"]
    sizes = ["F12size", "F32size", "F43size", "F14size"]

    add("D10-F0", "Starter hand-check: one body",
        {"massKg": 2.0, "accelerationMS2": [3.0, 0.0], "inertiaKgM2": 0.1, "angularAccelerationRadS2": 4.0},
        {"netForce": fx("F0.netForce", "N", 6e-9), "netMoment": fx("F0.netMoment", "N m", 4e-10)})

    a, w = 0.030, 10.0
    add("D10-F1", "Consumed kinematics reproduce K01-F4 and K05-F4; the mass-centre rule", inputs_of("F1"),
        {"omega3": fx("F1.w3", "rad/s", 1e-9 * w), "omega4": fx("F1.w4", "rad/s", 1e-9 * w),
         "alpha3": fx("F1.al3", "rad/s2", 1e-9 * w * w), "alpha4": fx("F1.al4", "rad/s2", 1e-9 * w * w),
         "speedB": fx("F1.vB", "m/s", 1e-9 * a * w), "accelerationB": fx("F1.aB", "m/s2", 1e-9 * a * w * w),
         "aG3": fx("F1.aG3", "m/s2", 1e-9 * a * w * w), "aG4": fx("F1.aG4", "m/s2", 1e-9 * a * w * w)})

    add("D10-F2", "Preset at 90 deg and 100 rad/s, horizontal, no load (P001)", inputs_of("F2"),
        solved("F2", ["B", "inertiaForce3", "inertiaCouple3", "inertiaForce4", "inertiaCouple4"] + pins + sizes
               + ["T", "Tcheck", "dKE", "frameForce", "determinant"]))
    add("D10-F3", "Slow-turning limit with M4 = -1.5 N m (A001, P005); w3, w4 are ratios to the crank speed",
        inputs_of("F3"), solved("F3", ["w3", "w4"] + pins + ["F12size", "T", "Tcheck", "frameForce"]))
    add("D10-F4", "Inertia and load together", inputs_of("F4"),
        solved("F4", ["F12", "F12size", "F43", "F43size", "F14", "F14size", "T", "loadPower"]))

    for tag, label in (("10", "10"), ("50", "50"), ("100", "100"), ("150", "150"), ("reversed", "-100")):
        force, torque, w2 = scales(f"F5-{tag}")
        tname = f"F5.T{tag}" if tag != "reversed" else "F5.Treversed"
        fname = f"F5.F32size{tag}" if tag != "reversed" else "F5.F32sizereversed"
        expected = {"T": fx(tname, "N m", 1e-9 * torque), "F32size": fx(fname, "N", 1e-9 * force)}
        if tag == "100":
            expected["power"] = fx("F5.power", "W", 1e-9 * torque * w2)
        if tag == "reversed":
            expected["power"] = fx("F5.powerReversed", "W", 1e-9 * torque * w2)
        add(f"D10-F5-{tag}", f"Speed squared: the preset at {label} rad/s", inputs_of(f"F5-{tag}"), expected)

    force, torque, w2 = scales("F6")
    turn = {"meanT": fx("F6.mean3600", "N m", 1e-12, 0.0), "meanT1440": fx("F6.mean1440", "N m", 1e-12, 0.0),
            "meanTWithLoad": fx("F6.meanLoad", "N m", 1e-12, 0.0),
            "greatestT": fx("F6.greatestT", "N m", 1e-9 * torque),
            "greatestAt": fx("F6.greatestAt", "rad", 1e-6, 0.0),
            "leastT": fx("F6.leastT", "N m", 1e-9 * torque), "leastAt": fx("F6.leastAt", "rad", 1e-6, 0.0)}
    for n in (360, 3600):
        for which in ("greatest", "least"):
            turn[f"grid{n}{which}"] = fx(f"F6.grid{n}{which}", "N m", 1e-9 * torque)
            turn[f"grid{n}{which}At"] = fx(f"F6.grid{n}{which}At", "rad", 1e-12, 0.0)
    turn["every30degT"] = fx("F6.every30", "N m", 1e-9 * torque)
    add("D10-F6", "One turn at 100 rad/s, no load; meanTWithLoad is with M4 = -1.5 N m",
        inputs_of("F6", query=False), turn, note="swept run over 0 to 2 pi; a mean of zero passes within 1e-12 N m")

    add("D10-F7-1", "Extended rocker stop at speed", inputs_of("F7a"),
        solved("F7a", ["w3", "w4", "F43", "F14", "F12size", "T"]))
    for fid, key, stop in (("D10-F7-2", "F7b", "Extended"), ("D10-F7-3", "F7c", "Folded")):
        expected = solved(key, pins + ["T"])
        expected["T"]["tolerance"] = {"rtol": 0.0, "atol": 1e-12}
        add(fid, f"{stop} rocker stop, slow with load: no torque", inputs_of(key), expected)

    add("D10-F8-1", "Vertical plane at 10 rad/s (P002)", inputs_of("F8a"),
        solved("F8a", ["F12", "F12size", "F32size", "F43size", "F14size", "T", "frameForce"]))
    add("D10-F8-2", "Vertical plane at 100 rad/s", inputs_of("F8b"), solved("F8b", ["T", "F12size"]))
    slow = solved("F8c", ["F12", "T", "frameForce"])
    slow["weightOverInertiaTorqueAt10"] = fx("F8.ratio10", "1", 1e-9)
    slow["weightOverInertiaTorqueAt100"] = fx("F8.ratio100", "1", 1e-11)
    slow["speedOfEqualTorques"] = fx("F8.equalSpeed", "rad/s", 1e-8)
    add("D10-F8-3", "Vertical plane, slow-turning limit: weights alone", inputs_of("F8c"), slow)

    add("D10-F9", "Preset at 180 deg (P003)", inputs_of("F9"),
        solved("F9", ["B", "w3", "w4", "al3", "al4", "F12size", "F43", "F43size", "F14size", "T"]))
    add("D10-F10", "Another linkage with a load (P004)", inputs_of("F10"),
        solved("F10", ["B", "w3", "w4", "al3", "al4", "F12size", "F43", "F43size", "F14size", "T", "dKE",
                       "loadPower"]))
    add("D10-F11", "Preset at 50 rad/s with M4 = -1.5 N m (P006)", inputs_of("F11"),
        solved("F11", ["F12", "F12size", "F43", "F43size", "F14size", "T"]))

    pm = {"branch": 1, "crankSpeedRadPerS": 10.0, "crankMassKg": PROP["m2"], "couplerMassKg": PROP["m3"],
          "couplerInertiaKgM2": PROP["I3"], "rockerMassKg": PROP["m4"], "rockerInertiaKgM2": PROP["I4"],
          "plane": "horizontal", "rockerLoadCoupleNm": 0.0}
    add("D10-F12", "Coupler and rocker in one line (K01-F18)",
        {"crankM": 0.040, "couplerM": 0.030, "rockerM": 0.050, "frameM": 0.060, **pm,
         "couplerInertiaKgM2": bar(PROP["m3"], 0.030), "rockerInertiaKgM2": bar(PROP["m4"], 0.050),
         "query": {"crankAngleRad": math.acos(-0.25)}}, {}, "singular",
        note="K01's status and sentence are passed on; no pin force or torque is reported", ln=KEPT["F12.singular"][1])
    add("D10-F13", "No assembly (K01-F19)",
        {"crankM": 0.050, "couplerM": 0.040, "rockerM": 0.030, "frameM": 0.100, **pm,
         "couplerInertiaKgM2": bar(PROP["m3"], 0.040), "rockerInertiaKgM2": bar(PROP["m4"], 0.030),
         "query": {"crankAngleRad": math.pi / 2}}, {}, "infeasible",
        note="K01's status and sentence are passed on", ln=KEPT["F13.infeasible"][1])
    anyq = inputs_of("F2", query=False)
    add("D10-F14", "Rank is lost only at K01's singular pose",
        {**anyq, "crankAnglesDeg": [0, 37, 90, 150, 210, 300]},
        {"determinantOverCross": fx("F14.ratio", "1", 1e-9), "leastAbsSinOverTurn": fx("F14.leastSin", "1", 1e-9)})
    add("D10-F15", "No masses and no load", inputs_of("F15"),
        {"T": fx("F15.T", "N m", 1e-14, 0.0), "F12size": fx("F15.F12size", "N", 1e-12, 0.0)},
        note="every force direction is Not defined")
    add("D10-F16", "Slow-turning limit without load", inputs_of("F16"),
        {"T": fx("F16.T", "N m", 1e-14, 0.0), "F12size": fx("F16.F12size", "N", 1e-12, 0.0)})

    add("D10-F17", "Inertia load of one link (P101)",
        {"massKg": 0.30, "lengthM": 0.090, "accelerationMS2": [-40.0, 25.0], "angularAccelerationRadS2": -1500.0},
        {"inertiaKgM2": fx("F17.inertia", "kg m2", 1e-13), "inertiaForce": fx("F17.force", "N", 1e-8),
         "inertiaForceSize": fx("F17.forceSize", "N", 1e-8), "inertiaCouple": fx("F17.couple", "N m", 1e-9)})
    add("D10-F18", "Inertia load of one link (P102)",
        {"massKg": 0.25, "lengthM": 0.100, "accelerationMS2": [5.0, -120.0], "angularAccelerationRadS2": 800.0},
        {"inertiaKgM2": fx("F18.inertia", "kg m2", 1e-13), "inertiaCouple": fx("F18.couple", "N m", 1e-9),
         "inertiaForce": fx("F18.force", "N", 1e-8), "inertiaForceSize": fx("F18.forceSize", "N", 1e-8)})
    add("D10-F19", "P103", inputs_of("F19"),
        solved("F19", ["B", "F43", "F43size", "F12size", "F14size", "T", "Tcheck"]))
    p104 = solved("F20", ["F12", "F12size", "F32size", "T", "Tcheck"])
    p104["weightAloneT"] = fx("F20.weightAloneT", "N m", 1e-9 * scales("F20")[1])
    add("D10-F20", "P104, vertical plane", inputs_of("F20"), p104)
    add("D10-F21", "P105, power balance", inputs_of("F21"), solved("F21", ["T", "Tcheck", "dKE", "loadPower"]))
    p106 = solved("F22", ["T", "Tcheck", "F12size", "F32size", "F43size", "F14size"])
    p106["omega4OverOmega2"] = fx("F22.ratio", "1", 1e-9)
    add("D10-F22", "P106, slow turning with light links", inputs_of("F22"), p106)
    force, torque, w2 = scales("F23")
    add("D10-F23", "P107, the preset at 150 rad/s", inputs_of("F23"),
        {"T": fx("F23.T", "N m", 1e-9 * torque), "F43size": fx("F23.F43size", "N", 1e-9 * force)})
    force, torque, w2 = scales("F24")
    add("D10-F24", "P108: mean with the load; T at 15 and 330 deg without it", inputs_of("F24", query=False),
        {"meanTWithLoad": fx("F24.meanLoad", "N m", 1e-12, 0.0), "T15NoLoad": fx("F24.T15", "N m", 1e-9 * torque),
         "T330NoLoad": fx("F24.T330", "N m", 1e-9 * torque)},
        note="T15NoLoad and T330NoLoad have rockerLoadCoupleNm 0")

    purposes = {"F25": "Negative mass", "F26": "Inertia without mass", "F27": "Inertia too large",
                "F28": "Speed out of range", "F29-1": "Unknown plane", "F29-2": "A key missing",
                "F29-3": "An extra key", "F30": "Geometry refused by K01 (K01-F20)"}
    for name, purpose in purposes.items():
        (status, code), ln = KEPT[name]
        add(f"D10-{name}", purpose, {**CASES[name][0], "query": {"crankAngleRad": math.pi / 2}}, {}, status,
            None if code == "K01" else [code],
            "K01's status and message are passed on; K01 has no code" if code == "K01" else None, ln)
    for name in ("F31-1", "F31-2"):
        (status, code, th), ln = KEPT[name]
        add(f"D10-{name}", "Query outside one turn", {**PRESET_INPUT, "query": {"crankAngleRad": th}}, {}, status,
            [code], ln=ln)

    return {"topic": "D10", "title": "Dynamic link forces", "ssotRevision": "0.3",
            "status": "draft: Phase B, written on the owner's instruction of 24 December 2026; not a scope review, "
                      "source check or faculty approval",
            "generatedBy": "reference/d10_reference.py --fixtures (pure data; do not edit by hand)",
            "lineSource": "reference/d10_reference_output.txt; 'd10:Ln' is line n, the line that prints the value",
            "convention": "K-xy-ccw-v1 with the force rules D10-forces-v1 (F_ij is the force of link i on link j); "
                          "SI; angles in rad; open assembly",
            "toleranceRule": "a numeric value passes when |actual - expected| <= atol + rtol * |expected|, element "
                             "by element for a list. Statuses and codes are exact",
            "fixtures": out,
            "written": {k: {"value": clean(KEPT[f"written.{k}"][0]), "line": f"d10:L{KEPT[f'written.{k}'][1]}"} for k in WRITTEN}}


if __name__ == "__main__":
    main()
    text = "\n".join(OUT) + "\n"
    if "--check" in sys.argv:
        with open(OUTFILE, encoding="utf-8", newline="") as fh:
            same = fh.read().replace("\r\n", "\n") == text
        sys.stdout.write("output file identical\n" if same else "output file DIFFERS\n")
        sys.exit(0 if same else 1)
    if "--write" in sys.argv:
        with open(OUTFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
    if "--fixtures" in sys.argv:
        os.makedirs(os.path.dirname(FIXFILE), exist_ok=True)
        with open(FIXFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(json.dumps(fixtures(), indent=2, ensure_ascii=False) + "\n")
    if "--write" not in sys.argv and "--fixtures" not in sys.argv:
        sys.stdout.write(text)
