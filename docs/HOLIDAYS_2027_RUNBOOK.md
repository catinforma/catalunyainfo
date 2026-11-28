# 2027 local holidays: the day the DOGC order appears

Goal: every town page shows its official 2027 local days within an hour of the order appearing in the DOGC.
The queries this is for are "calendario laboral <town> 2027", "festivos <town> 2027" and "festius <town> 2027", where we already
rank 1-3 for many towns (Castelldefels 2.0, Mataró 1.9, Reus 2.4, Viladecans 3.3) and which peak in December and January.

**Never ship a 2027 date that is not in the order (or its amendments).** Until the order is written to `local-2027.json`, the pages
show the council-approved days (`council-2027.ts`, labelled "pending the DOGC order") or "pending". Nothing in this pipeline invents,
carries over or guesses a date.

All commands run from the repo root: `npm run -s holidays:snapshot -- <command>` (`scripts/holidays-snapshot.ts`).

## What the order is, and when

- An *Ordre* of the Departament d'Empresa i Treball, "… per la qual s'estableix el calendari de festes locals a Catalunya per a l'any 2027".
  The 2026 one: Ordre EMT/208/2025, d'11 de desembre, DOGC núm. 9565, 17.12.2025 (documentId 1032232), amended by Ordre EMT/3/2026
  (DOGC 9586, 20.1.2026, documentId 1034587) for ten councils.
- Signed late November to late December in past years (list in `docs/SEO_EXPERIMENTS.md`, entry "2026-11-24 — DOGC 2027 local order"):
  expect 3-28 December 2026.
- One paragraph per comarca, one line per council or nucleus: `Figueres, 25 de maig i 29 de juny.`; councils that sent no proposal:
  `…, proposta no formulada.` (30 in 2026; their pages are the "unlisted" ones).
- The Generalitat's open data set `b4eh-r8up` gets the year's rows much later (2026: rows updated 2 Mar 2026, without the January
  amendment). It is a cross-check, never the source of the write: the DOGC is the legal text and wins.

## 1. Watch (daily from 1 Dec; twice a day 10-24 Dec)

```
npm run -s holidays:snapshot -- watch
```

About six requests per run: the newest DOGC summary, only the issues published since the last run (state in
`~/.cache/catalunyainfo/holidays-watch-2027.json`; first run reads the 5 before the newest), the order's DOGC record once it is known
(new amendments or corrections), two open-data calls (metadata `rowsUpdatedAt`/`viewLastModified`, count of 2027 rows) and Treball's
"Normativa relacionada" page. One second between DOGC calls. Options: `--state <file>`, `--no-treball`, `--year`.

- Exit **3**: not published. Prints `NOT PUBLISHED`, the last DOGC issue read, the open-data state.
- Exit **0**: the order is known. Prints `NEW: ORDER PUBLISHED: <title>` the first time, then on every run `ORDER: …` with
  "DOGC núm. N, de d.m.yyyy", the document page, and how many amending documents / corrections its record lists. Also reports the 2027
  shop-opening resolution, amendments ("de modificació de l'Ordre"), corrections ("Correcció d'errades") and the open data catching up.
- Exit 1: nothing could be read (network). Run again later; never hammer.

The older one-shot commands still work: `find` (scans 45 days of summaries, about 30 requests: use it only to rehearse or after a gap
of more than 15 issues) and `check` (open-data metadata only).

## 2. Dry run (5 minutes)

```
npm run -s holidays:snapshot -- ingest
```

Finds the order (and any amendment) in the summaries, reads each **twice**, as the DOGC API's HTML text (`documentDOGC`) and as the
PDF (`pdftotext`; installed on the VPS and here), and refuses if the two parse differently. Then:

- counts: order entries, towns on the list (917), with two days of their own / by nuclei only, Aran towns (8), left-out councils now
  with days, Sunday days;
- `council-approved days on the pages today: N towns; the order confirms X, differs for Y …` and one `COUNCIL DIFFERS:` line per town
  (and per nucleus) where the page's days will change: read each; the order wins, but a big difference is worth a second look at the text;
- `WARNING:` lines (a local day on a Catalonia-wide holiday, Aran's own list; a nucleus with one day, as Seguer in 2026; an order entry no
  town claims, i.e. a new or renamed place);
- `PROBLEM:` lines block the write. They mean a person must decide: a town missing, three days, "proposta no formulada" for a town that
  has a page, an INE code clash, the wrong year, HTML and PDF disagreeing, an amendment that matches nothing.

Checks (in `buildNextYear` and `identityProblems`, `src/lib/programmatic/holidays/ingest.ts`): the year in the title; every one of the
917 towns and the 30 left-out councils (947, Idescat's list) found by its DOGC name and comarca, never by a guess; two distinct days each
(or nuclei with days); every date valid and in 2027; every key one snapshot municipality with its own Catalan INE code (08/17/25/43 + 3
digits), none twice; Aran's municipalities present and checked against Aran's own Catalonia-wide list (17 June Festa d'Aran instead of
Easter Monday 29 March 2027).

If something is a PROBLEM, fix it in the right place, never in the output:
- a renamed town: `DOGC_NAME_ALIASES` in the script (with the quote);
- a council the order lists under another comarca: handled when the name is unique;
- a town with a page that is now "proposta no formulada": decide (the page then shows no 2027 days) and say so in the log;
- an amendment or correction published the same day: `ingest` applies amendments itself; a "Correcció d'errades" is read by hand.

To rehearse from files or IDs: `prepare2027 --order <id|file.pdf|file.txt|file.html|file.json> [--amend …] [--year Y] [--out file]`
(`--out` writes a copy anywhere, never `local-2027.json`; `--no-pdf` skips the PDF cross-read).

## 3. Write, test, commit (15 minutes)

```
npm run -s holidays:snapshot -- ingest --write
git diff --stat src/lib/programmatic/holidays/local-2027.json
```

`--write` stores `src/lib/programmatic/holidays/local-2027.json`: the order's name, "DOGC núm. …", URL, read date and every town's and
nucleus's days. It refuses with any PROBLEM, or for a year other than 2027.

Tests (each file: `node --test --experimental-strip-types --import ./tests/register-alias.mjs tests/<file>.test.ts`):
`holiday-watch`, `holiday-ingest`, `holiday-engine`, `holiday-council-2027`, `holiday-town-2027`, `holiday-first-screen`,
`holiday-dates-2027`, `holiday-dates-2027-headings`, `holiday-serp-push-13nov`, `holiday-hub-faq`, `holidays`, `local-holidays`,
`spain-holidays-2027`, `spain-2027-council-towns`, `easter-2027`, `bridges-2027`, `carnival`, `ics-feeds`, `leave-2027`, `today-page`,
`working-days`. Several pin "pending" wording on purpose and must be updated to the order's text in the same commit (read each failure:
a test that says "re-read" is asking for exactly that). Then `npx tsc --noEmit -p .` and `npm run -s seo:body-dates`; commit
`local-2027.json`, `body-dates.json` and the test updates by path.

What changes on the pages by itself (no copy edit needed):
- the 2027 line on the first screen, the "Festius i calendari laboral 2027" section, the table and the FAQ switch to the order's days and
  cite it (state `dogc` in `town-2027.ts`); the "pendent del DOGC" wording disappears;
- **titles, H1s and meta descriptions**: the 492 towns with no council days today gain "2026 i 2027" and their 2027 days; the 425 council
  towns keep "2027" in the title, and their description now gives the order's days. This is an official factual update, allowed inside a
  28-day window, but it must be logged, and it confounds whatever is being measured on the town pages then (council-towns title/H1/lead
  window to 16 Dec; TODAY_FIRST reviews 26 Nov and 3 Dec): name the order's date as a confounder in those entries;
- the 2027 date pages (`/es/festivos/dia/…-2027/`), the local-holidays data report, the Spain 2027 Catalonia page's status, ICS feeds,
  the working-days and 2027 leave calculators, the bridges, Easter and carnival guides, the today page, the 2027 widget, the blue-zone
  holiday rule. `first-screen.ts` order is not touched.

## 4. Deploy and publish (the head; 20 minutes)

1. Deploy (VPS script). The town pages (`/ca/festius/<town>/`, `/es/festivos/<town>/`, `/en/holidays/<town>/`) and the date pages are
   static (`dynamicParams = false`): they ship with the deploy. Never revalidate their hubs by path (a revalidate would 404 them).
2. Publish groups (`ops/vps/publish.sh <group> …`): `holidays`, `holiday-today`, `local-holidays`, `festius-locals-dades`,
   `calendari-2027-widget`, `calendario-2027-espana`, `ponts-2027`, `setmana-santa-2027`, `lliure-disposicio`, `school-calendar`,
   `zona-azul`, `widgets-calculadores`, `carnaval`.
3. IndexNow for the static family: `python3 scripts/indexnow-sitemap.py /ca/festius/ /es/festivos/ /en/holidays/`
   (every URL: `npm run -s holidays:snapshot -- urls`). Prefixes of the other pages that change: `/ca/avui/`, `/es/hoy/`, `/en/today/`,
   `/es/guias/aparcar-barcelona-zona-azul-verde/`, `/ca/guies/aparcar-barcelona-zona-blava-verda/`,
   `/en/guides/parking-in-barcelona-blue-green-zones/`.
4. Live check: `/es/festivos/castelldefels/`, `/es/festivos/mataro/`, `/ca/festius/reus/`, `/es/festivos/viladecans/`, one Aran town
   (`/ca/festius/vielha-e-mijaran/`), one nuclei-only town, one left-out council that got days: curl www, grep the order's days and
   "DOGC núm.".
5. Log in `docs/SEO_EXPERIMENTS.md`: date and hour, order and DOGC number, counts, every `COUNCIL DIFFERS` line, groups published;
   review "festivos <town> 2027" queries 14 and 28 days later.

## 5. After the day

- Keep `watch` running daily until the end of January: amendments came a month after the order in 2026 (Ordre EMT/3/2026,
  20.1.2026). A new amendment: `ingest` again (it applies every amendment it finds), same steps 3-4.
- When the open data has 2027 rows (`watch` says `OPEN DATA: b4eh-r8up now has N rows for 2027`):
  `npm run -s holidays:snapshot -- crosscheck` compares them by INE code with `local-2027.json`. Differences are lines to read, not
  fixes: in 2026 the open data never took in the January amendment (7 councils), listed two towns by nuclei only, and lacked 8 councils.

## Acceptance test (2026)

The pipeline run on the 2026 order as the DOGC serves it reproduces the 2026 data the pages show, exactly:

```
npm run -s holidays:snapshot -- prepare2027 --order 1032232 --amend 1034587 --year 2026
```

prints `HTML and PDF of the order parse to the same entries` and
`REPRODUCES SNAPSHOT 2026: all 917 towns and their nuclei identical; the 30 left-out councils are the snapshot's` (live, 28 Nov 2026).
Offline, on the saved DOGC records and the open data: `tests/holiday-watch.test.ts`; with the year label moved to 2027:
`tests/holiday-ingest.test.ts`.
