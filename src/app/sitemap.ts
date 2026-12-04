import type { MetadataRoute } from "next";

import { siteAuthorPath } from "@/lib/content/author";
import { allIndexablePaths, countBySection, listBySection } from "@/lib/content/repository";
import { HTML_LANG, LOCALES, X_DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { allSystemPaths, sectionPath } from "@/lib/i18n/routes";
import { absoluteUrl, indexingAllowed } from "@/lib/site";
import { indexableSitemapLanguages, isHomeCluster } from "@/lib/seo/metadata";
import { isNoindexPath } from "@/lib/seo/low-demand";
import { NEWS_INDEX_SCAN, newsIndexIndexable } from "@/lib/seo/news-section";
import { isRedirectSource } from "@/lib/seo/redirected";
import { electionsSitemap } from "@/lib/programmatic/elections/pages";
import { holidaySitemapEntries } from "@/lib/programmatic/holidays/paths";
import { fuelSitemapEntries } from "@/lib/programmatic/fuel/sitemap";
import { spainFuelSitemapEntries } from "@/lib/programmatic/fuel/spain-sitemap";
import { loadSpainReadingTime } from "@/lib/programmatic/fuel/spain-server";
import { rodaliesSitemap } from "@/lib/programmatic/rodalies/pages";
import { reservoirSitemapEntries } from "@/lib/programmatic/reservoirs/pages";
import { loadLatestReadingDate } from "@/lib/programmatic/reservoirs/server";
import { weekendSitemapEntries } from "@/lib/programmatic/weekend/sitemap";
import { todaySitemapEntries } from "@/lib/programmatic/today/page";
import { christmasFairsSitemapEntries } from "@/lib/programmatic/christmas-fairs/sitemap";
import { gordoSitemapEntries } from "@/lib/programmatic/gordo/sitemap";
import { checkSitemapEntries } from "@/lib/programmatic/lottery-check/sitemap";
import { grossaCheckSitemapEntries } from "@/lib/programmatic/grossa-check/sitemap";
import { ninoCheckSitemapEntries } from "@/lib/programmatic/nino-check/sitemap";
import { pollsSitemapEntries } from "@/lib/programmatic/polls/page";
import { editionSitemapEntries } from "@/lib/programmatic/spain-2027/editions";
import { spainDaySitemapEntries, spainSitemapEntries } from "@/lib/programmatic/spain-2027/paths";
import { widgetSitemapEntries } from "@/lib/programmatic/embed-2027/places";
import { reportAsOf } from "@/lib/programmatic/holidays/report";
import { REPORT_PAGE_AS_OF, reportSitemapEntries } from "@/lib/programmatic/holidays/report-copy";
import { leaveSitemapEntries } from "@/lib/programmatic/leave-2027/places";
import { calculatorsHubSitemapEntries } from "@/lib/programmatic/calculators/sitemap";
import { netSalarySitemapEntries } from "@/lib/programmatic/net-salary/sitemap";
import { extraPaySitemapEntries } from "@/lib/programmatic/extra-pay/sitemap";
import { selfEmployedSitemapEntries } from "@/lib/programmatic/self-employed/sitemap";
import { employmentSitemapEntries } from "@/lib/programmatic/employment/sitemap";
import { sickLeaveSitemapEntries } from "@/lib/programmatic/sick-leave/sitemap";
import { paidLeaveSitemapEntries } from "@/lib/programmatic/paid-leave/sitemap";
import { subsidySitemapEntries } from "@/lib/programmatic/unemployment-subsidy/sitemap";
import { rentSitemapEntries } from "@/lib/programmatic/rent-update/page";
import { pvpcSitemapEntries } from "@/lib/programmatic/pvpc/pages";
import { butaneSitemapEntries } from "@/lib/programmatic/butane/page";
import { warningsSitemapEntries } from "@/lib/programmatic/warnings/page";
import { madridDate } from "@/lib/programmatic/pvpc/time";
import { pensionSitemapEntries } from "@/lib/programmatic/pensions-2027/page";
import { workingDaysSitemapEntries } from "@/lib/programmatic/working-days/places";
import { smiSitemapEntries } from "@/lib/programmatic/smi/page";
import { ipremSitemapEntries } from "@/lib/programmatic/iprem/page";
import { ipcSitemapEntries } from "@/lib/programmatic/ipc/page";
import { wageSitemapEntries } from "@/lib/programmatic/average-salary/page";
import { letrasSitemapEntries } from "@/lib/programmatic/treasury-bills/page";
import { LETRAS_SNAPSHOT } from "@/lib/programmatic/treasury-bills/data";
import { euriborSitemapEntries } from "@/lib/programmatic/euribor/page";
import { EURIBOR_SNAPSHOT } from "@/lib/programmatic/euribor/data";
import { mortgageSitemapEntries } from "@/lib/programmatic/mortgage/page";
import { itvSitemapEntries } from "@/lib/programmatic/itv/page";
import { weeklyMarketsSitemapEntries } from "@/lib/programmatic/weekly-markets/sitemap";
import { itvStationsSitemapEntries } from "@/lib/programmatic/itv-stations/sitemap";
import { recyclingCentresSitemapEntries } from "@/lib/programmatic/recycling-centres/sitemap";
import { localTaxesSitemapEntries } from "@/lib/programmatic/local-taxes/sitemap";
import { rentPricesSitemapEntries } from "@/lib/programmatic/rent-prices/sitemap";
import { waterPriceSitemapEntries } from "@/lib/programmatic/water-price/sitemap";
import { zonaAzulSitemapEntries } from "@/lib/programmatic/zona-azul/sitemap";
import { htSitemapEntries } from "@/lib/programmatic/home-purchase-tax/page";
import { pcSitemapEntries } from "@/lib/programmatic/purchase-costs/page";
import { pvSitemapEntries } from "@/lib/programmatic/plusvalia/page";
import { isdSitemapEntries } from "@/lib/programmatic/inheritance-tax/page";
import { regionSitemapEntries as isdRegionSitemapEntries } from "@/lib/programmatic/inheritance-tax/regional-page";
import { giftSitemapEntries } from "@/lib/programmatic/gift-tax/page";
import { cmpSitemapEntries } from "@/lib/programmatic/inheritance-compare/paths";
import { lotteryTaxSitemapEntries } from "@/lib/programmatic/lottery-tax/page";
import { bonoSocialSitemapEntries } from "@/lib/programmatic/bono-social/page";
import { retirementSitemapEntries } from "@/lib/programmatic/retirement-age/page";
import { widowSitemapEntries } from "@/lib/programmatic/widow-pension/page";
import { ncSitemapEntries } from "@/lib/programmatic/non-contributory-pension/page";
import { trafficFinesSitemapEntries } from "@/lib/programmatic/traffic-fines/page";
import { zbeSitemapEntries } from "@/lib/programmatic/zbe/sitemap";
import { ztSitemapEntries } from "@/lib/programmatic/zona-tensionada/page";
import { guidePhaseStart } from "@/lib/content/election-phased";
import { electionPhaseStart } from "@/lib/programmatic/elections/election-day";
import { contentLastModified, dated, latestDate } from "@/lib/seo/body-dates";

/**
 * Cached for an hour (ISR) and refreshed at once by every publish, and by the
 * nightly cron when scheduled entries go live (revalidateSitemapAndFeeds). On Vercel it had to be
 * rendered on every request because the ISR-write quota left the cached copy
 * 30 hours old (DECISION_LOG, 18-20 Oct); on the VPS ISR writes are free, and
 * the on-request render took 2.5-9 s for 2.5 MB. If the database read fails
 * the regeneration throws and Next keeps serving the last good sitemap,
 * instead of one without the articles.
 */
export const revalidate = 3600;

/**
 * The sitemap.
 *
 * Rules that matter more than completeness:
 *  - only URLs that are actually indexable appear (published, not noindex, not
 *    demo, publish date in the past);
 *  - every URL carries its hreflang alternates, so Google does not have to
 *    infer the language cluster from the HTML alone;
 *  - the internal search page never appears;
 *  - nothing at all is emitted on a non-production deployment.
 *
 * Hub pages are listed only if the section actually has content behind them,
 * so we never ask Google to crawl an empty listing. That question is asked of
 * the same function the navigation uses, because a hub fills up by category as
 * well as by entry type - matching path segments instead missed Guides and
 * Destinations entirely.
 *
 * System paths that are also published as content entries - the legal pages,
 * about, contact - are emitted once, from the content side, which carries the
 * real last-modified date. Listing a URL twice is a defect a crawler notices.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingAllowed()) return [];

  // Strict at run time (a failed regeneration keeps the last good sitemap);
  // soft while building, where a throw would fail the whole deploy.
  const rows = await allIndexablePaths({ strict: process.env.NEXT_PHASE !== "phase-production-build" });

  // Group content paths by entry so that each URL can list its siblings.
  const byEntry = new Map<string, Partial<Record<Locale, string>>>();
  for (const row of rows) {
    const group = byEntry.get(row.entryId) ?? {};
    group[row.locale] = `/${row.locale}/${row.path}/`;
    byEntry.set(row.entryId, group);
  }

  // lastmod of an article: its last reader-visible publish, today when it carries a
  // day-dependent block, the body date of any code-data block in it (lib/seo/body-dates.ts).
  const today = startOfTodayInMadrid();
  // A page with an `electionPhased` block changes at the start of an election-day phase (30 Nov, 8 Dec), not nightly.
  const phaseStart = guidePhaseStart(new Date());
  const entries: MetadataRoute.Sitemap = rows.map((row) => {
    const group = byEntry.get(row.entryId) ?? {};
    return {
      url: absoluteUrl(`/${row.locale}/${row.path}/`),
      lastModified: contentLastModified(row.phased ? { ...row, phaseStart } : row, today),
      changeFrequency: row.dayDependent ? "daily" : "monthly",
      priority: 0.7,
      alternates: { languages: languageMap(group) },
    };
  });

  // Anything already published as a content entry is emitted from there only.
  const contentUrls = new Set(entries.map((entry) => entry.url));

  // Which hubs have something behind them, asked the same way the navigation
  // asks it.
  const HUBS = ["news", "guides", "destinations", "events", "routes"] as const;
  const populatedHubs = new Set<string>();
  await Promise.all(
    LOCALES.flatMap((locale) =>
      HUBS.map(async (key) => {
        // The news index only once it may be indexed (plan 15.2, lib/seo/news-section.ts), as its robots meta says.
        const listed =
          key === "news"
            ? newsIndexIndexable(await listBySection(locale, key, { limit: NEWS_INDEX_SCAN }))
            : (await countBySection(locale, key)) > 0;
        if (listed) {
          populatedHubs.add(sectionPath(key, locale));
        }
      }),
    ),
  );

  /*
    The home pages and the section hubs have no `updated_at` of their own,
    because they are not rows: they are listings. They were being stamped with
    `new Date()`, which meant every fetch of the sitemap told Google that all
    thirty-odd of them had changed in the same instant, a moment ago. A
    `lastmod` that is always "now" is one Google learns to ignore, and it
    stops being a signal for the URLs where it is real.

    What actually changes a listing is a change to the content it lists, so
    that is the date to use. Falls back to the current time only when there is
    no content at all, which is the one case where it is true.
  */
  const newestContent = latestDate(...entries.map((entry) => entry.lastModified));
  const listingModified = newestContent ?? new Date();

  const systemEntries: MetadataRoute.Sitemap = [];
  for (const locale of LOCALES) {
    for (const path of allSystemPaths(locale)) {
      if (contentUrls.has(absoluteUrl(path))) continue;
      if (isSectionHub(locale, path) && !populatedHubs.has(path)) continue;

      systemEntries.push({
        url: absoluteUrl(path),
        lastModified: listingModified,
        changeFrequency: path === `/${locale}/` ? "daily" : "weekly",
        priority: path === `/${locale}/` ? 1 : 0.5,
        alternates: {
          // A section hub names only the editions that are listed too (4 Dec 2026, lot 46C): the indexable
          // news indexes named the noindex /en/news/ as their English alternate and x-default.
          languages: languageMap(
            isSectionHub(locale, path)
              ? listedHubEditions(translateSystemPath(path, locale), populatedHubs)
              : translateSystemPath(path, locale),
          ),
        },
      });
    }
  }

  // The founder's author page, where every byline links (lib/content/author.ts).
  // It lists the most recently updated guides, so it changes when they do.
  const authorPages = Object.fromEntries(LOCALES.map((l) => [l, siteAuthorPath(l)])) as Partial<Record<Locale, string>>;
  for (const locale of LOCALES) {
    systemEntries.push({
      url: absoluteUrl(siteAuthorPath(locale)),
      lastModified: listingModified,
      changeFrequency: "weekly",
      priority: 0.4,
      alternates: { languages: languageMap(authorPages) },
    });
  }

  // Every code-rendered family is dated no earlier than its body date: when the code and data
  // that render its pages last changed them, stamped at the deploy that shipped it
  // (lib/seo/body-dates.ts; scripts/body-dates.ts). Keys: scripts/lib/body-families.ts.
  // The `dataOnly` families keep the data date their pages and markup state.
  const all: MetadataRoute.Sitemap = [
    ...systemEntries,
    ...entries,
    // From 28 Nov the 29N layer changes the pages at each phase (election-day.ts): never older than the phase.
    ...dated("elections", [...electionsSitemap()], { floor: electionPhaseStart(new Date()) }),
    // Dataset pages: lastmod = the data's read day, the Dataset dateModified they print (paths.ts),
    // not a template deploy (lib/seo/body-dates.ts, dataOnly; 28 Nov 2026 audit).
    ...dated("holidays", [...holidaySitemapEntries()], { dataOnly: true }),
    // Calendario laboral 2027 en España: hub, bridges and the 19 communities (Spanish only).
    ...dated("spain-2027", [...spainSitemapEntries()]),
    // "¿Es festivo el … de 2027?" for all Spain: one page per date, in ca, es and en.
    ...dated("spain-2027-days", [...spainDaySitemapEntries()]),
    // Its Catalan and English editions (/ca/festius/2027/, /en/holidays/2027/), same pages.
    ...dated("spain-2027-editions", [...editionSitemapEntries()]),
    // "Posa el calendari laboral 2027 al teu web", in ca, es and en. Never the /embed/ widgets themselves (noindex).
    ...dated("embed-2027", [...widgetSitemapEntries()]),
    // "Festius locals de Catalunya: els dies que més es repeteixen", the data report, in ca, es and en (never its CSV).
    ...dated("holidays-report", [...reportSitemapEntries([REPORT_PAGE_AS_OF, reportAsOf()].sort().at(-1)!)]),
    // "Com aprofitar les vacances el 2027": the leave planner, in ca, es and en.
    ...dated("leave-2027", [...leaveSitemapEntries()]),
    // The calculators hub (/es/calculadoras/, /ca/calculadores/, /en/calculators/).
    ...dated("calculators", [...calculatorsHubSitemapEntries()]),
    // "Calculadora de sueldo neto 2026" (calculators family), in es, ca and en.
    ...dated("net-salary", [...netSalarySitemapEntries()]),
    // "Paga extra de Navidad 2026": gross, earned part, IRPF and net of the Christmas extra pay, in es, ca and en.
    ...dated("extra-pay", [...extraPaySitemapEntries()]),
    // "Cuota de autónomos 2026 (y 2027)": the self-employed contributions calculator (Orden PJC/297/2026 bands), in es, ca and en.
    ...dated("self-employed", [...selfEmployedSitemapEntries()]),
    // Dismissal pay, final settlement and unemployment benefit calculators, in ca, es and en.
    ...dated("employment", [...employmentSitemapEntries()]),
    // "Calculadora de baja laboral": sick pay (incapacidad temporal) day by day, in es, ca and en.
    ...dated("sick-leave", [...sickLeaveSitemapEntries()]),
    // "Permisos laborales 2026": paid leave of the Estatuto de los Trabajadores with its calculator, in es, ca and en.
    ...dated("paid-leave", [...paidLeaveSitemapEntries()]),
    // "Subsidio por desempleo 2026": who gets it, how much and how long (+ IMV 2026), in es, ca and en.
    ...dated("unemployment-subsidy", [...subsidySitemapEntries()]),
    // "Actualizar el alquiler": the rent-update calculator (INE IPC and IRAV), in es, ca and en.
    ...dated("rent-update", [...rentSitemapEntries()]),
    // Precio de la luz hoy / mañana (PVPC), Spain-wide, in es, ca and en.
    ...dated("pvpc", [...pvpcSitemapEntries(madridDate(Date.now()))]),
    // "Precio de la bombona de butano hoy" (BOE regulated price), in es, ca and en.
    ...dated("butane", [...butaneSitemapEntries(madridDate(Date.now()))]),
    // "Avisos ara a Catalunya": AEMET warnings, Protecció Civil plans and SCT incidents in force, in ca, es and en.
    ...dated("warnings", [...warningsSitemapEntries(Date.now())]),
    // "Subida de las pensiones 2027": the pension revaluation calculator (INE CPI), in es, ca and en.
    ...dated("pensions-2027", [...pensionSitemapEntries()]),
    // "Calculadora de días hábiles": working days and deadlines (Ley 39/2015 art. 30, LOPJ, LEC), in es, ca and en.
    ...dated("working-days", [...workingDaysSitemapEntries()]),
    // "Salario mínimo (SMI) 2027" and "IPC hoy" (calculators family, group "official"), in es, ca and en.
    ...dated("smi", [...smiSitemapEntries()]),
    // "IPREM 2026" (calculators family, group "official"), in es, ca and en.
    ...dated("iprem", [...ipremSitemapEntries()]),
    ...dated("ipc", [...ipcSitemapEntries()]),
    // "Salario medio en España" (INE EAES + EPA deciles; calculators family, group "official"), in es, ca and en; last modified on the newest INE release in the snapshot.
    ...dated("average-salary", [...wageSitemapEntries()]),
    // "Letras del Tesoro" (calculators family, group "official"), in es, ca and en; last modified on the newest snapshot auction.
    ...dated("treasury-bills", [...letrasSitemapEntries(LETRAS_SNAPSHOT.results)]),
    // "Euríbor hoy" and "Calculadora de hipoteca" (calculators family, group "housing"), in es, ca and en; last modified on the snapshot's newest BOE day.
    ...dated("euribor", [...euriborSitemapEntries(EURIBOR_SNAPSHOT.series)]),
    ...dated("mortgage", [...mortgageSitemapEntries(EURIBOR_SNAPSHOT.series)]),
    // "¿Cuándo me toca pasar la ITV?" (calculators family, group "vehicle"), in es, ca and en.
    ...dated("itv", [...itvSitemapEntries()]),
    // Regulated street parking ("zona azul", SER, ORA) city by city (ordinances and council pages), in es, ca and en.
    ...dated("zona-azul", [...zonaAzulSitemapEntries()]),
    // Weekly street markets of Vic and Mataró (council pages, 25 Nov 2026 pilot), in ca, es and en.
    ...dated("mercats-setmanals", [...weeklyMarketsSitemapEntries()]),
    // Recycling centres of the 50 largest towns with readable hours (Generalitat register 8gmd-gz7i, PLA-10K 13.2 pilot B, 1 Dec 2026), in ca, es and en.
    // Dataset pages: lastmod = the snapshot's read day, the Dataset dateModified they print.
    ...dated("deixalleries", [...recyclingCentresSitemapEntries()], { dataOnly: true }),
    // Municipal taxes (IBI, road tax, ICIO, IAE) of the 50 largest towns, Ministerio de Hacienda 2026 file (PLA-10K 13.2, 2 Dec 2026), in ca, es and en.
    ...dated("impostos-municipals", [...localTaxesSitemapEntries()]),
    // Water price of the 50 largest towns, ACA open data 6st4-ptsi (PLA-10K 13.2 pilot B, 2 Dec 2026), in ca, es and en.
    // Dataset pages: lastmod = the snapshot's read day, the Dataset dateModified they print.
    ...dated("preu-aigua", [...waterPriceSitemapEntries()], { dataOnly: true }),
    // The 50 ITV stations of Catalonia (Generalitat register 7dyp-y4dd, 2 Dec 2026), in ca, es and en; lastmod = the snapshot's read day.
    ...dated("itv-estacions", [...itvStationsSitemapEntries()], { dataOnly: true }),
    // Average rent of signed leases in the 50 largest towns (Incasòl deposits, PLA-10K 13.2 pilot, 1 Dec 2026), in ca, es and en.
    // Dataset pages: lastmod = the snapshot's read day, the Dataset dateModified they print.
    ...dated("lloguer", [...rentPricesSitemapEntries()], { dataOnly: true }),
    // Taxes on buying a home: ITP or IVA + AJD by community (calculators family, group "housing"), in es, ca and en.
    ...dated("home-purchase-tax", [...htSitemapEntries()]),
    // Home buying costs: notary and Land Registry fees on their official scales plus the taxes above (calculators family, group "housing"), in es, ca and en.
    ...dated("purchase-costs", [...pcSitemapEntries()]),
    // Plusvalía municipal (IIVTNU, TRLRHL arts. 104-110; calculators family, group "housing"), in es, ca and en.
    ...dated("plusvalia", [...pvSitemapEntries()]),
    // Catalan inheritance tax (Codi tributari, llibre sisè; calculators family, group "housing"), in ca, es and en.
    ...dated("inheritance-tax", [...isdSitemapEntries()]),
    // The same tax in Madrid, Andalucía and the Comunitat Valenciana (calculators family, group "taxes"), in es, ca and en.
    ...dated("inheritance-tax-regions", [...isdRegionSitemapEntries()]),
    // Gift tax in the same four communities (calculators family, group "taxes"), in es, ca and en.
    ...dated("gift-tax", [...giftSitemapEntries()]),
    // Inheritance and gift tax compared across the 21 territories, one worked example (calculators family, group "taxes"), in es, ca and en.
    ...dated("inheritance-compare", [...cmpSitemapEntries()]),
    // Lottery prize tax (Ley 35/2006 DA 33ª; calculators family, group "lottery"), in es, ca and en.
    ...dated("lottery-tax", [...lotteryTaxSitemapEntries()]),
    ...dated("bono-social", [...bonoSocialSitemapEntries()]),
    // "¿A qué edad me puedo jubilar?" (LGSS art. 205 and DT 7ª; calculators family, group "work"), in es, ca and en.
    ...dated("retirement-age", [...retirementSitemapEntries()]),
    // "Pensión de viudedad: requisitos y cuánto se cobra" (LGSS arts. 219-223; calculators family, group "work"), in es, ca and en.
    ...dated("widow-pension", [...widowSitemapEntries()]),
    // "Pensión no contributiva: requisitos y cuánto se cobra" (LGSS arts. 363-372; calculators family, group "work"), in es, ca and en.
    ...dated("non-contributory-pension", [...ncSitemapEntries()]),
    // Traffic fines: deadlines, the 50 % and points (Ley de Tráfico; calculators family, group "vehicle"), in es, ca and en.
    ...dated("traffic-fines", [...trafficFinesSitemapEntries()]),
    // Low-emission zones city by city (council pages + the DGT's DATEX II directory), in es, ca and en.
    ...dated("zbe", [...zbeSitemapEntries()]),
    // Zonas tensionadas (Ley 12/2023 art. 18; calculators family, group "housing"), in es, ca and en.
    ...dated("zona-tensionada", [...ztSitemapEntries()]),
    // The live pages are dated by what they print now: today for the fuel prices and the
    // Rodalies notices (both read at render), the ACA's latest reading for the reservoirs.
    ...dated("fuel", [...fuelSitemapEntries(madridDate(Date.now()))]),
    // Spain by province (es, ca, en): dated by the Ministry's time of the list the pages print (same memoised read).
    ...dated("fuel-spain", [...spainFuelSitemapEntries(await loadSpainReadingTime())]),
    ...dated("rodalies", [...rodaliesSitemap(madridDate(Date.now()))]),
    ...dated("reservoirs", [...reservoirSitemapEntries(await loadLatestReadingDate())]),
    ...dated("weekend", [...weekendSitemapEntries()]),
    ...dated("today", [...todaySitemapEntries()]),
    // Each town's fair list is dated by the day it was checked, the date the page prints.
    ...dated("christmas-fairs", [...christmasFairsSitemapEntries()], { dataOnly: true }),
    // The Christmas lottery hubs; provinces and towns only once the 22 December snapshot lists them.
    ...dated("gordo", [...gordoSitemapEntries()]),
    // The Christmas lottery checker (es, ca, en): always; last modified when the snapshot was read.
    ...dated("lottery-check", [...checkSitemapEntries()]),
    // The La Grossa de Cap d'Any (31 Dec) and El Niño (6 Jan) checkers (ca, es, en): always.
    ...dated("grossa-check", [...grossaCheckSitemapEntries()]),
    ...dated("nino-check", [...ninoCheckSitemapEntries()]),
    // URLs only: no title or snippet, so nothing here can carry a poll figure.
    ...dated("polls", [...pollsSitemapEntries()]),
  ];
  // The pages kept out of the index (noindex) are left out here too (lib/seo/low-demand.ts:
  // low-demand pages and, from 1 Dec 2026, the thin-template audit's),
  // as <loc> and as anyone's hreflang alternate: the HTML leaves them out the same way
  // (indexableCluster in lib/seo/metadata.ts).
  // 28 Nov 2026: and no URL that next.config.ts redirects (migration/redirects.csv: the strike event
  // pages merged into their hubs), whose database rows may still be published (lib/seo/redirected.ts).
  return all
    .filter((entry) => !isNoindexPath(entry.url))
    .filter((entry) => !isRedirectSource(entry.url))
    .map((entry) => {
      const languages = entry.alternates?.languages as Record<string, string> | undefined;
      if (!languages) return entry;
      const kept = indexableSitemapLanguages(entry.url, languages);
      return { ...entry, alternates: { ...entry.alternates, languages: kept } };
    });
}

function languageMap(group: Partial<Record<Locale, string>>): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    const href = group[locale];
    if (href) languages[HTML_LANG[locale]] = absoluteUrl(href);
  }
  // An entry published only in Spanish (the school calendars of other communities) is its own x-default, as its HTML says.
  const fallback = isHomeCluster(group) ? "/" : (group[X_DEFAULT_LOCALE] ?? group.ca ?? group.es);
  if (fallback) languages["x-default"] = absoluteUrl(fallback);
  return languages;
}

/** The editions of a section hub that the sitemap lists (populated, and for the news index indexable). */
function listedHubEditions(group: Partial<Record<Locale, string>>, listed: ReadonlySet<string>): Partial<Record<Locale, string>> {
  return Object.fromEntries(Object.entries(group).filter(([, path]) => path && listed.has(path))) as Partial<Record<Locale, string>>;
}

function isSectionHub(locale: Locale, path: string): boolean {
  const segments = path.split("/").filter(Boolean);
  if (segments.length !== 2) return false;
  return (["news", "guides", "destinations", "events", "routes"] as const).some(
    (key) => sectionPath(key, locale) === path,
  );
}

/**
 * Maps a system path in one locale to the equivalent path in every other
 * locale, by position within `allSystemPaths` — the lists are generated from
 * the same ordered keys, so index N is always the same page.
 */
function translateSystemPath(path: string, locale: Locale): Partial<Record<Locale, string>> {
  const source = allSystemPaths(locale);
  const index = source.indexOf(path);
  if (index < 0) return { [locale]: path };

  const out: Partial<Record<Locale, string>> = {};
  for (const l of LOCALES) {
    const target = allSystemPaths(l)[index];
    if (target) out[l] = target;
  }
  return out;
}

/**
 * Midnight today in Madrid, as an instant. Day-dependent pages are rebuilt by
 * the nightly cron, so this is when their current content was produced.
 */
function startOfTodayInMadrid(now: Date = new Date()): Date {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(now);
  const offset =
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Madrid", timeZoneName: "longOffset" })
      .formatToParts(now)
      .find((part) => part.type === "timeZoneName")
      ?.value.replace("GMT", "") || "+00:00";
  return new Date(`${day}T00:00:00${offset}`);
}
