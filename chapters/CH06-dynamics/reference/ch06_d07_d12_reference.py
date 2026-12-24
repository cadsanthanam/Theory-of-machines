#!/usr/bin/env python3
"""Dynamics and vibrations, part D07 to D12: independent reference numbers for the plan.

Plan: chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md (draft 1.0, 22 December 2026).

Python 3.11 standard library only. Nothing here imports, copies or calls the application's
code or the other reference scripts of this repository. Every learner-facing number of the
plan is printed below; wherever the physics allows it is found by two independent routes and
the largest disagreement per quantity is printed in the last block.

Routes used (named in each comparison):
  phasor      closed form with complex numbers (mass-radius and couple phasors, harmonics)
  samples     the same quantity rebuilt in the time domain: forces summed at sampled shaft
              angles, then a discrete Fourier sum or a maximum over the samples
  closed      a closed-form expression
  solve       a linear system solved by Gaussian elimination
  hand        the same unknowns eliminated link by link in the order taught
  fd          central finite differences of positions only (no velocity or acceleration formula)
  power       virtual work: input power against the time rate of the kinetic energy
  vwork       virtual work with numerically differentiated geometry, root of the balance
  cross       a vector cross product
  rotate      finite difference of a vector rotated by a rotation matrix

Run (Windows):   py -3.11 -B ch06_d07_d12_reference.py > ch06_d07_d12_reference_output.txt
Run (elsewhere): python3 -B ch06_d07_d12_reference.py > ch06_d07_d12_reference_output.txt

Conventions (plan section 4): SI inside; angles counter-clockwise positive seen from the +z
end of a shaft; right-handed x, y, z. Standard gravity 9.80665 m/s^2 except where a starter
states 9.81. Output is plain ASCII and deterministic.
"""
import cmath
import math

G0 = 9.80665                     # standard gravity used by this part (plan rule YS4)
DEG = math.pi / 180.0
TAU = 2.0 * math.pi
RPM = math.pi / 30.0             # 1 rev/min in rad/s

WORST = {}                       # quantity -> [largest relative disagreement, routes]


def agree(qty, routes, a, b, scale):
    """Record |a - b| relative to a natural scale for the named quantity."""
    s = max(abs(scale), 1e-300)
    d = abs(a - b) / s
    if qty not in WORST or d > WORST[qty][0]:
        WORST[qty] = [d, routes]
    return d


def agree_vec(qty, routes, a, b, scale):
    return agree(qty, routes, 0.0, math.dist(a, b), scale)


def sig(x, n=6):
    """x to n significant figures as text; -0 shown as 0."""
    if x == 0 or abs(x) < 1e-300:
        return "0"
    out = f"{x:.{n}g}"
    return "0" if out in ("-0", "0") else out


def deg_of(z):
    """Angle of a complex number in degrees, 0 to 360."""
    a = math.degrees(cmath.phase(z)) % 360.0
    return 0.0 if abs(a - 360.0) < 1e-9 else a


def pz(r, th_deg):
    return cmath.rect(r, th_deg * DEG)


def header(title):
    print()
    print("=" * 78)
    print(title)
    print("=" * 78)


def line(label, value):
    print(f"  {label:<52s} {value}")


def gauss(a, b):
    """Solve a x = b by Gaussian elimination with partial pivoting (lists, no NumPy)."""
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(m[r][c]))
        if abs(m[p][c]) < 1e-300:
            raise ZeroDivisionError("singular system")
        m[c], m[p] = m[p], m[c]
        for r in range(c + 1, n):
            f = m[r][c] / m[c][c]
            for k in range(c, n + 1):
                m[r][k] -= f * m[c][k]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        x[r] = (m[r][n] - sum(m[r][k] * x[k] for k in range(r + 1, n))) / m[r][r]
    return x


def dft1(samples, k):
    """k-th complex Fourier coefficient of real samples over one period (amplitude form)."""
    n = len(samples)
    s = sum(v * cmath.exp(-1j * k * TAU * i / n) for i, v in enumerate(samples))
    return 2.0 * s / n


def golden_max(f, lo, hi, it=200):
    g = (math.sqrt(5.0) - 1.0) / 2.0
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    fc, fd_ = f(c), f(d)
    for _ in range(it):
        if fc > fd_:
            hi, d, fd_ = d, c, fc
            c = hi - g * (hi - lo)
            fc = f(c)
        else:
            lo, c, fc = c, d, fd_
            d = lo + g * (hi - lo)
            fd_ = f(d)
    x = 0.5 * (lo + hi)
    return x, f(x)


def bisect(f, lo, hi, it=200):
    flo = f(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


# =============================================================================
# D07 Rotating mass balance: one plane
# =============================================================================

def d07_unbalance(masses):
    """masses: list of (kg, m, deg). Mass-radius phasor U = sum m r e^(i theta), kg m."""
    return sum(pz(m * r, th) for m, r, th in masses)


def d07_force_samples(masses, omega, n=720):
    """Total centripetal-pull force of the masses on the shaft at n shaft angles (N, vectors)."""
    out = []
    for i in range(n):
        wt = TAU * i / n
        fx = sum(m * r * omega ** 2 * math.cos(th * DEG + wt) for m, r, th in masses)
        fy = sum(m * r * omega ** 2 * math.sin(th * DEG + wt) for m, r, th in masses)
        out.append((fx, fy))
    return out


def d07_report(name, masses, rc, n_rpm, qty_prefix="D07"):
    w = n_rpm * RPM
    U = d07_unbalance(masses)
    # samples route: force at t = 0 from the time-domain sum, and the largest over a turn
    smp = d07_force_samples(masses, w)
    fx0, fy0 = smp[0]
    Fmax = max(math.hypot(*v) for v in smp)
    agree(f"{qty_prefix} unbalance force size", "phasor, samples", w * w * abs(U), Fmax, w * w * abs(U))
    agree(f"{qty_prefix} unbalance force direction (as m r)", "phasor, samples",
          0.0, abs(complex(fx0, fy0) / (w * w) - U), abs(U))
    mc = abs(U) / rc
    thc = (deg_of(U) + 180.0) % 360.0
    after = masses + [(mc, rc, thc)]
    res = max(math.hypot(*v) for v in d07_force_samples(after, w))
    agree(f"{qty_prefix} residual after correction", "phasor, samples", 0.0, res, w * w * abs(U))
    print(f"  {name}")
    for k, (m, r, th) in enumerate(masses, 1):
        print(f"    mass {k}: {sig(m)} kg at {sig(r * 1000)} mm, {sig(th)} deg; m r = {sig(m * r * 1000, 6)} kg mm")
    line("unbalance U = sum m r (x, y) kg mm", f"({sig(U.real * 1000, 6)}, {sig(U.imag * 1000, 6)})")
    line("unbalance |U| kg mm, angle deg", f"{sig(abs(U) * 1000, 6)} at {sig(deg_of(U), 6)}")
    line(f"speed rev/min (rad/s)", f"{sig(n_rpm)} ({sig(w, 6)})")
    line("rotating force on the bearings N", sig(w * w * abs(U), 6))
    line(f"correction at {sig(rc * 1000)} mm: mass kg, angle deg", f"{sig(mc, 6)} at {sig(thc, 6)}")
    line("largest force after correction (samples) N", f"{res:.1e}")
    return U, mc, thc


def d07():
    header("D07 ROTATING MASS BALANCE: ONE PLANE")
    preset = [(0.20, 0.150, 0.0), (0.15, 0.120, 90.0), (0.10, 0.180, 210.0)]
    print("Preset (Experiment): three masses on one disc, correction radius 160 mm")
    U, mc, thc = d07_report("preset at 1200 rev/min", preset, 0.160, 1200)
    for n in (600, 1200, 2400):
        w = n * RPM
        line(f"force at {n} rev/min N", sig(w * w * abs(U), 6))
    # property: force ratio for doubled speed
    agree("D07 force grows with speed squared", "phasor, samples",
          4.0, (max(math.hypot(*v) for v in d07_force_samples(preset, 2400 * RPM)) /
                max(math.hypot(*v) for v in d07_force_samples(preset, 1200 * RPM))), 4.0)
    # wrong idea: the correction put opposite the heaviest mass, right size
    wrong = preset + [(mc, 0.160, 180.0)]
    Uw = d07_unbalance(wrong)
    line("correction put opposite the heaviest mass: left kg mm", f"{sig(abs(Uw) * 1000, 5)} ({sig(100 * abs(Uw) / abs(U), 4)} % of before)")
    smp = max(math.hypot(*v) for v in d07_force_samples(wrong, 1200 * RPM))
    agree("D07 residual of a misplaced correction", "phasor, samples", (1200 * RPM) ** 2 * abs(Uw), smp, (1200 * RPM) ** 2 * abs(U))
    line("  its force at 1200 rev/min N", sig(smp, 5))
    # a balanced rotor stays balanced at every speed; zero unbalance has no angle
    zero = [(1.0, 0.1, 0.0), (1.0, 0.1, 120.0), (1.0, 0.1, 240.0)]
    Uz = d07_unbalance(zero)
    line("three equal m r at 120 deg: |U| kg m", f"{abs(Uz):.1e} (rounding only; angle not defined)")

    print()
    print("D07-W1: four masses in one plane, balance mass at 150 mm, 450 rev/min")
    d07_report("W1", [(1.2, 0.100, 30.0), (0.8, 0.140, 100.0), (1.5, 0.090, 200.0), (0.6, 0.120, 300.0)], 0.150, 450)
    print()
    print("D07-W2: measured unbalance 2400 g mm at 75 deg; remove at 90 mm or add at 120 mm")
    Um = pz(2.4e-3, 75.0)
    line("mass to remove at 90 mm g, angle deg", f"{sig(abs(Um) / 0.090 * 1000, 6)} at {sig(deg_of(Um), 6)}")
    line("mass to add at 120 mm g, angle deg", f"{sig(abs(Um) / 0.120 * 1000, 6)} at {sig((deg_of(Um) + 180) % 360, 6)}")
    w = 3000 * RPM
    line("force at 3000 rev/min before N", sig(w * w * abs(Um), 6))
    # check: removing mass = adding negative mass at the same angle
    rem = [(2.4e-3 / 0.05, 0.05, 75.0), (-abs(Um) / 0.090, 0.090, 75.0)]
    agree("D07 removal at the same angle", "phasor, samples", 0.0,
          max(math.hypot(*v) for v in d07_force_samples(rem, w)), w * w * abs(Um))
    print()
    print("D07-P1: three masses, correction at 180 mm, 900 rev/min")
    d07_report("P1", [(0.5, 0.200, 0.0), (0.7, 0.150, 135.0), (0.4, 0.250, 250.0)], 0.180, 900)
    print()
    print("D07-P2: 3 kg at 120 mm, 40 deg and 2 kg at 150 mm, 160 deg; a 2.5 kg mass balances them")
    U2 = d07_unbalance([(3.0, 0.120, 40.0), (2.0, 0.150, 160.0)])
    r3 = abs(U2) / 2.5
    th3 = (deg_of(U2) + 180) % 360
    line("unbalance of the two kg mm, angle deg", f"{sig(abs(U2) * 1000, 6)} at {sig(deg_of(U2), 6)}")
    line("radius of the 2.5 kg mass mm, angle deg", f"{sig(r3 * 1000, 6)} at {sig(th3, 6)}")
    chk = [(3.0, 0.120, 40.0), (2.0, 0.150, 160.0), (2.5, r3, th3)]
    agree("D07 residual after correction", "phasor, samples", 0.0,
          max(math.hypot(*v) for v in d07_force_samples(chk, 100.0)), 1e4 * abs(U2))


# =============================================================================
# D08 Rotating mass balance: two planes
# =============================================================================

def d08_corrections(masses, zL, zM, zref):
    """masses: (kg, m, deg, z m). Correction phasors U_L, U_M (kg m) that make the force
    phasor and the couple phasor about the plane z = zref both zero.
    Route 'phasor' uses zref = zL (moments about the left correction plane, the taught route);
    the same function with another zref is the origin-invariance check."""
    U = sum(pz(m * r, th) for m, r, th, z in masses)
    Uz = sum(pz(m * r, th) * (z - zref) for m, r, th, z in masses)
    # unknowns UL, UM:  UL + UM = -U ;  UL (zL - zref) + UM (zM - zref) = -Uz
    det = (zM - zref) - (zL - zref)
    if abs(det) < 1e-15:
        raise ZeroDivisionError("coincident correction planes")
    UM = (-Uz + U * (zL - zref)) / det
    UL = -U - UM
    return UL, UM


def d08_bearings(masses, zA, zB, omega, n=720):
    """Largest bearing loads over a turn (N) for a rigid shaft on bearings at zA and zB.
    Each mass pulls the shaft outward with m r w^2. Equilibrium of forces and of moments
    (the moment equation is the z-weighted sum of the planar force vectors)."""
    worstA = worstB = 0.0
    for i in range(n):
        wt = TAU * i / n
        F = [(m * r * omega ** 2 * math.cos(th * DEG + wt), m * r * omega ** 2 * math.sin(th * DEG + wt), z)
             for m, r, th, z in masses]
        Sx = sum(f[0] for f in F)
        Sy = sum(f[1] for f in F)
        Mx = sum(f[0] * (f[2] - zA) for f in F)
        My = sum(f[1] * (f[2] - zA) for f in F)
        RBx, RBy = -Mx / (zB - zA), -My / (zB - zA)
        RAx, RAy = -Sx - RBx, -Sy - RBy
        worstA = max(worstA, math.hypot(RAx, RAy))
        worstB = max(worstB, math.hypot(RBx, RBy))
    return worstA, worstB


def d08_bearings_closed(masses, zA, zB, omega):
    U = sum(pz(m * r, th) for m, r, th, z in masses)
    UzA = sum(pz(m * r, th) * (z - zA) for m, r, th, z in masses)
    RB = -omega ** 2 * UzA / (zB - zA)
    RA = -omega ** 2 * U - RB
    return abs(RA), abs(RB)


def d08_report(name, masses, zL, zM, rc, zA, zB, n_rpm):
    w = n_rpm * RPM
    U = sum(pz(m * r, th) for m, r, th, z in masses)
    UzL = sum(pz(m * r, th) * (z - zL) for m, r, th, z in masses)
    UL, UM = d08_corrections(masses, zL, zM, zL)
    UL2, UM2 = d08_corrections(masses, zL, zM, -0.35)          # another reference plane
    scale = max(abs(UL), abs(UM), 1e-12)
    agree("D08 correction phasors: two reference planes", "phasor, phasor", 0.0, abs(UL - UL2) + abs(UM - UM2), scale)
    before = d08_bearings(masses, zA, zB, w)
    beforec = d08_bearings_closed(masses, zA, zB, w)
    agree("D08 bearing loads before correction", "phasor, samples", beforec[0], before[0], max(beforec))
    agree("D08 bearing loads before correction", "phasor, samples", beforec[1], before[1], max(beforec))
    corr = masses + [(abs(UL) / rc, rc, deg_of(UL), zL), (abs(UM) / rc, rc, deg_of(UM), zM)]
    after = d08_bearings(corr, zA, zB, w)
    agree("D08 bearing loads after correction", "phasor, samples", 0.0, max(after), max(before))
    print(f"  {name}")
    for k, (m, r, th, z) in enumerate(masses, 1):
        print(f"    mass {k}: {sig(m)} kg at {sig(r * 1000)} mm, {sig(th)} deg, plane z = {sig(z * 1000)} mm;"
              f" m r = {sig(m * r * 1000, 6)} kg mm, m r z = {sig(m * r * (z - zL) * 1e6, 6)} kg mm^2 about L")
    small = abs(U) <= 1e-12 * max(m * r for m, r, _, _ in masses)
    line("force phasor sum m r: kg mm at deg",
         "0 (angle not defined)" if small else f"{sig(abs(U) * 1000, 6)} at {sig(deg_of(U), 6)}")
    line("couple phasor about L: kg mm^2 at deg", f"{sig(abs(UzL) * 1e6, 6)} at {sig(deg_of(UzL), 6)}")
    line(f"plane L (z = {sig(zL * 1000)} mm): m r kg mm at deg", f"{sig(abs(UL) * 1000, 6)} at {sig(deg_of(UL), 6)}")
    line(f"  mass at {sig(rc * 1000)} mm kg", sig(abs(UL) / rc, 6))
    line(f"plane M (z = {sig(zM * 1000)} mm): m r kg mm at deg", f"{sig(abs(UM) * 1000, 6)} at {sig(deg_of(UM), 6)}")
    line(f"  mass at {sig(rc * 1000)} mm kg", sig(abs(UM) / rc, 6))
    line(f"bearings z = {sig(zA * 1000)}, {sig(zB * 1000)} mm at {sig(n_rpm)} rev/min: loads N",
         f"{sig(beforec[0], 6)}, {sig(beforec[1], 6)}")
    line("largest bearing load after correction N", f"{max(after):.1e}")
    return UL, UM


def d08():
    header("D08 ROTATING MASS BALANCE: TWO PLANES")
    zA, zB = 0.0, 0.800
    preset = [(1.2, 0.100, 0.0, 0.200), (1.0, 0.120, 120.0, 0.400), (0.8, 0.150, 250.0, 0.600)]
    print("Preset (Experiment): bearings at z = 0 and 800 mm, correction planes 100 and 700 mm, 125 mm")
    d08_report("preset at 900 rev/min", preset, 0.100, 0.700, 0.125, zA, zB, 900)
    w = 900 * RPM
    print()
    print("Activity A: two equal masses opposite, at z = 200 and 600 mm (balanced at rest only)")
    pair = [(1.0, 0.100, 0.0, 0.200), (1.0, 0.100, 180.0, 0.600)]
    U = sum(pz(m * r, th) for m, r, th, z in pair)
    Uz = sum(pz(m * r, th) * z for m, r, th, z in pair)
    line("force phasor |sum m r| kg m", f"{abs(U):.1e}")
    line("couple phasor |sum m r z| kg mm^2", sig(abs(Uz) * 1e6, 6))
    line("shaking couple at 900 rev/min N m", sig(w * w * abs(Uz), 6))
    bc = d08_bearings_closed(pair, zA, zB, w)
    bs = d08_bearings(pair, zA, zB, w)
    agree("D08 bearing loads before correction", "phasor, samples", bc[0], bs[0], bc[0])
    line("bearing loads N (equal and opposite)", f"{sig(bc[0], 6)}, {sig(bc[1], 6)}")
    print()
    print("Activity B: the preset corrected in plane L only, by the one-plane rule")
    Up = sum(pz(m * r, th) for m, r, th, z in preset)
    one = preset + [(abs(Up) / 0.125, 0.125, (deg_of(Up) + 180) % 360, 0.100)]
    U1 = sum(pz(m * r, th) for m, r, th, z in one)
    Uz1 = sum(pz(m * r, th) * (z - 0.100) for m, r, th, z in one)
    b1 = d08_bearings_closed(one, zA, zB, w)
    agree("D08 bearing loads before correction", "phasor, samples", b1[0], d08_bearings(one, zA, zB, w)[0], max(b1))
    line("force phasor after, kg m", f"{abs(U1):.1e}")
    line("couple left, kg mm^2 and N m at 900 rev/min", f"{sig(abs(Uz1) * 1e6, 6)}; {sig(w * w * abs(Uz1), 6)}")
    line("bearing loads N", f"{sig(b1[0], 6)}, {sig(b1[1], 6)}")
    print()
    print("D08-W1: four masses, correction planes at the bearings z = 0 and 750 mm, 150 mm, 600 rev/min")
    d08_report("W1", [(2.0, 0.120, 0.0, 0.150), (1.5, 0.100, 90.0, 0.300), (1.8, 0.080, 200.0, 0.450),
                      (1.0, 0.140, 300.0, 0.600)], 0.0, 0.750, 0.150, 0.0, 0.750, 600)
    print()
    print("D08-W2: one mass overhung outside the planes; planes z = 0 and 500 mm, 100 mm, 1000 rev/min")
    d08_report("W2", [(1.0, 0.100, 0.0, -0.100), (1.5, 0.120, 150.0, 0.250)], 0.0, 0.500, 0.100, 0.0, 0.500, 1000)
    print()
    print("D08-P1: three masses, planes z = 0 and 600 mm, 120 mm, 750 rev/min")
    d08_report("P1", [(0.9, 0.150, 45.0, 0.100), (1.2, 0.110, 160.0, 0.350), (0.7, 0.130, 280.0, 0.500)],
               0.0, 0.600, 0.120, 0.0, 0.600, 750)
    print()
    print("D08-P2: three equal m r at 0, 120, 240 deg in planes 100, 300, 500 mm; planes 0 and 600 mm, 1200 rev/min")
    p2 = [(0.5, 0.100, 0.0, 0.100), (0.5, 0.100, 120.0, 0.300), (0.5, 0.100, 240.0, 0.500)]
    w2 = 1200 * RPM
    Uz = sum(pz(m * r, th) * z for m, r, th, z in p2)
    line("shaking couple at 1200 rev/min N m", sig(w2 * w2 * abs(Uz), 6))
    d08_report("P2", p2, 0.0, 0.600, 0.100, 0.0, 0.600, 1200)
    print()
    print("Coincident correction planes (z_L = z_M)")
    try:
        d08_corrections(preset, 0.3, 0.3, 0.3)
        line("result", "a value (wrong)")
    except ZeroDivisionError:
        line("result", "singular: no pair of corrections exists")


# =============================================================================
# D09 Reciprocating mass balance
# =============================================================================

def piston_x(r, l, th):
    return r * math.cos(th) + math.sqrt(l * l - (r * math.sin(th)) ** 2)


def piston_acc_closed(r, l, th, w):
    """Exact piston acceleration, positive away from the shaft (steady crank)."""
    n = l / r
    s2 = math.sin(th) ** 2
    return -r * w * w * (math.cos(th) + (n * n * math.cos(2 * th) + s2 * s2) / (n * n - s2) ** 1.5)


def piston_acc_fd(r, l, th, w, h=2e-3):
    """Second derivative of position by a five-point difference in crank angle, times w^2."""
    f = [piston_x(r, l, th + k * h) for k in (-2, -1, 0, 1, 2)]
    d2 = (-f[0] + 16 * f[1] - 30 * f[2] + 16 * f[3] - f[4]) / (12 * h * h)
    return d2 * w * w


def d09_single(r, l, m, w, label):
    n = l / r
    P = m * r * w * w
    S = P / n
    print(f"  {label}: r = {sig(r * 1000)} mm, l = {sig(l * 1000)} mm (n = {sig(n, 6)}), m = {sig(m)} kg, "
          f"{sig(w, 6)} rad/s ({sig(w / RPM, 6)} rev/min)")
    line("primary amplitude m r w^2 N", sig(P, 6))
    line("secondary amplitude m r w^2 / n N", sig(S, 6))
    for th in (0.0, 180.0):
        Fe = -m * piston_acc_closed(r, l, th * DEG, w)
        Ff = -m * piston_acc_fd(r, l, th * DEG, w)
        agree("D09 exact shaking force", "closed, fd", Fe, Ff, P)
        line(f"exact force on the frame at {sig(th)} deg N (+ away from shaft)", sig(Fe, 6))
    return P, S


def d09():
    header("D09 RECIPROCATING MASS BALANCE")
    r, l, m, w = 0.040, 0.140, 0.8, 100.0
    print("Engine rig of D01 (crank 40 mm, rod 140 mm, reciprocating mass 0.8 kg, 100 rad/s)")
    P, S = d09_single(r, l, m, w, "one cylinder")
    # short form against exact over a turn
    def err(th):
        return abs(-m * piston_acc_closed(r, l, th, w) - (P * math.cos(th) + S * math.cos(2 * th)))
    grid = [err(TAU * i / 7200) for i in range(7200)]
    i0 = max(range(7200), key=lambda i: grid[i])
    th_g, e_g = golden_max(err, TAU * (i0 - 1) / 7200, TAU * (i0 + 1) / 7200)
    e_fine = max(err(TAU * i / 72000) for i in range(72000))
    agree("D09 largest short-form error over a turn", "samples, samples", e_g, e_fine, P)
    line("largest |exact - (primary + secondary)| N, at deg", f"{sig(e_g, 6)} at {sig(math.degrees(th_g) % 360, 6)}")
    line("  as a share of the primary amplitude %", sig(100 * e_g / P, 4))
    # harmonic content of the exact force
    for N in (360, 720):
        samples = [-m * piston_acc_closed(r, l, TAU * i / N, w) for i in range(N)]
        c = [abs(dft1(samples, k)) for k in (1, 2, 4, 6)]
        if N == 360:
            c360 = c
    agree("D09 harmonic amplitudes of the exact force", "samples, samples", 0.0,
          max(abs(a - b) for a, b in zip(c360, c)), P)
    line("exact force: 1st, 2nd, 4th, 6th harmonic N", ", ".join(sig(v, 6) for v in c))
    agree("D09 primary amplitude", "phasor, samples", P, c[0], P)
    line("2nd harmonic against the short form m r w^2/n N", f"{sig(c[1], 6)} against {sig(S, 6)}")

    print()
    print("Activity B: one cylinder, counterweight opposite the crank carrying a share c of m r")
    for cfrac in (0.0, 0.5, 2.0 / 3.0, 1.0):
        along = (1 - cfrac) * P
        across = cfrac * P
        res = [math.hypot((1 - cfrac) * P * math.cos(t), -cfrac * P * math.sin(t))
               for t in (TAU * i / 3600 for i in range(3600))]
        agree("D09 largest primary residual with a counterweight", "closed, samples", max(along, across), max(res), P)
        line(f"c = {sig(cfrac, 4)}: largest along / across / any direction N",
             f"{sig(along, 6)} / {sig(across, 6)} / {sig(max(along, across), 6)}")

    print()
    print("Activity C: in-line engines, the same cylinder, cylinder pitch 100 mm, z from the centre plane")
    engines = [
        ("two cylinders, cranks 0 and 180 deg", [0, 180], [-0.05, 0.05]),
        ("three cylinders, cranks 0, 120, 240 deg", [0, 120, 240], [-0.1, 0.0, 0.1]),
        ("four cylinders, cranks 0, 180, 180, 0 deg", [0, 180, 180, 0], [-0.15, -0.05, 0.05, 0.15]),
        ("six cylinders, cranks 0, 240, 120, 120, 240, 0 deg", [0, 240, 120, 120, 240, 0],
         [-0.25, -0.15, -0.05, 0.05, 0.15, 0.25]),
    ]
    for name, cranks, zs in engines:
        d09_engine(name, cranks, zs, P, S, n_in=l / r)

    print()
    print("D09-W1: single cylinder r 60 mm, l 240 mm, 2.4 kg, 600 rev/min, counterweight for 2/3, crank at 30 deg")
    r1, l1, m1, w1 = 0.060, 0.240, 2.4, 600 * RPM
    P1, S1 = d09_single(r1, l1, m1, w1, "W1")
    th = 30 * DEG
    c = 2.0 / 3.0
    line("primary at 30 deg N", sig(P1 * math.cos(th), 6))
    line("secondary at 30 deg N", sig(S1 * math.cos(2 * th), 6))
    Fe = -m1 * piston_acc_closed(r1, l1, th, w1)
    agree("D09 exact shaking force", "closed, fd", Fe, -m1 * piston_acc_fd(r1, l1, th, w1), P1)
    line("exact at 30 deg N (short form sum)", f"{sig(Fe, 6)} ({sig(P1 * math.cos(th) + S1 * math.cos(2 * th), 6)})")
    line("counterweight m r kg mm (2/3 of m r)", sig(c * m1 * r1 * 1000, 6))
    line("primary left along the stroke at 30 deg N", sig((1 - c) * P1 * math.cos(th), 6))
    line("force across the stroke at 30 deg N", sig(-c * P1 * math.sin(th), 6))
    line("largest primary residual over a turn N", sig(max(1 - c, c) * P1, 6))
    print()
    print("D09-W2: two cylinders, cranks at 90 deg, pitch 120 mm, 1.5 kg, r 50 mm, l 200 mm, 1200 rev/min")
    r2, l2, m2, w2 = 0.050, 0.200, 1.5, 1200 * RPM
    P2 = m2 * r2 * w2 * w2
    d09_engine("W2", [0, 90], [-0.06, 0.06], P2, P2 / (l2 / r2), n_in=l2 / r2)
    print()
    print("D09-P1: single cylinder r 50 mm, l 225 mm, 1.8 kg, 900 rev/min, crank at 45 deg")
    r3, l3, m3, w3 = 0.050, 0.225, 1.8, 900 * RPM
    P3, S3 = d09_single(r3, l3, m3, w3, "P1")
    th = 45 * DEG
    Fe = -m3 * piston_acc_closed(r3, l3, th, w3)
    agree("D09 exact shaking force", "closed, fd", Fe, -m3 * piston_acc_fd(r3, l3, th, w3), P3)
    s45 = S3 * math.cos(2 * th)
    line("primary, secondary at 45 deg N", f"{sig(P3 * math.cos(th), 6)}, {sig(s45 if abs(s45) > 1e-9 * P3 else 0.0, 6)}")
    line("sum of the two, exact at 45 deg N", f"{sig(P3 * math.cos(th) + S3 * math.cos(2 * th), 6)}, {sig(Fe, 6)}")
    print()
    print("D09-P2: four cylinders 0, 180, 180, 0, pitch 110 mm, 1.2 kg, r 45 mm, l 160 mm, 3000 rev/min")
    r4, l4, m4, w4 = 0.045, 0.160, 1.2, 3000 * RPM
    P4 = m4 * r4 * w4 * w4
    d09_engine("P2", [0, 180, 180, 0], [-0.165, -0.055, 0.055, 0.165], P4, P4 / (l4 / r4), n_in=l4 / r4)


def d09_engine(name, cranks, zs, P, S, n_in):
    """Primary and secondary force and couple amplitudes of an in-line engine.
    Force of cylinder i along x: P cos(t + a_i) + S cos(2t + 2a_i). Couple about +y: sum z_i F_i."""
    a = [c * DEG for c in cranks]
    Fp = abs(sum(cmath.exp(1j * ai) for ai in a)) * P
    Mp = abs(sum(z * cmath.exp(1j * ai) for z, ai in zip(zs, a))) * P
    Fs = abs(sum(cmath.exp(2j * ai) for ai in a)) * S
    Ms = abs(sum(z * cmath.exp(2j * ai) for z, ai in zip(zs, a))) * S
    N = 3600
    smp = [(sum(P * math.cos(t + ai) for ai in a), sum(z * P * math.cos(t + ai) for z, ai in zip(zs, a)),
            sum(S * math.cos(2 * t + 2 * ai) for ai in a), sum(z * S * math.cos(2 * t + 2 * ai) for z, ai in zip(zs, a)))
           for t in (TAU * i / N for i in range(N))]
    for k, (qty, val) in enumerate((("primary force", Fp), ("primary couple", Mp),
                                     ("secondary force", Fs), ("secondary couple", Ms))):
        mx = max(abs(s[k]) for s in smp)
        scale = P if "force" in qty else P * 0.1
        agree(f"D09 engine {qty} amplitude", "phasor, samples", val, mx, scale)
    print(f"  {name}")
    line("largest primary force N; primary couple N m", f"{sig(Fp, 6) if Fp > 1e-9 * P else '0'}; {sig(Mp, 6) if Mp > 1e-9 * P else '0'}")
    line("largest secondary force N; secondary couple N m", f"{sig(Fs, 6) if Fs > 1e-9 * P else '0'}; {sig(Ms, 6) if Ms > 1e-9 * P else '0'}")


# =============================================================================
# D10 Dynamic link forces (four-bar, open assembly)
# =============================================================================

def fb_pose(a, b, c, g, th2):
    """Four-bar pose: O2 origin, O4 (g, 0); open assembly (branch s = +1, B above the frame
    line at the chapter presets). Returns A, B."""
    A = (a * math.cos(th2), a * math.sin(th2))
    dx, dy = g - A[0], -A[1]
    d = math.hypot(dx, dy)
    cb = (b * b + d * d - c * c) / (2 * b * d)
    if abs(cb) > 1:
        raise ValueError("no assembly")
    ang = math.atan2(dy, dx) + math.acos(cb)
    B = (A[0] + b * math.cos(ang), A[1] + b * math.sin(ang))
    return A, B


def cross2(p, q):
    return p[0] * q[1] - p[1] * q[0]


def kperp(v):
    return (-v[1], v[0])


def fb_kin_closed(a, b, c, g, th2, w2, al2=0.0):
    """Velocity and acceleration of the four-bar in closed form (2 x 2 solves)."""
    A, B = fb_pose(a, b, c, g, th2)
    O4 = (g, 0.0)
    rBA = (B[0] - A[0], B[1] - A[1])
    rB4 = (B[0] - O4[0], B[1] - O4[1])
    vA = (w2 * kperp(A)[0], w2 * kperp(A)[1])
    # vA + w3 k x rBA = w4 k x rB4
    k3, k4 = kperp(rBA), kperp(rB4)
    det = k3[0] * (-k4[1]) - (-k4[0]) * k3[1]
    w3 = ((-vA[0]) * (-k4[1]) - (-k4[0]) * (-vA[1])) / det
    w4 = (k3[0] * (-vA[1]) - (-vA[0]) * k3[1]) / det
    aA = (al2 * kperp(A)[0] - w2 * w2 * A[0], al2 * kperp(A)[1] - w2 * w2 * A[1])
    # aA + al3 k x rBA - w3^2 rBA = al4 k x rB4 - w4^2 rB4
    rhs = (-aA[0] + w3 * w3 * rBA[0] - w4 * w4 * rB4[0], -aA[1] + w3 * w3 * rBA[1] - w4 * w4 * rB4[1])
    al3 = (rhs[0] * (-k4[1]) - (-k4[0]) * rhs[1]) / det
    al4 = (k3[0] * rhs[1] - rhs[0] * k3[1]) / det
    aB = (al4 * k4[0] - w4 * w4 * rB4[0], al4 * k4[1] - w4 * w4 * rB4[1])
    vB = (w4 * k4[0], w4 * k4[1])
    return dict(A=A, B=B, vA=vA, vB=vB, aA=aA, aB=aB, w3=w3, w4=w4, al3=al3, al4=al4,
                G3=((A[0] + B[0]) / 2, (A[1] + B[1]) / 2), G4=((B[0] + g) / 2, B[1] / 2),
                vG3=((vA[0] + vB[0]) / 2, (vA[1] + vB[1]) / 2), vG4=(vB[0] / 2, vB[1] / 2),
                aG3=((aA[0] + aB[0]) / 2, (aA[1] + aB[1]) / 2), aG4=(aB[0] / 2, aB[1] / 2))


def fb_kin_fd(a, b, c, g, th2, w2, h=2e-3):
    """The same quantities from positions only: five-point differences in time (steady crank)."""
    dt = h / w2
    P = []
    for k in (-2, -1, 0, 1, 2):
        A, B = fb_pose(a, b, c, g, th2 + k * h)
        t3 = math.atan2(B[1] - A[1], B[0] - A[0])
        t4 = math.atan2(B[1], B[0] - g)
        G3 = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
        G4 = ((B[0] + g) / 2, B[1] / 2)
        P.append((t3, t4, G3[0], G3[1], G4[0], G4[1]))
    # unwrap angles about the centre sample
    for j in (0, 1):
        for k in range(5):
            P[k] = tuple((P[k][i] + TAU * round((P[2][i] - P[k][i]) / TAU)) if i == j else P[k][i] for i in range(6))
    d1 = [(P[0][i] - 8 * P[1][i] + 8 * P[3][i] - P[4][i]) / (12 * dt) for i in range(6)]
    d2 = [(-P[0][i] + 16 * P[1][i] - 30 * P[2][i] + 16 * P[3][i] - P[4][i]) / (12 * dt * dt) for i in range(6)]
    return dict(w3=d1[0], w4=d1[1], al3=d2[0], al4=d2[1], aG3=(d2[2], d2[3]), aG4=(d2[4], d2[5]),
                vG3=(d1[2], d1[3]), vG4=(d1[4], d1[5]))


def d10_solve(geo, K, prop, gravity, M4):
    """Newton-Euler for the three moving links as one 9 x 9 system.
    Unknowns: F12 (frame on crank, at O2), F32 (coupler on crank, at A), F43 (rocker on coupler,
    at B), F14 (frame on rocker, at O4), T2 (driving torque on the crank, counter-clockwise).
    prop: m2, m3, I3, m4, I4 (crank's mass centre at O2). M4: external torque on the rocker."""
    a, b, c, g = geo
    m2, m3, I3, m4, I4 = prop
    gv = (0.0, -G0) if gravity else (0.0, 0.0)
    A, B, G3, G4, O4 = K["A"], K["B"], K["G3"], K["G4"], (g, 0.0)
    rows, rhs = [], []

    def row(cols):
        r = [0.0] * 9
        for i, v in cols:
            r[i] += v
        return r
    # crank: F12 + F32 + m2 g = 0 ; A x F32 + T2 = 0  (moments about O2; steady crank)
    rows += [row([(0, 1), (2, 1)]), row([(1, 1), (3, 1)])]
    rhs += [-m2 * gv[0], -m2 * gv[1]]
    rows.append(row([(2, -A[1]), (3, A[0]), (8, 1)]))
    rhs.append(0.0)
    # coupler: -F32 + F43 + m3 g = m3 aG3 ; (A-G3) x (-F32) + (B-G3) x F43 = I3 al3
    rows += [row([(2, -1), (4, 1)]), row([(3, -1), (5, 1)])]
    rhs += [m3 * K["aG3"][0] - m3 * gv[0], m3 * K["aG3"][1] - m3 * gv[1]]
    rA, rB = (A[0] - G3[0], A[1] - G3[1]), (B[0] - G3[0], B[1] - G3[1])
    rows.append(row([(2, rA[1]), (3, -rA[0]), (4, -rB[1]), (5, rB[0])]))
    rhs.append(I3 * K["al3"])
    # rocker: -F43 + F14 + m4 g = m4 aG4 ; (B-G4) x (-F43) + (O4-G4) x F14 + M4 = I4 al4
    rows += [row([(4, -1), (6, 1)]), row([(5, -1), (7, 1)])]
    rhs += [m4 * K["aG4"][0] - m4 * gv[0], m4 * K["aG4"][1] - m4 * gv[1]]
    sB, s4 = (B[0] - G4[0], B[1] - G4[1]), (O4[0] - G4[0], O4[1] - G4[1])
    rows.append(row([(4, sB[1]), (5, -sB[0]), (6, -s4[1]), (7, s4[0])]))
    rhs.append(I4 * K["al4"] - M4)
    x = gauss(rows, rhs)
    return dict(F12=(x[0], x[1]), F32=(x[2], x[3]), F43=(x[4], x[5]), F14=(x[6], x[7]), T2=x[8])


def d10_hand(geo, K, A, B, prop, gravity, M4):
    """The taught route: inertia forces at G (d'Alembert), moments of the rocker about O4 and
    of the coupler about A give F43; then the force sums link by link; then the crank."""
    a, b, c, g = geo
    m2, m3, I3, m4, I4 = prop
    gv = (0.0, -G0) if gravity else (0.0, 0.0)
    O4 = (g, 0.0)
    G3 = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
    G4 = ((B[0] + g) / 2, B[1] / 2)
    f3 = (m3 * gv[0] - m3 * K["aG3"][0], m3 * gv[1] - m3 * K["aG3"][1])   # weight + inertia force
    f4 = (m4 * gv[0] - m4 * K["aG4"][0], m4 * gv[1] - m4 * K["aG4"][1])
    C3, C4 = -I3 * K["al3"], -I4 * K["al4"] + M4                          # inertia couple (+ load)
    # rocker about O4: (B-O4) x (-F43) + (G4-O4) x f4 + C4 = 0
    # coupler about A: (B-A) x F43 + (G3-A) x f3 + C3 = 0
    u, v = (B[0] - O4[0], B[1] - O4[1]), (B[0] - A[0], B[1] - A[1])
    r1 = cross2((G4[0] - O4[0], G4[1] - O4[1]), f4) + C4
    r2 = cross2((G3[0] - A[0], G3[1] - A[1]), f3) + C3
    # -(u x F) = -r1  ->  u0 Fy - u1 Fx = r1 ;  v0 Fy - v1 Fx = -r2
    det = (-u[1]) * v[0] - u[0] * (-v[1])
    Fx = (r1 * v[0] - u[0] * (-r2)) / det
    Fy = ((-u[1]) * (-r2) - r1 * (-v[1])) / det
    F43 = (Fx, Fy)
    F14 = (F43[0] - f4[0], F43[1] - f4[1])
    F32 = (F43[0] + f3[0], F43[1] + f3[1])
    F12 = (-F32[0] - m2 * gv[0], -F32[1] - m2 * gv[1])
    T2 = -cross2(A, F32)
    return dict(F12=F12, F32=F32, F43=F43, F14=F14, T2=T2)


def d10_case(label, geo, th2_deg, w2, prop, gravity=False, M4=0.0, show=True):
    a, b, c, g = geo
    th2 = th2_deg * DEG
    K = fb_kin_closed(a, b, c, g, th2, w2)
    Kf = fb_kin_fd(a, b, c, g, th2, w2)
    sa = a * w2 * w2
    for key in ("al3", "al4"):
        agree("D10 angular accelerations", "closed, fd", K[key], Kf[key], w2 * w2)
    for key in ("w3", "w4"):
        agree("D10 angular speeds", "closed, fd", K[key], Kf[key], w2)
    agree_vec("D10 mass-centre accelerations", "closed, fd", K["aG3"], Kf["aG3"], sa)
    agree_vec("D10 mass-centre accelerations", "closed, fd", K["aG4"], Kf["aG4"], sa)
    R = d10_solve(geo, K, prop, gravity, M4)
    Kh = dict(aG3=Kf["aG3"], aG4=Kf["aG4"], al3=Kf["al3"], al4=Kf["al4"])
    H = d10_hand(geo, Kh, K["A"], K["B"], prop, gravity, M4)
    m2, m3, I3, m4, I4 = prop
    fscale = max(m3 + m4, 1e-9) * max(sa, G0)
    for key in ("F12", "F32", "F43", "F14"):
        agree_vec("D10 pin forces", "solve, hand+fd", R[key], H[key], fscale)
    tscale = fscale * a
    agree("D10 driving torque", "solve, hand+fd", R["T2"], H["T2"], tscale)
    # power route: T2 w2 + M4 w4 + sum m g . vG = dKE/dt, KE from closed-form velocities at +-h
    gv = (0.0, -G0) if gravity else (0.0, 0.0)

    def ke(t):
        Kt = fb_kin_closed(a, b, c, g, th2 + w2 * t, w2)
        return (0.5 * m3 * (Kt["vG3"][0] ** 2 + Kt["vG3"][1] ** 2) + 0.5 * I3 * Kt["w3"] ** 2 +
                0.5 * m4 * (Kt["vG4"][0] ** 2 + Kt["vG4"][1] ** 2) + 0.5 * I4 * Kt["w4"] ** 2)
    dt = 2e-3 / w2
    dke = (ke(-2 * dt) - 8 * ke(-dt) + 8 * ke(dt) - ke(2 * dt)) / (12 * dt)
    pg = m3 * (gv[0] * K["vG3"][0] + gv[1] * K["vG3"][1]) + m4 * (gv[0] * K["vG4"][0] + gv[1] * K["vG4"][1])
    T2p = (dke - pg - M4 * K["w4"]) / w2
    agree("D10 driving torque", "solve, power", R["T2"], T2p, tscale)
    # force of the moving links on the frame: -(F12 + F14) against -(sum m aG) + (sum of the weights)
    shake = (-(R["F12"][0] + R["F14"][0]), -(R["F12"][1] + R["F14"][1]))
    direct = (-(m3 * K["aG3"][0] + m4 * K["aG4"][0]) + (m2 + m3 + m4) * gv[0],
              -(m3 * K["aG3"][1] + m4 * K["aG4"][1]) + (m2 + m3 + m4) * gv[1])
    agree_vec("D10 force on the frame", "solve, closed", shake, direct, fscale)
    if show:
        print(f"  {label}: four-bar {sig(a * 1000)}/{sig(b * 1000)}/{sig(c * 1000)}/{sig(g * 1000)} mm, crank "
              f"{sig(th2_deg)} deg, {sig(w2)} rad/s, " + ("vertical plane (weight on)" if gravity else "horizontal (no weight)")
              + (f", torque on rocker {sig(M4)} N m" if M4 else ""))
        print(f"    m3 = {sig(m3)} kg, I3 = {sig(I3)} kg m^2; m4 = {sig(m4)} kg, I4 = {sig(I4)} kg m^2"
              + (f"; crank {sig(m2)} kg at O2" if m2 else ""))
        line("B (mm)", f"({sig(K['B'][0] * 1000, 6)}, {sig(K['B'][1] * 1000, 6)})")
        line("w3, w4 rad/s", f"{sig(K['w3'], 6)}, {sig(K['w4'], 6)}")
        line("al3, al4 rad/s^2", f"{sig(K['al3'], 6)}, {sig(K['al4'], 6)}")
        line("aG3 (x, y) m/s^2; size", f"({sig(K['aG3'][0], 6)}, {sig(K['aG3'][1], 6)}); {sig(math.hypot(*K['aG3']), 6)}")
        line("aG4 (x, y) m/s^2; size", f"({sig(K['aG4'][0], 6)}, {sig(K['aG4'][1], 6)}); {sig(math.hypot(*K['aG4']), 6)}")
        line("inertia force of coupler -m3 aG3 N; couple -I3 al3 N m",
             f"({sig(-m3 * K['aG3'][0], 6)}, {sig(-m3 * K['aG3'][1], 6)}); {sig(-I3 * K['al3'], 6)}")
        line("inertia force of rocker -m4 aG4 N; couple -I4 al4 N m",
             f"({sig(-m4 * K['aG4'][0], 6)}, {sig(-m4 * K['aG4'][1], 6)}); {sig(-I4 * K['al4'], 6)}")
        for key, nm in (("F12", "frame on crank at O2"), ("F32", "coupler on crank at A"),
                        ("F43", "rocker on coupler at B"), ("F14", "frame on rocker at O4")):
            v = R[key]
            line(f"{nm} (x, y) N; size", f"({sig(v[0], 6)}, {sig(v[1], 6)}); {sig(math.hypot(*v), 6)}")
        line("driving torque on crank T2 N m (+ counter-clockwise)", sig(R["T2"], 6))
        line("force of the links on the frame (x, y) N", f"({sig(shake[0], 6)}, {sig(shake[1], 6)})")
    return K, R


def d10():
    header("D10 DYNAMIC LINK FORCES")
    geo = (0.030, 0.060, 0.070, 0.080)
    prop = (0.0, 0.20, 6.0e-5, 0.24, 9.8e-5)
    print("Kinematics at 10 rad/s against the published K01 and K05 fixture values (plan check)")
    K = fb_kin_closed(*geo, 90 * DEG, 10.0)
    line("w3, w4 rad/s (K01-F4: -2.168, +3.606)", f"{sig(K['w3'], 6)}, {sig(K['w4'], 6)}")
    line("al3, al4 rad/s^2 (K05-F4: +31, +26.2)", f"{sig(K['al3'], 6)}, {sig(K['al4'], 6)}")
    line("|vB| m/s (K01-F4: 0.2524); |aB| m/s^2 (K05-F4: 2.05)",
         f"{sig(math.hypot(*K['vB']), 6)}; {sig(math.hypot(*K['aB']), 6)}")
    print()
    print("Preset (Experiment and D10-W1): coupler 0.20 kg, rocker 0.24 kg, slender bars, crank balanced")
    d10_case("preset", geo, 90.0, 100.0, prop)
    print()
    print("Activity A: the same linkage turned very slowly, with a resisting torque of 1.5 N m on the rocker")
    Ks = fb_kin_closed(*geo, 90 * DEG, 100.0)
    M4 = -1.5 if Ks["w4"] > 0 else 1.5
    d10_case("static (no inertia: masses set to zero)", geo, 90.0, 100.0, (0.0, 0.0, 0.0, 0.0, 0.0), M4=M4)
    line("virtual work: T2 = -M4 w4 / w2 N m", sig(-M4 * Ks["w4"] / 100.0, 6))
    agree("D10 driving torque", "solve, closed", d10_solve(geo, Ks, (0.0, 0.0, 0.0, 0.0, 0.0), False, M4)["T2"],
          -M4 * Ks["w4"] / 100.0, 1.5)
    print()
    print("Activity B: inertia and the same load together at 100 rad/s")
    d10_case("inertia and load", geo, 90.0, 100.0, prop, M4=M4)
    print()
    print("Activity B, speed: driving torque and pin force at A at 10, 50, 100 rad/s (no load)")
    for w in (10.0, 50.0, 100.0):
        _, R = d10_case("", geo, 90.0, w, prop, show=False)
        line(f"{sig(w)} rad/s: T2 N m; |F32| N", f"{sig(R['T2'], 6)}; {sig(math.hypot(*R['F32']), 6)}")
    print()
    print("Activity C: the driving torque over one turn at 100 rad/s, no load")
    Ts = []
    N = 3600
    for i in range(N):
        _, R = d10_case("", geo, 360.0 * i / N, 100.0, prop, show=False) if i % 100 == 0 else (None, None)
        Kc = fb_kin_closed(*geo, TAU * i / N, 100.0)
        Ts.append(d10_solve(geo, Kc, prop, False, 0.0)["T2"])
    simpson = (Ts[0] + 4 * sum(Ts[1::2]) + 2 * sum(Ts[2::2]) + Ts[0]) * (TAU / N) / 3 / TAU
    trap = sum(Ts) / N
    agree("D10 mean driving torque over a turn", "samples, samples", simpson, trap, max(abs(t) for t in Ts))
    imax = max(range(N), key=lambda i: Ts[i])
    imin = min(range(N), key=lambda i: Ts[i])
    f = lambda t: d10_solve(geo, fb_kin_closed(*geo, t, 100.0), prop, False, 0.0)["T2"]
    tmax, vmax = golden_max(f, TAU * (imax - 1) / N, TAU * (imax + 1) / N)
    tmin, vmin = golden_max(lambda t: -f(t), TAU * (imin - 1) / N, TAU * (imin + 1) / N)
    fine = max(f(TAU * (imax - 1) / N + k * (2 * TAU / N) / 4000) for k in range(4001))
    agree("D10 extreme driving torque over a turn", "golden, grid", vmax, fine, vmax)
    line("mean over a turn N m (Simpson; plain average)", f"{simpson:.1e}; {trap:.1e}")
    line("largest driving torque N m at deg", f"{sig(vmax, 6)} at {sig(math.degrees(tmax), 6)}")
    line("most negative driving torque N m at deg", f"{sig(-vmin, 6)} at {sig(math.degrees(tmin), 6)}")
    print()
    print("D10-W2: the preset linkage in a vertical plane at 10 rad/s, crank 0.15 kg at O2, no load")
    d10_case("W2", geo, 90.0, 10.0, (0.15, 0.20, 6.0e-5, 0.24, 9.8e-5), gravity=True)
    d10_case("W2 at 100 rad/s for comparison", geo, 90.0, 100.0, (0.15, 0.20, 6.0e-5, 0.24, 9.8e-5), gravity=True)
    Kw = fb_kin_closed(*geo, 90 * DEG, 10.0)
    Kw0 = dict(Kw, aG3=(0.0, 0.0), aG4=(0.0, 0.0), al3=0.0, al4=0.0)
    Rw = d10_solve(geo, Kw0, (0.15, 0.20, 6.0e-5, 0.24, 9.8e-5), True, 0.0)
    Ri = d10_solve(geo, Kw, (0.15, 0.20, 6.0e-5, 0.24, 9.8e-5), False, 0.0)
    line("weight alone (no inertia): T2 N m", sig(Rw["T2"], 6))
    line("inertia alone at 10 rad/s: T2 N m", sig(Ri["T2"], 6))
    line("weight torque / inertia torque at 10 rad/s; at 100 rad/s",
         f"{sig(abs(Rw['T2'] / Ri['T2']), 4)}; {sig(abs(Rw['T2'] / (100 * Ri['T2'])), 4)}")
    print()
    print("D10-P1: the preset at crank 180 deg, 100 rad/s")
    d10_case("P1", geo, 180.0, 100.0, prop)
    print()
    print("D10-P2: four-bar 50/120/100/150 mm at 45 deg, 40 rad/s; coupler 0.40 kg, rocker 0.30 kg;"
          " resisting 3 N m on the rocker")
    geo2 = (0.050, 0.120, 0.100, 0.150)
    K2 = fb_kin_closed(*geo2, 45 * DEG, 40.0)
    M42 = -3.0 if K2["w4"] > 0 else 3.0
    d10_case("P2", geo2, 45.0, 40.0, (0.0, 0.40, 0.40 * 0.12 ** 2 / 12, 0.30, 0.30 * 0.10 ** 2 / 12), M4=M42)


# =============================================================================
# D11 Governors
# =============================================================================

def porter_w2(m, ms, h, F=0.0, g=G0):
    """Closed form, equal arms with both pivots on the axis; F > 0 friction on a rising sleeve."""
    return (m * g + ms * g + F) / (m * h)


def porter_w2_vwork(m, ms, L, r, F=0.0, g=G0, dr=1e-6):
    """Virtual work with the geometry differentiated numerically: ball at (r, -h), sleeve at -2h."""
    yb = lambda x: -math.sqrt(L * L - x * x)
    ys = lambda x: -2.0 * math.sqrt(L * L - x * x)
    dyb = (yb(r + dr) - yb(r - dr)) / (2 * dr)
    dys = (ys(r + dr) - ys(r - dr)) / (2 * dr)
    # 2 m w^2 r - 2 m g dyb - (ms g + F) dys = 0
    return (2 * m * g * dyb + (ms * g + F) * dys) / (2 * m * r)


def watt_r_at_speed(L, w, g=G0):
    """Virtual-work root: the ball radius at which a Watt governor (no sleeve load) balances."""
    f = lambda r: w * w * r - g * r / math.sqrt(L * L - r * r)
    return bisect(f, 1e-9, L * (1 - 1e-12))


def hartnell_w2(m, ms, a, b, r, S, g=G0):
    return (ms * g + S) * b / (2 * a * m * r)


def hartnell_w2_vwork(m, ms, a, b, rf, r1, k, S1, r, g=G0, dp=1e-7):
    """Virtual work in the lever angle psi: r = rf + a sin psi, sleeve lift y = b sin psi."""
    psi = math.asin((r - rf) / a)
    psi1 = math.asin((r1 - rf) / a)
    rr = lambda p: rf + a * math.sin(p)
    yy = lambda p: b * math.sin(p)
    dr = (rr(psi + dp) - rr(psi - dp)) / (2 * dp)
    dy = (yy(psi + dp) - yy(psi - dp)) / (2 * dp)
    S = S1 + k * (yy(psi) - yy(psi1))
    return (ms * g + S) * dy / (2 * m * rr(psi) * dr)


def rpm(w):
    return w / RPM


def d11():
    header("D11 GOVERNORS")
    m, ms, L = 1.5, 12.0, 0.250
    print("Preset (Experiment): Porter governor, balls 1.5 kg each, sleeve 12 kg, four arms 250 mm, pivots on the axis")
    rows = []
    for r in (0.150, 0.175, 0.200):
        h = math.sqrt(L * L - r * r)
        w2c = porter_w2(m, ms, h)
        w2v = porter_w2_vwork(m, ms, L, r)
        agree("D11 Porter equilibrium speed", "closed, vwork", math.sqrt(w2c), math.sqrt(w2v), math.sqrt(w2c))
        ww = math.sqrt(G0 / h)
        agree("D11 Watt equilibrium speed", "closed, vwork", r, watt_r_at_speed(L, ww), L)
        rows.append((r, h, math.sqrt(w2c)))
        line(f"r = {sig(r * 1000)} mm: h mm; Porter rev/min; Watt rev/min",
             f"{sig(h * 1000, 6)}; {sig(rpm(math.sqrt(w2c)), 6)}; {sig(rpm(ww), 6)}")
    lift = 2 * (rows[0][1] - rows[-1][1])
    Nlo, Nhi = rpm(rows[0][2]), rpm(rows[-1][2])
    line("sleeve lift over the travel mm", sig(lift * 1000, 6))
    line("speed range rev/min; range / mean speed", f"{sig(Nhi - Nlo, 6)}; {sig((Nhi - Nlo) / (0.5 * (Nhi + Nlo)), 6)}")
    line("ratio Porter / Watt speed = sqrt((m + ms)/m)", sig(math.sqrt((m + ms) / m), 6))
    print()
    print("Activity A, load change (illustrative throttle: full open at the lowest sleeve, shut at the top)")
    h1, h2 = rows[0][1], rows[-1][1]
    for u in (1.0, 0.5, 0.0):
        h = h1 - (1 - u) * (h1 - h2)
        w = math.sqrt(porter_w2(m, ms, h))
        r = math.sqrt(L * L - h * h)
        agree("D11 Porter equilibrium speed", "closed, vwork", w, math.sqrt(porter_w2_vwork(m, ms, L, r)), w)
        line(f"load {sig(100 * u)} % of full: sleeve lift mm; speed rev/min", f"{sig(2 * (h1 - h) * 1000, 6)}; {sig(rpm(w), 6)}")
    print()
    print("Activity B: friction 20 N at the sleeve, at the lowest position (r = 150 mm)")
    F = 20.0
    h = rows[0][1]
    wu = math.sqrt(porter_w2(m, ms, h, F))
    wd = math.sqrt(porter_w2(m, ms, h, -F))
    agree("D11 Porter speed with sleeve friction", "closed, vwork", wu, math.sqrt(porter_w2_vwork(m, ms, L, 0.150, F)), wu)
    agree("D11 Porter speed with sleeve friction", "closed, vwork", wd, math.sqrt(porter_w2_vwork(m, ms, L, 0.150, -F)), wd)
    line("sleeve starts to rise / to fall at rev/min", f"{sig(rpm(wu), 6)} / {sig(rpm(wd), 6)}")
    line("band where the sleeve does not move rev/min; share of mean",
         f"{sig(rpm(wu - wd), 6)}; {sig((wu - wd) / (0.5 * (wu + wd)), 6)}")
    print()
    print("Activity C: Hartnell (spring-loaded) governor; balls 2.0 kg, ball arm 120 mm, sleeve arm 80 mm,")
    print("  fulcrum at 120 mm radius, ball radius 100 to 140 mm, sleeve 5 kg, spring 20 kN/m")
    hm, hms, ha, hb, hrf, hr1, hr2, hk = 2.0, 5.0, 0.120, 0.080, 0.120, 0.100, 0.140, 20000.0
    S_iso = hk * (hb / ha) * hr1 - hms * G0
    line("preload for equal speed at every radius (isochronous) N", sig(S_iso, 6))
    for S1, word in ((1000.0, "stable"), (S_iso, "isochronous"), (1500.0, "unstable")):
        out = []
        for r in (hr1, 0.120, hr2):
            S = S1 + hk * (hb / ha) * (r - hr1)
            w2c = hartnell_w2(hm, hms, ha, hb, r, S)
            w2v = hartnell_w2_vwork(hm, hms, ha, hb, hrf, hr1, hk, S1, r)
            agree("D11 Hartnell equilibrium speed", "closed, vwork", math.sqrt(w2c), math.sqrt(w2v), math.sqrt(w2c))
            out.append(rpm(math.sqrt(w2c)))
        slope = out[-1] - out[0]
        found = "stable" if slope > 1e-9 else ("unstable" if slope < -1e-9 else "isochronous")
        assert found == word, (found, word)
        line(f"preload {sig(S1, 6)} N ({found}): rev/min at 100, 120, 140 mm", ", ".join(sig(v, 6) for v in out))
    line("sleeve lift over the travel mm", sig((hb / ha) * (hr2 - hr1) * 1000, 6))
    print()
    print("D11-W1: Porter, balls 2.5 kg, sleeve 20 kg, arms 300 mm, ball radius 180 to 220 mm")
    m1, ms1, L1 = 2.5, 20.0, 0.300
    out = []
    for r in (0.180, 0.220):
        h = math.sqrt(L1 * L1 - r * r)
        w = math.sqrt(porter_w2(m1, ms1, h))
        agree("D11 Porter equilibrium speed", "closed, vwork", w, math.sqrt(porter_w2_vwork(m1, ms1, L1, r)), w)
        out.append((h, w))
        line(f"r = {sig(r * 1000)} mm: h mm; speed rad/s; rev/min", f"{sig(h * 1000, 6)}; {sig(w, 6)}; {sig(rpm(w), 6)}")
    line("sleeve lift mm; speed range rev/min", f"{sig(2 * (out[0][0] - out[1][0]) * 1000, 6)}; {sig(rpm(out[1][1] - out[0][1]), 6)}")
    print()
    print("D11-W2: the W1 governor with 30 N of friction at the sleeve, at r = 180 mm")
    h = out[0][0]
    wu, wd = math.sqrt(porter_w2(m1, ms1, h, 30.0)), math.sqrt(porter_w2(m1, ms1, h, -30.0))
    agree("D11 Porter speed with sleeve friction", "closed, vwork", wu, math.sqrt(porter_w2_vwork(m1, ms1, L1, 0.180, 30.0)), wu)
    line("rises at / falls at rev/min", f"{sig(rpm(wu), 6)} / {sig(rpm(wd), 6)}")
    line("dead band rev/min; share of mean", f"{sig(rpm(wu - wd), 6)}; {sig((wu - wd) / (0.5 * (wu + wd)), 6)}")
    print()
    print("D11-P1: Watt governor at 75 and 80 rev/min")
    hs = []
    for n in (75.0, 80.0):
        w = n * RPM
        h = G0 / (w * w)
        Lw = 0.400
        rr = watt_r_at_speed(Lw, w)
        agree("D11 Watt equilibrium speed", "closed, vwork", h, math.sqrt(Lw * Lw - rr * rr), Lw)
        hs.append(h)
        line(f"{sig(n)} rev/min: height h mm", sig(h * 1000, 6))
    line("fall of the balls mm", sig((hs[0] - hs[1]) * 1000, 6))
    print()
    print("D11-P2: Hartnell design: balls 1.8 kg, ball arm 100 mm, sleeve arm 60 mm, sleeve 4 kg,")
    print("  300 rev/min at 90 mm and 315 rev/min at 120 mm ball radius")
    pm, pms, pa, pb = 1.8, 4.0, 0.100, 0.060
    pts = ((0.090, 300.0), (0.120, 315.0))
    Ss = [2 * pa * pm * (n * RPM) ** 2 * r / pb - pms * G0 for r, n in pts]
    k = (Ss[1] - Ss[0]) / ((pb / pa) * (pts[1][0] - pts[0][0]))
    for (r, n), S in zip(pts, Ss):
        agree("D11 Hartnell equilibrium speed", "closed, vwork", n * RPM,
              math.sqrt(hartnell_w2(pm, pms, pa, pb, r, Ss[0] + k * (pb / pa) * (r - pts[0][0]))), n * RPM)
        line(f"spring force at {sig(r * 1000)} mm N", sig(S, 6))
    line("spring stiffness N/m; sleeve lift mm", f"{sig(k, 6)}; {sig((pb / pa) * 30, 6)}")


# =============================================================================
# D12 Gyroscopic effects
# =============================================================================

def vcross(p, q):
    return (p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0])


def rotate(v, axis, ang):
    """Rodrigues rotation of v about a unit axis by ang (right-handed)."""
    c, s = math.cos(ang), math.sin(ang)
    kx, ky, kz = axis
    kv = vcross(axis, v)
    kd = kx * v[0] + ky * v[1] + kz * v[2]
    return tuple(v[i] * c + kv[i] * s + axis[i] * kd * (1 - c) for i in range(3))


def gyro(H, Om):
    """Couple that must act on the rotor for steady precession: two routes."""
    Mc = vcross(Om, H)
    w = math.sqrt(sum(o * o for o in Om))
    if w == 0:
        return Mc, (0.0, 0.0, 0.0)
    ax = tuple(o / w for o in Om)
    dt = 1e-4 / w
    Hp = [rotate(H, ax, w * k * dt) for k in (-2, -1, 1, 2)]
    Mr = tuple((Hp[0][i] - 8 * Hp[1][i] + 8 * Hp[2][i] - Hp[3][i]) / (12 * dt) for i in range(3))
    return Mc, Mr


AXES = ("forward (+x)", "to port, left (+y)", "up (+z)")


def describe(v):
    if max(abs(c) for c in v) < 1e-12:
        return "not defined (zero)"
    i = max(range(3), key=lambda k: abs(v[k]))
    s = "+" if v[i] > 0 else "-"
    return f"{s}{'xyz'[i]}"


def d12_case(label, I, spin_rpm, spin_axis, Om_vec, span=None, weight=None):
    w = spin_rpm * RPM
    H = tuple(I * w * c for c in spin_axis)
    Mc, Mr = gyro(H, Om_vec)
    size = math.sqrt(sum(c * c for c in Mc))
    agree_vec("D12 gyroscopic couple vector", "cross, rotate", Mc, Mr, max(size, 1e-12))
    om = math.sqrt(sum(c * c for c in Om_vec))
    hs = math.sqrt(sum(c * c for c in H))
    cosang = sum(a * b for a, b in zip(H, Om_vec)) / (hs * om) if hs * om > 0 else 1.0
    closed = hs * om * math.sqrt(max(0.0, 1.0 - cosang * cosang))
    agree("D12 couple size I w Omega sin(angle)", "closed, cross", closed, size, max(hs * om, 1e-12))
    print(f"  {label}")
    line("rotor I kg m^2; spin rev/min (rad/s)", f"{sig(I, 6)}; {sig(spin_rpm)} ({sig(w, 6)})")
    line("angular momentum H N m s, along", f"{sig(hs, 6)} along {describe(H)}")
    line("precession rate rad/s, about", f"{sig(om, 6)} about {describe(Om_vec)}")
    line("couple on the rotor N m, about (Omega x H)", f"{sig(size, 6)} about {describe(Mc)}")
    line("reaction couple of the rotor on its frame, about", f"{sig(size, 6)} about {describe(tuple(-c for c in Mc))}")
    if span:
        Fg = size / span
        line(f"bearing forces from the couple, span {sig(span)} m N", sig(Fg, 6))
        if weight:
            line("each bearing: weight share N; larger / smaller load N",
                 f"{sig(weight / 2, 6)}; {sig(weight / 2 + Fg, 6)} / {sig(weight / 2 - Fg, 6)}")
        # check: two equal and opposite bearing forces on the rotor produce the couple on it
        sp = tuple(c for c in spin_axis)
        dirF = vcross(Mc, sp)
        nf = math.sqrt(sum(c * c for c in dirF))
        if nf > 0:
            Fv = tuple(Fg * c / nf for c in dirF)          # force of the front bearing on the rotor
            r1 = tuple(0.5 * span * c for c in sp)         # front bearing, on the +spin side
            r2 = tuple(-0.5 * span * c for c in sp)
            Mb = tuple(a + b for a, b in zip(vcross(r1, Fv), vcross(r2, tuple(-c for c in Fv))))
            agree_vec("D12 bearing forces make the couple", "closed, cross", Mb, Mc, size)
            line("front bearing pushes the rotor along; rotor pushes the front bearing along",
                 f"{describe(Fv)}; {describe(tuple(-c for c in Fv))}")
            if weight:
                # downward push of the rotor on each bearing: its weight share minus the upward part of the couple pair
                front = weight / 2 + Fv[2]
                back = weight / 2 - Fv[2]
                line("downward load of the rotor on the front / back bearing N", f"{sig(front, 6)} / {sig(back, 6)}")
    return Mc


def d12():
    header("D12 GYROSCOPIC EFFECTS")
    print("Frame: x forward (bow, nose), y to port (left), z up; right-handed. Spin 'clockwise seen")
    print("from behind' points forward (+x). The couple on the rotor is Omega x H; the frame feels -Omega x H.")
    print()
    print("Preset (Experiment): demonstration wheel 1.2 kg, radius 60 mm (I = m R^2 / 2), 3000 rev/min,")
    print("  axle horizontal, centre 100 mm from the pivot of the stand, held by its weight")
    m, R, d = 1.2, 0.060, 0.100
    I = 0.5 * m * R * R
    for n in (3000.0, 6000.0, 1500.0):
        w = n * RPM
        Mw = m * G0 * d
        Om = Mw / (I * w)
        # route 2: rotate H with the found Omega and compare the rate of change with the weight couple
        H = (I * w, 0.0, 0.0)               # axle along +x away from the stand, spin seen clockwise from the stand
        Mc, Mr = gyro(H, (0.0, 0.0, Om))
        agree("D12 precession rate of the wheel", "closed, rotate", Mw, math.sqrt(sum(c * c for c in Mr)), Mw)
        line(f"{sig(n)} rev/min: weight couple N m; precession rad/s (rev/min)",
             f"{sig(Mw, 6)}; {sig(Om, 6)} ({sig(Om / RPM, 6)})")
    line("I of the wheel kg m^2", sig(I, 6))
    print()
    print("Starter case and the parallel case")
    d12_case("starter: H = 2 i, Omega = 3 k (I = 2, spin chosen so that I w = 2)", 2.0, 1.0 / RPM, (1, 0, 0), (0, 0, 3.0))
    d12_case("Omega parallel to H: no couple, direction not defined", 2.0, 1.0 / RPM, (1, 0, 0), (3.0, 0, 0))
    print()
    print("D12-W1: ship turbine rotor 1800 kg, radius of gyration 0.35 m, 3600 rev/min clockwise seen from")
    print("  the stern; ship turns to port at 12 m/s on a 240 m radius; rotor bearings 1.5 m apart")
    Iw = 1800 * 0.35 ** 2
    d12_case("W1", Iw, 3600.0, (1, 0, 0), (0, 0, 12.0 / 240.0), span=1.5, weight=1800 * G0)
    print()
    print("D12-W2: aircraft engine and propeller 40 kg, radius of gyration 0.25 m, 2400 rev/min clockwise seen")
    print("  from the cockpit; the aircraft turns right at 60 m/s on a 150 m radius")
    d12_case("W2", 40 * 0.25 ** 2, 2400.0, (1, 0, 0), (0, 0, -60.0 / 150.0))
    print()
    print("D12-P1: the W1 ship pitching, bow rising at its fastest 0.03 rad/s")
    d12_case("P1", Iw, 3600.0, (1, 0, 0), (0, -0.03, 0), span=1.5)
    print()
    print("D12-P2: disc 5 kg, radius 150 mm (I = m R^2 / 2), 1500 rev/min about +x, on a turntable turning")
    print("  at 30 rev/min counter-clockwise seen from above; bearings 300 mm apart")
    d12_case("P2", 0.5 * 5 * 0.15 ** 2, 1500.0, (1, 0, 0), (0, 0, 30 * RPM), span=0.300)


# =============================================================================
# Starter hand-checks (section 5 of each starter)
# =============================================================================

def starters():
    header("STARTER HAND-CHECKS (section 5 of each starter, as stated there)")
    # D07: 1 kg, r = 0.1, angle 0; correction at r = 0.05 needs 2 kg at 180 deg
    U = d07_unbalance([(1.0, 0.1, 0.0)])
    mc, thc = abs(U) / 0.05, (deg_of(U) + 180) % 360
    smp = max(math.hypot(*v) for v in d07_force_samples([(1.0, 0.1, 0.0), (mc, 0.05, thc)], 10.0))
    agree("D07 residual after correction", "phasor, samples", 0.0, smp, 100 * abs(U))
    line("D07 stated: 2 kg at 180 deg; computed", f"{sig(mc, 12)} kg at {sig(thc, 12)} deg -> "
         + ("correct" if abs(mc - 2) < 1e-12 and abs(thc - 180) < 1e-9 else "WRONG"))
    # D08: U = 0.1 at z = 0.5, planes 0 and 1 m: corrections -0.05 kg m each
    UL, UM = d08_corrections([(1.0, 0.1, 0.0, 0.5)], 0.0, 1.0, 0.0)
    UL2, UM2 = d08_corrections([(1.0, 0.1, 0.0, 0.5)], 0.0, 1.0, 0.37)
    agree("D08 correction phasors: two reference planes", "phasor, phasor", 0.0, abs(UL - UL2) + abs(UM - UM2), 0.05)
    line("D08 stated: -0.05 kg m in each plane; computed",
         f"{sig(UL.real, 12)} and {sig(UM.real, 12)} kg m (imaginary {abs(UL.imag) + abs(UM.imag):.0e}) -> "
         + ("correct" if abs(UL + 0.05) < 1e-15 and abs(UM + 0.05) < 1e-15 else "WRONG"))
    # D09: m 2, r .05, l .2, w 10: primary 10 N, secondary 2.5 N
    P, S = 2 * 0.05 * 100, 2 * 0.05 * 100 * 0.05 / 0.2
    smp = [-2 * piston_acc_closed(0.05, 0.2, TAU * i / 720, 10.0) for i in range(720)]
    agree("D09 primary amplitude", "phasor, samples", P, abs(dft1(smp, 1)), P)
    line("D09 stated: primary 10 N, secondary 2.5 N; computed", f"{sig(P, 12)} N, {sig(S, 12)} N -> "
         + ("correct" if abs(P - 10) < 1e-12 and abs(S - 2.5) < 1e-12 else "WRONG"))
    line("  (the exact force's 2nd harmonic is larger than the short form's 2.5 N)", sig(abs(dft1(smp, 2)), 8))
    # D10: m 2, aG (3, 0), I .1, alpha 4: net force (6, 0) N, moment .4 N m
    Fn, Mn = (2 * 3.0, 2 * 0.0), 0.1 * 4
    line("D10 stated: net force (6, 0) N, moment 0.4 N m; computed",
         f"({sig(Fn[0], 12)}, {sig(Fn[1], 12)}) N, {sig(Mn, 12)} N m -> "
         + ("correct" if Fn == (6.0, 0.0) and abs(Mn - 0.4) < 1e-15 else "WRONG"))
    # D11: h .25, g 9.81: w ~ 6.26418 rad/s, rpm ~ 59.819
    w = math.sqrt(9.81 / 0.25)
    rr = watt_r_at_speed(0.5, w, g=9.81)
    agree("D11 Watt equilibrium speed", "closed, vwork", 0.25, math.sqrt(0.25 - rr * rr), 0.5)
    line("D11 stated: 6.26418 rad/s, 59.819 rev/min (g = 9.81); computed", f"{w:.9f} rad/s, {rpm(w):.6f} rev/min")
    line("  rounded to the starter's digits", f"{w:.5f} rad/s, {rpm(w):.3f} rev/min -> "
         + ("correct" if f"{w:.5f}" == "6.26418" and f"{rpm(w):.3f}" == "59.819" else "differs: see plan"))
    w0 = math.sqrt(G0 / 0.25)
    line("  the same height with g = 9.80665", f"{w0:.6f} rad/s, {rpm(w0):.4f} rev/min")
    # D12: H = 2i, Omega = 3k gives +6j N m rotor torque
    Mc, Mr = gyro((2.0, 0.0, 0.0), (0.0, 0.0, 3.0))
    agree_vec("D12 gyroscopic couple vector", "cross, rotate", Mc, Mr, 6.0)
    line("D12 stated: +6 j N m; computed (cross; rotate)",
         f"({sig(Mc[0])}, {sig(Mc[1], 12)}, {sig(Mc[2])}); ({Mr[0]:.1e}, {Mr[1]:.12f}, {Mr[2]:.1e}) -> "
         + ("correct" if Mc == (0.0, 6.0, 0.0) else "WRONG"))


def summary():
    header("LARGEST DISAGREEMENT PER QUANTITY (relative to the natural scale named in the code)")
    for q in sorted(WORST):
        d, routes = WORST[q]
        print(f"  {q:<58s} {routes:<16s} {d:.1e}")
    print()
    print(f"  {len(WORST)} quantities compared; largest overall {max(v[0] for v in WORST.values()):.1e}")


if __name__ == "__main__":
    print("Reference numbers for D07 to D12 (plan draft 1.0). Python standard library only.")
    print(f"g = {G0} m/s^2 unless stated; 1 rev/min = pi/30 rad/s")
    d07()
    d08()
    d09()
    d10()
    d11()
    d12()
    starters()
    summary()


# =============================================================================
# Additions for plan draft 1.1 (24 December 2026). Everything above is unchanged,
# so the earlier output lines keep their numbers; these sections only append.
# =============================================================================
def addendum():
    seen = set(WORST)
    print()
    header("ADDITIONS FOR PLAN DRAFT 1.1 (24 December 2026)")
    preset7 = [(0.20, 0.150, 0.0), (0.15, 0.120, 90.0), (0.10, 0.180, 210.0)]
    w12 = 1200 * RPM
    U = d07_unbalance(preset7)
    mc = abs(U) / 0.160
    print("D07: preset, balance mass at 160 mm placed on a step of the handle, 1200 rev/min")
    for ang in (210.0, 212.0, 215.0):
        left = abs(U + pz(mc * 0.160, ang)) * w12 ** 2
        smp = max(math.hypot(*f) for f in d07_force_samples(preset7 + [(mc, 0.160, ang)], w12))
        agree("A D07 residual at a handle step", "phasor, samples", left, smp, abs(U) * w12 ** 2)
        line(f"balance mass at {sig(ang)} deg: force left N", sig(left, 3))
    heavy = deg_of(U)
    turn = (270.0 - heavy) % 360 - 360
    pot = lambda p: math.sin(heavy * DEG + p)          # height of the heavy side after turning by p
    best, _ = golden_max(lambda p: -pot(p), (turn - 60) * DEG, (turn + 60) * DEG)
    agree("A D07 knife-edge rest angle", "closed, golden", turn * DEG, best, TAU)
    line("knife edges: the disc turns to rest (+ counter-clockwise) deg", sig(turn, 4))

    print()
    print("D08: preset bearing loads with the balance masses on handle steps, 900 rev/min")
    preset8 = [(1.2, 0.100, 0.0, 0.200), (1.0, 0.120, 120.0, 0.400), (0.8, 0.150, 250.0, 0.600)]
    w9 = 900 * RPM
    UL, UM = d08_corrections(preset8, 0.100, 0.700, 0.100)
    for aL, aM in ((210.0, 45.0), (205.0, 45.0), (208.0, 44.0)):
        ms = preset8 + [(abs(UL) / 0.125, 0.125, aL, 0.100), (abs(UM) / 0.125, 0.125, aM, 0.700)]
        ca = d08_bearings_closed(ms, 0.0, 0.800, w9)
        sa = d08_bearings(ms, 0.0, 0.800, w9)
        for x, y in zip(ca, sa):
            agree("A D08 bearing loads on handle steps", "closed, samples", x, y, 489.7)
        line(f"L at {sig(aL)} deg, M at {sig(aM)} deg: loads N", f"{sig(ca[0], 3)}, {sig(ca[1], 3)}")
    a1 = d08_corrections(preset8, 0.400, 0.401, 0.400)
    a2 = d08_corrections(preset8, 0.400, 0.401, 0.0)
    for x, y in zip(a1, a2):
        agree("A D08 corrections for planes 1 mm apart", "phasor, phasor", abs(x), abs(y), abs(x))
    line("planes at 400 and 401 mm: masses at 125 mm kg", f"{sig(abs(a1[0]) / 0.125, 3)}, {sig(abs(a1[1]) / 0.125, 3)}")

    print()
    print("D09: what the exact force keeps that the short form leaves out (preset rig)")
    r, l, m, w = 0.040, 0.140, 0.8, 100.0
    P = m * r * w * w

    def exact(th, rr=r, ll=l, mm=m, ww=w):
        return -mm * piston_acc_closed(rr, ll, th, ww)

    def peak(f):
        n = 7200
        i0 = max(range(n), key=lambda i: f(TAU * i / n))
        th, v = golden_max(f, TAU * (i0 - 1) / n, TAU * (i0 + 1) / n)
        agree("A D09 largest values", "golden, grid", v, max(f(TAU * i / 72000) for i in range(72000)), v)
        return th, v
    for c in (0.5, 1.0):
        _, along = peak(lambda t: abs(exact(t) - c * P * math.cos(t)))
        _, anyd = peak(lambda t: math.hypot(exact(t) - c * P * math.cos(t), c * P * math.sin(t)))
        line(f"c = {sig(c)}: largest along the stroke / any direction, all parts N", f"{sig(along, 3)} / {sig(anyd, 3)}")
    r1, l1, m1, w1 = 0.060, 0.240, 2.4, 600 * RPM
    P1 = m1 * r1 * w1 * w1
    th, v = peak(lambda t: math.hypot(exact(t, r1, l1, m1, w1) - (2 / 3) * P1 * math.cos(t),
                                      (2 / 3) * P1 * math.sin(t)))
    line("W1, c = 2/3: largest residual in any direction, all parts N; at deg", f"{sig(v, 4)}; {sig(math.degrees(th) % 360, 3)}")
    for name, cranks in (("three cylinders", [0, 120, 240]), ("six cylinders", [0, 240, 120, 120, 240, 0]),
                         ("eight cylinders, cranks at multiples of 90 deg", [0, 180, 90, 270, 270, 90, 180, 0])):
        total = lambda t: sum(exact(t + a * DEG) for a in cranks)
        _, v = peak(lambda t: abs(total(t)))
        short = max(abs(sum(P * math.cos(t + a * DEG) + P / 3.5 * math.cos(2 * (t + a * DEG)) for a in cranks))
                    for t in (TAU * i / 7200 for i in range(7200)))
        line(f"{name}: largest force, exact / short form N", f"{sig(v, 3)} / {sig(short, 3) if short > 1e-9 * P else '0'}")
    for n in (1.25, 3.5):
        S = P / n
        _, v = peak(lambda t: abs(exact(t, r, n * r) - P * math.cos(t) - S * math.cos(2 * t)))
        line(f"n = {sig(n)}: largest short-form error, % of P", sig(100 * v / P, 3))

    print()
    print("D10: preset linkage 30/60/70/80 mm")
    a, b, c, g = geo = (0.030, 0.060, 0.070, 0.080)

    def sin_mu(t):
        A, B = fb_pose(*geo, t)
        return abs(cross2((B[0] - A[0], B[1] - A[1]), (B[0] - g, B[1]))) / (b * c)
    n = 7200
    low = min(sin_mu(TAU * i / n) for i in range(n))
    cosmu = (b * b + c * c - (g - a) ** 2) / (2 * b * c)
    agree("A D10 least sine of the coupler-rocker angle", "closed, grid", math.sqrt(1 - cosmu * cosmu), low, 1.0)
    line("least |sin| of the coupler-rocker angle over a turn", sig(low, 3))
    th4 = []
    for i in range(36000):
        A, B = fb_pose(*geo, TAU * i / 36000)
        th4.append(math.atan2(B[1], B[0] - g))
    t4 = lambda d: math.pi - math.acos((c * c + g * g - d * d) / (2 * c * g))
    swing = t4(b - a) - t4(b + a)
    agree("A D10 rocker swing", "closed, grid", swing, max(th4) - min(th4), swing)
    line("rocker swing deg; work of a 1.5 N m constant couple per swing J", f"{sig(swing / DEG, 4)}; {sig(1.5 * swing, 3)}")
    prop = (0.0, 0.20, 6.0e-5, 0.24, 9.8e-5)
    mean0 = mean4 = 0.0
    for i in range(3600):
        K = fb_kin_closed(*geo, TAU * i / 3600, 100.0)
        mean0 += d10_solve(geo, K, prop, False, 0.0)["T2"] / 3600
        mean4 += d10_solve(geo, K, prop, False, -1.5)["T2"] / 3600
    agree("A D10 mean torque with and without the constant couple", "samples, samples", mean0, mean4, 1.0)
    line("mean driving torque over a turn with the 1.5 N m couple N m", "0 (to rounding)" if abs(mean4) < 1e-12 else sig(mean4))

    print()
    print("D11: Porter preset with 20 N of friction, at r = 175 mm")
    h = math.sqrt(0.250 ** 2 - 0.175 ** 2)
    out = []
    for F in (20.0, -20.0):
        ww = math.sqrt(porter_w2(1.5, 12.0, h, F))
        agree("A D11 friction speeds at 175 mm", "closed, vwork", ww,
              math.sqrt(porter_w2_vwork(1.5, 12.0, 0.250, 0.175, F)), ww)
        out.append(ww)
    line("sleeve starts to rise / to fall at rev/min; band", f"{sig(rpm(out[0]), 4)} / {sig(rpm(out[1]), 4)}; {sig(rpm(out[0] - out[1]), 3)}")
    x = 20.0 / ((1.5 + 12.0) * G0)
    share = 2 * (math.sqrt(1 + x) - math.sqrt(1 - x)) / (math.sqrt(1 + x) + math.sqrt(1 - x))
    agree("A D11 dead band share at any radius", "closed, samples", share, (out[0] - out[1]) / (0.5 * (out[0] + out[1])), share)
    line("band / mean speed, the same at every radius", sig(share, 3))
    am, bm = 0.120, 0.080
    for r in (0.100, 0.140):
        w_h = math.sqrt(hartnell_w2(2.0, 5.0, am, bm, r, 1284.0 + 20000 * (bm / am) * (r - 0.100)))
        agree("A D11 speeds with a 1284 N preload", "closed, vwork", w_h,
              math.sqrt(hartnell_w2_vwork(2.0, 5.0, am, bm, 0.120, 0.100, 20000, 1284.0, r)), w_h)
        line(f"preload 1284 N exactly, r = {sig(r * 1000)} mm: rev/min", f"{rpm(w_h):.3f}")
    for r in (0.100, 0.140):
        S = 1000.0 + 20000 * (bm / am) * (r - 0.100)
        plain = hartnell_w2(2.0, 5.0, am, bm, r, S)
        phi = math.asin((r - 0.120) / am)
        with_w = plain - G0 * math.tan(phi) / r
        # virtual work with the balls' height a cos(phi) included
        dp = 1e-6
        V = lambda p: (5.0 * G0 + 1000.0) * bm * (math.sin(p) - math.sin(math.asin(-0.020 / am))) \
            + 0.5 * 20000 * (bm * (math.sin(p) - math.sin(math.asin(-0.020 / am)))) ** 2 \
            + 2 * 2.0 * G0 * am * math.cos(p)
        dVdr = (V(phi + dp) - V(phi - dp)) / (2 * dp) / (am * math.cos(phi))
        agree("A D11 Hartnell speed with ball weight", "closed, vwork", with_w, dVdr / (2 * 2.0 * r), with_w)
        line(f"ball weight included, preload 1000 N, r = {sig(r * 1000)} mm: speed change %",
             f"{100 * (math.sqrt(with_w / plain) - 1):+.2f}")
    S1d = 2 * 0.100 * (1.8 * 0.090 * (300 * RPM) ** 2) / 0.060 - 4.0 * G0
    S2d = 2 * 0.100 * (1.8 * 0.120 * (260 * RPM) ** 2) / 0.060 - 4.0 * G0
    lift = 0.6 * 0.030
    kd = (S2d - S1d) / lift
    line("design 300 at 90 mm and 260 at 120 mm: stiffness N/m", sig(kd, 3))
    iso = 20000 * (bm / am) * 0.100 - 5.0 * G0
    line("  for comparison, isochronous preload of the preset N", sig(iso, 6))

    print()
    print("D12: the wheel let go from rest with its axle level (heavy symmetric top)")
    md, R, d = 1.2, 0.060, 0.100
    Is, It = 0.5 * md * R * R, 0.25 * md * R * R + md * d * d
    mgd = md * G0 * d
    for nrev in (1500.0, 3000.0, 6000.0):
        H = Is * nrev * RPM
        k = H * H / (2 * It * mgd)
        dip = math.asin((-k + math.sqrt(k * k + 4)) / 2)

        def f(s):
            th, dth, _ = s
            phid = -H * math.cos(th) / (It * math.sin(th) ** 2)
            return (dth, math.sin(th) * math.cos(th) * phid ** 2 - H / It * phid * math.sin(th)
                    + mgd / It * math.sin(th), phid)
        s, t, dt, deepest = (math.pi / 2, 0.0, 0.0), 0.0, TAU * It / H / 4000, math.pi / 2
        while True:
            k1 = f(s)
            k2 = f(tuple(s[i] + 0.5 * dt * k1[i] for i in range(3)))
            k3 = f(tuple(s[i] + 0.5 * dt * k2[i] for i in range(3)))
            k4 = f(tuple(s[i] + dt * k3[i] for i in range(3)))
            new = tuple(s[i] + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(3))
            deepest = max(deepest, new[0])
            if s[1] > 0 >= new[1]:
                frac = s[1] / (s[1] - new[1])
                half = t + frac * dt
                phi_half = s[2] + frac * (new[2] - s[2])
                break
            s, t = new, t + dt
        agree("A D12 dip of the released wheel", "closed, rk4", dip, deepest - math.pi / 2, dip)
        steady = mgd / H
        below = 100 * (1 - (phi_half / half) / steady)
        line(f"{sig(nrev)} rev/min: largest dip deg; mean precession over a whole nod, below steady %", f"{sig(dip / DEG, 3)}; {sig(below, 2)}")
    v, Rt = 12.0, 240.0
    Fc = 1800 * v * v / Rt
    agree("A D12 turn force on the ship rotor", "closed, closed", Fc, 1800 * (v / Rt) ** 2 * Rt, Fc)
    line("W1: horizontal force to carry the rotor round the turn N; per bearing", f"{sig(Fc, 4)}; {sig(Fc / 2, 3)}")
    pair = 0.05625 * 1500 * RPM * 30 * RPM / 0.3
    line("P2: net force of the rotor on its front bearing, upward N", sig(pair - 5 * G0 / 2, 3))

    print()
    header("LARGEST DISAGREEMENT FOR THE ADDED QUANTITIES")
    new = sorted(q for q in WORST if q not in seen)
    for q in new:
        d, routes = WORST[q]
        print(f"  {q:<58s} {routes:<16s} {d:.1e}")
    print()
    print(f"  {len(new)} added quantities compared; largest {max(WORST[q][0] for q in new):.1e}")


if __name__ == "__main__":
    addendum()


def addendum_12():
    q = "B D07 share of the shake left at 212 deg"
    print()
    header("ADDITION FOR PLAN DRAFT 1.2 (24 December 2026)")
    preset7 = [(0.20, 0.150, 0.0), (0.15, 0.120, 90.0), (0.10, 0.180, 210.0)]
    w12 = 1200 * RPM
    U = d07_unbalance(preset7)
    mc = abs(U) / 0.160
    before = abs(U) * w12 ** 2
    left = abs(U + pz(mc * 0.160, 212.0)) * w12 ** 2
    smp = max(math.hypot(*f) for f in d07_force_samples(preset7 + [(mc, 0.160, 212.0)], w12))
    agree(q, "phasor, samples", 100 * left / before, 100 * smp / before, 100 * left / before)
    print("D07: preset, balance mass at 212 deg, 1200 rev/min")
    line("force left, share of the force with no balance mass %", sig(100 * left / before, 3))
    d, routes = WORST[q]
    print(f"  {q:<58s} {routes:<16s} {d:.1e}")


if __name__ == "__main__":
    addendum_12()
