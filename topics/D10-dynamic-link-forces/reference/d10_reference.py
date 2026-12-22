#!/usr/bin/env python3
"""D10 Dynamic link forces: topic-local independent reference numbers.

Specification: topics/D10-dynamic-link-forces/SSOT.md (revision 0.2, draft, 22 December 2026).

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

Run (Windows):   py -3.11 -B d10_reference.py > d10_reference_output.txt
Run (elsewhere): python3 -B d10_reference.py > d10_reference_output.txt

Conventions (SSOT section 2.1): SI inside; the K01 four-bar frame K-xy-ccw-v1 (O2 at the origin,
O4 at (g, 0), x right, y up, angles counter-clockwise positive) with +z out of the drawing;
open assembly (B on the left of the directed line from A to O4); gravity along -y in a vertical
plane, g = 9.80665 m/s^2; F_ij is the force of link i on link j (1 frame, 2 crank, 3 coupler,
4 rocker); T is the torque on the crank from its shaft, M4 the external couple on the rocker,
both counter-clockwise positive. The output is plain ASCII and deterministic.
"""
import cmath
import math

G0 = 9.80665
DEG = math.pi / 180.0
TAU = 2.0 * math.pi

WORST = {}            # quantity -> [largest relative disagreement, routes]
CITES = []            # (line, printed, recomputed, same digits)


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
    print(f"  {label:<58} {value}")


def header(title):
    print()
    print("=" * 78)
    print(title)
    print("=" * 78)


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


def run(case, label="", show=True, quasi=False):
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
    for key in ("w3", "w4"):
        agree("D10 consumed angular speeds", "angle, jet", Ka[key], Kj[key], sw)
    for key in ("vG3", "vG4"):
        agree_v("D10 consumed mass-centre velocities", "angle, jet", Ka[key], Kj[key], sv)
    if not quasi:
        for key in ("al3", "al4"):
            agree("D10 consumed angular accelerations", "angle, jet", Ka[key], Kj[key], w2 * w2)
        for key in ("aG3", "aG4"):
            agree_v("D10 consumed mass-centre accelerations", "angle, jet", Ka[key], Kj[key], sa)
    S = forces_solve(case, Ka)
    H = forces_hand(case, Kj)
    gscale = G0 if case["vertical"] else 0.0
    fscale = max((case["m2"] + case["m3"] + case["m4"]) * max(w2 * w2 * geo[0] if not quasi else 0.0, gscale)
                 + abs(case["M4"]) / min(geo[1], geo[2]), 1e-12)
    tscale = fscale * geo[0]
    for key in ("F12", "F32", "F43", "F14"):
        agree_v("D10 pin forces", "solve, hand", S[key], H[key], fscale)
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
    if show:
        if label:
            print(label)
        a, b, c, g = geo
        print(f"  inputs: {full(a)}/{full(b)}/{full(c)}/{full(g)} m, crank {full(case['th2_deg'])} deg, "
              + ("slow-turning limit (w2 -> 0)" if quasi else f"w2 {full(w2)} rad/s") + ", "
              + ("vertical plane" if case["vertical"] else "horizontal plane") + f", M4 {full(case['M4'])} N m")
        print(f"          m2 {full(case['m2'])} kg at O2; m3 {full(case['m3'])} kg, I3 {full(case['I3'])} kg m^2; "
              f"m4 {full(case['m4'])} kg, I4 {full(case['I4'])} kg m^2")
        line("A (m)", vec(Ka["A"]))
        line("B (m)", vec(Ka["B"]))
        line("G3, G4 (m)", vec(Ka["G3"]) + "; " + vec(Ka["G4"]))
        tag = " per rad/s of crank speed" if quasi else ""
        line("w3, w4 (rad/s)" + tag, f"{full(Ka['w3'])}, {full(Ka['w4'])}")
        line("vG3, vG4 (m/s)" + tag, vec(Ka["vG3"]) + "; " + vec(Ka["vG4"]))
        if not quasi:
            line("al3, al4 (rad/s^2)", f"{full(Ka['al3'])}, {full(Ka['al4'])}")
            line("aG3 (m/s^2); size", vec(Ka["aG3"]) + f"; {full(math.hypot(*Ka['aG3']))}")
            line("aG4 (m/s^2); size", vec(Ka["aG4"]) + f"; {full(math.hypot(*Ka['aG4']))}")
        fi3 = (-case["m3"] * Ka["aG3"][0], -case["m3"] * Ka["aG3"][1])
        fi4 = (-case["m4"] * Ka["aG4"][0], -case["m4"] * Ka["aG4"][1])
        line("inertia force of coupler -m3 aG3 (N); size", vec(fi3) + f"; {full(math.hypot(*fi3))}")
        line("inertia couple of coupler -I3 al3 (N m)", full(-case["I3"] * Ka["al3"]))
        line("inertia force of rocker -m4 aG4 (N); size", vec(fi4) + f"; {full(math.hypot(*fi4))}")
        line("inertia couple of rocker -I4 al4 (N m)", full(-case["I4"] * Ka["al4"]))
        line("rocker about O4: (B-O4) x F43 (N m)", full(H["k1"]))
        line("coupler about A: (B-A) x F43 (N m)", full(H["k2"]))
        for key, nm in (("F12", "F12 frame on crank at O2"), ("F32", "F32 coupler on crank at A"),
                        ("F43", "F43 rocker on coupler at B"), ("F14", "F14 frame on rocker at O4")):
            line(f"{nm} (N); size", vec(S[key]) + f"; {full(math.hypot(*S[key]))}")
        line("T driving torque on crank (N m, + ccw)", full(S["T"]))
        if quasi:
            line("T by virtual work (N m)", full(Tp))
        else:
            line("T by power balance (N m)", full(Tp))
            line("  rate of kinetic energy; weight power; load power (W)", f"{full(dKE)}; {full(Pg)}; {full(PM)}")
        line("force of the links on the frame -(F12 + F14) (N)", vec(shake))
        line("determinant of the 9 x 9 system", full(S["det"]))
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
    line("al3, al4 rad/s^2 (K05-F4: +31, +26.2)", f"{full(K['al3'])}, {full(K['al4'])}")
    line("|vB| m/s (K01-F4: 0.2524); |aB| m/s^2 (K05-F4: 2.05)",
         f"{full(math.hypot(*K['vB']))}; {full(math.hypot(*K['aB']))}")
    line("aA (m/s^2) (K05-F4: |aA| 3)", vec(K["aA"]))
    line("aG3 = (aA + aB)/2 against the rigid-body form (m/s^2)",
         vec(((K['aA'][0] + K['aB'][0]) / 2, (K['aA'][1] + K['aB'][1]) / 2)) + " ; " + vec(K["aG3"]))
    line("aG4 = aB/2 against the rigid-body form (m/s^2)", vec((K['aB'][0] / 2, K['aB'][1] / 2)) + " ; " + vec(K["aG4"]))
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
    R = run(c)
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
    print("  worked steps (P001):")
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
    R = run(c, quasi=True)
    S = R["S"]
    print("  the same with every mass and inertia zero (the chapter's route):")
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
    R = run(c)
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
        f = (w / 100.0) ** 2
        agree("D10 forces grow with the square of the speed", "solve, scaled", S["T"], f * Rp["S"]["T"], f)
        agree("D10 forces grow with the square of the speed", "solve, scaled", math.hypot(*S["F43"]), f * math.hypot(*Rp["S"]["F43"]), f * 20)
        if ln:
            cite(ln, {10.0: "0.00912938", 50.0: "0.228234", 100.0: "0.912938"}[w], S["T"])
            cite(ln, {10.0: "0.525129", 50.0: "13.1282", 100.0: "52.5129"}[w], math.hypot(*S["F32"]))
    c = mk(PRE, 90.0, -100.0, **PROP)
    R = run(c, show=False)
    line("-100 rad/s (crank reversed): T (N m); |F32| (N)", f"{full(R['S']['T'])}; {full(math.hypot(*R['S']['F32']))}")
    line("  power T w2 at +100 and -100 rad/s (W)", f"{full(Rp['S']['T'] * 100)}; {full(R['S']['T'] * -100)}")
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
    line("greatest T (N m) at crank angle (deg): slope", f"{full(vs)} at {full(ts / DEG)}")
    lo, hi = TAU * (imin - 1) / 3600, TAU * (imin + 1) / 3600
    tg2, vg2 = golden(lambda th: -f(th), lo, hi)
    ts2, vs2 = slope_root(lambda th: -f(th), lo, hi)
    agree("D10 extreme driving torque over a turn", "golden, slope", vg2, vs2, abs(vg2))
    line("least T (N m) at crank angle (deg): golden", f"{full(-vg2)} at {full(tg2 / DEG)}")
    line("least T (N m) at crank angle (deg): slope", f"{full(-vs2)} at {full(ts2 / DEG)}")
    line("T at 15 deg and at 330 deg, no load (N m)", f"{full(f(15 * DEG))}; {full(f(330 * DEG))}")
    for n in (360, 3600):   # the display grids of 2.8: 1 deg and 0.1 deg, both endpoints
        Tg = [f(TAU * i / n) for i in range(n + 1)]
        ig, il = max(range(n + 1), key=lambda i: Tg[i]), min(range(n + 1), key=lambda i: Tg[i])
        line(f"grid of {n} intervals: greatest T at deg; least T at deg (N m)",
             f"{full(Tg[ig])} at {full(360.0 * ig / n)}; {full(Tg[il])} at {full(360.0 * il / n)}")
    cite(281, "1.80802", vg); cite(281, "329.125", tg / DEG)
    cite(282, "-2.95356", -vg2); cite(282, "15.1358", tg2 / DEG)
    # with the constant load couple
    caseL = mk(PRE, 0.0, 100.0, M4=-1.5, **PROP)
    TL = [T_at(caseL, TAU * i / 3600) for i in range(3600)]
    line("mean T over a turn with M4 = -1.5 N m, 3600 steps (N m)", full(sum(TL) / 3600))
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
    print("  T over a turn, no load, every 30 deg (N m):")
    print("   " + "; ".join(f"{d}: {full(f(d * DEG))}" for d in range(0, 360, 30)))


def section_stop():
    header("7. ROCKER AT A STOP (D10-F7): extended stop, cos(theta2) = 2/3")
    th = math.acos(2.0 / 3.0)
    c = mk(PRE, th / DEG, 100.0, **PROP)
    R = run(c)
    line("w4 at the stop (rad/s)", full(R["K"]["w4"]))
    cq = mk(PRE, th / DEG, 0.0, M4=-1.5, **PROP)
    Rq = run(cq, "  the same stop, slow-turning limit with M4 = -1.5 N m:", quasi=True)
    th2 = 240 * DEG
    cf = mk(PRE, 240.0, 0.0, M4=-1.5, **PROP)
    Rf = run(cf, "  folded stop 240 deg, slow-turning limit with M4 = -1.5 N m:", quasi=True)
    return R


def section_w2():
    header("8. D10-P002 (plan D10-W2): vertical plane, 10 rad/s, crank 0.15 kg at O2, no load (D10-F8)")
    c = mk(PRE, 90.0, 10.0, vertical=True, **PROP)
    R = run(c)
    S = R["S"]
    cite(294, "0.47461", S["F12"][0]); cite(294, "2.54173", S["F12"][1]); cite(294, "2.58566", math.hypot(*S["F12"]))
    cite(295, "1.17121", math.hypot(*S["F32"])); cite(296, "0.738891", math.hypot(*S["F43"]))
    cite(297, "2.69755", math.hypot(*S["F14"])); cite(298, "-0.0142383", S["T"])
    c100 = mk(PRE, 90.0, 100.0, vertical=True, **PROP)
    R100 = run(c100, "  the same at 100 rad/s:")
    cite(313, "0.88957", R100["S"]["T"])
    cw = mk(PRE, 90.0, 0.0, vertical=True, **PROP)
    Rw = run(cw, "  weight alone (slow-turning limit, vertical):", quasi=True)
    Ri = run(mk(PRE, 90.0, 10.0, **PROP), show=False)
    line("weight alone T; inertia alone at 10 rad/s T (N m)", f"{full(Rw['S']['T'])}; {full(Ri['S']['T'])}")
    r10 = abs(Rw["S"]["T"] / Ri["S"]["T"])
    line("ratio |weight T / inertia T| at 10 and at 100 rad/s", f"{full(r10)}; {full(r10 / 100)}")
    cite(315, "-0.0233677", Rw["S"]["T"]); cite(316, "0.00912938", Ri["S"]["T"])
    cite(317, "2.56", r10, 3); cite(317, "0.0256", r10 / 100, 3)
    for k in ("F12", "F32", "F43", "F14"):
        sup = (Rw["S"][k][0] + Ri["S"][k][0], Rw["S"][k][1] + Ri["S"][k][1])
        agree_v("D10 superposition of weight and inertia", "solve, sum", S[k], sup, 5.0)
    agree("D10 superposition of weight and inertia", "solve, sum", S["T"], Rw["S"]["T"] + Ri["S"]["T"], 0.1)
    line("speed at which weight and inertia T are equal in size (rad/s)", full(10.0 * math.sqrt(r10)))


def section_p1():
    header("9. D10-P003 (plan D10-P1): preset at crank 180 deg, 100 rad/s (D10-F9)")
    c = mk(PRE, 180.0, 100.0, **PROP)
    R = run(c)
    K, S = R["K"], R["S"]
    cite(322, "19.0909", K["B"][0] * 1000); cite(322, "34.4976", K["B"][1] * 1000)
    cite(323, "27.2727", K["w3"]); cite(324, "3502.03", K["al3"]); cite(324, "-2822.53", K["al4"])
    cite(329, "61.4452", math.hypot(*S["F12"])); cite(331, "16.2828", math.hypot(*S["F43"]))
    cite(332, "8.24143", math.hypot(*S["F14"])); cite(333, "-0.793558", S["T"])


def section_p2():
    header("10. D10-P004 (plan D10-P2): 50/120/100/150 mm at 45 deg, 40 rad/s, M4 = -3 N m (D10-F10)")
    c = mk((50.0, 120.0, 100.0, 150.0), 45.0, 40.0, m2=0.0, m3=0.40, I3=bar(0.40, 0.12),
           m4=0.30, I4=bar(0.30, 0.10), M4=-3.0)
    R = run(c)
    K, S = R["K"], R["S"]
    cite(339, "136.993", K["B"][0] * 1000); cite(339, "99.1505", K["B"][1] * 1000)
    cite(340, "-14.5422", K["w3"]); cite(340, "4.9066", K["w4"])
    cite(341, "521.704", K["al3"]); cite(341, "1126.14", K["al4"])
    cite(346, "83.8598", math.hypot(*S["F12"])); cite(348, "47.8273", math.hypot(*S["F43"]))
    cite(349, "34.0803", math.hypot(*S["F14"])); cite(350, "0.964492", S["T"])


def section_p006(Rp, Rs):
    header("11. D10-P006 (new practice): preset at 50 rad/s with M4 = -1.5 N m, by superposition (D10-F11)")
    c = mk(PRE, 90.0, 50.0, M4=-1.5, **PROP)
    R = run(c)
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
    for r in ratios:
        agree("D10 force system singular exactly where K01 is", "det, cross", r, ratios[0], 1.0)
    # smallest |sin(angle between coupler and rocker)| of the preset over a turn
    s = min(abs(math.sin(kin_angle(geo, TAU * i / 3600, 1.0)["t3"] - kin_angle(geo, TAU * i / 3600, 1.0)["t4"])) for i in range(3600))
    line("preset: least |sin(coupler - rocker angle)| over a turn", full(s))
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
    # K01-F19 linkage: 50/40/30/100 at 90 deg
    g3 = (0.050, 0.040, 0.030, 0.100)
    A = (0.0, 0.05)
    d = math.hypot(0.1, -0.05)
    line("K01-F19 50/40/30/100 mm at 90 deg: |O4 - A| and b + c (m)", f"{full(d)}; {full(0.07)}")
    line("  route angle returns", "no assembly" if kin_angle(g3, 90 * DEG, 10.0) is None else "a pose")


def section_zero():
    header("14. ZERO CASES (D10-F15, D10-F16)")
    c = mk(PRE, 90.0, 100.0)
    R = run(c, show=False)
    line("all masses, inertias and load zero, horizontal: T; |F12| (N m; N)", f"{full(R['S']['T'])}; {full(math.hypot(*R['S']['F12']))}")
    cq = mk(PRE, 90.0, 0.0, **PROP)
    Rq = run(cq, show=False, quasi=True)
    line("preset masses, slow-turning limit, no load, horizontal: T; |F12|", f"{full(Rq['S']['T'])}; {full(math.hypot(*Rq['S']['F12']))}")


def section_assessment():
    header("15. ASSESSMENT ANSWERS (D10-F17 to D10-F24)")
    # P101
    m, L, aG, al = 0.30, 0.090, (-40.0, 25.0), -1500.0
    I = bar(m, L)
    FI = (-m * aG[0], -m * aG[1])
    line("P101 I_G (kg m^2); inertia force (N); size; inertia couple (N m)",
         f"{full(I)}; {vec(FI)}; {full(math.hypot(*FI))}; {full(-I * al)}")
    # P102
    m, L, aG, al = 0.25, 0.100, (5.0, -120.0), 800.0
    I = bar(m, L)
    FI = (-m * aG[0], -m * aG[1])
    line("P102 I_G (kg m^2); inertia couple (N m); inertia force (N); size",
         f"{full(I)}; {full(-I * al)}; {vec(FI)}; {full(math.hypot(*FI))}")
    # P103
    c = mk((40.0, 100.0, 90.0, 110.0), 60.0, 60.0, m3=0.30, I3=bar(0.30, 0.10), m4=0.25, I4=bar(0.25, 0.09))
    R = run(c, "P103: 40/100/90/110 mm, crank 60 deg, 60 rad/s, horizontal, coupler 0.30 kg, rocker 0.25 kg, no load")
    rounded_check("P103", c, R, ("F43", "T"))
    # P104
    c = mk((45.0, 110.0, 85.0, 120.0), 200.0, 6.0, m2=0.20, m3=0.35, I3=bar(0.35, 0.11), m4=0.28, I4=bar(0.28, 0.085),
           vertical=True)
    R = run(c, "P104: 45/110/85/120 mm, crank 200 deg, 6 rad/s, vertical, crank 0.20 kg at O2, coupler 0.35 kg, rocker 0.28 kg")
    rounded_check("P104", c, R, ("F12", "T"))
    Rw = run(mk((45.0, 110.0, 85.0, 120.0), 200.0, 0.0, m2=0.20, m3=0.35, I3=bar(0.35, 0.11), m4=0.28, I4=bar(0.28, 0.085),
                vertical=True), show=False, quasi=True)
    line("P104 weight alone: T (N m); share of T from weight", f"{full(Rw['S']['T'])}; {full(Rw['S']['T'] / R['S']['T'])}")
    # P105
    c = mk(PRE, 300.0, 100.0, M4=1.0, **PROP)
    R = run(c, "P105: preset at 300 deg, 100 rad/s, M4 = +1.0 N m (resisting: the rocker turns clockwise)")
    rounded_power("P105", c, R)
    # P106
    c = mk((50.0, 120.0, 100.0, 150.0), 45.0, 0.0, M4=-4.0)
    R = run(c, "P106: 50/120/100/150 mm at 45 deg, slow-turning limit, light links, M4 = -4 N m", quasi=True)
    w4 = R["K"]["w4"]
    line("P106 w4/w2 (K01-F14: 0.9813 rad/s at 8 rad/s -> 0.1226625)", f"{full(w4)}; {full(0.9813 / 8)}")
    line("P106 T = 4 x (w4/w2), exact ratio; with 0.9813/8", f"{full(4 * w4)}; {full(4 * 0.9813 / 8)}")
    # P107
    c = mk(PRE, 90.0, 150.0, **PROP)
    R = run(c, show=False)
    line("P107 at 150 rad/s: T (N m); |F43| (N)", f"{full(R['S']['T'])}; {full(math.hypot(*R['S']['F43']))}")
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
        print(f"  L{ln:<4} printed {printed:<12} recomputed {mine:<12} {'same' if ok else 'DIFFERENT'}")
    line("cited values printing the same digits", f"{same} of {len(CITES)}")


def section_worst():
    header("17. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale named in the code)")
    for q in sorted(WORST):
        rel, routes = WORST[q]
        print(f"  {q:<62} {routes:<18} {rel:.1e}")
    print(f"\n  {len(WORST)} quantities compared; largest overall {max(v[0] for v in WORST.values()):.1e}")


def main():
    print("D10 Dynamic link forces: topic-local reference (revision 0.2 of the topic specification)")
    print("Python standard library only; g = 9.80665 m/s^2; SI units unless a label says otherwise")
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


if __name__ == "__main__":
    main()
