"""Tests for adsense_trend.py (stdlib only).

Run:  python3 -I -m unittest discover -s scripts/tests -v
"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import adsense_trend as T  # noqa: E402


def day(d, pv, clicks):
    return {"DATE": d, "PAGE_VIEWS": str(pv), "CLICKS": str(clicks), "ESTIMATED_EARNINGS": "1"}


class CtrAlert(unittest.TestCase):
    def test_sustained_rise_with_flat_traffic_alerts(self):
        # The 24-28 Nov 2026 series: partial first day, then 2.26% -> 3.10% with page views falling.
        rows = [day("2026-11-24", 569, 2), day("2026-11-25", 1949, 44), day("2026-11-26", 1175, 31),
                day("2026-11-27", 1178, 33), day("2026-11-28", 1482, 46)]
        al = T.ctr_alert(T.daily(rows))
        self.assertIsNotNone(al)
        self.assertEqual((al[0], al[1]), ("2026-11-25", "2026-11-28"))

    def test_rise_with_traffic_growth_does_not_alert(self):
        rows = [day("2026-12-01", 1000, 20), day("2026-12-02", 1500, 33), day("2026-12-03", 2000, 48),
                day("2026-12-04", 3000, 78)]
        self.assertIsNone(T.ctr_alert(T.daily(rows)))

    def test_two_day_rise_is_not_enough(self):
        rows = [day("2026-12-01", 1000, 30), day("2026-12-02", 1000, 20), day("2026-12-03", 1000, 25),
                day("2026-12-04", 1000, 30)]
        self.assertIsNone(T.ctr_alert(T.daily(rows)))


if __name__ == "__main__":
    unittest.main()
