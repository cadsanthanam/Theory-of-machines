# D04: the figures that the written sections print and draft/fixtures.json does not hold.
# Written from the givens, without the model. Run: py -3.11 -B reference/make_content_reference.py
import json
import math
import pathlib


def torque(works, angle):
    """One four-stroke cylinder as triangles: peak 2 W / pi at the middle of each half turn."""
    a = angle % (4 * math.pi)
    k = int(a // math.pi)
    into = a - k * math.pi
    return 2 * works[k] / math.pi * (1 - abs(into - math.pi / 2) / (math.pi / 2))


def shaft(works, delays, angle):
    return sum(torque(works, angle - d) for d in delays)


P, S, I = (-30, -220, 1050, -50), (-40, -260, 1300, -60), (-35, -210, 1100, -45)
values = {
    "pair_at_90": shaft(P, (0, 2 * math.pi), math.pi / 2),
    "pair_at_630": shaft(P, (0, 2 * math.pi), 3.5 * math.pi),
}


def stored(works, delays):
    """Stored energy against the mean torque, on a fine grid that holds every corner and, very nearly, every crossing."""
    mean = sum(works) * len(delays) / (4 * math.pi)
    n = 720000
    h = 4 * math.pi / n
    e, low, high, last = 0.0, 0.0, 0.0, shaft(works, delays, 0) - mean
    for i in range(1, n + 1):
        now = shaft(works, delays, i * h) - mean
        e += (last + now) / 2 * h
        last, low, high = now, min(low, e), max(high, e)
    return high - low


one, close, even3, bunched = stored(P, (0,)), stored(P, (0, math.pi)), stored(P, (0, 4 * math.pi / 3, 8 * math.pi / 3)), stored(P, (0, math.pi, 2 * math.pi))
ninety, half_turn = stored(I, [k * math.pi / 2 for k in range(4)]), stored(I, [k * math.pi for k in range(4)])
values["close_less_one"] = close - one
values["bunched_over_even"] = bunched / even3
values["ninety_over_half_turn"] = ninety / half_turn

# Working of the printed solutions.
values["half_turns_close"] = [P[0] + P[3], P[1] + P[0], P[2] + P[1], P[3] + P[2]]
values["half_turns_bunched"] = [P[0] + P[3] + P[2], P[1] + P[0] + P[3], P[2] + P[1] + P[0], P[3] + P[2] + P[1]]
values["mean_half_turn"] = [sum(P) * 2 / 4, sum(P) * 3 / 4]
values["stored_ends_close"] = [0, -455, -1080, -625]
values["stored_ends_bunched"] = [0, 407.5, -455, -217.5]
values["two_tall_triangle"] = S[2] + S[0]
values["two_shallow_triangle"] = S[1] + S[3]
values["preset_tall_triangle"] = P[2] + P[0]
# The waves: sin 3θ where 180 sin 3θ + 75 cos 6θ = 0, and the stored energy there.
values["sin3_at_crossing"] = (180 - math.sqrt(180 ** 2 + 4 * 150 * 75)) / 300
values["two_waves_energy_range_J"] = [-50, 110]
# Crank angles given in the questions, the single cylinder's torques read at them, and figures of one cylinder alone.
values["given_angles_deg"] = [450, 630]
values["parts_preset"] = [torque(P, math.pi / 2), torque(P, 3.5 * math.pi)]
values["work_one"] = [sum(S), sum(I)]
values["swing_one_alone"] = [stored(S, (0,)), stored(I, (0,))]
values["one_over_four_swing"] = one / stored(P, [k * math.pi for k in range(4)])
# The waves: half of each fixed figure of the stored energy of the two surviving waves, E = -60 cos 3θ + 12.5 sin 6θ.
values["surviving_energy_amplitudes"] = [180 / 3, 75 / 6]
# Lowest and highest stored energy of the two surviving waves, E = 60(1 - cos 3θ) + 12.5 sin 6θ, on a fine grid.
surviving = [60 * (1 - math.cos(3 * t)) + 12.5 * math.sin(6 * t) for t in (2 * math.pi * i / 720000 for i in range(720001))]
values["surviving_energy_range_J"] = [min(surviving), max(surviving)]
s3 = values["sin3_at_crossing"]
values["surviving_energy_at_crossing"] = abs((-60 + 25 * s3) * math.sqrt(1 - s3 ** 2))

out = pathlib.Path(__file__).resolve().parent.parent / "tests" / "content-reference.json"
out.write_text(json.dumps({"note": "Written by reference/make_content_reference.py. Do not edit by hand.", "values": values}, indent=2) + "\n", encoding="utf-8")
print(json.dumps(values))
