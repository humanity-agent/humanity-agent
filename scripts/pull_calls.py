"""Copy the open calls that concern people and AI out of Journal Atlas into content/calls.json.

The calls are collected and checked by Journal Atlas, a separate open project;
this project keeps no call data of its own. A call is taken when it is open, has a date still ahead,
and its title names both AI (or agents, robots) and something about people.

Run: python scripts/pull_calls.py <path to journal-atlas>/data/calls-for-papers/calls.json
"""
import datetime, json, os, re, sys

AI = re.compile(r"\b(AI|A\.I\.|artificial intelligen\w*|agents?|agentic|chatbots?|robots?|robotics?|machines?|LLMs?|language models?|algorithm\w*|generative)\b", re.I)
PEOPLE = re.compile(
    r"\b(human\w*|people|person\w*|societ\w*|social|trust|relationship\w*|interaction|responsib\w*|answerable|"
    r"rights|moral\w*|ethic\w*|values?|workplace|lived|agency|empath\w*|disabilit\w*|symbiotic|co-evolution|"
    r"care|caring|epistemolog\w*|philosoph\w*|understanding|literacy|common good|learner|vulnerable|uniqueness)\b", re.I)
# titles that match the words but are about engineering, not about people living with AI
SKIP = re.compile(r"\b(cybersecurity|smart manufacturing|earth observation|drone|IoT|neuroimaging|quantum|sports|networking|"
                  r"energy|tourism|digital twins?|generative grammar|robot learning|treatment safety|cybercrime|supply chain|"
                  r"adverse visual|personalized healthcare|explainable|neuro-symbolic|reinforcement learning|emotion recognition|"
                  r"immersive|public administration|data-centric|content governance|philosophy of mind|sustainable society)\b", re.I)


def main(path):
    data = json.load(open(path, encoding="utf-8"))
    today = datetime.date.today().isoformat()
    out = []
    for c in data["calls"]:
        title = c.get("title") or ""
        if c.get("status") != "open" or not c.get("deadline") or c["deadline"] < today:
            continue
        if not AI.search(title) or not PEOPLE.search(title) or SKIP.search(title):
            continue
        src = (c.get("sources") or [{}])[0]
        ev = c.get("event") or {}
        out.append({
            "id": c["id"],
            "title": title,
            "kind": c.get("kind"),
            "venue": c.get("venue_name") or c.get("series"),
            "organizer": c.get("organizer"),
            "deadline": c["deadline"],
            "submit": c.get("submit"),
            "url": c.get("official_url") or src.get("url"),
            "where": ", ".join(x for x in (ev.get("city"), ev.get("country")) if x) or None,
            "starts": ev.get("start"),
            "mode": ev.get("mode"),
        })
    out.sort(key=lambda c: (c["deadline"], c["title"]))
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dest = os.path.join(root, "content", "calls.json")
    with open(dest, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"source": "Journal Atlas", "as_of": data.get("as_of"), "pulled": today, "calls": out}, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(len(out), "calls ->", dest)


if __name__ == "__main__":
    main(sys.argv[1])
