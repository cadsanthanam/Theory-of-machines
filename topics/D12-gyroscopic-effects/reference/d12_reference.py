#!/usr/bin/env python3
"""D12 Gyroscopic effects: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, and nothing
here imports the chapter reference script (chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py).
It is a second, separate implementation written for topics/D12-gyroscopic-effects/SSOT.md. It only
reads the chapter script's committed output, as text, to check the values the SSOT cites from it.

It does three things:
  1. prints every D12 fixture value at full double precision (the chapter output prints six
     significant figures, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the new cases D12-P003 and D12-P006,
     the weight-inclusive bearing loads of D12-P005, the reversal, straight-ahead, rolling and
     zero-spin states, the twelve-row direction table, the eight assessment items D12-P101 to
     D12-P108 with the values of their common slips, the turn-rate helper, the query samples of
     the wheel on its stand, and two idealisation checks (transverse inertia, release from rest);
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same
     number as this script after rounding to the six significant figures printed there.

Routes (no route shares a formula with another for the same quantity):
  A  cross product in components: M = Omega x H, with H = I w e;
  B  rate of change of H: H turned about the precession axis by a unit quaternion through small
     angles, five-point central difference of the turned vectors (no cross product used);
  C  whole-rotor angular momentum, including the transverse inertia I_t of the rotor (and, for the
     wheel on a stand, the orbit of its centre), turned by elementary rotation matrices Rx, Ry, Rz,
     five-point central difference; checks that I_t adds nothing for a steady turn and at the
     instant of fastest pitch;
  D  size I w Omega sin(beta), beta from the dot product of the two unit vectors;
  E  bearing forces from moments about the back bearing and a force balance, solved component by
     component, against the couple-pair formula F = M / s with half the weight on each bearing;
  S  wheel on a stand: bisection for the precession rate at which route B's rate of change of H
     equals the weight couple m g d;
  R  wheel on a stand released from rest with the axle level: fourth-order Runge-Kutta integration
     of the heavy symmetric top (Lagrange's equations in Euler angles), giving the mean precession
     rate and the greatest dip of the axle. This is an idealisation check, not a fixture. Section 1
     averages over a fixed run time; section 12 averages over whole nods, also by quadrature (Q).

Run (Windows, this machine):  py -3.11 -B d12_reference.py > d12_reference_output.txt
Run (elsewhere):              python3 -B d12_reference.py > d12_reference_output.txt

Convention D12-vehicle-xyz-v1 (chapter plan YC6): x forward (bow, nose), y to port (left), z up,
right-handed (x cross y = z). The rotor's spin axis is the vehicle's x axis. A spin vector follows
the right-hand rule: 'clockwise seen from behind' points forward (+x). Turn to port: precession
about +z; to starboard: about -z; bow rising: about -y; bow falling: about +y; roll: about +x or -x.
Wheel on a stand (convention D12-stand-xyz-v1): origin at the pivot, x along the axle from the
pivot to the wheel's centre, z up, y = z cross x; the axle turns about +z or -z.
Active couple (on the rotor) = Omega x H. Reactive couple (of the rotor on its bearings and frame)
= -Omega x H. SI inside; rev/min, mm and degrees only when printed.
"""
import math
import os

G0 = 9.80665                 # standard gravity, m/s2 (chapter plan YS4, decision YD-4)
RPM = math.pi / 30.0         # 1 rev/min in rad/s
TAU = 2.0 * math.pi

AXIS = {"+x": (1.0, 0.0, 0.0), "-x": (-1.0, 0.0, 0.0),
        "+y": (0.0, 1.0, 0.0), "-y": (0.0, -1.0, 0.0),
        "+z": (0.0, 0.0, 1.0), "-z": (0.0, 0.0, -1.0)}

WORST = {}
ORDER = []


def note(q, a, b, scale, where):
    """Record the disagreement |a - b| / scale of quantity q (vectors: largest component)."""
    if isinstance(a, tuple):
        d = max(abs(x - y) for x, y in zip(a, b)) / scale
    else:
        d = abs(a - b) / scale
    if q not in ORDER:
        ORDER.append(q)
        WORST[q] = (0.0, "")
    if d >= WORST[q][0]:
        WORST[q] = (d, where)
    return d


def P(*a):
    print(*a)


def f(x):
    """Full precision, -0 shown as 0."""
    if x == 0:
        return "0"
    return "%.15g" % x


def fv(v):
    return "(" + ", ".join(f(c) for c in v) + ")"


def s6(x):
    """Six significant figures, the chapter output's format, for the citation check only."""
    if x == 0 or abs(x) < 1e-300:
        return "0"
    out = "%.6g" % x
    return "0" if out in ("-0", "0") else out


# ---------------------------------------------------------------------------------------------
# Vector helpers (route A uses `cross`; the other routes avoid it)
# ---------------------------------------------------------------------------------------------

def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def norm(a):
    return math.sqrt(dot(a, a))


def scale(c, a):
    return (c * a[0], c * a[1], c * a[2])


def add(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def neg(a):
    return (-a[0], -a[1], -a[2])


def axis_of(v, tiny=1e-12):
    """Signed axis label of a vector that lies along one axis, or None if it is zero."""
    if max(abs(c) for c in v) <= tiny:
        return None
    i = max(range(3), key=lambda k: abs(v[k]))
    others = [abs(v[k]) for k in range(3) if k != i]
    assert max(others) <= 1e-9 * abs(v[i]), "vector not along an axis"
    return ("+" if v[i] > 0 else "-") + "xyz"[i]


# Route B: unit quaternions
def qmul(p, q):
    w1, x1, y1, z1 = p
    w2, x2, y2, z2 = q
    return (w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
            w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
            w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
            w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2)


def qturn(v, u, ang):
    """Turn v about the unit vector u by ang (right-handed) with q v q*."""
    h = 0.5 * ang
    s = math.sin(h)
    q = (math.cos(h), u[0] * s, u[1] * s, u[2] * s)
    qc = (q[0], -q[1], -q[2], -q[3])
    r = qmul(qmul(q, (0.0, v[0], v[1], v[2])), qc)
    return (r[1], r[2], r[3])


def rate_by_quaternion(H, Om):
    """Route B: dH/dt when H is carried round with angular velocity Om (five-point difference)."""
    w = norm(Om)
    if w == 0:
        return (0.0, 0.0, 0.0)
    u = scale(1.0 / w, Om)
    dt = 1e-3 / w
    Hs = [qturn(H, u, w * k * dt) for k in (-2, -1, 1, 2)]
    return tuple((Hs[0][i] - 8 * Hs[1][i] + 8 * Hs[2][i] - Hs[3][i]) / (12 * dt) for i in range(3))


# Route C: elementary rotation matrices
def Rx(a):
    c, s = math.cos(a), math.sin(a)
    return ((1, 0, 0), (0, c, -s), (0, s, c))


def Ry(a):
    c, s = math.cos(a), math.sin(a)
    return ((c, 0, s), (0, 1, 0), (-s, 0, c))


def Rz(a):
    c, s = math.cos(a), math.sin(a)
    return ((c, -s, 0), (s, c, 0), (0, 0, 1))


def mv(R, v):
    return tuple(R[i][0] * v[0] + R[i][1] * v[1] + R[i][2] * v[2] for i in range(3))


ROT = {"x": Rx, "y": Ry, "z": Rz}


def five_point(fun, t0, h):
    a, b, c, d = fun(t0 - 2 * h), fun(t0 - h), fun(t0 + h), fun(t0 + 2 * h)
    return tuple((a[i] - 8 * b[i] + 8 * c[i] - d[i]) / (12 * h) for i in range(3))


# ---------------------------------------------------------------------------------------------
# The two reference models (independent of the application)
# ---------------------------------------------------------------------------------------------

def vehicle(m, k, w, sense, Om, axis, span=None, g=G0, where=""):
    """Rotor along the vehicle's x axis; precession Om about one signed axis. Returns a dict."""
    I = m * k * k
    H = (sense * I * w, 0.0, 0.0)
    Omv = scale(Om, AXIS[axis])
    Ma = cross(Omv, H)                       # route A
    Mb = rate_by_quaternion(H, Omv)          # route B
    size = norm(Ma)
    nat = max(norm(H) * Om, 1e-300)
    note("active couple vector", Ma, Mb, nat, where)
    if w > 0 and Om > 0:
        cb = dot(H, Omv) / (norm(H) * Om)
        cb = max(-1.0, min(1.0, cb))
        beta = math.degrees(math.acos(cb))
        sizeD = I * w * Om * math.sin(math.radians(beta))   # route D
        note("couple size I w Omega sin(beta)", size, sizeD, nat, where)
    else:
        beta = None
    out = {"I": I, "H": H, "Hmag": norm(H), "Om": Omv, "beta": beta, "Ma": Ma, "Mr": neg(Ma),
           "size": size, "dir": axis_of(Ma), "rdir": axis_of(neg(Ma))}
    if out["dir"] is None:
        if w == 0:
            out["reason"] = "the rotor is not spinning"
        elif Om == 0:
            out["reason"] = "the spin axis is not being turned"
        else:
            out["reason"] = "the spin axis is turning about itself"
    out["effect"] = {"-y": "bow (nose) rises", "+y": "bow (nose) falls",
                     "+z": "bow (nose) swings to port (left)", "-z": "bow (nose) swings to starboard (right)",
                     None: "no gyroscopic effect"}[out["rdir"]]
    if span is not None:
        W = (0.0, 0.0, -m * g)
        Fg = size / span
        Ffg = scale(1.0 / span, cross(Ma, (1.0, 0.0, 0.0)))     # front bearing on rotor, couple part
        Ff = add((0.0, 0.0, 0.5 * m * g), Ffg)                    # front bearing on rotor, total
        Fb = add((0.0, 0.0, 0.5 * m * g), neg(Ffg))              # back bearing on rotor, total
        # route E: moments about the back bearing (at x = -s/2), solved by components, then forces
        rhs = add(Ma, neg(cross((0.5 * span, 0.0, 0.0), W)))     # s xhat x Ff = rhs
        FfE = (0.0, rhs[2] / span, -rhs[1] / span)
        FbE = add(neg(W), neg(FfE))
        note("bearing forces (couple pair against moments about the back bearing)",
             Ff + Fb, FfE + FbE, max(Fg, 0.5 * m * g, 1e-300), where)
        out.update({"span": span, "Fg": Fg, "weightShare": 0.5 * m * g, "FfOnRotor": Ff, "FbOnRotor": Fb,
                    "rotorOnFront": neg(Ff), "rotorOnBack": neg(Fb), "FfgOnRotor": Ffg})
    return out


def show_vehicle(tag, r):
    P(f"  {tag}")
    P(f"    I = m k^2 kg m2                          {f(r['I'])}")
    P(f"    H N m s (vector; size)                   {fv(r['H'])}; {f(r['Hmag'])}")
    P(f"    Omega rad/s (vector)                     {fv(r['Om'])}")
    P(f"    angle between H and Omega deg            {f(r['beta']) if r['beta'] is not None else 'not defined'}")
    P(f"    active couple on rotor N m (vector)      {fv(r['Ma'])}  about {r['dir'] or 'not defined'}")
    P(f"    reactive couple on frame N m (vector)    {fv(r['Mr'])}  about {r['rdir'] or 'not defined'}")
    P(f"    size N m                                 {f(r['size'])}")
    if r["dir"] is None:
        P(f"    direction not defined: {r['reason']}")
    P(f"    effect on the vehicle                    {r['effect']}")
    if "span" in r:
        P(f"    bearing span m; couple pair M/s N        {f(r['span'])}; {f(r['Fg'])}")
        P(f"    couple part, front bearing on rotor N    {fv(r['FfgOnRotor'])}")
        P(f"    weight share per bearing N               {f(r['weightShare'])}")
        P(f"    rotor on front bearing N (total)         {fv(r['rotorOnFront'])}")
        P(f"    rotor on back bearing N (total)          {fv(r['rotorOnBack'])}")
        P(f"    downward load on front / back N          {f(-r['rotorOnFront'][2])} / {f(-r['rotorOnBack'][2])}")


def stand(m, k, d, w, sense, g=G0, kt=None, where=""):
    """Wheel on a stand, axle level, centre a distance d from the pivot. kt: transverse radius of
    gyration about the centre (route C and R only)."""
    I = m * k * k
    Mw = m * g * d
    if w == 0:
        return {"status": "infeasible", "I": I, "Mw": Mw}
    Omz = sense * Mw / (I * w)                       # closed form
    H = (sense * I * w, 0.0, 0.0)
    # route B: turning H about z at Omz must give the weight couple (0, Mw, 0)
    Mb = rate_by_quaternion(H, (0.0, 0.0, Omz))
    note("wheel: rate of change of H equals the weight couple", Mb, (0.0, Mw, 0.0), Mw, where)
    # route S: bisection on the size of the precession rate
    lo, hi = 1e-9, 1e4
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if norm(rate_by_quaternion(H, (0.0, 0.0, sense * mid))) < Mw:
            lo = mid
        else:
            hi = mid
    note("wheel precession rate (closed form against bisection)", abs(Omz), 0.5 * (lo + hi), abs(Omz), where)
    out = {"status": "valid", "I": I, "Mw": Mw, "Omz": Omz, "OmRpm": abs(Omz) / RPM,
           "period": TAU / abs(Omz), "H": H, "Hmag": I * w,
           "sense": "anticlockwise seen from above (about +z)" if Omz > 0 else "clockwise seen from above (about -z)"}
    if kt is not None:
        # route C: angular momentum about the pivot, with transverse inertia and the orbit of the centre
        It = m * kt * kt + m * d * d

        def Hpivot(t):
            psi = Omz * t
            spin = mv(Rz(psi), H)
            return add(spin, (0.0, 0.0, It * Omz))

        def weight_moment(t):
            psi = Omz * t
            a = mv(Rz(psi), (d, 0.0, 0.0))
            return cross(a, (0.0, 0.0, -m * g))

        rate = five_point(Hpivot, 0.37, 1e-3 / abs(Omz))
        note("wheel: whole angular momentum about the pivot (transverse inertia and orbit)",
             rate, weight_moment(0.37), Mw, where)
        out["It"] = It
    return out


def stand_query(r, t, d):
    psi = r["Omz"] * t
    c, s = math.cos(psi), math.sin(psi)
    sense = 1.0 if r["H"][0] > 0 else -1.0
    return {"psi": psi, "axle": (c, s, 0.0), "centre": (d * c, d * s, 0.0),
            "H": (sense * r["Hmag"] * c, sense * r["Hmag"] * s, 0.0),
            "M": (-r["Mw"] * s, r["Mw"] * c, 0.0)}


def release(m, k, kt, d, w, T, dt, g=G0):
    """Route R: heavy symmetric top released from rest with the axle level (theta = 90 deg from the
    upward vertical). Returns mean precession rate over T and the greatest dip of the axle."""
    I3 = m * k * k
    I1 = m * kt * kt + m * d * d
    L3 = I3 * w
    mgd = m * g * d
    pphi = 0.0                       # released with no precession: p_phi = I1 phidot sin^2 + L3 cos = 0

    def phidot(th):
        sn = math.sin(th)
        return (pphi - L3 * math.cos(th)) / (I1 * sn * sn)

    def deriv(y):
        th, thd, ph = y
        pd = phidot(th)
        sn, cs = math.sin(th), math.cos(th)
        thdd = (I1 * pd * pd * sn * cs - L3 * pd * sn + mgd * sn) / I1
        return (thd, thdd, pd)

    y = (0.5 * math.pi, 0.0, 0.0)
    n = int(round(T / dt))
    dip = 0.0
    nods, t_nods, ph_nods = 0, 0.0, 0.0      # the last whole nod that ends inside T
    for step in range(n):
        before = y
        k1 = deriv(y)
        k2 = deriv(tuple(y[i] + 0.5 * dt * k1[i] for i in range(3)))
        k3 = deriv(tuple(y[i] + 0.5 * dt * k2[i] for i in range(3)))
        k4 = deriv(tuple(y[i] + dt * k3[i] for i in range(3)))
        y = tuple(y[i] + dt * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6.0 for i in range(3))
        dip = max(dip, y[0] - 0.5 * math.pi)
        if before[1] < 0.0 <= y[1]:           # the axle is level again: one whole nod has ended
            part = before[1] / (before[1] - y[1])
            nods += 1
            t_nods = (step + part) * dt
            ph_nods = before[2] + part * (y[2] - before[2])
    return {"mean": y[2] / (n * dt), "dip": dip, "I1": I1,
            "nods": nods, "nodMean": ph_nods / t_nods,
            "estimate": 2.0 * mgd * I1 / (L3 * L3), "nutation": L3 / I1}


def nod_quadrature(m, k, kt, d, w, n=4000, g=G0):
    """Route Q: one whole nod of the released top from its energy equation. With u = cos(theta),
    udot^2 = a (-u) (u - u1) (u2 - u); u = u1 (1 - cos chi) / 2 removes both end singularities."""
    L3 = m * k * k * w
    I1 = m * kt * kt + m * d * d
    a = 2.0 * m * g * d / I1
    b = (L3 / I1) ** 2
    root = math.sqrt(b * b + 4.0 * a * a)
    u1 = -2.0 * a / (b + root)
    u2 = (b + root) / (2.0 * a)
    h = math.pi / n
    half = turned = 0.0
    for i in range(n):
        u = 0.5 * u1 * (1.0 - math.cos((i + 0.5) * h))
        step = h / math.sqrt(a * (u2 - u))
        half += step
        turned += -L3 * u / (I1 * (1.0 - u * u)) * step
    return {"period": 2.0 * half, "mean": turned / half, "dip": math.asin(-u1)}


# ---------------------------------------------------------------------------------------------
# Route C for the vehicle: transverse inertia, steady turn and the instant of fastest pitch
# ---------------------------------------------------------------------------------------------

def whole_rotor_turn(I, It, w, sense, Om, axis):
    """Steady rotation of the vehicle about a fixed axis; returns dH/dt of the whole rotor."""
    u = AXIS[axis]
    ax = axis[1]
    sgn = 1.0 if axis[0] == "+" else -1.0
    wabs = add((sense * w, 0.0, 0.0), scale(Om, u))      # rotor's absolute angular velocity, vehicle axes
    Hb = (I * wabs[0], It * wabs[1], It * wabs[2])

    def Ht(t):
        return mv(ROT[ax](sgn * Om * t), Hb)

    return five_point(Ht, 0.0, 1e-3 / max(Om, 1e-9)) if Om > 0 else (0.0, 0.0, 0.0)


def whole_rotor_pitch(I, It, w, sense, q, nu, t0):
    """Sinusoidal pitch about y: theta(t) = A sin(nu t), A = q/nu; dH/dt of the whole rotor at t0."""
    A = q / nu

    def Ht(t):
        th = A * math.sin(nu * t)
        thd = A * nu * math.cos(nu * t)
        Hb = (sense * I * w, It * thd, 0.0)
        return mv(Ry(th), Hb)

    return five_point(Ht, t0, 1e-4 / nu)


# ---------------------------------------------------------------------------------------------
# Report
# ---------------------------------------------------------------------------------------------

def bar(title):
    P("=" * 100)
    P(title)


CITES = []      # (chapter line, text that must appear there)


def main():
    P("D12 Gyroscopic effects: topic-local reference (topics/D12-gyroscopic-effects/reference/d12_reference.py)")
    P("SI unless a unit is printed. Full precision is %.15g. g = 9.80665 m/s2. 1 rev/min = pi/30 rad/s.")
    P("Vehicle frame D12-vehicle-xyz-v1: x forward, y to port, z up. Stand frame D12-stand-xyz-v1: x pivot to wheel, z up.")

    # ------------------------------------------------------------------ 1. wheel on a stand
    bar("1. WHEEL ON A STAND (Experiment activity D12-A001; fixtures D12-F1 to D12-F5, D12-F27)")
    m, R, d = 1.2, 0.060, 0.100
    k = R / math.sqrt(2.0)                  # uniform disc: I = m R^2 / 2
    kt = R / 2.0                            # uniform disc: transverse I = m R^2 / 4 about its centre
    P(f"  disc 1.2 kg, radius 0.060 m: radius of gyration k = R/sqrt(2) = {f(k)} m; I = {f(m * k * k)} kg m2")
    P(f"  weight couple m g d about +y N m          {f(m * G0 * d)}")
    rows = {}
    for n in (1500.0, 3000.0, 6000.0):
        r = stand(m, k, d, n * RPM, +1, kt=kt, where=f"wheel {n:.0f} rev/min")
        rows[n] = r
        P(f"  spin {n:.0f} rev/min = {f(n * RPM)} rad/s, spin vector +x (away from the stand)")
        P(f"    H N m s {f(r['Hmag'])}; precession {f(r['Omz'])} rad/s about z = {f(r['OmRpm'])} rev/min, {r['sense']}")
        P(f"    one turn round the stand takes {f(r['period'])} s; Omega / w = {f(abs(r['Omz']) / (n * RPM))}")
    CITES.append((409, f"{s6(m * G0 * d)}; {s6(rows[3000.0]['Omz'])} ({s6(rows[3000.0]['OmRpm'])})"))
    CITES.append((410, f"{s6(m * G0 * d)}; {s6(rows[6000.0]['Omz'])} ({s6(rows[6000.0]['OmRpm'])})"))
    CITES.append((411, f"{s6(m * G0 * d)}; {s6(rows[1500.0]['Omz'])} ({s6(rows[1500.0]['OmRpm'])})"))
    CITES.append((412, s6(m * k * k)))
    P(f"  ratios: 1500/3000 precession {f(rows[1500.0]['Omz'] / rows[3000.0]['Omz'])}; 6000/3000 {f(rows[6000.0]['Omz'] / rows[3000.0]['Omz'])}")
    r = stand(m, k, d, 3000 * RPM, -1, kt=kt, where="wheel 3000 rev/min, spin reversed")
    P(f"  spin reversed (vector -x), 3000 rev/min: precession {f(r['Omz'])} rad/s, {r['sense']}")
    r0 = stand(m, k, d, 0.0, +1)
    P(f"  no spin: status {r0['status']} (no steady precession exists: the wheel falls)")
    P("  query of the 3000 rev/min run (stand frame, axle azimuth psi about +z):")
    r3 = rows[3000.0]
    for frac, lab in ((0.0, "t = 0"), (0.25, "t = T/4"), (0.5, "t = T/2"), (1.0, "t = T")):
        t = frac * r3["period"]
        qy = stand_query(r3, t, d)
        P(f"    {lab:8s} t = {f(t)} s: psi = {f(qy['psi'])} rad; centre {fv(qy['centre'])} m;"
          f" H {fv(qy['H'])}; weight couple {fv(qy['M'])}")
    for t in (10.0, 60.0):
        qy = stand_query(r3, t, d)
        P(f"    t = {f(t)} s: psi = {f(qy['psi'])} rad = {f(math.degrees(qy['psi']) % 360.0)} deg after whole turns")
    P(f"  sampling: one turn in 72 equal intervals (5 deg), step {f(r3['period'] / 72)} s at 3000 rev/min;"
      f" {f(rows[1500.0]['period'] / 72)} s at 1500; {f(rows[6000.0]['period'] / 72)} s at 6000")
    P("  route R, release from rest with the axle level (disc transverse k_t = R/2 about the centre; massless axle):")
    for n in (1500.0, 3000.0, 6000.0):
        rel = release(m, k, kt, d, n * RPM, T=20.0, dt=1e-4)
        ss = rows[n]["Omz"]
        P(f"    {n:.0f} rev/min: mean precession {f(rel['mean'])} rad/s against steady {f(ss)}"
          f" (ratio {f(rel['mean'] / ss)}); greatest dip {f(math.degrees(rel['dip']))} deg"
          f" (fast-top estimate {f(math.degrees(rel['estimate']))} deg); nod rate {f(rel['nutation'])} rad/s")

    # ------------------------------------------------------------------ 2. starter, ship, reversals
    bar("2. ROTOR IN A VEHICLE (fixtures D12-F0, D12-F6 to D12-F16)")
    st = vehicle(2.0, 1.0, 1.0, +1, 3.0, "+z", where="D12-F0 starter")
    show_vehicle("D12-F0 starter: m 2 kg, k 1 m (I = 2), w = 1 rad/s, spin +x; Omega 3 rad/s about +z", st)
    CITES.append((416, f"{s6(st['I'])}; {s6(1.0 / RPM)} (1)"))
    CITES.append((417, f"{s6(st['Hmag'])} along +x"))
    CITES.append((418, "3 about +z"))
    CITES.append((419, f"{s6(st['size'])} about {st['dir']}"))
    CITES.append((420, f"{s6(st['size'])} about {st['rdir']}"))
    CITES.append((482, "(0, 6, 0)"))
    par = vehicle(2.0, 1.0, 1.0, +1, 3.0, "+x", where="parallel")
    show_vehicle("D12-F11 parallel: as F0 with Omega about +x", par)
    CITES.append((424, "3 about +x"))
    CITES.append((425, "0 about not defined (zero)"))
    anti = vehicle(2.0, 1.0, 1.0, +1, 3.0, "-x", where="antiparallel")
    show_vehicle("D12-F12 antiparallel: as F0 with Omega about -x", anti)

    ms, ks, ws, Om_turn, span = 1800.0, 0.35, 3600 * RPM, 12.0 / 240.0, 1.5
    w1 = vehicle(ms, ks, ws, +1, Om_turn, "+z", span, where="D12-P001 ship port")
    show_vehicle("D12-F6 = D12-P001 (plan W1): ship rotor 1800 kg, k 0.35 m, 3600 rev/min clockwise from the stern;"
                 " turn to port 12 m/s on 240 m; bearings 1.5 m", w1)
    P(f"    spin rad/s {f(ws)}; turn rate v/R {f(Om_turn)} rad/s")
    P(f"    not in the model: force to carry the rotor's centre round the turn m v^2/R = {f(ms * 12.0 ** 2 / 240.0)} N"
      f" toward port ({f(0.5 * ms * 12.0 ** 2 / 240.0)} N per bearing, horizontal)")
    CITES.append((431, f"{s6(w1['I'])}; 3600 ({s6(ws)})"))
    CITES.append((432, f"{s6(w1['Hmag'])} along +x"))
    CITES.append((433, f"{s6(Om_turn)} about +z"))
    CITES.append((434, f"{s6(w1['size'])} about +y"))
    CITES.append((435, f"{s6(w1['size'])} about -y"))
    CITES.append((436, s6(w1["Fg"])))
    CITES.append((437, f"{s6(w1['weightShare'])}; {s6(w1['weightShare'] + w1['Fg'])} / {s6(w1['weightShare'] - w1['Fg'])}"))
    CITES.append((438, "-z; +z"))
    CITES.append((439, f"{s6(-w1['rotorOnFront'][2])} / {s6(-w1['rotorOnBack'][2])}"))

    sb = vehicle(ms, ks, ws, +1, Om_turn, "-z", span, where="ship starboard")
    show_vehicle("D12-F7 ship turning to starboard (A002)", sb)
    rv = vehicle(ms, ks, ws, -1, Om_turn, "+z", span, where="ship port, spin reversed")
    show_vehicle("D12-F8 ship turning to port, spin reversed: anticlockwise from the stern (A003)", rv)
    bo = vehicle(ms, ks, ws, -1, Om_turn, "-z", span, where="ship starboard, spin reversed")
    show_vehicle("D12-F9 ship turning to starboard, spin reversed (A003)", bo)
    sa = vehicle(ms, ks, ws, +1, 0.0, "+z", span, where="ship straight")
    show_vehicle("D12-F10 ship straight ahead, Omega = 0 (A002 More)", sa)
    roll = vehicle(ms, ks, ws, +1, 0.05, "+x", span, where="ship rolling")
    show_vehicle("D12-F13 ship rolling at 0.05 rad/s about +x (A002 More)", roll)
    zs = vehicle(ms, ks, 0.0, +1, Om_turn, "+z", span, where="ship rotor stopped")
    show_vehicle("D12-F14 rotor stopped (w = 0), ship turning to port", zs)

    p1 = vehicle(ms, ks, ws, +1, 0.03, "-y", span, where="D12-P004 pitching")
    show_vehicle("D12-F15 = D12-P004 (plan P1): the ship pitching, bow rising at 0.03 rad/s (A002 More)", p1)
    CITES.append((452, f"{s6(p1['I'])}; 3600 ({s6(ws)})"))
    CITES.append((453, f"{s6(p1['Hmag'])} along +x"))
    CITES.append((454, "0.03 about -y"))
    CITES.append((455, f"{s6(p1['size'])} about +z"))
    CITES.append((456, f"{s6(p1['size'])} about -z"))
    CITES.append((457, s6(p1["Fg"])))
    CITES.append((458, "+y; -y"))
    pf = vehicle(ms, ks, ws, +1, 0.03, "+y", span, where="pitch bow falling")
    show_vehicle("D12-F16 the ship pitching, bow falling at 0.03 rad/s (A002 More)", pf)

    # ------------------------------------------------------------------ 3. other solved problems
    bar("3. SOLVED PROBLEMS NOT ABOVE (fixtures D12-F17 to D12-F20)")
    wa = 2400 * RPM
    w2 = vehicle(40.0, 0.25, wa, +1, 60.0 / 150.0, "-z", where="D12-P002 aircraft")
    show_vehicle("D12-F17 = D12-P002 (plan W2): aircraft engine and propeller 40 kg, k 0.25 m, 2400 rev/min"
                 " clockwise from the cockpit; turn right 60 m/s on 150 m", w2)
    P(f"    spin rad/s {f(wa)}; turn rate {f(60.0 / 150.0)} rad/s")
    CITES.append((444, f"{s6(w2['I'])}; 2400 ({s6(wa)})"))
    CITES.append((445, f"{s6(w2['Hmag'])} along +x"))
    CITES.append((446, "0.4 about -z"))
    CITES.append((447, f"{s6(w2['size'])} about -y"))
    CITES.append((448, f"{s6(w2['size'])} about +y"))

    wd = 1500 * RPM
    Omt = 30 * RPM
    p2 = vehicle(5.0, 0.15 / math.sqrt(2.0), wd, +1, Omt, "+z", 0.300, where="D12-P005 turntable")
    show_vehicle("D12-F18 = D12-P005 (plan P2): disc 5 kg, radius 0.15 m (k = R/sqrt 2), 1500 rev/min, spin +x;"
                 " turntable 30 rev/min anticlockwise from above; bearings 0.300 m", p2)
    P(f"    spin rad/s {f(wd)}; turntable rad/s {f(Omt)}")
    CITES.append((463, f"{s6(p2['I'])}; 1500 ({s6(wd)})"))
    CITES.append((464, f"{s6(p2['Hmag'])} along +x"))
    CITES.append((465, f"{s6(Omt)} about +z"))
    CITES.append((466, f"{s6(p2['size'])} about +y"))
    CITES.append((467, f"{s6(p2['size'])} about -y"))
    CITES.append((468, s6(p2["Fg"])))
    CITES.append((469, "-z; +z"))

    P("  D12-F19 = D12-P003 (new, worked): bicycle wheel 2.2 kg, k 0.30 m, 240 rev/min, spin vector from the"
      " string to the wheel (+x); axle level, held by a string 0.18 m from the wheel's centre")
    r = stand(2.2, 0.30, 0.18, 240 * RPM, +1, kt=0.30 / math.sqrt(2.0), where="D12-P003")
    P(f"    I {f(r['I'])} kg m2; w {f(240 * RPM)} rad/s; H {f(r['Hmag'])} N m s; weight couple {f(r['Mw'])} N m")
    P(f"    precession {f(r['Omz'])} rad/s = {f(r['OmRpm'])} rev/min, {r['sense']}; one turn {f(r['period'])} s")
    rel = release(2.2, 0.30, 0.30 / math.sqrt(2.0), 0.18, 240 * RPM, T=40.0, dt=2e-4)
    P(f"    route R release (thin-rim transverse k_t = k/sqrt 2): mean {f(rel['mean'])} rad/s"
      f" (ratio {f(rel['mean'] / r['Omz'])}); greatest dip {f(math.degrees(rel['dip']))} deg")
    P(f"    slip: spin left in rev/min: Omega = {f(r['Mw'] / (r['I'] * 240))} rad/s")

    P("  D12-F20 = D12-P006 (new, practice): toy gyroscope rotor 0.15 kg, k 25 mm, axle level on a pivot,"
      " centre 40 mm out; seen precessing at 0.5 rev/s clockwise from above. Find the spin and its sense")
    mt, kt6, dt6, Om6 = 0.15, 0.025, 0.040, 0.5 * TAU
    I6 = mt * kt6 * kt6
    w6 = mt * G0 * dt6 / (I6 * Om6)
    P(f"    I {f(I6)} kg m2; weight couple {f(mt * G0 * dt6)} N m; Omega {f(Om6)} rad/s about -z")
    P(f"    spin w = m g d/(I Omega) = {f(w6)} rad/s = {f(w6 / RPM)} rev/min; H {f(I6 * w6)} N m s")
    r = stand(mt, kt6, dt6, w6, -1, kt=kt6 / math.sqrt(2.0), where="D12-P006")
    P(f"    check with the stand model at that spin, spin vector -x: precession {f(r['Omz'])} rad/s ({r['sense']})")
    P("    sense: spin vector toward the pivot (-x): anticlockwise seen from the pivot end, clockwise seen from the outer end")
    P(f"    slip: 0.5 rev/s used as rad/s: spin {f(mt * G0 * dt6 / (I6 * 0.5) / RPM)} rev/min")

    # ------------------------------------------------------------------ 4. assessment items
    bar("4. ASSESSMENT ITEMS D12-P101 TO D12-P108 (fixtures D12-F21 to D12-F26)")
    a1 = vehicle(600.0, 0.25, 1500 * RPM, +1, 0.02, "+z", where="P101")
    P(f"  P101 generator rotor 600 kg, k 0.25 m, 1500 rev/min; ship turning at 0.02 rad/s")
    P(f"    I {f(a1['I'])}; w {f(1500 * RPM)}; H {f(a1['Hmag'])}; couple {f(a1['size'])} N m")
    P(f"    slips: rev/min not converted {f(a1['I'] * 1500 * 0.02)}; I = m k (no square) {f(600 * 0.25 * 1500 * RPM * 0.02)}")
    r = stand(2.5, 0.12, 0.15, 1200 * RPM, +1, kt=0.12 / math.sqrt(2.0), where="P102")
    rh = stand(2.5, 0.12, 0.15, 600 * RPM, +1, where="P102 half")
    P(f"  P102 wheel 2.5 kg, k 0.12 m, 1200 rev/min, centre 0.15 m from the pivot")
    P(f"    I {f(r['I'])}; H {f(r['Hmag'])}; weight couple {f(r['Mw'])}; precession {f(r['Omz'])} rad/s = {f(r['OmRpm'])} rev/min")
    P(f"    at 600 rev/min: {f(rh['Omz'])} rad/s = {f(rh['OmRpm'])} rev/min")
    P(f"    slips: Omega in rad/s given as rev/min {f(r['Omz'])}; halved instead of doubled {f(0.5 * r['OmRpm'])} rev/min;"
      f" Omega = I w/(m g d) {f(r['Hmag'] / r['Mw'])}")
    a3 = vehicle(1.0, 1.0, 40.0, +1, 0.5, "+y", where="P103")   # H = 40 N m s along +x
    P("  P103 H = 40 N m s along +x; frame turns at 0.5 rad/s about +y")
    P(f"    active {fv(a3['Ma'])} about {a3['dir']}; reactive about {a3['rdir']}; size {f(a3['size'])}; effect: {a3['effect']}")
    P("  P104 reversals of a rotor whose active couple is about +y (spin +x, turn about +z):")
    for lab, sg, ax in (("as given", +1, "+z"), ("(a) spin reversed", -1, "+z"),
                        ("(b) turn reversed", +1, "-z"), ("(c) both reversed", -1, "-z")):
        rr = vehicle(1.0, 1.0, 1.0, sg, 1.0, ax, where="P104")
        P(f"    {lab:20s} active about {rr['dir']}; reactive about {rr['rdir']}")
    a5 = vehicle(1.0, 1.0, 1.0, -1, 1.0, "-z", where="P105")
    P(f"  P105 ship, spin anticlockwise from the stern (-x), turn to starboard (-z): active {a5['dir']},"
      f" reactive {a5['rdir']}: {a5['effect']}")
    a6 = vehicle(1.0, 1.0, 1.0, +1, 1.0, "-y", where="P106")
    P(f"  P106 aircraft, propeller clockwise from the cockpit (+x), pulling up, nose rising (-y): active {a6['dir']},"
      f" reactive {a6['rdir']}: {a6['effect']}")
    a7 = vehicle(250.0, 0.20, 3000 * RPM, +1, 0.04, "+z", 0.8, where="P107")
    show_vehicle("P107 rotor 250 kg, k 0.20 m, 3000 rev/min clockwise from the stern; turn to port 0.04 rad/s;"
                 " bearings 0.8 m; rotor centred", a7)
    P(f"    slip: front and back swapped {f(-a7['rotorOnBack'][2])} / {f(-a7['rotorOnFront'][2])};"
      f" couple pair taken as M/(s/2) {f(2 * a7['size'] / 0.8)}")
    a8 = vehicle(24.0, 0.25, 6000 * RPM, +1, 0.1, "-y", 0.5, where="P108")
    show_vehicle("P108 pump rotor 24 kg, k 0.25 m (I 1.5 kg m2), 6000 rev/min clockwise from the stern;"
                 " bow rising at 0.1 rad/s; bearings 0.5 m; rotor centred", a8)
    P(f"    slip: bearing forces taken as vertical (the turning-ship habit): {f(a8['Fg'])} N up or down")

    # ------------------------------------------------------------------ 5. direction table
    bar("5. DIRECTION TABLE: spin sense x precession axis (fixture D12-F28; property tests)")
    for sg in (+1, -1):
        for ax in ("+z", "-z", "-y", "+y", "+x", "-x"):
            rr = vehicle(1.0, 1.0, 1.0, sg, 1.0, ax, where="table")
            perp = abs(dot(rr["Ma"], rr["H"])) + abs(dot(rr["Ma"], rr["Om"]))
            P(f"  spin {'+x' if sg > 0 else '-x'}  Omega {ax}:  active {rr['dir'] or 'none':4s} reactive {rr['rdir'] or 'none':4s}"
              f"  {rr['effect']:40s} M.H + M.Omega = {f(perp)}")

    # ------------------------------------------------------------------ 6. transverse inertia
    bar("6. ROUTE C: THE ROTOR'S TRANSVERSE INERTIA ADDS NOTHING HERE (fixture D12-F29)")
    I = ms * ks * ks
    for It in (0.0, 0.6 * I, 2.0 * I):
        for ax in ("+z", "-z", "+x"):
            rate = whole_rotor_turn(I, It, ws, +1, Om_turn, ax)
            ref = cross(scale(Om_turn, AXIS[ax]), (I * ws, 0.0, 0.0))
            note("whole-rotor dH/dt, steady turn (route C against route A)", rate, ref, I * ws * Om_turn, f"It={It:g} {ax}")
            P(f"  steady rotation about {ax}, I_t = {f(It)}: whole-rotor dH/dt {fv(rate)}; Omega x H {fv(ref)}")
        rate = whole_rotor_pitch(I, It, ws, +1, -0.03, 0.5, 0.0)
        ref = cross((0.0, -0.03, 0.0), (I * ws, 0.0, 0.0))
        note("whole-rotor dH/dt at the instant of fastest pitch", rate, ref, I * ws * 0.03, f"It={It:g}")
        P(f"  pitch theta = A sin(0.5 t), fastest rate -0.03 rad/s at t = 0, I_t = {f(It)}: {fv(rate)}; Omega x H {fv(ref)}")
    P("  (a steady turn or the instant of fastest pitch: the transverse inertia drops out and M = Omega x H is the whole")
    P("   couple on the rotor; at other instants of a pitch the rotor also needs I_t times the pitch acceleration)")

    # ------------------------------------------------------------------ 7. turn-rate helper
    bar("7. TURN-RATE HELPER Omega = v / R (fixture D12-F30)")
    for v, Rr in ((12.0, 240.0), (60.0, 150.0), (200.0, 2000.0)):
        P(f"  v {f(v)} m/s, R {f(Rr)} m: Omega {f(v / Rr)} rad/s; one full circle in {f(TAU * Rr / v)} s")

    # ------------------------------------------------------------------ 8. starter hand-check
    bar("8. STARTER HAND-CHECK (D12-F0): H = 2 i, Omega = 3 k; stated +6 j N m on the rotor")
    P(f"  route A {fv(st['Ma'])}; route B {fv(rate_by_quaternion(st['H'], st['Om']))}; reactive {fv(st['Mr'])}")
    P("  -> CORRECT" if st["Ma"] == (0.0, 6.0, 0.0) else "  -> NOT AS STATED")

    # ------------------------------------------------------------------ 9. chapter citations
    bar("9. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH06-dynamics/reference/ch06_d07_d12_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH06-dynamics", "reference",
                        "ch06_d07_d12_reference_output.txt")
    try:
        with open(path, encoding="utf-8") as fh:
            lines = fh.read().split("\n")
    except OSError:
        lines = None
    if lines is None:
        P("    chapter output not found: citation check NOT RUN")
    else:
        bad = 0
        for ln, text in CITES:
            ok = 0 < ln <= len(lines) and text in lines[ln - 1]
            bad += 0 if ok else 1
            P(f"    chapter output line {ln:4d} contains {repr(text):34s} {'yes' if ok else 'NO'}")
        P(f"    {len(CITES) - bad} of {len(CITES)} cited values agree with the chapter output at its printed digits")

    # ------------------------------------------------------------------ 10. agreement summary
    bar("10. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the natural scale)")
    for q in ORDER:
        d, where = WORST[q]
        P(f"  {q:84s} {d:.2e}  ({where})")

    # ------------------------------------------------------------------ 11. further inputs and checks
    bar("11. FURTHER INPUTS AND VALUES CITED BY THE SSOT (closed forms; appended so earlier line numbers stay)")
    P(f"  D12-F18 radius of gyration of the 0.15 m disc, R/sqrt 2: {f(0.15 / math.sqrt(2.0))} m")
    P(f"  D12-F22 spins: 1200 rev/min = {f(1200 * RPM)} rad/s; 600 rev/min = {f(600 * RPM)} rad/s")
    P(f"  D12-F25 spin 3000 rev/min = {f(3000 * RPM)} rad/s; D12-F26 spin 6000 rev/min = {f(6000 * RPM)} rad/s")
    Om3 = 2.2 * G0 * 0.18 / (0.198 * 240 * RPM)
    P(f"  D12-F19 ratio Omega/w = {f(Om3 / (240 * RPM))}")
    P(f"  D12-F20 ratio Omega/w = {f(Om6 / w6)}")
    for nq in (1200.0, 600.0):
        wq = nq * RPM
        P(f"  D12-F22 ratio Omega/w at {nq:.0f} rev/min: {f((2.5 * G0 * 0.15 / (0.036 * wq)) / wq)}")
    P("  D12-F32 preset wheel (m 1.2 kg, k R/sqrt 2 with R 0.060 m, d 0.100 m) at slow spins: Omega/w against the limit 0.05")
    Iw = 1.2 * (0.060 / math.sqrt(2.0)) ** 2
    for wq in (10.0, 30.0, 80.0, 120.0):
        Oq = 1.2 * G0 * 0.1 / (Iw * wq)
        P(f"    w = {f(wq)} rad/s: Omega = {f(Oq)} rad/s; Omega/w = {f(Oq / wq)}; {'unsupported' if Oq / wq > 0.05 else 'valid'}")
    wlim = math.sqrt(1.2 * G0 * 0.1 / (Iw * 0.05))
    P(f"    slowest supported spin for the preset wheel: w = sqrt(m g d/(0.05 I)) = {f(wlim)} rad/s = {f(wlim / RPM)} rev/min")
    Mq, sq, Wq = a7["size"], 0.8, 0.5 * 250.0 * G0
    P(f"  P107 slip M/(s/2) = {f(2 * Mq / sq)} N: loads front {f(Wq - 2 * Mq / sq)} N, back {f(Wq + 2 * Mq / sq)} N")
    P(f"  P107 check: downward loads add to the weight {f(-a7['rotorOnFront'][2] - a7['rotorOnBack'][2])} = m g {f(250.0 * G0)}")

    # ------------------------------------------------------------------ 12. whole nods
    bar("12. WHEEL LET GO: MEAN PRECESSION OVER WHOLE NODS, AGAINST THE FIXED-TIME AVERAGES ABOVE (appended)")
    P("  A run of fixed length ends part of the way through a nod, so its average depends on the length chosen.")
    P("  The average over whole nods (whole nutation periods) does not. Two routes: Q, quadrature of the energy")
    P("  equation over one nod; R, the Runge-Kutta run of section 1 cut where its last whole nod ends.")
    cases = [(f"disc {n:.0f} rev/min", 1.2, 0.060 / math.sqrt(2.0), 0.030, 0.100, n * RPM, 20.0, 1e-4)
             for n in (1500.0, 3000.0, 6000.0)]
    cases.append(("P003 bicycle wheel 240 rev/min", 2.2, 0.30, 0.30 / math.sqrt(2.0), 0.18, 240 * RPM, 40.0, 2e-4))
    for tag, m, k, kt, d, w, T, dt in cases:
        q = nod_quadrature(m, k, kt, d, w)
        rel = release(m, k, kt, d, w, T=T, dt=dt)
        steady = m * G0 * d / (m * k * k * w)
        P(f"    {tag}: nod period {f(q['period'])} s; {T / q['period']:.2f} nods in {T:.0f} s;"
          f" greatest dip {math.degrees(q['dip']):.6g} deg")
        P(f"      over whole nods, route Q: {f(q['mean'])} rad/s; route R over {rel['nods']} nods:"
          f" {f(rel['nodMean'])} rad/s; relative difference {abs(q['mean'] - rel['nodMean']) / q['mean']:.1e}")
        P(f"      below steady: over whole nods {100.0 * (1.0 - q['mean'] / steady):.4g} %;"
          f" over the fixed {T:.0f} s {100.0 * (1.0 - rel['mean'] / steady):.4g} %")


if __name__ == "__main__":
    main()
