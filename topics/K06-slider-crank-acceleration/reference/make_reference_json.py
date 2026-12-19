#!/usr/bin/env python3
"""Writes tests/reference.json for K06 (fixtures K06-F0 to K06-F19 of the topic SSOT, section 5.1).

Every expected number comes from chapters/CH02-kinematics/reference/ch02_reference.py (standard library only,
shares no code with the application). Values are written at full precision; the model test compares at 1e-9
relative to the natural scale r*omega^2 (KM3).
Run (from the repository root):  PYTHONDONTWRITEBYTECODE=1 python3 topics/K06-slider-crank-acceleration/reference/make_reference_json.py
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "chapters", "CH02-kinematics", "reference"))
import ch02_reference as R  # noqa: E402

DEG, TAU = R.DEG, R.TAU
RPM = TAU / 60.0


def case(fid, r_mm, l_mm, theta_deg, w, al=0.0, note=""):
    r, l = r_mm / 1000.0, l_mm / 1000.0
    q = theta_deg * DEG
    s = R.sc_rates(r, l, q, w, al)
    short = R.sc_approx(r, l, q, w)[1]
    return {"id": fid, "note": note, "rMm": r_mm, "lMm": l_mm, "thetaRad": q, "omega": w, "alpha": al,
            "expected": {"status": "valid", "aA": list(s["aA"]), "aB": [s["aB"], 0.0], "alpha3": s["al3"], "short": short}}


cases = [case("K06-F0", 50, 150, 0, 10.0, 0.0, "starter hand-check")]
for fid, th in (("K06-F1", 0), ("K06-F2", 30), ("K06-F3", 60), ("K06-F5", 90), ("K06-F6", 120), ("K06-F7", 180)):
    cases.append(case(fid, 40, 140, th, 100.0))
cases += [case("K06-F15", 40, 140, 45, 100.0, 0.0, "K06-W1"), case("K06-F16", 60, 240, 60, 300 * RPM, 0.0, "K06-W2"),
          case("K06-F17", 50, 200, 120, 40.0, 0.0, "K06-P1"), case("K06-F18", 50, 200, 120, 40.0, 200.0, "K06-P2")]


def zero(r_mm, l_mm, w):
    r, l = r_mm / 1000.0, l_mm / 1000.0
    f = lambda q: R.sc_rates(r, l, q, w)["aB"]
    return R.bisect(f, 60 * DEG, 90 * DEG)


def stops(fid, r_mm, l_mm, w):
    r, l = r_mm / 1000.0, l_mm / 1000.0
    return {"id": fid, "rMm": r_mm, "lMm": l_mm, "omega": w, "extended": R.sc_rates(r, l, 0.0, w)["aB"], "folded": R.sc_rates(r, l, math.pi, w)["aB"]}


def worst(fid, r_mm, l_mm, w):
    r, l = r_mm / 1000.0, l_mm / 1000.0
    nat = r * w * w
    return {"id": fid, "rMm": r_mm, "lMm": l_mm, "omega": w,
            "share": max(abs(R.sc_approx(r, l, TAU * i / 7200, w)[1] - R.sc_rates(r, l, TAU * i / 7200, w)["aB"]) / nat for i in range(7200))}


out = {
    "source": "topics/K06-slider-crank-acceleration/reference/make_reference_json.py, from chapters/CH02-kinematics/reference/ch02_reference.py",
    "tolerance": {"relative": 1e-9, "floor": 1e-12}, "cases": cases,
    "zero": {"id": "K06-F4", "rMm": 40, "lMm": 140, "omega": 100.0, "thetaRad": zero(40, 140, 100.0)},
    "stops": [stops("K06-F8", 30, 140, 100.0), stops("K06-F9", 40, 140, 100.0), stops("K06-F10", 50, 140, 100.0), stops("K06-F11", 40, 140, 200.0)],
    "errors": [worst("K06-F12", 40, 100, 100.0), worst("K06-F13", 40, 140, 100.0), worst("K06-F14", 40, 200, 100.0)],
}
dest = os.path.join(HERE, "..", "tests", "reference.json")
with open(dest, "w", encoding="utf-8") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print("wrote", os.path.normpath(dest), "zero deg", out["zero"]["thetaRad"] / DEG, [round(e["share"] * 100, 2) for e in out["errors"]])
