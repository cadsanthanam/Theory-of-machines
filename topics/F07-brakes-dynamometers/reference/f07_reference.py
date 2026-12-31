#!/usr/bin/env python3
"""F07 Brakes and dynamometers: topic-local independent reference numbers.

Pure Python standard library. Nothing here imports or copies the application's code, the chapter
reference script (chapters/CH05-friction-drives/reference/ch05_reference.py) or any other topic's
script. It is a separate implementation written for topics/F07-brakes-dynamometers/SSOT.md.

It does three things:
  1. prints every F07 fixture value at full double precision (the chapter output prints three to
     six figures, too few for the 1e-9 relative fixture tolerance of the SSOT);
  2. computes the numbers the chapter output does not hold: the heat rates, the pivot and bearing
     forces, the Experiment cases, the new solved problem F07-P007, the parts added to F07-P001 to
     F07-P003, the eight assessment items F07-P101 to F07-P108 with the values of their common
     slips, the answer-rule checks and the boundary and property cases;
  3. checks, value by value, that each chapter output line cited by the SSOT prints the same digits
     as this script, by formatting this script's value with the chapter's format.

Routes (for each quantity two routes that do not share the formula being checked):
  A  closed forms: block lever F a = N (b - s mu c); braking torque mu N r; band ratio exp(mu theta),
     F a = T_lever b, torque (T1 - T2) r; rope brake torque (W - S)(D + d)/2; power M omega;
  B  vectors and integration: the block brake as a 2D free body of the lever (unknowns N, Rx, Ry)
     solved by Gaussian elimination with moments about the pull point, the friction direction taken
     from the drum's surface velocity omega x r; the torque on the drum as a cross product about the
     drum centre; the band tension marched round the wrap by fourth-order Runge-Kutta on
     dT/dpsi = mu T, with the tight end found from which end the drum surface enters; the self-grip
     height found by bisection on the determinant of the lever system; inverse problems (pull for
     a wanted torque, mu from two readings) by bisection;
  C  energy: heat rate as friction force times sliding speed (block) or the sum of mu T dpsi times
     the rim speed (band, Simpson rule on the route B grid); rope power as work per turn times
     turns per second.

Run (Windows, this machine):  py -3.11 -B f07_reference.py > f07_reference_output.txt
Run (elsewhere):              python3 -B f07_reference.py > f07_reference_output.txt

Frame F-xy-ccw-v1: x right, y up, angles, angular speeds and moments counter-clockwise positive.
Block brake: lever pivot O at the origin, lever along +x, pull F straight down at x = a; the block's
rubbing face touches the top of the drum at K = (b, -c), so c > 0 puts the face below the pivot line;
drum centre (b, -c - r). Band brake: the band's pin end is on the pivot pin (no moment arm), its
lever end acts at the perpendicular distance b from the pivot; going from the pin end round the band
to the lever end is clockwise about the drum centre. Rope brake: dead weight W on one end, spring
balance reading S on the other, drum diameter D, rope diameter d. s = +1 for a drum turning (or
tending to turn) counter-clockwise, -1 clockwise. SI inside; mm, degrees and rev/min when printed.
"""
import math
import os
import sys

DEG = math.pi / 180.0
RPM = 2.0 * math.pi / 60.0
ROWS = []
BAND = 1e-12


def P(text=""):
    sys.stdout.write(text + "\n")


def F(x):
    if x is None:
        return "None"
    return "%.15g" % (x + 0.0)


def head(text):
    P("=" * 100)
    P(text)


def agree(quantity, case, a, b, scale=None):
    s = scale if scale is not None else max(abs(a), abs(b), 1e-300)
    ROWS.append((quantity, case, abs(a - b) / s))


def sense_word(s):
    return "counter-clockwise" if s > 0 else "clockwise"


# -------------------------------------------------------------------------------------- route A
def a_block(Fp, a, b, c, r, mu, s, omega):
    """Closed form: returns a dict; N is None when the brake grips by itself."""
    arm = b - s * mu * c
    out = {"arm": arm, "lockC": (b / mu if mu > 0 else None), "factor": None}
    if arm <= BAND * b:
        out.update(state="self-locking", N=None, M=None)
        return out
    N = Fp * a / arm
    M = mu * N * r
    role = "neutral" if (c == 0 or mu == 0) else ("helps" if s * c > 0 else "opposes")
    out.update(state=role, N=N, M=M, Ff=mu * N, signed=-s * M, heat=M * omega, factor=b / arm)
    return out


def a_block_pull(M, a, b, c, r, mu, s):
    N = M / (mu * r)
    return N, N * (b - s * mu * c) / a


def a_band(Fp, a, b, r, mu, theta, s, omega):
    e = math.exp(mu * theta)
    lever = a_band_tight_end(s) == "lever"
    T_lever = Fp * a / b
    if lever:
        T1, T2 = T_lever, T_lever / e
    else:
        T2, T1 = T_lever, T_lever * e
    M = (T1 - T2) * r
    return {"ratio": e, "T1": T1, "T2": T2, "M": M, "signed": -s * M, "heat": M * omega,
            "tight": "lever" if lever else "pin", "Tlever": T_lever}


def a_band_tight_end(s):
    # pin end -> lever end runs clockwise; a counter-clockwise drum surface therefore enters the band
    # at the lever end, which is then the tight end.
    return "lever" if s > 0 else "pin"


def a_band_pull(M, a, b, r, mu, theta, s):
    e = math.exp(mu * theta)
    T2 = M / r / (e - 1.0)
    T1 = e * T2
    T_lever = T1 if a_band_tight_end(s) == "lever" else T2
    return T1, T2, T_lever * b / a


def a_rope(W, S, D, d, omega):
    M = (W - S) * (D + d) / 2.0
    return {"M": M, "P": M * omega, "Pthin": (W - S) * D / 2.0 * omega, "Mthin": (W - S) * D / 2.0}


# -------------------------------------------------------------------------------------- route B
def solve3(A, rhs):
    m = [row[:] + [v] for row, v in zip(A, rhs)]
    for col in range(3):
        piv = max(range(col, 3), key=lambda i: abs(m[i][col]))
        m[col], m[piv] = m[piv], m[col]
        if abs(m[col][col]) < 1e-300:
            return None
        for i in range(3):
            if i != col:
                f = m[i][col] / m[col][col]
                for j in range(col, 4):
                    m[i][j] -= f * m[col][j]
    return [m[i][3] / m[i][i] for i in range(3)]


def det3(A):
    return (A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1])
            - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0])
            + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]))


def cross(u, v):
    return u[0] * v[1] - u[1] * v[0]


def b_block_system(Fp, a, b, c, r, mu, s):
    """Lever free body with the friction direction from the drum surface velocity."""
    K = (b, -c)
    C = (b, -c - r)
    rel = (K[0] - C[0], K[1] - C[1])
    v = (-s * rel[1], s * rel[0])          # omega k x rel, with |omega| = 1 for the direction
    vn = math.hypot(*v)
    t = (v[0] / vn, v[1] / vn)            # friction on the block: along the drum surface motion
    n = (rel[0] / r, rel[1] / r)          # normal force on the block: from the drum, outward
    A = (a, 0.0)
    fdir = (n[0] + mu * t[0], n[1] + mu * t[1])   # force per unit N on the block
    armK = (K[0] - A[0], K[1] - A[1])
    armO = (-A[0], -A[1])
    # unknowns N, Rx, Ry; equations: sum Fx, sum Fy, sum of moments about the pull point A
    M = [[fdir[0], 1.0, 0.0],
         [fdir[1], 0.0, 1.0],
         [cross(armK, fdir), -armO[1], armO[0]]]
    rhs = [0.0, Fp, 0.0]                   # the pull (0, -F) at A: Fy equation gives + F; no moment about A
    return M, rhs, t, n, rel


def b_block(Fp, a, b, c, r, mu, s, omega):
    M, rhs, t, n, rel = b_block_system(Fp, a, b, c, r, mu, s)
    sol = solve3(M, rhs)
    N, Rx, Ry = sol
    fdrum = (-N * n[0] - mu * N * t[0], -N * n[1] - mu * N * t[1])
    Mdrum = cross(rel, fdrum)              # moment on the drum about its centre
    bearing = (-fdrum[0], -fdrum[1])        # the drum's bearing holds the drum still against the block
    heat = mu * N * abs(omega) * r          # friction force times sliding speed
    return {"N": N, "Rx": Rx, "Ry": Ry, "signed": Mdrum, "bearing": bearing, "heat": heat,
            "fblock": (mu * N * t[0], mu * N * t[1]), "det": det3(M)}


def b_lock_height(b, r, mu, s):
    """Bisection on c for a zero determinant of the lever system (the self-grip height)."""
    def g(c):
        return det3(b_block_system(1.0, 1.0, b, c, r, mu, s)[0])
    lo, hi = 0.0, s * 4.0 * b / mu
    glo, ghi = g(lo), g(hi)
    if glo * ghi > 0:
        return None
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        gm = g(mid)
        if gm == 0:
            return mid
        if (gm > 0) == (glo > 0):
            lo, glo = mid, gm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def bisect(f, lo, hi, n=200):
    flo = f(lo)
    for _ in range(n):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def rk4_ratio(mu, theta, steps=4000):
    """March dT/dpsi = mu T from T = 1 at the slack end; returns the ratio and the grid."""
    h = theta / steps
    T = 1.0
    grid = [T]
    for _ in range(steps):
        k1 = mu * T
        k2 = mu * (T + 0.5 * h * k1)
        k3 = mu * (T + 0.5 * h * k2)
        k4 = mu * (T + h * k3)
        T += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0
        grid.append(T)
    return T, grid, h


def b_band_tight_end(s, theta):
    """Band from the pin end at angle alpha0 clockwise to the lever end at alpha0 - theta. The drum
    surface moves to larger angle for s = +1; it enters the band at the end it moves away from."""
    alpha0 = 1.0
    lever_angle = alpha0 - theta
    # a point just outside the band, beyond the end, moving with the surface for a small time
    enters_lever = (lever_angle - 1e-6) + s * 2e-6 > lever_angle
    return "lever" if enters_lever else "pin"


def b_band(Fp, a, b, r, mu, theta, s, omega):
    ratio, grid, h = rk4_ratio(mu, theta)
    tight = b_band_tight_end(s, theta)
    T_lever = Fp * a / b
    T2 = T_lever / ratio if tight == "lever" else T_lever
    tension = [T2 * g for g in grid]
    # friction per unit angle mu T, summed by Simpson's rule; torque = r * sum; heat = torque * omega
    n = len(tension) - 1
    simpson = tension[0] + tension[-1] + sum((4 if i % 2 else 2) * tension[i] for i in range(1, n))
    friction = mu * simpson * h / 3.0
    M = friction * r
    return {"ratio": ratio, "T1": tension[-1], "T2": tension[0], "M": M, "tight": tight,
            "heat": friction * r * abs(omega)}


def b_rope(W, S, D, d, omega):
    rev_per_s = omega / (2 * math.pi)
    work_per_turn = (W - S) * math.pi * (D + d)
    return work_per_turn * rev_per_s, work_per_turn


# -------------------------------------------------------------------------------------- cases
def block(tag, Fp, a, b, c, r, mu, s, rpm, quiet=False):
    omega = rpm * RPM
    A = a_block(Fp, a, b, c, r, mu, s, omega)
    if A["N"] is None:
        if not quiet:
            P("  [%s] F %s N, a %s mm, b %s mm, c %s mm, r %s mm, mu %s, drum %s: arm b - s mu c = %s m"
              " -> SELF-LOCKING: the brake grips by itself, no pull value" %
              (tag, F(Fp), F(a * 1e3), F(b * 1e3), F(c * 1e3), F(r * 1e3), F(mu), sense_word(s), F(A["arm"])))
        return A
    B = b_block(Fp, a, b, c, r, mu, s, omega)
    agree("block normal force (lever formula vs 2D free body)", tag, A["N"], B["N"])
    agree("block torque on the drum (mu N r vs cross product about the drum centre)", tag, A["signed"], B["signed"],
          scale=max(abs(A["signed"]), 1e-300) if A["M"] else 1.0)
    if omega > 0 and A["M"] > 0:
        agree("block heat rate (M omega vs friction force x sliding speed)", tag, A["heat"], B["heat"])
    A["B"] = B
    if not quiet:
        P("  [%s] F %s N, a %s mm, b %s mm, c %s mm, r %s mm, mu %s, drum %s, %s rev/min" %
          (tag, F(Fp), F(a * 1e3), F(b * 1e3), F(c * 1e3), F(r * 1e3), F(mu), sense_word(s), F(rpm)))
        P("    friction role: %s; arm b - s mu c = %s m; factor N/N(c=0) = %s" % (A["state"], F(A["arm"]), F(A["factor"])))
        P("    N = %s N (free body %s); friction on the block %s N, along (%s, %s)" %
          (F(A["N"]), F(B["N"]), F(A["Ff"]), F(B["fblock"][0] / A["Ff"] if A["Ff"] else 0), F(B["fblock"][1] / A["Ff"] if A["Ff"] else 0)))
        P("    braking torque %s N.m against the rotation; signed torque on the drum %s N.m (cross product %s)" %
          (F(A["M"]), F(A["signed"]), F(B["signed"])))
        P("    heat rate %s W (friction x sliding speed %s W); omega %s rad/s" % (F(A["heat"]), F(B["heat"]), F(omega)))
        P("    force of the pivot pin on the lever (%s, %s) N, size %s N; force of the bearing on the drum (%s, %s) N, size %s N" %
          (F(B["Rx"]), F(B["Ry"]), F(math.hypot(B["Rx"], B["Ry"])), F(B["bearing"][0]), F(B["bearing"][1]), F(math.hypot(*B["bearing"]))))
    return A


def band(tag, Fp, a, b, r, mu, theta_deg, s, rpm, quiet=False):
    omega = rpm * RPM
    th = theta_deg * DEG
    A = a_band(Fp, a, b, r, mu, th, s, omega)
    B = b_band(Fp, a, b, r, mu, th, s, omega)
    agree("band tension ratio (exp(mu theta) vs Runge-Kutta march)", tag, A["ratio"], B["ratio"])
    agree("band braking torque ((T1 - T2) r vs summed friction)", tag, A["M"], B["M"])
    agree("band tight end (from s vs from the surface entering)", tag, 0.0 if A["tight"] == B["tight"] else 1.0, 0.0, scale=1.0)
    if omega > 0:
        agree("band heat rate (M omega vs summed friction x rim speed)", tag, A["heat"], B["heat"])
    if not quiet:
        P("  [%s] F %s N, a %s mm, b %s mm, r %s mm, mu %s, wrap %s deg (%s rad), drum %s, %s rev/min" %
          (tag, F(Fp), F(a * 1e3), F(b * 1e3), F(r * 1e3), F(mu), F(theta_deg), F(th), sense_word(s), F(rpm)))
        P("    tight end: %s end (surface check: %s end); ratio %s (march %s)" % (A["tight"], B["tight"], F(A["ratio"]), F(B["ratio"])))
        P("    tension at the lever end %s N; tight T1 %s N, slack T2 %s N" % (F(A["Tlever"]), F(A["T1"]), F(A["T2"])))
        P("    braking torque %s N.m (summed friction %s); signed on the drum %s N.m; heat rate %s W (summed %s W)" %
          (F(A["M"]), F(B["M"]), F(A["signed"]), F(A["heat"]), F(B["heat"])))
    return A


def band_pull(tag, M, a, b, r, mu, theta_deg, s):
    th = theta_deg * DEG
    T1, T2, Fp = a_band_pull(M, a, b, r, mu, th, s)
    Fb = bisect(lambda f: b_band(f, a, b, r, mu, th, s, 0.0)["M"] - M, 0.0, 1e6)
    agree("band pull for a wanted torque (closed form vs bisection)", tag, Fp, Fb)
    P("  [%s] wanted %s N.m, r %s mm, mu %s, wrap %s deg, a %s mm, b %s mm, drum %s: T1 - T2 %s N, T1 %s N, T2 %s N,"
      " pull %s N (bisection %s); tight end %s" %
      (tag, F(M), F(r * 1e3), F(mu), F(theta_deg), F(a * 1e3), F(b * 1e3), sense_word(s), F(T1 - T2), F(T1), F(T2), F(Fp), F(Fb),
       a_band_tight_end(s)))
    return T1, T2, Fp


def block_pull(tag, M, a, b, c, r, mu, s):
    N, Fp = a_block_pull(M, a, b, c, r, mu, s)
    Fb = bisect(lambda f: mu * b_block(f, a, b, c, r, mu, s, 0.0)["N"] * r - M, 0.0, 1e6)
    agree("block pull for a wanted torque (closed form vs bisection on the free body)", tag, Fp, Fb)
    P("  [%s] wanted %s N.m, r %s mm, mu %s, a/b/c %s/%s/%s mm, drum %s: N %s N, pull %s N (bisection %s)" %
      (tag, F(M), F(r * 1e3), F(mu), F(a * 1e3), F(b * 1e3), F(c * 1e3), sense_word(s), F(N), F(Fp), F(Fb)))
    return N, Fp


def lock(tag, b, r, mu, s):
    cA = s * b / mu
    cB = b_lock_height(b, r, mu, s)
    agree("self-grip height (b / mu vs bisection on the lever determinant)", tag, cA, cB)
    P("  [%s] b %s mm, mu %s, drum %s: grips by itself when s c reaches b / mu, c = %s mm (bisection %s mm)" %
      (tag, F(b * 1e3), F(mu), sense_word(s), F(cA * 1e3), F(cB * 1e3)))
    return cA


def rope(tag, W, S, D, d, rpm, turns=None, quiet=False):
    omega = rpm * RPM
    A = a_rope(W, S, D, d, omega)
    Pb, wpt = b_rope(W, S, D, d, omega)
    agree("rope brake power (torque x omega vs work per turn x turns per second)", tag, A["P"], Pb)
    out = dict(A)
    out["omega"] = omega
    out["wpt"] = wpt
    if not quiet:
        P("  [%s] dead weight %s N, spring balance %s N, drum %s mm, rope %s mm, %s rev/min (omega %s rad/s)" %
          (tag, F(W), F(S), F(D * 1e3), F(d * 1e3), F(rpm), F(omega)))
        P("    net rope pull W - S %s N; effective radius (D + d)/2 %s mm; torque %s N.m" % (F(W - S), F((D + d) / 2 * 1e3), F(A["M"])))
        P("    power absorbed (heat rate) %s W (work per turn %s J x %s turns/s = %s W)" % (F(A["P"]), F(wpt), F(omega / 2 / math.pi), F(Pb)))
        P("    without the rope's thickness: torque %s N.m, power %s W (%s %% low)" %
          (F(A["Mthin"]), F(A["Pthin"]), F(100 * (1 - A["Pthin"] / A["P"]))))
    if turns is not None:
        th = turns * 2 * math.pi
        muA = math.log(W / S) / th
        muB = bisect(lambda m: rk4_ratio(m, th)[0] - W / S, 1e-9, 5.0)
        agree("rope coefficient from two readings (ln(W/S)/theta vs bisection on the march)", tag, muA, muB)
        out["mu"] = muA
        if not quiet:
            P("    rope wrapped %s turn(s) (%s rad), slipping on the turning drum: mu = ln(W/S)/theta = %s (bisection %s)" %
              (F(turns), F(th), F(muA), F(muB)))
    return out


def rope_grip(tag, W, mu, turns, D, d, rpm):
    th = turns * 2 * math.pi
    SA = W * math.exp(-mu * th)
    SB = W / rk4_ratio(mu, th)[0]
    agree("spring balance reading from the grip (W exp(-mu theta) vs march)", tag, SA, SB)
    P("  [%s] weight %s N, mu %s, %s turns: spring balance reads %s N (march %s N), %s %% of the weight" %
      (tag, F(W), F(mu), F(turns), F(SA), F(SB), F(100 * SA / W)))
    return rope(tag, W, SA, D, d, rpm)


def accept(expected, answer, atol, rtol):
    return abs(answer - expected) <= atol + rtol * abs(expected)


def check_chapter(lines, rows):
    bad = 0
    for ln, fmt, val in rows:
        token = fmt % val
        ok = token in lines[ln - 1]
        bad += 0 if ok else 1
        P("    chapter output line %3d prints %-10s %s" % (ln, token, "yes" if ok else "NO"))
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(newline="\n", encoding="utf-8")
    P("F07 Brakes and dynamometers: topic-local reference numbers. Ideal models with teaching values of mu.")
    P("SI unless a unit is printed; mm, degrees and rev/min printed as stated. Full precision is %.15g.")
    P("s = +1 drum counter-clockwise, -1 clockwise. Torques are sizes against the rotation unless 'signed'.")

    head("1. PRESET BLOCK BRAKE (chapter plan 6.7 heading 6): F 180 N, a 600, b 240, c 40, r 160 mm, mu 0.35; 300 rev/min [New]")
    bccw = block("block preset ccw", 180.0, 0.6, 0.24, 0.04, 0.16, 0.35, +1, 300.0)
    bcw = block("block preset cw", 180.0, 0.6, 0.24, 0.04, 0.16, 0.35, -1, 300.0)
    P("    torque ratio ccw / cw = %s; (b + mu c)/(b - mu c) = %s" % (F(bccw["M"] / bcw["M"]), F((0.24 + 0.014) / (0.24 - 0.014))))
    b0 = block("block preset c = 0, ccw", 180.0, 0.6, 0.24, 0.0, 0.16, 0.35, +1, 300.0)
    b0w = block("block preset c = 0, cw", 180.0, 0.6, 0.24, 0.0, 0.16, 0.35, -1, 300.0, quiet=True)
    P("    c = 0, cw: N %s N, torque %s N.m (the same both ways)" % (F(b0w["N"]), F(b0w["M"])))
    lock("block preset", 0.24, 0.16, 0.35, +1)

    head("2. EXPERIMENT A001 (SSOT 3.3): preset block, face height c by steps, both directions")
    sweep = {}
    for cm in (0, 40, 200, 400, 600, 700):
        for s in (+1, -1):
            A = block("A001 c %d %s" % (cm, "ccw" if s > 0 else "cw"), 180.0, 0.6, 0.24, cm / 1000.0, 0.16, 0.35, s, 300.0, quiet=True)
            sweep[(cm, s)] = A
            if A["N"] is None:
                P("    c %3d mm, drum %-17s: SELF-LOCKING (b - mu c = %s m); no pull value" % (cm, sense_word(s), F(A["arm"])))
            else:
                P("    c %3d mm, drum %-17s: role %-8s N %s N, torque %s N.m, factor %s, heat %s W" %
                  (cm, sense_word(s), A["state"], F(A["N"]), F(A["M"]), F(A["factor"]), F(A["heat"])))

    head("3. PRESET BAND BRAKE (plan 6.7 heading 6): F 120 N, a 500, b 100, r 200 mm, wrap 225 deg, mu 0.25; 300 rev/min [New]")
    P("  rig layout: from the pin end round the band to the lever end is clockwise about the drum centre")
    bdcw = band("band preset cw (lever end slack)", 120.0, 0.5, 0.1, 0.2, 0.25, 225.0, -1, 300.0)
    bdccw = band("band preset ccw (lever end tight)", 120.0, 0.5, 0.1, 0.2, 0.25, 225.0, +1, 300.0)
    P("    torque ratio strong / weak = %s = exp(mu theta) %s" % (F(bdcw["M"] / bdccw["M"]), F(bdcw["ratio"])))
    bp_cw = band_pull("pull for 150 N.m, lever end slack", 150.0, 0.5, 0.1, 0.2, 0.25, 225.0, -1)
    bp_ccw = band_pull("pull for 150 N.m, lever end tight", 150.0, 0.5, 0.1, 0.2, 0.25, 225.0, +1)
    P("  A002 queries: tension round the band from the slack end, T(psi) = T2 exp(mu psi), preset cw (100 intervals)")
    th = 225.0 * DEG
    for frac in (0.0, 0.25, 0.5, 0.75, 1.0):
        psi = frac * th
        T = bdcw["T2"] * math.exp(0.25 * psi)
        P("    psi %s deg from the slack (lever) end: tension %s N, friction per radian %s N/rad" % (F(psi / DEG), F(T), F(0.25 * T)))
    P("    grid step theta/100 = %s deg; query outside [0, theta] -> unsupported" % F(2.25))
    P("  simple band brake never grips by itself: the pin end has no moment arm, so F a = T_lever b > 0 for any T_lever > 0")

    head("4. ROPE BRAKE (plan 6.7 heading 6, W3): dead weight 400 N, spring balance 35 N, drum 1.2 m, rope 20 mm, 250 rev/min")
    rw3 = rope("rope preset W3", 400.0, 35.0, 1.2, 0.020, 250.0, turns=1.5)
    rope("rope preset W3, 1 turn", 400.0, 35.0, 1.2, 0.020, 250.0, turns=1.0, quiet=True)
    P("    if the rope made 1 turn: mu = %s" % F(math.log(400.0 / 35.0) / (2 * math.pi)))
    P("  A003: the rope's grip fixed by the preset, mu theta = ln(400/35) with 1.5 turns, so mu = %s" % F(rw3["mu"]))
    a3 = {}
    for Wg in (200.0, 400.0, 600.0):
        a3[Wg] = rope_grip("A003 weight %d N" % Wg, Wg, rw3["mu"], 1.5, 1.2, 0.020, 250.0)

    head("5. SOLVED PROBLEMS (SSOT 3.4)")
    P("  F07-P001 = plan W1: the preset block -> section 1 and 2; heat rates at 300 rev/min -> section 1")
    P("  F07-P002 = plan W2: the preset band -> section 3")
    P("  F07-P003 = plan W3: the rope brake -> section 4")
    P("  F07-P004 = plan P1: block brake, 60 N.m wanted, r 150 mm, mu 0.30, a/b/c 750/300/50 mm")
    p4a = block_pull("P004 ccw", 60.0, 0.75, 0.30, 0.05, 0.15, 0.30, +1)
    p4b = block_pull("P004 cw", 60.0, 0.75, 0.30, 0.05, 0.15, 0.30, -1)
    P("  F07-P005 = plan P2: band brake, 400 N.m wanted, r 250 mm, wrap 270 deg, mu 0.30, a 800, b 120 mm")
    p5a = band_pull("P005 lever end slack", 400.0, 0.8, 0.12, 0.25, 0.30, 270.0, -1)
    p5b = band_pull("P005 lever end tight", 400.0, 0.8, 0.12, 0.25, 0.30, 270.0, +1)
    P("    ratio exp(0.3 x 270 deg) = %s" % F(math.exp(0.3 * 270 * DEG)))
    P("  F07-P006 = plan P3: rope brake 650 N / 48 N, drum 1.5 m, rope 25 mm, 180 rev/min; 1 turn")
    p6 = rope("P006", 650.0, 48.0, 1.5, 0.025, 180.0, turns=1.0)
    P("  F07-P007 (new): block brake F 100 N, a 700, b 250, c 80, r 150 mm, mu 0.40, both directions; self-grip; c raised to 600 mm")
    p7a = block("P007 ccw", 100.0, 0.7, 0.25, 0.08, 0.15, 0.40, +1, 0.0)
    p7b = block("P007 cw", 100.0, 0.7, 0.25, 0.08, 0.15, 0.40, -1, 0.0)
    p7l = lock("P007", 0.25, 0.15, 0.40, +1)
    P("    mu at which c = 80 mm would grip by itself: b / c = %s" % F(0.25 / 0.08))
    p7c = block("P007 c 600 ccw", 100.0, 0.7, 0.25, 0.60, 0.15, 0.40, +1, 0.0)
    p7z = block("P007 c 0", 100.0, 0.7, 0.25, 0.0, 0.15, 0.40, +1, 0.0, quiet=True)
    P("    c = 0: N %s N, torque %s N.m; at c = 600 mm the torque is %s times as large" % (F(p7z["N"]), F(p7z["M"]), F(p7c["M"] / p7z["M"])))
    p7m = block("P007 c 600 mu 0.42 ccw", 100.0, 0.7, 0.25, 0.60, 0.15, 0.42, +1, 0.0)
    P("  working tables (4 s.f.): see the lines above; mu c for the preset block = %s m" % F(0.35 * 0.04))

    head("6. ASSESSMENT ITEMS (SSOT 3.5) and the values of their common slips")
    P("  F07-P101 block, drum clockwise: F 200 N, a 800, b 300, c 60, r 200 mm, mu 0.30, 400 rev/min")
    q1 = block("P101", 200.0, 0.8, 0.30, 0.06, 0.20, 0.30, -1, 400.0)
    q1s = block("P101 slip: counter-clockwise formula", 200.0, 0.8, 0.30, 0.06, 0.20, 0.30, +1, 400.0, quiet=True)
    P("    slip (friction taken as helping): N %s N, torque %s N.m" % (F(q1s["N"]), F(q1s["M"])))
    P("  F07-P102 block, 45 N.m wanted, r 180 mm, mu 0.35, a 600, b 250, c 50 mm, drum counter-clockwise; and clockwise")
    q2a = block_pull("P102 ccw", 45.0, 0.6, 0.25, 0.05, 0.18, 0.35, +1)
    q2b = block_pull("P102 cw", 45.0, 0.6, 0.25, 0.05, 0.18, 0.35, -1)
    P("    slip ignoring friction's moment (c = 0): pull %s N" % F(a_block_pull(45.0, 0.6, 0.25, 0.0, 0.18, 0.35, +1)[1]))
    P("  F07-P103 block F 80 N, a 500, b 150, c 100, r 100 mm, mu 0.40: both directions; self-grip; new lining mu 0.60")
    q3a = block("P103 ccw", 80.0, 0.5, 0.15, 0.10, 0.10, 0.40, +1, 0.0)
    q3b = block("P103 cw", 80.0, 0.5, 0.15, 0.10, 0.10, 0.40, -1, 0.0)
    P("    ratio of normal forces ccw / cw = %s" % F(q3a["N"] / q3b["N"]))
    q3l = lock("P103", 0.15, 0.10, 0.40, +1)
    q3m = block("P103 mu 0.6 ccw", 80.0, 0.5, 0.15, 0.10, 0.10, 0.60, +1, 0.0)
    P("    mu at which c = 100 mm grips by itself: b / c = %s" % F(0.15 / 0.10))
    P("  F07-P104 block with the pivot 80 mm BELOW the rubbing face (c = -80 mm): F 120 N, a 600, b 200, r 150 mm, mu 0.30")
    q4a = block("P104 ccw", 120.0, 0.6, 0.20, -0.08, 0.15, 0.30, +1, 0.0)
    q4b = block("P104 cw", 120.0, 0.6, 0.20, -0.08, 0.15, 0.30, -1, 0.0)
    q4l = lock("P104", 0.20, 0.15, 0.30, -1)
    P("  F07-P105 band: F 150 N, a 600, b 120, r 250 mm, wrap 240 deg, mu 0.30, drum clockwise (lever end slack)")
    q5 = band("P105", 150.0, 0.6, 0.12, 0.25, 0.30, 240.0, -1, 0.0)
    q5s = band("P105 slip: lever end taken as tight", 150.0, 0.6, 0.12, 0.25, 0.30, 240.0, +1, 0.0, quiet=True)
    P("    slip (lever end tight): torque %s N.m; slip (degrees in the exponent): ratio exp(0.3 x 240) = %s" %
      (F(q5s["M"]), "%.6g" % math.exp(72.0)))
    P("  F07-P106 band: 300 N.m wanted, r 300 mm, wrap 210 deg, mu 0.25, a 900, b 100 mm; both directions")
    q6a = band_pull("P106 lever end slack", 300.0, 0.9, 0.1, 0.3, 0.25, 210.0, -1)
    q6b = band_pull("P106 lever end tight", 300.0, 0.9, 0.1, 0.3, 0.25, 210.0, +1)
    P("    ratio %s" % F(math.exp(0.25 * 210 * DEG)))
    P("  F07-P107 rope brake: dead weight 500 N, spring balance 60 N, drum 900 mm, rope 18 mm, 300 rev/min")
    q7 = rope("P107", 500.0, 60.0, 0.9, 0.018, 300.0)
    P("    slip using W only: %s W; slip using the diameter as the arm: %s W" %
      (F(500.0 * 0.459 * 300 * RPM), F(440.0 * 0.918 * 300 * RPM)))
    P("  F07-P108 rope brake: dead weight 300 N, spring balance 40 N, 2 turns; drum 500 mm, rope 10 mm, 600 rev/min")
    q8 = rope("P108", 300.0, 40.0, 0.5, 0.010, 600.0, turns=2.0)
    P("    slips: mu with turns in place of radians %s; with one turn %s" % (F(math.log(7.5) / 2.0), F(math.log(7.5) / (2 * math.pi))))

    head("7. BOUNDARY AND PROPERTY CASES (SSOT 2.6, 5.1)")
    P("  F07-F0 starter hand-check: tight 300 N, slack 100 N, r 0.2 m, 10 rad/s")
    P("    torque (T1 - T2) r = %.6f N.m (starter 40); power M omega = %.6f W (starter 400)" % ((300 - 100) * 0.2, (300 - 100) * 0.2 * 10.0))
    mu0 = math.log(3.0) / math.pi
    f0 = a_band_pull(40.0, 1.0, 1.0, 0.2, mu0, math.pi, -1)
    f0B = b_band(f0[2], 1.0, 1.0, 0.2, mu0, math.pi, -1, 10.0)
    agree("band starter case, torque (closed vs summed)", "F0", 40.0, f0B["M"])
    P("    as a model case (band, wrap 180 deg, mu = ln 3 / pi = %s, r 0.2 m, a = b = 1 m, lever end slack, 40 N.m wanted):"
      " T1 %s N, T2 %s N, pull %s N; heat at 10 rad/s %s W (summed %s W)" % (F(mu0), F(f0[0]), F(f0[1]), F(f0[2]), F(40.0 * 10.0), F(f0B["heat"])))
    P("  Smooth drum, mu = 0: block preset -> N %s N, torque %s; band preset -> ratio %s, torque %s" %
      (F(a_block(180.0, 0.6, 0.24, 0.04, 0.16, 0.0, +1, 0)["N"]), F(a_block(180.0, 0.6, 0.24, 0.04, 0.16, 0.0, +1, 0)["M"]),
       F(a_band(120.0, 0.5, 0.1, 0.2, 0.0, th, -1, 0)["ratio"]), F(a_band(120.0, 0.5, 0.1, 0.2, 0.0, th, -1, 0)["M"])))
    P("  No pull, F = 0: block preset ccw -> N %s, torque %s; band -> torque %s" %
      (F(a_block(0.0, 0.6, 0.24, 0.04, 0.16, 0.35, +1, 0)["N"]), F(a_block(0.0, 0.6, 0.24, 0.04, 0.16, 0.35, +1, 0)["M"]),
       F(a_band(0.0, 0.5, 0.1, 0.2, 0.25, th, -1, 0)["M"])))
    P("  Drum at rest, omega = 0: torques as section 1 (the most the brake can hold), heat rate 0")
    lim = 0.24 / 0.35
    P("  Self-grip boundary, preset block ccw: c = b/mu = %s m" % F(lim))
    for cc in (lim * (1 - 1e-6), lim * (1 - 1e-13), lim, lim * (1 + 1e-6)):
        A = a_block(180.0, 0.6, 0.24, cc, 0.16, 0.35, +1, 0.0)
        P("    c = %s m: arm %s m -> %s%s" % (F(cc), F(A["arm"]), A["state"], "" if A["N"] is None else ", N %s N" % F(A["N"])))
    P("    same heights with the drum clockwise: c = b/mu gives role opposes, N %s N" % F(a_block(180.0, 0.6, 0.24, lim, 0.16, 0.35, -1, 0)["N"]))
    P("  Property: mirror. Pivot below the face (c -> -c) with the drum reversed gives the same N (preset):")
    m1 = a_block(180.0, 0.6, 0.24, -0.04, 0.16, 0.35, -1, 0)["N"]
    P("    c = -40 mm, clockwise: N %s N; c = +40 mm, counter-clockwise: N %s N" % (F(m1), F(bccw["N"])))
    agree("mirror property (c, s) -> (-c, -s)", "preset", m1, bccw["N"])
    P("  Property: reversing the band's drum divides the torque by exp(mu theta) for the same pull (preset): %s / %s = %s" %
      (F(bdcw["M"]), F(bdccw["M"]), F(bdcw["M"] / bdccw["M"])))
    P("  Property: friction on the drum always opposes its rotation: sign of the signed torque times s")
    worst = 0.0
    ncases = 0
    for s in (+1, -1):
        for cm in (-300, -40, 0, 40, 300):
            A = a_block(180.0, 0.6, 0.24, cm / 1000.0, 0.16, 0.35, s, 0)
            if A["N"] is not None:
                B = b_block(180.0, 0.6, 0.24, cm / 1000.0, 0.16, 0.35, s, 0)
                worst = max(worst, B["signed"] * s)
                ncases += 1
        worst = max(worst, a_band(120.0, 0.5, 0.1, 0.2, 0.25, th, s, 0)["signed"] * s)
        ncases += 1
    P("    largest value of (signed torque x s) over %d cases: %s (never positive)" % (ncases, F(worst)))
    P("  Very small wrap: band preset with wrap 1e-6 deg: ratio %s, torque %s N.m" %
      (F(a_band(120.0, 0.5, 0.1, 0.2, 0.25, 1e-6 * DEG, -1, 0)["ratio"]), F(a_band(120.0, 0.5, 0.1, 0.2, 0.25, 1e-6 * DEG, -1, 0)["M"])))
    P("  Upper domain: block F 5000 N, a 3 m, b 0.01 m, c 0, r 1 m, mu 1, 500 rad/s")
    up = block("upper block", 5000.0, 3.0, 0.01, 0.0, 1.0, 1.0, +1, 500.0 / RPM)
    P("  Upper domain: band F 5000 N, a 3 m, b 0.005 m, r 1 m, mu 1, wrap 359 deg, lever end slack, 500 rad/s")
    upb = band("upper band", 5000.0, 3.0, 0.005, 1.0, 1.0, 359.0, -1, 500.0 / RPM)
    P("  Rope near equal readings: W 400 N, S 399.999 N, preset drum: torque %s N.m" % F(a_rope(400.0, 399.999, 1.2, 0.02, 0)["M"]))
    P("  Pivot inside the drum check (cross-field): b^2 + (c + r)^2 > r^2; preset %s > %s" % (F(0.24 ** 2 + 0.2 ** 2), F(0.16 ** 2)))
    P("    a pivot inside the drum: b 0.05, c -0.10, r 0.16 -> %s < %s (invalid)" % (F(0.05 ** 2 + 0.06 ** 2), F(0.16 ** 2)))
    P("  Scaling: torques scale with the pull; preset block ccw at 360 N: %s N.m (x2)" % F(a_block(360.0, 0.6, 0.24, 0.04, 0.16, 0.35, +1, 0)["M"]))

    head("8. ANSWER RULE (SSOT 3.6): |answer - expected| <= atol + rtol |expected|")
    TOL = {"force": (0.05, 0.01), "torque": (0.005, 0.01), "power": (0.5, 0.01), "length": (0.00005, 0.002),
           "ratio": (0.0005, 0.002), "coefficient": (0.0005, 0.005)}
    checks = [
        ("P101 torque printed", "torque", q1["M"], 30.19, True),
        ("P101 slip, friction taken as helping", "torque", q1["M"], q1s["M"], False),
        ("P101 heat rate printed (kW to 2 d.p.)", "power", q1["heat"], 1260.0, True),
        ("P102 pull printed", "force", q2a[1], 276.8, True),
        ("P102 slip, clockwise pull for the ccw drum", "force", q2a[1], q2b[1], False),
        ("P102 slip, friction's moment left out", "force", q2a[1], a_block_pull(45.0, 0.6, 0.25, 0.0, 0.18, 0.35, +1)[1], False),
        ("P103 normal-force ratio printed", "ratio", q3a["N"] / q3b["N"], 1.727, True),
        ("P103 self-grip height printed (m)", "length", q3l, 0.375, True),
        ("P104 cw torque printed", "torque", q4b["M"], 18.41, True),
        ("P104 slip, ccw torque given for cw", "torque", q4b["M"], q4a["M"], False),
        ("P105 torque printed", "torque", q5["M"], 471.3, True),
        ("P105 slip, lever end taken as tight", "torque", q5["M"], q5s["M"], False),
        ("P106 pull, lever end slack, printed", "force", q6a[2], 74.07, True),
        ("P106 slip, the two ends swapped", "force", q6a[2], q6b[2], False),
        ("P107 power printed (kW to 2 d.p.)", "power", q7["P"], 6340.0, True),
        ("P107 slip, rope thickness left out", "power", q7["P"], q7["Pthin"], False),
        ("P107 slip, W in place of W - S", "power", q7["P"], 500.0 * 0.459 * 300 * RPM, False),
        ("P108 mu printed", "coefficient", q8["mu"], 0.1603, True),
        ("P108 slip, one turn in place of two", "coefficient", q8["mu"], math.log(7.5) / (2 * math.pi), False),
        ("P108 power printed (kW to 2 d.p.)", "power", q8["P"], 4170.0, True),
    ]
    good = 0
    for name, kind, exp, ans, want in checks:
        at, rt = TOL[kind]
        got = accept(exp, ans, at, rt)
        good += 1 if got == want else 0
        P("    %-45s expected %s, answer %s: %s (%s)" % (name, "%.6g" % exp, "%.6g" % ans, "accepted" if got else "rejected",
                                                        "as intended" if got == want else "NOT AS INTENDED"))
    P("    %d of %d checks behave as intended" % (good, len(checks)))

    head("9. LARGEST DISAGREEMENT BETWEEN ROUTES, PER QUANTITY (relative to the larger value)")
    worstq = {}
    for q, case, dd in ROWS:
        if q not in worstq or dd > worstq[q][0]:
            worstq[q] = (dd, case)
    for q, (dd, case) in worstq.items():
        P("    %.2e  %s  [worst at: %s]" % (dd, q, case))
    P("    %d comparisons in %d quantities" % (len(ROWS), len(worstq)))

    head("10. AGREEMENT WITH THE CHAPTER OUTPUT (chapters/CH05-friction-drives/reference/ch05_reference_output.txt)")
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "..", "..", "chapters", "CH05-friction-drives", "reference",
                        "ch05_reference_output.txt")
    with open(path, encoding="utf-8") as fh:
        lines = fh.read().split("\n")
    rows = [(206, "%.3f", bccw["N"]), (206, "%.4f", bccw["M"]), (206, "%.4f", bccw["signed"]),
            (207, "%.3f", bcw["N"]), (207, "%.4f", bcw["M"]), (207, "+%.4f", bcw["signed"]),
            (208, "%.4f", bccw["M"] / bcw["M"]), (209, "%.3f", b0["N"]), (209, "%.4f", b0["M"]),
            (210, "%.2f", lim * 1e3)]
    for ln, cm in ((211, 200), (212, 400), (213, 600)):
        A = sweep[(cm, +1)]
        rows += [(ln, "%.2f", A["N"]), (ln, "%.3f", A["M"]), (ln, "%.3f", A["M"] / b0["M"])]
    rows += [(215, "%.5f", bdcw["ratio"]), (215, "%.3f", bdcw["T1"]), (215, "%.3f", bdcw["T2"]), (215, "%.4f", bdcw["M"]),
             (216, "%.3f", bdccw["T1"]), (216, "%.3f", bdccw["T2"]), (216, "%.4f", bdccw["M"]),
             (217, "%.3f", bp_cw[2]), (217, "%.3f", bp_ccw[2]),
             (219, "%.3f", p4a[0]), (219, "%.3f", p4a[1]), (220, "%.3f", p4b[1]),
             (221, "%.5f", p5a[0] / p5a[1]), (221, "%.3f", p5a[0] - p5a[1]), (221, "%.3f", p5a[0]), (221, "%.3f", p5a[1]),
             (222, "%.3f", p5a[2]), (222, "%.3f", p5b[2]),
             (223, "%.3f", rw3["M"]), (223, "%.2f", rw3["P"]), (223, "%.2f", rw3["Pthin"]),
             (224, "%.4f", math.log(400.0 / 35.0) / (2 * math.pi)), (225, "%.4f", rw3["mu"]),
             (226, "%.3f", p6["M"]), (226, "%.2f", p6["P"]), (226, "%.2f", p6["Pthin"]), (227, "%.4f", p6["mu"]),
             (229, "%.6f", 40.0), (229, "%.6f", 400.0)]
    bad = check_chapter(lines, rows)
    P("    %d of %d cited values print the same digits in the chapter output" % (len(rows) - bad, len(rows)))
    P("end of output")
