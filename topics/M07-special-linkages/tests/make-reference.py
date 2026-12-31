"""Independent 50-digit reference for the M07 toggle clamp model (preview model tests).

Run: PYTHONPATH=<dir with mpmath> python3 make-reference.py > reference.json
Method differs from the model on purpose: the model closes the loop with the law of cosines (circle-circle intersection) and a branch rule;
this script places the pins with a 2x2 rotation matrix and finds the arm angle by Newton's method on |B - C(theta)|^2 = b^2 from the toggle-position arm angle,
then gets d(theta)/d(phi) by numerical differentiation of that solution (not the instantaneous-centre formula).
Hand check of the toggle position: A = (83, 20) mm, C = (-30, 20) mm, so |AC| = 113 = a + b = 32 + 81: the three pins are in line.
Reference execution, not faculty approval. All dimensions are proposals (chapter SSOT OI-04, OI-06).
"""
import json
from mpmath import mp, mpf, cos, sin, pi, atan2, sqrt, findroot, diff, matrix

mp.dps = 50
A = (mpf('0.083'), mpf('0.020')); a = mpf('0.032'); b = mpf('0.081'); c = (mpf('0.030'), mpf('-0.020')); jaw = mpf('0.105')

def rot(v, q):
    R = matrix([[cos(q), -sin(q)], [sin(q), cos(q)]]); w = R * matrix([v[0], v[1]]); return (w[0], w[1])

C_dead = rot(c, pi)
assert abs(sqrt((A[0] - C_dead[0]) ** 2 + (A[1] - C_dead[1]) ** 2) - (a + b)) < mpf('1e-40'), 'pins not collinear in the toggle position'
phi_dead = atan2(C_dead[1] - A[1], C_dead[0] - A[0])

def theta_near(hrad, t0):
    """Solve the loop closure for the arm angle near t0 (continuation from the neighbouring pose keeps the clamp's own branch)."""
    phi = phi_dead + hrad
    B = (A[0] + a * cos(phi), A[1] + a * sin(phi))
    f = lambda t: (rot(c, t)[0] - B[0]) ** 2 + (rot(c, t)[1] - B[1]) ** 2 - b ** 2
    return B, findroot(f, t0, solver='newton', tol=mpf('1e-60'), maxsteps=100, verify=False)

# walk outward from the toggle position one degree at a time on each side, so every pose starts from the previous root
solved = {0: theta_near(mpf(0), pi - mpf('1e-6'))}
for sgn in (1, -1):
    t = solved[0][1]
    for d in range(1, 111 if sgn > 0 else 11):
        B, t = theta_near(mpf(sgn * d) * pi / 180, t); solved[sgn * d] = (B, t)

rows = []
for hd in [-10, -5, -3, 0, 1, 2, 5, 10, 15, 20, 30, 40, 45, 50, 55, 60, 70, 80, 85, 90, 95, 100, 110]:
    B, t = solved[hd]
    C = rot(c, t); J = rot((jaw, mpf(0)), t)
    h = mpf(hd) * pi / 180
    # d theta / d phi by a central difference of the solved arm angle (tiny step, 50 digits)
    e = mpf('1e-20'); dth = (theta_near(h + e, t)[1] - theta_near(h - e, t)[1]) / (2 * e)
    rows.append({'hDeg': hd, 'B': [float(B[0]), float(B[1])], 'C': [float(C[0]), float(C[1])], 'J': [float(J[0]), float(J[1])],
                 'thetaDeg': float(t * 180 / pi), 'rise': float(jaw * abs(t - pi)), 'armPerHandle': float(dth)})
print(json.dumps({'note': 'mpmath 50 digits, Newton on the loop closure; see make-reference.py', 'dims': {'A': [0.083, 0.02], 'a': 0.032, 'b': 0.081, 'c': [0.03, -0.02], 'jaw': 0.105}, 'poses': rows}, indent=1))
