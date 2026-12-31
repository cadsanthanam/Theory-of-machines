#!/usr/bin/env python3
"""Chapter 3 (Gears, G01 to G07): independent reference numbers for the draft master plan.

Pure Python 3.11 standard library. Nothing here imports or copies the application's code.
Each quantity is computed by two methods that share no formula wherever the physics allows it,
and the two must agree within the tolerance class stated beside the comparison. Where the second route is
only the same relation written another way (the same formula in exact fractions and in floating
point, for example) it is called a "restated check": it guards against a slip of arithmetic or
of coding, it is counted apart, and the fixture says "secondMethod": "restated". Tolerance classes:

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
Gear 1 is the driver and gear 2 the driven gear, whichever is larger. "Pinion" means the gear of
the pair with fewer teeth and "wheel" the other (gear 1 is the pinion when the two are equal).
The ratio of speeds is always written in full, omega2 / omega1 (driven over driver, signed):
-z1/z2 for an external pair, +z1/z2 for an internal pair.
Gear ratio G = teeth of the larger over teeth of the smaller, always 1 or more, never signed.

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
RESTATED = {"count": 0}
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


def restated(cls, name, a, b, scale=None):
    """A check that restates one relation (see the module text). Fails loudly like agree(), but is
    not counted as a two-method comparison."""
    RESTATED["count"] += 1
    if cls == "exact":
        if a != b:
            raise Mismatch(f"{name}: {a!r} != {b!r} (exact, restated check)")
        return
    sc = scale if scale is not None else max(abs(a), abs(b))
    sc = max(sc, 1e-300)
    err = abs(a - b) / sc
    if not err <= TOL[cls]:
        raise Mismatch(f"{name}: {a!r} vs {b!r}, relative {err:.3e} > {TOL[cls]:.0e} ({cls}, restated check)")


def withheld(unit, reason):
    """A quantity the model must not give a number for (the Numeric shape of src/shared/scientific-run.ts)."""
    return {"valueSI": None, "unitSI": unit, "status": "unsupported", "reason": reason}


def fixture(fid, topic, kind, purpose, inputs, status, outputs=None, classification=None,
            diagnostics=(), methods=(), tolerance=None, second=None):
    """second: 'independent' (two routes that share no formula), 'restated' (one relation written
    two ways) or 'none' (a rule applied to an input). Default: by the number of methods listed."""
    if second is None:
        second = "independent" if len(methods) >= 2 else "none"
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
        "secondMethod": second,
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


def circle_line(centre, radius, p, u):
    """Signed distances from p along the unit vector u to the two points where the line meets the
    circle, smaller first. None if the line misses the circle."""
    d = sub(p, centre)
    b = dot(d, u)
    c = dot(d, d) - radius * radius
    disc = b * b - c
    if disc < 0:
        return None
    return (-b - math.sqrt(disc), -b + math.sqrt(disc))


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


def g01_status(m, z1, z2, mesh, phi=None):
    """Status the model should return for these inputs (rules of plan section 4.5)."""
    codes = []
    if not (isinstance(m, (int, float)) and math.isfinite(m) and m > 0):
        codes.append("module-not-positive")
    for key, z in (("z1", z1), ("z2", z2)):
        if not (isinstance(z, (int, float)) and math.isfinite(z)):
            codes.append(f"{key}-not-finite")
        elif not is_int(z):
            codes.append(f"{key}-not-integer")
        elif z < Z_MIN_MODEL or z > Z_MAX_MODEL:
            codes.append(f"{key}-out-of-range")
    if mesh not in ("external", "internal"):
        codes.append("mesh-unknown")
    if codes:
        return "invalid-input", codes
    if mesh == "internal" and z2 <= z1:
        return "infeasible", ["ring-not-larger-than-pinion"]
    if mesh == "internal" and phi is not None and (m * z2 / 2 - K_ADD * m) < (m * z2 / 2) * math.cos(phi):
        # the ring's tooth tips lie inside its base circle, where no involute exists: sizes and
        # ratio are still true (this is a pitch-circle model), so the status stays valid
        return "valid", ["ring-tip-inside-base-circle"]
    return "valid", []


def g01_pair(m, z1, z2, mesh, phi, w1):
    """Method A: tooth counts and pitch radii."""
    s = -1 if mesh == "external" else +1
    r1, r2 = m * z1 / 2, m * z2 / 2
    a = r1 + r2 if mesh == "external" else r2 - r1
    out = {
        "pitchRadius1_m": r1, "pitchRadius2_m": r2,
        "centreDistance_m": a,
        "omega2OverOmega1": s * z1 / z2,
        "gearRatio": max(z1, z2) / min(z1, z2),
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
        ("G01-F7", "property", "Step-up pair: the 45-tooth gear drives the 18-tooth gear",
         4 * MM, 45, 18, "external", 300.0),
        ("G01-L1", "limit", "Internal pair whose ring is so small that its tooth tips lie inside its base circle",
         3 * MM, 12, 30, "internal", 700.0),
    ]
    for fid, kind, purpose, m, z1, z2, mesh, n1 in cases:
        w1 = n1 * RPM
        st, codes = g01_status(m, z1, z2, mesh, phi)
        a_ = g01_pair(m, z1, z2, mesh, phi, w1)
        b_ = g01_pair_kinematic(m, z1, z2, mesh, phi, w1)
        if mesh == "internal":
            # smallest ring whose tips clear its own base circle: z (1 - cos phi) >= 2 ka
            z_ring_min = math.ceil(2 * K_ADD / (1 - math.cos(phi)) - 1e-12)
            restated("exact", fid + " ring tip against base circle, by radii and by tooth count",
                     "ring-tip-inside-base-circle" in codes, z2 < z_ring_min)
            a_["ringTipClearOfBaseCircle"] = "ring-tip-inside-base-circle" not in codes
            a_["smallestRingTeethWithTipsOutsideBaseCircle"] = z_ring_min
        sc = max(abs(w1), 1.0)
        agree("closed", fid + " omega2", a_["omega2_rad_s"], b_["omega2_rad_s"], sc)
        agree("closed", fid + " centre distance", a_["centreDistance_m"], b_["centreDistance_m"])
        agree("closed", fid + " base pitch gear 1", a_["basePitch_m"], b_["basePitch1_m"])
        agree("closed", fid + " base pitch gear 2", a_["basePitch_m"], b_["basePitch2_m"])
        agree("closed", fid + " pitch-line speed", a_["pitchLineSpeed_m_s"], b_["pitchLineSpeed_m_s"],
              max(a_["pitchLineSpeed_m_s"], 1.0))
        # Restated check: the same tooth-count relation in exact fractions.
        s = -1 if mesh == "external" else 1
        n2_exact = Fraction(s * z1, z2) * Fraction(n1)
        restated("closed", fid + " n2 exact", rpm(a_["omega2_rad_s"]), float(n2_exact), max(abs(n1), 1.0))
        restated("exact", fid + " gear ratio is 1 or more", a_["gearRatio"] >= 1.0, True)
        emit(f"[{fid}] m={mm(m):g} mm  z1={z1}  z2={z2}  {mesh}  phi=20 deg  n1={n1:+g} rev/min   status {st}")
        emit(f"    omega2/omega1={a_['omega2OverOmega1']:+.6f}  n2={rpm(a_['omega2_rad_s']):+.4f} rev/min"
             f" (exact {n2_exact})  gear ratio (larger over smaller)={a_['gearRatio']:.4f}")
        if mesh == "internal":
            emit(f"    ring: tip radius {mm(a_['tipRadius2_m']):.3f} mm against base radius {mm(a_['baseRadius2_m']):.3f} mm;"
                 f" at this pressure angle a ring needs at least {a_['smallestRingTeethWithTipsOutsideBaseCircle']} teeth"
                 f" for its tips to lie outside its base circle" + (f"   diagnostics {codes}" if codes else ""))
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
                         "restated check: the tooth-count relation in exact rational arithmetic"],
                tolerance=TOL["closed"])

    # module against diametral pitch (conversion only)
    for m_mm in (4.0, 2.5):
        pd_a = 25.4 / m_mm
        z = 18
        pd_b = z / (m_mm * z / 25.4)
        restated("closed", "diametral pitch", pd_a, pd_b)
        emit(f"[G01 conversion] module {m_mm:g} mm  <->  diametral pitch {pd_a:.4f} teeth per inch of pitch diameter")
    emit("[G01 ring] fewest ring teeth for the ring's tip circle to lie outside its base circle, full depth: "
         + ", ".join(f"{p:g} deg {math.ceil(2 * K_ADD / (1 - math.cos(p * DEG)) - 1e-12)}" for p in (14.5, 20.0, 25.0)))

    # design task: tooth counts for a ratio at a given centre distance
    emit("[G01-F5] design: external pair, m=4 mm, centre distance 126 mm, omega2/omega1 = -2/5")
    m, a_target, e = 4 * MM, 126 * MM, Fraction(2, 5)
    zsum = Fraction(2) * Fraction(126) / Fraction(4)
    z1_alg = zsum * e / (1 + e)
    z2_alg = zsum - z1_alg
    found = [(z1, z2) for z1 in range(Z_MIN_MODEL, 200) for z2 in range(z1, 200)
             if Fraction(z1, z2) == e and abs(m * (z1 + z2) / 2 - a_target) < 1e-12]
    agree("exact", "G01-F5 algebra against search", [(int(z1_alg), int(z2_alg))], found)
    emit(f"    algebra: z1+z2={zsum}, z1={z1_alg}, z2={z2_alg}; direct search over integer pairs: {found}")
    fixture("G01-F5", "G01", "design", "Tooth counts for a signed ratio at a fixed centre distance",
            {"module_m": m, "centreDistance_m": a_target, "targetOmega2OverOmega1Magnitude": float(e), "mesh": "external"},
            "valid", {"z1": int(z1_alg), "z2": int(z2_alg)},
            methods=["A: z1 + z2 = 2a/m and z1/z2 = e solved exactly",
                     "B: search over every integer pair"], tolerance=0.0)
    emit("[G01-F6] design: external pair, m=4 mm, centre distance 125 mm, omega2/omega1 = -2/5")
    zsum = Fraction(2) * Fraction(125) / Fraction(4)
    found = [(z1, z2) for z1 in range(Z_MIN_MODEL, 200) for z2 in range(z1, 200)
             if Fraction(z1, z2) == e and abs(m * (z1 + z2) / 2 - 125 * MM) < 1e-12]
    agree("exact", "G01-F6 no integer sum", zsum.denominator != 1, True)
    agree("exact", "G01-F6 empty search", found, [])
    emit(f"    z1+z2 would be {zsum} = {float(zsum)}: not an integer; search finds {found}   status infeasible")
    fixture("G01-F6", "G01", "limit", "A centre distance that no integer tooth pair of this module fits",
            {"module_m": m, "centreDistance_m": 125 * MM, "targetOmega2OverOmega1Magnitude": float(e), "mesh": "external"},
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
        st, codes = g01_status(m, z1, z2, mesh, phi)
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
            {"moduleA_m": 4 * MM, "moduleB_m": 5 * MM, "pressureAngleA_rad": phi, "pressureAngleB_rad": phi},
            "infeasible", {"basePitchA_m": pb_a, "basePitchB_m": pb_b}, diagnostics=["module-mismatch"],
            methods=["base pitches compared"])
    pb_c = math.pi * 4 * MM * math.cos(25 * DEG)
    emit(f"[G01-I9] gear A 20 deg against gear B 25 deg, both m=4 mm: base pitches {mm(pb_a):.4f} and {mm(pb_c):.4f} mm"
         f" differ: infeasible ['pressure-angle-mismatch']")
    fixture("G01-I9", "G01", "invalid", "Two gears of different pressure angle cannot mesh",
            {"moduleA_m": 4 * MM, "moduleB_m": 4 * MM, "pressureAngleA_rad": phi, "pressureAngleB_rad": 25 * DEG},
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

    def theta_pitch(self):
        """Pinion angle at which this pair of flanks touches at the pitch point of the operating centres."""
        return inv(math.acos((self.rb1 + self.rb2) / self.a)) - self.c1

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
    a_std = r1 + r2

    def g02_inputs(a, k1=1.0, k2=1.0, **extra):
        return {"z1": z1, "z2": z2, "module_m": m, "cutterPressureAngle_rad": phi0,
                "addendumCoefficient1": k1, "addendumCoefficient2": k2, "centreDistance_m": a, **extra}

    def compare_with_trace(fid, a, out):
        """Tip crossings, interval and engaged length against the traced contact of the two flanks."""
        tr = trace_contact(m, z1, z2, phi0, 1.0, 1.0, a)
        agree("contact", fid + " contact start", out["contactStart_m"], tr["s_start"], a)
        agree("contact", fid + " contact end", out["contactEnd_m"], tr["s_end"], a)
        agree("contact", fid + " engaged length", out["engagedLength_m"], tr["s_end"] - tr["s_start"], a)
        agree("contact", fid + " turn at start", out["validTurnInterval_rad"][0], tr["turn_start"], 1.0)
        agree("contact", fid + " turn at end", out["validTurnInterval_rad"][1], tr["turn_end"], 1.0)
        return tr

    for fid, purpose, a in (
            ("G02-F4", "Law of gearing on the chapter pair at the standard centre distance", a_std),
            ("G02-F5", "The same gears with the centres spread by 1.5 mm", a_std + 1.5 * MM)):
        mesh = Mesh(rb1, rb2, a, phi0)
        st_, cls, codes, out = g02_solve(m, z1, z2, phi0, 1.0, 1.0, a)
        phi_op = out["operatingPressureAngle_rad"]
        xp_expected = out["pitchPointX_m"]
        th_p = mesh.theta_pitch()
        emit(f"[{fid}] z1={z1} z2={z2} m=4 mm  centre distance={mm(a):.3f} mm"
             f"  operating pressure angle={deg(phi_op):.5f} deg  pitch point at x={mm(xp_expected):.5f} mm")
        p = (xp_expected, 0.0)
        u = (math.sin(phi_op), math.cos(phi_op))                        # along the line of action
        # interference points as feet of perpendiculars from the two centres; each must lie on its base circle
        n1 = add(p, mul(dot(sub((0.0, 0.0), p), u), u))
        n2 = add(p, mul(dot(sub((a, 0.0), p), u), u))
        agree("closed", fid + " P N1 = rb1 tan(phi')", out["interferencePoint1Distance_m"], norm(sub(n1, p)))
        agree("closed", fid + " P N2 = rb2 tan(phi')", out["interferencePoint2Distance_m"], norm(sub(n2, p)))
        agree("closed", fid + " N1 on the base circle of gear 1", norm(n1), rb1)
        agree("closed", fid + " N2 on the base circle of gear 2", norm(sub(n2, (a, 0.0))), rb2)
        worst_ratio = worst_xp = worst_off = 0.0
        for th_deg in (-12.0, -6.0, 0.0, 6.0, 12.0):
            th1 = th_p + th_deg * DEG                                   # measured from pitch-point contact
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
            emit(f"    turn {th_deg:+6.1f} deg from pitch-point contact: contact ({mm(c[0]):8.4f}, {mm(c[1]):8.4f}) mm"
                 f"  normal meets centre line at x={mm(x_cross):.5f} mm  d(theta2)/d(theta1)={ratio:+.9f}")
        emit(f"    expected ratio -z1/z2 = {-z1/z2:+.9f}; the pitch point does not move as the gears turn")
        compare_with_trace(fid, a, out)
        emit(f"    line of action: P N1 = {mm(out['interferencePoint1Distance_m']):.4f} mm, P N2 = {mm(out['interferencePoint2Distance_m']):.4f} mm"
             f" (rb tan phi'); the driven tip circle cuts it {mm(-out['drivenTipCrossing_m']):.4f} mm before P,"
             f" the driver's {mm(out['driverTipCrossing_m']):.4f} mm after P")
        emit(f"    one pair is engaged for {mm(out['engagedLength_m']):.4f} mm of the line, turn"
             f" {deg(out['validTurnInterval_rad'][0]):+.4f} to {deg(out['validTurnInterval_rad'][1]):+.4f} deg;"
             f" base pitch {mm(out['basePitch_m']):.4f} mm; engaged length over base pitch"
             f" {out['engagedLength_m']/out['basePitch_m']:.5f}   status {st_}, classification {cls}")
        fixture(fid, "G02", "nominal" if fid == "G02-F4" else "property", purpose,
                g02_inputs(a), st_, out, classification=cls, diagnostics=codes,
                methods=["A: cos(phi') = (rb1 + rb2) / a', pitch point divides a' as z1 : z2, "
                         "P N = rb tan(phi'), tip crossings from sqrt(ra^2 - rb^2)",
                         "B: Newton solution of two involute flanks in contact at five positions; the "
                         "common normal is intersected with the line of centres and the wheel angle is "
                         "differentiated numerically; the contact is then followed from the driven "
                         "gear's tip circle to the driver's; the interference points are found as feet "
                         "of perpendiculars"],
                tolerance=TOL["contact"])

    # --- spreading the centres until the teeth stop taking over from one another
    def engaged_over_pitch(spread):
        g = g02_geometry(m, z1, z2, phi0, 1.0, 1.0, a_std + spread)
        return (g["s_l"] - g["s_k"]) / g["pb"]

    emit("[G02 table] chapter pair: engaged length over base pitch against extra centre distance")
    for frac in (0.0, 0.125, 0.25, 0.375, 0.5):
        emit(f"    +{frac:5.3f} module (+{mm(frac*m):.2f} mm): {engaged_over_pitch(frac*m):.4f}"
             f"   operating pressure angle {deg(g02_geometry(m, z1, z2, phi0, 1.0, 1.0, a_std + frac*m)['phi_op']):.4f} deg")
    scan = {"n": 0, "engaged": 0, "teeth-no-longer-engage": 0, "engagement-at-limit": 0, "none": 0, "least": (9.0, None)}
    for za in range(12, 61):
        for zb in range(12, 121):
            for phi_deg in (14.5, 20.0, 25.0):
                st_s, cls_s, _, out_s = g02_solve(1.0, za, zb, phi_deg * DEG, 1.0, 1.0, (za + zb) / 2 + 0.5)
                scan["n"] += 1
                scan[cls_s if st_s == "valid" else "none"] += 1
                if st_s == "valid":
                    r_ = out_s["engagedLength_m"] / out_s["basePitch_m"]
                    if r_ < scan["least"][0]:
                        scan["least"] = (r_, (za, zb, phi_deg))
    emit(f"[G02 range] full-depth pairs of the proposed controls with the centres spread by 0.5 module, the control's limit"
         f" ({scan['n']} pairs): {scan['engaged']} still engage, {scan['teeth-no-longer-engage']} no longer engage,"
         f" {scan['engagement-at-limit']} sit exactly at the limit, {scan['none']} have no involute contact;"
         f" the smallest engaged length is {scan['least'][0]:.4f} base pitch at z1={scan['least'][1][0]}, z2={scan['least'][1][1]},"
         f" {scan['least'][1][2]:g} deg")
    spread_one = bisect(lambda d: engaged_over_pitch(d) - 1.0, 0.0, 1.5 * m, 200)
    a_lim = a_std + spread_one
    st_, cls, codes, out = g02_solve(m, z1, z2, phi0, 1.0, 1.0, a_lim)
    tr = compare_with_trace("G02-L1", a_lim, out)
    agree("contact", "G02-L1 traced turn is one tooth pitch", (tr["turn_end"] - tr["turn_start"]) / (2 * math.pi / z1), 1.0)
    emit(f"[G02-L1] chapter pair with the centres spread by {mm(spread_one):.4f} mm ({spread_one/m:.4f} module):"
         f" engaged length {mm(out['engagedLength_m']):.5f} mm = base pitch {mm(out['basePitch_m']):.5f} mm:"
         f" {st_}, classification {cls} {codes}")
    fixture("G02-L1", "G02", "limit", "Centres spread until one pair lets go exactly as the next arrives",
            g02_inputs(a_lim), st_, out, classification=cls, diagnostics=codes,
            methods=["A: closed-form tip crossings with the spread found by bisection",
                     "B: traced contact of the two flanks: the pinion turns one tooth pitch between first and last contact"],
            tolerance=TOL["contact"])
    a_far = a_std + 3.0 * MM
    st_, cls, codes, out = g02_solve(m, z1, z2, phi0, 1.0, 1.0, a_far)
    compare_with_trace("G02-L2", a_far, out)
    emit(f"[G02-L2] chapter pair with the centres spread by 3.0 mm (0.75 module): engaged length {mm(out['engagedLength_m']):.4f} mm"
         f" is {out['engagedLength_m']/out['basePitch_m']:.4f} of the base pitch: {st_}, classification {cls} {codes}")
    fixture("G02-L2", "G02", "limit", "Centres spread so far that each pair lets go before the next arrives",
            g02_inputs(a_far), st_, out, classification=cls, diagnostics=codes,
            methods=["A: closed-form tip crossings", "B: traced contact of the two flanks"], tolerance=TOL["contact"])
    a_gone = a_std + 8.5 * MM
    st_, cls, codes, out = g02_solve(m, z1, z2, phi0, 1.0, 1.0, a_gone)
    geo = g02_geometry(m, z1, z2, phi0, 1.0, 1.0, a_gone)
    p = (geo["xp"], 0.0)
    u = (math.sin(geo["phi_op"]), math.cos(geo["phi_op"]))
    hit2 = circle_line((a_gone, 0.0), geo["ra2"], p, u)      # the driven tip circle: contact could begin at its first crossing
    hit1 = circle_line((0.0, 0.0), geo["ra1"], p, u)         # the driver's tip circle: contact would end at its second crossing
    agree("closed", "G02-L3 driven tip crossing", geo["s_k"], hit2[0], a_gone)
    agree("closed", "G02-L3 driver tip crossing", geo["s_l"], hit1[1], a_gone)
    agree("exact", "G02-L3 the crossings are in the wrong order", hit2[0] > hit1[1], True)
    a_zero = bisect(lambda d: (lambda g: g["s_l"] - g["s_k"])(g02_geometry(m, z1, z2, phi0, 1.0, 1.0, a_std + d)), 0.0, 10 * MM, 200)
    emit(f"[G02-L3] chapter pair with the centres spread by 8.5 mm: the driven tip circle first meets the line of action"
         f" {mm(geo['s_k']):+.4f} mm from P, after the driver's tip circle has left it at {mm(geo['s_l']):+.4f} mm:"
         f" {st_} {codes} (the engaged length falls to zero at a spread of {mm(a_zero):.4f} mm;"
         f" the tip circles themselves separate at {mm(geo['ra1'] + geo['ra2'] - a_std):.1f} mm)")
    fixture("G02-L3", "G02", "limit", "Centres spread so far that the flanks never touch on the line of action",
            g02_inputs(a_gone), st_, out, classification=cls, diagnostics=codes,
            methods=["A: closed-form tip crossings", "B: the two tip circles intersected with the line of action as vectors"],
            tolerance=TOL["closed"])

    # --- queries of the swept model
    for fid, purpose, a, turn_deg in (
            ("G02-Q1", "Query: chapter pair at standard centres, 6 degrees after pitch-point contact", a_std, 6.0),
            ("G02-Q2", "Query: centres spread by 1.5 mm, 4 degrees before pitch-point contact", a_std + 1.5 * MM, -4.0)):
        turn = turn_deg * DEG
        st_, codes, q = g02_query(m, z1, z2, phi0, 1.0, 1.0, a, turn)
        mesh = Mesh(rb1, rb2, a, phi0)
        th_p = mesh.theta_pitch()
        c0, c1_ = mesh.contact(th_p), mesh.contact(th_p + turn)
        for i, ax in enumerate("xy"):
            agree("contact", f"{fid} contact point {ax}", q["contactPoint_m"][i], c1_["point"][i], a)
        agree("contact", fid + " wheel angle", q["drivenAngle_rad"], c1_["theta2"] - c0["theta2"], 1.0)
        agree("contact", fid + " roll angle 1", q["rollAngle1_rad"], c1_["t1"], 1.0)
        agree("contact", fid + " roll angle 2", q["rollAngle2_rad"], c1_["t2"], 1.0)
        nd = q["commonNormalDirection"]
        agree("contact", fid + " common normal direction", abs(nd[0] * c1_["normal"][1] - nd[1] * c1_["normal"][0]), 0.0, 1.0)
        emit(f"[{fid}] centre distance {mm(a):.1f} mm, turn {turn_deg:+g} deg: contact ({mm(q['contactPoint_m'][0]):.4f},"
             f" {mm(q['contactPoint_m'][1]):.4f}) mm, {mm(q['positionAlongLine_m']):+.4f} mm along the line,"
             f" wheel turned {deg(q['drivenAngle_rad']):+.4f} deg, roll angles {q['rollAngle1_rad']:.6f} and {q['rollAngle2_rad']:.6f} rad")
        fixture(fid, "G02", "query", purpose, g02_inputs(a, query={"turnFromPitchPoint_rad": turn}), st_, q,
                diagnostics=codes,
                methods=["A: contact at P + rb1 turn along the line of action; wheel angle -(z1/z2) turn",
                         "B: Newton solution of the two flanks at that pinion angle"], tolerance=TOL["contact"])
    turn = 25.0 * DEG
    st_, codes, q = g02_query(m, z1, z2, phi0, 1.0, 1.0, a_std, turn)
    tr = trace_contact(m, z1, z2, phi0, 1.0, 1.0, a_std)
    agree("exact", "G02-Q3 beyond the traced last contact", turn > tr["turn_end"], st_ == "infeasible")
    emit(f"[G02-Q3] standard centres, turn +25 deg (last contact is at {deg(tr['turn_end']):+.4f} deg): {st_} {codes}")
    fixture("G02-Q3", "G02", "query", "Query beyond last contact: this pair of flanks is no longer touching",
            g02_inputs(a_std, query={"turnFromPitchPoint_rad": turn}), st_, q, diagnostics=codes,
            methods=["A: turn compared with the closed-form interval", "B: turn compared with the traced last contact"],
            tolerance=0.0)

    # --- centres that cannot be used
    st_, cls, codes, out = g02_solve(m, z1, z2, phi0, 1.0, 1.0, 118 * MM)
    emit(f"[G02-I3] centre distance 118 mm is below rb1 + rb2 = {mm(rb1 + rb2):.4f} mm: {st_} {codes}")
    fixture("G02-I3", "G02", "invalid", "Centres closer than the sum of the base radii: no line of action",
            g02_inputs(118 * MM), st_, out, diagnostics=codes,
            methods=["cos(phi') = (rb1 + rb2)/a' would exceed 1"])
    st_, cls, codes, out = g02_solve(m, z1, z2, phi0, 1.0, 1.0, 125 * MM)
    emit(f"[G02-I4] centre distance 125 mm is below the standard {mm(a_std):.1f} mm: {st_} {codes}"
         f" (teeth of standard thickness would jam; a one-flank model cannot show that, so it makes no claim)")
    fixture("G02-I4", "G02", "invalid", "Centres closer than standard: outside what a one-flank model can judge",
            g02_inputs(125 * MM), st_, out, diagnostics=codes, methods=["scope rule of plan section 3.2"])


PHI_MIN, PHI_MAX = 10 * DEG, 30 * DEG     # model domain of the pressure angle
K_MAX = 1.5                                # model domain of the addendum coefficient
Z_MAX_MODEL = 500


def pair_input_codes(m, z1, z2, phi, k1, k2):
    """Validation shared by G02, G03 and G04 for an external spur pair (rules of plan section 4.5)."""
    codes = []
    if not (isinstance(m, (int, float)) and math.isfinite(m) and m > 0):
        codes.append("module-not-positive")
    for key, z in (("z1", z1), ("z2", z2)):
        if not (isinstance(z, (int, float)) and math.isfinite(z)):
            codes.append(f"{key}-not-finite")
        elif not is_int(z):
            codes.append(f"{key}-not-integer")
        elif z < Z_MIN_MODEL or z > Z_MAX_MODEL:
            codes.append(f"{key}-out-of-range")
    if not (isinstance(phi, (int, float)) and math.isfinite(phi) and PHI_MIN - 1e-12 <= phi <= PHI_MAX + 1e-12):
        codes.append("pressure-angle-out-of-range")
    for k in (k1, k2):
        if not (isinstance(k, (int, float)) and math.isfinite(k) and k > 0):
            if "addendum-not-positive" not in codes:
                codes.append("addendum-not-positive")
        elif k > K_MAX and "addendum-out-of-range" not in codes:
            codes.append("addendum-out-of-range")
    return codes


def g02_geometry(m, z1, z2, phi0, k1, k2, a=None):
    """Closed forms of the line of action on the operating centre distance a (standard if None).
    s is measured along the line from the pitch point, positive toward the driven gear's base
    circle, which is the way the contact point travels."""
    r1, r2 = m * z1 / 2, m * z2 / 2
    rb1, rb2 = r1 * math.cos(phi0), r2 * math.cos(phi0)
    a_std = r1 + r2
    a = a_std if a is None else a
    phi_op = math.acos((rb1 + rb2) / a)
    pn1, pn2 = rb1 * math.tan(phi_op), rb2 * math.tan(phi_op)
    ra1, ra2 = r1 + k1 * m, r2 + k2 * m
    return {
        "r1": r1, "r2": r2, "rb1": rb1, "rb2": rb2, "ra1": ra1, "ra2": ra2, "a": a, "a_std": a_std,
        "phi_op": phi_op, "pn1": pn1, "pn2": pn2, "xp": a * z1 / (z1 + z2),
        "s_k": -(math.sqrt(ra2 * ra2 - rb2 * rb2) - pn2),    # the driven gear's tip circle
        "s_l": math.sqrt(ra1 * ra1 - rb1 * rb1) - pn1,       # the driver's tip circle
        "pb": math.pi * m * math.cos(phi0),
    }


def g02_solve(m, z1, z2, phi0, k1, k2, a):
    """Status, classification, diagnostics and outputs the G02 mesh model should return.
    The driver (gear 1) is drawn turning counter-clockwise."""
    codes = pair_input_codes(m, z1, z2, phi0, k1, k2)
    if not (isinstance(a, (int, float)) and math.isfinite(a) and a > 0):
        codes.append("centre-distance-not-positive")
    if codes:
        return "invalid-input", None, codes, {}
    r1, r2 = m * z1 / 2, m * z2 / 2
    rb1, rb2 = r1 * math.cos(phi0), r2 * math.cos(phi0)
    a_std = r1 + r2
    tol = 1e-9 * m
    if a <= rb1 + rb2 + tol:
        return "infeasible", None, ["centres-inside-base-circles"], {"sumOfBaseRadii_m": rb1 + rb2}
    if a < a_std - tol:
        return "unsupported", None, ["centres-closer-than-standard"], {"standardCentreDistance_m": a_std}
    g = g02_geometry(m, z1, z2, phi0, k1, k2, a)
    start, end = max(g["s_k"], -g["pn1"]), min(g["s_l"], g["pn2"])
    out = {
        "centres": "standard" if abs(a - a_std) <= tol else "spread",
        "operatingPressureAngle_rad": g["phi_op"], "pitchPointX_m": g["xp"],
        "omega2OverOmega1": -z1 / z2,
        "operatingPitchRadius1_m": g["xp"], "operatingPitchRadius2_m": a - g["xp"],
        "lineOfActionDirection": [math.sin(g["phi_op"]), math.cos(g["phi_op"])],
        "interferencePoint1Distance_m": g["pn1"], "interferencePoint2Distance_m": g["pn2"],
        "drivenTipCrossing_m": g["s_k"], "driverTipCrossing_m": g["s_l"],
        "basePitch_m": g["pb"],
    }
    if end - start <= tol:
        return "infeasible", None, ["no-involute-contact"], out
    out.update({
        "contactStart_m": start, "contactEnd_m": end,
        "contactStartLimitedBy": "driven-tip-circle" if g["s_k"] >= -g["pn1"] else "driver-base-circle",
        "contactEndLimitedBy": "driver-tip-circle" if g["s_l"] <= g["pn2"] else "driven-base-circle",
        "engagedLength_m": end - start,
        "validTurnInterval_rad": [start / rb1, end / rb1],
    })
    rel = (end - start) / g["pb"] - 1.0
    if abs(rel) <= 1e-9:
        return "valid", "engagement-at-limit", ["engagement-at-limit"], out
    if rel < 0:
        return "valid", "teeth-no-longer-engage", ["teeth-no-longer-engage"], out
    return "valid", "engaged", [], out


def g02_query(m, z1, z2, phi0, k1, k2, a, turn):
    """Query of the swept G02 model. turn = angle the driver has turned, in its own direction of
    rotation, since this pair of flanks touched at the pitch point (negative before that)."""
    st, cls, codes, out = g02_solve(m, z1, z2, phi0, k1, k2, a)
    if st != "valid":
        return st, codes, {}
    lo, hi = out["validTurnInterval_rad"]
    if not (lo - 1e-12 <= turn <= hi + 1e-12):
        return "infeasible", ["pair-not-in-contact"], {}
    g = g02_geometry(m, z1, z2, phi0, k1, k2, a)
    u = (math.sin(g["phi_op"]), math.cos(g["phi_op"]))
    s = g["rb1"] * turn
    c = add((g["xp"], 0.0), mul(s, u))
    return "valid", [], {
        "positionAlongLine_m": s, "contactPoint_m": [c[0], c[1]], "commonNormalDirection": [u[0], u[1]],
        "driverAngle_rad": turn, "drivenAngle_rad": -z1 / z2 * turn,
        "rollAngle1_rad": math.tan(g["phi_op"]) + turn,
        "rollAngle2_rad": math.tan(g["phi_op"]) - z1 / z2 * turn,
    }


def trace_contact(m, z1, z2, phi0, k1, k2, a=None):
    """Follow the numerically solved contact point of one tooth pair from the driven gear's tip
    circle to the driver's tip circle. Only the two involute flanks, the two tip circles and the
    two centres are used: no line-of-action formula. Angles are measured from pitch-point contact."""
    r1, r2 = m * z1 / 2, m * z2 / 2
    rb1, rb2 = r1 * math.cos(phi0), r2 * math.cos(phi0)
    ra1, ra2 = r1 + k1 * m, r2 + k2 * m
    a = r1 + r2 if a is None else a
    mesh = Mesh(rb1, rb2, a, phi0)
    o2 = mesh.o2
    phi_op = math.acos((rb1 + rb2) / a)
    th_p = mesh.theta_pitch()
    lo = -(mesh.c1 + phi_op) + 1e-7                       # roll angle of the driver's flank just above zero
    hi = a * math.sin(phi_op) / rb1 - mesh.c1 - phi_op - 1e-7   # roll angle of the driven flank just above zero
    f_start = lambda th: norm(sub(mesh.contact(th)["point"], o2)) - ra2
    f_end = lambda th: norm(mesh.contact(th)["point"]) - ra1
    if not (f_start(lo) > 0 and f_end(hi) > 0):
        raise Mismatch("trace_contact: a tip circle reaches past the end of the line of action")
    th_a = bisect(f_start, lo, hi, 80)
    th_b = bisect(f_end, lo, hi, 80)
    sa, sp, sb = mesh.contact(th_a), mesh.contact(th_p), mesh.contact(th_b)
    p = (a * z1 / (z1 + z2), 0.0)
    sign = lambda x: -1.0 if x < 0 else 1.0
    return {
        "mesh": mesh, "th_p": th_p, "state_start": sa, "state_pitch": sp, "state_end": sb,
        "turn_start": th_a - th_p, "turn_end": th_b - th_p,
        "s_start": sign(th_a - th_p) * norm(sub(sa["point"], p)),
        "s_end": sign(th_b - th_p) * norm(sub(sb["point"], p)),
        "pitch_point": p,
    }


# ----------------------------------------------------------------------------------------------
# G03  path of contact, contact ratio and sliding (external spur pair, standard centres)
def continuity(eps):
    if abs(eps - 1.0) <= 1e-9:
        return "limit"
    return "continuous" if eps > 1.0 else "discontinuous"


def pairs_in_contact(eps):
    """Fewest and most pairs in contact during one mesh cycle, and the share of the cycle spent
    with the larger number: n = floor(eps); n + 1 pairs for the share eps - n, n pairs for the rest."""
    near = round(eps)
    if near >= 1 and abs(eps - near) <= 1e-9:
        return near, near, 0.0
    n = math.floor(eps)
    return n, n + 1, eps - n


def g03_solve(m, z1, z2, phi, k1, k2, w1):
    """Status, classification, diagnostics and outputs the G03 model should return. Gear 1 drives.
    The line-of-action geometry is G02's, taken at the standard centre distance."""
    codes = pair_input_codes(m, z1, z2, phi, k1, k2)
    if not (isinstance(w1, (int, float)) and math.isfinite(w1)):
        codes.append("speed-not-finite")
    if codes:
        return "invalid-input", None, codes, {}
    g = g02_geometry(m, z1, z2, phi, k1, k2)
    rb1, rb2, pb = g["rb1"], g["rb2"], g["pb"]
    approach, recess = -g["s_k"], g["s_l"]
    lim_a, lim_r = g["pn1"], g["pn2"]
    tol = 1e-9 * m
    sense = -1 if w1 < 0 else 1
    w2 = -z1 / z2 * w1 + 0.0
    out = {
        "approachLimit_m": lim_a, "recessLimit_m": lim_r, "basePitch_m": pb, "omega2_rad_s": w2,
        "drivingSense": sense, "lineOfActionDirection": [math.sin(phi), sense * math.cos(phi)],
    }
    bad_a, bad_r = approach > lim_a + tol, recess > lim_r + tol
    if bad_a or bad_r:
        codes = (["interference-on-approach"] if bad_a else []) + (["interference-on-recess"] if bad_r else [])
        reason = " and ".join(codes)
        out["pathOfApproach_m"] = withheld("m", "interference-on-approach") if bad_a else approach
        out["pathOfRecess_m"] = withheld("m", "interference-on-recess") if bad_r else recess
        for key, unit in (("pathOfContact_m", "m"), ("arcOfContact_m", "m"), ("contactRatio", "1"),
                          ("angleOfAction1_rad", "rad"), ("angleOfAction2_rad", "rad"),
                          ("pairsInContactMinimum", "1"), ("pairsInContactMaximum", "1"),
                          ("shareOfCycleAtMaximum", "1")):
            out[key] = withheld(unit, reason)
        events = []
        if bad_a:
            out["approachOverrun_m"] = approach - lim_a
            events.append({"type": "interference-point-reached", "end": "approach",
                           "positionAlongLine_m": -lim_a, "turnFromPitchPoint_rad": -lim_a / rb1})
        if bad_r:
            out["recessOverrun_m"] = recess - lim_r
            events.append({"type": "interference-point-reached", "end": "recess",
                           "positionAlongLine_m": lim_r, "turnFromPitchPoint_rad": lim_r / rb1})
        out["events"] = events
        out["validTurnInterval_rad"] = [-min(approach, lim_a) / rb1, min(recess, lim_r) / rb1]
        return "event-limited", "interference", codes, out
    path = approach + recess
    eps = path / pb
    least, most, share = pairs_in_contact(eps)
    out.update({
        "pathOfApproach_m": approach, "pathOfRecess_m": recess, "pathOfContact_m": path,
        "arcOfContact_m": path / math.cos(phi),
        "angleOfApproach1_rad": approach / rb1, "angleOfRecess1_rad": recess / rb1, "angleOfAction1_rad": path / rb1,
        "angleOfApproach2_rad": approach / rb2, "angleOfRecess2_rad": recess / rb2, "angleOfAction2_rad": path / rb2,
        "contactRatio": eps,
        "pairsInContactMinimum": least, "pairsInContactMaximum": most, "shareOfCycleAtMaximum": share,
        "slidingSpeedAtFirstContact_m_s": abs(w1 - w2) * approach,
        "slidingSpeedAtLastContact_m_s": abs(w1 - w2) * recess,
        "slidingSpeedAtPitchPoint_m_s": 0.0,
        "validTurnInterval_rad": [-approach / rb1, recess / rb1],
    })
    cls = continuity(eps)
    codes = {"limit": ["contact-ratio-at-limit"], "discontinuous": ["contact-ratio-below-one"]}.get(cls, [])
    return "valid", cls, codes, out


def g03_query(m, z1, z2, phi, k1, k2, w1, turn):
    """Query of the swept G03 model at the driver's turn since pitch-point contact (see g02_query)."""
    st, cls, codes, out = g03_solve(m, z1, z2, phi, k1, k2, w1)
    if st not in ("valid", "event-limited"):
        return st, codes, {}
    lo, hi = out["validTurnInterval_rad"]
    if not (lo - 1e-12 <= turn <= hi + 1e-12):
        return "infeasible", ["pair-not-in-contact"], {}
    g = g02_geometry(m, z1, z2, phi, k1, k2)
    sense = out["drivingSense"]
    u = (math.sin(phi), sense * math.cos(phi))
    s = g["rb1"] * turn
    c = add((g["r1"], 0.0), mul(s, u))
    count = sum(1 for j in range(-6, 7)
                if lo * g["rb1"] - 1e-12 <= s + j * g["pb"] <= hi * g["rb1"] + 1e-12)
    w2 = out["omega2_rad_s"]
    return "valid", [], {
        "positionAlongLine_m": s, "contactPoint_m": [c[0], c[1]],
        "slidingSpeed_m_s": abs(w1 - w2) * abs(s), "pairsInContact": count,
        "driverAngle_rad": sense * turn + 0.0, "drivenAngle_rad": -z1 / z2 * sense * turn + 0.0,
    }


def mirror(v):
    """Reflection in the line of centres: the picture for a driver turning clockwise."""
    return (v[0], -v[1] + 0.0)


def flank_pushes(point, outward_normal, w):
    """True if a body turning at w about the origin moves its flank point toward the outside of its
    own material there, which is the only way a flank can push another."""
    return dot(mul(w, kcross(point)), outward_normal) > 0


def g03_trace(m, z1, z2, phi, k1, k2, w1):
    """Method B: the traced contact of trace_contact, with velocities of the two coincident points.
    For a clockwise driver the whole picture is reflected in the line of centres first."""
    tr = trace_contact(m, z1, z2, phi, k1, k2)
    mesh, o2, p = tr["mesh"], tr["mesh"].o2, tr["pitch_point"]
    sense = -1 if w1 < 0 else 1
    put = (lambda v: v) if sense > 0 else mirror
    w2 = -z1 / z2 * w1
    slide = []
    for st in (tr["state_start"], tr["state_end"]):
        c, tangent, normal = put(st["point"]), put(st["tangent"]), put(st["normal"])
        rel = sub(mul(w1, kcross(c)), mul(w2, kcross(sub(c, o2))))
        slide.append((abs(dot(rel, tangent)), dot(rel, normal)))
    c0 = put(tr["state_pitch"]["point"])
    at_pitch = norm(sub(mul(w1, kcross(c0)), mul(w2, kcross(sub(c0, o2)))))
    ca, cb = put(tr["state_start"]["point"]), put(tr["state_end"]["point"])
    travel = sub(cb, ca)
    # Which flank drives. The traced flank of gear 1 gets thinner toward the tip on its counter-clockwise
    # side, so its material lies clockwise of it and its outward normal has a counter-clockwise part.
    st0 = tr["state_pitch"]
    n_out = st0["normal"] if dot(st0["normal"], kcross(st0["point"])) > 0 else mul(-1.0, st0["normal"])
    r_in = norm(involute_parametric(mesh.rb1, 0.2))
    r_out = norm(involute_parametric(mesh.rb1, 0.6))
    ang = lambda t: math.atan2(*reversed(flank(mesh.rb1, mesh.c1, t)))
    thinner_ccw = ang(0.6) < ang(0.2) and r_out > r_in           # polar angle falls as the radius grows
    pushes = flank_pushes(put(st0["point"]), put(n_out), w1 if w1 != 0 else 1.0)
    wrong_side = flank_pushes(mirror(put(st0["point"])), mirror(put(n_out)), w1 if w1 != 0 else 1.0)
    th2 = lambda key: tr[key]["theta2"]
    return {
        "slidingSpeedAtPitchPoint_m_s": at_pitch,
        "pathOfApproach_m": -tr["s_start"], "pathOfRecess_m": tr["s_end"],
        "pathOfContact_m": norm(sub(cb, ca)),
        "angleOfApproach1_rad": -tr["turn_start"], "angleOfRecess1_rad": tr["turn_end"],
        "angleOfAction1_rad": tr["turn_end"] - tr["turn_start"],
        "angleOfApproach2_rad": abs(th2("state_pitch") - th2("state_start")),
        "angleOfRecess2_rad": abs(th2("state_end") - th2("state_pitch")),
        "angleOfAction2_rad": abs(th2("state_end") - th2("state_start")),
        "contactRatio": (tr["turn_end"] - tr["turn_start"]) / (2 * math.pi / z1),
        "arcOfContact_m": m * z1 / 2 * (tr["turn_end"] - tr["turn_start"]),
        "slidingSpeedAtFirstContact_m_s": slide[0][0], "slidingSpeedAtLastContact_m_s": slide[1][0],
        "normalSeparationSpeed": max(abs(slide[0][1]), abs(slide[1][1])),
        "travelDirection": mul(1.0 / norm(travel), travel),
        "flankThinsTowardTip": thinner_ccw, "thisFlankPushes": pushes, "mirrorFlankPushes": wrong_side,
        "trace": tr,
    }


def average_pairs(approach, recess, pb, n=200000):
    """Method C: tooth pairs follow one another one base pitch apart along the line of action.
    Sample one mesh cycle and count how many pairs are between first and last contact."""
    total = 0
    counts = {}
    for i in range(n):
        s0 = -approach + (i + 0.5) / n * pb
        cnt = int(math.floor((recess - s0) / pb)) + 1
        total += cnt
        counts[cnt] = counts.get(cnt, 0) + 1
    least, most = min(counts), max(counts)
    return total / n, counts[most] / n, least, most


def pairs_by_tip_circles(tr, z1, turn, ra1, ra2):
    """Count the tooth pairs touching at one instant: step the traced flank pair by whole tooth
    pitches and keep each copy whose contact point lies inside both tip circles."""
    mesh = tr["mesh"]
    lo = -(mesh.c1 + math.acos((mesh.rb1 + mesh.rb2) / mesh.a)) + 1e-9
    hi = mesh.a * math.sin(math.acos((mesh.rb1 + mesh.rb2) / mesh.a)) / mesh.rb1 - mesh.c1 - math.acos((mesh.rb1 + mesh.rb2) / mesh.a) - 1e-9
    count = 0
    for j in range(-6, 7):
        th = tr["th_p"] + turn + j * 2 * math.pi / z1
        if lo <= th <= hi:
            c = mesh.contact(th)["point"]
            if norm(c) <= ra1 + 1e-12 and norm(sub(c, mesh.o2)) <= ra2 + 1e-12:
                count += 1
    return count


def g03_compare(fid, m, z1, z2, phi, k1, k2, w1, out):
    """Methods B and C for a pair without interference. Returns the traced result and the sampled count."""
    b_ = g03_trace(m, z1, z2, phi, k1, k2, w1)
    L = m * (z1 + z2) / 2
    for key in ("pathOfApproach_m", "pathOfRecess_m", "pathOfContact_m", "arcOfContact_m"):
        agree("contact", f"{fid} {key}", out[key], b_[key], L)
    for key in ("contactRatio", "angleOfAction1_rad", "angleOfApproach1_rad", "angleOfRecess1_rad",
                "angleOfAction2_rad", "angleOfApproach2_rad", "angleOfRecess2_rad"):
        agree("contact", f"{fid} {key}", out[key], b_[key], 1.0)
    vs = max(abs(w1) * m * z1 / 2, 1e-30)
    if w1 != 0:
        agree("contact", fid + " sliding first", out["slidingSpeedAtFirstContact_m_s"], b_["slidingSpeedAtFirstContact_m_s"], vs)
        agree("contact", fid + " sliding last", out["slidingSpeedAtLastContact_m_s"], b_["slidingSpeedAtLastContact_m_s"], vs)
        agree("contact", fid + " no separation along the normal", b_["normalSeparationSpeed"], 0.0, vs)
        agree("contact", fid + " no sliding at the pitch point", b_["slidingSpeedAtPitchPoint_m_s"], 0.0, vs)
    for i in (0, 1):
        agree("contact", f"{fid} direction of travel of the contact point [{i}]",
              out["lineOfActionDirection"][i], b_["travelDirection"][i], 1.0)
    agree("exact", fid + " the flank narrows toward the tip", b_["flankThinsTowardTip"], True)
    agree("exact", fid + " the flank on this line of action can push", b_["thisFlankPushes"], True)
    agree("exact", fid + " the flank on the mirror-image line cannot", b_["mirrorFlankPushes"], False)
    avg, share_most, least, most = average_pairs(b_["pathOfApproach_m"], b_["pathOfRecess_m"], out["basePitch_m"])
    agree("count", fid + " average pairs in contact", avg, out["contactRatio"])
    if out["pairsInContactMinimum"] != out["pairsInContactMaximum"]:
        agree("exact", fid + " fewest pairs in contact", least, out["pairsInContactMinimum"])
        agree("exact", fid + " most pairs in contact", most, out["pairsInContactMaximum"])
        agree("count", fid + " share of the cycle with the larger number of pairs", share_most, out["shareOfCycleAtMaximum"], 1.0)
    return b_, (avg, share_most, least, most)


def g03_inputs(m, z1, z2, phi, k1, k2, w1, **extra):
    return {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": phi,
            "addendumCoefficient1": k1, "addendumCoefficient2": k2, "omega1_rad_s": w1, **extra}


G03_METHODS = ["A: closed forms on G02's line-of-action geometry",
               "B: numerically solved contact of two involute flanks traced from the driven gear's "
               "tip circle to the driver's, with the velocities of the two coincident points",
               "C: sampled count of tooth pairs in contact over one mesh cycle"]


def g03_block():
    head("G03  Path of contact, contact ratio and sliding (external spur pair)")
    emit("Gear 1 drives. Contact begins on the side the driver's teeth come from and ends on the side they leave by.")
    emit("Driver counter-clockwise: the line of action runs from N1 below the line of centres up to N2 above it;")
    emit("driver clockwise: the other flanks drive, on the mirror-image line. Lengths and speeds are the same.")
    cases = [
        ("G03-F1", "nominal", "Chapter pair at 750 rev/min", 4 * MM, 18, 45, 20.0, 1.0, 1.0, 750.0),
        ("G03-F2", "nominal", "Solved-problem pair", 6 * MM, 21, 56, 20.0, 1.0, 1.0, 480.0),
        ("G03-F3", "nominal", "Practice pair with stub teeth (addendum 0.8 module)", 3 * MM, 16, 40, 20.0, 0.8, 0.8, 1200.0),
        ("G03-F4", "nominal", "Practice pair at 25 degrees", 5 * MM, 20, 32, 25.0, 1.0, 1.0, 600.0),
        ("G03-F5", "property", "A pair with a contact ratio above 2: two or three pairs share the drive",
         2 * MM, 40, 80, 14.5, 1.0, 1.0, 900.0),
        ("G03-F6", "property", "Chapter pair with the driver turning clockwise: the other flanks drive",
         4 * MM, 18, 45, 20.0, 1.0, 1.0, -750.0),
        ("G03-F7", "zero", "Chapter pair at rest: the geometry is unchanged and every sliding speed is zero",
         4 * MM, 18, 45, 20.0, 1.0, 1.0, 0.0),
    ]
    for fid, kind, purpose, m, z1, z2, phi_deg, k1, k2, n1 in cases:
        phi, w1 = phi_deg * DEG, n1 * RPM
        st, cls, codes, a_ = g03_solve(m, z1, z2, phi, k1, k2, w1)
        if st != "valid":
            raise Mismatch(fid + " was meant to be free of interference")
        b_, (avg, share_most, least, most) = g03_compare(fid, m, z1, z2, phi, k1, k2, w1, a_)
        emit(f"[{fid}] m={mm(m):g} mm z1={z1} z2={z2} phi={phi_deg:g} deg addendum={k1:g}/{k2:g} module n1={n1:g} rev/min"
             f"   status {st}, classification {cls}")
        emit(f"    approach={mm(a_['pathOfApproach_m']):.4f} (limit {mm(a_['approachLimit_m']):.4f})"
             f"  recess={mm(a_['pathOfRecess_m']):.4f} (limit {mm(a_['recessLimit_m']):.4f})"
             f"  path={mm(a_['pathOfContact_m']):.4f} mm  arc={mm(a_['arcOfContact_m']):.4f} mm")
        emit(f"    base pitch={mm(a_['basePitch_m']):.4f} mm  contact ratio={a_['contactRatio']:.5f}"
             f"  angles of approach / recess / action: gear 1 {deg(a_['angleOfApproach1_rad']):.4f} / {deg(a_['angleOfRecess1_rad']):.4f}"
             f" / {deg(a_['angleOfAction1_rad']):.4f} deg, gear 2 {deg(a_['angleOfApproach2_rad']):.4f} / {deg(a_['angleOfRecess2_rad']):.4f}"
             f" / {deg(a_['angleOfAction2_rad']):.4f} deg")
        emit(f"    pairs in contact: {a_['pairsInContactMinimum']} or {a_['pairsInContactMaximum']};"
             f" {a_['pairsInContactMaximum']} pairs for {100*a_['shareOfCycleAtMaximum']:.2f} % of the cycle"
             f"   traced: path={mm(b_['pathOfContact_m']):.4f} mm ratio={b_['contactRatio']:.5f};"
             f" sampled: average {avg:.4f}, {least} to {most} pairs, {most} pairs for {100*share_most:.2f} %")
        emit(f"    sliding speed: first contact {a_['slidingSpeedAtFirstContact_m_s']:.4f} m/s,"
             f" pitch point 0, last contact {a_['slidingSpeedAtLastContact_m_s']:.4f} m/s"
             f"  (n2={rpm(a_['omega2_rad_s']):+.3f} rev/min);"
             f" contact travels along ({a_['lineOfActionDirection'][0]:+.4f}, {a_['lineOfActionDirection'][1]:+.4f})")
        fixture(fid, "G03", kind, purpose, g03_inputs(m, z1, z2, phi, k1, k2, w1),
                st, a_, classification=cls, diagnostics=codes, methods=G03_METHODS, tolerance=TOL["contact"])

    # sliding along the path for the chapter pair (table for the Experiment)
    m, z1, z2, phi, w1 = 4 * MM, 18, 45, 20 * DEG, 750 * RPM
    _, _, _, a_ = g03_solve(m, z1, z2, phi, 1.0, 1.0, w1)
    emit("[G03 table] chapter pair: sliding speed along the path (s measured from the pitch point, + in recess)")
    w2 = -z1 / z2 * w1
    for frac in (-1.0, -0.5, 0.0, 0.5, 1.0):
        s = frac * (a_["pathOfApproach_m"] if frac < 0 else a_["pathOfRecess_m"])
        emit(f"    s={mm(s):+8.4f} mm  sliding speed={(w1 - w2) * abs(s):.4f} m/s")

    emit("[G03 table] chapter pair: contact ratio against pressure angle and addendum")
    for phi_deg in (14.5, 20.0, 25.0):
        row = []
        for k in (1.0, 0.8):
            st, _, codes, c = g03_solve(m, z1, z2, phi_deg * DEG, k, k, w1)
            row.append(f"addendum {k:g} m: " + (f"{c['contactRatio']:.4f}" if st == "valid" else f"not defined {codes}"))
        emit(f"    phi={phi_deg:g} deg  " + "   ".join(row))

    lim = {"n": 0, "above2": 0, "max": (0.0, None)}
    for za in range(12, 61):
        for zb in range(12, 121):
            for phi_deg in (14.5, 20.0, 25.0):
                for j in range(15):
                    k = round(0.5 + 0.05 * j, 2)
                    g = g02_geometry(1.0, za, zb, phi_deg * DEG, k, k)
                    lim["n"] += 1
                    if -g["s_k"] <= g["pn1"] + 1e-9 and g["s_l"] <= g["pn2"] + 1e-9:
                        e = (g["s_l"] - g["s_k"]) / g["pb"]
                        lim["above2"] += 1 if e > 2 else 0
                        if e > lim["max"][0]:
                            lim["max"] = (e, (za, zb, phi_deg, k))
    emit(f"[G03 range] over every setting of the proposed controls ({lim['n']} settings): {lim['above2']} are free of interference"
         f" with a contact ratio above 2; the largest is {lim['max'][0]:.4f} at z1={lim['max'][1][0]}, z2={lim['max'][1][1]},"
         f" {lim['max'][1][2]:g} deg, addendum {lim['max'][1][3]:g} module")

    # limiting case: contact ratio exactly one
    k_star = bisect(lambda k: g03_solve(m, z1, z2, phi, k, k, w1)[3]["contactRatio"] - 1.0, 0.1, 1.0, 200)
    st, cls, codes, a_ = g03_solve(m, z1, z2, phi, k_star, k_star, w1)
    b_, (avg, _, least, most) = g03_compare("G03-L1", m, z1, z2, phi, k_star, k_star, w1, a_)
    agree("contact", "G03-L1 contact ratio one (closed)", a_["contactRatio"], 1.0)
    agree("contact", "G03-L1 contact ratio one (traced)", b_["contactRatio"], 1.0)
    emit(f"[G03-L1] chapter pair with both addenda cut to {k_star:.6f} module ({mm(k_star*m):.4f} mm):"
         f" path={mm(a_['pathOfContact_m']):.5f} mm = base pitch {mm(a_['basePitch_m']):.5f} mm,"
         f" contact ratio={a_['contactRatio']:.9f}  status {st}, classification {cls} {codes}")
    fixture("G03-L1", "G03", "limit", "Contact ratio of exactly one: one pair leaves as the next arrives",
            g03_inputs(m, z1, z2, phi, k_star, k_star, w1), st, a_, classification=cls, diagnostics=codes,
            methods=["A: closed form with the addendum found by bisection"] + G03_METHODS[1:], tolerance=TOL["contact"])
    # below one
    k_low = 0.5
    st, cls, codes, a_ = g03_solve(m, z1, z2, phi, k_low, k_low, w1)
    g03_compare("G03-L2", m, z1, z2, phi, k_low, k_low, w1, a_)
    emit(f"[G03-L2] chapter pair with both addenda cut to {k_low:g} module: contact ratio={a_['contactRatio']:.5f}"
         f"  status {st}, classification {cls} {codes}; pairs in contact {a_['pairsInContactMinimum']} or {a_['pairsInContactMaximum']}"
         f" (for {100*(1-a_['contactRatio']):.2f} % of each pitch no pair is in contact)")
    fixture("G03-L2", "G03", "limit", "Contact ratio below one: the geometry is computed and the drive is flagged",
            g03_inputs(m, z1, z2, phi, k_low, k_low, w1), st, a_, classification=cls, diagnostics=codes,
            methods=G03_METHODS, tolerance=TOL["contact"])

    # interference: the involute path ends at an interference point
    for fid, purpose, zi1, zi2 in (
            ("G03-L3", "Interference on approach: the driven wheel's tip reaches past the driver's interference point", 12, 30),
            ("G03-L4", "Interference on recess: a 60-tooth driver's tip reaches past the 12-tooth driven gear's interference point", 60, 12),
            ("G03-L5", "Interference at both ends: two 12-tooth gears", 12, 12)):
        st, cls, codes, a_ = g03_solve(m, zi1, zi2, phi, 1.0, 1.0, w1)
        g = g02_geometry(m, zi1, zi2, phi, 1.0, 1.0)
        p, u = (g["r1"], 0.0), (math.sin(phi), math.cos(phi))
        # method B: the tip circles intersected with the line of action as vectors, and the feet of the perpendiculars
        hit2 = circle_line((g["a"], 0.0), g["ra2"], p, u)
        hit1 = circle_line((0.0, 0.0), g["ra1"], p, u)
        foot1 = dot(sub((0.0, 0.0), p), u)
        foot2 = dot(sub((g["a"], 0.0), p), u)
        over_a, over_r = foot1 - hit2[0], hit1[1] - foot2
        agree("exact", fid + " which ends interfere",
              (["interference-on-approach"] if over_a > 1e-12 else []) + (["interference-on-recess"] if over_r > 1e-12 else []), codes)
        text = []
        if "approachOverrun_m" in a_:
            agree("closed", fid + " overrun on approach", a_["approachOverrun_m"], over_a, g["a"])
            text.append(f"on approach the formula would give {mm(-g['s_k']):.4f} mm against a limit of {mm(g['pn1']):.4f} mm"
                        f" (past it by {mm(a_['approachOverrun_m']):.4f} mm along the line of action)")
        if "recessOverrun_m" in a_:
            agree("closed", fid + " overrun on recess", a_["recessOverrun_m"], over_r, g["a"])
            text.append(f"on recess the formula would give {mm(g['s_l']):.4f} mm against a limit of {mm(g['pn2']):.4f} mm"
                        f" (past it by {mm(a_['recessOverrun_m']):.4f} mm along the line of action)")
        emit(f"[{fid}] z1={zi1} z2={zi2} m=4 mm full depth: " + "; ".join(text) + f": {st} {codes}")
        emit(f"    the involute contact that does exist: turn {deg(a_['validTurnInterval_rad'][0]):+.4f} to"
             f" {deg(a_['validTurnInterval_rad'][1]):+.4f} deg from pitch-point contact; path, arc, contact ratio and"
             f" pair counts are withheld (status unsupported, with the reason)")
        fixture(fid, "G03", "limit", purpose, g03_inputs(m, zi1, zi2, phi, 1.0, 1.0, w1),
                st, a_, classification=cls, diagnostics=codes,
                methods=["A: closed-form tip crossings compared with rb tan(phi)",
                         "B: tip circles intersected with the line of action as vectors, against the feet "
                         "of the perpendiculars from the two centres"], tolerance=TOL["closed"])

    # queries of the swept model
    _, _, _, a_ = g03_solve(m, z1, z2, phi, 1.0, 1.0, w1)
    queries = [
        ("G03-Q1", "Query: chapter pair half-way through approach", 4 * MM, 18, 45, 20.0, 750.0, -0.5 * a_["angleOfApproach1_rad"]),
        ("G03-Q2", "Query: chapter pair half-way through recess", 4 * MM, 18, 45, 20.0, 750.0, 0.5 * a_["angleOfRecess1_rad"]),
        ("G03-Q3", "Query: the contact-ratio-above-2 pair at pitch-point contact (three pairs touching)", 2 * MM, 40, 80, 14.5, 900.0, 0.0),
        ("G03-Q4", "Query: chapter pair, driver clockwise, half-way through recess", 4 * MM, 18, 45, 20.0, -750.0, 0.5 * a_["angleOfRecess1_rad"]),
    ]
    for fid, purpose, qm, qz1, qz2, phi_deg, n1, turn in queries:
        qphi, qw1 = phi_deg * DEG, n1 * RPM
        st, codes, q = g03_query(qm, qz1, qz2, qphi, 1.0, 1.0, qw1, turn)
        tr = trace_contact(qm, qz1, qz2, qphi, 1.0, 1.0)
        mesh, sense = tr["mesh"], (-1 if qw1 < 0 else 1)
        put = (lambda v: v) if sense > 0 else mirror
        stq = mesh.contact(tr["th_p"] + turn)
        c = put(stq["point"])
        qw2 = -qz1 / qz2 * qw1
        rel = sub(mul(qw1, kcross(c)), mul(qw2, kcross(sub(c, mesh.o2))))
        L = qm * (qz1 + qz2) / 2
        for i, ax in enumerate("xy"):
            agree("contact", f"{fid} contact point {ax}", q["contactPoint_m"][i], c[i], L)
        agree("contact", fid + " sliding speed", q["slidingSpeed_m_s"], abs(dot(rel, put(stq["tangent"]))), abs(qw1) * qm * qz1 / 2)
        agree("contact", fid + " driven angle", q["drivenAngle_rad"], sense * (stq["theta2"] - tr["state_pitch"]["theta2"]), 1.0)
        agree("exact", fid + " pairs in contact", q["pairsInContact"],
              pairs_by_tip_circles(tr, qz1, turn, qm * qz1 / 2 + qm, qm * qz2 / 2 + qm))
        emit(f"[{fid}] {purpose}: turn {deg(turn):+.4f} deg: {mm(q['positionAlongLine_m']):+.4f} mm along the line,"
             f" contact ({mm(q['contactPoint_m'][0]):.4f}, {mm(q['contactPoint_m'][1]):+.4f}) mm,"
             f" sliding {q['slidingSpeed_m_s']:.4f} m/s, {q['pairsInContact']} pairs in contact,"
             f" driver angle {deg(q['driverAngle_rad']):+.4f} deg, driven angle {deg(q['drivenAngle_rad']):+.4f} deg")
        fixture(fid, "G03", "query", purpose,
                g03_inputs(qm, qz1, qz2, qphi, 1.0, 1.0, qw1, query={"turnFromPitchPoint_rad": turn}), st, q, diagnostics=codes,
                methods=["A: contact at P + rb1 turn along the line of action, sliding |w1 - w2| |s|, pairs counted "
                         "one base pitch apart",
                         "B: Newton solution of the two flanks at that angle, velocities of the two coincident "
                         "points, and neighbouring pairs tested against the two tip circles"],
                tolerance=TOL["contact"])
    turn = 20 * DEG
    st, codes, q = g03_query(m, z1, z2, phi, 1.0, 1.0, w1, turn)
    tr = trace_contact(m, z1, z2, phi, 1.0, 1.0)
    agree("exact", "G03-Q5 beyond the traced last contact", turn > tr["turn_end"], st == "infeasible")
    emit(f"[G03-Q5] chapter pair, turn +20 deg (last contact is at {deg(tr['turn_end']):+.4f} deg): {st} {codes}")
    fixture("G03-Q5", "G03", "query", "Query beyond last contact",
            g03_inputs(m, z1, z2, phi, 1.0, 1.0, w1, query={"turnFromPitchPoint_rad": turn}), st, q, diagnostics=codes,
            methods=["A: turn compared with the closed-form interval", "B: turn compared with the traced last contact"],
            tolerance=0.0)

    emit("Invalid inputs:")
    for fid, purpose, k, phi_bad in (("G03-I1", "Zero addendum", 0.0, phi), ("G03-I2", "Negative addendum", -0.5, phi),
                                     ("G03-I3", "Pressure angle outside the model domain", 1.0, 0.0)):
        st, cls, codes, a_ = g03_solve(m, z1, z2, phi_bad, k, 1.0, w1)
        emit(f"[{fid}] addendum coefficient {k:g}, pressure angle {deg(phi_bad):g} deg: {st} {codes}"
             + (" (model domain 10 to 30 deg)" if fid == "G03-I3" else ""))
        fixture(fid, "G03", "invalid", purpose, g03_inputs(m, z1, z2, phi_bad, k, 1.0, w1),
                st, a_, diagnostics=codes, methods=["validation rule of plan section 4.5"])
    # starter hand-check
    restated("closed", "G03-F0", 12.0 / 8.0, 1.5)
    emit("[G03-F0] starter hand-check: path 12 mm over base pitch 8 mm = 1.5; sliding is zero at the pitch point")
    fixture("G03-F0", "G03", "starter-check", "Starter hand-check of the G03 starter specification",
            {"pathOfContact_m": 12 * MM, "basePitch_m": 8 * MM}, "valid",
            {"contactRatio": 1.5, "slidingSpeedAtPitchPoint_m_s": 0.0},
            classification="continuous", methods=["A: quotient"], tolerance=TOL["closed"])


# ----------------------------------------------------------------------------------------------
# G04  interference and minimum teeth
def zmin_closed(g, phi, k):
    """Smallest pinion tooth count (real number) for which the tip of a wheel with g times as many
    teeth and addendum k modules just clears the pinion's interference point. g is the gear ratio:
    teeth of the larger gear over teeth of the smaller, 1 or more."""
    return 2 * k / (math.sqrt(g * g + (1 + 2 * g) * math.sin(phi) ** 2) - g)


def zmin_rack(phi, k):
    return 2 * k / math.sin(phi) ** 2


def interference_geometry(z1, z2, phi, k1, k2):
    """Unit module. Returns how far each tip circle reaches, measured along a radius, past the
    largest circle that still clears the other gear's interference point (positive means
    interference), from coordinates and feet of perpendiculars only: (gear 2's tip, gear 1's tip)."""
    r1, r2 = z1 / 2, z2 / 2
    o1, o2, p = (0.0, 0.0), (r1 + r2, 0.0), (r1, 0.0)
    u = (math.sin(phi), math.cos(phi))
    n1 = add(p, mul(dot(sub(o1, p), u), u))            # foot of the perpendicular from O1
    n2 = add(p, mul(dot(sub(o2, p), u), u))            # foot of the perpendicular from O2
    tip2_excess = (r2 + k2) - norm(sub(n1, o2))
    tip1_excess = (r1 + k1) - norm(sub(n2, o1))
    return tip2_excess, tip1_excess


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


def g04_solve(m, z1, z2, phi, k1, k2):
    """Status, classification, diagnostics and outputs the G04 pair check should return.
    The pinion is the gear with fewer teeth (gear 1 when they are equal); the wheel is the other.
    Which gear drives does not matter to interference, so G04 has no speed input."""
    codes = pair_input_codes(m, z1, z2, phi, k1, k2)
    if codes:
        return "invalid-input", None, codes, {}
    pin = 1 if z1 <= z2 else 2
    r = {1: m * z1 / 2, 2: m * z2 / 2}
    k = {1: k1, 2: k2}
    a = r[1] + r[2]
    largest = {i: math.sqrt((r[i] * math.cos(phi)) ** 2 + (a * math.sin(phi)) ** 2) for i in (1, 2)}
    excess = {i: r[i] + k[i] * m - largest[i] for i in (1, 2)}
    wheel = 3 - pin
    tol = 1e-9 * m
    codes = (["wheel-tip-interference"] if excess[wheel] > tol else []) + \
            (["pinion-tip-interference"] if excess[pin] > tol else [])
    out = {
        "pinionIsGear": pin,
        "wheelTipExcess_m": excess[wheel], "pinionTipExcess_m": excess[pin],
        "largestWheelTipRadius_m": largest[wheel], "largestPinionTipRadius_m": largest[pin],
        "largestWheelAddendum_m": largest[wheel] - r[wheel], "largestPinionAddendum_m": largest[pin] - r[pin],
        "largestContactRatio": (z1 + z2) * math.tan(phi) / (2 * math.pi),
    }
    if codes:
        return "valid", "interference", codes, out
    if max(excess.values()) >= -tol:
        return "valid", "limit", ["interference-at-limit"], out
    return "valid", "clear", [], out


def g04_minimum(gear_ratio, phi, k):
    """Minimum pinion teeth for a gear ratio (larger over smaller) or against a rack ('rack')."""
    codes = []
    if not (isinstance(phi, (int, float)) and PHI_MIN - 1e-12 <= phi <= PHI_MAX + 1e-12):
        codes.append("pressure-angle-out-of-range")
    if not (isinstance(k, (int, float)) and k > 0):
        codes.append("addendum-not-positive")
    if gear_ratio != "rack":
        if not (isinstance(gear_ratio, (int, float)) and math.isfinite(gear_ratio)):
            codes.append("gear-ratio-not-finite")
        elif gear_ratio < 1:
            codes.append("gear-ratio-below-one")
    if codes:
        return "invalid-input", codes, {}
    thr = zmin_rack(phi, k) if gear_ratio == "rack" else zmin_closed(gear_ratio, phi, k)
    return "valid", [], {"thresholdTeeth": thr, "minimumPinionTeeth": math.ceil(thr - 1e-12)}


def g04_block():
    head("G04  Interference and minimum teeth")
    emit("Pinion = the gear with fewer teeth; wheel = the other. Gear ratio G = wheel teeth over pinion teeth, 1 or more.")
    emit("Smallest pinion tooth count that avoids interference in mesh, equal addenda on pinion and wheel.")
    emit("  threshold = closed form (a real number);  ceil = smallest integer above it;")
    emit("  search = first pinion found by testing the geometry tooth count by tooth count;")
    emit("  pair = smallest pair of whole tooth counts with exactly that ratio.")
    ratios = [Fraction(1), Fraction(3, 2), Fraction(2), Fraction(5, 2), Fraction(3), Fraction(4), Fraction(5), Fraction(10)]
    for phi_deg, k in ((14.5, 1.0), (20.0, 1.0), (25.0, 1.0), (20.0, 0.8)):
        phi = phi_deg * DEG
        emit(f"  phi={phi_deg:g} deg, addendum {k:g} module")
        for g in ratios:
            st, codes, out = g04_minimum(float(g), phi, k)
            thr, ceil_a = out["thresholdTeeth"], out["minimumPinionTeeth"]
            search = next(z for z in range(3, 400) if not interferes(z, float(g) * z, phi, k, k))
            agree("exact", f"G04 zmin phi={phi_deg} g={g} k={k}", ceil_a, search)
            pair = next((z, int(g * z)) for z in range(3, 400)
                        if (g * z).denominator == 1 and not interferes(z, int(g * z), phi, k, k))
            first_from_formula = next(z for z in range(ceil_a, 400) if (g * z).denominator == 1)
            agree("exact", f"G04 integer pair phi={phi_deg} g={g} k={k}", pair[0], first_from_formula)
            emit(f"    ratio {str(g):>4}: threshold {thr:8.4f}  ceil {ceil_a:3d}  search {search:3d}  pair {pair[0]}/{pair[1]}")
            out["smallestWholePair"] = [pair[0], pair[1]]
            fixture(f"G04-T-{phi_deg:g}-{k:g}-{g.numerator}_{g.denominator}", "G04", "nominal",
                    "Minimum pinion teeth to avoid interference in mesh, equal addenda",
                    {"pressureAngle_rad": phi, "addendumCoefficient": k, "gearRatio": float(g)},
                    st, out, diagnostics=codes,
                    methods=["A: closed form 2k / (sqrt(G^2 + (1 + 2G) sin^2 phi) - G)",
                             "B: direct search over pinion tooth counts with the interference point "
                             "found as the foot of a perpendicular"], tolerance=0.0)
        st, codes, out = g04_minimum("rack", phi, k)
        thr, ceil_a = out["thresholdTeeth"], out["minimumPinionTeeth"]
        search = next(z for z in range(3, 400) if not rack_interferes(z, phi, k))
        agree("exact", f"G04 rack phi={phi_deg} k={k}", ceil_a, search)
        # the pair formula must tend to the rack formula
        agree("fd", f"G04 rack limit of pair formula phi={phi_deg}", zmin_closed(1e7, phi, k), thr)
        emit(f"    rack     : threshold {thr:8.4f}  ceil {ceil_a:3d}  search {search:3d}")
        fixture(f"G04-R-{phi_deg:g}-{k:g}", "G04", "nominal" if not (phi_deg == 20.0 and k == 1.0) else "starter-check",
                "Minimum pinion teeth against a rack; also the fewest teeth a rack-shaped cutter can cut without undercut"
                + (" (also the G04 starter hand-check)" if phi_deg == 20.0 and k == 1.0 else ""),
                {"pressureAngle_rad": phi, "addendumCoefficient": k, "gearRatio": "rack"},
                st, out, diagnostics=codes,
                methods=["A: closed form 2k / sin^2 phi", "B: direct search with the rack tip line against the interference point",
                         "C: the pair formula at a ratio of ten million"], tolerance=0.0)

    # one pair in detail: largest addendum without interference
    m, z1, z2, phi = 4 * MM, 14, 35, 20 * DEG
    _, _, _, o = g04_solve(m, z1, z2, phi, 1.0, 1.0)
    k2_max, k1_max = o["largestWheelAddendum_m"] / m, o["largestPinionAddendum_m"] / m
    # method B: bisection on the geometric excess
    k2_b = bisect(lambda k: interference_geometry(z1, z2, phi, 1.0, k)[0], 0.1, 3.0, 200)
    k1_b = bisect(lambda k: interference_geometry(z1, z2, phi, k, 1.0)[1], 0.1, 6.0, 200)
    agree("closed", "G04-L1 wheel addendum limit", k2_max, k2_b)
    agree("closed", "G04-L1 pinion addendum limit", k1_max, k1_b)
    g_lim = g02_geometry(m, z1, z2, phi, k1_max, k2_max)
    path_lim = g_lim["s_l"] - g_lim["s_k"]
    agree("closed", "G04-L1 contact ratio with both addenda at the limit", path_lim / g_lim["pb"], o["largestContactRatio"])
    agree("closed", "G04-L1 approach at its limit", -g_lim["s_k"], g_lim["pn1"], g_lim["a"])
    st, cls, codes, out = g04_solve(m, z1, z2, phi, 1.0, k2_max)
    emit(f"[G04-L1] z1={z1} z2={z2} m=4 mm phi=20 deg: largest wheel addendum {mm(k2_max*m):.4f} mm ({k2_max:.5f} module),"
         f" largest pinion addendum {mm(k1_max*m):.4f} mm ({k1_max:.5f} module)")
    emit(f"    with the wheel addendum at its limit the tip passes exactly through the pinion's interference point:"
         f" status {st}, classification {cls} {codes}")
    emit(f"    with both at their limits: path = a sin(phi) = {mm(path_lim):.4f} mm,"
         f" contact ratio {o['largestContactRatio']:.5f} = (z1+z2) tan(phi) / 2 pi")
    fixture("G04-L1", "G04", "limit", "Interference just reached: the wheel tip passes through the interference point",
            {"module_m": m, "z1": z1, "z2": z2, "pressureAngle_rad": phi,
             "addendumCoefficient1": 1.0, "addendumCoefficient2": k2_max},
            st, out, classification=cls, diagnostics=codes,
            methods=["A: largest tip radius = sqrt(rb^2 + a^2 sin^2 phi)", "B: bisection on the foot-of-perpendicular geometry"],
            tolerance=TOL["closed"])
    pair_cases = (
        ("G04-L2", 12, 30, 1.0, 1.0, "Full-depth pair with interference (the pair of G03-L3)"),
        ("G04-L3", 14, 35, 1.0, 1.0, "Full-depth pair with interference"),
        ("G04-L4", 16, 40, 1.0, 1.0, "The smallest whole-number pair of ratio 5:2 that avoids interference in mesh"),
        ("G04-L5", 18, 45, 1.0, 1.0, "Chapter pair: no interference"),
        ("G04-L6", 60, 12, 1.0, 1.0, "The larger gear listed first (the pair of G03-L4): its tip is still the wheel's tip"),
        ("G04-L7", 12, 12, 1.0, 1.0, "Two equal small gears (the pair of G03-L5): both tips interfere"),
        ("G04-L8", 13, 14, 1.2, 0.8, "Unequal addenda: only the pinion's tip interferes"),
    )
    for fid, kz1, kz2, ka1, ka2, purpose in pair_cases:
        st, cls, codes, out = g04_solve(m, kz1, kz2, phi, ka1, ka2)
        e2, e1 = interference_geometry(kz1, kz2, phi, ka1, ka2)       # unit module: gear 2's tip, gear 1's tip
        wheel_b, pinion_b = (e2, e1) if out["pinionIsGear"] == 1 else (e1, e2)
        agree("closed", fid + " wheel tip excess, closed form against feet of perpendiculars", out["wheelTipExcess_m"], wheel_b * m, m)
        agree("closed", fid + " pinion tip excess, closed form against feet of perpendiculars", out["pinionTipExcess_m"], pinion_b * m, m)
        # the same verdict from G03's measure along the line of action
        g3 = g03_solve(m, kz1, kz2, phi, ka1, ka2, 900 * RPM)
        agree("exact", fid + " G03 and G04 agree on whether the pair interferes", g3[0] == "event-limited", cls == "interference")
        along = []
        if g3[0] == "event-limited":
            along = [f"{key[:-9]} {mm(g3[3][key]):.4f} mm" for key in ("approachOverrun_m", "recessOverrun_m") if key in g3[3]]
        emit(f"[{fid}] z1={kz1} z2={kz2} m=4 mm addenda {ka1:g}/{ka2:g} module (pinion is gear {out['pinionIsGear']}):"
             f" wheel tip passes the largest clear radius by {mm(out['wheelTipExcess_m']):+.4f} mm,"
             f" pinion tip by {mm(out['pinionTipExcess_m']):+.4f} mm (measured along a radius):"
             f" classification {cls} {codes}"
             + (f"; G03 measures the same event along the line of action: {', '.join(along)}" if along else ""))
        fixture(fid, "G04", "limit" if cls == "interference" else "nominal", purpose,
                {"module_m": m, "z1": kz1, "z2": kz2, "pressureAngle_rad": phi,
                 "addendumCoefficient1": ka1, "addendumCoefficient2": ka2},
                st, out, classification=cls, diagnostics=codes,
                methods=["A: tip radius against sqrt(rb^2 + a^2 sin^2 phi)",
                         "B: tip radius against the distance from the gear's centre to the foot of the "
                         "perpendicular on the line of action (sizes compared, not only signs)",
                         "C: G03's tip crossing against rb tan(phi) gives the same verdict"],
                tolerance=TOL["closed"])
    emit("Invalid and infeasible inputs:")
    g = Fraction(5, 2)
    need = g * 15
    nxt = next((z, int(g * z)) for z in range(15, 400) if (g * z).denominator == 1 and not interferes(z, int(g * z), phi, 1.0, 1.0))
    agree("exact", "G04-I1 wheel teeth not whole", need.denominator != 1, True)
    emit(f"[G04-I1] gear ratio 5:2 with a pinion of 15 teeth needs a wheel of {float(need)} teeth: infeasible ['wheel-teeth-not-whole'];"
         f" next whole pair that also clears interference {nxt[0]}/{nxt[1]}")
    fixture("G04-I1", "G04", "limit", "A ratio and a pinion that together need a fractional wheel",
            {"pinionTeeth": 15, "gearRatio": 2.5, "pressureAngle_rad": phi, "addendumCoefficient": 1.0},
            "infeasible", {"wheelTeethRequired": float(need), "nextWholePair": [nxt[0], nxt[1]]},
            diagnostics=["wheel-teeth-not-whole"],
            methods=["rule: G z1 must be a whole number; the next whole pair is found by search"], tolerance=0.0, second="none")
    st, cls, codes, out = g04_solve(m, 18, 45, 45 * DEG, 1.0, 1.0)
    emit(f"[G04-I2] pressure angle 45 deg: {st} {codes} (model domain 10 to 30 deg)")
    fixture("G04-I2", "G04", "invalid", "Pressure angle outside the model domain",
            {"module_m": m, "z1": 18, "z2": 45, "pressureAngle_rad": 45 * DEG, "addendumCoefficient1": 1.0, "addendumCoefficient2": 1.0},
            st, out, diagnostics=codes, methods=["validation rule of plan section 4.5"])
    st, codes, out = g04_minimum(0.4, phi, 1.0)
    emit(f"[G04-I3] gear ratio 0.4 asked of the minimum-teeth formula: {st} {codes} (the gear ratio is larger over smaller)")
    fixture("G04-I3", "G04", "invalid", "A gear ratio below one given to the minimum-teeth formula",
            {"pressureAngle_rad": phi, "addendumCoefficient": 1.0, "gearRatio": 0.4},
            st, out, diagnostics=codes, methods=["validation rule of plan section 4.5"])


# ----------------------------------------------------------------------------------------------
# G05  simple, compound and reverted trains
def stage(z_driver, z_driven, mesh, module_mm, idler=False):
    """One mesh of a train. idler=True says that this stage's driver is the very gear that the
    stage before drove (an idler), not a second gear on the same shaft."""
    return {"zDriver": z_driver, "zDriven": z_driven, "mesh": mesh, "module_m": module_mm * MM,
            "driverIsPreviousDriven": idler}


def stage_centre(s):
    return s["module_m"] * (s["zDriver"] + s["zDriven"]) / 2 if s["mesh"] == "external" \
        else s["module_m"] * (s["zDriven"] - s["zDriver"]) / 2


def g05_solve(stages, w_in, reverted):
    """Status, classification, diagnostics and outputs the G05 train model should return."""
    codes = []
    if not stages:
        return "invalid-input", None, ["no-stage"], {}
    for i, s in enumerate(stages):
        for z in (s["zDriver"], s["zDriven"]):
            if not (isinstance(z, (int, float)) and math.isfinite(z)) or not is_int(z):
                codes.append("teeth-not-integer")
            elif z < Z_MIN_MODEL or z > Z_MAX_MODEL:
                codes.append("teeth-out-of-range")
        if s["mesh"] not in ("external", "internal"):
            codes.append("mesh-unknown")
        if not (s["module_m"] > 0):
            codes.append("module-not-positive")
        if s["driverIsPreviousDriven"]:
            if i == 0:
                codes.append("idler-without-previous-stage")
            elif s["zDriver"] != stages[i - 1]["zDriven"]:
                codes.append("idler-teeth-mismatch")
    if not (isinstance(w_in, (int, float)) and math.isfinite(w_in)):
        codes.append("speed-not-finite")
    if codes:
        return "invalid-input", None, sorted(set(codes)), {}
    for i, s in enumerate(stages):
        if s["mesh"] == "internal" and s["zDriven"] <= s["zDriver"]:
            return "infeasible", None, ["ring-not-larger-than-pinion"], {}
        if s["driverIsPreviousDriven"] and abs(s["module_m"] - stages[i - 1]["module_m"]) > 1e-12 * s["module_m"]:
            return "infeasible", None, ["module-mismatch"], {}
    centres = [stage_centre(s) for s in stages]
    has_idler = any(s["driverIsPreviousDriven"] for s in stages)
    if reverted and (len(stages) != 2 or has_idler):
        return "unsupported", None, ["reverted-needs-two-stages-without-idler"], {}
    same = None
    if len(stages) == 2 and not has_idler:
        same = abs(centres[0] - centres[1]) <= 1e-12 * centres[0]
    if reverted and not same:
        return "infeasible", None, ["centre-distance-mismatch"], {"centreDistances_m": centres}
    speeds = [w_in + 0.0]
    for s in stages:
        speeds.append((-1 if s["mesh"] == "external" else 1) * s["zDriver"] / s["zDriven"] * speeds[-1] + 0.0)
    e = 1.0
    for s in stages:
        e *= (-1 if s["mesh"] == "external" else 1) * s["zDriver"] / s["zDriven"]
    if len(stages) == 1:
        kind = "single-pair"
    elif all(s["driverIsPreviousDriven"] for s in stages[1:]):
        kind = "simple"
    else:
        kind = "compound"
    out = {"trainValue": e, "shaftSpeeds_rad_s": speeds, "omegaOut_rad_s": speeds[-1],
           "centreDistances_m": centres, "trainKind": kind, "stagesShareCentreDistance": same}
    return "valid", "reverted-coaxial" if reverted else "in-line", [], out


def train_exact(stages, n_in):
    """The same product of signed tooth ratios in exact arithmetic (a restated check)."""
    e = Fraction(1)
    shafts = [Fraction(n_in)]
    for s in stages:
        f = Fraction(-s["zDriver"] if s["mesh"] == "external" else s["zDriver"], s["zDriven"])
        e *= f
        shafts.append(shafts[-1] * f)
    return e, shafts


def train_kinematic(stages, w_in):
    """Shaft by shaft from pitch radii: equal pitch-point velocity at each mesh."""
    w = w_in
    for s in stages:
        rd, rn = s["module_m"] * s["zDriver"] / 2, s["module_m"] * s["zDriven"] / 2
        v = w * rd                                      # tangential velocity of the pitch point
        w = -v / rn if s["mesh"] == "external" else v / rn
    return w


def g05_block():
    head("G05  Simple, compound and reverted trains")
    emit("A stage is one mesh. An idler is flagged: that stage's driver is the gear the stage before drove.")
    emit("'reverted' is an input: it asks for the last shaft to lie on the first shaft's axis (two stages, no idler).")
    cases = [
        ("G05-F0", "starter-check", "Starter hand-check: 20 to 40, then 15 to 45",
         [stage(20, 40, "external", 2), stage(15, 45, "external", 2)], 600, False),
        ("G05-F1", "nominal", "Simple train, one idler: 20, 35, 50 in line",
         [stage(20, 35, "external", 3), stage(35, 50, "external", 3, idler=True)], 900, False),
        ("G05-F2", "property", "The same train with a second idler of 28 teeth",
         [stage(20, 35, "external", 3), stage(35, 28, "external", 3, idler=True), stage(28, 50, "external", 3, idler=True)], 900, False),
        ("G05-F3", "nominal", "Compound train: 18 to 54, then 20 to 70",
         [stage(18, 54, "external", 3), stage(20, 70, "external", 4)], 1260, False),
        ("G05-F4", "nominal", "Reverted train, one module: 30 to 75, then 21 to 84",
         [stage(30, 75, "external", 2.5), stage(21, 84, "external", 2.5)], 1500, True),
        ("G05-F5", "nominal", "Reverted train, two modules: 21 to 63 at 4 mm, then 14 to 42 at 6 mm",
         [stage(21, 63, "external", 4), stage(14, 42, "external", 6)], 1350, True),
        ("G05-F6", "nominal", "Compound train whose last mesh is internal: 20 to 50, then 16 into a ring of 80",
         [stage(20, 50, "external", 3), stage(16, 80, "internal", 3)], 1000, False),
        ("G05-F7", "zero", "Compound train of G05-F3 at rest",
         [stage(18, 54, "external", 3), stage(20, 70, "external", 4)], 0, False),
        ("G05-F8", "property", "The stages of G05-L1 asked for as an in-line train: speeds are valid",
         [stage(20, 60, "external", 3), stage(18, 72, "external", 3)], 960, False),
        ("G05-F9", "nominal", "Reverted train whose second mesh is internal: 20 to 40, then 20 into a ring of 80",
         [stage(20, 40, "external", 3), stage(20, 80, "internal", 3)], 1000, True),
    ]
    for fid, kind, purpose, stages, n_in, reverted in cases:
        st, cls, codes, out = g05_solve(stages, n_in * RPM, reverted)
        if st != "valid":
            raise Mismatch(fid + " was meant to be valid")
        e, shafts = train_exact(stages, n_in)
        sc = max(abs(n_in) * RPM, 1.0)
        restated("closed", fid + " output speed, exact fractions", float(shafts[-1]) * RPM, out["omegaOut_rad_s"], sc)
        restated("closed", fid + " output speed, shaft by shaft from radii", train_kinematic(stages, n_in * RPM), out["omegaOut_rad_s"], sc)
        for i, v in enumerate(shafts):
            restated("closed", f"{fid} shaft {i}", float(v) * RPM, out["shaftSpeeds_rad_s"][i], sc)
        restated("closed", fid + " train value", float(e), out["trainValue"], 1.0)
        centres = out["centreDistances_m"]
        emit(f"[{fid}] {purpose}; input {n_in:+d} rev/min; reverted asked: {'yes' if reverted else 'no'};"
             f" status {st}, classification {cls}, {out['trainKind']} train")
        emit("    shaft speeds in order (rev/min): " + ", ".join(f"{float(v):+.4f}" for v in shafts))
        emit(f"    train value = omega_out/omega_in = {e} = {float(e):+.6f}   output {float(shafts[-1]):+.4f} rev/min"
             f"   centre distances (mm): {', '.join(f'{mm(c):.3f}' for c in centres)}"
             + ("" if out["stagesShareCentreDistance"] is None else
                f"   the two stages {'share' if out['stagesShareCentreDistance'] else 'do not share'} one centre distance"))
        if len(stages) == 2 and not any(s["driverIsPreviousDriven"] for s in stages):
            # the condition a1 = a2 in exact arithmetic, each centre distance from its own mesh kind
            exact_c = [Fraction(str(mm(s["module_m"]))).limit_denominator(1000)
                       * (s["zDriver"] + s["zDriven"] if s["mesh"] == "external" else s["zDriven"] - s["zDriver"])
                       for s in stages]
            restated("exact", fid + " equal centre distances, exact against floating point",
                     exact_c[0] == exact_c[1], out["stagesShareCentreDistance"])
            emit(f"    twice the centre distances from tooth counts: {exact_c[0]} and {exact_c[1]} mm"
                 + ("  (the tooth sums differ, the centre distances do not)"
                    if out["stagesShareCentreDistance"] and
                    stages[0]["zDriver"] + stages[0]["zDriven"] != stages[1]["zDriver"] + stages[1]["zDriven"] else ""))
        fixture(fid, "G05", kind, purpose,
                {"stages": stages, "omegaIn_rad_s": n_in * RPM, "reverted": reverted},
                st, out, classification=cls, diagnostics=codes,
                methods=["A: product of signed tooth ratios",
                         "restated check: the same product in exact fractions, and shaft by shaft from pitch radii"],
                tolerance=TOL["closed"], second="restated")

    # reverted train that cannot be assembled
    bad = [stage(20, 60, "external", 3), stage(18, 72, "external", 3)]
    st, cls, codes, out = g05_solve(bad, 960 * RPM, True)
    c1, c2 = out["centreDistances_m"]
    restated("exact", "G05-L1 tooth sums differ and so do the centre distances", (20 + 60) != (18 + 72), abs(c1 - c2) > 1e-12)
    emit(f"[G05-L1] reverted asked, one module 3 mm: 20 to 60, then 18 to 72: tooth sums 80 and 90,"
         f" centre distances {mm(c1):.1f} and {mm(c2):.1f} mm: {st} {codes} (as an in-line train the same gears are G05-F8)")
    fixture("G05-L1", "G05", "limit", "A reverted train whose two stages have different centre distances",
            {"stages": bad, "omegaIn_rad_s": 960 * RPM, "reverted": True},
            st, out, diagnostics=codes, methods=["A: centre distances from radii", "restated check: tooth sums"],
            tolerance=0.0, second="restated")
    three = [stage(18, 54, "external", 3), stage(20, 70, "external", 4), stage(25, 50, "external", 4)]
    st, cls, codes, out = g05_solve(three, 1260 * RPM, True)
    emit(f"[G05-L3] reverted asked of a three-stage train: {st} {codes}")
    fixture("G05-L3", "G05", "limit", "Reverted layout asked of a train that is not two stages without an idler",
            {"stages": three, "omegaIn_rad_s": 1260 * RPM, "reverted": True},
            st, out, diagnostics=codes, methods=["scope rule of plan section 3.5"])

    # three gears meshing in a closed triangle: locked
    za, zb, zc = 20, 30, 40
    loop = Fraction(-za, zb) * Fraction(-zb, zc) * Fraction(-zc, za)
    agree("exact", "G05-L2 loop product is -1 whatever the tooth counts", loop, Fraction(-1))
    emit(f"[G05-L2] three external gears 20, 30, 40 each meshing with the other two: going round the loop"
         f" multiplies the speed by {loop}, so only zero speed fits: infeasible ['locked-loop']")
    fixture("G05-L2", "G05", "limit", "Three external gears in a closed triangle cannot turn",
            {"gears": [20, 30, 40], "meshes": [[0, 1], [1, 2], [2, 0]]},
            "infeasible", {"loopProduct": float(loop)}, diagnostics=["locked-loop"],
            methods=["A: product of the three signed ratios must be +1 for motion"], tolerance=0.0)

    # design search: reverted, one module, both meshes external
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
        restated("exact", fid + " two enumerations", s_a, s_b)
        ordered = sorted(s_a, key=lambda s: (s[0] + s[1], s))
        best = ordered[0]
        # every solution found is fed back through the train model: valid, reverted, and of the target value
        for s in ordered:
            chk = g05_solve([stage(s[0], s[1], "external", 2), stage(s[2], s[3], "external", 2)], 100.0, True)
            restated("exact", f"{fid} solution {s} is a valid reverted train", (chk[0], chk[1]), ("valid", "reverted-coaxial"))
            restated("closed", f"{fid} solution {s} has the target value", chk[3]["trainValue"], float(target))
        emit(f"[{fid}] design: reverted train, one module, both meshes external, train value {target}, every gear {lo} to {hi} teeth:"
             f" {len(s_a)} solutions; smallest tooth sum {best[0]+best[1]}: {best}")
        emit(f"    all solutions in order of tooth sum: {ordered}")
        fixture(fid, "G05", "design", "Reverted train for a target ratio within tooth limits",
                {"targetTrainValue": float(target), "minimumTeeth": lo, "maximumTeeth": hi, "reverted": True,
                 "stages": 2, "meshes": ["external", "external"]},
                "valid", {"numberOfSolutions": len(s_a), "smallestToothSumSolution": list(best),
                          "solutions": [list(s) for s in ordered]},
                methods=["A: enumerate z1, z2, z3; take z4 from the tooth sum; test the ratio exactly",
                         "restated check: enumerate z1, z2, z3; take z4 from the ratio; test the tooth sum",
                         "each solution is also passed back through the train model (a consistency check)"],
                tolerance=0.0, second="restated")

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
            {"targetTrainValue": float(target), "minimumTeeth": lo, "maximumTeeth": hi, "stages": 2, "reverted": False,
             "meshes": ["external", "external"]},
            "infeasible", {"numberOfSolutions": 0}, diagnostics=["no-integer-solution"],
            methods=["A: exhaustive search", "B: 31 is prime, so the second driven gear would need at least 144 teeth"],
            tolerance=0.0)
    emit("Invalid and infeasible inputs:")
    bad_cases = (
        ("G05-I1", "invalid", "Non-integer tooth count in a stage", [stage(20.5, 40, "external", 2)], False),
        ("G05-I2", "invalid", "Zero tooth count in a stage", [stage(20, 0, "external", 2)], False),
        ("G05-I3", "invalid", "Empty train", [], False),
        ("G05-I4", "invalid", "An idler flag on a stage whose driver is not the gear the stage before drove",
         [stage(20, 35, "external", 3), stage(30, 50, "external", 3, idler=True)], False),
        ("G05-I5", "limit", "An idler given a different module from the gear that drives it",
         [stage(20, 35, "external", 3), stage(35, 50, "external", 4, idler=True)], False),
    )
    for fid, kind, purpose, stages, reverted in bad_cases:
        st, cls, codes, out = g05_solve(stages, 600 * RPM, reverted)
        emit(f"[{fid}] {purpose}: {st} {codes}")
        fixture(fid, "G05", kind, purpose, {"stages": stages, "omegaIn_rad_s": 600 * RPM, "reverted": reverted},
                st, out, diagnostics=codes, methods=["validation rule of plan section 4.5"])


# ----------------------------------------------------------------------------------------------
# G06  epicyclic trains
def epi_solve(base, constraints):
    """Method A, the tabular method in exact arithmetic, using every condition given.
    base: member -> turns when the arm is held and the first gear is given +1 turn (row 1).
    Row 2 multiplies row 1 by x; row 3 adds y to every member. constraints: list of
    ('speed', member, value) or ('lock', member, member). The status comes from the rank of the
    whole set of conditions in the two unknowns x and y, not from the first two alone.
    Returns (status, diagnostics, (x, y, speeds) or None)."""
    rows = []
    for c in constraints:
        if c[0] == "speed":
            rows.append((base[c[1]], Fraction(1), Fraction(c[2])))
        else:
            rows.append((base[c[1]] - base[c[2]], Fraction(0), Fraction(0)))
    solution = None
    for i in range(len(rows)):
        for j in range(i + 1, len(rows)):
            (a1, b1, c1), (a2, b2, c2) = rows[i], rows[j]
            det = a1 * b2 - a2 * b1
            if det != 0 and solution is None:
                solution = ((c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det)
    if solution is not None:
        x, y = solution
        if any(a * x + b * y != c for a, b, c in rows):
            return "infeasible", ["conditions-conflict"], None
        speeds = {k: x * v + y for k, v in base.items()}
        return "valid", (["redundant-condition"] if len(rows) > 2 else []), (x, y, speeds)
    # rank below two: every condition says the same thing, or says nothing, or they disagree
    live = [r for r in rows if (r[0], r[1]) != (0, 0)]
    if any(r[2] != 0 for r in rows if (r[0], r[1]) == (0, 0)):
        return "infeasible", ["conditions-conflict"], None
    for r in live[1:]:
        a0, b0, c0 = live[0]
        if r[0] * c0 != a0 * r[2] or r[1] * c0 != b0 * r[2]:
            return "infeasible", ["conditions-conflict"], None
    return "underdetermined", ["needs-two-conditions"], None


def rank_solve(rows, rhs, n, eps=1e-9):
    """Method B's solver: Gauss-Jordan elimination with full row search on a rectangular system
    (floating point). Returns ('valid', x), ('underdetermined', None) or ('infeasible', None) from
    the ranks of the matrix and of the matrix with its right-hand side."""
    mtx = [list(map(float, r)) + [float(b)] for r, b in zip(rows, rhs)]
    scale = max(max(abs(v) for v in r) for r in mtx) or 1.0
    piv_cols = []
    row = 0
    for col in range(n):
        best = max(range(row, len(mtx)), key=lambda r: abs(mtx[r][col]), default=None)
        if best is None or abs(mtx[best][col]) <= eps * scale:
            continue
        mtx[row], mtx[best] = mtx[best], mtx[row]
        pv = mtx[row][col]
        mtx[row] = [v / pv for v in mtx[row]]
        for r in range(len(mtx)):
            if r != row:
                f = mtx[r][col]
                mtx[r] = [v - f * w for v, w in zip(mtx[r], mtx[row])]
        piv_cols.append(col)
        row += 1
        if row == len(mtx):
            break
    if any(abs(r[n]) > eps * scale for r in mtx[row:]):
        return "infeasible", None
    if len(piv_cols) < n:
        return "underdetermined", None
    x = [0.0] * n
    for i, col in enumerate(piv_cols):
        x[col] = mtx[i][n]
    return "valid", x


def epi_rigid_simple(zs, zp, zr, m, constraints):
    """Method B for the sun, planet and ring train: unknowns are the four angular speeds. Two
    equations say that the planet, one rigid body, has the sun's velocity at one mesh point and the
    ring's at the other; the rest are the conditions as given. Nothing of the table is used."""
    rs, rp, rr = m * zs / 2, m * zp / 2, m * zr / 2
    idx = {"s": 0, "r": 1, "c": 2, "p": 3}
    rows = [[rs, 0.0, -(rs + rp), rp],                   # ws rs = wc (rs + rp) - wp rp
            [0.0, rr, -(rs + rp), -rp]]                  # wr rr = wc (rs + rp) + wp rp
    rhs = [0.0, 0.0]
    for c in constraints:
        v = [0.0] * 4
        v[idx[c[1]]] = 1.0
        if c[0] == "lock":
            v[idx[c[2]]] = -1.0
            rhs.append(0.0)
        else:
            rhs.append(float(c[2]))
        # scale the condition rows like the mesh rows so that the rank test is fair
        rows.append([x * rs for x in v])
        rhs[-1] *= rs
    status, x = rank_solve(rows, rhs, 4)
    return status, (None if x is None else {k: x[i] for k, i in idx.items()})


def epi_rigid_two_sun(za, zb, zc, zd, m, constraints):
    """Method B for the two-sun compound planet: unknowns wA, wD, w_arm, w_planets."""
    ra, rb_, rc, rd = (m * z / 2 for z in (za, zb, zc, zd))
    idx = {"A": 0, "D": 1, "arm": 2, "BC": 3}
    rows = [[ra, 0.0, -(ra + rb_), rb_],                 # wA rA = w_arm (rA + rB) - w_BC rB
            [0.0, rd, -(rc + rd), rc]]                   # wD rD = w_arm (rC + rD) - w_BC rC
    rhs = [0.0, 0.0]
    for c in constraints:
        v = [0.0] * 4
        v[idx[c[1]]] = 1.0
        if c[0] == "lock":
            v[idx[c[2]]] = -1.0
            rhs.append(0.0)
        else:
            rhs.append(float(c[2]))
        rows.append([x * ra for x in v])
        rhs[-1] *= ra
    status, x = rank_solve(rows, rhs, 4)
    return status, (None if x is None else {k: x[i] for k, i in idx.items()})


def epi_willis_simple(zs, zp, zr, known):
    """Method C (two given speeds only): the relative-velocity equation in closed form.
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


def epi_classify(first, last, arm):
    """Classification read from the solution, not from how the conditions were worded."""
    if first == 0 and last == 0 and arm == 0:
        return "at-rest"
    if first == last == arm:
        return "locked"
    if arm == 0:
        return "arm-at-rest"
    if first == 0 or last == 0:
        return "planetary"
    return "differential"


def g06_geometry_status(zs, zp, zr):
    for z in (zs, zp, zr):
        if not (isinstance(z, (int, float)) and math.isfinite(z)) or not is_int(z):
            return "invalid-input", ["teeth-not-integer"]
        if z < Z_MIN_MODEL:
            return "invalid-input", ["teeth-out-of-range"]
    if zr != zs + 2 * zp:
        return "infeasible", ["ring-teeth-mismatch"]
    return "valid", []


def planet_assembly(zs, zp, zr, n, k=K_ADD):
    """Two separate questions about n equally spaced planets: can they all be put in mesh, and do
    neighbouring planets clear each other. Neither changes any speed."""
    spaced = (zs + zr) % n == 0
    clear = (zs + zp) * math.sin(math.pi / n) > zp + 2 * k
    codes = ([] if spaced else ["planets-not-equally-spaced"]) + ([] if clear else ["planets-overlap"])
    return {"equallySpaced": spaced, "neighboursClear": clear}, codes


def g06_simple(zs, zp, zr, m, cons, planets=None):
    """Status, classification, diagnostics and outputs of the sun, planet and ring layout.
    cons uses the short member names s, r, c (arm), p."""
    st, codes = g06_geometry_status(zs, zp, zr)
    if st != "valid":
        return st, None, codes, {}, None
    if any(c[0] == "lock" and c[1] == c[2] for c in cons):
        return "invalid-input", None, ["lock-needs-two-members"], {}, None
    base = {"c": Fraction(0), "s": Fraction(1), "p": Fraction(-zs, zp), "r": Fraction(-zs, zr)}
    status, codes, sol = epi_solve(base, cons)
    extra, assembly = [], None
    if planets is not None:
        assembly, extra = planet_assembly(zs, zp, zr, planets)
    if sol is None:
        return status, None, codes, {}, None
    x, y, sp = sol
    out = {"omegaSun_rad_s": float(sp["s"]) * RPM, "omegaRing_rad_s": float(sp["r"]) * RPM,
           "omegaArm_rad_s": float(sp["c"]) * RPM, "omegaPlanet_rad_s": float(sp["p"]) * RPM,
           "tableX_rad_s": float(x) * RPM, "tableY_rad_s": float(y) * RPM}
    if assembly is not None:
        out["assembly"] = assembly
    cls = epi_classify(sp["s"], sp["r"], sp["c"])
    return status, cls, codes + (["locked-train"] if cls == "locked" else []) + extra, out, sol


def g06_block():
    head("G06  Epicyclic trains")
    zs, zp, zr, m = 24, 18, 60, 2.5 * MM
    st, codes = g06_geometry_status(zs, zp, zr)
    emit(f"Simple train of the chapter: sun {zs}, planet {zp}, ring {zr} teeth, module 2.5 mm; ring = sun + 2 planet: {st}")
    base = {"c": Fraction(0), "s": Fraction(1), "p": Fraction(-zs, zp), "r": Fraction(-zs, zr)}
    emit(f"  row 1 of the table (arm held, sun +1 turn): arm 0, sun +1, planet {base['p']}, ring {base['r']}")
    emit("  the classification is read from the solution: at-rest, locked (all turn as one), arm-at-rest,")
    emit("  planetary (sun or ring at rest), differential (none of the three at rest)")
    names = {"s": "sun", "r": "ring", "c": "arm", "p": "planet"}

    def cons_json(cons, nm=names):
        return [{"kind": c[0], "member": nm[c[1]],
                 **({"omega_rad_s": c[2] * RPM} if c[0] == "speed" else {"with": nm[c[2]]})} for c in cons]

    def simple_case(fid, kind, purpose, tz, tm, cons, planets=None, want=None):
        tzs, tzp, tzr = tz
        status, cls, codes_, out, sol = g06_simple(tzs, tzp, tzr, tm, cons, planets)
        inputs = {"layout": "sun-planet-ring", "zSun": tzs, "zPlanet": tzp, "zRing": tzr, "module_m": tm,
                  "constraints": cons_json(cons), **({"planetCount": planets} if planets is not None else {})}
        b_status, b_ = epi_rigid_simple(tzs, tzp, tzr, tm, [(c[0], c[1], (c[2] * RPM if c[0] == "speed" else c[2])) for c in cons])
        agree("exact", fid + " status, table against rigid-body equations", status, b_status)
        if want is not None:
            agree("exact", fid + " status is the one the plan states", status, want)
        methods = ["A: tabular method in exact rational arithmetic, rank of all the conditions",
                   "B: the planet as one rigid body: velocities at its two mesh points, solved with the "
                   "conditions as a linear system in the four speeds"]
        if sol is None:
            emit(f"[{fid}] {purpose}: {status} {codes_}")
            fixture(fid, "G06", kind, purpose, inputs, status, out, diagnostics=codes_, methods=methods, tolerance=0.0)
            return None
        x, y, sp = sol
        sc = max(max(abs(float(v)) for v in sp.values()) * RPM, 1.0)
        for k in "srcp":
            agree("closed", f"{fid} {names[k]} table/rigid body", float(sp[k]) * RPM, b_[k], sc)
        speeds_only = [c for c in cons if c[0] == "speed"]
        if len(cons) == 2 and len(speeds_only) == 2 and speeds_only[0][1] != speeds_only[1][1] \
                and all(c[1] in "src" for c in cons):
            c_ = epi_willis_simple(tzs, tzp, tzr, {c[1]: float(c[2]) * RPM for c in cons})
            for k in "srcp":
                agree("closed", f"{fid} {names[k]} table/relative-velocity equation", float(sp[k]) * RPM, c_[k], sc)
            methods = methods + ["C: relative-velocity equation in closed form"]
        emit(f"[{fid}] {purpose}: x={x}, y={y}  ->  sun {float(sp['s']):+.4f}, ring {float(sp['r']):+.4f},"
             f" arm {float(sp['c']):+.4f}, planet {float(sp['p']):+.4f} rev/min   status {status}, classification {cls}"
             + (f" {codes_}" if codes_ else ""))
        fixture(fid, "G06", kind, purpose, inputs, status, out, classification=cls, diagnostics=codes_,
                methods=methods, tolerance=TOL["closed"])
        return sp

    chapter = (zs, zp, zr)
    cases = [
        ("G06-F1", "nominal", "Ring held, sun driven", [("speed", "r", 0), ("speed", "s", 350)]),
        ("G06-F2", "nominal", "Sun held, arm driven", [("speed", "s", 0), ("speed", "c", 100)]),
        ("G06-F3", "property", "Arm held: an ordinary train with the planet as an idler", [("speed", "c", 0), ("speed", "s", 350)]),
        ("G06-F4", "nominal", "Two inputs: sun and ring both driven", [("speed", "s", 350), ("speed", "r", -70)]),
        ("G06-F5", "limit", "Locked train: sun and ring coupled together, arm driven", [("lock", "s", "r"), ("speed", "c", 120)]),
        ("G06-F6", "zero", "Sun and ring driven so that the arm stands still", [("speed", "s", 350), ("speed", "r", -140)]),
        ("G06-F7", "zero", "Everything at rest: ring held and sun held", [("speed", "r", 0), ("speed", "s", 0)]),
    ]
    for fid, kind, purpose, cons in cases:
        sp = simple_case(fid, kind, purpose, chapter, m, cons, want="valid")
        if fid in ("G06-F1", "G06-F2", "G06-F3"):
            rs_, rp_, rr_ = m * zs / 2, m * zp / 2, m * zr / 2
            v_s, v_c, v_r = (float(sp["s"]) * RPM * rs_, float(sp["c"]) * RPM * (rs_ + rp_), float(sp["r"]) * RPM * rr_)
            agree("closed", fid + " speed line: the planet centre is midway between the two mesh points", v_c, (v_s + v_r) / 2,
                  max(abs(v_s), abs(v_r), 1e-30))
            emit(f"    on one radial line: sun mesh point (radius {mm(rs_):g} mm) {v_s:+.4f} m/s,"
                 f" planet centre ({mm(rs_+rp_):g} mm) {v_c:+.4f} m/s,"
                 f" ring mesh point ({mm(rr_):g} mm) {v_r:+.4f} m/s")

    # a second simple train for the practice problems
    practice = (30, 21, 72)
    agree("exact", "G06 practice train geometry", g06_geometry_status(*practice)[0], "valid")
    for fid, purpose, cons in (
            ("G06-F9", "Practice train (sun 30, planet 21, ring 72): sun held, ring driven", [("speed", "s", 0), ("speed", "r", 255)]),
            ("G06-F10", "Practice train: ring held, arm driven (speed increaser)", [("speed", "r", 0), ("speed", "c", 150)]),
            ("G06-F11", "Practice train: sun and arm driven in opposite senses", [("speed", "s", -240), ("speed", "c", 60)])):
        simple_case(fid, "nominal", purpose, practice, 3 * MM, cons, want="valid")

    # starter hand-check
    b0 = {"c": Fraction(0), "s": Fraction(1), "r": Fraction(-20, 60)}
    status, _, (x, y, sp) = epi_solve(b0, [("speed", "r", 0), ("speed", "s", 400)])
    wc = (20 * 400 + 60 * 0) / 80
    agree("closed", "G06-F0", float(sp["c"]), wc)
    emit(f"[G06-F0] starter hand-check: sun 20, ring 60 (so planet 20), ring held, sun 400 rev/min: arm {float(sp['c']):+.4f} rev/min")
    fixture("G06-F0", "G06", "starter-check", "Starter hand-check of the G06 starter specification",
            {"layout": "sun-planet-ring", "zSun": 20, "zPlanet": 20, "zRing": 60, "module_m": 2 * MM,
             "constraints": [{"kind": "speed", "member": "ring", "omega_rad_s": 0.0},
                             {"kind": "speed", "member": "sun", "omega_rad_s": 400 * RPM}]},
            "valid", {"omegaArm_rad_s": float(sp["c"]) * RPM}, classification="planetary",
            methods=["A: tabular method", "B: relative-velocity equation"], tolerance=TOL["closed"])

    # compound planet: sun A, planet cluster B-C, second sun D, all external
    names2 = {"A": "A", "D": "D", "arm": "arm", "BC": "planets"}

    def two_sun_case(fid, kind, purpose, tz, tm, cons, want):
        za, zb, zc, zd = tz
        agree("exact", fid + " coaxial: zA + zB = zC + zD", za + zb, zc + zd)
        base2 = {"arm": Fraction(0), "A": Fraction(1), "BC": Fraction(-za, zb), "D": Fraction(za * zc, zb * zd)}
        status, codes_, sol = epi_solve(base2, cons)
        b_status, b_ = epi_rigid_two_sun(za, zb, zc, zd, tm, [(c[0], c[1], (c[2] * RPM if c[0] == "speed" else c[2])) for c in cons])
        agree("exact", fid + " status, table against rigid-body equations", status, b_status)
        agree("exact", fid + " status is the one the plan states", status, want)
        e = Fraction(za * zc, zb * zd)
        if e == 1:
            codes_ = codes_ + ["unit-train-value"]
        inputs = {"layout": "two-sun-compound-planet", "zA": za, "zB": zb, "zC": zc, "zD": zd, "module_m": tm,
                  "constraints": cons_json(cons, names2)}
        methods = ["A: tabular method in exact rational arithmetic, rank of all the conditions",
                   "B: the planet cluster as one rigid body: velocities at its two mesh points, solved "
                   "with the conditions as a linear system in the four speeds"]
        emit(f"[{fid}] {purpose}")
        emit(f"    row 1 (arm held, A +1): A +1, B and C {base2['BC']}, D {base2['D']} (the arm-held train value)")
        if sol is None:
            emit(f"    {status} {codes_}")
            fixture(fid, "G06", kind, purpose, inputs, status, {"armHeldTrainValue": float(e)}, diagnostics=codes_,
                    methods=methods, tolerance=0.0)
            return
        x, y, sp = sol
        sc = max(max(abs(float(v)) for v in sp.values()) * RPM, 1.0)
        for k in ("A", "D", "arm", "BC"):
            agree("closed", f"{fid} {k} table/rigid body", float(sp[k]) * RPM, b_[k], sc)
        cls = epi_classify(sp["A"], sp["D"], sp["arm"])
        emit(f"    x={x}, y={y}  ->  A {float(sp['A']):+.4f}, D {float(sp['D']):+.4f}, arm {float(sp['arm']):+.4f},"
             f" planet pair {float(sp['BC']):+.4f} rev/min   status {status}, classification {cls}" + (f" {codes_}" if codes_ else ""))
        fixture(fid, "G06", kind, purpose, inputs, status,
                {"omegaA_rad_s": float(sp["A"]) * RPM, "omegaD_rad_s": float(sp["D"]) * RPM,
                 "omegaArm_rad_s": float(sp["arm"]) * RPM, "omegaPlanets_rad_s": float(sp["BC"]) * RPM,
                 "tableX_rad_s": float(x) * RPM, "tableY_rad_s": float(y) * RPM, "armHeldTrainValue": float(e)},
                classification=cls, diagnostics=codes_, methods=methods, tolerance=TOL["closed"])

    two_sun_case("G06-F8", "nominal", "Compound planet: sun A 40 held, planets B 30 and C 25 on one pin, sun D 45, arm +270 rev/min",
                 (40, 30, 25, 45), 2 * MM, [("speed", "A", 0), ("speed", "arm", 270)], "valid")

    emit("Limiting and invalid cases:")
    simple_case("G06-L1", "limit", "One condition only: the train has two freedoms", chapter, m, [("speed", "s", 350)], want="underdetermined")
    simple_case("G06-L2", "limit", "Two locks and no speed: nothing fixes how fast the locked train turns", chapter, m,
                [("lock", "s", "r"), ("lock", "r", "c")], want="underdetermined")
    simple_case("G06-L3", "limit", "Three conditions that contradict one another: ring held, sun 350 and arm 90 rev/min (the arm must be 100)",
                chapter, m, [("speed", "r", 0), ("speed", "s", 350), ("speed", "c", 90)], want="infeasible")
    st, codes = g06_geometry_status(24, 18, 62)
    emit(f"[G06-L4] sun 24, planet 18, ring 62: ring should be 24 + 2 x 18 = 60: {st} {codes}")
    fixture("G06-L4", "G06", "limit", "Tooth counts that cannot share one centre",
            {"layout": "sun-planet-ring", "zSun": 24, "zPlanet": 18, "zRing": 62, "module_m": m,
             "constraints": cons_json([("speed", "r", 0), ("speed", "s", 350)])}, st, {}, diagnostics=codes,
            methods=["coaxial rule zr = zs + 2 zp for one module"])
    st, codes = g06_geometry_status(24, 18.5, 61)
    emit(f"[G06-L5] planet 18.5 teeth: {st} {codes}")
    fixture("G06-L5", "G06", "invalid", "Non-integer planet tooth count",
            {"layout": "sun-planet-ring", "zSun": 24, "zPlanet": 18.5, "zRing": 61, "module_m": m,
             "constraints": cons_json([("speed", "r", 0), ("speed", "s", 350)])}, st, {}, diagnostics=codes,
            methods=["validation rule of plan section 4.5"])
    simple_case("G06-L6", "property", "A condition given twice, then a second one: sun 350 twice and ring held (solvable; arm 100)",
                chapter, m, [("speed", "s", 350), ("speed", "s", 350), ("speed", "r", 0)], want="valid")
    simple_case("G06-L7", "limit", "One member given two different speeds: sun 350 and sun 0",
                chapter, m, [("speed", "s", 350), ("speed", "s", 0)], want="infeasible")
    two_sun_case("G06-L8", "limit", "Two-sun train whose suns are equal (zA zC = zB zD): A 40 held, B 30, C 30, D 40, arm +270 rev/min",
                 (40, 30, 30, 40), 2 * MM, [("speed", "A", 0), ("speed", "arm", 270)], "valid")
    two_sun_case("G06-L9", "limit", "The same train with A and D both given 100 rev/min: the arm is left free",
                 (40, 30, 30, 40), 2 * MM, [("speed", "A", 100), ("speed", "D", 100)], "underdetermined")

    # equally spaced planets: two separate rules
    emit("[G06 planets] N equally spaced planets: they can all be put in mesh only if (sun + ring)/N is a whole number,")
    emit("    and neighbours clear each other only if (sun + planet) sin(180 deg / N) > planet + 2 (full depth):")
    table = {}
    for n in (2, 3, 4, 5, 6):
        assembly, codes = planet_assembly(zs, zp, zr, n)
        # restated: with the ring held, turning the arm by one planet spacing moves the sun by whole teeth
        sun_turn_in_teeth = Fraction(1, n) * (1 + Fraction(zr, zs)) * zs
        restated("exact", f"G06 planets n={n} spacing", assembly["equallySpaced"], sun_turn_in_teeth.denominator == 1)
        # neighbours from coordinates: two planet centres on the arm circle against two tip radii
        rc_ = (zs + zp) / 2
        c0, c1_ = (rc_, 0.0), (rc_ * math.cos(2 * math.pi / n), rc_ * math.sin(2 * math.pi / n))
        gap = norm(sub(c1_, c0)) - (zp + 2 * K_ADD)
        agree("exact", f"G06 planets n={n} neighbours clear, rule against coordinates", assembly["neighboursClear"], gap > 0)
        table[str(n)] = assembly
        emit(f"    {n} planets: (24 + 60)/{n} = {Fraction(zs+zr, n)} -> {'can be meshed' if assembly['equallySpaced'] else 'cannot be meshed'};"
             f" gap between neighbouring tip circles {gap*mm(m):+.3f} mm -> {'clear' if assembly['neighboursClear'] else 'overlap'}")
    most = max(n for n in range(2, 40) if planet_assembly(zs, zp, zr, n)[0]["neighboursClear"])
    emit(f"    the most planets that clear one another in this train: {most}")
    fixture("G06-P1", "G06", "property", "Which numbers of equally spaced planets can be assembled",
            {"layout": "sun-planet-ring", "zSun": zs, "zPlanet": zp, "zRing": zr, "planetCounts": [2, 3, 4, 5, 6]},
            "valid", {"assemblyByPlanetCount": table, "mostPlanetsThatClear": most},
            methods=["A: (zs + zr) divisible by the number of planets; (zs + zp) sin(pi/N) > zp + 2 ka",
                     "restated check for the spacing rule: sun movement in whole teeth",
                     "B for the clearance rule: distance between two neighbouring planet centres from coordinates"],
            tolerance=0.0)
    simple_case("G06-P2", "limit", "Five planets asked for in the chapter train (ring held, sun 350 rev/min): speeds are unaffected",
                chapter, m, [("speed", "r", 0), ("speed", "s", 350)], planets=5, want="valid")
    wide = (24, 21, 66)
    asm, _ = planet_assembly(*wide, 6)
    rc_ = (wide[0] + wide[1]) / 2
    gap = norm(sub((rc_ * math.cos(math.pi / 3), rc_ * math.sin(math.pi / 3)), (rc_, 0.0))) - (wide[1] + 2 * K_ADD)
    agree("exact", "G06-P3 spacing rule passes", asm["equallySpaced"], True)
    agree("exact", "G06-P3 neighbours overlap, rule against coordinates", asm["neighboursClear"], gap > 0)
    emit(f"    sun 24, planet 21, ring 66 with 6 planets: (24 + 66)/6 = 15 can be meshed, but neighbouring tip circles"
         f" overlap by {-gap*mm(m):.3f} mm at module 2.5 mm")
    simple_case("G06-P3", "limit", "Six planets that pass the spacing rule but overlap one another (sun 24, planet 21, ring 66)",
                wide, m, [("speed", "r", 0), ("speed", "s", 350)], planets=6, want="valid")

    # torques of the ideal train (third activity; draft, see plan section 3.6)
    emit("[G06 torques] ideal train (no friction, steady speed). T = torque applied from outside to each member,")
    emit("    counter-clockwise positive. The three torques sum to zero and the three powers sum to zero.")
    rs, rp, rr = m * zs / 2, m * zp / 2, m * zr / 2
    for fid, purpose, held, driver, t_in, cons in (
            ("G06-X1", "Torques: ring held, +30 N m on the sun at +350 rev/min", "ring", "sun", 30.0, [("speed", "r", 0), ("speed", "s", 350)]),
            ("G06-X2", "Torques: sun held, +40 N m on the arm at +100 rev/min", "sun", "arm", 40.0, [("speed", "s", 0), ("speed", "c", 100)]),
            ("G06-X3", "Torques: arm held, +30 N m on the sun at +350 rev/min", "arm", "sun", 30.0, [("speed", "c", 0), ("speed", "s", 350)])):
        _, _, (x, y, sp) = epi_solve(base, cons)
        w = {"sun": float(sp["s"]) * RPM, "ring": float(sp["r"]) * RPM, "arm": float(sp["c"]) * RPM}
        out_member = ({"sun", "ring", "arm"} - {held, driver}).pop()
        # method A: power in + power out = 0 (the held member does no work), then the torques sum to zero
        t = {driver: t_in}
        t[out_member] = -t_in * w[driver] / w[out_member]
        t[held] = -(t[driver] + t[out_member])
        # method B: free body of one planet. F = tangential force of the sun on the planets (all planets together)
        f = t_in / rs if driver == "sun" else -t_in / (2 * (rs + rp))
        fbd = {"sun": f * rs, "ring": f * rr, "arm": -2 * f * (rs + rp)}
        for k in ("sun", "ring", "arm"):
            agree("closed", f"{fid} torque on the {k}", t[k], fbd[k], abs(t_in))
        emit(f"[{fid}] {purpose}: torque on the sun {t['sun']:+.4f}, ring {t['ring']:+.4f}, arm {t['arm']:+.4f} N m;"
             f" the {held} is held with {t[held]:+.4f} N m; output on the {out_member} at {rpm(w[out_member]):+.4f} rev/min"
             f" (tooth force {abs(f):.2f} N at each mesh, summed over the planets)")
        fixture(fid, "G06", "nominal", purpose + " (draft; third activity)",
                {"layout": "sun-planet-ring", "zSun": zs, "zPlanet": zp, "zRing": zr, "module_m": m,
                 "constraints": cons_json(cons), "torque": {"member": driver, "torque_N_m": t_in}},
                "valid", {"torqueSun_N_m": t["sun"], "torqueRing_N_m": t["ring"], "torqueArm_N_m": t["arm"],
                          "heldMember": held, "holdingTorque_N_m": t[held],
                          "omegaSun_rad_s": w["sun"], "omegaRing_rad_s": w["ring"], "omegaArm_rad_s": w["arm"]},
                classification=epi_classify(sp["s"], sp["r"], sp["c"]),
                methods=["A: the torques sum to zero and the powers sum to zero",
                         "B: tooth forces from a free-body balance of the planet"], tolerance=TOL["closed"])


# ----------------------------------------------------------------------------------------------
# G07  spatial gear types (demonstration level)
def cross3(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def norm3(a):
    return math.sqrt(sum(x * x for x in a))


def classify_axes_products(p1, d1, p2, d2, eps=1e-12):
    """Method A: cross product for parallel, scalar triple product for intersecting. The distance
    between the shafts is |w x d1| / |d1| when they are parallel and |w . (d1 x d2)| / |d1 x d2| otherwise."""
    cx = cross3(d1, d2)
    w = tuple(p2[i] - p1[i] for i in range(3))
    if norm3(cx) < eps:
        return "parallel", norm3(cross3(w, d1)) / norm3(d1)
    gap = abs(sum(w[i] * cx[i] for i in range(3))) / norm3(cx)
    return ("intersecting" if gap < eps else "skew"), gap


def classify_axes_closest(p1, d1, p2, d2, eps=1e-12):
    """Method B: closest approach of the two lines from a 2 x 2 linear solve; for parallel lines,
    the length of the part of w that is at right angles to the shafts."""
    a = sum(x * x for x in d1)
    b = sum(d1[i] * d2[i] for i in range(3))
    c = sum(x * x for x in d2)
    w = tuple(p1[i] - p2[i] for i in range(3))
    d = sum(d1[i] * w[i] for i in range(3))
    e = sum(d2[i] * w[i] for i in range(3))
    den = a * c - b * b
    if abs(den) < eps:
        along = d / a
        return "parallel", norm3(tuple(w[i] - along * d1[i] for i in range(3)))
    s = (b * e - c * d) / den
    t = (a * e - b * d) / den
    gap = norm3(tuple(p1[i] + s * d1[i] - p2[i] - t * d2[i] for i in range(3)))
    return ("intersecting" if gap < eps else "skew"), gap


def g07_bevel(sigma, z1, z2):
    """Pitch cone angles of a bevel pair. atan2 is needed: for a wide shaft angle the second
    argument goes negative, which means a cone angle above 90 degrees (an internal bevel gear)."""
    for z in (z1, z2):
        if not is_int(z):
            return "invalid-input", ["teeth-not-integer"], {}
        if z < Z_MIN_MODEL:
            return "invalid-input", ["teeth-out-of-range"], {}
    if not (isinstance(sigma, (int, float)) and math.isfinite(sigma) and 0 < sigma < math.pi):
        return "invalid-input", ["shaft-angle-out-of-range"], {}
    g1 = math.atan2(math.sin(sigma), z2 / z1 + math.cos(sigma))
    g2 = math.atan2(math.sin(sigma), z1 / z2 + math.cos(sigma))
    limit = math.pi - math.acos(min(z1, z2) / max(z1, z2))     # shaft angle at which the larger gear becomes a crown gear
    out = {"omega2OverOmega1Magnitude": z1 / z2, "largestShaftAngle_rad": limit}
    if max(g1, g2) >= math.pi / 2 - 1e-9:
        return "unsupported", ["crown-or-internal-bevel-not-modelled"], out
    out.update({"pitchConeAngle1_rad": g1, "pitchConeAngle2_rad": g2})
    return "valid", [], out


def g07_block():
    head("G07  Spatial gear types (demonstration level)")
    families = {"parallel": "spur or helical", "intersecting": "bevel", "skew": "worm (or crossed helical)"}
    axes = [
        ("G07-A1", "Two shafts side by side", (0, 0, 0), (0, 0, 1), (0.12, 0, 0), (0, 0, 1)),
        ("G07-A2", "Two shafts that meet at a right angle", (0, 0, 0), (0, 0, 1), (0, 0, 0.05), (1, 0, 0)),
        ("G07-A3", "Two shafts that cross at a right angle without meeting", (0, 0, 0), (0, 0, 1), (0, 0.16, 0), (1, 0, 0)),
        ("G07-A4", "Two shafts that meet at 75 degrees", (0, 0, 0), (1, 0, 0), (0, 0, 0), (math.cos(75 * DEG), math.sin(75 * DEG), 0)),
        ("G07-A5", "Two parallel shafts given by points that are not opposite each other", (0, 0, 0), (0, 0, 2), (0.09, 0.12, 0.4), (0, 0, -1)),
    ]
    for fid, purpose, p1, d1, p2, d2 in axes:
        ka, gap_a = classify_axes_products(p1, d1, p2, d2)
        kb, gap_b = classify_axes_closest(p1, d1, p2, d2)
        agree("exact", fid + " classification", ka, kb)
        agree("closed", fid + " distance between the shafts", gap_a, gap_b, 0.1)
        emit(f"[{fid}] {purpose}: {ka}, distance between the shafts {mm(gap_a):.1f} mm -> {families[ka]}")
        fixture(fid, "G07", "nominal", purpose,
                {"axis1": {"point_m": list(p1), "direction": list(d1)}, "axis2": {"point_m": list(p2), "direction": list(d2)}},
                "valid", {"shaftDistance_m": gap_a + 0.0}, classification=ka,
                methods=["A: cross product and scalar triple product",
                         "B: closest approach of the two lines (distances compared, not only the family)"],
                tolerance=TOL["closed"])

    # helical pair on parallel shafts: helix angle from a required centre distance
    mn, z1, z2, a = 3 * MM, 22, 55, 120 * MM
    cosb = mn * (z1 + z2) / (2 * a)
    beta = math.acos(cosb)
    beta_b = bisect(lambda b: mn * (z1 + z2) / (2 * math.cos(b)) - a, 0.0, 60 * DEG, 200)
    agree("closed", "G07-F1 helix angle", beta, beta_b)
    mt = mn / math.cos(beta)
    d1, d2 = mt * z1, mt * z2
    pt = math.pi * mn / math.cos(beta)                  # transverse pitch from the normal pitch
    restated("closed", "G07-F1 d1", d1, z1 * pt / math.pi)
    restated("closed", "G07-F1 centre distance", (d1 + d2) / 2, a)
    px = math.pi * mn / math.sin(beta)
    restated("closed", "G07-F1 axial pitch", px, pt / math.tan(beta))
    n1 = 1100.0
    a0 = mn * (z1 + z2) / 2
    a45 = a0 / math.cos(45 * DEG)
    emit(f"[G07-F1] helical pair, parallel shafts: normal module 3 mm, z {z1}/{z2}, centre distance 120 mm")
    emit(f"    helix angle {deg(beta):.4f} deg (opposite hands), transverse module {mm(mt):.5f} mm,"
         f" d1={mm(d1):.4f} d2={mm(d2):.4f} mm, axial pitch {mm(px):.4f} mm")
    emit(f"    ratio as for a spur pair: omega2/omega1={-z1/z2:+.4f}; {n1:g} rev/min in gives {-z1/z2*n1:+.4f} rev/min")
    emit(f"    centre distances this pair can have: {mm(a0):.2f} mm at helix angle 0 up to {mm(a45):.3f} mm at 45 deg (the control's limit)")
    fixture("G07-F1", "G07", "nominal", "Helical pair on parallel shafts: helix angle for a required centre distance",
            {"normalModule_m": mn, "z1": z1, "z2": z2, "centreDistance_m": a, "omega1_rad_s": n1 * RPM},
            "valid", {"helixAngle_rad": beta, "transverseModule_m": mt, "pitchDiameter1_m": d1, "pitchDiameter2_m": d2,
                      "axialPitch_m": px, "omega2OverOmega1": -z1 / z2, "omega2_rad_s": -z1 / z2 * n1 * RPM,
                      "smallestCentreDistance_m": a0, "centreDistanceAt45Degrees_m": a45},
            classification="parallel",
            methods=["A: cos(beta) = mn (z1 + z2) / 2a and d = mn z / cos(beta)",
                     "B: bisection on the centre distance for the helix angle",
                     "restated check: diameters and axial pitch from the transverse pitch"],
            tolerance=TOL["closed"])
    emit(f"[G07-L1] the same pair at helix angle zero is a spur pair: centre distance {mm(a0):.2f} mm (the smallest possible)")
    fixture("G07-L1", "G07", "limit", "Helix angle zero: the helical pair becomes a spur pair",
            {"normalModule_m": mn, "z1": z1, "z2": z2, "helixAngle_rad": 0.0},
            "valid", {"centreDistance_m": a0, "transverseModule_m": mn}, classification="spur-limit",
            methods=["A: helical formulas at beta = 0", "restated check: G01 centre distance m (z1 + z2)/2"],
            tolerance=TOL["closed"], second="restated")
    restated("closed", "G07-L1", a0, g01_pair(mn, z1, z2, "external", 20 * DEG, 0.0)["centreDistance_m"])
    emit(f"[G07-I1] the same pair asked to fit 110 mm centres: cos(beta) would be {mn*(z1+z2)/(2*110*MM):.4f} > 1:"
         f" infeasible ['centre-distance-too-small']")
    fixture("G07-I1", "G07", "limit", "A centre distance smaller than the spur centre distance",
            {"normalModule_m": mn, "z1": z1, "z2": z2, "centreDistance_m": 110 * MM},
            "infeasible", {"smallestCentreDistance_m": a0}, diagnostics=["centre-distance-too-small"],
            methods=["cos(beta) > 1"])

    # bevel pairs: pitch cone angles
    for fid, kind, sigma_deg, zb1, zb2, n1, note in (
            ("G07-F2", "nominal", 90.0, 20, 48, 720.0, ""),
            ("G07-F3", "nominal", 75.0, 20, 48, 720.0, ""),
            ("G07-F4", "property", 90.0, 30, 30, 500.0, " (equal gears at a right angle: both 45 degrees)"),
            ("G07-F6", "property", 100.0, 48, 20, 300.0, " (the larger gear drives, on a shaft angle above 90 degrees)"),
            ("G07-F7", "limit", 110.0, 20, 48, 720.0, " (the widest shaft angle the control allows for this pair)")):
        sigma = sigma_deg * DEG
        st, codes, out = g07_bevel(sigma, zb1, zb2)
        g1, g2 = out["pitchConeAngle1_rad"], out["pitchConeAngle2_rad"]
        # method B: the two pitch cones roll on each other, so the relative angular velocity lies along their line of contact
        e1 = (1.0, 0.0)
        e2 = (math.cos(sigma), math.sin(sigma))
        relv = sub(mul(1.0, e1), mul(-zb1 / zb2, e2))
        g1_b = math.atan2(relv[1], relv[0])
        # method C: at one cone distance the pitch radii are in the ratio of the tooth counts
        g1_c = bisect(lambda g: math.sin(g) * zb2 - math.sin(sigma - g) * zb1, 1e-9, sigma - 1e-9, 200)
        agree("closed", fid + " cone angle A/B", g1, g1_b)
        agree("closed", fid + " cone angle A/C", g1, g1_c)
        agree("closed", fid + " the two cone angles add up to the shaft angle", g1 + g2, sigma)
        out["omega2Magnitude_rad_s"] = zb1 / zb2 * n1 * RPM
        emit(f"[{fid}] bevel pair, shaft angle {sigma_deg:g} deg, z {zb1}/{zb2}: pitch cone angles {deg(g1):.4f} and {deg(g2):.4f} deg;"
             f" {n1:g} rev/min in gives {zb1/zb2*n1:.4f} rev/min (size only);"
             f" shaft angles below {deg(out['largestShaftAngle_rad']):.4f} deg keep both cone angles under 90 deg")
        fixture(fid, "G07", kind, "Bevel pair: pitch cone angles" + note,
                {"shaftAngle_rad": sigma, "z1": zb1, "z2": zb2, "omega1_rad_s": n1 * RPM},
                st, out, classification="intersecting", diagnostics=codes,
                methods=["A: gamma1 = atan2(sin Sigma, z2/z1 + cos Sigma), gamma2 = atan2(sin Sigma, z1/z2 + cos Sigma)",
                         "B: direction of the relative angular velocity of the two shafts",
                         "C: bisection on sin(gamma1)/sin(gamma2) = z1/z2"], tolerance=TOL["closed"])
    sigma = 115 * DEG
    st, codes, out = g07_bevel(sigma, 20, 48)
    g2_b = sigma - math.atan2(math.sin(sigma) * 20, 48 + 20 * math.cos(sigma))
    restated("exact", "G07-L2 second cone angle above 90 degrees by a second route", g2_b > math.pi / 2, st == "unsupported")
    emit(f"[G07-L2] bevel pair 20/48 on a shaft angle of 115 deg: the 48-tooth gear's cone angle would be {deg(g2_b):.4f} deg,"
         f" above 90: {st} {codes} (limit {deg(out['largestShaftAngle_rad']):.4f} deg)")
    fixture("G07-L2", "G07", "limit", "A shaft angle so wide that the larger bevel gear would be an internal gear",
            {"shaftAngle_rad": sigma, "z1": 20, "z2": 48}, st, out, diagnostics=codes,
            methods=["A: atan2 form of the cone angle", "restated check: shaft angle minus the other cone angle"],
            tolerance=0.0, second="restated")
    st, codes, out = g07_bevel(0.0, 20, 48)
    emit(f"[G07-I2] bevel pair with shaft angle 0 deg: {st} {codes} (parallel shafts are not a bevel pair)")
    fixture("G07-I2", "G07", "invalid", "Shaft angle zero is not a bevel pair",
            {"shaftAngle_rad": 0.0, "z1": 20, "z2": 48}, st, out, diagnostics=codes,
            methods=["validation rule of plan section 4.5"])

    # worm and wheel
    for fid, kind, purpose, starts, zw, mx, dw, n1 in (
            ("G07-F0", "starter-check", "Starter hand-check: 2-start worm, 40-tooth wheel", 2, 40, None, None, 1000.0),
            ("G07-F5", "nominal", "Worm and wheel: 3 starts, 54 teeth, axial module 5 mm, worm pitch diameter 50 mm",
             3, 54, 5 * MM, 50 * MM, 1440.0)):
        ratio = starts / zw
        out = {"omegaWheelOverOmegaWormMagnitude": ratio, "omegaWheelMagnitude_rad_s": ratio * n1 * RPM}
        line = f"[{fid}] {purpose}: {n1:g} rev/min on the worm gives {ratio*n1:.4f} rev/min on the wheel (size only)"
        if mx is not None:
            px = math.pi * mx
            lead = starts * px
            dg = mx * zw
            lam = math.atan2(lead, math.pi * dw)
            # method B: in one turn the worm thread advances one lead along the wheel's pitch circle
            w_wheel_b = (n1 * RPM) * (lead / (2 * math.pi)) / (dg / 2)
            agree("closed", fid + " wheel speed", ratio * n1 * RPM, w_wheel_b)
            restated("closed", fid + " lead angle", math.tan(lam), starts * mx / dw)
            out.update({"axialPitch_m": px, "lead_m": lead, "wheelPitchDiameter_m": dg, "leadAngle_rad": lam,
                        "centreDistance_m": (dw + dg) / 2, "diameterQuotient": dw / mx})
            line += (f"\n    axial pitch {mm(px):.4f} mm, lead {mm(lead):.4f} mm, lead angle {deg(lam):.4f} deg,"
                     f" wheel pitch diameter {mm(dg):.1f} mm, centre distance {mm((dw+dg)/2):.1f} mm,"
                     f" worm diameter over axial module {dw/mx:g}")
            for q in (8, 20):
                line += f"\n    with the worm diameter at {q} axial modules ({q*mm(mx):g} mm) the lead angle would be" \
                        f" {deg(math.atan2(starts, q)):.4f} deg and the wheel speed the same"
        else:
            restated("closed", fid, ratio * n1, 50.0)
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
    fixture("G07-I5", "G07", "limit", "Wheel driving the worm is outside the demonstration model",
            {"wormStarts": 1, "wheelTeeth": 40, "driver": "wheel"}, "unsupported", {},
            diagnostics=["wheel-driving-worm-not-modelled"], methods=["scope rule of plan section 3.7"])


# ----------------------------------------------------------------------------------------------
def build():
    OUT.clear()
    FIXTURES.clear()
    RESTATED["count"] = 0
    for k in WORST:
        WORST[k] = 0.0
        COUNT[k] = 0
    emit("Chapter 3 (Gears, G01 to G07): reference numbers for the draft master plan")
    emit("Generated by chapters/CH03-gears/reference/ch03_reference.py (Python standard library only).")
    emit("DRAFT PROPOSAL. Newly authored numbers. Not reviewed by faculty. Not taken from any textbook or notes.")
    emit("Convention G-xy-ccw-v1: counter-clockwise positive; speeds compared as omega2/omega1 (signed); gear ratio = larger over smaller;")
    emit("SI inside, mm / deg / rev/min printed.")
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
    by_second = {}
    limiting = {}
    for f in FIXTURES:
        by_topic[f["topic"]] = by_topic.get(f["topic"], 0) + 1
        by_status[f["expected"]["status"]] = by_status.get(f["expected"]["status"], 0) + 1
        by_second[f["secondMethod"]] = by_second.get(f["secondMethod"], 0) + 1
        if f["kind"] in ("limit", "invalid", "zero"):
            limiting[f["topic"]] = limiting.get(f["topic"], 0) + 1
    emit(f"fixtures: {len(FIXTURES)}  " + "  ".join(f"{k} {v}" for k, v in sorted(by_topic.items())))
    emit("of which limiting, invalid or at rest: " + "  ".join(f"{k} {v}" for k, v in sorted(limiting.items()))
         + f"  (total {sum(limiting.values())})")
    emit("expected status: " + "  ".join(f"{k} {v}" for k, v in sorted(by_status.items())))
    emit("second method per fixture: " + "  ".join(f"{k} {v}" for k, v in sorted(by_second.items()))
         + "  (independent = two routes that share no formula; restated = one relation written two ways;"
           " none = a rule applied to an input)")
    emit("two-method comparisons made: " + "  ".join(f"{k} {COUNT[k]}" for k in TOL)
         + f"  (total {sum(COUNT.values())}); every one is inside its tolerance class")
    emit(f"restated checks made (not counted above): {RESTATED['count']}")
    emit("tolerance classes: " + "  ".join(f"{k} {TOL[k]:g}" for k in TOL))
    report = "\n".join(OUT) + "\n"
    run_record = RUN_RECORD_MARK + "\n" + "".join(
        f"  worst relative disagreement, class {k}: {WORST[k]:.3e} (limit {TOL[k]:g})\n" for k in TOL if k != "exact")
    payload = {
        "schema": 2,
        "status": "draft proposal; not an approved fixture set; not derived from any production model",
        "generator": "chapters/CH03-gears/reference/ch03_reference.py",
        "convention": "G-xy-ccw-v1",
        "units": "Keys end in their SI unit (_m, _rad, _rad_s, _m_s, _N_m). Tooth counts are integers. "
                 "Keys without a unit suffix are dimensionless. A withheld quantity is an object "
                 "{valueSI: null, unitSI, status, reason}.",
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
    elif isinstance(a, (dict, list)) or isinstance(b, (dict, list)):
        diffs.append(f"{path}: different kinds of value")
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
              f"{sum(COUNT.values())} two-method comparisons inside their tolerance classes; "
              f"{RESTATED['count']} restated checks")
        print(run_record, end="")
        return 0
    sys.stdout.write(report + run_record)
    return 0


if __name__ == "__main__":
    sys.exit(main())
