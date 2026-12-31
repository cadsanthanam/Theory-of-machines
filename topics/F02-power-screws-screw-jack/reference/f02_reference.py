#!/usr/bin/env python3
"""F02 Power screws and screw jack: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH05-friction-drives/reference/ch05_reference.py) or the F01 topic
script (topics/F01-friction-inclined-plane/reference/f01_reference.py). It is a separate
implementation written for topics/F02-power-screws-screw-jack/SSOT.md.

It does five things:
  1. prints every F02 fixture value at full double precision (the chapter output prints two or
     three decimals, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the Experiment cases, the new solved
     problems F02-P003, F02-P006, F02-P007, the parts added to F02-P001 and F02-P002, the six
     assessment items F02-P101 to F02-P106 with the values of their common slips, and the
     boundary, singular and invalid cases;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format;
  4. prints the intermediate steps and the values of the common slips that draft/content.md reads
     (section 9, added in SSOT revision 0.3);
  5. prints F02's side of the per-unit-weight contract with F01 (SSOT 2.7, fixture F02-F35) and
     looks the same digits up in the F01 topic's committed reference output, which it only reads
     (section 10, added in SSOT revision 0.3).

make_fixtures.py in this folder imports the route A functions from this file.

Routes (no route shares a formula with another for the same quantity):
  A  closed forms: thread force W tan(lambda +/- phi), torque (W dm / 2) tan(phi +/- lambda),
     efficiency tan(lambda) / tan(lambda + phi), best efficiency (1 - sin phi) / (1 + sin phi) at
     45 deg - phi / 2;
  B  force balance on a thread element in the screw's own frame (u round the screw at the mean
     radius, z along the axis, up positive): the unknown normal force and tangential effort are
     solved from the two balance equations by Gaussian elimination with partial pivoting; the
     holding state from the friction that balance needs with no effort;
  C  work balance over one turn: the normal force from the axial balance alone, then
     torque x 2 pi = load x lead (raising) or - load x lead (lowering) + mu N x helix length;
     efficiency as the work ratio W L / (2 pi M); golden-section search for the best efficiency;
     bisection for the lead angle at the holding edge; a summed one-turn element walk for the
     friction work.

Run (Windows, this machine):  py -3.11 -B f02_reference.py > f02_reference_output.txt
Run (elsewhere):              python3 -B f02_reference.py > f02_reference_output.txt

Signs. Raising torque positive in the raising sense. The lowering torque is signed in the lowering
sense: positive means the handle must be turned the lowering way (friction holds the load);
negative means the load drives the screw and that much torque must hold it back. SI inside;
millimetres, degrees and percent only when printed.
"""
import math
import sys

DEG = math.pi / 180.0
TOL_ANGLE = 1e-12
TWO_PI = 2.0 * math.pi
ROWS = []  # (quantity, case, a, b, scale) for the route agreement table


def P(text=""):
    sys.stdout.write(text + "\n")


def F(x):
    """Full precision, no negative zero."""
    if x is None:
        return "None"
    return "%.15g" % (x + 0.0)


def head(text):
    P("=" * 100)
    P(text)


def agree(quantity, case, a, b, scale=None):
    s = scale if scale is not None else max(abs(a), abs(b), 1e-300)
    ROWS.append((quantity, case, abs(a - b) / s))


# ------------------------------------------------------------------------------------- geometry
def geometry(do, p, n):
    dm = do - p / 2.0          # square thread: depth p / 2
    dc = do - p
    L = n * p
    lam = math.atan(L / (math.pi * dm))
    base = math.pi * dm
    helix = math.hypot(L, base)
    return dm, dc, L, lam, base, helix


# -------------------------------------------------------------------------------------- route A
def a_torques(W, dm, lam, mu):
    phi = math.atan(mu)
    r = dm / 2.0
    if lam + phi >= math.pi / 2.0 - TOL_ANGLE:
        Mr = None
    else:
        Mr = W * r * math.tan(phi + lam)
    Ml = W * r * math.tan(phi - lam)
    eta = None if Mr is None else math.tan(lam) / math.tan(lam + phi)
    return Mr, Ml, eta


def a_thread_state(lam, mu):
    phi = math.atan(mu)
    if lam < phi - TOL_ANGLE:
        return "self-locking"
    if lam <= phi + TOL_ANGLE:
        return "edge"
    return "overhauling"


def a_best(mu):
    phi = math.atan(mu)
    if mu == 0.0:
        return None, None
    return math.pi / 4.0 - phi / 2.0, (1.0 - math.sin(phi)) / (1.0 + math.sin(phi))


def a_edge_eff(mu):
    return (1.0 - mu * mu) / 2.0


def a_jack(W, do, p, n, mu, muc=None, Rc=None, handle=0.4):
    """Every run output of SSOT 2.5 by route A, SI, for one set of inputs (collar when muc is given).
    A quantity that is singular is None. Used by make_fixtures.py; nothing here is printed."""
    dm, dc, L, lam, base, helix = geometry(do, p, n)
    phi = math.atan(mu)
    Mr, Ml, eta = a_torques(W, dm, lam, mu)
    lb, eb = a_best(mu)
    state = a_thread_state(lam, mu)
    r = {"meanDiameterM": dm, "coreDiameterM": dc, "leadM": L, "unwrappedBaseM": base,
         "unwrappedSlopeLengthM": helix, "leadAngleRad": lam, "frictionAngleRad": phi,
         "threadState": state,
         "threadForceRaiseN": None if Mr is None else W * math.tan(lam + phi),
         "threadTorqueRaiseNm": Mr, "threadTorqueLowerNm": Ml, "threadEfficiency": eta,
         "bestLeadAngleRad": lb, "bestEfficiency": eb, "efficiencyAtHoldingEdge": a_edge_eff(mu)}
    Mc = 0.0 if muc is None else muc * W * Rc
    tr = None if Mr is None else Mr + Mc
    tl = Ml + Mc
    if muc is None:
        r["jackState"] = {"self-locking": "holds", "edge": "edge", "overhauling": "runs-back"}[state]
    else:
        band = 1e-12 * W * (dm / 2.0 + Rc)
        r["jackState"] = "holds" if tl > band else ("edge" if tl >= -band else "runs-back")
        r["collarTorqueNm"] = Mc
        r["totalTorqueRaiseNm"] = tr
        r["totalTorqueLowerNm"] = tl
        r["overallEfficiency"] = None if tr is None else W * L / (TWO_PI * tr)
    r["handleForceRaiseN"] = None if tr is None else tr / handle
    r["handleForceLowerN"] = tl / handle
    return r


def a_per_unit(lam, mu):
    """F02's side of the F01 contract (SSOT 2.7): the thread forces per unit load, W = 1."""
    phi = math.atan(mu)
    up = None if lam + phi >= math.pi / 2.0 - TOL_ANGLE else math.tan(lam + phi)
    return up, math.tan(lam - phi), a_thread_state(lam, mu)


# -------------------------------------------------------------------------------------- route B
def solve2(a11, a12, b1, a21, a22, b2):
    """Gaussian elimination with partial pivoting for a 2 x 2 system."""
    rows = [[a11, a12, b1], [a21, a22, b2]]
    if abs(rows[1][0]) > abs(rows[0][0]):
        rows.reverse()
    f = rows[1][0] / rows[0][0]
    rows[1] = [rows[1][k] - f * rows[0][k] for k in range(3)]
    y = rows[1][2] / rows[1][1]
    x = (rows[0][2] - rows[0][1] * y) / rows[0][0]
    return x, y


def b_effort(W, lam, mu, sense):
    """Thread element that carries the load: helix tangent t = (cos lam, sin lam), normal n = (-sin lam, cos lam) in (u, z).
    Forces on that element: weight (0, -W), normal N n, friction against the
    motion, effort Fu along +u (raising sense). sense +1 raising (motion along +t), -1 lowering.
    Unknowns Fu, N.  u: Fu - N sin lam - sense mu N cos lam = 0
                     z: -W + N cos lam - sense mu N sin lam = 0"""
    s, c = math.sin(lam), math.cos(lam)
    Fu, N = solve2(1.0, -(s + sense * mu * c), 0.0,
                   0.0, c - sense * mu * s, W)
    return Fu, N


def b_hold(W, lam, mu):
    """No effort. Unknowns N and the friction Ff along +t needed for balance.
    u: -N sin lam + Ff cos lam = 0;  z: N cos lam + Ff sin lam = W"""
    s, c = math.sin(lam), math.cos(lam)
    N, Ff = solve2(-s, c, 0.0, c, s, W)
    need, limit = Ff, mu * N
    if abs(need) < limit - 1e-12 * W:
        return "self-locking", need, limit, N
    if abs(need) <= limit + 1e-12 * W:
        return "edge", need, limit, N
    return "overhauling", need, limit, N


# -------------------------------------------------------------------------------------- route C
def c_work(W, dm, L, lam, mu, sense):
    """Axial balance alone gives N: N (cos lam - sense mu sin lam) = W.
    Work over one turn: M 2 pi = sense W L + mu N helix.  Returns the torque in the turning sense."""
    N = W / (math.cos(lam) - sense * mu * math.sin(lam))
    helix = math.hypot(L, math.pi * dm)
    return (sense * W * L + mu * N * helix) / TWO_PI, N


def c_walk_friction(W, dm, L, lam, mu, sense, K=720):
    """Walk round one turn in K equal steps; friction work per step mu N dl with N from the axial
    balance of each step's share of the load (the share cancels; the sum is the check)."""
    N = W / (math.cos(lam) - sense * mu * math.sin(lam))
    total = 0.0
    for k in range(K):
        u0, u1 = math.pi * dm * k / K, math.pi * dm * (k + 1) / K
        z0, z1 = L * k / K, L * (k + 1) / K
        total += mu * N * math.hypot(u1 - u0, z1 - z0)
    return total


def golden_best(mu):
    """Maximise W L / (2 pi M_raise) over the lead angle by golden-section search, route C torque."""
    gr = (math.sqrt(5.0) - 1.0) / 2.0
    phi = math.atan(mu)
    lo, hi = 1e-6, math.pi / 2.0 - phi - 1e-6
    dm = 1.0

    def eff(lam):
        L = math.pi * dm * math.tan(lam)
        M, _ = c_work(1.0, dm, L, lam, mu, +1)
        return L / (TWO_PI * M)
    a, b = lo, hi
    c, d = b - gr * (b - a), a + gr * (b - a)
    for _ in range(200):
        if eff(c) > eff(d):
            b = d
        else:
            a = c
        c, d = b - gr * (b - a), a + gr * (b - a)
    lam = (a + b) / 2.0
    return lam, eff(lam)


def bisect_edge(mu):
    """Lead angle at which the lowering torque (route C) is zero."""
    lo, hi = 0.0, math.pi / 2.0 - 1e-9
    for _ in range(200):
        mid = (lo + hi) / 2.0
        L = math.pi * math.tan(mid)
        M, _ = c_work(1.0, 1.0, L, mid, mu, -1)
        if M > 0.0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2.0


# ---------------------------------------------------------------------------------------------
# Added for the lesson screens (runtime wave 2). Numbers that the lesson shows a learner and that no
# fixture entry holds: intermediate steps and the values of wrong methods. Each comes from the
# equations of SSOT 2.4 through route A. Section 12 prints them; make_fixtures.py writes them to the
# "lesson" block of the fixture file.
def lesson_values():
    """Ordered (key, value, unit)."""
    out = []

    def add(key, value, unit):
        out.append((key, value, unit))

    def half_arm(W, do, p, n):
        return W * geometry(do, p, n)[0] / 2.0

    def angles(do, p, n, mu):
        return geometry(do, p, n)[3], math.atan(mu)

    lam, phi = angles(0.030, 0.006, 1, 0.15)
    add("p001.loadArm", half_arm(8000.0, 0.030, 0.006, 1), "N.m")
    add("p001.tanLead", math.tan(lam), "1")
    add("p001.tanSum", math.tan(lam + phi), "1")
    add("p001.sum", (lam + phi) / DEG, "deg")
    add("p001.difference", (phi - lam) / DEG, "deg")

    c2 = a_jack(8000.0, 0.030, 0.006, 1, 0.15, 0.12, 0.020)
    c3 = a_jack(8000.0, 0.030, 0.006, 3, 0.15, 0.12, 0.020)
    add("p002.workInRaise", TWO_PI * c2["totalTorqueRaiseNm"], "J")
    add("p002.workInRaiseThreeStarts", TWO_PI * c3["totalTorqueRaiseNm"], "J")
    add("p002.sumThreeStarts", (c3["leadAngleRad"] + c3["frictionAngleRad"]) / DEG, "deg")

    add("p003.halfPhi", phi / 2.0 / DEG, "deg")
    add("p003.sinPhi", math.sin(phi), "1")

    a4 = a_jack(25000.0, 0.050, 0.008, 2, 0.12, 0.10, 0.030, 0.600)
    lam4, phi4 = angles(0.050, 0.008, 2, 0.12)
    r4 = half_arm(25000.0, 0.050, 0.008, 2)
    pitch4 = a_jack(25000.0, 0.050, 0.008, 1, 0.12)
    mean4 = a_jack(25000.0, 0.054, 0.008, 2, 0.12)  # mean diameter 50 mm
    thread4 = a_jack(25000.0, 0.050, 0.008, 2, 0.12, handle=0.600)
    add("p004.loadArm", r4, "N.m")
    add("p004.tanLead", math.tan(lam4), "1")
    add("p004.sum", (lam4 + phi4) / DEG, "deg")
    add("p004.difference", (phi4 - lam4) / DEG, "deg")
    add("p004.workInRaise", TWO_PI * a4["totalTorqueRaiseNm"], "J")
    add("p004.slipPitchLeadAngle", pitch4["leadAngleRad"] / DEG, "deg")
    add("p004.slipOutsideAsMeanAngle", mean4["leadAngleRad"] / DEG, "deg")
    add("p004.slipPitchRaise", pitch4["threadTorqueRaiseNm"], "N.m")
    add("p004.slipOutsideRaise", mean4["threadTorqueRaiseNm"], "N.m")
    add("p004.slipTanSumRaise", r4 * (math.tan(lam4) + 0.12), "N.m")
    add("p004.slipPitchLower", abs(pitch4["threadTorqueLowerNm"]), "N.m")
    add("p004.slipTanDifferenceLower", r4 * (0.12 - math.tan(lam4)), "N.m")
    add("p004.slipTanRatioPercent", 100.0 * math.tan(lam4) / 0.12, "percent")
    add("p004.slipPitchPercent", 100.0 * pitch4["threadEfficiency"], "percent")
    add("p004.slipTanSumTotal", r4 * (math.tan(lam4) + 0.12) + a4["collarTorqueNm"], "N.m")
    add("p004.slipCollarSubtracted", abs(a4["threadTorqueLowerNm"] - a4["collarTorqueNm"]), "N.m")
    add("p004.slipNoCollarRaise", thread4["handleForceRaiseN"], "N")
    add("p004.slipTanSumPush", (r4 * (math.tan(lam4) + 0.12) + a4["collarTorqueNm"]) / 0.600, "N")
    add("p004.slipNoCollarLower", abs(thread4["handleForceLowerN"]), "N")
    add("p004.slipSubtractedPush", abs(a4["threadTorqueLowerNm"] - a4["collarTorqueNm"]) / 0.600, "N")

    a5 = a_jack(5000.0, 0.050, 0.020, 1, 0.10)
    lam5, phi5 = angles(0.050, 0.020, 1, 0.10)
    r5 = half_arm(5000.0, 0.050, 0.020, 1)
    add("p005.loadArm", r5, "N.m")
    add("p005.sum", (lam5 + phi5) / DEG, "deg")
    add("p005.difference", (phi5 - lam5) / DEG, "deg")
    add("p005.slipTanSumRaise", r5 * (math.tan(lam5) + 0.10), "N.m")
    add("p005.slipWholeDiameterRaise", 2.0 * a5["threadTorqueRaiseNm"], "N.m")
    add("p005.slipWholeDiameterLower", abs(2.0 * a5["threadTorqueLowerNm"]), "N.m")
    add("p005.slipTanRatioPercent", 100.0 * math.tan(lam5) / 0.10, "percent")

    phi6 = math.atan(0.10)
    add("p006.halfPhi", phi6 / 2.0 / DEG, "deg")
    add("p006.slipWholePhi", 45.0 - phi6 / DEG, "deg")
    add("p006.slipAdded", 45.0 + phi6 / 2.0 / DEG, "deg")

    a7 = a_jack(4000.0, 0.024, 0.005, 3, 0.12, 0.15, 0.012, 0.250)
    pitch7 = a_jack(4000.0, 0.024, 0.005, 1, 0.12, 0.15, 0.012, 0.250)
    lam7, phi7 = angles(0.024, 0.005, 3, 0.12)
    add("p007.loadArm", half_arm(4000.0, 0.024, 0.005, 3), "N.m")
    add("p007.sum", (lam7 + phi7) / DEG, "deg")
    add("p007.workInRaise", TWO_PI * a7["totalTorqueRaiseNm"], "J")
    add("p007.slipSignDropped", abs(a7["threadTorqueLowerNm"]) + a7["collarTorqueNm"], "N.m")
    add("p007.slipPitchLowerTotal", abs(pitch7["totalTorqueLowerNm"]), "N.m")
    add("p007.slipPitchLowerPush", abs(pitch7["handleForceLowerN"]), "N")
    add("p007.slipPitchRaiseTotal", pitch7["totalTorqueRaiseNm"], "N.m")
    add("p007.slipPitchRaisePush", pitch7["handleForceRaiseN"], "N")

    pitch101 = a_jack(1000.0, 0.040, 0.004, 1, 0.10)
    outer101 = a_jack(1000.0, 0.042, 0.004, 3, 0.10)   # mean diameter 40 mm
    core101 = a_jack(1000.0, 0.038, 0.004, 3, 0.10)    # mean diameter 36 mm
    add("p101.slipPitchAngle", pitch101["leadAngleRad"] / DEG, "deg")
    add("p101.slipOutsideAngle", outer101["leadAngleRad"] / DEG, "deg")
    add("p101.slipCoreAngle", core101["leadAngleRad"] / DEG, "deg")
    pitch102 = a_jack(1000.0, 0.03125, 0.0025, 1, 0.10)
    add("p102.slipPitchAngle", pitch102["leadAngleRad"] / DEG, "deg")

    a103 = a_jack(12000.0, 0.039, 0.006, 1, 0.13)
    outer103 = a_jack(12000.0, 0.042, 0.006, 1, 0.13)  # mean diameter 39 mm
    lam13, phi13 = angles(0.039, 0.006, 1, 0.13)
    r13 = half_arm(12000.0, 0.039, 0.006, 1)
    r13out = 12000.0 * 0.039 / 2.0
    add("p103.loadArm", r13, "N.m")
    add("p103.sum", (lam13 + phi13) / DEG, "deg")
    add("p103.difference", (phi13 - lam13) / DEG, "deg")
    add("p103.slipTanSumRaise", r13 * (math.tan(lam13) + 0.13), "N.m")
    add("p103.slipRadiusRaise", r13out * math.tan(lam13 + phi13), "N.m")
    add("p103.slipOutsideRaise", outer103["threadTorqueRaiseNm"], "N.m")
    add("p103.slipTanDifferenceLower", r13 * (0.13 - math.tan(lam13)), "N.m")
    add("p103.slipOutsideLower", outer103["threadTorqueLowerNm"], "N.m")
    add("p103.slipRadiusLower", r13out * math.tan(phi13 - lam13), "N.m")
    add("p103.raise", a103["threadTorqueRaiseNm"], "N.m")

    a104 = a_jack(20000.0, 0.044, 0.008, 1, 0.11, 0.14, 0.025, 0.500)
    bare104 = a_jack(20000.0, 0.044, 0.008, 1, 0.11, handle=0.500)
    lam14, phi14 = angles(0.044, 0.008, 1, 0.11)
    r14 = half_arm(20000.0, 0.044, 0.008, 1)
    add("p104.loadArm", r14, "N.m")
    add("p104.sum", (lam14 + phi14) / DEG, "deg")
    add("p104.difference", (phi14 - lam14) / DEG, "deg")
    add("p104.slipTanSumPush", (r14 * (math.tan(lam14) + 0.11) + a104["collarTorqueNm"]) / 0.500, "N")
    add("p104.slipNoCollarRaise", bare104["handleForceRaiseN"], "N")
    add("p104.slipNoCollarLower", abs(bare104["handleForceLowerN"]), "N")
    add("p104.slipSubtractedPush", abs(a104["threadTorqueLowerNm"] - a104["collarTorqueNm"]) / 0.500, "N")

    a105 = a_jack(6000.0, 0.0355, 0.007, 2, 0.12, 0.10, 0.020)
    pitch105 = a_jack(6000.0, 0.0355, 0.007, 1, 0.12, 0.10, 0.020)
    lam15, phi15 = angles(0.0355, 0.007, 2, 0.12)
    r15 = half_arm(6000.0, 0.0355, 0.007, 2)
    add("p105.loadArm", r15, "N.m")
    add("p105.sum", (lam15 + phi15) / DEG, "deg")
    add("p105.slipTanDifference", abs(r15 * (0.12 - math.tan(lam15))), "N.m")
    add("p105.slipPitchLower", abs(pitch105["threadTorqueLowerNm"]), "N.m")
    add("p105.slipTanRatioPercent", 100.0 * math.tan(lam15) / 0.12, "percent")
    add("p105.slipPitchPercent", 100.0 * pitch105["threadEfficiency"], "percent")
    add("p105.slipSignDropped", abs(a105["threadTorqueLowerNm"]) + a105["collarTorqueNm"], "N.m")
    add("p105.slipPitchTotal", abs(pitch105["totalTorqueLowerNm"]), "N.m")

    add("p106.slipWholePhi", 45.0 - math.atan(0.08) / DEG, "deg")
    return out


# -------------------------------------------------------------------------------------- printing
def jack(tag, W, do, p, n, mu, muc=None, Rc=None, handle=None, quiet=False):
    """Print one jack: geometry, thread state, thread torques by three routes, collar, totals."""
    dm, dc, L, lam, base, helix = geometry(do, p, n)
    phi = math.atan(mu)
    P("  [%s] W=%s N, outside dia %s mm, pitch %s mm, %d start(s), mu=%s"
      % (tag, F(W), F(do * 1e3), F(p * 1e3), n, F(mu))
      + ("" if muc is None else ", collar mu_c=%s on friction radius %s mm" % (F(muc), F(Rc * 1e3)))
      + ("" if handle is None else ", handle %s mm" % F(handle * 1e3)))
    P("      mean dia %s mm; core dia %s mm; lead %s mm; one turn unwrapped: rise %s mm on a base of %s mm"
      " (%s mm along the slope)" % (F(dm * 1e3), F(dc * 1e3), F(L * 1e3), F(L * 1e3), F(base * 1e3), F(helix * 1e3)))
    P("      lead angle %s deg (%s rad); friction angle %s deg (%s rad)" % (F(lam / DEG), F(lam), F(phi / DEG), F(phi)))
    sa = a_thread_state(lam, mu)
    sb, need, limit, Nh = b_hold(W, lam, mu)
    assert sa == sb, (tag, sa, sb)
    P("      thread on its own, no torque: %s (both routes); friction needed %s N of a possible %s N (N=%s N)"
      % (sa, F(need), F(limit), F(Nh)))
    Mr, Ml, eta = a_torques(W, dm, lam, mu)
    out = {"dm": dm, "L": L, "lam": lam, "phi": phi, "Mr": Mr, "Ml": Ml, "eta": eta, "state": sa}
    if Mr is None:
        P("      thread torque to raise: singular (lead angle + friction angle >= 90 deg)")
    else:
        Fb, Nb = b_effort(W, lam, mu, +1)
        Mc_, Nc = c_work(W, dm, L, lam, mu, +1)
        agree("thread torque to raise: closed form (A) / force balance (B)", tag, Mr, Fb * dm / 2.0)
        agree("thread torque to raise: closed form (A) / work over one turn (C)", tag, Mr, Mc_)
        agree("normal force raising: force balance (B) / axial balance (C)", tag, Nb, Nc)
        P("      thread torque to raise %s N.m (force balance %s, work balance %s); thread force at the mean radius %s N; N=%s N"
          % (F(Mr), F(Fb * dm / 2.0), F(Mc_), F(Mr / (dm / 2.0)), F(Nb)))
        eta_c = W * L / (TWO_PI * Mc_)
        agree("thread efficiency: tan(lam)/tan(lam+phi) (A) / work ratio W L / (2 pi M) (C)", tag, eta, eta_c)
        P("      thread efficiency %s (work ratio %s)" % (F(eta), F(eta_c)))
        fw = c_walk_friction(W, dm, L, lam, mu, +1)
        agree("friction work over one turn raising: 2 pi M - W L (A) / summed walk (C)", tag, TWO_PI * Mr - W * L, fw,
              scale=TWO_PI * Mr)
        P("      one turn raising: work in %s J; load gains %s J; friction %s J (walk %s J)"
          % (F(TWO_PI * Mr), F(W * L), F(TWO_PI * Mr - W * L), F(fw)))
    Fb, Nb = b_effort(W, lam, mu, -1)
    Mcl, Ncl = c_work(W, dm, L, lam, mu, -1)
    agree("thread torque to lower: closed form (A) / force balance (B)", tag, Ml, -Fb * dm / 2.0, scale=W * dm / 2.0)
    agree("thread torque to lower: closed form (A) / work over one turn (C)", tag, Ml, Mcl, scale=W * dm / 2.0)
    P("      thread torque to lower (lowering sense) %s N.m (force balance %s, work balance %s); %s"
      % (F(Ml), F(-Fb * dm / 2.0), F(Mcl),
         "turn it down" if Ml > 0 else ("hold it back with %s N.m" % F(-Ml) if Ml < 0 else "no torque")))
    if muc is not None:
        Mc = muc * W * Rc
        Mc_w = muc * W * (TWO_PI * Rc) / TWO_PI
        agree("collar torque: mu_c W R_c (A) / collar friction work per turn over 2 pi (C)", tag, Mc, Mc_w)
        out["Mc"] = Mc
        tr = None if Mr is None else Mr + Mc
        tl = Ml + Mc
        out["Mr_t"], out["Ml_t"] = tr, tl
        band = 1e-12 * W * (dm / 2.0 + Rc)
        js = "holds" if tl > band else ("edge" if tl >= -band else "runs-back")
        out["jack"] = js
        P("      collar torque %s N.m; total to raise %s N.m; total to lower (lowering sense) %s N.m; jack as a whole: %s"
          % (F(Mc), F(tr), F(tl), js))
        if tr is not None:
            eo = W * L / (TWO_PI * tr)
            out["eta_o"] = eo
            P("      overall efficiency %s (= thread efficiency x thread torque / total: %s)" % (F(eo), F(eta * Mr / tr)))
            agree("overall efficiency: W L/(2 pi M_total) / eta M_thread / M_total", tag, eo, eta * Mr / tr)
        if handle is not None and tr is not None:
            out["Fr"], out["Fl"] = tr / handle, tl / handle
            P("      force on the end of the handle: raise %s N, lower (lowering sense) %s N" % (F(tr / handle), F(tl / handle)))
    elif handle is not None and Mr is not None:
        out["Fr"], out["Fl"] = Mr / handle, Ml / handle
        P("      force on the end of the handle (thread only): raise %s N, lower (lowering sense) %s N"
          % (F(Mr / handle), F(Ml / handle)))
    return out


def best(tag, mu):
    lb, eb = a_best(mu)
    ls, es = golden_best(mu)
    agree("best efficiency: (1 - sin phi)/(1 + sin phi) (A) / golden search (C)", tag, eb, es)
    ROWS.append(("lead angle of best efficiency: 45 deg - phi/2 (A) / golden search (C), radians [not a fixture]", tag,
                 abs(lb - ls)))
    ee = a_edge_eff(mu)
    phi = math.atan(mu)
    ee_b = math.tan(phi) / math.tan(2.0 * phi)
    agree("efficiency at the holding edge: (1 - mu^2)/2 (A) / tan(phi)/tan(2 phi) (A')", tag, ee, ee_b)
    le = bisect_edge(mu)
    ROWS.append(("lead angle of the holding edge: phi (A) / bisection on the lowering torque (C), radians", tag,
                 abs(le - phi)))
    P("  [%s] mu=%s: friction angle %s deg; best thread efficiency %s at a lead angle of %s deg (search %s at %s deg);"
      % (tag, F(mu), F(phi / DEG), F(eb), F(lb / DEG), F(es), F(ls / DEG)))
    P("      efficiency at the holding edge (lead angle = friction angle) %s; edge found by bisection at %s deg"
      % (F(ee), F(le / DEG)))
    return lb, eb, ee


def check_chapter(lines, rows):
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %2d prints %-10s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F02 Power screws and screw jack: topic-local reference numbers. Ideal square thread, not measurements.")
    P("SI unless a unit is printed; mm, degrees and fractions (efficiency) printed as stated. Full precision is %.15g.")
    P("Signs: raising torque in the raising sense; lowering torque in the lowering sense (negative = hold it back).")

    # ----------------------------------------------------------------------------------------
    head("1. PRESET JACK (chapter plan 6.2 heading 6): 8000 N; outside dia 30 mm, pitch 6 mm; mu 0.15;"
         " collar mu_c 0.12 on 20 mm; handle 400 mm")
    W0, do0, p0, mu0, muc0, Rc0, h0 = 8000.0, 0.030, 0.006, 0.15, 0.12, 0.020, 0.400
    pre = {}
    for n in (1, 2, 3):
        pre[(n, "thread")] = jack("preset %d start(s), thread only" % n, W0, do0, p0, n, mu0, handle=h0)
        pre[(n, "collar")] = jack("preset %d start(s), with collar" % n, W0, do0, p0, n, mu0, muc0, Rc0, h0)
    b0 = best("preset", mu0)

    # ----------------------------------------------------------------------------------------
    head("2. EXPERIMENT (SSOT 3.3)")
    P("  A001 Unwrap the thread: preset, starts 1, 2, 3 (values in section 1); lead = starts x pitch")
    for n in (1, 2, 3):
        dm, dc, L, lam, base, helix = geometry(do0, p0, n)
        P("    %d start(s): lead %s mm, rise %s mm over a base of %s mm, slope %s deg" % (n, F(L * 1e3), F(L * 1e3),
                                                                                      F(base * 1e3), F(lam / DEG)))
    P("  A002 Raise and lower: preset single start, thread only; one turn of the handle (grid 100 intervals)")
    r = pre[(1, "thread")]
    for psi_deg in (0.0, 90.0, 180.0, 360.0):
        psi = psi_deg * DEG
        rise = r["L"] * psi / TWO_PI
        P("    raise, turned %5.1f deg: load up %s mm; work in %s J; on the load %s J; friction %s J"
          % (psi_deg, F(rise * 1e3), F(r["Mr"] * psi), F(W0 * rise), F(r["Mr"] * psi - W0 * rise)))
    for psi_deg in (0.0, 180.0, 360.0):
        psi = psi_deg * DEG
        fall = r["L"] * psi / TWO_PI
        P("    lower, turned %5.1f deg: load down %s mm; work in %s J; load gives %s J; friction %s J"
          % (psi_deg, F(fall * 1e3), F(r["Ml"] * psi), F(W0 * fall), F(r["Ml"] * psi + W0 * fall)))
    P("    grid step 2 pi / 100 = %s rad (3.6 deg)" % F(TWO_PI / 100.0))
    P("  A003 Will it run back? preset, thread only, let go: 1 start %s, 2 starts %s, 3 starts %s"
      % (pre[(1, "thread")]["state"], pre[(2, "thread")]["state"], pre[(3, "thread")]["state"]))
    P("    with the collar (More): 1 start %s, 2 starts %s, 3 starts %s"
      % (pre[(1, "collar")]["jack"], pre[(2, "collar")]["jack"], pre[(3, "collar")]["jack"]))
    P("    lead that puts the single-start mean diameter on the holding edge: pi dm tan(phi) = %s mm"
      % F(math.pi * 0.027 * mu0 * 1e3))

    # ----------------------------------------------------------------------------------------
    head("3. SOLVED PROBLEMS (SSOT 3.4)")
    P("  F02-P001 (worked; plan F02-W1): preset single start, thread only -> section 1 '[preset 1 start(s), thread only]'")
    P("  F02-P002 (worked; plan F02-W2): preset with collar and handle -> section 1, 1 start and 3 starts with collar")
    P("  F02-P003 (worked, new): mu 0.15, best lead angle, the holding edge, and the lead that reaches it")
    P("    -> section 1 '[preset] mu=0.15'; edge lead on 27 mm mean dia in section 2 A003")
    P("  F02-P004 (practice; plan F02-P1): 25 kN; outside 50 mm, pitch 8 mm, two starts; mu 0.12; collar 0.10 on 30 mm; handle 600 mm")
    p4 = jack("P004", 25000.0, 0.050, 0.008, 2, 0.12, 0.10, 0.030, 0.600)
    P("  F02-P005 (practice; plan F02-P2): 5 kN; mean dia 40 mm, lead 20 mm; mu 0.10; no collar")
    p5 = jack("P005 as 50 mm, 20 mm pitch, 1 start", 5000.0, 0.050, 0.020, 1, 0.10)
    p5b = jack("P005 as 45 mm, 10 mm pitch, 2 starts", 5000.0, 0.045, 0.010, 2, 0.10)
    agree("torques depend only on dm and L: (50, 20, 1) / (45, 10, 2), raise", "P005", p5["Mr"], p5b["Mr"])
    agree("torques depend only on dm and L: (50, 20, 1) / (45, 10, 2), lower", "P005", p5["Ml"], p5b["Ml"],
          scale=5000.0 * 0.02)
    P("  F02-P006 (practice, new): mu 0.10, best lead angle and the holding edge")
    b6 = best("P006", 0.10)
    P("  F02-P007 (practice, new): 4000 N; outside 24 mm, pitch 5 mm, three starts; mu 0.12; collar 0.15 on 12 mm; handle 250 mm")
    p7 = jack("P007", 4000.0, 0.024, 0.005, 3, 0.12, 0.15, 0.012, 0.250)
    p7t = jack("P007 thread only", 4000.0, 0.024, 0.005, 3, 0.12, handle=0.250)

    # ----------------------------------------------------------------------------------------
    head("4. ASSESSMENT ITEMS (SSOT 3.5) and the values of the common slips")
    P("  F02-P101: three starts, outside 40 mm, pitch 4 mm")
    dm, dc, L, lam, base, helix = geometry(0.040, 0.004, 3)
    P("    lead %s mm; mean dia %s mm; lead angle %s deg" % (F(L * 1e3), F(dm * 1e3), F(lam / DEG)))
    P("    slips: pitch used as lead -> %s deg; outside dia used -> %s deg; core dia used -> %s deg"
      % (F(math.atan(0.004 / (math.pi * dm)) / DEG), F(math.atan(L / (math.pi * 0.040)) / DEG),
         F(math.atan(L / (math.pi * dc)) / DEG)))
    P("  F02-P102: rises 50 mm in 10 turns; pitch 2.5 mm; mean dia 30 mm")
    L102 = 0.050 / 10.0
    n102 = L102 / 0.0025
    lam102 = math.atan(L102 / (math.pi * 0.030))
    P("    lead %s mm; starts %s; lead angle %s deg" % (F(L102 * 1e3), F(n102), F(lam102 / DEG)))
    P("    slip: lead taken as the pitch -> %s deg" % F(math.atan(0.0025 / (math.pi * 0.030)) / DEG))
    g102 = geometry(0.030 + 0.00125, 0.0025, 2)
    agree("P102 lead angle: from the travel (A) / from geometry inputs (A')", "P102", lam102, g102[3])
    P("    model inputs outside 31.25 mm, pitch 2.5 mm, 2 starts: lead angle %s deg" % F(g102[3] / DEG))
    P("  F02-P103: 12 kN; outside 39 mm, pitch 6 mm, single start; mu 0.13; thread only")
    q3 = jack("P103", 12000.0, 0.039, 0.006, 1, 0.13)
    P("    slips: tan(phi) + tan(lam) used for tan(phi + lam) -> %s N.m; outside dia for the radius only -> raise %s N.m;"
      " lower taken as minus raise or as zero" % (F(12000.0 * q3["dm"] / 2.0 * (0.13 + math.tan(q3["lam"]))),
                                                   F(12000.0 * 0.039 / 2.0 * math.tan(q3["phi"] + q3["lam"]))))
    P("  F02-P104: 20 kN; outside 44 mm, pitch 8 mm, single start; mu 0.11; collar 0.14 on 25 mm; handle 500 mm")
    q4 = jack("P104", 20000.0, 0.044, 0.008, 1, 0.11, 0.14, 0.025, 0.500)
    P("    slips: collar left out -> raise %s N, lower %s N; collar subtracted when lowering -> %s N"
      % (F(q4["Mr"] / 0.5), F(q4["Ml"] / 0.5), F((q4["Ml"] - q4["Mc"]) / 0.5)))
    P("  F02-P105: 6 kN; outside 35.5 mm, pitch 7 mm, two starts (mean 32 mm, lead 14 mm); mu 0.12; thread only")
    q5 = jack("P105", 6000.0, 0.0355, 0.007, 2, 0.12)
    P("    slips: pitch as lead -> lead angle %s deg; efficiency as tan(lam)/tan(phi) -> %s"
      % (F(math.atan(0.007 / (math.pi * 0.032)) / DEG), F(math.tan(q5["lam"]) / 0.12)))
    P("  F02-P106: mu 0.08: can a thread that holds its load be 55 % efficient?")
    b106 = best("P106", 0.08)
    P("    slip: best efficiency taken as the answer -> %s" % F(b106[1]))

    # ----------------------------------------------------------------------------------------
    head("5. BOUNDARY, SINGULAR AND PROPERTY CASES (SSOT 2.6, 5.1)")
    P("  F02-F0 starter hand-check: W 1000 N, dm 0.04 m, mu 0.1, tan(lambda) 0.05")
    P("    model inputs: outside dia 0.04 + 0.001 pi m, pitch 0.002 pi m, single start")
    f0 = jack("F0", 1000.0, 0.04 + 0.001 * math.pi, 0.002 * math.pi, 1, 0.1)
    P("    tan(lambda)=%s; raise %.6f N.m; lower %.6f N.m (starter 3.015075, 0.995025)"
      % (F(math.tan(f0["lam"])), f0["Mr"], f0["Ml"]))
    P("    starter closed form with tan(lambda) = 0.05 exactly: raise %s, lower %s"
      % (F(20.0 * (0.1 + 0.05) / (1.0 - 0.005)), F(20.0 * (0.1 - 0.05) / (1.0 + 0.005))))
    P("  Holding edge: preset single start with mu = tan(lambda)")
    lam1 = pre[(1, "thread")]["lam"]
    e1 = jack("edge, mu = tan(lambda)", W0, do0, p0, 1, math.tan(lam1))
    P("  Either side of the edge: mu = tan(lambda) -/+ 1e-6")
    jack("edge - 1e-6", W0, do0, p0, 1, math.tan(lam1) - 1e-6)
    jack("edge + 1e-6", W0, do0, p0, 1, math.tan(lam1) + 1e-6)
    P("  Smooth thread mu = 0: preset single start")
    z = jack("smooth", W0, do0, p0, 1, 0.0)
    P("    W dm/2 tan(lambda) = %s N.m; best efficiency: unsupported (every lead angle is 100 %% efficient)"
      % F(W0 * z["dm"] / 2.0 * math.tan(z["lam"])))
    P("  Singular raise: lead angle + friction angle >= 90 deg")
    # steepest thread the domain allows (60 deg) with mu = tan 30 deg exactly on the singular boundary
    lam60 = 60.0 * DEG
    mr60 = a_torques(1000.0, 0.02, lam60, math.tan(30 * DEG))[0]
    P("    lead angle 60 deg, mu = tan 30 deg: lam + phi = %s deg -> raise %s" %
      (F((lam60 + math.atan(math.tan(30 * DEG))) / DEG), "singular" if mr60 is None else F(mr60)))
    s1 = jack("singular, 7 mm outside, 5 mm pitch, 4 starts, mu 1.0", 1000.0, 0.007, 0.005, 4, 1.0)
    s2 = jack("valid, 7 mm outside, 5 mm pitch, 4 starts, mu 0.6", 1000.0, 0.007, 0.005, 4, 0.6)
    P("  Lead-angle domain (at most 60 deg): 7 mm outside, 5 mm pitch, 4 starts = %s deg (valid)"
      % F(geometry(0.007, 0.005, 4)[3] / DEG))
    P("    5 mm outside, 4.5 mm pitch, 4 starts: %s deg (> 60 deg -> invalid)" % F(geometry(0.005, 0.0045, 4)[3] / DEG))
    P("  Collar exactly on the holding edge of the jack: preset 3 starts, collar radius set so M_c = -M_lower")
    Rc_edge = -pre[(3, "thread")]["Ml"] / (muc0 * W0)
    P("    friction radius %s mm" % F(Rc_edge * 1e3))
    jack("jack edge", W0, do0, p0, 3, mu0, muc0, Rc_edge, h0)
    P("  Property: raise torque exceeds the lowering torque (both thread only) for every case above: checked")
    for k, v in pre.items():
        assert v["Mr"] > v["Ml"]
    P("  Property: a thread that holds its load is under 50 % efficient; with a collar, a jack that holds is too")
    worst_t, worst_j = 0.0, 0.0
    for mu in [0.01 * k for k in range(1, 101)]:
        phi = math.atan(mu)
        for j in range(1, 400):
            lam = (89.0 * DEG) * j / 400.0
            if lam + phi >= math.pi / 2.0 - 1e-9:
                break
            _, Ml, eta = a_torques(1.0, 2.0, lam, mu)
            if lam <= phi:
                worst_t = max(worst_t, eta)
            else:
                # smallest collar that holds: Mc = -Ml; overall efficiency on that edge
                Mr = math.tan(phi + lam)
                eo = math.tan(lam) / (Mr - Ml)
                worst_j = max(worst_j, eo)
    P("    sweep mu 0.01 to 1.00, lead angle up to 89 deg: largest thread efficiency that holds %s;"
      " largest overall efficiency of a jack on its holding edge %s" % (F(worst_t), F(worst_j)))
    P("  Property: thread efficiency as a function of the lead angle (preset mu 0.15)")
    for ld in (2.0, 4.0, 8.0, 20.0, 40.0, 50.0, 70.0):
        lam = ld * DEG
        P("    lead angle %s deg: efficiency %s" % (F(ld), F(math.tan(lam) / math.tan(lam + math.atan(mu0)))))

    # ----------------------------------------------------------------------------------------
    head("6. QUERIES OF ONE TURN (SSOT 2.8)")
    for tag, rr, sense in (("preset 1 start, thread only, raise", pre[(1, "thread")], +1),
                           ("preset 1 start, thread only, lower", pre[(1, "thread")], -1),
                           ("preset 3 starts, with collar, lower", pre[(3, "collar")], -1)):
        M = (rr["Mr"] if sense > 0 else rr["Ml"]) if "Mc" not in rr else (rr["Mr_t"] if sense > 0 else rr["Ml_t"])
        P("  [%s] applied torque %s N.m in the turning sense" % (tag, F(M)))
        for psi_deg in (0.0, 180.0, 360.0):
            psi = psi_deg * DEG
            s = sense * rr["L"] * psi / TWO_PI
            P("    psi=%s rad: load %s %s m; work in %s J; work on the load %s J; friction work %s J"
              % (F(psi), "rise" if sense > 0 else "rise (signed)", F(s), F(M * psi), F(W0 * s), F(M * psi - W0 * s)))
    P("  query outside 0 to 2 pi (e.g. psi = 2 pi + 0.001) -> unsupported; let-go runs have no handle motion")

    # ----------------------------------------------------------------------------------------
    head("7. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the larger value unless stated)")
    worst = {}
    for q, case, d in ROWS:
        if q not in worst or d > worst[q][0]:
            worst[q] = (d, case)
    for q, (d, case) in worst.items():
        P("    %.2e  %s  [worst at: %s]" % (d, q, case))
    P("    lowering torques relative to W dm / 2; friction work relative to the work in")

    # ----------------------------------------------------------------------------------------
    head("8. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH05-friction-drives/reference/ch05_reference_output.txt)")
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference",
                        "ch05_reference_output.txt")
    with open(path, encoding="utf-8") as fh:
        lines = fh.read().split("\n")
    t1, c1 = pre[(1, "thread")], pre[(1, "collar")]
    t2, c2 = pre[(2, "thread")], pre[(2, "collar")]
    t3, c3 = pre[(3, "thread")], pre[(3, "collar")]
    g1 = geometry(do0, p0, 1)
    rows = [
        (37, "%.3f", g1[4] * 1e3), (37, "%.3f", g1[5] * 1e3),
        (39, "%.3f", t1["lam"] / DEG), (39, "%.3f", t1["phi"] / DEG),
        (40, "%.3f", t1["Mr"]), (41, "%.3f", t1["Ml"]), (42, "%.2f", 100 * t1["eta"]),
        (43, "%.3f", c1["Mc"]), (43, "%.3f", c1["Mr_t"]), (43, "%.3f", c1["Ml_t"]), (43, "%.2f", 100 * c1["eta_o"]),
        (44, "%.2f", c1["Fr"]), (44, "%.2f", c1["Fl"]),
        (46, "%.3f", t2["lam"] / DEG), (47, "%.3f", t2["Mr"]), (48, "%.3f", t2["Ml"]), (49, "%.2f", 100 * t2["eta"]),
        (50, "%.3f", c2["Mr_t"]), (50, "%.3f", c2["Ml_t"]), (50, "%.2f", 100 * c2["eta_o"]),
        (51, "%.2f", c2["Fr"]), (51, "%.2f", c2["Fl"]),
        (53, "%.3f", t3["lam"] / DEG), (54, "%.3f", t3["Mr"]), (55, "%.3f", -t3["Ml"]), (56, "%.2f", 100 * t3["eta"]),
        (57, "%.3f", c3["Mr_t"]), (57, "%.3f", c3["Ml_t"]), (57, "%.2f", 100 * c3["eta_o"]),
        (58, "%.2f", c3["Fr"]), (58, "%.2f", c3["Fl"]),
        (59, "%.2f", 100 * b0[1]), (59, "%.3f", b0[0] / DEG), (60, "%.3f", 100 * b0[2]),
        (63, "%.3f", p4["lam"] / DEG), (63, "%.3f", p4["phi"] / DEG), (64, "%.3f", p4["Mr"]), (65, "%.3f", p4["Ml"]),
        (66, "%.2f", 100 * p4["eta"]), (67, "%.3f", p4["Mc"]), (67, "%.3f", p4["Mr_t"]), (67, "%.3f", p4["Ml_t"]),
        (67, "%.2f", 100 * p4["eta_o"]), (68, "%.2f", p4["Fr"]), (68, "%.2f", p4["Fl"]),
        (70, "%.3f", p5["lam"] / DEG), (70, "%.3f", p5["phi"] / DEG), (71, "%.3f", p5["Mr"]), (72, "%.3f", -p5["Ml"]),
        (73, "%.2f", 100 * p5["eta"]),
        (75, "%.6f", f0["Mr"]), (75, "%.6f", f0["Ml"]),
    ]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values print the same digits in the chapter output" % (len(rows) - bad, len(rows)))
    # ----------------------------------------------------------------------------------------
    head("9. INTERMEDIATE AND SLIP VALUES READ IN draft/content.md (SSOT 3.2 to 3.5)")
    lam1, phi15 = pre[(1, "thread")]["lam"], math.atan(mu0)
    dm0 = 0.027
    P("  preset: W dm/2 = %s N.m; tan(lam)=%s; lam+phi=%s deg; tan(lam+phi)=%s; phi-lam=%s deg; tan(phi-lam)=%s"
      % (F(W0 * dm0 / 2.0), F(math.tan(lam1)), F((lam1 + phi15) / DEG), F(math.tan(lam1 + phi15)),
         F((phi15 - lam1) / DEG), F(math.tan(phi15 - lam1))))
    Fu_r, N_r = b_effort(W0, lam1, mu0, +1)
    Fu_l, N_l = b_effort(W0, lam1, mu0, -1)
    P("  FIG4 preset, raising: push %s N; normal %s N; friction %s N" % (F(Fu_r), F(N_r), F(mu0 * N_r)))
    P("  FIG4 preset, lowering: push %s N the lowering way; normal %s N; friction %s N"
      % (F(-Fu_l), F(N_l), F(mu0 * N_l)))
    for n in (1, 2, 3):
        t, c = pre[(n, "thread")], pre[(n, "collar")]
        P("  preset %d start(s): work in per turn with collar %s J; load gains %s J; lowering torque size without collar %s N.m"
          % (n, F(TWO_PI * c["Mr_t"]), F(W0 * t["L"]), F(abs(t["Ml"]))))
    P("  P002: 2 pi M_c over one turn %s J; collar share of the raising torque %s" %
      (F(TWO_PI * 19.2), F(19.2 / pre[(1, "collar")]["Mr_t"])))
    P("  P003: phi/2=%s deg; sin(phi)=%s; tan(2 phi)=%s; 1-mu^2=%s; pi x 27 mm=%s mm"
      % (F(phi15 / 2.0 / DEG), F(math.sin(phi15)), F(math.tan(2.0 * phi15)), F(1.0 - mu0 * mu0), F(math.pi * 27.0)))

    def steps(tag, W, do, p, n, mu):
        dm, dc, L, lam, base, helix = geometry(do, p, n)
        phi = math.atan(mu)
        P("  %s: W dm/2=%s N.m; tan(lam)=%s; phi=%s deg; lam+phi=%s deg; tan(lam+phi)=%s; phi-lam=%s deg; tan(phi-lam)=%s"
          % (tag, F(W * dm / 2.0), F(math.tan(lam)), F(phi / DEG), F((lam + phi) / DEG), F(math.tan(lam + phi)),
             F((phi - lam) / DEG), F(math.tan(phi - lam))))

    steps("P004", 25000.0, 0.050, 0.008, 2, 0.12)
    steps("P005", 5000.0, 0.050, 0.020, 1, 0.10)
    steps("P007", 4000.0, 0.024, 0.005, 3, 0.12)
    steps("P103", 12000.0, 0.039, 0.006, 1, 0.13)
    steps("P104", 20000.0, 0.044, 0.008, 1, 0.11)
    steps("P105", 6000.0, 0.0355, 0.007, 2, 0.12)

    # slips of the practice problems
    a = a_jack(25000.0, 0.050, 0.008, 2, 0.12, 0.10, 0.030, 0.600)
    s_pitch = a_jack(25000.0, 0.050, 0.008, 1, 0.12, 0.10, 0.030, 0.600)
    lam_out = math.atan(0.016 / (math.pi * 0.050))
    Mr_out = a_torques(25000.0, 0.050, lam_out, 0.12)[0]
    P("  P004 slips: pitch as lead -> lead angle %s deg, raise %s N.m, lower %s N.m, efficiency %s"
      % (F(s_pitch["leadAngleRad"] / DEG), F(s_pitch["threadTorqueRaiseNm"]), F(s_pitch["threadTorqueLowerNm"]),
         F(s_pitch["threadEfficiency"])))
    P("    outside dia used as mean dia -> lead angle %s deg, raise %s N.m" % (F(lam_out / DEG), F(Mr_out)))
    P("    efficiency as tan(lam)/tan(phi) -> %s; collar left out on the handle -> raise %s N, lower %s N"
      % (F(math.tan(a["leadAngleRad"]) / 0.12), F(a["threadTorqueRaiseNm"] / 0.6), F(a["threadTorqueLowerNm"] / 0.6)))
    P("    collar subtracted when lowering -> %s N.m, %s N on the handle"
      % (F(a["threadTorqueLowerNm"] - a["collarTorqueNm"]), F((a["threadTorqueLowerNm"] - a["collarTorqueNm"]) / 0.6)))
    b = a_jack(5000.0, 0.050, 0.020, 1, 0.10)
    l5 = b["leadAngleRad"]
    P("  P005 slips: lead divided by mean dia without pi -> lead angle %s deg; tan(phi) + tan(lam) for tan(phi+lam) -> raise %s N.m"
      % (F(math.atan(0.020 / 0.040) / DEG), F(5000.0 * 0.020 * (0.10 + math.tan(l5)))))
    P("    mean dia used as radius -> raise %s N.m, lower %s N.m; efficiency as tan(lam)/tan(phi) -> %s"
      % (F(2.0 * b["threadTorqueRaiseNm"]), F(2.0 * b["threadTorqueLowerNm"]), F(math.tan(l5) / 0.10)))
    phi6 = math.atan(0.10)
    P("  P006 slips: 45 deg - phi -> %s deg; 45 deg + phi/2 -> %s deg; (1 - mu)/2 -> %s"
      % (F((math.pi / 4.0 - phi6) / DEG), F((math.pi / 4.0 + phi6 / 2.0) / DEG), F((1.0 - 0.10) / 2.0)))
    c = a_jack(4000.0, 0.024, 0.005, 3, 0.12, 0.15, 0.012, 0.250)
    cp = a_jack(4000.0, 0.024, 0.005, 1, 0.12, 0.15, 0.012, 0.250)
    P("  P007 slips: collar subtracted when lowering -> %s N.m, %s N on the handle"
      % (F(c["threadTorqueLowerNm"] - 7.2), F((c["threadTorqueLowerNm"] - 7.2) / 0.25)))
    P("    pitch as lead -> lead angle %s deg, lower total %s N.m, raise total %s N.m, handle lower %s N, handle raise %s N"
      % (F(cp["leadAngleRad"] / DEG), F(cp["totalTorqueLowerNm"]), F(cp["totalTorqueRaiseNm"]),
         F(cp["handleForceLowerN"]), F(cp["handleForceRaiseN"])))

    # slips of the assessment items not already printed in section 4
    lam103 = math.atan(0.006 / (math.pi * 0.039))
    Mr103, Ml103, _ = a_torques(12000.0, 0.039, lam103, 0.13)
    lam103h = math.atan(0.006 / (math.pi * 0.036))
    P("  P103 slips: outside dia used for both lead angle and radius -> lead angle %s deg, raise %s N.m, lower %s N.m;"
      " outside dia for the radius only -> lower %s N.m"
      % (F(lam103 / DEG), F(Mr103), F(Ml103), F(12000.0 * 0.039 / 2.0 * math.tan(math.atan(0.13) - lam103h))))
    d = a_jack(6000.0, 0.0355, 0.007, 1, 0.12)
    P("  P105 slips: pitch as lead -> lower %s N.m (turn it down), efficiency %s"
      % (F(d["threadTorqueLowerNm"]), F(d["threadEfficiency"])))
    P("  P106 slips: 45 deg - phi -> %s deg" % F((math.pi / 4.0 - math.atan(0.08)) / DEG))

    # ----------------------------------------------------------------------------------------
    head("10. PER UNIT LOAD, AS CONSUMED FROM F01 (SSOT 2.7; fixture F02-F35)")
    P("  F02's side: tan(lam + phi) is F01's F_hu/W and tan(lam - phi) is F01's F_hd/W (F01 perWeight, alpha = lam)")
    for n in (1, 2, 3):
        lam = pre[(n, "thread")]["lam"]
        up, dn, st = a_per_unit(lam, mu0)
        P("    %d start(s): alpha=%s rad; F_hu/W=%s; F_hd/W=%s; thread %s; times W dm/2: raise %s N.m, lower (lowering sense) %s N.m"
          % (n, F(lam), F(up), F(dn), st, F(W0 * dm0 / 2.0 * up), F(-W0 * dm0 / 2.0 * dn)))
    f01_path = os.path.join(here, "..", "..", "F01-friction-inclined-plane", "reference", "f01_reference_output.txt")
    with open(f01_path, encoding="utf-8") as fh:
        f01_lines = fh.read().split("\n")
    up, dn, st = a_per_unit(lam1, mu0)
    wanted = [("F_hu/W=" + F(up), "F01 F_hu/W"), ("F_hd/W=" + F(dn), "F01 F_hd/W"),
              ("raise %s N.m" % F(W0 * dm0 / 2.0 * up), "F01 108 N.m x F_hu/W"),
              ("%s N.m" % F(W0 * dm0 / 2.0 * dn), "F01 108 N.m x F_hd/W")]
    found = 0
    for token, label in wanted:
        hits = [i + 1 for i, text in enumerate(f01_lines) if token in text]
        found += 1 if hits else 0
        P("    %-22s %-40s %s" % (label, token, ("F01 output line %d" % hits[0]) if hits else "NOT FOUND"))
    P("    %d of %d values print the same digits in the F01 output" % (found, len(wanted)))
    # ----------------------------------------------------------------------------------------
    head("11. AUDIT REPAIR, 24 DECEMBER 2026: LATER PARTS, SLIP VALUES AND THE SWEEP GRID")
    lam3 = pre[(3, "thread")]["lam"]
    P("  P002 three starts: lam+phi=%s deg; tan(lam+phi)=%s; thread torque to raise %s N.m"
      % (F((lam3 + phi15) / DEG), F(math.tan(lam3 + phi15)), F(pre[(3, "thread")]["Mr"])))
    a4 = a_jack(25000.0, 0.050, 0.008, 2, 0.12, 0.10, 0.030, 0.600)
    P("  P004: 2 pi total torque to raise over one turn %s J; load gains %s J"
      % (F(TWO_PI * a4["totalTorqueRaiseNm"]), F(25000.0 * a4["leadM"])))
    a7 = a_jack(4000.0, 0.024, 0.005, 3, 0.12, 0.15, 0.012, 0.250)
    P("  P007: 2 pi total torque to raise over one turn %s J; load gains %s J"
      % (F(TWO_PI * a7["totalTorqueRaiseNm"]), F(4000.0 * a7["leadM"])))
    P("  F02-P105 second part: the same screw with a collar mu_c 0.10 on a friction radius of 20 mm")
    c5 = jack("P105 with collar", 6000.0, 0.0355, 0.007, 2, 0.12, 0.10, 0.020)
    a5 = a_jack(6000.0, 0.0355, 0.007, 1, 0.12, 0.10, 0.020)
    P("    slips: collar taken with the sign of the thread torque dropped -> %s N.m; collar left out -> %s N.m;"
      " pitch as lead -> total to lower %s N.m"
      % (F(c5["Mc"] - c5["Ml"]), F(c5["Ml"]), F(a5["totalTorqueLowerNm"])))
    # the wrong method tan(a) + tan(b) or tan(a) - tan(b) in place of the tangent of the sum or difference
    lam4 = geometry(0.050, 0.008, 2)[3]
    r4 = 25000.0 * 0.046 / 2.0
    mr4w, ml4w = r4 * (math.tan(lam4) + 0.12), r4 * (0.12 - math.tan(lam4))
    P("  P004 tan-sum slips: thread raise %s N.m, thread lower %s N.m, total raise %s N.m, push to raise %s N"
      % (F(mr4w), F(ml4w), F(mr4w + a4["collarTorqueNm"]), F((mr4w + a4["collarTorqueNm"]) / 0.600)))
    lam13 = geometry(0.039, 0.006, 1)[3]
    mr13w, ml13w = 216.0 * (math.tan(lam13) + 0.13), 216.0 * (0.13 - math.tan(lam13))
    P("  P103 tan-sum slips: raise %s N.m, lower %s N.m" % (F(mr13w), F(ml13w)))
    lam14 = geometry(0.044, 0.008, 1)[3]
    mr14w, ml14w = 400.0 * (math.tan(lam14) + 0.11), 400.0 * (0.11 - math.tan(lam14))
    P("  P104 tan-sum slips: push to raise %s N, push to lower %s N"
      % (F((mr14w + 70.0) / 0.500), F((ml14w + 70.0) / 0.500)))
    lam15 = geometry(0.0355, 0.007, 2)[3]
    P("  P105: tan-difference slip, size of 96 x (tan(phi) - tan(lam)) -> %s N.m; from angles rounded to 0.1 deg"
      " (7.9 and 6.8) -> %s N.m" % (F(abs(96.0 * (0.12 - math.tan(lam15)))), F(96.0 * math.tan(1.1 * DEG))))
    P("  sweep grid of section 5: mu = 0.01 x k for k = 1 to 100; lead angle = 89 deg x j / 400 for j = 1 to 399,"
      " stopped where lead angle + friction angle reaches 90 deg")
    # -----------------------------------------------------------------------------------------
    # Added for the lesson screens (runtime wave 2). Sections 1 to 11 are unchanged.
    head("12. VALUES THE LESSON SCREENS SHOW THAT NO FIXTURE ENTRY HOLDS (runtime wave 2)")
    for key, value, unit in lesson_values():
        P("    %s = %s %s" % (key, F(value), unit))
    P("end of output")
