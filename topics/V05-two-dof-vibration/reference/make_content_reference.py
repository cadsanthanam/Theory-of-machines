# V05: the figures that the written sections print and draft/fixtures.json does not hold.
# Written from the givens, without the model. Run: py -3.11 -B reference/make_content_reference.py
import json
import math
import pathlib


def roots(m1, m2, kA, kc, kB):
    k11, k22 = kA + kc, kc + kB
    a, b, c = m1 * m2, -(m1 * k22 + m2 * k11), k11 * k22 - kc * kc
    disc = math.sqrt(b * b - 4 * a * c)
    return [math.sqrt((-b - disc) / (2 * a)), math.sqrt((-b + disc) / (2 * a))]


def rpm(w):
    return w * 30 / math.pi


values = {
    # One mass alone on a spring, sqrt(k/m).
    "alone": [math.sqrt(k / m) for k, m in ((800, 2), (1300, 2), (2400, 3), (1200, 1.5), (4000, 5), (1500, 2), (9000, 6), (12000, 6))],
    # The preset pair: half the difference and half the sum of its two frequencies.
    "product_form": [(30 - 20) / 2, (30 + 20) / 2],
    "preset_equation": [4, 5200, 1440000],
    "given_times_s": [0.05, 0.1],
    "cosines": [math.cos(1.0), math.cos(2.0)],
    "w2_at_0_1_mm": [2 * math.cos(2) + 4 * math.cos(4), 4 * math.cos(2) - 4 * math.cos(4)],
    "w3_polar_e7": math.pi * 0.05 ** 4 / 32 * 1e7,
    # The absorber of the worked design: its ratio of masses, the machine's own frequency in rev/min and the squares of the two ratios.
    "w4": [12.5 / 150, rpm(60), 1 + 12.5 / 150 / 2 - math.sqrt(12.5 / 150 + (12.5 / 150) ** 2 / 4), 1 + 12.5 / 150 / 2 + math.sqrt(12.5 / 150 + (12.5 / 150) ** 2 / 4), 540000, 3600],
    "w4_rev": [rpm(w) for w in roots(150, 12.5, 540000, 45000, 0)],
    "p2_rev": rpm(math.sqrt(2160 * 1.0 / 0.24)),
    "p3_rev": [rpm(w) for w in roots(60, 6, 96000, 9600, 0)],
    "p3_alone_mm": 120 / (96000 - 60 * 42 ** 2) * 1000,
    "preset_b": {"springNPerM": 4 * 20 ** 2, "rev": [rpm(20)] + [rpm(w) for w in roots(20, 4, 8000, 1600, 0)], "newRadPerS": roots(20, 4, 8000, 1600, 0)},
    # Givens written in other units, a sum of two given stiffnesses, the 32 of a solid round section and the determinant of the chain in P005.
    "givens": [96000 / 1000, 320000 / 1000, 9000 + 3000, 32],
    "p1_equation": [5 * 2, 5 * 1500 + 2 * 5500, 5500 * 1500 - 1500 ** 2],
}

out = pathlib.Path(__file__).resolve().parent.parent / "tests" / "content-reference.json"
out.write_text(json.dumps({"note": "Written by reference/make_content_reference.py. Do not edit by hand.", "values": values}, indent=2) + "\n", encoding="utf-8")
print(json.dumps(values["preset_b"]), values["w4_rev"], values["p3_rev"])
