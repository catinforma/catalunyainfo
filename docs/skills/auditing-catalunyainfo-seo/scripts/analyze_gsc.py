#!/usr/bin/env python3
"""Weekly SEO audit for catalunyainfo.com from Search Console + GA4 exports (v2).

Only Python's standard library, so it runs on the server with no installs.

Usage (paths as written by scripts/export_audit_data.py; D = export date):
  python3 analyze_gsc.py --current D-gsc-actual.csv --previous D-gsc-anterior.csv \
      [--pages-current D-gsc-pagines-actual.csv --pages-previous D-gsc-pagines-anterior.csv] \
      [--totals D-gsc-totals.csv] [--ga4 D-ga4-organic.csv] [--hubs config/hubs.txt] \
      [--events config/esdeveniments.txt] [--experiments docs/SEO_EXPERIMENTS.md] \
      [--hreflang pairs.txt] [--as-of YYYY-MM-DD] [--out informe.md] [--json out.json]

Inputs (header row required, extra columns ignored):
  gsc query+page : query,page,clicks,impressions,position   (28 days)
  gsc pages      : page,clicks,impressions,position          (28 days, dimension page only)
  totals         : period,clicks_total[,...]                 (period = actual | anterior)
  ga4            : date,sessions                              (organic sessions per day)
  hubs.txt       : one URL prefix per line; lines starting with # are ignored
  esdeveniments  : YYYY-MM-DD|term  (a query/URL containing term is "caducat" after that day)
  hreflang       : one group of alternate URLs/paths per line (spaces or commas)

What uses what:
  query+page rows  -> CTR by position band (query level), striking distance, cannibalisation
  page rows (if given; else query+page summed by page) -> hub share, low CTR by page, decay
  Query+page rows miss anonymised queries (often >80% of clicks on this site); page rows
  cover ~100%, so always pass them. The report header prints the coverage of each file.

Cleaning done here: #fragments are stripped from URLs and rows merged (clicks and impressions
summed, position impression-weighted); apex host is rewritten to www.
"""
import argparse
import csv
import datetime as dt
import json
import os
import re
import statistics
import sys
import unicodedata
from collections import defaultdict

HOST = "https://www.catalunyainfo.com"
# Below ~100 impressions in 28 days a CTR estimate is mostly noise.
MIN_IMPRESSIONS = 100
# A page is "low CTR" when it earns < 70% of the site's own CTR at the same position band.
LOW_CTR_RATIO = 0.70
# Decay: a page that lost > 30% of clicks, and had >= 20 clicks before.
DECAY_DROP = 0.30
DECAY_MIN_PREV_CLICKS = 20
# Previous period with < 25% of the current clicks: the site was too young, decay is not reliable.
PREV_RELIABLE_RATIO = 0.25
# Coverage below this share of Search Console's total clicks = partial analysis.
COVERAGE_WARN = 0.80
# Cannibalisation: a second URL counts if it gets >= 10% of the query's impressions,
# and the leading URL takes < 80% of the clicks.
CANNIBAL_MIN_SHARE = 0.10
CANNIBAL_LEADER_MAX = 0.80
# A traffic day is a "peak" when it is more than twice the 28-day median (plan definition).
PEAK_FACTOR = 2.0
FAST_DAYS = 7
TOP_N = 15
TOP_EXPIRED = 10
LOCALES = ("ca", "es", "en")

BANDS = [(1, 3, "1-3"), (4, 6, "4-6"), (7, 10, "7-10"), (11, 20, "11-20"), (21, 1000, "21+")]

MONTH_WORDS = {
    1: "gener enero january", 2: "febrer febrero february", 3: "marc marzo march",
    4: "abril april", 5: "maig mayo may", 6: "juny junio june", 7: "juliol julio july",
    8: "agost agosto august", 9: "setembre septiembre setiembre september",
    10: "octubre october", 11: "novembre noviembre november", 12: "desembre diciembre december",
}
MONTH_OF = {w: m for m, ws in MONTH_WORDS.items() for w in ws.split()}
DATE_RE = re.compile(r"\b(\d{1,2})\s+(?:de\s+|d\s*)?(" + "|".join(sorted(MONTH_OF, key=len, reverse=True))
                     + r")\b(?:\s+(?:de\s+|del\s+)?(\d{4}))?")
YEAR_RE = re.compile(r"\b(20\d\d)\b")
NDAY_RE = re.compile(r"\b(\d{1,2})n\b")  # "11N", "29N": day of November, as the site writes them


# ---------- helpers ----------

def band_of(pos):
    for lo, hi, name in BANDS:
        if pos < hi + 1:
            return name
    return "21+"


def num(row, key, cast=float):
    try:
        return cast(str(row.get(key, "0") or "0").replace(",", "."))
    except ValueError:
        return cast(0)


def clean_url(url):
    url = url.strip().split("#", 1)[0]
    if url.startswith("https://catalunyainfo.com") or url.startswith("http://catalunyainfo.com"):
        url = HOST + url.split("catalunyainfo.com", 1)[1]
    return url


def fold(text):
    """lowercase, no accents, hyphens and slashes as spaces (so URL slugs read like queries)."""
    t = unicodedata.normalize("NFKD", text.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[-_/.]+", " ", t.replace("’", " ").replace("'", " "))


def locale_of(url):
    path = re.sub(r"^https?://[^/]+", "", url)
    seg = path.strip("/").split("/", 1)[0]
    return seg if seg in LOCALES else ""


def path_of(url):
    return re.sub(r"^https?://[^/]+", "", url) or "/"


def pct(x):
    return f"{x * 100:.1f}%"


# ---------- loading ----------

def _read(path, needed):
    try:
        with open(path, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            missing = set(needed) - set(reader.fieldnames or [])
            if missing:
                sys.exit(f"{path}: missing columns {sorted(missing)}. Found: {reader.fieldnames}")
            return list(reader)
    except FileNotFoundError:
        sys.exit(f"File not found: {path}. Export it first: scripts/export_audit_data.py (SKILL.md step 1).")


def _merge(raw, keyf):
    agg = {}
    for r in raw:
        k = keyf(r)
        a = agg.setdefault(k, [0.0, 0.0, 0.0])
        c, i, p = num(r, "clicks"), num(r, "impressions"), num(r, "position")
        a[0] += c
        a[1] += i
        a[2] += p * i
    return agg


def load_gsc(path):
    """query+page rows, #fragments merged."""
    raw = _read(path, ("query", "page", "clicks", "impressions", "position"))
    agg = _merge(raw, lambda r: (r["query"].strip(), clean_url(r["page"])))
    rows = [{"query": q, "page": p, "clicks": c, "impressions": i, "position": (pi / i if i else 0.0)}
            for (q, p), (c, i, pi) in agg.items()]
    if not rows:
        sys.exit(f"{path} has no data rows.")
    return rows, len(raw) - len(rows)


def load_pages(path):
    """page rows, #fragments merged -> {url: {clicks, impressions, position, ctr}}."""
    raw = _read(path, ("page", "clicks", "impressions", "position"))
    agg = _merge(raw, lambda r: clean_url(r["page"]))
    if not agg:
        sys.exit(f"{path} has no data rows.")
    return {u: _page(c, i, pi) for u, (c, i, pi) in agg.items()}, len(raw) - len(agg)


def _page(c, i, pi):
    return {"clicks": c, "impressions": i, "position": pi / i if i else 0.0, "ctr": c / i if i else 0.0}


def per_page(rows):
    agg = defaultdict(lambda: [0.0, 0.0, 0.0])
    for r in rows:
        a = agg[r["page"]]
        a[0] += r["clicks"]
        a[1] += r["impressions"]
        a[2] += r["position"] * r["impressions"]
    return {u: _page(c, i, pi) for u, (c, i, pi) in agg.items()}


def load_totals(path):
    if not path:
        return {}
    try:
        with open(path, newline="", encoding="utf-8") as f:
            return {r["period"]: num(r, "clicks_total") for r in csv.DictReader(f)}
    except (FileNotFoundError, KeyError):
        print(f"Warning: {path} missing or without period,clicks_total; no coverage check.", file=sys.stderr)
        return {}


def load_events(path):
    if not path:
        return []
    out = []
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "|" not in line:
                    continue
                d, term = line.split("|", 1)
                try:
                    out.append((dt.date.fromisoformat(d.strip()), fold(term).strip()))
                except ValueError:
                    print(f"Warning: bad line in {path}: {line}", file=sys.stderr)
    except FileNotFoundError:
        print(f"Warning: {path} not found; only dates in the text mark rows as caducat.", file=sys.stderr)
    return out


def load_hreflang(path):
    if not path:
        return None
    groups = {}
    try:
        with open(path, encoding="utf-8") as f:
            for n, line in enumerate(f):
                if line.strip() and not line.startswith("#"):
                    for u in re.split(r"[\s,]+", line.strip()):
                        if u:
                            groups[path_of(clean_url(u))] = n
    except FileNotFoundError:
        print(f"Warning: {path} not found; using the /ca/ /es/ /en/ heuristic.", file=sys.stderr)
        return None
    return groups


# ---------- "caducat": the query or URL is about a day that has passed ----------

def expired(text, as_of, events=()):
    """Return the reason (str) if text names a past date or an expired event, else None."""
    t = fold(text)
    # A year written elsewhere ("festivos 2027 1 de marzo", /festivos/2027/dia/1-marzo/) applies to the date.
    years = YEAR_RE.findall(t)
    loose_year = int(years[0]) if len(set(years)) == 1 else None
    for m in DATE_RE.finditer(t):
        day, month, year = int(m.group(1)), MONTH_OF[m.group(2)], m.group(3)
        d = _date(day, month, int(year) if year else loose_year, as_of)
        if d and d < as_of:
            return f"data passada ({d})"
    for m in NDAY_RE.finditer(t):
        d = _date(int(m.group(1)), 11, loose_year, as_of)
        if d and d < as_of:
            return f"data passada ({d})"
    padded = f" {t} "
    for end, term in events:
        if as_of > end and f" {term} " in padded:
            return f"esdeveniment acabat ({term}, {end})"
    return None


def _date(day, month, year, as_of):
    try:
        if year:
            return dt.date(year, month, day)
        d = dt.date(as_of.year, month, day)
        # No year written: a date far ahead most likely means last year's event.
        return d.replace(year=as_of.year - 1) if d > as_of + dt.timedelta(days=60) else d
    except ValueError:
        return None


# ---------- analyses ----------

def band_ctr(items):
    agg = defaultdict(lambda: [0.0, 0.0])
    for r in items:
        b = band_of(r["position"])
        agg[b][0] += r["clicks"]
        agg[b][1] += r["impressions"]
    return {b: (c / i if i else 0.0) for b, (c, i) in agg.items()}


def striking_distance(rows, ctr_by_band, as_of, events):
    target = ctr_by_band.get("1-3", 0.0)
    live, old = [], []
    for r in rows:
        if 4 <= r["position"] <= 20 and r["impressions"] >= MIN_IMPRESSIONS:
            ctr = r["clicks"] / r["impressions"]
            gain = r["impressions"] * max(target - ctr, 0)
            why = expired(r["query"], as_of, events) or expired(path_of(r["page"]), as_of, events)
            item = {**r, "position": round(r["position"], 2), "ctr": ctr,
                    "potential_extra_clicks_28d": round(gain, 1), "caducat": why}
            (old if why else live).append(item)
    key = lambda x: -x["potential_extra_clicks_28d"]  # noqa: E731
    return sorted(live, key=key)[:TOP_N], sorted(old, key=key)[:TOP_EXPIRED]


def low_ctr(pages, ctr_by_band, as_of, events, window=None):
    live, old = [], []
    for url, p in pages.items():
        if p["impressions"] < MIN_IMPRESSIONS:
            continue
        ref = ctr_by_band.get(band_of(p["position"]), 0.0)
        if ref and p["ctr"] < LOW_CTR_RATIO * ref:
            why = expired(path_of(url), as_of, events)
            item = {"page": url, "position": round(p["position"], 1), "impressions": p["impressions"],
                    "ctr": p["ctr"], "band_ctr": ref,
                    "lost_clicks_28d": round(p["impressions"] * (ref - p["ctr"]), 1), "caducat": why}
            (old if why else live).append(item)
    key = lambda x: -x["lost_clicks_28d"]  # noqa: E731
    live = sorted(live, key=key)[:TOP_N]
    if window:
        for item in live:
            item["finestra_28d"] = window(item["page"])
    return live, sorted(old, key=key)[:TOP_EXPIRED]


def same_family(a, b, hreflang):
    """True when a and b are language versions of one page (hreflang alternates), not rivals."""
    if hreflang is not None:
        ga, gb = hreflang.get(path_of(a)), hreflang.get(path_of(b))
        return ga is not None and ga == gb
    la, lb = locale_of(a), locale_of(b)
    return bool(la and lb and la != lb)


def cannibalisation(rows, as_of, events, hreflang=None):
    by_q = defaultdict(list)
    for r in rows:
        by_q[r["query"]].append(r)
    out, locale_pairs = [], 0
    for q, rs in by_q.items():
        impr = sum(r["impressions"] for r in rs)
        if impr < MIN_IMPRESSIONS:
            continue
        rivals = [r for r in rs if r["impressions"] >= CANNIBAL_MIN_SHARE * impr]
        if len(rivals) < 2:
            continue
        # Group rivals that may compete (same language). Different-language versions never compete.
        groups = []
        for r in sorted(rivals, key=lambda x: -x["impressions"]):
            for g in groups:
                if not any(same_family(r["page"], o["page"], hreflang) for o in g):
                    g.append(r)
                    break
            else:
                groups.append([r])
        real = [g for g in groups if len(g) >= 2]
        if not real:
            locale_pairs += 1
            continue
        g = max(real, key=lambda g: sum(r["impressions"] for r in g))
        clicks = sum(r["clicks"] for r in g)
        leader_share = max(r["clicks"] for r in g) / clicks if clicks else 0.0
        if leader_share < CANNIBAL_LEADER_MAX:
            out.append({"query": q, "impressions": impr, "clicks": clicks,
                        "pages": sorted(r["page"] for r in g),
                        "caducat": expired(q, as_of, events) or _all_expired(g, as_of, events)})
    return sorted(out, key=lambda x: -x["impressions"])[:TOP_N], locale_pairs


def _all_expired(group, as_of, events):
    reasons = [expired(path_of(r["page"]), as_of, events) for r in group]
    return f"totes les URLs datades ({reasons[0]})" if all(reasons) else None


def decay(cur_pages, prev_pages, as_of, events):
    out = []
    for url, prev in prev_pages.items():
        if prev["clicks"] < DECAY_MIN_PREV_CLICKS:
            continue
        now = cur_pages.get(url, {"clicks": 0.0})["clicks"]
        drop = (prev["clicks"] - now) / prev["clicks"]
        if drop > DECAY_DROP:
            out.append({"page": url, "clicks_prev": prev["clicks"], "clicks_now": now, "drop": drop,
                        "caducat": expired(path_of(url), as_of, events)})
    return sorted(out, key=lambda x: -(x["clicks_prev"] - x["clicks_now"]))[:TOP_N]


def load_hubs(hubs_path):
    if not hubs_path:
        return None
    try:
        with open(hubs_path, encoding="utf-8") as f:
            return [clean_url(l.strip()) for l in f if l.strip() and not l.lstrip().startswith("#")]
    except FileNotFoundError:
        print(f"Warning: {hubs_path} not found, skipping hub share.", file=sys.stderr)
        return None


def hub_share(pages, prefixes):
    if prefixes is None:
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
    last = days[-28:]
    if len(last) < 14:
        print("Warning: fewer than 14 days of GA4 data; baseline not reliable.", file=sys.stderr)
        return None
    med = statistics.median(s for _, s in last)
    calm = [(d, s) for d, s in last if s <= PEAK_FACTOR * med]
    fast = calm[-FAST_DAYS:]
    return {"baseline": statistics.median(s for _, s in calm), "peak_days": len(last) - len(calm),
            "days": len(last), "first": last[0][0], "last": last[-1][0],
            "peaks": [d for d, s in last if s > PEAK_FACTOR * med],
            "fast": statistics.median(s for _, s in fast), "fast_days": [d for d, _ in fast]}


def coverage(totals, period, clicks):
    t = totals.get(period)
    return {"csv": clicks, "total": t, "share": clicks / t if t else None}


# ---------- report ----------

def render(res):
    L = ["# Auditoria SEO — catalunyainfo.com", "", f"Data de referència (caducat, finestres): {res['as_of']}", ""]
    cov = res["coverage"]
    L += ["## Cobertura de les dades", "", "| Fitxer | Clics al CSV | Clics totals GSC | Cobertura |",
          "| --- | --- | --- | --- |"]
    for name, c in cov.items():
        share = pct(c["share"]) if c["share"] is not None else "n/d (sense --totals)"
        flag = " ⚠" if c["share"] is not None and c["share"] < COVERAGE_WARN else ""
        L.append(f"| {name} | {c['csv']:.0f} | {c['total']:.0f} | {share}{flag} |" if c["total"]
                 else f"| {name} | {c['csv']:.0f} | n/d | {share} |")
    L.append("")
    for w in res["warnings"]:
        L.append(f"- ⚠ {w}")
    if res["warnings"]:
        L.append("")
    b = res["baseline"]
    if b:
        L += [f"**Trànsit base:** {b['baseline']:.0f} sessions/dia ({b['first']} → {b['last']}, "
              f"{b['peak_days']} dies de pic exclosos de {b['days']}: {', '.join(b['peaks']) or 'cap'}).",
              f"**Senyal ràpid:** {b['fast']:.0f} sessions/dia (mediana dels últims {len(b['fast_days'])} "
              f"dies sense pic: {', '.join(d[5:] for d in b['fast_days'])}).", ""]
    if res["hub_share"] is not None:
        L += [f"**Pes de hubs i eines:** {pct(res['hub_share'])} dels clics orgànics "
              f"({res['hub_share_source']}).", ""]
    L += ["## CTR de la web per franja de posició", "", "| Franja | CTR (consulta+pàgina) | CTR (pàgina) |",
          "| --- | --- | --- |"]
    for _, _, name in BANDS:
        q, p = res["ctr_by_band"].get(name), res["ctr_by_band_pages"].get(name)
        if q is not None or p is not None:
            L.append(f"| {name} | {pct(q) if q is not None else '-'} | {pct(p) if p is not None else '-'} |")
    L += ["", "## Distància d'atac (posició 4-20, consultes vigents)", "",
          "Clics extra potencials = impressions × (CTR de la web al top 3 − CTR actual). "
          "És un sostre, no una previsió. Només veu consultes no anonimitzades.", "",
          "| Consulta | URL | Posició | Impressions | CTR | Clics extra potencials/28d |",
          "| --- | --- | --- | --- | --- | --- |"]
    L += [f"| {r['query']} | {r['page']} | {r['position']:.1f} | {r['impressions']:.0f} | "
          f"{pct(r['ctr'])} | {r['potential_extra_clicks_28d']} |" for r in res["striking"]]
    L += ["", "### Caducades (només fusions o 301, cap altra acció)", "",
          "| Consulta | URL | Posició | Impressions | Clics extra/28d | Motiu |", "| --- | --- | --- | --- | --- | --- |"]
    L += [f"| {r['query']} | {r['page']} | {r['position']:.1f} | {r['impressions']:.0f} | "
          f"{r['potential_extra_clicks_28d']} | {r['caducat']} |" for r in res["striking_expired"]]
    L += ["", f"## CTR baix per a la seva posició ({res['pages_source']})", "",
          "| URL | Posició | Impressions | CTR | CTR de la franja | Clics perduts/28d | Finestra de 28 dies |",
          "| --- | --- | --- | --- | --- | --- | --- |"]
    for r in res["low_ctr"]:
        w = r.get("finestra_28d")
        wtxt = "-" if not w else (f"BLOCAT fins al {w['unlock']} ({w['kind']})" if w["status"] == "BLOCAT"
                                   else w["status"].lower())
        L.append(f"| {r['page']} | {r['position']} | {r['impressions']:.0f} | {pct(r['ctr'])} | "
                 f"{pct(r['band_ctr'])} | {r['lost_clicks_28d']} | {wtxt} |")
    if res["low_ctr_expired"]:
        L += ["", "### CTR baix en pàgines caducades (no canviar el títol: fusionar o deixar)", "",
              "| URL | Posició | CTR | Clics perduts/28d | Motiu |", "| --- | --- | --- | --- | --- |"]
        L += [f"| {r['page']} | {r['position']} | {pct(r['ctr'])} | {r['lost_clicks_28d']} | {r['caducat']} |"
              for r in res["low_ctr_expired"]]
    L += ["", "## Canibalització (mateixa llengua)", "",
          f"Parelles ca/es/en de la mateixa pàgina descartades: {res['locale_pairs']} consultes "
          f"({'fitxer hreflang' if res['hreflang'] else 'heurística de prefix /ca/ /es/ /en/'}).", "",
          "| Consulta | Impressions | URLs | Caducat |", "| --- | --- | --- | --- |"]
    L += [f"| {r['query']} | {r['impressions']:.0f} | {'<br>'.join(r['pages'])} | {r['caducat'] or '-'} |"
          for r in res["cannibal"]]
    title = "## Pàgines en declivi" + (" — NO FIABLE (període anterior massa petit)" if not res["prev_reliable"] else "")
    L += ["", title, "", "| URL | Clics abans | Clics ara | Caiguda | Caducat |", "| --- | --- | --- | --- | --- |"]
    L += [f"| {r['page']} | {r['clicks_prev']:.0f} | {r['clicks_now']:.0f} | {pct(r['drop'])} | {r['caducat'] or '-'} |"
          for r in res["decay"]]
    return "\n".join(L) + "\n"


def analyse(a):
    as_of = dt.date.fromisoformat(a.as_of) if a.as_of else dt.date.today()
    cur, cur_frag = load_gsc(a.current)
    prev, prev_frag = load_gsc(a.previous)
    events = load_events(a.events)
    hreflang = load_hreflang(a.hreflang)
    totals = load_totals(a.totals)
    warnings = []
    if cur_frag or prev_frag:
        warnings.append(f"#fragments fusionats: {cur_frag} files (actual) i {prev_frag} (anterior).")

    if a.pages_current:
        cur_pages, f1 = load_pages(a.pages_current)
        prev_pages, f2 = load_pages(a.pages_previous) if a.pages_previous else (per_page(prev), 0)
        pages_source = "per pàgina"
        if not a.pages_previous:
            warnings.append("Sense --pages-previous: el declivi compara pàgines amb consulta+pàgina de l'anterior.")
    else:
        cur_pages, prev_pages = per_page(cur), per_page(prev)
        pages_source = "consulta+pàgina sumat per URL (parcial: passa --pages-current)"
        warnings.append("Sense dades per pàgina: pes de hubs, CTR baix i declivi només veuen consultes no anonimitzades.")

    q_cur = sum(r["clicks"] for r in cur)
    q_prev = sum(r["clicks"] for r in prev)
    cov = {"consulta+pàgina actual": coverage(totals, "actual", q_cur),
           "consulta+pàgina anterior": coverage(totals, "anterior", q_prev)}
    if a.pages_current:
        cov["pàgina actual"] = coverage(totals, "actual", sum(p["clicks"] for p in cur_pages.values()))
        if a.pages_previous:
            cov["pàgina anterior"] = coverage(totals, "anterior", sum(p["clicks"] for p in prev_pages.values()))
    for name, c in cov.items():
        if c["share"] is not None and c["share"] < COVERAGE_WARN:
            warnings.append(f"{name}: cobertura {pct(c['share'])} (< {COVERAGE_WARN:.0%}). "
                            "La resta són consultes anonimitzades: l'anàlisi d'aquest fitxer és parcial.")

    cur_total = totals.get("actual") or sum(p["clicks"] for p in cur_pages.values())
    prev_total = totals.get("anterior") or sum(p["clicks"] for p in prev_pages.values())
    prev_reliable = cur_total == 0 or prev_total >= PREV_RELIABLE_RATIO * cur_total
    if not prev_reliable:
        warnings.append(f"Període anterior amb {prev_total:.0f} clics, < 25% dels {cur_total:.0f} actuals: "
                        "declivi i Δ respecte a l'anterior no fiables.")

    prefixes = load_hubs(a.hubs)
    if prefixes is not None and prefixes and not any(any(u.startswith(x) for x in prefixes) for u in cur_pages):
        warnings.append(f"Cap URL coincideix amb hubs.txt: comprova que els prefixos són {HOST}/...")

    window = None
    if a.experiments:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        try:
            import seo_window
            entries = seo_window.load_entries(a.experiments)
            window = lambda u: seo_window.check(entries, u, as_of)  # noqa: E731
        except ImportError:
            warnings.append("seo_window.py no trobat al costat de l'script: sense columna de finestra de 28 dies.")

    bands_q = band_ctr(cur)
    bands_p = band_ctr(cur_pages.values())
    striking, striking_old = striking_distance(cur, bands_q, as_of, events)
    low, low_old = low_ctr(cur_pages, bands_p, as_of, events, window)
    cannibal, locale_pairs = cannibalisation(cur, as_of, events, hreflang)
    return {
        "as_of": str(as_of),
        "coverage": cov,
        "warnings": warnings,
        "prev_reliable": prev_reliable,
        "ctr_by_band": bands_q,
        "ctr_by_band_pages": bands_p,
        "baseline": baseline(a.ga4),
        "hub_share": hub_share(cur_pages, prefixes),
        "hub_share_query": hub_share(per_page(cur), prefixes),
        "hub_share_source": pages_source,
        "pages_source": pages_source,
        "striking": striking,
        "striking_expired": striking_old,
        "low_ctr": low,
        "low_ctr_expired": low_old,
        "cannibal": cannibal,
        "locale_pairs": locale_pairs,
        "hreflang": hreflang is not None,
        "decay": decay(cur_pages, prev_pages, as_of, events),
    }


def parse_args(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--current", required=True)
    ap.add_argument("--previous", required=True)
    ap.add_argument("--pages-current")
    ap.add_argument("--pages-previous")
    ap.add_argument("--totals")
    ap.add_argument("--ga4")
    ap.add_argument("--hubs")
    ap.add_argument("--events")
    ap.add_argument("--experiments")
    ap.add_argument("--hreflang")
    ap.add_argument("--as-of")
    ap.add_argument("--out")
    ap.add_argument("--json")
    return ap.parse_args(argv)


def main(argv=None):
    a = parse_args(argv)
    res = analyse(a)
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
