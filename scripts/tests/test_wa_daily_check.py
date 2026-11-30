"""Unit tests for scripts/wa_daily_check.py (python3 -I -m unittest discover -s scripts/tests)."""
import json, os, subprocess, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import wa_daily_check as w  # noqa: E402

FACTS = {
    "date": "2026-12-03", "header": "*Avui a Catalunya* · dijous 3 de desembre",
    "todayFacts": ["Continua la vaga indefinida de metges (Metges de Catalunya)."],
    "upcoming14": [{"date": "2026-12-08", "when": "dimarts 8 de desembre", "facts": ["festiu a tot Catalunya: la Immaculada"]}],
    "datedFacts": [{"date": "2026-12-05", "when": "dissabte 5 de desembre", "fact": "Fira del Pessebre a Olot", "path": "/ca/fires-de-nadal/olot/"}],
    "linkPool": [{"path": "/ca/avui/", "title": "Avui", "desc": "x", "seasonal": False}],
    "mainLink": None, "history": [{"date": "2026-12-02", "lines": ["*h*", "Dimarts 8 de desembre és festiu a tot Catalunya: la Immaculada.", "Línia vella"]}],
    "fallback": "FALLBACK",
}
GOOD = "\n".join([FACTS["header"], "Dissabte 5 de desembre, Fira del Pessebre a Olot.", "Dimarts 8 de desembre és festiu a tot Catalunya: la Immaculada.", "👉 /ca/fires-de-nadal/olot/"])


class Check(unittest.TestCase):
    def test_good_post_passes_and_links_are_tagged(self):
        errors, lines = w.check(FACTS, GOOD)
        self.assertEqual(errors, [])
        out = w.tag(lines, "2026-12-03")
        self.assertIn("https://www.catalunyainfo.com/ca/fires-de-nadal/olot/?utm_source=whatsapp&utm_medium=canal&utm_campaign=2026-12-03", out)

    def test_invented_number_is_rejected(self):
        errors, _ = w.check(FACTS, GOOD.replace("Olot.", "Olot, de 10 a 21 h."))
        self.assertTrue(any("xifra" in e for e in errors))

    def test_unknown_link_and_domain_are_rejected(self):
        errors, _ = w.check(FACTS, GOOD.replace("/ca/fires-de-nadal/olot/", "/ca/inventat/"))
        self.assertTrue(any("no permès" in e for e in errors))
        errors, _ = w.check(FACTS, GOOD + "\nhttps://example.com/")
        self.assertTrue(any("domini" in e for e in errors))

    def test_one_shared_line_ok_two_rejected(self):
        self.assertEqual(w.check(FACTS, GOOD)[0], [])
        f = dict(FACTS, history=[{"date": "x", "lines": ["*h*", "Dimarts 8 de desembre és festiu a tot Catalunya: la Immaculada.", "Dissabte 5 de desembre, Fira del Pessebre a Olot."]}])
        self.assertTrue(any("repetides" in e for e in w.check(f, GOOD)[0]))

    def test_shape_rules(self):
        self.assertTrue(any("capçalera" in e for e in w.check(FACTS, GOOD.replace(FACTS["header"], "Hola"))[0]))
        self.assertTrue(any("línies" in e for e in w.check(FACTS, FACTS["header"] + "\n👉 /ca/avui/")[0]))
        self.assertTrue(any("emojis" in e for e in w.check(FACTS, GOOD + " 🎄🎄🎄")[0]))

    def test_not_a_holiday_line_only_near_a_holiday(self):
        bad = GOOD.replace("Dissabte 5 de desembre, Fira del Pessebre a Olot.", "Avui no és festiu a Catalunya.")
        self.assertTrue(any("no és festiu" in e for e in w.check(FACTS, bad)[0]))
        near = dict(FACTS, date="2026-12-06", header=FACTS["header"])
        self.assertFalse(any("no és festiu" in e for e in w.check(near, bad)[0]))

    def test_cli_falls_back_on_rejection(self):
        with tempfile.TemporaryDirectory() as d:
            fj, dt = os.path.join(d, "f.json"), os.path.join(d, "d.txt")
            json.dump(FACTS, open(fj, "w"), ensure_ascii=False)
            open(dt, "w").write("tot malament")
            r = subprocess.run([sys.executable, "-I", os.path.join(os.path.dirname(HERE), "wa_daily_check.py"), fj, dt], capture_output=True, text=True)
            self.assertEqual(r.returncode, 3)
            self.assertEqual(r.stdout.strip(), "FALLBACK")


if __name__ == "__main__":
    unittest.main()
