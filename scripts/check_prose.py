#!/usr/bin/env python3
"""Check entries for the habits of machine-written prose.

    python scripts/check_prose.py                  every entry under content/
    python scripts/check_prose.py content/glossary/agent-memory.md
    python scripts/check_prose.py --strict         exit 1 if any entry is over budget

It reads the text of an entry (not its front matter, not its links) and looks for four things:

  contrast   the "it is not X, it is Y" turn and its relatives          2 points each
  dash       an em dash, or two hyphens used as one                     1 point each
  hollow     words that sound weighty and say nothing                   1 point each
  ritual     stock phrases that announce, hedge or wrap up              1 point each
  residue    what a chat tool leaves behind: its tracking tags in a
             link, its citation markers, invisible characters, its
             own voice ("as an AI model", "I hope this helps")         4 points each

An entry passes with 3 points or fewer. The check only points at sentences. It cannot tell a
quotation from the entry's own voice, so a person or an agent still has to read what it flags,
and a flagged sentence that states a plain fact can stay.

The idea of scoring prose in tiers against a small budget comes from the article-health tool
of Taiwan.md (https://github.com/frank890417/taiwan-md; its README gives the code as MIT), and
so does the idea of looking for chat-tool residue. Their rules are for Chinese; the rules here
are written for the English of this library.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

BUDGET = 3
ROOT = Path(__file__).resolve().parent.parent

CONTRAST = [
    r"\b(?:is|are|was|were|isn't|aren't|wasn't|weren't)\s+not\s+(?:just|only|merely|simply|about)\b[^.;:]{1,90}?[,;]\s*(?:but|it\s+is|it's|they\s+are|rather)\b",
    r"\b(?:is|are|was|were)\s+not\s+[^.;:,]{1,60},\s*(?:but|it\s+is|it's|they\s+are)\s",
    r"\b(?:isn't|aren't|wasn't)\s+[^.;:]{1,60}[.;,]\s*(?:It's|It\s+is|They\s+are|it's|it\s+is)\s",
    r"\bnot\s+only\b[^.;:]{1,90}\bbut\b",
    r"\bless\s+about\b[^.;:]{1,60}\b(?:and\s+)?more\s+about\b",
    r"\bnot\s+because\b[^.;:]{1,80}\bbut\s+because\b",
    r"\b(?:rather|more)\s+than\s+(?:just|merely|simply)\b",
]

HOLLOW = [
    "delve", "delves", "delving", "tapestry", "realm", "pivotal", "crucial", "vital role", "robust",
    "seamless", "seamlessly", "leverage", "leverages", "leveraging", "harness", "harnessing", "foster",
    "fosters", "fostering", "underscore", "underscores", "underscoring", "testament", "groundbreaking",
    "cutting-edge", "transformative", "revolutionize", "revolutionizes", "game-changer", "ever-evolving",
    "rapidly evolving", "fast-paced", "in today's", "multifaceted", "holistic", "paradigm shift", "unlock",
    "unlocks", "unlocking", "empower", "empowers", "empowering", "elevate", "elevates", "profound",
    "profoundly", "intricate", "myriad", "plethora", "embark", "landscape of", "the landscape",
    "navigate the", "navigating the", "key role", "crucial role", "important role", "shed light",
    "sheds light", "stands as", "serves as a", "rich history", "deep dive", "meticulous", "meticulously",
    "showcase", "showcases", "showcasing", "vibrant", "bustling",
]

RITUAL = [
    "it is important to note", "it's important to note", "it is worth noting", "it's worth noting",
    "it should be noted", "in conclusion", "in summary", "to sum up", "ultimately,", "at its core",
    "at the end of the day", "when it comes to", "serves as a reminder", "raises important questions",
    "only time will tell", "remains to be seen", "moreover,", "furthermore,", "additionally,",
    "importantly,", "notably,", "in essence", "needless to say", "in other words,", "that said,",
    "let's explore", "let us explore", "this means that", "the bottom line",
]

POINTS = {"contrast": 2, "dash": 1, "hollow": 1, "ritual": 1, "residue": 4}

# Things a chat tool leaves behind when its answer is pasted in unread. One is enough to put
# an entry over budget. These are looked for in the raw line, addresses included.
RESIDUE = re.compile(
    r"utm_source=(?:chatgpt\.com|openai|perplexity|copilot)"
    r"|cite(?:turn|\u200b)\d|oaicite|contentReference\["
    r"|[\u200b\u200c\u200d\u2060\ufeff]"
    r"|\bas an ai (?:language )?model\b|\bi hope this helps\b|\bcertainly! here\b|\bhere(?:'s| is) (?:a|the) (?:revised|rewritten|polished) version\b",
    re.I,
)


def body_lines(text: str):
    """Yield (line number, prose) for the body, with front matter and link targets removed."""
    lines = text.splitlines()
    start = 0
    if lines and lines[0].strip() == "---":
        for i in range(1, len(lines)):
            if lines[i].strip() == "---":
                start = i + 1
                break
    for n in range(start, len(lines)):
        line = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", lines[n])  # keep link text, drop the address
        line = re.sub(r"https?://\S+", "", line)
        if line.strip():
            yield n + 1, line


def words(phrases):
    return re.compile(r"(?<![A-Za-z])(?:" + "|".join(re.escape(p) for p in phrases) + r")(?![A-Za-z])", re.I)


RULES = [
    ("contrast", re.compile("|".join("(?:" + p + ")" for p in CONTRAST), re.I)),
    ("dash", re.compile("\u2014|(?<=\\w) -- (?=\\w)")),
    ("hollow", words(HOLLOW)),
    ("ritual", words(RITUAL)),
]


def check(path: Path):
    hits = []
    text = path.read_text(encoding="utf-8")
    for n, raw in enumerate(text.splitlines(), 1):
        for m in RESIDUE.finditer(raw):
            a, b = max(m.start() - 30, 0), min(m.end() + 30, len(raw))
            hits.append((n, "residue", ascii(raw[a:b].strip())[1:-1]))
    for n, line in body_lines(text):
        for name, rx in RULES:
            for m in rx.finditer(line):
                a, b = max(m.start() - 30, 0), min(m.end() + 30, len(line))
                hits.append((n, name, line[a:b].strip()))
    return hits


def main(argv):
    strict = "--strict" in argv
    args = [a for a in argv if not a.startswith("--")]
    files = [Path(a) for a in args] or sorted((ROOT / "content").rglob("*.md"))
    over = flagged = 0
    for f in files:
        hits = check(f)
        if not hits:
            continue
        flagged += 1
        score = sum(POINTS[name] for _, name, _ in hits)
        mark = "OVER" if score > BUDGET else "ok"
        over += score > BUDGET
        try:
            shown = f.resolve().relative_to(ROOT).as_posix()
        except ValueError:
            shown = f.as_posix()
        print(f"{shown}  {score} points ({mark})")
        for n, name, excerpt in hits:
            print(f"  line {n}  {name}: ...{excerpt}...")
    print(f"{len(files)} entries read, {flagged} with something flagged, {over} over the budget of {BUDGET}.")
    return 1 if strict and over else 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError:
        pass
    sys.exit(main(sys.argv[1:]))
