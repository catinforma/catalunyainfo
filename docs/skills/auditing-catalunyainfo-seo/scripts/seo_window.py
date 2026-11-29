#!/usr/bin/env python3
"""28-day rule check: when may a page's title / meta description / H1 / lead change again?

Reads docs/SEO_EXPERIMENTS.md (entries start with "## 2026-11-28 — ..." or "## 8 Nov 2026 — ...")
and, for each URL or path, finds the newest entry that mentions it.

  python3 seo_window.py --log docs/SEO_EXPERIMENTS.md /es/guias/puente-diciembre-cataluna/ [...]
  python3 seo_window.py --log docs/SEO_EXPERIMENTS.md --file urls.txt [--as-of 2026-11-30]

Output per URL: last entry date, kind, unlock date (entry date + 28 days) and status:
  kind "snippet"  the entry's heading or text names a title/description/H1/lead change
  kind "cos"      the heading says body only / no title change / tooling only
  kind "?"        neither: read the entry before deciding
  status BLOCAT (until the unlock date), LLIURE, or SENSE ENTRADA.
The parser is conservative: a page that is only cited in an entry (links, follow-ups) also
counts. The owner may grant an exception; log it as its own entry. Stdlib only.
"""
import argparse
import datetime as dt
import re
import sys

WINDOW_DAYS = 28
MONTHS = {m: i + 1 for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}
HEAD_ISO = re.compile(r"^## (\d{4}-\d{2}-\d{2})\b")
HEAD_EN = re.compile(r"^## (\d{1,2}) ([A-Z][a-z]{2})[a-z]* (\d{4})\b")
NEG = re.compile(r"no title|body only|tooling only|no page change|"
                 r"(?:no|without) (?:title|snippet)|title[^.;)]{0,40}(?:untouched|unchanged|not (?:changed|touched))|"
                 r"no title, description|data[^.;)]{0,60}only", re.I)
POS = re.compile(r"\b(?:title|titles|retitle|description|descriptions|snippet|snippets|h1|lead|títol|títols)\b", re.I)


def entry_date(line):
    m = HEAD_ISO.match(line)
    if m:
        return dt.date.fromisoformat(m.group(1))
    m = HEAD_EN.match(line)
    if m and m.group(2).lower() in MONTHS:
        return dt.date(int(m.group(3)), MONTHS[m.group(2).lower()], int(m.group(1)))
    return None


def load_entries(path):
    """[(date, heading, text)] for every dated '## ' entry."""
    entries, cur = [], None
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                if line.startswith("## "):
                    d = entry_date(line)
                    cur = [d, line.strip(), [line]] if d else None
                    if cur:
                        entries.append(cur)
                elif cur:
                    cur[2].append(line)
    except FileNotFoundError:
        sys.exit(f"{path} not found (docs/SEO_EXPERIMENTS.md in the repo).")
    return [(d, h, "".join(t)) for d, h, t in entries]


def to_path(url):
    url = url.strip().split("#", 1)[0].split("?", 1)[0]
    url = re.sub(r"^https?://[^/]+", "", url)
    return url or "/"


def mentions(text, path):
    stem = path.rstrip("/")
    if len(stem) < 4:  # "/", "/ca": too broad to mean one page
        return False
    return re.search(re.escape(stem) + r"/?(?![\w\-/])", text) is not None


def kind_of(heading, text):
    if NEG.search(heading):
        return "cos"
    if POS.search(heading):
        return "snippet"
    if NEG.search(text):
        return "cos"
    return "snippet" if POS.search(text) else "?"


def check(entries, url, as_of):
    path = to_path(url)
    hits = [(d, h, t) for d, h, t in entries if mentions(t, path)]
    if not hits:
        return {"url": url, "path": path, "status": "SENSE ENTRADA", "last": None, "kind": None,
                "unlock": None, "heading": None}
    # Newest snippet-type entry decides the block; a newer body-only entry does not reset it.
    hits.sort(key=lambda x: x[0], reverse=True)
    blocking = [x for x in hits if kind_of(x[1], x[2]) != "cos"]
    d, h, t = (blocking or hits)[0]
    kind = kind_of(h, t)
    unlock = d + dt.timedelta(days=WINDOW_DAYS) if kind != "cos" else None
    status = "BLOCAT" if unlock and as_of < unlock else "LLIURE"
    return {"url": url, "path": path, "status": status, "last": str(d), "kind": kind,
            "unlock": str(unlock) if unlock else None, "heading": h[3:][:140]}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("urls", nargs="*")
    ap.add_argument("--log", required=True, help="docs/SEO_EXPERIMENTS.md")
    ap.add_argument("--file", help="one URL or path per line")
    ap.add_argument("--as-of", default=str(dt.date.today()))
    a = ap.parse_args()
    urls = list(a.urls)
    if a.file:
        with open(a.file, encoding="utf-8") as f:
            urls += [l.strip() for l in f if l.strip() and not l.startswith("#")]
    if not urls:
        sys.exit("Give at least one URL or --file.")
    entries = load_entries(a.log)
    as_of = dt.date.fromisoformat(a.as_of)
    print("| URL | Estat | Última entrada | Tipus | Es pot tocar des de | Entrada |")
    print("| --- | --- | --- | --- | --- | --- |")
    for u in urls:
        r = check(entries, u, as_of)
        print(f"| {r['path']} | {r['status']} | {r['last'] or '-'} | {r['kind'] or '-'} | "
              f"{r['unlock'] or '-'} | {r['heading'] or '-'} |")


if __name__ == "__main__":
    main()
