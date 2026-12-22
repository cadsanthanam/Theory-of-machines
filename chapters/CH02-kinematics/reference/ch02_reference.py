#!/usr/bin/env python3
"""Chapter 2 (Kinematics, K01 to K07): independent reference numbers for the master plan.

Pure Python standard library. Nothing here imports or copies the application's solvers.
Each mechanism is solved twice by different methods and the two must agree:
  method A  closed-form vector-loop equations (linear solve for the unknown rates);
  method B  central finite differences of the position solution in time.
Run:  python3 ch02_reference.py > ch02_reference_output.txt
The printed blocks are quoted in chapters/CH02-kinematics/MASTER_PLAN.md (appendix B).
Convention K-xy-ccw-v1: x right, y up, angles and angular rates counter-clockwise positive, SI units.
"""
import math

DEG = math.pi / 180.0
TAU = 2.0 * math.pi
WORST = {"vel": 0.0, "acc": 0.0}  # largest disagreement between methods A and B, relative
OPEN = +1  # four-bar assembly of the chapter presets: B above the frame line (plan rule KV6)


def cross_k(v):
    """k x v for a planar vector (turn it 90 degrees counter-clockwise)."""
    return (-v[1], v[0])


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


def solve2(a11, a12, a21, a22, b1, b2):
    det = a11 * a22 - a12 * a21
    return ((b1 * a22 - a12 * b2) / det, (a11 * b2 - b1 * a21) / det)


def angdiff(a, b):
    return (a - b + math.pi) % TAU - math.pi


def note(kind, a, b, scale):
    WORST[kind] = max(WORST[kind], abs(a - b) / max(scale, 1e-12))


def golden_max(f, lo, hi, it=200):
    g = (math.sqrt(5) - 1) / 2
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc > fd:
            hi, d, fd = d, c, fc
            c = hi - g * (hi - lo)
            fc = f(c)
        else:
            lo, c, fc = c, d, fd
            d = lo + g * (hi - lo)
            fd = f(d)
    x = 0.5 * (lo + hi)
    return x, f(x)


def bisect(f, lo, hi, it=200):
    flo = f(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (flo <= 0) == (fm <= 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def roots(f, n=7200):
    """All sign changes of f over one turn of the input, refined by bisection (radians)."""
    out = []
    xs = [TAU * i / n + 1e-7 for i in range(n + 1)]
    for x0, x1 in zip(xs, xs[1:]):
        if (f(x0) <= 0) != (f(x1) <= 0):
            out.append(bisect(f, x0, x1))
    return out


# --------------------------------------------------------------------------------------
# Four-bar: O2 = (0,0), O4 = (g,0), crank a (O2A), coupler b (AB), rocker c (O4B).
# branch = -1 puts B on the right-hand side of the directed line A -> O4 (the mirror assembly, B below the frame
# line, which the Chapter 1 beam-engine station uses). branch = +1 is the open assembly with B above the frame line,
# the chapter convention of MASTER_PLAN.md rule KV6 from draft 1.5 (OPEN below).
# --------------------------------------------------------------------------------------
def fourbar_pose(a, b, c, g, th, branch=-1):
    A = (a * math.cos(th), a * math.sin(th))
    O4 = (g, 0.0)
    d = norm(sub(O4, A))
    u = mul(1.0 / d, sub(O4, A))
    j = (-u[1], u[0])
    xp = (b * b - c * c + d * d) / (2 * d)
    h2 = b * b - xp * xp
    if h2 < 0:
        return None
    h = math.sqrt(h2)
    B = add(A, add(mul(xp, u), mul(branch * h, j)))
    return A, B, O4


def fourbar_rates(a, b, c, g, th, w2, al2=0.0, branch=-1):
    """Method A. Returns dict with A, B, w3, w4, al3, al4 and point vectors (SI)."""
    A, B, O4 = fourbar_pose(a, b, c, g, th, branch)
    rBA, rBO4 = sub(B, A), sub(B, O4)
    vA = mul(w2, cross_k(A))
    kBA, kBO = cross_k(rBA), cross_k(rBO4)
    # vA + w3 k x rBA = w4 k x rBO4
    w3, w4 = solve2(kBA[0], -kBO[0], kBA[1], -kBO[1], -vA[0], -vA[1])
    aA = add(mul(al2, cross_k(A)), mul(-w2 * w2, A))
    # aA + al3 k x rBA - w3^2 rBA = al4 k x rBO4 - w4^2 rBO4
    rhs = sub(add(mul(w3 * w3, rBA), mul(-w4 * w4, rBO4)), aA)
    al3, al4 = solve2(kBA[0], -kBO[0], kBA[1], -kBO[1], rhs[0], rhs[1])
    vB = mul(w4, kBO)
    aBn, aBt = mul(-w4 * w4, rBO4), mul(al4, kBO)
    return dict(A=A, B=B, O4=O4, vA=vA, vB=vB, w3=w3, w4=w4, al3=al3, al4=al4, aA=aA, aBn=aBn, aBt=aBt,
                aB=add(aBn, aBt), vBA=mul(w3, kBA), aBAn=mul(-w3 * w3, rBA), aBAt=mul(al3, kBA))


def fourbar_fd(a, b, c, g, th, w2, branch=-1, h=1e-5):
    """Method B: angles of coupler and rocker differentiated in time at constant crank speed."""
    def ang(t):
        A, B, O4 = fourbar_pose(a, b, c, g, th + w2 * t, branch)
        return math.atan2(B[1] - A[1], B[0] - A[0]), math.atan2(B[1] - O4[1], B[0] - O4[0])
    p, z, m = ang(h), ang(0.0), ang(-h)
    w3 = angdiff(p[0], m[0]) / (2 * h)
    w4 = angdiff(p[1], m[1]) / (2 * h)
    al3 = (angdiff(p[0], z[0]) - angdiff(z[0], m[0])) / (h * h)
    al4 = (angdiff(p[1], z[1]) - angdiff(z[1], m[1])) / (h * h)
    return w3, w4, al3, al4


def fourbar_report(tag, a, b, c, g, thdeg, w2, branch=-1, al2=0.0):
    r = fourbar_rates(a, b, c, g, thdeg * DEG, w2, al2, branch)
    if al2 == 0.0:
        f = fourbar_fd(a, b, c, g, thdeg * DEG, w2, branch)
        note("vel", r["w3"], f[0], abs(w2)); note("vel", r["w4"], f[1], abs(w2))
        note("acc", r["al3"], f[2], w2 * w2); note("acc", r["al4"], f[3], w2 * w2)
    print(f"[{tag}] four-bar a={a*1e3:g} b={b*1e3:g} c={c*1e3:g} g={g*1e3:g} mm, theta2={thdeg:g} deg, w2={w2:g} rad/s, alpha2={al2:g} rad/s2, branch={branch}")
    print(f"    A=({r['A'][0]*1e3:.3f}, {r['A'][1]*1e3:.3f}) mm  B=({r['B'][0]*1e3:.3f}, {r['B'][1]*1e3:.3f}) mm")
    print(f"    vA={norm(r['vA']):.4f} m/s  vB={norm(r['vB']):.4f} m/s  vBA={norm(r['vBA']):.4f} m/s  w3={r['w3']:+.4f} rad/s  w4={r['w4']:+.4f} rad/s")
    print(f"    aA={norm(r['aA']):.4f}  aB={norm(r['aB']):.4f}  aB_n={norm(r['aBn']):.4f}  aB_t={norm(r['aBt']):.4f}  aBA_n={norm(r['aBAn']):.4f}  aBA_t={norm(r['aBAt']):.4f} m/s2  al3={r['al3']:+.3f}  al4={r['al4']:+.3f} rad/s2")
    return r


# --------------------------------------------------------------------------------------
# In-line slider-crank: O = (0,0), crank r at angle q, rod l, piston pin B on y = 0, x > 0.
# --------------------------------------------------------------------------------------
def sc_x(r, l, q):
    return r * math.cos(q) + math.sqrt(l * l - (r * math.sin(q)) ** 2)


def sc_rates(r, l, q, w, al=0.0):
    """Method A: loop closure solved for piston velocity/acceleration and rod angular rates."""
    A = (r * math.cos(q), r * math.sin(q))
    B = (sc_x(r, l, q), 0.0)
    rBA = sub(B, A)
    vA = mul(w, cross_k(A))
    k = cross_k(rBA)
    # vB (along x) = vA + w3 k x rBA   ->  unknowns vB, w3
    vB, w3 = solve2(1.0, -k[0], 0.0, -k[1], vA[0], vA[1])
    aA = add(mul(al, cross_k(A)), mul(-w * w, A))
    rhs = add(aA, mul(-w3 * w3, rBA))
    aB, al3 = solve2(1.0, -k[0], 0.0, -k[1], rhs[0], rhs[1])
    return dict(A=A, B=B, vA=vA, vB=vB, w3=w3, aA=aA, aB=aB, al3=al3)


def sc_fd(r, l, q, w, h=1e-6):
    xp, x0, xm = sc_x(r, l, q + w * h), sc_x(r, l, q), sc_x(r, l, q - w * h)
    return (xp - xm) / (2 * h), (xp - 2 * x0 + xm) / (h * h)


def sc_approx(r, l, q, w):
    n = l / r
    return -r * w * (math.sin(q) + math.sin(2 * q) / (2 * n)), -r * w * w * (math.cos(q) + math.cos(2 * q) / n)


def sc_report(tag, r, l, qdeg, w, al=0.0):
    s = sc_rates(r, l, qdeg * DEG, w, al)
    if al == 0.0:
        v, a = sc_fd(r, l, qdeg * DEG, w, h=1e-4 / abs(w))
        note("vel", s["vB"], v, r * abs(w)); note("acc", s["aB"], a, r * w * w)
    va, aa = sc_approx(r, l, qdeg * DEG, w)
    print(f"[{tag}] slider-crank r={r*1e3:g} l={l*1e3:g} mm (n={l/r:.4g}), theta={qdeg:g} deg, w={w:.6g} rad/s, alpha={al:g}")
    print(f"    x={s['B'][0]*1e3:.3f} mm  vA={norm(s['vA']):.4f} m/s  vB={s['vB']:+.4f} m/s  w3={s['w3']:+.4f} rad/s  aB={s['aB']:+.3f} m/s2  al3={s['al3']:+.2f} rad/s2")
    if al == 0.0:
        print(f"    short formula: vB={va:+.4f} m/s  aB={aa:+.3f} m/s2")
    return s


# --------------------------------------------------------------------------------------
# Crank and slotted lever (shaper drive), frame as in the M05 model: slot pivot O = (0,0), crank centre C = (0,d),
# crank pin B = C + r(cos th, sin th), lever top P = L * B/|B|, ram pin R = (x, L), rod PR = ell (right-hand assembly).
# --------------------------------------------------------------------------------------
def csl_pos(d, r, L, ell, th):
    B = (r * math.cos(th), d + r * math.sin(th))
    rho = norm(B)
    e = mul(1.0 / rho, B)
    P = mul(L, e)
    x = P[0] + math.sqrt(ell * ell - (L - P[1]) ** 2)
    return B, rho, e, P, x


def csl_rates(d, r, L, ell, th, w):
    """Method A. Polar resolution of the crank pin along and across the slot, then the rod loop."""
    B, rho, e, P, x = csl_pos(d, r, L, ell, th)
    t = cross_k(e)
    vB = mul(r * w, (-math.sin(th), math.cos(th)))
    aB = mul(-r * w * w, (math.cos(th), math.sin(th)))
    slide = dot(vB, e)               # rho-dot: block along the slot, + away from O
    wl = dot(vB, t) / rho            # lever angular velocity (beta-dot)
    cor = 2.0 * slide * wl           # Coriolis component, along t
    all_ = (dot(aB, t) - cor) / rho  # lever angular acceleration (beta-ddot)
    slide_acc = dot(aB, e) + rho * wl * wl   # rho-ddot
    vP = mul(L * wl, t)
    aP = add(mul(L * all_, t), mul(-L * wl * wl, e))
    R = (x, L)
    rRP = sub(R, P)
    k = cross_k(rRP)
    vR, wr = solve2(1.0, -k[0], 0.0, -k[1], vP[0], vP[1])
    rhs = add(aP, mul(-wr * wr, rRP))
    aR, alr = solve2(1.0, -k[0], 0.0, -k[1], rhs[0], rhs[1])
    return dict(B=B, rho=rho, e=e, t=t, P=P, x=x, vB=vB, aB=aB, slide=slide, wl=wl, cor=cor, all=all_,
                slide_acc=slide_acc, vR=vR, aR=aR, wr=wr, lever_n=rho * wl * wl, lever_t=rho * all_)


def csl_fd(d, r, L, ell, th, w, h=1e-5):
    def q(t):
        B, rho, e, P, x = csl_pos(d, r, L, ell, th + w * t)
        return rho, math.atan2(B[1], B[0]), x
    p, z, m = q(h), q(0.0), q(-h)
    return ((p[0] - m[0]) / (2 * h), (p[1] - m[1]) / (2 * h), (p[2] - m[2]) / (2 * h), (p[2] - 2 * z[2] + m[2]) / (h * h),
            (p[1] - 2 * z[1] + m[1]) / (h * h))


def csl_report(tag, d, r, L, ell, thdeg, w):
    s = csl_rates(d, r, L, ell, thdeg * DEG, w)
    f = csl_fd(d, r, L, ell, thdeg * DEG, w)
    note("vel", s["slide"], f[0], r * abs(w)); note("vel", s["wl"], f[1], abs(w)); note("vel", s["vR"], f[2], r * abs(w))
    note("acc", s["aR"], f[3], r * w * w); note("acc", s["all"], f[4], w * w)
    print(f"[{tag}] slotted lever d={d*1e3:g} r={r*1e3:g} L={L*1e3:g} rod={ell*1e3:g} mm, theta={thdeg:g} deg, w={w:+.6g} rad/s")
    print(f"    OB={s['rho']*1e3:.3f} mm  crank pin speed={norm(s['vB']):.4f} m/s  slide along slot={s['slide']:+.4f} m/s  across slot={s['wl']*s['rho']:+.4f} m/s  lever w={s['wl']:+.4f} rad/s")
    print(f"    ram x={s['x']*1e3:.3f} mm  ram v={s['vR']:+.4f} m/s  ram a={s['aR']:+.4f} m/s2  rod w={s['wr']:+.4f} rad/s")
    print(f"    crank pin acc={norm(s['aB']):.4f} m/s2 = lever point normal {s['lever_n']:.4f} (toward O) + tangential {s['lever_t']:+.4f} + slide acc {s['slide_acc']:+.4f} (along slot) + Coriolis {s['cor']:+.4f} (across slot); lever alpha={s['all']:+.4f} rad/s2")
    # closure of the acceleration polygon
    recon = add(mul(s["slide_acc"] - s["lever_n"], s["e"]), mul(s["lever_t"] + s["cor"], s["t"]))
    print(f"    closure residual of the five-part sum: {norm(sub(recon, s['aB'])):.2e} m/s2")
    return s


# --------------------------------------------------------------------------------------
# Toggle clamp of the M07 station: D = (0,0) arm pivot, A handle pivot, handle crank AB = a, link BC = b,
# pin C fixed in the arm at c (arm frame), jaw point at `jaw` along the arm. Dead centre: arm along -x.
# H is the station's handle angle in degrees (5 = pins in line, 105 = open).
# --------------------------------------------------------------------------------------
TOG = dict(A=(0.083, 0.02), a=0.032, b=0.081, c=(0.03, -0.02), jaw=0.105, over=5.0)


def tog_pose(H):
    A, a, b, c = TOG["A"], TOG["a"], TOG["b"], TOG["c"]
    phi = math.pi + (H - TOG["over"]) * DEG
    B = (A[0] + a * math.cos(phi), A[1] + a * math.sin(phi))
    rc, cang, dd = norm(c), math.atan2(c[1], c[0]), norm(B)
    g = math.acos((rc * rc + dd * dd - b * b) / (2 * rc * dd))
    base = math.atan2(B[1], B[0])
    cands = [base + g - cang, base - g - cang]
    th = min(cands, key=lambda t: abs(angdiff(t, math.pi)))
    C = (c[0] * math.cos(th) - c[1] * math.sin(th), c[0] * math.sin(th) + c[1] * math.cos(th))
    return phi, B, th, C


def line_x(p1, p2, p3, p4):
    """Intersection of line p1p2 with line p3p4."""
    d1, d2 = sub(p2, p1), sub(p4, p3)
    den = d1[0] * d2[1] - d1[1] * d2[0]
    if abs(den) < 1e-15:
        return None
    s = ((p3[0] - p1[0]) * d2[1] - (p3[1] - p1[1]) * d2[0]) / den
    return add(p1, mul(s, d1))


def tog_report(H):
    A = TOG["A"]
    phi, B, th, C = tog_pose(H)
    I = line_x(B, C, (0.0, 0.0), A)
    AD = norm(A)
    uAD = mul(1.0 / AD, A)
    s = dot(I, uAD)                      # distance of I24 from D along D -> A
    ratio_ic = (s - AD) / s              # w4 / w2 from the centre I24
    h = 1e-6
    thp, thm = tog_pose(H + h / DEG)[2], tog_pose(H - h / DEG)[2]
    ratio_fd = angdiff(thp, thm) / (2 * h)
    note("vel", ratio_ic, ratio_fd, 1.0)
    jaw_per_deg = abs(ratio_ic) * TOG["jaw"] * DEG * 1e3
    print(f"[K04 clamp] H={H:g} deg: B=({B[0]*1e3:.2f},{B[1]*1e3:.2f}) C=({C[0]*1e3:.2f},{C[1]*1e3:.2f}) mm; I24 is {s*1e3:.2f} mm from D along DA (A is at {AD*1e3:.2f}), so {abs(s-AD)*1e3:.2f} mm from A; arm/handle speed ratio from the centre {ratio_ic:+.4f}, by differences {ratio_fd:+.4f}; jaw {jaw_per_deg:.3f} mm per handle degree")


# ======================================================================================
if __name__ == "__main__":
    print("=" * 100)
    print("K01 / K05 preset: four-bar rig (crank 30, coupler 60, rocker 70, frame 80 mm), open assembly, crank 10 rad/s")
    a, b, c, g, w2 = 0.030, 0.060, 0.070, 0.080, 10.0
    for th in (0, 30, 60, 90, 120, 180, 240, 300):
        fourbar_report("K01/K05", a, b, c, g, th, w2, branch=OPEN)
    f4 = lambda th: fourbar_rates(a, b, c, g, th, w2, branch=OPEN)["w4"]
    lim = roots(f4)
    print("  beam stops (w4 = 0) at crank angles (deg):", ", ".join(f"{x/DEG:.2f}" for x in lim))
    for x in lim:
        r = fourbar_rates(a, b, c, g, x, w2, branch=OPEN)
        beam = math.atan2(r["B"][1], r["B"][0] - g) / DEG
        print(f"    at {x/DEG:.2f} deg: beam direction {beam:.2f} deg, vB={norm(r['vB']):.5f} m/s, al4={r['al4']:+.3f} rad/s2, aB={norm(r['aB']):.4f} m/s2 (normal part {norm(r['aBn']):.5f}), w3={r['w3']:+.4f}")
    xs = [TAU * i / 3600 for i in range(3600)]
    for sign, name in ((1, "max +w4"), (-1, "max -w4")):
        x0 = max(xs, key=lambda t: sign * f4(t))
        xm, fm = golden_max(lambda t: sign * f4(t), x0 - 0.01, x0 + 0.01)
        r = fourbar_rates(a, b, c, g, xm, w2, branch=OPEN)
        print(f"  {name}: crank {xm/DEG:.2f} deg, w4={sign*fm:+.4f} rad/s, beam-end speed {norm(r['vB']):.4f} m/s, al4={r['al4']:+.4f}")
    r1, r2 = fourbar_rates(a, b, c, g, 60 * DEG, 10.0, branch=OPEN), fourbar_rates(a, b, c, g, 60 * DEG, 20.0, branch=OPEN)
    print(f"  doubling the crank speed at 60 deg: vB {norm(r1['vB']):.4f} -> {norm(r2['vB']):.4f} (x{norm(r2['vB'])/norm(r1['vB']):.3f}); aB {norm(r1['aB']):.4f} -> {norm(r2['aB']):.4f} (x{norm(r2['aB'])/norm(r1['aB']):.3f})")
    for crank in (0.040,):
        fourbar_report("K01 what-if crank 40", crank, b, c, g, 60, w2, branch=OPEN)
        fx = lambda th: fourbar_rates(crank, b, c, g, th, w2, branch=OPEN)["w4"]
        x0 = max(xs, key=lambda t: abs(fx(t)))
        print(f"    crank 40: largest |w4| {abs(fx(x0)):.4f} rad/s at about {x0/DEG:.1f} deg -> beam-end speed {abs(fx(x0))*c:.4f} m/s")
    x0 = max(xs, key=lambda t: abs(f4(t)))
    print(f"    crank 30: largest |w4| {abs(f4(x0)):.4f} rad/s at about {x0/DEG:.1f} deg -> beam-end speed {abs(f4(x0))*c:.4f} m/s")
    # velocity image check: coupler midpoint
    r = fourbar_rates(a, b, c, g, 60 * DEG, w2, branch=OPEN)
    vM = add(r["vA"], mul(0.5, r["vBA"]))
    print(f"  coupler midpoint speed at 60 deg (velocity image, midpoint of ab): {norm(vM):.4f} m/s")
    # instantaneous centres of the four-bar at 300 deg (open assembly; the mirror case of 60 deg)
    r = fourbar_rates(a, b, c, g, 300 * DEG, w2, branch=OPEN)
    I24 = line_x(r["A"], r["B"], (0, 0), (g, 0))
    I13 = line_x((0, 0), r["A"], (g, 0), r["B"])
    print(f"  K04 four-bar at 300 deg: I24=({I24[0]*1e3:.2f}, {I24[1]*1e3:.2f}) mm, I13=({I13[0]*1e3:.2f}, {I13[1]*1e3:.2f}) mm; w4/w2 from I24 = {I24[0]/(I24[0]-g):+.4f}, from the loop {r['w4']/w2:+.4f}; w3 from I13 = {norm(r['vA'])/norm(sub(r['A'], I13)):.4f} vs |w3| {abs(r['w3']):.4f}")
    note("vel", I24[0] / (I24[0] - g), r["w4"] / w2, 1.0)

    print("=" * 100)
    print("K01 starter hand-check (topic SSOT section 5): A=(.1,0) B=(.2,.1) O4=(.2,0), w2=2")
    A_, B_, O4_ = (0.1, 0.0), (0.2, 0.1), (0.2, 0.0)
    vA_ = mul(2.0, cross_k(A_)); kBA, kBO = cross_k(sub(B_, A_)), cross_k(sub(B_, O4_))
    w3_, w4_ = solve2(kBA[0], -kBO[0], kBA[1], -kBO[1], -vA_[0], -vA_[1])
    print(f"    w3={w3_:+.4f} w4={w4_:+.4f} vB=({mul(w4_, kBO)[0]:+.4f}, {mul(w4_, kBO)[1]:+.4f}) m/s")

    print("Starter hand-checks of K02 to K07 (each topic SSOT, section 5)")
    s_ = sc_rates(0.05, 0.15, 90 * DEG, 10.0)
    print(f"    K02 r=.05 l=.15 theta=90 deg w=10: xdot={s_['vB']:+.4f} m/s (starter -0.5), rod w={s_['w3']:+.4f} (starter 0)")
    vB_ = add((0.1, 0.0), mul(3.0, cross_k((0.2, 0.0))))
    print(f"    K03 rod r=(.2,0) vA=(.1,0) w=3: vB=({vB_[0]:+.4f}, {vB_[1]:+.4f}) m/s (starter (.1,.6))")
    print(f"    K04 four links: {4*3//2} centres (starter six); w=2, distance .15 m: {2*0.15:.2f} m/s (starter .30)")
    a_ = add(mul(3.0, cross_k((0.1, 0.0))), mul(-16.0, (0.1, 0.0)))
    print(f"    K05 r=(.1,0) w=4 alpha=3: a=({a_[0]:+.4f}, {a_[1]:+.4f}) m/s2 (starter (-1.6,.3))")
    s_ = sc_rates(0.05, 0.15, 0.0, 10.0)
    print(f"    K06 r=.05 l=.15 theta=0 w=10: a={s_['aB']:+.7f} m/s2 (starter -6.6666667)")
    c_ = mul(2 * 3.0, cross_k((0.2, 0.0)))
    print(f"    K07 w=3k vrel=.2i: Coriolis=({c_[0]:+.4f}, {c_[1]:+.4f}) m/s2 (starter +1.2 j)")
    print("=" * 100)
    print("K02 / K06 preset: engine of station 4 (crank 40, rod 140 mm, in line), crank 100 rad/s")
    r_, l_, w = 0.040, 0.140, 100.0
    for q in (0, 30, 45, 60, 90, 120, 180, 270):
        sc_report("K02/K06", r_, l_, q, w)
    for rr in (0.030, 0.040, 0.050):
        qm, vm = golden_max(lambda q: -sc_rates(rr, l_, q, w)["vB"], 0.5, 1.6)
        s = sc_rates(rr, l_, qm, w)
        ang_AB_OA = math.degrees(math.acos(dot(s["A"], sub(s["B"], s["A"])) / (rr * l_)))
        frac = (rr + l_ - s["B"][0]) / (2 * rr)
        print(f"  crank {rr*1e3:g}: peak piston speed {vm:.4f} m/s = {vm/(rr*w):.4f} x crank-pin speed, at crank {qm/DEG:.2f} deg; angle between crank and rod there {180-ang_AB_OA:.2f} deg; piston {frac*100:.1f}% of the stroke from the outer end; acceleration there {s['aB']:+.3f} m/s2")
        print(f"            rod perpendicular to crank at {math.degrees(math.atan(l_/rr)):.2f} deg; outer-end acc {sc_rates(rr,l_,0,w)['aB']:+.2f}, inner-end acc {sc_rates(rr,l_,math.pi,w)['aB']:+.2f} m/s2; r w^2 (1 +/- r/l) = {rr*w*w*(1+rr/l_):.2f}, {rr*w*w*(1-rr/l_):.2f}")
    za = roots(lambda q: sc_rates(r_, l_, q, w)["aB"])
    print("  piston acceleration is zero at crank angles (deg):", ", ".join(f"{x/DEG:.2f}" for x in za))
    for ll in (0.100, 0.140, 0.200):
        worst_a = max(abs(sc_rates(r_, ll, q, w)["aB"] - sc_approx(r_, ll, q, w)[1]) for q in xs)
        worst_v = max(abs(sc_rates(r_, ll, q, w)["vB"] - sc_approx(r_, ll, q, w)[0]) for q in xs)
        print(f"  rod {ll*1e3:g} mm (n={ll/r_:g}): largest error of the short formulas over a turn: acceleration {worst_a:.3f} m/s2 = {100*worst_a/(r_*w*w):.2f}% of r w^2; velocity {worst_v:.4f} m/s = {100*worst_v/(r_*w):.2f}% of r w")
    # closed forms quoted in the plan (x measured from the crank shaft, so "toward the crank shaft" is negative)
    worst_cf = 0.0
    for q in xs:
        n_, sq, cq = l_ / r_, math.sin(q), math.cos(q)
        v_cf = -r_ * w * (sq + sq * cq / math.sqrt(n_ * n_ - sq * sq))
        a_cf = -r_ * w * w * (cq + (n_ * n_ * math.cos(2 * q) + sq ** 4) / (n_ * n_ - sq * sq) ** 1.5)
        w3_cf = -w * cq / math.sqrt(n_ * n_ - sq * sq)
        s_ = sc_rates(r_, l_, q, w)
        worst_cf = max(worst_cf, abs(v_cf - s_["vB"]) / (r_ * w), abs(a_cf - s_["aB"]) / (r_ * w * w), abs(w3_cf - s_["w3"]) / w)
    print(f"  closed forms for piston velocity, piston acceleration and rod angular velocity agree with the loop solution over a turn to {worst_cf:.1e} (relative)")
    wl_worst = 0.0
    for q in xs:
        s_ = csl_rates(0.200, 0.100, 0.180, 0.270, q, math.pi)
        wl_cf = math.pi * 0.100 * (0.100 + 0.200 * math.sin(q)) / (0.200 ** 2 + 0.100 ** 2 + 2 * 0.200 * 0.100 * math.sin(q))
        wl_worst = max(wl_worst, abs(wl_cf - s_["wl"]) / math.pi)
    print(f"  closed form for the slotted lever's angular velocity, w r (r + d sin th)/(d^2 + r^2 + 2 d r sin th), agrees over a turn to {wl_worst:.1e} (relative)")
    print(f"  standard gravity 9.80665 m/s2: outer-end piston acceleration {r_*w*w*(1+r_/l_)/9.80665:.2f} g, crank end {r_*w*w*(1-r_/l_)/9.80665:.2f} g")
    lim_ = [120.0, 311.81]
    print(f"  beam engine: crank turns {311.81-120.0:.2f} deg while the beam swings one way and {360-(311.81-120.0):.2f} deg the other; time ratio {(311.81-120.0)/(360-(311.81-120.0)):.3f}")
    s90 = sc_rates(r_, l_, 90 * DEG, w)
    I13 = None
    print(f"  at 90 deg: piston speed {abs(s90['vB']):.4f} = crank-pin speed {r_*w:.4f} m/s, rod w3 = {s90['w3']:.2e} (the rod's centre I13 is at infinity)")
    for q in (30, 60):
        s = sc_rates(r_, l_, q * DEG, w)
        I13 = line_x((0, 0), s["A"], s["B"], add(s["B"], (0, 1)))
        I24 = line_x(s["A"], s["B"], (0, 0), (0, 1))
        print(f"  K04 engine at {q} deg: I13=({I13[0]*1e3:.2f}, {I13[1]*1e3:.2f}) mm; |w3| from I13 = {norm(s['vA'])/norm(sub(s['A'], I13)):.4f} vs {abs(s['w3']):.4f}; piston speed from I13 = {norm(s['vA'])/norm(sub(s['A'], I13))*norm(sub(s['B'], I13)):.4f}; I24=(0, {I24[1]*1e3:.2f}) mm, piston speed w x O-I24 = {w*abs(I24[1]):.4f} vs {abs(s['vB']):.4f} m/s")
        note("vel", w * abs(I24[1]), abs(s["vB"]), r_ * w)

    print("=" * 100)
    print("K03 / K07 preset: shaper of station 5 (d 200, r 100, L 180, rod 270 mm), crank pi rad/s = 30 rev/min")
    d_, L_, ell = 0.200, 0.180, 0.270
    wS = math.pi
    for th in (0, 30, 60, 90, 150, 210, 270, 330):
        csl_report("K03/K07", d_, 0.100, L_, ell, th, wS)
    for rr in (0.080, 0.100, 0.120):
        k = rr / d_
        al = math.asin(k)
        fv = lambda th: csl_rates(d_, rr, L_, ell, th, wS)["vR"]
        # cutting: ram moves toward -x while the crank passes the top (theta = 90 deg); return: +x through theta = 270 deg
        tc, vc = golden_max(lambda th: -fv(th), 30 * DEG, 150 * DEG)
        tr, vr = golden_max(lambda th: fv(th), 230 * DEG, 310 * DEG)
        wl_cut = csl_rates(d_, rr, L_, ell, 90 * DEG, wS)["wl"]
        wl_ret = csl_rates(d_, rr, L_, ell, 270 * DEG, wS)["wl"]
        zeros = roots(fv)
        ratio = (math.pi + 2 * al) / (math.pi - 2 * al)
        print(f"  crank {rr*1e3:g}: peak cutting speed {vc:.4f} m/s at {tc/DEG:.2f} deg; peak return speed {vr:.4f} m/s at {tr/DEG:.2f} deg; peak ratio {vr/vc:.3f}; time ratio {ratio:.3f}; stroke {2*L_*k*1e3:.1f} mm")
        print(f"            lever w at mid-cut {wl_cut:+.4f} (= w r/(d+r) = {wS*rr/(d_+rr):.4f}), at mid-return {wl_ret:+.4f} (= -w r/(d-r) = {-wS*rr/(d_-rr):.4f}); ratio (d+r)/(d-r) = {(d_+rr)/(d_-rr):.3f}; ram stops at {', '.join(f'{z/DEG:.2f}' for z in zeros)} deg; mean cut speed {2*L_*k/((math.pi+2*al)/wS):.4f}, mean return {2*L_*k/((math.pi-2*al)/wS):.4f} m/s")
    fc = lambda th: csl_rates(d_, 0.100, L_, ell, th, wS)["cor"]
    zc = roots(fc)
    print("  K07 Coriolis part is zero at crank angles (deg):", ", ".join(f"{x/DEG:.2f}" for x in zc))
    for lo, hi in ((0, 90), (90, 210), (210, 270), (270, 330)):
        for sign in (1, -1):
            x0 = max([lo * DEG + (hi - lo) * DEG * i / 2000 for i in range(2001)], key=lambda t: sign * fc(t))
            if lo * DEG + 1e-6 < x0 < hi * DEG - 1e-6:
                xm, fm = golden_max(lambda t: sign * fc(t), x0 - 0.01, x0 + 0.01)
                s = csl_rates(d_, 0.100, L_, ell, xm, wS)
                print(f"    extreme between {lo} and {hi} deg: Coriolis {sign*fm:+.4f} m/s2 at {xm/DEG:.2f} deg (slide {s['slide']:+.4f} m/s, lever w {s['wl']:+.4f} rad/s)")
    print("  reversing the motor at the same crank position:")
    for th in (30, 300):
        sp, sm = csl_rates(d_, 0.100, L_, ell, th * DEG, wS), csl_rates(d_, 0.100, L_, ell, th * DEG, -wS)
        print(f"    {th} deg: forward slide {sp['slide']:+.4f}, lever w {sp['wl']:+.4f}, Coriolis {sp['cor']:+.4f}, ram v {sp['vR']:+.4f}, ram a {sp['aR']:+.4f} | reversed slide {sm['slide']:+.4f}, lever w {sm['wl']:+.4f}, Coriolis {sm['cor']:+.4f}, ram v {sm['vR']:+.4f}, ram a {sm['aR']:+.4f}")
    print("  K07 Experiment preset: arm 2 rad/s, block sliding 0.5 m/s, 0.3 m from the pivot: Coriolis 2 w v =", 2 * 2 * 0.5, "m/s2; arm point normal w^2 r =", 2 * 2 * 0.3, "m/s2")

    print("=" * 100)
    print("K04 station: toggle clamp of station 7")
    for H in (105, 100, 90, 60, 55, 50, 30, 15, 10, 6, 5.001):
        tog_report(H)
    print("  K04 Experiment wheel: radius 0.1 m, centre 1 m/s -> w = 10 rad/s; top 2 m/s; contact 0 m/s; rim point level with the centre", f"{math.sqrt(2):.4f}", "m/s")

    print("=" * 100)
    print("SOLVED AND PRACTICE CASES (new numbers written for this plan)")
    rpm = lambda n: n * TAU / 60
    print("-- K01")
    fourbar_report("K01-W1 (four-bar rig, 120 rev/min)", a, b, c, g, 30, rpm(120), branch=OPEN)
    r = fourbar_report("K01-W2", 0.050, 0.120, 0.100, 0.150, 45, 8.0, branch=+1)
    fourbar_report("K01-P1", 0.040, 0.110, 0.080, 0.120, 70, 12.0, branch=+1)
    fourbar_report("K01-P2", 0.060, 0.150, 0.090, 0.160, 300, rpm(90), branch=+1)
    print("-- K02")
    sc_report("K02-W1 (station machine, 1200 rev/min)", r_, l_, 45, rpm(1200))
    s = sc_report("K02-W2", 0.060, 0.240, 60, rpm(300))
    for dia, name, rel in ((0.030, "crank pin, 30 mm dia", rpm(300) - s["w3"]), (0.020, "piston pin, 20 mm dia", s["w3"])):
        print(f"    rubbing speed at the {name}: {abs(rel)*dia/2:.4f} m/s (relative angular speed {abs(rel):.4f} rad/s)")
    sc_report("K02-P1", 0.050, 0.200, 120, 40.0)
    sc_report("K02-P2", 0.075, 0.300, 30, rpm(600))
    print("-- K03")
    csl_report("K03-W1 (station machine)", d_, 0.100, L_, ell, 120, wS)
    csl_report("K03-W2", 0.240, 0.090, 0.300, 0.400, 45, rpm(40))
    csl_report("K03-P1", 0.260, 0.110, 0.280, 0.400, 230, 4.0)
    csl_report("K03-P2", 0.160, 0.060, 0.220, 0.320, 315, rpm(60))
    csl_report("K03-F14 (the K03-P2 machine at another angle)", 0.160, 0.060, 0.220, 0.320, 300, rpm(60))
    csl_report("K03-F19 (station machine, motor reversed)", d_, 0.100, L_, ell, 30, -wS)
    print("-- K04")
    s = sc_rates(r_, l_, 30 * DEG, 100.0)
    I24 = line_x(s["A"], s["B"], (0, 0), (0, 1))
    I13 = line_x((0, 0), s["A"], s["B"], add(s["B"], (0, 1)))
    print(f"[K04-W1 (engine, 30 deg, 100 rad/s)] I24 is {abs(I24[1])*1e3:.2f} mm from O on the line at right angles to the stroke: piston speed {100.0*abs(I24[1]):.4f} m/s; I13=({I13[0]*1e3:.2f}, {I13[1]*1e3:.2f}) mm, A to I13 {norm(sub(s['A'], I13))*1e3:.2f} mm, rod speed {norm(s['vA'])/norm(sub(s['A'], I13)):.4f} rad/s")
    r = fourbar_rates(a, b, c, g, 300 * DEG, 10.0, branch=OPEN)
    I24 = line_x(r["A"], r["B"], (0, 0), (g, 0))
    print(f"[K04-W2 (four-bar rig, 300 deg, 10 rad/s)] I24 is {I24[0]*1e3:.2f} mm from O2 and {abs(I24[0]-g)*1e3:.2f} mm from O4 on the frame line: w4 = 10 x {I24[0]*1e3:.2f}/{abs(I24[0]-g)*1e3:.2f} = {10.0*abs(I24[0]/(I24[0]-g)):.4f} rad/s (loop method {abs(r['w4']):.4f})")
    r = fourbar_rates(0.050, 0.120, 0.100, 0.150, 45 * DEG, 8.0, branch=+1)
    I24 = line_x(r["A"], r["B"], (0, 0), (0.150, 0))
    print(f"[K04-P1 (four-bar 50,120,100,150 at 45 deg, 8 rad/s)] I24 at x={I24[0]*1e3:.2f} mm from O2: w4 = {8.0*I24[0]/(I24[0]-0.150):+.4f} rad/s (loop method {r['w4']:+.4f})")
    note("vel", 8.0 * I24[0] / (I24[0] - 0.150), r["w4"], 8.0)
    print(f"[K04-P2 (wheel radius 0.3 m rolling at 2 m/s)] w = {2/0.3:.4f} rad/s; top of the rim {2*2:.1f} m/s; a rim point level with the centre {2*math.sqrt(2):.4f} m/s; centres for 4 links {4*3//2}, for 6 links {6*5//2}")
    print("-- K05")
    fourbar_report("K05-W1 (four-bar rig, folded stop)", a, b, c, g, 240, 10.0, branch=OPEN)
    fourbar_report("K05-W2", 0.050, 0.120, 0.100, 0.150, 45, 8.0, branch=+1)
    fourbar_report("K05-P1 (crank speeding up)", 0.050, 0.120, 0.100, 0.150, 45, 8.0, branch=+1, al2=20.0)
    fourbar_report("K05-P2", 0.040, 0.110, 0.080, 0.120, 70, 12.0, branch=+1)
    print("-- K06")
    sc_report("K06-W1 (station machine)", r_, l_, 45, 100.0)
    sc_report("K06-W2", 0.060, 0.240, 60, rpm(300))
    sc_report("K06-P1", 0.050, 0.200, 120, 40.0)
    sc_report("K06-P2 (crank speeding up)", 0.050, 0.200, 120, 40.0, al=200.0)
    print("-- K07")
    csl_report("K07-W1 (station machine)", d_, 0.100, L_, ell, 30, wS)
    csl_report("K07-W2", 0.240, 0.090, 0.300, 0.400, 45, rpm(40))
    csl_report("K07-P1", 0.260, 0.110, 0.280, 0.400, 230, 4.0)
    print(f"    K07-P2 turning arm: w = -3 rad/s (clockwise), block moving inward at 0.4 m/s, 0.25 m out: Coriolis magnitude {2 * 3 * 0.4:.2f} m/s2, arm-point normal part {3 * 3 * 0.25:.2f} m/s2")

    print("=" * 100)
    print(f"Largest relative disagreement between the two methods: velocity-level {WORST['vel']:.2e}, acceleration-level {WORST['acc']:.2e}")
