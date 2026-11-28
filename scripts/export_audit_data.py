#!/usr/bin/env python3
"""Export the inputs of the auditing-catalunyainfo-seo skill.

Writes to informes/dades/ (gitignored):
  <D>-gsc-actual.csv, <D>-gsc-anterior.csv  query,page,clicks,impressions,position (28 d each, paginated)
  <D>-gsc-totals.csv                         period,clicks,impressions (no dimensions: includes anonymised queries)
  <D>-ga4-organic.csv                        date,sessions (Organic Search, last 56 complete days)
<D> = today. Current period = the 28 days ending 3 days ago; previous = the 28 days before.

Run with the GSC venv python:
  ~/.local/share/pipx/venvs/mcp-search-console/bin/python scripts/export_audit_data.py
"""
import csv
import datetime as dt
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from snapshot import GA_PROPERTY, SITE, ga, gsc  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "informes", "dades")


def gsc_rows(svc, start, end):
    rows, start_row = [], 0
    while True:
        body = {"startDate": str(start), "endDate": str(end), "dimensions": ["query", "page"],
                "rowLimit": 25000, "startRow": start_row, "type": "web", "dataState": "final"}
        batch = svc.searchanalytics().query(siteUrl=SITE, body=body).execute().get("rows", [])
        rows += batch
        if len(batch) < 25000:
            return rows
        start_row += 25000


def gsc_total(svc, start, end):
    body = {"startDate": str(start), "endDate": str(end), "type": "web", "dataState": "final"}
    r = svc.searchanalytics().query(siteUrl=SITE, body=body).execute().get("rows", [{}])[0]
    return r.get("clicks", 0), r.get("impressions", 0)


def main():
    os.makedirs(OUT, exist_ok=True)
    today = dt.date.today()
    cur_end = today - dt.timedelta(days=3)
    cur_start = cur_end - dt.timedelta(days=27)
    prev_end = cur_start - dt.timedelta(days=1)
    prev_start = prev_end - dt.timedelta(days=27)
    svc = gsc()
    totals = []
    for name, s, e in (("actual", cur_start, cur_end), ("anterior", prev_start, prev_end)):
        rows = gsc_rows(svc, s, e)
        path = os.path.join(OUT, f"{today}-gsc-{name}.csv")
        with open(path, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(["query", "page", "clicks", "impressions", "position"])
            for r in rows:
                w.writerow([r["keys"][0], r["keys"][1], r["clicks"], r["impressions"], round(r["position"], 2)])
        c, i = gsc_total(svc, s, e)
        csv_clicks = sum(r["clicks"] for r in rows)
        totals.append([name, s, e, c, i, csv_clicks, len(rows)])
        print(f"{name} {s}..{e}: {len(rows)} rows, csv clicks {csv_clicks:.0f} / total {c:.0f} "
              f"({csv_clicks / c * 100 if c else 0:.1f}%), impressions total {i:.0f}")
    with open(os.path.join(OUT, f"{today}-gsc-totals.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["period", "start", "end", "clicks_total", "impressions_total", "clicks_in_csv", "rows"])
        w.writerows(totals)

    ga_end = today - dt.timedelta(days=1)
    ga_start = ga_end - dt.timedelta(days=55)
    r = ga().properties().runReport(property=GA_PROPERTY, body={
        "dateRanges": [{"startDate": str(ga_start), "endDate": str(ga_end)}],
        "dimensions": [{"name": "date"}], "metrics": [{"name": "sessions"}],
        "dimensionFilter": {"filter": {"fieldName": "sessionDefaultChannelGroup",
                                       "stringFilter": {"value": "Organic Search"}}},
        "orderBys": [{"dimension": {"dimensionName": "date"}}], "limit": 1000}).execute()
    days = [(x["dimensionValues"][0]["value"], x["metricValues"][0]["value"]) for x in r.get("rows", [])]
    with open(os.path.join(OUT, f"{today}-ga4-organic.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["date", "sessions"])
        for d, s in days:
            w.writerow([f"{d[:4]}-{d[4:6]}-{d[6:]}", s])
    print(f"ga4 organic {ga_start}..{ga_end}: {len(days)} days")


if __name__ == "__main__":
    main()
