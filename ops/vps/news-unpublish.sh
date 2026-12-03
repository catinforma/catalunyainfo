#!/usr/bin/env bash
# Withdraw a published service-news piece: it leaves every listing, sitemap,
# feed and its hub's line, and its URLs answer 301 to the hub. Only for a
# piece that a correction cannot fix (docs/NEWS_RUNBOOK.md, "Corrections");
# for a wrong fact, add a correction note to the draft and run
# news-publish.sh again instead. The reason is kept in the ledger.
#   sudo -u deploy bash /srv/catalunyainfo/current/ops/vps/news-unpublish.sh <id> "<reason>"
set -Eeuo pipefail
id=${1:-}
note=${2:-}
[[ $id =~ ^[a-z0-9]+(-[a-z0-9]+)*$ && ${#note} -ge 10 ]] || { echo 'usage: news-unpublish.sh <id> "<reason, 10+ characters>"' >&2; exit 1; }
secret=$(sudo -n cat /srv/catalunyainfo/shared/.env.production | sed -n 's/^CRON_SECRET=//p' | head -1)
[[ -n $secret ]] || { echo "CRON_SECRET missing in the env file" >&2; exit 1; }
out=$(mktemp /tmp/news-"$id".XXXXXX.json)
body=$(jq -cn --arg note "$note" '{note: $note}')
code=$(printf 'Authorization: Bearer %s\n' "$secret" |
  curl --silent --output "$out" --write-out '%{http_code}' \
    --max-time 120 --request POST --header @- \
    --header 'Host: www.catalunyainfo.com' --header 'X-Forwarded-Proto: https' \
    --header 'Content-Type: application/json' --data "$body" \
    "http://127.0.0.1:3000/api/admin/news/?id=$id&action=withdraw")
unset secret
echo "withdraw $id -> HTTP $code"
jq -r '
  "ok=\(.ok)",
  (.piecePaths // [] | map("  https://www.catalunyainfo.com\(.)/  (301 to its hub)") | .[]),
  (.errors // [] | map("  ERROR \(.)") | .[]),
  (.warnings // [] | map("  avís  \(.)") | .[])
' "$out" 2>/dev/null || cat "$out"
rm -f "$out"
[[ $code == 200 ]]
