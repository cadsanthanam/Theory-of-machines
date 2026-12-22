#!/usr/bin/env python3
"""Chapter 6 draft plan (Dynamics, D01 to D06): independent reference numbers and fixture proposal.

Python 3.11 standard library only. Nothing here imports, reads or copies the application's code.
Every fixture is computed by two methods that share no formula where the physics allows it,
and the two must agree within the tolerance printed beside them.

    py ch06_reference.py            print the report
    py ch06_reference.py --write    write fixtures.json and ch06_reference_output.txt beside this file
    py ch06_reference.py --check    recompute everything and compare with fixtures.json; exit 0 only if equal

Status: DRAFT PROPOSAL. Every number is newly authored for this plan. None comes from the lecture
notes, a textbook or the application. fixtures.json is a proposal for the six topic specifications,
not an approved fixture set.

Convention D-xy-ccw-v1 (extends K-xy-ccw-v1 of Chapter 2): crank shaft O at the origin, the stroke line
is the x axis pointing from O to the piston, y at right angles to it, crank angle theta counter-clockwise
from the extended stop (piston farthest from O). Torque on the crank is positive counter-clockwise.
Forces named "toward the crank shaft" are positive in the -x direction and say so in their names.
SI units throughout: m, kg, s, N, N m, J, rad, rad/s.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
FIXTURE_FILE = HERE / "fixtures.json"
OUTPUT_FILE = HERE / "ch06_reference_output.txt"

DEG = math.pi / 180.0
TAU = 2.0 * math.pi
G0 = 9.80665  # standard gravity, m/s2
RPM = TAU / 60.0  # rad/s per rev/min

# Ranges of the existing owner models that D01 would consume (read in topics/M04-*/model.ts and
# topics/K02-*/model.ts at 2f8ea5d). Repeated here as plain numbers; no code is shared.
R_RANGE = (0.02, 0.12)
L_RANGE = (0.04, 0.30)
OMEGA_MAX = 1000.0

REPORT: list[str] = []
FIXTURES: list[dict] = []
FAILS: list[str] = []
WORST: dict[str, float] = {}


def out(line: str = "") -> None:
    REPORT.append(line)


def head(title: str) -> None:
    out("=" * 100)
    out(title)


class Fx:
    """One proposed fixture: inputs, expected status and outputs, and the method agreements behind it."""

    def __init__(self, fid: str, topic: str, purpose: str, inputs: dict, status: str = "valid"):
        self.d = {"id": fid, "topic": topic, "purpose": purpose, "inputsSI": inputs,
                  "expected": {"status": status, "outputsSI": {}, "diagnostics": []}, "agreement": []}

    def agree(self, quantity: str, a: float, b: float, tol: float, kind: str, scale: float | None = None,
              methods: str = "") -> float:
        s = scale if scale is not None else max(abs(a), abs(b))
        s = max(s, 1e-300)
        rel = abs(a - b) / s
        ok = rel <= tol
        WORST[kind] = max(WORST.get(kind, 0.0), rel)
        self.d["agreement"].append({"quantity": quantity, "methods": methods, "tolerance": tol,
                                    "scale": "natural" if scale is not None else "value", "pass": ok})
        out(f"    agree {quantity:<34s} A={a:+.12e}  B={b:+.12e}  rel={rel:.2e}  tol={tol:.0e}  {'PASS' if ok else 'FAIL'}")
        if not ok:
            FAILS.append(f"{self.d['id']}: {quantity} methods differ by {rel:.3e} (tolerance {tol:.0e})")
        return rel

    def put(self, **outputs) -> "Fx":
        self.d["expected"]["outputsSI"].update(outputs)
        return self

    def diag(self, code: str, message: str, fields: list[str]) -> "Fx":
        self.d["expected"]["diagnostics"].append({"code": code, "message": message, "fields": fields})
        return self

    def note(self, text: str) -> "Fx":
        self.d["note"] = text
        return self

    def done(self) -> dict:
        FIXTURES.append(self.d)
        return self.d


def undefined(status: str, reason: str) -> dict:
    """A quantity that has no value in this state (master S2 Numeric with a failure status)."""
    return {"valueSI": None, "status": status, "reason": reason}


# ----------------------------------------------------------------------------------------------------
# Numerical tools
# ----------------------------------------------------------------------------------------------------

def simpson(f, a: float, b: float, n: int) -> float:
    if n % 2:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4.0 if i % 2 else 2.0) * f(a + i * h)
    return s * h / 3.0


def bisect(f, a: float, b: float, fa: float | None = None) -> float:
    fa = f(a) if fa is None else fa
    for _ in range(200):
        m = 0.5 * (a + b)
        fm = f(m)
        if fm == 0.0 or (b - a) <= 4e-16 * max(1.0, abs(m)):
            return m
        if (fa < 0.0) != (fm < 0.0):
            b = m
        else:
            a, fa = m, fm
    return 0.5 * (a + b)


def roots(f, a: float, b: float, n: int = 3600) -> list[float]:
    """Sign changes of f on [a, b): uniform grid of n cells, then bisection (at most 200 halvings)."""
    xs: list[float] = []
    h = (b - a) / n
    x0, f0 = a, f(a)
    for i in range(1, n + 1):
        x1 = a + i * h
        f1 = f(x1)
        if f0 == 0.0:
            xs.append(x0)
        elif f1 != 0.0 and (f0 < 0.0) != (f1 < 0.0):
            xs.append(bisect(f, x0, x1, f0))
        x0, f0 = x1, f1
    return xs


def grid_energy(tnet, a: float, span: float, n: int) -> tuple[float, float, float]:
    """Cumulative energy on a uniform grid, Simpson's rule in every cell. Uses no root finding.
    Where the net torque changes sign inside a cell, the small triangle up to the crossing (found by
    straight-line interpolation between the two nodes) is added, so the error is third order in the cell width.
    Returns (max - min, closure E(a + span), largest |tnet| slope estimate)."""
    h = span / n
    e = emax = emin = 0.0
    f0 = tnet(a)
    slope = 0.0
    for i in range(n):
        x1 = a + (i + 1) * h
        fm, f1 = tnet(a + (i + 0.5) * h), tnet(x1)
        slope = max(slope, abs(f1 - f0) / h)
        if f0 * f1 < 0.0:
            tip = e + 0.5 * f0 * h * f0 / (f0 - f1)
            emax, emin = max(emax, tip), min(emin, tip)
        e += h / 6.0 * (f0 + 4.0 * fm + f1)
        emax, emin = max(emax, e), min(emin, e)
        f0 = f1
    return emax - emin, e, slope


def extrema(tnet, eint, a: float, span: float, n: int = 3600) -> dict:
    """Energy extremes of a periodic net torque with a closed-form integral eint(theta) (zero at a)."""
    cand = sorted(set([a] + roots(tnet, a, a + span, n)))
    vals = [(eint(t), t) for t in cand]
    emax, emin = max(v for v, _ in vals), min(v for v, _ in vals)
    near = 1e-9 * max(1.0, emax - emin)
    tmax = min(t for v, t in vals if emax - v <= near)   # the first of equal highest points
    tmin = min(t for v, t in vals if v - emin <= near)   # the first of equal lowest points
    return {"crossings": [t for t in cand if abs(tnet(t)) < 1e-6 * (1.0 + abs(emax - emin))],
            "eMax": emax, "thetaMax": tmax, "eMin": emin, "thetaMin": tmin, "dE": emax - emin,
            "candidates": vals}


def harmonic(t0: float, terms: list[tuple[int, float, float]], span: float):
    """T = t0 + sum(a cos(k W th) + b sin(k W th)), W = 2 pi / span. Returns T and the integral of T - t0 from 0."""
    w = TAU / span

    def torque(th: float) -> float:
        return t0 + sum(a * math.cos(k * w * th) + b * math.sin(k * w * th) for k, a, b in terms)

    def excess(th: float) -> float:
        return sum((a * math.sin(k * w * th) - b * (math.cos(k * w * th) - 1.0)) / (k * w) for k, a, b in terms)

    return torque, excess


def poly_eval(verts: list[tuple[float, float]], th: float) -> float:
    for (t0, y0), (t1, y1) in zip(verts, verts[1:]):
        if t1 > t0 and t0 <= th <= t1:
            return y0 + (y1 - y0) * (th - t0) / (t1 - t0)
    raise ValueError("angle outside the polyline")


def poly_fluct(verts: list[tuple[float, float]], load: float | None = None) -> dict:
    """Exact work, mean and energy extremes of a piecewise-linear torque curve (jumps are repeated angles)."""
    span = verts[-1][0] - verts[0][0]
    work = sum((t1 - t0) * (y0 + y1) / 2.0 for (t0, y0), (t1, y1) in zip(verts, verts[1:]))
    mean = work / span
    ld = mean if load is None else load
    e = 0.0
    pts = [(verts[0][0], 0.0)]
    crossings = []
    for (t0, y0), (t1, y1) in zip(verts, verts[1:]):
        a0, a1, d = y0 - ld, y1 - ld, t1 - t0
        if d > 0.0 and a0 * a1 < 0.0:
            tc = t0 + d * a0 / (a0 - a1)
            pts.append((tc, e + 0.5 * a0 * (tc - t0)))
            crossings.append(tc)
        elif d == 0.0 and a0 * a1 < 0.0:
            crossings.append(t0)
        elif a1 == 0.0 and d > 0.0:
            crossings.append(t1)
        e += 0.5 * (a0 + a1) * d
        pts.append((t1, e))
    emax, tmax = max((v, t) for t, v in pts)
    emin, tmin = min((v, t) for t, v in pts)
    return {"work": work, "mean": mean, "load": ld, "closure": e, "eMax": emax, "thetaMax": tmax,
            "eMin": emin, "thetaMin": tmin, "dE": emax - emin, "crossings": sorted(set(crossings)), "points": pts}


def rk4_march(tnet, inertia: float, th_a: float, th_b: float, w_a: float, dt: float, exact=None) -> dict:
    """Time-stepped equation of motion I dw/dt = tnet(theta), dtheta/dt = w, from th_a until th_b or a stall.
    The last step is shortened by bisection so that the march lands on th_b (or on w = 0)."""

    def step(th: float, w: float, h: float) -> tuple[float, float]:
        k1t, k1w = w, tnet(th) / inertia
        k2t, k2w = w + 0.5 * h * k1w, tnet(th + 0.5 * h * k1t) / inertia
        k3t, k3w = w + 0.5 * h * k2w, tnet(th + 0.5 * h * k2t) / inertia
        k4t, k4w = w + h * k3w, tnet(th + h * k3t) / inertia
        return th + h / 6.0 * (k1t + 2 * k2t + 2 * k3t + k4t), w + h / 6.0 * (k1w + 2 * k2w + 2 * k3w + k4w)

    th, w, t = th_a, w_a, 0.0
    wmax = wmin = w
    dev = 0.0
    for _ in range(50_000_000):
        th1, w1 = step(th, w, dt)
        if w1 <= 0.0:  # stall inside this step: land on w = 0
            s = bisect(lambda q: step(th, w, q * dt)[1], 0.0, 1.0, w)
            th1, w1 = step(th, w, s * dt)
            return {"stalled": True, "theta": th1, "omega": 0.0, "time": t + s * dt, "wMax": wmax, "wMin": 0.0, "dev": dev}
        if th1 >= th_b:
            s = bisect(lambda q: step(th, w, q * dt)[0] - th_b, 0.0, 1.0, th - th_b) if th1 > th_b else 1.0
            th1, w1 = step(th, w, s * dt)
            wmax, wmin = max(wmax, w1), min(wmin, w1)
            return {"stalled": False, "theta": th1, "omega": w1, "time": t + s * dt, "wMax": wmax, "wMin": wmin, "dev": dev}
        th, w, t = th1, w1, t + dt
        wmax, wmin = max(wmax, w), min(wmin, w)
        if exact is not None:
            dev = max(dev, abs(w - exact(th)))
    raise RuntimeError("march did not finish")


# ----------------------------------------------------------------------------------------------------
# Slider-crank kinematics, written here from the loop geometry (not from the application)
# ----------------------------------------------------------------------------------------------------

def sc_x(r: float, l: float, th: float) -> float:
    s = r * math.sin(th)
    return r * math.cos(th) + math.sqrt(l * l - s * s)


def sc_d1(r: float, l: float, th: float) -> float:
    """dx/dtheta, exact."""
    s = math.sqrt(l * l - (r * math.sin(th)) ** 2)
    return -r * math.sin(th) - r * r * math.sin(th) * math.cos(th) / s


def sc_d2(r: float, l: float, th: float) -> float:
    """d2x/dtheta2, exact."""
    n = l / r
    s2 = math.sin(th) ** 2
    return -r * (math.cos(th) + (n * n * math.cos(2 * th) + s2 * s2) / (n * n - s2) ** 1.5)


def sc_d1_short(r: float, l: float, th: float) -> float:
    return -r * (math.sin(th) + math.sin(2 * th) / (2.0 * l / r))


def sc_d2_short(r: float, l: float, th: float) -> float:
    return -r * (math.cos(th) + math.cos(2 * th) / (l / r))


def sc_d1_num(r: float, l: float, th: float, h: float = 1e-3) -> float:
    f = lambda q: sc_x(r, l, q)
    return (-f(th + 2 * h) + 8 * f(th + h) - 8 * f(th - h) + f(th - 2 * h)) / (12 * h)


def sc_d2_num(r: float, l: float, th: float, h: float = 1e-3) -> float:
    f = lambda q: sc_x(r, l, q)
    return (-f(th + 2 * h) + 16 * f(th + h) - 30 * f(th) + 16 * f(th - h) - f(th - 2 * h)) / (12 * h * h)


def worst_short_share(r: float, l: float, which: str) -> tuple[float, float]:
    """Largest error of the two-harmonic form over a turn, as a share of r (so of r w for speed, r w2 for acceleration)."""
    ex, sh = (sc_d2, sc_d2_short) if which == "acc" else (sc_d1, sc_d1_short)
    f = lambda t: abs(ex(r, l, t) - sh(r, l, t)) / r
    best, tb = 0.0, 0.0
    for i in range(3600):
        t = TAU * i / 3600
        if f(t) > best:
            best, tb = f(t), t
    g = (math.sqrt(5) - 1) / 2
    a, b = tb - TAU / 3600, tb + TAU / 3600
    for _ in range(200):
        c, d = b - g * (b - a), a + g * (b - a)
        if f(c) > f(d):
            b = d
        else:
            a = c
    t = 0.5 * (a + b)
    return max(best, f(t)), t


# ----------------------------------------------------------------------------------------------------
# D01: forces and torque of the slider-crank
# ----------------------------------------------------------------------------------------------------

def d01_check_inputs(r, l, m, omega, gas, beta_deg) -> tuple[str, list[dict]]:
    diags = []
    if not all(isinstance(v, (int, float)) and math.isfinite(v) for v in (r, l, m, omega, gas, beta_deg)):
        diags.append({"code": "D01.not-finite", "message": "Every input must be a finite number.", "fields": []})
        return "invalid-input", diags
    if not (R_RANGE[0] <= r <= R_RANGE[1]):
        diags.append({"code": "D01.crank-out-of-range", "message": "Crank from 20 to 120 mm.", "fields": ["crankRadiusM"]})
    if not (L_RANGE[0] <= l <= L_RANGE[1]):
        diags.append({"code": "D01.rod-out-of-range", "message": "Rod from 40 to 300 mm.", "fields": ["rodLengthM"]})
    if not (l > r):
        diags.append({"code": "D01.rod-not-longer-than-crank",
                      "message": "The rod must be longer than the crank for the crank to turn right round.",
                      "fields": ["rodLengthM", "crankRadiusM"]})
    if m < 0.0:
        diags.append({"code": "D01.mass-negative", "message": "The reciprocating mass cannot be negative.", "fields": ["reciprocatingMassKg"]})
    if not (0.0 <= omega <= OMEGA_MAX):
        diags.append({"code": "D01.speed-out-of-range", "message": "Crank speed from 0 to 1000 rad/s, counter-clockwise.", "fields": ["crankSpeedRadS"]})
    if beta_deg not in (-90, 0, 90):
        diags.append({"code": "D01.orientation-unsupported", "message": "Horizontal, or vertical with the cylinder above or below the shaft.", "fields": ["strokeElevationDeg"]})
    return ("invalid-input" if diags else "valid"), diags


def d01_point(r, l, m, omega, gas, beta_deg, th) -> dict:
    """All forces at one crank angle. gas = net gas load on the piston, positive toward the crank shaft."""
    x, x1, x2 = sc_x(r, l, th), sc_d1(r, l, th), sc_d2(r, l, th)
    v, a = omega * x1, omega * omega * x2
    w_ax = m * G0 * math.sin(beta_deg * DEG)          # weight component toward the crank shaft
    f_inertia_x = -m * a                              # d'Alembert force on the piston, +x
    fx = -gas - w_ax + f_inertia_x                    # everything the piston passes to the rod, +x
    fp = -fx                                          # piston effort, positive toward the crank shaft
    # Method A: statics with vectors. Rod is a two-force member (no rod mass), ideal pins, smooth wall.
    ax, ay = r * math.cos(th), r * math.sin(th)
    ux, uy = (x - ax) / l, (0.0 - ay) / l             # unit vector from crank pin A to piston pin B
    q = -fx / ux                                      # rod force, compression positive (x balance of the piston)
    wall_y = -q * uy                                  # wall force on the piston, +y (y balance of the piston)
    fax, fay = -q * ux, -q * uy                       # rod force on the crank pin
    torque_a = ax * fay - ay * fax                    # moment about O, counter-clockwise positive
    ft = fax * (-math.sin(th)) + fay * math.cos(th)   # along the crank pin's path, counter-clockwise positive
    fr = -(fax * math.cos(th) + fay * math.sin(th))   # along the crank toward the shaft
    # Method B: virtual work. Power into the crank = piston effort times piston speed toward the shaft.
    torque_b = fp * (-v) / omega if omega > 0.0 else fp * (-x1)
    # Method C: virtual work with the speed ratio taken numerically from displacement.
    torque_c = fp * (-sc_d1_num(r, l, th))
    # Method D: the angle form. phi is the rod's slant to the stroke line.
    phi = math.asin(r * math.sin(th) / l)
    q_d, wall_d = fp / math.cos(phi), fp * math.tan(phi)
    ft_d, fr_d = fp * math.sin(th + phi) / math.cos(phi), fp * math.cos(th + phi) / math.cos(phi)
    # Two-harmonic (approximate) hand form.
    a_s = omega * omega * sc_d2_short(r, l, th)
    fp_s = gas + w_ax + m * a_s
    torque_s = fp_s * (-sc_d1_short(r, l, th))
    return {"x": x, "x1": x1, "x2": x2, "v": v, "a": a, "aNum": omega * omega * sc_d2_num(r, l, th),
            "weightAx": w_ax, "inertiaX": f_inertia_x, "fp": fp, "q": q, "wall": wall_y, "ft": ft, "fr": fr,
            "torqueA": torque_a, "torqueB": torque_b, "torqueC": torque_c, "phi": phi,
            "qD": q_d, "wallD": wall_d, "ftD": ft_d, "frD": fr_d,
            "aShort": a_s, "fpShort": fp_s, "torqueShort": torque_s}


def d01_outputs(p: dict) -> dict:
    return {"pistonPositionM": p["x"], "pistonVelocityMS": p["v"], "pistonAccelerationMS2": p["a"],
            "inertiaForceAwayFromShaftN": p["inertiaX"], "weightTowardShaftN": p["weightAx"],
            "pistonEffortTowardShaftN": p["fp"], "rodForceCompressionN": p["q"], "wallForceOnPistonYN": p["wall"],
            "crankPinEffortN": p["ft"], "crankRadialForceTowardShaftN": p["fr"], "crankTorqueNm": p["torqueA"],
            "rodSlantRad": p["phi"],
            "approxTwoHarmonic": {"pistonAccelerationMS2": p["aShort"], "pistonEffortTowardShaftN": p["fpShort"],
                                  "crankTorqueNm": p["torqueShort"]}}


def d01_agreements(fx: Fx, p: dict, r: float, omega: float, force_scale: float) -> None:
    ts = max(force_scale * r, 1e-12)
    fx.agree("crank torque: statics vs virtual work", p["torqueA"], p["torqueB"], 1e-12, "closed form", ts,
             "A vector statics; B piston effort x piston speed / crank speed")
    fx.agree("crank torque: statics vs numeric ratio", p["torqueA"], p["torqueC"], 1e-8, "finite difference", ts,
             "A vector statics; C five-point difference of displacement")
    fx.agree("rod force: vectors vs angle form", p["q"], p["qD"], 1e-12, "closed form", force_scale)
    fx.agree("wall force: vectors vs angle form", p["wall"], p["wallD"], 1e-12, "closed form", force_scale)
    fx.agree("crank-pin effort: vectors vs angle form", p["ft"], p["ftD"], 1e-12, "closed form", force_scale)
    fx.agree("radial force: vectors vs angle form", p["fr"], p["frD"], 1e-12, "closed form", force_scale)
    if omega > 0.0:
        fx.agree("piston acceleration: closed form vs 2nd difference", p["a"], p["aNum"], 1e-7,
                 "finite difference", r * omega * omega,
                 "A exact closed form; B five-point second difference of displacement, h = 1e-3 rad")


def d01_reversal(r, l, m, gas, beta_deg, th) -> dict | float:
    """Crank speed at which the piston effort at this angle is zero, if there is one."""
    static = gas + m * G0 * math.sin(beta_deg * DEG)
    x2 = sc_d2(r, l, th)
    if m <= 0.0:
        return undefined("infeasible", "With no reciprocating mass there is no inertia force, so no speed reverses the piston effort.")
    if static == 0.0:
        return undefined("infeasible", "The gas load and weight already cancel here, so the piston effort is zero at rest and no speed above zero restores that.")
    ratio = -static / (m * x2) if x2 != 0.0 else float("inf")
    if not (ratio > 0.0) or not math.isfinite(ratio):
        return undefined("infeasible", "At this crank angle the inertia force acts with the gas load and weight, so no speed reverses the piston effort.")
    return math.sqrt(ratio)


ENGINE = dict(r=0.040, l=0.140, m=0.8, omega=100.0, gas=1200.0, beta=0)  # the D01 preset proposed in the plan


def block_d01() -> None:
    head("D01 Slider-crank forces and torque")
    e = ENGINE
    r, l, m, w, gas = e["r"], e["l"], e["m"], e["omega"], e["gas"]

    # D01-F0: the starter specification's hand-check.
    out("[D01-F0] starter hand-check: r = 0.05 m, theta = 90 deg, 1000 N on the piston away from the shaft")
    fx = Fx("D01-F0", "D01", "Starter hand-check, recomputed: a 1000 N push away from the shaft at the quarter turn",
            {"crankRadiusM": 0.05, "rodLengthM": 0.2, "reciprocatingMassKg": 0.0, "crankSpeedRadS": 0.0,
             "gasLoadTowardShaftN": -1000.0, "strokeElevationDeg": 0, "crankAngleRad": 90 * DEG})
    p = d01_point(0.05, 0.2, 0.0, 0.0, -1000.0, 0, 90 * DEG)
    d01_agreements(fx, p, 0.05, 0.0, 1000.0)
    fx.agree("speed ratio dx/dtheta at 90 deg", p["x1"], -0.05, 1e-12, "closed form", 0.05)
    out(f"    dx/dtheta = {p['x1']:+.6f} m/rad; crank torque = {p['torqueA']:+.6f} N m (starter states -50 N m): {'confirmed' if abs(p['torqueA'] + 50) < 1e-9 else 'NOT confirmed'}")
    fx.put(**d01_outputs(p)).done()

    # D01-F1: the preset through the outward stroke.
    out(f"[D01-F1] preset engine rig: r = {r*1e3:.0f} mm, l = {l*1e3:.0f} mm (n = {l/r:.2f}), m_R = {m} kg, {w:.0f} rad/s, gas load {gas:.0f} N toward the shaft, horizontal")
    out(f"    r w2 = {r*w*w:.2f} m/s2; inertia force scale m r w2 = {m*r*w*w:.2f} N")
    out("    theta   x(mm)    v(m/s)    a(m/s2)   F_I(N)   F_P(N)   F_Q(N)   F_N(N)   F_T(N)   F_R(N)   T(N m)  | short: a(m/s2)  F_P(N)  T(N m)")
    for deg in (0, 30, 60, 90, 120, 150, 180):
        th = deg * DEG
        p = d01_point(r, l, m, w, gas, 0, th)
        out(f"    {deg:5d}  {p['x']*1e3:7.3f}  {p['v']:+8.4f}  {p['a']:+9.3f}  {p['inertiaX']:+8.2f} {p['fp']:+8.2f} {p['q']:+8.2f} {p['wall']+0.0:+8.2f} {p['ft']+0.0:+8.2f} {p['fr']:+8.2f} {p['torqueA']+0.0:+8.3f} | {p['aShort']:+9.3f} {p['fpShort']:+8.2f} {p['torqueShort']:+8.3f}")
        fx = Fx(f"D01-F1-{deg:03d}", "D01", f"Preset engine rig at {deg} deg, steady speed, gas load toward the shaft",
                {"crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "crankSpeedRadS": w,
                 "gasLoadTowardShaftN": gas, "strokeElevationDeg": 0, "crankAngleRad": th})
        d01_agreements(fx, p, r, w, gas)
        fx.put(**d01_outputs(p)).done()

    # Where the torque of a constant piston effort peaks: the zero of d2x/dtheta2 (the K02 peak-speed angle).
    th_pk = bisect(lambda t: sc_d2(r, l, t), 60 * DEG, 90 * DEG)
    ratio_pk = -sc_d1(r, l, th_pk)
    out(f"    torque arm -dx/dtheta is greatest at {th_pk/DEG:.3f} deg: {ratio_pk*1e3:.4f} mm = {ratio_pk/r:.5f} r (at 90 deg it is exactly r = {r*1e3:.0f} mm)")
    pk = max(((d01_point(r, l, m, w, gas, 0, i * TAU / 7200)["torqueA"], i * TAU / 7200) for i in range(3601)))
    out(f"    preset torque over the outward stroke is greatest at {pk[1]/DEG:.2f} deg: {pk[0]:.3f} N m (grid of 0.05 deg)")
    pk0 = max(((d01_point(r, l, m, 0.0, gas, 0, i * TAU / 7200)["torqueA"], i * TAU / 7200) for i in range(3601)))
    out(f"    with no inertia (w = 0) the same gas load gives at most {pk0[0]:.3f} N m at {pk0[1]/DEG:.2f} deg")

    out("    what-if table for the Experiment (preset, horizontal):")
    for ww in (0.0, 50.0, 100.0, 150.0, 200.0, 300.0):
        p0, p30, p75 = d01_point(r, l, m, ww, gas, 0, 0.0), d01_point(r, l, m, ww, gas, 0, 30 * DEG), d01_point(r, l, m, ww, gas, 0, th_pk)
        out(f"      {ww:5.0f} rad/s: at the extended stop inertia force {p0['inertiaX']:+9.2f} N, piston effort {p0['fp']:+9.2f} N; at 30 deg piston effort {p30['fp']:+9.2f} N, torque {p30['torqueA']:+8.3f} N m; at {th_pk/DEG:.2f} deg torque {p75['torqueA']:+8.3f} N m")
    for gg in (0.0, 600.0, 1200.0, 2400.0):
        p90 = d01_point(r, l, m, w, gg, 0, 90 * DEG)
        out(f"      gas load {gg:6.0f} N at 100 rad/s, 90 deg: piston effort {p90['fp']:+9.2f} N, rod force {p90['q']:+9.2f} N, side thrust {abs(p90['wall']):8.2f} N, torque {p90['torqueA']:+8.3f} N m")

    # D01-F2: short-form error.
    out("[D01-F2] two-harmonic (short) forms against exact, largest error over a turn")
    fx = Fx("D01-F2", "D01", "Largest error of the two-harmonic forms over a turn, as a share of the natural scale",
            {"crankRadiusM": r, "rodToCrankRatios": [2.5, 3.5, 5.0]})
    table = {}
    for n in (2.5, 3.5, 5.0):
        sa, ta = worst_short_share(r, n * r, "acc")
        sv, tv = worst_short_share(r, n * r, "vel")
        out(f"    n = {n:.1f}: acceleration {100*sa:.3f} % of r w2 at {ta/DEG:.2f} deg; speed ratio {100*sv:.3f} % of r at {tv/DEG:.2f} deg")
        table[f"n{n}"] = {"accelerationShareOfRw2": sa, "speedRatioShareOfR": sv}
    tmax = max(abs(d01_point(r, l, m, w, gas, 0, i * TAU / 3600)["torqueA"]) for i in range(1801))
    terr = max(abs(d01_point(r, l, m, w, gas, 0, i * TAU / 3600)["torqueA"] - d01_point(r, l, m, w, gas, 0, i * TAU / 3600)["torqueShort"]) for i in range(1801))
    out(f"    preset torque, outward stroke: largest |short - exact| = {terr:.4f} N m = {100*terr/tmax:.3f} % of the largest torque {tmax:.3f} N m")
    fx.put(byRatio=table, presetTorqueErrorNm=terr, presetTorqueErrorShareOfPeak=terr / tmax)
    fx.note("The acceleration shares reproduce the 3.64 %, 1.24 % and 0.41 % quoted in the K06 specification, which were computed by a different script.").done()

    # D01-F3: vertical engine, pressure given.
    out("[D01-F3] vertical engine, cylinder above the shaft: r 60 mm, l 240 mm, m_R 1.5 kg, 900 rev/min, 40 deg, 0.70 MPa (gauge) on a 90 mm bore")
    r3, l3, m3, w3, th3 = 0.060, 0.240, 1.5, 900 * RPM, 40 * DEG
    gas3 = 0.70e6 * math.pi * 0.090 ** 2 / 4.0
    fx = Fx("D01-F3", "D01", "Vertical single-acting engine with the pressure given: weight adds to the piston effort",
            {"crankRadiusM": r3, "rodLengthM": l3, "reciprocatingMassKg": m3, "crankSpeedRadS": w3,
             "gasLoadTowardShaftN": gas3, "strokeElevationDeg": 90, "crankAngleRad": th3,
             "given": {"gaugePressurePa": 0.70e6, "boreM": 0.090}})
    p = d01_point(r3, l3, m3, w3, gas3, 90, th3)
    ph = d01_point(r3, l3, m3, w3, gas3, 0, th3)
    d01_agreements(fx, p, r3, w3, gas3)
    out(f"    w = {w3:.4f} rad/s; gas load = {gas3:.2f} N; weight = {m3*G0:.3f} N; a = {p['a']:+.3f} m/s2; inertia force = {p['inertiaX']:+.2f} N (+ is away from the shaft)")
    out(f"    F_P = {p['fp']:.2f} N; rod force = {p['q']:.2f} N; side thrust = {abs(p['wall']):.2f} N; crank-pin effort = {p['ft']:.2f} N; radial = {p['fr']:.2f} N; torque = {p['torqueA']:.3f} N m; rod slant = {p['phi']/DEG:.3f} deg")
    out(f"    same engine laid horizontal: F_P = {ph['fp']:.2f} N, torque = {ph['torqueA']:.3f} N m; short-form torque (vertical) = {p['torqueShort']:.3f} N m")
    fx.put(**d01_outputs(p)).done()

    # D01-F4: double-acting, both pressures and the piston rod.
    out("[D01-F4] horizontal double-acting: r 100 mm, l 300 mm, bore 150 mm, piston rod 30 mm, 0.50 MPa cover side, 0.10 MPa crank side, m_R 12 kg, 240 rev/min, 60 deg")
    r4, l4, m4, w4, th4 = 0.100, 0.300, 12.0, 240 * RPM, 60 * DEG
    a_cover = math.pi * 0.150 ** 2 / 4.0
    a_crank = math.pi * (0.150 ** 2 - 0.030 ** 2) / 4.0
    gas4 = 0.50e6 * a_cover - 0.10e6 * a_crank
    fx = Fx("D01-F4", "D01", "Double-acting cylinder: gas load from the two pressures and the piston-rod area",
            {"crankRadiusM": r4, "rodLengthM": l4, "reciprocatingMassKg": m4, "crankSpeedRadS": w4,
             "gasLoadTowardShaftN": gas4, "strokeElevationDeg": 0, "crankAngleRad": th4,
             "given": {"coverPressurePa": 0.50e6, "crankSidePressurePa": 0.10e6, "boreM": 0.150, "pistonRodM": 0.030}})
    p = d01_point(r4, l4, m4, w4, gas4, 0, th4)
    d01_agreements(fx, p, r4, w4, gas4)
    out(f"    cover area = {a_cover*1e6:.2f} mm2; crank-side area = {a_crank*1e6:.2f} mm2; gas load = {gas4:.2f} N; w = {w4:.4f} rad/s")
    out(f"    a = {p['a']:+.3f} m/s2; inertia force = {p['inertiaX']:+.2f} N; F_P = {p['fp']:.2f} N; rod force = {p['q']:.2f} N; side thrust = {abs(p['wall']):.2f} N; crank-pin effort = {p['ft']:.2f} N; torque = {p['torqueA']:.3f} N m")
    out(f"    short form: a = {p['aShort']:+.3f} m/s2, F_P = {p['fpShort']:.2f} N, torque = {p['torqueShort']:.3f} N m")
    fx.put(**d01_outputs(p), gasLoadFromPressuresN=gas4).done()

    # D01-F5: the speed at which the piston effort reverses.
    out("[D01-F5] speed at which the piston effort reverses")
    for fid, beta, deg, label in (("D01-F5a", 0, 0, "preset, horizontal, extended stop"),
                                  ("D01-F5b", 90, 0, "preset, vertical with the cylinder above, extended stop"),
                                  ("D01-F5c", -90, 0, "preset, vertical with the cylinder below, extended stop"),
                                  ("D01-F5d", 0, 60, "preset, horizontal, 60 deg"),
                                  ("D01-F5e", 0, 120, "preset, horizontal, 120 deg")):
        th = deg * DEG
        res = d01_reversal(r, l, m, gas, beta, th)
        fx = Fx(fid, "D01", f"Reversal speed: {label}",
                {"crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "gasLoadTowardShaftN": gas,
                 "strokeElevationDeg": beta, "crankAngleRad": th})
        if isinstance(res, dict):
            out(f"    {label}: no reversal speed (per-quantity status {res['status']}). d2x/dtheta2 = {sc_d2(r, l, th):+.6f} m")
            fx.put(reversalSpeedRadS=res)
        else:
            num = bisect(lambda q: d01_point(r, l, m, q, gas, beta, th)["fp"], 1e-6, 5000.0)
            fx.agree("reversal speed: closed form vs root of F_P(w)", res, num, 1e-10, "root finding")
            below, above = d01_point(r, l, m, 0.9 * res, gas, beta, th)["fp"], d01_point(r, l, m, 1.1 * res, gas, beta, th)["fp"]
            out(f"    {label}: {res:.4f} rad/s = {res/RPM:.1f} rev/min; F_P at 0.9x = {below:+.2f} N, at 1.1x = {above:+.2f} N")
            fx.put(reversalSpeedRadS=res, pistonEffortBelowN=below, pistonEffortAboveN=above)
            if res > OMEGA_MAX:
                fx.diag("D01.reversal-above-speed-limit", "The reversal speed is above the 1000 rad/s limit of the model.", ["crankSpeedRadS"])
        fx.done()

    # D01-F6: at rest.
    out("[D01-F6] crank at rest (w = 0): a static force analysis, no inertia force")
    fx = Fx("D01-F6", "D01", "Zero speed: proposed status valid, inertia force exactly zero",
            {"crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "crankSpeedRadS": 0.0,
             "gasLoadTowardShaftN": gas, "strokeElevationDeg": 0, "crankAngleRad": 30 * DEG})
    p = d01_point(r, l, m, 0.0, gas, 0, 30 * DEG)
    d01_agreements(fx, p, r, 0.0, gas)
    out(f"    30 deg: F_P = {p['fp']:.2f} N (equals the gas load), torque = {p['torqueA']:.3f} N m, inertia force = {p['inertiaX']:+.1f} N")
    fx.put(**d01_outputs(p)).diag("D01.static-case", "The crank is at rest, so there is no inertia force.", ["crankSpeedRadS"])
    fx.note("K02 velocitiesAt rejects a speed of zero, so D01 needs the speed ratio dx/dtheta from a unit-speed query or a new export. Alternative: return invalid-input as K02 does.").done()

    # D01-F7: invalid geometry and speed.
    out("[D01-F7] invalid inputs")
    for fid, rr, ll, ww, label in (("D01-F7a", 0.05, 0.04, 100.0, "rod 40 mm shorter than crank 50 mm"),
                                   ("D01-F7b", 0.05, 0.05, 100.0, "rod equal to crank, 50 mm"),
                                   ("D01-F7c", 0.15, 0.30, 100.0, "crank 150 mm, outside the 20 to 120 mm of the position model"),
                                   ("D01-F7d", 0.04, 0.14, 1200.0, "speed 1200 rad/s, above the 1000 rad/s of the velocity model"),
                                   ("D01-F7e", 0.04, 0.14, -100.0, "clockwise speed, not offered by this topic")):
        status, diags = d01_check_inputs(rr, ll, m, ww, gas, 0)
        fx = Fx(fid, "D01", f"Invalid input: {label}",
                {"crankRadiusM": rr, "rodLengthM": ll, "reciprocatingMassKg": m, "crankSpeedRadS": ww,
                 "gasLoadTowardShaftN": gas, "strokeElevationDeg": 0, "crankAngleRad": 30 * DEG}, status)
        fx.d["expected"]["diagnostics"] = diags
        out(f"    {label}: status {status}; codes {', '.join(d['code'] for d in diags)}")
        fx.done()

    # D01-F8: dead centres.
    out("[D01-F8] the two stops: a large piston effort and no torque")
    for fid, deg in (("D01-F8a", 0), ("D01-F8b", 180)):
        th = deg * DEG
        p = d01_point(r, l, m, w, gas, 0, th)
        fx = Fx(fid, "D01", f"Stop at {deg} deg: torque exactly zero while the piston effort is not",
                {"crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "crankSpeedRadS": w,
                 "gasLoadTowardShaftN": gas, "strokeElevationDeg": 0, "crankAngleRad": th})
        fx.agree("torque at the stop", p["torqueA"], 0.0, 1e-12, "closed form", gas * r)
        fx.agree("acceleration at the stop vs r w2 (1 +/- 1/n)", p["a"], -r * w * w * (1 + r / l) if deg == 0 else r * w * w * (1 - r / l), 1e-12, "closed form", r * w * w)
        out(f"    {deg:3d} deg: a = {p['a']:+.4f} m/s2, inertia force = {p['inertiaX']:+.3f} N, F_P = {p['fp']:+.3f} N, rod force = {p['q']:+.3f} N, torque = {p['torqueA']:+.2e} N m")
        fx.put(**d01_outputs(p)).done()

    # D01-F9: inertia torque over a turn does no net work.
    out("[D01-F9] inertia torque alone: its work from 0 to theta is -(1/2) m v2, and zero over a turn")
    fx = Fx("D01-F9", "D01", "Work of the inertia torque: closed form -(1/2) m v2 against quadrature",
            {"crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "crankSpeedRadS": w,
             "gasLoadTowardShaftN": 0.0, "strokeElevationDeg": 0})
    tin = lambda t: d01_point(r, l, m, w, 0.0, 0, t)["torqueA"]
    for deg in (60, 75, 180, 360):
        th = deg * DEG
        closed = -0.5 * m * (w * sc_d1(r, l, th)) ** 2
        quad = simpson(tin, 0.0, th, 4000)
        fx.agree(f"inertia work 0 to {deg} deg", closed, quad, 1e-9, "quadrature", 0.5 * m * (r * w) ** 2)
        out(f"    0 to {deg:3d} deg: closed {closed:+.6f} J, Simpson(4000) {quad:+.6f} J")
    ti_max = max((abs(tin(i * TAU / 3600)), i * TAU / 3600) for i in range(3600))
    out(f"    largest inertia torque in a turn: {ti_max[0]:.3f} N m at {ti_max[1]/DEG:.1f} deg; (1/2) m (r w)2 = {0.5*m*(r*w)**2:.3f} J")
    fx.put(inertiaWorkTo75DegJ=-0.5 * m * (w * sc_d1(r, l, 75 * DEG)) ** 2, inertiaWorkPerTurnJ=0.0,
           largestInertiaTorqueNm=ti_max[0]).done()


# ----------------------------------------------------------------------------------------------------
# Engine torque curve built from D01 with a gas-load schedule (used by D02, D03, D04, D05)
# ----------------------------------------------------------------------------------------------------

def engine_curve(r, l, m, omega, sched, span):
    """sched: list of (start, end, gas load toward the shaft) covering [0, span). Returns torque and its exact work integral."""

    def gas_at(th: float) -> float:
        t = th % span
        for a, b, g in sched:
            if a <= t < b:
                return g
        return sched[-1][2]

    def torque(th: float) -> float:
        fp = gas_at(th) + m * omega * omega * sc_d2(r, l, th)
        return -fp * sc_d1(r, l, th)

    def work(th: float) -> float:
        wk = -0.5 * m * (omega * sc_d1(r, l, th)) ** 2
        for a, b, g in sched:
            if th > a:
                wk += g * (sc_x(r, l, a) - sc_x(r, l, min(th, b)))
        return wk

    def gas_work(th: float) -> float:
        return work(th) + 0.5 * m * (omega * sc_d1(r, l, th)) ** 2

    return torque, work, gas_work


def double_acting(gas: float) -> list[tuple[float, float, float]]:
    return [(0.0, math.pi, gas), (math.pi, TAU, -gas)]


# ----------------------------------------------------------------------------------------------------
# D02: turning moment and energy
# ----------------------------------------------------------------------------------------------------

D02_PRESET = (1000.0, [(2, 0.0, 400.0), (4, -150.0, 0.0)])  # T = 1000 + 400 sin 2th - 150 cos 4th, N m


def d02_harmonic_case(fx: Fx, t0, terms, span, load=None, label="", work=None) -> dict:
    torque, excess = harmonic(t0, terms, span)
    ld = t0 if load is None else load
    tnet = lambda t: torque(t) - ld
    eint = lambda t: excess(t) + (t0 - ld) * t
    ex = extrema(tnet, eint, 0.0, span)
    work = t0 * span if work is None else work
    g1 = grid_energy(tnet, 0.0, span, 3600)
    g2 = grid_energy(tnet, 0.0, span, 7200)
    fx.agree("fluctuation of energy: analytic vs grid 3600", ex["dE"], g1[0], 1e-7, "quadrature", None,
             "A closed-form integral at the crossings; B cumulative Simpson on 3600 cells, no root finding")
    fx.agree("fluctuation of energy: analytic vs grid 7200", ex["dE"], g2[0], 1e-7, "quadrature")
    bound = g2[2] * (span / 7200) ** 2 / 4.0
    out(f"    {label}work per cycle = {work:.6f} J; mean = {work/span:.6f} N m; crossings at {', '.join(f'{c/DEG:.3f}' for c in ex['crossings'])} deg")
    out(f"    E max = {ex['eMax']:+.6f} J at {ex['thetaMax']/DEG:.3f} deg; E min = {ex['eMin']:+.6f} J at {ex['thetaMin']/DEG:.3f} deg; fluctuation = {ex['dE']:.6f} J; coefficient = {ex['dE']/work:.6f}")
    out(f"    grid 3600: {g1[0]:.9f} J; grid 7200: {g2[0]:.9f} J; bound without the in-cell triangle, 7200 cells = {bound:.2e} J; closure = {g2[1]:+.2e} J")
    ex.update(work=work, mean=work / span, torque=torque, tnet=tnet, eint=eint)
    return ex


def block_d02() -> None:
    head("D02 Turning moment and energy")

    out("[D02-F0] starter hand-check: T = 10 + 2 sin(theta) N m over one turn")
    fx = Fx("D02-F0", "D02", "Starter hand-check, recomputed", {"cycleSpanRad": TAU, "meanTorqueNm": 10.0,
            "harmonics": [{"order": 1, "cosNm": 0.0, "sinNm": 2.0}]})
    ex = d02_harmonic_case(fx, 10.0, [(1, 0.0, 2.0)], TAU)
    fx.agree("fluctuation vs starter value 4 J", ex["dE"], 4.0, 1e-12, "closed form")
    fx.agree("work vs starter value 20 pi J", ex["work"], 20 * math.pi, 1e-12, "closed form")
    out("    starter states mean 10 N m, work 20 pi J, fluctuation 4 J: confirmed")
    fx.put(workPerCycleJ=ex["work"], meanTorqueNm=ex["mean"], fluctuationOfEnergyJ=ex["dE"],
           coefficientOfFluctuationOfEnergy=ex["dE"] / ex["work"], energyMaxAtRad=ex["thetaMax"], energyMinAtRad=ex["thetaMin"]).done()

    t0, terms = D02_PRESET
    out("[D02-F1] preset: T = 1000 + 400 sin(2 theta) - 150 cos(4 theta) N m over one turn, load equal to the mean")
    fx = Fx("D02-F1", "D02", "Preset harmonic curve against a steady load equal to its mean",
            {"cycleSpanRad": TAU, "meanTorqueNm": t0, "harmonics": [{"order": k, "cosNm": a, "sinNm": b} for k, a, b in terms]})
    ex = d02_harmonic_case(fx, t0, terms, TAU)
    for val, th in ex["candidates"]:
        out(f"      E = {val:+10.4f} J at {th/DEG:8.3f} deg, T = {ex['torque'](th):9.3f} N m")
    samples = [(ex["torque"](i * TAU / 36000), i * TAU / 36000) for i in range(36000)]
    hi_v, lo_v = max(v for v, _ in samples), min(v for v, _ in samples)
    tpk = (hi_v, min(t for v, t in samples if hi_v - v < 1e-9))
    tlo = (lo_v, min(t for v, t in samples if v - lo_v < 1e-9))
    out(f"    largest torque {tpk[0]:.2f} N m first at {tpk[1]/DEG:.2f} deg; smallest {tlo[0]:.2f} N m first at {tlo[1]/DEG:.2f} deg; E at the largest torque = {ex['eint'](tpk[1]):+.3f} J")
    out("    what-if table for the Experiment (load always equal to the mean, 1000 N m):")
    for b2, a4 in ((400.0, -150.0), (200.0, -150.0), (600.0, -150.0), (400.0, 0.0), (400.0, -300.0)):
        tq, exs = harmonic(t0, [(2, 0.0, b2), (4, a4, 0.0)], TAU)
        e_ = extrema(lambda t: tq(t) - t0, exs, 0.0, TAU)
        out(f"      sin(2 theta) term {b2:.0f}, cos(4 theta) term {a4:+.0f} N m: fluctuation {e_['dE']:.3f} J, coefficient {e_['dE']/(t0*TAU):.5f}, energy highest at {e_['thetaMax']/DEG:.2f} deg, lowest at {e_['thetaMin']/DEG:.2f} deg")
    fx.put(workPerCycleJ=ex["work"], meanTorqueNm=ex["mean"], fluctuationOfEnergyJ=ex["dE"],
           coefficientOfFluctuationOfEnergy=ex["dE"] / ex["work"], energyMaxJ=ex["eMax"], energyMaxAtRad=ex["thetaMax"],
           energyMinJ=ex["eMin"], energyMinAtRad=ex["thetaMin"], crossingsRad=ex["crossings"]).done()

    out("[D02-F2] engine T = 1500 + 450 sin(3 theta) against a load T = 1500 + 180 sin(theta) N m")
    fx = Fx("D02-F2", "D02", "A load that varies too: crossings from sin2(theta) = 0.65",
            {"cycleSpanRad": TAU, "engine": {"meanTorqueNm": 1500.0, "harmonics": [{"order": 3, "cosNm": 0.0, "sinNm": 450.0}]},
             "load": {"meanTorqueNm": 1500.0, "harmonics": [{"order": 1, "cosNm": 0.0, "sinNm": 180.0}]}})
    ex = d02_harmonic_case(fx, 0.0, [(3, 0.0, 450.0), (1, 0.0, -180.0)], TAU, load=0.0, label="engine minus load: ", work=1500.0 * TAU)
    first = math.asin(math.sqrt((3 * 450.0 - 180.0) / (4 * 450.0)))
    closed = [0.0, first, math.pi - first, math.pi, math.pi + first, TAU - first]
    for a, b in zip(closed, ex["crossings"]):
        fx.agree(f"crossing near {a/DEG:.1f} deg: closed form vs bisection", a, b, 1e-11, "root finding", math.pi)
    e_at = lambda t: -150.0 * (math.cos(3 * t) - 1.0) + 180.0 * (math.cos(t) - 1.0)
    fx.agree("fluctuation: hand integral vs crossings", max(e_at(t) for t in closed) - min(e_at(t) for t in closed), ex["dE"], 1e-12, "closed form")
    out(f"    closed-form crossings at {', '.join(f'{c/DEG:.3f}' for c in closed)} deg")
    fx.put(fluctuationOfEnergyJ=ex["dE"], energyMaxJ=ex["eMax"], energyMaxAtRad=ex["thetaMax"], energyMinJ=ex["eMin"],
           energyMinAtRad=ex["thetaMin"], crossingsRad=ex["crossings"], engineWorkPerCycleJ=1500.0 * TAU).done()

    out("[D02-F3] piecewise-linear curve, vertices (deg, N m): (0,0) (60,900) (150,400) (180,0) (240,-300) (330,-100) (360,0)")
    vdeg = [(0, 0.0), (60, 900.0), (150, 400.0), (180, 0.0), (240, -300.0), (330, -100.0), (360, 0.0)]
    verts = [(d * DEG, y) for d, y in vdeg]
    fx = Fx("D02-F3", "D02", "Piecewise-linear torque curve: exact quadratic energy against a grid not aligned with the corners",
            {"cycleSpanRad": TAU, "verticesRadNm": [[t, y] for t, y in verts]})
    pf = poly_fluct(verts)
    tnet = lambda t: poly_eval(verts, min(max(t, 0.0), TAU)) - pf["mean"]
    g1 = grid_energy(tnet, 0.0, TAU, 1001)
    g2 = grid_energy(tnet, 0.0, TAU, 2003)
    g3 = grid_energy(tnet, 0.0, TAU, 3600)
    fx.agree("fluctuation: exact segments vs grid 1001 (corners not on nodes)", pf["dE"], g1[0], 1e-5, "quadrature")
    fx.agree("fluctuation: exact segments vs grid 2003 (corners not on nodes)", pf["dE"], g2[0], 1e-5, "quadrature")
    fx.agree("fluctuation: exact segments vs grid 3600 (corners on nodes)", pf["dE"], g3[0], 1e-7, "quadrature")
    out(f"    work = {pf['work']:.6f} J; mean = {pf['mean']:.6f} N m; crossings at {', '.join(f'{c/DEG:.3f}' for c in pf['crossings'])} deg")
    out(f"    E max = {pf['eMax']:+.6f} J at {pf['thetaMax']/DEG:.3f} deg; E min = {pf['eMin']:+.6f} J at {pf['thetaMin']/DEG:.3f} deg; fluctuation = {pf['dE']:.6f} J; coefficient = {pf['dE']/pf['work']:.6f}")
    out(f"    grid errors: 1001 cells {abs(g1[0]-pf['dE']):.3e} J, 2003 cells {abs(g2[0]-pf['dE']):.3e} J, 3600 cells {abs(g3[0]-pf['dE']):.3e} J")
    fx.put(workPerCycleJ=pf["work"], meanTorqueNm=pf["mean"], fluctuationOfEnergyJ=pf["dE"],
           coefficientOfFluctuationOfEnergy=pf["dE"] / pf["work"], energyMaxAtRad=pf["thetaMax"], energyMinAtRad=pf["thetaMin"],
           crossingsRad=pf["crossings"]).done()

    out("[D02-F4] area ledger: areas above (+) and below (-) the mean line in mm2: +320 -410 +280 -350 +490 -330; 1 mm = 400 N m, 1 mm = 5 deg")
    areas = [320.0, -410.0, 280.0, -350.0, 490.0, -330.0]
    scale = 400.0 * 5 * DEG
    fx = Fx("D02-F4", "D02", "Areas between the curve and the mean line, as a diagram problem gives them",
            {"signedAreasMm2": areas, "torqueScaleNmPerMm": 400.0, "angleScaleRadPerMm": 5 * DEG})
    run, cum = 0.0, [0.0]
    for a in areas:
        run += a
        cum.append(run)
    led = max(cum) - min(cum)
    brute = max(abs(sum(areas[(i + j) % len(areas)] for j in range(k))) for i in range(len(areas)) for k in range(1, len(areas)))
    fx.agree("fluctuation in mm2: running total vs largest run of neighbours", led, brute, 1e-12, "closed form")
    out(f"    running totals at the crossings: {', '.join(f'{c:+.0f}' for c in cum)} mm2; closes to {cum[-1]:+.0f}")
    out(f"    1 mm2 = {scale:.6f} J; fluctuation = {led:.0f} mm2 = {led*scale:.3f} J (highest at crossing {cum.index(max(cum))+1}, lowest at crossing {cum.index(min(cum))+1})")
    out(f"    if the angle scale were used in degrees instead of radians the answer would be {led*400*5:.0f}, wrong by a factor of {180/math.pi:.3f}")
    fx.put(joulesPerMm2=scale, fluctuationMm2=led, fluctuationOfEnergyJ=led * scale, runningTotalsMm2=cum).done()
    fx = Fx("D02-F4x", "D02", "Area ledger that does not close: the last area is -300 instead of -330",
            {"signedAreasMm2": areas[:-1] + [-300.0], "torqueScaleNmPerMm": 400.0, "angleScaleRadPerMm": 5 * DEG}, "invalid-input")
    fx.diag("D02.areas-do-not-close", "The areas above and below the mean line must add to zero over a cycle. These leave +30 mm2.", ["signedAreasMm2"])
    out("    with the last area -300 instead of -330 the ledger leaves +30 mm2: status invalid-input")
    fx.done()

    e = ENGINE
    r, l, m, w, gas = e["r"], e["l"], e["m"], e["omega"], e["gas"]
    out(f"[D02-F5] the D01 engine rig as a double-acting engine: gas load {gas:.0f} N driving on both strokes, {w:.0f} rad/s")
    fx = Fx("D02-F5", "D02", "Torque curve built from D01: closed-form energy (force x distance, kinetic energy) against quadrature of the torque",
            {"cycleSpanRad": TAU, "crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "crankSpeedRadS": w,
             "gasScheduleTowardShaftN": [[0.0, math.pi, gas], [math.pi, TAU, -gas]]})
    torque, work, _ = engine_curve(r, l, m, w, double_acting(gas), TAU)
    wk = work(TAU)
    mean = wk / TAU
    tnet = lambda t: torque(t) - mean
    eint = lambda t: work(t) - mean * t
    ex = extrema(tnet, eint, 0.0, TAU)
    fx.agree("work per turn: 4 r F vs quadrature", 4 * r * gas, simpson(torque, 0.0, math.pi, 2000) + simpson(torque, math.pi, TAU, 2000), 1e-10, "quadrature")
    fx.agree("work per turn: closed-form energy vs 4 r F", wk, 4 * r * gas, 1e-12, "closed form")
    g1 = grid_energy(tnet, 0.0, TAU, 3600)
    g2 = grid_energy(tnet, 0.0, TAU, 7200)
    fx.agree("fluctuation: closed-form energy vs grid 3600", ex["dE"], g1[0], 1e-7, "quadrature")
    fx.agree("fluctuation: closed-form energy vs grid 7200", ex["dE"], g2[0], 1e-7, "quadrature")
    out(f"    work per turn = {wk:.6f} J (= 4 r F); mean torque = {mean:.6f} N m; crossings at {', '.join(f'{c/DEG:.3f}' for c in ex['crossings'])} deg")
    out(f"    E max = {ex['eMax']:+.6f} J at {ex['thetaMax']/DEG:.3f} deg; E min = {ex['eMin']:+.6f} J at {ex['thetaMin']/DEG:.3f} deg; fluctuation = {ex['dE']:.6f} J; coefficient = {ex['dE']/wk:.6f}")
    tq0, wk0, _ = engine_curve(r, l, 0.0, w, double_acting(gas), TAU)
    ex0 = extrema(lambda t: tq0(t) - mean, lambda t: wk0(t) - mean * t, 0.0, TAU)
    out(f"    without the inertia of the reciprocating parts the fluctuation would be {ex0['dE']:.6f} J (coefficient {ex0['dE']/wk:.6f})")
    fx.put(workPerCycleJ=wk, meanTorqueNm=mean, fluctuationOfEnergyJ=ex["dE"], coefficientOfFluctuationOfEnergy=ex["dE"] / wk,
           energyMaxAtRad=ex["thetaMax"], energyMinAtRad=ex["thetaMin"], crossingsRad=ex["crossings"],
           fluctuationWithoutInertiaJ=ex0["dE"]).done()

    out("[D02-F6] a torque that never leaves its mean: T = 250 N m, constant")
    fx = Fx("D02-F6", "D02", "Constant torque: no crossing, no fluctuation, status valid",
            {"cycleSpanRad": TAU, "meanTorqueNm": 250.0, "harmonics": []})
    g = grid_energy(lambda t: 0.0, 0.0, TAU, 3600)
    fx.agree("fluctuation: zero vs grid", 0.0, g[0], 1e-12, "quadrature", 250.0 * TAU)
    fx.put(workPerCycleJ=250.0 * TAU, meanTorqueNm=250.0, fluctuationOfEnergyJ=0.0, coefficientOfFluctuationOfEnergy=0.0, crossingsRad=[])
    fx.diag("D02.no-fluctuation", "The torque equals the load all round the cycle, so the stored energy does not change.", [])
    out(f"    work = {250*TAU:.6f} J; fluctuation = 0 J; no crossings; status valid with a note")
    fx.done()

    out("[D02-F7] a declared load the engine never reaches: preset curve against a steady load of 1600 N m")
    fx = Fx("D02-F7", "D02", "Load above the largest torque: the cycle does not balance, so there is no steady fluctuation to report",
            {"cycleSpanRad": TAU, "meanTorqueNm": t0, "harmonics": [{"order": k, "cosNm": a, "sinNm": b} for k, a, b in terms],
             "declaredLoadTorqueNm": 1600.0})
    torque, excess = harmonic(t0, terms, TAU)
    deficit = (t0 - 1600.0) * TAU
    quad = simpson(lambda t: torque(t) - 1600.0, 0.0, TAU, 3600)
    fx.agree("net work per cycle: closed form vs quadrature", deficit, quad, 1e-10, "quadrature")
    n_cross = len(roots(lambda t: torque(t) - 1600.0, 0.0, TAU))
    out(f"    largest torque {tpk[0]:.2f} N m is below the load; crossings found: {n_cross}; net work per cycle = {deficit:.4f} J (a loss every cycle)")
    reason = "The engine's work per cycle does not equal the load's, so the speed changes from one cycle to the next and there is no steady fluctuation."
    fx.put(engineWorkPerCycleJ=t0 * TAU, netWorkPerCycleJ=deficit, crossingsRad=[],
           fluctuationOfEnergyJ=undefined("infeasible", reason), coefficientOfFluctuationOfEnergy=undefined("infeasible", reason))
    fx.diag("D02.cycle-does-not-balance", "The load takes more work per cycle than the engine gives. The machine slows down every cycle.", ["declaredLoadTorqueNm"])
    fx.done()

    out("[D02-F8] zero net work: the inertia torque of the engine rig alone")
    fx = Fx("D02-F8", "D02", "Work per cycle is zero, so the coefficient of fluctuation of energy has no value",
            {"cycleSpanRad": TAU, "crankRadiusM": r, "rodLengthM": l, "reciprocatingMassKg": m, "crankSpeedRadS": w,
             "gasScheduleTowardShaftN": [[0.0, TAU, 0.0]]})
    tq, wkf, _ = engine_curve(r, l, m, w, [(0.0, TAU, 0.0)], TAU)
    ex = extrema(tq, wkf, 0.0, TAU)
    g = grid_energy(tq, 0.0, TAU, 7200)
    fx.agree("fluctuation: (1/2) m v_max2 vs grid", ex["dE"], g[0], 1e-7, "quadrature")
    vmax = max(abs(w * sc_d1(r, l, i * TAU / 36000)) for i in range(36000))
    fx.agree("fluctuation vs (1/2) m v_max2", ex["dE"], 0.5 * m * vmax ** 2, 1e-7, "quadrature")
    out(f"    work per turn = {wkf(TAU):+.2e} J; fluctuation = {ex['dE']:.6f} J = (1/2) m v_max2 with v_max = {vmax:.5f} m/s; coefficient: no value (status singular)")
    fx.put(workPerCycleJ=0.0, meanTorqueNm=0.0, fluctuationOfEnergyJ=ex["dE"],
           coefficientOfFluctuationOfEnergy=undefined("singular", "The work per cycle is zero, so the ratio has no value."))
    fx.done()


# ----------------------------------------------------------------------------------------------------
# D03: flywheel sizing and speed
# ----------------------------------------------------------------------------------------------------

def midpoint_speeds(d_e: float, inertia: float, w_mid: float) -> tuple[float, float]:
    half = d_e / (2.0 * inertia * w_mid)
    return w_mid + half, w_mid - half


def block_d03() -> None:
    head("D03 Flywheel sizing and speed")

    out("[D03-F0] starter hand-check: I = 2 kg m2, speed between 9 and 11 rad/s")
    fx = Fx("D03-F0", "D03", "Starter hand-check, recomputed", {"inertiaKgM2": 2.0, "speedMinRadS": 9.0, "speedMaxRadS": 11.0})
    d_e = 0.5 * 2.0 * (11.0 ** 2 - 9.0 ** 2)
    cs = (11.0 - 9.0) / 10.0
    fx.agree("energy: half I (w1^2 - w2^2) vs I w_mid^2 Cs", d_e, 2.0 * 10.0 ** 2 * cs, 1e-12, "closed form")
    out(f"    fluctuation of energy = {d_e:.3f} J; midpoint speed 10 rad/s; coefficient of fluctuation of speed = {cs:.3f}: starter values 40 J, 10, 0.2 confirmed")
    fx.put(fluctuationOfEnergyJ=d_e, midpointSpeedRadS=10.0, coefficientOfFluctuationOfSpeed=cs).done()

    t0, terms = D02_PRESET
    torque, excess = harmonic(t0, terms, TAU)
    tnet = lambda t: torque(t) - t0
    ex = extrema(tnet, excess, 0.0, TAU)
    d_e = ex["dE"]
    w_m = 300 * RPM

    out(f"[D03-F1] size a flywheel for the D02 preset (fluctuation {d_e:.4f} J) at 300 rev/min, speed to stay within 2 % in total")
    fx = Fx("D03-F1", "D03", "Inertia for an allowed fluctuation of speed, and the speeds it gives",
            {"fluctuationOfEnergyJ": d_e, "midpointSpeedRadS": w_m, "coefficientOfFluctuationOfSpeed": 0.02})
    inertia = d_e / (0.02 * w_m ** 2)
    w_hi, w_lo = midpoint_speeds(d_e, inertia, w_m)
    fx.agree("energy check: half I (w_max^2 - w_min^2) vs fluctuation", 0.5 * inertia * (w_hi ** 2 - w_lo ** 2), d_e, 1e-12, "closed form")
    fx.agree("coefficient recovered", (w_hi - w_lo) / w_m, 0.02, 1e-12, "closed form")
    out(f"    w_mid = {w_m:.6f} rad/s; I = {inertia:.6f} kg m2; w_max = {w_hi:.6f} rad/s ({w_hi/RPM:.3f} rev/min); w_min = {w_lo:.6f} rad/s ({w_lo/RPM:.3f} rev/min)")
    out(f"    stored energy at the midpoint speed = {0.5*inertia*w_m**2:.3f} J; the fluctuation is {100*d_e/(0.5*inertia*w_m**2):.3f} % of it")
    out(f"    read as +/- 2 % (4 % in total) the same data would give I = {d_e/(0.04*w_m**2):.6f} kg m2, half as much")
    for mult in (0.5, 2.0):
        hi, lo = midpoint_speeds(d_e, inertia * mult, w_m)
        out(f"    with {mult} x I: coefficient of fluctuation of speed = {(hi-lo)/w_m:.5f}; fluctuation of energy unchanged at {d_e:.4f} J")
    out("    what-if table for the Experiment (D02 preset, midpoint speed 300 rev/min):")
    for inr_ in (2.0, 5.0, 10.0, 20.0, 40.0, 0.2, 0.1):
        cs_ = d_e / (inr_ * w_m ** 2)
        hi, lo = midpoint_speeds(d_e, inr_, w_m)
        if cs_ < 2.0:
            out(f"      I = {inr_:5.1f} kg m2: coefficient {cs_:.5f}, speed {lo/RPM:8.2f} to {hi/RPM:8.2f} rev/min")
        else:
            out(f"      I = {inr_:5.1f} kg m2: no running solution at this mean speed (the formula's coefficient would be {cs_:.3f}, 2 or more)")
    out(f"      the flywheel stops carrying the cycle at this mean speed below I = {d_e/(2*w_m**2):.6f} kg m2")
    fx.put(inertiaKgM2=inertia, speedMaxRadS=w_hi, speedMinRadS=w_lo, storedEnergyAtMidpointJ=0.5 * inertia * w_m ** 2).done()

    out("[D03-F2] the speed curve: exact (energy balance) against the linearised form, and against time stepping")
    for fid, mult, label in (("D03-F2a", 1.0, "the sized flywheel"), ("D03-F2b", 0.05, "a flywheel twenty times lighter")):
        inr = inertia * mult
        hi, lo = midpoint_speeds(d_e, inr, w_m)
        e_min, th_min = ex["eMin"], ex["thetaMin"]
        exact = lambda t, inr=inr, lo=lo: math.sqrt(lo * lo + 2.0 * (excess(t) - e_min) / inr)
        e_mid = 0.5 * (ex["eMax"] + ex["eMin"])
        linear = lambda t, inr=inr: w_m + (excess(t) - e_mid) / (inr * w_m)
        gap = max((abs(exact(i * TAU / 3600) - linear(i * TAU / 3600)), i * TAU / 3600) for i in range(3600))
        fx = Fx(fid, "D03", f"Speed curve with {label}: energy balance, linearised form and time stepping",
                {"torqueCurve": "D02-F1", "inertiaKgM2": inr, "midpointSpeedRadS": w_m, "startAngleRad": th_min, "startSpeedRadS": lo})
        out(f"    {label}: I = {inr:.6f} kg m2; exact w_max = {hi:.6f}, w_min = {lo:.6f} rad/s; coefficient = {(hi-lo)/w_m:.6f}")
        fx.agree("w_max: exact curve vs midpoint formula", exact(ex["thetaMax"]), hi, 1e-12, "closed form")
        fx.agree("w_max: linearised vs exact", linear(ex["thetaMax"]), hi, 1e-12, "closed form")
        out(f"      linearised and exact agree at both extremes by construction; between them they differ by at most {gap[0]:.3e} rad/s ({100*gap[0]/w_m:.4f} % of w_mid) at {gap[1]/DEG:.1f} deg")
        res = []
        for dt in (2e-4, 1e-4):
            m_ = rk4_march(tnet, inr, th_min, th_min + TAU, lo, dt, exact)
            res.append(m_)
            out(f"      RK4 dt = {dt:.0e} s: w_max = {m_['wMax']:.9f}, w_min = {m_['wMin']:.9f}, end speed = {m_['omega']:.9f}, cycle time = {m_['time']:.9f} s, largest |w - exact| = {m_['dev']:.3e} rad/s")
        fx.agree("w_max: energy balance vs largest time-stepped sample (dt 1e-4)", hi, res[1]["wMax"], 1e-5, "time stepping (sampled extreme)", w_m)
        fx.agree("speed after one cycle returns to w_min", lo, res[1]["omega"], 1e-8, "time stepping", w_m)
        fx.agree("whole curve: time stepping vs energy balance", res[1]["dev"], 0.0, 1e-8, "time stepping", w_m)
        t_cycle = simpson(lambda t: 1.0 / exact(t), th_min, th_min + TAU, 20000)
        fx.agree("cycle time: integral of dtheta / w vs time stepping", t_cycle, res[1]["time"], 1e-8, "time stepping")
        w_time = TAU / t_cycle
        w_angle = simpson(exact, 0.0, TAU, 20000) / TAU
        out(f"      midpoint speed {w_m:.6f}; time-mean speed (turn / cycle time) {w_time:.6f}; angle-mean speed {w_angle:.6f} rad/s; time-mean differs from midpoint by {100*(w_time-w_m)/w_m:+.4f} %")
        fx.put(speedMaxRadS=hi, speedMinRadS=lo, coefficientOfFluctuationOfSpeed=(hi - lo) / w_m, cycleTimeS=t_cycle,
               timeMeanSpeedRadS=w_time, angleMeanSpeedRadS=w_angle, largestLinearisedErrorRadS=gap[0]).done()

    out("[D03-F3] reference speed given at theta = 0 instead of the midpoint: exact against linearised")
    inr = inertia * 0.05
    fx = Fx("D03-F3", "D03", "Speed stated at a named crank angle: the linearised extremes are no longer exact",
            {"torqueCurve": "D02-F1", "inertiaKgM2": inr, "referenceAngleRad": 0.0, "referenceSpeedRadS": w_m})
    ex_hi, ex_lo = math.sqrt(w_m ** 2 + 2 * ex["eMax"] / inr), math.sqrt(w_m ** 2 + 2 * ex["eMin"] / inr)
    li_hi, li_lo = w_m + ex["eMax"] / (inr * w_m), w_m + ex["eMin"] / (inr * w_m)
    m_ = rk4_march(tnet, inr, 0.0, TAU, w_m, 1e-4)
    fx.agree("w_max: energy balance vs largest time-stepped sample", ex_hi, m_["wMax"], 1e-5, "time stepping (sampled extreme)", w_m)
    fx.agree("w_min: energy balance vs smallest time-stepped sample", ex_lo, m_["wMin"], 1e-5, "time stepping (sampled extreme)", w_m)
    out(f"    I = {inr:.6f} kg m2, {w_m:.6f} rad/s at 0 deg: exact w_max = {ex_hi:.6f}, w_min = {ex_lo:.6f}; linearised w_max = {li_hi:.6f}, w_min = {li_lo:.6f}")
    out(f"    linearised error: {100*(li_hi-ex_hi)/ex_hi:+.4f} % at the top, {100*(li_lo-ex_lo)/ex_lo:+.4f} % at the bottom; exact coefficient about the midpoint = {(ex_hi-ex_lo)/(0.5*(ex_hi+ex_lo)):.6f}")
    fx.put(speedMaxRadS=ex_hi, speedMinRadS=ex_lo, linearisedSpeedMaxRadS=li_hi, linearisedSpeedMinRadS=li_lo).done()

    out("[D03-F4] a flywheel too light to carry the cycle: the machine stalls")
    w_ref = 60 * RPM
    th_top = ex["thetaMax"]
    need = 2.0 * d_e / w_ref ** 2
    inr = 0.8 * need
    fx = Fx("D03-F4", "D03", "Stall: stored energy reaches zero before the energy minimum; status event-limited",
            {"torqueCurve": "D02-F1", "inertiaKgM2": inr, "referenceAngleRad": th_top, "referenceSpeedRadS": w_ref}, "event-limited")
    k0 = 0.5 * inr * w_ref ** 2
    left = lambda t: k0 + excess(t) - ex["eMax"]
    th_stall = roots(left, th_top + 1e-9, th_top + TAU)[0]
    m_ = rk4_march(tnet, inr, th_top, th_top + TAU, w_ref, 2e-5)
    fx.agree("stall angle: energy balance vs time stepping", th_stall, m_["theta"], 1e-6, "time stepping", TAU)
    out(f"    speed {w_ref:.6f} rad/s (60 rev/min) at the fastest point, {th_top/DEG:.3f} deg: the smallest inertia that completes the cycle is 2 dE / w2 = {need:.6f} kg m2")
    out(f"    with I = {inr:.6f} kg m2 (0.8 of that): stored energy at the fastest point = {k0:.4f} J, but the cycle takes {d_e:.4f} J out before giving any back")
    out(f"    stall at {th_stall/DEG:.4f} deg by energy balance; time stepping stops at {m_['theta']/DEG:.4f} deg after {m_['time']:.5f} s (stalled = {m_['stalled']})")
    fx.put(stallAngleRad=th_stall, validIntervalRad=[th_top, th_stall], smallestInertiaToCompleteCycleKgM2=need,
           speedMinRadS=undefined("infeasible", "The crank stops before the cycle is complete, so there is no lowest running speed."))
    fx.diag("D03.stall", "The flywheel's stored energy runs out before the engine torque rises above the load again. The machine stops.", ["inertiaKgM2", "referenceSpeedRadS"])
    fx.done()

    out("[D03-F5] midpoint speed given, flywheel too light for any full cycle")
    inr = 0.9 * d_e / (2.0 * w_ref ** 2)
    hi, lo = midpoint_speeds(d_e, inr, w_ref)
    fx = Fx("D03-F5", "D03", "Midpoint speed specified but the fluctuation of energy is at least 2 I w_mid2: no running solution",
            {"fluctuationOfEnergyJ": d_e, "inertiaKgM2": inr, "midpointSpeedRadS": w_ref}, "infeasible")
    out(f"    I = {inr:.6f} kg m2 at {w_ref:.6f} rad/s: 2 I w_mid2 = {2*inr*w_ref**2:.4f} J is less than the fluctuation {d_e:.4f} J; the formula would give w_min = {lo:+.4f} rad/s, which is not a running speed")
    fx.diag("D03.no-running-speed", "No flywheel speed above zero carries this cycle at the stated mean speed.", ["inertiaKgM2", "midpointSpeedRadS"])
    fx.put(limitInertiaKgM2=d_e / (2.0 * w_ref ** 2)).done()

    out("[D03-F6] rim-type flywheel (optional; not in the catalogue row): mass at a mean rim radius, rim speed and hoop stress")
    rim_r, rho = 0.45, 7200.0
    fx = Fx("D03-F6", "D03", "Rim sizing: mass, cross-section and hoop stress of a thin rim that supplies the whole inertia",
            {"inertiaKgM2": inertia, "meanRimRadiusM": rim_r, "densityKgM3": rho, "speedMaxRadS": w_hi, "rimWidthToThickness": 2.0})
    mass = inertia / rim_r ** 2
    area = mass / (rho * TAU * rim_r)
    thick = math.sqrt(area / 2.0)
    v_rim = w_hi * rim_r
    sigma = rho * v_rim ** 2
    # Half the rim as a free body: the outward pull of its elements, summed across the cut, is carried by two sections.
    pull = simpson(lambda q: rho * area * rim_r * (w_hi ** 2 * rim_r) * math.sin(q), 0.0, math.pi, 2000)
    fx.agree("hoop stress: rho v2 vs half-rim force balance by quadrature", sigma, pull / (2.0 * area), 1e-10, "quadrature")
    fx.agree("inertia recovered from the rim", rho * area * TAU * rim_r * rim_r ** 2, inertia, 1e-12, "closed form")
    out(f"    I = {inertia:.4f} kg m2 at mean rim radius {rim_r} m: mass = {mass:.3f} kg; cast iron {rho:.0f} kg/m3: section = {area*1e6:.1f} mm2 (thickness {thick*1e3:.2f} mm, width {2*thick*1e3:.2f} mm)")
    out(f"    rim speed at w_max = {v_rim:.4f} m/s; hoop stress = {sigma/1e6:.4f} MPa; a limit of 6 MPa would allow {math.sqrt(6e6/rho):.3f} m/s")
    fx.put(rimMassKg=mass, rimSectionAreaM2=area, rimThicknessM=thick, rimSpeedMS=v_rim, hoopStressPa=sigma,
           limitingRimSpeedAt6MPaMS=math.sqrt(6e6 / rho)).done()

    e = ENGINE
    r, l, m, w, gas = e["r"], e["l"], e["m"], e["omega"], e["gas"]
    out("[D03-F7] how good is the usual idealisation? Engine rig of D02-F5 with a flywheel of 0.05 kg m2")
    inr = 0.05
    torque, work, gas_work = engine_curve(r, l, m, w, double_acting(gas), TAU)
    mean = work(TAU) / TAU
    ex5 = extrema(lambda t: torque(t) - mean, lambda t: work(t) - mean * t, 0.0, TAU)
    hi, lo = midpoint_speeds(ex5["dE"], inr, w)
    cs_std = (hi - lo) / w

    def speed(th: float, k0: float) -> float:
        return math.sqrt(2.0 * (k0 + gas_work(th) - mean * th) / (inr + m * sc_d1(r, l, th) ** 2))

    def spread(k0: float) -> tuple[float, float]:
        ws = [speed(i * TAU / 7200, k0) for i in range(7200)]
        return max(ws), min(ws)

    k0 = bisect(lambda k: sum(spread(k)) / 2.0 - w, 0.5 * inr * w * w * 0.5, 0.5 * inr * w * w * 2.0)
    x_hi, x_lo = spread(k0)
    cs_exact = (x_hi - x_lo) / w
    fx = Fx("D03-F7", "D03", "Size of the idealisation: torque curve fixed at the mean speed, against the energy equation with the moving mass included",
            {"torqueCurve": "D02-F5", "inertiaKgM2": inr, "midpointSpeedRadS": w})
    g = lambda t: gas_work(t) - mean * t
    lhs = lambda t: 0.5 * (inr + m * sc_d1(r, l, t) ** 2) * speed(t, k0) ** 2 - k0
    fx.agree("energy equation holds at 75 deg", lhs(75 * DEG), g(75 * DEG), 1e-10, "closed form", ex5["dE"])
    out(f"    usual method: fluctuation {ex5['dE']:.4f} J, w between {lo:.4f} and {hi:.4f} rad/s, coefficient {cs_std:.6f}")
    out(f"    with the moving mass in the energy equation: w between {x_lo:.4f} and {x_hi:.4f} rad/s, coefficient {cs_exact:.6f}; difference {100*(cs_std-cs_exact)/cs_exact:+.3f} % of the coefficient")
    out(f"    largest m (dx/dtheta)2 = {m*max(sc_d1(r,l,i*TAU/3600)**2 for i in range(3600)):.6f} kg m2 against the flywheel's {inr} kg m2")
    fx.put(coefficientUsualMethod=cs_std, coefficientWithMovingMass=cs_exact, speedMaxUsualRadS=hi, speedMinUsualRadS=lo,
           speedMaxWithMovingMassRadS=x_hi, speedMinWithMovingMassRadS=x_lo)
    fx.note("Informative. It measures the error of treating the turning-moment diagram as a function of crank angle only.").done()


# ----------------------------------------------------------------------------------------------------
# D05: four-stroke idealised torque (720 degree cycle)
# ----------------------------------------------------------------------------------------------------

FOUR_STROKE_J = (-30.0, -220.0, 1050.0, -50.0)  # suction, compression, expansion, exhaust: work done on the crank


def stroke_triangles(works, apex: float = 0.5) -> list[tuple[float, float]]:
    verts = [(0.0, 0.0)]
    for k, wk in enumerate(works):
        verts.append(((k + apex) * math.pi, 2.0 * wk / math.pi))
        verts.append(((k + 1) * math.pi, 0.0))
    return verts


def block_d05() -> None:
    head("D05 Four-stroke idealised torque")

    out("[D05-F0] starter hand-check: mean torque 10 N m at 1200 rev/min on a 720 degree cycle")
    fx = Fx("D05-F0", "D05", "Starter hand-check, recomputed", {"meanTorqueNm": 10.0, "speedRadS": 1200 * RPM, "cycleSpanRad": 2 * TAU})
    wk = 10.0 * 2 * TAU
    p_a = wk * (1200 / 2) / 60.0
    p_b = 10.0 * 1200 * RPM
    fx.agree("power: work x cycles per second vs mean torque x speed", p_a, p_b, 1e-12, "closed form")
    out(f"    work per cycle = {wk:.6f} J (40 pi = {40*math.pi:.6f}); power = {p_a:.6f} W (400 pi = {400*math.pi:.6f}): starter values confirmed")
    fx.put(workPerCycleJ=wk, powerW=p_a, cyclesPerSecond=10.0).done()

    ws = FOUR_STROKE_J
    net = sum(ws)
    n_rpm = 1500.0
    out(f"[D05-F1] preset: stroke works {ws[0]:+.0f}, {ws[1]:+.0f}, {ws[2]:+.0f}, {ws[3]:+.0f} J (suction, compression, expansion, exhaust), each stroke a triangle, {n_rpm:.0f} rev/min")
    verts = stroke_triangles(ws)
    fx = Fx("D05-F1", "D05", "Four strokes as triangles on a 720 degree cycle: net work, mean torque, power and fluctuation of energy",
            {"cycleSpanRad": 2 * TAU, "strokeWorksJ": {"suction": ws[0], "compression": ws[1], "expansion": ws[2], "exhaust": ws[3]},
             "strokeShape": "triangle, apex at mid-stroke", "speedRadS": n_rpm * RPM})
    pf = poly_fluct(verts)
    t_mean = net / (2 * TAU)
    t_peak = 2.0 * ws[2] / math.pi
    similar = ws[2] * (1.0 - t_mean / t_peak) ** 2
    tnet = lambda t: poly_eval(verts, min(max(t, 0.0), 2 * TAU)) - pf["mean"]
    g = grid_energy(tnet, 0.0, 2 * TAU, 7200)
    fx.agree("net work: sum of strokes vs area of the curve", net, pf["work"], 1e-12, "closed form")
    fx.agree("fluctuation: similar triangles vs exact segments", similar, pf["dE"], 1e-12, "closed form")
    fx.agree("fluctuation: exact segments vs grid 7200", pf["dE"], g[0], 1e-6, "quadrature")
    power = net * (n_rpm / 2.0) / 60.0
    fx.agree("power: work x cycles per second vs mean torque x speed", power, t_mean * n_rpm * RPM, 1e-12, "closed form")
    out(f"    net work per cycle = {net:.3f} J; mean torque = {t_mean:.6f} N m; expansion peak = {t_peak:.6f} N m; power = {power:.3f} W")
    out(f"    excess energy is highest at {pf['thetaMax']/DEG:.3f} deg and lowest at {pf['thetaMin']/DEG:.3f} deg; fluctuation = {pf['dE']:.6f} J; coefficient = {pf['dE']/net:.6f}")
    out(f"    peaks of the other strokes: suction {2*ws[0]/math.pi:.4f}, compression {2*ws[1]/math.pi:.4f}, exhaust {2*ws[3]/math.pi:.4f} N m")
    out(f"    the wrong power, using revolutions instead of cycles: {net*n_rpm/60.0:.3f} W, exactly twice")
    out("    what-if table for the Experiment (triangles, 1500 rev/min unless stated):")
    for lab, wk_, nn in (("preset", ws, 1500.0), ("compression -320 J", (-30.0, -320.0, 1050.0, -50.0), 1500.0),
                         ("expansion +1250 J", (-30.0, -220.0, 1250.0, -50.0), 1500.0), ("preset at 3000 rev/min", ws, 3000.0)):
        pf_ = poly_fluct(stroke_triangles(wk_))
        out(f"      {lab}: net work {sum(wk_):.1f} J, mean torque {pf_['mean']:.4f} N m, power {sum(wk_)*(nn/2)/60:.1f} W, fluctuation {pf_['dE']:.3f} J")
    inr = pf["dE"] / (0.04 * (n_rpm * RPM) ** 2)
    out(f"    flywheel for a 4 % total speed fluctuation at {n_rpm:.0f} rev/min (D03 formula): I = {inr:.6f} kg m2")
    fx.put(netWorkPerCycleJ=net, meanTorqueNm=t_mean, expansionPeakTorqueNm=t_peak, powerW=power, fluctuationOfEnergyJ=pf["dE"],
           coefficientOfFluctuationOfEnergy=pf["dE"] / net, energyMaxAtRad=pf["thetaMax"], energyMinAtRad=pf["thetaMin"],
           flywheelInertiaFor4PercentKgM2=inr).done()

    e = ENGINE
    r, l = e["r"], e["l"]
    out(f"[D05-F2] the same four stroke works with a steady gas load in each stroke, through the engine rig's crank (r {r*1e3:.0f} mm, l {l*1e3:.0f} mm), no inertia")
    # outward strokes (suction, expansion) do work w with gas load w/2r toward the shaft; inward strokes with load away from it
    sched = [(0.0, math.pi, ws[0] / (2 * r)), (math.pi, TAU, -ws[1] / (2 * r)), (TAU, 3 * math.pi, ws[2] / (2 * r)), (3 * math.pi, 2 * TAU, -ws[3] / (2 * r))]
    torque, work, _ = engine_curve(r, l, 0.0, 0.0, sched, 2 * TAU)
    fx = Fx("D05-F2", "D05", "Stroke works kept, shape changed: steady gas load per stroke through the real crank geometry",
            {"cycleSpanRad": 2 * TAU, "crankRadiusM": r, "rodLengthM": l, "gasScheduleTowardShaftN": [[a, b, g] for a, b, g in sched]})
    for k, name in enumerate(("suction", "compression", "expansion", "exhaust")):
        q = simpson(torque, k * math.pi, (k + 1) * math.pi, 2000)
        fx.agree(f"{name} work: force x stroke vs quadrature", ws[k], q, 1e-9, "quadrature", ws[2])
    mean = work(2 * TAU) / (2 * TAU)
    ex = extrema(lambda t: torque(t) - mean, lambda t: work(t) - mean * t, 0.0, 2 * TAU, 7200)
    g = grid_energy(lambda t: torque(t) - mean, 0.0, 2 * TAU, 7200)
    fx.agree("fluctuation: closed-form energy vs grid 7200", ex["dE"], g[0], 1e-7, "quadrature")
    tp = max((torque(i * 2 * TAU / 14400), i * 2 * TAU / 14400) for i in range(14400))
    out(f"    gas loads toward the shaft: {', '.join(f'{g_:+.1f}' for _, _, g_ in sched)} N; net work = {work(2*TAU):.6f} J; mean torque = {mean:.6f} N m (unchanged)")
    out(f"    expansion peak = {tp[0]:.4f} N m at {tp[1]/DEG:.2f} deg of the cycle (crank {tp[1]/DEG-360:.2f} deg past the stop); fluctuation = {ex['dE']:.6f} J (triangles gave {pf['dE']:.6f} J)")
    fx.put(netWorkPerCycleJ=work(2 * TAU), meanTorqueNm=mean, expansionPeakTorqueNm=tp[0], expansionPeakAtRad=tp[1],
           fluctuationOfEnergyJ=ex["dE"], energyMaxAtRad=ex["thetaMax"], energyMinAtRad=ex["thetaMin"]).done()

    out("[D05-F3] a cycle that gives no net work: expansion 280 J against 30 + 220 + 50 J of losses")
    ws3 = (-30.0, -220.0, 280.0, -50.0)
    fx = Fx("D05-F3", "D05", "Net work not positive: valid numbers with a diagnostic, never a positive power",
            {"cycleSpanRad": 2 * TAU, "strokeWorksJ": {"suction": ws3[0], "compression": ws3[1], "expansion": ws3[2], "exhaust": ws3[3]},
             "strokeShape": "triangle, apex at mid-stroke", "speedRadS": n_rpm * RPM})
    pf3 = poly_fluct(stroke_triangles(ws3))
    fx.agree("net work: sum of strokes vs area", sum(ws3), pf3["work"], 1e-12, "closed form", 280.0)
    out(f"    net work = {sum(ws3):+.3f} J per cycle; mean torque = {pf3['mean']:+.6f} N m; power = {sum(ws3)*(n_rpm/2)/60:+.3f} W: the cycle absorbs work")
    fx.put(netWorkPerCycleJ=sum(ws3), meanTorqueNm=pf3["mean"], powerW=sum(ws3) * (n_rpm / 2) / 60.0)
    fx.diag("D05.net-work-not-positive", "The expansion stroke gives less work than the other three strokes take. This cycle cannot drive a load.", ["strokeWorksJ"])
    fx.done()

    out("[D05-F4] 360 degree basis against 720 degree basis: one 1050 J pulse per turn is not the four-stroke engine")
    fx = Fx("D05-F4", "D05", "The same pulse once per revolution gives a different mean torque and power",
            {"pulseWorkJ": 1050.0, "speedRadS": n_rpm * RPM})
    p2, p4 = 1050.0 * n_rpm / 60.0, 1050.0 * (n_rpm / 2) / 60.0
    fx.agree("power ratio two-stroke basis / four-stroke basis", p2 / p4, 2.0, 1e-12, "closed form")
    out(f"    one 1050 J pulse every 360 deg: mean torque {1050/TAU:.4f} N m, power {p2:.1f} W; every 720 deg: mean torque {1050/(2*TAU):.4f} N m, power {p4:.1f} W")
    fx.put(powerOn360BasisW=p2, powerOn720BasisW=p4).done()


# ----------------------------------------------------------------------------------------------------
# D04: multi-cylinder torque
# ----------------------------------------------------------------------------------------------------

def shifted_sum_polyline(verts, span: float, delays: list[float]) -> list[tuple[float, float]]:
    """Sum of copies of a periodic piecewise-linear curve, each delayed by delays[i]; exact, as a new polyline."""
    single = lambda t: poly_eval(verts, t % span if t % span != 0.0 or t == 0.0 else 0.0)
    pts = {0.0, span}
    for d in delays:
        for t, _ in verts:
            pts.add(round((t + d) % span, 12))
    xs = sorted(pts)
    return [(x, sum(single((x - d) % span) for d in delays)) for x in xs]


def block_d04() -> None:
    head("D04 Multi-cylinder torque")

    out("[D04-F0] starter hand-check: two curves 10 + 2 sin(theta) N m, half a turn apart")
    fx = Fx("D04-F0", "D04", "Starter hand-check, recomputed", {"cycleSpanRad": TAU, "single": {"meanTorqueNm": 10.0,
            "harmonics": [{"order": 1, "cosNm": 0.0, "sinNm": 2.0}]}, "delaysRad": [0.0, math.pi]})
    single, _ = harmonic(10.0, [(1, 0.0, 2.0)], TAU)
    worst = max(abs(single(t) + single(t - math.pi) - 20.0) for t in (i * TAU / 720 for i in range(720)))
    fx.agree("sum of the two vs constant 20 N m (largest gap over 720 angles)", 20.0 + worst, 20.0, 1e-12, "closed form")
    out(f"    largest departure of the sum from 20 N m over 720 angles: {worst:.2e} N m: starter value confirmed")
    fx.put(combinedMeanTorqueNm=20.0, combinedFluctuationOfEnergyJ=0.0).done()

    out("[D04-F1] three cylinders on a 360 degree basis, cranks 120 deg apart; each T = 400 + 250 sin(th) - 90 cos(2 th) + 60 sin(3 th) + 25 cos(6 th) N m")
    terms = [(1, 0.0, 250.0), (2, -90.0, 0.0), (3, 0.0, 60.0), (6, 25.0, 0.0)]
    delays = [0.0, TAU / 3, 2 * TAU / 3]
    fx = Fx("D04-F1", "D04", "Evenly spaced cylinders cancel every harmonic that is not a multiple of the cylinder count",
            {"cycleSpanRad": TAU, "single": {"meanTorqueNm": 400.0, "harmonics": [{"order": k, "cosNm": a, "sinNm": b} for k, a, b in terms]},
             "delaysRad": delays})
    single, _ = harmonic(400.0, terms, TAU)
    summed = lambda t: sum(single(t - d) for d in delays)
    direct, direct_excess = harmonic(1200.0, [(3, 0.0, 180.0), (6, 75.0, 0.0)], TAU)
    worst = max(abs(summed(t) - direct(t)) for t in (i * TAU / 3600 for i in range(3600)))
    fx.agree("combined curve: sum of shifted singles vs 3 x (multiples of 3 only)", 1200.0 + worst, 1200.0, 1e-12, "closed form")
    ex1 = extrema(lambda t: single(t) - 400.0, harmonic(400.0, terms, TAU)[1], 0.0, TAU)
    ex3 = extrema(lambda t: direct(t) - 1200.0, direct_excess, 0.0, TAU)
    g = grid_energy(lambda t: summed(t) - 1200.0, 0.0, TAU, 7200)
    fx.agree("combined fluctuation: closed form of the direct curve vs grid of the summed curve", ex3["dE"], g[0], 1e-7, "quadrature")
    ex1x3 = 3.0 * ex1["dE"]
    out(f"    largest gap between the summed and the direct curve: {worst:.2e} N m; combined T = 1200 + 180 sin(3 th) + 75 cos(6 th) N m")
    out(f"    one cylinder: work {400*TAU:.4f} J, fluctuation {ex1['dE']:.6f} J, coefficient {ex1['dE']/(400*TAU):.6f}")
    out(f"    three cylinders: work {1200*TAU:.4f} J, fluctuation {ex3['dE']:.6f} J, coefficient {ex3['dE']/(1200*TAU):.6f}")
    out(f"    equal basis (one cylinder scaled to the same 1200 N m mean): fluctuation {ex1x3:.6f} J, {ex1x3/ex3['dE']:.3f} times the three-cylinder value")
    fx.put(combinedMeanTorqueNm=1200.0, combinedHarmonics=[{"order": 3, "cosNm": 0.0, "sinNm": 180.0}, {"order": 6, "cosNm": 75.0, "sinNm": 0.0}],
           singleFluctuationOfEnergyJ=ex1["dE"], combinedFluctuationOfEnergyJ=ex3["dE"],
           combinedCoefficientOfFluctuationOfEnergy=ex3["dE"] / (1200 * TAU), equalBasisSingleFluctuationJ=ex1x3).done()

    ws = FOUR_STROKE_J
    net = sum(ws)
    span = 2 * TAU
    verts = stroke_triangles(ws)
    one = poly_fluct(verts)
    out("[D04-F2] four-stroke cylinders of D05-F1 on one shaft, 720 degree basis")
    rows = []
    for n_cyl, delays, label in ((1, [0.0], "one cylinder"),
                                 (2, [0.0, TAU], "two cylinders firing 360 deg apart"),
                                 (2, [0.0, math.pi], "two cylinders firing 180 deg then 540 deg apart"),
                                 (3, [0.0, span / 3, 2 * span / 3], "three cylinders firing 240 deg apart"),
                                 (4, [0.0, math.pi, TAU, 3 * math.pi], "four cylinders firing 180 deg apart"),
                                 (6, [k * span / 6 for k in range(6)], "six cylinders firing 120 deg apart")):
        total = shifted_sum_polyline(verts, span, delays)
        pf = poly_fluct(total)
        summed = lambda t, delays=delays: sum(poly_eval(verts, (t - d) % span) for d in delays)
        g = grid_energy(lambda t, pf=pf, summed=summed: summed(t) - pf["mean"], 0.0, span, 7200)
        fid = f"D04-F2-{n_cyl}{'u' if label.endswith('540 deg apart') else ''}"
        fx = Fx(fid, "D04", f"Four-stroke, {label}: combined curve and its fluctuation of energy",
                {"cycleSpanRad": span, "single": "D05-F1", "delaysRad": delays})
        fx.agree("combined work: n x single vs area of the summed curve", n_cyl * net, pf["work"], 1e-12, "closed form")
        fx.agree("combined fluctuation: exact polyline vs grid of summed singles", pf["dE"], g[0], 1e-6, "quadrature")
        equal_basis = n_cyl * one["dE"]
        if n_cyl == 4:
            fx.agree("four cylinders: fluctuation vs net work of one cylinder / 4", pf["dE"], net / 4.0, 1e-12, "closed form")
            peak = max(y for _, y in total)
            fx.agree("four cylinders: peak of the combined triangle vs 2 x net work / pi", peak, 2.0 * net / math.pi, 1e-12, "closed form")
        out(f"    {label}: work {pf['work']:.2f} J per 720 deg, mean {pf['mean']:.4f} N m, largest {max(y for _, y in total):.4f}, smallest {min(y for _, y in total):.4f} N m")
        out(f"        fluctuation {pf['dE']:.4f} J, coefficient {pf['dE']/pf['work']:.6f}; a single cylinder of the same total work: {equal_basis:.4f} J ({equal_basis/pf['dE']:.3f} times)")
        rows.append((label, pf["dE"], pf["dE"] / pf["work"]))
        fx.put(combinedWorkPerCycleJ=pf["work"], combinedMeanTorqueNm=pf["mean"], combinedFluctuationOfEnergyJ=pf["dE"],
               combinedCoefficientOfFluctuationOfEnergy=pf["dE"] / pf["work"], equalBasisSingleFluctuationJ=equal_basis,
               combinedLargestTorqueNm=max(y for _, y in total), combinedSmallestTorqueNm=min(y for _, y in total)).done()

    out("[D04-F3] firing order changes which cylinder fires, not the combined curve")
    fx = Fx("D04-F3", "D04", "Four cylinders, firing order 1-3-4-2 against 1-2-4-3: the same set of firing angles gives the same torque",
            {"cycleSpanRad": span, "single": "D05-F1", "firingIntervalRad": math.pi, "firingOrders": [[1, 3, 4, 2], [1, 2, 4, 3]]})

    def delays_of(order: list[int]) -> list[float]:
        return [order.index(c + 1) * math.pi for c in range(4)]

    a_, b_ = delays_of([1, 3, 4, 2]), delays_of([1, 2, 4, 3])
    worst = max(abs(sum(poly_eval(verts, (t - d) % span) for d in a_) - sum(poly_eval(verts, (t - d) % span) for d in b_))
                for t in (i * span / 1440 for i in range(1440)))
    fx.agree("combined curve under the two firing orders (largest gap)", 1.0 + worst, 1.0, 1e-12, "closed form")
    out(f"    delays by cylinder for 1-3-4-2: {[round(d/DEG) for d in a_]} deg; for 1-2-4-3: {[round(d/DEG) for d in b_]} deg; largest gap between the two combined curves {worst:.2e} N m")
    fx.put(delaysByCylinderRad={"1-3-4-2": a_, "1-2-4-3": b_}, combinedFluctuationOfEnergyJ=net / 4.0).done()

    e = ENGINE
    r, l, m, w, gas = e["r"], e["l"], e["m"], e["omega"], e["gas"]
    out("[D04-F4] two double-acting engine rigs (D02-F5) with cranks at right angles")
    torque, work, _ = engine_curve(r, l, m, w, double_acting(gas), TAU)
    mean = work(TAU) / TAU
    ex1 = extrema(lambda t: torque(t) - mean, lambda t: work(t) - mean * t, 0.0, TAU)
    lag = math.pi / 2
    tsum = lambda t: torque(t) + torque((t - lag) % TAU)
    esum = lambda t: (work(t) - mean * t) + (work((t - lag) % TAU) - mean * ((t - lag) % TAU)) - (work((0.0 - lag) % TAU) - mean * ((0.0 - lag) % TAU))
    ex2 = extrema(lambda t: tsum(t) - 2 * mean, esum, 0.0, TAU)
    g = grid_energy(lambda t: tsum(t) - 2 * mean, 0.0, TAU, 7200)
    fx = Fx("D04-F4", "D04", "Two D01 engines 90 degrees apart: sum of closed-form energies against quadrature of the summed torque",
            {"cycleSpanRad": TAU, "single": "D02-F5", "delaysRad": [0.0, lag]})
    fx.agree("combined fluctuation: sum of closed-form energies vs grid 7200", ex2["dE"], g[0], 1e-7, "quadrature")
    out(f"    one engine: fluctuation {ex1['dE']:.4f} J, coefficient {ex1['dE']/(mean*TAU):.6f}; two at 90 deg: fluctuation {ex2['dE']:.4f} J, coefficient {ex2['dE']/(2*mean*TAU):.6f}")
    out(f"    equal basis: one engine of twice the work would have {2*ex1['dE']:.4f} J, {2*ex1['dE']/ex2['dE']:.3f} times the two-cylinder value")
    fx.put(combinedMeanTorqueNm=2 * mean, combinedFluctuationOfEnergyJ=ex2["dE"],
           combinedCoefficientOfFluctuationOfEnergy=ex2["dE"] / (2 * mean * TAU), equalBasisSingleFluctuationJ=2 * ex1["dE"]).done()

    out("[D04-F5] invalid and unsupported requests")
    for fid, status, code, msg, inputs, fields in (
            ("D04-F5a", "invalid-input", "D04.firing-order-not-a-permutation", "The firing order must name every cylinder once.",
             {"cylinders": 4, "firingOrder": [1, 3, 3, 2]}, ["firingOrder"]),
            ("D04-F5b", "invalid-input", "D04.delay-count-mismatch", "Give one firing angle for each cylinder.",
             {"cylinders": 3, "delaysRad": [0.0, math.pi]}, ["delaysRad"]),
            ("D04-F5c", "invalid-input", "D04.delay-outside-cycle", "A firing angle must lie from 0 up to, but not including, the cycle angle.",
             {"cylinders": 2, "cycleSpanRad": TAU, "delaysRad": [0.0, 7.0]}, ["delaysRad"]),
            ("D04-F5d", "unsupported", "D04.mixed-cycle-basis", "Cylinders on a 360 degree cycle and on a 720 degree cycle cannot be added on one basis.",
             {"cylinders": 2, "cycleSpansRad": [TAU, 2 * TAU]}, ["cycleSpansRad"])):
        fx = Fx(fid, "D04", msg, inputs, status)
        fx.diag(code, msg, fields)
        out(f"    {fid}: status {status}, code {code}")
        fx.done()


# ----------------------------------------------------------------------------------------------------
# D06: intermittent machines (punching press, riveter)
# ----------------------------------------------------------------------------------------------------

def block_d06() -> None:
    head("D06 Intermittent machines")

    out("[D06-F0] starter hand-check: a 120 J pulse every 3 s, taking 1 s")
    fx = Fx("D06-F0", "D06", "Starter hand-check, recomputed", {"energyPerOperationJ": 120.0, "cycleTimeS": 3.0, "operationTimeS": 1.0})
    p_avg = 120.0 / 3.0
    from_motor = p_avg * 1.0
    from_wheel = 120.0 - from_motor
    recharge = p_avg * (3.0 - 1.0)
    fx.agree("flywheel gives during the pulse = motor stores during the rest", from_wheel, recharge, 1e-12, "closed form")
    out(f"    average power {p_avg:.1f} W; motor gives {from_motor:.1f} J during the pulse; flywheel gives {from_wheel:.1f} J: starter values 40 W, 40 J, 80 J confirmed")
    fx.put(motorPowerW=p_avg, motorEnergyDuringOperationJ=from_motor, fluctuationOfEnergyJ=from_wheel).done()

    d, t, tau, stroke, holes, gear, n_fly, cs = 0.020, 0.012, 300e6, 0.100, 30.0, 9.0, 270.0, 0.10
    out("[D06-F1] punching press: 20 mm hole in 12 mm plate, shear strength 300 MPa, stroke 100 mm, 30 holes a minute, flywheel at 270 rev/min (9 turns per hole)")
    fx = Fx("D06-F1", "D06", "Press duty cycle: energy per hole and flywheel share from bookkeeping, against the integrated torque pulse on the flywheel shaft",
            {"holeDiameterM": d, "plateThicknessM": t, "shearStrengthPa": tau, "punchStrokeM": stroke, "holesPerSecond": holes / 60.0,
             "flywheelTurnsPerHole": gear, "flywheelMidpointSpeedRadS": n_fly * RPM, "coefficientOfFluctuationOfSpeed": cs})
    f_max = tau * math.pi * d * t
    e_hole = 0.5 * f_max * t
    frac = t / (2.0 * stroke)
    t_cycle = 60.0 / holes
    p_motor = e_hole / t_cycle
    e_motor = e_hole * frac
    d_e = e_hole - e_motor
    span = TAU * gear
    th_p = frac * span
    t_motor = e_hole / span
    t_pulse = e_hole / th_p
    verts = [(0.0, t_motor - t_pulse), (th_p, t_motor - t_pulse), (th_p, t_motor), (span, t_motor)]
    pf = poly_fluct(verts, load=0.0)
    fx.agree("fluctuation of energy: bookkeeping vs integrated torque pulse", d_e, pf["dE"], 1e-12, "closed form")
    fx.agree("cycle balance: integrated net torque over the cycle", pf["closure"], 0.0, 1e-12, "closed form", e_hole)
    w_m = n_fly * RPM
    inertia = d_e / (cs * w_m ** 2)
    w1, w2 = midpoint_speeds(d_e, inertia, w_m)
    out(f"    largest punch force = {f_max:.2f} N; energy per hole = {e_hole:.4f} J; punching takes {frac:.4f} of the cycle = {frac*t_cycle:.4f} s of {t_cycle:.1f} s")
    out(f"    motor power = {p_motor:.4f} W; motor gives {e_motor:.4f} J while punching; flywheel gives {d_e:.4f} J")
    out(f"    on the flywheel shaft: cycle {span/DEG:.0f} deg, pulse {th_p/DEG:.2f} deg, motor torque {t_motor:.6f} N m, pulse torque {t_pulse:.4f} N m")
    out(f"    flywheel for a {cs:.2f} coefficient at {n_fly:.0f} rev/min: I = {inertia:.6f} kg m2; speed falls from {w1:.5f} to {w2:.5f} rad/s ({w1/RPM:.3f} to {w2/RPM:.3f} rev/min)")
    out("    what-if table for the Experiment (same press, flywheel 270 rev/min at the midpoint):")
    for tt in (0.008, 0.012, 0.016, 0.020):
        e_h = 0.5 * tau * math.pi * d * tt * tt
        d_ = e_h * (1.0 - tt / (2.0 * stroke))
        cs_ = d_ / (inertia * w_m ** 2)
        hi_, lo_ = midpoint_speeds(d_, inertia, w_m)
        out(f"      plate {tt*1e3:.0f} mm: force {tau*math.pi*d*tt/1e3:.2f} kN, energy per hole {e_h:.2f} J, motor {e_h/t_cycle:.2f} W, flywheel gives {d_:.2f} J, coefficient {cs_:.5f}, speed {hi_/RPM:.2f} to {lo_/RPM:.2f} rev/min")
    for inr_ in (16.0, 8.0, 4.0, 2.0, 1.0):
        cs_ = d_e / (inr_ * w_m ** 2)
        hi_, lo_ = midpoint_speeds(d_e, inr_, w_m)
        if cs_ < 2.0:
            out(f"      12 mm plate, I = {inr_:4.1f} kg m2: coefficient {cs_:.5f}, speed {hi_/RPM:.2f} to {lo_/RPM:.2f} rev/min")
        else:
            out(f"      12 mm plate, I = {inr_:4.1f} kg m2: no running solution at this mean speed")
    out(f"      limit: below I = {d_e/(2*w_m**2):.6f} kg m2 the flywheel cannot give the {d_e:.2f} J at this mean speed")
    # Time-stepped check: through the pulse, then through the recharge.
    a = rk4_march(lambda th: t_motor - t_pulse, inertia, 0.0, th_p, w1, 1e-4)
    b = rk4_march(lambda th: t_motor, inertia, th_p, span, a["omega"], 1e-4)
    fx.agree("speed after the punch: energy balance vs time stepping", w2, a["omega"], 1e-10, "time stepping")
    fx.agree("speed after the recharge returns to the start", w1, b["omega"], 1e-10, "time stepping")
    t_frac = a["time"] / (a["time"] + b["time"])
    out(f"    time stepping: punch lasts {a['time']:.6f} s, recharge {b['time']:.6f} s, cycle {a['time']+b['time']:.6f} s; share of the time {t_frac:.6f} against share of the angle {frac:.6f}")
    out(f"    the cycle time at the midpoint speed would be {span/w_m:.6f} s; the stepped cycle time differs by {100*((a['time']+b['time'])-span/w_m)/(span/w_m):+.4f} %")
    fx.put(maxPunchForceN=f_max, energyPerHoleJ=e_hole, punchingFractionOfCycle=frac, motorPowerW=p_motor,
           motorEnergyDuringPunchJ=e_motor, fluctuationOfEnergyJ=d_e, inertiaKgM2=inertia, speedBeforePunchRadS=w1,
           speedAfterPunchRadS=w2, punchTimeS=a["time"], cycleTimeS=a["time"] + b["time"], timeFractionOfPunch=t_frac,
           pulseTorqueOnFlywheelShaftNm=t_pulse, motorTorqueOnFlywheelShaftNm=t_motor).done()

    out("[D06-F2] the same press with a triangular torque pulse (same energy, same angle): shape matters a little")
    fx = Fx("D06-F2", "D06", "Triangular pulse of the same energy: fluctuation from similar triangles against exact segments and time stepping",
            {"energyPerHoleJ": e_hole, "cycleSpanRad": span, "pulseAngleRad": th_p, "pulseShape": "triangle, apex at mid-pulse", "inertiaKgM2": inertia})
    pk = 2.0 * e_hole / th_p
    verts_t = [(0.0, t_motor), (0.5 * th_p, t_motor - pk), (th_p, t_motor), (span, t_motor)]
    pft = poly_fluct(verts_t, load=0.0)
    similar = e_hole * (1.0 - t_motor / pk) ** 2
    fx.agree("fluctuation: similar triangles vs exact segments", similar, pft["dE"], 1e-12, "closed form")
    w1t, w2t = midpoint_speeds(pft["dE"], inertia, w_m)
    th_a, th_b = min(pft["crossings"]), max(pft["crossings"])
    m_ = rk4_march(lambda th: poly_eval(verts_t, th), inertia, th_a, th_b, w1t, 2e-5)
    fx.agree("speed after the pulse: energy balance vs time stepping", w2t, m_["omega"], 1e-9, "time stepping")
    out(f"    peak pulse torque {pk:.4f} N m; fluctuation {pft['dE']:.4f} J against {d_e:.4f} J for the rectangle ({100*(pft['dE']-d_e)/d_e:+.3f} %); speed {w1t:.5f} to {w2t:.5f} rad/s")
    fx.put(fluctuationOfEnergyJ=pft["dE"], speedBeforePunchRadS=w1t, speedAfterPunchRadS=w2t).done()

    out("[D06-F3] the press with a flywheel far too light: it stalls inside the punch")
    inr = 0.15 * inertia
    w_start = w_m
    k0 = 0.5 * inr * w_start ** 2
    fx = Fx("D06-F3", "D06", "Stall during the working stroke: status event-limited with the stall angle",
            {"energyPerHoleJ": e_hole, "cycleSpanRad": span, "pulseAngleRad": th_p, "pulseShape": "rectangle",
             "inertiaKgM2": inr, "speedBeforePunchRadS": w_start}, "event-limited")
    th_stall = k0 / (t_pulse - t_motor)
    m_ = rk4_march(lambda th: t_motor - t_pulse, inr, 0.0, th_p, w_start, 1e-4)
    fx.agree("stall angle: energy balance vs time stepping", th_stall, m_["theta"], 1e-9, "time stepping", th_p)
    limit = 2.0 * d_e / w_start ** 2
    out(f"    I = {inr:.6f} kg m2 at {w_start:.5f} rad/s stores {k0:.4f} J but the punch needs {d_e:.4f} J from the flywheel")
    out(f"    stall at {th_stall/DEG:.4f} deg of flywheel angle ({100*th_stall/th_p:.2f} % of the punch); time stepping {m_['theta']/DEG:.4f} deg after {m_['time']:.5f} s; smallest inertia that gets through from this speed: {limit:.6f} kg m2")
    fx.put(stallAngleRad=th_stall, validIntervalRad=[0.0, th_stall], smallestInertiaToFinishThePunchKgM2=limit,
           speedAfterPunchRadS=undefined("infeasible", "The flywheel stops before the punch is through the plate."))
    fx.diag("D06.stall", "The flywheel does not hold enough energy to finish the punch. The press stops in the plate.", ["inertiaKgM2", "speedBeforePunchRadS"])
    fx.done()

    out("[D06-F4] a motor too small for the duty: 500 W against the 678.6 W the holes need")
    fx = Fx("D06-F4", "D06", "Motor power below energy per hole / cycle time: no steady duty cycle",
            {"energyPerHoleJ": e_hole, "cycleTimeS": t_cycle, "motorPowerW": 500.0}, "infeasible")
    short = 500.0 * t_cycle - e_hole
    out(f"    energy in per cycle {500*t_cycle:.2f} J, out {e_hole:.4f} J: short by {-short:.4f} J every hole; fastest steady rate with this motor {60*500/e_hole:.3f} holes a minute")
    fx.put(netEnergyPerCycleJ=short, fastestSteadyHolesPerSecond=500.0 / e_hole)
    fx.diag("D06.motor-too-small", "The motor gives less energy per cycle than one operation takes. The flywheel slows down at every hole.", ["motorPowerW"])
    fx.done()

    out("[D06-F5] riveting machine: 2.2 kW motor, each rivet takes 8 kJ in 0.8 s, flywheel 30 kg m2 at 320 rev/min before the rivet")
    p_m, e_r, t_r, inr, w1 = 2200.0, 8000.0, 0.8, 30.0, 320 * RPM
    fx = Fx("D06-F5", "D06", "Speed after one operation, and the fastest steady rate of working",
            {"motorPowerW": p_m, "energyPerOperationJ": e_r, "operationTimeS": t_r, "inertiaKgM2": inr, "speedBeforeOperationRadS": w1})
    d_e5 = e_r - p_m * t_r
    w2 = math.sqrt(w1 ** 2 - 2.0 * d_e5 / inr)
    # Time domain: constant powers, so I w dw/dt = P_motor - P_load. Classical RK4 in time over the operation.
    rate_w = lambda w_: (p_m - e_r / t_r) / (inr * w_)
    w_t, steps = w1, 8000
    h = t_r / steps
    for _ in range(steps):
        k1 = rate_w(w_t)
        k2 = rate_w(w_t + 0.5 * h * k1)
        k3 = rate_w(w_t + 0.5 * h * k2)
        k4 = rate_w(w_t + h * k3)
        w_t += h / 6.0 * (k1 + 2 * k2 + 2 * k3 + k4)
    fx.agree("speed after the operation: energy balance vs time stepping at constant power", w2, w_t, 1e-10, "time stepping")
    rate = p_m / e_r
    out(f"    flywheel gives {d_e5:.1f} J; speed falls from {w1:.5f} to {w2:.5f} rad/s ({w1/RPM:.2f} to {w2/RPM:.2f} rev/min); fastest steady rate {rate*3600:.1f} rivets an hour; recharge time {d_e5/p_m:.4f} s")
    fx.put(fluctuationOfEnergyJ=d_e5, speedAfterOperationRadS=w2, fastestSteadyOperationsPerSecond=rate, rechargeTimeS=d_e5 / p_m).done()

    out("[D06-F6] invalid duty fractions")
    for fid, frac_bad, label in (("D06-F6a", 0.0, "the operation takes no part of the cycle"),
                                 ("D06-F6b", 1.2, "the operation takes longer than the cycle")):
        fx = Fx(fid, "D06", f"Invalid input: {label}", {"energyPerOperationJ": 1000.0, "operationFractionOfCycle": frac_bad}, "invalid-input")
        fx.diag("D06.duty-fraction-out-of-range", "The operation must take more than none and less than all of the cycle.", ["operationFractionOfCycle"])
        out(f"    {label}: status invalid-input")
        fx.done()


# ----------------------------------------------------------------------------------------------------
# Driver
# ----------------------------------------------------------------------------------------------------

META = {
    "status": "DRAFT PROPOSAL. Not an approved fixture set. Not derived from the application, the lecture notes or any textbook.",
    "generator": "chapters/CH06-dynamics/reference/ch06_reference.py",
    "plan": "chapters/CH06-dynamics/MASTER_PLAN.md",
    "convention": "D-xy-ccw-v1: stroke line is +x from the crank shaft to the piston; crank angle counter-clockwise from the extended stop; torque on the crank positive counter-clockwise; SI units",
    "standardGravityMS2": G0,
    "comparisonRule": "|actual - expected| <= atol + rtol |expected| (master S4); proposed rtol 1e-9 on the natural scale of each quantity, atol 1e-12 in the same unit",
    "agreementNote": "Each agreement entry names two methods that were recomputed and compared when this file was written; --check recomputes them.",
}


def clean(v):
    """Turn -0.0 into 0.0 everywhere so the JSON has one zero."""
    if isinstance(v, float):
        return v + 0.0
    if isinstance(v, dict):
        return {k: clean(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [clean(x) for x in v]
    return v


def build() -> dict:
    REPORT.clear()
    FIXTURES.clear()
    FAILS.clear()
    WORST.clear()
    out("Chapter 6 draft plan (Dynamics, D01 to D06): reference run. DRAFT PROPOSAL, newly authored numbers.")
    out(f"Python {sys.version_info.major}.{sys.version_info.minor}, standard library only. Standard gravity {G0} m/s2.")
    block_d01()
    block_d02()
    block_d03()
    block_d05()
    block_d04()
    block_d06()
    head("Summary")
    by_topic: dict[str, int] = {}
    n_agree = 0
    for f in FIXTURES:
        by_topic[f["topic"]] = by_topic.get(f["topic"], 0) + 1
        n_agree += len(f["agreement"])
    out("fixtures: " + ", ".join(f"{k} {v}" for k, v in sorted(by_topic.items())) + f"; total {len(FIXTURES)}")
    out(f"two-method agreements checked: {n_agree}; failed: {len(FAILS)}")
    for kind in sorted(WORST):
        out(f"largest relative disagreement, {kind}: {WORST[kind]:.3e}")
    for f in FAILS:
        out("FAIL " + f)
    return clean({"meta": META, "fixtures": FIXTURES})


def differs(a, b, path: str = "") -> str | None:
    if isinstance(a, dict) and isinstance(b, dict):
        if set(a) != set(b):
            return f"{path}: keys differ"
        for k in a:
            d = differs(a[k], b[k], f"{path}/{k}")
            if d:
                return d
        return None
    if isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            return f"{path}: lengths differ"
        for i, (x, y) in enumerate(zip(a, b)):
            d = differs(x, y, f"{path}[{i}]")
            if d:
                return d
        return None
    if isinstance(a, bool) or isinstance(b, bool) or a is None or b is None or isinstance(a, str) or isinstance(b, str):
        return None if a == b else f"{path}: {a!r} != {b!r}"
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return None if abs(a - b) <= 1e-9 + 1e-9 * abs(b) else f"{path}: {a!r} != {b!r}"
    return f"{path}: types differ"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--check", action="store_true", help="recompute and compare with fixtures.json")
    group.add_argument("--write", action="store_true", help="write fixtures.json and ch06_reference_output.txt")
    args = parser.parse_args()
    data = build()
    text = "\n".join(REPORT) + "\n"
    payload = json.dumps(data, indent=1, allow_nan=False) + "\n"
    if args.write:
        if FAILS:
            sys.stderr.write("Not written: two methods disagree.\n" + "\n".join(FAILS) + "\n")
            return 1
        FIXTURE_FILE.write_text(payload, encoding="utf8", newline="\n")
        OUTPUT_FILE.write_text(text, encoding="utf8", newline="\n")
        print(f"wrote {FIXTURE_FILE.name} ({len(FIXTURES)} fixtures) and {OUTPUT_FILE.name} ({len(REPORT)} lines)")
        return 0
    if args.check:
        if FAILS:
            print("\n".join("FAIL " + f for f in FAILS))
            return 1
        if not FIXTURE_FILE.exists():
            print("FAIL fixtures.json is missing; run with --write")
            return 1
        stored = json.loads(FIXTURE_FILE.read_text(encoding="utf8"))
        diff = differs(json.loads(payload), stored)
        if diff:
            print("FAIL fixtures.json differs from the recomputed values at " + diff)
            return 1
        n_agree = sum(len(f["agreement"]) for f in FIXTURES)
        print(f"PASS {len(FIXTURES)} fixtures recomputed and equal to fixtures.json; {n_agree} two-method agreements within tolerance")
        for kind in sorted(WORST):
            print(f"  largest relative disagreement, {kind}: {WORST[kind]:.3e}")
        return 0
    sys.stdout.write(text)
    return 1 if FAILS else 0


if __name__ == "__main__":
    raise SystemExit(main())
