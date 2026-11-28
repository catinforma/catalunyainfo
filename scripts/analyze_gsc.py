#!/usr/bin/env python3
"""Weekly SEO audit for catalunyainfo.com from Search Console + GA4 exports.

Only Python's standard library, so it runs on the server with no installs.

Usage:
  python3 analyze_gsc.py --current gsc_current.csv --previous gsc_previous.csv \
      [--ga4 ga4_daily.csv] [--hubs hubs.txt] [--out informe.md] [--json out.json]

Input formats (header row required, extra columns ignored):
  gsc_*.csv : query,page,clicks,impressions,position   (28 days, dimensions query+page)
  ga4_daily : date,sessions                              (organic sessions per day, >= 28 days)
  hubs.txt  : one URL prefix per line (e.g. https://catalunyainfo.com/vagues-catalunya)
"""
import argparse
import csv
import json
import statistics
import sys
from collections import defaultdict

# Below ~100 impressions in 28 days a CTR estimate is mostly noise
# (one extra click moves it by 1 point or more).
MIN_IMPRESSIONS = 100
# A page is "low CTR" when it earns < 70% of the site's own CTR at the same position band.
LOW_CTR_RATIO = 0.70
# Decay: a page that lost > 30% of clicks, and had >= 20 clicks before (smaller counts are noise).
DECAY_DROP = 0.30
DECAY_MIN_PREV_CLICKS = 20
# Cannibalisation: a second URL counts if it gets >= 10% of the query's impressions,
# and the leading URL takes < 80% of the clicks.
CANNIBAL_MIN_SHARE = 0.10
CANNIBAL_LEADER_MAX = 0.80
# A traffic day is a "peak" when it is more than twice the median (plan definition).
PEAK_FACTOR = 2.0
TOP_N = 15

BANDS = [(1, 3, "1-3"), (4, 6, "4-6"), (7, 10, "7-10"), (11, 20, "11-20"), (21, 1000, "21+")]


def band_of(pos):
    for lo, hi, name in BANDS:
        if pos < hi + 1:
            return name
    return "21+"


def num(row, key, cast=float):
    try:
        return cast(str(row.get(key, "0")).replace(",", "."))
    except ValueError:
        return cast(0)


def load_gsc(path):
    rows = []
    try:
        with open(path, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            missing = {"query", "page", "clicks", "impressions", "position"} - set(reader.fieldnames or [])
            if missing:
                sys.exit(f"{path}: missing columns {sorted(missing)}. Found: {reader.fieldnames}")
            for r in reader:
                rows.append({
                    "query": r["query"].strip(),
                    "page": r["page"].strip(),
                    "clicks": num(r, "clicks", float),
                    "impressions": num(r, "impressions", float),
                    "position": num(r, "position", float),
                })
    except FileNotFoundError:
        sys.exit(f"File not found: {path}. Export it from Search Console first (see SKILL.md step 1).")
    if not rows:
        sys.exit(f"{path} has no data rows.")
    return rows


def band_ctr(rows):
    agg = defaultdict(lambda: [0.0, 0.0])
    for r in rows:
        b = band_of(r["position"])
        agg[b][0] += r["clicks"]
        agg[b][1] += r["impressions"]
    return {b: (c / i if i else 0.0) for b, (c, i) in agg.items()}


def per_page(rows):
    pages = defaultdict(lambda: {"clicks": 0.0, "impressions": 0.0, "pos_x_impr": 0.0})
    for r in rows:
        p = pages[r["page"]]
        p["clicks"] += r["clicks"]
        p["impressions"] += r["impressions"]
        p["pos_x_impr"] += r["position"] * r["impressions"]
    for p in pages.values():
        p["position"] = p["pos_x_impr"] / p["impressions"] if p["impressions"] else 0.0
        p["ctr"] = p["clicks"] / p["impressions"] if p["impressions"] else 0.0
    return pages


def striking_distance(rows, ctr_by_band):
    target = ctr_by_band.get("1-3", 0.0)
    out = []
    for r in rows:
        if 4 <= r["position"] <= 20 and r["impressions"] >= MIN_IMPRESSIONS:
            ctr = r["clicks"] / r["impressions"]
            gain = r["impressions"] * max(target - ctr, 0)
            out.append({**r, "ctr": ctr, "potential_extra_clicks_28d": round(gain, 1)})
    return sorted(out, key=lambda x: -x["potential_extra_clicks_28d"])[:TOP_N]


def low_ctr(pages, ctr_by_band):
    out = []
    for url, p in pages.items():
        if p["impressions"] < MIN_IMPRESSIONS:
            continue
        ref = ctr_by_band.get(band_of(p["position"]), 0.0)
        if ref and p["ctr"] < LOW_CTR_RATIO * ref:
            out.append({"page": url, "position": round(p["position"], 1), "ctr": p["ctr"],
                        "band_ctr": ref, "lost_clicks_28d": round(p["impressions"] * (ref - p["ctr"]), 1)})
    return sorted(out, key=lambda x: -x["lost_clicks_28d"])[:TOP_N]


def cannibalisation(rows):
    by_q = defaultdict(list)
    for r in rows:
        by_q[r["query"]].append(r)
    out = []
    for q, rs in by_q.items():
        impr = sum(r["impressions"] for r in rs)
        clicks = sum(r["clicks"] for r in rs)
        if impr < MIN_IMPRESSIONS:
            continue
        rivals = [r for r in rs if r["impressions"] >= CANNIBAL_MIN_SHARE * impr]
        if len(rivals) < 2:
            continue
        leader_share = max(r["clicks"] for r in rs) / clicks if clicks else 0.0
        if leader_share < CANNIBAL_LEADER_MAX:
            out.append({"query": q, "impressions": impr, "clicks": clicks,
                        "pages": sorted({r["page"] for r in rivals})})
    return sorted(out, key=lambda x: -x["impressions"])[:TOP_N]


def decay(cur_pages, prev_pages):
    out = []
    for url, prev in prev_pages.items():
        if prev["clicks"] < DECAY_MIN_PREV_CLICKS:
            continue
        now = cur_pages.get(url, {"clicks": 0.0})["clicks"]
        drop = (prev["clicks"] - now) / prev["clicks"]
        if drop > DECAY_DROP:
            out.append({"page": url, "clicks_prev": prev["clicks"], "clicks_now": now, "drop": drop})
    return sorted(out, key=lambda x: -(x["clicks_prev"] - x["clicks_now"]))[:TOP_N]


def hub_share(pages, hubs_path):
    if not hubs_path:
        return None
    try:
        with open(hubs_path, encoding="utf-8") as f:
            prefixes = [l.strip() for l in f if l.strip() and not l.startswith("#")]
    except FileNotFoundError:
        print(f"Warning: {hubs_path} not found, skipping hub share.", file=sys.stderr)
        return None
    total = sum(p["clicks"] for p in pages.values())
    hub = sum(p["clicks"] for u, p in pages.items() if any(u.startswith(x) for x in prefixes))
    return hub / total if total else 0.0


def baseline(ga4_path):
    if not ga4_path:
        return None
    try:
        with open(ga4_path, newline="", encoding="utf-8") as f:
            days = sorted((r["date"], num(r, "sessions")) for r in csv.DictReader(f))
    except (FileNotFoundError, KeyError):
        print(f"Warning: {ga4_path} missing or without date,sessions columns; skipping baseline.",
              file=sys.stderr)
        return None
    last = [s for _, s in days[-28:]]
    if len(last) < 14:
        print("Warning: fewer than 14 days of GA4 data; baseline not reliable.", file=sys.stderr)
        return None
    med = statistics.median(last)
    calm = [s for s in last if s <= PEAK_FACTOR * med]
    return {"baseline": statistics.median(calm), "peak_days": len(last) - len(calm), "days": len(last)}


def pct(x):
    return f"{x * 100:.1f}%"


def render(res):
    L = ["# Auditoria SEO — catalunyainfo.com", ""]
    b = res["baseline"]
    if b:
        L += [f"**Trànsit base:** {b['baseline']:.0f} sessions/dia "
              f"({b['peak_days']} dies de pic exclosos de {b['days']}).", ""]
    if res["hub_share"] is not None:
        L += [f"**Pes de hubs i eines:** {pct(res['hub_share'])} dels clics orgànics.", ""]
    L += ["## CTR de la web per franja de posició", "", "| Franja | CTR |", "| --- | --- |"]
    L += [f"| {name} | {pct(res['ctr_by_band'][name])} |" for _, _, name in BANDS if name in res["ctr_by_band"]]
    L += ["", "## Distància d'atac (posició 4-20)", "",
          "Clics extra potencials = impressions × (CTR de la web al top 3 − CTR actual). "
          "És un sostre, no una previsió.", "",
          "| Consulta | URL | Posició | Impressions | CTR | Clics extra potencials/28d |",
          "| --- | --- | --- | --- | --- | --- |"]
    L += [f"| {r['query']} | {r['page']} | {r['position']:.1f} | {r['impressions']:.0f} | "
          f"{pct(r['ctr'])} | {r['potential_extra_clicks_28d']} |" for r in res["striking"]]
    L += ["", "## CTR baix per a la seva posició", "",
          "| URL | Posició | CTR | CTR de la franja | Clics perduts/28d |", "| --- | --- | --- | --- | --- |"]
    L += [f"| {r['page']} | {r['position']} | {pct(r['ctr'])} | {pct(r['band_ctr'])} | {r['lost_clicks_28d']} |"
          for r in res["low_ctr"]]
    L += ["", "## Canibalització", "", "| Consulta | Impressions | URLs |", "| --- | --- | --- |"]
    L += [f"| {r['query']} | {r['impressions']:.0f} | {'<br>'.join(r['pages'])} |" for r in res["cannibal"]]
    L += ["", "## Pàgines en declivi", "", "| URL | Clics abans | Clics ara | Caiguda |", "| --- | --- | --- | --- |"]
    L += [f"| {r['page']} | {r['clicks_prev']:.0f} | {r['clicks_now']:.0f} | {pct(r['drop'])} |" for r in res["decay"]]
    return "\n".join(L) + "\n"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--current", required=True)
    ap.add_argument("--previous", required=True)
    ap.add_argument("--ga4")
    ap.add_argument("--hubs")
    ap.add_argument("--out")
    ap.add_argument("--json")
    a = ap.parse_args()

    cur, prev = load_gsc(a.current), load_gsc(a.previous)
    bands = band_ctr(cur)
    cur_pages, prev_pages = per_page(cur), per_page(prev)
    res = {
        "ctr_by_band": bands,
        "baseline": baseline(a.ga4),
        "hub_share": hub_share(cur_pages, a.hubs),
        "striking": striking_distance(cur, bands),
        "low_ctr": low_ctr(cur_pages, bands),
        "cannibal": cannibalisation(cur),
        "decay": decay(cur_pages, prev_pages),
    }
    md = render(res)
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f:
            f.write(md)
    if a.json:
        with open(a.json, "w", encoding="utf-8") as f:
            json.dump(res, f, ensure_ascii=False, indent=2)
    print(md)


if __name__ == "__main__":
    main()
