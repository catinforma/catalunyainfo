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
   byline, "Guia completa: …" line, photograph, sources box;
   `curl -s https://www.catalunyainfo.com/news-sitemap.xml | grep <slug>`;
   the hub shows "Notícies recents: …" under its byline. A hub whose
   template has no byline (a code-built family seen for the first time) may
   not print the line: tell the head (the fairs hub lacked it until lot 46C).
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
- `hubLabel` (per language): the hub's own name (its H1 or title). Expected
  on every piece (the check warns without it): it is the anchor text of the
  hub link under the byline and at the end.
- `imageAlt` (per language): what the photograph shows, literally. The
  summary prints it next to the file so the owner sees what readers will see.
- Optional: `category` (default `public-services`), `corrections` (below).
- The page is built as: corrections (if any), lead, body, the first official
  source's quote, "Més informació: <hub>". Under the byline the template also
  prints "Guia completa: <hubLabel>" (read back from that last line, lot 46C),
  so the hub is linked on the first screen.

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

## Photograph (Discover; lot 46C, 4 Dec 2026)

Discover picks the card image from the page (og:image and the NewsArticle
`image`: our 16:9, 4:3 and 1:1 crops of the same photograph, 1,920 px wide,
`max-image-preview:large` on). Google asks for a large, high-quality image
that is relevant to the piece, not a logo or a generic one. So:

1. **It shows the subject** of the piece: the place, the service or the event
   the headline names (the Boqueria for "what opens in Barcelona on the 8th",
   a Rodalies train for a Rodalies cut). A photo of something else that
   "feels" close is not enough: Christmas lights for the Marató, a ZBE street
   for the motorway exodus, Barcelona for a piece about other regions.
2. **One photograph, one piece, per week.** `news:check` warns when another
   piece of the last 7 days (or a pending draft) uses the same file: two
   cards with the same photo side by side read as the same story. Pick
   another or tell the owner.
3. **Licensed, no text on it, no logo**: only manifest photographs
   (`src/lib/content/images.ts`) with an open licence; the check refuses the
   rest. Never a screenshot, a poster, a chart or a text card.
4. **When nothing fits**: say so to the owner with the draft. Options: an own
   photograph (owner's, with the right to publish it), or a new Commons
   photograph imported with `npm run images:import` (needs a deploy, so ask a
   day ahead). Not a mismatched photo.

Approved photographs by topic (16:9 crop ≥1,200 px; keys of `/img/16x9/<key>.jpg`):

| Topic | Keys |
|---|---|
| Metro, TMB | `horaris-metro-catalunya-l1`, `b2-transport-metro-barcelona` |
| Night bus | `horaris-nitbus-n5` |
| Tram | `b2-transport-tram-barcelona` |
| Rodalies, trains | `trains-hero` |
| Ring roads, traffic in Barcelona, ZBE | `b2-zbe-ronda-de-dalt`, `b2-zbe-gran-via-barcelona` |
| Motorways, AP-7, holiday exodus (operació sortida) | `transit-ap7-vilafranca-penedes-cua` |
| Parking | `b2-parking-carrer-barcelona`, `b2-parking-diagonal-barcelona` |
| Shops, Christmas shopping | `botigues-carrer-llums-nadal`, `botigues-llums-nadal-barcelona` |
| Markets | `mercats-boqueria-rotol`, `mercats-santa-caterina-coberta` |
| Christmas fairs | `mercats-nadal-santa-llucia-figures`, `mercats-nadal-santa-llucia-nit`, `fira-avet-espinelves-avets` |
| Living nativity scenes (pessebres vivents) | `pessebre-vivent-corbera-maria-josep` |
| La Marató, TV3, 3Cat | `marato-tv3-seu-sant-joan-despi` |
| Lottery (Christmas draw, El Niño, La Grossa) | `loteria-nadal-cua-madrid` |
| Snow, ski | `esqui-la-molina-pista`, `esqui-baqueira-beret-mar-de-nuvols`, `b2-neu-la-molina`, `b2-neu-vall-de-nuria`, `b2-setcases-vallter` |
| Weather | `clima-pluja-barcelona`, `clima-rambla-sol-hivern` |
| Reservoirs, drought | `embassaments-presa-sau-tavertet`, `embassaments-sau-cingles-tavertet` |
| Holidays, local festivals | `festius-locals-gegants-festa-major`, `calendari-laboral-catalunya-diada`, `calendari-laboral-catalunya-sant-joan` |
| School calendar | `calendari-escolar-escola-vic-pati`, `calendari-escolar-grup-ramon-llull`, `calendario-escolar-espana-ceip-ayora` |
| Strikes (Spain) | `huelga-general-madrid-14n-emt` |
| Elections | `eleccions-urnes-congres-senat`, `mesa-electoral-begur-urna`, `nit-electoral-recompte-2021` |
| Parliament, Congress | `parlament-sala-de-plens`, `parlament-palau-ciutadella`, `congres-hemicicle-sostre` |
| Taxes, Hisenda | `irpf-agencia-tributaria-aduana-barcelona` |
| Unemployment, SEPE | `pagos-oficina-sepe-malaga` |
| Clock change | `canvi-hora-rellotge-hora-oficial`, `canvi-hora-torre-rellotge-gracia` |
| Health, CAP, primary care | `salut-cuap-granollers` |
| Airport | `aeroport-aerobus-placa-catalunya`, `aeroport-metro-l9-aeroport-t1` |
| Cruise ships, port | `creuers-moll-port-barcelona` |
| A town | its `municipi-<town>-…` photograph |

Not covered yet (ask the owner before drafting): Spain outside Catalonia
(regional holidays), hospitals (a CAP photo is not a hospital).

Added 5 Dec 2026 (lot 47B, Commons, credit printed under the photo from the
manifest): living nativity (Corbera de Llobregat 2017, CC BY 3.0), TV3
(Sant Joan Despí, CC BY 2.0), AP-7 queue (Vilafranca del Penedès, CC BY-SA
4.0), lottery queue (Puerta del Sol, Madrid, 2014, CC BY-SA 3.0, cropped to
16:9 to leave out an advertising sign; identifiable people in a public place,
tagged «personality rights» on Commons: editorial use only), CUAP Granollers
(CC BY 4.0).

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
