"""Unit tests for seo_window.py (stdlib only).

Run from the repo root (or the skill folder):  python3 -I -m unittest discover -s scripts/tests -v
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


class SeoWindow(unittest.TestCase):
    LOG = """# SEO experiments
## 2026-11-20 — Retitle: festius 2027 title in the query's words
**URL:** `/ca/festius/`
## 2026-11-27 — Re-read (body only, no title/description/H1/lead change)
`/ca/festius/` and `/ca/festius/dia/1-maig/`
## 8 Nov 2026 — 11N guide: title and description
`/ca/guies/vaga-general-11-novembre/`
"""

    def entries(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        path = os.path.join(d.name, "log.md")
        with open(path, "w", encoding="utf-8") as f:
            f.write(self.LOG)
        return W.load_entries(path)

    def test_window(self):
        e = self.entries()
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


if __name__ == "__main__":
    unittest.main()
