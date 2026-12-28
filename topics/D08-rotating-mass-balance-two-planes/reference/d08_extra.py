#!/usr/bin/env python3
"""D08: the values that the specification (revision 0.4) and the lesson manuscript need and that
d08_reference.py does not print. Sections E8 to E10 were added at the end in revision 0.4.
 Cited as d08x:Ln, line n of d08_extra_output.txt.

Python 3.11 standard library only. It imports the topic's own reference script d08_reference.py
(nothing else of the repository) with that script's printing captured, checks that the captured text
is the committed d08_reference_output.txt, and computes with that script's functions. The main output
and its line numbers are not changed by this file.

Run from this folder:  py -3.11 -B d08_extra.py > d08_extra_output.txt
"""
import cmath
import contextlib
import io
import itertools
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
_buf = io.StringIO()
with contextlib.redirect_stdout(_buf):
    import d08_reference as R  # noqa: E402  (the topic's own reference script)

try:
    sys.stdout.reconfigure(newline="\n")
except AttributeError:  # pragma: no cover
    pass

if _buf.getvalue().splitlines() != (HERE / "d08_reference_output.txt").read_text(encoding="ascii").splitlines():
    sys.exit("d08_reference_output.txt is not the current output of d08_reference.py: re-run it first")

RAD, RPMS = R.RAD, R.RPMS
P = R.PRESET
W900 = 900.0 * RPMS


def quiet(ms, zL, zM, rL, rM, zref=None):
    return R.case("x", ms, zL, zM, rL, rM, zref=zref, quiet=True)


def placed(p, tL, tM):
    return P + [(p["mL"], 0.125, float(tL), 0.1), (p["mM"], 0.125, float(tM), 0.7)]


def parts(name, ms):
    xs = ", ".join(f"{m * r * math.cos(t * RAD) * 1000:.2f}" for m, r, t, z in ms)
    ys = ", ".join(f"{m * r * math.sin(t * RAD) * 1000:.2f}" for m, r, t, z in ms)
    R.out(f"{name} m r x parts kg mm (2 decimals)", xs)
    R.out(f"{name} m r y parts kg mm (2 decimals)", ys)


print("D08 ROTATING MASS BALANCE: TWO PLANES - additional values (d08_extra.py, specification revision 0.4)")
print("Python", sys.version.split()[0])
p = quiet(P, 0.1, 0.7, 0.125, 0.125)

R.head("E1. CONCEPT VALUES")
R.out("A001 pair: pull of one mass at 900 rev/min, m r omega^2, N", R.full(1.0 * 0.100 * W900 ** 2))
for gap in (0.6, 0.3):
    q = quiet(P, 0.4 - gap / 2, 0.4 + gap / 2, 0.125, 0.125)
    R.out(f"preset, planes centred at 400 mm, gap {R.s6(gap * 1000)} mm: masses L, M kg", f"{R.full(q['mL'])}, {R.full(q['mM'])}")

R.head("E2. COUPLE POLYGON OF THE PRESET ABOUT PLANE M (z = 700 mm)")
for k, (m, r, t, z) in enumerate(P, 1):
    mrz = m * r * (z - 0.7)
    R.out(f"mass {k}: m r z about M kg mm^2; arrow direction deg", f"{R.s6(mrz * 1e6)}; {R.s6(R.wrap_deg(t + 180.0 if mrz < 0 else t))}")
cx, cy = R.comp_couple(P, 0.7)
R.out("U_z about M: kg mm^2 at deg", f"{R.s6(math.hypot(cx, cy) * 1e6)} at {R.s6(R.ang_deg(cx, cy))}")
R.out("closing side from the last head back to O: direction deg", R.s6(R.wrap_deg(R.ang_deg(cx, cy) + 180.0)))
R.out("C_L = U_z / (z_M - z_L): kg mm at deg", f"{R.s6(math.hypot(cx, cy) / 0.6 * 1000)} at {R.s6(R.ang_deg(cx, cy))}")

R.head("E3. ACTIVITY A003: EVERY WHOLE-DEGREE PAIR THAT SHOWS BOTH CLOSED MARKERS")
closed = []
for tM in range(360):
    v = complex(p["cx"], p["cy"]) + cmath.rect(p["CM"] * 0.6, tM * RAD)
    if abs(v) / 0.001 < 0.5:
        for tL in range(360):
            u = R.size(R.comp_force(placed(p, tL, tM)))
            if u / 0.002 < 0.5:
                closed.append((tL, tM))
for tL, tM in closed:
    fa, fb = R.lever_bearings(placed(p, tL, tM), 0.0, 0.8, W900)
    u = R.size(R.comp_force(placed(p, tL, tM)))
    R.out(f"L {tL} deg, M {tM} deg: force left kg mm; loads A, B N", f"{R.sf(u * 1000, 3)}; {R.sf(abs(fa), 3)}, {R.sf(abs(fb), 3)}")
R.out("number of pairs", str(len(closed)))

R.head("E4. ITEM P107 WITH THE NEW MASS AS PRINTED (planes and bearings of P107, 1000 rev/min)")
for mass in (1.414, 1.41):
    fa, fb = R.lever_bearings(R.P107 + [(mass, 0.1, 225.0, 0.1)], 0.0, 0.7, 1000 * RPMS)
    exact = R.r107["FA"]
    ok = R.accept(abs(fa), exact, 0.05) and R.accept(abs(fb), exact, 0.05)
    R.out(f"mass {mass} kg: loads A, B N", f"{abs(fa):.2f}, {abs(fb):.2f}; " + ("both accepted" if ok else "NOT both accepted"))

R.head("E5. WORKING VALUES FOR THE STEPS AND THE DRAWINGS")
parts("P001", R.P001)
R.out("P002: drawing reading 35.8 units = 35800 kg mm^2; divided by 600 mm, kg mm", f"{35800 / 600:.1f}")
R.out("P006: drawing reading 41.1 units = 41100 kg mm^2; divided by 700 mm, kg mm", f"{41100 / 700:.1f}")
R.out("P001: C_M x, y kg mm", f"{R.r1['mx'] * 1000:.2f}, {R.r1['my'] * 1000:.2f}")
R.out("P001: C_L x, y kg mm", f"{R.r1['lx'] * 1000:.2f}, {R.r1['ly'] * 1000:.2f}")
R.out("P105: lever shares of B (z/600) for the two masses", f"{150 / 600:.3f}, {500 / 600:.3f}")

for name, ms, zref in (("P001", R.P001, 0.0), ("P003", R.P003, 0.0), ("P005", R.P005, 0.0), ("P007 about M", R.P007, 0.55)):
    cx, cy = R.comp_couple(ms, zref)
    R.out(f"{name}: couple sums x, y kg mm^2 (4 s.f.)", f"{R.sf(cx * 1e6, 4)}, {R.sf(cy * 1e6, 4)}")
R.out("P004: revolutions per second at 1500 rev/min", f"{1500 / 60:g}")
R.out("P007 slip: L mass placed along the closing side, angle deg", R.s6(R.wrap_deg(quiet(R.P007, 0.05, 0.55, 0.1, 0.1)["Lang"] + 180.0)))

R.head("E6. FIXTURE VALUES")
q19 = quiet([(1.0, 0.1, 0.0, -0.1)], 0.0, 0.5, 0.1, 0.1)
R.out("F19: one mass 1.0 kg at 100 mm, 0 deg, z -100 mm; planes 0, 500 mm: masses L, M kg", f"{R.full(q19['mL'])}, {R.full(q19['mM'])}")
R.out("F19: correction angles L, M deg", f"{R.s6(q19['Lang'])}, {R.s6(q19['Mang'])}")

R.head("E7. PARTS WITH ONE MORE FIGURE, WHERE THE ROUNDED PARTS DO NOT ADD TO THE PRINTED SUM")
m2 = R.P005[1]
R.out("P005 mass 2: m r x kg mm; m r z x kg mm^2", f"{m2[0] * m2[1] * math.cos(m2[2] * RAD) * 1000:.2f}; {m2[0] * m2[1] * m2[3] * math.cos(m2[2] * RAD) * 1e6:.0f}")
R.out("P005: couple sum x kg mm^2 (5 s.f.)", R.sf(R.comp_couple(R.P005, 0.0)[0] * 1e6, 5))
m2 = R.P003[1]
R.out("P003 mass 2: m r x kg mm", f"{m2[0] * m2[1] * math.cos(m2[2] * RAD) * 1000:.2f}")


# ----------------------------------------------------------------------------------------
# Sections added in revision 0.4 (audit repair). Everything above keeps its line numbers.
# ----------------------------------------------------------------------------------------


def mag(x, y):
    return math.hypot(x, y)


def loads(ms, zA, zB, w):
    return R.lever_bearings(ms, zA, zB, w)


def ang(v):
    return R.ang_deg(v.real, v.imag)


R.head("E8. FULL VALUES THE FIXTURES CITE (fixture identifier and key; SI, angles in degrees)")


def full_line(fid, key, unit, value):
    print(f"  D08-{fid} {key} ({unit})".ljust(62) + " " + R.full(value))


fa, fb = loads(P, 0.0, 0.8, W900)
corrected = P + [(p["mL"], 0.125, p["Lang"], 0.1), (p["mM"], 0.125, p["Mang"], 0.7)]
after_a, after_b, _ = R.samples_bearings(corrected, 0.0, 0.8, W900)
full_line("F1", "correctionL", "kg m", p["CL"])
full_line("F1", "correctionM", "kg m", p["CM"])
full_line("F1", "bearingForceAAngle", "deg", ang(fa))
full_line("F1", "bearingForceBAngle", "deg", ang(fb))
full_line("F1", "bearingForceAfterCorrection", "N", max(after_a, after_b))
for i, zr in enumerate((0.0, 0.7, 0.4, -0.35, 1.5)):
    full_line("F2", f"reference{i}.couple", "kg m^2", mag(*R.comp_couple(P, zr)))
    full_line("F2", f"reference{i}.correctionL", "kg m", p["CL"])
    full_line("F2", f"reference{i}.correctionM", "kg m", p["CM"])
pa, _pb = loads(R.PAIR, 0.0, 0.8, W900)
full_line("F5", "bearingForceAAngle", "deg", ang(pa))
for tM in (43, 44):
    left = abs(complex(p["cx"], p["cy"]) + cmath.rect(p["CM"] * 0.6, tM * RAD))
    full_line("F7", f"couplePlaneM{tM}.residualCouple", "kg m^2", left)
full_line("F8", "closingCoupleUnits", "drawing unit", p["CM"] * 0.6 / 0.001)
full_line("F8", "forceArrowMUnits", "drawing unit", p["CM"] / 0.002)
full_line("F8", "closingForceUnits", "drawing unit", p["CL"] / 0.002)
SOLVED = (("F24", R.P001, 0.0, 0.75, 0.15), ("F25", R.P002, 0.0, 0.6, 0.1), ("F26", R.P003, 0.0, 0.5, 0.1),
          ("F28", R.P005, 0.0, 0.6, 0.12), ("F29", R.P006, 0.0, 0.7, 0.12), ("F30", R.P007, 0.05, 0.55, 0.1),
          ("F31", R.P008, 0.0, 0.6, 0.1), ("F34", R.P103, 0.05, 0.65, 0.12), ("F35", R.P104, 0.0, 0.6, 0.1))
for fid, ms, zL, zM, radius in SOLVED:
    q = quiet(ms, zL, zM, radius, radius, zref=0.55 if fid == "F30" else 0.6 if fid == "F35" else None)
    full_line(fid, "correctionL", "kg m", q["CL"])
    full_line(fid, "correctionM", "kg m", q["CM"])
for fid, g in (("F25", R.g2), ("F29", R.g6)):
    for key, name in (("worstDrawingErrorM", "worst_M"), ("boundM", "tau_M"), ("worstDrawingErrorL", "worst_L"), ("boundL", "tau_L")):
        full_line(fid, key, "kg m", g[name])
full_line("F33", "worstCoupleReading", "kg m^2", R.g102["worst_c"])

R.head("E9. PRACTICE FEEDBACK AND PRINTED PRACTICE ANSWERS (fixture D08-F40)")
q5 = quiet(R.P005, 0.0, 0.6, 0.12, 0.12)
q6 = quiet(R.P006, 0.0, 0.7, 0.12, 0.12)
q7 = quiet(R.P007, 0.05, 0.55, 0.1, 0.1, zref=0.55)
q8 = quiet(R.P008, 0.0, 0.6, 0.1, 0.1)
w750, w1200 = 750 * RPMS, 1200 * RPMS
f5a, f5b = loads(R.P005, 0.0, 0.6, w750)
f8a, _f8b = loads(R.P008, 0.0, 0.6, w1200)


def printed_ok(q):
    return (R.accept(float(R.sf(q["mL"], 3)), q["mL"], 0.0005) and R.accept(float(R.sf(q["mM"], 3)), q["mM"], 0.0005)
            and R.accept_ang(round(q["Lang"], 1), q["Lang"]) and R.accept_ang(round(q["Mang"], 1), q["Mang"]))


# P005 slip 1: the couple divided by 500 mm (z of the last mass) instead of the plane gap 600 mm
u5 = complex(q5["ux"], q5["uy"])
cm500 = -complex(q5["cx"], q5["cy"]) / 0.5
cl500 = -u5 - cm500
slip_mM = abs(cm500) / 0.12
slip_mL = abs(cl500) / 0.12
slip_noM = abs(u5) / 0.12
R.out("P005 slip, divided by 500 mm: masses L, M kg", f"{R.sf(slip_mL, 3)}, {R.sf(slip_mM, 3)}")
R.out("P005 slip, M mass left out of the force sum: mass L kg; angle deg",
      f"{R.sf(slip_noM, 3)}; {R.sf(R.wrap_deg(q5['Uang'] + 180.0), 4)}")
# P007 slip 2: the position z (from the zero mark) used as the arm
u7_0 = R.comp_couple(R.P007, 0.0)
slip_7 = mag(*u7_0) / 0.5 / 0.1
R.out("P007 slip, z used as the arm: couple sum size kg mm^2; mass L kg",
      f"{R.sf(mag(*u7_0) * 1e6, 4)}; {R.sf(slip_7, 3)}")
PRACTICE = []


def practice_check(label, wanted, ok):
    PRACTICE.append(ok == wanted)
    R.out(label, ("accepted" if ok else "rejected") + ("" if ok == wanted else "   <-- NOT AS INTENDED"))


practice_check("P005: printed answers and loads accepted", True,
               printed_ok(q5) and R.accept(float(R.sf(abs(f5a), 3)), abs(f5a), 0.05)
               and R.accept(float(R.sf(abs(f5b), 3)), abs(f5b), 0.05))
practice_check("P005: couple divided by 500 mm (mass in M)", False, R.accept(slip_mM, q5["mM"], 0.0005))
practice_check("P005: couple divided by 500 mm (mass in L)", False, R.accept(slip_mL, q5["mL"], 0.0005))
practice_check("P005: M mass left out of the force sum (mass in L)", False, R.accept(slip_noM, q5["mL"], 0.0005))
practice_check("P006: printed answers accepted", True, printed_ok(q6))
practice_check("P007: printed answers accepted", True, printed_ok(q7))
practice_check("P007: L mass placed along the closing side (angle)", False,
               R.accept_ang(R.wrap_deg(q7["Lang"] + 180.0), q7["Lang"]))
practice_check("P007: z used as the arm (mass in L)", False, R.accept(slip_7, q7["mL"], 0.0005))
practice_check("P008: printed load and masses accepted", True,
               printed_ok(q8) and R.accept(float(R.sf(abs(f8a), 3)), abs(f8a), 0.05))
R.out("practice items behaving as intended", f"{sum(PRACTICE)} of {len(PRACTICE)}")

R.head("E10. WORKING VALUES ADDED IN REVISION 0.4")
R.out("A001: distance between the two masses m; moment N m", f"0.400; {R.sf(1.0 * 0.1 * W900 ** 2 * 0.4, 4)}")
shares_b = [complex(math.cos(t * RAD), math.sin(t * RAD)) * m * r * 1000 * (z / 0.8) for m, r, t, z in P]
shares_a = [complex(math.cos(t * RAD), math.sin(t * RAD)) * m * r * 1000 * (1 - z / 0.8) for m, r, t, z in P]
R.out("preset: share of each pull on B, z / 800", ", ".join(f"{z / 0.8:.3f}" for m, r, t, z in P))
R.out("preset: m r shares on B; on A (kg mm)",
      ", ".join(R.sf(abs(v), 3) for v in shares_b) + "; " + ", ".join(R.sf(abs(v), 3) for v in shares_a))
for name, sh in (("B", shares_b), ("A", shares_a)):
    R.out(f"preset bearing {name}: x parts kg mm", ", ".join(f"{v.real:.2f}" for v in sh))
    R.out(f"preset bearing {name}: y parts kg mm", ", ".join(f"{v.imag:.2f}" for v in sh))
    s = sum(sh, 0j)
    R.out(f"preset bearing {name}: sum x, y; size kg mm at deg",
          f"{s.real:.2f}, {s.imag:.2f}; {abs(s):.2f} at {R.ang_deg(s.real, s.imag):.1f}")
m_about_M = [m * r * (z - 0.5) * 1e6 for m, r, t, z in R.P003]
cMx, cMy = R.comp_couple(R.P003, 0.5)
R.out("P003 about M: m r x arm kg mm^2", ", ".join(f"{v:.0f}" for v in m_about_M))
R.out("P003 about M: x parts; y parts kg mm^2",
      ", ".join(f"{v * math.cos(x[2] * RAD):.0f}" for v, x in zip(m_about_M, R.P003)) + "; "
      + ", ".join(f"{v * math.sin(x[2] * RAD) + 0.0:.0f}" for v, x in zip(m_about_M, R.P003)))
R.out("P003 about M: couple sums x, y; size kg mm^2 at deg",
      f"{cMx * 1e6:.0f}, {cMy * 1e6:.0f}; {mag(cMx, cMy) * 1e6:.0f} at {R.ang_deg(cMx, cMy):.1f}")
R.out("P003 about M: L mass m r = U_z / 500, kg mm", f"{mag(cMx, cMy) / 0.5 * 1000:.2f}")
R.out("P001: C_M x; U x; C_L x (kg mm, 2 decimals)",
      f"{R.r1['mx'] * 1000:.2f}; {R.r1['ux'] * 1000:.2f}; {R.r1['lx'] * 1000:.2f}")
R.out("P001: C_M y; U y; C_L y (kg mm, 3 decimals)",
      f"{R.r1['my'] * 1000:.3f}; {R.r1['uy'] * 1000:.3f}; {R.r1['ly'] * 1000:.3f}")
q2 = quiet(R.P002, 0.0, 0.6, 0.1, 0.1)
closing = q2["CM"] * 0.6 / 0.001
R.out("P002 drawing: couple closing side units; kg mm^2; / 600 mm",
      f"{closing:.2f}; {closing * 1000:.0f}; {closing * 1000 / 600:.2f}")
R.out("P002 drawing: M arrow units; L closing side units; kg mm",
      f"{closing * 1000 / 600 / 2:.2f}; {q2['CL'] / 0.002:.2f}; {round(q2['CL'] / 0.002, 2) * 2:.2f}")
closing = q6["CM"] * 0.7 / 0.001
R.out("P006 drawing: couple closing side units; kg mm^2; / 700 mm",
      f"{closing:.3f}; {closing * 1000:.0f}; {closing * 1000 / 700:.2f}")
R.out("P006 drawing: L closing side units; kg mm; mass kg",
      f"{q6['CL'] / 0.002:.2f}; {round(q6['CL'] / 0.002, 2) * 2:.2f}; {q6['mL']:.4f}")
R.out("concept 5: U_z about M kg mm^2; / 600 mm", f"{R.r1 and mag(*R.comp_couple(P, 0.7)) * 1e6:.0f}; {mag(*R.comp_couple(P, 0.7)) / 0.6 * 1000:.2f}")
w8 = 1200 * RPMS
uz8 = q8["Uz"]
R.out("P008: omega rad/s; U_z kg m^2; couple N m; force N",
      f"{w8:.2f}; {uz8:.6f}; {w8 ** 2 * uz8:.2f}; {w8 ** 2 * uz8 / 0.6:.2f}")
R.out("P104: U_z about M kg mm^2 (1 decimal)", f"{mag(*R.comp_couple(R.P104, 0.6)) * 1e6:.1f}")


def careful(ms, zL, zM, half_unit=False):
    """Worst errors of C_M and C_L (kg mm) when every arrow is within 1 deg and 1 percent of its
    length (with half_unit: or half a drawing unit, if larger) and both closing sides are read
    exactly: every corner."""
    gap = zM - zL
    (lx, ly), (mx, my) = R.comp_corrections(ms, zL, zM, zL)
    ac = R.arrows_couple(ms, zL, 0.001)
    af = R.arrows_force(ms, 0.002)
    corners = list(itertools.product((-1, 1), repeat=2))
    floor, R.LEN_ABS = R.LEN_ABS, (R.LEN_ABS if half_unit else 0.0)
    worst_m = worst_l = 0.0
    for signs in itertools.product(corners, repeat=len(ac)):
        px, py = R.drawn(ac, signs)
        ex, ey = -px * 0.001 / gap, -py * 0.001 / gap
        worst_m = max(worst_m, math.hypot(ex - mx, ey - my))
        second = af + [(math.hypot(ex, ey) / 0.002, R.ang_deg(ex, ey))]
        for signs2 in itertools.product(corners, repeat=len(second)):
            fx, fy = R.drawn(second, signs2)
            worst_l = max(worst_l, math.hypot(-fx * 0.002 - lx, -fy * 0.002 - ly))
    R.LEN_ABS = floor
    return worst_m * 1000, worst_l * 1000


for name, ms, zM in (("P002", R.P002, 0.6), ("P006", R.P006, 0.7)):
    em, el = careful(ms, 0.0, zM)
    R.out(f"{name}: arrows within 1 deg and 1 percent: worst C_M, C_L error kg mm", f"{em:.2f}, {el:.2f}")
q7L = R.comp_couple(R.P007, 0.05)
R.out("P007 couple about L: size kg mm^2; angle deg (more figures)",
      f"{math.hypot(*q7L) * 1e6:.2f}; {R.ang_deg(*q7L):.4f}")
for name, ms, zM in (("P002", R.P002, 0.6), ("P006", R.P006, 0.7)):
    em, el = careful(ms, 0.0, zM, half_unit=True)
    R.out(f"{name}: within 1 deg and 1 percent or half a unit: worst C_M, C_L error kg mm", f"{em:.2f}, {el:.2f}")


# ----------------------------------------------------------------------------------------
# Section added for the written lesson pages. Everything above keeps its line numbers.
# make_fixtures.py copies WRITTEN into the "written" block of the fixtures.
# ----------------------------------------------------------------------------------------

R.head("E11. NUMBERS OF THE WRITTEN LESSON PAGES THAT NO FIXTURE HOLDS")
WRITTEN = {}


def wr(key, value, unit):
    """One number (or list) for the written pages, printed in full."""
    WRITTEN[key] = (value, unit)
    values = value if isinstance(value, list) else [value]
    print(f"  E11 {key} ({unit})".ljust(62) + " " + ", ".join(R.full(float(v)) for v in values))


def turned_round(ms, k):
    """The list with mass k (from 1) on the other side of the z = 0 plane, so its couple arrow is turned."""
    return [(m, r, t, -z) if i == k else (m, r, t, z) for i, (m, r, t, z) in enumerate(ms, 1)]


def away_from(ms, z0):
    """Every mass moved to the far side of z0 by its distance from it: all arms positive about z0."""
    return [(m, r, t, z0 + abs(z - z0)) for m, r, t, z in ms]


# Practice 1 and 3: the slips
wr("p005SlipCouple500MassL", slip_mL, "kg")
wr("p005SlipCouple500MassM", slip_mM, "kg")
wr("p005SlipNoMMassL", slip_noM, "kg")
wr("p005SlipNoMAngleDeg", R.wrap_deg(q5["Uang"] + 180.0), "deg")
wr("p007SlipZAsArmMassL", slip_7, "kg")
wr("p007SlipAlongClosingDeg", R.wrap_deg(q7["Lang"] + 180.0), "deg")
# Question 2: the third couple arrow turned the wrong way
s102 = R.comp_couple(turned_round(R.P102, 3), 0.0)
wr("p102SlipCouple", mag(*s102), "kg m^2")
wr("p102SlipCoupleAngleDeg", R.ang_deg(*s102), "deg")
# Question 3: M balance left out of the force sum; arms from z = 0; the angle 180 degrees out
q103 = quiet(R.P103, 0.05, 0.65, 0.12, 0.12)
from_zero = quiet(R.P103, 0.0, 0.6, 0.12, 0.12, zref=0.0)
wr("p103SlipNoMMassL", q103["U"] / 0.12, "kg")
wr("p103SlipOutwardAngleLDeg", R.wrap_deg(q103["Lang"] + 180.0), "deg")
wr("p103SlipFromZeroMassM", from_zero["mM"], "kg")
wr("p103SlipOutwardAngleMDeg", R.wrap_deg(q103["Mang"] + 180.0), "deg")
# Question 4: every arm taken as positive about plane M
all_pos = quiet(away_from(R.P104, 0.6), 0.0, 0.6, 0.1, 0.1, zref=0.6)
wr("p104SlipAllPositiveMassL", all_pos["mL"], "kg")
wr("p104SlipAllPositiveAngleLDeg", all_pos["Lang"], "deg")
# Question 5: each bearing given half of the total force
ux, uy = R.comp_force(R.P105)
wr("p105SlipEqualShareN", (1500 * RPMS) ** 2 * mag(ux, uy) / 2, "N")
# Question 6: rev/min used as rad/s; the bearing span used as the arm of the couple
fa106, _ = loads(R.P106, 0.0, 0.6, 1800 * RPMS)
fa106_rpm, _ = loads(R.P106, 0.0, 0.6, 1800.0)
at_bearings = [(m, r, t, zb) for (m, r, t, z), zb in zip(R.P106, (0.0, 0.6))]
fa106_span, _ = loads(at_bearings, 0.0, 0.6, 1800 * RPMS)
wr("p106SlipRevPerMinN", abs(fa106_rpm), "N")
wr("p106SlipBearingSpanN", abs(fa106_span), "N")


def table(key, ms, zref):
    """The columns of a printed mass table: m r, the arm, m r x arm, and the size of their sum."""
    wr(f"{key}MassRadius", [m * r for m, r, t, z in ms], "kg m")
    wr(f"{key}Arm", [z - zref for m, r, t, z in ms], "m")
    wr(f"{key}MassRadiusArm", [m * r * (z - zref) for m, r, t, z in ms], "kg m^2")
    wr(f"{key}Couple", mag(*R.comp_couple(ms, zref)), "kg m^2")


# Mass tables of the problems, about the plane each text uses, and of the concepts
for key, ms, zref in (("p001", R.P001, 0.0), ("p002", R.P002, 0.0), ("p003", R.P003, 0.0), ("p003m", R.P003, 0.5),
                      ("p004", R.P004, 0.0), ("p005", R.P005, 0.0), ("p006", R.P006, 0.0), ("p007", R.P007, 0.55),
                      ("p008", R.P008, 0.0), ("p101p", R.SA, 0.0), ("p101q", R.SB, 0.0), ("p101r", R.SC, 0.0),
                      ("p102", R.P102, 0.0), ("p103", R.P103, 0.05), ("p104", R.P104, 0.6), ("p105", R.P105, 0.0),
                      ("p106", R.P106, 0.1), ("p107", R.P107, 0.1), ("p108", R.P108, 0.25),
                      ("c1", R.PAIR, 0.1), ("c2", P, 0.1), ("c5", P, 0.7)):
    table(key, ms, zref)


def heads(arrows):
    """Heads of arrows given as (length in drawing units, angle in degrees), head to tail: x, y, x, y, ..."""
    at, flat = 0j, []
    for length, deg in arrows:
        at += cmath.rect(length, deg * RAD)
        flat += [at.real, at.imag]
    return flat


# Drawings: arrow lengths, heads and closing sides in drawing units (worked 2, practice 2, question 2)
for key, ms, zM, s_f, s_c in (("p002", R.P002, 0.6, 0.002, 0.001), ("p006", R.P006, 0.7, 0.002, 0.001),
                              ("p102", R.P102, 0.6, 0.0015, 0.0005)):
    couple = [(m * r * abs(z) / s_c, t if z > 0 else t + 180.0) for m, r, t, z in ms if z != 0]
    force = [(m * r / s_f, t) for m, r, t, z in ms]
    q = quiet(ms, 0.0, zM, 0.1, 0.1)
    if key != "p102":
        force.append((q["CM"] / s_f, q["Mang"]))
    wr(f"{key}CoupleArrowUnits", [a for a, _ in couple], "drawing unit")
    wr(f"{key}CoupleHeads", heads(couple), "drawing unit")
    wr(f"{key}CoupleClosingUnits", q["Uz"] / s_c, "drawing unit")
    wr(f"{key}ForceArrowUnits", [a for a, _ in force], "drawing unit")
    wr(f"{key}ForceHeads", heads(force), "drawing unit")
    wr(f"{key}ForceClosingUnits", q["CL"] / s_f, "drawing unit")
# Question 5: share of each pull on bearing B, and the m r each bearing carries
wr("p105ShareB", [z / 0.6 for m, r, t, z in R.P105], "1")
wr("p105Carried", [abs(v) for v in loads(R.P105, 0.0, 0.6, 1.0)], "kg m")
# Concepts 1 and 7
wr("c1PullN", 1.0 * 0.100 * W900 ** 2, "N")
g300 = quiet(P, 0.25, 0.55, 0.125, 0.125)
wr("c7Gap300", [g300["mL"], g300["mM"]], "kg")


def parts_of(key, ms, zref):
    """The x and y parts printed in the working: of each m r and of each m r x arm, and their sums."""
    for name, values, unit in (("MassRadius", [m * r for m, r, t, z in ms], "kg m"),
                               ("MassRadiusArm", [m * r * (z - zref) for m, r, t, z in ms], "kg m^2")):
        xs = [v * math.cos(x[2] * RAD) for v, x in zip(values, ms)]
        ys = [v * math.sin(x[2] * RAD) + 0.0 for v, x in zip(values, ms)]
        wr(f"{key}{name}X", xs, unit)
        wr(f"{key}{name}Y", ys, unit)
        wr(f"{key}{name}Sum", [sum(xs), sum(ys)], unit)


for key, ms, zref in (("p001", R.P001, 0.0), ("p003", R.P003, 0.0), ("p003m", R.P003, 0.5), ("p005", R.P005, 0.0),
                      ("p007", R.P007, 0.55)):
    parts_of(key, ms, zref)
# Worked 2: how close a careful drawing comes; worked 4: turns a second
wr("p002CarefulErrors", list(careful(R.P002, 0.0, 0.6, half_unit=True)), "kg mm")
wr("p004TurnsPerSecond", 1500 / 60, "1/s")
# Concept 5: the couple polygon about plane M
wr("c5TurnedDeg", [R.wrap_deg(t + 180.0) for m, r, t, z in P], "deg")
wr("c5CoupleThreeFigures", float(R.sf(mag(*R.comp_couple(P, 0.7)) * 1e6, 3)), "kg mm^2")
wr("c5ClosingDeg", R.wrap_deg(R.ang_deg(*R.comp_couple(P, 0.7)) + 180.0), "deg")


# The steps of "L = -U - M": each term and the result, in x and y
for key, ms, zL, zM, zref in (("p001", R.P001, 0.0, 0.75, 0.0), ("p003", R.P003, 0.0, 0.5, 0.0), ("p005", R.P005, 0.0, 0.6, 0.0),
                              ("p007", R.P007, 0.05, 0.55, 0.55)):
    ux, uy = R.comp_force(ms)
    (lx, ly), (mx, my) = R.comp_corrections(ms, zL, zM, zref)
    wr(f"{key}MinusU", [-ux, -uy], "kg m")
    wr(f"{key}MinusM", [-mx, -my], "kg m")
    wr(f"{key}L", [lx, ly], "kg m")
# Practice 3: the couple about plane L, for comparison
wr("p007AboutL", mag(*R.comp_couple(R.P007, 0.05)), "kg m^2")
wr("p007AboutLDeg", R.ang_deg(*R.comp_couple(R.P007, 0.05)), "deg")
# Concept 6: the share of each pull on bearing B
wr("c6ShareB", [z / 0.8 for m, r, t, z in P], "1")
# Worked 3 about M: the direction each turned couple arrow is drawn at
wr("p003mTurnedDeg", [R.wrap_deg(t + 180.0) if z - 0.5 < 0 else t for m, r, t, z in R.P003], "deg")
# Concept 6: the parts of the shares on each bearing and their sums
for name, sh in (("A", shares_a), ("B", shares_b)):
    wr(f"c6{name}X", [v.real for v in sh] + [sum(sh, 0j).real], "kg mm")
    wr(f"c6{name}Y", [v.imag + 0.0 for v in sh] + [sum(sh, 0j).imag], "kg mm")
    wr(f"c6{name}Sum", [abs(sum(sh, 0j)), R.ang_deg(sum(sh, 0j).real, sum(sh, 0j).imag)], "kg mm and deg")
wr("c6CarriedKgM", [abs(sum(shares_a, 0j)) / 1000, abs(sum(shares_b, 0j)) / 1000], "kg m")
