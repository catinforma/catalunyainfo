#!/usr/bin/env bash
# Publish (or correct) one approved service-news piece, without a deploy.
#   sudo -u deploy bash /srv/catalunyainfo/current/ops/vps/news-publish.sh <id>
#   sudo -u deploy bash /srv/catalunyainfo/current/ops/vps/news-publish.sh --check <id>
# Only after the owner's «ok» in chat (docs/NEWS_RUNBOOK.md). Reads
# $NEWS_DRAFTS_DIR/<id>.json (default /srv/catalunyainfo/live/news-drafts) on
# the server side; this script only names the id. Same secret handling as
# publish.sh: CRON_SECRET through the deploy user's sudo rule, sent to curl on
# stdin, never on a command line, never printed. Idempotent: running it twice
# publishes the same piece with the same publication time.
set -Eeuo pipefail
action=publish
id=
# --check is accepted before or after the id (4 Dec 2026: "<id> --check" used to
# publish for real because only the first argument was looked at).
for arg in "$@"; do
  case $arg in
    --check) action=check ;;
    -*) echo "unknown option: $arg" >&2; exit 1 ;;
    *) [[ -z $id ]] || { echo "only one id" >&2; exit 1; }; id=$arg ;;
  esac
done
[[ $id =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || { echo "usage: news-publish.sh [--check] <id>   (id: lowercase, digits, hyphens)" >&2; exit 1; }
secret=$(sudo -n cat /srv/catalunyainfo/shared/.env.production | sed -n 's/^CRON_SECRET=//p' | head -1)
[[ -n $secret ]] || { echo "CRON_SECRET missing in the env file" >&2; exit 1; }
out=$(mktemp /tmp/news-"$id".XXXXXX.json)
code=$(printf 'Authorization: Bearer %s\n' "$secret" |
  curl --silent --output "$out" --write-out '%{http_code}' \
    --max-time 120 --request POST --header @- \
    --header 'Host: www.catalunyainfo.com' --header 'X-Forwarded-Proto: https' \
    "http://127.0.0.1:3000/api/admin/news/?id=$id&action=$action")
unset secret
echo "$action $id -> HTTP $code"
jq -r '
  "ok=\(.ok) kind=\(.kind // "-")",
  (.piecePaths // [] | map("  https://www.catalunyainfo.com\(.)/") | .[]),
  (if .indexNow then "  indexNow: \(.indexNow.status // "no answer") (\(.indexNow.submitted) URL)" else empty end),
  (if .cdnPurge then "  cdnPurge: \(.cdnPurge | tostring)" else empty end),
  (.errors // [] | map("  ERROR \(.)") | .[]),
  (.warnings // [] | map("  avís  \(.)") | .[])
' "$out" 2>/dev/null || cat "$out"
rm -f "$out"
[[ $code == 200 ]]
