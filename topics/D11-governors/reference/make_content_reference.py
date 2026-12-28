# D11: the intermediate figures that the written sections print and draft/fixtures.json does not hold.
# Written from the givens of each problem, without the model. Run: py -3.11 -B reference/make_content_reference.py
import json
import math
import pathlib

G = 9.80665
RPM = math.pi / 30


def porter(m, sleeve, L, r, friction):
    h = math.sqrt(L * L - r * r)
    load, mh = (m + sleeve) * G, m * h
    up, down = (load + friction) / mh, (load - friction) / mh
    return load, mh, h, up, down


values = {"gravity": G}
# Worked problem 1: omega squared at the two stops.
for name, r in (("w1_low", 0.18), ("w1_high", 0.22)):
    h = math.sqrt(0.3 ** 2 - r ** 2)
    values[name + "_omegaSquared"] = 22.5 * G / (2.5 * h)
# Worked problem 2 and practice problem 2: the two loads and the two speeds squared.
for name, args in (("w2", (2.5, 20, 0.3, 0.18, 30)), ("p2", (4, 30, 0.35, 0.2, 40))):
    load, mh, _, up, down = porter(*args)
    values.update({name + "_load": load, name + "_massHeight": mh, name + "_riseSquared": up, name + "_fallSquared": down,
                   name + "_mean_rpm": (math.sqrt(up) + math.sqrt(down)) / 2 / RPM})
# Practice problem 1: how little a fast Watt governor moves.
values.update({"watt_speed_1": 300, "watt_speed_2": 320, "watt_height_300_mm": G / (300 * RPM) ** 2 * 1000, "watt_height_320_mm": G / (320 * RPM) ** 2 * 1000})
# Worked problem 3: the speeds, the pull on a ball, and the load the spring and sleeve make at each place.
for name, rpm, r in (("w3_low", 280, 0.12), ("w3_high", 300, 0.15)):
    pull = 2.5 * (rpm * RPM) ** 2 * r
    values.update({name + "_omega": rpm * RPM, name + "_pull": pull, name + "_load": 2 * 0.15 * pull / 0.1})
values["w3_sleeveWeight"] = 6 * G
# Third question: the height at 200 mm.
values["q3_height_mm"] = math.sqrt(300 ** 2 - 200 ** 2)

out = pathlib.Path(__file__).resolve().parents[1] / "tests" / "content-reference.json"
out.write_text(json.dumps({"generator": "reference/make_content_reference.py", "values": values}, indent=1) + "\n", encoding="utf-8", newline="\n")
print(len(values), "values")
