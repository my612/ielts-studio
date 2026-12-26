"""
Audits all exported book.json files under public/content/ for:
- Missing or duplicate question numbers (must be 1..40 for Listening & Reading)
- Multi-select (IN EITHER ORDER) pairs and their option sets
- Any answer key value missing from its slot's options list
- Narrow option sets on Matching / Map / Word Bank / Multi-select questions
"""

import json
from pathlib import Path

for book_dir in sorted(Path("public/content").glob("ielts-*")):
    manifest = book_dir / "book.json"
    if not manifest.exists():
        continue
    data = json.loads(manifest.read_text(encoding="utf-8"))
    print(f"\n=== {data['id']} ({len(data['tests'])} tests) ===")
    for t in data["tests"]:
        tn = t["testNumber"]
        for mod, skey in [("listening", "parts"), ("reading", "passages")]:
            keys = {k["questionNumber"]: k for k in t[mod]["answerKey"]}
            seen_qs: list[int] = []
            for sec in t[mod][skey]:
                for s in sec["slots"]:
                    q = s["number"]
                    seen_qs.append(q)
                    k = keys.get(q)
                    if not k:
                        print(f"  [NO KEY] T{tn} {mod} Q{q}")
                        continue
                    eo = k.get("eitherOrderGroupId")
                    opts = s.get("options") or []
                    if eo:
                        pool = k.get("eitherOrderPool") or []
                        missing = [x for x in pool if x not in opts]
                        flag = " [MISSING POOL OPT!]" if missing else ""
                        narrow = " [NARROW<5]" if len(opts) < 5 else ""
                        print(f"  T{tn} {mod[0].upper()} Q{q:02d} EO={eo} pool={pool} opts={opts}{flag}{narrow}")
                    elif s["kind"] == "choice":
                        ans = k["accepted"][0]
                        if ans not in opts:
                            print(f"  [MISSING ANS] T{tn} {mod[0].upper()} Q{q:02d} ans={ans} opts={opts}")
            if sorted(seen_qs) != list(range(1, 41)):
                print(f"  [BAD Q RANGE] T{tn} {mod}: got {len(seen_qs)} slots")
