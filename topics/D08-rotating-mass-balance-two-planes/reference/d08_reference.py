#!/usr/bin/env python3
"""D08 Rotating mass balance: two planes. Topic-local independent reference numbers.

Topic specification: topics/D08-rotating-mass-balance-two-planes/SSOT.md (revision 0.4, draft).
Chapter plan: chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md (draft 1.0), section 6.2.

Python 3.11 standard library only. This file imports, copies and calls nothing from the
application, from the chapter reference script, from the D07 reference script or from any other
script of the repository. It reads no file. It prints every fixture value and every answer of the
topic specification at full precision (Python's shortest round-trip form), finds each quantity by
two independent routes, and checks that the chapter output prints the same digits for every value
the topic specification cites from it.

Routes (named in each comparison):
  comp     components: m r cos(theta), m r sin(theta) and their products with the signed arm
           (z - z_ref), summed with math.fsum; corrections from the moment equation about z_ref
  cplx     complex numbers built with cmath.rect and summed with the built-in sum
  lever    every mass's m r shared between the two planes (or two bearings) by the lever rule,
           share in M = (z - z_L)/(z_M - z_L), share in L = (z_M - z)/(z_M - z_L); no moment sum
  refM     the same moment equation taken about plane M instead of plane L
  samples  the rotating pull of every mass rebuilt as a 3D force at its 3D point, at 720 rotor
           angles over one turn; bearing reactions from force balance and the 3D cross-product
           moment balance about bearing A; the largest size over the turn
  ratio    a force at a new speed from the force at a known speed and the square of the ratio

Conventions (topic SSOT 2.1): SI inside; the rotor frame of plan rules YC1 and YC2 (D07's
`rotor-ccw-v1` with the axial coordinate z along the shaft axis +z): angles theta measured on the
rotor from its reference mark, counter-clockwise seen from the +z end; plane L has the smaller z.
The bearing loads printed are the forces of the shaft on its bearings (equal and opposite to the
forces of the bearings on the shaft). Couple phasors are kg m^2 vectors along the direction of
each mass (plan rule YQ5), with the signed arm z - z_ref.

Run from this folder (Windows):  py -3.11 -B d08_reference.py > d08_reference_output.txt
Elsewhere:                        python3 -B d08_reference.py > d08_reference_output.txt
Output is plain ASCII with line-feed endings and is deterministic.
"""
import cmath
import itertools
import math
import random
import sys

try:
    sys.stdout.reconfigure(newline="\n")
except AttributeError:
    pass

RAD = math.pi / 180.0
RPMS = math.pi / 30.0          # rad/s per rev/min
ZERO = 1e-12                   # zero rule (D07 SSOT 2.3, consumed; D08 SSOT 2.3)
RT = 0.005                     # learner rtol (CY-14)
WIDTH = 62
DIFF = {}                      # quantity -> (routes, largest relative disagreement)
CHECKS = []                    # answer-rule checks: (label, behaved as intended)


# ----------------------------------------------------------------------------------------
# printing helpers
# ----------------------------------------------------------------------------------------

def full(x):
    return repr(float(x))


def s6(x):
    """Six significant figures as the chapter prints them (%g, -0 shown as 0)."""
    if x == 0 or abs(x) < 1e-300:
        return "0"
    t = f"{x:.6g}"
    return "0" if t in ("-0", "0") else t


def sf(x, n=3):
    """n significant figures in plain notation (no exponent for ordinary sizes)."""
    if x == 0:
        return "0"
    d = n - 1 - int(math.floor(math.log10(abs(x))))
    v = round(x, d)
    if d <= 0:
        return str(int(v))
    return f"{v:.{d}f}"


def out(label, value):
    print(f"  {label:<{WIDTH - 2}} {value}")


def head(title):
    print()
    print("-" * 78)
    print(title)
    print("-" * 78)


def note(key, routes, a, b, scale):
    """Record the disagreement |a - b| / scale between two routes for one quantity."""
    if isinstance(a, complex) or isinstance(b, complex):
        d = abs(complex(a) - complex(b))
    else:
        d = abs(a - b)
    rel = d / scale if scale > 0 else d
    old = DIFF.get(key)
    if old is None or rel > old[1]:
        DIFF[key] = (routes, rel)


def wrap_deg(a):
    a = math.fmod(a, 360.0)
    if a < 0:
        a += 360.0
    return 0.0 if a >= 360.0 else a


def ang_deg(x, y):
    return wrap_deg(math.degrees(math.atan2(y, x)))


def adiff(a, b):
    """Smallest difference of two angles in degrees."""
    d = abs(wrap_deg(a) - wrap_deg(b))
    return min(d, 360.0 - d)


# ----------------------------------------------------------------------------------------
# route comp: components with math.fsum
# masses are tuples (m kg, r m, theta deg, z m)
# ----------------------------------------------------------------------------------------

def comp_force(ms):
    x = math.fsum(m * r * math.cos(t * RAD) for m, r, t, z in ms)
    y = math.fsum(m * r * math.sin(t * RAD) for m, r, t, z in ms)
    return x, y


def comp_couple(ms, zref):
    x = math.fsum(m * r * (z - zref) * math.cos(t * RAD) for m, r, t, z in ms)
    y = math.fsum(m * r * (z - zref) * math.sin(t * RAD) for m, r, t, z in ms)
    return x, y


def comp_corrections(ms, zL, zM, zref):
    """Correction phasors (kg m) in L and M from the force sum and the moment sum about zref.
    Unknowns: C_L + C_M = -U ; C_L (zL - zref) + C_M (zM - zref) = -U_z(zref)."""
    gap = zM - zL
    if gap == 0:
        return None
    ux, uy = comp_force(ms)
    cx, cy = comp_couple(ms, zref)
    mx = (-cx + ux * (zL - zref)) / gap
    my = (-cy + uy * (zL - zref)) / gap
    return (-ux - mx, -uy - my), (mx, my)


def size(v):
    return math.hypot(v[0], v[1])


# ----------------------------------------------------------------------------------------
# route cplx: complex numbers
# ----------------------------------------------------------------------------------------

def cplx_force(ms):
    return sum((cmath.rect(m * r, t * RAD) for m, r, t, z in ms), 0j)


def cplx_couple(ms, zref):
    return sum((cmath.rect(m * r, t * RAD) * (z - zref) for m, r, t, z in ms), 0j)


# ----------------------------------------------------------------------------------------
# route lever: shares by the lever rule
# ----------------------------------------------------------------------------------------

def lever_corrections(ms, zL, zM):
    gap = zM - zL
    cl = 0j
    cm = 0j
    for m, r, t, z in ms:
        p = cmath.rect(m * r, t * RAD)
        cm -= p * (z - zL) / gap
        cl -= p * (zM - z) / gap
    return cl, cm


def lever_bearings(ms, zA, zB, w):
    """Force of the shaft on bearings A and B (complex, N, on the rotor at phi = 0)."""
    gap = zB - zA
    fa = 0j
    fb = 0j
    for m, r, t, z in ms:
        p = cmath.rect(m * r * w * w, t * RAD)
        fb += p * (z - zA) / gap
        fa += p * (zB - z) / gap
    return fa, fb


# ----------------------------------------------------------------------------------------
# route samples: 3D forces and cross products over a turn
# ----------------------------------------------------------------------------------------

def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def samples_bearings(ms, zA, zB, w, n=720):
    """Largest force of the shaft on each bearing over a turn, and the vectors at phi = 0.
    The bearing reactions R_A, R_B (radial) satisfy sum F + R_A + R_B = 0 and
    sum (p - pA) x F + (pB - pA) x R_B = 0."""
    gap = zB - zA
    big_a = big_b = 0.0
    first = None
    for k in range(n):
        ph = 2.0 * math.pi * k / n
        fx = fy = 0.0
        mx = my = 0.0
        for m, r, t, z in ms:
            a = t * RAD + ph
            f = (m * r * w * w * math.cos(a), m * r * w * w * math.sin(a), 0.0)
            p = (r * math.cos(a), r * math.sin(a), z - zA)
            c = cross(p, f)
            fx += f[0]
            fy += f[1]
            mx += c[0]
            my += c[1]
        # (0, 0, gap) x (Rx, Ry, 0) = (-gap Ry, gap Rx, 0) must cancel (mx, my)
        rby = mx / gap
        rbx = -my / gap
        rax = -fx - rbx
        ray = -fy - rby
        la = math.hypot(rax, ray)
        lb = math.hypot(rbx, rby)
        big_a = max(big_a, la)
        big_b = max(big_b, lb)
        if k == 0:
            first = (complex(-rax, -ray), complex(-rbx, -rby))
    return big_a, big_b, first


def samples_couple(ms, w, n=720):
    """Largest size of the total moment of the rotating pulls about the origin over a turn,
    and the largest size of their total force."""
    big_m = big_f = 0.0
    for k in range(n):
        ph = 2.0 * math.pi * k / n
        fx = fy = mx = my = 0.0
        for m, r, t, z in ms:
            a = t * RAD + ph
            f = (m * r * w * w * math.cos(a), m * r * w * w * math.sin(a), 0.0)
            c = cross((r * math.cos(a), r * math.sin(a), z), f)
            fx += f[0]
            fy += f[1]
            mx += c[0]
            my += c[1]
        big_m = max(big_m, math.hypot(mx, my))
        big_f = max(big_f, math.hypot(fx, fy))
    return big_m, big_f


# ----------------------------------------------------------------------------------------
# a full case report
# ----------------------------------------------------------------------------------------

def scale_s(ms):
    return math.fsum(m * r for m, r, t, z in ms)


def scale_sz(ms, zref):
    return math.fsum(m * r * abs(z - zref) for m, r, t, z in ms)


def scale_sc(ms, zL, zM):
    gap = zM - zL
    return math.fsum(m * r * (abs(z - zL) + abs(zM - z)) / gap for m, r, t, z in ms)


def state_of(ms, zL, zM, zref):
    s = scale_s(ms)
    u = size(comp_force(ms))
    c = size(comp_couple(ms, zref))
    f0 = u <= ZERO * s
    c0 = c <= ZERO * (scale_sz(ms, zref) + s * (zM - zL))
    if f0 and c0:
        return "fully balanced (at rest and running)"
    if f0:
        return "balanced at rest only"
    return "unbalanced (rolls on knife edges)"


def case(name, ms, zL, zM, rL, rM, bearings=None, rpm=None, zref=None, quiet=False):
    """Print one case; return a dict of full-precision results."""
    if zref is None:
        zref = zL
    key = name.split()[0].rstrip(":")
    res = {}
    s = scale_s(ms)
    ux, uy = comp_force(ms)
    uc = cplx_force(ms)
    note(f"{key} force phasor", "comp, cplx", complex(ux, uy), uc, s)
    cx, cy = comp_couple(ms, zref)
    cc = cplx_couple(ms, zref)
    sz = scale_sz(ms, zref) + s * (zM - zL)
    note(f"{key} couple phasor", "comp, cplx", complex(cx, cy), cc, sz)
    (lx, ly), (mx, my) = comp_corrections(ms, zL, zM, zref)
    cl, cm = lever_corrections(ms, zL, zM)
    sc = scale_sc(ms, zL, zM)
    note(f"{key} correction in L", "comp, lever", complex(lx, ly), cl, sc)
    note(f"{key} correction in M", "comp, lever", complex(mx, my), cm, sc)
    (l2x, l2y), (m2x, m2y) = comp_corrections(ms, zL, zM, zM)
    note(f"{key} corrections, reference plane", "refL, refM",
         abs(complex(lx - l2x, ly - l2y)) + abs(complex(mx - m2x, my - m2y)), 0.0, sc)
    U = size((ux, uy))
    Uz = size((cx, cy))
    CL = size((lx, ly))
    CM = size((mx, my))
    res.update(ux=ux, uy=uy, U=U, cx=cx, cy=cy, Uz=Uz, lx=lx, ly=ly, mx=mx, my=my, CL=CL, CM=CM, S=s)
    res["Uang"] = ang_deg(ux, uy)
    res["Uzang"] = ang_deg(cx, cy)
    res["Lang"] = ang_deg(lx, ly)
    res["Mang"] = ang_deg(mx, my)
    res["mL"] = CL / rL
    res["mM"] = CM / rM
    res["state"] = state_of(ms, zL, zM, zref)
    if not quiet:
        print(name)
        for k, (m, r, t, z) in enumerate(ms, 1):
            arm = z - zref
            out(f"mass {k}: {sf(m, 4)} kg at {sf(r * 1000, 4)} mm, {sf(t, 4)} deg, z {sf(z * 1000, 4) if z else '0'} mm",
                f"m r {s6(m * r * 1000)} kg mm; arm {s6(arm * 1000)} mm; m r z {s6(m * r * arm * 1e6)} kg mm^2")
        out("force phasor U x, y (kg m, full)", f"{full(ux)}, {full(uy)}")
        zero_f = U <= ZERO * s
        out("|U| (kg m, full); S = sum m r (kg m); zero rule", f"{full(U)}; {full(s)}; {'balanced' if zero_f else 'not zero'}")
        out("|U| kg mm, angle deg (6 s.f.)", "0 (angle not defined)" if zero_f else f"{s6(U * 1000)} at {s6(res['Uang'])}")
        if not zero_f:
            out("angle of U (deg, full)", full(res["Uang"]))
        out(f"couple phasor about z = {s6(zref * 1000)} mm, x, y (kg m^2, full)", f"{full(cx)}, {full(cy)}")
        zero_c = Uz <= ZERO * sz
        out("|U_z| (kg m^2, full); kg mm^2 at deg (6 s.f.)",
            f"{full(Uz)}; " + ("0 (angle not defined)" if zero_c else f"{s6(Uz * 1e6)} at {s6(res['Uzang'])}"))
        if not zero_c:
            out("angle of U_z (deg, full)", full(res["Uzang"]))
        out(f"plane L (z = {s6(zL * 1000)} mm): C_L x, y (kg m, full)", f"{full(lx)}, {full(ly)}")
        out("  C_L kg mm at deg (6 s.f.); angle full", "0 (angle not defined; zero rule on S_c)" if CL <= ZERO * sc
            else f"{s6(CL * 1000)} at {s6(res['Lang'])}; {full(res['Lang'])}")
        out(f"  mass at {s6(rL * 1000)} mm, kg (full; 6 s.f.)", f"{full(res['mL'])}; {s6(res['mL'])}")
        out(f"plane M (z = {s6(zM * 1000)} mm): C_M x, y (kg m, full)", f"{full(mx)}, {full(my)}")
        out("  C_M kg mm at deg (6 s.f.); angle full", "0 (angle not defined; zero rule on S_c)" if CM <= ZERO * sc
            else f"{s6(CM * 1000)} at {s6(res['Mang'])}; {full(res['Mang'])}")
        out(f"  mass at {s6(rM * 1000)} mm, kg (full; 6 s.f.)", f"{full(res['mM'])}; {s6(res['mM'])}")
        out("state of the shaft", res["state"])
    corr = list(ms) + [(res["mL"], rL, res["Lang"], zL), (res["mM"], rM, res["Mang"], zM)]
    rs = size(comp_force(corr))
    rz = size(comp_couple(corr, zref))
    if not quiet:
        out("after both corrections: |U| kg m; |U_z| kg m^2", f"{rs:.2e}; {rz:.2e}")
    if bearings is not None and rpm is not None:
        zA, zB = bearings
        w = rpm * RPMS
        fa, fb = lever_bearings(ms, zA, zB, w)
        ba, bb, first = samples_bearings(ms, zA, zB, w)
        scaleF = w * w * s
        note(f"{key} bearing load A", "lever, samples", abs(fa), ba, scaleF)
        note(f"{key} bearing load B", "lever, samples", abs(fb), bb, scaleF)
        note(f"{key} bearing directions at phi = 0", "lever, samples", abs(fa - first[0]) + abs(fb - first[1]), 0.0, scaleF)
        aa, ab, _ = samples_bearings(corr, zA, zB, w)
        note(f"{key} bearing loads after correction", "lever, samples", 0.0, max(aa, ab), scaleF)
        res.update(w=w, FA=abs(fa), FB=abs(fb), FAang=ang_deg(fa.real, fa.imag), FBang=ang_deg(fb.real, fb.imag))
        if not quiet:
            out(f"speed {s6(rpm)} rev/min = omega rad/s (full)", full(w))
            out(f"bearing A (z = {s6(zA * 1000)} mm): load N (full; 6 s.f.); angle deg",
                f"{full(abs(fa))}; {s6(abs(fa))}; {s6(res['FAang'])}")
            out(f"bearing B (z = {s6(zB * 1000)} mm): load N (full; 6 s.f.); angle deg",
                f"{full(abs(fb))}; {s6(abs(fb))}; {s6(res['FBang'])}")
            out("largest bearing load after both corrections N (samples)", f"{max(aa, ab):.1e}")
        if U <= ZERO * s:
            mc, fc = samples_couple(ms, w)
            note(f"{key} shaking couple", "comp, samples", w * w * Uz, mc, w * w * sz)
            res["M"] = w * w * Uz
            if not quiet:
                out("shaking couple omega^2 |U_z| N m (full; 6 s.f.)", f"{full(res['M'])}; {s6(res['M'])}")
    if not quiet:
        print()
    return res


# ----------------------------------------------------------------------------------------
# graphical construction: two stages (couple polygon, then force polygon)
# ----------------------------------------------------------------------------------------

ANG_TOL = 1.0          # deg, arrow direction (SSOT 3.7)
LEN_REL = 0.01         # arrow length 1 percent
LEN_ABS = 0.5          # or 0.5 drawing units, whichever is larger
READ_REL = 0.01        # reading of the closing side
READ_ABS = 0.5
READ_ANG = 1.0


def arrows_couple(ms, zref, s_c):
    """Couple-polygon arrows in drawing units: length m r |arm| / s_c, direction theta, or
    theta + 180 deg for a negative arm. A mass in the reference plane draws no arrow."""
    a = []
    for m, r, t, z in ms:
        arm = z - zref
        if arm == 0:
            continue
        a.append((m * r * abs(arm) / s_c, t if arm > 0 else wrap_deg(t + 180.0)))
    return a


def arrows_force(ms, s_f):
    return [(m * r / s_f, t) for m, r, t, z in ms]


def heads(arrows):
    x = y = 0.0
    hs = []
    for L, t in arrows:
        x += L * math.cos(t * RAD)
        y += L * math.sin(t * RAD)
        hs.append((0.0 if abs(x) < 1e-9 else x, 0.0 if abs(y) < 1e-9 else y))
    return hs


def drawn(arrows, signs):
    """Last head of a drawing whose arrows are each perturbed to a corner of the tolerance box."""
    x = y = 0.0
    for (L, t), (sl, st) in zip(arrows, signs):
        dl = max(LEN_REL * L, LEN_ABS)
        L2 = L + sl * dl
        t2 = t + st * ANG_TOL
        x += L2 * math.cos(t2 * RAD)
        y += L2 * math.sin(t2 * RAD)
    return x, y


def read(px, py, sl, st):
    """The closing side from the last head back to O, read with an error at a corner."""
    L = math.hypot(px, py)
    t = ang_deg(-px, -py)
    dl = max(READ_REL * L, READ_ABS)
    L2 = L + sl * dl
    t2 = t + st * READ_ANG
    return L2 * math.cos(t2 * RAD), L2 * math.sin(t2 * RAD)


def graphical(name, ms, zL, zM, s_f, s_c, with_correction=True):
    """Worst error of the learner's correction readings (kg m) when every arrow is drawn within
    the geometry marking and each closing side is read within the reading limits.
    Stage 1: couple polygon about L; its closing side read and divided by the plane gap is C_M.
    Stage 2: force polygon of the masses plus the learner's C_M arrow; its closing side is C_L.
    s_f in kg m per drawing unit, s_c in kg m^2 per drawing unit."""
    gap = zM - zL
    (lx, ly), (mx, my) = comp_corrections(ms, zL, zM, zL)
    cx, cy = comp_couple(ms, zL)
    ux, uy = comp_force(ms)
    ac = arrows_couple(ms, zL, s_c)
    af = arrows_force(ms, s_f)
    hc = heads(ac)
    hf = heads(af)
    S = scale_s(ms)
    Sz = scale_sz(ms, zL)
    Uz = math.hypot(cx, cy)
    CM = math.hypot(mx, my)
    CL = math.hypot(lx, ly)
    U = math.hypot(ux, uy)
    tau_c = 0.025 * (Sz + Uz)                       # on the couple reading, kg m^2
    if with_correction:
        tau_M = tau_c / gap                         # on C_M, kg m
        tau_L = 0.025 * (S + CM + CL) + tau_M       # on C_L, kg m
    else:
        tau_f = 0.025 * (S + U)                     # on the force closing side
    print(f"{name}: printed scales force 10 units = {sf(10 * s_f * 1000, 3)} kg mm; "
          f"couple 10 units = {sf(10 * s_c * 1e6, 3)} kg mm^2")
    out("couple arrows: lengths (units), directions (deg)",
        "; ".join(f"{sf(L, 4)} at {sf(t, 4)}" for L, t in ac))
    out("couple heads (units)", "; ".join(f"({sf(x, 4)}, {sf(y, 4)})" for x, y in hc))
    xs = [0.0] + [h[0] for h in hc]
    ys = [0.0] + [h[1] for h in hc]
    out("couple extent x, y (units)", f"{sf(min(xs), 4)} .. {sf(max(xs), 4)}, {sf(min(ys), 4)} .. {sf(max(ys), 4)}")
    out("couple closing side (units): to O from the last head", f"{sf(math.hypot(*hc[-1]), 6)} at {sf(ang_deg(-hc[-1][0], -hc[-1][1]), 6)} deg")
    if with_correction:
        af2 = af + [(CM / s_f, ang_deg(mx, my))]
    else:
        af2 = af
    hf2 = heads(af2)
    out("force arrows: lengths (units), directions (deg)",
        "; ".join(f"{sf(L, 4)} at {sf(t, 4)}" for L, t in af2))
    out("force heads (units)", "; ".join(f"({sf(x, 4)}, {sf(y, 4)})" for x, y in hf2))
    xs = [0.0] + [h[0] for h in hf2]
    ys = [0.0] + [h[1] for h in hf2]
    out("force extent x, y (units)", f"{sf(min(xs), 4)} .. {sf(max(xs), 4)}, {sf(min(ys), 4)} .. {sf(max(ys), 4)}")
    last = hf2[-1]
    out("force closing side (units): to O from the last head",
        f"{sf(math.hypot(*last), 6)}" + ("" if math.hypot(*last) < 1e-9 else f" at {sf(ang_deg(-last[0], -last[1]), 6)} deg"))
    n_c = len(ac)
    worst_c = 0.0
    worst_M = 0.0
    worst_L = 0.0
    corners = list(itertools.product((-1, 1), repeat=2))
    # exact closing sides (to O): C_M gap = -U_z ; C_L = -(U + C_M)
    for sc in itertools.product(corners, repeat=n_c):
        px, py = drawn(ac, sc)
        for rs in corners:
            qx, qy = read(px, py, *rs)            # learner's couple closing side, units
            ex = qx * s_c - (-cx)
            ey = qy * s_c - (-cy)
            worst_c = max(worst_c, math.hypot(ex, ey))
            if not with_correction:
                continue
            mlx, mly = qx * s_c / gap, qy * s_c / gap   # learner's C_M, kg m
            worst_M = max(worst_M, math.hypot(mlx - mx, mly - my))
            af_l = af + [(math.hypot(mlx, mly) / s_f, ang_deg(mlx, mly))]
            for sf2 in itertools.product(corners, repeat=len(af_l)):
                fx, fy = drawn(af_l, sf2)
                for rs2 in corners:
                    gx, gy = read(fx, fy, *rs2)
                    worst_L = max(worst_L, math.hypot(gx * s_f - lx, gy * s_f - ly))
    rng = random.Random(8)
    for _ in range(20000):
        sc = [(rng.uniform(-1, 1), rng.uniform(-1, 1)) for _ in ac]
        px, py = drawn(ac, sc)
        qx, qy = read(px, py, rng.uniform(-1, 1), rng.uniform(-1, 1))
        worst_c = max(worst_c, math.hypot(qx * s_c + cx, qy * s_c + cy))
        if not with_correction:
            continue
        mlx, mly = qx * s_c / gap, qy * s_c / gap
        worst_M = max(worst_M, math.hypot(mlx - mx, mly - my))
        af_l = af + [(math.hypot(mlx, mly) / s_f, ang_deg(mlx, mly))]
        sf2 = [(rng.uniform(-1, 1), rng.uniform(-1, 1)) for _ in af_l]
        fx, fy = drawn(af_l, sf2)
        gx, gy = read(fx, fy, rng.uniform(-1, 1), rng.uniform(-1, 1))
        worst_L = max(worst_L, math.hypot(gx * s_f - lx, gy * s_f - ly))
    out("couple reading: worst error kg mm^2; tau_c = 0.025 (S_z + |U_z|)",
        f"{sf(worst_c * 1e6, 6)}; {sf(tau_c * 1e6, 6)}; {'within' if worst_c <= tau_c else 'OUTSIDE'}")
    res = {"worst_c": worst_c, "tau_c": tau_c}
    if with_correction:
        out("C_M: worst error kg mm; tau_M = tau_c / gap",
            f"{sf(worst_M * 1000, 6)}; {sf(tau_M * 1000, 6)}; {'within' if worst_M <= tau_M else 'OUTSIDE'}")
        out("C_L: worst error kg mm; tau_L = 0.025 (S + |C_M| + |C_L|) + tau_M",
            f"{sf(worst_L * 1000, 6)}; {sf(tau_L * 1000, 6)}; {'within' if worst_L <= tau_L else 'OUTSIDE'}")
        out("bands: tau_M, tau_L as percent of |C_M|, |C_L|; as angle (deg)",
            f"{sf(100 * tau_M / CM, 3)}, {sf(100 * tau_L / CL, 3)}; "
            f"{sf(math.degrees(tau_M / CM), 3)}, {sf(math.degrees(tau_L / CL), 3)}")
        res.update(worst_M=worst_M, tau_M=tau_M, worst_L=worst_L, tau_L=tau_L)
    else:
        out("force closing side: tau_f = 0.025 (S + |U|), kg mm", f"{sf(tau_f * 1000, 6)}")
        out("band: tau_c as percent of |U_z|; as angle (deg)",
            f"{sf(100 * tau_c / Uz, 3)}; {sf(math.degrees(tau_c / Uz), 3)}")
        res.update(tau_f=tau_f)
    print()
    return res


# ----------------------------------------------------------------------------------------
# answer rule (SSOT 3.6)
# ----------------------------------------------------------------------------------------

def accept(ans, exp, atol):
    return abs(ans - exp) <= atol + RT * abs(exp)


def accept_ang(ans, exp, atol=0.5):
    return adiff(ans, exp) <= atol


def check(label, ok_wanted, ok):
    CHECKS.append((label, ok == ok_wanted))
    out(label, ("accepted" if ok else "rejected") + ("" if ok == ok_wanted else "   <-- NOT AS INTENDED"))


# ========================================================================================
print("D08 ROTATING MASS BALANCE: TWO PLANES - topic-local reference (d08_reference.py)")
print("Topic SSOT revision 0.4 (draft). Values in SI unless a unit is printed.")
print("Python", sys.version.split()[0])

head("1. PRESET OF THE EXPERIMENT (fixtures D08-F1 to D08-F9)")
PRESET = [(1.2, 0.100, 0.0, 0.200), (1.0, 0.120, 120.0, 0.400), (0.8, 0.150, 250.0, 0.600)]
P_ZL, P_ZM, P_RC, P_BRG, P_RPM = 0.100, 0.700, 0.125, (0.0, 0.800), 900.0
p = case("Preset: bearings 0 and 800 mm, planes L 100 and M 700 mm, radius 125 mm, 900 rev/min",
         PRESET, P_ZL, P_ZM, P_RC, P_RC, P_BRG, P_RPM)
W900 = P_RPM * RPMS
print("Preset: reference-plane invariance (corrections with moments about other planes)")
for zr in (0.0, P_ZM, 0.4, -0.35, 1.5):
    (lx, ly), (mx, my) = comp_corrections(PRESET, P_ZL, P_ZM, zr)
    d = math.hypot(lx - p["lx"], ly - p["ly"]) + math.hypot(mx - p["mx"], my - p["my"])
    cx, cy = comp_couple(PRESET, zr)
    note("D08 corrections, any reference plane", "refL, refz", d, 0.0, scale_sc(PRESET, P_ZL, P_ZM))
    out(f"about z = {s6(zr * 1000)} mm: |U_z| kg mm^2; change of C_L + C_M kg m",
        f"{s6(math.hypot(cx, cy) * 1e6)}; {d:.1e}")
    # U_z(zr) = U_z(zL) - U (zr - zL)
    pr = complex(p["cx"], p["cy"]) - complex(p["ux"], p["uy"]) * (zr - P_ZL)
    note("D08 couple phasor moved to another plane", "comp, shift rule", complex(cx, cy), pr,
         scale_sz(PRESET, zr) + p["S"] * (P_ZM - P_ZL))
print()
print("Preset: shifting every z (masses, planes, bearings) by +0.25 m")
sh = [(m, r, t, z + 0.25) for m, r, t, z in PRESET]
q = case("shifted", sh, P_ZL + 0.25, P_ZM + 0.25, P_RC, P_RC, (0.25, 1.05), P_RPM, quiet=True)
out("change of C_L, C_M (kg m); of the bearing loads (N)",
    f"{math.hypot(q['lx'] - p['lx'], q['ly'] - p['ly']) + math.hypot(q['mx'] - p['mx'], q['my'] - p['my']):.1e}; "
    f"{abs(q['FA'] - p['FA']) + abs(q['FB'] - p['FB']):.1e}")
note("D08 shift of every z", "comp, comp", q["CL"] + q["CM"], p["CL"] + p["CM"], p["CL"] + p["CM"])
print()
print("Preset: speeds 450, 900 and 1800 rev/min (bearing loads with omega^2)")
for rpm in (450.0, 1800.0):
    w = rpm * RPMS
    fa, fb = lever_bearings(PRESET, 0.0, 0.8, w)
    out(f"{s6(rpm)} rev/min: loads A, B N (full)", f"{full(abs(fa))}, {full(abs(fb))}")
    note("D08 bearing loads at a new speed", "lever, ratio", abs(fa), p["FA"] * (rpm / P_RPM) ** 2, p["FA"])
out("ratio of the loads 1800 to 900 rev/min", full(abs(lever_bearings(PRESET, 0.0, 0.8, 1800 * RPMS)[0]) / p["FA"]))
print()

print("Activity A001: two equal masses opposite, z = 200 and 600 mm (balanced at rest only)")
PAIR = [(1.0, 0.100, 0.0, 0.200), (1.0, 0.100, 180.0, 0.600)]
a1 = case("A001 pair", PAIR, P_ZL, P_ZM, P_RC, P_RC, P_BRG, P_RPM)
out("A001 force phasor size kg m (rounding only)", f"{a1['U']:.1e}")
out("A001 couple size kg mm^2, about L and about the shaft end z = 0",
    f"{s6(a1['Uz'] * 1e6)}; {s6(size(comp_couple(PAIR, 0.0)) * 1e6)}")
out("A001 bearing loads: equal; directions differ by (deg)", f"{s6(adiff(a1['FAang'], a1['FBang']))}")
print()

print("Activity A002: the preset corrected in plane L only, by the one-plane rule of D07")
one_m = p["U"] / P_RC
one_t = wrap_deg(p["Uang"] + 180.0)
ONE = PRESET + [(one_m, P_RC, one_t, P_ZL)]
out("one-plane mass in L kg (full); angle deg (full)", f"{full(one_m)}; {full(one_t)}")
a2 = case("A002 preset plus the one-plane correction in L", ONE, P_ZL, P_ZM, P_RC, P_RC, P_BRG, P_RPM)
out("A002 couple left kg mm^2 (equal to the preset couple about L)", f"{s6(a2['Uz'] * 1e6)}; preset {s6(p['Uz'] * 1e6)}")
print()

print("Activity A003: the exact balance masses placed at whole degrees (handle steps 1 deg)")
SF_P = 0.002          # force polygon of the preset: 10 units = 20 kg mm  -> 0.002 kg m per unit
SC_P = 0.001          # couple polygon: 10 units = 10 000 kg mm^2 -> 0.001 kg m^2 per unit
gapP = P_ZM - P_ZL
out("exact angles: L deg; M deg", f"{full(p['Lang'])}; {full(p['Mang'])}")
print("  couple polygon (plane M placed; closed marker below 0.5 units = 500 kg mm^2)")
for tM in (0.0, 40.0, 42.0, 43.0, 44.0, 45.0, 46.0, 50.0):
    v = complex(p["cx"], p["cy"]) + cmath.rect(p["CM"] * gapP, tM * RAD)
    out(f"  M at {s6(tM)} deg: couple left kg mm^2; units; closed",
        f"{sf(abs(v) * 1e6, 4)}; {sf(abs(v) / SC_P, 3)}; {'yes' if abs(v) / SC_P < 0.5 else 'no'}")
print("  force polygon (both placed, M at 44 deg; closed marker below 0.5 units = 1 kg mm)")
for tL in (205.0, 206.0, 207.0, 208.0, 209.0, 210.0):
    full_set = PRESET + [(p["mL"], P_RC, tL, P_ZL), (p["mM"], P_RC, 44.0, P_ZM)]
    ux, uy = comp_force(full_set)
    fa, fb = lever_bearings(full_set, 0.0, 0.8, W900)
    out(f"  L at {s6(tL)} deg: force left kg mm; units; closed; loads A, B N",
        f"{sf(size((ux, uy)) * 1000, 3)}; {sf(size((ux, uy)) / SF_P, 3)}; {'yes' if size((ux, uy)) / SF_P < 0.5 else 'no'}; "
        f"{sf(abs(fa), 3)}, {sf(abs(fb), 3)}")
for tL, tM in ((208.0, 44.0), (208.0, 43.0), (207.0, 44.0), (210.0, 45.0), (205.0, 45.0)):
    full_set = PRESET + [(p["mL"], P_RC, tL, P_ZL), (p["mM"], P_RC, tM, P_ZM)]
    fa, fb = lever_bearings(full_set, 0.0, 0.8, W900)
    ba, bb, _ = samples_bearings(full_set, 0.0, 0.8, W900)
    note("D08 A003 residual bearing loads", "lever, samples", abs(fa) + abs(fb), ba + bb, p["FA"])
    out(f"  L at {s6(tL)}, M at {s6(tM)} deg: loads A, B N (full)", f"{full(abs(fa))}, {full(abs(fb))}")
ex_set = PRESET + [(p["mL"], P_RC, p["Lang"], P_ZL), (p["mM"], P_RC, p["Mang"], P_ZM)]
fa, fb = lever_bearings(ex_set, 0.0, 0.8, W900)
out("  exact angles: loads A, B N", f"{abs(fa):.1e}, {abs(fb):.1e}")
out("  M only, exact angle (L at 0 deg): loads A, B N (full)",
    ", ".join(full(abs(v)) for v in lever_bearings(PRESET + [(p["mL"], P_RC, 0.0, P_ZL), (p["mM"], P_RC, p["Mang"], P_ZM)], 0.0, 0.8, W900)))
out("  start (both at 0 deg): loads A, B N (full)",
    ", ".join(full(abs(v)) for v in lever_bearings(PRESET + [(p["mL"], P_RC, 0.0, P_ZL), (p["mM"], P_RC, 0.0, P_ZM)], 0.0, 0.8, W900)))
print()

print("Experiment diagrams of the preset (drawn by the model; fixed scales)")
ac = arrows_couple(PRESET, P_ZL, SC_P)
out("couple polygon 10 units = 10 000 kg mm^2: arrows", "; ".join(f"{sf(L, 4)} at {sf(t, 4)}" for L, t in ac))
out("  heads (units)", "; ".join(f"({sf(x, 4)}, {sf(y, 4)})" for x, y in heads(ac)))
out("  closing side C_M times gap (units)", sf(p["CM"] * gapP / SC_P, 4))
af = arrows_force(PRESET, SF_P) + [(p["CM"] / SF_P, p["Mang"])]
out("force polygon 10 units = 20 kg mm: arrows with C_M", "; ".join(f"{sf(L, 4)} at {sf(t, 4)}" for L, t in af))
out("  heads (units)", "; ".join(f"({sf(x, 4)}, {sf(y, 4)})" for x, y in heads(af)))
out("  closing side C_L (units)", sf(p["CL"] / SF_P, 4))
ap = arrows_force(PAIR, SF_P)
out("A001 force polygon: arrows; closing (units)", "; ".join(f"{sf(L, 4)} at {sf(t, 4)}" for L, t in ap) + f"; {heads(ap)[-1][0]:.1e}")
acp = arrows_couple(PAIR, P_ZL, SC_P)
out("A001 couple polygon: arrows; closing (units)", "; ".join(f"{sf(L, 4)} at {sf(t, 4)}" for L, t in acp) + f"; {sf(math.hypot(*heads(acp)[-1]), 4)}")

head("2. STARTER HAND-CHECK (fixture D08-F0)")
F0 = [(1.0, 0.1, 0.0, 0.5)]
f0 = case("Starter: U = 0.1 kg m at z = 0.5 m, angle 0; planes 0 and 1 m; radius 1 m (C read as m r)",
          F0, 0.0, 1.0, 1.0, 1.0)
out("starter stated: -0.05 kg m in each plane; recomputed C_L, C_M x (kg m)", f"{full(f0['lx'])}, {full(f0['mx'])}")
out("imaginary parts", f"{f0['ly']:.1e}, {f0['my']:.1e}")

head("3. BOUNDARY, DEGENERATE AND PROPERTY CASES (fixtures D08-F10 to D08-F19)")
# F10 coincident correction planes
out("F10 planes L = M = 400 mm: determinant (z_M - z_L)", f"{0.4 - 0.4} -> singular (no pair exists)")
out("F10 comp route returns", "no solution" if comp_corrections(PRESET, 0.4, 0.4, 0.4) is None else "a value")
# F11 near-coincident planes centred on 400 mm, preset
print("  F11 preset, planes centred at 400 mm, gap shrinking; radius 125 mm")
for gap in (0.6, 0.1, 0.01, 0.001, 0.0001):
    r = case("near", PRESET, 0.4 - gap / 2, 0.4 + gap / 2, P_RC, P_RC, quiet=True)
    out(f"  gap {s6(gap * 1000)} mm: masses L, M kg (full)", f"{full(r['mL'])}, {full(r['mM'])}"
        + ("  (above 100 kg: infeasible)" if max(r["mL"], r["mM"]) > 100 else ""))
# F12 zero couple arm: every mass in plane L
ARM0 = [(0.5, 0.1, 30.0, 0.1), (0.4, 0.15, 160.0, 0.1)]
r12 = case("F12 every mass in plane L (zero couple arm); planes 100 and 700 mm, 100 mm", ARM0, 0.1, 0.7, 0.1, 0.1)
out("F12 C_M kg m (zero rule on S_c)", f"{r12['CM']:.1e}; {'zero' if r12['CM'] <= ZERO * scale_sc(ARM0, 0.1, 0.7) else 'not zero'}")
# F13 a single mass in plane M: all in M
r13 = case("F13 one mass in plane M: no correction needed in L", [(0.5, 0.1, 30.0, 0.7)], 0.1, 0.7, 0.1, 0.1)
# F14 fully balanced
FULL = [(0.4, 0.150, 60.0, 0.200), (0.6, 0.100, 240.0, 0.200)]
r14 = case("F14 already balanced: equal m r opposite in one plane", FULL, 0.0, 0.6, 0.1, 0.1, (0.0, 0.6), 1500.0)
# F15 three equal arrows in three planes: balanced at rest only (P2-like) handled in P008
# F16 bearings coincide
out("F15 bearings A = B = 300 mm", "gap 0 -> bearing loads singular; corrections still found")
# F17 order independence
worst = 0.0
for perm in itertools.permutations(PRESET):
    pr = case("perm", list(perm), P_ZL, P_ZM, P_RC, P_RC, quiet=True)
    worst = max(worst, math.hypot(pr["lx"] - p["lx"], pr["ly"] - p["ly"]) + math.hypot(pr["mx"] - p["mx"], pr["my"] - p["my"]))
note("D08 order of the masses", "comp, comp", worst, 0.0, scale_sc(PRESET, P_ZL, P_ZM))
out("F16 six orders of the preset: largest change of C_L + C_M (kg m)", f"{worst:.1e}")
# F18 at rest
out("F17 preset at omega = 0: bearing loads N", ", ".join(full(abs(v)) for v in lever_bearings(PRESET, 0.0, 0.8, 0.0)))
# F19 corrections independent of speed; F20 upper domain
BIG = PRESET + [(100.0, 2.0, 359.9, 3.0)]
r20 = case("F18 upper domain: preset plus 100 kg at 2 m, 359.9 deg, z 3 m", BIG, -3.0, 3.0, 2.0, 2.0, quiet=True)
out("F18 masses L, M kg (full)", f"{full(r20['mL'])}, {full(r20['mM'])}")
# F21 a mass outside the planes contributes with a negative share
out("F19 lever shares of a mass at z = -100 mm, planes 0 and 500 mm: L, M", f"{full((0.5 - (-0.1)) / 0.5)}, {full((-0.1 - 0.0) / 0.5)}")

head("4. SOLVED PROBLEMS (fixtures D08-F24 to D08-F31)")
P001 = [(2.0, 0.120, 0.0, 0.150), (1.5, 0.100, 90.0, 0.300), (1.8, 0.080, 200.0, 0.450), (1.0, 0.140, 300.0, 0.600)]
r1 = case("P001 (plan D08-W1), worked, analytical: planes and bearings 0 and 750 mm, 150 mm, 600 rev/min",
          P001, 0.0, 0.75, 0.15, 0.15, (0.0, 0.75), 600.0)
P002 = [(1.0, 0.120, 30.0, 0.150), (1.5, 0.100, 150.0, 0.300), (1.2, 0.090, 260.0, 0.450)]
r2 = case("P002 (new), worked, graphical: planes 0 and 600 mm, radius 100 mm", P002, 0.0, 0.6, 0.1, 0.1)
g2 = graphical("P002 construction", P002, 0.0, 0.6, 0.002, 0.001)
P003 = [(1.0, 0.100, 0.0, -0.100), (1.5, 0.120, 150.0, 0.250)]
r3 = case("P003 (plan D08-W2), worked: overhung mass; planes and bearings 0 and 500 mm, 100 mm, 1000 rev/min",
          P003, 0.0, 0.5, 0.1, 0.1, (0.0, 0.5), 1000.0)
P004 = [(0.6, 0.125, 40.0, 0.100), (0.5, 0.150, 220.0, 0.400)]
r4 = case("P004 (new), worked: balanced at rest only; planes and bearings 0 and 500 mm, 100 mm, 1500 rev/min",
          P004, 0.0, 0.5, 0.1, 0.1, (0.0, 0.5), 1500.0)
P005 = [(0.9, 0.150, 45.0, 0.100), (1.2, 0.110, 160.0, 0.350), (0.7, 0.130, 280.0, 0.500)]
r5 = case("P005 (plan D08-P1), practice, analytical: planes and bearings 0 and 600 mm, 120 mm, 750 rev/min",
          P005, 0.0, 0.6, 0.12, 0.12, (0.0, 0.6), 750.0)
P006 = [(0.8, 0.150, 70.0, 0.100), (1.1, 0.100, 190.0, 0.350), (0.9, 0.120, 310.0, 0.550)]
r6 = case("P006 (new), practice, graphical: planes 0 and 700 mm, radius 120 mm", P006, 0.0, 0.7, 0.12, 0.12)
g6 = graphical("P006 construction", P006, 0.0, 0.7, 0.002, 0.001)
P007 = [(1.2, 0.100, 20.0, 0.150), (0.8, 0.150, 110.0, 0.400), (0.6, 0.120, 240.0, 0.700)]
r7 = case("P007 (new), practice: moments about plane M; planes 50 and 550 mm, 100 mm", P007, 0.05, 0.55, 0.1, 0.1, zref=0.55)
r7L = case("P007 the same with moments about plane L", P007, 0.05, 0.55, 0.1, 0.1, quiet=True)
out("P007 change of the corrections between the two reference planes (kg m)",
    f"{math.hypot(r7['lx'] - r7L['lx'], r7['ly'] - r7L['ly']) + math.hypot(r7['mx'] - r7L['mx'], r7['my'] - r7L['my']):.1e}")
out("P007 couple about L: kg mm^2 at deg", f"{s6(r7L['Uz'] * 1e6)} at {s6(r7L['Uzang'])}")
P008 = [(0.5, 0.1, 0.0, 0.1), (0.5, 0.1, 120.0, 0.3), (0.5, 0.1, 240.0, 0.5)]
r8 = case("P008 (plan D08-P2), practice: three equal m r; planes and bearings 0 and 600 mm, 100 mm, 1200 rev/min",
          P008, 0.0, 0.6, 0.1, 0.1, (0.0, 0.6), 1200.0)

head("5. ASSESSMENT ITEMS (fixtures D08-F32 to D08-F39)")
SA = [(0.4, 0.150, 60.0, 0.200), (0.6, 0.100, 240.0, 0.200)]
SB = [(0.5, 0.120, 0.0, 0.100), (0.3, 0.200, 180.0, 0.400)]
SC = [(0.5, 0.100, 0.0, 0.300), (0.5, 0.140, 180.0, 0.300)]
for nm, sh_ in (("P101 shaft A", SA), ("P101 shaft B", SB), ("P101 shaft C", SC)):
    case(nm + "; planes 0 and 500 mm, 100 mm", sh_, 0.0, 0.5, 0.1, 0.1)
P102 = [(0.9, 0.100, 30.0, 0.100), (0.6, 0.150, 150.0, 0.250), (0.75, 0.120, 270.0, 0.500)]
r102 = case("P102 build both polygons: planes 0 and 600 mm, radius 100 mm", P102, 0.0, 0.6, 0.1, 0.1)
g102 = graphical("P102 construction (no correction stage)", P102, 0.0, 0.6, 0.0015, 0.0005, with_correction=False)
P103 = [(1.4, 0.090, 15.0, 0.120), (0.9, 0.130, 135.0, 0.380), (1.1, 0.110, 245.0, 0.520)]
r103 = case("P103 corrections: planes 50 and 650 mm, radius 120 mm", P103, 0.05, 0.65, 0.12, 0.12)
r103s = case("P103 slip: arms measured from the shaft end z = 0, not from L", P103, 0.05, 0.65, 0.12, 0.12, quiet=True)
slip103_M = size(comp_couple(P103, 0.0)) / 0.6 / 0.12
out("P103 slip: |U_z about 0| / gap / r_M, kg", full(slip103_M))
slip103_L = r103["U"] / 0.12
out("P103 slip: C_M left out of the force polygon, mass in L = |U| / r_L, kg", full(slip103_L))
P104 = [(0.8, 0.120, 70.0, 0.700), (1.2, 0.100, 200.0, 0.250)]
r104 = case("P104 overhung beyond M, moments about M: planes 0 and 600 mm, radius 100 mm", P104, 0.0, 0.6, 0.1, 0.1, zref=0.6)
# slip: both arms taken as positive distances from M
slip104 = [(0.8, 0.120, 70.0, 0.6 + 0.1), (1.2, 0.100, 200.0, 0.6 + 0.35)]
r104s = case("slip104", slip104, 0.0, 0.6, 0.1, 0.1, zref=0.6, quiet=True)
out("P104 slip: every arm taken as a positive distance from M: masses L, M kg; angles deg",
    f"{sf(r104s['mL'], 4)}, {sf(r104s['mM'], 4)}; {sf(r104s['Lang'], 4)}, {sf(r104s['Mang'], 4)}")
P105 = [(0.6, 0.150, 0.0, 0.150), (0.9, 0.100, 100.0, 0.500)]
r105 = case("P105 bearing loads: bearings 0 and 600 mm, 1500 rev/min (planes at the bearings, 100 mm)",
            P105, 0.0, 0.6, 0.1, 0.1, (0.0, 0.6), 1500.0)
w105 = 1500 * RPMS
fa, fb = lever_bearings(P105, 0.0, 0.6, w105)
out("P105 slip: bearings swapped (lever shares exchanged) A, B N", f"{sf(abs(fb), 4)}, {sf(abs(fa), 4)}")
out("P105 slip: total force split equally, N", sf(w105 ** 2 * r105["U"] / 2, 4))
P106 = [(0.25, 0.160, 0.0, 0.100), (0.25, 0.160, 180.0, 0.500)]
r106 = case("P106 couple only: bearings 0 and 600 mm, 1800 rev/min", P106, 0.0, 0.6, 0.1, 0.1, (0.0, 0.6), 1800.0)
out("P106 slip: speed left in rev/min, N", sf(1800.0 ** 2 * 0.04 * 0.4 / 0.6, 4))
out("P106 slip: couple arm taken as the bearing span, N", sf((1800 * RPMS) ** 2 * 0.04 * 0.6 / 0.6, 4))
P107 = [(1.0, 0.100, 0.0, 0.200), (0.8, 0.125, 90.0, 0.500)]
u107 = comp_force(P107)
m107 = size(u107) / 0.1
t107 = wrap_deg(ang_deg(*u107) + 180.0)
out("P107 one-plane mass in L (z 100 mm, r 100 mm) kg (full); angle deg (full)", f"{full(m107)}; {full(t107)}")
P107c = P107 + [(m107, 0.1, t107, 0.1)]
r107 = case("P107 after the one-plane correction: bearings 0 and 700 mm, 1000 rev/min", P107c, 0.1, 0.6, 0.1, 0.1,
            (0.0, 0.7), 1000.0)
P108 = [(0.5, 0.100, 0.0, 0.200), (0.5, 0.100, 180.0, 0.400)]
r108a = case("P108 couple pair, planes 0 and 600 mm, radius 100 mm", P108, 0.0, 0.6, 0.1, 0.1)
r108b = case("P108 the same pair, planes 250 and 350 mm, radius 100 mm", P108, 0.25, 0.35, 0.1, 0.1)
out("P108 ratio of the masses (100 mm gap to 600 mm gap)", full(r108b["mM"] / r108a["mM"]))
out("P108 planes 299.5 and 300.5 mm: mass kg (full)", full(case("x", P108, 0.2995, 0.3005, 0.1, 0.1, quiet=True)["mM"]))

head("6. WORKING VALUES PRINTED IN THE STEPS (4 s.f., kg mm and kg mm^2)")
for nm, ms, zr in (("P001", P001, 0.0), ("P002", P002, 0.0), ("P003", P003, 0.0), ("P004", P004, 0.0),
                   ("P005", P005, 0.0), ("P006", P006, 0.0), ("P007 about M", P007, 0.55),
                   ("P102", P102, 0.0), ("P103", P103, 0.05), ("P104 about M", P104, 0.6), ("P105 about A", P105, 0.0)):
    out(f"{nm} m r x parts", ", ".join(sf(m * r * math.cos(t * RAD) * 1000, 4) if abs(math.cos(t * RAD)) > 1e-12 else "0" for m, r, t, z in ms))
    out(f"{nm} m r y parts", ", ".join(sf(m * r * math.sin(t * RAD) * 1000, 4) if abs(math.sin(t * RAD)) > 1e-12 else "0" for m, r, t, z in ms))
    out(f"{nm} m r z x parts", ", ".join(sf(m * r * (z - zr) * math.cos(t * RAD) * 1e6, 4) if abs(math.cos(t * RAD) * (z - zr)) > 1e-12 else "0" for m, r, t, z in ms))
    out(f"{nm} m r z y parts", ", ".join(sf(m * r * (z - zr) * math.sin(t * RAD) * 1e6, 4) if abs(math.sin(t * RAD) * (z - zr)) > 1e-12 else "0" for m, r, t, z in ms))

head("7. ANSWER RULE: printed answers accepted, slips rejected (fixture D08-F40)")
check("P101: shaft A fully, B at rest only, C unbalanced (exact set)", True,
      (state_of(SA, 0, 0.5, 0), state_of(SB, 0, 0.5, 0), state_of(SC, 0, 0.5, 0)) ==
      ("fully balanced (at rest and running)", "balanced at rest only", "unbalanced (rolls on knife edges)"))
check("P101: shaft C taken as balanced (equal masses opposite)", False, state_of(SC, 0, 0.5, 0).startswith("balanced"))
check("P103: printed answers accepted (masses 3 s.f., angles 1 decimal)", True,
      accept(float(sf(r103["mL"], 3)), r103["mL"], 0.0005) and accept(float(sf(r103["mM"], 3)), r103["mM"], 0.0005)
      and accept_ang(round(r103["Lang"], 1), r103["Lang"]) and accept_ang(round(r103["Mang"], 1), r103["Mang"]))
check("P103: arms from the shaft end (mass in M)", False, accept(slip103_M, r103["mM"], 0.0005))
check("P103: C_M left out of the force polygon (mass in L)", False, accept(slip103_L, r103["mL"], 0.0005))
check("P104: printed answers accepted", True,
      accept(float(sf(r104["mL"], 3)), r104["mL"], 0.0005) and accept(float(sf(r104["mM"], 3)), r104["mM"], 0.0005))
check("P104: every arm positive from M (mass in L)", False,
      accept(r104s["mL"], r104["mL"], 0.0005) and accept_ang(r104s["Lang"], r104["Lang"]))
check("P105: printed loads accepted", True,
      accept(float(sf(r105["FA"], 3)), r105["FA"], 0.05) and accept(float(sf(r105["FB"], 3)), r105["FB"], 0.05))
check("P105: bearings swapped", False, accept(abs(fb), r105["FA"], 0.05) and accept(abs(fa), r105["FB"], 0.05))
check("P105: total split equally (bearing A)", False, accept(w105 ** 2 * r105["U"] / 2, r105["FA"], 0.05))
check("P106: printed load accepted", True, accept(float(sf(r106["FA"], 3)), r106["FA"], 0.05))
check("P106: speed left in rev/min", False, accept(1800.0 ** 2 * 0.04 * 0.4 / 0.6, r106["FA"], 0.05))
check("P106: couple arm taken as the bearing span", False, accept((1800 * RPMS) ** 2 * 0.04 * 0.6 / 0.6, r106["FA"], 0.05))
check("P107: printed couple and loads accepted", True,
      accept(float(sf(r107["M"], 3)), r107["M"], 0.05) and accept(float(sf(r107["FA"], 3)), r107["FA"], 0.05))
check("P107: nothing left (0 N m)", False, accept(0.0, r107["M"], 0.05))
check("P108: printed mass at 100 mm gap accepted", True, accept(float(sf(r108b["mM"], 3)), r108b["mM"], 0.0005))
check("P108: mass unchanged as the planes close (0.167 kg)", False, accept(r108a["mM"], r108b["mM"], 0.0005))
# graphical readings at the edge of the reading rule
g_ok = (g2["worst_M"] <= g2["tau_M"] and g2["worst_L"] <= g2["tau_L"] and g6["worst_M"] <= g6["tau_M"]
        and g6["worst_L"] <= g6["tau_L"] and g102["worst_c"] <= g102["tau_c"])
check("P002, P006, P102: every drawing within the geometry marking is accepted", True, g_ok)
# a slip in P102: the third couple arrow drawn along 90 deg (arm sign or angle slip)
cx, cy = comp_couple(P102, 0.0)
m, r_, t, z = P102[2]
wrong = complex(cx, cy) - cmath.rect(m * r_ * z, t * RAD) + cmath.rect(m * r_ * z, (t - 180.0) * RAD)
out("P102 slip: third couple arrow turned 180 deg moves the closing point, kg mm^2", sf(abs(wrong - complex(cx, cy)) * 1e6, 4))
check("P102: third couple arrow turned 180 deg", False, abs(wrong - complex(cx, cy)) <= g102["tau_c"])
n_ok = sum(1 for _, ok in CHECKS if ok)
out("items behaving as intended", f"{n_ok} of {len(CHECKS)}")

head("8. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the named scale)")
print("  Each quantity is compared in every case where it occurs; the worst case is named.")
groups = {}
for k, (rt, v) in DIFF.items():
    if k.startswith("D08 "):
        g, c = k[4:], "property"
    else:
        c, g = k.split(" ", 1)
    old = groups.get(g)
    if old is None or v > old[2]:
        groups[g] = (rt, c, v, (old[3] if old else 0) + 1)
    else:
        groups[g] = (old[0], old[1], old[2], old[3] + 1)
big = 0.0
for g in sorted(groups):
    rt, c, v, n = groups[g]
    big = max(big, v)
    print(f"  {g:<44} {rt:<17} {n:>3} cases; worst {v:.1e} ({c})")
out(f"{len(DIFF)} comparisons in {len(groups)} quantities; largest", f"{big:.1e}")

head("9. VALUES CITED FROM THE CHAPTER OUTPUT (ch06_d07_d12_reference_output.txt)")
a2c = a2  # couple left after the one-plane correction
CH = [
    (67, "20.9174", p["U"] * 1000), (67, "335", p["Uang"]),
    (68, "36587.5", p["Uz"] * 1e6), (68, "223.542", p["Uzang"]),
    (69, "71.3388", p["CL"] * 1000), (69, "207.706", p["Lang"]), (70, "0.570711", p["mL"]),
    (71, "60.9792", p["CM"] * 1000), (71, "43.542", p["Mang"]), (72, "0.487834", p["mM"]),
    (73, "489.679", p["FA"]), (73, "398.333", p["FB"]),
    (78, "40000", a1["Uz"] * 1e6), (79, "355.306", a1["M"]), (80, "444.132", a1["FA"]),
    (84, "36587.5", a2c["Uz"] * 1e6), (84, "324.994", a2c["M"]), (85, "406.243", a2c["FA"]),
    (93, "175.882", r1["U"] * 1000), (93, "353.308", r1["Uang"]),
    (94, "52759.8", r1["Uz"] * 1e6), (94, "288.921", r1["Uzang"]),
    (95, "158.702", r1["CL"] * 1000), (95, "196.868", r1["Lang"]), (96, "1.05801", r1["mL"]),
    (97, "70.3464", r1["CM"] * 1000), (97, "108.921", r1["Mang"]), (98, "0.468976", r1["mM"]),
    (99, "626.53", r1["FA"]), (99, "277.716", r1["FB"]),
    (106, "105.939", r3["U"] * 1000), (106, "121.838", r3["Uang"]),
    (107, "53892.7", r3["Uz"] * 1e6), (107, "155.323", r3["Uzang"]),
    (108, "61.5942", r3["CL"] * 1000), (108, "226.936", r3["Lang"]), (109, "0.615942", r3["mL"]),
    (110, "107.785", r3["CM"] * 1000), (110, "335.323", r3["Mang"]), (111, "1.07785", r3["mM"]),
    (112, "675.457", r3["FA"]), (112, "1182", r3["FB"]),
    (120, "52.5653", r5["U"] * 1000), (120, "104.069", r5["Uang"]),
    (121, "32450.4", r5["Uz"] * 1e6), (121, "216.851", r5["Uzang"]),
    (122, "88.825", r5["CL"] * 1000), (122, "249.918", r5["Lang"]), (123, "0.740208", r5["mL"]),
    (124, "54.084", r5["CM"] * 1000), (124, "36.8506", r5["Mang"]), (125, "0.4507", r5["mM"]),
    (126, "547.917", r5["FA"]), (126, "333.617", r5["FB"]),
    (130, "273.515", r8["M"]), (136, "17320.5", r8["Uz"] * 1e6), (136, "210", r8["Uzang"]),
    (137, "28.8675", r8["CL"] * 1000), (137, "210", r8["Lang"]), (138, "0.288675", r8["mL"]),
    (139, "28.8675", r8["CM"] * 1000), (139, "30", r8["Mang"]), (140, "0.288675", r8["mM"]),
    (141, "455.858", r8["FA"]), (141, "455.858", r8["FB"]),
    (475, "-0.05", f0["lx"]), (475, "-0.05", f0["mx"]),
]
same = 0
for ln, txt, val in CH:
    got = s6(val)
    ok = got == txt
    same += ok
    out(f"chapter line {ln}: cited {txt}", f"recomputed {got}" + ("" if ok else "   <-- DIFFERS"))
out("cited chapter values printing the same digits", f"{same} of {len(CH)}")


head("10. QUERY OF THE PRESET RUN AT ROTOR ANGLES (fixture D08-F41)")
print("  Forces of the shaft on its bearings, total force and the couple vector of the rotating pulls")
print("  about the axis point in plane L (N m; the couple vector is the couple phasor turned a quarter")
print("  turn ahead, plan rule YQ5), at 900 rev/min. Route lever (phasors turned by phi) against")
print("  route samples (3D forces at the rotor angle, cross products about bearing A and about L).")


def at_angle(ms, zA, zB, zref, w, ph):
    gap = zB - zA
    fx = fy = mx = my = cx = cy = 0.0
    for m, r, t, z in ms:
        a = t * RAD + ph
        f = (m * r * w * w * math.cos(a), m * r * w * w * math.sin(a), 0.0)
        c = cross((r * math.cos(a), r * math.sin(a), z - zA), f)
        d = cross((r * math.cos(a), r * math.sin(a), z - zref), f)
        fx += f[0]
        fy += f[1]
        mx += c[0]
        my += c[1]
        cx += d[0]
        cy += d[1]
    rb = complex(-my / gap, mx / gap)
    ra = complex(-fx, -fy) - rb
    return -ra, -rb, complex(fx, fy), complex(cx, cy)


fa0, fb0 = lever_bearings(PRESET, 0.0, 0.8, W900)
u0 = complex(p["ux"], p["uy"]) * W900 ** 2
c0 = 1j * complex(p["cx"], p["cy"]) * W900 ** 2
for deg in (0.0, 90.0, 360.0):
    ph = 0.0 if deg == 360.0 else deg * RAD      # the seam rule: 2 pi is reduced to 0
    turn = cmath.rect(1.0, ph)
    la, lb, lf, lc = fa0 * turn, fb0 * turn, u0 * turn, c0 * turn
    sa, sb, sfv, scv = at_angle(PRESET, 0.0, 0.8, P_ZL, W900, deg * RAD)
    note("D08 query bearing forces", "lever, samples", abs(la - sa) + abs(lb - sb), 0.0, W900 ** 2 * p["S"])
    note("D08 query couple vector", "lever, samples", abs(lc - scv), 0.0, W900 ** 2 * scale_sz(PRESET, P_ZL))
    note("D08 query total force", "lever, samples", abs(lf - sfv), 0.0, W900 ** 2 * p["S"])
    out(f"phi = {s6(deg)} deg: bearing A Fx, Fy N (full)", f"{full(la.real)}, {full(la.imag)}")
    out(f"phi = {s6(deg)} deg: bearing B Fx, Fy N (full)", f"{full(lb.real)}, {full(lb.imag)}")
    out(f"phi = {s6(deg)} deg: total force Fx, Fy N (full)", f"{full(lf.real)}, {full(lf.imag)}")
    out(f"phi = {s6(deg)} deg: couple vector about L, Mx, My N m (full)", f"{full(lc.real)}, {full(lc.imag)}")
    if deg == 360.0:
        out("seam: direct evaluation at 2 pi differs from phi = 0 by, N", f"{abs(sa - fa0) + abs(sb - fb0):.1e}")
out("size of the couple vector N m (full); omega^2 |U_z|", f"{full(abs(c0))}; {full(W900 ** 2 * p['Uz'])}")
out("angle of the couple vector minus angle of U_z (deg)", s6(wrap_deg(math.degrees(cmath.phase(c0)) - p["Uzang"])))
worst = max(v for k, (r, v) in DIFF.items() if k.startswith("D08 query"))
out("largest disagreement of the query, lever against samples", f"{worst:.1e}")
