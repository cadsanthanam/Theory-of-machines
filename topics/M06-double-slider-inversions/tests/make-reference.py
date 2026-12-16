"""Independent 50-digit reference for the M06 position model (preview model tests).

Run: PYTHONPATH=<dir with mpmath> python3 make-reference.py > reference.json
Methods differ from the model's closed forms on purpose (as in the draft SSOT section 5):
  trammel: place A and B by the imposed bar direction and length L = a + b, then interpolate P = A + (b/L)(B - A);
  yoke:    rotate the physical crank vector with a 2x2 rotation matrix and project on the slide axes;
  Oldham:  solve the 2x2 linear system s u - t v = B - A for the disc centre (no double-angle formula).
Ledger values of the draft SSOT (branch harden/m06, section 5: T1-T6, Y1-Y4, O1-O4) are asserted to 1e-12 m; a mismatch stops the script.
Reference execution, not faculty approval.
"""
import json
from mpmath import mp, mpf, cos, sin, pi, matrix, lu_solve

mp.dps = 50
rows = []

def trammel(a, b, qdeg):
    q = mpf(qdeg) * pi / 180
    L = mpf(a) + mpf(b)
    A = (L * cos(q), mpf(0)); B = (mpf(0), L * sin(q))        # bar direction fixed by the sliders
    P = (A[0] + (mpf(b) / L) * (B[0] - A[0]), A[1] + (mpf(b) / L) * (B[1] - A[1]))
    return A, B, P

def yoke(r, qdeg):
    q = mpf(qdeg) * pi / 180
    R = matrix([[cos(q), -sin(q)], [sin(q), cos(q)]])
    Q = R * matrix([mpf(r), mpf(0)])                           # rotate the physical crank vector
    return (Q[0], Q[1])                                        # X = Q.x (slot follows the pin), h = Q.y

def oldham(e, qdeg):
    q = mpf(qdeg) * pi / 180
    u = (cos(q), sin(q)); v = (-sin(q), cos(q))
    M = matrix([[u[0], -v[0]], [u[1], -v[1]]])                 # s u - t v = B - A
    s, t = lu_solve(M, matrix([mpf(e), mpf(0)]))
    return (s * u[0], s * u[1]), s, t

def close(x, y, tol=mpf("1e-12")):
    assert abs(mpf(x) - mpf(y)) < tol, (x, y)

def T(id_, a, b, qd, ledger=None):
    A, B, P = trammel(a, b, qd)
    if ledger: [close(P[i], ledger[i]) for i in (0, 1)]
    rows.append({"id": id_, "model": "trammel", "a": a, "b": b, "qDeg": qd, "A": [float(A[0]), float(A[1])], "B": [float(B[0]), float(B[1])], "P": [float(P[0]), float(P[1])]})
def Y(id_, r, qd, ledger=None):
    X, h = yoke(r, qd)
    if ledger:
        close(X, ledger[0])
        if ledger[1] is not None: close(h, ledger[1])
    rows.append({"id": id_, "model": "yoke", "r": r, "qDeg": qd, "X": float(X), "h": float(h)})
def O(id_, e, qd, ledger=None):
    C, s, t = oldham(e, qd)
    if ledger:
        close(C[0], ledger[0]); close(C[1], ledger[1])
        if len(ledger) > 2: close(s, ledger[2]); close(t, ledger[3])
    rows.append({"id": id_, "model": "oldham", "e": e, "qDeg": qd, "C": [float(C[0]), float(C[1])], "s": float(s), "t": float(t)})

T("T1", .06, .04, 60, (.03, .0346410161514)); T("T2", .05, .02, 90, (0, .02)); T("T3", .08, .03, 30, (.0692820323028, .015))
T("T4", 0, .04, 45, (0, .0282842712475)); T("T5", .04, .04, 45, (.0282842712475, .0282842712475)); T("T6", .06, 0, 90, (0, 0))
for i, qd in enumerate((0, 90, 180, 270, 360)): T("T7-%d" % qd, .06, .04, qd, [(.06, 0), (0, .04), (-.06, 0), (0, -.04), (.06, 0)][i])
T("T8", .12, .12, 45, (.0848528137424, .0848528137424))
# chapter presets: point 30 and 60 mm from the ends (axes 120 by 60 mm), and the midpoint of a 90 mm bar (circle)
for qd in (0, 30, 60, 90, 135, 200, 300): T("Tp-ellipse-%d" % qd, .06, .03, qd); T("Tp-circle-%d" % qd, .045, .045, qd)
Y("Y1", .03, 60, (.015, .0259807621135)); Y("Y2", .045, 180, (-.045, 0)); Y("Y3", .025, 90, (0, .025)); Y("Y4", .03, 0, (.03, 0))
for i, qd in enumerate((0, 90, 180, 270, 360)): Y("Y5-%d" % qd, .03, qd, ([.03, 0, -.03, 0, .03][i], None))
for r in (.015, .025, .035):
    for qd in (0, 60, 90, 180, 300): Y("Yp-%d-%d" % (round(r * 1000), qd), r, qd)
O("O1", .02, 45, (.01, .01, .0141421356237, .0141421356237)); O("O2", .03, 90, (0, 0, 0, .03))
O("O3", .012, 30, (.009, .00519615242271, .0103923048454, .006)); O("O4", 0, 120, (0, 0, 0, 0))
for i, qd in enumerate((0, 45, 90, 180, 360)): O("O5-%d" % qd, .02, qd, [(.02, 0), (.01, .01), (0, 0), (.02, 0), (.02, 0)][i])
for e in (.01, .02, .03):
    for qd in (0, 45, 90, 135, 180, 270): O("Op-%d-%d" % (round(e * 1000), qd), e, qd)
print(json.dumps({"source": "make-reference.py (mpmath, 50 digits); draft SSOT ledger values asserted to 1e-12 m; draft M06 SSOT section 5, harden/m06. Status: draft, faculty approval open.", "poses": rows}, indent=1))
