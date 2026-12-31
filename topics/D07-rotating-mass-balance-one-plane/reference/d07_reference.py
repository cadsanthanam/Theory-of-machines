#!/usr/bin/env python3
"""D07 Rotating mass balance: one plane. Topic-local independent reference numbers.

Topic specification: topics/D07-rotating-mass-balance-one-plane/SSOT.md (written for revision 0.2,
draft; section 10 of the output was appended for revision 0.3 and section 11 for revision 0.4, so no
d07:Ln citation of an earlier revision has moved). Revision 0.4 also changed two printed lines that were
wrong, in place: line 1 (the revision it names) and the P106 line of section 7 (the lesson prints
1007 rev/min, not 1010).
Chapter plan: chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md (draft 1.0), section 6.1.
make_fixtures.py imports this file (its printing captured) to write ../draft/fixtures.json.

Python 3.11 standard library only. This file imports, copies and calls nothing from the
application, from the chapter reference script or from any other script of the repository.
It reads no file. It prints every fixture value and every answer of the topic specification
at full precision (Python's shortest round-trip form), finds each quantity by two independent
routes where the physics allows, and checks that the chapter output prints the same digits for
every value the topic specification cites from it.

Routes (named in each comparison):
  cart     Cartesian components: m r cos(theta) and m r sin(theta) summed with math.fsum
  polar    the triangle rule: arrows added one at a time in polar form (law of cosines for the
           size, the angle of the new side for the direction), the arithmetic of a drawn polygon
  samples  the rotating pull of every mass rebuilt at 720 rotor angles over one turn
  moment   the weight moment of every mass about the axis summed at the rotor angle
  bisect   the rest position of the disc on knife edges found by bisection of that moment
  ratio    a force at a new speed from the force at a known speed and the square of the ratio

Conventions (topic SSOT 2.1): SI inside; the rotor frame of plan rule YC1: angles theta of a
mass measured on the disc from its reference mark, counter-clockwise seen from the +z end;
the rotor angle phi turns the disc counter-clockwise; gravity along -y in the end view for the
knife-edge test. Standard gravity 9.80665 m/s^2. The force printed is the force of the disc on
its bearings (equal and opposite to the force of the bearings on the disc).

Run from this folder (Windows):  py -3.11 -B d07_reference.py > d07_reference_output.txt
Elsewhere:                        python3 -B d07_reference.py > d07_reference_output.txt
Output is plain ASCII with line-feed endings and is deterministic.
"""
import cmath
import contextlib
import io
import itertools
import math
import random
import sys

try:
    sys.stdout.reconfigure(newline="\n")
except AttributeError:  # pragma: no cover - older interpreters
    pass

G = 9.80665
RPM = math.pi / 30.0
RAD = math.pi / 180.0
TWO_PI = 2.0 * math.pi
ZERO_RULE = 1e-12          # balanced when |U| <= ZERO_RULE * sum(m r)  (topic SSOT 2.3)

DIFF = {}                  # quantity -> [largest relative disagreement, routes]
CHAPTER = []               # (line, cited text, recomputed text)


def note(qty, routes, a, b, scale):
    d = abs(a - b) / max(abs(scale), 1e-300)
    if qty not in DIFF or d > DIFF[qty][0]:
        DIFF[qty] = [d, routes]


def full(x):
    return repr(float(x))


def fig(x, n=6):
    """n significant figures in the chapter output's style (%g); -0 shown as 0."""
    if x == 0 or abs(x) < 1e-300:
        return "0"
    t = f"{x:.{n}g}"
    return "0" if t in ("-0", "0") else t


def plain(x, n=3):
    """n significant figures without an exponent (1073.24 -> 1070)."""
    return fig(float(f"{x:.{n}g}"), 12)


def ang360(rad):
    a = math.degrees(rad) % 360.0
    return 0.0 if abs(a - 360.0) < 1e-9 else a


def out(label, value=""):
    print(f"  {label:<58s} {value}".rstrip())


def head(title):
    print()
    print("-" * 78)
    print(title)
    print("-" * 78)


def cite(line, cited, recomputed):
    CHAPTER.append((line, cited, recomputed))


# ----------------------------------------------------------------------------------
# The two routes for the unbalance.  masses: list of (m kg, r m, theta deg)
# ----------------------------------------------------------------------------------

def u_cart(ms):
    x = math.fsum(m * r * math.cos(t * RAD) for m, r, t in ms)
    y = math.fsum(m * r * math.sin(t * RAD) for m, r, t in ms)
    return x, y


def u_polar(ms):
    """Add the m r arrows one at a time in polar form; returns (size, angle rad)."""
    R, phi = 0.0, 0.0
    for m, r, t in ms:
        l, th = m * r, t * RAD
        if l == 0.0:
            continue
        if R == 0.0:
            R, phi = l, th
            continue
        d = th - phi
        R2 = math.sqrt(max(R * R + l * l + 2.0 * R * l * math.cos(d), 0.0))
        phi = phi + math.atan2(l * math.sin(d), R + l * math.cos(d))
        R = R2
    return R, phi % TWO_PI


def scale_of(ms):
    return math.fsum(abs(m * r) for m, r, t in ms)


def unbalance(ms, qty):
    """Route cart is the reported value; route polar is compared with it."""
    x, y = u_cart(ms)
    size = math.hypot(x, y)
    S = scale_of(ms)
    balanced = size <= ZERO_RULE * S
    ang = None if balanced else math.atan2(y, x) % TWO_PI
    R, phi = u_polar(ms)
    note(f"{qty} size", "cart, polar", size, R, S)
    if not balanced:
        note(f"{qty} angle", "cart, polar", 0.0, abs(cmath.phase(cmath.rect(1, ang - phi))), 1.0)
    return x, y, size, ang, balanced, S


def force_samples(ms, w, n=720):
    pts = []
    for k in range(n):
        p = TWO_PI * k / n
        fx = math.fsum(m * r * w * w * math.cos(t * RAD + p) for m, r, t in ms)
        fy = math.fsum(m * r * w * w * math.sin(t * RAD + p) for m, r, t in ms)
        pts.append((fx, fy))
    return pts


def rotating_force(ms, w, qty):
    x, y = u_cart(ms)
    F = w * w * math.hypot(x, y)
    smp = force_samples(ms, w)
    Fmax = max(math.hypot(a, b) for a, b in smp)
    scale = max(F, w * w * scale_of(ms) * 1e-3, 1e-300)
    note(f"{qty} force size", "cart, samples", F, Fmax, scale)
    note(f"{qty} force direction at phi = 0", "cart, samples", 0.0,
         math.hypot(smp[0][0] - w * w * x, smp[0][1] - w * w * y), scale)
    return F


def moment_closed(ms, phi):
    """Weight moment about +z (N m, counter-clockwise positive) at rotor angle phi."""
    x, y = u_cart(ms)
    return -G * (x * math.cos(phi) - y * math.sin(phi))


def moment_masses(ms, phi):
    return math.fsum(-m * G * r * math.cos(t * RAD + phi) for m, r, t in ms)


def rest_bisect(ms):
    """Stable rest: the moment crosses zero going from + to - as phi grows."""
    n = 3600
    for k in range(n):
        a, b = TWO_PI * k / n, TWO_PI * (k + 1) / n
        fa, fb = moment_masses(ms, a), moment_masses(ms, b)
        if fa > 0.0 and fb <= 0.0:
            for _ in range(200):
                c = 0.5 * (a + b)
                if moment_masses(ms, c) > 0.0:
                    a = c
                else:
                    b = c
            return 0.5 * (a + b)
    return None


def knife_edge(ms, qty):
    x, y = u_cart(ms)
    size = math.hypot(x, y)
    S = scale_of(ms)
    gmax = G * size
    m0 = moment_closed(ms, 0.0)
    note(f"{qty} weight moment at phi = 0", "cart, moment", m0, moment_masses(ms, 0.0), max(G * S, 1e-300))
    if size <= ZERO_RULE * S:
        return gmax, m0, None, None
    rest = (-0.5 * math.pi - math.atan2(y, x)) % TWO_PI
    rb = rest_bisect(ms)
    note(f"{qty} rest rotation", "cart, bisect", 0.0, abs(cmath.phase(cmath.rect(1, rest - rb))), 1.0)
    travel = (TWO_PI - rest) % TWO_PI if m0 < 0 else rest    # amount turned, in the sense of m0
    return gmax, m0, rest, travel


def show_masses(ms):
    for k, (m, r, t) in enumerate(ms, 1):
        l = m * r
        out(f"mass {k}: {fig(m)} kg at {fig(r * 1000)} mm, {fig(t)} deg",
            f"m r = {fig(l * 1000)} kg mm; components (kg mm) "
            f"{fig(l * math.cos(t * RAD) * 1000)}, {fig(l * math.sin(t * RAD) * 1000)}")


def report(name, ms, rc=None, n_rpm=None, qty="D07"):
    print(name)
    show_masses(ms)
    x, y, size, ang, bal, S = unbalance(ms, qty + " unbalance")
    out("U components x, y (kg m, full)", f"{full(x)}, {full(y)}")
    out("U components x, y (kg mm, 6 s.f.)", f"{fig(x * 1000)}, {fig(y * 1000)}")
    out("|U| (kg m, full); sum m r S (kg m)", f"{full(size)}; {full(S)}")
    if bal:
        out("angle of U", "not defined (balanced by the zero rule)")
    else:
        out("|U| kg mm, angle deg (6 s.f.)", f"{fig(size * 1000)} at {fig(ang360(ang))}")
        out("angle of U (rad, full; deg, full)", f"{full(ang)}; {full(ang360(ang))}")
    res = {"x": x, "y": y, "size": size, "ang": ang, "S": S, "bal": bal}
    if n_rpm is not None:
        w = n_rpm * RPM
        F = rotating_force(ms, w, qty)
        out(f"speed {fig(n_rpm)} rev/min = omega rad/s (full)", full(w))
        out("force of the disc on its bearings N (full; 6 s.f.)", f"{full(F)}; {fig(F)}")
        res["w"], res["F"] = w, F
    if rc is not None and not bal:
        mc = size / rc
        thc = (ang + math.pi) % TWO_PI
        after = ms + [(mc, rc, ang360(thc))]
        xa, ya = u_cart(after)
        Ra, _ = u_polar(after)
        note(f"{qty} residual after correction", "cart, polar", 0.0, max(math.hypot(xa, ya), Ra), S)
        out(f"correction at {fig(rc * 1000)} mm: mass kg (full; 6 s.f.)", f"{full(mc)}; {fig(mc)}")
        out("correction angle deg (full; 6 s.f.)", f"{full(ang360(thc))}; {fig(ang360(thc))}")
        out("residual |U| after correction kg m (cart; polar)", f"{math.hypot(xa, ya):.2e}; {Ra:.2e}")
        res["mc"], res["thc"] = mc, thc
    return res


# ----------------------------------------------------------------------------------
# Marking: the answer rule of SSOT 3.6 and the graphical rule of SSOT 3.7
# ----------------------------------------------------------------------------------

def accept(ans, exp, rtol, atol):
    return abs(ans - exp) <= atol + rtol * abs(exp)


def accept_angle(ans_deg, exp_deg, atol_deg):
    d = (ans_deg - exp_deg + 180.0) % 360.0 - 180.0
    return abs(d) <= atol_deg


SLIPS = []                  # (item, description, accepted?) ; a slip must be rejected


def slip(item, desc, ok):
    SLIPS.append((item, desc, ok))


def graphical(ms, scale_kgmm_per_unit, qty):
    """Worst error of the closing side under the construction tolerances of SSOT 3.7."""
    x, y = u_cart(ms)
    size = math.hypot(x, y)
    S = scale_of(ms)
    unit = scale_kgmm_per_unit / 1000.0          # kg m per drawing unit
    worst = 0.0
    arrows = [(m * r, t) for m, r, t in ms]
    for signs in itertools.product((-1, 0, 1), repeat=2 * len(arrows)):
        px = py = 0.0
        for i, (l, t) in enumerate(arrows):
            dl = max(0.01 * l, 0.5 * unit)
            a = (t + signs[2 * i + 1] * 1.0) * RAD
            px += (l + signs[2 * i] * dl) * math.cos(a)
            py += (l + signs[2 * i] * dl) * math.sin(a)
        L, A = math.hypot(px, py), math.atan2(py, px)
        for sl, sa in itertools.product((-1, 0, 1), repeat=2):
            Lr = L + sl * max(0.01 * L, 0.5 * unit)
            Ar = A + sa * 1.0 * RAD
            worst = max(worst, math.hypot(Lr * math.cos(Ar) - x, Lr * math.sin(Ar) - y))
    rng = random.Random(7)
    for _ in range(20000):
        px = py = 0.0
        for l, t in arrows:
            dl = max(0.01 * l, 0.5 * unit)
            a = (t + rng.uniform(-1, 1)) * RAD
            ll = l + rng.uniform(-1, 1) * dl
            px += ll * math.cos(a)
            py += ll * math.sin(a)
        L, A = math.hypot(px, py), math.atan2(py, px)
        Lr = L + rng.uniform(-1, 1) * max(0.01 * L, 0.5 * unit)
        Ar = A + rng.uniform(-1, 1) * RAD
        worst = max(worst, math.hypot(Lr * math.cos(Ar) - x, Lr * math.sin(Ar) - y))
    tau = 0.025 * (S + size)          # 2.5 percent of the perimeter: the arrows and the closing side
    # polygon extent in drawing units (heads, start at the origin)
    hx = hy = 0.0
    xs, ys = [0.0], [0.0]
    for l, t in arrows:
        hx += l * math.cos(t * RAD) / unit
        hy += l * math.sin(t * RAD) / unit
        xs.append(hx)
        ys.append(hy)
    out(f"{qty}: printed scale 10 units = {fig(10 * scale_kgmm_per_unit)} kg mm")
    out("  arrow lengths in drawing units", ", ".join(fig(l / unit, 5) for l, t in arrows))
    out("  heads in drawing units (x, y)", "; ".join(f"({fig(a, 4)}, {fig(b, 4)})" for a, b in zip(xs[1:], ys[1:])))
    out("  extent of the drawing x from .. to, y from .. to (units)",
        f"{fig(min(xs), 4)} .. {fig(max(xs), 4)}, {fig(min(ys), 4)} .. {fig(max(ys), 4)}")
    out("  closing side length (units), |U|/S", f"{fig(size / unit, 6)}, {fig(size / S, 4)}")
    out("  worst closing-side error, kg mm (corners and 20000 samples)", fig(worst * 1000, 6))
    out("  graphical tolerance tau = 0.025 (S + |U|), kg mm", fig(tau * 1000, 6))
    out("  worst within tau", "yes" if worst <= tau else "NO")
    out("  tau as a size band (percent of |U|), angle band (deg)",
        f"{fig(100 * tau / size, 3)}, {fig(math.degrees(math.asin(min(1.0, tau / size))), 3)}")
    return worst, tau, size, S


# ==================================================================================
print("D07 rotating mass balance, one plane: topic-local reference (SSOT revision 0.4)")
print("Python standard library only; g = 9.80665 m/s^2; 1 rev/min = pi/30 rad/s")
print("Full values are Python's shortest round-trip form; '6 s.f.' values match the chapter style")

# ----------------------------------------------------------------------------------
head("1. PRESET OF THE EXPERIMENT (fixtures D07-F1 to D07-F7)")
PRESET = [(0.20, 0.150, 0.0), (0.15, 0.120, 90.0), (0.10, 0.180, 210.0)]
RC = 0.160
p = report("Preset disc at 1200 rev/min, correction radius 160 mm", PRESET, RC, 1200)
for i, (m, r, t) in enumerate(PRESET):
    cite(9 + i, fig(m * r * 1000), fig(m * r * 1000))
cite(12, "14.4115", fig(p["x"] * 1000)); cite(12, "9", fig(p["y"] * 1000))
cite(13, "16.991", fig(p["size"] * 1000)); cite(13, "31.9848", fig(ang360(p["ang"])))
cite(14, "125.664", fig(p["w"])); cite(15, "268.31", fig(p["F"]))
cite(16, "0.106193", fig(p["mc"])); cite(16, "211.985", fig(ang360(p["thc"])))
print("Force at the three speeds of activity A001 (route ratio against route cart)")
for n in (600, 1200, 2400):
    w = n * RPM
    F = rotating_force(PRESET, w, "D07 preset")
    Fr = p["F"] * (n / 1200.0) ** 2
    note("D07 force at a new speed", "cart, ratio", F, Fr, F)
    out(f"{n} rev/min: omega (full); force N (full; 3 s.f.)", f"{full(w)}; {full(F)}; {plain(F, 3)}")
    cite({600: 18, 1200: 19, 2400: 20}[n], {600: "67.0776", 1200: "268.31", 2400: "1073.24"}[n], fig(F))
out("ratio 2400 to 1200 rev/min", full(rotating_force(PRESET, 2400 * RPM, "D07 preset") / p["F"]))

print("Activity A002: the exact balance mass placed at a chosen angle, 160 mm, 1200 rev/min")
w12 = 1200 * RPM
for a in (0.0, 90.0, 180.0, 210.0, 211.0, 212.0, 213.0, 215.0, ang360(p["thc"])):
    ms = PRESET + [(p["mc"], RC, a)]
    x, y = u_cart(ms)
    R, _ = u_polar(ms)
    note("D07 residual with a trial mass", "cart, polar", math.hypot(x, y), R, p["S"])
    left = math.hypot(x, y)
    F = w12 * w12 * left
    bal = left <= ZERO_RULE * scale_of(ms)
    out(f"at {fig(a, 9)} deg: left kg mm; percent of before; force N",
        f"{fig(left * 1000, 6)}; {fig(100 * left / p['size'], 4)}; {fig(F, 4)}" + ("  (balanced by the zero rule)" if bal else ""))
    if a == 180.0:
        cite(21, "9.3623", fig(left * 1000, 5)); cite(21, "55.1", fig(100 * left / p["size"], 4))
        cite(22, "147.84", fig(F, 5))
        out("  at 180 deg full: left kg m; force N", f"{full(left)}; {full(F)}")
    if a == 212.0:
        out("  at 212 deg full: left kg m; force N", f"{full(left)}; {full(F)}")
    if a == 0.0:
        out("  at 0 deg full: left kg m; force N", f"{full(left)}; {full(F)}")

print("Activity A003: the preset on level knife edges (gravity along -y), rotor angle phi")
gmax, m0, rest, travel = knife_edge(PRESET, "D07 preset")
out("greatest weight moment g |U| N m (full; 4 s.f.)", f"{full(gmax)}; {fig(gmax, 4)}")
out("weight moment at release, phi = 0, N m (full; 4 s.f.)", f"{full(m0)}; {fig(m0, 4)}")
out("sense at release", "clockwise (negative)" if m0 < 0 else "counter-clockwise")
out("rest rotor angle phi (deg, full; 0 to 360)", full(math.degrees(rest)))
out("turn from release to rest, deg (full; 4 s.f.)", f"{full(math.degrees(travel))}; {fig(math.degrees(travel), 4)}")
out("world angle of U at rest (deg)", fig(ang360(p["ang"] + rest), 9))
ms_c = PRESET + [(p["mc"], RC, ang360(p["thc"]))]
gm_c, m0_c, rest_c, _ = knife_edge(ms_c, "D07 corrected preset")
out("after the exact correction: g |U| N m; moment at phi = 0", f"{gm_c:.2e}; {m0_c:.2e}")
out("after the exact correction: rest position", "not defined (neutral: stays where it is put)" if rest_c is None else "defined")

print("Query of the preset run at rotor angle phi (1200 rev/min)")
for phd in (0.0, 90.0, 360.0):
    ph = phd * RAD
    Fx = w12 * w12 * (p["x"] * math.cos(ph) - p["y"] * math.sin(ph))
    Fy = w12 * w12 * (p["x"] * math.sin(ph) + p["y"] * math.cos(ph))
    smp = (math.fsum(m * r * w12 * w12 * math.cos(t * RAD + ph) for m, r, t in PRESET),
           math.fsum(m * r * w12 * w12 * math.sin(t * RAD + ph) for m, r, t in PRESET))
    note("D07 query force vector", "cart, samples", 0.0, math.hypot(Fx - smp[0], Fy - smp[1]), p["F"])
    out(f"phi = {fig(phd)} deg: force on the bearings Fx, Fy N (full)", f"{full(Fx)}, {full(Fy)}")
    out(f"phi = {fig(phd)} deg: weight moment N m (full)", full(moment_closed(PRESET, ph)))
    pos = "; ".join(f"({fig(r * math.cos(t * RAD + ph) * 1000, 6)}, {fig(r * math.sin(t * RAD + ph) * 1000, 6)})"
                    for m, r, t in PRESET)
    out(f"phi = {fig(phd)} deg: mass positions mm", pos)
F0x = w12 * w12 * p["x"]
F360x = w12 * w12 * (p["x"] * math.cos(TWO_PI) - p["y"] * math.sin(TWO_PI))
out("seam: |F(2 pi) - F(0)| N", f"{abs(F360x - F0x):.2e} (the query reduces phi = 2 pi to 0, so the model returns 0)")
print("Experiment phasor diagram of the preset (scale of activity A002)")
graphical(PRESET, 0.5, "Preset")

# ----------------------------------------------------------------------------------
head("2. STARTER HAND-CHECK (fixture D07-F0)")
f0 = report("1 kg at r = 0.1 m, 0 deg; correction radius 0.05 m", [(1.0, 0.1, 0.0)], 0.05)
out("starter stated: 2 kg at 180 deg; recomputed", f"{full(f0['mc'])} kg at {full(ang360(f0['thc']))} deg")
cite(474, "2", fig(f0["mc"])); cite(474, "180", fig(ang360(f0["thc"])))

# ----------------------------------------------------------------------------------
head("3. BOUNDARY, ZERO AND PROPERTY CASES (fixtures D07-F8 to D07-F15)")
EQ = [(1.0, 0.1, 0.0), (1.0, 0.1, 120.0), (1.0, 0.1, 240.0)]
x, y, size, ang, bal, S = unbalance(EQ, "D07 three equal")
out("F8 three equal m r at 0, 120, 240 deg: |U| kg m (cart; polar)", f"{size:.2e}; {u_polar(EQ)[0]:.2e}")
out("F8 zero rule limit 1e-12 S kg m; balanced", f"{ZERO_RULE * S:.2e}; {bal}")
out("F8 chapter prints 3.5e-17 (rounding only); both are below the limit", "yes" if 3.5e-17 <= ZERO_RULE * S else "NO")
gm, m0z, restz, _ = knife_edge(EQ, "D07 three equal")
out("F8 knife edge: rest position", "not defined (neutral)" if restz is None else "defined")
out("F8 the triangle rule near closure: polar |U| / S (cancellation in a square root)",
    f"{u_polar(EQ)[0] / S:.2e} (the component route stays at rounding; SSOT 2.1 Method)")
out("F9 preset at omega = 0: force N", full(rotating_force(PRESET, 0.0, "D07 at rest")))
R0 = PRESET + [(0.5, 0.0, 45.0)]
x0_, y0_ = u_cart(R0)
out("F10 preset plus 0.5 kg on the axis (r = 0): U x, y kg m (full)", f"{full(x0_)}, {full(y0_)}")
out("F10 change from the preset U, kg m", f"{math.hypot(x0_ - p['x'], y0_ - p['y']):.2e}")
worst_perm = 0.0
for perm in itertools.permutations(PRESET):
    Rp, php = u_polar(list(perm))
    xp, yp = u_cart(list(perm))
    worst_perm = max(worst_perm, abs(Rp - p["size"]) / p["S"], math.hypot(xp - p["x"], yp - p["y"]) / p["S"])
note("D07 order of the masses", "cart, polar", 0.0, worst_perm, 1.0)
out("F11 six orders of the preset masses: largest change of U / S", f"{worst_perm:.2e}")
for n in (600, 2400):
    w = n * RPM
    Fn = rotating_force(PRESET, w, "D07 preset")
    mc_from_force = Fn / (w * w * RC)
    note("D07 correction from the force at any speed", "cart, samples", p["mc"], mc_from_force, p["mc"])
    out(f"F12 correction found from the force at {n} rev/min, kg (full)", full(mc_from_force))
for rc in (0.080, 0.160, 0.320):
    out(f"F13 correction at {fig(rc * 1000)} mm: mass kg (full); m_c r_c kg m (full)",
        f"{full(p['size'] / rc)}; {full(p['size'] / rc * rc)}")
P2M = [(3.0, 0.120, 40.0), (2.0, 0.150, 160.0)]
xq, yq = u_cart(P2M)
out("F14 P007 masses with a given mass 0.1 kg: radius needed m (full)", f"{full(math.hypot(xq, yq) / 0.1)} (beyond 2 m: infeasible)")
out("F14 P007 masses with a given mass 0.25 kg: radius needed m (full)", f"{full(math.hypot(xq, yq) / 0.25)} (within 2 m)")
xb, yb = u_cart([(0.2, 0.150, 0.0), (0.15, 0.120, 90.0), (0.1, 0.180, 210.0), (100.0, 2.0, 359.9)])
out("F15 largest-domain case (adds 100 kg at 2 m, 359.9 deg): |U| kg m (full)", full(math.hypot(xb, yb)))

# ----------------------------------------------------------------------------------
head("4. SOLVED PROBLEMS D07-P001 TO D07-P008 (fixtures D07-F24 to D07-F31)")
P001 = [(1.2, 0.100, 30.0), (0.8, 0.140, 100.0), (1.5, 0.090, 200.0), (0.6, 0.120, 300.0)]
r1 = report("P001 (plan D07-W1), worked, analytical: four masses, balance at 150 mm, 450 rev/min", P001, 0.150, 450)
gk1 = G * r1["size"]
for i, (m, r, t) in enumerate(P001):
    cite(27 + i, fig(m * r * 1000), fig(m * r * 1000))
cite(31, "-6.38405", fig(r1["x"] * 1000)); cite(31, "61.7719", fig(r1["y"] * 1000))
cite(32, "62.1009", fig(r1["size"] * 1000)); cite(32, "95.9005", fig(ang360(r1["ang"])))
cite(33, "47.1239", fig(r1["w"])); cite(34, "137.905", fig(r1["F"]))
cite(35, "0.414006", fig(r1["mc"])); cite(35, "275.9", fig(ang360(r1["thc"])))
out("P001 atan(y/x) alone (deg), before the quadrant is fixed", fig(math.degrees(math.atan(r1["y"] / r1["x"])), 6))

print()
P002 = [(1.5, 0.080, 20.0), (1.0, 0.090, 75.0), (0.8, 0.100, 160.0)]
r2 = report("P002 (new), worked, graphical: three masses, balance at 120 mm", P002, 0.120)
graphical(P002, 2.0, "P002")

print()
print("P003 (plan D07-W2), worked: measured unbalance 2400 g mm at 75 deg")
Um = (2.4e-3 * math.cos(75 * RAD), 2.4e-3 * math.sin(75 * RAD))
sizem = math.hypot(*Um)
out("|U| kg m (full)", full(sizem))
out("remove at 90 mm: mass g (full; 6 s.f.), angle deg", f"{full(sizem / 0.090 * 1000)}; {fig(sizem / 0.090 * 1000)}; 75")
out("add at 120 mm: mass g (full; 6 s.f.), angle deg", f"{full(sizem / 0.120 * 1000)}; {fig(sizem / 0.120 * 1000)}; 255")
w30 = 3000 * RPM
F3 = w30 * w30 * sizem
ms_rm = [(1.0, 2.4e-3, 75.0)]
note("D07 P003 force", "cart, samples", F3, rotating_force(ms_rm, w30, "D07 P003"), F3)
out("force at 3000 rev/min before N (full; 6 s.f.)", f"{full(F3)}; {fig(F3)}")
out("greatest weight moment on knife edges g |U| N m (full; 4 s.f.)", f"{full(G * sizem)}; {fig(G * sizem, 4)}")
rem_after = u_cart([(1.0, 2.4e-3, 75.0), (-sizem / 0.090, 0.090, 75.0)])
out("check: unbalance after removing, kg m", f"{math.hypot(*rem_after):.2e}")
cite(39, "26.6667", fig(sizem / 0.090 * 1000)); cite(40, "20", fig(sizem / 0.120 * 1000))
cite(41, "236.871", fig(F3))

print()
print("P004 (new), worked, speed: a fan pushes its bearings with 45 N at 900 rev/min")
F900 = 45.0
U4 = F900 / (900 * RPM) ** 2
for n in (1800.0, 600.0):
    Fr = F900 * (n / 900.0) ** 2
    Fc = (n * RPM) ** 2 * U4
    note("D07 P004 force at a new speed", "ratio, cart", Fr, Fc, Fr)
    out(f"force at {fig(n)} rev/min N (ratio, full)", full(Fr))
N125 = 900.0 * math.sqrt(125.0 / 45.0)
N125b = math.sqrt(125.0 / U4) / RPM
note("D07 P004 speed for a force", "ratio, cart", N125, N125b, N125)
out("speed for 125 N, rev/min (ratio route, full)", full(N125))
out("|U| implied kg m (full; kg mm 4 s.f.)", f"{full(U4)}; {fig(U4 * 1000, 4)}")

print()
P005 = [(0.5, 0.200, 0.0), (0.7, 0.150, 135.0), (0.4, 0.250, 250.0)]
r5 = report("P005 (plan D07-P1), practice, analytical: three masses, balance at 180 mm, 900 rev/min", P005, 0.180, 900)
for i, (m, r, t) in enumerate(P005):
    cite(45 + i, fig(m * r * 1000), fig(m * r * 1000))
cite(48, "-8.44823", fig(r5["x"] * 1000)); cite(48, "-19.7231", fig(r5["y"] * 1000))
cite(49, "21.4563", fig(r5["size"] * 1000)); cite(49, "246.812", fig(ang360(r5["ang"])))
cite(50, "94.2478", fig(r5["w"])); cite(51, "190.588", fig(r5["F"]))
cite(52, "0.119201", fig(r5["mc"])); cite(52, "66.8125", fig(ang360(r5["thc"])))
out("P005 atan(y/x) alone (deg), before the quadrant is fixed", fig(math.degrees(math.atan(r5["y"] / r5["x"])), 6))

print()
P006 = [(1.2, 0.070, 300.0), (0.9, 0.100, 10.0), (0.6, 0.150, 100.0)]
r6 = report("P006 (new), practice, graphical: three masses, balance at 100 mm", P006, 0.100)
graphical(P006, 1.5, "P006")

print()
r7 = report("P007 (plan D07-P2), practice: 3 kg at 120 mm, 40 deg; 2 kg at 150 mm, 160 deg", P2M)
r7r = r7["size"] / 2.5
th7 = (r7["ang"] + math.pi) % TWO_PI
out("(a) radius for a 2.5 kg balance mass, m (full; mm 6 s.f.)", f"{full(r7r)}; {fig(r7r * 1000)}")
out("(a) its angle deg (full; 6 s.f.)", f"{full(ang360(th7))}; {fig(ang360(th7))}")
out("(b) mass for a balance radius of 100 mm, kg (full; 6 s.f.)", f"{full(r7['size'] / 0.100)}; {fig(r7['size'] / 0.100)}")
out("(c) greatest weight moment g |U| N m (full; 4 s.f.)", f"{full(G * r7['size'])}; {fig(G * r7['size'], 4)}")
chk7 = u_cart(P2M + [(2.5, r7r, ang360(th7))])
out("check: residual with the 2.5 kg mass, kg m", f"{math.hypot(*chk7):.2e}")
cite(56, "334.066", fig(r7["size"] * 1000)); cite(56, "91.0517", fig(ang360(r7["ang"])))
cite(57, "133.626", fig(r7r * 1000)); cite(57, "271.052", fig(ang360(th7)))

print()
print("P008 (new), practice, speed: a wheel with 850 g mm of unbalance")
U8 = 0.85e-3
F8a = (3000 * RPM) ** 2 * U8
F8b = (3600 * RPM) ** 2 * U8
F8r = F8a * 1.2 ** 2
note("D07 P008 force at 20 percent more speed", "cart, ratio", F8b, F8r, F8b)
N8 = math.sqrt(50.0 / U8) / RPM
N8r = 3000.0 * math.sqrt(50.0 / F8a)
note("D07 P008 speed for a force", "cart, ratio", N8, N8r, N8)
out("force at 3000 rev/min N (full; 4 s.f.)", f"{full(F8a)}; {fig(F8a, 4)}")
out("force at 3600 rev/min N (full; 4 s.f.); ratio to 3000", f"{full(F8b)}; {fig(F8b, 4)}; {full(F8b / F8a)}")
out("largest speed for 50 N: omega rad/s (full); rev/min (full; 4 s.f.)", f"{full(math.sqrt(50.0 / U8))}; {full(N8)}; {fig(N8, 4)}")

# ----------------------------------------------------------------------------------
head("5. ASSESSMENT ITEMS D07-P101 TO D07-P108 (fixtures D07-F32 to D07-F39)")
RT = 0.005                      # learner rtol, SSOT 3.6 (plan CY-14: 0.5 percent)
P101 = [(0.6, 0.110, 25.0), (0.45, 0.140, 150.0), (0.8, 0.075, 290.0)]
a1 = report("P101 (LO1): three masses, find |U| and its angle", P101)
e_size, e_ang = a1["size"] * 1000, ang360(a1["ang"])
slip("P101", "printed answer 26.0 kg mm at 6.7 deg accepted", accept(26.0, e_size, RT, 0.05) and accept_angle(6.7, e_ang, 0.5))
slip("P101", "masses added as numbers, 189 kg mm", accept(189.0, e_size, RT, 0.05))
xm = math.fsum(m * math.cos(t * RAD) for m, r, t in P101)
ym = math.fsum(m * math.sin(t * RAD) for m, r, t in P101)
out("slip: masses alone as arrows (kg) size, angle", f"{fig(math.hypot(xm, ym), 4)}, {fig(ang360(math.atan2(ym, xm)), 4)}")
slip("P101", "masses alone as arrows (angle)", accept_angle(ang360(math.atan2(ym, xm)), e_ang, 0.5))
slip("P101", "angle reported 180 deg out (atan quadrant slip)", accept_angle(e_ang + 180.0, e_ang, 0.5))

print()
P102 = [(1.0, 0.080, 40.0), (1.2, 0.060, 130.0), (0.5, 0.140, 215.0)]
a2 = report("P102 (LO1): build the polygon to scale, read |U| and its angle", P102)
wg, tau, sz, S2 = graphical(P102, 1.0, "P102")
slip("P102", "a reading at the edge of the construction tolerance accepted", wg <= tau)
slip("P102", "third arrow drawn at 145 deg (angle measured clockwise from 360)",
     math.dist(u_cart(P102[:2] + [(0.5, 0.140, 145.0)]), u_cart(P102)) <= tau)
out("slip: third arrow at 145 deg moves the closing point, kg mm",
    fig(math.dist(u_cart(P102[:2] + [(0.5, 0.140, 145.0)]), u_cart(P102)) * 1000, 4))
slip("P102", "arrows drawn from the centre, not head to tail: the largest arrow read as U",
     math.dist(u_cart([(1.0, 0.080, 40.0)]), u_cart(P102)) <= tau)

print()
P103 = [(2.5, 0.090, 70.0), (1.8, 0.110, 200.0)]
a3 = report("P103 (LO2): two masses, balance mass at 140 mm", P103, 0.140)
slip("P103", "printed answer 1.29 kg at 307.2 deg accepted",
     accept(1.29, a3["mc"], RT, 0.0005) and accept_angle(307.2, ang360(a3["thc"]), 0.5))
slip("P103", "balance mass put at the angle of U (127.2 deg)", accept_angle(ang360(a3["ang"]), ang360(a3["thc"]), 0.5))
slip("P103", "balance mass put opposite the heaviest mass (250 deg)", accept_angle(250.0, ang360(a3["thc"]), 0.5))
slip("P103", "multiplied by the radius instead of dividing (kg)", accept(a3["size"] * 0.140, a3["mc"], RT, 0.0005))
out("slip: |U| times r_c, kg", fig(a3["size"] * 0.140, 4))

print()
P104 = [(0.4, 0.150, 0.0), (0.3, 0.200, 90.0)]
a4 = report("P104 (LO2): which placements balance? two masses", P104)
opts = {"a": (0.566, 0.150, 225.0), "b": (0.566, 0.150, 45.0), "c": (0.700, 0.150, 225.0),
        "d": (0.566, 0.150, 180.0), "e": (0.283, 0.300, 225.0)}
exact_m = a4["size"] / 0.150
out("exact mass at 150 mm, kg (full)", full(exact_m))
right = []
for k, (m, r, t) in opts.items():
    left = math.hypot(*u_cart(P104 + [(m, r, t)]))
    ok = left <= 0.01 * a4["size"]
    if ok:
        right.append(k)
    out(f"option {k}: {fig(m)} kg at {fig(r * 1000)} mm, {fig(t)} deg: left kg mm; percent",
        f"{fig(left * 1000, 4)}; {fig(100 * left / a4['size'], 3)}")
out("options leaving under 1 percent of |U| (the options are printed to 3 s.f.)", ", ".join(right))
for k, m in (("a", exact_m), ("e", a4["size"] / 0.300)):
    left = math.hypot(*u_cart(P104 + [(m, opts[k][1], 225.0)]))
    out(f"option {k} with the exact mass {full(m)} kg: left kg m", f"{left:.2e}")

print()
print("P105 (LO3): 96 N at 1500 rev/min; at 2250 and at 750 rev/min")
for n in (2250.0, 750.0):
    Fr = 96.0 * (n / 1500.0) ** 2
    Fc = (n * RPM) ** 2 * (96.0 / (1500 * RPM) ** 2)
    note("D07 P105 force at a new speed", "ratio, cart", Fr, Fc, Fr)
    out(f"force at {fig(n)} rev/min N (full)", full(Fr))
slip("P105", "printed answers 216 N and 24.0 N accepted", accept(216.0, 216.0, RT, 0.05) and accept(24.0, 24.0, RT, 0.05))
slip("P105", "force in proportion to speed: 144 N", accept(144.0, 216.0, RT, 0.05))
slip("P105", "force in proportion to speed: 48 N", accept(48.0, 24.0, RT, 0.05))

print()
print("P106 (LO3): |U| = 18 kg mm; largest speed for a force of 200 N")
w6 = math.sqrt(200.0 / 0.018)
N6 = w6 / RPM
N6b = 1000.0 * math.sqrt(200.0 / ((1000 * RPM) ** 2 * 0.018))
note("D07 P106 speed for a force", "cart, ratio", N6, N6b, N6)
out("omega rad/s (full); rev/min (full; 4 s.f.)", f"{full(w6)}; {full(N6)}; {fig(N6, 4)}")
slip("P106", "printed answer 1007 rev/min accepted (atol 0.5, rtol 0.005)", accept(1007.0, N6, RT, 0.5))
slip("P106", "omega in rad/s given as rev/min (105 rev/min)", accept(w6, N6, RT, 0.5))
slip("P106", "force taken as omega |U| (no square)", accept((200.0 / 0.018) / RPM, N6, RT, 0.5))
slip("P106", "|U| kept in kg mm (rev/min)", accept(math.sqrt(200.0 / 18.0) / RPM, N6, RT, 0.5))
out("slip values: rad/s as rev/min; no square; kg mm", f"{fig(w6, 4)}; {fig((200.0 / 0.018) / RPM, 4)}; {fig(math.sqrt(200.0 / 18.0) / RPM, 4)}")

print()
print("P107 (LO4): two discs on level knife edges")
DA = [(0.3, 0.100, 0.0), (0.2, 0.150, 180.0)]
DB = [(0.3, 0.100, 0.0), (0.2, 0.100, 180.0)]
xa, ya, sa, aa, ba, SA = unbalance(DA, "D07 P107 disc A")
xb2, yb2, sb, ab, bb, SB = unbalance(DB, "D07 P107 disc B")
out("disc A: |U| kg m; balanced by the zero rule", f"{sa:.2e}; {ba}")
out("disc B: |U| kg m (full); angle deg (9 decimals)", f"{full(sb)}; {ang360(ab):.9f}")
gB, m0B, restB, travB = knife_edge(DB, "D07 P107 disc B")
out("disc B: rest rotor angle (deg); the 0 deg mark then points at (deg)", f"{fig(math.degrees(restB), 9)}; {fig(ang360(restB), 9)}")
out("disc B: weight moment with the 0.3 kg mass level at the right, N m (full)", full(m0B))

print()
print("P108 (LO4): |U| = 12 kg mm, heavy side level with the axis at the right (3 o'clock)")
U108 = [(1.0, 0.012, 0.0)]
g108, m108, _, _ = knife_edge(U108, "D07 P108")
out("weight moment N m (full; 3 s.f.); sense", f"{full(m108)}; {fig(m108, 3)}; {'clockwise' if m108 < 0 else 'counter-clockwise'}")
slip("P108", "printed answer 0.118 N m accepted", accept(0.118, abs(m108), RT, 0.0005))
slip("P108", "g = 9.81 accepted (0.11772 N m)", accept(9.81 * 0.012, abs(m108), RT, 0.0005))
slip("P108", "|U| kept in kg mm (117.7 N m)", accept(G * 12.0, abs(m108), RT, 0.0005))
slip("P108", "g left out (0.012)", accept(0.012, abs(m108), RT, 0.0005))

# ----------------------------------------------------------------------------------
head("6. WORKING VALUES PRINTED IN THE STEPS (4 s.f., for the solution text)")
for name, ms in (("P001", P001), ("P002", P002), ("P005", P005), ("P006", P006), ("P101", P101),
                 ("P102", P102), ("P103", P103), ("P104", P104)):
    xs_ = [m * r * math.cos(t * RAD) * 1000 for m, r, t in ms]
    ys_ = [m * r * math.sin(t * RAD) * 1000 for m, r, t in ms]
    out(f"{name} x parts kg mm", ", ".join(fig(v, 4) for v in xs_))
    out(f"{name} y parts kg mm", ", ".join(fig(v, 4) for v in ys_))

# ----------------------------------------------------------------------------------
head("7. ANSWER RULE: printed answers accepted, slips rejected (fixture D07-F40)")
bad = 0
for item, desc, ok in SLIPS:
    expect = desc.endswith("accepted") or "accepted (" in desc or desc.startswith("a reading")
    good = ok if expect else not ok
    bad += 0 if good else 1
    out(f"{item}: {desc}", ("accepted" if ok else "rejected") + ("" if good else "   <-- NOT AS INTENDED"))
out("items behaving as intended", f"{len(SLIPS) - bad} of {len(SLIPS)}")

# ----------------------------------------------------------------------------------
head("8. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the named scale)")
for q in sorted(DIFF):
    d, routes = DIFF[q]
    print(f"  {q:<52s} {routes:<16s} {d:.1e}")
print(f"  {len(DIFF)} quantities compared; largest {max(v[0] for v in DIFF.values()):.1e}")

# ----------------------------------------------------------------------------------
head("9. VALUES CITED FROM THE CHAPTER OUTPUT (ch06_d07_d12_reference_output.txt)")
same = 0
for line_no, cited, mine in CHAPTER:
    ok = cited == mine
    same += ok
    out(f"chapter line {line_no}: cited {cited}", f"recomputed {mine}" + ("" if ok else "   <-- DIFFERENT"))
out("cited chapter values printing the same digits", f"{same} of {len(CHAPTER)}")

# ----------------------------------------------------------------------------------
# Section 10 was appended for SSOT revision 0.3 (24 December 2026). Nothing above it changed, so every
# line number of sections 1 to 9 is the same as in revision 0.2.
head("10. VALUES ADDED FOR THE LESSON TEXT AND THE FIXTURES (SSOT revision 0.3)")
print("One mass of the preset alone (Concepts block C1, figure D07-FIG2)")
F_c1 = 0.20 * 0.150 * w12 * w12
out("0.2 kg at 150 mm, 1200 rev/min: m r kg m; pull N (full; 3 s.f.)", f"{full(0.20 * 0.150)}; {full(F_c1)}; {plain(F_c1, 3)}")
F_c1r = 0.20 * 0.300 * w12 * w12
out("0.2 kg at 300 mm, 1200 rev/min: pull N (full; 3 s.f.); ratio", f"{full(F_c1r)}; {plain(F_c1r, 3)}; {full(F_c1r / F_c1)}")
F_c1w = 0.20 * 0.150 * (2400 * RPM) ** 2
out("0.2 kg at 150 mm, 2400 rev/min: pull N (full; 3 s.f.); ratio", f"{full(F_c1w)}; {plain(F_c1w, 3)}; {full(F_c1w / F_c1)}")
print("Speeds used in the lesson: rev/min to rad/s")
for n in (450, 600, 750, 900, 1200, 1500, 1800, 2250, 2400, 3000, 3600):
    out(f"{n} rev/min: omega rad/s (full; 4 s.f.); omega squared (4 s.f.)", f"{full(n * RPM)}; {fig(n * RPM, 4)}; {fig((n * RPM) ** 2, 4)}")
print("Activity A001")
for n in (600, 1200, 2400):
    Fn = p["size"] * (n * RPM) ** 2
    out(f"force arrow at 10 units = 200 N, {n} rev/min: units (4 s.f.)", fig(Fn / 20.0, 4))
out("ratio 600 to 1200 rev/min; 2400 to 600 rev/min",
    f"{full(rotating_force(PRESET, 600 * RPM, 'D07 preset') / p['F'])}; "
    f"{full(rotating_force(PRESET, 2400 * RPM, 'D07 preset') / rotating_force(PRESET, 600 * RPM, 'D07 preset'))}")
print("Activity A002: every whole degree from 0 to 359 on the 160 mm circle")
closed = []
best = None
for k in range(360):
    left = math.hypot(*u_cart(PRESET + [(p["mc"], RC, float(k))]))
    if left / 0.5e-3 < 0.5:                       # the closed marker: under 0.5 drawing units at 5 kg mm per 10 units
        closed.append(k)
    if best is None or left < best[1]:
        best = (k, left)
out("whole degrees showing the closed marker (residual under 0.5 units)", ", ".join(str(k) for k in closed))
out("nearest whole degree; its residual kg mm (6 s.f.); in drawing units", f"{best[0]}; {fig(best[1] * 1000, 6)}; {fig(best[1] / 0.5e-3, 3)}")
for a in (211.0, 213.0):
    left = math.hypot(*u_cart(PRESET + [(p["mc"], RC, a)]))
    out(f"at {fig(a)} deg: residual in drawing units (3 s.f.)", fig(left / 0.5e-3, 3))
out("balance arrow in drawing units (5 s.f.)", fig(p["size"] / 0.5e-3, 5))
print("Disc drawing text alternative: the preset at phi = 90 deg, 1200 rev/min")
ph90 = 90.0 * RAD
F90x = w12 * w12 * (p["x"] * math.cos(ph90) - p["y"] * math.sin(ph90))
F90y = w12 * w12 * (p["x"] * math.sin(ph90) + p["y"] * math.cos(ph90))
out("force size N (3 s.f.); direction deg (full; 4 s.f.)", f"{plain(math.hypot(F90x, F90y), 3)}; {full(ang360(math.atan2(F90y, F90x)))}; {fig(ang360(math.atan2(F90y, F90x)), 4)}")
print("Solved problems and assessment: steps of the lesson text")
out("P001 angle opposite the 1.5 kg mass (deg)", fig((200.0 + 180.0) % 360.0))
out("P001 omega squared times |U|, N (4 s.f.)", fig(r1["w"] ** 2 * r1["size"], 4))
out("P003 |U| g mm; kg m", f"{fig(sizem * 1e6, 6)}; {full(sizem)}")
out("P004 (600/900)^2; 125/45; N/900 (full)", f"{full((600.0 / 900.0) ** 2)}; {full(125.0 / 45.0)}; {full(N125 / 900.0)}")
out("P004 check: |U| kg m times (1500 rev/min)^2, N (full)", full(U4 * (1500 * RPM) ** 2))
out("P005 omega squared times |U|, N (4 s.f.)", fig(r5["w"] ** 2 * r5["size"], 4))
out("P005 slip: |U| kept in kg mm, N (4 s.f.); angle of U left at the calculator's value (deg)",
    f"{fig(r5['w'] ** 2 * r5['size'] * 1000, 4)}; {fig(math.degrees(math.atan(r5['y'] / r5['x'])), 4)}")
out("P007 (a) radius mm (4 s.f.); (b) mass kg (3 s.f.); (c) N m (3 s.f.)", f"{fig(r7r * 1000, 4)}; {fig(r7['size'] / 0.100, 3)}; {fig(G * r7['size'], 3)}")
out("P007 slip: |U| times the mass instead of divided, mm (4 s.f.)", fig(r7["size"] * 1000 * 2.5, 4))
out("P008 |U| kg m (full); force ratio for 20 percent more speed (full)", f"{full(U8)}; {full(1.2 ** 2)}")
out("P008 slip: force in proportion to speed, N (4 s.f.)", fig(F8a * 1.2, 4))
out("P008 omega squared for 50 N (full; 4 s.f.)", f"{full(50.0 / U8)}; {fig(50.0 / U8, 4)}")
out("P101 slip: the angle 180 deg out (deg, 4 s.f.)", fig(e_ang + 180.0, 4))
out("P101 sum of m r as plain numbers, kg mm", fig(a1["S"] * 1000, 6))
out("P103 opposite the 2.5 kg mass (deg); the 2.5 kg and 1.8 kg m r (kg mm)", f"{fig((70.0 + 180.0) % 360.0)}; {fig(2.5 * 90)}, {fig(1.8 * 110)}")
out("P104 U kg mm (3 s.f.); m r of options a and e kg mm (4 s.f.); m r of option c kg mm",
    f"{fig(a4['size'] * 1000, 3)}; {fig(0.566 * 150, 4)}, {fig(0.283 * 300, 4)}; {fig(0.700 * 150, 4)}")
out("P105 force ratios (2250/1500)^2; (750/1500)^2 (full)", f"{full((2250.0 / 1500.0) ** 2)}; {full((750.0 / 1500.0) ** 2)}")
out("P106 |U| kg m (full)", full(18e-3))
out("P106 omega squared (rad/s)^2 (full; 6 s.f.)", f"{full(200.0 / 0.018)}; {fig(200.0 / 0.018, 6)}")
out("P107 disc A: m r of the two masses kg mm; disc B", f"{fig(0.3 * 100)}, {fig(0.2 * 150)}; {fig(0.3 * 100)}, {fig(0.2 * 100)}")
out("P108 g = 9.81 m/s^2 instead: moment N m (full)", full(9.81 * 0.012))
print("Marking constants of SSOT 3.6 and 3.7 (the values used in section 7)")
ATOL = {"m r and |U| (kg mm)": 0.05, "force (N)": 0.05, "mass (kg)": 0.0005, "speed (rev/min)": 0.5,
        "radius (mm)": 0.5, "moment (N m)": 0.0005, "angle (deg, on the circle)": 0.5, "share or ratio": 0.01}
out("answer rule rtol (every magnitude)", fig(RT))
for k, v in ATOL.items():
    out(f"answer rule atol, {k}", fig(v))
out("construction: arrow direction deg; length percent; length units", "1; 1; 0.5")
out("construction: reading of the drawn side, size percent or units; angle deg", "1; 0.5; 1")
out("reading outer bound factor tau / (S + |U|); closed marker units", "0.025; 0.5")

# ----------------------------------------------------------------------------------
# Section 11 was appended for SSOT revision 0.4 (24 December 2026, audit repair). It only adds lines.
head("11. VALUES ADDED BY THE REPAIR (SSOT revision 0.4)")


def silent_graphical(ms, scale):
    with contextlib.redirect_stdout(io.StringIO()):
        return graphical(ms, scale, "section 11")


print("Parts of the m r arrows with one more figure, for the chained sums of the solutions (kg mm)")
for name, ms, dp in (("P001", P001, 4), ("P002", P002, 3), ("P005", P005, 3), ("P007", P2M, 3),
                     ("P101", P101, 3), ("P103", P103, 3)):
    px = [m * r * math.cos(t * RAD) * 1000 for m, r, t in ms]
    py = [m * r * math.sin(t * RAD) * 1000 for m, r, t in ms]
    out(f"{name} x parts kg mm; sum", ", ".join(f"{v:.{dp}f}" for v in px) + f"; {math.fsum(px):.{dp}f}")
    out(f"{name} y parts kg mm; sum", ", ".join(f"{v:.{dp}f}" for v in py) + f"; {math.fsum(py):.{dp}f}")
ab = math.radians(ang360(r1["thc"]))
out("P001 balance arrow m_c r_c kg mm; its x and y parts kg mm",
    f"{r1['mc'] * 150:.2f}; {r1['mc'] * 150 * math.cos(ab):.2f}, {r1['mc'] * 150 * math.sin(ab):.2f}")
out("P008 omega for 50 N (rad/s, 5 s.f.)", f"{math.sqrt(50.0 / U8):.2f}")
out("P106 omega (rad/s, 5 s.f.); rev/min (5 s.f.)", f"{w6:.2f}; {N6:.1f}")

print("P002: a careful drawing, arrows within 1 deg and 1 percent or 0.5 units, closing side read exactly")
x2, y2 = u_cart(P002)
u2, a2 = math.hypot(x2, y2), math.atan2(y2, x2)
unit2 = 2.0e-3
worst_v = worst_l = worst_a = 0.0
for signs in itertools.product((-1, 0, 1), repeat=2 * len(P002)):
    px = py = 0.0
    for i, (m, r, t) in enumerate(P002):
        ll = m * r
        a = (t + signs[2 * i + 1]) * RAD
        ll += signs[2 * i] * max(0.01 * ll, 0.5 * unit2)
        px += ll * math.cos(a)
        py += ll * math.sin(a)
    worst_v = max(worst_v, math.hypot(px - x2, py - y2))
    worst_l = max(worst_l, abs(math.hypot(px, py) - u2))
    worst_a = max(worst_a, abs(math.atan2(py, px) - a2))
out("largest error of the closing point kg mm (all corners)", fig(worst_v * 1000, 4))
out("largest error in size percent; in angle deg", f"{fig(100 * worst_l / u2, 3)}; {fig(math.degrees(worst_a), 3)}")
out("closed marker: 0.5 drawing units at 10 units = 5 kg mm, in kg mm", fig(0.5 * 0.5, 4))

print("Worked problem P003, added parts: a 30 g mass instead, and the rest on knife edges")
out("radius for a 30 g mass, mm; its angle deg", f"{fig(sizem / 0.030 * 1000, 6)}; 255")
_, _, rest3, travel3 = knife_edge(ms_rm, "D07 P003")
out("released with the 0 deg mark at the right: clockwise turn to rest, deg", fig(math.degrees(travel3), 6))
out("world angle of the heavy side at rest, deg", fig(ang360(75 * RAD + rest3), 6))

print("Practice problem P008, added part: drill material out at 100 mm, heavy side at 130 deg")
m8r = U8 / 0.100
out("mass removed g (full); angle deg", f"{full(m8r * 1000)}; 130")
after8 = math.hypot(*u_cart([(1.0, U8, 130.0), (-m8r, 0.100, 130.0)]))
out("check: unbalance after removing, kg m", f"{after8:.2e}")

print("Further marking checks (SSOT 3.6): printed answers accepted, slips rejected")
first_new = len(SLIPS)
u5 = r5["size"] * 1000
slip("P005", "printed answers 21.5 kg mm, 246.8 deg, 191 N, 0.119 kg, 66.8 deg accepted",
     accept(21.5, u5, RT, 0.05) and accept_angle(246.8, ang360(r5["ang"]), 0.5) and accept(191.0, r5["F"], RT, 0.05)
     and accept(0.119, r5["mc"], RT, 0.0005) and accept_angle(66.8, ang360(r5["thc"]), 0.5))
slip("P005", "angle of U left at the calculator's value (66.8 deg)", accept_angle(66.81, ang360(r5["ang"]), 0.5))
slip("P005", "|U| kept in kg mm (force 190600 N)", accept(r5["F"] * 1000, r5["F"], RT, 0.05))
slip("P007", "printed answers 134 mm, 271.1 deg, 3.34 kg, 3.28 N m accepted",
     accept(134.0, r7r * 1000, RT, 0.5) and accept_angle(271.1, ang360(th7), 0.5)
     and accept(3.34, r7["size"] / 0.100, RT, 0.0005) and accept(3.28, G * r7["size"], RT, 0.0005))
slip("P007", "|U| multiplied by the mass (radius 835 mm)", accept(r7["size"] * 2.5 * 1000, r7r * 1000, RT, 0.5))
slip("P008", "printed answers 83.9 N, 121 N, 2316 rev/min, 8.5 g, 130 deg accepted",
     accept(83.9, F8a, RT, 0.05) and accept(121.0, F8b, RT, 0.05) and accept(2316.0, N8, RT, 0.5)
     and accept(8.5, m8r * 1000, RT, 0.5) and accept_angle(130.0, 130.0, 0.5))
slip("P008", "force in proportion to speed (100.7 N)", accept(F8a * 1.2, F8b, RT, 0.05))
slip("P008", "material drilled out on the light side (310 deg)", accept_angle(310.0, 130.0, 0.5))
slip("P104", "the set a, e accepted", {"a", "e"} == set(right))
for chosen in (("a", "b", "e"), ("a", "c", "e"), ("a", "d", "e"), ("a",)):
    slip("P104", "the set " + ", ".join(chosen), set(chosen) == set(right))
p107_key = ("disc A", "0 deg line", "clockwise")
for label, given in (("disc A, 0 deg line, clockwise accepted", p107_key),
                     ("disc B chosen to stay", ("disc B", "0 deg line", "clockwise")),
                     ("the 180 deg line chosen for the bottom", ("disc A", "180 deg line", "clockwise")),
                     ("counter-clockwise chosen", ("disc A", "0 deg line", "counter-clockwise"))):
    slip("P107", label, given == p107_key)
slip("P108", "counter-clockwise chosen", "counter-clockwise" == "clockwise")
slip("P106", "answer to three figures, 1010 rev/min, accepted", accept(1010.0, N6, RT, 0.5))
bad_all = 0
for n, (item, desc, ok) in enumerate(SLIPS):
    expect = desc.endswith("accepted") or "accepted (" in desc or desc.startswith("a reading")
    good = ok if expect else not ok
    bad_all += 0 if good else 1
    if n >= first_new:
        out(f"{item}: {desc}", ("accepted" if ok else "rejected") + ("" if good else "   <-- NOT AS INTENDED"))
out("all marking checks behaving as intended", f"{len(SLIPS) - bad_all} of {len(SLIPS)}")


# Every numeric value of the fixtures in full, in SI units (angles in radians), one labelled line each.
print("Fixture values in full, SI units, angles in radians (cited by draft/fixtures.json)")


def fx(fid, key, value):
    if isinstance(value, (list, tuple)):
        text = "; ".join(" ".join(full(a) for a in v) if isinstance(v, (list, tuple)) else full(v) for v in value)
    else:
        text = full(value)
    out(f"{fid} {key}:", text)


def u_all(ms):
    x, y = u_cart(ms)
    return x, y, math.hypot(x, y), math.atan2(y, x) % TWO_PI


def fx_run(fid, ms, rc=None, n_rpm=None):
    x, y, size, ang = u_all(ms)
    fx(fid, "unbalanceX", x)
    fx(fid, "unbalanceY", y)
    fx(fid, "unbalance", size)
    fx(fid, "unbalanceAngle", ang)
    if n_rpm is not None:
        fx(fid, "rotatingForce", (n_rpm * RPM) ** 2 * size)
    if rc is not None:
        fx(fid, "correctionMass", size / rc)
        fx(fid, "correctionAngle", (ang + math.pi) % TWO_PI)


def fx_drawing(fid, ms, scale):
    worst, tau, _, _ = silent_graphical(ms, scale)
    fx(fid, "graphicalTolerance", tau)
    fx(fid, "worstDrawingError", worst)


W = 1200 * RPM
_, _, s0, a0 = u_all([(1.0, 0.1, 0.0)])
x0f, y0f = u_cart([(1.0, 0.1, 0.0)])
fx("F0", "unbalanceX", x0f)
fx("F0", "unbalanceY", y0f)
fx("F0", "correctionMass", s0 / 0.05)
fx("F0", "correctionAngle", (a0 + math.pi) % TWO_PI)

x, y, s1, a1f = u_all(PRESET)
fx("F1", "massRadius", [m * r for m, r, t in PRESET])
fx("F1", "sumMassRadius", scale_of(PRESET))
fx_run("F1", PRESET, 0.160, 1200)

f600, f2400 = (600 * RPM) ** 2 * s1, (2400 * RPM) ** 2 * s1
fx("F2", "rotatingForce600", f600)
fx("F2", "rotatingForce2400", f2400)
fx("F2", "ratio600To1200", f600 / (W ** 2 * s1))
fx("F2", "ratio2400To1200", f2400 / (W ** 2 * s1))

mcf = s1 / 0.160
for i, a in enumerate((0.0, 90.0, 180.0, 210.0, 211.0, 212.0, 213.0, 215.0, ang360((a1f + math.pi) % TWO_PI))):
    left = math.hypot(*u_cart(PRESET + [(mcf, 0.160, a)]))
    fx("F3", f"trial{i}.residual", left)
    if i < 8:
        fx("F3", f"trial{i}.residualForce", W ** 2 * left)
        fx("F3", f"trial{i}.residualShare", left / s1)

gm4, m4, rest4, travel4 = knife_edge(PRESET, "section 11")
fx("F4", "greatestWeightMoment", gm4)
fx("F4", "weightMoment", m4)
fx("F4", "restRotorAngle", rest4)
fx("F4", "turnToRestClockwise", travel4)
fx("F4", "unbalanceWorldAngleAtRest", (a1f + rest4) % TWO_PI)

gm5, m5, _, _ = knife_edge(PRESET + [(mcf, 0.160, ang360((a1f + math.pi) % TWO_PI))], "section 11")
fx("F5", "greatestWeightMoment", gm5)
fx("F5", "weightMoment", m5)

for lab, ph in (("phi0", 0.0), ("phi90", 90.0 * RAD)):
    fx("F6", f"{lab}.forceOnBearingsX", W ** 2 * (x * math.cos(ph) - y * math.sin(ph)))
    fx("F6", f"{lab}.forceOnBearingsY", W ** 2 * (x * math.sin(ph) + y * math.cos(ph)))
    fx("F6", f"{lab}.weightMoment", moment_closed(PRESET, ph))
fx("F6", "directEvaluationDifferenceAt2Pi", abs(W ** 2 * (x * math.cos(TWO_PI) - y * math.sin(TWO_PI)) - W ** 2 * x))

unit7 = 0.5e-3
fx("F7", "arrowLengthsUnits", [m * r / unit7 for m, r, t in PRESET])
hx = hy = 0.0
heads7 = []
for m, r, t in PRESET:
    hx += m * r * math.cos(t * RAD) / unit7
    hy += m * r * math.sin(t * RAD) / unit7
    heads7.append([hx, hy])
fx("F7", "headsUnits", heads7)
fx("F7", "closingSideUnits", s1 / unit7)
fx_drawing("F7", PRESET, 0.5)

fx("F8", "unbalance", u_all(EQ)[2])
fx("F10", "unbalanceX", x0_)
fx("F10", "unbalanceY", y0_)
fx("F10", "changeFromF1", math.hypot(x0_ - x, y0_ - y))
fx("F11", "largestChangeOverS", worst_perm)
for n in (600, 2400):
    w = n * RPM
    fx("F12", f"correctionMassFromForce{n}", (w * w * s1) / (w * w * 0.160))
for i, rc in enumerate((0.080, 0.160, 0.320)):
    fx("F13", f"correctionMass{i}", s1 / rc)
    fx("F13", f"correctionMassRadius{i}", s1 / rc * rc)
s7 = u_all(P2M)[2]
fx("F14", "case0.radiusNeeded", s7 / 0.1)
fx("F14", "case1.correctionRadius", s7 / 0.25)
fx("F15", "unbalance", math.hypot(xb, yb))

fx_run("F24", P001, 0.150, 450)
fx_run("F25", P002, 0.120)
fx_drawing("F25", P002, 2.0)

_, _, s3, a3f = u_all(ms_rm)
fx("F26", "remove.correctionMass", s3 / 0.090)
fx("F26", "remove.correctionAngle", a3f)
fx("F26", "add.correctionMass", s3 / 0.120)
fx("F26", "add.correctionAngle", (a3f + math.pi) % TWO_PI)
fx("F26", "rotatingForce", (3000 * RPM) ** 2 * s3)
fx("F26", "greatestWeightMoment", G * s3)

fx("F27", "force1800", 45.0 * (1800 / 900) ** 2)
fx("F27", "force600", 45.0 * (600 / 900) ** 2)
fx("F27", "speedForTargetForceRadPerS", N125 * RPM)
fx("F27", "unbalance", U4)
fx_run("F28", P005, 0.180, 900)
fx_run("F29", P006, 0.100)
fx_drawing("F29", P006, 1.5)

_, _, _, a7f = u_all(P2M)
fx("F30", "unbalance", s7)
fx("F30", "unbalanceAngle", a7f)
fx("F30", "givenMass.correctionRadius", s7 / 2.5)
fx("F30", "givenMass.correctionAngle", (a7f + math.pi) % TWO_PI)
fx("F30", "givenRadius.correctionMass", s7 / 0.100)
fx("F30", "greatestWeightMoment", G * s7)

fx("F31", "force3000", (3000 * RPM) ** 2 * U8)
fx("F31", "force3600", (3600 * RPM) ** 2 * U8)
fx("F31", "ratio", (3600 * RPM) ** 2 * U8 / ((3000 * RPM) ** 2 * U8))
fx("F31", "speedLimitRadPerS", math.sqrt(50.0 / U8))
fx("F31", "speedLimitRevPerMin", math.sqrt(50.0 / U8) / RPM)
fx("F31", "remove.correctionMass", U8 / 0.100)
fx("F31", "remove.correctionAngle", 130.0 * RAD)

fx_run("F32", P101)
fx_run("F33", P102)
fx_drawing("F33", P102, 1.0)
fx_run("F34", P103, 0.140)

_, _, s4, a4f = u_all(P104)
fx("F35", "unbalance", s4)
fx("F35", "unbalanceAngle", a4f)
for k, (m, r, t) in opts.items():
    fx("F35", f"option_{k}.residualShare", math.hypot(*u_cart(P104 + [(m, r, t)])) / s4)

fx("F36", "force2250", 96.0 * (2250 / 1500) ** 2)
fx("F36", "force750", 96.0 * (750 / 1500) ** 2)
fx("F37", "speedLimitRadPerS", math.sqrt(200.0 / 0.018))
fx("F37", "speedLimitRevPerMin", math.sqrt(200.0 / 0.018) / RPM)
fx("F38", "discA.unbalance", u_all(DA)[2])
_, _, sdb, adb = u_all(DB)
fx("F38", "discB.unbalance", sdb)
fx("F38", "discB.unbalanceAngle", adb)
_, m0db, restdb, _ = knife_edge(DB, "section 11")
fx("F38", "discB.restRotorAngle", restdb)
fx("F38", "discB.weightMoment", m0db)
fx("F39", "weightMoment", moment_closed([(1.0, 0.012, 0.0)], 0.0))
fx("F39", "sizeOfMoment", abs(moment_closed([(1.0, 0.012, 0.0)], 0.0)))

# ----------------------------------------------------------------------------------
# Section 12 was appended for runtime wave 2 (SSOT revision 0.6). It only adds lines. It prints the
# numbers of the written lesson pages that no fixture holds: the values of the working steps, the
# drawn heads of the polygons and the values of the slips that get their own reply. make_fixtures.py
# copies them into the "written" block of draft/fixtures.json.
head("12. NUMBERS OF THE WRITTEN LESSON PAGES THAT NO FIXTURE HOLDS (SSOT revision 0.6)")
WRITTEN = {}                # key -> (value or list, unit)


def wr(key, value, unit):
    if isinstance(value, list):
        text = "; ".join(" ".join(full(a) for a in v) if isinstance(v, list) else full(v) for v in value)
    else:
        text = full(value)
    out(f"12 {key}:", text)
    WRITTEN[key] = (value, unit)


def parts_of(key, ms):
    wr(f"{key}MassRadiusKgM", [m * r for m, r, t in ms], "kg m")
    wr(f"{key}PartsXKgM", [m * r * math.cos(t * RAD) for m, r, t in ms], "kg m")
    wr(f"{key}PartsYKgM", [m * r * math.sin(t * RAD) for m, r, t in ms], "kg m")


def polygon_of(key, ms, unit):
    hx = hy = 0.0
    heads = []
    for m, r, t in ms:
        hx += m * r * math.cos(t * RAD) / unit
        hy += m * r * math.sin(t * RAD) / unit
        heads.append([hx, hy])
    wr(f"{key}ArrowUnits", [m * r / unit for m, r, t in ms], "drawing unit")
    wr(f"{key}HeadsUnits", heads, "drawing unit")
    wr(f"{key}ClosingUnits", math.hypot(hx, hy), "drawing unit")


def calculator_angle(ms):
    x, y = u_cart(ms)
    return math.degrees(math.atan(y / x))


wr("c1MassRadiusKgM", 0.20 * 0.150, "kg m")
wr("c1Pull150N", F_c1, "N")
wr("c1Pull300N", F_c1r, "N")
wr("c5Moment981Nm", 9.81 * p["size"], "N m")

parts_of("p001", P001)
wr("p001CalculatorAngleDeg", calculator_angle(P001), "deg")
bal1 = ang360(r1["thc"]) * RAD
wr("p001BalancePartXKgM", r1["mc"] * 0.150 * math.cos(bal1), "kg m")
wr("p001BalancePartYKgM", r1["mc"] * 0.150 * math.sin(bal1), "kg m")
wr("p001OppositeHeaviestDeg", (200.0 + 180.0) % 360.0, "deg")

parts_of("p002", P002)
polygon_of("p002", P002, 2.0e-3)
wr("p002CarefulErrorKgM", worst_v, "kg m")
wr("p002CarefulErrorSizePercent", 100.0 * worst_l / u2, "percent")
wr("p002CarefulErrorAngleDeg", math.degrees(worst_a), "deg")

wr("p003UnbalanceGMM", sizem * 1e6, "g mm")
wr("p003RadiusFor30gM", sizem / 0.030, "m")
wr("p003TurnToRestDeg", math.degrees(travel3), "deg")
wr("p003HeavySideAtRestDeg", ang360(75 * RAD + rest3), "deg")

wr("p004SpeedRatio600", 600.0 / 900.0, "1")
wr("p004SpeedRatio600Squared", (600.0 / 900.0) ** 2, "1")
wr("p004ForceRatio125", 125.0 / 45.0, "1")
wr("p004SpeedRatio125", N125 / 900.0, "1")

parts_of("p005", P005)
wr("p005CalculatorAngleDeg", calculator_angle(P005), "deg")
wr("p005SlipForceKgMMN", r5["F"] * 1000, "N")

parts_of("p006", P006)
polygon_of("p006", P006, 1.5e-3)

parts_of("p007", P2M)
wr("p007SlipRadiusM", r7["size"] * 2.5, "m")

wr("p008SlipForceProportionalN", F8a * 1.2, "N")
wr("p008SlipLightSideDeg", (130.0 + 180.0) % 360.0, "deg")
wr("p008ForceRatio", 1.2 ** 2, "1")

parts_of("p101", P101)
wr("p101SlipSumKgM", scale_of(P101), "kg m")
wr("p101SlipMassesAloneKg", math.hypot(xm, ym), "kg")
wr("p101SlipMassesAloneDeg", ang360(math.atan2(ym, xm)), "deg")
wr("p101SlipQuadrantDeg", e_ang + 180.0, "deg")

parts_of("p102", P102)
polygon_of("p102", P102, 1.0e-3)
wr("p102Slip145ShiftKgM", math.dist(u_cart(P102[:2] + [(0.5, 0.140, 145.0)]), u_cart(P102)), "kg m")

parts_of("p103", P103)
wr("p103SlipOppositeHeaviestDeg", (70.0 + 180.0) % 360.0, "deg")
wr("p103SlipTimesRadiusKg", a3["size"] * 0.140, "kg")

wr("p104OptionMassRadiusKgM", [m * r for m, r, t in opts.values()], "kg m")

wr("p105SlipProportional2250N", 96.0 * (2250.0 / 1500.0), "N")
wr("p105SlipProportional750N", 96.0 * (750.0 / 1500.0), "N")

wr("p106OmegaSquared", 200.0 / 0.018, "(rad/s)^2")
wr("p106SlipNoSquareRootRevPerMin", (200.0 / 0.018) / RPM, "rev/min")
wr("p106SlipKgMMRevPerMin", math.sqrt(200.0 / 18.0) / RPM, "rev/min")

wr("p107MassRadiusKgM", [m * r for m, r, t in DA + DB], "kg m")
wr("p107TurnDeg", math.degrees(travB), "deg")

wr("p108SlipKgMMNm", G * 12.0, "N m")
wr("p108SlipNoGNm", 0.012, "N m")
wr("p108Moment981Nm", 9.81 * 0.012, "N m")
p7x, p7y = u_cart(P2M)
wr("p007UnbalanceXKgM", p7x, "kg m")
wr("p007UnbalanceYKgM", p7y, "kg m")
wr("p104MassRadiusOfDiscKgM", [m * r for m, r, t in P104], "kg m")
wr("p105SpeedRatios", [2250.0 / 1500.0, 750.0 / 1500.0], "1")
