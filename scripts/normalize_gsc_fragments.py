#!/usr/bin/env python3
"""Merge Search Console rows whose page differs only by #fragment (jump links).
Sums clicks/impressions; position = impression-weighted mean. Usage: in.csv out.csv"""
import csv, sys
from collections import defaultdict
agg = defaultdict(lambda: [0.0, 0.0, 0.0])
with open(sys.argv[1], newline="", encoding="utf-8") as f:
    for r in csv.DictReader(f):
        k = (r["query"], r["page"].split("#", 1)[0])
        c, i, p = float(r["clicks"]), float(r["impressions"]), float(r["position"])
        a = agg[k]; a[0] += c; a[1] += i; a[2] += p * i
with open(sys.argv[2], "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["query", "page", "clicks", "impressions", "position"])
    for (q, pg), (c, i, pi) in agg.items():
        w.writerow([q, pg, c, i, round(pi / i, 2) if i else 0])
print(sys.argv[2], len(agg))
