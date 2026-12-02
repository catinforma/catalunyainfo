"""Unit tests for seo_window.py (stdlib only).

Run from the repo root (or the skill folder):  python3 -I -m unittest discover -s scripts/tests -v

Every entry and URL format below occurs in docs/SEO_EXPERIMENTS.md (survey of 2 Dec 2026), except the
"1/12/2026" heading, which the parser also accepts.
"""
import datetime as dt
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import seo_window as W  # noqa: E402

H = "https://www.catalunyainfo.com"
AS_OF = dt.date(2026, 11, 29)


def load(text):
    d = tempfile.TemporaryDirectory()
    path = os.path.join(d.name, "log.md")
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    try:
        return W.load_entries(path)
    finally:
        d.cleanup()


class SeoWindow(unittest.TestCase):
    LOG = """# SEO experiments
## 2026-11-20 — Retitle: festius 2027 title in the query's words
**URL:** `/ca/festius/`
## 2026-11-27 — Re-read (body only, no title/description/H1/lead change)
`/ca/festius/` and `/ca/festius/dia/1-maig/`
## 8 Nov 2026 — 11N guide: title and description
`/ca/guies/vaga-general-11-novembre/`
"""

    def test_window(self):
        e = load(self.LOG)
        r = W.check(e, f"{H}/ca/festius/", AS_OF)
        self.assertEqual((r["status"], r["last"], r["unlock"]), ("BLOCAT", "2026-11-20", "2026-12-18"))
        r = W.check(e, "/ca/festius/dia/1-maig/", AS_OF)
        self.assertEqual((r["status"], r["kind"]), ("LLIURE", "cos"))
        r = W.check(e, "/ca/guies/vaga-general-11-novembre/", AS_OF)
        self.assertEqual((r["status"], r["unlock"]), ("BLOCAT", "2026-12-06"))
        self.assertEqual(W.check(e, "/ca/guies/vaga-general-11-novembre/", dt.date(2026, 12, 6))["status"], "LLIURE")
        self.assertEqual(W.check(e, "/ca/zbe/", AS_OF)["status"], "SENSE ENTRADA")
        # A prefix is not a mention of a longer path.
        self.assertEqual(W.check(e, "/ca/festius/dia/", AS_OF)["status"], "SENSE ENTRADA")


class HeadingFormats(unittest.TestCase):
    def test_dates(self):
        for line, want in [
            ("## 2026-11-27 — x", dt.date(2026, 11, 27)),
            ("## 2026-11-27 (night, batch 8U, ci-enginyeria) — x", dt.date(2026, 11, 27)),
            ("## 27 Nov 2026 — x", dt.date(2026, 11, 27)),
            ("## 25 Nov 2026 - x", dt.date(2026, 11, 25)),
            ("## 1 December 2026 — x", dt.date(2026, 12, 1)),
            ("## 1/12/2026 — x", dt.date(2026, 12, 1)),
            ("### 2026-11-24 — 29N results night: review corrections", dt.date(2026, 11, 24)),
            ("## How to use this", None),
            ("### 1. What the official sources say on 21 Nov 2026", None),
        ]:
            self.assertEqual(W.entry_date(line), want, line)

    def test_dated_subentry_is_its_own_entry(self):
        e = load("""## Candidates not yet run
### 2026-11-24 — ES December bridge title gives the answer
`/es/guias/puente-diciembre-cataluna/`: title "A" → "B".
## 2026-11-10 — Parent entry, body only
### 2026-11-25 — follow-up: retitle
`/es/guias/x-y-z/` new title.
""")
        self.assertEqual([str(x.date) for x in e], ["2026-11-24", "2026-11-10", "2026-11-25"])
        r = W.check(e, "/es/guias/puente-diciembre-cataluna/", AS_OF)
        self.assertEqual((r["status"], r["last"]), ("BLOCAT", "2026-11-24"))
        self.assertEqual(W.check(e, "/es/guias/x-y-z/", AS_OF)["last"], "2026-11-25")


class UrlForms(unittest.TestCase):
    def m(self, text, path):
        return W.mentions(text, path)

    def test_plain_forms(self):
        p = "/es/guias/horarios-metro-barcelona/"
        self.assertTrue(self.m("`/es/guias/horarios-metro-barcelona/`: title", p))
        self.assertTrue(self.m("IndexNow /es/guias/horarios-metro-barcelona/ /ca/guies/x/", p))
        self.assertTrue(self.m("page /es/guias/horarios-metro-barcelona (no slash)", p))
        self.assertTrue(self.m("https://www.catalunyainfo.com/es/guias/horarios-metro-barcelona/", p))
        self.assertTrue(self.m("catalunyainfo.com/es/guias/horarios-metro-barcelona/", p))
        self.assertTrue(self.m("| /ca/guies/a-b/ · /es/guias/horarios-metro-barcelona/ | 5 / 4,808 |", p))
        self.assertTrue(self.m("`/es/guias/horarios-metro-barcelona/#hoy`", p))
        self.assertTrue(self.m("`/x/`, `/es/guias/horarios-metro-barcelona/`, `/y/`", p))
        self.assertFalse(self.m("/es/guias/horarios-metro-barcelona-nit/", p))
        self.assertFalse(self.m("https://ajuntament.barcelona.cat/es/guias/horarios-metro-barcelona/", p))
        self.assertFalse(self.m("src/lib/es/guias/horarios-metro-barcelona/", p))

    def test_templates_and_prefixes(self):
        self.assertTrue(self.m("`/ca/festius/<town>/`", "/ca/festius/tona/"))
        self.assertFalse(self.m("`/ca/festius/<town>/`", "/es/festivos/tona/"))
        self.assertTrue(self.m("`/es/festivos/2027/<comunidad>/<ciudad>/`", "/es/festivos/2027/aragon/huesca/"))
        self.assertTrue(self.m("`/es/festivos/2027/aragon/{zaragoza,huesca,teruel}/`", "/es/festivos/2027/aragon/huesca/"))
        self.assertFalse(self.m("`/es/festivos/2027/aragon/{zaragoza,huesca,teruel}/`", "/es/festivos/2027/aragon/calatayud/"))
        self.assertTrue(self.m("`/ca/festius/2027/arago/…`", "/ca/festius/2027/arago/osca/"))
        self.assertTrue(self.m("`/ca|es/…/pont-desembre-catalunya/`", "/es/guias/pont-desembre-catalunya/"))
        self.assertTrue(self.m("`/es/festivos/dia/…-2027/`", "/es/festivos/dia/6-enero-2027/"))
        self.assertTrue(self.m("/es/guias/huelga-general-11-noviembre- /ca/guies/x/", "/es/guias/huelga-general-11-noviembre-sevilla/"))
        self.assertTrue(self.m("`/festivos/2027/`", "/es/festivos/2027/"))
        # Too broad to mean a page family: "/en/…", "/…/barcelona/", "/es/guias/huelga-", "/ca/".
        self.assertFalse(self.m("/en/… and /…/barcelona/", "/en/guides/barcelona/"))
        self.assertFalse(self.m("prefixes /es/guias/huelga-", "/es/guias/huelga-taxi/"))
        self.assertFalse(self.m("home `/ca/`", "/ca/"))


class PerPageKind(unittest.TestCase):
    """The root cause of 1 Dec: one "body only" anywhere released every page of the entry."""

    LOG = """## 2026-11-05 — Reis 2027 in 21 towns (body only) and a new page: transport over Christmas (deploy first)

### Reis: the existing page grows (no new URL, title and description untouched)

**Baseline:** `/es/guias/cabalgata-de-reyes-barcelona/` 365 impressions at pos 5.2.

### New page: transport over Christmas, New Year and Reis 2026-27

**URLs (new, year-free):** `/ca/guies/transport-nadal-cap-d-any-barcelona/`,
`/es/guias/transporte-navidad-nochevieja-barcelona/`.

**Links in (body only; titles and descriptions untouched):** one sentence in `/es/guias/nochevieja-barcelona/`.

## 2026-11-25 (O2) — New guide "Winter sales 2027 in Catalonia" (ca/es/en) and links to it

**URLs.** `/ca/guies/rebaixes-hivern-catalunya/`, `/es/guias/rebajas-invierno-cataluna/`.

**Links in.** Five guides (`/es/guias/black-friday/`): one body line each; no title touched.

## 2026-11-25 (ci-enginyeria) — ads: sticky right rail on the calculator pages (no text, title, meta, H1 or lead touched)

On calculator tool pages (`/es/calculadoras/<slug>/`).

## 2026-11-26 — Shops guide re-read

- `/es/guias/tiendas-abiertas-domingos/`: lists re-read.

| Page | Before → after |
| --- | --- |
| `/ca/guies/aparcar-barcelona/` | "Preu zona blava" → "Zona blava 2026" |
"""

    def test_mixed_entry(self):
        e = load(self.LOG)
        k = lambda p: W.check(e, p, dt.date(2026, 12, 1))  # noqa: E731
        self.assertEqual((k("/es/guias/transporte-navidad-nochevieja-barcelona/")["status"],
                          k("/es/guias/transporte-navidad-nochevieja-barcelona/")["unlock"]), ("BLOCAT", "2026-12-03"))
        self.assertEqual(k("/ca/guies/transport-nadal-cap-d-any-barcelona/")["kind"], "snippet")
        self.assertEqual(k("/es/guias/cabalgata-de-reyes-barcelona/")["kind"], "cos")  # its section says untouched
        self.assertEqual(k("/es/guias/nochevieja-barcelona/")["kind"], "cos")  # links-in paragraph

    def test_new_page_heading_beats_negative_text(self):
        e = load(self.LOG)
        r = W.check(e, "/es/guias/rebajas-invierno-cataluna/", dt.date(2026, 12, 1))
        self.assertEqual((r["status"], r["kind"], r["unlock"]), ("BLOCAT", "snippet", "2026-12-23"))
        self.assertEqual(W.check(e, "/es/guias/black-friday/", dt.date(2026, 12, 1))["kind"], "cos")

    def test_no_x_title_touched_heading_is_body_only(self):
        e = load(self.LOG)
        self.assertEqual(W.check(e, "/es/calculadoras/multas-trafico/", dt.date(2026, 12, 1))["kind"], "cos")

    def test_bullets_tables_and_neutral(self):
        e = load(self.LOG)
        r = W.check(e, "/ca/guies/aparcar-barcelona/", dt.date(2026, 12, 1))
        self.assertEqual(r["kind"], "snippet")  # table row: "a" → "b"
        r = W.check(e, "/es/guias/tiendas-abiertas-domingos/", dt.date(2026, 12, 1))
        self.assertEqual((r["kind"], r["status"]), ("?", "BLOCAT"))  # nothing said either way: blocks

    def test_metro_and_nativities_1_dec(self):
        """25B's entry of 1 Dec (excerpt): the five pages stay locked to 29 Dec."""
        e = load("""## 2026-12-01 (night) — PLA-10K 5.7/5.8/1.9: titles whose 28-day window is open — Barcelona metro hours ES + CA, living nativities ca/es/en (worker 25B; title + meta description only; H1, lead and body untouched; groups `hours`, `pessebres`) (review 2026-12-29)

**What changed.**
- `/es/guias/horarios-metro-barcelona/`: title "Horario metro Barcelona hoy" → "Metro Barcelona hoy".
- `/es/tradiciones/belenes-vivientes-cataluna/`, `/ca/tradicions/pessebres-vivents-catalunya/`, `/en/traditions/living-nativity-scenes-catalonia/`: "Belenes" → "Belenes vivientes".

**Go-live.** IndexNow `/es/guias/horarios-metro-barcelona/ /ca/guies/horaris-metro-barcelona/`.
""")
        for p in ["/es/guias/horarios-metro-barcelona/", "/ca/guies/horaris-metro-barcelona/",
                  "/es/tradiciones/belenes-vivientes-cataluna/", "/ca/tradicions/pessebres-vivents-catalunya/",
                  "/en/traditions/living-nativity-scenes-catalonia/"]:
            r = W.check(e, p, dt.date(2026, 12, 2))
            self.assertEqual((r["status"], r["unlock"]), ("BLOCAT", "2026-12-29"), p)
            self.assertEqual(W.check(e, p, dt.date(2026, 12, 29))["status"], "LLIURE", p)


class GitCheck(unittest.TestCase):
    PAGE = ("<html><head><title>Is 7 December 2026 a holiday in Spain? Yes, in 9 regions | CatalunyaInfo</title>"
            '<meta name="description" content="Monday 7 December 2026 is a public holiday in Andalusia &amp; Madrid."/>'
            "</head><body><h1 class=\"x\">Is 7 December a public holiday?</h1><p class=\"lead\">Where it is, by region.</p>")

    def test_snippet_strings(self):
        self.assertEqual(W.snippet_strings(self.PAGE), [
            "Is 7 December 2026 a holiday in Spain? Yes, in 9 regions",
            "Monday 7 December 2026 is a public holiday in Andalusia & Madrid.",
            "Is 7 December a public holiday?", "Where it is, by region."])

    def test_source_fragment(self):
        src = 'seoTitle: `Is 7 December 2026 a holiday in Spain? Yes, in ${communities(MONDAY_7).length} regions`'
        frag = W.source_fragment("Is 7 December 2026 a holiday in Spain? Yes, in 9 regions", lambda f: f in src)
        self.assertEqual(frag, "Is 7 December 2026 a holiday in Spain? Yes, in")
        self.assertIsNone(W.source_fragment("Nowhere in the source", lambda f: False))

    def test_git_check(self):
        changed = {"Is 7 December 2026 a holiday in Spain? Yes, in": "2026-11-06"}
        g = W.git_check("/en/guides/december-holidays-spain/", dt.date(2026, 12, 1), fetcher=lambda p: self.PAGE,
                        in_source=lambda f: f in "Is 7 December 2026 a holiday in Spain? Yes, in ${n} regions",
                        last_change=lambda frag, since: changed.get(frag))
        self.assertEqual((g["last"], g["unlock"], g["what"]), ("2026-11-06", "2026-12-04", "title"))
        self.assertIsNone(W.git_check("/x/", dt.date(2026, 12, 1), fetcher=lambda p: self.PAGE,
                                      in_source=lambda f: True, last_change=lambda frag, since: None))


if __name__ == "__main__":
    unittest.main()
