#!/usr/bin/env python3
"""Writes tests/reference.json for G05: the G05 fixtures of chapters/CH03-gears/reference/fixtures.json, copied unchanged.

No expected number is typed here and the production model is not used. The fixtures are a draft proposal of the
Gears chapter plan (22 December 2026); they are not an approved set.
Run (from the repository root):  py topics/G05-simple-compound-reverted-trains/reference/make_reference_json.py
"""
import json
import os

TOPIC = "G05"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))

with open(os.path.join(ROOT, "chapters", "CH03-gears", "reference", "fixtures.json"), encoding="utf-8") as fh:
    chapter = json.load(fh)
cases = [f for f in chapter["fixtures"] if f["topic"] == TOPIC]
out = {
    "source": f"chapters/CH03-gears/reference/fixtures.json (schema {chapter['schema']}), topic {TOPIC}, copied by reference/make_reference_json.py",
    "tolerance": {"relative": 1e-9, "floor": 1e-12},
    "cases": cases,
}
dest = os.path.normpath(os.path.join(HERE, "..", "tests", "reference.json"))
with open(dest, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(out, fh, indent=1, ensure_ascii=False)
    fh.write("\n")
print("wrote", dest, len(cases), "cases")
