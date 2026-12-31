# D12: the figures that the written sections and the Experiment print and draft/fixtures.json does not hold.
# Written from the givens, without the model. Run: py -3.11 -B reference/make_content_reference.py
import json
import math
import pathlib

G = 9.80665
RPM = math.pi / 30

values = {"gravity": G, "gravity_rounded": 9.81}
# The force that carries the ship rotor's centre round the turn, m v^2 / R, and half of it on each bearing.
values["ship_centripetal_N"] = 1800 * 12 ** 2 / 240
values["ship_centripetal_per_bearing_N"] = values["ship_centripetal_N"] / 2
# First worked example: the weight of the ship rotor.
values["ship_rotor_weight_N"] = 1800 * G
# Third question: the angular momentum of the wheel at 1200 rev/min.
values["t2_momentum"] = 2.5 * 0.12 ** 2 * 1200 * RPM


def nod_degrees(m, k, d, rpm):
    """How far a wheel let go from level dips: 2 m g d It / (Is w)^2, with It the moment of inertia across the axle about the pivot."""
    spin = m * k * k
    across = m * d * d + spin / 2
    return math.degrees(2 * m * G * d * across / (spin * rpm * RPM) ** 2)


for rpm in (1500, 3000, 6000):
    values[f"nod_{rpm}_deg"] = nod_degrees(1.2, math.sqrt(0.0018), 0.1, rpm)
values["nod_string_wheel_deg"] = nod_degrees(2.2, 0.30, 0.18, 240)

out = pathlib.Path(__file__).resolve().parent.parent / "tests" / "content-reference.json"
out.write_text(json.dumps({"note": "Written by reference/make_content_reference.py. Do not edit by hand.", "values": values}, indent=2) + "\n", encoding="utf-8")
print(json.dumps(values, indent=2))
