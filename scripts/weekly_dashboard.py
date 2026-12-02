#!/usr/bin/env python3
"""Tauler setmanal de catalunyainfo.com (pla 0.11): GA4 contrastat amb Search Console i AdSense.

Escriu `informes/tauler/AAAA-MM-DD.md` (en català) i `informes/tauler/AAAA-MM-DD.json` (xifres de
resum, per a la Δ de la setmana següent). Les dades en cru van a `informes/dades/AAAA-MM-DD-tauler-dades.json`.
Pensat per al dilluns a les 07:30 (temporitzador systemd), però es pot executar qualsevol dia.

    PY=~/.local/share/pipx/venvs/mcp-search-console/bin/python   # té les llibreries de Google
    $PY scripts/weekly_dashboard.py                      # baixa GA4, GSC i AdSense i escriu el tauler
    $PY scripts/weekly_dashboard.py --date 2026-12-07    # com si avui fos aquesta data
    python3 -I scripts/weekly_dashboard.py --from-json informes/dades/D-tauler-dades.json   # torna a pintar
    $PY scripts/weekly_dashboard.py --adsense-daily D-adsense-dia.json --adsense-formats D-adsense-format.json

Finestres (D = avui; dates d'Europa/Madrid):
  GA4 setmana         D-7..D-1 (dilluns a diumenge si D és dilluns) i la setmana anterior.
  Trànsit base        sessions orgàniques diàries D-56..D-1 -> analyze_gsc.baseline(): mediana dels últims
                      28 dies sense els dies de pic (> 2 x la mediana). És la definició de l'objectiu del pla
                      (10.000/dia) i de informes/base-inicial.md. Es repeteix amb totes les sessions com a context.
  Search Console      D-9..D-3, dades finals (GSC va 2-3 dies endarrere), tipus web; i els 7 dies anteriors.
                      La ràtio GA4/GSC usa les sessions google/organic de GA4 dels mateixos dies.
  AdSense             D-7..D-1 (mai abans del 24/11/2026, quan van començar els anuncis).
  Base ordinària      (pla v4, secció 1; informes/2026-12-02-base-cartera.md) sessions GA4 totals D-28..D-1:
                      mitjana, mediana, mediana dels dies ordinaris (sense els de config/dies-excepcionals.txt,
                      fixats per endavant) i dies >= 1.500 i >= 10.000. Ràtio GA4 google/organic ÷ clics web GSC
                      dels 28 dies consolidats D-30..D-3 i clics GSC/dia que caldrien per a cada fita
                      (fita × 0,85 ÷ ràtio). Sessions per família de la pàgina d'entrada (setmana GA4).
  Cartera top 3       config/top3-portfolio.json (congelada el 2/12/2026): consultes a posició <= 3 a la seva
                      URL, Espanya, finestra GSC de la setmana. Una consulta sense dades és «sense observació».

Credencials (cap secret s'imprimeix):
  GSC     ~/.config/mcp-gsc/token.json (snapshot.gsc())
  GA4     gcloud ADC ~/.config/gcloud/application_default_credentials.json (snapshot.ga())
  AdSense el token OAuth de només lectura del servidor MCP `adsense`: ~/.config/adsense-mcp-nodejs/
          config.json (clientId, clientSecret) + tokens.json (refreshToken). Si falla, el tauler ho diu i
          no estima res. Alternativa: exportar amb l'MCP (`adsense_generate_report`, compte
          pub-3574717751788007, mateixes dates) i passar el JSON tal com arriba:
            --adsense-daily   dimensió DATE; ESTIMATED_EARNINGS, PAGE_VIEWS, IMPRESSIONS, CLICKS,
                              AD_REQUESTS_COVERAGE
            --adsense-formats dimensions DATE i AD_FORMAT_NAME; ESTIMATED_EARNINGS, IMPRESSIONS, CLICKS
          Si GA4 o GSC fallen, la secció surt buida amb l'error; es torna a executar més tard.

Agrupació de fonts: la de informes/2026-12-01-transit-no-google-13-3.md (Google orgànic + cpc,
altres cercadors, directe, assistents d'IA, compartir + WhatsApp, altres).
Alertes: ràtio GA4/GSC fora de ±25%; vinyeta > 5% de CTR amb >= 200 impressions en un dia, anchor > 3%
(informes/2026-12-01-adsense-formats.md); pujada sostinguda del CTR de pàgina (adsense_trend.ctr_alert);
pàgines vistes d'AdSense vs GA4 a més d'un 50%; qualsevol comprovació creuada que no quadra.
Cada total es calcula a partir de les files i es comprova d'una segona manera (secció «Comprovacions»).
Tests: python3 -I -m unittest discover -s scripts/tests
"""
import argparse
import csv
import datetime as dt
import json
import os
import re
import sys
import tempfile
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from adsense_trend import ctr_alert, load as ads_load  # noqa: E402
from adsense_trend import daily as ads_daily  # noqa: E402
from analyze_gsc import COVERAGE_WARN, baseline  # noqa: E402
from snapshot import GA_PROPERTY, SITE, url_family  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADSENSE_ACCOUNT = "accounts/pub-3574717751788007"
ADSENSE_START = dt.date(2026, 11, 24)
ADSENSE_DIR = os.path.join(os.path.expanduser("~"), ".config", "adsense-mcp-nodejs")
OBJECTIVE = 10_000

GAP = 0.25            # GA4 Google organic sessions vs GSC clicks: flag when the ratio is outside 1 +- 25%
FAMILY_MIN_CLICKS = 50  # families with fewer GSC clicks in the week are too noisy for the ratio
ADS_GA4_GAP = 0.50    # AdSense page views vs GA4 page views (analyzing skill, step 3)
FORMAT_LIMITS = {"Vignette": 0.05, "Anchor": 0.03}  # page 10.3 rule, per day
FORMAT_MIN_IMPR = 200
TOL_SESSIONS = 0.01   # GA4 sessions are approximate (HLL); two ways of counting may differ slightly
TOL_LANDING = 0.03    # ...and a session can count under two landing pages (snapshot.py landing)
TOP_FAMILIES = 15
TOP_LANDING = 12
EXCEPTIONAL_FILE = os.path.join(ROOT, "config", "dies-excepcionals.txt")
PORTFOLIO_FILE = os.path.join(ROOT, "config", "top3-portfolio.json")
MILESTONES = (1_500, 3_000, 5_000, 10_000)
GOOGLE_SHARE = 0.85   # plan v4: 15% of the goal from other channels
TOP3 = 3.0

GROUPS = [
    ("google", "Google (orgànic + cpc)"),
    ("other_search", "Altres cercadors"),
    ("direct", "Directe"),
    ("ai", "Assistents d'IA"),
    ("share", "Compartir i WhatsApp"),
    ("other", "Altres (referències, sense definir)"),
]
AI_RX = re.compile(r"chatgpt|openai|perplexity|gemini\.google|claude\.ai|anthropic|copilot|duck\.ai|mistral|"
                   r"deepseek|you\.com|meta\.ai|grok|poe\.com")
GOOGLE_RX = re.compile(r"^(www\.)?google(\.[a-z]{2,3}){1,2}$")
SEARCH_RX = re.compile(r"(^|\.)(bing|yahoo|ecosia|duckduckgo|brave|qwant|yandex|startpage|privacywall|lilo|"
                       r"oceanhero|baidu|naver|seznam|mojeek|swisscows|presearch|metager|ask|aol|search)(\.|$)")


# ---------- pure helpers (stdlib, tested) ----------

def source_group(source, medium):
    s, m = (source or "").lower(), (medium or "").lower()
    if s == "(direct)":
        return "direct"
    if m == "ai-assistant" or AI_RX.search(s):
        return "ai"
    if s in ("share", "whatsapp", "wa.me") or "whatsapp" in s or m in ("share", "canal", "channel"):
        return "share"
    if s == "google" or GOOGLE_RX.match(s):
        return "google"
    if m == "organic" or SEARCH_RX.search(s):
        return "other_search"
    return "other"


def is_whatsapp(source, medium):
    return "whatsapp" in (source or "").lower()


def group_sessions(rows):
    """rows: [source, medium, sessions, views] -> {group: sessions}, every group present."""
    out = {k: 0 for k, _ in GROUPS}
    for s, m, n, *_ in rows:
        out[source_group(s, m)] += int(n)
    return out


def family_of(url):
    url = (url or "").split("#", 1)[0].split("?", 1)[0]
    if url in ("", "(not set)"):
        return "(sense pàgina)"
    return url_family(url)


def gsc_families(pages):
    """pages: [url, clicks, impressions, position] -> {family: {pages, clicks, impressions, pos_w}}."""
    fam = defaultdict(lambda: {"pages": 0, "clicks": 0, "impressions": 0, "pos_w": 0.0})
    seen = set()
    for url, c, i, p in pages:
        f = fam[family_of(url)]
        clean = url.split("#", 1)[0]  # GSC splits #fragments into their own rows: count the page once
        if clean not in seen:
            seen.add(clean)
            f["pages"] += 1
        f["clicks"] += c
        f["impressions"] += i
        f["pos_w"] += p * i
    return dict(fam)


def ga_families(rows):
    """rows: [landingPage, sessions] -> {family: sessions}."""
    fam = defaultdict(int)
    for path, n in rows:
        fam[family_of(path)] += int(n)
    return dict(fam)


def ratio(ga, gsc):
    """GA4 sessions / GSC clicks and whether the gap is beyond GAP; None when GSC has no clicks."""
    if not gsc:
        return None, False
    r = ga / gsc
    return r, abs(r - 1) > GAP


def format_alerts(rows):
    """rows: AdSense dicts with DATE, AD_FORMAT_NAME, IMPRESSIONS, CLICKS -> list of (date, format, ctr, impr)."""
    out = []
    for r in rows:
        name = r.get("AD_FORMAT_NAME", "")
        lim = FORMAT_LIMITS.get(name)
        impr, clicks = num(r.get("IMPRESSIONS")), num(r.get("CLICKS"))
        if lim is None or impr < FORMAT_MIN_IMPR:
            continue
        if clicks / impr > lim:
            out.append((r.get("DATE", "?"), name, clicks / impr, impr))
    return sorted(out)


def formats_total(rows):
    """Sum AdSense format x date rows by format -> {format: {earnings, impressions, clicks}}."""
    out = defaultdict(lambda: {"earnings": 0.0, "impressions": 0.0, "clicks": 0.0})
    for r in rows:
        f = out[r.get("AD_FORMAT_NAME", "?")]
        f["earnings"] += num(r.get("ESTIMATED_EARNINGS"))
        f["impressions"] += num(r.get("IMPRESSIONS"))
        f["clicks"] += num(r.get("CLICKS"))
    return dict(out)


def base_from_days(days):
    """[date, sessions] -> analyze_gsc.baseline() on the same CSV format export_audit_data.py writes."""
    if not days:
        return None
    with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False, newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["date", "sessions"])
        w.writerows(days)
        path = f.name
    try:
        return baseline(path)
    finally:
        os.unlink(path)


def load_exceptional(path=EXCEPTIONAL_FILE):
    """config/dies-excepcionals.txt -> {date: reason}. Missing file -> {} (the report says so)."""
    out = {}
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#"):
                    d, _, why = line.partition("|")
                    dt.date.fromisoformat(d.strip())  # a typo must fail loudly, not drop a day silently
                    out[d.strip()] = why.strip()
    except FileNotFoundError:
        pass
    return out


def ordinary(days, exceptional, n=28):
    """[date, sessions] (any order) -> last n days: mean, median, median of ordinary days, days >= 1.500 /
    10.000. Ordinary = not in the exceptional list (frozen in advance, never chosen from the traffic)."""
    import statistics
    last = sorted(days)[-n:]
    if len(last) < 14:
        return None
    vals = [int(s) for _, s in last]
    ordd = [int(s) for d, s in last if d not in exceptional]
    return {"first": last[0][0], "last": last[-1][0], "days": len(last), "total": sum(vals),
            "mean": sum(vals) / len(vals), "median": statistics.median(vals),
            "ordinary_days": len(ordd), "ordinary_median": statistics.median(ordd) if ordd else None,
            "excluded": [d for d, _ in last if d in exceptional],
            "ge1500": sum(v >= 1_500 for v in vals), "ge10000": sum(v >= 10_000 for v in vals)}


def ratio_days(ga_days, gsc_days):
    """GA4 google/organic [date, sessions] and GSC [date, clicks, ...] -> (ratio, ga, gsc, n) on common dates."""
    g = {d: int(s) for d, s, *_ in ga_days}
    c = {d: x for d, x, *_ in gsc_days}
    common = sorted(g.keys() & c.keys())
    ga, gsc = sum(g[d] for d in common), sum(c[d] for d in common)
    return (ga / gsc if gsc else None), ga, gsc, len(common)


def clicks_needed(goal, r, share=GOOGLE_SHARE):
    """GSC web clicks/day for a GA4 sessions/day goal: goal x share / (GA4 google sessions per GSC click)."""
    return goal * share / r if r else None


def load_portfolio(path=PORTFOLIO_FILE):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return None


def portfolio_positions(portfolio, rows):
    """rows: GSC [query, page, clicks, impressions, position] (Spain) -> [(item, clicks, impr, pos|None)].
    Only the frozen query on its frozen URL counts (#fragments merged; position weighted by impressions)."""
    acc = defaultdict(lambda: [0.0, 0.0, 0.0])
    for q, page, c, i, p in rows:
        path = "/" + page.split("#", 1)[0].split("://", 1)[-1].split("/", 1)[-1]
        a = acc[(q, path)]
        a[0] += c
        a[1] += i
        a[2] += p * i
    out = []
    for it in portfolio.get("queries", []):
        c, i, pw = acc.get((it["query"], it["url"]), (0, 0, 0))
        out.append((it, c, i, pw / i if i else None))
    return out


def num(v):
    try:
        return float(str(v if v is not None else 0).replace(",", "."))
    except ValueError:
        return 0.0


def check(label, a, b, tol=0.0, abs_tol=0.005):
    """Cross-check: two independent computations of the same figure. tol is relative, abs_tol absolute
    (sums of values the API rounds to cents can differ by half a cent per row)."""
    ok = abs(a - b) <= max(tol * max(abs(a), abs(b)), abs_tol)
    return {"label": label, "a": a, "b": b, "ok": ok}


def n0(x):
    return f"{x:,.0f}".replace(",", ".")


def d2(x):
    return f"{x:.2f}".replace(".", ",")


def nn(x):
    return n0(x) if float(x).is_integer() else d2(x)


def pc(x, dec=1):
    return f"{100 * x:.{dec}f}%".replace(".", ",")


def delta(cur, prev):
    if not prev:
        return "—"
    return f"{(cur / prev - 1) * 100:+.1f}%".replace(".", ",")


def windows(today):
    d = lambda n: today - dt.timedelta(days=n)  # noqa: E731
    ads_start = max(d(7), ADSENSE_START)
    return {
        "ga_week": (d(7), d(1)), "ga_prev": (d(14), d(8)), "ga_daily": (d(56), d(1)),
        "gsc_week": (d(9), d(3)), "gsc_prev": (d(16), d(10)), "gsc_28": (d(30), d(3)),
        "ads_week": (ads_start, d(1)), "ads_prev": (max(d(14), ADSENSE_START), d(8)),
    }


# ---------- fetching (Google libraries, only on the server) ----------

def _ga_report(svc, start, end, dims, metrics, flt=None):
    from snapshot import _ga_rows
    body = {"dateRanges": [{"startDate": str(start), "endDate": str(end)}],
            "dimensions": [{"name": x} for x in dims], "metrics": [{"name": x} for x in metrics]}
    if flt:
        body["dimensionFilter"] = flt
    if not dims:
        r = svc.properties().runReport(property=GA_PROPERTY, body=body).execute().get("rows", [])
        return [[int(float(v["value"])) for v in r[0]["metricValues"]]] if r else [[0] * len(metrics)]
    return [[v["value"] for v in x["dimensionValues"]] + [int(float(v["value"])) for v in x["metricValues"]]
            for x in _ga_rows(svc, body)]


GOOGLE_ORGANIC = {"andGroup": {"expressions": [
    {"filter": {"fieldName": "sessionSource", "stringFilter": {"value": "google"}}},
    {"filter": {"fieldName": "sessionMedium", "stringFilter": {"value": "organic"}}}]}}
ORGANIC = {"filter": {"fieldName": "sessionDefaultChannelGroup", "stringFilter": {"value": "Organic Search"}}}


def fetch_ga4(w):
    from snapshot import ga
    svc = ga()
    out = {}
    for key in ("ga_week", "ga_prev"):
        s, e = w[key]
        out[key] = {"sources": _ga_report(svc, s, e, ["sessionSource", "sessionMedium"], ["sessions", "screenPageViews"]),
                    "total": _ga_report(svc, s, e, [], ["sessions", "screenPageViews"])[0]}
    s, e = w["ga_daily"]
    iso = lambda d: f"{d[:4]}-{d[4:6]}-{d[6:]}"  # noqa: E731
    out["organic_daily"] = sorted([iso(d), n] for d, n in _ga_report(svc, s, e, ["date"], ["sessions"], ORGANIC))
    out["total_daily"] = sorted([iso(d), n] for d, n in _ga_report(svc, s, e, ["date"], ["sessions"]))
    out["google_daily"] = sorted([iso(d), n] for d, n in _ga_report(svc, s, e, ["date"], ["sessions"], GOOGLE_ORGANIC))
    for key in ("ga_week", "ga_prev"):
        a, b = w[key]
        out["landing_" + key] = _ga_report(svc, a, b, ["landingPage"], ["sessions"])
    for key in ("gsc_week", "gsc_prev"):
        s, e = w[key]
        out["google_" + key] = _ga_report(svc, s, e, [], ["sessions"], GOOGLE_ORGANIC)[0][0]
    s, e = w["gsc_week"]
    out["google_landing"] = _ga_report(svc, s, e, ["landingPage"], ["sessions"], GOOGLE_ORGANIC)
    return out


def fetch_gsc(w):
    from snapshot import gsc
    svc = gsc()
    out = {}
    for key in ("gsc_week", "gsc_prev"):
        s, e = w[key]
        base = {"startDate": str(s), "endDate": str(e), "type": "web", "dataState": "final"}
        tot = svc.searchanalytics().query(siteUrl=SITE, body=base).execute().get("rows", [{}])[0]
        pages, start_row = [], 0
        while True:
            body = dict(base, dimensions=["page"], rowLimit=25000, startRow=start_row)
            batch = svc.searchanalytics().query(siteUrl=SITE, body=body).execute().get("rows", [])
            pages += [[r["keys"][0], r["clicks"], r["impressions"], r["position"]] for r in batch]
            if len(batch) < 25000:
                break
            start_row += 25000
        out[key] = {"total": [tot.get("clicks", 0), tot.get("impressions", 0), tot.get("position", 0)],
                    "pages": pages}
    s, e = w["gsc_28"]
    body = {"startDate": str(s), "endDate": str(e), "type": "web", "dataState": "final", "dimensions": ["date"]}
    out["daily_28"] = [[r["keys"][0], r["clicks"], r["impressions"], r["position"]]
                       for r in svc.searchanalytics().query(siteUrl=SITE, body=body).execute().get("rows", [])]
    s, e = w["gsc_week"]
    rows, start_row = [], 0
    while True:  # query x page in Spain, for the frozen top-3 portfolio
        body = {"startDate": str(s), "endDate": str(e), "type": "web", "dataState": "final",
                "dimensions": ["query", "page"], "rowLimit": 25000, "startRow": start_row,
                "dimensionFilterGroups": [{"filters": [{"dimension": "country", "operator": "equals",
                                                        "expression": "esp"}]}]}
        batch = svc.searchanalytics().query(siteUrl=SITE, body=body).execute().get("rows", [])
        rows += [r["keys"] + [r["clicks"], r["impressions"], r["position"]] for r in batch]
        if len(batch) < 25000:
            break
        start_row += 25000
    out["portfolio_rows"] = rows
    return out


def _adsense_service():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    with open(os.path.join(ADSENSE_DIR, "config.json"), encoding="utf-8") as f:
        cfg = json.load(f)
    with open(os.path.join(ADSENSE_DIR, "tokens.json"), encoding="utf-8") as f:
        tok = json.load(f)
    cred = Credentials(None, refresh_token=tok["refreshToken"], client_id=cfg["clientId"],
                       client_secret=cfg["clientSecret"], token_uri="https://oauth2.googleapis.com/token",
                       scopes=["https://www.googleapis.com/auth/adsense.readonly"])
    return build("adsense", "v2", credentials=cred, cache_discovery=False)


def _ads_report(svc, start, end, dims, metrics):
    r = svc.accounts().reports().generate(
        account=ADSENSE_ACCOUNT, dateRange="CUSTOM", currencyCode="EUR", dimensions=dims, metrics=metrics,
        startDate_year=start.year, startDate_month=start.month, startDate_day=start.day,
        endDate_year=end.year, endDate_month=end.month, endDate_day=end.day).execute()
    names = [h["name"] for h in r.get("headers", [])]
    rows = [{n: c.get("value") for n, c in zip(names, row["cells"])} for row in r.get("rows", [])]
    totals = {n: c.get("value") for n, c in zip(names, r.get("totals", {}).get("cells", []))}
    return rows, totals


DAILY_METRICS = ["ESTIMATED_EARNINGS", "PAGE_VIEWS", "PAGE_VIEWS_RPM", "IMPRESSIONS", "CLICKS",
                 "PAGE_VIEWS_CTR", "AD_REQUESTS_COVERAGE"]
FORMAT_METRICS = ["ESTIMATED_EARNINGS", "IMPRESSIONS", "CLICKS"]


def fetch_adsense(w):
    svc = _adsense_service()
    s, e = w["ads_week"]
    daily, totals = _ads_report(svc, s, e, ["DATE"], DAILY_METRICS)
    formats, _ = _ads_report(svc, s, e, ["DATE", "AD_FORMAT_NAME"], FORMAT_METRICS)
    out = {"daily": daily, "totals": totals, "formats": formats, "source": "API"}
    ps, pe = w["ads_prev"]
    if ps <= pe:
        out["prev_daily"], _ = _ads_report(svc, ps, pe, ["DATE"], DAILY_METRICS)
    return out


def fetch(today, adsense_daily=None, adsense_formats=None):
    w = windows(today)
    data = {"date": str(today), "windows": {k: [str(a), str(b)] for k, (a, b) in w.items()}, "errors": {}}
    for name, fn in (("ga4", fetch_ga4), ("gsc", fetch_gsc)):
        try:
            data[name] = fn(w)
        except (Exception, SystemExit) as e:  # noqa: BLE001 - one missing source must not stop the others
            data["errors"][name] = f"{type(e).__name__}: {str(e)[:200]}"
    if adsense_daily:
        data["adsense"] = {"daily": ads_load(adsense_daily), "totals": {},
                           "formats": ads_load(adsense_formats) if adsense_formats else [], "source": "MCP JSON"}
    else:
        try:
            data["adsense"] = fetch_adsense(w)
        except (Exception, SystemExit) as e:  # noqa: BLE001
            data["errors"]["adsense"] = f"{type(e).__name__}: {str(e)[:200]}"
    return data


# ---------- report ----------

def render_base(data, ga, gsc, summary, alerts, notes, prev, exceptional=None, portfolio=None):
    """Plan v4 section 1-2 lines: ordinary-day base, GA4/GSC ratio and the clicks each milestone needs,
    sessions by landing family, top-3 portfolio. Missing inputs (older raw JSON) are reported, not estimated."""
    L = ["## 1b. Base ordinària, distància a la fita i cartera top 3", ""]
    exceptional = load_exceptional() if exceptional is None else exceptional
    if not exceptional:
        notes.append("No s'ha trobat config/dies-excepcionals.txt: la mediana ordinària és la de tots els dies.")
    o = ordinary(ga["total_daily"], exceptional) if ga else None
    if o:
        summary.update(ord_median=o["ordinary_median"], ord_days=o["ordinary_days"], mean_28=o["mean"],
                       median_28=o["median"], days_ge1500=o["ge1500"], days_ge10000=o["ge10000"])
        L.append(f"- **Sessions GA4 totals {o['first']} → {o['last']}** ({o['days']} dies): mitjana {n0(o['mean'])}, "
                 f"mediana {n0(o['median'])}; **mediana dels dies ordinaris {n0(o['ordinary_median'] or 0)}** "
                 f"({o['ordinary_days']} dies; Δ vs tauler anterior {delta(o['ordinary_median'] or 0, prev.get('ord_median'))}). "
                 f"Dies exclosos (llista fixada per endavant): {', '.join(x[5:] for x in o['excluded']) or 'cap'}.")
        L.append(f"- Dies amb ≥1.500 sessions: **{o['ge1500']}** de {o['days']}; amb ≥10.000: **{o['ge10000']}** "
                 f"(per dir «cada dia», 28 de 28).")
    elif ga:
        notes.append("Menys de 14 dies de sessions GA4: no hi ha base ordinària.")
    r = None
    if ga and gsc and ga.get("google_daily") and gsc.get("daily_28"):
        r, g, c, n = ratio_days(ga["google_daily"], gsc["daily_28"])
        if r:
            summary.update(ratio_28=r)
            gdays = sorted(x[0] for x in gsc["daily_28"])
            L.append(f"- **Ràtio GA4 google/organic ÷ clics web GSC** ({gdays[0]} → {gdays[-1]}, {n} dies consolidats): "
                     f"{n0(g)} ÷ {n0(c)} = **{d2(r)}**. Mitjana de clics GSC: {n0(c / n)}/dia. "
                     "La ràtio no mesura el consentiment.")
    else:
        L.append("- Ràtio de 28 dies: ND (falten les sèries diàries de GA4 google/organic o de GSC).")
    if o:
        L += ["", "| Fita (sessions GA4/dia) | Falten sobre la mediana ordinària | ×  | Clics GSC/dia necessaris |",
              "| --- | --- | --- | --- |"]
        for goal in MILESTONES:
            base = o["ordinary_median"] or 0
            need = clicks_needed(goal, r)
            L.append(f"| {n0(goal)} | {n0(max(0, goal - base))} | {d2(goal / base) if base else '—'} | "
                     f"{n0(need) if need else 'ND'} |")
        L += ["", f"Clics necessaris = fita × {d2(GOOGLE_SHARE)} ÷ ràtio (el {pc(1 - GOOGLE_SHARE, 0)} d'altres canals).", ""]
    # landing families (all channels, GA4 week)
    if ga and ga.get("landing_ga_week"):
        lw, lp = ga_families(ga["landing_ga_week"]), ga_families(ga.get("landing_ga_prev") or [])
        tot = sum(lw.values()) or 1
        summary["landing_families"] = dict(sorted(lw.items(), key=lambda kv: -kv[1])[:TOP_LANDING])
        L += [f"Sessions GA4 per família de la pàgina d'entrada (tots els canals, {data['windows']['ga_week'][0]} → "
              f"{data['windows']['ga_week'][1]}):", "", "| Família | Sessions | % | Setmana anterior | Δ |",
              "| --- | --- | --- | --- | --- |"]
        top = sorted(lw.items(), key=lambda kv: -kv[1])
        for k, v in top[:TOP_LANDING]:
            L.append(f"| {k} | {n0(v)} | {pc(v / tot)} | {n0(lp.get(k, 0))} | {delta(v, lp.get(k, 0))} |")
        rest = top[TOP_LANDING:]
        if rest:
            L.append(f"| altres {len(rest)} | {n0(sum(v for _, v in rest))} | {pc(sum(v for _, v in rest) / tot)} | | |")
        L += ["", "Una sessió pot comptar sota dues pàgines d'entrada; «(sense pàgina)» es deixa visible.", ""]
    # portfolio
    portfolio = load_portfolio() if portfolio is None else portfolio
    if not portfolio:
        L += ["Cartera top 3: no s'ha trobat config/top3-portfolio.json.", ""]
    elif not (gsc and "portfolio_rows" in gsc):
        L += ["Cartera top 3: ND (falten les files consulta × pàgina d'Espanya d'aquesta setmana).", ""]
    else:
        pos = portfolio_positions(portfolio, gsc["portfolio_rows"])
        seen = [x for x in pos if x[3] is not None]
        top3 = [x for x in seen if x[3] <= TOP3]
        summary.update(portfolio_n=len(pos), portfolio_seen=len(seen), portfolio_top3=len(top3))
        by_role = defaultdict(lambda: [0, 0])
        for it, _, _, p in seen:
            by_role[it.get("role") or "cartera"][0] += 1
            by_role[it.get("role") or "cartera"][1] += p <= TOP3
        L.append(f"**Cartera top 3** (congelada el {portfolio.get('frozen')}; {data['windows']['gsc_week'][0]} → "
                 f"{data['windows']['gsc_week'][1]}, Espanya): **{len(top3)} de {len(pos)}** consultes a posició ≤3 "
                 f"(fita: 6). Amb dades: {len(seen)}; sense observació: {len(pos) - len(seen)}. "
                 + "; ".join(f"{k}: {v[1]} de {v[0]} amb dades" for k, v in sorted(by_role.items())) + ".")
        moved = [x for x in seen if x[3] <= TOP3]
        if moved:
            L.append("A ≤3: " + ", ".join(f"«{it['query']}» ({d2(p)})" for it, _, _, p in moved) + ".")
        L.append("")
    return L


def render(data, prev=None, exceptional=None, portfolio=None):
    """Markdown report + summary dict. prev = last week's summary JSON (or None)."""
    W = data["windows"]
    alerts, checks, notes, summary = [], [], [], {"date": data["date"]}
    prev = prev or {}
    L = []

    # 1. GA4
    L += ["## 1. Trànsit (GA4)", ""]
    ga = data.get("ga4")
    if not ga:
        L += [f"Sense dades de GA4 ({data['errors'].get('ga4', 'error desconegut')}). No s'estima res.", ""]
    else:
        b = base_from_days(ga["organic_daily"])
        bt = base_from_days(ga["total_daily"])
        if b:
            summary["base"], summary["fast"] = b["baseline"], b["fast"]
            pb = prev.get("base")
            L.append(f"- **Trànsit base (objectiu {n0(OBJECTIVE)}):** {n0(b['baseline'])} sessions orgàniques/dia "
                     f"({pc(b['baseline'] / OBJECTIVE)} de l'objectiu; Δ vs tauler anterior {delta(b['baseline'], pb)}). "
                     f"Finestra {b['first']} → {b['last']}, {b['peak_days']} dies de pic exclosos de {b['days']}: "
                     f"{', '.join(x[5:] for x in b['peaks']) or 'cap'}.")
            L.append(f"- **Senyal ràpid** (mediana dels últims {len(b['fast_days'])} dies sense pic): "
                     f"{n0(b['fast'])} sessions orgàniques/dia (Δ {delta(b['fast'], prev.get('fast'))}).")
            if pb and b["baseline"] < 0.8 * pb:
                alerts.append(f"El trànsit base cau més d'un 20% en una setmana ({n0(pb)} → {n0(b['baseline'])}): "
                              "abans de tocar contingut, mirar accions manuals, seguretat, actualitzacions de Google "
                              "i desplegaments (skill d'auditoria).")
        else:
            notes.append("Menys de 14 dies de sessions orgàniques: no hi ha trànsit base fiable.")
        if bt:
            summary["base_all"] = bt["baseline"]
            L.append(f"- Mateix mètode amb **totes les sessions**: {n0(bt['baseline'])}/dia (context; "
                     "l'objectiu es mesura amb les orgàniques).")
        wk, pv = ga["ga_week"], ga["ga_prev"]
        s_rows = sum(r[2] for r in wk["sources"])
        v_rows = sum(r[3] for r in wk["sources"])
        sess, views = wk["total"]
        psess = pv["total"][0]
        summary.update(sessions=sess, views=views)
        L.append(f"- **Setmana {W['ga_week'][0]} → {W['ga_week'][1]}:** {n0(sess)} sessions "
                 f"(Δ {delta(sess, psess)} vs setmana anterior), {n0(views)} pàgines vistes, "
                 f"**{d2(views / sess if sess else 0)} pàgines per sessió** "
                 f"(anterior {d2(pv['total'][1] / psess if psess else 0)}).")
        L.append("")
        checks.append(check("GA4 sessions de la setmana: total sense dimensions = suma de files font/mitjà",
                            sess, s_rows, TOL_SESSIONS))
        checks.append(check("GA4 pàgines vistes: total = suma de files font/mitjà", views, v_rows, TOL_SESSIONS))
        g, gp = group_sessions(wk["sources"]), group_sessions(pv["sources"])
        checks.append(check("GA4 sessions: suma dels grups = suma de files", sum(g.values()), s_rows))
        gsum = sum(g.values()) or 1
        summary["groups"] = g
        wa = sum(int(r[2]) for r in wk["sources"] if is_whatsapp(r[0], r[1]))
        L += ["| Grup de fonts | Sessions | % | Setmana anterior | Δ |", "| --- | --- | --- | --- | --- |"]
        for k, label in GROUPS:
            L.append(f"| {label} | {n0(g[k])} | {pc(g[k] / gsum)} | {n0(gp[k])} | {delta(g[k], gp[k])} |")
        L.append(f"| **Total** | **{n0(sum(g.values()))}** | 100% | {n0(sum(gp.values()))} | "
                 f"{delta(sum(g.values()), sum(gp.values()))} |")
        no_google = sum(g.values()) - g["google"]
        L += ["", f"No Google: {pc(no_google / gsum)} (objectiu 13.3: ≥15%). Canals propis (directe + compartir i "
              f"WhatsApp): {pc((g['direct'] + g['share']) / gsum)}. D'aquests, WhatsApp: {n0(wa)} sessions.", ""]

    L += render_base(data, ga, data.get("gsc"), summary, alerts, notes, prev, exceptional, portfolio)

    # 2. GSC by family
    L += [f"## 2. Search Console per família ({W['gsc_week'][0]} → {W['gsc_week'][1]}, dades finals)", ""]
    gsc = data.get("gsc")
    fam = {}
    if not gsc:
        L += [f"Sense dades de Search Console ({data['errors'].get('gsc', 'error desconegut')}).", ""]
    else:
        cur, prv = gsc["gsc_week"], gsc["gsc_prev"]
        tc, ti, tp = cur["total"]
        fam, fprev = gsc_families(cur["pages"]), gsc_families(prv["pages"])
        pc_clicks = sum(p[1] for p in cur["pages"])
        pc_impr = sum(p[2] for p in cur["pages"])
        checks.append(check("GSC clics: suma de famílies = suma de files per pàgina",
                            sum(f["clicks"] for f in fam.values()), pc_clicks))
        checks.append(check("GSC impressions: suma de famílies = suma de files per pàgina",
                            sum(f["impressions"] for f in fam.values()), pc_impr))
        cov = pc_clicks / tc if tc else 0
        if tc and cov < COVERAGE_WARN:
            alerts.append(f"Search Console: les files per pàgina només cobreixen el {pc(cov)} dels clics totals.")
        summary.update(gsc_clicks=tc, gsc_impressions=ti)
        L.append(f"Total web: {n0(tc)} clics (Δ {delta(tc, prv['total'][0])}), {n0(ti)} impressions "
                 f"(Δ {delta(ti, prv['total'][1])}), CTR {pc(tc / ti if ti else 0, 2)}, posició {d2(tp)}. "
                 f"Les files per pàgina cobreixen el {pc(cov)} dels clics.")
        L += ["", "| Família | Pàgines | Clics | Δ clics | Impressions | CTR | Posició |",
              "| --- | --- | --- | --- | --- | --- | --- |"]
        top = sorted(fam.items(), key=lambda kv: (-kv[1]["clicks"], -kv[1]["impressions"]))
        for k, f in top[:TOP_FAMILIES]:
            pcl = fprev.get(k, {}).get("clicks", 0)
            L.append(f"| {k} | {f['pages']} | {n0(f['clicks'])} | {delta(f['clicks'], pcl)} | {n0(f['impressions'])} | "
                     f"{pc(f['clicks'] / f['impressions'] if f['impressions'] else 0, 2)} | "
                     f"{d2(f['pos_w'] / f['impressions'] if f['impressions'] else 0)} |")
        rest = top[TOP_FAMILIES:]
        if rest:
            rc, ri = sum(f["clicks"] for _, f in rest), sum(f["impressions"] for _, f in rest)
            L.append(f"| altres {len(rest)} famílies | {sum(f['pages'] for _, f in rest)} | {n0(rc)} | — | {n0(ri)} | "
                     f"{pc(rc / ri if ri else 0, 2)} | — |")
        L += ["", "Per pàgina, Search Console compta una impressió per URL; el total de la web, una per resultat. "
              "Per això la suma d'impressions de les famílies supera el total.", ""]

    # 3. GA4 vs GSC
    L += ["## 3. GA4 contra Search Console (mateixos dies)", ""]
    if ga and gsc:
        gw, gpw = ga["google_gsc_week"], ga["google_gsc_prev"]
        tc, tcp = gsc["gsc_week"]["total"][0], gsc["gsc_prev"]["total"][0]
        r, bad = ratio(gw, tc)
        rp, _ = ratio(gpw, tcp)
        summary["ratio"] = r
        L += [f"Sessions google/organic a GA4 ÷ clics web a Search Console. Esperable per sota d'1 (consentiment de "
              f"galetes, bloquejadors); fora de 1 ± {pc(GAP, 0)} es marca ⚠.", "",
              "| Àmbit | Clics GSC | Sessions GA4 | Ràtio | Setmana anterior |", "| --- | --- | --- | --- | --- |",
              f"| **Tota la web** | {n0(tc)} | {n0(gw)} | {d2(r) if r is not None else '—'}{' ⚠' if bad else ''} | "
              f"{d2(rp) if rp is not None else '—'} |"]
        if bad:
            alerts.append(f"GA4 vs Search Console: ràtio {d2(r)} (GA4 {n0(gw)} sessions google/organic, GSC {n0(tc)} "
                          f"clics): diferència de més del {pc(GAP, 0)}. Mirar el consentiment, l'etiqueta de GA4 i Discover.")
        gfam = ga_families(ga["google_landing"])
        checks.append(check("GA4 google/organic: suma per pàgina de destinació = total filtrat",
                            sum(gfam.values()), gw, TOL_LANDING))
        flagged = []
        for k, f in sorted(fam.items(), key=lambda kv: -kv[1]["clicks"]):
            if f["clicks"] < FAMILY_MIN_CLICKS:
                continue
            rf, badf = ratio(gfam.get(k, 0), f["clicks"])
            L.append(f"| {k} | {n0(f['clicks'])} | {n0(gfam.get(k, 0))} | {d2(rf)}{' ⚠' if badf else ''} | |")
            if badf:
                flagged.append(f"{k} ({d2(rf)})")
        if flagged:
            alerts.append("Famílies amb GA4/GSC fora de ±25%: " + ", ".join(flagged) + ".")
        L += ["", f"Només famílies amb ≥{FAMILY_MIN_CLICKS} clics. GSC compta només la cerca web (no Discover "
              "ni Google News); GA4 compta sessions per pàgina de destinació.", ""]
    else:
        L += ["No es pot comparar: falta GA4 o Search Console.", ""]

    # 4. AdSense
    L += [f"## 4. AdSense ({W['ads_week'][0]} → {W['ads_week'][1]})", ""]
    ads = data.get("adsense")
    if not ads or not ads.get("daily"):
        L += [f"Sense dades d'AdSense ({data['errors'].get('adsense', 'cap fila')}). No s'estima l'RPM.", ""]
    else:
        days = ads_daily(ads["daily"])
        earn, pviews = sum(x["earnings"] for x in days), sum(x["pv"] for x in days)
        clicks, impr = sum(x["clicks"] for x in days), sum(x["impressions"] for x in days)
        rpm = earn / pviews * 1000 if pviews else 0
        tot = ads.get("totals") or {}
        if tot:
            checks.append(check("AdSense ingressos: suma de dies = total de l'API", earn, num(tot.get("ESTIMATED_EARNINGS")),
                                abs_tol=0.005 * len(days) + 0.005))
            checks.append(check("AdSense pàgines vistes: suma de dies = total de l'API", pviews, num(tot.get("PAGE_VIEWS"))))
            checks.append(check("AdSense RPM de pàgina: calculat = RPM de l'API", rpm, num(tot.get("PAGE_VIEWS_RPM")), 0.01))
        fm = formats_total(ads.get("formats", []))
        if fm:
            checks.append(check("AdSense ingressos: suma de formats = suma de dies",
                                sum(f["earnings"] for f in fm.values()), earn,
                                abs_tol=0.005 * (len(ads["formats"]) + len(days))))
            checks.append(check("AdSense clics: suma de formats = suma de dies", sum(f["clicks"] for f in fm.values()), clicks))
        prev_days = ads_daily(ads.get("prev_daily") or [])
        pearn, ppv = sum(x["earnings"] for x in prev_days), sum(x["pv"] for x in prev_days)
        prpm = pearn / ppv * 1000 if ppv else 0
        summary.update(earnings=earn, page_rpm=rpm)
        L.append(f"Font: {ads.get('source', '?')}. **Ingressos estimats {d2(earn)} €** (Δ {delta(earn, pearn)}), "
                 f"{n0(pviews)} pàgines vistes, **RPM de pàgina {d2(rpm)} €** (anterior {d2(prpm) if ppv else '—'} €), "
                 f"{n0(impr)} impressions, {n0(clicks)} clics, CTR de pàgina {pc(clicks / pviews if pviews else 0, 2)}.")
        if len(days) < 7:
            notes.append(f"AdSense: només {len(days)} dies a la finestra (dades des del {ADSENSE_START}).")
        L += ["", "| Format | Impressions | Clics | CTR | Ingressos (€) | RPM d'impressions (€) |",
              "| --- | --- | --- | --- | --- | --- |"]
        for k, f in sorted(fm.items(), key=lambda kv: -kv[1]["earnings"]):
            L.append(f"| {k} | {n0(f['impressions'])} | {n0(f['clicks'])} | "
                     f"{pc(f['clicks'] / f['impressions'] if f['impressions'] else 0, 2)} | {d2(f['earnings'])} | "
                     f"{d2(f['earnings'] / f['impressions'] * 1000) if f['impressions'] else '—'} |")
        if not fm:
            L.append("| (sense dades per format) | | | | | |")
        L.append("")
        for date, name, c, n in format_alerts(ads.get("formats", [])):
            alerts.append(f"AdSense {name} el {date}: CTR {pc(c, 2)} amb {n0(n)} impressions (límit "
                          f"{pc(FORMAT_LIMITS[name], 0)}). Cap prova amb aquest format fins que baixi (regla 10.3).")
        al = ctr_alert(days)
        if al:
            alerts.append(f"Possible trànsit invàlid: el CTR de pàgina puja cada dia del {al[0]} al {al[1]} "
                          f"({pc(al[2], 2)} → {pc(al[3], 2)}) sense que pugin les pàgines vistes ({n0(al[4])} → {n0(al[5])}). "
                          "Revisar el centre de polítiques d'AdSense i les fonts i països de GA4. No és una prova.")
        if ga and W["ads_week"] == W["ga_week"]:
            gviews = ga["ga_week"]["total"][1]
            if gviews and abs(pviews / gviews - 1) > ADS_GA4_GAP:
                alerts.append(f"Pàgines vistes d'AdSense ({n0(pviews)}) i de GA4 ({n0(gviews)}) difereixen més d'un "
                              f"{pc(ADS_GA4_GAP, 0)}: mirar la cobertura de peticions d'anuncis.")
            L += [f"Pàgines vistes AdSense ÷ GA4: {d2(pviews / gviews) if gviews else '—'}.", ""]

    # 5. Checks
    for c in checks:
        if not c["ok"]:
            alerts.append(f"Comprovació que no quadra: {c['label']} ({nn(c['a'])} vs {nn(c['b'])}).")
    L += ["## 5. Comprovacions (cada total calculat de dues maneres)", ""]
    L += [f"- {'✓' if c['ok'] else '✗'} {c['label']}: {nn(c['a'])} / {nn(c['b'])}" for c in checks]
    L.append("")

    head = [f"# Tauler setmanal {data['date']}", "",
            "Pla 0.11. Generat per `scripts/weekly_dashboard.py`. Les xifres surten de les API; no hi ha res estimat.", ""]
    head += ["## Alertes", ""] + ([f"- ⚠ {a}" for a in alerts] or ["- Cap."]) + [""]
    errs = [f"{k}: {v}" for k, v in data.get("errors", {}).items()]
    if notes or errs:
        head += ["## Avisos", ""] + [f"- {x}" for x in notes + [f"Error de {e}" for e in errs]] + [""]
    summary["alerts"] = len(alerts)
    summary["checks_failed"] = sum(not c["ok"] for c in checks)
    return "\n".join(head + L), summary


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--date", help="AAAA-MM-DD (per defecte, avui)")
    ap.add_argument("--from-json", help="torna a pintar a partir de les dades en cru desades")
    ap.add_argument("--adsense-daily", help="JSON de l'MCP adsense (dimensió DATE) en lloc de l'API")
    ap.add_argument("--adsense-formats", help="JSON de l'MCP adsense (DATE + AD_FORMAT_NAME)")
    ap.add_argument("--out-dir", default=os.path.join(ROOT, "informes", "tauler"))
    a = ap.parse_args()
    if a.from_json:
        with open(a.from_json, encoding="utf-8") as f:
            data = json.load(f)
    else:
        today = dt.date.fromisoformat(a.date) if a.date else dt.date.today()
        data = fetch(today, a.adsense_daily, a.adsense_formats)
        raw_dir = os.path.join(ROOT, "informes", "dades")
        os.makedirs(raw_dir, exist_ok=True)
        with open(os.path.join(raw_dir, f"{data['date']}-tauler-dades.json"), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)
    os.makedirs(a.out_dir, exist_ok=True)
    prev_date = str(dt.date.fromisoformat(data["date"]) - dt.timedelta(days=7))
    prev = None
    try:
        with open(os.path.join(a.out_dir, f"{prev_date}.json"), encoding="utf-8") as f:
            prev = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        pass
    md, summary = render(data, prev)
    with open(os.path.join(a.out_dir, f"{data['date']}.md"), "w", encoding="utf-8") as f:
        f.write(md + "\n")
    with open(os.path.join(a.out_dir, f"{data['date']}.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=1)
    print(f"{a.out_dir}/{data['date']}.md: {summary['alerts']} alertes, {summary['checks_failed']} comprovacions fallides, "
          f"errors: {', '.join(data.get('errors', {})) or 'cap'}")
    return 1 if data.get("errors") and len(data["errors"]) == 3 else 0


if __name__ == "__main__":
    sys.exit(main())
