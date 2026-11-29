#!/usr/bin/env python3
"""AdSense daily trend + invalid-traffic alert, and RPM by URL, from adsense_generate_report output.

  python3 adsense_trend.py --daily informes/dades/D-adsense-dia.json [--pages D-adsense-url.json]

Inputs: the JSON the AdSense MCP returns (raw, or wrapped as {"result":{"content":[{"text":...}]}})
or a CSV with the same column names.
  --daily : dimension DATE; metrics ESTIMATED_EARNINGS, PAGE_VIEWS, CLICKS (IMPRESSIONS,
            PAGE_VIEWS_RPM, PAGE_VIEWS_CTR, AD_REQUESTS_COVERAGE optional)
  --pages : dimension PAGE_URL; metrics ESTIMATED_EARNINGS, PAGE_VIEWS

Alert (possible invalid traffic, the 25-28 Nov 2026 lesson: page CTR 2.26% -> 3.10% in 4 days
with flat traffic): page CTR (clicks / page views) rose every day for >= 3 days in a row up to the
last day, by >= 20% in total, while page views on the last day are <= 1.3x the first day of that
run. Days with < 200 page views are ignored (partial days, too noisy). An alert is a reason to open
AdSense > Policy center / invalid traffic and GA4 sources for those days, not proof of fraud.
Stdlib only.
"""
import argparse
import csv
import json
import statistics
import sys

MIN_PV = 200
MIN_RISES = 3
MIN_REL_RISE = 0.20
MAX_PV_GROWTH = 1.3
MIN_PV_URL = 100


def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            text = f.read()
    except FileNotFoundError:
        sys.exit(f"{path} not found.")
    if path.endswith(".csv"):
        return list(csv.DictReader(text.splitlines()))
    data = json.loads(text)
    if "result" in data:  # MCP tool result saved as-is
        data = json.loads(data["result"]["content"][0]["text"])
    return data.get("rows", [])


def f(row, key):
    try:
        return float(str(row.get(key, "0") or "0").replace(",", "."))
    except ValueError:
        return 0.0


def daily(rows):
    out = []
    for r in sorted(rows, key=lambda r: r["DATE"]):
        pv, cl = f(r, "PAGE_VIEWS"), f(r, "CLICKS")
        out.append({"date": r["DATE"], "earnings": f(r, "ESTIMATED_EARNINGS"), "pv": pv, "clicks": cl,
                    "impressions": f(r, "IMPRESSIONS"), "coverage": f(r, "AD_REQUESTS_COVERAGE"),
                    "ctr": cl / pv if pv else 0.0, "rpm": f(r, "ESTIMATED_EARNINGS") / pv * 1000 if pv else 0.0})
    return out


def ctr_alert(days):
    """Return (start, end, ctr0, ctr1, pv0, pv1) of the longest qualifying trailing rise, or None."""
    d = [x for x in days if x["pv"] >= MIN_PV]
    if len(d) < MIN_RISES + 1:
        return None
    i = len(d) - 1
    while i > 0 and d[i]["ctr"] > d[i - 1]["ctr"]:
        i -= 1
    best = None
    for s in range(i, len(d) - MIN_RISES):  # longest run first
        a, b = d[s], d[-1]
        if a["ctr"] and (b["ctr"] - a["ctr"]) / a["ctr"] >= MIN_REL_RISE and b["pv"] <= MAX_PV_GROWTH * a["pv"]:
            best = (a["date"], b["date"], a["ctr"], b["ctr"], a["pv"], b["pv"])
            break
    return best


def by_url(rows):
    out = []
    for r in rows:
        pv = f(r, "PAGE_VIEWS")
        if pv >= MIN_PV_URL:
            out.append({"url": r.get("PAGE_URL", "?"), "pv": pv, "earnings": f(r, "ESTIMATED_EARNINGS"),
                        "rpm": f(r, "ESTIMATED_EARNINGS") / pv * 1000})
    return sorted(out, key=lambda x: -x["rpm"])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--daily", required=True)
    ap.add_argument("--pages")
    a = ap.parse_args()
    days = daily(load(a.daily))
    if not days:
        sys.exit(f"{a.daily}: no rows (AdSense data starts on 2026-11-24).")
    L = ["## AdSense per dia", "", "| Dia | Ingressos est. (€) | Pàgines vistes | RPM pàgina (€) | Clics | CTR pàgina | Cobertura |",
         "| --- | --- | --- | --- | --- | --- | --- |"]
    for x in days:
        L.append(f"| {x['date']} | {x['earnings']:.2f} | {x['pv']:.0f} | {x['rpm']:.2f} | {x['clicks']:.0f} | "
                 f"{x['ctr'] * 100:.2f}% | {x['coverage'] * 100:.1f}% |")
    pv, earn = sum(x["pv"] for x in days), sum(x["earnings"] for x in days)
    L += ["", f"Total: {earn:.2f} € · {pv:.0f} pàgines vistes · RPM {earn / pv * 1000 if pv else 0:.2f} € · "
          f"CTR pàgina mitjà {sum(x['clicks'] for x in days) / pv * 100 if pv else 0:.2f}%", ""]
    full = [x for x in days if x["pv"] >= MIN_PV]
    if len(full) >= 2:
        L.append("CTR pàgina dia a dia: " + " → ".join(f"{x['ctr'] * 100:.2f}%" for x in full)
                 + f" (mediana {statistics.median(x['ctr'] for x in full) * 100:.2f}%)")
    al = ctr_alert(days)
    if al:
        L += ["", f"**⚠ ALERTA trànsit invàlid possible:** el CTR de pàgina puja cada dia del {al[0]} al {al[1]} "
              f"({al[2] * 100:.2f}% → {al[3] * 100:.2f}%, +{(al[3] / al[2] - 1) * 100:.0f}%) mentre les pàgines vistes "
              f"no pugen igual ({al[4]:.0f} → {al[5]:.0f}). Revisa a AdSense el centre de polítiques i el trànsit invàlid, "
              "i a GA4 les fonts i els països d'aquests dies. No és una prova: és un motiu per mirar-ho."]
    else:
        L += ["", "Sense alerta de CTR (cap pujada sostinguda de ≥3 dies amb trànsit pla)."]
    if a.pages:
        urls = by_url(load(a.pages))
        L += ["", f"## RPM per URL (≥{MIN_PV_URL} pàgines vistes)", "", "| URL | Pàgines vistes | Ingressos (€) | RPM (€) |",
              "| --- | --- | --- | --- |"]
        show = urls if len(urls) <= 20 else urls[:10] + urls[-10:]
        L += [f"| {u['url']} | {u['pv']:.0f} | {u['earnings']:.2f} | {u['rpm']:.2f} |" for u in show]
        if len(urls) > 20:
            L.append(f"(10 més altes i 10 més baixes de {len(urls)} URLs)")
    print("\n".join(L))


if __name__ == "__main__":
    main()
