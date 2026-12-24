# D05: the figures that the written sections and the Experiment print and draft/fixtures.json does not hold.
# Written from the givens, without the model. Run: py -3.11 -B reference/make_content_reference.py
import json
import math
import pathlib

RPM = math.pi / 30
values = {}
# Eighth question: stroke works -25, -180, +950, -45 J as triangles, 2400 rev/min, 2 % in total.
mean = (-25 - 180 + 950 - 45) / (4 * math.pi)
peak = 2 * 950 / math.pi
swing = 950 * (1 - mean / peak) ** 2
values["t8_fluctuation"] = swing
values["t8_inertia"] = swing / ((2400 * RPM) ** 2 * 0.02)
values["t8_band_rpm"] = [2400 * 0.99, 2400 * 1.01]

# The strokes of the problems in metres and millimetres, and the working of the two flywheel examples.
values["strokes_m"] = [0.080, 0.100, 0.090]
values["stroke_practice_mm"] = 100
values["cycles_per_second_1500"] = 1500 / 120
ratio = (750 / (4 * math.pi)) / (2 * 1050 / math.pi)
values["preset_mean_over_peak"] = ratio
values["preset_share_above_mean"] = (1 - ratio) ** 2
values["speed_squared_1500"] = (1500 * RPM) ** 2

out = pathlib.Path(__file__).resolve().parent.parent / "tests" / "content-reference.json"
out.write_text(json.dumps({"note": "Written by reference/make_content_reference.py. Do not edit by hand.", "values": values}, indent=2) + "\n", encoding="utf-8")
print(json.dumps(values, indent=2))
