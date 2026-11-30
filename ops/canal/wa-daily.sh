#!/bin/bash
# Nightly WhatsApp-channel post (owner, 30 Nov 2026). Run by the system timer ci-wa-daily at 00:05.
# 1) verified facts of the day -> 2) a small agent writes a varied post -> 3) the checker accepts it
# or falls back to the deterministic post -> 4) the post lands in OUT, shown on /canal/<token>/.
set -u
REPO=/home/claude/catinfov2
OUT=${WA_DAILY_DIR:-/srv/catalunyainfo/live/canal}
DAY=${WA_DAY:-$(TZ=Europe/Madrid date +%F)}
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
cd "$REPO" || exit 1

node --experimental-strip-types --import ./tests/register-alias.mjs scripts/wa-daily-input.ts "$DAY" "$OUT" > "$WORK/facts.json" 2>"$WORK/input.err" || { echo "facts failed: $(tail -3 "$WORK/input.err")"; exit 1; }

{ echo "FETS D'AVUI (JSON):"; cat "$WORK/facts.json"; } | timeout 180 claude -p --model claude-sonnet-5-5 --tools "" \
  --system-prompt-file ops/canal/prompt.md > "$WORK/draft.txt" 2>"$WORK/agent.err"
echo "agent exit $?"

python3 -I scripts/wa_daily_check.py "$WORK/facts.json" "$WORK/draft.txt" > "$WORK/post.txt" 2>"$WORK/check.err"
rc=$?
if [ $rc -ne 0 ]; then
  # One retry, with the checker's reasons and the rejected draft.
  { echo "FETS D'AVUI (JSON):"; cat "$WORK/facts.json"; echo; echo "El teu esborrany anterior s'ha rebutjat per: $(cat "$WORK/check.err")"; echo "Esborrany rebutjat:"; cat "$WORK/draft.txt"; echo; echo "Torna'l a escriure complint TOTES les regles i sense repetir cap línia de history."; } \
    | timeout 180 claude -p --model claude-sonnet-5-5 --tools "" --system-prompt-file ops/canal/prompt.md > "$WORK/draft.txt" 2>>"$WORK/agent.err"
  python3 -I scripts/wa_daily_check.py "$WORK/facts.json" "$WORK/draft.txt" > "$WORK/post.txt" 2>"$WORK/check.err"
  rc=$?
  echo "retry: $rc"
fi
[ $rc -eq 0 ] && echo "agent post accepted" || echo "fallback: $(cat "$WORK/check.err")"

mkdir -p "$OUT"
install -m 644 "$WORK/post.txt" "$OUT/$DAY.txt"
printf '%s\n' "$([ $rc -eq 0 ] && echo agent || echo fallback) $(date -Is) $(cat "$WORK/check.err" 2>/dev/null)" > "$OUT/$DAY.meta"
chmod 644 "$OUT/$DAY.meta"
echo "wrote $OUT/$DAY.txt"
