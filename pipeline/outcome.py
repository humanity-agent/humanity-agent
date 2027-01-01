#!/usr/bin/env python3
"""Turn a set of answers into what a shelf standard suggests.

    python pipeline/outcome.py pipeline/standards/papers/0.12.json pipeline/examples/made-up-paper.json

The answers file holds one to three readings of the same source. Each reading gives one
answer per question. This program does no reading itself: it only applies the standard's
rules to the answers, so anyone can check the arithmetic.

What it prints for each reading is a suggestion, in one of four words:

    ADMIT        the standard suggests listing
    ADJUDICATE   someone needs to look closer
    HOLD         something is missing (for example the full text, or proof of review)
    DECLINE      the standard suggests not listing

A suggestion is not a decision. Decisions are in records/.

The scoring layer (fixed items, each worth a stated number of points, with additions and
deductions kept apart) follows the form of the Foutaisometre by Pascal Martinolli,
Universite de Montreal libraries, CC BY 4.0: https://github.com/pmartinolli/foutaisometre
The questions are our own.
"""
from __future__ import annotations

import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

ANSWERS = {
    "scope": ["2", "1", "0", "cannot tell"],
    "gate": ["pass", "fail", "unverified"],
    "plus": ["yes", "no", "unknown"],
    "minus": ["yes", "no", "unknown"],
    "flag": ["yes", "no", "unknown"],
    "note": ["yes", "no", "unknown"],
}
ORDER = ["DECLINE", "HOLD", "ADJUDICATE", "ADMIT"]


def load_standard(path: Path) -> dict:
    std = json.loads(Path(path).read_text(encoding="utf-8"))
    ids = [q["id"] for q in std["questions"]]
    if len(ids) != len(set(ids)):
        raise SystemExit("standard: repeated question id")
    for q in std["questions"]:
        if q["kind"] not in ANSWERS:
            raise SystemExit(f"standard: {q['id']} has unknown kind")
        q.setdefault("by", "reader")
        q.setdefault("answers", ANSWERS[q["kind"]])
        if q["kind"] in ("plus", "minus") and not isinstance(q.get("points"), int):
            raise SystemExit(f"standard: {q['id']} has no points")
    return std


def outcome(std: dict, answers: dict, material_is: str, flags=None) -> dict:
    """answers: {question id: answer}, from the reading and from the program checks together."""
    rule = std["outcome"]
    failed, unverified, scope_mid, unknown, points, open_points = [], [], [], [], 0, 0
    unusable = rule.get("unusable_material", ["not the item"])
    if material_is in unusable:
        unverified.append("material")
    for q in std["questions"]:
        a = answers.get(q["id"])
        k = q["kind"]
        if k == "scope":
            if a == "0":
                failed.append(q["id"])
            elif a in ("1", "cannot tell", None):
                scope_mid.append(q["id"])
        elif k == "gate":
            if a == "fail":
                failed.append(q["id"])
            elif a in q.get("adjudicate_on", []):
                scope_mid.append(q["id"])
            elif a != "pass":
                w = q.get("passes_when")    # for example: an author's copy passes once publication is confirmed
                if not (w and a in w["answers"] and answers.get(w["and"]) == "pass" and material_is not in unusable):
                    unverified.append(q["id"])
        elif k in ("flag", "note"):
            continue                        # a flag caps the result across readings; a note is only recorded
        else:
            if k == "plus" and a != "n/a" and q["by"] == "reader":
                open_points += q["points"]
            if a == "yes":
                points += q["points"]
            elif a not in ("no", "n/a") and q["by"] == "reader":
                unknown.append(q["id"])
    if "max_missing" in rule:
        enough = open_points - points <= rule["max_missing"]
        near = True
    else:
        enough = points >= rule["admit_from"]
        near = points >= rule["admit_from"] - 2
    if unverified:
        res = "HOLD"
    elif failed:
        res = "DECLINE"
    elif scope_mid or len(unknown) >= rule.get("unknown_limit", 3) or flags:
        res = "ADJUDICATE"
    elif enough:
        res = "ADMIT"
    elif near or rule.get("below_line") == "ADJUDICATE":
        res = "ADJUDICATE"
    else:
        res = "DECLINE"
    return {"outcome": res, "failed": failed, "unverified": unverified, "scope_at_1": scope_mid,
            "unknown": unknown, "points": points, "of": open_points}


def settle_material(readings: list) -> None:
    """One reading alone calling the source unusable does not hold the case; it sends it to a person."""
    lone = [rd for rd in readings if rd.get("unverified") == ["material"]]
    others = [rd for rd in readings if "material" in (rd.get("unverified") or [])]
    if len(lone) == 1 and len(others) == 1:
        lone[0]["outcome"] = "ADJUDICATE"


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKC", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def same_claim(a: str, b: str) -> bool:
    a, b = _norm(a), _norm(b)
    if not a or not b:
        return False
    if a in b or b in a:
        return True
    m = difflib.SequenceMatcher(None, a, b, autojunk=False).find_longest_match(0, len(a), 0, len(b))
    return m.size >= 0.6 * min(len(a), len(b))


def apply_caps(std: dict, readings: list) -> list:
    """A flag stands when two readings point at the same passage. It then caps every reading's suggestion."""
    stood = []
    for cap in std["outcome"].get("caps", []):
        qs = [rd["passages"].get(cap["id"], "") for rd in readings if rd["answers"].get(cap["id"]) == "yes"]
        if not any(same_claim(x, y) for i, x in enumerate(qs) for y in qs[i + 1:]):
            continue
        stood.append(cap["id"])
        for rd in readings:
            if ORDER.index(rd["outcome"]) > ORDER.index(cap["max"]):
                rd["outcome"] = cap["max"]
    return stood


def suggest(std: dict, case: dict) -> dict:
    program = case.get("program", {})
    readings = []
    for rd in case["readings"]:
        answers = {**rd["answers"], **program}
        res = outcome(std, answers, rd["material_is"], rd.get("flags"))
        readings.append({**res, "answers": answers, "passages": rd.get("passages", {})})
    settle_material(readings)
    stood = apply_caps(std, readings)
    return {"suggestions": [rd["outcome"] for rd in readings],
            "points": [f"{rd['points']} of {rd['of']}" for rd in readings],
            "flags_that_stand": stood}


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    std = load_standard(Path(sys.argv[1]))
    case = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    out = suggest(std, case)
    print(json.dumps(out, indent=2))
    if "expect" in case and out["suggestions"] != case["expect"]:
        print(f"expected {case['expect']}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
