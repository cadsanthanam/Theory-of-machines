#!/usr/bin/env python3
"""D11 Governors: topic-local independent reference numbers.

Standard library only. Shares no code with the application, with the chapter
reference script (chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py)
or with any other topic's script. It only reads the chapter script's committed
output, to check that the values the topic SSOT cites from it print the same
digits here.

Run from this folder:  py -3.11 -B d11_reference.py > d11_reference_output.txt

Governor frame (D11 SSOT 2.2, chapter plan YC5): the spindle is vertical,
r is a ball's distance from the spindle axis, z is up. Porter and Watt: the
upper arms are pinned on the axis at the origin; a ball sits at (r, -h).
Porter: equal lower arms join the ball to the sleeve on the axis at z = -2h.
Hartnell: each bell crank turns about a fulcrum at radius rf; the ball arm
(length a) is vertical and the sleeve arm (length b) horizontal when the
balls are at r = rf; psi is the crank's turn, r = rf + a sin(psi), and the
sleeve end rises by b sin(psi). The spring pushes the sleeve down with S.
Friction F at the sleeve acts against the way the sleeve moves or is about
to move (F01's rule FR1): +F on a rising sleeve, -F on a falling one.

Routes, one quantity at a time:
  A  closed forms of the SSOT (2.6);
  B  force or moment balance of each body with explicit 2D vectors;
  V  virtual work in the linkage's own coordinate (arm angle theta, crank
     turn psi), with complex-step derivatives of the positions;
  S  bisection on an equilibrium residual (inverse queries: radius at a
     speed), against the closed-form inverse.
"""

import cmath
import math
import os

G0 = 9.80665
RPM = math.pi / 30.0
LINES = []


def P(s=""):
    LINES.append(s)
    print(s)


def f(x):
    return f"{x:.15g}"


def g6(x):
    """Six significant figures, the chapter output's own print form."""
    return f"{x:.6g}"


def bar(title):
    P("=" * 100)
    P(title)


WORST = {}


def agree(name, a, b, scale):
    d = abs(a - b) / abs(scale)
    WORST[name] = max(WORST.get(name, 0.0), d)
    if d > 1e-9:
        raise SystemExit(f"DISAGREE {name}: {a!r} {b!r}")


def cstep(fun, x, h=1e-30):
    """Complex-step derivative: exact to rounding for analytic fun."""
    return (fun(complex(x, h))).imag / h


def bisect(fun, lo, hi, n=200):
    flo = fun(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        fm = fun(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


# ----------------------------------------------------------------------------
# Watt and Porter (equal arms L, both pivots on the axis)
# ----------------------------------------------------------------------------

def porter_A(m, ms, L, r, F=0.0, g=G0):
    """Route A. Returns omega^2 (rad^2/s^2); F signed (+ rising, - falling)."""
    h = math.sqrt(L * L - r * r)
    return (m * g + ms * g + F) / (m * h)


def watt_A(L, r, g=G0):
    h = math.sqrt(L * L - r * r)
    return g / h


def porter_B(m, ms, L, r, F=0.0, g=G0):
    """Route B. Sleeve: 2 T2 h/L = ms g + F. Ball (rotating frame):
    x: m w2 r - T1 r/L - T2 r/L = 0;  z: -m g + T1 h/L - T2 h/L = 0.
    Unknowns T1 and w2, solved by Cramer's rule."""
    h = math.sqrt(L * L - r * r)
    T2 = (ms * g + F) * L / (2.0 * h)
    # rows: [coef T1, coef w2] = rhs
    a11, a12, b1 = -r / L, m * r, T2 * r / L
    a21, a22, b2 = h / L, 0.0, m * g + T2 * h / L
    det = a11 * a22 - a12 * a21
    T1 = (b1 * a22 - a12 * b2) / det
    w2 = (a11 * b2 - b1 * a21) / det
    return w2, T1, T2


def porter_V(m, ms, L, r, F=0.0, g=G0):
    """Route V. Coordinate theta (upper arm from the downward vertical).
    2 m w2 r r' - 2 m g zb' - (ms g + F) zs' = 0, zb = -L cos, zs = -2 L cos."""
    th = math.asin(r / L)
    rr = lambda t: L * cmath.sin(t)
    zb = lambda t: -L * cmath.cos(t)
    zs = lambda t: -2.0 * L * cmath.cos(t)
    d_r, d_zb, d_zs = cstep(rr, th), cstep(zb, th), cstep(zs, th)
    return (2.0 * m * g * d_zb + (ms * g + F) * d_zs) / (2.0 * m * r * d_r)


def watt_B(m, L, r, g=G0):
    h = math.sqrt(L * L - r * r)
    T1 = m * g * L / h            # z balance of the ball, one arm only
    return T1 / (m * L)           # x balance: m w2 r = T1 r / L


def watt_S(L, w, g=G0):
    """Route S: the ball radius at speed w by bisection on the ball's balance."""
    res = lambda r: w * w * r - g * r / math.sqrt(L * L - r * r)
    return bisect(res, 1e-12, L * (1 - 1e-15))


def porter_r_at(m, ms, L, w, F=0.0, g=G0):
    """Closed-form inverse: the radius at which the threshold speed equals w.
    None when the height needed is not less than L (no radius: below travel)."""
    h = ((m + ms) * g + F) / (m * w * w)
    if h >= L:
        return None
    return math.sqrt(L * L - h * h)


def porter_r_at_S(m, ms, L, w, F=0.0, g=G0):
    res = lambda r: porter_A(m, ms, L, r, F, g) - w * w
    return bisect(res, 1e-12, L * (1 - 1e-15))


# ----------------------------------------------------------------------------
# Hartnell (ball weight neglected)
# ----------------------------------------------------------------------------

def spring_S(k, a, b, r1, S1, r):
    return S1 + k * (b / a) * (r - r1)


def hart_A(m, ms, a, b, k, r1, S1, r, F=0.0, g=G0):
    S = spring_S(k, a, b, r1, S1, r)
    return (ms * g + S + F) * b / (2.0 * a * m * r)


def hart_B(m, ms, a, b, rf, k, r1, S1, r, F=0.0, g=G0, ball_weight=0.0):
    """Route B. Moments about the fulcrum Q, 2D cross products (r right, z up).
    Ball at Q + a(sin psi, cos psi); roller at Q + b(-cos psi, sin psi).
    Force on ball: (m w2 r, -ball_weight m g); force on roller: (0, -P),
    P = (ms g + S + F)/2 (each crank carries half the sleeve load).
    Returns w2 solving the moment balance (linear in w2)."""
    psi = math.asin((r - rf) / a)
    S = spring_S(k, a, b, r1, S1, r)
    Pr = 0.5 * (ms * g + S + F)
    ball = (a * math.sin(psi), a * math.cos(psi))
    roll = (-b * math.cos(psi), b * math.sin(psi))
    cross = lambda u, v: u[0] * v[1] - u[1] * v[0]
    # moment = w2 * cross(ball, (m r, 0)) + cross(ball, (0, -bw m g)) + cross(roll, (0, -Pr)) = 0
    c_w = cross(ball, (m * r, 0.0))
    c_0 = cross(ball, (0.0, -ball_weight * m * g)) + cross(roll, (0.0, -Pr))
    return -c_0 / c_w


def hart_V(m, ms, a, b, rf, k, r1, S1, r, F=0.0, g=G0):
    """Route V. Coordinate psi. 2 m w2 r r' = (ms g + S(psi) + F) y',
    with r = rf + a sin psi, y = b sin psi and S growing with the lift."""
    psi = math.asin((r - rf) / a)
    psi1 = math.asin((r1 - rf) / a)
    rr = lambda p: rf + a * cmath.sin(p)
    yy = lambda p: b * cmath.sin(p)
    S = S1 + k * (b * math.sin(psi) - b * math.sin(psi1))
    return (ms * g + S + F) * cstep(yy, psi) / (2.0 * m * r * cstep(rr, psi))


def hart_iso(ms, a, b, k, r1, g=G0):
    return k * (b / a) * r1 - ms * g


def hart_r_at(m, ms, a, b, k, r1, S1, w, F=0.0, g=G0):
    """Closed-form inverse: m w2 r 2a/b = C + F + k (b/a) r with
    C = ms g + S1 - k (b/a) r1. None when the denominator is zero."""
    C = ms * g + S1 - k * (b / a) * r1
    den = 2.0 * a * m * w * w / b - k * b / a
    if den == 0.0:
        return None
    return (C + F) / den


def hart_design(m, ms, a, b, p1, p2, g=G0):
    """Route A: S_i = 2 a m w_i^2 r_i / b - ms g; k from the two forces."""
    (r1, n1), (r2, n2) = p1, p2
    S1 = 2 * a * m * (n1 * RPM) ** 2 * r1 / b - ms * g
    S2 = 2 * a * m * (n2 * RPM) ** 2 * r2 / b - ms * g
    k = (S2 - S1) / ((b / a) * (r2 - r1))
    return S1, S2, k


def hart_design_B(m, ms, a, b, p1, p2, g=G0):
    """Route B: Cramer on the two balance equations in (S1, k):
    S1 + k (b/a)(r_i - r1) = 2 a m w_i^2 r_i / b - ms g."""
    (r1, n1), (r2, n2) = p1, p2
    y1 = 2 * a * m * (n1 * RPM) ** 2 * r1 / b - ms * g
    y2 = 2 * a * m * (n2 * RPM) ** 2 * r2 / b - ms * g
    a11, a12 = 1.0, 0.0
    a21, a22 = 1.0, (b / a) * (r2 - r1)
    det = a11 * a22 - a12 * a21
    S1 = (y1 * a22 - a12 * y2) / det
    k = (a11 * y2 - y1 * a21) / det
    return S1, k


def stability_from_slope(fun_w, r):
    s = cstep(fun_w, r)
    return s, ("stable" if s > 1e-9 else ("unstable" if s < -1e-9 else "isochronous"))


# ----------------------------------------------------------------------------
# The sleeve response (quasi-static rule of SSOT 2.6, model d11-sleeve-response)
# ----------------------------------------------------------------------------

def respond(up_w, dn_w, up_r, dn_r, up_rising, dn_rising, r_lo, r_hi, r_now, w):
    """up_w(r), dn_w(r): threshold speeds to rise and to fall at radius r
    (dn_w may return None: the sleeve never falls). up_r(w), dn_r(w): their
    closed-form inverses (None if no radius). up_rising / dn_rising: whether
    each threshold rises with r (stable sense). Returns (new r, state)."""
    wu = up_w(r_now)
    wd = dn_w(r_now)
    if w > wu:
        if up_rising:
            r = up_r(w)
            if r is None or r >= r_hi:
                return r_hi, "at-upper-stop"
            return r, "rose"
        return r_hi, "at-upper-stop"
    if wd is not None and w < wd:
        if dn_rising:
            r = dn_r(w)
            if r is None or r <= r_lo:
                return r_lo, "at-lower-stop"
            return r, "fell"
        return r_lo, "at-lower-stop"
    if wu == wd:
        return r_now, ("in-balance" if up_rising else "unstable-balance")
    return r_now, "held-by-friction"


def porter_pack(m, ms, L, F):
    up_w = lambda r: math.sqrt(porter_A(m, ms, L, r, F))
    def dn_w(r):
        num = (m + ms) * G0 - F
        return None if num <= 0 else math.sqrt(porter_A(m, ms, L, r, -F))
    up_r = lambda w: porter_r_at(m, ms, L, w, F)
    dn_r = lambda w: porter_r_at(m, ms, L, w, -F)
    return up_w, dn_w, up_r, dn_r, True, True


def hart_pack(m, ms, a, b, k, r1, S1, F):
    C = ms * G0 + S1 - k * (b / a) * r1
    up_w = lambda r: math.sqrt(hart_A(m, ms, a, b, k, r1, S1, r, F))
    def dn_w(r):
        v = hart_A(m, ms, a, b, k, r1, S1, r, -F)
        return None if v <= 0 else math.sqrt(v)
    up_r = lambda w: hart_r_at(m, ms, a, b, k, r1, S1, w, F)
    dn_r = lambda w: hart_r_at(m, ms, a, b, k, r1, S1, w, -F)
    return up_w, dn_w, up_r, dn_r, (C + F) < 0, (C - F) < 0


# ----------------------------------------------------------------------------

def porter_row(label, m, ms, L, r, F=0.0, check_watt=True):
    h = math.sqrt(L * L - r * r)
    wA = porter_A(m, ms, L, r, F)
    wB, T1, T2 = porter_B(m, ms, L, r, F)
    wV = porter_V(m, ms, L, r, F)
    agree("Porter speed squared, A against B (force balance)", wA, wB, wA)
    agree("Porter speed squared, A against V (virtual work)", wA, wV, wA)
    w = math.sqrt(wA)
    P(f"  {label}: r {f(r)} m; h {f(h)} m; speed {f(w)} rad/s = {f(w / RPM)} rev/min")
    P(f"      upper arm tension {f(T1)} N, lower arm {f(T2)} N; controlling force m w^2 r {f(m * wA * r)} N")
    if check_watt:
        wa = watt_A(L, r)
        agree("Watt speed squared, A against B", wa, watt_B(m, L, r), wa)
        rs = watt_S(L, math.sqrt(wa))
        agree("Watt radius at its speed, bisection", r, rs, L)
        P(f"      Watt with the same arms: {f(math.sqrt(wa))} rad/s = {f(math.sqrt(wa) / RPM)} rev/min;"
          f" Porter/Watt {f(w / math.sqrt(wa))}")
    return h, w


def porter_band(label, m, ms, L, r, F):
    h = math.sqrt(L * L - r * r)
    w0 = math.sqrt(porter_A(m, ms, L, r))
    wu2 = porter_A(m, ms, L, r, F)
    agree("Porter speed squared with friction, A against B", wu2, porter_B(m, ms, L, r, F)[0], wu2)
    agree("Porter speed squared with friction, A against V", wu2, porter_V(m, ms, L, r, F), wu2)
    wu = math.sqrt(wu2)
    num = (m + ms) * G0 - F
    P(f"  {label}: r {f(r)} m, h {f(h)} m, friction {f(F)} N")
    P(f"      no friction {f(w0)} rad/s = {f(w0 / RPM)} rev/min")
    P(f"      starts to rise at {f(wu)} rad/s = {f(wu / RPM)} rev/min")
    if num <= 0:
        P("      starts to fall: never (the friction can hold the sleeve up even at rest)")
        return w0, wu, None
    wd2 = porter_A(m, ms, L, r, -F)
    agree("Porter speed squared with friction, A against B", wd2, porter_B(m, ms, L, r, -F)[0], wd2)
    agree("Porter speed squared with friction, A against V", wd2, porter_V(m, ms, L, r, -F), wd2)
    wd = math.sqrt(wd2)
    P(f"      starts to fall at {f(wd)} rad/s = {f(wd / RPM)} rev/min")
    P(f"      dead band {f(wu - wd)} rad/s = {f((wu - wd) / RPM)} rev/min; band / mean {f((wu - wd) / (0.5 * (wu + wd)))}")
    P(f"      above no-friction speed {f((wu - w0) / RPM)} rev/min; below it {f((w0 - wd) / RPM)} rev/min;"
      f" w_u^2 - w0^2 {f(wu2 - w0 * w0)}, w0^2 - w_d^2 {f(w0 * w0 - wd2)}")
    agree("friction band symmetric in w^2", wu2 - w0 * w0, w0 * w0 - wd2, wu2)
    return w0, wu, wd


def hart_row(m, ms, a, b, rf, k, r1, S1, r, F=0.0):
    wA = hart_A(m, ms, a, b, k, r1, S1, r, F)
    wB = hart_B(m, ms, a, b, rf, k, r1, S1, r, F)
    wV = hart_V(m, ms, a, b, rf, k, r1, S1, r, F)
    agree("Hartnell speed squared, A against B (moments about the fulcrum)", wA, wB, wA)
    agree("Hartnell speed squared, A against V (virtual work)", wA, wV, wA)
    return wA


def main():
    P("D11 Governors: topic-local reference (D11 SSOT revision 0.2)")
    P(f"g = {f(G0)} m/s^2 unless a case states 9.81; 1 rev/min = pi/30 rad/s = {f(RPM)} rad/s")

    # ------------------------------------------------------------------ 1
    bar("1. PORTER PRESET (Experiment A001, A002): balls 1.5 kg, sleeve 12 kg, arms 0.250 m, travel r 0.150 to 0.200 m")
    m, ms, L = 1.5, 12.0, 0.250
    rows = []
    for r in (0.150, 0.175, 0.200):
        rows.append(porter_row(f"r = {r * 1000:.0f} mm", m, ms, L, r))
    (h1, w1), (hm, wm), (h2, w2) = rows
    lift = 2 * (h1 - h2)
    N1, N2 = w1 / RPM, w2 / RPM
    P(f"  sleeve lift over the travel {f(lift)} m; range {f(N2 - N1)} rev/min; mean {f(0.5 * (N1 + N2))} rev/min;"
      f" sensitiveness range/mean {f((N2 - N1) / (0.5 * (N1 + N2)))}")
    P(f"  Porter/Watt ratio sqrt((m + ms)/m) = {f(math.sqrt((m + ms) / m))}")
    sl = [stability_from_slope(lambda rr: cmath.sqrt((m * G0 + ms * G0) / (m * cmath.sqrt(L * L - rr * rr))), r)
          for r in (0.150, 0.175, 0.200)]
    P(f"  slope d(w)/dr rad/s per m at 150, 175, 200 mm: {', '.join(f(s.real if isinstance(s, complex) else s) for s, _ in sl)};"
      f" class {sl[0][1]}")
    P("  A001 load change (illustrative throttle: full open with the sleeve at the bottom, shut at the top)")
    for u in (1.0, 0.5, 0.0):
        y = (1 - u) * lift
        h = h1 - y / 2
        r = math.sqrt(L * L - h * h)
        w = math.sqrt(porter_A(m, ms, L, r))
        agree("Porter speed squared, A against V (virtual work)", w * w, porter_V(m, ms, L, r), w * w)
        P(f"    load {u * 100:.0f} %: lift {f(y)} m; r {f(r)} m; speed {f(w)} rad/s = {f(w / RPM)} rev/min")

    # ------------------------------------------------------------------ 2
    bar("2. SLEEVE FRICTION ON THE PRESET (A002): 20 N at the sleeve")
    porter_band("chapter plan case, r = 150 mm (bottom stop)", m, ms, L, 0.150, 20.0)
    porter_band("A002 start, r = 175 mm (mid-travel)", m, ms, L, 0.175, 20.0)
    porter_band("r = 200 mm (top stop)", m, ms, L, 0.200, 20.0)
    P("  A002 path: friction 20 N, start r = 0.175 m, speeds in rev/min set one after another")
    pk = porter_pack(m, ms, L, 20.0)
    r_now = 0.175
    for n in (212, 227, 228, 240, 249, 220, 197, 196, 190, 184, 212):
        r_new, st = respond(*pk, 0.150, 0.200, r_now, n * RPM)
        if st in ("rose", "fell"):
            if st == "rose":
                rs = porter_r_at_S(m, ms, L, n * RPM, 20.0)
            else:
                rs = porter_r_at_S(m, ms, L, n * RPM, -20.0)
            agree("sleeve response radius, closed inverse against bisection", r_new, rs, L)
        wu, wd = pk[0](r_new), pk[1](r_new)
        P(f"    {n} rev/min from r {f(r_now)}: {st}, r {f(r_new)} m (lift {f(2 * (h1 - math.sqrt(L * L - r_new * r_new)))} m);"
          f" now rises above {f(wu / RPM)}, falls below {f(wd / RPM)} rev/min")
        r_now = r_new
    P("  A002 with friction off at 212 rev/min from r = 0.175 m:")
    pk0 = porter_pack(m, ms, L, 0.0)
    r0n, st0 = respond(*pk0, 0.150, 0.200, 0.175, 212 * RPM)
    agree("sleeve response radius, closed inverse against bisection", r0n, porter_r_at_S(m, ms, L, 212 * RPM), L)
    P(f"    {st0}, r {f(r0n)} m")
    P("  friction larger than the weights: F = 140 N > (m + ms) g")
    porter_band("r = 175 mm, F = 140 N", m, ms, L, 0.175, 140.0)
    P(f"    (m + ms) g = {f((m + ms) * G0)} N")

    # ------------------------------------------------------------------ 3
    bar("3. HARTNELL PRESET (A003): balls 2.0 kg, ball arm 0.120 m, sleeve arm 0.080 m, fulcrum radius 0.120 m,"
        " travel r 0.100 to 0.140 m, sleeve 5 kg, spring 20 000 N/m, preload S1 at r = 0.100 m")
    hm_, hms, ha, hb, hrf, hr1, hr2, hk = 2.0, 5.0, 0.120, 0.080, 0.120, 0.100, 0.140, 20000.0
    Siso = hart_iso(hms, ha, hb, hk, hr1)
    P(f"  isochronous preload S1* = k (b/a) r1 - ms g = {f(Siso)} N")
    P(f"  sleeve lift over the travel (b/a)(r2 - r1) = {f((hb / ha) * (hr2 - hr1))} m;"
      f" spring force rises by {f(hk * (hb / ha) * (hr2 - hr1))} N")
    for S1, word in ((1000.0, "stable"), (Siso, "isochronous"), (1500.0, "unstable")):
        out = []
        for r in (hr1, 0.120, hr2):
            w2 = hart_row(hm_, hms, ha, hb, hrf, hk, hr1, S1, r)
            out.append(math.sqrt(w2))
        fw = lambda rr: cmath.sqrt((hms * G0 + S1 + hk * (hb / ha) * (rr - hr1)) * hb / (2 * ha * hm_ * rr))
        s, cls = stability_from_slope(fw, 0.120)
        C = hms * G0 + S1 - hk * (hb / ha) * hr1
        cls2 = "stable" if S1 < Siso - 1e-9 else ("unstable" if S1 > Siso + 1e-9 else "isochronous")
        if cls != cls2 and word != "isochronous":
            raise SystemExit("classification disagrees")
        Ns = [x / RPM for x in out]
        P(f"  preload {f(S1)} N: speeds at 100, 120, 140 mm {', '.join(f(x) for x in Ns)} rev/min")
        P(f"      rad/s {', '.join(f(x) for x in out)}; C = ms g + S1 - k(b/a) r1 = {f(C)} N; slope at 120 mm {f(s)} rad/s per m;"
          f" by slope {cls}, by preload {cls2}")
        S_top = spring_S(hk, ha, hb, hr1, S1, hr2)
        P(f"      spring force at 140 mm {f(S_top)} N; controlling force m w^2 r at 100, 140 mm"
          f" {f(hm_ * out[0] ** 2 * hr1)}, {f(hm_ * out[2] ** 2 * hr2)} N;"
          f" range {f(Ns[2] - Ns[0])} rev/min; range/mean {f((Ns[2] - Ns[0]) / (0.5 * (Ns[0] + Ns[2])))}")
    P("  idealisation check: ball weight included, balls above the fulcrum (preload 1000 N)")
    for r in (hr1, 0.120, hr2):
        w2n = hart_A(hm_, hms, ha, hb, hk, hr1, 1000.0, r)
        w2w = hart_B(hm_, hms, ha, hb, hrf, hk, hr1, 1000.0, r, ball_weight=1.0)
        psi = math.asin((r - hrf) / ha)
        agree("ball weight term g tan(psi)/r", w2n - w2w, G0 * math.tan(psi) / r, w2n)
        P(f"    r {f(r)} m: psi {f(math.degrees(psi))} deg; speed without ball weight {f(math.sqrt(w2n) / RPM)},"
          f" with {f(math.sqrt(w2w) / RPM)} rev/min; change {f(100 * (math.sqrt(w2w) / math.sqrt(w2n) - 1))} %")
    P("  isochronous setting: speed at every radius")
    wiso = math.sqrt(hart_A(hm_, hms, ha, hb, hk, hr1, Siso, 0.12))
    P(f"    {f(wiso)} rad/s = {f(wiso / RPM)} rev/min; closed form sqrt(k b^2 /(2 a^2 m)) = "
      f"{f(math.sqrt(hk * hb * hb / (2 * ha * ha * hm_)))} rad/s")
    agree("isochronous speed, two forms", wiso, math.sqrt(hk * hb * hb / (2 * ha * ha * hm_)), wiso)

    # ------------------------------------------------------------------ 4
    bar("4. STATES OF THE SPRING SETTINGS (d11-sleeve-response, preset Hartnell, no friction)")
    for S1, label in ((Siso, "isochronous"), (1500.0, "unstable"), (1000.0, "stable")):
        pk = hart_pack(hm_, hms, ha, hb, hk, hr1, S1, 0.0)
        we = pk[0](0.120)
        for dn, tag in ((0.0, "at its balance speed"), (1.0, "1 rev/min above"), (-1.0, "1 rev/min below")):
            w = we + dn * RPM
            rn, st = respond(*pk, hr1, hr2, 0.120, w)
            if S1 == Siso and dn == 0.0:
                st = "neutral-balance (any radius balances at this speed)"
            if st in ("rose", "fell"):
                C = hms * G0 + S1 - hk * (hb / ha) * hr1
                res = lambda rr: hart_A(hm_, hms, ha, hb, hk, hr1, S1, rr) - w * w
                rs = bisect(res, hr1 * 0.5, hr2 * 1.5)
                agree("sleeve response radius, closed inverse against bisection", rn, rs, hr2)
            P(f"  {label}, from r 0.120 m, {tag} ({f(w / RPM)} rev/min): {st}, r {f(rn)} m")
    pk = hart_pack(hm_, hms, ha, hb, hk, hr1, 1000.0, 0.0)
    for n in (380.0, 405.0, 430.0):
        rn, st = respond(*pk, hr1, hr2, 0.120, n * RPM)
        P(f"  stable 1000 N, {n:.0f} rev/min from r 0.120 m: {st}, r {f(rn)} m")
    P("  friction can change the class near the isochronous setting: preload S1* with 10 N of sleeve friction")
    C = hms * G0 + Siso - hk * (hb / ha) * hr1
    P(f"    C {f(C)} N; rising threshold C + F = {f(C + 10)} (falls with r); falling threshold C - F = {f(C - 10)} (rises with r)")

    # ------------------------------------------------------------------ 5
    bar("5. D11-P001 (plan W1): Porter, balls 2.5 kg, sleeve 20 kg, arms 0.300 m, travel r 0.180 to 0.220 m")
    m1, ms1, L1 = 2.5, 20.0, 0.300
    (ha1, wa1) = porter_row("r = 180 mm", m1, ms1, L1, 0.180)
    (ha2, wa2) = porter_row("r = 220 mm", m1, ms1, L1, 0.220)
    Na, Nb = wa1 / RPM, wa2 / RPM
    P(f"  lift {f(2 * (ha1 - ha2))} m; range {f(Nb - Na)} rev/min; mean {f(0.5 * (Na + Nb))};"
      f" sensitiveness {f((Nb - Na) / (0.5 * (Na + Nb)))}")
    P(f"  slip: Watt formula (sleeve left out) at 180 mm {f(math.sqrt(G0 / ha1) / RPM)} rev/min;"
      f" range over the lower speed {f((Nb - Na) / Na)}")

    bar("6. D11-P002 (plan W2): the P001 governor with 30 N of sleeve friction")
    porter_band("r = 180 mm", m1, ms1, L1, 0.180, 30.0)
    w0, wu, wd = porter_band("r = 220 mm", m1, ms1, L1, 0.220, 30.0)

    bar("7. D11-P003 (worked, new): Hartnell design, balls 2.5 kg, ball arm 0.150 m, sleeve arm 0.100 m, sleeve 6 kg;"
        " 280 rev/min at r 0.120 m and 300 rev/min at r 0.150 m; fulcrum radius 0.135 m")
    dm, dms, da, db, drf = 2.5, 6.0, 0.150, 0.100, 0.135
    p1, p2 = (0.120, 280.0), (0.150, 300.0)
    S1, S2, k = hart_design(dm, dms, da, db, p1, p2)
    S1b, kb = hart_design_B(dm, dms, da, db, p1, p2)
    agree("Hartnell design spring force, A against B (Cramer)", S1, S1b, S2)
    agree("Hartnell design stiffness, A against B (Cramer)", k, kb, k)
    for rr, nn in (p1, p2):
        w2 = hart_row(dm, dms, da, db, drf, k, p1[0], S1, rr)
        agree("Hartnell design speeds recovered", math.sqrt(w2), nn * RPM, nn * RPM)
    w_mid = math.sqrt(hart_row(dm, dms, da, db, drf, k, p1[0], S1, 0.135))
    Si = hart_iso(dms, da, db, k, p1[0])
    P(f"  ball-arm load at 120 mm: m w^2 r {f(dm * (280 * RPM) ** 2 * 0.12)} N; at 150 mm {f(dm * (300 * RPM) ** 2 * 0.15)} N")
    P(f"  spring forces {f(S1)} N and {f(S2)} N; lift {f((db / da) * 0.030)} m; stiffness {f(k)} N/m")
    P(f"  speed at r 0.135 m {f(w_mid / RPM)} rev/min; isochronous preload for this spring {f(Si)} N; class "
      f"{'stable' if S1 < Si else 'unstable'}")
    P(f"  slip: sleeve weight left out: forces {f(S1 + dms * G0)} and {f(S2 + dms * G0)} N (stiffness unchanged);"
      f" lift taken as r2 - r1: stiffness {f((S2 - S1) / 0.030)} N/m")

    bar("8. D11-P004 (plan P1): Watt governor at 75 and 80 rev/min, arms 0.300 m")
    hs = []
    for n in (75.0, 80.0):
        w = n * RPM
        h = G0 / (w * w)
        rS = watt_S(0.300, w)
        agree("Watt radius at its speed, bisection", math.sqrt(0.09 - h * h), rS, 0.3)
        hs.append(h)
        P(f"  {n:.0f} rev/min: h {f(h)} m; ball radius {f(rS)} m")
    P(f"  the balls rise by {f(hs[0] - hs[1])} m (the height falls); slip with 9.81: h {f(9.81 / (75 * RPM) ** 2)} m;"
      f" slip using rev/min as rad/s: h {f(G0 / 75.0 ** 2)} m")

    bar("9. D11-P005 (practice, new): Porter, balls 4 kg, sleeve 30 kg, arms 0.350 m, r 0.200 m, sleeve friction 40 N")
    porter_row("no friction", 4.0, 30.0, 0.350, 0.200, check_watt=False)
    porter_band("r = 200 mm", 4.0, 30.0, 0.350, 0.200, 40.0)
    wq0 = math.sqrt(porter_A(4.0, 30.0, 0.35, 0.2))
    wqu = math.sqrt(porter_A(4.0, 30.0, 0.35, 0.2, 40.0))
    P(f"  band / mean from the closed ratio sqrt(1 + F/((m + ms) g)) - sqrt(1 - F/((m + ms) g)) over their half-sum: "
      f"{f((math.sqrt(1 + 40 / (34 * G0)) - math.sqrt(1 - 40 / (34 * G0))) / (0.5 * (math.sqrt(1 + 40 / (34 * G0)) + math.sqrt(1 - 40 / (34 * G0)))))}")
    P(f"  slip: band taken as twice the rise above the no-friction speed: {f(2 * (wqu - wq0) / RPM)} rev/min;"
      f" slip: the friction force left out of the fall (only the rise found): band {f((wqu - wq0) / RPM)} rev/min")

    bar("10. D11-P006 (plan P2): Hartnell design, balls 1.8 kg, ball arm 0.100 m, sleeve arm 0.060 m, sleeve 4 kg;"
        " 300 rev/min at 0.090 m and 315 rev/min at 0.120 m; fulcrum radius 0.105 m")
    S1, S2, k = hart_design(1.8, 4.0, 0.1, 0.06, (0.090, 300.0), (0.120, 315.0))
    S1b, kb = hart_design_B(1.8, 4.0, 0.1, 0.06, (0.090, 300.0), (0.120, 315.0))
    agree("Hartnell design spring force, A against B (Cramer)", S1, S1b, S2)
    agree("Hartnell design stiffness, A against B (Cramer)", k, kb, k)
    for rr, nn in ((0.090, 300.0), (0.120, 315.0)):
        w2 = hart_row(1.8, 4.0, 0.1, 0.06, 0.105, k, 0.090, S1, rr)
        agree("Hartnell design speeds recovered", math.sqrt(w2), nn * RPM, nn * RPM)
    Si = hart_iso(4.0, 0.1, 0.06, k, 0.090)
    P(f"  spring forces {f(S1)} N and {f(S2)} N; stiffness {f(k)} N/m; lift {f(0.6 * 0.030)} m;"
      f" isochronous preload {f(Si)} N; class {'stable' if S1 < Si else 'unstable'}")
    P(f"  slip: b/a inverted (a/b) in the force: {f(2 * 0.06 * 1.8 * (300 * RPM) ** 2 * 0.09 / 0.1 - 4 * G0)} N")

    # ------------------------------------------------------------------ 11
    bar("11. ASSESSMENT ANSWERS")
    # P101 Watt
    w2 = watt_A(0.200, 0.120)
    agree("Watt speed squared, A against B", w2, watt_B(1.0, 0.2, 0.12), w2)
    P(f"  P101 Watt arms 0.200 m, r 0.120 m: h {f(math.sqrt(0.04 - 0.0144))} m; {f(math.sqrt(w2))} rad/s ="
      f" {f(math.sqrt(w2) / RPM)} rev/min; slip h = L: {f(math.sqrt(G0 / 0.2) / RPM)}; slip h = r: {f(math.sqrt(G0 / 0.12) / RPM)}")
    # P102 Porter range
    ra = porter_row("P102 r = 150 mm", 3.0, 25.0, 0.250, 0.150, check_watt=False)
    rb = porter_row("P102 r = 180 mm", 3.0, 25.0, 0.250, 0.180, check_watt=False)
    Na, Nb = ra[1] / RPM, rb[1] / RPM
    P(f"  P102 range {f(Nb - Na)} rev/min; mean {f(0.5 * (Na + Nb))}; sensitiveness {f((Nb - Na) / (0.5 * (Na + Nb)))};"
      f" slip over the lower speed {f((Nb - Na) / Na)}; slip Watt speeds {f(math.sqrt(G0 / ra[0]) / RPM)}, {f(math.sqrt(G0 / rb[0]) / RPM)}")
    # P103 Porter friction
    porter_band("P103 Porter balls 2 kg, sleeve 18 kg, arms 0.300 m", 2.0, 18.0, 0.300, 0.200, 25.0)
    # P104 Hartnell with friction
    m4, ms4, a4, b4, rf4, r4, S4, F4 = 1.5, 3.0, 0.100, 0.070, 0.100, 0.100, 600.0, 15.0
    wu2 = hart_row(m4, ms4, a4, b4, rf4, 0.0, r4, S4, r4, F4)
    wd2 = hart_row(m4, ms4, a4, b4, rf4, 0.0, r4, S4, r4, -F4)
    w02 = hart_row(m4, ms4, a4, b4, rf4, 0.0, r4, S4, r4)
    agree("friction band symmetric in w^2", wu2 - w02, w02 - wd2, wu2)
    P(f"  P104 Hartnell balls 1.5 kg, a 0.100, b 0.070 m, sleeve 3 kg, spring force 600 N at r 0.100 m, friction 15 N:")
    P(f"      no friction {f(math.sqrt(w02) / RPM)}; rises at {f(math.sqrt(wu2) / RPM)}; falls at {f(math.sqrt(wd2) / RPM)} rev/min;"
      f" band {f((math.sqrt(wu2) - math.sqrt(wd2)) / RPM)} rev/min")
    P(f"      slip a/b inverted: rises at {f(math.sqrt((ms4 * G0 + S4 + F4) * a4 / (2 * b4 * m4 * r4)) / RPM)} rev/min;"
      f" slip sleeve load not halved: {f(math.sqrt((ms4 * G0 + S4 + F4) * b4 / (a4 * m4 * r4)) / RPM)} rev/min")
    # P105 Hartnell design
    S1, S2, k = hart_design(2.0, 8.0, 0.120, 0.090, (0.100, 360.0), (0.130, 380.0))
    S1b, kb = hart_design_B(2.0, 8.0, 0.120, 0.090, (0.100, 360.0), (0.130, 380.0))
    agree("Hartnell design spring force, A against B (Cramer)", S1, S1b, S2)
    agree("Hartnell design stiffness, A against B (Cramer)", k, kb, k)
    for rr, nn in ((0.100, 360.0), (0.130, 380.0)):
        w2 = hart_row(2.0, 8.0, 0.120, 0.090, 0.115, k, 0.100, S1, rr)
        agree("Hartnell design speeds recovered", math.sqrt(w2), nn * RPM, nn * RPM)
    P(f"  P105 Hartnell design balls 2 kg, a 0.120, b 0.090 m, sleeve 8 kg, 360 rev/min at 0.100 m, 380 at 0.130 m:")
    P(f"      forces {f(S1)} and {f(S2)} N; stiffness {f(k)} N/m; lift {f(0.75 * 0.03)} m;"
      f" slip lift r2 - r1: {f((S2 - S1) / 0.03)} N/m; slip sleeve weight left out: {f(S1 + 8 * G0)}, {f(S2 + 8 * G0)} N")
    # P106 classification
    Si = hart_iso(4.0, 0.100, 0.080, 15000.0, 0.090)
    P(f"  P106 Hartnell balls 1.6 kg, a 0.100, b 0.080 m, sleeve 4 kg, spring 15 000 N/m, lowest r 0.090 m:"
      f" isochronous preload {f(Si)} N")
    for S1 in (900.0, Si, 1200.0):
        outs = [math.sqrt(hart_row(1.6, 4.0, 0.1, 0.08, 0.10, 15000.0, 0.090, S1, rr)) / RPM for rr in (0.090, 0.110)]
        cls = "stable" if outs[1] > outs[0] + 1e-9 else ("unstable" if outs[1] < outs[0] - 1e-9 else "isochronous")
        P(f"      preload {f(S1)} N: {f(outs[0])} rev/min at 0.090 m, {f(outs[1])} at 0.110 m: {cls}")

    # ------------------------------------------------------------------ 12
    bar("12. INFEASIBLE AND INVALID GEOMETRY (closed checks)")
    P(f"  Porter preset with travel to r = 0.250 m: h = {f(math.sqrt(max(0.0, L * L - 0.25 ** 2)))} m: infeasible (r not less than L)")
    P(f"  Hartnell preset with travel to r = 0.250 m: (r - rf)/a = {f((0.25 - hrf) / ha)} > 1: infeasible (the crank cannot reach)")
    S1, S2, k = hart_design(1.8, 4.0, 0.1, 0.06, (0.090, 300.0), (0.120, 250.0))
    P(f"  design 300 rev/min at 0.090 m, 250 at 0.120 m: forces {f(S1)}, {f(S2)} N; stiffness {f(k)} N/m: infeasible (not positive)")
    S1, S2, k = hart_design(1.8, 4.0, 0.1, 0.06, (0.090, 300.0), (0.120, 260.0))
    Si = hart_iso(4.0, 0.1, 0.06, k, 0.090)
    P(f"  design 300 rev/min at 0.090 m, 260 at 0.120 m: forces {f(S1)}, {f(S2)} N; stiffness {f(k)} N/m;"
      f" isochronous preload {f(Si)} N: {'stable' if S1 < Si else 'unstable'} (a valid design that cannot hold a speed)")
    S1, S2, k = hart_design(1.8, 4.0, 0.1, 0.06, (0.090, 300.0), (0.120, 300.0))
    Si = hart_iso(4.0, 0.1, 0.06, k, 0.090)
    P(f"  design 300 rev/min at both radii: forces {f(S1)}, {f(S2)} N; stiffness {f(k)} N/m;"
      f" S1 - S1* = {f(S1 - Si)} N: isochronous")

    # ------------------------------------------------------------------ 13
    bar("13. SAMPLING: straight segments between exact points on the speed-against-radius curve")
    curves = (
        ("Porter preset", lambda r: math.sqrt(porter_A(1.5, 12.0, 0.25, r)), 0.150, 0.200),
        ("Watt, arms 0.250 m", lambda r: math.sqrt(watt_A(0.25, r)), 0.150, 0.200),
        ("Hartnell 1000 N", lambda r: math.sqrt(hart_A(2.0, 5.0, 0.12, 0.08, 20000.0, 0.1, 1000.0, r)), 0.100, 0.140),
        ("Hartnell 1500 N", lambda r: math.sqrt(hart_A(2.0, 5.0, 0.12, 0.08, 20000.0, 0.1, 1500.0, r)), 0.100, 0.140),
    )
    for name, fw, lo, hi in curves:
        errs = []
        for n in (25, 50, 100):
            worst = 0.0
            for i in range(n):
                x0 = lo + (hi - lo) * i / n
                x1 = lo + (hi - lo) * (i + 1) / n
                for j in range(1, 20):
                    x = x0 + (x1 - x0) * j / 20
                    lin = fw(x0) + (fw(x1) - fw(x0)) * j / 20
                    worst = max(worst, abs(lin - fw(x)))
            errs.append(worst / RPM)
        P(f"  {name}: largest gap between chord and curve, rev/min, at 25, 50, 100 intervals: {', '.join(f(e) for e in errs)};"
          f" grid step at 50 intervals {f((hi - lo) / 50)} m")

    # ------------------------------------------------------------------ 14
    bar("14. STARTER HAND-CHECK (D11-F0): Watt, h = 0.25 m, g = 9.81 as the starter's given")
    w = math.sqrt(9.81 / 0.25)
    rS = watt_S(0.5, w, g=9.81)
    agree("Watt radius at its speed, bisection", math.sqrt(0.25 - 0.0625), rS, 0.5)
    P(f"  g 9.81: {f(w)} rad/s = {f(w / RPM)} rev/min; rounded {w:.5f} rad/s, {w / RPM:.3f} rev/min;"
      f" starter 6.26418 rad/s, 59.819 rev/min: {'CORRECT' if (f'{w:.5f}', f'{w / RPM:.3f}') == ('6.26418', '59.819') else 'DIFFERS'}")
    w0 = math.sqrt(G0 / 0.25)
    P(f"  g 9.80665: {f(w0)} rad/s = {f(w0 / RPM)} rev/min (rounded {w0:.6f} rad/s, {w0 / RPM:.4f} rev/min)")
    P(f"  route S check with arms 0.5 m: radius {f(rS)} m against sqrt(0.5^2 - 0.25^2) = {f(math.sqrt(0.1875))} m")

    # ------------------------------------------------------------------ 15
    bar("15. CHAPTER VALUES CITED BY THE SSOT, at the chapter output's printed digits (ch06_d07_d12_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    chap = os.path.join(here, "..", "..", "..", "chapters", "CH06-dynamics", "reference",
                        "ch06_d07_d12_reference_output.txt")
    with open(chap, encoding="utf-8") as fh:
        ch = fh.read().split("\n")
    pw = lambda mm, mss, LL, r, F=0.0: math.sqrt(porter_A(mm, mss, LL, r, F)) / RPM
    hp = lambda LL, r: math.sqrt(LL * LL - r * r) * 1000
    hartN = lambda S1, r: math.sqrt(hart_A(2.0, 5.0, 0.12, 0.08, 20000.0, 0.1, S1, r)) / RPM
    Siso = hart_iso(5.0, 0.12, 0.08, 20000.0, 0.1)
    N150, N200 = pw(1.5, 12, 0.25, 0.15), pw(1.5, 12, 0.25, 0.2)
    u150, d150 = pw(1.5, 12, 0.25, 0.15, 20), pw(1.5, 12, 0.25, 0.15, -20)
    wu1 = math.sqrt(porter_A(2.5, 20, 0.3, 0.18, 30))
    wd1 = math.sqrt(porter_A(2.5, 20, 0.3, 0.18, -30))
    hl = lambda h1_, h2_: 2 * (h1_ - h2_) * 1000
    d6S1, d6S2, d6k = hart_design(1.8, 4.0, 0.1, 0.06, (0.090, 300.0), (0.120, 315.0))
    w9 = math.sqrt(9.81 / 0.25)
    w9b = math.sqrt(G0 / 0.25)
    cites = [
        (357, g6(hp(0.25, 0.15))), (357, g6(N150)), (357, g6(math.sqrt(watt_A(0.25, 0.15)) / RPM)),
        (358, g6(hp(0.25, 0.175))), (358, g6(pw(1.5, 12, 0.25, 0.175))), (358, g6(math.sqrt(watt_A(0.25, 0.175)) / RPM)),
        (359, g6(hp(0.25, 0.2))), (359, g6(N200)), (359, g6(math.sqrt(watt_A(0.25, 0.2)) / RPM)),
        (360, g6(hl(hp(0.25, 0.15) / 1000, hp(0.25, 0.2) / 1000))),
        (361, g6(N200 - N150)), (361, g6((N200 - N150) / (0.5 * (N150 + N200)))),
        (362, g6(math.sqrt(13.5 / 1.5))),
        (366, g6(pw(1.5, 12, 0.25, math.sqrt(0.0625 - (0.2 - 0.025) ** 2)))),
        (370, g6(u150)), (370, g6(d150)),
        (371, g6(u150 - d150)), (371, g6((u150 - d150) / (0.5 * (u150 + d150)))),
        (375, g6(Siso)),
        (376, ", ".join(g6(hartN(1000.0, r)) for r in (0.1, 0.12, 0.14))),
        (377, ", ".join(g6(hartN(Siso, r)) for r in (0.1, 0.12, 0.14))),
        (378, ", ".join(g6(hartN(1500.0, r)) for r in (0.1, 0.12, 0.14))),
        (379, g6((0.08 / 0.12) * 0.04 * 1000)),
        (382, g6(hp(0.3, 0.18))), (382, g6(math.sqrt(porter_A(2.5, 20, 0.3, 0.18)))), (382, g6(pw(2.5, 20, 0.3, 0.18))),
        (383, g6(hp(0.3, 0.22))), (383, g6(math.sqrt(porter_A(2.5, 20, 0.3, 0.22)))), (383, g6(pw(2.5, 20, 0.3, 0.22))),
        (384, g6(hl(hp(0.3, 0.18) / 1000, hp(0.3, 0.22) / 1000))), (384, g6(pw(2.5, 20, 0.3, 0.22) - pw(2.5, 20, 0.3, 0.18))),
        (387, g6(wu1 / RPM)), (387, g6(wd1 / RPM)),
        (388, g6((wu1 - wd1) / RPM)), (388, g6((wu1 - wd1) / (0.5 * (wu1 + wd1)))),
        (391, g6(G0 / (75 * RPM) ** 2 * 1000)), (392, g6(G0 / (80 * RPM) ** 2 * 1000)),
        (393, g6((G0 / (75 * RPM) ** 2 - G0 / (80 * RPM) ** 2) * 1000)),
        (397, g6(d6S1)), (398, g6(d6S2)), (399, g6(d6k)), (399, g6(0.6 * 30)),
        (479, f"{w9:.9f}"), (479, f"{w9 / RPM:.6f}"),
        (481, f"{w9b:.6f}"), (481, f"{w9b / RPM:.4f}"),
    ]
    ok = 0
    for ln, s in cites:
        hit = s in ch[ln - 1]
        ok += hit
        P(f"  ch:L{ln} {'agrees' if hit else 'DIFFERS'}: {s}")
    P(f"  {ok} of {len(cites)} cited chapter values agree")
    if ok != len(cites):
        raise SystemExit("a cited chapter value differs")

    # ------------------------------------------------------------------ 16
    bar("16. LARGEST RELATIVE DISAGREEMENT BETWEEN ROUTES, per quantity")
    for name in sorted(WORST):
        P(f"  {name:<72} {WORST[name]:.3g}")

    # ------------------------------------------------------------------ 17
    bar("17. FURTHER VALUES CITED BY THE SSOT (appended so earlier line numbers stay; route A, spot-checked by B and V)")
    out = [math.sqrt(hart_row(2.0, 5.0, 0.12, 0.08, 0.12, 20000.0, 0.1, 1284.0, r)) / RPM for r in (0.1, 0.12, 0.14)]
    P(f"  A003 preload exactly 1284 N (not S1*): {', '.join(f(x) for x in out)} rev/min at 100, 120, 140 mm;"
      f" range {f(out[2] - out[0])} rev/min: stable")
    S1, S2, k = hart_design(1.8, 4.0, 0.1, 0.06, (0.090, 80.0), (0.120, 100.0))
    P(f"  design 80 rev/min at 0.090 m, 100 at 0.120 m (P006 linkage): forces {f(S1)}, {f(S2)} N:"
      f" infeasible (the spring would have to pull at 0.090 m)")
    P(f"  Porter/Watt ratio sqrt((m + ms)/m): P005 {f(math.sqrt(34 / 4))}; P102 {f(math.sqrt(28 / 3))}; P103 {f(math.sqrt(20 / 2))}")
    for F in (10.0,):
        up = [math.sqrt(hart_row(2.0, 5.0, 0.12, 0.08, 0.12, 20000.0, 0.1, Siso, r, F)) / RPM for r in (0.1, 0.14)]
        dn = [math.sqrt(hart_row(2.0, 5.0, 0.12, 0.08, 0.12, 20000.0, 0.1, Siso, r, -F)) / RPM for r in (0.1, 0.14)]
        P(f"  preload S1* with {f(F)} N friction: rises at {f(up[0])} (100 mm), {f(up[1])} (140 mm);"
          f" falls at {f(dn[0])} (100 mm), {f(dn[1])} (140 mm) rev/min")
    pk = porter_pack(1.5, 12.0, 0.25, 140.0)
    rn, st = respond(*pk, 0.150, 0.200, 0.175, 0.0)
    P(f"  Porter preset, F = 140 N, engine stopped (0 rad/s) from r 0.175 m: {st}, r {f(rn)} m")
    pk = porter_pack(1.5, 12.0, 0.25, 0.0)
    for n in (190.0, 240.0):
        rn, st = respond(*pk, 0.150, 0.200, 0.175, n * RPM)
        P(f"  Porter preset, no friction, {n:.0f} rev/min from r 0.175 m: {st}, r {f(rn)} m")
    P(f"  A003 isochronous speed {f(math.sqrt(20000.0 * 0.08 ** 2 / (2 * 0.12 ** 2 * 2.0)) / RPM)} rev/min;"
      f" P106 isochronous speed {f(math.sqrt(15000.0 * 0.08 ** 2 / (2 * 0.1 ** 2 * 1.6)) / RPM)} rev/min")


    # ------------------------------------------------------------------ 18
    bar("18. WATT HEIGHT AT HIGH SPEED (added for the D11-P004 interpretation)")
    h3, h32 = (1000.0 * G0 / (n * RPM) ** 2 for n in (300.0, 320.0))
    P(f"  Watt height at 300 rev/min {f(h3)} mm, at 320 rev/min {f(h32)} mm: change {f(h3 - h32)} mm")


if __name__ == "__main__":
    main()
