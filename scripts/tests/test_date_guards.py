"""Tests for date_guards.py (stdlib only).

Run:  python3 -I -m unittest discover -s scripts/tests -v
"""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import date_guards as G  # noqa: E402


class DateGuards(unittest.TestCase):
    def test_scan(self):
        with tempfile.TemporaryDirectory() as root:
            os.makedirs(os.path.join(root, "src"))
            os.makedirs(os.path.join(root, "tests"))
            with open(os.path.join(root, "src", "a.ts"), "w", encoding="utf-8") as f:
                f.write('export const FAIRS_REREAD_BY = "2026-12-03";\n'
                        'export const FAIRS_READ = "2026-11-20";\n'
                        'export const STRIKES_AS_OF: string = "2026-11-27";\n'
                        'export const STRIKES_MAX_AGE_DAYS = 4;\n')
            with open(os.path.join(root, "tests", "b.test.ts"), "w", encoding="utf-8") as f:
                f.write('assert.ok(new Date().toISOString().slice(0, 10) <= "2026-12-31", "retire");\n')
            found = {(d, n) for d, n, _ in G.scan(root)}
        self.assertIn(("2026-12-03", "FAIRS_REREAD_BY"), found)
        self.assertIn(("2026-12-01", "STRIKES_AS_OF + 4 dies"), found)
        self.assertIn(("2026-12-31", "(data literal al test)"), found)
        self.assertNotIn("FAIRS_READ", {n for _, n in found})

    def test_own_fixtures_are_not_guards(self):
        with tempfile.TemporaryDirectory() as root:
            os.makedirs(os.path.join(root, "scripts", "tests"))
            line = "'export const FAIRS_REREAD_BY = \"2026-12-03\";'\n"
            for name in ("test_date_guards.py", "test_other.py"):
                with open(os.path.join(root, "scripts", "tests", name), "w", encoding="utf-8") as f:
                    f.write(line)
            where = [g[2] for g in G.scan(root) if g[1] == "FAIRS_REREAD_BY"]
            self.assertEqual([os.path.join("scripts", "tests", "test_other.py") + ":1"], where)


if __name__ == "__main__":
    unittest.main()
