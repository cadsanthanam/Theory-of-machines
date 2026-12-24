#!/usr/bin/env python3
"""D09: the few numbers added in SSOT revision 0.3, beside d09_reference.py (which is unchanged).

Python 3.11 standard library only. It imports the topic's own reference script d09_reference.py
(nothing else of the repository) with that script's printing captured, and checks that the captured
text is the committed d09_reference_output.txt.

Run from this folder:  py -3.11 -B d09_extra.py > d09_extra_output.txt   (cited as d09x:Ln)
"""
import contextlib
import io
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
_buf = io.TextIOWrapper(io.BytesIO(), encoding="utf-8")  # the script calls stdout.reconfigure
with contextlib.redirect_stdout(_buf):
    import d09_reference as R  # noqa: E402  (it reads the chapter output by a path relative to this folder)
_buf.flush()
if _buf.buffer.getvalue().decode("utf-8").splitlines() != (HERE / "d09_reference_output.txt").read_text(encoding="ascii").splitlines():
    sys.exit("d09_reference_output.txt is not the current output of d09_reference.py: re-run it first")
sys.stdout.reconfigure(newline="\n")

ORDERS = (1, 2, 4, 6, 8)
LIMIT = 2 ** 17
TOL = 1e-12


def doubled(r, l, m=0.8, w=100.0):
    """The rule of SSOT 2.1 (revision 0.3): start at 360 points and double until H1..H8 agree."""
    P = m * r * w * w
    n = 360
    a = R.harmonics_trap(m, r, l, w, npts=n)
    first = a
    while 2 * n <= LIMIT:
        b = R.harmonics_trap(m, r, l, w, npts=2 * n)
        step = max(abs(a[k] - b[k]) for k in ORDERS) / P
        if step <= TOL:
            return n, step, max(abs(first[k] - b[k]) for k in ORDERS) / P
        n, a = 2 * n, b
    return None, step, max(abs(first[k] - a[k]) for k in ORDERS) / P


print("D09 extra numbers for SSOT revision 0.3 (d09_extra.py); standard library only")
print()
print("1. Exact harmonics for a rod barely longer than the crank (r 120 mm, 0.8 kg, 100 rad/s)")
print("   n = l / r ; points at which doubling stops ; last change of P ; error of the 360-point values of P")
for n in (1.25, 1.05, 1.01, 1.002, 1.0001):
    N, step, err360 = doubled(0.120, 0.120 * n)
    print(f"   n {n:g} ; points {N if N else 'not converged by 131072'} ; step {step:.1e} ; 360-point error {err360:.1e}")
N, step, err360 = doubled(0.120, 0.120 * (1 + 1e-9))
print(f"   n 1 + 1e-9 ; points {N if N else 'not converged by 131072'} ; step {step:.1e}")
print()

print("2. Rod-to-crank ratio at which the short form misses by 5 % of P, at a quarter turn")
lo, hi = 1.5, 4.0
for _ in range(100):
    mid = 0.5 * (lo + hi)
    if 1 / math.sqrt(mid * mid - 1) - 1 / mid > 0.05:
        lo = mid
    else:
        hi = mid
n5 = 0.5 * (lo + hi)
chk = R.cylinder("n5", 0.8, 0.04, 0.04 * n5, 100.0, quiet=True)
print(f"   n from 1/sqrt(n^2 - 1) - 1/n = 0.05 (full; 4 s.f.)  {n5!r}; {n5:.4g}")
print(f"   largest gap over a turn at that n, % of P; at deg   {100 * chk['gap'] / chk['P']:.6g}; {chk['gapang']:.4g}")
print()

print("3. Numbers used in learner text or feedback that the main output does not print")
P101 = R.P101
print(f"   P001: crank angle of the largest exact force left in any direction, deg (full; 3 s.f.)  {R.P001['enang']!r}; {R.P001['enang']:.3g}")
print(f"   P101 slip: S taken as P times n = 4, N (full; 4 s.f.)  {P101['P'] * 4!r}; {P101['P'] * 4:.4g}")
print()

print("4. The parts of the exact force F = P [cos t + A / B] shown in the worked solutions (4 s.f.)")
print("   case ; n, t deg ; A = n^2 cos 2t + sin^4 t ; B = (n^2 - sin^2 t)^1.5 ; A / B ; cos t + A / B ; F N")
for name, case, deg in (("P001", R.P001, 30), ("P005", R.P005, 45), ("P102", R.P102, 90)):
    n, t = case["n"], math.radians(deg)
    a = n * n * math.cos(2 * t) + math.sin(t) ** 4
    b = (n * n - math.sin(t) ** 2) ** 1.5
    c = 0.0 if abs(math.cos(t)) < 1e-12 else math.cos(t)
    force = case["P"] * (c + a / b)
    assert abs(force - case["at"][deg]["exact"]) <= 1e-9 * case["P"]
    print(f"   {name} ; {n:.4g}, {deg} ; {a:.4g} ; {b:.4g} ; {a / b:.4g} ; {c + a / b:.4g} ; {force:.4g}")
