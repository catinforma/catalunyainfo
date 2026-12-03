# Service news runbook (lot 38A, 3 Dec 2026)

Why: in three months the site had **0 Discover impressions** and an empty news
sitemap. We publish guides, never dated news. Google News and Discover list
dated, signed pieces; the news sitemap takes only what was published in the
last 48 hours (`src/lib/seo/feeds.ts`). So: **2-3 service pieces a day**, ca + es
(en optional), each dated, signed, with an official source, a photograph and a
link to its hub. They go live in minutes, **without a deploy**.

Code: `src/lib/news/` (draft format, validator, engine, ledger), endpoint
`src/app/api/admin/news/route.ts`, scripts `ops/vps/news-publish.sh` and
`ops/vps/news-unpublish.sh`, hub line `src/components/RecentNews.tsx`, tests
`tests/news-engine.test.ts`.

## Daily flow

1. **Pick** (morning, skill `planning-catalunyainfo-content`): an official
   publication of today or yesterday that changes something for readers in
   Catalonia (list below). Top 3 check of the query, as for any page.
2. **Draft** one JSON file per piece: `/srv/catalunyainfo/live/news-drafts/<id>.json`
   (format below; `NEWS_DRAFTS_DIR` overrides the directory). Read the
   official source today (curl + grep the quoted words) and copy the words
   into `quote`.
3. **Check**: `npm run -s news:check /srv/catalunyainfo/live/news-drafts/<id>.json`
   (from the repo). It must say `CHECK: OK`. It checks the headline rule,
   lengths, slugs (free on the site, unique, never changed), hubs (answer 200),
   the image, the official source and its quote on the page today, and the
   correction rule. `npm run -s news:check -- <file> --offline` skips the
   network checks (warnings instead; the `--` keeps npm from eating the flag).
4. **Owner**: paste the printed summary (titles ca/es, URLs, lead, sources,
   image) to the owner in chat. **Nothing goes live without his «ok».**
5. **Publish** (after «ok», any time, agents running or not: no build):
   ```
   sudo -u deploy bash /srv/catalunyainfo/current/ops/vps/news-publish.sh <id>
   ```
   Optional dry run on the server first: `news-publish.sh --check <id>`.
   The endpoint validates again, writes the entry (type `news`, publication =
   the real instant), revalidates the piece, its hubs, the news index, the
   home pages, the sitemap, `/news-sitemap.xml` and the feeds, purges
   Cloudflare and sends the piece URLs to IndexNow. Running it twice is
   harmless (same entry, same publication time).
6. **Live check**: open the printed URLs; date and time under the title,
   byline, photograph, sources box; `curl -s https://www.catalunyainfo.com/news-sitemap.xml | grep <slug>`;
   the hub shows "Notícies recents: …" under its byline.
7. Log one line per piece in `docs/SEO_EXPERIMENTS.md` (date, URLs, query,
   top 3) and in ESTAT.md's diary.

## Draft format (`src/lib/news/draft.ts`)

```json
{
  "id": "rodalies-r2-obres-13-14-desembre",
  "hub": { "ca": "/ca/guies/vaga-avui-catalunya/", "es": "/es/guias/huelga-hoy-cataluna/" },
  "image": "/img/16x9/<key>.jpg",
  "sources": [
    { "url": "https://rodalies.gencat.cat/…", "publisher": "Rodalies de Catalunya",
      "quote": "words copied from the page", "readAt": "2026-12-03" }
  ],
  "ca": { "title": "…", "seoTitle": "…", "description": "…", "lead": "…", "body": "markdown", "slug": "…" },
  "es": { "title": "…", "seoTitle": "…", "description": "…", "lead": "…", "body": "markdown", "slug": "…" },
  "en": { "...": "optional, needs hub.en" }
}
```

- `id` = file name, lowercase-hyphen, never reused.
- `hub`: the evergreen page the piece belongs to, per language, internal path.
- `image`: `/img/16x9/<key>.jpg`, `<key>` from `src/lib/content/images.ts`, a
  licensed photograph whose 16:9 crop is at least 1,200 px wide (the check
  says if not). A new photograph needs a deploy (manifest); pick an existing one.
- `title` ≤110, `seoTitle` ≤60, `description` 70-160, `lead` 60-420, `body`
  200-3000 characters. `slug` lowercase-hyphen, ≤90.
- `body`: paragraphs, `## ` / `### ` headings, `- ` or `1. ` lists, `**bold**`,
  `_italic_`, `[label](url)` (only `/<same-language>/…` pages or official
  sources). No HTML, no images, no tables.
- Optional: `imageAlt`, `hubLabel` (per language), `category` (default
  `public-services`), `corrections` (below).
- The page is built as: corrections (if any), lead, body, the first official
  source's quote, "Més informació: <hub>".

## Rules

- **2-3 pieces a day at most.** No piece is better than a thin one.
- **Official source** first-hand (DOGC, BOE, Generalitat, councils, TMB,
  Renfe/Adif, AEMET, SMC…; list in `src/lib/news/official-hosts.ts`), read the
  same day. Never a figure that is not in the source. Never press as the
  source.
- **Service angle**: what changes, for whom, from when, what to do. The lead
  answers it in one sentence. No opinion, no politics beyond the official fact.
- **Headline rule** (`src/lib/seo/headline-rule.ts`): literal, names the date or
  the place, no exclamation marks, no hype words, no emoji, no capitals for
  shouting. No clickbait in title, description or image.
- **Never backdated**: the publication instant is set by the endpoint and never
  moves, corrections included.
- One URL per piece; the hub keeps the evergreen information. A week after the
  event, the piece stays (it is dated news) but leaves the hub line on its own.

## Corrections

- A wrong or changed fact: edit the draft **and add a correction** at the end
  of `corrections` (`{"ca": "…", "es": "…"}` saying what changed), check, show
  the owner, run `news-publish.sh <id>` again. The page shows "Correcció (date,
  time): …" at the top; the date is the real instant of that publish.
- The endpoint refuses an edit without a new correction note (no silent
  edits), a changed or removed old note, and a changed slug.
- Re-reading a source (new `readAt`) without changing the text needs no note.
- A piece that a correction cannot save (duplicate, wrong event):
  ```
  sudo -u deploy bash /srv/catalunyainfo/current/ops/vps/news-unpublish.sh <id> "reason"
  ```
  It leaves every listing, sitemap and feed and its hub line, and its URLs
  answer 301 to the hub. The ledger keeps when and why. The id cannot be
  published again.

## Server setup (once, before the first piece)

- Directory `/srv/catalunyainfo/live/news-drafts`, owned by `deploy` (the
  service writes `_ledger.json` there), writable by the head (`claude`) for the
  drafts, e.g. `sudo install -d -o deploy -g claude -m 2775 /srv/catalunyainfo/live/news-drafts`.
  Drafts must be readable by `deploy` (mode 664).
- `_ledger.json` is the record of what went out (first publication instant,
  fingerprint, corrections, hubs, withdrawals). Never edit it by hand; it is
  backed up with the rest of /srv/catalunyainfo/live.
- Nothing else: the endpoint uses the existing `CRON_SECRET`.

## Good recurring news for Catalonia

Official, dated, with a service angle; each linked to an existing hub.

| Type | Source | Hub |
|---|---|---|
| Minimum services of a big strike (Renfe, TMB, FGC, education, health) | DOGC order, Generalitat, TMB, Renfe | strikes hubs |
| Works and closures on Rodalies, metro, FGC, roads (weekend cuts, L2-type closures) | Rodalies (gencat), TMB, FGC, Adif, Trànsit | transport guides |
| Weather warnings (snow, wind, heat, rain) and Pla Neucat/Inuncat activations | SMC (meteo.cat), AEMET, Protecció Civil | warnings, snow, climate |
| Holiday calendars published (local holidays 2027 order, school calendar, shop opening Sundays) | DOGC, Departament d'Educació, councils | holidays, school calendar, shops |
| New prices or rules from 1 January (T-usual, tolls, SMI, IPREM, pensions, electricity) | BOE, DOGC, ATM, ministries | calculators, transport |
| Lottery results and draw logistics (22 Dec, 31 Dec, 6 Jan) | SELAE, Loteries de Catalunya | lottery checkers |
| Elections: calls, deadlines (postal vote, census), results | BOE, DOGC, Junta Electoral | elections hubs |
| ZBE, parking, traffic changes in Barcelona and the AMB | Ajuntament de Barcelona, AMB | ZBE, parking |
| Public calls with a deadline (grants, bono social, rent aid) | DOGC, BOE, Agència de l'Habitatge | the matching calculator or guide |
| Big events with service impact (Marató, Christmas fairs, Reis parades, Sant Joan) | councils, Generalitat | events and fairs hubs |
