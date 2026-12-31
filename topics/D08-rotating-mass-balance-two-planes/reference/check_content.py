#!/usr/bin/env python3
"""D08: check every number of draft/content.md against the topic's two reference outputs,
reference/d08_reference_output.txt (cited d08) and reference/d08_extra_output.txt (cited d08x).

Python 3.11 standard library only. Reads three files, writes nothing. Run from this folder:
    py -3.11 -B check_content.py            (summary and the numbers not found)
    py -3.11 -B check_content.py --all      (every number with the output line that matched)

What counts as a number: every decimal numeral of the manuscript outside HTML comments (the block
markers and the front matter), with a leading minus sign (ASCII or U+2212) kept, and "a × 10⁻ⁿ" read
as one number. Digits inside words (D07, U_x) are not numerals; a superscript after a numeral is an
operator (314.2² is read as 314.2).

A number is FOUND when an output number on some line of either output either
  exact    prints the same digits (as a token: 268 in "268", 0.106 in "0.106"), or
  equal    prints the same value with its trailing zeros dropped (36 printed, 36.0 written), or
  rounding rounds to it: rounded to the manuscript number's significant figures, the output value
           equals it, and the output value was printed with at least as many significant figures,
           or
  scaled   does so after a change of unit by 1000 (kg m to kg mm, m to mm, kg to g), or 1/1000.
Signs are compared as written first; a match of the size alone is reported as "size".
This shows that a number is printed by a reference script; it does not show that it is used in the
right place, which was checked by reading.
"""
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CONTENT = HERE.parent / "draft" / "content.md"
OUTPUTS = (("d08", HERE / "d08_reference_output.txt"), ("d08x", HERE / "d08_extra_output.txt"))

SUP = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻", "0123456789-")
NUM_OUT = re.compile(r"(?<![A-Za-z0-9_.])-?\d+(?:\.\d+)?(?:e[+-]\d+)?(?![A-Za-z0-9_])")
SCI_CONTENT = re.compile(r"(?<![\w.])([−-]?\d+(?:\.\d+)?)\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)")
NUM_CONTENT = re.compile(r"(?<![\w.])[−-]?\d+(?:\.\d+)?(?!\w)(?!\.\d)")   # 314.2² is read as 314.2


def sig_digits(text):
    """Significant figures of a numeral as written (trailing zeros of an integer are not significant)."""
    t = text.lstrip("-").replace("e", "E").split("E")[0]
    if "." in t:
        digits = t.replace(".", "").lstrip("0")
        return max(len(digits), 1)
    digits = t.lstrip("0").rstrip("0")
    return max(len(digits), 1)


def round_sig(x, n):
    if x == 0:
        return 0.0
    return round(x, n - 1 - math.floor(math.log10(abs(x))))


def output_numbers():
    nums = []
    for tag, path in OUTPUTS:
        for k, line in enumerate(path.read_text(encoding="ascii").splitlines(), 1):
            for m in NUM_OUT.finditer(line):
                t = m.group(0)
                nums.append((f"{tag}:L{k}", t, float(t), sig_digits(t)))
    return nums


def content_numbers():
    text = CONTENT.read_text(encoding="utf-8")
    text = re.sub(r"<!--.*?-->", lambda m: "\n" * m.group(0).count("\n"), text, flags=re.S)
    text = re.sub(r"SSOT \d\.\d+", "SSOT", text)   # a section number of the specification is not a value
    found = []
    for k, line in enumerate(text.splitlines(), 1):
        spans = []
        for m in SCI_CONTENT.finditer(line):
            mant = m.group(1).replace("−", "-")
            exp = m.group(2).translate(SUP)
            found.append((k, m.group(0), float(f"{mant}e{exp}"), sig_digits(mant)))
            spans.append(m.span())
        for m in NUM_CONTENT.finditer(line):
            if any(a <= m.start() < b for a, b in spans):
                continue
            t = m.group(0).replace("−", "-")
            found.append((k, m.group(0), float(t), sig_digits(t)))
    return found


def match(value, text, n, outs):
    plain = text.replace("−", "-")
    for k, t, x, nx in outs:                      # exact digits
        if t == plain:
            return "exact", k
    for k, t, x, nx in outs:                      # the same value with trailing zeros dropped (36 printed, 36.0 written)
        if x == value:
            return "equal value", k
    for factor, tag in ((1.0, "rounding"), (1000.0, "scaled x1000"), (0.001, "scaled /1000")):
        for k, t, x, nx in outs:
            y = x * factor
            if nx >= n and y != 0 and round_sig(y, n) == round_sig(value, n) and math.isclose(round_sig(y, n), value, rel_tol=1e-12, abs_tol=1e-300):
                return tag, k
    for factor, tag in ((1.0, "size, rounding"), (1000.0, "size, scaled x1000"), (0.001, "size, scaled /1000")):
        for k, t, x, nx in outs:
            y = abs(x) * factor
            if nx >= n and y != 0 and math.isclose(round_sig(y, n), abs(value), rel_tol=1e-12):
                return tag, k
    if value == 0:
        for k, t, x, nx in outs:
            if x == 0:
                return "exact", k
    return None, None


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", newline="\n")
    except AttributeError:  # pragma: no cover
        pass
    show_all = "--all" in sys.argv
    outs = output_numbers()
    nums = content_numbers()
    kinds = {}
    missing = []
    for line, text, value, n in nums:
        kind, where = match(value, text, n, outs)
        if kind is None:
            missing.append((line, text))
        else:
            kinds[kind] = kinds.get(kind, 0) + 1
        if show_all:
            print(f"content L{line:<4d} {text:<14s} {kind or 'NOT FOUND'}" + (f"  {where}" if where else ""))
    print(f"numbers checked: {len(nums)}")
    print(f"found: {len(nums) - len(missing)} ({', '.join(f'{k} {v}' for k, v in sorted(kinds.items()))})")
    print(f"not found: {len(missing)}")
    for line, text in missing:
        print(f"  content L{line}: {text}")


if __name__ == "__main__":
    main()
