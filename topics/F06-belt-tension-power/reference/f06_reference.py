#!/usr/bin/env python3
"""F06 Belt tension and power: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH05-friction-drives/reference/ch05_reference.py) or any other topic's
script (F01 to F05, F07, F08). It is a separate implementation written for
topics/F06-belt-tension-power/SSOT.md.

It does three things:
  1. prints every F06 fixture value at full double precision (the chapter output prints three to
     five decimals, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the Experiment steps, the tension round
     the wrap, the pulley that slips first, the states of a tension pair and of a load at a given
     initial tension, the wrap a load needs, the new solved problems F06-P005 and F06-P006, the eight
     assessment items F06-P101 to F06-P108 with the values of their common slips, and the boundary
     and property cases;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format.
Section 10 of the output adds the intermediate steps and common-slip values of the lesson manuscript and the cases added
in SSOT revision 0.3 (the number of belts of P002, a limit given with an initial tension, the ratio entry for F07).
Section 11 adds the values of the audit repair of 24 December 2026.
Section 12 adds the values that the written lesson, its problems and the lab's text show (runtime wave 2); make_fixtures.py copies
them into the lesson block of draft/fixtures.json.

Tensions T1 (tight side) and T2 (slack side) are the tensions actually in the belt (plan rule FB3);
the gripping tension is T - Tc with Tc = m v^2.

Routes (no route shares a formula with another for the same quantity):
  A  closed forms: R = exp(mu_e theta) with mu_e = mu / sin(beta) for a V-belt of groove angle 2 beta;
     Tc = m v^2; P = (T1 - T2) v; at the tension limit P = (Tmax - Tc)(1 - 1/R) v; best speed
     sqrt(Tmax / 3m); no power at sqrt(Tmax / m); slip power for an initial tension
     2 (T0 - Tc)(R - 1)/(R + 1) v; least tensions for a power; wrap needed ln((T1 - Tc)/(T2 - Tc))/mu_e;
  B  belt elements: the wrap is cut into n short arcs; for each, the two end tensions, the normal
     force of the rim (for a V-belt the two flank forces, resolved), the inward force needed to keep
     the element's mass on its circle, and friction at its limit are balanced exactly; the march runs
     from the slack side (Richardson extrapolation in n); powers and slack sides from B by bisection;
     best speed by golden-section search on B's power, the no-power speed by bisection;
     two-by-two systems solved by Gaussian elimination;
  C  a fourth-order Runge-Kutta march of dT/dpsi = mu_e (T - m v^2) round the wrap, used for the ratio,
     the tension at an angle, and, by bisection, the slip power for an initial tension.
"""
import math
import os
import sys

PI = math.pi
DEG = PI / 180.0
OUT = []
AGREE = {}


def P(text=""):
    OUT.append(text)


def F(x):
    if isinstance(x, str):
        return x
    if x is None:
        return "none"
    return "%.15g" % x


def head(text):
    P("")
    P("=" * 4 + " " + text)


def agree(quantity, case, a, b):
    d = abs(a - b) / max(1.0, abs(a))
    if quantity not in AGREE or d > AGREE[quantity][0]:
        AGREE[quantity] = (d, case)


def mu_eff(mu, groove_deg=None):
    return mu if groove_deg is None else mu / math.sin(groove_deg / 2 * DEG)


# ---------------------------------------------------------------- route A: closed forms
def a_ratio(mu_e, theta):
    return math.exp(mu_e * theta)


def a_limit(mu_e, theta, m, v, Tmax):
    R = a_ratio(mu_e, theta)
    Tc = m * v * v
    T2 = Tc + (Tmax - Tc) / R
    return {"R": R, "Tc": Tc, "T2": T2, "pull": Tmax - T2, "P": (Tmax - T2) * v, "T0": (Tmax + T2) / 2}


def a_power_at(mu_e, theta, m, v, Tmax):
    return (Tmax - m * v * v) * (1 - 1 / a_ratio(mu_e, theta)) * v


def a_slip_power(mu_e, theta, m, v, T0):
    R = a_ratio(mu_e, theta)
    Tc = m * v * v
    pull = 2 * (T0 - Tc) * (R - 1) / (R + 1)
    return pull * v, T0 + pull / 2, T0 - pull / 2


def a_least(mu_e, theta, m, v, Pd):
    R = a_ratio(mu_e, theta)
    Tc = m * v * v
    pull = Pd / v
    T2 = Tc + pull / (R - 1)
    return T2, T2 + pull, T2 + pull / 2


def a_state(ratio, R):
    if abs(ratio - R) <= 1e-12 * R:
        return "on-the-point-of-slipping"
    return "holding" if ratio < R else "slipping"


# ---------------------------------------------------------------- route B: belt elements
def b_march(mu, theta, m, v, T2, groove_deg=None, n=4000, upto=None):
    """Exact balance of n arc elements from the slack side; returns the tension after angle 'upto' (or theta)."""
    d = theta / n
    s, c = math.sin(d / 2), math.cos(d / 2)
    sb = 1.0 if groove_deg is None else math.sin(groove_deg / 2 * DEG)
    T = T2
    steps = n if upto is None else int(round(upto / d))
    for _ in range(steps):
        # unknowns: T_next and the rim force. Radial (inward): (T + T_next) s - Nr = m v^2 2 s  (Nr: radial
        # resultant of the rim's push; flat Nr = N, V-belt Nr = 2 Nf sin(beta)); tangential:
        # (T_next - T) c = friction = mu N (flat) or 2 mu Nf = mu Nr / sin(beta) (V-belt).
        k = mu / sb
        Tn = (T * (c + k * s) - k * m * v * v * 2 * s) / (c - k * s)
        T = Tn
    return T


def b_ratio(mu, theta, groove_deg=None):
    r1 = b_march(mu, theta, 0.0, 0.0, 1.0, groove_deg, 2000)
    r2 = b_march(mu, theta, 0.0, 0.0, 1.0, groove_deg, 4000)
    return (4 * r2 - r1) / 3


def b_tight_from(mu, theta, m, v, T2, groove_deg=None):
    t1 = b_march(mu, theta, m, v, T2, groove_deg, 2000)
    t2 = b_march(mu, theta, m, v, T2, groove_deg, 4000)
    return (4 * t2 - t1) / 3


def bisect(f, lo, hi, n=200):
    flo = f(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        if mid == lo or mid == hi:
            break
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def b_slack_at_limit(mu, theta, m, v, Tmax, groove_deg=None):
    Tc = m * v * v
    # the slack side lies between Tc and Tmax whichever is larger (beyond the no-power speed Tmax < Tc)
    return bisect(lambda T2: b_tight_from(mu, theta, m, v, T2, groove_deg) - Tmax, min(Tc, Tmax), max(Tc, Tmax))


def b_power(mu, theta, m, v, Tmax, groove_deg=None):
    """Power with the tight side at the limit, from the element march; negative beyond the no-power speed."""
    return (Tmax - b_slack_at_limit(mu, theta, m, v, Tmax, groove_deg)) * v


def golden_max(f, a, b, n=200):
    g = (math.sqrt(5) - 1) / 2
    c, d = b - g * (b - a), a + g * (b - a)
    fc, fd = f(c), f(d)
    for _ in range(n):
        if abs(b - a) < 1e-10 * max(1.0, abs(b)):
            break
        if fc > fd:
            b, d, fd = d, c, fc
            c = b - g * (b - a)
            fc = f(c)
        else:
            a, c, fc = c, d, fd
            d = a + g * (b - a)
            fd = f(d)
    return 0.5 * (a + b)


def solve2(a11, a12, b1, a21, a22, b2):
    """Gaussian elimination with partial pivoting for two unknowns."""
    if abs(a21) > abs(a11):
        a11, a12, b1, a21, a22, b2 = a21, a22, b2, a11, a12, b1
    f = a21 / a11
    a22 -= f * a12
    b2 -= f * b1
    x2 = b2 / a22
    return (b1 - a12 * x2) / a11, x2


def b_slip_power(R, Tc, v, T0):
    # T1 + T2 = 2 T0;  T1 - R T2 = Tc (1 - R)
    T1, T2 = solve2(1.0, 1.0, 2 * T0, 1.0, -R, Tc * (1 - R))
    return (T1 - T2) * v, T1, T2


def b_least(R, Tc, v, Pd):
    # T1 - T2 = Pd / v;  T1 - R T2 = Tc (1 - R)
    T1, T2 = solve2(1.0, -1.0, Pd / v, 1.0, -R, Tc * (1 - R))
    return T2, T1


def b_wrap_needed(mu, m, v, T2, T1, groove_deg=None, d=1e-5):
    """March element by element from the slack side until the tension reaches T1; angle used."""
    s, c = math.sin(d / 2), math.cos(d / 2)
    sb = 1.0 if groove_deg is None else math.sin(groove_deg / 2 * DEG)
    k = mu / sb
    T, ang = T2, 0.0
    while True:
        Tn = (T * (c + k * s) - k * m * v * v * 2 * s) / (c - k * s)
        if Tn >= T1:
            return ang + d * (T1 - T) / (Tn - T)
        T, ang = Tn, ang + d


# ---------------------------------------------------------------- route C: Runge-Kutta march
def c_march(mu_e, psi, m, v, T2, n=2000):
    h = psi / n
    f = lambda T: mu_e * (T - m * v * v)
    T = T2
    for _ in range(n):
        k1 = f(T)
        k2 = f(T + h / 2 * k1)
        k3 = f(T + h / 2 * k2)
        k4 = f(T + h * k3)
        T += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
    return T


def c_slip_power(mu_e, theta, m, v, T0):
    """Raise the load until the march from the slack side just reaches the tight side over the wrap."""
    Tc = m * v * v

    def g(pull):
        T1, T2 = T0 + pull / 2, T0 - pull / 2
        return c_march(mu_e, theta, m, v, T2, 400) - T1

    pull = bisect(g, 0.0, 2 * (T0 - Tc))
    return pull * v


# ---------------------------------------------------------------- printers
def limit_case(tag, mu, theta, m, v, Tmax, groove=None):
    me = mu_eff(mu, groove)
    a = a_limit(me, theta, m, v, Tmax)
    Rb, Rc = b_ratio(mu, theta, groove), c_march(me, theta, 0.0, 0.0, 1.0)
    agree("ratio e^(mu theta): closed form (A) / belt elements (B)", tag, a["R"], Rb)
    agree("ratio e^(mu theta): closed form (A) / Runge-Kutta (C)", tag, a["R"], Rc)
    T2b = b_slack_at_limit(mu, theta, m, v, Tmax, groove)
    agree("slack side at the limit: A / elements + bisection (B)", tag, a["T2"], T2b)
    agree("power at the limit: A / B", tag, a["P"], (Tmax - T2b) * v)
    a0 = a_limit(me, theta, 0.0, v, Tmax)
    P("  [%s] %s; mu %s, effective %s; wrap %s rad = %s deg; m %s kg/m; v %s m/s; tension limit %s N"
      % (tag, "flat belt" if groove is None else "V-belt, groove angle %s deg" % F(groove), F(mu), F(me),
         F(theta), F(theta / DEG), F(m), F(v), F(Tmax)))
    P("    limiting ratio of the gripping tensions %s (elements %s, Runge-Kutta %s); centrifugal tension %s N"
      % (F(a["R"]), F(Rb), F(Rc), F(a["Tc"])))
    P("    tight side %s N, slack side %s N (elements %s); ratio of the total tensions %s; rim pull %s N; "
      "power %s W; initial tension %s N"
      % (F(Tmax), F(a["T2"]), F(T2b), F(Tmax / a["T2"]), F(a["pull"]), F(a["P"]), F(a["T0"])))
    P("    belt's mass ignored: slack side %s N, power %s W, %s %% too high"
      % (F(a0["T2"]), F(a0["P"]), F((a0["P"] / a["P"] - 1) * 100)))
    return a


def speed_case(tag, mu, theta, m, Tmax, groove=None, at=()):
    me = mu_eff(mu, groove)
    vb, v0 = math.sqrt(Tmax / (3 * m)), math.sqrt(Tmax / m)
    Pb = a_power_at(me, theta, m, vb, Tmax)
    vbB = golden_max(lambda v: b_power(mu, theta, m, v, Tmax, groove), 0.0, v0)
    v0B = bisect(lambda v: b_power(mu, theta, m, v, Tmax, groove), 0.5 * v0, 1.5 * v0)
    agree("best speed: sqrt(Tmax/3m) (A) / golden-section on B's power", tag, vb, vbB)
    agree("power at the best speed: A / B", tag, Pb, b_power(mu, theta, m, vbB, Tmax, groove))
    agree("no-power speed: sqrt(Tmax/m) (A) / bisection on B's power", tag, v0, v0B)
    P("  [%s] best speed %s m/s (search %s), centrifugal tension there %s N = Tmax/3; most power %s W; "
      "no power at %s m/s (bisection %s)" % (tag, F(vb), F(vbB), F(m * vb * vb), F(Pb), F(v0), F(v0B)))
    for v in at:
        P("    power at %s m/s: %s W" % (F(v), F(a_power_at(me, theta, m, v, Tmax))))
    return vb, Pb, v0


def slip_case(tag, mu, theta, m, v, T0, groove=None):
    me = mu_eff(mu, groove)
    Ps, T1, T2 = a_slip_power(me, theta, m, v, T0)
    PsB, T1B, T2B = b_slip_power(a_ratio(me, theta), m * v * v, v, T0)
    PsC = c_slip_power(me, theta, m, v, T0)
    agree("slip power for an initial tension: A / 2x2 solve (B)", tag, Ps, PsB)
    agree("slip power for an initial tension: A / Runge-Kutta + bisection (C)", tag, Ps, PsC)
    P("  [%s] initial tension %s N at %s m/s: slips when the power reaches %s W (2x2 %s, march %s); "
      "tight %s N, slack %s N" % (tag, F(T0), F(v), F(Ps), F(PsB), F(PsC), F(T1), F(T2)))
    return Ps


def load_case(tag, mu, theta, m, v, T0, Pd, groove=None, Tmax=None):
    me = mu_eff(mu, groove)
    R = a_ratio(me, theta)
    Tc = m * v * v
    pull = Pd / v
    T1, T2 = T0 + pull / 2, T0 - pull / 2
    if T0 <= Tc:
        P("  [%s] initial tension %s N, load %s W: slack side %s N not above Tc %s N: no grip"
          % (tag, F(T0), F(Pd), F(T2), F(Tc)))
        return None
    if T2 <= Tc:
        P("  [%s] initial tension %s N, load %s W: the slack side would be %s N, not above Tc %s N: slipping; "
          "tensions not reported" % (tag, F(T0), F(Pd), F(T2), F(Tc)))
        return "slipping"
    ratio = (T1 - Tc) / (T2 - Tc)
    st = a_state(ratio, R)
    need = math.log(ratio) / me if ratio >= 1 else 0.0
    line = "  [%s] initial tension %s N, load %s W: tight %s N, slack %s N; gripping ratio %s against the limit %s: %s" % (
        tag, F(T0), F(Pd), F(T1), F(T2), F(ratio), F(R), st)
    if st != "slipping" and pull > 0:
        nb = b_wrap_needed(mu, m, v, T2, T1, groove)
        agree("wrap the load needs: ln(ratio)/mu_e (A) / element march (B)", tag, need, nb)
        line += "; wrap needed %s rad = %s deg of %s deg (march %s rad)" % (F(need), F(need / DEG), F(theta / DEG), F(nb))
    if Tmax is not None:
        line += "; tight side %s the limit %s N" % ("within" if T1 <= Tmax else "above", F(Tmax))
    P(line)
    return st


def pair_case(tag, mu, theta, m, v, T1, T2, groove=None):
    me = mu_eff(mu, groove)
    R = a_ratio(me, theta)
    Tc = m * v * v
    ratio = (T1 - Tc) / (T2 - Tc)
    st = a_state(ratio, R)
    P("  [%s] T1 %s N, T2 %s N, Tc %s N: gripping ratio %s, total ratio %s, limit %s: %s; power %s W"
      % (tag, F(T1), F(T2), F(Tc), F(ratio), F(T1 / T2), F(R), st, F((T1 - T2) * v)))
    return st, ratio


def least_case(tag, mu, theta, m, v, Pd, groove=None, Tmax=None):
    me = mu_eff(mu, groove)
    T2, T1, T0 = a_least(me, theta, m, v, Pd)
    T2B, T1B = b_least(a_ratio(me, theta), m * v * v, v, Pd)
    agree("least tensions for a power: A / 2x2 solve (B)", tag, T1, T1B)
    line = "  [%s] to carry %s W at %s m/s: rim pull %s N; least slack side %s N, tight side %s N, initial tension %s N" % (
        tag, F(Pd), F(v), F(Pd / v), F(T2), F(T1), F(T0))
    if Tmax is not None:
        Pm = a_power_at(me, theta, m, v, Tmax)
        line += "; limit %s N: %s; one belt carries %s W; belts needed %s -> %d" % (
            F(Tmax), "within" if T1 <= Tmax else "over", F(Pm), F(Pd / Pm), math.ceil(Pd / Pm - 1e-12))
    P(line)
    return T2, T1, T0


def budget_case(tag, mu, theta, m, v, Pd, Tmax, groove=None):
    """The initial tensions at which a load holds without the tight side passing the limit."""
    me = mu_eff(mu, groove)
    T2, T1, lo = a_least(me, theta, m, v, Pd)
    hi = Tmax - Pd / v / 2
    # route B: bisection on the state of the load at T0, and on the tight side at T0
    R = a_ratio(me, theta)
    loB = bisect(lambda T0: a_slip_power(me, theta, m, v, T0)[0] - Pd, m * v * v, 10 * Tmax + Pd / v)
    agree("least initial tension for a load: A / bisection on the slip power (B)", tag, lo, loB)
    P("  [%s] load %s W at %s m/s, limit %s N: holds for initial tensions from %s N (bisection %s) to %s N: %s"
      % (tag, F(Pd), F(v), F(Tmax), F(lo), F(loB), F(hi), "feasible" if lo <= hi * (1 + 1e-12) else "no initial tension works"))
    return lo, hi


def lesson_section(pre, vbelt):
    """Section 10: values the lesson and the revision 0.3 fixtures need that sections 1 to 9 do not print."""
    TH, V = 2.89093699125366, 9.42477796076938
    mu, m, Tmax = 0.30, 0.35, 900.0
    Tc = m * V * V
    R = a_ratio(mu, TH)
    tens = lambda psi: Tc + (pre["T2"] - Tc) * math.exp(mu * psi)
    head("10. LESSON STEPS, COMMON SLIPS AND REVISION 0.3 CASES")
    P("  one short piece of the preset belt, 1 deg of wrap centred at 90 deg (balance of route B):")
    Ta, Tb = tens(89.5 * DEG), tens(90.5 * DEG)
    dN = (Ta + Tb - 2 * m * V * V) * math.sin(0.5 * DEG)
    P("    slack-end tension %s N, tight-end tension %s N; difference %s N; rim push %s N; friction limit mu x push %s N"
      % (F(Ta), F(Tb), F(Tb - Ta), F(dN), F(mu * dN)))
    P("    gripping tension at 90 deg %s N; times the angle in radians %s = %s N"
      % (F(tens(90 * DEG) - Tc), F(DEG), F((tens(90 * DEG) - Tc) * DEG)))
    half = a_ratio(mu, TH / 2)
    P("  wrap and ratio: half the preset wrap %s deg allows %s; twice the preset wrap %s deg allows %s; 2 x %s = %s"
      % (F(TH / 2 / DEG), F(half), F(2 * TH / DEG), F(a_ratio(mu, 2 * TH)), F(R), F(2 * R)))
    P("  preset: ln(limit) = mu theta = %s; m v^2 = %s x %s^2 = %s N; speed squared %s"
      % (F(mu * TH), F(m), F(V), F(Tc), F(V * V)))
    P("  preset steps: Tmax - Tc = %s N; (Tmax - Tc)/R = %s N; 1 - 1/R = %s; gripping slack side %s N"
      % (F(Tmax - Tc), F((Tmax - Tc) / R), F(1 - 1 / R), F(pre["T2"] - Tc)))
    P("  P002: 3 x m = %s; Tmax/(3m) = %s; Tmax/m = %s; Tmax - Tc at the best speed %s N"
      % (F(3 * m), F(Tmax / (3 * m)), F(Tmax / m), F(Tmax - Tmax / 3)))
    P("    V-belt: sin(20 deg) = %s; mu_e theta = %s; (Tmax - Tc)/R = %s N; power over the flat belt's %s times"
      % (F(math.sin(20 * DEG)), F(vbelt["R"] and mu_eff(mu, 40.0) * TH), F((Tmax - Tc) / vbelt["R"]),
         F(vbelt["P"] / pre["P"])))
    P("    (c) belts for 20000 W: flat %s -> %d belts; V %s -> %d belts"
      % (F(20000 / pre["P"]), math.ceil(20000 / pre["P"]), F(20000 / vbelt["P"]), math.ceil(20000 / vbelt["P"])))
    lo3, _, t3 = a_least(mu_eff(mu, 40.0), TH, m, V, 3000.0)
    P("  V-belt carrying 3000 W at 9.42 m/s: least slack side %s N, least initial tension %s N" % (F(lo3), F(t3)))
    pull = 3000.0 / V
    P("  P005: rim pull %s N, half of it %s N; (R - 1)/(R + 1): R - 1 = %s, R + 1 = %s; ln(gripping ratio at 3000 W) = %s"
      % (F(pull), F(pull / 2), F(R - 1), F(R + 1), F(math.log((pre["T0"] + pull / 2 - Tc) / (pre["T0"] - pull / 2 - Tc)))))

    # F06-P003 and its slips
    R3, Tc3, pl = a_ratio(0.25, 160 * DEG), 0.5 * 15.0 ** 2, 7500.0 / 15.0
    nT2 = pl / (R3 - 1)
    P("  P003 slips: mu theta = %s; wrap left in degrees e^(0.25 x 160) = %s; Tc as m v = %s N; rim pull %s N"
      % (F(0.25 * 160 * DEG), F(math.exp(0.25 * 160)), F(0.5 * 15.0), F(pl)))
    P("    centrifugal tension left out: slack side %s N, tight side %s N, initial tension %s N; R - 1 = %s"
      % (F(nT2), F(nT2 + pl), F(nT2 + pl / 2), F(R3 - 1)))

    # F06-P004 and its slips
    th4, me4 = 150 * DEG, mu_eff(0.28, 38.0)
    R4, Tc4 = a_ratio(me4, th4), 0.4 * 400
    wr = 0.28 / math.sin(38 * DEG)
    P("  P004 slips: sin(19 deg) = %s; mu / sin(38 deg) = %s, its ratio %s; mu / cos(19 deg) = %s"
      % (F(math.sin(19 * DEG)), F(wr), F(a_ratio(wr, th4)), F(0.28 / math.cos(19 * DEG))))
    P("    flat-belt ratio with mu 0.28: %s, its power %s W; mu_e theta = %s; (Tmax - Tc)/R = %s N"
      % (F(a_ratio(0.28, th4)), F(a_power_at(0.28, th4, 0.4, 20.0, 1200.0)), F(me4 * th4), F((1200 - Tc4) / R4)))
    P("    belts rounded down %d; speed with Tc = Tmax/2 taken %s m/s; Tmax/(3m) = %s"
      % (int(40000.0 / a_power_at(me4, th4, 0.4, 20.0, 1200.0)), F(math.sqrt(1200 / (2 * 0.4))), F(1200 / 1.2)))

    # F06-P006 and its slips
    th6, R6 = 170 * DEG, a_ratio(0.35, 170 * DEG)
    pl6, Tc6 = 2500.0 / 12.0, 0.25 * 144.0
    P("  P006: rim pull %s N, half of it %s N; Tc %s N; R = %s; ln(gripping ratio) = %s"
      % (F(pl6), F(pl6 / 2), F(Tc6), F(R6),
         F(math.log((500 + pl6 / 2 - Tc6) / (500 - pl6 / 2 - Tc6)))))
    P("    slips: the whole rim pull added and taken: tight %s N, slack %s N; Tc left out of the slip power %s W"
      % (F(500 + pl6), F(500 - pl6), F(a_slip_power(0.35, th6, 0.0, 12.0, 500.0)[0])))
    vh = math.sqrt(800 / (2 * 0.25))
    P("    slips: best speed with Tc = Tmax/2 %s m/s, power there %s W; power at %s m/s with the mass left out %s W"
      % (F(vh), F(a_power_at(0.35, th6, 0.25, vh, 800.0)), F(math.sqrt(800 / 0.75)),
         F(a_power_at(0.35, th6, 0.0, math.sqrt(800 / 0.75), 800.0))))

    # assessment slips
    P("  P101 (a) gripping tensions %s N and %s N; (b) %s N and %s N; mu theta %s"
      % (F(580.0), F(280.0), F(630.0), F(270.0), F(0.3 * 160 * DEG)))
    R103 = a_ratio(0.25, 170 * DEG)
    P("  P103: (Tmax - Tc)/R = %s N; slip: the factor 1 - 1/R left out, power %s W"
      % (F((1000 - 90) / R103), F((1000 - 90) * 15.0)))
    P("  P105: gripping tensions %s N and %s N; slip: the whole rim pull added and taken: tight %s N, slack %s N, "
      "gripping ratio %s; slip power without the factor 2: %s W"
      % (F(570.0), F(270.0), F(750.0), F(150.0), F((750 - 30) / (150 - 30)),
         F(a_slip_power(0.3, 160 * DEG, 0.30, 10.0, 450.0)[0] / 2)))
    vh6 = math.sqrt(1200 / (2 * 0.5))
    vb6 = math.sqrt(1200 / 1.5)
    P("  P106: T_max/(3m) = %s; slips: power at %s m/s %s W; with the mass left out at %s m/s %s W"
      % (F(1200 / 1.5), F(vh6), F(a_power_at(0.3, 170 * DEG, 0.5, vh6, 1200.0)), F(vb6),
         F(a_power_at(0.3, 170 * DEG, 0.0, vb6, 1200.0))))
    me7 = mu_eff(0.25, 40.0)
    P("  P107: mu_e theta = %s; slips: flat over V-belt %s; effective coefficient over mu %s"
      % (F(me7 * 150 * DEG), F(a_ratio(0.25, 150 * DEG) / a_ratio(me7, 150 * DEG)), F(me7 / 0.25)))
    w8 = 0.30 / math.sin(36 * DEG)
    P("  P108: sin(18 deg) = %s; slips: mu / sin(36 deg) = %s, its power %s W; flat-belt power %s W"
      % (F(math.sin(18 * DEG)), F(w8), F(a_power_at(w8, 160 * DEG, 0.25, 18.0, 700.0)),
         F(a_power_at(0.30, 160 * DEG, 0.25, 18.0, 700.0))))
    nf = 0.3 / math.sin(20 * DEG)
    P("  one short piece in a 40 deg V groove: each flank pushes %s N for a rim push of %s N" %
      (F(dN / (2 * math.sin(20 * DEG))), F(dN)))

    # revision 0.3 cases
    P("  [a limit given with an initial tension] preset, limit 900 N, load 3000 W:")
    for T0 in (pre["T0"], 850.0):
        load_case("T0 %s with the limit" % F(T0), 0.30, TH, 0.35, V, T0, 3000.0, Tmax=900.0)
    load_case("slack side below Tc: preset, T0 400, load 10000 W", 0.30, TH, 0.35, V, 400.0, 10000.0)
    P("  [ratio entry, F07's cases] no centrifugal tension:")
    band = a_ratio(0.25, 225 * DEG)
    P("    band: mu 0.25, wrap %s rad (225 deg): ratio %s (elements %s); slack 600 N gives tight %s N"
      % (F(225 * DEG), F(band), F(b_ratio(0.25, 225 * DEG)), F(600 * band)))
    mur = math.log(400 / 35) / (3 * PI)
    rope = a_ratio(mur, 3 * PI)
    P("    rope: mu %s, 1.5 turns = %s rad: ratio %s (elements %s); slack 35 N gives tight %s N"
      % (F(mur), F(3 * PI), F(rope), F(b_ratio(mur, 3 * PI)), F(35 * rope)))
    ten = a_ratio(0.25, 20 * PI)
    P("    rope: mu 0.25, 10 turns = %s rad: ratio %s (elements %s, Runge-Kutta %s)"
      % (F(20 * PI), F(ten), F(b_ratio(0.25, 20 * PI)), F(c_march(0.25, 20 * PI, 0, 0, 1.0, 8000))))
    P("    band tension at psi %s rad from a slack side of 600 N: %s N" % (F(1.0), F(600 * a_ratio(0.25, 1.0))))


def audit_section(pre):
    """Section 11: values added by the audit repair of 24 December 2026 (tight side, pair and range teaching, P005
    working, P006 (d), P105 (c), re-tensioning behind the best speed, the forces on the short piece)."""
    TH, V = 2.89093699125366, 9.42477796076938
    mu, m, Tmax = 0.30, 0.35, 900.0
    Tc = m * V * V
    R = a_ratio(mu, TH)
    head("11. AUDIT REPAIR (24 December 2026): TEACHING EXAMPLES, NEW PARTS AND THEIR SLIPS")
    P("  a pair of tensions on the preset drive (the example of the lesson):")
    pair_case("teaching pair 900 and 500", mu, TH, m, V, 900.0, 500.0)
    pair_case("teaching pair 900 and 300", mu, TH, m, V, 900.0, 300.0)
    half3 = 3000.0 / V / 2
    lo3 = Tc + half3 * (R + 1) / (R - 1)
    agree("least tensions for a power: A / 2x2 solve (B)", "range expression, 3000 W", lo3,
          a_least(mu, TH, m, V, 3000.0)[2])
    P("  range of initial tension, preset at 3000 W: half the rim pull %s N; (R + 1)/(R - 1) = %s; least T0 = Tc + that "
      "half x (R + 1)/(R - 1) = %s N; most T0 = %s N" % (F(half3), F((R + 1) / (R - 1)), F(lo3), F(900.0 - half3)))
    print_R = a_ratio(mu, TH)
    pt = pre["T0"] + half3
    ps = pre["T0"] - half3
    P("  P005 working: gripping tensions %s N and %s N; least slack side %s N, tight side %s N; limiting ratio %s"
      % (F(pt - Tc), F(ps - Tc), F(a_least(mu, TH, m, V, 3000.0)[0]), F(a_least(mu, TH, m, V, 3000.0)[1]), F(print_R)))
    vb = math.sqrt(Tmax / (3 * m))
    at_vb = a_limit(mu, TH, m, vb, Tmax)
    P("  re-tensioning with the tight side held at 900 N: initial tension %s N at %s m/s and %s N at %s m/s"
      % (F(pre["T0"]), F(V), F(at_vb["T0"]), F(vb)))
    Ta = Tc + (pre["T2"] - Tc) * math.exp(mu * 89.5 * DEG)
    Tb = Tc + (pre["T2"] - Tc) * math.exp(mu * 90.5 * DEG)
    inward = (Ta + Tb) * math.sin(0.5 * DEG)
    along = (Tb - Ta) * math.cos(0.5 * DEG)
    push = (Ta + Tb - 2 * Tc) * math.sin(0.5 * DEG)
    P("  the two end pulls on the short piece added together: inwards %s N, towards the tight end %s N; the push is "
      "%s N; inwards less the push %s N = 2 m v^2 sin(half the angle) %s N" % (F(inward), F(along), F(push), F(inward - push),
                                                                     F(2 * Tc * math.sin(0.5 * DEG))))
    # F06-P006 (d): the slips of its two new fields
    R6 = a_ratio(0.35, 170 * DEG)
    pl6 = 2500.0 / 12.0
    T2n = pl6 / (R6 - 1)
    P("  P006 (d) slips: R - 1 = %s; least initial tension with Tc left out %s N; most with the whole rim pull taken "
      "from the limit %s N" % (F(R6 - 1), F(T2n + pl6 / 2), F(800.0 - pl6)))
    # F06-P105 (c)
    budget_case("P105 (c)", 0.30, 160 * DEG, 0.30, 10.0, 3000.0, 700.0)
    R5 = a_ratio(0.3, 160 * DEG)
    T2m = 300.0 / (R5 - 1)
    P("  P105 (c): R - 1 = %s; half the rim pull %s N; least slack side %s N, tight side %s N; slips: least with Tc "
      "left out %s N; most with the whole rim pull taken from the limit %s N"
      % (F(R5 - 1), F(150.0), F(30.0 + T2m), F(330.0 + T2m), F(T2m + 150.0), F(700.0 - 300.0)))
    P("  P103 working: (Tmax - Tc)/R = %s N with R = %s" % (F(910.0 / a_ratio(0.25, 170 * DEG)),
                                                           F(a_ratio(0.25, 170 * DEG))))


def lesson_values():
    """(key, value, unit) of the numbers that the written lesson, its problems and the lab's text show and that no fixture entry holds
    in the form shown. Worked from the equations of SSOT 2.4 with the route A closed forms of this script (the short piece with the
    end tensions of the same forms); nothing is read from the application. A key's first part says which block or problem shows it."""
    TH, V = 2.89093699125366, 9.42477796076938
    mu, m, Tmax = 0.30, 0.35, 900.0
    Tc = m * V * V
    lim = a_limit(mu, TH, m, V, Tmax)
    R, T2 = lim["R"], lim["T2"]
    out = []

    def v(key, value, unit):
        out.append((key, value, unit))

    tens = lambda psi: Tc + (T2 - Tc) * math.exp(mu * psi)
    half = 0.5 * DEG
    Ta, Tb = tens(90 * DEG - half), tens(90 * DEG + half)
    push = (Ta + Tb - 2 * Tc) * math.sin(half)
    inward = (Ta + Tb) * math.sin(half)
    v("c1.slackEndTension", Ta, "N")
    v("c1.tightEndTension", Tb, "N")
    v("c1.difference", Tb - Ta, "N")
    v("c1.rimPush", push, "N")
    v("c1.frictionLimit", mu * push, "N")
    v("c1.inwardPull", inward, "N")
    v("c1.alongPull", (Tb - Ta) * math.cos(half), "N")
    v("c1.remainder", inward - push, "N")
    v("c1.flankPush", push / (2 * math.sin(20 * DEG)), "N")

    v("c2.halfWrapRatio", a_ratio(mu, TH / 2), "1")
    v("c2.doubleWrapRatio", a_ratio(mu, 2 * TH), "1")
    v("c2.wholeRatio", Tmax / T2, "1")
    v("c2.pairHolds", (900 - Tc) / (500 - Tc), "1")
    v("c2.pairImpossible", (900 - Tc) / (300 - Tc), "1")
    v("c3.drivenRatio", a_ratio(mu, 3.39224831592592), "1")

    half3 = 3000.0 / V / 2
    v("c4.halfRimPull", half3, "N")
    v("c4.ratioLessOne", R - 1, "1")
    v("c4.ratioPlusOne", R + 1, "1")
    v("c4.grippingTight", Tmax - Tc, "N")
    v("c4.grippingSlack", T2 - Tc, "N")
    v("c4.massIgnoredSlack", Tmax / R, "N")

    vb = math.sqrt(Tmax / (3 * m))
    v("c5.initialAtBest", a_limit(mu, TH, m, vb, Tmax)["T0"], "N")
    v("c5.tensionAtBest", m * vb * vb, "N")
    v("c6.leastInitial", a_least(mu_eff(mu, 40.0), TH, m, V, 3000.0)[2], "N")

    for deg in (0, 30, 60, 90, 120, 150):
        g = tens(deg * DEG) - Tc
        v("a001.gripping.%d" % deg, g, "N")
        v("a001.times.%d" % deg, g / (T2 - Tc), "1")
    v("a001.gripping.end", tens(TH) - Tc, "N")
    v("a001.times.end", (tens(TH) - Tc) / (T2 - Tc), "1")

    vbelt = a_limit(mu_eff(mu, 40.0), TH, m, V, Tmax)
    v("p002.powerRatio", vbelt["P"] / lim["P"], "1")

    # F06-P003 and its slips
    R3, pull3 = a_ratio(0.25, 160 * DEG), 7500.0 / 15.0
    nT2 = pull3 / (R3 - 1)
    v("p003.rimPull", pull3, "N")
    v("p003.ratioLessOne", R3 - 1, "1")
    v("p003.degreesRatio", math.exp(0.25 * 160), "1")
    v("p003.degreesMantissa", math.exp(0.25 * 160) / 1e17, "1")
    v("p003.tensionAsMassTimesSpeed", 0.5 * 15.0, "N")
    v("p003.slackNoMass", nT2, "N")
    v("p003.tightNoMass", nT2 + pull3, "N")
    v("p003.initialNoMass", nT2 + pull3 / 2, "N")

    # F06-P004 and its slips
    th4 = 150 * DEG
    wr4 = 0.28 / math.sin(38 * DEG)
    v("p004.coefficientWholeGroove", wr4, "1")
    v("p004.ratioWholeGroove", a_ratio(wr4, th4), "1")
    v("p004.coefficientCosine", 0.28 / math.cos(19 * DEG), "1")
    v("p004.flatRatio", a_ratio(0.28, th4), "1")
    v("p004.flatPower", a_power_at(0.28, th4, 0.4, 20.0, 1200.0), "W")
    v("p004.slackNoMass", 1200.0 / a_ratio(mu_eff(0.28, 38.0), th4), "N")
    v("p004.speedHalfLimit", math.sqrt(1200 / (2 * 0.4)), "m/s")

    # F06-P005
    lo5, t15, _ = a_least(mu, TH, m, V, 3000.0)
    v("p005.rimPull", 3000.0 / V, "N")
    v("p005.leastSlack", lo5, "N")
    v("p005.leastTight", t15, "N")

    # F06-P006 and its slips
    th6, R6 = 170 * DEG, a_ratio(0.35, 170 * DEG)
    pull6, Tc6 = 2500.0 / 12.0, 0.25 * 144.0
    vh, vb6 = math.sqrt(800 / (2 * 0.25)), math.sqrt(800 / (3 * 0.25))
    v("p006.rimPull", pull6, "N")
    v("p006.halfRimPull", pull6 / 2, "N")
    v("p006.centrifugal", Tc6, "N")
    v("p006.ratioLessOne", R6 - 1, "1")
    v("p006.ratioPlusOne", R6 + 1, "1")
    v("p006.wholePullTight", 500 + pull6, "N")
    v("p006.wholePullSlack", 500 - pull6, "N")
    v("p006.slipPowerNoMass", a_slip_power(0.35, th6, 0.0, 12.0, 500.0)[0], "W")
    v("p006.speedHalfLimit", vh, "m/s")
    v("p006.powerHalfLimit", a_power_at(0.35, th6, 0.25, vh, 800.0), "W")
    v("p006.powerNoMass", a_power_at(0.35, th6, 0.0, vb6, 800.0), "W")
    v("p006.leastNoMass", pull6 / (R6 - 1) + pull6 / 2, "N")
    v("p006.mostWholePull", 800.0 - pull6, "N")

    # assessment
    v("p101.grippingTightA", 600.0 - 20.0, "N")
    v("p101.grippingSlackA", 300.0 - 20.0, "N")
    v("p101.grippingTightB", 650.0 - 20.0, "N")
    v("p101.grippingSlackB", 290.0 - 20.0, "N")
    v("p101.wholeRatioB", 650.0 / 290.0, "1")
    v("p102.degreesRatio", math.exp(0.25 * 158), "1")
    v("p102.degreesMantissa", math.exp(0.25 * 158) / 1e17, "1")
    v("p103.powerNoRatio", (1000 - 0.4 * 225) * 15.0, "W")
    v("p104.powerNoMass", a_power_at(0.3, 165 * DEG, 0.0, 12.0, 1500.0), "W")
    R5 = a_ratio(0.3, 160 * DEG)
    v("p105.halfRimPull", 3000.0 / 10.0 / 2, "N")
    v("p105.grippingTight", 450 + 150 - 30.0, "N")
    v("p105.grippingSlack", 450 - 150 - 30.0, "N")
    v("p105.ratioLessOne", R5 - 1, "1")
    v("p105.ratioPlusOne", R5 + 1, "1")
    v("p105.slipPowerNoMass", a_slip_power(0.3, 160 * DEG, 0.0, 10.0, 450.0)[0], "W")
    v("p105.slipPowerHalf", a_slip_power(0.3, 160 * DEG, 0.30, 10.0, 450.0)[0] / 2, "W")
    v("p105.limitingRatio", R5, "1")
    v("p105.leastNoMass", 300.0 / (R5 - 1) + 150.0, "N")
    v("p105.mostWholePull", 700.0 - 300.0, "N")
    v("p106.speedHalfLimit", math.sqrt(1200 / (2 * 0.5)), "m/s")
    v("p106.powerHalfLimit", a_power_at(0.3, 170 * DEG, 0.5, math.sqrt(1200 / (2 * 0.5)), 1200.0), "W")
    v("p106.powerNoMass", a_power_at(0.3, 170 * DEG, 0.0, math.sqrt(1200 / (3 * 0.5)), 1200.0), "W")
    me7 = mu_eff(0.25, 40.0)
    flat7, vee7 = a_ratio(0.25, 150 * DEG), a_ratio(me7, 150 * DEG)
    wr7, wc7 = 0.25 / math.sin(40 * DEG), 0.25 / math.cos(20 * DEG)
    v("p107.times", vee7 / flat7, "1")
    v("p107.coefficientWholeGroove", wr7, "1")
    v("p107.coefficientCosine", wc7, "1")
    v("p107.ratioWholeGroove", a_ratio(wr7, 150 * DEG), "1")
    v("p107.ratioCosine", a_ratio(wc7, 150 * DEG), "1")
    v("p107.timesInverted", flat7 / vee7, "1")
    v("p107.timesCoefficients", me7 / 0.25, "1")
    w8 = 0.30 / math.sin(36 * DEG)
    v("p108.coefficientWholeGroove", w8, "1")
    v("p108.powerWholeGroove", a_power_at(w8, 160 * DEG, 0.25, 18.0, 700.0), "W")
    v("p108.powerFlat", a_power_at(0.30, 160 * DEG, 0.25, 18.0, 700.0), "W")
    return out


def screens_section():
    head("12. LESSON SCREENS, runtime wave 2: values that no fixture entry holds (the lines above keep their numbers)")
    for key, value, unit in lesson_values():
        P("  %s = %s %s" % (key, F(value), unit))


def check_chapter(lines, rows):
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %3d prints %-14s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F06 Belt tension and power: topic-local reference numbers. Perfectly flexible belt, one mu, teaching values.")
    P("SI unless a unit is printed; degrees and kW printed as stated. Full precision is %.15g.")
    P("T1, T2 are the tensions in the belt; the gripping tension is T - Tc, Tc = m v^2 (plan rule FB3).")

    TH = 2.89093699125366       # F05's wrap on the small (driver) pulley of the preset open drive, f05 output
    THL = 3.39224831592592      # F05's wrap on the large (driven) pulley
    THX = 3.73353026030766      # F05's wrap on both pulleys of the preset crossed drive
    V = 9.42477796076938        # F05's belt speed, thin-belt basis

    head("1. PRESET (chapter plan 6.6 heading 6): the F05 open drive, flat belt, mu 0.30, 0.35 kg/m, limit 900 N")
    pre = limit_case("preset", 0.30, TH, 0.35, V, 900.0)
    vb, Pb, v0 = speed_case("preset speed", 0.30, TH, 0.35, 900.0, at=(5.0, 20.0, 40.0))
    vbelt = limit_case("preset V-belt", 0.30, TH, 0.35, V, 900.0, groove=40.0)
    P("  which pulley slips first (same mu on both, F05's wraps): driver %s rad -> limit %s; driven %s rad -> limit %s"
      % (F(TH), F(a_ratio(0.3, TH)), F(THL), F(a_ratio(0.3, THL))))
    P("    the driver (small pulley, smaller wrap) reaches its limit first; it governs")
    crs = limit_case("preset crossed (F05 P002 wraps)", 0.30, THX, 0.35, V, 900.0)
    VC = 9.66039740978861  # F05's belt speed on the centre line of the 5 mm belt
    P("  preset at F05's centre-line speed %s m/s: centrifugal tension %s N, power at the limit %s W"
      % (F(VC), F(0.35 * VC * VC), F(a_power_at(0.3, TH, 0.35, VC, 900.0))))
    P("  the feasible budget of the preset (tension limit 900 N, 9.42 m/s):")
    budget_case("budget 3000 W", 0.30, TH, 0.35, V, 3000.0, 900.0)
    budget_case("budget at the limit power", 0.30, TH, 0.35, V, pre["P"], 900.0)
    budget_case("budget 5000 W", 0.30, TH, 0.35, V, 5000.0, 900.0)

    head("2. EXPERIMENT (SSOT 3.3)")
    P("  A001 Follow the tension round the wrap: preset at its limit, tension at angle psi from the slack side")
    Tc = 0.35 * V * V
    for psi_deg in (0, 30, 60, 90, 120, 150, TH / DEG):
        psi = psi_deg * DEG
        Ta = Tc + (pre["T2"] - Tc) * math.exp(0.3 * psi)
        Tcm = c_march(0.3, psi, 0.35, V, pre["T2"], 2000) if psi > 0 else pre["T2"]
        agree("tension at psi: closed form (A) / Runge-Kutta (C)", "A001 %s" % F(psi_deg), Ta, Tcm)
        P("    psi %s deg: tension %s N (Runge-Kutta %s); gripping tension %s N, %s times the slack side's"
          % (F(psi_deg), F(Ta), F(Tcm), F(Ta - Tc), F((Ta - Tc) / (pre["T2"] - Tc))))
    P("  A002 Load the belt: load steps 0 to 5000 W, initial tension 648.056 N (the preset's) and 400 N")
    T0p = pre["T0"]
    for T0 in (T0p, 400.0):
        for Pd in (0.0, 1000.0, 2000.0, 2500.0, 3000.0, 3500.0, 4000.0, 4500.0, 5000.0):
            load_case("A002 T0 %s" % F(T0), 0.30, TH, 0.35, V, T0, Pd, Tmax=900.0)
    slip_case("A002 slip, T0 preset", 0.30, TH, 0.35, V, T0p)
    slip_case("A002 slip, T0 500", 0.30, TH, 0.35, V, 500.0)
    slip_case("A002 slip, T0 400", 0.30, TH, 0.35, V, 400.0)
    P("  A003 Run it faster: power at the limit against belt speed, steps (m/s)")
    for v in (5.0, 9.42477796076938, 15.0, 20.0, 25.0, 29.0, 30.0, 35.0, 40.0, 45.0, 50.0):
        P("    v %s m/s: power %s W; centrifugal tension %s N" % (F(v), F(a_power_at(0.3, TH, 0.35, v, 900.0)),
                                                                F(0.35 * v * v)))
    P("    v 55 m/s: centrifugal tension %s N above the limit 900 N: infeasible" % F(0.35 * 55 * 55))
    P("    plot grid: 100 intervals from 0 to %s m/s, step %s m/s" % (F(v0), F(v0 / 100)))

    head("3. SOLVED PROBLEMS (SSOT 3.4)")
    P("  F06-P001 (worked; plan F06-W1) and F06-P002 (worked; plan F06-W2): the preset -> section 1")
    P("  F06-P003 (practice; plan F06-P1)")
    p3 = least_case("P003", 0.25, 160 * DEG, 0.5, 15.0, 7500.0)
    P("    limiting ratio %s; Tc %s N" % (F(a_ratio(0.25, 160 * DEG)), F(0.5 * 225)))
    P("  F06-P004 (practice; plan F06-P2)")
    p4 = limit_case("P004", 0.28, 150 * DEG, 0.40, 20.0, 1200.0, groove=38.0)
    least_case("P004 belts", 0.28, 150 * DEG, 0.40, 20.0, 40000.0, groove=38.0, Tmax=1200.0)
    speed_case("P004 speed", 0.28, 150 * DEG, 0.40, 1200.0, groove=38.0)
    P("  F06-P005 (worked, new): preset at 3000 W with the preset initial tension, and slackened to 400 N; then the crossed preset")
    load_case("P005 (a)", 0.30, TH, 0.35, V, T0p, 3000.0, Tmax=900.0)
    load_case("P005 (b)", 0.30, TH, 0.35, V, 400.0, 3000.0, Tmax=900.0)
    slip_case("crossed preset, T0 400", 0.30, THX, 0.35, V, 400.0)
    P("  F06-P006 (practice, new): mu 0.35, wrap 170 deg, 0.25 kg/m, 12 m/s, T0 500 N, load 2.5 kW; limit 800 N")
    load_case("P006 (a)", 0.35, 170 * DEG, 0.25, 12.0, 500.0, 2500.0, Tmax=800.0)
    budget_case("P006 (a) budget", 0.35, 170 * DEG, 0.25, 12.0, 2500.0, 800.0)
    slip_case("P006 (b)", 0.35, 170 * DEG, 0.25, 12.0, 500.0)
    speed_case("P006 (c)", 0.35, 170 * DEG, 0.25, 800.0)

    head("4. ASSESSMENT ITEMS (SSOT 3.5) and the values of their common slips")
    P("  P101: mu 0.3, wrap 160 deg, 0.2 kg/m, 10 m/s; two tension pairs")
    pair_case("P101 (a)", 0.30, 160 * DEG, 0.2, 10.0, 600.0, 300.0)
    pair_case("P101 (b)", 0.30, 160 * DEG, 0.2, 10.0, 650.0, 290.0)
    P("    slip: totals compared, (a) %s, (b) %s, both below the limit" % (F(600 / 300), F(650 / 290)))
    P("  P102: open drive, wraps 158 and 202 deg, mu 0.25 on both")
    P("    limits: small pulley %s, large pulley %s; the small pulley governs" % (
        F(a_ratio(0.25, 158 * DEG)), F(a_ratio(0.25, 202 * DEG))))
    P("    slip: wrap in degrees, e^(0.25 x 158) = %s" % F(math.exp(0.25 * 158)))
    q3 = limit_case("P103", 0.25, 170 * DEG, 0.40, 15.0, 1000.0)
    least_case("P104", 0.30, 165 * DEG, 0.30, 12.0, 12000.0, Tmax=1500.0)
    budget_case("P104 two belts, 6000 W each", 0.30, 165 * DEG, 0.30, 12.0, 6000.0, 1500.0)
    P("    one belt at the limit: %s W" % F(a_power_at(0.3, 165 * DEG, 0.3, 12.0, 1500.0)))
    p0 = a_power_at(0.3, 165 * DEG, 0.0, 12.0, 1500.0)
    P("    slips: centrifugal tension left out, one belt %s W, belts %s -> %d; rounded down %d"
      % (F(p0), F(12000.0 / p0), math.ceil(12000.0 / p0), int(12000.0 / a_power_at(0.3, 165 * DEG, 0.3, 12.0, 1500.0))))
    load_case("P105 (a)", 0.30, 160 * DEG, 0.30, 10.0, 450.0, 3000.0)
    q5 = slip_case("P105 (b)", 0.30, 160 * DEG, 0.30, 10.0, 450.0)
    P("    slip: centrifugal tension left out, slip power %s W" % F(a_slip_power(0.3, 160 * DEG, 0.0, 10.0, 450.0)[0]))
    speed_case("P106", 0.30, 170 * DEG, 0.50, 1200.0)
    P("    slip: Tc = Tmax/2 taken, v = %s m/s" % F(math.sqrt(1200 / (2 * 0.5))))
    P("  P107: groove angle 40 deg, mu 0.25, wrap 150 deg")
    me7 = mu_eff(0.25, 40.0)
    P("    effective %s; ratio flat %s, V-belt %s; V over flat %s" % (
        F(me7), F(a_ratio(0.25, 150 * DEG)), F(a_ratio(me7, 150 * DEG)), F(a_ratio(me7, 150 * DEG) / a_ratio(0.25, 150 * DEG))))
    P("    slips: mu / sin(40 deg) %s; mu / cos(20 deg) %s; ratio %s and %s"
      % (F(0.25 / math.sin(40 * DEG)), F(0.25 / math.cos(20 * DEG)),
         F(a_ratio(0.25 / math.sin(40 * DEG), 150 * DEG)), F(a_ratio(0.25 / math.cos(20 * DEG), 150 * DEG))))
    q8 = limit_case("P108", 0.30, 160 * DEG, 0.25, 18.0, 700.0, groove=36.0)
    least_case("P108 belts", 0.30, 160 * DEG, 0.25, 18.0, 25000.0, groove=36.0, Tmax=700.0)
    P("    slip: rounded down, %d belts" % int(25000.0 / q8["P"]))

    head("5. BOUNDARY AND PROPERTY CASES (SSOT 2.6, 5.1)")
    R0 = a_ratio(0.3, PI)
    T1h = 100.0 * R0
    T1hb = b_tight_from(0.3, PI, 0.0, 10.0, 100.0)
    agree("starter tight side: A / elements (B)", "starter", T1h, T1hb)
    P("  [starter hand-check] mu 0.3, wrap pi, slack-side gripping tension 100 N, 10 m/s (massless belt):")
    P("    tight %s N (elements %s); power %s W; printed %.3f N and %.2f W" % (F(T1h), F(T1hb), F((T1h - 100) * 10),
                                                                              T1h, (T1h - 100) * 10))
    T1h2 = 0.35 * 100 + 100.0 * R0
    P("    the same with 0.35 kg/m: Tc %s N, slack total %s N, tight total %s N, power %s W (unchanged)"
      % (F(35.0), F(135.0), F(T1h2), F((T1h2 - 135.0) * 10)))
    at_best = load_case("on the point of slipping: preset T0, load = slip power", 0.30, TH, 0.35, V, T0p, pre["P"])
    P("  [zero friction] mu 0: ratio 1, power at the limit %s W; any load needs infinite tension (infeasible)"
      % F(a_power_at(0.0, TH, 0.35, V, 900.0)))
    P("  [zero wrap] theta 0: ratio %s" % F(a_ratio(0.3, 0.0)))
    P("  [massless belt] m 0: Tc 0; power at the limit %s W at 9.42 m/s, grows with v without a best speed"
      % F(a_power_at(0.3, TH, 0.0, V, 900.0)))
    P("  [at rest] v 0: Tc 0; power 0; a load needs an infinite pull (unsupported)")
    P("  [no-power speed] preset at v = %s m/s: power %s W, Tc %s N" % (F(v0), F(a_power_at(0.3, TH, 0.35, v0, 900.0)),
                                                                     F(0.35 * v0 * v0)))
    load_case("too slack: preset, T0 40 N, load 100 W", 0.30, TH, 0.35, V, 40.0, 100.0)
    slip_case("too slack: slip power", 0.30, TH, 0.35, V, 40.0)
    load_case("no grip: preset, T0 30 N, load 0 W", 0.30, TH, 0.35, V, 30.0, 0.0)
    P("  [initial tension, the other reading (FF-11)] T0 as the mean of the gripping tensions, T0 = (T1 + T2)/2 - Tc:")
    P("    preset at its limit: T0 %s N (against %s N)" % (F(pre["T0"] - pre["Tc"]), F(pre["T0"])))
    for T0 in (500.0, 400.0):
        R = a_ratio(0.3, TH)
        pull = 2 * T0 * (R - 1) / (R + 1)
        P("    T0 %s N read that way: slips at %s W (against %s W)" % (F(T0), F(pull * V), F(a_slip_power(0.3, TH, 0.35, V, T0)[0])))
    pair_case("pair at the limit", 0.30, TH, 0.35, V, 900.0, pre["T2"])
    P("  [several turns, F07's rope] mu 0.25, 3 turns (6 pi), massless: ratio %s (elements %s, Runge-Kutta %s)"
      % (F(a_ratio(0.25, 6 * PI)), F(b_ratio(0.25, 6 * PI)), F(c_march(0.25, 6 * PI, 0, 0, 1.0, 4000))))
    agree("ratio e^(mu theta): closed form (A) / belt elements (B)", "3 turns", a_ratio(0.25, 6 * PI), b_ratio(0.25, 6 * PI))
    agree("ratio e^(mu theta): closed form (A) / Runge-Kutta (C)", "3 turns", a_ratio(0.25, 6 * PI),
          c_march(0.25, 6 * PI, 0, 0, 1.0, 4000))
    P("  properties over a grid (mu 0.05 to 0.6, wrap 30 to 340 deg, m 0.1 to 1 kg/m, v 1 and 10 m/s, limit 500 and 3000 N):")
    worst = {"ratio rises with wrap (least step)": 1e9, "V-belt ratio over flat, least (groove 30 to 60 deg)": 1e9,
             "best speed: P(vb) - max(P(0.99 vb), P(1.01 vb)), least, W": 1e9,
             "slip power for T0 = preset T0 equals the limit power, largest relative difference": 0.0,
             "pair at T1 = Tmax, T2 = slack at limit gives on-the-point-of-slipping (count / cases)": [0, 0]}
    for mu in (0.05, 0.2, 0.35, 0.6):
        for wd in (30.0, 120.0, 180.0, 250.0, 340.0):
            th = wd * DEG
            worst["ratio rises with wrap (least step)"] = min(worst["ratio rises with wrap (least step)"],
                                                              a_ratio(mu, th + 0.01) - a_ratio(mu, th))
            for g in (30.0, 40.0, 60.0):
                worst["V-belt ratio over flat, least (groove 30 to 60 deg)"] = min(
                    worst["V-belt ratio over flat, least (groove 30 to 60 deg)"], a_ratio(mu_eff(mu, g), th) / a_ratio(mu, th))
            for m in (0.1, 0.5, 1.0):
                for Tm in (500.0, 3000.0):
                    vbx = math.sqrt(Tm / (3 * m))
                    dd = a_power_at(mu, th, m, vbx, Tm) - max(a_power_at(mu, th, m, 0.99 * vbx, Tm),
                                                              a_power_at(mu, th, m, 1.01 * vbx, Tm))
                    worst["best speed: P(vb) - max(P(0.99 vb), P(1.01 vb)), least, W"] = min(
                        worst["best speed: P(vb) - max(P(0.99 vb), P(1.01 vb)), least, W"], dd)
                    for v in (1.0, 10.0):
                        if m * v * v >= Tm:
                            continue
                        lim = a_limit(mu, th, m, v, Tm)
                        ps = a_slip_power(mu, th, m, v, lim["T0"])[0]
                        worst["slip power for T0 = preset T0 equals the limit power, largest relative difference"] = max(
                            worst["slip power for T0 = preset T0 equals the limit power, largest relative difference"],
                            abs(ps / lim["P"] - 1))
                        R = a_ratio(mu, th)
                        st = a_state((Tm - m * v * v) / (lim["T2"] - m * v * v), R)
                        c = worst["pair at T1 = Tmax, T2 = slack at limit gives on-the-point-of-slipping (count / cases)"]
                        c[0] += 1 if st == "on-the-point-of-slipping" else 0
                        c[1] += 1
    for k, v in worst.items():
        P("    %s: %s" % (k, ("%d / %d" % tuple(v)) if isinstance(v, list) else F(v)))

    head("6. QUERIES ROUND THE WRAP (SSOT 2.8): preset at its limit, psi from the slack side")
    for psi in (0.0, 0.5, 1.0, 1.5, 2.0, 2.5, TH):
        P("  psi %s rad: tension %s N" % (F(psi), F(Tc + (pre["T2"] - Tc) * math.exp(0.3 * psi))))
    P("  export grid: 100 intervals of %s rad" % F(TH / 100))

    head("7. ROUTE AGREEMENT (largest relative difference per quantity, case)")
    for k, (d, case) in AGREE.items():
        P("  %-78s %.2e  (%s)" % (k, d, case))

    head("8. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH05-friction-drives/reference/ch05_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    pathc = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference",
                         "ch05_reference_output.txt")
    with open(pathc, encoding="utf-8") as fh:
        lines = fh.read().split("\n")
    L0 = 172  # chapter output line of "F06 Belt tension and power" is L0 + 1
    p4l = a_limit(mu_eff(0.28, 38.0), 150 * DEG, 0.4, 20.0, 1200.0)
    p40 = a_limit(mu_eff(0.28, 38.0), 150 * DEG, 0.0, 20.0, 1200.0)
    pre0 = a_limit(0.3, TH, 0.0, V, 900.0)
    vb0 = a_limit(mu_eff(0.3, 40.0), TH, 0.0, V, 900.0)
    vb4, Pb4 = math.sqrt(1200 / 1.2), a_power_at(mu_eff(0.28, 38.0), 150 * DEG, 0.4, math.sqrt(1200 / 1.2), 1200.0)
    rows = [
        (L0 + 2, "%.5f", 0.3), (L0 + 2, "%.3f deg", TH / DEG), (L0 + 2, "%.4f m/s", V),
        (L0 + 3, "slipping %.5f", pre["R"]), (L0 + 3, "tension %.3f N", pre["Tc"]),
        (L0 + 4, "slack side %.3f N", pre["T2"]), (L0 + 4, "rim %.3f N", pre["pull"]), (L0 + 4, "power %.2f W", pre["P"]),
        (L0 + 4, "initial tension %.3f N", pre["T0"]),
        (L0 + 5, "slack side %.3f N", pre0["T2"]), (L0 + 5, "power %.2f W", pre0["P"]),
        (L0 + 5, "(%.2f %%", (pre0["P"] / pre["P"] - 1) * 100),
        (L0 + 6, "most power %.2f W", Pb), (L0 + 6, "at %.4f m/s", vb), (L0 + 6, "= %.3f N", 0.35 * vb * vb),
        (L0 + 6, "at all at %.4f m/s", v0),
        (L0 + 7, "%.2f W", a_power_at(0.3, TH, 0.35, 5.0, 900.0)),
        (L0 + 8, "%.2f W", a_power_at(0.3, TH, 0.35, 20.0, 900.0)),
        (L0 + 9, "%.2f W", a_power_at(0.3, TH, 0.35, 40.0, 900.0)),
        (L0 + 11, "reaches %.2f W", pre["P"]),
        (L0 + 12, "reaches %.2f W", a_slip_power(0.3, TH, 0.35, V, 500.0)[0]),
        (L0 + 12, "tight %.3f N", a_slip_power(0.3, TH, 0.35, V, 500.0)[1]),
        (L0 + 12, "slack %.3f N", a_slip_power(0.3, TH, 0.35, V, 500.0)[2]),
        (L0 + 13, "reaches %.2f W", a_slip_power(0.3, TH, 0.35, V, 400.0)[0]),
        (L0 + 13, "tight %.3f N", a_slip_power(0.3, TH, 0.35, V, 400.0)[1]),
        (L0 + 13, "slack %.3f N", a_slip_power(0.3, TH, 0.35, V, 400.0)[2]),
        (L0 + 14, "%.5f", mu_eff(0.3, 40.0)),
        (L0 + 15, "slipping %.5f", vbelt["R"]),
        (L0 + 16, "slack side %.3f N", vbelt["T2"]), (L0 + 16, "rim %.3f N", vbelt["pull"]),
        (L0 + 16, "power %.2f W", vbelt["P"]), (L0 + 16, "initial tension %.3f N", vbelt["T0"]),
        (L0 + 17, "slack side %.3f N", vb0["T2"]), (L0 + 17, "power %.2f W", vb0["P"]),
        (L0 + 20, "%.5f", 0.25), (L0 + 20, "%.3f deg", 160.0), (L0 + 20, "(%.5f rad)", 160 * DEG),
        (L0 + 21, "slipping %.5f", a_ratio(0.25, 160 * DEG)), (L0 + 21, "tension %.3f N", 112.5),
        (L0 + 22, "tension %.3f N", p3[0]), (L0 + 22, "tight side %.3f N", p3[1]), (L0 + 22, "initial tension %.3f N", p3[2]),
        (L0 + 23, "%.5f", mu_eff(0.28, 38.0)),
        (L0 + 24, "slipping %.5f", p4l["R"]), (L0 + 24, "tension %.3f N", p4l["Tc"]),
        (L0 + 25, "slack side %.3f N", p4l["T2"]), (L0 + 25, "rim %.3f N", p4l["pull"]), (L0 + 25, "power %.2f W", p4l["P"]),
        (L0 + 25, "initial tension %.3f N", p4l["T0"]),
        (L0 + 26, "slack side %.3f N", p40["T2"]), (L0 + 26, "power %.2f W", p40["P"]),
        (L0 + 26, "(%.2f %%", (p40["P"] / p4l["P"] - 1) * 100),
        (L0 + 27, "%.3f", 40000.0 / p4l["P"]),
        (L0 + 28, "per belt %.2f W", Pb4), (L0 + 28, "at %.4f m/s", vb4),
        (L0 + 30, "tight %.3f N", T1h), (L0 + 30, "power %.2f W", (T1h - 100) * 10),
    ]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values print the same digits in the chapter output" % (len(rows) - bad, len(rows)))
    head("9. SI INPUTS OF THE FIXTURES (SSOT 5.1): angles in degrees and their radians")
    for d in (36, 38, 40, 150, 158, 160, 165, 170, 202):
        P("  %s deg = %s rad" % (F(float(d)), F(d * DEG)))
    P("  3 turns = 6 pi = %s rad; pi = %s rad" % (F(6 * PI), F(PI)))
    lesson_section(pre, vbelt)
    audit_section(pre)
    screens_section()
    sys.stdout.write("\n".join(OUT) + "\n")
    sys.exit(1 if bad else 0)
