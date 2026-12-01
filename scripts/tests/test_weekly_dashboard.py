"""Tests for weekly_dashboard.py (stdlib only: no Google libraries needed).

Run:  python3 -I -m unittest discover -s scripts/tests -v
"""
import datetime as dt
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import weekly_dashboard as W  # noqa: E402
from snapshot import url_family  # noqa: E402

# informes/base-inicial.md: GA4 organic sessions 2026-10-31 -> 2026-11-27, baseline 945 with 5 peaks.
BASE_SERIES = [187, 304, 884, 1039, 966, 1390, 977, 1001, 2091, 6435, 3678, 1352, 745, 1529, 584, 516, 995,
               1077, 1349, 1053, 602, 369, 589, 2401, 2202, 945, 556, 499]


def base_days():
    start = dt.date(2026, 10, 31)
    return [[str(start + dt.timedelta(days=i)), n] for i, n in enumerate(BASE_SERIES)]


class SourceGroups(unittest.TestCase):
    def test_grouping_of_the_13_3_baseline_sources(self):
        cases = {
            ("google", "organic"): "google", ("google", "cpc"): "google", ("www.google.es", "referral"): "google",
            ("bing", "organic"): "other_search", ("es.search.yahoo.com", "referral"): "other_search",
            ("ecosia.org", "organic"): "other_search", ("duckduckgo", "organic"): "other_search",
            ("search.brave.com", "referral"): "other_search", ("qwant.com", "organic"): "other_search",
            ("search.lilo.org", "referral"): "other_search", ("cn.bing.com", "referral"): "other_search",
            ("(direct)", "(none)"): "direct",
            ("chatgpt.com", "ai-assistant"): "ai", ("chatgpt.com", "referral"): "ai", ("openai", "organic"): "ai",
            ("gemini.google.com", "ai-assistant"): "ai", ("perplexity", "(not set)"): "ai", ("duck.ai", "referral"): "ai",
            ("whatsapp", "canal"): "share", ("share", "native"): "share", ("share", "copy"): "share",
            ("native", "share"): "share", ("facebook", "share"): "share",
            ("(not set)", "(not set)"): "other", ("facebook.com", "referral"): "other",
            ("datasetsearch.research.google.com", "referral"): "other",
            ("teams.public.onecdn.static.microsoft", "referral"): "other",
        }
        for (s, m), want in cases.items():
            self.assertEqual(W.source_group(s, m), want, (s, m))

    def test_group_sums_equal_row_sum_and_every_group_is_present(self):
        rows = [["google", "organic", 100, 120], ["bing", "organic", 10, 11], ["(direct)", "(none)", 5, 6],
                ["whatsapp", "canal", 3, 4], ["x.com", "referral", 2, 2]]
        g = W.group_sessions(rows)
        self.assertEqual(set(g), {k for k, _ in W.GROUPS})
        self.assertEqual(sum(g.values()), 120)
        self.assertEqual(g["ai"], 0)
        self.assertTrue(W.is_whatsapp("whatsapp", "canal"))
        self.assertFalse(W.is_whatsapp("share", "copy"))


class Families(unittest.TestCase):
    def test_gsc_url_and_ga4_path_give_the_same_family(self):
        self.assertEqual(url_family("https://www.catalunyainfo.com/ca/festius/dia/2026-12-08/"), "/ca/festius/dia/")
        self.assertEqual(W.family_of("/ca/festius/dia/2026-12-08"), "/ca/festius/dia/")
        self.assertEqual(W.family_of("https://www.catalunyainfo.com/es/guias/huelga-x/#faq"), "/es/guias/")
        self.assertEqual(W.family_of("https://www.catalunyainfo.com/"), "/")
        self.assertEqual(W.family_of("(not set)"), "(sense pàgina)")

    def test_gsc_families_dedupe_fragments_and_weight_position(self):
        h = "https://www.catalunyainfo.com"
        fam = W.gsc_families([[h + "/es/guias/a/", 10, 100, 2.0], [h + "/es/guias/a/#faq", 2, 100, 6.0],
                              [h + "/es/guias/b/", 0, 200, 9.0], [h + "/ca/guies/c/", 1, 10, 3.0]])
        g = fam["/es/guias/"]
        self.assertEqual((g["pages"], g["clicks"], g["impressions"]), (2, 12, 400))
        self.assertAlmostEqual(g["pos_w"] / g["impressions"], (200 + 600 + 1800) / 400)
        self.assertEqual(sum(f["clicks"] for f in fam.values()), 13)

    def test_ga_families(self):
        self.assertEqual(W.ga_families([["/es/guias/a", "4"], ["/es/guias/b", 1], ["(not set)", 2]]),
                         {"/es/guias/": 5, "(sense pàgina)": 2})


class Ratios(unittest.TestCase):
    def test_gap_beyond_25_percent_flags(self):
        self.assertEqual(W.ratio(75, 100), (0.75, False))
        r, bad = W.ratio(58, 100)
        self.assertTrue(bad)
        self.assertTrue(W.ratio(126, 100)[1])
        self.assertEqual(W.ratio(10, 0), (None, False))


class AdFormats(unittest.TestCase):
    def test_vignette_and_anchor_limits(self):
        rows = [
            # informes/2026-12-01-adsense-formats.md: 29/11 vignette 7.3% on 970 impressions -> alert;
            # 30/11 10.2% on 49 impressions -> too few impressions.
            {"DATE": "2026-11-29", "AD_FORMAT_NAME": "Vignette", "IMPRESSIONS": "970", "CLICKS": "71"},
            {"DATE": "2026-11-30", "AD_FORMAT_NAME": "Vignette", "IMPRESSIONS": "49", "CLICKS": "5"},
            {"DATE": "2026-11-30", "AD_FORMAT_NAME": "Anchor", "IMPRESSIONS": "1000", "CLICKS": "31"},
            {"DATE": "2026-11-28", "AD_FORMAT_NAME": "Anchor", "IMPRESSIONS": "1000", "CLICKS": "30"},
            {"DATE": "2026-11-30", "AD_FORMAT_NAME": "In-page", "IMPRESSIONS": "5000", "CLICKS": "400"},
        ]
        al = W.format_alerts(rows)
        self.assertEqual([(d, f) for d, f, _, _ in al], [("2026-11-29", "Vignette"), ("2026-11-30", "Anchor")])

    def test_formats_total(self):
        rows = [{"AD_FORMAT_NAME": "Anchor", "ESTIMATED_EARNINGS": "1.5", "IMPRESSIONS": "10", "CLICKS": "1"},
                {"AD_FORMAT_NAME": "Anchor", "ESTIMATED_EARNINGS": "0,5", "IMPRESSIONS": "5", "CLICKS": "0"}]
        self.assertEqual(W.formats_total(rows), {"Anchor": {"earnings": 2.0, "impressions": 15.0, "clicks": 1.0}})


class Baseline(unittest.TestCase):
    def test_same_number_as_the_initial_baseline(self):
        b = W.base_from_days(base_days())
        self.assertEqual(b["baseline"], 945)
        self.assertEqual(b["peak_days"], 5)
        self.assertEqual(b["peaks"], ["2026-11-08", "2026-11-09", "2026-11-10", "2026-11-23", "2026-11-24"])

    def test_too_few_days(self):
        self.assertIsNone(W.base_from_days(base_days()[:10]))
        self.assertIsNone(W.base_from_days([]))


class Windows(unittest.TestCase):
    def test_monday_windows(self):
        w = W.windows(dt.date(2026, 12, 7))  # a Monday
        self.assertEqual(w["ga_week"], (dt.date(2026, 11, 30), dt.date(2026, 12, 6)))
        self.assertEqual(w["gsc_week"], (dt.date(2026, 11, 28), dt.date(2026, 12, 4)))
        self.assertEqual(w["gsc_prev"], (dt.date(2026, 11, 21), dt.date(2026, 11, 27)))
        self.assertEqual(w["ads_week"], w["ga_week"])

    def test_adsense_never_before_first_day(self):
        w = W.windows(dt.date(2026, 11, 26))
        self.assertEqual(w["ads_week"][0], dt.date(2026, 11, 24))
        self.assertGreater(w["ads_prev"][0], w["ads_prev"][1])  # empty: no previous AdSense week


def sample_data():
    h = "https://www.catalunyainfo.com"
    wins = {k: [str(a), str(b)] for k, (a, b) in W.windows(dt.date(2026, 12, 7)).items()}
    days = [{"DATE": f"2026-12-0{i}", "ESTIMATED_EARNINGS": "2.00", "PAGE_VIEWS": "1000", "CLICKS": "20",
             "IMPRESSIONS": "4000"} for i in range(1, 7)] + [
            {"DATE": "2026-11-30", "ESTIMATED_EARNINGS": "2.00", "PAGE_VIEWS": "1000", "CLICKS": "20",
             "IMPRESSIONS": "4000"}]
    fmts = [{"DATE": d["DATE"], "AD_FORMAT_NAME": "Anchor", "ESTIMATED_EARNINGS": "2.00", "IMPRESSIONS": "500",
             "CLICKS": "20"} for d in days]
    return {
        "date": "2026-12-07", "windows": wins, "errors": {},
        "ga4": {
            "ga_week": {"sources": [["google", "organic", 900, 1000], ["(direct)", "(none)", 100, 150]],
                        "total": [1000, 1150]},
            "ga_prev": {"sources": [["google", "organic", 800, 900]], "total": [800, 900]},
            "organic_daily": base_days(), "total_daily": base_days(),
            "google_gsc_week": 500, "google_gsc_prev": 450,
            "google_landing": [["/es/guias/a", 400], ["/ca/guies/b", 100]],
        },
        "gsc": {
            "gsc_week": {"total": [1000, 20000, 7.0],
                         "pages": [[h + "/es/guias/a/", 800, 15000, 6.0], [h + "/ca/guies/b/", 200, 5000, 8.0]]},
            "gsc_prev": {"total": [900, 18000, 7.5], "pages": [[h + "/es/guias/a/", 900, 18000, 7.5]]},
        },
        "adsense": {"daily": days, "formats": fmts, "source": "API",
                    "totals": {"ESTIMATED_EARNINGS": "14.00", "PAGE_VIEWS": "7000", "PAGE_VIEWS_RPM": "2.00"}},
    }


class Render(unittest.TestCase):
    def test_report_totals_checks_and_alerts(self):
        md, s = W.render(sample_data(), prev={"base": 1000, "fast": 600})
        self.assertEqual(s["checks_failed"], 0, md)
        self.assertEqual(s["sessions"], 1000)
        self.assertEqual(s["groups"]["google"], 900)
        self.assertAlmostEqual(s["page_rpm"], 2.0)
        self.assertAlmostEqual(s["ratio"], 0.5)
        self.assertIn("**Trànsit base (objectiu 10.000):** 945 sessions", md)
        self.assertIn("1,15 pàgines per sessió", md)
        self.assertIn("GA4 vs Search Console: ràtio 0,50", md)  # 500 / 1000 -> flagged
        self.assertIn("/es/guias/ (0,50)", md)
        self.assertIn("RPM de pàgina 2,00 €", md)
        self.assertIn("| Anchor | 3.500 | 140 | 4,00% |", md)
        self.assertIn("AdSense Anchor el 2026-11-30", md)  # 4% > 3% with 500 impressions
        self.assertNotIn("cau més d'un 20%", md)  # 945 vs 1000 is -5.5%

    def test_failed_cross_check_becomes_an_alert(self):
        d = sample_data()
        d["adsense"]["totals"]["ESTIMATED_EARNINGS"] = "20.00"
        md, s = W.render(d)
        self.assertEqual(s["checks_failed"], 1)
        self.assertIn("Comprovació que no quadra: AdSense ingressos: suma de dies", md)

    def test_missing_sources_are_reported_not_estimated(self):
        d = sample_data()
        for k in ("ga4", "gsc", "adsense"):
            del d[k]
            d["errors"][k] = "RefreshError: token"
        md, s = W.render(d)
        self.assertIn("Sense dades de GA4", md)
        self.assertIn("No s'estima l'RPM", md)
        self.assertNotIn("page_rpm", s)

    def test_baseline_drop_alert(self):
        md, _ = W.render(sample_data(), prev={"base": 1300})
        self.assertIn("cau més d'un 20%", md)


if __name__ == "__main__":
    unittest.main()
