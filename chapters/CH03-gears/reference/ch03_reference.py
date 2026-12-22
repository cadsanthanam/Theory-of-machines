#!/usr/bin/env python3
"""Chapter 3 (Gears, G01 to G07): independent reference numbers for the draft master plan.

Pure Python 3.11 standard library. Nothing here imports or copies the application's code.
Every fixture is computed two independent ways wherever the physics allows it, and the two
must agree within the tolerance class stated beside the comparison:

  closed    1e-12   two closed-form routes to the same quantity
  contact   1e-9    a numerical contact solution of two involute flanks against a closed form
  fd        1e-6    a finite-difference or quadrature property check
  count     1e-4    a sampled time average against a closed form
  exact     0       integers and rational numbers (fractions.Fraction)

Run from any folder:

  py ch03_reference.py            print the report (nothing is written)
  py ch03_reference.py --write    write fixtures.json and ch03_reference_output.txt
  py ch03_reference.py --check    recompute everything, compare with both files, exit 0 or 1

Convention G-xy-ccw-v1: x right, y up, angles and angular speeds counter-clockwise positive,
SI units inside (m, rad, rad/s, N m). The report prints mm, degrees and rev/min for reading.
Gear 1 is the driver (the pinion in a reduction pair), gear 2 the driven wheel.
Signed speed ratio  i21 = omega2 / omega1 :  -z1/z2 for an external pair, +z1/z2 for an internal pair.

All numbers below are newly authored for this plan. None is taken from a textbook or from notes.
"""
import argparse
import json
import math
import sys
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent
FIXTURE_FILE = HERE / "fixtures.json"
REPORT_FILE = HERE / "ch03_reference_output.txt"
RUN_RECORD_MARK = "RUN RECORD (platform dependent; not compared by --check)"

DEG = math.pi / 180.0
RPM = 2.0 * math.pi / 60.0
MM = 1.0e-3

TOL = {"closed": 1e-12, "contact": 1e-9, "fd": 1e-6, "count": 1e-4, "exact": 0.0}
WORST = {k: 0.0 for k in TOL}
COUNT = {k: 0 for k in TOL}
OUT = []
FIXTURES = []


class Mismatch(Exception):
    pass


def emit(line=""):
    OUT.append(line)


def head(title):
    emit("")
    emit("=" * 100)
    emit(title)


def agree(cls, name, a, b, scale=None):
    """Record one two-method comparison and fail loudly if it is outside its tolerance class."""
    if cls == "exact":
        COUNT[cls] += 1
        if a != b:
            raise Mismatch(f"{name}: {a!r} != {b!r} (exact)")
        return 0.0
    sc = scale if scale is not None else max(abs(a), abs(b))
    sc = max(sc, 1e-300)
    err = abs(a - b) / sc
    COUNT[cls] += 1
    WORST[cls] = max(WORST[cls], err)
    if not err <= TOL[cls]:
        raise Mismatch(f"{name}: {a!r} vs {b!r}, relative {err:.3e} > {TOL[cls]:.0e} ({cls})")
    return err


def fixture(fid, topic, kind, purpose, inputs, status, outputs=None, classification=None,
            diagnostics=(), methods=(), tolerance=None):
    FIXTURES.append({
        "id": fid, "topic": topic, "kind": kind, "purpose": purpose,
        "inputs": inputs,
        "expected": {
            "status": status,
            "classification": classification,
            "diagnostics": list(diagnostics),
            "outputs": outputs if outputs is not None else {},
        },
        "methods": list(methods),
        "methodAgreementTolerance": tolerance,
    })


# ----------------------------------------------------------------------------------------------
# small vector helpers
def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def add(p, q):
    return (p[0] + q[0], p[1] + q[1])


def mul(s, v):
    return (s * v[0], s * v[1])


def dot(p, q):
    return p[0] * q[0] + p[1] * q[1]


def norm(v):
    return math.hypot(v[0], v[1])


def kcross(v):
    """k x v: turn a planar vector 90 degrees counter-clockwise."""
    return (-v[1], v[0])


def rot(v, th):
    c, s = math.cos(th), math.sin(th)
    return (c * v[0] - s * v[1], s * v[0] + c * v[1])


def bisect(f, lo, hi, it=200):
    flo = f(lo)
    fhi = f(hi)
    if (flo > 0) == (fhi > 0):
        raise Mismatch("bisect: no sign change")
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def is_int(x):
    return isinstance(x, int) or (isinstance(x, float) and math.isfinite(x) and x == int(x))


def mm(x):
    return x / MM


def deg(x):
    return x / DEG


def rpm(w):
    return w / RPM


# ----------------------------------------------------------------------------------------------
# G01  gear terminology and the ratio of one pair
Z_MIN_MODEL = 3          # smallest tooth count the pitch-circle model accepts
K_ADD = 1.0              # addendum, in modules (full depth)
K_DED = 1.25             # dedendum, in modules (clearance 0.25 module)


def g01_status(m, z1, z2, mesh):
    """Status the model should return for these inputs (rules of plan section 4.5)."""
    codes = []
    if not (isinstance(m, (int, float)) and math.isfinite(m) and m > 0):
        codes.append("module-not-positive")
    for key, z in (("z1", z1), ("z2", z2)):
        if not (isinstance(z, (int, float)) and math.isfinite(z)):
            codes.append(f"{key}-not-finite")
        elif not is_int(z):
            codes.append(f"{key}-not-integer")
        elif z < Z_MIN_MODEL:
            codes.append(f"{key}-out-of-range")
    if mesh not in ("external", "internal"):
        codes.append("mesh-unknown")
    if codes:
        return "invalid-input", codes
    if mesh == "internal" and z2 <= z1:
        return "infeasible", ["ring-not-larger-than-pinion"]
    return "valid", []


def g01_pair(m, z1, z2, mesh, phi, w1):
    """Method A: tooth counts and pitch radii."""
    s = -1 if mesh == "external" else +1
    r1, r2 = m * z1 / 2, m * z2 / 2
    a = r1 + r2 if mesh == "external" else r2 - r1
    out = {
        "pitchRadius1_m": r1, "pitchRadius2_m": r2,
        "centreDistance_m": a,
        "signedSpeedRatio21": s * z1 / z2,
        "gearRatio": z2 / z1,
        "omega2_rad_s": s * z1 / z2 * w1 + 0.0,
        "circularPitch_m": math.pi * m,
        "basePitch_m": math.pi * m * math.cos(phi),
        "baseRadius1_m": r1 * math.cos(phi), "baseRadius2_m": r2 * math.cos(phi),
        "tipRadius1_m": r1 + K_ADD * m,
        "tipRadius2_m": r2 + K_ADD * m if mesh == "external" else r2 - K_ADD * m,
        "rootRadius1_m": r1 - K_DED * m,
        "rootRadius2_m": r2 - K_DED * m if mesh == "external" else r2 + K_DED * m,
        "pitchLineSpeed_m_s": abs(w1) * r1,
    }
    return out


def g01_pair_kinematic(m, z1, z2, mesh, phi, w1):
    """Method B: no slip at the pitch point, with the two centres placed in the plane."""
    r1, r2 = m * z1 / 2, m * z2 / 2
    o1 = (0.0, 0.0)
    p = (r1, 0.0)
    o2 = (r1 + r2, 0.0) if mesh == "external" else (r1 - r2, 0.0)
    v_p = mul(w1, kcross(sub(p, o1)))                 # velocity of the pitch point on gear 1
    w2 = v_p[1] / (p[0] - o2[0]) + 0.0                # the same point on gear 2 has the same velocity
    a = abs(o2[0] - o1[0])
    pb1 = 2 * math.pi * (r1 * math.cos(phi)) / z1     # base pitch as an arc of each base circle
    pb2 = 2 * math.pi * (r2 * math.cos(phi)) / z2
    return {"omega2_rad_s": w2, "centreDistance_m": a, "basePitch1_m": pb1, "basePitch2_m": pb2,
            "pitchLineSpeed_m_s": norm(v_p)}


def g01_block():
    head("G01  Gear terminology and the ratio of one pair")
    phi = 20 * DEG
    cases = [
        ("G01-F0", "starter-check", "Starter hand-check of the G01 starter specification",
         2 * MM, 20, 40, "external", 600.0),
        ("G01-F1", "nominal", "Chapter pair, external mesh (the preset of G01 to G03)",
         4 * MM, 18, 45, "external", 750.0),
        ("G01-F2", "nominal", "Internal mesh: pinion inside a ring gear",
         3 * MM, 24, 84, "internal", 700.0),
        ("G01-F3", "property", "Chapter pair with the driver reversed (negative input speed is valid)",
         4 * MM, 18, 45, "external", -750.0),
        ("G01-F4", "zero", "Chapter pair at rest (zero input speed is valid and gives zeros)",
         4 * MM, 18, 45, "external", 0.0),
    ]
    for fid, kind, purpose, m, z1, z2, mesh, n1 in cases:
        w1 = n1 * RPM
        st, codes = g01_status(m, z1, z2, mesh)
        a_ = g01_pair(m, z1, z2, mesh, phi, w1)
        b_ = g01_pair_kinematic(m, z1, z2, mesh, phi, w1)
        sc = max(abs(w1), 1.0)
        agree("closed", fid + " omega2", a_["omega2_rad_s"], b_["omega2_rad_s"], sc)
        agree("closed", fid + " centre distance", a_["centreDistance_m"], b_["centreDistance_m"])
        agree("closed", fid + " base pitch gear 1", a_["basePitch_m"], b_["basePitch1_m"])
        agree("closed", fid + " base pitch gear 2", a_["basePitch_m"], b_["basePitch2_m"])
        agree("closed", fid + " pitch-line speed", a_["pitchLineSpeed_m_s"], b_["pitchLineSpeed_m_s"],
              max(a_["pitchLineSpeed_m_s"], 1.0))
        # Method C: the same number of teeth passes the pitch point on both gears (exact).
        s = -1 if mesh == "external" else 1
        n2_exact = Fraction(s * z1, z2) * Fraction(n1)
        agree("closed", fid + " n2 exact", rpm(a_["omega2_rad_s"]), float(n2_exact), max(abs(n1), 1.0))
        emit(f"[{fid}] m={mm(m):g} mm  z1={z1}  z2={z2}  {mesh}  phi=20 deg  n1={n1:+g} rev/min   status {st}")
        emit(f"    i21={a_['signedSpeedRatio21']:+.6f}  n2={rpm(a_['omega2_rad_s']):+.4f} rev/min"
             f" (exact {n2_exact})  gear ratio z2/z1={a_['gearRatio']:.4f}")
        emit(f"    d1={mm(2*a_['pitchRadius1_m']):.3f}  d2={mm(2*a_['pitchRadius2_m']):.3f}"
             f"  centre distance={mm(a_['centreDistance_m']):.3f} mm"
             f"  pitch-line speed={a_['pitchLineSpeed_m_s']:.4f} m/s")
        emit(f"    circular pitch={mm(a_['circularPitch_m']):.4f}  base pitch={mm(a_['basePitch_m']):.4f} mm"
             f"  base radii={mm(a_['baseRadius1_m']):.4f}, {mm(a_['baseRadius2_m']):.4f} mm")
        emit(f"    tip radii={mm(a_['tipRadius1_m']):.3f}, {mm(a_['tipRadius2_m']):.3f}"
             f"  root radii={mm(a_['rootRadius1_m']):.3f}, {mm(a_['rootRadius2_m']):.3f} mm")
        fixture(fid, "G01", kind, purpose,
                {"module_m": m, "z1": z1, "z2": z2, "mesh": mesh, "pressureAngle_rad": phi,
                 "omega1_rad_s": w1, "addendumCoefficient": K_ADD, "dedendumCoefficient": K_DED},
                st, a_, diagnostics=codes,
                methods=["A: tooth counts and pitch radii",
                         "B: equal velocity of the pitch point on both gears, centres placed in the plane",
                         "C: equal tooth-passing rate in exact rational arithmetic"],
                tolerance=TOL["closed"])

    # module against diametral pitch (conversion only)
    for m_mm in (4.0, 2.5):
        pd_a = 25.4 / m_mm
        z = 18
        pd_b = z / (m_mm * z / 25.4)
        agree("closed", "diametral pitch", pd_a, pd_b)
        emit(f"[G01 conversion] module {m_mm:g} mm  <->  diametral pitch {pd_a:.4f} teeth per inch of pitch diameter")

    # design task: tooth counts for a ratio at a given centre distance
    emit("[G01-F5] design: external pair, m=4 mm, centre distance 126 mm, |i21| = 2/5")
    m, a_target, e = 4 * MM, 126 * MM, Fraction(2, 5)
    zsum = Fraction(2) * Fraction(126) / Fraction(4)
    z1_alg = zsum * e / (1 + e)
    z2_alg = zsum - z1_alg
    found = [(z1, z2) for z1 in range(Z_MIN_MODEL, 200) for z2 in range(z1, 200)
             if Fraction(z1, z2) == e and abs(m * (z1 + z2) / 2 - a_target) < 1e-12]
    agree("exact", "G01-F5 algebra against search", [(int(z1_alg), int(z2_alg))], found)
    emit(f"    algebra: z1+z2={zsum}, z1={z1_alg}, z2={z2_alg}; direct search over integer pairs: {found}")
    fixture("G01-F5", "G01", "design", "Tooth counts for a signed ratio at a fixed centre distance",
            {"module_m": m, "centreDistance_m": a_target, "targetRatioMagnitude": float(e), "mesh": "external"},
            "valid", {"z1": int(z1_alg), "z2": int(z2_alg)},
            methods=["A: z1 + z2 = 2a/m and z1/z2 = e solved exactly",
                     "B: search over every integer pair"], tolerance=0.0)
    emit("[G01-F6] design: external pair, m=4 mm, centre distance 125 mm, |i21| = 2/5")
    zsum = Fraction(2) * Fraction(125) / Fraction(4)
    found = [(z1, z2) for z1 in range(Z_MIN_MODEL, 200) for z2 in range(z1, 200)
             if Fraction(z1, z2) == e and abs(m * (z1 + z2) / 2 - 125 * MM) < 1e-12]
    agree("exact", "G01-F6 no integer sum", zsum.denominator != 1, True)
    agree("exact", "G01-F6 empty search", found, [])
    emit(f"    z1+z2 would be {zsum} = {float(zsum)}: not an integer; search finds {found}   status infeasible")
    fixture("G01-F6", "G01", "limit", "A centre distance that no integer tooth pair of this module fits",
            {"module_m": m, "centreDistance_m": 125 * MM, "targetRatioMagnitude": float(e), "mesh": "external"},
            "infeasible", {}, diagnostics=["no-integer-tooth-pair"],
            methods=["A: 2a/m is not an integer", "B: empty search over integer pairs"], tolerance=0.0)

    emit("Invalid and infeasible inputs (status the model should return):")
    bad = [
        ("G01-I1", "Non-integer tooth count", 4 * MM, 20.5, 45, "external"),
        ("G01-I2", "Zero tooth count", 4 * MM, 0, 45, "external"),
        ("G01-I3", "Negative tooth count", 4 * MM, -18, 45, "external"),
        ("G01-I4", "Negative module", -4 * MM, 18, 45, "external"),
        ("G01-I5", "Zero module", 0.0, 18, 45, "external"),
        ("G01-I6", "Internal mesh whose ring is not larger than the pinion", 3 * MM, 84, 24, "internal"),
        ("G01-I7", "Internal mesh with equal tooth counts", 3 * MM, 40, 40, "internal"),
    ]
    for fid, purpose, m, z1, z2, mesh in bad:
        st, codes = g01_status(m, z1, z2, mesh)
        emit(f"[{fid}] m={mm(m):g} mm z1={z1} z2={z2} {mesh}: {st} {codes}")
        fixture(fid, "G01", "invalid", purpose,
                {"module_m": m, "z1": z1, "z2": z2, "mesh": mesh, "pressureAngle_rad": phi,
                 "omega1_rad_s": 750 * RPM},
                st, {}, diagnostics=codes, methods=["validation rule of plan section 4.5"])
    # two gears that cannot mesh: different module (base pitches differ)
    pb_a = math.pi * 4 * MM * math.cos(phi)
    pb_b = math.pi * 5 * MM * math.cos(phi)
    emit(f"[G01-I8] gear A m=4 mm against gear B m=5 mm, both 20 deg: base pitches {mm(pb_a):.4f} and {mm(pb_b):.4f} mm"
         f" differ: infeasible ['module-mismatch']")
    fixture("G01-I8", "G01", "invalid", "Two gears of different module cannot mesh",
            {"moduleA_m": 4 * MM, "moduleB_m": 5 * MM, "pressureAngle_rad": phi},
            "infeasible", {"basePitchA_m": pb_a, "basePitchB_m": pb_b}, diagnostics=["module-mismatch"],
            methods=["base pitches compared"])
    pb_c = math.pi * 4 * MM * math.cos(25 * DEG)
    emit(f"[G01-I9] gear A 20 deg against gear B 25 deg, both m=4 mm: base pitches {mm(pb_a):.4f} and {mm(pb_c):.4f} mm"
         f" differ: infeasible ['pressure-angle-mismatch']")
    fixture("G01-I9", "G01", "invalid", "Two gears of different pressure angle cannot mesh",
            {"module_m": 4 * MM, "pressureAngleA_rad": phi, "pressureAngleB_rad": 25 * DEG},
            "infeasible", {"basePitchA_m": pb_a, "basePitchB_m": pb_c}, diagnostics=["pressure-angle-mismatch"],
            methods=["base pitches compared"])


# ----------------------------------------------------------------------------------------------
# G02  the involute and the law of gearing
def inv(phi):
    """Involute function: the polar angle of the involute point whose pressure angle is phi."""
    return math.tan(phi) - phi


def involute_parametric(rb, t):
    return (rb * (math.cos(t) + t * math.sin(t)), rb * (math.sin(t) - t * math.cos(t)))


def involute_string(rb, t):
    """Unwrapped string: stand at the tangent point, walk back along the tangent by the unwrapped arc."""
    tangent_point = (rb * math.cos(t), rb * math.sin(t))
    length = rb * t                                    # the string that has left the circle
    back_along_tangent = (math.sin(t), -math.cos(t))
    return add(tangent_point, mul(length, back_along_tangent))


def involute_polar(rb, t):
    alpha = math.atan(t)                               # pressure angle at this point
    r = rb / math.cos(alpha)
    theta = inv(alpha)
    return (r * math.cos(theta), r * math.sin(theta))


def simpson(f, lo, hi, n=2000):
    h = (hi - lo) / n
    s = f(lo) + f(hi)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(lo + i * h)
    return s * h / 3


def g02_status_point(rb, r):
    if not (isinstance(rb, (int, float)) and math.isfinite(rb) and rb > 0):
        return "invalid-input", ["base-radius-not-positive"]
    if not (isinstance(r, (int, float)) and math.isfinite(r) and r > 0):
        return "invalid-input", ["radius-not-positive"]
    if r < rb:
        return "infeasible", ["below-base-circle"]
    return "valid", []


# --- two involute flanks in mesh, solved numerically (no line-of-action theory inside the solver)
def flank(rb, c, t):
    """Body-frame involute whose start (cusp) is at angle c on the base circle and whose string
    leaves along the counter-clockwise tangent. t is the roll angle, t >= 0."""
    psi = c - t
    return (rb * (math.cos(psi) - t * math.sin(psi)), rb * (math.sin(psi) + t * math.cos(psi)))


def flank_tangent(c, t):
    """Direction of d(flank)/dt for t > 0 (the derivative is t times this unit vector)."""
    psi = c - t
    return (math.cos(psi), math.sin(psi))


def solve3(a, b):
    """Gaussian elimination with partial pivoting for a 3 x 3 system."""
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for col in range(3):
        piv = max(range(col, 3), key=lambda r: abs(m[r][col]))
        m[col], m[piv] = m[piv], m[col]
        for r in range(col + 1, 3):
            f = m[r][col] / m[col][col]
            for k in range(col, 4):
                m[r][k] -= f * m[col][k]
    x = [0.0, 0.0, 0.0]
    for r in (2, 1, 0):
        x[r] = (m[r][3] - sum(m[r][k] * x[k] for k in range(r + 1, 3))) / m[r][r]
    return x


class Mesh:
    """Pinion centre O1 at the origin, wheel centre O2 at (a, 0). Flank starts c1, c2 are those of
    gears cut for the standard pressure angle phi0, placed so that at the standard centre distance
    the flanks touch at the pitch point when both rotation angles are zero."""

    def __init__(self, rb1, rb2, a, phi0):
        self.rb1, self.rb2, self.a = rb1, rb2, a
        self.c1 = inv(phi0)
        self.c2 = math.pi + inv(phi0)
        self.o2 = (a, 0.0)

    def residual(self, th1, x):
        t1, t2, th2 = x
        c1p = rot(flank(self.rb1, self.c1, t1), th1)
        c2p = add(self.o2, rot(flank(self.rb2, self.c2, t2), th2))
        g1 = rot(flank_tangent(self.c1, t1), th1)
        g2 = rot(flank_tangent(self.c2, t2), th2)
        return [(c1p[0] - c2p[0]) / self.a, (c1p[1] - c2p[1]) / self.a, g1[0] * g2[1] - g1[1] * g2[0]]

    def guess(self, th1):
        phi = math.acos((self.rb1 + self.rb2) / self.a)
        t1 = self.c1 + th1 + phi
        t2 = (self.a * math.sin(phi) - self.rb1 * t1) / self.rb2
        th2 = t2 - self.c2 + math.pi - phi
        # start the iteration deliberately off the answer
        return [t1 + 2e-3, t2 - 2e-3, th2 + 2e-3]

    def contact(self, th1):
        """Newton iteration on (roll angle 1, roll angle 2, wheel angle): the two flank points
        coincide and the two flank tangents are parallel. Returns the contact state."""
        x = self.guess(th1)
        for _ in range(60):
            f0 = self.residual(th1, x)
            jac = [[0.0] * 3 for _ in range(3)]
            for j in range(3):
                h = 1e-7
                xp = x[:]
                xm = x[:]
                xp[j] += h
                xm[j] -= h
                fp = self.residual(th1, xp)
                fm = self.residual(th1, xm)
                for i in range(3):
                    jac[i][j] = (fp[i] - fm[i]) / (2 * h)
            dx = solve3(jac, [-v for v in f0])
            x = [x[i] + dx[i] for i in range(3)]
            if max(abs(v) for v in dx) < 1e-15:
                break
        else:
            raise Mismatch("contact solver did not converge")
        res = max(abs(v) for v in self.residual(th1, x))
        if res > 1e-12:
            raise Mismatch(f"contact residual {res:.2e}")
        t1, t2, th2 = x
        point = rot(flank(self.rb1, self.c1, t1), th1)
        tangent = rot(flank_tangent(self.c1, t1), th1)
        normal = kcross(tangent)                       # the common normal at the contact point
        return {"t1": t1, "t2": t2, "theta2": th2, "point": point, "normal": normal, "tangent": tangent}


def g02_block():
    head("G02  The involute and the law of gearing")
    # --- one involute point, three ways
    pts = [
        ("G02-F0", "starter-check", "Starter hand-check: rb = 40 mm, roll angle 1 rad", 40 * MM, 1.0),
        ("G02-F1", "nominal", "Chapter pinion base circle, roll angle 0.5 rad", 36 * MM * math.cos(20 * DEG), 0.5),
        ("G02-F2", "nominal", "Chapter pinion, the point on the pitch circle (roll angle tan 20 deg)",
         36 * MM * math.cos(20 * DEG), math.tan(20 * DEG)),
        ("G02-F3", "limit", "Roll angle zero: the point is on the base circle and the curve starts there",
         36 * MM * math.cos(20 * DEG), 0.0),
    ]
    for fid, kind, purpose, rb, t in pts:
        pa = involute_parametric(rb, t)
        pbs = involute_string(rb, t)
        pc = involute_polar(rb, t)
        for i, ax in enumerate("xy"):
            agree("closed", f"{fid} {ax} parametric/string", pa[i], pbs[i], rb)
            agree("closed", f"{fid} {ax} parametric/polar", pa[i], pc[i], rb)
        r = norm(pa)
        agree("closed", fid + " radius", r, rb * math.sqrt(1 + t * t))
        alpha = math.atan(t)
        rho = rb * t                                    # radius of curvature = string length
        out = {"x_m": pa[0], "y_m": pa[1], "radius_m": r, "pressureAngleAtPoint_rad": alpha,
               "polarAngle_rad": inv(alpha), "stringLength_m": rho}
        emit(f"[{fid}] rb={mm(rb):.4f} mm  roll angle t={t:.6f} rad ({deg(t):.3f} deg)")
        emit(f"    point=({mm(pa[0]):.5f}, {mm(pa[1]):.5f}) mm  radius={mm(r):.5f} mm"
             f"  pressure angle there={deg(alpha):.4f} deg  polar angle inv={inv(alpha):.7f} rad"
             f"  string length={mm(rho):.5f} mm")
        if t > 0:
            # property 1: the curve's tangent is at right angles to the string
            h = 1e-6
            d = sub(involute_parametric(rb, t + h), involute_parametric(rb, t - h))
            string_dir = (math.sin(t), -math.cos(t))
            agree("fd", fid + " tangent perpendicular to string", dot(d, string_dir) / norm(d), 0.0, 1.0)
            # property 2: arc length from the start equals rb t^2 / 2
            s_num = simpson(lambda u: norm(sub(involute_parametric(rb, u + 1e-6),
                                               involute_parametric(rb, u - 1e-6))) / 2e-6, 0.0, t)
            agree("fd", fid + " arc length", s_num, rb * t * t / 2)
            out["arcLengthFromBase_m"] = rb * t * t / 2
            emit(f"    arc length from the base circle={mm(rb*t*t/2):.5f} mm (quadrature {mm(s_num):.5f})")
        st, codes = g02_status_point(rb, r)
        fixture(fid, "G02", kind, purpose, {"baseRadius_m": rb, "rollAngle_rad": t}, st, out,
                classification="cusp-on-base-circle" if t == 0 else None, diagnostics=codes,
                methods=["A: parametric form", "B: unwrapped-string construction",
                         "C: polar form r = rb / cos(alpha), angle = inv(alpha)"],
                tolerance=TOL["closed"])

    # the point at a given radius: the tip of the chapter pinion
    rb, r_tip = 36 * MM * math.cos(20 * DEG), 40 * MM
    t_a = math.sqrt((r_tip / rb) ** 2 - 1)
    t_b = bisect(lambda u: norm(involute_string(rb, u)) - r_tip, 0.0, 2.0, 200)
    agree("closed", "G02-F6 roll angle at the tip circle", t_a, t_b)
    p_tip = involute_parametric(rb, t_a)
    alpha_tip = math.acos(rb / r_tip)
    agree("closed", "G02-F6 pressure angle at the tip", alpha_tip, math.atan(t_a))
    emit(f"[G02-F6] chapter pinion, the point on the tip circle (radius 40 mm): roll angle {t_a:.6f} rad ({deg(t_a):.3f} deg),"
         f" point=({mm(p_tip[0]):.5f}, {mm(p_tip[1]):.5f}) mm, pressure angle there={deg(alpha_tip):.4f} deg,"
         f" string length={mm(rb*t_a):.5f} mm")
    fixture("G02-F6", "G02", "nominal", "Chapter pinion: the involute point at a given radius (the tip circle)",
            {"baseRadius_m": rb, "radius_m": r_tip}, "valid",
            {"rollAngle_rad": t_a, "x_m": p_tip[0], "y_m": p_tip[1], "pressureAngleAtPoint_rad": alpha_tip,
             "stringLength_m": rb * t_a},
            methods=["A: roll angle = sqrt((r/rb)^2 - 1)", "B: bisection on the radius of the string construction"],
            tolerance=TOL["closed"])

    # table for the learner's own construction: base circle 40 mm, a tangent every 15 degrees
    emit("[G02 table] construction of an involute on a 40 mm base circle (string length = unwrapped arc):")
    for t_deg in (15, 30, 45, 60, 75, 90):
        t = t_deg * DEG
        pa, pbs = involute_parametric(40 * MM, t), involute_string(40 * MM, t)
        agree("closed", f"G02 table {t_deg} x", pa[0], pbs[0], 40 * MM)
        agree("closed", f"G02 table {t_deg} y", pa[1], pbs[1], 40 * MM)
        emit(f"    tangent at {t_deg:2d} deg: string {mm(40*MM*t):7.3f} mm  point ({mm(pa[0]):7.3f}, {mm(pa[1]):7.3f}) mm"
             f"  radius {mm(norm(pa)):7.3f} mm")

    # involute function at 20 degrees, two ways
    rb = 36 * MM * math.cos(20 * DEG)
    p = involute_parametric(rb, math.tan(20 * DEG))
    agree("closed", "inv 20 deg", inv(20 * DEG), math.atan2(p[1], p[0]), 1.0)
    for a_deg in (14.5, 20.0, 25.0):
        emit(f"[G02 involute function] inv({a_deg:g} deg) = {inv(a_deg*DEG):.7f} rad")

    # query below the base circle
    st, codes = g02_status_point(rb, 30 * MM)
    emit(f"[G02-I1] radius 30 mm on a base circle of {mm(rb):.4f} mm: {st} {codes}")
    fixture("G02-I1", "G02", "invalid", "A radius inside the base circle has no involute point",
            {"baseRadius_m": rb, "radius_m": 30 * MM}, st, {}, diagnostics=codes,
            methods=["validation rule of plan section 4.5"])
    st, codes = g02_status_point(-rb, 40 * MM)
    emit(f"[G02-I2] negative base radius: {st} {codes}")
    fixture("G02-I2", "G02", "invalid", "Negative base radius",
            {"baseRadius_m": -rb, "radius_m": 40 * MM}, st, {}, diagnostics=codes,
            methods=["validation rule of plan section 4.5"])

    # --- law of gearing on the chapter pair, standard and spread centres
    z1, z2, m, phi0 = 18, 45, 4 * MM, 20 * DEG
    r1, r2 = m * z1 / 2, m * z2 / 2
    rb1, rb2 = r1 * math.cos(phi0), r2 * math.cos(phi0)
    for fid, purpose, a in (
            ("G02-F4", "Law of gearing on the chapter pair at the standard centre distance", r1 + r2),
            ("G02-F5", "The same gears with the centres spread by 1.5 mm", r1 + r2 + 1.5 * MM)):
        mesh = Mesh(rb1, rb2, a, phi0)
        phi_op = math.acos((rb1 + rb2) / a)
        xp_expected = a * z1 / (z1 + z2)
        emit(f"[{fid}] z1={z1} z2={z2} m=4 mm  centre distance={mm(a):.3f} mm"
             f"  operating pressure angle={deg(phi_op):.5f} deg  pitch point at x={mm(xp_expected):.5f} mm")
        n1 = (rb1 * math.cos(phi_op), -rb1 * math.sin(phi_op))          # tangent point on the pinion base circle
        u = (math.sin(phi_op), math.cos(phi_op))                        # along the line of action
        worst_ratio = worst_xp = worst_off = 0.0
        rows = []
        for th_deg in (-12.0, -6.0, 0.0, 6.0, 12.0):
            th1 = th_deg * DEG
            st = mesh.contact(th1)
            c, nrm = st["point"], st["normal"]
            # where the common normal crosses the line of centres
            x_cross = c[0] - c[1] * nrm[0] / nrm[1]
            h = 1e-4
            ratio = (mesh.contact(th1 + h)["theta2"] - mesh.contact(th1 - h)["theta2"]) / (2 * h)
            off_line = abs(dot(sub(c, n1), kcross(u)))                  # distance of the contact point from the line of action
            worst_xp = max(worst_xp, agree("contact", fid + " normal through pitch point", x_cross, xp_expected, a))
            worst_ratio = max(worst_ratio, agree("contact", fid + " d(theta2)/d(theta1)", ratio, -z1 / z2, 1.0))
            worst_off = max(worst_off, agree("contact", fid + " contact on line of action", off_line, 0.0, a))
            rows.append((th_deg, c, x_cross, ratio))
            emit(f"    pinion angle {th_deg:+6.1f} deg: contact ({mm(c[0]):8.4f}, {mm(c[1]):8.4f}) mm"
                 f"  normal meets centre line at x={mm(x_cross):.5f} mm  d(theta2)/d(theta1)={ratio:+.9f}")
        emit(f"    expected ratio -z1/z2 = {-z1/z2:+.9f}; the pitch point does not move as the gears turn")
        fixture(fid, "G02", "nominal" if fid == "G02-F4" else "property", purpose,
                {"z1": z1, "z2": z2, "module_m": m, "cutterPressureAngle_rad": phi0, "centreDistance_m": a},
                "valid",
                {"operatingPressureAngle_rad": phi_op, "pitchPointX_m": xp_expected,
                 "signedSpeedRatio21": -z1 / z2,
                 "operatingPitchRadius1_m": xp_expected, "operatingPitchRadius2_m": a - xp_expected},
                classification="standard-centres" if fid == "G02-F4" else "spread-centres",
                methods=["A: cos(phi') = (rb1 + rb2) / a', pitch point divides a' as z1 : z2",
                         "B: Newton solution of two involute flanks in contact at five pinion angles; "
                         "the common normal is intersected with the line of centres and the wheel angle "
                         "is differentiated numerically"],
                tolerance=TOL["contact"])
    # centres too close for a common tangent
    a_min = rb1 + rb2
    emit(f"[G02-I3] centre distance 118 mm is below rb1 + rb2 = {mm(a_min):.4f} mm: infeasible ['centres-inside-base-circles']")
    fixture("G02-I3", "G02", "invalid", "Centres closer than the sum of the base radii: no line of action",
            {"z1": z1, "z2": z2, "module_m": m, "cutterPressureAngle_rad": phi0, "centreDistance_m": 118 * MM},
            "infeasible", {"sumOfBaseRadii_m": a_min}, diagnostics=["centres-inside-base-circles"],
            methods=["cos(phi') = (rb1 + rb2)/a' would exceed 1"])


# ----------------------------------------------------------------------------------------------
# G03  path of contact, contact ratio and sliding (external spur pair, standard centres)
def g03_closed(m, z1, z2, phi, k1, k2, w1):
    r1, r2 = m * z1 / 2, m * z2 / 2
    rb1, rb2 = r1 * math.cos(phi), r2 * math.cos(phi)
    ra1, ra2 = r1 + k1 * m, r2 + k2 * m
    approach = math.sqrt(ra2 * ra2 - rb2 * rb2) - r2 * math.sin(phi)   # set by the driven wheel's tip
    recess = math.sqrt(ra1 * ra1 - rb1 * rb1) - r1 * math.sin(phi)     # set by the driver's tip
    pb = math.pi * m * math.cos(phi)
    w2 = -z1 / z2 * w1
    path = approach + recess
    return {
        "pathOfApproach_m": approach, "pathOfRecess_m": recess, "pathOfContact_m": path,
        "arcOfContact_m": path / math.cos(phi),
        "angleOfActionPinion_rad": path / rb1,
        "basePitch_m": pb, "contactRatio": path / pb,
        "approachLimit_m": r1 * math.sin(phi), "recessLimit_m": r2 * math.sin(phi),
        "slidingSpeedAtFirstContact_m_s": abs(w1 - w2) * approach,
        "slidingSpeedAtLastContact_m_s": abs(w1 - w2) * recess,
        "slidingSpeedAtPitchPoint_m_s": 0.0,
        "omega2_rad_s": w2,
    }


def continuity(eps):
    if abs(eps - 1.0) <= 1e-9:
        return "limit"
    return "continuous" if eps > 1.0 else "discontinuous"


def g03_trace(m, z1, z2, phi, k1, k2, w1):
    """Method B: follow the numerically solved contact point of one tooth pair from the instant
    the wheel's tip circle is reached to the instant the pinion's tip circle is reached."""
    r1, r2 = m * z1 / 2, m * z2 / 2
    rb1, rb2 = r1 * math.cos(phi), r2 * math.cos(phi)
    ra1, ra2 = r1 + k1 * m, r2 + k2 * m
    mesh = Mesh(rb1, rb2, r1 + r2, phi)
    o2 = mesh.o2
    p = (r1, 0.0)
    tan = math.tan(phi)
    lo = -tan * (1 - 1e-9)                      # roll angle of the pinion flank just above zero
    hi = (r2 / r1) * tan * (1 - 1e-9)           # roll angle of the wheel flank just above zero
    f_start = lambda th: norm(sub(mesh.contact(th)["point"], o2)) - ra2
    f_end = lambda th: norm(mesh.contact(th)["point"]) - ra1
    th_a = bisect(f_start, lo, 0.0, 80)
    th_b = bisect(f_end, 0.0, hi, 80)
    ca, cb = mesh.contact(th_a)["point"], mesh.contact(th_b)["point"]
    w2 = -z1 / z2 * w1
    slide = []
    for c, st in ((ca, mesh.contact(th_a)), (cb, mesh.contact(th_b))):
        v1 = mul(w1, kcross(c))
        v2 = mul(w2, kcross(sub(c, o2)))
        rel = sub(v1, v2)
        slide.append((abs(dot(rel, st["tangent"])), dot(rel, st["normal"])))
    c0 = mesh.contact(0.0)
    at_pitch = norm(sub(mul(w1, kcross(c0["point"])), mul(w2, kcross(sub(c0["point"], o2)))))
    return {
        "slidingSpeedAtPitchPoint_m_s": at_pitch,
        "pathOfApproach_m": norm(sub(ca, p)), "pathOfRecess_m": norm(sub(cb, p)),
        "pathOfContact_m": norm(sub(cb, ca)),
        "angleOfActionPinion_rad": th_b - th_a,
        "contactRatio": (th_b - th_a) / (2 * math.pi / z1),
        "arcOfContact_m": r1 * (th_b - th_a),
        "slidingSpeedAtFirstContact_m_s": slide[0][0], "slidingSpeedAtLastContact_m_s": slide[1][0],
        "normalSeparationSpeed": max(abs(slide[0][1]), abs(slide[1][1])),
    }


def average_pairs(approach, recess, pb, n=200000):
    """Method C: tooth pairs follow one another one base pitch apart along the line of action.
    Sample one mesh cycle and count how many pairs are between first and last contact."""
    total = 0
    two_or_more = 0
    least, most = 10**9, 0
    for i in range(n):
        s0 = -approach + (i + 0.5) / n * pb
        cnt = int(math.floor((recess - s0) / pb)) + 1
        total += cnt
        two_or_more += 1 if cnt >= 2 else 0
        least, most = min(least, cnt), max(most, cnt)
    return total / n, two_or_more / n, least, most


def g03_block():
    head("G03  Path of contact, contact ratio and sliding (external spur pair)")
    cases = [
        ("G03-F1", "nominal", "Chapter pair at 750 rev/min", 4 * MM, 18, 45, 20.0, 1.0, 1.0, 750.0),
        ("G03-F2", "nominal", "Solved-problem pair", 6 * MM, 21, 56, 20.0, 1.0, 1.0, 480.0),
        ("G03-F3", "nominal", "Practice pair with stub teeth (addendum 0.8 module)", 3 * MM, 16, 40, 20.0, 0.8, 0.8, 1200.0),
        ("G03-F4", "nominal", "Practice pair at 25 degrees", 5 * MM, 20, 32, 25.0, 1.0, 1.0, 600.0),
    ]
    for fid, kind, purpose, m, z1, z2, phi_deg, k1, k2, n1 in cases:
        phi, w1 = phi_deg * DEG, n1 * RPM
        a_ = g03_closed(m, z1, z2, phi, k1, k2, w1)
        b_ = g03_trace(m, z1, z2, phi, k1, k2, w1)
        L = m * (z1 + z2) / 2
        for key in ("pathOfApproach_m", "pathOfRecess_m", "pathOfContact_m", "arcOfContact_m"):
            agree("contact", f"{fid} {key}", a_[key], b_[key], L)
        agree("contact", fid + " contact ratio", a_["contactRatio"], b_["contactRatio"])
        agree("contact", fid + " angle of action", a_["angleOfActionPinion_rad"], b_["angleOfActionPinion_rad"])
        vs = abs(w1) * m * z1 / 2
        agree("contact", fid + " sliding first", a_["slidingSpeedAtFirstContact_m_s"], b_["slidingSpeedAtFirstContact_m_s"], vs)
        agree("contact", fid + " sliding last", a_["slidingSpeedAtLastContact_m_s"], b_["slidingSpeedAtLastContact_m_s"], vs)
        agree("contact", fid + " no separation along the normal", b_["normalSeparationSpeed"], 0.0, vs)
        agree("contact", fid + " no sliding at the pitch point", b_["slidingSpeedAtPitchPoint_m_s"], 0.0, vs)
        avg, two, least, most = average_pairs(b_["pathOfApproach_m"], b_["pathOfRecess_m"], a_["basePitch_m"])
        agree("count", fid + " average pairs in contact", avg, a_["contactRatio"])
        agree("count", fid + " share of cycle with two pairs", two, a_["contactRatio"] - 1.0, 1.0)
        ok = a_["pathOfApproach_m"] <= a_["approachLimit_m"] and a_["pathOfRecess_m"] <= a_["recessLimit_m"]
        if not ok:
            raise Mismatch(fid + " was meant to be free of interference")
        a_["shareOfCycleWithTwoPairs"] = a_["contactRatio"] - 1.0
        a_["continuity"] = continuity(a_["contactRatio"])
        emit(f"[{fid}] m={mm(m):g} mm z1={z1} z2={z2} phi={phi_deg:g} deg addendum={k1:g}/{k2:g} module n1={n1:g} rev/min")
        emit(f"    approach={mm(a_['pathOfApproach_m']):.4f} (limit {mm(a_['approachLimit_m']):.4f})"
             f"  recess={mm(a_['pathOfRecess_m']):.4f} (limit {mm(a_['recessLimit_m']):.4f})"
             f"  path={mm(a_['pathOfContact_m']):.4f} mm  arc={mm(a_['arcOfContact_m']):.4f} mm")
        emit(f"    base pitch={mm(a_['basePitch_m']):.4f} mm  contact ratio={a_['contactRatio']:.5f}"
             f"  pinion angle of action={deg(a_['angleOfActionPinion_rad']):.4f} deg")
        emit(f"    traced: path={mm(b_['pathOfContact_m']):.4f} mm  ratio={b_['contactRatio']:.5f};"
             f" sampled average pairs={avg:.4f}, pairs in contact {least} to {most},"
             f" two pairs for {100*two:.2f} % of the cycle")
        emit(f"    sliding speed: first contact {a_['slidingSpeedAtFirstContact_m_s']:.4f} m/s,"
             f" pitch point 0, last contact {a_['slidingSpeedAtLastContact_m_s']:.4f} m/s"
             f"  (n2={rpm(a_['omega2_rad_s']):+.3f} rev/min)")
        fixture(fid, "G03", kind, purpose,
                {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": phi,
                 "addendumCoefficient1": k1, "addendumCoefficient2": k2, "omega1_rad_s": w1},
                "valid", a_, classification=a_["continuity"],
                methods=["A: path-of-contact closed forms",
                         "B: numerically solved contact of two involute flanks traced from the wheel's "
                         "tip circle to the pinion's tip circle",
                         "C: sampled count of tooth pairs in contact over one mesh cycle"],
                tolerance=TOL["contact"])

    # sliding along the path for the chapter pair (table for the Experiment)
    m, z1, z2, phi, w1 = 4 * MM, 18, 45, 20 * DEG, 750 * RPM
    a_ = g03_closed(m, z1, z2, phi, 1.0, 1.0, w1)
    emit("[G03 table] chapter pair: sliding speed along the path (s measured from the pitch point, + in recess)")
    r1, r2 = m * z1 / 2, m * z2 / 2
    w2 = -z1 / z2 * w1
    for frac in (-1.0, -0.5, 0.0, 0.5, 1.0):
        s = frac * (a_["pathOfApproach_m"] if frac < 0 else a_["pathOfRecess_m"])
        emit(f"    s={mm(s):+8.4f} mm  sliding speed={(w1 - w2) * abs(s):.4f} m/s")

    emit("[G03 table] chapter pair: contact ratio against pressure angle and addendum")
    for phi_deg in (14.5, 20.0, 25.0):
        row = []
        for k in (1.0, 0.8):
            c = g03_closed(m, z1, z2, phi_deg * DEG, k, k, w1)
            free = c["pathOfApproach_m"] <= c["approachLimit_m"]
            row.append(f"addendum {k:g} m: {c['contactRatio']:.4f}" + ("" if free else " (interference: formula not valid)"))
        emit(f"    phi={phi_deg:g} deg  " + "   ".join(row))

    # limiting case: contact ratio exactly one
    k_star = bisect(lambda k: g03_closed(m, z1, z2, phi, k, k, w1)["contactRatio"] - 1.0, 0.1, 1.0, 200)
    a_ = g03_closed(m, z1, z2, phi, k_star, k_star, w1)
    b_ = g03_trace(m, z1, z2, phi, k_star, k_star, w1)
    agree("contact", "G03-L1 contact ratio one (closed)", a_["contactRatio"], 1.0)
    agree("contact", "G03-L1 contact ratio one (traced)", b_["contactRatio"], 1.0)
    avg, two, least, most = average_pairs(b_["pathOfApproach_m"], b_["pathOfRecess_m"], a_["basePitch_m"])
    agree("count", "G03-L1 average pairs", avg, 1.0)
    a_["continuity"] = continuity(a_["contactRatio"])
    emit(f"[G03-L1] chapter pair with both addenda cut to {k_star:.6f} module ({mm(k_star*m):.4f} mm):"
         f" path={mm(a_['pathOfContact_m']):.5f} mm = base pitch {mm(a_['basePitch_m']):.5f} mm,"
         f" contact ratio={a_['contactRatio']:.9f}  classification {a_['continuity']}")
    fixture("G03-L1", "G03", "limit", "Contact ratio of exactly one: one pair leaves as the next arrives",
            {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": phi,
             "addendumCoefficient1": k_star, "addendumCoefficient2": k_star, "omega1_rad_s": w1},
            "valid", a_, classification="limit", diagnostics=["contact-ratio-at-limit"],
            methods=["A: closed form with the addendum found by bisection",
                     "B: traced contact of the same pair", "C: sampled count"], tolerance=TOL["contact"])
    # below one
    k_low = 0.5
    a_ = g03_closed(m, z1, z2, phi, k_low, k_low, w1)
    b_ = g03_trace(m, z1, z2, phi, k_low, k_low, w1)
    agree("contact", "G03-L2 contact ratio", a_["contactRatio"], b_["contactRatio"])
    a_["continuity"] = continuity(a_["contactRatio"])
    emit(f"[G03-L2] chapter pair with both addenda cut to {k_low:g} module: contact ratio={a_['contactRatio']:.5f}"
         f"  classification {a_['continuity']} (for {100*(1-a_['contactRatio']):.2f} % of each pitch no pair is in contact)")
    fixture("G03-L2", "G03", "limit", "Contact ratio below one: the geometry is computed and the drive is flagged",
            {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": phi,
             "addendumCoefficient1": k_low, "addendumCoefficient2": k_low, "omega1_rad_s": w1},
            "valid", a_, classification="discontinuous", diagnostics=["contact-ratio-below-one"],
            methods=["A: closed form", "B: traced contact"], tolerance=TOL["contact"])
    # interference present: the formula is outside its domain
    z1i, z2i = 12, 30
    a_ = g03_closed(m, z1i, z2i, phi, 1.0, 1.0, w1)
    over = a_["pathOfApproach_m"] - a_["approachLimit_m"]
    agree("exact", "G03-L3 approach beyond limit", over > 0, True)
    emit(f"[G03-L3] z1=12 z2=30 m=4 mm full depth: formula approach {mm(a_['pathOfApproach_m']):.4f} mm exceeds the"
         f" limit {mm(a_['approachLimit_m']):.4f} mm by {mm(over):.4f} mm: event-limited ['interference-on-approach'];"
         f" path of approach, path, arc and contact ratio are 'unsupported'")
    fixture("G03-L3", "G03", "limit", "A pair with interference: the involute path ends at the interference point",
            {"module_m": m, "z1": z1i, "z2": z2i, "pressureAngle_rad": phi,
             "addendumCoefficient1": 1.0, "addendumCoefficient2": 1.0, "omega1_rad_s": w1},
            "event-limited",
            {"approachLimit_m": a_["approachLimit_m"], "recessLimit_m": a_["recessLimit_m"],
             "pathOfRecess_m": a_["pathOfRecess_m"], "formulaApproachBeyondLimit_m": over,
             "basePitch_m": a_["basePitch_m"]},
            classification="interference", diagnostics=["interference-on-approach"],
            methods=["A: closed-form approach compared with r1 sin(phi)",
                     "B: G04-L2 finds the same pair interfering by the foot-of-perpendicular geometry"])
    emit("Invalid inputs:")
    for fid, purpose, k in (("G03-I1", "Zero addendum", 0.0), ("G03-I2", "Negative addendum", -0.5)):
        emit(f"[{fid}] addendum coefficient {k:g}: invalid-input ['addendum-not-positive']")
        fixture(fid, "G03", "invalid", purpose,
                {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": phi,
                 "addendumCoefficient1": k, "addendumCoefficient2": 1.0, "omega1_rad_s": w1},
                "invalid-input", {}, diagnostics=["addendum-not-positive"],
                methods=["validation rule of plan section 4.5"])
    emit("[G03-I3] pressure angle 0 deg: invalid-input ['pressure-angle-out-of-range'] (model domain 10 to 30 deg)")
    fixture("G03-I3", "G03", "invalid", "Pressure angle outside the model domain",
            {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": 0.0,
             "addendumCoefficient1": 1.0, "addendumCoefficient2": 1.0, "omega1_rad_s": w1},
            "invalid-input", {}, diagnostics=["pressure-angle-out-of-range"],
            methods=["validation rule of plan section 4.5"])
    # starter hand-check
    agree("closed", "G03-F0", 12.0 / 8.0, 1.5)
    emit("[G03-F0] starter hand-check: path 12 mm over base pitch 8 mm = 1.5; sliding is zero at the pitch point")
    fixture("G03-F0", "G03", "starter-check", "Starter hand-check of the G03 starter specification",
            {"pathOfContact_m": 12 * MM, "basePitch_m": 8 * MM}, "valid",
            {"contactRatio": 1.5, "slidingSpeedAtPitchPoint_m_s": 0.0},
            classification="continuous", methods=["A: quotient"], tolerance=TOL["closed"])


# ----------------------------------------------------------------------------------------------
# G04  interference and minimum teeth
def zmin_closed(g, phi, k):
    """Smallest pinion tooth count (real number) for which the tip of a wheel with g times as many
    teeth and addendum k modules just clears the pinion's interference point."""
    return 2 * k / (math.sqrt(g * g + (1 + 2 * g) * math.sin(phi) ** 2) - g)


def zmin_rack(phi, k):
    return 2 * k / math.sin(phi) ** 2


def interference_geometry(z1, z2, phi, k1, k2):
    """Unit module. Returns how far each tip circle reaches past the other gear's interference
    point (positive means interference), from coordinates and feet of perpendiculars only."""
    r1, r2 = z1 / 2, z2 / 2
    o1, o2, p = (0.0, 0.0), (r1 + r2, 0.0), (r1, 0.0)
    u = (math.sin(phi), math.cos(phi))
    n1 = add(p, mul(dot(sub(o1, p), u), u))            # foot of the perpendicular from O1
    n2 = add(p, mul(dot(sub(o2, p), u), u))            # foot of the perpendicular from O2
    wheel_tip_excess = (r2 + k2) - norm(sub(n1, o2))
    pinion_tip_excess = (r1 + k1) - norm(sub(n2, o1))
    return wheel_tip_excess, pinion_tip_excess


def interferes(z1, z2, phi, k1, k2, eps=1e-12):
    e2, e1 = interference_geometry(z1, z2, phi, k1, k2)
    return e2 > eps or e1 > eps


def rack_interferes(z, phi, k, eps=1e-12):
    r = z / 2
    p = (r, 0.0)
    u = (math.sin(phi), math.cos(phi))
    n1 = add(p, mul(dot(sub((0.0, 0.0), p), u), u))
    rack_tip_x = r - k                                  # the rack's tip line, parallel to its pitch line
    return n1[0] - rack_tip_x > eps


def g04_block():
    head("G04  Interference and minimum teeth")
    emit("Smallest pinion tooth count that avoids interference, equal addenda on pinion and wheel.")
    emit("  threshold = closed form (a real number);  ceil = smallest integer above it;")
    emit("  search = first pinion found by testing the geometry tooth count by tooth count;")
    emit("  pair = smallest pair of whole tooth counts with exactly that ratio.")
    table = {}
    ratios = [Fraction(1), Fraction(3, 2), Fraction(2), Fraction(5, 2), Fraction(3), Fraction(4), Fraction(5), Fraction(10)]
    for phi_deg, k in ((14.5, 1.0), (20.0, 1.0), (25.0, 1.0), (20.0, 0.8)):
        phi = phi_deg * DEG
        emit(f"  phi={phi_deg:g} deg, addendum {k:g} module")
        for g in ratios:
            thr = zmin_closed(float(g), phi, k)
            ceil_a = math.ceil(thr - 1e-12)
            search = next(z for z in range(3, 400) if not interferes(z, float(g) * z, phi, k, k))
            agree("exact", f"G04 zmin phi={phi_deg} g={g} k={k}", ceil_a, search)
            pair = next((z, int(g * z)) for z in range(3, 400)
                        if (g * z).denominator == 1 and not interferes(z, int(g * z), phi, k, k))
            first_from_formula = next(z for z in range(ceil_a, 400) if (g * z).denominator == 1)
            agree("exact", f"G04 integer pair phi={phi_deg} g={g} k={k}", pair[0], first_from_formula)
            table[(phi_deg, k, str(g))] = (thr, ceil_a, pair)
            emit(f"    ratio {str(g):>4}: threshold {thr:8.4f}  ceil {ceil_a:3d}  search {search:3d}  pair {pair[0]}/{pair[1]}")
            fixture(f"G04-T-{phi_deg:g}-{k:g}-{g.numerator}_{g.denominator}", "G04", "nominal",
                    "Minimum pinion teeth to avoid interference, equal addenda",
                    {"pressureAngle_rad": phi, "addendumCoefficient": k, "gearRatio": float(g)},
                    "valid", {"thresholdTeeth": thr, "minimumPinionTeeth": ceil_a,
                              "smallestWholePair": [pair[0], pair[1]]},
                    methods=["A: closed form 2k / (sqrt(G^2 + (1 + 2G) sin^2 phi) - G)",
                             "B: direct search over pinion tooth counts with the interference point "
                             "found as the foot of a perpendicular"], tolerance=0.0)
        thr = zmin_rack(phi, k)
        ceil_a = math.ceil(thr - 1e-12)
        search = next(z for z in range(3, 400) if not rack_interferes(z, phi, k))
        agree("exact", f"G04 rack phi={phi_deg} k={k}", ceil_a, search)
        # the pair formula must tend to the rack formula
        agree("fd", f"G04 rack limit of pair formula phi={phi_deg}", zmin_closed(1e7, phi, k), thr)
        emit(f"    rack     : threshold {thr:8.4f}  ceil {ceil_a:3d}  search {search:3d}")
        fixture(f"G04-R-{phi_deg:g}-{k:g}", "G04", "nominal" if not (phi_deg == 20.0 and k == 1.0) else "starter-check",
                "Minimum pinion teeth against a rack" + (" (also the G04 starter hand-check)" if phi_deg == 20.0 and k == 1.0 else ""),
                {"pressureAngle_rad": phi, "addendumCoefficient": k, "mate": "rack"},
                "valid", {"thresholdTeeth": thr, "minimumPinionTeeth": ceil_a},
                methods=["A: closed form 2k / sin^2 phi", "B: direct search with the rack tip line against the interference point",
                         "C: the pair formula at a ratio of ten million"], tolerance=0.0)

    # one pair in detail: largest addendum without interference
    m, z1, z2, phi = 4 * MM, 14, 35, 20 * DEG
    r1, r2 = m * z1 / 2, m * z2 / 2
    a = r1 + r2
    ra2_max = math.sqrt((r2 * math.cos(phi)) ** 2 + (a * math.sin(phi)) ** 2)
    ra1_max = math.sqrt((r1 * math.cos(phi)) ** 2 + (a * math.sin(phi)) ** 2)
    k2_max, k1_max = (ra2_max - r2) / m, (ra1_max - r1) / m
    # method B: bisection on the geometric excess
    k2_b = bisect(lambda k: interference_geometry(z1, z2, phi, 1.0, k)[0], 0.1, 3.0, 200)
    k1_b = bisect(lambda k: interference_geometry(z1, z2, phi, k, 1.0)[1], 0.1, 6.0, 200)
    agree("closed", "G04-L1 wheel addendum limit", k2_max, k2_b)
    agree("closed", "G04-L1 pinion addendum limit", k1_max, k1_b)
    w1 = 900 * RPM
    lim = g03_closed(m, z1, z2, phi, k1_max, k2_max, w1)
    eps_max_b = (z1 + z2) * math.tan(phi) / (2 * math.pi)
    agree("closed", "G04-L1 contact ratio with both addenda at the limit", lim["contactRatio"], eps_max_b)
    agree("closed", "G04-L1 approach at its limit", lim["pathOfApproach_m"], lim["approachLimit_m"], a)
    emit(f"[G04-L1] z1={z1} z2={z2} m=4 mm phi=20 deg: largest wheel addendum {mm(k2_max*m):.4f} mm ({k2_max:.5f} module),"
         f" largest pinion addendum {mm(k1_max*m):.4f} mm ({k1_max:.5f} module)")
    emit(f"    with the wheel addendum at its limit the tip passes exactly through the pinion's interference point:"
         f" classification limit")
    emit(f"    with both at their limits: path = a sin(phi) = {mm(lim['pathOfContact_m']):.4f} mm,"
         f" contact ratio {lim['contactRatio']:.5f} = (z1+z2) tan(phi) / 2 pi")
    fixture("G04-L1", "G04", "limit", "Interference just reached: the wheel tip passes through the interference point",
            {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": phi,
             "addendumCoefficient1": 1.0, "addendumCoefficient2": k2_max},
            "valid", {"maximumWheelAddendum_m": k2_max * m, "maximumPinionAddendum_m": k1_max * m,
                      "maximumWheelTipRadius_m": ra2_max, "maximumPinionTipRadius_m": ra1_max,
                      "wheelTipExcess_m": 0.0,
                      "contactRatioWithBothAddendaAtLimit": lim["contactRatio"]},
            classification="limit", diagnostics=["interference-at-limit"],
            methods=["A: ra2max = sqrt(rb2^2 + a^2 sin^2 phi)", "B: bisection on the foot-of-perpendicular geometry"],
            tolerance=TOL["closed"])
    for fid, kz1, kz2, purpose in (("G04-L2", 12, 30, "Full-depth pair with interference (the pair of G03-L3)"),
                                   ("G04-L3", 14, 35, "Full-depth pair with interference"),
                                   ("G04-L4", 16, 40, "The smallest whole pair of ratio 5:2 without interference"),
                                   ("G04-L5", 18, 45, "Chapter pair: no interference")):
        e2, e1 = interference_geometry(kz1, kz2, phi, 1.0, 1.0)
        formula = g03_closed(m, kz1, kz2, phi, 1.0, 1.0, w1)
        by_formula = formula["pathOfApproach_m"] > formula["approachLimit_m"] + 1e-15
        agree("exact", fid + " geometry against path formula", e2 > 1e-12, by_formula)
        cls = "interference" if e2 > 1e-12 else "clear"
        emit(f"[{fid}] z1={kz1} z2={kz2} m=4 mm full depth: wheel tip passes the interference point by {mm(e2*m):+.4f} mm,"
             f" pinion tip by {mm(e1*m):+.4f} mm: classification {cls}")
        fixture(fid, "G04", "limit" if cls == "interference" else "nominal", purpose,
                {"module_m": m, "z1": kz1, "z2": kz2, "pressureAngle_rad": phi,
                 "addendumCoefficient1": 1.0, "addendumCoefficient2": 1.0},
                "valid", {"wheelTipExcess_m": e2 * m, "pinionTipExcess_m": e1 * m},
                classification=cls, diagnostics=["wheel-tip-interference"] if cls == "interference" else [],
                methods=["A: G03 path of approach against r1 sin(phi)",
                         "B: tip radius against the distance from the wheel centre to the foot of the perpendicular"],
                tolerance=0.0)
    emit("Invalid inputs:")
    emit("[G04-I1] ratio 2.5 with a pinion of 15 teeth needs a wheel of 37.5 teeth: invalid-input ['z2-not-integer']")
    fixture("G04-I1", "G04", "invalid", "A ratio and pinion that give a wheel with a fractional tooth count",
            {"z1": 15, "z2": 37.5, "pressureAngle_rad": phi, "addendumCoefficient1": 1.0, "addendumCoefficient2": 1.0},
            "invalid-input", {}, diagnostics=["z2-not-integer"], methods=["validation rule of plan section 4.5"])
    emit("[G04-I2] pressure angle 45 deg: invalid-input ['pressure-angle-out-of-range'] (model domain 10 to 30 deg)")
    fixture("G04-I2", "G04", "invalid", "Pressure angle outside the model domain",
            {"z1": 18, "z2": 45, "pressureAngle_rad": 45 * DEG, "addendumCoefficient1": 1.0, "addendumCoefficient2": 1.0},
            "invalid-input", {}, diagnostics=["pressure-angle-out-of-range"], methods=["validation rule of plan section 4.5"])


# ----------------------------------------------------------------------------------------------
# G05  simple, compound and reverted trains
def train_exact(stages, n_in):
    """Method A: product of signed tooth ratios in exact arithmetic.
    stages = list of (z_driver, z_driven, mesh)."""
    e = Fraction(1)
    for zd, zn, mesh in stages:
        e *= Fraction(-zd if mesh == "external" else zd, zn)
    return e, e * Fraction(n_in)


def train_kinematic(stages, modules, w_in):
    """Method B: shaft by shaft, equal pitch-point velocity at each mesh, from radii."""
    w = w_in
    for (zd, zn, mesh), m in zip(stages, modules):
        rd, rn = m * zd / 2, m * zn / 2
        v = w * rd                                      # tangential velocity of the pitch point
        w = -v / rn if mesh == "external" else v / rn
    return w


def g05_block():
    head("G05  Simple, compound and reverted trains")
    cases = [
        ("G05-F0", "starter-check", "Starter hand-check: 20 to 40, then 15 to 45",
         [(20, 40, "external"), (15, 45, "external")], [2, 2], 600),
        ("G05-F1", "nominal", "Simple train, one idler: 20, 35, 50 in line",
         [(20, 35, "external"), (35, 50, "external")], [3, 3], 900),
        ("G05-F2", "property", "The same train with a second idler of 28 teeth",
         [(20, 35, "external"), (35, 28, "external"), (28, 50, "external")], [3, 3, 3], 900),
        ("G05-F3", "nominal", "Compound train: 18 to 54, then 20 to 70",
         [(18, 54, "external"), (20, 70, "external")], [3, 4], 1260),
        ("G05-F4", "nominal", "Reverted train, one module: 30 to 75, then 21 to 84",
         [(30, 75, "external"), (21, 84, "external")], [2.5, 2.5], 1500),
        ("G05-F5", "nominal", "Reverted train, two modules: 21 to 63 at 4 mm, then 14 to 42 at 6 mm",
         [(21, 63, "external"), (14, 42, "external")], [4, 6], 1350),
        ("G05-F6", "nominal", "Compound train whose last mesh is internal: 20 to 50, then 16 into a ring of 80",
         [(20, 50, "external"), (16, 80, "internal")], [3, 3], 1000),
        ("G05-F7", "zero", "Compound train of G05-F3 at rest", [(18, 54, "external"), (20, 70, "external")], [3, 4], 0),
    ]
    for fid, kind, purpose, stages, modules_mm, n_in in cases:
        modules = [x * MM for x in modules_mm]
        e, n_out = train_exact(stages, n_in)
        w_out = train_kinematic(stages, modules, n_in * RPM)
        agree("closed", fid + " output speed", float(n_out) * RPM, w_out, max(abs(n_in) * RPM, 1.0))
        centres = [m * (zd + zn) / 2 if mesh == "external" else m * (zn - zd) / 2
                   for (zd, zn, mesh), m in zip(stages, modules)]
        emit(f"[{fid}] {purpose}; input {n_in:+d} rev/min")
        shafts = [Fraction(n_in)]
        for zd, zn, mesh in stages:
            shafts.append(shafts[-1] * Fraction(-zd if mesh == "external" else zd, zn))
        emit("    shaft speeds in order (rev/min): " + ", ".join(f"{float(v):+.4f}" for v in shafts))
        emit(f"    train value e = omega_out/omega_in = {e} = {float(e):+.6f}   output {float(n_out):+.4f} rev/min"
             f"   centre distances (mm): {', '.join(f'{mm(c):.3f}' for c in centres)}")
        out = {"trainValue": float(e), "omegaOut_rad_s": float(n_out) * RPM,
               "centreDistances_m": centres}
        cls = None
        if fid in ("G05-F4", "G05-F5"):
            # reverted: centre distances from radii against the tooth-sum condition
            (za, zb, _), (zc, zd_, _) = stages
            by_sum = Fraction(str(modules_mm[0])) * (za + zb) == Fraction(str(modules_mm[1])) * (zc + zd_)
            by_radius = abs(centres[0] - centres[1]) <= 1e-12 * centres[0]
            agree("exact", fid + " coaxial by tooth sums and by radii", by_sum, by_radius)
            agree("exact", fid + " is coaxial", by_sum, True)
            cls = "reverted-coaxial"
            emit(f"    reverted check: m1(z1+z2) = {modules_mm[0]*(za+zb):g} mm, m2(z3+z4) = {modules_mm[1]*(zc+zd_):g} mm:"
                 f" equal, so input and output shafts are in line")
        fixture(fid, "G05", kind, purpose,
                {"stages": [{"zDriver": zd, "zDriven": zn, "mesh": mesh, "module_m": m}
                            for (zd, zn, mesh), m in zip(stages, modules)],
                 "omegaIn_rad_s": n_in * RPM},
                "valid", out, classification=cls,
                methods=["A: product of signed tooth ratios in exact rational arithmetic",
                         "B: shaft by shaft from pitch radii and equal pitch-point velocity"]
                + (["C: reverted condition by tooth sums against centre distances from radii"] if cls else []),
                tolerance=TOL["closed"])

    # reverted train that cannot be assembled
    c1, c2 = 3 * MM * 80 / 2, 3 * MM * 90 / 2
    agree("exact", "G05-L1 sums differ", (20 + 60) != (18 + 72), abs(c1 - c2) > 1e-12)
    emit(f"[G05-L1] reverted, one module 3 mm: 20 to 60, then 18 to 72: tooth sums 80 and 90,"
         f" centre distances {mm(c1):.1f} and {mm(c2):.1f} mm: infeasible ['centre-distance-mismatch']")
    fixture("G05-L1", "G05", "limit", "A reverted train whose two stages have different centre distances",
            {"stages": [{"zDriver": 20, "zDriven": 60, "mesh": "external", "module_m": 3 * MM},
                        {"zDriver": 18, "zDriven": 72, "mesh": "external", "module_m": 3 * MM}],
             "reverted": True},
            "infeasible", {"centreDistances_m": [c1, c2]}, diagnostics=["centre-distance-mismatch"],
            methods=["A: tooth sums", "B: centre distances from radii"], tolerance=0.0)

    # three gears meshing in a closed triangle: locked
    za, zb, zc = 20, 30, 40
    loop = Fraction(-za, zb) * Fraction(-zb, zc) * Fraction(-zc, za)
    agree("exact", "G05-L2 loop product", loop, Fraction(-1))
    emit(f"[G05-L2] three external gears 20, 30, 40 each meshing with the other two: going round the loop"
         f" multiplies the speed by {loop}, so only zero speed fits: infeasible ['locked-loop']")
    fixture("G05-L2", "G05", "limit", "Three external gears in a closed triangle cannot turn",
            {"gears": [20, 30, 40], "meshes": [[0, 1], [1, 2], [2, 0]]},
            "infeasible", {"loopProduct": float(loop)}, diagnostics=["locked-loop"],
            methods=["A: product of the three signed ratios must be +1 for motion"], tolerance=0.0)

    # design search: reverted, one module
    def search_by_sum(target, lo, hi):
        sols = set()
        for z1 in range(lo, hi + 1):
            for z2 in range(lo, hi + 1):
                for z3 in range(lo, hi + 1):
                    z4 = z1 + z2 - z3
                    if lo <= z4 <= hi and Fraction(z1 * z3, z2 * z4) == target:
                        sols.add((z1, z2, z3, z4))
        return sols

    def search_by_ratio(target, lo, hi):
        sols = set()
        for z1 in range(lo, hi + 1):
            for z2 in range(lo, hi + 1):
                for z3 in range(lo, hi + 1):
                    z4 = Fraction(z1 * z3, z2) / target
                    if z4.denominator == 1 and lo <= z4 <= hi and z1 + z2 == z3 + z4:
                        sols.add((z1, z2, z3, int(z4)))
        return sols

    for fid, target, lo, hi in (("G05-D1", Fraction(1, 10), 18, 90), ("G05-D2", Fraction(1, 12), 18, 100)):
        s_a, s_b = search_by_sum(target, lo, hi), search_by_ratio(target, lo, hi)
        agree("exact", fid + " two searches", s_a, s_b)
        ordered = sorted(s_a, key=lambda s: (s[0] + s[1], s))
        best = ordered[0]
        emit(f"[{fid}] design: reverted train, one module, train value {target}, every gear {lo} to {hi} teeth:"
             f" {len(s_a)} solutions; smallest tooth sum {best[0]+best[1]}: {best}")
        emit(f"    all solutions in order of tooth sum: {ordered}")
        fixture(fid, "G05", "design", "Reverted train for a target ratio within tooth limits",
                {"targetTrainValue": float(target), "minimumTeeth": lo, "maximumTeeth": hi, "reverted": True},
                "valid", {"numberOfSolutions": len(s_a), "smallestToothSumSolution": list(best),
                          "solutions": [list(s) for s in ordered]},
                methods=["A: enumerate z1, z2, z3; take z4 from the tooth sum; test the ratio exactly",
                         "B: enumerate z1, z2, z3; take z4 from the ratio; test the tooth sum"], tolerance=0.0)

    # design search that has no answer: two-stage compound, 12 to 60 teeth, train value 1/31
    target, lo, hi = Fraction(1, 31), 12, 60
    brute = [(z1, z2, z3, z4) for z1 in range(lo, hi + 1) for z2 in range(lo, hi + 1)
             for z3 in range(lo, hi + 1) for z4 in (Fraction(z1 * z3, z2) / target,)
             if z4.denominator == 1 and lo <= z4 <= hi]
    # method B: z2 z4 = 31 z1 z3 and 31 is prime, so one driven gear is a multiple of 31; the only
    # multiple in range is 31 itself, and then the other driven gear must have z1 z3 teeth
    multiples = [z for z in range(lo, hi + 1) if z % 31 == 0]
    least_product = lo * lo
    agree("exact", "G05-D3 empty search", brute, [])
    agree("exact", "G05-D3 only 31 is a multiple of 31 in range", multiples, [31])
    agree("exact", "G05-D3 other driven gear too large", least_product > hi, True)
    emit(f"[G05-D3] design: two-stage compound, train value 1/31, every gear {lo} to {hi} teeth: {len(brute)} solutions:"
         f" infeasible ['no-integer-solution']")
    emit(f"    reason: one driven gear must have 31 teeth, then the other must have z1 z3 teeth, at least {least_product}, above {hi}")
    fixture("G05-D3", "G05", "limit", "A target ratio that no tooth counts in the allowed range can give",
            {"targetTrainValue": float(target), "minimumTeeth": lo, "maximumTeeth": hi, "stages": 2, "reverted": False},
            "infeasible", {"numberOfSolutions": 0}, diagnostics=["no-integer-solution"],
            methods=["A: exhaustive search", "B: 31 is prime, so the second driven gear would need at least 144 teeth"],
            tolerance=0.0)
    emit("Invalid inputs:")
    emit("[G05-I1] a stage with 20.5 driver teeth: invalid-input ['teeth-not-integer']")
    fixture("G05-I1", "G05", "invalid", "Non-integer tooth count in a stage",
            {"stages": [{"zDriver": 20.5, "zDriven": 40, "mesh": "external", "module_m": 2 * MM}], "omegaIn_rad_s": 600 * RPM},
            "invalid-input", {}, diagnostics=["teeth-not-integer"], methods=["validation rule of plan section 4.5"])
    emit("[G05-I2] a stage with zero driven teeth: invalid-input ['teeth-out-of-range']")
    fixture("G05-I2", "G05", "invalid", "Zero tooth count in a stage",
            {"stages": [{"zDriver": 20, "zDriven": 0, "mesh": "external", "module_m": 2 * MM}], "omegaIn_rad_s": 600 * RPM},
            "invalid-input", {}, diagnostics=["teeth-out-of-range"], methods=["validation rule of plan section 4.5"])
    emit("[G05-I3] a train with no stage: invalid-input ['no-stage']")
    fixture("G05-I3", "G05", "invalid", "Empty train", {"stages": [], "omegaIn_rad_s": 600 * RPM},
            "invalid-input", {}, diagnostics=["no-stage"], methods=["validation rule of plan section 4.5"])


# ----------------------------------------------------------------------------------------------
# G06  epicyclic trains
def epi_tabular(base, constraints):
    """Method A, the tabular method in exact arithmetic.
    base: member -> turns when the arm is held and the first gear is given +1 turn (row 1).
    Row 2 multiplies row 1 by x; row 3 adds y to every member. constraints: list of
    ('speed', member, value) or ('lock', member, member). Returns member -> speed, or a status."""
    rows = []
    for c in constraints:
        if c[0] == "speed":
            rows.append((base[c[1]], Fraction(1), Fraction(c[2])))
        else:
            rows.append((base[c[1]] - base[c[2]], Fraction(0), Fraction(0)))
    if len(rows) < 2:
        return "underdetermined", None
    (a1, b1, c1), (a2, b2, c2) = rows[0], rows[1]
    det = a1 * b2 - a2 * b1
    if det == 0:
        return "underdetermined", None
    x = (c1 * b2 - c2 * b1) / det
    y = (a1 * c2 - a2 * c1) / det
    speeds = {k: x * v + y for k, v in base.items()}
    for a3, b3, c3 in rows[2:]:
        if a3 * x + b3 * y != c3:
            return "invalid-input", None
    return "valid", (x, y, speeds)


def epi_willis_simple(zs, zp, zr, known):
    """Method B: the relative-velocity (Willis) equation, floating point.
    zs ws + zr wr = (zs + zr) wc, and wp = wc - (zs/zp)(ws - wc)."""
    ws, wr, wc = known.get("s"), known.get("r"), known.get("c")
    if wc is None:
        wc = (zs * ws + zr * wr) / (zs + zr)
    elif ws is None:
        ws = ((zs + zr) * wc - zr * wr) / zs
    else:
        wr = ((zs + zr) * wc - zs * ws) / zr
    wp = wc - zs / zp * (ws - wc)
    return {"s": ws, "r": wr, "c": wc, "p": wp}


def epi_velocity_simple(zs, zp, zr, m, known):
    """Method C: velocities of three points of the planet on one radial line.
    Sun mesh point at radius rs, planet centre at rs + rp, ring mesh point at rr."""
    rs, rp, rr = m * zs / 2, m * zp / 2, m * zr / 2
    ws, wr, wc = known.get("s"), known.get("r"), known.get("c")
    if wc is None:
        v_centre = (ws * rs + wr * rr) / 2              # the centre is midway between the two mesh points
        wc = v_centre / (rs + rp)
    elif ws is None:
        ws = (2 * wc * (rs + rp) - wr * rr) / rs
    else:
        wr = (2 * wc * (rs + rp) - ws * rs) / rr
    wp = (wr * rr - ws * rs) / (2 * rp)
    return {"s": ws, "r": wr, "c": wc, "p": wp}


def g06_geometry_status(zs, zp, zr):
    for z in (zs, zp, zr):
        if not (isinstance(z, (int, float)) and math.isfinite(z)) or not is_int(z):
            return "invalid-input", ["teeth-not-integer"]
        if z < Z_MIN_MODEL:
            return "invalid-input", ["teeth-out-of-range"]
    if zr != zs + 2 * zp:
        return "infeasible", ["ring-teeth-mismatch"]
    return "valid", []


def g06_block():
    head("G06  Epicyclic trains")
    zs, zp, zr, m = 24, 18, 60, 2.5 * MM
    st, codes = g06_geometry_status(zs, zp, zr)
    emit(f"Simple train of the chapter: sun {zs}, planet {zp}, ring {zr} teeth, module 2.5 mm; ring = sun + 2 planet: {st}")
    base = {"c": Fraction(0), "s": Fraction(1), "p": Fraction(-zs, zp), "r": Fraction(-zs, zr)}
    emit(f"  row 1 of the table (arm held, sun +1 turn): arm 0, sun +1, planet {base['p']}, ring {base['r']}")
    names = {"s": "sun", "r": "ring", "c": "arm", "p": "planet"}
    cases = [
        ("G06-F1", "nominal", "Ring held, sun driven", [("speed", "r", 0), ("speed", "s", 350)], "planetary"),
        ("G06-F2", "nominal", "Sun held, arm driven", [("speed", "s", 0), ("speed", "c", 100)], "planetary"),
        ("G06-F3", "property", "Arm held: an ordinary train with the planet as an idler", [("speed", "c", 0), ("speed", "s", 350)], "arm-held"),
        ("G06-F4", "nominal", "Two inputs: sun and ring both driven", [("speed", "s", 350), ("speed", "r", -70)], "two-inputs"),
        ("G06-F5", "limit", "Locked train: sun and ring coupled together, arm driven", [("lock", "s", "r"), ("speed", "c", 120)], "locked"),
        ("G06-F6", "zero", "Sun and ring driven so that the arm stands still", [("speed", "s", 350), ("speed", "r", -140)], "two-inputs"),
        ("G06-F7", "zero", "Everything at rest: ring held and sun held", [("speed", "r", 0), ("speed", "s", 0)], "planetary"),
    ]
    for fid, kind, purpose, cons, cls in cases:
        status, sol = epi_tabular(base, cons)
        x, y, sp = sol
        known = {c[1]: float(c[2]) * RPM for c in cons if c[0] == "speed"}
        if cls == "locked":
            known = {"c": 120 * RPM, "s": 120 * RPM}    # the lock makes the sun turn with the arm
        b_ = epi_willis_simple(zs, zp, zr, known)
        c_ = epi_velocity_simple(zs, zp, zr, m, known)
        sc = max(max(abs(v) for v in known.values()), 1.0)
        for k in "srcp":
            agree("closed", f"{fid} {names[k]} tabular/Willis", float(sp[k]) * RPM, b_[k], sc)
            agree("closed", f"{fid} {names[k]} tabular/velocity", float(sp[k]) * RPM, c_[k], sc)
        emit(f"[{fid}] {purpose}: x={x}, y={y}  ->  sun {float(sp['s']):+.4f}, ring {float(sp['r']):+.4f},"
             f" arm {float(sp['c']):+.4f}, planet {float(sp['p']):+.4f} rev/min   status {status}, classification {cls}")
        if fid in ("G06-F1", "G06-F2", "G06-F3"):
            rs_, rp_, rr_ = m * zs / 2, m * zp / 2, m * zr / 2
            emit(f"    on one radial line: sun mesh point (radius {mm(rs_):g} mm) {c_['s']*rs_:+.4f} m/s,"
                 f" planet centre ({mm(rs_+rp_):g} mm) {c_['c']*(rs_+rp_):+.4f} m/s,"
                 f" ring mesh point ({mm(rr_):g} mm) {c_['r']*rr_:+.4f} m/s")
        fixture(fid, "G06", kind, purpose,
                {"zSun": zs, "zPlanet": zp, "zRing": zr, "module_m": m,
                 "constraints": [{"kind": c[0], "member": names[c[1]],
                                  **({"omega_rad_s": c[2] * RPM} if c[0] == "speed" else {"with": names[c[2]]})}
                                 for c in cons]},
                status, {"omegaSun_rad_s": float(sp["s"]) * RPM, "omegaRing_rad_s": float(sp["r"]) * RPM,
                         "omegaArm_rad_s": float(sp["c"]) * RPM, "omegaPlanet_rad_s": float(sp["p"]) * RPM,
                         "tableX_rad_s": float(x) * RPM, "tableY_rad_s": float(y) * RPM},
                classification=cls, diagnostics=["locked-train"] if cls == "locked" else [],
                methods=["A: tabular method in exact rational arithmetic",
                         "B: relative-velocity (Willis) equation",
                         "C: velocities of the planet's two mesh points and its centre"],
                tolerance=TOL["closed"])

    # a second simple train for the practice problems
    zs2, zp2, zr2, m2 = 30, 21, 72, 3 * MM
    st2, _ = g06_geometry_status(zs2, zp2, zr2)
    agree("exact", "G06 practice train geometry", st2, "valid")
    base_p = {"c": Fraction(0), "s": Fraction(1), "p": Fraction(-zs2, zp2), "r": Fraction(-zs2, zr2)}
    for fid, purpose, cons in (
            ("G06-F9", "Practice train (sun 30, planet 21, ring 72): sun held, ring driven", [("speed", "s", 0), ("speed", "r", 255)]),
            ("G06-F10", "Practice train: ring held, arm driven (speed increaser)", [("speed", "r", 0), ("speed", "c", 150)]),
            ("G06-F11", "Practice train: sun and arm driven in opposite senses", [("speed", "s", -240), ("speed", "c", 60)])):
        status, (x, y, sp) = epi_tabular(base_p, cons)
        known = {c[1]: float(c[2]) * RPM for c in cons}
        b_ = epi_willis_simple(zs2, zp2, zr2, known)
        c_ = epi_velocity_simple(zs2, zp2, zr2, m2, known)
        sc = max(max(abs(v) for v in known.values()), 1.0)
        for k in "srcp":
            agree("closed", f"{fid} {names[k]} tabular/Willis", float(sp[k]) * RPM, b_[k], sc)
            agree("closed", f"{fid} {names[k]} tabular/velocity", float(sp[k]) * RPM, c_[k], sc)
        emit(f"[{fid}] {purpose}: x={x}, y={y}  ->  sun {float(sp['s']):+.4f}, ring {float(sp['r']):+.4f},"
             f" arm {float(sp['c']):+.4f}, planet {float(sp['p']):+.4f} rev/min   status {status}")
        fixture(fid, "G06", "nominal", purpose,
                {"zSun": zs2, "zPlanet": zp2, "zRing": zr2, "module_m": m2,
                 "constraints": [{"kind": "speed", "member": names[c[1]], "omega_rad_s": c[2] * RPM} for c in cons]},
                status, {"omegaSun_rad_s": float(sp["s"]) * RPM, "omegaRing_rad_s": float(sp["r"]) * RPM,
                         "omegaArm_rad_s": float(sp["c"]) * RPM, "omegaPlanet_rad_s": float(sp["p"]) * RPM,
                         "tableX_rad_s": float(x) * RPM, "tableY_rad_s": float(y) * RPM},
                classification="planetary" if any(c[2] == 0 for c in cons) else "two-inputs",
                methods=["A: tabular method in exact rational arithmetic",
                         "B: relative-velocity (Willis) equation",
                         "C: velocities of the planet's two mesh points and its centre"],
                tolerance=TOL["closed"])

    # starter hand-check
    b0 = {"c": Fraction(0), "s": Fraction(1), "r": Fraction(-20, 60)}
    status, (x, y, sp) = epi_tabular(b0, [("speed", "r", 0), ("speed", "s", 400)])
    wc = (20 * 400 + 60 * 0) / 80
    agree("closed", "G06-F0", float(sp["c"]), wc)
    emit(f"[G06-F0] starter hand-check: sun 20, ring 60, ring held, sun 400 rev/min: arm {float(sp['c']):+.4f} rev/min")
    fixture("G06-F0", "G06", "starter-check", "Starter hand-check of the G06 starter specification",
            {"zSun": 20, "zRing": 60, "constraints": [{"kind": "speed", "member": "ring", "omega_rad_s": 0.0},
                                                      {"kind": "speed", "member": "sun", "omega_rad_s": 400 * RPM}]},
            "valid", {"omegaArm_rad_s": float(sp["c"]) * RPM}, classification="planetary",
            methods=["A: tabular method", "B: relative-velocity equation"], tolerance=TOL["closed"])

    # compound planet: sun A, planet cluster B-C, second sun D, all external
    za, zb, zc, zd = 40, 30, 25, 45
    agree("exact", "G06-F8 coaxial", za + zb, zc + zd)
    base2 = {"arm": Fraction(0), "A": Fraction(1), "BC": Fraction(-za, zb), "D": Fraction(za * zc, zb * zd)}
    status, (x, y, sp) = epi_tabular(base2, [("speed", "A", 0), ("speed", "arm", 270)])
    e = Fraction(za * zc, zb * zd)
    wd_willis = 270 * (1 - float(e))                    # (wD - wa)/(wA - wa) = e with wA = 0
    mm_ = 2 * MM
    ra, rb_, rc, rd = (mm_ * z / 2 for z in (za, zb, zc, zd))
    v_c = 270 * RPM * (ra + rb_)
    wp = (v_c - 0.0 * ra) / rb_
    wd_vel = (v_c - wp * rc) / rd
    agree("closed", "G06-F8 D tabular/Willis", float(sp["D"]), wd_willis)
    agree("closed", "G06-F8 D tabular/velocity", float(sp["D"]) * RPM, wd_vel)
    agree("closed", "G06-F8 planet tabular/velocity", float(sp["BC"]) * RPM, wp)
    emit(f"[G06-F8] compound planet: sun A {za} held, planets B {zb} and C {zc} on one pin, sun D {zd}, arm +270 rev/min")
    emit(f"    row 1 (arm held, A +1): A +1, B and C {base2['BC']}, D {base2['D']};  x={x}, y={y}")
    emit(f"    D {float(sp['D']):+.4f} rev/min, planet pair {float(sp['BC']):+.4f} rev/min; arm-held train value {e}")
    fixture("G06-F8", "G06", "nominal", "Compound planet with two suns, one held",
            {"zA": za, "zB": zb, "zC": zc, "zD": zd, "module_m": mm_,
             "constraints": [{"kind": "speed", "member": "A", "omega_rad_s": 0.0},
                             {"kind": "speed", "member": "arm", "omega_rad_s": 270 * RPM}]},
            "valid", {"omegaD_rad_s": float(sp["D"]) * RPM, "omegaPlanets_rad_s": float(sp["BC"]) * RPM,
                      "armHeldTrainValue": float(e)},
            classification="compound-planet",
            methods=["A: tabular method in exact rational arithmetic", "B: relative-velocity equation",
                     "C: velocities of the planet cluster's two mesh points and its centre"],
            tolerance=TOL["closed"])

    emit("Limiting and invalid cases:")
    status, _ = epi_tabular(base, [("speed", "s", 350)])
    emit(f"[G06-L1] only the sun speed is given: {status} ['needs-two-conditions']")
    fixture("G06-L1", "G06", "limit", "One condition only: the train has two degrees of freedom",
            {"zSun": zs, "zPlanet": zp, "zRing": zr,
             "constraints": [{"kind": "speed", "member": "sun", "omega_rad_s": 350 * RPM}]},
            status, {}, diagnostics=["needs-two-conditions"], methods=["A: the table has two unknowns x and y"])
    status, _ = epi_tabular(base, [("lock", "s", "r"), ("lock", "r", "c")])
    emit(f"[G06-L2] sun locked to ring and ring locked to arm, no speed given: {status} ['needs-two-conditions']")
    fixture("G06-L2", "G06", "limit", "Two locks say the same thing and give no speed",
            {"zSun": zs, "zPlanet": zp, "zRing": zr,
             "constraints": [{"kind": "lock", "member": "sun", "with": "ring"},
                             {"kind": "lock", "member": "ring", "with": "arm"}]},
            status, {}, diagnostics=["needs-two-conditions"], methods=["A: the two rows of the table are dependent"])
    status, _ = epi_tabular(base, [("speed", "r", 0), ("speed", "s", 350), ("speed", "c", 90)])
    emit(f"[G06-L3] ring held, sun 350 and arm 90 rev/min all given (the arm must be 100): {status} ['conditions-conflict']")
    fixture("G06-L3", "G06", "invalid", "Three conditions that contradict one another",
            {"zSun": zs, "zPlanet": zp, "zRing": zr,
             "constraints": [{"kind": "speed", "member": "ring", "omega_rad_s": 0.0},
                             {"kind": "speed", "member": "sun", "omega_rad_s": 350 * RPM},
                             {"kind": "speed", "member": "arm", "omega_rad_s": 90 * RPM}]},
            status, {}, diagnostics=["conditions-conflict"], methods=["A: the third row is not satisfied by x and y"])
    st, codes = g06_geometry_status(24, 18, 62)
    emit(f"[G06-L4] sun 24, planet 18, ring 62: ring should be 24 + 2 x 18 = 60: {st} {codes}")
    fixture("G06-L4", "G06", "invalid", "Tooth counts that cannot share one centre",
            {"zSun": 24, "zPlanet": 18, "zRing": 62}, st, {}, diagnostics=codes,
            methods=["coaxial rule zr = zs + 2 zp for one module"])
    st, codes = g06_geometry_status(24, 18.5, 61)
    emit(f"[G06-L5] planet 18.5 teeth: {st} {codes}")
    fixture("G06-L5", "G06", "invalid", "Non-integer planet tooth count",
            {"zSun": 24, "zPlanet": 18.5, "zRing": 61}, st, {}, diagnostics=codes,
            methods=["validation rule of plan section 4.5"])
    # equally spaced planets
    emit("[G06 planets] equally spaced planets fit only if (sun + ring) / number of planets is a whole number:")
    spacing = {}
    for n in (2, 3, 4, 5, 6):
        ok_rule = (zs + zr) % n == 0
        # direct test: with the ring held, turning the arm by one planet spacing must turn the sun by whole teeth
        sun_turn_in_teeth = Fraction(1, n) * (1 + Fraction(zr, zs)) * zs
        ok_direct = sun_turn_in_teeth.denominator == 1
        agree("exact", f"G06 planets n={n}", ok_rule, ok_direct)
        spacing[n] = ok_rule
        emit(f"    {n} planets: (24 + 60)/{n} = {Fraction(zs+zr, n)} -> {'fits' if ok_rule else 'does not fit'}")
    fixture("G06-P1", "G06", "property", "Which numbers of equally spaced planets can be assembled",
            {"zSun": zs, "zRing": zr, "planetCounts": [2, 3, 4, 5, 6]},
            "valid", {"fits": {str(k): v for k, v in spacing.items()}},
            methods=["A: (zs + zr) divisible by the number of planets",
                     "B: arm turned by one planet spacing with the ring held moves the sun by whole teeth"],
            tolerance=0.0)

    # optional extension, not in the proposed core: torques of the ideal train
    ts = 30.0                                           # N m on the sun, in the +omega sense
    ws, wc_ = 350 * RPM, 100 * RPM
    tc_power = -ts * ws / wc_                            # power in + power out = 0, ring held
    tr_power = -(ts + tc_power)                          # the three external torques sum to zero
    rs, rp, rr = m * zs / 2, m * zp / 2, m * zr / 2
    f_sun = ts / rs                                      # tangential force of the sun on the planets (total)
    f_ring = f_sun                                       # planet moment balance about its own centre
    pin = f_sun + f_ring                                 # planets push the arm's pins with this force
    tc_fbd = -pin * (rs + rp)                            # external torque that holds the arm in balance
    tr_fbd = f_ring * rr                                 # external torque that holds the ring still
    agree("closed", "G06-X1 arm torque", tc_power, tc_fbd)
    agree("closed", "G06-X1 ring torque", tr_power, tr_fbd)
    emit(f"[G06-X1] extension (faculty decision): ideal train, ring held, +30 N m on the sun at +350 rev/min:"
         f" load torque on the arm {tc_power:+.4f} N m, holding torque on the ring {tr_power:+.4f} N m"
         f" (tooth force {f_sun:.2f} N at each mesh, {pin:.2f} N on the planet pins in total)")
    fixture("G06-X1", "G06", "extension", "Torques of the ideal train (not in the proposed core; faculty decision)",
            {"zSun": zs, "zPlanet": zp, "zRing": zr, "module_m": m, "torqueSun_N_m": ts,
             "omegaSun_rad_s": ws, "held": "ring"},
            "valid", {"torqueArm_N_m": tc_power, "torqueRing_N_m": tr_power, "omegaArm_rad_s": wc_},
            classification="planetary",
            methods=["A: torques sum to zero and powers sum to zero",
                     "B: tooth forces from a free-body balance of the planet"], tolerance=TOL["closed"])


# ----------------------------------------------------------------------------------------------
# G07  spatial gear types (demonstration level)
def classify_axes_products(p1, d1, p2, d2, eps=1e-12):
    """Method A: cross product for parallel, scalar triple product for intersecting."""
    cx = (d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0])
    w = tuple(p2[i] - p1[i] for i in range(3))
    if math.sqrt(sum(c * c for c in cx)) < eps:
        return "parallel"
    triple = sum(w[i] * cx[i] for i in range(3))
    return "intersecting" if abs(triple) < eps else "skew"


def classify_axes_closest(p1, d1, p2, d2, eps=1e-12):
    """Method B: closest approach of the two lines from a 2 x 2 linear solve."""
    a = sum(x * x for x in d1)
    b = sum(d1[i] * d2[i] for i in range(3))
    c = sum(x * x for x in d2)
    w = tuple(p1[i] - p2[i] for i in range(3))
    d = sum(d1[i] * w[i] for i in range(3))
    e = sum(d2[i] * w[i] for i in range(3))
    den = a * c - b * b
    if abs(den) < eps:
        return "parallel", None
    s = (b * e - c * d) / den
    t = (a * e - b * d) / den
    gap = math.sqrt(sum((p1[i] + s * d1[i] - p2[i] - t * d2[i]) ** 2 for i in range(3)))
    return ("intersecting" if gap < eps else "skew"), gap


def g07_block():
    head("G07  Spatial gear types (demonstration level)")
    families = {"parallel": "spur or helical", "intersecting": "bevel", "skew": "worm (or crossed helical)"}
    axes = [
        ("G07-A1", "Two shafts side by side", (0, 0, 0), (0, 0, 1), (0.12, 0, 0), (0, 0, 1)),
        ("G07-A2", "Two shafts that meet at a right angle", (0, 0, 0), (0, 0, 1), (0, 0, 0.05), (1, 0, 0)),
        ("G07-A3", "Two shafts that cross at a right angle without meeting", (0, 0, 0), (0, 0, 1), (0, 0.16, 0), (1, 0, 0)),
        ("G07-A4", "Two shafts that meet at 75 degrees", (0, 0, 0), (1, 0, 0), (0, 0, 0), (math.cos(75 * DEG), math.sin(75 * DEG), 0)),
    ]
    for fid, purpose, p1, d1, p2, d2 in axes:
        ka = classify_axes_products(p1, d1, p2, d2)
        kb, gap = classify_axes_closest(p1, d1, p2, d2)
        agree("exact", fid + " classification", ka, kb)
        emit(f"[{fid}] {purpose}: {ka}" + (f" (closest approach {mm(gap):.1f} mm)" if gap else "") + f" -> {families[ka]}")
        fixture(fid, "G07", "nominal", purpose,
                {"axis1": {"point_m": list(p1), "direction": list(d1)}, "axis2": {"point_m": list(p2), "direction": list(d2)}},
                "valid", {"shaftDistance_m": gap if gap else 0.0}, classification=ka,
                methods=["A: cross product and scalar triple product", "B: closest approach of the two lines"], tolerance=0.0)

    # helical pair on parallel shafts: helix angle from a required centre distance
    mn, z1, z2, a = 3 * MM, 22, 55, 120 * MM
    cosb = mn * (z1 + z2) / (2 * a)
    beta = math.acos(cosb)
    beta_b = bisect(lambda b: mn * (z1 + z2) / (2 * math.cos(b)) - a, 0.0, 60 * DEG, 200)
    agree("closed", "G07-F1 helix angle", beta, beta_b)
    mt = mn / math.cos(beta)
    d1, d2 = mt * z1, mt * z2
    pt = math.pi * mn / math.cos(beta)                  # transverse pitch from the normal pitch
    agree("closed", "G07-F1 d1", d1, z1 * pt / math.pi)
    agree("closed", "G07-F1 centre distance", (d1 + d2) / 2, a)
    px = math.pi * mn / math.sin(beta)
    agree("closed", "G07-F1 axial pitch", px, pt / math.tan(beta))
    n1 = 1100.0
    emit(f"[G07-F1] helical pair, parallel shafts: normal module 3 mm, z {z1}/{z2}, centre distance 120 mm")
    emit(f"    helix angle {deg(beta):.4f} deg (opposite hands), transverse module {mm(mt):.5f} mm,"
         f" d1={mm(d1):.4f} d2={mm(d2):.4f} mm, axial pitch {mm(px):.4f} mm")
    emit(f"    ratio as for a spur pair: i21={-z1/z2:+.4f}; {n1:g} rev/min in gives {-z1/z2*n1:+.4f} rev/min")
    fixture("G07-F1", "G07", "nominal", "Helical pair on parallel shafts: helix angle for a required centre distance",
            {"normalModule_m": mn, "z1": z1, "z2": z2, "centreDistance_m": a, "omega1_rad_s": n1 * RPM},
            "valid", {"helixAngle_rad": beta, "transverseModule_m": mt, "pitchDiameter1_m": d1, "pitchDiameter2_m": d2,
                      "axialPitch_m": px, "signedSpeedRatio21": -z1 / z2, "omega2_rad_s": -z1 / z2 * n1 * RPM},
            classification="parallel",
            methods=["A: cos(beta) = mn (z1 + z2) / 2a and d = mn z / cos(beta)",
                     "B: bisection on the centre distance; diameters from the transverse pitch"],
            tolerance=TOL["closed"])
    a0 = mn * (z1 + z2) / 2
    emit(f"[G07-L1] the same pair at helix angle zero is a spur pair: centre distance {mm(a0):.2f} mm (the smallest possible)")
    fixture("G07-L1", "G07", "limit", "Helix angle zero: the helical pair becomes a spur pair",
            {"normalModule_m": mn, "z1": z1, "z2": z2, "helixAngle_rad": 0.0},
            "valid", {"centreDistance_m": a0, "transverseModule_m": mn}, classification="spur-limit",
            methods=["A: helical formulas at beta = 0", "B: G01 centre distance m (z1 + z2)/2"], tolerance=TOL["closed"])
    agree("closed", "G07-L1", a0, g01_pair(mn, z1, z2, "external", 20 * DEG, 0.0)["centreDistance_m"])
    emit(f"[G07-I1] the same pair asked to fit 110 mm centres: cos(beta) would be {mn*(z1+z2)/(2*110*MM):.4f} > 1:"
         f" infeasible ['centre-distance-too-small']")
    fixture("G07-I1", "G07", "invalid", "A centre distance smaller than the spur centre distance",
            {"normalModule_m": mn, "z1": z1, "z2": z2, "centreDistance_m": 110 * MM},
            "infeasible", {"smallestCentreDistance_m": a0}, diagnostics=["centre-distance-too-small"],
            methods=["cos(beta) > 1"])

    # bevel pairs: pitch cone angles
    for fid, sigma_deg, zb1, zb2, n1 in (("G07-F2", 90.0, 20, 48, 720.0), ("G07-F3", 75.0, 20, 48, 720.0),
                                          ("G07-F4", 90.0, 30, 30, 500.0)):
        sigma = sigma_deg * DEG
        g1 = math.atan2(math.sin(sigma), zb2 / zb1 + math.cos(sigma))
        g2 = sigma - g1
        # method B: the two pitch cones roll on each other, so the relative angular velocity lies along their line of contact
        e1 = (1.0, 0.0)
        e2 = (math.cos(sigma), math.sin(sigma))
        w1v = mul(1.0, e1)
        w2v = mul(-zb1 / zb2, e2)
        relv = sub(w1v, w2v)
        g1_b = math.atan2(relv[1], relv[0])
        # method C: at one cone distance the pitch radii are in the ratio of the tooth counts
        g1_c = bisect(lambda g: math.sin(g) * zb2 - math.sin(sigma - g) * zb1, 1e-9, sigma - 1e-9, 200)
        agree("closed", fid + " cone angle A/B", g1, g1_b)
        agree("closed", fid + " cone angle A/C", g1, g1_c)
        emit(f"[{fid}] bevel pair, shaft angle {sigma_deg:g} deg, z {zb1}/{zb2}: pitch cone angles {deg(g1):.4f} and {deg(g2):.4f} deg;"
             f" {n1:g} rev/min in gives {zb1/zb2*n1:.4f} rev/min (size only)")
        fixture(fid, "G07", "nominal" if zb1 != zb2 else "property",
                "Bevel pair: pitch cone angles" + (" (equal gears at a right angle: both 45 degrees)" if zb1 == zb2 else ""),
                {"shaftAngle_rad": sigma, "z1": zb1, "z2": zb2, "omega1_rad_s": n1 * RPM},
                "valid", {"pitchConeAngle1_rad": g1, "pitchConeAngle2_rad": g2,
                          "speedRatioMagnitude": zb1 / zb2, "omega2Magnitude_rad_s": zb1 / zb2 * n1 * RPM},
                classification="intersecting",
                methods=["A: tan(gamma1) = sin(Sigma) / (z2/z1 + cos(Sigma))",
                         "B: direction of the relative angular velocity of the two shafts",
                         "C: bisection on sin(gamma1)/sin(gamma2) = z1/z2"], tolerance=TOL["closed"])
    emit("[G07-I2] bevel pair with shaft angle 0 deg: invalid-input ['shaft-angle-out-of-range'] (parallel shafts are not a bevel pair)")
    fixture("G07-I2", "G07", "invalid", "Shaft angle zero is not a bevel pair",
            {"shaftAngle_rad": 0.0, "z1": 20, "z2": 48}, "invalid-input", {}, diagnostics=["shaft-angle-out-of-range"],
            methods=["validation rule of plan section 4.5"])

    # worm and wheel
    for fid, kind, purpose, starts, zw, mx, dw, n1 in (
            ("G07-F0", "starter-check", "Starter hand-check: 2-start worm, 40-tooth wheel", 2, 40, None, None, 1000.0),
            ("G07-F5", "nominal", "Worm and wheel: 3 starts, 54 teeth, axial module 5 mm, worm pitch diameter 50 mm",
             3, 54, 5 * MM, 50 * MM, 1440.0)):
        ratio = starts / zw
        out = {"speedRatioMagnitude": ratio, "omegaWheelMagnitude_rad_s": ratio * n1 * RPM}
        line = f"[{fid}] {purpose}: {n1:g} rev/min on the worm gives {ratio*n1:.4f} rev/min on the wheel (size only)"
        if mx is not None:
            px = math.pi * mx
            lead = starts * px
            dg = mx * zw
            lam = math.atan2(lead, math.pi * dw)
            # method B: in one turn the worm thread advances one lead along the wheel's pitch circle
            w_wheel_b = (n1 * RPM) * (lead / (2 * math.pi)) / (dg / 2)
            agree("closed", fid + " wheel speed", ratio * n1 * RPM, w_wheel_b)
            agree("closed", fid + " lead angle", math.tan(lam), starts * mx / dw)
            out.update({"axialPitch_m": px, "lead_m": lead, "wheelPitchDiameter_m": dg, "leadAngle_rad": lam,
                        "centreDistance_m": (dw + dg) / 2})
            line += (f"\n    axial pitch {mm(px):.4f} mm, lead {mm(lead):.4f} mm, lead angle {deg(lam):.4f} deg,"
                     f" wheel pitch diameter {mm(dg):.1f} mm, centre distance {mm((dw+dg)/2):.1f} mm")
        else:
            agree("closed", fid, ratio * n1, 50.0)
        emit(line)
        fixture(fid, "G07", kind, purpose,
                {"wormStarts": starts, "wheelTeeth": zw, "omegaWorm_rad_s": n1 * RPM,
                 **({"axialModule_m": mx, "wormPitchDiameter_m": dw} if mx is not None else {})},
                "valid", out, classification="skew",
                methods=["A: wheel speed = worm speed x starts / wheel teeth"]
                + (["B: axial advance of the thread, one lead per turn, equals the wheel's pitch-line travel"] if mx else []),
                tolerance=TOL["closed"])
    emit("[G07-I3] worm with 2.5 starts: invalid-input ['starts-not-integer']")
    fixture("G07-I3", "G07", "invalid", "Non-integer number of starts",
            {"wormStarts": 2.5, "wheelTeeth": 40}, "invalid-input", {}, diagnostics=["starts-not-integer"],
            methods=["validation rule of plan section 4.5"])
    emit("[G07-I4] worm with 0 starts: invalid-input ['starts-out-of-range']")
    fixture("G07-I4", "G07", "invalid", "Zero starts",
            {"wormStarts": 0, "wheelTeeth": 40}, "invalid-input", {}, diagnostics=["starts-out-of-range"],
            methods=["validation rule of plan section 4.5"])
    emit("[G07-I5] wheel asked to drive the worm: unsupported ['wheel-driving-worm-not-modelled'] (no friction model, so no claim)")
    fixture("G07-I5", "G07", "invalid", "Wheel driving the worm is outside the demonstration model",
            {"wormStarts": 1, "wheelTeeth": 40, "driver": "wheel"}, "unsupported", {},
            diagnostics=["wheel-driving-worm-not-modelled"], methods=["scope rule of plan section 3.7"])


# ----------------------------------------------------------------------------------------------
def build():
    OUT.clear()
    FIXTURES.clear()
    for k in WORST:
        WORST[k] = 0.0
        COUNT[k] = 0
    emit("Chapter 3 (Gears, G01 to G07): reference numbers for the draft master plan")
    emit("Generated by chapters/CH03-gears/reference/ch03_reference.py (Python standard library only).")
    emit("DRAFT PROPOSAL. Newly authored numbers. Not reviewed by faculty. Not taken from any textbook or notes.")
    emit("Convention G-xy-ccw-v1: counter-clockwise positive; i21 = omega2/omega1; SI inside, mm / deg / rev/min printed.")
    g01_block()
    g02_block()
    g03_block()
    g04_block()
    g05_block()
    g06_block()
    g07_block()
    ids = [f["id"] for f in FIXTURES]
    if len(ids) != len(set(ids)):
        raise Mismatch("duplicate fixture id")
    head("Summary")
    by_topic = {}
    by_status = {}
    for f in FIXTURES:
        by_topic[f["topic"]] = by_topic.get(f["topic"], 0) + 1
        by_status[f["expected"]["status"]] = by_status.get(f["expected"]["status"], 0) + 1
    emit(f"fixtures: {len(FIXTURES)}  " + "  ".join(f"{k} {v}" for k, v in sorted(by_topic.items())))
    emit("expected status: " + "  ".join(f"{k} {v}" for k, v in sorted(by_status.items())))
    emit("two-method comparisons made: " + "  ".join(f"{k} {COUNT[k]}" for k in TOL)
         + f"  (total {sum(COUNT.values())}); every one is inside its tolerance class")
    emit("tolerance classes: " + "  ".join(f"{k} {TOL[k]:g}" for k in TOL))
    report = "\n".join(OUT) + "\n"
    run_record = RUN_RECORD_MARK + "\n" + "".join(
        f"  worst relative disagreement, class {k}: {WORST[k]:.3e} (limit {TOL[k]:g})\n" for k in TOL if k != "exact")
    payload = {
        "schema": 1,
        "status": "draft proposal; not an approved fixture set; not derived from any production model",
        "generator": "chapters/CH03-gears/reference/ch03_reference.py",
        "convention": "G-xy-ccw-v1",
        "units": "Keys end in their SI unit (_m, _rad, _rad_s, _m_s, _N_m). Tooth counts are integers. "
                 "Keys without a unit suffix are dimensionless.",
        "toleranceClasses": TOL,
        "fixtures": FIXTURES,
    }
    return report, run_record, payload


def close(a, b, path):
    """Numerical comparison of two JSON values; returns a list of differences."""
    diffs = []
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a or k not in b:
                diffs.append(f"{path}/{k}: present on one side only")
            else:
                diffs += close(a[k], b[k], f"{path}/{k}")
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            diffs.append(f"{path}: length {len(a)} against {len(b)}")
        else:
            for i, (x, y) in enumerate(zip(a, b)):
                diffs += close(x, y, f"{path}[{i}]")
    elif isinstance(a, bool) or isinstance(b, bool) or a is None or b is None or isinstance(a, str) or isinstance(b, str):
        if a != b:
            diffs.append(f"{path}: {a!r} against {b!r}")
    else:
        if abs(a - b) > 1e-11 * max(abs(a), abs(b)) + 1e-14:
            diffs.append(f"{path}: {a!r} against {b!r}")
    return diffs


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--write", action="store_true", help="write fixtures.json and the report file")
    group.add_argument("--check", action="store_true", help="recompute and compare with both files")
    args = parser.parse_args()
    try:
        report, run_record, payload = build()
    except Mismatch as exc:
        print("FAIL: two methods disagree or a case is not what the plan says: " + str(exc), file=sys.stderr)
        return 1
    text = json.dumps(payload, indent=2, allow_nan=False) + "\n"
    if args.write:
        FIXTURE_FILE.write_text(text, encoding="utf-8", newline="\n")
        REPORT_FILE.write_text(report + run_record, encoding="utf-8", newline="\n")
        print(f"wrote {FIXTURE_FILE.name} ({len(payload['fixtures'])} fixtures) and {REPORT_FILE.name}")
        return 0
    if args.check:
        problems = []
        stored = json.loads(FIXTURE_FILE.read_text(encoding="utf-8"))
        problems += close(json.loads(text), stored, "fixtures.json")
        stored_report = REPORT_FILE.read_text(encoding="utf-8").replace("\r\n", "\n")
        stored_report = stored_report.split(RUN_RECORD_MARK)[0]
        if stored_report != report:
            new, old = report.split("\n"), stored_report.split("\n")
            for i in range(max(len(new), len(old))):
                x = new[i] if i < len(new) else "<missing>"
                y = old[i] if i < len(old) else "<missing>"
                if x != y:
                    problems.append(f"{REPORT_FILE.name} line {i + 1}: recomputed {x!r} against stored {y!r}")
                    break
        if problems:
            print("FAIL: " + str(len(problems)) + " difference(s)", file=sys.stderr)
            for p in problems[:20]:
                print("  " + p, file=sys.stderr)
            return 1
        print(f"OK: {len(payload['fixtures'])} fixtures recomputed and equal to {FIXTURE_FILE.name} "
              f"(1e-11 relative); {REPORT_FILE.name} reproduced line for line; "
              f"{sum(COUNT.values())} two-method comparisons inside their tolerance classes")
        print(run_record, end="")
        return 0
    sys.stdout.write(report + run_record)
    return 0


if __name__ == "__main__":
    sys.exit(main())
