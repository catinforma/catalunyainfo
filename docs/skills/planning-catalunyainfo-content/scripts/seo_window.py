#!/usr/bin/env python3
"""28-day rule check: when may a page's title / meta description / H1 / lead change again?

Reads docs/SEO_EXPERIMENTS.md and, for each URL or path, finds the newest entry that changed
(or may have changed) that page's snippet.

  python3 seo_window.py --log docs/SEO_EXPERIMENTS.md /es/guias/puente-diciembre-cataluna/ [...]
  python3 seo_window.py --log docs/SEO_EXPERIMENTS.md --file urls.txt [--as-of 2026-11-30]
  python3 seo_window.py --log docs/SEO_EXPERIMENTS.md --git /en/guides/december-holidays-spain/

Entries start with "## 2026-11-28 — ...", "## 28 Nov 2026 — ...", "## 28 Nov 2026 - ..." or
"## 28/11/2026 — ..."; a dated "### 2026-11-24 — ..." inside another entry is its own entry.
A page is mentioned by its path in any of the forms the log uses: `/es/guias/x/`, /es/guias/x
(no slash), https://www.catalunyainfo.com/es/guias/x/, several paths on one line or table row,
templates (`/ca/festius/<town>/`, `/es/festivos/2027/{zaragoza,huesca}/`, `/ca|es/…/x/`,
`/ca/festius/2027/arago/…`) and prefixes (`/es/guias/huelga-general-11-noviembre-`).

Each mention is classified by its own paragraph, bullet or table row, then by its "###" section,
then by the entry heading, then by the whole entry (2 Dec 2026 fix: the old version classified the
whole entry at once, so one "body only" or "title untouched" anywhere in a long entry released
every page in it, new pages included):
  kind "snippet"  the context names a title/description/H1/lead change, a new page, or "a" → "b"
  kind "cos"      the context says body only / no title change / tooling only
  kind "?"        nothing either way: read the entry before deciding (blocks, to be safe)
  status BLOCAT (until entry date + 28 days), LLIURE, or SENSE ENTRADA.

--git also reads the live <title>, meta description and <h1> of every page the log leaves
LLIURE or SENSE ENTRADA and asks git (`git log -S` on src/) when that text last changed: changes
that were never logged with their path (6, 9, 10 Nov) are caught that way. Network + git;
the default run is log-only. Scheduled switches by the render clock (`*_FROM` constants) are not
parsed: read the entry. The owner may grant an exception; log it as its own entry. Stdlib only.
"""
import argparse
import collections
import datetime as dt
import html
import re
import subprocess
import sys
import time
import urllib.request

WINDOW_DAYS = 28
HOST = "https://www.catalunyainfo.com"
MONTHS = {m: i + 1 for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}
HEAD_ISO = re.compile(r"^#{2,3} (\d{4}-\d{2}-\d{2})\b")
HEAD_EN = re.compile(r"^#{2,3} (\d{1,2}) ([A-Z][a-z]{2})[a-z]* (\d{4})\b")
HEAD_DMY = re.compile(r"^#{2,3} (\d{1,2})/(\d{1,2})/(\d{4})\b")
NEG = re.compile(r"no title|body only|tooling only|no page change|docs only|"
                 r"\bno\b[^.;)]{0,40}\b(?:titles?|meta|descriptions?|h1s?|leads?)\b[^.;)]{0,60}"
                 r"\b(?:touched|changed|change|edited)\b|"
                 r"(?:no|without) (?:title|snippet)|"
                 r"titles?[^.;)]{0,60}(?:untouched|unchanged|not (?:changed|touched)|NOT touched|were not touched)|"
                 r"no title, description|data[^.;)]{0,60}only", re.I)
POS = re.compile(r"\b(?:title|titles|seoTitle|seoTitles|retitle|retitled|description|descriptions|snippet|snippets|"
                 r"h1|h1s|lead|leads|títol|títols)\b", re.I)
NEW = re.compile(r"(?<!\bno )\bnew (?:page|pages|guide|guides|tool|tools|hub|hubs|calculator|calculators|urls?|editions?|"
                 r"section page)\b|\(new[,;)]|\bnew:\s", re.I)
ARROW = re.compile(r"[\"“«][^\"”»\n]{3,}[\"”»]\s*(?:→|->)\s*[\"“«]")
BULLET = re.compile(r"^\s*(?:[-*+]|\d+\.|\|)\s")
# A path the log uses for a page: with or without host, backticks, trailing slash; templates.
PATH_TOKEN = re.compile(
    r"(?:(?:https?://)?(?:www\.)?catalunyainfo\.com(?=/)|(?<![\w.:/\-…|]))"
    r"(/(?:[\w\-…<>{}\[\]|,]+/?)+)")
LOCALES = ("ca", "es", "en")


def entry_date(line):
    m = HEAD_ISO.match(line)
    if m:
        try:
            return dt.date.fromisoformat(m.group(1))
        except ValueError:
            return None
    m = HEAD_EN.match(line)
    if m and m.group(2).lower() in MONTHS:
        return dt.date(int(m.group(3)), MONTHS[m.group(2).lower()], int(m.group(1)))
    m = HEAD_DMY.match(line)
    if m:
        try:
            return dt.date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
        except ValueError:
            return None
    return None


class Entry(collections.namedtuple("Entry", "date heading text")):
    """(date, heading, text) as before; `.blocks` parses the text once, lazily."""
    _blocks = None

    @property
    def blocks(self):
        if self._blocks is None:
            self._blocks = parse_blocks(self.heading, self.text)
        return self._blocks


def load_entries(path):
    """[Entry(date, heading, text)] for every dated '## ' (or dated '### ') entry."""
    entries, cur = [], None
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                level2 = line.startswith("## ")
                level3 = line.startswith("### ")
                d = entry_date(line) if (level2 or level3) else None
                if d:
                    cur = [d, line.strip(), [line]]
                    entries.append(cur)
                elif level2:
                    cur = None  # undated "##" section: not an entry
                elif cur:
                    cur[2].append(line)
    except FileNotFoundError:
        sys.exit(f"{path} not found (docs/SEO_EXPERIMENTS.md in the repo).")
    return [Entry(d, h, "".join(t)) for d, h, t in entries]


def to_path(url):
    url = url.strip().split("#", 1)[0].split("?", 1)[0]
    url = re.sub(r"^https?://[^/]+", "", url)
    return url or "/"


def neg(text):
    """A body-only claim, except "no existing title ... touched": that one says new pages were created."""
    return any("existing" not in m.group(0).lower() for m in NEG.finditer(text))


def ctx_kind(text):
    """'cos', 'snippet' or None for one paragraph, bullet, table row or heading."""
    if neg(text):
        return "cos"
    if POS.search(text) or NEW.search(text) or ARROW.search(text):
        return "snippet"
    return None


def heading_kind(text):
    """A heading that names a new page or a title change counts even if part of it is body only."""
    if NEW.search(text) or ARROW.search(text):
        return "snippet"
    if neg(text):
        return "cos"
    return "snippet" if POS.search(text) else None


def entry_kind(heading, text, blocks=None):
    """Last resort for a mention with no context of its own: the heading, then the whole entry.

    The entry counts as body only when it says so (its heading or its first paragraph, or anywhere if no
    paragraph of it names a snippet change); otherwise "?", which blocks."""
    k = heading_kind(heading)
    if k:
        return k
    paras = [p for p in re.split(r"\n\s*\n", text) if p.strip() and not p.lstrip().startswith("## ")]
    if paras and neg(paras[0]) and not (NEW.search(paras[0]) or ARROW.search(paras[0])):
        return "cos"
    if neg(text):
        if blocks is not None:
            if not any(bk == "snippet" for _, bk, _ in blocks):
                return "cos"
        elif not (POS.search(NEG.sub(" ", text)) or NEW.search(text) or ARROW.search(text)):
            return "cos"
    return "?"


def _literal(s):
    return re.sub(r"[/…<>{}\[\]|,]|(?<![\w-])(?:ca|es|en)(?![\w-])", "", s)


def path_matcher(token):
    """Compiled regex for the page paths a log token covers, or None if too broad to mean pages."""
    tok = token.rstrip(",|")
    if not tok or tok == "/":
        return None
    wild = any(c in tok for c in "…<>{}[]|") or tok.endswith("-")
    segs = tok.strip("/").split("/")
    if not segs or not segs[0]:
        return None
    lit = _literal(tok)
    if wild:
        if "…" in tok and len(lit) < 12:
            return None  # "/en/…", "/es/…-cataluna/": not one family
        if tok.endswith("-") and len(segs[-1]) < 8:
            return None  # "/es/guias/huelga-": every strike page
        if len(lit) < 4:
            return None
    elif len(lit) < 2 or (len(segs) == 1 and segs[0] in LOCALES):
        return None  # "/", "/ca": too broad to mean one page
    parts = []
    for i, seg in enumerate(segs):
        if i == 0 and seg not in LOCALES and "|" not in seg and seg not in ("…",):
            parts.append(r"(?:/(?:ca|es|en))?")  # "/festivos/2027/" without its locale
        out = ""
        for piece in re.split(r"(…|<[^>/]*>|\{[^}/]*\}|\[[^\]/]*\])", seg):
            if not piece:
                continue
            if piece == "…":
                out += r".*?"
            elif piece.startswith("<") or piece.startswith("["):
                out += r"[^/]+"
            elif piece.startswith("{"):
                alts = [re.escape(a.strip()) for a in piece[1:-1].split(",") if a.strip()]
                out += "(?:" + "|".join(alts) + ")" if alts else r"[^/]+"
            elif "|" in piece and i == 0:
                out += "(?:" + "|".join(re.escape(a) for a in piece.split("|") if a) + ")"
            else:
                out += re.escape(piece)
        parts.append("/" + out)
    rx = "".join(parts)
    if tok.endswith("-"):
        rx += r"[^/]*"
    if segs[-1].endswith("…"):
        rx += r".*"
    return re.compile("^" + rx + "/?$")


def parse_blocks(heading, text):
    """[(matchers, kind_or_None, section_kind_or_None)] for the heading and every block."""
    blocks = []
    lines = text.split("\n")
    cur, section_kind = [], None

    def flush():
        if cur:
            body = "\n".join(cur)
            ms = [m for m in (path_matcher(t) for t in PATH_TOKEN.findall(body)) if m]
            if ms:
                blocks.append((ms, ctx_kind(body), section_kind))
            cur.clear()

    for i, line in enumerate(lines):
        if i == 0 and line.strip() == heading:
            ms = [m for m in (path_matcher(t) for t in PATH_TOKEN.findall(line)) if m]
            if ms:
                blocks.append((ms, heading_kind(line), None))
            continue
        if line.startswith("### "):
            flush()
            section_kind = heading_kind(line)
            ms = [m for m in (path_matcher(t) for t in PATH_TOKEN.findall(line)) if m]
            if ms:
                blocks.append((ms, section_kind, None))
            continue
        if not line.strip():
            flush()
            continue
        if BULLET.match(line):
            flush()
        cur.append(line)
    flush()
    return blocks


def kind_for(entry, path):
    """None if the entry does not mention the path, else 'snippet', 'cos' or '?'."""
    found = []
    for ms, k, sk in entry.blocks:
        if any(m.match(path) for m in ms):
            found.append(k or sk)
    if not found:
        return None
    if "snippet" in found:
        return "snippet"
    if None not in found:
        return "cos"
    return entry_kind(entry.heading, entry.text, entry.blocks)


def mentions(text, path):
    """True if the log text names this page (any form the log uses)."""
    path = to_path(path)
    for tok in PATH_TOKEN.findall(text):
        m = path_matcher(tok)
        if m and m.match(path):
            return True
    return False


def kind_of(heading, text):
    """Kind of a whole entry (kept for callers; per-page decisions use kind_for)."""
    return entry_kind(heading, text)


def check(entries, url, as_of):
    path = to_path(url)
    hits = []
    for e in entries:
        if not isinstance(e, Entry):
            e = Entry(*e)
        k = kind_for(e, path)
        if k:
            hits.append((e.date, e.heading, k))
    if not hits:
        return {"url": url, "path": path, "status": "SENSE ENTRADA", "last": None, "kind": None,
                "unlock": None, "heading": None}
    # Newest snippet-type entry decides the block; a newer body-only entry does not reset it.
    hits.sort(key=lambda x: x[0], reverse=True)
    blocking = [x for x in hits if x[2] != "cos"]
    d, h, kind = (blocking or hits)[0]
    unlock = d + dt.timedelta(days=WINDOW_DAYS) if kind != "cos" else None
    status = "BLOCAT" if unlock and as_of < unlock else "LLIURE"
    return {"url": url, "path": path, "status": status, "last": str(d), "kind": kind,
            "unlock": str(unlock) if unlock else None, "heading": h.lstrip("#").strip()[:140]}


# --- --git: live snippet strings against git history -------------------------------------------

def snippet_strings(page_html):
    """[title (brand suffix dropped), meta description, first <h1>, lead under it]; "" if absent."""
    def clean(s):
        s = re.sub(r"<[^>]+>", "", s)
        return re.sub(r"\s+", " ", html.unescape(s).replace("\u00a0", " ")).strip()
    out = []
    m = re.search(r"<title[^>]*>(.*?)</title>", page_html, re.S | re.I)
    out.append(re.sub(r"\s*[|·–-]\s*Catalunya ?Info\b.*$", "", clean(m.group(1)), flags=re.I) if m else "")
    m = re.search(r"<meta[^>]+name=[\"']description[\"'][^>]*content=[\"']([^\"']*)", page_html, re.I) or \
        re.search(r"<meta[^>]+content=[\"']([^\"']*)[\"'][^>]*name=[\"']description[\"']", page_html, re.I)
    out.append(clean(m.group(1)) if m else "")
    m = re.search(r"<h1[^>]*>(.*?)</h1>\s*(?:<p[^>]*>(.*?)</p>)?", page_html, re.S | re.I)
    if m:
        out.append(clean(m.group(1)))
        out.append(clean(m.group(2) or ""))  # the lead: the paragraph right under the H1
    return out


def source_fragment(s, in_source):
    """Longest leading run of words of s (>= 3 words or 15 chars) that the source contains.

    Live strings carry computed parts ("Yes, in 9 regions"); the source has the literal prefix."""
    words = s.split(" ")
    for n in range(len(words), 0, -1):
        frag = " ".join(words[:n]).rstrip(",;:(")
        if (n >= 3 or len(frag) >= 15) and in_source(frag):
            return frag
    return None


def git_in_source(repo):
    def run(frag):
        r = subprocess.run(["git", "-C", repo, "grep", "-q", "-F", "-e", frag, "--", "src"],
                           capture_output=True)
        return r.returncode == 0
    return run


def git_last_change(repo, frag, since):
    """Newest commit date (YYYY-MM-DD) since `since` whose diff changes the count of frag in src."""
    r = subprocess.run(["git", "-C", repo, "log", "-S", frag, f"--since={since}", "--format=%cs", "--", "src"],
                       capture_output=True, text=True)
    days = [l for l in r.stdout.split() if re.match(r"\d{4}-\d{2}-\d{2}$", l)]
    return max(days) if days else None


def fetch(path, timeout=20):
    req = urllib.request.Request(HOST + path, headers={"User-Agent": "Mozilla/5.0 (compatible; seo-window)"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def git_check(path, as_of, repo=".", fetcher=fetch, in_source=None, last_change=None):
    """{'last', 'unlock', 'what'} from git for the live snippet strings, or None."""
    in_source = in_source or git_in_source(repo)
    last_change = last_change or (lambda frag, since: git_last_change(repo, frag, since))
    since = str(as_of - dt.timedelta(days=WINDOW_DAYS))
    best = None
    for what, s in zip(("title", "description", "h1", "lead"), snippet_strings(fetcher(path))):
        frag = source_fragment(s, in_source) if s else None
        if not frag:
            continue
        d = last_change(frag, since)
        if d and (best is None or d > best["last"]):
            best = {"last": d, "what": what, "frag": frag}
    if best:
        best["unlock"] = str(dt.date.fromisoformat(best["last"]) + dt.timedelta(days=WINDOW_DAYS))
    return best


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("urls", nargs="*")
    ap.add_argument("--log", required=True, help="docs/SEO_EXPERIMENTS.md")
    ap.add_argument("--file", help="one URL or path per line")
    ap.add_argument("--as-of", default=str(dt.date.today()))
    ap.add_argument("--git", action="store_true",
                    help="also check live title/description/H1 against git for pages the log leaves free")
    ap.add_argument("--repo", default=".", help="repo root for --git (default: current directory)")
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
        if a.git and r["status"] != "BLOCAT":
            try:
                g = git_check(r["path"], as_of, a.repo)
                time.sleep(0.4)  # gentle with production
            except Exception as exc:  # network or git: say so, keep the log verdict
                g = None
                r["heading"] = f"{r['heading'] or '-'} [git: {type(exc).__name__}]"
            if g and as_of < dt.date.fromisoformat(g["unlock"]):
                r.update(status="BLOCAT", last=g["last"], kind=f"git:{g['what']}", unlock=g["unlock"],
                         heading=f"git log -S «{g['frag'][:60]}» (git: newer than any snippet entry in the log)")
        print(f"| {r['path']} | {r['status']} | {r['last'] or '-'} | {r['kind'] or '-'} | "
              f"{r['unlock'] or '-'} | {r['heading'] or '-'} |")


if __name__ == "__main__":
    main()
