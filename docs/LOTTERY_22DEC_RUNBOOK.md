# Runbook for the head: Lotería de Navidad (22 Dec 2026), La Grossa (31 Dec), El Niño (6 Jan 2027)

Written 2 Dec 2026 (worker 26A). It is the **order of work** for the head. The
detailed procedures stay where they already are, and this file points to them:

- `docs/GORDO_NAVIDAD_RUNBOOK.md`: the Christmas snapshot, the live feed, the
  one-off setup, roll back.
- `docs/GROSSA_NINO_RUNBOOK.md`: La Grossa and El Niño.
- `docs/HIGH_TRAFFIC_RUNBOOK.md` §4 and §7: Cloudflare levers and caching.

Code: `scripts/gordo-snapshot.py` (`fetch`, `build`, `check`, `catalonia`,
`guide`, `programme`), `src/lib/programmatic/lottery-live/` (feed.ts reads
`$LOTTERY_LIVE_DIR`, default `/srv/catalunyainfo/live/lottery/`),
`src/lib/programmatic/{lottery-check,grossa-check,nino-check,gordo}/`.

All times are Madrid time.

## 0. The one idea

**Numbers never need a deploy.** Write a validated file to
`/srv/catalunyainfo/live/lottery/{navidad,grossa,nino}.json`. The JSON routes
read it on every request (30 s at Cloudflare, 15 s in browsers), and pages poll
it every minute on the draw day. One deploy per draw, **after** the peak, carries
the server-rendered tables, the titles that name the winning number, the
province/town pages and the sitemap.

## 1. State on 2 Dec 2026 (checked by 26A)

| Thing | State |
| --- | --- |
| 21 lottery URLs (guides, 3 checkers, Gordo hub, calculator; ca/es/en) | all 200, `index, follow`, self-canonical, no X-Robots-Tag |
| `/data/loteria-navidad.json`, `grossa-cap-d-any.json`, `loteria-nino.json` | 200, `s-maxage=30`, `noindex`, `"feed":"none"`, `available:false` (the live-feed code is in production) |
| `/srv/catalunyainfo/live/lottery/` | **does not exist** |
| `/srv/catalunyainfo/live/` | exists, owned by `claude:claude` (the WhatsApp `canal/` lives there since 30 Nov) |
| SELAE (`loteriasyapuestas.es`, `selae.es`), `loteriesdecatalunya.cat` | **403 from the VPS** (re-tested 2 Dec) |
| `loteriesdecatalunya.info` (press notes), `rtve.es`, BOE | 200 from the VPS |
| `LIVE_FEED_CHECKED` (feed.ts) | `null` → test fails from **18 Dec** |
| `PROGRAMME_CONFIRMED` (lottery-check/programme.ts) | `null` → test fails from **14 Dec** |
| `DRAW_TIME_2026` (loteria-nadal.ts / grossa.ts) | `null`; tests fail from **21 Dec** (Nadal) / **20 Dec** (Grossa) |
| Niño `programme-2027.json` | `null` → test fails from **28 Dec** |
| Publish group `loteria-nadal` (CA/ES/EN guide) | **held**. The live guide is the 13 Nov body, and the 18-27 Nov changes wait in code (checker and calculator links, time FAQ, "how to check", draw-day window) |
| Publish group `grossa` (La Grossa guide) | **held** until the 8 Dec revert-rule read. The 17 Nov title is live and the 20/25 Nov body is waiting |

## 2. Before the day (now → 21 Dec)

| When | Do | Check |
| --- | --- | --- |
| **Next deploy (lot 26)** | Deploy, then `publish.sh comprobar-loteria gordo-navidad christmas christmas-bcn loteria-nadal` (see §6 for `loteria-nadal`/`grossa`). IndexNow: `/es/comprobar-loteria-navidad/ /ca/comprovar-loteria-nadal/ /en/check-spanish-christmas-lottery-ticket/ /es/calculadoras/premios-loteria/ /ca/calculadores/premis-loteria/ /en/calculators/spain-lottery-prize-tax/ /ca/guies/loteria-de-nadal/ /es/guias/loteria-de-navidad/ /en/guides/spanish-christmas-lottery/` | `curl -s https://www.catalunyainfo.com/es/comprobar-loteria-navidad/ \| grep -c 'aquí, en SELAE o en RTVE'` → ≥1 |
| **By 14 Dec** | One-off live dir (§3). Then fill `LIVE_FEED_CHECKED` (who, when, how) in `src/lib/programmatic/lottery-live/feed.ts` | origin curl says `"feed":"none"` with the empty dir |
| **By 14 Dec** | Christmas programme: the owner saves SELAE's Q4 PDF on the PC → `scp` → `python3 -I scripts/gordo-snapshot.py programme --dir <dir>`; every line `ok` → set `PROGRAMME_CONFIRMED` (GORDO runbook, "Confirm the programme by 14 Dec") | `tests/lottery-check.test.ts` green |
| **13-14 Dec** | Dry run, no `/srv` writes: `tests/lottery-live.test.ts` (route reads a temp `LOTTERY_LIVE_DIR`) and `python3 -I scripts/gordo-snapshot.py build --year 2026 --dir tests/fixtures/gordo/selae-complete --test-data --out <scratch>/navidad.json` (prints 13 numbers + `pedrea: 1794`) | both pass; **never** copy that file to `/srv` (test data; the live validator refuses it anyway) |
| **14 Dec** | Last day to change the JSON's cache (`LIVE_CACHE_CONTROL`, feeds.ts) or the Cloudflare lever 4a set-up (HIGH_TRAFFIC §7) | — |
| **16 Dec** | Checker's 28-day window ends (title set 18 Nov, a5407032; `seo_window.py` wrongly says free). Title/description/lead could change from here, but **don't**: the draw is 6 days away, so leave them for the 29 Dec review | — |
| **18-20 Dec** | Re-read RTVE (`https://www.rtve.es/loterias/loteria-navidad/`: 2025's broadcast note came on 19 Dec) and re-test SELAE from the VPS (GORDO runbook, step 1). If a 2026 time is on an official page: fill `DRAW_TIME_2026` in `loteria-nadal.ts` (hosts SELAE or `www.rtve.es`), update the "where to watch" FAQ of `lottery-check/copy.ts`, move `RTVE_READ` | test guard `RTVE_REREAD_BY` (19 Dec) green |
| **19-20 Dec** | La Grossa: Loteries de Catalunya's press list (`loteriesdecatalunya.info/ca/sobre-loteries/publicitat/premsa/`, 200 from the VPS): the 2024 time came in a "Presentadors" note of 19 Dec. Fill `DRAW_TIME_2026` in `grossa.ts`, publish `grossa comprobar-grossa` | guard `DRAW_TIME_RECHECK_BY` (20 Dec) green |
| **By 21 Dec 12:00** | **Last deploy before the draw.** Gate (`npx tsc --noEmit -p .` + `npm test`), `df -h /` ≥ 15 GB, no agent running | HIGH_TRAFFIC §7 curl loop: pages `HIT` on the 2nd request, JSON `s-maxage=30` |
| **21 Dec** | Re-read the draw-day text (guard in `tests/loteria-nadal-draw-day-27nov.test.ts`: move `DRAW_DAY_CHECKED`). Owner: confirm the PC can run `fetch` (or save pages from a browser) on the 22nd from 8:30 | — |

## 3. One-off: the live directory (by 14 Dec)

`/srv/catalunyainfo/live/` now belongs to `claude` and holds `canal/`, which
the WhatsApp timer `ci-wa-daily` writes to. Create **only** the lottery
subdirectory. Do not re-own `live/` itself: the `install -d … /srv/catalunyainfo/live`
line in the GORDO runbook was written before `canal/` existed.

```bash
sudo install -d -m 755 -o deploy -g deploy /srv/catalunyainfo/live/lottery
sudo -u deploy sh -c 'echo probe > /srv/catalunyainfo/live/lottery/.probe && rm /srv/catalunyainfo/live/lottery/.probe'
ls -ld /srv/catalunyainfo/live /srv/catalunyainfo/live/canal /srv/catalunyainfo/live/lottery   # canal still claude, lottery deploy, all 755
for j in loteria-navidad grossa-cap-d-any loteria-nino; do
  curl -s -H 'Host: www.catalunyainfo.com' -H 'X-Forwarded-Proto: https' http://127.0.0.1:3000/data/$j.json | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["feed"], d["warning"], d["available"])'
done   # none None False ×3
```

## 4. 22 December, hour by hour

**Hard rules for the day:** no deploy, no `publish.sh`, no `npm test`, no
Cloudflare purge between **07:00 and 15:00**; no agents running; no IndexNow
for `/data/`. In 2025 SELAE's panel sat at 8:30, RTVE was on air from 8:00 and
the draw took about four hours (SELAE 2025 dossier; RTVE 19 Dec 2025).

| Time | Who | Do |
| --- | --- | --- |
| 06:30 | head | HIGH_TRAFFIC §7 curl loop (pages HIT, JSON `s-maxage=30`, `"feed":"none"`). `df -h /`. `systemctl list-units 'ci-*'`: nothing heavy running. Turn on Cloudflare lever 4a (prepared, "use cache-control if present", **not** `/data/`) |
| 07:00 | head | Freeze starts. Open a log: `~/ops-log/gordo-2026.log` |
| 08:30-09:00 | owner (PC) | First `fetch`: `python -I scripts\gordo-snapshot.py fetch --year 2026 --dir C:\gordo\run-0900` → `scp -r C:\gordo\run-0900 claude@84.46.242.202:~/gordo/`. If the script is blocked, save SELAE's draw record as `draw.json` from a browser (URL in the GORDO runbook, "Official sources") |
| on each new dir | head | `D=~/gordo/run-HHMM`; `python3 -I scripts/gordo-snapshot.py build --year 2026 --dir "$D" --out "$D/navidad.json"` (REFUSED = nothing written; fix or wait). While the pedrea is partial use `--no-pedrea` only if `build` refuses the pedrea |
| then | head | `L=/srv/catalunyainfo/live/lottery; sudo -u deploy cp "$D/navidad.json" "$L/navidad.json.new" && sudo -u deploy mv "$L/navidad.json.new" "$L/navidad.json"` (copy then rename, never write in place) |
| then | head | Origin check: `curl -s -H 'Host: www.catalunyainfo.com' -H 'X-Forwarded-Proto: https' http://127.0.0.1:3000/data/loteria-navidad.json \| python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["feed"], d["warning"], d["available"], d["complete"], d["readAt"], d["draw"]["first"] if d["draw"] else None)'` → `live None True …`. After ~1 min the public URL says the same |
| every 30-60 min until ~13:00 | owner + head | Repeat the fetch → build → cp/mv → check cycle. Each file must hold **at least as many numbers** as the last one (a poorer file is refused as `regressed`) |
| ~13:00-14:00 | head | When `complete: true`: type the Gordo, one neighbour and three pedrea numbers into `/es/comprobar-loteria-navidad/` and compare with SELAE's checker in a browser |
| afternoon | owner + head | Lista Oficial PDF out (`urlListadoOficial` in the draw record): fetch again with `lista-oficial.pdf`; `build` must print `all N numbers are on the Lista Oficial`; write the file again |
| **after 15:00** | head | The one deploy (GORDO runbook "After 15:00 only"): `build` without `--out` (writes `snapshot.json`), `catalonia` → `RESULTS_2026` in `loteria-nadal.ts`, gate, commit, push, deploy, `publish.sh gordo-navidad loteria-nadal` (retry up to 3× on `-> 500`) |
| after the deploy | head | `python3 scripts/indexnow-sitemap.py /es/donde-ha-tocado-el-gordo/ /ca/on-ha-tocat-la-loteria-de-nadal/ /en/spanish-christmas-lottery-results/ /es/comprobar-loteria-navidad/ /ca/comprovar-loteria-nadal/ /en/check-spanish-christmas-lottery-ticket/ /ca/guies/loteria-de-nadal/ /es/guias/loteria-de-navidad/ /en/guides/spanish-christmas-lottery/`. GORDO runbook "Verify" block |
| evening | head | ESTAT.md diary line; leave the live file in place (the richer of file and snapshot wins, so the deploy never goes backwards) |

**Wrong number on screen:** delete `navidad.json`, curl the **origin** until it
says `committed`/`none`, and only then write the corrected file (GORDO runbook,
"Roll back"). Writing the corrected file first gets it refused as `regressed`.

## 5. 31 December (La Grossa) and 6 January (El Niño)

**31 Dec, La Grossa** (sales close 11:00; the draw began at 13:05 in 2024 and
13:00 in 2025; time for 2026 still to be announced). Freeze **11:00-17:00** (proposed by 26A; HIGH_TRAFFIC only fixes 22 Dec).

| Time | Do |
| --- | --- |
| 10:30 | Origin curl of `/data/grossa-cap-d-any.json` → `none`. Nothing heavy running |
| from ~13:30, every 30 min | From the VPS (works: `.info` answers 200): `D=~/grossa/run-$(date +%H%M)`, `python3 -I scripts/gordo-snapshot.py fetch --game grossa --year 2026 --dir "$D"`. If the press note is not out yet, the owner types `numbers.txt` from loteriesdecatalunya.cat on the PC and copies it in (GROSSA_NINO runbook) |
| then | `build --game grossa --year 2026 --dir "$D" --out "$D/grossa.json"` → `sudo -u deploy cp … grossa.json.new && sudo -u deploy mv … grossa.json` → origin curl `live` |
| after 17:00 | One deploy: `build` (committed snapshot) + `guide --game grossa` → `RESULTS_2026` in `grossa.ts`, `GROSSA_AS_OF = "2026-12-31"`, gate, deploy, `publish.sh comprobar-grossa grossa`. IndexNow `/ca/comprovar-la-grossa-cap-d-any/ /es/comprobar-la-grossa-cap-d-any/ /en/check-la-grossa-ticket/ /ca/guies/la-grossa-cap-d-any/ /es/guias/la-grossa-fin-de-ano/ /en/guides/la-grossa-new-years-eve-lottery/` |

**By 28 Dec, El Niño programme:** the owner saves SELAE's Q1 2027 programme PDF.
Transcribe `programme-2027.json`, run `programme --game nino` (all `ok`),
gate, deploy, `publish.sh comprobar-nino` (GROSSA_NINO runbook, steps 1-5).
Without it the El Niño feed is **not served** on 6 Jan.

**By 31 Dec, tax for 2027:** `RULES_UNTIL = 2027-01-01` (lottery-tax/rules.ts).
Re-read DA 33ª of Ley 35/2006 in the BOE consolidated text (API
`legislacion-consolidada/id/BOE-A-2006-20764`; read 2 Dec 2026: version in
force since 5 Jul 2018, 40.000 € exempt, 20 %), then move the dates. El Niño
prizes are paid under the 2027 rules.

**6 Jan, El Niño** (SELAE: owner's PC, same as 22 Dec; the 2027 start time is in the programme PDF still to be read). Freeze **09:00-15:00** (proposed).
Cycle: PC `fetch --game nino --year 2027` → `scp` → `build --game nino --year
2027 --dir "$D" --out "$D/nino.json"` → cp/mv to `nino.json` → origin curl.
After 15:00 one deploy with the committed snapshot, `publish.sh comprobar-nino`,
IndexNow `/es/comprobar-loteria-nino/ /ca/comprovar-loteria-nen/ /en/check-el-nino-lottery-ticket/`.

## 6. Publish groups (route.ts)

| Group | Republishes | Status |
| --- | --- | --- |
| `comprobar-loteria` | the 3 Christmas checker pages + their JSON | ready |
| `gordo-navidad` | Gordo hubs + checker + JSON (+ province/town pages from the snapshot) | ready |
| `gordo-navidad-links` | the Christmas guide only | same as `loteria-nadal` |
| `loteria-nadal` | the Christmas guide (database article) | **held**. 26A recommends publishing with lot 26 (§7) |
| `loteria-nadal-links` | La Grossa guide, New Year, Christmas in Barcelona | carries `grossa`'s held body: only together with `grossa` |
| `grossa` | the La Grossa guide (database article) | **held** for the 8 Dec read; 26A recommends publishing on 8 Dec |
| `comprobar-grossa`, `comprobar-nino` | the two checkers + JSON | ready |
| `christmas`, `christmas-bcn` | the two guides that embed the season calendar (new checker links in the 22 and 31 Dec rows) | ready |
| calculator (`/calculadoras/premios-loteria/`) | code route: ships with the deploy, no group | — |

## 7. Held groups: what the 1 Dec review was for, and the verdict

- `loteria-nadal` was held so the **1 Dec** read of the guide's 13 Nov body
  change (participaciones, tax, "La loteria de Nadal no és La Grossa") would
  not be blurred by the 18-27 Nov changes. Prediction: "la grossa de nadal 2026"
  CTR > 0 at the same position. The read was never done; 26A did it on 2 Dec
  (GSC 28 d to 1 Dec, `/ca/guies/loteria-de-nadal/`). The head query
  "loteria de nadal 2026" got 301 impressions at 8.0 (2 clicks), "quan toca"
  196 at 4.8, "quant val un dècim" 98 at 4.5, and "la grossa de nadal 2026"
  45 at 8.6 with 0 clicks. Daily position held at 4.7-6.5 with impressions
  rising (60 → 90-300 a day). The prediction was not met, but nothing went
  wrong. **Verdict: release now.** Every further day of waiting keeps the
  checker and calculator links and the time FAQ off the guide during the ramp
  to the 22nd.
- `grossa` was held for the 17 Nov title test: review 1 Dec, revert rule 8 Dec
  ("revert if CTR falls at equal position"). On 2 Dec (GSC, `/ca/guies/la-grossa…`),
  10-17 Nov had 4 clicks from 1,018 impressions (0.4 %) at about 8.8, and
  18 Nov-1 Dec had 15 from 1,236 (1.2 %) at about 8.2. CTR tripled at a
  slightly better position, so **no revert**. The 1.5 % target is not met yet.
  **Verdict: publish on 8 Dec as planned.** The Grossa peak is 31 Dec, and one
  more week of clean measurement is cheap. If the head wants it sooner, the
  data so far already says "keep".

## 8. What NOT to do

- No deploy, publish, purge or `npm test` during a draw window (22 Dec
  07:00-15:00, 31 Dec 11:00-17:00, 6 Jan 09:00-15:00). Numbers go by file only.
- Never edit the live JSON by hand, never write it in place (cp to `.new`, then
  `mv`), never put test fixtures or press-agency numbers in it. Only SELAE
  (Navidad, Niño) and Loteries de Catalunya (Grossa) are sources.
- Never try to get round SELAE's 403 from the server (proxies, other user
  agents). The owner's PC or a browser does those fetches.
- Do not merge or redirect lottery URLs in season (queue item 4: merge in
  January). One main page per intent: the guide answers "when / how much";
  the checker answers "comprobar / buscador"; the Gordo hub answers "dónde ha
  tocado"; the calculator answers "cuánto se queda Hacienda". Links between
  them use those words.
- Do not change the checker's title, description, H1 or lead before 16 Dec
  (`seo_window.py` says free: it is wrong; `git log -S` shows 18 Nov). The
  description switches to the Gordo's number by itself once the snapshot has it.
- Do not send `/data/*.json` to IndexNow (noindex).
- Do not re-own `/srv/catalunyainfo/live/` (the WhatsApp timer writes `canal/`).
- Do not run agents while deploying (OOM 25 Nov, 1 Dec).
