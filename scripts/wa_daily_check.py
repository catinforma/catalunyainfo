#!/usr/bin/env python3
"""Check the nightly agent's WhatsApp post against its facts; print the post to publish.

Usage: wa_daily_check.py facts.json draft.txt > post.txt
Exit 0 with the agent's post (links tagged) when every rule holds, exit 3 with the
deterministic fallback otherwise; the reasons go to stderr. Stdlib only.

Rules (ops/canal/prompt.md): header first; 4-7 lines; links only from the facts
(relative /ca/... paths, tagged here with the channel UTM); every number in the post
appears in the facts; no line copied from the last 14 posts; at most 2 emojis.
"""
import datetime as dt
import json
import re
import sys
import unicodedata

UTM = "utm_source=whatsapp&utm_medium=canal&utm_campaign={day}"
HOST = "https://www.catalunyainfo.com"
LINK = re.compile(r"(?<![\w/.])(/ca/[a-z0-9/-]+/)")


def emojis(text):
    return sum(1 for ch in text if unicodedata.category(ch) == "So")


def check(facts, draft):
    errors = []
    lines = [l.strip() for l in draft.strip().splitlines() if l.strip()]
    if not lines or lines[0] != facts["header"]:
        errors.append("la primera línia no és la capçalera")
    if not 4 <= len(lines) <= 7:
        errors.append(f"{len(lines)} línies (cal 4-7)")
    allowed = {p["path"] for p in facts["linkPool"]} | {d["path"] for d in facts.get("datedFacts", [])} | {"/ca/cap-de-setmana/"}
    if facts.get("mainLink"):
        allowed.add(facts["mainLink"]["path"])
    links = LINK.findall(draft)
    if not links:
        errors.append("cap enllaç")
    for link in links:
        if link not in allowed:
            errors.append(f"enllaç no permès: {link}")
    if facts.get("mainLink") and facts["mainLink"]["path"] not in links:
        errors.append("falta l'enllaç principal del dia")
    if "http" in draft or "?" in "".join(links):
        errors.append("enllaç amb domini o paràmetres")
    source = json.dumps({k: v for k, v in facts.items() if k not in ("history", "fallback")}, ensure_ascii=False)
    for num in re.findall(r"\d+(?:[.,]\d+)?", "\n".join(lines[1:])):
        if num not in source:
            errors.append(f"xifra que no és als fets: {num}")
    old = {l.strip() for h in facts.get("history", []) for l in h["lines"][1:]}
    repeated = [l for l in lines[1:] if l in old]
    if len(repeated) > 1:  # one shared line (e.g. the next holiday) is fine; two or more is the same post again
        errors.append(f"línies repetides d'altres dies: {len(repeated)}")
    # "Avui no és festiu" only when a holiday is within 2 days (prompt rule 5): otherwise it is the same empty line every day.
    if any(l.startswith("Avui no és festiu") for l in lines[1:]):
        day = dt.date.fromisoformat(facts["date"])
        soon = [u for u in facts.get("upcoming14", []) if (dt.date.fromisoformat(u["date"]) - day).days <= 2 and any("festiu" in f or "festa local" in f for f in u["facts"])]
        if not soon:
            errors.append("«Avui no és festiu» sense cap festiu en els propers 2 dies")
    if emojis(draft) > 2:
        errors.append(f"{emojis(draft)} emojis (màxim 2)")
    return errors, lines


def tag(lines, day):
    q = UTM.format(day=day)
    return "\n".join(LINK.sub(lambda m: f"{HOST}{m.group(1)}?{q}", l) for l in lines)


def main():
    facts = json.load(open(sys.argv[1], encoding="utf-8"))
    try:
        draft = open(sys.argv[2], encoding="utf-8").read()
    except OSError:
        draft = ""
    errors, lines = check(facts, draft)
    if errors:
        print("REBUTJAT: " + "; ".join(errors), file=sys.stderr)
        print(facts["fallback"])
        sys.exit(3)
    print(tag(lines, facts["date"]))


if __name__ == "__main__":
    main()
