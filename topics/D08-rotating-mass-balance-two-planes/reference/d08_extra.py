#!/usr/bin/env python3
"""D08: the values that the specification (revision 0.3) and the lesson manuscript need and that
d08_reference.py does not print. Cited as d08x:Ln, line n of d08_extra_output.txt.

Python 3.11 standard library only. It imports the topic's own reference script d08_reference.py
(nothing else of the repository) with that script's printing captured, checks that the captured text
is the committed d08_reference_output.txt, and computes with that script's functions. The main output
and its line numbers are not changed by this file.

Run from this folder:  py -3.11 -B d08_extra.py > d08_extra_output.txt
"""
import cmath
import contextlib
import io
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


print("D08 ROTATING MASS BALANCE: TWO PLANES - additional values (d08_extra.py, specification revision 0.3)")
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
