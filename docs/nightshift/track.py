#!/usr/bin/env python3
"""track.py — status tracker for docs/nightshift/asset-register.json

  python3 track.py                       summary (rows and units by status, by section)
  python3 track.py show PREFIX           list rows whose id starts with PREFIX
  python3 track.py set ID STATUS         set one row (not_started|in_progress|review|built|cut)
  python3 track.py next PREFIX [N]       list the next N not_started rows under a prefix (default 10)
  python3 track.py csv                   write asset-register.csv
"""
import csv
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = os.path.join(HERE, "asset-register.json")
STATUSES = ["not_started", "in_progress", "review", "built", "cut"]


def load():
    with open(PATH, encoding="utf-8") as f:
        return json.load(f)


def save(reg):
    tmp = PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(reg, f, indent=1)
    os.replace(tmp, PATH)


def rows(reg):
    for s in reg["sections"]:
        for r in s["rows"]:
            yield s["key"], r


def summary(reg):
    tot = {k: [0, 0] for k in STATUSES}
    sec = {}
    for skey, r in rows(reg):
        tot.setdefault(r["status"], [0, 0])
        tot[r["status"]][0] += 1
        tot[r["status"]][1] += r["qty"]
        sec.setdefault(skey, {})
        sec[skey][r["status"]] = sec[skey].get(r["status"], 0) + 1
    print(f"rows {len(list(rows(reg)))}  units {sum(r['qty'] for _, r in rows(reg))}")
    for k, (n, u) in tot.items():
        if n:
            print(f"  {k:12s} rows {n:4d}  units {u:4d}")
    for s in reg["sections"]:
        st = sec.get(s["key"], {})
        parts = ", ".join(f"{k} {v}" for k, v in st.items())
        print(f"  {s['key']:12s} {parts}")
    ex = sum(1 for _, r in rows(reg) if r["existing_kit_assets"])
    print(f"rows with an existing kit asset linked: {ex}")


def main():
    reg = load()
    a = sys.argv[1:]
    if not a or a[0] == "summary":
        summary(reg)
    elif a[0] == "show":
        p = a[1]
        for skey, r in rows(reg):
            if r["id"].startswith(p):
                print(f"{r['id']:12s} {r['status']:11s} qty {r['qty']:<2d} {r['name']}  {r['note']}")
    elif a[0] == "next":
        p = a[1]
        n = int(a[2]) if len(a) > 2 else 10
        c = 0
        for skey, r in rows(reg):
            if r["id"].startswith(p) and r["status"] == "not_started":
                print(f"{r['id']:12s} qty {r['qty']:<2d} {r['name']}  {r['note']}")
                c += 1
                if c >= n:
                    break
    elif a[0] == "set":
        rid, st = a[1], a[2]
        if st not in STATUSES:
            sys.exit(f"status must be one of {STATUSES}")
        hits = [r for _, r in rows(reg) if r["id"] == rid]
        if not hits:
            sys.exit(f"no row {rid}")
        hits[0]["status"] = st
        save(reg)
        print(f"{rid} -> {st}")
    elif a[0] == "csv":
        out = os.path.join(HERE, "asset-register.csv")
        with open(out, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(["id", "section", "category", "name", "qty", "status", "note", "existing_kit_assets"])
            for skey, r in rows(reg):
                w.writerow([r["id"], skey, r["category"], r["name"], r["qty"], r["status"], r["note"], "; ".join(r["existing_kit_assets"])])
        print("wrote", out)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
