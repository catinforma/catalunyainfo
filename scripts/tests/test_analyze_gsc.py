"""Unit tests for analyze_gsc.py (stdlib only).

Run from the repo root (or the skill folder):  python3 -I -m unittest discover -s scripts/tests -v
"""
import contextlib
import datetime as dt
import io
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import analyze_gsc as A  # noqa: E402

H = "https://www.catalunyainfo.com"
AS_OF = dt.date(2026, 11, 29)


_DIRS = []


def tearDownModule():
    for d in _DIRS:
        d.cleanup()


class Fixture:
    def __init__(self):
        self.dir = tempfile.TemporaryDirectory()
        _DIRS.append(self.dir)

    def csv(self, name, header, rows):
        path = os.path.join(self.dir.name, name)
        with open(path, "w", encoding="utf-8") as f:
            f.write(header + "\n" + "\n".join(rows) + "\n")
        return path

    def args(self, **kw):
        argv = []
        for k, v in kw.items():
            argv += [f"--{k.replace('_', '-')}", v]
        return A.parse_args(argv)


QP = "query,page,clicks,impressions,position"
PG = "page,clicks,impressions,position"


class FragmentMerge(unittest.TestCase):
    def test_rows_differing_only_by_fragment_are_merged(self):
        fx = Fixture()
        p = fx.csv("q.csv", QP, [
            f"festius 2027,{H}/ca/festius/,10,100,4",
            f"festius 2027,{H}/ca/festius/#sabadell,0,300,8",
            f"festius 2027,https://catalunyainfo.com/ca/festius/,2,100,2",
        ])
        rows, merged = A.load_gsc(p)
        self.assertEqual(len(rows), 1)
        self.assertEqual(merged, 2)
        r = rows[0]
        self.assertEqual(r["page"], f"{H}/ca/festius/")
        self.assertEqual((r["clicks"], r["impressions"]), (12, 500))
        # impression-weighted: (4*100 + 8*300 + 2*100) / 500 = 6.0
        self.assertAlmostEqual(r["position"], 6.0)

    def test_page_file_merges_fragments(self):
        fx = Fixture()
        p = fx.csv("p.csv", PG, [f"{H}/ca/zbe/,5,50,3", f"{H}/ca/zbe/#girona,5,150,7"])
        pages, merged = A.load_pages(p)
        self.assertEqual(merged, 1)
        self.assertEqual(pages[f"{H}/ca/zbe/"]["clicks"], 10)
        self.assertAlmostEqual(pages[f"{H}/ca/zbe/"]["position"], 6.0)


class Cannibalisation(unittest.TestCase):
    def rows(self, pages):
        return [{"query": "bona castanyada 2026x", "page": p, "clicks": c, "impressions": i, "position": 5}
                for p, c, i in pages]

    def test_locale_pair_is_not_cannibal(self):
        rows = self.rows([(f"{H}/ca/tradicions/castanyada-catalunya/", 10, 500),
                          (f"{H}/es/tradiciones/castanyada-cataluna/", 10, 500)])
        out, pairs = A.cannibalisation(rows, AS_OF, [])
        self.assertEqual(out, [])
        self.assertEqual(pairs, 1)

    def test_same_locale_rivals_are_cannibal(self):
        rows = self.rows([(f"{H}/ca/fires-de-nadal/", 10, 500),
                          (f"{H}/ca/tradicions/mercats-de-nadal-catalunya/", 8, 400),
                          (f"{H}/es/mercados-navidad/", 9, 400)])
        out, _ = A.cannibalisation(rows, AS_OF, [])
        self.assertEqual(len(out), 1)
        self.assertEqual(len(out[0]["pages"]), 2)
        self.assertTrue(all("/ca/" in p for p in out[0]["pages"]))

    def test_hreflang_file_overrides_heuristic(self):
        rows = self.rows([(f"{H}/ca/a/", 10, 500), (f"{H}/es/b/", 10, 500)])
        # Declared alternates: not rivals.
        out, _ = A.cannibalisation(rows, AS_OF, [], {"/ca/a/": 0, "/es/b/": 0})
        self.assertEqual(out, [])
        # Not alternates of each other: rivals even across languages.
        out, _ = A.cannibalisation(rows, AS_OF, [], {"/ca/a/": 0, "/es/b/": 1})
        self.assertEqual(len(out), 1)


class PageLevel(unittest.TestCase):
    def test_hub_share_uses_page_level_and_coverage_warns(self):
        fx = Fixture()
        cur = fx.csv("c.csv", QP, [f"pvpc,{H}/ca/preu-llum/,10,100,2",
                                   f"tradicions,{H}/ca/tradicions/x/,90,900,2"])
        prev = fx.csv("p.csv", QP, [f"pvpc,{H}/ca/preu-llum/,10,100,2"])
        pc = fx.csv("pc.csv", PG, [f"{H}/ca/preu-llum/,800,8000,2", f"{H}/ca/tradicions/x/,200,2000,2"])
        pp = fx.csv("pp.csv", PG, [f"{H}/ca/preu-llum/,900,9000,2"])
        totals = fx.csv("t.csv", "period,start,end,clicks_total", ["actual,a,b,1000", "anterior,a,b,900"])
        hubs = fx.csv("hubs.txt", "# hubs", [f"{H}/ca/preu-llum/", f"#{H}/ca/tradicions/"])
        res = A.analyse(fx.args(current=cur, previous=prev, pages_current=pc, pages_previous=pp,
                                totals=totals, hubs=hubs, as_of="2026-11-29"))
        self.assertAlmostEqual(res["hub_share"], 0.8)        # page level: 800 / 1000
        self.assertAlmostEqual(res["hub_share_query"], 0.1)  # query level: 10 / 100
        self.assertAlmostEqual(res["coverage"]["consulta+pàgina actual"]["share"], 0.1)
        self.assertAlmostEqual(res["coverage"]["pàgina actual"]["share"], 1.0)
        warned = " ".join(res["warnings"])
        self.assertIn("consulta+pàgina actual: cobertura 10.0%", warned)
        self.assertNotIn("pàgina actual: cobertura", warned.replace("consulta+pàgina actual", ""))
        self.assertTrue(res["prev_reliable"])
        # decay comes from the page files: 900 -> 800 is -11%, not a decay
        self.assertEqual(res["decay"], [])

    def test_small_previous_period_flags_decay_unreliable(self):
        fx = Fixture()
        cur = fx.csv("c.csv", QP, [f"a,{H}/ca/a/,100,1000,3"])
        prev = fx.csv("p.csv", QP, [f"a,{H}/ca/a/,20,200,3"])
        res = A.analyse(fx.args(current=cur, previous=prev, as_of="2026-11-29"))
        self.assertFalse(res["prev_reliable"])
        self.assertIn("NO FIABLE", A.render(res))


class Expired(unittest.TestCase):
    def test_dates_and_events(self):
        ev = [(dt.date(2026, 11, 29), "how to vote")]
        self.assertTrue(A.expired("vaga 26 de novembre", AS_OF))
        self.assertTrue(A.expired("huelga 17N renfe", AS_OF))
        self.assertTrue(A.expired("/es/guias/huelga-general-11-noviembre-sevilla/", AS_OF))
        self.assertFalse(A.expired("pont de la purissima 8 de desembre", AS_OF))
        self.assertFalse(A.expired("/es/festivos/2027/dia/1-marzo/", AS_OF))
        self.assertFalse(A.expired("how to vote catalonia", AS_OF, ev))            # the event day itself
        self.assertTrue(A.expired("how to vote catalonia", dt.date(2026, 11, 30), ev))
        self.assertFalse(A.expired("how to voter", dt.date(2026, 11, 30), ev))      # whole words only
        # January audit: "26 de noviembre" without year is last November, still past.
        self.assertTrue(A.expired("vaga 26 de noviembre", dt.date(2027, 1, 10)))

    def test_expired_rows_leave_striking_distance(self):
        rows = [{"query": "vaga 26 novembre", "page": f"{H}/ca/guies/vaga-26-novembre/", "clicks": 1,
                 "impressions": 1000, "position": 6},
                {"query": "festius 2027", "page": f"{H}/ca/festius/", "clicks": 1, "impressions": 1000,
                 "position": 6}]
        live, old = A.striking_distance(rows, {"1-3": 0.06}, AS_OF, [])
        self.assertEqual([r["query"] for r in live], ["festius 2027"])
        self.assertEqual([r["query"] for r in old], ["vaga 26 novembre"])


class Baseline(unittest.TestCase):
    def test_baseline_and_fast_signal(self):
        fx = Fixture()
        days = [(dt.date(2026, 11, 1) + dt.timedelta(days=i)) for i in range(28)]
        sessions = [1000] * 20 + [5000, 400, 400, 400, 5000, 400, 400, 400]
        p = fx.csv("ga4.csv", "date,sessions", [f"{d},{s}" for d, s in zip(days, sessions)])
        b = A.baseline(p)
        self.assertEqual(b["peak_days"], 2)
        self.assertEqual(b["baseline"], 1000)
        self.assertEqual(b["fast"], 400)
        self.assertEqual(len(b["fast_days"]), 7)


class EndToEnd(unittest.TestCase):
    def test_main_writes_report(self):
        fx = Fixture()
        cur = fx.csv("c.csv", QP, [f"festius 2027,{H}/ca/festius/,1,1000,6"])
        prev = fx.csv("p.csv", QP, [f"festius 2027,{H}/ca/festius/,1,1000,6"])
        out = os.path.join(fx.dir.name, "out.md")
        with contextlib.redirect_stdout(io.StringIO()):
            A.main(["--current", cur, "--previous", prev, "--as-of", "2026-11-29", "--out", out])
        with open(out, encoding="utf-8") as f:
            md = f.read()
        self.assertIn("## Cobertura de les dades", md)
        self.assertIn("festius 2027", md)


if __name__ == "__main__":
    unittest.main()
