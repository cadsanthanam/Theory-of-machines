#!/usr/bin/env python3
"""F01 Friction and inclined plane: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, and nothing
here imports the chapter reference script (chapters/CH05-friction-drives/reference/ch05_reference.py).
It is a second, separate implementation written for topics/F01-friction-inclined-plane/SSOT.md.

It does three things (sections 1 to 8), and since SSOT revision 0.3 two more (sections 9 and 10):
  1. prints every F01 fixture value at full double precision (the chapter output prints three or
     four decimals, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the Experiment sweeps, the new solved
     problems F01-P003, F01-P006, F01-P007, the parts added to F01-P001, F01-P002 and F01-P005,
     the six assessment items F01-P101 to F01-P106 with the values of their common slips, and the
     boundary, singular, infeasible and invalid cases;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format;
  4. prints the efforts and the no-push state per unit weight, the candidate entry of SSOT 2.7 for F02
     (section 9, fixture F01-F41);
  5. prints the intermediate and slip values that draft/content.md shows a learner (section 10);
  6. prints the values added by the audit repair of 24 December 2026 (section 11).
Sections 9 to 11 are appended after section 8, so the line numbers of sections 1 to 8 are unchanged.

Routes (no route shares a formula with another for the same quantity):
  A  scalar equations on the plane's own axes, efforts by the friction-angle closed forms
     F = W sin(alpha +/- phi) / cos(theta -/+ phi), W tan(alpha +/- phi), W sin(alpha + phi);
  B  world-frame vectors (x horizontal to the right, y up): the contact force that balance needs is
     found as a vector and projected on the plane's unit tangent and normal; efforts at the point of
     slipping from the 2 x 2 vector balance solved by Gaussian elimination with partial pivoting;
  C  numerical: bisection on the effort for the point of slipping, golden-section search over the
     pull direction for the least effort, and fixed-step time stepping of the world-frame motion
     for the slide (against work and energy on route A).

Run (Windows, this machine):  py -3.11 -B f01_reference.py > f01_reference_output.txt
Run (elsewhere):              python3 -B f01_reference.py > f01_reference_output.txt

Convention F-xy-ccw-v1 with the plane's own axes (chapter plan FS1, FS3): along the plane, up the
slope positive; across it, away from the surface positive. alpha is the slope from the horizontal.
theta is the direction of the applied force measured from the up-slope direction, positive away
from the surface, -90 deg <= theta <= 90 deg. The applied force F is signed along that line: a
negative F pushes the other way. Friction F_f on the block is signed, up the slope positive.
SI inside; degrees only when printed. g = 9.81 m/s2 (chapter plan FS2; faculty item FF-7).
"""
import math
import os
import sys

G = 9.81                      # m/s2, chapter plan FS2 (FF-7, FD-12)
DEG = math.pi / 180.0
BAND = 1e-12                  # classification band, times (W + |F|), SSOT 2.6

WORST = {}
ORDER = []


def note(q, a, b, scale, where):
    d = abs(a - b) / scale
    if q not in WORST:
        ORDER.append(q)
        WORST[q] = (0.0, "")
    if d >= WORST[q][0]:
        WORST[q] = (d, where)
    return d


def P(*a):
    print(*a)


def F(x):
    """Full precision for a fixture value."""
    return "%.15g" % x


def head(t):
    P("=" * 100)
    P(t)


# ---------------------------------------------------------------------------------------------
# Route A: the plane's own axes, friction-angle closed forms
# ---------------------------------------------------------------------------------------------
def a_state(m, al, mus, muk, Fa, th, g=G):
    """Friction state of a block released at rest. Returns a dict."""
    W = m * g
    band = BAND * (W + abs(Fa))
    N = W * math.cos(al) - Fa * math.sin(th)
    r = {"W": W, "N": N, "band": band}
    if N <= band:
        r["state"] = "contact-lost"
        return r
    need = W * math.sin(al) - Fa * math.cos(th)       # friction balance needs, up-slope positive
    lim = mus * N
    r.update(need=need, lim=lim)
    if abs(need) <= band:
        r.update(state="held", Ff=need, nofriction=True)
    elif abs(need) < lim - band:
        r.update(state="held", Ff=need, nofriction=False)
    elif abs(need) <= lim + band:
        r.update(state="impending-down" if need > 0 else "impending-up",
                 Ff=math.copysign(lim, need))
    else:
        Ff = math.copysign(muk * N, need)
        r.update(state="sliding-down" if need > 0 else "sliding-up", Ff=Ff)
    r["a"] = 0.0
    if r["state"].startswith("sliding"):
        r["a"] = (Fa * math.cos(th) - W * math.sin(al) + r["Ff"]) / m
    return r


def a_up(W, al, mus, th):
    """Effort along direction theta that puts the block on the point of moving up the slope.
    Status: singular when theta <= phi - 90 deg (pushed too steeply into the surface);
    infeasible when theta >= 90 deg - alpha (the pull is vertical or steeper: it lifts the block)."""
    ph = math.atan(mus)
    if th <= ph - math.pi / 2 + 1e-12:
        return None, None, "singular"
    c = math.cos(th - ph)
    if c <= 0.0:
        return None, None, "infeasible"      # only theta = 90 deg with phi = 0: no part along the slope
    Fu = W * math.sin(al + ph) / c
    Nu = W * math.cos(al) - Fu * math.sin(th)
    if th >= math.pi / 2 - al - 1e-12:
        return Fu, Nu, "infeasible"
    note("normal at a limit: W cos(alpha) - F sin(theta) (A) / W cos(phi) cos(alpha + theta) / cos(theta -/+ phi) (A')",
         Nu, W * math.cos(ph) * math.cos(al + th) / c, W, "start up")
    return Fu, Nu, "valid"


def a_down(W, al, mus, th):
    """Signed effort along direction theta at which the block is on the point of slipping down.
    Status: unsupported when theta >= 90 deg - phi; infeasible when theta >= 90 deg - alpha."""
    ph = math.atan(mus)
    if th >= math.pi / 2 - ph - 1e-12:
        return None, None, "unsupported"
    c = math.cos(th + ph)
    Fd = W * math.sin(al - ph) / c
    Nd = W * math.cos(al) - Fd * math.sin(th)
    if th >= math.pi / 2 - al - 1e-12:
        return Fd, Nd, "infeasible"
    note("normal at a limit: W cos(alpha) - F sin(theta) (A) / W cos(phi) cos(alpha + theta) / cos(theta -/+ phi) (A')",
         Nd, W * math.cos(ph) * math.cos(al + th) / c, W, "limit down")
    return Fd, Nd, "valid"


def a_least(W, al, mus):
    ph = math.atan(mus)
    Fm = W * math.sin(al + ph)
    Nm = W * math.cos(al + ph) * math.cos(ph)
    return Fm, ph, Nm, ("valid" if al + ph < math.pi / 2 - 1e-12 else "infeasible")


def a_horizontal(W, al, mus):
    ph = math.atan(mus)
    up = W * math.tan(al + ph) if al + ph < math.pi / 2 - 1e-12 else None
    dn = W * math.tan(al - ph)
    return up, dn


def a_per_weight(al, mus, th):
    """Added in SSOT revision 0.3 (2.7): the efforts of route A per unit weight (W = 1) and the
    no-push state on slope al, classified with the band of SSOT 2.6 for W = 1 and F = 0."""
    need, N = math.sin(al), math.cos(al)
    lim = mus * N
    if abs(need) <= BAND:
        st = "held (no friction needed)"
    elif abs(need) < lim - BAND:
        st = "held"
    elif abs(need) <= lim + BAND:
        st = "impending-down"
    else:
        st = "sliding-down"
    hu, hd = a_horizontal(1.0, al, mus)
    return {"up": a_up(1.0, al, mus, th), "down": a_down(1.0, al, mus, th), "hu": hu, "hd": hd,
            "least": a_least(1.0, al, mus), "state": st}


def a_slide(a, L):
    """Uniformly accelerated slide from rest: time and signed speed at |s| = L, by the closed form."""
    tL = math.sqrt(2.0 * L / abs(a))
    return tL, a * tL


# ---------------------------------------------------------------------------------------------
# Route B: world-frame vectors
# ---------------------------------------------------------------------------------------------
def frame(al):
    t = (math.cos(al), math.sin(al))         # up the slope (ramp rises to the right)
    n = (-math.sin(al), math.cos(al))        # away from the surface
    return t, n


def dot(u, v):
    return u[0] * v[0] + u[1] * v[1]


def direction(al, th):
    t, n = frame(al)
    return (math.cos(th) * t[0] + math.sin(th) * n[0], math.cos(th) * t[1] + math.sin(th) * n[1])


def b_need(m, al, Fa, th, g=G):
    """Contact force that balance needs, as a vector, projected on n (normal) and t (friction)."""
    W = m * g
    d = direction(al, th)
    applied = (Fa * d[0], Fa * d[1])
    weight = (0.0, -W)
    C = (-(applied[0] + weight[0]), -(applied[1] + weight[1]))
    t, n = frame(al)
    return dot(C, n), dot(C, t)


def b_state(m, al, mus, muk, Fa, th, g=G):
    W = m * g
    band = BAND * (W + abs(Fa))
    N, need = b_need(m, al, Fa, th, g)
    if N <= band:
        return {"state": "contact-lost", "N": N}
    lim = mus * N
    if abs(need) <= band or abs(need) < lim - band:
        st, Ff = "held", need
    elif abs(need) <= lim + band:
        st, Ff = ("impending-down" if need > 0 else "impending-up"), math.copysign(lim, need)
    else:
        st, Ff = ("sliding-down" if need > 0 else "sliding-up"), math.copysign(muk * N, need)
    a = 0.0
    if st.startswith("sliding"):
        # net force vector divided by m, projected on the tangent
        t, n = frame(al)
        d = direction(al, th)
        net = (Fa * d[0] + N * n[0] + Ff * t[0], Fa * d[1] + N * n[1] + Ff * t[1] - W)
        a = dot(net, t) / m
    return {"state": st, "N": N, "need": need, "lim": lim, "Ff": Ff, "a": a}


def gauss2(A, b):
    """Gaussian elimination with partial pivoting, 2 x 2."""
    A = [list(A[0]), list(A[1])]
    b = list(b)
    if abs(A[1][0]) > abs(A[0][0]):
        A[0], A[1] = A[1], A[0]
        b[0], b[1] = b[1], b[0]
    f = A[1][0] / A[0][0]
    A[1][1] -= f * A[0][1]
    b[1] -= f * b[0]
    y = b[1] / A[1][1]
    x = (b[0] - A[0][1] * y) / A[0][0]
    return x, y


def b_effort(W, al, mu, th, s):
    """Effort F and normal N at the point of slipping; s = +1 moving up, -1 slipping down.
    Vector balance F d + N n - s mu N t + (0, -W) = 0, unknowns F and N."""
    t, n = frame(al)
    d = direction(al, th)
    A = ((d[0], n[0] - s * mu * t[0]), (d[1], n[1] - s * mu * t[1]))
    return gauss2(A, (0.0, W))


# ---------------------------------------------------------------------------------------------
# Route C: numerical searches and time stepping
# ---------------------------------------------------------------------------------------------
def bisect(f, lo, hi, it=300):
    flo = f(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def golden_min(f, lo, hi, it=300):
    gr = (math.sqrt(5.0) - 1.0) / 2.0
    c, d = hi - gr * (hi - lo), lo + gr * (hi - lo)
    fc, fd = f(c), f(d)
    for _ in range(it):
        if fc < fd:
            hi, d, fd = d, c, fc
            c = hi - gr * (hi - lo)
            fc = f(c)
        else:
            lo, c, fc = c, d, fd
            d = lo + gr * (hi - lo)
            fd = f(d)
    x = 0.5 * (lo + hi)
    return x, f(x)


def c_start_up(m, al, mus, th, g=G):
    """Bisection on F for the point of moving up: the balance margin (route B) changes sign."""
    W = m * g

    def margin(Fa):
        N, need = b_need(m, al, Fa, th, g)
        return -need - mus * N            # > 0 once the up-slope push beats the limit

    hi = 2.0 * W
    while margin(hi) <= 0.0:
        hi *= 2.0
    return bisect(margin, 0.0, hi)


def c_slide(m, al, muk, Fa, th, L, g=G, steps=200000):
    """Time stepping of the world-frame motion from rest until the block has moved L along the
    plane. Friction is mu_k N against the velocity once moving. Returns (time, signed speed)."""
    W = m * g
    t_hat, n = frame(al)
    d = direction(al, th)
    N, need = b_need(m, al, Fa, th, g)
    # first instant: slip direction from the need (route B state)
    sgn = -1.0 if need > 0 else 1.0
    a_guess = abs(dot((Fa * d[0], Fa * d[1] - W), t_hat) - sgn * muk * N) / m
    T = math.sqrt(2.0 * L / max(a_guess, 1e-12)) * 1.5
    h = T / steps
    pos = (0.0, 0.0)
    vel = (0.0, 0.0)
    time = 0.0

    def acc(v):
        vt = dot(v, t_hat)
        sg = sgn if abs(vt) == 0.0 else (1.0 if vt > 0 else -1.0)
        Ff = -sg * muk * N
        net = (Fa * d[0] + N * n[0] + Ff * t_hat[0], Fa * d[1] + N * n[1] + Ff * t_hat[1] - W)
        return (net[0] / m, net[1] / m)

    while True:
        a1 = acc(vel)
        v_mid = (vel[0] + 0.5 * h * a1[0], vel[1] + 0.5 * h * a1[1])
        a2 = acc(v_mid)
        v_new = (vel[0] + h * a2[0], vel[1] + h * a2[1])
        p_new = (pos[0] + h * v_mid[0], pos[1] + h * v_mid[1])
        s_old, s_new = dot(pos, t_hat), dot(p_new, t_hat)
        if abs(s_new) >= L:
            f = (L - abs(s_old)) / (abs(s_new) - abs(s_old))
            v_end = dot(vel, t_hat) + f * (dot(v_new, t_hat) - dot(vel, t_hat))
            return time + f * h, v_end
        pos, vel, time = p_new, v_new, time + h


# ---------------------------------------------------------------------------------------------
# Printing helpers
# ---------------------------------------------------------------------------------------------
def words(r):
    st = r["state"]
    if st == "contact-lost":
        return "contact lost"
    return st


def state_case(tag, m, al_d, mus, muk, Fa, th_d, g=G, L=None):
    al, th = al_d * DEG, th_d * DEG
    ra = a_state(m, al, mus, muk, Fa, th, g)
    rb = b_state(m, al, mus, muk, Fa, th, g)
    W = m * g
    assert ra["state"] == rb["state"], (tag, ra["state"], rb["state"])
    note("normal force N: plane axes (A) / world-frame projection (B)", ra["N"], rb["N"], W, tag)
    if ra["state"] == "contact-lost":
        P("    [%s] m=%s kg, alpha=%s deg, F=%s N at theta=%s deg: N=%s N -> contact-lost (both routes)"
          % (tag, F(m), F(al_d), F(Fa), F(th_d), F(ra["N"])))
        return ra
    note("friction needed: plane axes (A) / world-frame projection (B)", ra["need"], rb["need"], W, tag)
    note("friction force: plane axes (A) / world-frame projection (B)", ra["Ff"], rb["Ff"], W, tag)
    P("    [%s] m=%s kg, alpha=%s deg, mu_s=%s, mu_k=%s, F=%s N at theta=%s deg"
      % (tag, F(m), F(al_d), F(mus), F(muk), F(Fa), F(th_d)))
    extra = " (no friction needed)" if ra.get("nofriction") else ""
    P("        W=%s N  N=%s N  need=%s N  limit=%s N  -> %s%s (both routes)"
      % (F(W), F(ra["N"]), F(ra["need"]), F(ra["lim"]), ra["state"], extra))
    tilt = math.atan2(abs(ra["Ff"]), ra["N"])
    P("        friction on block=%s N (up-slope +); on ramp=%s N; reaction=%s N tilted %s deg from the normal"
      % (F(ra["Ff"]), F(0.0 - ra["Ff"]), F(math.hypot(ra["N"], ra["Ff"])), F(tilt / DEG)))
    if ra["state"].startswith("sliding"):
        note("acceleration: plane axes (A) / world-frame net force (B)", ra["a"], rb["a"], g, tag)
        P("        acceleration a=%s m/s2 (route B %s)" % (F(ra["a"]), F(rb["a"])))
        if L is not None:
            tL, vL = a_slide(ra["a"], L)
            tc, vc = c_slide(m, al, muk, Fa, th, L, g)
            note("slide over the run length: time, closed form (A) / time stepping (C)", tL, tc, tL, tag)
            note("slide over the run length: speed, work and energy (A) / time stepping (C)", vL, vc, abs(vL), tag)
            ve = math.copysign(math.sqrt(2.0 * abs(ra["a"]) * L), ra["a"])
            note("slide over the run length: speed, v = a t (A) / sqrt(2 a L) (A')", vL, ve, abs(vL), tag)
            P("        after %s m: time %s s (stepping %s s); speed %s m/s (stepping %s m/s)"
              % (F(L), F(tL), F(tc), F(vL), F(vc)))
    return ra


def efforts(tag, m, al_d, mus, th_d, g=G):
    W, al, th = m * g, al_d * DEG, th_d * DEG
    fu, nu, su = a_up(W, al, mus, th)
    fd, nd, sd = a_down(W, al, mus, th)
    out = {"up": (fu, nu, su), "down": (fd, nd, sd)}
    if su != "singular":
        bu, bnu = b_effort(W, al, mus, th, +1)
        note("effort to start up: closed form (A) / vector balance (B)", fu, bu, max(W, abs(fu)), tag)
        note("normal at start up: closed form (A) / vector balance (B)", nu, bnu, max(W, abs(nu)), tag)
        if su == "valid":
            cu = c_start_up(m, al, mus, th, g)
            note("effort to start up: closed form (A) / bisection (C)", fu, cu, max(W, abs(fu)), tag)
            chk = a_state(m, al, mus, mus, fu, th, g)["state"]
            assert chk == ("held" if mus == 0.0 else "impending-up"), (tag, chk)
        P("    [%s] theta=%s deg: start up F_u=%s N, N_u=%s N (%s); route B %s N"
          % (tag, F(th_d), F(fu), F(nu), su, F(bu)))
    else:
        P("    [%s] theta=%s deg: start up -> singular (cos(theta - phi) <= 0)" % (tag, F(th_d)))
    if sd != "unsupported":
        bd, bnd = b_effort(W, al, mus, th, -1)
        note("signed effort at the point of slipping down: closed form (A) / vector balance (B)", fd, bd, W, tag)
        note("normal at the point of slipping down: closed form (A) / vector balance (B)", nd, bnd, W, tag)
        if sd == "valid":
            chk = a_state(m, al, mus, mus, fd, th, g)["state"]
            assert chk == ("held" if mus == 0.0 else "impending-down"), (tag, chk)
        P("    [%s] theta=%s deg: limit down F_d=%s N, N_d=%s N (%s); route B %s N"
          % (tag, F(th_d), F(fd), F(nd), sd, F(bd)))
    else:
        P("    [%s] theta=%s deg: limit down -> unsupported (theta + phi >= 90 deg)" % (tag, F(th_d)))
    return out


def least(tag, m, al_d, mus, g=G):
    W, al = m * g, al_d * DEG
    Fm, ph, Nm, st = a_least(W, al, mus)
    lo, hi = math.atan(mus) - 60 * DEG, math.atan(mus) + 60 * DEG
    lo, hi = max(lo, -89 * DEG), min(hi, 89 * DEG)
    th_c, f_c = golden_min(lambda x: b_effort(W, al, mus, x, +1)[0], lo, hi)
    note("least effort: W sin(alpha + phi) (A) / golden search on route B (C)", Fm, f_c, W, tag)
    note("direction of least effort: phi (A) / golden search on route B (C), radians", ph, th_c, 1.0, tag)
    P("    [%s] least effort F_min=%s N at theta=%s deg (= phi), N there %s N (%s); search %s N at %s deg"
      % (tag, F(Fm), F(ph / DEG), F(Nm), st, F(f_c), F(th_c / DEG)))
    return Fm, ph


def horizontal(tag, m, al_d, mus, g=G):
    W, al = m * g, al_d * DEG
    up, dn = a_horizontal(W, al, mus)
    bu, _ = b_effort(W, al, mus, -al, +1)
    bd, _ = b_effort(W, al, mus, -al, -1)
    if up is not None:
        note("horizontal effort: W tan(alpha +/- phi) (A) / vector balance at theta=-alpha (B)", up, bu, W, tag)
    note("horizontal effort: W tan(alpha +/- phi) (A) / vector balance at theta=-alpha (B)", dn, bd, W, tag)
    P("    [%s] horizontal push (theta = -alpha): start up %s N; limit down (signed) %s N; route B %s, %s"
      % (tag, F(up) if up is not None else "singular", F(dn), F(bu), F(bd)))
    return up, dn


# ---------------------------------------------------------------------------------------------
# Added for the lesson screens (runtime wave 2). Numbers that the lesson shows a learner and that no
# fixture entry holds: intermediate steps and the values of wrong methods. Each comes from the
# equations of SSOT 2.4 and 2.5 through route A. Section 12 prints them; make_fixtures.py writes them
# to the "lesson" block of the fixture file.
def lesson_values():
    """Ordered (key, value, unit)."""
    out = []

    def add(key, value, unit):
        out.append((key, value, unit))

    W = 40.0 * G
    a20, mus, muk = 20 * DEG, 0.30, 0.25
    ph = math.atan(mus)
    add("c1.normalRope240At30", a_state(40.0, a20, mus, muk, 240.0, 30 * DEG)["N"], "N")
    rope = a_state(40.0, a20, mus, muk, 100.0, 25 * DEG)
    add("figure2.normalRope100At25", rope["N"], "N")
    add("figure2.frictionRope100At25", rope["Ff"], "N")
    add("figure5.normalPull400", a_state(40.0, a20, mus, muk, 400.0, 90 * DEG)["N"], "N")
    add("c7.netForceDownSlope", W * math.sin(a20) - muk * W * math.cos(a20), "N")
    add("p001.alphaPlusPhi", (a20 + ph) / DEG, "deg")
    for d in (0, 30):
        add("a003.frictionLimitRope%d" % d, mus * a_up(W, a20, mus, d * DEG)[1], "N")
    add("a003.startUpRope15", a_up(W, a20, mus, 15 * DEG)[0], "N")

    w2, a12, mu2 = 60.0 * G, 12 * DEG, 0.25
    ph2 = math.atan(mu2)
    rope_up, rope_normal = a_up(w2, a12, mu2, 25 * DEG)[:2]
    least2 = a_least(w2, a12, mu2)[0]
    add("p002.sinAlphaPlusPhi", math.sin(a12 + ph2), "1")
    add("p002.cosThetaMinusPhi", math.cos(25 * DEG - ph2), "1")
    add("p002.weightAcross", w2 * math.cos(a12), "N")
    add("p002.ropeAcross", rope_up * math.sin(25 * DEG), "N")
    add("p002.alphaPlusPhi", (a12 + ph2) / DEG, "deg")
    add("p002.ropeMinusLeast", rope_up - least2, "N")
    add("p002.horizontalMinusLeast", a_horizontal(w2, a12, mu2)[0] - least2, "N")

    w4, a35, mu4 = 25.0 * G, 35 * DEG, 0.40
    ph4 = math.atan(mu4)
    add("p004.frictionLimit", mu4 * w4 * math.cos(a35), "N")
    add("p004.weightAlong", w4 * math.sin(a35), "N")
    add("p004.alphaMinusPhi", (a35 - ph4) / DEG, "deg")
    add("p004.alphaPlusPhi", (a35 + ph4) / DEG, "deg")
    add("p004.slipTanMinusMu", w4 * (math.tan(a35) - mu4), "N")
    add("p004.slipTanPlusMu", w4 * (math.tan(a35) + mu4), "N")

    w5, a10 = 15.0 * G, 10 * DEG
    n5, along5 = w5 * math.cos(a10), w5 * math.sin(a10)
    add("p005.need90", along5 - 90.0, "N")
    add("p005.netForce90", 90.0 - along5 - 0.30 * n5, "N")
    add("p005.slipNeedPlus20", along5 + 20.0, "N")
    add("p005.slipAccelerationMuStatic", (90.0 - along5 - 0.35 * n5) / 15.0, "m/s2")
    add("p005.slipAccelerationNoFriction", (90.0 - along5) / 15.0, "m/s2")
    add("p005.slipAccelerationFrictionAdded", (90.0 - along5 + 0.30 * n5) / 15.0, "m/s2")

    w6, ph6 = 35.0 * G, math.atan(0.15)
    add("p006.weightAlong", w6 * math.sin(a10), "N")
    add("p006.weightAcross", w6 * math.cos(a10), "N")
    add("p006.ropeAcross", a_up(w6, a10, 0.15, 30 * DEG)[0] * math.sin(30 * DEG), "N")
    add("p006.alphaPlusPhi", (a10 + ph6) / DEG, "deg")
    add("p006.thetaMinusPhi", 30.0 - ph6 / DEG, "deg")
    add("p006.slipNormalWCos", (w6 * math.sin(a10) + 0.15 * w6 * math.cos(a10)) / math.cos(30 * DEG), "N")

    add("p007.slipRadians", 0.62 / DEG, "deg")
    add("p007.slipMuWeight", 0.62 * 2.5 * G, "N")

    add("p101.slipNeedPlus50", 30.0 * G * math.sin(25 * DEG) + 50.0, "N")

    w8, a8 = 12.0 * G, 8 * DEG
    add("p102.weightAcross", w8 * math.cos(a8), "N")
    add("p102.weightAlong", w8 * math.sin(a8), "N")
    add("p102.ropeAlong", 80.0 * math.cos(30 * DEG), "N")
    add("p102.ropeAcross", 80.0 * math.sin(30 * DEG), "N")

    w9, a30 = 50.0 * G, 30 * DEG
    add("p103.weightAlong", w9 * math.sin(a30), "N")
    add("p103.frictionLimit", 0.20 * w9 * math.cos(a30), "N")
    add("p103.slipSwappedHold", w9 * (math.cos(a30) - 0.20 * math.sin(a30)), "N")
    add("p103.slipSwappedStart", w9 * (math.cos(a30) + 0.20 * math.sin(a30)), "N")

    ph10 = math.atan(0.30)
    add("p104.alphaPlusPhi", (25 * DEG + ph10) / DEG, "deg")
    add("p104.alphaMinusPhi", (25 * DEG - ph10) / DEG, "deg")

    w11, a15, ph11 = 45.0 * G, 15 * DEG, math.atan(0.36)
    add("p105.alphaPlusPhi", (a15 + ph11) / DEG, "deg")
    add("p105.thetaMinusPhi", 35.0 - ph11 / DEG, "deg")
    add("p105.slipNormalWCos35", (w11 * math.sin(a15) + 0.36 * w11 * math.cos(a15)) / math.cos(35 * DEG), "N")

    add("p106.slipRadians", 0.45 / DEG, "deg")
    return out


# ---------------------------------------------------------------------------------------------
def check_chapter(lines, rows):
    """rows: (line number, format, value). The formatted value must appear in that chapter line."""
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %2d prints %-12s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F01 Friction and inclined plane: topic-local reference numbers. Ideal Coulomb model, not measurements.")
    P("SI unless a unit is printed; angles printed in degrees. Full precision is %.15g. g = 9.81 m/s2.")
    P("Signs: up the slope positive; theta from the up-slope direction, positive away from the surface.")

    # -----------------------------------------------------------------------------------------
    head("1. PRESET CRATE (chapter plan 6.1 heading 6): 40 kg, mu_s 0.30, mu_k 0.25, run length 2 m")
    m, mus, muk = 40.0, 0.30, 0.25
    W = m * G
    ph = math.atan(mus)
    P("    W=%s N; friction angle phi_s=%s deg (%s rad); steepest slope it stays on = phi_s"
      % (F(W), F(ph / DEG), F(ph)))
    P("    kinetic friction angle phi_k=%s deg" % F(math.atan(muk) / DEG))
    state_case("preset 20 deg, no push", m, 20.0, mus, muk, 0.0, 0.0, L=2.0)
    efforts("preset 20 deg, along the plane", m, 20.0, mus, 0.0)
    least("preset 20 deg", m, 20.0, mus)
    horizontal("preset 20 deg", m, 20.0, mus)
    state_case("preset 20 deg, pull straight off at W cos(alpha)", m, 20.0, mus, muk, W * math.cos(20 * DEG), 90.0)
    P("    contact is lost at a pull straight off of W cos(alpha) = %s N" % F(W * math.cos(20 * DEG)))
    state_case("preset 20 deg, pull straight off 300 N", m, 20.0, mus, muk, 300.0, 90.0, L=2.0)
    efforts("preset 20 deg, pull straight off", m, 20.0, mus, 90.0)
    state_case("entry 15 deg, no push", m, 15.0, mus, muk, 0.0, 0.0)
    efforts("entry 15 deg, along the plane", m, 15.0, mus, 0.0)
    state_case("10 deg, no push", m, 10.0, mus, muk, 0.0, 0.0)
    state_case("0 deg, no push", m, 0.0, mus, muk, 0.0, 0.0)
    state_case("at the friction angle, no push", m, ph / DEG, mus, muk, 0.0, 0.0)
    state_case("preset 20 deg, push = W sin(alpha) along", m, 20.0, mus, muk, W * math.sin(20 * DEG), 0.0)
    fu = a_up(W, 20 * DEG, mus, 0.0)[0]
    fd = a_down(W, 20 * DEG, mus, 0.0)[0]
    state_case("preset 20 deg, push = F_u along", m, 20.0, mus, muk, fu, 0.0)
    state_case("preset 20 deg, push = F_d along", m, 20.0, mus, muk, fd, 0.0)
    fm, phm = a_least(W, 20 * DEG, mus)[:2]
    state_case("preset 20 deg, F_min at theta = phi", m, 20.0, mus, muk, fm, phm / DEG)

    # -----------------------------------------------------------------------------------------
    head("2. EXPERIMENT SWEEPS (SSOT 3.3)")
    P("  A001 Tilt the ramp: 40 kg, mu_s 0.30, mu_k 0.25, no push, slope 0 to 30 deg in 0.5 deg steps")
    last_held = first_slide = None
    for i in range(0, 61):
        al_d = 0.5 * i
        r = a_state(m, al_d * DEG, mus, muk, 0.0, 0.0)
        assert r["state"] == b_state(m, al_d * DEG, mus, muk, 0.0, 0.0)["state"]
        if r["state"] == "held":
            last_held = al_d
        elif first_slide is None:
            first_slide = al_d
    P("    held for every slope from 0 to %s deg; sliding down for every slope from %s to 30 deg"
      % (F(last_held), F(first_slide)))
    for al_d in (0.0, 5.0, 10.0, 15.0, 16.5, 17.0, 20.0, 25.0, 30.0):
        r = a_state(m, al_d * DEG, mus, muk, 0.0, 0.0)
        tail = ""
        if r["state"].startswith("sliding"):
            tL, vL = a_slide(r["a"], 2.0)
            tail = "  a=%s m/s2, after 2 m: %s s, %s m/s" % (F(r["a"]), F(tL), F(vL))
        P("    %4.1f deg: N=%s need=%s limit=%s -> %s, F_f=%s%s"
          % (al_d, F(r["N"]), F(r["need"]), F(r["lim"]), r["state"], F(r["Ff"]), tail))
    P("  A002 Push it up: preset 20 deg, push along the plane 0 to 300 N in 10 N steps")
    for i in range(0, 31):
        Fa = 10.0 * i
        r = a_state(m, 20 * DEG, mus, muk, Fa, 0.0)
        assert r["state"] == b_state(m, 20 * DEG, mus, muk, Fa, 0.0)["state"]
        P("    F=%5.1f N: need=%s -> %-12s F_f=%s a=%s"
          % (Fa, F(r["need"]), r["state"], F(r["Ff"]), F(r["a"])))
    P("    friction is zero at a push of W sin(alpha) = %s N; holds from F_d=%s N to F_u=%s N"
      % (F(W * math.sin(20 * DEG)), F(fd), F(fu)))
    P("  A003 Find the easiest pull: preset 20 deg, rope 0 to 50 deg in 1 deg steps, effort to start up")
    vals = []
    for i in range(0, 51):
        fu_i, nu_i, su_i = a_up(W, 20 * DEG, mus, i * DEG)
        assert su_i == "valid"
        vals.append(fu_i)
    k = min(range(51), key=lambda i: vals[i])
    dec = all(vals[i + 1] < vals[i] for i in range(k))
    inc = all(vals[i + 1] > vals[i] for i in range(k, 50))
    P("    least of the 51 rope angles at %d deg: %s N; falls to it %s, rises after it %s"
      % (k, F(vals[k]), "yes" if dec else "NO", "yes" if inc else "NO"))
    for i in (0, 10, 16, 17, 18, 25, 30, 40, 50):
        P("    rope %2d deg: F_u=%s N, N_u=%s N" % (i, F(vals[i]), F(a_up(W, 20 * DEG, mus, i * DEG)[1])))
    P("    hold mark at 17 deg minus the exact least %s N: %s N" % (F(fm), F(vals[17] - fm)))

    # -----------------------------------------------------------------------------------------
    head("3. SOLVED PROBLEMS (SSOT 3.4)")
    P("  F01-P001 (worked; plan F01-W1): the preset crate on 20 deg")
    r = state_case("P001", 40.0, 20.0, 0.30, 0.25, 0.0, 0.0, L=2.0)
    P("        W sin(alpha)=%s N, W cos(alpha)=%s N, mu_k N=%s N"
      % (F(W * math.sin(20 * DEG)), F(W * math.cos(20 * DEG)), F(0.25 * r["N"])))
    efforts("P001", 40.0, 20.0, 0.30, 0.0)
    P("        mu_s W cos(alpha)=%s N" % F(0.30 * W * math.cos(20 * DEG)))

    P("  F01-P002 (worked; plan F01-W2): 60 kg, 12 deg, mu = 0.25, rope at 25 deg")
    m2, al2, mu2 = 60.0, 12.0, 0.25
    W2 = m2 * G
    P("    W=%s N, phi=%s deg, W sin=%s N, W cos=%s N" % (F(W2), F(math.atan(mu2) / DEG),
      F(W2 * math.sin(al2 * DEG)), F(W2 * math.cos(al2 * DEG))))
    state_case("P002 no rope", m2, al2, mu2, mu2, 0.0, 0.0)
    efforts("P002 rope", m2, al2, mu2, 25.0)
    efforts("P002 along", m2, al2, mu2, 0.0)
    least("P002", m2, al2, mu2)
    horizontal("P002", m2, al2, mu2)
    P("        sin(alpha+phi)=%s, cos(theta-phi)=%s at 25 deg"
      % (F(math.sin(al2 * DEG + math.atan(mu2))), F(math.cos(25 * DEG - math.atan(mu2)))))

    P("  F01-P003 (worked, new): a box starts to slide when the board reaches 25 deg; 8 kg box at 15 deg")
    mu3 = math.tan(25 * DEG)
    P("    mu_s = tan 25 deg = %s" % F(mu3))
    r3 = state_case("P003 at 15 deg", 8.0, 15.0, mu3, mu3, 0.0, 0.0)
    r3b = state_case("P003 at 15 deg, 16 kg", 16.0, 15.0, mu3, mu3, 0.0, 0.0)
    state_case("P003 at 25 deg", 8.0, 25.0, mu3, mu3, 0.0, 0.0)
    state_case("P003 at 25 deg, 16 kg", 16.0, 25.0, mu3, mu3, 0.0, 0.0)
    P("        friction as a share of the limit at 15 deg: %s (= tan 15 / tan 25 = %s)"
      % (F(r3["Ff"] / r3["lim"]), F(math.tan(15 * DEG) / math.tan(25 * DEG))))

    P("  F01-P004 (practice; plan F01-P1): 25 kg, 35 deg, mu = 0.40")
    W4 = 25.0 * G
    P("    W=%s N, phi=%s deg" % (F(W4), F(math.atan(0.40) / DEG)))
    efforts("P004 along", 25.0, 35.0, 0.40, 0.0)
    horizontal("P004", 25.0, 35.0, 0.40)
    state_case("P004 no push", 25.0, 35.0, 0.40, 0.40, 0.0, 0.0)

    P("  F01-P005 (practice; plan F01-P2): 15 kg, 10 deg, mu_s 0.35, mu_k 0.30, pushes along the plane")
    for Fa in (0.0, 20.0, 90.0):
        state_case("P005 push %g N" % Fa, 15.0, 10.0, 0.35, 0.30, Fa, 0.0, L=1.5 if Fa == 90.0 else None)
    efforts("P005", 15.0, 10.0, 0.35, 0.0)

    P("  F01-P006 (practice, new): 35 kg sledge, 10 deg, mu_s 0.15, rope at 30 deg")
    W6 = 35.0 * G
    P("    W=%s N, phi=%s deg" % (F(W6), F(math.atan(0.15) / DEG)))
    efforts("P006 rope", 35.0, 10.0, 0.15, 30.0)
    efforts("P006 along", 35.0, 10.0, 0.15, 0.0)
    least("P006", 35.0, 10.0, 0.15)
    P("        W sin(alpha+phi)=%s, cos(30 deg - phi)=%s, W cos(alpha)=%s N"
      % (F(W6 * math.sin(10 * DEG + math.atan(0.15))), F(math.cos(30 * DEG - math.atan(0.15))),
         F(W6 * math.cos(10 * DEG))))

    P("  F01-P007 (practice, new): mu_s 0.62; 2.5 kg block on 30 deg")
    P("    steepest slope atan(0.62) = %s deg" % F(math.atan(0.62) / DEG))
    state_case("P007 at 30 deg", 2.5, 30.0, 0.62, 0.62, 0.0, 0.0)

    # -----------------------------------------------------------------------------------------
    head("4. ASSESSMENT ITEMS (SSOT 3.5) and the values of the common slips")
    P("  F01-P101: 30 kg, 25 deg, mu_s 0.55, mu_k 0.45, push 50 N up along the ramp")
    r = state_case("P101", 30.0, 25.0, 0.55, 0.45, 50.0, 0.0)
    P("        slips: mu_s N=%s N; mu_k N=%s N; W sin(alpha)=%s N; W sin + 50=%s N"
      % (F(r["lim"]), F(0.45 * r["N"]), F(r["W"] * math.sin(25 * DEG)), F(r["W"] * math.sin(25 * DEG) + 50)))
    P("  F01-P102: 12 kg, 8 deg, mu_s 0.40, mu_k 0.32, rope 80 N at 30 deg above the ramp")
    r = state_case("P102", 12.0, 8.0, 0.40, 0.32, 80.0, 30.0)
    Wb = 12.0 * G
    Nw = Wb * math.cos(8 * DEG)
    a_slip = (80 * math.cos(30 * DEG) - Wb * math.sin(8 * DEG) - 0.32 * Nw) / 12.0
    P("        slips: N taken as W cos(alpha)=%s N gives friction %s N and a=%s m/s2; mu_s N=%s N gives a=%s"
      % (F(Nw), F(0.32 * Nw), F(a_slip), F(r["lim"]),
         F((80 * math.cos(30 * DEG) - Wb * math.sin(8 * DEG) - r["lim"]) / 12.0)))
    P("        rope component along=%s N, across=%s N" % (F(80 * math.cos(30 * DEG)), F(80 * math.sin(30 * DEG))))
    P("  F01-P103: 50 kg, 30 deg, mu_s 0.20, force along the plane")
    efforts("P103", 50.0, 30.0, 0.20, 0.0)
    W3 = 50.0 * G
    P("        slips: W sin(alpha)=%s N; cos and sin swapped: W cos - mu W sin=%s, W cos + mu W sin=%s"
      % (F(W3 * math.sin(30 * DEG)), F(W3 * math.cos(30 * DEG) - 0.2 * W3 * math.sin(30 * DEG)),
         F(W3 * math.cos(30 * DEG) + 0.2 * W3 * math.sin(30 * DEG))))
    P("  F01-P104: 20 kg, 25 deg, mu_s 0.30, horizontal push")
    horizontal("P104", 20.0, 25.0, 0.30)
    W5 = 20.0 * G
    efforts("P104 along (slip)", 20.0, 25.0, 0.30, 0.0)
    P("        slips: W (tan(alpha) + mu)=%s N, W (tan(alpha) - mu)=%s N"
      % (F(W5 * (math.tan(25 * DEG) + 0.3)), F(W5 * (math.tan(25 * DEG) - 0.3))))
    P("  F01-P105: 45 kg, 15 deg, mu_s 0.36: four directions and the least pull")
    W7 = 45.0 * G
    for lab, th_d in (("along the ramp", 0.0), ("20 deg above the ramp", 20.0),
                      ("35 deg above the ramp", 35.0), ("horizontal", -15.0)):
        fu_i, nu_i, su_i = a_up(W7, 15 * DEG, 0.36, th_d * DEG)
        bu, _ = b_effort(W7, 15 * DEG, 0.36, th_d * DEG, +1)
        note("effort to start up: closed form (A) / vector balance (B)", fu_i, bu, W7, "P105 " + lab)
        P("    %-22s theta=%6.1f deg: F_u=%s N (%s)" % (lab, th_d, F(fu_i), su_i))
    least("P105", 45.0, 15.0, 0.36)
    P("  F01-P106: mu_s 0.45, steepest slope; a 26 deg ramp")
    P("    steepest slope atan(0.45)=%s deg; tan 26 deg=%s" % (F(math.atan(0.45) / DEG), F(math.tan(26 * DEG))))
    state_case("P106 at 26 deg (1 kg)", 1.0, 26.0, 0.45, 0.45, 0.0, 0.0)
    P("        slip: 0.45 read as an angle in radians = %s deg" % F(0.45 / DEG))

    # -----------------------------------------------------------------------------------------
    head("5. BOUNDARY, SINGULAR, INFEASIBLE AND PROPERTY CASES (SSOT 2.6, 5.1)")
    t30 = math.tan(math.pi / 6)
    P("  F01-F0 starter hand-check: 10 kg, 30 deg, no push, mu_s = mu_k = tan 30 deg = %s" % F(t30))
    r0 = state_case("F0", 10.0, 30.0, t30, t30, 0.0, 0.0)
    P("        N=%s N; down-slope part of the weight=%s N; least mu_s to stay=%s"
      % (F(r0["N"]), F(r0["need"]), F(t30)))
    state_case("F0 with mu_s 0.5", 10.0, 30.0, 0.5, 0.5, 0.0, 0.0, L=2.0)
    state_case("F0 with mu_s 0.6", 10.0, 30.0, 0.6, 0.6, 0.0, 0.0)
    P("  Push into the surface (preset 20 deg): start up is singular for theta <= phi - 90 deg = %s deg"
      % F(ph / DEG - 90.0))
    efforts("push into surface", 40.0, 20.0, 0.30, -80.0)
    efforts("push into surface, boundary + 0.1 deg", 40.0, 20.0, 0.30, ph / DEG - 90.0 + 0.1)
    P("  Steep pull (preset 20 deg): start-up effort lifts the crate first")
    efforts("steep pull 80 deg", 40.0, 20.0, 0.30, 80.0)
    # the angle at which N_u = 0 for the start-up effort: cos(al) cos(th - ph) = sin(al + ph) sin(th)
    th_lift = bisect(lambda x: W * math.cos(20 * DEG) - a_up(W, 20 * DEG, 0.30, x)[0] * math.sin(x),
                     30 * DEG, 89 * DEG)
    # closed form: tan(th) = cos(al) cos(ph) / (sin(al + ph) - cos(al) sin(ph)) = cot(al) ... derived
    th_lift_cf = math.atan2(math.cos(20 * DEG) * math.cos(ph), math.sin(20 * DEG + ph) - math.cos(20 * DEG) * math.sin(ph))
    note("pull direction at which the start-up effort lifts the crate: bisection (C) / 90 deg - alpha (A), radians",
         th_lift, th_lift_cf, 1.0, "preset")
    P("    start-up effort lifts the crate for pulls at or above %s deg (closed form %s deg = 90 - alpha, a vertical pull)"
      % (F(th_lift / DEG), F(th_lift_cf / DEG)))
    P("  Steep pull, limit down unsupported for theta >= 90 deg - phi = %s deg" % F(90.0 - ph / DEG))
    efforts("steep pull 75 deg", 40.0, 20.0, 0.30, 75.0)
    P("  alpha + phi_s >= 90 deg: least effort infeasible, horizontal start up singular")
    a_l = a_least(40.0 * G, 60 * DEG, 1.5)
    P("    60 deg, mu_s 1.5: phi=%s deg; least effort %s N with N=%s N (%s); horizontal %s"
      % (F(math.atan(1.5) / DEG), F(a_l[0]), F(a_l[2]), a_l[3],
         "singular" if a_horizontal(40.0 * G, 60 * DEG, 1.5)[0] is None else "valid"))
    a_l = a_least(40.0 * G, 60 * DEG, t30)
    P("    60 deg, mu_s tan 30: alpha + phi = 90 deg; least effort %s N with N=%s N (%s); horizontal %s"
      % (F(a_l[0]), F(a_l[2]), a_l[3],
         "singular" if a_horizontal(40.0 * G, 60 * DEG, t30)[0] is None else "valid"))
    a_l = a_least(40.0 * G, 59.9 * DEG, t30)
    P("    59.9 deg, mu_s tan 30: least effort %s N with N=%s N (%s)" % (F(a_l[0]), F(a_l[2]), a_l[3]))
    P("  Smooth ramp (mu_s = mu_k = 0)")
    state_case("smooth, level", 40.0, 0.0, 0.0, 0.0, 0.0, 0.0)
    state_case("smooth, 10 deg", 40.0, 10.0, 0.0, 0.0, 0.0, 0.0, L=2.0)
    P("        g sin 10 deg = %s m/s2" % F(G * math.sin(10 * DEG)))
    efforts("smooth, 10 deg", 40.0, 10.0, 0.0, 0.0)
    P("  Level floor, preset coefficients: symmetric efforts")
    e = efforts("level", 40.0, 0.0, 0.30, 0.0)
    P("        F_u + F_d = %s N (0 by symmetry); mu_s W = %s N" % (F(e["up"][0] + e["down"][0]), F(0.3 * W)))
    P("  Mass independence: states and the friction share of the limit do not change with m")
    for mm in (0.1, 40.0, 1000.0):
        r = a_state(mm, 15 * DEG, mus, muk, 0.0, 0.0)
        P("    m=%s kg at 15 deg: %s, F_f/limit=%s" % (F(mm), r["state"], F(r["Ff"] / r["lim"])))
    P("  Gravity at the ends of its range (preset 20 deg, no push)")
    for gg in (9.78, 9.84):
        r = a_state(40.0, 20 * DEG, mus, muk, 0.0, 0.0, gg)
        P("    g=%s: N=%s N, a=%s m/s2, %s" % (F(gg), F(r["N"]), F(r["a"]), r["state"]))
    P("  Classification band near the start-up effort (preset 20 deg, along the plane)")
    for dF in (-1e-6, -1e-12 * (W + fu) * 0.5, 0.0, 1e-12 * (W + fu) * 0.5, 1e-6):
        r = a_state(40.0, 20 * DEG, mus, muk, fu + dF, 0.0)
        P("    F = F_u %+.3e N: %s" % (dF, r["state"]))
    P("  Classification band at the contact boundary (pull straight off, preset 20 deg)")
    Fc = W * math.cos(20 * DEG)
    for dF in (-1e-6, 0.0, 1e-6):
        r = a_state(40.0, 20 * DEG, mus, muk, Fc + dF, 90 * DEG)
        P("    F = W cos(alpha) %+.0e N: %s, N=%s N" % (dF, r["state"], F(r["N"])))
    P("  Reaction tilt: held -> at most phi_s; impending -> exactly phi_s (preset coefficients)")
    worst_tilt = 0.0
    for al_d in [0.5 * i for i in range(0, 34)]:
        r = a_state(40.0, al_d * DEG, mus, muk, 0.0, 0.0)
        worst_tilt = max(worst_tilt, math.atan2(abs(r["Ff"]), r["N"]))
    P("    greatest tilt over the held slopes of A001: %s deg (phi_s %s deg)" % (F(worst_tilt / DEG), F(ph / DEG)))
    r = a_state(40.0, ph, mus, muk, 0.0, 0.0)
    P("    at the friction angle: tilt %s deg" % F(math.atan2(abs(r["Ff"]), r["N"]) / DEG))
    P("  Sliding time and speed beyond 60 s are not reached: smallest A001/A002 acceleration magnitude")
    amin = min([abs(a_state(40.0, 20 * DEG, mus, muk, 10.0 * i, 0.0)["a"]) for i in (0, 1, 2, 25, 26, 27, 28, 29, 30)]
               + [abs(a_state(40.0, 0.5 * i * DEG, mus, muk, 0.0, 0.0)["a"]) for i in range(34, 61)])
    P("    %s m/s2 -> 2 m in %s s" % (F(amin), F(math.sqrt(4.0 / amin))))

    # -----------------------------------------------------------------------------------------
    head("6. QUERIES OF THE SLIDE AND THE SAMPLE GRID (SSOT 2.8)")
    for tag, mm, al_d, ms, mk, Fa, th_d, L in (("preset 20 deg, released", 40.0, 20.0, 0.30, 0.25, 0.0, 0.0, 2.0),
                                              ("P005 push 90 N", 15.0, 10.0, 0.35, 0.30, 90.0, 0.0, 1.5)):
        r = a_state(mm, al_d * DEG, ms, mk, Fa, th_d * DEG)
        tL, vL = a_slide(r["a"], L)
        P("  [%s] a=%s m/s2, run length %s m: event end-of-run at t=%s s, speed there %s m/s"
          % (tag, F(r["a"]), F(L), F(tL), F(vL)))
        for t in (0.0, 0.5, 1.0, tL):
            P("    t=%s s: s=%s m, v=%s m/s" % (F(t), F(0.5 * r["a"] * t * t + 0.0), F(r["a"] * t + 0.0)))
        P("    export grid: 100 intervals, step %s s, both ends included; query at t=%s s is outside (unsupported)"
          % (F(tL / 100.0), F(tL + 0.001)))
    r = a_state(40.0, 15 * DEG, 0.30, 0.25, 0.0, 0.0)
    P("  [entry 15 deg, held] query domain 0 to 60 s; at t=10 s: s=0 m, v=0 m/s (no motion); state %s" % r["state"])

    # -----------------------------------------------------------------------------------------
    head("7. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (scale in brackets)")
    for q in ORDER:
        d, where = WORST[q]
        P("    %.2e  %s  [worst at: %s]" % (d, q, where))
    P("    scales: forces and normal forces relative to the larger of W and the value; accelerations relative to g; times relative")
    P("    to the closed-form time; speeds relative to the closed-form speed; angles in radians")

    # -----------------------------------------------------------------------------------------
    head("8. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH05-friction-drives/reference/ch05_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference",
                        "ch05_reference_output.txt")
    with open(path, encoding="utf-8") as fh:
        lines = fh.read().split("\n")
    m, W = 40.0, 40.0 * G
    a20, a15, a10 = 20 * DEG, 15 * DEG, 10 * DEG
    pre = a_state(40.0, a20, 0.30, 0.25, 0.0, 0.0)
    tL, vL = a_slide(pre["a"], 2.0)
    s15 = a_state(40.0, a15, 0.30, 0.25, 0.0, 0.0)
    s10 = a_state(40.0, a10, 0.30, 0.25, 0.0, 0.0)
    w2 = 60.0 * G
    u2r = a_up(w2, 12 * DEG, 0.25, 25 * DEG)
    d2r = a_down(w2, 12 * DEG, 0.25, 25 * DEG)
    u2a = a_up(w2, 12 * DEG, 0.25, 0.0)
    d2a = a_down(w2, 12 * DEG, 0.25, 0.0)
    w4 = 25.0 * G
    u4 = a_up(w4, 35 * DEG, 0.40, 0.0)
    d4 = a_down(w4, 35 * DEG, 0.40, 0.0)
    h4 = a_horizontal(w4, 35 * DEG, 0.40)
    w5 = 15.0 * G
    p5 = [a_state(15.0, 10 * DEG, 0.35, 0.30, x, 0.0) for x in (0.0, 20.0, 90.0)]
    rows = [
        (3, "%.2f", W), (3, "%.3f", math.atan(0.3) / DEG),
        (4, "%.3f", pre["N"]), (4, "%.3f", pre["need"]), (4, "%.3f", pre["lim"]),
        (5, "%.3f", a_up(W, a20, 0.3, 0.0)[0]),
        (6, "%.3f", a_down(W, a20, 0.3, 0.0)[0]),
        (7, "%.3f", a_least(W, a20, 0.3)[0]),
        (8, "%.3f", a_horizontal(W, a20, 0.3)[0]),
        (9, "%.4f", -pre["a"]), (9, "%.4f", -vL), (9, "%.4f", tL),
        (10, "%.3f", W * math.cos(a20)),
        (11, "%.3f", s15["N"]), (11, "%.3f", s15["Ff"]), (11, "%.3f", s15["lim"]),
        (12, "%.3f", s10["N"]), (12, "%.3f", s10["Ff"]), (12, "%.3f", s10["lim"]),
        (13, "%.3f", a_up(W, a15, 0.3, 0.0)[0]),
        (14, "%.3f", a_down(W, a15, 0.3, 0.0)[0]),
        (16, "%.2f", w2), (16, "%.3f", math.atan(0.25) / DEG),
        (17, "%.3f", u2r[0]), (17, "%.3f", u2r[1]),
        (18, "%.3f", d2r[0]), (18, "%.3f", d2r[1]),
        (19, "%.3f", u2a[0]), (19, "%.3f", u2a[1]),
        (20, "%.3f", d2a[0]),
        (21, "%.3f", a_least(w2, 12 * DEG, 0.25)[0]),
        (22, "%.2f", w4), (22, "%.3f", math.atan(0.4) / DEG),
        (23, "%.3f", u4[0]), (23, "%.3f", u4[1]), (23, "%.3f", 0.4 * u4[1]),
        (24, "%.3f", d4[0]),
        (25, "%.3f", h4[0]), (25, "%.3f", h4[1]),
        (26, "%.2f", w5), (26, "%.3f", w5 * math.sin(10 * DEG)),
        (27, "%.3f", p5[0]["N"]), (27, "%+.3f", p5[0]["need"]), (27, "%.3f", p5[0]["lim"]),
        (28, "%+.3f", p5[1]["Ff"]),
        (29, "%+.3f", p5[2]["need"]), (29, "%+.3f", p5[2]["Ff"]), (29, "%+.4f", p5[2]["a"]),
        (30, "%.3f", a_up(w5, 10 * DEG, 0.35, 0.0)[0]),
        (31, "%.3f", a_down(w5, 10 * DEG, 0.35, 0.0)[0]),
        (33, "%.3f", 10 * G * math.cos(30 * DEG)), (33, "%.3f", 10 * G * math.sin(30 * DEG)),
        (33, "%.5f", math.tan(30 * DEG)),
    ]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values print the same digits in the chapter output" % (len(rows) - bad, len(rows)))

    # -----------------------------------------------------------------------------------------
    # Added in SSOT revision 0.3. Sections 1 to 8 above are unchanged, so every earlier line
    # citation still holds.
    head("9. PER UNIT WEIGHT (SSOT 2.7, the candidate entry offered to F02; fixture F01-F41)")
    P("    every force of sections 1 to 6 is W times a function of alpha, mu_s and theta; here W = 1")
    lam = math.atan(0.006 / (math.pi * 0.027))
    for tag, al, mu_ in (("F02 preset thread: lead angle atan(6 mm / (pi x 27 mm))", lam, 0.15),
                         ("preset crate: 20 deg, mu_s 0.30", 20 * DEG, 0.30)):
        r = a_per_weight(al, mu_, -al)
        bu, _ = b_effort(1.0, al, mu_, -al, +1)
        bd, _ = b_effort(1.0, al, mu_, -al, -1)
        P("  [%s] alpha=%s deg (%s rad), mu_s=%s, phi=%s deg" % (tag, F(al / DEG), F(al), F(mu_), F(math.atan(mu_) / DEG)))
        P("    horizontal start up F_hu/W=%s (route B %s); horizontal limit down F_hd/W=%s (route B %s)"
          % (F(r["hu"]), F(bu), F(r["hd"]), F(bd)))
        P("    along the line theta=-alpha: F_u/W=%s (%s), F_d/W=%s (%s); least F_min/W=%s (%s)"
          % (F(r["up"][0]), r["up"][2], F(r["down"][0]), r["down"][2], F(r["least"][0]), r["least"][3]))
        P("    no push: %s" % r["state"])
    r = a_per_weight(lam, 0.15, -lam)
    P("    F02 preset, times W d_m/2 = 108 N.m: raise %s N.m; limit down (signed) %s N.m"
      % (F(108.0 * r["hu"]), F(108.0 * r["hd"])))
    W = 40.0 * G
    up, dn = a_horizontal(W, 20 * DEG, 0.30)
    r = a_per_weight(20 * DEG, 0.30, -20 * DEG)
    P("    preset crate, W times the ratios minus section 1: %s N, %s N"
      % (F(W * r["hu"] - up), F(W * r["hd"] - dn)))
    for tag, al, mu_ in (("level, mu_s 0.15", 0.0, 0.15), ("at the friction angle atan 0.15", math.atan(0.15), 0.15),
                         ("30 deg, mu_s 0.15", 30 * DEG, 0.15), ("60 deg, mu_s 1.5", 60 * DEG, 1.5)):
        r = a_per_weight(al, mu_, -al)
        P("  [%s] no push: %s; F_hu/W%s; F_hd/W=%s"
          % (tag, r["state"], ("=" + F(r["hu"])) if r["hu"] is not None else " singular", F(r["hd"])))

    # -----------------------------------------------------------------------------------------
    head("10. INTERMEDIATE AND SLIP VALUES READ IN draft/content.md (SSOT 3.2 to 3.5)")
    W, a20, ph = 40.0 * G, 20 * DEG, math.atan(0.30)
    P("    P001: alpha+phi_s=%s deg; sin(alpha+phi_s)=%s; cos(phi_s)=%s; net force down the slope W sin - mu_k N=%s N"
      % (F((a20 + ph) / DEG), F(math.sin(a20 + ph)), F(math.cos(ph)), F(W * math.sin(a20) - 0.25 * W * math.cos(a20))))
    P("    A003 friction at its limit mu_s N_u: " + "; ".join(
        "%d deg %s N" % (i, F(0.30 * a_up(W, a20, 0.30, i * DEG)[1])) for i in (0, 10, 16, 17, 18, 25, 30, 40, 50)))
    w2, a12, ph2 = 60.0 * G, 12 * DEG, math.atan(0.25)
    fu2 = a_up(w2, a12, 0.25, 25 * DEG)[0]
    fm2 = a_least(w2, a12, 0.25)[0]
    P("    P002: F_u sin 25 deg=%s N; alpha+phi=%s deg; tan(alpha+phi)=%s; rope minus least %s N; horizontal minus least %s N"
      % (F(fu2 * math.sin(25 * DEG)), F((a12 + ph2) / DEG), F(math.tan(a12 + ph2)), F(fu2 - fm2),
         F(a_horizontal(w2, a12, 0.25)[0] - fm2)))
    w4, a35, ph4 = 25.0 * G, 35 * DEG, math.atan(0.40)
    P("    P004: alpha+phi=%s deg, alpha-phi=%s deg; tan(alpha+phi)=%s, tan(alpha-phi)=%s; slips W(tan alpha + mu)=%s N, W(tan alpha - mu)=%s N"
      % (F((a35 + ph4) / DEG), F((a35 - ph4) / DEG), F(math.tan(a35 + ph4)), F(math.tan(a35 - ph4)),
         F(w4 * (math.tan(a35) + 0.40)), F(w4 * (math.tan(a35) - 0.40))))
    w5, a10 = 15.0 * G, 10 * DEG
    n5 = w5 * math.cos(a10)
    P("    P005: W sin + 20=%s N; net force with 90 N=%s N; slips a with mu_s N=%s, with no friction=%s, with friction added=%s m/s2"
      % (F(w5 * math.sin(a10) + 20.0), F(90.0 - w5 * math.sin(a10) - 0.30 * n5), F((90.0 - w5 * math.sin(a10) - 0.35 * n5) / 15.0),
         F((90.0 - w5 * math.sin(a10)) / 15.0), F((90.0 - w5 * math.sin(a10) + 0.30 * n5) / 15.0)))
    w6, ph6 = 35.0 * G, math.atan(0.15)
    P("    P006: W sin=%s N; F_u sin 30 deg=%s N; alpha+phi=%s deg; 30 deg - phi=%s deg; slip with N = W cos alpha: %s N"
      % (F(w6 * math.sin(a10)), F(a_up(w6, a10, 0.15, 30 * DEG)[0] * math.sin(30 * DEG)), F((a10 + ph6) / DEG),
         F(30.0 - ph6 / DEG), F((w6 * math.sin(a10) + 0.15 * w6 * math.cos(a10)) / math.cos(30 * DEG))))
    P("    P007: 0.62 read as an angle in radians=%s deg; mu_s W=%s N" % (F(0.62 / DEG), F(0.62 * 2.5 * G)))
    P("    P102: W sin(alpha)=%s N" % F(12.0 * G * math.sin(8 * DEG)))
    P("    P103: W=%s N; mu_s W cos(alpha)=%s N" % (F(50.0 * G), F(0.20 * 50.0 * G * math.cos(30 * DEG))))
    ph3 = math.atan(0.30)
    P("    P104: alpha+phi=%s deg, alpha-phi=%s deg" % (F((25 * DEG + ph3) / DEG), F((25 * DEG - ph3) / DEG)))
    ph7 = math.atan(0.36)
    P("    P105: W=%s N; alpha+phi_s=%s deg; sin(alpha+phi_s)=%s" % (F(45.0 * G), F((15 * DEG + ph7) / DEG), F(math.sin(15 * DEG + ph7))))

    # -----------------------------------------------------------------------------------------
    # Added by the audit repair of 24 December 2026. Sections 1 to 10 are unchanged.
    head("11. VALUES ADDED BY THE AUDIT REPAIR OF 24 DECEMBER 2026 (draft/content.md, SSOT 3 and 5.1)")
    W, a20, ph = 40.0 * G, 20 * DEG, math.atan(0.30)
    P("    C1: preset 20 deg, rope 240 N at 30 deg: N=%s N" % F(W * math.cos(a20) - 240.0 * math.sin(30 * DEG)))
    state_case("figure 2: 20 deg, rope 100 N at 25 deg", 40.0, 20.0, 0.30, 0.25, 100.0, 25.0)
    state_case("figure 5 badge: 20 deg, pull straight off 400 N", 40.0, 20.0, 0.30, 0.25, 400.0, 90.0)
    P("    A003 guess: rope at 15 deg needs %s N (along the ramp %s N); equal to along the ramp again at 2 phi_s=%s deg"
      % (F(a_up(W, a20, 0.30, 15 * DEG)[0]), F(a_up(W, a20, 0.30, 0.0)[0]), F(2.0 * ph / DEG)))
    w7, a15, ph7 = 45.0 * G, 15 * DEG, math.atan(0.36)
    P("    P105 rope at 35 deg: theta - phi_s=%s deg; slip with N = W cos alpha: %s N"
      % (F(35.0 - ph7 / DEG), F((w7 * math.sin(a15) + 0.36 * w7 * math.cos(a15)) / math.cos(35 * DEG))))
    state_case("P101 (b) level floor, push 98.1 N", 20.0, 0.0, 0.50, 0.45, 98.1, 0.0)
    w2 = 60.0 * G
    ph2r = round(math.atan(0.25) / DEG, 1) * DEG
    P("    P002 push down the ramp with phi rounded to 0.1 deg: %s N"
      % F(-w2 * math.sin(12 * DEG - ph2r) / math.cos(ph2r)))
    # -----------------------------------------------------------------------------------------
    # Added for the lesson screens (runtime wave 2). Sections 1 to 11 are unchanged.
    head("12. VALUES THE LESSON SCREENS SHOW THAT NO FIXTURE ENTRY HOLDS (runtime wave 2)")
    for key, value, unit in lesson_values():
        P("    %s = %s %s" % (key, F(value), unit))
    P("end of output")
