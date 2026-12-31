#!/usr/bin/env python3
"""F07: check the numbers of draft/content.md against the topic's two reference outputs,
f07_reference_output.txt (cited f07) and f07_extra_output.txt (cited f07x). Section 8 of f07x (the
full-precision fixture values) is not searched, so that a manuscript number cannot be "found" only
because some fixture happens to hold it.

Python 3.11 standard library only. Reads three files, writes nothing. Run from this folder:
    py -3.11 -B check_content.py          (counts, the answer numbers, and every number not found)
    py -3.11 -B check_content.py --all    (also every number with the output line that matched)

A number is every decimal numeral of the manuscript outside HTML comments, with its minus sign
(ASCII or U+2212). Digits inside words (F07) and in subscripts are not numerals. A number is FOUND when some output
number prints the same digits or value, or rounds to it at the manuscript's significant figures
(the output value having at least as many), possibly after a factor of 1000 either way (m and mm,
W and kW). "Size" means the match ignores the sign (a moment given in words as "clockwise").

Answer numbers are those inside a bold span or on an "**Answers.**" line of a worked or practice
block, and those on the "For the author" marking lines and "Short solution" lines of a practice or
assessment block. They are counted apart. Finding a number shows that a reference script prints it,
not that it stands in the right place; that was checked by reading.
"""
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CONTENT = HERE.parent / "draft" / "content.md"
OUTPUTS = (("f07", HERE / "f07_reference_output.txt"), ("f07x", HERE / "f07_extra_output.txt"))

NUM_OUT = re.compile(r"(?<![A-Za-z0-9_.])-?\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z0-9_])")
NUM_CONTENT = re.compile(r"(?<![\w.])[−-]?\d+(?:\.\d+)?(?![A-Za-z0-9_])(?!\.\d)")
BLOCK = re.compile(r"<!-- block: (\S+) kind: (\w+) -->")


def sig(text):
    t = text.lstrip("-").split("e")[0]
    digits = t.replace(".", "").lstrip("0") if "." in t else t.lstrip("0").rstrip("0")
    return max(len(digits), 1)


def round_sig(x, n):
    return 0.0 if x == 0 else round(x, n - 1 - math.floor(math.log10(abs(x))))


def outputs():
    nums = []
    for tag, path in OUTPUTS:
        fixture_section = False
        for k, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if tag == "f07x" and line.startswith(("8. FIXTURE VALUES", "9. ANSWER RULE")):
                fixture_section = line.startswith("8.")
            if fixture_section:
                continue
            for m in NUM_OUT.finditer(line):
                t = m.group(0)
                nums.append((f"{tag}:L{k}", t, float(t), sig(t)))
    return nums


def manuscript():
    """(line number, text, value, significant figures, block id, is an answer)."""
    block, kind, found = "front", "none", []
    in_comment = False
    for k, line in enumerate(CONTENT.read_text(encoding="utf-8").splitlines(), 1):
        m = BLOCK.search(line)
        if m:
            block, kind = m.group(1), m.group(2)
        if in_comment:
            if "-->" in line:
                in_comment = False
            continue
        if "<!--" in line:
            if "-->" not in line:
                in_comment = True
            continue
        bold = [s.span() for s in re.finditer(r"\*\*.+?\*\*", line)]
        answer_line = (kind in ("worked", "practice") and line.startswith(("**Answer.**", "**Answers.**"))) or (
            kind in ("practice", "item") and line.startswith(("For the author", "**Short solution")))
        for n in NUM_CONTENT.finditer(line):
            t = n.group(0).replace("−", "-")
            in_bold = any(a <= n.start() < b for a, b in bold)
            is_answer = kind in ("worked", "practice", "item") and (answer_line or (in_bold and kind != "item"))
            found.append((k, n.group(0), float(t), sig(t), block, is_answer))
    return found


def match(text, value, n, outs):
    plain = text.replace("−", "-")
    for k, t, x, nx in outs:
        if t == plain:
            return "same digits", k
    for k, t, x, nx in outs:
        if x == value:
            return "same value", k
    for factor, tag in ((1000.0, "x1000"), (0.001, "/1000")):  # a change of unit, nothing rounded
        for k, t, x, nx in outs:
            if x != 0 and math.isclose(x * factor, value, rel_tol=1e-12):
                return tag, k
    for factor, tag in ((1.0, "rounding"), (1000.0, "x1000"), (0.001, "/1000")):
        for k, t, x, nx in outs:
            y = x * factor
            if nx >= n and y != 0 and math.isclose(round_sig(y, n), value, rel_tol=1e-12):
                return tag, k
    for factor, tag in ((1.0, "size"), (1000.0, "size x1000"), (0.001, "size /1000")):
        for k, t, x, nx in outs:
            y = abs(x) * factor
            if nx >= n and y != 0 and math.isclose(round_sig(y, n), abs(value), rel_tol=1e-12):
                return tag, k
    return None, None


def main():
    sys.stdout.reconfigure(encoding="utf-8", newline="\n")
    outs, nums = outputs(), manuscript()
    kinds, missing, answers, answers_missing = {}, [], 0, []
    for line, text, value, n, block, is_answer in nums:
        kind, where = match(text, value, n, outs)
        answers += is_answer
        if kind is None:
            missing.append((line, block, text))
            if is_answer:
                answers_missing.append((line, block, text))
        else:
            kinds[kind] = kinds.get(kind, 0) + 1
        if "--all" in sys.argv:
            print(f"L{line:<4d} {block:<10s} {text:<12s} {'A ' if is_answer else '  '}{kind or 'NOT FOUND'} {where or ''}")
    print(f"numbers checked: {len(nums)}")
    print(f"found: {len(nums) - len(missing)} ({', '.join(f'{k} {v}' for k, v in sorted(kinds.items()))})")
    print(f"answer numbers: {answers}; found: {answers - len(answers_missing)}; not found: {len(answers_missing)}")
    print(f"not found: {len(missing)}")
    for line, block, text in missing:
        print(f"  content L{line} ({block}): {text}")


if __name__ == "__main__":
    main()
