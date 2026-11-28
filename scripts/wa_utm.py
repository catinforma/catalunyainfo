#!/usr/bin/env python3
"""Tag every catalunyainfo.com link in a WhatsApp channel message with UTM parameters.

  utm_source=whatsapp&utm_medium=canal&utm_campaign=YYYY-MM-DD (today, Europe/Madrid)

Usage:
  python3 scripts/wa_utm.py < missatge.txt          # whole message in, tagged message out
  python3 scripts/wa_utm.py https://www.catalunyainfo.com/ca/...   # single URLs
  --date 2026-12-01   use another campaign date (e.g. a message scheduled for tomorrow)

Rules: only catalunyainfo.com links are touched; existing utm_* are replaced; other query
parameters and #fragments are kept; links to other sites are left as they are.
"""
import argparse
import datetime as dt
import re
import sys
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from zoneinfo import ZoneInfo

URL_RE = re.compile(r"https?://[^\s<>\"')\]]+")
HOSTS = {"catalunyainfo.com", "www.catalunyainfo.com"}
TRAILING = ".,;:!?…»"


def tag(url, campaign):
    tail = ""
    while url and url[-1] in TRAILING:  # keep sentence punctuation out of the link
        tail, url = url[-1] + tail, url[:-1]
    parts = urlsplit(url)
    if parts.hostname not in HOSTS:
        return url + tail
    query = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True) if not k.startswith("utm_")]
    query += [("utm_source", "whatsapp"), ("utm_medium", "canal"), ("utm_campaign", campaign)]
    return urlunsplit((parts.scheme, parts.netloc, parts.path or "/", urlencode(query), parts.fragment)) + tail


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("urls", nargs="*")
    ap.add_argument("--date", help="campaign date YYYY-MM-DD (default: today in Europe/Madrid)")
    a = ap.parse_args()
    campaign = a.date or dt.datetime.now(ZoneInfo("Europe/Madrid")).date().isoformat()
    dt.date.fromisoformat(campaign)  # fail fast on a bad date
    if a.urls:
        print("\n".join(tag(u, campaign) for u in a.urls))
    else:
        sys.stdout.write(URL_RE.sub(lambda m: tag(m.group(0), campaign), sys.stdin.read()))


if __name__ == "__main__":
    main()
