# Strikes runbook (plan PLA-10K 4.2-4.6)

Two permanent hubs, one URL per language each. **Never a URL per strike**: since 28 Nov 2026 the 63 strike pages redirect to the hubs (`src/lib/content/batch02/strikes-merged.ts`). The only exception is the 48-hour news piece of a big strike (section 5).

| Hub | Paths | Data | Publish group |
|---|---|---|---|
| Catalonia | `/ca/guies/vaga-avui-catalunya/`, `/es/guias/huelga-hoy-cataluna/`, `/en/guides/strike-barcelona-catalonia-today/` | `src/lib/content/batch02/strikes.ts` (`STRIKES`, `STRIKES_AS_OF`, `STRIKES_VERIFIED`, `STRIKES_CALLED_OFF`) | `strikes` (also republishes the Renfe guide and the Spain hub) |
| Spain | `/ca/guies/vagues-espanya/`, `/es/guias/huelgas-espana/`, `/en/guides/strikes-spain/` | `src/lib/content/batch02/strikes-spain-data.ts` (`SPAIN_STRIKES`, `SPAIN_OPEN_STRIKES`, `SPAIN_NOT_HAPPENING`, `STRIKES_SPAIN_AS_OF`, `STRIKES_SPAIN_VERIFIED`) | `huelgas-espana` |
| News piece (big strikes only) | `/ca/actualitat/<slug>/`, `/es/actualidad/<slug>/`, `/en/news/<slug>/` | `src/lib/content/batch02/strike-news.ts` (`STRIKE_NEWS`) | `strike-news` (the pieces and both hubs) |

## 1. Target: a new convocation is on the hub in under 48 hours

Clock starts at the first official trace: the organiser's registered call or notice, or a minimum-services order. Same day: data row + tests + commit on a worker branch. Next deploy batch: head deploys and publishes. If the strike day is less than 72 hours away, it is a hard deadline: the head may deploy it alone (`batch-deploys` exception).

## 2. Where to look, each weekday

Every morning (after `python3 scripts/date_guards.py --root . --days 7`), the **daily core** (10 minutes):

- BOE today's summary (`https://www.boe.es/diario_boe/`; strike orders are "Orden INT/…" or "Resolución … servicios mínimos").
- DOGC today's summary (`https://dogc.gencat.cat/ca/`; "ORDRE EMT/…/2026 … es garanteix el servei essencial").
- Treball's list of strikes with minimum services: `https://treball.gencat.cat/ca/ambits/relacions_laborals/vagues/serveis-minims/` (newest entry first; the order is often on e-Tauler days before the DOGC; cite Treball's list or the Portal Jurídic ELI, never an e-Tauler `detall` link: they expire).
- Ministry of Transport, rail: `https://www.transportes.gob.es/transporte-terrestre/resoluciones-de-servicios-minimos-ferroviarios`; air: `https://www.transportes.gob.es/aviacion-civil/informacion-util-al-pasajero/huelga-servicios-minimos` (follow the PDF's own validity dates over the list's line).
- Rodalies alterations `https://rodalies.gencat.cat/ca/alteracions_del_servei/`, TMB service notices `https://www.tmb.cat/ca/transport-barcelona/avisos-servei`, FGC home.

Then **one sector a day** (organisers' own pages, then the regional list that would carry the order):

| Day | Sector | Read |
|---|---|---|
| Monday | everything above + every source of every strike still to come in both hubs (plan 4.3) | log in `docs/SEO_EXPERIMENTS.md` ("Strikes re-read") |
| Tuesday | rail | SEMAF, SCF, SFF-CGT, ALFERRO, CCOO rail (`ferroviario.fsc.ccoo.es`), Renfe press room, Adif |
| Wednesday | health | Metges de Catalunya news, Sindicato Médicos Unidos (documentation page), CESM, SATSE; Basque Government's list `https://www.euskadi.eus/gobierno-vasco/-/ordenes-servicios-minimos/` |
| Thursday | education | USTEC·STEs (`sindicat.net`), CGT Ensenyament, Sindicat d'Estudiants, CSIF and CCOO Madrid, BOCM (`https://www.bocm.es/`) |
| Friday | air, road, post, general | USCA, handling unions, FSC-CCOO road (the 23-24 Dec draft), Correos press room, CCOO / UGT / CGT national and Catalan home pages; plan the weekend: if a strike falls on Sat-Mon, re-read on Saturday |

Press is never a source: it can point to a lead, which then needs an official or organiser page, or it stays out.

## 3. The data row

**Spain hub** (`SpainStrike`, `strikes-spain-model.ts`): copy the nearest row of the same kind. Required: `id` (`huelga-<who>-<first day>`), `dates` (every day, ISO, ascending), `sector` (`general | rail | air | industry | education | health | services`), `regions` (`"all"` or BOE codes such as `["PV"]`: drives the by-community index; a test requires it), `status` (`official` only with a registered call or an official minimum-services order linked; else `called`), `title`, `label`, `scope`, `hours`, `calledBy`, `basis`, `minimumServices` (`pending` until an order is out), `sources` (every URL the texts link). All text in ca, es and en, written natively. Optional: `catalanEntry` (same strike in the Catalan hub; a test keeps the days in step), `dayNotes`, `rereadBy` (a strike kept on a condition), `draft` (prepared, not shown).

Open-ended airport strikes go in `SPAIN_OPEN_STRIKES` with `msValidUntil` (a test fails the day after) and `regions`. A call-off or postponement goes to `SPAIN_NOT_HAPPENING` (Spain) or `STRIKES_CALLED_OFF` (Catalonia), with the organiser's own words.

**Catalan hub** (`Strike`, `strikes.ts`): `scope`, `affects` (drives the "what runs" table), `facts`, `minimumServices`, `advice`, `sources`; see the "HOW TO UPDATE" note in the file.

**Each re-read**: add a dated paragraph above `STRIKES_SPAIN_AS_OF` / `STRIKES_AS_OF` (time read, every source, the quote that carries each fact, CHANGED / unchanged); move the AS_OF and VERIFIED constants to the read day (VERIFIED only if every cited source was actually read); quotes and read dates also in the SEO log entry. Fact packs go to `research_notes/` (gitignored).

Guards that fail on their own: Spain hub 4 days after `STRIKES_SPAIN_AS_OF` and the Monday after its week; Catalan hub 7 days after `STRIKES_AS_OF`; `rereadBy`; `msValidUntil`; a strike past its last day still upcoming.

## 4. Tests and publishing

Run (one file at a time, `node --test --experimental-strip-types --import ./tests/register-alias.mjs tests/<file>.test.ts`): `strikes-spain`, `strikes-spain-index`, `strikes-hub`, `strike-news`, `strikes-merged`, `strike-citable`, `rail-strike-next`, `strike-guides`, `today-page`, `strikes-draft-road-23d`; then `npx tsc --noEmit -p .`; then `npm run -s seo:body-dates` and commit `src/lib/seo/body-dates.json`.

After the deploy: `publish.sh huelgas-espana` (Spain hub only) or `publish.sh strikes` (Catalan hub, Renfe guide and Spain hub); IndexNow `python3 scripts/indexnow-sitemap.py /ca/guies/vagues-espanya/ /es/guias/huelgas-espana/ /en/guides/strikes-spain/` (add the Catalan hub's three paths after `strikes`).

## 5. News piece for a big strike (plan 4.6)

**When.** Only for a big strike, officially convened (registered call or minimum-services order, `status: "official"`):
- a general strike (Spain-wide or Catalonia-wide) or a strike of a whole sector across Spain or Catalonia;
- a transport strike that touches Rodalies, the metro, FGC or the airports (Renfe, Adif, TMB, FGC, Aena, air traffic control, handling).

`isBigSpainStrike` / `isBigCatalanStrike` in `strike-news.ts` encode it, and `tests/strike-news.test.ts` refuses a piece for anything else. At most one piece per strike, written when there is news: the order that sets the minimum services (usually 3-7 days before). Everything else stays a row of the hub.

**What.** A `StrikeNewsPiece` in `STRIKE_NEWS`: `strikeId` and `hub`, `entryKey` `news-strike-<strikeId>`, `publishedAt` the real instant with offset (`2026-12-10T08:30:00+01:00`), `verifiedAt`, slug / title / seoTitle / seoDescription / excerpt in ca, es and en, a body that reports the order (figures, hours, who sets them, each linked to its official source; nothing that is not in the hub entry or its sources), `sources`, a hero from the manifest (the hub's). The template signs it (site author), shows date and time and marks it up as NewsArticle; the piece ends with a link to its hub, and the hub's row (section and calendar row) links the piece back. Title and H1 are a news headline ("Serveis mínims de la vaga de Renfe del 15 de desembre: …"), not the hub's evergreen title.

**Headline rule (plan 15.4, 1 Dec 2026).** Title and SEO title, in each language, are literal: no `!` or `¡`, none of the hype words of `src/lib/seo/headline-rule.ts` ("caos", "increïble", "última hora", "atenció", "you won't believe"… in all three languages), and the date ("15 de desembre", "December 15") or the place (Catalunya, a region, a town or city) in the headline itself. `tests/headline-rule.test.ts` runs it on every piece of `STRIKE_NEWS`. Google, "Discover and your website": "Use page titles and headlines that capture the essence of the content".

**The section index** (`/ca/actualitat/`, `/es/actualidad/`, `/en/news/`) is indexable and in the sitemap only while it lists at least 5 such pieces (dated, signed, headline rule passed; `src/lib/seo/news-section.ts`); below that it is "noindex, follow". The pieces themselves are indexable and reach Google through the news sitemap and the hub's row.

**48 hours.** Nothing to switch off: `/news-sitemap.xml` lists only what was published in the last 48 hours and `publishedAt` never moves (a correction changes `updatedAt` only; never "refresh" the date, Google News treats that as artificial freshening).

**After.** A week after the strike's last day the piece is merged into its hub (add its three paths to the merged list with a 308, as on 28 Nov 2026) or removed; `tests/strike-news.test.ts` fails until then.

**Go-live.** Deploy, `publish.sh strike-news`, IndexNow the three piece paths and the hub's.

## 6. Measuring (plan 4.5)

Snapshot command and baseline: `docs/SEO_EXPERIMENTS.md`, entry "2026-12-01 — Strikes: intake runbook, Spain hub by sector and community, news-piece mechanism". Review on 26 Dec 2026 (28 days after the 28 Nov merge).
