#!/usr/bin/env python3
"""Check that the decision records under records/ are well formed.

    python scripts/check_records.py

A record says whether an item is listed, waiting or not listed, who decided, and why.
This check fails when a record is malformed or disagrees with the library:

  - a field is missing, or a field is present that records do not carry
  - the standard version it names has no file, or it cites a question that version lacks
  - "listed" or "wait" without an entry of the same name; "not_listed" with one
  - "wait" that does not say what it waits for; "not_listed" that does not say what
    would change the decision
  - the made-up example no longer gives the suggestions it states

  - an event record that does not say where its date comes from
  - a term record whose title or status differs from the entry

A paper, event or term on the site with no record is only mentioned. A newly proposed one has none yet.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIELDS = ["format", "shelf", "id", "citation", "link", "result", "decided_by", "decided_on", "standard",
          "readings", "source", "source_opened_by", "rests_on", "questions", "reason", "entry_limits",
          "waits_for", "would_change", "history", "overturned"]
RESULTS = {"listed", "wait", "not_listed"}
WHO = {"maintainer", "Yui", "Claude"}
USED = {"found", "only in preprints", "one work only", "found, independence not shown", "none found", "not checked"}
DATE_FROM = {"the record", "the actor's announcement", "press", "page history"}
READINGS = {"suggests listing", "needs a closer look", "something is missing", "suggests not listing"}


def main() -> int:
    bad, notes, seen = [], [], set()
    for p in sorted((ROOT / "records").rglob("*.json")):
        rel = p.relative_to(ROOT).as_posix()
        try:
            r = json.loads(p.read_text(encoding="utf-8"))
        except ValueError as e:
            bad.append(f"{rel}: not valid JSON ({e})")
            continue
        fields = FIELDS + {"events": ["event"], "glossary": ["term"]}.get(p.parent.name, [])
        missing = [f for f in fields if f not in r]
        extra = [f for f in r if f not in fields]
        if missing or extra:
            bad.append(f"{rel}: missing {missing}, not allowed {extra}")
            continue
        shelf = p.parent.name
        seen.add((shelf, p.stem))
        if r["id"] != p.stem or r["shelf"] != shelf or r["format"] != "record/0.1":
            bad.append(f"{rel}: id, shelf or format does not match the file")
        if r["result"] not in RESULTS or r["decided_by"] not in WHO or not set(r["readings"]) <= READINGS:
            bad.append(f"{rel}: result, decided_by or readings has a value records do not use")
        ov = r["overturned"]
        if not isinstance(ov, dict) or set(ov) != {"outcome", "questions"} or not isinstance(ov["outcome"], bool):
            bad.append(f"{rel}: overturned is not in the shape records use")
        else:
            why = {q["id"]: q.get("because") for q in r["questions"]}
            for q in ov["questions"]:
                if not why.get(q["id"]):
                    bad.append(f"{rel}: {q['id']} went against all readers and gives no reason")
            if ov["outcome"] and not r["reason"]:
                bad.append(f"{rel}: the decision went against all three readings and gives no reason")
        std = ROOT / "pipeline" / "standards" / shelf / f"{r['standard']}.json"
        if not std.exists():
            bad.append(f"{rel}: no standard file for version {r['standard']}")
        else:
            ids = {q["id"] for q in json.loads(std.read_text(encoding="utf-8"))["questions"]}
            cited = set(r["rests_on"]) | {q["id"] for q in r["questions"]}
            if cited - ids:
                bad.append(f"{rel}: cites {sorted(cited - ids)}, not in standard {r['standard']}")
        entry = (ROOT / "content" / shelf / f"{p.stem}.md").exists()
        if r["result"] in ("listed", "wait") and not entry:
            bad.append(f"{rel}: {r['result']} but there is no entry of that name")
        if r["result"] == "not_listed" and entry:
            bad.append(f"{rel}: not_listed but an entry of that name exists")
        if r["result"] == "wait" and not r["waits_for"]:
            bad.append(f"{rel}: wait without waits_for")
        if r["result"] == "not_listed" and not (r["would_change"] and r["rests_on"]):
            bad.append(f"{rel}: not_listed without would_change or rests_on")
        if shelf == "events":
            ev = r["event"] or {}
            again = ev.get("check_again")
            ok = set(ev) == {"date_from", "check_again"} and ev.get("date_from") in DATE_FROM
            if not ok or not (again is None or set(again) == {"on", "for"}):
                bad.append(f"{rel}: event does not say where the date comes from, or check_again is malformed")
        if shelf == "glossary":
            tm = r["term"] or {}
            text = (ROOT / "content" / shelf / f"{p.stem}.md").read_text(encoding="utf-8") if entry else ""
            if set(tm) != {"title", "status", "used_by_others"} or tm.get("used_by_others") not in USED:
                bad.append(f"{rel}: term is malformed, or used_by_others has a value records do not use")
            elif entry and (f'title: "{tm["title"]}"' not in text or f'status: "{tm["status"]}"' not in text):
                bad.append(f"{rel}: title or status differs from the entry")
        if chr(92) in (r["citation"] or ""):
            bad.append(f"{rel}: citation contains a backslash")
        if r["decided_by"] == "maintainer" and not r["source_opened_by"] and shelf == "events":
            notes.append(f"{rel}: decided by the maintainer, and no one is named as having opened the source")
        if not (r["reason"] or "").strip():
            bad.append(f"{rel}: no reason")
    for shelf in ("papers", "events", "glossary"):
        for p in sorted((ROOT / "content" / shelf).glob("*.md")):
            if (shelf, p.stem) not in seen:
                notes.append(f"content/{shelf}/{p.name}: no record yet")
    ex = subprocess.run([sys.executable, str(ROOT / "pipeline" / "outcome.py"),
                         str(ROOT / "pipeline" / "standards" / "papers" / "0.12.json"),
                         str(ROOT / "pipeline" / "examples" / "made-up-paper.json")], capture_output=True, text=True)
    if ex.returncode:
        bad.append("pipeline/examples/made-up-paper.json: outcome.py no longer gives the stated suggestions")
    print(f"{len(seen)} records read, {len(bad)} with a problem, {len(notes)} entries without a record.")
    for line in bad:
        print(f"- PROBLEM {line}")
    for line in notes:
        print(f"- note {line}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
