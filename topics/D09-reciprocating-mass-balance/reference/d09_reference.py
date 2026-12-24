"""D09 reciprocating mass balance: topic-local reference numbers.

Standard library only. Shares no code with the application, with the chapter
script (chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py) or with any
other topic script. Every quantity is computed by two or more independent routes
and the largest disagreement per quantity is printed in section 9.

Run:  py -3.11 -B d09_reference.py > d09_reference_output.txt

Frame (plan rule YC3, convention D-xy-ccw-v1 with +z along the crankshaft):
O at the crank centre, +x along the stroke from the shaft toward the piston,
theta counter-clockwise from +x, theta = 0 at the extended stop. Forces are the
forces of the moving parts on the frame (the engine block); along the stroke
positive away from the shaft. Couples are about +y through the plane z = 0.
"""

import cmath
import math
import random
import sys

sys.stdout.reconfigure(newline="\n")

RAD = math.pi / 180.0
RPM = math.pi / 30.0
ZERO = 1e-12
RT = 0.005
W = 61

DIS = {}          # quantity -> list of (case, relative disagreement)
CHECKS = []       # answer-rule checks: (label, ok)


def out(label, value):
    print(f"  {label:<{W - 2}} {value}")


def head(text):
    print("-" * 78)
    print(text)
    print("-" * 78)


def full(x):
    return repr(float(x))


def s6(x):
    return f"{x:.6g}"


def ang(t):
    """Angle in degrees for display: 0 when within 1e-3 deg of 0 or 360."""
    a = (t / RAD) % 360
    return 0.0 if a < 1e-3 or a > 360 - 1e-3 else a


def dis(quantity, case, a, b, scale):
    scale = scale if scale > 0 else 1.0
    DIS.setdefault(quantity, []).append((case, abs(a - b) / scale))


# ---------------------------------------------------------------------------
# Kinematics and the force of one cylinder (three routes)
# ---------------------------------------------------------------------------

def x_pos(r, l, th):
    """Piston position from O, in-line slider-crank (M04, positive branch)."""
    return r * math.cos(th) + math.sqrt(l * l - (r * math.sin(th)) ** 2)


def acc_closed(r, l, w, th):
    """Route closed: the exact piston acceleration, steady crank."""
    n = l / r
    s2 = math.sin(th) ** 2
    return -r * w * w * (math.cos(th) + (n * n * math.cos(2 * th) + s2 * s2) / (n * n - s2) ** 1.5)


def acc_fd(r, l, w, th, h=1e-3):
    """Route fd: five-point second difference of the position in theta."""
    f = [x_pos(r, l, th + k * h) for k in (-2, -1, 0, 1, 2)]
    d2 = (-f[0] + 16 * f[1] - 30 * f[2] + 16 * f[3] - f[4]) / (12 * h * h)
    return w * w * d2


def force_exact(m, r, l, w, th):
    """Force of one cylinder's reciprocating mass on the frame along +x: -m a."""
    return -m * acc_closed(r, l, w, th)


def harmonics_series(m, r, l, w, kmax=8):
    """Route series: harmonics of -m a from the binomial series of the position.

    x = r cos t + l sqrt(1 - lam^2 sin^2 t), lam = r/l. Coefficient of cos 2q t
    in sqrt(1 - u), u = lam^2 sin^2 t, is sum_j b_j lam^2j 2 (-1)^q C(2j, j-q)/4^j
    (q >= 1). The force harmonic of order k is m w^2 k^2 x_k.
    """
    lam2 = (r / l) ** 2
    b = [1.0]
    for j in range(1, 4000):
        b.append(b[-1] * (j - 1.5) / j)
    res = {1: m * w * w * r}
    for k in range(2, kmax + 1, 2):
        q = k // 2
        tot = 0.0
        terms = []
        for j in range(q, 4000):
            t = b[j] * lam2 ** j * 2 * (-1) ** q * math.comb(2 * j, j - q) / 4 ** j
            terms.append(t)
            if abs(t) < 1e-22 and j > q + 5:
                break
        tot = math.fsum(terms)
        res[k] = m * w * w * k * k * l * tot
    for k in range(3, kmax + 1, 2):
        res[k] = 0.0
    return res


def harmonics_trap(m, r, l, w, kmax=8, npts=4096):
    """Route trap: Fourier coefficients of the closed-form force, trapezoid rule."""
    vals = [force_exact(m, r, l, w, 2 * math.pi * i / npts) for i in range(npts)]
    res = {}
    for k in range(1, kmax + 1):
        res[k] = 2.0 / npts * math.fsum(v * math.cos(2 * math.pi * k * i / npts) for i, v in enumerate(vals))
    return res


def golden_max(f, a, b, it=200):
    g = (math.sqrt(5) - 1) / 2
    c, d = b - g * (b - a), a + g * (b - a)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc > fd:
            b, d, fd = d, c, fc
            c = b - g * (b - a)
            fc = f(c)
        else:
            a, c, fc = c, d, fd
            d = a + g * (b - a)
            fd = f(d)
    t = (a + b) / 2
    return t, f(t)


def turn_max(f, scale=None, n=3600):
    """Largest of f over a turn: grid of n points, then golden-section refinement.

    With a scale, the angle follows the tie rule of SSOT 2.5: of the angles in
    [0, 2 pi) whose value is within 1e-9 * scale of the largest, the smallest
    (0 when f does not vary by more than that). Without a scale only the value
    is meant to be used.
    """
    h = 2 * math.pi / n
    g = [f(2 * math.pi * i / n) for i in range(n)]
    top = max(g)
    if scale is None:
        best = g.index(top)
        t, v = golden_max(f, (best - 1) * h, (best + 1) * h)
        return t % (2 * math.pi), v
    tie = 1e-9 * scale
    if top - min(g) <= tie:
        return 0.0, top
    near = top - 1e-3 * max(abs(top), scale)
    found = []
    for i in range(n):
        if g[i] >= near and g[i] >= g[i - 1] and g[i] >= g[(i + 1) % n]:
            t, v = golden_max(f, (i - 1) * h, (i + 1) * h)
            t %= 2 * math.pi
            found.append((0.0 if t < 1e-6 or t > 2 * math.pi - 1e-6 else t, v))
    best = max(v for _, v in found)
    return min(t for t, v in found if v >= best - tie), best


# ---------------------------------------------------------------------------
# One cylinder
# ---------------------------------------------------------------------------

def cylinder(name, m, r, l, w, angles=(), c=None, rc=None, quiet=False):
    key = name.split()[0].rstrip(":")
    n = l / r
    P = m * r * w * w
    S = P / n
    hs = harmonics_series(m, r, l, w)
    h40 = harmonics_series(m, r, l, w, kmax=40)
    ht = harmonics_trap(m, r, l, w)
    for k in (1, 2, 4, 6, 8):
        dis("exact harmonic amplitudes", key, hs[k], ht[k], P if P else 1)
    F0 = force_exact(m, r, l, w, 0.0)
    F180 = force_exact(m, r, l, w, math.pi)
    # stops by the closed rule P (1 + 1/n), -P (1 - 1/n)
    if P:
        dis("exact force at the stops", key, F0, P * (1 + 1 / n), P)
        dis("exact force at the stops", key, F180, -P * (1 - 1 / n), P)
    gap = lambda t: abs(force_exact(m, r, l, w, t) - P * math.cos(t) - S * math.cos(2 * t))
    tg, vg = turn_max(gap, P)
    if not quiet:
        print(name)
        out("r, l mm; n = l / r; m_R kg", f"{r*1000:g}, {l*1000:g}; {n:.6g}; {m:g}")
        out("omega rad/s (full); rev/min", f"{full(w)}; {w/RPM:.6g}")
        out("primary amplitude P = m r w^2, N (full; 6 s.f.)", f"{full(P)}; {s6(P)}")
        out("secondary amplitude S = P / n, N (full; 6 s.f.)", f"{full(S)}; {s6(S)}")
        out("exact force at 0 deg (extended stop), N (full; 6 s.f.)", f"{full(F0)}; {s6(F0)}")
        out("exact force at 180 deg (folded stop), N (full; 6 s.f.)", f"{full(F180)}; {s6(F180)}")
        out("exact harmonics 1, 2, 4, 6, 8 (signed, N, 6 s.f.)",
            ", ".join(s6(hs[k]) for k in (1, 2, 4, 6, 8)))
        out("exact 2nd harmonic (full) against S", f"{full(hs[2])} against {s6(S)}")
        out("odd harmonics 3, 5, 7 (trapezoid, N)", ", ".join(f"{ht[k]:.1e}" for k in (3, 5, 7)))
        out("largest |exact - (P cos + S cos 2)| N; at deg; % of P",
            f"{s6(vg)}; {ang(tg):.4g}; {s6(100*vg/P) if P else 'n/a'}")
    res = dict(n=n, P=P, S=S, H=hs, F0=F0, F180=F180, gap=vg, gapang=tg / RAD, at={})
    for a in angles:
        th = a * RAD
        fe = force_exact(m, r, l, w, th)
        ff = -m * acc_fd(r, l, w, th)
        dis("exact force (closed against fd, 1e-9 expected)", key, fe, ff, P if P else 1)
        fh = math.fsum(h40[k] * math.cos(k * th) for k in range(1, 41))
        dis("exact force (closed against harmonic sum to 40th)", key, fe, fh, P if P else 1)
        pr, se = P * math.cos(th), S * math.cos(2 * th)
        res["at"][a] = dict(exact=fe, pri=pr, sec=se, short=pr + se)
        if not quiet:
            out(f"at {a:g} deg: exact; primary; secondary; P + S sum, N",
                f"{s6(fe)}; {s6(pr)}; {s6(se)}; {s6(pr+se)}")
            if P:
                out(f"at {a:g} deg: exact (full); short form misses, % of P",
                    f"{full(fe)}; {s6(100*(fe-pr-se)/P)}")
    if c is not None:
        res.update(counterweight(key, m, r, l, w, c, rc, angles, quiet))
    if not quiet:
        print()
    return res


def counterweight(key, m, r, l, w, c, rc, angles, quiet):
    P = m * r * w * w
    S = P * r / l
    along = lambda t: force_exact(m, r, l, w, t) - c * P * math.cos(t)
    across = lambda t: -c * P * math.sin(t)
    # route closed: primary residuals (1 - c) P cos, -c P sin
    pa, pc, pany = (1 - c) * P, c * P, max(1 - c, c) * P
    # route samples: primary residual vector over a turn
    sa = turn_max(lambda t: abs((1 - c) * P * math.cos(t)))[1]
    sc = turn_max(lambda t: abs(c * P * math.sin(t)))[1]
    sany = turn_max(lambda t: math.hypot((1 - c) * P * math.cos(t), c * P * math.sin(t)))[1]
    for a, b in ((pa, sa), (pc, sc), (pany, sany)):
        dis("largest primary residual with a counterweight", key, a, b, P if P else 1)
    ea_t, ea = turn_max(lambda t: abs(along(t)), P)
    ey_t, ey = turn_max(lambda t: abs(across(t)), P)
    en_t, en = turn_max(lambda t: math.hypot(along(t), across(t)), P)
    res = dict(c=c, mcrc=c * m * r, pa=pa, pc=pc, pany=pany, ea=ea, eaang=ea_t / RAD, ey=ey,
               en=en, enang=en_t / RAD, cw={})
    if not quiet:
        out("counterweight share c; m_c r_c = c m_R r, kg mm", f"{c:.6g}; {s6(c*m*r*1e3)}")
        if rc:
            out(f"counterweight mass at {rc*1000:g} mm, kg (full; 6 s.f.)",
                f"{full(c*m*r/rc)}; {s6(c*m*r/rc)}")
        out("largest primary left: along; across; any direction, N",
            f"{s6(pa)}; {s6(pc)}; {s6(pany)}")
        out("largest exact force left: along (deg); across; any (deg), N",
            f"{s6(ea)} ({ang(ea_t):.4g}); {s6(ey)}; {s6(en)} ({ang(en_t):.4g})")
        out("secondary amplitude, unchanged by the counterweight, N", s6(S))
    for a in angles:
        th = a * RAD
        pal = (1 - c) * P * math.cos(th)
        pac = -c * P * math.sin(th)
        # second route: vector sum of the reciprocating primary and the rotating counterweight force
        z = complex(P * math.cos(th), 0) + c * P * cmath.exp(1j * (th + math.pi))
        dis("primary residual at an angle (components, phasor)", key, pal, z.real, P if P else 1)
        dis("primary residual at an angle (components, phasor)", key, pac, z.imag, P if P else 1)
        tot_al = along(th)
        res["cw"][a] = dict(al=pal, ac=pac, res=math.hypot(pal, pac), ang=math.atan2(pac, pal) / RAD % 360,
                            tot=tot_al, totres=math.hypot(tot_al, pac))
        if not quiet:
            out(f"at {a:g} deg: primary left along; across; size, N",
                f"{s6(pal)}; {s6(pac)}; {s6(math.hypot(pal, pac))}")
            out(f"at {a:g} deg: exact force left along; size with across, N",
                f"{s6(tot_al)}; {s6(math.hypot(tot_al, pac))}")
    return res


# ---------------------------------------------------------------------------
# In-line engines
# ---------------------------------------------------------------------------

def sums(alphas, zs, k):
    """Route phasor: complex sums of e^{i k alpha} and z e^{i k alpha}."""
    f = sum(cmath.exp(1j * k * a * RAD) for a in alphas)
    g = sum(z * cmath.exp(1j * k * a * RAD) for a, z in zip(alphas, zs))
    return f, g


def sums_comp(alphas, zs, k):
    """Route comp: compensated component sums."""
    fx = math.fsum(math.cos(k * a * RAD) for a in alphas)
    fy = math.fsum(math.sin(k * a * RAD) for a in alphas)
    gx = math.fsum(z * math.cos(k * a * RAD) for a, z in zip(alphas, zs))
    gy = math.fsum(z * math.sin(k * a * RAD) for a, z in zip(alphas, zs))
    return complex(fx, fy), complex(gx, gy)


def engine(name, m, r, l, w, alphas, zs, quiet=False):
    key = name.split()[0].rstrip(":")
    N = len(alphas)
    P = m * r * w * w
    S = P * r / l
    H = harmonics_series(m, r, l, w)
    Zs = math.fsum(abs(z) for z in zs)
    res = dict(P=P, S=S, N=N)
    for k in (1, 2, 4, 6, 8):
        f, g = sums(alphas, zs, k)
        f2, g2 = sums_comp(alphas, zs, k)
        dis("engine phasor sums (complex, components)", key, abs(f), abs(f2), N)
        dis("engine phasor sums (complex, components)", key, abs(g), abs(g2), Zs if Zs else 1)
        fb = abs(f2) <= ZERO * N
        gb = abs(g2) <= ZERO * Zs
        res[k] = dict(f=f2, g=g2, fb=fb, gb=gb, fang=(cmath.phase(f2) / RAD) % 360 if not fb else None,
                      gang=(cmath.phase(g2) / RAD) % 360 if not gb else None)
    # short-form amplitudes
    A1, A2 = P * abs(res[1]["f"]), S * abs(res[2]["f"])
    C1, C2 = P * abs(res[1]["g"]), S * abs(res[2]["g"])
    if res[1]["fb"]:
        A1 = 0.0
    if res[2]["fb"]:
        A2 = 0.0
    if res[1]["gb"]:
        C1 = 0.0
    if res[2]["gb"]:
        C2 = 0.0
    # route samples: largest of each short-form part over a turn
    sA1 = turn_max(lambda t: abs(math.fsum(P * math.cos(t + a * RAD) for a in alphas)))[1]
    sA2 = turn_max(lambda t: abs(math.fsum(S * math.cos(2 * (t + a * RAD)) for a in alphas)))[1]
    sC1 = turn_max(lambda t: abs(math.fsum(z * P * math.cos(t + a * RAD) for a, z in zip(alphas, zs))))[1]
    sC2 = turn_max(lambda t: abs(math.fsum(z * S * math.cos(2 * (t + a * RAD)) for a, z in zip(alphas, zs))))[1]
    for q, a, b, sc in (("primary force", A1, sA1, N * P), ("secondary force", A2, sA2, N * S),
                        ("primary couple", C1, sC1, Zs * P), ("secondary couple", C2, sC2, Zs * S)):
        dis(f"engine {q} amplitude (phasor, samples)", key, a, b, sc if sc else 1)
    # exact: harmonic amplitudes of the engine and the largest exact force and couple over a turn
    EF = lambda t: math.fsum(force_exact(m, r, l, w, t + a * RAD) for a in alphas)
    EC = lambda t: math.fsum(z * force_exact(m, r, l, w, t + a * RAD) for a, z in zip(alphas, zs))
    ef_t, ef = turn_max(lambda t: abs(EF(t)), P)
    ec_t, ec = turn_max(lambda t: abs(EC(t)), P * Zs if Zs else P)
    # second route for the exact largest: harmonic sum to the 8th order
    if not quiet or key != "sweep":
        H40 = harmonics_series(m, r, l, w, kmax=40)
        EFh = lambda t: math.fsum(H40[k] * (sums_comp(alphas, zs, k)[0] * cmath.exp(1j * k * t)).real
                                  for k in range(1, 41))
        dis("engine exact force at the largest (closed, harmonic sum to 40th)", key, EF(ef_t), EFh(ef_t), N * P if P else 1)
    res.update(A1=A1, A2=A2, C1=C1, C2=C2, ef=ef, efang=ang(ef_t), ec=ec, ecang=ang(ec_t), H=H, Zs=Zs)
    pfull = res[1]["fb"] and res[1]["gb"]
    sfull = res[2]["fb"] and res[2]["gb"]
    res["state"] = {(True, True): "primary and secondary fully balanced",
                    (True, False): "primary fully balanced only",
                    (False, True): "secondary fully balanced only",
                    (False, False): "neither order fully balanced"}[(pfull, sfull)]
    if not quiet:
        print(name)
        out("cylinders; crank angles alpha deg; z mm",
            f"{N}; {', '.join(f'{a:g}' for a in alphas)}; {', '.join(f'{z*1000:g}' for z in zs)}")
        out("each: m_R kg; r, l mm; omega rad/s; P, S N",
            f"{m:g}; {r*1000:g}, {l*1000:g}; {w:.6g}; {s6(P)}, {s6(S)}")
        for k in (1, 2):
            f, g = res[k]["f"], res[k]["g"]
            fa = "0 (balanced)" if res[k]["fb"] else f"{s6(abs(f))} at {res[k]['fang']:.6g} deg"
            ga = "0 (balanced)" if res[k]["gb"] else f"{s6(abs(g)*1000)} mm at {res[k]['gang']:.6g} deg"
            out(f"order {k}: |sum e^(i{k}a)|; |sum z e^(i{k}a)|", f"{fa}; {ga}")
        out("primary force amplitude N (full; 6 s.f.)", f"{full(A1)}; {s6(A1)}")
        out("primary couple amplitude N m (full; 6 s.f.)", f"{full(C1)}; {s6(C1)}")
        out("secondary force amplitude N (full; 6 s.f.)", f"{full(A2)}; {s6(A2)}")
        out("secondary couple amplitude N m (full; 6 s.f.)", f"{full(C2)}; {s6(C2)}")
        out("exact harmonic force amplitudes 1, 2, 4, 6, 8, N",
            ", ".join(s6(abs(H[k]) * abs(res[k]["f"])) if not res[k]["fb"] else "0" for k in (1, 2, 4, 6, 8)))
        out("exact harmonic couple amplitudes 1, 2, 4, 6, 8, N m",
            ", ".join(s6(abs(H[k]) * abs(res[k]["g"])) if not res[k]["gb"] else "0" for k in (1, 2, 4, 6, 8)))
        out("largest exact force over a turn N; at deg", f"{s6(ef)}; {ang(ef_t):.4g}" if ef > ZERO * N * P else "0")
        out("largest exact couple over a turn N m; at deg", f"{s6(ec)}; {ang(ec_t):.4g}" if ec > ZERO * Zs * P else "0")
        out("state", res["state"])
        print()
    return res


def centred(N, pitch):
    return [(i - (N - 1) / 2) * pitch for i in range(N)]


# ---------------------------------------------------------------------------
# Answer rule
# ---------------------------------------------------------------------------

def accept(ans, exp, atol):
    return abs(ans - exp) <= atol + RT * abs(exp)


def check(label, ans, exp, atol, want):
    ok = accept(ans, exp, atol) == want
    CHECKS.append((label, ok))
    out(label, ("accepted" if accept(ans, exp, atol) else "rejected") + ("" if ok else "  <-- NOT AS INTENDED"))


# ===========================================================================
print("D09 reciprocating mass balance: topic-local reference (d09_reference.py)")
print("Python", sys.version.split()[0], "; standard library only; deterministic")
print()

head("1. PRESET AND EXPERIMENT (fixtures D09-F1 to D09-F9)")
pre = cylinder("Preset: the D01 engine rig, one cylinder", 0.8, 0.040, 0.140, 100.0,
               angles=(0, 30, 60, 90, 120, 150, 180, 270))
print("A001 two harmonics: cursor values every 30 deg (exact, primary, secondary, sum, N)")
for a in range(0, 361, 30):
    th = a * RAD
    fe = force_exact(0.8, 0.04, 0.14, 100.0, th)
    pr, se = 320.0 * math.cos(th), 320.0 / 3.5 * math.cos(2 * th)
    out(f"{a:3d} deg", f"{fe:9.3f}; {pr:9.3f}; {se:8.3f}; {pr+se:9.3f}")
print()
print("A002 counterweight shares on the preset (exact force includes every harmonic)")
cws = {}
for c in (0.0, 0.5, 2.0 / 3.0, 1.0):
    cws[c] = counterweight(f"A002c{c:.3f}", 0.8, 0.04, 0.14, 100.0, c, None, (), True)
    out(f"c = {c:.4g}: largest primary along / across / any, N",
        f"{s6(cws[c]['pa'])} / {s6(cws[c]['pc'])} / {s6(cws[c]['pany'])}")
    out(f"c = {c:.4g}: largest exact along / across / any, N",
        f"{s6(cws[c]['ea'])} / {s6(cws[c]['ey'])} / {s6(cws[c]['en'])}")
c5 = 0.5
spread = [math.hypot(0.5 * 320 * math.cos(t * RAD), 0.5 * 320 * math.sin(t * RAD)) for t in range(360)]
out("c = 0.5: size of the primary left, least and largest over a turn, N", f"{min(spread):.6g}, {max(spread):.6g}")
ph = [math.atan2(-0.5 * 320 * math.sin(t * RAD), 0.5 * 320 * math.cos(t * RAD)) / RAD % 360 for t in (0, 90)]
out("c = 0.5: direction of the primary left at crank 0 and 90 deg", f"{ph[0]:.6g}, {ph[1]:.6g} (turns the other way)")
print()
print("A002 residual harmonics before and after (along the stroke unless stated), N")
for c in (0.0, 0.5, 2.0 / 3.0, 1.0):
    h = pre["H"]
    out(f"c = {c:.4g}: 1st along; 1st across; 2nd; 4th; 6th",
        f"{s6((1-c)*320)}; {s6(c*320)}; {s6(h[2])}; {s6(abs(h[4]))}; {s6(abs(h[6]))}")
print()
print("A003 engines: the preset cylinder, pitch 100 mm, z measured from the centre plane")
E = {}
for nm, al in (("one", [0]), ("two", [0, 180]), ("three", [0, 120, 240]), ("four", [0, 180, 180, 0]),
               ("six", [0, 240, 120, 120, 240, 0])):
    E[nm] = engine(f"A003-{nm} cylinders", 0.8, 0.04, 0.14, 100.0, al, centred(len(al), 0.100))

print("Diagrams (A003): phasor arrows of unit length at alpha (primary) and 2 alpha (secondary)")
for nm in ("two", "three", "four", "six"):
    al = {"two": [0, 180], "three": [0, 120, 240], "four": [0, 180, 180, 0], "six": [0, 240, 120, 120, 240, 0]}[nm]
    out(f"{nm}: directions at alpha; at 2 alpha (deg)",
        f"{', '.join(f'{a % 360:g}' for a in al)}; {', '.join(f'{(2*a) % 360:g}' for a in al)}")
print()
print("Speed and mass scaling (preset)")
p2 = cylinder("scale200", 0.8, 0.04, 0.14, 200.0, quiet=True)
out("200 rad/s: P, S, exact at 0 deg, N; ratio to 100 rad/s", f"{s6(p2['P'])}, {s6(p2['S'])}, {s6(p2['F0'])}; {p2['F0']/pre['F0']:.12g}")
p3 = cylinder("scale2m", 1.6, 0.04, 0.14, 100.0, quiet=True)
out("1.6 kg: exact at 0 deg, N; ratio to 0.8 kg", f"{s6(p3['F0'])}; {p3['F0']/pre['F0']:.12g}")
print()

head("2. STARTER HAND-CHECK (fixture D09-F0)")
f0 = cylinder("F0 starter: m 2 kg, r 50 mm, l 200 mm, 10 rad/s", 2.0, 0.050, 0.200, 10.0, angles=(0, 90, 180))
out("starter stated: primary 10 N, secondary 2.5 N; computed short form", f"{s6(f0['P'])} N, {s6(f0['S'])} N -> correct")
out("exact second harmonic (full; 8 s.f.)", f"{full(f0['H'][2])}; {f0['H'][2]:.8g}")
out("exact second harmonic is larger than S by, %", s6(100 * (f0['H'][2] / f0['S'] - 1)))
print()

head("3. BOUNDARY, DEGENERATE AND PROPERTY CASES (fixtures D09-F10 to D09-F21)")
z0 = cylinder("F10 no reciprocating mass", 0.0, 0.04, 0.14, 100.0, angles=(0, 90), quiet=True)
out("F10 m_R = 0: P, S, exact at 0 and 90 deg, N", f"{z0['P']}, {z0['S']}, {z0['at'][0]['exact']}, {z0['at'][90]['exact']}")
z1 = cylinder("F11 at rest", 0.8, 0.04, 0.14, 0.0, angles=(0, 90), quiet=True)
out("F11 omega = 0: P, S, exact at 0 and 90 deg, N", f"{z1['P']}, {z1['S']}, {z1['at'][0]['exact']}, {z1['at'][90]['exact']}")
e1 = E["one"]
out("F12 one cylinder at z = 0: couples (primary, secondary), N m", f"{e1['C1']}, {e1['C2']}; state: {e1['state']}")
# F13: phase shift invariance
e4s = engine("F13 four, every alpha + 37 deg", 0.8, 0.04, 0.14, 100.0, [37, 217, 217, 37], centred(4, 0.1), quiet=True)
out("F13 every crank angle + 37 deg: change of the four amplitudes (N, N m)",
    f"{max(abs(e4s[q]-E['four'][q]) for q in ('A1','A2','C1','C2')):.1e}")
e3r = engine("F14 three, order reversed", 0.8, 0.04, 0.14, 100.0, [240, 120, 0], centred(3, 0.1), quiet=True)
out("F14 three cylinders in reverse order: change of the four amplitudes",
    f"{max(abs(e3r[q]-E['three'][q]) for q in ('A1','A2','C1','C2')):.1e}")
# F15: couple about another plane when the force is not balanced (W2 geometry, preset cylinder)
w2a = [0, 90]
for zr in (0.0, -0.06, 0.06):
    e = engine(f"F15 ref{zr}", 0.8, 0.04, 0.14, 100.0, w2a, [z - zr for z in (-0.06, 0.06)], quiet=True)
    out(f"F15 cranks 0, 90, pitch 120: about z = {zr*1000:g} mm: primary couple N m", f"{s6(e['C1'])}")
e = engine("F15 ref4", 0.8, 0.04, 0.14, 100.0, [0, 180, 180, 0], [z + 0.3 for z in centred(4, 0.1)], quiet=True)
out("F15 four cylinders about a plane 300 mm away: primary couple N m", f"{e['C1']}")
# F16: c = 0.5, size constant
out("F16 c = 0.5: primary left least and largest over a turn N", f"{min(spread):.6g}, {max(spread):.6g}")
# F17: near the lower end of n (r 120 mm, l 150 mm, n 1.25)
lo = cylinder("F17 short rod: r 120 mm, l 150 mm (n 1.25), 0.8 kg, 100 rad/s", 0.8, 0.120, 0.150, 100.0, angles=(90,))
# F18: upper domain (50 kg, r 120 mm, l 300 mm, 1000 rad/s)
hi = cylinder("F18 upper domain: 50 kg, r 120 mm, l 300 mm, 1000 rad/s", 50.0, 0.120, 0.300, 1000.0, angles=(0,))
# F19: eight cylinders 0,180,90,270,270,90,180,0 pitch 100
e8 = engine("F19 eight cylinders, cranks 0, 180, 90, 270, 270, 90, 180, 0, pitch 100 mm", 0.8, 0.04, 0.14, 100.0,
            [0, 180, 90, 270, 270, 90, 180, 0], centred(8, 0.1))
# F20: trapezoid grid convergence for the model's harmonics
for npts in (360, 720, 4096):
    ht = harmonics_trap(0.8, 0.120, 0.150, 100.0, npts=npts)
    hs = harmonics_series(0.8, 0.120, 0.150, 100.0)
    out(f"F20 n 1.25: trapezoid on {npts} points against the series, worst harmonic, of P",
        f"{max(abs(ht[k]-hs[k]) for k in (1,2,4,6,8))/(0.8*0.12*1e4):.1e}")
    ht = harmonics_trap(0.8, 0.04, 0.14, 100.0, npts=npts)
    hs = harmonics_series(0.8, 0.04, 0.14, 100.0)
    out(f"F20 preset: trapezoid on {npts} points against the series, worst harmonic, of P",
        f"{max(abs(ht[k]-hs[k]) for k in (1,2,4,6,8))/320:.1e}")
# F21: the short-form error over a turn for n = 2.5, 3.5, 5 (as K06)
for ll in (0.100, 0.140, 0.200):
    rr = cylinder(f"F21n{ll}", 0.8, 0.04, ll, 100.0, quiet=True)
    out(f"F21 rod {ll*1000:g} mm (n {ll/0.04:g}): largest short-form error, % of P; at deg",
        f"{s6(100*rr['gap']/rr['P'])}; {rr['gapang']:.4g}")
print()

head("4. SOLVED PROBLEMS (D09-P001 to D09-P008)")
P001 = cylinder("P001 (plan W1): r 60 mm, l 240 mm, 2.4 kg, 600 rev/min, c = 2/3, crank at 30 deg",
                2.4, 0.060, 0.240, 600 * RPM, angles=(30,), c=2.0 / 3.0, rc=0.080)
P002 = cylinder("P002: r 50 mm, l 200 mm, 1.6 kg, 1500 rev/min, c = 0.6 at 80 mm, crank at 45 deg",
                1.6, 0.050, 0.200, 1500 * RPM, angles=(45,), c=0.6, rc=0.080)
b002 = counterweight("P002before", 1.6, 0.05, 0.2, 1500 * RPM, 0.0, None, (45,), True)
out("P002 before (c = 0): largest exact any direction N; primary along N", f"{s6(b002['en'])}; {s6(b002['pa'])}")
b5 = counterweight("P002half", 1.6, 0.05, 0.2, 1500 * RPM, 0.5, None, (), True)
out("P002 with c = 0.5: largest primary left in any direction N", s6(b5["pany"]))
print()
P003 = engine("P003 (plan W2): cranks 0, 90 deg, pitch 120 mm, 1.5 kg, r 50, l 200 mm, 1200 rev/min",
              1.5, 0.050, 0.200, 1200 * RPM, [0, 90], centred(2, 0.120))
P004 = engine("P004: cranks 0, 120, 240 deg, pitch 150 mm, 1.0 kg, r 40, l 160 mm, 2000 rev/min",
              1.0, 0.040, 0.160, 2000 * RPM, [0, 120, 240], centred(3, 0.150))
P005 = cylinder("P005 (plan P1): r 50 mm, l 225 mm, 1.8 kg, 900 rev/min, crank at 45 deg",
                1.8, 0.050, 0.225, 900 * RPM, angles=(45,))
P006 = cylinder("P006: r 45 mm, l 180 mm, 2.0 kg, 1200 rev/min, c = 0.5 at 60 mm, crank at 120 deg",
                2.0, 0.045, 0.180, 1200 * RPM, angles=(120,), c=0.5, rc=0.060)
P007 = engine("P007 (plan P2): cranks 0, 180, 180, 0, pitch 110 mm, 1.2 kg, r 45, l 160 mm, 3000 rev/min",
              1.2, 0.045, 0.160, 3000 * RPM, [0, 180, 180, 0], centred(4, 0.110))
P008 = engine("P008: cranks 0, 90, 270, 180 deg, pitch 100 mm, 1.0 kg, r 40, l 150 mm, 1800 rev/min",
              1.0, 0.040, 0.150, 1800 * RPM, [0, 90, 270, 180], centred(4, 0.100))
print("Working tables (4 s.f.): cos and sin of alpha and 2 alpha, z, z cos, z sin")
for nm, al, zs in (("P003", [0, 90], centred(2, 0.12)), ("P004", [0, 120, 240], centred(3, 0.15)),
                   ("P007", [0, 180, 180, 0], centred(4, 0.11)), ("P008", [0, 90, 270, 180], centred(4, 0.1))):
    for k in (1, 2):
        cs = [math.cos(k * a * RAD) for a in al]
        sn = [math.sin(k * a * RAD) for a in al]
        cl = lambda v: "0" if abs(v) < 1e-12 else f"{v:.4g}"
        out(f"{nm} order {k}: cos; sin", f"{', '.join(cl(v) for v in cs)}; {', '.join(cl(v) for v in sn)}")
        out(f"{nm} order {k}: z cos mm; z sin mm",
            f"{', '.join(cl(z*1000*v) for z, v in zip(zs, cs))}; {', '.join(cl(z*1000*v) for z, v in zip(zs, sn))}")
print()

head("5. ASSESSMENT ITEMS (D09-P101 to D09-P106)")
P101 = cylinder("P101: r 55 mm, l 220 mm, 1.5 kg, 1000 rev/min, crank at 60 deg", 1.5, 0.055, 0.220, 1000 * RPM, angles=(60,))
P102 = cylinder("P102: r 40 mm, l 120 mm, 1.0 kg, 1500 rev/min, crank at 90 deg", 1.0, 0.040, 0.120, 1500 * RPM, angles=(90,))
out("P102 slip: S taken as P n (N); short form at 90 deg then", f"{s6(P102['P']*3)}; {s6(-P102['P']*3)}")
P103 = cylinder("P103: r 60 mm, l 300 mm, 3.0 kg, 600 rev/min, c = 0.75, crank at 60 deg",
                3.0, 0.060, 0.300, 600 * RPM, angles=(60,), c=0.75)
out("P103 slip: across taken as (1 - c) P sin (N)", s6(0.25 * P103["P"] * math.sin(60 * RAD)))
P104 = cylinder("P104: r 50 mm, l 200 mm, 2.0 kg, 1200 rev/min, c = 0.5, counterweight at 75 mm",
                2.0, 0.050, 0.200, 1200 * RPM, c=0.5, rc=0.075)
out("P104 slip: share 1 (full counterweight): largest left N", s6(P104["P"]))
P105a = engine("P105 before: cranks 0, 180, 0, 180, pitch 90 mm, 1.0 kg, r 45, l 150 mm, 2400 rev/min",
               1.0, 0.045, 0.150, 2400 * RPM, [0, 180, 0, 180], centred(4, 0.090))
P105b = engine("P105 after: cranks 0, 180, 180, 0, pitch 90 mm, the same cylinders",
               1.0, 0.045, 0.150, 2400 * RPM, [0, 180, 180, 0], centred(4, 0.090))
P106 = engine("P106: cranks 0, 120 deg, pitch 100 mm, 1.2 kg, r 40, l 140 mm, 3000 rev/min",
              1.2, 0.040, 0.140, 3000 * RPM, [0, 120], centred(2, 0.100))
out("P106 slip: couple arm taken as the full pitch (N m)", s6(P106["P"] * 0.100 * math.sqrt(3)))
out("P106 slip: primary force taken as 2 P (N)", s6(2 * P106["P"]))
print()

head("6. ANSWER RULE: printed answers accepted, slips rejected (fixture D09-F41)")
check("P001: P 568 N", 568.0, P001["P"], 0.05, True)
check("P001: exact at 30 deg 566 N", 566.0, P001["at"][30]["exact"], 0.05, True)
check("P001: short form 563.4 N offered for the exact force", 563.4, P001["at"][30]["exact"], 0.05, True)
check("P002: across at 45 deg -837 N", -837.0, P002["cw"][45]["ac"], 0.05, True)
check("P101: S 225 N", 225.0, P101["S"], 0.05, True)
check("P101: S slip P n = 3600 N", P101["P"] * 4, P101["S"], 0.05, False)
check("P102: exact at 90 deg", round(P102["at"][90]["exact"], 0), P102["at"][90]["exact"], 0.05, True)
check("P102: short form offered for the exact at 90 deg", P102["at"][90]["short"], P102["at"][90]["exact"], 0.05, False)
check("P102: slip S = P n", -P102["P"] * 3, P102["at"][90]["exact"], 0.05, False)
check("P103: across at 60 deg", round(P103["cw"][60]["ac"], 0), P103["cw"][60]["ac"], 0.05, True)
check("P103: across slip (1 - c) P sin", -0.25 * P103["P"] * math.sin(60 * RAD), P103["cw"][60]["ac"], 0.05, False)
check("P104: share 0.5", 0.5, 0.5, 0.005, True)
check("P104: share 1 offered", 1.0, 0.5, 0.005, False)
check("P104: counterweight mass", round(P104["mcrc"] / 0.075, 3), P104["mcrc"] / 0.075, 0.0005, True)
check("P105: after, secondary force", round(P105b["A2"], -1), P105b["A2"], 0.05, True)
check("P106: primary force P", round(P106["A1"], 0), P106["A1"], 0.05, True)
check("P106: slip 2 P", 2 * P106["P"], P106["A1"], 0.05, False)
check("P106: primary couple", round(P106["C1"], 1), P106["C1"], 0.05, True)
check("P106: slip full pitch", P106["P"] * 0.1 * math.sqrt(3), P106["C1"], 0.05, False)
check("P005: secondary at 45 deg is 0", 0.0, P005["at"][45]["sec"], 0.05, True)
sep = [(nm, 100 * (c["at"][a]["exact"] - c["at"][a]["short"]) / c["at"][a]["exact"])
       for nm, c, a in (("P001", P001, 30), ("P005", P005, 45), ("P101", P101, 60), ("P102", P102, 90))]
for nm, v in sep:
    out(f"{nm}: exact against short form at its angle, % of the exact", s6(v))
out("items behaving as intended", f"{sum(ok for _, ok in CHECKS)} of {len(CHECKS)}")
print()

head("7. WORKING (4 s.f.) FOR THE SOLVED PROBLEMS")
for nm, c, m, r, rpm, a in (("P001", P001, 2.4, 0.06, 600, 30), ("P002", P002, 1.6, 0.05, 1500, 45),
                             ("P005", P005, 1.8, 0.05, 900, 45), ("P006", P006, 2.0, 0.045, 1200, 120),
                             ("P101", P101, 1.5, 0.055, 1000, 60), ("P102", P102, 1.0, 0.04, 1500, 90),
                             ("P103", P103, 3.0, 0.06, 600, 60)):
    w = rpm * RPM
    out(f"{nm}: n; omega rad/s; omega^2; m r kg m; P; S",
        f"{c['n']:.4g}; {w:.4g}; {w*w:.4g}; {m*r:.4g}; {c['P']:.4g}; {c['S']:.4g}")
    out(f"{nm}: cos, sin at {a} deg; cos 2a", f"{math.cos(a*RAD):.4g}, {math.sin(a*RAD):.4g}; {math.cos(2*a*RAD):.4g}")
print()

head("8. RANDOM PROPERTY SWEEP (seeded)")
rng = random.Random(9)
worst = {"phase": 0.0, "reverse": 0.0, "stops": 0.0, "first": 0.0}
for _ in range(100):
    r = rng.uniform(0.02, 0.12)
    l = rng.uniform(r * 1.2, 0.30) if r * 1.2 < 0.30 else 0.30
    m = rng.uniform(0.1, 5.0)
    w = rng.uniform(1.0, 500.0)
    N = rng.randint(1, 8)
    al = [rng.choice(range(0, 360, 15)) for _ in range(N)]
    zs = centred(N, rng.uniform(0.05, 0.2))
    e = engine("sweep", m, r, l, w, al, zs, quiet=True)
    sh = rng.uniform(0, 360)
    e2 = engine("sweep", m, r, l, w, [a + sh for a in al], zs, quiet=True)
    e3 = engine("sweep", m, r, l, w, al[::-1], [-z for z in zs[::-1]], quiet=True)
    sc = N * e["P"]
    worst["phase"] = max(worst["phase"], max(abs(e[q] - e2[q]) for q in ("A1", "A2")) / sc)
    worst["reverse"] = max(worst["reverse"], max(abs(e[q] - e3[q]) for q in ("A1", "A2")) / sc)
    h = harmonics_series(m, r, l, w)
    worst["first"] = max(worst["first"], abs(h[1] - m * r * w * w) / (m * r * w * w))
    t = rng.uniform(0, 2 * math.pi)
    worst["stops"] = max(worst["stops"], abs(force_exact(m, r, l, w, t) + m * acc_fd(r, l, w, t)) / (m * r * w * w))
out("100 random engines: crank angles all shifted, change of force amplitudes, of N P", f"{worst['phase']:.1e}")
out("100 random engines: order reversed (z -> -z), change of force amplitudes", f"{worst['reverse']:.1e}")
out("100 random cylinders: first exact harmonic minus m r w^2, relative", f"{worst['first']:.1e}")
out("100 random cylinders: exact force closed against fd at a random angle, of P", f"{worst['stops']:.1e}")
print()

head("9. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the named scale)")
print("  Each quantity is compared in every case where it occurs; the worst case is named.")
allv = []
for q in sorted(DIS):
    rows = DIS[q]
    case, v = max(rows, key=lambda t: t[1])
    allv.append((q, v))
    out(f"{q[:44]:<44} {len(rows):4d} cases; worst", f"{v:.1e} ({case})")
tight = [v for q, v in allv if "fd" not in q and "harmonic sum" not in q]
out(f"{sum(len(v) for v in DIS.values())} comparisons in {len(DIS)} quantities; largest exact-route", f"{max(tight):.1e}")
print()

head("10. VALUES CITED FROM THE CHAPTER OUTPUT (ch06_d07_d12_reference_output.txt)")
w1 = P001
CH = [
    (152, "preset P", pre["P"]), (153, "preset S", pre["S"]), (154, "preset exact 0", pre["F0"]),
    (155, "preset exact 180", pre["F180"]), (156, "largest gap (4 s.f.)", pre["gap"], "%.4g"),
    (156, "angle of the largest gap", pre["gapang"], "%.4g"),
    (157, "gap % of P (4 s.f.)", 100 * pre["gap"] / pre["P"], "%.4g"),
    (158, "harmonic 1", pre["H"][1]), (158, "harmonic 2", pre["H"][2]), (158, "harmonic 4", abs(pre["H"][4])),
    (158, "harmonic 6", abs(pre["H"][6])),
    (162, "c0 along", cws[0.0]["pa"]), (162, "c0 any", cws[0.0]["pany"]),
    (163, "c.5 along", cws[0.5]["pa"]), (163, "c.5 across", cws[0.5]["pc"]), (163, "c.5 any", cws[0.5]["pany"]),
    (164, "c2/3 along", cws[2 / 3]["pa"]), (164, "c2/3 across", cws[2 / 3]["pc"]), (164, "c2/3 any", cws[2 / 3]["pany"]),
    (165, "c1 across", cws[1.0]["pc"]), (165, "c1 any", cws[1.0]["pany"]),
    (169, "two primary couple", E["two"]["C1"]), (170, "two secondary force", E["two"]["A2"]),
    (172, "three primary couple", E["three"]["C1"]), (173, "three secondary couple", E["three"]["C2"]),
    (176, "four secondary force", E["four"]["A2"]),
    (183, "W1 P", w1["P"]), (184, "W1 S", w1["S"]), (185, "W1 exact 0", w1["F0"]), (186, "W1 exact 180", w1["F180"]),
    (187, "W1 primary 30", w1["at"][30]["pri"]), (188, "W1 secondary 30", w1["at"][30]["sec"]),
    (189, "W1 exact 30", w1["at"][30]["exact"]), (189, "W1 sum 30", w1["at"][30]["short"]),
    (190, "W1 counterweight kg mm", w1["mcrc"] * 1000), (191, "W1 along 30", w1["cw"][30]["al"]),
    (192, "W1 across 30", w1["cw"][30]["ac"]), (193, "W1 largest", w1["pany"]),
    (197, "W2 primary force", P003["A1"]), (197, "W2 primary couple", P003["C1"]),
    (198, "W2 secondary couple", P003["C2"]),
    (202, "P1 P", P005["P"]), (203, "P1 S", P005["S"]), (204, "P1 exact 0", P005["F0"]),
    (205, "P1 exact 180", P005["F180"]), (206, "P1 primary 45", P005["at"][45]["pri"]),
    (207, "P1 sum 45", P005["at"][45]["short"]), (207, "P1 exact 45", P005["at"][45]["exact"]),
    (212, "P2 secondary force", P007["A2"]),
    (476, "starter P", f0["P"]), (476, "starter S", f0["S"]),
]
with open("../../../chapters/CH06-dynamics/reference/ch06_d07_d12_reference_output.txt", encoding="utf-8") as fh:
    chl = fh.read().split("\n")
same = 0
for item in CH:
    ln, label, v = item[:3]
    text = chl[ln - 1]
    tok = item[3] % v if len(item) > 3 else s6(v)
    ok = tok in text
    same += ok
    out(f"ch:L{ln} {label}", f"{tok} {'same' if ok else 'DIFFERENT: ' + text.strip()[-40:]}")
ex = chl[476].strip().split()[-1]
ok = f"{f0['H'][2]:.8g}" == ex
same += ok
out("ch:L477 starter exact second harmonic (8 s.f.)", f"{f0['H'][2]:.8g} {'same' if ok else 'DIFFERENT'}")
out("cited chapter values printing the same digits", f"{same} of {len(CH) + 1}")
print()

head("11. QUERY OF THE PRESET FOUR-CYLINDER ENGINE AT CRANK ANGLES (fixture D09-F42)")
al4, z4 = [0, 180, 180, 0], centred(4, 0.1)
for a in (0, 45, 90, 360):
    th = a * RAD
    fx = math.fsum(force_exact(0.8, 0.04, 0.14, 100.0, th + q * RAD) for q in al4)
    my = math.fsum(z * force_exact(0.8, 0.04, 0.14, 100.0, th + q * RAD) for q, z in zip(al4, z4))
    pri = math.fsum(320.0 * math.cos(th + q * RAD) for q in al4)
    sec = math.fsum(320.0 / 3.5 * math.cos(2 * (th + q * RAD)) for q in al4)
    out(f"crank {a} deg: exact force N; primary; secondary; exact couple N m",
        f"{full(fx)}; {pri:.1e}; {s6(sec)}; {my:.1e}")
d = abs(math.fsum(force_exact(0.8, 0.04, 0.14, 100.0, 2 * math.pi + q * RAD) for q in al4) -
        math.fsum(force_exact(0.8, 0.04, 0.14, 100.0, q * RAD) for q in al4))
out("seam: direct evaluation at 2 pi differs from 0 by, N", f"{d:.1e}")
