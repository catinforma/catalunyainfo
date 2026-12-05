# CatalunyaInfo · Què s’ha incorporat el 5/12/2026

A partir de l’arxiu del 4/12 s’han refet les instruccions actives de les 20 carpetes i s’hi han afegit dues ordres. Les catorze guies externes originals queden a `original.md` dins de les carpetes corresponents, amb referències i llicències conservades. Els seus exemples continuen essent material de consulta. La configuració vigent, la verificació de fets i les instruccions del projecte governen qualsevol aplicació. Els canvis nous són adaptacions pròpies. No cal instal·lar cap repositori de la taula.

## Criteris contrastats al web

| Font | Aplicació a CatalunyaInfo |
|---|---|
| [Claude Code](https://code.claude.com/docs/en/skills) i [Anthropic](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) | Instruccions curtes, referències per necessitat, directoris relatius, accions manuals i casos d’acceptació. |
| [Claude SEO](https://github.com/AgriciDaniel/claude-seo/blob/main/skills/seo/SKILL.md) i [SEO d’Ian Nuttall](https://github.com/iannuttall/seo/blob/main/skills/seo/SKILL.md) | Encàrrec a l’especialista adient, dades pròpies i revisió abans i després per intenció. |
| [Google Search Console Skill](https://github.com/judicael-s/google-search-console-skill/blob/main/SKILL.md) i [API de Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) | Detecció d’impressions sense prou clics i consultes a prop de les primeres posicions. Segment propi Espanya/mòbil i separació de propietat i URL. |
| [Títols de Google](https://developers.google.com/search/docs/appearance/title-link) i [fragments](https://developers.google.com/search/docs/appearance/snippet) | Titular fidel a la pàgina, sense longitud fixa ni promesa que es mostri literalment. Contrastar el resultat a la cerca. |
| [Diagnosticar caigudes](https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops) i [GA4 i Search Console](https://developers.google.com/search/docs/monitor-debug/google-analytics-search-console) | Separar volum, CTR, posició i sessions. Vigilar canvi de mercat, de canal i de període. |
| [Eines gratuïtes](https://github.com/coreyhaines31/marketingskills/blob/main/skills/free-tools/SKILL.md), [auditoria](https://github.com/coreyhaines31/marketingskills/blob/main/skills/seo-audit/SKILL.md) i [enllaços](https://github.com/coreyhaines31/marketingskills/blob/main/skills/link-building/SKILL.md) | Diferencial de servei, cost de manteniment, enllaços interns útils i actius que una entitat pugui citar. |
| [Periodisme de dades](https://github.com/jamditis/claude-skills-journalism/blob/master/journalism-core/skills/data-journalism/SKILL.md) i [verificació](https://github.com/jamditis/claude-skills-journalism/blob/master/journalism-core/skills/fact-check-workflow/SKILL.md) | Procedència de cada fet, originals, vigència, autoritat competent, rectificacions i contraexemples. |
| [Web Quality](https://github.com/addyosmani/web-quality-skills/blob/main/skills/core-web-vitals/SKILL.md) i [Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/skills/debug-optimize-lcp/SKILL.md) | Separació de camp i laboratori, element concret i fases de càrrega. |
| [React](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/AGENTS.md) i [disseny](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | Preservar la identitat visual amb canvis petits, mesurables i verificats en mòbil. |
| [Discover](https://developers.google.com/search/docs/appearance/google-discover), [funcions d’IA](https://developers.google.com/search/docs/appearance/ai-features), [dades estructurades](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) i [polítiques de correu brossa](https://developers.google.com/search/docs/essentials/spam-policies) | Imatges representatives, informació indexable i dades visibles. Evitar pàgines repetides, marcatge inventat i falses garanties de visibilitat. |
| [AdSense Management API](https://developers.google.com/adsense/management/reference/rest/v2/ReportResult) | Lectura de capçaleres i cel·les, control de moneda i informes truncats. |

Els llindars de volum i persistència, la cartera de 24, la cerca de controls, les prioritats i les fites són criteris de treball del paquet o del pla de CatalunyaInfo. No són regles de classificació de Google ni llindars de significació estadística.

## Registre històric rebut amb el paquet original

El registre següent documenta la procedència del material de consulta anterior i es conserva per traçabilitat. Les dates i observacions de compatibilitat que hi figuren corresponen a la revisió històrica.

# Installed skills (markdown/json only — reviewed, no scripts, no hooks, no MCP, no allowed-tools)

| Skill | Source | Commit | Copied / checked |
|---|---|---|---|
| seo-audit, schema, content-strategy, site-architecture | https://github.com/coreyhaines31/marketingskills | 1f83744 (2026-11-11) | copied 2026-10-17 at 365b412; updated 2026-11-17 |
| ai-seo, programmatic-seo, analytics, link-building | https://github.com/coreyhaines31/marketingskills | 1f83744 (2026-11-11) | copied 2026-11-17 |
| vercel-react-best-practices | https://github.com/vercel-labs/agent-skills (skills/react-best-practices) | 063bee9 | copied 2026-10-17; checked 2026-11-17 vs 1a2c79d: no change (upstream AGENTS.md is the compiled duplicate of rules/, still not copied) |
| core-web-vitals, performance, accessibility | https://github.com/addyosmani/web-quality-skills | afa8da9 | copied 2026-10-17; checked 2026-11-17: still upstream HEAD |
| seo-aeo-best-practices | https://github.com/sanity-io/agent-toolkit | feb9d38 | copied 2026-10-17; checked 2026-11-17 vs 3ed3a14: no change |

Project-written (not copied from anywhere): growth-snapshot, publish-safe, verify-official-source.

Copied skills do not auto-update: re-clone into an empty directory and diff against the commit above.
See research_notes/audits/skills.md for the review (17 Oct and 17 Nov 2026 sections).

## 2026-11-17 update from 365b412 to 1f83744 (diff reviewed)

Shorter `description` lines in all four (less trigger noise), cross-references to the new `link-building` skill, an arithmetic fix in content-strategy's scoring table, eval wording in schema. No new files, no new instructions to run tools.

## House rules win over these skills

The marketingskills skills are written for SaaS marketers. Where they disagree with the project rules, the project rules apply (official sources only via verify-official-source, no invented data, no mass AI content, AdSense safety, ca/es/en for every page, no auto-posting, no paid tools). Specific spots:

- **All marketingskills skills** first look for `.agents/product-marketing.md` or `.claude/product-marketing.md`. Neither exists yet, so they will ask generic SaaS questions (product, pricing, ICP). Answer from the site's context; do not invent a "product".
- **ai-seo**
  - `references/agent-readiness.md` suggests `npx is-agentic <domain>`, `npx afdocs` and web checkers (Frase, Suganthan's OKF generator). Do not run them: unpinned npm code and third-party services. Use the checklist by hand.
  - `references/content-patterns.md` example statistics and the expert quote are illustrations, not verified facts. Never reuse them. Every number on the site comes from an official source.
  - "Update monthly", "current year references" and "Last updated" mean real re-verification only. Never bump a date or year without re-checking the fact.
  - The robots.txt example disallows GPTBot, ClaudeBot and Google-Extended as "publisher choice". Changing the site's crawler policy is the owner's call; do not copy the block.
  - FAQ schema: `platform-ranking-factors.md` still describes the 2023 restriction; the schema skill (May 2026 retirement of FAQ rich results) is the current guidance. Check Google's docs before promising anything.
  - The monitoring tools it lists (Peec, Otterly, Profound, Semrush, Ahrefs…) are paid. Use the DIY monitoring method and Search Console.
  - `/pricing.md`, G2/Capterra and "agent defaults" sections are SaaS-only; ignore them.
- **programmatic-seo**: its data list includes "scraped" sources. This site only uses official primary sources. Its "noindex thin variations" and "launch the 20–50 strongest pages first" rules apply to town, strike-day and calculator page sets. `implementation-platforms.md` names a repo partner (Ploy ◆); not relevant (Next.js).
- **analytics**: the Consent Mode snippet in `references/gtm-implementation.md` is v1 (no `ad_user_data` / `ad_personalization`). For AdSense with EEA traffic, use a Google-certified CMP and Consent Mode v2, checked against Google's current docs. Ignore the Facebook Pixel and user-ID examples (no logins, no PII).
- **link-building**: never buy followed links (the skill agrees). Its "done-for-you placements" vendor (LinkDR) and the Ahrefs/Semrush/Hunter/Exa/Firecrawl tool rows are paid services; use the free fallback (Search Console Links report, search operators). Outreach stays a draft until the owner approves the list and the copy.
- Cross-references to skills that are not installed (competitors, public-relations, directory-submissions, referrals, community-marketing, cold-email, marketing-loops, free-tools, copywriting…) are expected; skip them.

## 2026-12-02: frontend-design (owner: «carrega skills pros» for retention and style)
| frontend-design | Anthropic official plugin marketplace `claude-plugins-official/plugins/frontend-design` (local copy under ~/.claude/plugins/marketplaces) | copied 2026-12-02 | SKILL.md + LICENSE.txt only, markdown, no scripts |

House rules win: it is written for new designs; here it applies to restyling an existing news/service site. Keep the brand (logo, name), never touch the cookie consent banner, AdSense code or ad slots on PVPC pages; no new web fonts that hurt LCP (core-web-vitals skill wins); accessibility skill wins on contrast and focus.
