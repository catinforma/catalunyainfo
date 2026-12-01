#!/usr/bin/env python3
"""List the repo's date guards that expire soon (the daily calendar's "re-read" list).

A date guard is a test that starts failing on a given day so that dated content gets re-read
(grep tests/ for REREAD_BY / AS_OF). This finds, without running any test:
  1. dated constants:  FOO_REREAD_BY = "2026-12-02", BAR_UNTIL = "...", BAZ_RECHECK_BY, *_REMOVE_BY,
     *_REVIEW_BY, *_EXPIRES ... in src/, tests/ and scripts/ (.ts .tsx .mjs .js .py)
  2. FOO_AS_OF = "2026-11-27" paired with FOO_MAX_AGE_DAYS / FOO_STALE_DAYS / FOO_RECHECK_DAYS = N
     (expires AS_OF + N)
  3. literal dates compared with the clock inside tests/ (Date.now(), today(), new Date())

  python3 date_guards.py [--root .] [--days 7] [--as-of 2026-11-29]

Prints the guards that expire on or before as-of + days (expired ones first), with file:line.
Guards computed in code (addDays(X, Y) with X from another constant) are not resolved: they
still fail in the test run, so the head's test run remains the safety net. Stdlib only.
"""
import argparse
import datetime as dt
import os
import re

EXT = (".ts", ".tsx", ".mjs", ".js", ".py")
DIRS = ("src", "tests", "scripts")
DATE = r"[\"'](20\d\d-\d\d-\d\d)[\"']"
# Names that mean "until": *_BY, *_UNTIL, *_DEADLINE, *_EXPIRES, NEXT_REVIEW. Read dates (*_READ, *_REREAD,
# *_AS_OF, *_VERIFIED) are the day something was read, not a deadline, and are skipped.
GUARD = re.compile(r"\b([A-Z][A-Z0-9_]*(?:_BY|_UNTIL|_DEADLINE|_EXPIRES?|_EXPIRY|_NEXT_REVIEW)|NEXT_REVIEW)"
                   r"\s*(?::\s*[\w<>\[\] |\"']+)?\s*=\s*" + DATE)
AS_OF = re.compile(r"\b([A-Z][A-Z0-9_]*)_AS_OF\s*(?::\s*\w+)?\s*=\s*" + DATE)
AGE = re.compile(r"\b([A-Z][A-Z0-9_]*?)_(?:MAX_AGE|STALE)(?:_DAYS)?\s*(?::\s*\w+)?\s*=\s*(\d+)\b")
SELF = os.path.abspath(__file__)
CLOCK = re.compile(r"Date\.now\(|today\(\)|new Date\(\)")
LITERAL = re.compile(DATE)


def scan(root):
    guards, as_of, ages = [], {}, {}
    for d in DIRS:
        for base, dirs, files in os.walk(os.path.join(root, d)):
            dirs[:] = [x for x in dirs if x not in ("node_modules", "__pycache__", ".next")]
            for name in files:
                if not name.endswith(EXT):
                    continue
                path = os.path.join(base, name)
                # Its own unit test holds fixture guards (FAIRS_REREAD_BY...) that are not real.
                if os.path.abspath(path) == SELF or name in ("date_guards.py", "test_date_guards.py"):
                    continue
                rel = os.path.relpath(path, root)
                try:
                    with open(path, encoding="utf-8") as f:
                        lines = f.readlines()
                except (UnicodeDecodeError, OSError):
                    continue
                in_tests = rel.startswith("tests" + os.sep)
                for n, line in enumerate(lines, 1):
                    for m in GUARD.finditer(line):
                        guards.append((m.group(2), m.group(1), f"{rel}:{n}"))
                    for m in AS_OF.finditer(line):
                        as_of.setdefault(m.group(1), (m.group(2), f"{rel}:{n}"))
                    for m in AGE.finditer(line):
                        ages.setdefault(m.group(1), int(m.group(2)))
                    if in_tests and CLOCK.search(line) and not GUARD.search(line):
                        for m in LITERAL.finditer(line):
                            guards.append((m.group(1), "(data literal al test)", f"{rel}:{n}"))
    for prefix, days in ages.items():
        if prefix in as_of:
            d, where = as_of[prefix]
            end = dt.date.fromisoformat(d) + dt.timedelta(days=days)
            guards.append((str(end), f"{prefix}_AS_OF + {days} dies", where))
    seen, out = set(), []
    for g in guards:
        if (g[1], g[2]) not in seen:
            seen.add((g[1], g[2]))
            out.append(g)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", default=".")
    ap.add_argument("--days", type=int, default=7)
    ap.add_argument("--as-of", default=str(dt.date.today()))
    a = ap.parse_args()
    as_of = dt.date.fromisoformat(a.as_of)
    limit = as_of + dt.timedelta(days=a.days)
    rows = []
    for d, name, where in scan(a.root):
        try:
            day = dt.date.fromisoformat(d)
        except ValueError:
            continue
        if day <= limit:
            rows.append((day, name, where))
    rows.sort()
    if not rows:
        print(f"Cap guarda de data venç fins al {limit}.")
        return
    print(f"Guardes de data que vencen fins al {limit} (avui {as_of}):\n")
    print("| Venç | Dies | Guarda | On |")
    print("| --- | --- | --- | --- |")
    for day, name, where in rows:
        left = (day - as_of).days
        when = "VENÇUDA (mira si el test ja està satisfet)" if left <= 0 else str(left)
        print(f"| {day} | {when} | {name} | {where} |")


if __name__ == "__main__":
    main()
