#!/usr/bin/env python3
"""Friction and drives (F01 to F08): independent reference numbers for the chapter master plan.

Pure Python standard library. Nothing here imports or copies the application's code.
Wherever possible each quantity is found twice, by methods that do not share a formula:
  F01  resolved force balance (2 x 2 solve)      against  friction-angle closed forms; search; time stepping
  F02  force balance on the unwrapped thread      against  tan(phi +/- lambda); work balance over one turn
  F03  numerical integration of the pressure      against  effective-radius closed forms
  F04  integration over disc and cone surfaces    against  closed forms; time stepping against energy balance
  F05  tangent-line construction with coordinates against  closed-form length and wrap
  F06  force balance on many short belt elements  against  exp(mu theta); search against closed-form best speed
  F07  vector moment balance on the lever         against  lever formulas; summed element friction for the band
  F08  bisection on the chord, finite differences against  closed-form pitch radius and chain speed
Run:  py -3.11 -B ch05_reference.py > ch05_reference_output.txt      (python3 -B on other systems)
A summary block prints the largest disagreement per quantity; corrections of 24 December 2026 follow it.
Convention F-xy-ccw-v1: x right, y up, counter-clockwise positive, SI units, g = 9.81 m/s2.
"""
import math
import sys

G = 9.81
DEG = math.pi / 180.0
TAU = 2.0 * math.pi
WORST = {}  # quantity -> largest relative disagreement between two methods
ORDER = []


def note(key, a, b):
    d = abs(a - b) / max(abs(a), abs(b), 1e-300)
    if key not in WORST:
        WORST[key] = 0.0
        ORDER.append(key)
    WORST[key] = max(WORST[key], d)
    return d


def rpm(n):
    return n * TAU / 60.0


def solve2(a11, a12, a21, a22, b1, b2):
    det = a11 * a22 - a12 * a21
    return ((b1 * a22 - a12 * b2) / det, (a11 * b2 - b1 * a21) / det)


def golden_min(f, lo, hi, it=200):
    g = (math.sqrt(5) - 1) / 2
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc < fd:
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


_GX = (-math.sqrt(3.0 / 5.0), 0.0, math.sqrt(3.0 / 5.0))
_GW = (5.0 / 9.0, 8.0 / 9.0, 5.0 / 9.0)


def integrate(f, a, b, n=2000):
    """Composite three-point Gauss-Legendre rule; never evaluates the end points."""
    h = (b - a) / n
    tot = 0.0
    for i in range(n):
        mid = a + (i + 0.5) * h
        for x, w in zip(_GX, _GW):
            tot += w * f(mid + 0.5 * h * x)
    return 0.5 * h * tot


def rule(title):
    print("=" * 100)
    print(title)


# --------------------------------------------------------------------------------------------- F01
def f01_effort_closed(W, al, mu, th, s):
    """Force at angle th above the up-slope direction that puts the block on the point of moving
    up the plane (s = +1) or leaves it on the point of moving down (s = -1). Friction-angle form."""
    ph = math.atan(mu)
    return W * math.sin(al + s * ph) / math.cos(th - s * ph)


def f01_effort_components(W, al, mu, th, s):
    """Same quantity from the two resolved equations, friction at its limit mu N against the motion."""
    # along the plane (up-slope positive):  P cos th - W sin al - s mu N = 0
    # normal to the plane (outward):        N + P sin th - W cos al = 0
    return solve2(math.cos(th), -s * mu, math.sin(th), 1.0, W * math.sin(al), W * math.cos(al))


def f01_state(m, al, mus, muk, P, th):
    """Classify a block under a force P at angle th above the up-slope direction."""
    W = m * G
    N = W * math.cos(al) - P * math.sin(th)
    if N <= 0:
        return {"state": "lifts off the plane", "N": N}
    need = W * math.sin(al) - P * math.cos(th)  # friction needed on the block, up-slope positive
    if abs(need) <= mus * N:
        return {"state": "at rest, friction holds", "N": N, "need": need, "limit": mus * N, "F": need, "a": 0.0}
    if need > 0:
        F = muk * N  # block slides down, friction acts up the slope
        return {"state": "slides down the plane", "N": N, "need": need, "limit": mus * N, "F": F,
                "a": (P * math.cos(th) - W * math.sin(al) + F) / m}
    F = -muk * N
    return {"state": "slides up the plane", "N": N, "need": need, "limit": mus * N, "F": F,
            "a": (P * math.cos(th) - W * math.sin(al) + F) / m}


def f01_efforts(tag, m, al_deg, mu, th_deg=0.0):
    W, al, th = m * G, al_deg * DEG, th_deg * DEG
    out = {}
    for s, word in ((+1, "start it up the plane"), (-1, "keep it from sliding down")):
        a = f01_effort_closed(W, al, mu, th, s)
        b, N = f01_effort_components(W, al, mu, th, s)
        note("F01 effort at the point of slipping (resolved balance vs friction-angle form)", a, b)
        out[s] = (a, N)
        print(f"    [{tag}] force at {th_deg:g} deg above the plane to {word}: {a:.3f} N (resolved balance {b:.3f} N), N = {N:.3f} N, mu N = {mu*N:.3f} N")
    return out


def f01_slide(m, al, muk, dist, dt=1e-5):
    """Speed after sliding 'dist' from rest: time stepping against the work-energy result."""
    W = m * G
    a = G * (math.sin(al) - muk * math.cos(al))
    v_energy = math.sqrt(2.0 * (W * math.sin(al) - muk * W * math.cos(al)) * dist / m)
    x = v = t = 0.0
    while True:
        v2 = v + a * dt
        x2 = x + 0.5 * (v + v2) * dt
        if x2 >= dist:
            f = (dist - x) / (x2 - x)
            v_step, t_step = v + f * (v2 - v), t + f * dt
            break
        x, v, t = x2, v2, t + dt
    note("F01 speed after sliding (time stepping vs work and energy)", v_step, v_energy)
    return a, v_energy, v_step, t_step


def block_f01():
    rule("F01 Friction and inclined plane")
    m, al_d, mus, muk = 40.0, 20.0, 0.30, 0.25
    W, al = m * G, al_d * DEG
    ph = math.atan(mus)
    print(f"[F01 preset] crate {m:g} kg (W = {W:.2f} N) on a ramp at {al_d:g} deg, mu_s = {mus}, mu_k = {muk}; friction angle {ph/DEG:.3f} deg; angle of repose {ph/DEG:.3f} deg")
    s = f01_state(m, al, mus, muk, 0.0, 0.0)
    print(f"    no applied force: N = {s['N']:.3f} N, friction needed = {s['need']:.3f} N, limit mu_s N = {s['limit']:.3f} N -> {s['state']}")
    f01_efforts("preset", m, al_d, mus, 0.0)
    a_cl = W * math.sin(al + ph)
    th_num, p_num = golden_min(lambda th: f01_effort_components(W, al, mus, th, +1)[0], -0.5, 1.2)
    note("F01 least effort (search vs closed form)", p_num, a_cl)
    note("F01 angle of least effort (search vs friction angle)", th_num, ph)
    print(f"    least force to start it up: {a_cl:.3f} N at {ph/DEG:.3f} deg above the plane (search: {p_num:.3f} N at {th_num/DEG:.3f} deg)")
    h_cl = W * math.tan(al + ph)
    h_b, _ = f01_effort_components(W, al, mus, -al, +1)
    note("F01 horizontal effort (resolved balance vs W tan(alpha + phi))", h_cl, h_b)
    print(f"    horizontal force to start it up: {h_cl:.3f} N (resolved balance {h_b:.3f} N)")
    a, v_e, v_s, t_s = f01_slide(m, al, muk, 2.0)
    print(f"    released: slides down at {a:.4f} m/s2; after 2 m the speed is {v_e:.4f} m/s by work and energy, {v_s:.4f} m/s by time stepping ({t_s:.4f} s)")
    print(f"    pulled straight off the plane (90 deg): contact is lost at W cos(alpha) = {W*math.cos(al):.3f} N")
    for al2 in (15.0, 10.0):
        s = f01_state(m, al2 * DEG, mus, muk, 0.0, 0.0)
        print(f"    same crate at {al2:g} deg, no applied force: N = {s['N']:.3f} N, friction acting = {s['F']:.3f} N, limit = {s['limit']:.3f} N -> {s['state']}")
    f01_efforts("preset at 15 deg", m, 15.0, mus, 0.0)

    print("-- F01 solved and practice cases")
    m, al_d, mu, th_d = 60.0, 12.0, 0.25, 25.0
    W, al, ph = m * G, al_d * DEG, math.atan(mu)
    print(f"[F01-W2] {m:g} kg, ramp {al_d:g} deg, mu = {mu} (friction angle {ph/DEG:.3f} deg), rope at {th_d:g} deg above the plane; W = {W:.2f} N")
    f01_efforts("F01-W2 rope", m, al_d, mu, th_d)
    f01_efforts("F01-W2 along the plane", m, al_d, mu, 0.0)
    th_num, p_num = golden_min(lambda th: f01_effort_components(W, al, mu, th, +1)[0], -0.5, 1.2)
    note("F01 least effort (search vs closed form)", p_num, W * math.sin(al + ph))
    note("F01 angle of least effort (search vs friction angle)", th_num, ph)
    print(f"    least force {W*math.sin(al+ph):.3f} N at {ph/DEG:.3f} deg (search {p_num:.3f} N at {th_num/DEG:.3f} deg)")
    m, al_d, mu = 25.0, 35.0, 0.40
    W, al, ph = m * G, al_d * DEG, math.atan(mu)
    print(f"[F01-P1] {m:g} kg, plane {al_d:g} deg, mu = {mu} (friction angle {ph/DEG:.3f} deg); W = {W:.2f} N")
    f01_efforts("F01-P1 along the plane", m, al_d, mu, 0.0)
    h_cl = W * math.tan(al + ph)
    h_b, _ = f01_effort_components(W, al, mu, -al, +1)
    note("F01 horizontal effort (resolved balance vs W tan(alpha + phi))", h_cl, h_b)
    hd_cl = W * math.tan(al - ph)
    hd_b, _ = f01_effort_components(W, al, mu, -al, -1)
    note("F01 horizontal effort (resolved balance vs W tan(alpha + phi))", hd_cl, hd_b)
    print(f"    horizontal force to start it up {h_cl:.3f} N; horizontal force that just holds it {hd_cl:.3f} N (resolved balance {h_b:.3f}, {hd_b:.3f})")
    m, al_d, mus, muk = 15.0, 10.0, 0.35, 0.30
    print(f"[F01-P2] {m:g} kg, plane {al_d:g} deg, mu_s = {mus}, mu_k = {muk}; W = {m*G:.2f} N, W sin = {m*G*math.sin(al_d*DEG):.3f} N")
    for P in (0.0, 20.0, 90.0):
        s = f01_state(m, al_d * DEG, mus, muk, P, 0.0)
        print(f"    push of {P:g} N up the plane: N = {s['N']:.3f} N, friction needed {s['need']:+.3f} N (up-slope positive), limit {s['limit']:.3f} N -> {s['state']}; friction acting {s['F']:+.3f} N, acceleration {s['a']:+.4f} m/s2")
    f01_efforts("F01-P2", m, al_d, mus, 0.0)

    print("-- F01 starter hand-check (10 kg, 30 deg, g = 9.81)")
    W = 10.0 * G
    print(f"    N = {W*math.cos(30*DEG):.3f} N (starter 84.957); down-slope part of the weight = {W*math.sin(30*DEG):.3f} N (starter 49.05); least mu_s to stay = tan 30 = {math.tan(30*DEG):.5f} (starter 0.57735)")


# --------------------------------------------------------------------------------------------- F02
def f02_closed(W, dm, lead, mu):
    lam, ph = math.atan(lead / (math.pi * dm)), math.atan(mu)
    return lam, ph, 0.5 * W * dm * math.tan(ph + lam), 0.5 * W * dm * math.tan(ph - lam)


def f02_balance(W, dm, lead, mu):
    """Unwrapped thread: a block on a slope of angle lambda, moved by a horizontal force at the mean radius."""
    lam = math.atan(lead / (math.pi * dm))
    c, s = math.cos(lam), math.sin(lam)
    # raising: friction acts down the slope.   x: P - N s - mu N c = 0 ;  y: N c - mu N s - W = 0
    Pr, Nr = solve2(1.0, -(s + mu * c), 0.0, c - mu * s, 0.0, W)
    # lowering: friction acts up the slope, effort pushes the other way.  x: -P - N s + mu N c = 0 ; y: N c + mu N s - W = 0
    Pl, Nl = solve2(-1.0, -(s - mu * c), 0.0, c + mu * s, 0.0, W)
    slide = math.pi * dm / c  # distance slid along the thread in one turn
    Tr_work = (W * lead + mu * Nr * slide) / TAU  # work in = load lifted + friction work
    Tl_work = (mu * Nl * slide - W * lead) / TAU  # work in + load lowered = friction work
    return 0.5 * Pr * dm, 0.5 * Pl * dm, Tr_work, Tl_work


def f02_case(tag, W, dm, lead, mu, mu_c=0.0, Rc=0.0, handle=None):
    lam, ph, Tr, Tl = f02_closed(W, dm, lead, mu)
    Tr_b, Tl_b, Tr_w, Tl_w = f02_balance(W, dm, lead, mu)
    for a, b in ((Tr, Tr_b), (Tl, Tl_b)):
        note("F02 thread torque (force balance vs tan(phi +/- lambda))", a, b)
    for a, b in ((Tr_b, Tr_w), (Tl_b, Tl_w)):
        note("F02 thread torque (work balance over one turn vs force balance)", a, b)
    eta_a = math.tan(lam) / math.tan(lam + ph)
    eta_b = W * lead / (TAU * Tr_b)
    note("F02 thread efficiency (work ratio vs tan(lambda)/tan(lambda + phi))", eta_a, eta_b)
    lock = "self-locking (the load stays)" if ph >= lam else "overhauling (the load runs down)"
    print(f"[{tag}] W = {W:g} N, mean dia {dm*1e3:g} mm, lead {lead*1e3:g} mm, mu = {mu}")
    print(f"    lead angle {lam/DEG:.3f} deg, friction angle {ph/DEG:.3f} deg -> {lock}")
    print(f"    thread torque to raise {Tr:.3f} N.m (force balance {Tr_b:.3f}, work balance {Tr_w:.3f})")
    if Tl >= 0:
        print(f"    thread torque to lower {Tl:.3f} N.m (force balance {Tl_b:.3f}, work balance {Tl_w:.3f})")
    else:
        print(f"    torque needed to hold the load back while lowering {-Tl:.3f} N.m (force balance {-Tl_b:.3f}, work balance {-Tl_w:.3f})")
    print(f"    efficiency of the thread alone {eta_a*100:.2f} % (work ratio {eta_b*100:.2f} %)")
    if mu_c > 0:
        Tc = mu_c * W * Rc
        print(f"    collar: mu_c = {mu_c}, friction radius {Rc*1e3:g} mm -> collar torque {Tc:.3f} N.m; total to raise {Tr+Tc:.3f} N.m, total to lower {Tl+Tc:.3f} N.m; overall efficiency {W*lead/(TAU*(Tr+Tc))*100:.2f} %")
        if handle:
            print(f"    force at the end of a {handle*1e3:g} mm handle: raise {(Tr+Tc)/handle:.2f} N, lower {(Tl+Tc)/handle:.2f} N")
    return lam, ph, Tr, Tl


def block_f02():
    rule("F02 Power screws and screw jack")
    W, do, pitch, mu = 8000.0, 0.030, 0.006, 0.15
    dm = do - pitch / 2
    print(f"[F02 preset] square thread, outside dia {do*1e3:g} mm, pitch {pitch*1e3:g} mm -> mean dia {dm*1e3:g} mm")
    print(f"    one turn unwrapped is a ramp {pitch*1e3:g} mm high on a base of pi x dm = {math.pi*dm*1e3:.3f} mm ({math.hypot(pitch, math.pi*dm)*1e3:.3f} mm along the slope)")
    f02_case("F02 preset, single start", W, dm, pitch, mu, 0.12, 0.020, 0.400)
    f02_case("F02 preset, two starts", W, dm, 2 * pitch, mu, 0.12, 0.020, 0.400)
    f02_case("F02 preset, three starts", W, dm, 3 * pitch, mu, 0.12, 0.020, 0.400)
    ph = math.atan(mu)
    lam_b, neg = golden_min(lambda lam: -math.tan(lam) / math.tan(lam + ph), 0.01, 1.4)
    lam_cl, eta_cl = math.pi / 4 - ph / 2, (1 - math.sin(ph)) / (1 + math.sin(ph))
    note("F02 best efficiency (search vs (1 - sin phi)/(1 + sin phi))", -neg, eta_cl)
    note("F02 lead angle of best efficiency (search vs 45 deg - phi/2)", lam_b, lam_cl)
    print(f"    mu = {mu}: best thread efficiency {eta_cl*100:.2f} % at a lead angle of {lam_cl/DEG:.3f} deg (search {-neg*100:.2f} % at {lam_b/DEG:.3f} deg)")
    print(f"    mu = {mu}: efficiency when the lead angle equals the friction angle {math.tan(ph)/math.tan(2*ph)*100:.3f} % = (1 - mu^2)/2 = {(1-mu*mu)/2*100:.3f} %")
    print("-- F02 solved and practice cases")
    f02_case("F02-P1", 25000.0, 0.050 - 0.004, 0.016, 0.12, 0.10, 0.030, 0.600)
    f02_case("F02-P2", 5000.0, 0.040, 0.020, 0.10)
    print("-- F02 starter hand-check (W 1000 N, dm 0.04 m, mu 0.1, tan(lambda) 0.05)")
    lam, ph, Tr, Tl = f02_closed(1000.0, 0.04, 0.05 * math.pi * 0.04, 0.1)
    Tr_b, Tl_b, _, _ = f02_balance(1000.0, 0.04, 0.05 * math.pi * 0.04, 0.1)
    print(f"    raise {Tr:.6f} N.m (starter 3.015075), lower {Tl:.6f} N.m (starter 0.995025); force balance {Tr_b:.6f}, {Tl_b:.6f}")


# --------------------------------------------------------------------------------------------- F03
def reff_pressure(ri, ro):
    return (2.0 / 3.0) * (ro ** 3 - ri ** 3) / (ro ** 2 - ri ** 2)


def reff_wear(ri, ro):
    return 0.5 * (ro + ri)


def annulus_numeric(W, mu, ri, ro, law):
    """Torque from the pressure distribution itself. law 'p': p constant. law 'w': p r constant."""
    if law == "p":
        k = W / integrate(lambda r: TAU * r, ri, ro)                 # p = k
        load = integrate(lambda r: k * TAU * r, ri, ro)
        torque = integrate(lambda r: mu * k * r * TAU * r, ri, ro)
        return torque, load, k, k
    k = W / integrate(lambda r: TAU, ri, ro)                         # p r = k
    load = integrate(lambda r: k * TAU, ri, ro)
    torque = integrate(lambda r: mu * k * TAU * r, ri, ro)
    return torque, load, (k / ri if ri > 0 else float("inf")), k / ro


def f03_case(tag, W, mu, ri, ro, n_rpm, collars=1):
    print(f"[{tag}] W = {W:g} N, mu = {mu}, inner radius {ri*1e3:g} mm, outer radius {ro*1e3:g} mm, {n_rpm:g} rev/min ({rpm(n_rpm):.4f} rad/s)")
    res = {}
    for law, name, reff in (("p", "uniform pressure", reff_pressure(ri, ro)), ("w", "uniform wear", reff_wear(ri, ro))):
        T = mu * W * reff
        Tn, load, p_in, p_out = annulus_numeric(W, mu, ri, ro, law)
        note("F03 bearing torque (integration of the pressure vs effective radius)", T, Tn)
        note("F03 axial load recovered from the pressure (integration vs given)", load, W)
        res[law] = T
        p_in, p_out = p_in / collars, p_out / collars     # several collars share the load; the torque does not change
        ptxt = f"pressure {p_in/1e6:.4f} MPa everywhere" if law == "p" else (
            f"pressure {p_in/1e6:.4f} MPa at the inner edge, {p_out/1e6:.4f} MPa at the outer edge" if ri > 0
            else f"pressure without limit at the centre, {p_out/1e6:.4f} MPa at the outer edge")
        print(f"    {name}: friction radius {reff*1e3:.4f} mm, torque {T:.4f} N.m (integration {Tn:.4f}), power lost {T*rpm(n_rpm):.2f} W; {ptxt}")
    print(f"    uniform pressure gives {100*(res['p']/res['w']-1):.3f} % more torque than uniform wear (ratio {res['p']/res['w']:.5f})")
    return res


def block_f03():
    rule("F03 Pivot and collar bearings")
    f03_case("F03 preset collar", 12000.0, 0.05, 0.030, 0.060, 240.0)
    f03_case("F03 preset, solid pivot of the same outer radius", 12000.0, 0.05, 0.0, 0.060, 240.0)
    f03_case("F03 preset, narrow ring 55 to 60 mm", 12000.0, 0.05, 0.055, 0.060, 240.0)
    print("-- F03 solved and practice cases")
    f03_case("F03-W2 solid flat pivot, 100 mm shaft", 20000.0, 0.06, 0.0, 0.050, 150.0)
    W, ri, ro, mu, p_allow = 30000.0, 0.040, 0.070, 0.04, 0.4e6
    area = math.pi * (ro ** 2 - ri ** 2)
    n_min = W / (p_allow * area)
    n_col = math.ceil(n_min)
    print(f"[F03-P1 multi-collar] bearing area of one collar {area*1e6:.2f} mm2, load one collar may take at {p_allow/1e6:g} MPa = {p_allow*area:.1f} N, collars needed {n_min:.3f} -> {n_col}; pressure with {n_col} collars {W/(n_col*area)/1e6:.4f} MPa")
    f03_case(f"F03-P1 torque (the same for any number of collars; pressures for {n_col})", W, mu, ri, ro, 120.0, collars=n_col)
    f03_case("F03-P2", 9000.0, 0.05, 0.045, 0.075, 300.0)
    print("-- F03 starter hand-check (ri 0.02, ro 0.04 m, W 1000 N, mu 0.1)")
    print(f"    uniform wear {0.1*1000*reff_wear(0.02,0.04):.6f} N.m (starter 3), uniform pressure {0.1*1000*reff_pressure(0.02,0.04):.6f} N.m (starter 3.111111)")
    for law in ("w", "p"):
        Tn, _, _, _ = annulus_numeric(1000.0, 0.1, 0.02, 0.04, law)
        print(f"        by integration ({'uniform wear' if law == 'w' else 'uniform pressure'}): {Tn:.6f} N.m")


# --------------------------------------------------------------------------------------------- F04
def cone_numeric(W, mu, ri, ro, beta, law):
    """Integrate along the slant of the cone. Area of a ring: 2 pi r ds, with r = ri + s sin(beta)."""
    slant = (ro - ri) / math.sin(beta)
    shape = (lambda r: 1.0) if law == "p" else (lambda r: 1.0 / r)
    k = W / integrate(lambda s: shape(ri + s * math.sin(beta)) * math.sin(beta) * TAU * (ri + s * math.sin(beta)), 0.0, slant)
    torque = integrate(lambda s: mu * k * shape(ri + s * math.sin(beta)) * TAU * (ri + s * math.sin(beta)) ** 2, 0.0, slant)
    normal = integrate(lambda s: k * shape(ri + s * math.sin(beta)) * TAU * (ri + s * math.sin(beta)), 0.0, slant)
    return torque, normal, slant, k


def slip_sim(I1, w1, I2, w2, T, hold_driver=False, dt=1e-5):
    """Constant friction torque T between two rotors until their speeds meet. Returns time, common speed, heat."""
    t = heat = 0.0
    while True:
        n1 = w1 if hold_driver else w1 - T / I1 * dt
        n2 = w2 + T / I2 * dt
        if n1 - n2 <= 0.0:
            f = (w1 - w2) / ((w1 - w2) - (n1 - n2))
            heat += T * 0.5 * (w1 - w2) * f * dt
            return t + f * dt, w2 + f * (n2 - w2), heat
        heat += T * 0.5 * ((w1 - w2) + (n1 - n2)) * dt
        w1, w2, t = n1, n2, t + dt


def block_f04():
    rule("F04 Friction clutches")
    pairs, W, mu, ri, ro = 2, 3200.0, 0.30, 0.080, 0.120
    print(f"[F04 preset] single-plate clutch, {pairs} pairs of rubbing surfaces, W = {W:g} N, mu = {mu}, radii {ri*1e3:g} and {ro*1e3:g} mm")
    for law, name, reff in (("w", "uniform wear", reff_wear(ri, ro)), ("p", "uniform pressure", reff_pressure(ri, ro))):
        T = pairs * mu * W * reff
        Tn, load, p_in, p_out = annulus_numeric(W, mu, ri, ro, law)
        note("F04 plate clutch torque (integration vs effective radius)", T, pairs * Tn)
        print(f"    {name}: friction radius {reff*1e3:.4f} mm, torque {T:.4f} N.m (integration {pairs*Tn:.4f}); pressure {p_in/1e6:.4f} MPa inner, {p_out/1e6:.4f} MPa outer; power at 2400 rev/min {T*rpm(2400)/1e3:.3f} kW")
    print(f"    one rubbing pair only, uniform wear: {mu*W*reff_wear(ri,ro):.4f} N.m; double the spring force: {pairs*mu*2*W*reff_wear(ri,ro):.4f} N.m")

    print("-- F04 solved and practice cases")
    Tt, pmax, ratio, n = 120.0, 0.10e6, 1.5, 2
    ri_cl = (Tt / (n * mu * math.pi * pmax * (ratio ** 2 - 1.0))) ** (1.0 / 3.0)
    f = lambda r: n * mu * (TAU * pmax * r * (ratio * r - r)) * 0.5 * (ratio * r + r) - Tt
    ri_b = bisect(f, 0.001, 1.0)
    note("F04 clutch inner radius for a target torque (bisection vs cube root)", ri_cl, ri_b)
    Wn = TAU * pmax * ri_cl * (ratio - 1.0) * ri_cl
    print(f"[F04-W2 sizing] target {Tt:g} N.m, {n} pairs, mu = {mu}, pressure limit {pmax/1e6:g} MPa (uniform wear), outer = {ratio} x inner")
    print(f"    inner radius {ri_cl*1e3:.3f} mm (bisection {ri_b*1e3:.3f}), outer {ratio*ri_cl*1e3:.3f} mm, axial force {Wn:.2f} N; check torque {n*mu*Wn*reff_wear(ri_cl, ratio*ri_cl):.4f} N.m")
    ri_r, ro_r = 0.080, 0.120
    Wr = TAU * pmax * ri_r * (ro_r - ri_r)
    print(f"    rounded to {ri_r*1e3:g} and {ro_r*1e3:g} mm: axial force at the pressure limit {Wr:.2f} N, torque {n*mu*Wr*reff_wear(ri_r,ro_r):.4f} N.m")
    pairs, W, mu2, ri, ro = 4, 1500.0, 0.10, 0.060, 0.090
    for law, name, reff in (("w", "uniform wear", reff_wear(ri, ro)), ("p", "uniform pressure", reff_pressure(ri, ro))):
        T = pairs * mu2 * W * reff
        Tn, _, p_in, p_out = annulus_numeric(W, mu2, ri, ro, law)
        note("F04 plate clutch torque (integration vs effective radius)", T, pairs * Tn)
        print(f"[F04-P1 multi-plate, 3 + 2 discs = {pairs} pairs] {name}: W = {W:g} N, mu = {mu2}, radii {ri*1e3:g}/{ro*1e3:g} mm -> torque {T:.4f} N.m (integration {pairs*Tn:.4f}), inner-edge pressure {p_in/1e6:.4f} MPa")
    W60 = 60.0 / (pairs * mu2 * reff_wear(ri, ro))
    print(f"    [F04-P1] axial force for 60 N.m (uniform wear): {W60:.2f} N; inner-edge pressure then {W60/(TAU*ri*(ro-ri))/1e6:.4f} MPa")
    beta, rm, face, muc, Wc = 12.5 * DEG, 0.100, 0.050, 0.25, 600.0
    ri, ro = rm - 0.5 * face * math.sin(beta), rm + 0.5 * face * math.sin(beta)
    print(f"[F04-P2 cone clutch] half-angle {beta/DEG:g} deg, mean radius {rm*1e3:g} mm, face width {face*1e3:g} mm -> radii {ri*1e3:.3f} and {ro*1e3:.3f} mm; W = {Wc:g} N, mu = {muc}")
    for law, name, reff in (("w", "uniform wear", reff_wear(ri, ro)), ("p", "uniform pressure", reff_pressure(ri, ro))):
        T = muc * Wc * reff / math.sin(beta)
        Tn, normal, slant, k = cone_numeric(Wc, muc, ri, ro, beta, law)
        note("F04 cone clutch torque (integration over the cone vs closed form)", T, Tn)
        note("F04 cone normal force (integration vs W / sin(beta))", normal, Wc / math.sin(beta))
        print(f"    {name}: torque {T:.4f} N.m (integration over the cone {Tn:.4f}); total normal force {normal:.2f} N = W / sin(beta) = {Wc/math.sin(beta):.2f} N; slant length {slant*1e3:.3f} mm")
    print(f"    flat single pair with the same W and mean radius: {muc*Wc*rm:.4f} N.m; wedge gain 1/sin(beta) = {1/math.sin(beta):.4f}; friction angle {math.atan(muc)/DEG:.3f} deg (half-angle {beta/DEG:g} deg)")
    pw = Wc / (TAU * (ro - ri))
    print(f"    uniform wear: p r = {pw:.3f} N/m -> normal pressure {pw/ri/1e6:.5f} MPa at the small end, {pw/ro/1e6:.5f} MPa at the large end")

    I1, w1, I2, w2, T = 0.5, 150.0, 1.5, 0.0, 120.0
    wc = (I1 * w1 + I2 * w2) / (I1 + I2)
    ts = I1 * I2 * (w1 - w2) / ((I1 + I2) * T)
    heat = 0.5 * I1 * I2 / (I1 + I2) * (w1 - w2) ** 2
    ke0, ke1 = 0.5 * I1 * w1 ** 2 + 0.5 * I2 * w2 ** 2, 0.5 * (I1 + I2) * wc ** 2
    t_s, w_s, h_s = slip_sim(I1, w1, I2, w2, T)
    note("F04 slip time (time stepping vs closed form)", ts, t_s)
    note("F04 common speed after slip (time stepping vs momentum balance)", wc, w_s)
    note("F04 heat in the slip (summed T x slip speed x dt vs energy balance)", heat, h_s)
    note("F04 heat in the slip (closed form vs kinetic energy lost)", heat, ke0 - ke1)
    print(f"[F04-W3 slip] rotor 1: {I1} kg.m2 at {w1:g} rad/s; rotor 2: {I2} kg.m2 at {w2:g} rad/s; friction torque {T:g} N.m, no other torque")
    print(f"    common speed {wc:.4f} rad/s (time stepping {w_s:.4f}); slip lasts {ts:.5f} s (time stepping {t_s:.5f})")
    print(f"    kinetic energy before {ke0:.2f} J, after {ke1:.2f} J; heat {heat:.2f} J (summed {h_s:.2f}), which is {heat/ke0*100:.2f} % of the starting energy")
    ts2, heat2 = I2 * w1 / T, 0.5 * I2 * w1 ** 2
    t_s, w_s, h_s = slip_sim(I1, w1, I2, 0.0, T, hold_driver=True)
    note("F04 slip time (time stepping vs closed form)", ts2, t_s)
    note("F04 heat in the slip (summed T x slip speed x dt vs energy balance)", heat2, h_s)
    print(f"    driver held at {w1:g} rad/s by its engine: slip lasts {ts2:.5f} s; work put in {T*w1*ts2:.2f} J; energy given to rotor 2 {0.5*I2*w1**2:.2f} J; heat {heat2:.2f} J (summed {h_s:.2f})")
    I1, w1, I2, w2, T = 0.8, 120.0, 2.4, 30.0, 90.0
    wc = (I1 * w1 + I2 * w2) / (I1 + I2)
    ts = I1 * I2 * (w1 - w2) / ((I1 + I2) * T)
    heat = 0.5 * I1 * I2 / (I1 + I2) * (w1 - w2) ** 2
    ke0, ke1 = 0.5 * I1 * w1 ** 2 + 0.5 * I2 * w2 ** 2, 0.5 * (I1 + I2) * wc ** 2
    t_s, w_s, h_s = slip_sim(I1, w1, I2, w2, T)
    note("F04 slip time (time stepping vs closed form)", ts, t_s)
    note("F04 common speed after slip (time stepping vs momentum balance)", wc, w_s)
    note("F04 heat in the slip (summed T x slip speed x dt vs energy balance)", heat, h_s)
    note("F04 heat in the slip (closed form vs kinetic energy lost)", heat, ke0 - ke1)
    print(f"[F04-P3 slip] rotor 1: {I1} kg.m2 at {w1:g} rad/s; rotor 2: {I2} kg.m2 at {w2:g} rad/s, same direction; friction torque {T:g} N.m")
    print(f"    common speed {wc:.4f} rad/s (time stepping {w_s:.4f}); slip lasts {ts:.5f} s (time stepping {t_s:.5f}); kinetic energy {ke0:.2f} J -> {ke1:.2f} J; heat {heat:.2f} J (summed {h_s:.2f})")
    print("-- F04 starter hand-check (2 faces, W 1000 N, mu 0.3, Reff 0.05 m)")
    print(f"    torque {2*0.3*1000*0.05:.6f} N.m (starter 30)")


# --------------------------------------------------------------------------------------------- F05
def belt_closed(r, R, C, crossed):
    g = math.asin((R + r) / C) if crossed else math.asin((R - r) / C)
    if crossed:
        return g, math.pi + 2 * g, math.pi + 2 * g, 2 * C * math.cos(g) + (math.pi + 2 * g) * (R + r)
    return g, math.pi - 2 * g, math.pi + 2 * g, 2 * C * math.cos(g) + math.pi * (R + r) + 2 * g * (R - r)


def belt_construct(r1, r2, C, crossed):
    """Circle 1 (radius r1) at the origin, circle 2 (radius r2) at (C, 0). Find the tangent line by
    bisection on the direction a of its unit normal, then add the two spans and the two arcs."""
    target = (r1 + r2) if crossed else (r1 - r2)
    a = bisect(lambda x: C * math.cos(x) - target, 1e-12, math.pi - 1e-12)
    n = (math.cos(a), math.sin(a))
    p1 = (r1 * n[0], r1 * n[1])
    p2 = (C - r2 * n[0], -r2 * n[1]) if crossed else (C + r2 * n[0], r2 * n[1])
    span = math.hypot(p2[0] - p1[0], p2[1] - p1[1])
    ang1 = math.atan2(p1[1], p1[0])                       # tangent point on circle 1, upper strand
    wrap1 = TAU - 2 * ang1                                # belt goes round the far (left) side
    ang2 = math.atan2(p2[1], p2[0] - C)                   # tangent point on circle 2
    wrap2 = 2 * abs(ang2) if not crossed else TAU - 2 * (math.pi - abs(ang2))
    perp = abs((p2[0] - p1[0]) * n[0] + (p2[1] - p1[1]) * n[1])  # span must be at right angles to the normal
    return wrap1, wrap2, 2 * span + r1 * wrap1 + r2 * wrap2, span, perp


def belt_case(tag, d_small, d_large, C, crossed):
    r, R = d_small / 2, d_large / 2
    kind = "crossed" if crossed else "open"
    if C <= R + r:
        print(f"[{tag}] {kind} drive, pulleys {d_small*1e3:g} and {d_large*1e3:g} mm, centres {C*1e3:g} mm: the pulleys would overlap (centre distance must exceed {1e3*(R+r):g} mm); no belt length is given")
        return None
    g, w_s, w_l, L = belt_closed(r, R, C, crossed)
    c1, c2, Lc, span, perp = belt_construct(r, R, C, crossed)
    note("F05 belt length (tangent construction vs closed form)", L, Lc)
    note("F05 angle of wrap (tangent construction vs closed form)", w_s, c1)
    note("F05 angle of wrap (tangent construction vs closed form)", w_l, c2)
    approx = 2 * C + math.pi * (R + r) + ((R + r) if crossed else (R - r)) ** 2 / C
    print(f"[{tag}] {kind} drive, pulleys {d_small*1e3:g} and {d_large*1e3:g} mm, centres {C*1e3:g} mm")
    print(f"    belt-line angle {g/DEG:.4f} deg; wrap on the small pulley {w_s/DEG:.3f} deg ({w_s:.5f} rad), on the large pulley {w_l/DEG:.3f} deg ({w_l:.5f} rad) (construction {c1/DEG:.3f}, {c2/DEG:.3f})")
    print(f"    exact belt length {L:.6f} m (construction {Lc:.6f}; each straight span {span:.6f} m, out of square by {perp:.1e} m); short formula {approx:.6f} m, short by {(L-approx)*1e3:.3f} mm ({(L-approx)/L*100:.4f} %)")
    return w_s, w_l, L


def speed_line(tag, n1, d1, d2, t=0.0, slip=0.0):
    ideal = n1 * d1 / d2
    thick = n1 * (d1 + t) / (d2 + t)
    print(f"    [{tag}] driver {n1:g} rev/min: ideal {ideal:.3f} rev/min; with a {t*1e3:g} mm thick belt {thick:.3f}; with {slip*100:g} % total slip {ideal*(1-slip):.3f} (thin belt), {thick*(1-slip):.3f} (thick belt); belt speed on the thin-belt basis {math.pi*d1*n1/60:.4f} m/s")


def block_f05():
    rule("F05 Belt geometry and speed ratio")
    o = belt_case("F05 preset open", 0.200, 0.500, 1.200, False)
    x = belt_case("F05 preset crossed", 0.200, 0.500, 1.200, True)
    print(f"    the crossed belt is {(x[2]-o[2])*1e3:.3f} mm longer than the open belt and wraps the small pulley {(x[0]-o[0])/DEG:.3f} deg more")
    speed_line("F05 preset", 900.0, 0.200, 0.500, 0.005, 0.03)
    print("    open drive: both pulleys turn the same way; crossed drive: opposite ways")
    for C in (0.600, 0.400, 0.360):
        belt_case(f"F05 preset open, centres {C*1e3:g} mm", 0.200, 0.500, C, False)
    belt_case("F05 preset crossed, centres 400 mm", 0.200, 0.500, 0.400, True)
    belt_case("F05 preset, centres 340 mm", 0.200, 0.500, 0.340, True)
    print("-- F05 solved and practice cases")
    belt_case("F05-P1 open", 0.150, 0.450, 0.900, False)
    speed_line("F05-P1", 1440.0, 0.150, 0.450, 0.006, 0.02)
    belt_case("F05-P2 crossed", 0.300, 0.600, 1.500, True)
    belt_case("F05-P2 open, for comparison", 0.300, 0.600, 1.500, False)
    speed_line("F05-P2", 240.0, 0.300, 0.600, 0.008, 0.04)
    print("-- F05 starter hand-check (equal radii 0.1 m, centres 0.5 m)")
    g, w_s, w_l, L = belt_closed(0.1, 0.1, 0.5, False)
    c1, c2, Lc, _, _ = belt_construct(0.1, 0.1, 0.5, False)
    note("F05 belt length (tangent construction vs closed form)", L, Lc)
    print(f"    length {L:.6f} m (starter 1.628319; construction {Lc:.6f}); wrap {w_s:.6f} rad = pi (construction {c1:.6f})")


# --------------------------------------------------------------------------------------------- F06
def ratio_elements(mu_eff, theta, n=200000):
    """Force balance on n short belt elements, each pressed on the rim by its two end tensions.
    Works on the gripping part u = T - Tc. Returns u_tight/u_slack and the summed friction per unit u_slack."""
    h = theta / n
    c, s = math.cos(h / 2), math.sin(h / 2)
    u, fr = 1.0, 0.0
    for _ in range(n):
        # along the rim: (u2 - u) c = mu N ; across it: N = (u2 + u) s
        u2 = u * (c + mu_eff * s) / (c - mu_eff * s)
        fr += mu_eff * (u2 + u) * s
        u = u2
    return u, fr


def belt_power(Tmax, m, v, k):
    return (Tmax - m * v * v) * (1.0 - 1.0 / k) * v


def f06_case(tag, mu_eff, theta, m, v, Tmax=None, power=None):
    k = math.exp(mu_eff * theta)
    k_el, _ = ratio_elements(mu_eff, theta)
    note("F06 tension ratio at the point of slipping (belt elements vs exp(mu theta))", k, k_el)
    Tc = m * v * v
    print(f"[{tag}] mu (effective) = {mu_eff:.5f}, wrap {theta/DEG:.3f} deg ({theta:.5f} rad), belt {m:g} kg/m at {v:.4f} m/s")
    print(f"    ratio of the gripping tensions at the point of slipping {k:.5f} (belt elements {k_el:.5f}); centrifugal tension {Tc:.3f} N")
    if Tmax is not None:
        T1 = Tmax
        T2 = Tc + (T1 - Tc) / k
        P = (T1 - T2) * v
        print(f"    tight side at its limit {T1:.3f} N -> slack side {T2:.3f} N, pull on the rim {T1-T2:.3f} N, power {P:.2f} W, initial tension {(T1+T2)/2:.3f} N")
        T2n = T1 / k
        print(f"    same case with the belt's mass ignored: slack side {T2n:.3f} N, power {(T1-T2n)*v:.2f} W ({((T1-T2n)*v/P-1)*100:.2f} % too high)")
    else:
        pull = power / v
        T2 = Tc + pull / (k - 1.0)
        T1 = T2 + pull
        P = power
        print(f"    to carry {power:g} W the rim pull is {pull:.3f} N -> least slack-side tension {T2:.3f} N, tight side {T1:.3f} N, initial tension {(T1+T2)/2:.3f} N")
    return k, Tc, T1, T2, P


def block_f06():
    rule("F06 Belt tension and power")
    _, wrap, _, _ = belt_closed(0.100, 0.250, 1.200, False)
    mu, m, Tmax = 0.30, 0.35, 900.0
    v = math.pi * 0.200 * 900.0 / 60.0
    k, Tc, T1, T2, P = f06_case("F06 preset, flat belt on the F05 open drive", mu, wrap, m, v, Tmax=Tmax)
    T0 = 0.5 * (T1 + T2)
    v_cl = math.sqrt(Tmax / (3.0 * m))
    v_b, negp = golden_min(lambda x: -belt_power(Tmax, m, x, k), 0.1, math.sqrt(Tmax / m))
    note("F06 belt speed for most power (search vs sqrt(Tmax / 3m))", v_cl, v_b)
    note("F06 greatest power (search vs closed form)", -negp, belt_power(Tmax, m, v_cl, k))
    print(f"    most power {belt_power(Tmax, m, v_cl, k):.2f} W at {v_cl:.4f} m/s, where the centrifugal tension is Tmax/3 = {Tmax/3:.3f} N (search {-negp:.2f} W at {v_b:.4f} m/s); no power at all at {math.sqrt(Tmax/m):.4f} m/s")
    for vv in (5.0, 20.0, 40.0):
        print(f"        power at {vv:g} m/s with the tight side at {Tmax:g} N: {belt_power(Tmax, m, vv, k):.2f} W")
    for load in (3000.0,):
        pull = load / v
        t1, t2 = T0 + pull / 2, T0 - pull / 2
        print(f"    part load {load:g} W with the initial tension kept at {T0:.3f} N: tight {t1:.3f} N, slack {t2:.3f} N, ratio of gripping tensions {(t1-Tc)/(t2-Tc):.5f}, below the limit {k:.5f} -> no slip")
    for t0 in (T0, 500.0, 400.0):
        p_slip = 2.0 * (t0 - Tc) * (k - 1.0) / (k + 1.0) * v
        # second route: solve the two conditions T1 + T2 = 2 T0 and (T1 - Tc) = k (T2 - Tc) as a 2 x 2 system
        a, b = solve2(1.0, 1.0, 1.0, -k, 2.0 * t0, Tc * (1.0 - k))
        note("F06 power at slip for a given initial tension (2 x 2 solve vs closed form)", p_slip, (a - b) * v)
        print(f"    initial tension {t0:.3f} N: the belt slips when the power reaches {p_slip:.2f} W (tight {a:.3f} N, slack {b:.3f} N)")
    beta = 20.0 * DEG
    mu_v = mu / math.sin(beta)
    f06_case("F06 V-belt, groove angle 40 deg, same wrap, mass and limit", mu_v, wrap, m, v, Tmax=Tmax)
    print(f"    effective coefficient mu / sin(beta) = {mu_v:.5f}")
    print("-- F06 solved and practice cases")
    f06_case("F06-P1", 0.25, 160.0 * DEG, 0.5, 15.0, power=7500.0)
    mu2, beta2, th2, m2, v2, Tm2 = 0.28, 19.0 * DEG, 150.0 * DEG, 0.40, 20.0, 1200.0
    k2, Tc2, T12, T22, P2 = f06_case("F06-P2 V-belt, groove angle 38 deg", mu2 / math.sin(beta2), th2, m2, v2, Tmax=Tm2)
    print(f"    belts needed for 40 kW: {40000.0/P2:.3f} -> {math.ceil(40000.0/P2)}")
    vb = math.sqrt(Tm2 / (3.0 * m2))
    v_b, negp = golden_min(lambda x: -belt_power(Tm2, m2, x, k2), 0.1, math.sqrt(Tm2 / m2))
    note("F06 belt speed for most power (search vs sqrt(Tmax / 3m))", vb, v_b)
    note("F06 greatest power (search vs closed form)", -negp, belt_power(Tm2, m2, vb, k2))
    print(f"    most power per belt {belt_power(Tm2, m2, vb, k2):.2f} W at {vb:.4f} m/s (search {-negp:.2f} W at {v_b:.4f} m/s)")
    print("-- F06 starter hand-check (mu 0.3, wrap pi, slack-side gripping tension 100 N, 10 m/s)")
    k = math.exp(0.3 * math.pi)
    k_el, fr = ratio_elements(0.3, math.pi)
    note("F06 tension ratio at the point of slipping (belt elements vs exp(mu theta))", k, k_el)
    print(f"    tight {100*k:.3f} N (starter 256.633; belt elements {100*k_el:.3f}); power {(100*k-100)*10:.2f} W (starter 1566.33)")


# --------------------------------------------------------------------------------------------- F07
def cross(p, f):
    return p[0] * f[1] - p[1] * f[0]


def block_brake(P, a, b, c, r, mu, w_sign):
    """Lever along +x from the pivot O at the origin; effort P downward at (a, 0); the block touches the
    top of the drum at (b, -c); drum centre (b, -c - r). w_sign = +1 for a counter-clockwise drum.
    Method A: lever formula. Method B: moments of the three forces on the lever as vectors."""
    N_a = P * a / (b - mu * c) if w_sign > 0 else P * a / (b + mu * c)
    contact, centre = (b, -c), (b, -c - r)
    rel = (contact[0] - centre[0], contact[1] - centre[1])
    vel = (-w_sign * rel[1], w_sign * rel[0])            # drum surface velocity at the contact, per unit speed
    t = (vel[0] / math.hypot(*vel), vel[1] / math.hypot(*vel))  # friction on the block acts this way
    m_effort = cross((a, 0.0), (0.0, -P))
    m_per_n = cross(contact, (0.0, 1.0)) + cross(contact, (mu * t[0], mu * t[1]))
    N_b = -m_effort / m_per_n
    torque_on_drum = cross(rel, (-mu * N_b * t[0], -mu * N_b * t[1]))  # signed, counter-clockwise positive
    return N_a, N_b, mu * N_a * r, torque_on_drum


def band_brake(P, a, b, r, mu, theta, tight_on_lever):
    k = math.exp(mu * theta)
    if tight_on_lever:
        T1 = P * a / b
        T2 = T1 / k
    else:
        T2 = P * a / b
        T1 = T2 * k
    k_el, fr = ratio_elements(mu, theta)
    note("F07 band tension ratio (band elements vs exp(mu theta))", k, k_el)
    M = (T1 - T2) * r
    M_el = fr * T2 * r                                    # summed friction of the elements times the radius
    note("F07 band brake torque (summed element friction vs (T1 - T2) r)", M, M_el)
    return k, T1, T2, M, M_el


def block_f07():
    rule("F07 Brakes and dynamometers")
    P, a, b, c, r, mu = 180.0, 0.600, 0.240, 0.040, 0.160, 0.35
    print(f"[F07 preset block brake] effort {P:g} N at {a*1e3:g} mm from the pivot, block at {b*1e3:g} mm, rubbing face {c*1e3:g} mm below the pivot, drum radius {r*1e3:g} mm, mu = {mu}")
    for w_sign, word in ((+1, "counter-clockwise"), (-1, "clockwise")):
        N_a, N_b, M, M_signed = block_brake(P, a, b, c, r, mu, w_sign)
        note("F07 block brake normal force (vector moments vs lever formula)", N_a, N_b)
        note("F07 block brake torque (vector moment about the drum centre vs mu N r)", M, abs(M_signed))
        print(f"    drum turning {word}: N = {N_a:.3f} N (vector moments {N_b:.3f}), braking torque {M:.4f} N.m; torque on the drum {M_signed:+.4f} N.m (counter-clockwise positive)")
    N0 = P * a / b
    print(f"    counter-clockwise torque / clockwise torque = (b + mu c)/(b - mu c) = {(b+mu*c)/(b-mu*c):.4f}")
    print(f"    rubbing face level with the pivot (c = 0): N = {N0:.3f} N, torque {mu*N0*r:.4f} N.m for both directions")
    print(f"    the brake grips by itself (no effort needed) when c reaches b / mu = {b/mu*1e3:.2f} mm, counter-clockwise drum only")
    for c2 in (0.200, 0.400, 0.600):
        N_a, N_b, M, _ = block_brake(P, a, b, c2, r, mu, +1)
        note("F07 block brake normal force (vector moments vs lever formula)", N_a, N_b)
        print(f"        c = {c2*1e3:g} mm, counter-clockwise: N = {N_a:.2f} N, torque {M:.3f} N.m ({M/(mu*N0*r):.3f} times the c = 0 value)")
    Pb, ab, bb, rb, mub, thb = 120.0, 0.500, 0.100, 0.200, 0.25, 225.0 * DEG
    print(f"[F07 preset band brake] effort {Pb:g} N at {ab*1e3:g} mm, band end {bb*1e3:g} mm from the pivot, other end on the pivot pin, drum radius {rb*1e3:g} mm, wrap {thb/DEG:g} deg, mu = {mub}")
    for tol, word in ((False, "slack end on the lever (drum surface runs from the pin end toward the lever end)"), (True, "tight end on the lever (drum reversed)")):
        k, T1, T2, M, M_el = band_brake(Pb, ab, bb, rb, mub, thb, tol)
        print(f"    {word}: ratio {k:.5f}, tight {T1:.3f} N, slack {T2:.3f} N, braking torque {M:.4f} N.m (summed element friction {M_el:.4f})")
    print(f"    effort for 150 N.m: slack end on the lever {150.0/rb/(math.exp(mub*thb)-1.0)*bb/ab:.3f} N; tight end on the lever {150.0/rb/(1.0-math.exp(-mub*thb))*bb/ab:.3f} N")
    print("-- F07 solved and practice cases")
    Mreq, r, mu, a, b, c = 60.0, 0.150, 0.30, 0.750, 0.300, 0.050
    N = Mreq / (mu * r)
    for w_sign, word, P in ((+1, "counter-clockwise", N * (b - mu * c) / a), (-1, "clockwise", N * (b + mu * c) / a)):
        N_a, N_b, M, _ = block_brake(P, a, b, c, r, mu, w_sign)
        note("F07 block brake normal force (vector moments vs lever formula)", N_a, N_b)
        print(f"[F07-P1] braking torque {Mreq:g} N.m, drum radius {r*1e3:g} mm, mu = {mu}, a/b/c = {a*1e3:g}/{b*1e3:g}/{c*1e3:g} mm, drum {word}: N = {N:.3f} N, effort {P:.3f} N (check: torque from this effort {M:.4f} N.m)")
    Mreq, rb2, mub2, thb2, ab2, bb2 = 400.0, 0.250, 0.30, 270.0 * DEG, 0.800, 0.120
    k2 = math.exp(mub2 * thb2)
    k_el, fr = ratio_elements(mub2, thb2)
    note("F07 band tension ratio (band elements vs exp(mu theta))", k2, k_el)
    diff = Mreq / rb2
    t2, t1 = diff / (k2 - 1.0), diff * k2 / (k2 - 1.0)
    note("F07 band brake torque (summed element friction vs (T1 - T2) r)", Mreq, fr * t2 * rb2)
    print(f"[F07-P2 band brake] braking torque {Mreq:g} N.m, drum radius {rb2*1e3:g} mm, wrap {thb2/DEG:g} deg, mu = {mub2}, lever {ab2*1e3:g} mm, band end at {bb2*1e3:g} mm: ratio {k2:.5f}, T1 - T2 = {diff:.3f} N, tight {t1:.3f} N, slack {t2:.3f} N")
    print(f"    effort with the slack end on the lever {t2*bb2/ab2:.3f} N; with the tight end on the lever {t1*bb2/ab2:.3f} N")
    for tag, Wd, S, D, d, n, turns in (("F07-W3 rope brake", 400.0, 35.0, 1.200, 0.020, 250.0, (1.0, 1.5)), ("F07-P3 rope brake", 650.0, 48.0, 1.500, 0.025, 180.0, (1.0,))):
        M = (Wd - S) * (D + d) / 2
        P_a = M * rpm(n)
        P_b = (Wd - S) * math.pi * (D + d) * n / 60.0      # work done against the rope in one turn, times turns per second
        note("F07 dynamometer power (work per turn x turns per second vs torque x angular speed)", P_a, P_b)
        print(f"[{tag}] dead weight {Wd:g} N, spring balance {S:g} N, drum {D*1e3:g} mm, rope {d*1e3:g} mm, {n:g} rev/min: torque {M:.3f} N.m, power {P_a:.2f} W (work per turn route {P_b:.2f}); ignoring the rope's thickness {(Wd-S)*D/2*rpm(n):.2f} W")
        for t in turns:
            print(f"    if the rope makes {t:g} turn(s) and is slipping, mu = ln({Wd:g}/{S:g}) / wrap = {math.log(Wd/S)/(t*TAU):.4f}")
    print("-- F07 starter hand-check (tight 300 N, slack 100 N, r 0.2 m, 10 rad/s)")
    print(f"    torque {(300-100)*0.2:.6f} N.m (starter 40), power {(300-100)*0.2*10:.6f} W (starter 400)")


# --------------------------------------------------------------------------------------------- F08
def pitch_radius(p, z):
    return p / (2.0 * math.sin(math.pi / z))


def pitch_radius_chord(p, z):
    """Radius of the circle on which z points, equally spaced, are a straight distance p apart."""
    def gap(R):
        a = TAU / z
        return math.hypot(R * math.cos(a) - R, R * math.sin(a)) - p
    return bisect(gap, p / 2.0, p * z)


def chain_speed_numeric(R, z, w, samples=2000, dt=1e-7):
    """The roller that carries the straight strand moves on the pitch circle. Strand along +x, tangent at
    the top. Speed of the strand = rate of change of that roller's x. Central differences."""
    half = math.pi / z
    period = 2 * half / w
    x = lambda t: R * math.sin(-half + w * t)
    speeds = [(x(i * period / samples + dt) - x(i * period / samples - dt)) / (2 * dt) for i in range(samples + 1)]
    mean = (x(period) - x(0.0)) / period
    return max(speeds), min(speeds[0], speeds[-1]), mean


def chain_case(tag, p, z1, z2, n1):
    R1, R2 = pitch_radius(p, z1), pitch_radius(p, z2)
    for z, R in ((z1, R1), (z2, R2)):
        note("F08 pitch radius (bisection on the chord vs p / (2 sin(pi/z)))", R, pitch_radius_chord(p, z))
    w = rpm(n1)
    vmax, vmin, vmean = w * R1, w * R1 * math.cos(math.pi / z1), z1 * p * n1 / 60.0
    nmax, nmin, nmean = chain_speed_numeric(R1, z1, w)
    note("F08 greatest and least chain speed (finite differences vs closed form)", vmax, nmax)
    note("F08 greatest and least chain speed (finite differences vs closed form)", vmin, nmin)
    note("F08 mean chain speed (distance per tooth over time per tooth vs z p n)", vmean, nmean)
    print(f"[{tag}] pitch {p*1e3:g} mm, {z1} and {z2} teeth, driver {n1:g} rev/min")
    print(f"    pitch-circle diameters {2*R1*1e3:.3f} and {2*R2*1e3:.3f} mm (by the chord: {2*pitch_radius_chord(p,z1)*1e3:.3f}, {2*pitch_radius_chord(p,z2)*1e3:.3f})")
    print(f"    driven speed {n1*z1/z2:.3f} rev/min, same direction of rotation; ratio of pitch diameters {R2/R1:.5f} against ratio of teeth {z2/z1:.5f}")
    print(f"    chain speed: greatest {vmax:.5f}, least {vmin:.5f}, mean {vmean:.5f} m/s (numerical {nmax:.5f}, {nmin:.5f}, {nmean:.5f}); change {100*(1-math.cos(math.pi/z1)):.3f} % of the greatest; the strand rises and falls {R1*(1-math.cos(math.pi/z1))*1e3:.3f} mm")
    return R1, R2


def chain_length(tag, p, z1, z2, C, R1, R2):
    K = (z1 + z2) / 2.0 + 2.0 * C / p + ((z2 - z1) / TAU) ** 2 * p / C
    _, _, _, L = belt_closed(R1, R2, C, False)
    Keven = 2 * math.ceil(K / 2.0)
    Kf = lambda c: (z1 + z2) / 2.0 + 2.0 * c / p + ((z2 - z1) / TAU) ** 2 * p / c - Keven
    C_formula = bisect(Kf, 0.5 * C, 2.0 * C)
    qa = Keven - (z1 + z2) / 2.0
    C_closed = p / 4.0 * (qa + math.sqrt(qa * qa - 8.0 * ((z2 - z1) / TAU) ** 2))
    note("F08 centre distance for a whole number of links (bisection vs quadratic formula)", C_formula, C_closed)
    C_belt = bisect(lambda c: belt_closed(R1, R2, c, False)[3] / p - Keven, 0.5 * C, 2.0 * C)
    print(f"[{tag}] centres wanted {C*1e3:g} mm: length by the short formula {K:.4f} pitches; chain treated as a belt on the pitch circles {L/p:.4f} pitches; next even number {Keven}")
    print(f"    centre distance for {Keven} links: {C_formula*1e3:.3f} mm by the short formula (quadratic {C_closed*1e3:.3f}), {C_belt*1e3:.3f} mm treating the chain as a belt on the pitch circles; chain length {Keven*p:.4f} m")


def block_f08():
    rule("F08 Chain drives")
    p = 0.015875
    R1, R2 = chain_case("F08 preset", p, 17, 38, 300.0)
    chain_length("F08 preset length", p, 17, 38, 0.500, R1, R2)
    print("    change of chain speed with the number of teeth on the driver, 1 - cos(pi/z):")
    line = []
    for z in (7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 30, 40):
        R = pitch_radius(p, z)
        nmax, nmin, _ = chain_speed_numeric(R, z, 10.0)
        note("F08 greatest and least chain speed (finite differences vs closed form)", 10.0 * R * math.cos(math.pi / z), nmin)
        line.append(f"z={z}: {100*(1-math.cos(math.pi/z)):.3f} %")
    print("        " + "; ".join(line))
    for z in (21, 22, 23):
        print(f"        z = {z}: {100*(1-math.cos(math.pi/z)):.4f} %")
    print("-- F08 solved and practice cases")
    R1, R2 = chain_case("F08-P1", 0.01905, 21, 57, 480.0)
    chain_length("F08-P1 length", 0.01905, 21, 57, 0.760, R1, R2)
    chain_case("F08-P2 small driver", 0.0127, 11, 33, 600.0)
    chain_case("F08-P2 larger driver, same ratio", 0.0127, 25, 75, 600.0)
    print("-- F08 starter hand-check (pitch 0.0127 m, 20 teeth; 20 driving 40)")
    R = pitch_radius(0.0127, 20)
    Rb = pitch_radius_chord(0.0127, 20)
    note("F08 pitch radius (bisection on the chord vs p / (2 sin(pi/z)))", R, Rb)
    print(f"    pitch radius {R:.9f} m (by the chord {Rb:.9f}); the starter prints 0.040593, the value to six decimals is {R:.6f}; ratio 20/40 = {20/40:.6f} (starter 0.5)")


def main():
    sys.stdout.reconfigure(encoding="utf-8", newline="\n")  # same bytes on every system
    block_f01()
    block_f02()
    block_f03()
    block_f04()
    block_f05()
    block_f06()
    block_f07()
    block_f08()
    rule("Largest relative disagreement between the two methods, per quantity")
    for key in ORDER:
        print(f"    {WORST[key]:.2e}  {key}")
    print(f"Largest of all: {max(WORST.values()):.2e}")


if __name__ == "__main__":
    main()


# ---------------------------------------------------------------------------------------------------
# Corrections of 24 December 2026, from the findings of the topic specifications F01 to F08.
# Everything below is printed after the summary above, so that no earlier output line moves: the
# topic specifications cite those lines by number.

def f01_state_three(W, al, mus, muk, P, th, band=1e-12):
    """The three named states of rule FR3, with a classification band b = band (W + |P|).
    Replaces the two-way test of f01_state at the exact boundary."""
    N = W * math.cos(al) - P * math.sin(th)
    if N < -band * (W + abs(P)):
        return "contact lost"
    need = W * math.sin(al) - P * math.cos(th)
    margin = mus * N - abs(need)
    if margin > band * (W + abs(P)):
        return "held"
    if margin >= -band * (W + abs(P)):
        return "on the point of slipping"
    return "sliding down" if need > 0 else "sliding up"


def corrections():
    rule("Corrections of 24 December 2026 (appended; the lines above are unchanged)")
    W, al, mu = 40.0 * G, 20.0 * DEG, 0.30
    ph = math.atan(mu)
    print("-- F01 preset: where the start-up formula stops meaning a force that starts the crate (contact is needed)")
    for th_deg in (69.0, 70.0, 71.0, 90.0):
        th = th_deg * DEG
        P = f01_effort_closed(W, al, mu, th, +1)
        N_direct = W * math.cos(al) - P * math.sin(th)
        N_closed = W * math.cos(ph) * math.cos(al + th) / math.cos(th - ph)
        print(f"    angle {th_deg:.0f} deg: formula {P:.2f} N, normal force at that force {N_direct + 0.0:.2f} N (closed form {N_closed + 0.0:.2f} N)")
    print(f"    start-up formula valid for an angle below 90 - 20 = {90 - 20:.0f} deg; straight up, contact is lost at {W * math.cos(al):.2f} N")
    print(f"    holding formula valid for an angle below the smaller of 90 - alpha = {90 - 20:.0f} deg and 90 - phi = {90 - ph / DEG:.2f} deg")
    print("-- F01: the three states at and beside the boundary (mu_s 0.30, mu_k 0.25, no applied force)")
    for tag, a in (("15 deg", 15.0 * DEG), ("just below the friction angle", ph - 1e-6),
                   ("at the friction angle", ph), ("just above the friction angle", ph + 1e-6), ("20 deg", al)):
        print(f"    {tag}: {f01_state_three(W, a, mu, 0.25, 0.0, 0.0)}")

    print("-- F02 preset, three starts: overall efficiency to one decimal")
    lam, phs, Tr, Tl = f02_closed(8000.0, 0.027, 0.018, 0.15)
    Rc_torque = 0.12 * 8000.0 * 0.020
    overall = 100.0 * 8000.0 * 0.018 / (TAU * (Tr + Rc_torque))
    print(f"    overall efficiency {overall:.4f} %, which rounds to {overall:.1f} % (the plan's table had 38.4 %)")
    print("-- F02 preset, one start: one turn of the thread")
    lam, phs, Tr, Tl = f02_closed(8000.0, 0.027, 0.006, 0.15)
    Tr_balance, _, Tr_work, _ = f02_balance(8000.0, 0.027, 0.006, 0.15)
    base = math.pi * 27.0
    print(f"    ramp: rise 6 mm, base {base:.3f} mm, length along the slope {math.hypot(base, 6.0):.3f} mm")
    work_in, to_load = Tr * TAU, 8000.0 * 0.006
    print(f"    work put in {work_in:.2f} J (by the work balance {Tr_work * TAU:.2f} J), to the load {to_load:.2f} J, to friction {work_in - to_load:.2f} J")
    print(f"    ratio {100 * to_load / work_in:.2f} %; from the work in whole joules {100 * to_load / round(work_in):.2f} %")

    print("-- F04: the preset faces pushed with 2000 N (two pairs, radii 80 and 120 mm, mu 0.30, uniform wear)")
    cap = 2 * 0.30 * 2000.0 * reff_wear(0.080, 0.120)
    cap_num = 2 * annulus_numeric(2000.0, 0.30, 0.080, 0.120, "w")[0]
    print(f"    torque the faces can carry {cap:.3f} N.m (by integration of the pressure {cap_num:.3f} N.m)")

    print("-- F05 open preset: the short formula's error, and the belt's centre line for a 5 mm belt")
    r, R, C = 0.100, 0.250, 1.200
    exact = belt_closed(r, R, C, False)[3]
    short = 2 * C + math.pi * (R + r) + (R - r) ** 2 / C
    centre = belt_closed(r + 0.0025, R + 0.0025, C, False)[3]
    print(f"    short formula falls short by {(exact - short) * 1e3:.4f} mm, which is {(exact - short) * 1e3:.2f} mm to two decimals (the plan had 0.03 mm)")
    print(f"    centre line longer than the belt on the pulley radii by {(centre - exact) * 1e3:.3f} mm (pi t = {math.pi * 5.0:.3f} mm)")

    print("-- F06 preset: whole tensions against gripping tensions, and two readings of the initial tension")
    mu_b, m, v = 0.30, 0.35, math.pi * 0.200 * 900.0 / 60.0
    theta = belt_closed(0.100, 0.250, 1.200, False)[1]
    k = math.exp(mu_b * theta)
    Tc = m * v * v
    T1 = 900.0
    T2 = Tc + (T1 - Tc) / k
    print(f"    at the limit: gripping tensions in the ratio {(T1 - Tc) / (T2 - Tc):.5f}; whole tensions {T1:.1f} N and {T2:.3f} N, ratio {T1 / T2:.5f}")
    T0_whole = 0.5 * (T1 + T2)
    print(f"    initial tension with the whole tensions {T0_whole:.3f} N; with the gripping tensions {T0_whole - Tc:.3f} N")
    for tag, grip in (("whole tensions", 400.0 - Tc), ("gripping tensions", 400.0)):
        a, b = solve2(1.0, 1.0, 1.0, -k, 2.0 * grip, 0.0)
        print(f"    400 N of initial tension read with the {tag}: the belt slips at {(a - b) * v:.2f} W")

    print("-- F07-W3: the coefficient from one and a half turns, to three decimals")
    mu_r = math.log(400.0 / 35.0) / (1.5 * TAU)
    mu_b2 = bisect(lambda x: math.exp(x * 1.5 * TAU) - 400.0 / 35.0, 0.0, 1.0)
    print(f"    mu = {mu_r:.6f} (by bisection {mu_b2:.6f}), which is {mu_r:.3f} to three decimals (the plan had 0.259)")
    with_rope = (400.0 - 35.0) * 0.5 * (1.2 + 0.020) * rpm(250.0)
    without = (400.0 - 35.0) * 0.5 * 1.2 * rpm(250.0)
    print(f"    leaving out the rope's thickness gives {without:.2f} W against {with_rope:.2f} W, {100 * (1 - without / with_rope):.1f} % low")


if __name__ == "__main__":
    corrections()


def audit_additions():
    """Two values the audited F05 and F06 specifications state and the lines above do not."""
    rule("Additions of 24 December 2026 after the topic audits (appended; the lines above are unchanged)")
    v_mid = math.pi * (0.150 + 0.006) * 1440.0 / 60.0
    print("[F05-P1 speed] driver's rim speed %.3f m/s; middle line of the 6 mm belt %.3f m/s"
          % (math.pi * 0.150 * 1440.0 / 60.0, v_mid))
    wrap = math.pi - 2.0 * math.asin((0.250 - 0.100) / 1.2)
    ratio = math.exp(0.30 * wrap)
    v_best = math.sqrt(900.0 / (3.0 * 0.35))
    t_c = 0.35 * v_best * v_best
    t2 = t_c + (900.0 - t_c) / ratio
    print("[F06 best speed] tight side kept at 900 N at %.2f m/s: slack side %.1f N, initial tension %.1f N"
          % (v_best, t2, (900.0 + t2) / 2.0))


if __name__ == "__main__":
    audit_additions()
