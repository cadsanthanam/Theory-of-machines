#!/usr/bin/env python3
"""D01 Slider-crank forces and torque: independent reference numbers.

DRAFT. Written for the topic specification topics/D01-slider-crank-forces-torque/SSOT.md
(revision 0.3). Python 3.11, standard library only. It imports nothing from the
application, from the chapter scripts (chapters/CH06-dynamics/reference/) or from any
other topic's script; it reads one chapter output file only to check that the values
the specification cites from it print the same digits here.

Run:   py -3.11 -B d01_reference.py            (prints the report)
       py -3.11 -B d01_reference.py --write    (also writes d01_reference_output.txt)
       py -3.11 -B d01_reference.py --check    (fails unless the file on disk is identical)

Convention D-xy-ccw-v1 (chapter plan, section 3): O is the crank shaft at the origin; the
stroke line is +x from the shaft toward the piston; the crank angle theta is counter-
clockwise from +x (0 = extended stop, 180 deg = folded stop); the crank speed w >= 0 is
steady; x, v, a of the piston are positive away from the shaft; the gas load F_L and the
piston effort F_P are positive toward the shaft; the inertia force F_I = -m a is positive
away from the shaft; the rod force F_Q is positive in compression; F_N is the force of the
guide on the piston in +y; F_T is the crank-pin effort along the counter-clockwise
tangent; F_R is the radial force on the crank pin toward the shaft; the crank torque T is
positive counter-clockwise. SI units throughout.

Every quantity is found by two routes written separately here:
  route A  closed forms in theta (an algebraic form chosen to differ from the K02 and K06
           specifications), and the rod angle from sin(phi) = (r/l) sin(theta);
  route B  the piston pin found by bisection on the loop |B - A| = l, the velocity and
           acceleration loops solved as 2 x 2 linear systems, and the forces from the
           equilibrium of the piston and the crank pin as vectors;
  route C  (checks only) five-point finite differences of the piston position.
"""

import math
import os
import re
import sys

G0 = 9.80665                      # standard gravity, m/s2
HERE = os.path.dirname(os.path.abspath(__file__))
OUTFILE = os.path.join(HERE, "d01_reference_output.txt")
CHAPTER_OUT = os.path.normpath(os.path.join(
    HERE, "..", "..", "..", "chapters", "CH06-dynamics", "reference", "ch06_reference_output.txt"))

OUT = []
WORST = {}          # quantity -> (largest relative disagreement, tolerance, where)
CITES = []          # (line, printed, ours, same?)
KNOWN = []          # (line, printed, here, why): chapter values this script does not reproduce
FAILS = []
FIX = {}            # fixture id -> record for draft/fixtures.json (--fixtures); filled as lines are printed
WRITTEN = {}        # numbers of the written sections that are not fixtures: {key: {value, unit, line}}


def emit(text=""):
    OUT.append(text)


def header(title):
    emit("")
    emit("=" * 96)
    emit(title)
    emit("=" * 96)


def full(v):
    return f"{(v if v != 0 else 0.0):+.15g}"


def line(label, value, unit=""):
    text = value if isinstance(value, str) else full(value)
    emit(f"  {label:<59}{text}{(' ' + unit) if unit else ''}")


def agree(qty, routes, a, b, scale, tol):
    """Record |a - b| / scale against tol; scale is the natural size of the quantity."""
    rel = abs(a - b) / scale if scale > 0 else abs(a - b)
    ok = rel <= tol
    emit(f"  check {qty} ({routes}): A {full(a)}  B {full(b)}  rel {rel:.1e}  tol {tol:.0e}  "
         f"{'same' if ok else 'DIFFERENT'}")
    prev = WORST.get(qty)
    if prev is None or rel > prev[0]:
        WORST[qty] = (rel, tol)
    if not ok:
        FAILS.append(qty)
    return ok


# --------------------------------------------------------------------------------------
# Fixture recorder (--fixtures): each value is stored when the line that prints it is emitted,
# with that line's number, so draft/fixtures.json never holds a hand-copied value
# --------------------------------------------------------------------------------------

def fx(fid, purpose=None, inputs=None, **extra):
    f = FIX.setdefault(fid, {"id": fid})
    if purpose is not None:
        f["purpose"] = purpose
    if inputs is not None:
        f["inputs"] = inputs
    f.update(extra)
    f.setdefault("expected", {})
    return f


def rec(fid, key, value, unit, scale, rtol=1e-9):
    """Store value (a float, a string or None) against the line just printed."""
    if fid is None:
        return
    entry = {"value": value, "unit": unit, "line": f"d01:L{len(OUT)}"}
    if isinstance(value, float):
        if scale is not None and abs(value) <= rtol * scale:
            entry["value"] = 0.0          # rounding noise (or -0.0) at a stop or a symmetric point
        entry["tolerance"] = {"rtol": rtol, "atol": 1e-12, "scale": scale}
    fx(fid)["expected"][key] = entry


def rec_status(fid, inputs, purpose, status, codes):
    fx(fid, purpose, inputs, status=status, codes=list(codes), statusLine=f"d01:L{len(OUT)}")


def natural(c):
    """Natural scales of 5.1: forces F_L + |W| + m r w^2 (1 + r/l) (at least 1 N), torque that x r,
    work that x 2r, lengths l + r."""
    loads = c.get("FLlist", [c.get("FL", 0.0)])
    r, l, m, w = c["r"], c["l"], c["m"], c["w"]
    F = max(max(abs(f) for f in loads) + abs(m * G0 * math.sin(math.radians(c.get("beta", 0)))) +
            m * r * w * w * (1 + r / l), 1.0)
    return {"N": F, "N m": F * r, "J": 2 * F * r, "m": l + r, "m/rad": l + r, "m/rad2": l + r,
            "m/s": (l + r) * max(w, 1.0), "m/s2": (l + r) * max(w * w, 1.0), "rad": 1.0}


def inputs_of(c, th=None, gas=None):
    d = {"crankRadiusM": c["r"], "rodLengthM": c["l"], "reciprocatingMassKg": c["m"],
         "crankSpeedRadS": c["w"], "strokeElevationDeg": c.get("beta", 0)}
    if gas is not None:
        d["gasLoad"] = gas
    elif "FLlist" in c:
        d["gasLoad"] = {"kind": "per-half-turn", "towardShaftN": list(c["FLlist"])}
    else:
        d["gasLoad"] = {"kind": "force", "towardShaftN": c["FL"]}
    if th is not None:
        d["crankAngleRad"] = th
    return d


# --------------------------------------------------------------------------------------
# Small linear algebra and root finding, written here
# --------------------------------------------------------------------------------------

def solve2(a11, a12, a21, a22, b1, b2):
    """Gaussian elimination with partial pivoting on a 2 x 2 system."""
    if abs(a21) > abs(a11):
        a11, a12, b1, a21, a22, b2 = a21, a22, b2, a11, a12, b1
    f = a21 / a11
    a22p = a22 - f * a12
    b2p = b2 - f * b1
    y = b2p / a22p
    x = (b1 - a12 * y) / a11
    return x, y


def bisect(f, lo, hi, iters=200):
    flo = f(lo)
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        if mid == lo or mid == hi:
            break
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def golden_max(f, lo, hi, iters=200):
    gr = (math.sqrt(5.0) - 1.0) / 2.0
    c = hi - gr * (hi - lo)
    d = lo + gr * (hi - lo)
    fc, fd = f(c), f(d)
    for _ in range(iters):
        if hi - lo < 1e-15:
            break
        if fc > fd:
            hi, d, fd = d, c, fc
            c = hi - gr * (hi - lo)
            fc = f(c)
        else:
            lo, c, fc = c, d, fd
            d = lo + gr * (hi - lo)
            fd = f(d)
    t = 0.5 * (lo + hi)
    return t, f(t)


def grid_then_golden_max(f, lo, hi, n):
    best_i, best = 0, -math.inf
    for i in range(n + 1):
        v = f(lo + (hi - lo) * i / n)
        if v > best:
            best_i, best = i, v
    h = (hi - lo) / n
    a = max(lo, lo + (best_i - 1) * h)
    b = min(hi, lo + (best_i + 1) * h)
    return golden_max(f, a, b)


def simpson(f, a, b, n):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3.0


# --------------------------------------------------------------------------------------
# Kinematics, route A (closed forms) and route B (loop solves)
# --------------------------------------------------------------------------------------

def kin_A(r, l, th):
    """x, dx/dtheta, d2x/dtheta2 in closed form; s = sqrt(l^2 - r^2 sin^2)."""
    st, ct = math.sin(th), math.cos(th)
    s = math.sqrt(l * l - r * r * st * st)
    x = r * ct + s
    x1 = -r * st - r * r * st * ct / s
    s2t = math.sin(2.0 * th)
    x2 = -r * ct - r * r * math.cos(2.0 * th) / s - r ** 4 * s2t * s2t / (4.0 * s ** 3)
    phi = math.asin(r * st / l)
    return x, x1, x2, phi


def pin_B(r, l, th):
    """Piston pin on the stroke line by bisection on |B - A| = l (branch x > r cos)."""
    ax, ay = r * math.cos(th), r * math.sin(th)
    return bisect(lambda x: (x - ax) ** 2 + ay * ay - l * l, ax, ax + l)


def kin_B(r, l, th):
    """Loop route: pose by bisection, then velocity and acceleration loops at w = 1, alpha = 0."""
    ax, ay = r * math.cos(th), r * math.sin(th)
    bx = pin_B(r, l, th)
    dx, dy = bx - ax, -ay                      # rod vector A -> B
    # velocity: vA + w3 k x (B - A) = (vB, 0), with k x (dx, dy) = (-dy, dx); unknowns (vB, w3):
    #   x row  vB + dy w3 = vAx ;  y row  -dx w3 = vAy
    vax, vay = -ay, ax
    vB, w3 = solve2(1.0, dy, 0.0, -dx, vax, vay)
    # acceleration: aA + al3 k x d - w3^2 d = (aB, 0); aA = -(ax, ay)
    aax, aay = -ax, -ay
    aB, al3 = solve2(1.0, dy, 0.0, -dx, aax - w3 * w3 * dx, aay - w3 * w3 * dy)
    return bx, vB, aB, (ax, ay), (bx, 0.0)


def kin_C(r, l, th, h=1e-3):
    """Five-point differences of the route-A position (checks only)."""
    xp = [kin_A(r, l, th + k * h)[0] for k in (-2, -1, 0, 1, 2)]
    d1 = (xp[0] - 8 * xp[1] + 8 * xp[3] - xp[4]) / (12 * h)
    d2 = (-xp[0] + 16 * xp[1] - 30 * xp[2] + 16 * xp[3] - xp[4]) / (12 * h * h)
    return d1, d2


def short_x(r, l, th):
    """Two-term position x ~ l + r cos - r^2 sin^2 / (2 l): its derivatives give the short forms."""
    return l + r * math.cos(th) - r * r * math.sin(th) ** 2 / (2.0 * l)


def short_A(r, l, th):
    n = l / r
    x1 = -r * (math.sin(th) + math.sin(2 * th) / (2 * n))
    x2 = -r * (math.cos(th) + math.cos(2 * th) / n)
    return x1, x2


def short_C(r, l, th, h=1e-3):
    xp = [short_x(r, l, th + k * h) for k in (-2, -1, 0, 1, 2)]
    d1 = (xp[0] - 8 * xp[1] + 8 * xp[3] - xp[4]) / (12 * h)
    d2 = (-xp[0] + 16 * xp[1] - 30 * xp[2] + 16 * xp[3] - xp[4]) / (12 * h * h)
    return d1, d2


# --------------------------------------------------------------------------------------
# Inputs and the force model
# --------------------------------------------------------------------------------------

LIMITS = {"r": (0.02, 0.12), "l": (0.04, 0.30), "w": (0.0, 1000.0), "m": (0.0, 50.0),
          "FL": (-1.0e6, 1.0e6)}


def validate(c):
    codes = []
    if not (LIMITS["r"][0] <= c["r"] <= LIMITS["r"][1]):
        codes.append("D01.crank-out-of-range")
    if not (LIMITS["l"][0] <= c["l"] <= LIMITS["l"][1]):
        codes.append("D01.rod-out-of-range")
    if c["l"] <= c["r"]:
        codes.append("D01.rod-not-longer-than-crank")
    if not (LIMITS["w"][0] <= c["w"] <= LIMITS["w"][1]):
        codes.append("D01.speed-out-of-range")
    if not (LIMITS["m"][0] <= c["m"] <= LIMITS["m"][1]):
        codes.append("D01.mass-out-of-range")
    if not (LIMITS["FL"][0] <= c["FL"] <= LIMITS["FL"][1]):
        codes.append("D01.gas-load-out-of-range")
    if c["beta"] not in (-90, 0, 90):
        codes.append("D01.stroke-direction-unknown")
    return codes


def validate_cylinder(bore, rod=0.0, pressures=()):
    codes = []
    if not (0.01 <= bore <= 0.5):
        codes.append("D01.bore-out-of-range")
    if rod < 0.0 or rod >= bore:
        codes.append("D01.piston-rod-not-smaller-than-bore")
    if any(not (math.isfinite(p) and abs(p) <= 50.0e6) for p in pressures):
        codes.append("D01.pressure-out-of-range")
    return codes


def validate_half_turns(loads):
    """The per-half-turn gas load (revision 0.3): two values over 360 deg or four over 720 deg."""
    codes = []
    if len(loads) not in (2, 4):
        codes.append("D01.half-turn-load-count")
    if any(not (math.isfinite(f) and abs(f) <= LIMITS["FL"][1]) for f in loads):
        codes.append("D01.gas-load-out-of-range")
    return codes


def cycle_span(c):
    return math.pi * len(c["FLlist"]) if "FLlist" in c else 2.0 * math.pi


def half_turn(c, th):
    """Index of the half turn that holds theta: half turn j covers [j pi, (j + 1) pi), theta reduced
    modulo the cycle span; at a stop the half turn that begins there applies."""
    span = cycle_span(c)
    t = math.fmod(th, span)
    if t < 0.0:
        t += span
    j = int(t // math.pi)
    return min(j, len(c["FLlist"]) - 1) if "FLlist" in c else j % 2


def load_at(c, th):
    return c["FLlist"][half_turn(c, th)] if "FLlist" in c else c["FL"]


def forces_at(c, th, route=None):
    """Forces with the gas load that applies at theta (constant, or the half turn's value)."""
    return (route or forces_A)(dict(c, FL=load_at(c, th)), th)


def work_closed(c, a, b):
    """Work of the crank torque from a to b: the sum over the pieces between stops of
    (F_L,k + W)(x(lo) - x(hi)), less the change of (1/2) m v^2 (2.4.10)."""
    if b < a:
        return -work_closed(c, b, a)
    r, l = c["r"], c["l"]
    total, lo = 0.0, a
    k = math.floor(a / math.pi)
    while lo < b:
        hi = min(b, (k + 1) * math.pi)
        if hi > lo:
            F = load_at(c, 0.5 * (lo + hi)) + weight_toward(c)
            total += F * (kin_A(r, l, lo)[0] - kin_A(r, l, hi)[0])
        lo, k = hi, k + 1
    va, vb = c["w"] * kin_A(r, l, a)[1], c["w"] * kin_A(r, l, b)[1]
    return total - 0.5 * c["m"] * (vb * vb - va * va)


def work_simpson(c, a, b, n=2000):
    """Simpson's rule on the vector-route torque, piece by piece between stops."""
    if b < a:
        return -work_simpson(c, b, a, n)
    total, lo = 0.0, a
    k = math.floor(a / math.pi)
    while lo < b:
        hi = min(b, (k + 1) * math.pi)
        if hi > lo:
            Fk = load_at(c, 0.5 * (lo + hi))
            total += simpson(lambda t: forces_B(dict(c, FL=Fk), t)["T"], lo, hi, n)
        lo, k = hi, k + 1
    return total


def weight_toward(c):
    return c["m"] * G0 * math.sin(math.radians(c["beta"]))


def weight_across(c):
    return c["m"] * G0 * math.cos(math.radians(c["beta"]))


def forces_A(c, th):
    r, l, m, w = c["r"], c["l"], c["m"], c["w"]
    x, x1, x2, phi = kin_A(r, l, th)
    a = w * w * x2
    FI = -m * a
    FP = c["FL"] + weight_toward(c) - FI
    FQ = FP / math.cos(phi)
    FN = FP * math.tan(phi)
    FT = FQ * math.sin(th + phi)
    FR = FQ * math.cos(th + phi)
    T = FT * r
    return dict(x=x, v=w * x1, a=a, x1=x1, x2=x2, phi=phi, FI=FI, FP=FP, FQ=FQ, FN=FN,
                FT=FT, FR=FR, T=T, Tvw=-FP * x1, guide=FN + weight_across(c))


def forces_B(c, th):
    """Vector equilibrium: piston (x and y), then the force of the rod on the crank pin."""
    r, l, m, w = c["r"], c["l"], c["m"], c["w"]
    bx, x1, x2, (ax, ay), _ = kin_B(r, l, th)
    a = w * w * x2
    # applied to the piston along x: gas load and weight toward the shaft (-x), and the
    # d'Alembert inertia force -m a; their sum is -F_P
    px = -(c["FL"] + weight_toward(c)) - m * a
    py = -weight_across(c)
    ux, uy = (bx - ax) / l, (0.0 - ay) / l
    # rod pushes the piston with Q u (compression positive); guide pushes with (0, N)
    # Q ux + px = 0 ;  Q uy + N + py = 0
    Q, N = solve2(ux, 0.0, uy, 1.0, -px, -py)
    fx, fy = -Q * ux, -Q * uy          # force of the rod on the crank pin
    T = ax * fy - ay * fx
    FT = fx * (-ay / r) + fy * (ax / r)
    FR = -(fx * ax + fy * ay) / r
    return dict(x=bx, x1=x1, x2=x2, a=a, FQ=Q, guide=N, FN=N - weight_across(c),
                FT=FT, FR=FR, T=T, FP=-px)


def short_forces(c, th):
    r, l, m, w = c["r"], c["l"], c["m"], c["w"]
    x1, x2 = short_A(r, l, th)
    a = w * w * x2
    FP = c["FL"] + weight_toward(c) + m * a
    return dict(a=a, FP=FP, T=-FP * x1)


def reversal_A(c, th):
    """w^2 = -(F_L + W) / (m d2x/dtheta2); None with a reason where no positive root exists."""
    load = c["FL"] + weight_toward(c)
    x2 = kin_A(c["r"], c["l"], th)[2]
    if c["m"] == 0.0:
        return None, "no reciprocating mass"
    if x2 == 0.0:
        return None, "the piston's acceleration is zero at this angle"
    w2 = -load / (c["m"] * x2)
    if w2 < 0.0:
        return None, "inertia acts with the load at this angle"
    return math.sqrt(w2), ""


def reversal_B(c, th, hi):
    """Bisection of F_P(w) = 0 on [0, hi], using the route-B acceleration."""
    def fp(w):
        cc = dict(c, w=w)
        return forces_B(cc, th)["FP"]
    return bisect(fp, 0.0, hi)


# --------------------------------------------------------------------------------------
# Report of one case, with both routes
# --------------------------------------------------------------------------------------

def case_report(name, c, th_deg, short=True, quiet=False, fid=None, prefix="", gas=None, purpose=None):
    th = math.radians(th_deg)
    if fid is not None and not prefix:
        fx(fid, purpose, inputs_of(c, th, gas), status="valid")
    S_ = natural(c)
    put = lambda key, val, unit: rec(fid, prefix + key, val, unit, S_[unit] if unit in S_ else S_["N"])
    A = forces_A(c, th)
    B = forces_B(c, th)
    r, w = c["r"], c["w"]
    Fs = max(abs(c["FL"]) + abs(weight_toward(c)) + c["m"] * r * w * w * (1 + r / c["l"]), 1.0)
    agree("piston position", "closed form / loop bisection", A["x"], B["x"], c["l"] + r, 1e-12)
    agree("dx/dtheta", "closed form / velocity loop", A["x1"], B["x1"], r, 1e-12)
    agree("d2x/dtheta2", "closed form / acceleration loop", A["x2"], B["x2"], r, 1e-12)
    d1, d2 = kin_C(c["r"], c["l"], th)
    agree("dx/dtheta, finite difference", "closed form / five-point", A["x1"], d1, r, 1e-9)
    agree("d2x/dtheta2, finite difference", "closed form / five-point", A["x2"], d2, r, 1e-6)
    agree("piston effort", "angle form / vector equilibrium", A["FP"], B["FP"], Fs, 1e-12)
    agree("rod force", "angle form / vector equilibrium", A["FQ"], B["FQ"], Fs, 1e-12)
    agree("side thrust", "angle form / vector equilibrium", A["FN"], B["FN"], Fs, 1e-12)
    agree("guide force", "angle form / vector equilibrium", A["guide"], B["guide"], Fs, 1e-12)
    agree("crank-pin effort", "angle form / vector equilibrium", A["FT"], B["FT"], Fs, 1e-12)
    agree("radial force", "angle form / vector equilibrium", A["FR"], B["FR"], Fs, 1e-12)
    agree("crank torque", "F_T r / virtual work -F_P dx/dtheta", A["T"], A["Tvw"], Fs * r, 1e-12)
    agree("crank torque", "virtual work / moment of the vector force", A["Tvw"], B["T"], Fs * r, 1e-12)
    if not quiet:
        emit(f"  {name}")
        line("theta", f"{th_deg:g} deg = {full(th)} rad")
        line("piston position x", A["x"], "m")
        put("pistonPositionM", A["x"], "m")
        line("dx/dtheta (torque arm is -dx/dtheta)", A["x1"], "m/rad")
        put("dxDthetaM", A["x1"], "m/rad")
        line("d2x/dtheta2", A["x2"], "m/rad2")
        put("d2xDtheta2M", A["x2"], "m/rad2")
        line("piston velocity v", A["v"], "m/s")
        put("pistonVelocityMS", A["v"], "m/s")
        line("piston acceleration a", A["a"], "m/s2")
        put("pistonAccelerationMS2", A["a"], "m/s2")
        line("rod slant phi", f"{full(A['phi'])} rad = {math.degrees(A['phi']):.6f} deg")
        put("rodSlantRad", A["phi"], "rad")
        line("gas load F_L (toward the shaft)", c["FL"], "N")
        put("gasLoadTowardShaftN", c["FL"], "N")
        line("weight along the stroke (toward the shaft)", weight_toward(c), "N")
        put("weightTowardShaftN", weight_toward(c), "N")
        line("weight across the stroke (on the guide)", weight_across(c), "N")
        put("weightAcrossStrokeN", weight_across(c), "N")
        line("inertia force F_I = -m a (away from the shaft)", A["FI"], "N")
        put("inertiaForceAwayFromShaftN", A["FI"], "N")
        line("piston effort F_P (toward the shaft)", A["FP"], "N")
        put("pistonEffortTowardShaftN", A["FP"], "N")
        line("rod force F_Q (compression)", A["FQ"], "N")
        put("rodForceCompressionN", A["FQ"], "N")
        line("side thrust F_N = F_P tan phi (guide on piston, +y)", A["FN"], "N")
        put("wallForceOnPistonYN", A["FN"], "N")
        line("guide force with the weight across, F_N + m g cos beta", A["guide"], "N")
        put("guideForceOnPistonYN", A["guide"], "N")
        line("crank-pin effort F_T (counter-clockwise tangent)", A["FT"], "N")
        put("crankPinEffortN", A["FT"], "N")
        line("radial force F_R (toward the shaft)", A["FR"], "N")
        put("crankRadialForceTowardShaftN", A["FR"], "N")
        line("crank torque T (counter-clockwise)", A["T"], "N m")
        put("crankTorqueNm", A["T"], "N m")
    if short:
        S = short_forces(c, th)
        x1c, x2c = short_C(c["r"], c["l"], th)
        x1s, x2s = short_A(c["r"], c["l"], th)
        agree("short dx/dtheta", "series form / five-point of the two-term position", x1s, x1c, r, 1e-9)
        agree("short d2x/dtheta2", "series form / five-point of the two-term position", x2s, x2c, r, 1e-6)
        if not quiet:
            line("short form (approximate): a", S["a"], "m/s2")
            put("approxTwoHarmonic.pistonAccelerationMS2", S["a"], "m/s2")
            line("short form (approximate): F_P", S["FP"], "N")
            put("approxTwoHarmonic.pistonEffortTowardShaftN", S["FP"], "N")
            line("short form (approximate): T", S["T"], "N m")
            put("approxTwoHarmonic.crankTorqueNm", S["T"], "N m")
            line("short form minus exact: T", S["T"] - A["T"], "N m")
        A["short"] = S
    return A


# --------------------------------------------------------------------------------------
# Chapter values: same digits?
# --------------------------------------------------------------------------------------

CH_LINES = None


def cite(ln, printed, value, fmt):
    global CH_LINES
    if CH_LINES is None:
        with open(CHAPTER_OUT, encoding="utf-8") as fh:
            CH_LINES = fh.read().splitlines()
    text = CH_LINES[ln - 1] if 0 < ln <= len(CH_LINES) else ""
    present = re.search(r"(?<![\d.])" + re.escape(printed) + r"(?![\d])", text) is not None
    ours = format(value, fmt)
    if ours == "-0.000" and printed == "+0.000":
        ours = "+0.000"
    same = present and ours == printed
    CITES.append((ln, printed, ours, same, present))


# --------------------------------------------------------------------------------------
# The report
# --------------------------------------------------------------------------------------

def preset(**kw):
    c = dict(r=0.040, l=0.140, m=0.8, w=100.0, FL=1200.0, beta=0)
    c.update(kw)
    return c


def main():
    emit("D01 Slider-crank forces and torque: independent reference (DRAFT, newly authored numbers)")
    emit("Python 3.11, standard library only. Convention D-xy-ccw-v1. Standard gravity 9.80665 m/s2.")
    emit("Every value is SI. 'check' lines compare two routes; rel is |A - B| / natural scale.")

    # ---------------------------------------------------------------- F0
    header("1. D01-F0, the starter hand-check")
    c0 = dict(r=0.05, l=0.20, m=0.0, w=0.0, FL=-1000.0, beta=0)
    A0 = case_report("r 0.05 m, l 0.20 m, theta 90 deg, 1000 N on the piston AWAY from the shaft "
                     "(F_L = -1000 N), at rest, no mass", c0, 90.0, short=True, fid="D01-F0",
                     purpose="The starter's hand-check; F_L = -1000 N is 1000 N away from the shaft (5.5-F18)")
    line("starter: generalized torque = F_x dx/dtheta with F_x = +1000 N along +x", 1000.0 * A0["x1"], "N m")
    rec("D01-F0", "starterGeneralizedTorqueNm", 1000.0 * A0["x1"], "N m", natural(c0)["N m"])
    line("this model: T = -F_P dx/dtheta with F_P = -1000 N", A0["Tvw"], "N m")
    rec("D01-F0", "virtualWorkTorqueNm", A0["Tvw"], "N m", natural(c0)["N m"])
    cite(13, "-0.050000", A0["x1"], ".6f")
    cite(13, "-50.000000", A0["T"], ".6f")

    # ---------------------------------------------------------------- F1 preset table
    header("2. D01-F1, the engine rig: r 40 mm, l 140 mm, m_R 0.8 kg, 100 rad/s, F_L 1200 N, horizontal")
    c1 = preset()
    line("n = l / r", c1["l"] / c1["r"])
    line("r w^2", c1["r"] * c1["w"] ** 2, "m/s2")
    line("m r w^2", c1["m"] * c1["r"] * c1["w"] ** 2, "N")
    cite(15, "400.00", c1["r"] * c1["w"] ** 2, ".2f")
    cite(15, "320.00", c1["m"] * c1["r"] * c1["w"] ** 2, ".2f")
    rows = {}
    for deg, ln in ((0, 17), (30, 25), (60, 33), (90, 41), (120, 49), (150, 57), (180, 65)):
        emit("")
        R = case_report(f"preset at {deg} deg", c1, float(deg), fid=f"D01-F1-{deg:03d}",
                        purpose="The engine rig at one angle: nominal, both stops, the sign change of F_R")
        rows[deg] = R
        cite(ln, f"{R['x'] * 1000:.3f}", R["x"] * 1000, ".3f")
        cite(ln, f"{R['a']:+.3f}", R["a"], "+.3f")
        cite(ln, f"{R['FI']:+.2f}", R["FI"], "+.2f")
        cite(ln, f"{R['FP']:+.2f}", R["FP"], "+.2f")
        cite(ln, f"{R['FQ']:+.2f}", R["FQ"], "+.2f")
        if deg not in (0, 180):
            cite(ln, f"{R['v']:+.4f}", R["v"], "+.4f")
            cite(ln, f"{R['FN']:+.2f}", R["FN"], "+.2f")
            cite(ln, f"{R['FT']:+.2f}", R["FT"], "+.2f")
            cite(ln, f"{R['FR']:+.2f}", R["FR"], "+.2f")
            cite(ln, f"{R['T']:+.3f}", R["T"], "+.3f")
            cite(ln, f"{R['short']['a']:+.3f}", R["short"]["a"], "+.3f")
            cite(ln, f"{R['short']['FP']:+.2f}", R["short"]["FP"], "+.2f")
            cite(ln, f"{R['short']['T']:+.3f}", R["short"]["T"], "+.3f")

    # ---------------------------------------------------------------- turn of the preset
    header("3. Over one turn of the engine rig")
    r, l = c1["r"], c1["l"]
    arm = lambda t: -kin_A(r, l, t)[1]
    t_arm, v_arm = grid_then_golden_max(arm, 0.0, math.pi, 3600)
    t_zero = bisect(lambda t: kin_B(r, l, t)[2], 0.5, 2.0)
    agree("angle of the longest torque arm", "golden max of -dx/dtheta / root of d2x/dtheta2", t_arm, t_zero, 1.0, 1e-7)
    fx("D01-F23", "Run extremes: longest torque arm; greatest torque at 100 rad/s and at rest", inputs_of(c1),
       status="valid")
    line("torque arm -dx/dtheta greatest at", f"{math.degrees(t_arm):.6f} deg")
    rec("D01-F23", "longestTorqueArmAngleRad", t_arm, "rad", 1.0, 1e-7)
    line("longest torque arm", v_arm, "m")
    rec("D01-F23", "longestTorqueArmM", v_arm, "m", natural(c1)["m"])
    line("longest torque arm / r", v_arm / r)
    cite(73, "75.136", math.degrees(t_arm), ".3f")
    cite(73, "41.6098", v_arm * 1000, ".4f")
    cite(73, "1.04024", v_arm / r, ".5f")
    T_of = lambda cc: (lambda t: forces_A(cc, t)["T"])
    TB_of = lambda cc: (lambda t: forces_B(cc, t)["T"])
    tA, vA = grid_then_golden_max(T_of(c1), 0.0, math.pi, 3600)
    tB, vB = grid_then_golden_max(TB_of(c1), 0.0, math.pi, 36000)
    agree("greatest torque, preset", "closed form, grid 3600 / vector, grid 36000", vA, vB, vA, 1e-12)
    agree("angle of the greatest torque, preset", "same two routes", tA, tB, 1.0, 1e-6)
    line("greatest torque on 0 to 180 deg at 100 rad/s", vA, "N m")
    rec("D01-F23", "greatestTorqueNm", vA, "N m", natural(c1)["N m"])
    line("  at", f"{math.degrees(tA):.4f} deg")
    rec("D01-F23", "greatestTorqueAngleRad", tA, "rad", 1.0, 1e-7)
    KNOWN.append((74, "88.00 deg", f"{math.degrees(tA):.4f} deg", "the chapter prints the best point of a 0.05 deg grid; "
                  "the refined peak lies between grid points"))
    cite(74, "51.862", vA, ".3f")
    c_rest = preset(w=0.0)
    tR, vR = grid_then_golden_max(T_of(c_rest), 0.0, math.pi, 3600)
    agree("greatest torque at rest", "golden max / F_L x longest arm", vR, 1200.0 * v_arm, vR, 1e-12)
    line("greatest torque on 0 to 180 deg at rest (w = 0)", vR, "N m")
    rec("D01-F23", "atRest.greatestTorqueNm", vR, "N m", natural(c_rest)["N m"])
    line("  at", f"{math.degrees(tR):.4f} deg")
    rec("D01-F23", "atRest.greatestTorqueAngleRad", tR, "rad", 1.0, 1e-7)
    cite(75, "49.932", vR, ".3f")
    KNOWN.append((75, "75.15 deg", f"{math.degrees(tR):.4f} deg", "same 0.05 deg grid; the chapter's own line 73 "
                  "gives 75.136 deg for the same angle"))
    tmin, vmin = grid_then_golden_max(lambda t: -forces_A(c1, t)["T"], math.pi, 2 * math.pi, 3600)
    fx("D01-F24", "Curve extremes over a turn at 100 rad/s (5.5-F16)", inputs_of(c1), status="valid")
    line("most negative torque on 180 to 360 deg at 100 rad/s", -vmin, "N m")
    rec("D01-F24", "mostNegativeTorqueNm", -vmin, "N m", natural(c1)["N m"])
    line("  at", f"{math.degrees(tmin):.4f} deg")
    rec("D01-F24", "mostNegativeTorqueAngleRad", tmin, "rad", 1.0, 1e-7)
    fpmin_t, fpmin = grid_then_golden_max(lambda t: -forces_A(c1, t)["FP"], 0.0, 2 * math.pi, 3600)
    line("smallest piston effort over the turn at 100 rad/s", -fpmin, "N")
    line("  at", f"{math.degrees(fpmin_t):.4f} deg")
    fpmax_t, fpmax = grid_then_golden_max(lambda t: forces_A(c1, t)["FP"], 0.0, 2 * math.pi, 3600)
    line("largest piston effort over the turn at 100 rad/s", fpmax, "N")
    rec("D01-F24", "largestPistonEffortN", fpmax, "N", natural(c1)["N"])
    line("  at", f"{math.degrees(fpmax_t):.4f} deg")
    rec("D01-F24", "largestPistonEffortAngleRad", fpmax_t, "rad", 1.0, 1e-7)
    qmax_t, qmax = grid_then_golden_max(lambda t: forces_A(c1, t)["FQ"], 0.0, 2 * math.pi, 3600)
    line("largest rod force over the turn at 100 rad/s", qmax, "N")
    rec("D01-F24", "largestRodForceN", qmax, "N", natural(c1)["N"])
    line("  at", f"{math.degrees(qmax_t):.4f} deg")
    rec("D01-F24", "largestRodForceAngleRad", qmax_t, "rad", 1.0, 1e-7)
    nmax_t, nmax = grid_then_golden_max(lambda t: forces_A(c1, t)["FN"], 0.0, math.pi, 3600)
    line("largest side thrust on 0 to 180 deg at 100 rad/s", nmax, "N")
    rec("D01-F24", "largestSideThrustN", nmax, "N", natural(c1)["N"])
    line("  at", f"{math.degrees(nmax_t):.4f} deg")
    rec("D01-F24", "largestSideThrustAngleRad", nmax_t, "rad", 1.0, 1e-7)
    emit("  work of the torque (gas load and inertia, preset), two routes:")
    for a_deg, b_deg in ((0, 180), (180, 360), (0, 360)):
        a, b = math.radians(a_deg), math.radians(b_deg)
        quad = simpson(T_of(c1), a, b, 4000)
        xa, xb = kin_A(r, l, a)[0], kin_A(r, l, b)[0]
        va, vb = c1["w"] * kin_A(r, l, a)[1], c1["w"] * kin_A(r, l, b)[1]
        closed = c1["FL"] * (xa - xb) - 0.5 * c1["m"] * (vb * vb - va * va)
        agree(f"work {a_deg} to {b_deg} deg", "Simpson 4000 / F_L (x_a - x_b) - change of (1/2) m v^2",
              closed, quad, c1["FL"] * 2 * r, 1e-10)
        line(f"  work of the crank torque, {a_deg} to {b_deg} deg", closed if abs(closed) > 1e-12 else 0.0, "J")
        fx("D01-F22", "Driving and resisting halves; zero work and mean torque over a turn (C7)", inputs_of(c1),
           status="valid")
        rec("D01-F22", f"workJ.from{a_deg}to{b_deg}deg", closed if abs(closed) > 1e-12 else 0.0, "J", natural(c1)["J"])
    line("mean torque over a turn with a constant gas load", 0.0, "N m")
    rec("D01-F22", "meanTorqueNm", 0.0, "N m", natural(c1)["N m"])

    # ---------------------------------------------------------------- what-if speeds
    header("4. Speeds and gas loads (the Experiment's what-if tables)")
    for w, ln in ((0.0, 77), (50.0, 78), (100.0, 79), (150.0, 80), (200.0, 81), (300.0, 82)):
        cc = preset(w=w)
        R0 = forces_A(cc, 0.0)
        R30 = forces_A(cc, math.radians(30.0))
        Rz = forces_A(cc, t_arm)
        emit(f"  {w:5.0f} rad/s: extended stop F_I {R0['FI']:+.2f} N, F_P {R0['FP']:+.2f} N; "
             f"30 deg F_P {R30['FP']:+.2f} N, T {R30['T']:+.3f} N m; at {math.degrees(t_arm):.2f} deg T {Rz['T']:+.3f} N m")
        cite(ln, f"{R0['FI']:+.2f}", R0["FI"], "+.2f")
        cite(ln, f"{R0['FP']:+.2f}", R0["FP"], "+.2f")
        cite(ln, f"{R30['FP']:+.2f}", R30["FP"], "+.2f")
        cite(ln, f"{R30['T']:+.3f}", R30["T"], "+.3f")
        cite(ln, f"{Rz['T']:+.3f}", Rz["T"], "+.3f")
    for FL, ln in ((0.0, 83), (600.0, 84), (1200.0, 85), (2400.0, 86)):
        cc = preset(FL=FL)
        R = forces_A(cc, math.pi / 2)
        emit(f"  gas load {FL:6.0f} N at 90 deg: F_P {R['FP']:+.2f} N, F_Q {R['FQ']:+.2f} N, "
             f"F_N {R['FN']:.2f} N, T {R['T']:+.3f} N m")
        cite(ln, f"{R['FP']:+.2f}", R["FP"], "+.2f")
        cite(ln, f"{R['FQ']:+.2f}", R["FQ"], "+.2f")
        cite(ln, f"{R['FN']:.2f}", R["FN"], ".2f")
        cite(ln, f"{R['T']:+.3f}", R["T"], "+.3f")

    # ---------------------------------------------------------------- short forms
    header("5. D01-F2, the short (two-term) forms against exact, largest error over a turn")
    for n, ln in ((2.5, 88), (3.5, 89), (5.0, 90)):
        cc = dict(r=0.04, l=0.04 * n)
        ea = lambda t: abs(short_A(cc["r"], cc["l"], t)[1] - kin_A(cc["r"], cc["l"], t)[2]) / cc["r"]
        ev = lambda t: abs(short_A(cc["r"], cc["l"], t)[0] - kin_A(cc["r"], cc["l"], t)[1]) / cc["r"]
        ta, va = grid_then_golden_max(ea, 0.0, 2 * math.pi, 3600)
        ta2, va2 = grid_then_golden_max(ea, 0.0, 2 * math.pi, 36000)
        tv, vv = grid_then_golden_max(ev, 0.0, 2 * math.pi, 3600)
        tv2, vv2 = grid_then_golden_max(ev, 0.0, 2 * math.pi, 36000)
        agree(f"short acceleration error, n {n}", "grid 3600 / grid 36000", va, va2, 1.0, 1e-12)
        agree(f"short speed-ratio error, n {n}", "grid 3600 / grid 36000", vv, vv2, 1.0, 1e-12)
        fx("D01-F2", "The approximate (short) forms, labelled: largest error over a turn",
           {"crankRadiusM": 0.04, "rodToCrankRatios": [2.5, 3.5, 5.0], "torqueCase": "the engine rig (D01-F1)"},
           status="valid")
        line(f"n = {n}: acceleration error, share of r w^2", f"{100 * va:.6f} % at {math.degrees(ta):.4f} deg")
        rec("D01-F2", f"n{n}.accelerationErrorPercentOfRw2", 100 * va, "%", 100.0)
        line(f"n = {n}: speed-ratio error, share of r", f"{100 * vv:.6f} % at {math.degrees(tv):.4f} deg")
        rec("D01-F2", f"n{n}.speedRatioErrorPercentOfR", 100 * vv, "%", 100.0)
        cite(ln, f"{100 * va:.3f}", 100 * va, ".3f")
        cite(ln, f"{100 * vv:.3f}", 100 * vv, ".3f")
    eT = lambda t: abs(short_forces(c1, t)["T"] - forces_A(c1, t)["T"])
    tT, vT = grid_then_golden_max(eT, 0.0, math.pi, 3600)
    tT2, vT2 = grid_then_golden_max(eT, 0.0, math.pi, 36000)
    agree("short torque error, preset", "grid 3600 / grid 36000", vT, vT2, vA, 1e-12)
    line("preset, 0 to 180 deg: largest |short - exact| torque", f"{vT:.6f} N m at {math.degrees(tT):.4f} deg")
    rec("D01-F2", "rig.largestTorqueErrorNm", vT, "N m", natural(c1)["N m"])
    rec("D01-F2", "rig.largestTorqueErrorAngleRad", tT, "rad", 1.0, 1e-7)
    line("  as a share of the greatest torque", f"{100 * vT / vA:.6f} %")
    rec("D01-F2", "rig.largestTorqueErrorPercentOfGreatest", 100 * vT / vA, "%", 100.0)
    cite(91, "0.2495", vT, ".4f")
    cite(91, "0.481", 100 * vT / vA, ".3f")
    tT3, vT3 = grid_then_golden_max(eT, 0.0, 2 * math.pi, 3600)
    line("preset, whole turn: largest |short - exact| torque", f"{vT3:.6f} N m at {math.degrees(tT3):.4f} deg")

    # ---------------------------------------------------------------- F3 vertical
    header("6. D01-F3, vertical engine (cylinder above): r 60, l 240 mm, 1.5 kg, 900 rev/min, 40 deg, "
           "0.70 MPa on a 90 mm bore")
    area_closed = math.pi * 0.09 ** 2 / 4.0
    N = 2 ** 24
    area_poly = 0.5 * N * 0.045 ** 2 * math.sin(2 * math.pi / N)
    agree("bore area", "pi d^2 / 4 / polygon of 2^24 sides", area_closed, area_poly, area_closed, 1e-12)
    w3 = 900.0 * 2 * math.pi / 60.0
    c3 = dict(r=0.06, l=0.24, m=1.5, w=w3, FL=0.70e6 * area_closed, beta=90)
    gas3 = {"kind": "single-acting", "gaugePressurePa": 0.70e6, "boreM": 0.09}
    fx("D01-F3", "Upright engine (cylinder above), weight, pressure form; P001, P003", inputs_of(c3, math.radians(40.0), gas3),
       status="valid")
    line("crank speed", w3, "rad/s")
    rec("D01-F3", "crankSpeedRadS", w3, "rad/s", w3)
    line("bore area", area_closed, "m2")
    rec("D01-F3", "boreAreaM2", area_closed, "m2", area_closed)
    R3 = case_report("vertical, 40 deg", c3, 40.0, fid="D01-F3", gas=gas3)
    c3h = dict(c3, beta=0)
    R3h = case_report("same engine laid horizontal, 40 deg", c3h, 40.0, fid="D01-F3", prefix="laidHorizontal.")
    for printed, v, fmt in (("94.2478", w3, ".4f"), ("4453.21", c3["FL"], ".2f"), ("14.710", weight_toward(c3), ".3f"),
                            ("-433.811", R3["a"], ".3f"), ("+650.72", R3["FI"], "+.2f")):
        cite(100, printed, v, fmt)
    for printed, v, fmt in (("3817.20", R3["FP"], ".2f"), ("3867.46", R3["FQ"], ".2f"), ("621.49", R3["FN"], ".2f"),
                            ("2929.74", R3["FT"], ".2f"), ("2524.66", R3["FR"], ".2f"), ("175.784", R3["T"], ".3f"),
                            ("9.247", math.degrees(R3["phi"]), ".3f")):
        cite(101, printed, v, fmt)
    cite(102, "3802.49", R3h["FP"], ".2f")
    cite(102, "175.107", R3h["T"], ".3f")
    cite(102, "175.579", R3["short"]["T"], ".3f")

    # ---------------------------------------------------------------- F4 double-acting
    header("7. D01-F4, horizontal double-acting: r 100, l 300 mm, bore 150, piston rod 30 mm, "
           "0.50 / 0.10 MPa, 12 kg, 240 rev/min, 60 deg")
    Acov = math.pi * 0.15 ** 2 / 4.0
    Arod = math.pi * 0.03 ** 2 / 4.0
    Acs = Acov - Arod
    Ncov = 2 ** 24
    Acov_p = 0.5 * Ncov * 0.075 ** 2 * math.sin(2 * math.pi / Ncov)
    Arod_p = 0.5 * Ncov * 0.015 ** 2 * math.sin(2 * math.pi / Ncov)
    agree("cover-side area", "pi d^2 / 4 / polygon", Acov, Acov_p, Acov, 1e-12)
    agree("crank-side area", "difference of closed forms / of polygons", Acs, Acov_p - Arod_p, Acov, 1e-12)
    FL4 = 0.50e6 * Acov - 0.10e6 * Acs
    w4 = 240.0 * 2 * math.pi / 60.0
    c4 = dict(r=0.10, l=0.30, m=12.0, w=w4, FL=FL4, beta=0)
    gas4 = {"kind": "double-acting", "coverPressurePa": 0.50e6, "crankSidePressurePa": 0.10e6, "boreM": 0.15,
            "pistonRodM": 0.03}
    fx("D01-F4", "Double-acting form with a piston rod; P005", inputs_of(c4, math.radians(60.0), gas4), status="valid")
    line("cover-side area", Acov, "m2")
    rec("D01-F4", "coverSideAreaM2", Acov, "m2", Acov)
    line("crank-side area (bore less piston rod)", Acs, "m2")
    rec("D01-F4", "crankSideAreaM2", Acs, "m2", Acov)
    line("gas load p_cover A_cover - p_crank A_crank", FL4, "N")
    rec("D01-F4", "gasLoadFromPressuresN", FL4, "N", natural(c4)["N"])
    R4 = case_report("double-acting, 60 deg", c4, 60.0, fid="D01-F4", gas=gas4)
    cite(111, "17671.46", Acov * 1e6, ".2f")
    cite(111, "16964.60", Acs * 1e6, ".2f")
    cite(111, "7139.27", FL4, ".2f")
    cite(111, "25.1327", w4, ".4f")
    for printed, v, fmt in (("-21.087", R4["a"], ".3f"), ("+253.04", R4["FI"], "+.2f"), ("6886.23", R4["FP"], ".2f"),
                            ("7192.43", R4["FQ"], ".2f"), ("2076.28", R4["FN"], ".2f"), ("7001.79", R4["FT"], ".2f"),
                            ("700.179", R4["T"], ".3f")):
        cite(112, printed, v, fmt)
    cite(113, "-21.055", R4["short"]["a"], ".3f")
    cite(113, "6886.61", R4["short"]["FP"], ".2f")
    cite(113, "695.797", R4["short"]["T"], ".3f")
    line("short-form torque error as a share of the exact torque",
         f"{100 * (R4['short']['T'] - R4['T']) / R4['T']:+.6f} %")
    rec("D01-F4", "approxTwoHarmonic.torqueErrorPercentOfExact", 100 * (R4['short']['T'] - R4['T']) / R4['T'], "%", 100.0)

    # ---------------------------------------------------------------- F5 reversal
    header("8. D01-F5, the speed at which the piston effort reverses")
    for (label, cc, deg, ln), f5 in zip((("preset, horizontal, extended stop", preset(), 0.0, 116),
                                         ("preset, cylinder above, extended stop", preset(beta=90), 0.0, 118),
                                         ("preset, cylinder below, extended stop", preset(beta=-90), 0.0, 120),
                                         ("preset, horizontal, 60 deg", preset(), 60.0, 122)), "abcd"):
        th = math.radians(deg)
        fid5 = "D01-F5" + f5
        fx(fid5, "Reversal speed and the effort at 0.9 and 1.1 of it; weight effect", inputs_of(cc, th), status="valid")
        wA, why = reversal_A(cc, th)
        wB = reversal_B(cc, th, 1000.0)
        agree("reversal speed", "closed form / bisection of F_P(w) = 0", wA, wB, wA, 1e-12)
        lo = forces_A(dict(cc, w=0.9 * wA), th)["FP"]
        hi = forces_A(dict(cc, w=1.1 * wA), th)["FP"]
        load = cc["FL"] + weight_toward(cc)
        agree("effort at 0.9 of the reversal speed", "direct / 0.19 (F_L + W)", lo, 0.19 * load, load, 1e-12)
        agree("effort at 1.1 of the reversal speed", "direct / -0.21 (F_L + W)", hi, -0.21 * load, load, 1e-12)
        line(label, f"{full(wA)} rad/s = {wA * 60 / (2 * math.pi):.4f} rev/min")
        rec(fid5, "reversalSpeedRadS", wA, "rad/s", wA)
        rec(fid5, "reversalSpeedRevPerMin", wA * 60 / (2 * math.pi), "rev/min", wA * 60 / (2 * math.pi))
        line("  F_P at 0.9 x and at 1.1 x", f"{lo:+.4f} N, {hi:+.4f} N")
        rec(fid5, "pistonEffortAt0.9N", lo, "N", natural(cc)["N"])
        rec(fid5, "pistonEffortAt1.1N", hi, "N", natural(cc)["N"])
        cite(ln, f"{wA:.4f}", wA, ".4f")
        cite(ln, f"{wA * 60 / (2 * math.pi):.1f}", wA * 60 / (2 * math.pi), ".1f")
        cite(ln, f"{lo:+.2f}", lo, "+.2f")
        cite(ln, f"{hi:+.2f}", hi, "+.2f")
    wA, why = reversal_A(preset(), math.radians(120.0))
    x2_120 = kin_A(0.04, 0.14, math.radians(120.0))[2]
    line("preset, horizontal, 120 deg", f"none, infeasible ({why}); d2x/dtheta2 = {x2_120:+.6f} m")
    fx("D01-F5e", "Per-quantity Failure: no reversal speed where inertia acts with the load",
       inputs_of(preset(), math.radians(120.0)), status="valid")
    rec("D01-F5e", "reversalSpeedRadS", "infeasible", "status", None)
    rec("D01-F5e", "reversalSpeedReason", why, "text", None)
    rec("D01-F5e", "d2xDtheta2M", x2_120, "m/rad2", natural(preset())["m"])
    cite(123, f"{x2_120:+.6f}", x2_120, "+.6f")
    # lowest reversal speed anywhere in the turn
    def neg_rev(t):
        v, _ = reversal_A(preset(), t)
        return -v if v is not None else -math.inf
    tl, vl = grid_then_golden_max(neg_rev, -math.radians(70), math.radians(70), 1400)
    agree("lowest reversal speed in the turn", "grid and golden / closed form at the extended stop",
          -vl, reversal_A(preset(), 0.0)[0], 170.0, 1e-12)
    line("lowest reversal speed in the turn (preset, horizontal)", f"{-vl:.6f} rad/s at {abs(math.degrees(tl)):.4f} deg")
    fx("D01-F25", "Reversal-speed states over the turn", inputs_of(preset()), status="valid")
    rec("D01-F25", "lowestReversalSpeedRadS", -vl, "rad/s", -vl)
    rec("D01-F25", "lowestReversalSpeedAngleRad", abs(tl), "rad", 1.0, 1e-7)
    lo_ang = bisect(lambda t: kin_A(0.04, 0.14, t)[2], 0.5, 2.0)
    hi_ang = bisect(lambda t: kin_A(0.04, 0.14, t)[2], 4.2, 5.8)
    line("no reversal speed between (preset geometry, F_L + W > 0)",
         f"{math.degrees(lo_ang):.4f} and {math.degrees(hi_ang):.4f} deg")
    rec("D01-F25", "noReversalFromAngleRad", lo_ang, "rad", 1.0)
    rec("D01-F25", "noReversalToAngleRad", hi_ang, "rad", 1.0)
    for deg in (75.0, 90.0, 300.0):
        cc = preset()
        wv, why = reversal_A(cc, math.radians(deg))
        txt = f"{wv:.4f} rad/s" if wv is not None else f"none, infeasible ({why})"
        if wv is not None and wv > LIMITS["w"][1]:
            txt += " (above the 1000 rad/s of the model)"
        line(f"  reversal speed at {deg:g} deg", txt)
        rec("D01-F25", f"at{deg:g}deg.reversalSpeedRadS", wv if wv is not None else "infeasible",
            "rad/s" if wv is not None else "status", wv)

    # ---------------------------------------------------------------- F6, F8
    header("9. D01-F6 and D01-F8: crank at rest, and the two stops")
    R6 = case_report("at rest, 30 deg", preset(w=0.0), 30.0, fid="D01-F6",
                     purpose="Rest is valid (DD-3): diagnostic D01.static-case")
    cite(131, "1200.00", R6["FP"], ".2f")
    cite(131, "30.000", R6["T"], ".3f")
    for deg, ln in ((0.0, 141), (180.0, 144)):
        R = forces_A(preset(), math.radians(deg))
        f8 = "D01-F8a" if deg == 0.0 else "D01-F8b"
        fx(f8, "The stops: no torque whatever the force", inputs_of(preset(), math.radians(deg)), status="valid")
        n8 = natural(preset())
        line(f"stop at {deg:g} deg: a, F_I, F_P, F_Q",
             f"{R['a']:+.4f} m/s2, {R['FI']:+.3f} N, {R['FP']:+.3f} N, {R['FQ']:+.3f} N")
        rec(f8, "pistonAccelerationMS2", R["a"], "m/s2", n8["m/s2"])
        rec(f8, "inertiaForceAwayFromShaftN", R["FI"], "N", n8["N"])
        rec(f8, "pistonEffortTowardShaftN", R["FP"], "N", n8["N"])
        rec(f8, "rodForceCompressionN", R["FQ"], "N", n8["N"])
        line(f"stop at {deg:g} deg: torque (zero to rounding)", f"{R['T']:+.2e} N m")
        rec(f8, "crankTorqueNm", 0.0, "N m", n8["N m"])
        cite(ln, f"{R['a']:+.4f}", R["a"], "+.4f")
        cite(ln, f"{R['FI']:+.3f}", R["FI"], "+.3f")
        cite(ln, f"{R['FP']:+.3f}", R["FP"], "+.3f")
    line("extended stop, a exactly -r w^2 (1 + 1/n)", -0.04 * 1e4 * (1 + 0.04 / 0.14), "m/s2")
    line("folded stop, a exactly +r w^2 (1 - 1/n)", 0.04 * 1e4 * (1 - 0.04 / 0.14), "m/s2")

    # ---------------------------------------------------------------- F7 inputs
    header("10. D01-F7, inputs the model refuses")
    for label, cc in (("rod 40 mm, crank 50 mm", preset(r=0.05, l=0.04)),
                      ("rod equal to crank, 50 mm", preset(r=0.05, l=0.05)),
                      ("crank 150 mm", preset(r=0.15, l=0.30)),
                      ("speed 1200 rad/s", preset(w=1200.0)),
                      ("clockwise, -100 rad/s", preset(w=-100.0)),
                      ("stroke direction 45 deg", preset(beta=45)),
                      ("rod 350 mm", preset(l=0.35)),
                      ("reciprocating mass 60 kg", preset(m=60.0))):
        codes = validate(cc)
        line(label, "invalid-input: " + ", ".join(codes))
        f7 = "D01-F7" + "abcdefgh"[len([k for k in FIX if k.startswith("D01-F7")])]
        rec_status(f7, inputs_of(cc), "Refused input: " + label, "invalid-input", codes)
    gas7i = {"kind": "double-acting", "coverPressurePa": 0.50e6, "crankSidePressurePa": 0.10e6, "boreM": 0.15,
             "pistonRodM": 0.15}
    codes7i = validate_cylinder(0.15, 0.15, (0.50e6, 0.10e6))
    line("piston rod 150 mm on a 150 mm bore", "invalid-input: " + ", ".join(codes7i))
    rec_status("D01-F7i", inputs_of(preset(), None, gas7i), "Refused input: piston rod 150 mm on a 150 mm bore",
               "invalid-input", codes7i)
    line("the preset", "valid" if not validate(preset()) else "INVALID")

    # ---------------------------------------------------------------- F9 inertia work
    header("11. D01-F9, the inertia torque alone (F_L = 0, horizontal)")
    c9 = preset(FL=0.0)
    for deg, ln in ((60, 147), (75, 149), (180, 151), (360, 153)):
        b = math.radians(deg)
        quad = simpson(T_of(c9), 0.0, b, 4000)
        v = c9["w"] * kin_A(0.04, 0.14, b)[1]
        closed = -0.5 * c9["m"] * v * v
        agree(f"inertia work 0 to {deg} deg", "-(1/2) m v^2 / Simpson 4000", closed, quad, 6.4, 1e-10)
        line(f"inertia work 0 to {deg} deg", f"{(closed if abs(closed) > 1e-12 else 0.0):+.9f} J")
        fx("D01-F9", "Work identity: the inertia torque alone (F_L = 0); largestInertiaTorqueNm is a size "
           "(the torque is negative at that angle and positive at 360 deg less it)", inputs_of(c9), status="valid")
        rec("D01-F9", f"inertiaWorkJ.from0to{deg}deg", closed if abs(closed) > 1e-12 else 0.0, "J", 6.4)
        if deg in (60, 75):
            cite(ln, f"{closed:.6f}", closed, ".6f")
    ti, vi = grid_then_golden_max(lambda t: abs(forces_A(c9, t)["T"]), 0.0, math.pi, 3600)
    line("largest size of inertia torque (- here, + at 360 deg less)", f"{vi:.6f} N m at {math.degrees(ti):.4f} deg")
    rec("D01-F9", "largestInertiaTorqueNm", vi, "N m", natural(c9)["N m"])
    rec("D01-F9", "largestInertiaTorqueAngleRad", ti, "rad", 1.0, 1e-7)
    cite(154, f"{vi:.3f}", vi, ".3f")
    cite(154, f"{math.degrees(ti):.1f}", math.degrees(ti), ".1f")
    line("(1/2) m (r w)^2", 0.5 * 0.8 * (0.04 * 100) ** 2, "J")

    # ---------------------------------------------------------------- guide force
    header("12. The weight across the stroke (horizontal engine): not in F_N, but on the guide")
    for deg in (0.0, 30.0, 90.0, 270.0):
        R = forces_A(preset(), math.radians(deg))
        line(f"preset at {deg:g} deg: F_N, guide force F_N + m g", f"{R['FN']:+.4f} N, {R['guide']:+.4f} N")
        fx("D01-F21", "Side thrust and the guide force with the weight across (WD-3)", inputs_of(preset()),
           status="valid")
        rec("D01-F21", f"at{deg:g}deg.wallForceOnPistonYN", R["FN"], "N", natural(preset())["N"])
        rec("D01-F21", f"at{deg:g}deg.guideForceOnPistonYN", R["guide"], "N", natural(preset())["N"])
    line("m_R g (0.8 kg)", 0.8 * G0, "N")

    # ---------------------------------------------------------------- problems
    header("13. Solved problems (practice) and assessment items: new numbers")
    rpm = lambda n: n * 2 * math.pi / 60.0
    probs = [
        ("D01-F10, P002 practice O1 and P004 practice O2: horizontal, r 45, l 180 mm, 1.1 kg, 1500 rev/min, 135 deg, 0.40 MPa on an 80 mm bore",
         dict(r=0.045, l=0.180, m=1.1, w=rpm(1500), FL=0.40e6 * math.pi * 0.08 ** 2 / 4, beta=0), 135.0),
        ("D01-F11, P006 practice O3: cylinder below, r 35, l 125 mm, 0.6 kg, 2400 rev/min, 250 deg, F_L 300 N",
         dict(r=0.035, l=0.125, m=0.6, w=rpm(2400), FL=300.0, beta=-90), 250.0),
        ("D01-F12, P008 practice O4: horizontal, r 50, l 200 mm, 1.2 kg, F_L 900 N, 20 deg (speed from the reversal)",
         dict(r=0.050, l=0.200, m=1.2, w=0.0, FL=900.0, beta=0), 20.0),
        ("D01-F13, P101 O1: horizontal, r 30, l 120 mm, 0.5 kg, 3000 rev/min, extended stop, F_L 800 N",
         dict(r=0.030, l=0.120, m=0.5, w=rpm(3000), FL=800.0, beta=0), 0.0),
        ("D01-F14, P102 O1: cylinder above, r 55, l 200 mm, 2.0 kg, 1200 rev/min, 210 deg, F_L 0",
         dict(r=0.055, l=0.200, m=2.0, w=rpm(1200), FL=0.0, beta=90), 210.0),
        ("D01-F15, P103 O2: r 50, l 175 mm, at rest, F_L 2400 N, 50 deg",
         dict(r=0.050, l=0.175, m=0.0, w=0.0, FL=2400.0, beta=0), 50.0),
        ("D01-F16, P104 O2: r 40, l 160 mm, at rest, F_L 1500 N, 140 deg",
         dict(r=0.040, l=0.160, m=0.0, w=0.0, FL=1500.0, beta=0), 140.0),
        ("D01-F17, P105 O3 before the audit repair (superseded, section 20): r 70, l 280 mm, at rest, F_L 3000 N, 65 deg",
         dict(r=0.070, l=0.280, m=0.0, w=0.0, FL=3000.0, beta=0), 65.0),
        ("D01-F18, P106 O3 before the audit repair (superseded, section 20): the engine rig at rest, F_L 500 N, 300 deg",
         dict(r=0.040, l=0.140, m=0.0, w=0.0, FL=500.0, beta=0), 300.0),
        ("D01-F19, P107 O4: horizontal, r 60, l 210 mm, 1.4 kg, F_L 1500 N, extended stop",
         dict(r=0.060, l=0.210, m=1.4, w=0.0, FL=1500.0, beta=0), 0.0),
        ("D01-F20, P108 O4 before the audit repair (superseded, section 20): the engine rig (0.8 kg, F_L 1200 N, horizontal) at 30, 110 and 330 deg",
         preset(w=0.0), 330.0),
    ]
    gas_of = {"D01-F10": {"kind": "single-acting", "gaugePressurePa": 0.40e6, "boreM": 0.08}}
    for label, cc, deg in probs:
        emit("")
        assert not validate(cc), label
        fidp = label.split(",")[0]
        R = case_report(label, cc, deg, fid=fidp, gas=gas_of.get(fidp), purpose=label.split(", ", 1)[1])
        line("  crank speed", cc["w"], "rad/s")
        rec(fidp, "crankSpeedRadS", cc["w"], "rad/s", max(cc["w"], 1.0))
        if cc["m"] > 0:
            for d in ((30.0, 110.0, 330.0) if "P108" in label else (deg,)):
                wv, why = reversal_A(cc, math.radians(d))
                if wv is not None:
                    wB = reversal_B(cc, math.radians(d), 1000.0)
                    agree("reversal speed", "closed form / bisection of F_P(w) = 0", wv, wB, wv, 1e-12)
                    line(f"  reversal speed at {d:g} deg", f"{full(wv)} rad/s = {wv * 60 / (2 * math.pi):.4f} rev/min")
                    rec(fidp, f"at{d:g}deg.reversalSpeedRadS", wv, "rad/s", wv)
                    rec(fidp, f"at{d:g}deg.reversalSpeedRevPerMin", wv * 60 / (2 * math.pi), "rev/min",
                        wv * 60 / (2 * math.pi))
                else:
                    line(f"  reversal speed at {d:g} deg", f"none, infeasible ({why})")
                    rec(fidp, f"at{d:g}deg.reversalSpeedRadS", "infeasible", "status", None)
                    rec(fidp, f"at{d:g}deg.reversalSpeedReason", why, "text", None)
        if "P002" in label or "P101" in label:
            line("  gas load", cc["FL"], "N")
            rec(fidp, "gasLoadTowardShaftN", cc["FL"], "N", natural(cc)["N"])
    # P008: effort at 1500 rev/min after the reversal speed is known
    c6 = dict(r=0.050, l=0.200, m=1.2, w=rpm(1500), FL=900.0, beta=0)
    R = forces_A(c6, math.radians(20.0))
    fx("D01-F12", partB={"crankSpeedRadS": c6["w"], "note": "part (b): the same case at 1500 rev/min"})
    line("P008 part (b): F_P at 1500 rev/min, 20 deg", R["FP"], "N")
    rec("D01-F12", "partB.pistonEffortTowardShaftN", R["FP"], "N", natural(c6)["N"])
    line("P008 part (b): rod force at 1500 rev/min, 20 deg", R["FQ"], "N")
    rec("D01-F12", "partB.rodForceCompressionN", R["FQ"], "N", natural(c6)["N"])

    # ---------------------------------------------------------------- cites
    header("14. CHAPTER OUTPUT VALUES CITED (chapters/CH06-dynamics/reference/ch06_reference_output.txt)")
    same = sum(1 for c in CITES if c[3])
    for ln, printed, ours, ok, present in CITES:
        emit(f"  ch:L{ln:<4} printed {printed:>12}   here {ours:>12}   {'same' if ok else ('DIFFERENT' if present else 'NOT FOUND')}")
    emit(f"  {same} of {len(CITES)} same")
    if same != len(CITES):
        FAILS.append("cites")

    emit("")
    emit("  Chapter values NOT reproduced here (recorded as discrepancies, not cited as holding):")
    for ln, printed, here, why in KNOWN:
        emit(f"  ch:L{ln:<4} printed {printed:>12}   here {here:>12}   {why}")

    header("15. LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale)")
    for q in sorted(WORST):
        rel, tol = WORST[q]
        emit(f"  {q:<52} {rel:.1e}  (tolerance {tol:.0e})")
    emit("")
    emit(f"  route pairs that differ beyond tolerance: {len(FAILS)}")

    # ---------------------------------------------------------------- steps and slips
    header("16. Intermediate steps and slip answers quoted in the specification")
    rpm2 = lambda n: n * 2 * math.pi / 60.0
    line("P001: bore area pi (0.090)^2 / 4", math.pi * 0.09 ** 2 / 4, "m2")
    sphi = 0.06 / 0.24 * math.sin(math.radians(40))
    line("P003: sin phi = (60/240) sin 40", sphi)
    line("P003: cos phi", math.sqrt(1 - sphi * sphi))
    line("P003: theta + phi", f"{40 + math.degrees(math.asin(sphi)):.4f} deg")
    line("P005: piston-rod area pi (0.030)^2 / 4", math.pi * 0.03 ** 2 / 4 * 1e6, "mm2")
    line("P005: theta + phi", f"{60 + math.degrees(math.asin(0.1 / 0.3 * math.sin(math.radians(60)))):.4f} deg")
    line("P007: m_R x'' at the extended stop", 0.8 * kin_A(0.04, 0.14, 0.0)[2], "kg m")
    w101 = rpm2(3000)
    line("P101 slip: m r w^2 (no rod part)", 0.5 * 0.03 * w101 ** 2, "N")
    line("P101 slip: 800 - m r w^2", 800 - 0.5 * 0.03 * w101 ** 2, "N")
    line("P102 slip: piston effort without the weight", -forces_A(dict(r=0.055, l=0.2, m=2.0, w=rpm2(1200), FL=0.0, beta=0),
                                                                 math.radians(210))["FI"], "N")
    line("P103 slip: 2400 tan 50 deg", 2400 * math.tan(math.radians(50)), "N")
    line("P105 slip: 3000 x 0.070", 3000 * 0.070, "N m")
    line("P107 slip: sqrt(1500 / (1.4 x 0.060))", math.sqrt(1500 / (1.4 * 0.060)), "rad/s")
    for label, cc, deg in (("P105 (old)", dict(r=0.07, l=0.28, m=0.0, w=0.0, FL=3000.0, beta=0), 65.0),
                           ("P001 (F3)", dict(r=0.06, l=0.24, m=1.5, w=rpm2(900), FL=0.70e6 * math.pi * 0.09 ** 2 / 4, beta=90), 40.0)):
        Ex = forces_A(cc, math.radians(deg))["T"]
        Sh = short_forces(cc, math.radians(deg))["T"]
        line(f"{label}: short-form torque error, share of exact", f"{100 * (Sh - Ex) / Ex:+.4f} %")
    for w in (200.0, 300.0):
        tq, vq = grid_then_golden_max(lambda t: abs(forces_A(preset(w=w), t)["T"]), 0.0, 2 * math.pi, 3600)
        line(f"rig at {w:g} rad/s: largest |T| over a turn", f"{vq:.4f} N m at {math.degrees(tq):.4f} deg")

    section_17(T_of)
    section_18()
    section_19()
    section_20()
    section_21()
    emit("END")


def zero(v):
    """A value that is zero to rounding (a stop) is printed as +0."""
    return 0.0 if abs(v) < 1e-9 else v


def section_17(T_of):
    """Revision 0.3: loads per half turn, work between two angles, the inertia force alone,
    more refused inputs. Appended so that every earlier line keeps its number."""
    header("17. Revision 0.3: gas load per half turn, work between two angles, inertia force alone")
    deg = math.radians
    fails_before = len(FAILS)
    # ---- F26: D02-F5's load, driving on both strokes, through the rig (two values over 360 deg)
    c26 = preset(FLlist=[1200.0, -1200.0])
    emit("  D01-F26: the engine rig (0.8 kg, 100 rad/s, horizontal), gas load per half turn [+1200, -1200] N")
    fx("D01-F26", "Half-turn list (D02-F5's load), the stop rule, work between two angles (5.5-F23, F24)",
       inputs_of(c26), status="valid")
    n26 = natural(c26)
    line("cycle span", f"{math.degrees(cycle_span(c26)):.0f} deg = {full(cycle_span(c26))} rad")
    rec("D01-F26", "cycleSpanRad", cycle_span(c26), "rad", 1.0)
    for d in (60.0, 180.0, 240.0, 360.0):
        A = forces_at(c26, deg(d))
        B = forces_at(c26, deg(d), forces_B)
        agree("crank torque, half-turn load", "angle form / moment of the vector force", A["T"], B["T"],
              1200.0 + 0.8 * 0.04 * 1e4 * (1 + 0.04 / 0.14), 1e-12)
        line(f"  {d:g} deg: gas load F_L, piston effort F_P", f"{load_at(c26, deg(d)):+.4f} N, {A['FP']:+.6f} N")
        rec("D01-F26", f"at{d:g}deg.gasLoadTowardShaftN", load_at(c26, deg(d)), "N", n26["N"])
        rec("D01-F26", f"at{d:g}deg.pistonEffortTowardShaftN", A["FP"], "N", n26["N"])
        line(f"  {d:g} deg: crank torque T", f"{zero(A['T']):+.6f} N m")
        rec("D01-F26", f"at{d:g}deg.crankTorqueNm", zero(A["T"]), "N m", n26["N m"])
    for a_d, b_d in ((0, 180), (180, 360), (0, 360), (30, 250)):
        wc, ws = work_closed(c26, deg(a_d), deg(b_d)), work_simpson(c26, deg(a_d), deg(b_d))
        agree(f"work {a_d} to {b_d} deg, half-turn load", "closed form / Simpson piecewise", wc, ws, 96.0, 1e-10)
        line(f"  work of the crank torque, {a_d} to {b_d} deg", wc, "J")
        rec("D01-F26", f"workJ.from{a_d}to{b_d}deg", wc, "J", n26["J"])
    W26 = work_closed(c26, 0.0, 2 * math.pi)
    line("  mean torque over the cycle = work / cycle span", W26 / cycle_span(c26), "N m")
    rec("D01-F26", "meanTorqueNm", W26 / cycle_span(c26), "N m", n26["N m"])
    line("  4 r F (both strokes driving; inertia part returns to 0)", 4 * 0.04 * 1200.0, "J")
    # ---- F27: D05-F2's four steady loads through the rig, no reciprocating mass, 720 deg
    loads = [-375.0, 2750.0, 13125.0, 625.0]
    c27 = dict(r=0.040, l=0.140, m=0.0, w=0.0, FL=0.0, beta=0, FLlist=loads)
    emit("  D01-F27: rig geometry, no reciprocating mass, at rest, gas load per half turn "
         "[-375, +2750, +13125, +625] N over 720 deg")
    fx("D01-F27", "720 deg half-turn list (D05-F2's loads), reduction modulo 4 pi", inputs_of(c27), status="valid")
    n27 = natural(c27)
    line("cycle span", f"{math.degrees(cycle_span(c27)):.0f} deg = {full(cycle_span(c27))} rad")
    rec("D01-F27", "cycleSpanRad", cycle_span(c27), "rad", 1.0)
    for k in range(4):
        a, b = k * math.pi, (k + 1) * math.pi
        wc, ws = work_closed(c27, a, b), work_simpson(c27, a, b)
        agree(f"work of half turn {k + 1}", "closed form / Simpson", wc, ws, 1050.0, 1e-10)
        line(f"  work of half turn {k + 1} ({180 * k} to {180 * (k + 1)} deg)", wc, "J")
        rec("D01-F27", f"workJ.halfTurn{k + 1}", wc, "J", n27["J"])
    Wn = work_closed(c27, 0.0, 4 * math.pi)
    line("  net work over the cycle", Wn, "J")
    rec("D01-F27", "workJ.cycle", Wn, "J", n27["J"])
    line("  mean torque over the cycle", Wn / cycle_span(c27), "N m")
    rec("D01-F27", "meanTorqueNm", Wn / cycle_span(c27), "N m", n27["N m"])
    tp, vp = grid_then_golden_max(lambda t: forces_at(c27, t)["T"], 0.0, 4 * math.pi, 7200)
    line("  greatest torque over the cycle", f"{vp:.6f} N m at {math.degrees(tp):.4f} deg")
    rec("D01-F27", "greatestTorqueNm", vp, "N m", n27["N m"])
    rec("D01-F27", "greatestTorqueAngleRad", tp, "rad", 1.0, 1e-7)
    for d in (60.0, 780.0, 0.0, 720.0, 540.0):
        A = forces_at(c27, deg(d))
        line(f"  {d:g} deg: half turn, F_L, T", f"{half_turn(c27, deg(d)) + 1}, {load_at(c27, deg(d)):+.1f} N, "
             f"{zero(A['T']):+.6f} N m")
        rec("D01-F27", f"at{d:g}deg.halfTurn", half_turn(c27, deg(d)) + 1, "1", None)
        rec("D01-F27", f"at{d:g}deg.gasLoadTowardShaftN", load_at(c27, deg(d)), "N", n27["N"])
        rec("D01-F27", f"at{d:g}deg.crankTorqueNm", zero(A["T"]), "N m", n27["N m"])
    # ---- F28: work between two angles with the constant load of the rig
    c1 = preset()
    emit("  D01-F28: work between two angles, the engine rig with its constant load of 1200 N")
    fx("D01-F28", "d01WorkBetween and d01InertiaForceAt with the constant load (5.5-F24, F28)", inputs_of(c1),
       status="valid")
    for a_d, b_d in ((0, 60), (60, 240), (240, 60), (0, 720)):
        wc = work_closed(c1, deg(a_d), deg(b_d))
        ws = work_simpson(c1, deg(a_d), deg(b_d))
        agree(f"work {a_d} to {b_d} deg, constant load", "closed form / Simpson piecewise", wc, ws, 96.0, 1e-10)
        line(f"  work of the crank torque, {a_d} to {b_d} deg", wc if abs(wc) > 1e-12 else 0.0, "J")
        rec("D01-F28", f"workJ.from{a_d}to{b_d}deg", wc if abs(wc) > 1e-12 else 0.0, "J", natural(c1)["J"])
    # ---- the inertia force alone (D09): no gas load and no stroke direction needed
    emit("  The inertia force alone (no gas load, no stroke direction): the rig at 30 deg")
    FI_alone = -c1["m"] * c1["w"] ** 2 * kin_A(c1["r"], c1["l"], deg(30.0))[2]
    FI_full = forces_A(c1, deg(30.0))["FI"]
    FI_vec = -forces_B(dict(c1, FL=0.0), deg(30.0))["FP"]
    agree("inertia force alone", "-m w^2 d2x/dtheta2 / vector equilibrium with no load", FI_alone, FI_vec, 320.0, 1e-12)
    line("  F_I alone; F_I of the full query", f"{FI_alone:+.6f} N; {FI_full:+.6f} N")
    rec("D01-F28", "inertiaForceAloneAt30deg.inertiaForceAwayFromShaftN", FI_alone, "N", natural(c1)["N"])
    # ---- more refused inputs
    emit("  More inputs the model refuses (revision 0.3)")
    for f7, label, inp, codes in (
            ("D01-F7j", "gas load 2 000 000 N", inputs_of(preset(FL=2.0e6)), validate(preset(FL=2.0e6))),
            ("D01-F7k", "gas load per half turn with three values", inputs_of(preset(FLlist=[1.0, 2.0, 3.0])),
             validate_half_turns([1.0, 2.0, 3.0])),
            ("D01-F7l", "gas load per half turn [+1200, -2 000 000] N", inputs_of(preset(FLlist=[1200.0, -2.0e6])),
             validate_half_turns([1200.0, -2.0e6])),
            ("D01-F7m", "bore 0.6 m", inputs_of(preset(), None, {"kind": "single-acting", "gaugePressurePa": 0.7e6,
                                                                 "boreM": 0.6}), validate_cylinder(0.6, 0.0, (0.7e6,))),
            ("D01-F7n", "pressure 60 MPa on a 90 mm bore",
             inputs_of(preset(), None, {"kind": "single-acting", "gaugePressurePa": 60.0e6, "boreM": 0.09}),
             validate_cylinder(0.09, 0.0, (60.0e6,)))):
        line(label, "invalid-input: " + ", ".join(codes))
        rec_status(f7, inp, "Refused input (revision 0.3): " + label, "invalid-input", codes)
    line("D01-F26 and D01-F27 loads", "valid" if not (validate_half_turns(c26["FLlist"]) or validate_half_turns(loads))
         else "INVALID")
    emit(f"  route pairs in this section that differ beyond tolerance: {len(FAILS) - fails_before}")


def section_18():
    """Phase B: intermediate values that the lesson manuscript (draft/content.md) quotes in its
    solution steps and slip feedback and that no earlier line prints. Appended at the end."""
    header("18. Phase B: steps and slips quoted in the lesson manuscript (draft/content.md)")
    deg = math.radians
    rpm = lambda n: n * 2 * math.pi / 60.0
    sphi = lambda r, l, d: r / l * math.sin(deg(d))
    cphi = lambda r, l, d: math.sqrt(1.0 - sphi(r, l, d) ** 2)
    tsum = lambda r, l, d: d + math.degrees(math.asin(sphi(r, l, d)))
    c10 = dict(r=0.045, l=0.180, m=1.1, w=rpm(1500), FL=0.40e6 * math.pi * 0.08 ** 2 / 4, beta=0)
    R10 = forces_A(c10, deg(135.0))
    line("P002: bore area pi (0.080)^2 / 4", math.pi * 0.08 ** 2 / 4, "m2")
    line("P002 slip: F_L + F_I (inertia force subtracted, wrong sign)", c10["FL"] + R10["FI"], "N")
    line("P004: sin phi = (45/180) sin 135", sphi(0.045, 0.18, 135.0))
    line("P004: cos phi", cphi(0.045, 0.18, 135.0))
    line("P004: theta + phi", f"{tsum(0.045, 0.18, 135.0):.4f} deg")
    c11 = dict(r=0.035, l=0.125, m=0.6, w=rpm(2400), FL=300.0, beta=-90)
    R11 = forces_A(c11, deg(250.0))
    line("P006: theta + phi", f"{tsum(0.035, 0.125, 250.0):.4f} deg")
    line("P006 route 1: T = F_T x r, r = 0.035 m", R11["FT"] * 0.035, "N m")
    line("P006 slip: torque without the weight, -(F_L - F_I) dx/dtheta", -(300.0 - R11["FI"]) * R11["x1"], "N m")
    line("P007: 0.9^2 and 1.1^2", f"{0.9 ** 2:.2f} and {1.1 ** 2:.2f}")
    x2_20 = kin_A(0.05, 0.2, deg(20.0))[2]
    line("P008: m_R d2x/dtheta2 at 20 deg, 1.2 x", 1.2 * x2_20, "kg m")
    line("P008: cos phi at 20 deg (r 50, l 200 mm)", cphi(0.05, 0.2, 20.0))
    line("P008 slip: sqrt(900 / (1.2 x 0.050 cos 20 deg)), rod part left out",
         math.sqrt(900.0 / (1.2 * 0.05 * math.cos(deg(20.0)))), "rad/s")
    line("P103: sin phi = (50/175) sin 50", sphi(0.05, 0.175, 50.0))
    line("P103: cos phi", cphi(0.05, 0.175, 50.0))
    line("P104: theta + phi", f"{tsum(0.04, 0.16, 140.0):.4f} deg")
    line("P105 at 65 deg (superseded): theta + phi", f"{tsum(0.07, 0.28, 65.0):.4f} deg")
    line("P107: m_R d2x/dtheta2 at the extended stop, 1.4 x", 1.4 * kin_A(0.06, 0.21, 0.0)[2], "kg m")
    line("P108 (superseded): d2x/dtheta2 at 110 deg (the rig)", kin_A(0.04, 0.14, deg(110.0))[2], "m/rad2")
    line("P108 (superseded): m_R d2x/dtheta2 at 330 deg, 0.8 x", 0.8 * kin_A(0.04, 0.14, deg(330.0))[2], "kg m")
    line("C5: theta + phi at 30 deg (the rig)", f"{tsum(0.04, 0.14, 30.0):.4f} deg")


def gas_force(gas, c, th):
    """E1: the gas load toward the shaft from the gasLoad input form (for the diagnostics only)."""
    k = gas["kind"]
    if k == "force":
        return gas["towardShaftN"]
    if k == "per-half-turn":
        return load_at(dict(c, FLlist=gas["towardShaftN"]), th)
    A = math.pi * gas["boreM"] ** 2 / 4.0
    if k == "single-acting":
        return gas["gaugePressurePa"] * A
    return gas["coverPressurePa"] * A - gas["crankSidePressurePa"] * (A - math.pi * gas["pistonRodM"] ** 2 / 4.0)


def diagnostics_of(inp):
    """The diagnostics of 2.6 for a valid case: D01.static-case at rest; D01.reversal-above-speed-range
    where the reversal speed at the queried angle exists and exceeds the model's 1000 rad/s."""
    c = dict(r=inp["crankRadiusM"], l=inp["rodLengthM"], m=inp["reciprocatingMassKg"], w=inp["crankSpeedRadS"],
             beta=inp["strokeElevationDeg"], FL=0.0)
    codes = []
    if c["w"] == 0.0:
        codes.append("D01.static-case")
    th = inp.get("crankAngleRad")
    if th is not None:
        c["FL"] = gas_force(inp["gasLoad"], c, th)
        wv, _ = reversal_A(c, th)
        if wv is not None and wv > LIMITS["w"][1]:
            codes.append("D01.reversal-above-speed-range")
    return codes


def section_19():
    """Phase B: the run status and diagnostics of every valid fixture, from its inputs (2.6)."""
    header("19. Phase B: status and diagnostics of each valid fixture (2.6), from its inputs")
    for fid in sorted(FIX, key=fixture_order):
        f = FIX[fid]
        if f.get("status") != "valid" or "crankSpeedRadS" not in f.get("inputs", {}):
            continue
        codes = diagnostics_of(f["inputs"])
        label = f"{fid} before the audit repair" if fid == "D01-F18" else fid
        line(label, "valid; diagnostics: " + (", ".join(codes) if codes else "none"))
        f["diagnostics"] = codes
        f["statusLine"] = f"d01:L{len(OUT)}"
    c = preset()
    wv, _ = reversal_A(c, math.radians(75.0))
    codes = diagnostics_of(inputs_of(c, math.radians(75.0)))
    line("D01-F25 at 75 deg: reversal speed", f"{wv:.4f} rad/s; diagnostics: " + ", ".join(codes))
    rec("D01-F25", "at75deg.diagnostics", codes, "codes", None)


def r_short_a(r, l, d, w):
    return w * w * short_A(r, l, math.radians(d))[1]


def exact_a(r, l, th, w):
    """The exact piston acceleration in the form the lesson prints (concept 2), n = l / r."""
    n = l / r
    s2 = math.sin(th) ** 2
    return -r * w * w * (math.cos(th) + (n * n * math.cos(2 * th) + s2 * s2) / (n * n - s2) ** 1.5)


def arm_from_angles(r, l, th):
    """The torque arm r sin(theta + phi) / cos phi: the length OM of the lesson."""
    phi = math.asin(r / l * math.sin(th))
    return r * math.sin(th + phi) / math.cos(phi)


def refresh(fid, label, cc, deg, purpose, gas=None):
    """A replaced assessment case: clear the old expected values and print the new case."""
    FIX[fid]["expected"] = {}
    R = case_report(label, cc, deg, fid=fid, gas=gas, purpose=purpose)
    line("  crank speed", cc["w"], "rad/s")
    rec(fid, "crankSpeedRadS", cc["w"], "rad/s", max(cc["w"], 1.0))
    return R


def section_20():
    """Audit repair (24 December 2026): replaced assessment cases and the values that the repaired
    manuscript quotes. Appended at the end so that no earlier line moves."""
    header("20. Audit repair: replaced items P105, P106, P108 and values quoted by the repaired manuscript")
    fails_before = len(FAILS)
    deg = math.radians
    rpm = lambda n: n * 2 * math.pi / 60.0

    # ---- P105 at 35 deg (the 65 deg case could not tell the answer from F_L x r)
    c17 = dict(r=0.070, l=0.280, m=0.0, w=0.0, FL=3000.0, beta=0)
    R = refresh("D01-F17", "P105: r 70, l 280 mm, at rest, F_L 3000 N, 35 deg", c17, 35.0,
                "P105 O3: r 70, l 280 mm, at rest, F_L 3000 N, 35 deg")
    agree("torque arm", "-dx/dtheta / r sin(theta + phi) / cos phi", -R["x1"], arm_from_angles(0.07, 0.28, deg(35.0)), 0.07, 1e-12)
    line("  torque arm -dx/dtheta = r sin(theta + phi) / cos phi", -R["x1"], "m")
    rec("D01-F17", "torqueArmM", -R["x1"], "m", natural(c17)["m"])
    line("  theta + phi", f"{35 + math.degrees(R['phi']):.4f} deg")
    S = short_forces(c17, deg(35.0))
    line("  short form: torque; error as a share of exact", f"{S['T']:.6f} N m; {100 * (S['T'] - R['T']) / R['T']:+.4f} %")
    line("  F_L x r, and how far it is above the torque", f"{3000 * 0.07:.1f} N m; {100 * (3000 * 0.07 / R['T'] - 1):+.4f} %")

    # ---- P106 as a running case: the inertia force turns the sign of the torque
    c18 = dict(r=0.055, l=0.220, m=1.0, w=rpm(2400), FL=1500.0, beta=0)
    R = refresh("D01-F18", "P106: horizontal, r 55, l 220 mm, 1.0 kg, 2400 rev/min, F_L 1500 N, 30 deg", c18, 30.0,
                "P106 O3: horizontal, r 55, l 220 mm, 1.0 kg, 2400 rev/min, F_L 1500 N, 30 deg")
    agree("acceleration, P106", "closed form / the form printed in the lesson", R["a"], exact_a(0.055, 0.22, deg(30.0), c18["w"]),
          c18["w"] ** 2 * 0.055, 1e-12)
    arm = -R["x1"]
    line("  torque arm -dx/dtheta", arm, "m")
    rec("D01-F18", "torqueArmM", arm, "m", natural(c18)["m"])
    line("  slip: torque with the gas load alone, F_L x arm", 1500.0 * arm, "N m")
    line("  slip: torque with inertia force added, wrong sign", (1500.0 + R["FI"]) * arm, "N m")
    codes = diagnostics_of(FIX["D01-F18"]["inputs"])
    line("D01-F18", "valid; diagnostics: " + (", ".join(codes) if codes else "none"))
    FIX["D01-F18"]["diagnostics"] = codes
    FIX["D01-F18"]["statusLine"] = f"d01:L{len(OUT)}"

    # ---- P108 with new numbers (the old case was the Experiment preset)
    c20 = dict(r=0.045, l=0.180, m=1.0, w=0.0, FL=1000.0, beta=0)
    R = refresh("D01-F20", "P108: horizontal, r 45, l 180 mm, 1.0 kg, F_L 1000 N at 40, 100 and 320 deg", c20, 320.0,
                "P108 O4: horizontal, r 45, l 180 mm, 1.0 kg, F_L 1000 N at 40, 100 and 320 deg")
    for d in (40.0, 100.0, 320.0):
        x2 = kin_A(0.045, 0.18, deg(d))[2]
        agree("acceleration, P108", "closed form / the form printed in the lesson", x2,
              exact_a(0.045, 0.18, deg(d), 1.0), 0.045, 1e-12)
        line(f"  d2x/dtheta2 at {d:g} deg", x2, "m")
        rec("D01-F20", f"at{d:g}deg.d2xDtheta2M", x2, "m/rad2", natural(c20)["m"])
        wv, why = reversal_A(c20, deg(d))
        if wv is None:
            line(f"  reversal speed at {d:g} deg", f"none, infeasible ({why})")
            rec("D01-F20", f"at{d:g}deg.reversalSpeedRadS", "infeasible", "status", None)
            rec("D01-F20", f"at{d:g}deg.reversalSpeedReason", why, "text", None)
        else:
            agree("reversal speed", "closed form / bisection of F_P(w) = 0", wv, reversal_B(c20, deg(d), 1000.0), wv, 1e-12)
            line(f"  reversal speed at {d:g} deg", f"{full(wv)} rad/s = {wv * 60 / (2 * math.pi):.4f} rev/min")
            rec("D01-F20", f"at{d:g}deg.reversalSpeedRadS", wv, "rad/s", wv)
            rec("D01-F20", f"at{d:g}deg.reversalSpeedRevPerMin", wv * 60 / (2 * math.pi), "rev/min", wv * 60 / (2 * math.pi))
    line("  m_R d2x/dtheta2 at 320 deg, 1.0 x", 1.0 * kin_A(0.045, 0.18, deg(320.0))[2], "kg m")
    lo = bisect(lambda t: kin_A(0.045, 0.18, t)[2], 0.5, 2.0)
    hi = bisect(lambda t: kin_A(0.045, 0.18, t)[2], 4.2, 5.8)
    line("  no reversal speed between", f"{math.degrees(lo):.4f} and {math.degrees(hi):.4f} deg")
    line("  slip: reversal speed at the extended stop", reversal_A(c20, 0.0)[0], "rad/s")
    line("  short form: reversal speed at 320 deg",
         math.sqrt(-1000.0 / (1.0 * short_A(0.045, 0.18, deg(320.0))[1])), "rad/s")

    # ---- the exact and the short acceleration: what the short form would give in the items
    emit("  The exact acceleration formula of concept 2 against the closed form, and short-form answers")
    cases = {"P001": (dict(r=0.06, l=0.24, m=1.5, w=rpm(900), FL=0.70e6 * math.pi * 0.09 ** 2 / 4, beta=90), 40.0),
             "P002": (dict(r=0.045, l=0.180, m=1.1, w=rpm(1500), FL=0.40e6 * math.pi * 0.08 ** 2 / 4, beta=0), 135.0),
             "P006": (dict(r=0.035, l=0.125, m=0.6, w=rpm(2400), FL=300.0, beta=-90), 250.0),
             "P008": (dict(r=0.050, l=0.200, m=1.2, w=rpm(1500), FL=900.0, beta=0), 20.0),
             "P102": (dict(r=0.055, l=0.200, m=2.0, w=rpm(1200), FL=0.0, beta=90), 210.0)}
    for name, (cc, d) in cases.items():
        E, S = forces_A(cc, deg(d)), short_forces(cc, deg(d))
        agree(f"acceleration, {name}", "closed form / the form printed in the lesson", E["a"],
              exact_a(cc["r"], cc["l"], deg(d), cc["w"]), cc["w"] ** 2 * cc["r"], 1e-12)
        line(f"  {name} short form: a, F_I, F_P", f"{S['a']:+.4f} m/s2, {-cc['m'] * S['a']:+.4f} N, {S['FP']:+.4f} N")
        line(f"  {name} short F_P with the exact arm: torque", -S["FP"] * E["x1"], "N m")
        line(f"  {name} exact arm; short arm", f"{-E['x1']:+.6f} m; {-short_A(cc['r'], cc['l'], deg(d))[0]:+.6f} m")
    c8 = cases["P008"][0]
    line("  P008 short form: reversal speed", math.sqrt(-900.0 / (1.2 * short_A(0.05, 0.2, deg(20.0))[1])), "rad/s")
    line("  P008 short form: rod force at 1500 rev/min",
         short_forces(c8, deg(20.0))["FP"] / math.cos(forces_A(c8, deg(20.0))["phi"]), "N")
    R5 = forces_A(dict(r=0.10, l=0.30, m=12.0, w=rpm(240), FL=0.50e6 * math.pi * 0.15 ** 2 / 4 -
                       0.10e6 * math.pi * (0.15 ** 2 - 0.03 ** 2) / 4, beta=0), deg(60.0))
    line("  P005 short form: F_I = -12 a; rod slant; cos phi",
         f"{-12.0 * r_short_a(0.10, 0.30, 60.0, rpm(240)):+.4f} N; {math.degrees(R5['phi']):.4f} deg; "
         f"{math.cos(R5['phi']):.6f}")
    line("  P005 torque arm", -R5["x1"], "m")

    # ---- the inertia force and the largest forces where they occur twice
    emit("  Extremes that occur twice over the turn of the engine rig (mirror angles)")
    pr = preset()
    for key, lo_d, hi_d in (("FI", 100.0, 180.0),):
        t, v = grid_then_golden_max(lambda t: -forces_A(pr, t)[key], deg(lo_d), deg(hi_d), 800)
        line("  most negative inertia force", f"{-v:.4f} N at {math.degrees(t):.4f} and {360 - math.degrees(t):.4f} deg")
    for d in (205.1601, 230.2609, 260.3371):
        R = forces_A(pr, deg(d))
        line(f"  at {d:g} deg: F_P, F_Q, F_N", f"{R['FP']:+.4f} N, {R['FQ']:+.4f} N, {R['FN']:+.4f} N")

    # ---- activity 1: the forces at the crank pin at rest; worked example 4 at 60 deg
    for d in (0.0, 90.0, 180.0):
        R = forces_A(preset(w=0.0), deg(d))
        line(f"  rig at rest, {d:g} deg: F_T, F_R", f"{zero(R['FT']):+.4f} N, {R['FR']:+.4f} N")
    x2 = kin_A(0.04, 0.14, deg(60.0))[2]
    wv = reversal_A(preset(), deg(60.0))[0]
    line("  rig at 60 deg: d2x/dtheta2, m_R d2x/dtheta2", f"{x2:+.6f} m, {0.8 * x2:+.6f} kg m")
    line("  rig, extended stop: 0.9 and 1.1 of reversal speed",
         f"{0.9 * reversal_A(preset(), 0.0)[0]:.4f} and {1.1 * reversal_A(preset(), 0.0)[0]:.4f} rad/s")
    line("  rig at 30 deg, at rest: torque arm and OM = x tan phi",
         f"{arm_from_angles(0.04, 0.14, deg(30.0)):.6f} m, "
         f"{kin_A(0.04, 0.14, deg(30.0))[0] * math.tan(kin_A(0.04, 0.14, deg(30.0))[3]):.6f} m")
    line("  P106: theta + phi", f"{30 + math.degrees(math.asin(0.055 / 0.22 * math.sin(deg(30.0)))):.4f} deg")
    emit(f"  route pairs in this section that differ beyond tolerance: {len(FAILS) - fails_before}")


def section_21():
    """Runtime wave 2: numbers of the written sections (slip answers and values the lesson text quotes)
    that no fixture holds. Each is worked out here without the application model and stored in the
    "written" block of draft/fixtures.json. Appended at the end so that no earlier line moves."""
    header("21. Runtime wave 2: numbers of the written sections that no fixture holds")
    deg = math.radians
    rpm = lambda n: n * 2 * math.pi / 60.0
    slant = lambda r, l, d: math.asin(r / l * math.sin(deg(d)))

    def put(key, value, unit=""):
        line(f"  {key}", value, unit)
        WRITTEN[key] = {"value": value, "unit": unit, "line": f"d01:L{len(OUT)}"}

    rig = preset()
    put("radialForceAtRest90N", forces_A(preset(w=0.0), deg(90.0))["FR"], "N")
    for w in (50.0, 150.0, 200.0):
        put(f"rigEffortAtExtendedStop{int(w)}N", forces_A(preset(w=w), 0.0)["FP"], "N")
    reversal = reversal_A(rig, 0.0)[0]
    put("rigReversal09RadS", 0.9 * reversal, "rad/s")
    put("rigReversal11RadS", 1.1 * reversal, "rad/s")
    for key, d in (("rig000", 0.0), ("rig060", 60.0), ("rig120", 120.0)):
        put(f"{key}MassTimesD2xKgM", 0.8 * kin_A(0.04, 0.14, deg(d))[2], "kg m")

    c10 = dict(r=0.045, l=0.180, m=1.1, w=rpm(1500), FL=0.40e6 * math.pi * 0.08 ** 2 / 4, beta=0)
    R10 = forces_A(c10, deg(135.0))
    put("p002SlipInertiaTakenAwayN", c10["FL"] + R10["FI"], "N")
    put("p003SinSlant", math.sin(slant(0.06, 0.24, 40.0)))
    put("p003CosSlant", math.cos(slant(0.06, 0.24, 40.0)))
    put("p003ThetaPlusSlantDeg", 40.0 + math.degrees(slant(0.06, 0.24, 40.0)), "deg")
    put("p004SinSlant", math.sin(slant(0.045, 0.18, 135.0)))
    put("p004CosSlant", math.cos(slant(0.045, 0.18, 135.0)))
    put("p004ThetaPlusSlantDeg", 135.0 + math.degrees(slant(0.045, 0.18, 135.0)), "deg")
    put("p004SlipSideThrustWithCrankAngleN", R10["FP"] * math.tan(deg(135.0)), "N")

    c4 = dict(r=0.10, l=0.30, m=12.0, w=rpm(240),
              FL=0.50e6 * math.pi * 0.15 ** 2 / 4 - 0.10e6 * math.pi * (0.15 ** 2 - 0.03 ** 2) / 4, beta=0)
    E4, S4 = forces_A(c4, deg(60.0)), short_forces(c4, deg(60.0))
    put("p005ShortInertiaForceN", -12.0 * S4["a"], "N")
    put("p005ShortPistonEffortN", S4["FP"], "N")
    put("p005ShortTorqueArmM", -short_A(0.10, 0.30, deg(60.0))[0], "m")
    put("p005ShortLowPercent", 100.0 * (E4["T"] - S4["T"]) / E4["T"], "%")
    put("p005ThetaPlusSlantDeg", 60.0 + math.degrees(slant(0.10, 0.30, 60.0)), "deg")

    c11 = dict(r=0.035, l=0.125, m=0.6, w=rpm(2400), FL=300.0, beta=-90)
    E11, S11 = forces_A(c11, deg(250.0)), short_forces(c11, deg(250.0))
    put("p006ShortMassTimesAccelerationN", 0.6 * S11["a"], "N")
    put("p006ShortTorqueArmM", -short_A(0.035, 0.125, deg(250.0))[0], "m")
    put("p006ThetaPlusSlantDeg", 250.0 + math.degrees(slant(0.035, 0.125, 250.0)), "deg")
    put("p006SlipWithoutWeightNm", -(300.0 - E11["FI"]) * E11["x1"], "N m")

    c12 = dict(r=0.050, l=0.200, m=1.2, w=rpm(1500), FL=900.0, beta=0)
    x2 = kin_A(0.05, 0.2, deg(20.0))[2]
    put("p008MassTimesD2xKgM", 1.2 * x2, "kg m")
    put("p008CosSlant", math.cos(slant(0.05, 0.2, 20.0)))
    put("p008SlipReversalCrankOnlyRadS", math.sqrt(900.0 / (1.2 * 0.050 * math.cos(deg(20.0)))), "rad/s")

    w101 = rpm(3000)
    put("p101SlipInertiaForceN", 0.5 * 0.030 * w101 ** 2, "N")
    put("p101SlipPistonEffortN", 800.0 - 0.5 * 0.030 * w101 ** 2, "N")
    put("p103SlipSideThrustN", 2400.0 * math.tan(deg(50.0)), "N")
    put("p104ThetaPlusSlantDeg", 140.0 + math.degrees(slant(0.040, 0.160, 140.0)), "deg")
    put("p105SlipTorqueNm", 3000.0 * 0.070, "N m")
    put("p105ThetaPlusSlantDeg", 35.0 + math.degrees(slant(0.070, 0.280, 35.0)), "deg")
    c18 = dict(r=0.055, l=0.220, m=1.0, w=rpm(2400), FL=1500.0, beta=0)
    E18 = forces_A(c18, deg(30.0))
    put("p106SlipWithoutInertiaNm", -1500.0 * E18["x1"], "N m")
    put("p106SlipInertiaAddedNm", -(1500.0 + E18["FI"]) * E18["x1"], "N m")
    put("p106ThetaPlusSlantDeg", 30.0 + math.degrees(slant(0.055, 0.220, 30.0)), "deg")
    put("p107MassTimesD2xKgM", 1.4 * kin_A(0.060, 0.210, 0.0)[2], "kg m")
    put("p107SlipRadS", math.sqrt(1500.0 / (1.4 * 0.060)), "rad/s")
    put("p108SlipExtendedStopRadS", math.sqrt(-1000.0 / (1.0 * kin_A(0.045, 0.18, 0.0)[2])), "rad/s")
    put("p002BoreAreaM2", math.pi * 0.080 ** 2 / 4, "m2")
    put("p103SinSlant", math.sin(slant(0.05, 0.175, 50.0)))
    put("p103CosSlant", math.cos(slant(0.05, 0.175, 50.0)))
    put("rig030ThetaPlusSlantDeg", 30.0 + math.degrees(slant(0.040, 0.140, 30.0)), "deg")
    t, v = grid_then_golden_max(lambda t: -forces_A(rig, t)["FI"], deg(100.0), deg(180.0), 800)
    put("rigMostNegativeInertiaForceN", -v, "N")


def fixture_order(fid):
    m = re.match(r"D01-F(\d+)(.*)", fid)
    return (int(m.group(1)), m.group(2))


def write_fixtures(path):
    import json
    doc = {
        "topic": "D01",
        "title": "Slider-crank forces and torque",
        "ssotRevision": "0.3",
        "status": "draft: Phase B, written on the owner's instruction of 24 December 2026; not a scope review, "
                  "source check or faculty approval",
        "generatedBy": "reference/d01_reference.py --fixtures (pure data; do not edit by hand)",
        "lineSource": "reference/d01_reference_output.txt; 'd01:Ln' is line n, the line that prints the value",
        "convention": "D-xy-ccw-v1; SI; angles in rad; strokeElevationDeg an exact degree value; gas loads and the "
                      "piston effort positive toward the shaft; the inertia force positive away from it",
        "toleranceRule": "a numeric value passes when |actual - expected| <= atol + rtol * scale, where scale is the "
                         "natural scale of SSOT 5.1 for the value's unit (forces F_L + |W| + m_R r w^2 (1 + r/l), "
                         "torques that times r, work that times 2r, lengths l + r); refined angles of extremes use "
                         "rtol 1e-7 on 1 rad. Statuses, codes and texts are exact",
        "fixtures": [FIX[k] for k in sorted(FIX, key=fixture_order)],
        "written": WRITTEN,
    }
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(json.dumps(doc, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
    text = "\n".join(OUT) + "\n"
    if "--check" in sys.argv:
        with open(OUTFILE, encoding="utf-8") as fh:
            ok = fh.read() == text
        print("output file identical" if ok else "output file DIFFERS")
        sys.exit(0 if ok and not FAILS else 1)
    sys.stdout.write(text)
    if "--write" in sys.argv:
        with open(OUTFILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
    if "--fixtures" in sys.argv:
        write_fixtures(os.path.join(HERE, "..", "draft", "fixtures.json"))
    sys.exit(1 if FAILS else 0)
