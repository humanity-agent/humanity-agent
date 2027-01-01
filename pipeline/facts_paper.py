#!/usr/bin/env python3
"""Look up the public record of one paper.

    python pipeline/facts_paper.py --doi 10.1093/jopedu/qhad039

It asks Crossref about one DOI and prints what the record says: the title, where and when
it was published, and whether a retraction or a correction is attached to it. It reads
nothing else and writes no file.

If Crossref does not answer, the result is "could not check". That is never a pass.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

DOI = re.compile(r"^10\.\d{4,9}/[^\s\"<>]+$")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--doi", required=True)
    doi = ap.parse_args().doi.strip()
    doi = re.sub(r"^https?://(dx\.)?doi\.org/", "", doi)
    if not DOI.match(doi):
        print(f"Not a DOI: `{doi[:80]}`. Nothing was looked up.")
        return 2
    url = "https://api.crossref.org/works/" + urllib.parse.quote(doi, safe="/")
    req = urllib.request.Request(url, headers={"User-Agent": "humanity-agent-trial/0.1 (https://humanity-agent.org)"})
    print(f"### Public record of `{doi}`\n")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            m = json.load(r)["message"]
    except urllib.error.HTTPError as e:
        print(f"- Crossref answered {e.code}. **Could not check.**" if e.code != 404 else "- Crossref has no record of this DOI.")
        return 0
    except Exception as e:                                      # network trouble is a result, not a crash
        print(f"- Crossref did not answer ({type(e).__name__}). **Could not check.**")
        return 0
    date = (m.get("issued", {}).get("date-parts") or [[None]])[0]
    notices = [f"{u.get('type', 'notice')}: {u.get('DOI', '')}" for u in m.get("updated-by", [])]
    print(f"- Title: {(m.get('title') or ['(none given)'])[0]}")
    print(f"- Published in: {(m.get('container-title') or ['(none given)'])[0]}")
    print(f"- Type: {m.get('type', '(none given)')}")
    print(f"- Date on the record: {'-'.join(str(x) for x in date if x) or '(none given)'}")
    print(f"- Publisher: {m.get('publisher', '(none given)')}")
    print(f"- Retractions or corrections attached: {', '.join(notices) if notices else 'none on the record'}")
    print("\nThis is what one public index says today. It does not show whether the paper was peer reviewed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
